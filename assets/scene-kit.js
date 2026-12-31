/* Shared look for the 3D modules: light measured from a photographed room, soft shadows,
   contact shading, a blurred backdrop, solid rods instead of 1px lines, and crisp text labels.
   Load it after three.js (r128): <script src="../../assets/scene-kit.js"></script>
   It only adds window.SceneKit; every module still owns its scene, camera and loop. */
(function () {
  "use strict";
  var THREE = window.THREE, Real = window.Real;
  if (!THREE || !Real) return; // the module shows its own "needs WebGL" message

  var here = (document.currentScript && document.currentScript.src || "assets/scene-kit.js").replace(/[^\/]*$/, "");
  var UP = new THREE.Vector3(0, 1, 0);
  var rodGeo = new THREE.CylinderGeometry(1, 1, 1, 20, 1);

  // Hex colours are written in sRGB; lighting is calculated in linear light.
  function color(hex) { return new THREE.Color(hex).convertSRGBToLinear(); }

  function createRenderer(stage, opts) {
    var r = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
    r.setPixelRatio(Real.quality === "fast" ? Math.min(window.devicePixelRatio || 1, 2) * 0.6 : Math.min(window.devicePixelRatio || 1, 2));
    if (Real.quality === "fast") r.simple = true;
    r.outputEncoding = THREE.sRGBEncoding;
    if (opts && opts.shadows) {
      r.shadowMap.enabled = true;
      r.shadowMap.type = THREE.PCFSoftShadowMap;
    }
    stage.prepend(r.domElement);
    keepPace(r);
    return r;
  }

  // Slow devices get a simpler picture: if frames keep taking longer than 40 ms, drop the effects of the camera,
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
            if (r.shaded && !r.simple) { r.level = (r.level || 0) + 1; r.simple = r.level > 1; } // first without mirror and depth of field, then without all extras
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
  var photos = {}, ROOM = /\/Math\//.test(location.pathname) ? "atelier" : /\/Physics\//.test(location.pathname) ? "shop" : /\/(Chemistry|Biology)\//.test(location.pathname) ? "lab" : "warehouse"; // the room behind the model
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
    photo(opts.photo || opts.room || ROOM).then(function (map) {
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
      if (scene.userData.backdrop) scene.userData.backdrop(blurred(renderer, map, opts.soft));
    }).catch(function () {});
  }

  // The room far out of focus, painted once into a small map.
  function blurred(renderer, map, soft) {
    var target = new THREE.WebGLRenderTarget(512, 256, { wrapS: THREE.RepeatWrapping, depthBuffer: false });
    var mat = new THREE.ShaderMaterial({
      extensions: { shaderTextureLOD: true }, toneMapped: false, defines: { SOFT: (soft || 0.05).toFixed(4) }, uniforms: { map: { value: map } },
      vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
      fragmentShader: PHOTO + "varying vec2 q; uniform sampler2D map; void main() {" +
        "float u = (q.x - 0.5) * 6.2831853, v = (q.y - 0.5) * 3.14159265; vec3 d = vec3(cos(v) * cos(u), sin(v), cos(v) * sin(u));" +
        "vec3 s = normalize(cross(d, vec3(0.0, 1.0, 0.001))), t = cross(s, d), m = vec3(0.0);" +
        "for (int i = 0; i < 96; i++) { float k = float(i), w = sqrt((k + 0.5) / 96.0) * SOFT, g = k * 2.399963; m += min(photo(map, normalize(d + w * (cos(g) * s + sin(g) * t)), 1.0), vec3(9.0)); }" +
        "gl_FragColor = vec4(sqrt(m / 96.0 / 5.0), 1.0); }" // square root: more steps for dark tones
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
  function backdrop(scene, inner, outer, dim) {
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, defines: {},
      uniforms: { map: { value: null }, dim: { value: dim || (ROOM === "atelier" ? 0.55 : 0.5) }, unproject: { value: new THREE.Matrix4() }, a: { value: new THREE.Color(inner) }, b: { value: new THREE.Color(outer) } },
      vertexShader: "varying vec2 p; varying vec3 far; uniform mat4 unproject; void main(){ p = position.xy; vec4 q = unproject * vec4(p, 1.0, 1.0); far = q.xyz / q.w; gl_Position = vec4(p, 1.0, 1.0); }",
      fragmentShader: "varying vec2 p; varying vec3 far; uniform vec3 a, b; uniform float dim; uniform sampler2D map; void main(){ float r = length(p * vec2(0.85, 1.0) - vec2(0.0, 0.05));" +
        "float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;" +
        "vec3 c = mix(a, b, smoothstep(0.0, 1.25, r));\n#ifdef ROOM\n" +
        "vec3 d = normalize(far - cameraPosition), m = texture2D(map, vec2(atan(d.z, d.x) / 6.2831853 + 0.5, asin(clamp(d.y, -1.0, 1.0)) / 3.14159265 + 0.5)).rgb; m *= m * 5.0;" +
        "m *= dim * mix(vec3(1.0), a / max(max(a.r, a.g), max(a.b, 0.01)), 0.45) * (1.0 - 0.5 * smoothstep(0.35, 1.5, r)); m = m * 1.15 / (0.42 + m); m = mix(vec3(dot(m, vec3(0.3, 0.59, 0.11))), m, 1.25) * smoothstep(-0.35, 0.40, dot(m, vec3(0.333))); c = pow(max(m, 0.0), vec3(0.4545));\n#endif\n" +
        "gl_FragColor = vec4(c + n / 200.0, 1.0); }"
    }));
    m.frustumCulled = false;
    m.isBackdrop = true;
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

  // The finished photograph (assets/real.js): contact shade, depth of field, glow and grain. Call render() in place of renderer.render().
  // `radius` is how far, in scene units, a surface can shade another. blur: strength of the depth of field, focus: function that returns the sharp distance.
  function contact(renderer, scene, camera, opts) {
    opts = opts || {};
    return Real.camera(renderer, scene, camera, Object.assign({ contact: opts.radius === undefined ? 0.5 : opts.radius, blur: 0 }, opts));
  }

  // Stars too faint for the catalogue: random places, but as crowded as the real Milky Way (its map decides). Returns [x, y, z, brightness 0 to 1] n times.
  function faintStars(picture, n) {
    var c = document.createElement("canvas"), w = c.width = 512, h = c.height = 256, g = c.getContext("2d"), out = new Float32Array(n * 4), seed = 11, k = 0;
    g.drawImage(picture, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, R = function () { return (seed = (seed * 16807) % 2147483647) / 2147483647; };
    for (var tries = 0; k < n && tries < n * 60; tries++) {
      var y = 2 * R() - 1, a = 6.2831853 * R(), r = Math.sqrt(1 - y * y), u = Math.floor((0.5 + (a > Math.PI ? a - 6.2831853 : a) / 6.2831853) * (w - 1)), v = Math.floor((0.5 - Math.asin(y) / Math.PI) * (h - 1));
      if (R() > 0.07 + 1.6 * d[(v * w + u) * 4] / 255) continue;
      out.set([r * Math.cos(a), y, r * Math.sin(a), Math.pow(R(), 5)], k++ * 4);
    }
    return out.subarray(0, k * 4);
  }

  // Everything a module needs before its own objects: renderer, scene, camera, controls, lights and loop.
  // opts: camera [x, y, z], target, fov, tall (fov on portrait screens), near, far, inner / outer (backdrop colours,
  // leave out for a black sky), radius (size of the model), shadows, contact (radius of contact shading), lift (true: re-centre the picture while a story is told), drift (slow orbit, rad/s).
  // Returns { renderer, scene, camera, controls, lights, calm, fly(position, target, seconds), run(step), pause(stop), drift }.
  function view(stage, opts) {
    var renderer = createRenderer(stage, opts), scene = new THREE.Scene();
    Real.size(opts.radius || 2);
    var wall = opts.inner !== undefined && backdrop(scene, opts.inner, opts.outer, opts.dim);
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
    var shade = Real.camera(renderer, scene, camera, { contact: opts.contact || 0, blur: opts.blur === undefined ? (rig ? 0.75 : 0) : opts.blur, glow: opts.lens === false ? 0 : undefined, dark: opts.lens === false ? 0 : undefined, focus: function () { return camera.position.distanceTo(controls.target); } });
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var out = { renderer: renderer, scene: scene, camera: camera, controls: controls, lights: rig, shade: shade, backdrop: wall, calm: calm, drift: calm ? 0 : opts.drift || 0 };
    shade.calm = calm;
    out.each = []; // functions that are called before every picture
    window.SceneKit.now = out;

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
      var clock = new THREE.Clock(), time = 0;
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
        } else if (!(out.rest && !roam) && (idle -= dt) <= 0 && (out.drift || roam || (!calm && stage.classList.contains("telling")))) {
          ball.setFromVector3(offset.copy(camera.position).sub(controls.target));
          ball.theta += (roam || out.drift || 0.018) * dt; // during a story the camera is never quite still
          camera.position.setFromSpherical(ball).add(controls.target);
        }
        controls.update();
        camera.updateMatrixWorld();
        if (rig) rig.update();
        step(dt, time);
        for (var i = 0; i < out.each.length; i++) out.each[i](dt, time);
        if (draw) draw(); else shade.render();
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
    s.isLabel = true; // drawn after everything else, so it stays sharp
    return s;
  }

  window.SceneKit = {
    faintStars: faintStars,
    adaptive: Real.quality !== "best", root: here,
    color: color, createRenderer: createRenderer, studio: studio, backdrop: backdrop,
    view: view, lights: lights, contact: contact, photo: photo, PHOTO: PHOTO, ROOM: ROOM, rod: rod, rodGeo: rodGeo, label: label, trail: trail, sky: sky
  };
})();
