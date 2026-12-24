/* "Embed" button for module pages.
   Gives teachers a one-line <iframe> to paste into slides, an LMS or a blog.
   Load it with <script src="../../assets/embed.js" defer></script>.
   The button goes into an element with a data-embed attribute if the page has one
   (data-embed="btn" gives it the page's own "btn" class instead of the default look),
   otherwise into the module's top bar (.bar), otherwise into the top-right corner.
   It is hidden when the page itself is already shown inside a frame.
   Styles are set through element.style, so pages with a strict style-src policy work too. */
(function () {
  "use strict";

  var embedded = false;
  try { embedded = window.self !== window.top; } catch (e) { embedded = true; }
  if (embedded) return;

  function css(el, styles) { for (var k in styles) el.style[k] = styles[k]; return el; }

  function pageUrl() {
    if (window.Learn && window.Learn.link && document.querySelector(".stage .panel")) return window.Learn.link(); // keeps the current settings
    var c = document.querySelector('link[rel="canonical"]');
    var u = c ? c.href : location.href;
    return u.split("#")[0].split("?")[0];
  }

  function snippet() {
    var title = (document.title || "Science").replace(/"/g, "&quot;");
    return '<iframe src="' + pageUrl().replace(/&/g, "&amp;") + '" title="' + title + '" width="960" height="600" ' +
      'style="border:0;max-width:100%" loading="lazy" allow="fullscreen"></iframe>';
  }

  var BTN = { font: "inherit", fontSize: ".85rem", lineHeight: "1", cursor: "pointer", color: "inherit",
    background: "transparent", border: "1px solid currentColor", borderRadius: "999px", padding: ".35rem .8rem" };
  var POP_BTN = { font: "inherit", fontSize: ".85rem", cursor: "pointer", borderRadius: "999px", padding: ".35rem .9rem",
    border: "1px solid #3a4757", background: "#1f2a3a", color: "#e6ebf1" };

  function openPopup(trigger) {
    var old = document.querySelector(".embed-pop");
    if (old) old.remove();

    var pop = css(document.createElement("div"), {
      position: "fixed", zIndex: "60", left: "50%", top: "50%", transform: "translate(-50%,-50%)",
      width: "min(34rem, calc(100% - 2rem))", padding: "1rem", borderRadius: "10px", background: "#141b26",
      color: "#e6ebf1", border: "1px solid #3a4757", boxShadow: "0 10px 40px rgba(0,0,0,.5)",
      font: "15px/1.5 system-ui, sans-serif", textAlign: "left"
    });
    pop.className = "embed-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-modal", "true");
    pop.setAttribute("aria-label", "Embed this page");

    var h = css(document.createElement("h2"), { margin: "0 0 .4rem", fontSize: "1rem", fontWeight: "600" });
    h.textContent = "Embed this page";
    var p = css(document.createElement("p"), { margin: ".2rem 0 .6rem", color: "#93a1b3", fontSize: ".85rem" });
    p.textContent = "Paste this into a slide, an LMS page or a blog post. It always shows the latest version.";
    var ta = css(document.createElement("textarea"), {
      display: "block", width: "100%", height: "6.5rem", resize: "vertical", boxSizing: "border-box",
      font: "13px/1.4 ui-monospace, Menlo, monospace", color: "#e6ebf1", background: "#0b1018",
      border: "1px solid #3a4757", borderRadius: "6px", padding: ".5rem"
    });
    ta.readOnly = true;
    ta.spellcheck = false;
    ta.value = snippet();
    var row = css(document.createElement("div"), { display: "flex", gap: ".5rem", justifyContent: "flex-end", alignItems: "center", marginTop: ".6rem" });
    var status = css(document.createElement("span"), { marginRight: "auto", color: "#6fd0bd", fontSize: ".85rem" });
    status.setAttribute("aria-live", "polite");
    var copyBtn = css(document.createElement("button"), POP_BTN);
    copyBtn.type = "button";
    copyBtn.textContent = "Copy";
    var closeBtn = css(document.createElement("button"), POP_BTN);
    closeBtn.type = "button";
    closeBtn.textContent = "Close";
    row.appendChild(status);
    row.appendChild(copyBtn);
    row.appendChild(closeBtn);
    pop.appendChild(h);
    pop.appendChild(p);
    pop.appendChild(ta);
    pop.appendChild(row);

    function close() {
      pop.remove();
      document.removeEventListener("keydown", onKey);
      if (trigger) trigger.focus();
    }
    function onKey(e) { if (e.key === "Escape") close(); }
    function copy() {
      ta.focus();
      ta.select();
      var fail = function () { status.textContent = "Press Ctrl+C (or Cmd+C) to copy"; };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(ta.value).then(function () { status.textContent = "Copied"; }, fail);
      } else {
        try { document.execCommand("copy"); status.textContent = "Copied"; } catch (e) { fail(); }
      }
    }
    copyBtn.addEventListener("click", copy);
    closeBtn.addEventListener("click", close);
    document.addEventListener("keydown", onKey);
    document.body.appendChild(pop);
    copy();
  }

  function makeButton(className, styles) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = className;
    if (styles) css(b, styles);
    b.textContent = "Embed";
    b.title = "Get code to embed this page";
    b.addEventListener("click", function () { openPopup(b); });
    return b;
  }

  function init() {
    var slot = document.querySelector("[data-embed]");
    if (slot) {
      var own = slot.getAttribute("data-embed");
      slot.appendChild(own ? makeButton(own) : makeButton("embed-btn", BTN));
      return;
    }
    var bar = document.querySelector(".bar");
    if (bar) {
      var b = makeButton("embed-btn", BTN);
      b.style.marginLeft = "auto";
      bar.appendChild(b);
      return;
    }
    var f = makeButton("embed-btn", BTN);
    css(f, { position: "fixed", top: ".75rem", right: ".75rem", zIndex: "50", color: "#e6ebf1", background: "rgba(14,20,30,.8)" });
    document.body.appendChild(f);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
