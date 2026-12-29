// s12 "The Fog Below": THE CAST - faces, sizes, the villagers / tree-town extras, and the pose helpers docs/STAGING.md needs.
// sets.js cast() calls castSetup(E) after the makeChar calls. Everything here is built on the lake's R6 avatars, the real R6
// clips in anims/r6.json (through the engine's pose options) and kit12's SET.aim / SET.reach / SET.prone / SET.hand.
//
// FACES. The lake gives the cast its ROUND-EYE faces. #12 needs moods that only existed as dot-eye c_* faces, plus Dad's
//   exhaustion: src/faces_r12.py draws them round (faces/r_*.png, Daniel's glasses versions faces/dg_r_*.png). They are loaded
//   by this module's top-level await (scene.js imports sets.js, which imports this file, so they are decoded before build()).
//   Face names every character understands (on top of the engine's normal / talk / scared / sad / happy / smile / closed /
//   worried / grin / shock / blank and the f_<file> names):
//     tired, tired2 (Dad: lids half / almost shut), tears, cry_smile, gasp, worried_open, brave, call, sleep, terror, scream
//   and the f_c_* names the staging uses are redirected to round versions (f_c_tears -> tears, f_c_terror -> terror,
//   f_c_scream -> scream, f_c_gasp -> gasp, f_c_cry_smile -> cry_smile, f_c_worried_open -> worried_open, f_c_brave -> brave,
//   f_c_talk_open -> call, f_c_sad -> sad, f_c_happy -> happy, ...), so nobody's eyes change style at a cut. Daniel gets the
//   glasses version of every one (his rimmed eyes ARE his glasses). An unknown face name warns once and shows 'normal'
//   (the engine would draw a featureless head).
// SIZES. Daniel 2.15, Mia 1.75 (av2_sophie scaled to 0.76: she is 7, 81 % of Daniel), Mom 2.56, Dad 2.70, villagers 2.1-2.8.
// PEOPLE. x1-x8 tree-town people (x2, x4, x5, x8 kids), v1-v38 the villagers below (VILLAGERS in sets.js). Plain idle extras
//   (x*, v*) get one of five stances (hands together, lean back, fidget, slouch, plain) so a crowd is not a row of copies.
//
// POSE HELPERS (all deterministic in t; call them from a shot every frame; they return the character / a small report):
//   SET.handsUp(id, p, ry, t, o)                 stand with both arms straight up, reaching (villagers 27, Daniel 40-42).
//                                                 o: { face, k (0..1 raise), reach (0..1 stretch + jitter), look ('cam' | V3) }
//   SET.yellUp(id, p, ry, t, o)                  shout up at the fog: head back, hands cupped by the mouth (34)
//   SET.climbOn(id, ladder, u, t, o)             on a kit ladder / rope: feet on the rungs at u (0 top .. 1 bottom), facing it,
//                                                 the climb clip (o.still: frozen, o.side: -1 the other face, o.rider: 'mia')
//   SET.walkOn(id, A, B, k, t, o)                walk a branch / bridge / deck from A to B (k 0..1): E.walk with the plank height
//                                                 (A, B from branch.at(u) / bridge.at(u); o.path: a bridge -> at(u) heights)
//   SET.ridePiggy(carrier, rider, t, o)          put the rider on the carrier's back AFTER the carrier is staged (any pose:
//                                                 idle, walk, climb, crouch); checked for clipping (rider legs / arms vs his body)
//   SET.pullArm(lead, follower, A, B, k, t, o)   lead walks A->B pulling the follower by the hand (lead's right hand, follower's
//                                                 left), follower 1.0 behind and to the right; o.rider puts Mia on the lead's back
//   SET.slipGrab(k, t, o)                         line 10: Daniel slips off SET.walkBranch at o.u, Dad crouched beside him grabs
//                                                 his raised right wrist (k 0 standing .. 1 hanging; reverse k to pull him back)
//   SET.cling(id, branch, u, t, o)               hang under a branch by both hands, legs swinging (line 41's kid)
//   SET.tumble(id, c, t, o)                      falling: body centre at c, slow tumble (o.spin rad/s, o.tilt), arms up and
//                                                 reaching, legs bent (the fall clip)
//   SET.catchBy(id, c, dir, catchers, t, o)     caught by several people: id lies face up along dir with his back at height
//                                                 o.y (default from the catchers' reach) over c; catchers stand both sides and put
//                                                 both arms under him (stagered so arms never cross). o.lift (0..1): 0 = he is
//                                                 o.drop above (they reach up for him), 1 = in their arms. Returns { y, clash }
//   SET.hug(big, small, p, ry, t, o)             big hugs small (small facing big): big's arms round small's sides to the back,
//                                                 small's arms round big's waist. o.kneel: big kneels (Mom hugging Mia). o.lift:
//                                                 small's feet off the ground (Mom catching Mia). Returns { clash }
//   SET.tired(id, k, t)                           Dad's exhaustion on top of any pose: trembling arms, sagging head / shoulders
//   SET.tiredFace(t, k)                          the face for an exhausted Dad at time t: 'tired' with lids that keep closing
//   SET.clash(a, b, o) / SET.selfClash(id)       numerical contact check: the R6 parts are exact boxes; returns the part pairs
//                                                 that go through each other deeper than o.tol (default 0.02) [{ a, b, d }]
const FACE_NEW = ['r_tired', 'r_tired2', 'r_tears', 'r_cry_smile', 'r_gasp', 'r_worried_open', 'r_brave', 'r_call'];
const IMGS = {};
await Promise.all([...FACE_NEW, ...FACE_NEW.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; }
  catch (e) { console.warn('cast12: face not loaded', n); } }));

