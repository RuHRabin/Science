// Opens modules in a real browser and checks every mission in assets/missions.js: it must not be solved when the page
// opens, and its "how" must solve it. It also presses every "What if" button and reports errors on the page.
// Needs Playwright and a local server (python3 -m http.server in the repository). Not part of the pull request checks.
//   node .github/scripts/try_missions.js http://localhost:8000/ [Physics/rocket Math/pi …]
const { chromium } = require("playwright"), path = require("path");
global.window = {};
require(path.join(__dirname, "../../assets/missions.js"));
const HANDS = { // missions for quick fingers: played with real key presses
  "Biology/heart": async page => { const t = Date.now(); for (let i = 0; i < 18; i++) { await page.waitForTimeout(Math.max(1, t + i * 545 - Date.now())); await page.keyboard.press("p"); } },
  "Biology/neuron": async page => { for (let i = 0; i < 3; i++) { await page.evaluate(() => document.getElementById("ready").click()); await page.waitForFunction(() => /Tap now/.test(document.getElementById("c-title").textContent), null, { timeout: 15000 }); await page.waitForTimeout(150); await page.keyboard.press(" "); await page.waitForTimeout(200); } }
};
const [base, ...only] = process.argv.slice(2), all = only.length ? only : Object.keys(window.MISSIONS);
(async () => {
  const browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  let bad = 0;
  for (const key of all) {
    const page = await browser.newPage({ viewport: { width: 900, height: 600 }, reducedMotion: "reduce" }), errors = [], notes = [];
    await page.addInitScript(() => { localStorage.setItem("science-quality", "fast"); localStorage.setItem("science-hint", "1"); }); // the tasks are the same, and the pictures are drawn faster
    page.on("pageerror", e => errors.push(e.message));
    await page.goto(base + key + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.waitForFunction(() => window.Play && window.Play.check, null, { timeout: 30000 });
    await page.waitForTimeout(700);
    const m = window.MISSIONS[key], start = await page.evaluate(() => Play.check());
    start.forEach((yes, i) => { if (yes) notes.push(`mission ${i + 1} is already solved at the start`); });
    for (let i = 0; i < m.goals.length; i++) {
      await page.evaluate(how => Play.apply(how), m.goals[i].how);
      if (m.goals[i].hands) await HANDS[key](page);
      let ok = false;
      for (let k = 0; k < 14 && !ok; k++) { await page.waitForTimeout(k < 3 ? 250 : 700); ok = (await page.evaluate(() => Play.check()))[i]; }
      if (!ok) notes.push(`mission ${i + 1} is not solved by its solution: ${await page.evaluate(() => [document.getElementById("c-title"), document.querySelector(".card dl")].map(e => e ? e.innerText.replace(/\s+/g, " ") : "").join(" | "))}`);
    }
    for (const t of m.tries || []) { await page.evaluate(set => Play.apply(set), t[1]); await page.waitForTimeout(150); }
    for (const id of new Set([].concat(...m.goals.map(g => Object.keys(g.how)), ...(m.tries || []).map(t => Object.keys(t[1])), m.main || []))) if (!await page.evaluate(id => !!document.getElementById(id), id)) notes.push(`there is no control "${id}"`);
    if (errors.length) notes.push("errors: " + errors.join("; "));
    if (notes.length) bad++;
    console.log((notes.length ? "PROBLEM " : "ok      ") + key + (notes.length ? "\n   " + notes.join("\n   ") : ""));
    await page.close();
  }
  await browser.close();
  process.exitCode = bad ? 1 : 0;
})();
