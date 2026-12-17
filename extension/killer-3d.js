'use strict';
// ---------- 2.40 3D models: the AI builds a model from simple shapes, Killer shows it in real 3D ----------
// One request (two on Pro and higher, the richer model wins). The viewer is a small WebGL2 renderer of its own:
// soft lighting, real shadows, metal and glow. Downloads: GLB (3D apps and game engines), OBJ, a picture; or build it in Studio.

const M3D_SHAPES = ['box', 'sphere', 'cylinder', 'cone', 'pyramid', 'torus', 'capsule', 'wedge', 'roundbox', 'roundcyl', 'tyre', 'hollow', 'dome'];   // 2.48: rounded and detailed parts
const M3D_ALIAS = { cube: 'box', block: 'box', brick: 'box', cuboid: 'box', ball: 'sphere', globe: 'sphere', ellipsoid: 'sphere', cyl: 'cylinder', tube: 'hollow', pipe: 'hollow', rim: 'hollow', ringtube: 'hollow', disc: 'cylinder', disk: 'cylinder', rbox: 'roundbox', rounded_box: 'roundbox', roundedbox: 'roundbox', round_box: 'roundbox', rcyl: 'roundcyl', rounded_cylinder: 'roundcyl', roundedcylinder: 'roundcyl', round_cylinder: 'roundcyl', puck: 'roundcyl', button: 'roundcyl', tire: 'tyre', hemisphere: 'dome', half_sphere: 'dome', halfsphere: 'dome', ring: 'torus', donut: 'torus', doughnut: 'torus', pill: 'capsule', ramp: 'wedge', slope: 'wedge' };
const M3D_NAMED = { red: '#d93b3b', green: '#3fa34d', blue: '#3a6fd8', yellow: '#f2c83b', orange: '#f08a2c', purple: '#8a4fd1', pink: '#f07fb2', brown: '#8b5a2b', black: '#1d1d22', white: '#f2f2f2', gray: '#8c9096', grey: '#8c9096', silver: '#c0c4ca', gold: '#d4a537', cyan: '#3cc8d8', teal: '#2a9d8f', navy: '#1f3366', beige: '#e3d3b1', tan: '#c8a77a' };
const M3D = { gl: null, failed: false, views: new Set(), gpu: new Map(), state: new Map(), raf: 0, last: 0, io: null, bindT: 0 };
let m3dForce = null;

function m3dColour(c) {
  const s = String(c || '').trim().toLowerCase();
  if (/^#[0-9a-f]{6}$/.test(s)) return s;
  if (/^#[0-9a-f]{3}$/.test(s)) return '#' + s.slice(1).split('').map((x) => x + x).join('');
  return M3D_NAMED[s] || '#9aa3ad';
}
const m3dRgb = (c) => [1, 3, 5].map((k) => parseInt(c.slice(k, k + 2), 16) / 255);

// ---------- what the AI is asked ----------
const m3dPrompt = (what, base, x = {}) => `You are a skilled 3D modeller. Build this as a 3D model made of simple shapes: "${cap(what, 500)}"
Reply with ONLY JSON, no words and no code fences:
{"name":"Short name","parts":[{"s":"box","p":[0,0.5,0],"d":[1,1,1],"r":[0,0,0],"c":"#4a90d9","m":0,"g":0.5,"e":0}]}
Each part:
- "s" shape: box, roundbox, sphere, dome, cylinder, roundcyl, hollow, tyre, cone, pyramid, torus, capsule or wedge.
- "p" centre [x,y,z]. Y is up and the model stands on the ground (its lowest point at y=0). It faces +z (the front looks at the viewer). 1 unit = 1 metre: use real sizes.
- "d" size [x,y,z]. sphere: its three diameters. dome: a half sphere, flat side down, [width, height, depth]. cylinder, roundcyl, hollow, tyre, cone, pyramid, capsule: [width, height, depth], standing upright along y (cone and pyramid point up).
- roundbox: a box with rounded edges and corners; "b" roundness 0-1 (0.15 slightly soft, 0.5 very round). Use it for car bodies, phones, furniture, cushions, buttons, toys, heads.
- roundcyl: a cylinder with rounded edges ("b" roundness 0-1): hubs, cans, knobs, pucks, wheel caps.
- hollow: a tube with a hole through it along its height; "h" hole size 0-0.95 (inner width / outer width). Use it for wheel rims, pipes, cups, rings, barrels, tunnels.
- tyre: a rubber tyre with rounded shoulders and tread blocks; "n" number of tread blocks (20-40). Like a cylinder it stands upright, so a car wheel is a tyre with "r":[0,0,90]. torus: [outer width, tube thickness, outer depth], lying flat like a ring on a table. wedge: a ramp, full height at the back (-z), sloping down to the front (+z).
- "r" turn in degrees around x, y and z (leave it out when 0). Example: a car wheel is a cylinder with "r":[0,0,90]; a log lying front to back is a cylinder with "r":[90,0,0].
- "c" colour "#rrggbb", "m" metal 0-1, "g" roughness 0-1 (0 glossy, 1 matte), "e" glow 0-1 (only lamps, screens, fire, glowing eyes).
Rules:
- 20 to 90 parts. Every part touches or overlaps another one: nothing floats unless it really flies.
- Good proportions, real colours and real details: windows, wheels with hubs, eyes, handles, trims, lights, leaves, belts.
- Prefer rounded parts for anything that is soft or moulded in real life (roundbox, roundcyl, dome, capsule); keep sharp boxes for buildings, planks and machines.
- A detailed wheel = a dark "tyre" + a metal "hollow" rim just inside it (h about 0.6, a little narrower) + a "roundcyl" hub in the middle + 5 to 8 thin box spokes from the hub to the rim, all with the same "r".
- Things that are mirror-symmetric (cars, animals, people, buildings) are exactly symmetric on x.
- Short numbers (2 decimals).${x.plan ? `\n\n=== PLAN (real sizes and the parts a detailed model needs: follow it) ===\n${cap(x.plan, 2500)}` : ''}${x.fix ? `\n\n=== YOUR JOB: IMPROVE THIS MODEL ===\nYou are the art director. Make the model below clearly better and closer to the real thing:\n1. Fix every problem the automatic check found:\n- ${x.fix.join('\n- ')}\n2. Compare every proportion with the real object (and the plan) and fix the ones that look wrong.\n3. Add the most important missing details, using rounded parts where the real ones are soft or moulded.\n4. Keep what already looks good. Reply with the WHOLE improved model, not only the changes.\n\n${cap(base, 9000)}` : base ? `\n\nThis is the current model. Change it as asked and keep everything else the same:\n${cap(base, 9000)}` : ''}`;
// 2.49: before building, a plan of the real sizes and the parts a detailed model needs
const m3dPlanPrompt = (what) => `You are planning a detailed, realistic 3D model of: "${cap(what, 500)}"
Write a short plan (plain lines, no JSON, under 220 words):
- The real overall size: width (x), height (y), depth (z) in metres. Y is up, the front faces +z.
- 12 to 30 key parts: what each is, its rough size and where it sits (front/back, left/right, top/bottom), its colour and material (metal, glossy, matte, glowing).
- Which parts come in mirrored left/right pairs, and which parts are round or soft (rounded parts) and which are sharp.
- The 3 details that make it instantly recognisable.`;
// 2.49: an automatic check of a model: floating parts, broken symmetry, copies, too little detail
function m3dIssues(md) {
  const P = md.parts, B = P.map((p) => { const g = m3dPartGeo(p), b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (let k = 0; k < g.p.length; k += 3) for (let n = 0; n < 3; n++) { b[n] = Math.min(b[n], g.p[k + n]); b[n + 3] = Math.max(b[n + 3], g.p[k + n]); } return b; });
  const all = m3dBounds(P), size = Math.max(all[3] - all[0], all[4] - all[1], all[5] - all[2]) || 1, tol = size * 0.015, out = [], name = (k) => `part ${k + 1} (${P[k].s} at ${P[k].p.map((x) => x.toFixed(2)).join(', ')})`;
  const touch = (a, b) => [0, 1, 2].every((n) => a[n] <= b[n + 3] + tol && b[n] <= a[n + 3] + tol);
  const seen = new Set(), stack = [];
  B.forEach((b, k) => { if (b[1] <= all[1] + tol) { seen.add(k); stack.push(k); } });
  while (stack.length) { const k = stack.pop(); B.forEach((b, j) => { if (!seen.has(j) && touch(B[k], b)) { seen.add(j); stack.push(j); } }); }
  const fl = P.map((p, k) => k).filter((k) => !seen.has(k));
  if (fl.length) out.push(`${fl.length} part${fl.length > 1 ? 's float' : ' floats'} in the air without touching the rest: ${fl.slice(0, 8).map(name).join('; ')}. Move each so it touches the part it belongs to (or remove it).`);
  const off = P.map((p, k) => k).filter((k) => Math.abs(P[k].p[0]) > tol);
  const mate = (k) => P.some((q, j) => j !== k && q.s === P[k].s && Math.abs(q.p[0] + P[k].p[0]) < tol * 2 && Math.abs(q.p[1] - P[k].p[1]) < tol * 2 && Math.abs(q.p[2] - P[k].p[2]) < tol * 2);
  const lone = off.filter((k) => !mate(k));
  if (off.length >= 4 && lone.length && lone.length <= off.length * 0.5) out.push(`${lone.length} part${lone.length > 1 ? 's have' : ' has'} no mirror twin on the other side (x → -x): ${lone.slice(0, 8).map(name).join('; ')}. Add the twin or centre the part.`);
  const dup = P.map((p, k) => k).filter((k) => P.some((q, j) => j < k && q.s === P[k].s && q.p.every((x, n) => Math.abs(x - P[k].p[n]) < tol * 0.3) && q.d.every((x, n) => Math.abs(x - P[k].d[n]) < tol * 0.3)));
  if (dup.length) out.push(`${dup.length} part${dup.length > 1 ? 's are exact copies' : ' is an exact copy'} of another in the same place: ${dup.slice(0, 6).map(name).join('; ')}. Remove them.`);
  const tiny = P.map((p, k) => k).filter((k) => Math.max(...P[k].d) < size * 0.006);
  if (tiny.length) out.push(`${tiny.length} part${tiny.length > 1 ? 's are' : ' is'} too small to see: ${tiny.slice(0, 6).map(name).join('; ')}.`);
  if (P.length < 20) out.push(`Only ${P.length} parts: add more real details (aim for 30 to 90 parts).`);
  if (new Set(P.map((p) => p.c)).size < 3) out.push('Almost everything is one colour: use the real colours of each part.');
  const pen = fl.length * 6 + lone.length * 3 + dup.length * 2 + tiny.length + (P.length < 20 ? 15 : 0);
  return { list: out, pen };
}
const m3dQuality = (md) => m3dScore(md) - m3dIssues(md).pen;

// a model's reply -> a clean model, or null
function m3dParse(text) {
  let t = String(text || '').replace(/```(?:json)?/gi, '');
  const a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  t = t.slice(a, b + 1);
  let j = null;
  try { j = JSON.parse(t); } catch (e) { try { j = JSON.parse(t.replace(/\/\/[^\n]*/g, '').replace(/,\s*([}\]])/g, '$1')); } catch (e2) { return null; } }
  const list = Array.isArray(j) ? j : j && (j.parts || j.objects || j.shapes);
  if (!Array.isArray(list)) return null;
  const num = (v, d, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
  const v3 = (v, d, lo, hi) => {
    if (typeof v === 'number') v = [v, v, v];
    v = Array.isArray(v) ? v : v && typeof v === 'object' ? [v.x, v.y, v.z] : [];
    return [0, 1, 2].map((k) => num(v[k], d[k], lo, hi));
  };
  const parts = [];
  for (const q of list.slice(0, 150)) {
    if (!q || typeof q !== 'object') continue;
    let s = String(q.s || q.shape || q.type || '').toLowerCase().trim();
    s = M3D_ALIAS[s] || s;
    if (!M3D_SHAPES.includes(s)) continue;
    parts.push({
      s, p: v3(q.p || q.pos || q.position, [0, 0, 0], -500, 500), d: v3(q.d || q.size || q.dims || q.scale, [1, 1, 1], 0.005, 500),
      r: v3(q.r || q.rot || q.rotation, [0, 0, 0], -720, 720), c: m3dColour(q.c || q.color || q.colour),
      m: num(q.m ?? q.metal ?? q.metalness, 0, 0, 1), g: num(q.g ?? q.rough ?? q.roughness, 0.6, 0, 1), e: num(q.e ?? q.glow ?? q.emissive, 0, 0, 1),
    });
    const pt = parts[parts.length - 1];   // 2.48: roundness, hole size and tread count
    if (s === 'roundbox' || s === 'roundcyl') pt.b = num(q.b ?? q.round ?? q.roundness ?? q.bevel, s === 'roundbox' ? 0.25 : 0.35, 0.02, 1);
    if (s === 'hollow') pt.h = num(q.h ?? q.hole ?? q.inner, 0.75, 0.05, 0.95);
    if (s === 'tyre') pt.n = Math.round(num(q.n ?? q.tread ?? q.treads, 28, 0, 60));
  }
  if (parts.length < 3) return null;
  const name = String((j && !Array.isArray(j) && (j.name || j.title)) || '').replace(/[\u0000-\u001f*_`<>[\]#|\\"]/g, '').trim().slice(0, 40);
  return m3dNormal({ name, parts });
}
// stand it on the ground in the middle, at a sensible size, with short numbers
function m3dNormal(md) {
  let b = m3dBounds(md.parts);
  const big = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) || 1, k = big > 80 || big < 0.05 ? 4 / big : 1;
  const sh = [-(b[0] + b[3]) / 2, -b[1], -(b[2] + b[5]) / 2], r3 = (x) => Math.round(x * 1000) / 1000;
  md.parts.forEach((p) => { p.p = p.p.map((x, n) => r3((x + sh[n]) * k)); p.d = p.d.map((x) => r3(Math.max(0.001, x * k))); p.r = p.r.map(r3); });
  return md;
}
function m3dBounds(parts) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of parts) { const g = m3dPartGeo(p); for (let k = 0; k < g.p.length; k += 3) for (let n = 0; n < 3; n++) { b[n] = Math.min(b[n], g.p[k + n]); b[n + 3] = Math.max(b[n + 3], g.p[k + n]); } }
  return b;
}
// richer models win when two are made: more parts, colours and kinds of shape
const m3dScore = (md) => Math.min(md.parts.length, 80) + 3 * Math.min(new Set(md.parts.map((p) => p.c)).size, 15) + 4 * new Set(md.parts.map((p) => p.s)).size;
// the current model, short, for "make it red"
function m3dBase(md) {
  const r2 = (v) => v.map((x) => Math.round(x * 100) / 100);
  return JSON.stringify({ name: md.name, parts: md.parts.map((p) => Object.assign({ s: p.s, p: r2(p.p), d: r2(p.d) }, p.r.some((x) => x) ? { r: r2(p.r) } : {}, p.b != null ? { b: p.b } : {}, p.h != null ? { h: p.h } : {}, p.n != null ? { n: p.n } : {}, { c: p.c }, p.m ? { m: p.m } : {}, { g: p.g }, p.e ? { e: p.e } : {})) });
}

