// WRO RoboMission Elementary 2026. Posiciones medidas sobre el archivo oficial de impresión (2362 x 1143 mm), con error de alrededor de 1 mm.
import { rect,rng,full,touch,foot,mid,dist,juez,adentro } from '../js/geom.js';
export const nombre='Elementary',img='./pistas/elementary.jpg';
export const ROBOT0={x:2182,y:571.5,a:180};
const NOTE_T={yellow:[1065.5,551],black:[1221,493],red:[1381.5,526.5],green:[1549,595],blue:[1690,659],white:[1858,755.5]};
const SLOTS=[1231,1363,1494.5,1626.5,1758.5,1890.5],SLOT_Y=1059.5;  // 2 = rojo y 3 = verde, fijos
const BACKSTAGE=rect(197,158.5,394,317,0),MIC_T=rect(260.5,742.5,79,95,0),CABLE_T=[rect(77,936,80,207,-9.8),rect(77,550,80,207,9.8)];
const sq=c=>rect(...NOTE_T[c],80,80,0),NOTAS=['red','green','yellow','blue','white','black'],INST=['congas','guitar','keyboard'],FIJAS=['clef','speaker1','speaker2','amp'];
export const NP=16;
const una=L=>L.map(i=>[i,i,[i]]);
export const G=[{k:'notes',n:20,max:120,fotos:una(NOTAS.map(c=>'note_'+c))},{k:'inst',n:15,max:45,fotos:una(INST)},{k:'cables',n:15,max:30,fotos:una(['cable1','cable2'])},{k:'mic',n:20,max:20,fotos:una(['mic'])},{k:'bonus',n:10,max:40,fotos:una(FIJAS)}];

// seed: un número para sortear, o los 4 colores que van en los lugares libres
export function makeObjects(seed){
  const r=rng(seed), c=Array.isArray(seed)?[...seed]:['black','white','yellow','blue'];
  if(!Array.isArray(seed))for(let i=3;i>0;i--){const j=Math.floor(r()*(i+1));[c[i],c[j]]=[c[j],c[i]]}
  const order=[c[0],c[1],'red','green',c[2],c[3]];
  const o=[];
  // w,h: tamaño para choques; fw,fh: lo que de verdad toca la pista (cuenta para el puntaje)
  order.forEach((col,i)=>o.push({id:'note_'+col,kind:'note',color:col,x:SLOTS[i],y:SLOT_Y,w:64,h:32,fw:32,fh:32}));
  o.push({id:'mic',kind:'mic',color:'white',x:1140,y:94,w:64,h:32,fw:48,fh:32});
  o.push({id:'congas',kind:'inst',color:'yellow',x:1288,y:95.5,w:112,h:48,fw:112,fh:29});
  o.push({id:'guitar',kind:'inst',color:'red',x:1435.5,y:94,w:64,h:32,fw:48,fh:32});
  o.push({id:'keyboard',kind:'inst',color:'white',x:1577,y:102,w:87,h:48});
  o.push({id:'cable1',kind:'cable',color:'red',x:634,y:1053,w:160,h:32,fw:112,fh:32});
  o.push({id:'cable2',kind:'cable',color:'red',x:634,y:90,w:160,h:32,fw:112,fh:32});
  o.push({id:'clef',kind:'fixed',color:'blue',x:853.5,y:550,w:48,h:32});
  o.push({id:'speaker1',kind:'fixed',color:'blue',x:106.5,y:1075,w:29,h:48,a:-20});
  o.push({id:'speaker2',kind:'fixed',color:'blue',x:106.5,y:412,w:29,h:48,a:20});
  o.push({id:'amp',kind:'fixed',color:'black',x:61.5,y:743,w:48,h:96});
  o.forEach(q=>{q.a=(q.a||0)*Math.PI/180;q.up=true});
  return o;
}
export function reasons(objs,start){
  const{out,g,s,moved,add,bonus,pareja}=juez(objs,start);
  for(const[c,t]of Object.entries(NOTE_T)){const o=g('note_'+c),p=full(o,sq(c))&&o.up?20:touch(o,sq(c))?10:0;
    const other=p==0&&!o.held&&Object.entries(NOTE_T).find(([d,q])=>d!=c&&dist(o,q)<55);add('notes',o,p,20,t,other&&moved(o)>45?'wrong':null)}
  const m=g('mic');add('mic',m,full(m,MIC_T)&&m.up?20:touch(m,MIC_T)?10:0,20,mid(MIC_T));
  // los instrumentos no van a un punto: lo que cuenta es cuánto les falta para quedar completos dentro del escenario
  for(const id of INST){const o=g(id);add('inst',o,full(o,BACKSTAGE)?15:0,15,mid(BACKSTAGE),null,adentro(o,BACKSTAGE))}
  const cs=[g('cable1'),g('cable2')],pt=(o,a)=>full(o,a)&&o.up?15:touch(o,a)?5:0,pair=pareja(...cs,...CABLE_T);
  // el cable no cabe acostado: su lado largo tiene que ir a lo largo de la zona
  CABLE_T.forEach((a,i)=>{const o=pair[i],p=Math.max(...cs.map(o=>pt(o,a))),ax=Math.atan2(a[2][1]-a[1][1],a[2][0]-a[1][0]),q=Math.abs(Math.sin(o.a-ax));add('cables',o,p,15,mid(a),p<15&&!o.held&&o.up&&dist(o,mid(a))<90&&q>.42?'turned':null)});
  for(const id of FIJAS){const o=g(id);bonus(id,10,o.up&&touch(o,foot(s(id))))}
  return out}

