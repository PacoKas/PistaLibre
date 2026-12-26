// WRO RoboMission Senior 2026 (Mosaic Masters). Posiciones medidas sobre el archivo oficial de impresión (2362 x 1143 mm)
// y piezas armadas ladrillo por ladrillo según las instrucciones oficiales.
import { rect,rng,revuelve,full,touch,mid,dist,juez,adentro } from '../js/geom.js';
export const nombre='Senior',img='./pistas/senior.jpg';
export const ROBOT0={x:186.4,y:186.6,a:0};
const CO=['white','green','blue','yellow'],PINTA={white:'#f2f1ec',green:'#1f7a3d',blue:'#1b55b0',yellow:'#ffd92e'};
const SALIDA=rect(186.4,186.6,250,249.6,0),SPONSOR=rect(600,85.1,220,169.6,0),PARKING=rect(1687.5,473.2,185,296.5,0);
const CEMENTO={blue:rect(972.9,696.4,99.6,465.4,0),green:rect(1389.1,696.4,99.6,465.4,0),yellow:rect(1181,513.6,315.8,99.6,0),white:rect(1181,879.3,315.8,99.6,0)},BODEGA={yellow:946.6,green:696.6,blue:446.6,white:196.6};
const FILAS={white:[968,904.1],green:[808.5,744.7],blue:[649.1,585.3],yellow:[489.5,425.7]};
const LUGAR=[746.6,696.6,646.6].flatMap(y=>[1106,1156,1206,1256].map(x=>[x,y])),MARCO=rect(1181,696.6,216,166,0);
const BARRERAS=[['barrier_tl','red',909.1,943.2,0],['barrier_tr','black',1452.9,943.2,-90],['barrier_br','red',1452.9,449.7,180],['barrier_bl','black',909.1,449.7,90]];
const doce=Array.from({length:12},(_,i)=>i+1),diez=c=>doce.slice(0,10).map(i=>`cement_${c}${i}`),una=L=>L.map(i=>[i,i,[i]]);
const GRIS=Object.fromEntries(BARRERAS.map(([i,,x,y])=>[i,rect(x,y,143,143,0)]));
export const NP=75;
export const G=[{k:'tools',n:15,max:45,fotos:una(['trowel','bowl','mason'])},{k:'mosaic',n:10,max:120,fotos:[['spot','tile_blue',doce.map(i=>'spot'+i)]]},
  {k:'cement',n:1,max:40,fotos:CO.map(c=>['cement_'+c,'cement_'+c,diez(c)])},{k:'bonus',n:7,max:28,fotos:BARRERAS.map(([i,c])=>[i,'barrier_'+c,[i]])}];

