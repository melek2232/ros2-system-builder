# Changelog

> The project is in active development. Versions below are development milestones, not stable releases.
> Versions 1.0 to 3.0 were developed before this repository was created, so they have no separate commits or tags.

## Unreleased
- Live version on GitHub Pages, CI workflow (generator, QoS regression, UI test, `dist/` up to date).
- Downloads use the standard browser download in every environment.
- README: tested platforms stated precisely (ROS 2 Jazzy on Ubuntu 24.04; other distros not tested yet).

## 3.1.0-dev — code review fixes
- **Fixed (critical):** QoS mismatches between Function nodes and drivers silently dropped data. The generated code now chooses compatible QoS automatically and reports each adjustment.
- **Fixed (security):** user-provided device names, hosts and interface names are validated and shell-quoted in every generated script.
- **Fixed:** Function nodes are thread-safe (one re-entrant lock); "one goal at a time" action servers no longer accept two simultaneous goals; action cancel reacts within 50 ms.
- **Fixed:** `ROS_DOMAIN_ID` changes in the builder now take effect on the Pi.
- Modbus reports device exceptions separately from communication loss; CAN periodic frames are sent once per frame; MQTT password from `MQTT_PASSWORD`; stricter validation (rosidl field names, Python keywords, reserved parameters, fields removed from a type, shared serial ports).

## 3.0.0-dev — general system builder
- Explicit **topics, services and actions** with types and QoS; **links** whose direction sets the role (publish / subscribe, call / serve, send goals / execute).
- **Function node**: user logic without code (formulas, memory, parameters, conditions, chaining).
- **Custom interfaces**: `.msg` / `.srv` / `.action` editor generating a real interface package.
- **Industrial drivers**: Modbus TCP/RTU, CAN (SocketCAN), serial devices, MQTT bridge, ADS1115 analog inputs, PWM, watchdog/diagnostics, rosbag recorder.
- Generated `smoke_test.sh`, `docs/architecture.md` (Mermaid), Docker files.

## 2.0.0-dev — editor upgrade
- Drag-to-connect, zoom/pan, undo/redo, topic rename, shortcuts.
- Sensor mounting → static TF, sensor-data QoS, auto-restart, `doctor.sh`, install log.

## 1.0.0-dev — first prototype
- Block-based ROS 2 workspace generator for Raspberry Pi 4 with `install_dependencies.sh`, `build.sh`, `run.sh`.
