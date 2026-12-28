// s21 MODEL REVIEW 2: CAST + PUSH POSES on the REAL #21 street (street21 + world21) with the REAL street poles (SET.lots21[key].pole,
// aimed on the kings at the story notch angle), from the STAGING.md angles (fov 85, zoomed out), no word captions. Review stills only.
//   TEST=rv21cast STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Slot = the story line the view belongs to:
//  0 low street wide: crews on 5 poles, king a   1 crew 3/4 medium (barber pole)   4 Daniel back to the family pole, reading
//  7 Dad shoulder + Daniel at the porch          9 Grandma + walker on her pole     10 the wedding couple on one pole
// 11 night shift: Daniel + Mia at the porch      12 Mia nodding off (close)          16 storm crew, hands sliding
// 19 the Mayor on his crate + the town hall crew 21 bent in half under the robe      22 Mia close, arms shaking
// 23 back to back (arc)                          24 long lens down the street crews  25 bare hands on the robe
// 28 Daniel shouting up under the gap            29 Dad pulls the family back        33 sunny: awe / squint / lean
// 13 Daniel hair + glasses, night medium         17 Daniel hair + glasses, storm medium
import { street21 } from '../story/m21/street21.js';
import { world21 } from '../story/m21/world21.js';
import { nocap } from './rv14_nocap.js';
export default function (E, T, ONLY) {
  nocap();
  const { v3, PI, look, SET, CH, THREE, cam, world } = E;
  if (!SET.kings) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    street21(E, {}); }
  if (!SET.MAP.MailSlot21) { try { world21(E, {}); } catch (e) { console.warn('CHK world21 failed', e && e.message); } }
  if (SET.desatWorld) SET.desatWorld();
  const mn = SET.mn, MAP = SET.MAP;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const f3 = x => typeof x === 'number' ? +x.toFixed(3) : x;
  const feet = ids => ids.filter(id => CH[id]).map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - SET.gy(p.x, p.z)).toFixed(3); }).join(' ');
  const rs = L => L.map(r => r ? `${f3(r.err)}/${f3(r.clear ?? 0)}/${f3(r.armClear ?? 0)}` : 'null').join(' ');
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const V = (i, lk, fn, o = {}) => { if (ONLY && !ONLY.includes(i)) return; const SB = { tag: 'rv21', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0, fov: o.fov ?? 85 };
    T.SHOTS[i] = (u, tt) => { SET.kingReset21 && SET.kingReset21(); SET.kings21({ th: o.th ?? 25 }); for (const p of SET.poles21) p.on = true; SET.aimPoles21();
      SET.sky21 && SET.sky21({ zen: lk === 'fnight' ? 0x141c34 : 0x3c3f86, haze: lk === 'fdusk' || lk === 'fstorm' ? 1 : 0 }); shadowWide(o.wide || 30);
      const r = fn(tt, u) || {}; look(lk, v3(...r.L)); SB.P = r.P; SB.L = r.L; delete SB.P1; delete SB.L1; cam();
      if (!LOG['v' + i]) { LOG['v' + i] = 1; console.warn('RVVIEW', i, lk, 'th', o.th ?? 25); } };
    T.SUB[i] = [SB]; };
  const arr = p => p.toArray();
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const pole = key => { const l = SET.lots21[key]; return l && l.pole ? SET.pole21(l.pole) : null; };
  const crewOn = (key, ids, t, o = {}) => { const pl = pole(key); if (!pl) { chk(0, 'nopole', key); return []; } return SET.pushCrew21(pl, ids.filter(i => CH[i]), t, o); };
  // a lens at P looking at L, both street-local
  const C = (P, L) => ({ P: arr(mn(...P)), L: arr(mn(...L)) });
  // a lens a distance d from a world point X at azimuth (deg, 0 = +z south) and elevation
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: arr(X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d))), L: arr(X.clone().add(v3(0, dy, 0))) }; };
  // a lens from the street side of a pole crew, a little AHEAD of them (toward their king) so the faces read 3/4
  const streetCam = (ids, ahead = 3.0, back = 4.2, h = 1.55, lift = 0) => { const b = new THREE.Box3(); for (const id of ids) if (CH[id]) { CH[id].g.updateMatrixWorld(true); b.expandByObject(CH[id].g); }
    const c = b.getCenter(v3()), lc = SET.mn(0, 0, 0); const lx = c.x - lc.x, lz = c.z - lc.z, kd = lx < 0 ? -1 : 1, row = lz < 0 ? -1 : 1;
    const P = c.clone().add(v3(kd * ahead, 0, -row * back)); P.y = SET.gy(P.x, P.z) + h; return { P: arr(P), L: arr(c.clone().add(v3(0, lift, 0))) }; };
  const st = (id, p, ry, t, face = 'normal', o = {}) => { p = p.clone(); p.y = SET.gy(p.x, p.z); E.S(id, p, ry, { t, face, calm: true, ...o }); SET.groundFeet(id); return CH[id]; };
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));
  const VX = n => Array.from({ length: n }, (_, k) => 'v' + k).filter(i => CH[i]);
  const EX = VX(36);
  const pairClash = ids => { const o = []; ids = ids.filter(i => CH[i]); for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) { const c = SET.clash(ids[i], ids[j], { tol: 0.01 }); if (c.length) o.push(ids[i] + '/' + ids[j] + ':' + c.length); } return o.join(' ') || 'clear'; };
  const selfC = ids => ids.filter(i => CH[i]).map(i => { const c = SET.selfClash(i); return c.length ? i + ':' + c.map(x => x.a.split('.')[1] + '-' + x.b.split('.')[1]).join(',') : ''; }).filter(Boolean).join(' ') || 'clear';
  const FENCES = []; world.traverse(n => { if (n.isMesh && /picket|fence/i.test(n.name + ' ' + (n.parent && n.parent.name))) FENCES.push(n); });
  const fenceHit = ids => { const o = []; for (const id of ids.filter(i => CH[i])) { for (const k of ['Torso', 'LegL', 'LegR']) { const pb = SET.partBox(id, k); const c = pb.center || pb.c; const bb = new THREE.Box3().setFromObject(CH[id].P[k]);
      for (const f of FENCES) { f.updateMatrixWorld(true); const fb = new THREE.Box3().setFromObject(f); if (fb.intersectsBox(bb)) { o.push(id + '.' + k); break; } } } } return o.join(' ') || 'clear'; };
  console.warn('CHK lots', Object.keys(SET.lots21).filter(k => SET.lots21[k].pole).join(','));
  // ---------------------------------------------------------------- 0 the low street wide (the hook look): 5 crews, king a ahead
  const streetCrews = (t, th) => { const r = [];
    r.push(...crewOn('BARBER', EX.slice(0, 4), t)); r.push(...crewOn('GRANDMA', EX.slice(4, 7), t)); r.push(...crewOn('SCHOOL', EX.slice(7, 11), t));
    r.push(...crewOn('house_-14.5_-1', EX.slice(11, 14), t)); r.push(...crewOn('house_-40.5_1', EX.slice(14, 17), t)); return r; };
  V(0, 'fdusk', t => { const r = streetCrews(t); chk(0, 'crews', rs(r)); chk(0, 'pairs', pairClash(EX.slice(0, 17)));  chk(0, 'feet', feet(EX.slice(0, 17))); return C([-11, 1.5, 0.8], [-40, 8.5, 2.5]); });
  V(1, 'fdusk', t => { const r = crewOn('BARBER', EX.slice(0, 4), t); chk(1, 'crew', rs(r)); chk(1, 'pairs', pairClash(EX.slice(0, 4))); chk(1, 'self', selfC(EX.slice(0, 4))); chk(1, 'fence', fenceHit(EX.slice(0, 4)) + ' (n fences ' + FENCES.length + ')'); return streetCam(EX.slice(0, 4), 3.2, 5.2); });
  // ---------------------------------------------------------------- 4 Daniel back to the family pole, reading (medium 3/4)
  const fam = () => pole('FAMILY');
  V(4, 'fdusk', t => { const pl = fam(); const r = SET.backRead21('dan', pl, t, {}); chk(4, 'self', selfC(['dan'])); if (r.book) { r.book.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(r.book), lc = SET.mn(0, 0, 0); chk(4, 'bookgeo', { bmin: bb.min.clone().sub(lc).toArray().map(f3), bmax: bb.max.clone().sub(lc).toArray().map(f3), hL: SET.hand('dan', 'ArmL').sub(lc).toArray().map(f3), hR: SET.hand('dan', 'ArmR').sub(lc).toArray().map(f3), shL: SET.armSph('dan', 'ArmL').O.sub(lc).toArray().map(f3), Lh: f3(SET.armSph('dan', 'ArmL').Lh) }); } chk(4, 'backRead', { err: f3(r.err), clear: f3(r.clear) }); chk(4, 'feet', feet(['dan']));
    return around(head('dan'), 25, 4, 3.4, -0.35); });
  V(7, 'fdusk', t => { const pl = fam(); const d = SET.shoulderPush21('dad', pl, t, {}); chk(7, 'dad', { err: f3(d.err), clear: f3(d.clear) });
    chk(7, 'feet', feet(['dad'])); { const lc = SET.mn(0, 0, 0), L = q => q.clone().sub(lc).toArray().map(f3); const O = SET.armSph('dad', 'ArmR').O, O2 = SET.armSph('dad', 'ArmL').O; const s0 = O.clone().sub(pl.A).dot(pl.D);
      const ax = pl.A.clone().addScaledVector(pl.D, s0); const fw = v3(0, 0, -1).applyQuaternion(CH.dad.g.quaternion);
      chk(7, 'geo', { shR: L(O), shL: L(O2), axis: L(ax), dR: f3(SET.poleD21(pl, O)), dL: f3(SET.poleD21(pl, O2)), D: pl.D.toArray().map(f3), fw: fw.toArray().map(f3), handR: L(SET.hand('dad', 'ArmR')), dHand: f3(SET.poleD21(pl, SET.hand('dad', 'ArmR'))) }); } return streetCam(['dad'], 2.0, 4.2); });
  // ---------------------------------------------------------------- 9 Grandma + walker, 10 the couple
  V(9, 'fnight', t => { const pl = pole('GRANDMA'); const r = SET.walkerPush21('gma', pl, SET.poleS21(pl, 0.9), 1, t, {}); chk(9, 'walker', { err: f3(r.err), gap: f3(r.walkerGap), clear: f3(r.clear) }); chk(9, 'feet', feet(['gma'])); chk(9, 'fence', fenceHit(['gma']));
    return streetCam(['gma'], 2.2, 3.6); });
  V(10, 'fdusk', t => { const pl = pole('house_0_1'); const r = SET.couplePush21('bride', 'groom', pl, SET.poleS21(pl, 1.15), t, {}); chk(10, 'couple', { err: f3(r.err), roll: f3(r.roll) }); chk(10, 'feet', feet(['bride', 'groom']));
    crewOn('house_14.5_1', EX.slice(20, 23), t); return streetCam(['bride', 'groom'], 2.4, 4.0, 1.5, 0.3); });
  // ---------------------------------------------------------------- 11 / 12 night shift
  V(11, 'fnight', t => { const pl = fam(); SET.backRead21('dan', pl, t, { book: false }); const r = SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'sleepy' }); chk(11, 'mia', { err: f3(r.err), clear: f3(r.clear) }); chk(11, 'clash', SET.clash('dan', 'mia', { tol: 0 }).length);
    return streetCam(['dan', 'mia'], 1.5, 5.0); });
  V(12, 'fnight', t => { const pl = fam(); const r = SET.nodOff21('mia', pl, SET.poleS21(pl, 0.95), 1, 0.9, t, { slide: 0.3 }); chk(12, 'nod', { err: f3(r.err), clear: f3(r.clear), arm: f3(r.armClear) });
    return streetCam(['mia'], 1.6, 2.6, 1.2, 0.2); });
  // ---------------------------------------------------------------- 13 / 17 Daniel hair + glasses mediums
  V(13, 'fnight', t => { const pl = fam(); const r = SET.shoulderPush21('dan', pl, t, {}); chk(13, 'shoulder', { err: f3(r.err), clear: f3(r.clear), arm: f3(Math.min(...SET.poles21.length ? [0] : [0])) }); return around(head('dan'), 30, 4, 2.6, -0.3); });
  V(17, 'fstorm', t => { const r = crewOn('house_-40.5_1', ['dan', ...EX.slice(14, 16)], t, { shake: 0.6 }); chk(17, 'crew', rs(r)); chk(17, 'pairs', pairClash(['dan', ...EX.slice(14, 16)])); chk(17, 'fence', fenceHit(['dan', ...EX.slice(14, 16)])); return streetCam(['dan', ...EX.slice(14, 16)], 2.6, 4.2); });
  V(16, 'fstorm', t => { const r = crewOn('house_40.5_1', EX.slice(24, 28), t, { shake: 0.8 }); chk(16, 'crew', rs(r)); chk(16, 'pairs', pairClash(EX.slice(24, 28))); return streetCam(EX.slice(24, 28), 3.2, 5.2); }, { th: 30 });
  // ---------------------------------------------------------------- 19 the Mayor on his crate + the town hall crew
  V(19, 'fdusk', t => { const top = MAP.CrateTop21 || MAP.Crate; const r = SET.megaphonePose21('mayor', top.clone(), ryTo(top, mn(27.5, 0, 6)), t, { gy: () => top.y }); chk(19, 'mega', { err: f3(r.err) });
    const c = crewOn('TOWNHALL', EX.slice(28, 32), t); chk(19, 'crew', rs(c)); return around(head('mayor'), 15, -6, 5.5, -0.6); }, { th: 35 });
  // ---------------------------------------------------------------- 21 bent in half under the robe (40), 22 Mia close, 23 back to back
  V(21, 'fdusk', t => { const p0 = mn(-30, 0, 6.2); SET.bentWalk21('mom', p0, -PI / 2, t * 1.2, t, {}); SET.bentWalk21('dad', p0.clone().add(v3(-2.2, 0, 0.6)), -PI / 2, t * 1.2, t + 0.3, {});
    SET.bentWalk21('gary', p0.clone().add(v3(2.4, 0, -0.5)), -PI / 2, t * 1.2, t + 0.6, {}); chk(21, 'feet', feet(['mom', 'dad', 'gary'])); return C([-24, 1.6, 1.6], [-31.5, 1.5, 6.0]); }, { th: 40 });
  V(22, 'fdusk', t => { const pl = fam(); const r = SET.push21('mia', pl, SET.poleS21(pl, 0.95), 1, t, { face: 'straint', shake: 1 }); chk(22, 'mia', { err: f3(r.err), clear: f3(r.clear), arm: f3(r.armClear) });
    return streetCam(['mia'], 1.5, 2.4, 1.15, 0.25); }, { th: 40 });
  V(23, 'fdusk', t => { const pl = fam(); const r = SET.backPush21('mia', 'dan', pl, SET.poleS21(pl, 0.95), 1, t, {}); chk(23, 'b2b', { gap: f3(r.gap), clear: f3(r.clear), err: f3(r.err) });
    return streetCam(['mia', 'dan'], 0.6, 4.0); }, { th: 40 });
  // ---------------------------------------------------------------- 24 long lens down the street (the chain of crews)
  V(24, 'fdusk', t => { streetCrews(t); crewOn('house_-14.5_1', [], t); return C([-2, 1.6, 0.5], [-30, 3, 3]); }, { th: 40, fov: 50 });
  // ---------------------------------------------------------------- 25 bare hands on the robe (king a hem at 40)
  V(25, 'fdusk', t => { const A0 = SET.kingPt21('a', 0, 1.6, -0.6), B = SET.kingPt21('a', 0, 1.6, 0.4); const n = A0.clone().sub(B).setY(0).normalize();
    const rc = new THREE.Raycaster(A0.clone().addScaledVector(n, 12), n.clone().negate()); const hit = rc.intersectObject(SET.kings.a.m, true)[0]; const A = hit ? hit.point.clone() : A0;
    chk(25, 'robe', { hit: !!hit, dz: hit ? f3(hit.distance - 12) : 0 }); const plane = { p: A, n }; const P0 = A.clone().addScaledVector(n.clone().setY(0).normalize(), 1.2); P0.y = SET.gy(P0.x, P0.z);
    const r = SET.palmPush21('dan', plane, P0, t, { shake: 0.6, slide: 0.15 }); const r2 = SET.palmPush21('v5', plane, P0.clone().add(v3(0, 0, 1.6)), t + 1, { shake: 0.6 });
    chk(25, 'palm', { err: f3(r.err), clear: f3(r.clear), e2: f3(r2.err) }); const m = head('dan').lerp(head('v5'), 0.5), sd = v3(0, 1, 0).cross(n).normalize(); const P = m.clone().addScaledVector(n, 4.2).addScaledVector(sd, 2.5); return { P: arr(P), L: arr(m.clone().add(v3(0, -0.3, 0))) }; }, { th: 40 });
  // ---------------------------------------------------------------- 28 Daniel shouting up, 29 Dad pulls back
  V(28, 'fdusk', t => { const p = mn(0, 0, 1); SET.shoutUp21('dan', p, PI, t, {}); st('v6', mn(-3, 0, 3.5), ryTo(mn(-3, 0, 3.5), p), t, 'awe'); st('v7', mn(3.2, 0, 3), ryTo(mn(3.2, 0, 3), p), t, 'fright');
    return C([0.5, 0.6, 5.5], [0, 4, -2]); }, { th: 46 });
  V(29, 'fdusk', t => { const r = SET.pullBack21('dad', 'mom', 'mia', mn(-38.5, 0, -7.4), PI, 0.6, t, {}); chk(29, 'pull', { err: f3(r.err), clash: r.clash.length }); chk(29, 'feet', feet(['dad', 'mom', 'mia']));
    return around(head('dad'), 10, 8, 6, -0.6); }, { th: 46 });
  // ---------------------------------------------------------------- 33 sunny street
  V(33, 'fsun', t => { SET.awe21('dan', mn(-2, 0, 2), PI - 0.2, t); SET.squint21('mia', mn(-0.8, 0, 2.2), PI + 0.2, t); st('gary', mn(1.2, 0, 1.6), PI, t, 'happy'); st('mom', mn(-3.4, 0, 1.4), PI - 0.4, t, 'happy');
    return around(mn(-1, 1.5, 2), 0, 6, 6.5, 0.6); }, { th: 50 });
}
