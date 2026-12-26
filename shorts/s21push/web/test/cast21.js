// s21 CAST CHECK (cast part): line-ups, faces, dressing and pose sheets for web/story/cast21.js on the #21 street (m21/street21.js +
// m21/world21.js, built here if the sets part has not wired them yet). Fixed lenses replace lines 0..N. Run:
//   TEST=cast21 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact / clash checks print 'CHK <view> ...' (console.warn).
import { street21 } from '../story/m21/street21.js';
import { world21 } from '../story/m21/world21.js';
export default function (E, T) {
  const { v3, PI, look, SET, CH, THREE, cam, world } = E;
  if (!SET.kings) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    street21(E, {}); }
  if (!SET.MAP.MailSlot21) { try { world21(E, {}); } catch (e) { console.warn('CHK world21 failed', e && e.message); } }
  if (SET.desatWorld) SET.desatWorld();
  const mn = SET.mn, MAP = SET.MAP;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const f3 = x => typeof x === 'number' ? +x.toFixed(3) : x;
  const R = r => r ? Object.fromEntries(Object.entries(r).filter(([k, v]) => typeof v === 'number' || Array.isArray(v)).map(([k, v]) => [k, Array.isArray(v) ? v.map(f3) : f3(v)])) : null;
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  // THE TEST POLE: a clone of a street pole's shaft, in the open road east of the church (butt at x 12, rising WEST at 36 deg)
  const TP = (() => { const src = SET.poles21[0].shaft, m = src.clone(); m.material = src.material; world.add(m); const A = mn(12, 0.62, 0.0), D = v3(-Math.cos(0.63), Math.sin(0.63), 0), len = 14;
    m.position.copy(A); m.quaternion.setFromUnitVectors(v3(0, 1, 0), D); m.scale.set(1, len, 1); m.visible = false; return { m, pl: SET.mkPole21(A, A.clone().addScaledVector(D, len)) }; })();
  const VIS = { tp: false, poles: true };
  const V = (i, lk, fn, o = {}) => { const SB = { tag: 'c21', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0, fov: o.fov };
    T.SHOTS[i] = (u, tt) => { look(lk, mn(0, 2, 0)); SET.kingReset21 && SET.kingReset21(); SET.kings21({ th: o.th ?? 25 }); for (const p of SET.poles21) p.on = !o.nopoles; SET.aimPoles21(); TP.m.visible = !!o.tp;
      SET.sky21 && SET.sky21({ zen: lk === 'fnight' ? 0x141c34 : 0x3c3f86, haze: lk === 'fdusk' ? 1 : 0 }); shadowWide(o.wide || 20);
      const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L))); SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
    T.SUB[i] = [SB]; };
  const arr = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const frameOn = (ids, az = 0, el = 8, fill = 0.62, extra) => { const b = new THREE.Box3(); for (const id of ids) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    if (extra) for (const p of extra) b.expandByPoint(p);
    const c = b.getCenter(v3()), sz = b.getSize(v3()), fv = 85 * PI / 360, fh = Math.atan(Math.tan(fv) * 9 / 16), fl = Math.min(0.95, fill * 1.45);
    const w = Math.hypot(sz.x, sz.z) * 0.8, d = Math.max(sz.y / fl / 2 / Math.tan(fv), w / fl / 2 / Math.tan(fh)) + Math.min(sz.x, sz.z) / 2;
    const a = az * PI / 180, e = el * PI / 180, P = c.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d));
    return { P: arr(P), L: arr(c) }; };
  const faceCam = (ids, az = 0, dist = 1.6) => { const hs = ids.map(head), c = hs.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / hs.length), a = az * PI / 180;
    const spread = hs.length > 1 ? hs[0].distanceTo(hs[hs.length - 1]) : 0; const d = dist + spread * 0.45;
    return { P: arr(c.clone().add(v3(Math.sin(a) * d, 0.05, Math.cos(a) * d))), L: arr(c.clone().add(v3(0, -0.12, 0))) }; };
  // the open street in front of the church (x 0, z +3; facing +Z = ry PI toward a lens at az 0)
  const W = (x, z = 0) => { const p = mn(x + 6, 0, 3 + z); p.y = SET.gy(p.x, p.z); return p; };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { E.S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id); };
  const row = (L, t, ry, f = {}) => { for (const [id, x, z] of L) if (CH[id]) st(id, W(x, z || 0), ry, t + x, f[id] || 'normal'); };
  const MAIN = [['dad', -1.9], ['mom', -0.6], ['dan', 0.6], ['mia', 1.6]], MAIN2 = [['gary', -1.4], ['mayor', 0.0], ['gma', 1.4]];
  const EXT = [['baker', -1.9], ['tchr', -0.6], ['bride', 0.6], ['groom', 1.8]];
  // a lens on the OPEN side of a pusher (away from the pole), ang deg toward his front, at dist m, h m above his head-ish
  const sideCam = (id, r, ang = 35, dist = 3.2, h = 0.3) => { const c = CH[id]; c.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(c.g), m = b.getCenter(v3());
    const a = ang * PI / 180, d = r.out.clone().multiplyScalar(Math.cos(a)).addScaledVector(r.fw, Math.sin(a)).normalize();
    return { P: arr(m.clone().addScaledVector(d, dist).add(v3(0, h, 0))), L: arr(m) }; };
  const ids = L => L.map(m => m[0]).filter(i => CH[i]);
  const pole = key => key === 'TEST' ? TP.pl : SET.lots21[key] && SET.lots21[key].pole && SET.pole21(SET.lots21[key].pole);
  const plS = 'TEST', plB = 'TEST';
  const props = (id, t) => { if (id === 'dan') SET.holdBook21('dan', 'red'); if (id === 'mia') SET.holdBook21('mia', 'yellow', { h: 0.35 }); if (id === 'mom') { SET.aim('mom', 'ArmR', 0.5, 0, 0.1); SET.hands('mom', 'open', 'fist'); SET.spoon21('mom', 'ArmR'); }
    if (id === 'gma') { const ch = CH.gma, f = v3(0, 0, 1); SET.walkerAt21(ch.g.position.clone().addScaledVector(f, 0.55), PI); } };
  // 0 / 1 / 2: the line-ups (front, back, extras)
  V(0, 'fdusk', t => { row(MAIN, t, PI, { dan: 'friendly', mia: 'grin', mom: 'stern', dad: 'brave', gary: 'happy', mayor: 'yell', gma: 'happy' }); for (const [id] of MAIN) if (CH[id]) props(id, t);
    chk(0, 'heights', ids(MAIN).map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); chk(0, 'feet', feet(ids(MAIN))); return frameOn(ids(MAIN), 0, 5, 0.95); }, { nopoles: 1 });
  V(1, 'fdusk', t => { row(MAIN2, t, PI, { gary: 'happy', mayor: 'yell', gma: 'happy' }); for (const [id] of MAIN2) props(id, t); chk(1, 'feet', feet(ids(MAIN2))); return frameOn(ids(MAIN2), 0, 5, 0.95); }, { nopoles: 1 });
  V(2, 'fdusk', t => { row(EXT, t, PI, { bride: 'happy', groom: 'happy', bkid: 'grin', tchr: 'happy' }); SET.frosting21(true); SET.holdCard21('tchr', W(-0.6), PI, t);
    chk(2, 'heights', ids(EXT).map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); chk(2, 'feet', feet(ids(EXT))); return frameOn(ids(EXT), 0, 5, 0.95); }, { nopoles: 1 });
  V(3, 'fdusk', t => { row([...MAIN, ...MAIN2.map(([i, x]) => [i, x + 4.2])], t, 0); return frameOn([...ids(MAIN), ...ids(MAIN2)], 0, 6, 0.95); }, { nopoles: 1 });
  // 4..7 faces
  const faces = (i, lk, F) => V(i, lk, t => { const L = [['dan', -0.55], ['mia', 0.35], ['mom', 1.25]]; for (const [id, x] of L) st(id, W(x), PI + (x < 0 ? 0.25 : -0.2), t, F[id]);
    return faceCam(['dan', 'mia', 'mom'], 0, 1.5); });
  faces(4, 'fdusk', { dan: 'friendly', mia: 'sleepy', mom: 'stern' });
  faces(5, 'fdusk', { dan: 'fright', mia: 'straint', mom: 'happy' });
  faces(6, 'fdusk', { dan: 'realise', mia: 'grin', mom: 'stern' });
  faces(7, 'fdusk', { dan: 'brave', mia: 'doze', mom: 'happy' });
  V(8, 'fdusk', t => { const L = [['dan', -0.6, 'happy'], ['dad', 0.6, 'strain'], ['gary', 1.8, 'squint']]; for (const [id, x, f] of L) st(id, W(x), PI, t, f); return faceCam(['dan', 'dad', 'gary'], 0, 1.6); });
  V(9, 'fdusk', t => { const L = [['dan', -0.6, 'awe'], ['mayor', 0.7, 'shout'], ['bride', 1.9, 'strain']]; for (const [id, x, f] of L) st(id, W(x), PI, t, f); return faceCam(['dan', 'mayor', 'bride'], 0, 1.6); });
  // 10..12 THE PUSH POSE on the school pole: a crew of 4 (side + 3/4 + close hands)
  const crew = (t) => { const pl = pole(plS); if (!pl) return null; const ids4 = ['dan', 'v3', 'v4', 'v5']; const rs = SET.pushCrew21(pl, ids4, t, {});
    return { pl, ids4, rs }; };
  V(10, 'fdusk', t => { const c = crew(t); if (!c) return {}; chk(10, 'crew', c.rs.map((r, k) => c.ids4[k] + ' err ' + r.err.toFixed(3) + ' gap ' + r.gap.map(g => g.toFixed(3)).join('/') + ' clear ' + r.clear.toFixed(3) + ' arm ' + r.armClear.toFixed(3) + ' yaw ' + r.yaw.toFixed(2)).join(' | ')); chk(10, 'feet', feet(c.ids4)); return sideCam('v4', c.rs[2], 20, 6, 0.8); }, { tp: 1, nopoles: 1 });
  V(11, 'fdusk', t => { const c = crew(t); if (!c) return {}; return sideCam('dan', c.rs[0], 25, 5.5, 0.8); }, { tp: 1, nopoles: 1 });
  V(12, 'fdusk', t => { const pl = pole(plB); const r = SET.push21('dan', pl, SET.poleS21(pl, 1.4), 1, t, { face: 'strain' }); chk(12, 'dan push', R(r)); chk(12, 'feet', feet(['dan'])); return sideCam('dan', r, 30, 3.0, 0.4); }, { tp: 1, nopoles: 1 });
  V(13, 'fdusk', t => { const pl = pole(plB); const r = SET.push21('dan', pl, SET.poleS21(pl, 1.4), 1, t, { face: 'strain' }); return sideCam('dan', r, 75, 2.0, 0.6); }, { tp: 1, nopoles: 1 });
  // 14 / 15 the family pole: Daniel back-reading + Dad's shoulder
  V(14, 'fdusk', t => { const pl = pole('FAMILY'); const a = SET.backRead21('dan', pl, t, {}); const b = SET.shoulderPush21('dad', pl, t, {}); chk(14, 'backRead', R(a)); chk(14, 'shoulder', R(b)); chk(14, 'feet', feet(['dan', 'dad'])); return frameOn(['dan', 'dad'], 60, 8, 0.85); });
  V(15, 'fdusk', t => { const pl = pole('FAMILY'); const r = SET.backRead21('dan', pl, t, { look: null }); const f = v3(-pl.D.x, 0, -pl.D.z).normalize(); const h = head('dan'); return { P: arr(h.clone().addScaledVector(f, 1.6).add(v3(0, 0.1, 0))), L: arr(h.clone().add(v3(0, -0.3, 0))) }; });
  // 16 Mia nodding off + 17 back to back
  V(16, 'fdusk', t => { const pl = pole(plS); const r = SET.nodOff21('mia', pl, SET.poleS21(pl, 1.0), -1, 0.7, t, {}); chk(16, 'nod', R(r)); return sideCam('mia', r, 50, 2.4, 0.3); }, { tp: 1, nopoles: 1 });
  V(17, 'fdusk', t => { const pl = pole(plS); const r = SET.backPush21('mia', 'dan', pl, SET.poleS21(pl, 1.0), -1, t, {}); chk(17, 'b2b', { gap: f3(r.gap), clear: f3(r.clear), err: f3(r.err) }); chk(17, 'feet', feet(['mia', 'dan'])); return sideCam('mia', r.front, 10, 3.4, 0.4); }, { tp: 1, nopoles: 1 });
  // 18 the couple, 19 grandma's walker
  V(18, 'fdusk', t => { const pl = pole(plB); const lens = v3(); const r = SET.couplePush21('bride', 'groom', pl, SET.poleS21(pl, 0.95), t, { look: mn(12, 1.8, 14) }); chk(18, 'couple', R(r)); chk(18, 'feet', feet(['bride', 'groom']));
    const f = v3(pl.D.x, 0, pl.D.z).normalize(); const m = head('bride').lerp(head('groom'), 0.5); return { P: arr(m.clone().addScaledVector(f, -3.2).add(v3(0, 0.2, 0))), L: arr(m.clone().add(v3(0, -0.5, 0))) }; }, { tp: 1, nopoles: 1 });
  V(19, 'fdusk', t => { const pl = pole(plB); const r = SET.walkerPush21('gma', pl, SET.poleS21(pl, 0.9), 1, t, {}); chk(19, 'walker', R(r)); chk(19, 'feet', feet(['gma'])); const pl2 = pole(plB), f = v3(pl2.D.x, 0, pl2.D.z).normalize(), out = v3(f.z, 0, -f.x); return sideCam('gma', { out, fw: f }, 40, 3.2, 0.4); }, { tp: 1, nopoles: 1 });
  // 20 the cake (the party room if world21 built it, else a table-less test on the street)
  V(20, 'froom', t => { const C = MAP.Cake21; if (!C) return {}; const top = C.y + 0.23 * 1.6 * 0.5; const p = C.clone().add(v3(0, top - C.y, 0.38)); const r = SET.cakePush21('bkid', { p, dir: v3(0, 0, -1) }, null, t, { table: C.y + 0.01, gy: () => MAP.PartyKid21 ? MAP.PartyKid21.y : C.y - 0.8 });
    chk(20, 'cake', R(r)); return frameOn(['bkid'], 70, 10, 0.7, [C]); });
  // 21 bent in half: Mom pointing the spoon, Dad bent
  V(21, 'fdusk', t => { const a = SET.bentWalk21('mom', W(-1), PI, t * 1.2, t, { point: W(2, 4).add(v3(0, 1.0, 0)), spoon: true }); SET.bentWalk21('dad', W(1), PI, t * 1.2, t + 0.3, {}); chk(21, 'feet', feet(['mom', 'dad'])); return frameOn(['mom', 'dad'], 60, 6, 0.85); });
  // 22 Dad asleep at a wall (the school's front wall), 23 the bare-hand push on the robe front (a stone plane)
  V(22, 'fnight', t => { const lot = SET.lots21.SCHOOL; const z = mn(0, 0, lot.front).z + (lot.row < 0 ? 0 : 0); const wall = { p: v3(mn(lot.x, 0, 0).x, 0, z), n: v3(0, 0, -lot.row) };
    const r = SET.asleepWall21('dad', wall, mn(lot.x + 1, 0, lot.front - lot.row * 1.5), t, {}); chk(22, 'sleep', R(r)); chk(22, 'feet', feet(['dad'])); return frameOn(['dad'], -60, 8, 0.7); }, { th: 25 });
  V(23, 'fdusk', t => { const plane = { p: W(0, -2), n: v3(0, 0, 1) }; const r = SET.palmPush21('dan', plane, W(0, 0), t, { shake: 0.6, face: 'strain' }); chk(23, 'palm', R(r)); chk(23, 'feet', feet(['dan'])); return frameOn(['dan'], 70, 8, 0.7); });
  // 24 look up -> the book, run waving, shout
  V(24, 'fdusk', t => { const a = SET.lookBook21('dan', W(-1.4), PI, 0, t, {}); SET.runWave21('v3', W(0.4), PI + 0.4, t * 3, t, {}); SET.shoutUp21('mayor', W(2.0), PI, t, {}); chk(24, 'feet', feet(['dan', 'v3', 'mayor'])); return frameOn(['dan', 'v3', 'mayor'], 0, 6, 1.0); });
  V(25, 'fdusk', t => { const a = SET.lookBook21('dan', W(0), PI, 1, t, {}); chk(25, 'book', { err: f3(a.err) }); return frameOn(['dan'], 25, 18, 0.55); });
  // 26 pull back, 27 let go + awe + squint
  V(26, 'fdusk', t => { const r = SET.pullBack21('dad', 'mom', 'mia', W(0, -2), 0, 0.5, t, {}); chk(26, 'pull', { err: f3(r.err), clash: r.clash.length }); chk(26, 'feet', feet(['dad', 'mom', 'mia'])); return frameOn(['dad', 'mom', 'mia'], 30, 8, 0.9); });
  V(27, 'fsun', t => { const pl = pole(plB); const r = SET.letGo21('v4', pl, SET.poleS21(pl, 1.4), -1, 0.8, t, {}); SET.awe21('dan', W(-2.5, -3), PI, t); SET.squint21('mia', W(-1.5, -3), PI, t); chk(27, 'letgo', R(r)); return frameOn(['dan', 'mia'], 0, 6, 0.8); }, { th: 50, tp: 1, nopoles: 1 });
  // 28 the Mayor on his crate: megaphone + the pebble bonk
  V(28, 'fdusk', t => { const top = MAP.CrateTop21 || MAP.Crate; const r = SET.megaphonePose21('mayor', top.clone(), PI, t, { gy: () => top.y }); SET.hatBonk21('mayor', t - 0.05, t); chk(28, 'mega', R(r)); return frameOn(['mayor'], 20, 6, 0.65); });
  // 29 Mr. Gary in the mailbox
  V(29, 'fdusk', t => { const r = SET.garyMailbox21(null, 1, t, {}); chk(29, 'gary', r ? { legs: f3(r.legs), head: r.head.toArray().map(f3) } : 'no slot'); const P = MAP.MailSlot21 || MAP.Mailbox; return { P: arr(P.clone().add(v3(0.9, 0.2, -2.2))), L: arr(P.clone().add(v3(0, -0.1, 0))) }; });
  // 30.. Daniel's hair + glasses under every look
  const hair = lk => V(30 + ['fdusk', 'fnight', 'fsun', 'froom', 'fstorm'].indexOf(lk), lk, t => { st('dan', W(0), PI + 0.5, t, 'brave'); return faceCam(['dan'], 35, 1.1); }, { th: lk === 'fsun' ? 50 : 25 });
  ['fdusk', 'fnight', 'fsun', 'froom', 'fstorm'].forEach(hair);
  V(35, 'fdusk', t => { st('mom', W(-0.7), PI + 0.35, t, 'stern'); SET.momPoint21('mom', W(-0.7), PI + 0.35, W(1, 4).add(v3(0, 1.5, 0)), t, { spin: 1 }); st('gary', W(0.8), PI - 0.3, t, 'happy'); return frameOn(['mom', 'gary'], 0, 6, 0.8); });
  V(36, 'fdusk', t => { st('bride', W(-0.6), PI + 0.3, t, 'happy'); st('groom', W(0.6), PI - 0.3, t, 'happy'); st('bkid', W(1.6), PI - 0.3, t, 'grin'); SET.frosting21(true); return frameOn(['bride', 'groom', 'bkid'], 20, 6, 0.8); });
  V(37, 'fdusk', t => { st('bride', W(0), 0.4, t, 'happy'); st('groom', W(1.2), -0.4, t, 'happy'); return frameOn(['bride', 'groom'], 0, 6, 0.8); });
}
