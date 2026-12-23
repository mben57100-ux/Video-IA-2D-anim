// Rendu : une page Chromium (Playwright) reçoit le SVG de chaque image → PNG → MP4 (ffmpeg libx264 crf 17 yuv420p)
'use strict';
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');

async function ouvrir(browser, w, h) {
  const page = await browser.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
  await page.setContent(`<html><body style="margin:0;background:#000;overflow:hidden"><div id="c"></div></body></html>`);
  return page;
}
async function image(page, svg, fichier, w, h) {
  await page.evaluate(s => { document.getElementById('c').innerHTML = s; }, svg);
  await page.screenshot({ path: fichier, clip: { x: 0, y: 0, width: w, height: h } });
}

// PNG unique
async function png(svg, fichier, w = 1080, h = 1920) {
  fs.mkdirSync(path.dirname(fichier), { recursive: true });
  const b = await chromium.launch(); const p = await ouvrir(b, w, h); await image(p, svg, fichier, w, h); await b.close();
}

// vidéo : imageFn(t) → svg ; n images à 30 i/s ; workers pages en parallèle
async function video(imageFn, duree, sortie, workers = 3) {
  const n = Math.round(duree * 30), dir = sortie + '_frames';
  fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch(); let next = 0, fait = 0; const t0 = Date.now();
  await Promise.all(Array.from({ length: workers }, async () => {
    const p = await ouvrir(b, 1080, 1920);
    while (next < n) { const i = next++; await image(p, imageFn(i / 30), path.join(dir, String(i).padStart(5, '0') + '.png'), 1080, 1920); if (++fait % 60 === 0) console.log(`image ${fait}/${n} ${((Date.now() - t0) / 1000).toFixed(0)}s`); }
  }));
  await b.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', path.join(dir, '%05d.png'), '-c:v', 'libx264', '-crf', '17', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', sortie]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log('vidéo ok', sortie);
}
module.exports = { png, video };
