// Reporte de una corrida: lo que el programa pidió en cada movimiento contra lo que el robot hizo de verdad.
import { I,DEG,yawOf } from './cuadro.js';
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const buscar=(F,t)=>{let a=0,b=F.length-1;while(a<b){const m=(a+b+1)>>1;if(F[m][0]<=t+1e-6)a=m;else b=m-1}return a};
// cuánto avanzó (negativo si fue de reversa) y cuánto giró (positivo a la derecha) entre dos cuadros
function hizo(F,i,j,arco){const a=F[i],b=F[j],h=yawOf(a),dx=b[I.x]-a[I.x],dy=b[I.y]-a[I.y];let d=dx*Math.cos(h)+dy*Math.sin(h);
  if(arco){let s=0;for(let k=i+1;k<=j;k++)s+=Math.hypot(F[k][I.x]-F[k-1][I.x],F[k][I.y]-F[k-1][I.y]);d=s}else if(arco===null)d=Math.hypot(dx,dy)*(Math.sign(d)||1);
  return{d,a:b[I.head]-a[I.head]}}
export function movimientos(F,rep){const M=rep.moves||[],T=F.at(-1)[0],out=[],libre=new Uint8Array(F.length).fill(1);
  M.forEach((m,k)=>{const fin=Math.min(M[k+1]?.t??T,(m.end??T)+.25,T),i=buscar(F,m.t),j=buscar(F,fin);if(j<=i)return;for(let q=i;q<j;q++)libre[q]=0;if(Math.abs(m.d)<1&&Math.abs(m.a)<.5)return;
    const r=hizo(F,i,j,!!(m.d&&m.a));out.push({t:m.t,fin,ln:m.ln||m.top,top:m.top,pide:{d:m.d,a:m.a},d:r.d,a:r.a})});
  // lo que se movió sin straight ni turn: se junta por línea del programa, y las líneas de un mismo ciclo van juntas
  const V=[],ult={};for(let i=0;i<F.length;i++){if(!libre[i])continue;const l=F[i][I.top];if(!l)continue;const u=ult[l];if(u&&F[i][0]-F[u.j][0]<1&&!libre.subarray(u.j,i).includes(0))u.j=i;else V.push(ult[l]={i,j:i,l})}
  V.sort((a,b)=>a.i-b.i);const G=[];for(const v of V){const g=G.at(-1);if(g&&v.i<=g.j){g.j=Math.max(g.j,v.j);g.l=Math.min(g.l,v.l)}else G.push({...v})}
  for(const g of G){const j=Math.min(F.length-1,g.j+1),r=hizo(F,g.i,j,null);if(Math.abs(r.d)>5||Math.abs(r.a)>2)out.push({t:F[g.i][0],fin:F[j][0],ln:g.l,pide:null,d:r.d,a:r.a})}
  return out.sort((a,b)=>a.t-b.t)}
export function resumen(F,rep){let real=0,cree=0,quieto=0,peor=[0,0],lejos=[0,0],bat=99;
  for(let k=1;k<F.length;k++){const f=F[k],g=F[k-1],d=Math.hypot(f[I.x]-g[I.x],f[I.y]-g[I.y]);real+=d;cree+=Math.hypot(f[I.bx]-g[I.bx],f[I.by]-g[I.by]);if(d<.1&&Math.abs(f[I.head]-g[I.head])<.05)quieto+=f[0]-g[0];
    const q=Math.abs(wrap(yawOf(f)-f[I.ba]))*DEG,e=Math.hypot(f[I.bx]-f[I.x],f[I.by]-f[I.y]);if(q>peor[0])peor=[q,f[0]];if(e>lejos[0])lejos=[e,f[0]];if(f[I.volt]>0)bat=Math.min(bat,f[I.volt])}
  const z=F.at(-1);return{real,cree,quieto,t:z[0],peor,lejos,bat,err:rep.err,ang:rep.ang,pat:[z[I.slipL],z[I.slipR]]}}