// ---------- shapes -> triangles ----------
function m3dRot(r) {   // turns in degrees around x, then y, then z, as most 3D apps do ("XYZ"); row by row
  const [a, b, c] = r.map((x) => (x * Math.PI) / 180), ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c);
  return [cb * cc, -cb * sc, sb, ca * sc + sa * sb * cc, ca * cc - sa * sb * sc, -sa * cb, sa * sc - ca * sb * cc, sa * cc + ca * sb * sc, ca * cb];
}
function m3dQuad(g, v, n) { const b = g.p.length / 3; v.forEach((p) => { g.p.push(...p); g.n.push(...n); }); g.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
function m3dTri(g, v, n) { const b = g.p.length / 3; v.forEach((p) => { g.p.push(...p); g.n.push(...n); }); g.i.push(b, b + 1, b + 2); }
function gBox(g) {
  const f = (n, u, v) => m3dQuad(g, [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [0, 1, 2].map((k) => (n[k] + u[k] * a + v[k] * b) / 2)), n);
  f([1, 0, 0], [0, 0, -1], [0, 1, 0]); f([-1, 0, 0], [0, 0, 1], [0, 1, 0]); f([0, 1, 0], [1, 0, 0], [0, 0, -1]);
  f([0, -1, 0], [1, 0, 0], [0, 0, 1]); f([0, 0, 1], [1, 0, 0], [0, 1, 0]); f([0, 0, -1], [-1, 0, 0], [0, 1, 0]);
}
function m3dGrid(g, W, H, at) {   // a W x H grid of points from at(u, v) -> [position, normal]
  const b = g.p.length / 3;
  for (let y = 0; y <= H; y++) for (let x = 0; x <= W; x++) { const [p, n] = at(x / W, y / H); g.p.push(...p); g.n.push(...n); }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = b + y * (W + 1) + x, c = a + W + 1; g.i.push(a, c, a + 1, a + 1, c, c + 1); }
}
function gSphere(g) {
  m3dGrid(g, 40, 24, (u, v) => { const th = v * Math.PI, ph = u * 2 * Math.PI, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; return [n.map((x) => x / 2), n]; });
}
function gLathe(g, rb, rt, seg, off, flat) {   // cylinder, cone, pyramid: radius rb at the bottom, rt at the top, height 1
  const at = (k, r, y) => { const a = off + (k / seg) * 2 * Math.PI; return [r * Math.cos(a), y, r * Math.sin(a)]; };
  if (flat) {
    for (let k = 0; k < seg; k++) {
      const v = [at(k, rb, -0.5), at(k + 1, rb, -0.5), at(k + 1, rt, 0.5), at(k, rt, 0.5)];
      const e1 = v[1].map((x, n) => x - v[0][n]), e2 = v[2].map((x, n) => x - v[0][n]);
      let n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      const mid = at(k + 0.5, 1, 0), l = Math.hypot(...n) || 1, s = n[0] * mid[0] + n[2] * mid[2] < 0 ? -1 : 1;
      n = n.map((x) => (x / l) * s);
      m3dQuad(g, v, n);
    }
  } else {
    const ny = rb - rt;
    m3dGrid(g, seg, 1, (u, v) => { const k = u * seg, a = off + u * 2 * Math.PI, l = Math.hypot(1, ny); return [at(k, v ? rt : rb, v ? 0.5 : -0.5), [Math.cos(a) / l, ny / l, Math.sin(a) / l]]; });
  }
  const cap = (r, y, ny) => { if (r <= 0) return; const b = g.p.length / 3; g.p.push(0, y, 0); g.n.push(0, ny, 0); for (let k = 0; k <= seg; k++) { g.p.push(...at(k, r, y)); g.n.push(0, ny, 0); } for (let k = 0; k < seg; k++) g.i.push(b, b + 1 + k, b + 2 + k); };
  cap(rb, -0.5, -1); cap(rt, 0.5, 1);
}
function gWedge(g) {   // full height at the back (-z), sloping down to the front (+z)
  const s = Math.SQRT1_2;
  m3dQuad(g, [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [-0.5, 0.5, -0.5]], [0, 0, -1]);
  m3dQuad(g, [[-0.5, -0.5, -0.5], [0.5, -0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]], [0, -1, 0]);
  m3dQuad(g, [[-0.5, 0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, 0.5], [-0.5, -0.5, 0.5]], [0, s, s]);
  m3dTri(g, [[0.5, -0.5, -0.5], [0.5, 0.5, -0.5], [0.5, -0.5, 0.5]], [1, 0, 0]);
  m3dTri(g, [[-0.5, -0.5, -0.5], [-0.5, 0.5, -0.5], [-0.5, -0.5, 0.5]], [-1, 0, 0]);
}
const m3dTorusDims = (d) => { const a = Math.max(0.0005, Math.min(d[1] / 2, d[0] * 0.225, d[2] * 0.225)); return [a, d[0] / 2 - a, d[2] / 2 - a]; };
function gTorus(g, d) {   // real size: a ring lying flat
  const [a, rx, rz] = m3dTorusDims(d);
  m3dGrid(g, 64, 20, (u, v) => { const U = u * 2 * Math.PI, V = v * 2 * Math.PI, n = [Math.cos(V) * Math.cos(U), Math.sin(V), Math.cos(V) * Math.sin(U)]; return [[rx * Math.cos(U) + a * n[0], a * n[1], rz * Math.sin(U) + a * n[2]], n]; });
}
function gCapsule(g, d) {   // real size: a pill standing up
  const r = (d[0] + d[2]) / 4, L = Math.max(0, d[1] / 2 - r), rows = [];
  for (let k = 0; k <= 10; k++) rows.push([(k / 10) * (Math.PI / 2), L]);
  for (let k = 10; k <= 20; k++) rows.push([(k / 20) * Math.PI, -L]);
  m3dGrid(g, 28, rows.length - 1, (u, v) => { const [th, off] = rows[Math.round(v * (rows.length - 1))], ph = u * 2 * Math.PI, n = [Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)]; return [[n[0] * r, n[1] * r + off, n[2] * r], n]; });
}
// 2.48 rounded and detailed parts, built at their real size
function gRoundBox(g, d, b) {   // edges and corners rounded with one radius
  const h = d.map((x) => x / 2), r = Math.max(0.0005, Math.min(...h) * Math.min(1, b)), inn = h.map((x) => Math.max(0, x - r));
  const ax = (k) => { const t = []; const R = 6; for (let j = 0; j <= R; j++) t.push(-inn[k] - r * Math.cos((j / R) * Math.PI / 2)); if (inn[k] > 0) for (let j = 1; j < 4; j++) t.push(-inn[k] + (2 * inn[k] * j) / 4); for (let j = R; j >= 0; j--) t.push(inn[k] + r * Math.cos((j / R) * Math.PI / 2)); return t.filter((v, n, a) => n === 0 || Math.abs(v - a[n - 1]) > 1e-9); };
  const T = [ax(0), ax(1), ax(2)];
  const face = (k, sgn) => {   // the face whose normal is +-axis k
    const u = (k + 1) % 3, v = (k + 2) % 3, U = T[u], V = T[v], b0 = g.p.length / 3;
    for (const y of V) for (const x of U) {
      const q = [0, 0, 0]; q[k] = sgn * h[k]; q[u] = x; q[v] = y;
      const c = q.map((x2, n) => Math.max(-inn[n], Math.min(inn[n], x2))), dv = q.map((x2, n) => x2 - c[n]), l = Math.hypot(...dv);
      const nrm = l > 1e-9 ? dv.map((x2) => x2 / l) : [0, 0, 0].map((x2, n) => (n === k ? sgn : 0));
      g.p.push(...c.map((x2, n) => x2 + nrm[n] * r)); g.n.push(...nrm);
    }
    const W = U.length;
    for (let j = 0; j < V.length - 1; j++) for (let i = 0; i < W - 1; i++) { const a = b0 + j * W + i, c = a + W; if (sgn > 0) g.i.push(a, a + 1, c, a + 1, c + 1, c); else g.i.push(a, c, a + 1, a + 1, c, c + 1); }
  };
  for (let k = 0; k < 3; k++) { face(k, 1); face(k, -1); }
}
function gRevolve(g, d, prof, seg, rad) {   // a profile of [radius offset (0 = outer edge), y, ny, nr, tread weight] turned around y; rad(a) can change the radius (tread)
  const rx = d[0] / 2, rz = d[2] / 2, b0 = g.p.length / 3;
  for (let k = 0; k <= seg; k++) {
    const a = (k / seg) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a), m = rad ? rad(a) : 1;
    for (const [off, y, ny, nr, w = 0] of prof) { const mm = 1 + (m - 1) * w, ex = Math.max(0, rx * mm + off), ez = Math.max(0, rz * mm + off); g.p.push(ex * ca, y, ez * sa); g.n.push(nr * ca, ny, nr * sa); }
  }
  const P = prof.length;
  for (let k = 0; k < seg; k++) for (let j = 0; j < P - 1; j++) { const a = b0 + k * P + j, c = a + P; g.i.push(a, c, a + 1, a + 1, c, c + 1); }
}
function gRoundCyl(g, d, b, tread) {
  const rr = Math.max(0.0005, Math.min(d[0] / 2, d[2] / 2, d[1] / 2) * Math.min(1, b)), hy = d[1] / 2, prof = [], R = 7, minR = Math.min(d[0], d[2]) / 2;
  const inner = tread ? -minR * 0.36 : -minR;   // a tyre is a ring: the rim shows through its middle
  prof.push([inner, -hy, -1, 0]);
  for (let j = 0; j <= R; j++) { const t = -Math.PI / 2 + (j / R) * (Math.PI / 2); prof.push([-rr + rr * Math.cos(t), -hy + rr + rr * Math.sin(t), Math.sin(t), Math.cos(t), Math.cos(t) ** 4]); }
  for (let j = 0; j <= R; j++) { const t = (j / R) * (Math.PI / 2); prof.push([-rr + rr * Math.cos(t), hy - rr + rr * Math.sin(t), Math.sin(t), Math.cos(t), Math.cos(t) ** 4]); }
  prof.push([inner, hy, 1, 0]);
  if (tread) prof.push([inner, hy, 0, -1], [inner, -hy, 0, -1]);   // the inside wall
  let rad = null, seg = 48;
  if (tread) {   // tread blocks: the middle of the tyre steps in and out
    const n = tread, dep = 0.03;
    seg = Math.max(64, n * 4);
    rad = (a) => { const f = (a / (2 * Math.PI)) * n; return (f - Math.floor(f)) < 0.55 ? 1 : 1 - dep; };
  }
  gRevolve(g, d, prof, seg, rad);
}
function gHollow(g, d, h) {
  const hy = d[1] / 2, ri = Math.min(0.95, Math.max(0.05, h));
  const seg = 48, rx = d[0] / 2, rz = d[2] / 2;
  const wall = (frac, y0, y1, nr) => { const b0 = g.p.length / 3; for (let k = 0; k <= seg; k++) { const a = (k / seg) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); for (const y of [y0, y1]) { g.p.push(rx * frac * ca, y, rz * frac * sa); g.n.push(nr * ca, 0, nr * sa); } } for (let k = 0; k < seg; k++) { const a = b0 + k * 2, c = a + 2; if (nr > 0) g.i.push(a, c, a + 1, a + 1, c, c + 1); else g.i.push(a, a + 1, c, a + 1, c + 1, c); } };
  const cap = (y, ny) => { const b0 = g.p.length / 3; for (let k = 0; k <= seg; k++) { const a = (k / seg) * 2 * Math.PI, ca = Math.cos(a), sa = Math.sin(a); g.p.push(rx * ca, y, rz * sa, rx * ri * ca, y, rz * ri * sa); g.n.push(0, ny, 0, 0, ny, 0); } for (let k = 0; k < seg; k++) { const a = b0 + k * 2, c = a + 2; if (ny > 0) g.i.push(a, a + 1, c, a + 1, c + 1, c); else g.i.push(a, c, a + 1, a + 1, c, c + 1); } };
  wall(1, -hy, hy, 1); wall(ri, -hy, hy, -1); cap(hy, 1); cap(-hy, -1);
}
function gDome(g) {   // a half sphere, flat side down, in a 1 x 1 x 1 box
  m3dGrid(g, 40, 12, (u, v) => { const th = v * (Math.PI / 2), ph = u * 2 * Math.PI; return [[0.5 * Math.sin(th) * Math.cos(ph), Math.cos(th) - 0.5, 0.5 * Math.sin(th) * Math.sin(ph)], [2 * Math.sin(th) * Math.cos(ph), Math.cos(th), 2 * Math.sin(th) * Math.sin(ph)]]; });
  const b0 = g.p.length / 3; g.p.push(0, -0.5, 0); g.n.push(0, -1, 0);
  for (let k = 0; k <= 40; k++) { const a = (k / 40) * 2 * Math.PI; g.p.push(0.5 * Math.cos(a), -0.5, 0.5 * Math.sin(a)); g.n.push(0, -1, 0); }
  for (let k = 0; k < 40; k++) g.i.push(b0, b0 + 1 + k, b0 + 2 + k);
}
// one part -> triangles in the model's space
function m3dPartGeo(p) {
  const g = { p: [], n: [], i: [] };
  let sc = p.d;
  if (p.s === 'box') gBox(g);
  else if (p.s === 'sphere') gSphere(g);
  else if (p.s === 'cylinder') gLathe(g, 0.5, 0.5, 48, 0, false);
  else if (p.s === 'cone') gLathe(g, 0.5, 0, 48, 0, false);
  else if (p.s === 'dome') gDome(g);
  else if (p.s === 'roundbox') { gRoundBox(g, p.d, p.b ?? 0.25); sc = [1, 1, 1]; }
  else if (p.s === 'roundcyl') { gRoundCyl(g, p.d, p.b ?? 0.35, 0); sc = [1, 1, 1]; }
  else if (p.s === 'tyre') { gRoundCyl(g, p.d, 0.45, p.n ?? 28); sc = [1, 1, 1]; }
  else if (p.s === 'hollow') { gHollow(g, p.d, p.h ?? 0.75); sc = [1, 1, 1]; }
  else if (p.s === 'pyramid') gLathe(g, 0.5 * Math.SQRT2, 0, 4, Math.PI / 4, true);
  else if (p.s === 'wedge') gWedge(g);
  else if (p.s === 'torus') { gTorus(g, p.d); sc = [1, 1, 1]; }
  else { gCapsule(g, p.d); sc = [1, 1, 1]; }
  const R = m3dRot(p.r), P = new Array(g.p.length), N = new Array(g.n.length);
  for (let k = 0; k < g.p.length; k += 3) {
    const x = g.p[k] * sc[0], y = g.p[k + 1] * sc[1], z = g.p[k + 2] * sc[2];
    P[k] = R[0] * x + R[1] * y + R[2] * z + p.p[0]; P[k + 1] = R[3] * x + R[4] * y + R[5] * z + p.p[1]; P[k + 2] = R[6] * x + R[7] * y + R[8] * z + p.p[2];
    const a = g.n[k] / sc[0], b = g.n[k + 1] / sc[1], c = g.n[k + 2] / sc[2];
    const nx = R[0] * a + R[1] * b + R[2] * c, ny = R[3] * a + R[4] * b + R[5] * c, nz = R[6] * a + R[7] * b + R[8] * c, l = Math.hypot(nx, ny, nz) || 1;
    N[k] = nx / l; N[k + 1] = ny / l; N[k + 2] = nz / l;
  }
  return { p: P, n: N, i: g.i };
}

