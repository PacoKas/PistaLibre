// Guía de Pybricks para empezar desde cero. Habla de cualquier robot: lo propio de cada uno sale de su ficha (perfil.js).
// Cada tema: [id, título, [entradas]]. Entrada: {h título, p texto, c código, run: programa completo}
import { propio } from './perfil.js';
import { REF } from './referencia.js';
import { idioma,sintaxis } from './idioma.js';
import { D } from './pista.js';
// el inicio de un programa con el robot PistaLibre Elementary; propio() le pone los puertos y las medidas del robot activo
export const CABEZA=`from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch

hub = PrimeHub()
izquierdo = Motor(Port.A, Direction.COUNTERCLOCKWISE)
derecho = Motor(Port.B)
# Pinzas: el motor mueve un engrane de 24 dientes y el brazo lleva uno de 40.
# 0 = abierta, 65 = brazos derechos, 100 = cerrada
pinza_a = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[24, 40])  # adelante
pinza_b = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[24, 40])  # atrás
lado = ColorSensor(Port.E)    # apunta a la derecha del robot
piso = ColorSensor(Port.F)    # apunta a la pista, al frente y un poco a la izquierda

robot = DriveBase(izquierdo, derecho, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

`;
const L={gyro:'robot.use_gyro(True)', // en inglés los pasa idioma.js
 pidr:`KP = 2
KI = 0
KD = 0.05

rumbo = hub.imu.heading()
suma = 0
antes = 0
izquierdo.reset_angle(0)
while izquierdo.angle() < 1000:
    error = rumbo - hub.imu.heading()
    suma = suma + error * 0.01
    cambio = (error - antes) / 0.01
    antes = error
    corrige = KP * error + KI * suma + KD * cambio
    izquierdo.dc(50 + corrige)
    derecho.dc(50 - corrige)
    wait(10)
izquierdo.hold()
derecho.hold()`,pidg:`KP = 4
KD = 0.2

meta = hub.imu.heading() + 90
antes = 90
for i in range(200):
    error = meta - hub.imu.heading()
    cambio = (error - antes) / 0.01
    antes = error
    fuerza = max(-60, min(60, KP * error + KD * cambio))
    izquierdo.dc(fuerza)
    derecho.dc(-fuerza)
    wait(10)
izquierdo.hold()
derecho.hold()
print(hub.imu.heading())`,pidv:'print(robot.heading_control.pid())\nprint(robot.distance_control.pid())',
 first:'robot.straight(300)\nrobot.turn(90)\nrobot.straight(150)\nprint("Listo")',order:'robot.straight(200)\nwait(1000)\nrobot.straight(-200)',
 mdef:'motor = Motor(Port.A)\nmotor_al_reves = Motor(Port.B, Direction.COUNTERCLOCKWISE)',gear:'brazo = Motor(Port.C, gears=[12, 36])',sdef:'sensor = ColorSensor(Port.D)',
 mrun:'pinza_a.run(300)\nwait(500)\npinza_a.stop()',mstop:'pinza_a.stop()\npinza_a.brake()\npinza_a.hold()',ultra:'from pybricks.pupdevices import UltrasonicSensor\n\nultra = UltrasonicSensor(Port.D)\nprint(ultra.distance())',force:'from pybricks.pupdevices import ForceSensor\n\nboton = ForceSensor(Port.D)\nprint(boton.pressed(), boton.force())',
 disp:'hub.display.number(7)\nwait(1000)',luz:'hub.light.on(Color.GREEN)\nwait(1000)',base:'robot = DriveBase(izquierdo, derecho, wheel_diameter=56, axle_track=112)',
 vels:'robot.settings(straight_speed=400)\nrobot.straight(600)\nwait(500)\nrobot.settings(straight_speed=80)\nrobot.straight(150)',none:'robot.settings(straight_speed=400)\nrobot.straight(600, then=Stop.NONE)\nrobot.settings(straight_speed=80)\nrobot.straight(150)',
 str:'robot.straight(300)',turn:'robot.turn(90)',arc:'robot.arc(200, angle=90)',set:'robot.settings(straight_speed=300, straight_acceleration=600,\n               turn_rate=150, turn_acceleration=500)',drive:'robot.drive(150, 0)\nwait(2000)\nrobot.stop()',dist:'print(robot.distance(), robot.angle())\nrobot.reset()',
 target:'pinza_a.run_target(550, 50)',angle:'pinza_a.run_angle(550, 40)',grab:'pinza_a.run_target(550, 50)\nrobot.straight(60)\npinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)\nrobot.straight(-60)',stall:'pinza_a.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)',mang:'print(pinza_a.angle())',
 color:'print(lado.color())',refl:'print(piso.reflection())',hsv:'print(lado.hsv())',detect:'lado.detectable_colors([Color.RED, Color.GREEN, Color.NONE])',head:'print(hub.imu.heading())',
 line:'robot.drive(100, 0)\nwhile piso.reflection() < 80:\n    wait(10)\nrobot.stop()',
 wait:'wait(1000)',print:'print("Voy aquí")',watch:'reloj = StopWatch()\nrobot.straight(200)\nprint(reloj.time())',beep:'hub.speaker.beep()',
 vari:'distancia = 250\nrobot.straight(distancia)\nrobot.straight(-distancia)',iff:'if lado.color() == Color.GREEN:\n    robot.straight(100)\nelse:\n    robot.straight(-50)',forr:'for i in range(4):\n    robot.straight(100)\n    robot.turn(90)',whil:'robot.reset()\nrobot.drive(150, 0)\nwhile robot.distance() < 300:\n    wait(10)\nrobot.stop()',func:'def ida_y_vuelta(mm):\n    robot.straight(mm)\n    robot.straight(-mm)\n\nida_y_vuelta(150)\nida_y_vuelta(250)',
 equi:'from equipo import *\n\navanza(20, 0)\ngira(90)\navanza(10, 90)',
 multi:'from pybricks.tools import multitask, run_task\n\nasync def main():\n    await multitask(\n        robot.straight(300),\n        pinza_a.run_target(200, 90),\n    )\n\nrun_task(main())',
 square:'pinza_b.run_target(550, -24)\nrobot.drive(-120, 0)\nwait(1500)\nrobot.stop()\nwait(150)\nrobot.reset(0, 0)\nrobot.straight(120)',soft:'robot.settings(straight_acceleration=500, turn_acceleration=400)',rough:'robot.settings(480, 9000, 330, 3000)\nrobot.straight(400)\nrobot.turn(90)\nrobot.straight(150)',eq:'distancia = 100\nif distancia == 100:\n    print("Son iguales")',indent:'for i in range(2):\n    print("adentro")\nprint("afuera")',smooth:'robot.settings(300, 600, 150, 500)\nrobot.straight(400)\nrobot.turn(90)\nrobot.straight(150)'};