// seed: un número para sortear, o [los 12 colores del mosaico, por filas desde arriba a la izquierda, y un número para el cemento]
const abre=seed=>Array.isArray(seed)?[seed.slice(0,12),seed[12]]:[revuelve(CO.flatMap(c=>Array(6).fill(c)),rng(seed)).slice(0,12),seed];
export function makeObjects(seed){
  const n=abre(seed)[1],r=rng(n*37+11),o=[];
  o.push({id:'trowel',kind:'tool',color:'white',x:893.3,y:82,w:128,h:64});
  o.push({id:'bowl',kind:'tool',color:'white',x:1181,y:81.8,w:80,h:80,fw:32,fh:32});
  o.push({id:'mason',kind:'tool',color:'white',x:1488.6,y:82,w:88,h:80,pies:[[28.8,0,28.8,80],[0,0,28.8,64],[-28.8,0,28.8,48]]});
  for(const[id,c,x,y,a]of BARRERAS)o.push({id,kind:'fixed',m:'barrier_'+c,color:c,x,y,w:128,h:128,a,pies:[[0,56,128,16],[-56,0,16,128],[-48,48,32,32]]});
  for(const[id,c,x,y,a]of BARRERAS){const t=a*Math.PI/180,C=Math.cos(t),D=Math.sin(t);o.push({id:'ball_'+id.slice(8),kind:'ball',con:id,m:c=='red'?'ball_blue':'ball_red',color:c=='red'?'blue':'red',x:x-48*C-48*D,y:y-48*D+48*C,z0:101.6,r:26,w:52,h:52,chica:1,oculta:1})}
  for(const c of CO)FILAS[c].forEach((y,j)=>[122.7,186.5,250.4].forEach((x,i)=>o.push({id:`tile_${c}${j*3+i+1}`,kind:'tile',color:c,x,y,w:32,h:32,sale:1})));
  // el cemento cae en cualquier lugar de su bodega, sin encimarse
  for(const c of CO){const T=[];while(T.length<10){const a=r()*180,k=Math.abs(Math.cos(a*Math.PI/180))*24+5,x=2237+(r()*2-1)*(74-k),s=Math.abs(Math.sin(a*Math.PI/180))*24+5,y=BODEGA[c]+(r()*2-1)*(108-s);
      if(T.every(q=>libres(q,[x,y,a])))T.push([x,y,a])}
    T.forEach(([x,y,a],i)=>o.push({id:`cement_${c}${i+1}`,kind:'cement',chica:1,color:c,x,y,w:48,h:8,a,sale:i?1:0}))}
  o[0].mosaico=abre(seed)[0];o.forEach(q=>{q.a=(q.a||0)*Math.PI/180;q.up=q.recto=true});
  return o;
}
const libres=(p,q)=>{const F=[p,q].map(([x,y,a])=>rect(x,y,51,12,a));return F.some((f,k)=>f.some((v,i)=>{const w=f[(i+1)%4],nx=w[1]-v[1],ny=v[0]-w[0],pr=g=>g.map(t=>t[0]*nx+t[1]*ny),A=pr(f),B=pr(F[1-k]);return Math.max(...A)<=Math.min(...B)||Math.max(...B)<=Math.min(...A)}))};
export function reasons(objs,start){
  const{out,g,add,moved}=juez(objs,start),C=abre0(start);
  for(const[id,A]of[['trowel',SPONSOR],['bowl',PARKING],['mason',SALIDA]]){const o=g(id);add('tools',o,full(o,A)?15:touch(o,A)?5:0,15,mid(A),null,adentro(o,A))}
  // mosaico: en cada lugar cuenta la pieza que está adentro del hueco
  const L=objs.filter(o=>o.kind=='tile'),en=LUGAR.map(p=>L.filter(o=>!o.held&&o.z<5&&dist(o,p)<20).sort((a,b)=>dist(a,p)-dist(b,p))[0]),usa=new Set(en.filter(Boolean));
  LUGAR.forEach((p,i)=>{const o=en[i],c=C[i],mas={id:'spot'+(i+1)};if(o){const plano=o.recto&&o.z<2;add('mosaic',o,o.color==c&&plano?10:5,10,p,o.color!=c?'wrong':plano?'ok':'chueca',{...mas,pieza:o.id});return}
    const de=L.filter(o=>o.color==c),q=de.filter(o=>!usa.has(o)).sort((a,b)=>moved(b)-moved(a)||dist(a,p)-dist(b,p))[0]||de.sort((a,b)=>dist(a,p)-dist(b,p))[0];usa.add(q);add('mosaic',q,0,10,p,!q.held&&dist(q,p)<20?'orilla':null,{...mas,pieza:q.id})});
  for(const c of CO)for(const id of diez(c)){const o=g(id),A=CEMENTO[c];add('cement',o,full(o,A)?1:0,1,mid(A),!full(o,A)&&!o.held&&moved(o)>=4?'off':null,adentro(o,A))}
  for(const[id]of BARRERAS){const o=g(id),b=g('ball_'+id.slice(8)),cae=b.z<80||dist(b,[o.x+(-48*Math.cos(o.a)-48*Math.sin(o.a)),o.y+(-48*Math.sin(o.a)+48*Math.cos(o.a))])>14,ok=!cae&&!o.held&&o.recto&&o.z<6&&full(o,GRIS[id]);
    out.push({k:'bonus',id,pts:ok?7:0,max:7,why:ok?'ok':o.held?'held':!o.up?'fell':cae?'bola':'moved',foot:rect(o.x,o.y,128,128,o.a*180/Math.PI),mm:Math.round(moved(o)),at:(cae?b.mv:o.mv)||null})}
  return out}
// los colores del mosaico van con las piezas: makeObjects los deja apuntados en la primera
const abre0=start=>start[0].mosaico;

// ---- marco impreso en 3D, pegado a la pista: [x, y, ancho, alto, altura] ----
export const fijos=[...[-100.5,-50,0,50,100.5].map(d=>[1181+d,696.6,Math.abs(d)>99?15:14,166,6]),...[-75.5,-25,25,75.5].map(d=>[1181,696.6+d,216,Math.abs(d)>70?15:14,6])];
// ---- la hoja que va debajo del marco: [x, y, ancho, alto, color] ----
export const hoja=seed=>[[1181,696.6,200,150,'#f7f6f2'],...abre(seed)[0].map((c,i)=>[...LUGAR[i],44,44,PINTA[c]])];

