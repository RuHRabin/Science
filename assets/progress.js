/* Marks modules you have opened, on the home and subject pages.
   The list is kept in this browser only (localStorage, written by learn.js) and is never sent anywhere. */
(function () {
  "use strict";
  var all;
  try { all = JSON.parse(localStorage.getItem("science-progress")) || {}; } catch (e) { return; }
  var MOVED = { "Chemistry/dna": "Biology/dna", "Chemistry/blood-oxygen": "Biology/blood-oxygen" };
  for (var old in MOVED) if (all[old] && !all[MOVED[old]]) all[MOVED[old]] = all[old];
  if (MOVED[all.last]) all.last = MOVED[all.last];
  // Every listed lesson that was opened gets the class "seen" and, unless the list is marked with data-plain, a small mark in its link.
  document.querySelectorAll("li[data-key]").forEach(function (li) {
    var p = all[li.dataset.key], a = li.querySelector("a");
    if (!p || !a) return;
    li.classList.add("seen");
    if (p.quiz || p.story || p.stars) li.classList.add("done");
    if (li.closest("[data-plain]")) return;
    var b = document.createElement("span");
    b.className = "mark";
    b.textContent = p.stars ? "★\u202f" + p.stars + "/" + p.goals : "✓";
    b.title = p.stars ? p.stars + " of " + p.goals + " stars" : p.quiz ? "Quiz: " + p.quiz + " of " + p.of : p.story ? "Story seen" : "Visited";
    if (p.stars && p.stars === p.goals) b.classList.add("gold");
    a.appendChild(b);
  });
  // The home page sums up all stars
  var sum = document.getElementById("my-stars"), stars = 0, full = 0, seen = 0;
  Object.keys(all).forEach(function (k) { if (!all[k] || typeof all[k] !== "object" || MOVED[k]) return; seen++; stars += all[k].stars || 0; if (all[k].stars && all[k].stars === all[k].goals) full++; });
  if (sum && seen) { sum.textContent = "Your collection: " + stars + (stars === 1 ? " star, " : " stars, ") + full + (full === 1 ? " badge, " : " badges, ") + seen + (seen === 1 ? " lesson visited." : " lessons visited."); sum.hidden = false; }
  var box = document.getElementById("resume"), last = all.last && document.querySelector('#cards li[data-key="' + all.last + '"] a');
  if (box && last) {
    document.getElementById("resume-text").textContent = "Welcome back. Last time you were at " + Array.prototype.map.call(last.querySelectorAll("strong"), function (x) { return x.textContent; }).join("") + ".";
    document.getElementById("resume-link").href = all.last + "/";
    box.hidden = false;
  }
})();
