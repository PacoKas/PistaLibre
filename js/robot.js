// Los robots de PistaLibre, con piezas LEGO de verdad: el de siempre y los de Junior y Senior. Las formas salen de la biblioteca LDraw (ldraw.org, CC BY 4.0).
// Unidades: mm. x = frente, y = arriba, z = lado derecho. El origen es el centro del eje de las llantas, en el piso.
import * as THREE from 'three';
import { CUERPOS,reposo } from './cuerpos.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const WHEEL_R=28;
const HEX={0:'#191b1e',1:'#0a58b0',3:'#0b8f9a',4:'#c91a1a',14:'#f3b90d',15:'#efeee9',47:'#dfe6ea',71:'#a3a8ad',72:'#666a6e',322:'#35b1c9',334:'#c9a23a',494:'#c8a24a',511:'#efeee9',goma:'#1b1c1e'};
const mats={};export const material=c=>mats[c]??=new THREE.MeshStandardMaterial({color:HEX[c]||HEX[15],roughness:c=='goma'?.85:c==334||c==494?.3:.38,metalness:c==334||c==494?.6:0});
const L=.4; // 1 unidad LDraw = 0.4 mm

const P={};export const datos=(k='robot')=>P[k]??=fetch(new URL(`../modelo/${k}.bin`,import.meta.url)).then(r=>{if(!r.ok)throw Error(k+'.bin');return r.arrayBuffer()}).then(b=>{
  const n=new DataView(b).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),o=4+n;
  const inst=h.inst.map(([part,col,step,g,...q])=>({part,col,step,g,m:new THREE.Matrix4().set(q[0]*1,q[1],q[2],q[9]*8,q[3],q[4],q[5],q[10]*8,q[6],q[7],q[8],q[11]*8,0,0,0,1)}));
  return{b,o,parts:h.parts,inst,geo:{}}});
// geometría de una pieza, un trozo por color: [[color,geometría]]. 16 es el color propio de la pieza
export function trozos(D,part){return D.geo[part]??=(()=>{const p=D.parts[part],pos=new Int16Array(D.b.slice(D.o+p.p,D.o+p.p+p.v*6)),nor=new Int8Array(D.b.slice(D.o+p.n,D.o+p.n+p.v*3)),raw=D.b.slice(D.o+p.i,D.o+p.i+p.c*p.w),ix=p.w==2?new Uint16Array(raw):new Uint32Array(raw);
  const make=l=>{const m=new Map(),v=[],n=[],k=l.map(i=>{let j=m.get(i);if(j===undefined){m.set(i,j=m.size);for(let a=0;a<3;a++){v.push(pos[i*3+a]/100*L);n.push(nor[i*3+a]/127)}}return j});const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setIndex(k);return g};
  const out=[];for(const[c,s,n]of p.g){const l=Array.from(ix.subarray(s,s+n));
    if(part=='39367'){const a=[],b=[];for(let i=0;i<l.length;i+=3){const t=l.slice(i,i+3);(t.every(q=>Math.hypot(pos[q*3],pos[q*3+1])>5900)?a:b).push(...t)}out.push(['goma',make(a)],[322,make(b)])}
    else out.push([c,make(l)])}
  return out})()}
let perno;const simple=()=>perno??=[[16,new THREE.CylinderGeometry(2.35,2.35,15.8,10).rotateZ(Math.PI/2)]];
export const color=(c,i)=>c===16?(i.col??15):c;
const EJES={llantaI:[0,28,0],llantaD:[0,28,0],brazoAI:[56,0,-44],brazoAD:[56,0,44],brazoBI:[-56,0,-44],brazoBD:[-56,0,44]};
for(const[k,x]of[['ideal',56],['ideat',-56]])for(const[s,z]of[['I',-12],['D',12]])EJES[k+s]=[x,0,z];

function carga(cual,G,EJES,bot){return datos(cual).then(D=>{const by=new Map();
    for(const i of D.inst){const g=G[i.g],c=EJES[i.g]||[0,0,0],m=new THREE.Matrix4().makeTranslation(-c[0],-c[1],-c[2]).multiply(i.m);
      for(const[c0,q]of i.part=='2780'?simple():trozos(D,i.part)){const k=i.g+'|'+color(c0,i),h=(i.part=='2780'?q.clone():new THREE.BufferGeometry().copy(q)).applyMatrix4(m);if(h.attributes.uv)h.deleteAttribute('uv');if(!by.has(k))by.set(k,[]);by.get(k).push(h)}}
    for(const[k,l]of by){const[g,c]=k.split('|'),m=new THREE.Mesh(mergeGeometries(l),material(c));m.castShadow=m.receiveShadow=true;G[g].add(m);l.forEach(x=>x.dispose())}
    bot.userData.listo=true}).catch(e=>console.error('No cargó el modelo del robot',e))}