// ---------- the viewer: WebGL2, one shared drawing surface for every model in the chat ----------
const M4 = {
  persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2); return new Float32Array([t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (fa + n) / (n - fa), -1, 0, 0, (2 * fa * n) / (n - fa), 0]); },
  ortho(r, n, f) { return new Float32Array([1 / r, 0, 0, 0, 0, 1 / r, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); },
  look(e, c, u) {
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const nm = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const z = nm(sub(e, c)), x = nm(cr(u, z)), y = cr(z, x);
    return new Float32Array([x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, e), -dot(y, e), -dot(z, e), 1]);
  },
  mul(a, b) { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; },
};
const M3D_SH = 2048, M3D_LIGHT = (() => { const l = [0.5, 1, 0.62], n = Math.hypot(...l); return l.map((x) => x / n); })();
const M3D_VS = `#version 300 es
layout(location=0) in vec3 aP; layout(location=1) in vec3 aN; layout(location=2) in vec3 aC; layout(location=3) in vec3 aM;
uniform mat4 uVP, uLVP;
out vec3 vP; out vec3 vN; out vec3 vC; out vec3 vM; out vec4 vL;
void main(){ vP=aP; vN=aN; vC=aC; vM=aM; vL=uLVP*vec4(aP,1.); gl_Position=uVP*vec4(aP,1.); }`;
const M3D_FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP; in vec3 vN; in vec3 vC; in vec3 vM; in vec4 vL;
uniform vec3 uEye, uLd; uniform sampler2DShadow uSh;
out vec4 o;
float lit(){ vec3 c=vL.xyz/vL.w*.5+.5; if(c.x<0.||c.x>1.||c.y<0.||c.y>1.||c.z>1.) return 1.;
  vec2 t=1./vec2(textureSize(uSh,0)); float s=0.; for(int x=-1;x<=1;x++) for(int y=-1;y<=1;y++) s+=texture(uSh,vec3(c.xy+vec2(x,y)*t*1.5,c.z-.0015)); return s/9.; }
