// Piezas del reto, ladrillo por ladrillo. Las usan el dibujo (lego.js) y la física (sim.js), así miden lo mismo.
// Unidades: a y b en botones (8 mm), h en placas (3.2 mm).
// Ladrillo: [color, a, b, h, largo en a, largo en b, tipo]. Tipos: b ladrillo, x technic con hoyos, p placa, t liso.
import { D } from './pista.js';
export const S=8,P=3.2;
const four=(c,a,b,h,t)=>t?[[c,a,b,h,4,2],[c,a,b+2,h,4,2]]:[[c,a,b,h,2,4],[c,a+2,b,h,2,4]]; // 4x4 con dos 2x4, juntas alternadas
const six=(c,a,b,h)=>[0,1,2,3].map(i=>[c,a,b+i,h,6,1]);
const ring=(h,m)=>(m?[[1,-1,2,4],[3,-1,4,2],[5,1,2,4],[1,3,4,2]]:[[1,-1,4,2],[5,-1,2,4],[3,3,4,2],[1,1,2,4]]).map(([a,b,x,y])=>['black',a,b,h,x,y]);
const foot=c=>[...four(c,2,0,0),['white',0,0,3,8,4,'p'],...four(c,2,0,4,1),...four(c,2,0,7)];
const stem=(c,a,h0,n)=>Array.from({length:n},(_,i)=>[c,a,0,h0+i*3,2,4]);
const twin=c=>[...four(c,2,0,0),['white',0,0,3,8,4,'p'],...[4,7].flatMap((h,i)=>[...four(c,-1,0,h,i),...four(c,4,0,h,i)])];
const pair=(c,h)=>[[c,-1,0,h,2,4],[c,4,0,h,2,4]];
const up180=[[-1,0,0],[0,1,0],[0,0,-1]],up90=[[0,0,-1],[0,1,0],[1,0,0]],side=[[0,1,0],[1,0,0],[0,0,-1]];
// ejes: a dónde apuntan a, h y b en la escena. pivote: centro de la huella en [a,b,h]
export const M={
  note_yellow:{p:[...foot('yellow'),...stem('yellow',2,10,4)],e:up180,c:[4,2]},
  note_black:{p:[...foot('black'),...stem('black',2,10,4)],e:up180,c:[4,2]},
  note_blue:{p:[...foot('blue'),...stem('blue',2,10,4),...four('blue',0,0,22,1)],e:up180,c:[4,2]},
  note_white:{p:[...four('white',0,2,0),['white',0,0,3,4,8,'p'],...four('white',0,2,4,1),...four('white',0,2,7),['white',0,4,10,4,2],['white',0,4,13,4,2],...four('white',0,4,16),['white',0,4,19,4,2],...four('white',0,4,22,1)],e:up90,c:[2,4]},
  note_green:{p:[...twin('green'),...[10,13,16,19].flatMap(h=>pair('green',h)),...six('green',0,0,22)],e:up180,c:[4,2]},
  note_red:{p:[...twin('red'),...[10,13].flatMap(h=>pair('red',h)),...six('red',0,0,16),['red',-1,0,16,1,2,'x'],['red',-1,2,16,1,2,'x'],...pair('red',19),...six('red',0,0,22)],e:up180,c:[4,2]},
  clef:{p:[...six('white',0,0,0),...four('blue',1,0,3),...four('blue',1,0,6,1),['blue',3,0,9,2,4],...six('blue',1,0,12),...[0,3,6].map(a=>['blue',a,0,15,2,4]),['blue',0,0,18,2,4],...four('blue',3,0,18,1),...four('blue',1,0,21,1),...four('blue',3,0,24,1),...[27,30].flatMap(h=>[['blue',3,0,h,2,4],['blue',6,0,h,2,4]]),...four('blue',3,0,33,1),['blue',4,0,36,2,4]],c:[3,2]},
  mic:{p:[['white',1,0,0,2,4],['white',5,0,0,2,4],['white',0,0,3,8,4,'p'],...[4,7,10,13,16].flatMap((h,i)=>four('white',2,0,h,i%2)),...[2,5].flatMap(a=>[['white',a,0,19,1,2],['white',a,2,19,1,2]]),
    ...[19,20].flatMap(h=>[['gray',3,0,h,2,2,'p'],['gray',3,2,h,2,2,'p']]),['black',3,0,21,2,1,'t'],['black',3,3,21,2,1,'t'],...four('white',2,0,22,1),...four('black',2,0,25),...ring(28),
    ['black',0,0,31,2,4],['black',2,-2,31,4,2],['black',6,0,31,2,4],['black',2,4,31,4,2],...ring(34,1),...four('black',2,0,37)],
    x:(g,THREE,RoundedBoxGeometry)=>{for(const a of [1.72,6.28])g.cyl('white',2.9,11,[a*S,22*P-5.5,2*S])},c:[4,2]},
  guitar:{p:[['red',0,0,0,4,2],['red',0,4,0,4,2],['white',0,-1,3,4,8,'p'],['red',1,1,4,2,4],['red',1,0,7,1,6],['red',2,0,7,1,6],['yellow',1,1,10,2,4],['red',1,-1,10,2,2],['red',1,5,10,2,2],['red',1,-1,13,2,4],['red',1,3,13,2,4],
    ['red',1,0,16,1,6],['red',2,0,16,1,6],['black',1,2,19,2,2],['red',1,1,19,2,1,'x'],['red',1,4,19,2,1,'x'],['red',1,0,22,1,6],['red',2,0,22,1,6],['red',1,1,25,2,4],['yellow',1,2,28,2,2],['yellow',1,2,31,2,2],['yellow',1,2,34,2,2],['yellow',-1,2,37,4,2]],
    e:[[0,0,1],[0,1,0],[-1,0,0]],c:[2,3]},
  keyboard:{p:[0,1,2,3,4,5,6,7,8].flatMap(i=>{const h=i*3,leg=i<3||i>5,key=[1,3,5,7].includes(i);
      if(!key)return[...(leg?[['white',0,0,h,2,4]]:[]),['white',5,0,h,1,6],['white',6,0,h,1,6]];
      return[...(leg?[['white',0,0,h,6,1],['white',0,1,h,6,1]]:[['red',5,0,h,1,2,'x']]),['black',6,0,h,2,4],['white',5,4,h,2,2]]}),e:side,c:[0,3,13.5],low:1},
  congas:{p:[0,8].flatMap(d=>[...[0,12].flatMap(h=>[['white',-2,d,h,2,4],['black',0,d+1,h,1,2]]),...[3,9].flatMap((h,i)=>[...four('yellow',0,d,h,i),['white',-2,d-1,h,1,6],['white',-1,d-1,h,1,6]]),
      ['white',-2,d+1,6,4,2],['white',-2,d-1,6,2,2],['white',-2,d+3,6,2,2],['yellow',2,d,6,2,4],['black',0,d?11:-1,6,2,2]]).concat([['black',0,3,6,1,6,'x'],['black',1,3,6,1,6,'x']]),
    x:(g,THREE,RoundedBoxGeometry)=>{for(const d of [2,10])for(const h of [0,12])g.cyl('black',2.4,8,[1.5*S,(h+1.75)*P,d*S],'x')},e:[[0,-1,0],[0,0,-1],[1,0,0]],c:[4,6,7.5],low:1},
  cable:{p:[['red',-1,3,0,4,2],['red',-1,15,0,4,2],['red',0,0,3,2,4],['red',0,4,3,1,16,'x'],['red',1,4,3,1,16,'x'],['gray',0,0,6,2,2,'p'],['gray',0,18,6,2,2,'p'],...[2,6,10,14].map(b=>['black',0,b,6,2,4,'t']),['black',0,0,7,2,1],['black',0,19,7,2,1]],
    x:(g,THREE,RoundedBoxGeometry)=>{const q=[];for(let i=0;i<=144;i++)q.push(new THREE.Vector2(i%2?3.1:3.9,i-72));const l=new THREE.LatheGeometry(q,14);l.rotateX(Math.PI/2);l.translate(S,7*P+5.4,10*S);g.add('gray',l)},e:up90,c:[1,10]},
  amp:{p:[...[0,6,12,15].flatMap(h=>[['black',0,0,h,6,1,'x'],['black',6,0,h,6,1,'x']]),['black',0,4,0,4,2],['black',8,4,0,4,2],
    ...[3,9,18].flatMap(h=>[['black',0,0,h,1,6,'x'],['black',11,0,h,1,6,'x'],['black',3,0,h,6,1,'x']]),...[6,12].flatMap(h=>[['black',0,2,h,2,4],['black',10,2,h,2,4]]),...[3,6,9,12].flatMap(h=>[['white',2,4,h,4,2],['white',6,4,h,4,2]]),
    ['black',0,5,15,6,1,'x'],['black',6,5,15,6,1,'x'],['black',0,1,15,2,4],['black',10,1,15,2,4],...[0,1,2,3,4].map(i=>['gray',1+2*i,4,18,2,2]),...[0,4,8].flatMap(a=>[['black',a,0,21,4,2],['black',a,2,21,4,2],['black',a,4,21,4,2]]),
    ...[0,2,4,6,8,10].flatMap(a=>[['black',a,1,24,2,4,'t'],['black',a,5,24,2,1,'t']])],
    x:(g,THREE,RoundedBoxGeometry)=>{for(let i=1;i<5;i++){g.cyl('gray',2.4,8,[(2+2*i)*S,19.75*P,6.5*S],'z');g.cyl('gray',2.9,1.2,[(2+2*i)*S,19.75*P,6.2*S],'z')}
      const k=new THREE.Matrix4().makeTranslation(2*S,19.75*P,6*S+5.4).multiply(new THREE.Matrix4().makeRotationZ(.55));const b=new RoundedBoxGeometry(15.8,15.8,9.6,1,.35);b.applyMatrix4(k);g.add('red',b);
      for(const x of [-4,4])for(const y of [-4,4]){const s=new THREE.CylinderGeometry(2.4,2.4,1.7,14);s.rotateX(Math.PI/2);s.translate(x,y,5.6);s.applyMatrix4(k);g.add('red',s)}},e:up90,c:[6,3]},
  speaker:{p:[...[0,6].flatMap(h=>[['black',0,0,h,1,6,'x'],['black',1,0,h,1,6,'x']]),['black',0,0,3,2,2],['black',0,4,3,2,2],['black',0,2,3,6,1,'x'],['black',0,3,3,6,1,'x'],
    ...[0,6].flatMap(h=>[4,5,6,7,8,9,10,11].map(a=>['blue',a,0,h,1,6])),['blue',4,0,3,4,2],['blue',4,4,3,4,2],['blue',6,2,3,2,2],['blue',8,0,3,4,2],['blue',8,2,3,4,2],['blue',8,4,3,4,2],
    ['black',7,1,9,2,4,'t'],...[1,2,3,4].flatMap(b=>[['black',5,b,9,2,1,'t'],['black',9,b,9,2,1,'t']])],e:side,c:[0,3,4.5],low:1},
};
Object.assign(M,D.piezas);

