# PistaLibre

**A free robotics simulator that runs in the browser and explains why your robot missed.**

Teams that prepare for WRO RoboMission often share one robot and one mat, or have none yet. With PistaLibre every student can program a virtual SPIKE Prime robot, run it on a full-size practice mat and see where each point was lost, from any computer.

The page is in English, with Spanish one button away. Nothing to install and no account.

## What you can do

- **Program with blocks or with code.** Scratch-style blocks and Pybricks code are two views of the same program: change one and the other follows.
- **Practice on three mats:** Elementary, Junior and Senior, each with its own missions, robot, examples, challenges and automatic score.
- **Find out why it failed.** The result shows each missed point, what happened to the piece, what to try, the moment on the mat and the line of the program.
- **Test 5 times** with different conditions, to see if a program is reliable or was just lucky.
- **Catch physical problems, not only code ones:** a claw in front of a color sensor, slipping wheels, stalled motors, a crash with the wall, a floor sensor that is too high.
- **Compete:** official start, random draws, several rounds and a program that stays locked until the end.
- **Learn:** short challenges, few examples with one topic each, and a Pybricks guide next to the code.
- **Calibrate:** measure a real robot and copy its values into the simulator.

## Try it on your computer

You need Python 3 and a recent browser.

```
python servidor.py
```

Then open http://localhost:8123. On Windows you can double-click `abrir.bat`. The first visit downloads the libraries; after that it also works offline.

## How it works

Everything runs in the browser, with no server behind it.

1. Blocks become Pybricks code (`bloques.js`, `tabla.js`), and code becomes blocks (`py/a_bloques.py`).
2. Pyodide runs that code in a worker against our own version of the Pybricks API (`py/pybricks_sim.py`).
3. Rapier 3D moves the robot, its claws and the pieces (`sim.js`). Motors follow the motor model and control published by Pybricks: 5 ms steps, trapezoidal movements and PID (`motor.js`). Wheels slip past their grip, gears have play, the battery drains and sensors have noise.
4. `score.js` and `pistas/*.js` score the mat. `porque.js` and `diag.js` turn the run into an explanation.
5. three.js draws it (`view.js`).

The same program with the same draw and attempt number always gives the same result, so a failure can be studied and fixed.

## Results

Measured in the simulator, in *Realistic* mode:

| Mat | Best points possible | Full-program average |
|---|---|---|
| Elementary | 255 | about 251 |
| Junior | 230 | about 204 |
| Senior | 233 | about 115 |

The Senior example places mosaic tiles without checking their colors, so it does not try to do the whole challenge.

## Limits

- **It has not been compared with a real robot yet.** Weight, grip, friction and sensor values are typical numbers or estimates. The aim is that a program fails for the same reasons as on a real mat.
- The programs have not been run on a real hub, and nobody has built the three robots.
- It works on phones, but writing programs is easier on a computer.

## Tools and credits

- **Libraries:** Pyodide, Rapier 3D, three.js, Blockly and CodeMirror, and the Lexend typeface. They load from jsDelivr.
- **AI tools:** built with Claude Code (Anthropic), which wrote code, texts and drawings under the author's direction and testing.
- **Robot parts:** shapes from the LDraw library (ldraw.org), CC BY 4.0, converted to the files in `modelo/`. The robots are our own designs.
- **Mats:** our own drawings (`arte/mats.js`), with the lines, zones and measurements the 2026 challenges need. They do not use the official artwork or logos.
- **Challenges:** the missions, their scoring and the design of the game pieces belong to World Robot Olympiad. The pieces were modeled from its public building instructions.

Independent project, not affiliated with or endorsed by WRO, LEGO or Pybricks.

Comments and file names in the code are in Spanish. `test.html` and `test-bloques.html` hold the tests.
