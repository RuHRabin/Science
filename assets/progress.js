/* Marks modules you have opened, on the contents and subject pages.
   The list is kept in this browser only (localStorage, written by learn.js) and is never sent anywhere. */
(function () {
  "use strict";
  var all;
  try { all = JSON.parse(localStorage.getItem("science-progress")) || {}; } catch (e) { return; }
  var MOVED = { "Chemistry/dna": "Biology/dna", "Chemistry/blood-oxygen": "Biology/blood-oxygen" };
  for (var old in MOVED) if (all[old] && !all[MOVED[old]]) all[MOVED[old]] = all[old];
  if (MOVED[all.last]) all.last = MOVED[all.last];
  document.querySelectorAll("li[data-key]").forEach(function (li) {
    var p = all[li.dataset.key];
    if (!p) return;
    li.classList.add("seen");
    var card = li.querySelector(".mcard"), isNew = li.querySelector(".badge");
    if (!card) { if (p.quiz || p.story || p.stars) li.classList.add("done"); return; }
    if (isNew) isNew.remove();
    var b = document.createElement("span");
    b.className = "badge done";
    if (p.stars) { b.textContent = "★ " + p.stars + " of " + p.goals; if (p.stars === p.goals) b.classList.add("gold"); }
    else b.textContent = p.quiz ? "Quiz " + p.quiz + " of " + p.of : p.story ? "Story seen" : "Visited";
    card.appendChild(b);
  });
  // The home page sums up all stars
  var sum = document.getElementById("my-stars"), stars = 0, full = 0, seen = 0;
  Object.keys(all).forEach(function (k) { if (!all[k] || typeof all[k] !== "object" || MOVED[k]) return; seen++; stars += all[k].stars || 0; if (all[k].stars && all[k].stars === all[k].goals) full++; });
  if (sum && seen) { sum.textContent = "Your collection: " + stars + (stars === 1 ? " star, " : " stars, ") + full + (full === 1 ? " badge, " : " badges, ") + seen + (seen === 1 ? " world visited." : " worlds visited."); sum.hidden = false; }
  var box = document.getElementById("resume"), last = all.last && document.querySelector('.cards li[data-key="' + all.last + '"]');
  if (box && last) {
    document.getElementById("resume-text").textContent = "Welcome back. Last time you were at " + last.querySelector("strong").textContent + ".";
    document.getElementById("resume-link").href = all.last + "/";
    box.hidden = false;
  }
})();
