// WRO RoboMission Junior 2026 (Heritage Heroes). Posiciones medidas sobre el archivo oficial de impresión (2362 x 1143 mm)
// y piezas armadas ladrillo por ladrillo según las instrucciones oficiales.
import { rect,rng,revuelve,full,touch,pisa,mid,dist,juez,adentro } from '../js/geom.js';
export const nombre='Junior',img='./pistas/junior.jpg';
export const ROBOT0={x:486.4,y:572,a:0};
const CO=['red','green','black','blue','yellow'],COLOR=['red','green','blue','black'];
// contorno rosa de las reglas (página 13): lo que cuenta como empedrado
const EMPEDRADO=[[1915,786],[1894,759],[1893,737],[1914,736],[1925,729],[1925,422],[1891,419],[1917,394],[1899,394],[1884,381],[1876,348],[1905,328],[1917,325],[1927,307],[1980,299],[1981,289],[2006,275],[2016,275],[2029,282],[2035,294],[2075,291],[2076,338],[2267,338],[2268,262],[2355,234],[2355,761],[2350,764],[2352,781],[2335,789],[2326,789],[2317,801],[2302,806],[2283,801],[2270,803],[2266,780],[2076,780],[2075,815],[2050,817],[2041,828],[2029,833],[2008,828],[1990,829],[1975,812],[1970,796],[1952,798],[1930,787]];
const AREA={red:rect(1273.7,1053,789.6,180,0),green:rect(1273.7,90,699.6,180,0),black:rect(2172,832,190,99.6,0),blue:rect(2172,288.2,190,99.6,0)};
const TORRE=[rect(1632,739.1,79.2,79.2,0),rect(1632,403.7,79.2,79.2,0)],AMAR=[rect(1803.7,911.2,63.5,63.5,0),rect(1803.8,232,63.5,63.5,0)];
const MUSEO={red:1009.8,green:1141.8,black:1273.7,blue:1405.6,yellow:1537.6},LUGAR=Object.fromEntries(CO.map(c=>[c,rect(MUSEO[c],1072.2,47.5,47.5,0)])),NEGROS=[1075.8,1207.7,1339.7,1471.6];
const GRIS={barrier_red:rect(2309.9,573.4,63.5,270.8,0),barrier_white:rect(2104.5,1085.5,270.4,63.5,0),parrot:rect(1949.1,239.9,63.5,79.2,0)},FIJAS=Object.keys(GRIS);
const TIERRA=Array.from({length:10},(_,i)=>'dirt'+(i+1)),una=L=>L.map(i=>[i,i,[i]]);
export const NP=27;
export const G=[{k:'visitors',n:10,max:40,fotos:una(COLOR.map(c=>'visitor_'+c))},{k:'towers',n:15,max:30,fotos:una(['tower1','tower2'])},{k:'tops',n:25,max:50,fotos:una(['top1','top2'])},
  {k:'artefacts',n:15,max:60,fotos:una(CO.map(c=>'artefact_'+c))},{k:'dirt',n:2,max:20,fotos:[['dirt','dirt',TIERRA]]},{k:'bonus',n:10,max:30,fotos:una(FIJAS)}];

