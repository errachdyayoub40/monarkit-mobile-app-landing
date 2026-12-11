/* Renders composition.html to video files with Google Chrome and ffmpeg.
   Setup (once):  npm install puppeteer-core
   Usage:         node render.js            all videos
                  node render.js stills     a few preview pictures only */
const path = require("path"), fs = require("fs"), os = require("os");
const { spawn, execFileSync } = require("child_process");
const puppeteer = require("puppeteer-core");

const here = __dirname;
const site = path.join(here, "..", "mobile-app-landing", "assets", "video");
const solo = path.join(here, "..", "video");
const url = "file:///" + path.join(here, "composition.html").replace(/\\/g, "/").replace(/ /g, "%20");
const chrome = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const FPS = 30;

const jobs = [
  { out: path.join(site, "projet-mobile-large.mp4"), poster: path.join(site, "projet-mobile-large.jpg"), w: 1600, h: 570, crf: 27, query: "" },
  { out: path.join(site, "projet-mobile-vertical.mp4"), poster: path.join(site, "projet-mobile-vertical.jpg"), w: 720, h: 960, crf: 28, query: "" },
  { out: path.join(solo, "monarkit-parlons-de-votre-projet.mp4"), w: 1600, h: 570, crf: 21, query: "?title" }
];

(async () => {
  const browser = await puppeteer.launch({ executablePath: chrome, headless: true, args: ["--allow-file-access-from-files"] });
  const stills = process.argv[2] === "stills";
  for (const job of jobs) {
    const page = await browser.newPage();
    await page.setViewport({ width: job.w, height: job.h });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push("missing " + r.url()));
    await page.goto(url + job.query, { waitUntil: "networkidle0" });
    await page.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode().catch(() => {}))); });
    const duration = await page.evaluate(() => window.DURATION);
    const shot = async (t, extra = {}) => { await page.evaluate((s) => window.seek(s), t); return page.screenshot({ type: "jpeg", quality: 94, ...extra }); };

    if (stills) {
      const dir = process.env.STILLS || path.join(os.tmpdir(), "monark-stills");
      fs.mkdirSync(dir, { recursive: true });
      const name = job.w + "x" + job.h + (job.query ? "-title" : "");
      for (const t of [0, 0.9, 1.9, 3.6, 5.1, 6.9, 8.6, 10.0, 11.0, 12.0, 13.6, 14.99]) fs.writeFileSync(path.join(dir, `${name}-${t.toFixed(2).padStart(5, "0")}.jpg`), await shot(t));
      console.log(name, "stills in", dir, errors);
    } else {
      fs.mkdirSync(path.dirname(job.out), { recursive: true });
      const ff = spawn("ffmpeg", ["-v", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-",
        "-an", "-c:v", "libx264", "-preset", "slow", "-crf", String(job.crf), "-profile:v", "main",
        "-pix_fmt", "yuv420p", "-movflags", "+faststart", job.out], { stdio: ["pipe", "inherit", "inherit"] });
      const done = new Promise((ok, ko) => ff.on("close", (c) => (c ? ko(new Error("ffmpeg " + c)) : ok())));
      for (let i = 0; i < duration * FPS; i++) {
        const buf = await shot(i / FPS);
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
      }
      ff.stdin.end();
      await done;
      if (job.poster) {
        const jpg = await shot(0.4, { quality: 62 });
        fs.writeFileSync(job.poster, jpg);
      }
      console.log(path.basename(job.out), Math.round(fs.statSync(job.out).size / 1024), "KB", errors.length ? errors : "");
    }
    await page.close();
  }
  await browser.close();
})();
