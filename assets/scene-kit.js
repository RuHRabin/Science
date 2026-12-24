/* Shared look for the 3D modules: studio reflections, soft shadows, a graded backdrop,
   solid rods instead of 1px lines, and crisp text labels.
   Load it after three.js (r128): <script src="../../assets/scene-kit.js"></script>
   It only adds window.SceneKit; every module still owns its scene, camera and loop. */
(function () {
  "use strict";
  var THREE = window.THREE;
  if (!THREE) return; // the module shows its own "needs WebGL" message

  var UP = new THREE.Vector3(0, 1, 0);
  var rodGeo = new THREE.CylinderGeometry(1, 1, 1, 20, 1);

  // Hex colours are written in sRGB; lighting is calculated in linear light.
  function color(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }

  function createRenderer(stage, opts) {
    var r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    r.outputEncoding = THREE.sRGBEncoding;
    if (opts && opts.shadows) {
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    stage.prepend(r.domElement);
    return r;
  }

  // A dark photo studio with softboxes, blurred into an environment map for reflections.
  function studio(renderer, scene) {
    var room = new THREE.Scene();
    var shell = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: "varying vec3 d; void main(){ d = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: "varying vec3 d; void main(){ float t = normalize(d).y * 0.5 + 0.5; gl_FragColor = vec4(mix(vec3(0.05, 0.06, 0.09), vec3(0.42, 0.48, 0.58), t * t), 1.0);\n#include <encodings_fragment>\n}" // the environment map is stored as RGBE
    }));
    room.add(shell);
    function softbox(x, y, z, w, h, power, tint) {
      var c = new THREE.Color(tint).multiplyScalar(power);
      var m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      room.add(m);
    }
    softbox(-5, 9, 5, 7, 5, 7, 0xffffff);    // key, above left
    softbox(10, 3, 2, 2.5, 9, 4, 0xdfe9ff);  // tall strip, right
    softbox(-10, 1, -4, 2.5, 8, 3, 0xffe9d2); // warm strip, back left
    softbox(2, 3, -11, 9, 3, 3, 0xcfe0ff);   // rim, behind
    var pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(room, 0.03).texture;
    pmrem.dispose();
    room.traverse(function (o) { if (o.geometry) { o.geometry.dispose(); o.material.dispose(); } });
  }

  // Full-screen radial gradient with a little noise, so dark tones do not show bands.
  function backdrop(scene, inner, outer) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: { a: { value: new THREE.Color(inner) }, b: { value: new THREE.Color(outer) } },
      vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = vec4(position.xy, 1.0, 1.0); }",
      fragmentShader: "varying vec2 p; uniform vec3 a, b; void main(){ float r = length(p * vec2(0.85, 1.0) - vec2(0.0, 0.05));" +
        "float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;" +
        "gl_FragColor = vec4(mix(a, b, smoothstep(0.0, 1.25, r)) + n / 200.0, 1.0); }"
    }));
    m.frustumCulled = false;
    m.renderOrder = -1000;
    scene.add(m);
    return m;
  }

  // A key light and a rim light that stay fixed relative to the viewer.
  // The key's shadow box is fitted to `radius`, so shadows stay sharp at every size.
  function lights(scene, camera, target, opts) {
    opts = opts || {};
    var key = new THREE.DirectionalLight(0xffffff, opts.key === undefined ? 0.75 : opts.key);
    var rim = new THREE.DirectionalLight(0xbfd4ff, opts.rim === undefined ? 0.35 : opts.rim);
    scene.add(key, key.target, rim, rim.target);
    if (opts.shadows) {
      key.castShadow = true;
      key.shadow.mapSize.set(2048, 2048);
      key.shadow.radius = 3;
      key.shadow.bias = -0.0004;
    }
    var x = new THREE.Vector3(), y = new THREE.Vector3(), z = new THREE.Vector3(), radius = 1;
    return {
      setRadius: function (r) {
        radius = r;
        var c = key.shadow.camera;
        c.left = c.bottom = -r; c.right = c.top = r;
        c.near = r; c.far = r * 7;
        c.updateProjectionMatrix();
        key.shadow.normalBias = r * 0.008;
      },
      update: function () {
        camera.matrixWorld.extractBasis(x, y, z);
        key.target.position.copy(target);
        rim.target.position.copy(target);
        key.position.copy(target).addScaledVector(x, -2 * radius).addScaledVector(y, 2.6 * radius).addScaledVector(z, 2.2 * radius);
        rim.position.copy(target).addScaledVector(x, 2.4 * radius).addScaledVector(y, 0.8 * radius).addScaledVector(z, -2.6 * radius);
      }
    };
  }

  // A cylinder between two points (THREE.Vector3). The geometry is shared: do not dispose it.
  function rod(a, b, radius, material) {
    var m = new THREE.Mesh(rodGeo, material), d = b.clone().sub(a), len = d.length();
    m.position.copy(a).addScaledVector(d, 0.5);
    m.scale.set(radius, len, radius);
    if (len > 0) m.quaternion.setFromUnitVectors(UP, d.divideScalar(len));
    return m;
  }

  // Text on a transparent sprite. `height` is in scene units (or a screen fraction with fixed: true).
  function label(text, opts) {
    opts = opts || {};
    var c = document.createElement("canvas"), g = c.getContext("2d");
    var font = "600 72px system-ui, 'Segoe UI', Roboto, sans-serif";
    g.font = font;
    c.width = Math.ceil(g.measureText(text).width) + 40;
    c.height = 108;
    g = c.getContext("2d");
    g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round";
    if (opts.outline) { g.lineWidth = 14; g.strokeStyle = opts.outline; g.strokeText(text, c.width / 2, 56); }
    g.fillStyle = opts.color || "#ffffff";
    g.fillText(text, c.width / 2, 56);
    var tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    var s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: tex, transparent: true, depthWrite: false, depthTest: !!opts.depthTest, sizeAttenuation: !opts.fixed
    }));
    var h = opts.height || 0.3;
    s.scale.set(h * c.width / c.height, h, 1);
    s.renderOrder = 20;
    return s;
  }

  window.SceneKit = {
    color: color, createRenderer: createRenderer, studio: studio, backdrop: backdrop,
    lights: lights, rod: rod, rodGeo: rodGeo, label: label
  };
})();
