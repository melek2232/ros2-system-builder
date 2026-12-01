# ROS 2 System Builder

![status](https://img.shields.io/badge/status-in%20development-orange)
![version](https://img.shields.io/badge/version-3.1.0--dev-blue)
![ROS 2](https://img.shields.io/badge/ROS%202-Jazzy%20(tested)-22314E)
![platform](https://img.shields.io/badge/target-Raspberry%20Pi%20(hardware%20tests%20pending)-C51A4A)
[![CI](https://github.com/melek2232/ros2-system-builder/actions/workflows/ci.yml/badge.svg)](https://github.com/melek2232/ros2-system-builder/actions/workflows/ci.yml)
![license](https://img.shields.io/badge/license-MIT-green)

> [!WARNING]
> **This project is in active development.** Features, the project file format and the generated code may still change.
> The generated workspaces were compiled and run on real **ROS 2 Jazzy**, but **not yet validated on Raspberry Pi hardware**
> (GPIO, I2C, CAN bus, motors). Use it for prototyping and learning, test on a bench before any real machine,
> and never rely on it for safety functions.

A **no-code graphical tool** to design a complete ROS 2 system — your own logic, hardware drivers, PLCs and networks — and download a
**ready-to-build workspace for a Raspberry Pi**, with the scripts that install every dependency, build, test and run it.

**Try it in the browser:** [melek2232.github.io/ros2-system-builder](https://melek2232.github.io/ros2-system-builder/) (nothing to install; the page works offline once loaded).

![PLC station example](docs/screenshots/plc_station.png)

## Why

Setting up ROS 2 on a Raspberry Pi for a real application means writing packages, launch files, parameter files, drivers,
install scripts, udev rules and systemd services before the first message is exchanged. This builder generates all of that from a
diagram, so the time goes into the application instead of the boilerplate.

## Features

**Design**
- **Channels**: topics, services and actions with standard or custom types and QoS (reliability, durability, depth).
- **Links**: drag between a node and a channel; the direction sets the role — publish / subscribe, call / serve, send goals / execute.
- **Function node** — user logic without programming: formulas (`'RUNNING' if s.running else 'STOPPED'`), memory variables,
  runtime-tunable parameters, conditions, chaining ("when this arrives, call that service").
- **Custom interfaces**: define `.msg`, `.srv` and `.action` types; a real `ament_cmake` interface package is generated.
- Validation while you draw: type mismatches, GPIO conflicts, shared serial ports, invalid names, missing servers, risky wiring.
- Wiring view of the 40-pin header, file preview, examples, undo/redo, zoom/pan, project save/open (`.nocode.json`).

**Drivers**

| Category | Blocks |
|---|---|
| Industrial | Modbus TCP / RTU (dependency-free master), CAN bus (SocketCAN, MCP2515 HAT), serial text devices, MQTT bridge, ADS1115 analog inputs (4-20 mA / 0-10 V) |
| Sensors | HC-SR04, MPU-6050, USB camera, CPU temperature, RPLIDAR, YDLIDAR, buttons / digital inputs |
| Actuators | LED / relay, PWM, servo, differential drive (L298N on GPIO), wheels through an Arduino (sketch generated) |
| Monitoring | Watchdog publishing standard `/diagnostics`, rosbag recorder |
| Control & logic | Keyboard teleop, rosbridge (web / Foxglove), IF rule, safety stop, obstacle avoider |

**Generated workspace**

```
my_system_ws/
├── install_dependencies.sh   ROS 2 + every library + permissions (GPIO, I2C, serial, CAN), logged to install.log
├── build.sh                  syntax check + colcon build
├── smoke_test.sh             starts everything in simulation and checks every node
├── doctor.sh                 checks power, ROS 2, permissions, PLC / broker reachability, devices
├── run.sh                    ros2 launch   (--sim = no hardware needed)
├── enable_autostart.sh       systemd service (start at boot)
├── docker/                   optional container deployment
├── docs/architecture.md      Mermaid diagram + table of every channel, type and QoS
└── src/
    ├── <pkg>/                one Python node per block, launch file, params.yaml
    └── <pkg>_interfaces/     your custom messages / services / actions
```

## Quick start

1. Open the [live version](https://melek2232.github.io/ros2-system-builder/), or [`dist/index.html`](dist/index.html) locally (a single self-contained file that works offline).
2. Pick an example or start empty, add nodes and channels, link them, and click **Download for Pi**.
3. On the Raspberry Pi (64-bit Ubuntu Server 24.04 with ROS 2 Jazzy is the tested combination; the install script also
   supports 22.04 / Humble, 24.04 / Kilted and 26.04 / Lyrical, which are not tested yet):

```bash
unzip my_system_ws.zip && cd my_system_ws
chmod +x *.sh && ./install_dependencies.sh && sudo reboot
./build.sh && ./smoke_test.sh && ./doctor.sh
./run.sh
```

## What has been tested

| Area | Status |
|---|---|
| Generated workspaces compile with `colcon` + `rosidl` (ROS 2 Jazzy) | ✅ all examples |
| Pub/sub, services, actions (feedback, cancel < 50 ms, one-goal-at-a-time), runtime parameters | ✅ real ROS 2 |
| Modbus TCP read (16/32-bit, scaling) and coil write | ✅ against a pymodbus server |
| MQTT both directions, JSON payloads | ✅ against Mosquitto |
| Serial device read / parse / write | ✅ virtual serial port |
| CAN encoding / decoding | ⚠️ unit-tested only (no CAN bus in the test machine) |
| GPIO, I2C, motors, sensors on a real Raspberry Pi | ⏳ **not yet tested on hardware** |
| Generated code: flake8 / shellcheck | ✅ clean |

## Known limitations

- Not yet validated on Raspberry Pi hardware (see above).
- QoS is reconciled automatically only between nodes of the same project; endpoints on other machines must use matching QoS.
- Function nodes use formulas, not full Python. Custom code can live in a separate package in the same workspace.
- No lifecycle (managed) nodes, no Nav2 / SLAM blocks yet.

## Roadmap

- [ ] Hardware validation on Raspberry Pi 4 / 5 (GPIO, I2C, CAN, Modbus RTU)
- [ ] **Code node**: write a link's behaviour in Python inside the builder
- [ ] OPC UA client, Nav2 and SLAM blocks, lifecycle nodes
- [ ] Multi-machine projects (Pi + PC) with QoS checks across machines
- [ ] CI that builds the generated workspaces in a ROS 2 container (CI currently runs the generator, QoS regression and UI tests)

## Development

The builder is plain HTML / CSS / JavaScript with no framework and no build dependencies.

| Path | Content |
|---|---|
| `src/core.js` | generator: blocks, interface catalogue, validation, code and script generation, ZIP writer (also runs in Node) |
| `src/ui.js` | editor: canvas, linking, inspector, interfaces, files, wiring |
| `src/style.css`, `src/shell.html` | styles and page skeleton |
| `build.py` | inlines everything into `dist/index.html` |
| `tests/` | example generator, QoS regression, Playwright UI test, v2 project fixture |
| `examples/` | example projects (`.nocode.json`, open them with **Open**) |

```bash
python3 build.py                     # rebuild dist/index.html
node tests/generate_examples.js      # generate every example into tests/out/
cd tests/out/plc_station_ws && ./build.sh && ./smoke_test.sh   # with ROS 2 sourced
```

## Author

**Melek Chourabi** — electrical engineering student, ENIT (Tunis) ·
[LinkedIn](https://www.linkedin.com/in/chourabi-melek-62291a182)

Built with the help of Claude (Anthropic).

## License

[MIT](LICENSE)
