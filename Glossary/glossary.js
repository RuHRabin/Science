(function () {
  "use strict";
  var list = document.getElementById("list"), find = document.getElementById("find"), thumbs = document.getElementById("thumbs"), from = document.getElementById("from"), to = document.getElementById("to"), rows = [], parts = {};
  Object.keys(GLOSSARY).sort(function (a, b) { return a.toLowerCase() < b.toLowerCase() ? -1 : 1; }).forEach(function (k) {
    var L = k.charAt(0).toUpperCase();
    if (!/[A-Z]/.test(L)) L = "#";
    if (!parts[L]) {
      var box = document.createElement("dl"), h = document.createElement("h2"), t = document.createElement("a"), sec = document.createElement("section");
      sec.className = "letter"; sec.id = "letter-" + (L === "#" ? "0" : L); h.textContent = L;
      t.href = "#" + sec.id; t.textContent = L;
      sec.appendChild(h); sec.appendChild(box); list.appendChild(sec); thumbs.appendChild(t);
      parts[L] = { sec: sec, box: box, tab: t };
    }
    var g = GLOSSARY[k], row = document.createElement("div"), dt = document.createElement("dt"), dd = document.createElement("dd"), m = g.see && SCIENCE.modules[g.see];
    row.id = k.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    dt.textContent = k;
    dd.textContent = " " + g.d + " ";
    if (m) { var a = document.createElement("a"); a.href = "../" + g.see + "/"; a.textContent = m.title; dd.appendChild(a); }
    row.appendChild(dt); row.appendChild(dd); parts[L].box.appendChild(row);
    rows.push({ el: row, word: k, text: (k + " " + (g.also || []).join(" ") + " " + g.d).toLowerCase() });
  });
  find.addEventListener("input", function () {
    var q = find.value.trim().toLowerCase(), n = 0;
    rows.forEach(function (r) { var ok = r.text.indexOf(q) >= 0; r.el.hidden = !ok; r.el.classList.toggle("hit", !!q && r.word.toLowerCase().indexOf(q) >= 0); if (ok) n++; });
    Object.keys(parts).forEach(function (L) { parts[L].sec.hidden = !parts[L].box.querySelector("div:not([hidden])"); });
    document.getElementById("none").hidden = n > 0;
    guide();
  });
  // Guide words, as at the top of a dictionary page: the first and the last word in view
  function guide() {
    var a = null, z = null;
    rows.forEach(function (r) { if (r.el.hidden) return; var b = r.el.getBoundingClientRect(); if (b.bottom > 70 && b.top < innerHeight) { if (!a) a = r.word; z = r.word; } });
    from.textContent = a || ""; to.textContent = z || "";
    Object.keys(parts).forEach(function (L) { if (a && a.charAt(0).toUpperCase() === L) parts[L].tab.setAttribute("aria-current", "true"); else parts[L].tab.removeAttribute("aria-current"); });
  }
  var wait = 0;
  addEventListener("scroll", function () { if (!wait) wait = setTimeout(function () { wait = 0; guide(); }, 80); }, { passive: true });
  addEventListener("resize", guide);
  function jump() {
    var t = location.hash && document.getElementById(location.hash.slice(1));
    document.querySelectorAll(".here").forEach(function (x) { x.classList.remove("here"); });
    if (t && t.tagName === "DIV") { t.scrollIntoView({ block: "center" }); t.classList.add("here"); } else if (t) t.scrollIntoView();
    guide();
  }
  addEventListener("hashchange", jump);
  jump();
})();
