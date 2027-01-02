/* The long room of the gallery: on wide screens, scrolling down walks along the wall. */
(function () {
  "use strict";
  var room = document.getElementById("room"), walk = document.getElementById("walk-in"), floor = room.querySelector(".floor"), view = null, far = 0;
  function set() {
    var wide = innerWidth > 1000 && innerHeight > 560;
    if (wide && !view) {
      view = document.createElement("div"); view.className = "walk-view";
      room.insertBefore(view, walk); view.appendChild(walk); view.appendChild(floor);
      document.body.classList.add("hall");
      view.addEventListener("scroll", function () { this.scrollLeft = this.scrollTop = 0; }); // the browser must not scroll the wall by itself when something on it gets the focus
    } else if (!wide && view) {
      room.appendChild(walk); room.appendChild(floor); view.remove(); view = null;
      document.body.classList.remove("hall"); walk.style.transform = "";
    }
    if (!view) return;
    far = Math.max(0, walk.scrollWidth - innerWidth);
    room.style.setProperty("--length", far + innerHeight + "px");
    move();
  }
  function move() {
    if (!view) return;
    var x = Math.max(0, Math.min(far, scrollY - room.offsetTop));
    walk.style.transform = "translateX(" + -x + "px)";
    floor.style.setProperty("--step", -x + "px");
  }
  function show(el) { // bring something on the wall into view
    if (!view || !walk.contains(el)) return;
    view.scrollLeft = view.scrollTop = 0;
    var b = el.getBoundingClientRect(), w = walk.getBoundingClientRect(), x = b.left - w.left + b.width / 2 - innerWidth / 2, y = Math.max(0, Math.min(far, x)) + room.offsetTop;
    var inside = scrollY >= room.offsetTop && scrollY <= room.offsetTop + far && b.left >= 0 && b.right <= innerWidth;
    if (!inside) scrollTo({ top: y, behavior: "instant" });
    move();
  }
  addEventListener("scroll", move, { passive: true });
  addEventListener("resize", set);
  addEventListener("load", set);
  document.addEventListener("focusin", function (e) { requestAnimationFrame(function () { show(e.target); }); setTimeout(function () { show(document.activeElement); }, 80); }); // after the browser has done its own scrolling
  function jump() { var t = location.hash && document.getElementById(location.hash.slice(1)); if (t) show(t); }
  addEventListener("hashchange", jump);
  set(); setTimeout(jump, 60);
})();
