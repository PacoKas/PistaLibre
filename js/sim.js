// Física 3D del reto. Pasos fijos de 5 ms: mismo código, mismas notas y mismo intento dan el mismo resultado.
// El choque y la gravedad los hace Rapier; el agarre de las llantas, los motores y los sensores están aquí y en motor.js.
import RAPIER from 'https://cdn.jsdelivr.net/npm/@dimforge/rapier3d-compat@0.14.0/rapier.es.js';
import { W,H,ROBOT0,HSV,makeObjects,rng } from './field.js';
import { D,suma } from './pista.js';
import { reasons } from './porque.js';
import { boxes } from './piezas.js';
import { words,nameOf } from './diag.js';
import { Motor,MEDIUM,Control,DT } from './motor.js';
import { TIPICO,PUERTOS } from './perfil.js';
import { cuerpo } from './cuerpos.js';
import { LADO,deLado,borde,dePiso,mezcla,mancha,brillo,lecturas,malAlto } from './sensores.js';
export { DT };export const LIMIT=120;
// Dónde están los sensores, en mm desde el centro del eje: [adelante, izquierda]
export const ROBOT={eye:[LADO[0],-LADO[2]],line:[56,12],range:90};
// Las pinzas: un engrane de 24 dientes mueve a uno de 40, así que el brazo gira 24/40 de lo que gira el motor. 0 del motor = brazos abiertos
export const PINZA={abre:65,paso:24/40,min:-36.5,max:92};
const U=.01,D2R=Math.PI/180,clamp=(v,m)=>Math.max(-m,Math.min(m,v)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
// lomitas de la lona y zonas más o menos resbalosas: ruido suave, siempre igual en el mismo punto. De -1 a 1
const NOISE=(()=>{const r=rng(4242);return Float32Array.from({length:4096},()=>r()*2-1)})();
const bump=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j,s=u*u*(3-2*u),t=v*v*(3-2*v),n=(a,b)=>NOISE[(a&63)*64+(b&63)];return(n(i,j)*(1-s)+n(i+1,j)*s)*(1-t)+(n(i,j+1)*(1-s)+n(i+1,j+1)*s)*t};
let ready;export const init=()=>ready??=RAPIER.init();
// la pista oficial a media escala: es lo que ve el sensor de piso
export const loadMat=async()=>{const r=await fetch(new URL("../"+D.img,import.meta.url));if(!r.ok)throw Error('falta la pista');const b=await createImageBitmap(await r.blob()),c=new OffscreenCanvas(1181,571),x=c.getContext('2d',{willReadFrequently:true});x.drawImage(b,0,0,1181,571.5);return x.getImageData(0,0,1181,571)};
// posición de los brazos: 0 abierta, 90 cerrada
const ARMS=[{x:56,z:44,dir:1},{x:-56,z:44,dir:-1}];
// ángulo de los brazos hacia afuera, según el motor. Hacia el positivo del motor se abren
const armAng=raw=>(PINZA.abre+raw*PINZA.paso)*D2R,yawq=a=>({x:0,y:Math.sin(a/2),z:0,w:Math.cos(a/2)});
const rot=(q,v)=>{const x=q.y*v[2]-q.z*v[1],y=q.z*v[0]-q.x*v[2],z=q.x*v[1]-q.y*v[0];return[v[0]+2*(q.w*x+q.y*z-q.z*y),v[1]+2*(q.w*y+q.z*x-q.x*z),v[2]+2*(q.w*z+q.x*y-q.y*x)]};
const yaw=q=>{const f=rot(q,[1,0,0]);return Math.atan2(-f[2],f[0])};

// La goma de la llanta se aplasta con el peso (N/m). Con goma dura, una pieza mal agarrada que roza el piso dejaba al robot sin tracción.
// HUNDE compensa lo que baja, para que la altura del robot no cambie
const GOMA=4000,HUNDE=.45;
// Fricción de la punta de la pinza con las piezas. Es estimada: plástico con plástico. Con 1 el robot se quedaba colgado de la nota
const AGARRE=.45;
// Qué tanto ceden engranes, ejes y vigas de cada brazo (N·m por radián) y qué tanto amortiguan. Estimado
const RIGIDO=1.6,AMORT=.018;

