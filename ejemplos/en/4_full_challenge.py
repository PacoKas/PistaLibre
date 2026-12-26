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
# Completes every mission: notes, cables, microphone and instruments.
# x, y are millimeters from the bottom left corner of the mat.
from umath import atan2, cos, sin, sqrt, degrees, radians

robot.settings(440, 1500, 400, 1800)
# From this distance the sensor sees white as gray, so it is defined here
WHITE = Color(0, 0, 65)
side_sensor.detectable_colors([Color.BLUE, Color.YELLOW, WHITE, Color.BLACK])
timer = StopWatch()

LANE = 895                   # free aisle between the garden and the squares
READING = 955                # closer to the notes: the sensor reads better
GRAB, DROP = 86, 91          # axle to the center of the note: when picking it up, and once gripped
MIC = 115                    # axle to the microphone: further, because it is wide
C = 100                      # axle to the cable: gripped by its ends
CABLE, RELEASE = 6, 11       # to go around a cable, and to release it without touching the speaker
HALF = 50                    # claw half open: does not touch the notes next to it
ASIDE = -24                  # arms to the sides, to square up with the wall
EYE = 48                     # the side sensor is ahead of the axle
GARDEN = 1059
WALL = 2302                  # x of the robot when backed up square to the wall
SQUARES = {
    Color.YELLOW: (1065, 551), Color.BLACK: (1221, 493), Color.RED: (1381, 526),
    Color.GREEN: (1549, 595), Color.BLUE: (1690, 659), WHITE: (1858, 755),
}

x, y = 2182, 572             # estimated position
WEST, NORTH, EAST, SOUTH = 0, 90, 180, 270

before = 0                   # robot distance the last time it was added
aim = 0                      # last heading requested


def track(still_readings=2):         # update the position while the robot moves
    global x, y, before
    still = 0
    while still < still_readings:    # keep going a little more, so it finishes straightening
        still = still + 1 if robot.done() else 0
        wait(10)
        now = robot.distance()
        a = radians(180 - robot.angle())
        x += (now - before) * cos(a)
        y += (now - before) * sin(a)
        before = now


def face(new_heading):       # starts from the heading requested: the measured one still swings
    global aim
    robot.turn((new_heading - aim + 180) % 360 - 180, wait=False)
    aim = new_heading
    track(6)


def forward(mm):
    robot.straight(mm, wait=False)
    track()


def go_to(mx, my):           # diagonally: a single turn
    face(180 - degrees(atan2(my - y, mx - x)))
    forward(sqrt((mx - x) ** 2 + (my - y) ** 2))


def go_x(target):
    if abs(target - x) > 5:
        face(WEST if target < x else EAST)
        forward(abs(target - x))


def go_y(target):
    if abs(target - y) > 5:
        face(NORTH if target > y else SOUTH)
        forward(abs(target - y))


def close_claw(claw, speed=900):  # close until it grips the piece
    claw.run_until_stalled(speed, then=Stop.HOLD, duty_limit=50)


def open_claw(claw, to=HALF, speed=900):
    claw.run_target(speed, to, wait=False)
    limit = timer.time() + 700       # if something blocks it, carry on
    while not claw.done() and timer.time() < limit:
        wait(10)
    wait(50)


def square_up(gap, heading):  # back into the wall and correct the position
    global before, aim
    open_claw(back_claw, ASIDE)
    robot.drive(-200, 0)
    wait(gap * 1000 / 200 + 400)
    robot.stop()
    wait(150)
    robot.reset(0, heading)
    before = 0
    aim = heading


def read_note(nx):           # read the note while passing, facing west
    go_to(nx + EYE, READING)
    return side_sensor.color()


def prepare(claw, to=HALF):  # open while the robot keeps moving: saves time
    claw.run_target(900, to, wait=False)


def pick_front(nx):          # with the front claw
    go_to(nx, LANE)
    prepare(front_claw)
    face(NORTH)
    forward(GARDEN - GRAB - y)
    close_claw(front_claw)
    forward(LANE - y)


def pick_back(nx):           # with the back one, in reverse
    go_to(nx, LANE)
    prepare(back_claw)
    face(SOUTH)
    forward(y - (GARDEN - GRAB))
    close_claw(back_claw)
    forward(y - LANE)