const T={es:[
 ['inicio','Primeros pasos',[
  {h:'¿Qué es un programa?',p:'Una lista de instrucciones. El robot las sigue en orden, de arriba hacia abajo, y termina una antes de empezar la siguiente.',c:'order',run:1},
  {h:'Tu primer programa',p:'El robot avanza 300 mm, gira a la derecha y vuelve a avanzar. Cambia los números y compara el resultado.',c:'first',run:1},
  {h:'La configuración inicial',p:'Las primeras líneas dicen qué motores y sensores tiene el robot y en qué puertos están. Con Nuevo ya vienen incluidas para el robot activo. Escribe tu código debajo de ellas.'},
  {h:'Comentarios',p:'El robot ignora todo lo que va después de #. Úsalo para anotar qué hace cada parte.'}]],
 ['reto','El reto y la pista',[
  {h:'Misiones y puntos',p:'Notas: 20 puntos cada una en el cuadro de su color, 10 si quedan en el borde. Cables: 15 cada uno junto a una bocina. Micrófono: 20 junto al amplificador. Instrumentos: 15 cada uno en el escenario. Bonus: 10 por cada pieza que no debe moverse. Máximo: 255.'},
  {h:'Límite de tiempo',p:'Cada intento dura 2 minutos como máximo. Al terminar, el robot se detiene y las piezas cuentan como quedaron.'},
  {h:'Coordenadas de la pista',p:'Se miden en milímetros desde la esquina inferior izquierda: x hacia la derecha, hasta 2362, y y hacia arriba, hasta 1143. El robot sale de x 2182, y 572, viendo a la izquierda. El botón Nombres muestra cada pieza y su destino, y Medir da distancias.'},
  {h:'Dónde empieza cada pieza (x, y)',p:'Notas, de izquierda a derecha: x 1231, 1363, 1495 (roja), 1627 (verde), 1759 y 1891, todas en y 1060. Micrófono: 1140, 94. Congas: 1288, 96. Guitarra: 1436, 94. Teclado: 1577, 102. Cables: 634, 1053 y 634, 90.'},
  {h:'A dónde va cada pieza (x, y)',p:'Amarilla: 1066, 551. Negra: 1221, 493. Roja: 1382, 527. Verde: 1549, 595. Azul: 1690, 659. Blanca: 1858, 756. Micrófono: 261, 743. Cables: 77, 936 y 77, 550. Escenario: de 0 a 394 en x y de 0 a 317 en y.'},
  {h:'Medidas del robot PistaLibre Elementary',p:'Las distancias del robot se cuentan desde el centro entre las dos llantas. Una nota queda sujeta a unos 90 mm de ahí. El sensor de lado está 48 mm adelante y apunta a la derecha. El sensor de piso está 56 mm adelante y 12 mm a la izquierda.'}]],
 ['partes','Configurar un robot',[
  {h:'Declarar un motor',p:'Indica el puerto donde está conectado, de la A a la F, y ponle un nombre. Si gira al revés de lo que necesitas, agrega Direction.COUNTERCLOCKWISE. En una base con dos llantas, normalmente se invierte la izquierda.',c:'mdef',solo:1},
  {h:'Motores con engranes',p:'gears lleva los dientes de cada engrane, empezando por el del motor. Así, los grados que escribes son los del mecanismo y no los del motor.',c:'gear',solo:1},
  {h:'Declarar un sensor',p:'Igual que un motor: el tipo de sensor, su puerto y un nombre que te ayude a recordar para qué sirve.',c:'sdef',solo:1},
  {h:'Unir las dos llantas',p:'DriveBase convierte los giros de los motores en milímetros y grados. wheel_diameter es el diámetro de la llanta y axle_track la distancia entre los centros de las dos, en milímetros.',c:'base',solo:1},
  {h:'Usar el giroscopio al avanzar y girar',p:'Con use_gyro(True), el robot corrige su dirección con el giroscopio del hub en lugar de usar solo las llantas.',c:'gyro'},
  {h:'Cambiar de robot',p:'Elige el robot activo en la parte de arriba. En Robot puedes agregar otros y cambiar sus puertos, y en Calibrar, sus medidas. Los ejemplos, los retos y esta guía se ajustan solos.'}]],
 ['mover','Movimiento',[
  {h:'Avanzar',p:'La distancia va en milímetros. Con un número negativo, retrocede.',c:'str'},{h:'Girar',p:'El ángulo va en grados. Positivo es a la derecha y negativo a la izquierda.',c:'turn'},
  {h:'Hacer una curva',p:'Primero va el radio en milímetros y después el ángulo en grados.',c:'arc'},
  {h:'Cambiar la velocidad',p:'La velocidad va en milímetros por segundo y la de giro en grados por segundo. La aceleración define qué tan rápido arranca y frena. Escríbelo antes de los movimientos.',c:'set'},
  {h:'Primero rápido y luego lento',p:'Cambia la velocidad antes de cada movimiento, las veces que quieras. Se conserva hasta que la vuelvas a cambiar. straight() frena solo al terminar; el wait() es opcional.',c:'vels',run:1},
  {h:'Cambiar de velocidad sin detenerse',p:'Con then=Stop.NONE, el robot no se detiene al terminar el primer tramo y sigue con el siguiente. Úsalo solo si después viene otro movimiento.',c:'none',run:1},
  {h:'Avanzar sin distancia fija',p:'El robot se mueve hasta que usas stop(). Los números son la velocidad y el giro.',c:'drive'},{h:'Consultar la distancia recorrida',p:'distance() da los milímetros y angle() los grados. reset() los pone en cero.',c:'dist'}]],
 ['pinzas','Motores y mecanismos',[
  {h:'Girar sin parar',p:'La velocidad va en grados por segundo. El motor sigue hasta que se lo indiques. Con un número negativo gira al revés.',c:'mrun'},
  {h:'Ir a un ángulo',p:'Primero va la velocidad y después el ángulo al que debe llegar. El 0 es la posición del motor al iniciar el programa. Los ángulos útiles dependen de cómo esté construido cada mecanismo.',c:'target'},
  {h:'Mover cierta cantidad',p:'Gira esos grados a partir de la posición actual.',c:'angle'},
  {h:'Girar hasta que algo lo detenga',p:'Sirve para sujetar piezas o llegar a un tope. duty_limit limita la fuerza, en porcentaje. Con run_target el programa se quedaría esperando si una pieza impide llegar al ángulo.',c:'stall'},
  {h:'Tres formas de detenerse',p:'stop() lo suelta y gira libre, brake() lo frena y hold() mantiene la posición aunque lo empujen.',c:'mstop'},
  {h:'Consultar el ángulo',p:'Muestra la posición actual del motor en grados.',c:'mang'},
  {h:'Ejemplo: tomar una pieza con una pinza',p:'Abre, se acerca, cierra y retrocede. Los ángulos son los del robot PistaLibre Elementary.',c:'grab'}]],
 ['sensores','Sensores',[
  {h:'Detectar un color',p:'El sensor de color dice el color más parecido a lo que tiene enfrente. Es más preciso de cerca y con el robot detenido.',c:'color'},
  {h:'Medir la luz reflejada',p:'Da un número de 0 a 100: bajo en negro y alto en blanco. Los valores cambian con la altura del sensor y la luz, así que mídelos con tu robot. LEGO recomienda poner el sensor a 16 mm de la pista, unos 2 módulos.',c:'refl'},
  {h:'Avanzar hasta una zona blanca',p:'El robot avanza y lee el piso hasta encontrar una zona clara.',c:'line'},
  {h:'Si confunde los colores',p:'hsv() muestra lo que mide el sensor: tono, saturación y brillo. Con esos datos puedes elegir qué colores debe buscar.',c:'hsv'},
  {h:'Limitar los colores',p:'Si el sensor solo busca los colores que vas a encontrar, comete menos errores. El negro no viene incluido: hay que agregarlo.',c:'detect'},
  {h:'Conocer la dirección del robot',p:'El giroscopio está dentro del hub y mide cuántos grados ha girado.',c:'head'},
  {h:'Medir la distancia a un objeto',p:'El sensor ultrasónico da la distancia en milímetros. Ningún robot del simulador lo tiene por ahora; úsalo en tu robot real.',c:'ultra',solo:1},
  {h:'Detectar si se presiona',p:'El sensor de fuerza indica si está presionado y con cuánta fuerza, en newtons. Ningún robot del simulador lo tiene por ahora.',c:'force',solo:1}]],
 ['decidir','Repetir y decidir',[
  {h:'Guardar un valor',p:'Dale un nombre y úsalo donde lo necesites. Si cambia, lo corriges en un solo lugar.',c:'vari'},{h:'Tomar una decisión',p:'Con if, el robot elige qué hacer. Las líneas con espacios al inicio dependen de esa condición.',c:'iff'},
  {h:'Repetir varias veces',p:'Repite lo que está dentro del ciclo las veces que indiques. Avanzar y girar 90° cuatro veces recorre un cuadrado.',c:'forr',run:1},{h:'Repetir mientras se cumpla algo',p:'El ciclo continúa mientras la condición sea cierta. Incluye siempre un wait(10) adentro.',c:'whil'},
  {h:'Crear tu propio comando',p:'Si repites los mismos pasos, agrúpalos con def y dales un nombre.',c:'func',run:1},{h:'Hacer dos cosas a la vez',p:'El robot avanza mientras mueve otro motor. Ahorra tiempo, pero es un tema más avanzado.',c:'multi',run:1}]],
 ['revisar','Tiempo y mensajes',[
  {h:'Esperar',p:'El tiempo va en milisegundos: 1000 equivalen a un segundo.',c:'wait'},{h:'Mostrar un mensaje',p:'Aparece debajo del programa. Ayuda a saber hasta dónde llegó.',c:'print'},{h:'Medir el tiempo',p:'Muestra los milisegundos desde que se creó el cronómetro.',c:'watch'},{h:'Emitir un sonido',p:'Un tono corto para avisar que algo ocurrió.',c:'beep'},{h:'Mostrar un número en el hub',p:'Aparece en la matriz de luces del hub, de 0 a 99.',c:'disp'},{h:'Cambiar la luz del hub',p:'Enciende la luz del botón central con el color que elijas.',c:'luz'}]],
 ['fallas','Solución de problemas',[
  {h:'El robot empieza desviado',p:'Alinéalo con la pared: retrocede hasta empujarla y usa reset() para empezar a contar desde ahí. En el robot PistaLibre Elementary, primero hay que apartar los brazos de atrás.',c:'square'},
  {h:'Las llantas patinan',p:'Reduce la aceleración hasta que dejen de resbalar.',c:'soft'},
  {h:'Comparación: aceleración alta',p:'Observa cómo el robot se balancea y patina.',c:'rough',run:1},{h:'Comparación: aceleración baja',p:'Es el mismo recorrido con movimientos más suaves.',c:'smooth',run:1},
  {h:'Siempre falla por la misma distancia',p:'Las medidas del programa no coinciden con las de tu robot. Corrígelas en Calibrar.'},
  {h:'A veces funciona y a veces no',p:'Es normal: la posición inicial y la batería cambian en cada intento. Usa “Probar 5 veces” para ver qué fue diferente cuando falló.'},{h:'Prepararte para una competencia',p:'Elige “Competir” arriba. Tu programa corre en rondas de 2 minutos con el orden o los colores de las piezas al azar. Al final, un reporte dice qué misión te cuesta más puntos. Si cambias algo, repite las mismas rondas para saber si mejoró.'}]],
 ['pid','PID',[
  {h:'¿Qué es un PID?',p:'Una forma de corregir el movimiento a cada instante para llegar a la meta con precisión. Compara dónde está el robot con dónde debería estar y ajusta los motores.'},
  {h:'Pybricks ya lo incluye',p:'straight(), turn() y los motores usan un PID interno. Con esto puedes consultar sus valores.',c:'pidv'},
  {h:'Qué hace cada valor',p:'KP corrige según el error: bajo no alcanza a corregir, alto hace que el robot oscile. KD frena la corrección para no pasarse. KI suma los errores pequeños: úsalo solo si siempre falta un poco.'},
  {h:'Programa el tuyo: avanzar recto',p:'Cambia un valor a la vez, inicia el programa y revisa la gráfica “Dirección del robot”.',c:'pidr',run:1},
  {h:'Programa el tuyo: girar 90 grados',p:'Prueba con KD en 0 para ver cuánto se pasa el robot. Después practica con los retos de PID.',c:'pidg',run:1}]],
 ['palabras','Glosario',[
  {h:'Hub',p:'La computadora del robot. Guarda el programa, controla los motores y lee los sensores.'},{h:'Milímetros',p:'10 mm equivalen a 1 cm. La pista mide 2362 mm de largo. Con Medir puedes conocer la distancia entre dos puntos.'},
  {h:'Radio',p:'Qué tan abierta es una curva. Un radio pequeño da una curva cerrada y uno grande, una casi recta.'},{h:'Aceleración',p:'Qué tan rápido aumenta la velocidad. Si es muy alta, las llantas patinan.'},
  {h:'Giroscopio',p:'Sensor dentro del hub que mide cuánto ha girado el robot.'},{h:'Reflejo',p:'Cantidad de luz que rebota en el piso. El blanco refleja mucha y el negro casi nada.'},
  {h:'= y ==',p:'Un signo guarda un valor. Dos signos preguntan si dos valores son iguales.',c:'eq'},{h:'Espacios al inicio',p:'Las líneas con 4 espacios están dentro del if, for, while o def anterior. Cuando terminan los espacios, termina ese bloque.',c:'indent'},
  {h:'Función',p:'Un comando creado por ti. Lo escribes una vez con def y lo usas cuando lo necesites.'},{h:'equipo.py',p:'Archivo con funciones que comparten todos tus programas. Incluye avanza, gira, linea, abre y cierra, y puedes modificarlas. Para usarlo en Pybricks, crea ahí un archivo llamado equipo.',c:'equi',run:1}]],
 ['real','Usarlo en un robot real',[
  {h:'¿Qué es Pybricks?',p:'Un sistema gratuito que se instala en el hub de LEGO para programarlo en Python. Puedes volver al sistema original de LEGO cuando quieras.'},
  {h:'Dónde se programa',p:'En code.pybricks.com, con Chrome o Edge y una computadora con Bluetooth. La primera vez te guía para instalarlo en el hub con el cable USB.'},
  {h:'Cómo pasar tu programa',p:'Abre Más y elige Descargar. Importa el archivo en Pybricks, conecta el hub e inicia el programa. Si usas equipo.py, descárgalo e impórtalo también.'},
  {h:'Qué debes ajustar',p:'Agrega tu robot en la sección Robot con sus puertos, y sus medidas en Calibrar. Los ángulos de cada mecanismo dependen de cómo esté construido, así que pruébalos poco a poco.'}]]],
en:[
 ['inicio','First steps',[
  {h:'What a program is',p:'A list of instructions. The robot follows them in order, top to bottom, and finishes one before starting the next.',c:'order',run:1},
  {h:'Your first program',p:'The robot drives 300 mm, turns right and drives again. Change the numbers and compare the result.',c:'first',run:1},
  {h:'The initial setup',p:'The first lines say which motors and sensors the robot has. They are included when you create a program with New. Write your code below them.'},{h:'Comments',p:'The robot ignores everything after #. Use it to note what each part does.'}]],
 ['reto','The challenge and the mat',[
  {h:'Missions and points',p:'Notes: 20 points each on the square of their color, 10 if they end on the edge. Cables: 15 each next to a speaker. Microphone: 20 next to the amplifier. Instruments: 15 each on the stage. Bonus: 10 for each piece that must not move. Maximum: 255.'},
  {h:'Time limit',p:'Each attempt lasts 2 minutes at most. When time runs out, the robot stops and the pieces count as they are.'},
  {h:'Mat coordinates',p:'They are in millimeters from the bottom left corner: x to the right, up to 2362, and y upwards, up to 1143. The robot starts at x 2182, y 572, facing left. The Names button shows a map of every piece and where it goes, and Measure gives distances.'},
  {h:'Where each piece starts (x, y)',p:'Notes, left to right: x 1231, 1363, 1495 (red), 1627 (green), 1759 and 1891, all at y 1060. Microphone: 1140, 94. Congas: 1288, 96. Guitar: 1436, 94. Keyboard: 1577, 102. Cables: 634, 1053 and 634, 90.'},
  {h:'Where each piece goes (x, y)',p:'Yellow: 1066, 551. Black: 1221, 493. Red: 1382, 527. Green: 1549, 595. Blue: 1690, 659. White: 1858, 756. Microphone: 261, 743. Cables: 77, 936 and 77, 550. Stage: 0 to 394 in x and 0 to 317 in y.'},
  {h:'Measurements of the PistaLibre Elementary robot',p:'Robot distances count from the center point between the two wheels. A gripped note sits about 90 mm from there. The side sensor is 48 mm ahead and points right. The floor sensor is 56 mm ahead and 12 mm to the left.'}]],
 ['partes','Set up a robot',[
  {h:'Declare a motor',p:'Say which port it is plugged into, A to F, and give it a name. If it turns the opposite way to what you need, add Direction.COUNTERCLOCKWISE. On a two-wheel base the left one is normally reversed.',c:'mdef',solo:1},
  {h:'Motors with gears',p:'gears takes the teeth of each gear, starting with the one on the motor. That way the degrees you write are those of the mechanism, not of the motor.',c:'gear',solo:1},
  {h:'Declare a sensor',p:'Same as a motor: the type of sensor, its port and a name that helps you remember what it is for.',c:'sdef',solo:1},
  {h:'Join the two wheels',p:'DriveBase turns motor rotation into millimeters and degrees. wheel_diameter is the wheel diameter and axle_track the distance between the centers of both wheels, in millimeters.',c:'base',solo:1},
  {h:'Use the gyro to drive and turn',p:'With use_gyro(True) the robot corrects its direction with the hub’s gyro instead of relying only on the wheels.',c:'gyro'},
  {h:'Change robot',p:'Choose the active robot at the top. In Robot you can add others and change their ports, and in Calibrate, their measurements. The examples, challenges and this guide adjust by themselves.'}]],
 ['mover','Movement',[
  {h:'Go straight',p:'In millimeters. A negative number goes backwards.',c:'str'},{h:'Turn',p:'In degrees. Positive is right and negative is left.',c:'turn'},{h:'Drive a curve',p:'First the radius in millimeters, then how many degrees.',c:'arc'},
  {h:'Change the speed',p:'Speed in mm per second and turning in degrees per second. Acceleration is how sharply it starts and stops. Put it before the moves.',c:'set'},{h:'Fast first, then slow',p:'Change the speed before each move, as many times as you like. It stays until you change it again. straight() stops by itself at the end; the wait() is optional.',c:'vels',run:1},
  {h:'Change speed without stopping',p:'With then=Stop.NONE the robot does not stop at the end of the first stretch and continues with the next. Use it only if another move follows.',c:'none',run:1},{h:'Drive without a set distance',p:'The robot moves until you use stop(). The numbers are speed and turn.',c:'drive'},{h:'Check the distance driven',p:'distance() gives millimeters and angle() gives degrees. reset() sets them to zero.',c:'dist'}]],
 ['pinzas','Motors and mechanisms',[
  {h:'Turn without stopping',p:'Speed is in degrees per second. The motor keeps going until you tell it otherwise. A negative number turns it the other way.',c:'mrun'},
  {h:'Go to an angle',p:'First the speed, then the angle it should reach. 0 is where the motor was when the program started. Useful angles depend on how each mechanism is built.',c:'target'},
  {h:'Move by an amount',p:'Turns those degrees from its current position.',c:'angle'},
  {h:'Turn until something stops it',p:'Useful to grip pieces or reach an end stop. duty_limit limits the force, as a percentage. With run_target the program would keep waiting if a piece blocks the angle.',c:'stall'},
  {h:'Three ways to stop',p:'stop() lets it turn freely, brake() slows it down and hold() keeps the position even if pushed.',c:'mstop'},
  {h:'Check the angle',p:'Shows the current position of the motor in degrees.',c:'mang'},
  {h:'Example: pick up a piece with a claw',p:'It opens, moves closer, closes and backs up. The angles are those of the PistaLibre Elementary robot.',c:'grab'}]],
 ['sensores','Sensors',[
  {h:'Detect a color',p:'The color sensor gives the closest color to what is in front of it. It is most accurate up close and with the robot stopped.',c:'color'},
  {h:'Measure reflected light',p:'Gives a number from 0 to 100: low on black and high on white. Values change with the sensor height and the light, so measure them with your robot. LEGO recommends placing the sensor 16 mm above the mat, about 2 modules.',c:'refl'},
  {h:'Drive to a white area',p:'The robot drives and reads the floor until it finds a bright area.',c:'line'},
  {h:'If it confuses colors',p:'hsv() shows what the sensor measures: hue, saturation and brightness. Use that to choose which colors it should look for.',c:'hsv'},
  {h:'Limit the colors',p:'If the sensor only looks for the colors you will find, it makes fewer mistakes. Black is not included by default: you have to add it.',c:'detect'},
  {h:'Know the robot’s direction',p:'The gyro is inside the hub and measures how many degrees it has turned.',c:'head'},
  {h:'Measure the distance to an object',p:'The ultrasonic sensor gives the distance in millimeters. No robot in the simulator has one yet; use it on your real robot.',c:'ultra',solo:1},
  {h:'Detect a press',p:'The force sensor tells whether it is pressed and how hard, in newtons. No robot in the simulator has one yet.',c:'force',solo:1}]],
 ['decidir','Repeat and decide',[
  {h:'Store a value',p:'Give it a name and use it anywhere. If it changes, you fix it in one place.',c:'vari'},{h:'Make a decision',p:'With if, the robot chooses what to do. The lines with spaces in front depend on that condition.',c:'iff'},{h:'Repeat several times',p:'Repeats what is inside the loop as many times as you say. Driving and turning 90° four times makes a square.',c:'forr',run:1},{h:'Repeat while something is true',p:'The loop continues while the condition is true. Always include a wait(10) inside.',c:'whil'},
  {h:'Make your own command',p:'If you repeat the same steps, group them with def and give them a name.',c:'func',run:1},{h:'Do two things at once',p:'The robot drives while moving another motor. It saves time, but it is a more advanced topic.',c:'multi',run:1}]],
 ['revisar','Time and messages',[
  {h:'Wait',p:'Time is in milliseconds: 1000 is one second.',c:'wait'},{h:'Show a message',p:'It appears below the program. It helps you know how far it got.',c:'print'},{h:'Measure time',p:'Shows the milliseconds since the stopwatch was created.',c:'watch'},{h:'Play a sound',p:'A short tone to signal that something happened.',c:'beep'},{h:'Show a number on the hub',p:'It appears on the hub’s light matrix, from 0 to 99.',c:'disp'},{h:'Change the hub light',p:'Lights the center button in the color you choose.',c:'luz'}]],
 ['fallas','Troubleshooting',[
  {h:'The robot starts off-angle',p:'Square it against the wall: back up until it pushes the wall and use reset() to start counting from there. On the PistaLibre Elementary robot, move the back arms aside first.',c:'square'},{h:'The wheels slip',p:'Lower the acceleration until they stop slipping.',c:'soft'},
  {h:'Comparison: high acceleration',p:'Watch how the robot rocks and slips.',c:'rough',run:1},{h:'Comparison: low acceleration',p:'The same route with smoother movements.',c:'smooth',run:1},
  {h:'It always misses by the same distance',p:'The measurements in the program do not match your robot. Correct them in Calibrate.'},{h:'Sometimes it works and sometimes it does not',p:'That is normal: the starting position and the battery change on every attempt. Use “Test 5 times” to see what was different when it failed.'},{h:'Getting ready for a competition',p:'Choose “Compete” at the top. Your program runs in 2-minute rounds with the order or colors of the pieces drawn at random. At the end, a report shows which mission costs you the most points. If you change something, repeat the same rounds to find out whether it improved.'}]],
 ['pid','PID',[
  {h:'What is a PID?',p:'A way to correct movement at every instant so the robot reaches its goal accurately. It compares where the robot is with where it should be and adjusts the motors.'},
  {h:'Pybricks already includes it',p:'straight(), turn() and the motors use an internal PID. This shows its values.',c:'pidv'},
  {h:'What each value does',p:'KP corrects in proportion to the error: too low does not correct enough, too high makes the robot oscillate. KD slows the correction so it does not overshoot. KI adds up small errors: use it only if it always falls a little short.'},
  {h:'Program your own: drive straight',p:'Change one value at a time, start the program and check the “Robot direction” chart.',c:'pidr',run:1},
  {h:'Program your own: turn 90 degrees',p:'Try KD at 0 to see how far the robot overshoots. Then practice with the PID challenges.',c:'pidg',run:1}]],
 ['palabras','Glossary',[
  {h:'Hub',p:'The robot’s computer. It stores the program, controls the motors and reads the sensors.'},{h:'Millimeters',p:'10 mm are 1 cm. The mat is 2362 mm long. Use Measure to know how far one point is from another.'},
  {h:'Radius',p:'How wide a curve is. A small radius gives a tight curve and a large one is almost straight.'},{h:'Acceleration',p:'How quickly it picks up speed. Too much and the wheels slip.'},
  {h:'Gyro',p:'A sensor inside the hub that measures how much the robot has turned.'},{h:'Reflection',p:'How much light bounces off the floor. White bounces a lot and black almost none.'},
  {h:'= and ==',p:'One sign stores a value. Two signs ask whether two values are equal.',c:'eq'},{h:'Spaces at the start',p:'Lines with 4 spaces go inside the if, for, while or def above. When the spaces end, that block ends.',c:'indent'},
  {h:'Function',p:'A command you create. Write it once with def and use it whenever you need it.'},{h:'team.py',p:'A file with functions shared by all your programs. It includes drive, turn, line, open_claw and close_claw, and you can change them. To use it in Pybricks, create a file there called team.',c:'equi',run:1}]],
 ['real','Use it on a real robot',[
  {h:'What Pybricks is',p:'Free software you install on the LEGO hub to program it in Python. You can go back to the original LEGO software at any time.'},
  {h:'Where to program',p:'At code.pybricks.com, with Chrome or Edge on a computer with Bluetooth. The first time it guides you to install it on the hub with the USB cable.'},
  {h:'How to transfer your program',p:'Open More and choose Download. Import the file in Pybricks, connect the hub and start the program. If you use team.py, download and import it too.'},
  {h:'What to adjust',p:'Add your robot in the Robot section with its ports, and its measurements in Calibrate. The angles of each mechanism depend on how it is built, so test them little by little.'}]]]};