void main(){
  vec3 n=normalize(vN), v=normalize(uEye-vP); if(dot(n,v)<0.) n=-n;
  vec3 base=pow(vC,vec3(2.2)); float met=vM.x, ro=clamp(vM.y,.06,1.), glow=vM.z;
  vec3 dif=base*(1.-met), f0=mix(vec3(.04),base,met);
  vec3 l=normalize(uLd), h=normalize(l+v);
  float nl=max(dot(n,l),0.), nh=max(dot(n,h),0.), nv=max(dot(n,v),.001);
  float a2=pow(ro,4.), dd=nh*nh*(a2-1.)+1., D=a2/(3.14159*dd*dd);
  float k=(ro+1.)*(ro+1.)/8., G=nl/(nl*(1.-k)+k)*nv/(nv*(1.-k)+k);
  vec3 F=f0+(1.-f0)*pow(1.-max(dot(h,v),0.),5.);
  vec3 col=(dif*(1.-F)/3.14159+D*G*F/max(4.*nl*nv,.001))*nl*lit()*vec3(1.,.95,.88)*3.4;
  vec3 l2=normalize(vec3(-uLd.x,.45,-uLd.z)); col+=dif/3.14159*max(dot(n,l2),0.)*vec3(.6,.7,1.)*.9;
  col+=dif*mix(vec3(.1,.09,.08),vec3(.34,.38,.47),n.y*.5+.5)*.9;
  vec3 r=reflect(-v,n), env=mix(vec3(.07,.07,.08),vec3(.55,.6,.7),smoothstep(-.3,.7,r.y))+vec3(1.)*smoothstep(.8,1.,r.y)*(1.-ro);
  vec3 Fe=f0+(max(vec3(1.-ro),f0)-f0)*pow(1.-nv,5.);
  col+=env*Fe*(1.-ro*.75);
  col+=pow(1.-nv,3.)*vec3(.3,.4,.6)*.3;
  col+=base*glow*2.4;
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  o=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),1.);
}`;
const M3D_GVS = `#version 300 es
layout(location=0) in vec2 aQ; uniform mat4 uVP, uLVP; uniform vec4 uG;
out vec3 vP; out vec4 vL;
void main(){ vP=vec3(uG.x+aQ.x*uG.w,uG.y,uG.z+aQ.y*uG.w); vL=uLVP*vec4(vP,1.); gl_Position=uVP*vec4(vP,1.); }`;
const M3D_GFS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vP; in vec4 vL; uniform sampler2DShadow uSh; uniform vec3 uC;
out vec4 o;
void main(){
  float d=length(vP.xz-uC.xy)/uC.z;
  vec3 c=vL.xyz/vL.w*.5+.5; float s=1.;
  if(c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.){ vec2 t=1./vec2(textureSize(uSh,0)); s=0.; for(int x=-2;x<=2;x++) for(int y=-2;y<=2;y++) s+=texture(uSh,vec3(c.xy+vec2(x,y)*t*2.,c.z-.002)); s/=25.; }
  float fade=1.-smoothstep(.6,1.9,d);
  float a=((1.-s)*.62+(1.-smoothstep(0.,.9,d))*.2)*fade;
  vec2 q=vP.xz/(uC.z*.25), gg=abs(fract(q-.5)-.5)/fwidth(q);
  float ln=(1.-min(min(gg.x,gg.y),1.))*.07*(1.-smoothstep(.2,2.4,d));
  o=vec4(vec3(ln),a+ln);
}`;
const M3D_DVS = `#version 300 es
layout(location=0) in vec3 aP; uniform mat4 uLVP; void main(){ gl_Position=uLVP*vec4(aP,1.); }`;
const M3D_DFS = `#version 300 es
precision mediump float; void main(){}`;

function m3dGL() {
  if (M3D.gl || M3D.failed) return M3D.gl;
  try {
    const cv = document.createElement('canvas');
    cv.width = 640; cv.height = 400;
    const gl = cv.getContext('webgl2', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
    if (!gl) throw new Error('no WebGL2');
    const prog = (vs, fs) => {
      const p = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
        const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
        gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
      for (let k = 0; k < n; k++) { const nm = gl.getActiveUniform(p, k).name; u[nm] = gl.getUniformLocation(p, nm); }
      return { p, u };
    };
    const G = { main: prog(M3D_VS, M3D_FS), ground: prog(M3D_GVS, M3D_GFS), depth: prog(M3D_DVS, M3D_DFS) };
    G.shTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, G.shTex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, M3D_SH, M3D_SH);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    G.shFb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, G.shFb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, G.shTex, 0);
    gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    G.quad = gl.createVertexArray(); gl.bindVertexArray(G.quad);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, 1, 1, -1, -1, 1, 1, -1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(null);
    cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); M3D.gl = null; M3D.gpu.clear(); });
    M3D.G = G; M3D.gl = gl;
  } catch (e) { dbg('[killer] 3D', e); M3D.failed = true; }
  return M3D.gl;
}
// a model's triangles on the graphics card (the last 10 models are kept)
function m3dGpu(md) {
  const gl = M3D.gl, hit = M3D.gpu.get(md.id);
  if (hit) { M3D.gpu.delete(md.id); M3D.gpu.set(md.id, hit); return hit; }
  const V = [], I = [];
  let base = 0;
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of md.parts) {
    const g = m3dPartGeo(p), c = m3dRgb(p.c);
    for (let k = 0; k < g.p.length; k += 3) {
      V.push(g.p[k], g.p[k + 1], g.p[k + 2], g.n[k], g.n[k + 1], g.n[k + 2], c[0], c[1], c[2], p.m, p.g, p.e);
      for (let n = 0; n < 3; n++) { b[n] = Math.min(b[n], g.p[k + n]); b[n + 3] = Math.max(b[n + 3], g.p[k + n]); }
    }
    for (const x of g.i) I.push(x + base);
    base += g.p.length / 3;
  }
  const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW);
  for (let k = 0; k < 4; k++) { gl.enableVertexAttribArray(k); gl.vertexAttribPointer(k, 3, gl.FLOAT, false, 48, k * 12); }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(I), gl.STATIC_DRAW);
  gl.bindVertexArray(null);
  const c = [(b[0] + b[3]) / 2, (b[1] + b[4]) / 2, (b[2] + b[5]) / 2], R = Math.max(0.05, Math.hypot(b[3] - b[0], b[4] - b[1], b[5] - b[2]) / 2);
  const out = { vao, vb, ib, n: I.length, c, R, floor: b[1] };
  M3D.gpu.set(md.id, out);
  while (M3D.gpu.size > 10) { const [k, o] = M3D.gpu.entries().next().value; gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.vb); gl.deleteBuffer(o.ib); M3D.gpu.delete(k); }
  return out;
}
const m3dCalm = () => document.body.classList.contains('nomotion') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const m3dHome = () => ({ yaw: 0.62, pitch: 0.34, zoom: 1 });
function m3dState(md) {
  let st = M3D.state.get(md.id);
  if (!st) { st = Object.assign(m3dHome(), { spin: !m3dCalm() }); M3D.state.set(md.id, st); }
  return st;
}
// draw one model into the shared surface (bottom-left w x h) and return that surface
function m3dRender(md, st, w, h) {
  const gl = m3dGL();
  if (!gl) return null;
  const G = M3D.G, o = m3dGpu(md), cv = gl.canvas;
  if (cv.width < w || cv.height < h) { cv.width = Math.max(cv.width, w); cv.height = Math.max(cv.height, h); }
  const fov = 0.66, dist = (o.R / Math.sin(fov / 2)) * 1.08 * st.zoom;
  const eye = [o.c[0] + dist * Math.cos(st.pitch) * Math.sin(st.yaw), o.c[1] + dist * Math.sin(st.pitch), o.c[2] + dist * Math.cos(st.pitch) * Math.cos(st.yaw)];
  const VP = M4.mul(M4.persp(fov, w / h, Math.max(o.R * 0.02, dist - o.R * 4), dist + o.R * 6), M4.look(eye, o.c, [0, 1, 0]));
  const LVP = M4.mul(M4.ortho(o.R * 1.35, 0.01, o.R * 5), M4.look(o.c.map((x, n) => x + M3D_LIGHT[n] * o.R * 2.2), o.c, [0, 1, 0]));
  gl.enable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE); gl.disable(gl.BLEND);
  // 1. shadows: the model seen from the light
  gl.bindFramebuffer(gl.FRAMEBUFFER, G.shFb);
  gl.viewport(0, 0, M3D_SH, M3D_SH); gl.clear(gl.DEPTH_BUFFER_BIT);
  gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(2, 4);
  gl.useProgram(G.depth.p); gl.uniformMatrix4fv(G.depth.u.uLVP, false, LVP);
  gl.bindVertexArray(o.vao); gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0);
  gl.disable(gl.POLYGON_OFFSET_FILL);
  // 2. the model
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, G.shTex);
  gl.useProgram(G.main.p);
  gl.uniformMatrix4fv(G.main.u.uVP, false, VP); gl.uniformMatrix4fv(G.main.u.uLVP, false, LVP);
  gl.uniform3fv(G.main.u.uEye, eye); gl.uniform3fv(G.main.u.uLd, M3D_LIGHT); gl.uniform1i(G.main.u.uSh, 0);
  gl.drawElements(gl.TRIANGLES, o.n, gl.UNSIGNED_INT, 0);
  // 3. the floor: only its shadow, a soft glow under the model and a faint grid
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
  gl.useProgram(G.ground.p);
  gl.uniformMatrix4fv(G.ground.u.uVP, false, VP); gl.uniformMatrix4fv(G.ground.u.uLVP, false, LVP);
  gl.uniform4f(G.ground.u.uG, o.c[0], o.floor - o.R * 0.002, o.c[2], o.R * 3);
  gl.uniform3f(G.ground.u.uC, o.c[0], o.c[2], o.R); gl.uniform1i(G.ground.u.uSh, 0);
  gl.bindVertexArray(G.quad); gl.drawArrays(gl.TRIANGLES, 0, 6);
  gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
  return cv;
}
function m3dPaint(v) {
  const w = v.cv.width, h = v.cv.height;
  if (!w || !h) return;
  const src = m3dRender(v.model, v.st, w, h);
  if (!src) return;
  v.g.clearRect(0, 0, w, h);
  v.g.drawImage(src, 0, src.height - h, w, h, 0, 0, w, h);
}
function m3dLoop(t) {
  M3D.raf = 0;
  const dt = Math.min(0.05, (t - (M3D.last || t)) / 1000);
  M3D.last = t;
  let more = false;
  const dpr = Math.min(2, devicePixelRatio || 1);
  for (const v of [...M3D.views]) {
    if (!v.cv.isConnected) { M3D.views.delete(v); if (M3D.io) M3D.io.unobserve(v.cv); continue; }
    if (!v.vis || document.hidden) continue;
    const spin = v.st.spin && !v.drag && t - (v.touched || 0) > 1600;
    if (spin) { v.st.yaw += dt * 0.42; v.dirty = true; }
    const w = Math.min(2400, Math.round(v.cv.clientWidth * dpr)), h = Math.min(1600, Math.round(v.cv.clientHeight * dpr));
    if (w !== v.cv.width || h !== v.cv.height) { v.cv.width = w; v.cv.height = h; v.dirty = true; }
    if (v.dirty) { v.dirty = false; m3dPaint(v); }
    if (spin || v.drag || (v.st.spin && !v.drag)) more = true;
  }
  if (more) m3dKick();
  else M3D.last = 0;
}
const m3dKick = () => { if (!M3D.raf) M3D.raf = requestAnimationFrame(m3dLoop); };
function m3dIO() {
  if (!M3D.io) M3D.io = new IntersectionObserver((es) => es.forEach((e) => { const v = e.target._m3d; if (v) { v.vis = e.isIntersecting; if (v.vis) { v.dirty = true; m3dKick(); } } }), { rootMargin: '120px' });
  return M3D.io;
}
const m3dPinch = (P) => { const [a, b] = [...P.values()]; return Math.hypot(a[0] - b[0], a[1] - b[1]) || 1; };
const m3dZoom = (z) => Math.min(3, Math.max(0.35, z));
function m3dInput(v) {
  const cv = v.cv, P = v.ptr;
  const used = () => { v.el.classList.add('used'); v.touched = performance.now(); v.dirty = true; m3dKick(); };
  cv.addEventListener('pointerdown', (e) => { try { cv.setPointerCapture(e.pointerId); } catch (x) { /* a pointer the browser no longer has */ } P.set(e.pointerId, [e.clientX, e.clientY]); v.drag = true; v.pd = P.size === 2 ? m3dPinch(P) : 0; used(); });
  cv.addEventListener('pointermove', (e) => {
    if (!P.has(e.pointerId)) return;
    const [x0, y0] = P.get(e.pointerId);
    P.set(e.pointerId, [e.clientX, e.clientY]);
    if (P.size === 1) { v.st.yaw -= (e.clientX - x0) * 0.01; v.st.pitch = Math.min(1.45, Math.max(0.03, v.st.pitch + (e.clientY - y0) * 0.008)); }
    else if (P.size === 2) { const d = m3dPinch(P); if (v.pd) v.st.zoom = m3dZoom((v.st.zoom * v.pd) / d); v.pd = d; }
    used();
  });
  const up = (e) => { P.delete(e.pointerId); if (!P.size) v.drag = false; v.pd = P.size === 2 ? m3dPinch(P) : 0; used(); };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); v.st.zoom = m3dZoom(v.st.zoom * Math.exp(e.deltaY * 0.0012)); used(); }, { passive: false });
  cv.addEventListener('dblclick', () => { Object.assign(v.st, m3dHome()); used(); });
}
// every 3D card in the chat gets its viewer (the chat is redrawn often: the view is kept per model)
function m3dBind() {
  M3D.bindT = 0;
  document.querySelectorAll('.m3dv:not([data-bound])').forEach((el) => {
    el.dataset.bound = '1';
    const m = messages[+el.dataset.m3dv];
    if (!m || !m.m3d) return;
    if (!m3dGL()) { el.querySelector('.m3dnogl').hidden = false; return; }
    const cv = el.querySelector('canvas'), st = m3dState(m.m3d);
    const v = { el, cv, g: cv.getContext('2d'), model: m.m3d, st, vis: true, dirty: true, drag: false, ptr: new Map() };
    cv._m3d = v;
    M3D.views.add(v); m3dIO().observe(cv); m3dInput(v);
    const dpr = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.min(2400, Math.round(cv.clientWidth * dpr)); cv.height = Math.min(1600, Math.round(cv.clientHeight * dpr));
    m3dPaint(v); v.dirty = false;   // right away, so a redrawn chat does not blink
    m3dKick();
  });
}
new MutationObserver(() => { if (!M3D.bindT) M3D.bindT = setTimeout(m3dBind, 0); }).observe(document.body, { childList: true, subtree: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { M3D.views.forEach((v) => (v.dirty = true)); m3dKick(); } });
document.addEventListener('fullscreenchange', () => { M3D.views.forEach((v) => (v.dirty = true)); m3dKick(); });

