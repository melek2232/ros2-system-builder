(function () {
'use strict';
const C = window.NoCode;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const CAT_COLOR = { Custom: 'var(--c-custom)', Industrial: 'var(--c-industrial)', Basics: 'var(--c-basics)', Sensors: 'var(--c-sensors)', Actuators: 'var(--c-actuators)', Logic: 'var(--c-logic)', Control: 'var(--c-control)', Monitoring: 'var(--c-monitor)', Channels: 'var(--accent)' };
const KIND_COLOR = { topic: '#38bdf8', service: '#fbbf24', action: '#c084fc' };
const KIND_ICON = { topic: 'T', service: 'S', action: 'A' };
const TYPE_COLOR = { Bool: '#facc15', Twist: '#f472b6', Range: '#22d3ee', LaserScan: '#34d399', Image: '#a78bfa', CompressedImage: '#a78bfa', Imu: '#60a5fa', Temperature: '#f87171', Float64: '#7dd3fc', Float32: '#7dd3fc', String: '#cbd5e1', Int32: '#a5b4fc' };
const ROLE_BADGE = { pub: 'PUB', sub: 'SUB', server: 'SRV', client: 'CALL', aserver: 'EXEC', aclient: 'GOAL' };
const STORE = 'ros2-nocode-project-v1';
const SEEN = 'ros2-nocode-welcome-seen-v3';
const IS_MAC = /Mac|iPhone|iPad/.test(navigator.platform || '');
const MOD = IS_MAC ? '⌘' : 'Ctrl';
const short = t => C.shortType(t);
const colorOf = (kind, type) => kind === 'topic' ? (TYPE_COLOR[short(type)] || KIND_COLOR.topic) : KIND_COLOR[kind];

const stored = load();
let project = stored || C.fromTemplate(0);
let sel = null;             // { kind: 'node'|'channel'|'link', id }
let tab = 'graph';
let currentFile = null;
let currentIface = null;
let issues = [];
let R = C.resolve(project);
const view = { x: 0, y: 0, z: 1 };

/* ---------- persistence ---------- */
function load() { try { const s = localStorage.getItem(STORE); return s ? sanitize(JSON.parse(s)) : null; } catch (e) { return null; } }
function persist() { try { localStorage.setItem(STORE, JSON.stringify(project)); } catch (e) { /* storage unavailable */ } }
function flag(k, v) { try { if (v === undefined) return localStorage.getItem(k); localStorage.setItem(k, v); } catch (e) { return null; } return null; }
function sanitize(pr) {
  if (!pr || !Array.isArray(pr.nodes)) throw new Error('Not a ROS 2 No-Code project file');
  const out = { ...C.newProject(), ...pr, nodes: [] };
  pr.nodes.forEach(n => {
    if (!C.BLOCKS[n.type]) return;
    out.nodes.push({ id: n.id || ('n' + Math.random().toString(36).slice(2)), type: n.type, name: String(n.name || n.type), params: { ...C.defaultParams(n.type), ...(n.params || {}) }, x: n.x, y: n.y });
  });
  out.channels = Array.isArray(pr.channels) ? pr.channels : [];
  out.links = Array.isArray(pr.links) ? pr.links.filter(l => out.nodes.some(n => n.id === l.node) && out.channels.some(c => c.id === l.channel)) : [];
  out.interfaces = Array.isArray(pr.interfaces) ? pr.interfaces : [];
  if (!(pr.version >= 3)) { out.version = 2; C.migrate(out); }
  out.version = 3; out.generator = C.GEN_VERSION;
  return out;
}

/* ---------- undo / redo ---------- */
let undoStack = [], redoStack = [], lastSnap = JSON.stringify(project), commitT = 0;
function commit() {
  clearTimeout(commitT); commitT = 0;
  const s = JSON.stringify(project);
  if (s === lastSnap) return;
  undoStack.push(lastSnap); if (undoStack.length > 150) undoStack.shift();
  redoStack = []; lastSnap = s; updateUndo();
}
function commitSoon() { clearTimeout(commitT); commitT = setTimeout(commit, 450); }
function restore(snap) { project = JSON.parse(snap); lastSnap = snap; if (sel && !findSel()) sel = null; syncProjectFields(); refresh(true); updateUndo(); }
function undo() { commit(); if (!undoStack.length) return toast('Nothing to undo'); redoStack.push(lastSnap); restore(undoStack.pop()); toast('Undone'); }
function redo() { if (!redoStack.length) return toast('Nothing to redo'); undoStack.push(lastSnap); restore(redoStack.pop()); toast('Redone'); }
function updateUndo() { const u = $('#b-undo'), r = $('#b-redo'); if (u) u.disabled = !undoStack.length && !commitT; if (r) r.disabled = !redoStack.length; }

/* ---------- downloads ---------- */
let downloads = null;
const dlReady = (window.claude && typeof window.claude.use === 'function')
  ? window.claude.use('downloads').then(d => { downloads = d; return d; }).catch(() => null)
  : Promise.resolve(null);
async function saveFile(filename, data) {
  await dlReady;
  if (downloads) {
    try { await downloads.save({ filename, data: new Blob([data]) }); toast(`Saved ${filename}`); }
    catch (e) {
      if (e && e.code === 'declined') toast('Download cancelled');
      else if (e && e.code === 'rate_limited') toast('A download prompt is already open');
      else toast('Downloads are not available in this view');
    }
    return;
  }
  const url = URL.createObjectURL(new Blob([data]));
  const a = document.createElement('a'); a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
  toast(`Saved ${filename}`);
}
let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2800); }

/* ---------- lookups ---------- */
const nodeById = id => project.nodes.find(n => n.id === id);
const chById = id => project.channels.find(c => c.id === id);
const linkById = id => project.links.find(l => l.id === id);
const rNode = id => R.nodes.find(n => n.id === id);
function findSel() {
  if (!sel) return null;
  return sel.kind === 'node' ? nodeById(sel.id) : sel.kind === 'channel' ? chById(sel.id) : linkById(sel.id);
}
function select(kind, id) { sel = kind ? { kind, id } : null; renderInspector(); renderGraph(); }
function typeLabel(t) { return t && t.startsWith('@/') ? `${C.ifacePkg(project)}/${t.slice(2)}` : C.fullType(t); }

/* ---------- palette ---------- */
const CHANNEL_ITEMS = [
  { type: 'ch:topic', label: 'Topic', icon: 'T', desc: 'A named data stream. Nodes publish to it or subscribe to it.' },
  { type: 'ch:service', label: 'Service', icon: 'S', desc: 'A request → response call (start, stop, reset, read a value…).' },
  { type: 'ch:action', label: 'Action', icon: 'A', desc: 'A long task with progress feedback and a result (move, produce, home…).' },
];
function renderPalette() {
  const q = $('#pal-search').value.trim().toLowerCase();
  const match = b => !q || (b.label + ' ' + b.desc).toLowerCase().includes(q);
  const item = (b, cat) => `<div class="blk" draggable="true" data-type="${b.type}" title="${esc(b.desc)}">
        <div class="ic" style="background:${b.type.startsWith('ch:') ? KIND_COLOR[b.type.slice(3)] : CAT_COLOR[cat]}">${esc(b.icon)}</div>
        <div><div class="t">${esc(b.label)}</div><div class="d">${esc(shortDesc(b.desc))}</div></div></div>`;
  let html = '';
  const ch = CHANNEL_ITEMS.filter(match);
  if (ch.length) html += `<div class="cat"><h4><i style="background:var(--accent)"></i>Channels</h4>${ch.map(b => item(b, 'Channels')).join('')}</div>`;
  C.CATEGORIES.forEach(cat => {
    const items = Object.values(C.BLOCKS).filter(b => b.cat === cat && match(b));
    if (items.length) html += `<div class="cat"><h4><i style="background:${CAT_COLOR[cat]}"></i>${cat === 'Custom' ? 'Your logic' : cat}</h4>${items.map(b => item(b, cat)).join('')}</div>`;
  });
  $('#palette').innerHTML = html || '<div class="pal-foot">No block matches.</div>';
}
function shortDesc(d) { const s = d.split(/(?<=\.)\s/)[0]; return s.length > 92 ? s.slice(0, 90) + '…' : s; }

function addItem(type, x, y) {
  const at = (x == null) ? freeSpot() : { x: Math.round(x), y: Math.round(y) };
  if (type.startsWith('ch:')) {
    const kind = type.slice(3);
    const c = C.addChannel(project, kind, `/new_${kind}`, C.DEFAULT_TYPE[kind], at.x, at.y);
    sel = { kind: 'channel', id: c.id }; changed(true); commit(); toast(`New ${kind} ${c.name} — set its name and type on the right`);
    return;
  }
  const n = C.addNode(project, type);
  n.x = at.x; n.y = at.y;
  if (!C.BLOCKS[type].custom) C.autoLink(project, n, at);
  sel = { kind: 'node', id: n.id }; changed(true); commit();
  toast(C.BLOCKS[type].custom ? `Added "${n.name}" — drag from its + handles to link it` : `Added "${n.name}" with its topics`);
}
function freeSpot() {
  const vx = Math.max(0, Math.round(-view.x / view.z + 30)), vy = Math.max(0, Math.round(-view.y / view.z + 30));
  const boxes = [...project.nodes.map(n => ({ x: n.x, y: n.y, w: NW, h: 140 })), ...project.channels.map(c => ({ x: c.x, y: c.y, w: CW, h: CH }))];
  for (let row = 0; row < 40; row++) for (let col = 0; col < 4; col++) {
    const x = vx + col * 300, y = vy + row * 50;
    if (!boxes.some(b => x < b.x + b.w + 20 && x + NW + 20 > b.x && y < b.y + b.h + 20 && y + 150 > b.y)) return { x, y };
  }
  return { x: vx, y: vy };
}