// cómo se escribe cada comando y con qué palabras lo encuentra el cursor
const F={mdef:['Motor(puerto, dirección, gears)','Motor(port, direction, gears)','Motor Direction COUNTERCLOCKWISE CLOCKWISE'],gear:['Motor(puerto, gears=[motor, mecanismo])','Motor(port, gears=[motor, mechanism])','gears'],sdef:['ColorSensor(puerto)','ColorSensor(port)','ColorSensor'],base:['DriveBase(izquierdo, derecho, wheel_diameter, axle_track)','DriveBase(left, right, wheel_diameter, axle_track)','DriveBase wheel_diameter axle_track'],gyro:['use_gyro(True o False)','use_gyro(True or False)','use_gyro'],
 none:['straight(milímetros, then=Stop.NONE)','straight(millimeters, then=Stop.NONE)','then NONE Stop'],vels:['settings(straight_speed=velocidad)','settings(straight_speed=speed)',''],
 str:['straight(milímetros)','straight(millimeters)','straight'],turn:['turn(grados)','turn(degrees)','turn'],arc:['arc(radio, angle=grados)','arc(radius, angle=degrees)','arc curve'],set:['settings(straight_speed, straight_acceleration, turn_rate, turn_acceleration)','settings(straight_speed, straight_acceleration, turn_rate, turn_acceleration)','settings straight_speed straight_acceleration turn_rate turn_acceleration'],drive:['drive(velocidad, giro)','drive(speed, turn_rate)','drive'],dist:['distance()   angle()   reset()','distance()   angle()   reset()','distance reset'],
 mrun:['run(velocidad)','run(speed)','run dc'],target:['run_target(velocidad, ángulo)','run_target(speed, angle)','run_target'],angle:['run_angle(velocidad, grados)','run_angle(speed, degrees)','run_angle'],stall:['run_until_stalled(velocidad, then, duty_limit)','run_until_stalled(speed, then, duty_limit)','run_until_stalled duty_limit'],mstop:['stop()   brake()   hold()','stop()   brake()   hold()','stop brake hold'],mang:['angle()','angle()','angle reset_angle'],
 color:['color()','color()','color'],refl:['reflection()','reflection()','reflection'],hsv:['hsv()','hsv()','hsv'],detect:['detectable_colors([colores])','detectable_colors([colors])','detectable_colors'],head:['hub.imu.heading()','hub.imu.heading()','heading imu heading_correction'],ultra:['distance()','distance()','UltrasonicSensor'],force:['pressed()   force()','pressed()   force()','ForceSensor'],
 vari:['nombre = valor','name = value',''],iff:['if condición:','if condition:','if elif else'],forr:['for i in range(veces):','for i in range(times):','for range'],whil:['while condición:','while condition:','while'],func:['def nombre():','def name():','def'],multi:['multitask(acción, acción)','multitask(action, action)','multitask run_task async await'],
 wait:['wait(milisegundos)','wait(milliseconds)','wait'],print:['print(valor)','print(value)','print'],watch:['StopWatch()   time()','StopWatch()   time()','StopWatch time'],beep:['hub.speaker.beep()','hub.speaker.beep()','beep speaker'],disp:['hub.display.number(número)','hub.display.number(number)','display number'],luz:['hub.light.on(color)','hub.light.on(color)','light'],pidv:['heading_control.pid()   distance_control.pid()','heading_control.pid()   distance_control.pid()','pid heading_control distance_control'],equi:['from equipo import *','from team import *','equipo team']};