// ---- sorteo ----
export const muestra=seed=>abre(seed)[0];
export const lugares=seed=>muestra(seed).map(v=>({v,op:[...CO].sort()}));
// hay 6 piezas de cada color: si se piden más, otro lugar toma el color que quedó libre
export const cambia=(seed,i,v)=>{const[c,n]=abre(seed),L=[...c],antes=L[i];L[i]=v;if(L.filter(q=>q==v).length>6)L[L.findIndex((q,j)=>j!=i&&q==v)]=antes;return[...L,n]};
export const sorteos=n=>Array.from({length:n},()=>{const s=1+Math.floor(Math.random()*99999);return[...abre(s)[0],s]});

// ---- dibujo en la pista ----
export const ZONA={trowel:SPONSOR,bowl:PARKING,mason:SALIDA,...Object.fromEntries(LUGAR.map((p,i)=>['spot'+(i+1),rect(...p,36,36,0)])),...Object.fromEntries(CO.flatMap(c=>diez(c).map(i=>[i,CEMENTO[c]])))};
export const meta=o=>o.kind=='tile'?MARCO:ZONA[o.id]||null;
export const tipo='tile';                    // los lugares del mosaico se muestran con las piezas del mosaico
export const rotulos=(L,t,nom)=>[...L.flatMap((o,i)=>o.kind=='tool'?[[nom(o.id),'',i],[nom(o.id),'to',mid(ZONA[o.id])]]:o.kind=='fixed'?[[nom(o.id),'fix',i]]:[]),
  [t.task[1][0],'',[186,700,30]],[t.task[1][0],'to',[1181,696.6]],...CO.map(c=>[nom('cement_'+c),'',[2237,BODEGA[c],10]]),...CO.map(c=>[nom('cement_'+c),'to',mid(CEMENTO[c])])];

// ---- lugares para empezar y retos ----
export const LUGARES={llana:[893.3,300,270],tazon:[1181,300,270],cuchara:[1488.6,300,270],mosaico:[430,776,180],cemento:[2010,696.6,0]};
export const BASE={vuelta:[700,272,0],recto:[400,272,0],cuadro:[450,700,0],linea:{pose:[370,271,0],y:271},meta:50};
const T270='pinza_a.run_target(550, 0)\n';
const suma=(c,k)=>c.sc?.[k]||0;
export const retos=({P,pt,pts,at,mm})=>[
{id:'color',n:P('Lee el color de una pieza','Read the color of a tile'),p:P('El sensor de lado está frente a una pieza verde del mosaico. Muestra su color con print, sin moverla.','The side sensor is facing a green mosaic tile. Show its color with print, without moving it.'),pose:[350,792.7,-90],c:'pinza_a.run_target(550, 50)  # para que la pinza no tape el sensor\ncolor = lado.color()\n# escribe aquí print(color)',e:'pinza_a.run_target(550, 50)  # so the claw does not block the sensor\ncolor = lado.color()\n# write print(color) here',lado:1,
  ok:c=>{const s=c.logs.some(l=>/Color\.GREEN/.test(l)),o=at(c.b,'tile_green6'),q=at(c.a,'tile_green6'),still=Math.hypot(o[0]-q[0],o[1]-q[1])<5;return[s&&still,s&&still?P('Leyó el color sin mover la pieza.','It read the color without moving the tile.'):s?P('Leyó bien el color, pero movió la pieza.','It read the color but moved the tile.'):P('El programa aún no muestra el color correcto.','The program does not show the right color yet.')]}},
{id:'agarra',n:P('Agarra el tazón de cemento','Grab the cement bowl'),p:P('Acércate, cierra la pinza y muévelo al menos 100 mm.','Move closer, close the claw and move it at least 100 mm.'),pose:'tazon',c:'pinza_a.run_target(550, 0)   # abre\nrobot.straight(60)           # cambia este número\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # cierra\nrobot.straight(-150)',e:'pinza_a.run_target(550, 0)   # open\nrobot.straight(60)           # change this number\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)  # close\nrobot.straight(-150)',
  ok:c=>{const d=at(c.b,'bowl')[1]-at(c.a,'bowl')[1];return[d>=100,P(`El tazón se movió ${mm(Math.max(0,d))} mm. La meta es 100.`,`The bowl moved ${mm(Math.max(0,d))} mm. The goal is 100.`)]}},
{id:'llana',n:P('Lleva la llana a los patrocinadores','Take the rectangular trowel to the sponsors'),p:P('La zona blanca de los patrocinadores está junto a la salida. Déjala completa adentro. Vale 15 puntos.','The white sponsor area is next to the start. Leave it fully inside. It is worth 15 points.'),pose:'llana',goal:[SPONSOR],c:T270,ok:c=>pt(c,'trowel',15)},
{id:'tazon',n:P('Lleva el tazón al estacionamiento','Take the bowl to the parking space'),p:P('El estacionamiento es la zona café con palmeras. Vale 15 puntos.','The parking space is the brown area with palm trees. It is worth 15 points.'),pose:'tazon',goal:[PARKING],c:T270,ok:c=>pt(c,'bowl',15)},
{id:'cemento',n:P('Entrega cemento verde','Deliver green cement'),p:P('Lleva al menos 3 piezas verdes a la franja verde del centro. Cada una vale 1 punto.','Take at least 3 green pieces to the green strip in the middle. Each is worth 1 point.'),pose:'cemento',goal:[CEMENTO.green],c:T270,ok:c=>{const a=suma(c,'cement');return[a>=3,P(`Piezas en su lugar: ${a}. La meta es 3.`,`Pieces in place: ${a}. The goal is 3.`)]}}];