// seed: un número para sortear, o [los 4 colores de los artefactos, de izquierda a derecha, y un número para la tierra]
const abre=seed=>{if(Array.isArray(seed))return[seed.slice(0,4),seed[4]];return[revuelve(CO,rng(seed)).slice(0,4),seed]};
export function makeObjects(seed){
  const[C,n]=abre(seed),r=rng(n*31+5),o=[];
  [['red',313.3],['green',428.7],['blue',544.1],['black',659.4]].forEach(([c,x])=>o.push({id:'visitor_'+c,kind:'visitor',color:c,x,y:76.8,w:64,h:32}));
  [934.3,786.6].forEach((y,i)=>o.push({id:'tower'+(i+1),kind:'tower',color:'red',x:84.4,y,w:64,h:64,fw:48,fh:48}));
  [231,377.3].forEach((x,i)=>o.push({id:'top'+(i+1),kind:'top',color:'yellow',x,y:1080.9,w:64,h:64,fw:48,fh:48}));
  AMAR.forEach((z,i)=>{const[x,y]=mid(z);o.push({id:'base'+(i+1),kind:'base',color:'yellow',x,y,w:64,h:64,fw:48,fh:48})});
  C.forEach((c,i)=>o.push({id:'artefact_'+c,kind:'artefact',color:c,x:NEGROS[i],y:66,w:64,h:48,fw:32,fh:32}));
  // la tierra cae en cualquier lugar del empedrado, sin encimarse
  const T=[];while(T.length<10){const x=1945+r()*310,y=355+r()*410;if(T.every(q=>Math.hypot(q[0]-x,q[1]-y)>42))T.push([x,y,r()*180])}
  T.forEach(([x,y,a],i)=>o.push({id:'dirt'+(i+1),kind:'dirt',chica:1,color:'black',x,y,w:32,h:16,a}));
  o.push({id:'barrier_red',kind:'fixed',color:'red',x:2309.9,y:571.4,w:256,h:48,fw:224,fh:48,a:-90});
  o.push({id:'barrier_white',kind:'fixed',color:'white',x:2104.5,y:1085.5,w:256,h:48,fw:224,fh:48});
  o.push({id:'parrot',kind:'fixed',color:'yellow',x:1949,y:240,w:64,h:80,fw:32,fh:48});
  o.forEach(q=>{q.a=(q.a||0)*Math.PI/180;q.up=q.recto=true});
  return o;
}
// la torre amarilla de arriba, puesta en su base, queda a 60.8 mm del piso
const puesta=q=>q.recto&&q.z>55&&q.z<66;
export const arriba=q=>q.kind=='top'&&puesta(q);
// por dónde sale más rápido una pieza de tierra del empedrado: hacia una de las zonas de visitantes o cruzando la línea azul
const salida=o=>{const s=18,L=[[1925-s,o.y],[o.x,780+s],[o.x,338-s]].filter(([x,y])=>y==o.y||x>2076&&x<2266);return L.sort((a,b)=>dist(o,a)-dist(o,b))[0]};
export function reasons(objs,start){
  const{out,g,add,bonus,pareja,moved}=juez(objs,start);
  for(const c of COLOR){const o=g('visitor_'+c),A=AREA[c];add('visitors',o,touch(o,A)?(full(o,A)&&o.up?10:5):0,10,mid(A),null,c=='red'||c=='green'?adentro(o,A):null)}
  const T=pareja(g('tower1'),g('tower2'),...TORRE);TORRE.forEach((A,i)=>{const o=T[i];add('towers',o,o.up&&touch(o,A)?(full(o,A)?15:10):0,15,mid(A))});
  const B=pareja(g('top1'),g('top2'),...AMAR);AMAR.forEach((A,i)=>{const o=B[i],b=g('base'+(i+1)),en=!o.held&&puesta(o)&&dist(o,[b.x,b.y])<16&&b.up,p=en&&touch(b,A)?(full(b,A)?25:15):0;
    add('tops',o,p,25,mid(A),p==25?'ok':p?'base':!o.held&&o.recto&&dist(o,mid(A))<90&&moved(o)>45?'encima':null)});
  for(const c of CO){const o=g('artefact_'+c);if(!o)continue;const A=LUGAR[c],p=touch(o,A)?(full(o,A)&&o.up?15:5):0,otro=!p&&!o.held&&CO.find(d=>d!=c&&touch(o,LUGAR[d]));add('artefacts',o,p,15,mid(A),otro?'wrong':null)}
  for(const i of TIERRA){const o=g(i),p=!o.held&&!pisa(o,EMPEDRADO)?2:0,t=salida(o)||[o.x,o.y];add('dirt',o,p,2,t,p?'ok':o.held?'held':moved(o)<4?'untouched':'empedrado')}
  for(const i of FIJAS){const o=g(i);bonus(i,10,o.up&&full({...o,fw:(o.fw||o.w)-2},GRIS[i]))}
  return out}

