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
# Completa todas las misiones: notas, cables, micrófono e instrumentos.
# x, y son milímetros desde la esquina inferior izquierda de la pista.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
# A esta distancia el sensor ve el blanco como gris, por eso se define aparte
BLANCO = Color(0, 0, 65)
lado.detectable_colors([Color.BLUE, Color.YELLOW, BLANCO, Color.BLACK])
reloj = StopWatch()

CARRIL = 895                 # pasillo libre entre el jardín y los cuadros
LECTURA = 955                # más cerca de las notas: el sensor lee mejor
TOMA, DEJA = 86, 91          # del eje al centro de la nota: al tomarla y ya apretada
MICRO = 115                  # del eje al micrófono: más lejos, porque es ancho
C = 100                      # del eje al cable: se aprieta de las puntas
CABLE, SUELTA = 6, 11        # para rodear un cable, y para soltarlo sin tocar la bocina
MEDIA = 50                   # pinza a medio abrir: no toca a las notas vecinas
LADO = -24                   # brazos a los lados, para alinearse con la pared
OJO = 48                     # el sensor de lado va delante del eje
JARDIN = 1059
PARED = 2302                 # x del robot al alinearse de reversa con la pared
CUADROS = {
    Color.YELLOW: (1065, 551), Color.BLACK: (1221, 493), Color.RED: (1381, 526),
    Color.GREEN: (1549, 595), Color.BLUE: (1690, 659), BLANCO: (1858, 755),
}

x, y = 2182, 572             # posición estimada
OESTE, NORTE, ESTE, SUR = 0, 90, 180, 270

antes = 0                    # distancia que llevaba el robot la última vez que se sumó
pedido = 0                   # último rumbo pedido


def seguir(lecturas_quieto=2):         # actualiza la posición mientras el robot se mueve
    global x, y, antes
    quieto = 0
    while quieto < lecturas_quieto:    # sigue un poco más: así termina de enderezarse
        quieto = quieto + 1 if robot.done() else 0
        wait(10)
        ahora = robot.distance()
        a = radians(180 - robot.angle())
        x += (ahora - antes) * cos(a)
        y += (ahora - antes) * sin(a)
        antes = ahora


def mirar(nuevo):            # parte del rumbo pedido: el medido todavía oscila
    global pedido
    robot.turn((nuevo - pedido + 180) % 360 - 180, wait=False)
    pedido = nuevo
    seguir(6)


def avanzar(mm):
    robot.straight(mm, wait=False)
    seguir()


def ir_a(mx, my):            # en diagonal: un solo giro
    mirar(180 - degrees(atan2(my - y, mx - x)))
    avanzar(sqrt((mx - x) ** 2 + (my - y) ** 2))


def ir_x(meta):
    if abs(meta - x) > 5:
        mirar(OESTE if meta < x else ESTE)
        avanzar(abs(meta - x))


def ir_y(meta):
    if abs(meta - y) > 5:
        mirar(NORTE if meta > y else SUR)
        avanzar(abs(meta - y))


def cerrar(pinza, rapidez=900):   # cierra hasta sujetar la pieza
    pinza.run_until_stalled(rapidez, then=Stop.HOLD, duty_limit=50)


def abrir(pinza, hasta=MEDIA, rapidez=900):
    pinza.run_target(rapidez, hasta, wait=False)
    limite = reloj.time() + 700      # si algo la estorba, sigue con el programa
    while not pinza.done() and reloj.time() < limite:
        wait(10)
    wait(50)


def alinear(falta, rumbo):  # se alinea de reversa con la pared y corrige su posición
    global antes, pedido
    abrir(pinza_b, LADO)
    robot.drive(-200, 0)
    wait(falta * 1000 / 200 + 400)
    robot.stop()
    wait(150)
    robot.reset(0, rumbo)
    antes = 0
    pedido = rumbo


def ver(nx):                 # lee la nota al pasar, viendo al oeste
    ir_a(nx + OJO, LECTURA)
    return lado.color()


def preparar(pinza, hasta=MEDIA):  # abre mientras el robot sigue en movimiento: ahorra tiempo
    pinza.run_target(900, hasta, wait=False)


def tomar_a(nx):             # con la pinza de adelante
    ir_a(nx, CARRIL)
    preparar(pinza_a)
    mirar(NORTE)
    avanzar(JARDIN - TOMA - y)
    cerrar(pinza_a)
    avanzar(CARRIL - y)


def tomar_b(nx):             # con la de atrás, en reversa
    ir_a(nx, CARRIL)
    preparar(pinza_b)
    mirar(SUR)
    avanzar(y - (JARDIN - TOMA))
    cerrar(pinza_b)
    avanzar(y - CARRIL)


