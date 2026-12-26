// Las cuentas de calibrar.html: de lo que se midió con cinta a las medidas del robot.
const r=(v,n)=>+v.toFixed(n);
// d: distancias medidas al pedir 1000 mm; lado: mm a la derecha al final; d0: llanta que decía el programa
export function recta(d,lado,d0,eje){const m=d.reduce((a,b)=>a+b)/d.length,o={llanta:r(d0*m/1000,2)};
  if(d.length>2)o.varia=r(Math.sqrt(d.reduce((a,b)=>a+(b-m)**2,0)/(d.length-1))/m*100,2);
  if(lado!=null)o.difer=r(-2*eje*lado/m/m*100,2);return o}
// sobra: grados de más (o de menos) después de pedir 10 vueltas con las llantas
export const vueltas=(sobra,d0,t0,llanta)=>({eje:r(t0*llanta/d0*3600/(3600+sobra),1)});
export const giroscopio=h=>({giro:r(Math.abs(h)/10,1)});
// v: grados por segundo que dieron los motores en el aire con dc(50), o sea 4.5 volts. Se comparan con el modelo del motor de Pybricks, ya con la fricción de los ejes
export const motores=(a,b,roce)=>{const e=(4.5-.02324*roce*3.73/.2324)/.4113*180/Math.PI;return{motorI:r((a/e-1)*100,1),motorD:r((b/e-1)*100,1)}};
export const agarre=a=>({agarre:r(Math.tan(a*Math.PI/180),2)});
