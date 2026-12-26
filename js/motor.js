// Motores y control. Sigue la lógica del código abierto de Pybricks (lib/pbio, licencia MIT): misma trayectoria,
// mismo PID, mismas ganancias y los modelos que ellos midieron de cada motor. Ángulos en grados, torque en N·m.
export const DT=.005;
export const LARGE={kt:.2324,ke:.4113,R:3.73,J:.001218,fric:.02324,max:1000,prec:11,low:150};
// Motor mediano (pinzas). Sale de los números que Pybricks trae para él en servo_settings.c, en proporción con los del grande
export const MEDIUM={kt:.212,ke:.3758,R:9.57,J:.000301,fric:.0214,max:1000,prec:11,low:150};
const D2R=Math.PI/180,sg=Math.sign,abs=Math.abs,cl=(v,m)=>Math.max(-m,Math.min(m,v));

// Rampa: acelera, va parejo y frena
export class Traj{
  constructor(p0,v0,p3,v1,a,d,go){ // go: no frena al llegar. p3 null: corre para siempre
    this.p0=p0;
    if(p3===null){this.s=1;this.v0=v0;this.w=v1;this.a=a*(sg(v1-v0)||1);this.t1=abs(v1-v0)/a;this.x1=(v0+v1)/2*this.t1;this.t2=Infinity;this.T=0;this.ever=true;return}
    const s=this.s=sg(p3-p0)||1,D=abs(p3-p0);v1=Math.max(abs(v1),1e-6);v0=cl(v0*s,v1);let v3=go?v1:0;
    if(!go&&v0>0&&v0*v0/(2*d)>D)v0=Math.sqrt(2*d*D);
    let w=v1;if((w*w-v0*v0)/(2*a)+(w*w-v3*v3)/(2*d)>D){if(go)w=v3=Math.sqrt(v0*v0+2*a*D);else w=Math.sqrt(Math.max(v0*v0,(2*a*d*D+d*v0*v0)/(a+d)))}
    if(D<1e-9)v0=w=v3=0; // sin distancia: se queda en ese punto, como en pbio
    this.v0=v0;this.w=w;this.a=a;this.d=d;this.v3=v3;this.t1=(w-v0)/a;this.x1=(w*w-v0*v0)/(2*a);const td=(w-v3)/d,xd=(w*w-v3*v3)/(2*d);
    this.t2=this.t1+(w>1e-9?Math.max(0,D-this.x1-xd)/w:0);this.x2=D-xd;this.T=this.t2+td;this.D=D;this.p3=p3;
  }
  // de cero recorrido, pero que dure lo mismo que el otro control (así lo estira pbio en el DriveBase)
  wait(T){this.t1=0;this.x1=0;this.x2=0;this.t2=this.T=T}
  // por tiempo: acelera, va parejo y ya frenó cuando se cumple T, como run_time()
  static timed(p0,v0,v1,T,a,d,go){const s=sg(v1)||sg(v0)||1,q=new Traj(p0,0,p0,1,a,d);v0=Math.max(0,v0*s);let w=Math.abs(v1);const aa=w<v0?-a:a;
    if(go){if(Math.abs(w-v0)/a>T)w=v0+aa*T}else if(Math.abs(w-v0)/a+w/d>T)w=Math.max(0,aa>0?(T+v0/a)/(1/a+1/d):w);
    const t1=Math.min(T,Math.abs(w-v0)/a),x1=(v0+w)/2*t1,v3=go?w:0,td=go?0:Math.min(T-t1,w/d),t2=T-td,x2=x1+w*(t2-t1);
    return Object.assign(q,{s,v0,w,a:aa,d,v3,t1,x1,t2,x2,T,D:x2+(w+v3)/2*td,p3:null})}
  at(t){let x,v,a=0;
    if(t<this.t1){v=this.v0+this.a*t;x=this.v0*t+this.a*t*t/2;a=this.a}
    else if(t<this.t2){v=this.w;x=this.x1+this.w*(t-this.t1)}
    else if(t<this.T){const q=t-this.t2;v=this.w-this.d*q;x=this.x2+this.w*q-this.d*q*q/2;a=-this.d}
    else{v=this.v3;x=this.D+this.v3*(t-this.T)}
    return{p:this.p0+this.s*x,v:this.s*v,a:this.s*a}}
}

