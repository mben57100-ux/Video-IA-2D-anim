// Miniature TikTok : node miniature.js (fond = build/mini_fond.png, image t = 52.05 de scene3d.js)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const b = f => fs.readFileSync(path.join(__dirname, f)).toString('base64');
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<style>@font-face{font-family:M;src:url(data:font/ttf;base64,${b('police/Montserrat-800-normal.ttf')})}
  *{margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:M;background:#000}
  .f{position:absolute;inset:0;background:url(data:image/png;base64,${b('build/mini_fond.png')}) center/cover;filter:brightness(1.38) contrast(1.06) saturate(1.18)}
  .v{position:absolute;inset:0;background:radial-gradient(circle at 66% 30%,transparent 38%,#0008 100%),linear-gradient(transparent 60%,#000c 84%)}
  .t{position:absolute;left:0;width:1080px;top:1318px;text-align:center;line-height:.98;color:#fff;-webkit-text-stroke:22px #000;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #000)}
  .a{font-size:62px;-webkit-text-stroke-width:14px;margin-bottom:8px}.l{font-size:148px;letter-spacing:-4px}.r{color:#ff2d3d}</style>
  <div class=f></div><div class=v></div><div class=t><div class=a>LA MANANANGGAL</div><div class=l>MAUVAISE</div><div class="l r">CIBLE</div></div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'miniature.png') }); await br.close();
})();