/* ---------- geometry ---------- */
const NW = 290, HEAD = 46, ROW = 22, CW = 220, CH = 46;
function nodeRows(rn) {
  const b = C.blockOf(rn);
  if (b.custom) {
    const ios = rn.params._io;
    return { ins: ios.filter(io => C.IN_ROLES.has(io.role)).map(io => ({ link: io.id, label: io.chName, role: io.role, kind: io.kind, type: io.type })),
      outs: ios.filter(io => C.OUT_ROLES.has(io.role)).map(io => ({ link: io.id, label: io.chName, role: io.role, kind: io.kind, type: io.type })), custom: true };
  }
  const ports = C.portsOf(R, rn);
  const linkFor = key => project.links.filter(l => l.node === rn.id && l.port === key);
  const mk = pt => { const ls = linkFor(pt.key); return { key: pt.key, label: pt.type === '*' ? (pt.label || pt.key) : (ls.length ? (chById(ls[0].channel) || {}).name : pt.topic), type: pt.type, multi: pt.multi, links: ls.map(l => l.id), kind: 'topic' }; };
  return { ins: ports.filter(p => p.dir === 'in').map(mk), outs: ports.filter(p => p.dir === 'out').map(mk), custom: false };
}
function nodeGeom(rn) {
  const r = nodeRows(rn);
  const n = Math.max(r.ins.length + (r.custom ? 1 : 0), r.outs.length + (r.custom ? 1 : 0), 1);
  return { ...r, h: HEAD + n * ROW + 28 };
}
function inY(n, i) { return n.y + HEAD + i * ROW + 10; }
function bbox() {
  const items = [...project.nodes.map(n => ({ x: n.x, y: n.y, w: NW, h: 160 })), ...project.channels.map(c => ({ x: c.x, y: c.y, w: CW, h: CH }))];
  if (!items.length) return { x: 0, y: 0, w: 600, h: 400 };
  let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
  items.forEach(b => { x1 = Math.min(x1, b.x); y1 = Math.min(y1, b.y); x2 = Math.max(x2, b.x + b.w); y2 = Math.max(y2, b.y + b.h); });
  return { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
}
function tidy() {
  /* Layered layout that tolerates feedback loops: breadth-first from the data sources. */
  const lv = {}; const nodes = project.nodes, chans = project.channels, links = project.links;
  const inLinks = id => links.filter(l => l.node === id && C.IN_ROLES.has(l.role));
  const producers = cid => links.filter(l => l.channel === cid && C.OUT_ROLES.has(l.role));
  const isSource = n => inLinks(n.id).every(l => !producers(l.channel).some(p => p.node !== n.id));
  let frontier = nodes.filter(isSource).map(n => n.id);
  if (!frontier.length && nodes.length) frontier = [nodes[0].id];
  frontier.forEach(id => { lv[id] = 0; });
  const bfs = () => {
    while (frontier.length) {
      const next = [];
      frontier.forEach(id => {
        links.filter(l => l.node === id && C.OUT_ROLES.has(l.role)).forEach(l => {
          if (lv[l.channel] === undefined) lv[l.channel] = lv[id] + 1;
          links.filter(k => k.channel === l.channel && C.IN_ROLES.has(k.role)).forEach(k => {
            if (lv[k.node] === undefined) { lv[k.node] = lv[l.channel] + 1; next.push(k.node); }
          });
        });
      });
      frontier = next;
    }
  };
  bfs();
  nodes.forEach(n => { if (lv[n.id] === undefined) { lv[n.id] = 0; frontier = [n.id]; bfs(); } });
  chans.forEach(c => {
    if (lv[c.id] !== undefined) return;
    const cons = links.filter(l => l.channel === c.id).map(l => lv[l.node]).filter(v => v !== undefined);
    lv[c.id] = cons.length ? Math.max(1, Math.min(...cons) - 1) : 1;
  });
  nodes.forEach(n => { if (lv[n.id] % 2) lv[n.id] += 1; });
  chans.forEach(c => { if (lv[c.id] % 2 === 0) lv[c.id] = Math.max(1, lv[c.id] - 1); });
  const cols = {};
  const X = d => 30 + Math.floor(d / 2) * (NW + CW + 90) + (d % 2 ? NW + 45 : 0);
  const order = [...nodes.map(n => ({ o: n, h: nodeGeom(rNode(n.id)).h })), ...chans.map(c => ({ o: c, h: CH }))];
  order.forEach(({ o, h }) => { const d = lv[o.id]; cols[d] = cols[d] || 30; o.x = X(d); o.y = cols[d]; cols[d] += h + 30; });
}

/* ---------- view (zoom / pan) ---------- */
function applyView() {
  const w = $('#world'); if (w) w.setAttribute('transform', `translate(${view.x},${view.y}) scale(${view.z})`);
  const g = $('#graph'); const s = 22 * view.z;
  g.style.backgroundSize = `${s}px ${s}px`; g.style.backgroundPosition = `${view.x}px ${view.y}px`;
  const zl = $('#zoom-level'); if (zl) zl.textContent = Math.round(view.z * 100) + '%';
}
function zoomAt(f, cx, cy) { const z = Math.min(2, Math.max(0.25, view.z * f)); const k = z / view.z; view.x = cx - (cx - view.x) * k; view.y = cy - (cy - view.y) * k; view.z = z; applyView(); }
function zoomCenter(f) { const r = $('#graph').getBoundingClientRect(); zoomAt(f, r.width / 2, r.height / 2); }
function fitView() {
  const r = $('#graph').getBoundingClientRect(); const b = bbox(); if (!r.width) return;
  const z = Math.min(1.1, Math.max(0.25, Math.min((r.width - 60) / b.w, (r.height - 60) / b.h)));
  view.z = z; view.x = (r.width - b.w * z) / 2 - b.x * z; view.y = Math.max(24, (r.height - b.h * z) / 2) - b.y * z; applyView();
}
function toWorld(cx, cy) { const r = $('#graph').getBoundingClientRect(); return { x: (cx - r.left - view.x) / view.z, y: (cy - r.top - view.y) / view.z }; }

/* ---------- graph render ---------- */
function trim(s, n) { s = String(s ?? ''); return s.length > n ? s.slice(0, n - 1) + '…' : s; }
function renderGraph() {
  const el = $('#graph');
  const bad = new Set(issues.filter(i => i.level === 'error' && i.nodeId).map(i => i.nodeId));
  const geo = {}; R.nodes.forEach(n => { geo[n.id] = nodeGeom(n); });
  // positions of every link endpoint on its node
  const anchor = {};
  R.nodes.forEach(n => {
    const g = geo[n.id]; const pn = nodeById(n.id);
    g.ins.forEach((r, i) => { (r.link ? [r.link] : r.links).forEach(id => { anchor[id] = { x: pn.x, y: inY(pn, i) }; }); });
    g.outs.forEach((r, i) => { (r.link ? [r.link] : r.links).forEach(id => { anchor[id] = { x: pn.x + NW, y: inY(pn, i) }; }); });
  });
  let edges = '';
  project.links.forEach(l => {
    const c = chById(l.channel); const a = anchor[l.id]; if (!c || !a) return;
    const out = C.OUT_ROLES.has(l.role);
    const p1 = out ? a : { x: c.x + CW, y: c.y + CH / 2 }, p2 = out ? { x: c.x, y: c.y + CH / 2 } : a;
    const dx = Math.max(50, Math.abs(p2.x - p1.x) * 0.45);
    const d = `M${p1.x},${p1.y} C${p1.x + dx},${p1.y} ${p2.x - dx},${p2.y} ${p2.x},${p2.y}`;
    const isSel = sel && sel.kind === 'link' && sel.id === l.id;
    edges += `<g class="ewrap${isSel ? ' sel' : ''}" data-link="${l.id}"><path class="ehit" d="${d}"/>
      <path class="edge ${c.kind}" stroke="${colorOf(c.kind, c.type)}" d="${d}" marker-end="url(#arr)"/>
      <title>${esc((nodeById(l.node) || {}).name)} ${esc(C.ROLE_LABEL[l.role])} ${esc(c.name)} — click to edit</title></g>`;
  });
  const nodes = R.nodes.map(n => {
    const b = C.blockOf(n); const g = geo[n.id]; const col = CAT_COLOR[b.cat]; const pn = nodeById(n.id);
    const row = (r, i, dir) => {
      const cy = HEAD + i * ROW + 10; const cx = dir === 'out' ? NW : 0;
      const connected = r.link || (r.links && r.links.length);
      const c = r.custom === false ? '#94a3b8' : (r.kind ? colorOf(r.kind, r.type) : '#94a3b8');
      const badge = r.role ? `<text class="rb" x="${dir === 'out' ? NW - 14 : 14}" y="${cy + 4}" text-anchor="${dir === 'out' ? 'end' : 'start'}">${ROLE_BADGE[r.role]}</text>` : '';
      const lx = dir === 'out' ? NW - (r.role ? 52 : 14) : (r.role ? 52 : 14);
      return `<g class="port" data-node="${n.id}" data-dir="${dir}" ${r.key ? `data-key="${esc(r.key)}"` : ''} ${r.link ? `data-link="${r.link}"` : ''} data-type="${esc(r.type || '')}">
        <circle cx="${cx}" cy="${cy}" r="11" class="phit"/><circle cx="${cx}" cy="${cy}" r="5.5" class="pdot" fill="${connected ? c : 'var(--panel)'}" stroke="${c}" stroke-width="1.8"/></g>
        ${badge}<text class="pt${connected ? '' : ' dim'}" x="${lx}" y="${cy + 4}" text-anchor="${dir === 'out' ? 'end' : 'start'}">${esc(trim(r.label, ((dir === 'in' ? g.outs[i] : g.ins[i]) ? 15 : 28) - (r.role ? 2 : 0)))}</text>`;
    };
    const ins = g.ins.map((r, i) => row(r, i, 'in')).join('');
    const outs = g.outs.map((r, i) => row(r, i, 'out')).join('');
    const plus = g.custom ? `
      <g class="port plus" data-node="${n.id}" data-dir="in" data-plus="1"><circle cx="0" cy="${HEAD + g.ins.length * ROW + 10}" r="11" class="phit"/><circle cx="0" cy="${HEAD + g.ins.length * ROW + 10}" r="7" class="pplus"/><text x="0" y="${HEAD + g.ins.length * ROW + 14}" text-anchor="middle" class="pp">+</text><title>Drag to a topic, service or action to RECEIVE (subscribe / serve / execute)</title></g>
      <text class="pt dim" x="14" y="${HEAD + g.ins.length * ROW + 14}">input</text>
      <g class="port plus" data-node="${n.id}" data-dir="out" data-plus="1"><circle cx="${NW}" cy="${HEAD + g.outs.length * ROW + 10}" r="11" class="phit"/><circle cx="${NW}" cy="${HEAD + g.outs.length * ROW + 10}" r="7" class="pplus"/><text x="${NW}" y="${HEAD + g.outs.length * ROW + 14}" text-anchor="middle" class="pp">+</text><title>Drag to a topic, service or action to SEND (publish / call / send goals)</title></g>
      <text class="pt dim" x="${NW - 14}" y="${HEAD + g.outs.length * ROW + 14}" text-anchor="end">output</text>` : '';
    const isSel = sel && sel.kind === 'node' && sel.id === n.id;
    return `<g class="gnode${isSel ? ' sel' : ''}${bad.has(n.id) ? ' haserr' : ''}" data-id="${n.id}" transform="translate(${pn.x},${pn.y})">
      <rect class="body" width="${NW}" height="${g.h}" rx="10"/><rect width="${NW}" height="4" rx="2" fill="${col}"/>
      <rect x="10" y="12" width="36" height="20" rx="5" fill="${col}"/><text x="28" y="26" text-anchor="middle" class="icn">${esc(b.icon)}</text>
      <text class="nm" x="54" y="22">${esc(trim(n.name, 22))}</text><text class="lb" x="54" y="37">${esc(trim(b.label, 32))}</text>
      ${ins}${outs}${plus}
      ${bad.has(n.id) ? `<circle cx="${NW - 9}" cy="9" r="7" fill="var(--err)"/><text x="${NW - 9}" y="13" text-anchor="middle" class="bang">!</text>` : ''}
    </g>`;
  }).join('');
  const chans = project.channels.map(c => {
    const isSel = sel && sel.kind === 'channel' && sel.id === c.id; const col = KIND_COLOR[c.kind];
    const linked = project.links.filter(l => l.channel === c.id);
    return `<g class="gch${isSel ? ' sel' : ''}${bad.has(c.id) ? ' haserr' : ''}" data-ch="${c.id}" transform="translate(${c.x},${c.y})">
      <rect class="cbody ${c.kind}" width="${CW}" height="${CH}" rx="${c.kind === 'topic' ? 23 : 8}" style="stroke:${col}"/>
      <circle cx="22" cy="23" r="12" fill="${col}"/><text x="22" y="27.5" text-anchor="middle" class="cki">${KIND_ICON[c.kind]}</text>
      <text class="cn" x="42" y="20">${esc(trim(c.name, 23))}</text><text class="ct" x="42" y="36">${esc(trim(short(c.type), 24))}${c.kind === 'topic' && c.qos && (c.qos.reliability === 'best_effort' || c.qos.durability === 'transient_local') ? ' · qos' : ''}</text>
      <g class="chh" data-ch="${c.id}" data-side="in"><circle cx="0" cy="23" r="11" class="phit"/><circle cx="0" cy="23" r="5" class="pdot" fill="${linked.some(l => C.OUT_ROLES.has(l.role)) ? col : 'var(--panel)'}" stroke="${col}" stroke-width="1.8"/></g>
      <g class="chh" data-ch="${c.id}" data-side="out"><circle cx="${CW}" cy="23" r="11" class="phit"/><circle cx="${CW}" cy="23" r="5" class="pdot" fill="${linked.some(l => C.IN_ROLES.has(l.role)) ? col : 'var(--panel)'}" stroke="${col}" stroke-width="1.8"/></g>
      ${bad.has(c.id) ? `<circle cx="${CW - 8}" cy="6" r="7" fill="var(--err)"/><text x="${CW - 8}" y="10" text-anchor="middle" class="bang">!</text>` : ''}
    </g>`;
  }).join('');
  el.innerHTML = `<svg id="gsvg" width="100%" height="100%"><defs><marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9 z" fill="#64748b"/></marker></defs>
    <g id="world">${edges}${chans}${nodes}<path id="wire" class="wire" d=""/></g></svg>` +
    (project.nodes.length || project.channels.length ? '' : `<div class="empty"><div class="box"><h2>Design your ROS 2 system</h2><p>Add a <b>Function node</b> for your own logic, <b>drivers</b> for hardware and fieldbuses, and <b>topics, services and actions</b>. Link them by dragging between the dots.</p><button class="btn primary" id="b-empty-ex">Open an example</button></div></div>`);
  const ex = $('#b-empty-ex'); if (ex) ex.onclick = showTemplates;
  applyView();
}
let raf = 0;
function renderGraphSoon() { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; renderGraph(); }); }

