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
# Takes the three tools and, with the time left, several loads of cement.
# x, y is the position of the robot on the mat, in millimeters. Headings are mat headings.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
timer = StopWatch()
EAST, SOUTH, WEST, NORTH = 0, 90, 180, 270
ROAD = 238                    # y of the lower road: it can turn there without touching the barriers
x, y = 186, 187              # starting position, in millimeters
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


def close_claw(claw):           # closes until it grips the piece
    claw.run_until_stalled(900, then=Stop.HOLD, duty_limit=50)


def open_claw(claw, to=0):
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


def let_go(mm):              # opens, backs away and closes
    open_claw(front_claw)
    forward(-mm)
    close_claw(front_claw)


def tool(px):         # picks up the tool at that x
    go_to(px - 150, ROAD)      # in two parts: the second corrects the drift of the first
    go_to(px, ROAD)
    face(SOUTH)
    forward(y - ROAD - 6)     # corrects the distance before opening: the arms swing close by
    open_claw(front_claw)
    forward(y - 200)
    close_claw(front_claw)
    forward(y - ROAD)


def load_cement(py):              # enters the storage and leaves with the cement the claw reached
    go_to(1950, py)
    face(EAST)
    open_claw(front_claw, 30)
    forward(2227 - x)
    close_claw(front_claw)
    forward(2070 - x)


def green():
    go_to(1950, 640)
    load_cement(697)
    go_to(1700, 697)
    face(WEST)
    forward(x - 1430)
    let_go(330)
    go_to(1950, 697)          # leaves in a straight line, away from the barrier


def yellow(spot):
    load_cement(947 + spot)
    go_to(1950, 900)
    go_to(1950, ROAD)
    go_to(1181 + spot, ROAD)
    face(NORTH)
    forward(454 - y)
    let_go(454 - ROAD)
    go_to(1950, ROAD)


# 1. Squares up against two walls to know exactly where it is
close_claw(front_claw)              # closed, to turn without hitting anything
square_up(x - 60, EAST)
x = 60                       # with its back to the wall, the axle is 60 mm from it
forward(330)
face(NORTH)
square_up(y - 60, NORTH)
y = 60
forward(120)
close_claw(back_claw)
forward(ROAD - y)

# 2. The rectangular trowel goes to the sponsors
tool(893)
go_to(600, ROAD)
face(SOUTH)
forward(y - 203)
let_go(35)

# 3. The masonry trowel goes to the start area
tool(1489)
go_to(450, ROAD)
go_to(308, 187)
let_go(100)

# 4. The bowl goes to the parking space
tool(1181)
go_to(1687, ROAD)
face(NORTH)
forward(355 - y)
let_go(100)
go_to(1950, 250)
print("Tools at", timer.time() / 1000, "s")

# 5. Cement: each yellow load goes to a different part of the strip
green()
print("Green cement at", timer.time() / 1000, "s")
for spot in (-40, 40):
    yellow(spot)
    print("Yellow cement at", timer.time() / 1000, "s")

# TRY: run it 5 times and check in "Result" which cement ended on the edge.
