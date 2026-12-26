from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch

# Your team functions. Write them once here and use them in every program:
#     from team import *
#     drive(50, 0)
#     turn(90)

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
WHEEL = 55.8
robot = DriveBase(left_motor, right_motor, wheel_diameter=WHEEL, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# The PID numbers. Change one at a time.
KP_STRAIGHT, KD_STRAIGHT = 2, 0.05
KP_TURN, KD_TURN = 4, 0.2
KP_LINE, KD_LINE = 0.3, 0
GRAY = 50                     # sensor reading at the edge of the line


def brake():
    left_motor.hold()
    right_motor.hold()


def drive(cm, heading, power=50):
    """Drive that many centimeters with the given heading. Negative cm backs up."""
    robot.stop()
    left_motor.reset_angle(0)
    right_motor.reset_angle(0)
    target = abs(cm) * 10 * 360 / (3.1416 * WHEEL)
    direction = 1 if cm > 0 else -1
    before = heading - hub.imu.heading()
    while True:
        gap = target - abs(left_motor.angle() + right_motor.angle()) / 2
        if gap <= 0:
            break
        error = heading - hub.imu.heading()
        fix = KP_STRAIGHT * error + KD_STRAIGHT * (error - before) / 0.01
        before = error
        f = direction * min(power, 18 + gap * 0.15)    # less power as it arrives
        left_motor.dc(f + fix)
        right_motor.dc(f - fix)
        wait(10)
    brake()
    wait(100)


def turn(heading, power=60):
    """Turn on the spot to the given heading. 0 is the starting direction."""
    robot.stop()
    before = heading - hub.imu.heading()
    timer = StopWatch()
    still = 0
    while still < 15 and timer.time() < 2500:
        error = heading - hub.imu.heading()
        f = KP_TURN * error + KD_TURN * (error - before) / 0.01
        before = error
        f = max(-power, min(power, f))
        left_motor.dc(f)
        right_motor.dc(-f)
        still = still + 1 if abs(error) < 2 else 0
        wait(10)
    brake()
    wait(100)


def line(cm, power=40):
    """Follow the edge of the black line for that many centimeters."""
    robot.stop()
    left_motor.reset_angle(0)
    right_motor.reset_angle(0)
    target = cm * 10 * 360 / (3.1416 * WHEEL)
    before = 0
    while (left_motor.angle() + right_motor.angle()) / 2 < target:
        error = floor_sensor.reflection() - GRAY
        fix = KP_LINE * error + KD_LINE * (error - before) / 0.01
        before = error
        left_motor.dc(power + fix)
        right_motor.dc(power - fix)
        wait(10)
    brake()
    wait(100)


def open_claw(claw, to=50):
    claw.run_target(550, to)


def close_claw(claw):
    """Close until it grips the piece."""
    claw.run_until_stalled(550, then=Stop.HOLD, duty_limit=50)
