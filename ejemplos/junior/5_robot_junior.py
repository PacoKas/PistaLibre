from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch
from umath import atan2, cos, sin, sqrt, degrees, radians

hub = PrimeHub()
izquierdo = Motor(Port.A, Direction.COUNTERCLOCKWISE)
derecho = Motor(Port.B)
# Garras: -50 = abierta, 40 = derecha al frente, 80 = cerrada
pinza_i = Motor(Port.C, gears=[8, 24])    # garra izquierda
pinza_d = Motor(Port.D, gears=[8, 24])    # garra derecha
# Elevador: 0 = abajo, 56 = arriba
elevador = Motor(Port.F, gears=[8, 40])
lado = ColorSensor(Port.E)    # apunta a la derecha del robot

robot = DriveBase(izquierdo, derecho, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# QUÉ APRENDES: el reto completo con dos garras y un elevador.
# El robot lleva dos piezas por viaje, una en cada garra.
# PRUEBA: borra una misión y revisa cuántos segundos ahorras.
reloj = StopWatch()
# Direcciones de la pista. x, y: dónde está el robot, en mm
ESTE, SUR, OESTE, NORTE = 0, 90, 180, 270
x, y = 486, 572
antes = 0
pedido = 0
cero = 0
# Rapidez y aceleración: sin carga, con carga y con el elevador arriba
LIBRE = (440, 1400, 275, 680)
CARGA = (440, 680, 260, 560)
ALTA = (440, 640, 210, 400)


def ubicar():                      # suma lo que avanzó desde la última vez
    global x, y, antes
    d = robot.distance()
    a = radians(hub.imu.heading() + cero)
    x += (d - antes) * cos(a)
    y -= (d - antes) * sin(a)
    antes = d


def seguir(quietos=2):
    n = 0
    while n < quietos:
        n = n + 1 if robot.done() else 0
        wait(10)
        ubicar()


def mirar(rumbo, cerca=0):         # con cerca, sigue en cuanto le faltan esos grados
    global pedido
    giro = (rumbo - pedido + 180) % 360 - 180
    if abs(giro) > 0.3:
        meta = hub.imu.heading() + giro
        robot.turn(giro, wait=False)
        while cerca and abs(meta - hub.imu.heading()) > cerca:
            wait(10)
            ubicar()
        if not cerca:
            seguir(4)
    pedido = rumbo


def avanzar(mm):
    robot.straight(mm, wait=False)
    seguir()


def ir_a(mx, my, atras=False):     # va a ese punto y corrige el rumbo mientras avanza
    global pedido
    s = -1 if atras else 1
    r = degrees(atan2(y - my, mx - x)) + (180 if atras else 0)
    if abs((r - pedido + 180) % 360 - 180) > 4:
        mirar(r, 4)
    v, a = robot.settings()[:2]
    a = min(a, 1100)               # frena antes de lo que puede, para no pasarse
    while True:
        dx, dy = mx - x, my - y
        falta = sqrt(dx * dx + dy * dy)
        if falta > 60:
            r = degrees(atan2(-dy, dx)) + (180 if atras else 0)
        c = radians(r)
        falta = s * (dx * cos(c) - dy * sin(c))
        if falta < 3:
            break
        e = (r - hub.imu.heading() - cero + 180) % 360 - 180
        robot.drive(s * min(v, sqrt(a * falta)), max(-60, min(60, 5 * e)))
        wait(10)
        ubicar()
    robot.straight(0, wait=False)
    seguir()
    pedido = hub.imu.heading() + cero


def hasta(mx=None, my=None):       # avanza o retrocede sin girar hasta esa x o esa y
    a = radians(pedido)
    avanzar((mx - x) / cos(a) if mx is not None else (y - my) / sin(a))


def linea(rumbo, mx, my, v=300, baja=False):   # llega a ese punto ya derecho
    global pedido
    c, n = cos(radians(rumbo)), sin(radians(rumbo))
    while True:
        dx, dy = mx - x, my - y
        falta = dx * c - dy * n
        if falta < 2:
            break
        if baja and falta < 30:
            baja = False
            subir(0)
        al_lado = dx * n + dy * c           # positivo: el punto está a la izquierda
        r = rumbo - max(-8, min(8, 0.6 * al_lado))
        e = (r - hub.imu.heading() - cero + 180) % 360 - 180
        robot.drive(min(v, sqrt(900 * falta)), max(-60, min(60, 6 * e)))
        wait(10)
        ubicar()
    robot.straight(0, wait=False)
    seguir()
    pedido = hub.imu.heading() + cero


def pared(falta, rumbo, px=None, py=None):   # retrocede hasta la pared y ahí corrige rumbo y posición
    global x, y, antes, pedido, cero
    robot.drive(-400, 0)
    wait(max(0, falta) / 0.4 + 200)
    robot.drive(-150, 0)
    wait(350)
    robot.stop()
    wait(100)
    cero = rumbo - hub.imu.heading()
    robot.reset(0, rumbo)
    antes = 0
    pedido = rumbo
    if px is not None: x = px
    if py is not None: y = py


def abrir(p, hasta=0, espera=False):
    p.run_target(800, hasta, wait=espera)


def cerrar(*pinzas):
    for p in pinzas:
        p.dc(60)
    limite = reloj.time() + 900
    n = 0
    while n < 6 and reloj.time() < limite:
        n = n + 1 if all(abs(p.speed()) < 40 for p in pinzas) else 0
        wait(10)
    for p in pinzas:
        p.dc(45)


def arrima(meta, *pinzas):     # junta las piezas contra la pared mientras cierra
    for p in pinzas:
        abrir(p, 25)
    robot.settings(130, 400)
    hasta(**meta)
    cerrar(*pinzas)


def subir(a, espera=False):
    elevador.run_target(330, a, wait=espera)


# Visitantes rojo y verde
robot.settings(*LIBRE)
pared(x - 60, ESTE, px=60)
y = 572 - 426 * sin(radians(hub.imu.heading())) - 8
avanzar(60)

abrir(pinza_i, 0); abrir(pinza_d, 0)
ir_a(371, 290)
mirar(SUR)
hasta(my=77 + 118)
cerrar(pinza_i, pinza_d)
subir(10)
robot.settings(*CARGA)

hasta(my=300)
ir_a(975 - 47, 330)
mirar(SUR)
robot.settings(320, 420)
hasta(my=85 + 115)
subir(0, True)
abrir(pinza_i, 10, True)
hasta(my=300)
abrir(pinza_i, 40)

robot.settings(*CARGA)
ir_a(915 - 45, 860)
mirar(NORTE)
hasta(my=1112 - 142)
subir(0, True)
abrir(pinza_d, 25, True)
hasta(my=840)


# Partes de arriba de las torres amarillas
robot.settings(*LIBRE)
abrir(pinza_i, -15); abrir(pinza_d, -15)
subir(0)
ir_a(304, 850)
mirar(NORTE)
hasta(my=1081 - 134)
arrima(dict(my=1143 - 32 - 128), pinza_i, pinza_d)

subir(12)
robot.settings(*ALTA)

hasta(my=860)
ir_a(1570, 911 - 50)
mirar(ESTE)
subir(54, True)
linea(ESTE, 1804 - 142, 911 - 50)
subir(43, True)
abrir(pinza_i, 12, True)
hasta(mx=1590)
abrir(pinza_i, 40)

subir(12)
ir_a(1590, 232 + 58)
mirar(ESTE)
subir(54, True)
linea(ESTE, 1804 - 145, 232 + 58)
subir(43, True)
abrir(pinza_d, 12, True)
hasta(mx=1590)


# Tierra: con las dos garras abiertas la empuja fuera del empedrado
robot.settings(*LIBRE)
subir(54)
abrir(pinza_i, 80); abrir(pinza_d, 80)
mirar(SUR)
hasta(my=97)
mirar(ESTE)
ir_a(2090, 97)
mirar(NORTE)
pared(y - 60, NORTE, py=60)
subir(0)
hasta(my=218)
abrir(pinza_i, -50); abrir(pinza_d, -50, True)
linea(NORTE, 2092, 866)
hasta(my=810)


# Artefactos: lee los colores y lleva dos por viaje
ARTE = (1076, 1208, 1340, 1472)
MUSEO = {Color.RED: 1010, Color.GREEN: 1142, Color.BLACK: 1274, Color.BLUE: 1406, Color.YELLOW: 1538}
lado.detectable_colors(tuple(MUSEO))
abrir(pinza_i, 35); abrir(pinza_d, 35)
ir_a(1490, 196, atras=True)
mirar(ESTE)
robot.settings(straight_speed=380)
colores = {}
errores = []
entro = None
robot.straight(985 - x, wait=False)
while not robot.done():
    wait(5)
    ubicar()
    sx = x + 56                    # dónde está el sensor
    for ax in ARTE:
        if ax not in colores and sx < ax:
            colores[ax] = lado.color()
    ve = lado.hsv().v > 20
    if ve and entro is None:
        entro = sx
    if not ve and entro is not None:
        medio = (entro + sx) / 2
        for ax in ARTE:
            if abs(ax - medio) < 40 and entro - sx > 25:
                errores.append(ax - medio)
        entro = None
if errores:
    x += sum(errores) / len(errores)

robot.settings(*LIBRE)


def puede(primero, segundo, llenos):    # ¿cabe la otra garra, todavía cargada?
    color, garra = primero
    vecino = MUSEO[color] + (132 if garra is pinza_i else -132)
    return vecino not in llenos


def par(a, b):                    # viendo al sur, la garra izquierda toma la del este
    return [(colores[b], pinza_i), (colores[a], pinza_d)]


def orden(cargas):
    llenos, plan = [], []
    for c in cargas:
        if not puede(c[0], c[1], llenos):
            c = [c[1], c[0]]
            if not puede(c[0], c[1], llenos):
                return None
        plan.append(c)
        llenos += [MUSEO[c[0][0]], MUSEO[c[1][0]]]
    return plan


def dejar_arte(color, garra, otra):
    mx = MUSEO[color] + (54 if garra is pinza_i else -53)
    if y > 900:
        ir_a(mx, 840, atras=True)
    else:
        ir_a(mx, 840)
    mirar(NORTE, 3)
    if otra:
        abrir(otra, -55)
    linea(NORTE, mx, 1072 - 121, baja=True)
    subir(0, True)
    abrir(garra, 8, True)


def viaje_arte(a, b, plan):
    robot.settings(*LIBRE)
    cx = (a + b) / 2
    abrir(pinza_i, -42); abrir(pinza_d, -42)
    ir_a(cx, 290)
    mirar(SUR)
    hasta(my=66 + 124)
    arrima(dict(my=24 + 127), pinza_i, pinza_d)
    subir(9)
    robot.settings(*CARGA)
    hasta(my=266)
    dejar_arte(plan[0][0], plan[0][1], None)
    hasta(my=852)
    dejar_arte(plan[1][0], plan[1][1], plan[0][1])
    robot.settings(*LIBRE)
    hasta(my=860)


P1, P2 = par(1076, 1208), par(1340, 1472)
plan = orden([P1, P2])
if plan:
    viaje_arte(1076, 1208, plan[0])
    viaje_arte(1340, 1472, plan[1])
else:
    plan = orden([P2, P1]) or [P2, P1]
    viaje_arte(1340, 1472, plan[0])
    viaje_arte(1076, 1208, plan[1])


# Torres rojas
robot.settings(*LIBRE)
subir(0)
abrir(pinza_i, 25); abrir(pinza_d, 25)
ir_a(330, 860)
mirar(OESTE, 3)
abrir(pinza_i, -35); abrir(pinza_d, -35)
linea(OESTE, 84 + 150, 860)
arrima(dict(mx=84 + 118), pinza_i, pinza_d)
subir(10)
robot.settings(420, 600, 160, 260)

hasta(mx=300)
mirar(12)
robot.settings(440, 620, 170, 300)
ir_a(1420, 739 - 52)
linea(ESTE, 1652 - 150, 739 - 52, baja=True)
subir(0, True)
abrir(pinza_i, 25, True)
hasta(mx=1410)

subir(8)
ir_a(1420, 404 + 61)
mirar(ESTE, 3)
linea(ESTE, 1652 - 158, 404 + 61, baja=True)
subir(0, True)
abrir(pinza_d, 25, True)
hasta(mx=1395)


# Visitantes azul y negro
robot.settings(*LIBRE)
subir(0)
abrir(pinza_i, 25); abrir(pinza_d, 25)
ir_a(601 - 6, 330, atras=True)
mirar(SUR)
abrir(pinza_i, -40); abrir(pinza_d, -40)
hasta(my=77 + 118)
cerrar(pinza_i, pinza_d)
subir(10)
robot.settings(*CARGA)

hasta(my=300)
ir_a(1760, 640)
ir_a(2175, 395)
mirar(SUR, 3)
subir(0)
hasta(my=408)
subir(0, True)
abrir(pinza_d, 5, True)
hasta(my=575)
mirar(OESTE)
mirar(NORTE, 3)
linea(NORTE, 2172, 714, baja=True)
subir(0, True)
abrir(pinza_i, 5, True)
hasta(my=690)