/* ---------- linking ---------- */
function compatiblePort(rn, dir, type) {
  const g = nodeGeom(rn); const list = dir === 'in' ? g.ins : g.outs;
  const ok = list.filter(r => r.type === '*' || C.fullType(r.type) === C.resolveType(project, type) || acceptsVia(rn, r, type));
  return ok.find(r => r.multi || !(r.links && r.links.length)) || ok[0];
}
function acceptsVia(rn, r, type) {
  const b = C.blockOf(rn); const all = [...(b.pubs ? b.pubs(rn.params) : []), ...(b.subs ? b.subs(rn.params) : [])];
  const e = all.find(x => x.key === r.key); if (!e || !e.typeKey) return false;
  const f = b.fields.find(x => x.k === e.typeKey); const st = short(type);
  return !!(f && f.options && f.options.some(o => o[0] === st));
}
/* node side 'out' -> channel (pub/client/aclient), node side 'in' <- channel */
function linkNodeChannel(nodeId, side, channelId, portKey) {
  const n = nodeById(nodeId), c = chById(channelId), rn = rNode(nodeId), b = C.blockOf(n);
  const role = C.rolesFor(c.kind, side)[0];
  if (b.custom) {
    if (project.links.some(l => l.node === nodeId && l.channel === channelId && l.role === role)) return toast(`${n.name} already ${C.ROLE_LABEL[role]} ${c.name}`);
    const l = C.addLink(project, nodeId, channelId, role);
    sel = { kind: 'link', id: l.id }; changed(true); commit();
    return toast(`${n.name} ${C.ROLE_LABEL[role]} ${c.name} — set what it does on the right`);
  }
  if (c.kind !== 'topic') return toast(`${b.label} only works with topics. Use a Function node for services and actions.`);
  const g = nodeGeom(rn); const list = side === 'in' ? g.ins : g.outs;
  const row = portKey ? list.find(r => r.key === portKey) : compatiblePort(rn, side, c.type);
  if (!row) return toast(`${n.name} has no ${side === 'in' ? 'input' : 'output'} for ${short(c.type)}`);
  const pType = row.type;
  if (pType !== '*' && C.fullType(pType) !== C.resolveType(project, c.type)) {
    const others = project.links.filter(l => l.channel === c.id);
    if (acceptsVia(rn, row, c.type)) {
      const b2 = C.blockOf(rn); const e = [...(b2.pubs ? b2.pubs(rn.params) : []), ...(b2.subs ? b2.subs(rn.params) : [])].find(x => x.key === row.key);
      n.params[e.typeKey] = short(c.type);
    } else if (!others.length) {
      c.type = C.fullType(pType);
      toast(`${c.name} now carries ${short(pType)}`);
    } else return toast(`Can't link: ${n.name} ${side === 'in' ? 'expects' : 'sends'} ${short(pType)}, ${c.name} carries ${short(c.type)}`);
  }
  if (!row.multi) project.links = project.links.filter(l => !(l.node === nodeId && l.port === row.key));
  if (row.multi && project.links.some(l => l.node === nodeId && l.port === row.key && l.channel === channelId)) return toast('Already linked');
  const l = C.addLink(project, nodeId, channelId, role, row.key);
  sel = { kind: 'link', id: l.id }; changed(true); commit();
  toast(`${n.name}.${row.key} → ${c.name}`);
}
function newChannelMenu(nodeId, side, at, client, portKey) {
  const n = nodeById(nodeId); const b = C.blockOf(n);
  const make = (kind, name, type) => {
    const c = C.addChannel(project, kind, name, type, Math.round(side === 'out' ? at.x : at.x - CW), Math.round(at.y - CH / 2));
    linkNodeChannel(nodeId, side, c.id, portKey);
  };
  if (!b.custom) {
    const row = (side === 'in' ? nodeGeom(rNode(nodeId)).ins : nodeGeom(rNode(nodeId)).outs).find(r => r.key === portKey);
    if (!row) return;
    const t = row.type === '*' ? 'std_msgs/msg/String' : row.type;
    return make('topic', row.type === '*' ? `/${n.name}/input` : (row.label || `/${n.name}/${portKey}`), t);
  }
  const opts = side === 'out'
    ? [['topic', 'New topic — publish to it'], ['service', 'New service — call it'], ['action', 'New action — send goals']]
    : [['topic', 'New topic — subscribe to it'], ['service', 'New service — serve it'], ['action', 'New action — execute it']];
  const m = $('#ctx');
  m.innerHTML = opts.map(([k, l]) => `<div class="mi" data-k="${k}"><span class="kd" style="background:${KIND_COLOR[k]}">${KIND_ICON[k]}</span>${esc(l)}</div>`).join('') + '<div class="mi cancel">Cancel</div>';
  const r = document.body.getBoundingClientRect();
  m.style.left = Math.min(client.x, r.width - 260) + 'px'; m.style.top = Math.min(client.y, window.innerHeight - 180) + 'px'; m.hidden = false;
  $$('.mi', m).forEach(it => it.onclick = () => {
    m.hidden = true; const k = it.dataset.k; if (!k) return;
    make(k, `/${n.name}/${k === 'topic' ? (side === 'out' ? 'output' : 'input') : k === 'service' ? 'command' : 'task'}`, C.DEFAULT_TYPE[k]);
  });
}
function deleteLink(id) { project.links = project.links.filter(l => l.id !== id); project.links.forEach(l => { if (l.cfg && l.cfg.triggers) l.cfg.triggers = l.cfg.triggers.filter(t => t !== id); }); }

/* ---------- graph events ---------- */
let drag = null;
function graphEvents() {
  const el = $('#graph');
  el.addEventListener('pointerdown', ev => {
    $('#ctx').hidden = true;
    if (ev.button !== 0 && ev.button !== 1) return;
    const port = ev.target.closest('.port'), chh = ev.target.closest('.chh');
    const node = ev.target.closest('.gnode'), ch = ev.target.closest('.gch'), edge = ev.target.closest('.ewrap');
    if (ev.button === 0 && port) {
      const pn = nodeById(port.dataset.node); const dir = port.dataset.dir;
      const p = { x: pn.x + (dir === 'out' ? NW : 0), y: pn.y + (+port.querySelector('.pdot, .pplus').getAttribute('cy')) };
      drag = { kind: 'wire', from: 'node', nodeId: pn.id, dir, key: port.dataset.key || null, link: port.dataset.link || null, plus: !!port.dataset.plus, start: p, type: port.dataset.type };
      startWire(); el.setPointerCapture(ev.pointerId); ev.preventDefault(); return;
    }
    if (ev.button === 0 && chh) {
      const c = chById(chh.dataset.ch); const side = chh.dataset.side;
      drag = { kind: 'wire', from: 'channel', chId: c.id, side, start: { x: c.x + (side === 'out' ? CW : 0), y: c.y + CH / 2 }, type: c.type };
      startWire(); el.setPointerCapture(ev.pointerId); ev.preventDefault(); return;
    }
    if (ev.button === 0 && (node || ch)) {
      const obj = node ? nodeById(node.dataset.id) : chById(ch.dataset.ch);
      drag = { kind: 'move', obj, sx: ev.clientX, sy: ev.clientY, ox: obj.x, oy: obj.y, moved: false };
      el.setPointerCapture(ev.pointerId);
      const k = node ? 'node' : 'channel'; const id = node ? obj.id : obj.id;
      if (!sel || sel.id !== id) select(k, id);
      return;
    }
    if (ev.button === 0 && edge) { select('link', edge.dataset.link); return; }
    drag = { kind: 'pan', sx: ev.clientX, sy: ev.clientY, ox: view.x, oy: view.y, moved: false };
    el.setPointerCapture(ev.pointerId); el.classList.add('panning');
  });
  el.addEventListener('pointermove', ev => {
    if (!drag) return;
    if (drag.kind === 'wire') {
      const p = toWorld(ev.clientX, ev.clientY); const s = drag.start;
      const forward = (drag.from === 'node' && drag.dir === 'out') || (drag.from === 'channel' && drag.side === 'out');
      const dx = Math.max(50, Math.abs(p.x - s.x) * 0.45);
      $('#wire').setAttribute('d', forward ? `M${s.x},${s.y} C${s.x + dx},${s.y} ${p.x - dx},${p.y} ${p.x},${p.y}` : `M${p.x},${p.y} C${p.x + dx},${p.y} ${s.x - dx},${s.y} ${s.x},${s.y}`);
      drag.moved = true; return;
    }
    const dx = ev.clientX - drag.sx, dy = ev.clientY - drag.sy;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    if (!drag.moved) return;
    if (drag.kind === 'pan') { view.x = drag.ox + dx; view.y = drag.oy + dy; applyView(); return; }
    drag.obj.x = Math.round(drag.ox + dx / view.z); drag.obj.y = Math.round(drag.oy + dy / view.z);
    renderGraphSoon();
  });
  const end = ev => {
    if (!drag) return;
    const d = drag; drag = null; el.classList.remove('panning');
    if (d.kind === 'wire') { endWire(d, ev); return; }
    if (d.kind === 'pan' && !d.moved) { if (sel) select(null); return; }
    if (d.kind === 'move' && d.moved) { persist(); commit(); renderGraph(); }
  };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  el.addEventListener('wheel', ev => {
    ev.preventDefault(); const r = el.getBoundingClientRect();
    if (ev.ctrlKey || ev.metaKey) zoomAt(Math.exp(-ev.deltaY * 0.0025), ev.clientX - r.left, ev.clientY - r.top);
    else { view.x -= ev.deltaX; view.y -= ev.deltaY; applyView(); }
  }, { passive: false });
  el.addEventListener('dblclick', ev => { if (!ev.target.closest('.gnode, .gch')) fitView(); });
  el.addEventListener('dragover', ev => { ev.preventDefault(); el.classList.add('droph'); });
  el.addEventListener('dragleave', () => el.classList.remove('droph'));
  el.addEventListener('drop', ev => {
    ev.preventDefault(); el.classList.remove('droph');
    const type = ev.dataTransfer.getData('text/plain'); if (!type || (!C.BLOCKS[type] && !type.startsWith('ch:'))) return;
    const p = toWorld(ev.clientX, ev.clientY); addItem(type, p.x - 100, p.y - 20);
  });
}
function startWire() {
  const svg = $('#gsvg'); svg.classList.add('wiring');
  const d = drag;
  if (d.from === 'node') {
    $$('.gch', svg).forEach(g => {
      const c = chById(g.dataset.ch); const n = nodeById(d.nodeId); const b = C.blockOf(n);
      let ok = b.custom || c.kind === 'topic';
      if (ok && !b.custom && d.type && d.type !== '*') ok = C.fullType(d.type) === C.resolveType(project, c.type) || !project.links.some(l => l.channel === c.id) || acceptsVia(rNode(n.id), { key: d.key }, c.type);
      g.classList.add(ok ? 'ok' : 'no');
    });
    $$('.gnode', svg).forEach(g => g.classList.add('no'));
  } else {
    const c = chById(d.chId);
    $$('.gnode', svg).forEach(g => {
      const rn = rNode(g.dataset.id); const b = C.blockOf(rn);
      const ok = b.custom || (c.kind === 'topic' && !!compatiblePort(rn, d.side === 'out' ? 'in' : 'out', c.type));
      g.classList.add(ok ? 'ok' : 'no');
    });
    $$('.gch', svg).forEach(g => g.classList.add('no'));
  }
}
function endWire(d, ev) {
  const svg = $('#gsvg'); svg.classList.remove('wiring');
  $$('.ok, .no', svg).forEach(x => x.classList.remove('ok', 'no'));
  $('#wire').setAttribute('d', '');
  const t = document.elementFromPoint(ev.clientX, ev.clientY);
  const chEl = t && t.closest && t.closest('.gch'); const nodeEl = t && t.closest && t.closest('.gnode');
  const portEl = t && t.closest && t.closest('.port');
  if (d.from === 'node') {
    if (d.link && !chEl) { select('link', d.link); return; }
    if (chEl) return linkNodeChannel(d.nodeId, d.dir, chEl.dataset.ch, d.plus ? null : d.key);
    if (!d.moved) return;
    if (!nodeEl) return newChannelMenu(d.nodeId, d.dir, toWorld(ev.clientX, ev.clientY), { x: ev.clientX, y: ev.clientY }, d.key);
    toast('Drop the link on a topic, service or action — or on empty space to create one');
    return;
  }
  if (nodeEl) {
    const side = d.side === 'out' ? 'in' : 'out';
    let key = null;
    if (portEl && portEl.dataset.node === nodeEl.dataset.id && portEl.dataset.dir === side && portEl.dataset.key) key = portEl.dataset.key;
    return linkNodeChannel(nodeEl.dataset.id, side, d.chId, key);
  }
  if (d.moved) toast('Drop on a node to link it to this channel');
}

