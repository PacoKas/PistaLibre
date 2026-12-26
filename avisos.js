// Errores típicos que se pueden ver sin correr el programa. Regresa [{ln,s}]
const M={es:{
  par:(o,m)=>`A ${o}.${m} le faltan los paréntesis: ${o}.${m}()`,ev3:'Este código es para un robot EV3. Aquí el hub es PrimeHub y los puertos van de Port.A a Port.F.',
  sen:n=>`El robot activo no tiene ${n}. El simulador aún no incluye ese sensor.`,port:p=>`No existe Port.${p}. Los puertos del hub van de Port.A a Port.F.`,
  rueda:(a,b)=>`El programa dice wheel_diameter=${a}, pero el robot activo tiene ${b}. Las distancias no serán exactas.`,eje:(a,b)=>`El programa dice axle_track=${a}, pero el robot activo tiene ${b}. Sin giroscopio, los giros no serán exactos.`,
  otro:(p,m)=>`En el robot activo, el puerto ${p} tiene ${m?'un motor':'un sensor de color'}.`,
  espera:'Este ciclo no tiene pausas. Agrega wait(10) adentro.',igual:'Para comparar se usan dos iguales: ==',punto:'Falta : al final de esta línea.',reloj:'Pybricks no tiene la librería time. Para esperar usa wait(1000), en milisegundos.'},
en:{
  par:(o,m)=>`${o}.${m} is missing its parentheses: ${o}.${m}()`,ev3:'This code is for an EV3 robot. Here the hub is PrimeHub and the ports go from Port.A to Port.F.',
  sen:n=>`The active robot has no ${n}. The simulator does not include that sensor yet.`,port:p=>`Port.${p} does not exist. The hub ports go from Port.A to Port.F.`,
  rueda:(a,b)=>`The program says wheel_diameter=${a}, but the active robot has ${b}. Distances will be off.`,eje:(a,b)=>`The program says axle_track=${a}, but the active robot has ${b}. Turns will be off without the gyro.`,
  otro:(p,m)=>`On the active robot, port ${p} has a ${m?'motor':'color sensor'}.`,
  espera:'This loop never waits. Add wait(10) inside.',igual:'To compare, use two equals signs: ==',punto:'This line needs : at the end.',reloj:'Pybricks has no time library. To pause, use wait(1000), in milliseconds.'}};
const CALL='color|hsv|reflection|ambient|angle|distance|speed|load|stalled|done|time|pressed|heading|read|position|hold|brake|stop|reset|beep|reset_angle|use_gyro|state';
const SLOW=/\b(wait|straight|turn|curve|arc|run_angle|run_target|run_time|run_until_stalled|beep|play_notes|await|hub_menu|break|return)\b/;
export function avisos(code,P,lang){const m=M[lang],out=[],put=(i,s)=>{if(!out.some(o=>o.ln==i+1&&o.s==s))out.push({ln:i+1,s})};
  // sin textos ni comentarios, para no confundirse con lo que va entre comillas
  const L=code.replace(/"""[\s\S]*?"""|'''[\s\S]*?'''/g,q=>q.replace(/[^\n]/g,' ')).split('\n').map(l=>l.replace(/"[^"]*"|'[^']*'/g,q=>'"'+' '.repeat(Math.max(0,q.length-2))+'"').replace(/#.*/,''));
  L.forEach((l,i)=>{
    for(const q of l.matchAll(new RegExp(`\\b([a-z_]\\w*)\\.(${CALL})\\b(?!\\s*[(\\w.=])`,'g')))if(!['self','from','import'].includes(q[1])&&!/^\s*(from|import)\b/.test(l)&&!/\b(lambda|def)\b/.test(l))put(i,m.par(q[1],q[2]));
    if(/EV3Brick|ev3devices|pybricks\.media|pybricks\.ev3|nxtdevices/.test(l))put(i,m.ev3);
    if(/^\s*(import|from)\s+u?time\b/.test(l))put(i,m.reloj);
    const s=/^\s*(?!from|import).*\b(UltrasonicSensor|ForceSensor|TouchSensor|GyroSensor|InfraredSensor)\s*\(/.exec(l);if(s)put(i,m.sen(s[1]));
    const p=/\bPort\.(?![A-F]\b)(\w+)/.exec(l);if(p)put(i,m.port(p[1]));
    const h=/\b(Motor|ColorSensor)\s*\(\s*Port\.([A-F])\b/.exec(l),q=h&&![P.puertos.lado,P.puertos.piso].includes(h[2]);if(h&&q!=(h[1]=='Motor'))put(i,m.otro(h[2],q));
    const w=/\bDriveBase\s*\(([^)]*)\)/.exec(l);if(w){const a=w[1].split(',').map(x=>x.trim()),v=(k,n)=>parseFloat((a.find(x=>x.startsWith(k+'='))||a[n]||'').replace(/.*=/,'')),d=v('wheel_diameter',2),t=v('axle_track',3);
      if(d&&Math.abs(d-P.llanta)>.6)put(i,m.rueda(d,P.llanta));if(t&&Math.abs(t-P.eje)>3)put(i,m.eje(t,P.eje))}
    if(/^\s*(if|elif|while)\b/.test(l)){if(/[^=!<>:]=[^=]/.test(l.replace(/\([^()]*\)/g,'()').replace(/\[[^\]]*\]/g,'[]').split(':')[0]))put(i,m.igual)}
    if(/^\s*(if|elif|while|for|def|else|try)\b[^:]*$/.test(l)&&!/[(\[,\\]\s*$/.test(l)&&(l.match(/\(/g)||[]).length==(l.match(/\)/g)||[]).length)put(i,m.punto);
    if(/^\s*while\b.*:/.test(l)){const k=/^\s*/.exec(l)[0].length;let b=l.split(':').slice(1).join(':');for(let j=i+1;j<L.length&&(!L[j].trim()||/^\s*/.exec(L[j])[0].length>k);j++)b+='\n'+L[j];if(b.trim()&&!SLOW.test(b)&&!/\w+\(.*\)/.test(b.replace(/\bprint\(/g,'')))put(i,m.espera)}
  });
  return out}
