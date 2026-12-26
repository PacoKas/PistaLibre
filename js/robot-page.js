// Página del robot: solo el modelo, flotando. Cada puerto se mueve o se lee a mano; aquí no hay pista ni choques.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { robotModel,material } from './robot.js';
import { deLado,borde,dePiso,mezcla,mancha,brillo,lecturas,malAlto,OPTIMA } from './sensores.js';
import { legoModel } from './lego.js';
import { Motor,MEDIUM,DT } from './motor.js';
import { HEX,HSV } from './field.js';
import { CABEZA } from './guia.js';
import { piezas,propio,leer,guardar,agregar,quitar,robots,deFabrica } from './perfil.js';
import { cuerpo } from './cuerpos.js';
import { barra } from './barra.js';
import { idioma } from './idioma.js';
const $=s=>document.querySelector(s);
// K: el modelo de Junior o Senior, si el robot activo es uno de ellos. J dice cómo se mueve cada motor de sus garras y su elevador
const CUAL=leer().cuerpo,K=cuerpo(leer()),JR=CUAL=='junior',N=JR?168:K?185:167,PUERTOS=piezas(leer());
const J=JR?{C:[-50,80,-50,80,3],D:[-50,80,-50,80,3],F:[0,56,56,0,5]}:K?{C:[0,96,90,0,3],D:[0,96,90,0,3],F:[0,56,56,0,5]}:{C:[-24,100,0,100,5/3],D:[-24,100,0,100,5/3]}; // mínimo, máximo, botón 1, botón 2, vueltas del motor
const T={es:{ngui:'Guía',edit:'Mis robots y puertos',name:'Nombre',radd:'Agregar robot',rdel:'Borrar este robot',undo:'Deshacer',ports:'Qué hay en cada puerto',portsp:'Si eliges un puerto ocupado, se intercambian. Un robot nuevo empieza como copia del que está activo, con su mismo modelo 3D.',meas:'Cambiar sus medidas en Calibrar',added:n=>`Se agregó “${n}”. Ponle nombre y revisa sus puertos.`,gone:n=>`Se borró “${n}”.`,newn:'Mi robot',nsim:'Simulador',nrob:'Robot',ncal:'Calibrar',lang:'English',stop:'Detener todo',fwd:'Avanzar',back:'Retroceder',tl:'Girar a la izquierda',tr2:'Girar a la derecha',both:'Ambas llantas',tryit:'Probar en el simulador',copy:'Copiar',copied:'Copiado',from:'Desde Robot',blackh:'El sensor no detecta el negro de forma predeterminada, por eso el programa lo agrega.',
  alt:'Altura',altv:h=>`${h} mm`,alt0:(b,n)=>`Buena altura para seguir líneas. Blanco: cerca de ${b}. Negro: cerca de ${n}.`,alt1:(b,n,c)=>`Muy arriba. LEGO recomienda 16 mm. Llega menos luz (blanco ${b}, negro ${n}) y la línea se ve borrosa. Punto medio: ${c}.`,alt2:(b,n,c)=>`Muy abajo. LEGO recomienda 16 mm. El negro se ve más claro (blanco ${b}, negro ${n}) y se puede confundir. Punto medio: ${c}.`,altn:'Esta altura se guarda en tu robot y la usa el simulador. El dibujo no cambia.',altr:(s,h)=>`${s}: está a ${h} mm de la pista. LEGO recomienda 16.`,
  rev:'Revisión física',revp:'Mueve cada pinza por todo su recorrido, revisa si se mete frente a un sensor y comprueba la altura del sensor de piso.',rvs:{E:'sensor de lado',F:'sensor de piso'},rvok:n=>n?'Las demás combinaciones de pinza y sensor no se estorban.':'Ninguna pinza estorba a los sensores.',rvc:n=>n==1?'1 aviso':n+' avisos',rvb:(g,s,a,b)=>`${g} y ${s}: lo tapa entre ${a}° y ${b}°.`,rvn:(b)=>` Hasta ${b}° queda muy cerca y en un robot real podría alterar el color.`,rvd:a=>` Para leer, ponla en ${a}° o más.`,rvk:(g,a,b,z)=>`${g}: entre ${a}° y ${b}° ${z?'tapa el sensor de lado':'queda muy cerca del sensor de lado y en un robot real podría alterar el color'}. Para leer, muévelo fuera de ese rango.`,rvo2:'Ninguna parte estorba al sensor de lado.',ver:'Ver',tapa:g=>`${g} está tapando el sensor: lee su color revuelto con el de la nota.`,cerca:g=>`${g} está muy cerca del sensor. En un robot real podría alterar el color.`,
  hint:'Arrastra para girar el robot. Usa la rueda del mouse para acercarte.',top:'Arriba',under:'Abajo',fr:'Frente',side:'Lado',
  A:['Llanta izquierda','Motor LEGO grande.'],B:['Llanta derecha','Motor LEGO grande.'],C:['Pinza de adelante','Motor LEGO mediano. Mueve ambos brazos con engranes de 24 y 40 dientes.'],D:['Pinza de atrás','Igual a la de adelante, orientada hacia atrás.'],
  E:['Sensor de color','Apunta a la derecha. Coloca una nota enfrente para ver qué detecta.'],F:['Sensor de piso','Sensor de color LEGO que apunta a la pista. Mide cuánta luz se refleja: cerca de 0 en negro y de 100 en blanco.'],
  off:'Detener',open:'Abrir',close:'Cerrar',speed:'Velocidad',angle:'Ángulo',put:'Colocar nota:',none:'Quitar',nothing:'No detecta nada',refl:'reflejo',under2:'Colocar debajo:',line:'Línea negra',pos:'Mover la línea',
  colors:{red:'Rojo',blue:'Azul',green:'Verde',yellow:'Amarillo',white:'Blanco',black:'Negro',none:'Nada'},
  credit:`Diseño propio con ${N} piezas LEGO. Aún no se ha construido físicamente. Modelos de las piezas: biblioteca LDraw (ldraw.org), CC BY 4.0. Proyecto independiente, sin relación con WRO, LEGO ni Pybricks.`},
en:{ngui:'Guide',edit:'My robots and ports',name:'Name',radd:'Add robot',rdel:'Delete this robot',undo:'Undo',ports:'What is on each port',portsp:'If you choose a port in use, they are swapped. A new robot starts as a copy of the active one, with the same 3D model.',meas:'Change its measurements in Calibrate',added:n=>`“${n}” was added. Name it and check its ports.`,gone:n=>`“${n}” was deleted.`,newn:'My robot',nsim:'Simulator',nrob:'Robot',ncal:'Calibrate',lang:'Español',stop:'Stop everything',fwd:'Forward',back:'Reverse',tl:'Turn left',tr2:'Turn right',both:'Both wheels',tryit:'Try it in the simulator',copy:'Copy',copied:'Copied',from:'From Robot',blackh:'The sensor does not detect black by default, so the program adds it.',
  alt:'Height',altv:h=>`${h} mm`,alt0:(b,n)=>`Good height for following lines. White: about ${b}. Black: about ${n}.`,alt1:(b,n,c)=>`Too high. LEGO recommends 16 mm. Less light comes back (white ${b}, black ${n}) and the line looks blurry. Midpoint: ${c}.`,alt2:(b,n,c)=>`Too low. LEGO recommends 16 mm. Black looks lighter (white ${b}, black ${n}) and can be misread. Midpoint: ${c}.`,altn:'This height is saved in your robot and the simulator uses it. The drawing does not change.',altr:(s,h)=>`${s}: it is ${h} mm above the mat. LEGO recommends 16.`,
  rev:'Physical check',revp:'Moves each claw through its whole range, checks whether it gets in front of a sensor, and checks the height of the floor sensor.',rvs:{E:'side sensor',F:'floor sensor'},rvok:n=>n?'No other claw gets in the way of a sensor.':'No claw gets in the way of the sensors.',rvc:n=>n==1?'1 warning':n+' warnings',rvb:(g,s,a,b)=>`${g} and ${s}: blocks it between ${a}° and ${b}°.`,rvn:(b)=>` Up to ${b}° it is very close and could change the color on a real robot.`,rvd:a=>` To read, set it to ${a}° or more.`,rvk:(g,a,b,z)=>`${g}: between ${a}° and ${b}° it ${z?'blocks the side sensor':'is very close to the side sensor and could change the color on a real robot'}. To read, move it out of that range.`,rvo2:'Nothing gets in the way of the side sensor.',ver:'Show',tapa:g=>`${g} is blocking the sensor: it reads its color mixed with the note’s.`,cerca:g=>`${g} is very close to the sensor. On a real robot it could change the color.`,
  hint:'Drag to turn the robot. Scroll to zoom.',top:'Top',under:'Below',fr:'Front',side:'Side',
  A:['Left wheel','Large LEGO motor.'],B:['Right wheel','Large LEGO motor.'],C:['Front claw','Medium LEGO motor. It moves both arms through 24 and 40 tooth gears.'],D:['Back claw','Same as the front one, but facing backwards.'],
  E:['Color sensor','Points to the right. Place a note in front of it to see what it detects.'],F:['Floor sensor','LEGO color sensor pointing at the mat. It measures reflected light: near 0 on black and near 100 on white.'],
  off:'Stop',open:'Open',close:'Close',speed:'Speed',angle:'Angle',put:'Place note:',none:'Remove',nothing:'Detects nothing',refl:'reflection',under2:'Put below:',line:'Black line',pos:'Move the line',
  colors:{red:'Red',blue:'Blue',green:'Green',yellow:'Yellow',white:'White',black:'Black',none:'None'},
  credit:`Our own design with ${N} LEGO parts. It has not been physically built yet. Part models: LDraw library (ldraw.org), CC BY 4.0. Independent project, not affiliated with WRO, LEGO or Pybricks.`}};
