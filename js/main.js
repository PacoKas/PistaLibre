import { createView } from './view.js';
import { W,H,HEX,rect,makeObjects } from './field.js';
import { D,PISTA,PISTAS } from './pista.js';
import { N,I } from './cuadro.js';
import { chart,losses,agrupa,moments,words,nameOf,juntos,KINDS } from './diag.js';
import { guia,referencia,ayuda,traduce,comando,CABEZA } from './guia.js';
import { leer,propio,usar,robots,dePista } from './perfil.js';
import { cuerpo,reposo } from './cuerpos.js';
import { barra } from './barra.js';
import { idioma,NOMBRES } from './idioma.js';
import { MAX,touch } from './score.js';
import { RETOS,LUGARES,SALIDA,ZONA,codigo } from './retos.js';
import { avisos } from './avisos.js';
import { movimientos,resumen } from './reporte.js';
import { misiones } from './misiones.js';
import { T,EX as TODOS,RETOWRO } from './textos.js';
import { formas,LIB } from './tabla.js';
import * as BL from './bloques.js';
import { competir } from './competir.js';
const $=s=>document.querySelector(s),$$=s=>document.querySelectorAll(s);
// los programas, retos y competencias se guardan aparte para cada pista
const clv=k=>PISTA!='elementary'&&['progs','cur','retos','comps','code','viva'].includes(k)?PISTA+':'+k:k;
const store={get:k=>{try{return localStorage.getItem(clv(k))}catch{return null}},set:(k,v)=>{try{localStorage.setItem(clv(k),v)}catch{}}};
const el=(t,o={},...k)=>{const e=Object.assign(document.createElement(t),o);e.append(...k.filter(x=>x!=null));return e};
let lang=store.get('lang')||'en',t=T[lang];
let leave=false,pose=[...SALIDA],place='salida',reto=null,menu=0,hubs=[],queue=null,cfg=null;
const fit=c=>propio(c,leer()),head=()=>fit(idioma(CABEZA,lang)); // con los puertos y medidas del robot activo
const cmo={mode:'python',lineNumbers:true,lineWrapping:true,indentUnit:4,extraKeys:{Esc:()=>{leave=true},Tab:c=>leave?CodeMirror.Pass:c.somethingSelected()?c.indentSelection('add'):c.replaceSelection('    '),'Ctrl-Enter':()=>run()}},cm=CodeMirror($('#code'),cmo),cm2=CodeMirror($('#code2'),cmo);
// el archivo de funciones se llama equipo.py en español y team.py en inglés. v: su texto · o: el original para el robot activo · b: el original
let ed=cm;const EQ={es:{f:'equipo',v:'',o:'',b:''},en:{f:'team',v:'',o:'',b:''}};let Q=EQ[lang];
// modo: b bloques, c código · bcode: el código que muestran los bloques · mapa: línea → bloque
// en Elementary la primera vez abre en bloques; después, como se haya dejado
let modo=(store.get('modo')||(PISTA=='elementary'?'b':'c'))=='b'?'b':'c',grande=false,bcode=null,mapa=[],deB=false,blang='',bpide=0,bsel=null;
const quien=c=>{const m=/^\s*(?:from|import)\s+(equipo|team)\b/m.exec(c);return m?m[1]=='team'?EQ.en:EQ.es:null},usa=c=>!!quien(c);
// los ejemplos que puede correr el robot activo: los suyos, y los que solo mueven las llantas
let EX=[];const misEj=()=>{const k=leer().cuerpo;EX=TODOS.filter((e,i)=>k?e[4]==k||!i:!e[4])};misEj();
const view=createView($('#view'),leer().cuerpo);
let worker,ready=false,running=false,ended=null,seed=1,frames=[],logs=[],cur=0,playing=false,shown=0,last=0,beat=0,ac,ran=false,runLevel=1,five=null,fatal=false,nlog=0;
let started=false,told=false,edited=false,marks=[],goto=null; // told: ya se puede contar el final · edited: el código cambió desde que corrió · goto: momento que falta mostrar
const M_=misiones($('#misiones'),id=>{if(named_)nombres(false);id?mision(id):marks2()});let mt=0,mv=-1; // mt: cuándo se revisó la lista · mv: qué cuadro
const plot=chart($('#chart'),$('#leg'),x=>{playing=false;cur=Math.max(0,Math.min(x,end()));reached();buttons()});
// cuadro de salida, antes de correr nada
const first=()=>{const y=a=>[0,Math.sin(a/2),0,Math.cos(a/2)],A=52*Math.PI/180,B=40*Math.PI/180,h=pose[2]/180*Math.PI,K=cuerpo(leer()),f=[0,pose[0],pose[1],0,...y(h),...(K?[...reposo(K),0]:[A,-A,-B,B]),0,0,pose[0],pose[1],h,0,0,0,0,0,0,0,0,8.1,0,0,0];
  makeObjects(seed).forEach(q=>f.push(q.x,q.y,q.z0||0,...y(q.a)));f.push(...D.G.map(g=>g.k=='bonus'?MAX.bonus:0),MAX.bonus);return f};
const end=()=>frames.length?frames.at(-1)[0]:0;
function texts(){t=T[lang];document.documentElement.lang=lang;$$('[data-t]').forEach(e=>e.textContent=t[e.dataset.t]);$('#lang').textContent=t.lang;$('#q').placeholder=t.find;$('#q').setAttribute('aria-label',t.find);$('#pista').setAttribute('aria-label',t.pistal);
  for(const[q,k]of[['#ex','exl'],['#seek','seekl'],['#speed','speedl'],['#kind','kindl'],['#rl','turnl'],['#rr','turnr']])$(q).setAttribute('aria-label',t[k]);cm.getInputField().setAttribute('aria-label',t.editl);list();retos();places();lint();
  [...$('#nivel').options].forEach((o,i)=>o.textContent=t.lv[i]);const k=$('#kind').value||'pos';$('#kind').replaceChildren(...Object.keys(KINDS).map(q=>el('option',{value:q,textContent:words(lang).g[q]})));$('#kind').value=k;$('#gx').textContent=words(lang).gx[k];
  M_.textos(lang);mv=-1;$('#cerrar').title=t.cerrar;$('#cerrar').setAttribute('aria-label',t.cerrar);titulo();$('#grande').textContent=grande?t.small:t.big;if(modo=='b')bloques();if(sinred)$('#off').textContent=t.offline;if(told&&ended?.score&&$('#msg').textContent)listo_();buttons();result();fives();guide();slots();barra(lang,robot);help();K.textos(lang);modos();verb_()}
let sinred=false;
function buttons(){$('#run').textContent=(running||playing)&&!five?.on?t.stop:queue?t.prep:t.run;$('#run').disabled=!!five?.on||fatal;$('#reset').disabled=running||frames.length<2;$('#pause').textContent=playing||frames.length<2||cur>=end()?t.pause:t.play;$('#pause').disabled=frames.length<2||(!playing&&cur>=end());
  const m=$('#msg');if(!ready&&!running&&!fatal)m.textContent=veces>1?t.load2:t.load;else if([T.es.load,T.en.load,T.es.load2,T.en.load2].includes(m.textContent))m.textContent=''}
const pick=(sel,key,v)=>$$(sel).forEach(b=>{const on=b.dataset[key]==v;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});
function tab(k){document.body.classList.toggle('guia',k=='guide');pick('#tabs button','tab',k);$$('#panel>[data-pane]').forEach(p=>p.classList.toggle('on',p.dataset.pane==k));titulo()}
// en computadora, el panel de resultados y guía se abre en lugar de la lista de misiones
const panel=v=>document.body.classList.toggle('abierto',v),abierto=()=>document.body.classList.contains('abierto'),titulo=()=>$('#dcab h2').textContent=$('#tabs .on')?.textContent||'';
// al terminar se abre solo si hay algo que explicar: un error, puntos perdidos o nada cumplido. Si no, se queda la lista a la vista
const explica=()=>{if(K.on)return;if(reto||ended?.err||ended?.loop||$('#what .loss li')||(ended?.score&&ended.score.total<=MAX.bonus)){tab('what');panel(true)}};
function left(k){pick('#ltabs button','left',k);$('#prog').hidden=k!='prog';$('#retos').hidden=k!='retos';if(k=='prog'){cm.refresh();BL.mide()}}
// ---- Qué pasó ----
const table=f=>{const s=f.slice(-D.G.length-1);return el('table',{className:'score'},el('tbody',{},...D.G.map((g,i)=>el('tr',{},el('td',{textContent:g.k=='bonus'?t.bon:D.titulos[lang][g.k]}),el('td',{textContent:`${s[i]} / ${g.max}`})))))};
const error_=s=>{const[,l,x]=/^(.*?(?:[Ll]ínea|[Ll]ine) \S+?): (.*)$/s.exec(s)||[,'',s];return(l?l+': ':'')+(/^SyntaxError/.test(x)?traduce(x,lang).replace(/^\w+: /,'')+'. ':'')+(ayuda(s,lang)||traduce(x,lang).replace(/^\w+: /,''))};
function result(){const u=$('#what');$('#pts').textContent=(frames[shown]||first()).slice(-1)[0];const rep=ended?.rep;
  if(ended?.loop){u.replaceChildren(el('h2',{textContent:t.err}),el('p',{textContent:modo=='b'?t.loopb:t.loop}));return}
  marks2();report();const B=banner();
  if(!rep||!told){u.replaceChildren(...B,...(frames.length<2?(B.length?[]:hello()):[el('h2',{textContent:t.now}),table(frames[shown])]));return}
  const L0=losses(rep,lang,leer()),L=agrupa(L0),ya=new Set(L0.map(x=>x.id)),lost=L.reduce((a,x)=>a+x.max-x.pts,0),js=f=>juntos(rep.why.filter(f).map(w=>w.id),lang),good=js(w=>w.why=='ok'&&w.k!='bonus'),skip=js(w=>w.why=='untouched'&&!ya.has(w.id)),brush=js(w=>w.why=='nudged'&&!ya.has(w.id)),p=ended.score.total,none=!L.length&&!good.length,nr=none&&!brush.length?nearest():null;
  const C=[el('h2',{textContent:ended.err?t.heade(p):ended.t>=119.9?t.headt(p):none?(brush.length?t.only(p):t.nothing(p)):t.head(p,lost)}),el('p',{textContent:ended.err?t.err+'. '+error_(ended.err):runLevel?(none?(nr?t.near(...nr)+' ':'')+t.bonus:''):t.perfect}),...moments({ev:rep.ev.filter(e=>e.k=='stuck'||e.k=='hit')},lang).slice(0,3).map(e=>el('p',{className:'causa'},e.s+' ',el('button',{className:'link',textContent:t.see,onclick:()=>moment(e)}))),place!='salida'?el('p',{textContent:t.part}):null,L.some(x=>x.zone)&&$('#traces').checked?el('p',{textContent:t.legend}):null,
    el('ol',{className:'loss'},...L.map((x,i)=>{const fix=i&&x.fix==L[i-1].fix&&x.fix.length>60?words(lang).same:x.fix,w=[x.because,x.from].filter(Boolean).join(' '),dl=el('dl');if(w)dl.append(el('dt',{textContent:t.why}),el('dd',{textContent:w}));dl.append(el('dt',{textContent:t.fix}),el('dd',{textContent:[fix,x.need!=x.fix&&x.need].filter(Boolean).join(' ')}));
      return el('li',{},el('div',{className:'n'},'−'+(x.max-x.pts),el('small',{textContent:`${x.pts} / ${x.max}`})),el('div',{},el('h3',{},x.name+'. ',el('span',{textContent:x.what})),dl,x.at?el('div',{className:'do'},el('button',{textContent:t.see,className:'',onclick:()=>moment(x.at,x.name)}),goline(x.at)):null))})),
    ...[[t.good,good],[t.brush,brush],[t.skip,skip]].filter(q=>q[1].length).map(q=>el('p',{className:'rest'},el('b',{textContent:q[0]+': '}),q[1].join(', ').toLowerCase()+'.')),
    el('details',{},el('summary',{textContent:t.all}),table(frames.at(-1)))].filter(Boolean);
  u.replaceChildren(...B,...(reto&&!ended.err&&(check()?.[0]||!L.length)?[el('details',{},el('summary',{textContent:t.puntaje}),...C)]:C));
  const M=moments(rep,lang);if(M.length)u.append(el('details',{},el('summary',{textContent:`${t.other} (${M.length})`}),el('ul',{id:'moments'},...M.map(e=>el('li',{},el('button',{onclick:()=>moment(e)},el('time',{textContent:e.t.toFixed(1)+' s'}),e.s))))));porBloque(u)}
