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
# Lleva la llana a la zona de los patrocinadores: 15 puntos.
# Las distancias se obtienen con el botón Medir.
# PRUEBA: quita el paso 1 y compara el error final en "Movimientos". Alinearse lo reduce.


def cerrar(pinza):           # cierra hasta sujetar la pieza
    pinza.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)


# 1. Se alinea: retrocede contra la pared de la izquierda
pinza_b.run_target(550, -24)  # aparta los brazos de atrás
robot.drive(-200, 0)
wait(1200)                   # empuja un momento hasta quedar alineado
robot.stop()
wait(150)
robot.reset(0, 0)            # desde aquí cuenta la distancia y el ángulo

# 2. Va por la llana
robot.settings(400, 900, 180, 800)
robot.straight(190)          # se separa para poder cerrar la pinza y girar
cerrar(pinza_a)              # cerradas para girar sin golpear nada
cerrar(pinza_b)
robot.turn(-90)
robot.straight(50)           # sube un poco: ahí hay espacio para girar
robot.turn(90)
robot.straight(643)          # queda en la columna de la llana
robot.turn(90)               # apunta hacia ella
pinza_a.run_target(550, 0)   # abre
robot.straight(37)
cerrar(pinza_a)

# 3. La lleva a los patrocinadores
robot.straight(-37)
robot.turn(90)
robot.straight(293)
robot.turn(-90)
robot.straight(34)
pinza_a.run_target(550, 0)   # suelta
robot.straight(-60)
