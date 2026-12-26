// Editor de bloques: arma los bloques de tabla.js con Blockly y escribe su código Pybricks.
import { TABLA,T1,CATS,LIB } from './tabla.js';
export const BLOCKLY='https://cdn.jsdelivr.net/npm/blockly@12.5.1/';
let B=null,L='en',W=null,al=()=>{},tip=()=>'',eqp=()=>'',DEV=new Map(),quiet=0; // DEV: nombre → m motor, d robot, c sensor, t cronómetro
const X={es:{ini:'configurar el robot',empieza:'al iniciar',nota:'nota: {X}',def:'definir función {N} con parámetros {P}',defp:'Parámetros separados por comas: a, b',fs:'ejecutar {F}',fe:'{F}',par:'ejecutar al mismo tiempo hasta que {W}',all:'terminen todas',race:'termine la primera',lst:'lista',nueva:'Nueva variable',pide:'Nombre de la variable',ok:'Aceptar',no:'Cancelar',pys:'código',tareas:'Puedes poner varios bloques “al iniciar”: corren al mismo tiempo.',sinfun:'Arrastra el bloque para definir una función y escribe su nombre. Después aparecerá aquí.',mas:'Agregar un hueco',menos:'Quitar un hueco'},
en:{ini:'set up the robot',empieza:'when started',nota:'note: {X}',def:'define function {N} with parameters {P}',defp:'Parameters separated by commas: a, b',fs:'run {F}',fe:'{F}',par:'run at the same time until {W}',all:'all finish',race:'the first one finishes',lst:'list',nueva:'New variable',pide:'Variable name',ok:'OK',no:'Cancel',pys:'code',tareas:'You can add several “when started” blocks: they run at the same time.',sinfun:'Drag out the block to define a function and type its name. It will then appear here.',mas:'Add a slot',menos:'Remove a slot'}};
const RES=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield hub print wait range abs round int str min max len Motor ColorSensor DriveBase StopWatch PrimeHub Port Direction Stop Color Button Icon multitask run_task sqrt sin cos radians degrees randint atan2'.split(' '));
const PALABRAS=new Set('False None True and as assert async await break class continue def del elif else except finally for from global if import in is lambda nonlocal not or pass raise return try while with yield'.split(' '));
// un nombre que Python acepta: sin acentos, espacios ni palabras reservadas
export const nombre=s=>{let n=String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().replace(/\W+/g,'_').replace(/^_+(?=\w)|_+$/g,'')||'x';if(/^\d/.test(n))n='n'+n;return(quiet?PALABRAS:RES).has(n)?n+'_':n};
// una variable o función nueva no puede llamarse como un motor, sensor o robot: lo reemplazaría
const nuevoN=s=>{const n=nombre(s);return!quiet&&DEV.has(n)?n+'_':n};
const tx=o=>o[L=='es'?0:1],TIPO={m:['motor','motor'],d:['robot','robot'],c:['sensor','sensor'],t:['reloj','timer']};
const devs=k=>[...DEV].filter(([,t])=>!k||t==k).map(([n])=>n);
// ---- Bloques ----
const lista=k=>function(){const f=this,o=devs(k),v=f?.value_;if(v&&!o.includes(v))o.push(v);for(const e of extra)if(!o.includes(e)&&(!DEV.has(e)||!k))o.push(e);if(!o.length)o.push(tx(TIPO[k||'m']));return o.map(n=>[n,n])};
let extra=new Set(); // nombres que aparecen en un programa sin estar en la configuración, como los datos de una función
class Lista extends Object{}
function campo(h,t){if(Array.isArray(t))return new B.FieldDropdown(t.map(o=>[tx(o),o[2]]));if(t=='N')return new B.FieldTextInput('x',nombre);if(t=='V')return new B.FieldVariable('x');return new B.FieldDropdown(lista(t))}
const deValor=t=>'nsvb'.includes(t);
// pone los textos y los huecos en el orden en que aparecen
function arma(b,s,a){let F=[];const cierra=i=>{for(const[f,n]of F)i.appendField(f,n);F=[]};
  for(const p of s.split(/(\{\w+\})/)){const h=/^\{(\w+)\}$/.exec(p)?.[1];if(!h){const w=p.replace(/^\s*:\s*/,'').trim();if(w)F.push([w]);continue}const t=a[h];
    if(t=='S'){if(F.length)cierra(b.appendDummyInput());b.appendStatementInput(h)}else if(typeof t=='string'&&deValor(t)){const i=b.appendValueInput(h);if(t=='b')i.setCheck('Boolean');cierra(i)}else F.push([campo(h,t),h])}
  if(F.length)cierra(b.appendDummyInput());b.setInputsInline(true)}