if(K)for(const[l,q]of Object.entries(JR?{es:{C:['Garra izquierda','Motor LEGO mediano con engranes de 8 y 24 dientes. Sostiene la pieza contra la garra fija del centro.'],D:['Garra derecha','Igual a la izquierda. Cada una se mueve por separado.']},en:{C:['Left claw','Medium LEGO motor with 8 and 24 tooth gears. It holds the piece against the fixed claw in the middle.'],D:['Right claw','Same as the left one. Each one moves on its own.']}}
  :{es:{C:['Brazo izquierdo','Motor LEGO mediano con engranes de 8 y 24 dientes. Junto con el otro brazo encierra las piezas.'],D:['Brazo derecho','Igual al izquierdo. Cada uno se mueve por separado.']},en:{C:['Left arm','Medium LEGO motor with 8 and 24 tooth gears. Together with the other arm it closes around the pieces.'],D:['Right arm','Same as the left one. Each one moves on its own.']}}))Object.assign(T[l],q,l=='es'?{F:['Elevador','Motor LEGO mediano con engranes de 8 y 40 dientes. Sube y baja las garras sin inclinarlas.'],up:'Subir',down:'Bajar'}:{F:['Lift','Medium LEGO motor with 8 and 40 tooth gears. It raises and lowers the claws and keeps them level.'],up:'Raise',down:'Lower'});