// ---- sorteo: roja y verde no se mueven, así es la regla; las otras cuatro cambian en cada ronda ----
const LIBRES=[0,1,4,5];
export const muestra=seed=>makeObjects(seed).slice(0,6).map(o=>o.color);
export const lugares=seed=>{const c=muestra(seed);return c.map((v,i)=>({v,op:LIBRES.includes(i)?LIBRES.map(j=>c[j]).sort():null}))};
export const cambia=(seed,i,v)=>{const c=muestra(seed),L=LIBRES.map(j=>c[j]),k=LIBRES.indexOf(i),o=L.indexOf(v);[L[k],L[o]]=[L[o],L[k]];return L};
export function sorteos(n){const P=[],go=(a,b)=>b.length?b.forEach((x,i)=>go([...a,x],b.filter((_,j)=>j!=i))):P.push(a);go([],['black','white','yellow','blue']);for(let i=23;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P[i],P[j]]=[P[j],P[i]]}return P.slice(0,n)}

// ---- a dónde va cada pieza, para dibujarlo en la pista ----
export const ZONA={note_red:sq('red'),note_blue:sq('blue'),note_green:sq('green'),note_yellow:sq('yellow'),note_white:sq('white'),note_black:sq('black'),mic:MIC_T,congas:BACKSTAGE,guitar:BACKSTAGE,keyboard:BACKSTAGE,cable1:CABLE_T[0],cable2:CABLE_T[1]};
export const meta=o=>o.kind=='fixed'?null:ZONA[o.id];
// [texto, clase, índice de la pieza o punto fijo]
export const rotulos=(L,t,nom)=>[...L.flatMap((o,i)=>{if(o.kind=='note')return[];const z=meta(o),n=nom(o.id);return[[n,z?'':'fix',i],...(z&&o.kind=='mic'?[[n,'to',mid(z)]]:[])]}),
  [t.task[0][0],'',[1561,1059,30]],[t.sqs,'to',[1545,470]],[t.task[3][0],'to',mid(BACKSTAGE)],...CABLE_T.map(z=>[t.task[1][0],'to',mid(z)])];