// ---- sorteo ----
export const muestra=seed=>abre(seed)[0];
export const lugares=seed=>muestra(seed).map(v=>({v,op:[...CO].sort()}));
export const cambia=(seed,i,v)=>{const[c,n]=abre(seed),L=[...c],o=L.indexOf(v);if(o>=0)L[o]=L[i];L[i]=v;return[...L,n]};
export const sorteos=n=>Array.from({length:n},()=>{const s=1+Math.floor(Math.random()*99999);return[...revuelve(CO,rng(s)).slice(0,4),s]});

// ---- dibujo en la pista ----
export const ZONA={...Object.fromEntries(COLOR.map(c=>['visitor_'+c,AREA[c]])),tower1:TORRE[0],tower2:TORRE[1],top1:AMAR[0],top2:AMAR[1],...Object.fromEntries(CO.map(c=>['artefact_'+c,LUGAR[c]]))};
// la tierra no va a un lugar: solo tiene que salir
export const meta=o=>o.kind=='dirt'?EMPEDRADO:ZONA[o.id]||null;
export const rotulos=(L,t,nom)=>[...L.flatMap((o,i)=>['dirt','artefact'].includes(o.kind)?[]:[[nom(o.id),o.kind=='fixed'?'fix':'',i],...(['visitor','tower'].includes(o.kind)?[[nom(o.id),'to',mid(ZONA[o.id])]]:[])]),
  [t.task[3][0],'',[1273,66,40]],[t.task[3][0],'to',[1273,1072]],[t.task[4][0],'',[2095,560,10]]];

// ---- lugares para empezar y retos ----
export const LUGARES={visitante:[313,300,270],torre:[330,786.6,180],artefacto:[1207.7,290,270],tierra:[1767,577,0],museo:[1273.7,850,90]};
export const BASE={vuelta:[1000,572,0],cuadro:[900,420,0],linea:{pose:[610,570,0],largo:700,tol:12,via:[[660,582],[808,582],[852,584],[898,587],[929,591],[957,596],[1008,610],[1038,615],[1072,620],[1132,626],[1149,631],[1161,637],[1172,644],[1189,659],[1220,693],[1241,723],[1250,740],[1255,754],[1261,775],[1264,800],[1264,980]]},meta:60};
const T270='pinza_a.run_target(550, 50)\n';
export const retos=({P,pt,pts,at,mm})=>[
{id:'color',n:P('Lee el color de un artefacto','Read the color of an artefact'),p:P('El sensor de lado está frente al segundo artefacto. Muestra su color con print, sin moverlo.','The side sensor is facing the second artefact. Show its color with print, without moving it.'),pose:[1159.7,176,0],c:'color = lado.color()\n# escribe aquí print(color)',e:'color = lado.color()\n# write print(color) here',sorteo:['red','green','yellow','blue',1],
  ok:c=>{const s=c.logs.some(l=>/Color\.GREEN/.test(l)),o=at(c.b,'artefact_green'),q=at(c.a,'artefact_green'),still=Math.hypot(o[0]-q[0],o[1]-q[1])<5;return[s&&still,s&&still?P('Leyó el color sin mover el artefacto.','It read the color without moving the artefact.'):s?P('Leyó bien el color, pero movió el artefacto.','It read the color but moved the artefact.'):P('El programa aún no muestra el color correcto.','The program does not show the right color yet.')]}},
{id:'agarra',n:P('Agarra al visitante rojo','Grab the red visitor'),p:P('Acércate, cierra la pinza y muévelo al menos 100 mm.','Move closer, close the claw and move it at least 100 mm.'),pose:'visitante',c:'pinza_a.run_target(550, 50)  # abre un poco\nrobot.straight(60)           # cambia este número\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # cierra\nrobot.straight(-150)',e:'pinza_a.run_target(550, 50)  # open a little\nrobot.straight(60)           # change this number\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # close\nrobot.straight(-150)',
  ok:c=>{const d=at(c.b,'visitor_red')[1]-at(c.a,'visitor_red')[1];return[d>=100,P(`El visitante se movió ${mm(Math.max(0,d))} mm. La meta es 100.`,`The visitor moved ${mm(Math.max(0,d))} mm. The goal is 100.`)]}},
{id:'museo',n:P('Lleva al visitante rojo al museo','Take the red visitor to the museum'),p:P('El museo es la zona de líneas rojas de arriba. Déjalo completo adentro y de pie. Vale 10 puntos.','The museum is the area with red lines at the top. Leave it fully inside and standing. It is worth 10 points.'),pose:'visitante',goal:[AREA.red],c:T270,ok:c=>pt(c,'visitor_red',10)},
{id:'torre',n:P('Reconstruye una torre roja','Rebuild a red tower'),p:P('Lleva la torre a uno de los cuadros rojos con orilla naranja, sin que se caiga. Vale 15 puntos.','Take the tower to one of the red squares with an orange border, without tipping it over. It is worth 15 points.'),pose:'torre',goal:TORRE,c:T270,ok:c=>{const a=Math.max(pts(c,'tower1'),pts(c,'tower2'));return[a==15,P(`Obtuviste ${a} de 15 puntos con las torres rojas.`,`You have ${a} of 15 points with the red towers.`)]}},
{id:'tierra',n:P('Limpia el empedrado','Clear the cobblestones'),p:P('Saca al menos 2 piezas de tierra del empedrado. Entra, da la vuelta y empújalas hacia afuera. Cada una vale 2 puntos.','Get at least 2 dirt pieces off the cobblestones. Drive in, turn around and push them out. Each is worth 2 points.'),pose:'tierra',goal:[EMPEDRADO],c:'pinza_a.run_target(550, 0)\nrobot.straight(300)',ok:c=>{const a=c.sc?.dirt||0;return[a>=4,P(`Piezas fuera del empedrado: ${a/2}. La meta es 2.`,`Pieces off the cobblestones: ${a/2}. The goal is 2.`)]}}];

