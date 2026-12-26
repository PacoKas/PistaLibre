// La ficha de cada robot: nombre, puertos, medidas y qué tanto varía. Se pueden guardar varios y uno está activo. Los valores de fábrica son típicos, no medidos: se cambian en calibrar.html
// qué hay en cada puerto. La clave es la pieza y el valor, la letra
export const PUERTOS={izquierdo:'A',derecho:'B',pinza_a:'C',pinza_b:'D',lado:'E',piso:'F'};
export const TIPICO={nombre:'PistaLibre Elementary',
  llanta:55.8,      // mm que de verdad mide la llanta ya con el peso encima
  difer:.12,        // % que la llanta derecha es más grande que la izquierda
  eje:88.6,        // mm entre los puntos donde las llantas pisan
  giro:361.4,       // grados que marca el giroscopio al dar una vuelta completa
  peso:.82,          // kg
  agarre:.8,        // fricción de la llanta con la pista
  bateria:8.1,      // volts
  acomodo:1.2,      // mm que varía al ponerlo en la salida
  acomodoGiro:.5,   // grados que varía al ponerlo en la salida
  motorI:4,         // % que el motor izquierdo es más rápido que el que supone Pybricks. LEGO avisa hasta ±15 %
  motorD:-3,        // lo mismo para el derecho
  roce:1.4,         // veces la fricción que supone Pybricks: el eje roza con las vigas
  juego:2.5,        // grados que se mueve la llanta con la mano sin que se mueva el motor
  alto:16,          // mm del sensor de piso a la pista
  piso:.18,         // mm que sube y baja la lona
  varia:.12};       // % que cambia la distancia de una corrida a otra
export const LIMITES={llanta:[30,110],difer:[-3,3],eje:[60,220],giro:[345,375],peso:[.3,1.5],agarre:[.2,1.6],bateria:[6.2,8.4],acomodo:[0,10],acomodoGiro:[0,5],motorI:[-15,15],motorD:[-15,15],roce:[.5,4],juego:[0,12],alto:[4,60],piso:[0,1.5],varia:[0,3]};
import { NOMBRES } from './idioma.js';
import { CUERPOS } from './cuerpos.js';
// qué piezas tiene un robot según su modelo: el de siempre, el de Junior o el de Senior
export const piezas=P=>CUERPOS[P?.cuerpo]?.puertos||PUERTOS;
const get=k=>{try{return localStorage.getItem(k)}catch{return null}},set=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
// los seis puertos, cada letra una sola vez; si no, los de fábrica
const puertos=(q,B)=>{const r={};for(const k in B)r[k]=String(q?.[k]||'').toUpperCase();return Object.values(r).sort().join('')=='ABCDEF'?r:{...B}};
export function limpio(p){if(['Robot LEGO de PistaLibre','PistaLibre LEGO'].includes(p?.nombre))p={...p,nombre:TIPICO.nombre};const r={...TIPICO,nombre:String(p?.nombre||TIPICO.nombre).trim().slice(0,40)||TIPICO.nombre,puertos:puertos(p?.puertos,piezas(p))};if(CUERPOS[p?.cuerpo]){r.cuerpo=p.cuerpo;r.peso=CUERPOS[p.cuerpo].ficha.peso}for(const k in LIMITES){const v=Number(p?.[k]);if(p?.[k]!=null&&p[k]!==''&&isFinite(v))r[k]=Math.min(LIMITES[k][1],Math.max(LIMITES[k][0],v))}return r}
// todos los robots guardados; siempre hay por lo menos uno
export function robots(){let L;try{L=JSON.parse(get('robots')||'null')}catch{}
  if(!Array.isArray(L)||!L.length){let v=null;try{v=JSON.parse(get('robot-lego')||'null')}catch{}L=[{...v,id:1}]}
  // vienen tres de fábrica, uno por categoría. Se acomodan una sola vez; la lista anterior queda guardada en robots-antes
  if(!get('robots-tres')){const de=k=>L.find(p=>(p?.cuerpo||'')==k),act=L.find(p=>p?.id==+get('robot-activo'))?.cuerpo;if(get('robots'))set('robots-antes',get('robots'));
    L=[{...de(''),nombre:TIPICO.nombre,id:1},...Object.keys(CUERPOS).map((k,i)=>({...CUERPOS[k].ficha,...de(k),nombre:CUERPOS[k].ficha.nombre,cuerpo:k,id:i+2}))];
    set('robots-tres','1');set('robots',JSON.stringify(L));set('robot-activo',Math.max(1,L.findIndex(p=>p.cuerpo==act)+1))}
  // los tres de fábrica siempre están
  const F=[{nombre:TIPICO.nombre,id:1},...Object.keys(CUERPOS).map((k,i)=>({...CUERPOS[k].ficha,cuerpo:k,id:i+2}))].filter(f=>!L.some(p=>p?.id==f.id));if(F.length){L=[...F,...L].sort((a,b)=>(a.id>3)-(b.id>3)||(a.id<=3&&b.id<=3?a.id-b.id:0));set('robots',JSON.stringify(L))}
  return L.map((p,i)=>({...limpio(p),id:p?.id||i+1}))}
