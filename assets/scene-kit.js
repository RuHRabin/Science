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
            else if (r.getPixelRatio() > (r.floor || 0.75)) r.setPixelRatio(Math.max(r.floor || 0.75, r.getPixelRatio() * 0.75));
            settling = 300;
          }
          n = sum = 0;
        }
        loop(now, frame);
        if (wanted) { // just after drawing, while the picture is still there
          var done = wanted;
          wanted = null;
          r.domElement.toBlob(function (blob) { if (blob) done(blob); }, "image/png");
        }
      });
    };
    window.SceneKit.photograph = function (then) { wanted = then; };
  }
  var wanted = null;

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
    var size = new THREE.Vector2(), last = new THREE.Vector2(), hidden = [], tinted = [];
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
      hidden.length = tinted.length = 0;
      scene.traverseVisible(function (o) {
        if (o.material && (o.material.transparent || !o.material.depthWrite)) hidden.push(o);
        else if (o.isInstancedMesh && o.instanceColor) tinted.push([o, o.instanceColor]); // one plain material cannot serve objects with and without colours per copy
      });
      tinted.forEach(function (t) { t[0].instanceColor = null; });
      hidden.forEach(function (o) { o.visible = false; });
      var shadows = renderer.shadowMap.autoUpdate, clear = renderer.autoClear;
      renderer.shadowMap.autoUpdate = false;
      scene.overrideMaterial = plain;
      renderer.setRenderTarget(depth);
      renderer.render(scene, camera);
      scene.overrideMaterial = null;
      hidden.forEach(function (o) { o.visible = true; });
      tinted.forEach(function (t) { t[0].instanceColor = t[1]; });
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

  // A soft lens: bright spots glow a little and the corners darken, as in a film. It works on the finished picture,
  // so it suits every scene. Call it after drawing. Scenes that use Cinema.film() do not need it.
  function lens(renderer) {
    if (!renderer.capabilities.isWebGL2) return function () {};
    var size = new THREE.Vector2(), was = new THREE.Vector2(), at = new THREE.Vector2(), shot = null, a = null, b = null, options = { depthBuffer: false };
    var vert = "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
    function mat(uniforms, code, more) { return new THREE.ShaderMaterial(Object.assign({ uniforms: uniforms, vertexShader: vert, fragmentShader: "varying vec2 q; uniform sampler2D map; uniform vec2 px; void main(){" + code + "}", depthTest: false, depthWrite: false, toneMapped: false }, more || {})); }
    var pick = mat({ map: { value: null }, px: { value: new THREE.Vector2() } }, "vec3 c = vec3(0.0); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture2D(map, q + vec2(i, j) * px * 1.33).rgb; c /= 9.0; float b = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.62, 1.0, b), 1.0);");
    var blur = mat({ map: { value: null }, px: { value: new THREE.Vector2() } }, "vec3 c = texture2D(map, q).rgb * 0.227; c += (texture2D(map, q + px * 1.385).rgb + texture2D(map, q - px * 1.385).rgb) * 0.316 + (texture2D(map, q + px * 3.231).rgb + texture2D(map, q - px * 3.231).rgb) * 0.0702; gl_FragColor = vec4(c, 1.0);");
    var glow = mat({ map: { value: null }, px: { value: new THREE.Vector2() } }, "gl_FragColor = vec4(texture2D(map, q).rgb * 0.34, 1.0);", { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcColorFactor });
    var dark = mat({ map: { value: null }, px: { value: new THREE.Vector2() } }, "vec2 v = q - 0.5; gl_FragColor = vec4(vec3(1.0 - 0.34 * smoothstep(0.12, 0.72, dot(v, v) * 1.7)), 1.0);", { blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.ZeroFactor });
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pick), pass = new THREE.Scene(), eye = new THREE.Camera();
    quad.frustumCulled = false;
    pass.add(quad);
    function run(m, map, x, y, target) { m.uniforms.map.value = map; m.uniforms.px.value.set(x, y); quad.material = m; renderer.setRenderTarget(target); renderer.render(pass, eye); }
    return function () {
      if (renderer.simple) return; // see keepPace
      renderer.getDrawingBufferSize(size);
      if (!size.equals(was)) {
        was.copy(size);
        [shot, a, b].forEach(function (t) { if (t) t.dispose(); });
        shot = new THREE.DataTexture(new Uint8Array(size.x * size.y * 3), size.x, size.y, THREE.RGBFormat);
        shot.unpackAlignment = 1; shot.generateMipmaps = false; shot.minFilter = shot.magFilter = THREE.LinearFilter; shot.needsUpdate = true;
        a = new THREE.WebGLRenderTarget(Math.max(2, size.x >> 2), Math.max(2, size.y >> 2), options);
        b = a.clone();
      }
      renderer.copyFramebufferToTexture(at, shot);
      var shadows = renderer.shadowMap.autoUpdate, clear = renderer.autoClear;
      renderer.shadowMap.autoUpdate = false;
      run(pick, shot, 1 / size.x, 1 / size.y, a);
      for (var k = 1; k < 5; k += 1.6) { run(blur, a.texture, k / a.width, 0, b); run(blur, b.texture, 0, k / a.height, a); }
      renderer.autoClear = false;
      run(glow, a.texture, 0, 0, null);
      run(dark, a.texture, 0, 0, null);
      renderer.autoClear = clear;
      renderer.shadowMap.autoUpdate = shadows;
    };
  }

  // Everything a module needs before its own objects: renderer, scene, camera, controls, lights and loop.
  // opts: camera [x, y, z], target, fov, tall (fov on portrait screens), near, far, inner / outer (backdrop colours,
  // leave out for a black sky), radius (size of the model), shadows, contact (radius of contact shading), lift (true: re-centre the picture while a story is told), drift (slow orbit, rad/s).
  // Returns { renderer, scene, camera, controls, lights, calm, fly(position, target, seconds), run(step), pause(stop), drift }.
  function view(stage, opts) {
    var renderer = createRenderer(stage, opts), scene = new THREE.Scene();
    if (opts.inner !== undefined) backdrop(scene, opts.inner, opts.outer);
    var camera = new THREE.PerspectiveCamera(opts.fov || 45, 1, opts.near || 0.1, opts.far || 1000);
    camera.position.fromArray(opts.camera || [0, 2, 6]);
    var controls = new THREE.OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    if (opts.min) controls.minDistance = opts.min;
    if (opts.max) controls.maxDistance = opts.max;
    if (opts.target) controls.target.fromArray(opts.target);
    var rig = opts.lights === false ? null : lights(scene, camera, controls.target, opts);
    if (rig) { rig.setRadius(opts.radius || 2); studio(renderer, scene, opts); }
    var shade = opts.contact ? contact(renderer, scene, camera, { radius: opts.contact }) : null;
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var out = { renderer: renderer, scene: scene, camera: camera, controls: controls, lights: rig, shade: shade, calm: calm, drift: calm ? 0 : opts.drift || 0 };

    // Opening shot: on a normal visit the camera glides in from the side. Links with settings show the scene at once.
    var seat = camera.position.clone(), aim = controls.target.clone(), opening = !calm && !location.search && opts.opening !== false;
    if (opening) camera.position.copy(seat).sub(aim).applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.55).multiplyScalar(1.32).add(aim);
    window.SceneKit.home = function () { out.fly(opts.camera || [0, 2, 6], opts.target || [0, 0, 0], 1.6); };
    var flight = null, roam = 0, idle = 0, offset = new THREE.Vector3(), ball = new THREE.Spherical();
    controls.addEventListener("start", function () { flight = null; idle = 1e9; });
    controls.addEventListener("end", function () { idle = 4; });
    renderer.domElement.addEventListener("wheel", function () { flight = null; }, { passive: true });
    // Glide along an arc: distance, height angle and heading each ease from their old value to the new one.
    out.fly = function (position, target, seconds) {
      var to = new THREE.Vector3().fromArray(target || controls.target.toArray()), a = new THREE.Spherical().setFromVector3(offset.copy(camera.position).sub(controls.target));
      var b = new THREE.Spherical().setFromVector3(offset.fromArray(position).sub(to)), turn = b.theta - a.theta;
      b.theta = a.theta + Math.atan2(Math.sin(turn), Math.cos(turn));
      flight = { a: a, b: b, from: controls.target.clone(), to: to, t: 0, T: calm ? 0.001 : seconds || 3 };
      idle = 0;
    };
    if (opening) out.fly(seat.toArray(), aim.toArray(), 5);
    window.SceneKit.roam = function (speed) { roam = calm ? 0 : speed || 0; idle = 0; }; // a slow orbit, for cinema mode
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.fov = w < h ? opts.tall || 60 : opts.fov || 45;
      if (opts.lift && stage.classList.contains("telling")) { // a story covers the lower part: show the whole picture in what is left
        var bar = 52, box = Math.min(w < 761 ? 272 : 208, h * (w < 761 ? 0.44 : 0.38)), s = 1 + (Math.min(1.8, h / (h - bar - box)) - 1) * 0.5;
        camera.setViewOffset(w, h, -w * (s - 1) / 2, -h * (s - 1) / 2 + (box - bar) / 2 * s, w * s, h * s);
      } else if (camera.view) camera.clearViewOffset();
      camera.updateProjectionMatrix();
      if (out.onresize) out.onresize(w, h);
    }
    out.run = function (step, draw) {
      new ResizeObserver(resize).observe(stage);
      if (opts.lift) new MutationObserver(resize).observe(stage, { attributes: true, attributeFilter: ["class"] });
      resize();
      var clock = new THREE.Clock(), time = 0, finish = draw || opts.lens === false ? null : lens(renderer);
      var loop = function () {
        var dt = Math.min(clock.getDelta(), 0.05);
        time += dt;
        if (flight) {
          flight.t = Math.min(1, flight.t + dt / flight.T);
          var s = flight.t * flight.t * flight.t * (flight.t * (flight.t * 6 - 15) + 10);
          ball.radius = flight.a.radius * Math.pow(flight.b.radius / flight.a.radius, s);
          ball.phi = flight.a.phi + (flight.b.phi - flight.a.phi) * s;
          ball.theta = flight.a.theta + (flight.b.theta - flight.a.theta) * s;
          controls.target.lerpVectors(flight.from, flight.to, s);
          camera.position.setFromSpherical(ball).add(controls.target);
          if (flight.t >= 1) flight = null;
        } else if ((idle -= dt) <= 0 && (out.drift || roam || (!calm && stage.classList.contains("telling")))) {
          ball.setFromVector3(offset.copy(camera.position).sub(controls.target));
          ball.theta += (roam || out.drift || 0.018) * dt; // during a story the camera is never quite still
          camera.position.setFromSpherical(ball).add(controls.target);
        }
        controls.update();
        camera.updateMatrixWorld();
        if (rig) rig.update();
        step(dt, time);
        if (draw) draw(); else if (shade) shade.render(); else renderer.render(scene, camera);
        if (finish) finish();
      };
      renderer.setAnimationLoop(loop);
      out.pause = function (stop) { renderer.setAnimationLoop(stop ? null : loop); }; // for a stage that is not always on screen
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

  // A glowing ribbon through a moving list of points, always facing the viewer.
  // opts: points (how many are remembered), width (scene units), min (thinnest, in pixels), from / to (colours along the fourth
  // coordinate, 0 to 1), step (points closer than this are merged), opacity, fade (true: older points are fainter). push(x, y, z, k) adds a point; call commit() once per frame.
  function trail(opts) {
    var N = opts.points, data = new Float32Array(N * 4), count = 0;
    var buf = new THREE.InstancedInterleavedBuffer(data, 4, 1);
    buf.setUsage(THREE.DynamicDrawUsage);
    var g = new THREE.InstancedBufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    g.setAttribute("a", new THREE.InterleavedBufferAttribute(buf, 4, 0));
    g.setAttribute("b", new THREE.InterleavedBufferAttribute(buf, 4, 4));
    var order = new Float32Array(N);
    for (var i = 0; i < N; i++) order[i] = i;
    g.setAttribute("order", new THREE.InstancedBufferAttribute(order, 1));
    g.instanceCount = 0;
    var m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
      blending: THREE.CustomBlending, blendEquation: THREE.MaxEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, // the brighter one wins, so overlaps do not form beads
      uniforms: {
        view: { value: new THREE.Vector2(1, 1) }, width: { value: opts.width || 0.02 }, thin: { value: opts.min || 1.2 }, total: { value: 1 },
        from: { value: new THREE.Color(opts.from) }, to: { value: new THREE.Color(opts.to === undefined ? opts.from : opts.to) }, opacity: { value: opts.opacity || 1 }, fade: { value: opts.fade === false ? 0 : 1 }
      },
      vertexShader: "attribute vec4 a, b; attribute float order; uniform vec2 view; uniform float width, thin, total; varying float k, age, across;" +
        "void main() { vec4 A = projectionMatrix * modelViewMatrix * vec4(a.xyz, 1.0), B = projectionMatrix * modelViewMatrix * vec4(b.xyz, 1.0);" +
        "k = mix(a.w, b.w, position.x); age = (order + position.x) / total; across = position.y;" +
        "vec4 P = mix(A, B, position.x); if (A.w < 0.01 || B.w < 0.01) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); return; }" +
        "vec2 d = (B.xy / B.w - A.xy / A.w) * view; float l = length(d); d = l > 1e-4 ? d / l : vec2(1.0, 0.0);" +
        "float px = max(width * projectionMatrix[1][1] * view.y * 0.5 / P.w, thin);" +
        "P.xy += (vec2(-d.y, d.x) * position.y + d * (position.x * 2.0 - 1.0) * 0.3) * px / view * P.w * 2.0 * 0.5; gl_Position = P; }",
      fragmentShader: "uniform vec3 from, to; uniform float opacity, fade; varying float k, age, across;" +
        "void main() { float e = 1.0 - across * across; gl_FragColor = vec4(mix(from, to, clamp(k, 0.0, 1.0)) * opacity * e * mix(1.0, age * age, fade), 1.0); }"
    });
    var mesh = new THREE.Mesh(g, m), size = new THREE.Vector2();
    mesh.frustumCulled = false;
    mesh.renderOrder = 5;
    mesh.onBeforeRender = function (r) { r.getDrawingBufferSize(size); m.uniforms.view.value.copy(size); };
    return {
      mesh: mesh, material: m, data: data,
      push: function (x, y, z, k) {
        var i = 4 * (count - 2), s = opts.step || 0;
        if (s && count > 1 && (x - data[i]) * (x - data[i]) + (y - data[i + 1]) * (y - data[i + 1]) + (z - data[i + 2]) * (z - data[i + 2]) < s * s) count--;
        if (count === N) { data.copyWithin(0, 4); count--; }
        i = 4 * count++;
        data[i] = x; data[i + 1] = y; data[i + 2] = z; data[i + 3] = k || 0;
      },
      clear: function () { count = 0; g.instanceCount = 0; },
      size: function () { return count; },
      commit: function () { g.instanceCount = Math.max(0, count - 1); m.uniforms.total.value = Math.max(1, count); buf.needsUpdate = true; }
    };
  }

  // The real night sky: 5,044 stars from a catalogue and the Milky Way (assets/solar), in ecliptic coordinates with north up.
  function sky(scene, opts) {
    opts = opts || {};
    var group = new THREE.Group(), R = opts.radius || 400, bright = opts.bright === undefined ? 1 : opts.bright;
    scene.add(group);
    fetch(here + "solar/stars.bin").then(function (r) { return r.arrayBuffer(); }).then(function (raw) {
      var d = new DataView(raw), n = raw.byteLength >> 3, pos = new Float32Array(n * 3), col = new Float32Array(n * 4), rad = Math.PI / 180, e = 23.4393 * rad;
      for (var i = 0; i < n; i++) {
        var ra = d.getInt16(i * 8, true) / 90 * rad, dec = d.getInt16(i * 8 + 2, true) / 180 * rad, mag = d.getInt16(i * 8 + 4, true) / 100, bv = d.getInt16(i * 8 + 6, true) / 1000;
        var x = Math.cos(dec) * Math.cos(ra), y = Math.cos(dec) * Math.sin(ra), z = Math.sin(dec);
        pos.set([x * R, (-y * Math.sin(e) + z * Math.cos(e)) * R, -(y * Math.cos(e) + z * Math.sin(e)) * R], i * 3);
        var T = 4600 * (1 / (0.92 * bv + 1.7) + 1 / (0.92 * bv + 0.62)), warm = Math.max(0, Math.min(1, (T - 3500) / 7500));
        col.set([1 - 0.35 * warm, 0.72 + 0.1 * warm, 0.5 + 0.5 * warm, Math.pow(10, -0.13 * mag)], i * 4);
      }
      var g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      g.setAttribute("tint", new THREE.BufferAttribute(col, 4));
      var stars = new THREE.Points(g, new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { high: { value: 800 }, bright: { value: bright } },
        vertexShader: "attribute vec4 tint; varying vec4 c; uniform float high; void main() { c = tint; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_PointSize = (1.3 + 3.4 * tint.w) * high / 900.0 + 0.6; }",
        fragmentShader: "varying vec4 c; uniform float bright; void main() { float r = length(gl_PointCoord - 0.5) * 2.0; gl_FragColor = vec4(c.rgb, min(1.0, 0.25 + 1.1 * c.w) * smoothstep(1.0, 0.1, r) * bright); }"
      }));
      stars.frustumCulled = false;
      stars.renderOrder = -10;
      var size = new THREE.Vector2();
      stars.onBeforeRender = function (r) { stars.material.uniforms.high.value = r.getDrawingBufferSize(size).y; };
      group.add(stars);
    }).catch(function () {});
    new THREE.TextureLoader().load(here + "solar/milky-way.webp", function (map) {
      map.wrapS = THREE.RepeatWrapping;
      var glow = new THREE.Mesh(new THREE.SphereGeometry(R * 1.02, 48, 32), new THREE.ShaderMaterial({
        side: THREE.BackSide, depthWrite: false, toneMapped: false, uniforms: { map: { value: map }, bright: { value: bright } },
        vertexShader: "varying vec3 d; void main() { d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
        fragmentShader: "varying vec3 d; uniform sampler2D map; uniform float bright; void main() { vec3 n = normalize(d); float g = texture2D(map, vec2(0.5 + atan(n.z, n.x) / 6.2831853, 0.5 + asin(n.y) / 3.14159265)).r;" +
          "float k = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5; gl_FragColor = vec4(vec3(0.011, 0.014, 0.022) + vec3(0.17, 0.185, 0.23) * g * bright + k / 255.0, 1.0); }"
      }));
      glow.renderOrder = -20;
      glow.frustumCulled = false;
      group.add(glow);
    });
    return group;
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
    adaptive: true, root: here,
    color: color, createRenderer: createRenderer, studio: studio, backdrop: backdrop,
    view: view, lights: lights, contact: contact, lens: lens, photo: photo, PHOTO: PHOTO, rod: rod, rodGeo: rodGeo, label: label, trail: trail, sky: sky
  };
})();