// ---- piezas: [color, a, b, h, largo en a, largo en b, tipo]. Igual que en piezas.js ----
const four=(c,a,b,h,t)=>t?[[c,a,b,h,4,2],[c,a,b+2,h,4,2]]:[[c,a,b,h,2,4],[c,a+2,b,h,2,4]],filas=(c,a,b,h,l,t)=>[0,1,2,3].map(i=>[c,a,b+i,h,l,1,t]);
const visitante=c=>({p:[['white',0,0,0,8,4,'p'],...(c=='red'||c=='blue'?filas(c,1,0,1,6):[[c,1,0,1,2,4],[c,3,0,1,2,4],[c,5,0,1,2,4]]),...four(c,2,0,4,1),[c,3,0,7,2,4],...filas(c,1,0,10,6,c=='black'?'x':'b'),[c,3,0,13,2,4],...four(c,2,0,16),...four(c,2,0,19,1)],c:[4,2]});
const aro=(c,h,m)=>m?[[c,0,0,h,4,2],[c,4,0,h,2,4],[c,2,4,h,4,2],[c,0,2,h,2,4]]:[[c,0,0,h,2,4],[c,2,0,h,4,2],[c,4,2,h,2,4],[c,0,4,h,4,2]];
const artefacto=c=>({p:[...four(c,1,1,0),...aro(c,3),...aro(c,6,1),[c,0,0,9,6,1,c=='black'?'x':'b'],[c,0,5,9,6,1,c=='black'?'x':'b'],[c,-1,1,9,2,4],[c,5,1,9,2,4]],c:[3,3]});
const muro=(c,h,v)=>[[c,0,0,h,6,1],[c,0,5,h,6,1],...(v?[[c,0,1,h,1,1],[c,0,4,h,1,1],['black',1,2,h,1,2],[c,5,1,h,1,1],[c,5,4,h,1,1],['black',4,2,h,1,2]]:[[c,0,1,h,1,4],[c,5,1,h,1,4]])];
const piso=(c,h)=>[0,3,6,9,12].flatMap(d=>muro(c,h+d,d==6||d==9)),orla=h=>[['white',-1,-1,h,8,2],['white',-1,5,h,8,2],['white',-1,1,h,2,4],['white',5,1,h,2,4]],almena=h=>[['white',0,-1,h,6,1],['white',0,6,h,6,1],['white',-1,0,h,1,6],['white',6,0,h,1,6]];
const barrera=(c,F)=>({p:[...[-2,24].flatMap(a=>[['black',a,0,0,2,4],['black',a,4,0,2,2],['black',a,0,3,2,4,'t']]),...[0,6,12,18].map(a=>['black',a,4,0,6,1]),...F.flatMap(([h,a,b])=>{const o=[];for(let i=a;i<b;i+=Math.min(8,b-i))o.push([c,i,4,h,Math.min(8,b-i),1,c=='red'?'x':'b']);return o})],c:[12,3]});
export const piezas={...Object.fromEntries(COLOR.map(c=>['visitor_'+c,visitante(c)])),...Object.fromEntries(CO.map(c=>['artefact_'+c,artefacto(c)])),
  tower:{p:[...piso('red',0),...orla(15),...piso('red',18),...orla(33),...almena(36)],c:[3,3]},
  base:{p:[...piso('yellow',0),...[-1,1,3,5].map(b=>['white',-1,b,15,8,2]),['black',0,0,18,6,2,'t'],['black',0,4,18,6,2,'t'],['black',0,2,18,2,2,'t'],['black',4,2,18,2,2,'t']],c:[3,3]},
  top:{p:[...piso('yellow',0),...orla(15),...almena(18)],c:[3,3]},
  dirt:{p:[['black',0,0,0,4,2]],c:[2,1],bot:1},
  barrier_red:barrera('red',[[3,-4,28],[6,-2,26],[9,-4,28],[12,1,21],[15,2,18],[18,7,13],[21,8,10]]),
  barrier_white:barrera('white',[[3,-3,27],[6,0,24],[9,1,25],[12,4,22],[15,6,18],[18,8,14]]),
  parrot:{p:[...[0,3].map(h=>['yellow',0,0,h,4,2]),['yellow',-1,0,6,4,2],['yellow',3,0,6,2,2],['yellow',-2,0,9,4,2],['yellow',2,0,9,4,2],['white',-1,-1,12,2,4],['white',3,-1,12,2,4],
    ['green',-1,0,15,4,2],['green',3,0,15,2,2],['green',-1,2,15,2,2],['green',1,2,15,4,2],['green',-1,0,18,2,4],['green',3,0,18,2,4],['green',1,0,18,2,6],
    ['green',1,4,0,2,2],['green',1,4,3,2,2],...[6,9,12].map(h=>['green',0,4,h,4,2]),['green',0,4,15,1,2],['green',3,4,15,1,2],['green',1,4,15,2,2],['green',0,-1,21,2,6],['green',2,-1,21,2,6],['blue',-2,2,21,2,4],['blue',4,2,21,2,4],['blue',-3,3,18,2,4],['blue',5,3,18,2,4],
    ['green',0,-1,24,4,2],['blue',-1,1,24,6,2],['green',-1,3,24,6,2],['green',0,-1,27,4,2],['blue',-1,1,27,6,1],['green',-1,2,27,6,3],['green',-1,-1,30,2,5],['green',1,-1,30,2,5],['green',3,-1,30,2,5],['green',-1,-1,33,2,4],['green',3,-1,33,2,4],['green',1,-2,33,2,4],
    ...[36,39].flatMap(h=>[['green',0,-2,h,2,4],['green',2,-2,h,2,4]]),['black',0,-3,42,4,2],['green',0,-1,42,4,2],['red',0,-3,45,4,1,'x'],['green',0,-2,45,4,2],['white',1,-6,39,2,4],['white',1,-5,42,2,2],['white',1,-4,36,2,2]],c:[2,3]}};