export class Sim{
  // op: {seed: notas, intento: suerte de esta corrida, nivel: 0 perfecto, 1 real, 2 difícil, perfil}
  constructor(op,emit,mat){
    const{seed=1,intento=1,nivel=1,pose}=op,S0=pose?{x:pose[0],y:pose[1],a:pose[2]*D2R}:{x:ROBOT0.x,y:ROBOT0.y,a:ROBOT0.a*D2R},P={...TIPICO,...op.perfil},K=this.K=cuerpo(P),puertos=this.puertos=P.puertos||K?.puertos||PUERTOS,r=rng(intento*7919+17),k=nivel;
    const nz=this.nz=()=>{let s=0;for(let i=0;i<6;i++)s+=r();return(s-3)*Math.SQRT2};
    this.k=k;this.t=0;this.n=0;this.emit=emit;this.cost=0;this.img=mat;this.P=P;this.ev=[];this.evs={};
    const v=1+P.varia/100*nz()*k,d=k?P.difer/200:0;
    this.R=[P.llanta/2*v*(1-d),P.llanta/2*v*(1+d)];this.track=P.eje;           // radio verdadero de cada llanta, mm
    this.mu=k?P.agarre*(1+.06*nz()*k)*(k>1?.85:1):1.6;this.gyroK=k?P.giro/360:1;this.bias=.005*nz()*k;this.luz=1+.035*nz()*k;this.luzE=1+.06*nz()*k;
    this.volt0=k?P.bateria-(k>1?.5:0)+.12*nz():8.3;this.volt=this.volt0;
    this.m={65:new Motor(),66:new Motor(),67:new Motor(MEDIUM),68:new Motor(MEDIUM)};this.m[65].gain=1+.02*nz()*k;this.m[66].gain=1+.02*nz()*k;this.m[65].rip=this.m[66].rip=k?.008*k:0;if(k){this.m[65].real(1+P.motorI/100*k,P.roce,1,.7);this.m[66].real(1+P.motorD/100*k,P.roce,1,2.9);this.m[67].real(1.02,P.roce,1,.3);this.m[68].real(.98,P.roce,1,1.9)}if(K){this.m[70]=new Motor(MEDIUM);if(k)this.m[70].real(1.01,P.roce,1,1.1)}this.mots=Object.keys(this.m).map(Number);this.out=[armAng(0),armAng(0)];this.apr=[0,0];this.lash=P.juego/2*D2R*(k?1:0);this.gap=[0,0];this.free=[false,false];this.piso=k?P.piso*(k>1?1.5:1):0;
    this.db=null;this.nom=[56,88];this.objs=makeObjects(seed);this.start=this.objs.map(o=>({...o}));
    this.z=[[0,0],[0,0]];this.pie=[];this.ac=[0,0,0];this.va=null;this.slip=[0,0];this.slid=[false,false];this.gyro=0;this.head=0;this.menu=op.menu||0;this.lang=op.lang||'es';this.warned=new Set();this.S0=S0;this.bel=[S0.x,S0.y,S0.a];this.corr=360;this.fixA=0;this.errs=[];this.moves=[];this.espera={};this.ult=[];this.atora={};this.fac={};this.ln=0;this.top=0;this.hits=[-9,-9,-9,-9];this.amp=0;
    const w=this.w=new RAPIER.World({x:0,y:-98.1,z:0});w.timestep=DT;w.integrationParameters.numSolverIterations=4;if(K)w.integrationParameters.numInternalPgsIterations=6;w.integrationParameters.contact_natural_frequency=150;
    const fix=(x,y,z,a,b,c,mu)=>w.createCollider(RAPIER.ColliderDesc.cuboid(a*U,b*U,c*U).setTranslation(x*U,y*U,-z*U).setFriction(mu));
    fix(W/2,-50,H/2,W,50,H,.35);this.walls=[fix(W/2,16,-50,W,36,50,.2),fix(W/2,16,H+50,W,36,50,.2),fix(-50,16,H/2,50,36,H,.2),fix(W+50,16,H/2,50,36,H,.2)];
    // cosas pegadas a la pista, como el marco del mosaico, y la hoja de colores que va debajo
    for(const[x,y,a,b,h]of D.fijos||[])fix(x,h/2,y,a/2,h/2,b/2,.35);
    if(D.hoja){const d=new ImageData(new Uint8ClampedArray(mat.data),mat.width,mat.height);for(const[x,y,a,b,c]of D.hoja(seed)){const p=parseInt(c.slice(1),16);for(let v=Math.round((H-y-b/2)/2);v<(H-y+b/2)/2;v++)for(let u=Math.round((x-a/2)/2);u<(x+a/2)/2;u++)d.data.set([p>>16,p>>8&255,p&255],(v*d.width+u)*4)}this.img=d}
    // robot: x adelante, y arriba, z a su derecha
    const a0=S0.a+(k?P.acomodoGiro*nz()*D2R*k:0),x0=S0.x+(k?P.acomodo*nz()*k:0),y0=S0.y+(k?P.acomodo*nz()*k:0),q0=yawq(a0),m=P.peso;
    this.com=[0,54,0];this.mass=m;const cg=K?K.com:[0,56];
    const B=this.body=w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x0*U,-.003,-y0*U).setRotation(q0).setCanSleep(false)
      .setAdditionalMassProperties(m,{x:cg[0]*U,y:cg[1]*U,z:0},{x:.15*m,y:.21*m,z:.2*m},{x:0,y:0,z:0,w:1}));
    const G=0x0001fffe,part=(desc,x,y,z,mu=.35)=>w.createCollider(desc.setTranslation(x*U,y*U,z*U).setDensity(0).setFriction(mu).setCollisionGroups(G),B),
      box=(x1,x2,y1,y2,z1,z2)=>part(RAPIER.ColliderDesc.cuboid((x2-x1)/2*U,(y2-y1)/2*U,(z2-z1)/2*U),(x1+x2)/2,(y1+y2)/2,(z1+z2)/2);
    // las mismas medidas del ensamble (robot-lego/taller/ensamble.py)
    this.parts=K?K.cajas.map(c=>box(...c)):[box(-12,60,8,48,0,32),box(-60,12,8,48,-32,0),box(-44,44,40,48,32,40),box(-44,44,40,48,-40,-32),box(28,52,40,48,24,32),box(-52,-28,40,48,-32,-24), // motores de las llantas y sus rieles
      box(52,60,48,56,-56,48),box(-60,-52,48,56,-48,56),box(52,60,64,72,-64,56),box(-60,-52,64,72,-56,64),               // vigas de las puntas
      box(-60,60,72,80,48,56),box(-60,60,72,80,-56,-48),box(68,76,80,88,-48,24),box(-76,-68,80,88,-24,48),               // rieles largos y defensas
      box(44,68,56,64,-24,24),box(-68,-44,56,64,-24,24),                                                                 // engranes del centro
      box(36,68,72,104,-48,24),box(-68,-36,72,104,-24,48),                                                               // motores de las pinzas
      box(-28,28,56,88,-48,40),box(44,68,16,48,-24,0),box(36,60,8,32,24,55.6)];                                          // hub y sensores
    if(!K)for(const x of[-56,56])for(const z of[-44,44])this.parts.push(part(RAPIER.ColliderDesc.cylinder(4*U,21*U),x,60,z));    // engranes de los brazos
    for(const s of[-1,1])this.parts.push(part(RAPIER.ColliderDesc.cylinder(7*U,27.2*U).setRotation({x:Math.SQRT1_2,y:0,z:0,w:Math.SQRT1_2}),0,28.2,s*44,.7));
    // cuatro brazos con su bisagra. sd: -1 izquierda, 1 derecha
    this.arms=K?[[],[]]:ARMS.map(e=>[-1,1].map(sd=>{
      const g=-e.dir*sd*armAng(0),p=rot(q0,[e.x,0,e.z*sd]),b=w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x0*U+p[0]*U,-.003,-y0*U+p[2]*U).setRotation(yawq(a0+g)).setCanSleep(false)
        .setAdditionalMassProperties(.024,{x:e.dir*.36,y:.42,z:0},{x:.006,y:.012,z:.012},{x:0,y:0,z:0,w:1}));
      const c=(x1,x2,y1,y2,z1,z2,mu,pad)=>{const q=RAPIER.ColliderDesc.cuboid((x2-x1)/2*U,(y2-y1)/2*U,(z2-z1)/2*U).setTranslation(e.dir*(x1+x2)/2*U,(y1+y2)/2*U,-sd*(z1+z2)/2*U).setDensity(0).setFriction(mu).setCollisionGroups(G);
        if(pad)q.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Max);return w.createCollider(q,b)};
      const cs=[c(-4,68,40,48,-12,-4,.3),c(-4,44,40,48,-4,4,.3),c(44,68,40,48,-4,4,.3),c(20.3,27.7,8,40,-4,4,AGARRE,1),c(60.3,67.7,8,40,-4,4,AGARRE,1),c(12,68,8,16,-12,-4,.3)]; // viga, bloque, las dos L que bajan y la barra de abajo
      const j=w.createImpulseJoint(RAPIER.JointData.revolute({x:e.x*U,y:.3,z:e.z*sd*U},{x:0,y:.3,z:0},{x:0,y:1,z:0}),B,b,true);j.setContactsEnabled(false);j.configureMotorModel(RAPIER.MotorModel.ForceBased);{const q=-e.dir*sd,a=q*PINZA.min*D2R,b=q*PINZA.max*D2R;j.setLimits(Math.min(a,b),Math.max(a,b))}
      return{b,j,cs,sg:-e.dir*sd,ang:g}}));
    this.by=new Map();this.air=[0,0];if(K)this.arma(K,x0,y0,q0,G);
    // qué garra es cada pieza de los brazos y de qué color: vigas amarillas, bloques y L negros
    this.brazo=new Map();this.arms.forEach((p,i)=>p.forEach(a=>a.cs.forEach((c,n)=>this.brazo.set(c.handle,{i,hsv:n==0||n==5?HSV.yellow:HSV.black}))));
    for(const o of this.objs){
      o.body=w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(o.x*U,(o.z0||0)*U,-o.y*U).setRotation(yawq(o.a)).setLinearDamping(.3).setAngularDamping(o.r?2:.5));
      if(o.r)this.by.set(w.createCollider(RAPIER.ColliderDesc.ball(o.r*U).setDensity(.12).setFriction(.35).setRestitution(.1),o.body).handle,o);
      for(const[x,y,z,a,b,c]of boxes(o.m||o.id)){const q=w.createCollider(RAPIER.ColliderDesc.cuboid((a-.05)*U,(b-.02)*U,(c-.05)*U).setTranslation(x*U,y*U,z*U).setDensity(.47).setFriction(.35).setRestitution(.05),o.body);this.by.set(q.handle,o)}
    }
    this.start0=[Math.hypot(x0-S0.x,y0-S0.y),(a0-S0.a)/D2R];this.last=a0;this.head0=a0;this.frames=[];this.enc0=[0,0];this.drive2();this.read();this.frame();
  }
  pose(){const p=this.body.translation();return[p.x/U,-p.z/U,yaw(this.body.rotation())]}
  // punto del robot (adelante, izquierda) en la pista
  at(fx,fy=0){const p=this.body.translation(),v=rot(this.body.rotation(),[fx,0,-fy]);return[p.x/U+v[0],-p.z/U-v[2]]}
  // el tope lo siente el motor (en claws), no la bisagra: si el motor empujara la bisagra contra su límite, el cálculo inventaría una fuerza que arrastra al robot
  drive2(){if(this.K)return this.mueve();for(const i of[0,1]){const m=this.m[67+i],q=armAng(m.raw),t=Math.max((PINZA.min+.3)*D2R,Math.min((PINZA.max-.3)*D2R,q));for(const a of this.arms[i])a.j.configureMotor(a.sg*t,q==t?a.sg*m.w*PINZA.paso:0,RIGIDO*100,AMORT*100)}}
  // motores de las pinzas: los dos brazos le regresan su fuerza al motor por los engranes
  claws(){if(this.K)return this.jala();for(const i of[0,1]){const m=this.m[67+i];m.bat=this.volt;m.control();const o=this.out[i],w=(o-(m.o0??o))/DT;m.o0=o;for(let n=0;n<5;n++)m.step(DT/5,2*PINZA.paso*(RIGIDO*(armAng(m.raw)-o)+AMORT*(m.w*PINZA.paso-w)))}}
  read(){for(const o of this.objs){if(o.off)continue;const p=o.body.translation(),q=o.body.rotation();o.x=p.x/U;o.y=-p.z/U;o.z=p.y/U;o.q=q;o.a=yaw(q);if(Math.hypot(o.x-(o.lx??o.x),o.y-(o.ly??o.y))>1.5||o.lx==null){if(o.lx!=null){o.mv=this.where();if(o.ok)o.roto??=o.mv}o.lx=o.x;o.ly=o.y}o.recto=rot(q,[0,1,0])[1]>.94;o.up=o.recto&&o.z<6}}
  tick(){
    if(this.t>=LIMIT-1e-9)throw new Error('SIM_TIMEUP');
    const L=this.m[65],R=this.m[66],B=this.body;
    this.volt=this.volt0-this.t*.0015*(this.k?1:0)-this.amp*.12;L.bat=R.bat=this.volt;
    if(this.db)this.db.tick();for(const k of this.mots)this.atorado(k);
    L.control();R.control();this.tires();
    this.claws();this.drive2();
    const p0=this.K&&B.translation();this.w.step();if(p0)this.quieto(p0);
    const lv=B.linvel(),vn=[lv.x/U,lv.y/U,lv.z/U];if(this.va)this.ac=this.ac.map((c,i)=>c*.8+.2*(vn[i]-this.va[i])/DT);this.va=vn; // aceleración, promediada ~25 ms
    const a=yaw(B.rotation()),d=wrap(a-this.last);this.last=a;this.head-=d/D2R;this.gyro+=-d/D2R*this.gyroK+(this.bias+(this.k?.25*this.nz():0))*DT;
    this.arms.forEach((p,i)=>{let s=0;for(const q of p){q.ang=wrap(yaw(q.b.rotation())-a);s+=q.sg*q.ang}this.out[i]=s/2});
    if(this.K)this.mide();
    this.believe();
    this.n++;this.t=this.n*DT;if(this.n%4==0){this.read();this.near();this.watch();this.frame()}
  }
  // Llantas y bolitas de apoyo. La goma se estira un poco antes de patinar, y nunca empuja más que fricción × peso
  tires(){
    const B=this.body,q=B.rotation(),v=B.linvel(),w=B.angvel(),c=B.worldCom(),p0=B.translation(),f=rot(q,[1,0,0]),fl=Math.hypot(f[0],f[2])||1,fx=f[0]/fl,fz=f[2]/fl,Kt=5000,Ct=26;
    const spot=(x,y,z,K=9000,hun=0)=>{const r=rot(q,[x*U,y*U,z*U]),p={x:p0.x+r[0],y:p0.y+r[1],z:p0.z+r[2]},g=this.ground(p.x,p.z)+hun*U,dx=p.x-c.x,dy=p.y-c.y,dz=p.z-c.z;
      const vx=(v.x+w.y*dz-w.z*dy)/10,vy=(v.y+w.z*dx-w.x*dz)/10,vz=(v.z+w.x*dy-w.y*dx)/10;return{p,N:Math.max(0,(g-p.y)/10*K-vy*22),on:p.y<g,vf:vx*fx+vz*fz,vs:-vx*fz+vz*fx}};
    const push=(s,F,S)=>{const h=DT*10;B.applyImpulseAtPoint({x:(F*fx-S*fz)*h,y:s.N*h,z:(F*fz+S*fx)*h},s.p,true)};
    this.amp=0;const all=[];
    [65,66].forEach((id,i)=>{
      const M=this.m[id],sg=i?1:-1,r=this.R[i]/1000,s=spot(0,0,(i?1:-1)*this.track/2,GOMA,HUNDE),N=s.on?s.N:0,lim=this.mu*N*(this.k?1+.1*bump(s.p.x*1.7,s.p.z*1.7+9):1),z=this.z[i],b=this.lash;let F=0,S=0,sf=0,ss=0,slide=0;
      // al apretar una pieza, la física recoloca el cuerpo sin darle velocidad. La goma también tiene que sentir ese movimiento, o el robot se iría resbalando solo
      const o=this.pie[i];if(o){const dx=(s.p.x-o.x)/10,dz=(s.p.z-o.z)/10,ef=dx*fx+dz*fz-s.vf*DT,es=-dx*fz+dz*fx-s.vs*DT;if(this.free[i])this.gap[i]-=sg*ef/r;else z[0]+=ef;z[1]+=es}this.pie[i]=s.p;
      for(let n=0;n<5;n++){const h=DT/5;
        // juego de los engranes: mientras no hacen contacto, la llanta rueda suelta y el motor gira sin carga
        if(this.free[i]){this.gap[i]+=(M.w-s.vf*sg/r)*h;if(Math.abs(this.gap[i])<b){z[0]=0;z[1]+=s.vs*h;const S1=clamp(-Kt*z[1]-Ct*s.vs,lim);z[1]=clamp(z[1],lim/Kt)*Math.exp(-Math.abs(s.vf)*h/.02);ss+=S1;M.step(h,0);continue}this.gap[i]=clamp(this.gap[i],b);this.free[i]=false}
        const u=M.w*sg*r,dv=s.vf-u;z[0]+=dv*h;z[1]+=s.vs*h;const q=Math.exp(-Math.abs(u)*h/.02);z[0]*=q;z[1]*=q;
        F=-Kt*z[0]-Ct*dv;S=-Kt*z[1]-Ct*s.vs;const T=Math.hypot(F,S);
        if(T>lim){const g=lim*.92/(T||1);F*=g;S*=g;z[0]=clamp(z[0],lim/Kt);z[1]=clamp(z[1],lim/Kt);slide+=Math.hypot(dv,s.vs)*h*1000}
        sf+=F;ss+=S;const load=sg*(F*r+.012*N*r*Math.sign(u));M.step(h,load);if(b&&load*(this.gap[i]||1)<-2e-4)this.free[i]=true}
      this.air[i]=s.on?0:this.air[i]+DT;this.slid[i]=slide>0;this.slip[i]+=slide;push(s,sf/5,ss/5);this.amp+=Math.abs(M.V-M.m.ke*M.w)/M.m.R*(M.mode=='coast'?0:1)});
    for(const x of[56,-56]){const s=spot(x,.8,x/14);if(!s.on||!s.N)continue;const g=-.12*(this.k?1+.6*bump(s.p.x*9,s.p.z*9):1)*s.N/Math.max(.02,Math.hypot(s.vf,s.vs));push(s,g*s.vf,g*s.vs)}
  }
  // siempre arriba de 0: las piezas descansan en 0 y si la llanta bajara más, una pieza agarrada levantaría al robot
  ground(x,z){return this.piso?this.piso*U*(1.2+bump(x*.9,z*.9)+.22*bump(x*7,z*7)):0}
  // dónde cree estar el robot: solo con lo que miden sus motores y su giroscopio
  believe(){const e=[-this.m[65].enc,this.m[66].enc],k=Math.PI*this.nom[0]/360,l=(e[0]-this.enc0[0])*k,r=(e[1]-this.enc0[1])*k;this.enc0=e;
    const b=this.bel,a=this.db?.gy?this.S0.a-this.heading()*D2R+this.fixA:b[2]+(r-l)/this.nom[1],m=(a+b[2])/2;b[0]+=(l+r)/2*Math.cos(m);b[1]+=(l+r)/2*Math.sin(m);b[2]=a}
  // reset() después de recargarse en una barda: ahí el programa sí sabe dónde quedó en ese eje y su rumbo
  known(){const on=i=>this.t-this.hits[i]<.7,[x,y,a]=this.pose(),b=this.bel,h=on(2)||on(3),v=on(0)||on(1);if(!h&&!v)return;this.squared=true;for(const m of this.moves)if(m.end==null||this.t-m.end<1.5)m.pared=true;this.ev=this.ev.filter(e=>e.k!='jump'||this.t-e.t>2);this.errs=[];if(h)b[0]=x;if(v)b[1]=y;this.fixA+=wrap(a-b[2]);b[2]+=wrap(a-b[2])}
  // error en este momento, visto desde el robot: f adelante, l a la izquierda, a grados de más hacia la derecha. ln: línea del programa
  where(){const[x,y,a]=this.pose(),b=this.bel,dx=x-b[0],dy=y-b[1];return{t:this.t,f:dx*Math.cos(b[2])+dy*Math.sin(b[2]),l:-dx*Math.sin(b[2])+dy*Math.cos(b[2]),a:-wrap(a-b[2])/D2R,ln:this.ln,top:this.top,x,y,h:a}}
  // las piezas quietas y lejos del robot no se calculan: así corre varias veces más rápido
  near(){const p=this.body.translation(),x=p.x/U,y=-p.z/U;for(const o of this.objs){
    // una pieza apoyada en otra se apaga y se prende junto con ella; si no, se caería sola
    if(o.con){const b=this.objs.find(q=>q.id==o.con);if(Math.hypot(o.x-b.x,o.y-b.y)<110){if(!!o.off!=!!b.off){o.off=b.off;o.body.setEnabled(!o.off)}continue}}
    const d=Math.hypot(o.x-x,o.y-y),pila=this.objs.filter(q=>q!=o&&Math.abs(q.z-o.z)>20&&Math.hypot(q.x-o.x,q.y-o.y)<45); // una pieza puesta sobre otra se duerme y despierta junto con ella
    if(pila.length){const P=[o,...pila],off=!!o.off;if(off?d<340:d>390&&P.every(q=>q.off||q.body.isSleeping()))for(const q of P)if(!!q.off==off){q.off=!off;q.body.setEnabled(off)}continue}
    if(o.off?d<340:d>390&&o.body.isSleeping()){o.off=!o.off;o.body.setEnabled(!o.off)}}}
  // ---- mecanismos de los otros cuerpos (cuerpos.js) ----
  arma(K,x0,y0,q0,G){
    const w=this.w,V=(x,y,z)=>({x:x*U,y:y*U,z:z*U}),Q=(a,b)=>({w:a.w*b.w-a.x*b.x-a.y*b.y-a.z*b.z,x:a.w*b.x+a.x*b.w+a.y*b.z-a.z*b.y,y:a.w*b.y-a.x*b.z+a.y*b.w+a.z*b.x,z:a.w*b.z+a.x*b.y-a.y*b.x+a.z*b.w}),rz=a=>({x:0,y:0,z:Math.sin(a/2),w:Math.cos(a/2)});
    const pone=(p,q,m,c,I)=>{const v=rot(q0,p);return w.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(x0*U+v[0]*U,-.003+v[1]*U,-y0*U+v[2]*U).setRotation(q).setCanSleep(false).setAdditionalMassProperties(m,V(c[0],c[1],0),I,{x:0,y:0,z:0,w:1}))};
    const cajas=(b,L)=>L.map(([x1,x2,y1,y2,z1,z2,pad,g])=>{const q=RAPIER.ColliderDesc.cuboid((x2-x1)/2*U,(y2-y1)/2*U,(z2-z1)/2*U).setTranslation((x1+x2)/2*U,(y1+y2)/2*U,(z1+z2)/2*U).setDensity(0).setFriction(pad?AGARRE:.3).setCollisionGroups(G);if(pad)q.setFrictionCombineRule(RAPIER.CoefficientCombineRule.Max);if(g)q.setRotation(yawq(g*D2R));return w.createCollider(q,b)});
    const une=(a,b,pa,pb,eje,min,max)=>{const j=w.createImpulseJoint(RAPIER.JointData.revolute(V(...pa),V(...pb),eje),a,b,true);j.setContactsEnabled(false);j.configureMotorModel(RAPIER.MotorModel.ForceBased);if(min!=null)j.setLimits(min,max);return j};
    const Z={x:0,y:0,z:1},Y={x:0,y:1,z:0},s=K.sube;this.movil=new Set();
    const br=this.br=pone([...s.piv,0],Q(q0,rz(s.a0)),s.brazo,[s.R/2,0],{x:.5,y:.3,z:.3}),ca=this.ca=pone([0,0,0],q0,s.masa,s.com,{x:.045,y:.05,z:.012});
    this.sub={...s,j:une(this.body,br,[...s.piv,0],[0,0,0],Z,s.min,s.max),j2:une(br,ca,[s.R,0,0],[...s.toma,0],Z),ang:s.a0,sg:1};
    this.caj=cajas(ca,s.cajas);
    this.J=[...K.dedos.map(d=>{const b=pone([d.eje[0],0,d.eje[1]],Q(q0,yawq(-d.s*d.a0)),d.masa,d.com,{x:.002,y:.006,z:.006}),L=[-d.s*d.min,-d.s*d.max].sort((p,q)=>p-q);return{...d,b,cs:cajas(b,d.cajas),j:une(ca,b,[d.eje[0],0,d.eje[1]],[0,0,0],Y,...L),ang:-d.s*d.a0,sg:-d.s,k:-d.k}}),this.sub];
    for(const b of[br,ca,...this.J.slice(0,-1).map(j=>j.b)])this.movil.add(b.handle);
    this.J.forEach(j=>{j.o=j.a0;j.w=0});
  }
  // al apretar una pieza, el cálculo recoloca los cuerpos sin darles velocidad y el robot se iría yendo solo. Se le quita ese corrimiento a todo el conjunto
  quieto(p0){if(this.t-Math.max(...this.hits)<.2)return;const B=this.body,p=B.translation(),v=B.linvel(),x=p.x-p0.x-v.x*DT,z=p.z-p0.z-v.z*DT;if(Math.hypot(x,z)>.02)return;
    for(const b of[B,this.br,this.ca,...this.J.filter(j=>j!=this.sub).map(j=>j.b),...this.objs.filter(o=>o.held).map(o=>o.body)]){const t=b.translation();b.setTranslation({x:t.x-x,y:t.y,z:t.z-z},true)}}
  // cada motor jala su articulación como un resorte duro: engranes, ejes y vigas ceden un poco
  mueve(){for(const j of this.J){const m=this.m[j.m],q=j.a0+m.raw*D2R*j.k,t=Math.max(j.min+.005,Math.min(j.max-.005,q));j.j.configureMotor(j.sg*t,q==t?j.sg*m.w*j.k:0,j.K*100,j.C*100)}
    this.sub.j2.configureMotor(-this.sub.o,-this.sub.w,4500,45)}
  jala(){for(const j of this.J){const m=this.m[j.m];m.bat=this.volt;m.control();for(let n=0;n<5;n++)m.step(DT/5,j.k*(j.K*(j.a0+m.raw*D2R*j.k-j.o)+j.C*(m.w*j.k-j.w)))}}
  mide(){const f=rot(this.br.rotation(),[1,0,0]),q=this.body.rotation(),u=rot(q,[0,1,0]),x=rot(q,[1,0,0]),dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],c=yaw(this.ca.rotation()),S=this.sub;
    const o=Math.atan2(dot(f,u),dot(f,x));S.w=(o-S.o)/DT;S.o=S.ang=o;for(const j of this.J)if(j!=S){j.ang=wrap(yaw(j.b.rotation())-c);const o=j.sg*j.ang;j.w=(o-j.o)/DT;j.o=o}}
  // una pieza está agarrada si la tocan el dedo y el carro
  toma(){const de=L=>{const h=new Set();for(const c of L)this.w.contactPairsWith(c,o=>{const q=this.by.get(o.handle);if(q)this.w.contactPair(c,o,m=>{if(m.numContacts()>0)h.add(q)})});return h},B=de(this.caj);this.J.forEach((j,i)=>{if(j==this.sub||j.a0+this.m[j.m].raw*D2R*j.k>25*D2R)return;for(const o of de(j.cs))if(B.has(o))o.held=i+1})}
  // apunta lo que salió mal para explicarlo después
  watch(){const put=(id,on,data)=>{const e=this.evs[id];if(on){if(e&&this.t-e.end<.25){e.end=this.t;Object.assign(e,data(e))}else{const n=this.evs[id]={id,t:this.t,end:this.t,ln:this.ln,top:this.top,s0:[...this.slip]};Object.assign(n,data(n));this.ev.push(n)}}};
    for(const i of[0,1])put('slip'+i,this.slid[i],e=>({k:'slip',i,mm:this.slip[i]-e.s0[i]}));
    for(const i of[0,1])put('lift'+i,this.air[i]>.15,()=>({k:'lift',i}));
    put('sat',this.m[65].sat||this.m[66].sat,()=>({k:'sat'}));put('stall',this.m[65].stalled||this.m[66].stalled||this.db?.stalled,()=>({k:'stall'}));
    // salto: en medio segundo se separó mucho de donde creía estar (chocó, se atoró o patinó)
    const w=this.where(),er=Math.hypot(w.f,w.l);this.errs.push(er);if(this.errs.length>25)this.errs.shift();
    put('jump',er-this.errs[0]>15,e=>{const n=this.objs.filter(o=>!o.held).map(o=>[Math.hypot(o.x-w.x,o.y-w.y),o.id]).sort((a,b)=>a[0]-b[0])[0];return{k:'jump',mm:Math.max(e.mm||0,er),id:e.mm?e.id:n&&n[0]<190?n[1]:undefined}});
    if(this.n%12==0){let hit=false;this.walls.forEach((c,wi)=>this.w.contactPairsWith(c,o=>{const h=o.parent()?.handle;if(h!==this.body.handle&&!(this.K?this.movil.has(h):this.arms.flat().some(a=>a.b.handle===h)))return;this.w.contactPair(c,o,m=>{if(m.numContacts()>0){hit=true;this.hits[wi]=this.t}})}));put('wall',hit,()=>({k:'wall'}));
      this.objs.forEach((o,i)=>{const s=this.start[i];if(!o.chica&&!o.up&&o.z<3||!o.chica&&rot(o.q,[0,1,0])[1]<.8)put('fall'+i,!o.fell&&(o.fell=true),()=>({k:'fall',id:o.id}));
        if(o.kind=='fixed'&&!o.moved&&Math.hypot(o.x-s.x,o.y-s.y)>6){o.moved=true;put('move'+i,true,()=>({k:'move',id:o.id}))}})}
  }
  held(){for(const o of this.objs)o.held=0;if(this.K)return this.toma();this.arms.forEach((p,i)=>{if(armAng(this.m[67+i].raw)>25*D2R)return;const s=p.map(a=>{const h=new Set();for(const c of a.cs)this.w.contactPairsWith(c,o=>{const q=this.by.get(o.handle);if(q)this.w.contactPair(c,o,m=>{if(m.numContacts()>0)h.add(q)})});return h});for(const o of s[0])if(s[1].has(o))o.held=i+1})}
  snap(){const p=this.body.translation(),q=this.body.rotation(),L=this.m[65],R=this.m[66],b=this.bel,ref=m=>m.mode=='ctl'&&m.ctl.r?m.ctl.r.v:m.w/D2R,d=this.db?.on&&this.db.r?this.db.r:null;
    const f=[this.t,p.x/U,-p.z/U,p.y/U,q.x,q.y,q.z,q.w,...(this.K?this.J.map(j=>j.ang).concat([0,0,0,0]).slice(0,4):this.arms.flat().map(a=>a.ang)),-L.raw+this.gap[0]/D2R,R.raw-this.gap[1]/D2R,...b,d?d[0]:-ref(L),-L.v,d?d[1]:ref(R),R.v,...this.slip,this.head,this.heading(),this.volt||this.volt0,this.db?.gy?1:0,this.ln,this.top];
    for(const o of this.objs)f.push(o.x,o.y,o.z,o.q.x,o.q.y,o.q.z,o.q.w);return f}
  // apunta desde cuándo y hasta cuándo estuvo bien colocada cada pieza, para saber si se arruinó después
  bien(why){for(const w of why){const o=w.why=='ok'&&w.k!='bonus'&&this.objs.find(q=>q.id==(w.pieza||w.id));if(!o)continue;if(!o.ok||this.t-o.ok[1]>.3)o.ok=[this.t,this.t];else o.ok[1]=this.t;o.roto=null}}
  mark(){this.held();const w=reasons(this.objs,this.start);this.bien(w);this.sc=suma(w);return this.sc}
  frame(){const f=this.snap(),s=this.n%40==0||!this.sc?this.mark():this.sc;f.push(...Object.values(s));this.frames.push(f);if(this.frames.length>=100)this.flush()}
  final(){this.sc=null;this.frame();this.flush();return this.sc}
  flush(){if(this.frames.length){this.emit('frames',new Float32Array(this.frames.flat()));this.frames=[]}}
  // qué pasó, para la lista de diagnóstico
  // straight() que se quedó corto porque el robot llegó a la pared. Si después se usó reset(), fue a propósito, para alinearse
  choques(){const W=this.ev.filter(e=>e.k=='wall');return this.moves.filter(m=>!m.pared&&m.p&&Math.abs(m.d)>=40&&Math.abs(m.a)<1).flatMap(m=>{const f=m.q||this.pose(),c=Math.cos(m.p[2]),s=Math.sin(m.p[2]),r=(f[0]-m.p[0])*c+(f[1]-m.p[1])*s,w=W.find(e=>e.t<=(m.end??this.t)+.05&&e.end>=m.t);return w&&(m.d-r)*Math.sign(m.d)>=30&&(m.q||this.t-w.t>1)?[{k:'hit',t:Math.max(w.t,m.t),end:m.end??this.t,ln:m.ln,top:m.top,mm:Math.round(Math.abs(r)),d:Math.round(Math.abs(m.d))}]:[]})}
  report(){this.held();this.ev.push(...this.choques());const[x,y,a]=this.pose(),b=this.bel;return{why:reasons(this.objs,this.start).map(w=>{const o=this.objs.find(q=>q.id==(w.pieza||w.id))||{};return{...w,ok:o.ok||null,roto:o.roto||null}}),ev:this.ev.filter(e=>e.k=='slip'?e.mm>4:e.k=='sat'?e.end-e.t>.15:true).map(({k,t,end,i,mm,id,ln,top,f,l,s,to,d,p})=>({k,t,end,i,mm,id,ln,top,f,l,s,to,d,p})),
    err:Math.hypot(x-b[0],y-b[1]),ang:Math.abs(wrap(a-b[2]))/D2R,gy:!!this.db?.gy,nom:this.nom,start:this.start0,squared:!!this.squared,db:!!this.db,corr:this.corr,moves:this.moves.map(({p,q,...m})=>m)}}
  // ---- API para Python ----
  run(ms){this.use(Math.max(1,ms))}
  // avisos para el alumno: cada uno sale una sola vez
  warn(es,en){const s=this.lang=='en'?en:es;if(!this.warned.has(s)){this.warned.add(s);this.emit('warn',{t:this.t,s})}}
  // ¿está parado y sin nada que hacer? (para apretar el botón que el programa espera)
  idle(){return this.mots.every(p=>this.m[p].done&&this.m[p].mode!='run'&&this.m[p].mode!='dc'&&Math.abs(this.m[p].mean)<5)&&!(this.db?.on&&!this.db.done)}
  // ¿hay un ladrillo negro enfrente del sensor de lado?
  black(){const q=this.side();return q[3]<60&&q[2]<25}
  use(ms=1){this.cost+=ms;while(this.cost>=5){this.cost-=5;this.tick()}}
  // las piezas se numeran como en el robot base (A=65…F=70); la ficha dice en qué puerto está cada una
  pieza(l){const B=this.K?.puertos||PUERTOS,k=Object.keys(B).find(q=>this.puertos[q]==l);return k?B[k].charCodeAt(0):0}
  // qué piezas son motores y cuáles sensores, para revisar los puertos del programa
  clase(n){return this.m[n]?'m':'s'}
  letra(n){const B=this.K?.puertos||PUERTOS;return this.puertos[Object.keys(B).find(q=>B[q].charCodeAt(0)==n)]}
  factor(k,v){this.fac[k]=v}
  until(k){while(!this.isdone(k))this.tick()}
  // un motor que no llega a su ángulo mientras el programa lo espera, con o sin await
  atorado(k){const m=this.m[k],e=this.t-(this.espera[k]??-9)<.05&&m.mode=='ctl'&&m.ctl.type=='pos'&&m.stalled&&!m.done;const n=this.atora[k]=e?(this.atora[k]||0)+1:0;if(n!=300)return;
    const p=this.letra(k),g=armAng(m.raw)/D2R,f=!this.K&&Math.abs(Math.abs(this.fac[k]||0)-5/3)<.01;this.ev.push({k:'stuck',t:this.t,end:this.t,ln:this.ln,top:this.top,p});
    if(this.K&&k>66)this.warn(`El motor del puerto ${p} llegó a su tope o está apretando algo, y el programa sigue esperando a que llegue. Revisa los ángulos que acepta ese motor.`,`The motor on port ${p} reached its end stop or is pressing against something, and the program keeps waiting for it to arrive. Check the angles that motor accepts.`);
    else if(k>66&&f&&(g>PINZA.max-1||g<PINZA.min+1))this.warn(`La pinza del puerto ${p} llegó a su tope y el programa sigue esperando a que llegue. En este robot, los ángulos van de ${PINZA.abre-PINZA.max+1} (toda abierta) a ${Math.floor(PINZA.abre-PINZA.min)-1} (cerrada).`,`The claw on port ${p} reached its end stop and the program keeps waiting for it to arrive. On this robot the angles go from ${PINZA.abre-PINZA.max+1} (fully open) to ${Math.floor(PINZA.abre-PINZA.min)-1} (closed).`);
    else this.warn(`El motor del puerto ${p} ya no puede avanzar, y el programa sigue esperando a que llegue. En el robot real también se queda ahí. Para apretar algo usa run_until_stalled().`,`The motor on port ${p} cannot move any further, and the program keeps waiting for it to arrive. The real robot also gets stuck there. To grip something use run_until_stalled().`)}
  isdone(k){this.espera[k]=this.t;return k==0?!this.db||this.db.done:this.m[k].done}
  // al terminar de cerrar una pinza: ¿agarró algo? Solo avisa si había una pieza cerca, porque también se cierran vacías para girar
  vacia(p){if(p<67||this.K||armAng(this.m[p].raw)/D2R>PINZA.min+4)return;this.held();const i=p-67;const ya=this.objs.find(o=>o.held==i+1);if(ya){this.ult[i]=ya;return}
    const[x,y,a]=this.pose(),C=Math.cos(a),S=Math.sin(a),q=this.objs.filter(o=>o.kind!='fixed'&&!(o.ok&&this.t-o.ok[1]<.5)).map(o=>{const dx=o.x-x,dy=o.y-y;return{o,f:Math.round(dx*C+dy*S-(i?-90:90)),l:Math.round(-dx*S+dy*C)}}).sort((a,b)=>Math.hypot(a.f,a.l)-Math.hypot(b.f,b.l))[0];
    if(q&&this.ult[i]==q.o){this.ult[i]=null;return} // la cierra después de soltar esa pieza
    if(!q||Math.hypot(q.f,q.l)>130||this.ev.some(e=>e.k=='empty'&&e.ln==this.ln&&e.id==q.o.id))return;this.ev.push({k:'empty',t:this.t,end:this.t,ln:this.ln,top:this.top,id:q.o.id,f:q.f,l:q.l});
    const n=this.lang=='en'?'en':'es',s=words(n).ev.empty({n:nameOf(q.o.id,n).toLowerCase(),f:q.f,l:q.l,ln:this.ln,top:this.top});this.warn(s,s)}
  untilstall(p){while(!this.m[p].stalled)this.tick()}
  now(){return Math.floor(this.t*1000+this.cost+1e-6)}
  motor(p,op,a=0,b=0,c=1){const m=this.m[p];if(this.db&&p<67)this.db.off();
    if(op=='run')m.go(a,b?b*9*m.m.kt/m.m.R:undefined);else if(op=='time')m.time(a,b,c);else if(op=='move')m.move(a,b,c);else if(op=='to')m.to(a,b,c);else if(op=='dc')m.dc(a);else if(op=='halt')m.halt(a)}
  angle(p){return this.m[p].enc} speed(p){const m=this.m[p];return m.mean} stalled(p){return this.m[p].stalled}
  load(p){return this.m[p].load*1000} media(p,ms){return this.m[p].media(ms)}
  tope(p,v){const m=this.m[p];if(v!==undefined)m.tope=v;return m.tope}
  // ángulo, velocidad, corriente en mA y si está atorado, según el modelo que Pybricks lleva del motor
  modelo(p){const m=this.m[p];return[m.oa,m.ow/D2R,(m.V-m.m.ke*m.ow)/m.m.R*1000,m.stalled]}
  ficha(p){const m=this.m[p].m;return[m.R,m.kt,m.ke,m.J,m.fric].map(v=>v*1e6)}
  // ejes del robot como en Pybricks: X adelante, Y izquierda, Z arriba
  ejes(v){const q=this.body.rotation();return[[1,0,0],[0,0,-1],[0,1,0]].map(e=>{const r=rot(q,e);return r[0]*v[0]+r[1]*v[1]+r[2]*v[2]})}
  giro(){const w=this.body.angvel();return this.ejes([w.x,w.y,w.z]).map(v=>v/D2R+(this.k?.3*this.nz():0))}
  acelera(){return this.ejes([this.ac[0],this.ac[1]+9806.65,this.ac[2]]).map(v=>v+(this.k?15*this.nz():0))}
  // ajustes del PID: 65 y 66 motores, 'd' distancia y 'h' rumbo del DriveBase
  ctl(id){return id=='d'?this.db.cd.s:id=='h'?this.db.ch.s:this.m[id].ctl?.s}
  heading(){return this.k?this.gyro*360/this.corr:this.gyro} rate(){return-this.body.angvel().y/D2R*this.gyroK+(this.k?.3*this.nz():0)}
  tilt(){const q=this.body.rotation(),f=rot(q,[1,0,0]),s=rot(q,[0,0,1]);return[Math.asin(clamp(-f[1],1))/D2R+.1*this.nz()*this.k,Math.asin(clamp(-s[1],1))/D2R+.1*this.nz()*this.k]}
  setdb(l,r,ls,rs,wheel,track){if(!this.k){this.R=[wheel/2,wheel/2];this.track=track}this.nom=[wheel,track];this.db=new Drive(this,l,r,ls,rs,wheel,track)}
  // r: mitad de la mancha en puntos de 2 mm; las orillas cuentan en parte
  mat(x,y,r=2){const R=Math.ceil(r),w=i=>Math.min(1,r+1-Math.abs(i));let q=[0,0,0],n=0;
    for(let i=-R;i<=R;i++)for(let j=-R;j<=R;j++){const p=w(i)*w(j);const u=Math.floor((x+i*2)*.5),v=Math.floor((H-y+j*2)*.5);if(u<0||v<0||u>=this.img.width||v>=this.img.height)continue;const k=(v*this.img.width+u)*4;for(let c=0;c<3;c++)q[c]+=this.img.data[k+c]*p;n+=p}
    return n?hsv(...q.map(c=>c/n)):[0,0,0]}
  dirty([h,s,v],luz,e){if(!this.k)return[h,s,v];return[(h+360+2*this.nz()*this.k)%360,Math.max(0,Math.min(100,s+1.5*this.nz()*this.k)),Math.max(0,Math.min(100,v*luz+e*this.nz()*this.k))]}
  // rayo desde el robot: qué pieza o qué brazo encuentra. El cuerpo del robot no cuenta
  rayo([a,b],far){if(this.K&&far!=this.P.alto-1)a=[a[0]+this.K.lado[0]-LADO[0],a[1]+this.K.lado[1]-LADO[1],a[2]+this.K.lado[2]-LADO[2]];const q=this.body.rotation(),p=this.body.translation(),o=rot(q,a),d=rot(q,b),r=this.w.castRay(new RAPIER.Ray({x:p.x+o[0]*U,y:p.y+o[1]*U,z:p.z+o[2]*U},{x:d[0],y:d[1],z:d[2]}),far*U,true,undefined,undefined,undefined,this.body);
    if(!r)return null;const c=this.by.get(r.collider.handle),g=this.brazo.get(r.collider.handle);return c||g?{c,g,t:r.timeOfImpact/U}:null}
  // algo del robot, o una pieza, se metió frente a un sensor. Avisa una vez por garra o pieza y lo apunta en los eventos.
  // s: E sensor de lado, F de piso · cerca: todavía no lo tapa, pero está casi enfrente
  tapa(s,{c,g},cerca){const k=cerca?'near':'block',a=g?g.i:c.id,e=this.ev.findLast(e=>e.k==k&&e.s==s&&(g?e.i==a:e.id==a)&&this.t-e.end<.5);if(e){e.end=this.t;return}
    const to=g&&Math.round(-this.m[67+g.i].raw*PINZA.paso),n=this.lang=='en'?'en':'es';this.ev.push({k,s,i:g?.i,id:c?.id,to,t:this.t,end:this.t,ln:this.ln,top:this.top});
    const y=k+s+a;if(this.warned.has(y))return;this.warned.add(y);const m=words(n).tapa({s,cerca,i:g?.i,n:c&&nameOf(c.id,n).toLowerCase(),to,ln:this.ln,p:this.letra(s.charCodeAt(0))});this.emit('warn',{t:this.t,s:m})}
  // sensor de piso: la pista, o lo que se haya metido debajo
  down(){const h=this.P.alto,m=this.mat(...this.at(...ROBOT.line),(mancha(h)/2-1)/2);m[2]=brillo(m[2],h);
    if(malAlto(h)){const[b,n,c]=lecturas(h);this.warn(`El sensor de piso está a ${h} mm de la pista y LEGO recomienda 16. A esta altura el blanco lee cerca de ${b} y el negro cerca de ${n}. Usa ${c} como punto medio o cambia la altura del sensor.`,`The floor sensor is ${h} mm above the mat and LEGO recommends 16. At this height white reads about ${b} and black about ${n}. Use ${c} as the midpoint or change the sensor height.`)}
    if(this.n&&this.dn!=this.n){this.dn=this.n;this.abajo=dePiso(h).map(r=>this.rayo(r,h-1)).filter(Boolean)}const A=this.n?this.abajo:[];if(!A.length)return this.dirty(m,this.luz,.7);
    this.tapa('F',A[0]);return this.dirty(mezcla([[m,1-A.length/5],...A.map(h=>[h.g?h.g.hsv:HSV[h.c.color]||HSV.white,.2])]),this.luz,.7)}
  // sensor lateral: rayos contra los ladrillos de verdad. De lejos o chueco le llega menos luz
  side(){if(!this.n)this.tick(); // antes del primer paso el motor físico todavía no sabe dónde están las piezas
    const hit=new Map(),luz=[];let tot=0,g=null,cerca=99;
    for(const x of deLado){const r=this.rayo(x,ROBOT.range);if(!r)continue;if(r.g){g??=r;cerca=Math.min(cerca,r.t);luz.push([r.g.hsv,.2]);continue}
      const c=r.c,t=r.t,s=this.k?1/(1+Math.max(0,t-16)**2/1500):1;tot+=s;const y=hit.get(c)||[0,0,0];y[0]+=s;y[1]+=t;y[2]++;hit.set(c,y);luz.push([HSV[c.color],s/5])}
    // una garra enfrente: el sensor recibe su color revuelto con el de la pieza
    if(g){this.tapa('E',g);return[...this.dirty(mezcla(luz),this.luzE,.8),cerca]}
    if(!(this.n-this.cn<4)){this.cn=this.n;const b=borde.map(r=>this.rayo(r,60)).find(r=>r?.g);if(b)this.tapa('E',b,true)}
    if(!hit.size)return this.dirty([0,0,0,99],1,.4).concat(99);
    const[o,y]=[...hit].sort((a,b)=>b[1][0]-a[1][0])[0],[h,s,v]=HSV[o.color];return[...this.dirty([h,s,v*tot/5],this.luzE,.8),y[1]/y[2]]}
}
function hsv(r,g,b){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;let h=0;if(d)h=M==r?((g-b)/d+6)%6:M==g?(b-r)/d+2:(r-g)/d+4;return[h*60,M?d/M*100:0,M*100]}