// lo del reto cambia con cada pista: [título, texto] que reemplazan a los de Elementary
if(D.guia)for(const l in T){const e=T[l].find(s=>s[0]=='reto')[2],n=e.length;e.forEach((x,i)=>{const q=D.guia[l][i];if(q){x.h=q[0];x.p=q[1]}});e.push(...D.guia[l].slice(n).map(([h,p])=>({h,p})))}
export const guia=(l,P)=>T[l].map(([id,t,e])=>({id,t,e:e.map(x=>({...x,id:x.c,f:F[x.c]?.[l=='es'?0:1],c:x.c&&(P&&!x.solo?propio(idioma(L[x.c],l),P):idioma(L[x.c],l))}))}));
// la lista completa de comandos, con la misma forma que los temas
export const referencia=(l,P)=>REF.map(([id,es,en,e])=>({id:'r-'+id,t:l=='es'?es:en,e:e.map(([f,a,b,c,solo],i)=>({id:`${id}-${i}`,f:sintaxis(f,l),p:l=='es'?a:b,c:c&&(P&&!solo?propio(idioma(c,l),P):idioma(c,l)),solo}))}));
// el comando de la lista que corresponde a una palabra; `antes` desempata entre hub.light.on y hub.display.off
function suelto(w,antes,l){let m=null,n=null;for(const[id,,,e]of REF)for(let i=0;i<e.length;i++){const[f,a,b]=e[i],r={k:`${id}-${i}`,f:sintaxis(f,l).split('\n').find(x=>new RegExp(`\\b${w}\\b`).test(x))?.trim()||'',p:l=='es'?a:b};
    if(f.includes(`hub.${antes}.${w}`))return r;if(antes&&!n&&new RegExp(`\\b${antes}\\.${w}\\b`).test(f))n=r;if(!m&&new RegExp(`(^|\\n|   |\\.|@)${w}(\\(|$|\\n|   )`).test(f)||!m&&/^(return|elif|else|break|continue|pass|global|nonlocal|lambda|class|try|except|finally|raise|assert|yield|del|and|or|not|in|is)$/.test(w)&&id=='python'&&new RegExp(`\\b${w}\\b`).test(f))m=r}return n||m}
