// s18 "Don't Move When The Music Stops" - ACT 1 (lines 0-12 = docs/shotlist.md S01-S22): the hook (the truck parked, the red
// circle sweeping the frozen north walk, the scoop arm over the frozen kids), the paperboy flashback (cap + sprinkles), the cherry
// spin + the pigeon SCOOP, the plug hero, the park-first rule (the music-cut beat), the town gags (jogger on one leg, Grandma
// mid-sneeze, Dad mid-shave, BEST STATUE trophies, the dog's seatbelt), Daniel + Mia "MIA, THE PLUG!" (toaster, TV, blender), the
// hopscotch: the truck parks, the music stops, Mia wobbles + tips onto Daniel's shoulder.
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [0, 12], shots: { i: fn }, sub: { i: [sub-shots] } })
// Self-contained (docs/ACT_NOTES.md "SHARED INIT"): builds world18 + the two trucks once (guarded on SET), ports sl18.js's helpers.
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence), never seconds: the user's voice will replace the Piper
// placeholder and these keys re-time with it. Lenses are re-solved every frame from the staged anchors and written into the
// sub-shot's P / L before cam(), so the engine's beats (crash-ins, pushes) and the drift ride on top. THE MUSIC-CUT BEAT (settle):
// the lens moves at a constant speed, stops DEAD on the cut (drift 0) for 0.3 s, then a slow eased push-in while the light sweeps.
import { world18 } from './m18/world18.js';
import { truck18 } from './m18/truck18.js';
export default function act1(E) {
  const { THREE, v3, PI, look, cam, S, SET, CH, B, clamp } = E;
  // ------------------------------------------------------------------------------------------------ SHARED INIT (docs/ACT_NOTES.md)
  if (!SET.W18) world18(E, {});
  const F = SET.F18 || (SET.F18 = truck18(E, {}));                       // MR. FROSTY (old truck)
  if (!SET.F18N) { SET.F18N = truck18(E, {}, { variant: 'new' });         // the NEW mint truck (35-36)
    SET.F18N.G.traverse(n => { if (n.isMesh && n.material && n.material.name === 'FrostyFreeSign' && n.material.map && !n.material.userData.flipU) {
      const m = n.material.map; m.wrapS = THREE.RepeatWrapping; m.repeat.x = -1; m.offset.x = 1; m.needsUpdate = true; n.material.userData.flipU = 1; } });
    if (SET.desatWorld) SET.desatWorld(); }
  SET.frosty = F;   // truck18() overwrites SET.frosty with the last instance
  const FN = SET.F18N;
  E.CAM.cutOffset = 0.03;
  // (hunt) the north-walk lamp at x 5 stood 0.7 m from hopscotch square 7: in every L11-L12 lens it grew out of Mia / stood
  // between the kids (hiding her hand on Daniel's shoulder). Moved 7 m east, once (a day-only lamp: no halo is lit in any s18 look).
  E.world.traverse(n => { if (n.name === 'LampClassic' && !n.userData.h18moved) { const p = n.getWorldPosition(v3()), q = SET.tw(5, 0, -6.25);
    if (Math.hypot(p.x - q.x, p.z - q.z) < 0.6) { n.position.x += 7; n.userData.h18moved = 1; n.updateMatrixWorld(true); } } });
  // ------------------------------------------------------------------------------------------------ looks
  const mkLook = (name, base, o) => { if (E.LOOKS[name]) return; const L = E.LOOKS[name] = { ...E.LOOKS[base], ...o }; if (L.sun && !L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z); };
  mkLook('fflash', 'fday', { sat: 0.72, con: 1.02, bri: 1.06, exp: 1.12 });   // the paperboy flashback (line 1): warm, less saturated
  // ------------------------------------------------------------------------------------------------ helpers
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act1: no word ${w} in line ${i}`); };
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
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.log('ACT1', k, ...a); };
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
  // (act1 fix) F.ik solves in the truck's CURRENT pose: o.spot poses the truck there first (pre() left it at AWAY)
  const scoopAt = (t, p, tSnap, o = {}) => { if (o.spot) { F.pose({ p: o.spot.p, yaw: o.spot.yaw || 0 }); F.G.updateMatrixWorld(true); } return F.scoop(t, { at: p, tSnap, tUp: o.tUp ?? tSnap - 2.0, hover: o.hover ?? 1.3, ...o }); };
  // ------------------------------------------------------------------------------------------------ every frame: props to defaults
  let KN = null;
  const pre = t => { hideTrucks(); if (SET.sprinkler18) SET.sprinkler18(t, 1); if (SET.dog18) SET.dog18({ t, click: 1, wag: 1 });
    if (SET.tvOn18) SET.tvOn18(1); if (SET.livPlug) SET.livPlug.pull(0); if (SET.blender18) SET.blender18({ t, pull: 0 }); if (SET.toaster18) SET.toaster18({ pull: 0, pop: 0 });
    if (!KN) KN = E.world.getObjectByName('MusicKnob18'); if (KN) KN.visible = false; };

  // ================================================================================================ ACT 1 (lines 0-12)
  // L0 HOOK, frame 0 MID-ACTION: the truck already PARKED at P0 (eyes lit, engine idle), the cherry's red circle sweeping along the
  // north walk over the frozen kid on one foot (v28), Daniel + Mia frozen behind him, the jogger + v33 further east; the lens already
  // pushing in. "freeze" a 10 % snap; "Because": nearer, the scoop arm unfolds and hovers over the frozen kid (miss: nobody moved);
  // "takes" crash onto the scoop head.
  const HOOKC = G(-19.0, -10.2);   // the hook lens's ground point (the frozen kids turn 3/4 to it)
  const hookStage = (t, o = {}) => {
    const kid = G(-17.6, -5.3);
    const light = sweep(t, [[-2, G(-21.5, -5.0)], [W(0, 'freeze'), kid.clone()], [W(0, 'because'), G(-15.4, -5.1)], [W(0, 'move') + 0.05, G(-19.2, -5.5)], [W(0, 'takes'), G(-17.8, -5.3)], [W(1, 'the') - 0.1, G(-16.5, -5.2)]]);
    const sc = scoopAt(t, kid.clone().add(v3(0, 1.0, 0)), 99, { spot: P0, tUp: W(0, 'because') - 0.45, hover: 1.5, miss: true, retract: W(0, 'you', 1) + 1.2 });
    const r = truck(P0, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: kid } });
    SET.oneLeg('v28', kid, face(kid, HOOKC) - 1.5, t, { wob: 0, face: 'huge' }); SET.oneLeg('v33', G(-13.8, -5.6), PI - 0.6, t, { wob: 0, face: 'huge' });
    SET.jogFreeze('jog', G(-11.5, -5.6), PI / 2 + 0.1, t); SET.freeze('v12', G(-20.5, 9.2), face(G(-20.5, 9.2), G(-20, 0)), t, { face: 'huge' });
    { const pd = G(-18.7, -4.2), pm = G(-19.8, -4.05), cam = HOOKC; SET.freeze('dan', pd, face(pd, cam) + 0.5, t, { face: 'huge' }); SET.freeze('mia', pm, face(pm, cam) + 0.7, t, { face: 'huge' }); }
    return { r, kid }; };
  LN[0] = { look: 'fday', stage: (t, tag) => hookStage(t), subs: [
    sp('hook', 0, (A, t) => { const P = tw(-19.0, 2.7, -10.2), L = tw(-18.6, 1.15, -2.6); return { P: P.lerp(L, 0.1 * sm(0, W(0, 'because'), t)), L }; }, { drift: DS, beats: [B.crashIn('freeze', 0.93, { lead: -0.04, dur: 0.3 })] }),
    sp('arm', 'because', (A, t) => ({ P: tw(-21.6, 2.1, -9.6), L: tw(-18.9, 2.3, -4.3) }), { drift: DS, beats: [B.crashIn('takes', 0.75, { lead: -0.06, dur: 0.35 })] }),
  ] };
  // L1 FLASHBACK (fflash) P1: the paperboy at the south kerb by his bike waves back at a neighbour on a porch, INSIDE the red
  // circle: the scoop shadow, SNAP just after "once"; "All": low on his red cap in a puddle of sprinkles beside the bike on its
  // kickstand; tilt down onto the puddle on "sprinkles" (a last few sprinkles still falling)
  const tSnap1 = () => W(1, 'once') + 0.22;
  LN[1] = { look: 'fflash', stage: (t, tag) => {
    const pb = G(-37.8, 5.4), ry = face(pb, G(-40, 12)) + 0.4;
    const light = sweep(t, [[-1, G(-36.5, 3.6)], [W(1, 'paperboy'), pb.clone()]], { pre: 5 });
    const sc = scoopAt(t, pb.clone().add(v3(0, 1.0, 0)), tSnap1(), { spot: P1, tUp: W(1, 'the') - 0.9, hover: 1.75 });
    const r = truck(P1, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: pb } });
    if (t < tSnap1()) SET.waveFreeze('pboy', pb, ry, t, t); else { SET.capProp(G(-38.0, 5.55, 0.02), 0.9); SET.sprinkles(pb, tSnap1(), t, { r: 0.8, n: 60, from: r.head });
      SET.sprinkles(G(-38.0, 5.55), W(1, 'and') - 0.45, t, { r: 0.05, n: 14, fall: 1 }); }
    const nb = G(-40.2, 10.0); S('v9', nb, face(nb, pb), { t, face: 'happy', calm: true, waveR: 1 }); SET.groundFeet('v9');
    return { pb }; }, subs: [
    sp('wave', 0, (A) => ({ P: tw(-35.6, 2.05, 7.9), L: tw(-38.0, 1.85, 4.2) }), { drift: D0, beats: [B.push('waved', 0.85, 0.8)] }),
    sp('cap', 'all', (A, t) => { const c = G(-38.0, 5.55); return { P: c.clone().add(v3(1.45, 0.95, 1.0)), L: c.clone().add(v3(-0.05, 0.42 - 0.2 * sm(W(1, 'and'), W(1, 'sprinkles') + 0.2, t), -0.1)) }; }, { drift: DD }),
  ] };
  // L2 P2 HERO from LOW at the front-left wheel: the cone + cherry; tilt up the cone on "cherry", the cherry spins up on "spins"
  // (the circle races round the truck), the 3-joint arm unfolds; "Anything": the lens swings to the pigeon in the circle on the
  // road; it takes off on "moving" (INSIDE the light): the SNAP on "scooped" (SFX only), a puff of sprinkles. One shot.
  const pigeonP = () => at(P2, 2.6, 0, -3.7);   // within the arm's reach
  LN[2] = { look: 'fday', stage: (t, tag) => {
    const pg = onG(pigeonP()), tS = W(2, 'scooped') + 0.12, tOff = W(2, 'moving') - 0.05, fl = sm(tOff, tOff + 0.15, t);
    const pp = pg.clone().add(v3(0.25 * fl * (t - tOff), 0.12 + 1.6 * clamp(t - tOff) * fl, -0.15 * fl));
    let light;
    if (t < W(2, 'anything')) light = F.spin(t, W(2, 'spins') - 0.2, { w: 7, pitch: 0.7, r: 2.2 }); else light = sweep(t, [[W(2, 'anything'), at(P2, 4.0, 0, -4.6)], [W(2, 'moving'), pg.clone()]]);
    if (t < W(2, 'spins') - 0.2) light = null;
    const sc = scoopAt(t, pp.clone(), tS, { spot: P2, tUp: W(2, 'spins'), hover: 1.2 });
    truck(P2, { t, light, arm: sc.arm, shadow: { ...sc.shadow, at: pg } });
    if (t < tS) SET.pigeon18.pose({ p: pp, yaw: 2.2, t, peck: t < tOff ? 1 : 0, flap: fl }); else SET.sprinkles(pg, tS, t, { r: 0.5, n: 40, from: pp });
    return { pg }; }, subs: [
    sp('hero', 0, (A, t) => { const P = at(P2, 7.0, 0.55, -2.7), L0 = at(P2, 1.6, 3.2, 0), L1 = at(P2, 0.2, 3.9, 0.3), L2 = pigeonP().add(v3(0, 0.95, 0));
      let L = L0.lerp(L1, eio((t - W(2, 'cherry') + 0.1) / 0.7)); L = L.lerp(L2, eio((t - W(2, 'anything') + 0.1) / 0.45)); return { P: P.lerp(at(P2, 5.2, 0.8, -5.9), eio((t - W(2, 'anything') + 0.1) / 0.55)), L }; },
      { drift: DD, beats: [B.crashIn('scooped', 0.85, { lead: 0.04, dur: 0.3 })] }),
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
  LN[4] = { look: 'fday', stage: (t, tag) => { const D = parkAt(P0, t, tPark4(), { d: 7, v: 7 }); truck(P0, { ...D, light: sweep(t, [[tPark4() + 0.4, at(P0, 1, 0, -3.2)], [tPark4() + 1.4, G(-18.6, -2.4)]]) }); return { D }; }, subs: [
    sp('track', 0, (A, t) => { const p = A.D.p; return { P: v3(p.x - 5.6, 0, 0).add(tw(0, 1.6, -2.6)).setX(p.x - 5.6), L: p.clone().add(v3(1.5, 0, 0)).setY(tw(0, 2.1, 0).y).setZ(p.z) }; }, { drift: DF }),
    sp('park', 'it', (A, t) => settle({ P: tw(-15.4, 1.45, -5.2), L: tw(-21.4, 2.3, 0.8) }, t, tPark4() + 0.25, v3(1.0, 0, 0), 0.08, 1.3), { drift: 0 }),
  ] };
  // L5 gags in the silence (P0 still parked, the circle on the walk): the jogger frozen on ONE leg just OUTSIDE the circle edge
  // (full body 3/4); "Grandma": on her porch mid-sneeze, face going red, waist-up, slow push
  LN[5] = { look: 'fday', stage: (t, tag) => {
    truck(P0, { t, light: sweep(t, [[-1, G(-20.4, -5.3)]]) });
    if (tag === 'gma') { SET.sneezeFreeze('gma', G(-40, -10.2), PI + 0.15, t, { red: sm(W(5, 'grandma'), W(5, 'midsneeze') + 0.4, t) }); return {}; }
    SET.jogFreeze('jog', G(-17.2, -5.5), PI / 2 + 0.15, t, { wob: 1 });
    // (user-voice fix) the near forearm crossed her face for the whole shot: the near arm pumps forward LOW (chest height), the far
    // arm back, the free leg kicked back AND out so it reads beside the standing leg from the 3/4-front lens (local to L5)
    SET.aim('jog', 'ArmL', -0.9, 0, -0.2); SET.aim('jog', 'ArmR', 0.45, 0, 0.35); SET.aim('jog', 'LegR', -0.95, 0, -0.45); CH.jog.g.updateMatrixWorld(true); return {}; }, subs: [
    // (user-voice fix) 3/4 front (was a true profile, lens tw(-17.0, 1.45, -2.0)): her face + glasses read, still one foot down
    sp('jog', 0, (A) => ({ P: tw(-18.6, 1.4, -2.0), L: tw(-17.3, 1.2, -5.5) }), { drift: D0, beats: [B.push('leg', 0.85, 0.6)] }),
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
    const pm = onG(kTab(-2.2, -1.75)), pd = onG(kTab(-3.2, -1.2)), po = onG(kTab(-2.7, 1.0));
    for (const [id, p, f] of [['mia', pm, 'wow'], ['dan', pd, 'gasp'], ['mom', po, 'gasp']]) stand(id, p, face(p, head('dad').setY(p.y)), t, f);
    return {}; }, subs: [
    // (user-voice fix) the razor fist (0.7 m in front of his face) hid the half beard: the lens 0.55 m into the room and 0.65 m to
    // his left (was Bath18Cam + (-0.38, 0.33, 0)): the beard half + the bare foamy cheek with the razor read, the fist at the edge
    sp('shave', 0, (A) => ({ P: MAP.Bath18Cam.clone().add(v3(-0.65, 0.03, 0.55)), L: head('dad').add(v3(-0.12, -0.30, 0)) }), { drift: DT, beats: [B.push('midshave', 0.9, 0.6)] }),
    sp('table', 'half', (A) => { const h = head('dad'); return { P: h.clone().add(v3(2.4, 0.5, 0.6)), L: h.clone().add(v3(-0.8, -0.5, -0.4)) }; }, { drift: D0 }),
  ] };
  // L7 the school hallway: a lateral dolly along the trophy case, every cup a tiny frozen statue, "BEST STATUE" plates; "Our"
  // (2nd): our lawn, the dog clicks his seatbelt (collar -> the buckle on the doghouse door post) on "seatbelt", low at dog height
  LN[7] = { look: 'froom', lookOf: tag => tag === 'dog' ? 'fday' : 'froom', stage: (t, tag) => {
    if (tag === 'dog') SET.dog18({ t, click: sm(W(7, 'wears'), W(7, 'seatbelt') + 0.15, t), wag: 1 }); return {}; }, subs: [
    sp('trophy', 0, (A, t) => { const Tk = MAP.School18Track, u = sm(TM[7].start, W(7, 'our', 1), t); return { P: Tk.a.clone().lerp(Tk.b, 0.15 + 0.5 * u), L: Tk.look.clone().add(v3(0, 0, 0.9 - 1.6 * u)) }; }, { drift: DT }),
    sp('dog', 'our#1', (A) => ({ P: MAP.Dog18.clone().add(v3(1.9, 0.75, 1.9)), L: MAP.Dog18.clone().add(v3(-0.3, 0.45, -0.3)) }), { drift: D0, beats: [B.push('seatbelt', 0.9, 0.7)] }),
  ] };
  // L8 the kitchen: Daniel (glasses, blue hoodie) waves at the lens on "I'm"; "And": Mia, grinning, yanks the toaster plug on
  // "unplugs" (the toast sinks dead), crash on the plug in her fist; "everything": a quick insert at the curb at P2: Mia staring
  // wide-eyed at the truck's yellow plug across the road, Daniel pulls her back by the collar (visual only)
  const KCAM8 = () => v3(MAP.Kitchen18.x - 2.0, MAP.Kitchen18.y, MAP.Kitchen18.z - 4.4);   // the L8 kitchen lens's floor point
  const yankK = (t, tA, tY) => lerp(0, 0.4, sm(tA, tY - 0.12, t)) + 0.6 * sm(tY - 0.12, tY + 0.3, t);
  LN[8] = { look: 'froom', lookOf: tag => tag === 'curb' ? 'fday' : 'froom', stage: (t, tag) => {
    if (tag === 'curb') { const r = truck(P2, { t, eyes: 0 }); const pm = G(7.0, -4.75), pd = G(7.75, -5.05), ry = face(pm, r.plug);
      stand('mia', pm, ry, t, 'wow'); stand('dan', pd, ry, t, 'gasp'); SET.collarPull('dan', 'mia'); return { plug: r.plug }; }
    const sock = MAP.K18TSocket, pm = sock.clone().add(v3(0.5, 0, 0.85)); pm.y = SET.gy(pm.x, pm.z);
    const k = yankK(t, W(8, 'and') - 0.3, W(8, 'unplugs') - 0.2); const r = SET.yank('mia', pm, face(pm, sock) + 0.9, sock.clone().add(v3(0, 0, 0.12)), k, t, { face: 'grin' });
    SET.toaster18({ pull: sm(W(8, 'unplugs') - 0.3, W(8, 'unplugs') - 0.1, t), hand: r.hand, pop: 0 });
    const pd = v3(MAP.Kitchen18.x + 2.2, 0, MAP.Kitchen18.z - 3.65); pd.y = SET.gy(pd.x, pd.z); S('dan', pd, face(pd, KCAM8()), { t, face: 'happy', calm: true, waveR: t < W(8, 'and') + 0.3 ? 1 : 0 }); SET.groundFeet('dan');
    return {}; }, subs: [
    sp('wave', 0, (A, t) => { const w = 0.35 + 0.5 * eio((t - W(8, 'and') + 0.1) / 0.6), L = head('dan').lerp(head('mia'), w); L.y -= 0.3;
      // hunt: on 'unplugs' the lens also travels 35 % of the way to Mia (she was ~10 % of the frame at the yank)
      const P = KCAM8().setY(MAP.Kitchen18.y + 2.0); P.lerp(head('mia').setY(P.y), 0.35 * eio((t - W(8, 'mia') + 0.1) / 0.7)); return { P, L }; }, { drift: D0, beats: [B.crashIn('unplugs', 0.8, { lead: 0.05, dur: 0.35 })] }),
    sp('curb', 'everything', (A) => { const k = G(7.35, -4.9), P = A.plug.clone().lerp(k, 0.4); P.y = k.y + 0.95; return { P, L: k.clone().add(v3(0, 1.1, 0)) }; }, { drift: DD }),
  ] };
  // L9 the living room: Dad cheering on the couch (the game's last second), the TV goes black on "mid-game" (Mia at the wall
  // socket with the plug up, grinning); Dad AND Mom shout on "MIA"; crash on "PLUG"
  LN[9] = { look: 'froom', stage: (t, tag) => { const lv = SET.lv, c = SET.couch18; let s = MAP.LivCouch.clone().add(v3(-0.7, 0.55, 0)); const sn = c && c.getObjectByName('SitL'); if (sn) { sn.updateMatrixWorld(true); s = sn.getWorldPosition(v3()); }
    const tY = W(9, 'midgame') + 0.25; SET.sitCheer('dad', s, PI, t, { face: t < W(9, 'mia') ? 'happy' : 'scream' });
    { const pmo = lv(1.0, 0, -1.9), ry = face(pmo, lv(1.55, 0, 5.55)); if (t < W(9, 'mia')) stand('mom', pmo, ry, t, 'happy'); else SET.shout('mom', pmo, ry, t); }
    const r = SET.yank('mia', lv(1.55, 0, 5.55), -1.855, lv(1.75, 0.7, 6.4), yankK(t, TM[9].start, tY), t, { face: 'grin' });
    SET.livPlug.pull(sm(tY - 0.08, tY + 0.12, t), r.hand); SET.tvOn18(t < tY ? 1 : 0); return {}; }, subs: [
    // a fast whip from Dad cheering on the couch to Mia at the TV socket on "mid-game" (the TV goes black as it lands)
    sp('tv', 0, (A, t) => { const u = eio((t - W(9, 'midgame') + 0.2) / 0.32); return { P: SET.lv(3.8, 1.7, 3.2).lerp(SET.lv(2.9, 1.55, 4.2), u), L: SET.lv(-0.1, 1.2, -0.9).lerp(SET.lv(1.39, 1.15, 5.5), u) }; }, { drift: D0, beats: [B.crashIn('plug', 0.8, { lead: -0.05, dur: 0.3 })] }),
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
    sp('blend', 0, (A, t) => { const a = { P: KC(3.6, 2.7, 2.8), L: KC(-0.2, 1.45, 0.6) }; const L = a.L.clone().lerp(MAP.K18Ceiling.clone().add(v3(0, -0.5, 0)), eio((t - W(10, 'on')) / 0.4)); return { P: a.P, L }; }, { drift: D0 }),
    sp('plug', 'mia', (A) => ({ P: KC(2.8, 2.6, 4.6), L: KC(0.2, 1.8, 1.0) }), { drift: D0, beats: [B.crashIn('plug', 0.85, { lead: -0.05, dur: 0.3 })] }),
  ] };
  // L11 P2 by our hopscotch (afternoon, the jingle): Mia hopping on square 7 on ONE foot, Daniel beside her on the walk; behind
  // them across the road the truck pulls up and PARKS on "parked" (dip + bounce; the music still plays: it cuts on line 12's first
  // word); push to Mia on "Mia"
  const tPark11 = () => W(11, 'parked') + 0.12, tCut12 = () => W(12, 'the');
  const hopSet = (t, k, o = {}) => { const p7 = MAP.Hop['7'].clone(), pd = p7.clone().add(v3(1.3, 0, 0.35)); pd.y = SET.gy(pd.x, pd.z);
    if (o.danFree) stand('dan', pd, PI, t, 'happy'); else SET.freeze('dan', pd, PI, t, { face: o.dface || 'huge' });
    const r = SET.hopTip('mia', 'dan', p7, PI, k, t, { wob: o.wob ?? 0, face: o.mface }); return { r, p7, pd }; };
  const hopLight = t => sweep(t, [[tCut12() + 0.25, at(P2, 0.5, 0, -3.0)], [W(12, 'swung') - 0.1, at(P2, -1.5, 0, -4.4)], [W(12, 'she', 1), G(2.8, -1.7)], [W(12, 'stopped', 1) - 0.1, G(4.0, -2.3)], [W(13, 'the') - 0.02, G(4.0, -2.3)],
    [W(13, 'swept'), G(4.6, -5.3)], [W(13, 'past') + 0.25, G(8.6, -5.4)]], { off: W(13, 'music') - 0.15 });
  const hopArm = t => scoopAt(t, G(4.2, -2.85, 1.2), 999, { spot: P2, tUp: W(12, 'light'), hover: 1.6, miss: true, retract: W(13, 'music') });
  // (hunt) TWO sub-shots: "Today, it parked": over the kids' backs from the north walk, the truck pulling up + PARKING across the
  // road behind them (the park beat read: it was a sliver on the frame edge); "Mia": from the south-west kerb, nearer, Mia on one
  // foot 3/4 to us (her face; before: her back / profile). Mia keeps the same facing (PI - 0.6) into L12 (PI): no flip on the cut.
  const MIA11RY = PI - 0.6;
  LN[11] = { look: 'fday', stage: (t, tag) => { const D = parkAt(P2, t, tPark11(), { d: 9, v: 6 }); D.eyes = 0; D.idle = 0; truck(P2, D);
    const p7 = MAP.Hop['7'].clone(); SET.oneLeg('mia', p7, MIA11RY, t, { wob: 0.35, face: 'happy' }); const pd = p7.clone().add(v3(0.6, 0, 1.2)); pd.y = SET.gy(pd.x, pd.z);
    // (user-voice fix) 'mia': Daniel turned to the west (between Mia and the lens) so his face + glasses read; 'hop' unchanged
    stand('dan', pd, tag === 'mia' ? face(pd, tw(2.6, 0, -4.6)) : face(pd, p7) - 0.5, t, 'happy'); return {}; }, subs: [
    sp('hop', 0, (A, t) => ({ P: tw(6.8, 2.0, -9.0), L: tw(4.2, 1.45, -2.3) }), { drift: DS }),
    // (user-voice fix) from the west, further back (was tw(3.0, 1.35, -3.9) on Mia's head: Daniel cut at the right edge, head out
    // of frame by ~90 %): Mia on one foot 3/4 + Daniel (glasses) beside her, both whole through the push
    sp('mia', 'mia', (A, t) => ({ P: tw(1.6, 1.5, -3.0), L: tw(4.95, 1.15, -5.0) }), { drift: DS, beats: [B.push('one', 0.9, 0.8)] }),
  ] };
  // L12 THE CUT on "The": the settle beat (the lens stops dead 0.3 s, then the slow push) on the frozen 2-shot; Mia WOBBLES on
  // "wobbled" (arms windmill); the red circle swings across the north lane toward her on "swung", the arm unfolds and its shadow
  // grows; "She" (2nd): closer, she TIPS onto Daniel's shoulder (his feet planted), crash on "tipped", and stops a frame before the
  // circle reaches them (its edge ~0.3 m short of her foot on "stopped" #2)
  LN[12] = { look: 'fday', stage: (t, tag) => { const sc = hopArm(t); truck(P2, { t, eyes: F.eyes(t, tCut12()), light: hopLight(t), arm: sc.arm, shadow: { ...sc.shadow, at: G(4.2, -2.85) } });
    const k = sm(W(12, 'she', 1), W(12, 'shoulder'), t); hopSet(t, k, { wob: sm(W(12, 'wobbled') - 0.1, W(12, 'wobbled') + 0.2, t) * (1 - k), mface: 'huge' }); return {}; }, subs: [
    // (user-voice fix, pass 2) kids small + the truck out of frame (pre-fix: the lens stood on the road between them, tw(2.6, 1.45,
    // -1.2) / tw(4.5, 1.3, -2.5)). The kids face the truck, and the cone + cherry sit 8 m behind them on the truck roof, so the only
    // lens that holds both is the truck's own: 'stop' looks from behind + above the cherry, east of it (fov 27): the cherry + the
    // whipped swirl + the folded scoop in the foreground, the red light reaching the frozen kids, both whole (east, so the scoop's
    // swing on "over" passes beside Mia, not over her face; it wipes past Daniel ~0.2 s on "swung"). 'tip' cuts in close + frontal from
    // the road (fov 60, above the speaker cable): the kids larger, the scoop dome swinging in over the top-left corner (clear of
    // their heads). Same side of the line as L13's 'over' (south): the cut reads.
    sp('stop', 0, (A, t) => settle({ P: tw(7.5, 10.2, 6.4), L: tw(5.0, 0.95, -5.4) }, t, tCut12(), v3(0.5, 0, 0.1), 0.08, 1.6), { drift: 0, fov: 27 }),
    sp('tip', 'she#1', (A, t) => ({ P: tw(5.5, 1.75, 0.3), L: tw(5.15, 1.7, -5.4) }),
      { drift: DD, fov: 60, beats: [B.crashIn('tipped', 0.9, { lead: 0, dur: 0.35 })] }),
  ] };
  // ------------------------------------------------------------------------------------------------ install
  const LINES = [0, 12], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    sub[i] = ln.subs.map(s => { const o = { ...s }; delete o.lens; o.P = [0, 0, 0]; o.L = [0, 0, -1]; return o; });
    shots[i] = () => {
      const tag = E.CUR.tag || ln.subs[0].tag; let own = ln, spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      // a tag of an earlier act1 line (a continued segment): stage + lens it with the line that owns it
      if (!spec) { for (let j = i - 1; j >= LINES[0]; j--) { const q = LN[j].subs.find(x => x.tag === tag); if (q) { own = LN[j]; spec = q; SB = sub[j].find(x => x.tag === tag); break; } } }
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? E.T;
      pre(t);
      const A = own.stage(t, spec.tag) || {};
      let { P, L } = spec.lens(A, t);
      { const O = globalThis.A1OVR && globalThis.A1OVR[spec.tag]; if (O) { if (O.P) P = v3(...O.P); if (O.L) L = v3(...O.L); } }   // DEV hook (TEST=a18x)
      { const gp = SET.gy(P.x, P.z); if (gp !== null && gp !== undefined && P.y < gp + 0.35) P.y = gp + 0.35; }
      look(own.lookOf ? own.lookOf(spec.tag) : own.look, L);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      // the drift orbits / cranes around L: never let it take the lens into the ground
      { const C = E.camera.position, gy = SET.gy(C.x, C.z); if (gy !== null && gy !== undefined && C.y < gy + 0.35) { C.y = gy + 0.35; E.camera.updateMatrixWorld(true); } }
      if (globalThis.CAMLOG) globalThis.CAMLOG.push([t.toFixed(2), i, spec.tag, E.camera.position.toArray().map(x => x.toFixed(2)).join(','), P.toArray().map(x => x.toFixed(2)).join(',')]);
    };
  }
  return { lines: LINES, shots, sub };
}
