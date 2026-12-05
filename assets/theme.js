/* Theme picker for the contents, subject and gallery pages.
   Load it in <head> (not deferred) so the saved theme applies before the first paint.
   Any element with a data-theme-picker attribute is filled with swatch buttons.
   A "themechange" event is sent on window whenever the colours change. */
(function () {
  "use strict";
  var KEY = "science-theme";
  var THEMES = [
    { id: "auto", name: "Auto (follow system)", swatch: "linear-gradient(135deg, #eceff3 50%, #101722 50%)" },
    { id: "paper", name: "Paper", swatch: "#eceff3" },
    { id: "night", name: "Night", swatch: "#101722" },
    { id: "blueprint", name: "Blueprint", swatch: "#123a64" },
    { id: "chalk", name: "Chalkboard", swatch: "#243328" }
  ];
  var root = document.documentElement;

  function saved() {
    try { return localStorage.getItem(KEY) || "auto"; } catch (e) { return "auto"; }
  }
  function apply(id) {
    if (id === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", id);
  }
  function announce() {
    window.dispatchEvent(new Event("themechange"));
  }
  apply(saved());

  function build(box) {
    box.innerHTML = '<span class="label">Theme</span>';
    box.setAttribute("role", "group");
    box.setAttribute("aria-label", "Colour theme");
    THEMES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button";
      b.title = t.name;
      b.setAttribute("aria-label", t.name + " theme");
      b.style.setProperty("--swatch", t.swatch);
      b.dataset.theme = t.id;
      b.addEventListener("click", function () {
        try { localStorage.setItem(KEY, t.id); } catch (e) { /* private mode: theme lasts for this page only */ }
        apply(t.id);
        sync();
        announce();
      });
      box.appendChild(b);
    });
  }
  function sync() {
    var current = saved();
    if (!root.hasAttribute("data-theme")) current = "auto";
    document.querySelectorAll("[data-theme-picker] button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.dataset.theme === (root.getAttribute("data-theme") || "auto")));
    });
    return current;
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("[data-theme-picker]").forEach(build);
    sync();
  });
  // "Auto" follows the system setting live.
  if (window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var onChange = function () { if (!root.hasAttribute("data-theme")) announce(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
  }
  // Keep several open tabs in step.
  window.addEventListener("storage", function (e) {
    if (e.key === KEY) { apply(e.newValue || "auto"); sync(); announce(); }
  });
})();
