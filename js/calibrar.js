// Medidas del robot real: se escriben o salen de las pruebas, y el simulador las usa.
import { TIPICO,LIMITES,leer,guardar,limpio,agregar,adapta } from './perfil.js';
import { CUERPOS } from './cuerpos.js';
import { barra } from './barra.js';
import { idioma } from './idioma.js';
import { recta,vueltas,giroscopio,agarre,motores } from './cuentas.js';
const $=s=>document.querySelector(s),get=k=>{try{return localStorage.getItem(k)}catch{return null}};
const HEAD=g=>`from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor
from pybricks.parameters import Port, Direction
from pybricks.robotics import DriveBase
from pybricks.tools import wait

hub = PrimeHub()
izquierdo = Motor(Port.A, Direction.COUNTERCLOCKWISE)
derecho = Motor(Port.B)
`+(g||'');
const DB=(d,t)=>HEAD(`robot = DriveBase(izquierdo, derecho, wheel_diameter=${d}, axle_track=${t})\nrobot.use_gyro(False)\n`);
const T={es:{ngui:'Guía',opened:n=>`Se agregó “${n}” a tus robots.`,nsim:'Simulador',nrob:'Robot',ncal:'Calibrar',lang:'English',h1:'Medidas del robot activo',p1:'Son valores típicos. Cuando tengas tu robot, reemplázalos por los tuyos o haz las pruebas de abajo para obtenerlos. Se guardan automáticamente en este navegador. El juego es cuánto se mueve la llanta con la mano sin que gire el motor.',name:'Nombre',
 f:{llanta:['Diámetro de la llanta','mm'],eje:['Separación de las llantas, de centro a centro','mm'],difer:['Llanta derecha más grande por','%'],giro:['Lectura del giroscopio por vuelta','°'],peso:['Peso','kg'],agarre:['Agarre de las llantas',''],bateria:['Batería','V'],acomodo:['Error de posición en la salida','mm'],acomodoGiro:['Error de dirección en la salida','°'],varia:['Variación entre intentos','%'],motorI:['Motor izquierdo más rápido por','%'],motorD:['Motor derecho más rápido por','%'],roce:['Fricción de los ejes','veces'],juego:['Juego de la llanta','°'],alto:['Altura del sensor de piso sobre la pista','mm'],piso:['Desnivel de la pista','mm']},
 undo:'Deshacer',range:(n,a,b,u)=>`${n}: debe estar entre ${a} y ${b}${u?' '+u:''}. Se conserva el valor anterior.`,clip:n=>`Estos valores del archivo estaban fuera de rango y se ajustaron: ${n}.`,redo:'Cambiaste la llanta. Repite la prueba 2, porque depende de ella.',see:'El resultado aparece en la ventana de Pybricks de la computadora, así que mantén el robot conectado por Bluetooth.',done:'hecha',far:'Las medidas están muy separadas entre sí. Revisa si alguna está mal.',reset:'Restaurar valores típicos',save:'Guardar en archivo',load:'Abrir archivo',saved:'Guardado',badfile:'Ese archivo no es de un robot de PistaLibre',h2:'Pruebas de medición',p2:'Hazlas sobre la pista, con el robot completo y la batería cargada. Cada prueba incluye su programa, con los puertos del robot activo.',
 prog:'Programa de la prueba',use:'Usar este resultado',copy:'Copiar',copied:'Copiado',need:'Escribe tu medida para ver el resultado',odd:'Ese valor está fuera de lo esperado. Revisa la medida.',
 t1:['1. Un metro en línea recta','Inicia el programa 5 veces y mide con una cinta cuánto avanzó. Mide también cuánto se desvió al final: positivo a la derecha, negativo a la izquierda.','Avance (mm)','Desviación promedio (mm)'],
 r1:(d,v,q)=>`Llanta ${d} mm`+(v!=null?`, variación entre intentos ${v} %`:'')+(q!=null?`, diferencia entre llantas ${q} %`:''),
 t2:['2. Diez vueltas con las llantas','Marca en el piso hacia dónde apunta el robot. Al terminar, mide cuánto le faltó o le sobró para completar las 10 vueltas.','Le sobró (+) o le faltó (−), en grados'],r2:t=>`Separación ${t} mm`,
 t3:['3. Diez vueltas del giroscopio','Con el robot apuntando a una marca, inicia el programa y dale 10 vueltas completas con la mano hacia la derecha. Luego presiona el botón central.','Grados que mostró'],r3:g=>`Una vuelta marca ${g}°`,
 t4:['4. Agarre','Apaga el robot y ponlo sobre una tabla cubierta con el mismo material de la pista, con las llantas bloqueadas (un trozo de cartón en cada una evita que giren). Levanta la tabla de un lado hasta que resbale y mide el ángulo con un transportador o con el nivel del celular.','Ángulo (°)'],r4:m=>`Agarre ${m}`,
 t5:['5. Diferencia entre motores','Levanta el robot para que las llantas giren en el aire y inicia el programa. Escribe los dos números que muestra.','Izquierdo (°/s)','Derecho (°/s)'],r5:(a,b)=>`Izquierdo ${a} %, derecho ${b} %`,
 h3:'Copia esto en tu programa',p3:'Así, 100 mm o 90 grados significan lo mismo para el simulador y para tu robot.',
 h4:'El PID de Pybricks',p4:'El PID corrige el movimiento para que el robot llegue justo a donde le pides. Pybricks incluye uno en cada motor y dos en DriveBase: uno para la distancia y otro para la dirección. Casi siempre basta con calibrar y bajar la aceleración. Si aun así falla, cambia un número a la vez y repite el mismo intento. Si prefieres programar tu propio PID, consulta el tema PID de la guía o los retos de PID en el simulador.',
 pid:[['Empieza por la aceleración. Si el robot patina o se balancea, redúcela.','robot.settings(straight_speed=400, straight_acceleration=800,\n               turn_rate=180, turn_acceleration=700)'],['Consulta los valores actuales.','print(robot.heading_control.pid())\nprint(robot.distance_control.pid())'],['kp corrige según el error. Auméntalo de 20 en 20 % si no llega. Si oscila, redúcelo.','kp, ki, kd, zona, ritmo = robot.heading_control.pid()\nrobot.heading_control.pid(kp=int(kp * 1.2))'],['kd frena antes de llegar. Auméntalo si se pasa y regresa.','robot.heading_control.pid(kd=int(kd * 1.2))'],['ki acumula el error que queda al final. Auméntalo solo si siempre le falta un poco.','robot.heading_control.pid(ki=int(kp / 4))']]},
en:{ngui:'Guide',opened:n=>`“${n}” was added to your robots.`,nsim:'Simulator',nrob:'Robot',ncal:'Calibrate',lang:'Español',h1:'Measurements of the active robot',p1:'These are typical values. Once you have your robot, replace them with yours or do the tests below to get them. They are saved in this browser. Play is how far the wheel moves by hand before the motor turns.',name:'Name',
 f:{llanta:['Wheel diameter','mm'],eje:['Axle track, center to center','mm'],difer:['Right wheel larger by','%'],giro:['One turn on the gyro','°'],peso:['Weight','kg'],agarre:['Wheel grip',''],bateria:['Battery','V'],acomodo:['Start position error','mm'],acomodoGiro:['Start angle error','°'],varia:['Change between runs','%'],motorI:['Left motor faster by','%'],motorD:['Right motor faster by','%'],roce:['Axle friction','times'],juego:['Wheel play','°'],alto:['Floor sensor height above the mat','mm'],piso:['How uneven the mat is','mm']},
 undo:'Undo',range:(n,a,b,u)=>`${n}: it must be between ${a} and ${b}${u?' '+u:''}. The previous value stays.`,clip:n=>`These values in the file were out of range and were adjusted: ${n}.`,redo:'You changed the wheel. Repeat test 2, because it depends on it.',see:'What the robot prints shows in the Pybricks window on the computer, so leave it connected by Bluetooth.',done:'done',far:'The measurements are too far apart. Check whether one is wrong.',reset:'Restore typical values',save:'Save to file',load:'Open file',saved:'Saved',badfile:'That file is not a PistaLibre robot',h2:'Calibration tests',p2:'Do them on the mat, with the full robot and a charged battery. Each test has its program, with the ports of the active robot.',
 prog:'Test program',use:'Use this result',copy:'Copy',copied:'Copied',need:'Type what you measured',odd:'That value is outside the expected range. Check the measurement.',
 t1:['1. One meter straight','Run the program 5 times and measure with a tape how far it went. Also measure how far sideways it ended: positive to the right, negative to the left.','Distance (mm)','Sideways, on average (mm)'],
 r1:(d,v,q)=>`Wheel ${d} mm`+(v!=null?`, change between runs ${v} %`:'')+(q!=null?`, wheel difference ${q} %`:''),
 t2:['2. Ten turns by the wheels','Mark the floor where the robot points. When it ends, see how much it went over or under the 10 turns.','Over (+) or under (−), in degrees'],r2:t=>`Axle track ${t} mm`,
 t3:['3. Ten turns of the gyro','With the robot pointing at a mark, start the program and turn it 10 full turns to the right by hand. Then press the center button.','Degrees it printed'],r3:g=>`One turn reads ${g}°`,
 t4:['4. Grip','Turn the robot off and put it on a board with the same mat, wheels locked (wedge a piece of cardboard in each one). Lift one side until it slides and measure the angle with a protractor or a phone level.','Angle (°)'],r4:m=>`Grip ${m}`,
 t5:['5. Difference between motors','Lift the robot so the wheels spin in the air and run the program. Type the two numbers it prints.','Left (°/s)','Right (°/s)'],r5:(a,b)=>`Left ${a} %, right ${b} %`,
 h3:'Copy this into your program',p3:'This way, 100 mm or 90 degrees mean the same for the simulator and for your robot.',
 h4:'The Pybricks PID',p4:'The PID corrects the movement so the robot ends exactly where you ask. Pybricks includes one in each motor and two in DriveBase: one for distance and one for direction. Calibrating and lowering the acceleration is nearly always enough. If it still fails, change one number at a time and repeat the same attempt. If you would rather program your own PID, see the PID topic in the guide or the PID challenges in the simulator.',
 pid:[['Acceleration first. If it slips or pitches, lower it.','robot.settings(straight_speed=400, straight_acceleration=800,\n               turn_rate=180, turn_acceleration=700)'],['See the values it starts with.','print(robot.heading_control.pid())\nprint(robot.distance_control.pid())'],['kp corrects in proportion to the error. Raise it 20 % at a time if it arrives weakly or stops short. If it shakes, lower it.','kp, ki, kd, zone, rate = robot.heading_control.pid()\nrobot.heading_control.pid(kp=int(kp * 1.2))'],['kd brakes before arriving. Raise it if it overshoots and comes back.','robot.heading_control.pid(kd=int(kd * 1.2))'],['ki adds up the error left at the end. Raise it only if it always falls a little short.','robot.heading_control.pid(ki=int(kp / 4))']]}};