// PID con las reglas de pbio: ganancia suave a baja velocidad, integral limitada y pausa si el motor ya no puede
export class Control{
  constructor(s){this.s=s;this.type=null;this.done=true;this.stall=false;this.avg=0;this.torque=0}
  begin(type,tr,then,lim){Object.assign(this,{type,tr,then,timed:false,t:0,done:false,stall:false,paused:false,pt:0,lim:lim??this.s.act});if(type=='pos'){this.I??=0}else{this.off=0}}
  // punto de referencia actual, corregido si el motor se quedó atorado
  ref(st){const r=this.tr.at(this.t);if(this.type=='run')r.p=st.p+this.err(r.p-st.p);return r}
  err(e){return this.paused?this.hold:e-this.off}
  from(st){return this.type?this.ref(st):{p:st.p,v:st.v}}
  goto(target,speed,then,st,sc=1){const r=this.from(st),s=this.s;if(!this.type)this.I=0;this.begin('pos',new Traj(r.p,r.v,target,speed,s.acc*sc,s.dec*sc,then==3),then)}
  // sostener: se queda en la referencia actual (o donde está, si no había control), sin rampa
  stay(st){const p=this.from(st).p;if(this.type!='pos')this.I=0;this.begin('pos',new Traj(p,0,p,0,this.s.acc,this.s.dec),2)}
  by(delta,speed,then,st,sc){this.goto(this.from(st).p+delta,speed,then,st,sc)}
  run(speed,st,lim){const r=this.from(st);this.begin('run',new Traj(r.p,r.v,null,cl(speed,this.s.max),this.s.acc),2,lim);this.I=0}
  time(speed,T,then,st){const r=this.from(st),s=this.s;this.begin('run',Traj.timed(r.p,r.v,cl(speed,s.max),T,s.acc,s.dec,then==3),then);this.timed=true;this.I=0}
  stop(){this.hist=null;this.type=null;this.done=true;this.torque=0;this.I=0;this.avg=0}
  gain(e,left,v){const s=this.s,k=s.kp;if(!s.low||abs(v)>=s.low||!e)return k;e=abs(e);const lo=k*.5,pwa=e<=5?lo:k-5*(k-lo)/e,a=s.act/k,b=a*2;
    return Math.max(pwa,left<a?k:left>b?lo:lo+k*.5*(b-left)/(b-a))}
  update(st,ext){ // regresa el torque pedido, o 'coast'/'brake' al terminar
    // velocidad medida en 50 ms: con el motor quieto, la estimada vibra y a veces nunca baja de la tolerancia
    const H=this.hist??=[];H.push(st.p);if(H.length>11)H.shift();const calma=H.length>10&&abs(H[10]-H[0])/(10*DT)<=this.s.tolv;
    const s=this.s,pos=this.type=='pos';if(!(pos&&(this.paused||ext)))this.t+=DT;
    const r=this.tr.at(this.t),e=r.p-st.p,left=pos?abs(this.tr.p3-st.p):Infinity;
    if(pos&&s.ki){let q=cl(e,s.rate),n=this.I+q*DT;const dn=abs(this.I+e*DT)<abs(this.I);if(dn)n=this.I+e*DT;
      if(dn||(!this.paused&&left>=s.dead&&left<=s.act/s.kp*2))this.I=cl(n,s.act/s.ki)}
    const used=pos?e:this.err(e),P=used*this.gain(e,left,this.tr.w),D=(r.v-st.v)*s.kd,I=pos?this.I*s.ki:0,T=cl(P+I+D,this.lim);
    const wind=this.lim+abs(st.v)*DT*2*s.kp,sv=abs(st.v)<s.stallv?0:st.v,pause=abs(P)>=wind&&sg(P)!=-sg(r.v-sv)&&sg(P)!=-sg(r.a),was=this.paused,now=pause||!!ext;
    if(now&&!was){this.paused=true;this.pt=0;this.hold=used}else if(!now&&was){this.paused=false;if(!pos)this.off=e-this.hold}
    if(this.paused)this.pt+=DT;this.pause=pause;
    const slow=!(r.v&&st.v*sg(r.v)>s.stallv);this.stall=(this.paused||(pos&&s.ki&&abs(this.I)>=s.act/s.ki-1e-9))&&slow&&this.pt>=s.stallt;
    if(pos){this.done=this.t>=this.tr.T&&(this.then==3?this.tr.D<1e-9||sg(this.tr.p3-st.p)!=this.tr.s:(abs(st.v)<=s.tolv||calma)&&left<=s.tolp)}else this.done=!this.timed||this.t>=this.tr.T-1e-9;
    this.avg=this.avg*.95+T*.05;this.r=r;this.torque=T;
    if(this.timed&&this.done&&this.then==2){this.stop();this.stay(st);this.done=true;return T} // run_time(): al cumplirse el tiempo se queda donde de verdad está, como en pbio
    if((pos||this.timed)&&!this.joint&&this.done&&(this.then==0||this.then==1||(this.then==4&&this.t>this.tr.T+.1))){const m=this.then==1?'brake':'coast';this.stop();return m}
    return T}
}

