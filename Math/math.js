/* Packs the lessons of the Math page into a "perfect" squared rectangle: a rectangle made of squares that all have different sizes.
   Method: R. L. Brooks, C. A. B. Smith, A. H. Stone and W. T. Tutte, "The dissection of rectangles into squares" (1940).
   A planar network of equal resistors is solved with Kirchhoff's laws. Each wire becomes a square whose side is its current. */
(function () {
  "use strict";
  var list = document.getElementById("squares"), again = document.getElementById("again"), items = Array.prototype.slice.call(list.children), N = items.length, best = null, W = 0;

  // Found beforehand by letting the search below run for longer: width, height, then x, y and side of each of the 28 squares.
  // They are only used while the page has 27 lessons and a title. With any other number, the browser searches by itself.
  var WIDE = [
    [1984751,1275541,1520870,811660,463881,1519981,464770,117880,918332,875375,149490,775097,875375,143235,0,0,516915,1408851,582650,229010,1169008,923679,351862,1637861,464770,346890,355232,516915,161683,355232,678598,193549,937331,0,582650,0,516915,355232,548781,904914,112620,661401,1018610,256931,403394,1017534,258007,918332,1024865,250676,403394,872147,145387,0,872147,403394,516915,420416,258182,516915,0,420416,1067822,923679,101186,775097,582650,292725,1067822,582650,341029,1408851,811660,112019,548781,678598,226316,1519981,0,464770,775097,420416,162234,661401,904914,113696],
    [1033882,679475,301586,0,176786,485919,344781,113332,804607,398861,51339,657592,272264,71757,377889,301586,48497,540150,168238,117442,0,0,301586,301586,176786,124800,478372,115008,61778,478372,0,115008,485919,290550,54231,599251,474119,205356,540150,285680,59101,599251,285680,58341,729349,398861,75258,0,301586,377889,729349,272264,126597,593380,0,168238,855946,272264,177936,657592,168238,104026,761618,0,272264,804607,450200,229275,377889,350083,108030,426386,176786,113764,377889,458113,221362,426386,290550,59533,599251,344021,130098,540150,115008,53230],
    [2063489,1158735,485854,865941,292794,479821,0,369998,387722,571920,294021,1156139,769828,133529,1289668,769828,98225,1289668,868053,290682,1387893,0,675596,1580350,675596,483139,912705,538074,243434,681743,769036,96905,681743,538074,230962,387722,865941,98132,0,479821,387722,0,867543,291192,291192,867543,96530,778648,769036,134057,1034290,781508,121849,912705,781508,121585,291192,964073,194662,0,0,479821,1034290,903357,255378,681743,369998,168076,479821,369998,201922,1387893,675596,192457,778648,903093,255642,1156139,538074,231754,849819,0,538074,387722,479821,92099],
    [183823,108992,33523,21792,11731,111770,56236,19297,82082,52635,8736,34358,44419,23462,33523,0,21792,78602,40419,12216,0,0,33523,34358,33523,10896,0,33523,34358,131067,56236,52756,57820,76897,7693,97608,75533,33459,127587,0,56236,82082,61371,15526,0,67881,41111,87168,0,40419,55315,0,31853,57820,31853,20782,41111,67881,16709,57820,52635,24262,41111,84590,24402,45254,31853,12566,97608,61371,14162,45254,21792,10061,65513,76897,32095,90818,40419,20952,78602,31853,8566,111770,40419,15817],
    [1738617,1244344,1427531,400297,311086,830556,430104,150920,1205656,356844,132664,1338320,400297,89211,0,551372,393456,299516,944828,93940,551372,0,430104,1338320,0,400297,1205656,489508,221875,0,0,551372,0,944828,299516,981476,356844,224180,551372,430104,279184,830556,956124,86880,611300,709288,219256,716096,1043004,201340,830556,581024,375100,716096,928544,114460,393456,551372,157916,505092,927132,106208,393456,927132,111636,505092,1033340,211004,917436,956124,288220,393456,709288,217844,299516,1038768,205576,1205656,711383,532961,981476,0,356844,611300,928544,104796],
    [531449,315535,78191,77248,25435,77248,0,50870,78191,102683,52756,270950,0,105443,254681,199246,116289,232977,67470,37973,326780,155056,44190,103626,50870,24492,77248,50870,26378,130947,75362,50928,370970,155056,160479,181875,96967,51102,203480,67470,29497,130947,126290,29149,203480,0,67470,232977,199246,21704,326780,105443,49613,232977,105443,93803,376393,0,155056,181875,75362,21605,0,77248,78191,0,0,77248,160096,220950,94585,160096,126290,21779,160096,148069,72881,128118,0,75362,0,155439,160096,103626,75362,27321],
    [1099709,605018,583240,188197,175856,196640,279460,64459,196640,97918,48557,391672,131105,77417,835304,0,264405,147279,0,97918,196640,146475,132985,147279,97918,49361,391672,0,131105,518131,364053,240965,0,0,147279,0,147279,196640,469089,298944,49042,329625,208522,139464,583240,124330,63867,261099,347986,257032,329625,146475,62047,759096,264405,340613,522777,124330,60463,245197,0,146475,759096,188197,76208,647107,0,188197,522777,0,124330,0,343919,261099,518131,298944,65109,469089,184793,114151,469089,131105,53688,261099,279460,68526],
    [1806884,1084155,1336245,470639,181531,796755,172650,84720,1410199,652170,107577,708825,172650,87930,708825,0,172650,1230345,832024,252131,1230345,652170,179854,448245,0,260580,635910,746325,337830,973740,827550,256605,1336245,0,470639,1517776,470639,289108,448245,260580,187665,973740,746325,81225,1410199,759747,72277,796755,257370,164055,635910,260580,160845,635910,421425,324900,960810,178035,98700,0,448245,635910,1059510,0,276735,1482476,759747,324408,881475,0,178035,0,0,448245,960810,276735,375435,881475,178035,79335,960810,652170,94155,1054965,652170,175380]
  ], TALL = [
    [209427,593400,150345,89503,59082,119924,0,89503,119924,89503,30421,71514,477620,22133,81744,389088,39151,95663,169159,46595,72449,169159,23214,71514,428239,49381,72282,192373,23381,72282,215754,48901,124337,303998,85090,0,264655,81840,81744,346495,42593,0,192373,72282,0,499753,93647,121183,215754,88244,0,119924,72449,81840,303998,42497,0,428239,71514,142258,148585,67169,121684,148585,20574,0,346495,81744,93647,477620,115780,81840,264655,39343,120895,389088,88532,121684,119924,28661,0,0,119924,72449,119924,49235],
    [220965,615418,116622,183377,104343,0,0,109518,67167,452207,38290,105457,346750,28239,67167,490497,28877,109518,0,111447,0,346750,105457,149035,111447,71930,74666,245764,41956,0,519374,96044,68072,109518,41446,46148,177590,21924,133696,287720,87269,116622,150964,32413,0,452207,67167,46148,199514,24224,0,272084,74666,48346,245764,26320,0,177590,46148,70372,199514,46250,0,223738,48346,105457,374989,115508,0,109518,68072,48346,223738,22026,96044,490497,124921,68072,150964,48550,109518,111447,39517,74666,287720,59030],
    [3552,10253,2028,1524,504,1962,9014,351,2046,6037,355,2016,4080,375,1217,5649,388,1605,4044,411,1425,8828,537,2016,2544,1536,0,4044,1605,2391,4080,1161,1962,7424,1590,2313,9014,1239,1605,5241,796,1962,6866,558,0,8828,1425,2401,5241,1151,2532,1524,1020,0,5649,1217,0,2028,2016,2520,6392,1032,0,0,2028,2028,0,1524,2016,2028,516,1605,4455,786,1425,9365,888,1217,6037,829,0,6866,1962,2046,6392,474],
    [673367,1861753,458521,1264656,63084,395457,657628,277910,0,530725,261180,229702,372344,158381,432927,1175978,88678,0,1222641,284912,521605,1175978,151762,251824,935538,181103,432927,935538,240440,301023,0,372344,261180,657628,134277,388083,372344,285284,354200,1542586,319167,178912,1116641,106000,354200,1438265,104321,0,0,301023,0,1043729,178912,178912,1043729,72912,284912,1438265,69288,0,1507553,354200,251824,791905,143633,284912,1264656,173609,0,301023,229702,458521,1327740,214846,229702,301023,71321,284912,1116641,148015,0,791905,251824,261180,530725,126903],
    [589245,1796849,243756,325092,142275,243756,467367,101481,134594,771558,68116,200604,1332962,137925,0,0,325092,386031,264153,203214,0,325092,243756,0,771558,134594,0,1533566,263283,200604,1470887,62679,134594,839674,66478,331009,711375,258236,202710,568848,142527,338685,969611,250560,325092,0,264153,0,1332962,200604,0,1107224,225738,338529,1220171,250716,201072,969611,137613,0,568848,202710,0,906152,201072,225738,1220171,112791,202710,711375,128299,345237,467367,244008,325092,264153,60939,263283,1470887,325962,201072,839674,129937,225738,1107224,112947],
    [787326,2076863,538183,1077714,249143,0,1709867,366996,246423,344583,98160,302028,1410257,155622,275741,985692,177232,246423,442743,148263,275741,1162924,98509,0,0,344583,366996,1565879,90654,344583,0,442743,452973,1077714,85210,452973,985692,92022,0,344583,246423,0,591006,394686,223008,1486859,79020,366996,1656533,420330,225426,1261433,148824,0,1486859,223008,0,1261433,225426,394686,835383,150309,394686,442743,392640,544995,835383,242331,457650,1326857,329676,223008,1565879,143988,374250,1326857,83400,0,985692,275741,374250,1162924,163933,225426,1410257,76602],
    [459939,1577945,229632,613402,230307,302664,1214932,157275,0,550910,229632,268279,253927,191660,0,780542,166465,166465,843709,103298,158097,206012,47915,166465,780542,63167,0,1323744,254201,0,1129892,193852,206012,0,253927,0,0,206012,229632,550910,62492,254201,1323744,48463,0,947007,182885,182885,1033885,96007,193852,1129892,85040,278892,1033885,181047,254201,1372207,205738,292124,445587,167815,0,206012,158097,186801,445587,105323,269763,843709,190176,158097,253927,110182,182885,947007,86878,193852,1214932,108812,0,364109,186801,186801,364109,81478],
    [559464,1591211,331596,577492,53200,311004,1054772,93816,311004,1397048,54297,305592,0,253872,0,1365776,225435,0,305592,206880,305592,253872,51720,365301,1397048,194163,206880,305592,150432,331596,630692,80088,404820,993944,154644,225435,1365776,85569,206880,456024,56448,357312,253872,202152,0,512472,198308,0,710780,343992,343992,778472,215472,0,1054772,311004,411684,630692,147780,198308,512472,65020,384796,456024,174668,343992,710780,67692,263328,456024,121468,0,0,305592,311004,1148588,248460,198308,577492,133288,225435,1451345,139866,343992,993944,60828]
  ];

  /* A random planar network with the wanted number of wires: points in a square, joined without crossings. */
  function network(edges) {
    var V = Math.round(edges * (0.44 + Math.random() * 0.13)) + 1, P = [], i, j, k, all = [], E = [];
    for (i = 0; i < V; i++) P.push([Math.random(), Math.random()]);
    for (i = 0; i < V; i++) for (j = i + 1; j < V; j++) all.push([i, j, (P[i][0] - P[j][0]) * (P[i][0] - P[j][0]) + (P[i][1] - P[j][1]) * (P[i][1] - P[j][1])]);
    all.sort(function (a, b) { return a[2] - b[2]; }); // shortest first
    function side(a, b, c) { return (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]) > 0; }
    for (k = 0; k < all.length; k++) {
      var a = all[k][0], b = all[k][1], ok = true;
      for (i = 0; ok && i < E.length; i++) { var c = E[i][0], d = E[i][1]; if (c !== a && c !== b && d !== a && d !== b && side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b)) ok = false; }
      if (ok) E.push([a, b]);
    }
    if (E.length < edges) return null;
    var deg = new Array(V).fill(0);
    E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
    while (E.length > edges) { // take wires away, but leave at least three at every point
      var pick = [];
      E.forEach(function (e, n) { if (deg[e[0]] > 3 && deg[e[1]] > 3) pick.push(n); });
      if (!pick.length) return null;
      k = pick[Math.floor(Math.random() * pick.length)];
      deg[E[k][0]]--; deg[E[k][1]]--; E.splice(k, 1);
    }
    for (i = 0; i < V; i++) if (deg[i] < 3) return null;
    return { V: V, P: P, E: E };
  }
  function solve(g, pole, least) { // returns the squares, or null if two are equal or one is smaller than wanted
    var V = g.V, E = g.E, A = [], i, j, k, u0 = E[pole][0], v0 = E[pole][1], det = 1;
    for (i = 0; i < V; i++) A.push(new Float64Array(V + 1));
    E.forEach(function (e, n) { if (n === pole) return; A[e[0]][e[0]]++; A[e[1]][e[1]]++; A[e[0]][e[1]]--; A[e[1]][e[0]]--; });
    // voltage 0 at one pole, one unit of current goes in at the other
    for (i = 0; i < V; i++) { A[i][u0] = 0; A[u0][i] = 0; } A[u0][u0] = 1; A[v0][V] = 1;
    for (i = 0; i < V; i++) {
      var p = i; for (j = i + 1; j < V; j++) if (Math.abs(A[j][i]) > Math.abs(A[p][i])) p = j;
      if (Math.abs(A[p][i]) < 1e-9) return null;
      if (p !== i) { var t = A[p]; A[p] = A[i]; A[i] = t; det = -det; }
      det *= A[i][i];
      for (j = i + 1; j < V; j++) { var f = A[j][i] / A[i][i]; if (f) for (k = i; k <= V; k++) A[j][k] -= f * A[i][k]; }
    }
    var U = new Float64Array(V);
    for (i = V - 1; i >= 0; i--) { var s = A[i][V]; for (j = i + 1; j < V; j++) s -= A[i][j] * U[j]; U[i] = s / A[i][i]; }
    // times the number of spanning trees, all currents are whole numbers
    det = Math.round(Math.abs(det));
    var I = E.map(function (e, n) { return n === pole ? 0 : Math.round((U[e[1]] - U[e[0]]) * det); }), sizes = I.filter(function (x, n) { return n !== pole; }).map(Math.abs), set = new Set(sizes);
    if (set.has(0) || set.size < sizes.length || Math.min.apply(null, sizes) < (least || 0) * Math.sqrt(det * Math.abs(Math.round((U[v0] - U[u0]) * det)))) return null;
    // the faces of the drawing, walked around one by one, give the positions from left to right
    var around = [], faceOf = {}, faces = 0;
    for (i = 0; i < V; i++) around.push([]);
    E.forEach(function (e, n) { [[e[0], e[1]], [e[1], e[0]]].forEach(function (h) { around[h[0]].push([h[1], n, Math.atan2(g.P[h[1]][1] - g.P[h[0]][1], g.P[h[1]][0] - g.P[h[0]][0])]); }); });
    around.forEach(function (a) { a.sort(function (x, y) { return x[2] - y[2]; }); });
    E.forEach(function (e) { [[e[0], e[1]], [e[1], e[0]]].forEach(function (h) {
      var a = h[0], b = h[1];
      if (faceOf[a + "," + b] !== undefined) return;
      while (faceOf[a + "," + b] === undefined) {
        faceOf[a + "," + b] = faces;
        var r = around[b], q = r.findIndex(function (x) { return x[0] === a; }), c = r[(q + r.length - 1) % r.length][0];
        a = b; b = c;
      }
      faces++;
    }); });
    var X = new Array(faces), start = faceOf[u0 + "," + v0], queue = [start];
    X[start] = 0;
    var links = []; for (i = 0; i < faces; i++) links.push([]);
    E.forEach(function (e, n) { if (n === pole) return; var l = faceOf[e[0] + "," + e[1]], r = faceOf[e[1] + "," + e[0]]; links[l].push([r, I[n]]); links[r].push([l, -I[n]]); });
    while (queue.length) { var f0 = queue.pop(); links[f0].forEach(function (l) { if (X[l[0]] === undefined) { X[l[0]] = X[f0] + l[1]; queue.push(l[0]); } }); }
    var sq = [];
    E.forEach(function (e, n) { if (n === pole) return; var l = X[faceOf[e[0] + "," + e[1]]], r = X[faceOf[e[1] + "," + e[0]]]; sq.push({ x: Math.min(l, r), y: Math.round(Math.min(U[e[0]], U[e[1]]) * det), s: Math.abs(I[n]) }); });
    var x0 = Math.min.apply(null, sq.map(function (q) { return q.x; })), y0 = Math.min.apply(null, sq.map(function (q) { return q.y; })), w = 0, h = 0, area = 0, d = 0;
    sq.forEach(function (q) { q.x -= x0; q.y -= y0; w = Math.max(w, q.x + q.s); h = Math.max(h, q.y + q.s); area += q.s * q.s; });
    if (area !== w * h) return null; // the proof that nothing overlaps and nothing is missing
    sq.forEach(function (q) { var a = q.s, b = d; while (b) { var m = a % b; a = b; b = m; } d = a; });
    sq.forEach(function (q) { q.x /= d; q.y /= d; q.s /= d; });
    return { sq: sq, w: w / d, h: h / d };
  }
  function turn(r) { return { w: r.h, h: r.w, sq: r.sq.map(function (q) { return { x: q.y, y: q.x, s: q.s }; }) }; }
  function crosses(g, a, b) { // would a new wire from a to b cross an old one?
    var P = g.P;
    function side(a, b, c) { return (P[b][0] - P[a][0]) * (P[c][1] - P[a][1]) - (P[b][1] - P[a][1]) * (P[c][0] - P[a][0]) > 0; }
    return g.E.some(function (e) { var c = e[0], d = e[1]; if ((c === a && d === b) || (c === b && d === a)) return true; return c !== a && c !== b && d !== a && d !== b && side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b); });
  }
  function change(g) { // take one wire away and put it somewhere else
    var h = { V: g.V, P: g.P, E: g.E.slice() }, deg = new Array(g.V).fill(0), k, a, b;
    h.E.splice(Math.floor(Math.random() * h.E.length), 1);
    for (k = 0; k < 60; k++) { a = Math.floor(Math.random() * g.V); b = Math.floor(Math.random() * g.V); if (a !== b && !crosses(h, a, b)) { h.E.push([a, b]); break; } }
    if (k === 60) return null;
    h.E.forEach(function (e) { deg[e[0]]++; deg[e[1]]++; });
    return Math.min.apply(null, deg) < 3 ? null : h;
  }
  function rate(g, goal) { // the best rectangle of a network, over all places where the battery could be
    var top = { v: -1 };
    for (var k = 0; k < g.E.length; k++) {
      var r = solve(g, k, top.v);
      if (!r) continue;
      if (Math.abs(Math.log(r.w / r.h / goal)) > Math.abs(Math.log(r.h / r.w / goal))) r = turn(r);
      var v = Math.min.apply(null, r.sq.map(function (q) { return q.s; })) / Math.sqrt(r.w * r.h) * Math.exp(-1.6 * Math.abs(Math.log(r.w / r.h / goal)));
      if (v > top.v) top = { v: v, r: r };
    }
    return top;
  }
  function search(ms, goal) { // start somewhere, improve wire by wire, start again when nothing gets better
    var end = performance.now() + ms, top = { v: -1 }, now = null, mine = null, stuck = 0;
    while (performance.now() < end || (top.v < 0 && performance.now() < end + 1500)) {
      if (!now || stuck > 130) { now = network(N + 1); stuck = 0; if (!now) continue; mine = rate(now, goal); }
      else { var g = change(now); stuck++; if (!g) continue; var r = rate(g, goal); if (r.v > mine.v) { now = g; mine = r; stuck = 0; } }
      if (mine.v > top.v) top = mine;
    }
    return top.r;
  }
  function goal() { var w = list.clientWidth; return w > 800 ? w / Math.max(620, innerHeight * 0.94) : w > 500 ? 0.75 : 0.3; }

  /* ---------- Put the lessons into the squares ---------- */
  var order = items.map(function (li) { // the title gets the largest square, long words get large ones
    var t = li.querySelector("strong"), text = t ? t.textContent : "", long = t ? Math.max.apply(null, text.split(/\s+/).map(function (w) { return w.length; })) : 99;
    return { li: li, key: long + text.length * 0.3 };
  }).sort(function (a, b) { return b.key - a.key; });
  var ink = document.createRange();
  function place() {
    var w = list.clientWidth, k = w / best.w;
    W = w;
    list.style.height = Math.round(best.h * k) + "px";
    best.sq.slice().sort(function (a, b) { return b.s - a.s; }).forEach(function (q, i) {
      var o = order[i], s = q.s * k, st = o.li.style, n = o.li.querySelector(".side");
      st.left = q.x * k + "px"; st.top = q.y * k + "px"; st.width = st.height = s + "px";
      st.setProperty("--s", s + "px");
      o.li.classList.toggle("small", s < 245);
      o.li.classList.toggle("tiny", s < 84);
      for (var f = Math.min(44, s / 4.2), t = o.li.querySelector("strong"), a = o.li.querySelector("a"); t; f *= 0.93) { // as large as fits
        st.setProperty("--f", f.toFixed(1) + "px");
        ink.selectNodeContents(t);
        var size = ink.getBoundingClientRect();
        if (f < 7 || (size.width <= s - Math.max(8, s * 0.1) && size.height < s * 0.76 && t.offsetTop > s * 0.1)) break;
      }
      if (n) n.textContent = q.s.toLocaleString("en");
    });
  }
  var shown = {};
  function find(ms) {
    var pool = list.clientWidth > 800 ? WIDE : list.clientWidth <= 500 ? TALL : [], key = pool === WIDE ? "w" : "t", r, left;
    shown[key] = shown[key] || [];
    left = N === 28 ? pool.filter(function (p) { return shown[key].indexOf(p) < 0; }) : [];
    if (left.length) {
      var p = left[Math.floor(Math.random() * left.length)];
      shown[key].push(p);
      r = { w: p[0], h: p[1], sq: [] };
      for (var i = 2; i < p.length; i += 3) r.sq.push({ x: p[i], y: p[i + 1], s: p[i + 2] });
    } else r = search(ms, goal());
    if (!r) return; // the plain grid stays
    best = r;
    // Turn it so that the largest square, with the title, comes first
    var big = r.sq.reduce(function (a, b) { return b.s > a.s ? b : a; });
    if (big.x * 2 + big.s > r.w) r.sq.forEach(function (q) { q.x = r.w - q.x - q.s; });
    if (big.y * 2 + big.s > r.h) r.sq.forEach(function (q) { q.y = r.h - q.y - q.s; });
    document.body.classList.add("packed");
    place();
  }
  list.classList.add("still");
  find(300);
  setTimeout(function () { list.classList.remove("still"); }, 100);
  again.hidden = !best;
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (best) place(); });
  again.addEventListener("click", function () { find(500); list.scrollIntoView({ block: "start", behavior: "smooth" }); });
  var wide = innerWidth > 800;
  addEventListener("resize", function () { if (!best || list.clientWidth === W) return; if ((innerWidth > 800) !== wide) { wide = innerWidth > 800; find(200); } else place(); });
})();