// Cajas para la física, en mm y ya acomodadas como en la pista: junta los ladrillos vecinos en bloques grandes
const memo={};
export function boxes(id){const key=id.replace(/\d+$/,'');return memo[key]??=(()=>{
  const m=M[key],set=new Map(),K=(a,b,h)=>a+','+b+','+h;
  for(const[,a,b,h,A,B,t]of m.p){const n=t=='p'||t=='t'?1:3;for(let i=0;i<A;i++)for(let j=0;j<B;j++)for(let k=0;k<n;k++)set.set(K(a+i,b+j,h+k),[a+i,b+j,h+k])}
  const out=[],e=m.e||[[1,0,0],[0,1,0],[0,0,1]],c=[m.c[0]*S,(m.c[2]||0)*P,m.c[1]*S],T=v=>[0,1,2].map(i=>e[0][i]*v[0]+e[1][i]*v[1]+e[2][i]*v[2]),o=T(c);
  for(const[a,b,h]of[...set.values()].sort((p,q)=>p[2]-q[2]||p[0]-q[0]||p[1]-q[1])){if(!set.has(K(a,b,h)))continue;
    let A=1,B=1,N=1;const all=(x,y,z)=>{for(let i=0;i<x;i++)for(let j=0;j<y;j++)for(let k=0;k<z;k++)if(!set.has(K(a+i,b+j,h+k)))return false;return true};
    while(all(A+1,B,N))A++;while(all(A,B+1,N))B++;while(all(A,B,N+1))N++;
    for(let i=0;i<A;i++)for(let j=0;j<B;j++)for(let k=0;k<N;k++)set.delete(K(a+i,b+j,h+k));
    const p=T([(a+A/2)*S,(h+N/2)*P,(b+B/2)*S]).map((v,i)=>v-o[i]),q=T([A*S/2,N*P/2,B*S/2]).map(Math.abs);out.push([...p,...q])}
  // los botones de arriba cuentan en las piezas bajitas: ahí es donde las alcanza la pinza
  if(m.bot)for(const[,a,b,h,A,B]of m.p)out.push([(a+A/2)*S-c[0],(h+3)*P+.85,(b+B/2)*S-c[2],A*S/2-1.6,.85,B*S/2-1.6]);
  return out})()}