// de la palabra bajo el cursor a su explicación. `antes` es lo que va antes del punto
export function comando(w,antes,l){if(!w)return null;return(/^(imu|light|lights|display|speaker|battery|charger|system|buttons|control|model|ble)$/.test(antes)&&suelto(w,antes,l))||basico(w,antes,l)||suelto(w,antes,l)}
function basico(w,antes,l){if(w=='angle'&&antes=='robot'||w=='reset')w='distance';if(w=='stop'&&antes=='robot')w='drive';const k=Object.keys(F).find(k=>F[k][2].split(' ').includes(w));if(!k||!w)return null;for(const[id,t,e]of T[l]){const x=e.find(x=>x.c==k);if(x)return{k,f:F[k][l=='es'?0:1],p:x.p,h:x.h}}return null}
// los errores más comunes de Python, en español
const ERR=[[/expected ':'/,'faltan los dos puntos (:)'],[/'(.)' was never closed/,'falta cerrar “$1”'],[/unmatched '(.)'/,'sobra “$1”'],[/invalid syntax\. Perhaps you forgot a comma\?/,'quizá falta una coma'],[/unterminated string literal.*/,'falta cerrar las comillas'],[/unexpected indent/,'sobran espacios al inicio'],[/unindent does not match any outer indentation level/,'los espacios al inicio no coinciden'],[/expected an indented block.*/,'falta agregar espacios al inicio de la línea'],[/invalid syntax\. Maybe you meant '==' .*/,'quizá querías usar =='],[/invalid syntax/,'no se entiende esa línea'],[/name '(.+?)' is not defined/,'“$1” no está definido'],[/'(.+?)' object has no attribute '(.+?)'.*/,'“$1” no tiene “$2”'],[/list index out of range/,'la lista no tiene ese lugar'],[/division by zero/,'división entre cero'],[/maximum recursion depth exceeded.*/,'demasiadas llamadas dentro de otras'],[/can only concatenate str .*/,'solo se puede unir texto con texto']];
export const traduce=(s,lang)=>{if(lang=='es')for(const[a,b]of ERR)if(a.test(s))return s.replace(a,b);return s};
// qué quiere decir un error de Python, para quien va empezando
export function ayuda(err,lang){const es=lang=='es',m=/^(?:(?:equipo|team)\.py, )?(?:Línea|Line) \S+: (\w+): (.*)/i.exec(err);if(!m)return'';const[,k,x]=m,n=/'([^']+)'/.exec(x)?.[1]||'';
  if(k=='SyntaxError')return/indent/.test(x)?(es?'Los espacios al inicio de la línea no coinciden. Lo que va dentro de if, for, while o def lleva 4 espacios.':'The spaces at the start do not match. What goes inside if, for, while or def needs 4 spaces.'):es?'Falta o sobra algo en esa línea o en la de antes: un paréntesis, una coma, unas comillas o los dos puntos.':'Something is missing or extra on that line or the one before: a parenthesis, a comma, quotes or a colon.';
  if(k=='NameError')return es?`No se reconoce “${n}”. Revisa cómo está escrito. Las mayúsculas y minúsculas son distintas.`:`“${n}” is not recognized. Check the spelling. Upper and lower case are different.`;
  if(/EV3|ev3|pybricks\.media|nxt/.test(x))return es?'Ese código es para un robot EV3. Este usa SPIKE Prime: cambia EV3Brick por PrimeHub y los puertos por Port.A a Port.F.':'That code is for an EV3 robot. This one uses SPIKE Prime: change EV3Brick to PrimeHub and use Port.A to Port.F.';
  if(k=='AttributeError'&&/'Port'/.test(x))return es?'Ese puerto no existe. Los puertos del hub van de Port.A a Port.F.':'That port does not exist. The hub has Port.A to Port.F.';
  if(k=='TypeError'&&/bound method|'method'|function/.test(x))return es?'A un comando le faltan los paréntesis ().':'A command is missing its parentheses ().';
  if(k=='ValueError'||k=='RuntimeError'||/sin comillas|without quotes|Stop\.HOLD/.test(x))return'';
  if(k=='IndexError')return es?'La lista no tiene tantos elementos. El primero es el 0.':'The list does not have that many items. The first one is number 0.';
  if(k=='ZeroDivisionError')return es?'No se puede dividir entre 0. Revisa el valor de esa variable.':'You cannot divide by 0. Check the value of that variable.';
  if(k=='RecursionError')return es?'Una función se llama a sí misma sin parar.':'A function keeps calling itself without stopping.';
  if(k=='TypeError'&&/concatenate|unsupported operand|not supported between/.test(x))return es?'No se puede mezclar texto con números. Para mostrar los dos, sepáralos con una coma: print("mm", 100).':'You cannot mix text and numbers. To show both, separate them with a comma: print("mm", 100).';
  if(k=='AttributeError'&&/^'(int|float|str|list|tuple|NoneType|function|coroutine|bool)' object/.test(x)||k=='TypeError'&&!/argument|takes|missing/.test(x))return es?'El comando recibió un tipo de dato que no espera, por ejemplo un texto en lugar de un número. Búscalo en la Guía para ver cómo se usa.':'The command got a kind of value it does not expect, such as text instead of a number. Look for it in the Guide to see how to use it.';
  if(k=='AttributeError')return es?'Ese comando no existe. Búscalo en la Guía para ver cómo se escribe.':'That command does not exist. Look for it in the Guide to see how to write it.';
  if(k=='TypeError')return es?'Al comando le faltan o le sobran datos entre los paréntesis.':'The command has missing or extra values between the parentheses.';
  if(/ENODEV/.test(x)&&/no trae|has no/.test(x))return es?'El robot activo no tiene ese sensor. En la sección Robot puedes ver qué hay en cada puerto.':'The active robot does not have that sensor. In the Robot section you can see what is on each port.';if(/ENODEV/.test(x))return es?'El robot activo tiene otra pieza en ese puerto. En la sección Robot puedes ver y cambiar los puertos.':'The active robot has something else on that port. You can see and change the ports in the Robot section.';
  const eq=/'(equipo|team)'/.exec(x)?.[1];if(eq)return es?`En ${eq}.py no hay nada que se llame “${n}”.`:`There is nothing called “${n}” in ${eq}.py.`;
  if(/time library|librería time/.test(x))return'';if(/Import|ModuleNotFound/.test(k))return es?'Esa librería no está en Pybricks o tiene otro nombre.':'That library is not in Pybricks or has another name.';return''}
