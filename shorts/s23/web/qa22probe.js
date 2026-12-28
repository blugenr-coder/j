// s22 QA PROBES (page side of src/qa22.js; docs/QA_22.md). Loaded only by src/qa22.js (QA=1 -> ?qa=1 exposes window.LAB): it never
// runs in a render. Every probe stages the frame with the engine's own stage(t) (the same pure function of t a render uses), measures,
// and changes nothing that a later frame depends on.
//   QA22.probe(t, o)  -> { t, i, k, issues: [...], info: [...] }    geometry: overlaps, limbs, props, contact, camera, R6 limits
//   QA22.pose(t)      -> { t, i, k, ch: { id: [px, py, pz, q0..q3 (root), 6 x 4 joint quats] }, props: { name: [x, y, z] } } (snap check)
//   QA22.img(t, o)    -> { t, i, luma, clip, g: base64 gray 90x160 }  renders the frame (renderFrame) and reads the canvas
//   QA22.meta()       -> { total, fps, starts: [...], shakes: [T...], stings: [T...], cuts: [...] }
const L = window.LAB, E = L.E, THREE = E.THREE, SET = E.SET, v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const CFG = { overlap: 0.05, prop: 0.05, gap: 0.03, sink: 0.03, air: 0.6, nearN: 5, headYaw: 0.55, bend: 0.9 };
const rc = new THREE.Raycaster();
const charMeshes = () => { const s = new Set(); for (const ch of L.allChars) ch.g.traverse(n => { if (n.isMesh) s.add(n); }); return s; };
let CM = null;
const skip = m => { const mt = [].concat(m.material)[0]; if (!mt) return true;
  if (mt.side === THREE.BackSide) return true;                               // the sky dome, inverted rooms
  if (mt.transparent && (mt.opacity < 0.6 || mt.depthWrite === false)) return true;   // puffs, glows, decals, fog layers
  if (mt.blending === THREE.AdditiveBlending) return true;
  if (/fog|puff|glow|beam|mist|smoke|shadowblob|halo|ray/i.test(m.name)) return true;
  if (m.userData.qaNoSurf) return true; return false; };
function surfaces(o = {}) { CM = CM || charMeshes(); const out = [];
  E.scene.traverseVisible(n => { if (!n.isMesh || n.isInstancedMesh && !n.count) return; if (CM.has(n) && !o.chars) return; if (n.isSkinnedMesh) return; if (skip(n)) return; out.push(n); });
  return out; }
const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
const corners = (ch, k) => { const m = partMesh(ch, k); if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, out = [];
  for (let i = 0; i < 8; i++) out.push(m.localToWorld(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))); return out; };
const down = (p, meshes, up = 0.35, far = 4) => { rc.set(v3(p.x, p.y + up, p.z), v3(0, -1, 0)); rc.near = 0; rc.far = far; const h = rc.intersectObjects(meshes, false)[0]; return h ? h.point.y : null; };
const r3 = x => +x.toFixed(3);
const inFrustum = (() => { const fr = new THREE.Frustum(), m = new THREE.Matrix4(); return { set() { E.camera.updateMatrixWorld(true); m.multiplyMatrices(E.camera.projectionMatrix, E.camera.matrixWorldInverse); fr.setFromProjectionMatrix(m); }, box: b => fr.intersectsBox(b) }; })();
const stage = t => { const r = L.stage(t); E.scene.updateMatrixWorld(true); inFrustum.set(); return r; };
const active = () => L.allChars.filter(c => c.g.visible && c.g.userData.active && c._op !== 0);
const allowed = (a, b, pa, pb) => { for (const w of SET.qa22.allow) { if (!((w.a === a && w.b === b) || (w.a === b && w.b === a))) continue;
  if (!w.parts) return w; if (w.parts.includes(pa) || w.parts.includes(pb)) return w; } return null; };
const bodyScale = ch => ch.sc / 0.407;

