from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch

# Funciones de tu equipo. Se escriben una vez aquí y se usan en todos los programas:
#     from equipo import *
#     avanza(50, 0)
#     gira(90)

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
LLANTA = 55.8
robot = DriveBase(izquierdo, derecho, wheel_diameter=LLANTA, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# Los números del PID. Cambia uno a la vez.
KP_RECTO, KD_RECTO = 2, 0.05
KP_GIRO, KD_GIRO = 4, 0.2
KP_LINEA, KD_LINEA = 0.3, 0
GRIS = 50                     # lectura del sensor en el borde de la línea


def frena():
    izquierdo.hold()
    derecho.hold()


def avanza(cm, rumbo, fuerza=50):
    """Avanza esos centímetros con el rumbo indicado. Con cm negativo retrocede."""
    robot.stop()
    izquierdo.reset_angle(0)
    derecho.reset_angle(0)
    meta = abs(cm) * 10 * 360 / (3.1416 * LLANTA)
    sentido = 1 if cm > 0 else -1
    antes = rumbo - hub.imu.heading()
    while True:
        falta = meta - abs(izquierdo.angle() + derecho.angle()) / 2
        if falta <= 0:
            break
        error = rumbo - hub.imu.heading()
        corrige = KP_RECTO * error + KD_RECTO * (error - antes) / 0.01
        antes = error
        f = sentido * min(fuerza, 18 + falta * 0.15)   # baja la fuerza al llegar
        izquierdo.dc(f + corrige)
        derecho.dc(f - corrige)
        wait(10)
    frena()
    wait(100)


def gira(rumbo, fuerza=60):
    """Gira en su lugar hasta el rumbo indicado. 0 es la dirección inicial."""
    robot.stop()
    antes = rumbo - hub.imu.heading()
    reloj = StopWatch()
    quieto = 0
    while quieto < 15 and reloj.time() < 2500:
        error = rumbo - hub.imu.heading()
        f = KP_GIRO * error + KD_GIRO * (error - antes) / 0.01
        antes = error
        f = max(-fuerza, min(fuerza, f))
        izquierdo.dc(f)
        derecho.dc(-f)
        quieto = quieto + 1 if abs(error) < 2 else 0
        wait(10)
    frena()
    wait(100)


def linea(cm, fuerza=40):
    """Sigue el borde de la línea negra esos centímetros."""
    robot.stop()
    izquierdo.reset_angle(0)
    derecho.reset_angle(0)
    meta = cm * 10 * 360 / (3.1416 * LLANTA)
    antes = 0
    while (izquierdo.angle() + derecho.angle()) / 2 < meta:
        error = piso.reflection() - GRIS
        corrige = KP_LINEA * error + KD_LINEA * (error - antes) / 0.01
        antes = error
        izquierdo.dc(fuerza + corrige)
        derecho.dc(fuerza - corrige)
        wait(10)
    frena()
    wait(100)


def abre(pinza, hasta=50):
    pinza.run_target(550, hasta)


def cierra(pinza):
    """Cierra hasta sujetar la pieza."""
    pinza.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)
