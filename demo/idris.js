// IDRIS : héros original. Tête en œuf, grosse masse de boucles brunes, parka olive, écharpe safran, claquettes-chaussettes, thé à la menthe.
import * as T from 'three';
import {toon,mesh,box,sph,cyl,Limb,rng,ss,mix} from './kit.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function tea(p,s=1){const g=new T.Group();p.add(g);g.scale.setScalar(s);
 cyl(.062,.048,.15,toon(0xc98a2b,{emissive:0x5a3406}),{parent:g,line:.008});
 cyl(.0645,.063,.02,toon(0xffd873),{parent:g,line:0,pos:[0,.055,0]});cyl(.055,.053,.018,toon(0xffd873),{parent:g,line:0,pos:[0,-.035,0]});
 for(let i=0;i<4;i++)mesh(new T.SphereGeometry(.035,10,8),toon(0x3f9a4a),{parent:g,line:.005,pos:[Math.cos(i*1.7)*.025,.095+i*.008,Math.sin(i*1.7)*.025],scale:[1,.4,.6],rot:[i,i*2,.6]});
 return g}
export function makeIdris(){
 const root=new T.Group(),skin=0xb9754a,sk=toon(skin),coat=toon(0x66733a),coatD=toon(0x4b562a),saf=toon(0xf0a021),pants=toon(0x3a3340);
 // jambes
 const legs=[-1,1].map(s=>({s,l:new Limb(root,.115,.1,.36,pants),shoe:(()=>{const f=new T.Group();root.add(f);
  mesh(new T.CapsuleGeometry(.075,.13,6,14),toon(0xf1ead9),{parent:f,rot:[Math.PI/2,0,0],pos:[0,.085,.05]});
  box(.19,.045,.36,0x23202a,{parent:f,pos:[0,.02,.055]});box(.2,.055,.12,saf,{parent:f,pos:[0,.145,.1],rot:[.25,0,0]});return f})()}));
 // buste
 const up=new T.Group();root.add(up);
 const prof=[[0,.60],[.29,.60],[.315,.64],[.30,.8],[.275,1.0],[.25,1.15],[.19,1.25],[.09,1.3],[0,1.3]].map(p=>new T.Vector2(...p));
 mesh(new T.LatheGeometry(prof,32),coat,{parent:up,scale:[1,1,.72]});
 box(.018,.6,.02,0xe8dcc0,{parent:up,pos:[0,.93,.213],rot:[-.1,0,0],line:.004});
 for(const s of[-1,1]){box(.15,.13,.05,coatD,{parent:up,pos:[s*.165,.77,.185],rot:[-.04,s*.45,0],line:.008});box(.16,.045,.055,coatD,{parent:up,pos:[s*.165,.835,.187],rot:[-.04,s*.45,0],line:.008});}
 mesh(new T.TorusGeometry(.165,.082,14,28),saf,{parent:up,pos:[0,1.275,.0],rot:[Math.PI/2,0,0],scale:[1.05,.88,.9]});
 mesh(new T.TorusGeometry(.14,.07,14,28),saf,{parent:up,pos:[0,1.345,.01],rot:[Math.PI/2+.12,.08,0]});
 const tail=box(.125,.36,.045,saf,{parent:up,pos:[.12,1.06,.225],rot:[-.08,.2,.1]});
 for(let i=0;i<3;i++)box(.128,.022,.05,0x8b2f22,{parent:tail,line:0,pos:[0,-.13+i*.045,0]});
 // tête : œuf + visage dessiné sur texture
 const head=new T.Group();head.position.set(0,1.38,0);up.add(head);
 const geo=new T.SphereGeometry(1,56,44),p=geo.attributes.position,uv=geo.attributes.uv;
 const W=.315,H=.40,D=.30;
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const k=y<0?1-.16*y*y+.02:1.02-.07*y;
  uv.setXY(i,z>-.05?.5+x*k/2.2:.02,z>-.05?.5+y/2.2:.98);p.setXYZ(i,x*k*W,y*H+H*.95,z*k*D);}
 geo.computeVertexNormals();
 const S=1024,cv=document.createElement('canvas');cv.width=cv.height=S;const c=cv.getContext('2d');const ft=new T.CanvasTexture(cv);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=8;
 mesh(geo,toon(0xffffff,{map:ft}),{parent:head});
 for(const s of[-1,1]){sph(.066,sk,{parent:head,pos:[s*.318,.35,-.01],scale:[.6,1.1,.8]});}
 mesh(new T.TorusGeometry(.03,.008,8,16),toon(0xd9dde6),{parent:head,line:.004,pos:[-.345,.27,.01],rot:[0,.6,0]});
 sph(.042,toon(0xa8623c),{parent:head,pos:[0,.305,.292],scale:[1.15,.85,.8],line:.007});
 // boucles
 const hair=toon(0x39211a),R=rng(77);const curls=new T.Group();head.add(curls);
 for(let i=0;i<120;i++){const y=1-(i+.5)/120*1.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.39996,x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(z>.1&&y<.52+.12*Math.sin(x*7))continue;if(z>-.15&&y<.1)continue;
  const s=.072+R()*.038;mesh(new T.SphereGeometry(s,16,12),hair,{parent:curls,line:.008,pos:[x*(W+.028),H*.99+y*(H+.045),z*(D+.03)]});}
 for(const [x,y,z,s] of[[-.13,.665,.235,.07],[-.03,.69,.25,.066],[.08,.655,.255,.074],[.17,.68,.2,.07],[-.21,.63,.17,.07],[.225,.61,.15,.062]])sph(s,hair,{parent:curls,pos:[x,y,z],line:.008});
 // bras
 const arms=[-1,1].map(s=>{const l=new Limb(up,.1,.078,.29,coat);const h=new T.Group();up.add(h);
  cyl(.088,.088,.05,coatD,{parent:h,pos:[0,-.045,0],line:.008});sph(.075,sk,{parent:h,pos:[0,.03,0],scale:[.95,1.05,.8]});
  const fing=[];for(let i=0;i<4;i++)fing.push(mesh(new T.CapsuleGeometry(.021,.05,4,10),sk,{parent:h,line:.007,pos:[-.048+i*.032,.105,0]}));
  mesh(new T.CapsuleGeometry(.023,.045,4,10),sk,{parent:h,line:.007,pos:[-s*.078,.045,.02],rot:[0,0,s*.7]});return{s,l,h,fing}});
 const glass=tea(up);
 function face(f){const {lid=.55,lx=0,ly=0,mouth=0,smile=0,brow=0,blink=0}=f;c.fillStyle='#b9754a';c.fillRect(0,0,S,S);
  c.fillStyle='rgba(215,95,60,.22)';for(const s of[-1,1]){c.beginPath();c.ellipse(512+s*235,630,75,48,0,0,7);c.fill()}
  c.lineCap='round';c.lineJoin='round';
  for(const s of[-1,1]){const x=512+s*150,y=520,rx=98,ry=88,L=Math.max(lid,blink);
   c.save();c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.fillStyle='#fbf4e6';c.fill();c.clip();
   c.fillStyle='#5b3217';c.beginPath();c.arc(x+lx*48,y+18+ly*30,50,0,7);c.fill();c.fillStyle='#120a08';c.beginPath();c.arc(x+lx*48,y+18+ly*30,31,0,7);c.fill();
   c.fillStyle='#fff';c.beginPath();c.arc(x+lx*48+18,y+6+ly*30,10,0,7);c.fill();
   const yl=y-ry+2*ry*L;c.fillStyle='#9c5d39';c.fillRect(x-120,y-120,240,yl-y+120);c.strokeStyle='#150b0a';c.lineWidth=15;c.beginPath();c.moveTo(x-120,yl);c.lineTo(x+120,yl+s*4);c.stroke();c.restore();
   c.strokeStyle='#150b0a';c.lineWidth=9;c.beginPath();c.ellipse(x,y,rx,ry,0,0,7);c.stroke();
   c.strokeStyle='rgba(80,35,25,.55)';c.lineWidth=8;c.beginPath();c.arc(x,y+14,rx+6,.9,2.2);c.stroke(); // cernes
   c.strokeStyle='#2a1610';c.lineWidth=30;c.beginPath();const by=y-128-(s<0?brow*42:0);c.moveTo(x-80,by+(s<0?8:0));c.quadraticCurveTo(x,by-22,x+80,by+(s>0?8:0));c.stroke();
  }
  const mx=528,my=765;c.strokeStyle='#1c0d0b';c.fillStyle='#3a0d12';c.lineWidth=12;
  if(mouth>.12){c.beginPath();c.ellipse(mx,my+6,34+mouth*22,8+mouth*46,0,0,7);c.fill();c.save();c.clip();c.fillStyle='#c2494c';c.beginPath();c.ellipse(mx,my+48*mouth+20,34,24,0,0,7);c.fill();c.restore();c.stroke();}
  else{c.beginPath();c.moveTo(mx-52,my);c.quadraticCurveTo(mx,my+smile*30,mx+56,my-6-smile*18);c.stroke();}
  c.fillStyle='rgba(60,30,20,.5)';for(let i=0;i<9;i++){c.beginPath();c.arc(485+i*11,840+(i%2)*9,4,0,7);c.fill()} // début de bouc
  ft.needsUpdate=true}
 return{root,head,glass,update(st){const t=st.t,b=Math.sin(t*2)*.008;up.position.y=b;up.rotation.set(st.lean||0,0,(st.sway||0)+Math.sin(t*.9)*.012);
  head.rotation.set(st.hx||0,st.hy||0,(st.hz||0)+Math.sin(t*1.1)*.018);
  const w=st.walk;for(const q of legs){const ph=(w??0)*Math.PI*2+(q.s>0?Math.PI:0),z=w==null?0:Math.sin(ph)*.2,y=w==null?0:Math.max(0,Math.cos(ph))*.09;
   const A=V(q.s*(w==null?.15:.12),.1+y,z);q.l.set(V(q.s*.13,.68,0),A.clone(),V(q.s*.15,0,1));q.shoe.position.set(A.x,y,z);q.shoe.rotation.set(w==null?0:-Math.sin(ph)*.25,q.s*.22,0)}
  const sip=st.sip||0;
  // main gauche (écran droit) : verre de thé ; main droite : poche ou geste
  const hs=[st.point?V(mix(-.36,-.33,st.point),mix(.74,1.12,st.point),mix(.13,.5,st.point)):V(-.36,.74,.13),V(mix(.27,.115,sip),mix(.99,1.53,sip),mix(.40,.43,sip))];
  arms.forEach((a,i)=>{const s=a.s,H=hs[i];a.l.set(V(s*.245,1.16,0),H,V(s*.8,-.6,-.5));a.h.position.copy(H);
   if(i==1){a.h.rotation.set(-.15,-.15,1.15);}
   else{const k=st.point||0;a.h.rotation.set(mix(Math.PI*.93,1.45,k),0,mix(.25,.1,k));a.fing.forEach((f,j)=>{f.scale.y=k>.5&&j!=2?.45:1})}});
  glass.position.set(hs[1].x-.075,hs[1].y+.055,hs[1].z+.065);glass.rotation.set(-sip*.75,0,0);face(st)}}
}