function probe(t, o = {}) {
  Object.assign(CFG, o.cfg || {});
  const { i } = stage(t), k = E.CUR.k, issues = [], info = [];
  const chars = active(), boxes = new Map();
  for (const ch of chars) { const b = new THREE.Box3(); for (const kk of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) for (const p of corners(ch, kk)) b.expandByPoint(p); boxes.set(ch.id, b); }
  const seen = chars.filter(ch => inFrustum.box(boxes.get(ch.id)));
  // ---- (1) interpenetration: person vs person, limbs vs own body, people vs moving props
  for (let a = 0; a < seen.length; a++) for (let b = a + 1; b < seen.length; b++) { const A = seen[a], B = seen[b];
    if (!boxes.get(A.id).intersectsBox(boxes.get(B.id))) continue;
    let dm = 0; const parts = [];
    for (const c of SET.clash(A.id, B.id, { tol: CFG.overlap })) { const pa = c.a.split('.')[1], pb = c.b.split('.')[1], w = allowed(A.id, B.id, pa, pb);
      if (w && c.d <= w.tol) continue; dm = Math.max(dm, c.d); parts.push(`${pa}/${pb} ${c.d}`); }
    if (parts.length) issues.push({ kind: 'overlap', key: `overlap ${A.id}|${B.id}`, d: dm, parts }); }
  for (const ch of seen) for (const c of (SET.limbClash22 ? SET.limbClash22(ch.id) : SET.selfClash(ch.id))) issues.push({ kind: 'limb', key: `limb ${c.a}|${c.b}`, d: c.d });
  for (const f of SET.qa22.fixed || []) info.push({ kind: 'autofix', key: `autofix ${f.id}.${f.arm}`, d: r3(f.d), ok: f.ok });
  const props = []; E.scene.traverseVisible(n => { if (n.userData.qaProp) props.push(n); });
  for (const P of props) { const ms = []; P.traverse(n => { if (n.isMesh && n.visible) ms.push(n); }); if (!ms.length) continue; const pb = new THREE.Box3().setFromObject(P);
    for (const ch of seen) { if (!pb.intersectsBox(boxes.get(ch.id))) continue; const hb = P.userData.qaHeldBy, held = hb === ch.id || (Array.isArray(hb) && hb.includes(ch.id));
      const parts = held ? ['Torso', 'Head', 'LegL', 'LegR'] : ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
      for (const c of SET.clashWorld(ch.id, ms, { tol: CFG.prop, parts })) issues.push({ kind: 'prop', key: `prop ${P.name || 'prop'}|${c.part}`, d: c.d }); } }
  // ---- (2) contact: feet / seat / lying body / back on a board vs the surface below (or behind); resting props
  const S = surfaces();
  for (const ch of seen) { const st = SET.qa22.state[ch.id] || {}; const up = v3(0, 1, 0).applyQuaternion(ch.g.quaternion);
    const legUp = kk => { const e = new THREE.Euler().setFromQuaternion(ch.P[kk].quaternion, 'XYZ'); return e.x; };   // thigh swung forward (sitting)
    let kind = st.kind || (up.y < 0.5 ? 'lie' : legUp('LegL') > 0.9 && legUp('LegR') > 0.9 ? 'seat' : 'feet'); if (kind === 'air') continue; let gap = null, where = '';
    if (kind === 'feet') { let best = null;
      for (const leg of ['LegL', 'LegR']) { const cs = corners(ch, leg).sort((p, q) => p.y - q.y), lo = cs[0]; const y = down(lo, S, 0.35 * bodyScale(ch)); if (y === null) continue; const g = lo.y - y; if (best === null || g < best) best = g; }
      gap = best; where = 'feet'; }
    else if (kind === 'seat' || kind === 'lie') { const parts = kind === 'seat' ? ['Torso', 'LegL', 'LegR'] : ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
      const tc = partMesh(ch, 'Torso').getWorldPosition(v3(0, 0, 0)); let best = null;
      for (const kk of parts) for (const p of corners(ch, kk)) { if (kind === 'seat' && Math.hypot(p.x - tc.x, p.z - tc.z) > 0.6 * bodyScale(ch)) continue; const y = down(p, S, 0.3 * bodyScale(ch)); if (y === null) continue; const g = p.y - y; if (best === null || g < best) best = g; }
      gap = best; where = kind; }
    else if (kind === 'back' && st.surf) { const T = SET.torsoFrame22(ch.id), ms = []; st.surf.traverse(n => { if (n.isMesh) ms.push(n); });
      rc.set(T.c.clone().addScaledVector(T.F, 1.0 * bodyScale(ch)), T.F.clone().negate()); rc.near = 0; rc.far = 4; const h = rc.intersectObjects(ms, false)[0];
      if (h) gap = h.point.clone().sub(T.c).dot(T.F.clone().negate()) - T.hd; where = 'back'; }
    if (gap === null) { info.push({ kind: 'nosurface', key: `nosurface ${ch.id}` }); continue; }
    if (gap > CFG.air && kind === 'feet') { info.push({ kind: 'air', key: `air ${ch.id}`, d: r3(gap) }); continue; }
    if (gap > CFG.gap) issues.push({ kind: 'float', key: `float ${ch.id}.${where}`, d: r3(gap) });
    else if (gap < -CFG.sink) issues.push({ kind: 'sink', key: `sink ${ch.id}.${where}`, d: r3(-gap) }); }
  const rests = []; E.scene.traverseVisible(n => { if (n.userData.qaRest) rests.push(n); });
  for (const P of rests) { const own = new Set(); P.traverse(n => own.add(n)); const b = new THREE.Box3().setFromObject(P); if (!inFrustum.box(b)) continue; const c = b.getCenter(v3(0, 0, 0));
    const y = down(v3(c.x, b.min.y, c.z), S.filter(m => !own.has(m)), 0.3); if (y === null) continue; const g = b.min.y - y;
    if (g > CFG.gap) issues.push({ kind: 'float', key: `float prop:${P.name}`, d: r3(g) }); else if (g < -CFG.sink) issues.push({ kind: 'sink', key: `sink prop:${P.name}`, d: r3(-g) }); }
  // ---- (3) the lens: inside a mesh, geometry across the near plane, outside the room in an interior look
  const cam = E.camera, cp = cam.getWorldPosition(v3(0, 0, 0)), SC = surfaces({ chars: true }), votes = new Map(), encl = [];
  // three.js skips back faces of FrontSide materials in raycasts: from INSIDE a closed mesh nothing would be hit. Every surface is
  // DoubleSide for the lens tests only (restored below; this probe never renders).
  const sides = []; for (const m of SC) for (const mt of [].concat(m.material)) if (mt && mt.side !== THREE.DoubleSide) { sides.push([mt, mt.side]); mt.side = THREE.DoubleSide; }
  for (const d of [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]]) { const dir = v3(...d); rc.set(cp, dir); rc.near = 0; rc.far = 200; const h = rc.intersectObjects(SC, false)[0];
    if (!h || !h.face) { encl.push(null); continue; } encl.push(h);
    const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.dot(dir) > 0.05) votes.set(h.object, (votes.get(h.object) || 0) + 1); }
  for (const [m, n] of votes) if (n >= 3) issues.push({ kind: 'cam-inside', key: `cam-inside ${m.name || m.parent && m.parent.name || 'mesh'}`, d: n });
  // a model built with DoubleSide walls (most building kits) shows front faces from inside too: an OUTDOOR look whose lens is boxed in
  // on all 6 sides within 12 m, 4+ of them by one model (same child of the world; a door is often its own model), is inside it
  const top = o => { while (o.parent && o.parent !== E.world && o.parent !== E.scene) o = o.parent; return o; };
  if (!(E.curLook && E.curLook.indoor) && encl.length === 6 && encl.every(h => h && h.distance < 12)) { const cnt = new Map(); for (const h of encl) { const o = top(h.object); cnt.set(o, (cnt.get(o) || 0) + 1); }
    const [o, n] = [...cnt].sort((x, y) => y[1] - x[1])[0]; if (n >= 4) { issues.push({ kind: 'cam-inside', key: `cam-inside ${o.name || encl[0].object.name || 'model'} (boxed in)`, d: 6 }); } }
  { const N = CFG.nearN; let hits = 0, name = ''; for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const q = v3(-1 + 2 * a / (N - 1), -1 + 2 * b / (N - 1), -1).unproject(cam);
      const dist = q.distanceTo(cp); rc.set(cp, q.clone().sub(cp).normalize()); rc.near = 0; rc.far = dist + 0.004; const h = rc.intersectObjects(SC, false)[0]; if (h) { hits++; name = name || h.object.name || (h.object.parent && h.object.parent.name) || 'mesh'; } }
    if (hits) issues.push({ kind: 'near-clip', key: `near-clip ${name}`, d: hits }); }
  for (const [mt, sd] of sides) mt.side = sd;
  if (E.curLook && E.curLook.indoor) { const R = SET.qa22.rooms || [];
    if (R.length) { if (!R.some(b => b.containsPoint(cp))) issues.push({ kind: 'cam-outside-room', key: 'cam-outside-room (bounds)', d: 1 }); }
    else { const fw = cam.getWorldDirection(v3(0, 0, 0)).setY(0).normalize(); let miss = 0;
      for (const a of [0, PI2 / 4, PI2 / 2, 3 * PI2 / 4]) { const dir = fw.clone().applyAxisAngle(v3(0, 1, 0), a); rc.set(cp, dir); rc.near = 0; rc.far = 60; if (!rc.intersectObjects(SC, false).length) miss++; }
      if (miss >= 2) issues.push({ kind: 'cam-outside-room', key: 'cam-outside-room (open sides)', d: miss }); } }
  // ---- R6 limits seen by the lens: head yaw past the clamp, a deep bend shot head-on (#21 B09 / B13)
  for (const ch of seen) { const e = new THREE.Euler().setFromQuaternion(ch.P.Head.quaternion, 'YXZ'); if (Math.abs(e.y) > CFG.headYaw) issues.push({ kind: 'r6', key: `r6 head-yaw ${ch.id}`, d: r3(e.y) });
    const te = new THREE.Euler().setFromQuaternion(ch.P.Torso.quaternion, 'YXZ'); if (-te.x > CFG.bend) { const fw = v3(0, 0, -1).applyQuaternion(ch.g.quaternion), tc = ch.g.position.clone().sub(cp).normalize();
      if (fw.dot(tc) < -0.8) issues.push({ kind: 'r6', key: `r6 bend-head-on ${ch.id}`, d: r3(-te.x) }); } }
  return { t: r3(t), i, k, issues, info, n: { chars: chars.length, seen: seen.length, props: props.length } };
}
const PI2 = Math.PI * 2;
function pose(t) { const { i } = stage(t), out = {}; for (const ch of active()) { const a = [...ch.g.position.toArray(), ...ch.g.quaternion.toArray()];
    for (const kk of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) a.push(...ch.P[kk].quaternion.toArray()); out[ch.id] = a.map(r3); }
  const props = {}; E.scene.traverseVisible(n => { if (n.userData.qaProp) props[n.name || n.uuid.slice(0, 6)] = n.getWorldPosition(v3(0, 0, 0)).toArray().map(r3); });
  return { t: r3(t), i, k: E.CUR.k, ch: out, props }; }
