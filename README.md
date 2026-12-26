# PistaLibre

**A realistic robotics simulator that runs in the browser and explains why your robot missed.**

### ▶ [Open PistaLibre](https://pacokas.github.io/PistaLibre/)

Nothing to install and no account: open the link and press **Watch a 255-point run**. The page is in English, with Spanish one button away.

### 📖 [Read the complete guide](GUIDE.md)

Every part of the page explained with numbered pictures, from your first run to preparing for a competition.

**Elementary, ages 8 to 12: get the stage ready for a concert**

![The robot completes the Elementary challenge with 255 of 255 points](docs/run-elementary.gif)

| Junior, ages 11 to 15: take care of an ancient site | Senior, ages 14 to 19: build a mosaic |
|---|---|
| ![The robot scores 223 of 230 points in the Junior challenge](docs/run-junior.gif) | ![The robot scores 124 of 233 points in the Senior challenge](docs/run-senior.gif) |

<sub>Three real runs of the example programs in the simulator, about 7 times faster. Each one lasts just under 2 minutes, and nobody drives the robot.</sub>

**Why 124 of 233 in Senior?** By WRO rules, a run lasts only 2 minutes, and the Senior mat has more than 50 pieces. This example ends at 1:57. It puts the three tools in their place, places 6 of the 12 mosaic tiles and delivers three of the four cement colors. It does not read the mosaic colors, so each tile earns only part of its points.

