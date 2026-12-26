from pybricks.hubs import PrimeHub
from pybricks.pupdevices import Motor, ColorSensor
from pybricks.parameters import Port, Direction, Stop, Color
from pybricks.robotics import DriveBase
from pybricks.tools import wait, StopWatch
from umath import atan2, cos, sin, sqrt, degrees, radians

hub = PrimeHub()
left_motor = Motor(Port.A, Direction.COUNTERCLOCKWISE)
right_motor = Motor(Port.B)
# Claws: -50 = open, 40 = straight ahead, 80 = closed
left_claw = Motor(Port.C, gears=[8, 24])    # left claw
right_claw = Motor(Port.D, gears=[8, 24])    # right claw
# Lift: 0 = down, 56 = up
lift = Motor(Port.F, gears=[8, 40])
side_sensor = ColorSensor(Port.E)    # points to the right of the robot

robot = DriveBase(left_motor, right_motor, wheel_diameter=55.8, axle_track=88.6)
hub.imu.settings(heading_correction=361.4)
robot.use_gyro(True)

# WHAT YOU LEARN: the full challenge with two claws and a lift.
# The robot carries two pieces per trip, one in each claw.
# TRY: remove one mission and see how many seconds you save.
timer = StopWatch()
# Directions on the mat. x, y: where the robot is, in mm
EAST, SOUTH, WEST, NORTH = 0, 90, 180, 270
x, y = 486, 572
before = 0
aim = 0
offset = 0
# Speed and acceleration: empty, loaded and with the lift up
EMPTY = (440, 1400, 275, 680)
LOADED = (440, 680, 260, 560)
RAISED = (440, 640, 210, 400)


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


def go_to(mx, my, backwards=False):     # goes to that point, fixing its heading on the way
    global aim
    s = -1 if backwards else 1
    r = degrees(atan2(y - my, mx - x)) + (180 if backwards else 0)
    if abs((r - aim + 180) % 360 - 180) > 4:
        face(r, 4)
    v, a = robot.settings()[:2]
    a = min(a, 1100)               # brakes earlier than it could, so it does not overshoot
    while True:
        dx, dy = mx - x, my - y
        gap = sqrt(dx * dx + dy * dy)
        if gap > 60:
            r = degrees(atan2(-dy, dx)) + (180 if backwards else 0)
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
        r = heading - max(-8, min(8, 0.6 * sideways))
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


def open_claw(p, to=0, pause=False):
    p.run_target(800, to, wait=pause)


def close_claw(*claws):
    for p in claws:
        p.dc(60)
    limit = timer.time() + 900
    n = 0
    while n < 6 and timer.time() < limit:
        n = n + 1 if all(abs(p.speed()) < 40 for p in claws) else 0
        wait(10)
    for p in claws:
        p.dc(45)


def gather(target, *claws):     # pushes the pieces against the wall while closing
    for p in claws:
        open_claw(p, 25)
    robot.settings(130, 400)
    to(**target)
    close_claw(*claws)


def raise_to(a, pause=False):
    lift.run_target(330, a, wait=pause)


# Red and green visitors
robot.settings(*EMPTY)
square_up(x - 60, EAST, px=60)
y = 572 - 426 * sin(radians(hub.imu.heading())) - 8
forward(60)

open_claw(left_claw, 0); open_claw(right_claw, 0)
go_to(371, 290)
face(SOUTH)
to(my=77 + 118)
close_claw(left_claw, right_claw)
raise_to(10)
robot.settings(*LOADED)

to(my=300)
go_to(975 - 47, 330)
face(SOUTH)
robot.settings(320, 420)
to(my=85 + 115)
raise_to(0, True)
open_claw(left_claw, 10, True)
to(my=300)
open_claw(left_claw, 40)

robot.settings(*LOADED)
go_to(915 - 45, 860)
face(NORTH)
to(my=1112 - 142)
raise_to(0, True)
open_claw(right_claw, 25, True)
to(my=840)


# Yellow tower tops
robot.settings(*EMPTY)
open_claw(left_claw, -15); open_claw(right_claw, -15)
raise_to(0)
go_to(304, 850)
face(NORTH)
to(my=1081 - 134)
gather(dict(my=1143 - 32 - 128), left_claw, right_claw)

raise_to(12)
robot.settings(*RAISED)

to(my=860)
go_to(1570, 911 - 50)
face(EAST)
raise_to(54, True)
approach(EAST, 1804 - 142, 911 - 50)
raise_to(43, True)
open_claw(left_claw, 12, True)
to(mx=1590)
open_claw(left_claw, 40)

raise_to(12)
go_to(1590, 232 + 58)
face(EAST)
raise_to(54, True)
approach(EAST, 1804 - 145, 232 + 58)
raise_to(43, True)
open_claw(right_claw, 12, True)
to(mx=1590)


# Dirt: pushes it off the cobblestones with both claws open
robot.settings(*EMPTY)
raise_to(54)
open_claw(left_claw, 80); open_claw(right_claw, 80)
face(SOUTH)
to(my=97)
face(EAST)
go_to(2090, 97)
face(NORTH)
square_up(y - 60, NORTH, py=60)
raise_to(0)
to(my=218)
open_claw(left_claw, -50); open_claw(right_claw, -50, True)
approach(NORTH, 2092, 866)
to(my=810)


