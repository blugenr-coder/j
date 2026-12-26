// s18 CAST CHECK (cast part): line-ups, faces, dressing and pose sheets for web/story/cast18.js on the s18 design sets (street18
// pastel town, rooms18 living room; built here at test time if the sets part has not built them). Fixed lenses replace lines
// 0..37. Run:  TEST=cast18 STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Contact / clash checks print 'CHK <view> ...' (console.warn).
import { street18 } from '../story/m18/street18.js';
import { rooms18 } from '../story/m18/rooms18.js';
export default function (E, T) {
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  if (!SET.tw) street18(E, {}); if (!SET.lv) rooms18(E, {}); if (SET.desatWorld) SET.desatWorld();
  const tw = SET.tw, lv = SET.lv, MAP = SET.MAP;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const self = ids => ids.map(id => id + ':' + clashS(SET.selfClash(id))).join(' ');
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.7 });
  // test-only stand-ins (the props part builds the real ones): a paper bag, a plug, a seat block
  const bagG = new THREE.BoxGeometry(0.5, 0.62, 0.34); bagG.translate(0, 0.31, 0);
  const bags = [0, 1].map(() => { const m = new THREE.Mesh(bagG, M(0xb88a5a)); m.visible = false; E.world.add(m); return m; });
  const plug = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.16, 0.16), M(0xffd21a)); plug.visible = false; E.world.add(plug);
  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.9), M(0xc8402e)); seat.visible = false; E.world.add(seat);
  const V = (i, lk, fn) => { const SB = { tag: 'c18', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { for (const b of bags) b.visible = false; cone.visible = false; plug.visible = false; seat.visible = false; const r = fn(tt, u) || {}; look(lk, v3(...(r.L || SB.L)));
      SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam(); };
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
  // the north walk in front of our house (z -5.3 local): facing the road = +Z (ry PI)
  const W = (x, z = -5.4) => { const p = tw(x, 0, z); p.y = SET.gy(p.x, p.z); return p; };
  const LINE = [['jog', -6.2], ['gma', -4.6], ['dad', -3.0], ['mom', -1.4], ['dan', 0.2], ['mia', 1.5], ['pboy', 2.9]];
  const lineup = (t, ry, f = {}) => { for (const [id, x] of LINE) { S(id, W(x + 10), ry, { t: t + x, face: f[id] || 'normal', calm: true }); SET.groundFeet(id); } };
  const IDS = LINE.map(l => l[0]);
  const G1 = ['jog', 'gma', 'dad', 'mom'], G2 = ['dan', 'mia', 'pboy'];
  V(0, 'fday', t => { lineup(t, PI); chk(0, 'heights', IDS.map(id => id + ' ' + SET.bodyH(id).toFixed(2)).join(' ')); chk(0, 'feet', feet(IDS)); return frameOn(G1, 0, 4, 0.8); });
  V(1, 'fday', t => { lineup(t, PI); for (const id of G2) { const q = CH[id].P.ArmR.getWorldQuaternion(new THREE.Quaternion()); chk(1, 'arm ' + id, v3(0, -1, 0).applyQuaternion(q).toArray().map(x => +x.toFixed(2))); } return frameOn(G2, 0, 4, 0.8); });
  V(2, 'fday', t => { lineup(t, 0); return frameOn(IDS, 0, 6, 0.8); });
  // faces: Daniel + Mia (Mia raised on the kerb-less walk: the camera between their heads)
  const pair = (fd, fm, o = {}) => t => { S('dan', W(10.2), PI + 0.2, { t, face: fd, calm: true }); SET.groundFeet('dan'); S('mia', W(11.2), PI - 0.25, { t: t + 1, face: fm, calm: true }); SET.groundFeet('mia');
    if (o.f) o.f(t); return faceCam(["dan", "mia"], 0, 0.7); };
  V(3, 'fday', pair('fright', 'grin')); V(4, 'fday', pair('brave', 'wow')); V(5, 'fday', pair('tear', 'tongue')); V(6, 'fday', pair('whisper', 'lip'));
  V(7, 'fday', pair('relief', 'exhale', { f: () => SET.lens(0.6) })); V(8, 'fday', pair('sideR', 'sideL'));
  // Dad variants (head close, 3/4)
  const dadV = (o, face) => t => { S('dad', W(10), PI - 0.35, { t, face, calm: true }); SET.groundFeet('dad'); SET.dadLook(o); return faceCam(['dad'], 25, 1.35); };
  V(9, 'froom', dadV({ beard: 'half', foam: true }, 'huge')); V(10, 'fday', dadV({ beard: 'half' }, 'normal')); V(11, 'fgold', dadV({ frost: true }, 'dartL'));
  const cone = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.03, 1, 14).translate(0, 0.5, 0), M(0xd9a35a)); cone.visible = false; E.world.add(cone);
  V(12, 'fgold', t => { SET.dadLook({ cap: true, apron: true }); const r = SET.lick('dad', W(10), PI - 0.3, t, { cream: true }); chk(12, 'lick', { err: +r.err.toFixed(3), len: +r.len.toFixed(3) });
    cone.visible = true; cone.position.copy(r.hand); cone.quaternion.setFromUnitVectors(v3(0, 1, 0), r.axis); cone.scale.set(1, r.len, 1); return frameOn(['dad'], 20, 6, 0.6); });
  V(13, 'fday', t => { S('dad', W(10), PI - 0.3, { t, face: 'soft', calm: true }); SET.groundFeet('dad'); return faceCam(['dad'], 10, 1.35); });
  // extras close
  V(14, 'fday', t => { S('pboy', W(10), 0.6, { t, face: 'happy', calm: true }); SET.groundFeet('pboy'); return frameOn(['pboy'], 50, 10, 0.6); });
  V(15, 'fday', t => { S('pboy', W(10), PI + 0.5, { t, face: 'happy', calm: true }); SET.groundFeet('pboy'); return faceCam(['pboy'], 35, 1.5); });
  V(16, 'fday', t => { S('jog', W(9.4), PI - 0.3, { t, face: 'normal', calm: true }); SET.groundFeet('jog'); S('gma', W(11), PI + 0.3, { t, face: 'normal', calm: true }); SET.groundFeet('gma'); return faceCam(['jog', 'gma'], 0, 1.4); });
  // HOPSCOTCH: Mia on square 7 on one foot (wobble), the tip onto Daniel's shoulder (k 1), front + side
  const hop = k => t => { const p7 = MAP.Hop['7'].clone(); const pd = p7.clone().add(v3(1.3, 0, -0.05)); pd.y = SET.gy(pd.x, pd.z);
    S('dan', pd, PI, { t, face: 'huge', calm: true }); SET.freeze('dan', pd, PI, t); const r = SET.hopTip('mia', 'dan', p7, PI, k, t, { wob: 1, check: true });
    chk('hop' + k, 'tip', { roll: +r.roll.toFixed(3), err: +r.err.toFixed(3), clash: clashS(r.clash), self: self(['mia']), feet: feet(['mia', 'dan']) }); return frameOn(['mia', 'dan'], 0, 8, 0.6); };
  V(17, 'fday', hop(0)); V(18, 'fday', hop(1));
  V(19, 'fday', t => { hop(1)(t); return frameOn(['mia', 'dan'], 60, 10, 0.6); });
  // the frozen sprint: Daniel on one foot, Mia mid-stride tongue out; side + 3/4
  const spr = az => t => { SET.sprintFreeze('dan', W(8), -PI / 2, t, { oneFoot: true, wob: 1 }); SET.sprintFreeze('mia', W(9.6, -5.0), -PI / 2, t, { face: 'tongue' });
    chk('spr' + az, 'sprint', { self: self(['dan', 'mia']), feet: feet(['dan', 'mia']) }); return frameOn(['dan', 'mia'], az, 6, 0.6); };
  V(20, 'fday', spr(160)); V(21, 'fday', spr(120));
  // the jogger on one leg, Grandma's sneeze
  V(22, 'fday', t => { SET.jogFreeze('jog', W(9), -PI / 2 + 0.3, t); SET.sneezeFreeze('gma', W(11.2), PI + 0.4, t); chk(22, 'jg', { self: self(['jog', 'gma']), feet: feet(['jog', 'gma']) }); return frameOn(['jog', 'gma'], 15, 6, 0.6); });
  // the VAULT over fence A (the corner yard), Daniel mid-vault k 0.45 / 0.55, Mia lifting the wagon (stand-in hands)
  const FA = MAP.FenceA; const vA = FA.vault.clone(); const vaultV = k => t => { const A = tw(75, 0, -5.2), B = tw(75.3, 0, -9.6); A.y = SET.gy(A.x, A.z); B.y = SET.gy(B.x, B.z);
    const r = SET.vault('dan', A, B, { p: vA, top: SET.gy(vA.x, vA.z + 0.4) + FA.h }, k, t); const m = W(73.6, -6.4); SET.liftWagon('mia', m, 0, t);
    chk('v' + k, 'vault', { lift: r.lift && +r.lift.toFixed(3), err: r.err && +r.err.toFixed(3), self: self(['dan']) }); return frameOn(['dan', 'mia'], 50, 8, 0.6); };
  V(23, 'fday', vaultV(0.42)); V(24, 'fday', vaultV(0.52)); V(25, 'fday', vaultV(0.62));
  // pulling the wagon (running), 3/4
  V(26, 'fday', t => { const r = SET.pullWagon('mia', W(10), -PI / 2, 3.1 * t, t, {}); S('dan', W(12.5), -PI / 2, { t, calm: true }); SET.run('dan', W(12.5), -PI / 2, 3.6 * t, t, { face: 'brave' });
    chk(26, 'pull', { hand: r.hand.toArray().map(x => +x.toFixed(2)), self: self(['mia']) }); return frameOn(['mia', 'dan'], 30, 8, 0.6); });
  // Dad's bags (stand-ins on the anchors): shaking, then the right arm dropped
  const bagV = (sh, dr) => t => { const p = tw(62, 0.012, -0.6); const r = SET.carryBags('dad', p, 0, t, { shake: sh, drop: dr, face: dr > 0 ? 'soft' : 'huge' });
    for (const [b, a] of [[bags[0], r.L], [bags[1], r.R]]) if (a) { b.visible = true; b.position.copy(a.p).addScaledVector(v3(-Math.sin(0), 0, -Math.cos(0)), 0.0); b.quaternion.copy(a.q); }
    chk('bag' + dr, 'bags', { self: self(['dad']), dropped: r.dropped }); return frameOn(['dad'], 200, 8, 0.6); };
  V(27, 'fday', bagV(1, 0)); V(28, 'fday', bagV(1, 1));
  // the YANK: a stand-in plug at the truck socket height (1.16) in front of Mia
  const yankV = k => t => { const p = W(10); const P = p.clone().add(v3(0.25, 0.95, -0.55)); plug.visible = true; const r = SET.yank('mia', p, 0, P, k, t);
    plug.position.copy(k >= 0.5 ? r.hand : P); chk('y' + k, 'yank', { self: self(['mia']), hand: r.hand.distanceTo(P).toFixed(3) }); return frameOn(['mia'], 215, 6, 0.6, [P]); };
  V(29, 'fday', yankV(0.3)); V(30, 'fday', yankV(0.95));
  // Dad sitting stiff (on a stand-in seat 0.5 high) in the hug, frost brows, frosted 0.5
  V(31, 'fgold', t => { const p = W(10); seat.visible = true; seat.position.copy(p).add(v3(0, 0.25, 0)); SET.sitOn('dad', p.clone().add(v3(0, 0.5, 0)), PI, t, { face: 'dartL' }); SET.dadLook({ frost: true }); SET.frost('dad', 0.5);
    const r = SET.hugStiff('mia', 'dad', t, { check: true, face: 'relief' }); chk(31, 'hug', clashS(r.clash)); return frameOn(['dad', 'mia'], 40, 8, 0.6); });
  // living room: Dad cheering on the couch, Mom shouting, Mia with the plug up
  V(32, 'froom', t => { const c = SET.couch18; let sp = MAP.LivCouch.clone().add(v3(-0.7, 0.55, 0)); const sn = c && c.getObjectByName('SitL'); if (sn) { sn.updateMatrixWorld(true); sp = sn.getWorldPosition(v3()); }
    SET.sitCheer('dad', sp, PI, t); SET.shout('mom', lv(2.6, 0, 1.4), PI + 0.6, t); const r = SET.yank('mia', lv(1.55, 0, 4.6), PI * 0.85, lv(1.75, 0.7, 6.4), 0.95, t);
    chk(32, 'liv', { sit: sp.toArray().map(x => +x.toFixed(2)), self: self(['dad', 'mom', 'mia']) }); return { P: arr(lv(-1.2, 2.4, 6.0)), L: arr(lv(0.8, 1.0, 1.2)) }; });
  // crouch + Daniel's whisper beside Dad's dart whisper; facepalm
  V(33, 'fday', t => { SET.crouch('dan', W(9.2), PI, 1, t); SET.whisperSide('mia', W(10.6), PI - 0.2, t, { to: W(9.2), face: 'sideL' }); SET.facepalm('mom', W(12.2), PI + 0.3, t);
    chk(33, 'cr', { self: self(['dan', 'mom']), feet: feet(['mia', 'mom']) }); return frameOn(['dan', 'mia', 'mom'], 15, 8, 0.6); });
  // drive (seat + wheel stand-ins) + Mia with the cone and the balloon string
  V(34, 'fgold', t => { const p = W(9); seat.visible = true; seat.position.copy(p).add(v3(0, 0.25, 0)); SET.dadLook({ cap: true, apron: true }); const r = SET.drive('dad', p.clone().add(v3(0, 0.5, 0)), PI, t);
    SET.balloon('mia', W(11), PI - 0.2, t); chk(34, 'drive', { err: +r.err.toFixed(3), self: self(['dad', 'mia']) }); return frameOn(['dad', 'mia'], 20, 8, 0.6); });
  // the paperboy: sitting up from the cone + putting his cap back on (k 0.5), the frost fading; his frozen wave
  V(35, 'fgold', t => { const r = SET.sitUp('pboy', W(10), PI, 1, t); SET.capOn('pboy', W(10), PI, 0.55, t); SET.frost('pboy', 0.35);
    SET.waveFreeze('v3', W(12.5), PI - 0.4, 0.5, t); SET.capProp(W(8.6).add(v3(0, 0.0, 0)), 0.5); chk(35, 'pb', { self: self(['pboy']), feet: feet(['v3']) }); return frameOn(['pboy', 'v3'], 25, 10, 0.6, [W(8.6)]); });
  V(36, 'fday', t => { const pm = W(11, -4.9), pd = W(11.15, -5.75); S('mia', pm, PI, { t, face: 'scared', calm: true }); SET.groundFeet('mia'); S('dan', pd, PI, { t, face: 'brave', calm: true }); SET.groundFeet('dan');
    const e = SET.collarPull('dan', 'mia'); chk(36, 'collar', { err: +e.toFixed(3), clash: clashS(SET.clash('dan', 'mia', { tol: 0.01 })) }); return frameOn(['dan', 'mia'], 60, 8, 0.6); });
  V(37, 'froom', t => { SET.smoothie('mom', true); S('mom', lv(2, 0, 1), PI, { t, face: 'scream', calm: true }); SET.groundFeet('mom'); return faceCam(['mom'], 15, 2.2); });
}