let lang=get('lang')||'en',t,P=leer(),timer,prev=null;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;'),num=e=>e.value.trim()===''?null:Number(e.value);
const D0=56,T0=88,PROG={
  1:()=>DB(D0,T0)+'\nrobot.settings(straight_speed=300, straight_acceleration=500)\nrobot.straight(1000)\nwait(500)\n',
  2:()=>DB(D0,T0)+'\nrobot.settings(turn_rate=120, turn_acceleration=300)\nrobot.turn(3600)\nwait(500)\n',
  3:()=>`from pybricks.hubs import PrimeHub
from pybricks.parameters import Button
from pybricks.tools import wait

hub = PrimeHub()
hub.system.set_stop_button(None)
hub.imu.settings(heading_correction=360)
while not hub.imu.ready():        # no lo muevas hasta que empiece
    wait(10)
hub.speaker.beep()
hub.imu.reset_heading(0)
wait(1000)
while Button.CENTER not in hub.buttons.pressed():
    wait(10)
print(hub.imu.heading())
`,
  5:()=>HEAD('for motor in (izquierdo, derecho):\n    motor.dc(50)\n    wait(1500)\n    print(motor.speed(1000))\n    motor.stop()\n    wait(500)\n')};
// dibujos: qué se mide en cada prueba
const bot=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-17" y="-12" width="34" height="24" rx="3" fill="none"/><path d="M-9 -15h18M-9 15h18" stroke-width="5"/><path d="M17 -5l8 5-8 5"/></g>`,svg=q=>`<svg viewBox="0 0 230 70" aria-hidden="true">${q}</svg>`;
const DRAW={1:svg(bot(30,28)+`<g opacity=".45">${bot(185,34)}</g><path d="M30 58H185M30 52v12M185 52v12"/><text x="107" y="53">1000 mm</text>`),
  2:svg(bot(75,35)+'<circle cx="75" cy="35" r="33" stroke-dasharray="4 4"/><text x="135" y="40">× 10</text>'),
  3:svg(bot(75,35)+'<path d="M47 18a33 33 0 0 1 56 0M103 18v-11M103 18h-11"/><text x="135" y="40">× 10</text>'),
  5:svg('<g transform="translate(60 32)"><circle r="22"/><path d="M-12 -28a30 30 0 0 1 30 4M18 -24l1 -10M18 -24l-10 0"/></g><g transform="translate(150 32)"><circle r="22"/><path d="M-12 -28a30 30 0 0 1 30 4M18 -24l1 -10M18 -24l-10 0"/></g><path d="M20 66H200" stroke-dasharray="4 4"/>'),
  4:svg('<path d="M20 60H190M20 60L165 14"/><g transform="translate(112 22) rotate(-17.6)"><rect x="-17" y="-12" width="34" height="20" rx="3" fill="none"/><circle cx="-9" cy="9" r="5"/><circle cx="9" cy="9" r="5"/></g><path d="M70 60a50 50 0 0 0-3-15"/><text x="84" y="56">?°</text>')};
