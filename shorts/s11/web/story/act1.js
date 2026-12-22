// s11 "Rainy Mia" - ACT 1: lines 0-12 (the rule: cry and a little cloud rains on you, only on you; the four gags; Daniel, the
// driest kid in town; Mia who cries at everything, her duck umbrella, "Rainy Mia", "Brave kids don't rain"; the bike, the knee,
// and the first time she holds it in).
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } })
// Staging: docs/STAGING.md (ACT 1 #1-#12 and #13), docs/ASSETS.md sections 5-6. Style: r8 (fov 85, eased beats on words, drift,
// a few dissolves inside moves, crash-ins on two peak beats, no 2D graphics, no shake here: the film's one shake is act 3's).
//
// SELF-CONTAINED: when this was written the #11 sets (rm_* models, the cry-cloud code in sets.js, the gag sets, Kyle) did not
// exist yet, so everything act 1 needs that is not in s8's sets.js is built HERE in code and is FRAME-GATED (drawn only in a
// frame where one of this act's shots called show(o)): the cry clouds + rain + puddles, umbrellas (the yellow duck umbrella),
// the wedding, the onion stand, the bleachers + thunder, the mall, the radio, the TV ad, the knee scrape, the costume shells
// (jerseys, raincoat, wedding clothes) and this act's own extras (a1* characters). Real sets/props win when sets.js provides
// them later: SET.cloud (a cry-cloud factory with the same call shape) is used instead of the local one if it exists.
// Pockets (world): WED (-160, 0, -160), FARM (-160, 0, 160), BL (160, 0, 160), MALL (330, 0, 170); the town is s8's (street
// along +Z at x 0, sidewalks x +-4, z 30-96); the living room is FRAMES.LIV.
import * as SETS from './sets.js';

const A1_GLB = ['cl_bike', 'cl_bike_down', 'bt2_knife', 'bt2_guard_cap', 'gt_juice_box', 'fs_stall', 'st_crates', 'dog', 'st_hedge', 'nt_oak', 'nt_bush_round'];
// extras: kid (0), wedding (couple + guests, reused as the walkers of line 4), onion farmer, Kyle + team, fans, mall kid + guard, two kids
const AV = { kid0: 'av_crowd_09', groom: 'av_crowd_04', bride: 'av_crowd_06', g0: 'av_crowd_02', g1: 'av_crowd_12', g2: 'av_crowd_22', g3: 'av_crowd_28',
  g4: 'av_crowd_36', g5: 'av_crowd_41', farm: 'av_crowd_15', kyle: 'av2_friend', r0: 'av_crowd_03', r1: 'av_crowd_13', r2: 'av_crowd_18', r3: 'av_crowd_23',
  r4: 'av_crowd_29', b0: 'av_crowd_00', b1: 'av_crowd_11', b2: 'av_crowd_14', b3: 'av_crowd_30', lost: 'av_crowd_17', guard: 'av_crowd_20',
  k1: 'av_crowd_01', k2: 'av_crowd_07' };
try { for (const n of A1_GLB) if (!SETS.ASSETS.includes(n)) SETS.ASSETS.push(n);
  for (const n of Object.values(AV)) if (!SETS.RBX_ASSETS.includes(n)) SETS.RBX_ASSETS.push(n); } catch (e) { console.warn('act1: could not extend the asset lists', e); }

