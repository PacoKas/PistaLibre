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
# Takes the green note to its square: 20 points.
# The distances come from the Measure button.
# TRY: remove step 1 and compare the final error in "Moves". Squaring up reduces it.


def close_claw(claw):        # close until it grips the piece
    claw.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)


# 1. Square up: back into the wall so it always starts the same way
back_claw.run_target(550, -24)  # move the back arms aside
robot.drive(-120, 0)
wait(1500)                   # push for a moment until it is square
robot.stop()
wait(150)
robot.reset(0, 0)            # distance and angle count from here
robot.straight(120)          # return to the center of the start

# 2. Go for the note
robot.settings(400, 900, 180, 800)
close_claw(front_claw)       # closed, to turn without hitting anything
close_claw(back_claw)

robot.turn(90)               # point at the notes
robot.straight(333)          # drive up to the aisle
robot.turn(-90)
robot.straight(556)          # now in front of the green note
robot.turn(90)
front_claw.run_target(550, 50)  # half open: does not touch the notes next to it
robot.straight(68)
close_claw(front_claw)

# 3. Take it to its square
robot.straight(-68)
robot.turn(-90)
robot.straight(77)           # column of the green square
robot.turn(-90)
robot.straight(219)
front_claw.run_target(550, 50)  # let go
robot.straight(-150)
