// Todos los bloques. Cada uno tiene su texto en español e inglés y el código Pybricks que escribe.
// Con esta misma tabla se pasa de bloques a código (bloques.js) y de código a bloques (py/a_bloques.py).
// k: s instrucción, e valor, b pregunta (sí o no) · py: el código; ~ es donde va await cuando hay tareas al mismo tiempo
// a: qué va en cada hueco. n número, s texto, v cualquier valor, b pregunta, S bloques adentro, N nombre nuevo, V variable,
//    m motor, d robot, c sensor de color, t cronómetro, o una lista de opciones [español, inglés, código]
// d: lo que trae cada hueco al sacarlo · alt: otras formas de escribir lo mismo, con lo que cambia
const H={HOLD:['y mantener la posición','and hold position',''],NONE:['y continuar sin frenar','and continue without braking',', then=Stop.NONE'],COAST:['y quedar libre','and coast',', then=Stop.COAST'],NW:['sin esperar a que termine','without waiting for it to finish',', wait=False']};
const FIN=[H.HOLD,H.NONE,H.COAST,H.NW],PARA=[['mantener la posición','hold position','hold'],['frenar','brake','brake'],['quedar libre','coast','stop']];
const PUERTO='ABCDEF'.split('').map(p=>[p,p,p]),GIRA=[['clockwise','clockwise','CLOCKWISE'],['counterclockwise','counterclockwise','COUNTERCLOCKWISE']];
export const COLORES=[['rojo','red','RED'],['amarillo','yellow','YELLOW'],['verde','green','GREEN'],['azul','blue','BLUE'],['blanco','white','WHITE'],['negro','black','BLACK'],['ninguno','none','NONE'],['naranja','orange','ORANGE'],['cian','cyan','CYAN'],['violeta','violet','VIOLET'],['magenta','magenta','MAGENTA'],['gris','gray','GRAY']];
const ICONOS=[['corazón','heart','HEART'],['cara feliz','happy face','HAPPY'],['cara triste','sad face','SAD'],['flecha arriba','arrow up','UP'],['flecha abajo','arrow down','DOWN'],['flecha izquierda','arrow left','LEFT'],['flecha derecha','arrow right','RIGHT'],['palomita','true','TRUE'],['cruz','false','FALSE'],['círculo','circle','CIRCLE'],['cuadro','square','SQUARE'],['pausa','pause','PAUSE']];
const BOTON=[['izquierdo','left','LEFT'],['derecho','right','RIGHT'],['central','center','CENTER'],['de Bluetooth','Bluetooth','BLUETOOTH']];
const PID=[['la distancia','distance','distance_control'],['la dirección','heading','heading_control']];
export const CATS=[['conf','Configurar','Setup','#56636f'],['mov','Mover','Drive','#2468c9'],['mot','Motores','Motors','#7a3fc2'],['sen','Sensores','Sensors','#0b7c73'],['hub','Hub','Hub','#b0307e'],['con','Control','Control','#a55a00'],['ope','Operaciones','Operators','#3b7d23'],['var','Variables','Variables','#c33d1c'],['lis','Listas','Lists','#8f2f2f'],['fun','Funciones','Functions','#c01f3e'],['pyt','Python','Python','#3a4650']];
const B=(id,c,k,es,en,py,a={},d={},o={})=>({id,c,k,es,en,py,a,d,...o});
export const TABLA=[
// configurar
B('hub','conf','s','configurar el hub','set up the hub','hub = PrimeHub()'),
B('motg','conf','s','motor {N} en el puerto {P}, sentido {D}, engranes de {A} a {B}','motor {N} on port {P}, direction {D}, gears {A} to {B}','{N} = Motor(Port.{P}, Direction.{D}, gears=[{A}, {B}])',{N:'N',P:PUERTO,D:GIRA,A:'n',B:'n'},{N:['pinza','claw'],P:'C',A:24,B:40},{dev:'m',alt:[['{N} = Motor(Port.{P}, gears=[{A}, {B}])',{D:'CLOCKWISE'}]]}),
B('mot','conf','s','motor {N} en el puerto {P}, sentido {D}','motor {N} on port {P}, direction {D}','{N} = Motor(Port.{P}, Direction.{D})',{N:'N',P:PUERTO,D:GIRA},{N:['motor','motor']},{dev:'m',alt:[['{N} = Motor(Port.{P})',{D:'CLOCKWISE'}]]}),
B('sen','conf','s','sensor de color {N} en el puerto {P}','color sensor {N} on port {P}','{N} = ColorSensor(Port.{P})',{N:'N',P:PUERTO},{N:['sensor','sensor'],P:'E'},{dev:'c'}),
B('base','conf','s','robot {N} con rueda izquierda {L} y rueda derecha {R}, diámetro {W} mm, distancia entre ruedas {T} mm','robot {N} with left wheel {L} and right wheel {R}, diameter {W} mm, axle track {T} mm','{N} = DriveBase({L}, {R}, wheel_diameter={W}, axle_track={T})',{N:'N',L:'m',R:'m',W:'n',T:'n'},{N:['robot','robot'],W:55.8,T:88.6},{dev:'d',alt:[['{N} = DriveBase({L}, {R}, {W}, {T})',{}]]}),
B('crono','conf','s','cronómetro {N}','timer {N}','{N} = StopWatch()',{N:'N'},{N:['reloj','timer']},{dev:'t'}),
B('gyro','conf','s','{R}: {G} el giroscopio','{R}: {G} the gyro','{R}.use_gyro({G})',{R:'d',G:[['activar','enable','True'],['desactivar','disable','False']]}),
B('corr','conf','s','corrección del giroscopio: una vuelta completa mide {A} °','gyro correction: one full turn reads {A} °','hub.imu.settings(heading_correction={A})',{A:'n'},{A:361.4}),
B('vel4','conf','s','{R}: velocidad {A} mm/s, aceleración {B}, giro {C} °/s, aceleración de giro {D}','{R}: speed {A} mm/s, acceleration {B}, turn rate {C} °/s, turn acceleration {D}','{R}.settings({A}, {B}, {C}, {D})',{R:'d',A:'n',B:'n',C:'n',D:'n'},{A:300,B:700,C:150,D:600},{alt:[['{R}.settings(straight_speed={A}, straight_acceleration={B}, turn_rate={C}, turn_acceleration={D})',{}]]}),
B('vel2','conf','s','{R}: velocidad {A} mm/s, aceleración {B} mm/s²','{R}: speed {A} mm/s, acceleration {B} mm/s²','{R}.settings(straight_speed={A}, straight_acceleration={B})',{R:'d',A:'n',B:'n'},{A:200,B:400},{alt:[['{R}.settings({A}, {B})',{}]]}),
B('velg','conf','s','{R}: velocidad de giro {A} °/s, aceleración de giro {B} °/s²','{R}: turn rate {A} °/s, turn acceleration {B} °/s²','{R}.settings(turn_rate={A}, turn_acceleration={B})',{R:'d',A:'n',B:'n'},{A:150,B:600}),
B('detec','conf','s','{C}: detectar solo los colores {L}','{C}: only detect the colors {L}','{C}.detectable_colors({L})',{C:'c',L:'v'},{L:'#colores'}),
// mover
B('recto','mov','s','{R}: avanzar {D} mm {W}','{R}: drive {D} mm {W}','~{R}.straight({D}{W})',{R:'d',D:'n',W:FIN},{D:200},{ex:'W'}),
B('gira','mov','s','{R}: girar {D} ° {W}','{R}: turn {D} ° {W}','~{R}.turn({D}{W})',{R:'d',D:'n',W:FIN},{D:90},{ex:'W'}),
B('curva','mov','s','{R}: curva de radio {A} mm, ángulo {D} ° {W}','{R}: curve with radius {A} mm, angle {D} ° {W}','~{R}.curve({A}, {D}{W})',{R:'d',A:'n',D:'n',W:FIN},{A:150,D:90},{ex:'W'}),
B('arcod','mov','s','{R}: curva de radio {A} mm, distancia {D} mm {W}','{R}: curve with radius {A} mm, distance {D} mm {W}','~{R}.arc({A}, distance={D}{W})',{R:'d',A:'n',D:'n',W:FIN},{A:150,D:200},{ex:'W'}),
B('maneja','mov','s','{R}: avanzar de forma continua a {A} mm/s, giro de {B} °/s','{R}: drive continuously at {A} mm/s, turning at {B} °/s','{R}.drive({A}, {B})',{R:'d',A:'n',B:'n'},{A:150,B:0}),
B('parar','mov','s','{R}: detenerse y {W}','{R}: stop and {W}','{R}.{W}()',{R:'d',W:[PARA[2],PARA[1],PARA[0]]}),
B('rcero','mov','s','{R}: reiniciar distancia y ángulo a 0','{R}: reset distance and angle to 0','{R}.reset()',{R:'d'},{},{alt:[['{R}.reset(0, 0)',{}]]}),
B('rpone','mov','s','{R}: establecer distancia en {A} mm y ángulo en {B} °','{R}: set distance to {A} mm and angle to {B} °','{R}.reset({A}, {B})',{R:'d',A:'n',B:'n'},{A:0,B:90}),
B('dist','mov','e','distancia de {R} en mm','distance of {R} in mm','{R}.distance()',{R:'d'}),
B('rang','mov','e','ángulo de {R} en °','angle of {R} in °','{R}.angle()',{R:'d'}),
B('rlisto','mov','b','¿{R} terminó el movimiento?','{R} has finished moving?','{R}.done()',{R:'d'}),
B('ratora','mov','b','¿{R} está bloqueado?','{R} is stalled?','{R}.stalled()',{R:'d'}),
B('rpid','mov','s','{R}: PID de {W}: kp {A} ki {B} kd {C}','{R}: PID of {W}: kp {A} ki {B} kd {C}','{R}.{W}.pid(kp={A}, ki={B}, kd={C})',{R:'d',W:PID,A:'n',B:'n',C:'n'},{A:20000,B:0,C:2000}),
// motores
B('mgira','mot','s','{M}: girar {D} ° a {A} °/s {W}','{M}: run {D} ° at {A} °/s {W}','~{M}.run_angle({A}, {D}{W})',{M:'m',D:'n',A:'n',W:FIN},{D:90,A:500},{ex:'W'}),
B('mva','mot','s','{M}: ir a la posición {D} ° a {A} °/s {W}','{M}: go to position {D} ° at {A} °/s {W}','~{M}.run_target({A}, {D}{W})',{M:'m',D:'n',A:'n',W:FIN},{D:0,A:550},{ex:'W'}),
B('mtiem','mot','s','{M}: girar durante {D} ms a {A} °/s {W}','{M}: run for {D} ms at {A} °/s {W}','~{M}.run_time({A}, {D}{W})',{M:'m',D:'n',A:'n',W:FIN},{D:200,A:400},{ex:'W'}),
B('mtope','mot','s','{M}: girar a {A} °/s hasta que se bloquee, potencia máxima {B} %, y {W}','{M}: run at {A} °/s until stalled, maximum power {B} %, then {W}','~{M}.run_until_stalled({A}, then=Stop.{W}, duty_limit={B})',{M:'m',A:'n',B:'n',W:[['mantener la posición','hold position','HOLD'],['frenar','brake','BRAKE'],['quedar libre','coast','COAST']]},{A:550,B:50}),
B('mrun','mot','s','{M}: girar de forma continua a {A} °/s','{M}: run continuously at {A} °/s','{M}.run({A})',{M:'m',A:'n'},{A:500}),
B('mdc','mot','s','{M}: aplicar {A} % de potencia','{M}: apply {A} % power','{M}.dc({A})',{M:'m',A:'n'},{A:50}),
B('mpara','mot','s','{M}: detenerse y {W}','{M}: stop and {W}','{M}.{W}()',{M:'m',W:PARA}),
B('mcero','mot','s','{M}: establecer la posición actual como {A} °','{M}: set the current position to {A} °','{M}.reset_angle({A})',{M:'m',A:'n'},{A:0}),
B('mang','mot','e','posición de {M} en °','position of {M} in °','{M}.angle()',{M:'m'}),
B('mvel','mot','e','velocidad de {M} en °/s','speed of {M} in °/s','{M}.speed()',{M:'m'}),
B('mcar','mot','e','carga de {M} en mNm','load on {M} in mNm','{M}.load()',{M:'m'}),
B('matora','mot','b','¿{M} está bloqueado?','{M} is stalled?','{M}.stalled()',{M:'m'}),
B('mlisto','mot','b','¿{M} terminó el movimiento?','{M} has finished moving?','{M}.done()',{M:'m'}),
B('mpid','mot','s','{M}: PID: kp {A} ki {B} kd {C}','{M}: PID: kp {A} ki {B} kd {C}','{M}.control.pid(kp={A}, ki={B}, kd={C})',{M:'m',A:'n',B:'n',C:'n'},{A:20000,B:0,C:2000}),
// sensores
B('ve','sen','b','¿{C} detecta {K}?','{C} detects {K}?','~{C}.color() == Color.{K}',{C:'c',K:COLORES}),
B('color','sen','e','color detectado por {C}','color detected by {C}','~{C}.color()',{C:'c'}),
B('refl','sen','e','luz reflejada medida por {C} (0 a 100)','reflected light measured by {C} (0 to 100)','~{C}.reflection()',{C:'c'}),
B('hsv','sen','e','{H} medido por {C}','{H} measured by {C}','{C}.hsv().{H}',{H:[['tono','hue','h'],['saturación','saturation','s'],['brillo','brightness','v']],C:'c'},{},{pa:'(await {C}.hsv()).{H}'}),
B('amb','sen','e','luz ambiente medida por {C}','ambient light measured by {C}','~{C}.ambient()',{C:'c'}),
B('ccol','sen','e','color {K}','color {K}','Color.{K}',{K:COLORES}),
B('chsv','sen','e','color con tono {A} saturación {B} brillo {C}','color with hue {A} saturation {B} brightness {C}','Color({A}, {B}, {C})',{A:'n',B:'n',C:'n'},{A:0,B:0,C:65}),
B('rumbo','sen','e','orientación del giroscopio en °','gyro heading in °','hub.imu.heading()'),
B('rumbo0','sen','s','establecer la orientación actual como {A} °','set the current gyro heading to {A} °','hub.imu.reset_heading({A})',{A:'n'},{A:0}),
B('incl','sen','e','inclinación {I} en °','tilt {I} in °','hub.imu.tilt()[{I}]',{I:[['adelante o atrás','forward or back','0'],['hacia los lados','to the sides','1']]}),
B('quieto','sen','b','¿el robot está inmóvil?','the robot is stationary?','hub.imu.stationary()'),
B('boton','sen','b','¿el botón {K} está presionado?','the {K} button is pressed?','Button.{K} in hub.buttons.pressed()',{K:BOTON}),
B('tiempo','sen','e','tiempo de {T} en ms','time on {T} in ms','{T}.time()',{T:'t'}),
B('tcero','sen','s','{T}: {W}','{T}: {W}','{T}.{W}()',{T:'t',W:[['reiniciar a 0','reset to 0','reset'],['pausar','pause','pause'],['continuar','resume','resume']]}),
B('pila','sen','e','voltaje de la batería en mV','battery voltage in mV','hub.battery.voltage()'),
// hub
B('di','hub','s','mostrar mensaje {A}','show message {A}','print({A})',{A:'v'},{A:['Hola','Hello']}),
B('di2','hub','s','mostrar mensaje {A} {B}','show message {A} {B}','print({A}, {B})',{A:'v',B:'v'},{A:['Distancia:','Distance:'],B:'#dist'}),
B('di3','hub','s','mostrar mensaje {A} {B} {C}','show message {A} {B} {C}','print({A}, {B}, {C})',{A:'v',B:'v',C:'v'},{},{oculto:1}),
B('beep','hub','s','emitir un tono de {A} Hz durante {B} ms','play a {A} Hz tone for {B} ms','~hub.speaker.beep({A}, {B})',{A:'n',B:'n'},{A:500,B:100},{alt:[['hub.speaker.beep()',{A:500,B:100}]]}),
B('notas','hub','s','reproducir las notas {L} a {A} pulsos por minuto','play notes {L} at {A} beats per minute','~hub.speaker.play_notes({L}, {A})',{L:'v',A:'n'},{L:'#notas',A:120}),
B('vol','hub','s','establecer el volumen en {A} %','set volume to {A} %','hub.speaker.volume({A})',{A:'n'},{A:50}),
B('luz','hub','s','encender la luz del hub en color {K}','turn on the hub light in {K}','hub.light.on(Color.{K})',{K:COLORES}),
B('luz0','hub','s','apagar la luz del hub','turn off the hub light','hub.light.off()'),
B('icono','hub','s','pantalla: ícono {K}','display: icon {K}','hub.display.icon(Icon.{K})',{K:ICONOS}),
B('numero','hub','s','pantalla: número {A}','display: number {A}','hub.display.number({A})',{A:'n'},{A:7}),
B('texto','hub','s','pantalla: texto {A}','display: text {A}','~hub.display.text({A})',{A:'v'},{A:['HOLA','HELLO']}),
B('pixel','hub','s','pantalla: fila {A} columna {B} con brillo {C} %','display: row {A} column {B} at {C} % brightness','hub.display.pixel({A}, {B}, {C})',{A:'n',B:'n',C:'n'},{A:0,B:0,C:100}),
B('pant0','hub','s','apagar la pantalla','turn off the display','hub.display.off()'),
// control
B('espera','con','s','esperar {A} ms','wait {A} ms','~wait({A})',{A:'n'},{A:500}),
B('hasta','con','s','esperar hasta que {C}','wait until {C}','while not {C}:\n    ~wait(5)',{C:'b'}),
B('rep','con','s','repetir {A} veces {S}','repeat {A} times {S}','for _ in range({A}):\n    {S}',{A:'n',S:'S'},{A:4}),
B('siempre','con','s','repetir por siempre {S}','repeat forever {S}','while True:\n    {S}',{S:'S'}),
B('hastaq','con','s','repetir hasta que {C} {S}','repeat until {C} {S}','while not {C}:\n    {S}',{C:'b',S:'S'}),
B('mientras','con','s','repetir mientras {C} {S}','repeat while {C} {S}','while {C}:\n    {S}',{C:'b',S:'S'}),
B('si','con','s','si {C} {S}','if {C} {S}','if {C}:\n    {S}',{C:'b',S:'S'}),
B('sino','con','s','si {C} {S} si no {E}','if {C} {S} else {E}','if {C}:\n    {S}\nelse:\n    {E}',{C:'b',S:'S',E:'S'}),
B('cuenta','con','s','contar con {V} desde {A} hasta antes de {B} {S}','count with {V} from {A} up to but not including {B} {S}','for {V} in range({A}, {B}):\n    {S}',{V:'V',A:'n',B:'n',S:'S'},{A:0,B:10}),
B('cadenum','con','s','contar con {V} desde 0 hasta antes de {B} {S}','count with {V} from 0 up to but not including {B} {S}','for {V} in range({B}):\n    {S}',{V:'V',B:'n',S:'S'},{B:10},{oculto:1}),
B('sal','con','s','salir del ciclo','exit the loop','break'),
B('sigue','con','s','continuar con la siguiente repetición','continue with the next repetition','continue'),
B('fin','con','s','terminar el programa','end the program','raise SystemExit'),
// operaciones
B('mas','ope','e','{A} + {B}','{A} + {B}','{A} + {B}',{A:'n',B:'n'},{A:1,B:1}),
B('menos','ope','e','{A} − {B}','{A} − {B}','{A} - {B}',{A:'n',B:'n'},{A:1,B:1}),
B('por','ope','e','{A} × {B}','{A} × {B}','{A} * {B}',{A:'n',B:'n'},{A:2,B:2}),
B('entre','ope','e','{A} ÷ {B}','{A} ÷ {B}','{A} / {B}',{A:'n',B:'n'},{A:10,B:2}),
B('otraop','ope','e','{A} {O} {B}','{A} {O} {B}','{A} {O} {B}',{A:'n',O:[['división entera entre','integer division by','//'],['residuo entre','remainder of dividing by','%'],['elevado a','to the power of','**']],B:'n'},{A:10,B:3},{ex:'O'}),
B('neg','ope','e','negativo de {A}','negative of {A}','-{A}',{A:'n'},{A:1}),
B('comp','ope','b','{A} {O} {B}','{A} {O} {B}','{A} {O} {B}',{A:'v',O:[['<','<','<'],['>','>','>'],['=','=','=='],['≠','≠','!='],['≤','≤','<='],['≥','≥','>=']],B:'v'},{A:'#refl',B:50},{ex:'O'}),
B('yy','ope','b','{A} y {B}','{A} and {B}','{A} and {B}',{A:'b',B:'b'}),
B('oo','ope','b','{A} o {B}','{A} or {B}','{A} or {B}',{A:'b',B:'b'}),
B('noo','ope','b','no {A}','not {A}','not {A}',{A:'b'}),
B('bool','ope','b','{A}','{A}','{A}',{A:[['verdadero','true','True'],['falso','false','False']]}),
B('fun1','ope','e','{F} de {A}','{F} of {A}','{F}({A})',{F:[['valor absoluto','absolute value','abs'],['redondear','round','round'],['parte entera','integer part','int'],['raíz cuadrada','square root','sqrt'],['seno (radianes)','sine (radians)','sin'],['coseno (radianes)','cosine (radians)','cos'],['conversión a radianes','to radians','radians'],['conversión a grados','to degrees','degrees'],['texto','text','str']],A:'v'},{A:-5}),
B('fun2','ope','e','{F} {A} y {B}','{F} {A} and {B}','{F}({A}, {B})',{F:[['mínimo entre','minimum of','min'],['máximo entre','maximum of','max'],['número aleatorio entre','random number between','randint'],['ángulo hacia (y, x), en radianes,','angle to (y, x), in radians,','atan2']],A:'n',B:'n'},{A:1,B:10}),
B('tern','ope','e','{A} si {C}, si no {B}','{A} if {C}, else {B}','{A} if {C} else {B}',{A:'v',C:'b',B:'v'},{A:1,B:-1}),
// variables
B('pon','var','s','asignar a {V} el valor {A}','set {V} to {A}','{V} = {A}',{V:'V',A:'v'},{A:0}),
B('suma','var','s','sumar a {V} el valor {A}','change {V} by {A}','{V} += {A}',{V:'V',A:'n'},{A:1}),
// listas
B('largo','lis','e','cantidad de elementos de {L}','number of items in {L}','len({L})',{L:'v'}),
B('dame','lis','e','elemento {A} de {L} (el primero es 0)','item {A} of {L} (the first is 0)','{L}[{A}]',{A:'n',L:'v'},{A:0}),
B('mete','lis','s','agregar {A} al final de {L}','add {A} to the end of {L}','{L}.append({A})',{A:'v',L:'v'},{A:1}),
B('cambia','lis','s','reemplazar el elemento {A} de {L} por {B}','replace item {A} of {L} with {B}','{L}[{A}] = {B}',{A:'n',L:'v',B:'v'},{A:0,B:1}),
B('quita','lis','s','eliminar el elemento {A} de {L}','remove item {A} of {L}','{L}.pop({A})',{A:'n',L:'v'},{A:0}),
B('esta','lis','b','¿{A} está en {L}?','{A} is in {L}?','{A} in {L}',{A:'v',L:'v'},{A:1}),
B('cada','lis','s','para cada {V} de {L} {S}','for each {V} in {L} {S}','for {V} in {L}:\n    {S}',{V:'V',L:'v',S:'S'}),
// funciones
B('regresa','fun','s','devolver {A}','return {A}','return {A}',{A:'v'},{A:0}),
B('regresa0','fun','s','terminar la función','end the function','return')];
export const T1=Object.fromEntries(TABLA.map(b=>[b.id,b]));
// formas de escribir cada bloque, para reconocerlo en un código: [bloque, clase, código, lo que ya se sabe]
export const formas=()=>TABLA.flatMap(b=>{const F=[[b.py,{}],...(b.alt||[])].flatMap(([p,x])=>b.ex&&p.includes(`{${b.ex}}`)?b.a[b.ex].map(o=>[p.replace(`{${b.ex}}`,o[2]),{...x,[b.ex]:o[2]}]):[[p,x]]);
  return F.map(([p,x])=>({id:b.id,k:b.k,py:p.replace(/~/g,''),x,a:Object.fromEntries(Object.entries(b.a).map(([n,t])=>[n,Array.isArray(t)?t.map(o=>o[2]):t])),dev:b.dev||null}))});
// de dónde se importa cada nombre; los imports se escriben solos con lo que use el programa
export const LIB=[['pybricks.hubs','PrimeHub InventorHub'],['pybricks.pupdevices','Motor ColorSensor UltrasonicSensor ForceSensor DCMotor Light ColorLightMatrix ColorDistanceSensor InfraredSensor TiltSensor PFMotor Remote MarioHub DuploTrain TechnicMoveHub'],['pybricks.iodevices','PlayStationController XboxController PUPDevice UARTDevice LWP3Device'],['pybricks.messaging','BLERadio AppData HubNetwork'],['pybricks.parameters','Port Direction Stop Color Button Side Axis Icon'],['pybricks.robotics','DriveBase GyroDriveBase Car'],['pybricks.tools','wait StopWatch multitask run_task maybe_async hub_menu read_input_byte Matrix vector cross'],['umath','sqrt sin cos tan asin acos atan atan2 radians degrees pi e floor ceil fabs fmod exp log pow trunc copysign modf'],['urandom','randint choice random uniform randrange getrandbits seed']];
