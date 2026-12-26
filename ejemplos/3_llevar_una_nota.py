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

# QUÉ APRENDES: usar la pinza y alinear el robot con la pared.
# Lleva la nota verde a su cuadro: 20 puntos.
# Las distancias se obtienen con el botón Medir.
# PRUEBA: quita el paso 1 y compara el error final en "Movimientos". Alinearse lo reduce.


def cerrar(pinza):           # cierra hasta sujetar la pieza
    pinza.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)


# 1. Se alinea: retrocede contra la pared para empezar siempre igual
pinza_b.run_target(550, -24)  # aparta los brazos de atrás
robot.drive(-120, 0)
wait(1500)                   # empuja un momento hasta quedar alineado
robot.stop()
wait(150)
robot.reset(0, 0)            # desde aquí cuenta la distancia y el ángulo
robot.straight(120)          # regresa al centro de la salida

# 2. Va por la nota
robot.settings(400, 900, 180, 800)
cerrar(pinza_a)              # cerradas para girar sin golpear nada
cerrar(pinza_b)

robot.turn(90)               # apunta hacia las notas
robot.straight(333)          # sube al pasillo
robot.turn(-90)
robot.straight(556)          # queda frente a la nota verde
robot.turn(90)
pinza_a.run_target(550, 50)  # a medio abrir: no toca a las notas vecinas
robot.straight(68)
cerrar(pinza_a)

# 3. La lleva a su cuadro
robot.straight(-68)
robot.turn(-90)
robot.straight(77)           # columna del cuadro verde
robot.turn(-90)
robot.straight(219)
pinza_a.run_target(550, 50)  # suelta
robot.straight(-150)
