import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { OBJ } from './cuadro.js';
import { W,H,makeObjects } from './field.js';
import { D } from './pista.js';
import { robotModel } from './robot.js';
import { legoModel } from './lego.js';
// En 3D: x = x de la pista, z = -y de la pista, y = altura. Todo en mm.
export function createView(canvas,cuerpo){
  const R=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,1.5));R.shadowMap.enabled=true;R.shadowMap.autoUpdate=false;R.shadowMap.type=THREE.PCFSoftShadowMap;
  R.toneMapping=THREE.NeutralToneMapping;R.toneMappingExposure=.92;
  const touch=matchMedia('(pointer:coarse)').matches,S=new THREE.Scene();
  S.background=new THREE.Color('#c3dcee');
  const pm=new THREE.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.5;
  const cam=new THREE.PerspectiveCamera(38,1,20,12000),ctl=new OrbitControls(cam,canvas);ctl.maxPolarAngle=1.5;ctl.minDistance=180;ctl.maxDistance=5500;
  S.add(new THREE.HemisphereLight('#fff','#a59c90',.35));const sun=new THREE.DirectionalLight('#fff4e6',2);sun.position.set(600,2300,300);sun.target.position.set(W/2,0,-H/2);sun.castShadow=true;sun.shadow.mapSize.setScalar(touch?1536:3072);sun.shadow.radius=3;
  Object.assign(sun.shadow.camera,{left:-1400,right:1400,top:1100,bottom:-1100,near:100,far:5000});sun.shadow.bias=-.0004;sun.shadow.normalBias=.6;S.add(sun,sun.target);
  const mat=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
  const box=(w,h,d,c,x=0,y=0,z=0)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y+h/2,z);m.castShadow=m.receiveShadow=true;return m};
  const cyl=(r,h,c,x,y,z,ax)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,28),mat(c));m.position.set(x,y,z);if(ax=='z')m.rotation.x=Math.PI/2;if(ax=='x')m.rotation.z=Math.PI/2;m.castShadow=true;return m};
  const Q=touch||R.capabilities.maxTextureSize<8192?1.7:2.6,cv=document.createElement('canvas'),cx=cv.getContext('2d');cv.width=W*Q;cv.height=H*Q;cx.fillStyle='#889393';cx.fillRect(0,0,cv.width,cv.height);
  const tx=new THREE.CanvasTexture(cv);tx.colorSpace=THREE.SRGBColorSpace;tx.anisotropy=R.capabilities.getMaxAnisotropy();
  // la hoja de colores va dibujada en la pista y cambia con cada sorteo
  let hoja;const pinta=()=>{if(D.hoja&&hoja!=null)for(const[x,y,a,b,c]of D.hoja(hoja)){cx.fillStyle=c;cx.fillRect((x-a/2)*Q,(H-y-b/2)*Q,a*Q,b*Q)}tx.needsUpdate=true};
  const art=new Image();art.onload=()=>{cx.drawImage(art,0,0,cv.width,cv.height);pinta()};art.src=D.img;
  const floor=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshStandardMaterial({map:tx,color:'#d9d9d9',roughness:.62,envMapIntensity:.55}));floor.rotation.x=-Math.PI/2;floor.position.set(W/2,0,-H/2);floor.receiveShadow=true;S.add(floor);
  // mesa: bardas de madera pintada con canto redondeado
  const plank=(w,h,d,x,y,z,c='#efece2',q=3)=>{const m=new THREE.Mesh(new RoundedBoxGeometry(w,h,d,3,q),mat(c,{roughness:.5}));m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;S.add(m)};
  for(const z of [10,-H-10])for(const x of [W/4-10,W*3/4+10])plank(W/2+19,72,20,x,16,z);for(const x of [-10,W+10])plank(20,72,H-.5,x,16,-H/2);
  plank(W+40,18,H+40,W/2,-14,-H/2,'#e4e0d5');plank(W+230,36,H+230,W/2,-42,-H/2,'#a98d6d',6);
  for(const[x,y,a,b,h]of D.fijos||[])S.add(box(a,h,b,'#17181a',x,0,-y));
  // robot: frente (pinza A) hacia +x
  let bot,wheels,mueve,cual='',last='';const robot=c=>{if(bot&&c==cual)return;if(bot)S.remove(bot);cual=c;({bot,wheels,mueve}=robotModel(c));S.add(bot);otra()};const otra=()=>{last='';if(!bot.userData.listo)setTimeout(otra,300)};
  let objs=[],G=[];
  // sombra suave de contacto debajo de cada pieza
  const sc=document.createElement('canvas');sc.width=sc.height=64;{const x=sc.getContext('2d'),d=x.createImageData(64,64);for(let i=0;i<4096;i++){const u=Math.abs(i%64-31.5)/32,v=Math.abs((i>>6)-31.5)/32,q=Math.max(0,1-Math.max(0,Math.hypot(Math.max(0,u-.5),Math.max(0,v-.5))/.5));d.data[i*4+3]=130*q*q}x.putImageData(d,0,0)}
  const smat=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(sc),transparent:true,depthWrite:false});
  function model(o){const g=legoModel(o.m||o.id);return g}
  function blob(o){const m=new THREE.Mesh(new THREE.PlaneGeometry(o.w+34,o.h+34),smat);m.rotation.order='YXZ';m.rotation.x=-Math.PI/2;return m}
  function reset(seed){G.forEach(g=>S.remove(g,g.blob));if(D.hoja&&String(seed)!=String(hoja)){hoja=seed;pinta()}objs=makeObjects(seed);G=objs.map(o=>{const g=new THREE.Group();g.add(model(o));g.blob=blob(o);S.add(g,g.blob);return g});real.clear();belief.clear()}
  // caminos en el piso: por dónde pasó de verdad (rosa) y por dónde creyó pasar (azul, punteado)
  function trail(color,dash,y){const n=12000,P=new Float32Array(n*6),g=new THREE.BufferGeometry(),ix=[];for(let i=0;i<n-1;i++)if(!dash||i%4<2)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);
    const at=new THREE.BufferAttribute(P,3);g.setAttribute('position',at);g.setIndex(ix);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,toneMapped:false,depthWrite:false}));m.frustumCulled=false;m.renderOrder=dash?2:1;S.add(m);let T=[],lx,ly;
    const put=(x,z,t)=>{let k=T.length;if(k>=n)return;let dx=0,dz=0;if(k){dx=x-lx;dz=z-ly;const d=Math.hypot(dx,dz);if(d<8)return;dx/=d;dz/=d}const w=3.6;P.set([x-dz*w,y,z+dx*w,x+dz*w,y,z-dx*w],k*6);if(k==1)P.set([lx-dz*w,y,ly+dx*w,lx+dz*w,y,ly-dx*w],0);T.push(t);lx=x;ly=z;at.needsUpdate=true};
    return{m,put,clear(){T=[];g.setDrawRange(0,0)},upto(t){let a=0,b=T.length;while(a<b){const c=(a+b)>>1;if(T[c]<=t)a=c+1;else b=c}g.setDrawRange(0,Math.max(0,a-1)*(dash?3:6))}}}
  const real=trail('#d0257f',false,1.2),belief=trail('#257de0',true,1.8);
  function add(f){real.put(f[1],-f[2],f[0]);belief.put(f[14],-f[15],f[0])}
  // silueta azul: dónde cree estar el robot
  const ghost=new THREE.Group();{const m=new THREE.MeshBasicMaterial({color:'#257de0',transparent:true,opacity:.85,toneMapped:false,depthWrite:false});
    const bar=(w,d,x,z)=>{const b=new THREE.Mesh(new THREE.BoxGeometry(w,1,d),m);b.position.set(x,2.4,z);ghost.add(b)};bar(176,5,0,-84);bar(176,5,0,84);bar(5,168,-88,0);bar(5,168,88,0);
    const t=new THREE.Shape();t.moveTo(98,-22);t.lineTo(132,0);t.lineTo(98,22);const a=new THREE.Mesh(new THREE.ShapeGeometry(t),m);a.rotation.x=-Math.PI/2;a.position.y=2.6;ghost.add(a);S.add(ghost)}
  // flechas frente al robot: hacia dónde apunta de verdad (rosa) y hacia dónde cree apuntar (azul)
  const aim=[['#d0257f',9,24,300,2.1],['#257de0',3.5,13,340,2.9]].map(([color,w,p,L,y],i)=>{const s=new THREE.Shape();s.moveTo(118,-w/2);s.lineTo(L-p*1.6,-w/2);s.lineTo(L-p*1.6,-p);s.lineTo(L,0);s.lineTo(L-p*1.6,p);s.lineTo(L-p*1.6,w/2);s.lineTo(118,w/2);
    const m=new THREE.Mesh(new THREE.ShapeGeometry(s),new THREE.MeshBasicMaterial({color,toneMapped:false,depthWrite:false,side:THREE.DoubleSide,transparent:true,opacity:.95}));m.rotation.x=-Math.PI/2;m.position.y=y;m.renderOrder=4+i;const g=new THREE.Group();g.add(m);S.add(g);return g});
  // contornos en el piso: dónde debía quedar una pieza (verde) o cómo quedó (rojo)
  const flat=(color,w=5)=>{const m=new THREE.Mesh(new THREE.BufferGeometry(),new THREE.MeshBasicMaterial({color,side:THREE.DoubleSide,toneMapped:false,depthWrite:false,transparent:true,opacity:.95}));m.frustumCulled=false;m.renderOrder=3;S.add(m);
    return(segs)=>{const p=[];for(const[[x1,y1],[x2,y2]]of segs){const d=Math.hypot(x2-x1,y2-y1)||1,ux=(x2-x1)/d*w/2,uy=(y2-y1)/d*w/2,q=(x,y)=>[x,2.4,-y],A=q(x1-ux-uy,y1-uy+ux),B=q(x1-ux+uy,y1-uy-ux),C=q(x2+ux+uy,y2+uy-ux),D=q(x2+ux-uy,y2+uy+ux);p.push(...A,...B,...C,...A,...C,...D)}
      m.geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(p),3));m.visible=p.length>0}};
  const sides=q=>q.map((p,i)=>[p,q[(i+1)%q.length]]),want=flat('#12a150',6),got=flat('#e0261b',5),rule=flat('#111418',4),way=flat('#12a150',5);want([]);got([]);rule([]);way([]);
  // del lugar de una pieza a su destino, con punta de flecha
  const routes=L=>way(L.flatMap(([a,b])=>{const d=Math.hypot(b[0]-a[0],b[1]-a[1])||1,x=(b[0]-a[0])/d,y=(b[1]-a[1])/d,p=(q,r)=>[b,[b[0]-x*q-y*r,b[1]-y*q+x*r]];return[[a,b],p(34,20),p(34,-20)]}));
  // etiquetas de texto sobre la pista: se acomodan para no encimarse
  let tags=[];const v3=new THREE.Vector3();
  function labels(box,L){tags=L;box.replaceChildren(...L.map(q=>q.e))}
  function tagsAt(){if(!tags.length)return;const w=canvas.clientWidth,h=canvas.clientHeight,P=[];for(const q of tags){const[x,y,z=0]=q.at();v3.set(x,z,-y).project(cam);q.w??=q.e.offsetWidth;q.h??=q.e.offsetHeight;const X0=(v3.x+1)/2*w,X=X0<0||X0>w?X0:Math.max(q.w/2+2,Math.min(w-q.w/2-2,X0)),Y=(1-v3.y)/2*h;let s=0;for(const k of q.sobre?[0,1,-1,2,-2,3,-3]:[1,-1,2,-2,3,-3,0]){s=k*(q.h+1);if(Y+s>q.h/2&&Y+s<h-q.h/2&&!P.some(p=>Math.abs(p[0]-X)<(p[2]+q.w)/2+2&&Math.abs(p[1]-Y-s)<(p[3]+q.h)/2))break}
    P.push([X,Y+s,q.w,q.h]);q.e.style.transform=`translate(${X-q.w/2}px,${Y+s-q.h/2}px)`;q.e.hidden=v3.z>1||X<0||X>w||Y<0||Y>h}}
  const goals=(w,g=[])=>{want(w.flatMap(sides));got(g.flatMap(sides))};
  const ruler=(a,b)=>rule(a?[...[a,b||a].map(([x,y])=>[[x-14,y],[x+14,y]]),...[a,b||a].map(([x,y])=>[[x,y-14],[x,y+14]]),...(b?[[a,b]]:[])]:[]);
  // punto de la pista que está debajo del cursor o del dedo
  const ray=new THREE.Raycaster(),ndc=new THREE.Vector2(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),hitp=new THREE.Vector3();
  const under=e=>{const r=canvas.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,cam);return ray.ray.intersectPlane(plane,hitp)?[hitp.x,-hitp.z]:null};
  let hand=null;const send=k=>e=>{if(!hand||(k=='down'&&e.button))return;const p=under(e);if(p)hand(k,p,e)};
  canvas.addEventListener('pointerdown',send('down'));canvas.addEventListener('pointermove',send('move'));canvas.addEventListener('pointerup',send('up'));
  // herramienta: mientras está puesta, un dedo o el botón izquierdo ya no gira la cámara
  function tool(f){hand=f;ctl.mouseButtons.LEFT=f?null:THREE.MOUSE.ROTATE;ctl.touches.ONE=f?null:THREE.TOUCH.ROTATE;canvas.style.cursor=f?'crosshair':''}
  let traces=true;
  function setTraces(v){traces=v;real.m.visible=belief.m.visible=v;last=''}
  const mix=(a,b,k)=>a+(b-a)*k,ang=(a,b,k)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k;
  const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),vx=new THREE.Vector3(),slerp=(q,a,b,j,k)=>q.copy(qa.fromArray(a,j)).slerp(qb.fromArray(b,j),k),heading=q=>{vx.set(1,0,0).applyQuaternion(q);return Math.atan2(-vx.z,vx.x)};
  let mode='3d';robot(cuerpo);
  // a y b: dos cuadros seguidos de sim.js (ver snap()); k: qué tanto entre uno y otro
  function show(a,b,k){
    const id=a[0]+'_'+k+'_'+G[0]?.id;if(id!=last){last=id;R.shadowMap.needsUpdate=true}
    const x=mix(a[1],b[1],k),y=mix(a[2],b[2],k);bot.position.set(x,Math.max(0,mix(a[3],b[3],k)),-y);slerp(bot.quaternion,a,b,4,k);const r=heading(bot.quaternion);
    mueve([0,1,2,3].map(i=>ang(a[8+i],b[8+i],k)));wheels.forEach((w,i)=>w.rotation.z=-mix(a[12+i],b[12+i],k)*Math.PI/180);
    const bx=mix(a[14],b[14],k),by=mix(a[15],b[15],k);ghost.position.set(bx,0,-by);ghost.rotation.y=ang(a[16],b[16],k);aim.forEach((g,i)=>{g.position.set(x,0,-y);g.rotation.y=i?ghost.rotation.y:r;g.visible=traces});ghost.visible=traces&&Math.hypot(bx-x,by-y)>4;real.upto(a[0]);belief.upto(a[0]);
    G.forEach((g,i)=>{const j=OBJ+i*7;g.position.set(mix(a[j],b[j],k),mix(a[j+2],b[j+2],k),-mix(a[j+1],b[j+1],k));slerp(g.quaternion,a,b,j+3,k);
      const up=1-2*(g.quaternion.x**2+g.quaternion.z**2);g.blob.visible=up>.94&&g.position.y<8;g.blob.position.set(g.position.x,.4,g.position.z);g.blob.rotation.z=heading(g.quaternion)});
    if(mode=='follow'){const c=Math.cos(r),s=Math.sin(r);cam.position.lerp(new THREE.Vector3(x-c*620,430,-y+s*620),.12);ctl.target.lerp(new THREE.Vector3(x+c*160,30,-y-s*160),.2)}
  }
  // cámara cerca de un punto de la pista, para ver un momento
  function spot(x,y){mode='spot';ctl.enabled=ctl.enableRotate=true;const u=Math.max(1,1.25/cam.aspect);ctl.target.set(x,20,-y);cam.position.set(x+120*u,520*u,-y+430*u);ctl.update()}
  function setMode(m){mode=m;ctl.enabled=m!='follow';ctl.enableRotate=m!='top';fit()}
  // vista 3D: la pista completa, tan grande como quepa. En un espacio alto se mira más desde arriba para aprovecharlo
  function llena(){const e=THREE.MathUtils.clamp(83-14*cam.aspect,46,64)*Math.PI/180,g=.06,d=new THREE.Vector3(Math.sin(g)*Math.cos(e),Math.sin(e),Math.cos(g)*Math.cos(e)),c=ctl.target.set(W/2,0,-H/2),v=new THREE.Vector3(),k=Math.tan(cam.fov*Math.PI/360),b=78;let D=3000;
    for(let n=0;n<14;n++){cam.position.copy(c).addScaledVector(d,D);cam.lookAt(c);cam.updateMatrixWorld();let x0=9,x1=-9,y0=9,y1=-9;for(const x of[-b,W+b])for(const y of[-b,H+b])for(const z of[-20,110]){v.set(x,z,-y).project(cam);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
      c.x+=(x0+x1)/2*D*k*cam.aspect;c.z-=(y0+y1)/2*D*k/Math.sin(e);D*=Math.max((x1-x0)/1.97,(y1-y0)/1.94)}
    cam.position.copy(c).addScaledVector(d,D)}
  function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();
    const m=mode=='top'?70:160,need=Math.max(H+(mode=="3d"?330:m),(W+(mode=="3d"?560:m))/cam.aspect)/2/Math.tan(cam.fov*Math.PI/360);
    if(mode=='top'){ctl.target.set(W/2,0,-H/2);cam.position.set(W/2,need,-H/2+.5)}
    if(mode=='3d')llena();ctl.update()}
  new ResizeObserver(fit).observe(canvas);
  return{reset,show,robot,add,setTraces,spot,goals,ruler,routes,labels,tool,clearTrail(){real.clear();belief.clear();last=''},setMode,cam,ctl,render(){if(mode!='follow')ctl.update();else cam.lookAt(ctl.target);R.render(S,cam);tagsAt()}};
}
