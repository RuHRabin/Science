/* What makes a picture look photographed instead of drawn. Load it after three.js (r128) and before scene-kit.js.
   It improves the built-in materials of three.js for every page, so modules do not have to do anything:

   shadows   get softer with distance, as under a real lamp (light.shadow.radius sets the size of the lamp)
   wear      every solid surface gets fingerprints, hairline scratches and fine grain (assets/light/wear.webp).
             Real.size(x) tells it how large the scene is; material.defines.CLEAN = 1 switches it off for one material

   It adds window.Real:
   glass(hex, opacity, bend)   glass, water or ice that bends the picture behind it. The camera does this to every see-through
             MeshPhysicalMaterial by itself; material.userData.flat = true prevents it
   camera(renderer, scene, camera, opts)          the finished photograph: contact shade, depth of field, glow, grain
   surface(name, { span, tint, gloss, bump })      a photographed material (assets/surface)
   prop(name, { parts, scale, at, turn })         a scanned object (assets/props)
   trees(count, { sun })                         pictures of scanned trees that face the viewer
   ground(names), GROUND, image(name)             photographs for the shaders and canvases of a module
   mirror(renderer, scene, mesh, y, { blur, power })  lets a level top mirror the scene; put the result in scene.userData.mirror */
(function () {
  "use strict";
  var THREE = window.THREE;
  if (!THREE) return;
  var here = (document.currentScript && document.currentScript.src || "assets/real.js").replace(/[^\/]*$/, "");
  var quality = "auto"; // the reader can choose in the menu: auto, best or fast
  try { quality = localStorage.getItem("science-quality") || "auto"; } catch (e) { /* private mode */ }
  var phone = quality === "fast" || (quality !== "best" && !!(window.matchMedia && matchMedia("(pointer: coarse)").matches)), C = THREE.ShaderChunk;
  var FULL = "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";

  /* ---------- Shared pictures for built-in materials ----------
     three.js copies the uniforms of each material. A texture that hides its type is passed on instead of being copied. */
  function shared(texture) { texture.isTexture = false; return texture; }
  var wear = shared(new THREE.DataTexture(new Uint8Array([128, 0, 128]), 1, 1, THREE.RGBFormat));
  wear.wrapS = wear.wrapT = THREE.RepeatWrapping;
  wear.needsUpdate = true;
  function give(name, value) { ["standard", "physical"].forEach(function (k) { THREE.ShaderLib[k].uniforms[name] = { value: value }; }); }
  give("realWear", wear);
  new THREE.ImageLoader().load(here + "light/wear.webp", function (img) {
    wear.image = img; wear.isDataTexture = false; wear.format = THREE.RGBAFormat;
    wear.generateMipmaps = true; wear.minFilter = THREE.LinearMipmapLinearFilter; wear.magFilter = THREE.LinearFilter; wear.anisotropy = 4;
    wear.needsUpdate = true;
  });

  // three.js names a shader program after the text of onBeforeCompile. Our patches wrap each other, so they need names of their own.
  function name(m, text) { var first = m.realName || String(m.onBeforeCompile); m.realName = text + first; m.customProgramCacheKey = function () { return m.realName; }; }

  /* ---------- Wear ---------- */
  var size = 2; // radius of the scene
  C.common += "\n#ifdef STANDARD\nvarying vec3 vRealP, vRealN;\n#endif\n";
  C.uv_vertex += "\n#ifdef STANDARD\n{ vec3 s = vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vRealP = position * s; vRealN = normal;\n#ifdef USE_INSTANCING\nvRealP *= vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); float k = float(gl_InstanceID); vRealP += fract(k * vec3(0.618, 0.755, 0.570)) * 9.0 * s;\n#endif\n}\n#endif\n";
  var rough = C.roughnessmap_fragment, bumps = C.normal_fragment_maps, coat = C.lights_physical_fragment;
  function build() {
    var f = (0.62 / size).toFixed(5), lift = (size * 0.00035).toFixed(7);
    C.roughnessmap_pars_fragment = "uniform sampler2D realWear; vec3 realWorn = vec3(0.5, 0.0, 0.5), realFine = vec3(0.5); float realSmudge = 0.0;\n#ifdef USE_ROUGHNESSMAP\nuniform sampler2D roughnessMap;\n#endif\n" +
      "vec3 realBump(vec3 n, float h, float front) { vec3 p = -vViewPosition, x = dFdx(p), y = dFdy(p), a = cross(y, n), b = cross(n, x); float d = dot(x, a) * front; vec3 g = sign(d) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(d) * n - g); }\n" +
      "vec3 realLook(vec3 p, vec3 w) { return texture2D(realWear, p.yz).rgb * w.x + texture2D(realWear, p.zx).rgb * w.y + texture2D(realWear, p.xy).rgb * w.z; }\n";
    C.roughnessmap_fragment = rough + "\n#ifndef CLEAN\nvec3 realW = pow(abs(normalize(vRealN + 1e-5)), vec3(6.0)); realW /= realW.x + realW.y + realW.z;\n" +
      "realWorn = realLook(vRealP * " + f + ", realW); realFine = realLook(vRealP.yzx * " + f + " * 4.7 + 0.37, realW.yzx);\n" +
      "realSmudge = (realWorn.r - 0.5) * 2.0; roughnessFactor = clamp(roughnessFactor + realSmudge * 0.085 * (0.35 + metalness) + realWorn.g * 0.10 + (realFine.b - 0.5) * 0.12 * roughnessFactor, 0.0, 1.0); diffuseColor.rgb *= 1.0 + (realFine.b - 0.5) * 0.10 * roughness + (realWorn.r - 0.5) * 0.05;\n#endif\n";
    C.normal_fragment_maps = bumps + "\n#ifndef CLEAN\nnormal = realBump(normal, (realFine.b * (0.35 + 1.5 * roughness * roughness) - realWorn.g * 0.55) * " + lift + ", faceDirection);\n#endif\n";
    C.lights_physical_fragment = coat.replace("material.clearcoatRoughness = clearcoatRoughness;", "material.clearcoatRoughness = clearcoatRoughness;\n#ifndef CLEAN\nmaterial.clearcoatRoughness = clamp(clearcoatRoughness + max(0.0, realSmudge) * 0.13 + realWorn.g * 0.12, 0.0, 1.0);\n#endif");
  }
  build();

  /* ---------- Soft shadows: first find what blocks the light, then blur by its distance ---------- */
  var LOOK = phone ? 6 : 12, TAPS = phone ? 10 : 24;
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(/float getShadow\([\s\S]*?\n\t}\n(?=\tvec2 cubeToUV)/, "" +
    "float getShadow(sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord) {\n" +
    " vec3 s = shadowCoord.xyz / shadowCoord.w, x = dFdx(s), y = dFdy(s); s.z += shadowBias; float det = x.x * y.y - x.y * y.x;\n" +
    " vec2 slope = abs(det) > 1e-12 ? clamp(vec2(y.y * x.z - x.y * y.z, x.x * y.z - y.x * x.z) / det, -4.0, 4.0) : vec2(0.0);\n" + // the surface itself leans in the light: follow it
    " if (s.x < 0.0 || s.x > 1.0 || s.y < 0.0 || s.y > 1.0 || s.z > 1.0) return 1.0;\n" +
    " float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), lamp = shadowRadius * 0.16, tex = 1.0 / shadowMapSize.x, wide = clamp(lamp * 0.22, 2.0 * tex, 0.06), sum = 0.0, n = 0.0;\n" +
    " for (int i = 0; i < " + LOOK + "; i++) { float k = (float(i) + 0.5) / " + LOOK + ".0, g = float(i) * 2.399963 + turn; vec2 o = sqrt(k) * vec2(cos(g), sin(g)) * wide; float d = unpackRGBAToDepth(texture2D(shadowMap, s.xy + o)); if (d < s.z + min(dot(o, slope), 0.0) - 0.0016) { sum += d; n += 1.0; } }\n" +
    " if (n < 0.5) return 1.0;\n" +
    " float r = clamp((s.z - sum / n) * lamp, 1.2 * tex, 0.05), light = 0.0;\n" +
    " for (int i = 0; i < " + TAPS + "; i++) { float k = (float(i) + 0.5) / " + TAPS + ".0, g = float(i) * 2.399963 + turn; vec2 o = sqrt(k) * vec2(cos(g), sin(g)) * r; light += step(s.z + clamp(dot(o, slope), -0.02, 0.0) - 0.0012, unpackRGBAToDepth(texture2D(shadowMap, s.xy + o))); }\n" +
    " return light / " + TAPS + ".0;\n}\n");

  /* ---------- Glass: the picture behind it is bent, tinted and mirrored at the edges ----------
     Just before a piece of glass is drawn, everything drawn so far is copied, so glass behind glass works, too. */
  var behind = shared(new THREE.Texture()), hold = null, was = new THREE.Vector2(), now = new THREE.Vector2(), zero = new THREE.Vector2(), screen = { value: new THREE.Vector2(1, 1) }, film = { value: 0 }, room = { copies: 0, on: true };
  function copy(r) {
    if (!room.on || room.copies >= (phone ? 4 : 14)) return;
    var target = r.getRenderTarget(), gl = r.getContext();
    if (target) now.set(target.width, target.height); else r.getDrawingBufferSize(now);
    if (!hold || !now.equals(was) || hold.film !== !!target) {
      was.copy(now);
      if (hold) hold.dispose();
      hold = target ? new THREE.WebGLRenderTarget(now.x, now.y, { type: target.texture.type, format: THREE.RGBAFormat, depthBuffer: false }) : new THREE.DataTexture(new Uint8Array(now.x * now.y * 3), now.x, now.y, THREE.RGBFormat);
      hold.film = !!target;
      if (!target) { hold.unpackAlignment = 1; hold.minFilter = hold.magFilter = THREE.LinearFilter; hold.needsUpdate = true; }
    }
    room.copies++;
    if (target) { // a multisampled target has to be resolved
      var from = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      r.setRenderTarget(hold);
      var to = gl.getParameter(gl.FRAMEBUFFER_BINDING);
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to);
      gl.blitFramebuffer(0, 0, now.x, now.y, 0, 0, now.x, now.y, gl.COLOR_BUFFER_BIT, gl.NEAREST);
      gl.bindFramebuffer(gl.FRAMEBUFFER, to);
      r.setRenderTarget(target);
    } else r.copyFramebufferToTexture(zero, hold);
    screen.value.copy(now); film.value = target ? 1 : 0;
  }
  function before(r) { if (this.renderOrder !== room.order || !room.copies) { room.order = this.renderOrder; copy(r); } if (this.material.userData.glass) this.material.userData.back.value = hold ? hold.isWebGLRenderTarget ? hold.texture : hold : null; }
  // Turns a see-through material into real glass. Its colour is the tint, its opacity how strongly it colours, its roughness how frosted it is.
  function melt(m, bend) {
    var back = { value: null }, U = { back: back, screen: screen, film: film, bend: { value: bend } }, first = m.onBeforeCompile;
    name(m, "glass|");
    m.userData.back = back; m.userData.glass = U;
    if (m.side === THREE.DoubleSide) m.depthWrite = true; // the nearest face wins
    m.defines = Object.assign({}, m.defines, { CLEAN: 1 });
    m.onBeforeCompile = function (s, r) {
      if (first) first.call(m, s, r);
      Object.assign(s.uniforms, U);
      s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform sampler2D back; uniform vec2 screen; uniform float bend, film;\nvec3 seen(vec2 u) { return texture2D(back, clamp(u, 0.002, 0.998)).rgb; }\nvoid main() {")
        .replace("#include <tonemapping_fragment>", "float facing = clamp(abs(dot(normal, normalize(vViewPosition))), 0.0, 1.0), edge = 0.04 + 0.96 * pow(1.0 - facing, 5.0); vec3 milk = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse) * diffuseColor.a * diffuseColor.a * 0.55; gl_FragColor.rgb = reflectedLight.directSpecular + reflectedLight.indirectSpecular + milk + totalEmissiveRadiance;\n#include <tonemapping_fragment>")
        .replace("#include <dithering_fragment>", "{ vec2 at = gl_FragCoord.xy / screen, off = -normal.xy * bend * (1.0 - 0.4 * facing) * 1.2 / max(0.2, vViewPosition.z) * vec2(screen.y / screen.x, 1.0); vec3 b = vec3(seen(at + off * 0.985).r, seen(at + off).g, seen(at + off * 1.015).b);" +
          " if (roughness > 0.08) { float turn = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5) * 6.283; for (int i = 0; i < 12; i++) { float g = float(i) * 2.399963 + turn; b += seen(at + off + vec2(cos(g), sin(g)) * sqrt(float(i) + 0.5) * roughness * 0.014); } b /= 13.0; }" +
          " vec3 hue = diffuseColor.rgb / max(0.02, max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b))); float way = diffuseColor.a * 1.5 / max(0.3, facing); vec3 through = pow(clamp(hue * 0.74 + 0.25, 0.02, 1.0), vec3(way)) * (1.0 - edge * 0.85) * (1.0 - 0.45 * diffuseColor.a * diffuseColor.a);" +
          " gl_FragColor = film > 0.5 ? vec4(b * through + gl_FragColor.rgb, 1.0) : vec4(pow(pow(b, vec3(2.2)) * through + pow(max(gl_FragColor.rgb, 0.0), vec3(2.2)), vec3(0.454545)), 1.0); }\n#include <dithering_fragment>");
    };
    m.needsUpdate = true;
    return m;
  }
  function glass(hex, opacity, bend, more) { return melt(new THREE.MeshPhysicalMaterial(Object.assign({ color: new THREE.Color(hex).convertSRGBToLinear(), roughness: 0.03, clearcoat: 1, transparent: true, opacity: opacity === undefined ? 0.2 : opacity }, more || {})), bend === undefined ? 0.12 : bend); }
  // Called once per frame: finds glass that nobody has prepared yet. material.userData.flat = true leaves a material as it is.
  var sphere = new THREE.Sphere();
  function look(scene, names) {
    room.copies = 0;
    scene.traverseVisible(function (o) {
      if (o.isLabel) { if (names) names.push(o); return; }
      var m = o.material;
      if (!m || !m.isMeshPhysicalMaterial || !m.transparent) return;
      if (!m.userData.glass) {
        if (m.userData.flat || m.opacity > 0.93 || m.blending !== THREE.NormalBlending) return;
        if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere();
        sphere.copy(o.geometry.boundingSphere).applyMatrix4(o.matrixWorld);
        if (m.opacity > 0.35 && !o.isInstancedMesh) o.castShadow = true; // coloured liquids take light away
        melt(m, Math.min(0.45, sphere.radius * (o.isInstancedMesh ? 0.02 : 0.16)));
      }
      if (o.onBeforeRender !== before) o.onBeforeRender = before;
    });
  }

  /* ---------- Mirroring table tops: the scene is drawn once more, upside down, and shines through the polish ---------- */
  function mirror(renderer, scene, mesh, y, opts) {
    opts = opts || {};
    var eye = new THREE.PerspectiveCamera(), target = new THREE.WebGLRenderTarget(512, 512, { minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true }), M = { value: new THREE.Matrix4() }, on = { value: 0 }, size = new THREE.Vector2(), plane = new THREE.Plane(), clip = new THREE.Vector4(), Q = new THREE.Vector4(), black = new THREE.Color(0), kept = new THREE.Color(), m = mesh.material, first = m.onBeforeCompile;
    name(m, "mirror|");
    m.onBeforeCompile = function (s, r) {
      if (first) first.call(m, s, r);
      Object.assign(s.uniforms, { mirrorMap: { value: target.texture }, mirrorM: M, mirrorOn: on, mirrorBlur: { value: opts.blur === undefined ? 2.4 : opts.blur }, mirrorPower: { value: opts.power === undefined ? 1 : opts.power } });
      s.vertexShader = s.vertexShader.replace("void main() {", "varying vec4 vMirror; uniform mat4 mirrorM;\nvoid main() {").replace("#include <fog_vertex>", "#include <fog_vertex>\nvMirror = mirrorM * modelMatrix * vec4(position, 1.0);");
      s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec4 vMirror; uniform sampler2D mirrorMap; uniform float mirrorOn, mirrorBlur, mirrorPower;\nvoid main() {")
        .replace("#include <tonemapping_fragment>", "if (mirrorOn > 0.5) { vec3 up = inverseTransformDirection(normal, viewMatrix); float seenAt = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), rf = clamp(roughnessFactor, 0.0, 1.0), F = (0.045 + 0.955 * pow(1.0 - seenAt, 5.0)) * (1.0 - rf * 0.75) * mirrorPower * step(0.5, up.y); vec2 u = vMirror.xy / vMirror.w + up.xz * 0.05; float l = mirrorBlur * (0.3 + rf * 1.6), d = exp2(l) / 512.0; vec4 k = textureLod(mirrorMap, u, l) * 0.4 + (textureLod(mirrorMap, u + vec2(d, 0.0), l) + textureLod(mirrorMap, u - vec2(d, 0.0), l) + textureLod(mirrorMap, u + vec2(0.0, d), l) + textureLod(mirrorMap, u - vec2(0.0, d), l)) * 0.15; gl_FragColor.rgb = gl_FragColor.rgb * (1.0 - k.a * F) + k.rgb * F * 1.25; }\n#include <tonemapping_fragment>");
    };
    m.needsUpdate = true;
    var hidden = [];
    return function (cam, off) {
      on.value = 0;
      if (off || !mesh.visible || !mesh.parent || cam.position.y < y + 0.02) return;
      renderer.getDrawingBufferSize(size);
      var w = Math.ceil(size.x / (phone ? 3 : 2)), h = Math.ceil(size.y / (phone ? 3 : 2));
      if (target.width !== w || target.height !== h) target.setSize(w, h);
      eye.matrixAutoUpdate = false;
      // the camera under the table: its world matrix mirrored at height y
      var e = cam.matrixWorld.elements, a = eye.matrixWorld.elements, i;
      for (i = 0; i < 16; i++) a[i] = e[i];
      a[1] = -e[1]; a[5] = -e[5]; a[9] = -e[9]; a[13] = 2 * y - e[13];
      a[0] = -a[0]; a[1] = -a[1]; a[2] = -a[2]; // turn it back into a right-handed camera: the picture is flipped sideways
      eye.matrixWorldInverse.copy(eye.matrixWorld).invert();
      eye.projectionMatrix.copy(cam.projectionMatrix);
      if (cam.view) eye.projectionMatrix.elements[8] *= -1;
      M.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(eye.projectionMatrix).multiply(eye.matrixWorldInverse);
      // cut away what is below the table
      plane.setComponents(0, 1, 0, -y).applyMatrix4(eye.matrixWorldInverse);
      clip.set(plane.normal.x, plane.normal.y, plane.normal.z, plane.constant);
      var p = eye.projectionMatrix.elements;
      Q.set((Math.sign(clip.x) + p[8]) / p[0], (Math.sign(clip.y) + p[9]) / p[5], -1, (1 + p[10]) / p[14]);
      clip.multiplyScalar(2 / clip.dot(Q));
      p[2] = clip.x; p[6] = clip.y; p[10] = clip.z + 1; p[14] = clip.w;
      eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
      hidden.length = 0;
      scene.traverseVisible(function (o) { if (o === mesh || o.isLabel || o.isBackdrop || (o.material && o.material.userData && o.material.userData.glass)) hidden.push(o); });
      hidden.forEach(function (o) { o.visible = false; });
      var alpha = renderer.getClearAlpha(), back = renderer.getRenderTarget(), shadows = renderer.shadowMap.autoUpdate, bg = scene.background;
      renderer.getClearColor(kept); renderer.setClearColor(black, 0); scene.background = null; renderer.shadowMap.autoUpdate = false;
      eye.isMirror = true;
      renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, eye); renderer.setRenderTarget(back);
      renderer.setClearColor(kept, alpha); scene.background = bg; renderer.shadowMap.autoUpdate = shadows;
      hidden.forEach(function (o) { o.visible = true; });
      on.value = 1;
    };
  }

  /* ---------- Depth of the solid things, used for contact shade and depth of field ---------- */
  function deep(renderer, scene, camera) {
    var last = new THREE.Vector2(), hidden = [], tinted = [], px = new THREE.Vector2(), depth = new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
    depth.depthTexture = new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
    var plain = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    return {
      texture: depth.depthTexture,
      take: function (size) {
        if (!size.equals(last)) { last.copy(size); depth.setSize(size.x, size.y); }
        hidden.length = tinted.length = 0;
        scene.traverseVisible(function (o) {
          if (o.material && (o.material.transparent || !o.material.depthWrite || o.material.userData.thin || o.isSprite || o.isPoints || o.isLine)) hidden.push(o);
          else if (o.isInstancedMesh && o.instanceColor) tinted.push([o, o.instanceColor]); // one plain material cannot serve objects with and without colours per copy
        });
        tinted.forEach(function (t) { t[0].instanceColor = null; });
        hidden.forEach(function (o) { o.visible = false; });
        var shadows = renderer.shadowMap.autoUpdate, back = renderer.getRenderTarget();
        renderer.shadowMap.autoUpdate = false;
        scene.overrideMaterial = plain;
        renderer.setRenderTarget(depth);
        renderer.render(scene, camera);
        scene.overrideMaterial = null;
        renderer.setRenderTarget(back);
        renderer.shadowMap.autoUpdate = shadows;
        hidden.forEach(function (o) { o.visible = true; });
        tinted.forEach(function (t) { t[0].instanceColor = t[1]; });
      }
    };
  }

  var AT = "vec3 at(vec2 u) { vec4 p = inv * vec4(vec3(u, texture2D(depth, u).r) * 2.0 - 1.0, 1.0); return p.xyz / p.w; }";
  /* The finished photograph. Call render() in place of renderer.render().
     opts: contact (how far things shade each other, 0 for none), blur (strength of the depth of field), focus (function: distance that is sharp),
     glow, dark (corners), grain. Labels are drawn last, so they stay sharp. */
  function camera(renderer, scene, cam, opts) {
    opts = opts || {};
    var out = { contact: opts.contact || 0, radius: opts.contact || 0, blur: opts.blur === undefined ? 1 : opts.blur, glow: opts.glow === undefined ? 0.34 : opts.glow, dark: opts.dark === undefined ? 0.34 : opts.dark, grain: opts.grain === undefined ? 1 : opts.grain, focus: opts.focus, calm: opts.calm, render: function () { renderer.render(scene, cam); } };
    if (!renderer.capabilities.isWebGL2) return out;
    renderer.shaded = true;
    var full = new THREE.Vector2(), old = new THREE.Vector2(), shot = null, shade, bright, bright2, far, eyes = deep(renderer, scene, cam), pass = new THREE.Scene(), flat = new THREE.Camera(), names = [], plainRT = { depthBuffer: false };
    var U = { depth: { value: eyes.texture }, inv: { value: new THREE.Matrix4() }, px: { value: new THREE.Vector2() }, proj: { value: 1 }, radius: { value: 1 }, map: { value: null }, ao: { value: null }, glowMap: { value: null }, farMap: { value: null }, step: { value: new THREE.Vector2() }, focus: { value: 5 }, blur: { value: 1 }, glow: { value: 0 }, dark: { value: 0 }, grain: { value: 0 }, t: { value: 0 }, high: { value: 1 }, isAo: { value: 0 } };
    function mat(code) { return new THREE.ShaderMaterial({ uniforms: U, vertexShader: FULL, depthTest: false, depthWrite: false, toneMapped: false, blending: THREE.NoBlending, fragmentShader: "varying vec2 q; uniform sampler2D depth, map, ao, glowMap, farMap; uniform mat4 inv; uniform vec2 px, step; uniform float proj, radius, focus, blur, glow, dark, grain, t, high, isAo;\n" + AT +
      // Size of the blur circle, in parts of the picture height. The far background is a photograph that is out of focus already.
      "float coc(vec2 u) { float d = texture2D(depth, u).r; if (d > 0.99999) return 0.0; float z = -at(u).z; return clamp(blur * 0.013 * (z - focus) / max(z, 0.1) * smoothstep(0.05, 0.16, abs(z - focus) / focus), -0.010, 0.014); }\n" + code }); }
    var measure = mat("void main() { if (texture2D(depth, q).r > 0.99999) { gl_FragColor = vec4(1.0); return; }" +
      "vec3 p = at(q), l = p - at(q - vec2(px.x, 0.0)), r = at(q + vec2(px.x, 0.0)) - p, b = p - at(q - vec2(0.0, px.y)), t2 = at(q + vec2(0.0, px.y)) - p;" +
      "vec3 n = normalize(cross(abs(l.z) < abs(r.z) ? l : r, abs(b.z) < abs(t2.z) ? b : t2));" +
      "float reach = min(radius * proj / -p.z, 0.25), turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), sum = 0.0;" +
      "for (int i = 0; i < 16; i++) { float k = (float(i) + 0.5) / 16.0, g = k * 6.2831853 * 5.0 + turn; vec2 u = q + reach * k * vec2(cos(g) * px.x / px.y, sin(g)); vec3 v = at(u) - p; float d2 = dot(v, v);" +
      "sum += max(dot(v, n) / sqrt(d2 + 1e-6) - 0.08, 0.0) * max(1.0 - d2 / (radius * radius), 0.0); }" +
      "gl_FragColor = vec4(vec3(clamp(1.0 - 2.2 * sum / 16.0, 0.0, 1.0)), 1.0); }");
    var pick = mat("void main() { vec3 c = vec3(0.0); for (int i = -1; i <= 1; i++) for (int j = -1; j <= 1; j++) c += texture2D(map, q + vec2(i, j) * step * 1.33).rgb; c /= 9.0; float b = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(c * smoothstep(0.62, 1.0, b), 1.0); }");
    var wash = mat("void main() { vec3 c = texture2D(map, q).rgb * 0.227; c += (texture2D(map, q + step * 1.385).rgb + texture2D(map, q - step * 1.385).rgb) * 0.316 + (texture2D(map, q + step * 3.231).rgb + texture2D(map, q - step * 3.231).rgb) * 0.0702; gl_FragColor = vec4(c, 1.0); }");
    // Depth of field: each point of a blurred thing becomes a small disc of light, and bright points win
    var spread = mat("void main() { float own = coc(q), big = abs(own); vec3 c = texture2D(map, q).rgb; float w = 1.0; vec3 s = c; float turn = 6.2831853 * fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))), near = 0.0;" +
      "for (int i = 0; i < 28; i++) { float k = sqrt((float(i) + 0.5) / 28.0), g = float(i) * 2.399963 + turn; vec2 u = q + vec2(cos(g) * step.x / step.y, sin(g)) * k * 0.013; float o = coc(u), r = k * 0.013; float hit = smoothstep(r - 0.002, r + 0.002, o < 0.0 ? -o : min(abs(o), max(big, 0.0))); vec3 x = texture2D(map, u).rgb; hit *= 0.4 + 2.0 * pow(max(x.r, max(x.g, x.b)), 4.0); s += x * hit; w += hit; near += o < 0.0 ? smoothstep(r - 0.002, r + 0.002, -o) : 0.0; }" +
      "gl_FragColor = vec4(s / w, clamp(max(big * 260.0, near / 9.0), 0.0, 1.0)); }");
    var develop = mat("float shadeAt(vec2 u) { if (isAo < 0.5) return 1.0; float d = texture2D(depth, u).r; if (d > 0.99999) return 1.0; float z = at(u).z, s = 0.0, w = 0.0; for (int i = -2; i <= 2; i++) for (int j = -2; j <= 2; j++) { vec2 v = u + vec2(i, j) * px; float k = exp(-abs(at(v).z - z) / (0.12 * radius)) + 1e-4; s += k * texture2D(ao, v).r; w += k; } return s / w; }\n" +
      "void main() { vec2 v = q - 0.5; float rr = dot(v, v); vec2 fringe = v * rr * 0.0032; vec3 c = vec3(texture2D(map, q - fringe).r, texture2D(map, q).g, texture2D(map, q + fringe).b);" +
      "vec3 near = texture2D(map, q + vec2(step.x, 0.0)).rgb + texture2D(map, q - vec2(step.x, 0.0)).rgb + texture2D(map, q + vec2(0.0, step.y)).rgb + texture2D(map, q - vec2(0.0, step.y)).rgb; c = max(c + (c - near * 0.25) * 0.22, 0.0);" +
      "float a = shadeAt(q); c *= a * (1.0 + 0.10 * (1.0 - a) * vec3(1.0, 0.35, 0.0));" +
      "if (blur > 0.0) { vec4 f = texture2D(farMap, q); c = mix(c, f.rgb * a, f.a); }" +
      "vec3 g = texture2D(glowMap, q).rgb * glow; c = c + g * (1.0 - c); c *= 1.0 - dark * smoothstep(0.12, 0.72, rr * 1.7);" +
      "float lum = dot(c, vec3(0.3, 0.59, 0.11)); c = mix(vec3(lum), c, 1.04); c = c + vec3(0.004, 0.005, 0.008) * (1.0 - lum);" + // film is never quite black
      "float n = fract(sin(dot(gl_FragCoord.xy + t, vec2(12.9898, 78.233))) * 43758.5453) + fract(sin(dot(gl_FragCoord.xy + t * 1.7, vec2(39.346, 11.135))) * 24634.6345) - 1.0; c += n * grain * 0.016 * (0.45 + 0.9 * sqrt(max(lum, 0.0)) * (1.0 - lum));" +
      "gl_FragColor = vec4(c, 1.0); }");
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), pick);
    quad.frustumCulled = false; pass.add(quad);
    function run(m, map, x, y, target) { U.map.value = map; U.step.value.set(x, y); quad.material = m; renderer.setRenderTarget(target); renderer.render(pass, flat); }
    var frame = 0;
    out.render = function () {
      names.length = 0;
      look(scene, names);
      var level = renderer.level || 0;
      if (scene.userData.mirror) scene.userData.mirror(cam, level > 0);
      if (renderer.simple) { renderer.render(scene, cam); return; } // see keepPace in scene-kit.js
      names.forEach(function (o) { o.visible = false; });
      renderer.render(scene, cam);
      renderer.getDrawingBufferSize(full);
      if (!full.equals(old)) {
        old.copy(full);
        [shot, shade, bright, bright2, far].forEach(function (x) { if (x) x.dispose(); });
        shot = new THREE.DataTexture(new Uint8Array(full.x * full.y * 3), full.x, full.y, THREE.RGBFormat);
        shot.unpackAlignment = 1; shot.generateMipmaps = false; shot.minFilter = shot.magFilter = THREE.LinearFilter; shot.needsUpdate = true;
        shade = new THREE.WebGLRenderTarget(Math.ceil(full.x / 2), Math.ceil(full.y / 2), plainRT);
        far = shade.clone();
        bright = new THREE.WebGLRenderTarget(Math.max(2, full.x >> 2), Math.max(2, full.y >> 2), plainRT);
        bright2 = bright.clone();
        U.px.value.set(2 / full.x, 2 / full.y);
      }
      var shadows = renderer.shadowMap.autoUpdate, clear = renderer.autoClear, blur = level > 0 || phone ? 0 : out.blur, need = out.contact > 0 || blur > 0;
      if (need) eyes.take(full);
      renderer.shadowMap.autoUpdate = false;
      U.inv.value.copy(cam.projectionMatrixInverse); U.proj.value = cam.projectionMatrix.elements[5] / 2; U.radius.value = out.contact || 1;
      U.isAo.value = out.contact > 0 ? 1 : 0; U.blur.value = blur; U.focus.value = out.focus ? out.focus() : 5; U.glow.value = out.glow; U.dark.value = out.dark; U.grain.value = out.grain; U.t.value = out.calm ? 0 : (frame++ % 97) * 3.1;
      if (out.contact > 0) run(measure, null, 0, 0, shade);
      renderer.setRenderTarget(null);
      renderer.copyFramebufferToTexture(zero, shot);
      run(pick, shot, 1 / full.x, 1 / full.y, bright);
      for (var k = 1; k < 5; k += 1.6) { run(wash, bright.texture, k / bright.width, 0, bright2); run(wash, bright2.texture, 0, k / bright.height, bright); }
      if (blur > 0) run(spread, shot, 1 / full.x, 1 / full.y, far);
      U.ao.value = shade.texture; U.glowMap.value = bright.texture; U.farMap.value = far.texture;
      renderer.autoClear = false;
      run(develop, shot, 1 / full.x, 1 / full.y, null);
      U.ao.value = U.glowMap.value = U.farMap.value = null;
      if (names.length) { // words last, on top of the finished picture
        var mask = cam.layers.mask;
        names.forEach(function (o) { o.visible = true; o.layers.enable(9); });
        cam.layers.set(9);
        renderer.render(scene, cam);
        cam.layers.mask = mask;
      }
      renderer.autoClear = clear;
      renderer.shadowMap.autoUpdate = shadows;
    };
    return out;
  }

  /* ---------- Photographed surfaces ----------
     Each has two pictures: the colour, and one with the relief (red, green) and the roughness (blue). */
  var loader = new THREE.TextureLoader(), pictures = {};
  function picture(file, colour) {
    return pictures[file] || (pictures[file] = (function () { var t = loader.load(here + file); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (/^props\/(?!trees)/.test(file)) t.flipY = false; if (colour) t.encoding = THREE.sRGBEncoding; return t; })());
  }
  // Adds to a material: relief and roughness from the second picture, and what opts asks for.
  // opts: gloss (multiplies the roughness), bump, tint, flatten (0 to 1: takes the colour out, so that tint decides), boost (brighter), span (scene units per picture: projected from three sides, so no UV map is needed)
  function dress(m, o) {
    var first = m.onBeforeCompile, U = { realGloss: { value: o.gloss === undefined ? 1 : o.gloss }, realFlat: { value: o.flatten || 0 }, realBoost: { value: o.boost || 1 }, realSpan: { value: 1 / (o.span || 1) } };
    m.userData.real = U;
    name(m, "dress|" + (o.then ? String(o.then) : ""));
    if (o.bump !== undefined) m.normalScale.set(o.bump, o.bump);
    if (o.span) m.defines = Object.assign({}, m.defines, { SPAN: 1 });
    m.onBeforeCompile = function (s, r) {
      if (first) first.call(m, s, r);
      Object.assign(s.uniforms, U);
      s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform float realGloss, realFlat, realSpan, realBoost;\nvoid main() {")
        .replace("#include <map_fragment>", "\n#ifdef SPAN\nvec3 rw = pow(abs(normalize(vRealN + 1e-5)), vec3(5.0)); rw /= rw.x + rw.y + rw.z; vec3 rp = vRealP * realSpan;\nvec4 realC = mapTexelToLinear(texture2D(map, rp.zy)) * rw.x + mapTexelToLinear(texture2D(map, rp.xz)) * rw.y + mapTexelToLinear(texture2D(map, rp.xy)) * rw.z; vec3 realN = texture2D(normalMap, rp.zy).rgb * rw.x + texture2D(normalMap, rp.xz).rgb * rw.y + texture2D(normalMap, rp.xy).rgb * rw.z;\n#else\nvec4 realC = mapTexelToLinear(texture2D(map, vUv)); vec3 realN = texture2D(normalMap, vUv).rgb;\n#endif\n" +
          "realC.rgb = mix(realC.rgb, vec3(dot(realC.rgb, vec3(0.333))), realFlat) * realBoost; diffuseColor *= realC;")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\nroughnessFactor = clamp(realN.b * realGloss + (roughnessFactor - roughness), 0.04, 1.0);")
        .replace("#include <normal_fragment_maps>", "\n#ifdef SPAN\n{ float hx = (realN.r - 0.5) * normalScale.x, hy = (realN.g - 0.5) * normalScale.y; vec3 up = abs(vRealN.y) > 0.7 ? vec3(0.0, 0.0, -1.0) : vec3(0.0, 1.0, 0.0); vec3 vu = normalize((viewMatrix * vec4(up, 0.0)).xyz), side = normalize(cross(vu, normal)), top = cross(normal, side); normal = normalize(normal + 1.6 * (side * hx + top * hy)); }\n#else\n{ vec2 xy = (realN.rg * 2.0 - 1.0) * normalScale; normal = perturbNormal2Arb(-vViewPosition, normal, vec3(xy, sqrt(max(0.05, 1.0 - dot(xy, xy)))), faceDirection); }\n#endif\n");
      if (o.then) o.then(s);
    };
    return m;
  }
  // desk, bench, oak, rosewood, moss, sand, soil, snow, leaves, rock, brick, plaster, asphalt, roof, concrete, stone, paving
  function surface(name, o) {
    o = o || {};
    var kind = o.coat ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    return dress(new kind(Object.assign({ map: picture("surface/" + name + ".webp", true), normalMap: picture("surface/" + name + "-n.webp"), color: new THREE.Color(o.tint === undefined ? 0xffffff : o.tint).convertSRGBToLinear(), roughness: 0.7 }, o.coat ? { clearcoat: o.coat, clearcoatRoughness: 0.12 } : {}, o.more || {})), o);
  }

  /* ---------- Scanned things: glassware, burner, microscope, candlestick, bust, books, meter, vice, toolbox, pencils, bulb, rocks, fern, grass ----------
     prop(name, { parts: regular expression for the parts wanted, scale, at: [x, y, z], turn, fade }) returns a group that fills itself when the file has arrived. Sizes are in metres. */
  var files = {};
  function load(name) {
    return files[name] || (files[name] = fetch(here + "props/" + name + ".bin").then(function (r) { if (!r.ok) throw Error(name); return r.arrayBuffer(); }).then(function (raw) {
      var len = new DataView(raw).getUint32(0, true), head = JSON.parse(new TextDecoder().decode(new Uint8Array(raw, 4, len))), at = 4 + len, n = head.n;
      function take(Type, count) { var a = new Type(raw, at, count); at += Math.ceil(a.byteLength / 4) * 4; return a; }
      var q = take(Uint16Array, n * 3), nor = take(Int8Array, n * 4), uv = take(Uint16Array, n * 2), ix = take(head.big ? Uint32Array : Uint16Array, head.i), pos = new Float32Array(n * 3), nn = new Float32Array(n * 3), me = new Float32Array(n);
      for (var i = 0; i < n; i++) { for (var k = 0; k < 3; k++) { pos[3 * i + k] = head.lo[k] + q[3 * i + k] / 65535 * (head.hi[k] - head.lo[k]); nn[3 * i + k] = nor[4 * i + k] / 127; } me[i] = nor[4 * i + 3] / 127; }
      head.pos = new THREE.BufferAttribute(pos, 3); head.nor = new THREE.BufferAttribute(nn, 3); head.metal = new THREE.BufferAttribute(me, 1); head.uv = new THREE.BufferAttribute(uv, 2, true); head.ix = ix;
      return head;
    }));
  }
  function prop(name, o) {
    o = o || {};
    var g = new THREE.Group(), fade = { value: 1 };
    if (o.at) g.position.set(o.at[0], o.at[1], o.at[2]);
    if (o.turn) g.rotation.y = o.turn;
    g.scale.setScalar(o.scale || 1);
    g.fade = fade;
    g.ready = load(name).then(function (d) {
      var solid = dress(new THREE.MeshStandardMaterial({ map: picture("props/" + name + ".webp", true), normalMap: picture("props/" + name + "-n.webp"), metalness: 1, roughness: 0.6 }), { gloss: o.gloss, then: function (s) {
        s.uniforms.fade = fade;
        s.vertexShader = s.vertexShader.replace("void main() {", "attribute float metal; varying float vMetal;\nvoid main() { vMetal = metal;");
        s.fragmentShader = s.fragmentShader.replace("void main() {", "varying float vMetal; uniform float fade;\nvoid main() { if (fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715)))) > fade) discard;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = metalness * vMetal;");
      } }), clear = null, low = 1e9;
      solid.side = o.side || THREE.FrontSide;
      var want = d.groups.filter(function (p) { return !o.parts || o.parts.test(p.name); });
      want.forEach(function (p) { low = Math.min(low, p.lo[1]); });
      var sets = []; // parts of one material become one object, unless split is asked for
      want.forEach(function (p) {
        var kind = d.mats[p.mat], key = o.split ? p.name + p.mat : p.mat, set = sets.filter(function (x) { return x.key === key; })[0];
        if (/flame/.test(kind.name)) return;
        if (!set) sets.push(set = { key: key, kind: kind, name: p.name, parts: [], count: 0, box: new THREE.Box3() });
        set.parts.push(p); set.count += p.count;
        set.box.union(new THREE.Box3(new THREE.Vector3().fromArray(p.lo), new THREE.Vector3().fromArray(p.hi)));
      });
      sets.forEach(function (p) {
        var kind = p.kind, m = solid, geo = new THREE.BufferGeometry(), ix = new d.ix.constructor(p.count), at = 0;
        p.parts.forEach(function (x) { ix.set(d.ix.subarray(x.start, x.start + x.count), at); at += x.count; });
        if (kind.alpha !== "OPAQUE" && /glass|lens/.test(kind.name)) m = clear || (clear = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.82, 0.93, 0.90), roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.13 }));
        else if (kind.alpha !== "OPAQUE") { m.alphaTest = 0.42; m.side = THREE.DoubleSide; m.metalness = 0; m.userData.thin = true; }
        geo.setAttribute("position", d.pos); geo.setAttribute("normal", d.nor); geo.setAttribute("metal", d.metal); geo.setAttribute("uv", d.uv);
        geo.setIndex(new THREE.BufferAttribute(ix, 1)); geo.shared = true;
        geo.boundingBox = p.box; geo.boundingSphere = p.box.getBoundingSphere(new THREE.Sphere());
        var o3 = new THREE.Mesh(geo, m);
        o3.name = p.name; o3.position.y = o.rest === false ? 0 : -low;
        o3.castShadow = o3.receiveShadow = m !== clear && o.shadow !== false;
        if (m.alphaTest) o3.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: m.map, alphaTest: 0.42 });
        g.add(o3);
      });
      if (o.done) o.done(g, d);
      return g;
    }).catch(function () { return g; });
    return g;
  }

  /* ---------- Trees: photographs of scanned trees that always face the viewer. put(i, x, y, z, height, kind 0 to 3), done(count) ----------
     sun: direction of the light (for their shadows). */
  function trees(n, o) {
    o = o || {};
    var map = picture("props/trees.webp", true), geo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), kinds = new THREE.InstancedBufferAttribute(new Float32Array(n), 1), sun = o.sun || new THREE.Vector3(0.5, 0.5, 0.6);
    geo.setAttribute("kind", kinds);
    var FACE = "attribute float kind; varying vec2 vTree; uniform vec3 treeSun; uniform float treeSide;\nvoid main() { vec3 foot = (modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xyz; vec3 look = treeSide > 0.5 ? treeSun : cameraPosition - foot; float turn = atan(look.x, look.z), cs = cos(turn), sn = sin(turn), flip = fract(sin(foot.x * 91.7 + foot.z * 37.3) * 951.1) > 0.5 ? 1.0 : -1.0; vTree = vec2((clamp(uv.x * flip + (flip < 0.0 ? 1.0 : 0.0), 0.004, 0.996) + kind) * 0.25, uv.y);";
    var m = new THREE.MeshStandardMaterial({ map: map, roughness: 0.95, side: THREE.DoubleSide, alphaTest: 0.4, color: new THREE.Color(o.tint === undefined ? 0xffffff : o.tint).convertSRGBToLinear() });
    m.defines.CLEAN = 1; m.userData.thin = true;
    function face(mat, side) {
      name(mat, "tree" + side + "|");
      mat.onBeforeCompile = function (s) {
        s.uniforms.treeSun = { value: sun }; s.uniforms.treeSide = { value: side };
        s.vertexShader = s.vertexShader.replace("void main() {", FACE).replace("#include <begin_vertex>", "vec3 transformed = vec3(position.x * cs, position.y, -position.x * sn);").replace("#include <beginnormal_vertex>", "vec3 objectNormal = normalize(vec3(sn * 0.55 + (position.x) * cs * 0.8, 0.75, cs * 0.55 - (position.x) * sn * 0.8));");
        s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec2 vTree;\nvoid main() {").replace("#include <map_fragment>", side ? "if (texture2D(map, vTree).a < 0.4) discard;" : "vec4 leafC = mapTexelToLinear(texture2D(map, vTree)); diffuseColor *= leafC; diffuseColor.rgb *= diffuseColor.rgb * 1.1 + 0.18; diffuseColor.rgb *= vec3(0.88, 1.08, 0.80) * mix(0.55, 1.0, smoothstep(0.0, 0.55, vTree.y));").replace("float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;", "float faceDirection = 1.0;").replace("#include <normal_fragment_begin>", "float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;");
      };
      return mat;
    }
    var t = new THREE.InstancedMesh(geo, face(m, 0), n), M4 = new THREE.Matrix4();
    t.customDepthMaterial = face(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: map, alphaTest: 0.4 }), 1);
    t.castShadow = true; t.receiveShadow = false; t.frustumCulled = false;
    t.put = function (i, x, y, z, h, kind) { t.setMatrixAt(i, M4.makeScale(h, h, h).setPosition(x, y - h * 0.012, z)); kinds.setX(i, kind === undefined ? i % 4 : kind); };
    t.done = function (count) { if (count !== undefined) t.count = count; t.instanceMatrix.needsUpdate = kinds.needsUpdate = true; };
    return t;
  }

  /* ---------- Ground made of photographs, for shaders of a module: uniforms(names) and the text GROUND ----------
     pic(map, p, w, scale) gives the colour in linear light, seen from three sides (w = sides(normal)); two sizes are mixed, so the repetition does not show. */
  var GROUND = "vec3 sides(vec3 n) { vec3 w = pow(abs(n) + 1e-4, vec3(4.0)); return w / (w.x + w.y + w.z); }\n" +
    "vec3 pic1(sampler2D m, vec3 p, vec3 w) { vec3 c = texture2D(m, p.xz).rgb * w.y; if (w.x > 0.02) c += texture2D(m, p.zy).rgb * w.x; if (w.z > 0.02) c += texture2D(m, p.xy).rgb * w.z; return c * c * (c * 0.3 + 0.7); }\n" +
    "vec3 pic(sampler2D m, vec3 p, vec3 w, float s) { vec3 a = pic1(m, p * s, w), b = pic1(m, p.zyx * s * 0.27 + 0.31, w); return a * (0.45 + 0.55 * b / max(vec3(0.03), (a + b) * 0.5)); }\n";
  function ground(names, normals) { var u = {}; names.forEach(function (n) { u[n + "P"] = { value: picture("surface/" + n + ".webp", true) }; if (normals) u[n + "N"] = { value: picture("surface/" + n + "-n.webp") }; }); return u; }
  // The picture itself, for drawing on a canvas: image(name).then(img => …)
  function image(name) { return new Promise(function (done, fail) { var i = new Image(); i.onload = function () { done(i); }; i.onerror = fail; i.src = here + "surface/" + name + ".webp"; }); }

  window.Real = { size: function (r) { size = r || 2; build(); }, glass: glass, camera: camera, surface: surface, dress: dress, picture: picture, prop: prop, trees: trees, ground: ground, GROUND: GROUND, image: image, phone: phone, quality: quality, FULL: FULL, look: look, melt: melt, mirror: mirror, depth: deep };
})();
