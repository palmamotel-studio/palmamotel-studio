// Rend clip-tele.html image par image (24 i/s) puis l'assemble en MP4 pour la télé de l'appli.
// Usage : node outils/rendre-clip.js <dossier-temporaire> [numéros d'images à tester]
const { chromium } = require("playwright");
const { execFileSync } = require("child_process");
const path = require("path");
(async () => {
  const tmp = process.argv[2]; const IPS = 24, DUREE = 20;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 960, height: 768 } });
  await p.goto("file://" + path.join(__dirname, "clip-tele.html"));
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  const seul = process.argv[3];
  const images = seul ? seul.split(",").map(Number) : [...Array(IPS * DUREE).keys()];
  for (const i of images) {
    await p.evaluate((t) => window.dessiner(t), i / IPS);
    await p.locator("canvas").screenshot({ path: `${tmp}/f${String(i).padStart(4, "0")}.png` });
  }
  await b.close();
  if (!seul) execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(IPS), "-i", `${tmp}/f%04d.png`, "-c:v", "libx264", "-profile:v", "high", "-pix_fmt", "yuv420p", "-crf", "23", "-preset", "slow", "-movflags", "+faststart", path.join(__dirname, "../public/clips/palma-motel-01.mp4")]);
})();