export default function act1(E) {
  const { THREE, v3, PI, S, look, cam, CH, SET, wd, clamp, lerp, ease, seg, spr, FRAMES, G, RBX, place, world, scene, canvasTex,
    makeChar, LOOKS, hash, tagIs, subT, CUR, face2, resetChar, B: BT } = E;
  const shots = {}, sub = {};

  // ===================================================================================== gating, helpers
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); scene.add(L); return L; };
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const mesh = (geo, mat, parent, pos = [0, 0, 0], rot = [0, 0, 0], shadow = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = shadow; m.receiveShadow = true; parent.add(m); return m; };
  const box = (parent, w, h, d, x, y, z, mat, ry = 0, shadow = true) => mesh(new THREE.BoxGeometry(w, h, d), mat, parent, [x, y, z], [0, ry, 0], shadow);
  const grp = (pos, parent = world) => { const g = new THREE.Group(); g.position.copy(pos); parent.add(g); return gate(g); };
  const PL = (n, parent, x, y, z, ry = 0, s = 1, rc = null) => (G[n] ? place(n, v3(x, y, z), ry, s, rc, { parent, clone: !!rc, shadow: true }) : null);
  const LK = (n, fb = 'day') => (LOOKS[n] ? n : fb);
  const FC = n => n;                                   // every f_c_* face exists in faces/ (see scene.js FACE_PNG)
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const faceTo = (from, to) => face2(from, to) + PI;  // ry that makes a character (facing local -Z) look at `to`
  const camRY = (aDeg, turn = 0) => aDeg * PI / 180 + PI + turn;   // ry that faces a sub-shot camera at azimuth a

  // frames (pockets); the town is at the origin, the living room is sets.js's
  FRAMES.A1WED = v3(-160, 0, -160); FRAMES.A1FARM = v3(-160, 0, 160); FRAMES.A1BL = v3(160, 0, 160); FRAMES.A1MALL = v3(330, 0, 170);
  const LIV = FRAMES.LIV || v3(420, 0, 0);
  const F = (fr, x, y, z) => v3(fr.x + x, fr.y + y, fr.z + z);
  const WED = FRAMES.A1WED, FARM = FRAMES.A1FARM, BL = FRAMES.A1BL, MALL = FRAMES.A1MALL;
  const T = (x, y, z) => v3(x, y, z), LV = (x, y, z) => F(LIV, x, y, z);

  // looks: bright soft desaturated daylight (LOOK_R8); the gag pockets use sets.js's 'day', the rooms 'a1day'
  if (!LOOKS.a1mall) LOOKS.a1mall = { ...(LOOKS.a1day || LOOKS.day), indoor: true };

  // ===================================================================================== cast (act-local extras)
  const SCALE = { mia: 0.82, a1kyle: 1.08, a1kid0: 0.78, a1lost: 0.8, a1k1: 0.8, a1k2: 0.8 };
  const ids = {};
  for (const [k, av] of Object.entries(AV)) { const id = 'a1' + k; if (RBX[av] && !CH[id]) makeChar(id, { av }); if (CH[id]) ids[k] = id; }
  const has = id => !!CH[id];
  // S with the act's per-character scale (resetChar sets scale 1 every frame); Mia is 6 now (x0.82) unless sets.js says otherwise
  const sc = id => (id === 'mia' ? (SET.miaScale ?? SCALE.mia) : SCALE[id] ?? 1);
  const put = (id, p, ry, o = {}) => { if (!has(id)) return null; const ch = S(id, p, ry, o); ch.g.scale.setScalar(sc(id)); return ch; };
  // walking with the stride locked to the ground at this scale
  const walkTo = (id, a, b, u, t, o = {}) => { const pos = a.clone().lerp(b, u), dist = Math.hypot(b.x - a.x, b.z - a.z) * u / sc(id);
    return put(id, pos, faceTo(a, b), { walk: t * 9, dist, amp: 0.75, t, ...o }); };
  // a joint set outright (after S): x forward, z sideways (ArmR z > 0 = out), with aim()'s shoulder pivot
  const limb = (id, k, x, y = 0, z = 0) => { const ch = CH[id]; if (!ch) return; const P = ch.P[k]; P.quaternion.setFromEuler(new THREE.Euler(x, y, z));
    P.position.copy(ch.base[k]); if (z && /Arm/.test(k)) { const sx = k === 'ArmR' ? 0.3 : -0.3, sy = 0.1, c = Math.cos(z), s = Math.sin(z); P.position.x += sx - (sx * c - sy * s); P.position.y += sy - (sx * s + sy * c); } };
  const addRot = (id, k, x, y = 0, z = 0) => { const ch = CH[id]; if (ch) ch.P[k].quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(x, y, z))); };
  // measured points on a character (joint-local, from the meshes' bounding boxes at rest): the arm ends and the head top
  const PTS = {};
  const firstMesh = o => { let r = null; o.traverse(n => { if (!r && n.isMesh) r = n; }); return r; };
  const ptOf = (id, k, which) => {
    const key = id + k + which; if (PTS[key]) return PTS[key];
    const ch = CH[id]; resetChar(ch); ch.g.updateMatrixWorld(true);
    const J = ch.P[k], m = k === 'Head' ? ch.P.HeadMesh : firstMesh(J); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
    const p = which === 'top' ? v3((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2) : which === 'knee' ? v3((bb.min.x + bb.max.x) / 2, (bb.min.y + bb.max.y) / 2, bb.min.z)
      : v3((bb.min.x + bb.max.x) / 2, bb.min.y, (bb.min.z + bb.max.z) / 2);
    m.localToWorld(p); J.worldToLocal(p); return (PTS[key] = p);
  };
  const W = (id, k, which) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[k].localToWorld(ptOf(id, k, which).clone()); };
  const hand = (id, side = 'R') => W(id, 'Arm' + side, 'end');
  const headTop = id => W(id, 'Head', 'top').add(v3(0, 0.12 * sc(id), 0));   // + hair
  // drop / lift a posed character so the lowest point of the given parts touches y (sitting on the ground: the legs; on a seat: the torso)
  const _bx = new THREE.Box3();
  const groundTo = (id, y, parts = ['LegL', 'LegR']) => { const ch = CH[id]; if (!ch) return; ch.g.updateMatrixWorld(true); let mn = 1e9;
    for (const k of parts) { const m = k === 'Torso' ? firstMesh(ch.P.Torso) : firstMesh(ch.P[k]); _bx.setFromObject(m); mn = Math.min(mn, _bx.min.y); }
    ch.g.position.y += y - mn; ch.g.updateMatrixWorld(true); };
  const hideAcc = (id, re) => { if (CH[id]) CH[id].g.traverse(n => { if (n.isMesh && re.test(n.name)) n.visible = false; }); };

  // costume shells (s8's bathrobe method): boxes on the torso / arm joints (R6 stud units)
  const shell = (id, color, o = {}) => {
    const ch = CH[id]; if (!ch) return; const m = M(color, { roughness: 0.9 }), T0 = ch.P.Torso;
    mesh(new THREE.BoxGeometry(2.1, 2.06, 1.1), m, T0, [0, 0.02, 0]);
    if (o.num) { const nm = M(0xf4f4f0); for (const z of [-0.56, 0.56]) { box(T0, 0.16, 0.9, 0.02, -0.12, 0.05, z, nm); box(T0, 0.5, 0.14, 0.02, 0.05, 0.43, z, nm); } }   // a white "7"
    if (o.arms !== false) for (const a of ['ArmL', 'ArmR']) { const am = firstMesh(ch.P[a]); am.geometry.computeBoundingBox(); const bb = am.geometry.boundingBox;
      const top = v3(0, bb.max.y, 0); am.localToWorld(top); ch.P[a].worldToLocal(top); const len = o.sleeve ?? 0.95;
      mesh(new THREE.BoxGeometry(1.1, len, 1.1), m, ch.P[a], [0, top.y - len / 2 + 0.02, 0]); if (o.stripe) box(ch.P[a], 1.12, 0.14, 1.12, 0, top.y - len + 0.1, 0, M(o.stripe)); }
    if (o.hood) { const H = ch.P.Head, hb = ptOf(id, 'Head', 'top'); const y0 = hb.y;
      box(H, 1.5, 0.14, 1.35, 0, y0 + 0.1, 0.05, m); box(H, 1.5, 1.25, 0.14, 0, y0 - 0.5, 0.66, m); box(H, 0.14, 1.25, 1.3, 0.72, y0 - 0.5, 0.05, m); box(H, 0.14, 1.25, 1.3, -0.72, y0 - 0.5, 0.05, m); }
    if (o.skirt) mesh(new THREE.CylinderGeometry(1.0, 1.75, 2.25, 20, 1, true), M(color, { side: THREE.DoubleSide }), T0, [0, -2.05, 0]);
    if (o.veil) box(ch.P.Head, 1.3, 1.4, 0.06, 0, ptOf(id, 'Head', 'top').y - 0.6, 0.72, M(0xf6f4ee, { transparent: true, opacity: 0.85 }));
    if (o.bow) box(T0, 0.5, 0.22, 0.05, 0, 0.82, -0.58, M(o.bow));
  };
  if (has('a1groom')) { shell('a1groom', 0x2b2f3a, { bow: 0xf2f2ee }); }
  if (has('a1bride')) { shell('a1bride', 0xf4f1ea, { skirt: true, veil: true, sleeve: 0.5 }); hideAcc('a1bride', /Hat|Cap/i); }
  if (has('a1farm')) { shell('a1farm', 0xf2c62a, { hood: true }); hideAcc('a1farm', /Accessory|Hat|Hair/i); }
  if (has('a1kyle')) { shell('a1kyle', 0xb8282c, { num: true, stripe: 0xf4f4f0, sleeve: 0.6 }); hideAcc('a1kyle', /glass/i); }
  for (const k of ['r0', 'r1', 'r2', 'r3', 'r4']) if (ids[k]) shell(ids[k], 0xb8282c, { stripe: 0xf4f4f0, sleeve: 0.6 });
  for (const k of ['b0', 'b1', 'b2', 'b3']) if (ids[k]) shell(ids[k], 0x2a5aa8, { stripe: 0xf4f4f0, sleeve: 0.6 });
  if (has('a1guard')) { shell('a1guard', 0x2e3e5c, { sleeve: 1.9 }); hideAcc('a1guard', /Accessory|Hat|Hair/i);
    if (G.bt2_guard_cap) { const cp = G.bt2_guard_cap.scene.clone(true); const H = CH.a1guard.P.Head, top = ptOf('a1guard', 'Head', 'top'); cp.scale.setScalar(2.05); cp.position.set(0, top.y - 0.12, 0.05); cp.rotation.y = PI; H.add(cp); cp.traverse(n => { if (n.isMesh) n.castShadow = true; }); } }

  // ===================================================================================== the cry cloud (ASSETS 6.1)
  // cloud(kind): S small (1.6 wide), B big downpour, T thunder (5.5 wide, dark). set({ x, z, base, k, rain, floor, t0, puddle })
  // k = 0..1 size (forming / fading), rain 0..1, floor(x, z) = the rain floor (heads, shoulders, canopies, seats, ground).
  const cloudM = M(0xb4bcc6, { roughness: 1, emissive: 0x3a4048, emissiveIntensity: 0.25 }), thunderM = M(0x646c78, { roughness: 1, emissive: 0x1a1e24, emissiveIntensity: 0.3 });
  const rainM = new THREE.MeshBasicMaterial({ color: 0xdfe9f5, transparent: true, opacity: 0.45, depthWrite: false });
  const puddleM = new THREE.MeshStandardMaterial({ color: 0x6a7684, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  const ringM = new THREE.MeshBasicMaterial({ color: 0xe6eef8, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const puffGeo = new THREE.IcosahedronGeometry(1, 3), streakGeo = new THREE.BoxGeometry(0.013, 0.3, 0.013), _m4 = new THREE.Matrix4(), _q0 = new THREE.Quaternion(), _s1 = v3(1, 1, 1), _s0 = v3(0, 0, 0);
  const CK = { S: { w: 1.0, n: 140, r: 0.62, spd: 9 }, B: { w: 1.35, n: 340, r: 0.85, spd: 10 }, T: { w: 3.2, n: 900, r: 2.5, spd: 11 } };
  const PUFFS = [[0, 0.42, 0, 0.5], [0.5, 0.32, 0.05, 0.4], [-0.52, 0.33, -0.02, 0.42], [0.22, 0.62, -0.12, 0.38], [-0.24, 0.6, 0.14, 0.36], [0.85, 0.24, -0.06, 0.28],
    [-0.86, 0.25, 0.04, 0.29], [0.05, 0.36, 0.36, 0.34], [0.0, 0.34, -0.36, 0.34], [0.5, 0.42, 0.32, 0.27], [-0.48, 0.45, -0.3, 0.28]];
  const makeCloud = kind => {
    const c = CK[kind], g = gate(new THREE.Group()); world.add(g); const body = new THREE.Group(); g.add(body);
    g.name = kind === 'T' ? 'thunder_cloud' : 'cry_cloud'; g.userData.cryCloud = { who: kind === 'T' ? 'thunder' : 'far', rain: 1 };   // cues.js reads these
    for (const [x, y, z, r] of PUFFS) { const m = mesh(puffGeo, kind === 'T' ? thunderM : cloudM, body, [x * c.w, y * c.w, z * c.w], [0, 0, 0], true); m.scale.set(r * c.w, r * c.w * 0.82, r * c.w); }
    if (kind === 'T') for (let k = 0; k < 6; k++) { const m = mesh(puffGeo, thunderM, body, [(-1.6 + k * 0.64) * 1.1, 0.25, (k % 2 ? 0.5 : -0.45)], [0, 0, 0], true); m.scale.set(0.9, 0.62, 0.9); }
    const rain = new THREE.InstancedMesh(streakGeo, rainM, c.n); rain.frustumCulled = false; gate(rain); world.add(rain);
    const pud = gate(mesh(new THREE.CircleGeometry(1, 40), puddleM, world, [0, 0, 0], [-PI / 2, 0, 0], false));
    const rings = [0, 1, 2, 3, 4].map(() => gate(mesh(new THREE.RingGeometry(0.88, 1, 32), ringM, world, [0, 0, 0], [-PI / 2, 0, 0], false)));
    let bolt = null;
    if (kind === 'T') { const pts = [[0, 0], [0.35, -0.6], [-0.1, -1.1], [0.4, -1.8], [0.0, -2.3], [0.3, -2.9]].map(([x, y]) => v3(x, y, 0));
      bolt = gate(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.01), 24, 0.06, 6), new THREE.MeshBasicMaterial({ color: 0xfff6c8 }))); world.add(bolt); }
    const flash = kind === 'T' ? glight(new THREE.PointLight(0xe8f0ff, 0, 14, 1.2)) : null;
    const o = { kind, c, g, body, rain, pud, rings, bolt, flash };
    // x, z: centre; base: the cloud's bottom y; k: size 0..1; rain: 0..1; floor(x, z); pud: [x, z, radius, y] or null
    o.set = ({ x, z, base, k = 1, rainK = 1, floor = () => 0, pud = null, t = E.T, bolt: bk = 0, drips = null, who = null }) => {
      if (k <= 0.01) return o;
      g.userData.cryCloud.rain = clamp(k * 1.3) * rainK * (kind === 'S' ? 1 : 1.8); if (who) g.userData.cryCloud.who = who;
      show(g); g.position.set(x, base + 0.04 * Math.sin(t * 1.3 + x), z); body.scale.setScalar(k);
      body.rotation.y = 0.15 * Math.sin(t * 0.3 + z);
      // rain: deterministic streaks in the column; each falls from the cloud base to its own floor
      const n = Math.round(c.n * clamp(rainK) * clamp(k * 1.3)); show(rain);
      for (let j = 0; j < c.n; j++) {
        if (j >= n) { _m4.compose(g.position, _q0, _s0); rain.setMatrixAt(j, _m4); continue; }
        const a = hash(j, 11) * 2 * PI, rr = c.r * k * Math.sqrt(hash(j, 13)), px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
        const top = base + 0.05, fl = floor(px, pz), H = Math.max(0.05, top - fl), spd = c.spd * (0.85 + 0.3 * hash(j, 17));
        const y = top - ((t * spd + hash(j, 19) * 50) % H);
        _m4.compose(v3(px, y + 0.17, pz), _q0, y < fl + 0.02 ? _s0 : _s1); rain.setMatrixAt(j, _m4);
      }
      // drips off an umbrella rim: [cx, cz, rimR, rimY, groundY]
      if (drips) { const [cx, cz, R, ry, gy0] = drips, nd = Math.min(32, c.n - n);
        for (let q = 0; q < nd; q++) { const j = n + q, a = q / nd * 2 * PI + 0.1, Hh = Math.max(0.05, ry - gy0), y = ry - ((t * 6 + hash(j, 23) * 9) % Hh);
          _m4.compose(v3(cx + Math.cos(a) * R * 1.02, y - 0.12, cz + Math.sin(a) * R * 1.02), _q0, _s1); rain.setMatrixAt(j, _m4); } }
      rain.instanceMatrix.needsUpdate = true;
      if (pud && pud[2] > 0.01) { show(pud && o.pud); o.pud.position.set(pud[0], pud[3] ?? 0.012, pud[1]); o.pud.scale.setScalar(pud[2]);
        rings.forEach((m, q) => { const per = 0.9, ph = ((t + q * 0.19 + hash(q, 31)) % per) / per, a = hash(q + Math.floor((t + q * 0.19 + hash(q, 31)) / per) * 7, 41) * 2 * PI, rr = pud[2] * 0.6 * hash(q, 43);
          show(m); m.position.set(pud[0] + Math.cos(a) * rr, (pud[3] ?? 0.012) + 0.004, pud[1] + Math.sin(a) * rr); m.scale.setScalar(0.03 + 0.22 * ph * Math.min(1, pud[2])); m.material.opacity = 0.5 * (1 - ph); }); }
      if (bolt && bk > 0) { show(bolt); bolt.position.set(x + 0.4, base + 0.1, z + 0.3); bolt.scale.setScalar(Math.max(1, (base - fl0(floor, x, z)) / 2.9)); flash.position.set(x, base - 0.6, z + 1.2); flash.intensity = 8 * bk; }
      return o;
    };
    return o;
  };
  const fl0 = (floor, x, z) => floor(x, z);
  // the rain floor over one person (local box: shoulders, head top), else the ground / given surface
  const bodyFloor = (id, ground = 0) => {
    if (!has(id) || !CH[id].g.visible) return () => ground;
    const ch = CH[id], s = sc(id) * (ch.sc / CH.dan.sc), top = headTop(id), p = ch.g.position, ry = ch.g.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
    const sh = top.y - 0.55 * s * 1.0;
    return (x, z) => { const dx = x - p.x, dz = z - p.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      if (Math.abs(lx) < 0.3 * s && Math.abs(lz) < 0.3 * s) return top.y;
      if (Math.abs(lx) < 0.95 * s && Math.abs(lz) < 0.32 * s) return sh;
      return ground; };
  };
  const anyFloor = (...fs) => (x, z) => Math.max(...fs.map(f => f(x, z)));
  // a person's cry cloud over their head (base = head top + 1.1, a little lag), with a growing puddle at the feet
  const CL = {};
  const cloudFor = (key, kind = 'S') => (CL[key] = CL[key] || makeCloud(kind));
  const cryOn = (key, id, o = {}) => {
    if (!has(id)) return null; const c = cloudFor(key + (o.kind || 'S'), o.kind || 'S'), top = headTop(id), p = CH[id].g.position;
    const lag = o.lag ?? 0.06, base = Math.max(o.minBase ?? 0, top.y + (o.above ?? 1.1));
    const floor = o.floor || anyFloor(bodyFloor(id, o.ground ?? p.y), o.extra || (() => -1));
    return c.set({ x: p.x + (o.dx ?? 0) - lag * Math.sin(E.T * 0.8), z: p.z + (o.dz ?? 0), base, k: o.k ?? 1, rainK: o.rain ?? 1, floor,
      who: id === 'a1kyle' ? 'kyle' : id, pud: o.pud === false ? null : [p.x + (o.pdx ?? 0), p.z + (o.pdz ?? 0), o.pr ?? 0.55, (o.ground ?? p.y) + 0.012], drips: o.drips || null, bolt: o.bolt || 0 });
  };

  // ===================================================================================== umbrellas (rigid; the duck one is Mia's)
  const mkUmb = (col, duck = false) => {
    const g = gate(new THREE.Group()); g.name = duck ? 'duck_umbrella' : 'umbrella'; world.add(g); const cm = M(col, { roughness: 0.6, side: THREE.DoubleSide }), dk = M(0x2a2a2e, { roughness: 0.5 });
    const open = new THREE.Group(); g.add(open);
    const can = mesh(new THREE.ConeGeometry(1.0, 0.42, 8, 1, true), cm, open, [0, 0, 0]); can.name = 'Canopy';
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 2 * PI; mesh(new THREE.SphereGeometry(0.035, 8, 6), dk, open, [Math.sin(a) * 0.93, -0.21, Math.cos(a) * 0.93]); }
    mesh(new THREE.SphereGeometry(0.05, 8, 6), dk, open, [0, 0.23, 0]);
    if (duck) { const yel = M(0xf6cc2a, { roughness: 0.55 }), org = M(0xf08a1c, { roughness: 0.5 }), blk = M(0x1a1a1a, { roughness: 0.3 });
      const hd = new THREE.Group(); hd.position.set(0, 0.32, 0.0); open.add(hd);
      mesh(new THREE.SphereGeometry(0.2, 16, 12), yel, hd, [0, 0.06, 0]); mesh(new THREE.ConeGeometry(0.07, 0.16, 10), org, hd, [0, 0.03, 0.24], [PI / 2, 0, 0]);
      for (const sx of [-0.08, 0.08]) mesh(new THREE.SphereGeometry(0.032, 8, 6), blk, hd, [sx, 0.12, 0.17]);
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 2 * PI; mesh(new THREE.SphereGeometry(0.04, 8, 6), org, open, [Math.sin(a) * 0.95, -0.2, Math.cos(a) * 0.95]); } }
    const shaft = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), dk, g, [0, 0.5, 0]);
    const handle = mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, PI), dk, g, [0.07, 0, 0], [0, 0, PI]);
    const closed = mesh(new THREE.ConeGeometry(0.1, 1.0, 8), cm, g, [0, 0.55, 0]);
    return { g, open, can, shaft, handle, closed, duck };
  };
  // hold at a person's hand, shaft vertical, canopy rim at rimY (open) or furled at the side (closed); returns the canopy floor
  const holdUmb = (U, id, o = {}) => {
    show(U.g); const h = hand(id, o.side || 'R'), s = o.s ?? sc(id) * 0.95;
    U.g.position.copy(h); U.g.rotation.set(o.tilt || 0, CH[id].g.rotation.y, 0); U.g.scale.setScalar(1);
    if (o.closed) { U.open.visible = false; U.shaft.visible = false; U.closed.visible = true; U.closed.scale.set(s, s * 0.78, s); U.closed.position.set(0, -0.37 * s, -0.1 * s); U.closed.rotation.set(PI - 0.26, 0, 0); U.handle.position.set(0.07, 0.02, 0); return () => -1; }
    U.open.visible = true; U.shaft.visible = true; U.closed.visible = false;
    const rimY = o.rimY, L = rimY + 0.21 * s - h.y; U.open.position.set(0, L, 0); U.open.scale.setScalar(s); U.shaft.scale.set(1, L + 0.21 * s, 1); U.shaft.position.set(0, (L + 0.21 * s) / 2, 0);
    U.handle.position.set(0.07, 0, 0);
    const cx = h.x, cz = h.z, R = 1.0 * s, top = rimY + 0.42 * s;
    U.floor = (x, z) => { const r = Math.hypot(x - cx, z - cz); return r < R ? top - (top - rimY) * (r / R) : -1; };
    U.drips = [cx, cz, R, rimY, o.ground ?? 0]; return U.floor;
  };
  const UMB = { mia: mkUmb(0xf2c62a, true), groom: mkUmb(0xf4f4f0), g: [0xd86a6a, 0x6a9ad8, 0x8ac46a, 0xe8b84a, 0xb88ad8, 0x5ac0c0].map(c => mkUmb(c)), dan: null };

  // ===================================================================================== the wedding (WED): arch, aisle, lawn
  const wed = grp(WED);
  { const wh = M(0xf4f2ec, { roughness: 0.6 }), fl = [0xf0b0c0, 0xffffff, 0xf6d070, 0xd890c8];
    for (const sx of [-1.3, 1.3]) box(wed, 0.18, 3.2, 0.18, sx, 1.6, -4.2, wh);
    mesh(new THREE.TorusGeometry(1.3, 0.1, 10, 32, PI), wh, wed, [0, 3.2, -4.2]);
    for (let k = 0; k < 22; k++) { const a = k / 21 * PI, r = 1.3; mesh(new THREE.SphereGeometry(0.12, 8, 6), M(fl[k % 4], { roughness: 0.7 }), wed, [Math.cos(a) * r, 3.2 + Math.sin(a) * r, -4.2 + (k % 2 ? 0.1 : -0.1)]); }
    const run = mesh(new THREE.PlaneGeometry(1.4, 14), M(0xf2ece0, { roughness: 0.9 }), wed, [0, 0.01, 2.4], [-PI / 2, 0, 0], false);
    for (const [x, z] of [[-6, -6], [6, -7], [-8, 4], [8, 5], [-4, -12], [5, -13], [0, -16]]) PL(x % 2 ? 'nt_oak' : 'nt_bush_round', wed, x, 0, z, x, x % 2 ? 1 : 1.4);
    for (let k = -3; k <= 3; k++) PL('st_hedge', wed, k * 2.4, 0, -7.5, 0, 1);
    // white folding chairs in rows (the guests stand at them: an outdoor standing ceremony would read as well, but chairs say "wedding")
    for (const z of [0.6, 2.6, 4.6]) for (const x of [-3.4, -2.0, 2.0, 3.4]) { const c = new THREE.Group(); c.position.set(x, 0, z + 0.55); wed.add(c);
      box(c, 0.6, 0.06, 0.55, 0, 0.62, 0, wh); box(c, 0.6, 0.6, 0.06, 0, 0.95, 0.27, wh); for (const [a, b] of [[-0.27, -0.24], [0.27, -0.24], [-0.27, 0.24], [0.27, 0.24]]) box(c, 0.05, 0.62, 0.05, a, 0.31, b, wh); } }
  const GUESTS = [['g0', -3.4, 0.6], ['g1', 2.0, 0.6], ['g2', -2.0, 2.6], ['g3', 3.4, 2.6], ['g4', -3.4, 4.6], ['g5', 2.0, 4.6]];
  const weddingStage = t => {
    show(wed); look(LK('day'), F(WED, 0, 0, -1));
    const gp = F(WED, -0.42, 0, -3.5), bp = F(WED, 0.42, 0, -3.5);
    put('a1groom', gp, PI - 0.3, { t, face: 'f_c_cry_smile', hold: 1.0, calm: true });
    put('a1bride', bp, PI + 0.3, { t, face: 'f_c_tears', calm: true, lookAt: CH.a1groom && CH.a1groom.g.position.clone().add(v3(0, 2.2, 0)), lookW: 0.5 });
    if (has('a1bride')) { limb('a1bride', 'ArmL', 0.5, 0, -0.1); limb('a1bride', 'ArmR', 0.5, 0, 0.1); }
    if (has('a1groom')) { const top = Math.max(headTop('a1groom').y, headTop('a1bride').y); const fl2 = holdUmb(UMB.groom, 'a1groom', { rimY: top + 0.12, s: 1.3 }); const c = cloudFor('wed1'), c2 = cloudFor('wed2');
      c.set({ x: gp.x - 0.1, z: gp.z, base: top + 1.25, floor: anyFloor(fl2, () => 0), pud: [gp.x + 0.4, gp.z, 0.9, 0.012], drips: UMB.groom.drips });
      c2.set({ x: bp.x + 0.2, z: bp.z - 0.1, base: top + 1.45, k: 0.85, floor: anyFloor(fl2, () => 0) }); }
    GUESTS.forEach(([k, x, z], q) => { const id = ids[k]; if (!id) return; const p = F(WED, x, 0, z);
      put(id, p, 0.08 * (q % 3 - 1), { t, face: q % 2 ? 'f_c_cry_smile' : 'f_c_tears', hold: 0.75, calm: true });
      if (q === 2) limb(id, 'ArmL', 2.0, 0, -0.25);    // dabbing an eye
      const U = UMB.g[q], fu = holdUmb(U, id, { rimY: headTop(id).y + 0.12 });
      if (q % 2 === 0) cryOn('wg' + q, id, { extra: fu, pud: false, drips: U.drips, above: 1.3, rain: 0.8 }); });
  };

  // ===================================================================================== the onion stand (FARM)
  const farm = grp(FARM);
  let BOARD_Y = 1.0;
  { const wood = M(0x9a7048, { roughness: 0.8 }), dark = M(0x6a4a30);
    PL('fs_stall', farm, 0, 0, -2.6, 0, 1.1); PL('st_crates', farm, -2.6, 0, -1.4, 0.4, 0.9); PL('st_crates', farm, 2.8, 0, -1.8, -0.3, 0.9);
    for (const [x, z] of [[-7, -6], [7, -5], [-9, 3], [9, 4], [0, -10]]) PL(x > 0 ? 'nt_oak' : 'nt_bush_round', farm, x, 0, z, x, 1.2);
    // table: top height set from the farmer's chopping hand (measured below)
    farm.userData.table = new THREE.Group(); farm.add(farm.userData.table); }
  const onionM = M(0xc89a5a, { roughness: 0.6 }), onionR = M(0x9a4a6a, { roughness: 0.6 });
  const knife = G.bt2_knife ? place('bt2_knife', v3(0, 0, 0), 0, 1.2, null, { parent: world, shadow: true }) : null; if (knife) { gate(knife); knife.rotation.order = 'YXZ'; }
  let farmBuilt = false;
  const buildFarmTable = () => {
    if (farmBuilt || !has('a1farm')) return; farmBuilt = true; const tg = farm.userData.table;
    resetChar(CH.a1farm); S('a1farm', F(FARM, 0, 0, -0.95), PI, { hold: 0.72 }); const h = hand('a1farm'); BOARD_Y = h.y - FARM.y - 0.24;
    const wood = M(0x9a7048, { roughness: 0.8 }), y = BOARD_Y - 0.06;
    box(tg, 2.6, 0.08, 1.1, 0, y - 0.04, -0.1, wood); for (const [a, b] of [[-1.2, -0.55], [1.2, -0.55], [-1.2, 0.35], [1.2, 0.35]]) box(tg, 0.09, y - 0.08, 0.09, a, (y - 0.08) / 2, b - 0.1 + 0.1, wood);
    box(tg, 0.9, 0.06, 0.55, 0, y + 0.03, -0.25, M(0xd8b888, { roughness: 0.7 }));
    for (let k = 0; k < 7; k++) mesh(new THREE.SphereGeometry(0.11, 12, 10), k % 3 ? onionM : onionR, tg, [-1.0 + (k % 4) * 0.16 + (k > 3 ? 0.05 : 0), y + 0.11, 0.15 - (k > 3 ? 0.2 : 0)]);
    for (let k = 0; k < 4; k++) mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.025, 12), M(0xf2ecd8), tg, [0.12 + k * 0.05, y + 0.075, -0.22]);
    resetChar(CH.a1farm);
  };
  const farmStage = t => {
    buildFarmTable(); show(farm); look(LK('day'), F(FARM, 0, 0, -1));
    const p = F(FARM, 0, 0, -0.95), chop = 0.04 * Math.max(0, Math.sin(t * 2.5 * 2 * PI));
    put('a1farm', p, PI, { t, face: 'f_c_tears', hold: 0.72 + chop, calm: true, headX: 0.25 });
    if (knife && has('a1farm')) { show(knife); const h = hand('a1farm'); knife.position.copy(h).add(v3(0, -0.02, 0)); knife.rotation.set(1.1, PI, 0); }
    cryOn('farm', 'a1farm', { above: 1.0, pud: true, pr: 0.6 });
  };

  // ===================================================================================== the bleachers (BL) + thunder
  const bl = grp(BL);
  const ROWS = [0.55, 1.15, 1.75, 2.35];
  { const al = M(0xb8bcc2, { roughness: 0.45, metalness: 0.5 }), frame = M(0x7a7e86, { roughness: 0.6, metalness: 0.4 });
    ROWS.forEach((y, k) => { const z = -k * 1.0; box(bl, 14, 0.08, 0.42, 0, y, z, al); box(bl, 14, 0.06, 0.3, 0, y - 0.48, z + 0.38, al); });
    for (let x = -7; x <= 7; x += 2.33) { box(bl, 0.1, 2.6, 0.1, x, 1.3, -3.2, frame); box(bl, 0.1, 0.6, 0.1, x, 0.3, 0.1, frame); }
    box(bl, 14, 0.08, 0.08, 0, 3.3, -3.25, frame);
    const grassL = M(0x6f9a4e, { roughness: 1 }); mesh(new THREE.PlaneGeometry(40, 30), grassL, bl, [0, 0.012, 16], [-PI / 2, 0, 0], false);
    for (let z = 4; z < 30; z += 4) mesh(new THREE.PlaneGeometry(30, 0.12), M(0xf4f4f0), bl, [0, 0.02, z], [-PI / 2, 0, 0], false);
    for (const [x, z] of [[-14, -8], [14, -9], [-20, 2], [20, 3]]) PL('nt_oak', bl, x, 0, z, x, 1.2); }
  const SEATED = id => -0.6 * (CH[id].sc / E.AV_SCALE) * sc(id);   // root offset of the sit clip below its seat (closest's sitY)
  const RED = [['kyle', -3.0, 2, 'f_c_wail'], ['r0', -4.4, 2, 'f_c_cry'], ['r1', -1.6, 2, 'f_c_wail'], ['r2', -3.7, 1, 'f_c_cry'], ['r3', -2.2, 3, 'f_c_wail'], ['r4', -5.1, 3, 'f_c_cry']];
  const BLUE = [['b0', 2.0, 1], ['b1', 3.4, 2], ['b2', 4.6, 1], ['b3', 2.8, 3]];
  const blStage = (t, tTh) => {
    show(bl); look(LK('day'), F(BL, -1, 0, -1));
    RED.forEach(([k, x, row, face], q) => { const id = k === 'kyle' ? 'a1kyle' : ids[k]; if (!has(id)) return;
      const y = ROWS[row - 1] + 0.04, p = F(BL, x, y + SEATED(id), -(row - 1) * 1.0 + 0.05);
      put(id, p, PI, { t, sit: true, face, calm: true, headX: 0.35 });
      limb(id, 'ArmL', 0.55, 0, 0.12); limb(id, 'ArmR', 0.55, 0, -0.12); addRot(id, 'Torso', k === 'kyle' ? 0.24 : 0.12); });
    BLUE.forEach(([k, x, row], q) => { const id = ids[k]; if (!id) return; const p = F(BL, x, ROWS[row - 1] + 0.04, -(row - 1) * 1.0 - 0.05);
      put(id, p, PI + (q % 2 ? 0.2 : -0.2), { t: t + q * 0.31, cheer: 1, face: 'f_c_happy' }); });
    const tops = RED.map(([k]) => k === 'kyle' ? 'a1kyle' : ids[k]).filter(has).map(id => headTop(id).y), top = Math.max(...tops);
    const floors = RED.map(([k]) => bodyFloor(k === 'kyle' ? 'a1kyle' : ids[k], 0)), seatF = (x, z) => { const lz = z - BL.z; for (let k = ROWS.length - 1; k >= 0; k--) if (Math.abs(lz + k * 1.0) < 0.21 && Math.abs(x - BL.x) < 7) return ROWS[k] + 0.04; return 0.012; };
    const fl = anyFloor(seatF, ...floors), bk = (Math.abs(t - tTh) < 0.045 || Math.abs(t - tTh - 0.13) < 0.09) ? 1 : 0;
    cloudFor('thunder', 'T').set({ x: BL.x - 3.2, z: BL.z - 1.0, base: top + 1.4, floor: fl, bolt: bk });
  };

  // ===================================================================================== the mall (MALL)
  const mall = grp(MALL);
  { const tile = canvasTex(256, 256, (g, w, h) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#e6e2da' : '#d6d2ca'; g.fillRect(x * 64, y * 64, 64, 64); } g.fillStyle = 'rgba(0,0,0,0.12)'; for (let k = 0; k < 4; k++) { g.fillRect(k * 64, 0, 2, h); g.fillRect(0, k * 64, w, 2); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(10, 10);
    mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ map: tile, color: 0xb8b4ac, roughness: 0.4 }), mall, [0, 0.01, 0], [-PI / 2, 0, 0], false);
    const wall = M(0xc8c0b4, { roughness: 0.9 }), cols = [0x3a6ea8, 0xc8503a, 0x4a9a6a, 0xe0a83a, 0x8a5aa8, 0x3aa0a8];
    box(mall, 40, 9, 0.4, 0, 4.5, -9, wall); box(mall, 0.4, 9, 40, -14, 4.5, 0, wall); box(mall, 0.4, 9, 40, 14, 4.5, 0, wall); box(mall, 40, 9, 0.4, 0, 4.5, 12, wall);
    for (let k = 0; k < 6; k++) { const x = -11 + k * 4.4; box(mall, 3.6, 3.2, 0.3, x, 1.6, -8.7, M(0x9ab4c8, { roughness: 0.1, metalness: 0.2, transparent: true, opacity: 0.7 })); box(mall, 4.0, 0.7, 0.5, x, 3.6, -8.6, M(cols[k], { roughness: 0.6 })); }
    for (let k = 0; k < 6; k++) { const z = -6 + k * 3.6; box(mall, 0.3, 3.2, 3.0, -13.7, 1.6, z, M(0x9ab4c8, { roughness: 0.1, transparent: true, opacity: 0.7 })); box(mall, 0.5, 0.7, 3.4, -13.6, 3.6, z, M(cols[(k + 2) % 6], { roughness: 0.6 })); }
    // skylight ceiling: a bright frame grid high up (the sky shows through)
    mesh(new THREE.PlaneGeometry(40, 40), M(0xd8d6d0, { emissive: 0xd8d6d0, emissiveIntensity: 0.12 }), mall, [0, 9.0, 0], [PI / 2, 0, 0], false);
    for (let x = -12; x <= 12; x += 6) for (let z = -6; z <= 9; z += 5) mesh(new THREE.PlaneGeometry(2.4, 1.2), new THREE.MeshBasicMaterial({ color: 0xffffff }), mall, [x, 8.98, z], [PI / 2, 0, 0], false);
    // two clothes racks (rails along X, 1.6 apart), the lost kid crouched between them
    const chrome = M(0xc8ccd2, { roughness: 0.25, metalness: 0.8 }), shirtC = [0xd85a5a, 0x5a8ad8, 0xf2f2ea, 0x6ab86a, 0xe8c050, 0xb07ad0, 0x2a3a5a, 0xf0a0b8];
    for (const z of [-0.8, 0.8]) { box(mall, 2.8, 0.04, 0.04, 0, 1.75, z, chrome); for (const x of [-1.4, 1.4]) { box(mall, 0.04, 1.75, 0.04, x, 0.875, z, chrome); box(mall, 0.5, 0.04, 0.5, x, 0.02, z, chrome); }
      for (let k = 0; k < 13; k++) { const x = -1.25 + k * 0.205, sh = new THREE.Group(); sh.position.set(x, 1.72, z); sh.rotation.y = PI / 2 + (hash(k, z > 0 ? 3 : 5) - 0.5) * 0.15; mall.add(sh);
        const cm = M(shirtC[(k + (z > 0 ? 3 : 0)) % 8], { roughness: 0.95 }); box(sh, 0.62, 0.95, 0.05, 0, -0.55, 0, cm); box(sh, 0.95, 0.24, 0.05, 0, -0.18, 0, cm); } }
    for (const x of [-9, 9]) PL('nt_bush_round', mall, x, 0, 6, 0, 1.4); }
  const mallStage = (t, tLook, tCloud) => {
    show(mall); look(LK('a1mall'), F(MALL, -1, 0, 2));
    const kp = F(MALL, 0, 0, 0); put('a1lost', kp, PI + 0.3, { t, face: 'f_c_wail', act: [[-1, 'crouch', { hold: 0.7 }]], calm: true, headX: 0.25 });
    const lc = cryOn('lost', 'a1lost', { above: 1.25, minBase: 2.35, pr: 0.45 });
    const a = F(MALL, -7.0, 0, 1.2), b = F(MALL, -3.1, 0, 1.0), tw = tLook - 0.15;
    if (t < tw) walkTo('a1guard', a, b, clamp(t / tw), t);
    else { const st = t - tw, cl = lc ? lc.g.position.clone() : kp.clone().add(v3(0, 2.5, 0)); put('a1guard', b, faceTo(b, cl) + 0.1, { t, face: st < 0.35 ? 'f_c_gasp' : 'f_c_happy', point: spr(st - 0.12, 3.25, 0.7), lookAt: cl, lookW: 0.9 });
      addRot('a1guard', 'ArmR', -0.55 * spr(st - 0.12, 3.25, 0.7)); }
  };

  // ===================================================================================== the living room props (radio, TV ad, juice)
  const lrp = grp(LIV);
  const radio = new THREE.Group(); radio.name = 'radio'; radio.position.set(5.2, 0, 0.3); radio.rotation.y = PI + 0.25; lrp.add(radio);
  let spk = [];
  { const wood = M(0x8a5a38, { roughness: 0.7 }), cream = M(0xeadcc0, { roughness: 0.6 }), dk = M(0x2a2a2a, { roughness: 0.5 });
    box(radio, 1.2, 0.08, 0.8, 0, 1.1, 0, wood); for (const [a, b] of [[-0.52, -0.32], [0.52, -0.32], [-0.52, 0.32], [0.52, 0.32]]) box(radio, 0.07, 1.1, 0.07, a, 0.55, b, wood);
    box(radio, 0.85, 0.5, 0.36, 0, 1.39, 0, cream); box(radio, 0.85, 0.06, 0.38, 0, 1.66, 0, wood);
    spk = [-0.2, 0.2].map(x => mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20), dk, radio, [x, 1.38, 0.18], [PI / 2, 0, 0]));
    box(radio, 0.04, 0.3, 0.04, 0.3, 1.8, -0.05, dk); }
  const juice = G.gt_juice_box ? place('gt_juice_box', v3(0, 0, 0), 0, 1.1, null, { parent: lrp, shadow: true }) : null;
  const spill = mesh(new THREE.CircleGeometry(0.32, 24), M(0xe88a2a, { roughness: 0.1, transparent: true, opacity: 0.85 }), lrp, [0, 0, 0], [-PI / 2, 0, 0], false);
  // the dog food ad: a sad puppy at an empty bowl, painted on the TV screen (an in-world picture, not an overlay)
  const adTex = canvasTex(512, 288, (g, w, h) => { g.fillStyle = '#9cc4e4'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8dcc0'; g.fillRect(0, h * 0.68, w, h); g.fillStyle = '#c8503a'; g.beginPath(); g.ellipse(330, 220, 70, 22, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#b8783a'; g.beginPath(); g.ellipse(190, 175, 70, 52, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(190, 105, 48, 44, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#7a4a22'; g.beginPath(); g.ellipse(148, 118, 16, 34, 0.3, 0, 2 * PI); g.ellipse(232, 118, 16, 34, -0.3, 0, 2 * PI); g.fill();
    g.fillStyle = '#111'; g.beginPath(); g.ellipse(174, 100, 9, 12, 0, 0, 2 * PI); g.ellipse(206, 100, 9, 12, 0, 0, 2 * PI); g.fill(); g.beginPath(); g.ellipse(190, 125, 10, 7, 0, 0, 2 * PI); g.fill();
    g.fillStyle = '#7ac0ff'; g.beginPath(); g.ellipse(168, 120, 4, 8, 0, 0, 2 * PI); g.ellipse(212, 120, 4, 8, 0, 0, 2 * PI); g.fill(); });
  spill.name = 'juice_spill'; gate(spill); if (juice) { juice.name = 'juice'; gate(juice); }
  const adM = new THREE.MeshBasicMaterial({ map: adTex, toneMapped: false });
  const adScreen = mesh(new THREE.PlaneGeometry(2.05, 1.15), adM, lrp, [0, 0, 0], [0, PI, 0], false);
  let adPlaced = false;
  const placeAd = () => { if (adPlaced) return; adPlaced = true;
    const sc0 = SET.tv && SET.tv.getObjectByName('ScreenCentre'); if (sc0) { SET.tv.updateMatrixWorld(true); const p = sc0.getWorldPosition(v3(0, 0, 0)); lrp.worldToLocal(p); adScreen.position.copy(p).add(v3(0, 0, -0.03)); }
    else adScreen.position.set(0, 1.45, 5.92); };
  const SEAT = () => ({ L: LV(-1.35, 0, -3.42), R: LV(1.2, 0, -3.42) });   // s8 sat adults with the root at y 0 on gd_couch's cushions
  // seat height of gd_couch's cushions (s8 sat adults with the root at the SitL / SitR empty, y 0): the hips' height for the sit clip
  const couchSit = (id, p) => { const k = sc(id) * CH[id].sc / CH.mom.sc; return p.clone().setY(p.y + 0.6 * (CH.mom.sc / E.AV_SCALE) * (1 - k)); };
  const couchFloor = (x, z) => { const c = LV(0, 0, -3.6); return Math.abs(x - c.x) < 2.3 && Math.abs(z - c.z) < 0.8 ? 0.95 : LIV.y + 0.01; };

  // ===================================================================================== Mia's bike + the knee scrape
  const bikeUp = G.cl_bike ? gate(place('cl_bike', v3(0, 0, 0), 0, 0.9, null, { parent: world, shadow: true })) : null;
  const bikeDown = G.cl_bike_down ? gate(place('cl_bike_down', v3(0, 0, 0), 0, 0.9, null, { parent: world, shadow: true })) : null;
  let scrape = null;
  if (CH.mia) { const L = CH.mia.P.LegR, k = ptOf('mia', 'LegR', 'knee'); scrape = gate(box(L, 0.6, 0.5, 0.04, 0.0, k.y - 0.3, k.z - 0.02, M(0xc8404a, { roughness: 0.7 }), 0, false)); }

  // ===================================================================================== shots
  // ---------- 0 "In this town, when you cry, a little cloud rains on you. Only on you."  THE HOOK, one unbroken shot
  const D0 = T(4.25, 0, 39.55), K0 = T(4.25, 0, 41.0);
  shots[0] = (u, t) => {
    look(LK('day'), T(4.2, 0, 40.2));
    const tO = wd('only'), st = clamp((t - tO + 0.05) / 0.5), dp = D0.clone().lerp(T(4.15, 0, 39.15), ease(st));
    if (st > 0 && st < 1) walkTo('dan', D0, T(4.15, 0, 39.15), ease(st), t, { face: 'f_c_sus' });
    else put('dan', dp, camRY(-64, 0.55), { t, face: t < wd('cloud') ? 'f_c_neutral' : 'f_c_sus', calm: true,
      lookAt: st >= 1 ? K0.clone().add(v3(0, 3.6, 0)) : K0.clone().add(v3(0, 1.4, 0)), lookW: st >= 1 ? 0.9 : 0.5 });
    put('a1kid0', K0, camRY(-64, -0.25), { t, face: 'f_c_cry', calm: true, headX: 0.3 });
    if (has('a1kid0')) { limb('a1kid0', 'ArmL', 0.3, 0, -0.05); limb('a1kid0', 'ArmR', 0.3, 0, 0.05); }
    cryOn('kid0', 'a1kid0', { pr: lerp(0.25, 0.6, clamp((E.T + 0.5) / 4)), above: 1.05 });
    cam();
  };
  sub[0] = [{ tag: 'hook', L: [4.25, 2.35, 40.3], a: -64, e: 6, head: 0.058, ease: 'inOut', drift: { v: 0.16, mode: 'wander' },
    beats: [BT.crane('cloud', 12, { dur: 0.8 }), BT.orbit('rains', -10, { dur: 0.8 }), BT.push('only', 0.82, 0.75)] }];

  // ---------- 1 "Weddings need umbrellas. The onion farmer wears a raincoat."
  shots[1] = (u, t) => { if (tagIs('onion')) farmStage(t); else weddingStage(t); cam(); };
  sub[1] = [
    { tag: 'wed', fr: 'A1WED', L: [0, 2.4, -3.4], P: [0.9, 3.0, 1.5], ease: 'out', drift: 0.18, beats: [BT.push('umbrellas', 0.8, 0.75)] },
    { at: 'the', tag: 'onion', fr: 'A1FARM', L: [0, 1.95, -0.85], a: 28, e: 8, head: 0.085, dis: 0.15, beats: [BT.orbit('raincoat', -14, { dur: 0.7 })] },
  ];

  // ---------- 2 "When Kyle's team lost, it thundered over the bleachers."  crash-in on "thundered"
  shots[2] = (u, t) => { blStage(t, wd('thundered')); cam(); };
  sub[2] = [{ tag: 'bl', fr: 'A1BL', L: [-2.2, 2.6, -1.0], a: 12, e: 6, r: 8.2, ease: 'out',
    beats: [BT.crashIn('thundered', 0.45, { lead: -0.06 }), BT.pullOut('bleachers', 1.6, 8, { dur: 0.6 })] }];

  // ---------- 3 "Lost kids are easy to find. Just look for the cloud."  the guard spots it; crane over the racks
  shots[3] = (u, t) => { mallStage(t, wd('look'), wd('cloud')); cam(); };
  sub[3] = [{ tag: 'mall', fr: 'A1MALL', L: [-1.2, 1.9, 1.7], a: 22, e: 7, head: 0.045, ease: 'inOut', drift: 0.15,
    beats: [{ at: 'the', P: [0.8, 5.2, 3.4], dur: 0.8, ease: 'inOut', lead: -0.1 }, BT.whipTo('the', [0, 0.8, 0], { dur: 0.8, lead: -0.1 })] }];

  // ---------- 4 "In this town, you always know who's sad. Just look up."  the street; tilt up to the clouds on "look up"
  const WALKERS = [['g0', -4.2, 34, -4.2, 62, 0.9, 1], ['g1', 4.2, 72, 4.2, 44, 0.85, 0], ['kid0', 3.8, 40, 3.8, 66, 0.6, 1], ['g2', -3.8, 70, -3.8, 50, 0.7, 0],
    ['g3', 4.0, 36, 4.0, 58, 0.55, 1], ['g4', -4.0, 46, -4.0, 30, 0.6, 0], ['g5', -4.3, 80, -4.3, 54, 0.8, 0]];
  shots[4] = (u, t) => {
    look(LK('day'), T(0, 0, 50));
    WALKERS.forEach(([k, x0, z0, x1, z1, sp, cry], q) => { const id = ids[k]; if (!id) return; const a = T(x0, 0, z0), b = T(x1, 0, z1), len = a.distanceTo(b);
      const uu = clamp((E.T - 13.0) * sp * 1.6 / len + 0.15); walkTo(id, a, b, uu, t + q, { face: cry ? 'f_c_cry' : 'f_c_neutral', sad: cry ? 1 : 0, speed: 9 });
      if (cry) cryOn('w' + q, id, { pud: false }); });
    cam();
  };
  sub[4] = [{ tag: 'street', P: [0.6, 4.2, 31.5], L: [0, 2.0, 48], ease: 'inOut', drift: 0.16,
    beats: [{ at: 'look', lookTo: [0.5, 6.5, 47], P: [0.6, 2.6, 33.5], dur: 0.85, ease: 'inOut', lead: -0.1 }] }];

  // ---------- 5 "I'm Daniel. I haven't cried since I was five. Driest kid in town."  low, big clear sky; crash-in on "Driest"
  const D5 = T(6.2, 0, 14.6);
  shots[5] = (u, t) => {
    look(LK('day'), D5);
    const tDr = wd('driest'), nod = 0.08 * Math.sin(clamp((t - tDr - 0.1) / 0.35) * PI);
    put('dan', D5, camRY(20), { t, face: t < wd('driest') - 0.1 ? 'f_c_smug' : 'f_c_grin', calm: true, headX: -0.08 + nod });
    limb('dan', 'ArmL', -0.12, 0, -0.2); limb('dan', 'ArmR', -0.12, 0, 0.2);   // hands on hips (R6: arms down-out, ends at the hip sides)
    addRot('dan', 'Torso', -0.05);
    // a passer-by under her own cloud crosses far behind him (contrast)
    const a = T(-3.5, 0, 4.0), b = T(12.0, 0, 1.0), uu = clamp((E.T - 16.6) / 4.5);
    if (ids.g1) { walkTo(ids.g1, a, b, uu, t, { face: 'f_c_cry', sad: 1 }); cryOn('w5', ids.g1, { pud: false }); }
    cam();
  };
  sub[5] = [{ tag: 'smug', L: [6.2, 1.85, 14.6], a: 20, e: -11, head: 0.085, ease: 'out', drift: { v: 0.2, mode: 'wander' },   // verify: bounded drift, so the 'driest' crash-in lands on his face, not the side of his head
    beats: [BT.orbit('cried', 12, { dur: 0.8 }), BT.crashIn('driest', 0.5, { lead: -0.05 })] }];

  // ---------- 6 "My sister Mia is six, and she cries at everything."  the couch: Mia under her cloud, Daniel dry at the other end
  const lrStage = (t, o = {}) => {
    look(LK('a1day', 'day'), LV(0, 0, -2)); show(lrp); placeAd();
    const s = SEAT(), mp = couchSit('mia', s.R), dp = couchSit('dan', s.L);
    put('mia', mp, PI, { t, sit: true, face: o.mface || 'f_c_wail', calm: true, headX: o.mHead ?? 0.12, lookAt: o.mLook, lookW: o.mLook ? 0.7 : 0 });
    limb('mia', 'ArmL', 0.55, 0, -0.08); limb('mia', 'ArmR', 0.55, 0, 0.08);
    if (o.dan !== false) { put('dan', dp, PI, { t, sit: true, face: 'f_c_sus', calm: true, lookAt: mp.clone().add(v3(0, 1.4, 0)), lookW: 0.6 }); addRot('dan', 'Torso', 0, 0, 0.08);
      limb('dan', 'ArmL', 0.45, 0, -0.06); limb('dan', 'ArmR', 0.45, 0, 0.06); }   // hands resting on his thighs
    // the rain lands on her and on the cushion; the drips make a puddle on the floor in front of the seat
    cryOn('mia', 'mia', { kind: o.kind || 'S', ground: LIV.y, extra: couchFloor, pud: false });
    const c = CL['mia' + (o.kind || 'S')]; show(c.pud); c.pud.position.set(mp.x + 0.15, LIV.y + 0.015, mp.z + 0.95); c.pud.scale.setScalar(o.pr ?? 0.45);
  };
  shots[6] = (u, t) => { lrStage(t, { pr: lerp(0.3, 0.55, u) }); cam(); };
  sub[6] = [{ tag: 'couch', fr: 'LIV', L: [0.25, 1.55, -3.3], a: 10, e: 9, head: 0.07, ease: 'out', beats: [BT.push('everything', 0.85, 0.8)] }];

  // ---------- 7 "Spilled juice. Sad songs. Dog food commercials."  three quick set-ups
  shots[7] = (u, t) => {
    if (tagIs('juice')) {
      look(LK('a1day', 'day'), LV(0, 0, -1.4)); show(lrp);
      const tp = SET.coffeeTable ? (() => { SET.coffeeTable.updateMatrixWorld(true); return 0.89; })() : 0.89, mp = LV(0.15, 0, -0.35);
      if (juice) { juice.position.copy(LV(0.25, tp + 0.05, -1.35)).sub(LIV); juice.rotation.set(0, 0.5, PI / 2); }
      show(spill, juice); spill.position.set(0.55, tp + 0.006, -1.25); spill.scale.setScalar(0.6 + 0.4 * clamp(t / 0.8));
      put('mia', mp, 0, { t, face: 'f_c_cry', calm: true, headX: 0.35 });
      limb('mia', 'ArmL', 0.25, 0, -0.1); limb('mia', 'ArmR', 0.25, 0, 0.1);
      cryOn('mia', 'mia', { k: clamp(t / 0.5), ground: LIV.y, pr: 0.35 });
    } else if (tagIs('radio')) {
      look(LK('a1day', 'day'), LV(5.0, 0, 0.2)); show(lrp);
      const pulse = 1 + 0.08 * Math.max(0, Math.sin(E.T * 9)); spk.forEach(m => m.scale.set(pulse, 1, pulse));
      const mp = LV(4.05, 0, 0.55); put('mia', mp, camRY(200, -0.35), { t, face: 'f_c_tears', calm: true, headX: 0.15 });
      addRot('mia', 'Head', 0, 0.35, 0.16);   // her head tilted toward the song
      cryOn('mia', 'mia', { ground: LIV.y, pr: 0.4 });
    } else {
      lrStage(t, { kind: 'B', mface: 'f_c_wail', pr: 0.8, dan: false, mLook: LV(0, 1.6, 6) });
    }
    cam();
  };
  sub[7] = [
    { tag: 'juice', fr: 'LIV', L: [0.3, 1.3, -0.85], a: 160, e: 14, head: 0.1, hm: 0.38, ease: 'out', drift: 0.2 },
    { at: 'sad', tag: 'radio', fr: 'LIV', L: [4.6, 1.35, 0.45], a: 200, e: 7, head: 0.075, hm: 0.38, dis: 0.15, beats: [BT.orbit('songs', -12, { dur: 0.6 })] },
    { at: 'dog', tag: 'tv', fr: 'LIV', P: [1.3, 1.7, 1.8], L: [0.2, 1.5, 5.9], ease: 'inOut',
      beats: [BT.whipTo('commercials', [0.8, 1.5, -3.4], { dur: 0.6, lead: -0.08 }), { at: 'commercials', P: [2.4, 2.1, 0.3], dur: 0.6, ease: 'inOut', lead: -0.08 }] },
  ];

  // ---------- 8 "She's always soaked, so she carries a duck umbrella."  tracking Mia down the west sidewalk
  shots[8] = (u, t) => {
    look(LK('day'), T(-4, 0, 60));
    const a = T(-4.1, 0, 67.5), b = T(-4.1, 0, 61.0), uu = clamp(t / (CUR.d + 0.2));
    walkTo('mia', a, b, uu, t, { face: 'f_c_neutral', hold: 0.45 });
    const rim = headTop('mia').y + 0.1, fu = holdUmb(UMB.mia, 'mia', { rimY: rim, s: 0.95 });
    cryOn('mia', 'mia', { extra: fu, drips: UMB.mia.drips, above: 1.35, pr: 0.5, pdz: 0.5 });
    // two dry kids pass her the other way
    if (ids.k1) walkTo(ids.k1, T(-4.75, 0, 56), T(-4.75, 0, 72), clamp((E.T - 26.3) / 4.2), t, { face: 'f_c_happy' });
    if (ids.k2) walkTo(ids.k2, T(-4.75, 0, 53.5), T(-4.75, 0, 69.5), clamp((E.T - 26.0) / 4.6), t + 0.4, { face: 'f_c_neutral' });
    cam();
  };
  sub[8] = [{ tag: 'walk', trk: ['mia', [0, 1.3, 0], 1], L: [0, 0, 0], a: 150, e: 7, head: 0.068, hm: 0.38, ease: 'inOut',
    beats: [BT.orbit('duck', 20, { dur: 0.8 })] }];

  // ---------- 9-10 "I call her Rainy Mia." / "I always tell her, 'Be brave. Brave kids don't rain.'"  the house path
  const D9 = T(-4.1, 0, 50.0), M9 = T(-4.1, 0, 51.6);
  const pathStage = (t, line) => {
    look(LK('day'), T(-4.1, 0, 51));
    const lt = line === 9 ? t : t + (E.shotStart(10) - E.shotStart(9));   // seconds since line 9's cut
    const t10 = E.shotStart(10) - E.shotStart(9), crouchT = t10 + 0.15, tBe = line === 10 ? wd('be') : 99, tNod = line === 10 ? wd('brave', 1) : 99;
    if (line === 9) put('dan', D9.clone().add(v3(0, 0, -0.7)), faceTo(D9, M9) - 0.25,   /* verify: 0.7 m back so his pointing arm stays clear of her canopy rim */ { t, face: t > wd('rainy') - 0.1 ? 'f_c_grin' : 'f_c_neutral', point: spr(t - wd('rainy') + 0.15, 3.25, 0.7), lookAt: M9.clone().add(v3(0, 1.3, 0)), lookW: 0.7 });
    else { put('dan', D9.clone().add(v3(0, 0, 0.25)), faceTo(D9, M9), { t, face: 'f_c_talk', act: [[-1, 'crouch', { hold: 0.7 }]], lookAt: M9.clone().add(v3(0, 1.2, 0)), lookW: 0.8 });
      const w = spr(t - 0.3, 3.25, 0.7); limb('dan', 'ArmR', 1.45 * w, 0, 0.08); limb('dan', 'ArmL', 0.5 * w, 0, -0.06); }   // coach arm forward-up, left hand down on his knee
    const closed = line === 10 && t > 0.2;
    const nod = line === 10 ? 0.15 * (Math.max(0, Math.sin(clamp((t - tNod) / 0.7) * 2 * PI))) : 0;
    put('mia', M9, faceTo(M9, D9), { t, face: line === 9 ? (t > wd('rainy') ? 'f_c_angry' : 'f_c_neutral') : (t < tNod - 0.1 ? 'f_c_worried' : 'f_c_brave'), hold: closed ? 0 : 0.45, calm: true,
      headX: nod + (line === 10 ? 0.12 : 0) });
    let fu = () => -1;
    if (closed) holdUmb(UMB.mia, 'mia', { closed: true }); else fu = holdUmb(UMB.mia, 'mia', { rimY: headTop('mia').y + 0.1, s: 0.95 });
    // her cloud keeps raining on the umbrella; on "Brave kids don't rain" it shrinks and fades (she is taking it in)
    const k = line === 9 ? 1 : 1 - 0.8 * sm(tNod - 0.2, tNod + 1.0, t);
    cryOn('mia', 'mia', { extra: fu, drips: closed ? null : UMB.mia.drips, above: closed ? 1.1 : 1.35, k, rain: line === 9 ? 1 : 1 - sm(tBe, tNod + 0.6, t), pr: 0.5, pdz: 0.2 });
  };
  shots[9] = (u, t) => { pathStage(t, 9); cam(); };
  shots[10] = (u, t) => { pathStage(t, 10); cam(); };
  sub[9] = [{ tag: 'path', L: [-4.1, 1.6, 50.8], a: 74, e: 6, head: 0.06, ease: 'out', beats: [BT.crashIn('rainy', 0.62, { lead: -0.05 })] }];
  sub[10] = [{ cont: true, tag: 'path', beats: [BT.pullOut(0.05, 1.45, 6, { dur: 0.7 })] },
    { at: 'be', tag: 'nod', L: [-4.1, 1.35, 51.35], a: 145, e: 5, head: 0.085, hm: 0.38, dis: 0.15, ease: 'out', beats: [BT.push('brave#1', 0.85, 0.8)] }];

  // ---------- 11 "One day, she fell off her bike and skinned her knee."  the wobble, the kerb, the fall
  const BK0 = T(4.3, 0, 56.0), BK1 = T(4.3, 0, 63.5);
  const bikeStage = (t, tF, after = false) => {
    look(LK('day'), T(4.2, 0, 60));
    const fall = after ? 1 : clamp((t - tF) / 0.35), z = lerp(BK0.z, BK1.z, clamp(t / (tF + 0.05)));
    const sitRoot = -0.6 * (CH.mia.sc / E.AV_SCALE) * sc('mia'), wob = 0.1 * Math.sin(E.T * 1.5 * 2 * PI);
    if (!after && t < tF) {
      if (bikeUp) { show(bikeUp); bikeUp.position.set(4.3, 0, z); bikeUp.rotation.set(0, -PI / 2, 0); bikeUp.rotateOnAxis(v3(1, 0, 0), wob); }
      const saddle = 0.62 * 0.9;
      put('mia', T(4.3 - wob * 0.5, saddle + sitRoot, z - 0.1), PI, { t, sit: true, pedal: t * 9, face: 'f_c_neutral', calm: true });
      addRot('mia', 'Torso', 0, 0, -wob * 0.6); limb('mia', 'ArmL', 1.25, 0, -0.08); limb('mia', 'ArmR', 1.25, 0, 0.08);
    } else {
      // down: the bike on its side on the sidewalk; Mia sitting on the sidewalk beside it, legs forward (heels on the ground)
      if (bikeDown) { show(bikeDown); bikeDown.position.set(4.75, 0, BK1.z - 0.3); bikeDown.rotation.set(0, -PI / 2 + 0.35, 0); }
      const gp = T(3.75, 0, BK1.z + 0.35), air = after ? 0 : Math.sin(PI * clamp(fall)) * 0.25;
      const p = gp.clone().add(v3(0, sitRoot + 0.16 * sc('mia') + air, 0));
      put('mia', p, after ? camRY(-62, 0.35) : PI + 0.5, { t, sit: true, face: after ? 'f_c_worried' : (fall < 1 ? 'f_c_shock' : 'f_c_worried'), calm: true, fall: after ? 0 : (1 - fall) * 0.6 });
      limb('mia', 'LegL', PI / 2, 0, -0.04); limb('mia', 'LegR', PI / 2, 0, 0.04);
      if (after || fall >= 1) groundTo('mia', 0.012); else groundTo('mia', 0.012 + air);
      if (scrape && (after || fall >= 1)) show(scrape);
    }
  };
  shots[11] = (u, t) => { bikeStage(t, wd('bike') + 0.05); cam(); };
  sub[11] = [{ tag: 'bike', trk: ['mia', [0, 1.0, 0], 0.65], L: [4.3, 0.9, 61.5], a: -58, e: 9, head: 0.055, hm: 0.38, ease: 'inOut', drift: 0.18,
    beats: [BT.push('skinned', 0.72, 0.7)] }];

  // ---------- 12 "Her lip shook. She bit it and whispered, 'Brave kids don't rain.'"  she holds it in: a wisp forms and fades
  shots[12] = (u, t) => {
    bikeStage(t, -1, true);
    const tB = wd('bit'), tW = wd('whispered'), shake = t < tB && t > 0.05 ? (Math.floor(t * 12) % 2 ? 'f_c_worried' : 'f_c_sad_open') : null;
    const ch = CH.mia; if (ch) ch.setFace(shake || 'f_c_brave');
    if (t < tB) { limb('mia', 'ArmL', 0.18, 0, -0.04); limb('mia', 'ArmR', 0.18, 0, 0.04); }   // hands down at her sides on the sidewalk
    if (t >= tB) { const w = spr(t - tB, 3.25, 0.7); limb('mia', 'ArmL', 0.62 * w, 0, 0.1 * w); limb('mia', 'ArmR', 0.62 * w, 0, -0.1 * w); addRot('mia', 'Torso', 0.06 * w);
      addRot('mia', 'Head', 0.12 * sm(tW, tW + 0.4, t)); }
    const k = 0.55 * sm(0.1, 0.6, t) * (1 - sm(tW, tW + 0.6, t));
    if (k > 0.02) cryOn('mia', 'mia', { k, rain: 0, pud: false, above: 1.0 });
    cam();
  };
  sub[12] = [{ tag: 'knee', trk: ['mia', [0, 0.75, 0], 1], L: [0, 0, 0], a: -62, e: 13, r: 3.5, ease: 'out', drift: 0.12,
    beats: [BT.push('bit', 0.85, 0.7), BT.orbit('whispered', 10, { dur: 0.8 })] }];

  return { lines: [0, 12], shots, sub };
}
