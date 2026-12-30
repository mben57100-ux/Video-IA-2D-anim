// LE VOISIN DU -7 : créature originale, tas de poils, sept yeux dépareillés, antennes en tuyau de cuivre, col de paillasson
import * as T from 'three';import {toon,mesh,sph,cyl,Limb,rng,ss,clamp} from './kit.js';import {tea} from './idris.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
export function makeCreature(){const root=new T.Group(),R=rng(5),fur=toon(0x4a3a80),fur2=toon(0x5b469a),bone=toon(0xe9dfc0),cu=toon(0xb8623a);
 const w=y=>.86*Math.pow(Math.max(0,Math.sin(Math.PI*(.2+.8*y/2.3))),.55); // largeur selon la hauteur
 const pf=[];for(let i=0;i<=24;i++){const y=i/24*2.3;pf.push(new T.Vector2(i==24?0:w(y),y))}
 mesh(new T.LatheGeometry(pf,36),fur,{parent:root,scale:[1,1,.8]});
 const tufts=new T.InstancedMesh(new T.ConeGeometry(.1,.34,6),fur,420),out=new T.InstancedMesh(new T.ConeGeometry(.115,.38,6),new T.MeshBasicMaterial({color:0x07060a,side:T.BackSide}),420),m=new T.Matrix4(),q=new T.Quaternion();
 for(let i=0;i<420;i++){const y=.08+R()*2.05,a=R()*Math.PI*2,r=w(y);const x=Math.sin(a)*r,z=Math.cos(a)*r*.8;const front=Math.cos(a)>.35&&y>.75&&y<1.95&&Math.abs(x)<.68;
  const n=V(x,-.75,z).normalize();q.setFromUnitVectors(V(0,1,0),n);const s=front?.001:.7+R()*.7;m.compose(V(x*.97,y,z*.97),q,V(s,s,s));tufts.setMatrixAt(i,m);out.setMatrixAt(i,m);tufts.setColorAt(i,new T.Color(R()>.6?0xc8b0ff:0xffffff))}
 tufts.castShadow=true;root.add(tufts,out);
 const eyes=[[-.33,1.55,.17],[.2,1.68,.21],[.5,1.36,.11],[-.05,1.32,.1],[-.57,1.25,.085],[-.12,1.9,.09],[.43,1.87,.07]].map(([x,y,r],i)=>{
  const z=Math.sqrt(Math.max(.02,1-(x/w(y))**2))*w(y)*.8-.02,g=new T.Group();g.position.set(x,y,z);root.add(g);
  const ball=mesh(new T.SphereGeometry(r,24,18),new T.MeshBasicMaterial({color:i%3==1?0xffb347:0xf6f0a0}),{parent:g,shadow:false});
  const pu=new T.Mesh(new T.SphereGeometry(r*.42,16,12),new T.MeshBasicMaterial({color:0x120616}));g.add(pu);return{g,r,pu}});
 // bouche large, dents carrées comme des touches de piano
 const mg=new T.Group();mg.position.set(0,1.0,.67);root.add(mg);
 mesh(new T.SphereGeometry(.36,30,16),new T.MeshBasicMaterial({color:0x1a0616}),{parent:mg,scale:[1.15,.42,.28]});
 const teeth=[];for(let r=0;r<2;r++)for(let i=0;i<7;i++){const x=-.3+i*.1,tm=mesh(new T.BoxGeometry(.075,.09+R()*.05,.04),(i==4&&r==0)?toon(0xffc840):bone,{parent:mg,line:.007,rot:[0,-x*.6,(R()-.5)*.25],pos:[x,(r?-1:1)*(.115-Math.abs(x)*.16),.1-Math.abs(x)*.13]});teeth.push(tm)}
 // antennes en tuyau
 for(const s of[-1,1]){const cu1=new T.CatmullRomCurve3([V(s*.25,2.05,0),V(s*.38,2.45,0),V(s*.62,2.52,.05),V(s*.66,2.75,.05)]);mesh(new T.TubeGeometry(cu1,24,.045,10),cu,{parent:root});cyl(.075,.075,.07,cu,{parent:root,pos:[s*.66,2.77,.05]});cyl(.07,.07,.06,cu,{parent:root,pos:[s*.36,2.4,0],rot:[0,0,s*-.5]})}
 const arms=[-1,1].map(s=>{const l=new Limb(root,.13,.075,.95,fur2),h=new T.Group();root.add(h);sph(.14,fur2,{parent:h});for(let i=0;i<4;i++)mesh(new T.ConeGeometry(.045,.32,8),bone,{parent:h,pos:[-.11+i*.073,-.2,.05],rot:[Math.PI-.25,0,(i-1.5)*.12]});return{s,l,h}});
 const cup=tea(root,2.6);
 return{root,eyes,cup,update({t,open=1,talk=0,reach=0,shy=0,lx=0,ly=0,cupOn=0}){root.rotation.z=Math.sin(t*1.3)*.02;const br=1+Math.sin(t*2.2)*.015;root.children[0].scale.set(br,1,.8*br);
  eyes.forEach((e,i)=>{const o=typeof open=='function'?open(i):open,bl=((t*.7+i*.37)%3)<.09?0.08:1;e.g.scale.set(1,Math.max(.02,o*bl),1);e.g.visible=o>.02;const X=lx+.12*Math.sin(t+i),Y=ly+.1*Math.cos(t*.8+i*2);e.pu.position.set(X*e.r*.6,Y*e.r*.6,e.r*.72)});
  mg.scale.set(1-shy*.55,.25+talk*1.35+(1-shy)*.25,1);
  arms.forEach((a,i)=>{const s=a.s,H=V(s*(1.05-shy*.75),.45+reach*1.5+shy*.32,.35+reach*.75+shy*.55);if(cupOn&&i==1)H.set(.5,.62,.98);a.l.set(V(s*.62,1.35,0),H,V(s,.5,-.3));a.h.position.copy(H);a.h.rotation.set(-reach*1.5-shy*.5,0,s*.2);if(cupOn&&i==1)a.h.rotation.set(-1.4,0,.2)});
  cup.visible=!!cupOn;cup.position.set(.5,.72,1.16)}}
}
