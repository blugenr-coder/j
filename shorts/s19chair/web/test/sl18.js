// docs/shotlist.md as runnable sub-shot lists (TEST=sl18): the #18 "Don't Move When The Music Stops" cut on build/timing.json
// (38 lines, Piper placeholder). Camera + staging per line on the REAL #18 world (m18/world18 on street18 + rooms18), the bpy
// MR. FROSTY rig (m18/truck18: the old truck + the NEW mint truck for 35-36) and the cast (cast18), so every shot's framing,
// light and blocking can be judged on a still. The acts part copies LN[i] (stage + subs) into act1.js (lines 0-12), act2.js
// (13-25), act3.js (26-37); docs/STAGING.md is the pose authority, docs/shotlist.md says where this file differs.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the
// placeholder and these keys re-time with it. Lenses are re-solved every frame: each sub-shot has a lens fn (A, t) -> { P, L } on
// the staged anchors A, written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes) and drift ride
// on top. THE MUSIC-CUT BEAT (settle): the lens moves at a constant speed, stops DEAD on the cut (drift 0) for 0.3 s, then a slow
// eased push-in (5-8 %) while the red circle sweeps (settle() below).
// Run: TEST=sl18 STILLS=<dir> SHOTS=<lines> FRAC=0.5 node src/render.js stills 540 960              (one still per LINE)
//      one still per SHOT: OUT=<dir> SEGS=1,5 FRAC=0.5 node /tmp/claude-0/s/949951425115/scratchpad/s18frost/shotlist/shots18.js
import { world18 } from '../story/m18/world18.js';
import { truck18 } from '../story/m18/truck18.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  E.CAM.cutOffset = 0.03;
  world18(E, {});
  const F = truck18(E, {});                                    // MR. FROSTY (SET.frosty)
  const FN = truck18(E, {}, { variant: 'new' }); SET.frosty = F;
  // the FREE sign's texture reads mirrored from both sides in t18_truck.glb: flip its U here (shot-list patch; the model needs the fix)
  FN.G.traverse(n => { if (n.isMesh && n.material && n.material.name === 'FrostyFreeSign' && n.material.map && !n.material.userData.flipU) { const m = n.material.map; m.wrapS = THREE.RepeatWrapping; m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; n.material.userData.flipU = 1; } }); // the NEW truck (35-36): mint, no arm / cherry / speaker
  if (SET.desatWorld) SET.desatWorld();
  // ------------------------------------------------------------------------------------------------ looks
  const mkLook = (name, base, o) => { const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fflash', 'fday', { sat: 0.72, con: 1.02, bri: 1.06, exp: 1.12 });   // the paperboy flashback (line 1): warm, less saturated
  mkLook('fmem', 'fday', { sat: 0.35, con: 1.03, bri: 1.05 });                // 27: the park memories + the "only the truck moving" image
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`sl18: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('SL18', k, ...a); };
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
    KNOB.add(plate, k, lab, ring); KNOB.userData.knob = k; E.world.add(KNOB); KNOB.visible = false; }
  const knobAt = (base, turn) => { const p = at(base, -1.0, 1.35, 1.38); KNOB.position.copy(p); KNOB.rotation.set(0, (base.yaw || 0), 0); KNOB.userData.knob.rotation.z = -turn; KNOB.visible = true; KNOB.updateMatrixWorld(true); return KNOB.localToWorld(v3(0.0, 0, 0.12)); };

  // ================================================================================================ ACT 1 (lines 0-12)
  // L0 HOOK, frame 0 MID-ACTION: the truck already PARKED at P0 (eyes lit, engine idle), the cherry's red circle sweeping along the
  // north walk over the frozen kid on one foot (v28), Daniel + Mia frozen behind him, the jogger + v33 further east; the lens already
  // pushing in. "freeze" a 10 % snap; "Because": nearer, the scoop arm unfolds and hovers over the frozen kid (miss: nobody moved);
  // "takes" crash onto the scoop head.
  const hookStage = (t, o = {}) => {
    const kid = G(-17.6, -5.3);
    const light = sweep(t, [[-2, G(-21.5, -5.0)], [W(0, 'freeze'), kid.clone()], [W(0, 'because'), G(-15.4, -5.1)], [W(0, 'move') + 0.05, G(-19.2, -5.5)], [W(0, 'takes'), G(-17.8, -5.3)], [W(1, 'the') - 0.1, G(-16.5, -5.2)]]);
    const sc = scoopAt(t, kid.clone().add(v3(0, 1.0, 0)), 99, { tUp: W(0, 'because') - 0.45, hover: 1.5, miss: true, retract: W(0, 'you', 1) + 1.2 });
    const r = truck(P0, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: kid } });
    SET.oneLeg('v28', kid, PI + 0.3, t, { wob: 0, face: 'huge' }); SET.oneLeg('v33', G(-13.8, -5.6), PI - 0.6, t, { wob: 0, face: 'huge' });
    SET.jogFreeze('jog', G(-11.5, -5.6), PI / 2 + 0.1, t); SET.freeze('v12', G(-20.5, 9.2), face(G(-20.5, 9.2), G(-20, 0)), t, { face: 'huge' });
    { const pd = G(-18.5, -4.3), pm = G(-19.4, -4.15), cam = G(-16.6, -9.4); SET.freeze('dan', pd, face(pd, cam) + 0.55, t, { face: 'huge' }); SET.freeze('mia', pm, face(pm, cam) + 0.75, t, { face: 'huge' }); }
    return { r, kid }; };
  LN[0] = { look: 'fday', stage: (t, tag) => hookStage(t), subs: [
    sp('hook', 0, (A, t) => { const P = tw(-16.6, 2.9, -9.4), L = tw(-20.5, 1.1, 1.0); return { P: P.lerp(L, 0.1 * sm(0, W(0, 'because'), t)), L }; }, { drift: DS, beats: [B.crashIn('freeze', 0.4, { lead: -0.04, dur: 0.3 })] }),
    sp('arm', 'because', (A, t) => ({ P: tw(-13.5, 2.2, -0.5), L: tw(-19.4, 2.5, -3.8) }), { drift: DS, beats: [B.crashIn('takes', 0.62, { lead: -0.06, dur: 0.35 })] }),
  ] };
  // L1 FLASHBACK (fflash) P1: the paperboy at the south kerb by his bike waves back at a neighbour on a porch, INSIDE the red
  // circle: the scoop shadow, SNAP just after "once"; "All": low on his red cap in a puddle of sprinkles beside the bike on its
  // kickstand; tilt down onto the puddle on "sprinkles" (a last few sprinkles still falling)
  const tSnap1 = () => W(1, 'once') + 0.22;
  LN[1] = { look: 'fflash', stage: (t, tag) => {
    const pb = G(-37.8, 5.4), ry = face(pb, G(-40, 12)) + 0.4;
    const light = sweep(t, [[-1, G(-36.5, 3.6)], [W(1, 'paperboy'), pb.clone()]], { pre: 5 });
    const sc = scoopAt(t, pb.clone().add(v3(0, 1.0, 0)), tSnap1(), { tUp: W(1, 'the') - 0.9, hover: 1.1 });
    const r = truck(P1, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: pb } });
    if (t < tSnap1()) SET.waveFreeze('pboy', pb, ry, t, t); else { SET.capProp(G(-38.0, 5.55, 0.02), 0.9); SET.sprinkles(pb, tSnap1(), t, { r: 0.8, n: 60, from: r.head });
      SET.sprinkles(G(-38.0, 5.55), W(1, 'and') - 0.45, t, { r: 0.05, n: 14, fall: 1 }); }
    const nb = G(-40.2, 10.0); S('v9', nb, face(nb, pb), { t, face: 'happy', calm: true, waveR: 1 }); SET.groundFeet('v9');
    return { pb }; }, subs: [
    sp('wave', 0, (A) => ({ P: tw(-33.6, 1.6, 6.85), L: tw(-38.4, 1.9, 4.4) }), { drift: D0, beats: [B.push('waved', 0.85, 0.8)] }),
    sp('cap', 'all', (A, t) => { const c = G(-38.0, 5.55); return { P: c.clone().add(v3(1.55, 0.8, 1.05)), L: c.clone().add(v3(0.35, 0.2 - 0.12 * sm(W(1, 'and'), W(1, 'sprinkles') + 0.2, t), -0.2)) }; }, { drift: DD }),
  ] };
  // L2 P2 HERO from LOW at the front-left wheel: the cone + cherry; tilt up the cone on "cherry", the cherry spins up on "spins"
  // (the circle races round the truck), the 3-joint arm unfolds; "Anything": the lens swings to the pigeon in the circle on the
  // road; it takes off on "moving" (INSIDE the light): the SNAP on "scooped" (SFX only), a puff of sprinkles. One shot.
  const pigeonP = () => at(P2, 6.4, 0, -4.4);
  LN[2] = { look: 'fday', stage: (t, tag) => {
    const pg = onG(pigeonP()), tS = W(2, 'scooped') + 0.12, tOff = W(2, 'moving') - 0.05, fl = sm(tOff, tOff + 0.15, t);
    const pp = pg.clone().add(v3(0.25 * fl * (t - tOff), 0.12 + 1.6 * clamp(t - tOff) * fl, -0.15 * fl));
    let light;
    if (t < W(2, 'anything')) light = F.spin(t, W(2, 'spins') - 0.2, { w: 7, pitch: 0.95, r: 2.2 }); else light = sweep(t, [[W(2, 'anything'), at(P2, 4.0, 0, -4.6)], [W(2, 'moving'), pg.clone()]]);
    if (t < W(2, 'spins') - 0.2) light = null;
    const sc = scoopAt(t, pp.clone(), tS, { tUp: W(2, 'spins'), hover: 1.2 });
    truck(P2, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: pg } });
    if (t < tS) SET.pigeon18.pose({ p: pp, yaw: 2.2, t, peck: t < tOff ? 1 : 0, flap: fl }); else SET.sprinkles(pg, tS, t, { r: 0.5, n: 40, from: pp });
    return { pg }; }, subs: [
    sp('hero', 0, (A, t) => { const P = at(P2, 7.0, 0.55, -2.7), L0 = at(P2, 1.6, 3.2, 0), L1 = at(P2, 0.2, 5.6, 0.3), L2 = pigeonP().add(v3(-0.6, 0.9, 0.3));
      let L = L0.lerp(L1, eio((t - W(2, 'cherry') + 0.1) / 0.7)); L = L.lerp(L2, eio((t - W(2, 'anything') + 0.1) / 0.45)); return { P: P.lerp(at(P2, 8.2, 0.75, -3.6), sm(W(2, 'anything'), W(2, 'scooped'), t)), L }; },
      { drift: DD, beats: [B.crashIn('scooped', 0.7, { lead: 0.04, dur: 0.3 })] }),
  ] };
  // L3 PLANT, THE PLUG HERO (by 0:15, ~12.4-14.9): crane DOWN the truck's street side from the brass horn (rear corner) along the
  // thick coiled cable to the big yellow PLUG in its socket box; arrive on "Plugged", hold + a 4 % push to the end
  LN[3] = { look: 'fday', stage: (t, tag) => { const r = truck(P2, { t, eyes: 0 }); return { plug: r.plug }; }, subs: [
    sp('plug', 0, (A, t) => { const a = { P: at(P2, -2.0, 3.0, -4.7), L: at(P2, -3.0, 2.45, -1.4) }, b = { P: A.plug.clone().add(at(P2, 0.6, 0.35, -2.0).sub(P2.p)), L: A.plug.clone().add(v3(0, 0.05, 0)) };
      const m = mixL(a, b, eio((t - TM[3].start) / (W(3, 'plugged') - TM[3].start)));
      if (t > W(3, 'plugged')) m.P.lerp(m.L, 0.05 * sm(W(3, 'plugged'), W(4, 'and'), t)); return m; }, { drift: DT }),
  ] };
  // L4 PLANT, the park-first: tracking alongside the truck driving east with the jingle (the lens rides with it); "It": the
  // truck brakes into P0, PARKS on "parks" (dip + bounce), the music cuts 0.25 s later, the eyes flick on: the settle beat
  const tPark4 = () => W(4, 'parks') + 0.1;
  LN[4] = { look: 'fday', stage: (t, tag) => { const D = parkAt(P0, t, tPark4(), { d: 7, v: 7 }); truck(P0, { ...D, light: sweep(t, [[tPark4() + 0.4, at(P0, 1, 0, -3.2)], [tPark4() + 1.4, G(-20.5, -5.2)]]) }); return { D }; }, subs: [
    sp('track', 0, (A, t) => { const p = A.D.p; return { P: v3(p.x + 4.2, 0, 0).add(tw(0, 1.7, -5.3)).setX(p.x + 4.2), L: p.clone().add(v3(-0.6, 2.0, 0)) }; }, { drift: DF }),
    sp('park', 'it', (A, t) => settle({ P: tw(-15.4, 1.45, -5.2), L: tw(-21.4, 2.3, 0.8) }, t, tPark4() + 0.25, v3(1.0, 0, 0), 0.08, 1.3), { drift: 0 }),
  ] };
  // L5 gags in the silence (P0 still parked, the circle on the walk): the jogger frozen on ONE leg just OUTSIDE the circle edge
  // (full body 3/4); "Grandma": on her porch mid-sneeze, face going red, waist-up, slow push
  LN[5] = { look: 'fday', stage: (t, tag) => {
    truck(P0, { t, light: sweep(t, [[-1, G(-20.4, -5.3)]]) });
    if (tag === 'gma') { SET.sneezeFreeze('gma', G(-40, -10.2), PI + 0.15, t, { red: sm(W(5, 'grandma'), W(5, 'midsneeze') + 0.4, t) }); return {}; }
    SET.jogFreeze('jog', G(-17.2, -5.5), PI / 2 + 0.15, t, { wob: 1 }); return {}; }, subs: [
    sp('jog', 0, (A) => frOn(['jog'], PI / 2 + 0.15, -40, 6, 0.55), { drift: D0, beats: [B.push('leg', 0.85, 0.6)] }),
    sp('gma', 'grandma', (A) => { const h = head('gma'); return { P: h.clone().add(v3(1.3, -0.25, 2.6)), L: h.clone().add(v3(0, -0.55, 0)) }; }, { drift: DD, beats: [B.push('midsneeze', 0.82, 0.9)] }),
  ] };
  // L6 the bathroom FROM the mirror: Dad frozen razor mid-cheek, half the beard + foam; "Half": the breakfast table, Dad seated
  // with half a beard, Mom + the kids standing staring at him
  const kTab = (x, z) => v3(MAP.Kitchen18.x + 1.6 + x, MAP.Kitchen18.y, MAP.Kitchen18.z + 1.4 + z);
  let seatY = null;
  const chairSeat = () => { if (seatY !== null) return seatY; const rc = new THREE.Raycaster(); rc.camera = E.camera; const p = kTab(-1.55, 0); rc.set(v3(p.x, p.y + 1.5, p.z), v3(0, -1, 0));
    let hits = []; try { hits = rc.intersectObjects(E.world.children.filter(o => !o.isSprite), true); } catch (e) { chk('seatErr', e.message); } hits = hits.filter(h => h.object.visible && h.point.y < p.y + 1.0 && h.point.y > p.y + 0.25); seatY = hits.length ? hits[0].point.y : p.y + 0.55; chk('seat', seatY.toFixed(3)); return seatY; };
  LN[6] = { look: 'froom', stage: (t, tag) => {
    if (tag === 'shave') { const p = MAP.Bath18Dad.clone(); SET.dadLook({ beard: 'half', foam: true }); const r = SET.shave('dad', p, 0, t);
      if (r && r.razor) { SET.razor18pose(r.razor.p, r.razor.q); SET.razor18.scale.setScalar(r.razor.s); } return {}; }
    SET.dadLook({ beard: 'half' }); const seat = kTab(-1.55, 0); seat.y = chairSeat();
    SET.sitOn('dad', seat, -PI / 2, t, { face: 'normal' });
    const pm = onG(kTab(-0.35, -1.35)), pd = onG(kTab(0.55, -1.5)), po = onG(kTab(-0.2, 1.45));
    for (const [id, p, f] of [['mia', pm, 'wow'], ['dan', pd, 'gasp'], ['mom', po, 'gasp']]) stand(id, p, face(p, head('dad').setY(p.y)), t, f);
    return {}; }, subs: [
    sp('shave', 0, (A) => ({ P: MAP.Bath18Cam.clone(), L: head('dad').add(v3(0, -0.6, 0)) }), { drift: DT, beats: [B.push('midshave', 0.9, 0.6)] }),
    sp('table', 'half', (A) => { const h = head('dad'); return { P: kTab(2.3, 0.25).setY(h.y + 0.35), L: h.clone().add(v3(0.7, -0.55, 0)) }; }, { drift: D0 }),
  ] };
  // L7 the school hallway: a lateral dolly along the trophy case, every cup a tiny frozen statue, "BEST STATUE" plates; "Our"
  // (2nd): our lawn, the dog clicks his seatbelt (collar -> the buckle on the doghouse door post) on "seatbelt", low at dog height
  LN[7] = { look: 'froom', lookOf: tag => tag === 'dog' ? 'fday' : 'froom', stage: (t, tag) => {
    if (tag === 'dog') SET.dog18({ t, click: sm(W(7, 'wears'), W(7, 'seatbelt') + 0.15, t), wag: 1 }); return {}; }, subs: [
    sp('trophy', 0, (A, t) => { const Tk = MAP.School18Track, u = sm(TM[7].start, W(7, 'our', 1), t); return { P: Tk.a.clone().lerp(Tk.b, 0.15 + 0.5 * u), L: Tk.look.clone().add(v3(0, 0, 0.9 - 1.6 * u)) }; }, { drift: DT }),
    sp('dog', 'our#1', (A) => ({ P: MAP.Dog18.clone().add(v3(1.9, 0.75, 1.9)), L: MAP.Dog18.clone().add(v3(-0.3, 0.45, -0.3)) }), { drift: D0, beats: [B.push('seatbelt', 0.85, 0.7)] }),
  ] };
  // L8 the kitchen: Daniel (glasses, blue hoodie) waves at the lens on "I'm"; "And": Mia, grinning, yanks the toaster plug on
  // "unplugs" (the toast sinks dead), crash on the plug in her fist; "everything": a quick insert at the curb at P2: Mia staring
  // wide-eyed at the truck's yellow plug across the road, Daniel pulls her back by the collar (visual only)
  const yankK = (t, tA, tY) => lerp(0, 0.4, sm(tA, tY - 0.12, t)) + 0.6 * sm(tY - 0.12, tY + 0.3, t);
  LN[8] = { look: 'froom', lookOf: tag => tag === 'curb' ? 'fday' : 'froom', stage: (t, tag) => {
    if (tag === 'curb') { const r = truck(P2, { t, eyes: 0 }); const pm = G(7.0, -4.75), pd = G(7.25, -5.55), ry = face(pm, r.plug);
      stand('mia', pm, ry, t, 'wow'); stand('dan', pd, ry, t, 'brave'); SET.collarPull('dan', 'mia'); return { plug: r.plug }; }
    const sock = MAP.K18TSocket, pm = sock.clone().add(v3(0.1, 0, 1.05)); pm.y = SET.gy(pm.x, pm.z);
    const k = yankK(t, W(8, 'and'), W(8, 'unplugs')); const r = SET.yank('mia', pm, face(pm, sock), sock.clone().add(v3(0, 0, 0.12)), k, t, { face: 'grin' });
    SET.toaster18({ pull: sm(W(8, 'unplugs') - 0.1, W(8, 'unplugs') + 0.1, t), hand: r.hand, pop: 0 });
    const pd = MAP.K18Mom.clone().add(v3(-1.0, 0, 1.4)); pd.y = SET.gy(pd.x, pd.z); S('dan', pd, PI * 0.95, { t, face: 'happy', calm: true, waveR: t < W(8, 'and') + 0.3 ? 1 : 0 }); SET.groundFeet('dan');
    return {}; }, subs: [
    sp('wave', 0, (A) => frOn(['mia', 'dan'], PI, 10, 8, 0.6), { drift: D0, beats: [B.crashIn('unplugs', 0.8, { lead: 0.05, dur: 0.35 })] }),
    sp('curb', 'everything', (A) => { const k = G(7.1, -5.1); return { P: k.clone().add(v3(1.9, 1.75, -2.3)), L: k.clone().lerp(A.plug, 0.45).add(v3(0, 0.6, 0)) }; }, { drift: DD }),
  ] };
  // L9 the living room: Dad cheering on the couch (the game's last second), the TV goes black on "mid-game" (Mia at the wall
  // socket with the plug up, grinning); Dad AND Mom shout on "MIA"; crash on "PLUG"
  LN[9] = { look: 'froom', stage: (t, tag) => { const lv = SET.lv, c = SET.couch18; let s = MAP.LivCouch.clone().add(v3(-0.7, 0.55, 0)); const sn = c && c.getObjectByName('SitL'); if (sn) { sn.updateMatrixWorld(true); s = sn.getWorldPosition(v3()); }
    const tY = W(9, 'midgame') + 0.25; SET.sitCheer('dad', s, PI, t, { face: t < W(9, 'mia') ? 'happy' : 'scream' });
    if (t < W(9, 'mia')) stand('mom', lv(2.6, 0, 1.4), PI + 0.6, t, 'happy'); else SET.shout('mom', lv(2.6, 0, 1.4), PI + 0.6, t);
    const r = SET.yank('mia', lv(1.55, 0, 4.6), PI * 0.85, lv(1.75, 0.7, 6.4), yankK(t, TM[9].start, tY), t, { face: 'grin' });
    SET.livPlug.pull(sm(tY - 0.08, tY + 0.12, t), r.hand); SET.tvOn18(t < tY ? 1 : 0); return {}; }, subs: [
    sp('tv', 0, (A) => ({ P: SET.lv(-1.4, 2.3, 6.0), L: SET.lv(0.8, 1.0, 1.4) }), { drift: D0, beats: [B.crashIn('plug', 0.72, { lead: -0.05, dur: 0.3 })] }),
  ] };
  // L10 the kitchen: Mom at the blender, Mia yanks the cord on "blender", the lid pops, the pink jet hits the ceiling: whip UP to
  // the splat on "ceiling"; "MIA": Mom dripping pink, Mia's grin, crash on "PLUG"
  const KC = (x, y, z) => v3(MAP.K18Blender.x + x, MAP.Kitchen18.y + y, MAP.K18Blender.z + z);
  const blend = (t, tag) => { const tY = W(10, 'blender') + 0.25; SET.smoothie('mom', t > W(10, 'ceiling') + 0.25);
    const pmo = MAP.K18Mom, sock = MAP.K18Socket; S('mom', pmo, face(pmo, tag === 'plug' ? KC(2.0, 0, 3.6) : MAP.K18Mia) + (tag === 'plug' ? 0 : 0.35), { t, face: t < tY + 0.3 ? 'happy' : 'scream', calm: true }); SET.groundFeet('mom');
    const pm = MAP.K18Mia.clone(); const r = SET.yank('mia', pm, tag === 'plug' ? face(pm, KC(2.0, 0, 3.6)) : face(pm, sock), sock.clone().add(v3(0, 0, 0.12)), yankK(t, TM[10].start - 0.2, tY), t, { face: 'grin' });
    SET.blender18({ t, pull: sm(tY - 0.08, tY + 0.12, t), hand: r.hand, lid: sm(tY + 0.1, tY + 0.3, t), spray: sm(tY + 0.2, W(10, 'ceiling'), t) * (1 - sm(W(10, 'ceiling') + 0.6, W(10, 'mia'), t)),
      splat: sm(W(10, 'on'), W(10, 'ceiling') + 0.2, t), drip: sm(W(10, 'ceiling'), W(10, 'plug') + 0.5, t), level: 1 - 0.5 * sm(tY, W(10, 'ceiling'), t) }); };
  LN[10] = { look: 'froom', stage: (t, tag) => { blend(t, tag); return {}; }, subs: [
    sp('blend', 0, (A, t) => { const a = { P: KC(3.3, 2.05, 2.6), L: KC(-0.2, 1.45, 0.6) }; const L = a.L.clone().lerp(MAP.K18Ceiling.clone().add(v3(0, -0.5, 0)), eio((t - W(10, 'on')) / 0.4)); return { P: a.P, L }; }, { drift: D0 }),
    sp('plug', 'mia', (A) => ({ P: KC(2.0, 1.9, 3.6), L: KC(0.15, 1.35, 1.0) }), { drift: D0, beats: [B.crashIn('plug', 0.7, { lead: -0.05, dur: 0.3 })] }),
  ] };
  // L11 P2 by our hopscotch (afternoon, the jingle): Mia hopping on square 7 on ONE foot, Daniel beside her on the walk; behind
  // them across the road the truck pulls up and PARKS on "parked" (dip + bounce; the music still plays: it cuts on line 12's first
  // word); push to Mia on "Mia"
  const tPark11 = () => W(11, 'parked') + 0.12, tCut12 = () => W(12, 'the');
  const hopSet = (t, k, o = {}) => { const p7 = MAP.Hop['7'].clone(), pd = p7.clone().add(v3(1.3, 0, 0.35)); pd.y = SET.gy(pd.x, pd.z);
    if (o.danFree) stand('dan', pd, PI, t, 'happy'); else SET.freeze('dan', pd, PI, t, { face: o.dface || 'huge' });
    const r = SET.hopTip('mia', 'dan', p7, PI, k, t, { wob: o.wob ?? 0, face: o.mface }); return { r, p7, pd }; };
  const hopLight = t => sweep(t, [[tCut12() + 0.25, at(P2, 0.5, 0, -3.0)], [W(12, 'swung') - 0.1, at(P2, -1.5, 0, -4.4)], [W(12, 'she', 1), G(3.2, -2.6)], [W(12, 'stopped', 1) - 0.1, G(4.2, -2.85)],
    [W(13, 'swept'), G(4.6, -5.3)], [W(13, 'past') + 0.25, G(8.6, -5.4)]], { off: W(13, 'music') - 0.15 });
  const hopArm = t => scoopAt(t, G(4.2, -2.85, 1.2), 999, { tUp: W(12, 'light'), hover: 1.6, miss: true, retract: W(13, 'music') });
  LN[11] = { look: 'fday', stage: (t, tag) => { const D = parkAt(P2, t, tPark11(), { d: 9, v: 6 }); D.eyes = 0; D.idle = 0; truck(P2, D);
    const p7 = MAP.Hop['7'].clone(); SET.oneLeg('mia', p7, PI, t, { wob: 0.35, face: 'happy' }); const pd = p7.clone().add(v3(1.3, 0, 0.35)); pd.y = SET.gy(pd.x, pd.z); stand('dan', pd, PI - 0.2, t, 'happy'); return {}; }, subs: [
    sp('hop', 0, (A) => ({ P: tw(-3.4, 1.3, -6.3), L: tw(5.2, 1.4, -3.4) }), { drift: DS, beats: [B.push('mia', 0.8, 1.0)] }),
  ] };
  // L12 THE CUT on "The": the settle beat (the lens stops dead 0.3 s, then the slow push) on the frozen 2-shot; Mia WOBBLES on
  // "wobbled" (arms windmill); the red circle swings across the north lane toward her on "swung", the arm unfolds and its shadow
  // grows; "She" (2nd): closer, she TIPS onto Daniel's shoulder (his feet planted), crash on "tipped", and stops a frame before the
  // circle reaches them (its edge ~0.3 m short of her foot on "stopped" #2)
  LN[12] = { look: 'fday', stage: (t, tag) => { const sc = hopArm(t); truck(P2, { t, eyes: F.eyes(t, tCut12()), light: hopLight(t), arm: sc.arm, shadow: { ...sc.shadow, at: G(4.2, -2.85) } });
    const k = sm(W(12, 'she', 1), W(12, 'shoulder'), t); hopSet(t, k, { wob: sm(W(12, 'wobbled') - 0.1, W(12, 'wobbled') + 0.2, t) * (1 - k), mface: 'huge' }); return {}; }, subs: [
    sp('stop', 0, (A, t) => settle({ P: tw(2.0, 1.45, -1.4), L: tw(5.4, 1.3, -5.2) }, t, tCut12(), v3(0.5, 0, 0.1), 0.08, 1.6), { drift: 0 }),
    sp('tip', 'she#1', (A, t) => { const c = frOn(['mia', 'dan'], PI, -14, 5, 0.62, [G(4.2, -2.85)]); return c; }, { drift: DD, beats: [B.crashIn('tipped', 0.82, { lead: 0, dur: 0.35 })] }),
  ] };
  // ================================================================================================ ACT 2 (lines 13-25)
  // L13 the red circle slides OVER both (faces lit red, total stillness) and away on "swept"; "music" (the jingle returns): the
  // light goes out, the arm folds back, the camera starts moving again (pull back + orbit); both exhale on "breathed"
  LN[13] = { look: 'fday', stage: (t, tag) => { const sc = hopArm(t); truck(P2, { t, eyes: 1 - sm(W(13, 'music'), W(13, 'music') + 0.3, t), light: hopLight(t), arm: sc.arm, shadow: { ...sc.shadow, at: G(4.2, -2.85) } });
    const k = 1 - sm(W(13, 'we'), W(13, 'breathed') + 0.35, t); hopSet(t, k, { mface: t > W(13, 'breathed') ? 'exhale' : 'huge', dface: t > W(13, 'breathed') ? 'exhale' : 'huge' }); return {}; }, subs: [
    sp('over', 0, (A, t) => { const c = MAP.Hop['7'].clone().add(v3(0.65, 0, 0.18)); const P = c.clone().add(v3(0.4, 1.55, 3.4)), L = c.clone().add(v3(0, 1.45, 0));
      P.lerp(L, 0.04 * sm(TM[13].start, W(13, 'music'), t)); const u = eio((t - W(13, 'music')) / 1.4); P.add(v3(-1.0 * u, 0.25 * u, 1.2 * u)); return { P, L }; }, { drift: 0 }),
  ] };
  // L14 P3: the truck PARKS on "stop" (show the park), the music cuts, the settle; Daniel on the walk, a bee lands on his glasses
  // on "sat" and sits still (wings folded); crash on "glasses"; "The": close, the light hits his face (red) on "hit" (runs on into
  // line 15: "My eye watered": the static tear)
  const DAN3 = () => G(27, -5.2);
  const tPark14 = () => W(14, 'stop'), tSnap15 = () => W(15, 'scoop') + 0.03;
  const beeStage = (t, o = {}) => { const pd = DAN3(); SET.freeze('dan', pd, 0.15, t, { face: t > W(15, 'watered') - 0.1 ? 'tear' : 'huge' });
    const n = SET.nose('dan'), glass = n.p.clone().addScaledVector(n.dir, 0.12).add(v3(0, 0.2, 0)), bowl = n.p.clone().addScaledVector(n.dir, 0.68).add(v3(0, 0.05, 0));
    const tL = W(14, 'sat'), tF = W(15, 'flew');
    let bp, fly = 1; if (t < tL) { const u = eio((t - (tL - 1.2)) / 1.2); bp = glass.clone().add(v3(1.4 * (1 - u), 0.6 * (1 - u) + 0.15 * Math.sin(t * 9) * (1 - u), 1.2 * (1 - u))); }
    else if (t < tF) { bp = glass.clone(); fly = 0; } else { const u = clamp((t - tF) / (tSnap15() - tF)); bp = glass.clone().lerp(bowl, eio(u)).add(v3(0, 0.08 * Math.sin(u * 9), 0)); }
    const D = parkAt(P3, t, tPark14()); const sc = scoopAt(t, bowl, tSnap15(), { tUp: W(14, 'hit') - 0.3, hover: 0.9 });
    { const tH = W(15, 'nose') + 0.45; if (t >= tSnap15() + 0.02) { const hold = F.ik(bowl.clone().add(v3(0, 0.05, 0)), { pitch3: -1.05, lid: 1 }); hold.lid = 1;
      sc.arm = t < tH ? hold : F.armMix(hold, F.armFold(), eio((t - tH) / 1.2)); sc.arm.lid = 1; } }
    const light = sweep(t, [[tPark14() + 0.45, at(P3, 0, 0, -3.2)], [W(14, 'hit'), pd.clone()]]);
    const r = truck(P3, { ...D, light, arm: sc.arm, shadow: { ...sc.shadow, at: pd } });
    if (t < tSnap15()) SET.bee18.pose({ p: bp, yaw: n.dir ? Math.atan2(n.dir.x, n.dir.z) + PI / 2 : 0, t, fly, s: 1.5 });
    else SET.sprinkles(pd.clone().addScaledVector(n.dir, 0.35), tSnap15(), t, { r: 0.45, n: 40, from: r.head });
    return { pd, n }; };
  LN[14] = { look: 'fday', stage: (t, tag) => beeStage(t), subs: [
    sp('park', 0, (A, t) => settle({ P: tw(29.8, 1.75, -7.0), L: tw(25.8, 1.7, -1.0) }, t, tPark14() + 0.3, v3(0.6, 0, 0), 0.06, 1.2), { drift: 0 }),
    sp('bee', 'sat', (A) => faceL('dan', 0.2, -35, 0.1), { drift: DD, beats: [B.crashIn('glasses', 0.45, { lead: -0.05, dur: 0.3 })] }),
    sp('face', 'the', (A) => faceL('dan', 0.17, 40, 0.05), { drift: DD, beats: [B.push('hit', 0.92, 0.6)] }),
  ] };
  // L15 (the 'face' lens runs on to "The"): push on "eye"; "The": profile 2-shot Daniel + the scoop head; the bee lifts off on
  // "flew" INSIDE the light: SCOOP (crash) snaps shut an inch from his nose; sprinkles patter down; push to the nose on "nose"
  LN[15] = { look: 'fday', stage: (t, tag) => beeStage(t), subs: [
    sp('face', 0, null, { cont: true, beats: [B.push('eye', 0.85, 0.7)] }),
    sp('scoop', 'the', (A) => { const h = head('dan'), nd = SET.nose('dan').dir.setY(0).normalize(), sd = v3(-nd.z, 0, nd.x); return { P: h.clone().addScaledVector(nd, 1.1).addScaledVector(sd, 2.5).add(v3(0, 0.1, 0)), L: h.clone().addScaledVector(nd, 0.42).add(v3(0, -0.18, 0)) }; }, { drift: DD, beats: [B.crashIn('scoop', 0.72, { lead: -0.03, dur: 0.3 }), B.push('nose', 0.85, 0.6)] }),
  ] };
  // L16 P4 (PARK on "stop"): Mia on the walk with an ice cream cone + her red balloon, the truck behind; the string slips on
  // "slipped"; the balloon floats up into the red light on "floated" (the lens tilts up with it)
  const MIA4 = () => G(45, -5.3), tPark16 = () => W(16, 'stop'), tSnap17 = () => W(17, 'scoop') + 0.03;
  const balK = t => { const ts = W(16, 'slipped') + 0.05; return clamp((t - ts) / 1.0); };
  const balStage = (t, o = {}) => { const pm = MIA4(); const slip = sm(W(16, 'slipped') - 0.1, W(16, 'slipped') + 0.15, t);
    const r = SET.balloon('mia', pm, PI - 0.25, t, { slip, face: t > tPark16() + 0.35 ? 'huge' : 'happy' });
    if (o.lip) { CH.mia.setFace(SET.lipFace(t)); SET.tremble('mia', 0.02, t); }
    const h0 = r.string.clone().add(v3(0, 1.0, 0.05)), u = t - (W(16, 'slipped') + 0.05);
    const knot = u <= 0 ? h0 : h0.clone().add(v3(0.25 * u, 0.55 * u + 0.1 * u * u, 0.6 * u));
    const D = parkAt(P4, t, tPark16()); const sc = scoopAt(t, knot.clone().add(v3(0, 0.5, 0)), tSnap17(), { tUp: W(16, 'floated'), hover: 1.0 });
    const light = sweep(t, [[tPark16() + 0.45, at(P4, 0, 0, -3.2)], [W(16, 'floated'), G(45.5, -3.0)]]);
    const rr = truck(P4, { ...D, light, arm: sc.arm, shadow: { ...sc.shadow, at: G(45.4, -3.4) } });
    if (t < tSnap17()) SET.balloon18.pose(u <= 0 ? { knot, hand: r.string, t } : { knot, t, len: 0.9 });
    else SET.sprinkles(pm.clone().add(v3(0.2, 0, 0.35)), tSnap17(), t, { r: 0.55, n: 50, from: rr.head });
    return { pm, knot, r }; };
  LN[16] = { look: 'fday', stage: (t) => balStage(t), subs: [
    sp('bal', 0, (A, t) => { const a = settle(frOn(['mia'], PI - 0.25, 18, 8, 0.42, [MIA4().add(v3(0, 3.2, 0))]), t, tPark16() + 0.3, v3(0.5, 0, 0), 0.05, 1.0);
      a.L.add(v3(0, 1.4 * eio((t - W(16, 'floated') + 0.1) / 0.8), 0)); return a; }, { drift: 0 }),
  ] };
  // L17 SCOOP on "SCOOP" just above her pigtails (the balloon gone, a puff of sprinkles over her); "Her": Mia close (planned
  // tight), the trembling lip, eyes full, slow push
  LN[17] = { look: 'fday', stage: (t, tag) => balStage(t, { lip: tag === 'lip' }), subs: [
    sp('snap', 0, (A) => { const c = frOn(['mia'], PI - 0.25, 25, 12, 0.45, [MIA4().add(v3(0.4, 3.6, 1.0))]); return c; }, { drift: DD, beats: [B.crashIn([17, 'scoop'], 0.72, { lead: -0.05, dur: 0.3 })] }),
    sp('lip', 'her', (A) => faceL('mia', 0.3, 15, 0.05), { drift: DD, beats: [B.push('cry', 0.85, 1.0)] }),
  ] };
  // L18 P5 the crosswalk: Dad mid-road on the zebra with two heavy grocery bags, the truck pulls up beside the crosswalk and PARKS
  // on "parked" (dip + bounce), the music cuts: the settle on the wide from the north-walk corner (the kids in the foreground)
  const DADX = () => G(62, -0.6), KIDS5 = () => [G(63.0, -5.35), G(63.9, -5.05)];
  const tPark18 = () => W(18, 'parked') + 0.1, tSnap19 = () => W(19, 'scoop') + 0.03, tSnap21 = () => W(21, 'scoop') + 0.03;
  const orangeU = t => clamp((t - (W(19, 'rolled') - 0.25)) / (tSnap19() - W(19, 'rolled') + 0.25));
  const ORA = () => [G(61.55, -0.15, 0.1), G(60.9, 1.55, 0.1)];
  const xStage = (t, o = {}) => { const pd = DADX(), kidsF = KIDS5(); const dry = face(pd, kidsF[0]);
    const D = o.D || parkAt(P5, t, tPark18()), gone = t >= tSnap21();
    const light = o.light !== undefined ? o.light : sweep(t, [[tPark18() + 0.45, at(P5, 1.5, 0, -3.0)], [W(19, 'rolled'), ORA()[1]], [W(19, 'settled'), pd.clone()]]);
    let sc = { arm: undefined, shadow: undefined };
    if (t < tSnap19() + 1.2) sc = scoopAt(t, ORA()[1].clone(), tSnap19(), { tUp: W(19, 'orange'), hover: 1.0 });
    else if (t > W(20, 'smiled')) sc = scoopAt(t, pd.clone().add(v3(0, 1.5, 0)), tSnap21(), { tUp: W(20, 'smiled') + 0.1, hover: 1.6 });
    const r = truck(P5, { ...D, light, arm: sc.arm, shadow: sc.shadow ? { ...sc.shadow, at: t < tSnap19() + 1.2 ? ORA()[1] : pd } : undefined });
    if (!gone) { const fc = t < W(20, 'looked') ? 'huge' : (t < W(20, 'smiled') ? 'sideR' : 'soft');
      const rb = SET.carryBags('dad', pd, dry, t, { shake: o.shake ?? sm(W(19, 'his') - 0.3, W(19, 'shook') + 0.3, t), drop: sm(W(21, 'dropped') - 0.1, W(21, 'dropped') + 0.12, t), face: fc }); rb.place(); }
    else { SET.bag18[0].pose({ p: G(62.05, -0.55), yaw: dry + 0.3, o1: 0, o2: 1 }); SET.sprinkles(G(61.75, -0.3), tSnap21(), t, { r: 1.0, n: 70, from: r.head }); }
    if (t < tSnap19() && t > W(19, 'rolled') - 0.25) SET.orange18.roll(ORA()[0], ORA()[1], orangeU(t));
    if (t >= tSnap19()) SET.sprinkles(ORA()[1], tSnap19(), t, { r: 0.4, n: 30, from: r.head });
    if (o.kids !== false) { const fk = t < W(20, 'dad') ? 'sideL' : 'huge'; SET.freeze('dan', kidsF[0], face(kidsF[0], pd), t, { face: o.dface || fk }); SET.freeze('mia', kidsF[1], face(kidsF[1], pd), t, { face: o.mface || fk }); }
    return { pd, r }; };
  LN[18] = { look: 'fday', stage: (t) => xStage(t), subs: [
    sp('xwalk', 0, (A, t) => settle({ P: tw(68.3, 2.3, -5.6), L: tw(60.0, 1.4, 0.8) }, t, tPark18() + 0.3, v3(-0.5, 0, 0), 0.07, 1.3), { drift: 0 }),
  ] };
  // L19 low on the zebra stripes: an orange rolls out of the top of a bag, bump bump, toward the truck INTO the light: SCOOP
  // (crash); "The": the circle slides onto Dad and stays (settled); his arms tremble under the bags (growing) on "shook": push
  LN[19] = { look: 'fday', stage: (t) => xStage(t), subs: [
    sp('orange', 0, (A) => ({ P: tw(63.8, 0.55, 3.0), L: tw(61.2, 0.55, 0.3) }), { drift: DD, beats: [B.crashIn('scoop', 0.7, { lead: -0.05, dur: 0.3 })] }),
    sp('dad', 'the', (A) => frOn(['dad'], face(DADX(), KIDS5()[0]), 25, 10, 0.5), { drift: D0, beats: [B.push('shook', 0.82, 1.0)] }),
  ] };
  // L20 over the kids' shoulders to Dad in the red: frozen on the walk, eyes only moving ("frozen"); "Dad": Dad's face (30 %),
  // his eyes slide to them on "looked", the small soft smile on "smiled", slow push
  LN[20] = { look: 'fday', stage: (t) => xStage(t), subs: [
    sp('kids', 0, (A) => { const k = KIDS5(); const c = k[0].clone().lerp(k[1], 0.5); return { P: c.clone().add(v3(-0.6, 1.9, -2.5)), L: DADX().add(v3(0, 1.5, 0)) }; }, { drift: D0 }),
    sp('smile', 'dad', (A) => faceL('dad', 0.24, 10, 0.08), { drift: DD, beats: [B.push('smiled', 0.85, 0.9)] }),
  ] };
  // L21 his arm drops on "dropped" (a bag slides down), the huge scoop shadow on him; SCOOP (crash); "Just": the high wide of the
  // empty crosswalk: one grocery bag standing on the stripes, a puddle of sprinkles, the truck parked beside; push down
  LN[21] = { look: 'fday', stage: (t) => xStage(t), subs: [
    sp('drop', 0, (A) => frOn(['dad'], face(DADX(), KIDS5()[0]), 35, 14, 0.55, [DADX().add(v3(0, 3.4, 0))]), { drift: DD, beats: [B.crashIn('scoop', 0.75, { lead: -0.05, dur: 0.3 })] }),
    sp('empty', 'just', (A) => ({ P: tw(65.8, 5.2, -2.6), L: tw(61.6, 0.2, -0.1) }), { drift: DS, beats: [B.push('sprinkles', 0.85, 1.0)] }),
  ] };
  // L22 the jingle comes back bright on "jingle" (cruel): eyes off, light off, the arm folded; the truck pulls away east on "drove";
  // Daniel and Mia alone on the kerb from behind, the bag and the sprinkles on the stripes, the lens rising slowly
  LN[22] = { look: 'fday', stage: (t) => { const tGo = W(22, 'drove') - 0.25; const D = t < tGo ? { ...P5, t } : { ...F.leave(P5, t, tGo, { acc: 2.6, v: 8 }), t };
    D.eyes = 1 - sm(W(22, 'jingle'), W(22, 'jingle') + 0.25, t); D.idle = 1; return xStage(t, { D, light: null, dface: 'scared', mface: 'tears' }); }, subs: [
    sp('alone', 0, (A, t) => { const P = tw(63.2, 2.2, -8.6), L = tw(60.8, 1.0, -1.2); P.y += 0.6 * sm(TM[22].start, TM[23].start, t); L.lerp(tw(68.5, 1.6, 2.0), 0.35 * sm(W(22, 'drove'), TM[23].start, t)); return { P, L }; }, { drift: DS }),
  ] };
  // L23 CHASE MONTAGE (the route STAGING 1): run + vault FENCE A on "Over" (Mia behind with the red wagon, the leftover bag in it);
  // "Through": the corner yard, through the sprinkler arcs; "Mia": a dolly with Mia dragging her wagon across the lawn
  const RUN_A = [G(68.8, -5.4), G(74.6, -5.4)], YARD = [G(75.3, -9.6), G(79.5, -12.5), G(86.5, -15.5)];
  LN[23] = { look: 'fday', stage: (t, tag) => {
    if (tag === 'vault') { const tv0 = W(23, 'over') - 0.35, tv1 = W(23, 'fences') + 0.45; const A = tw(74.6, 0, -5.4), Bp = tw(75.3, 0, -9.6); onG(A); onG(Bp);
      if (t < tv0) SET.chase('dan', RUN_A, 5.8 * (1 - (tv0 - t) / (tv0 - TM[23].start)), t);
      else { const FA = MAP.FenceA; SET.vault('dan', A, Bp, { p: FA.vault.clone(), top: SET.gy(FA.vault.x, FA.vault.z + 0.4) + FA.h }, clamp((t - tv0) / (tv1 - tv0)), t); }
      const s = 4.0 * clamp((t - TM[23].start) / (W(23, 'through') - TM[23].start)); const r = SET.pullWagon('mia', G(67.2 + s, -5.5), -PI / 2, s + 2, t, {});
      SET.wagon18.behind(r.hand, -PI / 2, { dist: s + 2, load: 'bag' }); return {}; }
    if (tag === 'yard') { const u = clamp((t - W(23, 'through') + 0.2) / (W(23, 'mia') - W(23, 'through') + 0.2));
      SET.chase('dan', YARD, 2.4 + 5.2 * u, t); const m = SET.pathAt(YARD, 0.6 + 4.6 * u); const r = SET.pullWagon('mia', m.p, m.ry, 0.6 + 4.6 * u, t, {}); SET.wagon18.behind(r.hand, m.ry, { dist: 4.6 * u, load: 'bag' }); return {}; }
    const u = clamp((t - W(23, 'mia') + 0.1) / (TM[24].start - W(23, 'mia') + 0.1)); const m = SET.pathAt(YARD, 5.4 + 3.4 * u);
    const r = SET.pullWagon('mia', m.p, m.ry, 5.4 + 3.4 * u, t, {}); SET.wagon18.behind(r.hand, m.ry, { dist: 3.4 * u + 5, load: 'bag' });
    SET.chase('dan', YARD, 7.4 + 3.4 * u, t); return { m }; }, subs: [
    sp('vault', 0, (A) => ({ P: tw(78.4, 0.8, -4.5), L: tw(74.2, 1.2, -6.6) }), { drift: DF }),
    sp('yard', 'through', (A) => ({ P: tw(84.6, 2.3, -9.0), L: tw(79.2, 0.9, -12.9) }), { drift: DS }),
    sp('mia', 'mia', (A) => { const p = A.m.p; return { P: p.clone().add(v3(2.0, 1.6, 3.6)), L: p.clone().add(v3(0.3, 0.8, -0.2)) }; }, { drift: DF }),
  ] };
  // L24 C1 on Maple Ave: the truck ahead PARKS on "stop" (dip + bounce), the cut: the settle from behind the running kids; they
  // freeze mid-sprint on "froze"; "Me": side-on wide of the frozen sprint: Daniel on ONE foot (the hopscotch callback), Mia mid-
  // stride with her TONGUE out; her wagon still rolling... it stops by itself just short of the red edge; push to Mia on "Mia's"
  const DANC = () => G(92.6, -14.4), MIAC = () => G(93.6, -15.6), tPark24 = () => W(24, 'stop'), tFrz24 = () => W(24, 'froze');
  const wagC = t => { const u = clamp((t - tFrz24()) / (W(24, 'out') + 0.1 - tFrz24())); return G(94.5, -15.3 - 1.7 * (1 - (1 - u) * (1 - u))); };
  const c1Light = t => sweep(t, [[tPark24() + 0.45, at(C1, -2.0, 0, -2.6)], [W(24, 'me'), G(94.0, -19.6)], [W(25, 'the'), G(93.6, -16.4)], [W(25, 'sniffed'), DANC()]], { off: W(25, 'music') - 0.1 });
  const c1Stage = (t, o = {}) => { const D = o.D || parkAt(C1, t, tPark24());
    const sc = o.arm || { arm: undefined, shadow: undefined };
    truck(C1, { ...D, light: o.light !== undefined ? o.light : c1Light(t), arm: sc.arm, shadow: sc.shadow ? { ...sc.shadow, at: DANC() } : undefined });
    const tf = tFrz24();
    if (t < tf) { const k = (tf - t) * 6.2; SET.run('dan', DANC().add(v3(0, 0, k)), 0, 9 + 6.2 * t, t, { face: 'brave' }); SET.pullWagon('mia', MIAC().add(v3(0, 0, k)), 0, 6.2 * t, t, {});
      const h = SET.hand('mia', 'ArmR'); SET.wagon18.behind(h, 0, { dist: 6.2 * t, load: 'bag' }); }
    else { SET.sprintFreeze('dan', DANC(), 0, t, { oneFoot: true, wob: 0.6, face: o.dface || 'huge' }); SET.sprintFreeze('mia', MIAC(), 0, t, { face: 'tongue' });
      const wp = o.wag ? o.wag : wagC(t); SET.wagon18.pose({ p: wp, yaw: PI / 2, dist: 6.2 * tf + (wp.distanceTo(G(94.5, -15.3))), load: 'bag' }); }
    return { D }; };
  LN[24] = { look: 'fday', stage: (t) => c1Stage(t), subs: [
    sp('park', 0, (A, t) => settle({ P: tw(91.3, 1.7, -7.4), L: tw(95.6, 1.9, -17.5) }, t, tPark24() + 0.3, v3(0, 0, -1.2), 0.07, 1.2), { drift: 0 }),
    sp('side', 'me', (A, t) => { const a = frOn(['dan', 'mia'], 0, 95, 5, 0.6, [G(94.5, -17.1)]); return a; }, { drift: D0, beats: [B.push("mia's", 0.85, 0.7)] }),
  ] };
  // L25 C1 (same stop): the scoop swings back and hovers, SNIFFING side to side inches from Daniel's glasses (one foot, big shadow
  // on his face); crash on "glasses"; "Music": the jingle, the scoop retracts, eyes off, the truck drives off north, they run again
  const tGo25 = () => W(25, 'we') - 0.1;
  LN[25] = { look: 'fday', stage: (t) => { const pd = DANC(); SET.sprintFreeze('dan', pd, 0, t, { oneFoot: true, wob: 0 }); const n = SET.nose('dan');
    const tgt = n.p.clone().addScaledVector(n.dir, 0.78).add(v3(0, 0.12, 0));
    const sc = F.scoop(t, { at: tgt.clone().add(v3(0, -0.05, 0)), tSnap: 999, tUp: TM[25].start - 0.9, hover: 0.05, miss: true, retract: W(25, 'music'), sniff: [W(25, 'sniffed') - 0.15, W(25, 'music')] });
    const D = t < tGo25() ? { ...C1, t, idle: 1, eyes: 1 - sm(W(25, 'music'), W(25, 'music') + 0.25, t) } : { ...F.leave(C1, t, tGo25(), { acc: 2.4 }), t, eyes: 0 };
    const out = c1Stage(t, { D, arm: sc, dface: 'huge', wag: G(94.5, -17.0) });
    if (t > W(25, 'ran') - 0.1) { const s = 5.8 * (t - W(25, 'ran') + 0.1); SET.run('dan', pd.clone().add(v3(0, 0, -s)), 0, 20 + s, t, { face: 'brave' }); SET.pullWagon('mia', MIAC().add(v3(0, 0, -s)), 0, s, t, {});
      const h = SET.hand('mia', 'ArmR'); SET.wagon18.behind(h, 0, { dist: s, load: 'bag' }); }
    return { tgt }; }, subs: [
    sp('sniff', 0, (A, t) => { const h = head('dan'); const P = h.clone().add(v3(-2.4, 0.25, -1.6)), L = h.clone().add(v3(0.3, 0.1, -0.6)); const u = eio((t - W(25, 'music')) / 1.0); P.add(v3(-1.4 * u, 0.5 * u, 0.9 * u)); return { P, L }; },
      { drift: DD, beats: [B.crashIn('glasses', 0.8, { lead: -0.05, dur: 0.3 })] }),
  ] };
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
    truck(C3, { ...D, light: sweep(t, [[tPark26() + 0.45, at(C3, 1.0, 0, -3.6)], [W(26, 'by'), at(C3, 4.5, 0, -4.6)]]) });
    const { pm, pd } = c3Kids(t); const pl = plug3();
    if (t >= tFrz26()) { SET.freeze('mia', pm, 0, t, { face: 'huge' }); SET.freeze('dan', pd, 0, t, { face: t > W(26, 'hand') ? 'sideR' : 'huge' }); SET.reachTo('mia', 'ArmR', pl.clone().add(v3(-0.3, -0.1, 0.2))); }
    chk('pl26', pl.toArray().map(x => +x.toFixed(2)), kid3().pm.toArray().map(x => +x.toFixed(2)), kid3().pd.toArray().map(x => +x.toFixed(2)));
    return { pl }; }, subs: [
    sp('park', 0, (A, t) => settle({ P: at(C3, -6.5, 2.0, -6.8), L: at(C3, -0.6, 1.5, -1.5) }, t, tPark26() + 0.3, v3(0, 0, -0.8), 0.07, 1.2), { drift: 0 }),
    sp('plug', 'by', (A, t) => { const h = head('dan'); const a = { P: h.clone().add(v3(-2.2, 0.3, -0.6)), L: h.clone().add(v3(0, -0.1, 0)) }, b = { P: A.pl.clone().add(v3(-1.0, 0.45, -2.3)), L: A.pl.clone().add(v3(-0.35, -0.05, 0.15)) };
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
    sp('mem', 0, (A) => ({ P: tw(68.3, 2.3, -5.6), L: tw(60.0, 1.4, 0.8) }), { drift: DS }),
    sp('eyes', 'because', (A) => faceL('dan', 0.3, -25, 0.04), { drift: DD, beats: [B.push('driving', 0.85, 1.0)] }),
    sp('only', 'the#1', (A, t) => { const p = A.D.p; return { P: p.clone().add(v3(6.5, 2.2, 4.2)), L: p.clone().add(v3(0.5, 1.8, -0.5)) }; }, { drift: DF, beats: [B.push('truck', 0.85, 0.6)] }),
  ] };
  // L28 the jingle starts on "jingle" (eyes off); the engine rumbles, the WHEELS turn on "wheels": low at the front-left wheel as
  // the truck begins to roll past them; "Mia": tight 2-shot Daniel + Mia (frozen, still in the silence-habit) with the truck side
  // sliding past behind, Daniel whispering out of the corner of his mouth
  const c3Truck = (t, o = {}) => { const D = drive3(t); const tY = W(29, 'yanked');
    const plug = t < tY ? undefined : { k: sm(tY - 0.04, tY + 0.2, t), at: o.hand || plug3(), cable: t < tY + 0.12 ? 'speaker' : 'loose', t: t - tY };
    let P = { ...D, idle: 1, eyes: t < W(28, 'jingle') ? 1 : (t < tY ? 0 : F.eyes(t, tY)), plug };
    if (t > tY) P.light = F.spin(t, tY + 0.05, { w: 9, pitch: 1.15, r: 2.2 });
    const tLand = W(30, 'landed') + 0.05, tTurn = W(31, 'turned') - 0.3, tCrunch = W(32, 'crunch'), tCone = W(32, 'little');
    if (t > W(30, 'the') - 0.3) { P = F.selfPose(t, { tLand, tTurn, tCrunch, tCone, lightFrom: G(94.8, -66.5) }, P); P.plug = plug; }
    const r = F.pose(P);
    return { D, r, tCone }; };
  LN[28] = { look: 'fday', stage: (t, tag) => { const { D, r } = c3Truck(t); const { pm, pd } = kid3();
    SET.freeze('mia', pm, 0, t, { face: t > W(28, 'mia') ? 'wow' : 'huge' }); SET.reachTo('mia', 'ArmR', plug3().add(v3(-0.3, -0.1, 0.2)));
    if (t > W(28, 'mia') - 0.1) SET.whisperSide('dan', pd, 0, t, { to: pm }); else SET.freeze('dan', pd, 0, t, { face: 'brave' }); return { D }; }, subs: [
    sp('wheel', 0, (A) => ({ P: at(C3, 4.0, 0.45, -3.4), L: at(C3, 2.0, 0.55, -1.1) }), { drift: DF }),
    sp('mia', 'mia', (A) => frOn(['dan', 'mia'], 0, 62, 6, 0.6), { drift: DD }),
  ] };
  // L29 Mia's GRIN on "grinned"; she YANKS the plug out of the moving truck on "Yanked" (the cable whips loose; crash) and FREEZES
  // in the same frame on "froze", the plug held up in her fist, statue-still (the lens drifts, she does not)
  LN[29] = { look: 'fday', stage: (t, tag) => { const { pm, pd } = kid3(); const tY = W(29, 'yanked'); const pl = (() => { const r = c3Truck(Math.min(t, tY - 0.01)); return r.r.plug.clone(); })();
    const k = lerp(0, 0.4, sm(W(29, 'grinned'), tY - 0.1, t)) + 0.6 * sm(tY - 0.1, tY + 0.25, t); const r = SET.yank('mia', pm, 0, pl, k, SET.held(t, W(29, 'froze')), { face: t < tY + 0.5 ? 'grin' : 'huge' });
    c3Truck(t, { hand: r.hand }); SET.freeze('dan', pd, 0, t, { face: 'huge' }); return { pl, hand: r.hand }; }, subs: [
    sp('yank', 0, (A) => frOn(['mia', 'dan'], 0, 65, 8, 0.6, [A.pl]), { drift: DD, beats: [B.crashIn('yanked', 0.78, { lead: 0, dur: 0.3 })] }),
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
    if (t >= o.tCone - 0.05) { const pl = F.plop(t, o.tCone, o.r.foldPoint || o.r.head, at(C3, 2.6, 0.012, -0.3)); F.cone({ p: pl.p, yaw: 0.5, lie: pl.lie, glow: 1 - sm(o.tCone + 0.6, o.tCone + 1.3, t), ground: pl.ground, s: 1 }); }
    mapleFrozen(t); return { D: o.D, r: o.r }; }, subs: [
    sp('crunch', 0, (A, t) => { const b = { p: A.D.p, yaw: A.D.yaw }; return { P: at(b, 1.5, 1.9, -8.2), L: at(b, -0.2, 3.1, 0) }; }, { drift: DD, beats: [B.crashIn([32, 'crunch'], 0.75, { lead: -0.04, dur: 0.3 })] }),
    sp('cone', 'folded', (A, t) => { const c = at(C3, 2.6, 0.3, -0.3); const P = at(C3, 6.8, 2.1, -6.2).lerp(at(C3, 4.6, 0.9, -2.6), eio((t - W(32, 'folded')) / (W(32, 'cone') - W(32, 'folded') + 0.4))), L = at(C3, 1.6, 1.6, -0.4).lerp(c, eio((t - W(32, 'into')) / 0.6)); return { P, L }; }, { drift: DS }),
  ] };
  // L33 GOLDEN HOUR (fgold) at C3: the cone on its side on the road cracks open on "cracked"; frost-tinted figures tumble out, the
  // tint fading: the pigeon flaps away ("pigeon"), the bee buzzes off ("bee"); "the" (4th): Mia's red balloon floats up into her
  // hand ("balloon"), the paperboy sits up and puts his red cap back on, backwards ("paperboy" .. "cap")
  const CONE3 = () => onG(at(C3, 2.6, 0, -0.3));
  const goldStage = (t, o = {}) => { const c = CONE3(); F.cone({ p: c.clone(), yaw: 0.5, lie: 1, crack: sm(W(33, 'cracked') - 0.1, W(33, 'cracked') + 0.35, t), glow: 0, ground: true });
    F.pose({ ...C3, plug: { ground: { p: c.clone().add(v3(-1.3, 0, 0.8)), yaw: 0.4 } } }); F.G.visible = false;
    const fr = (t0) => 0.85 * (1 - sm(t0, t0 + 1.6, t));
    // the pigeon + the bee
    { const t0 = W(33, 'pigeon') - 0.25, u = clamp(t - t0); if (u > 0 && u < 1.6) SET.pigeon18.pose({ p: c.clone().add(v3(0.4 + 1.6 * u, 0.2 + 1.8 * u, -0.6 * u)), yaw: -0.8, t, flap: 1 }); }
    { const t0 = W(33, 'bee') - 0.2, u = clamp(t - t0); if (u > 0 && u < 1.5) SET.bee18.pose({ p: c.clone().add(v3(-0.5 - 1.2 * u, 0.4 + 1.0 * u + 0.15 * Math.sin(t * 8), 0.3 * u)), yaw: 1.2, t, fly: 1, s: 2.2 }); }
    // the orange rolls out (shown, not said)
    { const t0 = W(33, 'out') - 0.05; if (t > t0) SET.orange18.roll(c.clone().add(v3(0.3, 0.1, 0.3)), c.clone().add(v3(1.6, 0.1, 1.5)), clamp((t - t0) / 1.2)); }
    // Mia + Daniel, the balloon floating up into her hand
    const pm = onG(at(C3, 1.4, 0, -2.6)), pd = onG(at(C3, 0.6, 0, -3.4));
    const tb = W(33, 'balloon') - 0.3; const r = SET.balloon('mia', pm, face(pm, c) + 0.3, t, { slip: 0, face: t > W(33, 'balloon') ? 'happy' : 'wow' });
    if (t > tb) { const u = eio((t - tb) / 0.9); const k0 = c.clone().add(v3(0.2, 0.4, 0)), k1 = r.string.clone().add(v3(0, 1.0, 0.05)); SET.balloon18.pose(u < 1 ? { knot: k0.lerp(k1, u).add(v3(0, 0.6 * Math.sin(u * PI), 0)), t, len: 0.8 } : { knot: k1, hand: r.string, t }); }
    stand('dan', pd, face(pd, c) - 0.2, t, t > W(33, 'cracked') ? 'gasp' : 'huge');
    // the paperboy (lying by the cone) sits up and puts his cap back on
    const pp = onG(c.clone().add(v3(1.25, 0, -1.0))), tp = W(33, 'paperboy') - 0.2;
    if (t > W(33, 'cracked') + 0.2) { SET.sitUp('pboy', pp, face(pp, pd) , sm(tp, tp + 0.6, t), t); if (t > tp + 0.4) SET.capOn('pboy', pp, face(pp, pd), sm(W(33, 'cap') - 0.3, W(33, 'cap') + 0.25, t), t); else SET.cap('pboy', 'hand', { k: 0 }); SET.frost('pboy', fr(W(33, 'cracked'))); }
    if (o.dad) o.dad(c, pm, pd);
    return { c, pm, pd, pp }; };
  LN[33] = { look: 'fgold', stage: (t) => goldStage(t), subs: [
    sp('crack', 0, (A, t) => { const c = A.c; const P = c.clone().add(v3(1.7, 0.85, 2.1)), L = c.clone().add(v3(0, 0.4, 0)); L.lerp(c.clone().add(v3(1.0, 1.9, -0.6)), 0.5 * eio((t - W(33, 'pigeon') + 0.1) / 0.5) * (1 - eio((t - W(33, 'bee') + 0.1) / 0.4))); return { P, L }; }, { drift: DD }),
    sp('cap', 'the#3', (A) => frOn(['pboy'], face(A.pp, A.pd), 25, 12, 0.42), { drift: D0, beats: [B.push('cap', 0.86, 0.8)] }),
  ] };
  // L34 Dad tumbles out LAST on "And" (drops into Mia's wagon by the cone, still holding the other bag), frost in his eyebrows on
  // "Frost"; Mia hugs him on "hugged"; Dad stays stiff and whispers out of the corner of his mouth, eyes darting on "Is": push
  LN[34] = { look: 'fgold', stage: (t) => goldStage(t, { dad: (c, pm, pd) => {
    const wp = onG(c.clone().add(v3(-1.6, 0, 0.9))); const w = SET.wagon18.pose({ p: wp, yaw: PI / 2, lift: 0 }); const seat = w.tub.clone();
    const drop = 1 - sm(TM[34].start - 0.1, W(34, 'dad') + 0.25, t), bounce = 0.08 * Math.max(0, Math.sin((t - W(34, 'dad')) * 18)) * Math.exp(-(t - W(34, 'dad')) * 6) * (t > W(34, 'dad') ? 1 : 0);
    SET.sitOn('dad', seat.clone().add(v3(0, 1.1 * drop + bounce, 0)), PI / 2, t, { face: t > W(34, 'is') ? (Math.floor(t * 3) % 2 ? 'dartL' : 'dartR') : 'huge' });
    SET.dadLook({ frost: true }); SET.frost('dad', 0.55 * (1 - sm(W(34, 'frost'), TM[35].start, t)) + 0.15);
    if (t > W(34, 'hugged') - 0.2) SET.hugStiff('mia', 'dad', t, { face: 'relief' }); } }), subs: [
    sp('wagon', 0, (A) => frOn(['dad'], PI / 2, -40, 12, 0.55), { drift: D0, beats: [B.push('is', 0.85, 0.9)] }),
  ] };
  // L35 later, golden hour on Main Street at G1 (our hopscotch): the NEW mint truck (no arm, no cherry light, the FREE sign) giving
  // out free cones to a line of kids on the south walk ("free"); "Dad": Dad in the white cap + pink apron at the serving window,
  // Mia beside him at the big red MUSIC knob
  const DAD35 = () => G(6.95, 4.45), MIA35 = () => G(5.05, 4.12);
  const kidsLine = t => { const L = [['t1', -0.5, 5.95], ['v4', 0.6, 5.85], ['v9', 1.7, 5.95], ['t4', 2.8, 5.8], ['v20', 3.9, 5.7]]; for (const [id, x, z] of L) { const p = G(x, z); stand(id, p, face(p, DAD35()), t, 'happy'); } };
  const newTruck = (t, turn) => { FN.pose({ ...G1, t, eyes: 0 }); const kp = knobAt(G1, turn); return kp; };
  LN[35] = { look: 'fgold', stage: (t, tag) => { newTruck(t, 0); kidsLine(t);
    SET.dadLook({ cap: true, apron: true }); const pdd = DAD35(); const r = SET.lick('dad', pdd, face(pdd, G(4.6, 7.0)), t, { face: 'happy' });
    const pm = MIA35(); stand('mia', pm, face(pm, at(G1, -1.0, 1.35, 1.38)), t, 'grin'); SET.reachTo('mia', 'ArmR', at(G1, -1.0, 1.3, 1.5)); return { pm }; }, subs: [
    sp('line', 0, (A) => ({ P: tw(4.0, 7.5, -3.5), L: tw(4.0, 0.8, 5.0) }), { drift: DS, beats: [B.push('free', 0.88, 0.8)] }),
    sp('dad', 'dad', (A) => ({ P: tw(5.9, 2.0, 7.5), L: tw(6.0, 1.45, 3.9) }), { drift: D0 }),
  ] };
  // L36 Mia turns the knob OFF with a grin on "stops": Dad freezes mid-lick, ice cream on his nose ("freeze"): the settle beat as a
  // gag (the dead 0.3 s stop + the push on frozen Dad); Mia giggles, Daniel facepalms, smiling
  LN[36] = { look: 'fgold', stage: (t) => { newTruck(t, 1.9 * sm(W(36, 'stops') - 0.15, W(36, 'stops') + 0.15, t)); kidsLine(t);
    SET.dadLook({ cap: true, apron: true, cream: t > W(36, 'stops') }); const pdd = DAD35(); SET.lick('dad', pdd, face(pdd, G(4.6, 7.0)), SET.held(t, W(36, 'stops') + 0.05), { face: 'lick' });
    const pm = MIA35(); stand('mia', pm, face(pm, at(G1, -1.0, 1.35, 1.38)) + (t > W(36, 'just') ? 0.6 : 0), t, t > W(36, 'just') ? 'giggle' : 'grin'); if (t < W(36, 'just')) SET.reachTo('mia', 'ArmR', at(G1, -1.0, 1.3, 1.5));
    { const p = G(8.25, 4.75); SET.facepalm('dan', p, face(p, G(6.5, 6.55)) + 0.2, t); } return {}; }, subs: [
    sp('knob', 0, (A, t) => settle({ P: tw(6.9, 2.0, 7.6), L: tw(7.0, 1.45, 3.9) }, t, W(36, 'stops') + 0.05, v3(0.6, 0, 0), 0.08, 1.2), { drift: 0 }),
  ] };
  // L37 Daniel faces the lens on the walk by the hopscotch, golden hour, the jingle soft (face ~30 %, eyes in the top third), slow
  // push; HARD CUT on "stops" to dead silence: the extreme close-up of the red cherry light in the dark (fdark), still for 0.3 s,
  // then an imperceptible push; the whispered "don't move." over silence; 0.5 s of silence, end
  LN[37] = { look: 'fgold', lookOf: tag => tag === 'cherry' ? 'fdark' : 'fgold', stage: (t, tag) => {
    if (tag === 'cherry') { const tg = at(C3, 9, 0, -3.8); const r = F.pose({ ...C3, eyes: 0, cherryGlow: 1.0, light: { at: tg, r: 2.0, k: 1 } }); return { ch: r.cherry.clone(), tg }; }
    newTruck(t, 0); const p = G(3.2, -5.6); stand('dan', p, PI + 0.1, t, t > W(37, 'and') ? 'whisper' : 'normal'); return {}; }, subs: [
    sp('dan', 0, (A) => faceL('dan', 0.2, 8, 0.06), { drift: DD, beats: [B.push('truck', 0.85, 1.2)] }),
    sp('cherry', 'stops', (A, t) => { const c = A.ch; const dir = A.tg.clone().sub(c).normalize(); const P = c.clone().addScaledVector(dir, 1.75).add(v3(0, 0.25, 0)); P.lerp(c, 0.04 * sm(W(37, 'stops') + 0.3, TM[37].end + 0.8, t)); return { P, L: c.clone() }; }, { drift: 0 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install
  for (let i = 0; i < TM.length; i++) {
    const ln = LN[i]; if (!ln) continue;
    T.SUB[i] = ln.subs.map(s => { if (s.cont) return { cont: true, tag: s.tag, beats: s.beats || [] }; const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    T.SHOTS[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag), SB = spec && T.SUB[i].find(q => q.tag === spec.tag);
      // the gap before a line's first word still belongs to the previous segment (its tag): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === tag && !x.cont); if (q) { own = LN[j]; spec = q; SB = T.SUB[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = T.SUB[i][0]; }
      if (spec.cont) { for (let j = i - 1; j >= 0; j--) { const q = LN[j] && LN[j].subs.find(x => x.tag === spec.tag && !x.cont); if (q) { spec = { ...q, cont: true }; SB = T.SUB[j].find(x => x.tag === q.tag); break; } } }
      const t = E.CUR.T ?? E.T;
      pre(t);
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      { const gp = SET.gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.35) P.y = gp + 0.35; }
      const lk = own.lookOf ? own.lookOf(spec.tag) : own.look;
      look(lk, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      { const C = E.camera.position, gy = SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
      chk(i + spec.tag, 't', t.toFixed(2), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','));
    };
  }
}
