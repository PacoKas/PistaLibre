// Geometría que comparten las pistas: figuras en mm, vistas desde arriba, y las reglas de "completo adentro" y "tocando".
export const W=2362,H=1143;
export function rect(cx,cy,w,h,deg){
  const a=deg*Math.PI/180,c=Math.cos(a),s=Math.sin(a);
  return [[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s, cy+x*s+y*c]);
}
export function rng(seed){let a=(seed>>>0)||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const revuelve=(L,r)=>{L=[...L];for(let i=L.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[L[i],L[j]]=[L[j],L[i]]}return L};
const inside=(p,[x,y])=>{let s=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(Math.abs(c)<1e-6)continue;if(!s)s=Math.sign(c);else if(Math.sign(c)!=s)return false}return true};
export const foot=o=>rect(o.x,o.y,o.fw||o.w,o.fh||o.h,o.a*180/Math.PI);
// una pieza que no es rectangular trae en pies los rectángulos que tocan la pista: [a lo largo, a lo ancho, largo, ancho] desde su centro
export const pies=o=>{if(!o.pies)return[foot(o)];const c=Math.cos(o.a),s=Math.sin(o.a);return o.pies.map(([x,y,w,h])=>rect(o.x+x*c-y*s,o.y+x*s+y*c,w,h,o.a*180/Math.PI))};
export const full=(o,p)=>!o.held&&pies(o).every(f=>f.every(q=>inside(p,q)));
const choca=(f,p)=>{
  for(const poly of [f,p])for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],n=[b[1]-a[1],a[0]-b[0]];
    const pr=q=>q.map(v=>v[0]*n[0]+v[1]*n[1]),A=pr(f),B=pr(p);
    if(Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A))return false}
  return true};
export const touch=(o,p)=>!o.held&&pies(o).some(f=>choca(f,p));
// para zonas con entrantes, como el empedrado de Junior
export const dentro=(P,[x,y])=>{let k=false;for(let i=0,j=P.length-1;i<P.length;j=i++){const[a,b]=P[i],[c,d]=P[j];if(b>y!=d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
const cruza=(a,b,c,d)=>{const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0};
export const pisa=(o,P)=>!o.held&&pies(o).some(f=>f.some(q=>dentro(P,q))||P.some(q=>inside(f,q))||f.some((q,i)=>P.some((p,j)=>cruza(q,f[(i+1)%f.length],p,P[(j+1)%P.length]))));
export const mid=p=>[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],dist=(o,[x,y])=>Math.hypot(o.x-x,o.y-y);
// Lo que usa cada pista para calificar. Regresa [{k misión, id, pts, max, why, mm, dx, dy, foot, at}]. at: último momento en que la pieza se movió
export function juez(objs,start){
  const out=[],g=id=>objs.find(o=>o.id==id),s=id=>start.find(o=>o.id==id),moved=o=>dist(o,[s(o.id).x,s(o.id).y]);
  const why=(o,pts,max,t)=>{if(pts==max)return'ok';if(o.held)return'held';if(moved(o)<4&&o.up)return'untouched';if(!o.up)return'fell';if(!pts&&moved(o)<15)return'nudged';if(moved(o)<45&&dist(o,t)>120)return'pushed';return'off'};
  const add=(k,o,pts,max,t,w,mas)=>out.push({k,id:o.id,pts,max,why:w||why(o,pts,max,t),mm:Math.round(dist(o,t)),dx:t[0]-o.x,dy:t[1]-o.y,...mas,foot:foot(o),at:o.mv||null});
  // piezas que no se deben mover. ok: si sigue tocando solo su zona
  const bonus=(id,max,ok)=>{const o=g(id);out.push({k:'bonus',id,pts:ok?max:0,max,why:ok?'ok':o.held?'held':o.up?'moved':'fell',foot:foot(o),mm:Math.round(moved(o)),at:o.mv||null})};
  // dos piezas iguales y dos lugares: a cada lugar le toca la que haga el recorrido más corto
  const pareja=(a,b,A,B)=>dist(a,mid(A))+dist(b,mid(B))<=dist(b,mid(A))+dist(a,mid(B))?[a,b]:[b,a];
  return{out,g,s,moved,add,bonus,pareja}}
// cuánto le falta a una pieza para quedar completa dentro de una zona rectangular grande, no para llegar a su centro
export const adentro=(o,B)=>{const f=pies(o).flat(),lado=j=>{const a=Math.min(...B.map(p=>p[j]))+4,b=Math.max(...B.map(p=>p[j]))-4,v=f.map(p=>p[j]),lo=Math.min(...v),hi=Math.max(...v);return lo<a?a-lo:hi>b?b-hi:0},dx=lado(0),dy=lado(1);return{dx,dy,mm:Math.round(Math.hypot(dx,dy))}};
