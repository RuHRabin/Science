/* Marks modules you have opened, on the contents and subject pages.
   The list is kept in this browser only (localStorage, written by learn.js) and is never sent anywhere. */
(function () {
  "use strict";
  var all;
  try { all = JSON.parse(localStorage.getItem("science-progress")) || {}; } catch (e) { return; }
  document.querySelectorAll("li[data-key]").forEach(function (li) {
    var p = all[li.dataset.key];
    if (!p) return;
    li.classList.add("seen");
    var card = li.querySelector(".mcard"), isNew = li.querySelector(".badge");
    if (!card) { if (p.quiz || p.story) li.classList.add("done"); return; }
    if (isNew) isNew.remove();
    var b = document.createElement("span");
    b.className = "badge done";
    b.textContent = p.quiz ? "Quiz " + p.quiz + " of " + p.of : p.story ? "Story seen" : "Visited";
    card.appendChild(b);
  });
  var box = document.getElementById("resume"), last = all.last && document.querySelector('.cards li[data-key="' + all.last + '"]');
  if (box && last) {
    document.getElementById("resume-text").textContent = "Welcome back. Last time you were at " + last.querySelector("strong").textContent + ".";
    document.getElementById("resume-link").href = all.last + "/";
    box.hidden = false;
  }
})();