def let_go(claw, mm):        # move away and, once clear of the note, close without stopping
    robot.straight(mm, wait=False)
    while abs(robot.distance() - before) < 75 and not robot.done():
        wait(5)
    claw.run_target(900, 95, wait=False)
    track()


def deliver(color, claw):
    cx, cy = SQUARES[color]
    back = max(LANE, cy + 160)   # room to turn without touching the note
    go_x(cx)
    if claw is front_claw:
        face(SOUTH)
        forward(y - (cy + DROP))
        open_claw(claw)
        let_go(claw, y - back)
    else:
        face(NORTH)
        forward(cy + DROP - y)
        open_claw(claw)
        let_go(claw, back - y)


def trip(note_a, note_b):    # each note: (x, color)
    pick_front(note_a[0])
    pick_back(note_b[0])
    pairs = [(note_a[1], front_claw), (note_b[1], back_claw)]
    pairs.sort(key=lambda p: abs(SQUARES[p[0]][0] - x))
    for color, claw in pairs:
        deliver(color, claw)
    print("Two notes delivered at", timer.time() / 1000, "s")


# 0. Square up with the wall so it always starts the same way
square_up(WALL - x, WEST)
x = WALL
forward(75)                  # move off the wall so the claw can close
close_claw(back_claw)
close_claw(front_claw)

# 1. Read the four colors in a single pass. Red and green never change places
go_to(2060, READING)
c1, c2, c3, c4 = [read_note(nx) for nx in (1890, 1758, 1363, 1231)]
go_to(1150, LANE)

# And take the notes two at a time
trip((1758, c2), (1890, c1))
trip((1494, Color.RED), (1626, Color.GREEN))
trip((1231, c4), (1363, c3))

# 2. Top cable. Arrive with room to open the claw without pushing it
robot.settings(440, 1200, 280, 1000)   # the cables are long: turn more slowly
go_to(634, 870)
face(NORTH)
open_claw(front_claw, CABLE)
forward(1053 - C - y)
close_claw(front_claw, 550)
forward(925 - y)             # slightly below the center: does not touch the speaker
go_x(76 + C)
open_claw(front_claw, RELEASE, 550)
forward(x - 640)
close_claw(front_claw)
print("First cable at", timer.time() / 1000, "s")

# 3. Microphone at the back and bottom cable at the front
go_y(260)
go_x(900)                    # the bottom wall is free here: correct y and the heading
face(NORTH)
square_up(y - 60, NORTH)
y = 60
forward(200)
close_claw(back_claw)
go_x(1140)
prepare(back_claw)
face(NORTH)
forward(94 + MIC - y)
close_claw(back_claw, 550)
robot.settings(400, 700, 190, 600)   # the microphone is tall: turn slowly so it does not fall
forward(260 - y)
go_x(640)
face(SOUTH)
open_claw(front_claw, CABLE)
forward(y - (90 + C))
close_claw(front_claw, 550)
forward(y - 560)
go_x(84 + C)
open_claw(front_claw, RELEASE, 550)
forward(x - 450)
close_claw(front_claw)
go_y(742)
face(EAST)
robot.settings(straight_speed=250, straight_acceleration=300)   # and brake gently
forward(260 + MIC - 2 - x)
open_claw(back_claw, 35)     # let go right away: it swings if it stays gripped
wait(200)
forward(640 - x)
print("Cables and microphone at", timer.time() / 1000, "s")

# 4. The three instruments are in a row: push them together along the wall
robot.settings(440, 1500, 400, 1800)
prepare(back_claw, 95)
go_y(260)
go_x(1950)
face(NORTH)
square_up(y - 60, NORTH)
y = 60
forward(80)                  # room to turn without touching the wall
close_claw(back_claw)
prepare(front_claw, 65)      # arms straight: they guide the pieces
go_to(1765, 85)              # start behind the keyboard
face(WEST)
robot.settings(straight_speed=330, straight_acceleration=700)
forward(x - 428)
forward(-60)                 # move away so no piece stays between the arms
print("Instruments at", timer.time() / 1000, "s")

# TRY: change 1500 and 400 in the first robot.settings() and test 5 times. Is faster always better?
