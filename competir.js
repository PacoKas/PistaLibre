// Modo Competir: rondas de 2 minutos con sorteo, sin ayudas, y un reporte al final que se puede comparar con competencias anteriores.
import { HEX,makeObjects } from './field.js';
import { D,CLAVES,MAX } from './pista.js';
import { losses,nameOf,words } from './diag.js';
import { reasons } from './porque.js';
import { piezasEn } from './misiones.js';
import { ZONA } from './retos.js';
const T={
es:{h:'Competencia',p:'Corre tu programa como en un torneo. Los puntos aparecen al terminar cada ronda.',
  r:['Cada ronda dura 2 minutos y empieza en la salida oficial.','El orden de las notas se sortea en cada ronda.','El programa queda fijo hasta terminar la competencia.'],
  prog:'Programa',n:'Rondas',modo:'Modo',lv:{1:'Realista',2:'Difícil'},same:(n,f)=>`Repetir las mismas ${n} rondas de la última vez (${f})`,samep:'Mismo sorteo y mismas condiciones. Sirve para saber si tu cambio mejoró el programa.',go:'Empezar competencia',
  hist:'Competencias anteriores',hr:(b,m,n)=>`Mejor ${b}, promedio ${m}, ${n} ${n==1?'ronda':'rondas'}`,del:'Borrar',delone:n=>`Borrar la competencia de ${n}`,
  ronda:(i,n)=>`Ronda ${i} de ${n}`,orden:'Orden de las notas en esta ronda',start:i=>`Iniciar ronda ${i}`,rest:'Correr las que faltan sin verlas',restp:'Es más rápido. Podrás ver cualquiera después.',end:'Terminar aquí',ver:'Ver reporte',ready:'Prepárate',carga:'Cargando el simulador…',
  live:'Ronda en curso',stop:'Detener el robot',stopp:'Cuenta lo que lleve en ese momento.',skip:'Ir al resultado',calc:(i,n)=>`Corriendo la ronda ${i} de ${n}…`,cancel:'Cancelar',fuera0:'Cancelar competencia',sinada:'No completó ninguna misión',borraq:'Sí, borrar',
  res:p=>`${p} puntos`,en:t=>`en ${t}`,cut:'Detenida antes de terminar',err:'El programa se detuvo por un error',loop:'El programa se quedó en un ciclo sin fin',
  rep:'Reporte',best:'Mejor ronda',avg:'Promedio',low:'Más baja',tm:'Tiempo promedio',of:`de ${MAX.total}`,bestp:'En muchos torneos cuenta la mejor ronda y el tiempo desempata.',
  first:'Qué mejorar primero',firstp:(n,k,m,l)=>`${n}: falló en ${k} de ${m} ${m==1?'ronda':'rondas'} y costó ${l} puntos en promedio.`,cause:c=>` Lo más común: ${c}.`,clean:'Ninguna misión que intentó falló.',harder:' Prueba en modo Difícil o agrega más misiones.',fell:'se cayó',falla:(k,n)=>`El programa se detuvo por un error o un ciclo sin fin en ${k} de ${n} ${n==1?'ronda':'rondas'}. Corrige eso antes que nada.`,none:'El robot no llevó ninguna pieza a su lugar.',
  mis:'Misión por misión',mh:['Misión','Rondas','Completa','Se quedó a','Antes'],leg:['completa','a medias','fallada'],of2:(a,b)=>`${a} de ${b}`,fuera:'Sin intentar',juntas:n=>`${n} piezas sin tocar`,mm:v=>`${v} mm`,nt:'sin tocar',map:'En la pista, el verde marca dónde debía quedar cada pieza y el rojo, dónde quedó en todas las rondas.',
  rs:'Ronda por ronda',rh:['Ronda','Notas','Puntos','Tiempo','Qué falló',''],nada:'Nada',watch:'Ver qué pasó',
  cmp:'Comparar con',no:'Ninguna',cs:'Fueron las mismas rondas, así que la diferencia viene de lo que cambiaste.',cd:'Fueron rondas distintas: parte de la diferencia puede ser suerte. Para comparar mejor, repite las mismas rondas.',cp:'El programa es el mismo.',up:d=>`El promedio subió ${d} puntos.`,dn:d=>`El promedio bajó ${d} puntos.`,eq:'El promedio quedó igual.',back:'Abrir la versión anterior',
  open:'Abrir esta versión',print:'Imprimir o guardar PDF',csv:'Descargar datos',again:'Nueva competencia',v:(n,f)=>`${n} (${f})`,robot:'Robot',dots:(i,p,m)=>`Ronda ${i}: ${p} de ${m}`,csvh:['ronda','notas','puntos','segundos'],full:'No se pudo guardar en el historial de este navegador. Descarga los datos si los necesitas.'},
en:{h:'Competition',p:'Run your program like in a tournament. Points stay hidden until each round ends.',
  r:['Each round lasts 2 minutes and begins at the official start.','The note order is drawn at random every round.','The program is locked until the competition ends.'],
  prog:'Program',n:'Rounds',modo:'Mode',lv:{1:'Realistic',2:'Hard'},same:(n,f)=>`Repeat the same ${n} rounds as last time (${f})`,samep:'Same draw and same conditions. Use it to find out whether your change improved the program.',go:'Start competition',
  hist:'Past competitions',hr:(b,m,n)=>`Best ${b}, average ${m}, ${n} ${n==1?'round':'rounds'}`,del:'Delete',delone:n=>`Delete the competition of ${n}`,
  ronda:(i,n)=>`Round ${i} of ${n}`,orden:'Note order in this round',start:i=>`Start round ${i}`,rest:'Run the remaining rounds without watching',restp:'It is faster. You can watch any of them later.',end:'Finish here',ver:'See report',ready:'Get ready',carga:'Loading the simulator…',
  live:'Round in progress',stop:'Stop the robot',stopp:'What it has done so far counts.',skip:'Go to the result',calc:(i,n)=>`Running round ${i} of ${n}…`,cancel:'Cancel',fuera0:'Cancel competition',sinada:'It did not complete any mission',borraq:'Yes, delete',
  res:p=>`${p} points`,en:t=>`in ${t}`,cut:'Stopped before the end',err:'The program stopped because of an error',loop:'The program got stuck in an endless loop',
  rep:'Report',best:'Best round',avg:'Average',low:'Lowest',tm:'Average time',of:`of ${MAX.total}`,bestp:'In many tournaments the best round counts and time breaks ties.',
  first:'What to improve first',firstp:(n,k,m,l)=>`${n}: it failed in ${k} of ${m} ${m==1?'round':'rounds'} and cost ${l} points on average.`,cause:c=>` Most common: ${c}.`,clean:'No mission it tried failed.',harder:' Try Hard mode or add more missions.',fell:'fell over',falla:(k,n)=>`The program stopped because of an error or an endless loop in ${k} of ${n} ${n==1?'round':'rounds'}. Fix that before anything else.`,none:'The robot did not take any piece to its place.',
  mis:'Mission by mission',mh:['Mission','Rounds','Completed','Ended off by','Before'],leg:['completed','partial','missed'],of2:(a,b)=>`${a} of ${b}`,fuera:'Not attempted',juntas:n=>`${n} pieces not touched`,mm:v=>`${v} mm`,nt:'not touched',map:'On the mat, green marks where each piece should be and red, where it ended in every round.',
  rs:'Round by round',rh:['Round','Notes','Points','Time','What failed',''],nada:'Nothing',watch:'See what happened',
  cmp:'Compare with',no:'None',cs:'The rounds were the same, so the difference comes from what you changed.',cd:'The rounds were different, so part of the difference may be luck. For a better comparison, repeat the same rounds.',cp:'The program is the same.',up:d=>`The average went up ${d} points.`,dn:d=>`The average went down ${d} points.`,eq:'The average stayed the same.',back:'Open the previous version',
  open:'Open this version',print:'Print or save PDF',csv:'Download data',again:'New competition',v:(n,f)=>`${n} (${f})`,robot:'Robot',dots:(i,p,m)=>`Round ${i}: ${p} of ${m}`,csvh:['round','notes','points','seconds'],full:'It could not be saved in this browser’s history. Download the data if you need it.'}};