// ---- piezas: [color, a, b, h, largo en a, largo en b, tipo]. Igual que en piezas.js ----
const four=(c,a,b,h,t)=>t?[[c,a,b,h,4,2],[c,a,b+2,h,4,2]]:[[c,a,b,h,2,4],[c,a+2,b,h,2,4]];
const barrera=(c,x,z)=>({p:[...[0,3,6].flatMap((h,i)=>[...four(c,0,0,h,i%2),...(i%2?[[c,4,0,h,4,2],[c,8,0,h,4,2],[c,12,0,h,4,2],[c,0,4,h,2,4],[c,0,8,h,2,4],[c,0,12,h,2,4]].map(q=>[...q]):[0,1].flatMap(d=>[[c,4,d,h,6,1,x],[c,10,d,h,6,1,x],[c,d,4,h,1,6,x],[c,d,10,h,1,6,x]]))]),
  ...[9,12,15,18].flatMap((h,i)=>four(c,0,0,h,i%2)),[z,1,0,21,2,1],[z,1,3,21,2,1],[z,0,1,21,1,2],[z,3,1,21,1,2]],c:[8,8]});
const bola=c=>({p:[],x:(g,THREE)=>g.add(c,new THREE.SphereGeometry(26,40,28)),c:[0,0]});
export const piezas={...Object.fromEntries(CO.flatMap(c=>[['tile_'+c,{p:[...four(c,0,0,0),...four(c,0,0,3,1),...four(c,0,0,6)],c:[2,2]}],['cement_'+c,{p:[[c,0,0,0,6,1]],c:[3,.5],bot:1}]])),
  barrier_red:barrera('red','b','white'),barrier_black:barrera('black','x','yellow'),ball_blue:bola('blue'),ball_red:bola('red'),
  trowel:{p:[['white',0,0,0,8,4,'p'],['white',0,4,0,8,4,'p'],['white',8,0,0,8,4,'p'],['white',8,4,0,8,4,'p'],['red',3,3,1,6,1],['red',3,4,1,6,1],['red',9,3,1,4,2],['red',6,3,4,2,2],['red',6,3,7,1,2,'x'],['red',7,3,7,1,2,'x'],['gray',8,3,9,2,2,'p'],['gray',10,3,9,2,2,'p'],['red',6,3,10,6,1],['red',6,4,10,6,1]],c:[8,4]},
  bowl:{p:[...four('white',0,0,0),...[-1,0,1,2,3,4].map(b=>['white',-1,b,3,6,1]),['white',-2,-2,6,8,4,'p'],['white',-2,2,6,8,4,'p'],...[0,2].flatMap(a=>[0,2].map(b=>['gray',a,b,7,2,2,'p'])),['white',0,-3,7,4,2],['white',0,5,7,4,2],['white',-3,0,7,2,4],['white',5,0,7,2,4],...[-2,4].flatMap(a=>[-2,4].map(b=>['white',a,b,7,2,2]))],c:[2,2]},
  // se arma de pie y va acostada: h corre hacia la izquierda de la pista y a hacia arriba
  mason:{p:[['white',0,0,0,2,4],['white',0,6,0,2,4],['red',0,4,0,6,1],['red',0,5,0,6,1],...[3,6].flatMap(h=>[['white',0,0,h,2,4],['white',0,4,h,1,6],['white',1,4,h,1,6]]),...[9,12,15].flatMap((h,i)=>i%2?[['white',0,1,h,2,2],['white',0,3,h,1,6],['white',1,3,h,1,6]]:[['white',0,1,h,1,6],['white',1,1,h,1,6],['white',0,7,h,2,2]]),...[18,21].flatMap(h=>[['white',0,2,h,1,6],['white',1,2,h,1,6]]),['white',0,2,24,2,2],['white',0,4,24,2,4],
    ['gray',0,3,-1,2,2,'p'],['gray',0,5,-1,2,2,'p'],...[-3,-6,-9,-12,-15].flatMap((h,i)=>i%2?[['red',4,4,h,1,2,'x'],['red',5,4,h,1,2,'x']]:[['red',4,4,h,2,2]])],e:[[0,1,0],[-1,0,0],[0,0,1]],c:[0,5,13.5]}};

