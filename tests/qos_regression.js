// Regression for the QoS bug found in review: a best-effort / transient-local channel shared with drivers
// must still deliver data. Generates tests/out/qos_ws; build and run it with ROS 2 to verify.
// Function node publishes on a best-effort channel to an LED driver (reliable subscriber),
// and subscribes (transient_local channel) to a CPU-temperature driver (volatile publisher).
const fs = require('fs'), path = require('path'); const C = require('../src/core.js');
const pr = C.newProject(); pr.name = 'qos_ws'; pr.pkg = 'qos_case';
const fn = C.addNode(pr, 'custom'); fn.name = 'logic'; fn.params.state = [{ name: 't', init: '0.0' }, { name: 'n', init: '0' }];
const led = C.addNode(pr, 'gpio_output'); led.name = 'lamp';
const cpu = C.addNode(pr, 'cpu_temp'); cpu.name = 'cpu';
const lampCh = C.addChannel(pr, 'topic', '/lamp', 'std_msgs/msg/Bool', 0, 0); lampCh.qos.reliability = 'best_effort';
const tCh = C.addChannel(pr, 'topic', '/cpu_temp', 'sensor_msgs/msg/Temperature', 0, 0); tCh.qos.durability = 'transient_local';
const outCh = C.addChannel(pr, 'topic', '/seen', 'std_msgs/msg/Int32', 0, 0);
C.addLink(pr, led.id, lampCh.id, 'sub', 'topic');
C.addLink(pr, cpu.id, tCh.id, 'pub', 'topic');
const pub = C.addLink(pr, fn.id, lampCh.id, 'pub'); pub.cfg = { ...pub.cfg, mode: 'timer', rate_hz: 2, assign: [{ f: 'data', e: 's.n % 2 == 0' }], store: [{ v: 'n', e: 's.n + 1' }] };
const sub = C.addLink(pr, fn.id, tCh.id, 'sub'); sub.cfg = { ...sub.cfg, store: [{ v: 't', e: 'msg.temperature' }], log: true };
const seen = C.addLink(pr, fn.id, outCh.id, 'pub'); seen.cfg = { ...seen.cfg, mode: 'timer', rate_hz: 2, assign: [{ f: 'data', e: 'int(s.t)' }] };
console.log(C.validate(pr).filter(i => i.level !== 'info').map(i => i.level + ': ' + i.msg).join('\n') || 'no issues');
const out = path.join(__dirname, 'out'); fs.rmSync(out, { recursive: true, force: true });
C.generateFiles(pr).forEach(f => { const p = path.join(out, f.path); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.content); if (f.exec) fs.chmodSync(p, 0o755); });
