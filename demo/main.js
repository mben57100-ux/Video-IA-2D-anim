import * as T from 'three';
import {toon,mesh,box,sph,cyl,tex,rng,ss,mix,clamp,rim} from './kit.js';
import {makeIdris} from './idris.js';import {makeCreature} from './creature.js';
await document.fonts.load('40px M');
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||720),H=W*16/9;
const out=document.getElementById('o');out.width=W;out.height=H;const o=out.getContext('2d');
const R3=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R3.setSize(W,H,false);R3.shadowMap.enabled=true;R3.shadowMap.type=T.PCFShadowMap;R3.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(34,9/16,.05,60);
const hemi=new T.HemisphereLight(0xffffff,0x222233,1);scene.add(hemi);
const key=new T.SpotLight(0xffffff,60,14,.75,.45,1.4);key.castShadow=true;key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0015;key.shadow.normalBias=.02;scene.add(key,key.target);
const fill=new T.PointLight(0xffffff,0,12,1.6);scene.add(fill);
const grunge=(c,w,h,n,s=3)=>{const r=rng(s);for(let i=0;i<n;i++){c.fillStyle=`rgba(${r()>.5?'0,0,0':'255,240,210'},${r()*.07})`;c.beginPath();c.ellipse(r()*w,r()*h,r()*60+4,r()*24+2,r()*3,0,7);c.fill()}};
// ---------- HALL
const hall=new T.Group();scene.add(hall);
const wallT=tex(1024,1024,(c,w,h)=>{c.fillStyle='#c9a877';c.fillRect(0,0,w,h);c.strokeStyle='rgba(120,60,40,.16)';c.lineWidth=5;for(let x=0;x<w;x+=64)for(let y=0;y<560;y+=80){c.beginPath();c.arc(x+32,y+((x/64)%2)*40,20,0,7);c.moveTo(x+32,y+((x/64)%2)*40-20);c.lineTo(x+32,y+((x/64)%2)*40+20);c.stroke()}
 c.fillStyle='#2f5a55';c.fillRect(0,600,w,424);c.fillStyle='#1b3633';c.fillRect(0,590,w,18);c.lineWidth=6;c.strokeStyle='#1f423e';for(let x=0;x<w;x+=128)c.strokeRect(x+14,640,100,330);grunge(c,w,h,260)});