const got=()=>{try{return JSON.parse(get('pruebas-'+leer().id)||'{}')}catch{return{}}},say=(s,keep)=>{clearTimeout(timer);$('#state').textContent=s;if(!keep)timer=setTimeout(()=>$('#state').textContent='',2000)};
const change=(n,msg,keep)=>{prev={...P};P=n;store(msg,keep);$('#undo').hidden=false};
// al elegir otro robot, las pruebas empiezan vacías
function otro(){P=leer();prev=null;$('#undo').hidden=true;document.querySelectorAll('.test[data-n] input').forEach(i=>i.value='');text()}
function text(){t=T[lang];barra(lang,otro);const old=[...document.querySelectorAll('.test[data-n] input')].map(i=>i.value);document.title=t.ncal+' · PistaLibre';document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$('#lang').textContent=t.lang;
  $('#form').innerHTML=Object.entries(t.f).map(([k,[n,u]])=>`<label><span>${n}</span><input type="number" id="f_${k}" min="${LIMITES[k][0]}" max="${LIMITES[k][1]}" step="any"><em>${u}</em></label>`).join('');
  for(const k in t.f)$('#f_'+k).onchange=e=>{const v=num(e.target),[a,b]=LIMITES[k];if(v==null||!(v>=a&&v<=b)){if(v!=null)say(t.range(t.f[k][0],a,b,t.f[k][1]),true);else say('');fill();return}change({...P,[k]:v},k=='llanta'&&got()[2]?t.redo:'',k=='llanta'&&got()[2])};
  const box=(n,inputs)=>`<div class="test" data-n="${n}"><h3>${t['t'+n][0]} <small ${got()[n]?'':'hidden'}>✓ ${t.done}</small></h3>${DRAW[n]}<p>${t['t'+n][1]}${n==3||n==5?' '+t.see:''}</p>${PROG[n]?`<details><summary>${t.prog}</summary><pre>${esc(adapta(idioma(PROG[n](),lang),{...P,llanta:D0,eje:T0,giro:360}))}</pre><button data-copy>${t.copy}</button></details>`:''}<div class="row">${inputs}</div><div class="row"><span class="res" role="status">${t.need}</span><button data-use hidden>${t.use}</button></div></div>`,I=l=>`<input type="number" step="any" aria-label="${l}">`;
  $('#tests').innerHTML=box(1,`<span>${t.t1[2]}</span>${I(t.t1[2]).repeat(5)}<label>${t.t1[3]} ${I(t.t1[3])}</label>`)+[2,3,4,5].map(n=>box(n,`<label>${t['t'+n][2]} ${I(t['t'+n][2])}</label>`+(n==5?`<label>${t.t5[3]} ${I(t.t5[3])}</label>`:''))).join('');
  document.querySelectorAll('.test[data-n]').forEach(e=>{const n=+e.dataset.n,q=[...e.querySelectorAll('input')],go=()=>{const v=q.map(num),r=calc(n,v);e.querySelector('.res').textContent=!r?t.need:r.bad?r.msg||t.odd:r.s;e.querySelector('[data-use]').hidden=!r||r.bad;return r};q.forEach(i=>i.oninput=go);
    e.querySelector('[data-use]').onclick=()=>{const r=go();if(r&&!r.bad){const g=got(),w=n==1&&g[2];g[n]=1;if(w)delete g[2];try{localStorage.setItem('pruebas-'+leer().id,JSON.stringify(g))}catch{}change({...P,...r.p},w?t.redo:'',w);document.querySelectorAll('.test[data-n]').forEach(x=>x.querySelector('small').hidden=!g[x.dataset.n])}};const c=e.querySelector('[data-copy]');if(c)c.onclick=()=>copy(c.previousSibling.textContent,c)});
  $('#pid').innerHTML=t.pid.map(([a,b])=>`<div class="test"><p>${a}</p><pre>${esc(b)}</pre></div>`).join('');fill();document.querySelectorAll('.test[data-n] input').forEach((i,k)=>{if(old[k]){i.value=old[k];i.oninput()}})}
