// Generates every example (plus one project containing every block) into tests/out/<name>_ws and .zip.
// Then, with ROS 2 sourced:  cd tests/out/<name>_ws && ./build.sh && ./smoke_test.sh
const fs = require('fs'), path = require('path');
const C = require('../src/core.js');
const out = path.join(__dirname, 'out'); fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out);
const projects = C.TEMPLATES.slice(0, 5).map((_, i) => C.fromTemplate(i));
// every block at once (drivers auto-linked)
const all = C.newProject(); all.name = 'all_blocks_ws'; all.pkg = 'all_blocks';
let y = 0; Object.keys(C.BLOCKS).filter(t => !['rplidar','ydlidar','rosbridge','teleop'].includes(t)).forEach(t => { const n = C.addNode(all, t, t === 'ydlidar' ? { port: '/dev/ttyUSB1' } : t === 'serial_line' ? { port: '/dev/ttyUSB2' } : {}); n.x = 0; n.y = (y += 200); C.autoLink(all, n, { x: 0, y }); });
projects.push(all);
projects.forEach(pr => {
  const files = C.generateFiles(pr);
  const errs = C.validate(pr).filter(i => i.level === 'error');
  console.log(pr.name, files.length, 'files', errs.length ? 'ERRORS: ' + errs.map(e => e.msg).join(' | ') : '');
  files.forEach(f => { const p = path.join(out, f.path); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, f.content); if (f.exec) fs.chmodSync(p, 0o755); });
  fs.writeFileSync(path.join(out, pr.name + '.zip'), C.makeZip(files));
});