function report(){const u=$('#rep'),rep=ended?.rep;if(!rep||!told||frames.length<2){u.replaceChildren(el('h2',{textContent:t.rempty[0]}),el('p',{textContent:t.rempty[1]}));return}
  const L=(cfg?.code||'').split('\n'),M=movimientos(frames,rep),R=resumen(frames,rep),n=v=>Math.round(v),d1=v=>+v.toFixed(1)+0,row=(a,b)=>[a&&t.av(d1(a)),b&&t.gi(d1(b))].filter(Boolean).join(', '),
    V=[R.err,R.ang,R.lejos,R.peor,R.real,R.cree,...R.pat,R.quieto,R.bat],go=(a,b)=>el('button',{textContent:t.watch,onclick:()=>moment({t:a+1.8},'',b)});
  u.replaceChildren(el('h2',{textContent:t.rh}),el('p',{textContent:t.rp}),el('div',{className:'wide'},el('table',{},el('tbody',{},el('tr',{},...t.rth.map(x=>el('th',{textContent:x}))),...M.map(m=>{const p=m.pide,dd=p&&p.d?(m.d-p.d)*Math.sign(p.d):null,da=p?(m.a-p.a)*(Math.sign(p.a)||1):null,corta=ended.t>=119.9&&m.fin>=ended.t-.3,bad=p&&!corta&&(Math.abs(dd||0)>Math.max(7,Math.abs(p.d)*.02)||Math.abs(da)>2.5);
    const did=p?[p.d&&n(m.d)+' mm',p.a&&d1(m.a)+'°']:[Math.abs(m.d)>5&&n(m.d)+' mm',Math.abs(m.a)>2&&d1(m.a)+'°'],dif=p?[p.d&&Math.abs(dd)>=.5&&(dd>0?'+':'')+d1(dd)+' mm',Math.abs(da)>=.3&&(da>0?'+':'')+d1(da)+'°']:[];
    return el('tr',{className:bad?'off':''},el('td',{},m.ln&&!edited?goline(m,m.top||m.ln):String(m.top||m.ln||'')),el('td',{},p?row(p.d,p.a):el('code',{textContent:(L[m.ln-1]||'').replace(/\s+#.*$/,'').trim()})),el('td',{textContent:did.filter(Boolean).join(', ')}),el('td',{textContent:p?corta?t.corta:dif.filter(Boolean).join(', ')||'0':''}),el('td',{},go(m.t,m.fin)))})))),
    el('h2',{textContent:t.rsum}),el('table',{className:'score'},el('tbody',{},...t.rs.map(([k,x],i)=>{const v=V[i],w=Array.isArray(v);return el('tr',{},el('td',{textContent:k}),el('td',{},(x=='mm'?n(w?v[0]:v):d1(w?v[0]:v))+' '+x),el('td',{},w&&v[0]>.5?go(v[1]-1.8,v[1]+.5):''))}))))}
function goline(a,s){const n=a.top||a.ln;return n&&!edited?el('button',{className:'link',textContent:s||(modo=='b'?t.verb:t.line(n)),onclick:()=>{left('prog');file('main');cm.setCursor(n-1,0);cm.scrollIntoView({line:n-1,ch:0},90);mark(a.ln||n,a.top);if(modo=='b')BL.elige(mapa[n-1]);if(innerWidth<=900)$('#left').scrollIntoView({behavior:'smooth'})}}):null}
function moment(a,name,to){cur=Math.max(0,a.t-1.8);const f=at(a.t);view.spot(f[I.x],f[I.y]);$$('#views button').forEach(b=>b.classList.remove('on'));$('#speed').value=1;playing=true;$('#msg').textContent=name||'';goto=to??a.t+1;if(innerWidth<=900)$('#stage').scrollIntoView({behavior:'smooth',block:'center'});buttons()}
const at=x=>{let a=0,b=frames.length-1;while(a<b){const m=(a+b+1)>>1;if(frames[m][0]<=x+1e-6)a=m;else b=m-1}return frames[a]};
// top: línea de la rutina (donde se llama la función), que es la que se sigue · ln: línea de adentro, solo con un color suave
function mark(ln,top){const r=top||ln;for(const[h,c,e]of marks)(e||cm).removeLineClass(h,'background',c);marks=[];if(modo=='b')BL.marca(r?mapa[r-1]:null);const n=cm.lineCount();if(ln&&ln!=r&&ln<=n)marks.push([cm.addLineClass(ln-1,'background','call'),'call']);if(r&&r<=n)marks.push([cm.addLineClass(r-1,'background','now'),'now'])}
// ---- Probar 5 veces ----
function fives(){$('#gofive').textContent=five?.on?t.stop5+' ('+t.va5(Math.min(five.res.length+1,5))+')':t.go5;const o=$('#fiveout');if(!five?.res.length){o.replaceChildren();return}
  const R=five.res,top=Math.max(...R.map(r=>r.p)),mx={};for(const r of R)for(const w of r.rep.why)mx[w.id]=Math.max(mx[w.id]||0,w.pts);
  const miss=R.map(r=>r.err?[]:agrupa(losses(r.rep,lang,leer(),true).filter(x=>x.pts<mx[x.id]||!['untouched','nudged'].includes(x.why)||x.cause=='empty'))),P=R.map(r=>r.p),head=[];
  if(!five.on){const ok=R.filter(r=>r.p==top&&!r.err),ko=R.filter(r=>!ok.includes(r));head.push(el('h2',{textContent:R.every(r=>r.err)?t.err:t.five(top,ok.length,R.length)}));
    if(ko.length)head.push(el('p',{textContent:t.avg(Math.round(P.reduce((a,b)=>a+b)/P.length),Math.min(...P))}));
    if(!ko.length&&!miss.flat().length)head.push(el('p',{textContent:R.some(r=>r.rep.why.some(w=>w.why=='ok'&&w.k!='bonus'))?t.steady:t.nada5}));else{if(!ko.length)head.push(el('p',{textContent:t.same5}));const g={};miss.flat().forEach(x=>{const q=g[x.id]??={n:x.name,k:0,c:new Set()};q.k++;q.c.add(x.short)});const tl=r=>Math.abs(r.rep.start[1]),a=Math.min(...ko.map(tl)),b=Math.max(...ok.map(tl));
      head.push(el('ul',{},...Object.values(g).sort((x,y)=>y.k-x.k).map(q=>el('li',{textContent:t.often(q.n,q.k,[...q.c].join(lang=='es'?' o ':' or '))})),ko.length&&ok.length&&miss.flat().some(x=>x.cause=='tilt')&&a>b+.1?el('li',{textContent:t.tilts(a.toFixed(1),b.toFixed(1))}):null))}}
  if(!five.on&&(five.cfg.code!=cm.getValue()||usa(five.cfg.code)&&(five.cfg.equipo!=EQ.es.v||five.cfg.team!=EQ.en.v)))head.push(el('p',{textContent:t.old}));
  o.replaceChildren(...head,el('table',{},el('tbody',{},el('tr',{},...t.th.map(x=>el('th',{textContent:x}))),...R.map((r,i)=>el('tr',{className:r.p<top||r.err?'low':''},el('td',{textContent:r.i}),el('td',{className:'p',textContent:r.p}),el('td',{className:'track'},el('i',{style:`width:${r.p/MAX.total*100}%`})),el('td',{textContent:r.err?error_(r.err):[r.t>=119.9&&t.timeup,...miss[i].map(x=>`${x.name}: ${x.short}`)].filter(Boolean).join('. ')||(r.p>MAX.bonus?t.best:t.sinm)}),el('td',{},el('button',{textContent:t.watch,onclick:()=>watch(r,miss[i][0])})))))))}
function watch(r,x,cfg0){if(running||playing)stop();$('#intento').value=r.i;$('#same').checked=true;ran=false;tab('what');const c={...(cfg0||five.cfg),seed:r.seed};when(()=>{run(c);if(x?.at)wait4={at:x.at,name:x.name}})}
let wait4=null;
function go5(){if(five?.on){five.on=false;stop();fives();return}if(running||playing)stop();if(!ready){when(go5);return}const a=Math.max(1,Math.floor(+$('#intento').value)||1);clear();five={cfg:snap(),on:true,list:[0,1,2,3,4].map(k=>a+k),res:[],mix:$('#mix').checked?sorteos():null};next5();fives()}
function next5(){const i=five.list.shift();if(i==null){five.on=false;running=false;fives();buttons();return}five.i=i;five.seed=five.mix?.shift()??five.cfg.seed;running=true;send(i,{...five.cfg,seed:five.seed});buttons()}
// ---- Guía ----
// otras palabras con las que se suele buscar lo mismo
const SINON={es:[['agarrar','sujetar','tomar','garra','pinza'],['retroceder','atras','reversa'],['chueco','desviado','torcido','derecho','recto','giroscopio'],['imprimir','mostrar','escribir','print'],['bucle','ciclo','repetir','while'],['reglas','puntos','competencia','competir'],['musica','sonido','bocina','beep','speaker'],['esperar','pausa','dormir','wait'],['adelante','avanzar','straight'],['girar','vuelta','rotar','turn'],['rapido','velocidad','lento','speed'],['detener','parar','frenar','stop']],
  en:[['grab','grip','pick up','claw'],['back','reverse','backwards'],['crooked','drift','straight line','gyro'],['forward','go forward','straight'],['colour','color'],['sleep','pause','wait'],['score','points','rules','compet'],['loop','repeat','while'],['music','sound','speaker','beep'],['rotate','spin','turn'],['fast','slow','speed'],['halt','brake','stop']]};
function guide(){const P=leer(),q=$('#q').value.trim().toLowerCase(),plain=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,''),qs=!q?[]:[plain(q),...(SINON[lang].find(l=>l.some(w=>plain(q)==w||w.length>4&&plain(q).startsWith(w)))||[])],busca=(L,K)=>L.map(s=>({...s,e:s.e.filter(e=>{const x=plain([s.t,e.h,e.p,e.f,e.c].join(' '));return!q||K.some(k=>x.includes(k))})})).filter(s=>s.e.length);let G=busca(guia(lang,P),qs.slice(0,1)),R=busca(referencia(lang,P),qs.slice(0,1));if(q&&!G.length&&!R.length&&qs.length>1){G=busca(guia(lang,P),qs);R=busca(referencia(lang,P),qs)}
  const op=s=>el('option',{value:s.id,textContent:s.t}),art=e=>el('article',{id:e.id?'c-'+e.id:''},e.h?el('h3',{textContent:e.h}):null,e.f?el('code',{textContent:e.f}):null,el('p',{textContent:e.p}),e.c?el('pre',{textContent:e.c}):null,e.solo?el('small',{textContent:e.h?t.nosim:t.nopieza}):e.c?el('button',{textContent:e.run?t.try1:t.add,onclick:()=>e.run?openRun(e.c,e.id):add(e.c)}):null);
  $('#toc').replaceChildren(el('option',{value:'',textContent:t.topic}),el('optgroup',{label:t.gpasos},...G.map(op)),el('optgroup',{label:t.gtodo},...R.map(op)));$('#toc').setAttribute('aria-label',t.topic);
  $('#topics').replaceChildren(q?'':el('p',{className:'soft',textContent:t.gfor(P.nombre,Object.entries(P.puertos).sort((a,b)=>a[1]<b[1]?-1:1).map(([k,l])=>`${l}, ${t.parts[k]} (${lang=='en'?NOMBRES[k]:k})`).join('; '))}),q?'':el('button',{className:'link',textContent:t.gver,onclick:()=>irA($('#g-todo'))}),...G.flatMap(s=>[el('h2',{id:'g-'+s.id,textContent:s.t}),...s.e.map(art)]),
    ...(R.length?[el('h2',{id:'g-todo',textContent:t.gtodo}),q?'':el('p',{className:'soft',textContent:t.gtodop}),...R.map(s=>el('details',{id:'g-'+s.id,open:!!q},el('summary',{},s.t,el('small',{textContent:' '+s.e.length})),...s.e.map(art)))]:[]),
    G.length||R.length?'':el('p',{textContent:t.nores}),el('p',{className:'docs'},el('a',{href:'https://docs.pybricks.com/',target:'_blank',rel:'noopener',textContent:t.docs})))}
// en pantallas angostas se mueve la página completa y no el panel
const irA=h=>{const y=h.getBoundingClientRect().top,f=$('#guide .find');if(innerWidth<=900){h.style.scrollMarginTop=f.offsetHeight+4+'px';h.scrollIntoView()}else $('#panel').scrollTop+=y-f.getBoundingClientRect().bottom-4};
// abre la guía al lado del código; con k, justo en ese comando
function openGuide(k){tab('guide');panel(true);if(k&&$('#q').value){$('#q').value='';guide()}if(innerWidth<=900)$('#tabs').scrollIntoView();$('#tabs').scrollLeft=1e4;const e=k&&$('#c-'+k);if(e){const d=e.closest('details');if(d)d.open=true;irA(e);$$('#topics .hit').forEach(x=>x.classList.remove('hit'));e.classList.add('hit')}}
let cmdk=null;
// qué comando escribe el bloque elegido
const delBloque=py=>{for(const m of[...(py||'').matchAll(/(?:(\w+)\}?\.)?(\w+)\(/g)]){const q=comando(m[2],{R:'robot',M:'motor',C:'sensor',T:'timer'}[m[1]]||m[1],lang);if(q)return q}return null};
function help(){if(modo=='b'&&ed==cm){const q=delBloque(bsel);cmdk=q?.k||null;$('#cmd p').replaceChildren(...(q?[el('code',{textContent:q.f}),' '+q.p]:[t.btip]));$('#cmd button').textContent=q?t.cmdmore:t.opengui;return}
  const c=ed.getCursor(),l=ed.getLine(c.line)||'',w=ed.findWordAt(c),x=l.slice(w.anchor.ch,w.head.ch),y=l.slice(0,w.anchor.ch),q=/^\w+$/.test(x)&&!/#/.test(y)&&!/^\s*(from|import)/.test(l)?comando(x,/(\w+)\.$/.exec(y)?.[1],lang):null;cmdk=q?.k||null;
  $('#cmd p').replaceChildren(...(q?[el('code',{textContent:q.f}),' '+q.p]:[t.cmdtip]));$('#cmd button').textContent=q?t.cmdmore:t.opengui}
function add(c){left('prog');file('main');leave=false;if(!/import/.test(cm.getValue()))cm.setValue(head());const a=cm.getCursor(),line=cm.hasFocus()||moved?a.line:cm.lastLine(),txt=cm.getLine(line),pad=lastAdd&&lastAdd.line==a.line&&lastAdd.ch==a.ch?lastAdd.pad:/^\s*/.exec(txt)[0]+(/:\s*(#.*)?$/.test(txt)?'    ':''),body=c.split('\n').map(x=>x&&pad+x).join('\n');
  const from={line:txt.trim()?line+1:line,ch:0};if(txt.trim())cm.replaceRange('\n'+body,{line,ch:txt.length});else cm.replaceRange(body,{line,ch:0},{line,ch:txt.length});
  const to={line:from.line+c.split('\n').length-1};to.ch=cm.getLine(to.line).length;cm.setSelection(from,to);moved=true;lastAdd={...to,pad};cm.scrollIntoView(null,60);if(innerWidth>900&&modo!='b')cm.focus()}
let moved=false,lastAdd=null;
function openRun(c,id){halt();open_({kind:'guide',name:t.guide,id},(usa(c)?'':head())+c+'\n');moved=false;left('prog');cm.scrollIntoView({line:cm.lastLine(),ch:0});if(innerWidth<=900)$('#stage').scrollIntoView({behavior:'smooth',block:'center'});when(run)}
// ---- Correr ----
let veces=0;function boot(){ready=false;veces++;worker=new Worker('./js/worker.js?pista='+PISTA,{type:'module'});worker.onmessage=on;worker.onerror=()=>{fatal=true;$('#msg').textContent=t.fatal}}
const snap=()=>({code:cm.getValue(),equipo:EQ.es.v,team:EQ.en.v,seed,nivel:+$('#nivel').value,perfil:leer(),pose:[...pose],menu,lang});
function send(intento,c){beat=0;started=false;worker.postMessage({...c,intento})}
// si todavía carga, lo hace en cuanto esté listo
function when(f){if(ready){queue=null;f()}else{queue=f;$('#msg').textContent=t.queued;buttons()}}
const halt=()=>{if(running||playing)stop();queue=null};
function on({data:{type,data}}){beat=0;if(type=='start'){started=true;return}
  if(type=='bloques'){PB.get(data.id)?.ok(data.r);PB.delete(data.id);return}
  if(type=='ready'){ready=true;for(const q of PB.values())worker.postMessage(q.m);const q=queue;queue=null;if($('#msg').textContent==t.queued)$('#msg').textContent='';buttons();q?.()}
  if(type=='fatal'){fatal=true;$('#msg').textContent=t.fatal}
  if(serie){if(type=='end'){const f=serie;serie=null;running=false;f({p:data.score.total,t:data.t,rep:data.rep,fin:data.err?'err':''})}return}
  if(five?.on){if(type=='end'){five.res.push({i:five.i,seed:five.seed,p:data.score.total,rep:data.rep,err:data.err,t:data.t});fives();next5()}return}
  if(type=='frames'){const z=frames.length<2;for(let i=0;i<data.length;i+=N){const f=data.subarray(i,i+N);frames.push(f);view.add(f)}if(z){buttons();result()}}
  if(type=='log')log({t:data.t,s:data.s});if(type=='warn')log({t:data.t,s:data.s,warn:true});
  if(type=='beep'){const[a,f,d,v]=data.split(',').map(Number);log({t:a,f,d,v})}
  if(type=='hub'||type=='light'){const k=data.indexOf(',');hubs.push({t:+data.slice(0,k),k:type,v:data.slice(k+1)})}
  if(type=='menu'){const L=data.split('\n'),s=$('#menu');s.replaceChildren(...L.map((x,i)=>el('option',{value:i,textContent:x})));s.value=menu<L.length?menu:0;$('#menubox').hidden=false}
  if(type=='end'){running=false;ended=data;if(data.err)logs.push({t:data.t,s:data.err,err:true});$('#seek').max=Math.max(end(),.02);if(wait4){told=true;result();explica();moment(wait4.at,wait4.name);wait4=null}}}
// en orden de tiempo: las notas de play_notes llegan antes de sonar
function log(l){if(logs.length>=3000){if(logs.length==3000)logs.push({t:l.t,s:t.lines,warn:true});return}let i=logs.length;while(i>nlog&&logs[i-1].t>l.t)i--;logs.splice(i,0,l)}
// en modo Bloques los avisos nombran el bloque en vez del número de línea
function porBloque(u){if(modo!='b'||edited||!mapa.length)return;const w=document.createTreeWalker(u,4),L=[];while(w.nextNode())L.push(w.currentNode);for(const n of L){const s=n.data.replace(/ \((?:dentro de su función, en la|inside its function, on) \d+\)/g,'').replace(/ \((?:llamada desde la línea|called from line) \d+\)/g,'').replace(/\b(a la|la|on|l|L)? ?(línea|ínea|line|ine) (\d+)/g,(m,a,k,d)=>{const x=BL.texto(mapa[d-1]);if(!x)return m;return lang=='es'?a=='a la'?`al bloque “${x}”`:a=='la'?`el bloque “${x}”`:a=='L'?`Bloque “${x}”`:`bloque “${x}”`:a=='on'?`at the block “${x}”`:a=='L'?`Block “${x}”`:`${a==null&&/^ /.test(m)?' ':''}the block “${x}”`});if(s!=n.data)n.data=s}}
function line(l){if(l.f){if(playing)beep(l);return}const d=el('div',{className:l.err?'err':l.warn?'warn':''},el('i',{textContent:l.t.toFixed(1)+' s  '}),l.s==t.loop&&modo=='b'?t.loopb:l.err?traduce(l.s,lang):l.s);document.body.classList.add('habla');porBloque(d);$('#log').append(d);if($('#log').childElementCount>400)$('#log').firstChild.remove();const h=l.err&&ayuda(l.s,lang);if(h)$('#log').append(el('div',{className:'tip',textContent:h}));$('#log').scrollTop=h?d.offsetTop-$('#log').offsetTop:1e9;
  const de=l.err&&!edited&&+/(?:llamada desde la línea|called from line) (\d+)\)$/.exec(l.s)?.[1];
  const q=l.err&&/^(equipo|team)\.py, (?:línea|line) (\d+)/.exec(l.s)?.slice(1);if(q&&q[0]==Q.f&&q[1]<=cm2.lineCount()){mark();if(!de)file('equipo');marks.push([cm2.addLineClass(q[1]-1,'background','bad'),'bad',cm2]);cm2.scrollIntoView({line:q[1]-1,ch:0},80)}
  const m=l.err&&/^(?:Línea|Line) (\d+)/.exec(l.s);if(!edited&&(m||de)&&(de||+m[1])<=cm.lineCount()){if(m)mark();const v=de||+m[1];for(const n of new Set([v,m?+m[1]:v]))marks.push([cm.addLineClass(n-1,'background','bad'),'bad']);if(modo=='b')BL.marca(mapa[v-1],true);reveal(v-1)}}
function beep({f,d,v=100}){try{ac??=new AudioContext();const o=ac.createOscillator(),g=ac.createGain();g.gain.value=.0006*v;o.frequency.value=f;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+Math.min(d,1000)/1000)}catch{}}
function clear(){frames=[Float32Array.from(first())];hubs=[];shownHub='';$('#hub').hidden=true;logs=[];nlog=0;cur=0;shown=0;ended=null;told=false;goto=null;wait4=null;$('#log').textContent='';document.body.classList.remove('habla');mv=-1;$('#msg').textContent='';$('#seek').value=0;mark();view.reset(seed);result()}
function run(old){if(five?.on)return;if(running||playing){stop();return}if(queue){queue=null;$('#msg').textContent='';buttons();return}if(!ready){when(run);return}const c=old?.code?old:snap();if(c.seed!=seed){seed=c.seed;slots()}if(pm&&cm.getValue()!=pm){pm=null;paso('2')}paso('1');clear();view.show(frames[0],frames[0],0);frames=[];running=playing=true;edited=c.code!=cm.getValue();cfg=c;setTool(null);M_.suelta();if(!reto&&['what','wro'].includes($('#tabs .on').dataset.tab))panel(false);
  if(ran&&!$('#same').checked)$('#intento').value=(+$('#intento').value||0)+1;ran=true;runLevel=c.nivel;if(!$('#views .on'))$('#views button').click();
  send(Math.max(1,Math.floor(+$('#intento').value)||1),c);buttons()}
function stop(){playing=false;if(five?.on){five.on=false;fives()}if(running){worker.terminate();running=false;boot()}ended??={score:null};if(ended.rep)told=true;if(frames.length)$('#seek').max=Math.max(end(),.02);buttons();result()}
// ---- Modo Competir ----
let serie=null,salta=false,antes=null; // serie: quién espera el resultado de una ronda sin verla · antes: cómo estaba la pista en Practicar
// en competencia siempre es la salida oficial; no se toca el lugar guardado en el programa
function oficial(){antes={pose,place,reto,seed:K.on?antes.seed:seed};reto=null;pose=[...SALIDA];place='salida'}
const muestra=q=>{if(q)seed=q;clear();slots();buttons()};
const K=competir($('#comp'),{store,snap,sorteos,usa,oficial,muestra,salida:SALIDA,listo:f=>when(f),nombre:()=>name(),clave:()=>src?.kind=='mine'?'m:'+src.id:src?.kind=='ex'?'x:'+src.f:name(),lista:()=>$('#ex').innerHTML,valor:()=>$('#ex').value,color:c=>t.cn[c],
  elige(v){$('#ex').value=v;$('#ex').onchange({target:$('#ex')});oficial();panel(false);clear()},suena:(f,d)=>beep({f,d}),mapa(a,z){$('[data-v=top]').click();clear();view.goals(a,z)},inicial:q=>{seed=q;return first()},
  juega(c){salta=false;ran=false;$('#intento').value=c.intento;$('#speed').value=1;run(c)},salta(){salta=true;$('#speed').value=8},
  corta(){const f=frames[shown]||first(),x=cur;playing=false;K.termina({p:f.at(-1),t:x,f,fin:'cut'});stop()},
  fondo(c,f){serie=f;running=true;send(c.intento,c)},para(){if(serie){serie=null;worker.terminate();running=false;boot()}},
  ver(c,n){modo_(false);reto=null;pose=[...SALIDA];place='salida';places();retos();watch({i:n,seed:c.seed},null,c);if(c.code!=cm.getValue())$('#note').textContent=t.verv},abre(n,c){modo_(false);conEquipo(n,c.code,c.equipo!=null?(quien(c.code)==EQ.en?c.team:c.equipo):null)}});
const modos=()=>$$('#modos button').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.m=='c')==K.on));
function modo_(v){if(v==K.on)return;if(!v&&K.vivo){const f=frames[shown]||first();K.termina({p:f.at(-1),t:cur,f,fin:'cut'})}halt();if(five?.on){five.on=false;stop()}setTool(null);if(named_)nombres(false);panel(false);document.body.classList.toggle('comp',v);view.setTraces(!v&&$('#traces').checked);if(v){oficial();clear();K.entra()}else{K.sale();if(serie){serie=null;worker.terminate();running=false;boot()}({pose,place,reto,seed}=antes);salta=false;$('#speed').value=1;clear();slots();places();cm.refresh();BL.mide();if(modo=='b')bloques()}modos();buttons();if(!$('#views .on'))$('#views button').click()}
$$('#modos button').forEach(b=>b.onclick=()=>modo_(b.dataset.m=='c'));
// llegó al final aunque haya sido arrastrando la barra
function reached(){if(ended?.rep&&!told&&cur>=end()-.02){told=true;result();explica()}}
const listo_=()=>{const s=ended?.score;if(s)$('#msg').textContent=(ended.t>=119.9?t.timeup+'. ':'')+t.done(s.total,ended.t.toFixed(1))};
function finish(){playing=false;const s=ended.score;if(s)listo_();told=true;if(!K.on)win();buttons();result();explica();if(K.on&&s)K.termina({p:s.total,t:ended.t,rep:ended.rep,fin:ended.err?'err':''})}
let lineShown='';
// mueve solo el programa, no la página (en celular taparía al robot)
function reveal(n){const y=cm.heightAtLine(n,'local'),s=cm.getScrollInfo();if(y<s.top+40||y>s.top+s.clientHeight-60)cm.scrollTo(null,y-s.clientHeight/3)}
function loop(now){const dt=Math.min(now-last,400)/1000;last=now;
  // solo cuenta el tiempo con el programa ya corriendo y la página activa: así una computadora lenta no parece un ciclo sin fin
  if(running&&started)beat+=Math.min(dt,.25);if(running&&beat>8&&serie){const f=serie;serie=null;worker.terminate();running=false;boot();f({p:MAX.bonus,t:120,fin:'loop'})}
  if(running&&beat>8){logs.push({t:cur,s:t.loop,err:true});if(five?.on){five.on=false;fives()}worker.terminate();running=false;ended={score:null,loop:true};told=true;if(!frames.length)frames=[Float32Array.from(first())];playing=false;boot();buttons();result();explica();if(K.on)K.termina({p:frames.at(-1).at(-1),t:120,f:frames.at(-1),fin:'loop'})}
  if(playing&&frames.length){cur=Math.min(cur+dt*$('#speed').value,end());$('#seek').value=cur;if(goto&&cur>=goto){goto=null;playing=false;buttons()}else{if(salta&&ended)cur=end();if(ended&&cur>=end()){salta=false;finish()}}}
  if(frames.length){const a=at(cur),lo=frames.indexOf(a,Math.max(0,shown-600))<0?frames.indexOf(a):frames.indexOf(a,Math.max(0,shown-600)),b=frames[Math.min(lo+1,frames.length-1)],k=b[0]>a[0]?Math.max(0,Math.min(1,(cur-a[0])/(b[0]-a[0]))):1;view.show(a,b,k);
    if(lo!=shown){const c=a.at(-1)!=(frames[shown]||a).at(-1)||a.slice(-D.G.length-1).join()!=(frames[shown]||a).slice(-D.G.length-1).join();shown=lo;if(c){if(told)$('#pts').textContent=a.at(-1);else result()}}
    if(!edited&&playing){const s=a[I.line]+'/'+a[I.top];if(s!=lineShown){lineShown=s;if(a[I.line]){mark(a[I.line],a[I.top]);if(!$('#prog').hidden)reveal((a[I.top]||a[I.line])-1)}}}
    if(mv!=shown&&(!playing||now-mt>80)){mt=now;mv=shown;M_.estado(a,seed,told&&shown==frames.length-1&&ended?.rep?.why)}
    showHub();while(nlog<logs.length&&logs[nlog].t<=cur+.03)line(logs[nlog++])}
  $('#clock').textContent=`${Math.floor(cur/60)}:${(Math.floor(cur*10)/10%60).toFixed(1).padStart(4,'0')}`;view.render();if($('[data-pane=plots]').classList.contains('on'))plot.draw(frames,$('#kind').value,cur,lang);requestAnimationFrame(loop)}
async function example(f){let s;const ruta=lang=='en'?'en/'+EX.find(e=>e[0]==f)?.[3]:f;if(f=='new')s=head()+'# '+t.start+'\n\n';else try{const r=await fetch('./ejemplos/'+ruta);if(!r.ok)throw 0;s=await r.text()}catch{$('#msg').textContent=t.exfail;list();return}
  if(f=='new')add_(t.prog1(1+Math.max(0,...progs.map(p=>+(new RegExp('^'+t.prog1('(\\d+)')+'$').exec(p.name)?.[1]||0)))),s);else open_({kind:'ex',f},fit(s));moved=false;cm.scrollTo(0,0);left('prog');if(f=='new'){cm.setCursor(cm.lastLine(),0);cm.scrollIntoView(null)}else{const i=cm.getValue().split('\n').findIndex((l,n)=>n>8&&/^# (QU|PRUEBA|WHAT YOU|TRY)/.test(l));if(i>0)cm.scrollTo(0,cm.heightAtLine(i,'local')-8)}}
// ---- Programas del niño. Los ejemplos, retos y la guía nunca escriben encima: al cambiarlos se vuelven un programa suyo ----
let progs=[],src=null,loading=false,lt=0,gone=null;
const exName=f=>{const e=EX.find(q=>q[0]==f);return e?e[1][lang]:f},mine=()=>src?.kind=='mine'?progs.find(p=>p.id==src.id):null;
const name=()=>mine()?.name||(src?.kind=='ex'?exName(src.f):src?.name)||'main';
const saveAll=()=>{store.set('progs',JSON.stringify(progs));store.set('cur',src?.kind=='mine'?src.id:src?.kind=='ex'?src.f:'')};
// el archivo compartido que se muestra es el que usa el programa; si no usa ninguno, el del idioma
function eq(){const q=quien(cm.getValue())||EQ[lang];$('[data-file=equipo]').textContent=q.f+'.py';if(q==Q)return;Q=q;const l=loading;loading=true;cm2.setValue(Q.v);cm2.clearHistory();loading=l}
function list(){eq();queueMicrotask(()=>K.refresca());const g=(k,o)=>o.length?el('optgroup',{label:t[k]},...o):null;$('#ex').replaceChildren(...[src&&!['mine','ex'].includes(src.kind)?el('option',{value:'t',textContent:src.name}):null,g('mineg',progs.map(p=>el('option',{value:'m:'+p.id,textContent:p.name}))),g('exg',EX.map(e=>el('option',{value:'x:'+e[0],textContent:`${e[1].n}. ${e[1][lang]}`})))].filter(Boolean));
  $('#ex').value=!src?'':src.kind=='mine'?'m:'+src.id:src.kind=='ex'?'x:'+src.f:'t';const m=!!mine();$('#ren').hidden=$('#del').hidden=!m;
  $('#ren').hidden=$('#del').hidden=!m||ed==cm2;mis();const n=$('#note');if(ed==cm2){n.replaceChildren(t.eqnote(Q.f)+' ',...(Q.v!=Q.o?[el('button',{className:'link',textContent:t.eqorig,onclick:()=>setEquipo(Q.o,true)})]:[]));return}const mal=!!m&&!gone&&(fit(cm.getValue())!=cm.getValue()||usa(cm.getValue())&&fit(Q.v)!=Q.v);n.replaceChildren(...(mal?[t.otherbot(leer().nombre)+' ',el('button',{className:'link',textContent:t.fit,onclick:ajusta})]:gone?[(gone.all.length>1?t.gall(gone.all.length):t.gdel(gone.all[0][1].name))+' ',el('button',{className:'link',textContent:t.undo,onclick:()=>{const id=gone.cur;for(const[i,p]of gone.all)progs.splice(i,0,p);gone=null;if(id)openMine(id);else{saveAll();list();retos()}}})]:src?.kind=='ex'?[el('b',{textContent:EX.find(e=>e[0]==src.f)?.[2][lang]||''}),' '+t.exnote]:[]))}
// ---- equipo.py: el archivo de funciones que comparten todos los programas ----
// el programa se ve en bloques o en código; file('main') lo muestra como se haya elegido
function file(k){const e=k=='equipo'?cm2:cm,m=k=='bloques'?'b':k=='codigo'?'c':modo;if(e==ed&&m==modo&&k!='ya')return;ed=e;if(m!=modo){modo=m;store.set('modo',m);mark()}const b=ed==cm&&modo=='b';pick('#files button[data-file]','file',ed==cm2?'equipo':b?'bloques':'codigo');$('#blo').hidden=!b;$('#code').hidden=ed!=cm||b;$('#code2').hidden=ed!=cm2;$('#grande').hidden=!b;document.body.classList.toggle('bl',b);document.body.classList.toggle('grande',b&&grande);
  if(b)bloques();else{BL.cierra();ed.refresh()}$('#num').hidden=true;spotn=null;list();lint();help()}
// ---- Bloques: se arman a partir del código, y al moverlos escriben el código ----
const PB=new Map(),convierte=code=>new Promise(ok=>{const id=++bpide,m={id,code,equipo:quien(code)?.v||'',formas:JSON.stringify({f:formas(),lib:LIB})};PB.set(id,{ok,m});if(ready)worker.postMessage(m)});
const bmsg=(s,b)=>{const u=$('#bmsg');u.hidden=!s;u.replaceChildren(...(s?[el('p',{textContent:s})]:[]),...(b?[b]:[]))};
let bva=0;
async function bloques(){if(ed!=cm||modo!='b')return;const c=cm.getValue(),yo=++bva;if(bcode===c&&blang==lang){BL.mide();bmsg('');return}
  if(bcode!==c)bmsg(t.bprep,ready&&BL.abierto()?null:el('button',{textContent:t.bgo,onclick:()=>file('codigo')}));
  if(blang!=lang||!BL.abierto()){try{await BL.abre($('#blw'),lang,{cambia:deBloques,elige:p=>{bsel=p;help()},ayuda:p=>{const q=delBloque(p);return q?q.p:''},equipo:()=>quien(cm.getValue())?.v||''});blang=lang}catch(e){console.error(e);if(yo==bva)bmsg(t.bfail,el('button',{textContent:t.bgo,onclick:()=>file('codigo')}));return}
    if(yo!=bva)return;if(bcode===c){bmsg('');return}}
  const m=mine();let j=m?.b&&m.bc===c?m.b:null,g=!!j;if(!j){const r=await convierte(c);if(yo!=bva)return;if(!r.j){bcode=null;bmsg(t.bsyn(r.ln),el('button',{textContent:t.bgo,onclick:()=>{file('codigo');if(r.ln){cm.setCursor(r.ln-1,0);cm.scrollIntoView(null,80);cm.focus()}}}));return}j=r.j}
  await BL.libreYa();if(yo!=bva)return;
  BL.pon(j,!g);bcode=c;bmsg('');if(g){const k=BL.codigo();mapa=k.code==c?k.ids:[]}else mapa=BL.lineas(j,c.split('\n').length);lineShown=''}
function deBloques(){if(modo!='b'||bcode==null)return;const v=cm.getValue();if(bcode!==v||BL.solo())return;const k=BL.codigo(),j=BL.json();mapa=k.ids;if(k.code!=v){deB=true;bcode=k.code;cm.setValue(k.code);deB=false}const m=mine();if(m){m.b=j;m.bc=k.code;saveAll()}}
function setEquipo(s,undo){const old=Q.v;Q.v=s;loading=true;cm2.setValue(s);loading=false;store.set(Q.f,s==Q.o?'':s);list();lint();if(undo&&old!=s)$('#note').replaceChildren(t.equndo(Q.f)+' ',el('button',{className:'link',textContent:t.undo,onclick:()=>setEquipo(old)}))}
async function cargaEquipo(){await Promise.all([[EQ.es,'equipo.py'],[EQ.en,'en/team.py']].map(async([q,f])=>{try{q.b=await fetch('./ejemplos/'+f).then(r=>r.ok?r.text():'')}catch{}q.o=fit(q.b);q.v=store.get(q.f)||q.o}));loading=true;cm2.setValue(Q.v);cm2.clearHistory();loading=false}
// al elegir otro robot: lo que es de la página se arma de nuevo; los programas propios solo se cambian si se pide
function robot(){halt();misEj();view.robot(leer().cuerpo);for(const q of Object.values(EQ)){const igual=q.v==q.o;q.o=fit(q.b);if(igual)q.v=q.o}loading=true;cm2.setValue(Q.v);loading=false;const g=src?.kind=='guide'&&src.id&&guia(lang,leer()).flatMap(s=>s.e).find(e=>e.id==src.id);if(src?.kind=='ex')example(EX.some(e=>e[0]==src.f)?src.f:EX.at(-1)[0]);else if(g)put((usa(g.c)?'':head())+g.c+'\n');else if(src?.kind=='reto'&&reto)put(fit(codigo(reto,lang)));else if(src&&src.kind!='mine')put(fit(cm.getValue()));clear();guide();list();lint();fives();barra(lang,robot);verb_()}
// el botón de la vuelta completa: la de este robot, o la del robot de esta pista
function verb_(){pasos();wro();const v=ver_();if(v)$('#ver').textContent=t.ver255(v.puntos)}
// ---- Primeros pasos: una tira de instructivo que se ve hasta completarla o cerrarla ----
let pm=null; // pm: el ejemplo del paso 2 tal como se abrió, para saber cuándo lo cambian
const hechos=()=>(store.get('pasos')||'').split(','),paso=k=>{const L=hechos();if(L.includes('x')||L.includes(k))return;store.set('pasos',[...L,k].filter(Boolean).join());pasos()};
function pasos(){const u=$('#pasos'),L=hechos(),v=ver_(),sig=['1','2','3'].find(k=>!L.includes(k));u.hidden=L.includes('x')||K.on;$('#ver').hidden=!v;if(u.hidden)return;
  const F={1:()=>{paso('1');$('#ver').click()},2:async()=>{halt();quit();panel(false);await example(EX[0][0]);pm=cm.getValue();const c=cm.getValue().split('\n').findIndex(l=>/straight\(\d+/.test(l));if(modo!='b'&&c>=0){const m=/straight\((\d+)/.exec(cm.getLine(c)),i=m.index+9;cm.focus();cm.setSelection({line:c,ch:i},{line:c,ch:i+m[1].length});cm.scrollIntoView({line:c,ch:0},90)}$('#msg').textContent=t.paso2;if(innerWidth<=900)$('#left').scrollIntoView({behavior:'smooth'})},3:()=>go(RETOS.find(r=>!done().includes(r.id))||RETOS[0])};
  const Q3=RETOWRO[lang][PISTA],ya=L.some(Boolean);u.classList.toggle('una',ya);u.replaceChildren(el('p',{},Q3.k+' ',el('button',{className:'link',textContent:t.wro3,onclick:()=>{tab('wro');panel(true);if(innerWidth<=900)$('#drawer').scrollIntoView({behavior:'smooth'})}}),ya&&v?el('button',{className:'link',textContent:t.pas[0](v.puntos||MAX.total),onclick:F[1]}):''),ya?'':el('ol',{},...['1','2','3'].map(k=>el('li',{className:(L.includes(k)?'ya ':'')+(k==sig?'sig':'')},el('button',{onclick:F[k]},el('b',{textContent:L.includes(k)?'✓':k}),el('span',{},el('strong',{textContent:k=='1'?t.pas[0](v&&(v.puntos||MAX.total)):t.pas[k-1]}),el('small',{textContent:t.pasd[k-1]})))))),el('button',{id:'pasosx',textContent:t.pasx,onclick:()=>{store.set('pasos','x');pasos()}}))}
// El reto explicado: primero el de esta pista y luego los otros dos
function wro(){const X=RETOWRO[lang],v=ver_();$('#wro').replaceChildren(el('p',{textContent:X.p[0]}),el('p',{textContent:X.p[1]}),...[PISTA,...['elementary','junior','senior'].filter(k=>k!=PISTA)].map(k=>{const c=X[k],yo=k==PISTA;
  return el('section',{className:yo?'yo':''},el('small',{textContent:`${c.n} · ${c.e}`+(yo?` · ${t.wroh}`:'')}),el('h3',{textContent:c.t}),el('ul',{},...c.m.map(x=>el('li',{textContent:x}))),el('p',{textContent:c.d}),
    yo?v?el('button',{className:'main',textContent:t.pas[0](v.puntos||MAX.total),onclick:()=>{panel(false);paso('1');$('#ver').click()}}):'':el('button',{textContent:t.wrob,onclick:()=>{const s=$('#pista');s.value=k;s.dispatchEvent(new Event('change'))}}))}))}
function ver_(){const k=leer().cuerpo;return k?D.verRobot?.cuerpo==k?D.verRobot:null:D.ver}
function ajusta(){const c=fit(cm.getValue());if(usa(c))setEquipo(fit(Q.v));cm.setValue(c);list();$('#note').textContent=t.fitted(leer().nombre)}
function put(code){file('main');loading=true;cm.setValue(code);cm.clearHistory();loading=false;edited=cfg?cfg.code!=code:false;moved=false;lastAdd=null;mark();lint()}
function open_(s,code){src=s;put(code);list();saveAll()}
function add_(n,code,o={}){let k=n,i=2;while(progs.some(p=>p.name==k))k=`${n} ${i++}`;const p={id:Date.now()+Math.floor(Math.random()*999),name:k,code,...o};progs.unshift(p);src={kind:'mine',id:p.id};put(code);list();saveAll();return p}
function openMine(id){const p=progs.find(q=>q.id==id);if(!p)return;const r=p.reto&&!p.fuera&&RETOS.find(r=>r.id==p.reto);if(r){reto=r;if(r.sorteo){seed=r.sorteo;slots()}setPose(reto.pose,typeof reto.pose=='string'?reto.pose:'mio');tab('what');panel(true)}else{if(reto){reto=null;retos()}src=null;p.pose?setPose(p.pose.slice(1),p.pose[0]):setPose('salida')}gone=null;open_({kind:'mine',id},p.code);left('prog');cm.scrollTo(0,0);result()}
// guarda lo que se escribe; si era un ejemplo, primero hace la copia
function keep(){const m=mine();gone=null;if(m){m.code=cm.getValue();saveAll();return}
  const n=src?.kind=='ex'?t.copy(exName(src.f)):src?.kind=='reto'?reto.n[lang]:src?.kind=='guide'?t.copy(src.name||t.guide):t.first;let k=n,i=2;while(progs.some(p=>p.name==k))k=`${n} ${i++}`;
  const p={id:Date.now(),name:k,code:cm.getValue()};if(src?.kind=='reto')p.reto=reto.id;else if(place!='salida')p.pose=[place,...pose];progs.unshift(p);src={kind:'mine',id:p.id};list();saveAll()}
// abre un programa que trae su propio archivo de funciones sin borrar el del usuario
function conEquipo(n,code,he){add_(n,code);if(he&&he!=Q.v){if(Q.v==Q.o)setEquipo(he);else $('#note').replaceChildren(t.eqshared(Q.f)+' ',el('button',{className:'link',textContent:t.equse,onclick:()=>{const cur=src;add_(t.eqold,Q.v);setEquipo(he);openMine(cur.id)}}))}}
async function start(){await cargaEquipo();try{progs=JSON.parse(store.get('progs')||'[]')}catch{progs=[]}
  const old=store.get('code');if(old&&!progs.length&&!store.get('progs'))progs=[{id:1,name:t.first,code:old}];
  let h=null,he=null;const un=s=>new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)));try{const m=/^#p=([^&]+)(?:&e=(.+))?/.exec(location.hash);if(m){h=un(m[1]);if(m[2])he=un(m[2])}}catch{}
  let ext=null;try{ext=JSON.parse(store.get('abrir')||'null');localStorage.removeItem('abrir')}catch{}
  const c=store.get('cur');if(h){history.replaceState(null,'',location.pathname);conEquipo(t.fromlink,h,he)}else if(ext?.code){open_({kind:'guide',name:ext.name},fit(ext.code));if(ext.pose){place='mio';setPose(ext.pose)}}else if(progs.some(p=>p.id==c))openMine(+c);else if(EX.some(e=>e[0]==c))example(c);else if(progs.length)openMine(progs[0].id);else example(EX[0][0]);places();retos();result()}
$('#new').onclick=async()=>{await listos;halt();gone=null;quit();example('new')};
$('#ren').onclick=()=>{const m=mine(),i=$('#name');$('#moreb').open=false;if(!m)return;i.value=m.name;i.hidden=false;$('#ex').hidden=true;i.focus();i.select()};
$('#name').onkeydown=e=>{if(e.key=='Enter')named();if(e.key=='Escape'){e.target.value='';named()}};
$('#name').onblur=named;function named(){const n=$('#name'),m=mine(),v=n.value.trim().slice(0,60);if(n.hidden)return;if(m&&v){let k=v,i=2;while(progs.some(p=>p!=m&&p.name==k))k=`${v} ${i++}`;m.name=k}n.hidden=true;$('#ex').hidden=false;list();saveAll()};
// quita programas; se puede deshacer hasta el siguiente cambio
let borro=0;
function erase(L){const n=performance.now();if(n-borro<500)return;borro=n; // un doble clic no borra también el siguiente
  const cur=mine();halt();const all=L.map(p=>[progs.indexOf(p),p]).sort((a,b)=>a[0]-b[0]),hit=L.includes(cur),i=progs.indexOf(cur);progs=progs.filter(p=>!L.includes(p));
  if(hit){if(progs.length)openMine(progs[Math.min(i,progs.length-1)].id);else{quit();example(EX[0][0])}}gone={all,cur:hit?cur.id:null};saveAll();list();retos();$('#mis').querySelector('button')?.focus()}
$('#del').onclick=()=>{const m=mine();$('#moreb').open=false;if(m)erase([m])};
// lista de mis programas: abrir, borrar uno o borrar todos
let ask=false;
function mis(){const u=$('#mis');$('#misb').textContent=`${t.mis} (${progs.length})`;$('#misb').setAttribute('aria-expanded',!u.hidden);$('#misb').classList.toggle('on',!u.hidden);if(u.hidden)return;
  if(!progs.length){u.replaceChildren(el('p',{textContent:t.nomine}));return}
  u.replaceChildren(el('ul',{},...progs.map(p=>el('li',{className:p==mine()?'on':''},el('button',{className:'link',textContent:p.name,onclick:()=>{halt();openMine(p.id)}}),el('button',{textContent:t.del,ariaLabel:t.delone(p.name),onclick:()=>{ask=false;erase([p])}})))),
    el('div',{className:'do'},...(ask?[el('span',{textContent:t.delallq(progs.length)}),el('button',{className:'bad',textContent:t.yes2,onclick:()=>{ask=false;erase([...progs])}}),el('button',{textContent:t.cancel,onclick:()=>{ask=false;mis()}})]:[el('span',{textContent:t.saved}),progs.length>1?el('button',{textContent:t.delall,onclick:()=>{ask=true;mis()}}):null].filter(Boolean))))}
$('#misb').onclick=()=>{$('#moreb').open=false;const u=$('#mis');ask=false;u.hidden=!u.hidden;mis()};
$('#share').onclick=async()=>{$('#moreb').open=false;const u0=location.origin+location.pathname+(PISTA=='elementary'?'':'?pista='+PISTA),co=s=>{let b='';for(const x of new TextEncoder().encode(s))b+=String.fromCharCode(x);return btoa(b).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},c=cm.getValue(),u=u0+'#p='+co(c)+(usa(c)&&Q.v!=Q.o?'&e='+co(Q.v):'');
  try{await navigator.clipboard.writeText(u);$('#note').textContent=t.shared}catch{$('#note').textContent=t.noshare}};
// ---- Avisos antes de correr y botones para cambiar un número sin teclado ----
function lint(){const A=avisos(ed.getValue(),leer(),lang).slice(0,4);$('#lint').replaceChildren(...A.map(a=>el('li',{},el('button',{className:'link',textContent:modo=='b'&&ed==cm?t.verb:t.line(a.ln),onclick:()=>{if(modo=='b'&&ed==cm)return BL.elige(mapa[a.ln-1]);ed.setCursor(a.ln-1,0);ed.scrollIntoView(null,80);ed.focus()}}),' '+a.s)));$('#lint').hidden=!A.length}
let spotn=null;
function num(){if(modo=='b'&&ed==cm){$('#num').hidden=true;return}const c=ed.getCursor(),l=ed.getLine(c.line)||'';spotn=null;if(!/^\s*(from|import|#)/.test(l))for(const m of l.replace(/#.*/,'').matchAll(/(?<![\w.])-?\d+(\.\d+)?/g))if(c.ch>=m.index&&c.ch<=m.index+m[0].length)spotn={line:c.line,ch:m.index,s:m[0]};$('#num').hidden=!spotn;if(spotn)$('#num b').textContent=spotn.s}
$$('#num button').forEach(b=>{b.onpointerdown=e=>e.preventDefault();b.onclick=()=>{if(!spotn)return;const q=spotn,d=(q.s.split('.')[1]||'').length,v=(+q.s+b.dataset.d*(d?.1:1)).toFixed(d),k=ed.getCursor();ed.replaceRange(v,{line:q.line,ch:q.ch},{line:q.line,ch:q.ch+q.s.length});ed.setCursor(k.line,Math.min(k.ch,q.ch+v.length));num()}});
// ---- Dónde empieza el robot ----
const body=p=>rect(p[0],p[1],205,175,p[2]);
function places(){$('#place').replaceChildren(...[...Object.keys(LUGARES),'mio'].map(k=>el('option',{value:k,textContent:t.pl[k]})));$('#place').value=place;$('#poser').hidden=place!='mio';for(const[k,i]of[['px',0],['py',1],['pa',2]])if(document.activeElement!=$('#'+k))$('#'+k).value=Math.round(pose[i])}
function setPose(p,k){if(typeof p=='string'){k=p;p=LUGARES[p]}let[x,y,a]=p;a=((a%360)+360)%360;for(let i=0;i<2;i++){const q=body([x,y,a]),X=q.map(v=>v[0]),Y=q.map(v=>v[1]);x+=Math.max(0,3-Math.min(...X))-Math.max(0,Math.max(...X)-W+3);y+=Math.max(0,3-Math.min(...Y))-Math.max(0,Math.max(...Y)-H+3)}
  pose=[x,y,a];place=k||'mio';if(running||playing)stop();clear();const o=makeObjects(seed).find(o=>touch(o,body(pose)));$('#msg').textContent=o?t.hits(nameOf(o.id,lang)):'';places();buttons();const m=mine();if(m&&!reto){m.pose=[place,...pose];saveAll()}}
$('#place').onchange=e=>{const k=e.target.value;if(k=='mio'){setPose(pose);setTool('pos')}else{setTool(null);setPose(k)}};
$('#rl').onclick=()=>setPose([pose[0],pose[1],pose[2]+15]);$('#rr').onclick=()=>setPose([pose[0],pose[1],pose[2]-15]);
for(const[k,i]of[['px',0],['py',1],['pa',2]])$('#'+k).onchange=e=>{const p=[...pose];if(e.target.value!==''&&isFinite(e.target.value))p[i]=+e.target.value;e.target.blur();setPose(p)};
// ---- Medir y arrastrar sobre la pista ----
let hand=null,m1=null,drag=null;
function setTool(k){const era=hand;hand=k;m1=null;drag=null;view.ruler();$('#measure').setAttribute('aria-pressed',k=='rule');$('#measure').classList.toggle('on',k=='rule');view.tool(k?toolEvent:null);$('#stage').classList.toggle('tool',!!k);if(k){$('#msg').textContent=k=='rule'?t.mhelp:t.poshelp;if(k=='rule')$('[data-v=top]').click()}else if(era)$('#msg').textContent=''}
function snapTo([x,y]){const f=frames[shown]||first(),r=Math.hypot(f[I.x]-x,f[I.y]-y);let b=null;makeObjects(seed).forEach((o,i)=>{if(o.oculta)return;const X=f[29+i*7],Y=f[30+i*7],d=Math.hypot(X-x,Y-y);if(d<Math.max(34,o.w*.55)&&(!b||d<b.d))b={d,p:[X,Y],n:nameOf(o.id,lang).toLowerCase()}});if(b)return b;if(r<75)return{p:[f[I.x],f[I.y]],n:t.rob,bot:true,h:Math.atan2(2*(f[7]*f[5]-f[4]*f[6]),1-2*(f[5]**2+f[6]**2))};return{p:[Math.max(0,Math.min(W,x)),Math.max(0,Math.min(H,y))],n:''}}
function toolEvent(k,p){
  if(hand=='pos'){if(k=='down'){drag=Math.hypot(p[0]-pose[0],p[1]-pose[1])<130?[pose[0]-p[0],pose[1]-p[1]]:[0,0];setPose([p[0]+drag[0],p[1]+drag[1],pose[2]])}else if(k=='move'&&drag)setPose([p[0]+drag[0],p[1]+drag[1],pose[2]]);else if(k=='up')drag=null;return}
  if(k=='up')return;const q=snapTo(p),v=q.p.map(Math.round);
  if(k=='move'){if(m1&&!m1.end){view.ruler(m1.p,q.p);$('#msg').textContent=say(m1,q)}return}
  if(!m1||m1.end){m1=q;view.ruler(q.p);$('#msg').textContent=t.m1(q.n,...v)}else{view.ruler(m1.p,q.p);$('#msg').textContent=say(m1,q);m1.end=true}}
function say(a,b){const d=Math.round(Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]));const r=a.bot?a:b.bot?b:null,x=b.p[0]-a.p[0],y=b.p[1]-a.p[1],k=r==a?1:-1,nm=o=>o.n?(o.bot||lang=='es'?'':'the ')+o.n:t.pt,s=a.n||b.n?t.m2(nm(a),nm(b),d):`${d} mm.`;if(!r)return s+t.mxy(Math.round(x),Math.round(y));const c=Math.cos(r.h),q=Math.sin(r.h);return s+t.mrob(Math.round(k*(x*c+y*q)),Math.round(k*(y*c-x*q)))}
$('#measure').onclick=()=>setTool(hand=='rule'?null:'rule');
// ---- Nombres sobre la pista: cada pieza y el lugar a donde va ----
const centro=z=>[(z[0][0]+z[2][0])/2,(z[0][1]+z[2][1])/2],META=D.meta;
let named_=false;
function nombres(on){named_=on;$('#namesb').classList.toggle('on',on);$('#namesb').setAttribute('aria-pressed',on);
  view.labels($('#names'),on?D.rotulos(makeObjects(seed),t,id=>nameOf(id,lang)).map(([s,c,a])=>({e:el('span',{textContent:s,className:c}),sobre:!!c,at:Array.isArray(a)?()=>a:()=>{const f=frames[shown]||frames[0]||first();return[f[29+a*7],f[30+a*7],30]}})):[]);marks2()}
$('#namesb').onclick=()=>{const v=!named_;nombres(v);if(v){$('[data-v=top]').click();$('#msg').textContent=t.namesh}else if([T.es.namesh,T.en.namesh].includes($('#msg').textContent))$('#msg').textContent=''};
// una misión: de dónde sale cada pieza y a dónde va
function mision(id){const f=frames[shown]||first(),K=makeObjects(seed),k=K.find(o=>o.id==id)?.kind||D.tipo,L=K.map((o,i)=>({o,p:[f[29+i*7],f[30+i*7]]})).filter(q=>q.o.kind==k);
  if(k=='fixed'){nombres(true);$('#msg').textContent=t.namesh}else{const M=L.map(q=>({...q,z:META(q.o)})).filter(q=>q.z);view.goals([...new Set(M.map(q=>q.z))]);view.routes(M.length>12?[]:M.filter(q=>!q.o.sale).map(q=>[q.p,centro(q.z)]))}$('[data-v=top]').click();if(innerWidth<=900)$('#stage').scrollIntoView({behavior:'smooth',block:'center'})}
// verde: dónde debía quedar; rojo: dónde quedó
function marks2(){view.routes([]);if(named_&&!(told&&ended?.rep)){view.goals([...new Set(makeObjects(seed).map(META).filter(Boolean))]);return}if(!$('#traces').checked){view.goals([]);return}const L=told&&ended?.rep?losses(ended.rep,lang,leer()).filter(x=>x.zone):[];if(L.length)view.goals(L.map(x=>ZONA[x.id]).filter(Boolean),L.map(x=>x.zone));else view.goals(reto?.goal||[])}
function nearest(){let b=null;const N0=makeObjects(seed);for(let k=0;k<frames.length;k+=5){const f=frames[k];N0.forEach((o,i)=>{if(o.kind=='fixed'||o.oculta)return;const d=Math.hypot(f[29+i*7]-f[I.x],f[30+i*7]-f[I.y]);if(!b||d<b[1])b=[nameOf(o.id,lang),d]})}return b&&[b[0],Math.round(b[1])]}
// ---- Inicio y retos ----
function hello(){return[el('h2',{textContent:t.hello}),el('p',{textContent:t.hi}),el('div',{className:'steps'},el('button',{className:'main',textContent:t.s1,onclick:()=>{halt();quit();example(EX[0][0]).then(()=>when(run))}}),el('button',{textContent:t.s2,onclick:()=>left('retos')}),el('button',{textContent:t.s3,onclick:()=>openGuide()})),
  el('details',{},el('summary',{textContent:t.whatis}),el('p',{textContent:t.limit}),el('ul',{className:'task'},...t.task.map(([n,p,id])=>el('li',{},el('b',{textContent:n+'. '}),p+' ',el('button',{className:'link',textContent:t.seeit,onclick:()=>mision(id)})))))]}
const done=()=>{try{return JSON.parse(store.get('retos')||'[]')}catch{return[]}};
function check(){if(!reto||!told||!ended?.rep||frames.length<2)return null;return reto.ok({a:frames[0],b:frames.at(-1),all:frames,rep:ended.rep,sc:ended.score,logs:logs.filter(l=>l.s&&!l.warn&&!l.err).map(l=>l.s)})}
function win(){if(check()?.[0])paso('3');if(check()?.[0]&&!done().includes(reto.id)){store.set('retos',JSON.stringify([...done(),reto.id]));retos()}}
function banner(){if(!reto)return[];const c=ended?.err?null:check(),i=RETOS.indexOf(reto),n=RETOS[i+1];if(c?.[0])win();
  return[el('div',{className:'reto'+(c?c[0]?' yes':' no':'')},el('h2',{textContent:c?(c[0]?t.yes:t.no):`${t.goalr} ${i+1}. ${reto.n[lang]}`}),el('p',{textContent:c?c[1][lang]:reto.p[lang]}),el('div',{className:'do'},c?.[0]&&n?el('button',{className:'main',textContent:t.next,onclick:()=>go(n)}):null,el('button',{className:'link',textContent:t.again,onclick:()=>go(reto,true)}),el('button',{className:'link',textContent:t.quit,onclick:()=>{quit();result()}})))]}
function go(r,zero){halt();setTool(null);const p=progs.find(q=>q.reto==r.id);if(p)p.fuera=0;reto=r;if(r.sorteo){seed=r.sorteo;slots()}setPose(typeof r.pose=='string'?r.pose:r.pose,typeof r.pose=='string'?r.pose:'mio');if(p&&!zero)open_({kind:'mine',id:p.id},p.code);else open_({kind:'reto',name:t.goalr+': '+r.n[lang]},fit(codigo(r,lang)));left('prog');tab('what');panel(true);cm.scrollIntoView({line:cm.lastLine(),ch:0});const i=cm.getValue().split('\n').findIndex(l=>/^# (Reto|Challenge)/.test(l));if(i>=0){cm.setCursor(Math.min(i+1,cm.lastLine()),0);cm.scrollTo(null,cm.heightAtLine(i,'local')-8)}result();retos();if(innerWidth<=900)$('#right').scrollIntoView({behavior:'smooth'})}
// al salir de un reto, su programa se queda abierto y no vuelve a entrar solo al recargar
function quit(){if(reto){const m=mine();if(m){m.fuera=1;saveAll()}if(src?.kind=='reto')src={kind:'guide',name:src.name};reto=null;src=src&&{...src};const s=src;src=null;setPose('salida');src=s;list();retos()}}
function retos(){const d=done();$('#rlist').replaceChildren(el('p',{textContent:t.prog2(RETOS.filter(r=>d.includes(r.id)).length,RETOS.length)}),el('ol',{},...RETOS.map(r=>el('li',{className:(d.includes(r.id)?'ok ':'')+(r==reto?'on':'')},el('div',{},el('h3',{textContent:r.n[lang]+(d.includes(r.id)?' ✓':'')}),el('p',{textContent:r.p[lang]})),el('button',{textContent:progs.some(p=>p.reto==r.id)?t.cont:t.begin,onclick:()=>go(r)})))))}
// ---- Pantalla del hub ----
let shownHub='';
// un cuadro fijo, o varios que se repiten: "cuadro|cuadro@ms" o "cuadro|cuadro@ms,ms"
function cuadro(h){const[a,b]=h.v.split('@'),q=a.split('|');if(q.length<2)return a;const d=b.split(',').map(Number),T=q.map((_,i)=>Math.max(d[i%d.length],5));let r=(cur-h.t)*1000%T.reduce((x,y)=>x+y,0),i=0;while(i<q.length-1&&r>=T[i])r-=T[i++];return q[i]}
function showHub(){if(!hubs.length)return;let px=null,li='';for(const h of hubs)if(h.t<=cur+.01){if(h.k=='hub')px=h;else li=h}px=px&&cuadro(px);li=li&&cuadro(li);const s=px+li;if(s==shownHub)return;shownHub=s;$('#hub').hidden=!px&&!li;$('#hub').style.borderColor=li||'';const v=(px||'').split(' ');$('#hub').replaceChildren(...Array.from({length:25},(_,i)=>{const e=el('i');e.style.opacity=.12+.88*(v[i]||0)/100;return e}))}
$('#menu').onchange=e=>{menu=+e.target.value};
let clicR=0;$('#run').onclick=()=>{const n=performance.now();if(n-clicR<600)return;clicR=n;run()}; // un doble clic no detiene lo que acaba de iniciar
$('#reset').onclick=()=>{halt();clear();buttons()};$('#pause').onclick=()=>{playing=!playing;goto=null;buttons()};
$('#seek').oninput=e=>{playing=false;goto=null;cur=Math.min(+e.target.value,end());$('#msg').textContent='';reached();if(!edited){const a=at(cur);mark(a[I.line],a[I.top])}buttons()};
// ---- Sorteo de la ronda: qué color va en cada lugar. Los que la regla deja fijos no se pueden cambiar ----
function setNotas(s){if(running||playing)stop();queue=null;seed=s;clear();slots();buttons()}
function slots(){$('#slots').className=PISTA;$('#slots').replaceChildren(...D.lugares(seed).map(({v,op},i)=>{const s=el('select',{disabled:!op,onchange:e=>{setNotas(D.cambia(seed,i,e.target.value));$('#slots').querySelectorAll('select')[i].focus()}},...(op||[v]).map(c=>el('option',{value:c,textContent:t.cn[c]})));s.value=v;s.setAttribute('aria-label',t.slot(i+1));const w=el('i');w.style.background=HEX[v];return el('label',{},w,s)}))}
function sorteos(n=5){return D.sorteos(n)}
$('#notas').onclick=()=>{const o=$('#orden'),v=o.hidden;o.hidden=!v;$('#notas').setAttribute('aria-expanded',v);$('#notas').classList.toggle('on',v)};
$('#shuffle').onclick=()=>setNotas(sorteos().find(p=>D.muestra(p).join()!=D.muestra(seed).join()));
$('#ex').onchange=e=>{const v=e.target.value;halt();gone=null;if(v[0]=='m')openMine(+v.slice(2));else if(v[0]=='x'){quit();example(v.slice(2))}};
$$('#tabs button').forEach(b=>b.onclick=()=>{const v=!(b.classList.contains('on')&&abierto());tab(b.dataset.tab);panel(v)});$('#cerrar').onclick=()=>panel(false);
$('#mesa').onclick=()=>{const p=$('#mesap');p.hidden=!p.hidden;$('#mesa').setAttribute('aria-expanded',!p.hidden)};
// el ejemplo completo, con el mismo intento y el mismo orden de notas con los que se comprobó
$('#ver').onclick=()=>{$('#moreb').open=false;halt();quit();panel(false);const v=ver_();example(EX.at(-1)[0]).then(()=>{setNotas(v.seed);$('#nivel').value='1';$('#intento').value=v.intento;ran=false;if(innerWidth<=900)$('#stage').scrollIntoView({behavior:'smooth',block:'center'});when(run)})};
$$('#ltabs button').forEach(b=>b.onclick=()=>left(b.dataset.left));$('#grande').onclick=()=>{grande=!grande;$('#grande').textContent=grande?t.small:t.big;$('#grande').setAttribute('aria-pressed',grande);document.body.classList.toggle('grande',grande);BL.mide()};new ResizeObserver(()=>BL.mide()).observe($('#blo'));
// en celular, la pista e Iniciar se quedan arriba mientras se ve el programa
new IntersectionObserver(E=>document.body.classList.toggle('pega',E.at(-1).isIntersecting),{rootMargin:'-50% 0px -25% 0px'}).observe($('#left'));
$$('#files button[data-file]').forEach(b=>b.onclick=()=>file(b.dataset.file));$('#gofive').onclick=go5;$('#q').oninput=guide;$('#toc').onchange=e=>{const h=$('#g-'+e.target.value);if(h?.tagName=='DETAILS')h.open=true;if(h)irA(h);e.target.value=''};$('#cmd button').onclick=()=>openGuide(cmdk);$('#nguia').onclick=e=>{e.preventDefault();if(K.on){if(K.vivo)return;modo_(false)}openGuide()};addEventListener('keydown',e=>{if(e.key=='F1'){e.preventDefault();openGuide(cmdk)}});
$('#kind').onchange=e=>$('#gx').textContent=words(lang).gx[e.target.value];
$('#intento').onchange=()=>ran=false;$('#nivel').onchange=e=>store.set('nivel',e.target.value);$('#nivel').value=store.get('nivel')||'1';
$('#traces').onchange=e=>{view.setTraces(e.target.checked);$('#key').hidden=!e.target.checked;result()};
const ps=$('#pista');ps.replaceChildren(...PISTAS.map(p=>el('option',{value:p,textContent:p[0].toUpperCase()+p.slice(1)})));ps.value=PISTA;ps.onchange=()=>{halt();try{localStorage.setItem('pista',ps.value)}catch{}dePista(ps.value);location.href=location.pathname+'?pista='+ps.value};
addEventListener('keydown',e=>{if(e.key!='Escape'||e.defaultPrevented||K.on||e.target.closest?.('.CodeMirror,#blo,dialog,#moreb,#name,.blocklyWidgetDiv,.blocklyDropDownDiv'))return;if(hand)setTool(null);else if(abierto()){panel(false);$('#tabs .on')?.focus()}else if(!$('#mesap').hidden)$('#mesa').click()});
$('#lang').onclick=async()=>{lang=lang=='es'?'en':'es';store.set('lang',lang);texts();if(named_)nombres(true);
  // los códigos de la página cambian de idioma; los programas propios no. Las líneas son las mismas, así que el resultado sigue valiendo
  const viejo=cm.getValue(),igual=cfg?.code==viejo;let c=null;if(src?.kind=='ex'){const e=EX.find(q=>q[0]==src.f);try{const r=await fetch('./ejemplos/'+(lang=='en'?'en/'+e[3]:e[0]));if(r.ok)c=fit(await r.text())}catch{}}
  else if(src?.kind=='reto'&&reto){src.name=t.goalr+': '+reto.n[lang];c=fit(codigo(reto,lang))}else if(src?.kind=='guide'&&src.id){const e=guia(lang,leer()).flatMap(s=>s.e).find(e=>e.id==src.id);src.name=t.guide;if(e)c=(usa(e.c)?'':head())+e.c+'\n'}
  if(c&&cm.getValue()==viejo){if(igual)cfg={...cfg,code:c};const s=cm.getScrollInfo().top;put(c);cm.scrollTo(0,s)}list()};
document.addEventListener('pointerdown',e=>{if(!$('#moreb').contains(e.target))$('#moreb').open=false});$('#moreb').onkeydown=e=>{if(e.key=='Escape'){$('#moreb').open=false;$('#moreb summary').focus()}};
$('#save').onclick=()=>{$('#moreb').open=false;const a=el('a',{href:URL.createObjectURL(new Blob([ed.getValue()],{type:'text/x-python'})),download:(ed==cm2?Q.f:name().replace(/[^\w\u00c0-\u017f ()-]/g,'')||'main')+'.py'});a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);if(ed==cm&&usa(cm.getValue()))$('#note').textContent=t.eqtwo(Q.f)};
$('#open').onclick=()=>$('#file').click();$('#file').onchange=async e=>{const f=e.target.files[0];if(f&&/[\0\ufffd]/.test(await f.text()))$('#note').textContent=t.nopy;else if(f){halt();const eqf=/^(equipo|team)\.py$/i.exec(f.name)?.[1].toLowerCase();if(ed==cm2||eqf){const s=await f.text();file('equipo');if(eqf&&eqf!=Q.f){Q=eqf=='team'?EQ.en:EQ.es}setEquipo(s,true)}else{quit();add_(f.name.replace(/\.\w+$/,''),await f.text())}left('prog')}$('#moreb').open=false;e.target.value=''};
$$('#views button').forEach(b=>b.onclick=()=>{$$('#views button').forEach(x=>{x.classList.toggle('on',x==b);x.setAttribute('aria-pressed',x==b)});view.setMode(b.dataset.v)});
cm.on('change',()=>{if(!edited&&!loading){edited=true;mark()}if(!loading)keep();if(!deB&&modo=='b')queueMicrotask(bloques);clearTimeout(lt);lt=setTimeout(()=>{eq();lint()},350)});cm.on('cursorActivity',()=>{num();help()});cm.on('focus',()=>leave=false);cm.on('mousedown',()=>{moved=true;lastAdd=null});cm.on('keydown',()=>lastAdd=null);
cm2.on('change',()=>{if(loading)return;const era=Q.v!=Q.o;Q.v=cm2.getValue();store.set(Q.f,Q.v==Q.o?'':Q.v);if(era!=(Q.v!=Q.o))list();clearTimeout(lt);lt=setTimeout(lint,350)});cm2.on('cursorActivity',()=>{num();help()});cm2.on('focus',()=>leave=false);file('ya');
clear();boot();texts();tab('what');left('prog');const listos=start();addEventListener('hashchange',()=>{if(/^#p=/.test(location.hash))location.reload()});if(location.hash=='#guia'){history.replaceState(null,'',location.pathname);openGuide()}requestAnimationFrame(loop);
// HEAD no pasa por la copia guardada: si falla, lo que se ve es esa copia y puede ser vieja
fetch('index.html',{method:'HEAD',cache:'no-store'}).then(()=>{$('#copia').hidden=true},()=>{$('#copia').hidden=false});
// la copia para usar sin internet espera a que el simulador esté listo: si no, la primera visita descarga todo dos veces a la vez
if('serviceWorker'in navigator){const S=navigator.serviceWorker,copia=()=>S.register('./sw.js').then(()=>S.ready).then(()=>{sinred=true;$('#off').textContent=t.offline}).catch(()=>{});
  if(S.controller)copia();else{const q=setInterval(()=>{if(ready||performance.now()>12e4){clearInterval(q);copia()}},500)}}