function calc(n,v){let p,s;
  if(n==1){const d=v.slice(0,5).filter(x=>x!=null);if(!d.length)return;p=recta(d,v[5],D0,P.eje);s=t.r1(p.llanta,p.varia,p.difer);if(d.length>1&&(Math.max(...d)-Math.min(...d))/p.llanta*D0>60)return{p,s:t.far,bad:true,msg:t.far}}
  else{if(v[0]==null)return;if(n==2){p=vueltas(v[0],D0,T0,P.llanta);s=t.r2(p.eje)}if(n==3){p=giroscopio(v[0]);s=t.r3(p.giro)}if(n==4){p=agarre(v[0]);s=t.r4(p.agarre)}if(n==5){if(v[1]==null)return;p=motores(Math.abs(v[0]),Math.abs(v[1]),P.roce);s=t.r5(p.motorI,p.motorD)}}
  return{p,s,bad:Object.entries(p).some(([k,x])=>!isFinite(x)||x<LIMITES[k][0]||x>LIMITES[k][1])}}
function store(msg,keep){P=limpio(P);guardar(P);fill();say(msg||t.saved,keep)}
function code(){return idioma(`robot = DriveBase(izquierdo, derecho, wheel_diameter=${P.llanta}, axle_track=${P.eje})\nhub.imu.settings(heading_correction=${P.giro})\nrobot.use_gyro(True)`,lang)}
function fill(){for(const k in t.f)$('#f_'+k).value=P[k];$('#nombre').value=P.nombre;$('#out').textContent=code()}
async function copy(s,b){try{await navigator.clipboard.writeText(s)}catch{const a=document.createElement('textarea');a.value=s;document.body.append(a);a.select();document.execCommand('copy');a.remove()}const o=b.textContent;b.textContent=t.copied;setTimeout(()=>b.textContent=o==t.copied?t.copy:o,1200)}
$('#nombre').onchange=e=>{P={...P,nombre:e.target.value};store();barra(lang,otro)};$('#copy').onclick=e=>copy(code(),e.target);
$('#reset').onclick=()=>change({...TIPICO,...CUERPOS[P.cuerpo]?.ficha,cuerpo:P.cuerpo,nombre:P.nombre,puertos:P.puertos});$('#undo').onclick=()=>{if(prev){P=prev;prev=null;store()}$('#undo').hidden=true};
$('#save').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(P,null,2)],{type:'application/json'}));a.download='robot.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
$('#load').onclick=()=>$('#file').click();$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{const j=JSON.parse(await f.text());if(!j||typeof j!='object'||!('llanta'in j))throw 0;const l=limpio(j),bad=Object.keys(LIMITES).filter(k=>k in j&&Number(j[k])!==l[k]).map(k=>t.f[k][0].toLowerCase());P=agregar(l);prev=null;$('#undo').hidden=true;text();say(t.opened(P.nombre)+(bad.length?' '+t.clip(bad.join(', ')):''),true)}catch{say(t.badfile,true)}};
$('#lang').onclick=()=>{lang=lang=='es'?'en':'es';try{localStorage.setItem('lang',lang)}catch{}text()};text();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