// ---------- files ----------
const m3dLin = (x) => Math.pow(x, 2.2);
function m3dGlb(md) {
  const groups = new Map();
  for (const p of md.parts) {
    const key = [p.c, p.m, p.g, p.e].join('|');
    if (!groups.has(key)) groups.set(key, { p, pos: [], nrm: [], idx: [] });
    const G = groups.get(key), g = m3dPartGeo(p), b = G.pos.length / 3;
    for (const x of g.p) G.pos.push(x);
    for (const x of g.n) G.nrm.push(x);
    for (const x of g.i) G.idx.push(x + b);
  }
  const views = [], accs = [], prims = [], mats = [], chunks = [];
  let off = 0;
  const addView = (arr, target) => {
    const u = new Uint8Array(arr.buffer);
    views.push({ buffer: 0, byteOffset: off, byteLength: u.length, target });
    chunks.push(u); off += u.length;
    const pad = (4 - (off % 4)) % 4;
    if (pad) { chunks.push(new Uint8Array(pad)); off += pad; }
    return views.length - 1;
  };
  for (const G of groups.values()) {
    const P = new Float32Array(G.pos), N = new Float32Array(G.nrm), I = new Uint32Array(G.idx), mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (let k = 0; k < P.length; k++) { mn[k % 3] = Math.min(mn[k % 3], P[k]); mx[k % 3] = Math.max(mx[k % 3], P[k]); }
    const pa = accs.push({ bufferView: addView(P, 34962), componentType: 5126, count: P.length / 3, type: 'VEC3', min: mn, max: mx }) - 1;
    const na = accs.push({ bufferView: addView(N, 34962), componentType: 5126, count: N.length / 3, type: 'VEC3' }) - 1;
    const ia = accs.push({ bufferView: addView(I, 34963), componentType: 5125, count: I.length, type: 'SCALAR' }) - 1;
    const c = m3dRgb(G.p.c).map(m3dLin);
    mats.push(Object.assign({ name: 'colour' + (mats.length + 1), doubleSided: true, pbrMetallicRoughness: { baseColorFactor: [c[0], c[1], c[2], 1], metallicFactor: G.p.m, roughnessFactor: G.p.g } }, G.p.e > 0 ? { emissiveFactor: c.map((x) => x * G.p.e) } : {}));
    prims.push({ attributes: { POSITION: pa, NORMAL: na }, indices: ia, material: mats.length - 1 });
  }
  const name = md.name || 'Model';
  const json = { asset: { version: '2.0', generator: 'Killer' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0, name }], meshes: [{ name, primitives: prims }], materials: mats, accessors: accs, bufferViews: views, buffers: [{ byteLength: off }] };
  let js = new TextEncoder().encode(JSON.stringify(json));
  const jpad = (4 - (js.length % 4)) % 4;
  if (jpad) { const t = new Uint8Array(js.length + jpad).fill(0x20); t.set(js); js = t; }
  const total = 12 + 8 + js.length + 8 + off, out = new Uint8Array(total), dv = new DataView(out.buffer);
  dv.setUint32(0, 0x46546c67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, js.length, true); dv.setUint32(16, 0x4e4f534a, true); out.set(js, 20);
  let o = 20 + js.length;
  dv.setUint32(o, off, true); dv.setUint32(o + 4, 0x004e4942, true); o += 8;
  for (const c of chunks) { out.set(c, o); o += c.length; }
  return new Blob([out], { type: 'model/gltf-binary' });
}
function m3dObj(md) {
  const L = [`# ${md.name || 'Model'}: made with Killer (${md.parts.length} parts, vertex colours)`, `o ${slug(md.name)}`], f = (x) => +x.toFixed(4);
  let base = 1;
  md.parts.forEach((p, k) => {
    const g = m3dPartGeo(p), c = m3dRgb(p.c).map((x) => +x.toFixed(3));
    L.push(`g part${k + 1}_${p.s}`);
    for (let n = 0; n < g.p.length; n += 3) L.push(`v ${f(g.p[n])} ${f(g.p[n + 1])} ${f(g.p[n + 2])} ${c.join(' ')}`);
    for (let n = 0; n < g.n.length; n += 3) L.push(`vn ${f(g.n[n])} ${f(g.n[n + 1])} ${f(g.n[n + 2])}`);
    for (let n = 0; n < g.i.length; n += 3) { const [a, b, d] = [g.i[n] + base, g.i[n + 1] + base, g.i[n + 2] + base]; L.push(`f ${a}//${a} ${b}//${b} ${d}//${d}`); }
    base += g.p.length / 3;
  });
  return new Blob([L.join('\n') + '\n'], { type: 'text/plain' });
}
function m3dPng(md, st) {
  const w = 1600, h = 1000, src = m3dRender(md, st, w, h);
  if (!src) return Promise.resolve(null);
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d'), bgr = g.createRadialGradient(w / 2, h * 0.18, 0, w / 2, h * 0.18, w * 0.75);
  bgr.addColorStop(0, '#4a5470'); bgr.addColorStop(0.55, '#242a3a'); bgr.addColorStop(1, '#12151e');
  g.fillStyle = bgr; g.fillRect(0, 0, w, h);
  g.drawImage(src, 0, src.height - h, w, h, 0, 0, w, h);
  return new Promise((res) => c.toBlob(res, 'image/png'));
}

