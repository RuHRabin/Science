/* Small comforts for module pages. learn.js loads this file by itself; module pages do not have to mention it.

   sliders    the part that is already set is filled, the value stands at the right, a double click brings the first value back
   facts      the facts card can be folded away on every screen
   switcher   the title opens a list of all modules of the subject, with the stars you have
   first aid  one hint on the very first visit: drag to look around */
(function () {
  "use strict";
  var L = window.Learn && Learn.parts;
  if (!L || !L.stage) return;
  var stage = L.stage, el = L.el, panel = stage.querySelector(".panel"), root = (document.currentScript && document.currentScript.src || "").replace(/assets\/comfort\.js.*$/, "");

  /* ---------- Sliders ---------- */
  var sliders = Array.prototype.slice.call(stage.querySelectorAll(".panel input[type=range]"));
  sliders.forEach(function (s) {
    var label = s.id && stage.querySelector('label[for="' + s.id + '"]'), out = label && label.querySelector("output");
    if (out && out.previousSibling && out.previousSibling.nodeType === 3 && !out.nextSibling) {
      out.previousSibling.nodeValue = out.previousSibling.nodeValue.replace(/:\s*$/, "");
      label.classList.add("split");
    }
    s.start = s.defaultValue;
    s.title = "Double-click to go back to the first value";
    s.addEventListener("dblclick", function () { if (s.value !== s.start) L.write(s, s.start); });
  });
  function fill() {
    sliders.forEach(function (s) {
      if (s.shown === s.value + s.max) return;
      s.shown = s.value + s.max;
      s.style.setProperty("--v", ((s.value - s.min) / ((s.max - s.min) || 1) * 100).toFixed(2) + "%");
    });
  }
  fill();
  stage.addEventListener("input", fill);
  setInterval(function () { if (!document.hidden) fill(); }, 250); // stories move the sliders, too

  /* ---------- The facts card ---------- */
  var card = stage.querySelector("#c-data") && stage.querySelector(".card"), title = card && card.querySelector("#c-title");
  if (title) {
    var fold = el("button", "card-fold");
    fold.type = "button";
    var set = function (small) {
      card.classList.toggle("mini", small);
      fold.innerHTML = L.icon(small ? "plus" : "minus");
      fold.title = small ? "Show the facts" : "Fold the facts";
      fold.setAttribute("aria-label", fold.title);
      fold.setAttribute("aria-expanded", String(!small));
    };
    fold.addEventListener("click", function () { set(!card.classList.contains("mini")); });
    set(false);
    card.insertBefore(fold, card.firstChild);
  }

  /* ---------- Module switcher ---------- */
  var h1 = stage.querySelector(".bar h1"), all = window.SCIENCE && SCIENCE.modules, subject = L.here.split("/")[0];
  if (h1 && all && subject) {
    var wrap = el("div", "switch"), open = el("button", "switch-open"), list = null;
    open.type = "button";
    open.innerHTML = L.icon("down");
    open.title = "All " + subject + " modules";
    open.setAttribute("aria-label", open.title);
    open.setAttribute("aria-expanded", "false");
    h1.parentNode.insertBefore(wrap, h1);
    wrap.appendChild(h1); wrap.appendChild(open);
    h1.addEventListener("click", function () { open.click(); });
    var show = function (yes) {
      open.setAttribute("aria-expanded", String(yes));
      if (!yes) { if (list) { list.remove(); list = null; } return; }
      var saved = L.load();
      list = el("nav", "switch-list");
      list.setAttribute("aria-label", subject + " modules");
      Object.keys(all).filter(function (k) { return k.split("/")[0] === subject; }).forEach(function (k) {
        var a = el("a"), n = saved[k] || {}, img = el("img");
        a.href = root + k + "/";
        img.src = root + "assets/cover/" + (k === "Math/parametric-surfaces" ? "surfaces" : k.split("/")[1]) + "-s.webp";
        img.alt = ""; img.loading = "lazy"; img.width = 72; img.height = 40;
        img.onerror = function () { img.style.visibility = "hidden"; };
        a.appendChild(img);
        a.appendChild(el("span", "", all[k].title));
        if (n.stars) a.appendChild(el("b", "", "★ " + n.stars));
        if (k === L.here) a.setAttribute("aria-current", "page");
        list.appendChild(a);
      });
      wrap.appendChild(list);
      var now = list.querySelector("[aria-current]");
      if (now) { list.scrollTop = now.offsetTop - 80; now.focus({ preventScroll: true }); }
    };
    open.addEventListener("click", function () { show(!list); });
    document.addEventListener("click", function (e) { if (list && !wrap.contains(e.target)) show(false); });
    wrap.addEventListener("keydown", function (e) { if (e.key === "Escape" && list) { e.stopPropagation(); show(false); open.focus(); } });
  }

  /* ---------- The very first visit ---------- */
  var canvas = stage.querySelector("canvas"), known = false;
  try { known = !!localStorage.getItem("science-hint"); } catch (e) { known = true; }
  if (canvas && !known && window.SceneKit && !location.search) {
    var touch = window.matchMedia && matchMedia("(pointer: coarse)").matches, tip = null, gone = function () {
      if (!tip) return;
      tip.classList.add("gone");
      setTimeout(function () { tip.remove(); }, 600);
      try { localStorage.setItem("science-hint", "1"); } catch (e) { /* private mode */ }
      clearInterval(wait);
    };
    var wait = setInterval(function () { // after the title card, and not during a story
      if (tip || stage.querySelector(".opening:not(.gone)") || stage.classList.contains("telling") || stage.querySelector(".ending")) return;
      tip = el("div", "look-hint");
      tip.setAttribute("aria-hidden", "true");
      tip.innerHTML = '<svg viewBox="0 0 48 48"><path d="M18 24V11.5a3 3 0 0 1 6 0V21m0-3.500a3 3 0 0 1 6 0V22m0-2.500a3 3 0 0 1 6 0V29c0 8-4.500 13-11.500 13-5.500 0-8.500-2.500-11-7l-4.700-8.300a3 3 0 0 1 5.200-3L18 27"/></svg>';
      tip.appendChild(el("span", "", touch ? "Drag to look around. Pinch to come closer." : "Drag to look around. Scroll to come closer."));
      stage.appendChild(tip);
      setTimeout(gone, 7000);
    }, 500);
    canvas.addEventListener("pointerdown", gone);
  }
  if (panel) panel.classList.add("ready");
})();
