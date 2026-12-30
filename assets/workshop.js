/* A box of small tools for module scripts, so that every module behaves the same way.
   Load it after scene-kit.js. It adds window.Workshop; use what you need:

   text      num(x, digits)  rows(dl, [[name, value], ...])  say(id, text)
   controls  tabs(groupId, fn)  on(ids, fn)  glide(view, draw)  drag(view, targets, { down, move, up })
   materials skin(name, span, more)  gloss(hex, more)  metal(hex, roughness)  lamp(hex, power)  clear(hex, opacity)
   shapes    V(x, y, z)  solid(geometry, material, [x, y, z])  arrow(material, radius)  tube(points, radius, material, closed)
             table(radius, y, props, surface, look)  words(text, height, colour)  bag(scene)  crowd(geometry, material, count)
   other     random(seed)  ease(t)  hue(t) */
(function () {
  "use strict";
  var THREE = window.THREE, Kit = window.SceneKit, $ = function (id) { return document.getElementById(id); };
  if (!THREE || !Kit) return;
  var UP = new THREE.Vector3(0, 1, 0);
  function V(x, y, z) { return new THREE.Vector3(x || 0, y || 0, z || 0); }

  // Numbers with a real minus sign and thin groups of thousands.
  function num(x, d) {
    if (!isFinite(x)) return "–";
    var s = Math.abs(x).toFixed(d === undefined ? 2 : d), p = s.split("."), minus = x < 0 && +s !== 0 ? "−" : "";
    p[0] = p[0].replace(/\B(?=(\d{3})+$)/g, ",");
    return minus + p.join(".");
  }
  function rows(dl, list) { dl.innerHTML = list.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join(""); }
  function say(id, text) { var e = $(id); if (e.textContent !== text) e.textContent = text; }

  // Buttons in a group. Elements with data-for="0 2" are shown only while tab 0 or 2 is chosen.
  function tabs(id, fn) {
    var list = [].slice.call($(id).querySelectorAll("button"));
    function pick(i) {
      list.forEach(function (b, k) { b.setAttribute("aria-pressed", String(k === i)); });
      [].forEach.call(document.querySelectorAll('[data-for][data-tabs="' + id + '"]'), function (e) { e.hidden = e.dataset.for.split(" ").indexOf(String(i)) < 0; });
      fn(i);
    }
    list.forEach(function (b, i) { b.addEventListener("click", function () { pick(i); }); });
    return pick;
  }
  function on(ids, fn) { ids.split(" ").forEach(function (id) { $(id).addEventListener($(id).tagName === "BUTTON" ? "click" : "input", function (e) { fn(e, id); }); }); }

  // Lets a slider move by itself in a story: glide("speed", 0, 5, 4). glide() stops it. Call glide.step(dt) in the loop.
  function glide(view, draw) {
    var run = null;
    function set(id, v) { $(id).value = v; $(id).dispatchEvent(new Event("input", { bubbles: true })); if (draw) draw(); }
    function go(id, from, to, seconds) {
      run = null;
      if (!id) return;
      if (view.calm) { set(id, to); return; }
      set(id, from);
      run = { id: id, from: from, to: to, T: seconds, t: 0 };
    }
    go.step = function (dt) {
      if (!run) return;
      run.t = Math.min(1, run.t + dt / run.T);
      var r = run, s = r.t * r.t * (3 - 2 * r.t);
      set(r.id, r.from + (r.to - r.from) * s);
      if (r.t >= 1 && run === r) run = null;
    };
    document.addEventListener("input", function (e) { if (e.isTrusted) run = null; }); // the reader takes over
    return go;
  }

  // Dragging objects. targets: function returning meshes. down(mesh, point) may return a plane {normal, point}.
  function drag(view, targets, fn) {
    var ray = new THREE.Raycaster(), at = new THREE.Vector2(), held = null, plane = new THREE.Plane(), hit = V(), el = view.renderer.domElement;
    function aim(e) { var r = el.getBoundingClientRect(); at.set((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2); ray.setFromCamera(at, view.camera); }
    el.addEventListener("pointerdown", function (e) {
      aim(e);
      var h = ray.intersectObjects(targets(), false)[0];
      if (!h) return;
      held = h.object;
      var p = fn.down && fn.down(held, h.point, h) || {}, n = p.normal || view.camera.getWorldDirection(V()).negate();
      plane.setFromNormalAndCoplanarPoint(n, p.point || h.point);
      view.controls.enabled = false;
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* synthetic events */ }
      e.stopImmediatePropagation();
    }, true);
    el.addEventListener("pointermove", function (e) {
      aim(e);
      if (held) { if (ray.ray.intersectPlane(plane, hit) && fn.move) fn.move(held, hit); }
      else if (e.pointerType === "mouse" && !e.buttons) el.style.cursor = ray.intersectObjects(targets(), false).length ? "grab" : "";
    });
    function up() { if (!held) return; var m = held; held = null; view.controls.enabled = true; if (fn.up) fn.up(m); }
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
  }

  // ---------- materials ----------
  function gloss(hex, more) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: Kit.color(hex), roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.65 }, more || {})); }
  function metal(hex, rough) { return new THREE.MeshPhysicalMaterial({ color: Kit.color(hex), metalness: 1, roughness: rough === undefined ? 0.25 : rough }); }
  function lamp(hex, power) { return new THREE.MeshBasicMaterial({ color: new THREE.Color(hex).multiplyScalar(power || 1), toneMapped: false }); }
  function clear(hex, opacity) { return new THREE.MeshPhysicalMaterial({ color: Kit.color(hex), roughness: 0.05, clearcoat: 1, transparent: true, opacity: opacity === undefined ? 0.25 : opacity, depthWrite: false, side: THREE.DoubleSide }); }

  // ---------- shapes ----------
  function solid(g, m, p) { var o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = !m.transparent; if (p) o.position.set(p[0], p[1], p[2]); return o; }
  var shaft = new THREE.CylinderGeometry(1, 1, 1, 20).translate(0, 0.5, 0), tip = new THREE.ConeGeometry(1, 1, 24).translate(0, 0.5, 0);
  function arrow(material, r) { // set(from, to) moves it
    r = r || 0.03;
    var g = new THREE.Group(), a = solid(shaft, material), b = solid(tip, material), d = V();
    g.add(a, b);
    g.set = function (from, to) {
      d.subVectors(to, from);
      var l = d.length(), h = Math.min(l * 0.6, r * 7);
      g.visible = l > 1e-3;
      if (!g.visible) return g;
      g.position.copy(from); g.quaternion.setFromUnitVectors(UP, d.divideScalar(l));
      a.scale.set(r, Math.max(1e-4, l - h), r); b.position.y = l - h; b.scale.set(h * 0.38, h, h * 0.38);
      return g;
    };
    return g;
  }
  function tube(points, r, m, closed, steps) { return solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points, !!closed), steps || Math.max(32, points.length * 3), r, 12, !!closed), m); }
  // A large wooden table top that catches the shadows and mirrors what stands on it. A few real things stand at its back, out of focus.
  // props: false for an empty table, or a list of [name, x, z, turn, parts] (x and z in units of r).
  var THINGS = {
    shop: [["vice", -1.02, -0.95, 0.6], ["toolbox", 1.12, -1.02, -0.45], ["meter", 0.62, -1.28, -0.2]],
    lab: [["microscope", -1.05, -0.92, 0.7], ["glassware", 0.98, -1.12, -0.35], ["burner", -0.55, -1.25, 0.2]],
    atelier: [["bust", -1.05, -0.95, 0.5], ["books", 1.0, -0.98, -0.5], ["pencils", 0.62, -1.12, 0.3, /cup|used/]]
  };
  function table(r, y, props, kind, look) {
    var now = Kit.now, key = r + "|" + y; // pages may ask for the same table again and again: they get the same one
    if (now && now.tables && now.tables[key]) { now.scene.userData.mirror = now.tables[key].mirror; return now.tables[key]; }
    var Real = window.Real, room = Kit.ROOM, R = r * 2.3, h = 0.012 * R, span = r * 1.25;
    var m = Real.surface(kind || (room === "shop" ? "desk" : room === "atelier" ? "oak" : "bench"), Object.assign({ span: span, gloss: room === "atelier" ? 0.8 : 0.62, bump: 0.8, tint: room === "atelier" ? 0xb09a88 : room === "shop" ? 0xc9d0c6 : 0xffffff }, look || {}));
    var o = solid(new THREE.LatheGeometry([[0, -h * 4], [R * 0.98, -h * 4], [R, -h * 3], [R, -h], [R * 0.99, 0], [0, 0]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 128), m), list = [], dir = V();
    o.position.y = y || 0; o.castShadow = false; o.geometry.shared = true;
    if (now) (now.tables = now.tables || {})[key] = o;
    if (now && now.renderer.capabilities.isWebGL2) now.scene.userData.mirror = o.mirror = Real.mirror(now.renderer, now.scene, o, y || 0);
    if (now && props !== false && !Real.phone) {
      (Array.isArray(props) ? props : THINGS[room] || []).forEach(function (p) { var g = Real.prop(p[0], { scale: r * 1.9, at: [p[1] * r * 1.35, 0, p[2] * r * 1.35], turn: p[3], parts: p[4] }); list.push(g); o.add(g); });
      now.each.push(function () { // things that come between the viewer and the model step aside
        list.forEach(function (g) {
          dir.copy(now.camera.position).sub(now.controls.target).setY(0).normalize();
          var k = (g.position.x * dir.x + g.position.z * dir.z) / Math.hypot(g.position.x, g.position.z), f = Math.max(0, Math.min(1, (0.1 - k) * 5));
          g.fade.value = f; g.visible = f > 0.01;
        });
      });
    }
    return o;
  }
  // A photographed material: skin("oak", 2) covers 2 scene units with one picture. Names: see assets/real.js
  function skin(name, span, more) { return window.Real.surface(name, Object.assign({ span: span || 2 }, more || {})); }
  function words(t, height, colour) { return Kit.label(t, { height: height || 0.22, color: colour || "#d5dde8", outline: "rgba(8,11,17,.85)" }); }
  // A group for things that are built again and again. clear() frees them; geometry marked shared is kept.
  function bag(scene) {
    var g = new THREE.Group();
    scene.add(g);
    g.empty = function () {
      g.traverse(function (o) {
        if (o.isInstancedMesh) o.dispose();
        if (o.geometry && !o.isSprite && o.geometry !== shaft && o.geometry !== tip && o.geometry !== Kit.rodGeo && !o.geometry.shared) o.geometry.dispose();
        if (o.isSprite && o.material.map) { o.material.map.dispose(); o.material.dispose(); }
      });
      g.clear();
    };
    return g;
  }
  // Many copies of one shape. put(i, x, y, z, size) and done(count); tint(i, colour) if colours differ.
  var M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), S = V(), P = V();
  function crowd(geometry, material, n) {
    var m = new THREE.InstancedMesh(geometry, material, n);
    m.castShadow = m.receiveShadow = !material.transparent;
    m.frustumCulled = false;
    m.put = function (i, x, y, z, s, q) { P.set(x, y, z); if (typeof s === "number") S.set(s, s, s); else if (s) S.copy(s); else S.set(1, 1, 1); m.setMatrixAt(i, M4.compose(P, q || Q, S)); };
    m.tint = function (i, c) { if (!m.instanceColor) { m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); material.needsUpdate = true; } m.setColorAt(i, c); if (m.instanceColor) m.instanceColor.needsUpdate = true; };
    m.done = function (count) { if (count !== undefined) m.count = count; m.instanceMatrix.needsUpdate = true; };
    return m;
  }

  function random(seed) { var s = (seed || 1) * 48271 % 2147483647; return function () { s = s * 48271 % 2147483647; return (s - 1) / 2147483646; }; }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }
  function hue(h, s, l) { return new THREE.Color().setHSL(((h % 1) + 1) % 1, s === undefined ? 0.7 : s, l === undefined ? 0.58 : l).convertSRGBToLinear(); }

  window.Workshop = { V: V, num: num, rows: rows, say: say, tabs: tabs, on: on, glide: glide, drag: drag, gloss: gloss, metal: metal, lamp: lamp, clear: clear, solid: solid, arrow: arrow, tube: tube, table: table, skin: skin, words: words, bag: bag, crowd: crowd, random: random, ease: ease, hue: hue };
})();