if(K&&!JR)T.es.F[1]=T.es.F[1].replace('las garras','los brazos').replace('inclinarlas','inclinarlos'),T.en.F[1]=T.en.F[1].replace('claws','arms');
if(K){T.es.revp='Mueve cada parte por todo su recorrido y revisa si se mete frente al sensor de lado.';T.en.revp='Moves each part through its whole range and checks whether it gets in front of the side sensor.'}
const get=k=>{try{return localStorage.getItem(k)}catch{return null}};
let lang=get('lang')||'en',t=T[lang];
const canvas=$('#view'),R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.95;
const S=new THREE.Scene();S.background=new THREE.Color('#c3dcee');S.environment=new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.6;
const sun=new THREE.DirectionalLight('#fff4e6',1.7);sun.position.set(220,420,260);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);sun.shadow.bias=-.0004;sun.shadow.normalBias=.4;Object.assign(sun.shadow.camera,{left:-220,right:220,top:220,bottom:-220,near:50,far:1100});
const low=new THREE.DirectionalLight('#e8f0ff',1.5);low.position.set(-150,-400,120);S.add(sun,low); // luz de abajo para ver los sensores
const cam=new THREE.PerspectiveCamera(32,1,5,4000),ctl=new OrbitControls(cam,canvas);ctl.enablePan=false;ctl.minDistance=140;ctl.maxDistance=1100;ctl.enableDamping=true;
const {bot,wheels,pose,arms,mueve,listo}=robotModel(CUAL);S.add(bot);
const GR=Math.PI/180,junta={C:0,D:0,F:0},poner=(k,to)=>{if(!K)return pose(k=='C'?'A':'B',to);junta[k]=to;const q=K.dedos.map((d,i)=>{const a=junta[i?'D':'C'];return-d.s*(JR?40-a:a)*GR});mueve([...q,K.sube.a0+junta.F*GR])};
new ResizeObserver(()=>{const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}).observe(canvas);
// dónde va cada etiqueta y desde dónde se ve mejor cada parte (mm sobre el robot)
const SPOT={A:[[0,28,-52]],B:[[0,28,52]],C:[[100,50,0]],D:[[-100,50,0]],E:[[48,20,58]],F:[[56,8,-12]]};
if(K)Object.assign(SPOT,{C:[[100,24,-80]],D:[[100,24,80]],E:[[52,14,74]],F:[[-4,118,0]]});
const LOOK={A:[[60,150,-430],[0,45,-40]],B:[[60,150,430],[0,45,40]],C:[[420,230,150],[50,50,0]],D:[[-420,230,-150],[-50,50,0]],E:[[230,110,340],[45,35,40]],F:[[190,-380,-170],[20,20,0]],
  start:[[340,270,390],[0,50,0]],top:[[0,640,3],[0,60,0]],under:[[0,-560,3],[0,40,0]],front:[[600,80,0],[0,52,0]],side:[[4,80,600],[0,52,0]]};
