from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch
from umath import atan2, cos, sin, sqrt, degrees, radians

hub = PrimeHub()
left_motor = Motor(Port.A, Direction.COUNTERCLOCKWISE)
right_motor = Motor(Port.B)
# Arms: 0 = box closed, 90 = open to the sides
left_arm = Motor(Port.C, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # left arm
right_arm = Motor(Port.D, Direction.COUNTERCLOCKWISE, gears=[8, 24])    # right arm
# Lift: 0 = down, 56 = up
lift = Motor(Port.F, gears=[8, 40])
side_sensor = ColorSensor(Port.E)    # points to the right of the robot

robot = DriveBase(left_motor, right_motor, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# WHAT YOU LEARN: mosaic, tools and cement with two arms that close like a box.
# The lift lowers the box over each piece so it is not pushed away.
# TRY: add the white cement. Is there enough time?
timer = StopWatch()
# Directions on the mat. x, y: where the robot is, in mm
EAST, SOUTH, WEST, NORTH = 0, 90, 180, 270
x, y = 186, 187
before = 0
aim = 0
offset = 0
# Speed and acceleration: empty and loaded
EMPTY = (440, 1400, 275, 680)
LOADED = (440, 1100, 360, 900)
TILES = (440, 900, 200, 400)      # with mosaic tiles


def locate():                      # adds what it moved since last time
    global x, y, before
    d = robot.distance()
    a = radians(hub.imu.heading() + offset)
    x += (d - before) * cos(a)
    y -= (d - before) * sin(a)
    before = d


def track(still=2):
    n = 0
    while n < still:
        n = n + 1 if robot.done() else 0
        wait(10)
        locate()


def face(heading, near=0):         # with near, it goes on when that many degrees are left
    global aim
    delta = (heading - aim + 180) % 360 - 180
    if abs(delta) > 0.3:
        target = hub.imu.heading() + delta
        robot.turn(delta, wait=False)
        while near and abs(target - hub.imu.heading()) > near:
            wait(10)
            locate()
        if not near:
            track(4)
    aim = heading


def forward(mm):
    robot.straight(mm, wait=False)
    track()


def go_to(mx, my, back=False):     # goes to that point, fixing its heading on the way
    global aim
    s = -1 if back else 1
    r = degrees(atan2(y - my, mx - x)) + (180 if back else 0)
    if abs((r - aim + 180) % 360 - 180) > 4:
        face(r, 4)
    v, a = robot.settings()[:2]
    a = min(a, 1100)               # brakes earlier than it could, so it does not overshoot
    while True:
        dx, dy = mx - x, my - y
        gap = sqrt(dx * dx + dy * dy)
        if gap > 60:
            r = degrees(atan2(-dy, dx)) + (180 if back else 0)
        c = radians(r)
        gap = s * (dx * cos(c) - dy * sin(c))
        if gap < 3:
            break
        e = (r - hub.imu.heading() - offset + 180) % 360 - 180
        robot.drive(s * min(v, sqrt(a * gap)), max(-60, min(60, 5 * e)))
        wait(10)
        locate()
    robot.straight(0, wait=False)
    track()
    aim = hub.imu.heading() + offset


def to(mx=None, my=None):       # drives straight until that x or that y
    a = radians(aim)
    forward((mx - x) / cos(a) if mx is not None else (y - my) / sin(a))


def approach(heading, mx, my, v=300, lower=False):   # reaches that point already straight
    global aim
    c, n = cos(radians(heading)), sin(radians(heading))
    while True:
        dx, dy = mx - x, my - y
        gap = dx * c - dy * n
        if gap < 2:
            break
        if lower and gap < 30:
            lower = False
            raise_to(0)
        sideways = dx * n + dy * c           # positive: the point is to the left
        limit = min(14, gap / 10)            # stops correcting near the end, to arrive straight
        r = heading - max(-limit, min(limit, 0.6 * sideways))
        e = (r - hub.imu.heading() - offset + 180) % 360 - 180
        robot.drive(min(v, sqrt(900 * gap)), max(-60, min(60, 6 * e)))
        wait(10)
        locate()
    robot.straight(0, wait=False)
    track()
    aim = hub.imu.heading() + offset


def square_up(gap, heading, px=None, py=None):   # backs into the wall to fix heading and position
    global x, y, before, aim, offset
    robot.drive(-400, 0)
    wait(max(0, gap) / 0.4 + 200)
    robot.drive(-150, 0)
    wait(350)
    robot.stop()
    wait(100)
    offset = heading - hub.imu.heading()
    robot.reset(0, heading)
    before = 0
    aim = heading
    if px is not None: x = px
    if py is not None: y = py


def open_arms(a=56, pause=False):     # 0 = box closed, 56 = arms open
    left_arm.run_target(700, a, wait=False)
    right_arm.run_target(700, a, wait=pause)


def close_box():
    left_arm.run_target(500, 4, wait=False)
    right_arm.run_target(500, 4, wait=False)
    limit = timer.time() + 900
    while not (left_arm.done() and right_arm.done()) and timer.time() < limit:
        wait(10)


def raise_to(a, pause=False):
    lift.run_target(330, a, wait=False)
    limit = timer.time() + 1200
    while pause and not lift.done() and timer.time() < limit:
        wait(10)


def pick_up(cx, cy=218):                # lowers the box over a tool by the wall
    robot.settings(*EMPTY)
    raise_to(54)
    go_to(cx, 265)
    face(SOUTH)
    open_arms(56)
    to(my=cy)
    raise_to(0, True)
    close_box()
    robot.settings(*LOADED)
    to(my=265)


def release(back):
    open_arms(56, True)
    raise_to(54, True)
    open_arms(4)
    robot.settings(*EMPTY)
    to(**back)


def load_cement(cy):
    go_to(1960, cy)
    face(EAST)
    raise_to(0)
    open_arms(78, True)
    to(mx=2092)
    close_box()
    robot.settings(*LOADED)
    to(mx=1990)


# Squares up against the wall
robot.settings(*EMPTY)
square_up(x - 60, EAST, px=60)
y = 187 - 126 * sin(radians(hub.imu.heading()))


# Mosaic: six tiles, two per trip. It does not check the colors
def two_tiles(tx, ty):            # one on each side of the divider
    robot.settings(*EMPTY)
    face(WEST, 4)
    open_arms(34)
    raise_to(14)
    approach(WEST, tx + 164, ty)
    for arm in (left_arm, right_arm):
        arm.dc(-100)
    wait(350)
    raise_to(28, True)                # grips above the middle so they do not tip over
    robot.settings(*TILES)
    forward(-70)


def to_mosaic(mx, my):
    face(EAST, 4)
    approach(EAST, mx - 200, my, 250)
    raise_to(18, True)
    open_arms(22, True)
    s = 1
    for n in range(5):             # moves them side to side until they drop in
        robot.drive(0, 20 * s)
        wait(130 if n == 0 else 260)
        s = -s
    robot.stop()
    locate()
    open_arms(26, True)
    robot.settings(*EMPTY)
    raise_to(54, True)
    to(mx=760)


raise_to(54)
go_to(690, 480)
go_to(690, 760)
two_tiles(255, 778)
to_mosaic(1206, 727)
two_tiles(191, 778)
to_mosaic(1153, 727)
two_tiles(127, 778)
to_mosaic(1102, 729)


# Rectangular trowel and bowl
open_arms(4)
to(mx=665)
go_to(665, 262)
pick_up(893)

go_to(600, 265)
face(SOUTH)
to(my=217)
release(dict(my=262))

pick_up(1181, 212)

go_to(1687, 262)
face(NORTH)
to(my=355)
release(dict(my=262))


# Green and yellow cement
load_cement(697)

go_to(1477, 697)
release(dict(mx=1700))

load_cement(946)

go_to(1900, 250)
go_to(1181, 250)
face(NORTH)
to(my=514 - 117)
release(dict(my=250))
square_up(180, NORTH, py=60)       # measures its position against the wall again
to(my=255)


# Masonry trowel
pick_up(1458, 207)

go_to(420, 241)
go_to(303, 200)
release(dict(mx=380))


# Blue cement: goes last, in case time runs out
go_to(1840, 250)
load_cement(446)

go_to(1880, 252)
go_to(655, 252)
go_to(655, 690)
face(EAST)
to(mx=973 - 152)
release(dict(mx=690))
