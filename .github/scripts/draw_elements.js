/* Draws the card pictures of Elementum 3D from its own 3D models:
     Chemistry/periodic-table/looks.webp   what each element looks like
     Chemistry/periodic-table/things.webp  what each element is used for
   Run it again after changing samples.js or things.js:
     node .github/scripts/draw_elements.js            both sheets
     node .github/scripts/draw_elements.js looks      one sheet
   Needs Playwright with Chromium. Each sheet is 12 pictures across and 10 down, in order of atomic number. */
const { chromium } = require("playwright"), http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "../.."), DIR = "/Chemistry/periodic-table/", CELL = 240, COLS = 12, ROWS = 10, WORKERS = 3;
const TYPES = { ".js": "text/javascript", ".webp": "image/webp", ".html": "text/html; charset=utf-8" };

const server = http.createServer((q, r) => {
  const url = decodeURIComponent(q.url.split("?")[0]);
  if (url === DIR + "blank") { r.writeHead(200, { "content-type": TYPES[".html"] }); return r.end("<!doctype html><body>"); }
  const file = path.join(ROOT, path.normalize(url));
  if (!file.startsWith(ROOT + path.sep) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" }); fs.createReadStream(file).pipe(r);
});

async function draw({ kind, from, to, cell }) { // runs in the page
  SceneKit.adaptive = false;
  const T = THREE, box = document.body.appendChild(document.createElement("div")), r = SceneKit.createRenderer(box, { shadows: true });
  r.setPixelRatio(1); r.setSize(cell * 2, cell * 2);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, 0.1, 100), target = new T.Vector3();
  SceneKit.backdrop(scene, 0x272c35, 0x101216);
  const rig = SceneKit.lights(scene, cam, target, { shadows: true, key: 0.6, rim: 0.5 }); rig.setRadius(2.4);
  SceneKit.studio(r, scene, { exposure: 0.92 }); await SceneKit.photo("warehouse"); await new Promise(q => setTimeout(q, 400));
  const shade = SceneKit.contact(r, scene, cam, { radius: 0.5 }), out = [];
  scene.add(Samples.make.plinth(2.25));
  const c = document.createElement("canvas"); c.width = c.height = cell; const x = c.getContext("2d"); x.imageSmoothingQuality = "high";
  const seen = {};
  for (const e of ELEMENTS.slice(from, to)) {
    const same = kind === "things" && e.thing !== "vial" && seen[e.thing];
    if (same) { out.push(same); continue; }
    const o = kind === "looks" ? Samples.build(e) : Things.build(e.thing, e), t = o.best === undefined ? 1 : o.best;
    scene.add(o.group);
    for (let k = 0; k < 20; k++) o.update(0.05, t + (o.best === undefined ? k * 0.05 : 0));
    let h, D, turn = 0.35, tilt = 0.34;
    if (kind === "looks") { h = o.wide ? 1.02 : o.tall ? 1.1 : o.never ? 1.1 : Math.min(1.1, o.height * 0.45); D = o.wide ? 7.4 : o.tall ? 6.6 : o.never ? 6.4 : 5.3; }
    else { h = o.look || 0.9; D = (o.far || 7) * 0.96; if (o.turn !== undefined) turn = o.turn; else turn = 0.45; tilt = o.tilt === undefined ? 0.32 : o.tilt; }
    target.set(0, h, 0); cam.position.set(Math.sin(turn) * Math.cos(tilt) * D, h + Math.sin(tilt) * D, Math.cos(turn) * Math.cos(tilt) * D);
    cam.lookAt(target); cam.updateMatrixWorld(); rig.update(); shade.render();
    x.drawImage(r.domElement, 0, 0, cell, cell); out.push(seen[e.thing] = c.toDataURL("image/png"));
    scene.remove(o.group); Samples.dispose(o.group);
  }
  return out;
}

(async () => {
  await new Promise(q => server.listen(0, "127.0.0.1", q));
  const base = "http://127.0.0.1:" + server.address().port + DIR, browser = await chromium.launch({ args: ["--use-gl=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"] });
  const open = async () => {
    const p = await browser.newPage(); p.on("pageerror", e => { console.error(e.stack); process.exitCode = 1; });
    await p.goto(base + "blank");
    for (const s of ["../../assets/vendor/three-r128/three.min.js", "../../assets/vendor/three-r128/OrbitControls.js", "../../assets/scene-kit.js", "elements.js", "samples.js", "things.js"]) await p.addScriptTag({ url: s });
    return p;
  };
  const kinds = process.argv[2] ? [process.argv[2]] : ["looks", "things"];
  await Promise.all(kinds.map(async kind => {
    const n = kind === "things" ? 99 : 118, step = Math.ceil(n / WORKERS), jobs = []; // the last elements share one object
    for (let i = 0; i < n; i += step) jobs.push(open().then(p => p.evaluate(draw, { kind, from: i, to: Math.min(n, i + step), cell: CELL })));
    let pics = [].concat(...await Promise.all(jobs)); while (pics.length < 118) pics.push(pics[98]);
    const p = await browser.newPage(), url = await p.evaluate(async ({ pics, cell, cols, rows }) => {
      const c = document.createElement("canvas"); c.width = cell * cols; c.height = cell * rows; const x = c.getContext("2d"); x.fillStyle = "#16181d"; x.fillRect(0, 0, c.width, c.height);
      await Promise.all(pics.map(async (u, i) => { const im = new Image(); im.src = u; await im.decode(); x.drawImage(im, i % cols * cell, Math.floor(i / cols) * cell); }));
      return c.toDataURL("image/webp", 0.82);
    }, { pics, cell: CELL, cols: COLS, rows: ROWS });
    const file = path.join(ROOT, DIR, kind + ".webp"); fs.writeFileSync(file, Buffer.from(url.split(",")[1], "base64")); console.log(kind, Math.round(fs.statSync(file).size / 1024) + " kB");
  }));
  await browser.close(); server.close();
})();