# Artefacts: reads the colors and takes two per trip
ARTEFACTS = (1076, 1208, 1340, 1472)
MUSEUM = {Color.RED: 1010, Color.GREEN: 1142, Color.BLACK: 1274, Color.BLUE: 1406, Color.YELLOW: 1538}
side_sensor.detectable_colors(tuple(MUSEUM))
open_claw(left_claw, 35); open_claw(right_claw, 35)
go_to(1490, 196, backwards=True)
face(EAST)
robot.settings(straight_speed=380)
colors = {}
errors = []
entered = None
robot.straight(985 - x, wait=False)
while not robot.done():
    wait(5)
    locate()
    sx = x + 56                    # where the sensor is
    for ax in ARTEFACTS:
        if ax not in colors and sx < ax:
            colors[ax] = side_sensor.color()
    see = side_sensor.hsv().v > 20
    if see and entered is None:
        entered = sx
    if not see and entered is not None:
        middle = (entered + sx) / 2
        for ax in ARTEFACTS:
            if abs(ax - middle) < 40 and entered - sx > 25:
                errors.append(ax - middle)
        entered = None
if errors:
    x += sum(errors) / len(errors)

robot.settings(*EMPTY)


def fits(first, second, filled):    # does the other claw fit, still loaded?
    color, claw = first
    neighbor = MUSEUM[color] + (132 if claw is left_claw else -132)
    return neighbor not in filled


def pair(a, b):                    # facing south, the left claw takes the east one
    return [(colors[b], left_claw), (colors[a], right_claw)]


def best_order(loads):
    filled, plan = [], []
    for c in loads:
        if not fits(c[0], c[1], filled):
            c = [c[1], c[0]]
            if not fits(c[0], c[1], filled):
                return None
        plan.append(c)
        filled += [MUSEUM[c[0][0]], MUSEUM[c[1][0]]]
    return plan


def drop_artefact(color, claw, other):
    mx = MUSEUM[color] + (54 if claw is left_claw else -53)
    if y > 900:
        go_to(mx, 840, backwards=True)
    else:
        go_to(mx, 840)
    face(NORTH, 3)
    if other:
        open_claw(other, -55)
    approach(NORTH, mx, 1072 - 121, lower=True)
    raise_to(0, True)
    open_claw(claw, 8, True)


def artefact_trip(a, b, plan):
    robot.settings(*EMPTY)
    cx = (a + b) / 2
    open_claw(left_claw, -42); open_claw(right_claw, -42)
    go_to(cx, 290)
    face(SOUTH)
    to(my=66 + 124)
    gather(dict(my=24 + 127), left_claw, right_claw)
    raise_to(9)
    robot.settings(*LOADED)
    to(my=266)
    drop_artefact(plan[0][0], plan[0][1], None)
    to(my=852)
    drop_artefact(plan[1][0], plan[1][1], plan[0][1])
    robot.settings(*EMPTY)
    to(my=860)


P1, P2 = pair(1076, 1208), pair(1340, 1472)
plan = best_order([P1, P2])
if plan:
    artefact_trip(1076, 1208, plan[0])
    artefact_trip(1340, 1472, plan[1])
else:
    plan = best_order([P2, P1]) or [P2, P1]
    artefact_trip(1340, 1472, plan[0])
    artefact_trip(1076, 1208, plan[1])


# Red towers
robot.settings(*EMPTY)
raise_to(0)
open_claw(left_claw, 25); open_claw(right_claw, 25)
go_to(330, 860)
face(WEST, 3)
open_claw(left_claw, -35); open_claw(right_claw, -35)
approach(WEST, 84 + 150, 860)
gather(dict(mx=84 + 118), left_claw, right_claw)
raise_to(10)
robot.settings(420, 600, 160, 260)

to(mx=300)
face(12)
robot.settings(440, 620, 170, 300)
go_to(1420, 739 - 52)
approach(EAST, 1652 - 150, 739 - 52, lower=True)
raise_to(0, True)
open_claw(left_claw, 25, True)
to(mx=1410)

raise_to(8)
go_to(1420, 404 + 61)
face(EAST, 3)
approach(EAST, 1652 - 158, 404 + 61, lower=True)
raise_to(0, True)
open_claw(right_claw, 25, True)
to(mx=1395)


# Blue and black visitors
robot.settings(*EMPTY)
raise_to(0)
open_claw(left_claw, 25); open_claw(right_claw, 25)
go_to(601 - 6, 330, backwards=True)
face(SOUTH)
open_claw(left_claw, -40); open_claw(right_claw, -40)
to(my=77 + 118)
close_claw(left_claw, right_claw)
raise_to(10)
robot.settings(*LOADED)

to(my=300)
go_to(1760, 640)
go_to(2175, 395)
face(SOUTH, 3)
raise_to(0)
to(my=408)
raise_to(0, True)
open_claw(right_claw, 5, True)
to(my=575)
face(WEST)
face(NORTH, 3)
approach(NORTH, 2172, 714, lower=True)
raise_to(0, True)
open_claw(left_claw, 5, True)
to(my=690)
