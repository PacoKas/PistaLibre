// Qué pista está activa. Todo lo propio de cada una está en pistas/<nombre>.js; el resto del simulador es igual para las tres.
export const PISTAS=['elementary','junior','senior'];
const ok=k=>PISTAS.includes(k)?k:null,lee=()=>{try{return localStorage.getItem('pista')}catch{return null}};
const url=ok(new URLSearchParams(globalThis.location?.search||'').get('pista'));
if(url)try{localStorage.setItem('pista',url)}catch{}
export const PISTA=url||ok(lee())||'elementary';
export const D=await import(`../pistas/${PISTA}.js`);
// misiones: [{k, n puntos de cada pieza, fotos:[[clave, modelo, ids]]}]. Una clave junta piezas iguales que se cuentan juntas
export const CLAVES=D.G.flatMap(g=>g.fotos.map(([k,m,ids])=>({id:k,m,ids,k:g.k,n:g.n,max:g.n*ids.length})));
export const MAX={...Object.fromEntries(D.G.map(g=>[g.k,g.max])),total:D.G.reduce((a,g)=>a+g.max,0)};
export const suma=why=>{const r=Object.fromEntries(D.G.map(g=>[g.k,0]));for(const w of why)r[w.k]+=w.pts;r.total=Object.values(r).reduce((a,b)=>a+b,0);return r};
