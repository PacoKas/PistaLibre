// Qué ve cada sensor de color, igual para el simulador y para la página Robot. Medidas en mm sobre el robot.
// El centro del campo es lo que se lee. El borde solo sirve para avisar que algo está demasiado cerca:
// LEGO no publica qué tan ancho ve su sensor, así que 25° es una estimación.
export const LADO=[48,20,55.6],PISO=[56,15.5,-12];
// [corrimiento a lo largo, corrimiento de altura] de los cinco rayos del centro
export const RAYOS=[[0,0],[-6,0],[6,0],[0,-5],[0,6]];
const G=Math.tan(25*Math.PI/180);
// rayos como [origen, dirección], con x adelante, y arriba y z a la derecha del robot
export const deLado=RAYOS.map(([e,h])=>[[LADO[0]+e,LADO[1]+h,LADO[2]],[e*.02,h*.015,1]]);
export const borde=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6,c=Math.cos(a),s=Math.sin(a);return[[LADO[0]+8*c,LADO[1]+8*s,LADO[2]+.2],[c*G,s*G,1]]});
export const dePiso=(h=OPTIMA)=>[[0,0],[-4,0],[4,0],[0,-4],[0,4]].map(([a,b])=>[[PISO[0]+a,h-.5,PISO[2]+b],[0,-1,0]]);
// Altura del sensor de piso. LEGO recomienda leer a 16 mm y ahí no cambia nada. Más arriba la mancha crece y regresa menos luz;
// más abajo el negro se ve más claro (a 8 mm el sensor de SPIKE falla con el negro, según Prime Lessons). Las curvas son estimadas.
export const OPTIMA=16,mancha=h=>4+.375*h,brillo=(v,h)=>h>OPTIMA?v*((OPTIMA+10)/(h+10))**2:v+(100-v)*.25*(1-h/OPTIMA);
export const lecturas=h=>{const b=Math.round(brillo(100,h)),n=Math.round(brillo(9,h));return[b,n,Math.round((b+n)/2)]},malAlto=h=>h>18?1:h<12?-1:0;
// luz que regresa de varias cosas a la vez: [[tono, saturación, brillo], qué parte del campo ocupa]
export function mezcla(L){let r=0,g=0,b=0;for(const[[h,s,v],w]of L){const f=n=>{const k=(n+h/60)%6;return v/100*(1-s/100*Math.max(0,Math.min(k,4-k,1)))};r+=f(5)*w;g+=f(3)*w;b+=f(1)*w}
  const M=Math.max(r,g,b),d=M-Math.min(r,g,b);let h=0;if(d)h=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4;return[h*60,M?d/M*100:0,M*100]}