// cable plano que pasa por esos puntos
function cable(p,w=7){const c=new THREE.CatmullRomCurve3(p.map(q=>new THREE.Vector3(...q)),false,'centripetal'),n=48,pos=[],nor=[],ix=[],T=new THREE.Vector3(),W=new THREE.Vector3(),N=new THREE.Vector3(),up=new THREE.Vector3(0,0,1);
    for(let i=0;i<=n;i++){const q=c.getPoint(i/n);c.getTangent(i/n,T);W.copy(up).addScaledVector(T,-up.dot(T)).normalize();N.crossVectors(T,W);for(const[a,b]of[[-1,1],[1,1],[1,-1],[-1,-1]]){pos.push(q.x+W.x*a*w/2+N.x*b*.7,q.y+W.y*a*w/2+N.y*b*.7,q.z+W.z*a*w/2+N.z*b*.7);nor.push(N.x*b,N.y*b,N.z*b)}
      if(i<n)for(let k=0;k<4;k++){const a=i*4+k,b=i*4+(k+1)%4;ix.push(a,a+4,b,b,a+4,b+4)}}
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setIndex(ix);const m=new THREE.Mesh(g,mats.cable??=new THREE.MeshStandardMaterial({color:'#24262a',roughness:.6,side:THREE.DoubleSide}));m.castShadow=m.receiveShadow=true;return m}
function base(){
  const bot=new THREE.Group(),G={cuerpo:new THREE.Group()};bot.add(G.cuerpo);
  for(const[k,p]of Object.entries(EJES)){const g=G[k]=new THREE.Group();g.position.set(...p);bot.add(g)}
  // los engranes de 24 siguen solos a los brazos
  for(const[e,k]of[['A','ideal'],['B','ideat']])for(const s of'ID')G['brazo'+e+s].userData.gira=G[k+s];
  const listo=carga('robot',G,EJES,bot),pon=p=>G.cuerpo.add(cable(p)); // del hub a cada motor y sensor
  for(const k of[1,-1]){const z=-4; // un lado del hub y el otro
    pon([[27*k,79,z],[33*k,80,z],[34*k,92,z],[24*k,99,z],[8*k,93,z],[-6*k,91,z]]);
    pon([[27*k,79,z-16],[34*k,81,z-16],[33*k,72,z-16],[32*k,60,z-16],[33*k,46,z-16]]);
    pon([[27*k,79,z+16],[34*k,81,z+16],[33*k,72,z+16],[32*k,60,z+16],[33*k,46,z+16]])}
  const arms=['brazoAI','brazoAD','brazoBI','brazoBD'].map(k=>G[k]),wheels=[G.llantaI,G.llantaD];
  const engranes=()=>arms.forEach(a=>a.userData.gira.rotation.y=-a.rotation.y*40/24);
  // to: 0 abierta, 65 brazos derechos, 100 cerrada
  const pose=(e,to)=>{const a=(65-to)*Math.PI/180,i=e=='A'?0:2,d=e=='A'?1:-1;arms[i].rotation.y=d*a;arms[i+1].rotation.y=-d*a;engranes()};
  // los cuatro ángulos que da la simulación
  const mueve=q=>{arms.forEach((g,i)=>g.rotation.y=q[i]);engranes()};
  return{bot,wheels,pose,arms,mueve,listo};
}

// ---- Los robots de Junior y Senior: un elevador de paralelogramo que sube el carro con las dos garras ----
const LARGO=80,EJE2={llantaI:[0,28,0],llantaD:[0,28,0],pinonE:[0,84,0],brazoE:[0,108,0],brazoE2:[0,132,0],carro:[0,0,0],pinonI:[88,0,-60],pinonD:[88,0,60],dedoI:[88,0,-76],dedoD:[88,0,76]};
function conElevador(cual){
  const bot=new THREE.Group(),G={cuerpo:new THREE.Group()};bot.add(G.cuerpo);
  for(const[k,p]of Object.entries(EJE2)){const g=G[k]=new THREE.Group();g.position.set(...p);(/^(pinon|dedo)[ID]$/.test(k)?G.carro:bot).add(g)}
  const listo=carga(cual,G,EJE2,bot),pon=p=>G.cuerpo.add(cable(p));
  pon([[-77,79,-20],[-82,77,-20],[-83,62,-22],[-78,44,-22],[-58,38,-20]]);
  pon([[-77,79,12],[-82,77,12],[-83,62,13],[-76,44,15],[-40,40,16],[-14,36,16]]);
  pon([[-77,79,-4],[-82,77,-4],[-83,60,-4],[-78,42,-3],[-30,36,-1],[20,34,2],[44,30,24]]);
  pon([[-19,79,-4],[-14,79,-4],[-9,82,-4]]);
  // los cables de las garras pasan entre las dos vigas del elevador y se mueven con él
  let suelto=[],antes=9;
  const cables=a=>{if(Math.abs(a-antes)<.02)return;antes=a;for(const m of suelto){G.cuerpo.remove(m);m.geometry.dispose()}const c=Math.cos(a),s=Math.sin(a),e=r=>[r*c,120+r*s];
    suelto=[-1,1].map(d=>{const z0=d<0?-20:12,m=cable([[-19,79,z0],[-14,84,z0],[-10,100,z0+d*4],[...e(4),d*22],[...e(34),d*30],[...e(62),d*46],[LARGO*c+2,LARGO*s+112,d*56],[LARGO*c+8,LARGO*s+100,d*60]],6);G.cuerpo.add(m);return m})};
  // q: garra izquierda, garra derecha y elevador, en radianes
  const mueve=([i,d,a])=>{G.dedoI.rotation.y=i;G.dedoD.rotation.y=d;G.pinonI.rotation.y=-3*i;G.pinonD.rotation.y=-3*d;G.brazoE.rotation.z=G.brazoE2.rotation.z=a;G.pinonE.rotation.z=-5*a;G.carro.position.set(LARGO*(Math.cos(a)-1),LARGO*Math.sin(a),0);cables(a)};
  mueve(reposo(CUERPOS[cual]));
  return{bot,wheels:[G.llantaI,G.llantaD],arms:[G.dedoI,G.dedoD],mueve,listo};
}
// cuerpo: 'junior', 'senior' o nada para el robot de siempre
export const robotModel=cuerpo=>CUERPOS[cuerpo]?conElevador(cuerpo):base();