// ---- textos ----
const N=(a,b)=>Object.fromEntries(CO.map(c=>[b+c,a(c)])),esC={white:'blanco',green:'verde',blue:'azul',yellow:'amarillo'},esF={white:'blanca',green:'verde',blue:'azul',yellow:'amarilla'};
export const nombres={es:{trowel:'Llana',bowl:'Tazón de cemento',mason:'Cuchara de albañil',...N(c=>'Pieza '+esF[c]+' de mosaico','tile_'),...N(c=>'Cemento '+esC[c],'cement_'),spot:'Lugar del mosaico',barrier_tl:'Barrera roja de arriba',barrier_br:'Barrera roja de abajo',barrier_tr:'Barrera negra de arriba',barrier_bl:'Barrera negra de abajo',...Object.fromEntries(['tl','tr','br','bl'].map(i=>['ball_'+i,'Pelota']))},
  en:{trowel:'Rectangular trowel',bowl:'Cement bowl',mason:'Masonry trowel',...N(c=>c[0].toUpperCase()+c.slice(1)+' mosaic tile','tile_'),...N(c=>c[0].toUpperCase()+c.slice(1)+' cement','cement_'),spot:'Mosaic spot',barrier_tl:'Upper red barrier',barrier_br:'Lower red barrier',barrier_tr:'Upper black barrier',barrier_bl:'Lower black barrier',...Object.fromEntries(['tl','tr','br','bl'].map(i=>['ball_'+i,'Ball']))}};
export const titulos={en:{tools:'Tools in their place',mosaic:'Mosaic tiles in the frame',cement:'Cement delivered',bonus:'Do not move these'},es:{tools:'Herramientas en su lugar',mosaic:'Piezas en el mosaico',cement:'Cemento entregado',bonus:'No mover estas piezas'}};
export const diag={es:{what:{wrong:()=>'La pieza es de otro color.',chueca:()=>'Toca el piso, pero no quedó plana en su lugar.',orilla:()=>'Quedó sobre el marco y no toca el piso.',bola:()=>'La pelota se cayó.'}},
  en:{what:{wrong:()=>'The tile is another color.',chueca:()=>'It touches the floor but is not lying flat in its spot.',orilla:()=>'It ended on top of the frame and does not touch the floor.',bola:()=>'The ball fell off.'}}};
const PUNTOS={es:{h:'Misiones y puntos',p:'Herramientas: 15 puntos cada una completa en su lugar, 5 si solo toca. Mosaico: 10 por cada pieza plana en un lugar de su color, 5 si es de otro color o no quedó plana. Cemento: 1 por cada pieza completa en la franja de su color. Bonus: 7 por cada barrera que no se mueva y conserve su pelota. Máximo: 233.'},
  en:{h:'Missions and points',p:'Tools: 15 points each when fully in their place, 5 if they only touch it. Mosaic: 10 for each tile lying flat in a spot of its color, 5 if it is another color or not flat. Cement: 1 for each piece fully on the strip of its color. Bonus: 7 for each barrier that does not move and keeps its ball. Maximum: 233.'}};
