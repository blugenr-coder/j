// s18 "Don't Move When The Music Stops" - ACT 3 (lines 26-37 = docs/shotlist.md S45-S64): the third stop beside the truck, the
// plug by Mia's hand; the realisation (it always parks first: the memory + the mental image of the truck driving in silence); the
// jingle, the wheels roll, "Mia... the plug"; she yanks it and freezes; silence WHILE DRIVING: the light spins and lands on the
// truck; the scoop turns and looks at its own truck; CRUNCH, the self-scoop folds into one little cone; golden hour: the cone
// cracks (pigeon, bee, balloon, paperboy, Dad with frost in his eyebrows); ice cream is free, Dad drives the new truck, Mia runs
// the music (and stops it to watch Dad freeze); the dark cherry light: don't move.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [26, 37], shots: { i: fn }, sub: { i: [sub-shots] } })
// Self-contained (docs/ACT_NOTES.md): the helpers are ported from web/test/sl18.js (the runnable shot list); the world + the two
// trucks are built once and SHARED by the acts (SET.W18 / SET.F18 / SET.F18N, built here only if act1 / act2 did not).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the
// placeholder. Lenses are re-solved every frame from the staged anchors and written into the sub-shot's P / L before cam(), so the
// engine's beats (crash-ins, pushes) and the drift ride on top. THE MUSIC-CUT BEAT (settle): constant move -> dead stop 0.3 s ->
// slow eased push while the red circle sweeps.
import { world18 } from './m18/world18.js';
import { truck18 } from './m18/truck18.js';
import { home } from './sets.js';
export default function act3(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;   // the shot list's cut offset (docs/ACT_NOTES.md: all acts use the same)
  // ------------------------------------------------------------------------------------------------ the shared build (ACT_NOTES)
  if (!SET.W18) world18(E, {});
  const F = SET.F18 || (SET.F18 = truck18(E, {}));                       // MR. FROSTY (old truck)
  if (!SET.F18N) SET.F18N = truck18(E, {}, { variant: 'new' });           // the NEW mint truck (35-36)
  SET.frosty = F;   // truck18() overwrites SET.frosty with the last instance
  const FN = SET.F18N;
  // the FREE sign's texture reads mirrored from both sides in t18_truck.glb: flip its U (sl18 patch, guarded: once)
  FN.G.traverse(n => { if (n.isMesh && n.material && n.material.name === 'FrostyFreeSign' && n.material.map && !n.material.userData.flipU) { const m = n.material.map; m.wrapS = THREE.RepeatWrapping; m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; n.material.userData.flipU = 1; } });
  if (SET.desatWorld) SET.desatWorld();
  const mkLook = (name, base, o) => { if (E.LOOKS[name]) return; const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fmem', 'fday', { sat: 0.35, con: 1.03, bri: 1.05 });                // 27: the park memory + the "only the truck moving" image
  // ------------------------------------------------------------------------------------------------ helpers (sl18)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const UP = v3(0, 1, 0);
  const tw = SET.tw, MAP = SET.MAP, PK = k => SET.T18.park(k);
  const G = (x, z, dy = 0) => { const p = tw(x, 0, z); p.y = SET.gy(p.x, p.z) + dy; return p; };
  const at = (spot, x, y, z) => { const g = new THREE.Object3D(); g.position.copy(spot.p); g.rotation.y = spot.yaw || 0; g.updateMatrixWorld(true); return g.localToWorld(v3(x, y, z)); };
  const onG = p => { p.y = SET.gy(p.x, p.z); return p; };
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;        // R6 ry so that p faces P (ry 0 faces -Z)
  const fwdRy = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const stand = (id, p, ry, t, f = 'normal', o = {}) => { S(id, p, ry, { t, face: f, calm: true, ...o }); SET.groundFeet(id); return CH[id]; };
  // frame a group by its box (rv18cast): ry = the group's facing, rel = azimuth (deg) from the front, el (deg), fill = height share
  const frOn = (ids, ry, rel = 0, el = 8, fill = 0.55, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const q of extra) b.expandByPoint(q);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = ry + PI + rel * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P, L: c }; };
  // faceL: the head fills fr of the frame height (fov 85: frame h = 1.833 d) from az (deg, 0 in front), eyes kept in the top third
  const faceL = (id, fr, az = 30, el = 0.05, o = {}) => { const p = head(id), hh = 0.42 * CH[id].sc / 0.407, d = hh / (fr * 1.833);
    const nd = SET.nose(id).dir.setY(0).normalize(), dir = nd.applyAxisAngle(UP, az * PI / 180), P = p.clone().addScaledVector(dir, d); P.y += el * d;
    const L = (o.at ? o.at.clone() : p.clone()); L.y -= (o.drop ?? 0.22) * d; return { P, L }; };
  const mixL = (A, Bv, k) => ({ P: A.P.clone().lerp(Bv.P, k), L: A.L.clone().lerp(Bv.L, k) });
  // THE MUSIC-CUT BEAT on a lens: constant move `vel` (m/s) that stops dead at tS, holds 0.3 s, then pushes `push` toward L over dur
  const settle = (A, t, tS, vel, push = 0.07, dur = 1.8) => { const P = A.P.clone();
    if (t < tS) P.addScaledVector(vel, t - tS); else if (t > tS + 0.3) P.lerp(A.L, push * eio((t - tS - 0.3) / dur)); return { P, L: A.L }; };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.04, yaw: 0.3, pitch: 0.1, push: 0.2, mode: 'wander' };   // DT: tiny (the mirror lens)
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT3', k, ...a); };
  const P0 = PK('P0'), P1 = PK('P1'), P2 = PK('P2'), P3 = PK('P3'), P4 = PK('P4'), P5 = PK('P5'), C1 = PK('C1'), C3 = PK('C3'), G1 = PK('G1');
  // ------------------------------------------------------------------------------------------------ the trucks (pure in t)
  const AWAY = v3(0, -60, 0);
  const hideTrucks = () => { for (const X of [F, FN]) { X.pose({ p: AWAY }); X.G.visible = false; X.cone({ visible: false }); } };
  const truck = (base, o = {}) => F.pose({ ...base, t: o.t ?? 0, eyes: 1, idle: 1, ...o });
  // the light: eased glides between ground points keyed to words ([t, point] pairs); null before the first key's time (k ramps in)
  const sweep = (t, keys, o = {}) => { if (t < keys[0][0] - (o.pre ?? 0)) return null; const r = F.aim(t, keys.map(([tt, p]) => ({ t: tt, at: p })), { r: o.r ?? 2.3 });
    r.k = (o.k ?? 1) * sm(keys[0][0] - (o.pre ?? 0), keys[0][0] - (o.pre ?? 0) + 0.15, t) * (o.off ? 1 - sm(o.off, o.off + 0.2, t) : 1); return r.k > 0.01 ? r : null; };
  // a park at spot on tPark (the last d m at v, the bounce) + the cut 0.3 s later: eyes on, idle; returns the F.pose base
  const parkAt = (spot, t, tPark, o = {}) => { const D = F.park(spot, t, tPark, { d: o.d ?? 8, v: o.v ?? 6 }); return { ...D, t, idle: t > tPark ? 1 : 0, eyes: F.eyes(t, tPark + 0.3) }; };
  const scoopAt = (t, p, tSnap, o = {}) => F.scoop(t, { at: p, tSnap, tUp: o.tUp ?? tSnap - 2.0, hover: o.hover ?? 1.3, ...o });
  // ------------------------------------------------------------------------------------------------ every frame: props to defaults
  const pre = t => { hideTrucks(); if (SET.sprinkler18) SET.sprinkler18(t, 1); if (SET.dog18) SET.dog18({ t, click: 1, wag: 1 });
    if (SET.tvOn18) SET.tvOn18(1); if (SET.livPlug) SET.livPlug.pull(0); if (SET.blender18) SET.blender18({ t, pull: 0 }); if (SET.toaster18) SET.toaster18({ pull: 0, pop: 0 });
    KNOB.visible = false; };
  // the music KNOB on the new truck (35-36): a big red ridged knob on a white "MUSIC" plate, kerb side by the serving window
  const KNOB = new THREE.Group(); KNOB.name = 'MusicKnob18';
  { const pts = []; for (let k = 0; k <= 24; k++) { const u = k / 24, r = 0.16 + 0.012 * Math.cos(u * PI * 20) * (u > 0.15 && u < 0.85 ? 1 : 0); pts.push(new THREE.Vector2(u < 0.05 ? r * u / 0.05 : r, 0.13 * u)); }
    pts.push(new THREE.Vector2(0.13, 0.135)); pts.push(new THREE.Vector2(0, 0.14));
    const red = new THREE.MeshStandardMaterial({ color: 0xe0142c, roughness: 0.35, name: 'KnobRed' }), wht = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.6, name: 'KnobPlate' });
    const k = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), red); k.rotation.x = PI / 2; k.name = 'Knob'; k.castShadow = true;
    const ptr = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.13, 0.02), wht); ptr.position.set(0, 0.07, 0.145); k.add(ptr); ptr.rotation.x = -PI / 2; ptr.position.set(0, 0.145, -0.07);
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.27, 0.27, 0.03, 40), wht); plate.rotation.x = PI / 2; plate.position.z = -0.015;
    const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, 256, 64); g.fillStyle = '#e0142c'; g.font = '900 44px DejaVu Sans, Arial'; g.textAlign = 'center'; g.fillText('MUSIC', 128, 48);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace;
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.105), new THREE.MeshStandardMaterial({ map: tx, roughness: 0.6, name: 'KnobLabel' })); lab.position.set(0, 0.36, 0.002);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.012, 8, 40), new THREE.MeshStandardMaterial({ color: 0xc9b26a, metalness: 0.6, roughness: 0.35, name: 'KnobRing' }));
    KNOB.add(plate, k, lab, ring); KNOB.userData.knob = k; E.world.add(KNOB); KNOB.visible = false; home(KNOB, false); }
  const KNOBX = -1.9;   // act3: the knob 0.9 m further back than sl18's -1.0, so it sits at Mia's front-right, clear of her head from the lens
  const knobAt = (base, turn) => { const p = at(base, KNOBX, 1.35, 1.38); KNOB.position.copy(p); KNOB.rotation.set(0, (base.yaw || 0), 0); KNOB.userData.knob.rotation.z = -turn; KNOB.visible = true; KNOB.updateMatrixWorld(true); return KNOB.localToWorld(v3(0.0, 0, 0.12)); };
  // ------------------------------------------------------------------------------------------------ the crosswalk (line 18 set, for the L27 memory insert)
  // L18 P5 the crosswalk: Dad mid-road on the zebra with two heavy grocery bags, the truck pulls up beside the crosswalk and PARKS
  // on "parked" (dip + bounce), the music cuts: the settle on the wide from the north-walk corner (the kids in the foreground)
  // hunt3: the memory now replays act2's REAL L18 staging (act2 moved P5 3.4 m east; its kid + orange spots; its xwalk lens), so the
  // insert matches what the viewer saw at 0:57 (before: STAGING's P5, the truck 3.4 m west, a different lens)
  const P5X = { ...P5, p: P5.p.clone().add(v3(3.4, 0, 0)) };
  const DADX = () => G(62, -0.6), KIDS5 = () => [G(62.75, -5.35), G(64.25, -5.05)];
  const tPark18 = () => W(18, 'parked') + 0.1, tSnap19 = () => W(19, 'scoop') + 0.03, tSnap21 = () => W(21, 'scoop') + 0.03;
  const orangeU = t => clamp((t - (W(19, 'rolled') - 0.25)) / (tSnap19() - W(19, 'rolled') + 0.25));
  const ORA = () => [G(61.65, -0.3, 0.1), G(60.75, 0.3, 0.1)];
  const xStage = (t, o = {}) => { const pd = DADX(), kidsF = KIDS5(); const dry = face(pd, kidsF[0]);
    const D = o.D || parkAt(P5X, t, tPark18()), gone = t >= tSnap21(); F.pose(D);   // the arm IK solves in the posed truck's frame
    const light = o.light !== undefined ? o.light : sweep(t, [[tPark18() + 0.45, at(P5X, 1.5, 0, -3.0)], [W(19, 'rolled'), ORA()[1]], [W(19, 'settled'), pd.clone()]]);
    let sc = { arm: undefined, shadow: undefined };
    if (t < tSnap19() + 1.2) sc = scoopAt(t, ORA()[1].clone(), tSnap19(), { tUp: W(19, 'orange'), hover: 1.0 });
    else if (t > W(20, 'smiled')) sc = scoopAt(t, pd.clone().add(v3(0, 1.5, 0)), tSnap21(), { tUp: W(20, 'smiled') + 0.1, hover: 1.6 });
    const r = truck(P5X, { ...D, light, arm: sc.arm, shadow: sc.shadow ? { ...sc.shadow, at: t < tSnap19() + 1.2 ? ORA()[1] : pd } : undefined });
    if (!gone) { const fc = t < W(20, 'looked') ? 'huge' : (t < W(20, 'smiled') ? 'sideR' : 'soft');
      const rb = SET.carryBags('dad', pd, dry, t, { shake: o.shake ?? sm(W(19, 'his') - 0.3, W(19, 'shook') + 0.3, t), drop: sm(W(21, 'dropped') - 0.1, W(21, 'dropped') + 0.12, t), face: fc }); rb.place(); }
    else { SET.bag18[0].pose({ p: G(62.05, -0.55), yaw: dry + 0.3, o1: 0, o2: 1 }); SET.sprinkles(G(61.75, -0.3), tSnap21(), t, { r: 1.0, n: 70, from: r.head }); }
    if (t < tSnap19() && t > W(19, 'rolled') - 0.25) SET.orange18.roll(ORA()[0], ORA()[1], orangeU(t));
    if (t >= tSnap19()) SET.sprinkles(ORA()[1], tSnap19(), t, { r: 0.4, n: 30, from: r.head });
    if (o.kids !== false) { const fk = t < W(20, 'dad') ? 'sideL' : 'huge'; SET.freeze('dan', kidsF[0], face(kidsF[0], pd), t, { face: o.dface || fk }); SET.freeze('mia', kidsF[1], face(kidsF[1], pd), t, { face: o.mface || fk }); }
    return { pd, r }; };
  // ================================================================================================ ACT 3 (lines 26-37)
  // L26 C3 (the third stop): the kids run north beside the road, the truck overtakes and PARKS right beside them on "stop" (dip +
  // bounce), the cut, they freeze against its LEFT side on "froze": the settle; "By": tilt down Daniel -> the big yellow PLUG in its
  // socket right next to Mia's frozen hand; crash on "plug"
  const tPark26 = () => W(26, 'stop'), tFrz26 = () => W(26, 'froze');
  // the truck on Maple from C3 (lines 26-32): parked at C3 (s 0) until the wheels roll (28), ~3 m north by the fold (32)
  const route3 = F.route([at(C3, 0, 0, 0), at(C3, 40, 0, 0)]);
  let MOT = null; const mot3 = () => MOT || (MOT = F.motion([{ t: W(28, 'wheels') - 0.3, s: 0, v: 0 }, { t: W(29, 'yanked'), s: 0.55, v: 0.75 }, { t: W(31, 'own'), s: 2.6, v: 0.6 }, { t: W(32, 'into'), s: 3.2, v: 0 }]));
  const drive3 = t => { const D = F.drive(route3, mot3(), t, { y: 0.012 }); return { ...D, t }; };
  const PL3 = () => truck(C3, { eyes: 0 }).plug.clone();   // the plug in its socket at C3 (world)
  const PLUG3 = PL3(); hideTrucks(); const plug3 = () => PLUG3.clone();
  const kid3 = () => { const pl = plug3(); return { pm: onG(v3(pl.x - 0.75, 0, pl.z + 0.2)), pd: onG(v3(pl.x - 0.85, 0, pl.z + 1.45)) }; };
  const c3Kids = (t, o = {}) => { const { pm, pd } = kid3(); const tf = tFrz26();
    if (t < tf && o.run !== false) { const k = (tf - t) * 5.2; SET.run('dan', pd.clone().add(v3(0, 0, k)), 0, 6 + 5.2 * t, t, { face: 'brave' }); SET.run('mia', pm.clone().add(v3(0, 0, k)), 0, 5.2 * t, t, { face: 'brave' }); return { pm, pd }; }
    return { pm, pd }; };
  LN[26] = { look: 'fday', stage: (t, tag) => { const D = parkAt(C3, t, tPark26(), { d: 9, v: 6.5 });
    truck(C3, { ...D, light: sweep(t, [[tPark26() + 0.45, at(C3, 0.2, 0, -3.7)], [W(26, 'by'), at(C3, 4.5, 0, -4.6)]]) });
    const { pm, pd } = c3Kids(t); const pl = plug3();
    if (t >= tFrz26()) { SET.freeze('mia', pm, 0, t, { face: 'huge' }); SET.freeze('dan', pd, 0, t, { face: t > W(26, 'hand') ? 'sideR' : 'huge' }); SET.reachTo('mia', 'ArmR', pl.clone().add(v3(-0.3, -0.1, 0.2))); }
    chk('pl26', pl.toArray().map(x => +x.toFixed(2)), kid3().pm.toArray().map(x => +x.toFixed(2)), kid3().pd.toArray().map(x => +x.toFixed(2)));
    return { pl }; }, subs: [
    sp('park', 0, (A, t) => settle({ P: at(C3, 2.4, 1.9, -5.6), L: at(C3, -2.0, 1.15, -2.0) }, t, tPark26() + 0.3, v3(0, 0, -0.8), 0.07, 1.2), { drift: 0 }),
    sp('plug', 'by', (A, t) => { const h = head('dan'); const a = { P: h.clone().add(v3(-2.2, 0.3, -0.6)), L: h.clone().add(v3(0, -0.1, 0)) }, b = { P: A.pl.clone().add(v3(-2.0, 0.3, -1.45)), L: A.pl.clone().add(v3(-0.6, 0.05, 0.3)) };
      return mixL(a, b, eio((t - W(26, "mia's") + 0.1) / 0.6)); }, { drift: DD, beats: [B.crashIn('plug', 0.75, { lead: -0.05, dur: 0.3 })] }),
  ] };
  // L27 "It always parks first": a desaturated MEMORY insert (fmem): the park at the crosswalk again (the dip + bounce);
  // "Because": close on Daniel's eyes, the red light reflected in his lenses (face 30 %, eyes in the top third), push; "the" (2nd):
  // the mental image (fmem): the truck DRIVING down Main Street with no music, eyes lit, the light spinning, everyone frozen on the
  // walks; only the truck moves (the lens tracks it); push on "truck"
  const memX = t => TM[18].start + 0.15 + (t - TM[27].start) * 0.9;   // the line-18 park replayed
  const MEMR = F.route([tw(-30, 0, 2.0), tw(60, 0, 2.0)]);
  LN[27] = { look: 'fday', lookOf: tag => tag === 'eyes' ? 'fday' : 'fmem', stage: (t, tag) => {
    if (tag === 'mem') { const tt = memX(t); return xStage(tt, { light: null, kids: true }); }
    if (tag === 'only') { const x = (t - W(27, 'the', 1)) * 4.2; const D = F.drive(MEMR, tt => ({ s: 16 + 4.2 * (tt - W(27, 'the', 1)), v: 4.2, a: 0 }), t, { y: 0.012 });
      truck(P0, { ...D, t, light: F.spin(t, W(27, 'the', 1) - 1, { w: 6, pitch: 1.0 }) });
      const fz = [['v28', -16, -5.2, PI], ['v33', -12.5, -5.4, PI - 0.4], ['jog', -8.5, -5.6, PI / 2], ['dan', -4.5, -5.5, PI + 0.3], ['mia', -3.6, -5.2, PI - 0.3], ['v12', -10, 5.4, 0.3]];
      for (const [id, x0, z0, ry] of fz) { if (id === 'jog') SET.jogFreeze('jog', G(x0, z0), ry, t); else if (id === 'v28') SET.oneLeg('v28', G(x0, z0), ry, t, { wob: 0 }); else SET.freeze(id, G(x0, z0), ry, t, { face: 'huge' }); }
      return { D }; }
    const D = { ...C3, t, idle: 1, eyes: 1 }; truck(C3, { ...D, light: { at: kid3().pd.clone(), r: 2.3 } });
    const { pm, pd } = kid3(); SET.freeze('mia', pm, 0, t, { face: 'huge' }); SET.freeze('dan', pd, 0, t, { face: 'huge' }); SET.reachTo('mia', 'ArmR', plug3().add(v3(-0.3, -0.1, 0.2))); SET.lens(0.6);
    return {}; }, subs: [
    // act2's L18 'xwalk' lens + its settle, replayed on the memory clock (hunt3)
    sp('mem', 0, (A, t) => settle({ P: tw(60.2, 3.2, -10.8), L: tw(62.6, 1.0, 1.2) }, memX(t), tPark18() + 0.3, v3(-0.5, 0, 0), 0.07, 1.3), { drift: 0 }),
    sp('eyes', 'because', (A) => faceL('dan', 0.17, 15, 0.05), { drift: DD, beats: [B.push('driving', 0.85, 1.0)] }),
    sp('only', 'the#1', (A, t) => { const p = A.D.p; const u = sm(W(27, 'the', 1), TM[28].start, t); return { P: tw(2.5 - 0.7 * u, 2.6, -2.6), L: tw(-9.0, 1.0, -3.6).lerp(p.clone().add(v3(1.5, 1.4, 0)), 0.15 + 0.4 * u) }; }, { drift: DF, beats: [B.push('truck', 0.85, 0.6)] }),
  ] };
  // L28 the jingle starts on "jingle" (eyes off); the engine rumbles, the WHEELS turn on "wheels": low at the front-left wheel as
  // the truck begins to roll past them; "Mia": tight 2-shot Daniel + Mia (frozen, still in the silence-habit) with the truck side
  // sliding past behind, Daniel whispering out of the corner of his mouth
  const c3Truck = (t, o = {}) => { const D = drive3(t); const tY = W(29, 'yanked');
    const plug = t < tY ? undefined : { k: sm(tY - 0.04, tY + 0.2, t), at: o.hand || plug3(), cable: t < tY + 0.12 ? 'speaker' : 'loose', t: t - tY };
    let P = { ...D, idle: 1, eyes: t < W(28, 'jingle') ? 1 : (t < tY ? 0 : F.eyes(t, tY)), plug };
    if (t > tY) P.light = F.spin(t, tY + 0.05, { w: 9, pitch: 1.15, r: 2.2 });
    const tLand = W(30, 'landed') + 0.05, tTurn = W(31, 'turned') - 0.3, tCrunch = W(32, 'crunch'), tCone = W(32, 'little');
    // hunt3: from L30's first word the circle SWEEPS the frozen street in reach of the lens (Daniel -> the kid on the west walk -> the
    // jogger) and then glides onto the hood by "landed" (before: F.spin at pitch 1.15 threw a faint ellipse ~12 m out: no readable
    // circle in the payoff shot, then a jump to 42 % of selfPose's glide at "the")
    if (t > TM[30].start - 0.05) { P = F.selfPose(t, { tLand, tTurn, tCrunch, tCone }, P); P.plug = plug;
      if (t < tLand) { const hood = P.light.at.clone(), sw = F.aim(t, [{ t: TM[30].start, at: kid3().pd.clone() }, { t: W(30, 'while'), at: G(89.9, -61.2) }, { t: W(30, 'the'), at: G(90.2, -68.4) }]);
        P.light = { at: sw.at.lerp(hood, eio((t - (tLand - 0.8)) / 0.8)), k: 1, r: lerp(2.3, 1.8, sm(tLand - 0.8, tLand, t)) }; } }
    const r = F.pose(P);
    return { D, r, tCone }; };
  // the two frozen kids beside the truck from their front-left (north-west, az 38 deg from their facing): both faces clear of each
  // other, the truck's side + speaker behind them; up = extra height of the frame top (the yanked plug held high)
  const kidsL = (up = 0) => { const a = head('mia'), b = head('dan'), c = a.clone().lerp(b, 0.5); c.y = (a.y + b.y) / 2 - 0.35 + up * 0.5;
    const az = 38 * PI / 180, d = 3.4 + up; return { P: c.clone().add(v3(-Math.sin(az) * d, 0.25, -Math.cos(az) * d)), L: c }; };
  LN[28] = { look: 'fday', stage: (t, tag) => { const { D, r } = c3Truck(t); const { pm, pd } = kid3();
    SET.freeze('mia', pm, 0, t, { face: t > W(28, 'mia') ? 'wow' : 'huge' }); SET.reachTo('mia', 'ArmR', plug3().add(v3(-0.3, -0.1, 0.2)));
    if (t > W(28, 'mia') - 0.1) SET.whisperSide('dan', pd, 0, t, { to: pm }); else SET.freeze('dan', pd, 0, t, { face: 'brave' }); return { D }; }, subs: [
    sp('wheel', 0, (A) => ({ P: at(C3, 4.0, 0.45, -3.4), L: at(C3, 2.0, 0.55, -1.1) }), { drift: DF }),
    sp('mia', 'mia', (A) => kidsL(0.0), { drift: DD }),
  ] };
  // L29 Mia's GRIN on "grinned"; she YANKS the plug out of the moving truck on "Yanked" (the cable whips loose; crash) and FREEZES
  // in the same frame on "froze", the plug held up in her fist, statue-still (the lens drifts, she does not)
  LN[29] = { look: 'fday', stage: (t, tag) => { const { pm, pd } = kid3(); const tY = W(29, 'yanked'); const pl = (() => { const r = c3Truck(Math.min(t, tY - 0.01)); return r.r.plug.clone(); })();
    const k = lerp(0, 0.4, sm(W(29, 'grinned'), tY - 0.1, t)) + 0.6 * sm(tY - 0.1, tY + 0.25, t); const r = SET.yank('mia', pm, 0, pl, k, SET.held(t, W(29, 'froze')), { face: t < tY + 0.5 ? 'grin' : 'huge' });
    c3Truck(t, { hand: r.hand }); SET.freeze('dan', pd, 0, t, { face: 'huge' }); return { pl, hand: r.hand }; }, subs: [
    // hunt3: after the yank the aim leans 30 % toward her fist (the plug held up sat cut off at the left edge)
    sp('yank', 0, (A, t) => { const K = kidsL(0.25); if (A.hand) K.L.lerp(A.hand, 0.3 * sm(W(29, 'yanked'), W(29, 'yanked') + 0.45, t)); return K; }, { drift: DD, beats: [B.crashIn('yanked', 0.78, { lead: 0, dur: 0.3 })] }),
  ] };
  // L30 SILENCE WHILE DRIVING (the one cut where the camera does NOT stop: the truck is moving): the high wide tracking along Maple
  // Ave with the rolling truck, the cherry spinning wildly, the red circle sweeping the frozen street (the kids, Grandma on the east
  // walk, the jogger, a kid on one foot), then sliding down onto the truck's own hood on "landed"; crash on "truck"
  const mapleFrozen = t => { SET.sneezeFreeze('gma', G(100.6, -66.5), PI / 2, t, { red: 0.4 }); SET.jogFreeze('jog', G(89.9, -69.0), PI, t); SET.oneLeg('v28', G(100.4, -70.5), PI / 2 + 0.2, t, { wob: 0 }); SET.freeze('v33', G(89.7, -60.5), -PI / 2 + 0.4, t, { face: 'huge' }); };
  const kidsHeld = (t) => { const { pm, pd } = kid3(); const tY = W(29, 'yanked'), tf = W(29, 'froze'); const pl = c3Truck(tY - 0.01).r.plug.clone();
    const r = SET.yank('mia', pm, 0, pl, 1, tf, { face: 'huge' }); SET.freeze('dan', pd, 0, t, { face: 'huge' }); return r.hand; };
  LN[30] = { look: 'fday', stage: (t) => { const hand = kidsHeld(t); const { D } = c3Truck(t, { hand }); mapleFrozen(t); return { D }; }, subs: [
    sp('roll', 0, (A, t) => { const b = { p: A.D.p, yaw: A.D.yaw }; return { P: at(b, -11.0, 8.0, -6.5), L: at(b, 3.0, 0.8, -1.5) }; }, { drift: DF, beats: [B.crashIn('truck', 0.7, { lead: -0.05, dur: 0.4 })] }),
  ] };
  // L31 the scoop arm stops mid-air; slowly TURNS (creak) on "turned" and "looks" down at its own roof; the headlight eyes go WIDE
  // on "own": low front, the eyes + the head turning above; push on the eyes
  const FRONT31 = () => at(C3, 13.0, 0.9, -2.2);
  LN[31] = { look: 'fday', stage: (t) => { const hand = kidsHeld(t); const { D } = c3Truck(t, { hand }); mapleFrozen(t); return { D }; }, subs: [
    sp('look', 0, (A, t) => { const L = at({ p: A.D.p, yaw: A.D.yaw }, 2.5, 3.2, 0); return { P: FRONT31(), L }; }, { drift: DF, beats: [B.push('own', 0.82, 0.9)] }),
  ] };
  // L32 CRUNCH (crash): Daniel's frozen profile in the foreground, the arm curls back over the roof and scoops the truck cone-first,
  // it folds like a lawn chair (cone in, roof down, sides in) behind him; "Folded": wider, the fold shrinks to ONE little cone at the
  // scoop that plops onto the road on "cone" (the speaker cable + plug lie on the road beside it)
  LN[32] = { look: 'fday', stage: (t) => { const hand = kidsHeld(t); const o = c3Truck(t, { hand });
    // the shrink (fold 0.8 .. 1): the little cone grows at the fold point inside the vanishing truck, so the road is never empty
    let cp = null;
    { const fk = sm(W(32, 'crunch') - 0.05, o.tCone, t) ** 0.85; if (fk > 0.8 && t < o.tCone - 0.05) cp = F.cone({ p: (o.r.foldPoint || o.r.head).clone(), yaw: 0.5, lie: 0, glow: 1, s: Math.max(0.05, sm(0.8, 0.98, fk)) }); }
    if (t >= o.tCone - 0.05) { const pl = F.plop(t, o.tCone, o.r.foldPoint || o.r.head, at(C3, 2.6, 0.012, -0.3)); cp = F.cone({ p: pl.p, yaw: 0.5, lie: pl.lie, glow: 1 - sm(o.tCone + 0.6, o.tCone + 1.3, t), ground: pl.ground, s: 1 }); }
    mapleFrozen(t); return { D: o.D, r: o.r, cp }; }, subs: [
    sp('crunch', 0, (A, t) => { const b = { p: A.D.p, yaw: A.D.yaw }; return { P: at(b, 2.6, 2.6, -11.5), L: at(b, -0.2, 3.3, 0) }; }, { drift: DD, beats: [B.crashIn([32, 'crunch'], 0.75, { lead: -0.04, dur: 0.3 })] }),
    // hunt3: ends 2.2 m from the landing spot (was 3 m, the cone a speck) and the aim follows the cone (half way) as it falls + lands
    sp('cone', 'folded', (A, t) => { const c = at(C3, 2.6, 0.2, -0.3); const P = at(C3, 8.6, 2.8, -4.6).lerp(at(C3, 4.1, 0.8, -1.9), eio((t - W(32, 'folded')) / (W(32, 'cone') - W(32, 'folded') + 0.4))), L = at(C3, 2.9, 1.9, 0.1).lerp(c, eio((t - W(32, 'into')) / 0.6));
      if (A.cp) L.lerp(A.cp, 0.5 * sm(W(32, 'into') - 0.1, W(32, 'into') + 0.3, t)); return { P, L }; }, { drift: DS }),
  ] };
  // L33 GOLDEN HOUR (fgold) at C3: the cone on its side on the road cracks open on "cracked"; frost-tinted figures tumble out, the
  // tint fading: the pigeon flaps away ("pigeon"), the bee buzzes off ("bee"); "the" (4th): Mia's red balloon floats up into her
  // hand ("balloon"), the paperboy sits up and puts his red cap back on, backwards ("paperboy" .. "cap")
  const CONE3 = () => onG(at(C3, 2.6, 0, -0.3));
  const goldStage = (t, o = {}) => { const c = CONE3(); F.cone({ p: c.clone(), yaw: 0.5, lie: 1, crack: sm(W(33, 'cracked') - 0.1, W(33, 'cracked') + 0.35, t), glow: 0, ground: true });
    F.pose({ ...C3, plug: { ground: { p: c.clone().add(v3(-1.3, 0, 0.8)), yaw: 0.4 } } }); F.G.visible = false;
    const fr = (t0) => 0.85 * (1 - sm(t0, t0 + 1.6, t));
    // the pigeon + the bee
    // (hunt3: u unclamped: they fly on out of shot and are gone after 2.6 s / 2.2 s; the bee heads north-west, away from Mia's face)
    { const t0 = W(33, 'pigeon') - 0.25, u = t - t0; if (u > 0 && u < 2.6) SET.pigeon18.pose({ p: c.clone().add(v3(0.4 + 1.6 * u, 0.2 + 1.8 * u, -0.6 * u)), yaw: -0.8, t, flap: 1 }); }
    { const t0 = W(33, 'bee') - 0.2, u = t - t0; if (u > 0 && u < 2.2) SET.bee18.pose({ p: c.clone().add(v3(-0.3 - 0.7 * u, 0.4 + 1.1 * u + 0.15 * Math.sin(t * 8), -1.0 * u)), yaw: 0.6, t, fly: 1, s: 2.2 }); }
    // the orange rolls out (shown, not said)
    { const t0 = W(33, 'out') - 0.05; if (t > t0) SET.orange18.roll(c.clone().add(v3(0.3, 0.1, 0.3)), c.clone().add(v3(1.6, 0.1, 1.5)), clamp((t - t0) / 1.2)); }
    // Mia + Daniel, the balloon floating up into her hand
    const pm = o.pm ? o.pm(c) : onG(at(C3, 1.4, 0, -2.6)), pd = o.pd ? o.pd() : onG(at(C3, 0.6, 0, -3.4));
    const tb = W(33, 'balloon') - 0.3; const r = SET.balloon('mia', pm, o.mry ? o.mry(pm, c) : face(pm, c) + 0.3, t, { slip: 0, face: t > W(33, 'balloon') ? 'happy' : 'wow' });
    if (t > tb) { const u = eio((t - tb) / 0.9); const k0 = c.clone().add(v3(0.2, 0.4, 0)), k1 = r.string.clone().add(v3(0, 1.0, 0.05)); SET.balloon18.pose(u < 1 ? { knot: k0.lerp(k1, u).add(v3(0, 0.6 * Math.sin(u * PI), 0)), t, len: 0.8 } : { knot: k1, hand: r.string, t }); }
    stand('dan', pd, face(pd, c) - 0.2, t, t > W(33, 'cracked') ? 'gasp' : 'huge');
    // the paperboy (lying by the cone) sits up and puts his cap back on
    const pp = onG(c.clone().add(v3(1.25, 0, -1.0))), tp = W(33, 'paperboy') - 0.2;
    // the S58 lens spot: 2.4 m out from the paperboy on the far side from Mia + the cone, turned 25 deg: he faces it, Mia behind him
    const cx = (() => { const m = pm.clone().lerp(c, 0.5), d = pp.clone().sub(m).setY(0).normalize().applyAxisAngle(UP, 25 * PI / 180); return pp.clone().addScaledVector(d, 2.4); })(), pry = face(pp, cx);
    // hunt3: he is NOT lying in the 'crack' frame (his head lay against the cone, half the frame); he is there, lying, from the
    // 'cap' cut on (no pop inside a shot) and sits up on "paperboy"
    if (o.tag === 'cap' && t < tp) { SET.sitUp('pboy', pp, pry, 0, t); SET.cap('pboy', 'hand', { k: 0 }); SET.frost('pboy', 0.85); }
    const frP = 0.85 * (1 - sm(tp, tp + 1.0, t));   // hunt3: one frost fade for lying + sitting (the tint popped off at tp)
    if (t >= tp) { SET.sitUp('pboy', pp, pry, sm(tp, tp + 0.6, t), t); if (t > tp + 0.4) SET.capOn('pboy', pp, pry, sm(W(33, 'cap') - 0.3, W(33, 'cap') + 0.25, t), t); else SET.cap('pboy', 'hand', { k: 0 }); SET.frost('pboy', frP); }
    if (o.dad) o.dad(c, pm, pd);
    return { c, pm, pd, pp, cx }; };
  LN[33] = { look: 'fgold', stage: (t, tag) => goldStage(t, { tag }), subs: [
    sp('crack', 0, (A, t) => { const c = A.c; const P = c.clone().add(v3(1.25, 0.8, 1.55)), L = c.clone().add(v3(0, 0.3, 0)); L.lerp(c.clone().add(v3(1.0, 1.9, -0.6)), 0.5 * eio((t - W(33, 'pigeon') + 0.1) / 0.5) * (1 - eio((t - W(33, 'bee') + 0.1) / 0.4))); return { P, L }; }, { drift: DD }),
    // hunt3: opens wider + higher (the lying paperboy's shoes filled the frame centre, the cone hidden) and cranes in as he sits up
    sp('cap', 'the#3', (A, t) => { const u = eio((t - (W(33, 'paperboy') - 0.3)) / 0.8), far = A.pp.clone().lerp(A.cx, 1.4).add(v3(0, 1.75, 0)), near = A.cx.clone().add(v3(0, 1.15, 0));
      return { P: far.lerp(near, u), L: A.pp.clone().lerp(A.pm, 0.12 + 0.2 * (1 - u)).add(v3(0, 0.95 - 0.25 * (1 - u), 0)) }; }, { drift: D0, beats: [B.push('cap', 0.86, 0.8)] }),
  ] };
  // L34 Dad tumbles out LAST on "And" (drops into Mia's wagon by the cone, still holding the other bag), frost in his eyebrows on
  // "Frost"; Mia hugs him on "hugged"; Dad stays stiff and whispers out of the corner of his mouth, eyes darting on "Is": push
  const SEAT34 = c => onG(c.clone().add(v3(-1.6, 0, 0.9)));
  const CAM34 = c => SEAT34(c).add(v3(-3.0, 2.55, 0.45));
  LN[34] = { look: 'fgold', stage: (t) => goldStage(t, { pd: () => onG(at(C3, 5.0, 0, -2.6)), pm: c => SEAT34(c).add(v3(-0.15, 0, 1.45)), mry: (pm, c) => face(pm, CAM34(c)) + 0.25, dad: (c, pm, pd) => {
    const wp = onG(c.clone().add(v3(-1.6, 0, 0.9))); const w = SET.wagon18.pose({ p: wp, yaw: PI / 2, lift: 0 }); const seat = w.tub.clone();
    const drop = 1 - sm(TM[34].start - 0.1, W(34, 'dad') + 0.25, t), bounce = 0.08 * Math.max(0, Math.sin((t - W(34, 'dad')) * 18)) * Math.exp(-(t - W(34, 'dad')) * 6) * (t > W(34, 'dad') ? 1 : 0);
    SET.sitOn('dad', seat.clone().add(v3(0, 1.1 * drop + bounce, 0)), PI / 2, t, { face: t > W(34, 'is') ? (Math.floor(t * 3) % 2 ? 'dartL' : 'dartR') : 'huge' });
    SET.dadLook({ frost: true }); SET.frost('dad', 0.55 * (1 - sm(W(34, 'frost'), TM[35].start, t)) + 0.15);
    if (t > W(34, 'hugged') - 0.2) SET.hugStiff('mia', 'dad', t, { face: 'relief', from: seat.clone().add(v3(-0.25, 0, 1.2)) }); } }), subs: [
    sp('wagon', 0, (A) => { const dh = head('dad'), P = CAM34(A.c); return { P, L: dh.clone().add(v3(0, -0.5, 0.5)) }; }, { drift: D0, beats: [B.push('is', 0.93, 0.9)] }),
  ] };
  // L35 later, golden hour on Main Street at G1 (our hopscotch): the NEW mint truck (no arm, no cherry light, the FREE sign) giving
  // out free cones to a line of kids on the south walk ("free"); "Dad": Dad in the white cap + pink apron at the serving window,
  // Mia beside him at the big red MUSIC knob
  const DAD35 = () => G(6.95, 4.45), MIA35 = () => G(5.3, 3.95), MIAFACE = () => G(3.0, 5.0);   // Mia faces west-south-west: the knob at her right hand
  const kidsLine = t => { const L = [['t1', -2.6, 5.95], ['v4', -1.5, 5.85], ['v9', -0.4, 5.95], ['t4', 0.7, 5.8], ['v20', 1.8, 5.7]]; for (const [id, x, z] of L) { const p = G(x, z); stand(id, p, face(p, DAD35()), t, 'happy'); } };
  const newTruck = (t, turn) => { FN.pose({ ...G1, t, eyes: 0 }); const kp = knobAt(G1, turn); return kp; };
  LN[35] = { look: 'fgold', stage: (t, tag) => { newTruck(t, 0); kidsLine(t);
    SET.dadLook({ cap: true, apron: true }); const pdd = DAD35(); const r = SET.lick('dad', pdd, face(pdd, G(4.6, 7.0)), t, { face: 'happy' });
    const pm = MIA35(); stand('mia', pm, face(pm, MIAFACE()), t, 'grin'); SET.reachTo('mia', 'ArmR', at(G1, KNOBX, 1.3, 1.5)); return { pm }; }, subs: [
    sp('line', 0, (A) => ({ P: tw(-9.5, 6.0, 5.2), L: tw(4.6, 0.9, 4.6) }), { drift: DS, beats: [B.push('free', 0.88, 0.8)] }),
    // hunt3: 0.7 m further from the south-walk front-yard fence + a smaller drift: the D0 drift took the lens back into the pickets
    // (white slats over the lower frame from 116.3 s) and a hedge (117.3 s)
    sp('dad', 'dad', (A) => ({ P: tw(2.85, 1.95, 6.3), L: tw(5.75, 1.45, 3.6) }), { drift: DF }),
  ] };
  // L36 Mia turns the knob OFF with a grin on "stops": Dad freezes mid-lick, ice cream on his nose ("freeze"): the settle beat as a
  // gag (the dead 0.3 s stop + the push on frozen Dad); Mia giggles, Daniel facepalms, smiling
  LN[36] = { look: 'fgold', stage: (t) => { newTruck(t, 1.9 * sm(W(36, 'stops') - 0.15, W(36, 'stops') + 0.15, t)); kidsLine(t);
    SET.dadLook({ cap: true, apron: true, cream: t > W(36, 'stops') }); const pdd = DAD35(); SET.lick('dad', pdd, face(pdd, G(4.6, 7.0)), SET.held(t, W(36, 'stops') + 0.05), { face: 'lick' });
    const pm = MIA35(); stand('mia', pm, face(pm, MIAFACE()) + 0.45 * sm(W(36, 'just') - 0.1, W(36, 'just') + 0.25, t), t, t > W(36, 'just') ? 'giggle' : 'grin'); if (t < W(36, 'just')) SET.reachTo('mia', 'ArmR', at(G1, KNOBX, 1.3, 1.5));
    { const p = G(7.9, 5.6); SET.facepalm('dan', p, face(p, G(4.0, 7.0)), t); } return {}; }, subs: [
    sp('knob', 0, (A, t) => settle({ P: tw(2.8, 2.0, 7.1), L: tw(6.0, 1.4, 4.25) }, t, W(36, 'stops') + 0.05, v3(0.6, 0, 0), 0.08, 1.2), { drift: 0 }),
  ] };
  // L37 Daniel faces the lens on the walk by the hopscotch, golden hour, the jingle soft (face ~30 %, eyes in the top third), slow
  // push; HARD CUT on "stops" to dead silence: the extreme close-up of the red cherry light in the dark (fdark), still for 0.3 s,
  // then an imperceptible push; the whispered "don't move." over silence; 0.5 s of silence, end
  LN[37] = { look: 'fgold', lookOf: tag => tag === 'cherry' ? 'fdark' : 'fgold', stage: (t, tag) => {
    if (tag === 'cherry') { const tg = at(C3, 9, 0, -3.8); const r = F.pose({ ...C3, eyes: 0, cherryGlow: 1.0, light: { at: tg, r: 2.0, k: 1 } }); return { ch: r.cherry.clone(), tg }; }
    newTruck(t, 0); const p = G(3.2, -5.6); stand('dan', p, PI + 0.1, t, t > W(37, 'and') ? 'whisper' : 'normal'); return {}; }, subs: [
    sp('dan', 0, (A) => faceL('dan', 0.14, 8, 0.06), { drift: DD, beats: [B.push('truck', 0.85, 1.2)] }),
    sp('cherry', 'stops', (A, t) => { const c = A.ch; const dir = A.tg.clone().sub(c).normalize(); const P = c.clone().addScaledVector(dir, 0.5).add(v3(0, 0.05, 0));   /* verify: 0.5 m down the beam (hunt3 1.25 m: luma 28, the lower 35 % the black cone silhouette; the brief wants >= 65): the glowing cherry lens fills the frame, black only around it */ P.lerp(c, 0.04 * sm(W(37, 'stops') + 0.3, TM[37].end + 0.8, t)); return { P, L: c.clone() }; }, { drift: 0 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (the act contract)
  const shots = {}, sub = {};
  for (let i = 26; i <= 37; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let k = ln.subs.findIndex(q => q.tag === tag); if (k < 0) k = 0;
      const spec = ln.subs[k], SB = sub[i][k], t = E.CUR.T ?? E.T;
      pre(t);
      const A = ln.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      { const gp = SET.gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.35) P.y = gp + 0.35; }
      look(ln.lookOf ? ln.lookOf(spec.tag) : ln.look, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L: never let it take the lens into the ground
      { const C = E.camera.position, gy = SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
  globalThis.A3DEV = { CH, SET, head, F, at, C3, v3 };   // DEV probe hook (hunt3 probes only; no effect on the render)
  return { lines: [26, 37], shots, sub };
}