if(K)Object.assign(LOOK,{C:[[420,230,-190],[70,45,-40]],D:[[420,230,190],[70,45,40]],F:[[260,230,360],[30,70,0]],start:[[390,290,330],[25,58,0]],top:[[30,690,3],[30,60,0]],front:[[640,90,0],[0,60,0]],side:[[34,90,640],[30,62,0]]});
let goal=null;const look=k=>{goal={p:new THREE.Vector3(...LOOK[k][0]),t:new THREE.Vector3(...LOOK[k][1])};if(cam.aspect<1.15)goal.p.sub(goal.t).multiplyScalar(1.15/cam.aspect*.95).add(goal.t)};
ctl.addEventListener('start',()=>goal=null);
const M={A:new Motor(),B:new Motor(),C:new Motor(MEDIUM),D:new Motor(MEDIUM),...(K&&{F:new Motor(MEDIUM)})};
let acc=0,last=0,wheel={A:0,B:0},claw={C:0,D:0,F:0},sel=null,els={},note='',piece=null,under='',shift=0;
const V=new THREE.Vector3(),A1=new THREE.Spherical(),A2=new THREE.Spherical(),stage=$('#tags'),tags=Object.entries(SPOT).flatMap(([k,l])=>l.map(p=>{const e=document.createElement('button');e.textContent=k;e.onclick=()=>focus(k);stage.append(e);return{k,p,e}}));
// los motores de las pinzas giran al revés y 1.67 veces por cada vuelta del brazo
const SG=K?1:-1,arm=k=>SG*M[k].raw/J[k][4];
// muestra para el sensor de piso
const flat=c=>new THREE.MeshStandardMaterial({color:c,roughness:.7}),strips=new THREE.Group(),lines=[];
for(const x of[56]){const b=new THREE.Mesh(new THREE.BoxGeometry(24,1.5,104),flat('#f2f2ee')),l=new THREE.Mesh(new THREE.BoxGeometry(24.2,1.6,20),flat('#15171a'));b.position.set(x,-1,0);l.position.set(x,-1,0);strips.add(b,l);lines.push([b,l])}
S.add(strips);strips.visible=!K;

