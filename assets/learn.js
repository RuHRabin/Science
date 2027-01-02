/* Learning tools for module pages. Needs ui.css, module.css, theme.js and catalog.js.
   Load it after the stage and the article, and before the module's own script.

   Learn.intro({ title, line })                       title card shown on the first visit
   Learn.story([{ title, text, set, tab, run }], opts) guided story that drives the page's own controls
       set: { controlId: value }   tab: [groupId, index]   run: function called when the step opens
       opts.start / opts.end: called when the story opens and closes
   Learn.quiz([{ q, a: [...], right: 0, why }])       short quiz at the end of the article

   It also adds the bar with Explore, Story, Missions and Read, the toolbar (hide panels, full screen, and a menu with start again, copy link, save picture and
   embed), a "Details" button for the facts card on phones, explanations for words from glossary.js, the theme menu and "Up next".
   Progress is kept in this browser only (localStorage) and is never sent anywhere. */
(function () {
  "use strict";
  var stage = document.querySelector(".stage"), article = document.querySelector(".article") || document.querySelector("main");
  var root = (document.currentScript.src || "").replace(/assets\/learn\.js.*$/, "");
  var here = (location.pathname.match(/(Physics|Chemistry|Biology|Math)\/[^\/]+/) || [""])[0];
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var params = new URLSearchParams(location.search);
  var KEY = "science-progress";

  var MOVED = { "Chemistry/dna": "Biology/dna", "Chemistry/blood-oxygen": "Biology/blood-oxygen" }; // progress from before the move is kept
  function load() {
    try {
      var all = JSON.parse(localStorage.getItem(KEY)) || {};
      for (var old in MOVED) if (all[old] && !all[MOVED[old]]) { all[MOVED[old]] = all[old]; delete all[old]; }
      return all;
    } catch (e) { return {}; }
  }
  function save(change) {
    if (!here) return;
    try {
      var all = load();
      all[here] = Object.assign({}, all[here], change);
      all.last = here;
      localStorage.setItem(KEY, JSON.stringify(all));
    } catch (e) { /* private mode: nothing is remembered */ }
  }
  var before = load()[here];
  save({ seen: 1 });

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var ICON = {
    play: '<path d="M7 4.5v15l12-7.5z" fill="currentColor"/>', link: '<path d="M9.5 14.5l5-5M8 11l-2.5 2.5a3.5 3.5 0 0 0 5 5L13 16M11 8l2.5-2.5a3.5 3.5 0 0 1 5 5L16 13"/>',
    eye: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.6"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>', close: '<path d="M6 6l12 12M18 6L6 18"/>', pause: '<path d="M8 5v14M16 5v14"/>',
    star: '<path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 17l-5.4 2.9 1.1-6.1L3.2 9.6l6.1-.8z"/>', film: '<path d="M4 6h16v12H4zM8 6v12M16 6v12M4 10h4M4 14h4M16 10h4M16 14h4"/>',
    plus: '<path d="M12 6v12M6 12h12"/>', minus: '<path d="M6 12h12"/>', down: '<path d="M6.5 9.500l5.500 5.500 5.500-5.500"/>', hand: '<path d="M9.500 12V6a1.500 1.500 0 0 1 3 0v5m0-1.500a1.500 1.500 0 0 1 3 0V12m0-1a1.500 1.500 0 0 1 3 0v4c0 3.500-2 5.500-5.500 5.500-2.500 0-4-1-5.300-3.200L5.500 13.500a1.500 1.500 0 0 1 2.600-1.500l1.400 2"/>', book: '<path d="M12 6.500C10 5 7 4.500 4 4.800v13c3-.3 6 .2 8 1.700 2-1.500 5-2 8-1.700v-13c-3-.3-6 .2-8 1.700zM12 6.500v13"/>',
    find: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>', more: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3"/>', reset: '<path d="M5 5v5h5M5.6 10A7.5 7.5 0 1 1 4.5 14"/>', photo: '<path d="M4 8h3.5L9 5.5h6L16.5 8H20v11H4z"/><circle cx="12" cy="13" r="3.3"/>',
    back: '<path d="M14.5 5.5L8 12l6.5 6.5"/>', next: '<path d="M9.5 5.5L16 12l-6.5 6.5"/>', voice: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9a4 4 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
    mute: '<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5zM15.5 9.500l5 5M20.500 9.500l-5 5"/>'
  };
  function icon(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON[name] + "</svg>"; }
  function button(name, label, onClick, cls) {
    var b = el("button", "tool " + (cls || "icon"));
    b.type = "button";
    b.innerHTML = icon(name);
    b.title = label;
    b.setAttribute("aria-label", label);
    b.addEventListener("click", onClick);
    return b;
  }

  // When the page's own script has run. (The load event would wait for all the photographs of the scene.)
  function ready(fn) { if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn); else setTimeout(fn, 0); }

  /* ---------- Links that remember the controls ---------- */
  function inputs() { return Array.prototype.slice.call(stage.querySelectorAll(".panel select[id], .panel input[id][type=range], .panel input[id][type=checkbox], .panel input[id][type=text]")); }
  function read(i) { return i.type === "checkbox" ? (i.checked ? "1" : "0") : i.value; }
  function write(i, v) {
    if (i.type === "checkbox") { if (i.checked === (v === true || v === "1" || v === 1)) return; i.checked = !i.checked; }
    else i.value = v;
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.dispatchEvent(new Event("change", { bubbles: true }));
  }
  function groups() { return Array.prototype.slice.call(stage.querySelectorAll(".panel [role=group][id]")); }
  function pressed(g) { return Array.prototype.findIndex.call(g.querySelectorAll("button"), function (b) { return b.getAttribute("aria-pressed") === "true"; }); }
  function press(g, k) { var b = g.querySelectorAll("button")[k]; if (b && b.getAttribute("aria-pressed") !== "true") b.click(); }
  function link() {
    var u = document.querySelector('link[rel="canonical"]'), q = new URLSearchParams();
    groups().forEach(function (g) { q.set(g.id, pressed(g)); });
    inputs().forEach(function (i) { q.set(i.id, read(i)); });
    return (u ? u.href : location.href.split(/[?#]/)[0]) + "?" + q.toString();
  }
  var first = null; // how the page looked when it opened
  function reset() {
    if (!first) return;
    first.tabs.forEach(function (t) { press(t[0], t[1]); });
    first.inputs.forEach(function (i) { if (i[0].type === "checkbox" || i[0].value !== i[1]) write(i[0], i[1]); });
    if (window.SceneKit && SceneKit.home) SceneKit.home();
    toast("Back to the start");
  }
  if (stage) ready(function () {
    var start = inputs();
    start.sort(function (a, b) { return (b.tagName === "SELECT") - (a.tagName === "SELECT"); });
    first = { tabs: groups().map(function (g) { return [g, pressed(g)]; }), inputs: start.map(function (i) { return [i, read(i)]; }) };
    groups().forEach(function (g) { if (params.has(g.id)) press(g, +params.get(g.id)); });
    var list = inputs();
    list.filter(function (i) { return i.tagName === "SELECT"; }).concat(list.filter(function (i) { return i.tagName !== "SELECT"; }))
      .forEach(function (i) { if (params.has(i.id)) write(i, params.get(i.id)); });
    if (params.has("story") && begin) begin();
  });
  function toast(text) {
    var t = el("div", "toast", text);
    t.setAttribute("role", "status");
    stage.appendChild(t);
    setTimeout(function () { t.remove(); }, 2600);
  }

  /* ---------- Toolbar ---------- */
  var tools = null, modes = null, stopStory = null, begin = null, item = function () {};
  if (stage && stage.querySelector(".bar")) {
    tools = el("div", "tools");
    var hide = button("eye", "Hide or show the panels (H)", function () { hide.setAttribute("aria-pressed", String(stage.classList.toggle("clean"))); }, "icon show");
    hide.setAttribute("aria-pressed", "false");
    tools.appendChild(hide);
    addEventListener("keydown", function (e) {
      if ((e.key === "h" || e.key === "H") && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest("input, select, textarea")) hide.click();
    });
    // Sound: always in sight, because the panel with the check box is folded on phones. The two always agree.
    if (window.Sound) {
      var loud = document.querySelector("#loud, #listen"), ear = button("mute", "Turn the sound on", function () {
        var yes = !Sound.live;
        if (loud) write(loud, yes); else if (yes) Sound.on(); else Sound.off();
        if (yes) { Sound.bell(660, 0.12); toast("Sound is on. Too quiet? Turn up the volume of your device."); }
      }, "icon ear");
      Sound.changed(function (yes) {
        ear.innerHTML = icon(yes ? "voice" : "mute");
        ear.title = yes ? "Turn the sound off" : "Turn the sound on";
        ear.setAttribute("aria-pressed", String(yes));
      });
      ear.setAttribute("aria-pressed", "false");
      ear.setAttribute("aria-label", "Sound");
      tools.appendChild(ear);
    }
    if (document.fullscreenEnabled) tools.appendChild(button("full", "Full screen", function () {
      if (document.fullscreenElement) document.exitFullscreen(); else stage.requestFullscreen().catch(function () {});
    }));
    // The four ways to use a page. On phones they form a bar at the bottom, where the thumb is.
    modes = el("nav", "modes");
    modes.setAttribute("aria-label", "What do you want to do?");
    var roam = button("hand", "Explore on your own", function () { if (stopStory) stopStory(); if (window.Play && Play.stop) Play.stop(); stage.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }, "mode explore-tool");
    roam.appendChild(document.createTextNode("Explore"));
    modes.appendChild(roam);
    if (article) {
      var read_ = button("book", "Read the article", function () { if (stopStory) stopStory(); article.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); }, "mode read-tool");
      read_.appendChild(document.createTextNode("Read"));
      modes.appendChild(read_);
    }
    stage.appendChild(modes);
    // Everything else sits in one menu, with words next to the icons.
    var wrap = el("div", "more"), menu = el("div", "more-menu"), more = button("more", "More", function () { openMenu(menu.hidden); });
    more.setAttribute("aria-expanded", "false");
    menu.hidden = true;
    var openMenu = function (yes) { menu.hidden = !yes; more.setAttribute("aria-expanded", String(yes)); };
    item = function (name, label, act) {
      var b = button(name, label, function () { openMenu(false); act(); }, "item");
      b.appendChild(document.createTextNode(label));
      b.removeAttribute("aria-label");
      menu.insertBefore(b, menu.querySelector("[data-embed], .more-keys")); // embed and the key list stay at the end
    };
    item("find", "Search the site", function () { if (window.Finder) Finder.open(); });
    item("eye", "Hide panels", function () { hide.click(); });
    menu.querySelectorAll(".item").forEach(function (b) { b.classList.add("phone"); }); // wider screens have buttons for these two
    if (stage.querySelector(".panel")) {
      item("reset", "Start again", reset);
      item("link", "Copy link to this view", function () {
        var url = link(), fail = function () { window.prompt("Copy this link:", url); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { toast("Link to this view copied"); }, fail);
        else fail();
      });
    }
    if (window.SceneKit) item("photo", "Save as picture", function () {
      if (!SceneKit.photograph) return;
      SceneKit.photograph(function (blob) {
        var a = el("a"), url = URL.createObjectURL(blob);
        a.download = (here.split("/")[1] || "science") + ".png";
        a.href = url;
        a.click();
        setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
        toast("Picture saved");
      });
    });
    if (window.Real) (function () { // three qualities; the page opens again with the same settings
      var NAMES = { auto: "automatic", best: "best", fast: "fast" }, ORDER = ["auto", "best", "fast"];
      item("full", "Picture quality: " + NAMES[Real.quality], function () {
        try { localStorage.setItem("science-quality", ORDER[(ORDER.indexOf(Real.quality) + 1) % 3]); } catch (e) { return toast("This browser does not remember settings here"); }
        location.href = location.pathname + link().replace(/^[^?]*/, "");
      });
    })();
    var slot = el("span");
    slot.setAttribute("data-embed", "tool item embed-btn");
    slot.addEventListener("click", function () { openMenu(false); });
    menu.appendChild(slot);
    var keysLine = el("p", "more-keys", "Keys: / search, H hide panels, C cinema");
    menu.appendChild(keysLine);
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) openMenu(false); });
    wrap.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { e.stopPropagation(); openMenu(false); more.focus(); } });
    wrap.appendChild(more); wrap.appendChild(menu); tools.appendChild(wrap);
    stage.querySelector(".bar").appendChild(tools);

    // Phones: the facts card is folded to its title, and this button opens it.
    var card = stage.querySelector("#c-data") && stage.querySelector(".card");
    if (card) {
      var details = el("button", "card-more", "Details");
      details.type = "button";
      details.setAttribute("aria-expanded", "false");
      details.addEventListener("click", function () {
        var full = card.classList.toggle("full");
        details.textContent = full ? "Close" : "Details";
        details.setAttribute("aria-expanded", String(full));
        window.dispatchEvent(new Event("resize"));
      });
      card.insertBefore(details, card.firstChild);
    }
  }

  /* ---------- Title card ---------- */
  function intro(o) {
    if (before || params.toString() || !stage) return;
    var box = el("div", "opening"), row = el("div", "opening-row");
    // Every word is a piece of its own, so that looks.css can arrange them
    var title = el("h2"), words = o.title.split(" "), half = null, turn = Math.ceil(words.length / 2), parted = document.body.dataset.opening === "split";
    words.forEach(function (w, i) {
      if (parted && (i === 0 || i === turn)) { half = el("span", "half"); title.appendChild(half); }
      var s = el("span", "w", w);
      s.style.setProperty("--i", i);
      (half || title).appendChild(s);
      (half || title).appendChild(document.createTextNode(" "));
    });
    box.appendChild(title);
    box.appendChild(el("p", "", o.line));
    function leave() { box.classList.add("gone"); setTimeout(function () { box.remove(); }, 900); }
    if (begin) {
      var play = button("play", "Play the story", function () { leave(); begin(); }, "main");
      play.appendChild(document.createTextNode("Play the story"));
      row.appendChild(play);
    }
    var own = el("button", "tool", "Play and explore");
    own.type = "button";
    own.addEventListener("click", function () { leave(); if (window.Play && Play.start) Play.start(); });
    row.appendChild(own);
    box.appendChild(row);
    stage.insertBefore(box, stage.querySelector(".bar").nextSibling);
  }

  /* ---------- Guided story ---------- */
  function story(steps, opts) {
    opts = opts || {};
    if (!stage || !tools) return;
    var box = null, k = 0, playing = false, talk = false, waited = false, spent = 0, last = 0, timer = 0, bars = [], ui = {}, from = null;

    var start = button("play", "Play the guided story", function () { box ? end() : begin(); }, "mode story-tool");
    start.appendChild(document.createTextNode("Story"));
    modes.insertBefore(start, modes.children[1] || null);
    stopStory = function () { end(); };

    function seconds(s) { return Math.max(7, (s.title + " " + s.text).split(/\s+/).length * 0.38 + 2.5); }
    function show(n) {
      k = Math.max(0, Math.min(steps.length - 1, n));
      spent = 0;
      var s = steps[k];
      ui.title.textContent = s.title;
      ui.text.textContent = s.text;
      ui.box.scrollTop = 0;
      ui.count.textContent = (k + 1) + " of " + steps.length;
      ui.back.disabled = k === 0;
      bars.forEach(function (b, i) { b.style.width = i < k ? "100%" : "0"; b.parentNode.parentNode.setAttribute("aria-current", i === k ? "step" : "false"); });
      // Settings add up from step to step, so jumping straight to a step gives the same picture as playing up to it.
      var tabs = {}, all = {};
      steps.slice(0, k + 1).forEach(function (x) { if (x.tab) tabs[x.tab[0]] = x.tab[1]; Object.assign(all, x.set); });
      for (var g in tabs) press(document.getElementById(g), tabs[g]);
      for (var id in all) { var c = document.getElementById(id); if (c && (c.type === "checkbox" || c.value !== String(all[id]))) write(c, all[id]); }
      if (s.run) s.run();
      say();
    }
    function good(v) { return (/natural|premium|enhanced|neural/i.test(v.name) ? 4 : 0) + (/samantha|daniel|google/i.test(v.name) ? 2 : 0) + (/^en.(US|GB)/i.test(v.lang) ? 1 : 0); }
    function say() {
      if (!window.speechSynthesis) return;
      speechSynthesis.cancel();
      if (!talk) return;
      if (!speechSynthesis.getVoices().length && !waited) { // Android loads its voices late
        waited = true;
        var once = function () { speechSynthesis.removeEventListener("voiceschanged", once); clearTimeout(late); if (box && talk) say(); }, late = setTimeout(once, 1500);
        speechSynthesis.addEventListener("voiceschanged", once);
        return;
      }
      var u = new SpeechSynthesisUtterance(steps[k].title + ". " + steps[k].text), at = k;
      // Only voices installed on the device: online voices would send the text to a server.
      var own = speechSynthesis.getVoices().filter(function (v) { return v.localService && /^en/i.test(v.lang); }).sort(function (a, b) { return good(b) - good(a); })[0];
      if (!own) { talk = false; ui.voice.setAttribute("aria-pressed", "false"); toast("No offline English voice on this device"); return; }
      u.voice = own;
      u.rate = 0.98;
      u.onend = function () { if (box && at === k && playing) spent = Math.max(spent, seconds(steps[k]) - 1.2); };
      speechSynthesis.speak(u);
    }
    function play(yes) {
      playing = yes;
      ui.play.innerHTML = icon(yes ? "pause" : "play");
      ui.play.setAttribute("aria-label", yes ? "Pause" : "Play");
      ui.play.title = yes ? "Pause (space)" : "Play (space)";
      last = performance.now();
    }
    function tick() {
      var now = performance.now(), dt = Math.min(0.3, (now - last) / 1000);
      last = now;
      if (!playing || document.hidden) return;
      spent += dt;
      var full = seconds(steps[k]);
      if (talk && window.speechSynthesis && speechSynthesis.speaking) spent = Math.min(spent, full - 0.5);
      bars[k].style.width = Math.min(100, 100 * spent / full) + "%";
      if (spent >= full) { if (k < steps.length - 1) show(k + 1); else play(false); }
    }
    function keys(e) {
      if (e.target.closest && e.target.closest("input, select, textarea")) return;
      if (e.key === "Escape") end();
      else if (e.key === "ArrowRight") { if (k < steps.length - 1) show(k + 1); else end(true); }
      else if (e.key === "ArrowLeft") show(k - 1);
      else if (e.key === " " && !(e.target.closest && e.target.closest("button"))) play(!playing);
      else return;
      e.preventDefault();
      e.stopPropagation();
    }
    function end(finished) {
      if (!box) return;
      clearInterval(timer);
      if (window.speechSynthesis) speechSynthesis.cancel();
      document.removeEventListener("keydown", keys, true);
      stage.classList.remove("telling");
      box.remove();
      box = null;
      if (k === steps.length - 1) save({ story: 1 });
      if (opts.end) opts.end();
      if (from && from.isConnected) from.focus({ preventScroll: true });
      if (finished === true) after();
    }
    begin = function () {
      if (box) return;
      from = start;
      stage.classList.remove("clean");
      if (hide) hide.setAttribute("aria-pressed", "false");
      stage.scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" });
      stage.classList.add("telling");
      if (opts.start) opts.start();
      box = el("section", "story");
      box.setAttribute("aria-label", "Guided story");
      var line = el("div", "story-steps");
      bars = steps.map(function (s, i) {
        var b = el("button"), t = el("i"), f = el("b");
        b.type = "button";
        b.title = s.title;
        b.setAttribute("aria-label", "Step " + (i + 1) + ": " + s.title);
        b.addEventListener("click", function () { show(i); });
        t.appendChild(f); b.appendChild(t); line.appendChild(b);
        return f;
      });
      ui.box = el("div", "story-text");
      ui.box.setAttribute("aria-live", "polite");
      ui.title = ui.box.appendChild(el("h2"));
      ui.text = ui.box.appendChild(el("p"));
      var row = el("div", "story-row");
      ui.count = row.appendChild(el("span", "count"));
      if (window.speechSynthesis) {
        ui.voice = row.appendChild(button("voice", "Read aloud", function () { talk = !talk; ui.voice.setAttribute("aria-pressed", String(talk)); say(); }));
        ui.voice.setAttribute("aria-pressed", "false");
        speechSynthesis.getVoices(); // some browsers load the list only when asked
      }
      ui.back = row.appendChild(button("back", "Back (left arrow)", function () { show(k - 1); }));
      ui.play = row.appendChild(button("pause", "Pause", function () { play(!playing); }));
      ui.next = row.appendChild(button("next", "Next (right arrow)", function () { if (k < steps.length - 1) show(k + 1); else end(true); }));
      row.appendChild(button("close", "End the story (Esc)", function () { end(); }));
      box.appendChild(line); box.appendChild(ui.box); box.appendChild(row);
      stage.appendChild(box);
      document.addEventListener("keydown", keys, true);
      show(0);
      play(!calm); // with reduced motion the reader turns the pages
      ui.next.focus({ preventScroll: true });
      timer = setInterval(tick, 100);
    };
  }

  /* ---------- After the story: what to do next ---------- */
  function after() {
    var box = el("section", "ending keep"), row = el("div", "opening-row"), game = window.Play && Play.start, next = window.SCIENCE && SCIENCE.modules[here] && SCIENCE.modules[here].next[0];
    box.setAttribute("aria-label", "What next?");
    function add(text, act, cls) { var b = el("button", "tool " + (cls || ""), text); b.type = "button"; b.addEventListener("click", function () { box.remove(); act(); }); row.appendChild(b); return b; }
    box.appendChild(el("h2", "", "Now it is your turn"));
    box.appendChild(el("p", "", game ? "You have seen how it works. Can you solve the missions?" : "You have seen how it works. Try it yourself."));
    var lead = game ? add("Play the missions", function () { Play.start(); }, "main") : add("Try it", function () {}, "main");
    if (document.getElementById("quiz")) add("Check yourself", function () { document.getElementById("quiz").scrollIntoView({ block: "start", behavior: calm ? "auto" : "smooth" }); });
    if (next) { var a = el("a", "tool", "Next: " + SCIENCE.modules[next].title); a.href = root + next + "/"; row.appendChild(a); }
    box.appendChild(row);
    box.addEventListener("keydown", function (e) { if (e.key === "Escape") box.remove(); });
    stage.appendChild(box);
    if (game) Play.party();
    lead.focus({ preventScroll: true });
  }

  /* ---------- Quiz ---------- */
  function quiz(list) {
    if (!article) return;
    var box = el("section", "quiz"), done = 0, good = 0;
    box.id = "quiz";
    function fill() {
      done = good = 0;
      box.innerHTML = "";
      box.appendChild(el("h2", "", "Check yourself"));
      var line = box.appendChild(el("p", "", list.length + " quick questions. Every answer is explained."));
      line.setAttribute("aria-live", "polite");
      list.forEach(function (item, n) {
        var f = el("fieldset"), answers = el("div", "answers"), why = el("p", "why");
        f.appendChild(el("legend", "", (n + 1) + ". " + item.q));
        why.setAttribute("aria-live", "polite");
        item.a.forEach(function (text, i) {
          var b = el("button", "", text);
          b.type = "button";
          b.addEventListener("click", function () {
            var all = answers.querySelectorAll("button");
            all.forEach(function (x) { x.disabled = true; });
            all[item.right].classList.add("right");
            if (i !== item.right) b.classList.add("wrong"); else good++;
            why.textContent = (i === item.right ? "Right. " : "Not quite. ") + item.why;
            if (++done < list.length) return;
            line.textContent = "You got " + good + " of " + list.length + ".";
            var old = (load()[here] || {}).quiz || 0;
            save({ quiz: Math.max(old, good), of: list.length });
            if (good === list.length) { line.textContent += " Perfect!"; if (window.Play) Play.party(); }
            var again = el("button", "again", "Try again");
            again.type = "button";
            again.addEventListener("click", function () { fill(); box.scrollIntoView({ block: "start" }); });
            box.appendChild(again);
          });
          answers.appendChild(b);
        });
        f.appendChild(answers);
        f.appendChild(why);
        box.appendChild(f);
      });
    }
    fill();
    // Just before the small print, so it follows the explanations.
    var small = Array.prototype.filter.call(article.querySelectorAll("h2"), function (h) { return /^(Simplifications|Data|Orbital data|Sources|Images and models)/.test(h.textContent); })[0];
    article.insertBefore(box, small || null);
  }

  /* ---------- Theme menu and "Up next" ---------- */
  if (article && window.ScienceTheme && !document.querySelector("[data-theme-picker]")) {
    var reading = el("div", "reading"), picker = el("div");
    reading.appendChild(picker);
    article.insertBefore(reading, article.firstChild);
    window.ScienceTheme.mount(picker);
  }
  /* ---------- Words that explain themselves ---------- */
  function explain() {
    var G = window.GLOSSARY, body = document.querySelector(".article");
    if (!G || !body) return;
    var names = {}, all = [];
    Object.keys(G).forEach(function (k) { [k].concat(G[k].also || []).forEach(function (n) { names[n.toLowerCase()] = k; all.push(n); }); });
    all.sort(function (a, b) { return b.length - a.length; });
    var test = new RegExp("(^|[^\\w-])(" + all.map(function (n) { return n.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"); }).join("|") + ")(?![\\w-])", "i"), used = {}, count = 0;
    var walk = document.createTreeWalker(body, NodeFilter.SHOW_TEXT, null), nodes = [], n;
    while ((n = walk.nextNode())) if (n.parentNode.closest("p, li, td") && !n.parentNode.closest("a, button, h2, .quiz, .formula, .reading, em, code")) nodes.push(n);
    nodes.forEach(function (node) {
      if (count >= 24) return;
      var m = test.exec(node.data);
      while (m && count < 24) {
        var key = names[m[2].toLowerCase()], at = m.index + m[1].length;
        if (used[key]) { // already explained above: look further on in the same text
          node = node.splitText(at + m[2].length);
        } else {
          used[key] = true; count++;
          var word = node.splitText(at), rest = word.splitText(m[2].length), b = el("button", "term", m[2]);
          b.type = "button";
          b.dataset.term = key;
          b.setAttribute("aria-expanded", "false");
          word.parentNode.replaceChild(b, word);
          node = rest;
        }
        m = test.exec(node.data);
      }
    });
    var tip = null, owner = null;
    function shut() { if (tip) { tip.remove(); owner.setAttribute("aria-expanded", "false"); tip = owner = null; } }
    body.addEventListener("click", function (e) {
      var b = e.target.closest(".term"), same = b && b === owner;
      if (tip && tip.contains(e.target)) return;
      shut();
      if (!b || same) return;
      var g = G[b.dataset.term];
      owner = b;
      b.setAttribute("aria-expanded", "true");
      tip = el("span", "term-tip");
      tip.setAttribute("role", "status");
      tip.appendChild(el("span", "", g.d));
      if (g.see && g.see !== here && window.SCIENCE && SCIENCE.modules[g.see]) {
        var a = el("a", "", "See it in " + SCIENCE.modules[g.see].title);
        a.href = root + g.see + "/";
        tip.appendChild(a);
      }
      body.appendChild(tip);
      var w = b.getBoundingClientRect(), page = body.getBoundingClientRect(), left = Math.max(12, Math.min(w.left - 16, document.documentElement.clientWidth - tip.offsetWidth - 12));
      tip.style.left = left - page.left + "px";
      tip.style.top = w.bottom - page.top + 8 + "px";
    });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && tip) { var o = owner; shut(); o.focus(); } });
    document.addEventListener("click", function (e) { if (!body.contains(e.target)) shut(); });
  }
  if (document.querySelector(".article")) addEventListener("load", explain);

  var me = window.SCIENCE && window.SCIENCE.modules[here];
  if (me && article) {
    var nav = el("nav", "upnext"), cards = el("ul", "cards");
    nav.setAttribute("aria-label", "Up next");
    nav.appendChild(el("h2", "", "Up next"));
    me.next.forEach(function (path) {
      var m = window.SCIENCE.modules[path], subject = path.split("/")[0], li = el("li"), a = el("a", "mcard");
      a.href = root + path + "/";
      a.style.setProperty("--c", "var(--" + subject.toLowerCase() + ")");
      a.dataset.look = path.split("/")[1]; // the card wears the typeface and the colours of its lesson (looks.css)
      var pic = el("span", "mcard-pic"), img = el("img"), text = el("span", "mcard-text");
      img.loading = "lazy"; img.alt = ""; img.width = 720; img.height = 405;
      img.src = root + "assets/cover/" + path.split("/")[1] + "-s.webp";
      pic.appendChild(img);
      text.appendChild(el("strong", "", m.title));
      text.appendChild(el("span", "mcard-line", m.line));
      text.appendChild(el("span", "mcard-meta", subject));
      a.appendChild(pic); a.appendChild(text); li.appendChild(a); cards.appendChild(li);
    });
    nav.appendChild(cards);
    article.parentNode.insertBefore(nav, article.nextSibling);
  }

  // What play.js needs. It is loaded after the module's own script, so that all controls are ready.
  var parts = { here: here, stage: stage, get tools() { return tools; }, get modes() { return modes; }, calm: calm, el: el, icon: icon, button: button, item: function (a, b, c) { item(a, b, c); }, toast: toast, load: load, save: save, write: write, press: press, pressed: pressed };
  if (stage && tools) ready(function () {
    var list = ["comfort.js", "missions.js", "play.js"];
    (function more() { var n = list.shift(); if (!n) return; var s = el("script"); s.src = root + "assets/" + n; s.onload = more; document.head.appendChild(s); })();
  });

  window.Learn = { parts: parts, intro: intro, story: story, quiz: quiz, link: stage ? link : null, begin: function () { if (begin) begin(); } };
})();
