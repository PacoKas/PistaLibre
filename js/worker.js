import { loadPyodide } from 'https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.mjs';
import { Sim,init,loadMat } from './sim.js';
const post=(type,data)=>postMessage({type,data});
let py,mat;
const boot=(async()=>{
  const [p,src,,img]=await Promise.all([loadPyodide(),fetch('../py/pybricks_sim.py').then(r=>r.text()),init(),loadMat()]);mat=img;
  py=p;py.FS.writeFile('/home/pyodide/pybricks_sim.py',src);
  py.setStdout({batched:s=>post('log',{t:globalThis.sim?.t||0,s})});py.setStderr({batched:s=>post('log',{t:globalThis.sim?.t||0,s})});
  post('ready');
})().catch(e=>post('fatal',String(e)));
// de código a bloques
let bl=null;
async function bloques({id,code,equipo,formas,igual}){try{if(!bl){py.FS.writeFile('/home/pyodide/a_bloques.py',await fetch('../py/a_bloques.py').then(r=>r.text()));bl=py.pyimport('a_bloques');bl.prepara(formas)}post('bloques',{id,r:igual!=null?{d:bl.igual(code,igual)}:JSON.parse(bl.pasa(code,equipo))})}catch(e){post('bloques',{id,r:{s:String(e.message||e),ln:0}})}}
onmessage=async({data})=>{
  await boot;if(!py)return;if(data.formas)return bloques(data);
  const sim=globalThis.sim=new Sim(data,post,mat);
  let err=null;
  try{
    py.runPython('import pybricks_sim');post('start');
    py.globals.set('_code',data.code);py.globals.set('_equipo',data.equipo||'');py.globals.set('_team',data.team||'');
    err=py.runPython('import pybricks_sim; pybricks_sim.execute(_code, _equipo, _team)')||null;
  }catch(e){err=String(e.message||e)}
  // al terminar el programa los motores paran y los objetos se asientan
  if(sim.t<119.9)try{if(sim.db?.on)sim.db.halt('hold');else for(const p of[65,66])sim.m[p].halt('hold');for(const p of sim.mots)if(p>66)sim.m[p].halt('hold');sim.run(200)}catch{}
  const sc=sim.final();post('end',{rep:sim.report(),score:sc,t:Math.min(sim.t,120),err});sim.w.free();
};