const tileT=(a,b,r)=>tex(512,512,(c,w,h)=>{for(let i=0;i<4;i++)for(let j=0;j<4;j++){c.fillStyle=(i+j)%2?a:b;c.fillRect(i*128,j*128,128,128);c.strokeStyle='rgba(0,0,0,.35)';c.lineWidth=4;c.strokeRect(i*128,j*128,128,128)}grunge(c,w,h,90)},r);
const plane=(w,h,m,o)=>mesh(new T.PlaneGeometry(w,h),m,{line:0,shadow:false,...o});
const Zw=-1.0; // mur du fond
plane(4.2,3.6,toon(0xffffff,{map:wallT}),{parent:hall,pos:[-3.0,1.8,Zw]});plane(4.2,3.6,toon(0xffffff,{map:wallT}),{parent:hall,pos:[3.0,1.8,Zw]});plane(1.8,1.1,toon(0xb8966a),{parent:hall,pos:[0,3.05,Zw]});
plane(9,9,toon(0xffffff,{map:tileT('#d8c7a4','#7d2f2a',[3,3])}),{parent:hall,pos:[0,0,3.5],rot:[-Math.PI/2,0,0]});plane(9,9,0x6b5a48,{parent:hall,pos:[0,3.6,3.5],rot:[Math.PI/2,0,0]});
const brass=toon(0xc08a3e),steel=toon(0x8a93a0);
box(.16,2.6,.2,brass,{parent:hall,pos:[-.98,1.3,Zw+.03]});box(.16,2.6,.2,brass,{parent:hall,pos:[.98,1.3,Zw+.03]});box(2.12,.18,.24,brass,{parent:hall,pos:[0,2.62,Zw+.03]});
function screenT(){const c=document.createElement('canvas');c.width=256;c.height=128;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;let last;return{t,set(s,col='#ff5a2a'){if(s+col===last)return;last=s+col;const x=c.getContext('2d');x.fillStyle='#140606';x.fillRect(0,0,256,128);x.fillStyle=col;x.shadowColor=col;x.shadowBlur=16;x.font='104px M';x.textAlign='center';x.textBaseline='middle';x.fillText(s,128,70);t.needsUpdate=true}}}
const scr=screenT();
box(.56,.32,.1,0x2a2320,{parent:hall,pos:[0,2.93,Zw+.06]});plane(.46,.23,new T.MeshBasicMaterial({map:scr.t}),{parent:hall,pos:[0,2.93,Zw+.12]});
const doorT=tex(256,512,(c,w,h)=>{c.fillStyle='#8f3328';c.fillRect(0,0,w,h);c.strokeStyle='#5c1c17';c.lineWidth=10;c.strokeRect(26,30,w-52,190);c.strokeRect(26,260,w-52,220);grunge(c,w,h,80)});
const doors=[-1,1].map(s=>box(.92,2.52,.06,toon(0xffffff,{map:doorT}),{parent:hall,pos:[s*.46,1.26,Zw-.06]}));
// boîtes aux lettres, plante, ampoule, écriteau
for(let i=0;i<3;i++)for(let j=0;j<4;j++){box(.3,.24,.14,(i*3+j)%5==2?0xb5652c:steel,{parent:hall,pos:[-2.15+i*.33,1.1+j*.27,Zw+.08],rot:[0,0,(i==1&&j==2)?.06:0]});box(.17,.03,.01,0x15131a,{parent:hall,line:0,pos:[-2.15+i*.33,1.15+j*.27,Zw+.156]})}
cyl(.2,.15,.36,0xb5552f,{parent:hall,pos:[1.5,.18,-.55]});{const r=rng(9),lf=toon(0x3f7a45);for(let i=0;i<13;i++){const a=i*2.4,l=.35+r()*.3;mesh(new T.SphereGeometry(1,12,8),lf,{parent:hall,line:.009,scale:[.06,l*.6,.02],pos:[1.5+Math.cos(a)*.15,.4+l*.5,-.55+Math.sin(a)*.12],rot:[Math.sin(a)*.5,a,-Math.cos(a)*.5]})}}
const signT=tex(512,360,(c,w,h)=>{c.fillStyle='#efe2bd';c.fillRect(0,0,w,h);c.fillStyle='#a3211d';c.font='66px M';c.textAlign='center';c.fillText('ÉTAGES',256,90);c.fillText('0 À 9',256,170);c.fillStyle='#2a1c18';c.font='38px M';c.fillText('IL N’Y A RIEN',256,250);c.fillText('EN DESSOUS.',256,300)});
box(.62,.44,.03,toon(0xffffff,{map:signT}),{parent:hall,pos:[1.5,1.72,Zw+.04],rot:[0,0,-.04]});
const bulb=sph(.09,new T.MeshBasicMaterial({color:0xffe2a0}),{parent:hall,pos:[-1.3,2.95,1.1],line:0,shadow:false});cyl(.008,.008,.7,0x111111,{parent:hall,line:0,pos:[-1.3,3.36,1.1]});
// ---------- CABINE (derrière les portes)
const cab=new T.Group();scene.add(cab);
const wood=tex(512,512,(c,w,h)=>{c.fillStyle='#7a4526';c.fillRect(0,0,w,h);const r=rng(4);for(let i=0;i<60;i++){c.strokeStyle=`rgba(40,18,8,${.1+r()*.25})`;c.lineWidth=2+r()*4;const x=r()*w;c.beginPath();c.moveTo(x,0);c.bezierCurveTo(x+20,170,x-20,340,x+8,h);c.stroke()}c.strokeStyle='#3d1e10';c.lineWidth=10;c.strokeRect(5,5,w-10,h-10)});
const wd=toon(0xffffff,{map:wood}),bz=-2.7;
for(let i=0;i<3;i++)for(let j=0;j<2;j++)box(.6,1.28,.05,wd,{parent:cab,pos:[-.61+i*.61,.64+j*1.3,bz],line:.006});
for(const s of[-1,1]){for(let i=0;i<2;i++)box(.05,2.6,.78,wd,{parent:cab,pos:[s*.95,1.3,bz+.42+i*.8],line:.006});const b=cyl(.028,.028,1.4,brass,{parent:cab,pos:[s*.86,.98,bz+.8],rot:[Math.PI/2,0,0]})}
cyl(.028,.028,1.7,brass,{parent:cab,pos:[0,.98,bz+.09],rot:[0,0,Math.PI/2]});
plane(1.9,1.7,toon(0x55333a),{parent:cab,pos:[0,.003,bz+.85],rot:[-Math.PI/2,0,0]});plane(1.9,1.7,toon(0x4a3a30),{parent:cab,pos:[0,2.6,bz+.85],rot:[Math.PI/2,0,0]});
const neon=box(.9,.05,.22,new T.MeshBasicMaterial({color:0xfff0c8}),{parent:cab,pos:[0,2.56,bz+.8],line:0,shadow:false});
const scr2=screenT();box(.44,.25,.05,0x1b1618,{parent:cab,pos:[0,2.26,bz+.06]});plane(.36,.18,new T.MeshBasicMaterial({map:scr2.t}),{parent:cab,pos:[0,2.26,bz+.09]});
// ---------- PANNEAU (insert)
const pan=new T.Group();scene.add(pan);pan.position.set(20,0,0);
box(2.2,3,.05,wd,{parent:pan,pos:[0,1.2,-.1]});box(.62,1.25,.06,brass,{parent:pan,pos:[0,1.2,0]});
const lab=(s,col='#2a1c12',bg='#f2e3bb')=>new T.MeshToonMaterial({map:tex(128,128,(c)=>{c.fillStyle=bg;c.fillRect(0,0,128,128);c.fillStyle=col;c.font=(s.length>1?60:78)+'px M';c.textAlign='center';c.textBaseline='middle';c.fillText(s,64,70)})});
let btn;const ring=[];
for(let i=0;i<10;i++){const x=(i%3-1)*.17,y=1.7-Math.floor(i/3)*.17;const s=String(9-i);cyl(.066,.066,.05,steel,{parent:pan,pos:[i==9?0:x,y,.04],rot:[Math.PI/2,0,0],line:.007});mesh(new T.CircleGeometry(.05,24),lab(s),{parent:pan,line:0,pos:[i==9?0:x,y,.068]})}
const tape=tex(256,96,(c)=>{c.fillStyle='#e6d9b0';c.fillRect(0,0,256,96);c.fillStyle='#a3211d';c.font='34px M';c.textAlign='center';c.fillText('NE PAS',128,42);c.fillText('TOUCHER',128,80)});
box(.36,.13,.012,toon(0xffffff,{map:tape}),{parent:pan,pos:[.03,1.005,.05],rot:[0,0,.06],line:.006});
btn=new T.Group();pan.add(btn);btn.position.set(0,.81,.04);const btnM=toon(0x9c1f1c,{emissive:0x000000});cyl(.105,.11,.07,btnM,{parent:btn,rot:[Math.PI/2,0,0]});mesh(new T.CircleGeometry(.085,30),lab('-7','#fff','#b3241f'),{parent:btn,line:0,pos:[0,0,.037]});
const fing=new T.Group();pan.add(fing);{const sk=toon(0xb9754a),ct=toon(0x66733a);mesh(new T.CapsuleGeometry(.042,.2,8,16),sk,{parent:fing,rot:[1.15,0,0],pos:[0,-.045,.1]});sph(.13,sk,{parent:fing,pos:[.02,-.17,.29],scale:[1.05,.85,1]});for(let i=0;i<3;i++)mesh(new T.CapsuleGeometry(.04,.07,6,12),sk,{parent:fing,pos:[.075+i*.062,-.13,.19+i*.02],rot:[.3,0,0]});mesh(new T.CapsuleGeometry(.04,.1,6,12),sk,{parent:fing,pos:[-.1,-.13,.22],rot:[.6,0,-.5]});cyl(.15,.17,.6,ct,{parent:fing,pos:[.1,-.42,.52],rot:[-.75,0,.2]})}
// ---------- COULOIR -7
const low=new T.Group();scene.add(low);
const conc=tex(1024,512,(c,w,h)=>{c.fillStyle='#4a5a66';c.fillRect(0,0,w,h);c.fillStyle='#2f3d49';c.fillRect(0,330,w,182);c.fillStyle='#c78a2b';c.fillRect(0,318,w,14);const r=rng(8);c.strokeStyle='rgba(10,14,20,.7)';for(let i=0;i<14;i++){let x=r()*w,y=r()*h;c.lineWidth=1.5+r()*3;c.beginPath();c.moveTo(x,y);for(let k=0;k<6;k++)c.lineTo(x+=r()*50-25,y+=r()*50-10);c.stroke()}for(let i=0;i<26;i++){const x=r()*w;const G=c.createLinearGradient(0,0,0,200+r()*250);G.addColorStop(0,'rgba(8,12,18,.55)');G.addColorStop(1,'rgba(8,12,18,0)');c.fillStyle=G;c.fillRect(x,0,8+r()*24,460)}grunge(c,w,h,200)},[3,1]);
const cm=toon(0xffffff,{map:conc});
for(const s of[-1,1])plane(14,3.6,cm,{parent:low,pos:[s*1.75,1.8,6],rot:[0,-s*Math.PI/2,0]});
plane(3.5,14,toon(0xffffff,{map:tileT('#46525c','#333d47',[2,8])}),{parent:low,pos:[0,0,6],rot:[-Math.PI/2,0,0]});plane(3.5,14,0x20262e,{parent:low,pos:[0,3.6,6],rot:[Math.PI/2,0,0]});plane(3.5,3.6,0x0c0f16,{parent:low,pos:[0,1.8,12.6],rot:[0,Math.PI,0]});
const pip=toon(0x7a4a38);for(const [x,y,r] of[[-1.5,3.2,.11],[-1.25,3.35,.07],[1.45,3.25,.09]])cyl(r,r,14,pip,{parent:low,pos:[x,y,6],rot:[Math.PI/2,0,0]});
for(let i=0;i<4;i++)for(const s of[-1,1]){const z=2+i*2.6+(s>0?1.1:0);box(.1,2.2,1.0,toon([0x5c2a2a,0x2f4a4a,0x4a3a5a][(i+(s>0?1:0))%3]),{parent:low,pos:[s*1.74,1.1,z]});sph(.045,brass,{parent:low,pos:[s*1.66,1.05,z-.35],line:.006});box(.02,.3,.4,0xd8c89a,{parent:low,pos:[s*1.67,1.7,z],rot:[(i%2-.5)*.2,0,0],line:.006})}
{const mat=toon(0x9a7a45);for(let i=0;i<7;i++){const b=box(.3+i%3*.08,.24,.3,[0xa67c48,0x8a6238,0xb08a56][i%3],{parent:low,pos:[(i%2?1.35:-1.35)+(i%3)*.04,.12,2.4+i*1.15],rot:[0,i*.7,0]})}} 
const redL=sph(.1,new T.MeshBasicMaterial({color:0xff2a20}),{parent:low,pos:[0,3.45,3.4],line:0,shadow:false});
// flaques lumineuses
for(let i=0;i<5;i++)mesh(new T.CircleGeometry(.4+i%2*.2,28),new T.MeshBasicMaterial({color:0x7a2430,transparent:true,opacity:.35}),{parent:low,line:0,shadow:false,pos:[(i%3-1)*.7,.006,1.6+i*1.5],rot:[-Math.PI/2,0,0],scale:[1,.5,1]});
const idris=makeIdris();scene.add(idris.root);const cr=makeCreature();scene.add(cr.root);
// ---------- MONTAGE
let TL,DUR;const J=await(await fetch(Q.get('tl')||'timing.json')).json();TL=J.lines;DUR=J.dur;window.DUR=DUR;
await document.fonts.load('40px M');
const by=n=>TL.find(l=>l.shot===n);
const V3=(...a)=>new T.Vector3(...a);
function lamp(k,kc,kp,kt,h,h1,h2,rc,f=0,fc=0xffffff,fp=[0,1,0],bg=0x05060a,fog=0){key.intensity=k;key.color.set(kc);key.position.set(...kp);key.target.position.set(...kt);hemi.intensity=h;hemi.color.set(h1);hemi.groundColor.set(h2);rim.color.value.set(rc);fill.intensity=f;fill.color.set(fc);fill.position.set(...fp);scene.background=new T.Color(bg);scene.fog=fog?new T.Fog(bg,fog,fog*3.2):null}
const L={hall:(k=1)=>lamp(34*k,0xffb870,[.5,3.5,2.8],[0,.9,-1],.62*k,0xffd0a8,0x2a2040,0x86b4ff,4,0x5577ff,[-2.4,1.4,2]),
 cab:(k=1,red=0)=>lamp(red?20*k:22*k,red?0xff4433:0xffd9a0,[.35,2.5,-.55],[0,1.1,-2.4],red?.6:.7,red?0xff9a90:0xffe0c0,red?0x2a0a20:0x402030,red?0xff8877:0xffd0a0,red?3:2,red?0x4466ff:0xffcc88,[-.7,1.2,-.6]),
 low:(k=1)=>lamp(52*k,0xff5a48,[.5,3.3,1.6],[0,1,4],1.15*Math.max(k,.35),0x8fa8e0,0x1a1028,0x8fd0ff,14,0xffb860,[0,1.7,-.7],0x05070d,5)};
