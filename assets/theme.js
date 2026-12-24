/* Theme menu for every page.
   Load it in <head> (not deferred) so the saved theme applies before the first paint.
   Any element with a data-theme-picker attribute is turned into the menu. The colours live in ui.css.
   A "themechange" event is sent on window whenever the colours change. */
(function () {
  "use strict";
  var KEY = "science-theme";
  // id, name, and three colours for the preview dots: page, text, accent
  var THEMES = [
    ["auto", "Auto", "#eceff3", "#101722", "#8ba6ee"],
    ["paper", "Paper", "#eceff3", "#16212f", "#2b4c9b"],
    ["book", "Old book", "#f4ead7", "#38291a", "#9a4a1c"],
    ["night", "Night", "#101722", "#e6ebf1", "#8ba6ee"],
    ["aurora", "Aurora", "#07131c", "#5ff0b8", "#a08bff"],
    ["ember", "Ember", "#18110f", "#ffad5c", "#e6575f"],
    ["blueprint", "Blueprint", "#123a64", "#ffffff", "#9fd3ff"],
    ["chalk", "Chalkboard", "#243328", "#f3f1e7", "#ffe08a"],
    ["contrast", "High contrast", "#000000", "#ffffff", "#ffd84a"]
  ];
  var root = document.documentElement;

  function known(id) { return THEMES.some(function (t) { return t[0] === id; }) ? id : "auto"; }
  function saved() {
    try { return known(localStorage.getItem(KEY)); } catch (e) { return "auto"; }
  }
  function apply(id) {
    if (id === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", id);
  }
  function current() { return known(root.getAttribute("data-theme") || "auto"); }
  function announce() { window.dispatchEvent(new Event("themechange")); }
  apply(saved());

  function dots(t) {
    var s = document.createElement("span");
    s.className = "theme-dots";
    s.setAttribute("aria-hidden", "true");
    t.slice(2).forEach(function (c) { var i = document.createElement("i"); i.style.background = c; s.appendChild(i); });
    return s;
  }

  function build(box) {
    var open = document.createElement("button"), menu = document.createElement("div");
    open.type = "button";
    open.className = "theme-open";
    open.setAttribute("aria-expanded", "false");
    menu.className = "theme-menu";
    menu.hidden = true;
    menu.setAttribute("role", "group");
    menu.setAttribute("aria-label", "Colour theme");
    THEMES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.dataset.theme = t[0];
      b.appendChild(dots(t));
      b.appendChild(document.createTextNode(t[1]));
      b.addEventListener("click", function () {
        try { localStorage.setItem(KEY, t[0]); } catch (e) { /* private mode: the theme lasts for this page only */ }
        apply(t[0]);
        sync();
        announce();
      });
      menu.appendChild(b);
    });
    function show(yes) { menu.hidden = !yes; open.setAttribute("aria-expanded", String(yes)); }
    open.addEventListener("click", function () { show(menu.hidden); });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) show(false); });
    box.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { e.stopPropagation(); show(false); open.focus(); } });
    box.innerHTML = "";
    box.appendChild(open);
    box.appendChild(menu);
  }

  function sync() {
    var id = current(), t = THEMES.filter(function (x) { return x[0] === id; })[0];
    document.querySelectorAll(".theme-open").forEach(function (b) {
      b.innerHTML = "";
      b.appendChild(dots(t));
      b.appendChild(document.createTextNode("Theme: " + t[1]));
    });
    document.querySelectorAll(".theme-menu button").forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.theme === id)); });
  }

  // Also used by learn.js, which adds the menu to module pages.
  window.ScienceTheme = { mount: function (box) { box.classList.add("theme-picker"); build(box); sync(); } };

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-theme-picker]").forEach(window.ScienceTheme.mount);
  });
  // "Auto" follows the system setting live.
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () { if (!root.hasAttribute("data-theme")) announce(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  // Keep several open tabs in step.
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) { apply(known(e.newValue)); sync(); announce(); }
  });
})();
