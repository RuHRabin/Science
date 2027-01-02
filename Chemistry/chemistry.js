/* Draws a different glass for every lesson of the Chemistry page, and lets the liquids slosh.
   GLASS has one entry per lesson folder. A lesson without an entry gets a plain beaker, so adding one is optional. */
(function () {
  "use strict";
  var shelf = document.getElementById("shelf"), calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches, n = 0, liquids = [], INK = "#123c3a";

  /* ---------- Drawing ----------
     A glass is half an outline, from the rim down to the middle of the bottom: [x, y] is a line, [cx, cy, x, y] a curve. */
  function outline(half) {
    var d = "", back = "", x = 0, y = 0, mid = 100;
    half.forEach(function (p, i) {
      var c = p.length === 4, px = c ? p[2] : p[0], py = c ? p[3] : p[1];
      d += !i ? "M" + (mid + px) + " " + py : c ? "Q" + (mid + p[0]) + " " + p[1] + " " + (mid + px) + " " + py : "L" + (mid + px) + " " + py;
      if (i) back = (c ? "Q" + (mid - p[0]) + " " + p[1] + " " + (mid - x) + " " + y : "L" + (mid - x) + " " + y) + back;
      x = px; y = py;
    });
    return d + back;
  }
  function circle(x, y, r, fill, more) { return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + fill + '" ' + (more || "") + "/>"; }
  function rect(x, y, w, h, fill, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + fill + '" ' + (more || "") + "/>"; }
  function path(d, fill, more) { return '<path d="' + d + '" fill="' + (fill || "none") + '" ' + (more || "") + "/>"; }
  function line(d, color, w, more) { return path(d, "none", 'stroke="' + color + '" stroke-width="' + w + '" stroke-linecap="round" stroke-linejoin="round" ' + (more || "")); }
  function fade(id, stops, round) { // a gradient from top to bottom, or from the middle outwards
    var s = stops.map(function (c, i) { return '<stop offset="' + (c[1] === undefined || typeof c === "string" ? i / (stops.length - 1) : c[1]) + '" stop-color="' + (typeof c === "string" ? c : c[0]) + '"' + (c[2] !== undefined && typeof c !== "string" ? ' stop-opacity="' + c[2] + '"' : "") + "/>"; }).join("");
    return round ? '<radialGradient id="' + id + '">' + s + "</radialGradient>" : '<linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1">' + s + "</linearGradient>";
  }
  function bubbles(count, x0, x1, y, up, color, r) {
    var s = "";
    for (var i = 0; i < count; i++) s += circle((x0 + (x1 - x0) * ((i * 0.618) % 1)).toFixed(1), y, (r || 4) * (0.6 + (i * 0.37) % 0.8), "none", 'stroke="' + (color || "#fff") + '" stroke-width="2" class="rise" style="--up:' + -up + "px;--s:" + (1.8 + (i * 0.71) % 1.9).toFixed(2) + "s;--d:-" + (i * 0.53).toFixed(2) + 's"');
    return s;
  }
  // o: half outline, level of the liquid, its colours, what swims in it (inside), what is in front or behind, rim
  function glass(o) {
    var id = "g" + n++, d = outline(o.half), s = '<svg viewBox="' + (o.box || "0 0 200 260") + '"><defs><clipPath id="' + id + 'c"><path d="' + d + '"/></clipPath>' + fade(id + "l", o.colors || ["#fff", "#fff"]) + "</defs>";
    s += '<ellipse cx="100" cy="253" rx="' + (o.foot || 58) + '" ry="5" fill="#123c3a" opacity=".16"/>' + (o.behind || "") + path(d, "#ffffff", 'fill-opacity=".62"') + '<g clip-path="url(#' + id + 'c)">';
    if (o.level) s += '<path class="liquid" data-level="' + o.level + '" d="M-20 ' + o.level + "H220V270H-20Z\" fill=\"url(#" + id + 'l)" opacity="' + (o.thick || 0.88) + '"/>';
    s += (o.inside || "") + "</g>" + path(d, "none", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"');
    if (o.shine) s += line(o.shine, "#ffffff", 7, 'opacity=".85"');
    if (o.rim) s += '<ellipse cx="100" cy="' + o.half[0][1] + '" rx="' + (o.half[0][0] + 3) + '" ry="5" fill="#eaf5f1" stroke="' + INK + '" stroke-width="3.5"/>';
    return s + (o.front || "") + "</svg>";
  }
  function molecule(x, y, k, a, b) { return '<g class="drift" style="--dy:' + (-8 * k) + "px;--dr:" + 30 * k + "deg;--s:" + (2 + k) + 's"><g transform="translate(' + x + " " + y + ") scale(" + k + ')">' + circle(-17, 12, 11, b, 'stroke="' + INK + '" stroke-width="2.5"') + circle(17, 12, 11, b, 'stroke="' + INK + '" stroke-width="2.5"') + circle(0, 0, 18, a, 'stroke="' + INK + '" stroke-width="2.5"') + circle(-6, -7, 4, "#fff", 'opacity=".8"') + "</g></g>"; }
  function dots(list, r, color, move) { return list.map(function (p, i) { return circle(p[0], p[1], r, color, 'stroke="' + INK + '" stroke-width="1.8"' + (move ? ' class="drift" style="--dx:' + Math.round(Math.sin(i * 2.4) * move) + "px;--dy:" + Math.round(Math.cos(i * 1.9) * move) + "px;--s:" + (0.7 + (i * 0.31) % 1).toFixed(2) + 's"' : "")); }).join(""); }
  function grid(x, y, cols, rows, s) { var a = []; for (var j = 0; j < rows; j++) for (var i = 0; i < cols; i++) a.push([x + i * s, y + j * s]); return a; }
  function burst(x, y, r, c, k) { var s = ""; for (var i = 0; i < k; i++) { var a = i / k * 6.283, q = r * (0.75 + (i % 3) * 0.14); s += line("M" + (x + Math.cos(a) * r * 0.3).toFixed(1) + " " + (y + Math.sin(a) * r * 0.3).toFixed(1) + "L" + (x + Math.cos(a) * q).toFixed(1) + " " + (y + Math.sin(a) * q).toFixed(1), c, 3.4) + circle((x + Math.cos(a) * q * 1.16).toFixed(1), (y + Math.sin(a) * q * 1.16).toFixed(1), 2.6, c); } return s; }
  function flake(x, y, r, c, w) { var s = ""; for (var i = 0; i < 6; i++) s += '<g transform="rotate(' + i * 60 + " " + x + " " + y + ')">' + line("M" + x + " " + y + "V" + (y - r) + "M" + x + " " + (y - r * 0.5) + "l" + -r * 0.24 + " " + -r * 0.24 + "M" + x + " " + (y - r * 0.5) + "l" + r * 0.24 + " " + -r * 0.24 + "M" + x + " " + (y - r * 0.76) + "l" + -r * 0.16 + " " + -r * 0.16 + "M" + x + " " + (y - r * 0.76) + "l" + r * 0.16 + " " + -r * 0.16, c, w) + "</g>"; return s; }

  var GLASS = {
    "atomic-orbitals": function () { // specimen jar with the cloud of one electron
      return glass({ half: [[44, 46], [44, 62], [58, 66, 58, 84], [58, 236], [58, 250, 44, 250], [0, 250]], level: 84, thick: 1, colors: ["#14205e", "#090d2e"], shine: "M52 96V200",
        inside: "<defs>" + fade("orA", [["#ffb13b", 0, 1], ["#ff7a1a", 0.45, 0.8], ["#ff7a1a", 1, 0]], 1) + fade("orB", [["#9fe0ff", 0, 1], ["#2f8dff", 0.45, 0.8], ["#2f8dff", 1, 0]], 1) + '</defs><g class="turn" style="--s:24s"><ellipse cx="100" cy="128" rx="30" ry="44" fill="url(#orA)"/><ellipse cx="100" cy="208" rx="30" ry="44" fill="url(#orB)"/><circle cx="100" cy="168" r="4" fill="#fff"/></g>',
        front: rect(52, 24, 96, 24, "#c0894c", 'rx="6" stroke="' + INK + '" stroke-width="3.5"') });
    },
    "periodic-table": function () { // a square jar of samples
      var c = ["#f2c230", "#9aa5ad", "#d8643c", "#2b2f36", "#77d1e8", "#e5e9ec", "#8c5bd6", "#3ba36c", "#f08bb4", "#c9a06a", "#3f6fd8", "#e04343"], s = "";
      c.forEach(function (h, i) { var x = 44 + (i % 4) * 28 + (i > 7 ? 9 : 0), y = 222 - Math.floor(i / 4) * 30 + (i % 3) * 2; s += '<g transform="rotate(' + ((i * 37) % 24 - 12) + " " + (x + 13) + " " + (y + 13) + ')">' + rect(x, y, 26, 26, h, 'rx="' + (i % 3) * 5 + '" stroke="' + INK + '" stroke-width="2.5"') + path("M" + (x + 5) + " " + (y + 8) + "h9", "none", 'stroke="#fff" stroke-width="3" opacity=".8"') + "</g>"; });
      return glass({ half: [[50, 92], [50, 106], [66, 108, 66, 124], [66, 240], [66, 250, 56, 250], [0, 250]], foot: 68, inside: s, shine: "M44 130V176", front: rect(42, 68, 116, 25, "#e04343", 'rx="5" stroke="' + INK + '" stroke-width="3.5"') + line("M58 74v13M74 74v13M90 74v13M106 74v13M122 74v13M138 74v13", INK, 2.5) });
    },
    "molecules": function () { return glass({ half: [[17, 30], [17, 96], [72, 112, 72, 176], [72, 250, 0, 250]], level: 132, colors: ["#a9e4ff", "#38a9ea"], rim: 1, shine: "M46 152Q40 172 48 194", inside: molecule(74, 186, 1, "#ee2b24", "#fff") + molecule(124, 168, 0.72, "#ee2b24", "#fff") + molecule(112, 222, 0.6, "#ee2b24", "#fff") }); },
    "reactions": function () { // a beaker that boils over
      var f = ""; [[46, 84, 17], [66, 68, 21], [92, 58, 25], [120, 62, 23], [142, 76, 19], [158, 92, 15], [40, 104, 13], [34, 126, 11], [30, 148, 9], [104, 84, 24], [76, 90, 20], [136, 98, 18], [166, 112, 10]].forEach(function (c, i) { f += circle(c[0], c[1], c[2], "#ffc4de", 'stroke="' + INK + '" stroke-width="3" class="drift" style="--dy:-5px;--s:' + (1 + (i % 4) * 0.3) + 's"'); });
      return glass({ half: [[56, 96], [56, 236], [56, 250, 42, 250], [0, 250]], level: 112, colors: ["#ff6fae", "#d6006e"], inside: bubbles(12, 54, 146, 240, 130), shine: "M56 130V214", front: f + line("M132 160h16M138 184h10M132 208h16", INK, 2.5) });
    },
    "states-of-matter": function () { // a measuring cylinder with ice, water and steam
      var g = [[86, 44], [112, 30], [100, 70], [82, 88], [118, 84]], w = [[78, 128], [96, 122], [114, 130], [122, 146], [86, 146], [104, 148], [78, 162], [96, 166], [116, 164]];
      return glass({ half: [[32, 14], [32, 236], [32, 242, 26, 242], [0, 242]], level: 112, colors: ["#8fd4ff", "#2f8dff"], rim: 1, foot: 52, inside: dots(g, 6.5, "#fff", 15) + dots(w, 6.5, "#d9f1ff", 6) + dots(grid(75, 186, 4, 4, 16.5), 7.5, "#ffffff", 1), shine: "M76 30V96", front: rect(48, 240, 104, 11, "#dfeee9", 'rx="4" stroke="' + INK + '" stroke-width="3.5"') + line("M122 60h10M116 84h16M122 108h10M116 132h16M122 156h10M116 180h16M122 204h10", INK, 2.4) });
    },
    "crystal-lattices": function () { // copper sulfate grows on a thread
      return glass({ half: [[62, 70], [62, 86], [70, 90, 70, 104], [70, 238], [70, 250, 58, 250], [0, 250]], foot: 74, level: 104, thick: 0.6, colors: ["#a8dcff", "#4aa3f5"], shine: "M42 112V196",
        behind: "", inside: line("M100 58V150", INK, 2.5) + path("M100 138L134 162L128 206L98 226L66 204L70 160Z", "#1157e0", 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"') + path("M100 138L106 176L70 160Z", "#7fb4ff") + path("M106 176L134 162L128 206Z", "#0b3cae") + path("M106 176L98 226L66 204Z", "#3b82ff") + line("M100 138L106 176L134 162M106 176L98 226M106 176L70 160M106 176L128 206M106 176L66 204", INK, 2) + path("M44 250l8-20 15 6 5 14zM136 250l6-16 16 8v8z", "#3b82ff", 'stroke="' + INK + '" stroke-width="2.5"'), front: rect(52, 56, 96, 9, "#c0894c", 'rx="4" stroke="' + INK + '" stroke-width="3"') });
    },
    "bonding": function () { // two bulbs that share what is between them
      return '<svg viewBox="0 0 200 260"><defs>' + fade("boA", ["#d3a8ff", "#7b3ff2"]) + fade("boB", ["#b5f5b0", "#1fa855"]) + '</defs><ellipse cx="100" cy="253" rx="80" ry="5" fill="#123c3a" opacity=".16"/>' + line("M42 250l20-40M158 250l-20-40M28 250h34M138 250h34", INK, 6) +
        circle(58, 158, 48, "#fff", 'fill-opacity=".6"') + circle(142, 158, 48, "#fff", 'fill-opacity=".6"') + path("M12 148Q58 138 106 150V172L100 180A48 48 0 0 1 12 148", "url(#boA)") + path("M188 148Q142 138 94 150V172L100 180A48 48 0 0 0 188 148", "url(#boB)", 'style="mix-blend-mode:multiply"') +
        circle(58, 158, 48, "none", 'stroke="' + INK + '" stroke-width="3.5"') + circle(142, 158, 48, "none", 'stroke="' + INK + '" stroke-width="3.5"') + rect(44, 82, 26, 32, "#fff", 'stroke="' + INK + '" stroke-width="3.5"') + rect(130, 82, 26, 32, "#fff", 'stroke="' + INK + '" stroke-width="3.5"') + rect(40, 68, 34, 16, "#2b2f36", 'rx="4"') + rect(126, 68, 34, 16, "#2b2f36", 'rx="4"') +
        circle(100, 158, 7, "#ffd400", 'stroke="' + INK + '" stroke-width="2.5" class="drift" style="--dx:0px;--dy:-16px;--s:.9s"') + circle(100, 170, 7, "#ffd400", 'stroke="' + INK + '" stroke-width="2.5" class="drift" style="--dy:14px;--s:.9s"') + line("M26 142Q30 126 44 120M110 142Q114 126 128 120", "#fff", 7, 'opacity=".9"') + "</svg>";
    },
    "acids-bases": function () { // red cabbage juice, from acid to base
      return glass({ half: [[22, 12], [22, 212], [22, 246, 0, 246]], level: 40, thick: 1, foot: 46, colors: ["#e81f3e", "#ef3f86", "#b04ad0", "#5b55d8", "#2d8fd6", "#24a98a", "#76c043", "#f2d431"], rim: 1, shine: "M88 50V190", behind: line("M100 246V252", INK, 6), front: path("M46 250h108l-8-16H54z", "#c0894c", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"') + [56, 82, 108, 134, 160, 186].map(function (y, i) { return line("M128 " + y + "h" + (i % 2 ? 9 : 16), INK, 2.5); }).join("") });
    },
    "battery": function () { // zinc, copper and a lamp
      return glass({ half: [[74, 150], [74, 236], [74, 250, 60, 250], [0, 250]], foot: 76, level: 172, colors: ["#bfe6ff", "#4cb2e8"], rim: 1, shine: "M38 180V226",
        behind: circle(100, 52, 46, "url(#baG)", 'class="glow"') + line("M62 136V92Q62 84 78 84h10M138 136V92Q138 84 122 84h-10", INK, 4), inside: rect(50, 130, 26, 102, "#aab4ba", 'stroke="' + INK + '" stroke-width="3"') + rect(124, 130, 26, 102, "#d9702e", 'stroke="' + INK + '" stroke-width="3"') + bubbles(5, 82, 118, 236, 56),
        front: "<defs>" + fade("baG", [["#fff07a", 0, 1], ["#ffd400", 0.5, 0.55], ["#ffd400", 1, 0]], 1) + "</defs>" + rect(50, 128, 26, 30, "#aab4ba", 'stroke="' + INK + '" stroke-width="3"') + rect(124, 128, 26, 30, "#d9702e", 'stroke="' + INK + '" stroke-width="3"') + path("M88 72Q72 60 76 42Q82 24 100 24Q118 24 124 42Q128 60 112 72Z", "#fff6b8", 'stroke="' + INK + '" stroke-width="3.5"') + line("M92 70l-3-22 7 7 4-8 4 8 7-7-3 22", "#e07b00", 2.5) + rect(88, 72, 24, 18, "#9aa5ad", 'rx="3" stroke="' + INK + '" stroke-width="3"') });
    },
    "dissolving": function () { // a conical flask with coloured streaks that sink
      var s = ""; [72, 92, 110, 128].forEach(function (x, i) { s += '<g class="drift" style="--dy:16px;--s:' + (2.2 + i * 0.5) + 's">' + line("M" + x + " " + (190 - i * 9) + "q" + (i % 2 ? 9 : -9) + " -20 0 -38", "#7b2fe0", 7, 'opacity=".55"') + rect(x - 7, 188 - i * 9, 14, 14, "#6a1fe0", 'transform="rotate(' + (20 + i * 31) + " " + x + " " + (195 - i * 9) + ')" stroke="' + INK + '" stroke-width="2.2"') + "</g>"; });
      return glass({ half: [[20, 40], [20, 100], [80, 232], [86, 250, 68, 250], [0, 250]], foot: 78, level: 134, colors: ["#efe3ff", "#c19bff"], rim: 1, inside: s, shine: "M62 196L82 148" });
    },
    "gas-laws": function () { // a piston
      return glass({ half: [[46, 62], [46, 240], [46, 250, 38, 250], [0, 250]], foot: 56, inside: dots([[70, 170], [96, 190], [128, 176], [82, 214], [112, 226], [134, 208], [66, 232], [100, 158]], 7, "#ff8a1f", 16) + '<g class="drift" style="--dy:26px;--s:2.4s;transform-box:view-box">' + rect(52, 108, 96, 22, "#2b2f36", 'rx="5"') + rect(93, 20, 14, 90, "#9aa5ad", 'stroke="' + INK + '" stroke-width="3"') + "</g>", shine: "M64 142V222",
        front: '<g class="drift" style="--dy:26px;--s:2.4s;transform-box:view-box">' + rect(93, 12, 14, 52, "#9aa5ad", 'stroke="' + INK + '" stroke-width="3"') + rect(66, 2, 68, 15, "#ee2b24", 'rx="7" stroke="' + INK + '" stroke-width="3.5"') + "</g>" });
    },
    "water-ice": function () { // a tumbler with ice
      function cube(x, y, s, r, k) { return '<g class="drift" style="--dy:5px;--dr:' + k + 'deg;--s:2.6s"><g transform="rotate(' + r + " " + x + " " + y + ')">' + rect(x - s / 2, y - s / 2, s, s, "#ffffff", 'rx="8" fill-opacity=".82" stroke="' + INK + '" stroke-width="3"') + line("M" + (x - s / 2 + 9) + " " + (y + 6) + "V" + (y - s / 2 + 9) + "H" + (x + 2), "#9bd8ff", 4) + "</g></g>"; }
      return glass({ half: [[66, 82], [54, 240], [53, 250, 42, 250], [0, 250]], foot: 60, level: 116, colors: ["#d3f3ff", "#67c7ee"], rim: 1, inside: cube(76, 126, 46, -12, 4) + cube(126, 130, 42, 17, -5) + cube(100, 174, 40, 38, 6) + bubbles(5, 70, 130, 240, 100), shine: "M50 130L56 210" });
    },
    "carbon": function () { // soot and diamond under one bell
      return glass({ half: [[0, 44], [62, 44, 62, 112], [62, 236], [0, 236]], foot: 84, shine: "M52 104Q52 72 74 62",
        behind: circle(100, 34, 10, "#eaf5f1", 'stroke="' + INK + '" stroke-width="3.5"'), inside: path("M48 236l6-34 22-16 26 8 10 24-6 18z", "#23262b") + path("M76 186l-6 26-16-10zM102 194l-12 22 22 2z", "#4a5058") + path("M118 236l-14-24 10-14h30l10 14-26 24z", "#d9f4ff", 'stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"') + line("M104 212h50M120 212l9 24 9-24-9-14z", INK, 2) + path("M114 198h30l4 6h-38z", "#fff") + line("M140 168v18M131 177h18", "#ffb400", 4, 'class="glow" style="--s:.9s"'), front: rect(24, 236, 152, 15, "#6b4225", 'rx="5" stroke="' + INK + '" stroke-width="3.5"') });
    },
    "polymers": function () { // one endless thread
      return glass({ half: [[30, 66], [30, 78], [66, 92, 66, 134], [66, 232], [66, 250, 48, 250], [0, 250]], foot: 68, level: 110, thick: 0.35, colors: ["#fff3b8", "#ffd84a"], shine: "M46 136V196",
        inside: line("M48 232C60 190 84 250 96 214S62 178 84 164S134 246 146 206S92 176 112 150S152 186 148 150S70 128 66 148S52 196 76 196S124 178 130 228", "#ff5a1f", 9) + line("M48 232C60 190 84 250 96 214S62 178 84 164S134 246 146 206S92 176 112 150S152 186 148 150S70 128 66 148S52 196 76 196S124 178 130 228", "#ffb98f", 3, 'stroke-dasharray="1 13"'), front: line("M112 150C112 110 100 110 100 66V22", "#ff5a1f", 9) + line("M100 66V22", "#ffb98f", 3, 'stroke-dasharray="1 13"') + line("M88 22h24", INK, 5) + line("M70 66h60", INK, 3.5) });
    },
    "soap": function () { // a low dish full of bubbles
      var b = ""; [[62, 188, 30], [112, 176, 40], [152, 196, 22], [78, 138, 24], [132, 124, 27], [100, 96, 18], [58, 104, 11], [152, 84, 13], [112, 52, 10]].forEach(function (c, i) { b += '<g class="drift" style="--dy:-' + (4 + i) + "px;--dx:" + (i % 2 ? 4 : -4) + "px;--s:" + (1.7 + i * 0.2) + 's">' + circle(c[0], c[1], c[2], "url(#soB)", 'stroke="' + INK + '" stroke-width="2.6"') + line("M" + (c[0] - c[2] * 0.6) + " " + (c[1] - c[2] * 0.1) + "q0 " + -c[2] * 0.42 + " " + c[2] * 0.42 + " " + -c[2] * 0.5, "#fff", Math.max(2.5, c[2] / 7)) + "</g>"; });
      return glass({ half: [[86, 206], [78, 250, 46, 250], [0, 250]], foot: 64, level: 220, colors: ["#bdf3ff", "#59cfe8"], behind: "<defs>" + fade("soB", [["#ffffff", 0, 0.1], ["#ffe3fb", 0.6, 0.45], ["#8fe9ff", 0.85, 0.7], ["#ff8fd8", 1, 0.85]], 1) + "</defs>" + b });
    },
    "radioactivity": function () { // a glowing vial in a lead pot
      return glass({ half: [[24, 64], [24, 200], [0, 200]], foot: 66, level: 92, colors: ["#e8ff6a", "#7fe000"], thick: 1, behind: "<defs>" + fade("raG", [["#c8ff2e", 0, 0.9], ["#c8ff2e", 0.5, 0.4], ["#c8ff2e", 1, 0]], 1) + "</defs>" + circle(100, 120, 96, "url(#raG)", 'class="glow"'), inside: bubbles(6, 82, 118, 196, 100, "#fff", 3), shine: "M86 100V160",
        front: rect(70, 44, 60, 22, "#2b2f36", 'rx="5"') + path("M40 170h120v66q0 14-14 14H54q-14 0-14-14z", "#77838b", 'stroke="' + INK + '" stroke-width="3.5"') + circle(100, 211, 25, "#ffd400", 'stroke="' + INK + '" stroke-width="3"') + [0, 120, 240].map(function (a) { return path("M100 211L89.5 192.8A21 21 0 0 1 110.5 192.8Z", INK, 'transform="rotate(' + a + ' 100 211)"'); }).join("") + circle(100, 211, 6, "#ffd400", 'stroke="' + INK + '" stroke-width="2.5"') });
    },
    "fire": function () { // a spirit lamp
      return glass({ half: [[18, 150], [18, 160], [76, 170, 76, 214], [76, 250, 46, 250], [0, 250]], foot: 66, level: 198, colors: ["#c9b6ff", "#7f5bf0"], inside: line("M100 150V244", "#f4ead2", 9), shine: "M40 196Q42 184 56 178",
        front: rect(78, 134, 44, 19, "#9aa5ad", 'rx="4" stroke="' + INK + '" stroke-width="3.5"') + '<g class="flame">' + path("M100 12C118 50 140 76 134 104C130 126 114 136 100 136C86 136 70 126 66 104C60 76 88 56 100 12Z", "#ff7a1a", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"') + path("M100 54C110 78 122 90 118 110C115 124 108 132 100 132C92 132 85 124 82 110C80 92 94 82 100 54Z", "#ffd400") + path("M100 98C105 108 109 114 107 122C105 129 103 132 100 132C97 132 95 129 93 122C91 114 96 108 100 98Z", "#3f8cff") + "</g>" });
    },
    "fireworks": function () { // metal salts colour three flames
      var s = ""; [[40, "#ff2d55", "#ffc2cc"], [100, "#12b886", "#c9ffe9"], [160, "#2f5bff", "#cdd8ff"]].forEach(function (c, i) { s += '<g class="glow" style="--s:' + (0.9 + i * 0.35) + "s;--d:-" + i * 0.6 + 's">' + burst(c[0], [92, 44, 84][i], [34, 42, 36][i], c[1], 12) + "</g>" + '<g class="flame" style="--d:-' + i * 0.3 + 's">' + path("M" + c[0] + " 150c8 20 16 30 13 44-2 10-8 14-13 14s-11-4-13-14c-3-14 9-24 13-44z", c[1], 'stroke="' + INK + '" stroke-width="3"') + path("M" + c[0] + " 180c4 9 7 13 5 20-1 5-3 7-5 7s-4-2-5-7c-2-7 3-11 5-20z", c[2]) + "</g>" + path("M" + (c[0] - 25) + " 208h50l-7 34q-1 8-9 8h-18q-8 0-9-8z", "#fff", 'stroke="' + INK + '" stroke-width="3.5"') + path("M" + (c[0] - 21) + " 222h42l-4 20q-1 5-6 5h-22q-5 0-6-5z", c[1], 'opacity=".75"'); });
      return '<svg viewBox="0 0 200 260"><ellipse cx="100" cy="253" rx="88" ry="5" fill="#123c3a" opacity=".16"/>' + s + "</svg>";
    },
    "greenhouse": function () { // a small world under glass
      return glass({ half: [[20, 52], [20, 64], [84, 84, 84, 164], [84, 250, 46, 250], [0, 250]], foot: 64, inside: circle(128, 122, 15, "#ffb400", 'class="glow"') + path("M10 206q46-20 92-4t92-4v60H10z", "#7a4a25") + path("M10 198q46-18 92-4t92-4v14q-46-12-92 4t-92-2z", "#3ba36c") + line("M92 202Q88 162 94 126", "#1f7a47", 6) + path("M93 160q-34 2-38-26 32-4 38 26zM92 176q32-2 36-30-34 2-36 30zM94 132q-18-14-10-34 20 10 10 34zM95 130q20-8 22-26-20 2-22 26z", "#29b765", 'stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"') + bubbles(5, 50, 150, 196, 90, "#8fc7ff", 3.5), shine: "M34 164Q34 126 58 104", front: rect(74, 28, 52, 26, "#c0894c", 'rx="6" stroke="' + INK + '" stroke-width="3.5"') });
    },
    "snowflakes": function () { // a snow globe
      var s = ""; for (var i = 0; i < 16; i++) s += circle(28 + (i * 53) % 148, 70 + (i * 37) % 130, 3.2, "#fff", 'class="drift" style="--dy:' + (18 + i % 4 * 8) + "px;--dx:" + (i % 2 ? 7 : -7) + "px;--s:" + (2.6 + (i % 5) * 0.5) + 's"');
      return glass({ half: [[0, 30], [88, 30, 88, 122], [88, 190, 50, 212], [0, 212]], foot: 76, level: 31, thick: 1, colors: ["#3157d8", "#101f6b"], inside: path("M0 196q50-26 100-10t100-6v40H0z", "#fff") + '<g class="turn" style="--s:30s">' + flake(100, 112, 58, "#e6f5ff", 5) + "</g>" + s, shine: "M30 122Q32 80 60 58", front: path("M44 210h112l14 32q3 9-7 9H37q-10 0-7-9z", "#b3261e", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"') + line("M58 231h84", "#ffd2a8", 5) });
    },
    "electrolysis": function () { // Hofmann's two tubes
      function tube(x, level, c, name) { return rect(x - 17, 22, 34, 196, "#fff", 'rx="6" fill-opacity=".62"') + path("M" + (x - 17) + " " + level + "h34V218h-34z", "#8fd4ff", 'opacity=".85"') + bubbles(6, x - 9, x + 9, 196, 196 - level, c, 3.2) + rect(x - 17, 22, 34, 196, "none", 'rx="6" stroke="' + INK + '" stroke-width="3.5"') + rect(x - 21, 12, 42, 14, "#2b2f36", 'rx="4"') + line("M" + x + " 236V176", "#77838b", 6) + '<text x="' + x + '" y="62" text-anchor="middle" font-family="Zilla Slab, serif" font-weight="700" font-size="20" fill="' + INK + '">' + name + "</text>"; }
      return '<svg viewBox="0 0 200 260"><ellipse cx="100" cy="253" rx="80" ry="5" fill="#123c3a" opacity=".16"/>' + path("M66 176h68v24H66z", "#8fd4ff", 'stroke="' + INK + '" stroke-width="3.5"') + tube(50, 130, "#fff", "H₂") + tube(150, 78, "#fff", "O₂") + rect(20, 232, 160, 19, "#e2a13a", 'rx="5" stroke="' + INK + '" stroke-width="3.5"') + line("M44 241h12M144 241h12M150 235v12", INK, 3.5) + "</svg>";
    },
    "distillation": function () { // flask, cooler and a clear drop
      return glass({ box: "10 0 300 260", half: [[15, 62], [15, 104], [60, 120, 60, 170], [60, 228, 0, 228]], foot: 50, level: 168, colors: ["#ffb35c", "#b3430f"], inside: bubbles(8, 64, 136, 216, 60), shine: "M56 150Q52 168 60 188",
        behind: path("M110 78L232 128V142L110 92Z", "#fff", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round"') + path("M140 78L214 108L208 134L134 104Z", "#8fd4ff", 'stroke="' + INK + '" stroke-width="3.5" stroke-linejoin="round" fill-opacity=".8"') + line("M146 74l4-18M206 136l-4 18", INK, 6) + path("M62 250l12-28h52l12 28z", "#77838b", 'stroke="' + INK + '" stroke-width="3.5"'),
        front: rect(83, 48, 34, 17, "#c0894c", 'rx="4" stroke="' + INK + '" stroke-width="3.5"') + line("M100 48V10M100 96V60", "#ee2b24", 5) + rect(95, 4, 10, 50, "#fff", 'rx="5" stroke="' + INK + '" stroke-width="2.6"') + line("M100 46V20", "#ee2b24", 4) + circle(232, 150, 5, "#4cb2e8", 'class="rise" style="--up:44px;--s:1.1s"') + path("M206 176h60v64q0 10-10 10h-40q-10 0-10-10z", "#fff", 'fill-opacity=".62"') + path("M208 212h56v28q0 8-8 8h-40q-8 0-8-8z", "#a5dcf7") + path("M206 176h60v64q0 10-10 10h-40q-10 0-10-10z", "none", 'stroke="' + INK + '" stroke-width="3.5"') });
    }
  };
  function plain(i) { return glass({ half: [[54, 70], [54, 236], [54, 250, 40, 250], [0, 250]], level: 120, colors: [["#9be8d2", "#12a37f"], ["#ffd29b", "#f07b1d"], ["#c9c4ff", "#5b55d8"]][i % 3], rim: 1, inside: bubbles(6, 56, 144, 240, 120), shine: "M58 130V214" }); }

  Array.prototype.forEach.call(shelf.children, function (li, i) {
    var name = li.dataset.key.split("/")[1];
    li.querySelector(".glass").innerHTML = (GLASS[name] || function () { return plain(i); })();
    li.style.setProperty("--lean", (i % 2 ? 3 : -3) + "deg");
  });

  /* ---------- The title: letters filled with liquid ---------- */
  var word = document.getElementById("word");
  word.innerHTML = '<defs><clipPath id="wc"><text x="600" y="206" text-anchor="middle" textLength="1184" lengthAdjust="spacingAndGlyphs" font-family="\'Bagel Fat One\', \'Arial Rounded MT Bold\', sans-serif" font-size="252">Chemistry</text></clipPath><linearGradient id="wl" x1="0" x2="1"><stop offset="0" stop-color="#ff8a00"/><stop offset=".22" stop-color="#ee2b56"/><stop offset=".45" stop-color="#b41fd0"/><stop offset=".68" stop-color="#2f5bff"/><stop offset=".86" stop-color="#00a98a"/><stop offset="1" stop-color="#7ccf1f"/></linearGradient></defs><g clip-path="url(#wc)"><rect width="1200" height="270" fill="#ffffff"/><path id="wave2" fill="url(#wl)" opacity=".45"/><path id="wave" fill="url(#wl)"/><g id="wb"></g></g><text x="600" y="206" text-anchor="middle" textLength="1184" lengthAdjust="spacingAndGlyphs" font-family="\'Bagel Fat One\', \'Arial Rounded MT Bold\', sans-serif" font-size="252" fill="none" stroke="#123c3a" stroke-width="3" stroke-linejoin="round">Chemistry</text>';
  document.body.classList.add("drawn");
  var wave = document.getElementById("wave"), wave2 = document.getElementById("wave2"), wb = "";
  for (var i = 0; i < 26; i++) wb += circle(20 + (i * 47.3) % 1160, 240, 3 + i % 4 * 2, "#fff", 'opacity=".7" class="rise" style="--up:-150px;--s:' + (2 + (i * 0.37) % 2.4).toFixed(2) + "s;--d:-" + (i * 0.41).toFixed(2) + 's"');
  document.getElementById("wb").innerHTML = wb;

  /* ---------- Sloshing ---------- */
  liquids = Array.prototype.map.call(shelf.querySelectorAll(".liquid"), function (p, i) { return { p: p, y: +p.dataset.level, a: 0, v: 0, i: i, on: false }; });
  var tilt = 0, speed = 0;
  function surface(level, a, t, i) { var s = "M-20 270"; for (var k = 0; k <= 8; k++) { var x = -20 + k * 30; s += "L" + x + " " + (level + (x - 100) * a + Math.sin(k * 1.3 + t * 2.4 + i) * (1 + Math.abs(a) * 16)).toFixed(1); } return s + "L220 270Z"; }
  function swell(base, high, t, a) { var s = "M0 280"; for (var x = 0; x <= 1200; x += 30) s += "L" + x + " " + (base + Math.sin(x / 95 + t) * high + Math.sin(x / 41 - t * 1.7) * high * 0.4 + (x - 600) * a * 0.18).toFixed(1); return s + "L1200 280Z"; }
  function title(t) { wave.setAttribute("d", swell(112, 9 + Math.abs(tilt) * 60, t * 1.5, tilt)); wave2.setAttribute("d", swell(104, 11 + Math.abs(tilt) * 60, 2 - t * 1.1, tilt)); }
  if (calm) { title(0); return; }
  var eye = new IntersectionObserver(function (es) { es.forEach(function (e) { liquids.forEach(function (l) { if (l.li === e.target) l.on = e.isIntersecting; }); }); });
  liquids.forEach(function (l) { l.li = l.p.closest("li"); eye.observe(l.li); l.li.addEventListener("pointerenter", function (e) { l.v += (e.movementX > 0 ? 1 : -1) * 2.6; }); });
  addEventListener("pointermove", function (e) { var k = (e.movementX || 0) * 0.011; liquids.forEach(function (l) { if (l.on) l.v += k * (0.7 + (l.i % 5) * 0.12); }); speed += k * 0.5; }, { passive: true });
  var y0 = scrollY;
  addEventListener("scroll", function () { var k = Math.max(-1, Math.min(1, (scrollY - y0) * 0.008)); y0 = scrollY; liquids.forEach(function (l) { if (l.on) l.v += k * (l.i % 2 ? 1 : -1); }); }, { passive: true });
  var last = 0;
  (function loop(now) {
    requestAnimationFrame(loop);
    var dt = Math.min(0.033, (now - last) / 1000 || 0.016), t = now / 1000; last = now;
    liquids.forEach(function (l) { // each surface swings back like a spring
      if (!l.on) return;
      l.v += (-l.a * (70 + l.i % 7 * 9) - l.v * 1.7) * dt;
      l.a = Math.max(-0.5, Math.min(0.5, l.a + l.v * dt));
      l.p.setAttribute("d", surface(l.y, l.a, t, l.i));
    });
    speed += (-tilt * 40 - speed * 1.5) * dt; tilt = Math.max(-0.5, Math.min(0.5, tilt + speed * dt));
    if (scrollY < innerHeight) title(t);
  })(performance.now());
})();