/* ---------- inspector helpers ---------- */
function pinUsers() {
  const m = {};
  R.nodes.forEach(n => C.gpioOf(n).forEach(g => { (m[g.pin] = m[g.pin] || []).push({ id: n.id, name: n.name, role: g.role }); }));
  return m;
}
function fieldInput(f, v, id, attrs) {
  if (f.kind === 'bool') return `<input type="checkbox" id="${id}" ${attrs} ${C.asBool(v) ? 'checked' : ''}>`;
  if (f.kind === 'select' || f.kind === 'selectInt') return `<select id="${id}" ${attrs}>` + f.options.map(([val, lab]) => `<option value="${esc(val)}" ${String(val) === String(v) ? 'selected' : ''}>${esc(lab)}</option>`).join('') + '</select>';
  const num = f.kind === 'int' || f.kind === 'float';
  return `<input type="${num ? 'number' : 'text'}" ${num ? `step="${f.kind === 'int' ? 1 : 'any'}"` : ''} id="${id}" ${attrs} value="${esc(v ?? '')}" spellcheck="false">`;
}
function renderField(n, f, linkedKeys) {
  const v = n.params[f.k]; const id = `fld-${f.k}`;
  const help = f.help ? `<div class="help">${esc(f.help)}</div>` : '';
  if (f.kind === 'table') return renderTable(n, f);
  if (f.kind === 'topic' && linkedKeys[f.k]) return `<div class="f"><label>${esc(f.label)}</label><div class="linked">linked to <b class="mono">${esc(linkedKeys[f.k])}</b> — rename it on the channel</div></div>`;
  if (f.kind === 'bool') return `<div class="f"><label class="sw"><input type="checkbox" id="${id}" data-k="${f.k}" data-kind="bool" ${C.asBool(v) ? 'checked' : ''}>${esc(f.label)}</label>${help}</div>`;
  let input;
  if (f.kind === 'pin') {
    const users = pinUsers();
    const opts = (f.allowNone ? [['none', 'Not connected (jumper on board)']] : []).concat(C.PINS_ALL.map(p => {
      const u = (users[p] || []).filter(x => !(x.id === n.id && String(n.params[f.k]) === String(p)));
      return [p, `GPIO${p} · pin ${C.PIN_HEADER[p]}${C.PIN_NOTES[p] ? ' · ' + C.PIN_NOTES[p] : ''}${u.length ? `  (used by ${u.map(x => x.name).join(', ')})` : ''}`];
    }));
    const cur = (v === -1 || v === '-1') ? 'none' : String(v);
    input = `<select id="${id}" data-k="${f.k}" data-kind="pin">` + opts.map(([val, lab]) => `<option value="${val}" ${String(val) === cur ? 'selected' : ''}>${esc(lab)}</option>`).join('') + '</select>';
  } else input = fieldInput(f, v, id, `data-k="${f.k}" data-kind="${f.kind}"`);
  return `<div class="f"><label for="${id}">${esc(f.label)}</label>${input}${help}</div>`;
}
function renderTable(n, f) {
  const rowsV = Array.isArray(n.params[f.k]) ? n.params[f.k] : [];
  return `<div class="f"><label>${esc(f.label)}</label><div class="tbl" data-table="${f.k}">
    ${rowsV.map((r, i) => `<div class="trc">${f.columns.map(col => `<label class="tc"><span>${esc(col.label || col.k)}</span>${fieldInput(col, r[col.k], `t-${f.k}-${i}-${col.k}`, `data-t="${f.k}" data-i="${i}" data-c="${col.k}" data-kind="${col.kind}"`)}</label>`).join('')}
      <button class="btn small danger rm" data-t="${f.k}" data-i="${i}" title="Remove row">✕</button></div>`).join('')}
    <button class="btn small add" data-t="${f.k}">+ Add row</button></div></div>`;
}
function bindTables(n, root) {
  const b = C.blockOf(n);
  $$('[data-t][data-c]', root).forEach(inp => {
    const apply = () => {
      const col = b.fields.find(f => f.k === inp.dataset.t).columns.find(c => c.k === inp.dataset.c);
      const kind = col.kind; let v = kind === 'bool' ? inp.checked : kind === 'selectInt' ? parseInt(inp.value, 10) : (kind === 'int' || kind === 'float') ? (inp.value === '' ? '' : Number(inp.value)) : inp.value;
      n.params[inp.dataset.t][+inp.dataset.i][inp.dataset.c] = v;
    };
    const kind = inp.dataset.kind;
    if (kind === 'bool' || kind === 'select' || kind === 'selectInt') inp.addEventListener('change', () => { apply(); changed(true); commit(); });
    else { inp.addEventListener('input', () => { apply(); changed(false); }); inp.addEventListener('change', () => { commit(); renderInspector(); }); }
  });
  $$('.tbl .add', root).forEach(btn => btn.onclick = () => {
    const f = b.fields.find(x => x.k === btn.dataset.t); const row = {};
    f.columns.forEach(c => { row[c.k] = c.def; });
    if (row.name !== undefined) { const names = new Set((n.params[f.k] || []).map(r => r.name)); let base = String(row.name), i = 2; while (names.has(row.name)) row.name = `${base}_${i++}`; }
    (n.params[f.k] = n.params[f.k] || []).push(row); changed(true); commit();
  });
  $$('.tbl .rm', root).forEach(btn => btn.onclick = () => { n.params[btn.dataset.t].splice(+btn.dataset.i, 1); changed(true); commit(); });
}

