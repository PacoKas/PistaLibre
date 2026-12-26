// Los cuerpos de robot que conoce el simulador. El de siempre ('base') vive en sim.js y robot.js; los demás se describen aquí.
// Medidas en mm sobre el robot: x adelante, y arriba, z a su derecha; el origen es el centro del eje de las llantas, en el piso.
// Motores: 65 y 66 llantas (puertos A y B del robot de fábrica); los demás mueven una articulación cada uno.
const D=Math.PI/180;
// partes que comparten: motores de las llantas, rieles, hub, torres del elevador y sensores. Salen del modelo LEGO (modelo/junior.bin y senior.bin)
const CHASIS=[[-12,60,8,48,0,32],[-60,12,8,48,-32,0],[-44,44,40,48,32,40],[-44,44,40,48,-40,-32],[28,52,40,48,24,32],[-52,-28,40,48,-32,-24],
  [52,60,48,56,-56,48],[-60,-52,48,56,-48,56],[52,60,56,72,-48,40],[-76,-20,56,88,-48,40],[-12,60,72,96,-24,8],[-4,4,24,144,40,48],[-4,4,24,144,-48,-40],[44,68,12,32,48,72]];

// ---- Junior: dos garras independientes sobre un elevador de paralelogramo ----
const R=80,A0=-28*D,PIV=[0,108],TOMA=[PIV[0]+R*Math.cos(A0),PIV[1]+R*Math.sin(A0)];
// el marco que sube y baja con los dos motores de la herramienta
const CARRO=[[66.6,74.6,58,98,40,48],[66.6,74.6,58,98,-48,-40],[66.6,90.6,26.4,66.4,-72,72],[90.6,98.6,34.4,58.4,-64,60],[74.6,98.6,34.4,42.4,-88,88],[90.6,98.6,26.4,34.4,16,56],[90.6,98.6,26.4,34.4,-56,-16],[90.6,98.6,34.4,74.4,64,72],[90.6,98.6,34.4,74.4,-72,-64]];
const junior={nombre:'Junior',puertos:{izquierdo:'A',derecho:'B',pinza_i:'C',pinza_d:'D',lado:'E',elevador:'F'},
  ficha:{nombre:'PistaLibre Junior',peso:.64,eje:88.6},
  com:[-24,52],cajas:CHASIS,
  lado:[56,20,72],
  // carro: lo que sube y baja. Sus cajas están medidas con el elevador abajo
  sube:{m:70,k:8/40,min:A0-.5*D,max:28.5*D,a0:A0,R,piv:PIV,toma:TOMA,K:9,C:.12,brazo:.035,masa:.165,com:[80,44],
    cajas:[...CARRO,[98.6,106.6,10.4,34.4,-28,28],[98.6,138.6,10.4,18.4,-28,-20,1],[98.6,138.6,10.4,18.4,20,28,1]]},
  // dedos: giran sobre un eje vertical que va en el carro. 0 del motor = abierto 40°
  dedos:[-1,1].map(s=>({m:s<0?67:68,k:8/24,s,eje:[78.6,s*76],a0:40*D,min:-40*D,max:93*D,K:3,C:.02,masa:.016,com:[34,14],cajas:[[-4,68,10.4,18.4,-4,4,1],[-4,12,2.4,10.4,-4,4],[12,68,2.4,18.4,...(s<0?[-12,-4]:[4,12])],[20,28,18.4,26.4,...(s<0?[-12,4]:[-4,12])],[52,60,18.4,26.4,...(s<0?[-12,4]:[-4,12])],[-12,12,18.4,26.4,-12,12]]}))};

// ---- Senior: dos brazos en L que se cierran como una caja, sobre el mismo elevador ----
const senior={nombre:'Senior',puertos:{izquierdo:'A',derecho:'B',brazo_i:'C',brazo_d:'D',lado:'E',elevador:'F'},
  ficha:{nombre:'PistaLibre Senior',peso:.66,eje:88.6},
  com:[-17,53],cajas:CHASIS.map(c=>c[0]==-76?[-52,-20,56,112,-48,40]:c),lado:junior.lado,   // hub de pie: con el separador, el robot mide 246 mm
  sube:{...junior.sube,com:[78,42],cajas:[...CARRO,[66.6,74.6,2.4,18.4,-64,60],[98.6,186.6,58.4,66.4,-8,8],[98.6,106.6,50.4,74.4,-16,16],[170.6,186.6,2.4,58.4,-8,8,1]]},
  // 0 del motor = cerrado: los dos ganchos casi se tocan al frente. Las puntas van a 22.5° para apretar parejo contra el separador
  dedos:[-1,1].map(s=>{const w=(a,b)=>s<0?[a,b]:[-b,-a];return{m:s<0?67:68,k:8/24,s,eje:[78.6,s*76],a0:4*D,min:2*D,max:100*D,K:3,C:.02,masa:.022,com:[50,14],
    cajas:[[-4,84,2.4,18.4,-4,4],[76,84,2.4,10.4,...w(0,60)],[76,84,10.4,18.4,...w(0,52)],[76,84,18.4,26.4,...w(-4,52)],[77.2,101.2,10.4,18.4,...w(66.2,74.2),1,22.5*s],[12,20,2.4,10.4,...(s<0?[4,12]:[-12,-4])],[-12,12,18.4,26.4,-12,12]]}})};

// cómo se declaran sus motores en un programa, y qué nombre toma cada pinza del robot base en los códigos de la guía
junior.pinzas=['pinza_d','pinza_i'];senior.pinzas=['brazo_d','brazo_i'];
junior.codigo={es:`# Garras: -50 = abierta, 40 = derecha al frente, 80 = cerrada
pinza_i = Motor(Port.C, gears=[8, 24])    # garra izquierda
pinza_d = Motor(Port.D, gears=[8, 24])    # garra derecha
# Elevador: 0 = abajo, 56 = arriba
elevador = Motor(Port.F, gears=[8, 40])
lado = ColorSensor(Port.E)    # apunta a la derecha del robot
`,en:`# Claws: -50 = open, 40 = straight ahead, 80 = closed
left_claw = Motor(Port.C, gears=[8, 24])
right_claw = Motor(Port.D, gears=[8, 24])
# Lift: 0 = down, 56 = up
lift = Motor(Port.F, gears=[8, 40])
side_sensor = ColorSensor(Port.E)    # points to the right of the robot
`};
senior.codigo={es:`# Brazos: 0 = caja cerrada, 90 = abiertos hacia los lados
brazo_i = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # brazo izquierdo
brazo_d = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # brazo derecho
# Elevador: 0 = abajo, 56 = arriba
elevador = Motor(Port.F, gears=[8, 40])
lado = ColorSensor(Port.E)    # apunta a la derecha del robot
`,en:`# Arms: 0 = box closed, 90 = open to the sides
left_arm = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[8, 24])
right_arm = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[8, 24])
# Lift: 0 = down, 56 = up
lift = Motor(Port.F, gears=[8, 40])
side_sensor = ColorSensor(Port.E)    # points to the right of the robot
`};
export const CUERPOS={junior,senior};
export const cuerpo=P=>CUERPOS[P?.cuerpo]||null;
// la posición de salida de sus tres articulaciones: garra izquierda, garra derecha y elevador
export const reposo=K=>[...K.dedos.map(d=>-d.s*d.a0),K.sube.a0];