// ---- textos ----
const N=(a,b)=>Object.fromEntries(CO.map(c=>[b+c,a(c)])),esC={red:'rojo',green:'verde',black:'negro',blue:'azul',yellow:'amarillo'};
export const nombres={es:{...N(c=>'Visitante '+esC[c],'visitor_'),...N(c=>'Artefacto '+esC[c],'artefact_'),tower1:'Torre roja de arriba',tower2:'Torre roja de abajo',top1:'Torre amarilla izquierda',top2:'Torre amarilla derecha',base1:'Base amarilla de arriba',base2:'Base amarilla de abajo',dirt:'Tierra',barrier_red:'Barrera roja',barrier_white:'Barrera blanca',parrot:'Loro'},
  en:{...N(c=>c[0].toUpperCase()+c.slice(1)+' visitor','visitor_'),...N(c=>c[0].toUpperCase()+c.slice(1)+' artefact','artefact_'),tower1:'Upper red tower',tower2:'Lower red tower',top1:'Left yellow top',top2:'Right yellow top',base1:'Upper yellow base',base2:'Lower yellow base',dirt:'Dirt',barrier_red:'Red barrier',barrier_white:'White barrier',parrot:'Parrot'}};
export const titulos={en:{visitors:'Visitors in their area',towers:'Red towers rebuilt',tops:'Yellow tops on their base',artefacts:'Artefacts in the museum',dirt:'Dirt off the cobblestones',bonus:'Do not move these'},
  es:{visitors:'Visitantes en su zona',towers:'Torres rojas',tops:'Torres amarillas en su base',artefacts:'Artefactos en el museo',dirt:'Tierra fuera del empedrado',bonus:'No mover estas piezas'}};
