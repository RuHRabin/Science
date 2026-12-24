/* Builds a 3D sample of every element for Elementum 3D: broken metal, crystals, sealed glass, glowing gas tubes.
   Shapes are generated, not scanned; colours of metals start from measured reflectance where it is known.
   Needs three.js r128, scene-kit.js and elements.js. Adds window.Samples. */
(function () {
  "use strict";
  var THREE = window.THREE, Kit = window.SceneKit;
  if (!THREE || !Kit) return;
  var V = function (x, y, z) { return new THREE.Vector3(x, y, z); };
  var STEADY = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------- random numbers and noise, the same on every visit ----------
  function random(seed) { var s = seed * 9301 + 49297; return function () { s = (s * 16807 + 11) % 2147483647; return s / 2147483647; }; }
  function hash(x, y, z) { var n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453; return n - Math.floor(n); }
  function noise(x, y, z) {
    var X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = x - X, v = y - Y, w = z - Z;
    u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
    function L(a, b, t) { return a + (b - a) * t; }
    return L(L(L(hash(X, Y, Z), hash(X + 1, Y, Z), u), L(hash(X, Y + 1, Z), hash(X + 1, Y + 1, Z), u), v),
      L(L(hash(X, Y, Z + 1), hash(X + 1, Y, Z + 1), u), L(hash(X, Y + 1, Z + 1), hash(X + 1, Y + 1, Z + 1), u), v), w) * 2 - 1;
  }
  function rough(x, y, z, octaves) { var s = 0, a = 0.5; for (var i = 0; i < octaves; i++) { s += a * noise(x, y, z); x *= 2.03; y *= 2.03; z *= 2.03; a *= 0.5; } return s; }
  function direction(r) { var z = r() * 2 - 1, a = r() * 6.2831853, s = Math.sqrt(1 - z * z); return V(s * Math.cos(a), z, s * Math.sin(a)); }

  // ---------- geometry ----------
  function merge(list) { // [geometry, matrix, colour]
    var count = 0, tint = false;
    list = list.map(function (it) { it = it.isBufferGeometry ? [it] : it; var g = it[0].index ? it[0].toNonIndexed() : it[0].clone(); if (it[1]) g.applyMatrix4(it[1]); count += g.attributes.position.count; if (it[2]) tint = true; return [g, it[2]]; });
    var p = new Float32Array(count * 3), n = new Float32Array(count * 3), c = tint && new Float32Array(count * 3), o = 0;
    list.forEach(function (it) {
      var g = it[0], k = g.attributes.position.count;
      p.set(g.attributes.position.array, o * 3); n.set(g.attributes.normal.array, o * 3);
      if (tint) for (var i = 0; i < k; i++) c.set(it[1] || [1, 1, 1], (o + i) * 3);
      o += k; g.dispose();
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.BufferAttribute(p, 3));
    out.setAttribute("normal", new THREE.BufferAttribute(n, 3));
    if (tint) out.setAttribute("color", new THREE.BufferAttribute(c, 3));
    return out;
  }
  function place(x, y, z, q, s) { return new THREE.Matrix4().compose(V(x, y, z), q || new THREE.Quaternion(), typeof s === "object" ? s : V(s || 1, s || 1, s || 1)); }
  function spin(x, y, z) { return new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z)); }

  // A closed surface given by its distance from the centre in every direction, with normals from the same formula.
  function radial(f, detail) {
    var g = new THREE.SphereGeometry(1, detail || 110, Math.round((detail || 110) * 0.62)), p = g.attributes.position, n = g.attributes.normal, d = V(), a = V(), b = V(), t = V(), s = V(), e = 0.012;
    for (var i = 0; i < p.count; i++) {
      d.fromBufferAttribute(p, i).normalize();
      t.set(Math.abs(d.y) < 0.9 ? 0 : 1, Math.abs(d.y) < 0.9 ? 1 : 0, 0).cross(d).normalize(); s.crossVectors(d, t);
      var at = function (u, v) { var q = d.clone().addScaledVector(t, u).addScaledVector(s, v).normalize(); return q.multiplyScalar(f(q)); };
      var c = at(0, 0);
      a.subVectors(at(e, 0), at(-e, 0)); b.subVectors(at(0, e), at(0, -e)); a.cross(b).normalize();
      if (a.dot(d) < 0) a.negate();
      p.setXYZ(i, c.x, c.y, c.z); n.setXYZ(i, a.x, a.y, a.z);
    }
    return g;
  }
  // A broken piece: flat fracture faces with worn edges.
  function chunk(seed, o) {
    o = o || {};
    var r = random(seed), planes = [], n = o.cuts || 13, i;
    planes.push([V(0, -1, 0), 0.5]); // something to stand on
    for (i = 0; i < n; i++) planes.push([direction(r), 0.62 + r() * 0.42]);
    var st = o.stretch || [1.15, 0.85, 1], w = o.wear || 0.03, amp = o.lumps === undefined ? 0.05 : o.lumps, k = seed * 3.1;
    return radial(function (d) {
      var m = 1.35, sum = 0;
      planes.forEach(function (q) { var c = d.dot(q[0]); if (c > 0.05) m = Math.min(m, q[1] / c); });
      planes.forEach(function (q) { var c = d.dot(q[0]); if (c > 0.05) sum += Math.exp((m - q[1] / c) / w); });
      m -= w * Math.log(Math.max(1, sum)) * 0.6;
      return m * (1 + amp * rough(d.x * 3 + k, d.y * 3, d.z * 3, 4)) / Math.sqrt(d.x * d.x / st[0] / st[0] + d.y * d.y / st[1] / st[1] + d.z * d.z / st[2] / st[2]);
    }, o.detail);
  }
  // A water-worn or melted lump.
  function nugget(seed, o) {
    o = o || {};
    var k = seed * 5.7, st = o.stretch || [1.3, 0.75, 0.95], a = o.amp || 0.42;
    return radial(function (d) {
      var v = rough(d.x * 1.7 + k, d.y * 1.7, d.z * 1.7, 5), pit = Math.max(0, noise(d.x * 5 + k, d.y * 5 + 9, d.z * 5)) * 0.07;
      return (1 + a * v - pit) / Math.sqrt(d.x * d.x / st[0] / st[0] + d.y * d.y / st[1] / st[1] + d.z * d.z / st[2] / st[2]);
    }, o.detail);
  }
  // The solid left when space is cut by planes [normal, distance]: sharp crystal faces.
  function polyhedron(planes) {
    var n = planes.length, corners = planes.map(function () { return []; }), c1 = V(), c2 = V(), c3 = V(), p = V();
    for (var i = 0; i < n; i++) for (var j = i + 1; j < n; j++) for (var k = j + 1; k < n; k++) {
      var A = planes[i], B = planes[j], C = planes[k], det = A[0].dot(c1.crossVectors(B[0], C[0]));
      if (Math.abs(det) < 1e-5) continue;
      c2.crossVectors(C[0], A[0]); c3.crossVectors(A[0], B[0]);
      p.set(0, 0, 0).addScaledVector(c1, A[1]).addScaledVector(c2, B[1]).addScaledVector(c3, C[1]).divideScalar(det);
      if (planes.every(function (q) { return q[0].dot(p) < q[1] + 1e-4; })) [i, j, k].forEach(function (f) {
        if (!corners[f].some(function (q) { return q.distanceToSquared(p) < 1e-7; })) corners[f].push(p.clone());
      });
    }
    var pos = [], nor = [];
    planes.forEach(function (pl, f) {
      var c = corners[f]; if (c.length < 3) return;
      var mid = V(); c.forEach(function (q) { mid.add(q); }); mid.divideScalar(c.length);
      var u = c[0].clone().sub(mid).normalize(), w = V().crossVectors(pl[0], u);
      c.sort(function (a, b) { a = a.clone().sub(mid); b = b.clone().sub(mid); return Math.atan2(a.dot(w), a.dot(u)) - Math.atan2(b.dot(w), b.dot(u)); });
      for (var i = 1; i < c.length - 1; i++) [c[0], c[i], c[i + 1]].forEach(function (q) { pos.push(q.x, q.y, q.z); nor.push(pl[0].x, pl[0].y, pl[0].z); });
    });
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3));
    return g;
  }
  function faces(list) { return list.map(function (q) { return [V(q[0], q[1], q[2]).normalize(), q[3]]; }); }
  function signs(x, y, z, d) { var o = [], s = [1, -1]; s.forEach(function (a) { s.forEach(function (b) { s.forEach(function (c) { if ((x || a > 0) && (y || b > 0) && (z || c > 0)) o.push([a * x, b * y, c * z, d]); }); }); }); return o; }
  var habit = {
    // a cube with its corners cut off, a little uneven, as metals grow from vapour
    cubic: function (r) { return faces(signs(1, 0, 0, 1).concat(signs(0, 1, 0, 1), signs(0, 0, 1, 1), signs(1, 1, 1, 1.12 + r() * 0.35)).map(function (q) { q[3] *= 0.8 + r() * 0.4; return q; })); },
    hex: function (r, long) { var o = [], h = long || 0.7 + r() * 0.8; for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3; o.push([Math.cos(a), 0, Math.sin(a), 0.6 + r() * 0.15], [Math.cos(a), 0.75, Math.sin(a), 0.62 * 0.8 + h * 0.55]); } o.push([0, 1, 0, h], [0, -1, 0, h]); return faces(o); },
    // sulfur: a stretched double pyramid with cut tips
    bipyramid: function (r) { return faces(signs(1.23, 0.52, 1, 0.62).concat(signs(1.23, 1.55, 1, 0.92 + r() * 0.1), signs(0, 1, 0, 1.02 + r() * 0.12))); },
    needle: function (r) { return habit.hex(r, 1.6 + r() * 1.2); },
    plate: function (r) { var o = [[0, 1, 0, 0.13 + r() * 0.1], [0, -1, 0, 0.13 + r() * 0.1]], n = 5 + (r() * 3 | 0), t = r() * 6; for (var i = 0; i < n; i++) { var a = t + (i + r() * 0.5) / n * 6.2831853; o.push([Math.cos(a), r() * 0.3 - 0.15, Math.sin(a), 0.65 + r() * 0.4]); } return faces(o); },
    octahedron: function () { return faces(signs(1, 1, 1, 0.62).concat(signs(1, 0, 0, 1.0), signs(0, 1, 0, 1.0), signs(0, 0, 1, 1.0))); }
  };
  // Crystals grown together, pointing up and outwards from the base.
  function cluster(seed, n, kind, o) {
    o = o || {};
    var r = random(seed), list = [];
    for (var i = 0; i < n; i++) {
      var a = i * 2.399963 + r(), d = Math.sqrt(i / n) * (o.spread || 1), s = (o.even ? 0.75 + 0.25 * r() : 1 - 0.6 * d / (o.spread || 1)) * (0.45 + r() * 0.4) * (o.size || 1);
      var lean = d * (o.lean === undefined ? 0.7 : o.lean);
      var q = spin((r() - 0.5) * 0.5 + Math.sin(a) * lean, r() * 6.28, (r() - 0.5) * 0.5 - Math.cos(a) * lean);
      if (o.free) q = spin(r() * 6.28, r() * 6.28, r() * 6.28);
      list.push([polyhedron(habit[kind](r)), place(Math.cos(a) * d, s * (o.lift === undefined ? 0.5 : o.lift) + (o.pile || 0) * (1 - d) * r(), Math.sin(a) * d, q, s)]);
    }
    return merge(list);
  }
  // Fern-like growth: side branches leave the stem at right angles, again and again.
  function fern(seed, o) {
    o = o || {};
    var r = random(seed), list = [], bead = polyhedron(faces(signs(1, 1, 1, 0.66).concat(signs(1, 0, 0, 0.82), signs(0, 1, 0, 0.82), signs(0, 0, 1, 0.82))));
    function grow(p, d, side, len, thick, level) {
      var n = Math.max(3, Math.round(len / (thick * 0.95)));
      for (var i = 0; i < n; i++) {
        var k = i / n, w = thick * (1 - 0.75 * k) * (0.85 + r() * 0.35), q = new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), d);
        list.push([bead, place(p.x + d.x * len * k, p.y + d.y * len * k, p.z + d.z * len * k, q, V(w * 1.2, w, w))]);
        if (level < (o.levels || 2) && i > 0 && i % 2 === level % 2) [1, -1].forEach(function (sgn) {
          if (r() < 0.12) return;
          var b = side.clone().multiplyScalar(sgn).addScaledVector(d, 0.55).normalize();
          grow(V(p.x + d.x * len * k, p.y + d.y * len * k, p.z + d.z * len * k), b, d.clone().addScaledVector(b, -d.dot(b)).normalize(), len * 0.46 * (1 - k * 0.75), thick * 0.62, level + 1);
        });
      }
    }
    var stems = Math.round((o.stems || 6) * 1.7);
    for (var i = 0; i < stems; i++) {
      var a = i / stems * 6.28 + r() * 0.6, up = 0.25 + r() * 1.6, d = V(Math.cos(a), up, Math.sin(a)).normalize(), s = V(-Math.sin(a), 0.2, Math.cos(a)); s.addScaledVector(d, -s.dot(d)).normalize();
      grow(V(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12), d, s, 0.95 + r() * 0.5, (o.thick || 0.1) * 1.25, 0);
    }
    list.push([nugget(seed + 3), place(0, 0.05, 0, null, 0.3)]);
    return merge(list);
  }
  // Bismuth: every crystal is a square staircase that sinks towards the middle.
  function stairs(seed) {
    var r = random(seed), list = [], box = new THREE.BoxGeometry(1, 1, 1);
    // colours of a thin oxide film, from thin to thick
    var film = [[0.95, 0.72, 0.25], [0.95, 0.45, 0.2], [0.85, 0.2, 0.45], [0.45, 0.2, 0.8], [0.12, 0.35, 0.9], [0.1, 0.7, 0.75], [0.35, 0.85, 0.4], [0.9, 0.85, 0.25]];
    function one(M, size, shift) {
      var n = 8 + (r() * 3 | 0), t = size / n * 0.52, long = 1 + r() * 0.5;
      for (var k = 0; k < n; k++) {
        var a = size * (1 - k / n) * 0.5, top = size * (0.8 - 0.62 * k / n), h = size * 0.62 / n * 1.7, y = top - h / 2, c = shift + k * 0.55 + r() * 0.3, i = Math.floor(c) % 8, f = c - Math.floor(c), A = film[i], B = film[(i + 1) % 8];
        var col = [0, 1, 2].map(function (j) { return (A[j] + (B[j] - A[j]) * f) * 0.8 + 0.03; });
        [[0, a, 2 * a * long + t, t], [0, -a, 2 * a * long + t, t], [a * long, 0, t, 2 * a + t], [-a * long, 0, t, 2 * a + t]].forEach(function (b) {
          list.push([box, M.clone().multiply(place(b[0], y, b[1], null, V(b[2], h, b[3]))), col]);
        });
      }
      list.push([box, M.clone().multiply(place(0, size * 0.1, 0, null, V(size * long * 0.3, size * 0.2, size * 0.3))), film[(shift | 0) % 8]]);
    }
    one(place(0, 0.1, 0, spin(0.34, 0.4, -0.1), 1), 1.25, 2);
    list.push([chunk(seed, { stretch: [1.2, 0.5, 1.1] }), place(0, 0.1, 0, null, 0.75), [0.55, 0.45, 0.42]]);
    for (var i = 0; i < 12; i++) {
      var a = i / 12 * 6.28 + r() * 0.5, d = 0.72 + r() * 0.35, s = 0.4 + r() * 0.45;
      one(place(Math.cos(a) * d, 0.08 + r() * 0.2, Math.sin(a) * d, spin((r() - 0.5) * 0.5 + Math.sin(a) * 0.6, a, (r() - 0.5) * 0.5 - Math.cos(a) * 0.6), 1), s, r() * 8);
    }
    return merge(list);
  }
  function slab(w, h, d, r) { // a block with rounded edges
    var x = w / 2 - r, y = h / 2 - r, z = d / 2 - r, g = new THREE.SphereGeometry(r, 24, 16), p = g.attributes.position, q = [], n = [], idx = [], i, j;
    var nx = 6, dirs = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
    void p; void nx; g.dispose();
    var steps = [-1, -0.97, -0.9, -0.75, 0.75, 0.9, 0.97, 1];
    dirs.forEach(function (D) {
      var N = V(D[0], D[1], D[2]), U = Math.abs(N.y) > 0.5 ? V(1, 0, 0) : V(0, 1, 0), W = V().crossVectors(N, U), base = q.length / 3;
      for (i = 0; i < 8; i++) for (j = 0; j < 8; j++) {
        var s = steps[i], t = steps[j], round = function (k) { return Math.sign(k) * Math.max(0, (Math.abs(k) - 0.75) / 0.25); };
        var dir = N.clone().addScaledVector(U, round(s)).addScaledVector(W, round(t)).normalize();
        var core = N.clone().addScaledVector(U, Math.abs(s) >= 0.75 ? Math.sign(s) : s).addScaledVector(W, Math.abs(t) >= 0.75 ? Math.sign(t) : t);
        q.push(core.x * x + dir.x * r, core.y * y + dir.y * r, core.z * z + dir.z * r); n.push(dir.x, dir.y, dir.z);
        if (i < 7 && j < 7) { var a = base + i * 8 + j; idx.push(a, a + 8, a + 1, a + 1, a + 8, a + 9); }
      }
    });
    var out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(q, 3)); out.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3)); out.setIndex(idx);
    return out;
  }
  function curve(points, n) { // a smooth line through the points of a glass profile
    var c = new THREE.CatmullRomCurve3(points.map(function (p) { return V(p[0], p[1], 0); }), false, "centripetal"), o = [];
    for (var i = 0; i <= (n || 90); i++) { var q = c.getPoint(i / (n || 90)); o.push([Math.max(0, q.x), q.y]); }
    return o;
  }
  function lathe(points, seg) { return new THREE.LatheGeometry(points.map(function (p) { return new THREE.Vector2(p[0], p[1]); }), seg || 64); }
  function tube(points, r, closed) { return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map(function (p) { return p.isVector3 ? p : V(p[0], p[1], p[2]); }), closed), Math.max(24, points.length * 10), r, 14, closed); }
  function bar(seed, w, h, d) { // a cast ingot: sides lean in, top sinks a little
    var g = slab(w, h, d, 0.06), p = g.attributes.position;
    for (var i = 0; i < p.count; i++) { var y = p.getY(i) / h + 0.5; p.setX(i, p.getX(i) * (1 - 0.13 * y)); p.setZ(i, p.getZ(i) * (1 - 0.22 * y)); }
    void seed; return g;
  }
  function rods(seed, n, len, r) {
    var rr = random(seed), list = [], g = lathe([[0, -len / 2], [r * 0.93, -len / 2], [r, -len / 2 + r * 0.08], [r, len / 2 - r * 0.08], [r * 0.93, len / 2], [0, len / 2]], 40).toNonIndexed(); g.computeVertexNormals();
    for (var i = 0; i < n; i++) { var row = i < Math.ceil(n * 0.6) ? 0 : 1, k = row ? i - Math.ceil(n * 0.6) + 0.5 : i; list.push([g, place((k - n * 0.3) * r * 2.08, r + row * r * 1.75, (rr() - 0.5) * 0.35, spin(Math.PI / 2, 0, (rr() - 0.5) * 0.16), 1)]); }
    return merge(list);
  }
  function ribbon(turns, r) { // a coil of metal strip
    var pts = [], pos = [], nor = [], idx = [], n = 260, i;
    for (i = 0; i <= n; i++) { var a = i / n * turns * 6.2831853, d = r * (0.3 + 0.7 * i / n); pts.push([Math.cos(a) * d, Math.sin(a) * d, Math.cos(a), Math.sin(a)]); }
    pts.push([pts[n][0] - 0.02, pts[n][1] + 0.5, 1, 0]);
    pts.forEach(function (p, j) { var w = 0.42, wob = 0.03 * Math.sin(j * 0.21); pos.push(p[0], p[1], -w + wob, p[0], p[1], w + wob); nor.push(p[2], p[3], 0, p[2], p[3], 0); if (j < pts.length - 1) idx.push(2 * j, 2 * j + 1, 2 * j + 2, 2 * j + 2, 2 * j + 1, 2 * j + 3); });
    var g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("normal", new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
    return g;
  }
  function heap(seed) { // loose powder: a cone that stands at the slope of repose
    return radial(function (d) {
      var flat = Math.sqrt(d.x * d.x + d.z * d.z), H = 0.52, cone = flat + d.y / H, r = cone > 0.02 ? (1 - 0.12 / H) / cone : 9;
      if (d.y < 0) r = Math.min(r, 0.12 / -d.y);
      return Math.min(r, 1.1) * (d.y < -0.1 ? 1 : 1 + 0.09 * rough(d.x * 4 + seed, d.y * 4, d.z * 4, 4));
    });
  }
  // Scale to a given width, stand it on y = 0 and centre it.
  function settle(g, size) {
    g.computeBoundingBox();
    var b = g.boundingBox, c = b.getCenter(V()), s = b.getSize(V()), k = size / Math.max(s.x, s.y, s.z);
    g.translate(-c.x, -b.min.y, -c.z); g.scale(k, k, k);
    return g;
  }

  // ---------- materials ----------
  var NOISE = "float h31(vec3 p){ p = fract(p * vec3(0.1031, 0.1130, 0.1377)); p += dot(p, p.yzx + 33.33); return fract((p.x + p.y) * p.z); }" +
    "float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f); return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y), mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z); }" +
    "float skin(vec3 p){ return n3(p) * 0.55 + n3(p * 2.7 + 7.0) * 0.3 + n3(p * 7.1 + 3.0) * 0.15; }" +
    "float dent(vec3 p){ return n3(p) * 0.62 + n3(p * 2.3 + 4.0) * 0.3 + n3(p * 5.3 + 1.0) * 0.08; }\n";
  // A surface with fine relief, patches of tarnish, heat glow, and the shine of a melting surface. With sag = 1 the shape is a puddle.
  function surface(o) {
    var m = new THREE.MeshStandardMaterial({ color: new THREE.Color(o.c[0], o.c[1], o.c[2]), metalness: o.metal === undefined ? 1 : o.metal, roughness: o.rough === undefined ? 0.3 : o.rough, vertexColors: !!o.vertex, side: o.two ? THREE.DoubleSide : THREE.FrontSide, flatShading: !!o.flat });
    var liquid = o.liquid || o.c;
    m.uniformsOf = {
      grain: { value: o.grain || 7 }, relief: { value: o.relief === undefined ? 0.1 : o.relief }, age: { value: o.age || 0 }, stain: { value: new THREE.Color().fromArray(o.stain || [0.1, 0.1, 0.1]) },
      heat: { value: new THREE.Color(0, 0, 0) }, melt: { value: 0 }, sag: { value: 0 }, pool: { value: new THREE.Vector3(1, 0.3, 0) }, middle: { value: new THREE.Vector3(0, 0.4, 0) }, molten: { value: new THREE.Color().fromArray(liquid) }, moltenMetal: { value: o.moltenMetal === undefined ? m.metalness : o.moltenMetal }, layers: { value: o.layers || 0 }
    };
    m.onBeforeCompile = function (s) {
      for (var k in m.uniformsOf) s.uniforms[k] = m.uniformsOf[k];
      s.vertexShader = "uniform float melt, sag; uniform vec3 pool, middle; varying vec3 own;\n" + s.vertexShader
        .replace("#include <beginnormal_vertex>", "#include <beginnormal_vertex>\n own = position; vec3 away = normalize(position - middle + vec3(1e-4)); float side = length(away.xz) + 1e-4;" +
          "vec3 puddle = away.y > 0.0 ? vec3(away.x * pool.x, pool.y * pow(away.y, 0.75) + 0.012 * melt * sin(pool.z * 2.0 + away.x * 5.0) * away.y, away.z * pool.x) : vec3(away.x / side * pool.x * (1.0 + away.y * 0.9), 0.0, away.z / side * pool.x * (1.0 + away.y * 0.9));" +
          "vec3 up = away.y > 0.0 ? normalize(vec3(away.x / pool.x, 0.75 * pow(away.y + 0.02, 0.5) / pool.y * 0.8, away.z / pool.x)) : vec3(0.0, -1.0, 0.0);" +
          "if (sag > 0.5) objectNormal = up;")
        .replace("#include <begin_vertex>", "vec3 transformed = sag > 0.5 ? puddle : position;");
      s.fragmentShader = "uniform float grain, relief, age, melt, moltenMetal, layers; uniform vec3 stain, heat, molten; varying vec3 own;\n" + NOISE + s.fragmentShader
        .replace("#include <color_fragment>", "#include <color_fragment>\n vec3 at = own * grain; float patch0 = smoothstep(0.62 - 0.5 * age, 0.75 - 0.35 * age, skin(at * 0.35 + 5.0) + 0.12 * (skin(at * 2.0) - 0.5)) * step(0.001, age) * (1.0 - melt); diffuseColor.rgb = mix(mix(diffuseColor.rgb * (0.9 + 0.2 * skin(at * 0.8)), stain, patch0 * min(1.0, age * 1.4)), molten, melt);")
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n roughnessFactor = mix(clamp(roughnessFactor * (0.75 + 0.5 * skin(at * 1.3 + 2.0)) + patch0 * 0.35, 0.03, 1.0), 0.06, melt);")
        .replace("#include <metalnessmap_fragment>", "#include <metalnessmap_fragment>\n metalnessFactor = mix(metalnessFactor * (1.0 - 0.75 * patch0), moltenMetal, melt);")
        .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>\n { vec3 q = own * grain * 2.2; if (layers > 0.0) q.y *= layers; float e = 0.08, z = dent(q), seen = clamp(1.3 - 1.1 * length(fwidth(q)), 0.0, 1.0); vec3 g = vec3(dent(q + vec3(e, 0, 0)) - z, dent(q + vec3(0, e, 0)) - z, dent(q + vec3(0, 0, e)) - z) / e; g = normalMatrix2 * g; normal = normalize(normal - 0.55 * relief * seen * (1.0 - melt) * (g - dot(g, normal) * normal)); }")
        .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n totalEmissiveRadiance += heat;")
        .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n { vec3 look = inverseTransformDirection(reflect(-geometry.viewDir, geometry.normal), viewMatrix); float sky = smoothstep(-0.55, 0.25, look.y); reflectedLight.indirectSpecular *= mix(vec3(0.24, 0.25, 0.28), vec3(0.94, 0.98, 1.06), sky); }") // the dark stand below is what the underside reflects
        .replace("void main() {", "uniform mat3 normalMatrix2;\nvoid main() {");
      s.uniforms.normalMatrix2 = m.uniformsOf.normalMatrix2 = m.uniformsOf.normalMatrix2 || { value: new THREE.Matrix3() };
    };
    return m;
  }
  function body(g, m) { // a mesh that keeps the relief right when it turns
    var o = new THREE.Mesh(g, m);
    o.castShadow = o.receiveShadow = true;
    if (m.uniformsOf) { m.uniformsOf.normalMatrix2 = m.uniformsOf.normalMatrix2 || { value: new THREE.Matrix3() }; o.onBeforeRender = function () { m.uniformsOf.normalMatrix2.value.copy(o.normalMatrix); m.uniformsNeedUpdate = true; }; }
    return o;
  }
  function plain(c, rough0, metal, more) { return new THREE.MeshStandardMaterial(Object.assign({ color: typeof c === "object" ? new THREE.Color(c[0], c[1], c[2]) : Kit.color(c), roughness: rough0, metalness: metal || 0 }, more || {})); }
  // Clear glass: you mostly see its reflections and its edges.
  function glass(tint, base, edge) {
    var m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    var c = tint || [0.75, 0.85, 0.9];
    m.onBeforeCompile = function (s) {
      s.fragmentShader = s.fragmentShader.replace("gl_FragColor = vec4( outgoingLight, diffuseColor.a );",
        "vec3 shine = reflectedLight.directSpecular + reflectedLight.indirectSpecular; float rim = pow(1.0 - abs(dot(normal, normalize(vViewPosition))), 2.5);" +
        "float own = " + (base === undefined ? 0.03 : base).toFixed(3) + " + rim * " + (edge || 0.3).toFixed(3) + "; float a = clamp(own + max(shine.r, max(shine.g, shine.b)), 0.0, 1.0); gl_FragColor = vec4((vec3(" + c.map(function (x) { return x.toFixed(3); }).join(",") + ") * own * 0.7 + shine) / max(a, 0.001), a);");
    };
    m.customProgramCacheKey = function () { return "glass" + c + base + edge; };
    return m;
  }
  function sheet(g, m, order) { var o = new THREE.Mesh(g, m); o.renderOrder = order || 10; return o; }
  // Coloured gas: denser where you look through more of it.
  function vapour(c, amount, add) {
    return new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, toneMapped: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending,
      uniforms: { c: { value: new THREE.Color(c[0], c[1], c[2]) }, amount: { value: amount }, sharp: { value: add || 0.8 } },
      vertexShader: "varying vec3 n, v; void main() { vec4 p = modelViewMatrix * vec4(position, 1.0); n = normalMatrix * normal; v = -p.xyz; gl_Position = projectionMatrix * p; }",
      fragmentShader: "varying vec3 n, v; uniform vec3 c; uniform float amount, sharp; void main() { float d = abs(dot(normalize(n), normalize(v))); gl_FragColor = vec4(c, clamp(amount * pow(d, sharp), 0.0, 1.0)); }"
    });
  }
  var spot;
  function halo(c, size, strength) {
    if (!spot) {
      var cv = document.createElement("canvas"), x, g; cv.width = cv.height = 128; x = cv.getContext("2d"); g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "#fff"); g.addColorStop(0.18, "rgba(255,255,255,.55)"); g.addColorStop(0.45, "rgba(255,255,255,.14)"); g.addColorStop(1, "rgba(255,255,255,0)");
      x.fillStyle = g; x.fillRect(0, 0, 128, 128); spot = new THREE.CanvasTexture(cv); spot.shared = true;
    }
    var s = new THREE.Sprite(new THREE.SpriteMaterial({ map: spot, color: new THREE.Color(c[0], c[1], c[2]), transparent: true, opacity: strength === undefined ? 1 : strength, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    s.scale.set(size, size, 1); s.renderOrder = 12;
    return s;
  }
  // A flame, or a jet: a bright skin of light that flickers.
  function flame(c, h, w, inner) {
    var U = { t: { value: 0 }, c: { value: new THREE.Color(c[0], c[1], c[2]) }, d: { value: new THREE.Color().fromArray(inner || [0.15, 0.3, 1]) }, h: { value: h }, power: { value: 1 } };
    var g = new THREE.CylinderGeometry(1, 1, 1, 40, 40, true); g.translate(0, 0.5, 0);
    var m = new THREE.ShaderMaterial({
      uniforms: U, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
      vertexShader: NOISE + "varying vec3 n, v; varying float y; uniform float t; void main() { y = position.y; float r = sqrt(max(0.0, y * 1.0 + 0.035)) * pow(1.0 - y, 0.85) * 1.75; vec3 p = vec3(position.x * r, y, position.z * r); p.xz += (vec2(n3(vec3(y * 2.5 - t * 2.2, 1.0, t)), n3(vec3(y * 2.5 - t * 2.2, 9.0, t))) - 0.5) * y * y * 0.9; n = normalMatrix * vec3(position.x, 0.25, position.z); vec4 q = modelViewMatrix * vec4(p, 1.0); v = -q.xyz; gl_Position = projectionMatrix * q; }",
      fragmentShader: "varying vec3 n, v; varying float y; uniform vec3 c, d; uniform float power; void main() { float k = abs(dot(normalize(n), normalize(v))); float a = pow(k, 1.6) * smoothstep(1.0, 0.55, y) * mix(0.35, 1.0, smoothstep(0.0, 0.35, y)); vec3 col = mix(d, mix(c, vec3(1.0), 0.3 * pow(k, 5.0)), smoothstep(0.02, 0.3, y)); gl_FragColor = vec4(col, a * power); }"
    });
    var o = sheet(g, m, 13); o.scale.set(w, h, w); o.frustumCulled = false;
    o.tick = function (t) { U.t.value = t; };
    o.power = U.power;
    return o;
  }

  // ---------- glassware and stands ----------
  function plinth(r, h) { // the round stand that everything is shown on; its top is y = 0
    h = h || 0.22;
    var m = surface({ c: [0.035, 0.038, 0.045], metal: 0.2, rough: 0.42, grain: 5, relief: 0.05 });
    var o = body(lathe([[0, -h], [r * 0.985, -h], [r, -h + 0.02], [r, -0.05], [r - 0.012, -0.02], [r - 0.045, 0], [0, 0]], 128), m);
    o.castShadow = false;
    return o;
  }
  function bottle(r, h) { // a sealed glass ampoule standing on its base
    return lathe(curve([[0, 0.02], [r * 0.8, 0.02], [r * 0.95, 0.05], [r, 0.13], [r, h * 0.74], [r * 0.96, h * 0.8], [r * 0.75, h * 0.87], [r * 0.38, h * 0.92], [r * 0.17, h * 0.95], [r * 0.12, h], [r * 0.16, h * 1.035], [r * 0.1, h * 1.07], [0, h * 1.08]]), 72);
  }
  function fill(r, y0, y1) { return lathe([[0, y0], [r * 0.85, y0], [r * 0.97, y0 + 0.04], [r, y0 + 0.12], [r, y1 - 0.01], [r * 1.02, y1 + 0.02], [r * 0.97, y1], [0, y1]], 64); }

  // ---------- what every element looks like ----------
  // [shape, colour (linear reflectance), roughness, options]. Shapes: see SHAPES.
  var DULL = [0.16, 0.155, 0.15], OXIDE = [0.05, 0.05, 0.055];
  var LOOK = {
    Li: ["rods", [0.75, 0.73, 0.7], 0.38, { age: 0.5, stain: [0.2, 0.19, 0.2], jar: 1 }], Be: ["chunk", [0.54, 0.54, 0.55], 0.42, { relief: 0.45 }],
    B: ["chunk", [0.045, 0.04, 0.042], 0.22, { metal: 0.55, cuts: 20, relief: 0.35, bits: 6 }], C: ["graphite", [0.085, 0.085, 0.092], 0.34, { metal: 0.7, layers: 7, relief: 0.35 }],
    Na: ["cut", [0.86, 0.84, 0.8], 0.24, { age: 0.45, stain: [0.42, 0.41, 0.4], jar: 1 }], Mg: ["ribbon", [0.74, 0.74, 0.74], 0.36, { relief: 0.12, two: 1 }],
    Al: ["bar", [0.913, 0.921, 0.925], 0.27, { relief: 0.1 }], Si: ["chunk", [0.21, 0.24, 0.3], 0.16, { metal: 0.9, cuts: 18, relief: 0.12, bits: 5, wear: 0.012 }],
    P: ["sticks", [0.78, 0.7, 0.46], 0.4, { metal: 0, relief: 0.06, liquid: [0.8, 0.75, 0.5], moltenMetal: 0 }],
    S: ["sulfur", [0.86, 0.56, 0.006], 0.13, { metal: 0, inner: [0.07, 0.045, 0], relief: 0.05, liquid: [0.75, 0.3, 0.01], moltenMetal: 0 }],
    K: ["cut", [0.8, 0.78, 0.76], 0.28, { age: 0.5, stain: [0.3, 0.29, 0.36], jar: 1 }], Ca: ["chunk", [0.66, 0.64, 0.58], 0.5, { age: 0.6, stain: [0.26, 0.255, 0.24], relief: 0.5, jar: 1 }],
    Sc: ["fern", [0.72, 0.68, 0.6], 0.28, {}], Ti: ["cubic", [0.542, 0.497, 0.449], 0.26, {}], V: ["cubic", [0.5, 0.52, 0.55], 0.24, {}], Cr: ["cubic", [0.55, 0.556, 0.554], 0.1, { n: 24 }],
    Mn: ["chunk", [0.46, 0.43, 0.4], 0.38, { age: 0.45, stain: [0.13, 0.09, 0.07], relief: 0.6, cuts: 18 }], Fe: ["nugget", [0.5, 0.505, 0.52], 0.36, { age: 0.42, stain: [0.2, 0.065, 0.02], relief: 0.5 }],
    Co: ["nugget", [0.6, 0.6, 0.62], 0.32, { relief: 0.4 }], Ni: ["spheres", [0.66, 0.609, 0.526], 0.24, { relief: 0.3 }], Cu: ["fern", [0.93, 0.44, 0.27], 0.25, { thick: 0.15, stems: 5, age: 0.14, stain: [0.16, 0.06, 0.04] }],
    Zn: ["chunk", [0.664, 0.69, 0.72], 0.3, { relief: 0.25, cuts: 16 }], Ga: ["nugget", [0.76, 0.78, 0.82], 0.1, { relief: 0.05, amp: 0.3 }], Ge: ["chunk", [0.5, 0.49, 0.46], 0.14, { cuts: 18, relief: 0.12, wear: 0.012, bits: 4 }],
    As: ["chunk", [0.3, 0.3, 0.31], 0.42, { relief: 0.7, layers: 3, age: 0.3, stain: OXIDE, jar: 1 }], Se: ["selenium", [0.17, 0.17, 0.185], 0.2, { metal: 0.85, relief: 0.15 }],
    Rb: ["melted", [0.84, 0.8, 0.74], 0.14, { jar: 1 }], Sr: ["chunk", [0.72, 0.68, 0.58], 0.46, { age: 0.5, stain: [0.26, 0.22, 0.12], relief: 0.5, jar: 1 }],
    Y: ["fern", [0.7, 0.68, 0.64], 0.27, { thick: 0.12 }], Zr: ["cubic", [0.62, 0.59, 0.55], 0.3, { n: 26 }], Nb: ["cubic", [0.62, 0.59, 0.56], 0.2, { n: 18 }], Mo: ["cubic", [0.55, 0.54, 0.53], 0.22, { n: 20 }],
    Tc: ["foil", [0.55, 0.55, 0.55], 0.28, { two: 1, relief: 0.03, jar: 1 }], Ru: ["melt", [0.65, 0.64, 0.63], 0.17, {}], Rh: ["melt", [0.76, 0.71, 0.68], 0.12, {}], Pd: ["melt", [0.73, 0.7, 0.66], 0.18, {}],
    Ag: ["fern", [0.972, 0.96, 0.915], 0.16, { thick: 0.085, stems: 8 }], Cd: ["bar", [0.78, 0.8, 0.83], 0.3, { relief: 0.2, bits: 3 }], In: ["bar", [0.86, 0.85, 0.84], 0.17, { relief: 0.12, bits: 2 }], Sn: ["spheres", [0.82, 0.8, 0.76], 0.16, { relief: 0.1 }],
    Sb: ["plates", [0.68, 0.68, 0.69], 0.17, { n: 26 }], Te: ["needles", [0.62, 0.61, 0.6], 0.2, { n: 24 }],
    I: ["plates", [0.055, 0.045, 0.068], 0.2, { metal: 0.85, n: 34, jar: 1, relief: 0.08, gas: [0.3, 0.05, 0.42, 0.2], liquid: [0.07, 0.01, 0.06], moltenMetal: 0.4 }],
    Cs: ["melted", [0.87, 0.74, 0.44], 0.13, { jar: 1 }], Ba: ["chunk", [0.66, 0.65, 0.6], 0.45, { age: 0.6, stain: DULL, relief: 0.5, jar: 1 }],
    La: ["chunk", [0.66, 0.65, 0.62], 0.42, { age: 0.45, stain: [0.15, 0.15, 0.14], relief: 0.45, jar: 1 }], Ce: ["chunk", [0.5, 0.49, 0.46], 0.45, { age: 0.6, stain: [0.13, 0.12, 0.09], relief: 0.55 }],
    Pr: ["chunk", [0.6, 0.6, 0.54], 0.42, { age: 0.5, stain: [0.1, 0.15, 0.06], relief: 0.5 }], Nd: ["chunk", [0.6, 0.59, 0.57], 0.42, { age: 0.5, stain: [0.12, 0.1, 0.12], relief: 0.5 }],
    Pm: ["speck", [0.6, 0.6, 0.6], 0.4, { glow: [0.15, 0.8, 0.45], jar: 1 }], Sm: ["fern", [0.66, 0.65, 0.61], 0.3, { thick: 0.13 }], Eu: ["chunk", [0.72, 0.67, 0.5], 0.44, { age: 0.5, stain: [0.24, 0.2, 0.08], relief: 0.5, jar: 1 }],
    Gd: ["chunk", [0.66, 0.65, 0.63], 0.3, { relief: 0.4, cuts: 10 }], Tb: ["cut", [0.66, 0.66, 0.65], 0.33, { relief: 0.25 }], Dy: ["fern", [0.7, 0.69, 0.67], 0.22, { thick: 0.12, stems: 7 }], Ho: ["fern", [0.7, 0.69, 0.65], 0.24, { thick: 0.15, stems: 5 }],
    Er: ["fern", [0.7, 0.69, 0.68], 0.22, { thick: 0.11, stems: 9 }], Tm: ["fern", [0.69, 0.69, 0.68], 0.22, { thick: 0.09, stems: 8 }], Yb: ["cut", [0.74, 0.72, 0.65], 0.27, { relief: 0.25 }], Lu: ["fern", [0.7, 0.7, 0.69], 0.21, { thick: 0.14, stems: 6 }],
    Hf: ["cubic", [0.57, 0.55, 0.53], 0.2, { n: 22 }], Ta: ["cubic", [0.5, 0.49, 0.5], 0.22, { n: 16 }], W: ["cubic", [0.504, 0.498, 0.478], 0.24, { n: 30 }], Re: ["melt", [0.55, 0.54, 0.52], 0.22, {}],
    Os: ["cubic", [0.44, 0.53, 0.72], 0.13, { n: 28 }], Ir: ["melt", [0.69, 0.69, 0.67], 0.13, {}], Pt: ["nugget", [0.673, 0.637, 0.585], 0.24, { relief: 0.2 }], Au: ["nugget", [1.0, 0.62, 0.17], 0.22, { relief: 0.2, bits: 5 }],
    Hg: ["drops", [0.78, 0.78, 0.77], 0.02, { relief: 0 }], Tl: ["bar", [0.6, 0.59, 0.57], 0.4, { age: 0.5, stain: [0.17, 0.17, 0.19], relief: 0.25, jar: 1 }], Pb: ["chunk", [0.36, 0.37, 0.4], 0.5, { age: 0.6, stain: [0.1, 0.105, 0.12], relief: 0.3, lumps: 0.09 }],
    Bi: ["stairs", [1, 1, 1], 0.24, { vertex: 1, relief: 0.03, liquid: [0.75, 0.68, 0.66] }], Po: ["foil", [0.7, 0.69, 0.66], 0.25, { two: 1, relief: 0.03, jar: 1, decay: 1 }], Ra: ["speck", [0.75, 0.74, 0.7], 0.4, { glow: [0.12, 0.4, 0.95], jar: 1 }],
    Ac: ["speck", [0.75, 0.75, 0.72], 0.4, { glow: [0.15, 0.55, 1], jar: 1 }], Th: ["cut", [0.55, 0.54, 0.52], 0.34, { age: 0.35, stain: OXIDE, relief: 0.25 }], Pa: ["foil", [0.62, 0.62, 0.62], 0.22, { two: 1, relief: 0.03, jar: 1 }],
    U: ["cut", [0.42, 0.41, 0.4], 0.42, { age: 0.85, stain: [0.045, 0.04, 0.036], relief: 0.3 }], Np: ["cut", [0.55, 0.54, 0.53], 0.34, { age: 0.3, stain: [0.2, 0.19, 0.18], relief: 0.2, jar: 1 }], Pu: ["cut", [0.56, 0.54, 0.5], 0.36, { age: 0.55, stain: [0.16, 0.14, 0.09], relief: 0.3, jar: 1 }],
    Am: ["foil", [0.7, 0.7, 0.68], 0.25, { two: 1, relief: 0.03, jar: 1 }], Cm: ["speck", [0.7, 0.7, 0.7], 0.35, { glow: [0.6, 0.15, 0.95], jar: 1 }], Bk: ["speck", [0.7, 0.7, 0.68], 0.35, { jar: 1 }], Cf: ["speck", [0.72, 0.71, 0.68], 0.35, { jar: 1 }], Es: ["speck", [0.72, 0.72, 0.72], 0.35, { glow: [0.15, 0.45, 1], jar: 1 }]
  };
  // Colour of the light when electricity runs through the gas, and the tint of the cold liquid and solid.
  var GAS = {
    H: { glow: [1, 0.22, 0.55] }, He: { glow: [1, 0.55, 0.32] }, N: { glow: [0.72, 0.3, 1] }, O: { glow: [0.66, 0.62, 1], cold: [0.45, 0.66, 0.95] }, Ne: { glow: [1, 0.16, 0.04] }, Ar: { glow: [0.55, 0.32, 1] }, Kr: { glow: [0.78, 0.76, 1] }, Xe: { glow: [0.28, 0.42, 1] },
    F: { tint: [0.8, 0.76, 0.3, 0.2], cold: [0.85, 0.8, 0.25] }, Cl: { tint: [0.5, 0.6, 0.08, 0.42], cold: [0.65, 0.72, 0.1] }, Rn: { decay: 1 }
  };
  // Colour of a flame that contains the element.
  var FLAME = { Li: [1, 0.05, 0.12], Na: [1, 0.55, 0.02], K: [0.68, 0.38, 1], Ca: [1, 0.24, 0.05], Cu: [0.05, 0.85, 0.5], Rb: [0.85, 0.12, 0.42], Sr: [1, 0.03, 0.03], Cs: [0.38, 0.3, 1], Ba: [0.5, 0.9, 0.2], B: [0.15, 1, 0.2], In: [0.18, 0.22, 1], Tl: [0.08, 1, 0.25] };
  var FLAMENAME = { Li: "deep red", Na: "yellow", K: "lilac", Ca: "orange-red", Cu: "blue-green", Rb: "red-violet", Sr: "red", Cs: "blue-violet", Ba: "pale green", B: "bright green", In: "blue", Tl: "green" };
  var TINY = "Pm Po Ra Ac Pa Cm Bk Cf Es Am".split(" ");

  var SHAPES = {
    chunk: function (n, o) { return chunk(n, o); }, nugget: function (n, o) { return nugget(n, o); }, melt: function (n) { return nugget(n, { amp: 0.16, stretch: [1.25, 0.62, 1.1] }); },
    graphite: function (n) { return chunk(n, { cuts: 16, stretch: [1.2, 0.7, 1] }); },
    bar: function (n) { return bar(n, 2, 0.6, 0.95); }, rods: function (n) { return rods(n, 5, 1.7, 0.23); }, sticks: function (n) { return rods(n, 5, 1.6, 0.2); },
    cut: function (n) { var g = slab(1.25, 0.8, 0.95, 0.05), p = g.attributes.position; for (var i = 0; i < p.count; i++) p.setY(i, p.getY(i) + 0.05 * noise(p.getX(i) * 3 + n, 0, p.getZ(i) * 3)); return merge([[g, place(0, 0.4, 0)], [slab(0.7, 0.18, 0.85, 0.04), place(1.02, 0.09, 0.2, spin(0, 0.4, 0))]]); },
    ribbon: function () { return ribbon(5, 0.9); },
    foil: function (n) { var g = new THREE.PlaneGeometry(1, 0.8, 40, 32), p = g.attributes.position; g.rotateX(-Math.PI / 2); for (var i = 0; i < p.count; i++) { var x = p.getX(i), z = p.getZ(i); p.setY(i, 0.12 + 0.16 * noise(x * 3 + n, 0, z * 3) + 0.22 * x * x); } g.computeVertexNormals(); return g; },
    speck: function (n) { return chunk(n, { cuts: 12, stretch: [1, 0.8, 0.9] }); },
    cubic: function (n, o) { return cluster(n, (o.n || 22) * 2, "cubic", { size: 0.5, spread: 0.9, pile: 0.75, lift: 0.7, even: 1, lean: 0.9 }); },
    sulfur: function (n) { return cluster(n, 26, "bipyramid", { size: 0.72, spread: 1.05, lift: 0.7, lean: 0.75, even: 1 }); },
    plates: function (n, o) { return cluster(n, o.n, "plate", { size: 0.95, spread: 0.95, pile: 0.7, lift: 0.3, free: 1 }); },
    needles: function (n, o) { return cluster(n, o.n, "needle", { size: 0.55, spread: 0.6, lift: 1.1, lean: 1 }); },
    fern: function (n, o) { return fern(n, { thick: o.thick || 0.12, stems: o.stems || 6 }); },
    stairs: function (n) { return stairs(n); },
    spheres: function (n) { var r = random(n), l = [], i; for (i = 0; i < 15; i++) { var a = i * 2.4, d = Math.sqrt(i / 11) * 0.8, s = 0.2 + r() * 0.12; if (i > 10) { d = 0.35 * r(); } l.push([nugget(n + i, { amp: 0.1, stretch: [1, 0.92, 1], detail: 48 }), place(Math.cos(a) * d, i > 10 ? 0.62 : s * 0.9, Math.sin(a) * d, spin(r() * 6, r() * 6, 0), s * 1.15)]); } return merge(l); },
    selenium: function (n) { return chunk(n, { cuts: 9, stretch: [1.2, 0.7, 1], wear: 0.05 }); },
    melted: function () { return new THREE.CylinderGeometry(0.8, 0.8, 0.8, 64); },
    drops: function () { var g = new THREE.SphereGeometry(1, 64, 40); g.scale(1, 0.36, 1); return g; }
  };
  function seedOf(e) { return e.s === "Pb" ? 31 : e.n * 1.37 + 2; }
  function piece(e, size) {
    var L = LOOK[e.s], g, o;
    if (L) {
      o = Object.assign({ c: L[1], rough: L[2] }, L[3]);
      g = settle(SHAPES[L[0]](seedOf(e), o), size);
    } else {
      var G = GAS[e.s] || {}, c = G.cold || [0.82, 0.86, 0.9];
      if (e.s === "Br") c = [0.2, 0.02, 0.005];
      o = { c: c, metal: 0, rough: 0.35, relief: 0.4, liquid: e.s === "Br" ? [0.1, 0.008, 0.002] : c.map(function (x) { return x * 0.8; }) };
      g = settle(chunk(seedOf(e), { cuts: 11, lumps: 0.12 }), size);
    }
    o.grain = (o.grain || 7) * 2 / size;
    var m = surface(o), b = body(g, m), box = g.boundingBox || (g.computeBoundingBox(), g.boundingBox);
    m.uniformsOf.middle.value.set(0, (box.max.y) * 0.4, 0);
    b.options = o;
    return b;
  }
  function phase(e, T) {
    if (e.mp === undefined && e.bp === undefined && !e.sub) return "unknown";
    if (T >= (e.bp || e.sub || 1e9)) return "gas";
    if (e.s === "He") return "liquid"; // stays liquid at normal pressure, even at absolute zero
    return T >= (e.mp || 1e9) ? "liquid" : "solid";
  }
  // Colour and strength of the light a hot body gives off.
  function glowOf(T) {
    if (T < 780) return [0, 0, 0];
    var P = [611e-9, 549e-9, 464e-9].map(function (l) { return Math.pow(l, -5) / (Math.exp(0.0143878 / (l * T)) - 1); }), m = Math.max(P[0], P[1], P[2]);
    var s = Math.min(3.2, Math.pow((T - 740) / 900, 1.7)); // what a camera with a fixed setting would roughly show
    return P.map(function (x) { return x / m * s; });
  }

  // ---------- the sample as you would find it in a collection ----------
  function sample(e) {
    var root = new THREE.Group(), ticks = [], out = { group: root, element: e, power: false, tiny: TINY.indexOf(e.s) >= 0, height: 1.2 }, G = GAS[e.s], L = LOOK[e.s], R = random(e.n + 5);
    function add(o) { root.add(o); return o; }
    function light(c, y, power, reach) { var l = new THREE.PointLight(new THREE.Color(c[0], c[1], c[2]), power, reach || 6, 2); l.position.set(0, y, 0.2); root.add(l); return l; }
    function decays(y, spread, c) { // tiny flashes: atoms breaking apart
      var pool = []; for (var i = 0; i < 6; i++) { var h = add(halo(c || [0.6, 0.85, 1], 0.22, 0)); h.wait = R() * 2; pool.push(h); }
      ticks.push(function (dt) { pool.forEach(function (h) { h.wait -= dt; if (h.wait < 0) { h.wait = 0.5 + R() * 2.2; h.position.set((R() - 0.5) * spread, y + (R() - 0.5) * spread, (R() - 0.5) * spread); h.material.opacity = STEADY ? 0.4 : 1; } h.material.opacity *= Math.exp(-dt * (STEADY ? 0.4 : 5)); }); });
    }
    if (G && G.glow) { // a glass tube with an electrode at each end
      var len = 1.55, half = [[0, -len], [0.1, -len], [0.33, -len + 0.08], [0.4, -len + 0.25], [0.4, -len + 0.55], [0.3, -len + 0.72], [0.17, -len + 0.84], [0.13, -len + 0.98]], prof = curve(half.concat(half.slice().reverse().map(function (p) { return [p[0], -p[1]]; })), 120);
      var tubeG = new THREE.Group(); tubeG.rotation.z = Math.PI / 2; tubeG.position.y = 1.15; add(tubeG);
      tubeG.add(sheet(lathe(prof, 64), glass([0.75, 0.85, 0.95], 0.03, 0.4), 11));
      var core = vapour(G.glow.map(function (x) { return Math.min(1, x * 0.75 + 0.3); }), 1, 0.9), bloom = vapour(G.glow, 0.9, 2.2);
      core.blending = THREE.NormalBlending;
      var inner = prof.map(function (p) { return [p[0] * (p[0] < 0.2 ? 0.72 : 0.86), p[1] * 0.97]; }), wide = prof.map(function (p) { return [p[0] * 1.35 + (Math.abs(p[1]) < len ? 0.05 : 0), p[1] * 1.04]; });
      var a = sheet(lathe(inner, 48), core, 9), b = sheet(lathe(wide, 48), bloom, 12); tubeG.add(a, b);
      var steel = plain([0.6, 0.6, 0.62], 0.25, 1), brass = plain([0.75, 0.55, 0.25], 0.3, 1), dark = plain(0x17181c, 0.5, 0);
      [-1, 1].forEach(function (s) {
        var c = body(new THREE.CylinderGeometry(0.2, 0.2, 0.3, 32, 1, true), plain([0.6, 0.6, 0.62], 0.3, 1, { side: THREE.DoubleSide })); c.position.y = s * (len - 0.42); tubeG.add(c);
        var cap = body(new THREE.CylinderGeometry(0.15, 0.15, 0.22, 32), brass); cap.position.y = s * (len + 0.06); tubeG.add(cap);
        var post = body(new THREE.CylinderGeometry(0.055, 0.055, 1.0, 24), steel); post.position.set(s * (len + 0.06), 0.55, 0); add(post);
        var foot = body(lathe([[0, 0], [0.28, 0], [0.28, 0.07], [0.24, 0.1], [0, 0.1]], 48), dark); foot.position.set(s * (len + 0.06), 0, 0); add(foot);
        var h = halo(G.glow, 1.7, 0.4); h.position.set(s * (len - 0.4), 1.15, 0); add(h); (out.halos = out.halos || []).push(h);
      });
      var mid = halo(G.glow, 1.6, 0.35); mid.scale.set(4.2, 0.95, 1); mid.position.y = 1.15; add(mid); out.halos.push(mid);
      var lamp = light(G.glow, 1.15, 1.6, 5);
      out.canPower = true; out.power = true; out.wide = true; out.height = 1.4;
      var level = 1;
      ticks.push(function (dt, t) {
        level += ((out.power ? 1 : 0) - level) * Math.min(1, dt * 7);
        var f = level * (STEADY ? 1 : 0.94 + 0.06 * Math.sin(t * 37) * Math.sin(t * 13));
        core.uniforms.amount.value = f; bloom.uniforms.amount.value = 0.55 * f; lamp.intensity = 1.6 * f; out.halos.forEach(function (h) { h.material.opacity = 0.4 * f; });
      });
    } else if (G || e.s === "Br") { // a gas or a liquid sealed in glass
      add(sheet(bottle(0.82, 2.4), glass(), 11)); out.height = 2.5; out.tall = true;
      var tint = G ? G.tint : [0.42, 0.09, 0.012, 0.5];
      if (tint) { var inside = bottle(0.78, 2.32), v = vapour(tint, tint[3], 0.8); add(sheet(inside, v, 6)); }
      if (e.s === "Br") { var pool = body(fill(0.775, 0.06, 0.75), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(0.028, 0.0015, 0.0005), roughness: 0.05, clearcoat: 1 })); add(pool); }
      if (G && G.decay) decays(1.2, 1.1);
    } else if (!L) { // never seen: a trap that holds single atoms
      out.never = true; out.height = 1.8;
      var gold = plain([0.85, 0.65, 0.3], 0.22, 1), grey = plain([0.55, 0.56, 0.58], 0.28, 1);
      [[0.95, 0.35], [1.15, 0.0], [0.95, -0.35]].forEach(function (q, i) { var ring = body(new THREE.TorusGeometry(q[0], i === 1 ? 0.075 : 0.05, 24, 96), i === 1 ? gold : grey); ring.rotation.x = Math.PI / 2; ring.position.y = 1.15 + q[1] * 1.6; add(ring); });
      for (var k = 0; k < 4; k++) { var a4 = k * Math.PI / 2 + 0.78, p4 = body(new THREE.CylinderGeometry(0.045, 0.045, 1.9, 24), grey); p4.position.set(Math.cos(a4) * 1.32, 0.95, Math.sin(a4) * 1.32); add(p4); [[0.95, 1.71], [1.15, 1.15], [0.95, 0.59]].forEach(function (q) { add(Kit.rod(V(Math.cos(a4) * q[0], q[1], Math.sin(a4) * q[0]), V(Math.cos(a4) * 1.32, q[1], Math.sin(a4) * 1.32), 0.025, grey)); }); }
      var tone = e.s === "Fr" ? [1, 0.35, 0.25] : [0.55, 0.8, 1], count = e.s === "Fr" ? 60 : 1, atoms = [];
      for (k = 0; k < count; k++) { var h2 = halo(tone, count > 1 ? 0.16 : 0.5, 1), o2 = direction(R).multiplyScalar(count > 1 ? 0.3 * Math.pow(R(), 0.6) : 0); h2.home = o2.add(V(0, 1.15, 0)); h2.position.copy(h2.home); add(h2); atoms.push(h2); }
      var flash = add(halo([1, 0.95, 0.8], 1.6, 0)), shot = add(halo([1, 0.8, 0.4], 0.22, 0)), clock = 0, way = V(0, 1, 0);
      ticks.push(function (dt, t) {
        if (STEADY) return;
        clock += dt;
        if (count === 1) { // hold the atom, let it break apart, wait for the next one
          var c = clock % 5, live = c < 3.4; atoms[0].material.opacity = live ? Math.min(1, c * 3) * (0.85 + 0.15 * Math.sin(t * 30)) : 0;
          atoms[0].position.set(Math.sin(t * 3.1) * 0.05, 1.15 + Math.sin(t * 4.3) * 0.05, Math.cos(t * 2.7) * 0.05);
          if (c < 0.05) way = direction(R);
          flash.position.set(0, 1.15, 0); flash.material.opacity = live ? 0 : Math.exp(-(c - 3.4) * 7);
          shot.material.opacity = live ? 0 : Math.max(0, 1 - (c - 3.4) * 1.4); shot.position.copy(way).multiplyScalar((c - 3.4) * 4).add(V(0, 1.15, 0));
        } else atoms.forEach(function (h, i) { h.position.set(h.home.x + Math.sin(t * 5 + i) * 0.02, h.home.y + Math.cos(t * 6 + i * 2) * 0.02, h.home.z + Math.sin(t * 7 + i * 3) * 0.02); });
      });
      light(tone, 1.15, 0.7, 3);
    } else {
      var o = L[3], jar = o.jar, small = L[0] === "speck", size = jar ? (small ? 0.42 : L[0] === "melted" ? 1.5 : 1.22) : L[0] === "drops" ? 1.15 : 2.1, main = piece(e, size), extra;
      add(main);
      var box = main.geometry.boundingBox; out.height = box.max.y;
      if (jar) {
        add(sheet(bottle(0.82, 2.4), glass(), 11)); out.height = 2.5; out.tall = true; main.position.y = 0.07;
        if (L[0] === "melted") { main.geometry.dispose(); main.geometry = fill(0.785, 0.0, 0.85); }
        if (small || L[0] === "foil") { var dish = body(lathe([[0, 0.07], [0.5, 0.07], [0.56, 0.12], [0.58, 0.12], [0.52, 0.03], [0, 0.03]], 64), plain([0.8, 0.8, 0.78], 0.35, 0.1)); dish.position.y = 0.04; add(dish); main.position.y = 0.11; }
        if (o.gas) add(sheet(bottle(0.78, 2.32), vapour(o.gas, o.gas[3], 0.8), 6));
      }
      if (o.inner) main.material.uniformsOf.heat.value.setRGB(o.inner[0], o.inner[1], o.inner[2]);
      if (o.glow) { main.material.uniformsOf.heat.value.setRGB(o.glow[0] * 0.9, o.glow[1] * 0.9, o.glow[2] * 0.9); var hg = add(halo(o.glow, 1.7, 0.75)); hg.position.y = 0.3; var gl = light(o.glow, 0.5, 1.2, 3); ticks.push(function (dt, t) { if (!STEADY) { var q = 0.9 + 0.1 * Math.sin(t * 2.3); hg.material.opacity = 0.75 * q; gl.intensity = 1.2 * q; } }); }
      if (o.decay || (e.n >= 84 && jar)) decays(0.5, 0.8);
      if (o.bits) for (k = 0; k < o.bits; k++) { var bit = body(settle(L[0] === "bar" ? bar(0, 2, 0.6, 0.95) : L[0] === "nugget" ? nugget(seedOf(e) + k + 1, { detail: 56 }) : chunk(seedOf(e) + k + 1, Object.assign({}, o, { detail: 56 })), L[0] === "bar" ? 1.1 : 0.26 + R() * 0.22), main.material), an = L[0] === "bar" ? 0.4 + k * 2.2 : 0.35 + k * 2.4 + R() * 0.5; bit.position.set(Math.cos(an) * 1.42, 0, Math.sin(an) * 1.42); bit.rotation.y = R() * 6; add(bit); }
      if (e.s === "C") {
        main.position.x = -0.55; main.scale.setScalar(0.85);
        var gem = polyhedron(faces(signs(1, 1, 1, 0.56).concat(signs(1, 0, 0, 0.93), signs(0, 1, 0, 0.93), signs(0, 0, 1, 0.93)))), dm = glass([0.85, 0.93, 1], 0.1, 0.35);
        dm.flatShading = true; dm.envMapIntensity = 1.6; dm.reflectivity = 1;
        extra = sheet(settle(gem, 1), dm, 10); extra.rotation.set(0, 0.5, 0); extra.position.set(1.15, 0, 0.45); add(extra);
        var core2 = sheet(gem.clone().scale(0.62, 0.62, 0.62).translate(0, 0.19, 0), glass([1, 1, 1], 0.08, 0.5), 9); core2.rotation.y = 1.1; core2.position.copy(extra.position); add(core2);
      }
      if (e.s === "P") {
        root.remove(main); main.scale.setScalar(0.62); main.position.set(-0.72, 0.07, 0); add(main);
        var g1 = sheet(bottle(0.82, 2.1), glass(), 11); g1.position.x = -0.72; add(g1);
        var water = sheet(fill(0.78, 0.06, 1.15), glass([0.5, 0.75, 0.85], 0.12, 0.2), 7); water.position.x = -0.72; add(water);
        extra = body(settle(heap(3), 1.35), surface({ c: [0.15, 0.007, 0.005], metal: 0, rough: 1, grain: 34, relief: 1.1 })); extra.position.set(0.98, 0, 0.35); add(extra); out.height = 2.3;
      }
      if (e.s === "Se") { main.scale.setScalar(0.72); main.position.x = -0.6; extra = body(settle(heap(8), 1.15), surface({ c: [0.24, 0.014, 0.008], metal: 0, rough: 1, grain: 34, relief: 1.1 })); extra.position.set(1.05, 0, 0.4); add(extra); }
      if (L[0] === "ribbon") { main.rotation.y = 0.5; }
      if (e.s === "Hg") {
        var drops = [[0.0, 0, 1.15]]; for (k = 0; k < 9; k++) { var ad = k * 2.4 + 0.5, dd = 0.95 + R() * 0.5; drops.push([Math.cos(ad) * dd, Math.sin(ad) * dd, 0.16 + R() * 0.26]); }
        main.position.set(-0.1, 0, 0);
        var beads = drops.slice(1).map(function (q) { var g3 = new THREE.SphereGeometry(0.5, 40, 28), flat = 0.92 - q[2] * 0.75; g3.scale(q[2], q[2] * flat, q[2]); g3.translate(0, q[2] * flat * 0.5, 0); var m3 = body(g3, main.material); m3.position.set(q[0], 0, q[1]); m3.home = m3.position.clone(); add(m3); return m3; });
        ticks.push(function (dt, t) { if (STEADY) return; main.scale.set(1 + 0.012 * Math.sin(t * 2.1), 1 - 0.02 * Math.sin(t * 2.1), 1 + 0.012 * Math.cos(t * 1.7)); beads.forEach(function (b2, i) { b2.position.x = b2.home.x + 0.02 * Math.sin(t * 0.9 + i); b2.position.z = b2.home.z + 0.02 * Math.cos(t * 0.8 + i * 2); }); });
      }
    }
    if (FLAME[e.s]) { // a gas burner with a little of the element in the flame
      out.canFlame = FLAMENAME[e.s];
      var burner = new THREE.Group(), st = plain([0.62, 0.55, 0.38], 0.28, 1), ds = plain(0x1b1d22, 0.45, 0.1);
      burner.add(body(lathe([[0, 0], [0.42, 0], [0.42, 0.08], [0.3, 0.16], [0.12, 0.2], [0, 0.2]], 48), ds));
      var pipe = body(lathe([[0.085, 0.18], [0.12, 0.18], [0.12, 1.0], [0.135, 1.0], [0.135, 1.08], [0.085, 1.08]], 40), st); burner.add(pipe);
      var fl = flame(FLAME[e.s], 1.5, 0.34, [0.1, 0.3, 1]); fl.position.y = 1.08; burner.add(fl);
      var fh = halo(FLAME[e.s], 2.4, 0.5); fh.position.y = 1.65; burner.add(fh);
      var pl = new THREE.PointLight(new THREE.Color().fromArray(FLAME[e.s]), 0, 6, 2); pl.position.y = 1.7; burner.add(pl);
      burner.position.set(1.6, 0, -0.35); burner.visible = false; root.add(burner);
      out.setFlame = function (on) { burner.visible = on; pl.intensity = on ? 1.8 : 0; };
      ticks.push(function (dt, t) { if (burner.visible && !STEADY) { fl.tick(t); pl.intensity = 1.7 + 0.25 * Math.sin(t * 17) * Math.sin(t * 7); fh.material.opacity = 0.45 + 0.05 * Math.sin(t * 15); } });
    }
    out.update = function (dt, t) { for (var i = 0; i < ticks.length; i++) ticks[i](dt, t); };
    return out;
  }

  // ---------- the bare substance in a dish, to be heated or cooled ----------
  function melter(e) {
    var root = new THREE.Group(), out = { group: root, element: e, T: 293, phase: phase(e, 293) };
    var dish = body(lathe([[0, 0], [1.25, 0], [1.42, 0.1], [1.5, 0.3], [1.44, 0.31], [1.35, 0.14], [1.2, 0.06], [0, 0.06]], 96), plain([0.75, 0.74, 0.7], 0.55, 0)); root.add(dish);
    if (out.phase === "unknown") return Object.assign(out, { set: function () {}, update: function () {} });
    var main = piece(e, 1.7), U = main.material.uniformsOf, melt = -1, there = -1;
    main.position.y = 0.06; root.add(main);
    var ball = new THREE.SphereGeometry(1, 96, 56), wet = body(ball, surface(Object.assign({}, main.options, { vertex: 0, two: 0, flat: 0 }))), W = wet.material.uniformsOf;
    W.sag.value = W.melt.value = 1; W.middle.value.set(0, 0, 0); W.heat = U.heat; wet.position.y = 0.06; root.add(wet); // the pool that the solid sinks into
    var G = GAS[e.s] || {}, fog = G.tint || (e.s === "Br" ? [0.5, 0.13, 0.02, 1] : e.s === "I" ? [0.35, 0.05, 0.5, 1] : G.cold || [0.75, 0.8, 0.88]);
    var puffs = []; for (var i = 0; i < 26; i++) { var p = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo([1, 1, 1], 1).material.map, color: new THREE.Color(fog[0], fog[1], fog[2]), transparent: true, opacity: 0, depthWrite: false, toneMapped: false })); p.k = i / 26; p.a = i * 2.4; p.renderOrder = 8; root.add(p); puffs.push(p); }
    var hot = halo([1, 0.4, 0.1], 4, 0), lamp = new THREE.PointLight(0xffffff, 0, 7, 2); hot.position.y = 0.5; lamp.position.y = 0.9; root.add(hot, lamp);
    out.set = function (T, now) { out.T = T; out.phase = phase(e, T); if (now) { melt = out.phase === "solid" ? 0 : 1; there = out.phase === "gas" ? 0 : 1; } };
    out.set(293, true);
    out.update = function (dt, t) {
      var ph = out.phase, k = Math.min(1, dt * 2.6);
      melt += ((ph === "solid" ? 0 : 1) - melt) * k;
      if (e.sub) melt = 0; // carbon and arsenic skip the liquid
      there += ((ph === "gas" ? 0 : 1) - there) * k * 0.8;
      var size = Math.max(0.03, Math.sqrt(there)), pool = Math.min(1, melt * 1.25);
      U.melt.value = melt < 0.004 ? 0 : melt; W.pool.value.set(1.05, 0.34, STEADY ? 0 : t);
      main.visible = there > 0.03 && melt < 0.97; main.scale.set(size * (1 + 0.12 * melt), size * Math.max(0.02, 1 - melt), size * (1 + 0.12 * melt));
      wet.visible = there > 0.03 && melt > 0.02; wet.scale.set(size * (0.35 + 0.65 * pool), size * pool, size * (0.35 + 0.65 * pool));
      var g = glowOf(out.T); U.heat.value.setRGB(g[0], g[1], g[2]);
      var s = Math.max(g[0], g[1], g[2]) * there;
      hot.material.color.setRGB(Math.min(1, g[0]), Math.min(1, g[1]), Math.min(1, g[2])); hot.material.opacity = Math.min(0.75, s * 0.3); hot.scale.setScalar(3 + Math.min(3, s)); lamp.color.copy(hot.material.color); lamp.intensity = Math.min(3, s * 1.2);
      var steam = ph === "gas" ? 0.16 + 0.3 * there : ph === "liquid" && e.bp ? 0.12 * Math.max(0, (out.T / e.bp - 0.75) * 4) : 0;
      puffs.forEach(function (p) { p.k = (p.k + dt * (STEADY ? 0 : 0.22)) % 1; var r = 0.35 + p.k * 0.9; p.position.set(Math.cos(p.a + t * 0.2) * r, 0.2 + p.k * 2.6, Math.sin(p.a + t * 0.2) * r); p.scale.setScalar(0.7 + p.k * 1.7); p.material.opacity += (steam * Math.sin(Math.PI * p.k) * (fog[3] ? 1.6 : 1) - p.material.opacity) * Math.min(1, dt * 4); });
    };
    return out;
  }

  // ---------- the atoms inside, as if seen through an enormous magnifier ----------
  var SETS = { pair: [[-0.5, 0, 0], [0.5, 0, 0]], P4: [[0.6, 0.6, 0.6], [0.6, -0.6, -0.6], [-0.6, 0.6, -0.6], [-0.6, -0.6, 0.6]], S8: [0, 1, 2, 3, 4, 5, 6, 7].map(function (i) { var a = i * Math.PI / 4; return [Math.cos(a) * 1.15, i % 2 ? 0.25 : -0.25, Math.sin(a) * 1.15]; }) };
  // Positions of the units in the solid, with 1 as the distance between touching neighbours.
  function lattice(kind, R) {
    var out = [], n = Math.ceil(R) + 2, x, y, z, i;
    function put(a, b, c) { if (a * a + b * b + c * c < R * R) out.push(V(a, b, c)); }
    if (kind === "bcc") for (x = -n; x <= n; x++) for (y = -n; y <= n; y++) for (z = -n; z <= n; z++) { var a = 1.1547; put(x * a, y * a, z * a); put((x + 0.5) * a, (y + 0.5) * a, (z + 0.5) * a); }
    else if (kind === "sc") for (x = -n; x <= n; x++) for (y = -n; y <= n; y++) for (z = -n; z <= n; z++) put(x, y, z);
    else if (kind === "dia") { var d = 2.3094, B = [[0, 0, 0], [0.5, 0.5, 0], [0.5, 0, 0.5], [0, 0.5, 0.5]]; for (x = -n; x <= n; x++) for (y = -n; y <= n; y++) for (z = -n; z <= n; z++) B.forEach(function (b) { put((x + b[0]) * d, (y + b[1]) * d, (z + b[2]) * d); put((x + b[0] + 0.25) * d, (y + b[1] + 0.25) * d, (z + b[2] + 0.25) * d); }); }
    else if (kind === "graphite" || kind === "layer") for (y = -n; y <= n; y++) for (x = -n; x <= n; x++) for (z = -n; z <= n; z++) { var h = kind === "graphite" ? 2.36 : 1.55, pk = kind === "graphite" ? 0 : 0.24, sx = (y & 1) * (kind === "graphite" ? 1 : 0.5), px = 1.5 * x + sx, pz = Math.sqrt(3) * (z + (x & 1) / 2); put(px, y * h + pk, pz); put(px + 1, y * h - pk, pz); }
    else if (kind === "chain") for (x = -n; x <= n; x++) for (z = -n; z <= n; z++) for (i = -3 * n; i <= 3 * n; i++) { var cx = (x + (z & 1) / 2) * 1.85, cz = z * 1.6, t = i * 2.0944; put(cx + Math.cos(t) * 0.42, i * 0.7, cz + Math.sin(t) * 0.42); }
    else { // stacked layers of touching balls: A, B and C are the three ways a layer can sit
      var seq = kind === "other" ? "ABC" : kind, st = 0.81650;
      for (y = -n - 2; y <= n + 2; y++) { var L = "ABC".indexOf(seq[((y % seq.length) + seq.length) % seq.length]); for (x = -n - 2; x <= n + 2; x++) for (z = -n - 2; z <= n + 2; z++) put(x + (((z % 2) + 2) % 2) / 2 + (L ? 0.5 : 0), y * st, z * 0.866025 + (L === 1 ? 0.288675 : L === 2 ? -0.288675 : 0)); }
    }
    return out;
  }
  var KIND = { bcc: "Atoms sit at the corners of cubes, with one more in each middle.", sc: "Atoms sit at the corners of cubes.", dia: "Every atom holds four neighbours.", graphite: "Flat sheets of atoms that slide over each other.", layer: "Crinkled layers of atoms.", chain: "Long spiral chains of atoms.", pair: "Atoms travel in pairs.", S8: "Atoms form rings of eight.", P4: "Atoms form little pyramids of four.", other: "The real pattern is more complicated than shown.", AB: "Layers of atoms, packed as close as oranges in a shop.", ABC: "Layers of atoms, packed as close as oranges in a shop." };
  function atoms(e, colour) {
    var set = SETS[e.pack], R = 1.5, unit = set ? (e.pack === "S8" ? 0.98 : e.pack === "P4" ? 0.72 : 0.56) : { graphite: 0.29, dia: 0.34, chain: 0.33, layer: 0.33 }[e.pack] || 0.44, sites = lattice(set ? "ABC" : e.pack || "ABC", (R - unit * 0.42) / unit).map(function (p) { return p.multiplyScalar(unit); });
    var parts = set || [[0, 0, 0]], ball = set ? (e.pack === "S8" ? 0.115 : e.pack === "P4" ? 0.16 : 0.15) : unit * (e.pack === "dia" || e.pack === "graphite" || e.pack === "chain" || e.pack === "layer" ? 0.36 : 0.44), spanU = set ? ball * (e.pack === "P4" ? 1.5 : e.pack === "S8" ? 1.75 : 1.25) : 0, bulk = set ? unit * 0.5 : unit * 0.46;
    var n = sites.length, r = random(e.n), g = new THREE.SphereGeometry(ball, 28, 20), m = plain(colour, 0.3, 0), mesh = new THREE.InstancedMesh(g, m, n * parts.length), root = new THREE.Group();
    m.color.copy(Kit.color(colour));
    mesh.castShadow = true; mesh.frustumCulled = false; root.add(mesh); if (e.pack === "graphite" || e.pack === "layer") root.rotation.set(0.3, 0.2, 0.12); // so that the sheets can be seen
    var pos = sites.map(function (p) { return p.clone(); }), vel = sites.map(function () { return V(); }), qu = sites.map(function () { return new THREE.Quaternion().setFromUnitVectors(V(1, 0, 0), direction(r)); }), base = qu.map(function (q) { return q.clone(); }), M = new THREE.Matrix4(), w = V(), d = V(), ax = V(), dq = new THREE.Quaternion();
    if (e.pack === "pair") base.forEach(function (q, i) { q.setFromUnitVectors(V(1, 0, 0), V(1, i % 2 ? 0.7 : -0.7, 0.3).normalize()); });
    var out = { group: root, count: n, set: function (T, ph) { out.T = T; out.phase = ph; }, T: 293, phase: phase(e, 293), text: KIND[e.pack] || KIND.AB };
    var kept = n;
    out.jump = function () { for (var i = 0; i < n; i++) { if (out.phase === "solid") { pos[i].copy(sites[i]); vel[i].set(0, 0, 0); } else { pos[i].copy(direction(r)).multiplyScalar((R - bulk) * Math.cbrt(r())); vel[i].copy(direction(r)).multiplyScalar(1); } } for (var s = 0; s < 90; s++) step(0.016); draw(); };
    function step(dt) {
      var ph = out.phase, i, j, T = out.T, lim = R - bulk * 0.95, warm = Math.sqrt(Math.max(0, T)), top = e.mp || e.sub || 300, shake = ph === "solid" ? 0.55 * unit * Math.sqrt(Math.min(1.2, T / top)) : 0;
      kept = ph === "gas" ? Math.max(6, Math.round(n * 0.14)) : n;
      var fast = ph === "gas" ? 1.5 + 0.02 * warm : 0.5 + 0.35 * Math.min(1.5, T / Math.max(60, top));
      for (i = 0; i < n; i++) {
        var p = pos[i], v = vel[i];
        if (ph === "solid") { v.addScaledVector(w.subVectors(sites[i], p), 130 * dt).multiplyScalar(Math.exp(-7 * dt)); v.addScaledVector(direction(r), shake * 9 * Math.sqrt(dt)); }
        else if (ph === "liquid") { v.y -= 5 * dt; v.addScaledVector(direction(r), 2.6 * fast * Math.sqrt(dt)).multiplyScalar(Math.exp(-2.2 * dt)); }
        else { if (v.lengthSq() < 0.01) v.copy(direction(r)); v.multiplyScalar(1 + (fast / v.length() - 1) * Math.min(1, dt * 3)); }
        p.addScaledVector(v, dt);
      }
      if (ph !== "solid") for (i = 0; i < kept; i++) for (j = i + 1; j < kept; j++) { // nothing may overlap
        d.subVectors(pos[i], pos[j]); var l2 = d.lengthSq(), min = bulk * 2;
        if (l2 < min * min && l2 > 1e-8) { var l = Math.sqrt(l2), push = (min - l) * 0.5 / l; d.multiplyScalar(push); pos[i].add(d); pos[j].sub(d); d.multiplyScalar(ph === "gas" ? 10 : 2.5); vel[i].add(d); vel[j].sub(d); }
      }
      for (i = 0; i < n; i++) { var len = pos[i].length(); if (ph !== "solid" && len > lim) { w.copy(pos[i]).divideScalar(len); pos[i].copy(w).multiplyScalar(lim); var vn = vel[i].dot(w); if (vn > 0) vel[i].addScaledVector(w, -(ph === "gas" ? 2 : 1.1) * vn); } }
      if (set) for (i = 0; i < n; i++) { if (ph === "solid") qu[i].slerp(base[i], Math.min(1, dt * 5)); ax.set(noise(i, 0, performance.now() * 0.0004), noise(i + 40, 0, performance.now() * 0.0004), noise(i + 80, 0, performance.now() * 0.0004)); dq.setFromAxisAngle(w.copy(ax).normalize(), (ph === "solid" ? 0.8 * shake : ph === "liquid" ? 2.5 : 5) * dt * 1.5); qu[i].premultiply(dq); }
    }
    function draw() {
      var k = 0;
      for (var i = 0; i < n; i++) for (var j = 0; j < parts.length; j++) {
        var s = 1; if (i >= kept) { s = Math.max(0, (sz[i] -= 0.04)); } else s = sz[i] = Math.min(1, sz[i] + 0.04);
        if (set) w.set(parts[j][0], parts[j][1], parts[j][2]).multiplyScalar(spanU * (e.pack === "pair" ? 1.25 : 1)).applyQuaternion(qu[i]).add(pos[i]); else w.copy(pos[i]);
        M.makeScale(s, s, s).setPosition(w); mesh.setMatrixAt(k++, M);
      }
      mesh.instanceMatrix.needsUpdate = true;
    }
    var sz = new Float32Array(n).fill(1);
    out.update = function (dt) { if (STEADY && out.still === out.phase + Math.round(out.T / 50)) return; if (STEADY) { out.still = out.phase + Math.round(out.T / 50); out.jump(); return; } var h = Math.min(dt, 0.04) / 2; step(h); step(h); draw(); };
    out.jump(); draw();
    root.dispose = function () { mesh.dispose(); };
    return out;
  }

  function dispose(o) {
    o.traverse(function (x) {
      if (x.dispose && x.isInstancedMesh) x.dispose();
      if (x.geometry && !x.isSprite && x.geometry !== Kit.rodGeo) x.geometry.dispose();
      if (x.material) (Array.isArray(x.material) ? x.material : [x.material]).forEach(function (m) { if (m.map && !m.map.shared) m.map.dispose(); }); // the shader programs stay: there are only a few kinds, and compiling them again is slow
    });
  }

  window.Samples = {
    build: sample, melter: melter, atoms: atoms, phase: phase, glowOf: glowOf, dispose: dispose, LOOK: LOOK, GAS: GAS, FLAME: FLAME,
    make: { V: V, random: random, noise: noise, merge: merge, place: place, spin: spin, radial: radial, chunk: chunk, nugget: nugget, polyhedron: polyhedron, habit: habit, faces: faces, signs: signs, slab: slab, lathe: lathe, curve: curve, tube: tube, settle: settle, heap: heap,
      surface: surface, body: body, plain: plain, glass: glass, sheet: sheet, vapour: vapour, halo: halo, flame: flame, plinth: plinth, bottle: bottle, fill: fill, steady: STEADY }
  };
})();
