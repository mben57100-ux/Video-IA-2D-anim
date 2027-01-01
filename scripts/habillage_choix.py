import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont,ImageFilter
src,out,fp=sys.argv[1:4]
im=Image.open(src).convert("RGB").resize((1080,1920),Image.LANCZOS)
a=np.asarray(im).astype(float); y,x=np.mgrid[0:1920,0:1080]
d=np.hypot((x-540)/640,(y-900)/1010); v=np.clip((1.12-d)/.32,0,1); v=v*v*(3-2*v)
a=a*v[...,None]+np.random.default_rng(1).normal(0,4,(1920,1080,1)); im=Image.fromarray(np.clip(a,0,255).astype("uint8"))
F=lambda s:ImageFont.truetype(fp,s); D=ImageDraw.Draw(im)
def t(cx,y,s,f,c): D.text((cx,y),s,font=F(f),fill=c,anchor="mm",stroke_width=7,stroke_fill="black")
t(540,230,"MAMAN TOQUE À LA PORTE.",52,"white"); t(540,305,"MAMAN EST AU TÉLÉPHONE.",52,(255,70,60))
for cx,n,l1,l2,c in((315,"1","OUVRE","LA PORTE",(255,255,255)),(765,"2","ÉTEINS","LA LUMIÈRE",(90,220,255))):
    D.rounded_rectangle((cx-190,1330,cx+190,1530),26,fill=(8,8,12),outline=c,width=6)
    D.ellipse((cx-38,1292,cx+38,1368),fill=c); D.text((cx,1330),n,font=F(44),fill="black",anchor="mm")
    D.text((cx,1412),l1,font=F(44),fill=c,anchor="mm"); D.text((cx,1472),l2,font=F(44),fill=c,anchor="mm")
t(540,1590,"COMMENTE 1 OU 2",42,"white"); im.save(out)
