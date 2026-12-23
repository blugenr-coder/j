// s15 CAST sheets (web/story/cast15.js): the lineup of every age stage, the 22 = 22 heights, the faces, the props, every pose
// helper. Run: TEST=cast15 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
// Each view logs 'CAST15 <view> <json>' (clash pairs, gaps, heights) as a page warning.
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  const M = SET.MAP;
  for (const [id, av, o] of [['danB', 'av2_daniel', { glasses: true }], ['danC', 'av2_daniel', { glasses: true }], ['miaB', 'av_crowd_22', {}], ['miaC', 'av_crowd_22', {}]])
    if (!CH[id]) { E.makeChar(id, { av, ...o }); SET.wrapFace15(id); }
  const SEEN = new Set(); const log = (v, o) => { if (!window.READY || SEEN.has(v)) return; SEEN.add(v); const s = v + ' ' + JSON.stringify(o); console.warn('CAST15 ' + s); };
  const toward = (p, c) => E.face2(p, c) + PI;
  const GU = [1.95, 2.22, 2.28, 2.46].map((h, i) => { const m = new THREE.Mesh(new THREE.BoxGeometry(14, 0.02, 0.02), new THREE.MeshBasicMaterial({ color: [0x4aa8ff, 0x6ad86a, 0x40e0d0, 0xffd040][i] })); m.visible = false; m.userData.h = h; E.world.add(m); return m; });
  const guides = (z, x = 0, hs) => GU.forEach(m => { if (hs && !hs.includes(m.userData.h)) return; m.visible = true; m.position.set(x, m.userData.h, z); });
  const Z = -4, ST0 = v3(0, 0, Z);
  const C = (P, L) => ({ P, L });
  const V = {};
  // ---------------------------------------------------------------------------------------------- 0 THE LINEUP
  const lineup = (name, list, sp) => t => { guides(Z - 0.7);
    const H = {}; list.forEach(([id, a], k) => { const p = v3((k - (list.length - 1) / 2) * sp, 0, Z); S(id, p, toward(p, v3(0, 0, 6)), { t: t + k, face: id === 'mom' ? 'happy' : 'normal', calm: true, nostance: true, lookAt: 'cam' });
      if (a) SET.age15(id, a); if (id === 'mom') SET.raincoat('mom'); if (id === 'hobbs') SET.hobbsHat('hobbs'); H[id] = +(SET.headTop(id).top).toFixed(3); H[id + '_body'] = +SET.partTop(id, 'Head').toFixed(3); });
    log(name, H); };
  V[0] = { look: 'rgrey', ...C([0, 1.45, Z + 5.4], [0, 1.25, Z]), fn: lineup('lineupD', [['bd', 1], ['dan', 12], ['danB', 17], ['danC', 22], ['miaC', 22]], 0.95) };
  V[28] = { look: 'rgrey', ...C([0, 1.45, Z + 6.2], [0, 1.25, Z]), fn: lineup('lineupM', [['bm', 6], ['mia', 17], ['miaB', 18], ['miaC', 22], ['mom', 0], ['hobbs', 0]], 0.95) };
  // ---------------------------------------------------------------------------------------------- 1 22 = 22 (profile) + 12 / 18
  V[1] = { look: 'rgrey', ...C([0.2, 1.5, 1.2], [0.2, 1.4, Z]), fn: t => { guides(Z - 0.6, 0, [1.95, 2.28, 2.46]);
    const a = SET.faceToFace('danC', 'miaC', v3(0.75, 0, Z), v3(1, 0, 0), t, { aa: 22, ab: 22, fa: 'happy', fb: 'laugh', check: 1 });
    const b = SET.faceToFace('dan', 'miaB', v3(-1.9, 0, Z), v3(1, 0, 0), t, { aa: 12, ab: 18, fa: 'normal', fb: 'normal', check: 1 });
    log('22=22', { danC: SET.partTop('danC', 'Head').toFixed(3), miaC: SET.partTop('miaC', 'Head').toFixed(3), dan: SET.partTop('dan', 'Head').toFixed(3), miaB: SET.partTop('miaB', 'Head').toFixed(3), clash: [...a.clash, ...b.clash] }); } };
  // ---------------------------------------------------------------------------------------------- 2 Daniel 22 (the adult extras)
  V[2] = { look: 'rgrey', ...C([1.0, 1.55, Z + 2.9], [0, 1.25, Z]), fn: t => { const p = v3(-0.6, 0, Z); S('danC', p, toward(p, v3(1.5, 0, Z + 3)), { t, face: 'happy', calm: true, nostance: true, lookAt: 'cam' }); SET.age15('danC', 22);
    const q = v3(0.75, 0, Z - 0.3); S('danB', q, toward(q, v3(1.5, 0, Z + 3)), { t: t + 1, face: 'crack', calm: true, nostance: true, lookAt: 'cam' }); SET.age15('danB', 19.5); } };
  // ---------------------------------------------------------------------------------------------- 3 Mia 17 / 18 / 22 heads
  V[3] = { look: 'rgrey', ...C([0, 2.05, Z + 2.6], [0, 1.85, Z]), fn: t => { [['mia', 17], ['miaB', 18], ['miaC', 22]].forEach(([id, a], k) => { const p = v3((k - 1) * 0.95, 0, Z); S(id, p, toward(p, v3(0, 0, 6)) + (k - 1) * 0.35, { t: t + k, face: k === 2 ? 'happy' : 'normal', calm: true, nostance: true, lookAt: 'cam' }); SET.age15(id, a); }); } };
  // ---------------------------------------------------------------------------------------------- 4 the faces
  V[4] = { look: 'rgrey', ...C([0, 1.75, Z + 3.3], [0, 1.65, Z]), fn: t => { const F = [['dan', 'determined', 12], ['danB', 'crack', 18], ['danC', 'countup', 15], ['mia', 'laugh_tear', 22], ['miaB', 'soft_cry', 18], ['miaC', 'afraid', 17]];
    F.forEach(([id, f, a], k) => { const p = v3((k - 2.5) * 0.92, 0, Z); S(id, p, toward(p, v3(0, 0, 6)), { t: t + k, face: f, calm: true, nostance: true, lookAt: 'cam' }); SET.age15(id, a); }); } };
  // ---------------------------------------------------------------------------------------------- 5 / 6 umbrellas
  V[5] = { look: 'rgrey', ...C([1.2, 1.7, Z + 3.6], [0, 1.6, Z]), fn: t => { const ry = toward(v3(0, 0, Z), v3(1, 0, 6));
    SET.sideBySide('dan', 'miaB', v3(0, 0, Z), ry, t, { aa: 12, ab: 18, fa: 'afraid', fb: 'determined' });
    const U = SET.umbHold('miaB', { r: 1.12, col: [0x16171c, 0x16171c], over: ['miaB', 'dan'] });
    log('umb_over_two', { gap: U && +U.gap.toFixed(3), clash: SET.clash('miaB', 'dan'), self: SET.selfClash('miaB') }); } };
  V[6] = { look: 'rgrey', ...C([0, 1.8, Z + 6.0], [0, 1.4, Z]), fn: t => {
    const a = SET.umbWalk('u1', v3(-3, 0, Z - 0.5), v3(3, 0, Z - 0.5), 0.3, t); const b = SET.umbWalk('u2', v3(3, 0, Z + 0.6), v3(-3, 0, Z + 0.6), 0.45, t, { closed: true });
    const c = SET.umbStand('u3', v3(1.7, 0, Z - 1.5), 0.4, t); const m = SET.umbStand('mom', v3(-1.6, 0, Z - 1.2), -0.4, t, { r: 1.0, col: [0x16171c, 0x16171c] }); SET.raincoat('mom');
    log('umb_folk', { u1: a.U && +a.U.gap.toFixed(3), u3: c.U && +c.U.gap.toFixed(3), mom: m.U && +m.U.gap.toFixed(3), self: [...SET.selfClash('u1'), ...SET.selfClash('u2')] }); } };
  // ---------------------------------------------------------------------------------------------- 7 the umbrella flies away
  V[7] = { look: 'rgrey', ...C([0, 2.2, Z + 6.5], [0.8, 2.4, Z]), fn: t => { const p0 = v3(-1.6, 2.2, Z), w = v3(2.6, 0, -0.4);
    for (const dt of [0.06, 0.18, 0.45, 0.9]) SET.umbFly(p0, w, dt, { r: 1.12, col: [0x16171c, 0x16171c] });
    const p = v3(-2.0, 0, Z + 0.3); S('miaB', p, toward(p, v3(0, 0, 6)), { t, face: 'gasp', calm: true, nostance: true, act: [[0, 'whoa']] }); SET.age15('miaB', 18); } };
  // ---------------------------------------------------------------------------------------------- 8 drag by the hood
  V[8] = { look: 'rgrey', ...C([2.6, 1.6, Z + 3.2], [0, 1.3, Z]), fn: t => { const r = SET.dragHood('mia', 'dan', v3(-2, 0, Z), v3(3, 0, Z), 0.55, t, { check: 1 }); log('dragHood', r.clash); } };
  // ---------------------------------------------------------------------------------------------- 9 stand in front
  V[9] = { look: 'rgrey', ...C([1.2, 1.6, Z + 3.4], [0, 1.35, Z]), fn: t => { const r = SET.standFront('mia', 'dan', v3(0, 0, Z), v3(0.5, 0, Z + 5), t, { check: 1 }); log('standFront', r.clash); } };
  // ---------------------------------------------------------------------------------------------- 10 count at the window
  const WIN = () => ({ c: v3(M.BedroomWindow.x + 0.04, 2.25, M.BedroomWindow.z), n: v3(1, 0, 0), w: 1.9, h: 1.9 });
  V[10] = { look: 'rhome', P: null, fn: t => { const r = SET.countWindow('dan', WIN(), t, { face: 'normal' }); log('window', { hand: SET.hand('dan', 'ArmR').x - WIN().c.x }); },
    sub: () => [{ tag: 'd', P: [M.BedroomWindow.x + 2.3, 2.0, M.BedroomWindow.z + 1.6], L: [M.BedroomWindow.x + 0.3, 1.6, M.BedroomWindow.z], drift: 0 }] };
  // ---------------------------------------------------------------------------------------------- 11 / 12 Mia covers Daniel in bed
  const BED = () => ({ p: M.BedDan.p.clone(), head: M.BedDan.head.clone(), dir: v3(0, 0, -1), floor: 0 });
  for (const [i, k] of [[11, 1], [12, 0.45]]) V[i] = { look: 'rhome', fn: t => { const r = SET.coverBody('mia', 'dan', BED(), k, t, { check: 1, side: 1 }); log('coverBody' + k, r.clash); if (k === 1) SET.shimmer15(r.hitP, 0.1, { s: 0.8 }); },
    sub: () => [{ tag: 'd', P: [M.BedDan.p.x + 2.4, 2.6, M.BedDan.p.z + 1.6], L: [M.BedDan.p.x, 1.0, M.BedDan.p.z - 0.6], drift: 0 }] };
  // ---------------------------------------------------------------------------------------------- 13-15 the babies (flashback garden)
  const Y = () => M.FlashYard.clone();
  V[13] = { look: 'rflash', fn: t => { const p = Y(); SET.crawl('bd', p, v3(0, 0, 1), t, { age: 1 }); SET.crawl('bm', p.clone().add(v3(-0.9, 0, -0.5)), v3(0.3, 0, 1), t + 0.4, { age: 1, face: 'worried' }); log('crawl', { bd: SET.footY('bd').toFixed(3), bm: SET.footY('bm').toFixed(3) }); },
    sub: () => [{ tag: 'd', P: [M.FlashYard.x + 1.9, 0.7, M.FlashYard.z + 1.0], L: [M.FlashYard.x - 0.3, 0.3, M.FlashYard.z], drift: 0 }] };
  V[14] = { look: 'rflash', fn: t => { const r = SET.babyCover('bm', 'bd', Y(), v3(0, 0, 1), 1, t, { age: 3, check: 1 }); log('babyCover', r.clash); },
    sub: () => [{ tag: 'd', P: [M.FlashYard.x + 1.6, 0.75, M.FlashYard.z + 0.9], L: [M.FlashYard.x, 0.2, M.FlashYard.z], drift: 0 }] };
  V[15] = { look: 'rflash', fn: t => { const r = SET.babyCover('bm', 'bd', Y(), v3(0, 0, 1), 1, t, { age: 6, sit: 1, check: 1 }); log('babySit', r.clash); },
    sub: () => [{ tag: 'd', P: [M.FlashYard.x + 1.8, 0.9, M.FlashYard.z + 1.4], L: [M.FlashYard.x + 0.3, 0.4, M.FlashYard.z], drift: 0 }] };
  // ---------------------------------------------------------------------------------------------- 16-19 the coat
  const CP = v3(-4.2, 0, 8.6), CF = v3(1, 0, 0);
  const coatV = (k, o) => t => { const r = SET.throwCoat('mia', 'dan', CP, CF, k, t, { check: 1, ...o }); log('coat' + k + JSON.stringify(o), { gap: r.tent && +r.tent.minGap.toFixed(3), clash: r.clash }); };
  V[16] = { look: 'rnight', fn: coatV(0.2, { ma: 18 }), sub: () => [{ tag: 'd', P: [CP.x + 1.2, 1.7, CP.z + 3.2], L: [CP.x + 0.3, 1.5, CP.z], drift: 0 }] };
  V[17] = { look: 'rnight', fn: coatV(1, { ma: 18 }), sub: () => [{ tag: 'd', P: [CP.x + 1.0, 1.9, CP.z + 3.4], L: [CP.x + 0.3, 1.6, CP.z], drift: 0 }] };
  V[18] = { look: 'rnight', fn: coatV(1, { ma: 22, da: 16, headOut: 1 }), sub: () => [{ tag: 'd', P: [CP.x + 2.8, 1.9, CP.z + 1.9], L: [CP.x + 0.6, 1.8, CP.z], drift: 0 }] };
  V[19] = { look: 'rnight', fn: coatV(1, { ma: 22, da: 22, headOut: 1, duck: 1 }), sub: () => [{ tag: 'd', P: [CP.x + 1.0, 2.0, CP.z + 3.6], L: [CP.x + 0.3, 1.8, CP.z], drift: 0 }] };
  // ---------------------------------------------------------------------------------------------- 20 run holding hands
  V[20] = { look: 'rgrey', ...C([1.5, 1.5, Z + 4.2], [0, 1.2, Z]), fn: t => { const r = SET.runHands('mia', 'dan', v3(-4, 0, Z), v3(4, 0, Z), 0.5, t, { aa: 18, check: 1 }); log('runHands', { miss: +r.miss.toFixed(3), clash: r.clash }); } };
  // ---------------------------------------------------------------------------------------------- 21 hug of three
  V[21] = { look: 'rgrey', ...C([2.4, 1.9, Z + 2.2], [0, 1.6, Z]), fn: t => { const r = SET.hug3('mom', 'dan', 'mia', v3(0, 0, Z - 0.4), PI, t, { aa: 22, ab: 22, check: 1 }); log('hug3', r.clash); } };
  // ---------------------------------------------------------------------------------------------- 22 side by side
  V[22] = { look: 'rgrey', ...C([0, 1.6, Z + 3.6], [0, 1.35, Z]), fn: t => { guides(Z - 0.5, 0, [2.46]); const r = SET.sideBySide('mia', 'dan', v3(0, 0, Z), 0 + PI, t, { aa: 22, ab: 22, hands: 1, check: 1 }); log('sideBySide', r.clash); } };
  // ---------------------------------------------------------------------------------------------- 23 the radio, Mr. Hobbs, the aging extra
  V[23] = { look: 'rgrey', ...C([0, 1.5, Z + 3.8], [0, 1.2, Z]), fn: t => { SET.radio(v3(0, 1.0, Z + 0.4), PI, { on: 1, talk: 1, t });
    const pb = v3(-0.35, 0, Z + 0.4); const box = SET.partMesh; // a stand for the radio: a crate
    S('hobbs', v3(-1.5, 0, Z), PI - 0.2, { t, face: 'happy', calm: true, nostance: true, lookAt: 'cam' }); SET.hobbsHat('hobbs');
    S('x0', v3(1.4, 0, Z), PI + 0.2, { t, face: 'normal', calm: true, nostance: true, lookAt: 'cam' }); SET.oldify('x0', 1);
    S('x1', v3(2.6, 0, Z - 0.8), PI + 0.3, { t, face: 'normal', calm: true, nostance: true, lookAt: 'cam' }); SET.oldify('x1', 0.5); } };
  // ---------------------------------------------------------------------------------------------- 24 the baked baby photos
  let PH = null; const photoTex = () => (SET.photos15 && SET.photos15.tex.length ? SET.photos15.tex : SET.babyPhotos) || [];
  V[24] = { look: 'rgrey', ...C([0, 1.6, Z + 2.4], [0, 1.6, Z]), fn: t => { if (!PH) PH = photoTex().map(tx => { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.28, 0.96), new THREE.MeshBasicMaterial({ map: tx, toneMapped: false })); E.world.add(m); return m; });
    PH.forEach((m, k) => { m.visible = true; m.position.set(0, 2.75 - k * 1.05, Z); }); } };
  // ---------------------------------------------------------------------------------------------- 25 the photo stage itself (a lens on the 3D scene)
  for (let n = 0; n < 3; n++) V[25 + n] = { look: 'day', fn: t => { SET.photoStage15[n](); log('photo' + n, SET.clash('bm', 'bd', { tol: 0.004 })); }, sub: () => { const L = SET.photoLens15(n); return [{ tag: 'd', P: L.cam.toArray(), L: L.at.toArray(), drift: 0 }]; } };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { GU.forEach(m => m.visible = false); (PH || []).forEach(m => m.visible = false); const sb = v.sub ? v.sub()[0] : null; look(v.look, v3(...(v.L || (sb && sb.L) || [0, 1, 0]))); v.fn(t); cam(); };
    T.SUB[i] = v.sub ? v.sub() : [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