export const guia={es:[[PUNTOS.es.h,PUNTOS.es.p],null,
  ['Coordenadas de la pista','Se miden en milímetros desde la esquina inferior izquierda: x hacia la derecha, hasta 2362, y y hacia arriba, hasta 1143. El robot sale de x 186, y 187, viendo a la derecha. El botón Nombres muestra cada pieza y su destino, y Medir da distancias.'],
  ['Dónde empieza cada pieza (x, y)','Herramientas, todas en y 82: llana 893, tazón 1181 y cuchara de albañil 1489. Piezas de mosaico, en x 123, 187 y 250: blancas en y 968 y 904, verdes en 809 y 745, azules en 649 y 585, amarillas en 490 y 426. Cemento, alrededor de x 2237: amarillo en y 947, verde en 697, azul en 447 y blanco en 197. El cemento cambia de lugar en cada sorteo.'],
  ['A dónde va cada pieza (x, y)','Llana a los patrocinadores: 600, 85. Tazón al estacionamiento: 1687, 473. Cuchara de albañil a la salida: 186, 187. Mosaico: columnas en x 1106, 1156, 1206 y 1256, filas en y 747, 697 y 647. Cemento: azul 973, 696; verde 1389, 696; amarillo 1181, 514; blanco 1181, 879.'],
  ['Medidas del robot PistaLibre Elementary','Las distancias del robot se cuentan desde el centro entre las dos llantas. Una herramienta queda sujeta a unos 118 mm de ahí. El sensor de lado está 48 mm adelante y apunta a la derecha. El sensor de piso está 56 mm adelante y 12 mm a la izquierda. Este robot no levanta piezas: el mosaico tiene un marco de 6 mm de alto y necesita un elevador.'],
  ['Medidas del robot PistaLibre Senior','Tiene dos brazos que cierran como una caja y suben y bajan. El centro de la caja queda a unos 118 mm adelante de las llantas. Las puntas de los brazos toman dos piezas de mosaico a la vez, a unos 194 mm de las llantas. El sensor de lado está 56 mm adelante y apunta a la derecha. No tiene sensor de piso.']],
  en:[[PUNTOS.en.h,PUNTOS.en.p],null,
  ['Mat coordinates','They are in millimeters from the bottom left corner: x to the right, up to 2362, and y upwards, up to 1143. The robot starts at x 186, y 187, facing right. The Names button shows a map of every piece and where it goes, and Measure gives distances.'],
  ['Where each piece starts (x, y)','Tools, all at y 82: rectangular trowel 893, bowl 1181 and masonry trowel 1489. Mosaic tiles, at x 123, 187 and 250: white at y 968 and 904, green at 809 and 745, blue at 649 and 585, yellow at 490 and 426. Cement, around x 2237: yellow at y 947, green at 697, blue at 447 and white at 197. The cement changes place on every draw.'],
  ['Where each piece goes (x, y)','Rectangular trowel to the sponsors: 600, 85. Bowl to the parking space: 1687, 473. Masonry trowel to the start area: 186, 187. Mosaic: columns at x 1106, 1156, 1206 and 1256, rows at y 747, 697 and 647. Cement: blue 973, 696; green 1389, 696; yellow 1181, 514; white 1181, 879.'],
  ['Measurements of the PistaLibre Elementary robot','Robot distances count from the center point between the two wheels. A gripped tool sits about 118 mm from there. The side sensor is 48 mm ahead and points right. The floor sensor is 56 mm ahead and 12 mm to the left. This robot does not lift pieces: the mosaic has a frame 6 mm high and needs a lift.'],
  ['Measurements of the PistaLibre Senior robot','It has two arms that close like a box and go up and down. The center of the box is about 118 mm ahead of the wheels. The tips of the arms grip two mosaic tiles at a time, about 194 mm ahead of the wheels. The side sensor is 56 mm ahead and points right. It has no floor sensor.']]};
