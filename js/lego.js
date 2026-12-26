// Dibuja las piezas del reto con los ladrillos de piezas.js
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M,S,P } from './piezas.js';
const COL={red:'#b8121b',blue:'#0b4ea8',green:'#157a3c',yellow:'#f5c211',white:'#e4e3dc',black:'#1a1b1d',gray:'#9ba1a6',hole:'#070708'};
const mats={};
export const plastic=c=>mats[c]??=new THREE.MeshStandardMaterial({color:COL[c]||c,roughness:c=='black'?.36:.3,metalness:0,envMapIntensity:c=='white'?.75:1});
const cache={};
export function legoModel(id){
  const key=id.replace(/\d+$/,''),m=M[key];
  const parts=cache[key]??=(()=>{
    const by={},add=(c,g)=>{(by[c]??=[]).push(g.index?g.toNonIndexed():g)};
    const cyl=(c,r,l,p,ax)=>{const g=new THREE.CylinderGeometry(r,r,l,12);if(ax=='x')g.rotateZ(Math.PI/2);if(ax=='z')g.rotateX(Math.PI/2);g.translate(...p);add(c,g)};
    const occ=new Set();for(const[,a,b,h,A,B,t]of m.p){const H=t=='p'||t=='t'?1:3;for(let i=0;i<A;i++)for(let j=0;j<B;j++)for(let k=0;k<H;k++)occ.add(`${a+i},${b+j},${h+k}`)}
    for(const[c,a,b,h,A,B,t]of m.p){
      const H=t=='p'||t=='t'?1:3,g=new RoundedBoxGeometry(A*S-.2,H*P-.1,B*S-.2,1,.42);g.translate((a+A/2)*S,(h+H/2)*P,(b+B/2)*S);add(c,g);
      if(t!='t')for(let i=0;i<A;i++)for(let j=0;j<B;j++)if(!occ.has(`${a+i},${b+j},${h+H}`))cyl(c,2.42,1.8,[(a+i+.5)*S,(h+H)*P+.85,(b+j+.5)*S]);
      if(t=='x'){const al=A>B,n=Math.max(A,B)-1;for(let i=1;i<=n;i++)for(const s of [0,1]){const d=new THREE.CircleGeometry(2.45,16),y=h*P+5.7;
        if(al){if(!s)d.rotateY(Math.PI);d.translate((a+i)*S,y,(b+s)*S+(s?.02:-.02))}else{d.rotateY(s?Math.PI/2:-Math.PI/2);d.translate((a+s)*S+(s?.02:-.02),y,(b+i)*S)}add('hole',d)}}
      // piezas armadas de lado: se les ve el hueco de abajo con sus tubos
      if(m.low&&h==0&&t!='x'&&A>1&&B>1){const q=new THREE.PlaneGeometry(A*S-3,B*S-3);q.rotateX(Math.PI/2);q.translate((a+A/2)*S,-.02,(b+B/2)*S);add(c=='black'?'hole':c=='white'?'#aeaca2':'#b88a08',q);
        const n=Math.max(A,B)-1;for(let i=1;i<=n;i++){const r=new THREE.RingGeometry(2.3,3.25,18);r.rotateX(Math.PI/2);r.translate((a+(A>B?i:A/2))*S,-.06,(b+(A>B?B/2:i))*S);add(c,r)}}
    }
    m.x?.({add,cyl},THREE,RoundedBoxGeometry);
    const v=(m.e||[[1,0,0],[0,1,0],[0,0,1]]).map(q=>new THREE.Vector3(...q)),T=new THREE.Matrix4().makeBasis(...v);
    const pv=new THREE.Vector3(m.c[0]*S,(m.c[2]||0)*P,m.c[1]*S).applyMatrix4(T);T.setPosition(-pv.x,-pv.y,-pv.z);
    return Object.entries(by).map(([c,l])=>{const g=mergeGeometries(l);g.applyMatrix4(T);return[c,g]});
  })();
  const g=new THREE.Group();for(const[c,geo]of parts){const q=new THREE.Mesh(geo,plastic(c));q.castShadow=c!='hole';q.receiveShadow=true;g.add(q)}
  return g;
}