// ---------- Studio: the same model built from parts, in front of the Studio camera ----------
function m3dLuau(md) {
  const b = m3dBounds(md.parts), big = Math.max(b[3] - b[0], b[4] - b[1], b[5] - b[2]) || 1;
  const S = Math.min(40, Math.max(1, 16 / big)), f = (x) => +(+x).toFixed(3), L = [];
  const mul = (A, B) => [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => A[r * 3] * B[c] + A[r * 3 + 1] * B[3 + c] + A[r * 3 + 2] * B[6 + c]));
  const apply = (A, v) => [0, 1, 2].map((r) => A[r * 3] * v[0] + A[r * 3 + 1] * v[1] + A[r * 3 + 2] * v[2]);
  const RZ = [0, -1, 0, 1, 0, 0, 0, 0, 1], RY180 = [-1, 0, 0, 0, 1, 0, 0, 0, -1];
  const RY = (a) => [Math.cos(a), 0, Math.sin(a), 0, 1, 0, -Math.sin(a), 0, Math.cos(a)];
  const add = (p, cls, shape, size, pos, R, mesh) => {
    const c = m3dRgb(p.c).map((x) => Math.round(x * 255)), mat = p.e > 0.35 ? 3 : p.m > 0.5 ? 2 : 1, refl = p.m > 0.5 && p.g < 0.4 ? 0.2 : p.g < 0.25 ? 0.08 : 0;
    L.push(`P("${cls}",${shape ? 'Enum.PartType.' + shape : 'nil'},Vector3.new(${size.map((x) => f(Math.max(0.05, x * S))).join(',')}),CFrame.new(${pos.map((x) => f(x * S)).concat(R.map(f)).join(',')}),${c.join(',')},${mat},${refl},${mesh ? `"${mesh}"` : 'nil'})`);
  };
  for (const p of md.parts) {
    const R = m3dRot(p.r), d = p.d, at = (v) => apply(R, v).map((x, n) => x + p.p[n]);
    if (p.s === 'box' || p.s === 'roundbox') add(p, 'Part', 'Block', d, p.p, R);
    else if (p.s === 'roundcyl' || p.s === 'tyre') add(p, 'Part', 'Cylinder', [d[1], d[0], d[2]], p.p, mul(R, RZ));
    else if (p.s === 'dome') {   // 5 slices that get smaller towards the top
      for (let k = 0; k < 5; k++) { const t = (k + 0.5) / 5, s2 = Math.sqrt(1 - t * t), y = -d[1] / 2 + (d[1] / 5) * (k + 0.5); add(p, 'Part', 'Cylinder', [d[1] / 5, d[0] * s2, d[2] * s2], at([0, y, 0]), mul(R, RZ)); }
    } else if (p.s === 'hollow') {   // a ring of 16 blocks
      const hh = p.h ?? 0.75, rx = d[0] / 2, rz = d[2] / 2;
      for (let k = 0; k < 16; k++) {
        const u = ((k + 0.5) / 16) * 2 * Math.PI, mr = (1 + hh) / 2, t = [-rx * Math.sin(u), 0, rz * Math.cos(u)], tl = Math.hypot(t[0], t[2]) || 1;
        add(p, 'Part', 'Block', [(tl * mr * 2 * Math.PI) / 16 * 1.1, d[1], Math.max(0.02, ((rx + rz) / 2) * (1 - hh))], at([rx * mr * Math.cos(u), 0, rz * mr * Math.sin(u)]), mul(R, RY(Math.atan2(-t[2] / tl, t[0] / tl))));
      }
    }
    else if (p.s === 'wedge') add(p, 'WedgePart', null, d, p.p, mul(R, RY180));
    else if (p.s === 'sphere') { const u = Math.max(...d) - Math.min(...d) < Math.max(...d) * 0.05; add(p, 'Part', u ? 'Ball' : 'Block', u ? [d[0], d[0], d[0]] : d, p.p, R, u ? null : 'Sphere'); }
    else if (p.s === 'cylinder') add(p, 'Part', 'Cylinder', [d[1], d[0], d[2]], p.p, mul(R, RZ));
    else if (p.s === 'cone' || p.s === 'pyramid') {   // no cone part in Studio: 5 slices that get smaller
      for (let k = 0; k < 5; k++) {
        const s = 1 - (k + 0.5) / 5, y = -d[1] / 2 + (d[1] / 5) * (k + 0.5);
        if (p.s === 'cone') add(p, 'Part', 'Cylinder', [d[1] / 5, d[0] * s, d[2] * s], at([0, y, 0]), mul(R, RZ));
        else add(p, 'Part', 'Block', [d[0] * s, d[1] / 5, d[2] * s], at([0, y, 0]), R);
      }
    } else if (p.s === 'capsule') {
      const r = (d[0] + d[2]) / 4, len = Math.max(0.01, d[1] - 2 * r);
      add(p, 'Part', 'Cylinder', [len, 2 * r, 2 * r], p.p, mul(R, RZ));
      for (const sgn of [1, -1]) add(p, 'Part', 'Ball', [2 * r, 2 * r, 2 * r], at([0, (sgn * len) / 2, 0]), R);
    } else {   // torus: a ring of 16 short cylinders
      const [a, rx, rz] = m3dTorusDims(d);
      for (let k = 0; k < 16; k++) {
        const u = ((k + 0.5) / 16) * 2 * Math.PI, t = [-rx * Math.sin(u), 0, rz * Math.cos(u)], tl = Math.hypot(t[0], t[2]) || 1;
        add(p, 'Part', 'Cylinder', [(tl * 2 * Math.PI) / 16 * 1.08, 2 * a, 2 * a], at([rx * Math.cos(u), 0, rz * Math.sin(u)]), mul(R, RY(Math.atan2(-t[2] / tl, t[0] / tl))));
      }
    }
  }
  const away = f(big * S * 1.2 + 12), name = JSON.stringify(md.name || 'Killer model');
  return `-- ${md.name || 'Killer model'}: built by Killer from ${md.parts.length} shapes
local CH = game:GetService("ChangeHistoryService")
local rec = nil
pcall(function() rec = CH:TryBeginRecording("Killer 3D model") end)
local cam = workspace.CurrentCamera
local look = Vector3.new(cam.CFrame.LookVector.X, 0, cam.CFrame.LookVector.Z)
if look.Magnitude < 0.01 then look = Vector3.new(0, 0, -1) end
look = look.Unit
local spot = cam.CFrame.Position + look * ${away}
local hit = workspace:Raycast(spot + Vector3.new(0, 500, 0), Vector3.new(0, -2000, 0))
local base = CFrame.new(spot.X, hit and hit.Position.Y or 0, spot.Z) * CFrame.Angles(0, math.atan2(-look.X, -look.Z), 0)
local model = Instance.new("Model")
model.Name = ${name}
local MATS = { Enum.Material.SmoothPlastic, Enum.Material.Metal, Enum.Material.Neon }
local function P(cls, shape, size, cf, r, g, b, mat, refl, mesh)
	local p = Instance.new(cls)
	if shape then p.Shape = shape end
	p.Size = size
	p.CFrame = base * cf
	p.Color = Color3.fromRGB(r, g, b)
	p.Material = MATS[mat]
	p.Reflectance = refl
	p.Anchored = true
	p.TopSurface = Enum.SurfaceType.Smooth
	p.BottomSurface = Enum.SurfaceType.Smooth
	if mesh then local m = Instance.new("SpecialMesh") m.MeshType = Enum.MeshType[mesh] m.Parent = p end
	p.Parent = model
end
${L.join('\n')}
model.Parent = workspace
game:GetService("Selection"):Set({ model })
if rec then CH:FinishRecording(rec, Enum.FinishRecordingOperation.Commit) else CH:SetWaypoint("Killer 3D model") end
return "Built " .. model.Name .. ": " .. #model:GetChildren() .. " parts"
`;
}
async function m3dToStudio(m) {
  const r = await bg({ type: 'status' }), why = studioNotReady(r);
  if (why) return flash(why);
  const res = await bg({ type: 'call', cmd: { tool: 'run', code: m3dLuau(m.m3d) } });
  const ok = res.ok && res.data && res.data.ok;
  flash(ok ? tx('m3dStudioOk', { name: m.m3d.name }) : '⚠ ' + hideCorp(String((res.data && res.data.text) || res.error || '?')).slice(0, 200));
}

