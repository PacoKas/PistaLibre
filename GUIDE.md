# PistaLibre guide

Everything the page can do, from your first run to preparing for a competition.

[Open PistaLibre](https://pacokas.github.io/PistaLibre/) · [Back to the README](README.md)

**Start here**
- [What is the challenge?](#what-is-the-challenge)
- [Your first 5 minutes](#your-first-5-minutes)
- [The screen, part by part](#the-screen-part-by-part)
- [Age group and robot: what is the difference?](#age-group-and-robot-what-is-the-difference)

**Program**
- [Blocks and code](#blocks-and-code)
- [Examples and your own programs](#examples-and-your-own-programs)
- [Challenges](#challenges)
- [Help with commands](#help-with-commands)

**Run and understand**
- [Run a program](#run-a-program)
- [Set up the mat](#set-up-the-mat)
- [Find out why it missed](#find-out-why-it-missed)

**Go further**
- [Compete](#compete)
- [The Robot page](#the-robot-page)
- [Calibrate: make it behave like your robot](#calibrate-make-it-behave-like-your-robot)
- [Missions and points](#missions-and-points)
- [From beginner to expert](#from-beginner-to-expert)
- [Questions and problems](#questions-and-problems)

---

## What is the challenge?

The missions come from real challenges of World Robot Olympiad. In all of them, the robot has **2 minutes** to do as many missions as it can. Nobody drives it: it only follows the program the student wrote. Each piece left in its place gives points.

**Elementary, ages 8 to 12: get the stage ready for a concert**
- Take each music note to the square of its color.
- Put the instruments on the stage.
- Connect the cables next to the speakers.
- Place the microphone next to the amplifier.
- Do not move the speakers, the amplifier or the clef.

The notes change order in each round, so the program cannot just repeat the same path: the robot has to read their colors.

**Junior, ages 11 to 15: take care of an ancient site**
- Guide each visitor to the right area.
- Rebuild the red and yellow towers.
- Take the artefacts to their place in the museum.
- Clear the dirt off the old cobblestones.
- Do not move the barriers or the parrot.

The tops of the yellow towers must be lifted and set down on their base without tipping anything over.

**Senior, ages 14 to 19: build a mosaic**
- Place 12 tiles inside the frame, each on its color.
- Deliver 40 pieces of cement to the strip of their color.
- Take the three tools to their place.
- Do not move the barriers or drop their balls.

The mosaic changes in each round, there are more than 50 pieces, and there is hardly time for all of them.

You can read this on the page at any time: open **The WRO challenge**, below the mat. From there you can also open the other two mats. The points of each mission are in [Missions and points](#missions-and-points).

![The WRO challenge, explained next to the mat](docs/guide-wro.png)

> **Challenges** (above the program) is something else: a list of short exercises to learn step by step.

## Your first 5 minutes

1. Open the page and press **Watch a 255-point run**. The robot does the whole Elementary mat by itself.
2. In the program menu, choose **1. First steps** and press **Start**.
3. In the code, change `robot.straight(400)` to `robot.straight(250)` and press **Start** again. The robot now drives less. Your version was saved as a copy, so the example is still there.
4. Press **Blocks** to see the same program as blocks.
5. Open **Challenges** and start the first one: **Drive half a meter**.

## The screen, part by part

![The simulator with each part numbered](docs/guide-screen.png)

| | Part | What it does |
|---|---|---|
| **1** | Age group | Chooses the mat: Elementary, Junior or Senior |
| **2** | Practice / Compete | Practice freely, or run your program like in a tournament |
| **3** | Simulator, Robot, Calibrate, Guide | The sections of the page |
| **4** | Robot | Chooses the robot that runs on the mat |
| **5** | Español | Changes the whole page to Spanish, and back |
| **6** | Missions | The points of each mission. Each bar is a piece or a group of pieces: green is complete and orange is partial. Press a name to see where its pieces go |
| **7** | Points and time | What the robot has so far, out of 2 minutes |
| **8** | View | The whole mat, from above, or following the robot |
| **9** | Program / Challenges | Your program, or a list of short exercises |
| **10** | Program menu, New, More | Open, create and save programs |
| **11** | Blocks, Code, team.py | Two views of the same program, and a file of shared functions |
| **12** | Editor | Where you write. The highlighted line is the one the robot is running |
| **13** | Mat | Drag to turn it and scroll to zoom |
| **14** | Start | Runs the program. While it runs, it becomes **Stop** |
| **15** | Timeline | Drag it to go back to any moment of the run |
| **16** | Speed | From ¼× to 8×. It only changes how fast you watch, not the result |
| **17** | Set up the mat | Starting point, measuring, piece order and difficulty |
| **18** | Paths | Pink: where the robot really went. Blue: where the program thinks it went |
| **19** | The WRO challenge, Result, Test 5 times, Moves, Charts, Guide | The story of the mat, and everything to understand the run |
| **20** | Command help | Explains the command where your cursor is |

## Age group and robot: what is the difference?

They are two separate choices:

- **Age group** is the *mat*: its missions, pieces and scoring.
- **Robot** is the *machine* that runs on it.

When you change the age group, its robot is chosen for you, so most of the time you only need the first menu. You can then choose another robot if you want to try it on that mat.

| Age group | Ages | Best points possible | Its robot |
|---|---|---|---|
| **Elementary** | 8 to 12 | 255 | **PistaLibre Elementary**: a claw in front, a claw behind, a side sensor and a floor sensor |
| **Junior** | 11 to 15 | 230 | **PistaLibre Junior**: two claws on a lift and a color sensor |
| **Senior** | 14 to 19 | 233 | **PistaLibre Senior**: two arms on a lift and a color sensor |

Some missions, such as the yellow towers in Junior and the mosaic in Senior, need a robot with a lift.

## Blocks and code

![The blocks view, with the Drive group open](docs/guide-blocks.png)

**To switch,** press **Blocks** or **Code** above the editor. They are the same program: change one and the other follows.

**With blocks**
- Open a group on the left, such as Drive or Motors, and drag a block to the program.
- To delete a block, drag it to the trash can or select it and press Delete.
- **Enlarge** gives the blocks more room.
- Code that has no block of its own still appears in the blocks view, as a Python block.

**With code**
- It is Python with Pybricks commands, the same ones used on a SPIKE Prime hub.
- Put the cursor on a number and use the **Adjust number** buttons (−10, −1, +1, +10) to change it without typing.
- Possible mistakes are listed under the editor before you run the program.
- **Ctrl + Enter** starts the program.

**team.py** is for functions you want to use in several programs. Write them there and begin your program with `from team import *`.

## Examples and your own programs

**Examples** are in the program menu. Each one teaches one thing, and says at the top what you learn and what to try. If you change an example, a copy is saved for you.

**New** creates a program with the motors and sensors of the active robot already set up.

**More** has the rest:

<img src="docs/guide-more.png" alt="The More menu" width="330">

| Option | What it does |
|---|---|
| Watch a run | Plays the best example of that mat |
| My programs | Shows everything you have saved |
| Rename, Delete | Appear when one of your programs is open |
| Open file | Opens a `.py` file from your computer |
| Download | Saves the program as a `.py` file |
| Copy link | Creates a link with your program inside. Anyone who opens it can see it and run it |

Your programs are saved automatically in the browser you are using. They are not sent anywhere, so download a copy if you want to use them on another computer.

## Challenges

![The list of challenges](docs/guide-challenges.png)

Challenges are short exercises, in order of difficulty. Press **Start** and the page places the robot, opens a program with a few lines and tells you the goal. Change the program and run it: the page checks if you did it and how much you were off by.

| Step | Challenges |
|---|---|
| **Move** | Drive half a meter, turn around, drive a square |
| **Do missions** | Read a color, grab a piece and take it to its place. They are different on each mat |
| **Control the robot yourself** | Program a PID to drive straight, turn 90 degrees and follow a line |
| **Put it together** | Pass a number of points with one program |

![An open challenge](docs/guide-challenge.png)

## Help with commands

There are three ways to learn a command without leaving your program:

- **Put the cursor on it,** or select a block. A short explanation appears under the editor.
- **Press F1** or **Open guide** to see that command in the guide, with examples.
- **Open Guide** to search, choose a topic or press **See all commands**.

Each example in the guide has buttons to open it in the simulator or add it to your program. The guide also covers how to move your program to a real robot.

## Run a program

- **Start** runs the program and **Stop** ends it. **Pause** stops the playback so you can look closely.
- A run lasts 2 minutes at most, as in the competition.
- What your program writes with `print` appears in **Program messages**.
- Drag the **timeline** to see any moment again. The highlighted line follows it.
- In Practice, small conditions change from one run to the next, so the same program can end a little differently. That is on purpose.

## Set up the mat

![The options to set up the mat, numbered](docs/guide-mat.png)

| | Option | What it is for |
|---|---|---|
| **1** | Starting point | Begin at the official start, in front of a mission, or anywhere with **Choose on the mat**. Useful to practice one part without running everything |
| **2** | Measure | Select two points to get the distance, also as seen from the robot: how far forward and how far to the side |
| **3** | Names | Shows the name of each piece and where it goes |
| **4** | Note order | Opens the row marked **9**. In Junior and Senior it changes the colors of those mats |
| **5** | Mode | How difficult the conditions are |
| **6** | Attempt number | Each number has its own small variations. The same number always gives the same result |
| **7** | Repeat this attempt | Keeps the same conditions, so you can tell if your change really fixed the problem |
| **8** | Show path and marks | Shows or hides the lines on the mat |
| **9** | Order of the pieces | Choose each color, or press **Shuffle** |

**The three modes**

| Mode | Conditions |
|---|---|
| **Ideal** | No errors or variations. Good to check your logic |
| **Realistic** | Play in the gears, slipping, sensor noise and small differences at the start. The one to practice with |
| **Hard** | More variation, less grip, less battery and a more uneven mat. If it works here, it is a strong program |

## Find out why it missed

### Result

![The result of a run that missed](docs/2-why-it-failed.png)

For each piece that missed, you get the points lost, how far it was from its place, the **cause** and a **suggestion**.

- **See the moment** takes the mat to the second when it happened.
- **Go to line** shows the line of your program to change.
- On the mat, green marks where the piece should be and red, where it ended.
- **Points breakdown** has every mission, and **Other events** lists things such as crashes and slipping.

### Test 5 times

![Five attempts of the same program](docs/guide-five.png)

One good run may be luck. This runs your program five times with different conditions and tells you how often it works and what fails. Check **Change the note order on every attempt** to make it harder. **Watch** opens any of the five.

### Moves

![The table of moves](docs/guide-moves.png)

Each move of the robot, with what the program asked for, what really happened and the difference. Large differences are in red. It is the fastest way to find *where* a run started to go wrong.

### Charts

![The charts](docs/guide-charts.png)

| Chart | What to look for |
|---|---|
| Robot direction | Adjusting a PID: does it go past, oscillate or stop short? |
| Position error | When the robot stopped being where the program thinks it is |
| Direction error | The same, for its angle. 0 is ideal |
| Left wheel, Right wheel | Whether the motor reached the speed you asked for |
| Slip | A step means that the wheels slipped at that moment |
| Battery | It drops when the motors work hard |

Press on the chart to move the run to that second.

## Compete

![Compete mode](docs/6-compete.png)

Compete runs your program like in a tournament:

1. Choose a program, 3, 5 or 10 **rounds**, and Realistic or Hard.
2. Press **Start competition**. The pieces are drawn at random for each round, and your program is locked.
3. Start each round, or press **Run the remaining rounds without watching** to go faster.
4. At the end you get a report.

![The report of a competition](docs/guide-report.png)

The report shows your best round, the average, **what to improve first**, and each mission and round. **See what happened** opens a round so you can study it. You can also print the report or save it as a PDF, and download the data.

**To know if a change made your program better,** compete, change the program, and compete again with **Repeat the same rounds**. The draw and the conditions are the same, so the report compares both versions fairly.

## The Robot page

![The Robot page, numbered](docs/guide-robot.png)

Here you can study the robot by itself, without a program.

| | Part | What it does |
|---|---|---|
| **1** | Robot | The robot you are looking at |
| **2** | 3D model | Drag to turn it and scroll to zoom. Each letter is a port |
| **3** | Views | Top, below, front and side |
| **4** | My robots and ports | Add your own robot, name it and choose what is on each port |
| **5** | Physical check | Warns you if a claw covers a sensor or if the floor sensor is too high or too low |
| **6** | Both wheels | Drives with both motors |
| **7** | Ports | Move each motor, or put a color in front of each sensor, and see the values it reads. Below is the code that does the same |
| **8** | Stop everything | Stops all the motors |

**Try it in the simulator** opens that code as a program.

A robot you add starts as a copy of the active one, with the same 3D model. You can change its name, ports and measurements, but not its shape.

## Calibrate: make it behave like your robot

![The Calibrate page](docs/guide-calibrate.png)

The robots start with typical values. If you have a real robot, this page makes the simulator behave more like it.

1. In **Robot**, choose the robot, or add yours on the Robot page.
2. If you already know a measurement, such as the weight, type it.
3. For the rest, do the tests. Each one includes the program to run on your robot:

   | Test | What you do | What you get |
   |---|---|---|
   | **1. One meter straight** | Run it 5 times and measure how far it went | Real wheel diameter and how much it changes between runs |
   | **2. Ten turns by the wheels** | See how much it went over or under | Distance between the wheels |
   | **3. Ten turns of the gyro** | Turn the robot by hand | How much the gyro is off in each turn |
   | **4. Grip** | Tilt a board until the robot slides | Grip of the wheels |
   | **5. Difference between motors** | Run both motors in the air | How much faster one is than the other |

4. Press **Use this result** in each test. Do them in order: test 2 depends on the wheel from test 1.
5. Copy the lines from **Copy this into your program**. This way, 100 mm mean the same in the simulator and on your robot.

**Save to file** keeps the measurements, and **Open file** loads them on another computer. The last section explains the PID that Pybricks includes and which number to change first.

## Missions and points

Every run lasts 2 minutes, and the missions can be done in any order. The score does not start at 0 because the bonus for pieces that must not move counts from the beginning.

**Elementary, 255 points**

| Mission | Points |
|---|---|
| Notes on the square of their color | 20 each, 10 on the edge |
| Cables next to a speaker | 15 each |
| Microphone next to the amplifier | 20 |
| Instruments on the stage | 15 each |
| Do not move the clef, the speakers or the amplifier | 10 each |

**Junior, 230 points**

| Mission | Points |
|---|---|
| Visitors in their area | 10 each, 5 on the edge or fallen |
| Red towers on a red square | 15 each, 10 on the edge, 0 if they fall |
| Yellow tops on their base | 25 each, 15 if the base ended on the edge |
| Artefacts on their color in the museum | 15 each, 5 on the edge or fallen |
| Dirt off the cobblestones | 2 each |
| Do not move the barriers or the parrot | 10 each |

**Senior, 233 points**

| Mission | Points |
|---|---|
| Tools in their place | 15 each, 5 if they only touch it |
| Mosaic tiles, flat and on their color | 10 each, 5 if the color is wrong or it is not flat |
| Cement on the strip of its color | 1 each |
| Do not move the barriers or drop their balls | 7 each |

The missions and their scoring belong to World Robot Olympiad.

## From beginner to expert

1. **Get to know it.** Run the examples and change one number at a time.
2. **Do the challenges in order,** at least up to taking a piece to its place.
3. **Solve one mission** with your own program. Use **Measure** to get the distances and **Starting point** to begin near it.
4. **Make it reliable.** Use **Test 5 times**. If it only works sometimes, look at **Moves** to find the first large difference. Squaring the robot against a wall removes accumulated errors.
5. **Join missions** from the official start, and move what you repeat to `team.py`.
6. **Fix one thing at a time.** Check **Repeat this attempt**, change one thing and compare.
7. **Try Hard mode** and change the order of the pieces.
8. **Compete** with 5 or 10 rounds, improve what the report says first, and repeat the same rounds.
9. **Learn to control the robot yourself** with the PID challenges and the charts.
10. **Take it to your robot.** Do the calibration, copy its lines into your program and send it to the hub with Pybricks. Expect to adjust some distances on the real mat.

## Questions and problems

**Do I need a robot?** No. Everything runs in the browser.

**Do I need an account?** No.

**Does it work without internet?** Yes, after the first visit, in the same browser.

**Does it work on a phone?** Yes, although writing programs is easier on a computer.

**Why did the same program give another result?** In Realistic and Hard, each attempt has small variations. Check **Repeat this attempt** to get the same one.

**The robot reads the wrong color.** Look at **Physical check** on the Robot page. A claw may be in front of the sensor.

**The robot always misses by the same distance.** The number in your program needs adjusting: **Result** tells you how much. If it happens with your real robot, calibrate it.

**It says that the program has not moved on for a while.** A loop is probably repeating without doing anything. Add `wait(10)` inside the `while`.

**Are my programs saved?** Yes, in that browser. If you delete the browser's data, they are deleted too, so download the important ones.