export const diag={es:{what:{wrong:()=>'Quedó en el lugar de otro color.',base:()=>'Está sobre su base, pero la base ya no quedó completa en su cuadro.',encima:()=>'Quedó junto a la base, no encima.',empedrado:()=>'Se movió, pero sigue tocando el empedrado.'}},
  en:{what:{wrong:()=>'It was left on another color’s spot.',base:()=>'It is on its base, but the base is no longer fully inside its square.',encima:()=>'It ended next to the base, not on top.',empedrado:()=>'It moved, but it is still touching the cobblestones.'}}};
const PUNTOS={es:{h:'Misiones y puntos',p:'Visitantes: 10 puntos cada uno en su zona, 5 si quedan en el borde o caídos. Torres rojas: 15 cada una en un cuadro rojo, 10 en el borde; caídas no valen. Torres amarillas: 25 cada una sobre su base, 15 si la base quedó en el borde. Artefactos: 15 cada uno en su color, 5 en el borde o caídos. Tierra: 2 por cada pieza que ya no toca el empedrado. Bonus: 10 por cada pieza que no debe moverse. Máximo: 230.'},
  en:{h:'Missions and points',p:'Visitors: 10 points each in their area, 5 if they end on the edge or fall over. Red towers: 15 each on a red square, 10 on the edge; none if they fall. Yellow tops: 25 each on their base, 15 if the base ended on the edge. Artefacts: 15 each on their color, 5 on the edge or fallen. Dirt: 2 for each piece no longer touching the cobblestones. Bonus: 10 for each piece that must not move. Maximum: 230.'}};