// the short face names -> face keys (no glasses / Daniel's glasses)
const SHORT = { tired: 'r_tired', tired2: 'r_tired2', tears: 'r_tears', cry_smile: 'r_cry_smile', gasp: 'r_gasp', worried_open: 'r_worried_open', brave: 'r_brave', call: 'r_call' };
const C_ROUND = { f_c_tears: 'tears', f_c_cry_smile: 'cry_smile', f_c_gasp: 'gasp', f_c_worried_open: 'worried_open', f_c_brave: 'brave', f_c_talk_open: 'call',
  f_c_terror: 'f_terror', f_c_scream: 'f_scream', f_c_shock: 'f_shock', f_c_sad: 'f_sad', f_c_sad_open: 'tears', f_c_happy: 'f_happy', f_c_grin: 'f_grin',
  f_c_worried: 'f_worried', f_c_cry: 'f_cry', f_c_wail: 'f_cry', f_c_talk: 'f_talk', f_c_neutral: 'normal', terror: 'f_terror', scream: 'f_scream', sleep: 'f_sleep' };
const STANCE_SKIP = ['walk', 'act', 'emote', 'hold', 'reach', 'point', 'waveR', 'waveL', 'armsUp', 'ring', 'knock', 'scared', 'cower', 'fall', 'climb', 'cheer', 'clap',
  'sit', 'lie', 'float', 'carry', 'ride', 'drag', 'walker', 'pedal', 'talk', 'nostance'];

export const MIA_H = 0.76;   // av2_sophie height factor for Mia (7): 1.75 tall next to Daniel's 2.15