export const textos={es:{bonus:'Los 28 puntos de bonus son por no mover las cuatro barreras.',hi:'Escribe tu código en Pybricks y míralo funcionar en la pista de WRO RoboMission Senior 2026. No necesitas tener el robot.',bnotas:'Colores del mosaico',slot:n=>`Lugar ${n}`,cn:{red:'Rojo',green:'Verde',black:'Negro',blue:'Azul',yellow:'Amarillo',white:'Blanco'},mix:'Cambiar el mosaico y el cemento en cada intento',steady:'Es un programa confiable. Pruébalo en modo Difícil o con otro sorteo.',
  pl:{salida:'Salida oficial',llana:'Frente a la llana',tazon:'Frente al tazón de cemento',cuchara:'Frente a la cuchara de albañil',mosaico:'Frente a las piezas de mosaico',cemento:'Frente al cemento verde',mio:'Elegir en la pista'},
  task:[['Herramientas','Lleva la llana a los patrocinadores, el tazón al estacionamiento y la cuchara de albañil a la salida. 15 puntos cada una.','trowel'],['Mosaico','Coloca 12 piezas dentro del marco, cada una sobre su color. 10 puntos cada una. Se necesita un robot con elevador.','tile_blue1'],['Cemento','Lleva las 40 piezas largas a la franja de su color. 1 punto cada una.','cement_yellow1'],['Bonus','No muevas las cuatro barreras ni tires sus pelotas. 7 puntos cada una. Por eso el marcador empieza en 28.','barrier_tl']]},
  en:{bonus:'The 28 bonus points are for not moving the four barriers.',hi:'Write your Pybricks code and watch it run on the WRO RoboMission Senior 2026 mat. You do not need the robot.',bnotas:'Mosaic colors',slot:n=>`Spot ${n}`,mix:'Change the mosaic and the cement on every attempt',steady:'This program is reliable. Try it in Hard mode or with another draw.',
  pl:{salida:'Official start',llana:'Facing the rectangular trowel',tazon:'Facing the cement bowl',cuchara:'Facing the masonry trowel',mosaico:'Facing the mosaic tiles',cemento:'Facing the green cement',mio:'Choose on the mat'},
  task:[['Tools','Take the rectangular trowel to the sponsors, the bowl to the parking space and the masonry trowel to the start area. 15 points each.','trowel'],['Mosaic','Place 12 tiles inside the frame, each on its color. 10 points each. It takes a robot with a lift.','tile_blue1'],['Cement','Take the 40 long pieces to the strip of their color. 1 point each.','cement_yellow1'],['Bonus','Do not move the four barriers or drop their balls. 7 points each. That is why the score starts at 28.','barrier_tl']]}};
export const competir={es:{r:['Cada ronda dura 2 minutos y empieza en la salida oficial.','El mosaico y el cemento se sortean en cada ronda.','El programa queda fijo hasta terminar la competencia.'],orden:'Mosaico en esta ronda, por filas de arriba hacia abajo',rh:['Ronda','Mosaico','Puntos','Tiempo','Qué falló',''],csvh:['ronda','mosaico','puntos','segundos']},
  en:{r:['Each round lasts 2 minutes and begins at the official start.','The mosaic and the cement are drawn at random every round.','The program is locked until the competition ends.'],orden:'Mosaic in this round, row by row from the top',rh:['Round','Mosaic','Points','Time','What failed',''],csvh:['round','mosaic','points','seconds']}};
export const ejemplos=E=>[
 ['senior/1_primeros_pasos.py',E(1,'Primeros pasos','First steps'),E(1,'Avanzar, girar y esperar.','Drive, turn and wait.'),'senior/1_first_steps.py'],
 ['senior/2_sigue_linea.py',E(2,'Seguir una línea','Follow a line'),E(2,'Usar el sensor de piso para seguir el borde de una línea.','Use the floor sensor to follow the edge of a line.'),'senior/2_follow_a_line.py'],
 ['senior/3_llevar_una_herramienta.py',E(3,'Llevar una herramienta','Deliver a tool'),E(3,'Alinear el robot con la pared y usar la pinza.','Square the robot against the wall and use the claw.'),'senior/3_deliver_a_tool.py'],
 ['senior/4_varias_misiones.py',E(4,'Varias misiones','Several missions'),E(4,'Combinar varias misiones en un solo programa.','Combine several missions in one program.'),'senior/4_several_missions.py'],
 ['senior/5_robot_senior.py',E(2,'Reto casi completo','Nearly full challenge'),E(2,'Seis piezas del mosaico sin revisar colores, las herramientas y tres cementos.','Six mosaic tiles without checking colors, the tools and three cements.'),'senior/5_senior_robot.py','senior']];
export const ver={seed:8,intento:2,puntos:82};
export const verRobot={cuerpo:'senior',seed:15,intento:3,puntos:124};