export const guia={es:[[PUNTOS.es.h,PUNTOS.es.p],null,
  ['Coordenadas de la pista','Se miden en milímetros desde la esquina inferior izquierda: x hacia la derecha, hasta 2362, y y hacia arriba, hasta 1143. El robot sale de x 486, y 572, viendo a la derecha. El botón Nombres muestra cada pieza y su destino, y Medir da distancias.'],
  ['Dónde empieza cada pieza (x, y)','Visitantes, todos en y 77: rojo 313, verde 429, azul 544 y negro 659. Torres rojas: 84, 934 y 84, 787. Torres amarillas: 231, 1081 y 377, 1081. Artefactos, todos en y 66: x 1076, 1208, 1340 y 1472, con los colores al azar. La tierra cambia de lugar en cada sorteo.'],
  ['A dónde va cada pieza (x, y)','Visitantes: rojo al museo (de 879 a 1668 en x, arriba), verde a la excavación (de 924 a 1623 en x, abajo), negro a 2172, 832 y azul a 2172, 288. Torres rojas: 1632, 739 y 1632, 404. Bases amarillas: 1804, 911 y 1804, 232. Artefactos, todos en y 1072: rojo 1010, verde 1142, negro 1274, azul 1406 y amarillo 1538.'],
  ['Medidas del robot PistaLibre Elementary','Las distancias del robot se cuentan desde el centro entre las dos llantas. Un visitante queda sujeto a unos 90 mm de ahí y una torre a unos 100. El sensor de lado está 48 mm adelante y apunta a la derecha. El sensor de piso está 56 mm adelante y 12 mm a la izquierda. Este robot no levanta piezas: las torres amarillas necesitan un elevador.'],
  ['Medidas del robot PistaLibre Junior','Tiene dos garras que suben y bajan. Cada una queda a unos 50 mm del centro del robot, y la pieza sujeta, a unos 118 mm adelante de las llantas. El sensor de lado está 56 mm adelante y apunta a la derecha. No tiene sensor de piso.']],
  en:[[PUNTOS.en.h,PUNTOS.en.p],null,
  ['Mat coordinates','They are in millimeters from the bottom left corner: x to the right, up to 2362, and y upwards, up to 1143. The robot starts at x 486, y 572, facing right. The Names button shows a map of every piece and where it goes, and Measure gives distances.'],
  ['Where each piece starts (x, y)','Visitors, all at y 77: red 313, green 429, blue 544 and black 659. Red towers: 84, 934 and 84, 787. Yellow tops: 231, 1081 and 377, 1081. Artefacts, all at y 66: x 1076, 1208, 1340 and 1472, with the colors drawn at random. The dirt changes place on every draw.'],
  ['Where each piece goes (x, y)','Visitors: red to the museum (879 to 1668 in x, at the top), green to the excavation (924 to 1623 in x, at the bottom), black to 2172, 832 and blue to 2172, 288. Red towers: 1632, 739 and 1632, 404. Yellow bases: 1804, 911 and 1804, 232. Artefacts, all at y 1072: red 1010, green 1142, black 1274, blue 1406 and yellow 1538.'],
  ['Measurements of the PistaLibre Elementary robot','Robot distances count from the center point between the two wheels. A gripped visitor sits about 90 mm from there and a tower about 100. The side sensor is 48 mm ahead and points right. The floor sensor is 56 mm ahead and 12 mm to the left. This robot does not lift pieces: the yellow towers need a lift.'],
  ['Measurements of the PistaLibre Junior robot','It has two claws that go up and down. Each one is about 50 mm from the center line, and a gripped piece sits about 118 mm ahead of the wheels. The side sensor is 56 mm ahead and points right. It has no floor sensor.']]};
