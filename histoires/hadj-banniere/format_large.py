import re
S='/tmp/claude-0/s/861013642581/scratchpad/'; B=S+'ban/'; R='/home/user/Video-IA-2D-anim/'
for f in ('zk3d.js','kit.js'):
    s=open(R+'engine3d/'+f).read(); assert 'W = 1080, H = 1920' in s; open(B+'engine3d/'+f,'w').write(s.replace('W = 1080, H = 1920','W = 1920, H = 1080'))
s=open(R+'engine3d/render3d.js').read().replace('width: 1080, height: 1920','width: 1920, height: 1080').replace('scale=540:960','scale=960:540'); open(B+'engine3d/render3d.js','w').write(s)
s=open(R+'engine3d/page3d.html').read().replace('width:1080px;height:1920px','width:1920px;height:1080px').replace('width="1080" height="1920"','width="1920" height="1080"'); open(B+'engine3d/page3d.html','w').write(s)
s=open(R+'histoires/hadj-05-tournoi-jnouns/scene3d.js').read()
i=s.index("    X(u, q, t) {"); j=s.index('\n',i)
s=s[:i]+open(S+'plan_ban.js').read().rstrip()+s[j:]
s=s.replace('toile(1080, 1920','toile(1920, 1080').replace('WebGLRenderTarget(1080, 1920','WebGLRenderTarget(1920, 1080')
open(B+'histoires/ban/scene3d.js','w').write(s)
s=open(R+'engine3d/zk3d_aura.js').read().replace('LW = 540, LH = 960','LW = 960, LH = 540').replace('float A = .5625','float A = 1.77778').replace('h * .5625','h * 1.77778'); open(B+'engine3d/zk3d_aura.js','w').write(s)
s=open(B+'histoires/ban/scene3d.js').read().replace('D * .5625','D * 1.77778'); open(B+'histoires/ban/scene3d.js','w').write(s)
