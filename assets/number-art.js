/* Number art: generative drawings made from mathematical constants and sequences.
   Used by the home page hero and by Art/index.html.

   NumberArt.mount(canvas, pieceId, options) draws a piece into a canvas and returns
   { set(key, value), redraw(), save(filename), destroy() }.
   Colours come from the page's CSS variables (--paper, --ink, --art-1 ... --art-5),
   so every piece follows the theme picker. Drawing pauses while the canvas is off screen
   and is instant when the reader prefers reduced motion. */
(function () {
  "use strict";
  var TAU = Math.PI * 2;
  var reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Digits of constants, computed exactly with BigInt ---------- */
  var digitCache = {};
  function arctanInv(x, unity) { // arctan(1/x) * unity
    var bx = BigInt(x), x2 = bx * bx, term = unity / bx, sum = 0n, k = 1n, sign = 1n;
    while (term !== 0n) { sum += sign * (term / k); term /= x2; k += 2n; sign = -sign; }
    return sum;
  }
  function isqrt(n) { // floor(sqrt(n)) by Newton's method from above
    if (n < 2n) return n;
    var x = 1n << BigInt((n.toString(2).length >> 1) + 1);
    for (;;) { var y = (x + n / x) >> 1n; if (y >= x) return x; x = y; }
  }
  function digits(name, count) {
    var key = name + ":" + count;
    if (digitCache[key]) return digitCache[key];
    var guard = 12, unity = 10n ** BigInt(count + guard), v;
    if (name === "pi") v = 4n * (4n * arctanInv(5, unity) - arctanInv(239, unity)); // Machin's formula
    else if (name === "e") { v = 0n; var t = unity, k = 0n; while (t !== 0n) { v += t; k += 1n; t /= k; } }
    else if (name === "phi") v = (unity + isqrt(5n * unity * unity)) / 2n;
    else if (name === "sqrt2") v = isqrt(2n * unity * unity);
    else throw new Error("Unknown constant " + name);
    var s = v.toString().slice(0, count);
    var out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i) - 48;
    digitCache[key] = out;
    return out;
  }
  var CONSTANTS = {
    pi: { symbol: "π", name: "pi", start: "3.14159 26535 89793" },
    e: { symbol: "e", name: "Euler's number", start: "2.71828 18284 59045" },
    phi: { symbol: "φ", name: "the golden ratio", start: "1.61803 39887 49894" },
    sqrt2: { symbol: "√2", name: "the square root of 2", start: "1.41421 35623 73095" }
  };

  function sieve(n) {
    var p = new Uint8Array(n + 1); p.fill(1); p[0] = p[1] = 0;
    for (var i = 2; i * i <= n; i++) if (p[i]) for (var j = i * i; j <= n; j += i) p[j] = 0;
    return p;
  }

  /* ---------- Colour helpers ---------- */
  function palette(el) {
    var cs = getComputedStyle(el || document.documentElement);
    var g = function (n) { return cs.getPropertyValue(n).trim() || "#888"; };
    return { paper: g("--paper"), ink: g("--ink"), mute: g("--mute"), art: [g("--art-1"), g("--art-2"), g("--art-3"), g("--art-4"), g("--art-5")] };
  }
  function rgb(hex) {
    var h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map(function (c) { return c + c; }).join("");
    var n = parseInt(h, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }
  function mix(a, b, t) { var A = rgb(a), B = rgb(b); return [0, 1, 2].map(function (i) { return Math.round(A[i] + (B[i] - A[i]) * t); }); }
  function css(c, alpha) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + (alpha == null ? 1 : alpha) + ")"; }
  // A smooth ramp through the five art colours, t in [0, 1].
  function ramp(pal, t) {
    t = Math.min(1, Math.max(0, t)) * (pal.art.length - 1);
    var i = Math.min(pal.art.length - 2, Math.floor(t));
    return mix(pal.art[i], pal.art[i + 1], t - i);
  }

  /* ---------- The pieces ----------
     Each piece: { title, number, defaults, prepare(state) -> data, frame(ctx, size, state, data, progress) -> done }
     frame() is called repeatedly with an increasing step counter until it returns true. */
  var PIECES = {};

  PIECES.sunflower = {
    title: "Golden Sunflower",
    number: "137.50776…° = 360° / φ²",
    defaults: { angle: 137.50776, seeds: 1500 },
    prepare: function (s) { return { n: s.seeds }; },
    frame: function (ctx, size, s, d, step, pal) {
      var R = size / 2 * 0.94, c = R / Math.sqrt(d.n), per = reduceMotion ? d.n : 18;
      var from = step * per, to = Math.min(d.n, from + per), a = s.angle * Math.PI / 180;
      for (var k = from; k < to; k++) {
        var r = c * Math.sqrt(k + 0.5), th = k * a;
        var x = size / 2 + r * Math.cos(th), y = size / 2 + r * Math.sin(th);
        // Seeds that share k mod 21 lie on one of the 21 visible spirals. Colour each spiral by where
        // it starts around the circle, so neighbouring arms get neighbouring colours.
        var arm = ((k % 21) * s.angle % 360) / 360;
        var col = ramp(pal, arm);
        ctx.fillStyle = css(col, 0.95);
        ctx.beginPath();
        ctx.arc(x, y, c * (0.36 + 0.26 * Math.sqrt(k / d.n)), 0, TAU);
        ctx.fill();
      }
      return to >= d.n;
    }
  };

  PIECES.chords = {
    title: "Threads of a Constant",
    number: "1,000 digits, each joined to the next",
    defaults: { constant: "pi", count: 1000 },
    prepare: function (s) { return { d: digits(s.constant, s.count) }; },
    frame: function (ctx, size, s, data, step, pal) {
      var d = data.d, cx = size / 2, R = size * 0.42, gap = 0.035, seg = TAU / 10;
      if (step === 0) { // the ring of ten arcs and their labels
        for (var j = 0; j < 10; j++) {
          ctx.strokeStyle = css(ramp(pal, j / 9));
          ctx.lineWidth = size * 0.012;
          ctx.beginPath();
          ctx.arc(cx, cx, R + size * 0.02, j * seg + gap - Math.PI / 2, (j + 1) * seg - gap - Math.PI / 2);
          ctx.stroke();
          var mid = (j + 0.5) * seg - Math.PI / 2;
          ctx.fillStyle = css(ramp(pal, j / 9));
          ctx.font = "600 " + Math.round(size * 0.035) + "px Spectral, Georgia, serif";
          ctx.textAlign = "center"; ctx.textBaseline = "middle";
          ctx.fillText(String(j), cx + (R + size * 0.055) * Math.cos(mid), cx + (R + size * 0.055) * Math.sin(mid));
        }
      }
      var per = reduceMotion ? d.length : 6, from = step * per, to = Math.min(d.length - 1, from + per);
      ctx.lineWidth = Math.max(0.6, size / 900);
      for (var i = from; i < to; i++) {
        var a = d[i], b = d[i + 1], f = i / d.length;
        var t1 = a * seg + gap + f * (seg - 2 * gap) - Math.PI / 2;
        var t2 = b * seg + gap + f * (seg - 2 * gap) - Math.PI / 2;
        ctx.strokeStyle = css(ramp(pal, a / 9), 0.42);
        ctx.beginPath();
        var x1 = cx + R * Math.cos(t1), y1 = cx + R * Math.sin(t1), x2 = cx + R * Math.cos(t2), y2 = cx + R * Math.sin(t2);
        // Bend each thread towards the centre, but not through it, so the middle stays open.
        var qx = cx + ((x1 + x2) / 2 - cx) * 0.35, qy = cx + ((y1 + y2) / 2 - cx) * 0.35;
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(qx, qy, x2, y2);
        ctx.stroke();
      }
      return to >= d.length - 1;
    }
  };

  PIECES.walk = {
    title: "A Walk Through π",
    number: "digit d → step at d × 36°",
    defaults: { constant: "pi", count: 6000 },
    prepare: function (s) {
      var d = digits(s.constant, s.count), x = 0, y = 0, pts = new Float32Array((d.length + 1) * 2);
      var minX = 0, maxX = 0, minY = 0, maxY = 0;
      for (var i = 0; i < d.length; i++) {
        var a = d[i] * TAU / 10 - Math.PI / 2;
        x += Math.cos(a); y += Math.sin(a);
        pts[(i + 1) * 2] = x; pts[(i + 1) * 2 + 1] = y;
        if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
      }
      return { pts: pts, n: d.length, box: [minX, minY, maxX, maxY] };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var b = d.box, span = Math.max(b[2] - b[0], b[3] - b[1]) || 1, k = size * 0.88 / span;
      var ox = size / 2 - (b[0] + b[2]) / 2 * k, oy = size / 2 - (b[1] + b[3]) / 2 * k;
      var per = reduceMotion ? d.n : 40, from = step * per, to = Math.min(d.n, from + per);
      ctx.lineWidth = Math.max(1, size / 420); ctx.lineCap = "round";
      for (var i = from; i < to; i++) {
        ctx.strokeStyle = css(ramp(pal, i / d.n), 0.85);
        ctx.beginPath();
        ctx.moveTo(ox + d.pts[i * 2] * k, oy + d.pts[i * 2 + 1] * k);
        ctx.lineTo(ox + d.pts[i * 2 + 2] * k, oy + d.pts[i * 2 + 3] * k);
        ctx.stroke();
      }
      if (to >= d.n) { // mark the start and the end
        ctx.fillStyle = css(rgb(pal.ink));
        [0, d.n].forEach(function (j) { ctx.beginPath(); ctx.arc(ox + d.pts[j * 2] * k, oy + d.pts[j * 2 + 1] * k, size * 0.008, 0, TAU); ctx.fill(); });
      }
      return to >= d.n;
    }
  };

  PIECES.ulam = {
    title: "Ulam's Prime Spiral",
    number: "1, 2, 3, … spiralling out; primes lit",
    defaults: { cell: 3 },
    prepare: function (s) { return {}; },
    frame: function (ctx, size, s, d, step, pal) {
      var cell = s.cell, side = Math.floor(size / cell) | 1, total = side * side;
      if (!d.isPrime || d.isPrime.length < total + 3) d.isPrime = sieve(total + 2);
      if (!d.walker) d.walker = { x: (side - 1) / 2, y: (side - 1) / 2, n: 1, dir: 0, len: 1, done: 0, turns: 0 };
      var w = d.walker, per = reduceMotion ? total : Math.max(200, Math.floor(total / 90));
      var off = (size - side * cell) / 2, dx = [1, 0, -1, 0], dy = [0, -1, 0, 1];
      for (var c = 0; c < per && w.n <= total; c++) {
        var p = d.isPrime;
        if (w.n === 1) { ctx.fillStyle = css(rgb(pal.ink)); ctx.fillRect(off + w.x * cell, off + w.y * cell, cell, cell); }
        else if (p[w.n]) {
          var twin = p[w.n - 2] || p[w.n + 2];
          ctx.fillStyle = css(twin ? rgb(pal.art[3]) : rgb(pal.art[0]), 0.95);
          ctx.beginPath(); ctx.arc(off + (w.x + 0.5) * cell, off + (w.y + 0.5) * cell, cell * 0.46, 0, TAU); ctx.fill();
        }
        // step along the square spiral: 1, 1, 2, 2, 3, 3, ...
        w.x += dx[w.dir]; w.y += dy[w.dir]; w.n++; w.done++;
        if (w.done === w.len) { w.done = 0; w.dir = (w.dir + 1) % 4; w.turns++; if (w.turns % 2 === 0) w.len++; }
      }
      return w.n > total;
    }
  };

  PIECES.collatz = {
    title: "Collatz Coral",
    number: "n → n/2 or 3n + 1, until 1",
    defaults: { count: 3000, turn: 8 },
    prepare: function (s) {
      var paths = [], minX = 0, maxX = 0, minY = 0, maxY = 0, maxLen = 1;
      var even = s.turn * Math.PI / 180, odd = -2.05 * even;
      for (var n = 2; n <= s.count + 1; n++) {
        var seq = [], v = n;
        while (v !== 1) { seq.push(v); v = v % 2 ? 3 * v + 1 : v / 2; }
        seq.reverse(); // grow outward from 1
        var x = 0, y = 0, a = -Math.PI / 2, pts = new Float32Array((seq.length + 1) * 2);
        for (var i = 0; i < seq.length; i++) {
          a += seq[i] % 2 ? odd : even;
          x += Math.cos(a); y += Math.sin(a);
          pts[(i + 1) * 2] = x; pts[(i + 1) * 2 + 1] = y;
          if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
        maxLen = Math.max(maxLen, seq.length);
        paths.push(pts);
      }
      return { paths: paths, box: [minX, minY, maxX, maxY], maxLen: maxLen };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var b = d.box, span = Math.max(b[2] - b[0], b[3] - b[1]) || 1, k = size * 0.9 / span;
      var ox = size / 2 - (b[0] + b[2]) / 2 * k, oy = size / 2 - (b[1] + b[3]) / 2 * k;
      var per = reduceMotion ? d.paths.length : 40, from = step * per, to = Math.min(d.paths.length, from + per);
      ctx.lineWidth = Math.max(0.6, size / 1000);
      for (var p = from; p < to; p++) {
        var pts = d.paths[p], m = pts.length / 2;
        ctx.strokeStyle = css(ramp(pal, m / d.maxLen), 0.22);
        ctx.beginPath();
        ctx.moveTo(ox + pts[0] * k, oy + pts[1] * k);
        for (var i = 1; i < m; i++) ctx.lineTo(ox + pts[i * 2] * k, oy + pts[i * 2 + 1] * k);
        ctx.stroke();
      }
      return to >= d.paths.length;
    }
  };

  var LORENZ_H = 0.006;
  function lorenzStep(p) { // one fourth-order Runge–Kutta step of the Lorenz system
    var sig = 10, rho = 28, beta = 8 / 3, h = LORENZ_H;
    function f(q) { return [sig * (q[1] - q[0]), q[0] * (rho - q[2]) - q[1], q[0] * q[1] - beta * q[2]]; }
    var k1 = f(p), k2 = f(p.map(function (v, i) { return v + h / 2 * k1[i]; })),
      k3 = f(p.map(function (v, i) { return v + h / 2 * k2[i]; })), k4 = f(p.map(function (v, i) { return v + h * k3[i]; }));
    return p.map(function (v, i) { return v + h / 6 * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]); });
  }
  PIECES.lorenz = {
    title: "The Butterfly",
    number: "σ = 10, ρ = 28, β = 8/3",
    defaults: { gap: 6 }, // the two starting points differ by 10^-gap
    animated: true,
    prepare: function (s) {
      // Run one traveller past its start-up spiral (it stays on one wing until t ≈ 13.6),
      // keeping the trail so both wings are visible straight away. Then split off the second
      // traveller exactly 10^-gap away, so the gap on screen matches the slider.
      var a = [1, 1, 1], trail = [];
      for (var i = 0; i < 2400; i++) { a = lorenzStep(a); trail.push(a); }
      trail = trail.slice(-1600);
      return { a: a, b: [a[0], a[1], a[2] + Math.pow(10, -s.gap)], ta: trail.slice(), tb: trail.slice(), t: 0, yaw: 0.6, pitch: -0.25 };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var rk4 = lorenzStep;
      var steps = reduceMotion && step === 0 ? 3000 : 8, MAX = 2600, h = LORENZ_H;
      for (var i = 0; i < steps; i++) {
        d.a = rk4(d.a); d.b = rk4(d.b); d.t += h;
        d.ta.push(d.a); d.tb.push(d.b);
        if (d.ta.length > MAX) { d.ta.shift(); d.tb.shift(); }
      }
      if (!d.dragging && !reduceMotion) d.yaw += 0.003;
      ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, size, size);
      var cy = Math.cos(d.yaw), sy = Math.sin(d.yaw), cp = Math.cos(d.pitch), sp = Math.sin(d.pitch), sc = size / 62;
      function proj(p) { // rotate about the vertical (z) axis, then tilt; centre on (0, 0, 25)
        var x = p[0] * cy - p[1] * sy, y = p[0] * sy + p[1] * cy, z = p[2] - 25;
        var y2 = y * cp - z * sp, z2 = y * sp + z * cp;
        return [size / 2 + x * sc, size / 2 - z2 * sc, y2];
      }
      [[d.ta, pal.art[0]], [d.tb, pal.art[3]]].forEach(function (pair) {
        var tr = pair[0], col = rgb(pair[1]);
        ctx.lineWidth = Math.max(1, size / 500);
        for (var j = 1; j < tr.length; j++) {
          var p0 = proj(tr[j - 1]), p1 = proj(tr[j]);
          ctx.strokeStyle = css(col, 0.15 + 0.75 * (j / tr.length));
          ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.stroke();
        }
        if (tr.length) { var e = proj(tr[tr.length - 1]); ctx.fillStyle = css(col); ctx.beginPath(); ctx.arc(e[0], e[1], size * 0.012, 0, TAU); ctx.fill(); }
      });
      var sep = Math.hypot(d.a[0] - d.b[0], d.a[1] - d.b[1], d.a[2] - d.b[2]);
      ctx.fillStyle = pal.mute;
      ctx.font = Math.round(size * 0.032) + "px Spectral, Georgia, serif";
      ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";
      ctx.fillText("time since the split " + d.t.toFixed(1) + "    apart by " + (sep < 0.001 ? sep.toExponential(1) : sep.toFixed(sep < 10 ? 2 : 1)), size * 0.04, size * 0.95);
      return reduceMotion; // runs forever, unless the reader prefers reduced motion
    },
    pointer: true
  };

  PIECES.harmonograph = {
    title: "Harmonograph",
    number: "frequencies in the ratio 2 : 3, slowly fading",
    defaults: { ratio: "2:3", detune: 0.01 },
    prepare: function (s) {
      var r = s.ratio.split(":").map(Number), f1 = r[0], f2 = r[1] + s.detune;
      return { f1: f1, f2: f2, f3: r[0] + s.detune / 2, f4: r[1], N: 9000, T: 160 };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var per = reduceMotion ? d.N : 120, from = step * per, to = Math.min(d.N, from + per);
      var R = size * 0.22, cx = size / 2;
      function at(i) {
        var t = i / d.N * d.T, damp = Math.exp(-t / 70);
        var x = Math.sin(d.f1 * t + 1.5) * damp + Math.sin(d.f3 * t) * damp * 0.9;
        var y = Math.sin(d.f2 * t) * damp + Math.sin(d.f4 * t + 0.4) * damp * 0.9;
        return [cx + x * R, cx + y * R];
      }
      ctx.lineWidth = Math.max(0.7, size / 800);
      for (var i = Math.max(1, from); i < to; i++) {
        var p = at(i - 1), q = at(i);
        ctx.strokeStyle = css(ramp(pal, i / d.N), 0.6);
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); ctx.stroke();
      }
      return to >= d.N;
    }
  };

  // Four circles that touch each other: Descartes' theorem links their curvatures (1 / radius), and swapping
  // one circle for its mirror partner keeps every curvature a whole number.
  PIECES.gasket = {
    title: "Apollonian Gasket",
    number: "(a + b + c + d)² = 2(a² + b² + c² + d²)",
    defaults: { start: "-1,2,2,3" },
    prepare: function (s) {
      var k = s.start.split(",").map(Number), R = -1 / k[0], r = k.map(function (c) { return 1 / Math.abs(c); });
      var spot = function (d0, x1, d1) { // the point at distance d0 from the centre and d1 from (x1, 0)
        var x = (d0 * d0 - d1 * d1 + x1 * x1) / (2 * x1); return [x, Math.sqrt(Math.max(0, d0 * d0 - x * x))]; };
      var p1 = [R - r[1], 0], p2 = spot(R - r[2], p1[0], r[1] + r[2]), p3 = spot(R - r[3], p1[0], r[1] + r[3]);
      if (Math.abs(Math.hypot(p3[0] - p2[0], p3[1] - p2[1]) - r[2] - r[3]) > 1e-6) p3[1] = -p3[1];
      var first = [[k[0], 0, 0], [k[1], p1[0], p1[1]], [k[2], p2[0], p2[1]], [k[3], p3[0], p3[1]]]; // curvature, centre
      var most = 420 * Math.abs(k[0]), list = first.slice(), queue = [[first, -1]];
      while (queue.length) {
        var item = queue.pop(), q = item[0];
        for (var i = 0; i < 4; i++) {
          if (i === item[1]) continue; // that swap would only undo the last one
          var c = 0, x = 0, y = 0;
          for (var j = 0; j < 4; j++) if (j !== i) { c += 2 * q[j][0]; x += 2 * q[j][0] * q[j][1]; y += 2 * q[j][0] * q[j][2]; }
          c -= q[i][0]; x -= q[i][0] * q[i][1]; y -= q[i][0] * q[i][2];
          if (c > most || c <= 0) continue;
          var next = q.slice(); next[i] = [c, x / c, y / c];
          list.push(next[i]); queue.push([next, i]);
        }
      }
      list.sort(function (a, b) { return a[0] - b[0]; });
      return { list: list, R: R, low: Math.log(-k[0]), high: Math.log(most) };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var per = reduceMotion ? d.list.length : Math.ceil(4 + step * 1.2), from = d.at || 0, to = Math.min(d.list.length, from + per), S = size * 0.47 / d.R;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      for (var i = from; i < to; i++) {
        var c = d.list[i], r = S / Math.abs(c[0]), x = size / 2 + c[1] * S, y = size / 2 - c[2] * S;
        ctx.beginPath(); ctx.arc(x, y, Math.max(0.3, r - size / 1600), 0, TAU);
        if (i === 0) { ctx.strokeStyle = pal.mute; ctx.lineWidth = Math.max(1, size / 500); ctx.stroke(); continue; }
        var col = ramp(pal, (Math.log(c[0]) - d.low) / (d.high - d.low) * 1.15);
        ctx.fillStyle = css(col, 0.92); ctx.fill();
        if (r > size / 45) { ctx.fillStyle = pal.paper; ctx.font = "600 " + Math.round(r * (c[0] > 99 ? 0.6 : 0.75)) + "px Spectral, Georgia, serif"; ctx.fillText(Math.round(c[0]), x, y + r * 0.05); }
      }
      d.at = to;
      return to >= d.list.length;
    }
  };

  // Penrose's rhombs, made by cutting triangles again and again in the golden ratio.
  PIECES.penrose = {
    title: "Penrose Tiling",
    number: "thick tiles : thin tiles → φ",
    defaults: { cuts: 6 },
    prepare: function (s) {
      var phi = (1 + Math.sqrt(5)) / 2, tris = [], i, n;
      for (i = 0; i < 10; i++) {
        var a = (2 * i - 1) * Math.PI / 10, b = (2 * i + 1) * Math.PI / 10, B = [Math.cos(a), Math.sin(a)], C = [Math.cos(b), Math.sin(b)];
        tris.push(i % 2 ? [0, [0, 0], B, C] : [0, [0, 0], C, B]);
      }
      var cut = function (p, q) { return [p[0] + (q[0] - p[0]) / phi, p[1] + (q[1] - p[1]) / phi]; };
      for (n = 0; n < s.cuts; n++) {
        var out = [];
        tris.forEach(function (t) {
          var A = t[1], B = t[2], C = t[3];
          if (t[0] === 0) { var P = cut(A, B); out.push([0, C, P, B], [1, P, C, A]); }
          else { var Q = cut(B, A), R = cut(B, C); out.push([1, R, C, A], [1, Q, R, B], [0, R, Q, A]); }
        });
        tris = out;
      }
      tris.forEach(function (t) { t.d = Math.hypot(t[2][0] + t[3][0], t[2][1] + t[3][1]) / 2; t.a = Math.atan2(t[2][1] + t[3][1] - 2 * t[1][1], t[2][0] + t[3][0] - 2 * t[1][0]); });
      tris.sort(function (p, q) { return p.d - q.d; });
      return { tris: tris };
    },
    frame: function (ctx, size, s, d, step, pal) {
      var per = reduceMotion ? d.tris.length : Math.ceil(d.tris.length / 260), from = step * per, to = Math.min(d.tris.length, from + per), S = size * 0.49, P = function (p) { return [size / 2 + p[0] * S, size / 2 + p[1] * S]; };
      ctx.lineJoin = "round";
      for (var i = from; i < to; i++) {
        var t = d.tris[i], a = P(t[1]), b = P(t[2]), c = P(t[3]);
        // Two halves of one rhomb share the side b–c, so it is filled but not outlined. The colour depends on the direction of the tile.
        var turn = Math.abs(Math.cos(t.a * 2.5)), col = css(ramp(pal, t[0] ? 0.45 + 0.5 * turn : 0.35 * turn), 0.95);
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(c[0], c[1]); ctx.closePath();
        ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 0.8; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(a[0], a[1]); ctx.lineTo(c[0], c[1]);
        ctx.strokeStyle = pal.paper; ctx.lineWidth = Math.max(1, size / 80 / Math.pow(1.35, s.cuts)); ctx.stroke();
      }
      return to >= d.tris.length;
    }
  };

  /* ---------- Mounting ---------- */
  function mount(canvas, id, opts) {
    var piece = PIECES[id];
    if (!piece) throw new Error("Unknown piece " + id);
    var state = Object.assign({}, piece.defaults, opts || {});
    var ctx = canvas.getContext("2d"), size = 0, data = null, step = 0, raf = 0, visible = true, done = false;

    function fit() {
      var css = canvas.clientWidth || 300, dpr = Math.min(window.devicePixelRatio || 1, 2);
      size = Math.round(css * dpr);
      if (canvas.width !== size) { canvas.width = size; canvas.height = size; }
    }
    function restart() {
      cancelAnimationFrame(raf);
      fit();
      var pal = palette(canvas);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = pal.paper; ctx.fillRect(0, 0, size, size);
      data = piece.prepare(state);
      step = 0; done = false;
      loop();
    }
    function loop() {
      if (!visible) return;
      var pal = palette(canvas);
      // Draw a few batches per frame so pieces grow quickly but visibly.
      for (var b = 0; b < (piece.animated ? 1 : 3) && !done; b++) { done = piece.frame(ctx, size, state, data, step, pal); step++; }
      if (!done) raf = requestAnimationFrame(loop);
    }
    var io = "IntersectionObserver" in window ? new IntersectionObserver(function (es) {
      var was = visible; visible = es[0].isIntersecting;
      if (visible && !was && !done) loop();
    }) : null;
    if (io) io.observe(canvas);

    var onTheme = function () { restart(); };
    window.addEventListener("themechange", onTheme);
    var resizeTimer = 0, lastW = canvas.clientWidth;
    var onResize = function () {
      if (canvas.clientWidth === lastW) return;
      lastW = canvas.clientWidth;
      clearTimeout(resizeTimer); resizeTimer = setTimeout(restart, 200);
    };
    window.addEventListener("resize", onResize);

    if (piece.pointer) { // drag to turn the Lorenz attractor
      var last = null;
      canvas.style.touchAction = "none";
      canvas.addEventListener("pointerdown", function (e) { last = [e.clientX, e.clientY]; data.dragging = true; canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener("pointermove", function (e) {
        if (!last) return;
        data.yaw += (e.clientX - last[0]) * 0.01;
        data.pitch = Math.max(-1.4, Math.min(1.4, data.pitch + (e.clientY - last[1]) * 0.01));
        last = [e.clientX, e.clientY];
        if (reduceMotion) { done = false; loop(); }
      });
      var up = function () { last = null; if (data) data.dragging = false; };
      canvas.addEventListener("pointerup", up); canvas.addEventListener("pointercancel", up);
    }

    restart();
    return {
      piece: piece,
      state: state,
      set: function (k, v) { state[k] = v; restart(); },
      redraw: restart,
      save: function (name) {
        var a = document.createElement("a");
        a.download = (name || id) + ".png";
        a.href = canvas.toDataURL("image/png");
        a.click();
      },
      destroy: function () {
        cancelAnimationFrame(raf);
        if (io) io.disconnect();
        window.removeEventListener("themechange", onTheme);
        window.removeEventListener("resize", onResize);
      }
    };
  }

  window.NumberArt = { mount: mount, pieces: PIECES, digits: digits, constants: CONSTANTS };
})();
