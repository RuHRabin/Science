/* Film-like effects for module scenes. Load it after scene-kit.js. It adds window.Cinema:

   film(view, { glow, from, exposure, vignette })   a draw function for view.run(step, draw): bright things glow, corners darken
   sky(scene, { sun: [x, y, z], clouds, stars, haze, ground, soft }) a whole sky from noon to night; move the sun with .sun(x, y, z)
   water(sky, { size, parts, deep, shallow, rough })   a sea that mirrors that sky; .heights(fn) or .waves change its shape
   puffs(count)    soft clouds of smoke, dust or steam: put(i, x, y, z, size, colour, opacity, turn), done(n)
   sparks(count)   glowing points: put(i, x, y, z, size, colour), done(n)
   flame({ width, height, wild })   a flame that always faces the viewer; .power, .step(dt)
   sound()         { on(), off(), boom, crack, rumble, fizz } (delay, volume, length), made from noise, only after a click
   NOISE           shader text with hash, noise(vec3) and fbm(vec3)

   Shaders write linear light, so they look the same with and without film(). */
(function () {
  "use strict";
  var THREE = window.THREE, Kit = window.SceneKit;
  if (!THREE || !Kit) return;
  var END = "\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n";
  var NOISE = "float hash(vec3 p){ p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n" +
    "float noise(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);" +
    " return mix(mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x), mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y)," +
    " mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x), mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z); }\n" +
    "float fbm(vec3 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 5; i++) { s += a * noise(p); p = p * 2.03 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return s; }\n";
  var FULL = "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

  // ---------- film: glow around bright light, then the tone curve ----------
  function film(view, opts) {
    opts = opts || {};
    var r = view.renderer, gl = r.getContext(), plain = function () { r.render(view.scene, view.camera); };
    if (!r.capabilities.isWebGL2 || !(gl.getExtension("EXT_color_buffer_float") || gl.getExtension("EXT_color_buffer_half_float"))) return plain;
    var exposure = opts.exposure || r.toneMappingExposure || 0.8, LEVELS = 5, size = new THREE.Vector2(), was = new THREE.Vector2(), main = null, chain = [];
    r.toneMapping = THREE.NoToneMapping; // the last pass does it
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), pass = new THREE.Scene(), eye = new THREE.Camera();
    quad.frustumCulled = false;
    pass.add(quad);
    function mat(uniforms, code, more) { return new THREE.ShaderMaterial(Object.assign({ uniforms: uniforms, vertexShader: FULL, fragmentShader: code, depthTest: false, depthWrite: false, toneMapped: false }, more || {})); }
    var down = mat({ map: { value: null }, px: { value: new THREE.Vector2() }, from: { value: 0 } },
      "varying vec2 q; uniform sampler2D map; uniform vec2 px; uniform float from; vec3 g(vec2 o){ vec3 c = min(texture2D(map, q + o * px).rgb, vec3(40.0)); if (from > 0.0) { float b = max(c.r, max(c.g, c.b)); c *= max(0.0, b - from) / max(b, 1e-4); c /= 1.0 + b * 0.08; } return c; }" +
      "void main(){ gl_FragColor = vec4((g(vec2(-1, -1)) + g(vec2(1, -1)) + g(vec2(-1, 1)) + g(vec2(1, 1))) * 0.25, 1.0); }");
    var up = mat({ map: { value: null }, px: { value: new THREE.Vector2() } },
      "varying vec2 q; uniform sampler2D map; uniform vec2 px; void main(){ vec3 c = texture2D(map, q).rgb * 4.0; c += (texture2D(map, q + vec2(px.x, 0)).rgb + texture2D(map, q - vec2(px.x, 0)).rgb + texture2D(map, q + vec2(0, px.y)).rgb + texture2D(map, q - vec2(0, px.y)).rgb) * 2.0;" +
      " c += texture2D(map, q + px).rgb + texture2D(map, q - px).rgb + texture2D(map, q + vec2(px.x, -px.y)).rgb + texture2D(map, q + vec2(-px.x, px.y)).rgb; gl_FragColor = vec4(c / 16.0, 1.0); }",
      { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
    var last = mat({ map: { value: null }, glow: { value: null }, amount: { value: opts.glow === undefined ? 0.6 : opts.glow }, exposure: { value: exposure }, dark: { value: opts.vignette === undefined ? 0.35 : opts.vignette }, t: { value: 0 } },
      "varying vec2 q; uniform sampler2D map, glow; uniform float amount, exposure, dark, t;\n" +
      "vec3 film(vec3 c){ c *= exposure / 0.6; mat3 A = mat3(0.59719, 0.07600, 0.02840, 0.35458, 0.90834, 0.13383, 0.04823, 0.01566, 0.83777), B = mat3(1.60475, -0.10208, -0.00327, -0.53108, 1.10813, -0.07276, -0.07367, -0.00605, 1.07602);" +
      " c = A * c; c = (c * (c + 0.0245786) - 0.000090537) / (c * (0.983729 * c + 0.4329510) + 0.238081); return clamp(B * c, 0.0, 1.0); }\n" +
      "void main(){ vec3 c = texture2D(map, q).rgb + texture2D(glow, q).rgb * amount; vec2 v = q - 0.5; c *= 1.0 - dark * smoothstep(0.1, 0.75, dot(v, v) * 1.6); c = film(c); c = mix(c * 12.92, 1.055 * pow(c, vec3(0.41666)) - 0.055, step(0.0031308, c));" +
      " gl_FragColor = vec4(c + (fract(sin(dot(gl_FragCoord.xy + t, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 110.0, 1.0); }");
    function run(m, target) { quad.material = m; r.setRenderTarget(target); r.render(pass, eye); }
    function draw() {
      if (window.Real) Real.look(view.scene); // glass and water that bend the picture
      r.getDrawingBufferSize(size);
      if (!main || !size.equals(was)) {
        was.copy(size);
        if (main) main.dispose();
        chain.forEach(function (t) { t.dispose(); });
        main = new THREE.WebGLMultisampleRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, format: THREE.RGBAFormat });
        chain = [];
        for (var i = 1; i <= LEVELS; i++) chain.push(new THREE.WebGLRenderTarget(Math.max(2, size.x >> i), Math.max(2, size.y >> i), { type: THREE.HalfFloatType, format: THREE.RGBAFormat, depthBuffer: false }));
      }
      r.setRenderTarget(main);
      r.render(view.scene, view.camera);
      var shadows = r.shadowMap.autoUpdate, k;
      r.shadowMap.autoUpdate = false;
      for (k = 0; k < LEVELS; k++) {
        var s = k ? chain[k - 1] : main;
        down.uniforms.map.value = s.texture; down.uniforms.px.value.set(1 / s.width, 1 / s.height); down.uniforms.from.value = k ? 0 : draw.from;
        run(down, chain[k]);
      }
      r.autoClear = false;
      for (k = LEVELS - 1; k > 0; k--) {
        up.uniforms.map.value = chain[k].texture; up.uniforms.px.value.set(1 / chain[k].width, 1 / chain[k].height);
        run(up, chain[k - 1]);
      }
      r.autoClear = true;
      last.uniforms.map.value = main.texture; last.uniforms.glow.value = chain[0].texture; last.uniforms.t.value = view.calm ? 0 : Math.random() * 90;
      last.uniforms.amount.value = draw.glow / LEVELS * 1.6;
      last.uniforms.exposure.value = draw.exposure;
      run(last, null);
      r.shadowMap.autoUpdate = shadows;
    }
    draw.glow = opts.glow === undefined ? 0.6 : opts.glow;
    draw.from = opts.from === undefined ? 1 : Math.max(1e-3, opts.from);
    draw.exposure = exposure;
    return draw;
  }

  // ---------- sky ----------
  // One function for the sky in any direction, so that water and fog can use the same colours.
  var SKY = NOISE + "uniform vec3 sun; uniform float haze;\n" +
    "vec3 airlight(vec3 d){ float e = sun.y, day = smoothstep(-0.06, 0.38, e), dusk = smoothstep(-0.30, 0.02, e) * (1.0 - smoothstep(0.06, 0.42, e)), y = max(d.y, 0.0), low = pow(1.0 - y, 5.0), toward = max(0.0, dot(normalize(vec3(d.x, 0.0, d.z) + 1e-4), normalize(vec3(sun.x, 0.0, sun.z) + 1e-4)) * 0.5 + 0.5);" +
    " vec3 c = mix(vec3(0.0022, 0.0042, 0.011), vec3(0.055, 0.16, 0.44), day); c = mix(c, vec3(0.045, 0.055, 0.15), dusk * 0.75);" +
    " vec3 h = mix(vec3(0.008, 0.012, 0.026), vec3(0.42, 0.58, 0.80), day); h = mix(h, mix(vec3(0.16, 0.12, 0.22), vec3(1.15, 0.42, 0.11), toward * toward), dusk);" +
    " c = mix(c, h, clamp(low * (0.8 + 0.5 * haze) + dusk * 0.35 * pow(1.0 - y, 2.0) * toward, 0.0, 1.0));" +
    " float s = max(0.0, dot(d, sun)); c += mix(vec3(1.0, 0.36, 0.10), vec3(1.0, 0.86, 0.66), day) * (pow(s, 7.0) * 0.16 + pow(s, 90.0) * 0.5) * (day + dusk); return c; }\n";
  var QUAD = "varying vec3 far; uniform mat4 unproject; void main(){ vec4 q = unproject * vec4(position.xy, 1.0, 1.0); far = q.xyz / q.w; gl_Position = vec4(position.xy, 1.0, 1.0); }";
  function sky(scene, opts) {
    opts = opts || {};
    var u = {
      unproject: { value: new THREE.Matrix4() }, sun: { value: new THREE.Vector3() }, haze: { value: opts.haze || 0 }, clouds: { value: opts.clouds || 0 }, cover: { value: opts.cover === undefined ? 0.5 : opts.cover },
      stars: { value: opts.stars === undefined ? 1 : opts.stars }, t: { value: 0 }, flash: { value: new THREE.Vector4(0, 1, 0, 0) }, moon: { value: opts.moon || 0 }, ground: { value: Kit.color(opts.ground === undefined ? 0x0a0d12 : opts.ground) }, soft: { value: opts.soft || 0.06 }
    };
    var m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false, uniforms: u, vertexShader: QUAD,
      fragmentShader: SKY + "varying vec3 far; uniform float clouds, cover, stars, t, moon; uniform vec4 flash; uniform vec3 ground; uniform float soft;\n" +
        "void main(){ vec3 d = normalize(far - cameraPosition); float night = 1.0 - smoothstep(-0.22, 0.05, sun.y), day = smoothstep(-0.06, 0.38, sun.y); vec3 c = airlight(d);" +
        " if (night * stars > 0.01 && d.y > 0.0) { vec3 g = d * 190.0, i = floor(g); float h = hash(i); vec3 o = i + 0.5 + (vec3(hash(i + 7.0), hash(i + 13.0), hash(i + 29.0)) - 0.5) * 0.6; float w = length(g - o);" +
        "   c += step(0.9925, h) * smoothstep(0.42, 0.0, w) * mix(vec3(1.0, 0.82, 0.62), vec3(0.72, 0.84, 1.0), hash(i + 3.0)) * (0.35 + 2.2 * pow(hash(i + 5.0), 6.0)) * night * stars * smoothstep(0.0, 0.25, d.y); }" +
        " float s = dot(d, sun); c += smoothstep(0.99993, 0.99997, s) * vec3(30.0, 24.0, 17.0) * mix(vec3(1.0, 0.45, 0.16), vec3(1.0), day) * step(-0.02, sun.y);" +
        " if (clouds > 0.0 && d.y > 0.004) { vec2 p = d.xz / (d.y + 0.09) * 0.95; vec3 a = vec3(p * 0.9 + t * 0.012, t * 0.01); float n = fbm(a + vec3(fbm(a * 1.7), 0.0, 0.0) * 0.55), thick = smoothstep(1.0 - cover - 0.16, 1.0 - cover + 0.22, n * 1.18);" +
        "   float edge = fbm(a + vec3(sun.xz * 0.22, 0.1)) - n; vec3 lit = mix(vec3(0.012, 0.015, 0.026), vec3(0.95, 0.96, 1.0), day), low = vec3(1.25, 0.46, 0.19) * smoothstep(-0.3, 0.0, sun.y) * (1.0 - smoothstep(0.1, 0.45, sun.y)); vec3 k = (lit + low) * clamp(0.62 - edge * 1.9 - thick * 0.22, 0.12, 1.4);" +
        "   k += flash.w * vec3(0.62, 0.70, 1.0) * exp(-6.0 * (1.0 - max(0.0, dot(d, flash.xyz)))) * (0.35 + 1.1 * n); c = mix(c, k, thick * clouds * smoothstep(0.004, 0.13, d.y)); }" +
        " if (d.y < 0.0) c = mix(airlight(normalize(vec3(d.x, 0.0, d.z))), ground, smoothstep(0.0, soft, -d.y));" +
        " gl_FragColor = vec4(c, 1.0);" + END + "}"
    }));
    m.frustumCulled = false;
    m.renderOrder = -1000;
    m.onBeforeRender = function (r, s, camera) { u.unproject.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); };
    scene.add(m);
    var out = { mesh: m, uniforms: u, sun: function (x, y, z) { u.sun.value.set(x, y, z).normalize(); return out; } };
    var s = opts.sun || [0.4, 0.5, -0.7];
    return out.sun(s[0], s[1], s[2]);
  }

  // ---------- water ----------
  function water(above, opts) {
    opts = opts || {};
    var n = opts.parts || 160, S = opts.size || 60, g = new THREE.PlaneGeometry(S, opts.depth || S, n, opts.partsZ || n).rotateX(-Math.PI / 2), u = {
      sun: above.uniforms.sun, haze: above.uniforms.haze, t: { value: 0 }, waves: { value: opts.waves === undefined ? 0.1 : opts.waves }, rough: { value: opts.rough === undefined ? 1 : opts.rough },
      deep: { value: Kit.color(opts.deep === undefined ? 0x06263a : opts.deep) }, shallow: { value: Kit.color(opts.shallow === undefined ? 0x2b8c96 : opts.shallow) }, fade: { value: opts.fade || S * 0.5 }, clear: { value: opts.clear === undefined ? 1 : opts.clear }, lamp: { value: new THREE.Color(0, 0, 0) }, lampAt: { value: new THREE.Vector3() }
    };
    g.setAttribute("lift", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2)); // height, foam
    var m = new THREE.ShaderMaterial({
      uniforms: u, transparent: u.clear.value < 1, side: THREE.DoubleSide,
      vertexShader: "attribute vec2 lift; varying vec3 at; varying float foam, h; uniform float t, waves; void main(){ vec3 p = position; h = lift.x; foam = lift.y; float w = waves;" +
        " p.y += lift.x + w * (sin(p.x * 0.8 + t * 1.1) * 0.5 + sin(p.z * 1.1 - t * 1.3 + p.x * 0.4) * 0.35 + sin((p.x - p.z) * 1.9 + t * 1.9) * 0.15); vec4 a = modelMatrix * vec4(p, 1.0); at = a.xyz; gl_Position = projectionMatrix * viewMatrix * a; }",
      fragmentShader: SKY + "varying vec3 at; varying float foam, h; uniform float t, rough, fade, clear, waves; uniform vec3 deep, shallow, lamp, lampAt;\n" +
        "vec2 slope(vec2 p){ vec2 s = vec2(0.0); float a = 0.055, f = 1.5; for (int i = 0; i < 6; i++) { float k = float(i) * 2.4; vec2 d = vec2(cos(k), sin(k)); float w = dot(d, p) * f + t * sqrt(f) * 1.7 + 3.0 * noise(vec3(p * f * 0.22, float(i) * 5.0)); s += d * cos(w) * a * f; f *= 1.72; a *= 0.52; } return s; }\n" +
        "void main(){ vec3 v = cameraPosition - at; float far = length(v); v /= far; vec3 nn = normalize(cross(dFdx(at), dFdy(at))); if (nn.y < 0.0) nn = -nn; vec2 s = slope(at.xz) * rough / (1.0 + far * 0.035); vec3 n = normalize(nn + vec3(-s.x, 0.0, -s.y)); float c = max(dot(n, v), 0.02), f = 0.02 + 0.98 * pow(1.0 - c, 5.0);" +
        " vec3 r = reflect(-v, n); r.y = abs(r.y); vec3 up = airlight(vec3(0.0, 1.0, 0.0)) * 0.7 + 0.35 * airlight(normalize(vec3(sun.x, 0.4, sun.z))), body = mix(deep, shallow, clamp(0.12 + h * 0.6 + s.x * 0.6 + s.y * 0.4, 0.0, 1.0)) * (up * 2.6 + 0.01);" +
        " vec3 col = mix(body, airlight(r), f); float g = max(0.0, dot(r, sun)); col += step(0.0, sun.y + 0.03) * (pow(g, 420.0) * 22.0 + pow(g, 60.0) * 0.35) * mix(vec3(1.0, 0.42, 0.15), vec3(1.0, 0.92, 0.8), smoothstep(0.0, 0.4, sun.y));" +
        " vec3 l = lampAt - at; float dl = length(l); col += lamp * (0.05 * pow(max(0.0, dot(n, l / dl)), 1.0) + 2.0 * pow(max(0.0, dot(r, l / dl)), 90.0)) / (1.0 + dl * dl * 0.02);" +
        " float k = clamp(foam * (0.35 + 1.1 * fbm(vec3(at.xz * 3.0, t * 0.6))), 0.0, 1.0); col = mix(col, (up * 2.2 + airlight(sun) * 0.12) * 0.62, k); col = mix(col, airlight(normalize(vec3(-v.x, 0.01, -v.z))), smoothstep(fade * 0.35, fade, far));" +
        " gl_FragColor = vec4(col, mix(clear, 1.0, max(f, k)));" + END + "}"
    });
    m.extensions = { derivatives: true };
    var mesh = new THREE.Mesh(g, m);
    mesh.frustumCulled = false;
    mesh.uniforms = u;
    mesh.heights = function (fn) { // fn(x, z) returns [height, foam]
      var p = g.attributes.position, a = g.attributes.lift.array;
      for (var i = 0; i < p.count; i++) { var q = fn(p.getX(i), p.getZ(i)); a[2 * i] = q[0]; a[2 * i + 1] = q[1]; }
      g.attributes.lift.needsUpdate = true;
    };
    return mesh;
  }

  // ---------- soft particles ----------
  function facing(count, code, more, shape) {
    var g = new THREE.InstancedBufferGeometry(), at = new Float32Array(count * 4), tint = new Float32Array(count * 4), turn = new Float32Array(count);
    g.setAttribute("position", new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    [["at", at, 4], ["tint", tint, 4], ["turn", turn, 1]].forEach(function (a) { var b = new THREE.InstancedBufferAttribute(a[1], a[2]); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(a[0], b); });
    g.instanceCount = 0;
    var m = new THREE.ShaderMaterial(Object.assign({
      transparent: true, depthWrite: false, uniforms: { thin: { value: 0 }, high: { value: 800 }, sun: { value: new THREE.Vector3(0.4, 0.8, 0.3).normalize() }, warm: { value: new THREE.Color(1, 1, 1) }, cool: { value: new THREE.Color(0.35, 0.4, 0.5) } },
      vertexShader: "attribute vec4 at, tint; attribute float turn; varying vec2 p; varying vec4 c; varying float seed; varying vec3 L; uniform float thin, high; uniform vec3 sun; void main(){ p = position.xy; c = tint; seed = turn; vec4 e = modelViewMatrix * vec4(at.xyz, 1.0); float z = -e.z, s = at.w, least = thin * z / (projectionMatrix[1][1] * high * 0.5);" +
        " if (s < least) { c.rgb *= s * s / (least * least); s = least; } L = (viewMatrix * vec4(sun, 0.0)).xyz; e.xy += p * s; gl_Position = projectionMatrix * e; }",
      fragmentShader: code
    }, more));
    var mesh = new THREE.Mesh(g, m), size = new THREE.Vector2();
    mesh.frustumCulled = false;
    mesh.renderOrder = shape === "spark" ? 6 : 4;
    mesh.onBeforeRender = function (r) { m.uniforms.high.value = r.getDrawingBufferSize(size).y; };
    mesh.put = function (i, x, y, z, s, c, a, w) {
      var k = i * 4;
      at[k] = x; at[k + 1] = y; at[k + 2] = z; at[k + 3] = s;
      tint[k] = c.r; tint[k + 1] = c.g; tint[k + 2] = c.b; tint[k + 3] = a === undefined ? 1 : a;
      turn[i] = w || 0;
    };
    mesh.done = function (n) { g.instanceCount = n; g.attributes.at.needsUpdate = g.attributes.tint.needsUpdate = g.attributes.turn.needsUpdate = true; };
    return mesh;
  }
  function puffs(count) { // turn: any number, makes every puff look different
    return facing(count, NOISE + "varying vec2 p; varying vec4 c; varying float seed; varying vec3 L; uniform vec3 warm, cool; void main(){ float r = length(p); if (r > 1.0) discard; float a = seed * 6.0, k = cos(a), s = sin(a); vec2 w = mat2(k, s, -s, k) * p; float n = fbm(vec3(w * 2.2, seed * 17.0));" +
      " float body = smoothstep(1.0, 0.15, r + (0.5 - n) * 0.95); vec3 nn = normalize(vec3(p + (n - 0.5) * 0.9, sqrt(max(0.05, 1.0 - r * r)))); float l = clamp(dot(nn, normalize(L)) * 0.5 + 0.5, 0.0, 1.0); gl_FragColor = vec4(c.rgb * mix(cool, warm, l * l * (0.55 + 0.9 * n)), 1.0);" + END + " gl_FragColor.a = c.a * body; }", {});
  }
  function sparks(count) {
    var m = facing(count, "varying vec2 p; varying vec4 c; void main(){ float r = length(p); if (r > 1.0) discard; float k = pow(1.0 - r, 2.2); gl_FragColor = vec4(c.rgb * k * c.a, 1.0);" + END + "}", { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor }, "spark");
    m.material.uniforms.thin.value = 1.3;
    return m;
  }

  // ---------- flame ----------
  // wild 0: a calm candle. wild 1: a roaring fire. blue: how much of the foot burns blue.
  function flame(opts) {
    opts = opts || {};
    var u = { t: { value: Math.random() * 50 }, power: { value: 1 }, wild: { value: opts.wild || 0 }, blue: { value: opts.blue === undefined ? 1 : opts.blue }, wind: { value: 0 }, tint: { value: new THREE.Color(1, 1, 1) }, seed: { value: Math.random() * 90 } };
    var w = opts.width || 0.4, h = opts.height || 1.2, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: u, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: "varying vec2 q; uniform float wind; void main(){ q = uv; vec3 o = (modelMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz, f = normalize(vec3(cameraPosition.x - o.x, 0.0, cameraPosition.z - o.z)), s = vec3(f.z, 0.0, -f.x); float sx = length(modelMatrix[0].xyz), sy = length(modelMatrix[1].xyz); vec3 p = o + s * position.x * sx + vec3(wind * position.y * position.y * sy, position.y * sy, 0.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0); }",
      fragmentShader: NOISE + "varying vec2 q; uniform float t, power, wild, blue, seed; uniform vec3 tint; void main(){ float y = q.y, x = (q.x - 0.5) * 2.0; float n = fbm(vec3(x * (1.2 + wild * 1.4), y * 2.4 - t * (1.1 + wild * 1.5), seed + t * 0.25)) - 0.48;" +
        " x += n * (0.16 + wild * 1.15) * smoothstep(0.02, 0.8, y) + sin(t * 2.1 + seed) * 0.05 * y * y * (1.0 - wild);" +
        " float edge = mix(0.52 * pow(max(0.0, sin(3.14159 * pow(clamp(y * 0.96 + 0.03, 0.0, 1.0), 0.62))), 0.85), 0.72 * pow(max(0.0, 1.0 - y), 0.65) * smoothstep(-0.05, 0.12, y), wild), r = abs(x) / max(edge, 0.001);" +
        " float body = smoothstep(1.0, 0.45 - wild * 0.1, r) * smoothstep(1.0, 0.75, y + n * wild * 0.8); body *= mix(1.0, smoothstep(0.02, 0.35, 0.62 - y * 0.55 + n * 1.5), wild);" +
        " float hot = body * (1.0 - 0.45 * r); vec3 c = mix(vec3(0.9, 0.10, 0.01), vec3(1.0, 0.44, 0.06), smoothstep(0.05, 0.5, hot)); c = mix(c, vec3(1.0, 0.82, 0.42), smoothstep(0.45, 0.95, hot)); float foot = smoothstep(0.24, 0.02, y) * blue; float core = smoothstep(0.30, 0.10, y) * smoothstep(0.75, 0.15, r) * (1.0 - wild);" +
        " vec3 light = c * hot * mix(3.0, 2.0, wild) * (1.0 - foot * 0.92) * (1.0 - 0.72 * core); light += vec3(0.05, 0.16, 0.95) * body * foot * 1.3 * smoothstep(0.1, 0.9, r + 0.25); gl_FragColor = vec4(light * power * tint, 1.0);" + END + " gl_FragColor.a = body * mix(0.55, 0.8, wild) * min(1.0, power) * (1.0 - foot); }"
    }));
    m.scale.set(w * 2.4, h, 1);
    m.renderOrder = 5;
    m.frustumCulled = false;
    m.uniforms = u;
    m.step = function (dt) { u.t.value += dt; };
    return m;
  }

  // ---------- sound: everything is filtered noise ----------
  function sound() {
    var ctx = null, live = false, white = null;
    function burst(when, length, volume, from, to, sharp) {
      if (!live) return;
      var s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), t = ctx.currentTime + when;
      s.buffer = white; s.loop = true;
      f.type = "lowpass"; f.frequency.setValueAtTime(from, t); f.frequency.exponentialRampToValueAtTime(to, t + length);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(volume, t + sharp); g.gain.exponentialRampToValueAtTime(0.0001, t + length);
      s.connect(f); f.connect(g); g.connect(ctx.destination);
      s.start(t, Math.random() * 2); s.stop(t + length + 0.1);
    }
    return {
      on: function () {
        var A = window.AudioContext || window.webkitAudioContext;
        if (!A) return;
        if (!ctx) {
          ctx = new A(); white = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate);
          for (var d = white.getChannelData(0), i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        }
        ctx.resume(); live = true;
      },
      off: function () { live = false; if (ctx) ctx.suspend(); },
      boom: function (when, volume, length) { burst(when || 0, length || 2.2, volume || 0.5, 420, 45, 0.02); },
      crack: function (when, volume) { burst(when || 0, 0.35, volume || 0.35, 7000, 500, 0.004); },
      rumble: function (when, volume, length) { for (var i = 0; i < 5; i++) burst((when || 0) + i * (length || 4) * 0.16 * (0.6 + Math.random() * 0.8), (length || 4) * 0.5, (volume || 0.4) * (0.5 + Math.random() * 0.5), 260, 40, 0.12); },
      fizz: function (when, volume, length) { burst(when || 0, length || 1.2, volume || 0.05, 9000, 3000, 0.1); }
    };
  }

  window.Cinema = { film: film, sky: sky, water: water, puffs: puffs, sparks: sparks, flame: flame, sound: sound, NOISE: NOISE, SKY: SKY, END: END };
})();