for(const l in T)Object.assign(T[l],D.competir?.[l]);
// cada renglón del reporte: una pieza, o un grupo de piezas iguales. En las pistas donde se sortean piezas, puede no salir en todas las rondas
const IDS=CLAVES.map(c=>c.id),CL=Object.fromEntries(CLAVES.map(c=>[c.id,c])),VMAX=id=>CL[id].max,fija=id=>CL[id].k=='bonus';
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(x=>x!=null));return e};
const reloj=s=>`${Math.floor(Math.floor(s*10)/600)}:${(Math.floor(s*10)/10%60).toFixed(1).padStart(4,'0')}`,prom=L=>L.reduce((a,b)=>a+b,0)/L.length;
const mejor=R=>R.reduce((a,b)=>b.p>a.p||b.p==a.p&&b.t<a.t?b:a),media=M=>Math.round(prom(M.R.map(r=>r.p)));
const mismas=(a,b)=>a.nivel==b.nivel&&a.R.length==b.R.length&&a.R.every((r,i)=>r.intento==b.R[i].intento&&r.seed.join()==b.R[i].seed.join());
// por qué: lo que dice el simulador de cada pieza, resumido para guardarlo. [puntos, mm, causa, dónde quedó, sin tocar, cuántas quedaron bien]
function guarda(rep,lang,P){const L=Object.fromEntries(losses(rep,lang,P,true).map(x=>[x.id,x])),o={};
  for(const w of rep.why){const x=L[w.id],movida=!['ok','untouched','nudged'].includes(w.why);o[w.id]=w.why=='ok'?[w.pts]:[w.pts,movida&&!['fell','held'].includes(w.why)&&w.k!='bonus'?w.mm:null,w.why=='fell'?'fell':w.why=='nudged'&&x.cause=='sure'?'missed':x.cause,movida&&w.k!='bonus'?w.foot.map(q=>q.map(Math.round)):null,w.why=='untouched'?1:0]}
  const r={};for(const c of CLAVES){const V=c.ids.map(i=>o[i]).filter(Boolean);if(!V.length)continue;if(c.ids.length==1){r[c.id]=V[0];continue}
    const n={},malas=V.filter(v=>v[0]<c.n);for(const v of malas)if(!v[4])n[v[2]]=(n[v[2]]||0)+1;r[c.id]=malas.length?[V.reduce((a,v)=>a+v[0],0),null,Object.entries(n).sort((a,b)=>b[1]-a[1])[0]?.[0]||malas[0][2],null,malas.length==V.length&&malas.every(v=>v[4])?1:0]:[c.max]}return r}
