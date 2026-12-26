// Lista de misiones: cada pieza dibujada con su modelo real, y se marca cuando ya da puntos en el momento que se está viendo.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { legoModel } from './lego.js';
import { makeObjects } from './field.js';
import { reasons } from './porque.js';
import { D } from './pista.js';
import { nameOf } from './diag.js';
import { OBJ } from './cuadro.js';
const T={en:{t:'Missions',see:'Show it on the mat'},es:{t:'Misiones',see:'Mostrar en la pista'}};
// las piezas como están en un cuadro
export function piezasEn(f,seed){const O=makeObjects(seed);O.forEach((q,i)=>{const j=OBJ+i*7,[x,y,h,a,b,c,d]=f.subarray?f.subarray(j,j+7):f.slice(j,j+7);q.x=x;q.y=y;q.a=Math.atan2(2*(d*b-a*c),1-2*(b*b+c*c));q.z=h;q.recto=1-2*(a*a+c*c)>.94;q.up=q.recto&&h<6;q.held=h>(q.chica?25:6)&&!D.arriba?.(q)});return O}
// puntos de cada pieza en un cuadro
export const puntos=(f,seed)=>Object.fromEntries(reasons(piezasEn(f,seed),makeObjects(seed)).map(w=>[w.id,w.pts]));
const G=D.G;
export function misiones(box,ver){let li={},gr={},pic={},on=null;
  const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k);return e};
  function fotos(){const R=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true}),S=new THREE.Scene(),c=new THREE.OrthographicCamera(-1,1,1,-1,1,3000),s=new THREE.DirectionalLight('#fff',2);R.setSize(144,144);R.toneMapping=THREE.NeutralToneMapping;
    S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.75;s.position.set(2,5,4);S.add(s);
    for(const[i,mo]of G.flatMap(g=>g.fotos)){const g=legoModel(mo);S.add(g);const b=new THREE.Box3().setFromObject(g),m=b.getCenter(new THREE.Vector3()),r=b.getSize(new THREE.Vector3()).length()*.46;c.left=c.bottom=-r;c.right=c.top=r;c.position.set(m.x+420,m.y+430,m.z+760);c.lookAt(m);c.updateProjectionMatrix();R.render(S,c);pic[i]=R.domElement.toDataURL();S.remove(g);if(li[i])li[i].firstChild.src=pic[i]}
    R.dispose();R.forceContextLoss()}
  const elige=k=>{on=k;for(const q in gr)gr[q].b.setAttribute('aria-pressed',q==k)};
  function textos(lang){const t=T[lang];li={};gr={};
    box.replaceChildren(el('h2',{textContent:t.t}),...G.map(({k,n,max,fotos})=>{const s=el('b'),b=el('button',{title:t.see,onclick:()=>{const v=on==k?null:k;ver(v&&fotos.find(f=>!li[f[0]].hidden)[2][0]);elige(v)}},el('span',{textContent:D.titulos[lang][k]}),s);
      const e=el('section',{className:k},el('h3',{},b),el('ul',{},...fotos.map(([i,,ids])=>li[i]=el('li',{title:`${nameOf(i,lang)}: ${n*ids.length}`},el('img',{src:pic[i]||'data:,',alt:nameOf(i,lang),width:52,height:52}),...(ids.length>1?[el('small')]:[])))));gr[k]={e,b,s};return e}));elige(on)}
  function estado(f,seed,final){const p=final?Object.fromEntries(final.map(w=>[w.id,w.pts])):puntos(f,seed);for(const{k,n,max,fotos}of G){let s=0;for(const[i,,ids]of fotos){const a=ids.reduce((q,j)=>q+(p[j]||0),0),m=n*ids.length,x=li[i];s+=a;x.hidden=!ids.some(j=>j in p);x.classList.toggle('ok',a==m);x.classList.toggle('medio',a>0&&a<m);if(ids.length>1)x.lastChild.textContent=`${ids.filter(j=>p[j]==n).length}/${ids.length}`}gr[k].s.textContent=`${s} / ${max}`;gr[k].e.classList.toggle('todo',s==max)}}
  setTimeout(fotos,300);return{textos,estado,suelta:()=>elige(null)}}