const C=(px,py,pz,tx,ty,tz,fov)=>{cam.position.set(px,py,pz);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(tx,ty,tz)};
const shots={
 hall(t,k,S){const f=S<.12||(S>1.9&&S<1.98)?.25:1;L.hall(f);const z=mix(5.4,4.5,k);C(mix(.55,.35,k),1.45,z,0,1.45,-1,44);scr.set('0');return{i:{p:[-.18,0,.45],ry:2.75,lid:.5,lx:.3},door:0}},
 cu1(t,k){L.hall();C(mix(.12,.06,k),1.72,mix(3.6,3.35,k),0,1.60,.5,30);scr.set('0');return{i:{p:[0,0,.6],ry:-.05,hy:mix(.32,.0,ss(.05,.25,k)),lid:.52,lx:mix(.5,0,ss(.05,.25,k)),brow:.6,hz:.05},door:0}},
 button(t,k,S,l){lamp(11,0xffd9a0,[20.8,2.4,2],[20,1,0],.6,0xffe8d0,0x503040,0xffe0b0);const press=l.press??(l.end-l.t0+.12);const g=ss(press-.75,press,S);const z=mix(1.95,1.5,k);C(20.14,.98,z+.25,20,.80,0,38);const on=S>press;fing.position.set(mix(.45,.0,g),mix(.3,.78,g),mix(.6,.115,g)-(on?.018:0));btn.position.z=on?.02:.04;btnM.emissive.set(on?0xff2200:0);return{pan:1,flash:on?Math.max(0,.45-(S-press)*1.2):0}},
 cabin(t,k,S){const fl=Math.sin(S*31)>-.75?1:.25;L.cab(fl,1);const sh=.018*(1-k*.4);C(Math.sin(S*47)*sh,1.5+Math.cos(S*53)*sh,mix(1.5,1.1,k),0,1.42,-2,42);scr2.set(String(-Math.min(6,Math.floor(k*7.5)))||'0');neon.material.color.set(fl>.5?0xff6a50:0x401010);return{i:{p:[0,0,-1.95],lid:.55,ly:-.1,lx:Math.sin(S)*.2,sway:Math.sin(S*9)*.02},cabin:1,noDoor:1}},
 cabincu(t,k,S,l){L.cab(1,1);C(.1,1.68,mix(.95,.75,k),0,1.60,-2,31);scr2.set('-6');neon.material.color.set(0xff6a50);const d=l.start-l.t0;return{i:{p:[0,0,-1.95],lid:.58,sip:ss(.0,.3,S)*(1-ss(d-.35,d-.02,S)),hy:.06,brow:.2},cabin:1,noDoor:1}},
 reveal(t,k,S,l){const pre=l.start-l.t0;const a=S/pre;L.low(a<1?mix(.12,.3,a):1);const gz=mix(5.6,4.35,ss(.9,1.25,a));if(a<1){C(0,1.62,mix(-1.4,-.7,ss(0,1,a)),0,1.55,4,46);}else{const u=(S-pre)/(l.t1-l.t0-pre);C(.5,1.0,mix(-1.5,-1.2,u),.0,1.62,4,50)}
   return{i:a<1?null:{p:[-.58,0,1.6],ry:.12,lid:.5},cr:{p:[.12,0,gz],open:i=>ss(.38+i*.06,.43+i*.06,a),reach:ss(.95,1.35,a)*.95,ly:-.5,lx:-.3},dark:a<1?.0:0,door:a<1?ss(0,.3,a):1,low:1}},
 cu2(t,k){L.low(1);lamp(17,0xff7a55,[1.4,2.6,3.6],[0,1.5,1],.75,0x9fb8e8,0x2a1830,0xff7a5a,9,0xffc070,[-1.2,2,-.4],0x05070d,0);C(-.06,1.6,mix(4.2,3.95,k),0,1.62,1,30);return{i:{p:[0,0,1.05],lid:.5,ly:-.35,hx:-.1,hz:.07,brow:1},low:1,door:1,cabin:1}},
 monster(t,k,S){L.low(1);C(-.1,1.4,mix(.6,.8,k),.05,1.12,4.3,40);return{cr:{p:[.05,0,4.3],open:.95,reach:.15,ly:-.35,shy:.15},low:1,door:1}},
 two(t,k,S){lamp(24,0xff7a55,[1.2,2.9,4.6],[0,1.2,1.4],.8,0x9fb8e8,0x2a1830,0xff7a5a,9,0xffc070,[-1.1,2,-.4],0x05070d,0);C(.35,1.35,mix(5.5,4.9,k),0,1.36,1.4,34);return{i:{p:[0,0,1.4],ry:.05,lid:.5,point:ss(.12,.26,k),hy:Math.sin(S*3)*.05,brow:.7,hx:-.06,ly:-.2},low:1,door:1,cabin:1}},
 shrink(t,k,S,l){L.low(1);const pre=l.start-l.t0,u=ss(.1,pre,S);C(0,mix(1.35,.95,u),1.9,0,mix(1.3,.72,u),4.3,40);return{cr:{p:[0,0,4.2],s:mix(.8,.5,u),shy:1,open:mix(1.05,.8,u),lx:S>pre+.5?.7:0,ly:.35},low:1,door:1}},
 exit(t,k,S,l){L.hall();const pre=l.start-l.t0,dO=ss(.15,.6,S);scr.set('0');C(.2,1.4,mix(5.2,4.9,k),0,1.35,-1,42);const w=clamp((S-.5)/(l.t1-l.t0-.5));scr2.set('0');neon.material.color.set(0xfff0c8);return{i:{p:[0,0,mix(-1.9,.7,w)],lid:.55,walk:S>.5?S*1.35:null,sip:0},door:dO,cabin:1,warm:1}},
 cu3(t,k){L.hall();scr.set('0');C(-.1,1.72,mix(3.8,3.6,k),0,1.60,.7,30);return{i:{p:[0,0,.75],hy:-.12,lid:.55,lx:-.2,smile:ss(.5,.9,k)},door:1,cabin:1,warm:1}},
 end(t,k,S,l){L.hall();scr.set('-7','#59ff8a');const u=ss(0,.45,S),v=l.end-l.t0;scr2.set('0');C(mix(.1,.2,k),1.35,mix(5.5,5.2,k),.1,1.12,0,38);const looked=ss(v+.15,v+.4,S);return{i:{p:[-.4,0,.7],ry:.1,lid:mix(.55,.38,looked),lx:looked*.9,hy:looked*.55,brow:looked,smile:0},cr:{p:[mix(1.5,.62,u),0,-.35],s:.62,ry:-.15,open:1.05,cupOn:1,shy:.5,lx:-.4,ly:.2,hop:Math.abs(Math.sin(S*9))*(1-u)*.12},door:1,cabin:1,warm:1}}
};
const small=document.createElement('canvas');small.width=W/4;small.height=H/4;const sc=small.getContext('2d');
const gr=document.createElement('canvas');gr.width=gr.height=256;{const c=gr.getContext('2d'),d=c.createImageData(256,256),r=rng(11);for(let i=0;i<d.data.length;i+=4){const v=r()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=16}c.putImageData(d,0,0)}
const vg=o.createRadialGradient(W/2,H*.46,H*.22,W/2,H*.5,H*.66);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(2,0,8,.72)');
function env(l,t){if(t<l.start||t>l.end)return 0;if(l.env){const x=(t-l.start)*l.envRate;return l.env[Math.floor(x)]||0}return .25+.6*Math.abs(Math.sin((t-l.start)*13))}
function chunks(l){if(l.ch)return l.ch;const w=l.text.split(' ');let hot=false;const ws=w.map(x=>{const s0=hot||x.includes('*');const n=(x.match(/\*/g)||[]).length;if(n==1)hot=!hot;return{s:x.replaceAll('*','').replaceAll('_',' '),r:s0}});
 const g=[];let cur=[];for(let i=0;i<ws.length;i++){if(/^[?!:]$/.test(ws[i].s)&&cur.length){cur.push(ws[i]);}else{if(cur.map(a=>a.s).join(' ').length+ws[i].s.length>15&&cur.length){if(/^[?!]$/.test(ws[i+1]?.s)&&0);g.push(cur);cur=[]}cur.push(ws[i])}}g.push(cur);
 const tot=g.reduce((a,c)=>a+c.map(x=>x.s).join('').length+2,0);let a=l.start;l.ch=g.map((c,i)=>{const d=(l.end-l.start)*(c.map(x=>x.s).join('').length+2)/tot,r={c,a,b:a+d};a+=d;return r});l.ch.at(-1).b=Math.min(l.end+.25,l.t1);return l.ch}
