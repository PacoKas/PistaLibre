from pybricks.hubs import PrimeHub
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

# Medidas del robot. Salen de la sección Calibrar.
robot = DriveBase(izquierdo, derecho, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# QUÉ APRENDES: combinar varias misiones en un solo programa.
# Visitantes, artefactos, torres rojas y tierra. Las torres amarillas no: este robot no tiene elevador.
# x, y son milímetros desde la esquina inferior izquierda de la pista.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
reloj = StopWatch()
ESTE, SUR, OESTE, NORTE = 0, 90, 180, 270
MEDIA = 50                   # pinza a medio abrir: no toca a las piezas vecinas
VISITANTE, TORRE, ARTEFACTO = 86, 100, 90    # del eje al centro de cada pieza, al tomarla
ALTO = 89                    # y de un artefacto ya apretado, al dejarlo
MUSEO = {Color.RED: 1000, Color.GREEN: 1132, Color.BLACK: 1264, Color.BLUE: 1396, Color.YELLOW: 1528}
lado.detectable_colors([Color.RED, Color.GREEN, Color.BLUE, Color.YELLOW, Color.WHITE, Color.BLACK])

x, y = 486, 572              # posición estimada
antes = 0                    # distancia que llevaba el robot la última vez que se sumó
pedido = 0                   # último rumbo pedido


def seguir(lecturas=2):      # actualiza la posición mientras el robot se mueve
    global x, y, antes
    quieto = 0
    while quieto < lecturas:
        quieto = quieto + 1 if robot.done() else 0
        wait(10)
        ahora = robot.distance()
        a = radians(-robot.angle())
        x += (ahora - antes) * cos(a)
        y += (ahora - antes) * sin(a)
        antes = ahora


def mirar(nuevo):            # gira por el lado más corto hacia ese rumbo
    global pedido
    robot.turn((nuevo - pedido + 180) % 360 - 180, wait=False)
    pedido = nuevo
    seguir(6)


def avanzar(mm):
    robot.straight(mm, wait=False)
    seguir()


def ir_a(mx, my):            # en diagonal: un solo giro
    d = sqrt((mx - x) ** 2 + (my - y) ** 2)
    if d > 5:
        mirar(-degrees(atan2(my - y, mx - x)))
        avanzar(d)


def cerrar(pinza, fuerza=30):    # cierra hasta sujetar la pieza; con más fuerza, levanta al robot
    pinza.run_until_stalled(900, then=Stop.HOLD, duty_limit=fuerza)


def abrir(pinza, hasta=MEDIA):
    pinza.run_target(900, hasta, wait=False)
    limite = reloj.time() + 700      # si algo la estorba, sigue con el programa
    while not pinza.done() and reloj.time() < limite:
        wait(10)
    wait(50)


def alinear(mm, rumbo):      # de reversa contra la pared: corrige el rumbo
    global antes, pedido
    abrir(pinza_b, -24)
    robot.drive(-250, 0)
    wait(mm * 1000 / 250 + 350)
    robot.stop()
    wait(150)
    pedido = rumbo if rumbo < 200 else rumbo - 360
    robot.reset(0, pedido)
    antes = 0


def encarar(pinza, px, py, rumbo, mm):   # se coloca a mm de la pieza, con la pinza hacia ella
    a = radians(-rumbo)
    ir_a(px - mm * cos(a), py - mm * sin(a))
    mirar(rumbo if pinza is pinza_a else rumbo + 180)
    return (px - x) * cos(a) + (py - y) * sin(a)    # lo que falta para llegar


def tomar(pinza, px, py, rumbo, toma, mm=200):
    sentido = 1 if pinza is pinza_a else -1
    falta = encarar(pinza, px, py, rumbo, mm)
    abrir(pinza)
    avanzar(sentido * (falta - toma))
    cerrar(pinza, 50 if toma == TORRE else 30)   # las torres pesan más
    avanzar(-sentido * (mm - toma))


def dejar(pinza, px, py, rumbo, deja, mm=200):
    sentido = 1 if pinza is pinza_a else -1
    falta = encarar(pinza, px, py, rumbo, mm)
    avanzar(sentido * (falta - deja))
    abrir(pinza)
    avanzar(-sentido * (mm - deja))
    cerrar(pinza)


def viaje(primero, segundo):  # lleva dos artefactos al museo
    tomar(pinza_a, primero, 66, SUR, ARTEFACTO)
    tomar(pinza_b, segundo, 66, SUR, ARTEFACTO)
    dejar(pinza_b, MUSEO[colores[segundo]], 1072, NORTE, ALTO, 190)
    dejar(pinza_a, MUSEO[colores[primero]], 1072, NORTE, ALTO, 190)
    print("Dos artefactos a los", reloj.time() / 1000, "s")


# 0. Se alinea con dos paredes para empezar siempre igual
cerrar(pinza_a)
alinear(x - 60, ESTE)
x = 60
avanzar(108)
ir_a(168, 250)
mirar(NORTE)
alinear(y - 60, NORTE)
y = 60
avanzar(230)
cerrar(pinza_b)

# 1. Toma a dos visitantes: el rojo adelante y el verde atrás
tomar(pinza_a, 313, 77, SUR, VISITANTE, 213)
tomar(pinza_b, 426, 77, SUR, 90, 213)

# 2. De camino lee los colores de los artefactos
colores = {}
ir_a(900, 190)
mirar(ESTE)
for q in (1076, 1208, 1340, 1472):
    avanzar(q - 48 - x)      # el sensor de lado va 48 mm delante del eje
    colores[q] = lado.color()

# 3. Deja al verde en la excavación y al rojo en el museo
ir_a(1562, 260)
mirar(NORTE)
avanzar(125 + 91 - y)
abrir(pinza_b)
avanzar(100)
cerrar(pinza_b)
ir_a(1602, 850)
mirar(NORTE)
avanzar(1050 - 91 - y)
abrir(pinza_a)
avanzar(-100)
cerrar(pinza_a)
print("Rojo y verde a los", reloj.time() / 1000, "s")

# 4. Vuelve a alinearse y lleva los artefactos de dos en dos
ir_a(870, 230)
mirar(NORTE)
alinear(y - 60, NORTE)
y = 60
avanzar(170)
viaje(1076, 1208)
viaje(1340, 1472)

# 5. Las dos torres rojas en un solo viaje
tomar(pinza_a, 84, 787, OESTE, TORRE, 220)
tomar(pinza_b, 84, 934, OESTE, TORRE, 220)
dejar(pinza_a, 1622, 749, ESTE, 100, 210)
dejar(pinza_b, 1626, 404, ESTE, 100, 210)
print("Torres a los", reloj.time() / 1000, "s")

# 6. Negro adelante y azul atrás: se dejan en línea recta, sin girar
tomar(pinza_a, 659, 77, SUR, VISITANTE, 213)
tomar(pinza_b, 544, 77, SUR, 90, 213)
ir_a(1300, 572)
ir_a(2130, 565)
mirar(NORTE)
avanzar(832 - 91 - y)
abrir(pinza_a)
avanzar(288 + 91 - y)
abrir(pinza_b)
print("Negro y azul a los", reloj.time() / 1000, "s")

# 7. Con el tiempo que queda, empuja tierra hacia afuera
avanzar(100)
cerrar(pinza_b)
ir_a(2150, 600)
mirar(OESTE)
abrir(pinza_a, 40)
avanzar(330)

# PRUEBA: quita el segundo alinear() y corre 5 veces. ¿Cuántos artefactos quedan fuera?