// Motor con su controlador. raw: ángulo del eje. V: voltaje que de verdad recibe
export class Motor{
  constructor(m=LARGE){this.m=m;const nom=7.5*m.kt/m.R,kp=nom/m.prec;
    this.ctl=new Control({kp,ki:kp/2,kd:nom/m.prec/8,act:9*m.kt/m.R,acc:2000,dec:2000,max:m.max,low:m.low,tolv:50,tolp:m.prec,stallv:20,stallt:.2,dead:8,rate:15});
    Object.assign(this,{raw:0,w:0,V:0,mode:'coast',tope:9,bat:8.1,gain:1,rip:0,oa:0,ow:0,sat:false,want:0,past:[],vmax:9,tq:0,U:0,Vp:0,seen:0,nt:0,late:false,rapido:1,roce:1,fase:0,chueco:0})}
  // Diferencias entre este motor y el que Pybricks supone. rapido: velocidad libre, roce: fricción, chueco: error del sensor en grados
  real(rapido,roce,chueco,fase){Object.assign(this,{late:true,rapido,roce,chueco,fase});this.seen=this.lee()}
  lee(){return Math.round(this.raw+this.chueco*Math.sin(this.raw*D2R+this.fase))}
  get v(){return this.w/D2R} // velocidad real, grados/s
  // promedio de los últimos 100 ms, como motor.speed(). Al sostener, el motor corrige milésimas de grado y la instantánea nunca da 0
  get mean(){return this.media(100)}
  media(ms){const p=this.past,k=p.length-1,n=Math.min(k,Math.max(1,Math.round(ms/1000/DT)));return n>0?(p[k]-p[k-n])/(n*DT):0}
  get st(){return{p:this.enc,v:this.ow/D2R}}
  get enc(){return this.late?this.seen:Math.round(this.raw)}
  get done(){return this.mode!='ctl'||this.ctl.done} get stalled(){return this.mode=='ctl'&&this.ctl.stall}
  // duty_limit también limita el voltaje, no solo el PID
  go(v,lim){this.ctl.run(v,this.st,lim);this.mode='ctl';this.vmax=lim?lim*this.m.R/this.m.kt:9}
  time(v,T,then){this.vmax=9;this.ctl.time(v,T,then,this.st);this.mode='ctl'}
  get load(){return this.mode=='ctl'?this.ctl.avg:this.mode=='torque'?this.tq:0}
  move(speed,delta,then){this.vmax=9;this.ctl.by(delta,speed,then,this.st);this.mode='ctl'}
  to(speed,target,then){this.vmax=9;this.ctl.goto(target,speed,then,this.st);this.mode='ctl'}
  dc(v){this.ctl.stop();this.mode='dc';this.dcv=v}
  halt(m){this.vmax=9;if(m=='hold'){this.ctl.stay(this.st);this.mode='ctl'}else{this.ctl.stop();this.mode=m}}
  ff(v,a){const m=this.m;return m.fric/2*sg(v)+m.ke*v*D2R*m.kt/m.R+m.J*a*D2R}
  torque(T){this.want=T*this.m.R/this.m.kt;this.V=cl(this.want,Math.min(this.vmax,this.bat,this.tope));this.sat=abs(this.want)>abs(this.V)+.05}
  control(){if(this.late&&this.nt++%2==0)this.seen=this.lee(); // el sensor del motor avisa cada 10 ms (ficha de LEGO: 100 Hz)
    this.past.push(this.late?this.seen:this.raw);if(this.past.length>401)this.past.splice(0,200);if(this.mode!='torque')this.sat=false;
    if(this.mode=='ctl'){const T=this.ctl.update(this.st);if(typeof T=='string')this.mode=T;else this.torque(T+this.ff(this.ctl.r.v,this.ctl.r.a))}
    if(this.mode=='dc')this.V=cl(this.dcv,Math.min(this.bat,this.tope));if(this.mode=='brake'||this.mode=='coast')this.V=0;
    // observador: el modelo que usa Pybricks para estimar la velocidad
    const m=this.m,e=this.enc-this.oa,fb=sg(e)*(abs(e)<=20?abs(e)*.045:.9+(abs(e)-20)*.315),V=cl(this.V+fb,12);
    const fr=cl(this.ow/D2R/.5,1)*m.fric,n=(this.ow+DT/m.J*(m.kt/m.R*V-fr))/(1+DT*m.kt*m.ke/m.R/m.J);this.oa+=(this.ow+n)/2*DT/D2R;this.ow=n;
    this.U=this.late?this.Vp:this.V;this.Vp=this.V} // lo que se calcula ahora llega al motor en la siguiente vuelta del control
  step(dt,load){ // load: torque que la pista le regresa a la llanta
    const m=this.m,drive=this.mode=='coast'?0:m.kt*this.gain*(this.U-m.ke/this.rapido*this.w)/m.R,fric=m.fric*this.roce;let T=drive-load+(this.rip&&this.mode!='coast'?this.rip*Math.sin(this.raw*D2R*24):0);
    if(abs(this.w)<1e-3&&abs(T)<fric){this.w=0;return}
    const n=this.w+(T-sg(this.w||T)*fric)/m.J*dt;this.w=this.w&&sg(n)!=sg(this.w)?0:n;this.raw+=this.w*dt/D2R}
  tick(){this.control();for(let i=0;i<5;i++)this.step(DT/5,0)}
}