function subs(l,t){for(const g of chunks(l))if(t>=g.a&&t<g.b){const k=W/720,p=clamp((t-g.a)/.1),s=.86+.14*p;o.save();o.translate(W/2,H*.695);o.scale(s*k,s*k);o.font='58px M';o.textBaseline='middle';o.textAlign='left';o.lineJoin='round';
 const sp=17,ww=g.c.map(x=>o.measureText(x.s).width),tw=ww.reduce((a,b)=>a+b+sp,-sp),f=Math.min(1,600/tw);o.scale(f,f);let x=-tw/2;g.c.forEach((q,i)=>{o.shadowColor='rgba(0,0,0,.8)';o.shadowBlur=14;o.strokeStyle='#0a0508';o.lineWidth=13;o.strokeText(q.s,x,0);o.shadowBlur=0;o.fillStyle=q.r?'#ffc12e':'#fff';o.fillText(q.s,x,0);x+=ww[i]+sp});o.restore()}}
window.frame=t=>{const l=TL.findLast(x=>t>=x.t0)||TL[0],S=t-l.t0,k=clamp(S/(l.t1-l.t0));
 pan.visible=low.visible=cab.visible=hall.visible=false;idris.root.visible=cr.root.visible=false;
 const r=shots[l.shot](t,k,S,l);const m=env(l,t);
 pan.visible=!!r.pan;low.visible=!!r.low;if(!r.pan&&!r.low){cab.visible=!!(r.cabin||r.door);hall.visible=!r.noDoor}if(r.low)cab.visible=!!r.cabin;
 doors.forEach((d,i)=>d.position.x=(i?1:-1)*(.46+.9*(r.door||0)));
 if(r.i){idris.root.visible=true;idris.root.position.set(...r.i.p);idris.root.rotation.y=r.i.ry||0;const bl=(t%3.1);const tt=Math.floor(t*12)/12;idris.update({...r.i,t:tt,mouth:l.who=='I'?m:0,blink:bl<.05||(bl>.1&&bl<.15)?.8:bl<.1?1:0,hx:(r.i.hx||0)+(l.who=='I'?m*-.035:0)})}
 if(r.cr){cr.root.visible=true;cr.root.position.set(...r.cr.p);cr.root.position.y+=r.cr.hop||0;cr.root.scale.setScalar(r.cr.s||1);cr.root.rotation.y=(r.low&&l.shot!='x'?Math.PI:0)+(r.cr.ry||0);cr.update({...r.cr,t:Math.floor(t*12)/12,talk:l.who=='C'?m:0})}
 R3.render(scene,cam);
 o.globalCompositeOperation='source-over';o.globalAlpha=1;o.drawImage(R3.domElement,0,0,W,H);
 sc.filter='brightness(.72) contrast(1.9) blur('+W/90+'px)';sc.drawImage(R3.domElement,0,0,W/4,H/4);
 o.globalCompositeOperation='screen';o.globalAlpha=.34;o.drawImage(small,0,0,W,H);o.globalCompositeOperation='source-over';
 // poussières
 const rr=rng(21);o.fillStyle=r.low?'#ffb0a0':'#ffe9c0';for(let i=0;i<46;i++){const x=(rr()*W+t*(6+rr()*14))%W,y=(rr()*H+H*4-t*(8+rr()*16))%H;o.globalAlpha=.12+.3*Math.abs(Math.sin(t*1.3+i));o.beginPath();o.arc(x,y,(.8+rr()*2.2)*W/720,0,7);o.fill()}
 o.globalAlpha=1;o.fillStyle=vg;o.fillRect(0,0,W,H);
 if(r.flash){o.fillStyle=`rgba(255,40,20,${r.flash})`;o.fillRect(0,0,W,H)}
 o.globalCompositeOperation='overlay';const n=Math.floor(t*24);for(let y=-((n*97)%256);y<H;y+=256)for(let x=-((n*53)%256);x<W;x+=256)o.drawImage(gr,x,y);o.globalCompositeOperation='source-over';
 subs(l,t);return true};
window.shot=(t,q=.94)=>{frame(t);return out.toDataURL('image/jpeg',q)};window.ready=true;