export function competir(box,A){
  let lang='en',t=T.en,on=false,fase='listo',M=null,C=null,gen=0,falla=false,igual=false,borra=0,op={n:3,nivel:1},cuenta=0; // M: la que se juega o se lee · C: con cuál se compara
  const lee=()=>{try{return JSON.parse(A.store.get('comps')||'[]')}catch{return[]}},pon=L=>{const s=JSON.stringify(L);A.store.set('comps',s);return A.store.get('comps')==s};
  const fecha=m=>new Date(m.id).toLocaleString(lang=='es'?'es-MX':'en-US',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'});
  const b=(s,f,o={})=>el('button',{textContent:s,onclick:f,...o}),i=()=>M.R.length+1,ultima=()=>lee().find(m=>m.prog==A.clave());
  const cuadros=seed=>el('span',{className:'sorteo',role:'img',ariaLabel:D.muestra(seed).map(A.color).join(', ')},...D.muestra(seed).map(c=>{const e=el('i');e.style.background=HEX[c];return e}));
  const cfg=k=>({...M.cfg,...M.plan[k]});
  // la competencia en curso se guarda para no perderla al recargar o cambiar de pista
  const viva=()=>A.store.set('viva',M&&fase!='fin'?JSON.stringify(M):'');
  try{const v=JSON.parse(A.store.get('viva')||'null');if(v?.plan&&v.R){M=v;fase='entre'}}catch{}
  function pasa(f){fase=f;viva();document.querySelectorAll('#robot,#pista').forEach(s=>s.disabled=f=='corre'||f=='cuenta'||f=='fondo');document.body.classList.toggle('corre',f=='corre'||f=='cuenta');document.body.classList.toggle('informe',f=='fin');pinta();if(f!='listo'||box.contains(document.activeElement))box.scrollTop=0}
  // ---- antes de empezar ----
  function listo(){const u=ultima(),s=el('select',{innerHTML:A.lista(),onchange:e=>{A.elige(e.target.value);igual=false;pinta()}});s.value=A.valor();if(!u)igual=false;
    const num=(v,o,f,d)=>{const x=el('select',{disabled:!!d,onchange:e=>f(+e.target.value)},...o.map(([k,n])=>el('option',{value:k,textContent:n})));x.value=v;return x},H=lee();
    return[el('h2',{textContent:t.h}),el('p',{textContent:t.p}),el('ul',{className:'reglas'},...t.r.map(x=>el('li',{textContent:x}))),
      el('div',{className:'campos'},el('label',{},el('span',{textContent:t.prog}),s),el('label',{},el('span',{textContent:t.n}),num(igual?u.R.length:op.n,igual?[[u.R.length,u.R.length]]:[3,5,10].map(x=>[x,x]),v=>op.n=v,igual)),el('label',{},el('span',{textContent:t.modo}),num(igual?u.nivel:op.nivel,[1,2].map(x=>[x,t.lv[x]]),v=>op.nivel=v,igual))),
      u?el('label',{className:'igual'},el('input',{type:'checkbox',checked:igual,onchange:e=>{igual=e.target.checked;pinta();box.querySelector('.igual input').focus()}}),el('span',{},t.same(u.R.length,fecha(u)),el('small',{textContent:t.samep}))):null,
      b(t.go,empieza,{className:'main'}),
      ...(H.length?[el('h3',{textContent:t.hist}),el('ul',{className:'hist'},...H.map(m=>el('li',{},el('button',{className:'link',onclick:()=>abre(m)},m.n),el('span',{},el('small',{textContent:fecha(m)}),el('small',{textContent:t.hr(mejor(m.R).p,media(m),m.R.length)})),b(borra==m.id?t.borraq:t.del,()=>{if(borra!=m.id){borra=m.id;pinta();[...box.querySelectorAll('.hist li')][H.indexOf(m)]?.lastChild.focus();return}borra=0;pon(lee().filter(q=>q.id!=m.id));pinta()},{ariaLabel:t.delone(m.n),className:borra==m.id?'bad':''}))))]:[])]}
  function empieza(){const u=igual&&ultima(),c=A.snap(),S=A.sorteos(op.n);
    M={prog:A.clave(),n:A.nombre(),cfg:{...c,nivel:u?u.nivel:op.nivel},nivel:u?u.nivel:op.nivel,R:[],plan:u?u.R.map(({seed,intento})=>({seed,intento})):S.map(seed=>({seed,intento:1+Math.floor(Math.random()*999999)}))};M.cfg.pose=A.salida;pasa('entre');A.muestra(M.plan[0].seed)}
  // ---- entre rondas ----
  const linea=(r,k)=>el('li',{},el('b',{textContent:k+1}),cuadros(r.seed),el('strong',{textContent:t.res(r.p)}),el('span',{textContent:reloj(r.t)}),r.fin?el('small',{textContent:t[r.fin]}):null);
  const jugadas=()=>M.R.length?el('ol',{className:'rondas'},...M.R.map(linea)):null;
  function entre(){const k=M.R.length,n=M.plan.length;if(k==n)return[el('h2',{textContent:t.ronda(n,n)}),jugadas(),b(t.ver,acaba,{className:'main'})];
    return[el('h2',{textContent:t.ronda(k+1,n)}),el('p',{textContent:t.orden}),cuadros(M.plan[k].seed),b(t.start(k+1),sale,{className:'main'}),b(t.rest,resto),el('p',{className:'nota',textContent:t.restp}),jugadas(),k?b(t.end,acaba,{className:'link'}):b(t.fuera0,()=>{M=null;viva();A.muestra();pasa('listo')},{className:'link'})]}
  function sale(){const yo=++gen;cuenta=0;pasa('cuenta');A.muestra(M.plan[M.R.length].seed);A.listo(()=>{if(yo!=gen)return;const baja=k=>{if(yo!=gen)return;cuenta=k;if(k){A.suena(660,120);pinta();setTimeout(baja,900,k-1)}else{A.suena(990,400);pasa('corre');A.juega(cfg(M.R.length))}};baja(3)})}
  const corre=()=>[el('h2',{textContent:t.ronda(i(),M.plan.length)}),el('p',{textContent:t.live}),b(t.stop,()=>A.corta(),{className:'main'}),el('p',{className:'nota',textContent:t.stopp}),b(t.skip,()=>A.salta())];
  // d: {p,t,rep,fin}. fin: cut, err o loop
  function anota(d){const k=M.R.length;M.R.push({...M.plan[k],p:d.p,t:+d.t.toFixed(1),by:guarda(d.rep,lang,M.cfg.perfil),...(d.fin&&{fin:d.fin})})}
  const deCuadro=f=>({ev:[],start:[0,0],why:reasons(piezasEn(f,M.plan[M.R.length].seed),makeObjects(M.plan[M.R.length].seed))});
  function termina(d){if(fase!='corre')return;A.suena(440,700);anota({...d,rep:d.rep||deCuadro(d.f)});pasa('entre')}
  function resto(){const yo=++gen;pasa('fondo');const una=()=>{if(yo!=gen)return;if(M.R.length==M.plan.length)return acaba();pinta();A.fondo(cfg(M.R.length),d=>{if(yo!=gen)return;anota({...d,rep:d.rep||deCuadro(A.inicial(M.plan[M.R.length].seed))});if(d.fin=='loop')return pasa('entre');una()})};A.listo(una)}
  const fondo=()=>[el('h2',{textContent:t.calc(i(),M.plan.length)}),el('progress',{max:M.plan.length,value:M.R.length}),jugadas(),b(t.cancel,()=>{gen++;A.para();pasa('entre')})];
  // ---- reporte ----
  function acaba(){gen++;const{code,equipo,team,perfil,menu}=M.cfg,m={id:Date.now(),prog:M.prog,n:M.n,nivel:M.nivel,robot:perfil?.nombre||'',cfg:{code,perfil,menu,...(A.usa(code)&&{equipo,team})},R:M.R},L=[m,...lee()].slice(0,30);falla=!pon(L);while(falla&&L.length>1){L.pop();falla=!pon(L)}igual=false;abre(m,true)}
  function abre(m,nueva){M=m;const L=lee().filter(q=>q.id<m.id);C=L.find(q=>q.prog==m.prog)||null;if(!nueva)falla=false;pasa('fin');mapa()}
  function mapa(){const z=[],w=new Set();for(const r of M.R)for(const k in r.by)if(r.by[k][3]&&ZONA[k]){z.push(r.by[k][3]);w.add(ZONA[k])}A.mapa([...w],z)}
  function filas(m){return IDS.filter(id=>m.R.some(r=>r.by[id])).map(id=>{const V=m.R.map(r=>r.by[id]).filter(Boolean),N=V.length,x=VMAX(id),mm=V.map(v=>v[1]).filter(v=>v!=null).sort((a,b)=>a-b),c={};V.forEach(v=>{if(v[2])c[v[2]]=(c[v[2]]||0)+1});
    return{id,x,V,k:V.filter(v=>v[0]==x).length,pierde:prom(V.map(v=>x-v[0])),mm:mm.length?mm[mm.length>>1]:null,causa:Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0],toco:V.some(v=>!v[4]),N}})}
  function fin(){const P=M.R.map(r=>r.p),B=mejor(M.R),F=filas(M),S={...words(lang).short,fell:t.fell},hechas=F.filter(f=>fija(f.id)?f.k<f.N:f.toco||f.k),malas=M.R.filter(r=>r.fin=='err'||r.fin=='loop').length,enteras=M.R.filter(r=>r.fin!='cut'),peor=filas({R:enteras.length?enteras:M.R}).filter(f=>f.toco&&f.pierde).sort((a,b)=>b.pierde-a.pierde)[0],lleva=F.some(f=>!fija(f.id)&&f.V.some(v=>v[0])),fuera=F.filter(f=>!fija(f.id)&&!hechas.includes(f)),
      cf=C&&Object.fromEntries(filas(C).map(f=>[f.id,f])),d1=v=>+v.toFixed(1),dato=(a,v,x)=>el('div',{},el('dt',{textContent:a}),el('dd',{},el('b',{textContent:v}),x?' '+x:'')),otras=lee().filter(q=>q.id!=M.id);
    const cmp=el('select',{onchange:e=>{C=lee().find(q=>q.id==e.target.value)||null;pinta();box.querySelector('.cmp select').focus()}},el('option',{value:'',textContent:t.no}),...otras.map(m=>el('option',{value:m.id,textContent:`${m.n}, ${fecha(m)}`})));cmp.value=C?.id||'';
    const dif=C?media(M)-media(C):0,txt=C?[dif>0?t.up(dif):dif<0?t.dn(-dif):t.eq,C.cfg.code==M.cfg.code&&C.cfg.equipo==M.cfg.equipo&&C.cfg.team==M.cfg.team?t.cp:dif&&mismas(M,C)&&C.robot==M.robot?t.cs:'',mismas(M,C)?'':t.cd].filter(Boolean).join(' '):'';
    return[el('div',{className:'cab'},el('h2',{textContent:M.n}),el('p',{textContent:[fecha(M),t.lv[M.nivel],M.robot&&`${t.robot}: ${M.robot}`].filter(Boolean).join(' · ')})),falla?el('p',{className:'aviso',textContent:t.full}):null,
      el('dl',{className:'datos'},dato(t.best,B.p,t.en(reloj(B.t))),dato(t.avg,media(M),t.of),dato(t.low,Math.min(...P)),dato(t.tm,reloj(prom(M.R.map(r=>r.t))))),el('p',{className:'nota',textContent:t.bestp}),
      otras.length?el('div',{className:'cmp'},el('label',{},el('span',{textContent:t.cmp}),cmp),txt?el('p',{className:dif>0?'sube':dif<0?'baja':''},txt):null,dif<0&&C.cfg.code!=M.cfg.code?b(t.back,()=>version(C)):null):null,
      el('h3',{textContent:t.first}),el('p',{textContent:malas?t.falla(malas,M.R.length):!lleva?t.none:peor?t.firstp(nameOf(peor.id,lang),peor.N-peor.k,peor.N,d1(peor.pierde))+(S[peor.causa]?t.cause(S[peor.causa]):''):t.clean+t.harder}),
      ...(hechas.length?[el('h3',{textContent:t.mis}),el('div',{className:'ley'},...['si','medio','no'].map((c,j)=>el('span',{},el('i',{className:c}),t.leg[j]))),
      el('table',{className:'porm'},el('tbody',{},el('tr',{},...t.mh.slice(0,C?5:4).map(x=>el('th',{textContent:x}))),...hechas.map(f=>el('tr',{},el('td',{textContent:nameOf(f.id,lang)}),el('td',{},el('span',{className:'tira'},...f.V.map((v,j)=>el('i',{className:v[0]==f.x?'si':v[0]?'medio':'no',title:t.dots(j+1,v[0],f.x)})))),el('td',{textContent:t.of2(f.k,f.N)}),el('td',{textContent:f.mm!=null?t.mm(f.mm):f.V.some(v=>v[4])?t.nt:S[f.causa]||''}),C?((q=cf[f.id])=>q?el('td',{textContent:t.of2(q.k,q.N),className:f.k/f.N>q.k/q.N?'sube':f.k/f.N<q.k/q.N?'baja':''}):el('td'))():null))))]:[]),
      fuera.length?el('p',{className:'nota',textContent:`${t.fuera}: ${fuera.map(f=>nameOf(f.id,lang).toLowerCase()).join(', ')}.`}):null,M.R.some(r=>Object.values(r.by).some(v=>v[3]))?el('p',{className:'nota mapa',textContent:t.map}):null,
      el('h3',{textContent:t.rs}),el('table',{className:'porr'},el('tbody',{},el('tr',{},...t.rh.map(x=>el('th',{textContent:x}))),...M.R.map((r,k)=>{const falta=IDS.filter(j=>r.by[j]&&r.by[j][0]<VMAX(j)&&hechas.some(f=>f.id==j)),nt=falta.filter(j=>r.by[j][4]),q=falta.filter(j=>nt.length<4||!nt.includes(j)).map(j=>`${nameOf(j,lang)}${S[r.by[j][2]]?` (${S[r.by[j][2]]})`:''}`);if(nt.length>3)q.push(t.juntas(nt.length));return el('tr',{className:r==B?'gana':''},el('td',{textContent:k+1}),el('td',{},cuadros(r.seed)),el('td',{},el('b',{textContent:r.p})),el('td',{textContent:reloj(r.t)}),el('td',{textContent:[r.fin&&t[r.fin],q.join(', ')].filter(Boolean).join('. ')||(Object.keys(r.by).some(j=>!fija(j)&&r.by[j][0])?t.nada:t.sinada)}),el('td',{},b(t.watch,()=>A.ver({...M.cfg,nivel:M.nivel,pose:A.salida,seed:r.seed,lang},r.intento))))}))),
      el('div',{className:'acc'},b(t.again,()=>{M=null;A.muestra();pasa('listo')},{className:'main'}),b(t.print,()=>print()),b(t.csv,csv),b(t.open,()=>version(M)))]}
  const version=m=>A.abre(t.v(m.n,fecha(m)),m.cfg);
  function csv(){const q=v=>/[",\n]/.test(v)?`"${String(v).replace(/"/g,'""')}"`:v,L=[[...t.csvh,...IDS.map(k=>nameOf(k,lang))],...M.R.map((r,k)=>[k+1,D.muestra(r.seed).map(A.color).join(' '),r.p,r.t,...IDS.map(j=>r.by[j]?.[0]??'')])];
    const a=el('a',{href:URL.createObjectURL(new Blob(['\ufeff'+L.map(f=>f.map(q).join(',')).join('\r\n')],{type:'text/csv'})),download:`${M.n.replace(/[^\w\u00c0-\u017f ()-]/g,'')||'pistalibre'}.csv`});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
  const espera=()=>[el('h2',{textContent:t.ronda(i(),M.plan.length)}),el('p',{textContent:cuenta?t.ready:t.carga}),el('div',{className:'tres',textContent:cuenta||''}),b(t.cancel,()=>{gen++;pasa('entre')})];
  function pinta(){if(on)box.replaceChildren(...({listo,entre,cuenta:espera,corre,fondo,fin})[fase]().filter(Boolean))}
  return{get on(){return on},refresca(){if(on&&fase=='listo'&&!box.contains(document.activeElement))pinta()},get vivo(){return on&&fase=='corre'},termina,
    textos(l){lang=l;t=T[l];pinta();if(on&&fase=='fin')mapa()},
    entra(){on=true;box.hidden=false;if(fase=='fin')mapa();else if(M)A.muestra(M.plan[Math.min(M.R.length,M.plan.length-1)].seed);pasa(fase)},
    sale(){gen++;if(fase=='corre'||fase=='cuenta'||fase=='fondo')fase='entre';on=false;viva();document.querySelectorAll('#robot,#pista').forEach(s=>s.disabled=false);box.hidden=true;document.body.classList.remove('corre','informe')}}}