const forma=(b,k)=>{if(k=='s'){b.setPreviousStatement(true);b.setNextStatement(true)}else b.setOutput(true,k=='b'?'Boolean':null)};
const SIG=/^(break|continue|return|raise)/;
const boton=(b,s,f,t)=>{const i=new B.FieldImage(`data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'><circle cx='12' cy='12' r='11' fill='white' fill-opacity='.28'/><path d='${s=='+'?'M12 6v12M6 12h12':'M6 12h12'}' stroke='white' stroke-width='2.4' stroke-linecap='round'/></svg>`)}`,24,24,t,()=>{if(b.isInFlyout)return;B.Events.setGroup(true);f();B.Events.setGroup(false)});return i};
function crea(){
  for(const q of TABLA)B.Blocks[q.id]={init(){arma(this,q[L],q.a);forma(this,q.k);this.setStyle(q.c);if(SIG.test(q.py))this.setNextStatement(false);this.setTooltip(()=>tip(q.py)||'')}};
  const D=(id,c,init,o={})=>B.Blocks[id]={init(){init.call(this);this.setStyle(c)},...o};
  D('ini','ini',function(){this.appendDummyInput().appendField(X[L].ini);this.setNextStatement(true);this.setDeletable(false)});
  D('empieza','ini',function(){this.appendDummyInput().appendField(X[L].empieza);this.setNextStatement(true);this.setTooltip(X[L].tareas)});
  D('num','num',function(){this.appendDummyInput().appendField(new B.FieldNumber(0),'N');this.setOutput(true,null)});
  D('txt','num',function(){this.appendDummyInput().appendField(new B.FieldTextInput(''),'T');this.setOutput(true,null)});
  D('dev','conf',function(){this.appendDummyInput().appendField(new B.FieldDropdown(lista('')),'N');this.setOutput(true,null)});
  D('dato','var',function(){this.appendDummyInput().appendField(new B.FieldVariable('x'),'V');this.setOutput(true,null)});
  D('nota','nota',function(){const f=new B.FieldTextInput('');f.maxDisplayLength=70;this.appendDummyInput().appendField(X[L].nota.replace('{X}','')).appendField(f,'X');forma(this,'s')});
  D('pye','pyt',function(){const f=new B.FieldTextInput('0');f.maxDisplayLength=60;this.appendDummyInput().appendField(X[L].pys).appendField(f,'X');this.setOutput(true,null)});
  // varias líneas de Python; + y − agregan o quitan una
  D('pys','pyt',function(){this.n=0;this.appendDummyInput('T').appendField(X[L].pys).appendField(boton(this,'-',()=>this.pone(this.n-1),X[L].menos)).appendField(boton(this,'+',()=>this.pone(this.n+1),X[L].mas));forma(this,'s');this.setInputsInline(false);this.pone(1)},
    {pone(n){n=Math.max(1,n);while(this.n<n){const f=new B.FieldTextInput('');f.maxDisplayLength=64;this.appendDummyInput('R'+this.n).appendField(f,'X'+this.n);this.n++}while(this.n>n)this.removeInput('R'+--this.n)},saveExtraState(){return{n:this.n}},loadExtraState(s){this.pone(s.n)}});
  D('lst','lis',function(){this.n=0;this.appendDummyInput('T').appendField(X[L].lst).appendField(boton(this,'-',()=>this.pone(this.n-1),X[L].menos)).appendField(boton(this,'+',()=>this.pone(this.n+1,1),X[L].mas));this.setOutput(true,null);this.setInputsInline(true);this.pone(0)},
    {pone(n,s){n=Math.max(0,n);while(this.n<n){const i=this.appendValueInput('A'+this.n++);if(s)i.setShadowDom(B.utils.xml.textToDom('<shadow type="num"><field name="N">0</field></shadow>'))}while(this.n>n)this.removeInput('A'+--this.n)},saveExtraState(){return{n:this.n}},loadExtraState(s){this.pone(s.n)}});
  D('par','con',function(){this.n=0;const[a]=X[L].par.split('{W}');this.appendDummyInput('T').appendField(a).appendField(new B.FieldDropdown([[X[L].all,'all'],[X[L].race,'race']]),'W').appendField(boton(this,'-',()=>this.pone(this.n-1),X[L].menos)).appendField(boton(this,'+',()=>this.pone(this.n+1),X[L].mas));forma(this,'s');this.pone(2)},
    {pone(n){n=Math.max(2,Math.min(4,n));while(this.n<n)this.appendStatementInput('S'+this.n++);while(this.n>n)this.removeInput('S'+--this.n)},saveExtraState(){return{n:this.n}},loadExtraState(s){this.pone(s.n)}});
  D('def','fun',function(){arma(this,X[L].def.replace('{P}',''),{N:'N'});this.getField('N').setValidator(nuevoN);this.inputList[0].appendField(new B.FieldTextInput('',v=>partes(v).map(s=>{const[n,d]=s.split(/=(.*)/s);return nombre(n)+(d?.trim()?'='+d.trim():'')}).filter((s,i,L)=>L.findIndex(q=>sinval(q)==sinval(s))==i).join(', ')),'P');this.appendStatementInput('S');this.setTooltip(X[L].defp)});
  const call={saveExtraState(){return{f:this.f,p:this.p}},loadExtraState(s){this.pone(s.f,s.p)},pone(f,p){this.f=f;this.p=p;this.setFieldValue(f,'F');for(let i=0;i<p.length;i++){const n='A'+i;let q=this.getInput(n);if(!q){q=this.appendValueInput(n).appendField(' ','P'+i);if(!this.isInsertionMarker()&&!quiet)q.setShadowDom(B.utils.xml.textToDom('<shadow type="num"><field name="N">0</field></shadow>'))}this.setFieldValue(p[i]||' ','P'+i)}for(let i=p.length;this.getInput('A'+i);i++)this.removeInput('A'+i)}};
  for(const k of['fs','fe'])D(k,'fun',function(){this.f='';this.p=[];const v=X[L][k].replace('{F}','').trim(),i=this.appendDummyInput('T');if(v)i.appendField(v);i.appendField(new B.FieldLabelSerializable(''),'F');forma(this,k=='fs'?'s':'e');this.setInputsInline(true)},call)}
// ---- Código ----
const ATOMO=/^(await )?-?[\w.]+$|^"[^"]*"$|^(await )?[\w.]+\([^()]*\)$|^\[[^\[\]]*\]$|^[\w.]+\([^()]*\)(\.\w+|\[\w+\])$/;
export function codigo(ws=W){let as=false,scope=null;const S=[],V=b=>{quiet++;const n=nombre(b.getField('V').getVariable()?.getName()||'x');quiet--;return n};
  const top=ws.getTopBlocks(true),on=b=>b&&b.isEnabled(),starts=top.filter(b=>b.type=='empieza'&&b.getNextBlock()),defs=top.filter(b=>b.type=='def'),ini=top.find(b=>b.type=='ini');
  as=starts.length>1||[...starts,...defs].some(b=>b.getDescendants(false).some(q=>on(q)&&(q.type=='par'||/^py/.test(q.type)&&q.inputList.some(i=>i.fieldRow.some(f=>/^X/.test(f.name)&&/\bawait\b/.test(f.getValue()))))));
  const M0=defs.some(d=>/^main\d*$/.test(d.getFieldValue('N')))?'program':'main';
  // variables que asigna y usa cada función o tarea, para saber cuáles van con global
  const ambito=(id,p=[],padre=null)=>{const s={id,p:new Set(p),w:new Set(),u:new Set(),padre};S.push(s);return s},pone=n=>{scope.w.add(n);scope.u.add(n)},usa=n=>scope.u.add(n),crudo=s=>{for(const m of s.replace(/"[^"]*"|'[^']*'/g,'').replace(/#.*/,'').replace(/([(,]\s*)[\p{L}_][\p{L}\d_]*\s*=(?!=)/gu,'$1').matchAll(/(?<![\p{L}\d_.])[\p{L}_][\p{L}\d_]*/gu))usa(m[0]);const m=/^\s*(?:for\s+)?([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)*)\s*(?:(?:[-+*/%]|\/\/|\*\*)?=(?!=)|in\b)/.exec(s);if(m)m[1].split(',').forEach(n=>pone(n.trim()))};
  const suelto=(p,i,n)=>/(^|[(,=[]\s*|^(if|while|return|print) |\bin )$/.test(p.slice(0,i))&&/^\s*($|[),:\]])/.test(p.slice(i+n)); // no necesita paréntesis
  const val=(b,h,d='0')=>{const q=b.getInputTargetBlock(h);return on(q)?expr(q):d};
  const llena=(b,t,p)=>{const f=T1[b.type];return p.replace(/~/g,()=>as?'await ':'').replace(/\{(\w+)\}/g,(m,h,i,all)=>{const t=f.a[h];if(Array.isArray(t)||'mdctN'.includes(t))return b.getFieldValue(h);if(t=='V')return V(b);const v=val(b,h,t=='b'?'False':t=='s'?'""':'0');return ATOMO.test(v)&&!(v[0]=='-'&&/\*\* *$|- *$/.test(all.slice(0,i)))||suelto(all,i,m.length)?v:`(${v})`})};
  const texto=s=>JSON.stringify(s);
  function expr(b){const f=T1[b.type];if(f){let p=as&&f.pa||f.py;if(/, wait=False\)$/.test(p))p=p;return llena(b,f,p)}
    if(b.type=='num')return String(b.getFieldValue('N'));if(b.type=='txt')return texto(b.getFieldValue('T'));if(b.type=='dev')return usa(b.getFieldValue('N')),b.getFieldValue('N');if(b.type=='dato'){const n=V(b);usa(n);return n}
    if(b.type=='pye'){const s=b.getFieldValue('X').trim()||'0';crudo(s);return s}if(b.type=='lst')return'['+Array.from({length:b.n},(_,i)=>val(b,'A'+i)).join(', ')+']';if(b.type=='fe')return llama(b);return'0'}
  const propias=new Set(defs.map(d=>d.getFieldValue('N')));
  const llama=b=>`${as&&propias.has(b.f)?'await ':''}${b.f}(${b.p.map((_,i)=>val(b,'A'+i)).join(', ')})`;
  // instrucciones: [texto, bloque]
  function seq(b,pad){const O=[];for(;b;b=b.getNextBlock())if(on(b))O.push(...uno(b,pad));return O}
  const dentro=(b,h,pad)=>{const O=seq(b.getInputTargetBlock(h),pad);return O.some(l=>!/^\s*#/.test(l[0]))?O:[...O,[pad+'pass',b.id]]};
  let tarea=0;
  function uno(b,pad){const id=b.id,f=T1[b.type],c=b.data&&b.data!='null'?'  # '+b.data:'',O=[];
    if(f){if(b.type=='pon'||b.type=='suma'||f.a.V=='V')pone(V(b));let p=f.py.split('\n').map(l=>/wait=False/.test(b.getFieldValue('W')||'')?l.replace('~',''):l);
      if(b.type=='sino'){O.push([pad+llena(b,f,p[0])+c,id],...dentro(b,'S',pad+'    '));const e=b.getInputTargetBlock('E');if(on(e)&&!e.getNextBlock()&&['si','sino'].includes(e.type)&&!e.data){const Q=uno(e,pad);Q[0][0]=pad+'el'+Q[0][0].slice(pad.length);O.push(...Q)}else O.push([pad+'else:',id],...dentro(b,'E',pad+'    '));return O}
      for(const l of p){const h=/^\s*\{(S|E)\}$/.exec(l)?.[1];if(h)O.push(...dentro(b,h,pad+'    '));else O.push([pad+llena(b,f,l)+(O.length?'':c),id])}
      return O}
    if(b.type=='nota')return b.getFieldValue('X').trim()?[[pad+'# '+b.getFieldValue('X').trim(),id]]:[];
    if(b.type=='pys'){const R=Array.from({length:b.n},(_,i)=>b.getFieldValue('X'+i)??'');R.forEach(crudo);return R.map((l,i)=>[l.trim()?pad+l.trimEnd()+(i?'':c):'',id])}
    if(b.type=='fs')return[[pad+llama(b)+c,id]];
    if(b.type=='par'){const N=[],yo=scope;for(let i=0;i<b.n;i++){const n='task'+ ++tarea;N.push(n+'()');scope=ambito(n,[],yo);const Q=dentro(b,'S'+i,pad+'    '),u=Q.length==1&&/^\s*await ([^#]+)$/.exec(Q[0][0]);if(u){N[N.length-1]=u[1];tarea--;S.splice(S.indexOf(scope),1);scope.u.forEach(x=>yo.u.add(x))}else O.push([`${pad}async def ${n}():`,id],[scope,pad+'    '],...Q);scope=yo}O.push([`${pad}await multitask(${N.join(', ')}${b.getFieldValue('W')=='race'?', race=True':''})${c}`,id]);return O}
    return[]}
  const base=scope=ambito('');const conf=seq(ini?.getNextBlock(),'');
  // si una función usa una variable como valor inicial de un dato, esa variable se escribe antes que la función
  const pide=new Set(defs.flatMap(d=>partes(d.getFieldValue('P')).flatMap(s=>s.includes('=')?s.slice(s.indexOf('=')).match(/[A-Za-z_]\w*/g)||[]:[]))),pre=[];let desde=starts[0]?.getNextBlock();
  if(pide.size){let u=null;for(let b=desde;b;b=b.getNextBlock())if(b.type=='pon'&&on(b)&&pide.has(V(b)))u=b;if(u){for(let b=desde;;b=b.getNextBlock()){if(on(b))pre.push(...uno(b,''));if(b==u)break}if(pre.some(l=>/\bawait\b/.test(l[0])))pre.length=0;else desde=u.getNextBlock()}}
  const sigue=(s,i)=>i?s.getNextBlock():desde;
  const cuerpos=defs.map(d=>{const p=partes(d.getFieldValue('P'));scope=ambito(d.getFieldValue('N'),p.map(sinval));return[['',null],['',null],[`${as?'async ':''}def ${scope.id}(${p.join(', ')}):${d.data?'  # '+d.data:''}`,d.id],[scope,'    '],...dentro(d,'S','    ')]});
  let main=[];
  if(!as){scope=base;main=starts.flatMap((s,i)=>seq(sigue(s,i),''))}
  else{const M=starts.map((s,i)=>{scope=ambito(starts.length>1?M0+(i+1):M0);return[['',null],['',null],[`async def ${scope.id}():`,s.id],[scope,'    '],...(q=>q.some(l=>typeof l[0]!='string'||!/^\s*#/.test(l[0]))?q:[...q,['    pass',s.id]])(seq(sigue(s,i),'    '))]});main=M.flat();
    if(starts.length>1)main.push(['',null],['',null],[`async def ${M0}():`,null],[`    await multitask(${starts.map((_,i)=>`${M0}${i+1}()`).join(', ')})`,null]);main.push(['',null],['',null],[`run_task(${M0}())`,null])}
  // global: lo que una función cambia y también se usa fuera de ella
  const glob=s=>{const dato=n=>{for(let q=s;q;q=q.padre)if(q.p.has(n))return true};return[...s.w].filter(n=>!s.p.has(n)&&!dato(n)&&S.some(o=>o!=s&&!o.p.has(n)&&(o==base&&o.u.has(n)||(as?o.u.has(n):o.u.has(n)&&!o.w.has(n)))))};
  const fuera=O=>O.flatMap(l=>typeof l[0]=='string'?[l]:(g=>g.length?[[`${l[1]}global ${g.join(', ')}`,null]]:[])(glob(l[0])));
  let R=[...conf,...(pre.length?[['',null],...pre]:[]),...cuerpos.flat(),...(cuerpos.length&&!as?[['',null]]:[]),['',null],...main];R=fuera(R);
  const todo=R.map(l=>l[0]).join('\n').replace(/"(?:[^"\\]|\\.)*"|#.*/g,''),I=LIB.map(([m,n])=>[m,n.split(' ').filter(x=>new RegExp(`(?<![\\w.])${x}\\b`).test(todo)&&!S.some(s=>s.w.has(x)))]).filter(q=>q[1].length).map(([m,n])=>[`from ${m} import ${n.join(', ')}`,null]);
  R=[...I,['',null],...R];while(R.length&&!R.at(-1)[0])R.pop();
  R=R.filter((l,i)=>l[0]||R[i-1]?.[0]||R[i-2]?.[0]);return{code:R.map(l=>l[0]).join('\n')+'\n',ids:R.map(l=>l[1])}}
// ---- Menú de bloques ----
const sombra=v=>typeof v=='number'?{shadow:{type:'num',fields:{N:v}}}:{shadow:{type:'txt',fields:{T:v}}};
const RICO={'#colores':()=>({block:{type:'lst',extraState:{n:4},inputs:Object.fromEntries(['RED','GREEN','BLUE','NONE'].map((k,i)=>['A'+i,{block:{type:'ccol',fields:{K:k}}}]))}}),'#notas':()=>({block:{type:'lst',extraState:{n:3},inputs:Object.fromEntries(['C4/4','E4/4','G4/2'].map((k,i)=>['A'+i,sombra(k)]))}}),'#dist':()=>({block:{type:'dist',fields:{R:dev1('d')}}}),'#refl':()=>({block:{type:'refl',fields:{C:dev1('c',/piso|floor/)}}})};
const dev1=(k,r)=>{const o=devs(k);return r&&o.find(n=>r.test(n))||o[0]||tx(TIPO[k])};
function muestra(q){const F={},I={};for(const[h,t]of Object.entries(q.a)){let d=q.d[h];if(Array.isArray(d))d=tx(d);if(t=='N'){let n=d,i=2;while(DEV.has(n))n=d+i++;F[h]=n}else if(t=='m'&&q.c=='mot')F[h]=dev1('m',/claw|pinza/);else if('mdct'.includes(t)){const o=devs(t),i=h=='R'&&q.id=='base'?1:0;F[h]=q.id=='base'?o[i]||dev1(t):dev1(t)}else if(Array.isArray(t)){if(d)F[h]=d}else if(d!=null)I[h]=RICO[d]?.()||sombra(d);else if(t=='n')I[h]=sombra(0)}return{kind:'block',type:q.id,fields:F,inputs:I}}
const rot=text=>({kind:'label',text});
function menu(c){const M=TABLA.filter(q=>q.c==c&&!q.oculto).map(muestra),u=t=>({kind:'block',type:t});
  if(c=='conf')return M;if(c=='con')return[u('empieza'),...M,u('par'),{...u('nota'),fields:{X:''}}];if(c=='pyt')return[u('pys'),u('pye'),{...u('nota'),fields:{X:''}}];
  if(c=='var'){const v=W.getVariableMap().getAllVariables();return[{kind:'button',text:X[L].nueva,callbackKey:'nueva'},...(v.length?[...v.map(x=>({kind:'block',type:'dato',fields:{V:{id:x.getId()}}})),...M.map(m=>({...m,fields:{V:{id:v[0].getId()}}}))]:[])]}
  if(c=='lis')return[{kind:'block',type:'lst',extraState:{n:3},inputs:{A0:sombra(1),A1:sombra(2),A2:sombra(3)}},...M];
  if(c=='fun'){const D=W.getBlocksByType('def'),l=(d,t)=>{return usar(d.getFieldValue('N'),d.getFieldValue('P'),t)};return[{...u('def'),fields:{N:libre(L=='es'?'mi_funcion':'my_function')}},...(D.length?[]:[rot(X[L].sinfun)]),...D.map(d=>l(d,'fs')),...[...eqp().matchAll(/^def (\w+)\(([^)]*)\)/gm)].map(m=>usar(m[1],m[2],'fs')),...D.filter(d=>d.getDescendants(false).some(q=>q.type=='regresa')).map(d=>l(d,'fe')),...M]}
  if(c=='sen')return M;return M}
// datos de una función: "a, b=5". El que trae = se puede dejar sin llenar
function partes(s){const O=[];let k=0,t='';for(const c of s||''){if('([{'.includes(c))k++;if(')]}'.includes(c))k--;if(c==','&&!k){O.push(t);t=''}else t+=c}return[...O,t].map(s=>s.trim()).filter(Boolean)}
const sinval=s=>s.split('=')[0].trim();
// bloque para usar una función: los datos con un número inicial ya lo traen puesto, y los demás opcionales se omiten
function usar(f,P,type){const L=partes(P),k=L.findIndex(s=>s.includes('=')&&!/=\s*-?[\d.]+$/.test(s)),p=k<0?L:L.slice(0,k);return{kind:'block',type,extraState:{f,p:p.map(sinval)},inputs:Object.fromEntries(p.map((s,i)=>['A'+i,s.includes('=')?sombra(+s.split('=')[1]):/claw|pinza/.test(s)&&devs('m').length?{block:{type:'dev',fields:{N:dev1('m',/claw|pinza/)}}}:sombra(0)]))}}
const libre=n=>{const o=new Set(W.getBlocksByType('def').map(d=>d.getFieldValue('N')));let k=n,i=2;while(o.has(k))k=n+i++;return k};
// ---- Ventana ----
const carga=s=>new Promise((ok,no)=>{const e=Object.assign(document.createElement('script'),{src:s,onload:ok,onerror:no,crossOrigin:'anonymous'});document.head.append(e)});
const MSG={};
// una sola carga aunque se pida varias veces mientras llega: con dos copias de la librería, abrir una lista falla y el bloque se queda pegado
let libp=null;const lib=()=>libp??=trae().catch(e=>{libp=null;throw e});
async function trae(){await carga(BLOCKLY+'blockly_compressed.js');for(const l of['en','es']){window.Blockly_=window.Blockly;await carga(BLOCKLY+`msg/${l}.js`);MSG[l]={...window.Blockly.Msg}}B=window.Blockly}
function tema(){const E={},c={},k=(n,h)=>E[n]={colourPrimary:h,colourSecondary:B.utils.colour.blend('#ffffff',h,.25),colourTertiary:B.utils.colour.blend('#000000',h,.28)};for(const[id,,,h]of CATS)k(id,h),c[id]={colour:h};E.ini={colourPrimary:'#d01f2a',colourSecondary:'#e4606a',colourTertiary:'#8f1119',hat:'cap'};E.fun.hat='';E.num={colourPrimary:'#ffffff',colourSecondary:'#ffffff',colourTertiary:'#b5c6d2'};E.nota={colourPrimary:'#6b5a12',colourSecondary:'#8d7a2c',colourTertiary:'#4b3f0c'};
  return B.Theme.defineTheme('pista'+Date.now(),{base:B.Themes.Zelos||B.Themes.Classic,blockStyles:E,categoryStyles:c,fontStyle:{family:'"Hanken Grotesk Variable","Segoe UI",sans-serif',weight:'500',size:11},componentStyles:{workspaceBackgroundColour:'#ffffff',toolboxBackgroundColour:'#fafaf8',toolboxForegroundColour:'#171717',flyoutBackgroundColour:'#f4f4f2',flyoutOpacity:1,scrollbarColour:'#bdbdb7',insertionMarkerColour:'#171717',insertionMarkerOpacity:.3}})}
function pregunta(m,v,cb){const d=document.createElement('dialog');d.className='pide';const f=document.createElement('form');f.method='dialog';const l=document.createElement('label'),i=Object.assign(document.createElement('input'),{type:'text',value:v||''}),a=Object.assign(document.createElement('button'),{className:'main',textContent:X[L].ok,value:'ok'}),c=Object.assign(document.createElement('button'),{type:'button',textContent:X[L].no});l.append(m,i);const r=document.createElement('div');r.append(a,c);f.append(l,r);d.append(f);document.body.append(d);c.onclick=()=>d.close('');d.onclose=()=>{d.remove();cb(d.returnValue=='ok'&&i.value.trim()?i.value.trim():null)};d.showModal();i.select()}
// apunta los nombres de la configuración
function nombres(j){DEV=new Map();for(const m of(eqp()||'').matchAll(/^(\w+)\s*=\s*(Motor|ColorSensor|DriveBase|StopWatch)\(/gm))DEV.set(m[1],{Motor:'m',ColorSensor:'c',DriveBase:'d',StopWatch:'t'}[m[2]]);const k=Object.fromEntries(TABLA.filter(q=>q.dev).map(q=>[q.id,q.dev]));if(j){extra=new Set();const v=o=>{if(!o||typeof o!='object')return;if(k[o.type])DEV.set(o.fields?.N,k[o.type]);const a=T1[o.type]?.a;if(a)for(const[h,t]of Object.entries(a))if('mdct'.includes(t)&&o.fields?.[h])extra.add(o.fields[h]);if(o.type=='dev')extra.add(o.fields.N);for(const x of Object.values(o))v(x)};v(j.blocks);for(const n of DEV.keys())extra.delete(n)}
  else for(const b of W.getAllBlocks(false))if(k[b.type])DEV.set(b.getFieldValue('N'),k[b.type])}
let ini0=null; // cómo escribe el editor el programa recién abierto: si no cambia, el código se queda como estaba
export const solo=()=>{if(ini0==null)return false;const s=ini0==codigo().code;if(!s)ini0=null;return s};
function cambio(e){if(quiet||e.isUiEvent)return;const DV=TABLA.filter(q=>q.dev).map(q=>q.id);
  if(e.type==B.Events.BLOCK_CHANGE&&e.element=='field'){const b=W.getBlockById(e.blockId);
    // al cambiar el nombre de un motor, sensor o función, cambia en todos los bloques que lo usan
    if(b&&DV.includes(b.type)&&e.name=='N'){nombres();if(!DEV.has(e.oldValue))for(const q of W.getAllBlocks(false))for(const i of q.inputList)for(const f of i.fieldRow)if(f instanceof B.FieldDropdown&&f.getValue()==e.oldValue&&(q.type=='dev'||'mdct'.includes(T1[q.type]?.a[f.name]))){f.getOptions(false);f.setValue(e.newValue)}}
    if(b?.type=='def'){const f=b.getFieldValue('N'),P=partes(b.getFieldValue('P')),p=P.map(sinval),min=P.filter(s=>!s.includes('=')).length,v=e.name=='N'?e.oldValue:f;for(const n of p)if(!W.getVariableMap().getAllVariables().some(x=>x.getName()==n))W.getVariableMap().createVariable(n);for(const q of[...W.getBlocksByType('fs'),...W.getBlocksByType('fe')])if(q.f==v)q.pone(f,p.slice(0,Math.max(min,q.p.length)))}}
  else if([B.Events.BLOCK_CREATE,B.Events.BLOCK_DELETE].includes(e.type))nombres();
  avisa()}
// mientras se arrastra un bloque no se escribe el código, no se recarga y no se mueve la vista
const moviendo=()=>!!W?.isDragging();
const avisa=()=>{clearTimeout(cambio.t);cambio.t=setTimeout(()=>moviendo()?avisa():al(),120)};
// el navegador a veces no avisa que se soltó el botón (fuera de la ventana, al cambiar de programa): aquí se suelta el bloque
const suelta=e=>{if(moviendo())document.dispatchEvent(new PointerEvent('pointerup',{bubbles:true,pointerId:e?.pointerId??dedo.id,pointerType:e?.pointerType||dedo.t,isPrimary:true,clientX:e?.clientX??dedo.x,clientY:e?.clientY??dedo.y}))};
const dedo={id:1,t:'mouse',x:0,y:0};
addEventListener('pointermove',e=>{if(!e.isTrusted&&!e.pointerId||!moviendo())return;if(e.pointerType=='mouse'&&!e.buttons){e.stopPropagation();suelta(e)}else Object.assign(dedo,{id:e.pointerId,t:e.pointerType,x:e.clientX,y:e.clientY})},true);
addEventListener('blur',()=>suelta());document.addEventListener('visibilitychange',()=>{if(document.hidden)suelta()});
// espera a que se suelte el bloque
export const libreYa=async()=>{while(moviendo())await new Promise(r=>setTimeout(r,60))};
export const abierto=()=>W;
export const muestras=()=>TABLA.filter(q=>!q.oculto).map(q=>[q,muestra(q)]);
// de una en una; si otra llamada ya la abrió en este idioma, se usa esa
let fila=Promise.resolve();
export const abre=(...a)=>fila=fila.catch(()=>{}).then(()=>abre_(...a));
async function abre_(host,lang,o){await lib();if(W&&L==lang&&W.getParentSvg().parentNode?.isConnected&&host.contains(W.getParentSvg()))return W;al=o.cambia;tip=o.ayuda;eqp=o.equipo||eqp;L=lang;B.setLocale(MSG[lang]);B.dialog.setPrompt((m,v,cb)=>pregunta(m,v,n=>cb(n&&nuevoN(n))));crea();let j=null;if(W){j=json();W.dispose()}
  for(const k of['blockInline','blockComment','blockDisable'])if(B.ContextMenuRegistry.registry.getItem(k))B.ContextMenuRegistry.registry.unregister(k); // no pasan al código; para comentar está el bloque “nota”
  W=B.inject(host,{renderer:'zelos',theme:tema(),media:BLOCKLY+'media/',sounds:false,trashcan:true,zoom:{controls:true,wheel:false,startScale:.72,minScale:.35,maxScale:1.4,pinch:true},move:{scrollbars:true,drag:true,wheel:true},grid:{spacing:28,length:2,colour:'#e3e3df'},toolbox:{kind:'categoryToolbox',contents:CATS.map(([id,es,en])=>({kind:'category',name:lang=='es'?es:en,categorystyle:id,custom:'C_'+id}))}});
  for(const[id]of CATS)W.registerToolboxCategoryCallback('C_'+id,()=>menu(id));W.registerButtonCallback('nueva',()=>pregunta(X[L].pide,'',n=>{if(!n)return;n=nuevoN(n);if(!W.getVariableMap().getAllVariables().some(v=>v.getName()==n))W.getVariableMap().createVariable(n);W.refreshToolboxSelection()}));
  W.addChangeListener(B.Events.disableOrphans);W.addChangeListener(cambio);W.addChangeListener(e=>{if(e.type==B.Events.SELECTED)o.elige?.(e.newElementId?T1[W.getBlockById(e.newElementId)?.type]?.py:null)});if(j)pon(j);return W}
export const json=()=>B.serialization.workspaces.save(W);
// las funciones se acomodan a la derecha del programa, una debajo de otra
function acomoda(){const T=W.getTopBlocks(false),i=T.find(b=>b.type=='ini'),r=b=>b.getBoundingRectangleSurface?.call(b)||b.getBoundingRectangle();let y=24,x=24;for(const b of T.filter(b=>['ini','empieza'].includes(b.type))){const R=stackH(b);b.moveTo(new B.utils.Coordinate(24,y));y+=R[1]+36;x=Math.max(x,R[0])}let y2=24;for(const b of T.filter(b=>b.type=='def')){b.moveTo(new B.utils.Coordinate(x+90,y2));y2+=stackH(b)[1]+36}}
const stackH=b=>{const h=b.getHeightWidth();return[h.width,h.height]};
export function pon(j,orden){quiet++;try{nombres(j);ini0=null;B.serialization.workspaces.load(j,W,{recordUndo:false});nombres();if(orden)acomoda();W.clearUndo();ini0=codigo().code}finally{setTimeout(()=>{quiet--},60)}
  B.svgResize(W);const b=W.getTopBlocks(true).find(b=>b.type=='empieza')||W.getTopBlocks(true)[0];if(b){const p=b.getRelativeToSurfaceXY();W.scroll(20-(p.x-20)*W.scale,20-(p.y-24)*W.scale)}}
export const mide=()=>{if(W&&!moviendo())B.svgResize(W)};
// línea del código → bloque, para un programa recién pasado de código a bloques
export function lineas(j,n){const M=[];const v=b=>{for(;b;b=b.next?.block){const m=/^L(\d+)_/.exec(b.id);if(m&&+m[1])for(let i=0;i<(b.type=='pys'?b.extraState.n:1);i++)M[+m[1]-1+i]=b.id;for(const[k,i]of Object.entries(b.inputs||{}))if(/^(S|E)\d*$/.test(k))v(i.block)}};for(const b of j.blocks.blocks)v(b);for(let i=1;i<n;i++)M[i]??=M[i-1];return M}
let ult=null,malo=null;
// marca el bloque que se está ejecutando; si no se ve, lo trae a la vista
// texto corto de un bloque, para nombrarlo en los avisos
export const texto=id=>{const b=W?.getBlockById(id);if(!b)return'';const s=b.toString(40).replace(/\s+/g,' ').trim();return s.length>44?s.slice(0,42).trim()+'…':s};
export function marca(id,mal){if(!W)return;if(ult!=id||mal){W.highlightBlock(null);if(id)W.highlightBlock(id)}ult=id;if(malo){malo.getSvgRoot?.()?.classList.remove('malo');malo=null}const b=id&&W.getBlockById(id);if(!b)return;if(mal){malo=b;b.getSvgRoot().classList.add('malo')}if(!moviendo())ver(b)}
function ver(b){const r=b.getSvgRoot().getBoundingClientRect(),v=W.getParentSvg().getBoundingClientRect(),y=r.top;if(y<v.top+10||y>v.bottom-40||r.left>v.right-60||r.left<v.left+70){const p=b.getRelativeToSurfaceXY();W.scroll(20-(p.x-20)*W.scale,v.height/3-p.y*W.scale)}}
export function elige(id){const b=W?.getBlockById(id);if(b){W.centerOnBlock(id,true);B.common.setSelected(b)}}
export const cierra=()=>W?.hideChaff();
