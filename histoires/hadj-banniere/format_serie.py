import re
S='/tmp/claude-0/s/861013642581/scratchpad/'; B=S+'ban3/'; R='/home/user/Video-IA-2D-anim/'
for f in ('zk3d.js','kit.js'):
    s=open(R+'engine3d/'+f).read(); assert 'W = 1080, H = 1920' in s; open(B+'engine3d/'+f,'w').write(s.replace('W = 1080, H = 1920','W = 960, H = 752'))
s=open(R+'engine3d/render3d.js').read().replace('width: 1080, height: 1920','width: 960, height: 752').replace('scale=540:960','scale=480:376'); open(B+'engine3d/render3d.js','w').write(s)
s=open(R+'engine3d/page3d.html').read().replace('width:1080px;height:1920px','width:960px;height:752px').replace('width="1080" height="1920"','width="960" height="752"'); open(B+'engine3d/page3d.html','w').write(s)
s=open(R+'histoires/hadj-05-tournoi-jnouns/scene3d.js').read()
i=s.index("    X(u, q, t) {"); j=s.index('\n',i)
s=s[:i]+open(S+'plan_serie.js').read().rstrip()+s[j:]
s=s.replace('toile(1080, 1920','toile(960, 752').replace('WebGLRenderTarget(1080, 1920','WebGLRenderTarget(960, 752')
open(B+'histoires/ban/scene3d.js','w').write(s)
s=open(R+'engine3d/zk3d_aura.js').read().replace('LW = 540, LH = 960','LW = 480, LH = 376').replace('float A = .5625','float A = 1.2766').replace('h * .5625','h * 1.2766'); open(B+'engine3d/zk3d_aura.js','w').write(s)
s=open(B+'histoires/ban/scene3d.js').read().replace('D * .5625','D * 1.2766'); open(B+'histoires/ban/scene3d.js','w').write(s)
s=open(B+'histoires/ban/scene3d.js').read(); a="    aur(); pose1(); }, hud"
assert s.count(a)==1
s=s.replace(a,"""    if (n === 'X') { const F0 = new URLSearchParams(location.search).get('fond'); const av = new Set(W.scene.children.filter(o => o.visible)); aur(); const r = cache(o => o.isLight || o.isCamera || (o === P.sol) || o === P.sol.target || o === z.root || o === z.canne || o === VE || !av.has(o)); W.scene.background = new THREE.Color(F0 === 'blanc' ? '#ffffff' : '#000000'); W.bloom.strength = 0; W.ao.enabled = false; W.fin.uniforms.vign.value = 0; W.fin.uniforms.flash.value = 0; E.flash = 0; pose1(); r(); return; }
"""+a); open(B+'histoires/ban/scene3d.js','w').write(s)
