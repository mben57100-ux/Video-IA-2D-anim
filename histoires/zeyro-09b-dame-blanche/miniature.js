// Miniature TikTok : node miniature.js (fond = build/mini_fond.png, image à 5,9 s, 1080x1920)
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const b = f => fs.readFileSync(path.join(__dirname, f)).toString('base64');
(async () => {
  const br = await chromium.launch(), p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  await p.setContent(`<style>@font-face{font-family:M;src:url(data:font/ttf;base64,${b('police/Montserrat-800-normal.ttf')})}
  *{margin:0}body{width:1080px;height:1920px;overflow:hidden;position:relative;font-family:M;background:#000}
  .f{position:absolute;inset:0;background:url(data:image/png;base64,${b('build/mini_fond.png')}) center/cover;transform:scale(1.2);transform-origin:38% 88%;filter:brightness(1.45) contrast(1.1) saturate(1.2)}
  .v{position:absolute;inset:0;background:linear-gradient(#000d 8%,#0008 30%,transparent 42%),radial-gradient(circle at 50% 62%,transparent 45%,#0009 100%)}
  .t{position:absolute;left:0;width:1080px;top:290px;text-align:center;line-height:.98;color:#fff;-webkit-text-stroke:22px #000;paint-order:stroke fill;filter:drop-shadow(0 8px 0 #000)}
  .a{font-size:62px;-webkit-text-stroke-width:14px;margin-bottom:8px}.l{font-size:128px;letter-spacing:-5px}.r{color:#ff2d3d}</style>
  <div class=f></div><div class=v></div><div class=t><div class=a>LA DAME BLANCHE</div><div class=l>ELLE EST DANS</div><div class="l r">TA VOITURE</div></div>`);
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(__dirname, 'miniature.png') }); await br.close();
})();
