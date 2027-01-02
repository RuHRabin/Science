/* Real falling balls for the Physics page. Each list entry is a ball and the word "Physics" is the ground.
   Gravity has its true value: a ball counts as one metre wide. */
(function () {
  "use strict";
  var body = document.body, yard = document.getElementById("yard"), list = document.getElementById("balls"), canvas = document.getElementById("ground"), ctx = canvas.getContext("2d"), tell = document.getElementById("tell"), tidy = document.getElementById("tidy"), worlds = document.getElementById("worlds");
  var WORLDS = { earth: 9.81, moon: 1.62, mars: 3.71, jupiter: 24.79, space: 0 }, world = "earth", loose = false, raf = 0, W = 0, H = 0, metre = 120, held = null, quiet = 0, last = 0;
  var hello = tell.textContent, calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var balls = Array.prototype.map.call(list.children, function (li, i) {
    var words = li.querySelector("strong").textContent.split(/\s+/), long = Math.max.apply(null, words.map(function (w) { return w.length; }));
    li.style.setProperty("--f", Math.min(0.15, 1.38 / long, words.length > 3 ? 0.125 : 1).toFixed(3)); // the longest word has to fit
    var k = 0.84 + ((i * 7919) % 29) / 29 * 0.36; // no two balls are the same size
    if (long > 8) k = 1 + (k - 0.84) * 0.6; // long words need room
    return { li: li, pic: li.querySelector(".ball"), a: li.querySelector("a"), k: k, x: 0, y: 0, vx: 0, vy: 0, t: 0, w: 0, r: 50 };
  });

  /* ---------- The ground: distance from every point to the letters ---------- */
  var CELL = 5, gw = 0, gh = 0, field = null;
  function edt(f, n) { // squared distances along one line (Felzenszwalb and Huttenlocher)
    var d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1), k = 0, q, s;
    v[0] = 0; z[0] = -1e20; z[1] = 1e20;
    for (q = 1; q < n; q++) {
      do { s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); } while (s <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = s; z[k + 1] = 1e20;
    }
    for (q = 0, k = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
    return d;
  }
  function distance(solid) {
    var out = new Float64Array(gw * gh), x, y, line;
    for (x = 0; x < gw * gh; x++) out[x] = solid[x] ? 0 : 1e9;
    for (x = 0; x < gw; x++) { line = new Float64Array(gh); for (y = 0; y < gh; y++) line[y] = out[y * gw + x]; line = edt(line, gh); for (y = 0; y < gh; y++) out[y * gw + x] = line[y]; }
    for (y = 0; y < gh; y++) { line = edt(out.slice(y * gw, y * gw + gw), gw); for (x = 0; x < gw; x++) out[y * gw + x] = Math.sqrt(line[x]); }
    return out;
  }
  function ground() {
    var ratio = Math.min(devicePixelRatio || 1, 2), text = "PHYSICS", size = 100;
    canvas.width = W * ratio; canvas.height = H * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.font = size + 'px "Dela Gothic One", Impact, sans-serif';
    var m = ctx.measureText(text), wide = m.actualBoundingBoxLeft + m.actualBoundingBoxRight, tall = m.actualBoundingBoxAscent;
    size *= (W - 12) / wide;
    var s = size / 100;
    ctx.font = size + 'px "Dela Gothic One", Impact, sans-serif';
    ctx.fillStyle = getComputedStyle(body).getPropertyValue("--word");
    ctx.fillText(text, 6 + m.actualBoundingBoxLeft * s, H);
    gw = Math.ceil(W / CELL) + 1; gh = Math.ceil(H / CELL) + 1;
    var px = ctx.getImageData(0, 0, canvas.width, canvas.height).data, solid = new Uint8Array(gw * gh), free = new Uint8Array(gw * gh), x, y, i;
    for (y = 0; y < gh; y++) for (x = 0; x < gw; x++) {
      var X = Math.min(canvas.width - 1, Math.round(x * CELL * ratio)), Y = Math.min(canvas.height - 1, Math.round(y * CELL * ratio));
      solid[y * gw + x] = px[(Y * canvas.width + X) * 4 + 3] > 128 ? 1 : 0;
      free[y * gw + x] = 1 - solid[y * gw + x];
    }
    var a = distance(solid), b = distance(free);
    field = new Float32Array(gw * gh);
    for (i = 0; i < field.length; i++) field[i] = (a[i] - b[i]) * CELL;
    return tall * s;
  }
  function at(x, y) {
    x = Math.min(gw - 1.001, Math.max(0, x / CELL)); y = Math.min(gh - 1.001, Math.max(0, y / CELL));
    var i = x | 0, j = y | 0, u = x - i, v = y - j, o = j * gw + i;
    return (field[o] * (1 - u) + field[o + 1] * u) * (1 - v) + (field[o + gw] * (1 - u) + field[o + gw + 1] * u) * v;
  }

  /* ---------- Motion ---------- */
  function bounce() { return world === "space" ? 0.96 : 0.42; }
  function hit(b, nx, ny, deep) { // a ball against something that does not move
    b.x += nx * deep; b.y += ny * deep;
    var vn = b.vx * nx + b.vy * ny;
    if (vn >= 0) return;
    var e = -vn > 60 ? bounce() : 0, j = -(1 + e) * vn, tx = -ny, ty = nx, slip = b.vx * tx + b.vy * ty - b.w * b.r, f = Math.max(-0.5 * j, Math.min(0.5 * j, -slip / 3));
    b.vx += nx * j + tx * f; b.vy += ny * j + ty * f; b.w -= 2 * f / b.r;
  }
  function step(dt) {
    var g = WORLDS[world] * metre, i, k, b, c;
    for (i = 0; i < balls.length; i++) {
      b = balls[i];
      if (b === held) { b.vx = (b.hx - b.x) * 14; b.vy = (b.hy - b.y) * 14; } else b.vy += g * dt;
      var v = Math.hypot(b.vx, b.vy); if (v > 2600) { b.vx *= 2600 / v; b.vy *= 2600 / v; }
      b.x += b.vx * dt; b.y += b.vy * dt; b.t += b.w * dt;
    }
    for (var pass = 0; pass < 3; pass++) {
      for (i = 0; i < balls.length; i++) for (k = i + 1; k < balls.length; k++) {
        b = balls[i]; c = balls[k];
        var dx = c.x - b.x, dy = c.y - b.y, sum = b.r + c.r, d2 = dx * dx + dy * dy;
        if (d2 >= sum * sum || !d2) continue;
        var d = Math.sqrt(d2), nx = dx / d, ny = dy / d, mb = b === held ? 0 : 1 / (b.r * b.r), mc = c === held ? 0 : 1 / (c.r * c.r), m = mb + mc, over = (sum - d) * 0.5 / m;
        b.x -= nx * over * mb; b.y -= ny * over * mb; c.x += nx * over * mc; c.y += ny * over * mc;
        var vn = (c.vx - b.vx) * nx + (c.vy - b.vy) * ny;
        if (vn >= 0) continue;
        var j = -(1 + (vn < -60 ? bounce() : 0)) * vn / m, tx = -ny, ty = nx, slip = (c.vx - b.vx) * tx + (c.vy - b.vy) * ty - c.w * c.r - b.w * b.r, f = Math.max(-0.3 * j, Math.min(0.3 * j, -slip / (3 * m)));
        b.vx -= (nx * j + tx * f) * mb; b.vy -= (ny * j + ty * f) * mb; c.vx += (nx * j + tx * f) * mc; c.vy += (ny * j + ty * f) * mc;
        b.w -= 2 * f * mb / b.r; c.w -= 2 * f * mc / c.r;
      }
      for (i = 0; i < balls.length; i++) {
        b = balls[i];
        if (b.x < b.r) hit(b, 1, 0, b.r - b.x);
        if (b.x > W - b.r) hit(b, -1, 0, b.x - W + b.r);
        if (b.y > H - b.r) hit(b, 0, -1, b.y - H + b.r);
        if (world === "space" && b.y < b.r) hit(b, 0, 1, b.r - b.y);
        if (b.y < 0) continue;
        var s = at(b.x, b.y);
        if (s < b.r) {
          var gx = at(b.x + 4, b.y) - at(b.x - 4, b.y), gy = at(b.x, b.y + 4) - at(b.x, b.y - 4), l = Math.hypot(gx, gy);
          if (l < 0.01) { gx = 0; gy = -1; l = 1; }
          hit(b, gx / l, gy / l, Math.min(b.r - s, 12));
        }
      }
    }
    var air = world === "space" ? 1 : Math.pow(0.9, dt), roll = world === "space" ? 1 : Math.pow(0.45, dt);
    for (i = 0; i < balls.length; i++) { b = balls[i]; b.vx *= air; b.vy *= air; b.w *= roll; }
  }
  function paint() { balls.forEach(function (b) { b.li.style.transform = "translate(" + b.x.toFixed(1) + "px," + b.y.toFixed(1) + "px)"; b.pic.style.transform = "rotate(" + b.t.toFixed(3) + "rad)"; }); }
  function loop(now) {
    raf = 0;
    if (!loose) return;
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016), fast = 0, n = 6;
    last = now;
    for (var i = 0; i < n; i++) step(dt / n);
    paint();
    balls.forEach(function (b) { fast = Math.max(fast, Math.hypot(b.vx, b.vy)); });
    quiet = fast < 14 && !held ? quiet + dt : 0; // everything has come to rest: stop calculating
    if (quiet < 1.2) raf = requestAnimationFrame(loop);
  }
  function wake() { quiet = 0; if (!raf && loose && !document.hidden) { last = performance.now(); raf = requestAnimationFrame(loop); } }
  document.addEventListener("visibilitychange", wake);

  /* ---------- Setting up ---------- */
  function measure(drop) {
    var w = yard.clientWidth, h = yard.clientHeight;
    if (!drop && w === W && h === H) return;
    var ox = W, oy = H;
    W = w; H = h;
    var word = ground(), room = W * Math.max(200, H - word) * 0.5, r = Math.min(86, Math.max(38, Math.sqrt(room / balls.length / Math.PI)));
    metre = r * 2;
    balls.forEach(function (b, i) {
      b.r = r * b.k;
      b.li.style.setProperty("--d", (b.r * 2).toFixed(1) + "px");
      if (drop) { var per = Math.max(2, Math.floor(W / (r * 2.6))), row = Math.floor(i / per); b.x = (i % per + 0.5) * W / per + Math.sin(i * 12.9) * r * 0.5; b.y = -r * 1.5 - row * r * 2.7; b.vx = Math.sin(i * 78.2) * 120; b.vy = 0; b.w = Math.sin(i * 3.7) * 4; }
      else { b.x = Math.min(W - b.r, Math.max(b.r, b.x * W / ox)); b.y += H - oy; }
    });
    wake();
  }
  function setLoose(yes, drop) {
    loose = yes;
    body.classList.toggle("loose", yes);
    worlds.hidden = !yes;
    tidy.textContent = yes ? "Tidy up" : "Let them fall";
    if (yes) measure(drop); else balls.forEach(function (b) { b.li.style.transform = b.pic.style.transform = ""; });
  }
  tidy.hidden = false;
  tidy.addEventListener("click", function () { setLoose(!loose, true); });
  worlds.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    world = b.dataset.world;
    body.dataset.world = world;
    worlds.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
    ground();
    // A little push, so that the difference can be seen at once
    balls.forEach(function (x, i) { x.vy -= (world === "space" ? 90 : 2.6 * metre) * (0.6 + 0.4 * Math.sin(i * 5.1)); x.vx += Math.sin(i * 9.7) * (world === "space" ? 110 : 90); x.w += Math.sin(i * 2.3) * 2; });
    wake();
  });
  new ResizeObserver(function () { if (loose) measure(false); }).observe(yard);

  /* ---------- Picking up and throwing ---------- */
  var moved = false, trail = [];
  balls.forEach(function (b) {
    b.a.draggable = false;
    b.a.addEventListener("dragstart", function (e) { e.preventDefault(); });
    b.a.addEventListener("pointerdown", function (e) {
      if (!loose || e.button) return;
      var box = yard.getBoundingClientRect();
      held = b; moved = false; trail = [];
      b.ox = b.x - (e.clientX - box.left); b.oy = b.y - (e.clientY - box.top); b.hx = b.x; b.hy = b.y; b.sx = e.clientX; b.sy = e.clientY;
      wake();
    });
    b.a.addEventListener("click", function (e) { if (moved) e.preventDefault(); });
    function say() { tell.innerHTML = ""; var t = document.createElement("b"); t.textContent = b.li.querySelector("strong").textContent + ". "; tell.appendChild(t); tell.appendChild(document.createTextNode(b.li.querySelector(".what").textContent)); }
    b.a.addEventListener("pointerenter", say);
    b.a.addEventListener("focus", say);
    b.a.addEventListener("pointerleave", function () { tell.textContent = hello; });
  });
  addEventListener("pointermove", function (e) {
    if (!held) return;
    var box = yard.getBoundingClientRect();
    if (Math.hypot(e.clientX - held.sx, e.clientY - held.sy) > 6) moved = true;
    held.hx = e.clientX - box.left + held.ox; held.hy = e.clientY - box.top + held.oy;
    trail.push([e.clientX, e.clientY, performance.now()]);
    if (trail.length > 6) trail.shift();
    wake();
  });
  function drop() {
    if (!held) return;
    var a = trail[0], z = trail[trail.length - 1];
    if (moved && a && z[2] - a[2] > 5 && performance.now() - z[2] < 80) { held.vx = (z[0] - a[0]) / (z[2] - a[2]) * 1000; held.vy = (z[1] - a[1]) / (z[2] - a[2]) * 1000; }
    held = null;
    wake();
  }
  addEventListener("pointerup", drop);
  addEventListener("pointercancel", drop);

  tidy.textContent = "Let them fall";
  if (!calm) (document.fonts && document.fonts.load ? document.fonts.load('100px "Dela Gothic One"', "PHYSICS") : Promise.resolve()).then(function () { setLoose(true, true); }, function () { setLoose(true, true); });
})();
