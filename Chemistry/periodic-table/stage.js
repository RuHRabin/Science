/* The element page of Elementum 3D: one element at a time, in five views.
   Look (a real sample), Heat (melt and boil it, with its atoms beside it), Atom, Weight and Uses.
   Needs elements.js, samples.js and things.js. Adds window.Stage { open, close, isOpen, onstep }. */
(function () {
  "use strict";
  var THREE = window.THREE, Kit = window.SceneKit, S = window.Samples;
  if (!THREE || !Kit || !S) return;
  var M = S.make, V = M.V, STEADY = M.steady, $ = function (id) { return document.getElementById(id); };
  var modal = $("modal"), stage = $("stage"), pinsBox = $("pins"), say = $("say"), note = $("note"), tools = $("tools"), tourBtn = $("tour");
  var ROOM = 293.15, VIEWS = ["look", "heat", "atom", "weight", "uses"];
  var kit = null, now = null, view = "", element = null, colour = "#f4c25b", pins = [], tour = null, failed = false;

  function el(tag, cls, text) { var o = document.createElement(tag); if (cls) o.className = cls; if (text !== undefined) o.textContent = text; return o; }
  function celsius(K) { var c = Math.round(K - 273.15); return (c < 0 ? "−" + Math.abs(c) : String(c)).replace(/\B(?=(\d{3})+$)/g, ",") + " °C"; }
  function tidy(x) { return x >= 100 ? String(Math.round(x)) : x >= 10 ? String(Math.round(x * 10) / 10) : String(+x.toPrecision(2)); }

  function ensure() {
    if (kit || failed) return;
    try {
      kit = Kit.view(stage, { camera: [2, 3, 6], target: [0, 0.9, 0], fov: 30, tall: 30, near: 0.1, far: 120, inner: 0x23272f, outer: 0x0a0b0e, radius: 2.6, shadows: true, contact: 0.5, key: 0.6, rim: 0.5, min: 1.6, max: 30, drift: 0.12 });
    } catch (e) { failed = true; stage.classList.add("nogl"); return; }
    kit.controls.maxPolarAngle = Math.PI * 0.53;
    kit.renderer.domElement.setAttribute("role", "img");
    kit.renderer.domElement.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
    var size = "";
    kit.onresize = function (w, h) { var q = w + "x" + h; if (pose && q !== size) look(pose[0], pose[1], pose[2], pose[3], true, pose[4], pose[5]); size = q; };
    kit.run(function (dt, t) { if (now && now.update) now.update(dt, t); movePins(); if (tour) { var ms = performance.now(); tick(Math.min(0.5, (ms - tour.clock) / 1000)); if (tour) tour.clock = ms; } });
  }

  // ---------- labels that point at things ----------
  function setPins(list) {
    pinsBox.textContent = "";
    pins = (list || []).map(function (p) { var o = el("div", "pin" + (p.big ? " big" : "") + (p.left ? " left" : "")); o.appendChild(el("i")); var b = el("span", "", p.text); o.appendChild(b); pinsBox.appendChild(o); return { at: p.at, node: o, text: b }; });
  }
  var spot = V();
  function movePins() {
    if (!pins.length) return;
    var w = stage.clientWidth, h = stage.clientHeight;
    pins.forEach(function (p) {
      spot.copy(typeof p.at === "function" ? p.at() : p.at); if (now && now.group) now.group.localToWorld(spot);
      spot.project(kit.camera);
      var half = p.text.offsetWidth / 2 + 6, x = (spot.x + 1) / 2 * w, y = Math.max((1 - spot.y) / 2 * h, w < 620 ? 152 : 108); // stay below the buttons and inside the picture
      p.node.style.transform = "translate(" + Math.max(half, Math.min(w - half, x)).toFixed(1) + "px," + y.toFixed(1) + "px)";
      p.node.style.opacity = spot.z < 1 ? 1 : 0;
    });
  }
  // Put the camera at a heading, a height angle and a distance. The picture is centred in the free space
  // between the buttons at the top and the words at the bottom, and always fits the width.
  var pose = null;
  function room() {
    var w = stage.clientWidth || 1, h = stage.clientHeight || 1, words = document.querySelector(".say").offsetHeight - 58, free = Math.max(h * 0.34, h - 66 - words);
    return { w: w, h: h, free: free, shift: h / 2 - (66 + free / 2) };
  }
  function frame() { var r = room(); kit.camera.setViewOffset(r.w, r.h, 0, r.shift, r.w, r.h); return r; }
  function look(turn, tilt, far, height, quick, wide, x) {
    pose = [turn, tilt, far, height, wide, x];
    var r = frame(), d = far * 0.9 * Math.max(r.h / r.free * 0.9, (wide || 1.05) / (r.w / r.free) * r.h / r.free * 0.9), c = [x || 0, height, 0];
    kit.controls.maxDistance = d * 2.2;
    var p = [c[0] + Math.sin(turn) * Math.cos(tilt) * d, height + Math.sin(tilt) * d, Math.cos(turn) * Math.cos(tilt) * d];
    Kit.home = function () { kit.fly(p, c, 1.2); };
    if (quick || STEADY) { kit.camera.position.fromArray(p); kit.controls.target.fromArray(c); kit.controls.update(); kit.fly(p, c, 0.001); }
    else kit.fly(p, c, 1.3);
  }
  function button(text, fn, pressed) { var b = el("button", "btn", text); b.type = "button"; if (pressed !== undefined) b.setAttribute("aria-pressed", pressed); b.onclick = function () { fn(b); }; tools.appendChild(b); return b; }
  function flip(b, on) { b.setAttribute("aria-pressed", on); }

  // ---------- 1. Look ----------
  var BUILD = {};
  BUILD.look = function (e) {
    var o = S.build(e), g = o.group, list = [];
    g.add(M.plinth(2.25));
    if (e.s === "C") list = [{ at: V(-0.55, 1.35, 0), text: "graphite" }, { at: V(1.15, 0.95, 0.45), text: "diamond" }];
    if (e.s === "P") list = [{ at: V(-0.72, 0.75, 0.3), text: "white form, under water", left: 1 }, { at: V(0.98, 0.45, 0.35), text: "red form" }];
    if (e.s === "Se") list = [{ at: V(-0.6, 1.0, 0), text: "grey form", left: 1 }, { at: V(1.05, 0.4, 0.4), text: "red form" }];
    if (o.never && e.s !== "Fr") list = [{ at: V(0, 1.15, 0), text: "one single atom" }];
    if (e.s === "Fr") list = [{ at: V(0, 1.15, 0), text: "a small cloud of atoms" }];
    now = { group: g, update: o.update, sample: o };
    setPins(list);
    say.textContent = e.look;
    note.textContent = o.never ? "This model shows a trap that holds atoms one by one, not a real sample." : o.tiny ? "Enlarged. Real samples are tiny and are handled behind shields." : o.canPower ? "" : "3D model of a typical sample.";
    var h = o.never ? 1.05 : o.wide ? 1.0 : o.tall ? 1.15 : Math.min(1.1, o.height * 0.5);
    if (o.canPower) { now.power = button("Electricity: on", function (b) { o.power = !o.power; b.textContent = o.power ? "Electricity: on" : "Electricity: off"; flip(b, o.power); note.textContent = o.power ? "" : "Without electricity you cannot see the gas."; }, true); }
    if (o.canFlame) { now.flame = button("Put some in a flame", function (b) { var on = b.getAttribute("aria-pressed") !== "true"; o.setFlame(on); flip(b, on); note.textContent = on ? e.name + " colours a flame " + o.canFlame + "." : "3D model of a typical sample."; if (on) look(0.12, 0.2, 9, 1.4, false, 1.15, 0.65); else look(0.35, 0.33, o.tall ? 7.4 : 6.6, h, false); }, false); }
    return [0.35, 0.33, o.wide ? 8.4 : o.tall ? 7.4 : o.never ? 7 : 6.6, h];
  };

  // ---------- 2. Heat ----------
  var STATE = { solid: "Solid", liquid: "Liquid", gas: "Gas" }, TOP = 6300;
  function toT(v) { return TOP * v * v; }
  function toV(T) { return Math.sqrt(T / TOP); }
  BUILD.heat = function (e) {
    var root = new THREE.Group(), a = S.melter(e), b = S.atoms(e, colour), T = ROOM, sweep = 0;
    a.group.position.set(-1.75, 0, 0); root.add(a.group);
    var p1 = M.plinth(1.65); p1.position.x = -1.75; root.add(p1);
    b.group.position.set(1.8, 1.72, 0); root.add(b.group);
    root.add(M.sheet(new THREE.SphereGeometry(1.52, 72, 48), M.glass([0.7, 0.85, 1], 0.03, 0.45), 11)); root.children[root.children.length - 1].position.copy(b.group.position);
    var steel = M.plain([0.6, 0.6, 0.62], 0.25, 1), ring = M.body(new THREE.TorusGeometry(1.54, 0.045, 24, 120), steel); ring.position.copy(b.group.position); ring.rotation.x = Math.PI / 2; root.add(ring);
    var foot = M.body(M.lathe([[0, -0.22], [0.95, -0.22], [0.95, -0.12], [0.5, -0.02], [0.32, 0.1], [0.4, 0.24], [0, 0.24]], 72), M.plain(0x1b1d22, 0.45)); foot.position.x = 1.8; root.add(foot);
    // thin lines: this tiny spot of the sample is what the big ball shows
    [1.0, -1.0].forEach(function (s) { root.add(M.sheet(M.tube([[-1.6, 0.55, 0.1], [1.8 - 0.35, 1.72 + s * 1.48, 0]], 0.006), new THREE.MeshBasicMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.45, depthWrite: false }), 8)); });
    var melt = e.mp, boil = e.bp || e.sub;
    var bar = el("div", "heat"), row = el("div", "heatrow"), read = el("output", "", ""), range = el("input"), track = el("div", "track");
    range.type = "range"; range.min = 0; range.max = 1000; range.value = Math.round(toV(ROOM) * 1000); range.setAttribute("aria-label", "Temperature");
    function mark(K, text, cls) { if (K === undefined || K > TOP) return; var m = el("button", "mark " + cls, text); m.type = "button"; m.style.left = (toV(K) * 100) + "%"; m.title = text + ": " + celsius(K); m.onclick = function () { sweep = 0; set(cls === "room" ? ROOM : K * 1.02 + 1); }; track.appendChild(m); }
    mark(ROOM, "room", "room"); if (e.s !== "He") mark(melt, "melts", "melt"); mark(boil, e.sub ? "turns to gas" : "boils", "boil");
    if (melt && boil && Math.abs(toV(melt) - toV(boil)) < 0.13) track.querySelector(".melt").classList.add("up");
    track.querySelectorAll(".melt,.boil").forEach(function (m) { if (Math.abs(parseFloat(m.style.left) - toV(ROOM) * 100) < 9) m.classList.add("up"); });
    if (melt && boil && Math.abs(toV(melt) - toV(boil)) < 0.13 && track.querySelector(".boil.up")) track.querySelector(".boil").classList.add("up2");
    track.prepend(range); row.append(read, track); bar.appendChild(row); tools.appendChild(bar);
    var auto = button("Heat it up slowly", function () { sweep = sweep ? 0 : 1; if (sweep && T > (boil || 3000)) set(20); flip(auto, !!sweep); }, false);
    function set(K, quiet) {
      T = Math.max(0, Math.min(TOP, K)); a.set(T); b.set(T, a.phase);
      if (!quiet) range.value = Math.round(toV(T) * 1000);
      var ph = a.phase; read.textContent = celsius(T); read.className = ph; range.setAttribute("aria-valuetext", celsius(T) + ", " + ph);
      var unit = e.pack === "pair" ? "pairs of atoms" : e.pack === "S8" ? "rings of atoms" : e.pack === "P4" ? "groups of four atoms" : "atoms";
      var line = STATE[ph] + ". " + (ph === "solid" ? "The " + unit + " hold their places and only shake." : ph === "liquid" ? "The " + unit + " slide past each other." : "The " + unit + " fly apart.");
      if (say.textContent !== line) say.textContent = line;
      note.textContent = ph === "solid" ? (e.pack === "pair" ? "The more you heat it, the harder they shake." : b.text) : e.s === "He" && ph === "liquid" ? "Helium stays liquid even at the coldest temperature, unless you squeeze it." : e.sub && ph === "gas" ? "It goes straight from solid to gas." : "";
    }
    range.oninput = function () { sweep = 0; flip(auto, false); set(toT(range.value / 1000), true); };
    set(ROOM); b.jump();
    now = { group: root, set: set, sweep: function (on) { sweep = on ? 1 : 0; flip(auto, !!on); }, update: function (dt, t) {
      if (sweep) { // slow near the changes, quick in between
        var v = toV(T), near = Math.min.apply(null, [melt, boil].filter(Boolean).map(function (K) { return Math.abs(v - toV(K)); }).concat(1)), end = Math.min(0.995, toV(boil || TOP) + 0.05);
        v += dt * (near < 0.02 ? 0.035 : near < 0.08 ? 0.07 : 0.13); if (v >= end) { v = end; sweep = 0; flip(auto, false); } set(toT(v));
      }
      a.update(dt, t); b.update(dt);
    }, more: function () { b.group.dispose(); } };
    setPins([{ at: V(-1.75, 1.3, 0), text: "the sample" }, { at: V(1.8, 3.24, 0), text: "its atoms, magnified" }]);
    return [0.12, 0.2, 10.2, 1.45, 1.75];
  };

  // ---------- 3. Atom ----------
  function nucleus(Z, N) { // protons and neutrons packed into a ball: spread evenly, then push overlaps apart
    var n = Z + N, R = 2.35, r = n === 1 ? 1 : R * Math.pow(0.6 / n, 1 / 3), pts = [], w = V(), i, j, k;
    for (i = 0; i < n; i++) { var y = 1 - 2 * (i + 0.5) / n, a = i * 2.399963, s = Math.sqrt(1 - y * y), d = n === 1 ? 0 : (R - r) * Math.cbrt(((i * 0.618034) % 1) * 0.98 + 0.02); pts.push(V(Math.cos(a) * s * d, y * d, Math.sin(a) * s * d)); }
    for (k = 0; k < (n > 1 ? 24 : 0); k++) { for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) { w.subVectors(pts[i], pts[j]); var l = w.length() || 1e-3, o = 2 * r - l; if (o > 0) { w.multiplyScalar(o * 0.5 / l); pts[i].add(w); pts[j].sub(w); } } pts.forEach(function (p) { p.multiplyScalar(0.985); }); }
    var seed = n * 7919 + 1, order = pts.map(function (_, q) { return q; }); // mixed, the same way every time
    for (i = n - 1; i > 0; i--) { seed = seed * 16807 % 2147483647; j = seed % (i + 1); var t = order[i]; order[i] = order[j]; order[j] = t; }
    var out = new THREE.Group(), g = new THREE.SphereGeometry(r, 28, 20), mat = new THREE.Matrix4();
    [["#ff5a45", 0, Z], ["#a9b6c6", Z, n]].forEach(function (q) { if (q[2] === q[1]) return; var m = new THREE.InstancedMesh(g, new THREE.MeshPhysicalMaterial({ color: Kit.color(q[0]), roughness: 0.35, clearcoat: 0.4 }), q[2] - q[1]); for (i = q[1]; i < q[2]; i++) m.setMatrixAt(i - q[1], mat.setPosition(pts[order[i]])); m.castShadow = true; m.frustumCulled = false; out.add(m); });
    return out;
  }
  function neutrons(e) { return Math.round(parseFloat(e.mass.replace(/[^0-9.]/g, ""))) - e.n; }
  function outerText(e) {
    var n = e.shells[e.shells.length - 1], one = "Its outer shell (gold) holds " + n + (n === 1 ? " electron" : " electrons");
    if (e.s === "H") return "It has just one electron, and room for one more.";
    if (e.s === "He") return "Its only shell is full with 2 electrons, so it does not react.";
    if (e.p > 6) return one + ".";
    if (e.g === 1) return one + ". It gives it away easily, so it reacts fast.";
    if (e.g === 2 && e.p < 8) return one + ". It gives them away quite easily.";
    if (e.g === 18) return one + ". That is a full set, so it hardly ever reacts.";
    if (e.g === 17) return one + ". It wants 1 more, so it grabs electrons.";
    if (e.g === 16 && e.p < 5) return one + ". It wants 2 more, so it bonds with other atoms.";
    if (e.g === 15 && e.p < 4) return one + ". It wants 3 more, so it bonds with other atoms.";
    if (e.g === 14 && e.p < 4) return one + ". It shares them with up to 4 other atoms.";
    return one + ".";
  }
  BUILD.atom = function (e) {
    var root = new THREE.Group(), world = new THREE.Group(), N = neutrons(e), shells = e.shells, last = shells.length - 1, R = function (i) { return 4.6 + i * 2.4; }, k = 2.55 / R(Math.max(last, 1));
    world.scale.setScalar(k); world.position.y = 1.5; root.add(world);
    world.add(nucleus(e.n, N));
    var heart = M.halo([1, 0.35, 0.2], 10, 0.28); world.add(heart);
    var total = e.n, dot = new THREE.InstancedMesh(new THREE.SphereGeometry(0.3 + last * 0.025, 24, 16), new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.25, clearcoat: 0.6 }), total), list = [], mat = new THREE.Matrix4(), q = V();
    dot.frustumCulled = false; world.add(dot);
    var gold = new THREE.Color(1, 0.6, 0.12), blue = Kit.color("#5b9dff"), tilts = [];
    var gp = new Float32Array(total * 3), gc = new Float32Array(total * 3), gg = new THREE.BufferGeometry();
    gg.setAttribute("position", new THREE.BufferAttribute(gp, 3)); gg.setAttribute("color", new THREE.BufferAttribute(gc, 3));
    var glow = new THREE.Points(gg, new THREE.PointsMaterial({ map: M.halo([1, 1, 1], 1).material.map, size: 2.0 * k, vertexColors: true, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); glow.frustumCulled = false; world.add(glow);
    shells.forEach(function (count, i) {
      var tilt = new THREE.Quaternion().setFromEuler(new THREE.Euler(0.16 * Math.sin(i * 2.4), 0, 0.16 * Math.cos(i * 2.4))), c = i === last ? gold : blue; tilts.push(tilt);
      var ring = new THREE.Mesh(new THREE.TorusGeometry(R(i), 0.032, 10, 200), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: i === last ? 0.8 : 0.45, depthWrite: false, toneMapped: false })); ring.quaternion.copy(tilt).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)); world.add(ring);
      for (var j = 0; j < count; j++) { dot.setColorAt(list.length, c); gc.set([c.r, c.g, c.b], list.length * 3); list.push({ i: i, r: R(i), a: j / count * Math.PI * 2 + i * 0.3, v: 0.75 / Math.pow(i + 1, 0.56) }); }
    });
    var jump = M.sheet(new THREE.TorusGeometry(R(last + 1), 0.03, 8, 160), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthWrite: false }), 6); jump.quaternion.copy(tilts[last]).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2)); world.add(jump);
    var gas = S.GAS[e.s], ray = gas && gas.glow || S.FLAME[e.s] || [1, 0.85, 0.5], photon = M.halo(ray, 3, 0), hop = -1, way = V(); world.add(photon);
    function placeAll(dt) {
      list.forEach(function (o, n) { o.a += (STEADY ? 0 : dt) * o.v; var r = o.r; if (n === list.length - 1 && hop >= 0) r += 2.4 * (hop < 0.35 ? hop / 0.35 : hop < 1.5 ? 1 : Math.max(0, 1 - (hop - 1.5) / 0.2)); q.set(Math.cos(o.a) * r, 0, Math.sin(o.a) * r).applyQuaternion(tilts[o.i]); dot.setMatrixAt(n, mat.setPosition(q)); gp.set([q.x, q.y, q.z], n * 3); });
      dot.instanceMatrix.needsUpdate = true; gg.attributes.position.needsUpdate = true;
    }
    placeAll(0);
    var close = false;
    say.textContent = outerText(e);
    var plain = "Centre: " + e.n + (e.n === 1 ? " proton (red)" : " protons (red)") + (N ? " and about " + N + (N === 1 ? " neutron" : " neutrons") + " (grey)" : "") + ". Around it: " + e.n + (e.n === 1 ? " electron." : " electrons.") + " Not to scale: a real atom is more than 10,000 times wider than its centre.";
    note.textContent = plain;
    now = { group: root, hop: function () { if (hop < 0) { hop = 0; } }, update: function (dt, t) {
      if (hop >= 0) { var was = hop; hop += dt; jump.material.opacity = hop < 1.6 ? 0.35 : 0; if (was < 1.62 && hop >= 1.62) { way.set(gp[total * 3 - 3], gp[total * 3 - 2], gp[total * 3 - 1]); q.copy(way).normalize(); photon.dir = q.clone(); } if (hop > 1.62) { photon.position.copy(way).addScaledVector(photon.dir, (hop - 1.62) * 22); photon.material.opacity = Math.max(0, 1 - (hop - 1.62) * 0.9); } if (hop > 2.8) { hop = -1; photon.material.opacity = 0; } }
      placeAll(dt); if (!STEADY) heart.material.opacity = 0.28 + 0.05 * Math.sin(t * 2);
    }, more: function () { dot.dispose(); } };
    button("Go to the centre", function (b2) { close = !close; flip(b2, close); if (close) kit.fly([0.9, 1.5 + 0.7, 3.2 * Math.max(1, 0.8 / kit.camera.aspect)], [0, 1.5, 0], 1.4); else Kit.home(); }, false);
    button("Give it energy", function () { now.hop(); note.textContent = "The outer electron takes in energy, jumps up, falls back and gives off light."; });
    setPins([{ at: V(0, 1.5 + 2.4 * k, 0), text: e.n + (e.n === 1 ? " proton" : " protons") }, { at: function () { var n = list.length - shells[last]; spot.set(gp[n * 3], gp[n * 3 + 1], gp[n * 3 + 2]).multiplyScalar(k); spot.y += 1.5; return spot; }, text: shells[last] + (shells[last] === 1 ? " outer electron" : " outer electrons") }]);
    return [0.3, 0.5, 10.8, 1.5, 1.3];
  };

  // ---------- 4. Weight ----------
  BUILD.weight = function (e) { return S.phase(e, ROOM) === "gas" ? balloons(e) : balance(e); };
  function balance(e) { // a 10 cm cube against one-litre bottles of water
    var root = new THREE.Group(), w = new THREE.Group(), n = Math.ceil(e.d - 0.02), steel = M.plain([0.6, 0.6, 0.62], 0.22, 1), brass = M.plain([0.8, 0.55, 0.22], 0.28, 1), dark = M.plain(0x1b1d22, 0.45);
    w.scale.setScalar(0.5); root.add(w); root.add(M.plinth(2.9));
    var cols = n <= 1 ? 1 : n <= 4 ? 2 : n <= 9 ? 3 : n <= 16 ? 4 : 5, gap = 0.86, rows = Math.ceil(n / cols), rad = Math.max(1.15, Math.hypot(cols, rows) * gap / 2 + 0.1), arm = Math.max(2.5, rad + 0.55), H = 6.2;
    w.add(M.body(M.lathe([[0, 0], [1.1, 0], [1.1, 0.12], [0.5, 0.3], [0.16, 0.5], [0.12, H], [0, H]], 64), brass));
    var beam = new THREE.Group(); beam.position.y = H; w.add(beam);
    beam.add(M.body(M.tube([[-arm, 0, 0], [-arm * 0.5, 0.22, 0], [0, 0.3, 0], [arm * 0.5, 0.22, 0], [arm, 0, 0]], 0.09), brass)); beam.add(M.body(new THREE.SphereGeometry(0.24, 32, 24), brass));
    function pan(r) { var g = new THREE.Group(); g.add(M.body(M.lathe([[0, 0], [r, 0], [r + 0.08, 0.1], [r + 0.02, 0.12], [r - 0.04, 0.06], [0, 0.06]], 80), steel)); g.drop = 4.6; for (var i = 0; i < 3; i++) { var a = i * 2.0944 + 0.5; g.add(Kit.rod(V(Math.cos(a) * r, 0.06, Math.sin(a) * r), V(0, g.drop, 0), 0.02, steel)); } w.add(g); return g; }
    var left = pan(1.15), right = pan(rad), liquid = S.phase(e, ROOM) === "liquid", L = S.LOOK[e.s], cube;
    if (liquid) { cube = M.body(M.slab(0.96, 0.92, 0.96, 0.03), M.plain(e.s === "Hg" ? [0.78, 0.78, 0.77] : [0.03, 0.002, 0.0005], 0.04, e.s === "Hg" ? 1 : 0)); left.add(M.sheet(new THREE.BoxGeometry(1.02, 1.02, 1.02), M.glass(), 11)); left.children[left.children.length - 1].position.y = 0.58; cube.position.y = 0.55; }
    else { var o = Object.assign({ c: L[1], rough: L[2] }, L[3]); o.vertex = 0; o.two = 0; o.flat = 0; if (e.s === "Bi") o.c = [0.75, 0.66, 0.64]; o.relief = Math.min(0.12, o.relief === undefined ? 0.06 : o.relief); o.age = (o.age || 0) * 0.5; cube = M.body(M.slab(1, 1, 1, 0.035), M.surface(o)); if (o.inner) cube.material.uniformsOf.heat.value.fromArray(o.inner); cube.position.y = 0.56; }
    left.add(cube);
    var full = new THREE.InstancedMesh(M.lathe([[0, 0], [0.36, 0], [0.4, 0.05], [0.4, 1.9], [0.36, 2.1], [0.16, 2.45], [0.14, 2.7]], 36), M.glass([0.75, 0.88, 0.95], 0.05, 0.4), n), water = new THREE.InstancedMesh(M.lathe([[0, 0.03], [0.35, 0.03], [0.385, 0.08], [0.385, 2.0], [0, 2.0]], 36), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.12, 0.4, 0.75), roughness: 0.08, transparent: true, opacity: 0.62, clearcoat: 1 }), n), cap = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.17, 0.17, 0.22, 28), M.plain(0x2f6fd0, 0.4), n);
    full.renderOrder = 11; water.renderOrder = 7; [full, water, cap].forEach(function (m) { m.frustumCulled = false; right.add(m); });
    var mat = new THREE.Matrix4(), shown = 0;
    function fillPan(amount) {
      for (var i = 0; i < n; i++) {
        var row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols), x = (i % cols - (inRow - 1) / 2) * gap, z = (row - (rows - 1) / 2) * gap, part = Math.max(0, Math.min(1, amount - i)), s = i < amount ? 1 : 0;
        full.setMatrixAt(i, mat.compose(V(x, 0.07, z), new THREE.Quaternion(), V(s, s, s))); water.setMatrixAt(i, mat.compose(V(x, 0.07, z), new THREE.Quaternion(), V(s, Math.max(0.001, part), s))); cap.setMatrixAt(i, mat.compose(V(x, 2.82, z), new THREE.Quaternion(), V(s, s, s)));
      }
      [full, water, cap].forEach(function (m) { m.instanceMatrix.needsUpdate = true; });
    }
    var kg = e.d, exact = function (x) { return x >= 10 ? String(Math.round(x * 10) / 10) : String(+x.toPrecision(3)); }, bottles = exact(kg), pinR;
    say.textContent = (/^(A|I|O|Er|Ei|Y)/.test(e.name) ? "An " : "A ") + e.name.toLowerCase() + " cube 10 cm wide weighs " + exact(kg) + " kg. That is as heavy as " + bottles + (bottles === "1" ? " litre" : " litres") + " of water.";
    note.textContent = kg < 1 ? "The cube is lighter than water, so it would float." : kg < 1.05 ? "" : "Each full bottle holds 1 litre and weighs 1 kg. The bottles' own weight is left out.";
    var time = STEADY ? 9 : 0, swing = 0;
    now = { group: root, update: function (dt) {
      time += dt; var u = Math.min(1, Math.max(0, time - 0.5) / Math.min(3.6, 0.8 + n * 0.16)); u = u * u * (3 - 2 * u); var a = u * kg;
      if (a !== shown || time < 0.1) { shown = a; fillPan(a); pinR.textContent = (u < 1 ? tidy(Math.max(0.01, a)) : bottles) + (tidy(a) === "1" ? " litre" : " litres") + " of water"; }
      swing += ((1 - a / kg) * 0.24 + (STEADY ? 0 : 0.006 * Math.sin(time * 1.6) * u) - swing) * Math.min(1, dt * 5); beam.rotation.z = swing;
      left.position.set(-Math.cos(swing) * arm, H - Math.sin(swing) * arm - left.drop, 0); right.position.set(Math.cos(swing) * arm, H + Math.sin(swing) * arm - right.drop, 0);
    }, more: function () { full.dispose(); water.dispose(); cap.dispose(); } };
    setPins([{ at: function () { return spot.copy(left.position).add(V(0, 1.15, 0)).multiplyScalar(0.5); }, text: e.name + ", 10 cm wide: " + exact(kg) + " kg", left: 1 }, { at: function () { return spot.copy(right.position).add(V(0, 3.0, 0)).multiplyScalar(0.5); }, text: "" }]);
    pinR = pins[1].text; now.update(0.0001);
    return [0.22, 0.2, 11.5 + Math.max(0, arm - 3) * 1.2, 1.7, 1.5];
  }
  function balloons(e) { // the same amount of gas and of air
    var root = new THREE.Group(), g = e.d * 1000, air = 1.204, k = Math.log(air / g), up = Math.max(-1, Math.min(1, k * 0.75)), list = [];
    root.add(M.plinth(2.6));
    [[-0.95, 0, 0xc9ced6, "air: 1.2 g per litre"], [0.95, up, 0, e.name.toLowerCase() + ": " + tidy(g) + " g per litre"]].forEach(function (b) {
      var o = new THREE.Group(), m = new THREE.MeshPhysicalMaterial({ color: b[2] ? Kit.color(b[2]) : Kit.color(colour), roughness: 0.22, clearcoat: 0.6 });
      o.add(M.body(M.lathe(M.curve([[0, -0.72], [0.05, -0.7], [0.03, -0.64], [0.12, -0.58], [0.34, -0.36], [0.5, -0.08], [0.55, 0.16], [0.5, 0.38], [0.36, 0.55], [0.16, 0.64], [0, 0.66]]), 72), m)); o.position.x = b[0]; o.goal = 1.72 + b[1] * 0.85; root.add(o); list.push({ o: o, b: b });
    });
    var line = M.sheet(new THREE.PlaneGeometry(4.2, 0.012), new THREE.MeshBasicMaterial({ color: 0x9fb4c8, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide }), 4); line.position.y = 1.72; root.add(line);
    var ratio = air / g;
    say.textContent = Math.abs(k) < 0.12 ? e.name + " gas weighs almost the same as air, so it neither rises nor sinks much." : ratio > 1 ? e.name + " gas is " + tidy(ratio) + " times lighter than air, so it rises." : e.name + " gas is " + tidy(1 / ratio) + " times heavier than air, so it sinks.";
    note.textContent = "Two balloons of the same size at 20 °C, without counting the weight of the rubber.";
    var time = STEADY ? 9 : 0;
    now = { group: root, update: function (dt, t) { time += dt; var u = Math.min(1, Math.max(0, time - 0.7) / 2.4); u = u * u * (3 - 2 * u); list.forEach(function (q, i) { q.o.position.y = 1.72 + (q.o.goal - 1.72) * u + (STEADY ? 0 : 0.03 * Math.sin(t * 1.3 + i * 2)); q.o.rotation.z = STEADY ? 0 : 0.03 * Math.sin(t * 0.9 + i); }); } };
    setPins(list.map(function (q, i) { return { at: function () { return spot.copy(q.o.position).add(V(0, 0.72, 0)); }, text: q.b[3], left: !i }; }));
    now.update(0.0001, 0);
    return [0.1, 0.16, 8.6, 1.62, 1.2];
  }

  // ---------- 5. Uses ----------
  BUILD.uses = function (e) {
    var o = window.Things.build(e.thing, e), g = o.group; g.add(M.plinth(2.3));
    now = { group: g, update: o.update };
    say.textContent = e.use;
    note.textContent = o.at && e.thing !== "accelerator" ? "The label shows where the " + e.name.toLowerCase() + " is." : "";
    setPins(o.at ? [{ at: V(o.at[0], o.at[1], o.at[2]), text: e.thing === "accelerator" && e.s !== "Bk" ? "atoms made here" : e.s, big: e.thing !== "accelerator" || e.s === "Bk" }] : []);
    return [o.turn === undefined ? 0.45 : o.turn, o.tilt === undefined ? 0.32 : o.tilt, (o.far || 7) * 1.12, o.look || 0.9];
  };

  function can(e, v) { return v === "heat" ? S.phase(e, ROOM) !== "unknown" : v === "weight" ? !!e.d : true; }
  function clear() { if (!now) return; kit.scene.remove(now.group); if (now.more) now.more(); S.dispose(now.group); now = null; setPins([]); }
  function show(v, quick) {
    if (!element) return;
    if (!can(element, v)) v = "look";
    view = v; tools.textContent = "";
    document.querySelectorAll("#views button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.view === v); b.tabIndex = b.dataset.view === v ? 0 : -1; b.disabled = !can(element, b.dataset.view); b.title = b.disabled ? "Nobody has been able to measure this" : ""; });
    if (!kit) { say.textContent = v === "uses" ? element.use : element.look; return; }
    clear();
    var c = BUILD[v](element); kit.scene.add(now.group);
    kit.lights.setRadius(v === "heat" || v === "weight" ? 4.2 : 2.6);
    kit.renderer.domElement.setAttribute("aria-label", "3D view of " + element.name + ": " + say.textContent);
    look(c[0], c[1], c[2], c[3], quick, c[4]);
  }

  // ---------- the guided tour of one element ----------
  function startTour() {
    var steps = VIEWS.filter(function (v) { return can(element, v); });
    tour = { clock: performance.now(), steps: steps, i: -1, left: 0, fired: 0 }; stage.classList.add("touring"); tourBtn.textContent = "Stop"; flip(tourBtn, true); next();
  }
  function stopTour() { if (!tour) return; tour = null; stage.classList.remove("touring"); tourBtn.textContent = "▶ Show me"; flip(tourBtn, false); $("bar").style.width = "0"; }
  function next() { tour.i++; tour.age = 0; tour.fired = 0; if (tour.i >= tour.steps.length) { stopTour(); return; } var v = tour.steps[tour.i]; tour.left = tour.long = { look: 7, heat: 15, atom: 9, weight: 8, uses: 7 }[v]; show(v); }
  function tick(dt) {
    tour.left -= dt; tour.age += dt; var v = tour.steps[tour.i];
    $("bar").style.width = Math.min(100, (tour.i + 1 - Math.max(0, tour.left) / tour.long) / tour.steps.length * 100) + "%";
    if (v === "look" && now.power && !tour.fired && tour.age > 0.2) { now.power.click(); tour.fired = 1; } else if (v === "look" && now.power && tour.fired === 1 && tour.age > 2.6) { now.power.click(); tour.fired = 2; }
    if (v === "look" && now.flame && !tour.fired && tour.age > 3.2) { now.flame.click(); tour.fired = 1; }
    if (v === "heat" && !tour.fired && tour.age > 1.2) { var hot = element.bp || element.sub, cold = element.mp || 0; now.set(S.phase(element, ROOM) === "solid" ? ROOM : Math.max(0, cold * 0.6)); tour.go = Math.sqrt(Math.min(6250, hot * 1.05) / TOP); tour.from = Math.sqrt((S.phase(element, ROOM) === "solid" ? ROOM : Math.max(0, cold * 0.6)) / TOP); tour.fired = 1; }
    if (v === "heat" && tour.fired) { var u = Math.min(1, (tour.age - 1.2) / 11.5); now.set(toT(tour.from + (tour.go - tour.from) * u)); }
    if (v === "atom" && !tour.fired && tour.age > 5) { now.hop(); note.textContent = "The outer electron takes in energy, jumps up, falls back and gives off light."; tour.fired = 1; }
    if (tour.left <= 0) next();
  }
  tourBtn.onclick = function () { if (tour) stopTour(); else if (kit) startTour(); };
  document.querySelectorAll("#views button").forEach(function (b) { b.onclick = function () { stopTour(); show(b.dataset.view); }; });
  $("views").addEventListener("keydown", function (ev) { var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0; if (!d) return; ev.preventDefault(); ev.stopPropagation(); var l = VIEWS.filter(function (v) { return can(element, v); }), v = l[(l.indexOf(view) + d + l.length) % l.length]; stopTour(); show(v); document.querySelector('#views [data-view="' + v + '"]').focus(); });
  tools.addEventListener("pointerdown", function () { stopTour(); });

  // ---------- facts beside the stage ----------
  function mass(g) { return g >= 1000 ? tidy(g / 1000) + " kg" : g >= 1 ? tidy(g) + " g" : g >= 0.001 ? tidy(g * 1000) + " mg" : tidy(g * 1e6) + " µg"; }
  function places(e) {
    var crust = e.crust && e.crust >= 1e-6 ? e.crust : 0, sea = e.sea && e.sea >= 1e-7 ? e.sea : 0;
    return [
      ["you", "In you", e.body && e.body / 70000, e.body && mass(e.body) + " in a 70 kg person"],
      ["rock", "In the ground", crust / 1e6, crust && mass(crust) + " in 1 tonne of rock"],
      ["sea", "In the sea", sea / 1e6, sea && mass(sea) + " in 1,000 litres"],
      ["air", "In the air", e.air && e.air / 100, e.air && (e.air >= 0.01 ? tidy(e.air) + " % of it" : tidy(e.air * 1e4) + " parts in 1 million")],
      ["sun", "In the Sun", e.sun && e.sun / 100, e.sun && tidy(e.sun) + " % of its weight"]
    ];
  }
  function thumb(kind, e) { var i = e.n - 1, o = el("span", "pic " + kind); o.style.backgroundPosition = (i % 12) / 11 * 100 + "% " + Math.floor(i / 12) / 9 * 100 + "%"; return o; }
  function facts(e) {
    var ph = S.phase(e, ROOM), set = function (id, v) { $(id).textContent = v; };
    set("dno", "Element " + e.n); set("dsym", e.s); set("dname", e.name); set("dcat", e.cat); set("dsum", e.text);
    document.querySelectorAll("#dstate span").forEach(function (o) { o.classList.toggle("on", o.dataset.s === ph); });
    set("dstatetext", ph === "unknown" ? "Nobody knows what state it is in" : "In a room at 20 °C it is a " + ph);
    var warn = $("dwarn"); warn.textContent = "";
    [[e.n === 43 || e.n === 61 || e.n >= 84, "rad", "Radioactive"], [e.s === "Bi", "rad faint", "Radioactive, but far too weakly to matter"], [/t/.test(e.flags), "tox", "Poisonous"], [/c/.test(e.flags), "cor", "Burns skin"], [/f/.test(e.flags), "fire", e.s === "O" ? "Makes fire burn" : "Burns or reacts fast"]].forEach(function (q) { if (q[0]) warn.appendChild(el("span", q[1], q[2])); });
    var box = $("dplaces"); box.textContent = "";
    places(e).forEach(function (p) { var row = el("div", "place " + p[0] + (p[2] ? "" : " none")), bar = el("span", "bar"), i = el("i"); i.style.width = (p[2] ? Math.max(3, Math.min(100, (Math.log10(p[2]) + 10) / 10 * 100)) : 0) + "%"; bar.appendChild(i); row.append(el("b", "", p[1]), bar, el("em", "", p[3] || "none, or too little to list")); box.appendChild(row); });
    var grid = $("dgrid"); grid.textContent = "";
    [["Atomic mass", e.mass + " u"], ["Density", e.d ? (e.d < 0.02 ? +(e.d * 1000).toPrecision(3) + " g per litre" : +e.d.toPrecision(3) + " g/cm³") : "not measured"], [e.sub ? "Turns to gas" : "Melts at", e.sub ? celsius(e.sub) : e.s === "He" ? "only under pressure" : e.mp ? celsius(e.mp) : "not measured"], ["Boils at", e.sub ? "no liquid at normal pressure" : e.bp ? celsius(e.bp) : "not measured"], ["Group", e.p > 7 ? "f-block" : e.g], ["Period", e.p === 8 ? "6" : e.p === 9 ? "7" : e.p], ["Atom radius", e.r + " pm" + (e.n > 99 ? " (predicted)" : "")], ["Pull on electrons", e.en ? e.en + " (0.7 to 4)" : "not listed"], ["Found", e.year || "known since ancient times"], ["By", e.by || "people long ago"]].forEach(function (q) { var d = el("div", "datum"); d.append(el("span", "", q[0]), el("b", "", String(q[1]))); grid.appendChild(d); });
    var sh = $("shells"); sh.textContent = ""; e.shells.forEach(function (n, i) { sh.appendChild(el("span", "shell" + (i === e.shells.length - 1 ? " outer" : ""), "KLMNOPQ"[i] + " · " + n)); });
    var fam = $("family"), rel = window.ELEMENTS.filter(function (o) { return e.p > 7 ? o.p === e.p : o.g === e.g && o.p < 8; }); fam.textContent = "";
    $("familytitle").textContent = e.p > 7 ? "Same row" : "Same family (group " + e.g + ")";
    rel.forEach(function (o) { var b = el("button", "kin"); b.type = "button"; b.setAttribute("aria-label", o.name); if (o === e || o.n === e.n) b.setAttribute("aria-current", "true"); b.append(thumb("looks", o), el("b", "", o.s)); b.onclick = function () { window.Stage.open(o, api.colourOf(o)); }; fam.appendChild(b); });
  }

  var before = null;
  var api = window.Stage = {
    colourOf: function () { return colour; }, thumb: thumb,
    isOpen: function () { return modal.classList.contains("open"); },
    open: function (e, c) {
      var fresh = !api.isOpen(); stopTour();
      element = window.ELEMENTS[e.n - 1]; colour = c || colour;
      modal.style.setProperty("--ec", colour);
      if (fresh) { before = document.activeElement; modal.classList.add("open"); document.documentElement.classList.add("lock"); }
      facts(element); $("details").scrollTop = 0;
      ensure();
      if (kit && kit.pause) kit.pause(false);
      var go = function () { show(view && can(element, view) ? view : "look", true); };
      if (fresh) { view = "look"; requestAnimationFrame(function () { if (api.isOpen()) go(); }); $("close").focus({ preventScroll: true }); } else go();
    },
    close: function () { if (!api.isOpen()) return; stopTour(); if (kit) { clear(); kit.pause(true); } modal.classList.remove("open"); document.documentElement.classList.remove("lock"); if (before && before.focus) before.focus({ preventScroll: true }); if (api.onclose) api.onclose(); },
    show: function (v) { stopTour(); show(v); }, zoom: function (f) { if (!kit) return; var c = kit.camera, t = kit.controls.target; c.position.sub(t).multiplyScalar(f).add(t); },
    home: function () { if (Kit.home && kit) Kit.home(); }, kit: function () { return kit; }, state: function () { return { view: view, element: element && element.s, touring: !!tour, now: now }; }
  };
  $("close").onclick = api.close;
  $("pv").onclick = function () { api.onstep(-1); }; $("nx").onclick = function () { api.onstep(1); };
  $("rehome").onclick = api.home;
  // Keep the keyboard inside the open window.
  modal.addEventListener("keydown", function (ev) {
    if (ev.key !== "Tab") return;
    var f = [].filter.call(modal.querySelectorAll("button:not([disabled]),input,a[href]"), function (o) { return o.offsetParent && o.tabIndex >= 0; }), a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && document.activeElement === a) { ev.preventDefault(); z.focus(); } else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  });
})();
