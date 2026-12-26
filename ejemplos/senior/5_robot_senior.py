from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch
from umath import atan2, cos, sin, sqrt, degrees, radians

hub = PrimeHub()
izquierdo = Motor(Port.A, Direction.COUNTERCLOCKWISE)
derecho = Motor(Port.B)
# Brazos: 0 = caja cerrada, 90 = abiertos hacia los lados
brazo_i = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # brazo izquierdo
brazo_d = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # brazo derecho
# Elevador: 0 = abajo, 56 = arriba
elevador = Motor(Port.F, gears=[8, 40])
lado = ColorSensor(Port.E)    # apunta a la derecha del robot

robot = DriveBase(izquierdo, derecho, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# QUÉ APRENDES: mosaico, herramientas y cemento con dos brazos que cierran como una caja.
# El elevador baja la caja sobre cada pieza para no empujarla.
# PRUEBA: agrega el cemento blanco. ¿Te alcanza el tiempo?
reloj = StopWatch()
# Direcciones de la pista. x, y: dónde está el robot, en mm
ESTE, SUR, OESTE, NORTE = 0, 90, 180, 270
x, y = 186, 187
antes = 0
pedido = 0
cero = 0
# Rapidez y aceleración: sin carga y con carga
LIBRE = (440, 1400, 275, 680)
CARGA = (440, 1100, 360, 900)
GIRO = (440, 900, 200, 400)      # con piezas de mosaico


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
        tope = min(14, falta / 10)            # al final ya no corrige, para llegar derecho
        r = rumbo - max(-tope, min(tope, 0.6 * al_lado))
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


def abrir(a=56, espera=False):     # 0 = caja cerrada, 56 = brazos abiertos
    brazo_i.run_target(700, a, wait=False)
    brazo_d.run_target(700, a, wait=espera)


def encerrar():
    brazo_i.run_target(500, 4, wait=False)
    brazo_d.run_target(500, 4, wait=False)
    limite = reloj.time() + 900
    while not (brazo_i.done() and brazo_d.done()) and reloj.time() < limite:
        wait(10)


def subir(a, espera=False):
    elevador.run_target(330, a, wait=False)
    limite = reloj.time() + 1200
    while espera and not elevador.done() and reloj.time() < limite:
        wait(10)


def toma_abajo(cx, cy=218):                # baja la caja sobre una herramienta de la orilla
    robot.settings(*LIBRE)
    subir(54)
    ir_a(cx, 265)
    mirar(SUR)
    abrir(56)
    hasta(my=cy)
    subir(0, True)
    encerrar()
    robot.settings(*CARGA)
    hasta(my=265)


def suelta(atras):
    abrir(56, True)
    subir(54, True)
    abrir(4)
    robot.settings(*LIBRE)
    hasta(**atras)


def recoge(cy):
    ir_a(1960, cy)
    mirar(ESTE)
    subir(0)
    abrir(78, True)
    hasta(mx=2092)
    encerrar()
    robot.settings(*CARGA)
    hasta(mx=1990)


# Se alinea con la pared
robot.settings(*LIBRE)
pared(x - 60, ESTE, px=60)
y = 187 - 126 * sin(radians(hub.imu.heading()))


# Mosaico: seis piezas, dos por viaje. No revisa los colores
def dos_piezas(tx, ty):            # una a cada lado del separador
    robot.settings(*LIBRE)
    mirar(OESTE, 4)
    abrir(34)
    subir(14)
    linea(OESTE, tx + 164, ty)
    for brazo in (brazo_i, brazo_d):
        brazo.dc(-100)
    wait(350)
    subir(28, True)                # las agarra arriba de la mitad para que no se volteen
    robot.settings(*GIRO)
    avanzar(-70)


def al_mosaico(mx, my):
    mirar(ESTE, 4)
    linea(ESTE, mx - 200, my, 250)
    subir(18, True)
    abrir(22, True)
    s = 1
    for n in range(5):             # las mueve de lado a lado hasta que caen
        robot.drive(0, 20 * s)
        wait(130 if n == 0 else 260)
        s = -s
    robot.stop()
    ubicar()
    abrir(26, True)
    robot.settings(*LIBRE)
    subir(54, True)
    hasta(mx=760)


subir(54)
ir_a(690, 480)
ir_a(690, 760)
dos_piezas(255, 778)
al_mosaico(1206, 727)
dos_piezas(191, 778)
al_mosaico(1153, 727)
dos_piezas(127, 778)
al_mosaico(1102, 729)


# Llana y tazón
abrir(4)
hasta(mx=665)
ir_a(665, 262)
toma_abajo(893)

ir_a(600, 265)
mirar(SUR)
hasta(my=217)
suelta(dict(my=262))

toma_abajo(1181, 212)

ir_a(1687, 262)
mirar(NORTE)
hasta(my=355)
suelta(dict(my=262))


# Cemento verde y amarillo
recoge(697)

ir_a(1477, 697)
suelta(dict(mx=1700))

recoge(946)

ir_a(1900, 250)
ir_a(1181, 250)
mirar(NORTE)
hasta(my=514 - 117)
suelta(dict(my=250))
pared(180, NORTE, py=60)       # vuelve a medir su posición en la pared
hasta(my=255)


# Cuchara de albañil
toma_abajo(1458, 207)

ir_a(420, 241)
ir_a(303, 200)
suelta(dict(mx=380))


# Cemento azul: va al último, por si falta tiempo
ir_a(1840, 250)
recoge(446)

ir_a(1880, 252)
ir_a(655, 252)
ir_a(655, 690)
mirar(ESTE)
hasta(mx=973 - 152)
suelta(dict(mx=690))
