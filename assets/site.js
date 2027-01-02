/* On every page: the search window ("/" or Ctrl+K) and offline support.
   Load it with defer. The lists it searches (catalog.js, glossary.js, activities.js) are only fetched when it is opened. */
(function () {
  "use strict";
  var root = document.currentScript.src.replace(/assets\/site\.js.*$/, "");

  /* ---------- Offline: sw.js keeps a copy of every page you open ---------- */
  if ("serviceWorker" in navigator && new URL(root).origin === location.origin) {
    addEventListener("load", function () { navigator.serviceWorker.register(root + "sw.js").catch(function () {}); });
  }

  /* ---------- Search window ---------- */
  function script(name) {
    return new Promise(function (done) {
      var s = document.createElement("script");
      s.src = root + "assets/" + name;
      s.onload = s.onerror = done;
      document.head.appendChild(s);
    });
  }
  var list = null, box = null, from = null;
  function gather() {
    if (list) return Promise.resolve();
    var need = [];
    if (!window.SCIENCE) need.push(script("catalog.js"));
    if (!window.GLOSSARY) need.push(script("glossary.js"));
    if (!window.ACTIVITIES) need.push(script("activities.js"));
    return Promise.all(need).then(function () {
      list = [];
      var add = function (kind, title, line, url, words) { list.push({ kind: kind, title: title, line: line, url: root + url, text: (title + " " + line + " " + (words || "")).toLowerCase(), name: title.toLowerCase() }); };
      var M = (window.SCIENCE || { modules: {} }).modules;
      Object.keys(M).forEach(function (k) { add(k.split("/")[0], M[k].title, M[k].line, k + "/", M[k].words); });
      add("Page", "All modules", "The home page with every module and the learning paths", "");
      add("Page", "Number Art", "Pictures drawn by numbers", "Art/", "gallery pi golden ratio primes");
      add("Page", "For teachers", "Ready-made activities with questions and answers", "Teach/", "lesson worksheet class school homework");
      add("Page", "Glossary", "Scientific words in plain language", "Glossary/", "definitions dictionary meaning");
      (window.ACTIVITIES || []).forEach(function (a) { add("Activity", a.title, a.goal, "Teach/#" + a.id, a.topic); });
      var G = window.GLOSSARY || {};
      Object.keys(G).forEach(function (k) { add("Word", k, G[k].d, "Glossary/#" + k.toLowerCase().replace(/[^a-z0-9]+/g, "-"), (G[k].also || []).join(" ")); });
    });
  }
  function find(q) {
    var words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return list.filter(function (x) { return x.kind !== "Word" && x.kind !== "Activity"; });
    return list.map(function (x) {
      var score = 0;
      for (var i = 0; i < words.length; i++) {
        var w = words[i], at = x.name.indexOf(w);
        if (at === 0) score += 6; else if (at > 0) score += x.name[at - 1] === " " ? 5 : 2; else if (x.text.indexOf(w) >= 0) score += 1; else return null;
      }
      return { x: x, s: score + (x.kind === "Word" || x.kind === "Activity" ? 0 : 1.5) };
    }).filter(Boolean).sort(function (a, b) { return b.s - a.s; }).slice(0, 14).map(function (r) { return r.x; });
  }
  function close() {
    if (!box) return;
    box.remove();
    box = null;
    if (from && from.isConnected) from.focus({ preventScroll: true });
  }
  function open() {
    if (box) return;
    from = document.activeElement;
    box = document.createElement("div");
    box.className = "finder-back";
    box.innerHTML = '<div class="finder-box" role="dialog" aria-modal="true" aria-label="Search">' +
      '<input type="search" placeholder="Search modules, words and activities" aria-label="Search" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="finder-list">' +
      '<ul id="finder-list" role="listbox"></ul><p class="finder-foot">Arrow keys to move, Enter to open, Esc to close</p></div>';
    // In full screen only the stage is visible, so the window has to live inside it.
    (document.fullscreenElement || document.body).appendChild(box);
    var input = box.querySelector("input"), ul = box.querySelector("ul"), at = 0;
    function mark(n) {
      var all = ul.querySelectorAll("li");
      if (!all.length) return;
      at = (n + all.length) % all.length;
      all.forEach(function (li, i) { li.setAttribute("aria-selected", String(i === at)); });
      input.setAttribute("aria-activedescendant", all[at].id);
      all[at].scrollIntoView({ block: "nearest" });
    }
    function draw() {
      if (!list) return;
      var hits = find(input.value);
      ul.textContent = "";
      hits.forEach(function (x, i) {
        var li = document.createElement("li"), a = document.createElement("a"), b = document.createElement("b"), s = document.createElement("span"), k = document.createElement("small");
        li.id = "finder-" + i;
        li.setAttribute("role", "option");
        a.href = x.url; a.tabIndex = -1;
        b.textContent = x.title; s.textContent = x.line; k.textContent = x.kind;
        a.appendChild(k); a.appendChild(b); a.appendChild(s);
        a.addEventListener("click", function () { setTimeout(close, 0); });
        li.appendChild(a); ul.appendChild(li);
      });
      if (!hits.length) ul.innerHTML = '<li class="finder-none">Nothing found. Try a simpler word.</li>';
      else mark(0);
    }
    input.addEventListener("input", draw);
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    box.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      else if (e.key === "ArrowDown") mark(at + 1);
      else if (e.key === "ArrowUp") mark(at - 1);
      else if (e.key === "Enter") { var a = ul.querySelectorAll("li a")[at]; if (a) a.click(); }
      else if (e.key === "Tab") input.focus();
      else { e.stopPropagation(); return; }
      e.preventDefault();
      e.stopPropagation();
    });
    input.focus();
    gather().then(draw);
  }
  addEventListener("keydown", function (e) {
    var typing = e.target.closest && e.target.closest("input, select, textarea");
    if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing && !e.ctrlKey && !e.metaKey && !e.altKey)) { e.preventDefault(); open(); }
  });

  function ready() {
    document.querySelectorAll("[data-find]").forEach(function (b) { b.title = "Search (/)"; b.addEventListener("click", open); });
    var bar = document.querySelector(".tools"), top = document.querySelector(".topbar, main > .top"), b = document.createElement("button");
    if (!bar && !top) return;
    b.type = "button";
    b.className = bar ? "tool icon find-tool" : "find-open";
    b.title = "Search (/)";
    b.setAttribute("aria-label", "Search the site");
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>' + (bar ? "" : "<span>Search</span>");
    b.addEventListener("click", open);
    if (bar) bar.insertBefore(b, bar.querySelector(".tool:not(.main)"));
    else { var picker = top.querySelector("[data-theme-picker]"); top.insertBefore(b, picker); }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ready); else ready();
  window.Finder = { open: open };
})();