// DriveBase como en pbio: un control para la distancia y otro para el rumbo, los dos en grados de motor
class Drive{
  constructor(s,l,r,ls,rs,wheel,track){Object.assign(this,{s,L:s.m[l],R:s.m[r],ls,rs,mm:360/Math.PI/wheel,dg:track/wheel,gy:false,on:false});
    const b=this.L.ctl.s,kp=b.kp*.5,set={kp,ki:0,kd:b.kd,act:b.act,acc:1500,dec:1500,max:b.max,low:0,tolv:50,tolp:b.act/kp,stallv:20,stallt:.2,dead:8,rate:15};
    this.cd=new Control({...set});this.ch=new Control({...set,act:b.act*2});this.cd.joint=this.ch.joint=true;this.sp=[b.max*.4/this.mm,b.max/3/this.dg];this.reset(0,0)}
  sd(){const a=this.L.st,b=this.R.st;return{p:(a.p*this.ls+b.p*this.rs)/2,v:(a.v*this.ls+b.v*this.rs)/2}}
  sh(){const a=this.L.st,b=this.R.st,v=(a.v*this.ls-b.v*this.rs)/2;return this.gy?{p:this.s.heading()*this.dg,v}:{p:(a.p*this.ls-b.p*this.rs)/2,v}}
  distance(){return this.sd().p/this.mm-this.d0} angle(){return this.sh().p/this.dg-this.h0}
  speeds(){return[this.sd().v/this.mm,this.sh().v/this.dg]}
  reset(d,a){this.off();this.s.known();this.d0=this.sd().p/this.mm-d;this.h0=this.sh().p/this.dg-a}
  gyro(b){this.off();const a=this.angle();this.gy=b;this.h0=this.sh().p/this.dg-a}
  off(){if(this.on){this.cut();this.on=false;this.cd.stop();this.ch.stop();this.L.halt('coast');this.R.halt('coast')}}
  begin(){if(!this.on){this.L.halt('coast');this.R.halt('coast');this.on=true;this.ext=false}}
  drive(v,w){this.cut();const a=this.sd(),b=this.sh();this.begin();this.cd.run(v*this.mm,a);this.ch.run(w*this.dg,b)}
  // para el reporte: cada movimiento que pidió el programa y cuándo terminó
  cut(){const m=this.mv;if(m){if(m.end==null){m.end=this.s.t;m.q=this.s.pose()}this.mv=null}}
  move(d,a,then){ // d en mm, a en grados; si hay ambos es un arco
    const s_=this.s,s=this.sd(),h=this.sh();this.begin();this.cut();if(s_.moves.length<400)s_.moves.push(this.mv={t:s_.t,d,a,ln:s_.ln,top:s_.top,p:s_.pose()});d*=this.mm;a*=this.dg;const D=Math.abs(d),A=Math.abs(a),vd=this.sp[0]*this.mm,vh=this.sp[1]*this.dg;
    if(D&&A){const q=A/D;if(D/vd>=A/vh){this.cd.by(d,vd,then,s);this.ch.by(a,vd*q,then,h,q*this.cd.s.acc/this.ch.s.acc)}else{this.ch.by(a,vh,then,h);this.cd.by(d,vh/q,then,s,this.ch.s.acc/this.cd.s.acc/q)}}
    else{this.cd.by(d,vd,then,s);this.ch.by(a,vh,then,h);if(!D)this.cd.tr.wait(this.ch.tr.T);else this.ch.tr.wait(this.cd.tr.T)}}
  halt(m){const s=this.sd(),h=this.sh();if(m=='hold'){this.begin();this.cd.stay(s);this.ch.stay(h)}else{this.on=false;this.cd.stop();this.ch.stop();this.L.halt(m);this.R.halt(m)}}
  get done(){return!this.on||(this.cd.done&&this.ch.done)} get stalled(){return this.on&&(this.cd.stall||this.ch.stall)}
  tick(){if(!this.on)return;const D=this.cd.update(this.sd(),this.ext),H=this.ch.update(this.sh(),this.ext);this.ext=this.cd.pause||this.ch.pause;
    const c=this.cd,q=this.ch;if(this.mv&&c.done&&q.done)this.cut();if(c.type=='pos'&&c.done&&q.done&&(c.then<2||c.then==4&&c.t>Math.max(c.tr.T,q.tr.T)+.1)){this.halt(c.then==1?'brake':'coast');return}
    const d=this.cd.r,h=this.ch.r,put=(m,T,v,a,s)=>{m.mode='torque';m.vmax=9;m.tq=m.tq*.95+T*s*.05;m.torque((T+m.ff(v,a))*s)};this.r=[d.v+h.v,d.v-h.v];
    put(this.L,D+H,d.v+h.v,d.a+h.a,this.ls);put(this.R,D-H,d.v-h.v,d.a-h.a,this.rs)}
}
