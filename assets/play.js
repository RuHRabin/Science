/* The playful layer of every module page: missions with stars, "What if" buttons, simple panels and cinema mode.
   learn.js loads this file and missions.js by itself; module pages do not have to mention them.

   A mission in missions.js looks like this:
     { t: "Carry 20 tonnes into orbit", hint: "…", ok: s => s.v("pay") >= 20 && s.is("In orbit"), how: { pay: 22, clock: 600 } }
   ok gets a small reader: v(id) number of a control, on(id) checkbox, tab(group) pressed button, d(label) first number in the
   facts card, txt(label) its text, is(words) whether the title of the card contains these words.
   how is one way to solve it. The "Show me" button uses it, and .github/scripts/try_missions.js checks that it works.
   In how, the id of a button presses it (a number: so many times). hands: true marks a mission that only quick fingers can
   solve; the script plays those with the keyboard. */
(function () {
  "use strict";
  var L = window.Learn && Learn.parts, ALL = window.MISSIONS;
  if (!L || !L.stage || !ALL) return;
  var stage = L.stage, me = ALL[L.here], el = L.el, calm = L.calm, panel = stage.querySelector(".panel");

  /* ---------- What a mission can read ---------- */
  function row(label) {
    var dt = Array.prototype.filter.call(stage.querySelectorAll(".card dt"), function (t) { return t.textContent.trim() === label; })[0];
    return dt ? dt.nextElementSibling.textContent : "";
  }
  var see = {
    v: function (id) { var c = document.getElementById(id); return c ? parseFloat(c.value) : NaN; },
    txt: row,
    text: function (id) { var c = document.getElementById(id); return c ? (c.value !== undefined ? c.value : c.textContent) : ""; },
    on: function (id) { var c = document.getElementById(id); return !!c && c.checked; },
    tab: function (id) { var g = document.getElementById(id); return g ? L.pressed(g) : -1; },
    d: function (label) { var m = row(label).replace(/,/g, "").replace(/−/g, "-").match(/-?\d+(\.\d+)?/); return m ? +m[0] : NaN; },
    is: function (words) { var t = document.getElementById("c-title"); return !!t && t.textContent.toLowerCase().indexOf(words.toLowerCase()) >= 0; }
  };
  function solved(g) { try { return !!g.ok(see); } catch (e) { return false; } }
  function apply(set) {
    Object.keys(set).forEach(function (id) { var g = document.getElementById(id); if (g && g.getAttribute("role") === "group") L.press(g, set[id]); });
    Object.keys(set).forEach(function (id) {
      var c = document.getElementById(id);
      if (!c || c.getAttribute("role") === "group") return;
      if (c.tagName === "BUTTON") for (var i = 0; i < Math.max(1, +set[id]); i++) c.click(); else L.write(c, set[id]);
    });
  }

  /* ---------- Simple panels: the main controls first, the rest behind one button ---------- */
  var fold = null;
  (function () {
    if (!panel || panel.dataset.simple === "off") return;
    var boxes = [panel].concat(Array.prototype.slice.call(panel.querySelectorAll("[data-for]"))), extra = 0, keep = me && me.main;
    boxes.forEach(function (box) {
      var kids = Array.prototype.slice.call(box.children), units = [];
      kids.forEach(function (k, i) {
        if (k.tagName !== "LABEL") return;
        var inside = k.querySelector("input"), c = inside || document.getElementById(k.htmlFor);
        if (c && c.parentNode === (inside ? k : box)) units.push({ id: c.id, parts: inside ? [k] : [k, c] });
      });
      var show = units.filter(function (u, i) { return keep ? keep.indexOf(u.id) >= 0 : i < 3; }), rest = units.filter(function (u) { return show.indexOf(u) < 0; });
      if (rest.length < 2 && !keep) return;
      rest.forEach(function (u) { extra++; u.parts.forEach(function (p) { p.classList.add("extra"); }); });
    });
    if (!extra) return;
    fold = el("button", "fold");
    fold.type = "button";
    function set(open) { panel.classList.toggle("all", open); fold.textContent = open ? "Fewer controls" : "More controls"; fold.setAttribute("aria-expanded", String(open)); }
    fold.addEventListener("click", function () { set(!panel.classList.contains("all")); });
    fold.open = function () { set(true); };
    set(new URLSearchParams(location.search).toString().split("&").some(function (p) { var c = document.getElementById(p.split("=")[0]); return c && c.closest(".extra, .extra + *") && c.classList.contains("extra"); }));
    panel.appendChild(fold);
  })();
  function reveal(ids) { if (fold && ids.some(function (id) { var c = document.getElementById(id); return c && (c.classList.contains("extra") || c.closest(".extra")); })) fold.open(); }

  /* ---------- Confetti ---------- */
  function party(big) {
    if (calm) return;
    var c = el("canvas", "party"), x = c.getContext("2d"), w = c.width = stage.clientWidth, h = c.height = stage.clientHeight, bits = [], t0 = performance.now(), css = getComputedStyle(stage).getPropertyValue("--beam").trim() || "#8ba6ee";
    var tones = [css, "#ffd27a", "#ffffff", "#ff9a86", "#7fe0c0"];
    for (var i = 0; i < (big ? 170 : 80); i++) { var a = -Math.PI / 2 + (Math.random() - 0.5) * 1.5, v = (0.55 + Math.random() * 0.75) * h; bits.push([w / 2 + (Math.random() - 0.5) * w * (big ? 0.7 : 0.2), h * 0.86, Math.cos(a) * v, Math.sin(a) * v, Math.random() * 6, 4 + Math.random() * 6, tones[i % 5], Math.random() * 9 - 4.5]); }
    stage.appendChild(c);
    (function draw(now) {
      var t = (now - t0) / 1000;
      x.clearRect(0, 0, w, h);
      bits.forEach(function (b) {
        x.save();
        x.translate(b[0] + b[2] * t * 0.6, b[1] + b[3] * t + h * 0.62 * t * t);
        x.rotate(b[4] + b[7] * t);
        x.globalAlpha = Math.max(0, 1 - t / 2.4);
        x.fillStyle = b[6];
        x.fillRect(-b[5] / 2, -b[5] / 4 * Math.abs(Math.cos(t * 7 + b[4])) - 1, b[5], b[5] / 2);
        x.restore();
      });
      if (t < 2.4 && c.isConnected) requestAnimationFrame(draw); else c.remove();
    })(t0);
  }

  /* ---------- Cinema mode ---------- */
  var cinema = null;
  function movie(yes) {
    if (yes === !!cinema) return;
    if (yes) {
      cinema = el("button", "cinema-exit", "Press Esc or tap to leave cinema mode");
      cinema.type = "button";
      cinema.addEventListener("click", function () { movie(false); });
      stage.appendChild(cinema);
      stage.classList.add("cinema");
      if (window.SceneKit && SceneKit.roam) SceneKit.roam(0.09);
      if (document.fullscreenEnabled && !document.fullscreenElement) stage.requestFullscreen().catch(function () {});
      cinema.focus({ preventScroll: true });
    } else {
      cinema.remove(); cinema = null;
      stage.classList.remove("cinema");
      if (window.SceneKit && SceneKit.roam) SceneKit.roam(0);
      if (document.fullscreenElement) document.exitFullscreen();
    }
  }
  document.addEventListener("keydown", function (e) {
    if (cinema && e.key === "Escape") { movie(false); return; }
    if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input, select, textarea") && !stage.classList.contains("telling")) movie(!cinema);
  });
  document.addEventListener("fullscreenchange", function () { if (cinema && !document.fullscreenElement) movie(false); });
  L.item("film", "Cinema mode (C)", function () { movie(true); });

  window.Play = { party: party, start: null, check: function () { return me ? me.goals.map(solved) : []; }, apply: apply, movie: movie };
  if (!me) { document.dispatchEvent(new Event("play-ready")); return; }

  /* ---------- Missions ---------- */
  var goals = me.goals, got = (L.load()[L.here] || {}).got || [], now = 0, touched = false, box = null, ui = {};
  function count() { return goals.filter(function (g, i) { return got[i]; }).length; }
  var tool = L.button("star", "Missions", function () { box ? shut() : open(); }, "mode star-tool");
  var label = el("span", "mode-count", "");
  tool.appendChild(document.createTextNode("Missions"));
  tool.appendChild(label);
  L.modes.insertBefore(tool, L.modes.querySelector(".read-tool"));
  function mark() {
    label.textContent = count() + "/" + goals.length;
    tool.setAttribute("aria-label", "Missions: " + count() + " of " + goals.length + " stars");
    tool.classList.toggle("full", count() === goals.length);
  }
  function first() { for (var i = 0; i < goals.length; i++) if (!got[i]) return i; return 0; }
  function show(i) {
    now = i;
    var g = goals[i], done = count() === goals.length;
    ui.stars.forEach(function (s, k) { s.classList.toggle("won", !!got[k]); s.setAttribute("aria-current", String(k === i)); s.setAttribute("aria-label", "Mission " + (k + 1) + (got[k] ? ", solved" : "")); });
    ui.kicker.textContent = got[i] ? (done ? "All solved. You are now: " + me.badge : "Solved") : "Mission " + (i + 1) + " of " + goals.length;
    ui.text.textContent = g.t;
    ui.hint.textContent = "";
    ui.help.hidden = false; ui.help.textContent = "Hint";
    ui.next.hidden = !got[i] || done;
  }
  function open() {
    if (box) return;
    box = el("section", "missions keep");
    box.setAttribute("aria-label", "Missions");
    var head = el("div", "missions-head"), line = el("div", "missions-stars");
    ui.stars = goals.map(function (g, i) {
      var s = el("button", "mission-star");
      s.type = "button";
      s.innerHTML = L.icon("star");
      s.addEventListener("click", function () { show(i); });
      line.appendChild(s);
      return s;
    });
    head.appendChild(line);
    ui.kicker = head.appendChild(el("p", "missions-kicker"));
    head.appendChild(L.button("close", "Close the missions", shut));
    box.appendChild(head);
    ui.text = box.appendChild(el("p", "missions-text"));
    ui.hint = box.appendChild(el("p", "missions-hint"));
    ui.text.setAttribute("aria-live", "polite"); ui.hint.setAttribute("aria-live", "polite");
    var rowBox = el("div", "missions-row");
    ui.help = el("button", "", "Hint");
    ui.help.type = "button";
    ui.help.addEventListener("click", function () { // first a hint, then the solution
      if (!ui.hint.textContent) { ui.hint.textContent = goals[now].hint; ui.help.textContent = "Show me"; reveal(Object.keys(goals[now].how)); }
      else { touched = false; reveal(Object.keys(goals[now].how)); apply(goals[now].how); ui.hint.textContent = goals[now].hands ? "Everything is ready. The rest is up to your fingers." : "Like this. Now change something, and then do it yourself for the star."; ui.help.hidden = true; shown = true; }
    });
    ui.next = el("button", "go", "Next mission");
    ui.next.type = "button";
    ui.next.addEventListener("click", function () { show(first()); });
    rowBox.appendChild(ui.next); rowBox.appendChild(ui.help);
    if (me.tries && me.tries.length) {
      rowBox.appendChild(el("span", "missions-if", "What if…"));
      me.tries.forEach(function (t) {
        var b = el("button", "try", t[0]);
        b.type = "button";
        b.addEventListener("click", function () { touched = false; reveal(Object.keys(t[1])); apply(t[1]); });
        rowBox.appendChild(b);
      });
    }
    box.appendChild(rowBox);
    stage.appendChild(box);
    stage.classList.add("playing");
    if (window.ResizeObserver) new ResizeObserver(function () { if (box) stage.style.setProperty("--missions", box.offsetHeight + "px"); }).observe(box);
    if (panel && innerWidth > 760) panel.open = true;
    show(first());
    dispatchEvent(new Event("resize"));
  }
  function shut() { if (box) { box.remove(); box = null; stage.classList.remove("playing"); dispatchEvent(new Event("resize")); } }
  // A star counts only if the reader did something. After "Show me" the settings must first be changed.
  var shown = false;
  ["input", "pointerup", "keyup", "click"].forEach(function (n) {
    stage.addEventListener(n, function (e) { if (e.isTrusted && !e.target.closest(".missions, .story, .bar, .opening")) touched = true; }, true);
  });
  setInterval(function () {
    if (document.hidden || !touched || stage.classList.contains("telling")) return;
    goals.forEach(function (g, i) {
      if (got[i]) return;
      var yes = solved(g);
      if (shown && i === now) { if (!yes) shown = false; return; }
      if (!yes || (box && i !== now) || (!box && i !== first())) return;
      got[i] = 1;
      L.save({ got: got, stars: count(), goals: goals.length });
      mark();
      party(count() === goals.length);
      if (!box) L.toast("Star! " + g.t); else show(i);
    });
  }, 400);
  mark();
  window.Play.start = open;
  window.Play.stop = shut;
  document.dispatchEvent(new Event("play-ready"));
})();
