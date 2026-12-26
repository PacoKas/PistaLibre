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

# WHAT YOU LEARN: combine several missions in one program.
# Visitors, artefacts, red towers and dirt. Not the yellow towers: this robot has no lift.
# x, y are millimeters from the bottom left corner of the mat.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
timer = StopWatch()
EAST, SOUTH, WEST, NORTH = 0, 90, 180, 270
HALF = 50                   # claw half open: does not touch the pieces next to it
VISITOR, TOWER, ARTEFACT = 86, 100, 90    # axle to the center of each piece, when picking it up
PLACE = 89                    # and of a gripped artefact, when leaving it
MUSEUM = {Color.RED: 1000, Color.GREEN: 1132, Color.BLACK: 1264, Color.BLUE: 1396, Color.YELLOW: 1528}
side_sensor.detectable_colors([Color.RED, Color.GREEN, Color.BLUE, Color.YELLOW, Color.WHITE, Color.BLACK])

x, y = 486, 572              # estimated position
before = 0                    # robot distance the last time it was added
aim = 0                   # last heading requested


def track(lecturas=2):      # updates the position while the robot moves
    global x, y, before
    still = 0
    while still < lecturas:
        still = still + 1 if robot.done() else 0
        wait(10)
        now = robot.distance()
        a = radians(-robot.angle())
        x += (now - before) * cos(a)
        y += (now - before) * sin(a)
        before = now


def face(new_heading):            # turns the short way round to that heading
    global aim
    robot.turn((new_heading - aim + 180) % 360 - 180, wait=False)
    aim = new_heading
    track(6)


def forward(mm):
    robot.straight(mm, wait=False)
    track()


def go_to(mx, my):            # diagonally: a single turn
    d = sqrt((mx - x) ** 2 + (my - y) ** 2)
    if d > 5:
        face(-degrees(atan2(my - y, mx - x)))
        forward(d)


def close_claw(claw, force=30):    # closes until it grips the piece; with more force it lifts the robot
    claw.run_until_stalled(900, then=Stop.HOLD, duty_limit=force)


def open_claw(claw, to=HALF):
    claw.run_target(900, to, wait=False)
    limit = timer.time() + 700      # if something blocks it, carry on
    while not claw.done() and timer.time() < limit:
        wait(10)
    wait(50)


def square_up(mm, heading):      # back into the wall: corrects the heading
    global before, aim
    open_claw(back_claw, -24)
    robot.drive(-250, 0)
    wait(mm * 1000 / 250 + 350)
    robot.stop()
    wait(150)
    aim = heading if heading < 200 else heading - 360
    robot.reset(0, aim)
    before = 0


def line_up(claw, px, py, heading, mm):   # stops mm away from the piece, with the claw towards it
    a = radians(-heading)
    go_to(px - mm * cos(a), py - mm * sin(a))
    face(heading if claw is front_claw else heading + 180)
    return (px - x) * cos(a) + (py - y) * sin(a)    # what is left to get there


def pick(claw, px, py, heading, grab, mm=200):
    sign = 1 if claw is front_claw else -1
    gap = line_up(claw, px, py, heading, mm)
    open_claw(claw)
    forward(sign * (gap - grab))
    close_claw(claw, 50 if grab == TOWER else 30)   # the towers are heavier
    forward(-sign * (mm - grab))


def drop(claw, px, py, heading, release, mm=200):
    sign = 1 if claw is front_claw else -1
    gap = line_up(claw, px, py, heading, mm)
    forward(sign * (gap - release))
    open_claw(claw)
    forward(-sign * (mm - release))
    close_claw(claw)


def trip(first, second):  # takes two artefacts to the museum
    pick(front_claw, first, 66, SOUTH, ARTEFACT)
    pick(back_claw, second, 66, SOUTH, ARTEFACT)
    drop(back_claw, MUSEUM[colors[second]], 1072, NORTH, PLACE, 190)
    drop(front_claw, MUSEUM[colors[first]], 1072, NORTH, PLACE, 190)
    print("Two artefacts at", timer.time() / 1000, "s")


# 0. Squares up with two walls so it always starts the same way
close_claw(front_claw)
square_up(x - 60, EAST)
x = 60
forward(108)
go_to(168, 250)
face(NORTH)
square_up(y - 60, NORTH)
y = 60
forward(230)
close_claw(back_claw)

# 1. Picks up two visitors: red in front and green at the back
pick(front_claw, 313, 77, SOUTH, VISITOR, 213)
pick(back_claw, 426, 77, SOUTH, 90, 213)

# 2. On the way, reads the colors of the artefacts
colors = {}
go_to(900, 190)
face(EAST)
for q in (1076, 1208, 1340, 1472):
    forward(q - 48 - x)      # the side sensor is 48 mm ahead of the axle
    colors[q] = side_sensor.color()

# 3. Leaves green at the excavation and red at the museum
go_to(1562, 260)
face(NORTH)
forward(125 + 91 - y)
open_claw(back_claw)
forward(100)
close_claw(back_claw)
go_to(1602, 850)
face(NORTH)
forward(1050 - 91 - y)
open_claw(front_claw)
forward(-100)
close_claw(front_claw)
print("Red and green at", timer.time() / 1000, "s")

# 4. Squares up again and takes the artefacts two at a time
go_to(870, 230)
face(NORTH)
square_up(y - 60, NORTH)
y = 60
forward(170)
trip(1076, 1208)
trip(1340, 1472)

# 5. Both red towers in a single trip
pick(front_claw, 84, 787, WEST, TOWER, 220)
pick(back_claw, 84, 934, WEST, TOWER, 220)
drop(front_claw, 1622, 749, EAST, 100, 210)
drop(back_claw, 1626, 404, EAST, 100, 210)
print("Towers at", timer.time() / 1000, "s")

# 6. Black in front and blue at the back: both are left in a straight line, without turning
pick(front_claw, 659, 77, SOUTH, VISITOR, 213)
pick(back_claw, 544, 77, SOUTH, 90, 213)
go_to(1300, 572)
go_to(2130, 565)
face(NORTH)
forward(832 - 91 - y)
open_claw(front_claw)
forward(288 + 91 - y)
open_claw(back_claw)
print("Black and blue at", timer.time() / 1000, "s")

# 7. With the time left, pushes dirt out
forward(100)
close_claw(back_claw)
go_to(2150, 600)
face(WEST)
open_claw(front_claw, 40)
forward(330)

# TRY: remove the second square_up() and run it 5 times. How many artefacts end up outside?
