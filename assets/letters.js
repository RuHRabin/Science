/* The opening picture of the home page: the word SCIENCE, built from seven objects.
   S a strand of DNA, C a magnet, I a rocket, E an abacus, N a molecule, C the Earth cut open, E crystals.
   Needs three.js (r128) and RoomEnvironment.js. Each letter is also an ordinary link in the page (.letters a);
   this script only moves those links to where the objects are. */
(function () {
  "use strict";
  var base = (document.currentScript && document.currentScript.src || "assets/letters.js").replace(/[^\/]*$/, ""), THREE = window.THREE, box = document.getElementById("letters");
  if (!box || !THREE) return;
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, links = Array.prototype.slice.call(box.querySelectorAll("a")), r;
  try { r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { return; } // the still picture stays
  var ratio = Math.min(window.devicePixelRatio || 1, 2);
  r.setPixelRatio(ratio);
  r.outputEncoding = THREE.sRGBEncoding;
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.domElement.setAttribute("aria-hidden", "true");

  var scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(17, 2, 1, 80), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new THREE.RoomEnvironment(), 0.03).texture;
  var sun = new THREE.DirectionalLight(0xfff4e0, 0.95);
  sun.position.set(-5, 8, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.radius = 5;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.02;
  scene.add(sun, sun.target);
  var side = new THREE.DirectionalLight(0xffe0b0, 0.25); side.position.set(8, -3, 5); scene.add(side);
  // The wall is invisible and only catches shadows, so that the colour of the page shows through.
  var wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 40), new THREE.ShadowMaterial({ color: 0x8a3d00, opacity: 0.42 }));
  wall.position.z = -0.75;
  wall.receiveShadow = true;
  scene.add(wall);

  function col(h) { return new THREE.Color(h).convertSRGBToLinear(); }
  function mat(h, rough, metal, more) { return new THREE.MeshPhysicalMaterial(Object.assign({ color: col(h), roughness: rough, metalness: metal || 0, envMapIntensity: 0.42 }, more)); }
  function paint(h) { return mat(h, 0.34, 0, { clearcoat: 1, clearcoatRoughness: 0.08 }); }
  function mesh(g, m, x, y, z, to) { var o = new THREE.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true; if (to) to.add(o); return o; }
  function rod(a, b, rad, m, to) {
    var d = b.clone().sub(a), o = mesh(new THREE.CylinderGeometry(rad, rad, d.length(), 20), m, 0, 0, 0, to);
    o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
    return o;
  }
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z || 0); }, steel = mat("#eef1f4", 0.2, 1, { envMapIntensity: 0.85 });

  /* ---------- S: DNA that follows the letter ---------- */
  function dna() {
    var g = new THREE.Group(), path = new THREE.CatmullRomCurve3([V(0.6, 0.66), V(0.36, 0.93), V(-0.08, 0.98), V(-0.5, 0.78), V(-0.52, 0.36), V(-0.12, 0.08), V(0.32, -0.16), V(0.56, -0.5), V(0.36, -0.87), V(-0.1, -0.99), V(-0.5, -0.84), V(-0.62, -0.58)]);
    var N = 168, turns = 5.5, R = 0.2, z = V(0, 0, 1), a = [], b = [], blue = paint("#1b3fe0"), white = paint("#fff8ee"), base = ["#ff3b2f", "#12b886", "#ffffff", "#7a3cff"].map(paint);
    for (var i = 0; i <= N; i++) {
      var t = i / N, p = path.getPointAt(t), n = z.clone().cross(path.getTangentAt(t)).normalize(), w = t * turns * Math.PI * 2;
      var off = n.multiplyScalar(Math.cos(w) * R).add(V(0, 0, Math.sin(w) * R));
      a.push(p.clone().add(off)); b.push(p.clone().sub(off));
    }
    [[a, blue], [b, white]].forEach(function (s) {
      mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(s[0]), 260, 0.062, 14), s[1], 0, 0, 0, g);
      [s[0][0], s[0][N]].forEach(function (p) { mesh(new THREE.SphereGeometry(0.062, 16, 12), s[1], p.x, p.y, p.z, g); });
    });
    for (i = 3; i < N; i += 6) {
      var mid = a[i].clone().add(b[i]).multiplyScalar(0.5), k = (i / 6) | 0;
      rod(a[i], mid, 0.03, base[k * 7 % 4], g); rod(mid, b[i], 0.03, base[(k * 7 + 2) % 4], g);
    }
    return { g: g, w: 1.72, play: function (t, on) { g.rotation.y = Math.sin(t * 0.7) * 0.16 + on * Math.sin(t * 3) * 0.3; } };
  }

  /* ---------- C: horseshoe magnet with steel balls between its poles ---------- */
  function magnet() {
    var g = new THREE.Group(), red = paint("#ee2b24"), gap = 0.66, out = 1, inn = 0.56;
    function arc(from, to, m) {
      var s = new THREE.Shape();
      s.absarc(0, 0, out, from, to, false); s.absarc(0, 0, inn, to, from, true);
      var geo = new THREE.ExtrudeGeometry(s, { depth: 0.36, curveSegments: 48, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.035, bevelSegments: 4 });
      mesh(geo, m, 0, 0, -0.18, g);
    }
    arc(gap + 0.36, Math.PI * 2 - gap - 0.36, red);
    arc(gap, gap + 0.3, steel); arc(Math.PI * 2 - gap - 0.3, Math.PI * 2 - gap, steel);
    var balls = [];
    for (var i = 0; i < 7; i++) balls.push(mesh(new THREE.SphereGeometry(0.075, 24, 18), steel, 0, 0, 0, g));
    return { g: g, w: 1.75, play: function (t, on) {
      balls.forEach(function (b, i) { // a chain along a field line from pole to pole
        var k = (i + 0.5) / 7, y = 0.44 - k * 0.88, bow = 0.16 * Math.sin(k * Math.PI);
        b.position.set(0.7 + bow + Math.sin(t * 2.2 + i * 0.9) * 0.018 * (1 + on * 5), y, Math.cos(t * 1.7 + i) * 0.03 * (1 + on * 4));
      });
      g.rotation.z = Math.sin(t * 0.9) * 0.02 + on * Math.sin(t * 22) * 0.012;
    } };
  }

  /* ---------- I: a rocket that takes off when you point at it ---------- */
  function rocket() {
    var g = new THREE.Group(), ship = new THREE.Group(), white = paint("#fffaf2"), red = paint("#ee2b24"), black = mat("#1a1a1a", 0.45), pts = [];
    g.add(ship);
    for (var i = 0; i <= 40; i++) { var t = i / 40, y = -0.62 + t * 1.62; pts.push(new THREE.Vector2(0.27 * Math.pow(Math.sin(Math.PI * (0.27 + 0.73 * t)), 0.62) + (t === 1 ? 0 : 0.002), y)); }
    var body = pts.filter(function (p) { return p.y < 0.55; }), nose = pts.filter(function (p) { return p.y >= 0.51; });
    mesh(new THREE.LatheGeometry(body, 48), white, 0, 0, 0, ship);
    mesh(new THREE.LatheGeometry(nose, 48), red, 0, 0, 0, ship);
    mesh(new THREE.CylinderGeometry(0.215, 0.235, 0.07, 48), red, 0, -0.5, 0, ship).scale.setScalar(1.06);
    mesh(new THREE.TorusGeometry(0.1, 0.028, 16, 40), steel, 0, 0.22, 0.25, ship);
    mesh(new THREE.CircleGeometry(0.095, 32), mat("#143bd8", 0.05, 0.2, { clearcoat: 1 }), 0, 0.22, 0.262, ship);
    mesh(new THREE.CylinderGeometry(0.12, 0.17, 0.14, 32), black, 0, -0.68, 0, ship);
    var fin = new THREE.Shape();
    fin.moveTo(0, 0.3); fin.quadraticCurveTo(0.3, 0.12, 0.3, -0.36); fin.quadraticCurveTo(0.14, -0.16, 0, -0.14);
    var fg = new THREE.ExtrudeGeometry(fin, { depth: 0.03, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 3 });
    [0, Math.PI, -Math.PI / 2, Math.PI / 2].forEach(function (k) { var f = new THREE.Group(), m = mesh(fg, red, 0.2, -0.52, -0.015, f); f.rotation.y = k; f.add(m); ship.add(f); });
    var fire = new THREE.Group(), flames = [["#ff5a00", 0.15, 0.6], ["#ff9d00", 0.11, 0.44], ["#fff3c4", 0.06, 0.28]].map(function (f, i) {
      var c = new THREE.Mesh(new THREE.ConeGeometry(f[1], f[2], 28), new THREE.MeshBasicMaterial({ color: col(f[0]), toneMapped: false }));
      c.rotation.x = Math.PI; c.position.set(0, -f[2] / 2, i * 0.06); fire.add(c); return c;
    });
    fire.position.y = -0.73; ship.add(fire);
    var puffs = [], puff = mat("#ffffff", 0.95);
    for (i = 0; i < 16; i++) { var p = mesh(new THREE.IcosahedronGeometry(0.13, 2), puff, 0, 0, 0, g); p.visible = false; puffs.push(p); }
    var up = 0, last = 0;
    return { g: g, w: 0.95, play: function (t, on) {
      var dt = Math.min(0.05, Math.max(0, t - last)); last = t;
      up += ((on > 0.5 ? 1 : 0) - up) * dt * (on > 0.5 ? 1.6 : 3.2);
      ship.position.y = up * 0.42 + Math.sin(t * 1.6) * 0.015;
      ship.rotation.y = Math.sin(t * 0.5) * 0.4 + up * t * 0.6;
      ship.position.x = up * Math.sin(t * 55) * 0.008;
      var s = 0.62 + up * 1.1 + Math.sin(t * 38) * 0.08 + Math.sin(t * 61) * 0.05;
      fire.scale.set(1, s, 1);
      puffs.forEach(function (p, i) {
        var k = (t * 0.9 + i / 16) % 1, side = i % 2 ? 1 : -1;
        p.visible = up > 0.12;
        p.position.set(side * k * (0.28 + (i % 5) * 0.07), -0.98 + Math.sin(k * 3) * 0.06, 0.1 - (i % 3) * 0.16);
        p.scale.setScalar(Math.sin(k * Math.PI) * up * 1.15 + 0.001);
      });
    } };
  }

  /* ---------- E: abacus ---------- */
  function abacus() {
    var g = new THREE.Group(), wood = mat("#9a4f1d", 0.5, 0, { clearcoat: 0.5, clearcoatRoughness: 0.3 }), rows = [["#1b3fe0", 4], ["#12a06e", 3], ["#ee2b24", 4]], beads = [];
    var spine = new THREE.Shape(), w = 0.15, h = 1, c = 0.08;
    spine.moveTo(-w + c, -h); spine.lineTo(w - c, -h); spine.quadraticCurveTo(w, -h, w, -h + c); spine.lineTo(w, h - c); spine.quadraticCurveTo(w, h, w - c, h); spine.lineTo(-w + c, h); spine.quadraticCurveTo(-w, h, -w, h - c); spine.lineTo(-w, -h + c); spine.quadraticCurveTo(-w, -h, -w + c, -h);
    mesh(new THREE.ExtrudeGeometry(spine, { depth: 0.24, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 4 }), wood, -0.5, 0, -0.12, g);
    var prof = []; for (var i = 0; i <= 20; i++) { var k = i / 20 * Math.PI; prof.push(new THREE.Vector2(0.045 + 0.165 * Math.pow(Math.sin(k), 0.55), -Math.cos(k) * 0.105)); }
    var bead = new THREE.LatheGeometry(prof, 40);
    rows.forEach(function (row, n) {
      var y = 0.76 - n * 0.76, len = n === 1 ? 0.95 : 1.15, m = paint(row[0]);
      rod(V(-0.4, y), V(-0.4 + len, y), 0.035, steel, g);
      mesh(new THREE.SphereGeometry(0.075, 24, 18), wood, -0.4 + len, y, 0, g);
      for (var i = 0; i < row[1]; i++) { var b = mesh(bead, m, 0, y, 0, g); b.rotation.z = Math.PI / 2; beads.push({ o: b, i: i, n: n, left: -0.2 + i * 0.216, room: len - 0.33 - row[1] * 0.216 + 0.03 }); }
    });
    return { g: g, w: 1.5, play: function (t, on) {
      beads.forEach(function (b) { // beads slide across one after the other
        var k = t * (0.25 + on * 0.9) + b.n * 0.7 - b.i * 0.07, s = Math.min(1, Math.max(0, Math.sin(k * Math.PI * 2) * 1.6 + 0.5));
        b.o.position.x = b.left + b.room * s * s * (3 - 2 * s);
        b.o.rotation.x = b.o.position.x * 6;
      });
    } };
  }

  /* ---------- N: molecule ---------- */
  function molecule() {
    var g = new THREE.Group(), black = paint("#202226"), red = paint("#ee2b24"), white = paint("#fffaf2"), blue = paint("#1b3fe0"), grey = mat("#e9e4da", 0.35, 0, { clearcoat: 0.6 });
    var P = [V(-0.55, -0.82), V(-0.55, 0.02, 0.05), V(-0.55, 0.8), V(0.02, 0, 0.06), V(0.56, -0.8), V(0.56, 0, 0.02), V(0.56, 0.82)], S = [[0.2, white], [0.15, blue], [0.27, black], [0.17, red], [0.27, black], [0.15, blue], [0.2, white]], balls = [];
    [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6]].forEach(function (b) { rod(P[b[0]], P[b[1]], 0.075, grey, g); });
    P.forEach(function (p, i) { balls.push(mesh(new THREE.SphereGeometry(S[i][0], 40, 30), S[i][1], p.x, p.y, p.z, g)); });
    return { g: g, w: 1.65, play: function (t, on) { balls.forEach(function (b, i) { b.scale.setScalar(1 + Math.sin(t * (2 + on * 9) + i * 1.7) * (0.025 + on * 0.07)); }); g.rotation.y = Math.sin(t * 0.6 + 1) * 0.22; } };
  }

  /* ---------- C: the Earth, cut open ---------- */
  function earth() {
    var g = new THREE.Group(), cut = 0.78, turn = -0.13; // half of the missing wedge
    var skin = mat("#1557d6", 0.42, 0, { clearcoat: 0.6, clearcoatRoughness: 0.2, side: THREE.DoubleSide });
    new THREE.TextureLoader().load(base + "home/earth.webp", function (tex) { // the blue ball is good enough until the map arrives
      tex.encoding = THREE.sRGBEncoding; tex.anisotropy = 4; tex.wrapS = THREE.RepeatWrapping;
      skin.map = tex; skin.color.setRGB(1.25, 1.25, 1.25); skin.needsUpdate = true;
      if (calm) draw(performance.now());
    });
    // The wedge is missing around the z axis, so that the front view is a C.
    var shell = new THREE.SphereGeometry(1, 96, 64, cut, Math.PI * 2 - cut * 2), ball;
    shell.rotateX(Math.PI / 2); shell.rotateZ(Math.PI);
    // Lay the map around the upright axis. The wedge was cut around another one.
    var P = shell.attributes.position, U = shell.attributes.uv;
    for (var i = 0; i < P.count; i++) { U.setXY(i, Math.atan2(P.getZ(i), -P.getX(i)) / Math.PI / 2 + 0.5 + turn, Math.asin(Math.max(-1, Math.min(1, P.getY(i)))) / Math.PI + 0.5); }
    ball = mesh(shell, skin, 0, 0, 0, g);
    [[1, 0.9, "#7b3a17"], [0.9, 0.52, "#ff5a1f"], [0.52, 0.27, "#ffa51f"], [0.27, 0.0, "#fff2b8"]].forEach(function (l) {
      [cut, -cut].forEach(function (a) { // the two cut faces: half discs in layers
        var s = new THREE.RingGeometry(Math.max(0.001, l[1]), l[0], 64, 1, -Math.PI / 2, Math.PI), m = mat(l[2], 0.6, 0, { side: THREE.DoubleSide, emissive: col(l[2]), emissiveIntensity: l[0] < 1 ? 0.42 : 0.05 });
        var h = new THREE.Group(), o = mesh(s, m, 0, 0, 0, h); o.rotation.x = Math.PI / 2; h.rotation.z = a; g.add(h);
      });
    });
    var core = mesh(new THREE.SphereGeometry(0.265, 48, 32), mat("#fff0a8", 0.4, 0, { emissive: col("#ffc53a"), emissiveIntensity: 0.55 }), 0, 0, 0, g);
    return { g: g, w: 1.9, tilt: -0.62, play: function (t, on) { core.scale.setScalar(1 + Math.sin(t * 2.4) * 0.02 + on * 0.12 * (1 + Math.sin(t * 9)) / 2); g.rotation.z = on * Math.sin(t * 2.5) * 0.12; } };
  }

  /* ---------- E: crystals ---------- */
  function crystals() {
    var g = new THREE.Group();
    function crystal(a, b, rad, hex, twist) {
      var d = b.clone().sub(a), L = d.length(), tip = Math.min(rad * 1.5, L * 0.35), geo = new THREE.LatheGeometry([[0.001, 0], [rad * 0.62, 0.02], [rad, rad * 0.5], [rad * 0.94, L - tip], [0.001, L]].map(function (p) { return new THREE.Vector2(p[0], p[1]); }), 6).toNonIndexed();
      geo.computeVertexNormals();
      var o = mesh(geo, mat(hex, 0.12, 0, { flatShading: true, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 0.9, emissive: col(hex), emissiveIntensity: 0.1 }), a.x, a.y, a.z, g);
      o.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); o.rotateY(twist || 0);
      return o;
    }
    crystal(V(-0.42, -1.02), V(-0.38, 1.1), 0.25, "#6a1fe0", 0.3);
    crystal(V(-0.36, 0.72), V(0.68, 0.84, 0.05), 0.2, "#8a35ff", 0.2);
    crystal(V(-0.36, 0.0, 0.05), V(0.48, 0.03, 0.12), 0.18, "#a95bff", 0.6);
    crystal(V(-0.38, -0.76), V(0.74, -0.8, 0.05), 0.22, "#7a29f2", 0.1);
    crystal(V(-0.5, -0.5, 0.1), V(-0.78, -0.18, 0.22), 0.09, "#c08aff", 0.3);
    crystal(V(-0.5, 0.4, 0.1), V(-0.76, 0.66, 0.2), 0.08, "#c08aff", 0.8);
    crystal(V(-0.1, -0.72, 0.16), V(0.06, -0.38, 0.34), 0.08, "#d2aaff", 0.4);
    return { g: g, w: 1.55, play: function (t, on) { g.rotation.y = Math.sin(t * 0.55 + 2) * 0.2 + on * Math.sin(t * 2) * 0.35; } };
  }

  /* ---------- The word ---------- */
  var L = [dna(), magnet(), rocket(), abacus(), molecule(), earth(), crystals()], hover = -1, on = L.map(function () { return 0; }), pointer = { x: 0, y: 0 }, view = { x: 0, y: 0 };
  L.forEach(function (l) { l.hold = new THREE.Group(); l.hold.add(l.g); if (l.tilt) { l.g.rotation.y = l.tilt; } scene.add(l.hold); });
  var W = 0, H = 0;
  function layout() {
    var w = box.clientWidth, h = box.clientHeight;
    if (!w || !h || (w === W && h === H)) return;
    W = w; H = h;
    r.setSize(w, h, false);
    camera.aspect = w / h;
    var rows = w / h > 1.9 ? [[0, 1, 2, 3, 4, 5, 6]] : w / h > 0.85 ? [[0, 1, 2], [3, 4, 5, 6]] : [[0, 1], [2, 3, 4], [5, 6]], wide = 0, gap = 0.26, step = 2.5;
    rows.forEach(function (row) { wide = Math.max(wide, row.reduce(function (s, i) { return s + L[i].w; }, gap * (row.length - 1))); });
    rows.forEach(function (row, n) {
      var full = row.reduce(function (s, i) { return s + L[i].w; }, gap * (row.length - 1)), x = -full / 2, y = ((rows.length - 1) / 2 - n) * step;
      row.forEach(function (i) { L[i].hold.position.set(x + L[i].w / 2, y, 0); L[i].home = y; x += L[i].w + gap; });
    });
    var tall = (rows.length - 1) * step + 2.55, tan = Math.tan(camera.fov * Math.PI / 360);
    camera.far = 200;
    view.d = Math.max(tall / 2 / tan, (wide + 0.35) / 2 / tan / camera.aspect);
    camera.updateProjectionMatrix();
    var s = Math.max(wide, tall) / 2 + 1.5, sc = sun.shadow.camera;
    sc.left = -s; sc.right = s; sc.top = s; sc.bottom = -s; sc.near = 1; sc.far = 40; sc.updateProjectionMatrix();
    camera.position.set(0, 0, view.d); camera.lookAt(0, 0, 0); camera.updateMatrixWorld();
    links.forEach(function (a, i) { // put the real links where the objects are
      var p = L[i].hold.position, c = new THREE.Vector3(p.x - L[i].w / 2, p.y + 1.1, 0).project(camera), d = new THREE.Vector3(p.x + L[i].w / 2, p.y - 1.1, 0).project(camera);
      a.style.left = (c.x + 1) * 50 + "%"; a.style.top = (1 - c.y) * 50 + "%"; a.style.width = (d.x - c.x) * 50 + "%"; a.style.height = (c.y - d.y) * 50 + "%";
    });
  }
  links.forEach(function (a, i) {
    a.addEventListener("pointerenter", function () { hover = i; });
    a.addEventListener("pointerleave", function () { if (hover === i) hover = -1; });
    a.addEventListener("focus", function () { hover = i; });
    a.addEventListener("blur", function () { if (hover === i) hover = -1; });
  });
  addEventListener("pointermove", function (e) { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; }, { passive: true });

  function back(t) { t = Math.min(1, Math.max(0, t)) - 1; return 1 + t * t * (2.4 * t + 1.4); } // a soft landing that overshoots a little
  var t0 = 0, seen = true, shown = false, slow = 0, last = 0;
  function draw(now) {
    if (!t0) t0 = now;
    var t = (now - t0) / 1000, dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (calm) t = 9;
    layout();
    L.forEach(function (l, i) {
      on[i] += ((hover === i ? 1 : 0) - on[i]) * Math.min(1, dt * 7);
      l.play(t + 3, calm ? 0 : on[i]);
      var k = back((t - 0.1 - i * 0.11) / 0.95);
      l.hold.scale.setScalar(Math.max(0.001, k) * (1 + on[i] * 0.05));
      l.hold.position.y = l.home + (1 - k) * 1.2;
      l.hold.rotation.z = (1 - k) * (i % 2 ? 0.7 : -0.7);
    });
    if (!calm) { view.x += (pointer.x - view.x) * 0.05; view.y += (pointer.y - view.y) * 0.05; }
    camera.position.set(view.x * view.d * 0.06, -view.y * view.d * 0.035, view.d);
    camera.lookAt(0, 0, 0);
    r.render(scene, camera);
    if (!shown) { shown = true; box.insertBefore(r.domElement, box.firstChild); box.classList.add("live"); }
    // Slow devices: fewer pixels first
    if (dt > 0.045 && t > 2) { if (++slow > 40 && ratio > 0.8) { ratio = Math.max(0.75, ratio * 0.7); r.setPixelRatio(ratio); W = 0; slow = 0; } } else slow = Math.max(0, slow - 1);
  }
  function run() { r.setAnimationLoop(seen && !calm && !document.hidden ? draw : null); }
  if (calm) { draw(performance.now()); addEventListener("resize", function () { W = 0; draw(performance.now()); }); } else {
    if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; run(); }).observe(box);
    document.addEventListener("visibilitychange", run);
    run();
  }
  window.Letters = { at: function (sec) { t0 = 0; draw(1); t0 = 1; draw(1 + sec * 1000); } }; // one still frame, used to make the picture that shows while this loads
})();