// ---- lugares para empezar y retos. a: hacia dónde ve (0 derecha, 90 arriba, 180 izquierda, 270 abajo) ----
export const LUGARES={notas:[1626,880,90],cuadros:[1549,860,270],mic:[1140,300,270],cable1:[634,850,90],cable2:[634,320,270],inst:[1770,125,180]};
export const BASE={vuelta:[1700,850,180],cuadro:[1700,880,180],linea:{pose:[2050,871,180],y:871},meta:150};
export const retos=({P,pt,pts,at,mm})=>[
{id:'color',n:P('Lee el color de una nota','Read the color of a note'),p:P('El sensor de lado está frente a una nota. Muestra su color con print, sin mover la nota.','The side sensor is facing a note. Show its color with print, without moving the note.'),pose:[1658,950,180],c:'pinza_a.run_target(550, 50)  # para que la pinza no tape el sensor\ncolor = lado.color()\n# escribe aquí print(color)',e:'pinza_a.run_target(550, 50)  # so the claw does not block the sensor\ncolor = lado.color()\n# write print(color) here',
  ok:(c)=>{const s=c.logs.some(l=>/Color\.GREEN/.test(l)),o=at(c.b,'note_green'),q=at(c.a,'note_green');const still=Math.hypot(o[0]-q[0],o[1]-q[1])<5;return[s&&still,s&&still?P('Leyó el color sin mover la nota.','It read the color without moving the note.'):s?P('Leyó bien el color, pero movió la nota.','It read the color but moved the note.'):P('El programa aún no muestra el color.','The program does not show the color yet.')]}},
{id:'agarra',n:P('Agarra la nota verde','Grab the green note'),p:P('Acércate, cierra la pinza y mueve la nota al menos 100 mm.','Move closer, close the claw and move the note at least 100 mm.'),pose:'notas',c:'pinza_a.run_target(550, 50)  # abre un poco\nrobot.straight(20)           # cambia este número\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # cierra\nrobot.straight(-150)',e:'pinza_a.run_target(550, 50)  # open a little\nrobot.straight(20)           # change this number\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # close\nrobot.straight(-150)',
  ok:(c)=>{const d=at(c.a,'note_green')[1]-at(c.b,'note_green')[1];return[d>=100,P(`La nota se movió ${mm(Math.max(0,d))} mm. La meta es 100.`,`The note moved ${mm(Math.max(0,d))} mm. The goal is 100.`)]}},
{id:'verde',n:P('Lleva la nota verde a su cuadro','Take the green note to its square'),p:P('Déjala completa dentro del cuadro verde y suéltala. Vale 20 puntos.','Leave it fully inside the green square and let go. It is worth 20 points.'),pose:'notas',goal:[sq('green')],c:'pinza_a.run_target(550, 50)\nrobot.straight(93)\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)\nrobot.straight(-93)\n# ahora llévala: el cuadro verde está 77 mm a la izquierda, más abajo\n',e:'pinza_a.run_target(550, 50)\nrobot.straight(93)\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)\nrobot.straight(-93)\n# now take it: the green square is 77 mm to the left and further down\n',
  ok:c=>pt(c,'note_green',20)},
{id:'mic',n:P('Pon el micrófono en su lugar','Put the microphone in place'),p:P('Llévalo a la zona rectangular junto al amplificador. Vale 20 puntos.','Take it to the rectangle next to the amplifier. It is worth 20 points.'),pose:'mic',goal:[MIC_T],c:'pinza_a.run_target(550, 50)\n',ok:c=>pt(c,'mic',20)},
{id:'cable',n:P('Conecta una bocina','Connect a speaker'),p:P('Lleva un cable a la zona roja junto a la bocina. Debe quedar a lo largo de la zona y completo dentro de ella. Vale 15 puntos.','Take a cable to the red area next to the speaker. It must lie along the area, fully inside it. It is worth 15 points.'),pose:'cable1',goal:CABLE_T,c:'pinza_a.run_target(550, 6)\n',ok:c=>{const a=Math.max(pts(c,'cable1'),pts(c,'cable2'));return[a==15,P(`Obtuviste ${a} de 15 puntos con los cables.`,`You have ${a} of 15 points with the cables.`)]}},
{id:'inst',n:P('Guarda un instrumento','Store an instrument'),p:P('Empuja las congas, la guitarra o el teclado hasta que queden completos dentro del escenario de abajo. Cada uno vale 15 puntos.','Push the congas, the guitar or the keyboard until they are fully inside the stage at the bottom. Each is worth 15 points.'),pose:'inst',goal:[BACKSTAGE],c:'pinza_a.run_target(550, 0)\nrobot.settings(200, 250)  # despacio, para que no se caigan\nrobot.straight(300)',e:'pinza_a.run_target(550, 0)\nrobot.settings(200, 250)  # slowly, so they do not fall over\nrobot.straight(300)',
  ok:c=>{const a=c.sc?.inst||0;return[a>=15,P(`Obtuviste ${a} puntos con los instrumentos. La meta es 15.`,`You have ${a} points with the instruments. The goal is 15.`)]}}];

// ---- textos ----
export const nombres={es:{note_red:'Nota roja',note_blue:'Nota azul',note_green:'Nota verde',note_yellow:'Nota amarilla',note_white:'Nota blanca',note_black:'Nota negra',mic:'Micrófono',congas:'Congas',guitar:'Guitarra',keyboard:'Teclado',cable1:'Cable de arriba',cable2:'Cable de abajo',clef:'Clave de sol',speaker1:'Bocina de arriba',speaker2:'Bocina de abajo',amp:'Amplificador'},
  en:{note_red:'Red note',note_blue:'Blue note',note_green:'Green note',note_yellow:'Yellow note',note_white:'White note',note_black:'Black note',mic:'Microphone',congas:'Congas',guitar:'Guitar',keyboard:'Keyboard',cable1:'Top cable',cable2:'Bottom cable',clef:'Clef',speaker1:'Top speaker',speaker2:'Bottom speaker',amp:'Amplifier'}};
export const titulos={en:{notes:'Notes on their color',inst:'Instruments on stage',cables:'Cables by the speakers',mic:'Microphone in place',bonus:'Do not move these'},
  es:{notes:'Notas en su color',inst:'Instrumentos en el escenario',cables:'Cables junto a las bocinas',mic:'Micrófono en su lugar',bonus:'No mover estas piezas'}};
export const ver={seed:1,intento:1};
