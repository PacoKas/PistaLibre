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
# The further it gets from the edge, the more the robot turns to come back.
# TRY: change KP to 0.5 and then to 3, and compare the path.
robot.straight(100)
robot.turn(90)
robot.straight(110)             # leave the start square
robot.drive(150, 0)
while floor_sensor.reflection() < 80:  # look for the white band
    wait(5)
while floor_sensor.reflection() > 30:  # and then the black line
    wait(5)
robot.stop()
robot.straight(66)              # the sensor is 56 mm ahead and 12 to the left
robot.turn(-90)

TARGET = 50                     # half white and half black: right on the edge
KP = 1.2                        # degrees per second it turns for each point of error
robot.reset()
while robot.distance() < 1000:
    error = floor_sensor.reflection() - TARGET
    robot.drive(200, KP * error)
    wait(5)
robot.stop()
print("Route complete")
