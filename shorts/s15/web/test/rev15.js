// s15 MODEL REVIEW 2 (cast / age stages / aging FX / props): the cast15 helpers seen from the lenses docs/STAGING.md uses.
// Run: TEST=rev15 STILLS=<dir> SHOTS=0,1,... FRAC=0.5 node src/render.js stills 540 960
// Each view logs 'REV15 <view> <json>' (clash pairs, gaps, heights) as a page warning.
export default function (E, T) {
  const { v3, PI, look, cam, S, SET, CH } = E;
  const M = SET.MAP, HZ = SET.HZ ?? 8.93;
  for (const [id, av, o] of [['miaB', 'av_crowd_22', {}], ['danC', 'av2_daniel', { glasses: true }]])
    if (!CH[id]) { E.makeChar(id, { av, ...o }); SET.wrapFace15(id); }
  const SEEN = new Set(); const log = (v, o) => { if (!window.READY || SEEN.has(v)) return; SEEN.add(v); console.warn('REV15 ' + v + ' ' + JSON.stringify(o)); };
  const toward = (p, c) => E.face2(p, c) + PI;
  const V = {};
  const ARC = v3(5.6, 0, HZ - 4);                                   // under the east arcade
  // 0 line 4: Daniel 12 + Mia 17 two-shot under the arcade (from the street side, MS)
  V[0] = { look: 'rnight', L: [5.6, 1.6, HZ - 4], P: [3.0, 1.55, HZ - 2.2], fn: t => { const ry = toward(ARC, v3(3.0, 0, HZ - 2.2));
    const r = SET.sideBySide('dan', 'mia', ARC, ry, t, { aa: 12, ab: 17, fa: 'happy', fb: 'normal', check: 1 }); log('two12_17', { clash: r.clash, dan: SET.headTop('dan').top.toFixed(2), mia: SET.headTop('mia').top.toFixed(2) }); } };
  // 1 line 30 lens: Mia 22 + Daniel 12 face to face (the size gap), profile
  V[1] = { look: 'rnight', L: [-4.2, 1.65, 8.6], P: [-4.4, 1.7, 11.1], fn: t => { const r = SET.faceToFace('dan', 'mia', v3(-4.6, 0, 8.6), v3(1, 0, 0), t, { aa: 12, ab: 22, fa: 'wide', fb: 'determined', check: 1 }); log('ff12_22', r.clash); } };
  // 2 line 37 lens: 22 = 22 profile inside the shelter
  V[2] = { look: 'rshelter', L: [M.ShelterIn.x, 1.9, HZ], P: [M.ShelterIn.x, 1.95, HZ + 2.3], fn: t => { const r = SET.faceToFace('dan', 'mia', M.ShelterIn.clone().add(v3(-0.45, 0, 0)), v3(1, 0, 0), t, { aa: 22, ab: 22, fa: 'wide', fb: 'happy', check: 1 });
    log('ff22_22', { clash: r.clash, dan: SET.headTop('dan').top.toFixed(3), mia: SET.headTop('mia').top.toFixed(3) }); } };
  // 3 line 27-28: Mia 18 holds the big umbrella over both (side by side, MS 3/4 front)
  V[3] = { look: 'rnight', L: [-1.6, 1.8, HZ], P: [-4.6, 1.7, HZ + 1.6], fn: t => { const p = v3(-1.6, 0, HZ), ry = toward(p, v3(-6, 0, HZ));
    SET.sideBySide('dan', 'mia', p, ry, t, { aa: 12, ab: 18, fa: 'afraid', fb: 'determined' });
    const U = SET.umbHold('mia', { r: 1.08, col: [0x16171c, 0x16171c], over: ['mia', 'dan'] }); log('umb2', { gap: U && +U.gap.toFixed(3), clash: SET.clash('mia', 'dan'), self: SET.selfClash('mia') }); } };
  // 4 the same from the other side (Daniel's side)
  V[4] = { look: 'rnight', L: [-1.6, 1.8, HZ], P: [-4.4, 1.6, HZ - 1.9], fn: V[3].fn };
  // 5 hug3 from the front 3/4 (line 39 wide three-shot), shelter
  V[5] = { look: 'rshelter', L: [M.ShelterIn.x, 1.7, HZ], P: [M.ShelterIn.x - 2.6, 2.6, HZ + 1.3], fn: t => { const r = SET.hug3('mom', 'dan', 'mia', M.ShelterIn.clone().add(v3(-0.6, 0, 0)), -PI / 2, t, { aa: 22, ab: 22, check: 1 }); log('hug3', r.clash); } };
  V[6] = { look: 'rshelter', L: [M.ShelterIn.x, 1.7, HZ], P: [M.ShelterIn.x - 0.1, 2.2, HZ - 2.45], fn: V[5].fn };
  // 7 the photos in situ (the living room wall), line 11 lens
  V[7] = { look: 'rhome', fn: () => {}, sub: () => { const p = M.Photos[1].p; return [{ tag: 'd', P: [p.x + 0.4, p.y - 0.1, p.z + 2.6], L: [p.x, p.y - 0.15, p.z], drift: 0 }]; } };
  V[8] = { look: 'rhome', fn: () => {}, sub: () => { const p = M.Photos[1].p; return [{ tag: 'd', P: [p.x, p.y, p.z + 0.95], L: [p.x, p.y, p.z], drift: 0 }]; } };
  // 9-11 the flashback babies from the low lens of 20-21
  const Y = () => M.FlashYard.clone(), FC = () => M.FlashCrawl;
  V[9] = { look: 'rflash', fn: t => { SET.flashYard15 && SET.flashYard15(true); const c = FC(); const p = c.a.clone().lerp(c.b, 0.6); SET.crawl('bd', p, c.b.clone().sub(c.a), t, { age: 1 }); log('crawlAt', p.toArray().map(x => +x.toFixed(2))); },
    sub: () => { const c = FC(), p = c.a.clone().lerp(c.b, 0.6); return [{ tag: 'd', P: [p.x + 1.3, 0.55, p.z + 1.0], L: [p.x, 0.35, p.z], drift: 0 }]; } };
  V[10] = { look: 'rflash', fn: t => { SET.flashYard15 && SET.flashYard15(true); const c = FC(); const r = SET.babyCover('bm', 'bd', c.b.clone(), c.b.clone().sub(c.a), 1, t, { age: 3, check: 1 }); log('babyCover', r.clash); },
    sub: () => { const p = FC().b; return [{ tag: 'd', P: [p.x + 1.3, 0.75, p.z + 1.1], L: [p.x, 0.3, p.z], drift: 0 }]; } };
  V[11] = { look: 'rflash', fn: t => { SET.flashYard15 && SET.flashYard15(true); const c = FC(); const r = SET.babyCover('bm', 'bd', c.b.clone(), c.b.clone().sub(c.a), 1, t, { age: 6, sit: 1, check: 1 }); log('babySit', r.clash); },
    sub: () => { const p = FC().b; return [{ tag: 'd', P: [p.x + 1.5, 0.9, p.z + 1.2], L: [p.x, 0.45, p.z], drift: 0 }]; } };
  // 12-15 the coat at the STAGING lenses: 29 beside Mia at shoulder height, 30 under the coat (side), 31 outside head out, 35 both
  const CP = v3(-4.2, 0, 8.6), CF = v3(1, 0, 0);
  const coat = (k, o) => t => { const r = SET.throwCoat('mia', 'dan', CP, CF, k, t, { check: 1, ...o }); log('coat' + JSON.stringify(o), { gap: r.tent && +r.tent.minGap.toFixed(3), clash: r.clash }); };
  V[12] = { look: 'rnight', L: [CP.x + 0.3, 1.9, CP.z], P: [CP.x - 2.2, 2.0, CP.z + 2.2], fn: coat(1, { ma: 20 }) };
  V[13] = { look: 'rnight', L: [CP.x + 0.35, 1.75, CP.z], P: [CP.x + 0.35, 1.75, CP.z + 2.3], fn: coat(1, { ma: 22 }) };
  V[14] = { look: 'rnight', L: [CP.x + 1.0, 1.9, CP.z], P: [CP.x + 3.4, 1.85, CP.z + 1.2], fn: coat(1, { ma: 22, da: 15, headOut: 1 }) };
  V[15] = { look: 'rnight', L: [CP.x + 0.4, 1.9, CP.z], P: [CP.x + 0.5, 1.95, CP.z + 2.1], fn: coat(1, { ma: 22, da: 22, headOut: 1, duck: 1 }) };
  // 16-17 the bed: 17 'jumped' wide + the arm hit at mid-shot
  const BED = () => ({ p: M.BedDan.p.clone(), head: M.BedDan.head.clone(), dir: v3(0, 0, -1), floor: 0 });
  V[16] = { look: 'rhome', fn: t => { const r = SET.coverBody('mia', 'dan', BED(), 1, t, { check: 1, side: 1 }); log('cover1', r.clash); SET.shimmer15(r.hitP, 0.1, { s: 0.8 }); },
    sub: () => [{ tag: 'd', P: [M.BedDan.p.x + 1.9, 1.95, M.BedDan.p.z + 0.4], L: [M.BedDan.p.x, 1.0, M.BedDan.p.z - 0.5], drift: 0 }] };
  V[17] = { look: 'rhome', fn: t => { const r = SET.coverBody('mia', 'dan', BED(), 0.5, t, { check: 1, side: 1 }); log('cover05', r.clash); },
    sub: () => [{ tag: 'd', P: [M.BedDan.p.x + 2.8, 1.9, M.BedDan.p.z + 1.2], L: [M.BedDan.p.x, 1.2, M.BedDan.p.z - 0.4], drift: 0 }] };
  // 18-20 each baby photo in its frame
  for (let n = 0; n < 3; n++) V[18 + n] = { look: 'rhome', fn: () => {}, sub: () => { const p = M.Photos[n].p; return [{ tag: 'd', P: [p.x, p.y, p.z + 0.85], L: [p.x, p.y, p.z], drift: 0 }]; } };
  for (const [i, v] of Object.entries(V)) {
    T.SHOTS[i] = (u, t) => { const sb = v.sub ? v.sub()[0] : null; look(v.look, v3(...(v.L || (sb && sb.L) || [0, 1, 0]))); v.fn(t); cam(); };
    T.SUB[i] = v.sub ? v.sub() : [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
