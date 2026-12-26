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
# Lleva las tres herramientas y, con el tiempo que queda, varios viajes de cemento.
# x, y es la posición del robot en la pista, en milímetros. Los rumbos son de la pista.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
reloj = StopWatch()
ESTE, SUR, OESTE, NORTE = 0, 90, 180, 270
VIA = 238                    # y de la calle de abajo: ahí puede girar sin tocar las barreras
x, y = 186, 187              # posición de salida, en milímetros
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


def cerrar(pinza):           # cierra hasta sujetar la pieza
    pinza.run_until_stalled(900, then=Stop.HOLD, duty_limit=50)


def abrir(pinza, hasta=0):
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


def soltar(mm):              # abre, se aparta y cierra
    abrir(pinza_a)
    avanzar(-mm)
    cerrar(pinza_a)


def herramienta(px):         # toma la herramienta que está en esa x
    ir_a(px - 150, VIA)      # en dos partes: la segunda corrige lo que se desvió la primera
    ir_a(px, VIA)
    mirar(SUR)
    avanzar(y - VIA - 6)     # corrige la distancia antes de abrir: los brazos pasan cerca
    abrir(pinza_a)
    avanzar(y - 200)
    cerrar(pinza_a)
    avanzar(y - VIA)


def cargar(py):              # entra al almacén y sale con el cemento que alcanzó la pinza
    ir_a(1950, py)
    mirar(ESTE)
    abrir(pinza_a, 30)
    avanzar(2227 - x)
    cerrar(pinza_a)
    avanzar(2070 - x)


def verde():
    ir_a(1950, 640)
    cargar(697)
    ir_a(1700, 697)
    mirar(OESTE)
    avanzar(x - 1430)
    soltar(330)
    ir_a(1950, 697)          # sale derecho para no tocar la barrera


def amarillo(lugar):
    cargar(947 + lugar)
    ir_a(1950, 900)
    ir_a(1950, VIA)
    ir_a(1181 + lugar, VIA)
    mirar(NORTE)
    avanzar(454 - y)
    soltar(454 - VIA)
    ir_a(1950, VIA)


# 1. Se alinea con dos paredes para saber exactamente dónde está
cerrar(pinza_a)              # cerradas para girar sin golpear nada
alinear(x - 60, ESTE)
x = 60                       # con la espalda en la pared, el eje queda a 60 mm de ella
avanzar(330)
mirar(NORTE)
alinear(y - 60, NORTE)
y = 60
avanzar(120)
cerrar(pinza_b)
avanzar(VIA - y)

# 2. La llana va con los patrocinadores
herramienta(893)
ir_a(600, VIA)
mirar(SUR)
avanzar(y - 203)
soltar(35)

# 3. La cuchara de albañil va a la salida
herramienta(1489)
ir_a(450, VIA)
ir_a(308, 187)
soltar(100)

# 4. El tazón va al estacionamiento
herramienta(1181)
ir_a(1687, VIA)
mirar(NORTE)
avanzar(355 - y)
soltar(100)
ir_a(1950, 250)
print("Herramientas a los", reloj.time() / 1000, "s")

# 5. Cemento: cada viaje amarillo deja las piezas en otra parte de la franja
verde()
print("Cemento verde a los", reloj.time() / 1000, "s")
for lugar in (-40, 40):
    amarillo(lugar)
    print("Cemento amarillo a los", reloj.time() / 1000, "s")

# PRUEBA: corre 5 veces y revisa en "Resultado" qué cemento quedó en el borde.