// la tarjeta de cada pieza se identifica por su puerto en el robot base; L da la letra real de este robot
const L=k=>leer().puertos[Object.keys(PUERTOS).find(q=>PUERTOS[q]==k)];
function build(){if(leer().cuerpo!=CUAL){location.reload();return}t=T[lang];barra(lang,build);mine();tags.forEach(g=>g.e.textContent=L(g.k));document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$('#lang').textContent=t.lang;document.title=t.nrob+' · PistaLibre';
  const card=(k,body)=>`<div class="port" data-p="${k}"><h2 tabindex="0" role="button"><b>${L(k)}</b>${t[k][0]}</h2><p>${t[k][1]}</p>${body}<div class="row"><button data-try>${t.tryit}</button><button class="link" data-copy>${t.copy}</button></div></div>`;
  const mot=k=>card(k,`<div class="row"><input type="range" min="-1000" max="1000" step="20" value="${wheel[k]}" aria-label="${t.speed} ${k}"><button data-off="${k}">${t.off}</button></div><div class="row"><span>${t.speed}: <b data-s></b></span><span>${t.angle}: <b data-a></b></span></div><code></code>`);
  const cl=k=>card(k,`<div class="row">${(b=>J[k][2]>J[k][3]?b[1]+b[2]+b[0]:b[0]+b[2]+b[1])([`<button data-to="${J[k][2]}">${k=='F'?t.up:t.open}</button>`,`<button data-to="${J[k][3]}">${k=='F'?t.down:t.close}</button>`,`<input type="range" min="${J[k][0]}" max="${J[k][1]}" value="${claw[k]}" aria-label="${t.angle} ${k}">`])}</div><div class="row"><span>${t.angle}: <b data-a></b></span></div><code></code>`);
  $('#cards').innerHTML=mot('A')+mot('B')+cl('C')+cl('D')+
    card('E',`<div class="row"><span class="sw" data-c></span><b data-n></b><span data-h></span></div><div class="row"><span>${t.put}</span>${Object.keys(HEX).map(c=>`<button class="sw" style="background:${HEX[c]}" data-note="${c}" title="${t.colors[c]}" aria-label="${t.colors[c]}"></button>`).join('')}<button data-note="">${t.none}</button></div><p class="alto" data-tapa role="status" hidden></p><p data-bh hidden>${t.blackh}</p><code></code>`)+(K?cl('F'):card('F',`<div class="row"><span>${t.under2}</span><button data-u="white">${t.colors.white}</button><button data-u="black">${t.colors.black}</button><button data-u="line">${t.line}</button><button data-u="">${t.none}</button></div><div class="row" data-m hidden><span>${t.pos}</span><input type="range" min="-36" max="36" value="${shift}" aria-label="${t.pos}"></div><div class="row"><span>${t.alt}</span><input type="range" data-alt min="4" max="60" step="1" value="${alto=leer().alto}" aria-label="${t.alt}"><b data-av></b></div><p data-at role="status"></p><p>${t.altn}</p><div class="row"><span class="sw" data-c></span><b data-n></b><span data-h></span></div><code></code>`));
  if(!K)$('[data-alt]').oninput=e=>{alto=+e.target.value;read()};if(!K)$('[data-alt]').onchange=()=>{guardar({...leer(),alto});recorre()};
  document.querySelectorAll('.port').forEach(e=>{const k=els[e.dataset.p]={e,q:s=>e.querySelector(s)},p=e.dataset.p;const h=e.querySelector('h2');h.onclick=()=>focus(p);h.onkeydown=v=>{if(v.key=='Enter'||v.key==' '){v.preventDefault();focus(p)}};
    k.q('[data-try]').onclick=()=>{try{localStorage.setItem('abrir',JSON.stringify({name:t.from,code:propio(idioma(CABEZA,lang),leer())+prog(p)+'\n',pose:p=='E'?[note=='red'?1526:1658,950,180]:null}))}catch{}location.href='index.html'};
    k.q('[data-copy]').onclick=async v=>{const b=v.target;try{await navigator.clipboard.writeText(prog(p));b.textContent=t.copied;setTimeout(()=>b.textContent=t.copy,1200)}catch{}};
    if('AB'.includes(p)){k.q('input').oninput=v=>{wheel[p]=+v.target.value;drive()};k.q('[data-off]').onclick=()=>{wheel[p]=0;drive()}}
    if(J[p]){k.q('input').oninput=v=>grip(p,+v.target.value);e.querySelectorAll('[data-to]').forEach(b=>b.onclick=()=>grip(p,+b.dataset.to))}});
  document.querySelectorAll('[data-note]').forEach(b=>b.onclick=()=>place(b.dataset.note));
  document.querySelectorAll('[data-u]').forEach(b=>b.onclick=()=>{under=b.dataset.u;floor()});if(!K){els.F.q('[data-m] input').oninput=e=>{shift=+e.target.value;floor()};floor()}mark();codes();vis=null;revisa();read()}