The hardware also sets a limit. A SPIKE Prime hub has six ports, and this robot already uses all of them: two wheels, two arms, a lift and a sensor. WRO lets teams [choose any controller](https://www.wro-association.org/competition/open-category/), and from what I see as a coach, the top teams tend to use other hardware. I chose SPIKE Prime because I think it is the best option for teaching. Finding a faster route is the challenge left for students.

## Why it matters

I coach children who compete in [World Robot Olympiad](https://wro-association.org/) (WRO), a robotics competition for students in more than 95 countries. In its RoboMission category, teams build and program a robot that solves missions on a mat by itself. Students take part from age 8 to 19.

I also teach STEAM courses for children, sometimes in schools without resources. PistaLibre comes from problems I see in both places.

**When we prepare for a competition,** the mat sometimes does not arrive on time, or we run out of time to keep working. While one student uses the robot, the others wait. With PistaLibre, each student can work on their own program from home, without a mat and without a robot.

**In my STEAM courses,** we sometimes used VEXcode because it was the closest thing we had to a WRO simulator. Now my students can practice with a SPIKE Prime robot, Pybricks commands and WRO missions, so what they learn is what they will use in the competition.

**In schools without resources,** a robotics class usually depends on having kits. With PistaLibre, a school can start with the computers it already has. It is free, needs no account and works offline after the first visit.

What this changes:

- **One tool from age 8 to 19.** An 8-year-old can move a robot with blocks, and a 19-year-old can write Python for a Senior challenge. Students do not have to change tools as they grow:

  | Age group | Ages | What they can do in PistaLibre |
  |---|---|---|
  | **Elementary** | 8 to 12 | Take their first steps with blocks and complete their first missions |
  | **Junior** | 11 to 15 | Move from blocks to Python and combine several missions |
  | **Senior** | 14 to 19 | Plan a full strategy for the hardest mat |

- **More practice for each student.** Everyone has a robot and a mat, not only the student whose turn it is.
- **More students can begin.** Not having a kit is no longer a reason to stay out of robotics.
- **Mistakes become lessons.** Nothing breaks, and each miss comes with a reason and something to try.
- **More time to teach.** A coach can see what went wrong in a run instead of guessing.
- **Two languages.** Everything is in English and Spanish.

## The challenge, for people who do not know WRO

The missions come from real challenges of World Robot Olympiad. In all of them, the robot has **2 minutes** to do as many missions as it can. Nobody drives it: it only follows the program the student wrote. Each piece left in its place gives points.

Each age group has its own mat and its own story:

| | Elementary, 8 to 12 | Junior, 11 to 15 | Senior, 14 to 19 |
|---|---|---|---|
| | ![Elementary mat](docs/1-elementary.png) | ![Junior mat](docs/3-junior.png) | ![Senior mat](docs/5-senior.png) |
| **The story** | Get the stage ready for a concert | Take care of an ancient site and its museum | Build a mosaic at a construction site |
| **The robot must** | Take each music note to its color, put the instruments on stage, connect the cables and place the microphone | Guide the visitors, rebuild the towers, take the artefacts to the museum and clear the dirt | Place 12 tiles on their color, deliver 40 pieces of cement and put the tools in their place |
| **What makes it hard** | Four of the six notes change places in each round, so the robot has to read their colors | The tops of the yellow towers must be lifted onto their base without tipping anything over | The mosaic changes in each round, and there is hardly time for all the pieces |

The page explains this too: on the first visit, and always in **The WRO challenge**, below the mat.

## Use it in one minute

![The simulator with each part numbered](docs/guide-screen.png)

1. **Choose the mat** in **Age group** (1): Elementary, Junior or Senior. The right **Robot** (4) is chosen for you.
2. **Open an example** in the program menu (10) and press **Start** (14).
3. **Change a number** in the code, or switch between **Blocks** and **Code** (11), and run it again.
4. **Open Result** (19) to see why a point was lost and how to fix it.
5. **Try a challenge** (9), or press **Compete** (2) to run your program like in a tournament.

| I want to… | Go to |
|---|---|
| Know what each button does | [The screen, part by part](GUIDE.md#the-screen-part-by-part) |
| Switch between blocks and Python | [Blocks and code](GUIDE.md#blocks-and-code) |
| Practice with short exercises | [Challenges](GUIDE.md#challenges) |
| Change the starting point, the pieces or the difficulty | [Set up the mat](GUIDE.md#set-up-the-mat) |
| Understand why it missed | [Find out why it missed](GUIDE.md#find-out-why-it-missed) |
| Practice for a tournament | [Compete](GUIDE.md#compete) |
| Make the simulator behave like my robot | [Calibrate](GUIDE.md#calibrate-make-it-behave-like-your-robot) |
| Know how many points each mission gives | [Missions and points](GUIDE.md#missions-and-points) |

## Realism comes first

A simulator where everything goes perfectly teaches very little. In PistaLibre, a program can fail for the same reasons as on a real mat:

- **Motors with limits.** They follow the motor model and PID control published by Pybricks. They take time to speed up, lose strength as the battery drains and can stall.
- **Wheels that slip** when the robot accelerates too much, and gears with play.
- **Pieces with weight.** They can be pushed, dragged, dropped or tipped over.
- **Sensors with noise.** They read the color that is really in front of them, even if it is the robot's own claw.
- **Starts that are never identical.** A small change in position is enough to reveal a program that only worked by luck.
- **Full-size mats,** in millimeters, with the same lines, zones and measurements as the official ones.
- **The same Pybricks commands** students use on a SPIKE Prime hub.

### How do we know it is realistic?

The behavior is not a fixed rule such as "slip 5% above a certain speed". It is calculated every 5 ms from the forces on the robot, using these sources:

| What | Where it comes from |
|---|---|
| **Motors and control** | The [open-source code of Pybricks](https://github.com/pybricks/pybricks-micropython/tree/master/lib/pbio), the software that runs on the real hub: its model of the large motor, acceleration ramps, PID rules and gains. The medium motor is adapted from that model. |
| **Differences between motors** | LEGO lists up to ±15% in the speed of the [large motor](https://assets.education.lego.com/v3/assets/blt293eea581807678a/bltb9abb42596a7f1b3/5f8801b5f4c5ce0e93db1587/le_spike-prime_tech-fact-sheet_45602_1hy19.pdf?locale=en-us). By default, the left motor is 4% faster and the right one 3% slower than the model. |
| **Play in the gears** | LEGO lists up to ±3° for sensor error and gear play together. The simulator starts with 2.5° of play. |
| **Color sensor height** | LEGO gives 16 mm as the best [reading distance](https://assets.education.lego.com/v3/assets/blt293eea581807678a/blt62a78c227edef070/5f8801b9a302dc0d859a732b/techspecs_techniccolorsensor.pdf?locale=en-us). The simulator starts there, and the reading gets worse when the sensor is too high or too low. |
| **Wheel slip** | Friction physics: a wheel can only push as hard as its grip multiplied by the weight on it. If the motor asks for more, it slips. |
| **Collisions and falls** | Rapier 3D, a physics engine, calculates them with gravity and the shape of each piece. |
| **Pieces and mats** | The pieces follow WRO's public building instructions, brick by brick. The mats use the official measurements. |

Some values depend on each robot and mat, such as weight, grip, friction, battery and sensor noise. They start with typical estimates, and most of them can be replaced with your own robot's measurements on the calibration page.

## Everything it includes

**Program**
- About 100 Scratch-style blocks, and Pybricks code. They are two views of the same program: change one and the other follows.
- Examples with one topic each, short challenges with help, and a Pybricks guide next to the code.
- Save, rename, download and share programs with a link.

![A program made with blocks](docs/4-blocks.png)

**Practice**
- Three mats, one for each RoboMission age group: Elementary (8 to 12), Junior (11 to 15) and Senior (14 to 19). Each has its missions, robot and automatic score.
- Views of the whole mat, from above or following the robot, with the real path and the path the program calculated.
- Go back to any moment of the run, measure distances on the mat and change the order of the pieces.

**Understand**
- Each piece the robot tried and missed shows what happened, the likely cause, what to try, the moment on the mat and the line of the program.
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

The same program, with the same robot, mode, starting point, draw and attempt number, gives the same result, so a failure can be studied and fixed. The only exception is a program that uses random numbers.

### Results of the examples

Measured in the simulator, in *Realistic* mode:

| Mat | Best points possible | Full-program average |
|---|---|---|
| Elementary | 255 | about 251 |
| Junior | 230 | about 204 |
| Senior | 233 | about 115 |

The Senior example does not try the whole challenge, for the reasons explained below the first images. There is room for students to improve it.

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
| `docs/` | Images for this page and the guide |

File names and comments in the code are in Spanish.

## Run it on your own computer (optional)

This is only for people who want to change the code. With Python 3 installed, run `python servidor.py` and open http://localhost:8123. On Windows, double-click `abrir.bat`.

## Good to know

- It works on phones, but writing programs is easier on a computer.
- The first visit downloads about 12 MB. After that it works offline: wait until the page says **Available offline in this browser**, at the bottom of the **Result** panel.
- It needs an up-to-date browser with 3D graphics (WebGL).
- Teachers: the guide has a [plan for a first class](GUIDE.md#for-teachers).

## Tools and credits

- **Libraries:** Pyodide, Rapier 3D, three.js, Blockly, CodeMirror and the Hanken Grotesk and JetBrains Mono typefaces.
- **AI tools:** I used Claude Code (Anthropic) to help write the code, texts and drawings. I decided what to build, tested it and guided the changes.
- **Robot parts:** shapes from the LDraw library (ldraw.org), CC BY 4.0, converted to the files in `modelo/`. The robots are original designs.
- **Mats:** same lines, zones and measurements as the official 2026 mats. The official artwork and logos belong to WRO, so this public version cannot show them without permission, which I have already requested. That is the only reason the logos and decorative artwork were replaced with original drawings.
- **Challenges:** the missions, their scoring and the design of the game pieces belong to World Robot Olympiad.

Independent project, not affiliated with or endorsed by WRO, LEGO or Pybricks.
