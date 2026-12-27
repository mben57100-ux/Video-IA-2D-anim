// node engine3d/render3d.js <storyDir> preview t1,t2,... | video [workers]
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), storyDir = path.resolve(process.argv[2]), mode = process.argv[3] || 'preview', FPS = 30;
const story = path.relative(ROOT, storyDir).split(path.sep).join('/');
const MIME = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.woff2': 'font/woff2', '.png': 'image/png' };
const server = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!p.startsWith(ROOT) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
const ARGS = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
async function openPage(browser, port) {
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: +(process.env.DSF || 1) });
  page.on('pageerror', e => console.log('pageerror', e.message, (e.stack || '').split('\n').slice(1, 5).join(' | '))); page.on('console', m => { if (m.text().startsWith('DBG')) console.log(m.text()); });
  await page.goto(`http://127.0.0.1:${port}/engine3d/page3d.html?story=${story}${process.env.LR ? '&lr=1' : ''}${process.env.Q ? '&' + process.env.Q : ''}`);
  await page.waitForFunction(() => window.ready, null, { timeout: 120000 });
  return page;
}
server.listen(0, '127.0.0.1', async () => {
  const port = server.address().port, browser = await chromium.launch({ args: ARGS });
  fs.mkdirSync(path.join(storyDir, 'build'), { recursive: true });
  if (mode === 'clip') {      // extrait basse déf. pour vérifier le mouvement : clip a,b -> build/clip.mp4
    const [a, b] = (process.argv[4] || '0,2').split(',').map(Number), page = await openPage(browser, port), seg = path.join(storyDir, 'build', process.env.OUT || 'clip.mp4'), HQ = process.env.HQ;   // HQ=1 : pleine définition, pour remplacer un passage du rendu final
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-vf', HQ ? 'null' : 'scale=540:960', '-c:v', 'libx264', '-crf', HQ ? '14' : '24', '-pix_fmt', 'yuv420p', seg]);
    for (let f = Math.round(a * FPS); f < Math.round(b * FPS); f++) { await page.evaluate(t => window.renderAt(t), f / FPS); const buf = await page.screenshot({ type: 'jpeg', quality: HQ ? 95 : 80 }); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('clip ok');
  } else if (mode === 'preview') {
    const page = await openPage(browser, port), out = path.join(storyDir, 'build', 'preview'); fs.mkdirSync(out, { recursive: true });
    for (const t of (process.argv[4] || '1').split(',').map(Number)) { await page.evaluate(t => window.renderAt(t), t); await page.screenshot({ path: path.join(out, `t${t.toFixed(2).padStart(6, '0')}.png`) }); }
    console.log('preview ok');
  } else {
    const workers = Number(process.argv[4] || 3), probe = await openPage(browser, port), dur = await probe.evaluate(() => window.DURATION); await probe.close();
    const N = Math.ceil(dur * FPS), per = Math.ceil(N / workers), segs = [], t0 = Date.now();
    await Promise.all([...Array(workers).keys()].map(async k => {
      const a = k * per, b = Math.min(N, a + per), seg = path.join(storyDir, 'build', `seg3d${k}.mp4`); segs[k] = seg;
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', seg]);
      const nav = await chromium.launch({ args: ARGS }), page = await openPage(nav, port);   // un navigateur par processus : sinon tous partagent le même fil de rendu
      for (let f = a; f < b; f++) {
        await page.evaluate(t => window.renderAt(t), f / FPS);
        const buf = await page.screenshot({ type: 'jpeg', quality: 92, timeout: 240000 });
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if (k === 0 && f % 60 === 0) console.log(`frame ${f}/${b} ${((Date.now() - t0) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end(); await new Promise(r => ff.on('close', r)); await nav.close();
    }));
    fs.writeFileSync(path.join(storyDir, 'build', 'segs3d.txt'), segs.map(s => `file '${s}'`).join('\n'));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(storyDir, 'build', 'segs3d.txt'), '-c', 'copy', path.join(storyDir, 'build', 'video_noaudio.mp4')]);
    console.log('video ok', N, 'frames', ((Date.now() - t0) / 1000).toFixed(0) + 's');
  }
  await browser.close(); server.close();
});