/* ---------- inspector ---------- */
function renderInspector() {
  const el = $('#inspector');
  const obj = findSel();
  if (!obj) { sel = null; el.innerHTML = overview(); bindOverview(); return; }
  if (sel.kind === 'node') return nodePanel(el, obj);
  if (sel.kind === 'channel') return channelPanel(el, obj);
  return linkPanel(el, obj);
}
function issuesFor(id) { return issues.filter(i => i.nodeId === id && i.level === 'error').map(i => `<div class="note err">✘ ${esc(i.msg)}</div>`).join(''); }
function nodePanel(el, n) {
  const b = C.blockOf(n); const rn = rNode(n.id);
  const linkedKeys = {}; project.links.filter(l => l.node === n.id && l.port).forEach(l => { const c = chById(l.channel); if (c) linkedKeys[l.port] = c.name; });
  let lastSection = null;
  const fields = C.visibleFields(b, n.params).map(f => {
    let head = '';
    if ((f.section || null) !== lastSection) { lastSection = f.section || null; if (f.section) head = `<div class="sect">${esc(f.section)}</div>`; }
    return head + renderField(n, f, linkedKeys);
  }).join('');
  const links = project.links.filter(l => l.node === n.id);
  const linkList = links.map(l => { const c = chById(l.channel); return `<div class="lrow" data-link="${l.id}"><span class="kd" style="background:${KIND_COLOR[c.kind]}">${KIND_ICON[c.kind]}</span><span class="rb2">${ROLE_BADGE[l.role]}</span><span class="mono">${esc(c.name)}</span><span class="ty">${esc(short(c.type))}</span></div>`; }).join('');
  el.innerHTML = `
    <div class="ihead"><span class="chip" style="background:${CAT_COLOR[b.cat]}">${esc(b.cat === 'Custom' ? 'Function node' : b.cat)}</span><span class="spacer"></span>
      <button class="btn small" id="b-dup" title="Duplicate (${MOD}+D)">Duplicate</button><button class="btn small danger" id="b-del" title="Delete (Del)">Delete</button></div>
    <h3 style="margin-top:10px">${esc(b.custom ? n.name : b.label)}</h3>
    <div class="sub">${esc(b.desc)}</div>
    ${issuesFor(n.id)}
    ${b.warn ? `<div class="note warn">⚠ ${esc(b.warn)}</div>` : ''}
    ${b.external === 'terminal' ? '<div class="note info">Runs in a separate terminal on the Pi: <code>./teleop.sh</code></div>' : ''}
    ${b.external === 'launch' && n.type !== 'recorder' ? '<div class="note info">Uses the official ROS 2 driver. The install script installs it.</div>' : ''}
    ${b.custom ? `<div class="note info">Drag from the <b>+ output</b> handle to a topic / service / action to <b>publish / call / send goals</b>, from <b>+ input</b> to <b>subscribe / serve / execute</b>. Drop on empty space to create a new one. Then click the link to say what it does.</div>` : ''}
    <div class="f"><label for="fld-name">Node name</label><input type="text" id="fld-name" value="${esc(n.name)}" spellcheck="false"><div class="help">Lowercase letters, digits and _ only.</div></div>
    ${fields}
    <div class="sect">Links (${links.length})</div>${linkList || '<div class="help">No links yet.</div>'}`;
  const name = $('#fld-name');
  name.addEventListener('input', () => { n.name = name.value.trim(); name.classList.toggle('bad', !/^[a-z][a-z0-9_]*$/.test(n.name)); changed(false); });
  name.addEventListener('change', commit);
  $$('[data-k]', el).forEach(inp => {
    const kind = inp.dataset.kind;
    const apply = () => {
      let v;
      if (kind === 'bool') v = inp.checked; else if (kind === 'pin') v = inp.value === 'none' ? 'none' : parseInt(inp.value, 10);
      else if (kind === 'selectInt') v = parseInt(inp.value, 10); else v = inp.value;
      n.params[inp.dataset.k] = v;
    };
    if (['bool', 'select', 'selectInt', 'pin'].includes(kind)) inp.addEventListener('change', () => { apply(); changed(true); commit(); });
    else { inp.addEventListener('input', () => { apply(); changed(false); }); inp.addEventListener('change', () => { commit(); renderInspector(); }); }
  });
  bindTables(n, el);
  $$('.lrow', el).forEach(r => r.onclick = () => select('link', r.dataset.link));
  $('#b-del').onclick = deleteSelected; $('#b-dup').onclick = duplicateSelected;
  void rn;
}
function typeOptions(kind, cur) {
  const custom = project.interfaces.filter(d => d.kind === kind).map(d => [`@/${kind}/${d.name}`, `${d.name} (yours)`]);
  const cat = Object.keys(C.CATALOG[kind]).map(t => [t, t]);
  const known = new Set([...custom, ...cat].map(o => o[0]));
  const extra = cur && !known.has(cur) ? [[cur, cur + ' (custom name)']] : [];
  return `${custom.length ? `<optgroup label="Your interfaces">${custom.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>` : ''}
    <optgroup label="Standard">${cat.map(([v, l]) => `<option value="${esc(v)}" ${v === cur ? 'selected' : ''}>${esc(l)}</option>`).join('')}</optgroup>
    ${extra.map(([v, l]) => `<option value="${esc(v)}" selected>${esc(l)}</option>`).join('')}
    <option value="__new__">+ Define a new ${kind === 'msg' ? 'message' : kind === 'srv' ? 'service' : 'action'} type…</option>
    <option value="__other__">Other existing type (type its name)…</option>`;
}
function channelPanel(el, c) {
  const links = project.links.filter(l => l.channel === c.id);
  const kmap = { topic: 'msg', service: 'srv', action: 'action' };
  const q = c.qos || {};
  el.innerHTML = `
    <div class="ihead"><span class="chip" style="background:${KIND_COLOR[c.kind]}">${esc(C.CHANNEL_KINDS[c.kind])}</span><span class="spacer"></span><button class="btn small danger" id="b-del">Delete</button></div>
    <h3 style="margin-top:10px" class="mono">${esc(c.name)}</h3>
    <div class="sub">${c.kind === 'topic' ? 'A stream of messages: any number of publishers and subscribers.' : c.kind === 'service' ? 'One node serves it; others call it and wait for the response.' : 'One node executes goals with progress feedback; others send goals.'}</div>
    ${issuesFor(c.id)}
    <div class="f"><label for="c-name">Name</label><input type="text" id="c-name" value="${esc(c.name)}" spellcheck="false"><div class="help">Like a file path: /area/machine/signal. Every linked node follows a rename.</div></div>
    <div class="f"><label for="c-type">Type</label><select id="c-type">${typeOptions(kmap[c.kind], c.type)}</select><div class="help mono">${esc(typeLabel(c.type))}</div></div>
    ${c.kind === 'topic' ? `<div class="sect">Quality of service</div>
      <div class="f"><label for="q-rel">Delivery</label><select id="q-rel"><option value="reliable" ${q.reliability !== 'best_effort' ? 'selected' : ''}>Reliable — every message arrives (commands, events, status)</option><option value="best_effort" ${q.reliability === 'best_effort' ? 'selected' : ''}>Best effort — newest data wins (fast sensor streams)</option></select></div>
      <div class="f"><label for="q-dur">Late joiners</label><select id="q-dur"><option value="volatile" ${q.durability !== 'transient_local' ? 'selected' : ''}>Volatile — only new messages</option><option value="transient_local" ${q.durability === 'transient_local' ? 'selected' : ''}>Transient local — last value kept for new subscribers (status, config)</option></select></div>
      <div class="f"><label for="q-depth">Queue depth</label><input type="number" id="q-depth" min="1" max="1000" value="${esc(q.depth || 10)}"></div>
      <div class="help">Applies to Function nodes. Where a driver on this topic needs another setting, the generated code adapts automatically so data is never silently lost (shown as info in the checks list).</div>` : ''}
    <div class="sect">Linked to (${links.length})</div>
    ${links.map(l => { const n = nodeById(l.node); return `<div class="lrow" data-link="${l.id}"><span class="rb2">${ROLE_BADGE[l.role]}</span><span class="mono">${esc(n ? n.name : '?')}</span><span class="ty">${esc(C.ROLE_LABEL[l.role])}</span></div>`; }).join('') || '<div class="help">Drag from its right dot to a node to make the node receive it, or from a node output to its left dot.</div>'}`;
  const name = $('#c-name');
  name.addEventListener('input', () => { c.name = name.value.trim(); changed(false); });
  name.addEventListener('change', () => { if (c.name && !c.name.startsWith('/')) c.name = '/' + c.name; commit(); renderInspector(); renderGraph(); });
  $('#c-type').onchange = e => {
    const v = e.target.value;
    if (v === '__new__') { const d = newIface(kmap[c.kind]); c.type = `@/${d.kind}/${d.name}`; changed(true); commit(); currentIface = d.name + '|' + d.kind; showTab('interfaces'); toast('Define the fields of your new type'); return; }
    if (v === '__other__') { openPrompt('Existing interface type', `Full name, e.g. ${C.DEFAULT_TYPE[c.kind]}`, c.type, val => { c.type = val.trim(); changed(true); commit(); }); return; }
    c.type = v; changed(true); commit();
  };
  if (c.kind === 'topic') {
    c.qos = c.qos || { reliability: 'reliable', durability: 'volatile', depth: 10 };
    $('#q-rel').onchange = e => { c.qos.reliability = e.target.value; changed(true); commit(); };
    $('#q-dur').onchange = e => { c.qos.durability = e.target.value; changed(true); commit(); };
    $('#q-depth').oninput = e => { c.qos.depth = Math.max(1, parseInt(e.target.value, 10) || 10); changed(false); };
  }
  $$('.lrow', el).forEach(r => r.onclick = () => select('link', r.dataset.link));
  $('#b-del').onclick = deleteSelected;
}

/* link behaviour editor (Function nodes) */
const VARS = {
  pub: 'msg = the message that triggered it (if any)',
  sub: 'msg = the received message',
  server: 'msg = request',
  client: 'msg = the data that triggered the call; after the answer: msg = response',
  aserver: 'goal (= msg), step, steps, progress (0…1)',
  aclient: 'msg = the data that triggered it; at the end: msg = result',
};
function fieldsFor(section, c) {
  const ts = C.typeSections(project, c.type) || {};
  return ts[section] || [];
}
function assignTable(cfg, key, fields, title, hint) {
  const list = cfg[key] = cfg[key] || [];
  const used = new Set(list.map(a => a.f));
  return `<div class="f"><label>${esc(title)}</label><div class="atbl" data-key="${key}">
    ${list.map((a, i) => `<div class="arow"><select data-a="${key}" data-i="${i}" data-p="f">${fields.map(f => `<option value="${esc(f.n)}" title="${esc(f.t)}" ${f.n === a.f ? 'selected' : ''}>${esc(f.n)}</option>`).join('')}${fields.some(f => f.n === a.f) ? '' : `<option selected value="${esc(a.f)}">${esc(a.f)}</option>`}</select>
      <span class="eq">=</span><input data-a="${key}" data-i="${i}" data-p="e" value="${esc(a.e)}" spellcheck="false" placeholder="formula" class="${C.exprProblem(String(a.e || '')) ? 'bad' : ''}"><button class="btn small danger" data-arm="${key}" data-i="${i}">✕</button></div>`).join('')}
    ${fields.length ? `<button class="btn small" data-aadd="${key}">+ Set a field</button>` : '<div class="help">This type has no fields to set.</div>'}
    ${hint ? `<div class="help">${hint}</div>` : ''}</div></div>`.replace('data-aadd', `data-next="${esc((fields.find(f => !used.has(f.n)) || fields[0] || {}).n || '')}" data-aadd`);
}
function storeTable(cfg, title, n) {
  const list = cfg.store = cfg.store || [];
  const vars = C.rows(n.params, 'state').map(r => r.name).filter(Boolean);
  return `<div class="f"><label>${esc(title)}</label><div class="atbl">
    ${list.map((s, i) => `<div class="arow"><span class="eq">s.</span><input data-s="${i}" data-p="v" value="${esc(s.v)}" list="dl-vars" spellcheck="false" placeholder="memory" class="vname"><span class="eq">=</span><input data-s="${i}" data-p="e" value="${esc(s.e)}" spellcheck="false" placeholder="formula" class="${C.exprProblem(String(s.e || '')) ? 'bad' : ''}"><button class="btn small danger" data-srm="${i}">✕</button></div>`).join('')}
    <datalist id="dl-vars">${vars.map(v => `<option value="${esc(v)}">`).join('')}</datalist>
    <button class="btn small" data-sadd="1">+ Remember a value</button></div></div>`;
}
function triggersBox(cfg, n, l) {
  const outs = project.links.filter(x => x.node === n.id && x.id !== l.id && C.OUT_ROLES.has(x.role));
  cfg.triggers = cfg.triggers || [];
  return `<div class="f"><label>Then trigger</label>${outs.length ? outs.map(o => { const c = chById(o.channel); return `<label class="sw small"><input type="checkbox" data-trig="${o.id}" ${cfg.triggers.includes(o.id) ? 'checked' : ''}>${ROLE_BADGE[o.role]} <span class="mono">${esc(c.name)}</span></label>`; }).join('') : '<div class="help">Add an output link (publish / call / send goal) to this node to chain actions.</div>'}</div>`;
}
function modeBox(cfg, opts) {
  return `<div class="f"><label for="l-mode">When</label><select id="l-mode">${opts.map(([v, t]) => `<option value="${v}" ${cfg.mode === v ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>
    ${cfg.mode === 'timer' ? `<div class="f"><label for="l-rate">Times per second</label><input type="number" step="any" id="l-rate" value="${esc(cfg.rate_hz)}"></div>` : ''}`;
}
function textBox(id, label, v, help) { return `<div class="f"><label for="${id}">${esc(label)}</label><input type="text" id="${id}" value="${esc(v || '')}" spellcheck="false" class="${C.exprProblem(String(v || '')) ? 'bad' : ''}">${help ? `<div class="help">${help}</div>` : ''}</div>`; }
function linkPanel(el, l) {
  const n = nodeById(l.node), c = chById(l.channel), b = C.blockOf(n);
  const head = `<div class="ihead"><span class="chip" style="background:${KIND_COLOR[c.kind]}">link · ${esc(ROLE_BADGE[l.role])}</span><span class="spacer"></span><button class="btn small danger" id="b-del">Delete link</button></div>
    <h3 style="margin-top:10px"><span class="mono">${esc(n.name)}</span> <span class="role">${esc(C.ROLE_LABEL[l.role])}</span> <span class="mono">${esc(c.name)}</span></h3>
    <div class="sub mono">${esc(typeLabel(c.type))}</div>${issuesFor(n.id)}`;
  if (!b.custom) {
    el.innerHTML = head + `<div class="note info">Driver port <b class="mono">${esc(l.port)}</b>. The driver ${C.OUT_ROLES.has(l.role) ? 'publishes its data on' : 'listens to'} this topic. To process the data, link a Function node to the same topic.</div>
      <div class="row-btns"><button class="btn small" id="b-goch">Open the topic</button><button class="btn small" id="b-gonode">Open the driver</button></div>`;
    $('#b-del').onclick = deleteSelected; $('#b-goch').onclick = () => select('channel', c.id); $('#b-gonode').onclick = () => select('node', n.id);
    return;
  }
  const cfg = l.cfg = { ...C.defaultCfg(l.role, c.kind), ...(l.cfg || {}) };
  const help = `<div class="note info vars"><b>In formulas you can use:</b> ${esc(VARS[l.role])}; <code>s.name</code> memory; <code>p.name</code> parameters; <code>now()</code> time stamp; <code>math</code>, <code>clamp(x, lo, hi)</code>, <code>scale(x, in_lo, in_hi, out_lo, out_hi)</code>, <code>random</code>. Text in quotes: <code>'RUNNING'</code>. Compare with <code>==</code>, combine with <code>and</code> / <code>or</code>, choose with <code>a if cond else b</code>.</div>`;
  let body = '';
  if (l.role === 'pub') body = modeBox(cfg, [['timer', 'Repeatedly (timer)'], ['event', 'Only when another link triggers it']]) + textBox('l-cond', 'Only if (optional condition)', cfg.cond, 'e.g. <code>s.running</code> or <code>msg.data > 10</code>') + assignTable(cfg, 'assign', fieldsFor('fields', c), 'Message to publish', 'Fields left out keep their default (0, empty). <code>header.stamp</code> is filled automatically.') + storeTable(cfg, 'After publishing, remember', n);
  if (l.role === 'sub') body = textBox('l-cond', 'Only if (optional condition)', cfg.cond, 'e.g. <code>msg.data > 8.0</code>') + storeTable(cfg, 'Remember from the message', n) + triggersBox(cfg, n, l);
  if (l.role === 'server') body = assignTable(cfg, 'assign', fieldsFor('res', c), 'Response', 'Request fields: ' + (fieldsFor('req', c).map(f => '<code>msg.' + esc(f.n) + '</code>').join(', ') || 'none')) + storeTable(cfg, 'Remember', n) + triggersBox(cfg, n, l);
  if (l.role === 'client') body = modeBox(cfg, [['event', 'When another link triggers it'], ['timer', 'Repeatedly (timer)'], ['start', 'Once, when the node starts']]) + textBox('l-cond', 'Only if (optional condition)', cfg.cond) + assignTable(cfg, 'assign', fieldsFor('req', c), 'Request') + storeTable(cfg, 'From the response, remember', n) + triggersBox(cfg, n, l);
  if (l.role === 'aserver') body = textBox('l-dur', 'Duration in seconds (formula)', cfg.duration, 'e.g. <code>goal.parts * 2.0</code>') + textBox('l-steps', 'Number of progress steps (formula)', cfg.steps, 'Feedback is published at every step; cancel is checked between steps.') + textBox('l-acc', 'Accept the goal only if (optional)', cfg.accept, 'e.g. <code>goal.parts > 0 and s.ready</code>') + `<div class="f"><label class="sw"><input type="checkbox" id="l-single" ${cfg.single !== false ? 'checked' : ''}>One goal at a time (reject while busy)</label></div>` + assignTable(cfg, 'feedback', fieldsFor('feedback', c), 'Feedback at each step') + assignTable(cfg, 'result', fieldsFor('result', c), 'Result') + storeTable(cfg, 'When finished, remember', n) + triggersBox(cfg, n, l);
  if (l.role === 'aclient') body = modeBox(cfg, [['event', 'When another link triggers it'], ['timer', 'Repeatedly (timer)'], ['start', 'Once, when the node starts']]) + textBox('l-cond', 'Only if (optional condition)', cfg.cond) + assignTable(cfg, 'assign', fieldsFor('goal', c), 'Goal') + storeTable(cfg, 'From the result, remember', n) + triggersBox(cfg, n, l);
  el.innerHTML = head + help + body + `<div class="f"><label class="sw"><input type="checkbox" id="l-log" ${cfg.log ? 'checked' : ''}>Write a log line each time</label></div>`;
  const on = (id, fn, ev = 'input') => { const x = $(id); if (x) x.addEventListener(ev, fn); };
  const soft = () => { changed(false); }; const hard = () => { changed(true); commit(); };
  on('#l-mode', e => { cfg.mode = e.target.value; hard(); }, 'change');
  on('#l-rate', e => { cfg.rate_hz = Number(e.target.value); soft(); });
  on('#l-cond', e => { cfg.cond = e.target.value; e.target.classList.toggle('bad', !!C.exprProblem(e.target.value)); soft(); });
  on('#l-dur', e => { cfg.duration = e.target.value; soft(); });
  on('#l-steps', e => { cfg.steps = e.target.value; soft(); });
  on('#l-acc', e => { cfg.accept = e.target.value; soft(); });
  on('#l-single', e => { cfg.single = e.target.checked; hard(); }, 'change');
  on('#l-log', e => { cfg.log = e.target.checked; hard(); }, 'change');
  $$('input[type=text], input[type=number], input:not([type])', el).forEach(x => x.addEventListener('change', commit));
  $$('[data-a]', el).forEach(x => {
    const ev = x.tagName === 'SELECT' ? 'change' : 'input';
    x.addEventListener(ev, () => { cfg[x.dataset.a][+x.dataset.i][x.dataset.p] = x.value; if (x.dataset.p === 'e') x.classList.toggle('bad', !!C.exprProblem(x.value)); ev === 'change' ? hard() : soft(); });
  });
  $$('[data-aadd]', el).forEach(x => x.onclick = () => { cfg[x.dataset.aadd].push({ f: x.dataset.next, e: '' }); hard(); setTimeout(() => { const ins = $$(`[data-a="${x.dataset.aadd}"][data-p="e"]`); if (ins.length) ins[ins.length - 1].focus(); }, 0); });
  $$('[data-arm]', el).forEach(x => x.onclick = () => { cfg[x.dataset.arm].splice(+x.dataset.i, 1); hard(); });
  $$('[data-s]', el).forEach(x => x.addEventListener('input', () => { cfg.store[+x.dataset.s][x.dataset.p] = x.value; if (x.dataset.p === 'e') x.classList.toggle('bad', !!C.exprProblem(x.value)); soft(); }));
  $$('[data-sadd]', el).forEach(x => x.onclick = () => {
    const vars = C.rows(n.params, 'state').map(r => r.name).filter(Boolean);
    cfg.store.push({ v: vars[0] || 'value', e: l.role === 'sub' ? 'msg.data' : '' });
    if (!vars.length) { n.params.state = n.params.state || []; n.params.state.push({ name: 'value', init: 'None' }); }
    hard();
  });
  $$('[data-srm]', el).forEach(x => x.onclick = () => { cfg.store.splice(+x.dataset.srm, 1); hard(); });
  $$('[data-trig]', el).forEach(x => x.onchange = () => { const id = x.dataset.trig; cfg.triggers = cfg.triggers.filter(t => t !== id); if (x.checked) cfg.triggers.push(id); hard(); });
  $('#b-del').onclick = deleteSelected;
}
function overview() {
  const d = C.collectDeps(R);
  const own = R.nodes.filter(n => !C.blockOf(n).external).length;
  const k = kind => project.channels.filter(c => c.kind === kind).length;
  const pins = C.genWiring(R).length;
  return `<h3>Project</h3>
    <div class="sub">${project.nodes.length} nodes (${own} generated) · ${k('topic')} topics · ${k('service')} services · ${k('action')} actions · ${project.interfaces.length} custom types · ${pins} GPIO pins</div>
    <div class="note info"><b>How to build a system</b><br>1. Add a <b>Function node</b> (your logic) and <b>drivers</b> (hardware, PLC, CAN, MQTT…).<br>2. Drag from a dot to a <b>topic / service / action</b> (or to empty space to create one).<br>3. Click a <b>link</b> to say what it does: publish, react, answer, call, execute.</div>
    <div class="sect">Network & robot</div>
    <div class="f"><label for="o-domain">ROS_DOMAIN_ID (same on every machine of this system)</label><input type="number" min="0" max="101" id="o-domain" value="${esc(project.domain_id)}"></div>
    <div class="f"><label class="sw"><input type="checkbox" id="o-respawn" ${project.respawn !== false ? 'checked' : ''}>Restart crashed nodes automatically</label></div>
    <div class="f"><label class="sw"><input type="checkbox" id="o-tf" ${project.publish_tf !== false ? 'checked' : ''}>Publish sensor positions (TF)</label></div>
    <div class="f"><label for="o-base">Base frame</label><input type="text" id="o-base" value="${esc(project.base_frame || 'base_link')}" spellcheck="false"></div>
    <div class="f"><label class="sw"><input type="checkbox" id="o-sim" ${project.simulate ? 'checked' : ''}>Start in simulation mode by default</label><div class="help">Simulation = fake I/O and fake device data. Override with <code>./run.sh --sim</code> / <code>--real</code>.</div></div>
    <div class="f"><label for="o-maint">Maintainer</label><input type="text" id="o-maint" value="${esc(project.maintainer)}"></div>
    <div class="f"><label for="o-email">Maintainer email</label><input type="text" id="o-email" value="${esc(project.email)}"></div>
    <div class="sect">Installed by install_dependencies.sh</div>
    <ul class="steps">
      <li>ROS 2 (ros-base) + colcon + rosdep${project.interfaces.length ? ' + interface generators' : ''}</li>
      ${d.apt.map(a => `<li><code>${esc(a.replace('${ROS_DISTRO}', '<distro>'))}</code></li>`).join('')}
      ${d.py.map(p => `<li>Python: <code>${esc(p)}</code></li>`).join('')}
      ${d.src.map(s => `<li>Driver <code>${esc(s.dir)}</code>${s.apt ? ' (source only if apt has none)' : ' (built from source)'}</li>`).join('')}
      ${d.gpio ? '<li>GPIO permissions</li>' : ''}${d.i2c ? '<li>I2C bus enabled</li>' : ''}${d.serialDev ? '<li>Serial port permissions</li>' : ''}${d.video ? '<li>Camera permissions</li>' : ''}
    </ul>
    <div class="ver">Generator v${esc(C.GEN_VERSION)}</div>`;
}
function bindOverview() {
  const on = (id, ev, fn) => { const e = $(id); if (e) e[ev] = fn; };
  on('#o-sim', 'onchange', e => { project.simulate = e.target.checked; changed(false); commit(); });
  on('#o-tf', 'onchange', e => { project.publish_tf = e.target.checked; changed(false); commit(); });
  on('#o-respawn', 'onchange', e => { project.respawn = e.target.checked; changed(false); commit(); });
  on('#o-domain', 'oninput', e => { project.domain_id = Math.max(0, Math.min(101, parseInt(e.target.value, 10) || 0)); changed(false); });
  on('#o-base', 'oninput', e => { project.base_frame = e.target.value.trim(); changed(false); });
  on('#o-maint', 'oninput', e => { project.maintainer = e.target.value; changed(false); });
  on('#o-email', 'oninput', e => { project.email = e.target.value; changed(false); });
}
function deleteSelected() {
  const obj = findSel(); if (!obj) return;
  if (sel.kind === 'node') { C.removeNode(project, obj.id); toast(`Deleted "${obj.name}" — ${MOD}+Z to undo`); }
  else if (sel.kind === 'channel') { C.removeChannel(project, obj.id); toast(`Deleted ${obj.name} and its links — ${MOD}+Z to undo`); }
  else { deleteLink(obj.id); toast(`Link deleted — ${MOD}+Z to undo`); }
  sel = null; changed(true); commit();
}
function duplicateSelected() {
  if (!sel || sel.kind !== 'node') return;
  const n = nodeById(sel.id); const c = C.addNode(project, n.type, JSON.parse(JSON.stringify(n.params))); c.x = n.x + 30; c.y = n.y + 30;
  sel = { kind: 'node', id: c.id }; changed(true); commit(); toast(`Duplicated as "${c.name}" (without links)`);
}

/* ---------- issues ---------- */
function renderIssues() {
  const order = { error: 0, warn: 1, info: 2 };
  const list = [...issues].sort((a, b) => order[a.level] - order[b.level]);
  $('#issues').innerHTML = list.map(i => `<div class="row" data-id="${esc(i.nodeId || '')}"><span class="lvl ${i.level}">${i.level === 'warn' ? 'check' : i.level}</span><span>${esc(i.msg)}</span></div>`).join('');
  $$('#issues .row').forEach(r => r.onclick = () => {
    const id = r.dataset.id; if (!id) return;
    if (id.startsWith('iface:')) { const [, kind, name] = id.split(':'); currentIface = name + '|' + kind; showTab('interfaces'); return; }
    showTab('graph'); select(nodeById(id) ? 'node' : chById(id) ? 'channel' : null, id);
  });
  const errs = issues.filter(i => i.level === 'error').length, warns = issues.filter(i => i.level === 'warn').length;
  const st = $('#status');
  st.className = 'status ' + (errs ? 'err' : warns ? 'warn' : 'ok');
  st.textContent = errs ? `${errs} error${errs > 1 ? 's' : ''}` : warns ? `Ready · ${warns} check${warns > 1 ? 's' : ''}` : '✓ Ready';
}

/* ---------- interfaces tab ---------- */
function newIface(kind) {
  const base = { msg: 'MyMessage', srv: 'MyService', action: 'MyAction' }[kind];
  let name = base, i = 2; while (project.interfaces.some(d => d.kind === kind && d.name === name)) name = base + i++;
  const d = { kind, name, description: '' };
  C.IFACE_SECTIONS[kind].forEach(k => { d[k] = []; });
  if (kind === 'msg') d.fields = [{ t: 'builtin_interfaces/Time', n: 'stamp' }, { t: 'string', n: 'state' }, { t: 'float64', n: 'value' }];
  if (kind === 'srv') { d.req = [{ t: 'int32', n: 'recipe' }]; d.res = [{ t: 'bool', n: 'success' }, { t: 'string', n: 'message' }]; }
  if (kind === 'action') { d.goal = [{ t: 'int32', n: 'count' }]; d.result = [{ t: 'bool', n: 'success' }]; d.feedback = [{ t: 'float32', n: 'progress' }]; }
  project.interfaces.push(d);
  return d;
}
function typeChoices(cur) {
  const base = String(cur || '').replace(/\[\]$/, ''); const arr = /\[\]$/.test(String(cur || ''));
  const own = project.interfaces.filter(d => d.kind === 'msg').map(d => d.name);
  const all = [...C.PRIMS, ...C.FIELD_MSG_TYPES, ...own];
  return { base, arr, html: all.map(t => `<option value="${esc(t)}" ${t === base ? 'selected' : ''}>${esc(t)}${own.includes(t) ? ' (yours)' : ''}</option>`).join('') + (all.includes(base) ? '' : `<option selected value="${esc(base)}">${esc(base)}</option>`) };
}
function renderInterfaces() {
  const list = project.interfaces;
  if (!currentIface && list.length) currentIface = list[0].name + '|' + list[0].kind;
  const d = list.find(x => x.name + '|' + x.kind === currentIface);
  const used = d ? project.channels.filter(c => c.type === `@/${d.kind}/${d.name}`) : [];
  $('#interfaces').innerHTML = `<div class="ifx"><div class="ilist">
      <div class="ih">Your interfaces <span class="mono dim">${esc(C.ifacePkg(project))}</span></div>
      ${list.map(x => `<div class="ii ${d === x ? 'on' : ''}" data-key="${esc(x.name + '|' + x.kind)}"><span class="kd" style="background:${KIND_COLOR[{ msg: 'topic', srv: 'service', action: 'action' }[x.kind]]}">${x.kind === 'msg' ? 'M' : x.kind === 'srv' ? 'S' : 'A'}</span>${esc(x.name)}<span class="dim">.${x.kind}</span></div>`).join('') || '<div class="help" style="padding:10px 14px">No custom types yet. Standard ROS types are always available.</div>'}
      <div class="iadd"><button class="btn small" data-new="msg">+ Message</button><button class="btn small" data-new="srv">+ Service</button><button class="btn small" data-new="action">+ Action</button></div>
    </div>
    <div class="iedit">${d ? `
      <div class="ihead"><span class="chip" style="background:${KIND_COLOR[{ msg: 'topic', srv: 'service', action: 'action' }[d.kind]]}">${d.kind === 'msg' ? 'message' : d.kind === 'srv' ? 'service' : 'action'}</span><span class="spacer"></span><button class="btn small danger" id="i-del">Delete</button></div>
      ${issues.filter(i => i.nodeId === `iface:${d.kind}:${d.name}` && i.level === 'error').map(i => `<div class="note err">✘ ${esc(i.msg)}</div>`).join('')}
      <div class="f"><label for="i-name">Name (CamelCase)</label><input type="text" id="i-name" value="${esc(d.name)}" spellcheck="false"></div>
      <div class="f"><label for="i-desc">Description</label><input type="text" id="i-desc" value="${esc(d.description || '')}"></div>
      ${C.IFACE_SECTIONS[d.kind].map(k => `<div class="sect">${esc(C.IFACE_SECTION_LABEL[k])}</div>
        ${(d[k] || []).map((f, i) => { const tc = typeChoices(f.t); return `<div class="frow"><select data-sec="${k}" data-i="${i}" data-p="t">${tc.html}</select><label class="arr"><input type="checkbox" data-sec="${k}" data-i="${i}" data-p="arr" ${tc.arr ? 'checked' : ''}>list</label><input data-sec="${k}" data-i="${i}" data-p="n" value="${esc(f.n)}" placeholder="field_name" spellcheck="false"><button class="btn small danger" data-frm="${k}" data-i="${i}">✕</button></div>`; }).join('')}
        <button class="btn small" data-fadd="${k}">+ Field</button>`).join('')}
      <div class="sect">Generated file</div><pre class="ipre">${esc(`${d.kind}/${d.name}.${d.kind}\n\n` + C.ifaceText(d))}</pre>
      <div class="help">Used by: ${used.map(c => `<span class="mono">${esc(c.name)}</span>`).join(', ') || 'nothing yet — pick it as the type of a channel.'}</div>` : '<div class="empty2">Create a message, service or action type. It is generated as a real ROS 2 interface package and built with the rest.</div>'}
    </div></div>`;
  $$('#interfaces .ii').forEach(x => x.onclick = () => { currentIface = x.dataset.key; renderInterfaces(); });
  $$('#interfaces [data-new]').forEach(x => x.onclick = () => { const nd = newIface(x.dataset.new); currentIface = nd.name + '|' + nd.kind; changed(false); commit(); renderInterfaces(); });
  if (!d) return;
  const rename = (oldName, newName) => { project.channels.forEach(c => { if (c.type === `@/${d.kind}/${oldName}`) c.type = `@/${d.kind}/${newName}`; }); };
  $('#i-name').addEventListener('change', e => { const v = e.target.value.trim(); rename(d.name, v); d.name = v; currentIface = d.name + '|' + d.kind; changed(false); commit(); renderInterfaces(); });
  $('#i-desc').addEventListener('input', e => { d.description = e.target.value; changed(false); });
  $('#i-del').onclick = () => confirmDlg('Delete interface', `Delete ${esc(d.name)}? Channels using it will show an error until you pick another type.`, 'Delete', () => { project.interfaces = project.interfaces.filter(x => x !== d); currentIface = null; changed(true); commit(); renderInterfaces(); });
  $$('#interfaces [data-sec]').forEach(x => {
    const f = d[x.dataset.sec][+x.dataset.i];
    const apply = () => {
      if (x.dataset.p === 'n') f.n = x.value.trim();
      else {
        const row = x.closest('.frow'); const t = $('select', row).value; const arr = $('input[type=checkbox]', row).checked;
        f.t = t + (arr ? '[]' : '');
      }
    };
    x.addEventListener(x.tagName === 'SELECT' || x.type === 'checkbox' ? 'change' : 'input', () => { apply(); changed(false); if (x.tagName === 'SELECT' || x.type === 'checkbox') { commit(); renderInterfaces(); } });
    if (x.dataset.p === 'n') x.addEventListener('change', () => { commit(); renderInterfaces(); });
  });
  $$('#interfaces [data-fadd]').forEach(x => x.onclick = () => { d[x.dataset.fadd].push({ t: 'float64', n: `field${d[x.dataset.fadd].length + 1}` }); changed(false); commit(); renderInterfaces(); });
  $$('#interfaces [data-frm]').forEach(x => x.onclick = () => { d[x.dataset.frm].splice(+x.dataset.i, 1); changed(false); commit(); renderInterfaces(); });
}

/* ---------- files view ---------- */
function highlight(path, text) {
  const lines = esc(text).split('\n');
  const isPy = /\.py$/.test(path), isSh = /\.sh$/.test(path), isY = /\.ya?ml$|Dockerfile$|\.msg$|\.srv$|\.action$|CMakeLists/.test(path), isIno = /\.ino$/.test(path);
  return lines.map(l => {
    let h = l;
    if (isPy || isSh || isY) { const m = h.match(/^(\s*)(#.*)$/); if (m) return `<span class="l">${m[1]}<span class="tok-c">${m[2]}</span></span>`; }
    if (isIno) { const m = h.match(/^(.*?)(\/\/.*)$/); if (m) h = m[1] + `<span class="tok-c">${m[2]}</span>`; }
    if (isPy) h = h.replace(/\b(def|class|import|from|return|if|elif|else|for|in|while|try|except|finally|with|as|not|and|or|is|None|True|False|self|lambda|raise|pass)\b/g, '<span class="tok-k">$1</span>');
    if (isSh) h = h.replace(/^(\s*)(if|then|fi|for|do|done|case|esac|else|elif|function|source|export|exec|echo|set|cd|sudo|local|return)\b/g, '$1<span class="tok-k">$2</span>');
    return `<span class="l">${h || ' '}</span>`;
  }).join('');
}
function renderFiles() {
  const files = C.generateFiles(project);
  if (!currentFile || !files.find(f => f.path === currentFile)) currentFile = (files.find(f => /\/src\/[^/]+\/[^/]+\/[^/]+\.py$/.test(f.path) && !f.path.endsWith('__init__.py')) || files[0]).path;
  const dirs = new Set(); const tree = [];
  const sorted = files.slice().sort((a, b) => { const da = a.path.split('/').length > 2 ? 1 : 0, db = b.path.split('/').length > 2 ? 1 : 0; return da - db || a.path.localeCompare(b.path); });
  sorted.forEach(f => {
    const parts = f.path.split('/');
    for (let i = 1; i < parts.length - 1; i++) { const dd = parts.slice(0, i + 1).join('/'); if (!dirs.has(dd)) { dirs.add(dd); tree.push(`<div class="dir" style="padding-left:${12 + (i - 1) * 14}px">▾ ${esc(parts[i])}/</div>`); } }
    tree.push(`<div class="${f.path === currentFile ? 'on' : ''}" data-path="${esc(f.path)}" style="padding-left:${12 + (parts.length - 2) * 14}px">${esc(parts[parts.length - 1])}</div>`);
  });
  const cur = files.find(f => f.path === currentFile);
  $('#files').innerHTML = `<div class="files"><div class="ftree"><div class="dir">${esc(project.name)}/ · ${files.length} files</div>${tree.join('')}</div>
    <div class="fview"><div class="fbar"><span>${esc(cur.path)}</span><span>${cur.content.split('\n').length} lines</span><span class="spacer"></span><button class="btn small" id="b-copy">Copy</button></div>
    <pre class="code">${highlight(cur.path, cur.content || '(empty file — required by ROS 2)')}</pre></div></div>`;
  $$('#files .ftree [data-path]').forEach(dv => dv.onclick = () => { currentFile = dv.dataset.path; renderFiles(); });
  $('#b-copy').onclick = async () => { try { await navigator.clipboard.writeText(cur.content); toast('Copied'); } catch (e) { toast('Copy is blocked here — select the text instead'); } };
}

/* ---------- wiring view ---------- */
const POWER = { 1: '3V3', 17: '3V3', 2: '5V', 4: '5V', 6: 'GND', 9: 'GND', 14: 'GND', 20: 'GND', 25: 'GND', 30: 'GND', 34: 'GND', 39: 'GND' };
function renderWiring() {
  const rows = C.genWiring(R);
  const byPhys = {}; const header2bcm = {};
  Object.entries(C.PIN_HEADER).forEach(([b, p]) => { header2bcm[p] = +b; });
  rows.forEach(r => { (byPhys[C.PIN_HEADER[r.pin]] = byPhys[C.PIN_HEADER[r.pin]] || []).push(r); });
  let svg = ''; const W = 600, top = 40, gap = 24;
  for (let phys = 1; phys <= 40; phys++) {
    const col = (phys - 1) % 2, row = Math.floor((phys - 1) / 2);
    const cx = col ? 320 : 280, cy = top + row * gap;
    const pw = POWER[phys]; const bcm = header2bcm[phys]; const used = byPhys[phys];
    const conflict = used && used.filter(u => !/^I2C/.test(u.role)).length > 1;
    const fill = conflict ? 'var(--err)' : used ? 'var(--accent)' : pw === 'GND' ? '#111' : pw === '5V' ? '#ef4444' : pw === '3V3' ? '#f59e0b' : '#334155';
    svg += `<circle cx="${cx}" cy="${cy}" r="8" fill="${fill}" stroke="#5b6878" stroke-width="1"/><text x="${cx}" y="${cy + 3.5}" text-anchor="middle" style="font:600 8.5px var(--mono);fill:${used || pw === '3V3' ? '#06201d' : '#cbd5e1'}">${phys}</text>`;
    const name = pw || (bcm != null ? `GPIO${bcm}` : '');
    const lab = used ? `${name} → ${used.map(u => `${u.node} ${u.role}`).join(', ')}` : name;
    svg += `<text x="${col ? cx + 16 : cx - 16}" y="${cy + 4}" text-anchor="${col ? 'start' : 'end'}" style="font:${used ? 600 : 400} 11px var(--mono);fill:${conflict ? 'var(--err)' : used ? 'var(--text)' : 'var(--dim)'}">${esc(trim(lab, 36))}</text>`;
  }
  const net = R.nodes.filter(n => ['modbus', 'mqtt', 'can_bus', 'serial_line', 'rplidar', 'ydlidar', 'serial_drive'].includes(n.type)).map(n => {
    const p = n.params;
    const where = n.type === 'modbus' ? (p.mode === 'tcp' ? `Ethernet ${p.host}:${p.tcp_port}, unit ${p.unit_id}` : `RS-485 ${p.serial_port} ${p.baud} ${p.parity}, unit ${p.unit_id}`) : n.type === 'mqtt' ? `MQTT broker ${p.host}:${p.port}` : n.type === 'can_bus' ? `CAN ${p.interface} @ ${p.bitrate} bit/s` : `${p.port || p.serial_port}`;
    return `<tr><td class="mono">${esc(n.name)}</td><td>${esc(C.blockOf(n).label)}</td><td class="mono">${esc(where)}</td></tr>`;
  }).join('');
  $('#wiring').innerHTML = `<div class="wiring"><div><svg width="${W}" height="${top + 20 * gap + 10}" viewBox="0 0 ${W} ${top + 20 * gap + 10}">
    <rect x="260" y="${top - 18}" width="80" height="${20 * gap + 12}" rx="8" fill="#0a2e1f" stroke="#14532d"/>
    <text x="300" y="${top - 26}" text-anchor="middle" style="font:600 11px var(--sans);fill:var(--muted)">Raspberry Pi · 40-pin header (SD card at the top)</text>${svg}</svg></div><div>
    <h3 style="margin:4px 0 10px">GPIO connections</h3>
    ${rows.length ? `<table class="wtable"><tr><th>Node</th><th>Signal</th><th>GPIO</th><th>Pin</th></tr>${rows.map(r => `<tr><td class="mono">${esc(r.node)}</td><td>${esc(r.role)}</td><td class="mono">GPIO${r.pin}</td><td class="mono">${C.PIN_HEADER[r.pin]}</td></tr>`).join('')}</table>` : '<p style="color:var(--muted)">No GPIO pins used.</p>'}
    ${net ? `<h3 style="margin:22px 0 10px">Fieldbus, network and USB devices</h3><table class="wtable"><tr><th>Node</th><th>Driver</th><th>Connection</th></tr>${net}</table>` : ''}
    ${R.nodes.filter(n => C.blockOf(n).warn).map(n => `<div class="note warn">⚠ <b>${esc(n.name)}</b>: ${esc(C.blockOf(n).warn)}</div>`).join('')}
    <div class="note info">Every external supply must share GND with the Pi. Run <code>./doctor.sh</code> on the Pi to check every device.</div>
  </div></div>`;
}

/* ---------- run guide ---------- */
function cmd(c, comment) { return `<div class="cmd"><code>${esc(c)}${comment ? `   <span class="c"># ${esc(comment)}</span>` : ''}</code></div>`; }
function renderRun() {
  const hasTeleop = project.nodes.some(n => n.type === 'teleop');
  const ard = project.nodes.filter(n => n.type === 'serial_drive');
  const can = project.nodes.some(n => n.type === 'can_bus');
  const svc = project.channels.filter(c => c.kind === 'service').slice(0, 2);
  const act = project.channels.find(c => c.kind === 'action');
  $('#run').innerHTML = `<div class="guide">
    <h2>1 · Prepare the Raspberry Pi</h2>
    <p>Flash <b>Ubuntu Server 24.04 LTS (64-bit)</b> with Raspberry Pi Imager (22.04 / 26.04 also work); set user, network and SSH in its ⚙ settings. Use a 5 V 3 A supply.</p>
    ${cmd('ssh <user>@<pi-address>')}
    <h2>2 · Copy the project</h2>
    ${cmd(`scp ${project.name}.zip <user>@<pi-address>:~/`)}${cmd(`unzip ${project.name}.zip && cd ${project.name}`, 'on the Pi')}
    <h2>3 · Install (once)</h2>
    ${cmd('chmod +x *.sh && ./install_dependencies.sh', '20–40 min, log in install.log')}${cmd('sudo reboot', 'applies GPIO / I2C / serial / CAN settings')}
    ${ard.length ? `<p>Upload ${ard.map(n => `<code>arduino/${esc(n.name)}/${esc(n.name)}.ino</code>`).join(', ')} with the Arduino IDE first.</p>` : ''}
    <h2>4 · Build, test, check, run</h2>
    ${cmd(`cd ~/${project.name} && ./build.sh`, 'after every change')}
    ${cmd('./smoke_test.sh', 'starts everything in simulation and checks every node')}
    ${cmd('./doctor.sh', 'power, ROS 2, permissions, PLC/broker reachability, devices')}
    ${can ? cmd('./can_setup.sh', 'only if the CAN interface is not up yet') : ''}
    ${cmd('./run.sh', 'Ctrl+C to stop · ./run.sh --sim without hardware')}
    ${hasTeleop ? cmd('./teleop.sh', 'second terminal: keyboard driving') : ''}
    <h2>5 · Operate</h2>
    ${svc.map(c => cmd(`ros2 service call ${c.name} ${typeLabel(c.type)}`, 'call a service')).join('')}
    ${act ? cmd(`ros2 action send_goal --feedback ${act.name} ${typeLabel(act.type)} "{}"`, 'send a goal') : ''}
    ${cmd('ros2 topic echo /topic_name', 'see live data')}${cmd('ros2 param set /node_name parameter value', 'tune a Function node parameter live')}
    ${cmd('./enable_autostart.sh', 'start at every boot (systemd) · logs: journalctl -u <service> -f')}
    <h2>Docker (optional)</h2>
    ${cmd('docker compose -f docker/docker-compose.yml up -d --build')}
    <p>Architecture, every channel with its type and QoS: <code>docs/architecture.md</code>. Keep <code>project.nocode.json</code> to reopen and change the project here.</p>
  </div>`;
}

/* ---------- tabs ---------- */
function showTab(t) {
  tab = t;
  $$('.tab').forEach(b => b.classList.toggle('on', b.dataset.tab === t));
  ['graph', 'interfaces', 'wiring', 'files', 'run'].forEach(v => { $('#' + v).hidden = v !== t; });
  $('#graph-tools').style.visibility = t === 'graph' ? 'visible' : 'hidden';
  renderTab();
}
function renderTab() {
  if (tab === 'graph') renderGraph();
  else if (tab === 'interfaces') renderInterfaces();
  else if (tab === 'wiring') renderWiring();
  else if (tab === 'files') renderFiles();
  else renderRun();
}

/* ---------- modals ---------- */
function openModal(html) { $('#dlg').innerHTML = html; $('#modal').hidden = false; }
function closeModal() { $('#modal').hidden = true; }
function openPrompt(title, hint, value, onOk) {
  openModal(`<h2>${esc(title)}</h2><div class="sub">${esc(hint)}</div><div class="f"><input type="text" id="m-val" value="${esc(value || '')}" spellcheck="false" style="width:100%"></div><div class="acts"><button class="btn" id="m-no">Cancel</button><button class="btn primary" id="m-yes">OK</button></div>`);
  const i = $('#m-val'); i.focus(); i.select();
  const ok = () => { const v = i.value; closeModal(); if (v.trim()) onOk(v); };
  $('#m-no').onclick = closeModal; $('#m-yes').onclick = ok; i.onkeydown = e => { if (e.key === 'Enter') ok(); };
}
function loadTemplate(i) {
  commit(); project = C.fromTemplate(i); sel = null; currentIface = null; closeModal(); syncProjectFields();
  R = C.resolve(project); tidy();
  changed(true); commit(); showTab('graph'); requestAnimationFrame(fitView); toast(`Example loaded — ${MOD}+Z to go back`);
}
function showTemplates() {
  openModal(`<h2>Examples</h2><div class="sub">Start from a working system and adapt it. Replaces the canvas (${MOD}+Z brings it back).</div>
    <div class="tgrid">${C.TEMPLATES.map((t, i) => `<div class="tcard" data-i="${i}"><b>${esc(t.name)}</b><span>${esc(t.desc)}</span></div>`).join('')}</div>
    <div class="acts"><button class="btn" id="m-close">Cancel</button></div>`);
  $$('.tcard').forEach(c => c.onclick = () => loadTemplate(+c.dataset.i));
  $('#m-close').onclick = closeModal;
}
function showHelp(first) {
  const k = s => `<span class="kbd">${s}</span>`;
  openModal(`<h2>${first ? 'ROS 2 System Builder' : 'How it works'}</h2>
    <div class="sub">Design any ROS 2 system for a Raspberry Pi — your own logic, hardware, PLCs and networks — and download a workspace that installs, builds, tests and runs itself.</div>
    <ol class="steps big">
      <li><b>Nodes</b> do the work: <b>Function nodes</b> are your own logic (no code: formulas only); <b>drivers</b> talk to hardware, Modbus PLCs, CAN, MQTT, serial devices, sensors.</li>
      <li><b>Channels</b> carry data: <span class="kd" style="background:${KIND_COLOR.topic}">T</span> <b>topics</b> (streams), <span class="kd" style="background:${KIND_COLOR.service}">S</span> <b>services</b> (request → response), <span class="kd" style="background:${KIND_COLOR.action}">A</span> <b>actions</b> (long tasks with progress).</li>
      <li><b>Links</b> connect a node to a channel. Their direction sets the role: node → channel = <b>publish / call / send goal</b>; channel → node = <b>subscribe / serve / execute</b>. Click a link to define what it does.</li>
      <li>Define your own <b>message, service and action types</b> in the Interfaces tab.</li>
      <li><b>Download</b>, then on the Pi: <code>./install_dependencies.sh</code> → <code>./build.sh</code> → <code>./smoke_test.sh</code> → <code>./run.sh</code>.</li>
    </ol>
    <div class="sect">Shortcuts</div>
    <table class="keys">
      <tr><td>${k(MOD + '+Z')} / ${k(MOD + '+Shift+Z')}</td><td>Undo / redo</td></tr>
      <tr><td>${k('Del')}</td><td>Delete the selected node, channel or link</td></tr>
      <tr><td>${k(MOD + '+D')}</td><td>Duplicate the selected node</td></tr>
      <tr><td>${k(MOD + '+S')}</td><td>Save the project (.json)</td></tr>
      <tr><td>${k('F')} / double-click</td><td>Fit in view</td></tr>
      <tr><td>${k('+')} ${k('−')} / ${k(MOD + '+wheel')}</td><td>Zoom</td></tr>
      <tr><td>Drag empty space / wheel</td><td>Pan</td></tr>
    </table>
    <div class="acts">${first ? '<button class="btn" id="m-empty">Start empty</button><button class="btn primary" id="m-ex">Open an example</button>' : '<button class="btn primary" id="m-close">Got it</button>'}</div>`);
  const c = $('#m-close'); if (c) c.onclick = closeModal;
  const e = $('#m-ex'); if (e) e.onclick = showTemplates;
  const m = $('#m-empty'); if (m) m.onclick = () => { commit(); project = C.newProject(); sel = null; syncProjectFields(); changed(true); commit(); closeModal(); };
}
function confirmDlg(title, body, okLabel, onOk) {
  openModal(`<h2>${esc(title)}</h2><div class="sub">${body}</div><div class="acts"><button class="btn" id="m-no">Cancel</button><button class="btn primary" id="m-yes">${esc(okLabel)}</button></div>`);
  $('#m-no').onclick = closeModal; $('#m-yes').onclick = () => { closeModal(); onOk(); };
}

/* ---------- actions ---------- */
async function downloadZip() {
  const errs = issues.filter(i => i.level === 'error');
  if (errs.length) {
    openModal(`<h2>Fix these first</h2><div class="sub">The generated project would not build, or could damage hardware:</div>
      <ul class="steps">${errs.map(e => `<li>${esc(e.msg)}</li>`).join('')}</ul><div class="acts"><button class="btn primary" id="m-close">OK</button></div>`);
    $('#m-close').onclick = closeModal; return;
  }
  await saveFile(`${project.name}.zip`, C.makeZip(C.generateFiles(project)));
}
async function saveProject() { commit(); await saveFile(`${project.name}.nocode.json`, JSON.stringify(project, null, 2)); }
function openProject(file) {
  const r = new FileReader();
  r.onload = () => {
    try { commit(); project = sanitize(JSON.parse(r.result)); sel = null; currentIface = null; syncProjectFields(); changed(true); commit(); requestAnimationFrame(fitView); toast(`Opened ${file.name}`); }
    catch (e) { toast('That file is not a ROS 2 No-Code project (.json)'); }
  };
  r.readAsText(file);
}
function syncProjectFields() { $('#p-name').value = project.name; $('#p-pkg').value = project.pkg; $('#p-distro').value = project.distro; }
function refresh(full) {
  R = C.resolve(project);
  issues = C.validate(project);
  persist(); renderIssues();
  if (full) renderInspector();
  if (tab === 'interfaces' && !full) return;
  renderTab();
}
function changed(full) { refresh(full); commitSoon(); updateUndo(); }

/* ---------- init ---------- */
function init() {
  renderPalette();
  $('#pal-search').addEventListener('input', renderPalette);
  $('#palette').addEventListener('click', ev => { const b = ev.target.closest('.blk'); if (b) addItem(b.dataset.type); });
  $('#palette').addEventListener('dragstart', ev => { const b = ev.target.closest('.blk'); if (b) { ev.dataTransfer.setData('text/plain', b.dataset.type); ev.dataTransfer.effectAllowed = 'copy'; } });
  $$('.tab').forEach(b => b.onclick = () => showTab(b.dataset.tab));
  graphEvents();
  syncProjectFields();
  $('#p-name').oninput = e => { project.name = e.target.value.trim(); changed(false); };
  $('#p-pkg').oninput = e => { project.pkg = e.target.value.trim(); changed(false); };
  $('#p-distro').onchange = e => { project.distro = e.target.value; changed(false); commit(); };
  $('#b-templates').onclick = showTemplates;
  $('#b-help').onclick = () => showHelp(false);
  $('#b-new').onclick = () => confirmDlg('New project', `This clears the canvas (${MOD}+Z brings it back).`, 'Start empty', () => { commit(); project = C.newProject(); sel = null; currentIface = null; syncProjectFields(); changed(true); commit(); });
  $('#b-open').onclick = () => $('#f-open').click();
  $('#f-open').onchange = e => { if (e.target.files[0]) openProject(e.target.files[0]); e.target.value = ''; };
  $('#b-save').onclick = saveProject;
  $('#b-zip').onclick = downloadZip;
  $('#b-layout').onclick = () => { tidy(); changed(false); commit(); requestAnimationFrame(fitView); };
  $('#b-fit').onclick = fitView;
  $('#b-zin').onclick = () => zoomCenter(1.2);
  $('#b-zout').onclick = () => zoomCenter(1 / 1.2);
  $('#b-undo').onclick = undo;
  $('#b-redo').onclick = redo;
  $('#status').onclick = () => { const i = $('#issues'); i.scrollTop = 0; i.animate([{ background: '#16302d' }, { background: 'var(--panel)' }], { duration: 700 }); };
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
  document.addEventListener('pointerdown', e => { if (!e.target.closest('#ctx')) $('#ctx').hidden = true; }, true);
  document.addEventListener('keydown', e => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName);
    const mod = e.ctrlKey || e.metaKey;
    if (e.key === 'Escape') { $('#ctx').hidden = true; if (!$('#modal').hidden) return closeModal(); if (sel) select(null); return; }
    if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); saveProject(); return; }
    if (typing || !$('#modal').hidden) return;
    if (mod && e.key.toLowerCase() === 'z') { e.preventDefault(); return e.shiftKey ? redo() : undo(); }
    if (mod && e.key.toLowerCase() === 'y') { e.preventDefault(); return redo(); }
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); return duplicateSelected(); }
    if (e.key === 'Delete' || e.key === 'Backspace') { if (sel && tab === 'graph') { e.preventDefault(); deleteSelected(); } return; }
    if (tab !== 'graph') return;
    if (e.key === 'f' || e.key === 'F') fitView();
    else if (e.key === '+' || e.key === '=') zoomCenter(1.2);
    else if (e.key === '-' || e.key === '_') zoomCenter(1 / 1.2);
    else if (e.key === '?') showHelp(false);
  });
  window.addEventListener('resize', () => applyView());
  refresh(true); updateUndo();
  requestAnimationFrame(fitView);
  if (!stored && !flag(SEEN)) { flag(SEEN, '1'); showHelp(true); }
}
init();
})();