export function castSetup(E) {
  const { THREE, PI, v3, CH, SET, AV_SCALE } = E;
  const ST = { warned: new Set() };
  // ------------------------------------------------------------------------------------------------------------ faces
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  const resolve = (ch, k) => {
    let x = C_ROUND[k] ?? k;
    if (SHORT[x]) x = 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT[x];
    if (ch.id === 'mia' && x === 'sad') x = 'f_sad';            // av2_sophie's plan 'sad' is the dot-eye wail: the round sad
    return x;
  };
  const okFace = x => !!E.FACES[x] || ['normal', 'talk', 'scared', 'sad', 'smile', 'happy', 'black', 'hollow'].includes(x);
  for (const ch of E.allChars) {
    const orig = ch.setFace;
    ch.setFace = k => { let x = resolve(ch, k);
      if (!okFace(x)) { if (!ST.warned.has(x)) { ST.warned.add(x); console.warn('cast12: unknown face', k, '-> normal'); } x = 'normal'; }
      orig(x); };
    ch.setFace(ch.o.face || 'normal');
  }
  // ------------------------------------------------------------------------------------------------------------ Mia's size
  if (CH.mia) { const inner = CH.mia.g.children[0]; CH.mia.sc = AV_SCALE * MIA_H; inner.scale.setScalar(CH.mia.sc); }

  // ------------------------------------------------------------------------------------------------------------ crowd stances
  // a plain idle x* / v* (no arm / body option) gets one of five stances, on top of the engine's idle (after S())
  const S0 = E.S, _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  E.S = (id, pos, ry = 0, p = {}) => {
    const ch = S0(id, pos, ry, p);
    if (/^[vx]\d/.test(id) && !STANCE_SKIP.some(k => p[k])) {
      const st = E.idHash(id + 's') % 5, t = (p.t || 0) * ch.rate + ch.ph * 9;
      if (st === 1) { rotJ(ch, 'ArmL', 0.34, 0, 0.08); rotJ(ch, 'ArmR', 0.34, 0, -0.08); }                         // hands together in front
      if (st === 2) { rotJ(ch, 'Torso', 0.05, 0.1); rotJ(ch, 'Head', 0, 0, 0.12); }                                  // leaning back, head tilted
      if (st === 3) { rotJ(ch, 'ArmR', 0.2 + 0.1 * Math.sin(t * 1.7), 0, 0.1); rotJ(ch, 'LegR', -0.1, 0, 0.05); }   // fidgety, one foot out
      if (st === 4) { rotJ(ch, 'Torso', -0.05); rotJ(ch, 'Head', -0.08); }                                           // slouched
    }
    return ch;
  };
  E.SET.S = E.S;

  // ------------------------------------------------------------------------------------------------------------ contact check
  const PARTS = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const partMesh = (ch, k) => { const J = ch.P[k === 'Head' ? 'Head' : k]; if (k === 'Head') return ch.P.HeadMesh;
    return J.children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || J.children.find(n => n.isMesh); };
  const obb = m => { if (!m.geometry.boundingBox) m.geometry.computeBoundingBox();   /* s22: cached (rigid part meshes; was recomputed every call) */ const b = m.geometry.boundingBox, c = b.getCenter(v3(0, 0, 0)), h = b.getSize(v3(0, 0, 0)).multiplyScalar(0.5);
    const M = m.matrixWorld, ax = [0, 1, 2].map(i => v3().setFromMatrixColumn(M, i)), len = ax.map(a => a.length());
    return { c: c.applyMatrix4(M), ax: ax.map(a => a.normalize()), h: [h.x * len[0], h.y * len[1], h.z * len[2]] }; };
  const sat = (A, B) => { const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const x = v3().crossVectors(a, b); if (x.lengthSq() > 1e-8) axes.push(x.normalize()); }
    const d = B.c.clone().sub(A.c); let mn = Infinity;
    for (const L of axes) { const ra = A.h[0] * Math.abs(A.ax[0].dot(L)) + A.h[1] * Math.abs(A.ax[1].dot(L)) + A.h[2] * Math.abs(A.ax[2].dot(L));
      const rb = B.h[0] * Math.abs(B.ax[0].dot(L)) + B.h[1] * Math.abs(B.ax[1].dot(L)) + B.h[2] * Math.abs(B.ax[2].dot(L));
      const o = ra + rb - Math.abs(d.dot(L)); if (o <= 0) return 0; mn = Math.min(mn, o); }
    return mn; };
  SET.partBox = (id, k) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return obb(partMesh(ch, k)); };
  SET.partTop = (id, k) => { const B = SET.partBox(id, k); return B.c.y + B.h[0] * Math.abs(B.ax[0].y) + B.h[1] * Math.abs(B.ax[1].y) + B.h[2] * Math.abs(B.ax[2].y); };
  SET.clash = (a, b, o = {}) => { const A = CH[a], B = CH[b]; A.g.updateMatrixWorld(true); B.g.updateMatrixWorld(true); const out = [], tol = o.tol ?? 0.02;
    for (const ka of o.pa || PARTS) for (const kb of o.pb || PARTS) { const d = sat(obb(partMesh(A, ka)), obb(partMesh(B, kb))); if (d > tol) out.push({ a: a + '.' + ka, b: b + '.' + kb, d: +d.toFixed(3) }); }
    return out; };
  // inside one body: arms vs torso / head / legs / each other, legs vs each other (joints touch by design: a tolerance of 0.06 stud)
  SET.selfClash = (id, o = {}) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const out = [], tol = o.tol ?? 0.06 * ch.sc / 0.407 + 0.02;
    const pairs = [['ArmL', 'Torso'], ['ArmR', 'Torso'], ['ArmL', 'ArmR'], ['ArmL', 'Head'], ['ArmR', 'Head'], ['ArmL', 'LegL'], ['ArmR', 'LegR'], ['ArmL', 'LegR'], ['ArmR', 'LegL'], ['LegL', 'LegR']];
    for (const [ka, kb] of pairs) { const d = sat(obb(partMesh(ch, ka)), obb(partMesh(ch, kb))); if (d > tol) out.push({ a: id + '.' + ka, b: id + '.' + kb, d: +d.toFixed(3) }); }
    return out; };
  // a character against world meshes (boxes: branches, planks): [{ part, mesh, d }]
  SET.clashWorld = (id, meshes, o = {}) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const out = [], tol = o.tol ?? 0.02;
    for (const k of o.parts || PARTS) { const A = obb(partMesh(ch, k)); for (const m of meshes) { m.updateMatrixWorld(true); const d = sat(A, obb(m)); if (d > tol) out.push({ part: id + '.' + k, mesh: m.name || m.uuid.slice(0, 6), d: +d.toFixed(3) }); } }
    return out; };
  // lowest point of a character's feet (world y of the leg boxes' bottoms)
  SET.footY = id => Math.min(...['LegL', 'LegR'].map(k => { const B = SET.partBox(id, k); return B.c.y - Math.abs(B.ax[0].y) * B.h[0] - Math.abs(B.ax[1].y) * B.h[1] - Math.abs(B.ax[2].y) * B.h[2]; }));

  // ------------------------------------------------------------------------------------------------------------ helpers
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));          // a character's facing (rotY 0 faces -Z)
  const ryFacing = d => Math.atan2(-d.x, -d.z);                        // the rotY that faces direction d
  const aimJ = (id, k, x, y, z) => SET.aim(id, k, x, y, z);

  // ---- stand with hands up (reaching for the fog)
  SET.handsUp = (id, p, ry, t, o = {}) => {
    const k = o.k ?? 1, ch = E.S(id, p, ry, { t, face: o.face, calm: true, lookAt: o.look, headX: o.look ? 0 : -0.4 * k });
    const ph = ch.ph * 6, r = (o.reach ?? 0.6) * k, j = Math.sin(t * 2.3 + ph) * 0.05 * r;
    aimJ(id, 'ArmL', k * (2.95 - 0.05 * r) + j, 0, -0.16 * k);
    aimJ(id, 'ArmR', k * (2.95 - 0.05 * r) - j, 0, 0.16 * k);
    if (k > 0) { rotJ(ch, 'Torso', 0.06 * k * (0.6 + 0.4 * r) + 0.015 * Math.sin(t * 1.3 + ph)); }
    return ch;
  };
  // ---- yell up through the fog: head back, both hands cupped beside the mouth (not touching the face)
  SET.yellUp = (id, p, ry, t, o = {}) => {
    const ch = E.S(id, p, ry, { t, face: o.face || 'scream', calm: true });
    rotJ(ch, 'Torso', 0.12); rotJ(ch, 'Head', 0.42);
    const w = Math.sin(t * 5) * 0.12;   // both arms up and out (ArmL z < 0 / ArmR z > 0 raise sideways), waving
    aimJ(id, 'ArmL', 2.55 + w, 0, -0.38); aimJ(id, 'ArmR', 2.55 - w, 0, 0.38);
    return ch;
  };
  // ---- ladders / ropes: feet on a rung, facing the ladder, the climb clip
  SET.climbOn = (id, lad, u, t, o = {}) => {
    const ch = CH[id], ry0 = lad.g.rotation.y, side = o.side ?? 1, n = v3(Math.sin(ry0), 0, Math.cos(ry0)).multiplyScalar(side);
    const p = lad.at(u), d = o.d ?? (0.5 * ch.sc / 0.407 * 0.42 + 0.1);
    const c = E.S(id, p.clone().addScaledVector(n, d), Math.atan2(n.x, n.z), { t: o.still ? 0.12 : t, climb: 1, face: o.face, calm: true, headX: o.headX });
    if (o.rider) SET.ridePiggy(id, o.rider, t, { face: o.riderFace, climb: true });
    return c;
  };
  // ---- walk on a branch / bridge
  SET.walkOn = (id, A, B, k, t, o = {}) => { const ch = E.walk(id, A, B, k, t, o); if (o.path) { const y = o.path.at(o.u0 + (o.u1 - o.u0) * k).y; ch.g.position.y += y - A.clone().lerp(B, k).y; } return ch; };
  // ---- piggyback: rider on the carrier's back (call AFTER staging the carrier). closest's offsets, checked with SET.clash.
  SET.ridePiggy = (carrier, rider, t, o = {}) => {
    const c = CH[carrier], R = CH[rider];
    c.g.updateMatrixWorld(true); const tj = c.P.Torso.getWorldPosition(v3(0, 0, 0)), tq = c.P.Torso.getWorldQuaternion(new THREE.Quaternion());
    // the carrier's torso frame (it may lean: walk, crouch, climb): back = local +Z, up = local +Y, side = local +X
    const back = v3(0, 0, 1).applyQuaternion(tq), tup = v3(0, 1, 0).applyQuaternion(tq), tside = v3(1, 0, 0).applyQuaternion(tq);
    // her pose (searched clash-free, cast/pig3.js): arms forward over his shoulders, legs bent forward and wide round his waist.
    // The carrier keeps his arms free (carry 0: a hand for the ladder / for Daniel); a little sway with t
    const sw = Math.sin(t * 2.1) * 0.03;
    const r = E.S(rider, v3(0, 0, 0), 0, { t: t + 1, calm: true, nostance: true, face: o.face || 'sad', headX: -0.05, headY: o.headY ?? 0.25 });
    SET.aim(rider, 'ArmL', (o.ax ?? 1.9) + sw, 0, o.az ?? -0.15); SET.aim(rider, 'ArmR', (o.ax ?? 1.9) - sw, 0, -(o.az ?? -0.15));
    // legs: wrapped wide round his waist (default) or o.dangle: hanging down behind him (clear of an arm reaching back)
    const lx = o.dangle ? -0.12 : (o.lx ?? 0.55), lz = o.dangle ? 0.12 : (o.lz ?? 0.55);   // thighs forward round his hips (not frog-wide)
    SET.aim(rider, 'LegL', lx + sw, 0, -lz); SET.aim(rider, 'LegR', lx - sw, 0, lz);
    r.g.rotation.set(0, 0, 0); r.g.quaternion.copy(tq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(o.lean ?? 0, 0, 0)));
    const put = gap => { r.g.position.set(0, 0, 0); r.g.updateMatrixWorld(true); const rt = R.P.Torso.getWorldPosition(v3(0, 0, 0));
      r.g.position.copy(tj.clone().addScaledVector(back, 0.5 * c.sc + 0.5 * R.sc + gap).addScaledVector(tup, o.up ?? 0.46).addScaledVector(tside, o.x ?? 0.1).sub(rt));
      r.g.updateMatrixWorld(true); };
    // push her back until nothing of hers is inside him (the carrier's pose varies: walk swing, climbing arms)
    // an arm beside his head: open that arm out a little; anything else: push her back 2 cm
    let gap = o.gap ?? 0.16; put(gap); const az = { ArmL: o.az ?? -0.15, ArmR: o.az ?? -0.15 };
    for (let n = 0; n < 16; n++) { const cl = SET.clash(carrier, rider, { tol: 0.005 }); if (!cl.length) break;
      const arms = [...new Set(cl.filter(x => /Head/.test(x.a) && /Arm/.test(x.b)).map(x => x.b.split('.')[1]))];
      const armsIn = [...new Set(cl.filter(x => /Arm/.test(x.a) && /Arm/.test(x.b)).map(x => x.b.split('.')[1]))];   // his arm vs hers
      const reAim = k => SET.aim(rider, k, (o.ax ?? 1.9) + (k === 'ArmL' ? sw : -sw), 0, k === 'ArmL' ? az[k] : -az[k]);
      if (arms.length) arms.forEach(k => { az[k] -= 0.06; reAim(k); });
      else if (armsIn.length && n < 10) armsIn.forEach(k => { az[k] += 0.06; reAim(k); });
      else gap += 0.02;
      put(gap); }
    r.gap = gap; return r;
  };
  // ---- Dad pulling Daniel by the hand (lead's right hand holds follower's left hand), walking A -> B
  SET.pullArm = (lead, follower, A, B, k, t, o = {}) => {
    const L = A.distanceTo(B), dir = B.clone().sub(A).setY(0).normalize(), right = v3(-dir.z, 0, dir.x);   // the lead's right (f x up)
    const sp = o.speed || 7;
    const ld = E.walk(lead, A, B, k, t, { speed: sp, face: o.lf, calm: true });
    if (o.path) ld.g.position.y += o.path.at(o.u0 + (o.u1 - o.u0) * k).y - A.clone().lerp(B, k).y;
    const gap = o.gap ?? (o.rider ? 1.15 : 0.9), kf = Math.max(0, k - gap / L);
    const fp = A.clone().lerp(B, kf).addScaledVector(right, o.side ?? (o.rider ? 1.5 : 1.3));
    const fl = E.walk(follower, fp, fp.clone().addScaledVector(dir, 1), 0, t, { speed: sp, face: o.ff, calm: true, dist: kf * L, walk: t * sp });
    if (o.path) fl.g.position.y += o.path.at(o.u0 + (o.u1 - o.u0) * kf).y - fp.y;
    // the meeting point: halfway between the two shoulders, lowered to arm's length
    const sh1 = CH[lead].P.ArmR.getWorldPosition(v3(0, 0, 0)), sh2 = CH[follower].P.ArmL.getWorldPosition(v3(0, 0, 0));
    const mid = sh1.clone().lerp(sh2, 0.5), Sd = sh1.clone().setY(0).distanceTo(sh2.clone().setY(0)), La = 1.5 * Math.min(CH[lead].sc, CH[follower].sc);
    // hands meet where two arms of length La can reach from both shoulders (the arms angle down, not stretched flat)
    mid.y = Math.min(sh1.y, sh2.y) - Math.sqrt(Math.max(0.01, La * La - Sd * Sd / 4)) * (o.reachK ?? 0.9);
    // Daniel's hand reaches for the meeting point; Dad's hand closes on top of Daniel's wrist (his hand end resting on the
    // top face of Daniel's arm block, half thicknesses apart), so the two blocks touch instead of passing through each other
    const hf = SET.reach2(follower, 'ArmL', mid.clone().addScaledVector(dir, -0.06));
    const fq = CH[follower].P.ArmL.getWorldQuaternion(new THREE.Quaternion()), fup = v3(0, 0, -1).applyQuaternion(fq);   // the arm block's front face normal
    const top = fup.y >= 0 ? fup : fup.multiplyScalar(-1);
    SET.reach2(lead, 'ArmR', hf.clone().addScaledVector(top, 0.5 * CH[follower].sc + 0.5 * CH[lead].sc + 0.035).addScaledVector(dir, -0.25 * CH[follower].sc));
    // the rider last: her push-back loop then also clears Dad's arm reaching back past her
    if (o.rider) SET.ridePiggy(lead, o.rider, t, { face: o.rf, dangle: o.dangle ?? true, az: o.riderAz ?? 0.02, x: o.riderX ?? -0.14, ax: o.riderAx ?? 2.2 });
    return { lead: ld, follower: fl, mid };
  };
  // ---- line 10: Daniel slips off the walk branch, Dad (crouched beside him) grabs his raised wrist
  SET.slipGrab = (k, t, o = {}) => {
    const br = o.branch || SET.walkBranch, u = o.u ?? 0.55, dir = br.dir, up = v3(0, 1, 0), HW = br.w / 2, top = br.top;
    const side = v3(-dir.z, 0, dir.x).multiplyScalar(o.sideSign ?? 1);
    const P = br.at(u);
    // Dad: crouched on the branch just behind Daniel (toward the trunk), facing the slip side
    const dp = br.at(u - (o.dadBack ?? 0.13)).addScaledVector(side, 0.1);
    const dad = E.S('dad', dp, ryFacing(side), { t, act: [[0, 'crouch', { hold: 0.7 }]], face: o.df || 'scared', calm: true });
    // Daniel: slides off the side, then drops; right arm goes up
    const lat = sm(0, 0.45, k), drop = sm(0.5, 1, k);   // slip (k < 0.5, Dad still crouched) then the grab
    const dan = E.S('dan', v3(0, 0, 0), ryFacing(side.clone().multiplyScalar(-1)), { t, face: o.nf || 'scared', calm: true, nostance: true });
    aimJ('dan', 'ArmR', 0.4 + 2.65 * sm(0.15, 0.7, k), 0, -0.06);
    aimJ('dan', 'ArmL', 0.3 + 1.4 * sm(0.1, 0.6, k), 0, -0.25 * k);
    // legs swing back, away from the branch face he is facing (never into it)
    aimJ('dan', 'LegL', -0.12 * drop - 0.06 * Math.max(0, Math.sin(t * 3)) * drop); aimJ('dan', 'LegR', -0.22 * drop);
    const stand = P.clone().addScaledVector(side, (HW + 0.25) * lat);
    if (drop <= 0) { dan.g.position.copy(stand); return { dad, dan }; }
    // grab: Dad's hand (the arm on the target's side, never across his body) to a point over the branch side; Daniel's raised
    // hand end meets it end to end (his arm straight under Dad's, as if Dad has his wrist). If anything else of theirs touches,
    // the meeting point moves out from the branch 5 cm at a time.
    // Dad throws himself flat across the branch (head at the slip edge, like a rescuer on ice) so his arm reaches down over it
    E.S('dad', v3(0, 0, 0), 0, { t, face: o.df || 'scared', calm: true, nostance: true });
    SET.prone('dad', P.clone().addScaledVector(side, HW - 1.05 * dad.sc - 0.04).addScaledVector(dir, -(o.proneBack ?? 0.25)), side, top + 0.005);
    SET.aim('dad', 'LegL', 0, 0, -0.05); SET.aim('dad', 'LegR', 0, 0, 0.05);
    SET.aim('dad', 'ArmL', 0.35, 0, -0.5);     // other hand flat on the bark beside him (holding on)
    // slide him out until his reaching shoulder is just past the edge (the arm can then go straight down past the side face)
    { dad.g.updateMatrixWorld(true); const Jr = dad.P.ArmR.getWorldPosition(v3(0, 0, 0)), want = HW + 0.5 * dad.sc + 0.03;
      dad.g.position.addScaledVector(side, want - Jr.clone().sub(P).dot(side)); dad.g.updateMatrixWorld(true); }
    let arm = 'ArmR', H = null, e = 0;
    for (let n = 0; n < 10; n++, e += 0.05) {
      dad.g.updateMatrixWorld(true);
      const tgt = P.clone().addScaledVector(side, HW + 0.62 * dad.sc + e).addScaledVector(dir, -(o.proneBack ?? 0.25) + (o.handOff ?? -0.6)).setY(top - 0.9 * drop);
      const J = dad.P[arm].getWorldPosition(v3(0, 0, 0)), reachU = 1.58 * dad.sc * 0.98;
      H = SET.reach2('dad', arm, tgt.distanceTo(J) > reachU ? J.clone().add(tgt.clone().sub(J).setLength(reachU)) : tgt);
      // his arm continues Dad's arm line (end to end, as if Dad has his wrist)
      const ud = H.clone().sub(dad.P[arm].getWorldPosition(v3(0, 0, 0))).normalize();
      dan.g.position.set(0, 0, 0); dan.g.updateMatrixWorld(true);
      const Jn = dan.P.ArmR.localToWorld(v3(0.5, 0, 0)); SET.reach2('dan', 'ArmR', Jn.clone().addScaledVector(ud, -2));
      dan.g.updateMatrixWorld(true); const hn = SET.hand('dan', 'ArmR');
      const hang = dan.g.position.clone().add(H.clone().sub(hn)).addScaledVector(ud, 0.02);
      dan.g.position.copy(hang); dan.g.updateMatrixWorld(true);
      // keep him off the branch side: torso at least 0.05 clear of the side face
      // every part of him below the branch top stays >= 4 cm out from its side face
      let clr = Infinity; for (const pk of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const Bx = SET.partBox('dan', pk);
        const ext = Bx.h[0] * Math.abs(Bx.ax[0].dot(side)) + Bx.h[1] * Math.abs(Bx.ax[1].dot(side)) + Bx.h[2] * Math.abs(Bx.ax[2].dot(side));
        const yTop = Bx.c.y - (Bx.h[0] * Math.abs(Bx.ax[0].y) + Bx.h[1] * Math.abs(Bx.ax[1].y) + Bx.h[2] * Math.abs(Bx.ax[2].y));
        if (yTop < top) clr = Math.min(clr, Bx.c.clone().sub(P).dot(side) - HW - ext); }
      if (clr < 0.04) { e += 0.04 - clr + 0.005; continue; }
      // the two arm blocks meet end to end: lower him 1.5 cm at a time until the blocks only touch
      for (let m = 0; m < 12 && SET.clash('dad', 'dan', { pa: [arm], pb: ['ArmR'] }).length; m++) { dan.g.position.y -= 0.015; dan.g.updateMatrixWorld(true); }
      const other = arm === 'ArmR' ? 'ArmL' : 'ArmR';
      const bad = [...SET.clash('dad', 'dan', { pa: ['Torso', 'Head', 'LegL', 'LegR', other] }), ...SET.clash('dad', 'dan', { pa: [arm], pb: ['Torso', 'Head', 'ArmL', 'LegL', 'LegR'] })];
      if (!bad.length) break;
    }
    return { dad, dan, H, arm };
  };
  // ---- cling under a branch by both hands (line 41)
  SET.cling = (id, br, u, t, o = {}) => {
    const dir = br.dir, side = v3(-dir.z, 0, dir.x), up = v3(0, 1, 0);
    const ch = E.S(id, v3(0, 0, 0), ryFacing(side), { t, face: o.face || 'terror', calm: true });
    const sw = Math.sin(t * 1.4 + ch.ph * 5);
    aimJ(id, 'ArmL', 3.08, 0, 0.12); aimJ(id, 'ArmR', 3.08, 0, -0.12);
    aimJ(id, 'LegL', 0.22 + 0.12 * sw, 0, -0.05); aimJ(id, 'LegR', -0.1 - 0.12 * sw, 0, 0.05);
    rotJ(ch, 'Head', -0.3); rotJ(ch, 'Torso', 0.03 * sw);
    ch.g.updateMatrixWorld(true);
    const hm = SET.hand(id, 'ArmL').add(SET.hand(id, 'ArmR')).multiplyScalar(0.5);
    const target = br.at(u).setY(br.top - br.h - 0.03);
    ch.g.position.add(target.sub(hm)); ch.g.updateMatrixWorld(true);
    return ch;
  };
  // ---- falling: tumbling with the arms up (c = body centre)
  SET.tumble = (id, c, t, o = {}) => {
    const ch = E.S(id, v3(0, 0, 0), o.ry ?? 0, { t, face: o.face || 'terror', calm: true, fall: 1 });
    const r = o.reach ?? 1, w = Math.sin(t * 5.3 + ch.ph * 4) * 0.12;
    aimJ(id, 'ArmL', 2.55 + w, 0, -0.55 * r); aimJ(id, 'ArmR', 2.55 - w, 0, 0.55 * r);
    const spin = (o.spin ?? 0.6) * t, tilt = o.tilt ?? (0.35 + 0.25 * Math.sin(t * 0.9 + ch.ph));
    ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(tilt, (o.ry ?? 0) + spin, 0.2 * Math.sin(t * 0.7), 'YXZ'));
    ch.g.updateMatrixWorld(true); const tc = ch.P.Torso.getWorldPosition(v3(0, 0, 0));
    ch.g.position.add(c.clone().sub(tc)); ch.g.updateMatrixWorld(true);
    return ch;
  };
  // ---- lie face up (o.down: face down) along dir (head toward +dir), the torso centre at c. The engine's lie option always lies
  // along world Z (its Euler order ignores the heading), so this sets the body's frame itself. Arms / legs: the lie pose (flat).
  SET.lieAlong = (id, c, dir, t, o = {}) => {
    dir = dir.clone().setY(0).normalize(); const ch = E.S(id, v3(0, 0, 0), 0, { t, lie: 1, face: o.face, calm: true });
    const up = v3(0, o.down ? -1 : 1, 0), Z = up.clone().multiplyScalar(-1), X = v3().crossVectors(dir, Z);
    ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, dir, Z));
    ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true); const tc = ch.P.Torso.getWorldPosition(v3(0, 0, 0));
    ch.g.position.copy(c).sub(tc); ch.g.updateMatrixWorld(true); return ch; };
  // ---- arm IK without the kit reach's inward tilt: swing (about the joint's X) + raise (Z), so the arm block's inner face stays
  // on the shoulder plane for forward / up / down targets (no arm through its own head or torso). Returns the hand end.
  SET.reach2 = (id, k, target, it = 3) => {
    const ch = CH[id], J = ch.P[k], sg = k === 'ArmR' ? 1 : -1;
    for (let n = 0; n < it; n++) { ch.g.updateMatrixWorld(true);
      const O = J.parent.localToWorld(ch.base[k].clone().add(v3(0.5 * sg, 0, 0)));
      const pq = J.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), d = target.clone().sub(O).applyQuaternion(pq).normalize();
      const b = Math.asin(Math.max(-1, Math.min(1, d.x))), cb = Math.max(1e-4, Math.cos(b)), a = Math.atan2(-d.z / cb, -d.y / cb);
      SET.aim(id, k, a, 0, b); }
    const A0 = J.rotation.x, B0 = J.rotation.z;
    // refine numerically (the joint pivots at the shoulder, not at the block's centre line, and SET.aim shifts side raises):
    // Newton steps on (a, b) so the hand end lies on the ray from the block centre toward the target
    SET.aim(id, k, 0, 0, 0); ch.g.updateMatrixWorld(true); const o = J.localToWorld(v3(0.5 * sg, 0, 0)), L = SET.hand(id, k).distanceTo(o);
    const goal = o.clone().add(target.clone().sub(o).normalize().multiplyScalar(L));
    const err = (a, b) => { SET.aim(id, k, a, 0, b); return goal.clone().sub(SET.hand(id, k)); };
    let a = A0, b = B0;
    for (let n = 0; n < 12; n++) { const e0 = err(a, b); if (e0.length() < 1e-4) break; const h = 1e-3;
      const ea = err(a + h, b).sub(e0).divideScalar(h), eb = err(a, b + h).sub(e0).divideScalar(h);
      // least squares 2x2: [ea eb] [da db]^T = -e0
      const A11 = ea.dot(ea), A12 = ea.dot(eb), A22 = eb.dot(eb), r1 = -ea.dot(e0), r2 = -eb.dot(e0), det = A11 * A22 - A12 * A12;
      if (Math.abs(det) < 1e-12) break; a += (A22 * r1 - A12 * r2) / det; b += (A11 * r2 - A12 * r1) / det; }
    SET.aim(id, k, a, 0, b); return SET.hand(id, k); };
  // ---- caught by several people, crowd-surf style ("hands caught me. Dozens of them."): id lies face up along dir (head toward
  // +dir) ABOVE the catchers' heads, on their raised hands. Two rows of catchers, one each side of the body line at lateral
  // o.lat (0.9: their heads stay outside the body's footprint), facing along the line (alternating), spaced o.sp along it. Each
  // catcher's inner arm goes up to just under his back (the hand end touches it), the outer arm reaches up beside him. His back
  // height = the lowest catcher's straight-up reach, so every inner hand touches (taller ones tilt the arm). o: { lift 0..1
  // (0 = he is o.drop higher, still falling: all arms reach up at him), drop, face, cf, lat, sp, check }. Returns { y (his back),
  // clash }
  SET.catchBy = (id, c, dir, catchers, t, o = {}) => { const LAT = 1.05, SP = 1.05;   // rows 1.05 each side, 1.05 apart: the two rows' inner arms never cross (checked, cast2 sweep)
    dir = dir.clone().setY(0).normalize(); const side = v3(-dir.z, 0, dir.x), up = v3(0, 1, 0), lift = o.lift ?? 1;
    const ch = CH[id], n = catchers.length, nA = Math.ceil(n / 2), lat = o.lat ?? LAT, sp = o.sp ?? SP, ps = [];
    catchers.forEach((cid, j) => { const A = j < nA, k = A ? j : j - nA, m = A ? nA : n - nA, s = A ? -1 : 1;
      const along = (k - (m - 1) / 2) * sp + (A ? 0 : sp * 0.5) - 0.35 * ch.sc;
      const p = c.clone().addScaledVector(dir, along).addScaledVector(side, s * lat).setY(c.y);
      const fd = o.fd ?? 1;   // all face along the line (toward his head), like a queue passing him along
      ps.push({ cid, p, s, along, inner: (s < 0) === (fd > 0) ? 'ArmR' : 'ArmL' });
      E.S(cid, p, ryFacing(dir.clone().multiplyScalar(fd)), { t: t + j * 0.7, face: o.cf || 'happy', calm: true, nostance: true, headX: -0.25 }); });
    // inner arm hand end straight above its shoulder; the lowest one sets his back height
    let yb = Infinity;
    ps.forEach(q => { const cc = CH[q.cid]; SET.aim(q.cid, q.inner, PI, 0, 0); yb = Math.min(yb, SET.hand(q.cid, q.inner).y); });
    const yBack = (o.y ?? yb) - 0.005, drop = (o.drop ?? 2.5) * (1 - lift);
    const vic = SET.lieAlong(id, c.clone().setY(yBack + 0.5 * ch.sc + drop), dir, t, { face: o.face || 'terror' });
    const fl = Math.sin(t * 6 + 1) * 0.15 * (1 - lift);
    aimJ(id, 'ArmL', 1.5 + fl, 0, 0); aimJ(id, 'ArmR', 1.5 - fl, 0, 0); aimJ(id, 'LegL', 0.22, 0, -0.03); aimJ(id, 'LegR', 0.1, 0, 0.03);
    vic.g.updateMatrixWorld(true);
    ps.forEach((q, j) => { const cc = CH[q.cid], outer = q.inner === 'ArmL' ? 'ArmR' : 'ArmL', w = Math.sin(t * 2.2 + j) * 0.04;
      SET.aim(q.cid, q.inner, PI, 0, 0); SET.aim(q.cid, outer, PI, 0, 0); cc.g.updateMatrixWorld(true);
      const J = cc.P[q.inner].localToWorld(v3(q.inner === 'ArmR' ? 0.5 : -0.5, 0, 0)), Jo = cc.P[outer].localToWorld(v3(outer === 'ArmR' ? 0.5 : -0.5, 0, 0));
      // inner hand: under his back at this catcher's 'along' (lateral ~0.26 from the line), or up at him while he falls
      // the arm is rigid: tilt it along the body line (alternating) so the hand end is exactly at his back's height
      // (the block's end face is 1 stud wide: tilted by th its leading corner rises 0.5 * sc * sin th above the end point)
      // tilt the straight-up inner arm toward the line (away from its own head: with the arm up, ArmR z > 0 / ArmL z < 0 lean it to that side) until
      // the top of the arm block is just under his back (bisection on the real box), a slight forward swing for life
      const Y = yBack + drop - 0.006, zs = q.inner === 'ArmR' ? 1 : -1, ax = PI - 0.08 + w;
      SET.aim(q.cid, q.inner, ax, 0, 0);
      if (SET.partTop(q.cid, q.inner) > Y) { let lo = 0, hi = 1.4;
        for (let n = 0; n < 22; n++) { const m = (lo + hi) / 2; SET.aim(q.cid, q.inner, ax, 0, zs * m); if (SET.partTop(q.cid, q.inner) > Y) lo = m; else hi = m; }
        SET.aim(q.cid, q.inner, ax, 0, zs * hi); }
      // outer hand: reaching up beside him
      SET.reach2(q.cid, outer, Jo.clone().addScaledVector(side, q.s * 0.25).addScaledVector(dir, w).add(v3(0, 2, 0))); });
    const clash = o.check ? [...catchers.flatMap(k => [...SET.clash(id, k), ...SET.selfClash(k)]), ...catchers.flatMap((a, i) => catchers.slice(i + 1).flatMap(b => SET.clash(a, b)))] : null;
    return { y: yBack, clash, ps };
  };
  // ---- hug: big hugs small; small faces big
  // Two rigs, both searched clash-free on the real boxes (cast/hugA.js, hugB.js; SET.clash tol 0.005 + selfClash):
  //   standing (Mom + Daniel): his arms up round her neck, her hands at his waist;
  //   o.lift (Mom + Mia; o.kneel is an alias): Mom lifts her (feet 0.6 off the floor), Mia's arms round her neck, Mom's hands
  //   under her arms / at her waist. Kneeling was not clash-free (crouch legs through the child), so it lifts instead.
  // o: { bf, sf (faces), lift (true / metres), check } ; returns { clash, small position }
  const HUG = { stand: { D: 0.7, hy: 0.9, sax: 2.7, saz: 0.4, blat: 0.9, bdep: 0, bh: -0.75, lift: 0 },
    lift: { D: 0.6, hy: 0.9, sax: 2.45, saz: 0.55, blat: 0.6, bdep: 0, bh: -0.5, lift: 0.6 } };
  SET.hug = (big, small, p, ry, t, o = {}) => {
    const B = CH[big], Sm = CH[small], fwd = fwdOf(ry), side = v3(Math.cos(ry), 0, -Math.sin(ry));
    const q = { ...((o.lift || o.kneel) ? HUG.lift : HUG.stand), ...(o.q || {}) }, sw = Math.sin(t * 1.7) * 0.02;
    E.S(big, p, ry, { t, face: o.bf || 'cry_smile', calm: true, nostance: true, headX: 0.12 });
    const sp = p.clone().addScaledVector(fwd, q.D).setY(p.y + (typeof o.lift === 'number' ? o.lift : q.lift));
    E.S(small, sp, ry + PI, { t: t + 0.5, face: o.sf || 'tears', calm: true, nostance: true, headY: q.hy });
    SET.aim(small, 'ArmL', q.sax + sw, 0, -q.saz); SET.aim(small, 'ArmR', q.sax - sw, 0, q.saz);
    if (q.lift) { SET.aim(small, 'LegL', 0.15, 0, -0.06); SET.aim(small, 'LegR', -0.05, 0, 0.06); }
    Sm.g.updateMatrixWorld(true); const st = Sm.P.Torso.getWorldPosition(v3(0, 0, 0));
    for (const [k, sg] of [['ArmL', -1], ['ArmR', 1]]) SET.reach(big, k, st.clone().addScaledVector(side, sg * q.blat).addScaledVector(fwd, q.bdep).setY(st.y + q.bh));
    const clash = o.check ? [...SET.clash(big, small, { tol: 0.005 }), ...SET.selfClash(big), ...SET.selfClash(small)] : null;
    return { clash, sp };
  };
  // ---- Dad's exhaustion: trembling arms, head sagging (on top of any pose; does not move a held hand much: 0.02 rad)
  SET.tired = (id, k, t) => { const ch = CH[id], tr = Math.sin(t * 41 + ch.ph * 7) * 0.022 * k, tr2 = Math.sin(t * 37 + 1.3) * 0.018 * k;
    rotJ(ch, 'ArmL', tr, 0, tr2); rotJ(ch, 'ArmR', -tr2, 0, tr); rotJ(ch, 'Torso', 0.004 * k * Math.sin(t * 29), 0, 0);
    rotJ(ch, 'Head', -0.16 * k - 0.06 * k * Math.max(0, Math.sin(t * 0.8))); return ch; };
  // the exhausted face over time: mostly lids half shut, sometimes almost shut, a full close every few seconds
  SET.tiredFace = (t, k = 1) => { const x = (t * 0.55) % 3.1; if (k > 0.7 && x > 2.6 && x < 2.95) return 'closed'; if (x > 1.9 && x < 2.6) return k > 0.4 ? 'tired2' : 'tired'; return 'tired'; };
  return ST;
}