export const deFabrica=id=>id<=3;
const todos=L=>set('robots',JSON.stringify(L));
export function leer(){const L=robots(),id=+get('robot-activo');return L.find(p=>p.id==id)||L[0]}
export function guardar(p){const a=leer();p={...p,nombre:unico(String(p.nombre||'').trim()||a.nombre,a.id)};todos(robots().map(q=>q.id==a.id?{...limpio(p),id:a.id}:q))}
// el robot de una pista: al cambiar de pista se elige solo, y se puede cambiar
export function dePista(p){const q=robots().find(r=>(r.cuerpo||'elementary')==p);if(q)usar(q.id)}
export function usar(id){set('robot-activo',id)}
export function agregar(p){const L=robots(),n={...limpio(p),id:Math.max(Date.now(),...L.map(q=>q.id+1))},base=n.nombre;let i=2;while(L.some(q=>q.nombre==n.nombre))n.nombre=`${base.slice(0,36)} ${i++}`;todos([...L,n]);usar(n.id);return n}
// un nombre que no tenga otro robot
function unico(n,id){const L=robots().filter(q=>q.id!=id);let k=n,i=2;while(L.some(q=>q.nombre==k))k=`${n.slice(0,36)} ${i++}`;return k}
export function quitar(id){const L=robots(),i=L.findIndex(p=>p.id==id);if(deFabrica(id)||L.length<2||i<0)return null;const[q]=L.splice(i,1);todos(L);if(!L.some(p=>p.id==+get('robot-activo')))usar(L[Math.min(i,L.length-1)].id);return q}
// pasa un código de la página al robot activo cuando tiene otras piezas: cambia sus motores y el nombre de las garras
export function propio(code,P){const K=CUERPOS[P?.cuerpo];if(!K||!code)return adapta(code,P);const N=(a,b)=>{code=code.replace(new RegExp('\\b'+a+'\\b','g'),b).replace(new RegExp('\\b'+NOMBRES[a]+'\\b','g'),NOMBRES[b])};
  code=code.replace(/^# (Pinzas|Claws): .*\n# 0 = .*\n(?:pinza_a|front_claw) = .*\n(?:pinza_b|back_claw) = .*\n(?:lado|side_sensor) = .*\n(?:piso|floor_sensor) = .*\n/m,(_,q)=>K.codigo[q=='Pinzas'?'es':'en']).replace(/run_target\(550, -24\)/g,'run_target(550, 0)');
  N('pinza_a',K.pinzas[0]);N('pinza_b',K.pinzas[1]);N('piso','lado');return adapta(code,P)}
// pone en un programa los puertos y las medidas de un robot. Reconoce los nombres que trae “Nuevo”, en los dos idiomas; lo demás no lo toca
export function adapta(code,P){for(const k in P.puertos)code=code.replace(new RegExp(`^(\\s*(?:${k}|${NOMBRES[k]})\\s*=\\s*(?:Motor|ColorSensor)\\s*\\(\\s*Port\\.)[A-F]\\b`,'gm'),'$1'+P.puertos[k]);
  return code.replace(/(\bwheel_diameter\s*=\s*)[\d.]+/g,'$1'+P.llanta).replace(/^((?:LLANTA|WHEEL)\s*=\s*)[\d.]+/gm,'$1'+P.llanta).replace(/(\baxle_track\s*=\s*)[\d.]+/g,'$1'+P.eje).replace(/(\bheading_correction\s*=\s*)[\d.]+/g,'$1'+P.giro)}