// el que se acaba de borrar; se guarda porque la página se recarga si el siguiente usa otro modelo
let last0=null;try{last0=JSON.parse(sessionStorage.getItem('borrado')||'null');sessionStorage.removeItem('borrado')}catch{}
function mine(){const P=leer();$('#rname').value=P.nombre;$('#rdel').hidden=deFabrica(P.id);if(last0&&!$('#rstate').textContent){$('#mybot').open=true;$('#rstate').textContent=t.gone(last0.nombre)}$('#rundo').hidden=!last0;$('#ports').replaceChildren(...Object.keys(PUERTOS).map(k=>{const l=document.createElement('label'),s=document.createElement('select');s.append(...'ABCDEF'.split('').map(x=>new Option(x,x)));s.value=P.puertos[k];s.onchange=()=>{const q=leer(),o=Object.keys(PUERTOS).find(j=>q.puertos[j]==s.value);q.puertos[o]=q.puertos[k];q.puertos[k]=s.value;guardar(q);build();[...$('#ports').querySelectorAll('select')][Object.keys(PUERTOS).indexOf(k)].focus()};l.append(t[PUERTOS[k]][0],s);return l}))}
$('#rname').onchange=e=>{const v=e.target.value.trim();if(v)guardar({...leer(),nombre:v});$('#rstate').textContent='';build()};
$('#radd').onclick=()=>{last0=null;const n=agregar({...leer(),nombre:t.newn});$('#mybot').open=true;build();$('#rstate').textContent=t.added(n.nombre);$('#rname').focus();$('#rname').select()};
$('#rdel').onclick=()=>{const q=quitar(leer().id);if(!q)return;last0=q;if(leer().cuerpo!=CUAL)try{sessionStorage.setItem('borrado',JSON.stringify(q))}catch{}build();if(leer().cuerpo==CUAL)$('#rstate').textContent=t.gone(q.nombre)};
$('#rundo').onclick=()=>{if(last0)agregar(last0);last0=null;$('#rstate').textContent=' ';build()};
function mark(){for(const k in els)els[k].e.classList.toggle('on',k==sel);tags.forEach(g=>g.e.classList.toggle('on',g.k==sel))}
function focus(k){sel=k;mark();look(k);els[k].e.scrollIntoView({block:innerWidth>900?'nearest':'start',behavior:'smooth'})}
// positivo = hacia adelante en las dos llantas, como con Direction.COUNTERCLOCKWISE en la izquierda
function drive(){for(const k of'AB'){if(wheel[k])M[k].go(wheel[k]);else M[k].halt('hold');els[k].q('input').value=wheel[k]}codes()}
function grip(k,to){claw[k]=to;M[k].to((k=='F'?300:K?500:550)*J[k][4],SG*to*J[k][4],2);els[k].q('input').value=to;codes()}
// los mismos nombres que trae “Programa nuevo” en el simulador
const VAR=Object.fromEntries(Object.entries(PUERTOS).map(([k,v])=>[v,k])),prog=k=>idioma(prog0(k),lang);
function prog0(k){if('AB'.includes(k)){const w=wheel.A&&wheel.B?['A','B']:[k];return w.map(q=>`${VAR[q]}.run(${wheel[q]||500})`).join('\n')+'\nwait(1000)\n'+w.map(q=>VAR[q]+'.stop()').join('\n')}
  if(K&&J[k])return`${VAR[k]}.run_target(${k=='F'?300:500}, ${claw[k]})\nwait(500)`;
  if('CD'.includes(k))return(claw[k]>94?`${VAR[k]}.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)`:`${VAR[k]}.run_target(550, ${claw[k]})`)+'\nwait(500)';
  return k=='E'?(note=='black'?'lado.detectable_colors([Color.RED, Color.YELLOW, Color.GREEN, Color.BLUE, Color.WHITE, Color.BLACK, Color.NONE])\n':'')+'print(lado.color())':'print(piso.reflection())'}
function codes(){for(const k in els)els[k].q('code').textContent=prog(k);els.E.q('[data-bh]').hidden=note!='black'}
const press=(q,on)=>document.querySelectorAll(q).forEach(b=>{const v=on(b);b.classList.toggle('on',v);b.setAttribute('aria-pressed',v)});
function place(c){note=c;if(piece)S.remove(piece);piece=null;if(c){piece=legoModel('note_'+c);const g=new THREE.Group();g.add(piece);piece=g;g.position.set(K?56:48,0,K?121:105);S.add(g)}press('[data-note]',b=>b.dataset.note==c);codes();read()}
function floor(){strips.visible=!!under;for(const[b,l]of lines){b.material.color.set(under=='black'?'#15171a':'#f2f2ee');l.visible=under=='line';l.position.z=shift}els.F.q('[data-m]').hidden=under!='line';press('[data-u]',b=>b.dataset.u==under);read()}
// lo que refleja la muestra a z mm del centro (z positivo = derecha del robot); la línea mide 20 mm
let alto=OPTIMA;
const under1=z=>{if(!under)return 0;const m=mancha(alto),a=Math.max(z-m/2,shift-10),b=Math.min(z+m/2,shift+10),c=under=='white'?0:under=='black'?1:Math.max(0,b-a)/m;return Math.round(brillo(100-91*c,alto))};

