// Outils communs : matériaux toon, contours, membres, textures
import * as T from 'three';
export const rim={color:{value:new T.Color(.5,.7,1)},dir:{value:new T.Vector3(.8,.45,.1)}};
const g=new T.DataTexture(new Uint8Array([70,130,215,255]),4,1,T.RedFormat);g.minFilter=g.magFilter=T.NearestFilter;g.needsUpdate=true;
export function toon(color,o={}){const m=new T.MeshToonMaterial({color,gradientMap:g,...o});
 m.onBeforeCompile=s=>{s.uniforms.rc=rim.color;s.uniforms.rd=rim.dir;
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform vec3 rc;uniform vec3 rd;')
  .replace('#include <opaque_fragment>',`float rf=1.-abs(dot(normalize(normal),normalize(vViewPosition)));
  outgoingLight+=rc*smoothstep(.58,.7,rf)*smoothstep(.1,.4,dot(normalize(normal),normalize(rd)));\n#include <opaque_fragment>`)};
 return m}
const lines={};
function lineMat(w){return lines[w]??=(()=>{const m=new T.MeshBasicMaterial({color:0x07060a,side:T.BackSide});
 m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',
 `vec3 sc=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz));vec3 transformed=position+normalize(normal/sc)*${w.toFixed(4)}/sc;`)};
 m.customProgramCacheKey=()=>'l'+w;return m})()}
export function mesh(geo,mat,{line=.011,shadow=true,pos,rot,scale,parent}={}){
 const m=new T.Mesh(geo,mat.isMaterial?mat:toon(mat));m.castShadow=shadow;m.receiveShadow=true;
 if(line)m.add(new T.Mesh(geo,lineMat(line)));
 if(pos)m.position.set(...pos);if(rot)m.rotation.set(...rot);if(scale)Array.isArray(scale)?m.scale.set(...scale):m.scale.setScalar(scale);
 parent?.add(m);return m}
export const box=(w,h,d,mat,o)=>mesh(new T.BoxGeometry(w,h,d),mat,o);
export const sph=(r,mat,o)=>mesh(new T.SphereGeometry(r,28,20),mat,o);
export const cyl=(a,b,h,mat,o)=>mesh(new T.CylinderGeometry(a,b,h,24),mat,o);
export function tex(w,h,draw,rep){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
export function rng(s){return()=>(s=(s*16807)%2147483647)/2147483647}
const up=new T.Vector3(0,1,0),d=new T.Vector3();
export class Limb{ // deux segments + articulation, cinématique inverse
 constructor(p,r1,r2,L,mat,mat2=mat){this.L=L;const f=(a,b,m)=>mesh(new T.CylinderGeometry(b,a,1,18),m,{parent:p});
  this.a=f(r1,(r1+r2)/2,mat);this.b=f((r1+r2)/2,r2,mat2);this.j=sph((r1+r2)/2,mat,{parent:p});}
 seg(m,A,B){d.subVectors(B,A);const l=d.length();m.position.copy(A).addScaledVector(d,.5);m.scale.set(1,l,1);m.quaternion.setFromUnitVectors(up,d.normalize())}
 set(S,H,hint){const v=new T.Vector3().subVectors(H,S);let l=v.length();const mx=this.L*2*.995;if(l>mx){v.multiplyScalar(mx/l);H.copy(S).add(v);l=mx}
  const n=v.clone().normalize(),h=hint.clone().addScaledVector(n,-hint.dot(n)).normalize();
  const E=S.clone().addScaledVector(v,.5).addScaledVector(h,Math.sqrt(this.L**2-l*l/4));
  this.seg(this.a,S,E);this.seg(this.b,E,H);this.j.position.copy(E);}}
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
export const mix=(a,b,t)=>a+(b-a)*t;
