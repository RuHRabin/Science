/* Living tissue for the Biology page. Each lesson is a cell of a Voronoi pattern: every point belongs to the nearest nucleus.
   The cells push each other to similar sizes, drift a little, and the one under the pointer grows. */
(function () {
  "use strict";
  var dish = document.getElementById("dish"), canvas = document.getElementById("tissue"), ctx = canvas.getContext("2d"), calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var W = 0, H = 0, ratio = 1, mouse = null, focus = null, cells = [], seen = true, raf = 0, touch = window.matchMedia && matchMedia("(hover: none)").matches;
  var TINT = ["#ff5fa8", "#c2187a", "#ff8ac1", "#8e1f8a", "#ff6f91", "#a3195b", "#e84fb0", "#7a2a9a", "#ff94b8", "#d12c7e", "#b0378f", "#f2599b"];
  cells.push({ el: document.querySelector("header"), title: true, size: 1.5 });
  document.querySelectorAll("#cells li").forEach(function (li, i) {
    var c = { el: li, img: li.querySelector("img"), a: li.querySelector("a"), tint: TINT[i % TINT.length], size: 1 + ((i * 5) % 7) / 20 };
    c.a.addEventListener("focus", function () { focus = c; wake(); });
    c.a.addEventListener("blur", function () { if (focus === c) focus = null; });
    cells.push(c);
  });
  document.body.classList.add("alive");

  // Cut a polygon along a line: keep the side where n·p <= d
  function cut(poly, nx, ny, d) {
    var out = [];
    for (var i = 0; i < poly.length; i++) {
      var a = poly[i], b = poly[(i + 1) % poly.length], da = a[0] * nx + a[1] * ny - d, db = b[0] * nx + b[1] * ny - d;
      if (da <= 0) out.push(a);
      if (da * db < 0) { var t = da / (da - db); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    }
    return out;
  }
  function shape(c) { // all points nearer to this nucleus than to any other; a larger weight claims more room
    var m = 26, p = [[-m, -m], [W + m, -m], [W + m, H + m], [-m, H + m]];
    for (var i = 0; i < cells.length; i++) {
      var o = cells[i];
      if (o === c) continue;
      var nx = o.x - c.x, ny = o.y - c.y, d = (o.x * o.x + o.y * o.y - c.x * c.x - c.y * c.y + c.w - o.w) / 2;
      p = cut(p, nx, ny, d);
      if (p.length < 3) return p;
    }
    return p;
  }
  function centre(p) { var a = 0, x = 0, y = 0; for (var i = 0; i < p.length; i++) { var q = p[i], r = p[(i + 1) % p.length], k = q[0] * r[1] - r[0] * q[1]; a += k; x += (q[0] + r[0]) * k; y += (q[1] + r[1]) * k; } return a ? [x / (3 * a), y / (3 * a), Math.abs(a / 2)] : [0, 0, 0]; }
  function inset(p, by) { // move every edge inwards
    var out = p, n = p.length, c = centre(p);
    for (var i = 0; i < n; i++) { var a = p[i], b = p[(i + 1) % n], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); if (l < 0.5) continue; var nx = dy / l, ny = -dx / l, d = a[0] * nx + a[1] * ny; if (c[0] * nx + c[1] * ny > d) { nx = -nx; ny = -ny; d = -d; } out = cut(out, nx, ny, d - by); if (out.length < 3) return null; }
    return out;
  }
  function soft(p, grow) { // a closed curve through the middles of the edges, which rounds all corners
    var s = new Path2D(), n = p.length, k, a, b;
    a = p[n - 1]; b = p[0];
    s.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    for (k = 0; k < n; k++) { a = p[k]; b = p[(k + 1) % n]; s.quadraticCurveTo(a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2); }
    s.closePath();
    return s;
  }
  function split(p) { // long edges get extra points, so that rounding stays close to the corners
    var out = [], R = 46;
    for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); out.push(a); if (l > R * 2) { var t = R / l; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t]); } }
    return out;
  }

  function seed() {
    var wide = W > 700, list = cells.slice(), cols = wide ? Math.round(Math.sqrt(list.length * W / H)) : 2, i;
    list.forEach(function (c, i) { c.w = 0; c.x = ((i % cols) + 0.5 + (Math.floor(i / cols) % 2 ? 0.22 : -0.12)) / cols * W; c.y = (Math.floor(i / cols) + 0.5) / Math.ceil(list.length / cols) * H + Math.sin(i * 7) * 20; });
    if (wide) { cells[0].x = W * 0.24; cells[0].y = H * 0.3; } else { cells[0].x = W / 2; cells[0].y = H * 0.07; }
    for (i = 0; i < 160; i++) relax(0.5, 0);
    cells.forEach(function (c) { c.hx = c.x; c.hy = c.y; });
  }
  function relax(pull) {
    var total = cells.reduce(function (s, c) { return s + c.size * (c.more || 1); }, 0);
    cells.forEach(function (c) { c.p = shape(c); var m = centre(c.p); c.area = m[2]; c.m = m; });
    cells.forEach(function (c) {
      if (c.area > 0) { c.x += (c.m[0] - c.x) * pull; c.y += (c.m[1] - c.y) * pull; }
      var want = c.size * (c.more || 1) / total * (W + 52) * (H + 52);
      c.w += Math.max(-900, Math.min(900, (want - c.area) * 0.12)); // too small: claim more room
    });
  }
  function fit() {
    var w = dish.clientWidth, h = dish.clientHeight;
    if (w === W && h === H) return false;
    W = w; H = h; ratio = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * ratio; canvas.height = H * ratio;
    seed();
    return true;
  }
  function draw(now) {
    raf = 0;
    var t = now / 1000, near = focus;
    fit();
    if (touch) { var b = dish.getBoundingClientRect(); mouse = [W / 2 + Math.sin(b.top / 90) * W * 0.3, Math.max(0, Math.min(H, innerHeight * 0.45 - b.top))]; } // fingers do not hover: the cell in the middle of the screen opens
    if (mouse) near = cells.reduce(function (b, c) { var d = (c.x - mouse[0]) * (c.x - mouse[0]) + (c.y - mouse[1]) * (c.y - mouse[1]) - c.w; return d < b[1] ? [c, d] : b; }, [null, 1e12])[0];
    cells.forEach(function (c, i) {
      c.more = (c.more || 1) + ((c === near && !c.title ? 1.75 : 1) - (c.more || 1)) * 0.09;
      if (!calm) { c.x += (c.hx + Math.sin(t * 0.5 + i * 2.1) * 9 - c.x) * 0.02; c.y += (c.hy + Math.cos(t * 0.43 + i * 1.3) * 9 - c.y) * 0.02; }
      c.el.classList.toggle("near", c === near);
    });
    relax(0.02);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = "#5c0b3f"; ctx.fillRect(0, 0, W, H);
    cells.forEach(function (c, i) {
      var p = inset(c.p, 5), x, y, r;
      if (!p) return;
      p = split(p);
      if (!calm) p = p.map(function (q, k) { var a = Math.atan2(q[1] - c.y, q[0] - c.x), s = Math.sin(t * 1.1 + i * 2 + a * 3) * 1.8; return [q[0] + Math.cos(a) * s, q[1] + Math.sin(a) * s]; });
      var path = soft(p), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      p.forEach(function (q) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); });
      c.box = Math.min(Math.min(x1, W) - Math.max(x0, 0), 560);
      ctx.save();
      ctx.clip(path);
      if (c.title) { ctx.fillStyle = "#ffc9e6"; ctx.fillRect(x0, y0, x1 - x0, y1 - y0); } else {
        ctx.fillStyle = c.tint; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        if (c.img.complete && c.img.naturalWidth) {
          var z = Math.max((x1 - x0) / 720, (y1 - y0) / 405) * (1.06 + (c.more - 1) * 0.1);
          ctx.drawImage(c.img, (x0 + x1) / 2 - 360 * z, (y0 + y1) / 2 - 202.5 * z, 720 * z, 405 * z);
        }
        // Stain: the picture takes the colour of the dye until you come near
        var s = 1 - Math.min(1, (c.more - 1) / 0.5);
        ctx.globalCompositeOperation = "soft-light"; ctx.globalAlpha = 0.35 + 0.65 * s; ctx.fillStyle = c.tint; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.globalCompositeOperation = "screen"; ctx.globalAlpha = 0.5 * s; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
        r = ctx.createRadialGradient(c.x, c.y, 10, c.x, c.y, Math.max(x1 - x0, y1 - y0) * 0.42); // the nucleus keeps the words readable
        r.addColorStop(0, "rgba(58,0,38,.62)"); r.addColorStop(1, "rgba(58,0,38,0)"); ctx.fillStyle = r; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
      }
      ctx.restore();
      // the double membrane
      ctx.lineJoin = "round";
      ctx.strokeStyle = c.title ? "#ff5fa8" : "#ffd1ec"; ctx.lineWidth = 3.2; ctx.stroke(path);
      var q = inset(c.p, 11);
      if (q) { ctx.strokeStyle = "rgba(255,255,255,.28)"; ctx.lineWidth = 1.4; ctx.stroke(soft(split(q))); }
      var wide = Math.round(c.box * (c.title ? 0.86 : 0.76)), mid = Math.max(wide / 2 + 10, Math.min(W - wide / 2 - 10, c.m[0])); // words never leave the page
      c.el.style.setProperty("--w", wide + "px");
      c.el.style.transform = "translate(" + mid.toFixed(1) + "px," + c.m[1].toFixed(1) + "px) translate(-50%,-50%)";
    });
    if (!calm) wake();
  }
  function wake() { if (!raf && seen && !document.hidden) raf = requestAnimationFrame(draw); }
  dish.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var b = dish.getBoundingClientRect(); mouse = [e.clientX - b.left, e.clientY - b.top]; wake(); });
  dish.addEventListener("pointerleave", function () { mouse = null; });
  if (touch) addEventListener("scroll", wake, { passive: true });
  dish.addEventListener("click", function (e) { // the whole cell can be clicked, not only its words
    if (e.target.closest("a")) return;
    var b = dish.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    var c = cells.reduce(function (m, c) { var d = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y) - c.w; return d < m[1] ? [c, d] : m; }, [null, 1e12])[0];
    if (c && c.a) c.a.click();
  });
  dish.addEventListener("pointermove", function () { dish.style.cursor = cells.some(function (c) { return c.a && c.el.classList.contains("near"); }) ? "pointer" : ""; });
  cells.forEach(function (c) { if (c.img) c.img.addEventListener("load", wake); });
  new ResizeObserver(wake).observe(dish);
  new IntersectionObserver(function (e) { seen = e[0].isIntersecting; wake(); }).observe(dish);
  document.addEventListener("visibilitychange", wake);
  wake();
})();
