// s18 MODEL REVIEW 2: CAST + POSES on the REAL sets and props (world18 + the bpy MR. FROSTY truck18), from the STAGING.md angles
// (fov 85, wide enough to read characters + environment), no word captions. Review stills only (sets.js / the acts untouched).
//   TEST=rv18cast STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Views (slot = view, not story line):
//  0 hook P0 frozen street        1 paperboy wave by his bike P1     2 jogger one leg + circle edge    3 Grandma sneeze waist-up
//  4 bathroom: Dad mid-shave       5 kitchen: Daniel waves, Mia yanks the toaster plug                  6 P2 curb: collar pull + truck plug
//  7 living room yank / cheer      8 kitchen blender yank + Mom      9 hopscotch wide (truck P2 behind) 10 the tip, low 2-shot
// 11 bee: Daniel + scoop at nose  12 Mia cone + balloon (P4)         13 Mia lip close                  14 Dad crossing with bags
// 15 Dad arm dropped / smile      16 kids frozen on the walk         17 vault fence A + wagon lift     18 Mia pulls the wagon
// 19 frozen sprint C1 side-on     20 sniff at C2 (profile)           21 C3 frozen by the plug          22 the YANK at C3 (plug high)
// 23 paperboy sits up, cap on     24 Dad in the wagon + bag, Mia hug 25 Dad lick, cream nose; Daniel facepalm; Mia giggle
// 26 Daniel medium by hopscotch (gold)   27 seated Dad close (couch, sole check)   28 crouch side   29 facepalm close
import { world18 } from '../story/m18/world18.js';
import { truck18 } from '../story/m18/truck18.js';
import { nocap } from './rv14_nocap.js';
export default function (E, T) {
  nocap();
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  world18(E, {});
  const F = truck18(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, MAP = SET.MAP, lv = SET.lv, PK = k => SET.T18.park(k);
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const self = ids => ids.map(id => id + ':' + clashS(SET.selfClash(id))).join(' ');
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const G = (x, z) => { const p = tw(x, 0, z); p.y = SET.gy(p.x, p.z); return p; };
  const at = (spot, x, y, z) => { const g = new THREE.Object3D(); g.position.copy(spot.p); g.rotation.y = spot.yaw; g.updateMatrixWorld(true); return g.localToWorld(v3(x, y, z)); };
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // ry so that p faces P
  const arr = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const frOn = (ids, ry, rel = 0, el = 8, fill = 0.55, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const q of extra) b.expandByPoint(q);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = ry + PI + rel * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P, L: c }; };
  const V = (i, lk, fn, fov = 85) => { const SB = { tag: 'rv', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0, fov };
    T.SHOTS[i] = (u, tt) => { const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L))); SB.P = arr(r.P); SB.L = arr(r.L); if (r.fov) SB.fov = r.fov; delete SB.P1; delete SB.L1; cam(); };
    T.SUB[i] = [SB]; };
  const P0 = PK('P0'), P1 = PK('P1'), P2 = PK('P2'), P3 = PK('P3'), P4 = PK('P4'), P5 = PK('P5'), C1 = PK('C1'), C2 = PK('C2'), C3 = PK('C3');
  const truck = (spot, o = {}) => { F.G.visible = true; return F.pose({ ...spot, eyes: 1, ...o }); };

  // 0 HOOK (P0): frozen street, the light sweeping the north walk over a frozen kid; Daniel + Mia far left
  V(0, 'fday', t => { const tgt = G(-17.5, -5.3); truck(P0, { light: { at: tgt, r: 2.3 } });
    SET.oneLeg('v28', G(-17.6, -5.3), PI + 0.3, t, { wob: 0, face: 'huge' }); SET.oneLeg('v33', G(-15.2, -5.0), PI - 0.6, t, { wob: 0, face: 'huge' });
    SET.jogFreeze('jog', G(-11.5, -5.6), PI / 2 + 0.1, t); SET.freeze('dan', G(-25.6, -6.0), PI / 2 + 0.5, t); SET.freeze('mia', G(-24.8, -5.4), PI / 2 + 0.4, t, { face: 'huge' });
    chk(0, 'feet', feet(['v28', 'v33', 'jog', 'dan', 'mia'])); return { P: tw(-31.5, 1.3, -6.2), L: tw(-18.5, 1.5, -2.5) }; });
  // 1 the paperboy by his bike at the south kerb (P1), waving at a porch, frozen
  V(1, 'fday', t => { truck(P1, { light: { at: G(-37.6, 5.2), r: 2.3 } }); const p = G(-37.8, 5.4);
    SET.waveFreeze('pboy', p, face(p, G(-40, 12)) + 0.4, 0.6, t + 1); chk(1, 'pboy', { self: self(['pboy']), feet: feet(['pboy']) });
    return frOn(['pboy'], face(p, G(-40, 12)) + 0.4, -35, 8, 0.5, [MAP.PaperBike18]);});
  // 2 the jogger frozen on one leg just OUTSIDE the circle edge, full body 3/4
  V(2, 'fday', t => { truck(P0, { light: { at: G(-20.5, -5.3), r: 2.3 } }); SET.jogFreeze('jog', G(-17.4, -5.5), PI / 2 + 0.15, t);
    chk(2, 'jog', { self: self(['jog']), feet: feet(['jog']) }); return frOn(['jog'], PI / 2 + 0.15, -40, 6, 0.6);});
  // 3 Grandma mid-sneeze on her porch, waist-up from the walk
  V(3, 'fday', t => { const p = G(-40, -10.2); SET.sneezeFreeze('gma', p, PI + 0.15, t); chk(3, 'gma', { self: self(['gma']), feet: feet(['gma']) });
    const h = head('gma'); return { P: h.clone().add(v3(0.9, -0.35, 3.2)), L: h.clone().add(v3(0, -0.55, 0)) }; });
  // 4 the bathroom from the mirror: Dad frozen razor mid-cheek, half the beard + foam
  V(4, 'froom', t => { const p = MAP.Bath18Dad.clone(); SET.dadLook({ beard: 'half', foam: true });
    const r = SET.shave ? SET.shave('dad', p, 0, t) : (S('dad', p, 0, { t, face: 'huge', calm: true }), SET.groundFeet('dad'), null);
    if (r && r.razor) { SET.razor18pose(r.razor.p, r.razor.q); SET.razor18.scale.setScalar(r.razor.s); } chk(4, 'shave', r ? { err: +(r.err || 0).toFixed(3), gap: +(r.gap || 0).toFixed(3), self: self(['dad']) } : 'no SET.shave');
    const C = MAP.Bath18Cam; return { P: C, L: head('dad').add(v3(0, -0.6, 0)) };});
  // 5 kitchen: Daniel waving at the lens, Mia yanks the toaster plug
  V(5, 'froom', t => { const k = 0.95; SET.toaster18 && SET.toaster18({ pull: 0, pop: 0 });
    const sock = MAP.K18TSocket; const pm = sock.clone().add(v3(0.1, 0, 1.05)); pm.y = SET.gy(pm.x, pm.z);
    const r = SET.yank('mia', pm, face(pm, sock), sock.clone().add(v3(0, 0, 0.12)), k, t); SET.toaster18({ pull: 1, hand: r.hand, pop: 0 });
    const pd = MAP.K18Mom.clone().add(v3(-1.0, 0, 1.4)); pd.y = SET.gy(pd.x, pd.z); S('dan', pd, PI * 0.95, { t, face: 'happy', calm: true, waveR: 1 }); SET.groundFeet('dan');
    chk(5, 'k', { self: self(['mia', 'dan']), feet: feet(['mia', 'dan']) });
    const c = pd.clone().lerp(pm, 0.5); return frOn(['mia', 'dan'], PI, 10, 8, 0.6);});
  // 6 the curb at P2: Mia staring wide-eyed at the truck's yellow plug across the road, Daniel pulls her back by the collar
  V(6, 'fday', t => { const r = truck(P2, { eyes: 0 }); const pm = G(7.0, -4.75), pd = G(7.25, -5.55); const ry = face(pm, r.plug);
    S('mia', pm, ry, { t, face: 'wow', calm: true }); SET.groundFeet('mia'); S('dan', pd, ry, { t, face: 'brave', calm: true }); SET.groundFeet('dan');
    const e = SET.collarPull('dan', 'mia'); chk(6, 'collar', { err: +e.toFixed(3), clash: clashS(SET.clash('dan', 'mia', { tol: 0.01 })) });
    return frOn(['mia', 'dan'], ry, 150, 10, 0.5, [r.plug]);});
  // 7 the living room: Dad cheering on the couch, Mom shouting, Mia with the plug up by the socket
  V(7, 'froom', t => { const c = SET.couch18; let sp = MAP.LivCouch.clone().add(v3(-0.7, 0.55, 0)); const sn = c && c.getObjectByName('SitL'); if (sn) { sn.updateMatrixWorld(true); sp = sn.getWorldPosition(v3()); }
    SET.sitCheer('dad', sp, PI, t); SET.shout('mom', lv(2.6, 0, 1.4), PI + 0.6, t); const r = SET.yank('mia', lv(1.55, 0, 4.6), PI * 0.85, lv(1.75, 0.7, 6.4), 0.95, t);
    if (SET.livPlug) SET.livPlug.pull(1, r.hand); if (SET.tvOn18) SET.tvOn18(0);
    chk(7, 'liv', { self: self(['dad', 'mom', 'mia']), feet: feet(['mom', 'mia']) }); return { P: lv(-1.4, 2.3, 6.0), L: lv(0.8, 1.0, 1.4) };});
  // 8 the kitchen: Mom at the blender, Mia yanks the cord, the smoothie spray + splat, Mom splattered
  V(8, 'froom', t => { SET.smoothie('mom', true); const pmo = MAP.K18Mom, sock = MAP.K18Socket; S('mom', pmo, face(pmo, MAP.K18Blender), { t, face: 'scream', calm: true }); SET.groundFeet('mom');
    const pm = MAP.K18Mia.clone(); const r = SET.yank('mia', pm, face(pm, sock), sock.clone().add(v3(0, 0, 0.12)), 0.95, t);
    SET.blender18({ t, pull: 1, hand: r.hand, lid: 1, spray: 0.6, splat: 1, drip: 0.5, level: 0.5 }); chk(8, 'bl', { self: self(['mia', 'mom']), feet: feet(['mia', 'mom']) });
    return frOn(['mia', 'mom'], PI, 0, 10, 0.6); });
  // 9 the hopscotch wide from the walk WEST of it (lower), the truck parked at P2 behind across the road; Mia on one foot on 7
  const hopSet = (k, t) => { const p7 = MAP.Hop['7'].clone(); const pd = p7.clone().add(v3(1.3, 0, -0.05)); pd.y = SET.gy(pd.x, pd.z);
    SET.freeze('dan', pd, PI, t, { face: k > 0.5 ? 'huge' : 'happy' }); const r = SET.hopTip('mia', 'dan', p7, PI, k, t, { wob: 1, check: true }); return { r, p7, pd }; };
  V(9, 'fday', t => { truck(P2, { light: { at: G(4.6, -2.6), r: 2.3 } }); const { r, p7 } = hopSet(0, t); chk(9, 'hop0', { clash: clashS(r.clash), feet: feet(['mia', 'dan']) });
    return { P: tw(-3.2, 1.25, -6.3), L: tw(5.2, 1.3, -3.4) }; });
  V(10, 'fday', t => { truck(P2, { light: { at: G(4.3, -4.0), r: 2.3 } }); const { r } = hopSet(1, t); chk(10, 'hop1', { dbg: SET.tipDbg && SET.tipDbg(), roll: +r.roll.toFixed(3), err: +r.err.toFixed(3), clash: clashS(r.clash), feet: feet(['mia', 'dan']) });
    const c = head('mia').lerp(head('dan'), 0.5); return frOn(['mia', 'dan'], PI, -10, 4, 0.7);});
  // 11 the bee: Daniel (watering eye) profile + the scoop head snapped shut an inch from his nose (P3)
  V(11, 'fday', t => { const pd = G(27, -5.2); SET.freeze('dan', pd, PI, t, { face: 'tear' }); const n = SET.nose('dan');
    const tgt = n.p.clone().addScaledVector(n.dir, 0.68).add(v3(0, 0.05, 0)); const arm = F.ik(tgt, { lid: 1 }); truck(P3, { light: { at: G(27, -5.2), r: 2.3 }, arm });
    chk(11, 'bee', { nose: +n.p.distanceTo(tgt).toFixed(3) }); const h = head('dan'); return { P: h.clone().add(v3(-2.6, -0.1, 0.6)), L: h.clone().add(v3(0, -0.15, 0.4)) };});
  // 12 Mia with her cone + the red balloon (P4), the truck behind
  V(12, 'fday', t => { truck(P4, { eyes: 0 }); const pm = G(45, -5.3); const r = SET.balloon('mia', pm, PI - 0.25, t, { slip: 0 });
    SET.balloon18.pose({ knot: r.string.clone().add(v3(0, 1.0, 0.05)), hand: r.string, t }); chk(12, 'bal', { self: self(['mia']), feet: feet(['mia']) });
    return frOn(['mia'], PI - 0.25, 15, 8, 0.45, [r.string.clone().add(v3(0, 1.5, 0))]);});
  V(13, 'fday', t => { truck(P4, { light: { at: G(45, -5.3), r: 2.3 } }); const pm = G(45, -5.3); SET.freeze('mia', pm, PI - 0.25, t, { face: SET.lipFace(t) }); SET.tremble('mia', 0.02, t);
    const h = head('mia'); return { P: h.clone().add(v3(-0.5, 0.05, 1.7)), L: h.clone().add(v3(0, -0.1, 0)) }; });
  // 14 / 15 Dad on the crosswalk with the REAL grocery bags (shaking; then the right arm dropped + the soft smile)
  const bagBox = (() => { const b = SET.bag18[0]; b.pose({ p: v3(0, -200, 0) }); b.ob.updateMatrixWorld(true); const s = new THREE.Box3().setFromObject(b.ob).getSize(v3()); b.ob.visible = false; return [s.x, s.z, s.y]; })();
  const bags = (sh, dr, face, t) => { const p = G(62, -0.6); const r = SET.carryBags('dad', p, PI, t, { shake: sh, drop: dr, face });
    r.place(); if (!r.R) { const q = G(61.3, -0.4); SET.bag18[1].pose({ p: q, yaw: PI + 0.4, s: 1 }); }
    return r; };
  V(14, 'fday', t => { truck(P5, { light: { at: G(62, -0.6), r: 2.3 } }); const r = bags(1, 0, 'huge', t); chk(14, 'bags', { bag: bagBox.map(x => +x.toFixed(2)), self: self(['dad']), feet: feet(['dad']) });
    return frOn(['dad'], PI, 30, 8, 0.5);});
  V(15, 'fday', t => { truck(P5, { light: { at: G(62, -0.6), r: 2.3 } }); bags(1, 1, 'soft', t); const h = head('dad'); return frOn(['dad'], PI, 20, 4, 0.75);});
  // 16 the kids frozen on the corner of the walk, eyes only moving (over their shoulders to Dad in the red)
  V(16, 'fday', t => { truck(P5, { light: { at: G(62, -0.6), r: 2.3 } }); bags(1, 0, 'sideR', t); SET.freeze('dan', G(64.2, -5.4), face(G(64.2, -5.4), G(62, -0.6)), t, { face: 'sideL' });
    SET.freeze('mia', G(65.1, -5.1), face(G(65.1, -5.1), G(62, -0.6)), t, { face: 'sideL' }); chk(16, 'kids', feet(['dan', 'mia']));
    return frOn(['dan', 'mia'], 0.8, 160, 12, 0.55);});
  // 17 the vault over FENCE A, Mia lifting the REAL wagon over the pickets
  const FA = MAP.FenceA, vA = FA.vault.clone();
  V(17, 'fday', t => { const A = tw(75, 0, -5.2), B = tw(75.3, 0, -9.6); A.y = SET.gy(A.x, A.z); B.y = SET.gy(B.x, B.z);
    const r = SET.vault('dan', A, B, { p: vA, top: SET.gy(vA.x, vA.z + 0.4) + FA.h }, 0.52, t); const m = G(73.4, -6.3); const w = SET.liftWagon('mia', m, 0, t);
    const grip = w.L.clone().lerp(w.R, 0.5); const wr = SET.wagon18.pose({ p: grip.clone().add(v3(0, -0.5, -0.6)).setY(grip.y - 0.55), yaw: 0, hand: grip, load: 'bag' });
    chk(17, 'vault', { lift: r.lift && +r.lift.toFixed(3), self: self(['dan', 'mia']), reach: +wr.reach.toFixed(3) }); return frOn(['dan', 'mia'], 0, 200, 8, 0.6);});
  // 18 Mia running, pulling the REAL wagon (the leftover bag in it), Daniel ahead
  V(18, 'fday', t => { const pm = G(68, -5.4); const r = SET.pullWagon('mia', pm, -PI / 2, 3.1 * t, t, {}); SET.wagon18.behind(r.hand, PI / 2, { dist: 3.1 * t, load: 'bag' });
    SET.run('dan', G(70.4, -5.6), -PI / 2, 3.6 * t, t, { face: 'brave' }); chk(18, 'pull', { self: self(['mia']) }); return frOn(['mia', 'dan'], -PI / 2, 60, 8, 0.6);});
  // 19 the frozen sprint at C1: Daniel on one foot, Mia mid-stride tongue out, the wagon stopped short of the circle; side-on
  V(19, 'fday', t => { truck(C1, { light: { at: G(93.2, -12.0), r: 2.3 } }); SET.sprintFreeze('dan', G(92.6, -14.4), 0, t, { oneFoot: true, wob: 1 });
    const pm = G(93.6, -15.6); SET.sprintFreeze('mia', pm, 0, t, { face: 'tongue' }); const hd = SET.hand('mia', 'ArmR'); SET.wagon18.pose({ p: G(93.8, -16.9), yaw: PI });
    chk(19, 'spr', { self: self(['dan', 'mia']), feet: feet(['dan', 'mia']) }); return frOn(['dan', 'mia'], 0, 90, 6, 0.6);});
  // 20 the SNIFF at C2: the scoop head inches from Daniel's glasses, profile
  V(20, 'fday', t => { const pd = G(93.8, -36.5); SET.sprintFreeze('dan', pd, 0, t, { oneFoot: false }); const n = SET.nose('dan');
    const tgt = n.p.clone().addScaledVector(n.dir, 0.75).add(v3(0, 0.1, 0)); const arm = F.ik(tgt, { lid: 0.2, roll: 0.25 * Math.sin(t * 12.6) }); truck(C2, { light: { at: pd, r: 2.3 }, arm });
    const h = head('dan'); return { P: h.clone().add(v3(-3.0, 0.1, 0.8)), L: h.clone().add(v3(0, 0, -0.5)) }; });
  // 21 C3: the kids frozen against the truck's LEFT side, Mia's hand right next to the PLUG
  const c3 = t => { const r = truck(C3, { light: { at: G(95.6, -61), r: 2.3 } }); const pl = r.plug.clone();
    const Gw = (x, z) => v3(x, SET.gy(x, z), z); const pm = Gw(pl.x - 0.75, pl.z + 0.2), pd = Gw(pl.x - 0.85, pl.z + 1.45); return { r, pl, pm, pd }; };
  V(21, 'fday', t => { const { pl, pm, pd } = c3(t); SET.freeze('mia', pm, 0, t, { face: 'huge' }); SET.freeze('dan', pd, 0, t, { face: 'sideR' });
    const e = SET.reachTo('mia', 'ArmR', pl.clone().add(v3(-0.3, -0.1, 0.2))); chk(21, 'c3', { e: +e.toFixed(3), plug: arr(pl).map(x => +x.toFixed(2)), self: self(['mia', 'dan']) });
    return frOn(['mia', 'dan'], 0, 90, 8, 0.6, [pl]);});
  // 22 the YANK at C3: plug held up high in her fist (the cable loose), Daniel frozen beside
  V(22, 'fday', t => { const { pl, pm, pd } = c3(t); const r = SET.yank('mia', pm, 0, pl, 0.95, t); SET.freeze('dan', pd, 0, t, { face: 'huge' });
    F.pose({ ...C3, eyes: 1, plug: { k: 1, at: r.hand, t: 0.8, cable: 'loose' } }); chk(22, 'yank', { self: self(['mia']), hand: arr(r.hand).map(x => +x.toFixed(2)) });
    return frOn(['mia', 'dan'], 0, 65, 8, 0.6, [pl]);});
  // 23 golden hour: the paperboy sits up out of the cone and puts his cap back on (frost fading); a frozen waver behind
  V(23, 'fgold', t => { F.pose({ ...C3, fold: 1 }); F.G.visible = false; const p = G(95.2, -66); SET.sitUp('pboy', p, PI / 2, 1, t); SET.capOn('pboy', p, PI / 2, 0.55, t); SET.frost('pboy', 0.35);
    chk(23, 'pb', { self: self(['pboy']) }); const h = head('pboy'); return frOn(['pboy'], PI / 2, -70, 15, 0.5);});
  // 24 Dad tumbled into Mia's wagon, still holding the other bag, frost brows, Mia hugging him
  V(24, 'fgold', t => { F.pose({ ...C3, fold: 1 }); F.G.visible = false; const wp = G(95.4, -64.6); const w = SET.wagon18.pose({ p: wp, yaw: PI / 2, lift: 0.2 }); const seat = w.tub.clone();
    SET.sitOn('dad', seat, PI / 2, t, { face: 'dartL' }); SET.dadLook({ frost: true }); SET.frost('dad', 0.45);
    const r = SET.hugStiff('mia', 'dad', t, { check: true, face: 'relief' }); chk(24, 'hug', { clash: clashS(r.clash), tub: arr(seat).map(x => +x.toFixed(2)) });
    return frOn(['dad', 'mia'], PI / 2, 40, 10, 0.6);});
  // 25 golden hour on Main Street: Dad (cap + apron) frozen mid-lick, cream on his nose; Daniel facepalms; Mia giggles
  V(25, 'fgold', t => { SET.dadLook({ cap: true, apron: true }); const r = SET.lick('dad', G(5.5, -5.6), PI, t, { cream: true });
    SET.facepalm('dan', G(7.2, -5.4), PI - 0.3, t); S('mia', G(3.9, -5.1), PI + 0.3, { t, face: 'giggle', calm: true }); SET.groundFeet('mia');
    chk(25, 'lk', { err: +r.err.toFixed(3), self: self(['dad', 'dan']) }); return frOn(['dad', 'dan', 'mia'], PI, 0, 6, 0.65);});
  // 26 Daniel medium by the hopscotch, golden hour (37)
  V(26, 'fgold', t => { const p = G(3.2, -5.6); S('dan', p, PI + 0.1, { t, face: 'whisper', calm: true }); SET.groundFeet('dan');
    const h = head('dan'); return frOn(['dan'], PI + 0.1, 0, 4, 0.45);});
  // 27 seated Dad close from the front (the soles of R6 seated legs)
  V(27, 'froom', t => { const c = SET.couch18; let sp = MAP.LivCouch.clone().add(v3(-0.7, 0.55, 0)); const sn = c && c.getObjectByName('SitL'); if (sn) { sn.updateMatrixWorld(true); sp = sn.getWorldPosition(v3()); }
    SET.sitCheer('dad', sp, PI, t); const h = head('dad'); return frOn(['dad'], PI, 15, 6, 0.75);});
  // 28 the crouch (side 3/4)  29 the facepalm close
  V(28, 'fday', t => { SET.crouch('dan', G(9.2, -5.4), PI, 1, t); chk(28, 'cr', { self: self(['dan']) }); return frOn(['dan'], PI, 60, 8, 0.6);});
  V(29, 'fday', t => { const r = SET.facepalm('mom', G(9.2, -5.4), PI, t); chk(29, 'fp', { err: +r.err.toFixed(3), self: self(['mom']) }); const h = head('mom'); return frOn(['mom'], PI, 25, 6, 0.6);});
  // 30 the jogger from the side   31 the shave from inside the room (3/4)   32 the tip, front close   33 Dad's bags, front close
  V(30, 'fday', t => { SET.jogFreeze('jog', G(-17.4, -5.5), PI / 2 + 0.15, t); return frOn(['jog'], PI / 2 + 0.15, 90, 6, 0.6); });
  V(31, 'froom', t => { const p = MAP.Bath18Dad.clone(); SET.dadLook({ beard: 'half', foam: true }); const r = SET.shave('dad', p, 0, t, { basin: true });
    SET.razor18pose(r.razor.p, r.razor.q); SET.razor18.scale.setScalar(r.razor.s); const A = SET.armSph('dad', 'ArmR'); chk(31, 'shave', { s: +r.razor.s.toFixed(2), gap: +r.gap.toFixed(3), ov: +r.ov.toFixed(3), err: +r.err.toFixed(3), OC: +A.O.distanceTo(r.cheek).toFixed(3), Lh: +A.Lh.toFixed(3), self: self(['dad']) });
    const h = head('dad'); return { P: h.clone().add(v3(0.9, -0.1, -1.3)), L: h.clone().add(v3(0, -0.3, 0)) }; });
  V(32, 'fday', t => { hopSet(1, t); const c = head('mia').lerp(head('dan'), 0.5); return { P: c.clone().add(v3(0.3, -0.2, 2.6)), L: c.clone().add(v3(0, -0.2, 0)) }; });
  V(33, 'fday', t => { bags(1, 0, 'huge', t); return frOn(['dad'], PI, 0, 4, 0.7); });
}
