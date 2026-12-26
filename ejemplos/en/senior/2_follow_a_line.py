from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch

hub = PrimeHub()
left_motor = Motor(Port.A, Direction.COUNTERCLOCKWISE)
right_motor = Motor(Port.B)
# Claws: the motor turns a 24-tooth gear and the arm has a 40-tooth one.
# 0 = open, 65 = arms straight, 100 = closed
front_claw = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[24, 40])  # front
back_claw = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[24, 40])  # back
side_sensor = ColorSensor(Port.E)  # points to the right of the robot
floor_sensor = ColorSensor(Port.F)  # points at the mat, in front and slightly to the left

# Robot measurements. They come from the Calibrate section.
robot = DriveBase(left_motor, right_motor, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)


# WHAT YOU LEARN: use the floor sensor to follow the edge of a line.
# The further it is from the edge, the more the robot turns to come back.
# TRY: change KP to 0.5 and then to 3, and compare the path.

# 1. The black line runs above the start: the robot moves onto it
robot.turn(-90)
robot.straight(84)
robot.turn(90)
robot.straight(130)             # leaves the start area: the sensor now sees the line

# 2. Follows it to the parking space
TARGET = 50                       # half white and half black: right on the edge
KP = 1.2                        # how many degrees per second it turns for each point of error
robot.reset()
while robot.distance() < 1350:
    error = floor_sensor.reflection() - TARGET
    robot.drive(150, KP * error)
    wait(5)
robot.stop()
print("Reached the parking space")
