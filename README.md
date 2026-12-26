# PistaLibre

**A realistic robotics simulator that runs in the browser and explains why your robot missed.**

### ▶ [Open PistaLibre](https://pacokas.github.io/PistaLibre/)

Nothing to install and no account: open the link and press **Watch a 255-point run**. The page is in English, with Spanish one button away.

![The simulator with the Elementary mat, the missions and the program](docs/1-elementary.png)

## Why it matters

I coach children who compete in WRO RoboMission. Sometimes the mat does not arrive on time. Sometimes we run out of time to keep working. And while one student uses the robot, the others wait.

With PistaLibre, my students can keep preparing from home, without a mat and without a robot.

- **Competition teams** can start practicing before the mat arrives, and every student can test ideas at the same time.
- **Schools without resources** can teach robotics with the computers they already have. PistaLibre is free, and a kit is not needed to begin.
- **STEAM courses** can give each student a robot to program, from first blocks to Python.
- **Beginners** can fail as many times as they need. Nothing breaks, and each miss comes with a reason and something to try.
- **Coaches** can see what went wrong in a run and spend their time teaching instead of guessing.
- **More students can join:** it works in English and Spanish, and offline after the first visit.

## Realism comes first

A simulator where everything goes perfectly teaches very little. In PistaLibre, a program can fail for the same reasons as on a real mat:

- **Motors with limits.** They follow the motor model and PID control published by Pybricks. They take time to speed up, lose strength as the battery drains and can stall.
- **Wheels that slip** when the robot accelerates too much, and gears with play.
- **Pieces with weight.** They can be pushed, dragged, dropped or tipped over.
- **Sensors with noise.** They read the color that is really in front of them, even if it is the robot's own claw.
- **Starts that are never identical.** A small change in position is enough to reveal a program that only worked by luck.
- **Full-size mats,** in millimeters, with the same lines, zones and measurements as the official ones.
- **The same Pybricks commands** students use on a SPIKE Prime hub.

The calibration page lets you enter the measurements of your own robot, so the simulator behaves more like it.

## Everything it includes

**Program**
- About 100 Scratch-style blocks, and Pybricks code. They are two views of the same program: change one and the other follows.
- Examples with one topic each, short challenges with help, and a Pybricks guide next to the code.
- Save, rename, download and share programs with a link.

![A program made with blocks](docs/4-blocks.png)

**Practice**
- Three mats: Elementary, Junior and Senior, each with its missions, robot and automatic score.
- Views of the whole mat, from above or following the robot, with the real path and the path the program calculated.
- Go back to any moment of the run, measure distances on the mat and change the order of the pieces.

**Understand**
- Each missed point shows what happened to the piece, the cause, what to try, the moment on the mat and the line of the program.
- **Test 5 times** tells you if a program is reliable or was just lucky.
- A list of moves and charts of the motors and sensors.
- Warnings for physical problems: a claw blocking a sensor, slipping wheels, a stalled motor, a crash with the wall or a floor sensor that is too high.

![The result explains where the point was lost and what to try](docs/2-why-it-failed.png)

**Compete and explore**
- Compete mode, with an official start, random draws, several rounds and a program that stays locked until the end.
- A 3D page for each robot, to move its motors and read its sensors port by port.

![Compete mode](docs/6-compete.png)

## How it works

Everything runs on the student's computer, with no server behind it.

1. Blocks become Pybricks code, and code becomes blocks (`js/bloques.js`, `js/tabla.js`, `py/a_bloques.py`).
2. Pyodide runs that code against my own version of the Pybricks API (`py/pybricks_sim.py`).
3. Rapier 3D moves the robot, its claws and the pieces (`js/sim.js`), and `js/motor.js` controls the motors every 5 ms.
4. The mat is scored (`js/score.js`, `pistas/`) and the run becomes an explanation (`js/porque.js`, `js/diag.js`).
5. three.js draws everything (`js/view.js`).

The same program with the same draw and attempt number always gives the same result, so a failure can be studied and fixed.

### Results of the examples

Measured in the simulator, in *Realistic* mode:

| Mat | Best points possible | Full-program average |
|---|---|---|
| Elementary | 255 | about 251 |
| Junior | 230 | about 204 |
| Senior | 233 | about 115 |

The Senior example does not try the whole challenge, so there is room for students to improve it.

## Folders

| Folder | What is inside |
|---|---|
| `js/` | The simulator, the editor and the pages |
| `py/` | The Pybricks API and the code-to-blocks converter |
| `ejemplos/` | Example programs, in Spanish and English |
| `pistas/` | The three mats: missions, scoring and image |
| `modelo/` | The 3D robots |
| `arte/` | The source of the mat drawings |
| `tests/` | Test pages |
| `docs/` | Images for this page |

File names and comments in the code are in Spanish.

## Run it on your own computer (optional)

This is only for people who want to change the code. With Python 3 installed, run `python servidor.py` and open http://localhost:8123. On Windows, double-click `abrir.bat`.

## Good to know

- Weight, grip and friction start with typical values. For the closest result, enter your robot's measurements on the calibration page.
- It works on phones, but writing programs is easier on a computer.

## Tools and credits

- **Libraries:** Pyodide, Rapier 3D, three.js, Blockly, CodeMirror and the Lexend typeface.
- **AI tools:** I used Claude Code (Anthropic) to help write the code, texts and drawings. I decided what to build, tested it and guided the changes.
- **Robot parts:** shapes from the LDraw library (ldraw.org), CC BY 4.0, converted to the files in `modelo/`. The robots are original designs.
- **Mats:** same lines, zones and measurements as the official 2026 mats. The official artwork and logos belong to WRO, so this public version cannot show them without permission, which I have already requested. That is the only reason the logos and decorative artwork were replaced with original drawings.
- **Challenges:** the missions, their scoring and the design of the game pieces belong to World Robot Olympiad.

Independent project, not affiliated with or endorsed by WRO, LEGO or Pybricks.