const sc = document.createElement('canvas'); sc.width = 90; sc.height = 160; const sx = sc.getContext('2d', { willReadFrequently: true });
const bc = document.createElement('canvas'); bc.width = 270; bc.height = 480; const bx = bc.getContext('2d', { willReadFrequently: true });
function img(t) { window.renderFrame(t); const out = document.getElementById('out');
  bx.drawImage(out, 0, 0, 270, 480); const B = bx.getImageData(0, 0, 270, 480).data; let clip = 0, sum = 0;
  for (let p = 0; p < B.length; p += 4) { const y = 0.2126 * B[p] + 0.7152 * B[p + 1] + 0.0722 * B[p + 2]; sum += y; if (B[p] >= 250 && B[p + 1] >= 250 && B[p + 2] >= 250) clip++; }
  sx.drawImage(out, 0, 0, 90, 160); const D = sx.getImageData(0, 0, 90, 160).data, g = new Uint8Array(90 * 160);
  for (let p = 0, q = 0; p < D.length; p += 4, q++) g[q] = Math.round(0.2126 * D[p] + 0.7152 * D[p + 1] + 0.0722 * D[p + 2]);
  let s = ''; for (let q = 0; q < g.length; q++) s += String.fromCharCode(g[q]);
  return { t: r3(t), i: E.CUR.i, luma: +(sum / (B.length / 4)).toFixed(1), clip: +(clip / (B.length / 4)).toFixed(4), g: btoa(s) }; }
function meta() { const shakes = [], cuts = (window.CUTS || []).map(c => c.t);
  for (const g of E.SEGS || []) for (const b of g.beats || []) if (b.shake) shakes.push(b.T);
  const stings = (window.EVENTS || []).filter(e => e.id === 'sting').map(e => e.t);
  const N = E.TIMING.timing.length, starts = []; for (let i = 0; i < N; i++) starts.push(window.shotStart(i));
  return { total: window.TOTAL, fps: E.FPS, starts, shakes, stings, cuts, shakeFrames: E.CAM.shakeFrames }; }
window.QA22 = { probe, pose, img, meta, CFG };