// ---------- in the chat ----------
const M3D_RE = [
  /\b(?:3\s?-?d|three[- ]d(?:imensional)?)\s+(?:model|object|version|mesh|figure|sculpture|statue|toy|asset|prop)\b/i,
  /^(?:please\s+|pls\s+|can you\s+|could you\s+|now\s+)?(?:make|create|build|design|generate|model|sculpt|give me|show me|render)\b[^?]{0,60}\b(?:3\s?-?d|three[- ]d)\b/i,
  /^3\s?-?d\s+\p{L}/iu,
  /(?:做|画|建|生成|创建|设计|弄|搭|来)[^？?]{0,16}(?:3d|三维|立体)/i,
  /(?:3d|三维|立体)\s*模型/i,
  /\b(?:buat(?:kan)?|bina|cipta|reka|hasilkan)\b[^?]{0,40}\b3d\b/i,
  /\bmodel\s+3d\b/i,
];
const M3D_NOT = /\b(?:game|website|web ?site|app|shader|code|script|html|css|engine|printer|printing|tutorial|movie|film|glasses|chart|graph|plot|formula|vector|matrix|picture|image|photo|drawing|painting|video|animation)\b|游戏|网站|代码|脚本|打印|教程|图片|照片|视频|动画|permainan|laman web|kod|skrip|gambar/i;
function m3dAsk(q) {
  const s = String(q || '').trim();
  if (m3dForce) { const f = m3dForce; m3dForce = null; return { what: f }; }
  if (!s || /```/.test(s)) return null;
  const last = [...messages].reverse().find((m) => m.role === 'killer' && m.final);
  if (last && last.m3d && s.length <= 160 && EDIT_RE.test(s) && !/picture|image|video|图片|视频|gambar/i.test(s)) return { what: `${last.m3d.what}. Change: ${s}`, base: m3dBase(last.m3d) };
  if (saved.create === 'm3d') return { what: s };
  if (codeMode() || s.length > 300 || M3D_NOT.test(s) || QUESTION_RE.test(s)) return null;
  return M3D_RE.some((re) => re.test(s)) ? { what: s } : null;
}
// 2.49: plan -> several drafts from different models -> automatic check -> the best draft is improved by the strongest model
async function m3dMake(what, base, myRun, msg) {
  const lv = level().id, strong = ['supra', 'astra', 'nomistake', 'code', 'd3', 'max', 'm', 't'].includes(lv), pro = ['pro', 'all', 'art', 'r'].includes(lv), n = strong ? 3 : pro ? 2 : 1;
  const rank = (a) => { const r = JUDGE_ORDER.indexOf(a.id); return r < 0 ? 99 : r; };
  const quick = drawTeam(n + 3), best = drawTeam(99).sort((a, b) => rank(a) - rank(b));
  const until = Date.now() + 210000;   // 3.0: a model is ready in about 3.5 min at most, even when the free servers are slow; the best draft is used if the fix runs out of time
  const step = (id, ph) => { if (msg) { if (typeof stepTo === 'function') stepTo(msg, id); if (ph) msg.phase = msg.status = ph; if (typeof liveStatus === 'function') liveStatus(msg); } };
  let plan = '';
  if ((strong || pro) && !base) {
    step('m3dplan', tx('m3dPlanning'));
    const pm = best[1] || best[0] || quick[0];
    try { const t = await Promise.race([askAI(pm, m3dPlanPrompt(what), { retry: false, label: 'planning 3D…', effort: 'low' }), tooSlow(35000)]); if (t && !isJunk(t) && String(t).length > 40) plan = cap(String(t), 2500); } catch (e) { dbg('[killer] 3D plan', e); }
    if (myRun !== runId) return null;
  }
  step('m3dbuild', tx('m3dMaking'));
  const builders = quick.filter(   // 3.0: quick models build (the strongest free model is too slow at long 3D answers and timed out)
  (a, k, arr) => a && arr.indexOf(a) === k);
  const spares = builders.slice(n);
  const one = async (first) => {
    for (let t = 0, m = first; m && t < 2; t++, m = spares.shift()) {
      if (myRun !== runId) return null;
      try {
        const text = await Promise.race([askAI(m, m3dPrompt(what, base, { plan }), { retry: true, label: 'building 3D…', effort: 'low' }), tooSlow(90000)]);
        const md = m3dParse(text);
        if (md) return md;
      } catch (e) { dbg('[killer] 3D', e); }
    }
    return null;
  };
  const got = await firstThenGrace(builders.slice(0, n).map(one), strong ? 20000 : 15000);
  if (!got.length || myRun !== runId) return null;
  step('m3dcheck', tx('m3dChecking'));
  const qs = new Map(got.map((g) => [g, m3dQuality(g)]));   // worked out once per draft
  got.sort((a, b) => qs.get(b) - qs.get(a));
  let md = got[0];
  const iss = m3dIssues(md);
  if (strong || (pro && iss.list.length)) {   // the art director improves the best draft
    step('m3dfix', tx('m3dFixing'));
    const fixer = best.find((a) => a) || quick[0];
    const fixList = iss.list.length ? iss.list : ['No automatic problems found: focus on proportions, missing details and realism.'];
    for (const m of [fixer, best[1]].filter((a, k, arr) => a && arr.indexOf(a) === k).slice(0, 2)) {
      if (myRun !== runId) return null;
      const left = until - Date.now();
      if (left < 20000) break;
      try {
        const text = await Promise.race([askAI(m, m3dPrompt(what, m3dBase(md), { plan, fix: fixList }), { retry: false, label: 'improving 3D…', effort: 'low' }), tooSlow(Math.min(90000, left))]);
        const nd = m3dParse(text);
        if (nd && nd.parts.length >= md.parts.length * 0.8 && m3dQuality(nd) >= m3dQuality(md) - 5) { nd.name = nd.name || md.name; md = nd; md.fixed = true; break; }
        if (nd) break;   // a weaker version: keep the draft
      } catch (e) { dbg('[killer] 3D fix', e); }
    }
  }
  md.checks = m3dIssues(md).list.length;
  md.drafts = got.length; md.planned = !!plan;
  md.id = 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  md.what = cap(what, 600);
  md.name = md.name || cap(what, 40);
  return md;
}
async function m3dTurn(q, opts, d, myRun) {
  dropHead();
  fileTurn = true;   // a model is a long reply
  messages.push({ role: 'user', text: opts.show != null ? opts.show : q });
  const reqStart = useTotal(), t0 = Date.now();
  const msg = { role: 'killer', status: '', phase: '', final: '', q, show: opts.show, level: level().id, effort: curEffort(), t0 };
  const lv3 = level().id;
  msg.steps = [...(['pro', 'supra', 'astra', 'nomistake', 'all', 'code', 'd3', 'max', 'art', 'r', 'm', 't'].includes(lv3) && !d.base ? ['m3dplan'] : []), 'm3dbuild', 'm3dcheck', ...(lv3 !== 'flash' && lv3 !== 'sonic' && lv3 !== 'v' ? ['m3dfix'] : []), 'answer'];   // 2.49: the step track
  messages.push(msg); liveMsg = msg;
  msg.phase = msg.status = tx('m3dMaking');
  renderChat();
  const md = await m3dMake(d.what, d.base, myRun, msg);
  if (myRun !== runId || !md) { msg.status = myRun !== runId ? tx('stopped') : tx('m3dFail'); if (liveMsg === msg) liveMsg = null; return renderChat(true); }
  msg.m3d = md;
  msg.final = tx('m3dDone', { name: md.name, n: md.parts.length });
  msg._doneAt = Date.now(); msg.by = killerName();
  msg.secs = ((Date.now() - t0) / 1000).toFixed(1); msg.reqs = useTotal() - reqStart; if (typeof stepsDone === 'function') stepsDone(msg);
  liveMsg = null;
  saved.transcript = [...(saved.transcript || []), { q, a: `[3D model made: ${md.name}, ${md.parts.length} parts]` }].slice(-6);
  save();
  renderChat();
}
function m3dHtml(m, i) {
  const d3 = m.m3d, st = M3D.state.get(d3.id), spin = st ? st.spin : !m3dCalm(), b = (act, label, title, cls) => `<button type="button" data-m3a="${act}:${i}"${title ? ` title="${esc(title)}"` : ''}${cls ? ` class="${cls}"` : ''}>${label}</button>`;
  return `<div class="m3dcard">${md(m.final)}<div class="m3dv" data-m3dv="${i}"><canvas></canvas><div class="m3dnogl" hidden>${esc(tx('m3dNoGl'))}</div>
    <span class="m3dtag">3D</span><div class="m3dbar">${b('spin', '⟳', tx('m3dSpin'), spin ? 'on' : '')}${b('home', '⌖', tx('m3dReset'))}${b('full', '⛶', tx('m3dFull'))}</div><small class="m3dhint">${esc(tx('m3dHint'))}</small></div>
    <div class="macts">${b('glb', '⬇ GLB', tx('m3dGlbT'))}${b('obj', '⬇ OBJ', tx('m3dObjT'))}${b('png', '📷 ' + esc(tx('m3dPng')))}${b('studio', '▶ ' + esc(tx('studioWord')), tx('m3dStudioT'))}${d3.redoing ? `<button type="button" disabled>🎲 ${esc(tx('m3dRedoing'))}</button>` : b('redo', '🎲 ' + esc(tx('m3dRedo')))}</div></div>`;
}
const m3dBtn = (i) => (messages[i] && messages[i].media && messages[i].media.kind === 'pic' ? `<button type="button" data-m3dfrom="${i}">🧊 ${esc(tx('m3dMake'))}</button>` : '');

document.addEventListener('click', async (e) => {
  const from = e.target.closest('[data-m3dfrom]');
  if (from) {
    const m = messages[+from.dataset.m3dfrom];
    if (busy || !m || !m.media) return;
    const what = String(m.media.prompt).replace(/^(?:please\s+)?(?:draw|make|create|generate|paint)\s+(?:me\s+)?(?:an?\s+)?(?:picture|image|drawing|painting)\s+of\s+/i, '');
    m3dForce = what;
    $('q').value = tx('m3dAskFrom', { what: cap(what, 120) }); $('f').requestSubmit();
    return;
  }
  const b = e.target.closest('[data-m3a]');
  if (!b) return;
  const [act, k] = b.dataset.m3a.split(':'), m = messages[+k];
  if (!m || !m.m3d) return;
  const md = m.m3d, st = m3dState(md), view = [...M3D.views].find((v) => v.model === md && v.cv.isConnected), file = slug(md.name);
  if (act === 'spin') { st.spin = !st.spin; b.classList.toggle('on', st.spin); if (view) { view.touched = 0; view.dirty = true; } m3dKick(); }
  else if (act === 'home') { Object.assign(st, m3dHome()); if (view) view.dirty = true; m3dKick(); }
  else if (act === 'full') { const el = view && view.el; if (!el) return; if (document.fullscreenElement) document.exitFullscreen(); else el.requestFullscreen().catch(() => {}); }
  else if (act === 'glb') saveBlob(m3dGlb(md), file + '.glb');
  else if (act === 'obj') saveBlob(m3dObj(md), file + '.obj');
  else if (act === 'png') { const blob = await m3dPng(md, st); if (blob) saveBlob(blob, file + '.png'); else flash(tx('m3dNoGl')); if (view) view.dirty = true; m3dKick(); }
  else if (act === 'studio') m3dToStudio(m);
  else if (act === 'redo') {
    if (md.redoing || busy) return;
    md.redoing = true; renderChat(true);
    const keep = fileTurn; fileTurn = true;
    let nd = null;
    try { nd = await m3dMake(md.what + '\n(Make a new version that is different from the last one, with more detail.)', '', runId); } finally { fileTurn = keep; md.redoing = false; }
    if (nd) { nd.what = md.what; m.m3d = nd; m.final = tx('m3dDone', { name: nd.name, n: nd.parts.length }); save(); } else flash(tx('m3dFail'));
    renderChat(true);
  }
});

(() => {   // looks
  const st = document.createElement('style');
  st.textContent = `
.m3dcard .m3dv{position:relative;aspect-ratio:16/10;max-width:640px;border-radius:16px;overflow:hidden;margin:8px 0 6px;background:radial-gradient(120% 95% at 50% 18%,#4a5470 0%,#242a3a 55%,#12151e 100%);box-shadow:0 12px 34px -14px rgba(0,0,0,.6),inset 0 0 0 1px rgba(255,255,255,.07);user-select:none}
.m3dv canvas{position:absolute;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
.m3dv canvas:active{cursor:grabbing}
.m3dv .m3dtag{position:absolute;left:12px;top:11px;font:800 11px/1 system-ui,sans-serif;letter-spacing:.14em;color:#fff;background:linear-gradient(135deg,#7c5cff,#2de2ff);padding:6px 9px;border-radius:999px;box-shadow:0 4px 16px -4px #7c5cff;pointer-events:none}
.m3dv .m3dbar{position:absolute;right:10px;top:10px;display:flex;gap:6px}
.m3dv .m3dbar button{width:32px;height:32px;border-radius:10px;border:1px solid rgba(255,255,255,.16);background:rgba(15,18,28,.55);color:#fff;backdrop-filter:blur(8px);cursor:pointer;font-size:15px;line-height:1;padding:0;transition:transform .15s,background .2s}
.m3dv .m3dbar button:hover{transform:translateY(-1px);background:rgba(40,46,66,.8)}
.m3dv .m3dbar button.on{background:linear-gradient(135deg,#7c5cff,#2de2ff);border-color:transparent}
.m3dv .m3dhint{position:absolute;left:0;right:0;bottom:10px;text-align:center;color:rgba(255,255,255,.78);font-size:12px;pointer-events:none;transition:opacity .6s;text-shadow:0 1px 3px #000}
.m3dv.used .m3dhint{opacity:0}
.m3dv .m3dnogl{position:absolute;inset:0;display:grid;place-items:center;color:#fff;padding:20px;text-align:center}
.m3dv .m3dnogl[hidden]{display:none}
.m3dv:fullscreen{max-width:none;aspect-ratio:auto;border-radius:0;margin:0}
@media (prefers-reduced-motion: reduce){.m3dv .m3dbar button{transition:none}}`;
  document.head.append(st);
})();

(() => {   // words
  const L = ['en', 'zh', 'ms', 'id', 'es', 'pt', 'fr', 'de', 'ja', 'ko', 'ru', 'vi'];
  const W = {
    m3dPlanning: ['🧊 Planning the parts and real sizes…', '🧊 正在规划部件和真实尺寸…', '🧊 Merancang bahagian dan saiz sebenar…', '🧊 Merencanakan bagian dan ukuran nyata…', '🧊 Planificando las piezas y los tamaños reales…', '🧊 Planejando as peças e os tamanhos reais…', '🧊 Planification des pièces et des tailles réelles…', '🧊 Plant die Teile und echten Größen…', '🧊 パーツと実寸を計画中…', '🧊 부품과 실제 크기를 계획하는 중…', '🧊 Планирование деталей и реальных размеров…', '🧊 Đang lên kế hoạch các phần và kích thước thật…'],
    m3dChecking: ['🧊 Checking the drafts…', '🧊 正在检查草稿…', '🧊 Menyemak draf…', '🧊 Memeriksa draf…', '🧊 Revisando los borradores…', '🧊 Verificando os rascunhos…', '🧊 Vérification des brouillons…', '🧊 Prüft die Entwürfe…', '🧊 下書きをチェック中…', '🧊 초안 검사 중…', '🧊 Проверка черновиков…', '🧊 Đang kiểm tra các bản nháp…'],
    m3dFixing: ['🧊 Improving the best draft…', '🧊 正在改进最好的草稿…', '🧊 Menambah baik draf terbaik…', '🧊 Menyempurnakan draf terbaik…', '🧊 Mejorando el mejor borrador…', '🧊 Melhorando o melhor rascunho…', '🧊 Amélioration du meilleur brouillon…', '🧊 Verbessert den besten Entwurf…', '🧊 最良の下書きを改良中…', '🧊 가장 좋은 초안을 개선하는 중…', '🧊 Улучшение лучшего черновика…', '🧊 Đang cải thiện bản nháp tốt nhất…'],
    st_m3dplan: ['Planning the parts', '规划部件', 'Merancang bahagian', 'Merencanakan bagian', 'Planificar las piezas', 'Planejar as peças', 'Plan des pièces', 'Teile planen', 'パーツを計画', '부품 계획', 'План деталей', 'Lên kế hoạch các phần'],
    st_m3dbuild: ['Building drafts', '搭建草稿', 'Membina draf', 'Membangun draf', 'Construir borradores', 'Construir rascunhos', 'Construction des brouillons', 'Entwürfe bauen', '下書きを作成', '초안 만들기', 'Сборка черновиков', 'Dựng bản nháp'],
    st_m3dcheck: ['Checking the model', '检查模型', 'Menyemak model', 'Memeriksa model', 'Revisar el modelo', 'Verificar o modelo', 'Vérification du modèle', 'Modell prüfen', 'モデルをチェック', '모델 검사', 'Проверка модели', 'Kiểm tra mô hình'],
    st_m3dfix: ['Improving the best draft', '改进最好的草稿', 'Menambah baik draf terbaik', 'Menyempurnakan draf terbaik', 'Mejorar el mejor borrador', 'Melhorar o melhor rascunho', 'Améliorer le meilleur brouillon', 'Besten Entwurf verbessern', '最良の下書きを改良', '가장 좋은 초안 개선', 'Улучшение лучшего черновика', 'Cải thiện bản nháp tốt nhất'],
    st_t_m3dplan: ['Plan', '规划', 'Pelan', 'Rencana', 'Plan', 'Plano', 'Plan', 'Plan', '計画', '계획', 'План', 'Kế hoạch'],
    st_t_m3dbuild: ['Drafts', '草稿', 'Draf', 'Draf', 'Borradores', 'Rascunhos', 'Brouillons', 'Entwürfe', '下書き', '초안', 'Черновики', 'Bản nháp'],
    st_t_m3dcheck: ['Check', '检查', 'Semakan', 'Pemeriksaan', 'Revisión', 'Verificação', 'Vérification', 'Prüfung', 'チェック', '검사', 'Проверка', 'Kiểm tra'],
    st_t_m3dfix: ['Improving', '改进', 'Penambahbaikan', 'Penyempurnaan', 'Mejora', 'Melhoria', 'Amélioration', 'Verbessern', '改良', '개선', 'Улучшение', 'Cải thiện'],
    crM3d: ['3D model', '3D 模型', 'Model 3D', 'Model 3D', 'Modelo 3D', 'Modelo 3D', 'Modèle 3D', '3D-Modell', '3Dモデル', '3D 모델', '3D-модель', 'Mô hình 3D'],
    m3dPh: ['Describe the 3D model…', '描述你想要的 3D 模型…', 'Terangkan model 3D…', 'Jelaskan model 3D…', 'Describe el modelo 3D…', 'Descreva o modelo 3D…', 'Décrivez le modèle 3D…', 'Beschreibe das 3D-Modell…', '3Dモデルを説明してください…', '3D 모델을 설명하세요…', 'Опишите 3D-модель…', 'Mô tả mô hình 3D…'],
    m3dMaking: ['🧊 Building your 3D model…', '🧊 正在搭建你的 3D 模型…', '🧊 Membina model 3D anda…', '🧊 Membangun model 3D Anda…', '🧊 Construyendo tu modelo 3D…', '🧊 Construindo seu modelo 3D…', '🧊 Construction de votre modèle 3D…', '🧊 Dein 3D-Modell wird gebaut…', '🧊 3Dモデルを作成中…', '🧊 3D 모델을 만드는 중…', '🧊 Собираю 3D-модель…', '🧊 Đang dựng mô hình 3D…'],
    m3dDone: ['🧊 3D model: **{name}** · {n} parts', '🧊 3D 模型：**{name}** · {n} 个部件', '🧊 Model 3D: **{name}** · {n} bahagian', '🧊 Model 3D: **{name}** · {n} bagian', '🧊 Modelo 3D: **{name}** · {n} piezas', '🧊 Modelo 3D: **{name}** · {n} peças', '🧊 Modèle 3D : **{name}** · {n} pièces', '🧊 3D-Modell: **{name}** · {n} Teile', '🧊 3Dモデル：**{name}** · {n} パーツ', '🧊 3D 모델: **{name}** · 부품 {n}개', '🧊 3D-модель: **{name}** · деталей: {n}', '🧊 Mô hình 3D: **{name}** · {n} khối'],
    m3dFail: ["Couldn't build the 3D model this time. Try again, or describe it more simply.", '这次没能搭建 3D 模型。请再试一次，或描述得简单一些。', 'Tidak dapat membina model 3D kali ini. Cuba lagi, atau terangkan dengan lebih ringkas.', 'Gagal membangun model 3D kali ini. Coba lagi, atau jelaskan lebih sederhana.', 'No se pudo construir el modelo 3D esta vez. Inténtalo de nuevo o descríbelo más sencillo.', 'Não foi possível construir o modelo 3D desta vez. Tente de novo ou descreva de forma mais simples.', "Impossible de construire le modèle 3D cette fois. Réessayez ou décrivez-le plus simplement.", 'Das 3D-Modell konnte diesmal nicht gebaut werden. Versuche es noch einmal oder beschreibe es einfacher.', '今回は3Dモデルを作れませんでした。もう一度試すか、もっと簡単に説明してください。', '이번에는 3D 모델을 만들지 못했어요. 다시 시도하거나 더 간단하게 설명해 주세요.', 'Не удалось собрать 3D-модель. Попробуйте ещё раз или опишите проще.', 'Lần này không dựng được mô hình 3D. Hãy thử lại hoặc mô tả đơn giản hơn.'],
    m3dHint: ['Drag to turn · scroll to zoom · double-click to reset', '拖动旋转 · 滚轮缩放 · 双击复位', 'Seret untuk pusing · tatal untuk zum · klik dua kali untuk set semula', 'Seret untuk memutar · gulir untuk zoom · klik dua kali untuk mengatur ulang', 'Arrastra para girar · rueda para acercar · doble clic para restablecer', 'Arraste para girar · role para ampliar · clique duplo para redefinir', 'Glissez pour tourner · molette pour zoomer · double-clic pour réinitialiser', 'Ziehen zum Drehen · Mausrad zum Zoomen · Doppelklick zum Zurücksetzen', 'ドラッグで回転 · スクロールでズーム · ダブルクリックでリセット', '드래그로 회전 · 스크롤로 확대 · 더블클릭으로 초기화', 'Тяните, чтобы вращать · колесо — масштаб · двойной щелчок — сброс', 'Kéo để xoay · cuộn để phóng to · nhấp đúp để đặt lại'],
    m3dSpin: ['Spin', '自动旋转', 'Pusing', 'Putar', 'Girar', 'Girar', 'Rotation', 'Drehen', '回転', '회전', 'Вращать', 'Xoay'],
    m3dReset: ['Reset view', '复位视角', 'Set semula pandangan', 'Atur ulang tampilan', 'Restablecer vista', 'Redefinir vista', 'Réinitialiser la vue', 'Ansicht zurücksetzen', '視点をリセット', '보기 초기화', 'Сбросить вид', 'Đặt lại góc nhìn'],
    m3dFull: ['Full screen', '全屏', 'Skrin penuh', 'Layar penuh', 'Pantalla completa', 'Tela cheia', 'Plein écran', 'Vollbild', '全画面', '전체 화면', 'Во весь экран', 'Toàn màn hình'],
    m3dPng: ['Picture', '图片', 'Gambar', 'Gambar', 'Imagen', 'Imagem', 'Image', 'Bild', '画像', '그림', 'Картинка', 'Ảnh'],
    m3dGlbT: ['GLB file for 3D apps, game engines and 3D viewers', '用于 3D 软件、游戏引擎和 3D 查看器的 GLB 文件', 'Fail GLB untuk aplikasi 3D, enjin permainan dan pemapar 3D', 'File GLB untuk aplikasi 3D, mesin game, dan penampil 3D', 'Archivo GLB para apps 3D, motores de juego y visores 3D', 'Arquivo GLB para apps 3D, motores de jogo e visualizadores 3D', 'Fichier GLB pour les apps 3D, moteurs de jeu et visionneuses 3D', 'GLB-Datei für 3D-Programme, Spiele-Engines und 3D-Viewer', '3Dアプリ・ゲームエンジン・3Dビューア用のGLBファイル', '3D 앱, 게임 엔진, 3D 뷰어용 GLB 파일', 'Файл GLB для 3D-программ, игровых движков и просмотрщиков', 'Tệp GLB cho ứng dụng 3D, game engine và trình xem 3D'],
    m3dObjT: ['OBJ file with colours (opens almost everywhere)', '带颜色的 OBJ 文件（几乎都能打开）', 'Fail OBJ berwarna (boleh dibuka hampir di mana-mana)', 'File OBJ berwarna (bisa dibuka hampir di mana saja)', 'Archivo OBJ con colores (se abre casi en todas partes)', 'Arquivo OBJ com cores (abre em quase tudo)', 'Fichier OBJ avec couleurs (s’ouvre presque partout)', 'OBJ-Datei mit Farben (öffnet sich fast überall)', '色付きOBJファイル（ほぼどこでも開けます）', '색상이 있는 OBJ 파일 (거의 어디서나 열림)', 'Файл OBJ с цветами (открывается почти везде)', 'Tệp OBJ có màu (mở được ở hầu hết mọi nơi)'],
    m3dStudioT: ['Build this model from parts in the open Studio place, in front of the camera', '在打开的 Studio 场景中、镜头前方用部件搭建这个模型', 'Bina model ini daripada bahagian dalam tempat Studio yang terbuka, di hadapan kamera', 'Bangun model ini dari bagian di tempat Studio yang terbuka, di depan kamera', 'Construir este modelo con piezas en el lugar abierto de Studio, delante de la cámara', 'Construir este modelo com peças no lugar aberto do Studio, na frente da câmera', 'Construire ce modèle en pièces dans le lieu Studio ouvert, devant la caméra', 'Dieses Modell aus Teilen im offenen Studio-Ort vor der Kamera bauen', '開いているStudioの場所で、カメラの前にパーツでこのモデルを組み立てます', '열려 있는 Studio 장소의 카메라 앞에 부품으로 이 모델을 만듭니다', 'Собрать модель из деталей в открытом месте Studio, перед камерой', 'Dựng mô hình này bằng các khối trong nơi Studio đang mở, trước camera'],
    m3dStudioOk: ['✅ Built in Studio: {name}', '✅ 已在 Studio 中搭建：{name}', '✅ Dibina dalam Studio: {name}', '✅ Dibangun di Studio: {name}', '✅ Construido en Studio: {name}', '✅ Construído no Studio: {name}', '✅ Construit dans Studio : {name}', '✅ In Studio gebaut: {name}', '✅ Studioに作成しました：{name}', '✅ Studio에 만들었어요: {name}', '✅ Собрано в Studio: {name}', '✅ Đã dựng trong Studio: {name}'],
    m3dRedo: ['New version', '换一个版本', 'Versi baharu', 'Versi baru', 'Nueva versión', 'Nova versão', 'Nouvelle version', 'Neue Version', '別バージョン', '새 버전', 'Новая версия', 'Phiên bản mới'],
    m3dRedoing: ['Building…', '正在搭建…', 'Membina…', 'Membangun…', 'Construyendo…', 'Construindo…', 'Construction…', 'Wird gebaut…', '作成中…', '만드는 중…', 'Собираю…', 'Đang dựng…'],
    m3dNoGl: ["This browser can't show 3D here, but the downloads still work.", '这个浏览器无法在这里显示 3D，但下载仍然可用。', 'Pelayar ini tidak dapat memaparkan 3D di sini, tetapi muat turun masih berfungsi.', 'Browser ini tidak bisa menampilkan 3D di sini, tetapi unduhan tetap berfungsi.', 'Este navegador no puede mostrar 3D aquí, pero las descargas funcionan.', 'Este navegador não consegue mostrar 3D aqui, mas os downloads funcionam.', 'Ce navigateur ne peut pas afficher la 3D ici, mais les téléchargements fonctionnent.', 'Dieser Browser kann hier kein 3D zeigen, aber die Downloads funktionieren.', 'このブラウザではここで3Dを表示できませんが、ダウンロードは使えます。', '이 브라우저는 여기서 3D를 표시할 수 없지만 다운로드는 됩니다.', 'Этот браузер не может показать 3D здесь, но скачивание работает.', 'Trình duyệt này không hiển thị được 3D ở đây, nhưng vẫn tải xuống được.'],
    m3dMake: ['Make 3D', '做成 3D', 'Jadikan 3D', 'Jadikan 3D', 'Hacer en 3D', 'Fazer em 3D', 'Faire en 3D', 'In 3D bauen', '3Dにする', '3D로 만들기', 'Сделать в 3D', 'Tạo 3D'],
    m3dAskFrom: ['Make a 3D model of: {what}', '做一个 3D 模型：{what}', 'Buat model 3D: {what}', 'Buat model 3D: {what}', 'Haz un modelo 3D de: {what}', 'Faça um modelo 3D de: {what}', 'Fais un modèle 3D de : {what}', 'Baue ein 3D-Modell von: {what}', '3Dモデルを作って：{what}', '3D 모델 만들기: {what}', 'Сделай 3D-модель: {what}', 'Tạo mô hình 3D: {what}'],
  };
  for (const [k, v] of Object.entries(W)) L.forEach((c, n) => { (I18N[c] = I18N[c] || {})[k] = v[n]; });
})();