def soltar(pinza, mm):       # se aleja y, cuando ya libró la nota, va cerrando sin detenerse
    robot.straight(mm, wait=False)
    while abs(robot.distance() - antes) < 75 and not robot.done():
        wait(5)
    pinza.run_target(900, 95, wait=False)
    seguir()


def dejar(color, pinza):
    cx, cy = CUADROS[color]
    regreso = max(CARRIL, cy + 160)  # espacio para girar sin tocar la nota
    ir_x(cx)
    if pinza is pinza_a:
        mirar(SUR)
        avanzar(y - (cy + DEJA))
        abrir(pinza)
        soltar(pinza, y - regreso)
    else:
        mirar(NORTE)
        avanzar(cy + DEJA - y)
        abrir(pinza)
        soltar(pinza, regreso - y)


def viaje(nota_a, nota_b):   # cada nota: (x, color)
    tomar_a(nota_a[0])
    tomar_b(nota_b[0])
    pares = [(nota_a[1], pinza_a), (nota_b[1], pinza_b)]
    pares.sort(key=lambda p: abs(CUADROS[p[0]][0] - x))
    for color, pinza in pares:
        dejar(color, pinza)
    print("Dos notas listas a los", reloj.time() / 1000, "s")


# 0. Se alinea con la pared para empezar siempre igual
alinear(PARED - x, OESTE)
x = PARED
avanzar(75)                  # se separa para poder cerrar la pinza
cerrar(pinza_b)
cerrar(pinza_a)

# 1. Lee los cuatro colores en una sola pasada. Roja y verde nunca cambian de lugar
ir_a(2060, LECTURA)
c1, c2, c3, c4 = [ver(nx) for nx in (1890, 1758, 1363, 1231)]
ir_a(1150, CARRIL)

# Y lleva las notas de dos en dos
viaje((1758, c2), (1890, c1))
viaje((1494, Color.RED), (1626, Color.GREEN))
viaje((1231, c4), (1363, c3))

# 2. Cable de arriba. Llega con espacio para abrir la pinza sin empujarlo
robot.settings(440, 1200, 280, 1000)   # los cables son largos: gira más despacio
ir_a(634, 870)
mirar(NORTE)
abrir(pinza_a, CABLE)
avanzar(1053 - C - y)
cerrar(pinza_a, 550)
avanzar(925 - y)             # un poco abajo del centro: no toca la bocina
ir_x(76 + C)
abrir(pinza_a, SUELTA, 550)
avanzar(x - 640)
cerrar(pinza_a)
print("Primer cable a los", reloj.time() / 1000, "s")

# 3. Micrófono atrás y cable de abajo adelante
ir_y(260)
ir_x(900)                    # aquí la pared de abajo está libre: corrige y, y el rumbo
mirar(NORTE)
alinear(y - 60, NORTE)
y = 60
avanzar(200)
cerrar(pinza_b)
ir_x(1140)
preparar(pinza_b)
mirar(NORTE)
avanzar(94 + MICRO - y)
cerrar(pinza_b, 550)
robot.settings(400, 700, 190, 600)   # el micrófono es alto: gira despacio para que no se caiga
avanzar(260 - y)
ir_x(640)
mirar(SUR)
abrir(pinza_a, CABLE)
avanzar(y - (90 + C))
cerrar(pinza_a, 550)
avanzar(y - 560)
ir_x(84 + C)
abrir(pinza_a, SUELTA, 550)
avanzar(x - 450)
cerrar(pinza_a)
ir_y(742)
mirar(ESTE)
robot.settings(straight_speed=250, straight_acceleration=300)   # y frena con suavidad
avanzar(260 + MICRO - 2 - x)
abrir(pinza_b, 35)           # lo suelta de inmediato: apretado se balancea
wait(200)
avanzar(640 - x)
print("Cables y micrófono a los", reloj.time() / 1000, "s")

# 4. Los tres instrumentos están en fila: los empuja juntos a lo largo de la pared
robot.settings(440, 1500, 400, 1800)
preparar(pinza_b, 95)
ir_y(260)
ir_x(1950)
mirar(NORTE)
alinear(y - 60, NORTE)
y = 60
avanzar(80)                  # espacio para girar sin tocar la pared
cerrar(pinza_b)
preparar(pinza_a, 65)        # brazos derechos: guían a las piezas
ir_a(1765, 85)               # empieza detrás del teclado
mirar(OESTE)
robot.settings(straight_speed=330, straight_acceleration=700)
avanzar(x - 428)
avanzar(-60)                 # se aleja para que ninguna pieza quede entre los brazos
print("Instrumentos a los", reloj.time() / 1000, "s")

# PRUEBA: cambia 1500 y 400 en el primer robot.settings() y prueba 5 veces. ¿Más rápido siempre es mejor?
