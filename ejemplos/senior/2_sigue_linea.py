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


# QUÉ APRENDES: usar el sensor de piso para seguir el borde de una línea.
# Entre más se aleja del borde, más gira el robot para regresar.
# PRUEBA: cambia KP a 0.5 y luego a 3, y compara el recorrido.

# 1. La línea negra pasa arriba de la salida: el robot se pone sobre ella
robot.turn(-90)
robot.straight(84)
robot.turn(90)
robot.straight(130)             # sale del cuadro de salida: el sensor ya ve la línea

# 2. La sigue hasta el estacionamiento
META = 50                       # mitad blanco y mitad negro: justo el borde
KP = 1.2                        # cuántos grados por segundo gira por cada punto de error
robot.reset()
while robot.distance() < 1350:
    error = piso.reflection() - META
    robot.drive(150, KP * error)
    wait(5)
robot.stop()
print("Llegó al estacionamiento")
