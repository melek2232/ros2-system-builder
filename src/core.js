/* ROS 2 No-Code Builder — generator core (no DOM). */
(function (root) {
'use strict';

/* ---------- helpers ---------- */
const PIN_HEADER = {0:27,1:28,2:3,3:5,4:7,5:29,6:31,7:26,8:24,9:21,10:19,11:23,12:32,13:33,14:8,15:10,16:36,17:11,18:12,19:35,20:38,21:40,22:15,23:16,24:18,25:22,26:37,27:13};
const PIN_NOTES = {2:'I2C SDA',3:'I2C SCL',14:'UART TX',15:'UART RX',7:'SPI CE1',8:'SPI CE0',9:'SPI MISO',10:'SPI MOSI',11:'SPI SCLK',12:'PWM0',13:'PWM1',18:'PWM0',19:'PWM1'};
const pinLabel = (b) => (b === -1 || b === 'none' || b === '' || b == null) ? 'not connected' : `GPIO${b} (pin ${PIN_HEADER[b]})`;

function toNum(v, d) { const n = parseFloat(v); return Number.isFinite(n) ? n : d; }
function toInt(v, d) { const n = parseInt(v, 10); return Number.isFinite(n) ? n : d; }
function pyFloat(v) { let n = Number(v); if (!Number.isFinite(n)) n = 0; let s = String(n); if (!/[.eE]/.test(s)) s += '.0'; return s; }
function pyStr(s) { return JSON.stringify(String(s)); }
/* POSIX single-quote for anything user-provided that lands in a shell script */
function shq(s) { return "'" + String(s ?? '').replace(/'/g, "'\\''") + "'"; }
function lit(v, t) {
  if (t === 'float') return pyFloat(v);
  if (t === 'int') return String(toInt(v, 0));
  if (t === 'bool') return v ? 'True' : 'False';
  return pyStr(v);
}
function yamlLit(v, t) {
  if (t === 'float') return pyFloat(v);
  if (t === 'int') return String(toInt(v, 0));
  if (t === 'bool') return v ? 'true' : 'false';
  return JSON.stringify(String(v));
}
function asBool(v) { return v === true || v === 'true' || v === 1 || v === '1'; }
function normTopic(t) { t = String(t || '').trim(); if (!t) return ''; return t.startsWith('/') ? t : '/' + t; }

/* ---------- message types ---------- */
const MSG = {
  String:          { pkg: 'std_msgs',      label: 'std_msgs/String' },
  Int32:           { pkg: 'std_msgs',      label: 'std_msgs/Int32' },
  Float32:         { pkg: 'std_msgs',      label: 'std_msgs/Float32' },
  Bool:            { pkg: 'std_msgs',      label: 'std_msgs/Bool' },
  Twist:           { pkg: 'geometry_msgs', label: 'geometry_msgs/Twist' },
  Range:           { pkg: 'sensor_msgs',   label: 'sensor_msgs/Range' },
  LaserScan:       { pkg: 'sensor_msgs',   label: 'sensor_msgs/LaserScan' },
  Imu:             { pkg: 'sensor_msgs',   label: 'sensor_msgs/Imu' },
  Image:           { pkg: 'sensor_msgs',   label: 'sensor_msgs/Image' },
  CompressedImage: { pkg: 'sensor_msgs',   label: 'sensor_msgs/CompressedImage' },
  Temperature:     { pkg: 'sensor_msgs',   label: 'sensor_msgs/Temperature' },
};
const imp = (t) => `from ${MSG[t].pkg}.msg import ${t}`;
const SENSOR_TYPES = new Set(['Range', 'LaserScan', 'Imu', 'Image', 'CompressedImage', 'Temperature']);
/* Best-effort subscribers receive from both reliable and best-effort publishers (lidar drivers often use best-effort). */
const qos = (t) => SENSOR_TYPES.has(t) ? 'qos_profile_sensor_data' : '10';
const GEN_VERSION = '3.1';

/* ---------- ROS interface catalog (v3) ---------- */
/* Field lists let the no-code editor offer the right fields in assignments. */
const FL = (s) => s.split(/\s*,\s*/).filter(Boolean).map(x => { const i = x.indexOf(' '); return { t: x.slice(0, i), n: x.slice(i + 1) }; });
const HDR = 'time header.stamp, string header.frame_id';
const CATALOG = {
  msg: {
    'std_msgs/msg/Bool': FL('bool data'),
    'std_msgs/msg/Int32': FL('int32 data'),
    'std_msgs/msg/Int64': FL('int64 data'),
    'std_msgs/msg/UInt8': FL('uint8 data'),
    'std_msgs/msg/UInt16': FL('uint16 data'),
    'std_msgs/msg/Float32': FL('float32 data'),
    'std_msgs/msg/Float64': FL('float64 data'),
    'std_msgs/msg/String': FL('string data'),
    'std_msgs/msg/Empty': [],
    'std_msgs/msg/Float64MultiArray': FL('float64[] data'),
    'std_msgs/msg/Int32MultiArray': FL('int32[] data'),
    'std_msgs/msg/ColorRGBA': FL('float32 r, float32 g, float32 b, float32 a'),
    'geometry_msgs/msg/Twist': FL('float64 linear.x, float64 linear.y, float64 linear.z, float64 angular.x, float64 angular.y, float64 angular.z'),
    'geometry_msgs/msg/TwistStamped': FL(`${HDR}, float64 twist.linear.x, float64 twist.linear.y, float64 twist.linear.z, float64 twist.angular.x, float64 twist.angular.y, float64 twist.angular.z`),
    'geometry_msgs/msg/Point': FL('float64 x, float64 y, float64 z'),
    'geometry_msgs/msg/Vector3': FL('float64 x, float64 y, float64 z'),
    'geometry_msgs/msg/Pose': FL('float64 position.x, float64 position.y, float64 position.z, float64 orientation.x, float64 orientation.y, float64 orientation.z, float64 orientation.w'),
    'geometry_msgs/msg/PoseStamped': FL(`${HDR}, float64 pose.position.x, float64 pose.position.y, float64 pose.position.z, float64 pose.orientation.x, float64 pose.orientation.y, float64 pose.orientation.z, float64 pose.orientation.w`),
    'geometry_msgs/msg/Wrench': FL('float64 force.x, float64 force.y, float64 force.z, float64 torque.x, float64 torque.y, float64 torque.z'),
    'sensor_msgs/msg/Range': FL(`${HDR}, uint8 radiation_type, float32 field_of_view, float32 min_range, float32 max_range, float32 range`),
    'sensor_msgs/msg/Temperature': FL(`${HDR}, float64 temperature, float64 variance`),
    'sensor_msgs/msg/FluidPressure': FL(`${HDR}, float64 fluid_pressure, float64 variance`),
    'sensor_msgs/msg/RelativeHumidity': FL(`${HDR}, float64 relative_humidity, float64 variance`),
    'sensor_msgs/msg/BatteryState': FL(`${HDR}, float32 voltage, float32 current, float32 charge, float32 capacity, float32 percentage, bool present`),
    'sensor_msgs/msg/JointState': FL(`${HDR}, string[] name, float64[] position, float64[] velocity, float64[] effort`),
    'sensor_msgs/msg/NavSatFix': FL(`${HDR}, float64 latitude, float64 longitude, float64 altitude`),
    'sensor_msgs/msg/Imu': FL(`${HDR}, float64 angular_velocity.x, float64 angular_velocity.y, float64 angular_velocity.z, float64 linear_acceleration.x, float64 linear_acceleration.y, float64 linear_acceleration.z`),
    'sensor_msgs/msg/LaserScan': FL(`${HDR}, float32 angle_min, float32 angle_max, float32 angle_increment, float32 range_min, float32 range_max, float32[] ranges`),
    'sensor_msgs/msg/Image': FL(`${HDR}, uint32 height, uint32 width, string encoding`),
    'sensor_msgs/msg/CompressedImage': FL(`${HDR}, string format`),
    'sensor_msgs/msg/Joy': FL(`${HDR}, float32[] axes, int32[] buttons`),
    'nav_msgs/msg/Odometry': FL(`${HDR}, string child_frame_id, float64 pose.pose.position.x, float64 pose.pose.position.y, float64 pose.pose.orientation.z, float64 pose.pose.orientation.w, float64 twist.twist.linear.x, float64 twist.twist.angular.z`),
    'diagnostic_msgs/msg/DiagnosticArray': FL(HDR),
  },
  srv: {
    'std_srvs/srv/Trigger': { req: [], res: FL('bool success, string message') },
    'std_srvs/srv/SetBool': { req: FL('bool data'), res: FL('bool success, string message') },
    'std_srvs/srv/Empty': { req: [], res: [] },
    'example_interfaces/srv/AddTwoInts': { req: FL('int64 a, int64 b'), res: FL('int64 sum') },
    'example_interfaces/srv/SetBool': { req: FL('bool data'), res: FL('bool success, string message') },
  },
  action: {
    'example_interfaces/action/Fibonacci': { goal: FL('int32 order'), result: FL('int32[] sequence'), feedback: FL('int32[] sequence') },
  },
};
const SHORT2FULL = {};
Object.keys(CATALOG.msg).forEach(k => { SHORT2FULL[k.split('/').pop()] = k; });
const fullType = t => (!t || t === '*' || t.includes('/')) ? t : (SHORT2FULL[t] || t);
const shortType = t => String(t || '').split('/').pop();
const PRIMS = ['bool', 'byte', 'char', 'float32', 'float64', 'int8', 'uint8', 'int16', 'uint16', 'int32', 'uint32', 'int64', 'uint64', 'string'];
const FIELD_MSG_TYPES = ['builtin_interfaces/Time', 'builtin_interfaces/Duration', 'std_msgs/Header', 'geometry_msgs/Point', 'geometry_msgs/Vector3', 'geometry_msgs/Pose', 'geometry_msgs/Quaternion', 'geometry_msgs/Twist'];
const NESTED = {
  'builtin_interfaces/Time': FL('int32 sec, uint32 nanosec'),
  'builtin_interfaces/Duration': FL('int32 sec, uint32 nanosec'),
  'std_msgs/Header': FL('time stamp, string frame_id'),
  'geometry_msgs/Point': FL('float64 x, float64 y, float64 z'),
  'geometry_msgs/Vector3': FL('float64 x, float64 y, float64 z'),
  'geometry_msgs/Quaternion': FL('float64 x, float64 y, float64 z, float64 w'),
  'geometry_msgs/Pose': FL('float64 position.x, float64 position.y, float64 position.z, float64 orientation.x, float64 orientation.y, float64 orientation.z, float64 orientation.w'),
  'geometry_msgs/Twist': FL('float64 linear.x, float64 linear.y, float64 linear.z, float64 angular.x, float64 angular.y, float64 angular.z'),
};


/* Python dependency descriptors: apt package with pip fallback */
const PY = {
  gpiozero: { apt: ['python3-gpiozero', 'python3-lgpio'], pip: 'gpiozero>=2.0', mod: 'gpiozero' },
  smbus2:   { apt: ['python3-smbus2', 'i2c-tools'],        pip: 'smbus2',         mod: 'smbus2' },
  opencv:   { apt: ['python3-opencv', 'python3-numpy'],    pip: 'opencv-python-headless', mod: 'cv2' },
  serial:   { apt: ['python3-serial'],                     pip: 'pyserial',       mod: 'serial' },
  numpy:    { apt: ['python3-numpy'],                      pip: 'numpy',          mod: 'numpy' },
  mqtt:     { apt: ['python3-paho-mqtt'],                  pip: 'paho-mqtt',      mod: 'paho.mqtt.client' },
};

/* ---------- shared python snippets ---------- */
const MAIN = `

def main(args=None):
    rclpy.init(args=args)
    node = GeneratedNode()
    try:
        rclpy.spin(node)
    except (KeyboardInterrupt, ExternalShutdownException):
        pass
    finally:
        try:
            node.cleanup()
        except Exception as exc:  # noqa: BLE001
            print(f'cleanup error: {exc}')
        node.destroy_node()
        if rclpy.ok():
            rclpy.shutdown()


if __name__ == '__main__':
    main()
`;

function header(node, block, extraImports) {
  return `#!/usr/bin/env python3
# -----------------------------------------------------------------------------
# Node "${node.name}" — ${block.label}
# Generated by ROS 2 No-Code Builder v${GEN_VERSION}. Settings live in config/params.yaml,
# so you can change them there without touching this file.
# -----------------------------------------------------------------------------
import os
import math  # noqa: F401
import time  # noqa: F401
import rclpy
from rclpy.node import Node
from rclpy.executors import ExternalShutdownException
from rclpy.qos import qos_profile_sensor_data  # noqa: F401
${extraImports.join('\n')}

SIMULATION = os.environ.get('ROS_NOCODE_SIM', '0') == '1'
`;
}

function paramsBlock(defs) {
  const lines = defs.map(d => `            ${pyStr(d.k)}: ${lit(d.v, d.t)},`).join('\n');
  return `        defaults = {
${lines}
        }
        for key, value in defaults.items():
            self.declare_parameter(key, value)
        p = {key: self.get_parameter(key).value for key in defaults}
        self.p = p`;
}

/* distance source shared by logic blocks */
const DIST_FIELDS = [
  { k: 'input_type', label: 'Distance comes from', kind: 'select', def: 'Range', options: [['Range', 'Ultrasonic / IR (Range)'], ['LaserScan', 'Lidar (closest in front)'], ['Float32', 'Number (Float32)']] },
  { k: 'front_angle_deg', label: 'Lidar: front cone half-angle (°)', kind: 'float', def: 30, show: p => p.input_type === 'LaserScan' },
  { k: 'front_offset_deg', label: 'Lidar: angle of robot front (°)', kind: 'float', def: 0, show: p => p.input_type === 'LaserScan', help: 'Rotate if your lidar is mounted backwards (180).' },
];
function distImports(p) { return [imp(p.input_type)]; }
const DIST_HELPER = `

def distance_from(msg, p):
    """Return a distance in metres from Range, LaserScan or Float32 messages."""
    if hasattr(msg, 'range') and hasattr(msg, 'radiation_type'):
        return float(msg.range)
    if hasattr(msg, 'ranges'):
        best = float('inf')
        half = math.radians(p['front_angle_deg'])
        offset = math.radians(p['front_offset_deg'])
        angle = msg.angle_min
        for r in msg.ranges:
            a = math.atan2(math.sin(angle - offset), math.cos(angle - offset))
            if abs(a) <= half and msg.range_min < r < msg.range_max:
                best = min(best, r)
            angle += msg.angle_increment
        return best
    return float(msg.data)
`;

const MIX_HELPER = `

def mix(v, w, separation, max_speed):
    """Turn (linear m/s, angular rad/s) into left/right wheel commands in -1..1."""
    left = (v - w * separation / 2.0) / max_speed
    right = (v + w * separation / 2.0) / max_speed
    biggest = max(abs(left), abs(right), 1.0)
    return left / biggest, right / biggest


def shape(value, min_pwm, deadband=0.03):
    """Apply a dead band and a minimum PWM so slow commands still move the robot."""
    if abs(value) < deadband:
        return 0.0
    mag = min_pwm + (1.0 - min_pwm) * min(abs(value), 1.0)
    return math.copysign(mag, value)
`;

/* ---------- mounting (static TF base_frame -> sensor frame) ---------- */
const MOUNT_SECTION = 'Mounting on the robot (TF for RViz / SLAM)';
function MOUNT(x, y, z) {
  return [
    { k: 'mount_x', label: 'Forward from robot centre (m)', kind: 'float', def: x, ros: false, section: MOUNT_SECTION },
    { k: 'mount_y', label: 'Left of robot centre (m)', kind: 'float', def: y, ros: false, section: MOUNT_SECTION },
    { k: 'mount_z', label: 'Height above the floor frame (m)', kind: 'float', def: z, ros: false, section: MOUNT_SECTION },
    { k: 'mount_yaw', label: 'Rotation (° , + = turned left)', kind: 'float', def: 0, ros: false, section: MOUNT_SECTION },
  ];
}

/* ---------- blocks ---------- */
const PINS_ALL = [2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27];

const BLOCKS = {};
function def(b) { BLOCKS[b.type] = b; }

/* ===== Test / basic ===== */
def({
  type: 'publisher', label: 'Message publisher', cat: 'Basics', icon: 'PUB',
  desc: 'Sends a fixed value on a topic, again and again (text, number or true/false).',
  fields: [
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/hello' },
    { k: 'msg_type', label: 'Message type', kind: 'select', def: 'String', options: [['String','Text (String)'],['Int32','Whole number (Int32)'],['Float32','Decimal (Float32)'],['Bool','True/False (Bool)']], ros: false },
    { k: 'value', label: 'Value to send', kind: 'text', def: 'Hello from my Raspberry Pi', ros: false },
    { k: 'rate_hz', label: 'Times per second', kind: 'float', def: 1 },
  ],
  extraRos(p) {
    const t = p.msg_type;
    if (t === 'Int32') return [{ k: 'value', v: toInt(p.value, 0), t: 'int' }];
    if (t === 'Float32') return [{ k: 'value', v: toNum(p.value, 0), t: 'float' }];
    if (t === 'Bool') return [{ k: 'value', v: /^(true|1|yes|on)$/i.test(String(p.value).trim()), t: 'bool' }];
    return [{ k: 'value', v: String(p.value), t: 'str' }];
  },
  pubs: p => [{ topic: p.topic, type: p.msg_type, key: 'topic', typeKey: 'msg_type' }],
  code(n, p, ros) {
    return header(n, this, [imp(p.msg_type)]) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.pub = self.create_publisher(${p.msg_type}, p['topic'], 10)
        period = 1.0 / max(p['rate_hz'], 0.001)
        self.timer = self.create_timer(period, self.tick)
        self.get_logger().info(f"Publishing {p['value']!r} on {p['topic']} every {period:.2f} s")

    def tick(self):
        msg = ${p.msg_type}()
        msg.data = self.p['value']
        self.pub.publish(msg)

    def cleanup(self):
        pass
` + MAIN;
  },
});

def({
  type: 'logger', label: 'Topic monitor', cat: 'Basics', icon: 'LOG',
  desc: 'Listens to a topic and prints what it receives in the terminal. Great for checking that things work.',
  fields: [
    { k: 'topic', label: 'Topic to watch', kind: 'topic', def: '/hello' },
    { k: 'msg_type', label: 'Message type', kind: 'select', def: 'String', options: Object.keys(MSG).map(k => [k, MSG[k].label]), ros: false },
    { k: 'max_rate_hz', label: 'Print at most (times/s)', kind: 'float', def: 2 },
  ],
  subs: p => [{ topic: p.topic, type: p.msg_type, key: 'topic', typeKey: 'msg_type' }],
  code(n, p, ros) {
    return header(n, this, [imp(p.msg_type)]) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.last = 0.0
        self.count = 0
        self.sub = self.create_subscription(${p.msg_type}, p['topic'], self.on_msg, ${qos(p.msg_type)})
        self.get_logger().info(f"Watching {p['topic']}")

    def on_msg(self, msg):
        self.count += 1
        now = self.get_clock().now().nanoseconds / 1e9
        if now - self.last < 1.0 / max(self.p['max_rate_hz'], 0.001):
            return
        self.last = now
        text = summarize(msg)
        self.get_logger().info(f"[{self.count}] {text}")

    def cleanup(self):
        pass


def summarize(msg):
    if hasattr(msg, 'data') and not hasattr(msg, 'format') and not hasattr(msg, 'encoding'):
        return repr(msg.data)
    if hasattr(msg, 'ranges'):
        valid = [r for r in msg.ranges if msg.range_min < r < msg.range_max]
        return f'{len(msg.ranges)} points, closest {min(valid):.2f} m' if valid else f'{len(msg.ranges)} points, none valid'
    if hasattr(msg, 'encoding'):
        return f'image {msg.width}x{msg.height} {msg.encoding}'
    if hasattr(msg, 'format'):
        return f'compressed image {len(msg.data)} bytes ({msg.format})'
    if hasattr(msg, 'radiation_type'):
        return f'distance {msg.range:.3f} m'
    if hasattr(msg, 'temperature'):
        return f'temperature {msg.temperature:.1f} °C'
    if hasattr(msg, 'linear') and hasattr(msg, 'angular'):
        return f'linear.x={msg.linear.x:.2f} m/s angular.z={msg.angular.z:.2f} rad/s'
    if hasattr(msg, 'linear_acceleration'):
        a = msg.linear_acceleration
        g = msg.angular_velocity
        return f'acc=({a.x:.2f},{a.y:.2f},{a.z:.2f}) gyro=({g.x:.2f},{g.y:.2f},{g.z:.2f})'
    text = str(msg)
    return text if len(text) < 300 else text[:300] + '…'
` + MAIN;
  },
});

def({
  type: 'blinker', label: 'Blinker (on/off timer)', cat: 'Basics', icon: 'BLK',
  desc: 'Sends true, false, true, false… at a fixed rhythm. Connect it to an LED to make it blink.',
  fields: [
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/blink' },
    { k: 'period_s', label: 'Seconds between changes', kind: 'float', def: 0.5 },
  ],
  pubs: p => [{ topic: p.topic, type: 'Bool', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Bool')]) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.state = False
        self.pub = self.create_publisher(Bool, p['topic'], 10)
        self.timer = self.create_timer(max(p['period_s'], 0.01), self.tick)

    def tick(self):
        self.state = not self.state
        self.pub.publish(Bool(data=self.state))

    def cleanup(self):
        pass
` + MAIN;
  },
});

/* ===== Sensors ===== */
def({
  type: 'gpio_input', label: 'Button / digital sensor', cat: 'Sensors', icon: 'BTN', hw: true,
  desc: 'Reads a push button, switch, PIR or IR obstacle sensor on a GPIO pin and publishes true/false.',
  fields: [
    { k: 'pin', label: 'GPIO pin', kind: 'pin', def: 27 },
    { k: 'pull_up', label: 'Button wired to GND (internal pull-up)', kind: 'bool', def: true, help: 'On = button between the pin and GND. Off = sensor drives the pin HIGH when active.' },
    { k: 'mode', label: 'What to publish', kind: 'select', def: 'state', options: [['state','Pressed = true, released = false'],['toggle','Each press flips true/false (start/stop switch)']] },
    { k: 'initial_toggle', label: 'Toggle starts as', kind: 'bool', def: false, show: p => p.mode === 'toggle' },
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/button' },
    { k: 'rate_hz', label: 'Publish rate (times/s)', kind: 'float', def: 20 },
  ],
  gpio: p => [{ pin: p.pin, role: 'input' }],
  py: ['gpiozero'],
  pubs: p => [{ topic: p.topic, type: 'Bool', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Bool'), 'from gpiozero import DigitalInputDevice']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.dev = DigitalInputDevice(p['pin'], pull_up=p['pull_up'], bounce_time=0.03)
        self.toggle = p['initial_toggle']
        self.last_pressed = False
        self.pub = self.create_publisher(Bool, p['topic'], 10)
        self.timer = self.create_timer(1.0 / max(p['rate_hz'], 0.1), self.tick)
        self.get_logger().info(f"Reading GPIO{p['pin']} -> {p['topic']} ({p['mode']})")

    def tick(self):
        pressed = bool(self.dev.is_active)
        if self.p['mode'] == 'toggle':
            if pressed and not self.last_pressed:
                self.toggle = not self.toggle
                self.get_logger().info(f'Toggle -> {self.toggle}')
            value = self.toggle
        else:
            if pressed != self.last_pressed:
                self.get_logger().info('Pressed' if pressed else 'Released')
            value = pressed
        self.last_pressed = pressed
        self.pub.publish(Bool(data=value))

    def cleanup(self):
        self.dev.close()
` + MAIN;
  },
});

def({
  type: 'ultrasonic', label: 'Ultrasonic distance (HC-SR04)', cat: 'Sensors', icon: 'US', hw: true,
  desc: 'Measures distance with an HC-SR04 and publishes sensor_msgs/Range in metres.',
  warn: 'The HC-SR04 ECHO pin outputs 5 V. Put a voltage divider (1 kΩ + 2 kΩ) between ECHO and the Pi, or you can damage the GPIO.',
  fields: [
    { k: 'trigger_pin', label: 'TRIG pin', kind: 'pin', def: 23 },
    { k: 'echo_pin', label: 'ECHO pin (through divider!)', kind: 'pin', def: 24 },
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/distance' },
    { k: 'frame_id', label: 'Frame id', kind: 'text', def: 'ultrasonic_link' },
    { k: 'max_distance', label: 'Max distance (m)', kind: 'float', def: 2.0 },
    { k: 'rate_hz', label: 'Measurements per second', kind: 'float', def: 10 },
    ...MOUNT(0.10, 0, 0.05),
  ],
  tf: 'frame_id',
  gpio: p => [{ pin: p.trigger_pin, role: 'TRIG' }, { pin: p.echo_pin, role: 'ECHO' }],
  py: ['gpiozero'],
  pubs: p => [{ topic: p.topic, type: 'Range', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Range'), 'from gpiozero import DistanceSensor']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.sensor = DistanceSensor(echo=p['echo_pin'], trigger=p['trigger_pin'],
                                     max_distance=p['max_distance'], queue_len=3, partial=True)
        self.pub = self.create_publisher(Range, p['topic'], 10)
        self.t = 0.0
        self.timer = self.create_timer(1.0 / max(p['rate_hz'], 0.1), self.tick)
        self.get_logger().info(f"HC-SR04 TRIG=GPIO{p['trigger_pin']} ECHO=GPIO{p['echo_pin']} -> {p['topic']}")

    def tick(self):
        if SIMULATION:
            self.t += 0.05
            distance = 0.6 + 0.5 * math.sin(self.t)
        else:
            distance = float(self.sensor.distance)  # 0 .. max_distance metres
            if distance <= 0.0:
                # no echo: nothing in range (or a wiring problem). REP-117 says +inf = no object.
                self.get_logger().warn('No echo from the HC-SR04 (nothing in range, or check TRIG/ECHO wiring)',
                                       throttle_duration_sec=10.0)
                distance = float('inf')
        msg = Range()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = self.p['frame_id']
        msg.radiation_type = Range.ULTRASOUND
        msg.field_of_view = 0.26
        msg.min_range = 0.02
        msg.max_range = float(self.p['max_distance'])
        msg.range = distance
        self.pub.publish(msg)

    def cleanup(self):
        self.sensor.close()
` + MAIN;
  },
});

def({
  type: 'imu', label: 'IMU MPU-6050 (I2C)', cat: 'Sensors', icon: 'IMU', hw: true, i2c: true,
  desc: 'Reads acceleration and rotation speed from an MPU-6050 on I2C (SDA=GPIO2, SCL=GPIO3) and publishes sensor_msgs/Imu.',
  fields: [
    { k: 'i2c_bus', label: 'I2C bus', kind: 'int', def: 1 },
    { k: 'address', label: 'I2C address', kind: 'selectInt', def: 104, options: [[104, '0x68 (AD0 to GND)'], [105, '0x69 (AD0 to 3.3V)']] },
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/imu/data_raw' },
    { k: 'frame_id', label: 'Frame id', kind: 'text', def: 'imu_link' },
    { k: 'rate_hz', label: 'Readings per second', kind: 'float', def: 50 },
    ...MOUNT(0, 0, 0.05),
  ],
  tf: 'frame_id',
  gpio: () => [{ pin: 2, role: 'I2C SDA', shared: 'i2c' }, { pin: 3, role: 'I2C SCL', shared: 'i2c' }],
  py: ['smbus2'],
  pubs: p => [{ topic: p.topic, type: 'Imu', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Imu'), 'try:\n    from smbus2 import SMBus\nexcept ImportError:  # pragma: no cover\n    SMBus = None']) + `

G = 9.80665


def s16(high, low):
    value = (high << 8) | low
    return value - 65536 if value > 32767 else value


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.bus = None
        self.t = 0.0
        self.pub = self.create_publisher(Imu, p['topic'], 10)
        self.open_sensor()
        self.timer = self.create_timer(1.0 / max(p['rate_hz'], 0.1), self.tick)

    def open_sensor(self):
        if SIMULATION:
            return
        try:
            if SMBus is None:
                raise RuntimeError('python3-smbus2 is not installed')
            self.bus = SMBus(self.p['i2c_bus'])
            addr = self.p['address']
            self.bus.write_byte_data(addr, 0x6B, 0x00)  # wake up
            self.bus.write_byte_data(addr, 0x1C, 0x00)  # accel +-2 g
            self.bus.write_byte_data(addr, 0x1B, 0x00)  # gyro +-250 deg/s
            self.get_logger().info(f"MPU-6050 found on bus {self.p['i2c_bus']} address {hex(addr)}")
        except Exception as exc:  # noqa: BLE001
            self.bus = None
            self.get_logger().error(f'Cannot talk to the MPU-6050 ({exc}). Check wiring and that I2C is enabled. Retrying...',
                                    throttle_duration_sec=5.0)

    def tick(self):
        if SIMULATION:
            self.t += 0.02
            ax, ay, az = 0.1 * math.sin(self.t), 0.0, G
            gx, gy, gz = 0.0, 0.0, 0.2 * math.sin(self.t / 3)
        else:
            if self.bus is None:
                self.open_sensor()
                return
            try:
                d = self.bus.read_i2c_block_data(self.p['address'], 0x3B, 14)
            except OSError as exc:
                self.get_logger().error(f'I2C read failed: {exc}', throttle_duration_sec=5.0)
                self.bus = None
                return
            ax, ay, az = (s16(d[i], d[i + 1]) / 16384.0 * G for i in (0, 2, 4))
            gx, gy, gz = (math.radians(s16(d[i], d[i + 1]) / 131.0) for i in (8, 10, 12))
        msg = Imu()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = self.p['frame_id']
        msg.orientation_covariance[0] = -1.0  # no orientation estimate
        msg.linear_acceleration.x, msg.linear_acceleration.y, msg.linear_acceleration.z = ax, ay, az
        msg.angular_velocity.x, msg.angular_velocity.y, msg.angular_velocity.z = gx, gy, gz
        self.pub.publish(msg)

    def cleanup(self):
        if self.bus is not None:
            self.bus.close()
` + MAIN;
  },
});

def({
  type: 'camera', label: 'USB camera', cat: 'Sensors', icon: 'CAM', hw: true,
  desc: 'Publishes images from a USB webcam (raw and/or JPEG-compressed, which is lighter over Wi-Fi).',
  fields: [
    { k: 'device', label: 'Camera number (/dev/videoN)', kind: 'int', def: 0 },
    { k: 'width', label: 'Width (px)', kind: 'int', def: 640 },
    { k: 'height', label: 'Height (px)', kind: 'int', def: 480 },
    { k: 'fps', label: 'Frames per second', kind: 'float', def: 15 },
    { k: 'topic', label: 'Image topic', kind: 'topic', def: '/camera/image_raw' },
    { k: 'publish_raw', label: 'Publish raw image', kind: 'bool', def: true },
    { k: 'publish_compressed', label: 'Publish JPEG (lighter over Wi-Fi)', kind: 'bool', def: true },
    { k: 'compressed_topic', label: 'JPEG topic', kind: 'topic', def: '/camera/image_raw/compressed', show: p => asBool(p.publish_compressed) },
    { k: 'jpeg_quality', label: 'JPEG quality (1-100)', kind: 'int', def: 75, show: p => asBool(p.publish_compressed) },
    { k: 'frame_id', label: 'Frame id', kind: 'text', def: 'camera_link' },
    ...MOUNT(0.10, 0, 0.10),
  ],
  tf: 'frame_id',
  py: ['opencv'],
  pubs: p => {
    const out = [];
    if (asBool(p.publish_raw)) out.push({ topic: p.topic, type: 'Image', key: 'topic' });
    if (asBool(p.publish_compressed)) out.push({ topic: p.compressed_topic, type: 'CompressedImage', key: 'compressed_topic' });
    return out;
  },
  code(n, p, ros) {
    return header(n, this, [imp('Image'), imp('CompressedImage'), 'import numpy as np', 'try:\n    import cv2\nexcept ImportError:  # pragma: no cover\n    cv2 = None']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.cap = None
        self.frame_no = 0
        topic = p['topic'].rstrip('/')
        self.raw_pub = self.create_publisher(Image, topic, 5) if p['publish_raw'] else None
        self.jpg_pub = self.create_publisher(CompressedImage, p['compressed_topic'], 5) if p['publish_compressed'] else None
        self.open_camera()
        self.timer = self.create_timer(1.0 / max(p['fps'], 0.5), self.tick)

    def open_camera(self):
        if SIMULATION:
            return
        if cv2 is None:
            self.get_logger().error('OpenCV (python3-opencv) is not installed.', throttle_duration_sec=10.0)
            return
        cap = cv2.VideoCapture(self.p['device'], cv2.CAP_V4L2)
        cap.set(cv2.CAP_PROP_FRAME_WIDTH, self.p['width'])
        cap.set(cv2.CAP_PROP_FRAME_HEIGHT, self.p['height'])
        cap.set(cv2.CAP_PROP_FPS, self.p['fps'])
        if cap.isOpened():
            self.cap = cap
            self.get_logger().info(f"Camera /dev/video{self.p['device']} opened")
        else:
            self.get_logger().error(f"Cannot open /dev/video{self.p['device']}. Is the camera plugged in? Retrying...",
                                    throttle_duration_sec=5.0)

    def tick(self):
        if SIMULATION:
            w, h = self.p['width'], self.p['height']
            x = (np.arange(w, dtype=np.uint16) + self.frame_no * 4) % 256
            frame = np.zeros((h, w, 3), dtype=np.uint8)
            frame[:, :, 0] = x.astype(np.uint8)
            frame[:, :, 1] = (np.arange(h, dtype=np.uint16)[:, None] % 256).astype(np.uint8)
            ok = True
        else:
            if self.cap is None:
                self.open_camera()
                return
            ok, frame = self.cap.read()
        if not ok:
            self.get_logger().warn('Camera returned no frame, reopening', throttle_duration_sec=5.0)
            self.cap.release()
            self.cap = None
            return
        self.frame_no += 1
        stamp = self.get_clock().now().to_msg()
        if self.raw_pub is not None:
            msg = Image()
            msg.header.stamp = stamp
            msg.header.frame_id = self.p['frame_id']
            msg.height, msg.width = int(frame.shape[0]), int(frame.shape[1])
            msg.encoding = 'bgr8'
            msg.is_bigendian = 0
            msg.step = msg.width * 3
            msg.data = frame.tobytes()
            self.raw_pub.publish(msg)
        if self.jpg_pub is not None and cv2 is not None:
            ok, buf = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), int(self.p['jpeg_quality'])])
            if ok:
                cmsg = CompressedImage()
                cmsg.header.stamp = stamp
                cmsg.header.frame_id = self.p['frame_id']
                cmsg.format = 'jpeg'
                cmsg.data = buf.tobytes()
                self.jpg_pub.publish(cmsg)

    def cleanup(self):
        if self.cap is not None:
            self.cap.release()
` + MAIN;
  },
});

def({
  type: 'cpu_temp', label: 'Pi CPU temperature', cat: 'Sensors', icon: 'TMP',
  desc: 'Publishes the Raspberry Pi CPU temperature. Needs no wiring, so it is a good first test.',
  fields: [
    { k: 'topic', label: 'Topic', kind: 'topic', def: '/pi/cpu_temperature' },
    { k: 'rate_hz', label: 'Readings per second', kind: 'float', def: 1 },
    { k: 'warn_above', label: 'Warn above (°C)', kind: 'float', def: 75 },
  ],
  pubs: p => [{ topic: p.topic, type: 'Temperature', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Temperature')]) + `

THERMAL = '/sys/class/thermal/thermal_zone0/temp'


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.pub = self.create_publisher(Temperature, p['topic'], 10)
        self.timer = self.create_timer(1.0 / max(p['rate_hz'], 0.01), self.tick)

    def tick(self):
        try:
            with open(THERMAL, encoding='ascii') as f:
                celsius = int(f.read().strip()) / 1000.0
        except (OSError, ValueError):
            celsius = 45.0 if SIMULATION else float('nan')
        if celsius > self.p['warn_above']:
            self.get_logger().warn(f'CPU is hot: {celsius:.1f} °C', throttle_duration_sec=30.0)
        msg = Temperature()
        msg.header.stamp = self.get_clock().now().to_msg()
        msg.header.frame_id = 'cpu'
        msg.temperature = celsius
        msg.variance = 0.0
        self.pub.publish(msg)

    def cleanup(self):
        pass
` + MAIN;
  },
});

const RPLIDAR_BAUD = { A1: 115200, A2M8: 115200, A2M12: 256000, A3: 256000, S1: 256000, C1: 460800, S2: 1000000 };
def({
  type: 'rplidar', label: 'Lidar — Slamtec RPLIDAR', cat: 'Sensors', icon: 'LDR', external: 'launch',
  desc: 'Starts the official rplidar_ros driver and publishes sensor_msgs/LaserScan.',
  fields: [
    { k: 'model', label: 'Model', kind: 'select', def: 'A1', options: Object.keys(RPLIDAR_BAUD).map(k => [k, `RPLIDAR ${k} (${RPLIDAR_BAUD[k]} baud)`]), ros: false },
    { k: 'serial_port', label: 'Serial port', kind: 'text', def: '/dev/ttyUSB0' },
    { k: 'topic', label: 'Scan topic', kind: 'topic', def: '/scan', ros: false },
    { k: 'frame_id', label: 'Frame id', kind: 'text', def: 'laser' },
    { k: 'inverted', label: 'Mounted upside-down', kind: 'bool', def: false },
    ...MOUNT(0, 0, 0.15),
  ],
  tf: 'frame_id',
  apt: ['ros-${ROS_DISTRO}-rplidar-ros'],
  source: [{ dir: 'rplidar_ros', url: 'https://github.com/Slamtec/rplidar_ros.git', branch: 'ros2', apt: 'ros-${ROS_DISTRO}-rplidar-ros' }],
  pubs: p => [{ topic: p.topic, type: 'LaserScan', key: 'topic' }],
  launch(n, p) {
    return `        Node(
            package='rplidar_ros',
            executable='rplidar_node',
            name=${pyStr(n.name)},
            output='screen',
            parameters=[{
                'serial_port': ${pyStr(p.serial_port)},
                'serial_baudrate': ${RPLIDAR_BAUD[p.model] || 115200},
                'frame_id': ${pyStr(p.frame_id)},
                'inverted': ${asBool(p.inverted) ? 'True' : 'False'},
                'angle_compensate': True,
            }],
            remappings=[('scan', ${pyStr(p.topic)})],
        ),`;
  },
});

const YD = {
  X2:      { baudrate: 115200, lidar_type: 1, sample_rate: 3, isSingleChannel: true,  support_motor_dtr: true,  intensity: false, frequency: 10.0, range_max: 8.0 },
  X4:      { baudrate: 128000, lidar_type: 1, sample_rate: 5, isSingleChannel: false, support_motor_dtr: true,  intensity: false, frequency: 10.0, range_max: 12.0 },
  X4PRO:   { baudrate: 128000, lidar_type: 1, sample_rate: 5, isSingleChannel: false, support_motor_dtr: true,  intensity: false, frequency: 10.0, range_max: 12.0 },
  G4:      { baudrate: 230400, lidar_type: 1, sample_rate: 9, isSingleChannel: false, support_motor_dtr: false, intensity: false, frequency: 10.0, range_max: 16.0 },
  TminiPro:{ baudrate: 230400, lidar_type: 1, sample_rate: 4, isSingleChannel: false, support_motor_dtr: false, intensity: true,  frequency: 10.0, range_max: 12.0 },
};
def({
  type: 'ydlidar', label: 'Lidar — YDLIDAR', cat: 'Sensors', icon: 'YDL', external: 'launch',
  desc: 'Starts the YDLIDAR ROS 2 driver (built from source by the install script, together with the YDLidar SDK).',
  fields: [
    { k: 'model', label: 'Model', kind: 'select', def: 'X4', options: Object.keys(YD).map(k => [k, `YDLIDAR ${k} (${YD[k].baudrate} baud)`]), ros: false },
    { k: 'port', label: 'Serial port', kind: 'text', def: '/dev/ttyUSB0' },
    { k: 'topic', label: 'Scan topic', kind: 'topic', def: '/scan', ros: false },
    { k: 'frame_id', label: 'Frame id', kind: 'text', def: 'laser_frame' },
    ...MOUNT(0, 0, 0.15),
  ],
  tf: 'frame_id',
  source: [{ dir: 'ydlidar_ros2_driver', url: 'https://github.com/YDLIDAR/ydlidar_ros2_driver.git', branch: 'humble', sdk: true }],
  pubs: p => [{ topic: p.topic, type: 'LaserScan', key: 'topic' }],
  launch(n, p) {
    const m = YD[p.model] || YD.X4;
    const b = v => v ? 'True' : 'False';
    return `        Node(
            package='ydlidar_ros2_driver',
            executable='ydlidar_ros2_driver_node',
            name=${pyStr(n.name)},
            output='screen',
            parameters=[{
                'port': ${pyStr(p.port)},
                'frame_id': ${pyStr(p.frame_id)},
                'ignore_array': '',
                'baudrate': ${m.baudrate},
                'lidar_type': ${m.lidar_type},
                'device_type': 0,
                'sample_rate': ${m.sample_rate},
                'abnormal_check_count': 4,
                'fixed_resolution': True,
                'reversion': False,
                'inverted': True,
                'auto_reconnect': True,
                'isSingleChannel': ${b(m.isSingleChannel)},
                'intensity': ${b(m.intensity)},
                'support_motor_dtr': ${b(m.support_motor_dtr)},
                'angle_max': 180.0,
                'angle_min': -180.0,
                'range_max': ${pyFloat(m.range_max)},
                'range_min': 0.1,
                'frequency': ${pyFloat(m.frequency)},
                'invalid_range_is_inf': False,
            }],
            remappings=[('scan', ${pyStr(p.topic)})],
        ),`;
  },
});

/* ===== Actuators ===== */
def({
  type: 'gpio_output', label: 'LED / relay / buzzer', cat: 'Actuators', icon: 'LED', hw: true,
  desc: 'Switches a GPIO pin on when it receives true and off when it receives false.',
  fields: [
    { k: 'pin', label: 'GPIO pin', kind: 'pin', def: 17 },
    { k: 'topic', label: 'Listen to topic (Bool)', kind: 'topic', def: '/blink' },
    { k: 'active_high', label: 'On = 3.3 V (turn off for active-low relay boards)', kind: 'bool', def: true },
    { k: 'initial_on', label: 'Start switched on', kind: 'bool', def: false },
  ],
  gpio: p => [{ pin: p.pin, role: 'output' }],
  py: ['gpiozero'],
  subs: p => [{ topic: p.topic, type: 'Bool', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Bool'), 'from gpiozero import DigitalOutputDevice']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.dev = DigitalOutputDevice(p['pin'], active_high=p['active_high'], initial_value=p['initial_on'])
        self.sub = self.create_subscription(Bool, p['topic'], self.on_msg, 10)
        self.get_logger().info(f"GPIO{p['pin']} follows {p['topic']}")

    def on_msg(self, msg):
        if msg.data:
            self.dev.on()
        else:
            self.dev.off()

    def cleanup(self):
        self.dev.off()
        self.dev.close()
` + MAIN;
  },
});

def({
  type: 'servo', label: 'Servo motor', cat: 'Actuators', icon: 'SRV', hw: true,
  desc: 'Moves a hobby servo (SG90, MG996R…) to the angle received on a Float32 topic (degrees).',
  warn: 'Power servos from a separate 5 V supply (common GND with the Pi), not from the Pi 5 V pin.',
  fields: [
    { k: 'pin', label: 'Signal pin', kind: 'pin', def: 18 },
    { k: 'topic', label: 'Angle topic (Float32, degrees)', kind: 'topic', def: '/servo_angle' },
    { k: 'min_angle', label: 'Min angle (°)', kind: 'float', def: -90 },
    { k: 'max_angle', label: 'Max angle (°)', kind: 'float', def: 90 },
    { k: 'initial_angle', label: 'Start angle (°)', kind: 'float', def: 0 },
    { k: 'min_pulse_ms', label: 'Min pulse (ms)', kind: 'float', def: 0.5 },
    { k: 'max_pulse_ms', label: 'Max pulse (ms)', kind: 'float', def: 2.5 },
  ],
  gpio: p => [{ pin: p.pin, role: 'servo PWM' }],
  py: ['gpiozero'],
  subs: p => [{ topic: p.topic, type: 'Float32', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Float32'), 'from gpiozero import AngularServo']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.servo = AngularServo(p['pin'], initial_angle=p['initial_angle'],
                                  min_angle=p['min_angle'], max_angle=p['max_angle'],
                                  min_pulse_width=p['min_pulse_ms'] / 1000.0,
                                  max_pulse_width=p['max_pulse_ms'] / 1000.0)
        self.sub = self.create_subscription(Float32, p['topic'], self.on_msg, 10)
        self.get_logger().info(f"Servo on GPIO{p['pin']} listens to {p['topic']}")

    def on_msg(self, msg):
        lo, hi = sorted((self.p['min_angle'], self.p['max_angle']))
        angle = min(max(float(msg.data), lo), hi)
        self.servo.angle = angle

    def cleanup(self):
        self.servo.detach()
        self.servo.close()
` + MAIN;
  },
});

const DRIVE_FIELDS = [
  { k: 'topic', label: 'Velocity topic (Twist)', kind: 'topic', def: '/cmd_vel' },
  { k: 'wheel_separation', label: 'Distance between wheels (m)', kind: 'float', def: 0.15 },
  { k: 'max_speed', label: 'Speed at full power (m/s)', kind: 'float', def: 0.5 },
  { k: 'min_pwm', label: 'Minimum power to move (0-1)', kind: 'float', def: 0.3, help: 'Motors often do not turn below ~30 % power.' },
  { k: 'invert_left', label: 'Reverse left motor', kind: 'bool', def: false },
  { k: 'invert_right', label: 'Reverse right motor', kind: 'bool', def: false },
  { k: 'timeout_s', label: 'Stop if no command for (s)', kind: 'float', def: 0.5 },
];
def({
  type: 'diff_drive', label: 'Robot wheels — L298N on GPIO', cat: 'Actuators', icon: 'DRV', hw: true,
  desc: 'Drives two DC motors through an L298N / L293D / TB6612 H-bridge wired to the Pi. Listens to /cmd_vel like any ROS robot.',
  warn: 'Power the motors from a battery, not from the Pi. Connect the battery GND to a Pi GND.',
  fields: [
    { k: 'ena', label: 'ENA (left speed, PWM)', kind: 'pin', def: 12, allowNone: true },
    { k: 'in1', label: 'IN1 (left forward)', kind: 'pin', def: 5 },
    { k: 'in2', label: 'IN2 (left backward)', kind: 'pin', def: 6 },
    { k: 'enb', label: 'ENB (right speed, PWM)', kind: 'pin', def: 13, allowNone: true },
    { k: 'in3', label: 'IN3 (right forward)', kind: 'pin', def: 20 },
    { k: 'in4', label: 'IN4 (right backward)', kind: 'pin', def: 21 },
    ...DRIVE_FIELDS,
  ],
  gpio: p => [{ pin: p.ena, role: 'ENA' }, { pin: p.in1, role: 'IN1' }, { pin: p.in2, role: 'IN2' }, { pin: p.enb, role: 'ENB' }, { pin: p.in3, role: 'IN3' }, { pin: p.in4, role: 'IN4' }],
  py: ['gpiozero'],
  subs: p => [{ topic: p.topic, type: 'Twist', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, [imp('Twist'), 'from gpiozero import Motor']) + MIX_HELPER + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        ena = p['ena'] if p['ena'] >= 0 else None
        enb = p['enb'] if p['enb'] >= 0 else None
        self.left = Motor(forward=p['in1'], backward=p['in2'], enable=ena, pwm=True)
        self.right = Motor(forward=p['in3'], backward=p['in4'], enable=enb, pwm=True)
        self.last_cmd = self.now()
        self.moving = False
        self.sub = self.create_subscription(Twist, p['topic'], self.on_cmd, 10)
        self.watchdog = self.create_timer(0.1, self.check_timeout)
        self.get_logger().info(f"Motors ready, listening to {p['topic']}")

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def on_cmd(self, msg):
        p = self.p
        left, right = mix(msg.linear.x, msg.angular.z, p['wheel_separation'], p['max_speed'])
        if p['invert_left']:
            left = -left
        if p['invert_right']:
            right = -right
        self.drive(self.left, shape(left, p['min_pwm']))
        self.drive(self.right, shape(right, p['min_pwm']))
        self.moving = left != 0.0 or right != 0.0
        self.last_cmd = self.now()

    @staticmethod
    def drive(motor, value):
        if value > 0:
            motor.forward(value)
        elif value < 0:
            motor.backward(-value)
        else:
            motor.stop()

    def check_timeout(self):
        if self.moving and self.now() - self.last_cmd > self.p['timeout_s']:
            self.left.stop()
            self.right.stop()
            self.moving = False
            self.get_logger().info('No command received: motors stopped (safety timeout)')

    def cleanup(self):
        self.left.stop()
        self.right.stop()
        self.left.close()
        self.right.close()
` + MAIN;
  },
});

def({
  type: 'serial_drive', label: 'Robot wheels — via Arduino (USB)', cat: 'Actuators', icon: 'ARD',
  desc: 'Sends wheel speeds to an Arduino (Uno/Mega/Nano) over USB. The Arduino sketch that drives the H-bridge is generated for you.',
  fields: [
    { k: 'port', label: 'Arduino serial port', kind: 'text', def: '/dev/ttyACM0', help: 'Usually /dev/ttyACM0 (Uno/Mega) or /dev/ttyUSB0 (Nano clones).' },
    { k: 'baud', label: 'Baud rate', kind: 'selectInt', def: 115200, options: [[57600, '57600'], [115200, '115200']] },
    ...DRIVE_FIELDS,
    { k: 'a_ena', label: 'Arduino pin ENA (PWM)', kind: 'int', def: 5, ros: false },
    { k: 'a_in1', label: 'Arduino pin IN1', kind: 'int', def: 7, ros: false },
    { k: 'a_in2', label: 'Arduino pin IN2', kind: 'int', def: 8, ros: false },
    { k: 'a_enb', label: 'Arduino pin ENB (PWM)', kind: 'int', def: 6, ros: false },
    { k: 'a_in3', label: 'Arduino pin IN3', kind: 'int', def: 9, ros: false },
    { k: 'a_in4', label: 'Arduino pin IN4', kind: 'int', def: 10, ros: false },
  ],
  py: ['serial'],
  subs: p => [{ topic: p.topic, type: 'Twist', key: 'topic' }],
  extraFiles(n, p) {
    return [{ path: `arduino/${n.name}/${n.name}.ino`, content: arduinoSketch(n, p) }];
  },
  code(n, p, ros) {
    return header(n, this, [imp('Twist'), 'try:\n    import serial\nexcept ImportError:  # pragma: no cover\n    serial = None']) + MIX_HELPER + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.ser = None
        self.cmd = (0, 0)
        self.last_cmd = self.now()
        self.sub = self.create_subscription(Twist, p['topic'], self.on_cmd, 10)
        self.timer = self.create_timer(0.1, self.tick)  # 10 Hz keep-alive
        self.open_port()

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def open_port(self):
        if SIMULATION:
            return
        if serial is None:
            self.get_logger().error('pyserial (python3-serial) is not installed', throttle_duration_sec=10.0)
            return
        try:
            self.ser = serial.Serial(self.p['port'], self.p['baud'], timeout=0, write_timeout=0.1)
            self.get_logger().info(f"Arduino connected on {self.p['port']}")
        except (serial.SerialException, OSError) as exc:
            self.ser = None
            self.get_logger().error(f"Cannot open {self.p['port']} ({exc}). Retrying...", throttle_duration_sec=5.0)

    def on_cmd(self, msg):
        p = self.p
        left, right = mix(msg.linear.x, msg.angular.z, p['wheel_separation'], p['max_speed'])
        if p['invert_left']:
            left = -left
        if p['invert_right']:
            right = -right
        self.cmd = (int(round(shape(left, p['min_pwm']) * 255)), int(round(shape(right, p['min_pwm']) * 255)))
        self.last_cmd = self.now()
        self.send()

    def tick(self):
        if self.now() - self.last_cmd > self.p['timeout_s']:
            self.cmd = (0, 0)
        if self.ser is None:
            self.open_port()
        self.send()

    def send(self):
        line = f'M {self.cmd[0]} {self.cmd[1]}\\n'
        if SIMULATION:
            self.get_logger().debug(line.strip())
            return
        if self.ser is None:
            return
        try:
            self.ser.write(line.encode('ascii'))
            self.ser.reset_input_buffer()
        except (serial.SerialException, OSError) as exc:
            self.get_logger().error(f'Lost the Arduino: {exc}', throttle_duration_sec=5.0)
            self.ser.close()
            self.ser = None

    def cleanup(self):
        self.cmd = (0, 0)
        self.send()
        if self.ser is not None:
            self.ser.close()
` + MAIN;
  },
});

function arduinoSketch(n, p) {
  const i = (k, d) => toInt(p[k], d);
  return `// -----------------------------------------------------------------------------
// Arduino sketch for ROS 2 node "${n.name}" — generated by ROS 2 No-Code Builder
// Upload this with the Arduino IDE. It receives lines like "M 120 -80" over USB
// (left and right wheel power, -255..255) and drives an L298N H-bridge.
// The motors stop automatically if no command arrives for ${Math.round(toNum(p.timeout_s, 0.5) * 1000)} ms.
// -----------------------------------------------------------------------------
const int ENA = ${i('a_ena', 5)};   // left motor speed (PWM pin)
const int IN1 = ${i('a_in1', 7)};
const int IN2 = ${i('a_in2', 8)};
const int ENB = ${i('a_enb', 6)};   // right motor speed (PWM pin)
const int IN3 = ${i('a_in3', 9)};
const int IN4 = ${i('a_in4', 10)};
const long BAUD = ${i('baud', 115200)};
const unsigned long TIMEOUT_MS = ${Math.round(toNum(p.timeout_s, 0.5) * 1000)};

char buf[40];
byte len = 0;
unsigned long lastCmd = 0;

void setMotor(int en, int a, int b, int value) {
  value = constrain(value, -255, 255);
  digitalWrite(a, value > 0 ? HIGH : LOW);
  digitalWrite(b, value < 0 ? HIGH : LOW);
  analogWrite(en, abs(value));
}

void stopAll() {
  setMotor(ENA, IN1, IN2, 0);
  setMotor(ENB, IN3, IN4, 0);
}

void handleLine(char *line) {
  int left, right;
  if (sscanf(line, "M %d %d", &left, &right) == 2) {
    setMotor(ENA, IN1, IN2, left);
    setMotor(ENB, IN3, IN4, right);
    lastCmd = millis();
  }
}

void setup() {
  int pins[] = {ENA, IN1, IN2, ENB, IN3, IN4};
  for (int k = 0; k < 6; k++) pinMode(pins[k], OUTPUT);
  stopAll();
  Serial.begin(BAUD);
  Serial.println("READY");
}

void loop() {
  while (Serial.available()) {
    char c = Serial.read();
    if (c == '\\n') {
      buf[len] = '\\0';
      handleLine(buf);
      len = 0;
    } else if (c != '\\r' && len < sizeof(buf) - 1) {
      buf[len++] = c;
    }
  }
  if (millis() - lastCmd > TIMEOUT_MS) stopAll();
}
`;
}

/* ===== Logic ===== */
def({
  type: 'rule', label: 'IF rule (compare a value)', cat: 'Logic', icon: 'IF',
  desc: 'IF a value is above / below a threshold THEN publish true, ELSE false. Example: distance < 0.2 m → turn LED on.',
  fields: [
    { k: 'input_topic', label: 'Input topic', kind: 'topic', def: '/distance' },
    { k: 'input_type', label: 'Input type', kind: 'select', def: 'Range', options: [['Range','Distance (Range)'],['LaserScan','Lidar (closest in front)'],['Temperature','Temperature'],['Float32','Number (Float32)'],['Int32','Whole number (Int32)']] },
    { k: 'front_angle_deg', label: 'Lidar: front cone half-angle (°)', kind: 'float', def: 30, show: p => p.input_type === 'LaserScan' },
    { k: 'front_offset_deg', label: 'Lidar: angle of robot front (°)', kind: 'float', def: 0, show: p => p.input_type === 'LaserScan' },
    { k: 'operator', label: 'Condition', kind: 'select', def: '<', options: [['<','is less than'],['<=','is less or equal'],['>','is greater than'],['>=','is greater or equal'],['==','is equal to'],['!=','is not equal to']] },
    { k: 'threshold', label: 'Threshold', kind: 'float', def: 0.25 },
    { k: 'output_topic', label: 'Output topic (Bool)', kind: 'topic', def: '/obstacle_near' },
  ],
  subs: p => [{ topic: p.input_topic, type: p.input_type, key: 'input_topic', typeKey: 'input_type' }],
  pubs: p => [{ topic: p.output_topic, type: 'Bool', key: 'output_topic' }],
  code(n, p, ros) {
    const get = { Range: 'float(msg.range)', LaserScan: 'distance_from(msg, self.p)', Temperature: 'float(msg.temperature)', Float32: 'float(msg.data)', Int32: 'float(msg.data)' }[p.input_type];
    return header(n, this, [imp(p.input_type), imp('Bool'), 'import operator']) + (p.input_type === 'LaserScan' ? DIST_HELPER : '') + `

OPS = {'<': operator.lt, '<=': operator.le, '>': operator.gt, '>=': operator.ge, '==': operator.eq, '!=': operator.ne}


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.op = OPS[p['operator']]
        self.state = None
        self.pub = self.create_publisher(Bool, p['output_topic'], 10)
        self.sub = self.create_subscription(${p.input_type}, p['input_topic'], self.on_msg, ${qos(p.input_type)})
        self.get_logger().info(f"IF {p['input_topic']} {p['operator']} {p['threshold']} THEN {p['output_topic']} = true")

    def on_msg(self, msg):
        value = ${get}
        result = bool(self.op(value, self.p['threshold']))
        if result != self.state:
            self.get_logger().info(f'{value:.3f} -> {result}')
            self.state = result
        self.pub.publish(Bool(data=result))

    def cleanup(self):
        pass
` + MAIN;
  },
});

def({
  type: 'safety_stop', label: 'Safety stop (anti-collision)', cat: 'Logic', icon: 'STOP',
  desc: 'Sits between your controller and the wheels: lets commands through, but blocks driving forward when an obstacle is too close.',
  fields: [
    { k: 'cmd_in', label: 'Commands in (Twist)', kind: 'topic', def: '/cmd_vel_teleop' },
    { k: 'cmd_out', label: 'Commands out to wheels (Twist)', kind: 'topic', def: '/cmd_vel' },
    { k: 'distance_topic', label: 'Distance topic', kind: 'topic', def: '/scan' },
    ...DIST_FIELDS.map(f => f.k === 'input_type' ? { ...f, def: 'LaserScan' } : f),
    { k: 'stop_distance', label: 'Stop when closer than (m)', kind: 'float', def: 0.3 },
    { k: 'sensor_timeout_s', label: 'Block forward if sensor silent for (s)', kind: 'float', def: 1.0 },
  ],
  subs: p => [{ topic: p.cmd_in, type: 'Twist', key: 'cmd_in' }, { topic: p.distance_topic, type: p.input_type, key: 'distance_topic', typeKey: 'input_type' }],
  pubs: p => [{ topic: p.cmd_out, type: 'Twist', key: 'cmd_out' }],
  code(n, p, ros) {
    return header(n, this, [imp('Twist'), ...distImports(p)]) + DIST_HELPER + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.distance = float('inf')
        self.last_distance_time = None
        self.blocked = False
        self.pub = self.create_publisher(Twist, p['cmd_out'], 10)
        self.create_subscription(${p.input_type}, p['distance_topic'], self.on_distance, ${qos(p.input_type)})
        self.create_subscription(Twist, p['cmd_in'], self.on_cmd, 10)
        self.get_logger().info(f"{p['cmd_in']} -> [stop if < {p['stop_distance']} m] -> {p['cmd_out']}")

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def on_distance(self, msg):
        self.distance = distance_from(msg, self.p)
        self.last_distance_time = self.now()

    def on_cmd(self, msg):
        stale = self.last_distance_time is None or self.now() - self.last_distance_time > self.p['sensor_timeout_s']
        danger = stale or self.distance < self.p['stop_distance']
        out = Twist()
        out.angular.z = msg.angular.z
        out.linear.x = msg.linear.x
        if danger and msg.linear.x > 0.0:
            out.linear.x = 0.0
            if not self.blocked:
                reason = 'no distance data' if stale else f'obstacle at {self.distance:.2f} m'
                self.get_logger().warn(f'Forward motion blocked: {reason}')
            self.blocked = True
        else:
            self.blocked = False
        self.pub.publish(out)

    def cleanup(self):
        self.pub.publish(Twist())
` + MAIN;
  },
});

def({
  type: 'avoider', label: 'Autonomous obstacle avoider', cat: 'Logic', icon: 'AUTO',
  desc: 'Drives forward on its own; when an obstacle is close it backs up a little and turns, then goes on. Can be started/stopped by a Bool topic (e.g. a button in toggle mode).',
  fields: [
    { k: 'distance_topic', label: 'Distance topic', kind: 'topic', def: '/distance' },
    ...DIST_FIELDS,
    { k: 'cmd_out', label: 'Velocity out (Twist)', kind: 'topic', def: '/cmd_vel' },
    { k: 'forward_speed', label: 'Forward speed (m/s)', kind: 'float', def: 0.2 },
    { k: 'turn_speed', label: 'Turn speed (rad/s)', kind: 'float', def: 1.5 },
    { k: 'stop_distance', label: 'Obstacle distance (m)', kind: 'float', def: 0.25 },
    { k: 'backup_time_s', label: 'Back up for (s)', kind: 'float', def: 0.4 },
    { k: 'turn_time_s', label: 'Turn for (s)', kind: 'float', def: 0.8 },
    { k: 'use_enable', label: 'Start/stop with a Bool topic', kind: 'bool', def: true, ros: true },
    { k: 'enable_topic', label: 'Enable topic (Bool)', kind: 'topic', def: '/robot_enable', show: p => asBool(p.use_enable) },
  ],
  subs: p => {
    const s = [{ topic: p.distance_topic, type: p.input_type, key: 'distance_topic', typeKey: 'input_type' }];
    if (asBool(p.use_enable)) s.push({ topic: p.enable_topic, type: 'Bool', key: 'enable_topic' });
    return s;
  },
  pubs: p => [{ topic: p.cmd_out, type: 'Twist', key: 'cmd_out' }],
  code(n, p, ros) {
    return header(n, this, [imp('Twist'), imp('Bool'), ...distImports(p)]) + DIST_HELPER + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.enabled = not p['use_enable']
        self.distance = float('inf')
        self.state = 'FORWARD'
        self.state_since = self.now()
        self.turn_dir = 1.0
        self.pub = self.create_publisher(Twist, p['cmd_out'], 10)
        self.create_subscription(${p.input_type}, p['distance_topic'], self.on_distance, ${qos(p.input_type)})
        if p['use_enable']:
            self.create_subscription(Bool, p['enable_topic'], self.on_enable, 10)
            self.get_logger().info(f"Waiting for true on {p['enable_topic']} to start")
        self.timer = self.create_timer(0.05, self.tick)

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def on_distance(self, msg):
        self.distance = distance_from(msg, self.p)

    def on_enable(self, msg):
        if bool(msg.data) != self.enabled:
            self.enabled = bool(msg.data)
            self.get_logger().info('Avoider STARTED' if self.enabled else 'Avoider STOPPED')
            self.set_state('FORWARD')

    def set_state(self, state):
        self.state = state
        self.state_since = self.now()

    def tick(self):
        p = self.p
        out = Twist()
        if self.enabled:
            elapsed = self.now() - self.state_since
            if self.state == 'FORWARD':
                if self.distance < p['stop_distance']:
                    self.turn_dir = -self.turn_dir  # alternate left/right turns
                    self.set_state('BACKUP')
                else:
                    out.linear.x = p['forward_speed']
            elif self.state == 'BACKUP':
                out.linear.x = -0.6 * p['forward_speed']
                if elapsed > p['backup_time_s']:
                    self.set_state('TURN')
            elif self.state == 'TURN':
                out.angular.z = self.turn_dir * p['turn_speed']
                if elapsed > p['turn_time_s']:
                    self.set_state('FORWARD')
        self.pub.publish(out)

    def cleanup(self):
        self.pub.publish(Twist())
` + MAIN;
  },
});

/* ===== Control / comms ===== */
def({
  type: 'teleop', label: 'Keyboard remote control', cat: 'Control', icon: 'KEY', external: 'terminal',
  desc: 'Drive the robot with the keyboard (i, j, k, l…). Runs in its own terminal: ./teleop.sh',
  fields: [
    { k: 'topic', label: 'Publish velocity on', kind: 'topic', def: '/cmd_vel' },
  ],
  apt: ['ros-${ROS_DISTRO}-teleop-twist-keyboard'],
  pubs: p => [{ topic: p.topic, type: 'Twist', key: 'topic' }],
});

def({
  type: 'rosbridge', label: 'Web / phone bridge (rosbridge)', cat: 'Control', icon: 'WEB', external: 'launch',
  desc: 'Opens a WebSocket so web pages, phone apps or Foxglove can read and send topics over Wi-Fi.',
  fields: [
    { k: 'port', label: 'WebSocket port', kind: 'int', def: 9090 },
  ],
  apt: ['ros-${ROS_DISTRO}-rosbridge-suite'],
  launch(n, p) {
    return `        Node(
            package='rosbridge_server',
            executable='rosbridge_websocket',
            name=${pyStr(n.name)},
            output='screen',
            parameters=[{'port': ${toInt(p.port, 9090)}}],
        ),`;
  },
});


/* =====================================================================
   v3 — topic name helper for table-defined ports
   ===================================================================== */
const tn = (p, key, def) => (p && p._t && p._t[key]) || def;
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '_').replace(/^_+|_+$/g, '') || 'x';
const rows = (p, k) => Array.isArray(p[k]) ? p[k] : [];
const pyList = arr => '[\n' + arr.map(o => '    {' + Object.entries(o).map(([k, v]) => `${pyStr(k)}: ${typeof v === 'boolean' ? (v ? 'True' : 'False') : typeof v === 'number' ? (Number.isInteger(v) ? String(v) : pyFloat(v)) : pyStr(v)}`).join(', ') + '},').join('\n') + '\n]';

const SAFE_HELPER = `

def safe(label):
    """Never let one bad value stop the node: log the problem and carry on."""
    def deco(fn):
        def wrapper(self, *args, **kwargs):
            lock = getattr(self, 'lock', None)
            try:
                if lock is None:
                    return fn(self, *args, **kwargs)
                with lock:
                    return fn(self, *args, **kwargs)
            except Exception as exc:  # noqa: BLE001
                self.get_logger().error(f'{label}: {type(exc).__name__}: {exc}', throttle_duration_sec=2.0)
                return None
        return wrapper
    return deco
`;

/* ===================== Industrial: Modbus TCP / RTU ===================== */
const MB_TYPES = [['int16', 'int16'], ['uint16', 'uint16'], ['int32', 'int32 (2 regs)'], ['uint32', 'uint32 (2 regs)'], ['float32', 'float32 (2 regs)'], ['bool', 'bool']];
def({
  type: 'modbus', label: 'Modbus TCP / RTU (PLC, VFD, meter)', cat: 'Industrial', icon: 'MB',
  desc: 'Polls a Modbus device (PLC, drive, energy meter, remote I/O) and publishes each point as a topic. Writable points get a /set topic. Works over Ethernet (TCP) or RS-485 (RTU).',
  fields: [
    { k: 'mode', label: 'Connection', kind: 'select', def: 'tcp', options: [['tcp', 'Modbus TCP (Ethernet)'], ['rtu', 'Modbus RTU (RS-485 / USB adapter)']] },
    { k: 'host', label: 'Device IP address', kind: 'text', def: '192.168.1.10', show: p => p.mode === 'tcp' },
    { k: 'tcp_port', label: 'TCP port', kind: 'int', def: 502, show: p => p.mode === 'tcp' },
    { k: 'serial_port', label: 'Serial port', kind: 'text', def: '/dev/ttyUSB0', show: p => p.mode === 'rtu' },
    { k: 'baud', label: 'Baud rate', kind: 'selectInt', def: 19200, options: [[9600, '9600'], [19200, '19200'], [38400, '38400'], [57600, '57600'], [115200, '115200']], show: p => p.mode === 'rtu' },
    { k: 'parity', label: 'Parity', kind: 'select', def: 'E', options: [['N', 'None'], ['E', 'Even'], ['O', 'Odd']], show: p => p.mode === 'rtu' },
    { k: 'unit_id', label: 'Unit / slave id', kind: 'int', def: 1 },
    { k: 'poll_hz', label: 'Polls per second', kind: 'float', def: 5 },
    { k: 'timeout_s', label: 'Timeout (s)', kind: 'float', def: 0.5 },
    { k: 'word_order', label: '32-bit word order', kind: 'select', def: 'big', options: [['big', 'High word first (most PLCs)'], ['little', 'Low word first (swapped)']] },
    { k: 'points', label: 'Points (registers / coils)', kind: 'table', ros: false, columns: [
      { k: 'name', label: 'Name', kind: 'text', def: 'value' },
      { k: 'area', label: 'Area', kind: 'select', def: 'holding', options: [['holding', 'Holding reg (4x)'], ['input', 'Input reg (3x)'], ['coil', 'Coil (0x)'], ['discrete', 'Discrete in (1x)']] },
      { k: 'address', label: 'Address (0-based)', kind: 'int', def: 0 },
      { k: 'dtype', label: 'Type', kind: 'select', def: 'uint16', options: MB_TYPES },
      { k: 'scale', label: 'Scale', kind: 'float', def: 1 },
      { k: 'write', label: 'Writable', kind: 'bool', def: false },
    ], def: [
      { name: 'speed', area: 'holding', address: 0, dtype: 'uint16', scale: 0.1, write: false },
      { name: 'part_count', area: 'holding', address: 1, dtype: 'uint32', scale: 1, write: false },
      { name: 'run', area: 'coil', address: 0, dtype: 'bool', scale: 1, write: true },
    ] },
  ],
  py: ['serial'],
  pubs: p => rows(p, 'points').map(r => ({ topic: tn(p, 'pt:' + slug(r.name), `/${p._name || 'modbus'}/${slug(r.name)}`), type: (r.dtype === 'bool' || r.area === 'coil' || r.area === 'discrete') ? 'Bool' : 'Float64', key: 'pt:' + slug(r.name) }))
    .concat([{ topic: tn(p, 'connected', `/${p._name || 'modbus'}/connected`), type: 'Bool', key: 'connected' }]),
  subs: p => rows(p, 'points').filter(r => asBool(r.write)).map(r => ({ topic: tn(p, 'set:' + slug(r.name), `/${p._name || 'modbus'}/${slug(r.name)}/set`), type: (r.dtype === 'bool' || r.area === 'coil') ? 'Bool' : 'Float64', key: 'set:' + slug(r.name) })),
  check(n, p, add) {
    const names = new Set();
    rows(p, 'points').forEach(r => {
      if (!/^[a-z][a-z0-9_]*$/.test(slug(r.name))) add('error', `${n.name}: point name "${r.name}" is not valid.`);
      if (names.has(slug(r.name))) add('error', `${n.name}: two points are called "${r.name}".`);
      names.add(slug(r.name));
      if (asBool(r.write) && (r.area === 'input' || r.area === 'discrete')) add('error', `${n.name}: point "${r.name}" is in a read-only area (${r.area}).`);
      if ((r.area === 'coil' || r.area === 'discrete') && r.dtype !== 'bool') add('warn', `${n.name}: point "${r.name}" is a ${r.area}: it will be read as bool.`);
      if (!Number.isFinite(parseFloat(r.address)) || r.address < 0 || r.address > 65535) add('error', `${n.name}: point "${r.name}" needs an address 0..65535.`);
    });
    if (!rows(p, 'points').length) add('warn', `${n.name}: add at least one point to read.`);
  },
  code(n, p, ros) {
    const pts = rows(p, 'points').map(r => {
      const s = slug(r.name); const isBool = r.dtype === 'bool' || r.area === 'coil' || r.area === 'discrete';
      return { name: s, area: r.area, address: toInt(r.address, 0), dtype: isBool ? 'bool' : r.dtype, scale: toNum(r.scale, 1), write: asBool(r.write),
        topic: tn(p, 'pt:' + s, `/${n.name}/${s}`), set_topic: tn(p, 'set:' + s, `/${n.name}/${s}/set`) };
    });
    return header(n, this, [imp('Bool'), 'from std_msgs.msg import Float64', 'import socket', 'import struct', 'try:\n    import serial\nexcept ImportError:  # pragma: no cover\n    serial = None']) + SAFE_HELPER + `

POINTS = ${pyList(pts)}
NREG = {'int16': 1, 'uint16': 1, 'int32': 2, 'uint32': 2, 'float32': 2, 'bool': 1}
FUNC = {'coil': 1, 'discrete': 2, 'holding': 3, 'input': 4}


class ModbusError(Exception):
    \"\"\"Communication problem (timeout, closed socket, bad CRC): the device is not reachable.\"\"\"


class ModbusDeviceException(Exception):
    \"\"\"The device answered with a Modbus exception (bad address…): it is online.\"\"\"


def crc16(data):
    crc = 0xFFFF
    for byte in data:
        crc ^= byte
        for _ in range(8):
            crc = (crc >> 1) ^ 0xA001 if crc & 1 else crc >> 1
    return crc


class ModbusClient:
    """Small dependency-free Modbus master (TCP and RTU), functions 1-6 and 16."""

    def __init__(self, mode, host, port, serial_port, baud, parity, unit, timeout):
        self.mode, self.host, self.port = mode, host, port
        self.serial_port, self.baud, self.parity = serial_port, baud, parity
        self.unit, self.timeout = unit, timeout
        self.sock = None
        self.ser = None
        self.tid = 0

    @property
    def connected(self):
        return self.sock is not None or self.ser is not None

    def connect(self):
        if self.mode == 'tcp':
            self.sock = socket.create_connection((self.host, self.port), timeout=self.timeout)
            self.sock.settimeout(self.timeout)
        else:
            if serial is None:
                raise ModbusError('pyserial is not installed')
            self.ser = serial.Serial(self.serial_port, self.baud, parity=self.parity, stopbits=1, bytesize=8, timeout=self.timeout)

    def close(self):
        for handle in (self.sock, self.ser):
            try:
                if handle is not None:
                    handle.close()
            except OSError:
                pass
        self.sock = None
        self.ser = None

    def _recv(self, count):
        buf = b''
        while len(buf) < count:
            chunk = self.sock.recv(count - len(buf))
            if not chunk:
                raise ModbusError('connection closed by device')
            buf += chunk
        return buf

    def request(self, pdu):
        if not self.connected:
            self.connect()
        try:
            if self.mode == 'tcp':
                self.tid = (self.tid + 1) & 0xFFFF
                self.sock.sendall(struct.pack('>HHHB', self.tid, 0, len(pdu) + 1, self.unit) + pdu)
                tid, _proto, length, _unit = struct.unpack('>HHHB', self._recv(7))
                body = self._recv(length - 1)
                if tid != self.tid:
                    raise ModbusError('transaction id mismatch')
            else:
                frame = bytes([self.unit]) + pdu
                frame += struct.pack('<H', crc16(frame))
                self.ser.reset_input_buffer()
                self.ser.write(frame)
                head = self.ser.read(2)
                if len(head) < 2:
                    raise ModbusError('no answer (timeout) — check wiring A/B, baud, parity and unit id')
                fc = head[1]
                if fc & 0x80:
                    rest = self.ser.read(3)
                elif fc in (1, 2, 3, 4):
                    count = self.ser.read(1)
                    rest = count + self.ser.read(count[0] + 2) if count else b''
                else:
                    rest = self.ser.read(6)
                raw = head + rest
                if len(raw) < 5 or crc16(raw[:-2]) != struct.unpack('<H', raw[-2:])[0]:
                    raise ModbusError('bad CRC or short frame')
                body = raw[1:-2]
        except (OSError, ModbusError):
            self.close()
            raise
        if body[0] & 0x80:
            names = {1: 'illegal function', 2: 'illegal data address', 3: 'illegal data value', 4: 'device failure', 6: 'device busy'}
            raise ModbusDeviceException(f'device exception {body[1]} ({names.get(body[1], "unknown")}) for function {body[0] & 0x7F}')
        return body

    def read(self, area, address, count):
        fc = FUNC[area]
        body = self.request(struct.pack('>BHH', fc, address, count))
        data = body[2:2 + body[1]]
        if fc in (1, 2):
            return [bool((data[i // 8] >> (i % 8)) & 1) for i in range(count)]
        return list(struct.unpack('>' + 'H' * count, data[:2 * count]))

    def write_coil(self, address, value):
        self.request(struct.pack('>BHH', 5, address, 0xFF00 if value else 0x0000))

    def write_registers(self, address, regs):
        if len(regs) == 1:
            self.request(struct.pack('>BHH', 6, address, regs[0]))
        else:
            self.request(struct.pack('>BHHB', 16, address, len(regs), 2 * len(regs)) + struct.pack('>' + 'H' * len(regs), *regs))


def decode(regs, dtype, word_order):
    if dtype in ('int16', 'uint16', 'bool'):
        value = regs[0]
        return value - 65536 if dtype == 'int16' and value > 32767 else value
    if word_order == 'little':
        regs = regs[::-1]
    raw = struct.pack('>HH', regs[0], regs[1])
    return struct.unpack({'int32': '>i', 'uint32': '>I', 'float32': '>f'}[dtype], raw)[0]


def encode(value, dtype, word_order):
    if dtype in ('int16', 'uint16', 'bool'):
        return [int(round(value)) & 0xFFFF]
    raw = struct.pack({'int32': '>i', 'uint32': '>I', 'float32': '>f'}[dtype], float(value) if dtype == 'float32' else int(round(value)))
    regs = list(struct.unpack('>HH', raw))
    return regs[::-1] if word_order == 'little' else regs


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.client = ModbusClient(p['mode'], p['host'], p['tcp_port'], p['serial_port'], p['baud'], p['parity'], p['unit_id'], p['timeout_s'])
        self.sim_values = {}
        self.backoff_until = 0.0
        self.was_connected = None
        self.pubs = {}
        for pt in POINTS:
            self.pubs[pt['name']] = self.create_publisher(Bool if pt['dtype'] == 'bool' else Float64, pt['topic'], 10)
            if pt['write']:
                self.create_subscription(Bool if pt['dtype'] == 'bool' else Float64, pt['set_topic'],
                                         lambda msg, pt=pt: self.on_write(pt, msg), 10)
        self.conn_pub = self.create_publisher(Bool, ${pyStr(tn(p, 'connected', `/${n.name}/connected`))}, 10)
        self.timer = self.create_timer(1.0 / max(p['poll_hz'], 0.01), self.poll)
        target = f"{p['host']}:{p['tcp_port']}" if p['mode'] == 'tcp' else f"{p['serial_port']} @ {p['baud']} {p['parity']}"
        self.get_logger().info(f"Modbus {p['mode'].upper()} {target}, unit {p['unit_id']}, {len(POINTS)} points")

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def read_point(self, pt):
        if SIMULATION:
            if pt['name'] in self.sim_values:
                return self.sim_values[pt['name']]
            t = self.now()
            return (int(t) % 2 == 0) if pt['dtype'] == 'bool' else round(50 + 40 * math.sin(t / 5 + pt['address']), 2) / pt['scale']
        regs = self.client.read(pt['area'], pt['address'], NREG[pt['dtype']])
        if pt['area'] in ('coil', 'discrete'):
            return bool(regs[0])
        return decode(regs, pt['dtype'], self.p['word_order'])

    def poll(self):
        if not SIMULATION and self.now() < self.backoff_until:
            return
        ok = True
        for pt in POINTS:
            try:
                raw = self.read_point(pt)
            except ModbusDeviceException as exc:
                self.get_logger().error(f"read {pt['name']} ({pt['area']} {pt['address']}): {exc} — check the address map", throttle_duration_sec=10.0)
                continue
            except Exception as exc:  # noqa: BLE001
                ok = False
                self.get_logger().error(f"read {pt['name']} ({pt['area']} {pt['address']}): {exc}", throttle_duration_sec=5.0)
                if not self.client.connected:
                    self.backoff_until = self.now() + 2.0
                    break
                continue
            if pt['dtype'] == 'bool':
                self.pubs[pt['name']].publish(Bool(data=bool(raw)))
            else:
                self.pubs[pt['name']].publish(Float64(data=float(raw) * pt['scale']))
        if ok != self.was_connected:
            self.get_logger().info('Device connected' if ok else 'Device not answering — retrying every 2 s')
            self.was_connected = ok
        self.conn_pub.publish(Bool(data=ok))

    @safe('modbus write')
    def on_write(self, pt, msg):
        if pt['dtype'] == 'bool':
            value = bool(msg.data)
        else:
            value = float(msg.data) / (pt['scale'] or 1.0)
        if SIMULATION:
            self.sim_values[pt['name']] = value
        elif pt['area'] == 'coil':
            self.client.write_coil(pt['address'], value)
        else:
            self.client.write_registers(pt['address'], encode(value, pt['dtype'], self.p['word_order']))
        self.get_logger().info(f"write {pt['name']} = {msg.data}")

    def cleanup(self):
        self.client.close()
` + MAIN;
  },
});

/* ===================== Industrial: CAN bus (SocketCAN) ===================== */
def({
  type: 'can_bus', label: 'CAN bus (SocketCAN)', cat: 'Industrial', icon: 'CAN',
  desc: 'Reads and writes CAN signals (MCP2515 HAT, USB-CAN adapter). Each received signal becomes a topic; each signal to send listens to a /set topic. Uses the Linux kernel CAN driver, no extra library.',
  fields: [
    { k: 'interface', label: 'CAN interface', kind: 'text', def: 'can0' },
    { k: 'bitrate', label: 'Bitrate (used by can_setup.sh)', kind: 'selectInt', def: 500000, ros: false, options: [[125000, '125 kbit/s'], [250000, '250 kbit/s'], [500000, '500 kbit/s'], [1000000, '1 Mbit/s']] },
    { k: 'hat', label: 'CAN hardware', kind: 'select', def: 'usb', ros: false, options: [['usb', 'USB-CAN adapter (gs_usb, PCAN…)'], ['mcp2515_16', 'MCP2515 HAT, 16 MHz crystal'], ['mcp2515_8', 'MCP2515 HAT, 8 MHz crystal']] },
    { k: 'signals', label: 'Signals', kind: 'table', ros: false, columns: [
      { k: 'name', label: 'Name', kind: 'text', def: 'signal' },
      { k: 'dir', label: 'Direction', kind: 'select', def: 'rx', options: [['rx', 'Receive'], ['tx', 'Send']] },
      { k: 'can_id', label: 'CAN id (hex)', kind: 'text', def: '0x100' },
      { k: 'extended', label: '29-bit id', kind: 'bool', def: false },
      { k: 'start', label: 'Start byte', kind: 'int', def: 0 },
      { k: 'length', label: 'Bytes', kind: 'selectInt', def: 2, options: [[1, '1'], [2, '2'], [4, '4']] },
      { k: 'dtype', label: 'Type', kind: 'select', def: 'unsigned', options: [['unsigned', 'unsigned'], ['signed', 'signed'], ['float32', 'float32 (4 bytes)']] },
      { k: 'endian', label: 'Byte order', kind: 'select', def: 'little', options: [['little', 'Intel (little)'], ['big', 'Motorola (big)']] },
      { k: 'scale', label: 'Scale', kind: 'float', def: 1 },
      { k: 'offset', label: 'Offset', kind: 'float', def: 0 },
      { k: 'period_ms', label: 'Send every (ms, 0 = on change)', kind: 'int', def: 0 },
    ], def: [
      { name: 'motor_rpm', dir: 'rx', can_id: '0x181', extended: false, start: 0, length: 2, dtype: 'unsigned', endian: 'little', scale: 1, offset: 0, period_ms: 0 },
      { name: 'motor_temp', dir: 'rx', can_id: '0x181', extended: false, start: 2, length: 1, dtype: 'signed', endian: 'little', scale: 1, offset: -40, period_ms: 0 },
      { name: 'target_rpm', dir: 'tx', can_id: '0x201', extended: false, start: 0, length: 2, dtype: 'unsigned', endian: 'little', scale: 1, offset: 0, period_ms: 100 },
    ] },
  ],
  pubs: p => rows(p, 'signals').filter(r => r.dir !== 'tx').map(r => ({ topic: tn(p, 'rx:' + slug(r.name), `/${p._name || 'can'}/${slug(r.name)}`), type: 'Float64', key: 'rx:' + slug(r.name) })),
  subs: p => rows(p, 'signals').filter(r => r.dir === 'tx').map(r => ({ topic: tn(p, 'tx:' + slug(r.name), `/${p._name || 'can'}/${slug(r.name)}/set`), type: 'Float64', key: 'tx:' + slug(r.name) })),
  check(n, p, add) {
    rows(p, 'signals').forEach(r => {
      if (!/^(0x)?[0-9a-fA-F]+$/.test(String(r.can_id).trim())) add('error', `${n.name}: signal "${r.name}" has an invalid CAN id "${r.can_id}".`);
      const len = r.dtype === 'float32' ? 4 : toInt(r.length, 2);
      if (toInt(r.start, 0) + len > 8) add('error', `${n.name}: signal "${r.name}" does not fit in 8 data bytes.`);
    });
  },
  code(n, p, ros) {
    const sig = rows(p, 'signals').map(r => {
      const s = slug(r.name);
      return { name: s, dir: r.dir === 'tx' ? 'tx' : 'rx', can_id: parseInt(String(r.can_id).trim(), 16) || 0, extended: asBool(r.extended), start: toInt(r.start, 0),
        length: r.dtype === 'float32' ? 4 : toInt(r.length, 2), dtype: r.dtype, endian: r.endian === 'big' ? 'big' : 'little', scale: toNum(r.scale, 1), offset: toNum(r.offset, 0),
        period_ms: toInt(r.period_ms, 0), topic: r.dir === 'tx' ? tn(p, 'tx:' + s, `/${n.name}/${s}/set`) : tn(p, 'rx:' + s, `/${n.name}/${s}`) };
    });
    return header(n, this, ['from std_msgs.msg import Float64', 'import socket', 'import struct', 'import threading']) + `

SIGNALS = ${pyList(sig)}
CAN_EFF_FLAG = 0x80000000
FRAME = struct.Struct('=IB3x8s')


def decode(sig, data):
    chunk = bytes(data[sig['start']:sig['start'] + sig['length']])
    if sig['dtype'] == 'float32':
        raw = struct.unpack('<f' if sig['endian'] == 'little' else '>f', chunk)[0]
    else:
        raw = int.from_bytes(chunk, sig['endian'], signed=sig['dtype'] == 'signed')
    return raw * sig['scale'] + sig['offset']


def encode(sig, value, buf):
    raw = (value - sig['offset']) / (sig['scale'] or 1.0)
    if sig['dtype'] == 'float32':
        chunk = struct.pack('<f' if sig['endian'] == 'little' else '>f', raw)
    else:
        bits = 8 * sig['length']
        signed = sig['dtype'] == 'signed'
        lo, hi = (-(1 << (bits - 1)), (1 << (bits - 1)) - 1) if signed else (0, (1 << bits) - 1)
        chunk = int(min(max(round(raw), lo), hi)).to_bytes(sig['length'], sig['endian'], signed=signed)
    buf[sig['start']:sig['start'] + sig['length']] = chunk


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.sock = None
        self.running = True
        self.rx = {}
        self.pubs = {}
        self.tx_frames = {}
        for sig in SIGNALS:
            key = (sig['can_id'], sig['extended'])
            if sig['dir'] == 'rx':
                self.pubs[sig['name']] = self.create_publisher(Float64, sig['topic'], 10)
                self.rx.setdefault(key, []).append(sig)
            else:
                self.tx_frames.setdefault(key, bytearray(8))
                self.create_subscription(Float64, sig['topic'], lambda msg, sig=sig: self.on_set(sig, msg), 10)
        periods = {}
        for sig in SIGNALS:
            if sig['dir'] == 'tx' and sig['period_ms'] > 0:
                key = (sig['can_id'], sig['extended'])
                periods[key] = min(periods.get(key, sig['period_ms']), sig['period_ms'])
        for key, period_ms in periods.items():  # one timer per frame, even if several signals share it
            self.create_timer(period_ms / 1000.0, lambda key=key: self.send(key))
        self.open()
        self.thread = threading.Thread(target=self.reader, daemon=True)
        self.thread.start()
        self.get_logger().info(f"CAN {p['interface']}: {len(SIGNALS)} signals")

    def open(self):
        if SIMULATION:
            return
        try:
            sock = socket.socket(socket.AF_CAN, socket.SOCK_RAW, socket.CAN_RAW)
            sock.bind((self.p['interface'],))
            sock.settimeout(0.5)
            self.sock = sock
            self.get_logger().info(f"Listening on {self.p['interface']}")
        except OSError as exc:
            self.sock = None
            self.get_logger().error(f"Cannot open {self.p['interface']} ({exc}). Run ./can_setup.sh, check: ip link show {self.p['interface']}",
                                    throttle_duration_sec=10.0)

    def reader(self):
        t = 0.0
        while self.running:
            if SIMULATION:
                time.sleep(0.1)
                t += 0.1
                for (can_id, ext), sigs in self.rx.items():
                    buf = bytearray(8)
                    for sig in sigs:
                        encode(sig, 50 + 30 * math.sin(t + sig['start']), buf)
                    self.dispatch(can_id, ext, buf)
                continue
            if self.sock is None:
                time.sleep(2.0)
                self.open()
                continue
            try:
                frame = self.sock.recv(FRAME.size)
            except socket.timeout:
                continue
            except OSError as exc:
                self.get_logger().error(f'CAN read error: {exc}', throttle_duration_sec=5.0)
                self.sock = None
                continue
            can_id, dlc, data = FRAME.unpack(frame)
            ext = bool(can_id & CAN_EFF_FLAG)
            self.dispatch(can_id & 0x1FFFFFFF, ext, data[:dlc] + bytes(8 - dlc))

    def dispatch(self, can_id, ext, data):
        for sig in self.rx.get((can_id, ext), []):
            try:
                self.pubs[sig['name']].publish(Float64(data=float(decode(sig, data))))
            except Exception as exc:  # noqa: BLE001
                self.get_logger().error(f"decode {sig['name']}: {exc}", throttle_duration_sec=5.0)

    def on_set(self, sig, msg):
        key = (sig['can_id'], sig['extended'])
        encode(sig, float(msg.data), self.tx_frames[key])
        if not any(s['period_ms'] > 0 for s in SIGNALS if (s['can_id'], s['extended']) == key and s['dir'] == 'tx'):
            self.send(key)

    def send(self, key):
        can_id, ext = key
        data = bytes(self.tx_frames[key])
        if SIMULATION:
            self.get_logger().debug(f'TX {can_id:#x} {data.hex()}')
            return
        if self.sock is None:
            return
        try:
            self.sock.send(FRAME.pack(can_id | (CAN_EFF_FLAG if ext else 0), 8, data))
        except OSError as exc:
            self.get_logger().error(f'CAN send {can_id:#x}: {exc}', throttle_duration_sec=5.0)

    def cleanup(self):
        self.running = False
        if self.sock is not None:
            self.sock.close()
` + MAIN.replace('import os', '');
  },
});

/* ===================== Industrial: serial line device ===================== */
def({
  type: 'serial_line', label: 'Serial device (RS-232 / USB, text)', cat: 'Industrial', icon: 'SER',
  desc: 'Talks to any device that sends text lines over a serial port (scales, barcode readers, sensors, GPS, microcontrollers). Received lines are published; text sent to the tx topic is written to the device.',
  fields: [
    { k: 'port', label: 'Serial port', kind: 'text', def: '/dev/ttyUSB0' },
    { k: 'baud', label: 'Baud rate', kind: 'selectInt', def: 9600, options: [[4800, '4800'], [9600, '9600'], [19200, '19200'], [38400, '38400'], [57600, '57600'], [115200, '115200']] },
    { k: 'newline', label: 'Line ending', kind: 'select', def: 'crlf', options: [['lf', '\\n (LF)'], ['crlf', '\\r\\n (CR LF)'], ['cr', '\\r (CR)']] },
    { k: 'parse_number', label: 'Also publish the first number found in each line', kind: 'bool', def: true, ros: false },
  ],
  py: ['serial'],
  pubs: p => [{ topic: tn(p, 'rx', `/${p._name || 'serial'}/rx`), type: 'String', key: 'rx' }].concat(asBool(p.parse_number) ? [{ topic: tn(p, 'value', `/${p._name || 'serial'}/value`), type: 'Float64', key: 'value' }] : []),
  subs: p => [{ topic: tn(p, 'tx', `/${p._name || 'serial'}/tx`), type: 'String', key: 'tx' }],
  code(n, p, ros) {
    return header(n, this, [imp('String'), 'from std_msgs.msg import Float64', 'import re', 'import threading', 'try:\n    import serial\nexcept ImportError:  # pragma: no cover\n    serial = None']) + `

NUMBER = re.compile(r'[-+]?\\d+(?:[.,]\\d+)?')
ENDINGS = {'lf': '\\n', 'crlf': '\\r\\n', 'cr': '\\r'}


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.ser = None
        self.running = True
        self.rx_pub = self.create_publisher(String, ${pyStr(tn(p, 'rx', `/${n.name}/rx`))}, 10)
        self.value_pub = ${asBool(p.parse_number) ? `self.create_publisher(Float64, ${pyStr(tn(p, 'value', `/${n.name}/value`))}, 10)` : 'None'}
        self.create_subscription(String, ${pyStr(tn(p, 'tx', `/${n.name}/tx`))}, self.on_tx, 10)
        self.thread = threading.Thread(target=self.reader, daemon=True)
        self.thread.start()

    def open(self):
        if serial is None:
            self.get_logger().error('pyserial (python3-serial) is not installed', throttle_duration_sec=30.0)
            return
        try:
            self.ser = serial.Serial(self.p['port'], self.p['baud'], timeout=0.5)
            self.get_logger().info(f"Connected to {self.p['port']} @ {self.p['baud']}")
        except (serial.SerialException, OSError) as exc:
            self.ser = None
            self.get_logger().error(f"Cannot open {self.p['port']} ({exc}). Retrying...", throttle_duration_sec=10.0)

    def publish_line(self, line):
        self.rx_pub.publish(String(data=line))
        if self.value_pub is not None:
            match = NUMBER.search(line)
            if match:
                self.value_pub.publish(Float64(data=float(match.group(0).replace(',', '.'))))

    def reader(self):
        buf = b''
        count = 0
        while self.running:
            if SIMULATION:
                time.sleep(1.0)
                count += 1
                self.publish_line(f'SIM {count} weight={20 + 5 * math.sin(count / 3):.2f} kg')
                continue
            if self.ser is None:
                self.open()
                if self.ser is None:
                    time.sleep(2.0)
                continue
            try:
                buf += self.ser.read(256)
            except (serial.SerialException, OSError) as exc:
                self.get_logger().error(f'Serial read error: {exc}', throttle_duration_sec=5.0)
                self.ser = None
                continue
            buf = buf.replace(b'\\r\\n', b'\\n').replace(b'\\r', b'\\n')
            while b'\\n' in buf:
                raw, buf = buf.split(b'\\n', 1)
                line = raw.decode('utf-8', errors='replace').strip()
                if line:
                    self.publish_line(line)

    def on_tx(self, msg):
        data = (msg.data + ENDINGS[self.p['newline']]).encode('utf-8')
        if SIMULATION:
            self.publish_line(f'ECHO {msg.data}')
            return
        if self.ser is None:
            self.get_logger().warn('Not connected: text not sent', throttle_duration_sec=5.0)
            return
        try:
            self.ser.write(data)
        except (serial.SerialException, OSError) as exc:
            self.get_logger().error(f'Serial write error: {exc}', throttle_duration_sec=5.0)
            self.ser = None

    def cleanup(self):
        self.running = False
        if self.ser is not None:
            self.ser.close()
` + MAIN;
  },
});

/* ===================== Industrial: MQTT bridge ===================== */
const MQ_TYPES = [['String', 'Text (String)'], ['Float64', 'Decimal (Float64)'], ['Int32', 'Integer (Int32)'], ['Bool', 'True/False (Bool)']];
def({
  type: 'mqtt', label: 'MQTT bridge (SCADA / cloud / IoT)', cat: 'Industrial', icon: 'MQ',
  desc: 'Connects ROS topics to an MQTT broker (Mosquitto, HiveMQ, Node-RED, SCADA, cloud IoT). Each row maps one ROS topic to one MQTT topic, in either direction.',
  fields: [
    { k: 'host', label: 'Broker address', kind: 'text', def: 'localhost' },
    { k: 'port', label: 'Broker port', kind: 'int', def: 1883 },
    { k: 'username', label: 'Username (empty = none)', kind: 'text', def: '' },
    { k: 'password', label: 'Password (better: leave empty and set MQTT_PASSWORD on the Pi)', kind: 'text', def: '', help: 'Stored in plain text in params.yaml. For production, leave empty and add  Environment=MQTT_PASSWORD=…  to the systemd service, or export it before ./run.sh.' },
    { k: 'client_id', label: 'Client id', kind: 'text', def: 'ros2_robot' },
    { k: 'qos', label: 'MQTT QoS', kind: 'selectInt', def: 1, options: [[0, '0 — at most once'], [1, '1 — at least once'], [2, '2 — exactly once']] },
    { k: 'json', label: 'JSON payload {"value": …, "ts": …}', kind: 'bool', def: true },
    { k: 'retain', label: 'Retain published values', kind: 'bool', def: false },
    { k: 'map', label: 'Topic mapping', kind: 'table', ros: false, columns: [
      { k: 'dir', label: 'Direction', kind: 'select', def: 'to_mqtt', options: [['to_mqtt', 'ROS → MQTT'], ['to_ros', 'MQTT → ROS']] },
      { k: 'mqtt_topic', label: 'MQTT topic', kind: 'text', def: 'factory/line1/value' },
      { k: 'name', label: 'ROS port name', kind: 'text', def: 'value' },
      { k: 'ros_type', label: 'ROS type', kind: 'select', def: 'Float64', options: MQ_TYPES },
    ], def: [
      { dir: 'to_mqtt', mqtt_topic: 'factory/line1/status', name: 'status', ros_type: 'String' },
      { dir: 'to_ros', mqtt_topic: 'factory/line1/command', name: 'command', ros_type: 'String' },
    ] },
  ],
  py: ['mqtt'],
  pubs: p => rows(p, 'map').filter(r => r.dir === 'to_ros').map(r => ({ topic: tn(p, 'in:' + slug(r.name), `/${p._name || 'mqtt'}/${slug(r.name)}`), type: r.ros_type, key: 'in:' + slug(r.name) })),
  subs: p => rows(p, 'map').filter(r => r.dir !== 'to_ros').map(r => ({ topic: tn(p, 'out:' + slug(r.name), `/${p._name || 'mqtt'}/${slug(r.name)}`), type: r.ros_type, key: 'out:' + slug(r.name) })),
  check(n, p, add) {
    const seen = new Set();
    rows(p, 'map').forEach(r => { const k = r.dir + slug(r.name); if (seen.has(k)) add('error', `${n.name}: two rows use the port name "${r.name}".`); seen.add(k); if (!String(r.mqtt_topic).trim() || /[#+]/.test(r.dir === 'to_mqtt' ? r.mqtt_topic : '')) add('error', `${n.name}: MQTT topic "${r.mqtt_topic}" is not valid for publishing.`); });
  },
  code(n, p, ros) {
    const m = rows(p, 'map').map(r => ({ dir: r.dir === 'to_ros' ? 'to_ros' : 'to_mqtt', mqtt_topic: String(r.mqtt_topic).trim(), ros_type: r.ros_type,
      ros_topic: r.dir === 'to_ros' ? tn(p, 'in:' + slug(r.name), `/${n.name}/${slug(r.name)}`) : tn(p, 'out:' + slug(r.name), `/${n.name}/${slug(r.name)}`) }));
    return header(n, this, ['from std_msgs.msg import Bool, Float64, Int32, String', 'import json', 'try:\n    import paho.mqtt.client as mqtt\nexcept ImportError:  # pragma: no cover\n    mqtt = None']) + `

MAP = ${pyList(m)}
TYPES = {'String': String, 'Float64': Float64, 'Int32': Int32, 'Bool': Bool}
CAST = {'String': str, 'Float64': float, 'Int32': lambda v: int(float(v)), 'Bool': lambda v: str(v).strip().lower() in ('1', 'true', 'on', 'yes')}


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.client = None
        self.pubs = {}
        for row in MAP:
            if row['dir'] == 'to_ros':
                self.pubs[row['mqtt_topic']] = (self.create_publisher(TYPES[row['ros_type']], row['ros_topic'], 10), row)
            else:
                self.create_subscription(TYPES[row['ros_type']], row['ros_topic'], lambda msg, row=row: self.to_mqtt(row, msg), 10)
        if SIMULATION:
            self.get_logger().info('Simulation: MQTT messages are only logged')
        elif mqtt is None:
            self.get_logger().error('paho-mqtt is not installed (python3-paho-mqtt)')
        else:
            self.connect()

    def connect(self):
        try:
            self.client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2, client_id=self.p['client_id'])
        except AttributeError:  # paho-mqtt 1.x
            self.client = mqtt.Client(client_id=self.p['client_id'])
        password = self.p['password'] or os.environ.get('MQTT_PASSWORD', '')
        if self.p['username']:
            self.client.username_pw_set(self.p['username'], password or None)
        self.client.on_message = self.on_mqtt
        self.client.on_connect = self.on_connect
        self.client.reconnect_delay_set(min_delay=1, max_delay=30)
        self.client.connect_async(self.p['host'], self.p['port'], keepalive=30)
        self.client.loop_start()
        self.get_logger().info(f"MQTT broker {self.p['host']}:{self.p['port']} ({len(MAP)} mappings)")

    def on_connect(self, client, userdata, flags, reason_code, properties=None):
        self.get_logger().info(f'MQTT connected ({reason_code})')
        for row in MAP:
            if row['dir'] == 'to_ros':
                client.subscribe(row['mqtt_topic'], qos=self.p['qos'])

    def on_mqtt(self, client, userdata, message):
        entry = self.pubs.get(message.topic)
        if entry is None:
            return
        pub, row = entry
        try:
            text = message.payload.decode('utf-8')
            value = json.loads(text).get('value') if self.p['json'] and text.strip().startswith('{') else text
            pub.publish(TYPES[row['ros_type']](data=CAST[row['ros_type']](value)))
        except Exception as exc:  # noqa: BLE001
            self.get_logger().error(f'Bad MQTT payload on {message.topic}: {exc}', throttle_duration_sec=5.0)

    def to_mqtt(self, row, msg):
        payload = json.dumps({'value': msg.data, 'ts': time.time()}) if self.p['json'] else str(msg.data)
        if SIMULATION or self.client is None:
            self.get_logger().info(f"MQTT {row['mqtt_topic']} <- {payload}", throttle_duration_sec=1.0)
            return
        self.client.publish(row['mqtt_topic'], payload, qos=self.p['qos'], retain=self.p['retain'])

    def cleanup(self):
        if self.client is not None:
            self.client.loop_stop()
            self.client.disconnect()
` + MAIN;
  },
});

/* ===================== Analog input ADS1115 ===================== */
const ADS_GAIN = { '6.144': 0x0000, '4.096': 0x0200, '2.048': 0x0400, '1.024': 0x0600, '0.512': 0x0800, '0.256': 0x0A00 };
def({
  type: 'ads1115', label: 'Analog inputs ADS1115 (0-10 V, 4-20 mA)', cat: 'Industrial', icon: 'ADC', hw: true, i2c: true,
  desc: 'Reads up to 4 analog channels from an ADS1115 (I2C) and publishes scaled values, e.g. a 4-20 mA pressure sensor through a 250 Ω shunt (1-5 V → 0-10 bar).',
  warn: 'The ADS1115 inputs must stay between GND and VDD (3.3 V). Use a divider for 0-10 V signals and a shunt resistor for 4-20 mA loops.',
  fields: [
    { k: 'i2c_bus', label: 'I2C bus', kind: 'int', def: 1 },
    { k: 'address', label: 'I2C address', kind: 'selectInt', def: 72, options: [[72, '0x48 (ADDR→GND)'], [73, '0x49 (ADDR→VDD)'], [74, '0x4A (ADDR→SDA)'], [75, '0x4B (ADDR→SCL)']] },
    { k: 'rate_hz', label: 'Readings per second (all channels)', kind: 'float', def: 5 },
    { k: 'channels', label: 'Channels', kind: 'table', ros: false, columns: [
      { k: 'name', label: 'Name', kind: 'text', def: 'pressure' },
      { k: 'channel', label: 'Input', kind: 'selectInt', def: 0, options: [[0, 'A0'], [1, 'A1'], [2, 'A2'], [3, 'A3']] },
      { k: 'gain', label: 'Range (±V)', kind: 'select', def: '4.096', options: Object.keys(ADS_GAIN).map(k => [k, `±${k} V`]) },
      { k: 'v_min', label: 'Volts at min', kind: 'float', def: 1 },
      { k: 'v_max', label: 'Volts at max', kind: 'float', def: 5 },
      { k: 'out_min', label: 'Value at min', kind: 'float', def: 0 },
      { k: 'out_max', label: 'Value at max', kind: 'float', def: 10 },
    ], def: [{ name: 'pressure_bar', channel: 0, gain: '4.096', v_min: 0.6, v_max: 3.0, out_min: 0, out_max: 10 }] },
  ],
  gpio: () => [{ pin: 2, role: 'I2C SDA', shared: 'i2c' }, { pin: 3, role: 'I2C SCL', shared: 'i2c' }],
  py: ['smbus2'],
  pubs: p => rows(p, 'channels').map(r => ({ topic: tn(p, 'ch:' + slug(r.name), `/${p._name || 'adc'}/${slug(r.name)}`), type: 'Float64', key: 'ch:' + slug(r.name) })),
  code(n, p, ros) {
    const ch = rows(p, 'channels').map(r => ({ name: slug(r.name), channel: toInt(r.channel, 0), pga: ADS_GAIN[String(r.gain)] ?? 0x0200, fs: parseFloat(r.gain) || 4.096,
      v_min: toNum(r.v_min, 0), v_max: toNum(r.v_max, 3.3), out_min: toNum(r.out_min, 0), out_max: toNum(r.out_max, 100), topic: tn(p, 'ch:' + slug(r.name), `/${n.name}/${slug(r.name)}`) }));
    return header(n, this, ['from std_msgs.msg import Float64', 'try:\n    from smbus2 import SMBus\nexcept ImportError:  # pragma: no cover\n    SMBus = None']) + `

CHANNELS = ${pyList(ch)}


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.bus = None
        self.pubs = {c['name']: self.create_publisher(Float64, c['topic'], 10) for c in CHANNELS}
        self.timer = self.create_timer(1.0 / max(p['rate_hz'], 0.1), self.tick)

    def read_volts(self, c):
        if SIMULATION:
            return c['v_min'] + (c['v_max'] - c['v_min']) * (0.5 + 0.4 * math.sin(time.time() / 4 + c['channel']))
        if self.bus is None:
            if SMBus is None:
                raise RuntimeError('python3-smbus2 is not installed')
            self.bus = SMBus(self.p['i2c_bus'])
        addr = self.p['address']
        config = 0x8000 | (0x4000 | (c['channel'] << 12)) | c['pga'] | 0x0100 | 0x0080 | 0x0003
        self.bus.write_i2c_block_data(addr, 0x01, [config >> 8, config & 0xFF])
        time.sleep(0.009)
        hi, lo = self.bus.read_i2c_block_data(addr, 0x00, 2)
        raw = (hi << 8) | lo
        if raw > 32767:
            raw -= 65536
        return raw * c['fs'] / 32768.0

    def tick(self):
        for c in CHANNELS:
            try:
                volts = self.read_volts(c)
            except Exception as exc:  # noqa: BLE001
                self.bus = None
                self.get_logger().error(f"ADS1115 {c['name']}: {exc} — check wiring / I2C address", throttle_duration_sec=5.0)
                return
            span = (c['v_max'] - c['v_min']) or 1.0
            value = c['out_min'] + (volts - c['v_min']) * (c['out_max'] - c['out_min']) / span
            self.pubs[c['name']].publish(Float64(data=value))

    def cleanup(self):
        if self.bus is not None:
            self.bus.close()
` + MAIN;
  },
});

/* ===================== PWM output ===================== */
def({
  type: 'pwm_out', label: 'PWM output (dimmer, fan, valve)', cat: 'Actuators', icon: 'PWM', hw: true,
  desc: 'Drives a GPIO pin with PWM. Send 0.0 … 1.0 (or 0 … 100 %) on a Float64 topic, e.g. through a MOSFET module for a fan, LED strip or proportional valve driver.',
  fields: [
    { k: 'pin', label: 'GPIO pin', kind: 'pin', def: 19 },
    { k: 'topic', label: 'Duty topic (Float64)', kind: 'topic', def: '/pwm/duty' },
    { k: 'frequency', label: 'Frequency (Hz)', kind: 'int', def: 1000 },
    { k: 'percent', label: 'Values are 0…100 %', kind: 'bool', def: false },
    { k: 'timeout_s', label: 'Switch off if silent for (s, 0 = never)', kind: 'float', def: 0 },
  ],
  gpio: p => [{ pin: p.pin, role: 'PWM' }],
  py: ['gpiozero'],
  subs: p => [{ topic: p.topic, type: 'Float64', key: 'topic' }],
  code(n, p, ros) {
    return header(n, this, ['from std_msgs.msg import Float64', 'from gpiozero import PWMOutputDevice']) + `

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        self.dev = PWMOutputDevice(p['pin'], frequency=p['frequency'], initial_value=0.0)
        self.last = self.now()
        self.create_subscription(Float64, p['topic'], self.on_msg, 10)
        self.create_timer(0.2, self.check)

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def on_msg(self, msg):
        value = float(msg.data) / (100.0 if self.p['percent'] else 1.0)
        self.dev.value = min(max(value, 0.0), 1.0)
        self.last = self.now()

    def check(self):
        if self.p['timeout_s'] > 0 and self.dev.value > 0 and self.now() - self.last > self.p['timeout_s']:
            self.dev.value = 0.0
            self.get_logger().warn('No command: output switched off (timeout)')

    def cleanup(self):
        self.dev.value = 0.0
        self.dev.close()
` + MAIN;
  },
});

/* ===================== Watchdog / diagnostics ===================== */
def({
  type: 'watchdog', label: 'Watchdog & diagnostics', cat: 'Monitoring', icon: 'WD', multiIn: true,
  desc: 'Link any topics to it. It checks they keep arriving, publishes standard /diagnostics (for rqt_robot_monitor, Foxglove…) and a single system_ok flag you can use to stop machines.',
  fields: [
    { k: 'timeout_s', label: 'A topic is stale after (s)', kind: 'float', def: 2.0 },
    { k: 'rate_hz', label: 'Report rate (Hz)', kind: 'float', def: 1 },
    { k: 'hardware_id', label: 'Hardware id', kind: 'text', def: 'raspberry-pi' },
  ],
  pubs: p => [{ topic: tn(p, 'diag', '/diagnostics'), type: 'diagnostic_msgs/msg/DiagnosticArray', key: 'diag' }, { topic: tn(p, 'ok', `/${p._name || 'watchdog'}/system_ok`), type: 'Bool', key: 'ok' }],
  subs: p => (p._io || []).filter(io => io.port === 'watch').map(io => ({ topic: io.chName, type: io.type, key: 'watch', multi: true })),
  ports: () => [{ key: 'watch', dir: 'in', type: '*', multi: true, label: 'watch (any topic)' }],
  code(n, p, ros) {
    const ins = (p._io || []).filter(io => io.port === 'watch' && io.type);
    const imps = new Set(); const items = ins.map(io => { const pi = pyImport(n, io.type); imps.add(pi.line); return `    (${pyStr(io.chName)}, ${pi.alias}),`; });
    return header(n, this, [imp('Bool'), 'from diagnostic_msgs.msg import DiagnosticArray, DiagnosticStatus, KeyValue', 'from rclpy.qos import QoSProfile, ReliabilityPolicy', ...imps]) + `

WATCHED = [
${items.join('\n')}
]


class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
${paramsBlock(ros)}
        qos = QoSProfile(depth=10, reliability=ReliabilityPolicy.BEST_EFFORT)
        self.stats = {}
        for topic, msg_type in WATCHED:
            self.stats[topic] = {'last': None, 'count': 0, 'window': 0}
            self.create_subscription(msg_type, topic, lambda msg, t=topic: self.seen(t), qos)
        self.diag_pub = self.create_publisher(DiagnosticArray, ${pyStr(tn(p, 'diag', '/diagnostics'))}, 10)
        self.ok_pub = self.create_publisher(Bool, ${pyStr(tn(p, 'ok', `/${n.name}/system_ok`))}, 10)
        self.period = 1.0 / max(p['rate_hz'], 0.1)
        self.timer = self.create_timer(self.period, self.report)
        self.prev_ok = None
        self.get_logger().info(f'Watching {len(WATCHED)} topics')

    def now(self):
        return self.get_clock().now().nanoseconds / 1e9

    def seen(self, topic):
        st = self.stats[topic]
        st['last'] = self.now()
        st['count'] += 1
        st['window'] += 1

    def report(self):
        now = self.now()
        arr = DiagnosticArray()
        arr.header.stamp = self.get_clock().now().to_msg()
        all_ok = True
        for topic, st in self.stats.items():
            age = None if st['last'] is None else now - st['last']
            rate = st['window'] / self.period
            st['window'] = 0
            status = DiagnosticStatus()
            status.name = f'{self.get_name()}: {topic}'
            status.hardware_id = self.p['hardware_id']
            if age is None:
                status.level, status.message = DiagnosticStatus.ERROR, 'no message received yet'
            elif age > self.p['timeout_s']:
                status.level, status.message = DiagnosticStatus.ERROR, f'stale for {age:.1f} s'
            else:
                status.level, status.message = DiagnosticStatus.OK, f'{rate:.1f} Hz'
            all_ok = all_ok and status.level == DiagnosticStatus.OK
            status.values = [KeyValue(key='rate_hz', value=f'{rate:.2f}'),
                             KeyValue(key='age_s', value='inf' if age is None else f'{age:.2f}'),
                             KeyValue(key='messages', value=str(st['count']))]
            arr.status.append(status)
        self.diag_pub.publish(arr)
        self.ok_pub.publish(Bool(data=all_ok))
        if all_ok != self.prev_ok:
            if all_ok:
                self.get_logger().info('System OK')
            else:
                bad = [t for t, s in self.stats.items() if s['last'] is None or now - s['last'] > self.p['timeout_s']]
                self.get_logger().warn('System NOT OK: ' + ', '.join(bad))
            self.prev_ok = all_ok

    def cleanup(self):
        pass
` + MAIN;
  },
});

/* ===================== Data recorder (rosbag2) ===================== */
def({
  type: 'recorder', label: 'Data recorder (rosbag)', cat: 'Monitoring', icon: 'REC', external: 'launch', multiIn: true,
  desc: 'Records the linked topics (or all topics) to rosbag files on the Pi for traceability, quality records and offline analysis.',
  fields: [
    { k: 'output_dir', label: 'Folder on the Pi', kind: 'text', def: '~/ros_bags' },
    { k: 'record_all', label: 'Record every topic (ignore links)', kind: 'bool', def: false },
    { k: 'max_size_mb', label: 'Start a new file every (MB)', kind: 'int', def: 512 },
    { k: 'storage', label: 'File format', kind: 'select', def: 'default', options: [['default', 'ROS default'], ['mcap', 'MCAP (Foxglove)'], ['sqlite3', 'SQLite3']] },
  ],
  ports: () => [{ key: 'rec', dir: 'in', type: '*', multi: true, label: 'record (any topic)' }],
  subs: p => (p._io || []).filter(io => io.port === 'rec').map(io => ({ topic: io.chName, type: io.type, key: 'rec', multi: true })),
  aptFn: p => p.storage === 'mcap' ? ['ros-${ROS_DISTRO}-rosbag2-storage-mcap'] : [],
  check(n, p, add) { if (!asBool(p.record_all) && !(p._io || []).some(io => io.port === 'rec')) add('warn', `${n.name}: link topics to record, or turn on "Record every topic".`, n.id); },
  launch(n, p) {
    const topics = (p._io || []).filter(io => io.port === 'rec').map(io => pyStr(io.chName));
    const args = (asBool(p.record_all) || !topics.length) ? `'-a'` : topics.join(', ');
    return `        ExecuteProcess(
            cmd=['ros2', 'bag', 'record', ${p.storage !== 'default' ? `'--storage', ${pyStr(p.storage)}, ` : ''}'--max-bag-size', '${toInt(p.max_size_mb, 512) * 1024 * 1024}',
                 '-o', bag_path(${pyStr(p.output_dir)}, ${pyStr(n.name)}), ${args}],
            name=${pyStr(n.name)},
            output='screen',
        ),`;
  },
});

/* ===================== Function node (fully general, no code) ===================== */
const ROLE_LABEL = { pub: 'publishes', sub: 'subscribes', server: 'serves', client: 'calls', aserver: 'executes (action server)', aclient: 'sends goals (action client)' };
const OUT_ROLES = new Set(['pub', 'client', 'aclient']);
const IN_ROLES = new Set(['sub', 'server', 'aserver']);
function rolesFor(kind, side) {
  if (kind === 'topic') return side === 'out' ? ['pub'] : ['sub'];
  if (kind === 'service') return side === 'out' ? ['client'] : ['server'];
  return side === 'out' ? ['aclient'] : ['aserver'];
}
function defaultCfg(role, kind) {
  switch (role) {
    case 'pub': return { mode: 'timer', rate_hz: 1, cond: '', assign: [], store: [], log: false };
    case 'sub': return { cond: '', store: [], log: true, triggers: [] };
    case 'server': return { assign: [{ f: 'success', e: 'True' }, { f: 'message', e: "'done'" }], store: [], log: true, triggers: [] };
    case 'client': return { mode: 'event', rate_hz: 0.2, cond: '', assign: [], store: [], log: true, triggers: [] };
    case 'aserver': return { duration: '5.0', steps: '10', accept: '', single: true, feedback: [], result: [], store: [], log: true, triggers: [] };
    case 'aclient': return { mode: 'event', rate_hz: 0.1, cond: '', assign: [], store: [], log: true, triggers: [] };
    default: return {};
  }
}
def({
  type: 'custom', label: 'Function node', cat: 'Custom', icon: 'FN', custom: true,
  desc: 'Your own ROS 2 node. Link it to topics (publish / subscribe), services (serve / call) and actions (execute / send goals), then say what each link does with simple formulas — no programming.',
  fields: [
    { k: 'description', label: 'What this node does (shown in the docs)', kind: 'text', def: '', ros: false },
    { k: 'params', label: 'Parameters (changeable at runtime with ros2 param set)', kind: 'table', ros: false, columns: [
      { k: 'name', label: 'Name', kind: 'text', def: 'gain' },
      { k: 'type', label: 'Type', kind: 'select', def: 'float', options: [['float', 'decimal'], ['int', 'integer'], ['bool', 'true/false'], ['str', 'text']] },
      { k: 'value', label: 'Default', kind: 'text', def: '1.0' },
    ], def: [] },
    { k: 'state', label: 'Memory (variables kept between messages)', kind: 'table', ros: false, columns: [
      { k: 'name', label: 'Name', kind: 'text', def: 'count' },
      { k: 'init', label: 'Start value (formula)', kind: 'text', def: '0' },
    ], def: [{ name: 'count', init: '0' }] },
  ],
  pubs: p => (p._io || []).filter(io => io.role === 'pub' && io.kind === 'topic').map(io => ({ topic: io.chName, type: io.type, key: 'link:' + io.id })),
  subs: p => (p._io || []).filter(io => io.role === 'sub' && io.kind === 'topic').map(io => ({ topic: io.chName, type: io.type, key: 'link:' + io.id })),
  code(n) { return genFunctionNode(n); },
});

/* ---------- python import helper (handles custom interfaces & name clashes) ---------- */
function pyImport(n, full) {
  const R = n._ctx && n._ctx.R;
  const t = resolveType(R, full);
  const parts = t.split('/');
  const pkg = parts[0], kind = parts[1] || 'msg', name = parts[2] || parts[parts.length - 1];
  const alias = `${name}_${pkg.replace(/_(msgs|srvs|interfaces)$/, '').replace(/[^a-zA-Z0-9]/g, '_')}`.replace(/^_+/, '');
  return { line: `from ${pkg}.${kind} import ${name} as ${alias}`, alias, pkg, kind, name };
}
function resolveType(R, t) {
  if (!t) return t;
  if (t.startsWith('@/')) return `${ifacePkg(R)}/${t.slice(2)}`;
  return fullType(t);
}
function ifacePkg(R) { return `${(R && R.pkg) || 'my_robot'}_interfaces`; }

/* fields for assignments: [{t, n}] for a type section */
function flattenFields(fields) {
  const out = [];
  fields.forEach(f => {
    if (f.t.endsWith('[]') || PRIMS.includes(f.t) || f.t === 'time') out.push(f);
    else if (f.t === 'builtin_interfaces/Time') out.push({ t: 'time', n: f.n });
    else if (NESTED[f.t]) NESTED[f.t].forEach(s => out.push({ t: s.t, n: `${f.n}.${s.n}` }));
    else out.push({ t: 'raw', n: f.n });
  });
  return out;
}
function typeSections(R, t) {
  if (!t) return null;
  if (t.startsWith('@/')) {
    const [, kind, name] = t.split('/');
    const d = ((R && R.interfaces) || []).find(i => i.kind === kind && i.name === name);
    if (!d) return null;
    const f = k => flattenFields((d[k] || []).filter(x => x.n && x.t));
    if (kind === 'msg') return { kind, fields: f('fields') };
    if (kind === 'srv') return { kind, req: f('req'), res: f('res') };
    return { kind, goal: f('goal'), result: f('result'), feedback: f('feedback') };
  }
  const ft = fullType(t); const kind = ft.split('/')[1];
  if (kind === 'msg') return CATALOG.msg[ft] ? { kind, fields: CATALOG.msg[ft] } : { kind, fields: [] };
  if (kind === 'srv') return CATALOG.srv[ft] ? { kind, ...CATALOG.srv[ft] } : { kind, req: [], res: [] };
  if (kind === 'action') return CATALOG.action[ft] ? { kind, ...CATALOG.action[ft] } : { kind, goal: [], result: [], feedback: [] };
  return null;
}

function castExpr(t, e) {
  if (!t || t === 'raw' || t === 'time') return `(${e})`;
  if (t.endsWith('[]')) {
    const base = t.slice(0, -2);
    if (base.startsWith('float')) return `[float(v) for v in (${e})]`;
    if (/int|byte|char/.test(base)) return `[int(v) for v in (${e})]`;
    if (base === 'bool') return `[bool(v) for v in (${e})]`;
    if (base === 'string') return `[str(v) for v in (${e})]`;
    return `list(${e})`;
  }
  if (t.startsWith('float')) return `float(${e})`;
  if (/int|byte|char/.test(t)) return `int(${e})`;
  if (t === 'bool') return `bool(${e})`;
  if (t === 'string') return `str(${e})`;
  return `(${e})`;
}
const oneLine = e => String(e ?? '').replace(/[\r\n]+/g, ' ').trim();

/* QoS actually used by a Function-node endpoint. ROS drops messages silently when QoS is incompatible,
   so the channel setting is adjusted where a driver on the same channel needs something else:
   - a reliable subscriber (all generated drivers) never receives from a best-effort publisher
   - a transient-local subscriber never receives from a volatile publisher (all drivers are volatile)
   - external C++ drivers may publish best-effort (sensor data): subscribe best-effort to them */
function effectiveQos(R, io) {
  const q = { reliability: 'reliable', durability: 'volatile', depth: 10, ...(io.qos || {}) }; const notes = [];
  const others = (R.links || []).filter(l => l.channel === io.chId && l.id !== io.id)
    .map(l => ({ l, n: R.nodes.find(x => x.id === l.node) })).filter(x => x.n);
  const isFn = x => !!blockOf(x.n).custom;
  if (io.role === 'pub') {
    const drv = others.filter(x => x.l.role === 'sub' && !isFn(x));
    if (q.reliability === 'best_effort' && drv.length) { q.reliability = 'reliable'; notes.push(`publishes reliable on ${io.chName} because ${drv.map(x => x.n.name).join(', ')} only accepts reliable data`); }
  } else if (io.role === 'sub') {
    const drv = others.filter(x => x.l.role === 'pub' && !isFn(x));
    if (q.durability === 'transient_local' && drv.length) { q.durability = 'volatile'; notes.push(`subscribes volatile to ${io.chName} because ${drv.map(x => x.n.name).join(', ')} publishes volatile`); }
    const ext = drv.filter(x => blockOf(x.n).external);
    if (q.reliability === 'reliable' && ext.length) { q.reliability = 'best_effort'; notes.push(`subscribes best-effort to ${io.chName} so it also receives from the ${ext.map(x => x.n.name).join(', ')} driver`); }
  }
  return { q, notes };
}
function qosCode(io, R) {
  const q = R ? effectiveQos(R, io).q : (io.qos || {});
  const rel = q.reliability === 'best_effort' ? 'BEST_EFFORT' : 'RELIABLE';
  const dur = q.durability === 'transient_local' ? 'TRANSIENT_LOCAL' : 'VOLATILE';
  return `QoSProfile(depth=${Math.max(1, toInt(q.depth, 10))}, reliability=ReliabilityPolicy.${rel}, durability=DurabilityPolicy.${dur}, history=HistoryPolicy.KEEP_LAST)`;
}

function genFunctionNode(n) {
  const R = n._ctx.R; const p = n.params;
  const ios = (p._io || []).filter(io => io.type);
  const imps = new Map();
  const T = io => { const pi = pyImport(n, io.type); imps.set(pi.line, 1); return pi.alias; };
  const mname = io => `L${io.idx}_${slug(io.chName).slice(-24)}`;
  ios.forEach((io, i) => { io.idx = i + 1; });
  const byId = {}; ios.forEach(io => { byId[io.id] = io; });
  const sec = io => typeSections(R, io.type) || {};
  const fieldMap = list => { const m = {}; (list || []).forEach(f => { m[f.n] = f.t; }); return m; };
  const assigns = (target, list, fields, indent) => {
    const fm = fieldMap(fields);
    return (list || []).filter(a => a.f && oneLine(a.e)).map(a => `${indent}${target}.${a.f.replace(/[^A-Za-z0-9_.]/g, '')} = ${castExpr(fm[a.f], oneLine(a.e))}`).join('\n');
  };
  const autoStamp = (target, fields, list, indent) => (fields || []).some(f => f.n === 'header.stamp') && !(list || []).some(a => a.f === 'header.stamp') ? `${indent}${target}.header.stamp = self.now()\n` : '';
  const stores = (list, indent) => (list || []).filter(s => s.v && oneLine(s.e)).map(s => `${indent}s.${slug(s.v)} = ${oneLine(s.e)}`).join('\n');
  const triggers = (cfg, indent) => (cfg.triggers || []).map(id => byId[id]).filter(Boolean).filter(t => OUT_ROLES.has(t.role)).map(t => `${indent}self.do_${mname(t)}(msg)`).join('\n');
  const condLine = (cfg, indent, ret) => oneLine(cfg.cond) ? `${indent}if not (${oneLine(cfg.cond)}):\n${indent}    return${ret ? ' ' + ret : ''}\n` : '';
  const logLine = (cfg, text, indent) => cfg.log ? `${indent}self.get_logger().info(${text}, throttle_duration_sec=0.5)\n` : '';
  const body = (s, fallback) => (s && s.trim() ? s.replace(/\n+$/, '') + '\n' : (fallback || ''));

  // parameters & state
  const prm = rows(p, 'params').filter(r => /^[a-z_][a-z0-9_]*$/i.test(String(r.name || '')));
  const prmDefaults = prm.map(r => {
    const v = r.type === 'int' ? String(toInt(r.value, 0)) : r.type === 'bool' ? (/^(true|1|yes|on)$/i.test(String(r.value).trim()) ? 'True' : 'False') : r.type === 'str' ? pyStr(r.value ?? '') : pyFloat(toNum(r.value, 0));
    return `            ${pyStr(r.name)}: ${v},`;
  }).join('\n');
  const stateVars = rows(p, 'state').filter(r => /^[a-z_][a-z0-9_]*$/i.test(String(r.name || '')));
  const usedVars = new Set(stateVars.map(r => slug(r.name)));
  ios.forEach(io => (io.cfg.store || []).forEach(s => { if (s.v) usedVars.add(slug(s.v)); }));
  const stateInit = [...usedVars].map(v => { const r = stateVars.find(x => slug(x.name) === v); return `        s.${v} = ${r && oneLine(r.init) ? oneLine(r.init) : 'None'}`; }).join('\n');

  const init = []; const methods = [];
  ios.forEach(io => {
    const c = io.cfg || {}; const m = mname(io); const A = T(io); const S = sec(io); const label = `${ROLE_LABEL[io.role]} ${io.chName}`;
    if (io.role === 'pub') {
      init.push(`        self.${m} = self.create_publisher(${A}, ${pyStr(io.chName)}, ${qosCode(io, R)})`);
      if (c.mode !== 'event') init.push(`        self.create_timer(1.0 / ${pyFloat(Math.max(toNum(c.rate_hz, 1), 0.001))}, lambda: self.do_${m}(None), callback_group=self.cb)`);
      methods.push(`    @safe(${pyStr(label)})
    def do_${m}(self, msg):
        s, p, now = self.s, self.p, self.now  # noqa: F841
${condLine(c, '        ')}        out = ${A}()
${autoStamp('out', S.fields, c.assign, '        ')}${body(assigns('out', c.assign, S.fields, '        '))}        self.${m}.publish(out)
        msg = out
${body(stores(c.store, '        '))}${logLine(c, `f'-> ${io.chName}: {short(out)}'`, '        ')}`);
    } else if (io.role === 'sub') {
      init.push(`        self.create_subscription(${A}, ${pyStr(io.chName)}, self.on_${m}, ${qosCode(io, R)}, callback_group=self.cb)`);
      methods.push(`    @safe(${pyStr(label)})
    def on_${m}(self, msg):
        s, p, now = self.s, self.p, self.now  # noqa: F841
${condLine(c, '        ')}${body(stores(c.store, '        '))}${logLine(c, `f'<- ${io.chName}: {short(msg)}'`, '        ')}${body(triggers(c, '        '), '')}`);
    } else if (io.role === 'server') {
      init.push(`        self.create_service(${A}, ${pyStr(io.chName)}, self.on_${m}, callback_group=self.cb)`);
      methods.push(`    def on_${m}(self, request, response):
        with self.lock:
            s, p, now = self.s, self.p, self.now  # noqa: F841
            msg = request
            try:
${body(assigns('response', c.assign, S.res, '                '))}${body(stores(c.store, '                '))}${logLine(c, `f'service ${io.chName} called: {short(request)} -> {short(response)}'`, '                ')}${body(triggers(c, '                '), '')}                pass
            except Exception as exc:  # noqa: BLE001
                self.get_logger().error(f'service ${io.chName}: {type(exc).__name__}: {exc}')
        return response
`);
    } else if (io.role === 'client') {
      init.push(`        self.${m} = self.create_client(${A}, ${pyStr(io.chName)}, callback_group=self.cb)`);
      if (c.mode === 'timer') init.push(`        self.create_timer(1.0 / ${pyFloat(Math.max(toNum(c.rate_hz, 0.2), 0.001))}, lambda: self.do_${m}(None), callback_group=self.cb)`);
      if (c.mode === 'start') init.push(`        self.once(1.0, lambda: self.do_${m}(None))`);
      methods.push(`    @safe(${pyStr(label)})
    def do_${m}(self, msg):
        s, p, now = self.s, self.p, self.now  # noqa: F841
${condLine(c, '        ')}        if not self.${m}.service_is_ready():
            self.get_logger().warn('service ${io.chName} is not available yet', throttle_duration_sec=5.0)
            return
        req = ${A}.Request()
${body(assigns('req', c.assign, S.req, '        '))}        self.${m}.call_async(req).add_done_callback(self.res_${m})

    @safe(${pyStr(label + ' (response)')})
    def res_${m}(self, future):
        s, p, now = self.s, self.p, self.now  # noqa: F841
        msg = future.result()
${body(stores(c.store, '        '))}${logLine(c, `f'service ${io.chName} answered: {short(msg)}'`, '        ')}${body(triggers(c, '        '), '')}`);
    } else if (io.role === 'aserver') {
      const single = c.single !== false;
      init.push(`        self._busy_${m} = False
        self.${m} = ActionServer(self, ${A}, ${pyStr(io.chName)}, execute_callback=self.exec_${m},
                                 goal_callback=self.goal_${m}, cancel_callback=lambda goal_handle: CancelResponse.ACCEPT,
                                 callback_group=self.cb)`);
      methods.push(`    def goal_${m}(self, goal):
        with self.lock:
            s, p, now = self.s, self.p, self.now  # noqa: F841
            msg = goal
            try:
${single ? `                if self._busy_${m}:
                    self.get_logger().warn('action ${io.chName}: busy, goal rejected')
                    return GoalResponse.REJECT
` : ''}${oneLine(c.accept) ? `                if not (${oneLine(c.accept)}):
                    self.get_logger().warn('action ${io.chName}: goal rejected by condition')
                    return GoalResponse.REJECT
` : ''}${single ? `                self._busy_${m} = True  # reserved now, so a second goal arriving meanwhile is rejected
` : ''}                return GoalResponse.ACCEPT
            except Exception as exc:  # noqa: BLE001
                self.get_logger().error(f'action ${io.chName} goal check: {exc}')
                return GoalResponse.REJECT

    def exec_${m}(self, goal_handle):
        s, p, now = self.s, self.p, self.now  # noqa: F841
        goal = msg = goal_handle.request
        result = ${A}.Result()
        try:
            with self.lock:
                steps = max(1, int(${oneLine(c.steps) || '10'}))
                period = max(0.0, float(${oneLine(c.duration) || '5.0'})) / steps
                ${c.log ? `self.get_logger().info(f'action ${io.chName} started: {short(goal)}')` : 'pass'}
            fb = ${A}.Feedback()
            for step in range(1, steps + 1):
                end = time.monotonic() + period
                while not goal_handle.is_cancel_requested and time.monotonic() < end:
                    time.sleep(min(0.05, max(0.0, end - time.monotonic())))  # cancel reacts within 50 ms
                if goal_handle.is_cancel_requested or not goal_handle.is_active:
                    if goal_handle.is_cancel_requested:
                        goal_handle.canceled()
                    self.get_logger().info('action ${io.chName} canceled')
                    return result
                with self.lock:
                    progress = step / steps  # noqa: F841
${body(assigns('fb', c.feedback, S.feedback, '                    '))}                    goal_handle.publish_feedback(fb)
            with self.lock:
                progress = 1.0  # noqa: F841
${body(assigns('result', c.result, S.result, '                '))}                goal_handle.succeed()
                msg = result
${body(stores(c.store, '                '))}${logLine(c, `f'action ${io.chName} succeeded: {short(result)}'`, '                ')}${body(triggers(c, '                '), '')}                pass
        except Exception as exc:  # noqa: BLE001
            self.get_logger().error(f'action ${io.chName}: {type(exc).__name__}: {exc}')
            if goal_handle.is_active:
                goal_handle.abort()
        finally:
            with self.lock:
                self._busy_${m} = False
        return result
`);
    } else if (io.role === 'aclient') {
      init.push(`        self.${m} = ActionClient(self, ${A}, ${pyStr(io.chName)}, callback_group=self.cb)`);
      if (c.mode === 'timer') init.push(`        self.create_timer(1.0 / ${pyFloat(Math.max(toNum(c.rate_hz, 0.1), 0.001))}, lambda: self.do_${m}(None), callback_group=self.cb)`);
      if (c.mode === 'start') init.push(`        self.once(2.0, lambda: self.do_${m}(None))`);
      methods.push(`    @safe(${pyStr(label)})
    def do_${m}(self, msg):
        s, p, now = self.s, self.p, self.now  # noqa: F841
${condLine(c, '        ')}        if not self.${m}.server_is_ready():
            self.get_logger().warn('action server ${io.chName} is not available yet', throttle_duration_sec=5.0)
            return
        goal = ${A}.Goal()
${body(assigns('goal', c.assign, S.goal, '        '))}        future = self.${m}.send_goal_async(goal, feedback_callback=self.fb_${m})
        future.add_done_callback(self.accepted_${m})

    def fb_${m}(self, feedback_msg):
        ${c.log ? `self.get_logger().info(f'action ${io.chName} feedback: {short(feedback_msg.feedback)}', throttle_duration_sec=1.0)` : 'pass'}

    @safe(${pyStr(label + ' (accepted)')})
    def accepted_${m}(self, future):
        handle = future.result()
        if not handle.accepted:
            self.get_logger().warn('action ${io.chName}: goal rejected')
            return
        handle.get_result_async().add_done_callback(self.result_${m})

    @safe(${pyStr(label + ' (result)')})
    def result_${m}(self, future):
        s, p, now = self.s, self.p, self.now  # noqa: F841
        msg = future.result().result
${body(stores(c.store, '        '))}${logLine(c, `f'action ${io.chName} finished: {short(msg)}'`, '        ')}${body(triggers(c, '        '), '')}`);
    }
  });
  const ifaceUsed = ios.some(io => String(io.type).startsWith('@/'));
  const desc = oneLine(p.description);
  return `#!/usr/bin/env python3
# -----------------------------------------------------------------------------
# Function node "${n.name}"${desc ? ' — ' + desc.replace(/[\r\n]/g, ' ') : ''}
# Generated by ROS 2 No-Code Builder v${GEN_VERSION}. Edit it in the builder, not here:
# your changes would be lost at the next download.
#
# Links:
${ios.map(io => `#   ${ROLE_LABEL[io.role].padEnd(26)} ${io.chName}  [${resolveType(R, io.type)}]`).join('\n') || '#   (none yet)'}
# -----------------------------------------------------------------------------
import math  # noqa: F401
import os
import random  # noqa: F401
import threading
import time  # noqa: F401
from types import SimpleNamespace

import rclpy
from rclpy.action import ActionClient, ActionServer, CancelResponse, GoalResponse  # noqa: F401
from rclpy.callback_groups import ReentrantCallbackGroup
from rclpy.executors import ExternalShutdownException, MultiThreadedExecutor
from rclpy.node import Node
from rclpy.qos import DurabilityPolicy, HistoryPolicy, QoSProfile, ReliabilityPolicy  # noqa: F401
${[...imps.keys()].join('\n')}

SIMULATION = os.environ.get('ROS_NOCODE_SIM', '0') == '1'
${ifaceUsed ? `# custom interfaces come from the "${ifacePkg(R)}" package in this workspace\n` : ''}

def clamp(value, low, high):
    return max(low, min(high, value))


def scale(value, in_low, in_high, out_low, out_high):
    span = (in_high - in_low) or 1.0
    return out_low + (value - in_low) * (out_high - out_low) / span


def short(msg, limit=200):
    text = str(msg)
    return text if len(text) <= limit else text[:limit] + '…'
${SAFE_HELPER}

class GeneratedNode(Node):
    def __init__(self):
        super().__init__(${pyStr(n.name)})
        # Callbacks may run in parallel threads (so a long action does not block the rest);
        # self.lock makes every piece of logic run one at a time, so memory (s.*) stays consistent.
        self.cb = ReentrantCallbackGroup()
        self.lock = threading.RLock()
        defaults = {
${prmDefaults}
        }
        for key, value in defaults.items():
            self.declare_parameter(key, value)
        self.p = SimpleNamespace(**{key: self.get_parameter(key).value for key in defaults})
        self.add_on_set_parameters_callback(self._on_params)
        s = self.s = SimpleNamespace()
        p, now = self.p, self.now  # noqa: F841
${stateInit || '        pass'}
${init.join('\n') || '        pass'}
        self.get_logger().info('ready: ${ios.length} link(s)')

    def now(self):
        return self.get_clock().now().to_msg()

    def once(self, delay, fn):
        holder = {}

        def fire():
            holder['timer'].cancel()
            fn()
        holder['timer'] = self.create_timer(delay, fire, callback_group=self.cb)

    def _on_params(self, params):
        from rcl_interfaces.msg import SetParametersResult
        with self.lock:
            for param in params:
                if hasattr(self.p, param.name):
                    setattr(self.p, param.name, param.value)
        return SetParametersResult(successful=True)

${methods.join('\n')}
    def cleanup(self):
        pass


def main(args=None):
    rclpy.init(args=args)
    node = GeneratedNode()
    executor = MultiThreadedExecutor()
    executor.add_node(node)
    try:
        executor.spin()
    except (KeyboardInterrupt, ExternalShutdownException):
        pass
    finally:
        node.destroy_node()
        if rclpy.ok():
            rclpy.shutdown()


if __name__ == '__main__':
    main()
`;
}

const CATEGORIES = ['Custom', 'Industrial', 'Sensors', 'Actuators', 'Monitoring', 'Logic', 'Control', 'Basics'];

/* =====================================================================
   v3 model: channels (topic / service / action), links, interfaces
   ===================================================================== */
const CHANNEL_KINDS = { topic: 'Topic', service: 'Service', action: 'Action' };
const DEFAULT_TYPE = { topic: 'std_msgs/msg/String', service: 'std_srvs/srv/Trigger', action: 'example_interfaces/action/Fibonacci' };
const genId = (p) => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

function hide(obj, key, value) { Object.defineProperty(obj, key, { value, enumerable: false, configurable: true, writable: true }); }

/* Copy of the project where every link is applied to its node (topic names, _io list). */
function resolve(project) {
  const R = JSON.parse(JSON.stringify(project));
  R.channels = R.channels || []; R.links = R.links || []; R.interfaces = R.interfaces || [];
  const ch = {}; R.channels.forEach(c => { ch[c.id] = c; });
  R.nodes.forEach(n => {
    n.params._name = n.name; n.params._t = {}; n.params._io = [];
    hide(n, '_ctx', { R, ch });
  });
  R.links.forEach(l => {
    const n = R.nodes.find(x => x.id === l.node); const c = ch[l.channel];
    if (!n || !c) return;
    const io = { id: l.id, role: l.role, kind: c.kind, chName: normTopic(c.name), type: c.type, port: l.port || null, cfg: l.cfg || defaultCfg(l.role, c.kind), qos: c.qos || {}, chId: c.id };
    n.params._io.push(io);
    if (l.port) {
      n.params._t[l.port] = io.chName;
      const f = blockOf(n).fields.find(x => x.k === l.port);
      if (f && f.kind === 'topic') n.params[l.port] = io.chName;
    }
  });
  hide(R, '_resolved', true);
  return R;
}

/* Ports a node offers in the editor. Drivers: fixed ports. Function nodes: one per link + "new link" handles. */
function portsOf(R, n) {
  const b = blockOf(n);
  if (b.custom) return [];
  const out = [];
  (b.subs ? b.subs(n.params) : []).forEach(x => { if (!x.multi) out.push({ key: x.key, dir: 'in', type: fullType(x.type), topic: x.topic }); });
  (b.pubs ? b.pubs(n.params) : []).forEach(x => out.push({ key: x.key, dir: 'out', type: fullType(x.type), topic: x.topic }));
  (b.ports ? b.ports(n.params) : []).forEach(x => out.push({ ...x, topic: '' }));
  return out;
}

function addChannel(project, kind, name, type, x, y) {
  project.channels = project.channels || [];
  let base = normTopic(name || `/${kind}`), nm = base, i = 2;
  while (project.channels.some(c => c.kind === kind && normTopic(c.name) === nm)) nm = `${base}_${i++}`;
  const c = { id: genId('c'), kind, name: nm, type: type || DEFAULT_TYPE[kind], x, y };
  if (kind === 'topic') c.qos = { reliability: 'reliable', durability: 'volatile', depth: 10 };
  project.channels.push(c);
  return c;
}
function addLink(project, nodeId, channelId, role, port) {
  project.links = project.links || [];
  const c = project.channels.find(x => x.id === channelId);
  const l = { id: genId('l'), node: nodeId, channel: channelId, role, cfg: defaultCfg(role, c ? c.kind : 'topic') };
  if (port) l.port = port;
  project.links.push(l);
  return l;
}
function removeNode(project, id) {
  project.nodes = project.nodes.filter(n => n.id !== id);
  project.links = (project.links || []).filter(l => l.node !== id);
}
function removeChannel(project, id) {
  project.channels = (project.channels || []).filter(c => c.id !== id);
  project.links = (project.links || []).filter(l => l.channel !== id);
}
/* For a newly added driver: create (or reuse) a channel for every fixed port and link it. */
function autoLink(project, n, at) {
  const R = resolve(project); const rn = R.nodes.find(x => x.id === n.id);
  let k = 0;
  portsOf(R, rn).forEach(pt => {
    if (pt.type === '*' || !pt.topic) return;
    let c = (project.channels || []).find(x => x.kind === 'topic' && normTopic(x.name) === normTopic(pt.topic));
    if (!c) {
      const x = pt.dir === 'out' ? at.x + 350 : at.x - 290; let y = at.y + (k++) * 56;
      const hits = yy => (project.channels || []).some(o => Math.abs(o.x - x) < 230 && Math.abs(o.y - yy) < 52)
        || project.nodes.some(o => o.id !== n.id && o.x != null && x < o.x + 300 && x + 230 > o.x && yy < o.y + 160 && yy + 52 > o.y);
      for (let guard = 0; hits(y) && guard < 200; guard++) y += 56;   // never drop a new topic on top of something
      c = addChannel(project, 'topic', pt.topic, pt.type, x, y);
    }
    if (!(project.links || []).some(l => l.node === n.id && l.port === pt.key)) addLink(project, n.id, c.id, pt.dir === 'out' ? 'pub' : 'sub', pt.key);
  });
}

/* v1/v2 projects (topics as names inside blocks) -> v3 (explicit channels + links) */
function migrate(pr) {
  if (!pr || (pr.version >= 3 && Array.isArray(pr.channels))) return pr;
  pr.channels = []; pr.links = []; pr.interfaces = pr.interfaces || [];
  const R = resolve({ ...pr, channels: [], links: [] });
  R.nodes.forEach(rn => {
    const n = pr.nodes.find(x => x.id === rn.id);
    portsOf(R, rn).forEach(pt => {
      if (!pt.topic || pt.type === '*') return;
      let c = pr.channels.find(x => x.kind === 'topic' && normTopic(x.name) === normTopic(pt.topic));
      if (!c) c = addChannel(pr, 'topic', pt.topic, pt.type, (n.x || 0) + (pt.dir === 'out' ? 270 : -230), (n.y || 0) + pr.channels.length * 8);
      addLink(pr, n.id, c.id, pt.dir === 'out' ? 'pub' : 'sub', pt.key);
    });
  });
  pr.version = 3;
  return pr;
}

/* ---------- interfaces (custom .msg / .srv / .action) ---------- */
const IFACE_SECTIONS = { msg: ['fields'], srv: ['req', 'res'], action: ['goal', 'result', 'feedback'] };
const IFACE_SECTION_LABEL = { fields: 'Fields', req: 'Request', res: 'Response', goal: 'Goal', result: 'Result', feedback: 'Feedback' };
function ifaceText(d) {
  const sec = k => (d[k] || []).filter(f => f.t && f.n).map(f => `${f.t} ${f.n}`).join('\n');
  return IFACE_SECTIONS[d.kind].map(sec).join('\n---\n') + '\n';
}
function ifaceDeps(R) {
  const deps = new Set();
  (R.interfaces || []).forEach(d => IFACE_SECTIONS[d.kind].forEach(k => (d[k] || []).forEach(f => {
    const base = String(f.t || '').replace(/\[\d*\]$/, '');
    if (base.includes('/')) deps.add(base.split('/')[0]);
  })));
  if ((R.interfaces || []).some(d => d.kind === 'action')) deps.add('action_msgs');
  return [...deps].sort();
}
function genIfacePackage(R) {
  const P = ifacePkg(R); const deps = ifaceDeps(R); const files = [];
  const list = (R.interfaces || []).map(d => `${d.kind}/${d.name}.${d.kind}`);
  files.push({ path: `src/${P}/package.xml`, content: `<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>${P}</name>
  <version>0.1.0</version>
  <description>Custom messages, services and actions of ${escapeXml(R.pkg)} (ROS 2 No-Code Builder).</description>
  <maintainer email="${escapeXml(R.email)}">${escapeXml(R.maintainer)}</maintainer>
  <license>MIT</license>

  <buildtool_depend>ament_cmake</buildtool_depend>
  <buildtool_depend>rosidl_default_generators</buildtool_depend>
${deps.map(d => `  <depend>${d}</depend>`).join('\n')}
  <exec_depend>rosidl_default_runtime</exec_depend>
  <member_of_group>rosidl_interface_packages</member_of_group>

  <export>
    <build_type>ament_cmake</build_type>
  </export>
</package>
` });
  files.push({ path: `src/${P}/CMakeLists.txt`, content: `cmake_minimum_required(VERSION 3.8)
project(${P})

find_package(ament_cmake REQUIRED)
find_package(rosidl_default_generators REQUIRED)
${deps.map(d => `find_package(${d} REQUIRED)`).join('\n')}

rosidl_generate_interfaces(\${PROJECT_NAME}
${list.map(f => `  "${f}"`).join('\n')}
${deps.length ? `  DEPENDENCIES ${deps.join(' ')}\n` : ''})

ament_export_dependencies(rosidl_default_runtime)
ament_package()
` });
  (R.interfaces || []).forEach(d => files.push({ path: `src/${P}/${d.kind}/${d.name}.${d.kind}`, content: `# ${d.description || d.name} — generated by ROS 2 No-Code Builder\n` + ifaceText(d) }));
  return files;
}

/* ---------- v3 validation (channels, links, interfaces, function nodes) ---------- */
const MSG_NAME_RE = /^[A-Z][A-Za-z0-9]*$/;
/* rosidl: lowercase, starts with a letter, no double underscore, no trailing underscore */
const FIELD_RE = /^[a-z](?:[a-z0-9]|_(?=[a-z0-9]))*$/;
const PY_KEYWORDS = new Set(['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'match', 'case']);
const RESERVED_PARAMS = new Set(['use_sim_time', 'qos_overrides', 'start_type_description_service']);
const PORT_RE = /^\/dev\/[A-Za-z0-9._\/-]+$/;
const HOST_RE = /^[A-Za-z0-9](?:[A-Za-z0-9.-]{0,251}[A-Za-z0-9])?$/;
const IFACE_RE = /^[A-Za-z0-9_-]{1,15}$/;
const DIR_RE = /^~?[A-Za-z0-9._\/-]+$/;
const FRAME_RE = /^[A-Za-z_][A-Za-z0-9_\/]*$/;
const DEVICE_FIELDS = {
  rplidar: [['serial_port', PORT_RE, 'a serial port like /dev/ttyUSB0']],
  ydlidar: [['port', PORT_RE, 'a serial port like /dev/ttyUSB0']],
  serial_drive: [['port', PORT_RE, 'a serial port like /dev/ttyACM0']],
  serial_line: [['port', PORT_RE, 'a serial port like /dev/ttyUSB0']],
  modbus: [['host', HOST_RE, 'an IP address or host name', p => p.mode === 'tcp'], ['serial_port', PORT_RE, 'a serial port like /dev/ttyUSB0', p => p.mode !== 'tcp']],
  mqtt: [['host', HOST_RE, 'an IP address or host name'], ['client_id', /^[A-Za-z0-9_.-]{1,64}$/, 'letters, digits, _ . - (max 64)']],
  can_bus: [['interface', IFACE_RE, 'an interface name like can0']],
  recorder: [['output_dir', DIR_RE, 'a folder like ~/ros_bags']],
  ultrasonic: [['frame_id', FRAME_RE, 'a frame name like ultrasonic_link']],
  imu: [['frame_id', FRAME_RE, 'a frame name like imu_link']],
  camera: [['frame_id', FRAME_RE, 'a frame name like camera_link']],
};
function knownType(R, t) {
  if (!t) return false;
  if (t.startsWith('@/')) { const [, k, nm] = t.split('/'); return (R.interfaces || []).some(d => d.kind === k && d.name === nm); }
  const ft = fullType(t); const k = ft.split('/')[1];
  return !!(CATALOG[k] && CATALOG[k][ft]) || /^[a-z][a-z0-9_]*\/(msg|srv|action)\/[A-Z][A-Za-z0-9]*$/.test(ft);
}
function validateV3(R, add) {
  // interfaces
  const inames = {};
  (R.interfaces || []).forEach(d => {
    const id = `iface:${d.kind}:${d.name}`;
    if (!MSG_NAME_RE.test(d.name || '')) add('error', `Interface "${d.name}" must be CamelCase (e.g. MachineStatus).`, id);
    const key = `${d.kind}/${d.name}`; if (inames[key]) add('error', `Two ${d.kind} interfaces are called ${d.name}.`, id); inames[key] = 1;
    IFACE_SECTIONS[d.kind].forEach(k => {
      const seen = {};
      (d[k] || []).forEach(f => {
        if (!f.n && !f.t) return;
        if (!FIELD_RE.test(f.n || '') || PY_KEYWORDS.has(f.n)) add('error', `${d.name}: field "${f.n}" must be lowercase_with_underscores (no __, no trailing _, not a Python keyword).`, id);
        if (seen[f.n]) add('error', `${d.name}: field "${f.n}" appears twice in ${IFACE_SECTION_LABEL[k]}.`, id); seen[f.n] = 1;
        const base = String(f.t || '').replace(/\[\d*\]$/, '');
        const ok = PRIMS.includes(base) || FIELD_MSG_TYPES.includes(base) || /^[a-z][a-z0-9_]*\/[A-Z][A-Za-z0-9]*$/.test(base) || (R.interfaces || []).some(x => x.kind === 'msg' && x.name === base);
        if (!ok) add('error', `${d.name}: field "${f.n}" has an unknown type "${f.t}".`, id);
      });
    });
    if (d.kind === 'msg' && !(d.fields || []).some(f => f.n)) add('warn', `Message ${d.name} has no fields.`, id);
  });
  // channels
  const seen = {};
  (R.channels || []).forEach(c => {
    const key = c.kind + normTopic(c.name);
    if (!TOPIC_RE.test(c.name || '')) add('error', `${CHANNEL_KINDS[c.kind]} name "${c.name}" is not valid (letters, digits, _ and /).`, c.id);
    if (seen[key]) add('error', `Two ${c.kind}s are called ${normTopic(c.name)}.`, c.id); seen[key] = 1;
    if (!knownType(R, c.type)) add('error', `${normTopic(c.name)}: type "${c.type || '(none)'}" does not exist — define it in the Interfaces tab.`, c.id);
    const ls = R.links.filter(l => l.channel === c.id);
    const roles = ls.map(l => l.role);
    if (!ls.length) add('info', `${CHANNEL_KINDS[c.kind]} ${normTopic(c.name)} is not linked to anything.`, c.id);
    if (c.kind === 'service') {
      const servers = roles.filter(r => r === 'server').length;
      if (servers > 1) add('error', `Service ${normTopic(c.name)} has ${servers} servers: only one node may serve it.`, c.id);
      if (!servers && roles.includes('client')) add('warn', `Service ${normTopic(c.name)} is called but nothing in this project serves it.`, c.id);
    }
    if (c.kind === 'action') {
      const servers = roles.filter(r => r === 'aserver').length;
      if (servers > 1) add('error', `Action ${normTopic(c.name)} has ${servers} servers: only one node may execute it.`, c.id);
      if (!servers && roles.includes('aclient')) add('warn', `Action ${normTopic(c.name)} sends goals but nothing in this project executes it.`, c.id);
    }
  });
  // links
  R.links.forEach(l => {
    const n = R.nodes.find(x => x.id === l.node); const c = R.channels.find(x => x.id === l.channel);
    if (!n || !c) return;
    const b = blockOf(n);
    const okRoles = { topic: ['pub', 'sub'], service: ['server', 'client'], action: ['aserver', 'aclient'] }[c.kind];
    if (!okRoles.includes(l.role)) add('error', `${n.name}: a ${c.kind} link cannot be "${l.role}".`, n.id);
    if (!b.custom && l.port) {
      const pt = portsOf(R, n).find(x => x.key === l.port);
      if (!pt) add('error', `${n.name}: link to ${normTopic(c.name)} uses a port that no longer exists — delete the link.`, n.id);
      else if (pt.type !== '*' && fullType(pt.type) !== resolveType(R, c.type)) add('error', `${n.name}.${l.port} is ${shortType(pt.type)} but ${normTopic(c.name)} carries ${shortType(c.type)}.`, n.id);
    }
  });
  const tfNames = new Set(tfNodes(R).map(t => t.node.name + '_tf'));
  R.nodes.forEach(n => {
    const b = blockOf(n);
    (DEVICE_FIELDS[n.type] || []).forEach(([k, re, what, when]) => {
      if (when && !when(n.params)) return;
      if (!re.test(String(n.params[k] ?? ''))) add('error', `${n.name}: "${n.params[k]}" is not valid here — expected ${what}.`, n.id);
    });
    if (tfNames.has(n.name)) add('error', `Node name "${n.name}" is used by a sensor-position (TF) publisher. Pick another name.`, n.id);
    if (b.check) b.check(n, n.params, (lvl, msg) => add(lvl, msg, n.id));
    if (!b.custom) {
      const byPort = {};
      R.links.filter(l => l.node === n.id && l.port).forEach(l => {
        const pt = portsOf(R, n).find(x => x.key === l.port);
        if (pt && !pt.multi) { if (byPort[l.port]) add('error', `${n.name}: port ${l.port} is linked twice. A driver port connects to one channel.`, n.id); byPort[l.port] = 1; }
      });
      return;
    }
    const ios = n.params._io;
    if (!ios.length) add('warn', `${n.name}: link this function node to a topic, service or action.`, n.id);
    const seenNames = {};
    rows(n.params, 'params').forEach(r => {
      const nm = String(r.name || '');
      if (!/^[a-z_][a-z0-9_]*$/.test(nm) || PY_KEYWORDS.has(nm)) add('error', `${n.name}: parameter "${nm}" must be lowercase_with_underscores and not a Python keyword.`, n.id);
      if (RESERVED_PARAMS.has(nm)) add('error', `${n.name}: "${nm}" is a reserved ROS parameter name.`, n.id);
      if (seenNames['p' + nm]) add('error', `${n.name}: two parameters are called "${nm}".`, n.id); seenNames['p' + nm] = 1;
      if (r.type === 'float' || r.type === 'int') { if (!Number.isFinite(parseFloat(r.value))) add('error', `${n.name}: parameter "${nm}" needs a number as default.`, n.id); }
    });
    rows(n.params, 'state').forEach(r => {
      const nm = String(r.name || '');
      if (!/^[a-z_][a-z0-9_]*$/.test(nm) || PY_KEYWORDS.has(nm)) add('error', `${n.name}: memory variable "${nm}" must be lowercase_with_underscores and not a Python keyword.`, n.id);
      if (seenNames['s' + nm]) add('error', `${n.name}: two memory variables are called "${nm}".`, n.id); seenNames['s' + nm] = 1;
      const why = exprProblem(String(r.init || '')); if (why) add('error', `${n.name}: start value of "${nm}" ${why}.`, n.id);
    });
    ios.forEach(io => {
      const cfg = io.cfg || {};
      const exprs = [cfg.cond, cfg.accept, cfg.duration, cfg.steps, ...['assign', 'feedback', 'result'].flatMap(k => (cfg[k] || []).map(a => a.e)), ...(cfg.store || []).map(s => s.e)].filter(e => e != null && String(e).trim());
      exprs.forEach(e => { const why = exprProblem(String(e)); if (why) add('error', `${n.name} → ${io.chName}: formula "${e}" ${why}.`, n.id); });
      if (io.role === 'pub' && cfg.mode === 'event' && !ios.some(o => (o.cfg.triggers || []).includes(io.id))) add('warn', `${n.name}: "${io.chName}" publishes only when triggered, but no link triggers it.`, n.id);
      if ((io.role === 'client' || io.role === 'aclient') && cfg.mode === 'event' && !ios.some(o => (o.cfg.triggers || []).includes(io.id))) add('warn', `${n.name}: "${io.chName}" is called only when triggered, but no link triggers it.`, n.id);
      (cfg.store || []).forEach(s => { if (s.v && (!/^[a-z_][a-z0-9_]*$/.test(String(s.v)) || PY_KEYWORDS.has(String(s.v)))) add('error', `${n.name}: memory name "${s.v}" is not valid (lowercase_with_underscores).`, n.id); });
      // every field written must exist in the type (types can change after the link was configured)
      const ts = typeSections(R, io.type) || {};
      const sectionOf = { pub: { assign: 'fields' }, server: { assign: 'res' }, client: { assign: 'req' }, aclient: { assign: 'goal' }, aserver: { feedback: 'feedback', result: 'result' } }[io.role] || {};
      Object.entries(sectionOf).forEach(([key, sec]) => {
        const names = new Set((ts[sec] || []).map(f => f.n));
        (cfg[key] || []).filter(a => a.f && String(a.e || '').trim()).forEach(a => { if (!names.has(a.f)) add('error', `${n.name} → ${io.chName}: field "${a.f}" does not exist in ${shortType(resolveType(R, io.type))} ${sec === 'fields' ? '' : '(' + sec + ')'}.`, n.id); });
      });
      // the message that triggered a link does not exist when a timer fires
      const timed = (io.role === 'pub' && cfg.mode !== 'event') || ((io.role === 'client' || io.role === 'aclient') && (cfg.mode === 'timer' || cfg.mode === 'start'));
      if (timed && [cfg.cond, ...(cfg.assign || []).map(a => a.e)].some(e => /\bmsg\./.test(String(e || '')))) add('warn', `${n.name} → ${io.chName}: runs on a timer, so "msg" is empty there — use memory (s.…) instead.`, n.id);
      if (io.kind === 'topic') effectiveQos(R, io).notes.forEach(t => add('info', `${n.name} ${t}.`, n.id));
    });
  });
}
/* Light syntax check of a one-line Python formula (brackets, quotes, forbidden statements). */
function exprProblem(e) {
  const stack = []; const pairs = { ')': '(', ']': '[', '}': '{' };
  let q = null, bare = '';
  for (let i = 0; i < e.length; i++) {
    const ch = e[i];
    if (q) { if (ch === '\\') { i++; continue; } if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'") { q = ch; continue; }
    if ('([{'.includes(ch)) stack.push(ch);
    else if (')]}'.includes(ch)) { if (stack.pop() !== pairs[ch]) return 'has unbalanced brackets'; }
    else if (ch === '=' && !stack.length) {
      const prev = e[i - 1], next = e[i + 1];
      if (next === '=') { i++; continue; }
      if ('!<>=:'.includes(prev)) continue;
      return 'contains a single "=" (write "==" to compare)';
    }
    bare += ch;
  }
  if (q) return 'has an unclosed quote';
  if (stack.length) return 'has unbalanced brackets';
  if (/^\s*(import|from|def|class|while|for|return|del|global|pass)\b/.test(e)) return 'must be a formula, not a statement';
  if (/;/.test(bare)) return 'must be a single formula (no ";")';
  return '';
}

/* ---------- architecture document (Mermaid) ---------- */
function genArchitecture(R) {
  const id = s => s.replace(/[^A-Za-z0-9_]/g, '_');
  const lines = ['flowchart LR'];
  R.nodes.forEach(n => lines.push(`  N_${id(n.name)}["${n.name}<br/><small>${blockOf(n).label.replace(/"/g, "'")}</small>"]`));
  R.channels.forEach(c => {
    const shape = c.kind === 'topic' ? ['([', '])'] : c.kind === 'service' ? ['{{', '}}'] : ['[/', '/]'];
    lines.push(`  C_${id(c.kind + c.name)}${shape[0]}"${normTopic(c.name)}<br/><small>${shortType(resolveType(R, c.type))}</small>"${shape[1]}`);
  });
  R.links.forEach(l => {
    const n = R.nodes.find(x => x.id === l.node); const c = R.channels.find(x => x.id === l.channel); if (!n || !c) return;
    const N = `N_${id(n.name)}`, Cc = `C_${id(c.kind + c.name)}`;
    if (OUT_ROLES.has(l.role)) lines.push(`  ${N} -->|${l.role}| ${Cc}`); else lines.push(`  ${Cc} -->|${l.role}| ${N}`);
  });
  const chRows = R.channels.map(c => {
    const ls = R.links.filter(l => l.channel === c.id);
    const who = r => ls.filter(l => r.includes(l.role)).map(l => (R.nodes.find(n => n.id === l.node) || {}).name).filter(Boolean).join(', ') || '—';
    const q = c.kind === 'topic' ? `${(c.qos || {}).reliability || 'reliable'}, ${(c.qos || {}).durability || 'volatile'}, depth ${(c.qos || {}).depth || 10}` : '—';
    return `| ${CHANNEL_KINDS[c.kind]} | \`${normTopic(c.name)}\` | \`${resolveType(R, c.type)}\` | ${who(['pub', 'client', 'aclient'])} | ${who(['sub', 'server', 'aserver'])} | ${q} |`;
  }).join('\n');
  return `# ${R.name} — system architecture

Generated by ROS 2 No-Code Builder v${GEN_VERSION}. Open this file on GitHub/GitLab or in VS Code to see the diagram.

\`\`\`mermaid
${lines.join('\n')}
\`\`\`

Arrows show the direction of data or requests: node → topic = publishes, topic → node = subscribes,
node → service = calls, service → node = serves, node → action = sends goals, action → node = executes.

## Channels
| Kind | Name | Type | From (publisher / client) | To (subscriber / server) | QoS |
|---|---|---|---|---|---|
${chRows || '| — | — | — | — | — | — |'}

## Nodes
| Node | Block | Description |
|---|---|---|
${R.nodes.map(n => `| \`${n.name}\` | ${blockOf(n).label} | ${oneLine(n.params.description || blockOf(n).desc).replace(/\|/g, '/')} |`).join('\n')}
${(R.interfaces || []).length ? `
## Custom interfaces (package \`${ifacePkg(R)}\`)
${R.interfaces.map(d => `### ${d.kind}/${d.name}\n\`\`\`\n${ifaceText(d)}\`\`\``).join('\n\n')}
` : ''}`;
}

/* ---------- extra operational files ---------- */
function genSmokeTest(R) {
  const own = R.nodes.filter(n => !blockOf(n).external).map(n => n.name);
  return `#!/usr/bin/env bash
# =============================================================================
#  smoke_test.sh — starts the whole system in SIMULATION for a few seconds and
#  checks that every generated node comes up and nothing crashed.
#  Use it after every change, before deploying to the machine.
#    ./smoke_test.sh [seconds]
# =============================================================================
set -eo pipefail
cd "$(dirname "\${BASH_SOURCE[0]}")"
source ./scripts/ros_env.sh
[ -f install/setup.bash ] || { echo "Build first: ./build.sh"; exit 1; }
source install/setup.bash
export GPIOZERO_PIN_FACTORY=mock GPIOZERO_MOCK_PIN_CLASS=mockpwmpin ROS_NOCODE_SIM=1
SECS="\${1:-12}"
LOG="$(mktemp /tmp/smoke_XXXX.log)"
echo "Starting ${R.pkg} in simulation for \${SECS} s (log: $LOG)"
setsid ros2 launch ${R.pkg} robot.launch.py > "$LOG" 2>&1 &
PID=$!
stop_all() {
  kill -TERM -- -"$PID" 2>/dev/null || kill -TERM "$PID" 2>/dev/null || true
  for _ in $(seq 1 30); do kill -0 "$PID" 2>/dev/null || break; sleep 0.3; done
  kill -KILL -- -"$PID" 2>/dev/null || true
}
trap stop_all EXIT
sleep "$SECS"
NODES="$(timeout 10 ros2 node list 2>/dev/null || true)"
TOPICS="$(timeout 10 ros2 topic list --no-daemon 2>/dev/null | wc -l)"
stop_all
trap - EXIT
FAIL=0
for n in ${own.join(' ') || '__none__'}; do
  [ "$n" = "__none__" ] && break
  STARTED=$(grep -cE "\\[$n-[0-9]+\\]: process started" "$LOG" || true)
  DIED=$(grep -cE "\\[$n-[0-9]+\\]: process has died" "$LOG" || true)
  if [ "$DIED" -gt 0 ]; then echo "  ✘ $n crashed ($DIED time(s)) — see the log"; FAIL=1
  elif [ "$STARTED" -gt 0 ]; then
    if echo "$NODES" | grep -qx "/$n"; then echo "  ✔ $n running (visible on the network)"; else echo "  ✔ $n running"; fi
  else echo "  ✘ $n did not start"; FAIL=1; fi
done
echo "  $TOPICS topics were active"
if grep -q "Traceback" "$LOG"; then echo "  ✘ Python errors found:"; grep -A6 "Traceback" "$LOG" | head -40; FAIL=1; fi
if grep -qE "\\] .*: (NameError|TypeError|AttributeError|ValueError|KeyError|ZeroDivisionError)" "$LOG"; then
  echo "  ! formula errors:"; grep -E "(NameError|TypeError|AttributeError|ValueError|KeyError|ZeroDivisionError)" "$LOG" | sort -u | head -10
fi
[ "$FAIL" -eq 0 ] && echo "SMOKE TEST PASSED" || echo "SMOKE TEST FAILED — see $LOG"
exit "$FAIL"
`;
}
function genCanSetup(R) {
  const cans = R.nodes.filter(n => n.type === 'can_bus');
  if (!cans.length) return null;
  return `#!/usr/bin/env bash
# Brings the CAN interface(s) up. install_dependencies.sh makes this automatic at boot.
set -e
${cans.map(n => { const i = shq(n.params.interface); return `sudo ip link set ${i} down 2>/dev/null || true
sudo ip link set ${i} type can bitrate ${toInt(n.params.bitrate, 500000)} restart-ms 100
sudo ip link set ${i} up
ip -details link show ${i} | head -3`; }).join('\n')}
`;
}
function genDocker(R, deps) {
  const ros = deps.apt.filter(a => a.startsWith('ros-'));
  const py = [];
  deps.py.forEach(k => PY[k].apt.forEach(a => { if (!py.includes(a)) py.push(a); }));
  return {
    dockerfile: `# Optional container deployment (same code as the native install).
# Build on the Pi:  docker compose -f docker/docker-compose.yml up -d --build
ARG ROS_DISTRO=jazzy
FROM ros:\${ROS_DISTRO}-ros-base
ARG ROS_DISTRO
SHELL ["/bin/bash", "-c"]
RUN apt-get update && apt-get install -y --no-install-recommends \\
      python3-pip ${[...py, ...ros].join(' ')} \\
    && rm -rf /var/lib/apt/lists/*
${deps.py.includes('gpiozero') ? 'RUN pip3 install --break-system-packages "gpiozero>=2.0" || pip3 install "gpiozero>=2.0"\n' : ''}WORKDIR /ws
COPY src ./src
RUN source /opt/ros/\${ROS_DISTRO}/setup.bash && colcon build --cmake-args -DCMAKE_BUILD_TYPE=Release
ENV ROS_DOMAIN_ID=${toInt(R.domain_id, 0)}
CMD ["/bin/bash", "-c", "source /opt/ros/$ROS_DISTRO/setup.bash && source /ws/install/setup.bash && exec ros2 launch ${R.pkg} robot.launch.py"]
`,
    compose: `# docker compose -f docker/docker-compose.yml up -d --build      logs: docker compose -f docker/docker-compose.yml logs -f
services:
  ${R.pkg.replace(/_/g, '-')}:
    build:
      context: ..
      dockerfile: docker/Dockerfile
      args:
        ROS_DISTRO: \${ROS_DISTRO:-jazzy}
    network_mode: host        # ROS 2 discovery on the LAN
    ipc: host
    privileged: true          # GPIO, I2C, serial, CAN and USB devices
    volumes:
      - /dev:/dev
      - ~/ros_bags:/root/ros_bags
    restart: unless-stopped
`,
  };
}


/* ---------- project model ---------- */
function defaultParams(type) {
  const b = BLOCKS[type]; const p = {};
  b.fields.forEach(f => { p[f.k] = (f.def && typeof f.def === 'object') ? JSON.parse(JSON.stringify(f.def)) : f.def; });
  return p;
}
function visibleFields(b, p) { return b.fields.filter(f => !f.show || f.show(p)); }
function blockOf(n) { return BLOCKS[n.type]; }

function rosParams(n) {
  const b = blockOf(n); const p = n.params; const out = [];
  b.fields.forEach(f => {
    if (f.ros === false || f.kind === 'table') return;
    const v = p[f.k];
    switch (f.kind) {
      case 'int': case 'selectInt': out.push({ k: f.k, v: toInt(v, f.def), t: 'int' }); break;
      case 'pin': out.push({ k: f.k, v: (v === 'none' || v === -1 || v === '-1') ? -1 : toInt(v, f.def), t: 'int' }); break;
      case 'float': out.push({ k: f.k, v: toNum(v, f.def), t: 'float' }); break;
      case 'bool': out.push({ k: f.k, v: asBool(v), t: 'bool' }); break;
      default: out.push({ k: f.k, v: String(v ?? ''), t: 'str' });
    }
  });
  if (b.extraRos) out.push(...b.extraRos(p));
  if (b.custom) rows(p, 'params').filter(r => /^[a-z_][a-z0-9_]*$/i.test(String(r.name || ''))).forEach(r => {
    if (r.type === 'int') out.push({ k: r.name, v: toInt(r.value, 0), t: 'int' });
    else if (r.type === 'bool') out.push({ k: r.name, v: /^(true|1|yes|on)$/i.test(String(r.value).trim()), t: 'bool' });
    else if (r.type === 'str') out.push({ k: r.name, v: String(r.value ?? ''), t: 'str' });
    else out.push({ k: r.name, v: toNum(r.value, 0), t: 'float' });
  });
  return out;
}
function pubsOf(n) { const b = blockOf(n); return b.pubs ? b.pubs(n.params).filter(x => x.topic).map(x => ({ ...x, type: fullType(x.type) })) : []; }
function subsOf(n) { const b = blockOf(n); return b.subs ? b.subs(n.params).filter(x => x.topic).map(x => ({ ...x, type: fullType(x.type) })) : []; }
function gpioOf(n) {
  const b = blockOf(n); if (!b.gpio) return [];
  return b.gpio(n.params).map(g => ({ ...g, pin: (g.pin === 'none' || g.pin === -1 || g.pin === '-1') ? -1 : toInt(g.pin, -1) })).filter(g => g.pin >= 0);
}

function newProject() {
  return { version: 3, generator: GEN_VERSION, name: 'my_robot_ws', pkg: 'my_robot', distro: 'auto', domain_id: 0, simulate: false, base_frame: 'base_link', publish_tf: true, respawn: true, maintainer: 'engineer', email: 'engineer@example.com', nodes: [], channels: [], links: [], interfaces: [] };
}
function uniqueName(project, base) {
  base = base.replace(/[^a-z0-9_]/g, '_').replace(/^[^a-z]+/, '') || 'node';
  let name = base, i = 2;
  const names = new Set(project.nodes.map(n => n.name));
  while (names.has(name)) name = `${base}_${i++}`;
  return name;
}
const BASE_NAMES = { publisher: 'publisher', logger: 'monitor', blinker: 'blinker', gpio_input: 'button', ultrasonic: 'ultrasonic', imu: 'imu', camera: 'camera', cpu_temp: 'cpu_temperature', rplidar: 'rplidar', ydlidar: 'ydlidar', gpio_output: 'led', servo: 'servo', diff_drive: 'wheels', serial_drive: 'arduino_wheels', rule: 'rule', safety_stop: 'safety_stop', avoider: 'avoider', teleop: 'teleop', rosbridge: 'rosbridge', modbus: 'plc', can_bus: 'can', serial_line: 'serial_device', mqtt: 'mqtt_bridge', ads1115: 'analog_in', pwm_out: 'pwm', watchdog: 'watchdog', recorder: 'recorder', custom: 'controller' };
let idCounter = 1;
function addNode(project, type, params) {
  const n = { id: 'n' + Date.now().toString(36) + (idCounter++), type, name: uniqueName(project, BASE_NAMES[type] || type), params: { ...defaultParams(type), ...(params || {}) } };
  project.nodes.push(n);
  return n;
}

/* ---------- validation ---------- */
const NAME_RE = /^[a-z][a-z0-9_]*$/;
const TOPIC_RE = /^\/?[A-Za-z_][A-Za-z0-9_]*(\/[A-Za-z_][A-Za-z0-9_]*)*$/;
function topicMap(project) {
  if (!project._resolved) project = resolve(project);
  const map = {};
  const get = t => (map[t] = map[t] || { pubs: [], subs: [], types: new Set() });
  project.nodes.forEach(n => {
    pubsOf(n).forEach(x => { const e = get(normTopic(x.topic)); e.pubs.push({ node: n, type: x.type, raw: x.topic }); e.types.add(x.type); });
    subsOf(n).forEach(x => { const e = get(normTopic(x.topic)); e.subs.push({ node: n, type: x.type, raw: x.topic }); e.types.add(x.type); });
  });
  return map;
}
function validate(project) {
  const R = project._resolved ? project : resolve(project);
  const issues = validateCore(R);
  validateV3(R, (level, msg, nodeId) => issues.push({ level, msg, nodeId }));
  return issues;
}
function validateCore(project) {
  const issues = [];
  const add = (level, msg, nodeId) => issues.push({ level, msg, nodeId });
  if (!NAME_RE.test(project.pkg)) add('error', `Package name "${project.pkg}" must start with a lowercase letter and use only a-z, 0-9 and _.`);
  if (!/^[A-Za-z0-9_.-]+$/.test(project.name)) add('error', 'Workspace folder name may only use letters, digits, _ . -');
  if (!project.nodes.length) add('info', 'Add a Function node or drivers from the left panel to start.');
  const seen = {};
  project.nodes.forEach(n => {
    const b = blockOf(n);
    if (!NAME_RE.test(n.name)) add('error', `Node name "${n.name}" must start with a lowercase letter and use only a-z, 0-9 and _.`, n.id);
    if (n.name === project.pkg) add('error', `Node "${n.name}" cannot have the same name as the package.`, n.id);
    if (seen[n.name]) add('error', `Two nodes are called "${n.name}".`, n.id);
    seen[n.name] = true;
    [...pubsOf(n), ...subsOf(n)].forEach(x => { if (!TOPIC_RE.test(x.topic)) add('error', `${n.name}: topic "${x.topic}" is not valid (letters, digits, _ and / only; no trailing /).`, n.id); });
    if (b.warn) add('warn', `${n.name}: ${b.warn}`, n.id);
    visibleFields(b, n.params).forEach(f => {
      if (['int','float'].includes(f.kind) && !Number.isFinite(parseFloat(n.params[f.k]))) add('error', `${n.name}: "${f.label}" needs a number.`, n.id);
    });
  });
  // GPIO
  const pins = {};
  project.nodes.forEach(n => gpioOf(n).forEach(g => {
    if (g.shared === 'i2c') { (pins[g.pin] = pins[g.pin] || []).push({ n, g }); return; }
    (pins[g.pin] = pins[g.pin] || []).push({ n, g });
  }));
  Object.entries(pins).forEach(([pin, users]) => {
    const exclusive = users.filter(u => u.g.shared !== 'i2c');
    const i2c = users.filter(u => u.g.shared === 'i2c');
    if (exclusive.length > 1) add('error', `GPIO${pin} is used twice: ${exclusive.map(u => `${u.n.name} (${u.g.role})`).join(' and ')}.`, exclusive[0].n.id);
    if (exclusive.length && i2c.length) add('error', `GPIO${pin} is the I2C bus (needed by ${i2c[0].n.name}) but ${exclusive[0].n.name} also uses it.`, exclusive[0].n.id);
    if (exclusive.length && (pin === '14' || pin === '15')) add('warn', `GPIO${pin} is the serial console (UART). Pick another pin if you use the UART.`, exclusive[0].n.id);
  });
  // topics
  const tm = topicMap(project);
  Object.entries(tm).forEach(([t, e]) => {
    if (e.types.size > 1) add('error', `Topic ${t} is used with different message types (${[...e.types].map(shortType).join(', ')}). Rename one of them.`, (e.pubs[0] || e.subs[0]).node.id);
    if (e.subs.length && !e.pubs.length) add('warn', `Nothing in this project publishes ${t} (needed by ${e.subs.map(s => s.node.name).join(', ')}). Fine if it comes from another computer.`, e.subs[0].node.id);
    const twistPubs = e.pubs.filter(x => x.type === 'geometry_msgs/msg/Twist');
    if (twistPubs.length > 1) add('warn', `${t} has ${twistPubs.length} publishers (${twistPubs.map(x => x.node.name).join(', ')}). They will fight; send one through a different topic.`, twistPubs[1].node.id);
  });
  const frames = {};
  tfNodes(project).forEach(t => { (frames[t.frame] = frames[t.frame] || []).push(t.node); });
  Object.entries(frames).forEach(([f, ns]) => { if (ns.length > 1) add('warn', `Frame "${f}" is used by ${ns.map(n => n.name).join(' and ')}: give each sensor its own frame id so TF stays correct.`, ns[1].id); });
  if (project.publish_tf !== false && !/^[A-Za-z_][A-Za-z0-9_]*$/.test(project.base_frame || '')) add('error', 'Robot base frame must be a simple name like base_link.');
  const ports = {};
  project.nodes.forEach(n => { const port = { rplidar: n.params.serial_port, ydlidar: n.params.port, serial_drive: n.params.port, serial_line: n.params.port, modbus: n.params.mode === 'rtu' ? n.params.serial_port : null }[n.type]; if (port) (ports[port] = ports[port] || []).push(n); });
  Object.entries(ports).forEach(([port, ns]) => { if (ns.length > 1) add('error', `${ns.map(n => n.name).join(' and ')} both use ${port}. Each USB device gets its own port (e.g. /dev/ttyUSB0 and /dev/ttyUSB1, or /dev/ttyACM0 for an Arduino). Several Modbus RTU slaves on one RS-485 bus: use one Modbus node per bus.`, ns[1].id); });
  const drivers = project.nodes.filter(n => ['diff_drive', 'serial_drive'].includes(n.type));
  if (drivers.length > 1) add('warn', 'More than one wheel driver block: make sure they listen to different topics.');
  return issues;
}

/* ---------- file generation ---------- */
const CORE_PKGS = new Set(['std_msgs', 'geometry_msgs', 'sensor_msgs', 'builtin_interfaces', 'rcl_interfaces', 'action_msgs']);
function typePackages(R) {
  const pk = new Set();
  (R.channels || []).forEach(c => { const t = resolveType(R, c.type); if (t && !t.startsWith('@')) pk.add(t.split('/')[0]); });
  R.nodes.forEach(n => [...pubsOf(n), ...subsOf(n)].forEach(x => { const t = resolveType(R, x.type); if (t && t.includes('/') && !t.startsWith('@')) pk.add(t.split('/')[0]); }));
  ifaceDeps(R).forEach(d => pk.add(d));
  pk.delete(ifacePkg(R));
  return [...pk].sort();
}
function collectDeps(project) {
  if (!project._resolved) project = resolve(project);
  const apt = new Set(); const py = new Set(); const src = []; let i2c = false, gpio = false, serialDev = false, video = false;
  typePackages(project).filter(p => !CORE_PKGS.has(p)).forEach(p => apt.add(`ros-\${ROS_DISTRO}-${p.replace(/_/g, '-')}`));
  if (project.nodes.some(n => n.type === 'can_bus')) apt.add('can-utils');
  project.nodes.forEach(n => {
    const b = blockOf(n);
    (b.apt || []).forEach(a => apt.add(a));
    (b.aptFn ? b.aptFn(n.params) : []).forEach(a => apt.add(a));
    (b.py || []).forEach(x => py.add(x));
    (b.source || []).forEach(s => { if (!src.find(x => x.dir === s.dir)) src.push(s); });
    if (b.i2c) i2c = true;
    if (gpioOf(n).length) gpio = true;
    if (['rplidar', 'ydlidar', 'serial_drive', 'serial_line'].includes(n.type) || (n.type === 'modbus' && n.params.mode === 'rtu')) serialDev = true;
    if (n.type === 'camera') video = true;
  });
  return { apt: [...apt], py: [...py], src, i2c, gpio, serialDev, video };
}

function genPackageXml(project) {
  return `<?xml version="1.0"?>
<?xml-model href="http://download.ros.org/schema/package_format3.xsd" schematypens="http://www.w3.org/2001/XMLSchema"?>
<package format="3">
  <name>${project.pkg}</name>
  <version>0.1.0</version>
  <description>Robot software generated with ROS 2 No-Code Builder.</description>
  <maintainer email="${escapeXml(project.email)}">${escapeXml(project.maintainer)}</maintainer>
  <license>MIT</license>

  <exec_depend>rclpy</exec_depend>
  <exec_depend>std_msgs</exec_depend>
  <exec_depend>geometry_msgs</exec_depend>
  <exec_depend>sensor_msgs</exec_depend>
  <exec_depend>launch</exec_depend>
  <exec_depend>launch_ros</exec_depend>
  <exec_depend>ament_index_python</exec_depend>
  <exec_depend>tf2_ros</exec_depend>
${(project._resolved ? typePackages(project) : []).filter(p => !['std_msgs', 'geometry_msgs', 'sensor_msgs'].includes(p)).map(p => `  <exec_depend>${p}</exec_depend>\n`).join('')}${(project.interfaces || []).length ? `  <exec_depend>${ifacePkg(project)}</exec_depend>\n` : ''}
  <export>
    <build_type>ament_python</build_type>
  </export>
</package>
`;
}
function escapeXml(s) { return String(s).replace(/[<>&"]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c])); }

function ownNodes(project) { return project.nodes.filter(n => !blockOf(n).external); }

function genSetupPy(project) {
  const eps = ownNodes(project).map(n => `            '${n.name} = ${project.pkg}.${n.name}:main',`).join('\n');
  return `import os
from glob import glob

from setuptools import find_packages, setup

package_name = '${project.pkg}'

setup(
    name=package_name,
    version='0.1.0',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages', ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        (os.path.join('share', package_name, 'launch'), glob('launch/*.launch.py')),
        (os.path.join('share', package_name, 'config'), glob('config/*.yaml')),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer=${pyStr(project.maintainer)},
    maintainer_email=${pyStr(project.email)},
    description='Robot software generated with ROS 2 No-Code Builder',
    license='MIT',
    entry_points={
        'console_scripts': [
${eps}
        ],
    },
)
`;
}
function genSetupCfg(project) {
  return `[develop]
script_dir=$base/lib/${project.pkg}
[install]
install_scripts=$base/lib/${project.pkg}
`;
}
function genParamsYaml(project) {
  const own = ownNodes(project);
  if (!own.length) return '# No parameters (this project only uses ready-made drivers).\n{}\n';
  return '# Settings for every node. Edit values here, then just restart ./run.sh\n# (no rebuild needed thanks to --symlink-install).\n' + own.map(n => {
    const lines = rosParams(n).map(r => `    ${r.k}: ${yamlLit(r.v, r.t)}`).join('\n');
    return lines ? `${n.name}:\n  ros__parameters:\n${lines}\n` : `${n.name}:\n  ros__parameters: {}\n`;
  }).join('\n');
}
function tfNodes(project) {
  if (project.publish_tf === false) return [];
  const base = project.base_frame || 'base_link';
  return project.nodes.filter(n => blockOf(n).tf).map(n => {
    const p = n.params; const f = String(p[blockOf(n).tf] || '');
    const yaw = toNum(p.mount_yaw, 0) * Math.PI / 180;
    return { node: n, frame: f, x: toNum(p.mount_x, 0), y: toNum(p.mount_y, 0), z: toNum(p.mount_z, 0), yaw, base };
  }).filter(t => t.frame && t.frame !== t.base);
}
function genLaunch(project) {
  const respawn = project.respawn === false ? '' : `
            respawn=True,
            respawn_delay=3.0,`;
  const entries = project.nodes.map(n => {
    const b = blockOf(n);
    if (b.external === 'terminal') return `        # "${n.name}" (${b.label}) runs in its own terminal: ./teleop.sh`;
    if (b.external === 'launch') return n.type === 'recorder' ? b.launch(n, n.params) : b.launch(n, n.params).replace("output='screen',", "output='screen'," + respawn);
    return `        Node(
            package=PKG,
            executable=${pyStr(n.name)},
            name=${pyStr(n.name)},
            parameters=[params],
            output='screen',
            emulate_tty=True,${respawn}
        ),`;
  });
  tfNodes(project).forEach(t => {
    entries.push(`        # where "${t.node.name}" sits on the robot (edit in the builder: Mounting on the robot)
        Node(
            package='tf2_ros',
            executable='static_transform_publisher',
            name=${pyStr(t.node.name + '_tf')},
            arguments=['--x', '${pyFloat(t.x)}', '--y', '${pyFloat(t.y)}', '--z', '${pyFloat(t.z)}',
                       '--yaw', '${pyFloat(Math.round(t.yaw * 1e6) / 1e6)}', '--pitch', '0.0', '--roll', '0.0',
                       '--frame-id', ${pyStr(t.base)}, '--child-frame-id', ${pyStr(t.frame)}],
        ),`);
  });
  const entriesTxt = entries.join('\n');
  return `# Starts every block of the project at once:  ros2 launch ${project.pkg} robot.launch.py
import os

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import ExecuteProcess  # noqa: F401
from launch_ros.actions import Node

PKG = '${project.pkg}'


def bag_path(folder, name):
    \"\"\"A new, time-stamped folder for every recording session.\"\"\"
    import time
    folder = os.path.expanduser(folder)
    os.makedirs(folder, exist_ok=True)
    return os.path.join(folder, f"{name}_{time.strftime('%Y%m%d_%H%M%S')}")


def generate_launch_description():
    params = os.path.join(get_package_share_directory(PKG), 'config', 'params.yaml')
    return LaunchDescription([
${entriesTxt}
    ])
`;
}

function genRosEnv(project) {
  return `# Sourced by build.sh / run.sh / teleop.sh — finds ROS 2 and sets common variables.
WS_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")/.." && pwd)"
_D="${project.distro}"
[ -f "$WS_DIR/.ros_distro" ] && _D="$(cat "$WS_DIR/.ros_distro")"
if [ "$_D" = "auto" ] || [ ! -f "/opt/ros/$_D/setup.bash" ]; then
  for _c in lyrical kilted jazzy humble; do
    if [ -f "/opt/ros/$_c/setup.bash" ]; then _D="$_c"; break; fi
  done
fi
if [ ! -f "/opt/ros/$_D/setup.bash" ]; then
  echo "ROS 2 is not installed yet. Run ./install_dependencies.sh first." >&2
  exit 1
fi
# shellcheck disable=SC1090
source "/opt/ros/$_D/setup.bash"
# project value; set NOCODE_DOMAIN_ID to override for one shell
export ROS_DOMAIN_ID=\${NOCODE_DOMAIN_ID:-${toInt(project.domain_id, 0)}}
export RCUTILS_COLORIZED_OUTPUT=1
`;
}

function genBuild(project) {
  return `#!/usr/bin/env bash
# Builds the workspace. Run it again after adding/removing blocks.
set -eo pipefail
cd "$(dirname "\${BASH_SOURCE[0]}")"
source ./scripts/ros_env.sh
echo -e "\\033[1;36m[build]\\033[0m ROS 2 $ROS_DISTRO — building in $(pwd)"
# 2 parallel jobs keeps a Raspberry Pi 4 from running out of memory on C++ drivers.
echo "[build] checking the generated Python nodes"
if ! python3 -c "import ast, glob, sys; [ast.parse(open(f, encoding='utf-8').read(), f) for f in glob.glob(sys.argv[1])]" "src/${project.pkg}/${project.pkg}/*.py"; then
  echo -e "\\033[1;31m[build]\\033[0m A formula in a Function node has a syntax error (file and line above). Fix it in the builder and download again."
  exit 1
fi
if ! colcon build --symlink-install --parallel-workers 2 --cmake-args -DCMAKE_BUILD_TYPE=Release "$@"; then
  echo "[build] retrying without --symlink-install (some setuptools versions do not support it)."
  echo "[build] Note: params.yaml edits then need ./build.sh again."
  rm -rf build install
  colcon build --parallel-workers 2 --cmake-args -DCMAKE_BUILD_TYPE=Release "$@"
fi
echo -e "\\033[1;32m[build]\\033[0m Done. Test with ./smoke_test.sh, start with ./run.sh   (or ./run.sh --sim without hardware)"
`;
}

function genRun(project) {
  return `#!/usr/bin/env bash
# Starts every node of the project.
#   ./run.sh          use the real hardware
#   ./run.sh --sim    simulation mode: fake GPIO and fake sensor data (works on any PC)
set -eo pipefail
cd "$(dirname "\${BASH_SOURCE[0]}")"
source ./scripts/ros_env.sh
if [ ! -f install/setup.bash ]; then
  echo "The project is not built yet. Run ./build.sh first." >&2
  exit 1
fi
source install/setup.bash
SIM=${project.simulate ? 1 : 0}
for arg in "$@"; do
  case "$arg" in
    --sim) SIM=1 ;;
    --real) SIM=0 ;;
  esac
done
if [ "$SIM" = "1" ]; then
  export GPIOZERO_PIN_FACTORY=mock GPIOZERO_MOCK_PIN_CLASS=mockpwmpin ROS_NOCODE_SIM=1
  echo -e "\\033[1;33m[run]\\033[0m SIMULATION MODE — no real GPIO, sensors send fake data."
fi
echo -e "\\033[1;36m[run]\\033[0m Starting ${project.pkg} (ROS_DOMAIN_ID=$ROS_DOMAIN_ID). Press Ctrl+C to stop."
exec ros2 launch ${project.pkg} robot.launch.py
`;
}

function genTeleop(project) {
  const t = project.nodes.find(n => n.type === 'teleop');
  if (!t) return null;
  return `#!/usr/bin/env bash
# Keyboard remote control. Open a second terminal (or SSH session) and run ./teleop.sh
set -eo pipefail
cd "$(dirname "\${BASH_SOURCE[0]}")"
source ./scripts/ros_env.sh
echo "Keys: i=forward  ,=back  j/l=turn  k=stop  q/z=faster/slower"
exec ros2 run teleop_twist_keyboard teleop_twist_keyboard --ros-args -r ${shq('cmd_vel:=' + t.params.topic)}
`;
}

function genAutostart(project) {
  const svc = `${project.pkg.replace(/_/g, '-')}-robot`;
  return {
    enable: `#!/usr/bin/env bash
# Makes the robot start automatically when the Raspberry Pi boots.
set -eo pipefail
WS="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
SERVICE=${svc}
sudo tee /etc/systemd/system/$SERVICE.service > /dev/null <<EOF
[Unit]
Description=ROS 2 robot ${project.pkg} (generated by ROS 2 No-Code Builder)
After=network-online.target
Wants=network-online.target

[Service]
Type=simple
User=$USER
WorkingDirectory=$WS
ExecStart=/bin/bash $WS/run.sh --real
Restart=on-failure
RestartSec=5
KillSignal=SIGINT
TimeoutStopSec=20
Environment=PYTHONUNBUFFERED=1

[Install]
WantedBy=multi-user.target
EOF
sudo systemctl daemon-reload
sudo systemctl enable --now $SERVICE.service
echo "Autostart enabled. Logs: journalctl -u $SERVICE -f    Stop: sudo systemctl stop $SERVICE"
`,
    disable: `#!/usr/bin/env bash
# Stops starting the robot at boot.
SERVICE=${svc}
sudo systemctl disable --now $SERVICE.service 2>/dev/null || true
sudo rm -f /etc/systemd/system/$SERVICE.service
sudo systemctl daemon-reload
echo "Autostart disabled."
`,
  };
}

function genInstall(project) {
  const d = collectDeps(project);
  const aptRos = d.apt.filter(a => a.startsWith('ros-'));
  const pyApt = []; const pyPip = [];
  d.py.forEach(k => { PY[k].apt.forEach(a => { if (!pyApt.includes(a)) pyApt.push(a); }); pyPip.push(`${PY[k].mod}|${PY[k].pip}`); });
  const srcLines = d.src.map(s => `install_from_source ${s.dir} ${s.url} ${s.branch} '${s.apt || ''}' ${s.sdk ? 1 : 0}`).join('\n');
  return `#!/usr/bin/env bash
# =============================================================================
#  install_dependencies.sh — generated by ROS 2 No-Code Builder
#  Installs ROS 2 and everything this project needs on a Raspberry Pi 4.
#
#  Supported OS (64-bit only):
#    Ubuntu 22.04 (ROS 2 Humble) · Ubuntu 24.04 (ROS 2 Jazzy / Kilted) · Ubuntu 26.04 (ROS 2 Lyrical)
#  Recommended: "Ubuntu Server 24.04 LTS (64-bit)" flashed with Raspberry Pi Imager.
#
#  Usage:   chmod +x *.sh && ./install_dependencies.sh
#  Safe to run several times.
# =============================================================================
set -eo pipefail
WS_DIR="$(cd "$(dirname "\${BASH_SOURCE[0]}")" && pwd)"
REQUESTED_DISTRO="${project.distro}"   # auto | humble | jazzy | kilted | lyrical
LOG_FILE="$WS_DIR/install.log"
exec > >(tee -a "$LOG_FILE") 2>&1
echo "===== install_dependencies.sh — $(date) — full log in $LOG_FILE ====="

ROS_APT_PACKAGES=(${aptRos.map(a => `'${a}'`).join(' ')})   # \${ROS_DISTRO} is filled in below
PY_APT_PACKAGES=(${pyApt.map(a => `"${a}"`).join(' ')})
PY_MODULES=(${pyPip.map(a => `"${a}"`).join(' ')})   # module|pip-name (pip used only if apt failed)
NEEDS_GPIO=${d.gpio ? 1 : 0}
NEEDS_I2C=${d.i2c ? 1 : 0}
NEEDS_SERIAL=${d.serialDev ? 1 : 0}
NEEDS_VIDEO=${d.video ? 1 : 0}

log()  { echo -e "\\033[1;36m[install]\\033[0m $*"; }
ok()   { echo -e "\\033[1;32m[  ok   ]\\033[0m $*"; }
warn() { echo -e "\\033[1;33m[ warn  ]\\033[0m $*"; WARNINGS+=("$*"); }
die()  { echo -e "\\033[1;31m[ error ]\\033[0m $*"; exit 1; }
WARNINGS=()

[ "$(id -u)" -eq 0 ] && die "Run this as your normal user, not with sudo (it asks for sudo itself)."
command -v sudo >/dev/null || die "sudo is required."

# ---------------------------------------------------------------- 1. checks
. /etc/os-release
CODENAME="\${UBUNTU_CODENAME:-$VERSION_CODENAME}"
[ "$ID" = "ubuntu" ] || die "Found $PRETTY_NAME. ROS 2 binaries need Ubuntu. Flash 'Ubuntu Server 24.04 LTS (64-bit)' with Raspberry Pi Imager."
ARCH="$(dpkg --print-architecture)"
case "$ARCH" in arm64|amd64) ;; *) die "A 64-bit OS is required (found $ARCH)." ;; esac
case "$CODENAME" in
  jammy)    DEFAULT_DISTRO=humble ;;
  noble)    DEFAULT_DISTRO=jazzy ;;
  resolute) DEFAULT_DISTRO=lyrical ;;
  *) die "Ubuntu '$CODENAME' is not supported. Use 22.04, 24.04 or 26.04." ;;
esac
ROS_DISTRO_SEL="$REQUESTED_DISTRO"
[ "$ROS_DISTRO_SEL" = "auto" ] && ROS_DISTRO_SEL="$DEFAULT_DISTRO"
case "$ROS_DISTRO_SEL:$CODENAME" in
  humble:jammy|jazzy:noble|kilted:noble|lyrical:resolute) ;;
  *) die "ROS 2 $ROS_DISTRO_SEL does not run on Ubuntu $CODENAME. Choose 'auto' in the builder, or install the matching Ubuntu." ;;
esac
log "Ubuntu $VERSION_ID ($CODENAME, $ARCH) → ROS 2 $ROS_DISTRO_SEL"
export ROS_DISTRO="$ROS_DISTRO_SEL"

if grep -qi "raspberry pi" /proc/device-tree/model 2>/dev/null; then
  log "Board: $(tr -d '\\0' < /proc/device-tree/model)"
else
  warn "This does not look like a Raspberry Pi. Continuing (simulation mode will still work)."
fi

# ---------------------------------------------------------------- 2. swap for small Pis
MEM_MB=$(awk '/MemTotal/ {print int($2/1024)}' /proc/meminfo)
SWAP_MB=$(awk '/SwapTotal/ {print int($2/1024)}' /proc/meminfo)
if [ "$MEM_MB" -lt 3500 ] && [ "$SWAP_MB" -lt 1000 ] && [ ! -f /swapfile ]; then
  log "Only \${MEM_MB} MB RAM: creating a 2 GB swap file so builds do not crash"
  { sudo fallocate -l 2G /swapfile || sudo dd if=/dev/zero of=/swapfile bs=1M count=2048 status=none; } && sudo chmod 600 /swapfile && sudo mkswap /swapfile >/dev/null && sudo swapon /swapfile
  grep -q '^/swapfile' /etc/fstab || echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab >/dev/null
fi

# ---------------------------------------------------------------- 3. base system
export DEBIAN_FRONTEND=noninteractive
log "Updating package lists"
sudo apt-get update -y
sudo apt-get install -y locales software-properties-common curl git ca-certificates build-essential cmake python3-pip
sudo locale-gen en_US en_US.UTF-8 >/dev/null
sudo update-locale LC_ALL=en_US.UTF-8 LANG=en_US.UTF-8 || true
export LANG=en_US.UTF-8
sudo add-apt-repository -y universe >/dev/null

# ---------------------------------------------------------------- 4. ROS 2 apt repository
if ! dpkg -s ros2-apt-source >/dev/null 2>&1 && [ ! -f /etc/apt/sources.list.d/ros2.list ] && [ ! -f /etc/apt/sources.list.d/ros2.sources ]; then
  log "Adding the ROS 2 apt repository"
  VER=$(curl -fsSL https://api.github.com/repos/ros-infrastructure/ros-apt-source/releases/latest | grep -F '"tag_name"' | awk -F'"' '{print $4}')
  [ -n "$VER" ] || { warn "GitHub API unavailable (rate limit?) — using ros-apt-source 1.2.0"; VER=1.2.0; }
  curl -fL -o /tmp/ros2-apt-source.deb "https://github.com/ros-infrastructure/ros-apt-source/releases/download/\${VER}/ros2-apt-source_\${VER}.\${CODENAME}_all.deb" \
    || die "Could not download the ROS apt source package. Check the internet connection and the date/time (sudo timedatectl)."

  sudo dpkg -i /tmp/ros2-apt-source.deb
  sudo apt-get update -y
else
  ok "ROS 2 apt repository already configured"
fi

# ---------------------------------------------------------------- 5. ROS 2 itself
log "Installing ROS 2 $ROS_DISTRO (ros-base, no desktop GUI — ideal for a Pi)"
sudo apt-get install -y "ros-$ROS_DISTRO-ros-base" "ros-$ROS_DISTRO-launch-ros" ros-dev-tools \\
  || sudo apt-get install -y "ros-$ROS_DISTRO-ros-base" python3-colcon-common-extensions python3-rosdep
if [ ! -f /etc/ros/rosdep/sources.list.d/20-default.list ]; then
  sudo rosdep init || true
fi
rosdep update --rosdistro "$ROS_DISTRO" || warn "rosdep update failed (only needed for source drivers)"
ok "ROS 2 $ROS_DISTRO installed"

# ---------------------------------------------------------------- 6. project packages
apt_install() {
  for pkg in "$@"; do
    pkg="\${pkg//\\$\\{ROS_DISTRO\\}/$ROS_DISTRO}"
    if dpkg -s "$pkg" >/dev/null 2>&1; then ok "$pkg"; continue; fi
    echo "          installing $pkg ..."
    if sudo apt-get install -y "$pkg" >/dev/null 2>&1; then ok "$pkg"; else warn "apt package $pkg is not available"; FAILED_APT+=("$pkg"); fi
  done
}
FAILED_APT=()
[ \${#ROS_APT_PACKAGES[@]} -gt 0 ] && { log "Installing ROS packages used by your blocks"; apt_install "\${ROS_APT_PACKAGES[@]}"; }
[ \${#PY_APT_PACKAGES[@]} -gt 0 ] && { log "Installing Python libraries used by your blocks"; apt_install "\${PY_APT_PACKAGES[@]}"; }

pip_install() {
  if python3 -m pip help install 2>/dev/null | grep -q -- --break-system-packages; then
    sudo python3 -m pip install --break-system-packages "$@"
  else
    sudo python3 -m pip install "$@"
  fi
}
for entry in "\${PY_MODULES[@]}"; do
  mod="\${entry%%|*}"; pipname="\${entry#*|}"
  if [ "$mod" = "gpiozero" ]; then
    # gpiozero 2.x is needed for the lgpio backend used on Ubuntu.
    if ! python3 -c "import sys; from importlib.metadata import version; sys.exit(0 if int(version('gpiozero').split('.')[0]) >= 2 else 1)" 2>/dev/null; then
      log "Installing gpiozero 2.x with pip"; pip_install "gpiozero>=2.0" || warn "pip could not install gpiozero"
    fi
    python3 -c "import lgpio" 2>/dev/null || python3 -c "import RPi.GPIO" 2>/dev/null \\
      || sudo apt-get install -y python3-rpi.gpio >/dev/null 2>&1 || pip_install rpi-lgpio || warn "No GPIO backend (lgpio / RPi.GPIO) found"
  fi
  if python3 -c "import $mod" 2>/dev/null; then ok "python module $mod"; else
    log "Installing $pipname with pip"; pip_install "$pipname" || warn "Could not install python module $mod"
  fi
done

# ---------------------------------------------------------------- 7. drivers built from source
install_from_source() {  # dir url branch apt_pkg needs_ydlidar_sdk
  local dir="$1" url="$2" branch="$3" aptpkg="\${4//\\$\\{ROS_DISTRO\\}/$ROS_DISTRO}" sdk="$5"
  if [ -n "$aptpkg" ] && dpkg -s "$aptpkg" >/dev/null 2>&1; then ok "$dir (apt)"; return; fi
  if [ "$sdk" = "1" ] && [ ! -f /usr/local/lib/cmake/ydlidar_sdk/ydlidar_sdkConfig.cmake ] && ! ls /usr/local/lib/libydlidar_sdk* >/dev/null 2>&1; then
    log "Building the YDLidar SDK (takes a few minutes)"
    rm -rf /tmp/YDLidar-SDK && git clone --depth 1 https://github.com/YDLIDAR/YDLidar-SDK.git /tmp/YDLidar-SDK
    cmake -S /tmp/YDLidar-SDK -B /tmp/YDLidar-SDK/build -DCMAKE_BUILD_TYPE=Release >/dev/null
    cmake --build /tmp/YDLidar-SDK/build -j2
    sudo cmake --install /tmp/YDLidar-SDK/build >/dev/null && sudo ldconfig
    ok "YDLidar SDK installed"
  fi
  mkdir -p "$WS_DIR/src"
  if [ ! -d "$WS_DIR/src/$dir" ]; then
    log "Downloading driver $dir (source build)"
    git clone --depth 1 -b "$branch" "$url" "$WS_DIR/src/$dir" || git clone --depth 1 "$url" "$WS_DIR/src/$dir"
  fi
  ok "$dir will be compiled by ./build.sh"
}
${srcLines || '# (no drivers to build from source in this project)'}
if [ -d "$WS_DIR/src" ]; then
  source "/opt/ros/$ROS_DISTRO/setup.bash"
  rosdep install --from-paths "$WS_DIR/src" --ignore-src -r -y --rosdistro "$ROS_DISTRO" >/dev/null 2>&1 || warn "rosdep could not resolve every dependency of src/ (often harmless)"
fi

# ---------------------------------------------------------------- 8. hardware access
GROUPS_ADDED=()
add_group() { getent group "$1" >/dev/null || sudo groupadd -f "$1"; if ! id -nG "$USER" | grep -qw "$1"; then sudo usermod -aG "$1" "$USER"; GROUPS_ADDED+=("$1"); fi; }
if [ "$NEEDS_GPIO" = "1" ]; then
  log "Giving $USER access to the GPIO pins"
  add_group gpio; add_group dialout
  echo 'SUBSYSTEM=="gpio", KERNEL=="gpiochip*", GROUP="gpio", MODE="0660"' | sudo tee /etc/udev/rules.d/99-gpio-nocode.rules >/dev/null
fi
if [ "$NEEDS_I2C" = "1" ]; then
  log "Enabling the I2C bus"
  add_group i2c
  echo 'KERNEL=="i2c-[0-9]*", GROUP="i2c", MODE="0660"' | sudo tee /etc/udev/rules.d/99-i2c-nocode.rules >/dev/null
  CFG=/boot/firmware/config.txt; [ -f "$CFG" ] || CFG=/boot/config.txt
  if [ -f "$CFG" ] && ! grep -q '^dtparam=i2c_arm=on' "$CFG"; then
    echo 'dtparam=i2c_arm=on' | sudo tee -a "$CFG" >/dev/null; REBOOT_NEEDED=1
  fi
  grep -q '^i2c-dev' /etc/modules 2>/dev/null || echo 'i2c-dev' | sudo tee -a /etc/modules >/dev/null
  sudo modprobe i2c-dev 2>/dev/null || true
fi
${project.nodes.filter(n => n.type === 'can_bus').map(n => `# CAN interface ${n.params.interface} (${n.params.hat})
${String(n.params.hat).startsWith('mcp2515') ? `CFG=/boot/firmware/config.txt; [ -f "$CFG" ] || CFG=/boot/config.txt
if [ -f "$CFG" ] && ! grep -q 'mcp2515-${n.params.interface}' "$CFG"; then
  log "Enabling the MCP2515 CAN HAT (SPI) for ${n.params.interface}"
  printf '\\ndtparam=spi=on\\ndtoverlay=mcp2515-${n.params.interface},oscillator=${n.params.hat === 'mcp2515_8' ? 8000000 : 16000000},interrupt=25\\n' | sudo tee -a "$CFG" >/dev/null
  REBOOT_NEEDED=1
fi
` : ''}log "Bringing ${n.params.interface} up automatically at ${toInt(n.params.bitrate, 500000)} bit/s"
printf '[Match]\\nName=${n.params.interface}\\n\\n[CAN]\\nBitRate=${toInt(n.params.bitrate, 500000)}\\nRestartSec=100ms\\n' | sudo tee /etc/systemd/network/80-${n.params.interface}.network >/dev/null
sudo systemctl enable systemd-networkd >/dev/null 2>&1 || true
sudo systemctl restart systemd-networkd 2>/dev/null || true
`).join('')}[ "$NEEDS_SERIAL" = "1" ] && add_group dialout
[ "$NEEDS_VIDEO" = "1" ] && add_group video
sudo udevadm control --reload-rules 2>/dev/null && sudo udevadm trigger 2>/dev/null || true

# ---------------------------------------------------------------- 9. shell setup
echo "$ROS_DISTRO" > "$WS_DIR/.ros_distro"
chmod +x "$WS_DIR"/*.sh 2>/dev/null || true
LINE="source /opt/ros/$ROS_DISTRO/setup.bash"
grep -qF "$LINE" ~/.bashrc || echo "$LINE" >> ~/.bashrc
WSLINE="[ -f $WS_DIR/install/setup.bash ] && source $WS_DIR/install/setup.bash"
grep -qF "$WSLINE" ~/.bashrc || echo "$WSLINE" >> ~/.bashrc
sed -i '/^export ROS_DOMAIN_ID=/d' ~/.bashrc
echo "export ROS_DOMAIN_ID=${toInt(project.domain_id, 0)}" >> ~/.bashrc

# ---------------------------------------------------------------- 10. summary
echo
ok "Installation finished."
if [ \${#WARNINGS[@]} -gt 0 ]; then
  echo -e "\\033[1;33mWarnings:\\033[0m"; for w in "\${WARNINGS[@]}"; do echo "  - $w"; done
fi
if [ \${#FAILED_APT[@]} -gt 0 ]; then
  echo "  Some apt packages do not exist for ROS 2 $ROS_DISTRO yet: \${FAILED_APT[*]}"
fi
if [ \${#GROUPS_ADDED[@]} -gt 0 ] || [ "\${REBOOT_NEEDED:-0}" = "1" ]; then
  echo -e "\\033[1;33m>>> Reboot now (sudo reboot) so hardware permissions apply.\\033[0m"
fi
echo "Next:  ./build.sh   then   ./doctor.sh (checks the hardware)   then   ./run.sh"
`;
}

function genDoctor(project) {
  const d = collectDeps(project);
  const groups = [];
  if (d.gpio) groups.push('gpio');
  if (d.i2c) groups.push('i2c');
  if (d.serialDev) groups.push('dialout');
  if (d.video) groups.push('video');
  const mods = d.py.map(k => PY[k].mod);
  const checks = [];
  project.nodes.forEach(n => {
    const p = n.params;
    if (n.type === 'imu') checks.push(`check_i2c ${toInt(p.i2c_bus, 1)} ${toInt(p.address, 104)} ${shq(n.name)}`);
    if (n.type === 'rplidar') checks.push(`check_serial ${shq(p.serial_port)} ${shq(n.name + ' (lidar)')}`);
    if (n.type === 'ydlidar') checks.push(`check_serial ${shq(p.port)} ${shq(n.name + ' (lidar)')}`);
    if (n.type === 'serial_drive') checks.push(`check_serial ${shq(p.port)} ${shq(n.name + ' (Arduino)')}`);
    if (n.type === 'camera') checks.push(`check_camera ${toInt(p.device, 0)} ${shq(n.name)}`);
    if (n.type === 'ads1115') checks.push(`check_i2c ${toInt(p.i2c_bus, 1)} ${toInt(p.address, 72)} ${shq(n.name)}`);
    if (n.type === 'modbus' && p.mode === 'tcp') checks.push(`check_tcp ${shq(p.host)} ${toInt(p.tcp_port, 502)} ${shq(n.name + ' (Modbus device)')}`);
    if (n.type === 'modbus' && p.mode !== 'tcp') checks.push(`check_serial ${shq(p.serial_port)} ${shq(n.name + ' (RS-485 adapter)')}`);
    if (n.type === 'serial_line') checks.push(`check_serial ${shq(p.port)} ${shq(n.name)}`);
    if (n.type === 'mqtt') checks.push(`check_tcp ${shq(p.host)} ${toInt(p.port, 1883)} ${shq(n.name + ' (MQTT broker)')}`);
    if (n.type === 'can_bus') checks.push(`check_can ${shq(p.interface)} ${shq(n.name)}`);
  });
  const pkgs = [...new Set(project.nodes.map(n => ({ rplidar: 'rplidar_ros', ydlidar: 'ydlidar_ros2_driver', rosbridge: 'rosbridge_server', teleop: 'teleop_twist_keyboard' }[n.type])).filter(Boolean))];
  const wiring = genWiring(project);
  return `#!/usr/bin/env bash
# =============================================================================
#  doctor.sh — checks that this Raspberry Pi is ready to run "${project.pkg}".
#  Run it after ./install_dependencies.sh and ./build.sh, and whenever
#  something does not work. It changes nothing on the system.
# =============================================================================
cd "$(dirname "\${BASH_SOURCE[0]}")" || exit 1
PASS=0; WARN=0; FAIL=0
pass()    { echo -e "  \\033[1;32m✔\\033[0m $*"; PASS=$((PASS + 1)); }
warn()    { echo -e "  \\033[1;33m!\\033[0m $*"; WARN=$((WARN + 1)); }
fail()    { echo -e "  \\033[1;31m✘\\033[0m $*"; FAIL=$((FAIL + 1)); }
section() { echo -e "\n\\033[1;36m$*\\033[0m"; }

check_i2c() {  # bus address(decimal) name
  local bus="$1" hex name="$3"; hex=$(printf '%02x' "$2")
  if [ ! -e "/dev/i2c-$bus" ]; then fail "$name: /dev/i2c-$bus missing — I2C not enabled (re-run ./install_dependencies.sh, then reboot)"; return; fi
  if ! command -v i2cdetect >/dev/null; then warn "$name: i2cdetect not installed (sudo apt install i2c-tools)"; return; fi
  if i2cdetect -y "$bus" "0x$hex" "0x$hex" 2>/dev/null | grep -qE " ($hex|UU)( |$)"; then
    pass "$name answers on I2C bus $bus at 0x$hex"
  else
    fail "$name: nothing at 0x$hex on bus $bus — check SDA→pin 3, SCL→pin 5, VCC→3.3 V, GND"
  fi
}
check_serial() {  # port name
  if [ -e "$1" ]; then
    if [ -r "$1" ] && [ -w "$1" ]; then pass "$2 connected on $1"; else fail "$2: no permission on $1 (log out/in or reboot after the install)"; fi
  else
    local found; found=$(ls /dev/ttyUSB* /dev/ttyACM* 2>/dev/null | tr '\\n' ' ')
    fail "$2: $1 not found. Serial devices present: \${found:-none}. Change the port in the builder if needed."
  fi
}
check_tcp() {  # host port name
  if timeout 2 bash -c "</dev/tcp/$1/$2" 2>/dev/null; then pass "$3 reachable at $1:$2"; else fail "$3: nothing answers at $1:$2 — check IP, cable, firewall and that the device is on"; fi
}
check_can() {  # iface name
  if ! ip link show "$1" >/dev/null 2>&1; then fail "$2: interface $1 not found (CAN HAT overlay / USB adapter, then reboot)"; return; fi
  if ip link show "$1" | grep -q "state UP\\|,UP"; then pass "$2: $1 is up"; else fail "$2: $1 is down — run ./can_setup.sh"; fi
}
check_camera() {  # index name
  if [ -e "/dev/video$1" ]; then pass "$2: /dev/video$1 present"; else fail "$2: /dev/video$1 not found (plug the USB camera; list: ls /dev/video*)"; fi
}

echo "ROS 2 No-Code Builder — health check for ${project.name}"

section "Raspberry Pi"
. /etc/os-release
if [ "$ID" = "ubuntu" ]; then pass "$PRETTY_NAME ($(dpkg --print-architecture))"; else fail "OS is $PRETTY_NAME — Ubuntu 64-bit is required"; fi
MODEL=""; [ -r /proc/device-tree/model ] && MODEL=$(tr -d '\\0' < /proc/device-tree/model)
if [ -n "$MODEL" ]; then pass "$MODEL"; else warn "Not a Raspberry Pi (simulation mode only)"; fi
THR=""
if [ -r /sys/devices/platform/soc/soc:firmware/get_throttled ]; then THR=$(cat /sys/devices/platform/soc/soc:firmware/get_throttled)
elif command -v vcgencmd >/dev/null; then THR=$(vcgencmd get_throttled 2>/dev/null | cut -d= -f2); fi
if [ -n "$THR" ]; then
  if [ $((THR)) -eq 0 ]; then pass "Power supply OK (no under-voltage)"
  else warn "Under-voltage or throttling detected (code $THR): use the official 5 V 3 A supply; never power motors from the Pi"; fi
fi
if [ -r /sys/class/thermal/thermal_zone0/temp ]; then
  T=$(( $(cat /sys/class/thermal/thermal_zone0/temp) / 1000 ))
  if [ "$T" -lt 75 ]; then pass "CPU temperature \${T} °C"; else warn "CPU is hot: \${T} °C — add a heatsink or fan"; fi
fi
FREE_MB=$(df -Pm . | awk 'NR==2 {print $4}')
if [ "\${FREE_MB:-0}" -gt 2000 ]; then pass "Free disk space: \${FREE_MB} MB"; else warn "Low disk space: \${FREE_MB} MB"; fi

section "ROS 2"
if ( source ./scripts/ros_env.sh >/dev/null 2>&1 ); then
  source ./scripts/ros_env.sh
  pass "ROS 2 $ROS_DISTRO installed · ROS_DOMAIN_ID=$ROS_DOMAIN_ID"
  if [ -f install/setup.bash ]; then
    source install/setup.bash
    if ros2 pkg prefix ${project.pkg} >/dev/null 2>&1; then pass "Package ${project.pkg} built"; else fail "Package ${project.pkg} not found — run ./build.sh"; fi
  else
    fail "Workspace not built yet — run ./build.sh"
  fi
  for pkg in ${pkgs.join(' ')}; do
    if ros2 pkg prefix "$pkg" >/dev/null 2>&1; then pass "Driver $pkg available"; else fail "Driver $pkg missing — re-run ./install_dependencies.sh then ./build.sh"; fi
  done
else
  fail "ROS 2 is not installed — run ./install_dependencies.sh"
fi

section "Python libraries"
for mod in ${mods.join(' ') || '__none__'}; do
  [ "$mod" = "__none__" ] && { pass "No extra Python library needed"; break; }
  if python3 -c "import $mod" 2>/dev/null; then pass "python: $mod"; else fail "python: $mod missing — re-run ./install_dependencies.sh"; fi
done

section "Permissions"
for g in ${groups.join(' ') || '__none__'}; do
  [ "$g" = "__none__" ] && { pass "No special permission needed"; break; }
  if id -nG "$USER" | grep -qw "$g"; then pass "$USER is in group $g"
  elif getent group "$g" | grep -qw "$USER"; then warn "$USER was added to $g but must log out/in (or reboot)"
  else fail "$USER is not in group $g — re-run ./install_dependencies.sh"; fi
done
${d.gpio ? `if [ -e /dev/gpiochip0 ]; then
  if [ -r /dev/gpiochip0 ] && [ -w /dev/gpiochip0 ]; then pass "GPIO access (/dev/gpiochip0)"; else fail "No access to /dev/gpiochip0 — reboot after the install"; fi
else warn "/dev/gpiochip0 not found (normal on a PC: use ./run.sh --sim)"; fi` : ''}

section "Devices used by your blocks"
${checks.join('\n') || 'pass "No USB / I2C device to check"'}
${wiring.length ? `echo "  GPIO pins expected (BCM → physical): ${wiring.map(w => `GPIO${w.pin}→${PIN_HEADER[w.pin]} ${w.node}/${w.role}`).join(', ')}"` : ''}

section "Network"
IPS=$(hostname -I 2>/dev/null | xargs)
if [ -n "$IPS" ]; then pass "IP address: $IPS  (ssh $USER@\${IPS%% *})"; else warn "No network address"; fi

echo
echo -e "Result: \\033[1;32m$PASS ok\\033[0m · \\033[1;33m$WARN warning(s)\\033[0m · \\033[1;31m$FAIL problem(s)\\033[0m"
[ "$FAIL" -eq 0 ] && echo "Everything needed is in place. Start with ./run.sh" || echo "Fix the ✘ lines above, then run ./doctor.sh again."
exit $(( FAIL > 0 ? 1 : 0 ))
`;
}

function genWiring(project) {
  const rows = [];
  project.nodes.forEach(n => gpioOf(n).forEach(g => rows.push({ node: n.name, role: g.role, pin: g.pin })));
  rows.sort((a, b) => PIN_HEADER[a.pin] - PIN_HEADER[b.pin]);
  return rows;
}

function genReadme(project) {
  if (!project._resolved) project = resolve(project);
  const d = collectDeps(project);
  const wiring = genWiring(project);
  const tm = topicMap(project);
  const topics = Object.entries(tm).map(([t, e]) => `| \`${t}\` | ${[...e.types].map(x => MSG[x] ? MSG[x].label : x).join(', ')} | ${e.pubs.map(x => x.node.name).join(', ') || '—'} | ${e.subs.map(x => x.node.name).join(', ') || '—'} |`).join('\n');
  const nodes = project.nodes.map(n => `| \`${n.name}\` | ${blockOf(n).label} |`).join('\n');
  const warns = project.nodes.filter(n => blockOf(n).warn).map(n => `- **${n.name}** — ${blockOf(n).warn}`).join('\n');
  const hasTeleop = project.nodes.some(n => n.type === 'teleop');
  const arduino = project.nodes.filter(n => n.type === 'serial_drive');
  return `# ${project.name}

Robot software generated with **ROS 2 No-Code Builder** for a Raspberry Pi 4.
ROS 2 package: \`${project.pkg}\` · ROS 2 version: \`${project.distro === 'auto' ? 'automatic (matches your Ubuntu)' : project.distro}\`

## 1. Prepare the Raspberry Pi
1. With **Raspberry Pi Imager**, flash **Ubuntu Server 24.04 LTS (64-bit)** (or 22.04 / 26.04) on the SD card.
   In the settings (⚙) set the user name, Wi-Fi and enable SSH.
2. Boot the Pi and connect: \`ssh <user>@<pi-address>\`

## 2. Copy this folder to the Pi
From your computer:
\`\`\`bash
scp -r ${project.name} <user>@<pi-address>:~/
\`\`\`
(or copy the .zip with a USB key and run \`unzip ${project.name}.zip\` on the Pi)

## 3. Install, build, run
\`\`\`bash
cd ~/${project.name}
chmod +x *.sh
./install_dependencies.sh   # once — installs ROS 2 and every library (20-40 min)
sudo reboot                 # once, so GPIO/I2C/serial permissions apply
cd ~/${project.name}
./build.sh                  # after every change of blocks
./smoke_test.sh             # starts everything in simulation and checks every node comes up
./doctor.sh                 # checks power, ROS 2, permissions and every device
./run.sh                    # start the robot (Ctrl+C to stop)
\`\`\`
Test **without hardware** (on the Pi or any Ubuntu PC with ROS 2): \`./run.sh --sim\`
${hasTeleop ? '\nDrive with the keyboard in a **second terminal**: `./teleop.sh`\n' : ''}
Start automatically at every boot: \`./enable_autostart.sh\` (undo: \`./disable_autostart.sh\`).

**System architecture** (diagram, every topic/service/action with its type and QoS): see [docs/architecture.md](docs/architecture.md).

**Docker instead of a native install** (optional): \`docker compose -f docker/docker-compose.yml up -d --build\`.

## 4. Wiring (BCM numbering → physical pin)
${wiring.length ? '| Block | Signal | GPIO | Physical pin |\n|---|---|---|---|\n' + wiring.map(r => `| ${r.node} | ${r.role} | GPIO${r.pin} | ${PIN_HEADER[r.pin]} |`).join('\n') : 'No GPIO pins used.'}

Useful power pins: 3.3 V = pins 1, 17 · 5 V = pins 2, 4 · GND = pins 6, 9, 14, 20, 25, 30, 34, 39.
${warns ? '\n### ⚠ Safety notes\n' + warns + '\n' : ''}${arduino.length ? `\n## Arduino\nUpload ${arduino.map(n => `\`arduino/${n.name}/${n.name}.ino\``).join(', ')} with the Arduino IDE **before** running the robot, then plug the Arduino into a Pi USB port.\n` : ''}
## 5. Blocks in this project
| Node | Block |
|---|---|
${nodes}

## 6. Topics
| Topic | Type | Published by | Used by |
|---|---|---|---|
${topics || '| — | — | — | — |'}

## 7. Handy commands
\`\`\`bash
source /opt/ros/$(cat .ros_distro)/setup.bash && source install/setup.bash
ros2 node list                 # running nodes
ros2 topic list                # all topics
ros2 topic echo /topic_name    # see the messages
ros2 topic pub --once /blink std_msgs/msg/Bool "{data: true}"
\`\`\`
Change settings in \`src/${project.pkg}/config/params.yaml\`, then restart \`./run.sh\` (no rebuild needed, unless build.sh said it fell back to a build without --symlink-install).
${tfNodes(project).length ? `\nSensor positions are published as static TF (\`${project.base_frame || 'base_link'}\` → ${tfNodes(project).map(t => '\`' + t.frame + '\`').join(', ')}), so RViz and SLAM tools can place the data correctly.\n` : ''}${project.respawn === false ? '' : '\nCrashed nodes restart automatically after 3 s (respawn).\n'}
## 9. Troubleshooting
| Symptom | Fix |
|---|---|
| \`Permission denied\` on GPIO / serial / I2C | Reboot once after \`install_dependencies.sh\`, then \`./doctor.sh\` |
| Lidar or Arduino not found | \`ls /dev/ttyUSB* /dev/ttyACM*\` and set that port in the builder |
| Robot drives the wrong way | Enable "Reverse left/right motor" in the wheels block |
| Motors buzz but do not turn | Raise "Minimum power to move" |
| Pi reboots when motors start | Power the motors from a separate battery (common GND) |
| PC does not see the Pi's topics | Same \`ROS_DOMAIN_ID\` on both, same network, firewall off |
| Install failed half-way | Read \`install.log\`, fix the network, run the script again |

## 8. Folder layout
\`\`\`
${project.name}/
├── install_dependencies.sh   installs ROS 2 + libraries
├── build.sh                  colcon build
├── run.sh                    ros2 launch (add --sim for simulation)
├── doctor.sh                 hardware & installation check
${hasTeleop ? '├── teleop.sh                 keyboard driving\n' : ''}├── enable_autostart.sh / disable_autostart.sh
├── scripts/ros_env.sh        finds ROS 2 (used by the other scripts)
├── project.nocode.json       re-open this project in the builder
${arduino.length ? '├── arduino/                  Arduino sketches\n' : ''}└── src/${project.pkg}/
    ├── ${project.pkg}/       one Python file per block
    ├── launch/robot.launch.py
    ├── config/params.yaml
    ├── package.xml, setup.py, setup.cfg
\`\`\`
${d.src.length ? `\nDrivers compiled from source by \`install_dependencies.sh\`: ${d.src.map(s => s.dir).join(', ')}.\n` : ''}`;
}

function generateFiles(original) {
  const project = original._resolved ? original : resolve(original);
  const P = project.pkg; const W = project.name;
  const files = [];
  const add = (path, content, exec) => files.push({ path: `${W}/${path}`, content, exec: !!exec });
  add('install_dependencies.sh', genInstall(project), true);
  add('build.sh', genBuild(project), true);
  add('run.sh', genRun(project), true);
  const tele = genTeleop(project); if (tele) add('teleop.sh', tele, true);
  const auto = genAutostart(project);
  add('enable_autostart.sh', auto.enable, true);
  add('disable_autostart.sh', auto.disable, true);
  add('doctor.sh', genDoctor(project), true);
  add('scripts/ros_env.sh', genRosEnv(project));
  add('README.md', genReadme(project));
  add('project.nocode.json', JSON.stringify(original, null, 2) + '\n');
  add('smoke_test.sh', genSmokeTest(project), true);
  add('docs/architecture.md', genArchitecture(project));
  const can = genCanSetup(project); if (can) add('can_setup.sh', can, true);
  const dk = genDocker(project, collectDeps(project));
  add('docker/Dockerfile', dk.dockerfile);
  add('docker/docker-compose.yml', dk.compose);
  if ((project.interfaces || []).length) genIfacePackage(project).forEach(f => add(f.path, f.content));
  add('.gitignore', 'build/\ninstall/\nlog/\n.ros_distro\ninstall.log\n');
  add(`src/${P}/package.xml`, genPackageXml(project));
  add(`src/${P}/setup.py`, genSetupPy(project));
  add(`src/${P}/setup.cfg`, genSetupCfg(project));
  add(`src/${P}/resource/${P}`, '');
  add(`src/${P}/${P}/__init__.py`, '');
  add(`src/${P}/launch/robot.launch.py`, genLaunch(project));
  add(`src/${P}/config/params.yaml`, genParamsYaml(project));
  project.nodes.forEach(n => {
    const b = blockOf(n);
    if (!b.external) add(`src/${P}/${P}/${n.name}.py`, b.code(n, n.params, rosParams(n)), true);
    if (b.extraFiles) b.extraFiles(n, n.params).forEach(f => add(f.path, f.content));
  });
  return files;
}

/* ---------- ZIP (store, no compression) ---------- */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xFFFFFFFF; for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder();
  const now = new Date();
  const dosTime = ((now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1)) & 0xFFFF;
  const dosDate = (((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate()) & 0xFFFF;
  const locals = []; const centrals = []; let offset = 0;
  files.forEach(f => {
    const name = enc.encode(f.path); const data = enc.encode(f.content); const crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    locals.push(new Uint8Array(lh.buffer), name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, (3 << 8) | 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true);
    ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true);
    ch.setUint32(20, data.length, true); ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true);
    ch.setUint16(30, 0, true); ch.setUint16(32, 0, true); ch.setUint16(34, 0, true); ch.setUint16(36, 0, true);
    ch.setUint32(38, ((f.exec ? 0o100755 : 0o100644) << 16) >>> 0, true); ch.setUint32(42, offset, true);
    centrals.push(new Uint8Array(ch.buffer), name);
    offset += 30 + name.length + data.length;
  });
  const cdSize = centrals.reduce((s, a) => s + a.length, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  const parts = [...locals, ...centrals, new Uint8Array(end.buffer)];
  const total = parts.reduce((s, a) => s + a.length, 0);
  const out = new Uint8Array(total); let pos = 0;
  parts.forEach(a => { out.set(a, pos); pos += a.length; });
  return out;
}

/* ---------- templates (v3: general / industrial) ---------- */
function builder(pr) {
  return {
    node(type, name, x, y, params) { const n = addNode(pr, type, params); if (name) n.name = name; n.x = x; n.y = y; return n; },
    ch(kind, name, type, x, y, qos) { const c = addChannel(pr, kind, name, type, x, y); if (qos) c.qos = { ...c.qos, ...qos }; return c; },
    link(n, c, role, port, cfg) { const l = addLink(pr, n.id, c.id, role, port); if (cfg) l.cfg = { ...l.cfg, ...cfg }; return l; },
    auto(n) { autoLink(pr, n, { x: n.x, y: n.y }); },
    port(n, key) { const l = pr.links.find(x => x.node === n.id && x.port === key); return l ? pr.channels.find(c => c.id === l.channel) : null; },
  };
}
const F2 = (f, e) => ({ f, e });
const S2 = (v, e) => ({ v, e });
function T(name, desc, build) { return { name, desc, build }; }
const TEMPLATES = [
  T('Pub / sub / service / action tour', 'Three Function nodes that use every link type: a counter publishes, a monitor listens and starts a job (action) every 10 counts, a worker executes it. Includes a custom action.', pr => {
    pr.name = 'tour_ws'; pr.pkg = 'tour';
    pr.interfaces = [{ kind: 'action', name: 'RunJob', description: 'Produce a number of parts', goal: [{ t: 'int32', n: 'parts' }], result: [{ t: 'bool', n: 'ok' }, { t: 'int32', n: 'produced' }], feedback: [{ t: 'float32', n: 'progress' }, { t: 'int32', n: 'done' }] }];
    const B = builder(pr);
    const counter = B.node('custom', 'counter', 20, 40, { description: 'Counts up once per second; /counter/reset sets it back to 0', state: [{ name: 'count', init: '0' }] });
    const monitor = B.node('custom', 'monitor', 620, 40, { description: 'Starts a job every 10 counts', state: [{ name: 'last_result', init: "''" }] });
    const worker = B.node('custom', 'worker', 620, 330, { description: 'Executes jobs and reports progress', params: [{ name: 'seconds_per_part', type: 'float', value: '0.5' }], state: [] });
    const cnt = B.ch('topic', '/counter', 'std_msgs/msg/Int32', 330, 60);
    const reset = B.ch('service', '/counter/reset', 'std_srvs/srv/Trigger', 330, 170);
    const job = B.ch('action', '/run_job', '@/action/RunJob', 330, 330);
    B.link(counter, cnt, 'pub', null, { mode: 'timer', rate_hz: 1, assign: [F2('data', 's.count')], store: [S2('count', 's.count + 1')] });
    B.link(counter, reset, 'server', null, { assign: [F2('success', 'True'), F2('message', "f'counter was {s.count}'")], store: [S2('count', '0')] });
    const goal = B.link(monitor, job, 'aclient', null, { mode: 'event', assign: [F2('parts', 'msg.data // 10')], store: [S2('last_result', "f'{msg.produced} parts ok={msg.ok}'")] });
    B.link(monitor, cnt, 'sub', null, { cond: 'msg.data > 0 and msg.data % 10 == 0', log: true, triggers: [goal.id] });
    B.link(worker, job, 'aserver', null, { duration: 'goal.parts * p.seconds_per_part', steps: 'goal.parts', single: true, feedback: [F2('progress', 'progress'), F2('done', 'step')], result: [F2('ok', 'True'), F2('produced', 'goal.parts')] });
  }),
  T('PLC station (Modbus TCP)', 'A PLC over Modbus TCP: speed, part counter and run coil. A station controller offers /station/start and /station/stop services, publishes a custom StationStatus message, and the data is watched, recorded and sent to MQTT.', pr => {
    pr.name = 'plc_station_ws'; pr.pkg = 'plc_station';
    pr.interfaces = [{ kind: 'msg', name: 'StationStatus', description: 'Status of the station', fields: [{ t: 'builtin_interfaces/Time', n: 'stamp' }, { t: 'string', n: 'state' }, { t: 'float64', n: 'speed' }, { t: 'uint32', n: 'parts' }, { t: 'bool', n: 'plc_online' }] }];
    const B = builder(pr);
    const plc = B.node('modbus', 'plc', 20, 40, { host: '192.168.1.10', points: [
      { name: 'speed', area: 'holding', address: 0, dtype: 'uint16', scale: 0.1, write: false },
      { name: 'part_count', area: 'holding', address: 2, dtype: 'uint32', scale: 1, write: false },
      { name: 'run', area: 'coil', address: 0, dtype: 'bool', scale: 1, write: true },
    ] });
    B.auto(plc);
    const st = B.node('custom', 'station', 620, 120, { description: 'Start/stop logic and status for the station', state: [{ name: 'running', init: 'False' }, { name: 'speed', init: '0.0' }, { name: 'parts', init: '0' }, { name: 'online', init: 'False' }] });
    const run = B.port(plc, 'set:run');
    const cmd = B.link(st, run, 'pub', null, { mode: 'event', assign: [F2('data', 's.running')], log: true });
    B.link(st, B.port(plc, 'pt:speed'), 'sub', null, { store: [S2('speed', 'msg.data')], log: false });
    B.link(st, B.port(plc, 'pt:part_count'), 'sub', null, { store: [S2('parts', 'int(msg.data)')], log: false });
    B.link(st, B.port(plc, 'connected'), 'sub', null, { store: [S2('online', 'msg.data')], log: false });
    const start = B.ch('service', '/station/start', 'std_srvs/srv/Trigger', 920, 40);
    const stop = B.ch('service', '/station/stop', 'std_srvs/srv/Trigger', 920, 130);
    const status = B.ch('topic', '/station/status', '@/msg/StationStatus', 920, 240, { durability: 'transient_local', depth: 1 });
    B.link(st, start, 'server', null, { assign: [F2('success', 's.online'), F2('message', "'started' if s.online else 'PLC offline'")], store: [S2('running', 's.online')], triggers: [cmd.id] });
    B.link(st, stop, 'server', null, { assign: [F2('success', 'True'), F2('message', "'stopped'")], store: [S2('running', 'False')], triggers: [cmd.id] });
    B.link(st, status, 'pub', null, { mode: 'timer', rate_hz: 1, assign: [F2('stamp', 'now()'), F2('state', "'OFFLINE' if not s.online else ('RUNNING' if s.running else 'STOPPED')"), F2('speed', 's.speed'), F2('parts', 's.parts'), F2('plc_online', 's.online')] });
    const wd = B.node('watchdog', 'watchdog', 920, 360);
    B.link(wd, B.port(plc, 'pt:speed'), 'sub', 'watch'); B.link(wd, status, 'sub', 'watch');
    B.auto(wd);
    const rec = B.node('recorder', 'recorder', 1220, 240);
    B.link(rec, status, 'sub', 'rec'); B.link(rec, B.port(plc, 'pt:speed'), 'sub', 'rec');
    const mq = B.node('mqtt', 'scada', 620, 470, { host: '192.168.1.50', map: [{ dir: 'to_mqtt', mqtt_topic: 'factory/station1/speed', name: 'speed', ros_type: 'Float64' }] });
    B.link(mq, B.port(plc, 'pt:speed'), 'sub', 'out:speed');
  }),
  T('Sensor gateway (4-20 mA → alarm lamp + MQTT)', 'An analog pressure sensor on an ADS1115. A Function node compares it with a limit parameter and drives an alarm lamp; values go to an MQTT broker for SCADA/cloud.', pr => {
    pr.name = 'sensor_gateway_ws'; pr.pkg = 'sensor_gateway';
    const B = builder(pr);
    const adc = B.node('ads1115', 'analog_in', 20, 60); B.auto(adc);
    const al = B.node('custom', 'pressure_alarm', 620, 60, { description: 'Alarm when the pressure is above the limit', params: [{ name: 'limit_bar', type: 'float', value: '8.0' }], state: [{ name: 'pressure', init: '0.0' }] });
    const pin = B.port(adc, 'ch:pressure_bar');
    B.link(al, pin, 'sub', null, { store: [S2('pressure', 'msg.data')], log: false });
    const alarm = B.ch('topic', '/pressure/alarm', 'std_msgs/msg/Bool', 920, 60);
    B.link(al, alarm, 'pub', null, { mode: 'timer', rate_hz: 2, assign: [F2('data', 's.pressure > p.limit_bar')] });
    const lamp = B.node('gpio_output', 'alarm_lamp', 1220, 40, { pin: 17 });
    B.link(lamp, alarm, 'sub', 'topic');
    const mq = B.node('mqtt', 'cloud', 620, 300, { host: 'broker.local', map: [{ dir: 'to_mqtt', mqtt_topic: 'site/pump1/pressure', name: 'pressure', ros_type: 'Float64' }, { dir: 'to_mqtt', mqtt_topic: 'site/pump1/alarm', name: 'alarm', ros_type: 'Bool' }] });
    B.link(mq, pin, 'sub', 'out:pressure'); B.link(mq, alarm, 'sub', 'out:alarm');
    const cpu = B.node('cpu_temp', 'pi_health', 20, 300); B.auto(cpu);
    const wd = B.node('watchdog', 'watchdog', 920, 300); B.link(wd, pin, 'sub', 'watch'); B.auto(wd);
  }),
  T('CAN motor drive supervisor', 'A motor controller on CAN: RPM and temperature are received, a target RPM is sent every 100 ms. A supervisor offers an enable service and cuts the command when the motor overheats.', pr => {
    pr.name = 'can_motor_ws'; pr.pkg = 'can_motor';
    const B = builder(pr);
    const can = B.node('can_bus', 'can', 20, 60); B.auto(can);
    const sup = B.node('custom', 'motor_supervisor', 620, 60, { description: 'Enable, speed command and over-temperature protection', params: [{ name: 'max_temp_c', type: 'float', value: '80' }], state: [{ name: 'enabled', init: 'False' }, { name: 'target', init: '0.0' }, { name: 'temp', init: '0.0' }] });
    const tgt = B.port(can, 'tx:target_rpm');
    const cmdOut = B.link(sup, tgt, 'pub', null, { mode: 'timer', rate_hz: 10, assign: [F2('data', 's.target if (s.enabled and s.temp < p.max_temp_c) else 0.0')] });
    B.link(sup, B.port(can, 'rx:motor_temp'), 'sub', null, { store: [S2('temp', 'msg.data')], log: false });
    const req = B.ch('topic', '/motor/target_rpm', 'std_msgs/msg/Float64', 330, 330);
    B.link(sup, req, 'sub', null, { store: [S2('target', 'clamp(msg.data, 0, 3000)')], log: true });
    const en = B.ch('service', '/motor/enable', 'std_srvs/srv/SetBool', 330, 430);
    B.link(sup, en, 'server', null, { assign: [F2('success', 'True'), F2('message', "'enabled' if msg.data else 'disabled'")], store: [S2('enabled', 'msg.data')] });
    const hot = B.ch('topic', '/motor/overheat', 'std_msgs/msg/Bool', 920, 300);
    B.link(sup, hot, 'pub', null, { mode: 'timer', rate_hz: 1, assign: [F2('data', 's.temp >= p.max_temp_c')] });
    const rec = B.node('recorder', 'recorder', 920, 420); B.link(rec, B.port(can, 'rx:motor_rpm'), 'sub', 'rec'); B.link(rec, B.port(can, 'rx:motor_temp'), 'sub', 'rec');
    void cmdOut;
  }),
  T('Mobile robot (Arduino motors + lidar + keyboard)', 'Keyboard driving with automatic anti-collision from an RPLIDAR, motors driven by an Arduino, web bridge for phone/Foxglove.', pr => {
    pr.name = 'mobile_robot_ws'; pr.pkg = 'mobile_robot';
    const B = builder(pr);
    const tp = B.node('teleop', 'teleop', 20, 40, { topic: '/cmd_vel_teleop' }); B.auto(tp);
    const ld = B.node('rplidar', 'lidar', 20, 260); B.auto(ld);
    const ss = B.node('safety_stop', 'safety_stop', 620, 120); B.auto(ss);
    const ar = B.node('serial_drive', 'motors', 1220, 120); B.auto(ar);
    const rb = B.node('rosbridge', 'web_bridge', 620, 420);
    const cpu = B.node('cpu_temp', 'pi_health', 20, 470); B.auto(cpu);
    void rb;
  }),
  T('Empty project', 'Start from a blank canvas.', pr => { pr.name = 'my_robot_ws'; pr.pkg = 'my_robot'; }),
];
function fromTemplate(i) { const pr = newProject(); TEMPLATES[i].build(pr); return pr; }

const api = { GEN_VERSION, MOUNT_SECTION, tfNodes, genDoctor, CATALOG, PRIMS, FIELD_MSG_TYPES, CHANNEL_KINDS, DEFAULT_TYPE, ROLE_LABEL, OUT_ROLES, IN_ROLES, IFACE_SECTIONS, IFACE_SECTION_LABEL, resolve, portsOf, addChannel, addLink, removeNode, removeChannel, autoLink, migrate, typeSections, resolveType, fullType, shortType, ifacePkg, ifaceText, defaultCfg, rolesFor, exprProblem, knownType, rows, BLOCKS, CATEGORIES, MSG, PIN_HEADER, PIN_NOTES, PINS_ALL, TEMPLATES, pinLabel, normTopic, asBool,
  newProject, addNode, uniqueName, defaultParams, visibleFields, blockOf, pubsOf, subsOf, gpioOf, rosParams,
  validate, topicMap, generateFiles, makeZip, crc32, genWiring, collectDeps, fromTemplate };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.NoCode = api;
})(typeof window !== 'undefined' ? window : globalThis);
