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


# WHAT YOU LEARN: use the claw and square the robot against the wall.
# Takes the rectangular trowel to the sponsor area: 15 points.
# Get the distances with the Measure button.
# TRY: remove step 1 and compare the final error in "Moves". Squaring up reduces it.


def close_claw(claw):           # closes until it grips the piece
    claw.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)


# 1. Squares up: backs into the wall on the left
back_claw.run_target(550, -24)  # moves the back arms out of the way
robot.drive(-200, 0)
wait(1200)                   # push for a moment until it is square
robot.stop()
wait(150)
robot.reset(0, 0)            # distance and angle count from here

# 2. Goes for the trowel
robot.settings(400, 900, 180, 800)
robot.straight(190)          # moves off the wall to close the claw and turn
close_claw(front_claw)              # closed, to turn without hitting anything
close_claw(back_claw)
robot.turn(-90)
robot.straight(50)           # moves up a little: there is room to turn there
robot.turn(90)
robot.straight(643)          # now on the column of the trowel
robot.turn(90)               # points at it
front_claw.run_target(550, 0)   # opens
robot.straight(37)
close_claw(front_claw)

# 3. Takes it to the sponsors
robot.straight(-37)
robot.turn(90)
robot.straight(293)
robot.turn(-90)
robot.straight(34)
front_claw.run_target(550, 0)   # lets go
robot.straight(-60)