// mismas reglas que el ColorSensor del simulador
function name([h,s,v]){if(s>45&&v>15)return[['red',0],['yellow',60],['green',120],['blue',240]].sort((a,b)=>d(a[1],h)-d(b[1],h))[0][0];return v>45?'white':v>5?'black':'none'}
const d=(a,b)=>Math.abs((a-b+540)%360-180),refl=([,s,v])=>Math.round(v*(1-s/250)),css=([h,s,v])=>{const l=v*(1-s/200),m=Math.min(l,100-l);return`hsl(${h} ${m?(v-l)/m*100:0}% ${l}%)`};
const hsv=q=>`HSV ${q.slice(0,3).map(Math.round).join(', ')}`;
function read(){for(const k of'AB'){els[k].q('[data-s]').textContent=(Math.abs(M[k].mean)<3&&!wheel[k]?0:Math.round(M[k].mean))+' °/s';els[k].q('[data-a]').textContent=Math.round(M[k].raw)+'°'}
  for(const k in J)els[k].q('[data-a]').textContent=Math.round(arm(k))+'°';
  const w=sensorE(),n=w.luz.length,e=n?mezcla([...w.luz.map(h=>[h.hsv,.2]),...(HSV[note]?[[HSV[note],1-n/5]]:[])]):HSV[note],av=els.E.q('[data-tapa]'),h=w.luz[0]||w.cerca[0];av.hidden=!h;if(h){const s=t[n?'tapa':'cerca'](`${t[h.k][0]} (${L(h.k)})`);if(av.textContent!=s)av.textContent=s}
els.E.q('[data-c]').style.background=e?css(e):'transparent';els.E.q('[data-n]').textContent=e?t.colors[name(e)]:t.nothing;els.E.q('[data-h]').textContent=e?`${hsv(e)} · ${t.refl} ${refl(e)}`:'';
  if(K)return;const v=under1(-12);els.F.q('[data-c]').style.background=under?`hsl(0 0% ${v}%)`:'transparent';els.F.q('[data-n]').textContent=under?`${t.refl} ${v}`:t.nothing;els.F.q('[data-h]').textContent='';
  const m=malAlto(alto),at=els.F.q('[data-at]'),s=t[m>0?'alt1':m?'alt2':'alt0'](...lecturas(alto));els.F.q('[data-av]').textContent=t.altv(alto);at.classList.toggle('alto',!!m);if(at.textContent!=s)at.textContent=s}

// ---- Qué pinza se mete frente a cada sensor, con la forma real de las piezas ----
const rc=new THREE.Raycaster(),ra=new THREE.Vector3(),rb=new THREE.Vector3(),pinza=i=>K?'CD'[i]:i<2?'C':'D';
function mira(L,far){return L.map(([a,b])=>{if(K)a=[a[0]+8,a[1],a[2]+16.4];rc.set(ra.set(...a),rb.set(...b).normalize());rc.far=far;const h=rc.intersectObjects(arms,true)[0];if(!h)return null;let g=h.object;while(!arms.includes(g))g=g.parent;return{k:pinza(arms.indexOf(g)),hsv:h.object.material==material(14)?HSV.yellow:h.object.material==material(4)?HSV.red:HSV.black}}).filter(Boolean)}
let vis=null,visa='';
function sensorE(){const q=Object.keys(J).map(k=>arm(k).toFixed(0)).join()+bot.userData.listo;if(!vis||q!=visa){visa=q;bot.updateMatrixWorld(true);vis={luz:mira(deLado,90),cerca:mira(borde,60)}}return vis}
// recorre cada pinza de abierta a cerrada; el resultado sirve mientras no cambie el modelo
let zonas=null;
async function recorre(){await listo;const Z={};for(const e of'CD'){Z[e]={E:[],F:[],N:[]};for(let a=J[e][0]-3;a<=J[e][1];a+=3){const now=[arm('C'),arm('D')];const v=Math.max(J[e][0],a);poner('C',e=='C'?v:K?0:50);poner('D',e=='D'?v:K?0:50);bot.updateMatrixWorld(true);
    if(mira(deLado,90).some(h=>h.k==e))Z[e].E.push(v);else if(mira(borde,60).some(h=>h.k==e))Z[e].N.push(v);if(!K&&mira(dePiso(alto),alto-1).some(h=>h.k==e))Z[e].F.push(v);poner('C',now[0]);poner('D',now[1]);if(a%12==0)await new Promise(r=>setTimeout(r))}}
  zonas=Z;revisa()}