export const textos={es:{bonus:'Los 30 puntos de bonus son por no mover las piezas marcadas como fijas.',hi:'Escribe tu código en Pybricks y míralo funcionar en la pista de WRO RoboMission Junior 2026. No necesitas tener el robot.',bnotas:'Colores de los artefactos',slot:n=>`Artefacto ${n}`,cn:{red:'Rojo',green:'Verde',black:'Negro',blue:'Azul',yellow:'Amarillo'},mix:'Cambiar los colores y la tierra en cada intento',steady:'Es un programa confiable. Pruébalo en modo Difícil o con otro sorteo.',
  pl:{salida:'Salida oficial',visitante:'Frente al visitante rojo',torre:'Frente a una torre roja',artefacto:'Frente a un artefacto',tierra:'Frente al empedrado',museo:'Frente al museo',mio:'Elegir en la pista'},
  task:[['Visitantes','Lleva a cada visitante a su zona: rojo al museo, verde a la excavación, negro y azul junto al empedrado. 10 puntos cada uno.','visitor_red'],['Torres rojas','Pon las dos torres en los cuadros rojos con orilla naranja, sin que se caigan. 15 puntos cada una.','tower1'],['Torres amarillas','Coloca cada parte de arriba sobre su base. 25 puntos cada una. Se necesita un elevador: elige el robot PistaLibre Junior.','top1'],['Artefactos','Lee su color y llévalos a su lugar en el museo. 15 puntos cada uno.','artefact'],['Tierra','Saca las 10 piezas negras del empedrado. 2 puntos cada una.','dirt1'],['Bonus','No muevas las dos barreras ni el loro. 10 puntos cada uno. Por eso el marcador empieza en 30.','parrot']]},
  en:{bonus:'The 30 bonus points are for not moving the pieces that must stay in place.',hi:'Write your Pybricks code and watch it run on the WRO RoboMission Junior 2026 mat. You do not need the robot.',bnotas:'Artefact colors',slot:n=>`Artefact ${n}`,mix:'Change the colors and the dirt on every attempt',steady:'This program is reliable. Try it in Hard mode or with another draw.',
  pl:{salida:'Official start',visitante:'Facing the red visitor',torre:'Facing a red tower',artefacto:'Facing an artefact',tierra:'Facing the cobblestones',museo:'Facing the museum',mio:'Choose on the mat'},
  task:[['Visitors','Take each visitor to its area: red to the museum, green to the excavation, black and blue next to the cobblestones. 10 points each.','visitor_red'],['Red towers','Put both towers on the red squares with an orange border, without tipping them over. 15 points each.','tower1'],['Yellow towers','Place each top on its base. 25 points each. It takes a lift: choose the PistaLibre Junior robot.','top1'],['Artefacts','Read their color and take them to their spot in the museum. 15 points each.','artefact'],['Dirt','Clear the 10 black pieces off the cobblestones. 2 points each.','dirt1'],['Bonus','Do not move the two barriers or the parrot. 10 points each. That is why the score starts at 30.','parrot']]}};
export const competir={es:{r:['Cada ronda dura 2 minutos y empieza en la salida oficial.','Los colores de los artefactos y la tierra se sortean en cada ronda.','El programa queda fijo hasta terminar la competencia.'],orden:'Artefactos en esta ronda, de izquierda a derecha',rh:['Ronda','Artefactos','Puntos','Tiempo','Qué falló',''],csvh:['ronda','artefactos','puntos','segundos']},
  en:{r:['Each round lasts 2 minutes and begins at the official start.','The artefact colors and the dirt are drawn at random every round.','The program is locked until the competition ends.'],orden:'Artefacts in this round, left to right',rh:['Round','Artefacts','Points','Time','What failed',''],csvh:['round','artefacts','points','seconds']}};
export const ejemplos=E=>[
 ['junior/1_primeros_pasos.py',E(1,'Primeros pasos','First steps'),E(1,'Avanzar, girar y esperar.','Drive, turn and wait.'),'junior/1_first_steps.py'],
 ['junior/2_sigue_linea.py',E(2,'Seguir una línea','Follow a line'),E(2,'Usar el sensor de piso para seguir el borde de una línea curva.','Use the floor sensor to follow the edge of a curved line.'),'junior/2_follow_a_line.py'],
 ['junior/3_llevar_un_visitante.py',E(3,'Llevar un visitante','Deliver a visitor'),E(3,'Alinear el robot con la pared y usar la pinza.','Square the robot against the wall and use the claw.'),'junior/3_deliver_a_visitor.py'],
 ['junior/4_varias_misiones.py',E(4,'Varias misiones','Several missions'),E(4,'Combinar varias misiones en un solo programa.','Combine several missions in one program.'),'junior/4_several_missions.py'],
 ['junior/5_robot_junior.py',E(2,'Reto completo','Full challenge'),E(2,'Todas las misiones, con dos garras y un elevador.','Every mission, with two claws and a lift.'),'junior/5_junior_robot.py','junior']];
export const ver={seed:64,intento:7,puntos:161};
export const verRobot={cuerpo:'junior',seed:14,intento:3,puntos:223};
