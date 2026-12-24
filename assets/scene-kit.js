/* Shared look for the 3D modules: light measured from a photographed room, soft shadows,
   contact shading, a blurred backdrop, solid rods instead of 1px lines, and crisp text labels.
   Load it after three.js (r128): <script src="../../assets/scene-kit.js"></script>
   It only adds window.SceneKit; every module still owns its scene, camera and loop. */
(function () {
  "use strict";
  var THREE = window.THREE;
  if (!THREE) return; // the module shows its own "needs WebGL" message

  var here = (document.currentScript && document.currentScript.src || "assets/scene-kit.js").replace(/[^\/]*$/, "");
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
    keepPace(r);
    return r;
  }

  // Slow devices get a simpler picture: if frames keep taking longer than 40 ms, drop contact shading,
  // then lower the resolution step by step. Set SceneKit.adaptive = false to switch this off.
  function keepPace(r) {
    var start = r.setAnimationLoop.bind(r), last = 0, sum = 0, n = 0, settling = 1500; // the first frames are spent loading
    r.setAnimationLoop = function (loop) {
      start(loop && function (now, frame) {
        var dt = now - last;
        last = now;
        if (dt < 1000) { // longer gaps are hidden tabs, not slow frames
          if (settling > 0) settling -= dt;
          else { sum += dt; n++; }
        }
        if (sum > 1500 && n > 3) {
          if (sum / n > 40 && window.SceneKit.adaptive) {
            if (r.shaded && !r.simple) r.simple = true;
            else if (r.getPixelRatio() > 0.75) r.setPixelRatio(Math.max(0.75, r.getPixelRatio() * 0.75));
            settling = 300;
          }
          n = sum = 0;
        }
        loop(now, frame);
      });
    };
  }

  // Photographs of real light, 360 degrees around (assets/light). Brightness is stored on a log scale
  // so that lamps can be 60 times brighter than white paper. Add PHOTO to a shader to read one.
  var PHOTO = "vec3 photo(sampler2D map, vec3 d, float blur) {" +
    " vec2 q = vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5);" +
    " return (exp2(texture2DLodEXT(map, q, blur).rgb * 11.9071) - 1.0) / 64.0; }\n";
  var photos = {};
  function photo(name) {
    return photos[name] || (photos[name] = new Promise(function (done, fail) {
      new THREE.TextureLoader().load(here + "light/" + name + ".webp", function (t) {
        t.wrapS = THREE.RepeatWrapping;
        done(t);
      }, undefined, fail);
    }));
  }

  // The scene is lit by a drawn studio at first, and by the photographed room as soon as it has loaded.
  function studio(renderer, scene, opts) {
    opts = opts || {};
    renderer.toneMapping = THREE.ACESFilmicToneMapping; // rolls bright highlights off the way film does
    renderer.toneMappingExposure = opts.exposure || 0.8;
    drawnStudio(renderer, scene);
    photo(opts.photo || "warehouse").then(function (map) {
      var room = new THREE.Scene();
      var mat = new THREE.ShaderMaterial({
        side: THREE.BackSide, extensions: { shaderTextureLOD: true }, toneMapped: false,
        uniforms: { map: { value: map }, power: { value: opts.power || 1.5 } },
        vertexShader: "varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: PHOTO + "varying vec3 d; uniform sampler2D map; uniform float power; void main(){ gl_FragColor = vec4(photo(map, normalize(d), 0.0) * power, 1.0);\n#include <encodings_fragment>\n}"
      });
      var shell = new THREE.Mesh(new THREE.SphereGeometry(20, 64, 32), mat);
      room.add(shell);
      var pmrem = new THREE.PMREMGenerator(renderer), old = scene.environment;
      scene.environment = pmrem.fromScene(room).texture;
      pmrem.dispose(); shell.geometry.dispose(); mat.dispose();
      if (old) old.dispose();
      if (scene.userData.backdrop) scene.userData.backdrop(blurred(renderer, map));
    }).catch(function () {});
  }

  // The room far out of focus, painted once into a small map.
  function blurred(renderer, map) {
    var target = new THREE.WebGLRenderTarget(128, 64, { wrapS: THREE.RepeatWrapping, depthBuffer: false });
    var mat = new THREE.ShaderMaterial({
      extensions: { shaderTextureLOD: true }, toneMapped: false, uniforms: { map: { value: map } },
      vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: PHOTO + "varying vec2 q; uniform sampler2D map; void main() {" +
        "float u = (q.x - 0.5) * 6.2831853, v = (q.y - 0.5) * 3.14159265; vec3 d = vec3(cos(v) * cos(u), sin(v), cos(v) * sin(u));" +
        "vec3 s = normalize(cross(d, vec3(0.0, 1.0, 0.001))), t = cross(s, d), m = vec3(0.0);" +
        "for (int i = 0; i < 48; i++) { float k = float(i), w = sqrt((k + 0.5) / 48.0) * 0.17, g = k * 2.399963; m += min(photo(map, normalize(d + w * (cos(g) * s + sin(g) * t)), 2.0), vec3(5.0)); }" +
        "gl_FragColor = vec4(sqrt(m / 48.0 / 5.0), 1.0); }" // square root: more steps for dark tones
    });
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat), pass = new THREE.Scene(), old = renderer.getRenderTarget();
    quad.frustumCulled = false;
    pass.add(quad);
    renderer.setRenderTarget(target);
    renderer.render(pass, new THREE.Camera());
    renderer.setRenderTarget(old);
    quad.geometry.dispose(); mat.dispose();
    return target.texture;
  }

  // A dark photo studio with softboxes, blurred into an environment map for reflections.
  function drawnStudio(renderer, scene) {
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

  // Full-screen gradient, with the photographed room far out of focus behind it.
  // A little noise keeps dark tones from showing bands.
  function backdrop(scene, inner, outer) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, defines: {},
      uniforms: { map: { value: null }, unproject: { value: new THREE.Matrix4() }, a: { value: new THREE.Color(inner) }, b: { value: new THREE.Color(outer) } },
      vertexShader: "varying vec2 p; varying vec3 far; uniform mat4 unproject; void main(){ p = position.xy; vec4 q = unproject * vec4(p, 1.0, 1.0); far = q.xyz / q.w; gl_Position = vec4(p, 1.0, 1.0); }",
      fragmentShader: "varying vec2 p; varying vec3 far; uniform vec3 a, b; uniform sampler2D map; void main(){ float r = length(p * vec2(0.85, 1.0) - vec2(0.0, 0.05));" +
        "float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;" +
        "vec3 c = mix(a, b, smoothstep(0.0, 1.25, r));\n#ifdef ROOM\n" +
        "vec3 d = normalize(far - cameraPosition), m = texture2D(map, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5)).rgb; m *= m * 5.0;" +
        "c = c * 0.75 + (a * 1.6 + 0.10) * m * (1.0 - 0.55 * smoothstep(0.2, 1.4, r));\n#endif\n" +
        "gl_FragColor = vec4(c + n / 200.0, 1.0); }"
    }));
    m.frustumCulled = false;
    m.renderOrder = -1000;
    m.onBeforeRender = function (r, s, camera) { m.material.uniforms.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); };
    scene.userData.backdrop = function (map) {
      m.material.uniforms.map.value = map;
      m.material.defines.ROOM = 1;
      m.material.needsUpdate = true;
    };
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

  // Contact shading: creases and touching surfaces receive less light from the room, so they darken.
  // Call render() in place of renderer.render(). `radius` is how far, in scene units, a surface can shade another.
  function contact(renderer, scene, camera, opts) {
    opts = opts || {};
    var out = { radius: opts.radius || 0.5, render: function () { renderer.render(scene, camera); } };
    if (!renderer.capabilities.isWebGL2) return out; // needs depth textures
    renderer.shaded = true;
    var size = new THREE.Vector2(), last = new THREE.Vector2(), hidden = [];
    var depth = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    depth.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    var soft = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.LinearFilter, depthBuffer: false });
    var plain = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    var U = { depth: { value: depth.depthTexture }, ao: { value: soft.texture }, px: { value: new THREE.Vector2() }, inv: { value: new THREE.Matrix4() }, proj: { value: 1 }, radius: { value: 1 }, power: { value: opts.power || 1 } };
    var vert = "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    var head = "varying vec2 q; uniform sampler2D depth, ao; uniform vec2 px; uniform mat4 inv; uniform float proj, radius, power;" +
      "vec3 at(vec2 u) { vec4 p = inv * vec4(vec3(u, texture2D(depth, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }";
    var measure = new THREE.ShaderMaterial({
      uniforms: U, vertexShader: vert, depthTest: false, depthWrite: false, toneMapped: false,
      fragmentShader: head + "void main() {" +
        "if (texture2D(depth, q).r > 0.99999) { gl_FragColor = vec4(1.0); return; }" +
        "vec3 p = at(q), l = p - at(q - vec2(px.x, 0.0)), r = at(q + vec2(px.x, 0.0)) - p, b = p - at(q - vec2(0.0, px.y)), t = at(q + vec2(0.0, px.y)) - p;" +
        "vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t.z) ? b : t));" +
        "float reach = min(radius * proj / -p.z, 0.25), turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0;" +
        "for (int i = 0; i < 14; i++) { float k = (float(i) + 0.5) / 14.0, g = k * 6.2831853 * 5.0 + turn;" +
        "vec2 u = q + reach * k * vec2(cos(g) * px.x / px.y, sin(g)); vec3 v = at(u) - p; float d2 = dot(v, v);" +
        "sum += max(dot(v, n) / sqrt(d2 + 1e-6) - 0.08, 0.0) * max(1.0 - d2 / (radius * radius), 0.0); }" +
        "gl_FragColor = vec4(vec3(clamp(1.0 - 2.1 * sum / 14.0, 0.0, 1.0)), 1.0); }"
    });
    var apply = new THREE.ShaderMaterial({
      uniforms: U, vertexShader: vert, depthTest: false, depthWrite: false, toneMapped: false, transparent: true,
      blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor,
      fragmentShader: head + "void main() { float z = at(q).z, s = 0.0, w = 0.0;" +
        "for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec2 u = q + vec2(i, j) * px;" +
        "float k = exp(-abs(at(u).z - z) / (0.12 * radius)) + 1e-4; s += k * texture2D(ao, u).r; w += k; }" +
        "gl_FragColor = vec4(vec3(texture2D(depth, q).r > 0.99999 ? 1.0 : pow(s / w, power)), 1.0); }"
    });
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), measure), pass = new THREE.Scene(), flat = new THREE.Camera();
    quad.frustumCulled = false;
    pass.add(quad);
    out.render = function () {
      renderer.render(scene, camera);
      if (renderer.simple) return; // see keepPace
      renderer.getDrawingBufferSize(size);
      if (!size.equals(last)) {
        last.copy(size);
        depth.setSize(size.x, size.y);
        soft.setSize(Math.ceil(size.x / 2), Math.ceil(size.y / 2));
        U.px.value.set(2 / size.x, 2 / size.y);
      }
      U.inv.value.copy(camera.projectionMatrixInverse);
      U.proj.value = camera.projectionMatrix.elements[5] / 2;
      U.radius.value = out.radius;
      // Depth of the solid objects only: see-through things and labels do not cast contact shade.
      hidden.length = 0;
      scene.traverseVisible(function (o) { if (o.material && (o.material.transparent || !o.material.depthWrite)) hidden.push(o); });
      hidden.forEach(function (o) { o.visible = false; });
      var shadows = renderer.shadowMap.autoUpdate, clear = renderer.autoClear;
      renderer.shadowMap.autoUpdate = false;
      scene.overrideMaterial = plain;
      renderer.setRenderTarget(depth);
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      hidden.forEach(function (o) { o.visible = true; });
      quad.material = measure;
      renderer.setRenderTarget(soft);
      renderer.render(pass, flat);
      renderer.setRenderTarget(null);
      renderer.autoClear = false;
      quad.material = apply;
      renderer.render(pass, flat);
      renderer.autoClear = clear;
      renderer.shadowMap.autoUpdate = shadows;
    };
    return out;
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
      map: tex, transparent: true, toneMapped: false, depthWrite: false, depthTest: !!opts.depthTest, sizeAttenuation: !opts.fixed
    }));
    var h = opts.height || 0.3;
    s.scale.set(h * c.width / c.height, h, 1);
    s.renderOrder = 20;
    return s;
  }

  window.SceneKit = {
    adaptive: true,
    color: color, createRenderer: createRenderer, studio: studio, backdrop: backdrop,
    lights: lights, contact: contact, photo: photo, PHOTO: PHOTO, rod: rod, rodGeo: rodGeo, label: label
  };
})();