function revisa(){const u=$('#rev');if(!u||!zonas)return;const M='CD'.split('').flatMap(e=>'EF'.split('').flatMap(s=>{const z=zonas[e][s],n=s=='E'?zonas[e].N:[],g=`${t[e][0]} (${L(e)})`,S=`${t.rvs[s]} (${L(s)})`,li=document.createElement('li'),todo=[...z,...n];
    if(!todo.length)return[];
    const top=Math.max(...todo),b=document.createElement('button');li.className='mal';li.append(K?t.rvk(g,Math.min(...todo),Math.max(...todo),z.length)+' ':(z.length?t.rvb(g,S,Math.min(...z),Math.max(...z)):g+': ')+(n.length?t.rvn(Math.max(...n)):'')+t.rvd(top+3)+' ');b.textContent=t.ver;b.onclick=()=>{place('');grip(e,Math.max(J[e][0],z.length?Math.min(...z):Math.min(...n)));look(s)};li.append(b);return[li]})),ok=document.createElement('li');ok.textContent=K?t.rvo2:t.rvok(M.length);ok.hidden=!!(K&&M.length);if(!K&&malAlto(alto)){const li=document.createElement('li'),b=document.createElement('button');li.className='mal';li.append(t.altr(`${t.rvs.F} (${L('F')})`.replace(/^./,c=>c.toUpperCase()),alto)+' ');b.textContent=t.ver;b.onclick=()=>focus('F');li.append(b);M.push(li)}u.replaceChildren(...M,ok);$('#revd summary').textContent=t.rev+(M.length?': '+t.rvc(M.length):'')}

let tick=0;
function loop(now){acc+=Math.min(now-last,80)/1000;last=now;while(acc>=DT){for(const k in M)M[k].tick();acc-=DT}
  wheels[0].rotation.z=-M.A.raw*Math.PI/180;wheels[1].rotation.z=-M.B.raw*Math.PI/180;for(const k in J)poner(k,arm(k));
  if(goal){ // la cámara rodea al robot en vez de atravesarlo
    ctl.target.lerp(goal.t,.14);A1.setFromVector3(V.copy(cam.position).sub(ctl.target));A2.setFromVector3(V.copy(goal.p).sub(goal.t));
    const da=Math.atan2(Math.sin(A2.theta-A1.theta),Math.cos(A2.theta-A1.theta));A1.theta+=da*.14;A1.phi+=(A2.phi-A1.phi)*.14;A1.radius+=(A2.radius-A1.radius)*.14;cam.position.setFromSpherical(A1).add(ctl.target);
    if(Math.abs(da)<.004&&Math.abs(A2.phi-A1.phi)<.004&&Math.abs(A2.radius-A1.radius)<1){cam.position.copy(goal.p);ctl.target.copy(goal.t);goal=null}}
  ctl.update();if(tick++%5==0)read();R.render(S,cam);
  for(const g of tags){V.set(...g.p);if(K&&'CD'.includes(g.k)){const a=K.sube.a0,b=a+arm('F')*GR;V.x+=80*(Math.cos(b)-Math.cos(a));V.y+=80*(Math.sin(b)-Math.sin(a))}V.project(cam);g.e.style.transform=`translate(${(V.x+1)/2*canvas.clientWidth}px,${(1-V.y)/2*canvas.clientHeight}px)`}requestAnimationFrame(loop)}
$('#lang').onclick=()=>{lang=lang=='es'?'en':'es';try{localStorage.setItem('lang',lang)}catch{}build()};
$('#stop').onclick=()=>{wheel={A:0,B:0};drive();for(const k in J)grip(k,Math.max(J[k][0],Math.min(J[k][1],Math.round(arm(k)))))};
for(const[id,a,b]of[['fwd',300,300],['back',-300,-300],['tl',-200,200],['tr',200,-200]])$('#'+id).onclick=()=>{wheel={A:a,B:b};drive()};
document.querySelectorAll('#views button').forEach(b=>b.onclick=()=>{sel=null;mark();look(b.dataset.v)});
build();if(location.hash=='#nuevo'){history.replaceState(null,'',location.pathname);$('#radd').click()}cam.position.set(...LOOK.start[0]);look('start');requestAnimationFrame(n=>{last=n;look('start');cam.position.copy(goal.p);ctl.target.copy(goal.t);loop(n)});
recorre();
if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
