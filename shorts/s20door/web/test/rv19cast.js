// s19 MODEL REVIEW 2: CAST + POSES on the REAL #19 sets (world19 / town19 / rooms19) with the REAL chairs (chairs19), from the
// STAGING.md angles (fov 85, zoomed out: characters + environment readable), no word captions. Review stills only.
//   TEST=rv19cast STILLS=<dir> SHOTS=0,1,2 FRAC=0.5 node src/render.js stills 540 960
// Slot = the story line the view belongs to (so the by-story-time dressing defaults match), extras in free slots:
//  0 hook mid-sit (living)   1 bus driver standing     2 Main St: jogger + old man w/ bags   3 Dad + ribbon hug (sunrise)
//  4 class photo one leg     5 Dad face in potatoes    6 D waves, M flips the stool        7 Mom PUT IT BACK + M pout
//  8 bakery yawn + slide     9 the catch above the hero stool  10 M offended + flipped stool  11 hallway jelly legs
// 12 D + Dad close (gold)   13 teacher sigh          14 bathroom sink + toilet           15 porch: Dad swaying with bags
// 16 swing behind Dad       17 tug of war            18 hat + boot on the boards         19 Mia close (ribbon)
// 20 Mia + hat at night     21 sneak (night square)  22 the stage: squeaky plank         23 band close
// 24 back to back (ring)    25 knees buckle (still 3) 26 the lean: low up, D 'reflect'   27 D close at night
// 28 Mia loose close        29 knuckles              30 flip montage (night)             31 town runs in + D points
// 32 heave on a leg         33 band + 1987 mailman   34 coins + tumbled sitting up       35 sitting on flat bottoms
// 36 bakery badge on stool  37 D walks to the lens
import { chairs19 } from '../story/m19/chairs19.js';
import { nocap } from './rv14_nocap.js';
export default function (E, T) {
  nocap();
  const { v3, PI, look, S, SET, CH, THREE, cam } = E;
  const C = SET.chairs19 || chairs19(E, {}), BIG = C.big, gy = C.ground || SET.gy;
  const MAP = SET.MAP, tw = SET.tw;
  const LOG = {}; const chk = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`CHK ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const clashS = l => l && l.length ? l.map(c => `${c.a}/${c.b}:${(c.d ?? 0).toFixed(3)}`).join(' ') : 'clear';
  const feet = ids => ids.map(id => { const c = CH[id]; const p = c.g.position; return id + ' ' + (SET.footY(id) - gy(p.x, p.z)).toFixed(3); }).join(' ');
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;   // R6 ry so that p faces P
  const G = (p, dx = 0, dz = 0) => { const q = p.clone().add(v3(dx, 0, dz)); q.y = gy(q.x, q.z); return q; };
  const st = (id, p, ry, t, fc = 'normal') => { p = p.clone(); p.y = gy(p.x, p.z); S(id, p, ry, { t, face: fc, calm: true }); SET.groundFeet(id); return CH[id]; };
  const mk = {}; const R = (kind, n = 0) => (mk[kind + n] ||= C.make(kind, { name: `RV19${kind}${n}` }));
  const chair = (kind, n, p, yaw, o = {}) => { const r = R(kind, n); if (!r) return null; const q = p.clone(); q.y = o.y ?? gy(q.x, q.z); return r.pose({ p: q, yaw, t: o.t || 0, ...o }); };
  const topOf = (kind, n) => { const r = R(kind, n); r.G.updateMatrixWorld(true); return new THREE.Box3().setFromObject(r.G).max.y; };
  const V = (i, lk, fn, o = {}) => { const SB = { tag: 'rv', P: [0, 1.6, 3], L: [0, 1.5, 0], drift: 0 };
    T.SHOTS[i] = (u, tt) => { if (SET.night19) SET.night19(o.night || 0); if (SET.night19in) SET.night19in(o.nin || 0);
      if (SET.classFront19) SET.classFront19(o.front ?? 1); if (SET.potato19) SET.potato19(o.splat || 0);
      if (SET.toilet19) SET.toilet19({ lid: o.toilet || 0, seat: o.toilet || 0, t: tt, chatter: 0 });
      const r = fn(tt, u) || {}; look(lk, r.L); if (o.win !== undefined && SET.windows19) SET.windows19(o.win);
      SB.P = r.P.toArray(); SB.L = r.L.toArray(); delete SB.P1; delete SB.L1; cam();
      if (!LOG['v' + i]) { LOG['v' + i] = 1; console.warn('RVVIEW', i, 'T', E.T.toFixed(2)); } };
    T.SUB[i] = [SB]; };
  const LV = SET.lv19, K = (x, y, z) => MAP.Kitchen19.clone().add(v3(x, y, z)), B = (x, y, z) => MAP.Bakery19.clone().add(v3(x, y, z));
  const H = (x, y, z) => MAP.School19.clone().add(v3(x, y, z)), CL = (x, y, z) => MAP.Class19.clone().add(v3(x, y, z)), BA = (x, y, z) => MAP.Bath19.clone().add(v3(x, y, z));
  const U = (x, y, z) => MAP.Bus19.clone().add(v3(x, y, z));
  const TRAP = G(MAP.Trap);

  // 0 THE HOOK: the tired man mid-sit over the red armchair, the lid 30 deg open (low 3/4 from the rug)
  V(0, 'froom', t => { const L0 = MAP.LivArm19, LY = MAP.LivArmYaw19; const o = chair('armchair', 0, L0, LY, { lid: 0.45, t });
    const r = SET.midSit('tman', o.seat.clone().add(v3(0, 0.04, 0)), LY + PI, 0.85, t); chk(0, 'midSit', { gap: +r.gap.toFixed(3) }); chk(0, 'feet', feet(['tman']));
    chair('stool', 9, LV(2.4, 0, -0.6), face(LV(2.4, 0, -0.6), L0) + PI, { t });
    return { P: L0.clone().add(v3(3.0, 1.15, 2.0)), L: L0.clone().add(v3(0, 0.85, 0.3)) }; });
  // 1 (review) the hook from the SIDE: is the butt over the cushion, the lid open under him?
  V(1, 'froom', t => { const L0 = MAP.LivArm19, LY = MAP.LivArmYaw19; const o = chair('armchair', 0, L0, LY, { lid: 0.45, t });
    SET.midSit('tman', o.seat.clone().add(v3(0, 0.04, 0)), LY + PI, 0.85, t); const f = v3(Math.sin(LY), 0, Math.cos(LY)), r = v3(Math.cos(LY), 0, -Math.sin(LY));
    return { P: L0.clone().addScaledVector(r, -3.4).addScaledVector(f, 0.9).add(v3(0, 1.1, 0)), L: L0.clone().addScaledVector(f, 0.35).add(v3(0, 0.8, 0)) }; });
  // 2 Main Street: the jogger + a park bench sidling at him; the old man with 2 bags + a bench inching behind him
  V(2, 'fday', t => { SET.run('jog', tw(20, 0.12, 5.6), PI / 2, t * 2, t); const p = tw(14, 0.12, 6.4); SET.carryBags('gpa', p, PI / 2 + 0.2, t, { face: 'tired' });
    chair('bench', 0, tw(16.6, 0.12, 7.4), -PI / 2 + 0.2, { t, rock: 0.04 }); chair('bench', 1, tw(23, 0.12, 6.9), face(tw(23, 0, 6.9), tw(20, 0, 5.6)) + PI, { t });
    chk(2, 'feet', feet(['jog', 'gpa'])); return { P: tw(25.5, 1.8, 3.0), L: tw(17, 1.2, 6.2) }; });
  // 3 Dad out of the Big Chair at sunrise: Mia's ribbon on his head, crumbs + lint, the kids hugging (group hug)
  V(3, 'fsun', t => { SET.miaLook({ hair: 'loose' }); SET.dad19({ hat: false, ribbon: true, lint: true }); const p = G(TRAP, -1.5, 3.0);
    const r = SET.groupHug('dad', 'dan', 'mia', p, face(p, tw(90, 0, 9)), t, { check: 1 }); chk(3, 'hug', clashS(r && r.clash));
    BIG.pose({ tip: 1, t }); const d = tw(90, 0, 9).sub(p).setY(0).normalize(); return { P: p.clone().addScaledVector(d, 1.6).add(v3(d.z * 2.8, 1.45, -d.x * 2.8)), L: p.clone().add(v3(0, 0.95, 0)) }; });
  // 4 the class photo: everyone on one leg, arms out, D in the middle, M in front (the photographer's lens)
  V(4, 'froom', t => { const L = MAP.ClassLineup19; const row = [['v1', -2.4, 0], ['t1', -1.2, 0], ['dan', 0, 0], ['v5', 1.2, 0], ['v8', 2.4, 0], ['mia', 0.2, 1.0], ['v12', -1.4, 1.0], ['v14', 1.6, 1.0]];
    SET.miaLook({ hair: 'ribbon' }); for (const [id, x, z] of row) if (CH[id]) SET.oneLeg(id, G(L, x, z), 0, t, { wob: 0.4, face: id === 'dan' ? 'brave' : 'happy' });
    chair('school', 0, MAP.ClassDoorOut19, PI / 2, { t }); chk(4, 'feet', feet(row.map(r => r[0]).filter(id => CH[id])));
    return { P: L.clone().add(v3(0.3, 2.5, 3.4)), L: L.clone().add(v3(0, 1.0, 0)) }; }, { front: 0 });
  // 5 Dad asleep standing at the tall table, FACE IN THE POTATOES; Grandma asleep on her broom by the fridge
  V(5, 'froom', t => { SET.dad19({ hat: false }); const plate = MAP.KDadPlate19.clone().add(v3(0, 0.08, 0)); const r = SET.asleepStand('dad', MAP.KDad19, 0, 1, t, { plate });
    chk(5, 'face-plate', +(r.face ? r.face.y - plate.y : 0).toFixed(3)); SET.broomSleep('gma', MAP.KGma19, face(MAP.KGma19, K(3, 0, 4)), t);
    chair('kitchen', 0, MAP.KStoolA19, face(MAP.KStoolA19, MAP.KDad19) + PI, { t }); chk(5, 'feet', feet(['dad', 'gma']));
    return { P: MAP.KDad19.clone().add(v3(2.5, 1.6, -0.5)), L: MAP.KDad19.clone().add(v3(0, 1.2, -0.5)) }; }, { splat: 1 });
  // 6 Daniel waves to the lens; Mia grabs the kitchen stool two-handed and spins it upside down
  V(6, 'froom', t => { SET.miaLook({ hair: 'ribbon' }); SET.waveBye('dan', G(MAP.KDan19, 0.4, 0.9), 0.05 * PI, t); SET.groundFeet('dan');
    const sp = MAP.KStoolA19, sy = face(sp, K(4, 0, 4)) + PI; const seat = R('kitchen', 0).seatW({ p: G(sp), yaw: sy });
    const mp = G(sp, 0, 0.75), f = SET.flipSpin('mia', seat, face(mp, sp), 0.5, t); chair('kitchen', 0, sp, sy, { about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t });
    chk(6, 'flip', { err: +f.err.toFixed(3) }); return { P: sp.clone().add(v3(2.8, 1.5, -0.6)), L: sp.clone().add(v3(0.1, 0.9, 0.4)) }; });
  // 7 Mom in the door: "MIA, PUT IT BACK!"; Mia pouting by the flipped (limp) stool
  V(7, 'froom', t => { SET.miaLook({ hair: 'ribbon' }); SET.shout('mom', G(MAP.KDoor19, 0.9, 0), PI / 2, t); const sp = MAP.KStoolA19;
    chair('kitchen', 0, sp, 0.4, { flip: 1, ...C.limp(t, t - 1), t }); st('mia', G(sp, 0.2, 0.85), face(G(sp, 0.2, 0.85), K(4, 0, 4)), t, 'offended');
    return { P: K(0.5, 1.8, 4.6), L: K(-4.2, 1.2, 1.6) }; });
  // 8 the bakery (still 4): Mia yawns at the counter, Daniel beside her, the baker; the mint hero stool sliding in behind her knees
  V(8, 'froom', t => { SET.miaLook({ hair: 'ribbon' }); const m = MAP.Mia19Bakery; SET.yawn('mia', m, 0, 1, t); st('dan', G(m, -0.95, -0.1), 0.4, t, 'normal');
    st('baker', MAP.Baker19, 0, t, 'happy'); if (SET.bakeryStools19) SET.bakeryStools19[1].visible = false;
    chair('hero', 0, G(m, 0.05, 0.95), 0.1, { t }); chk(8, 'feet', feet(['mia', 'dan', 'baker']));
    return { P: G(m, 2.7, 0.9).add(v3(0, 1.5, 0)), L: G(m, -0.2, 0.3).add(v3(0, 0.95, 0)) }; });
  // 9 THE CATCH: Daniel holds Mia an inch above the hero stool's cushion, the lid teasing open (low on the stool + both)
  V(9, 'froom', t => { SET.miaLook({ hair: 'ribbon' }); const m = MAP.Mia19Bakery; if (SET.bakeryStools19) SET.bakeryStools19[1].visible = false;
    const o = chair('hero', 0, G(m, 0, 0.35), 0, { lid: 0.12, t }); const r = SET.catchUnder('dan', 'mia', o.seat, PI, 1, t, { check: 1 });
    chk(9, 'catch', { gap: +r.gap.toFixed(3), err: +r.err.toFixed(3), clash: clashS(r.clash) }); chk(9, 'feet', feet(['dan', 'mia']));
    return { P: G(m, 3.3, 1.6).add(v3(0, 1.3, 0)), L: G(m, 0, -0.1).add(v3(0, 1.0, 0)) }; });
  // 10 Mia flipped the stool (limp, mouth up), offended, loose hair; the baker behind the counter
  V(10, 'froom', t => { SET.miaLook({ hair: 'loose' }); const m = MAP.Mia19Bakery; if (SET.bakeryStools19) SET.bakeryStools19[1].visible = false;
    chair('hero', 0, G(m, 0.7, 0.6), 0.5, { flip: 1, t }); SET.foldArms('mia', G(m, -0.3, 0.4), PI - 0.25, t, { face: 'offended' }); st('baker', MAP.Baker19, 0.2, t, 'scream');
    return { P: B(2.6, 1.7, 3.0), L: G(m, 0.1, 0.2).add(v3(0, 0.9, 0)) }; });
  // 11 the hallway (still 5): jelly legs toward the lens, three chairs sliding after him
  V(11, 'froom', t => { SET.jelly('dan', H(0.1, 0, 2.6), PI, t, { dist: t * 0.8 }); for (const [k, [x, z]] of [[-0.9, 0.4], [0.8, -0.3], [0.1, -1.6]].entries()) chair('school', k, H(x, 0, z), 0.1 * (k - 1), { t, rock: 0.05 * Math.sin(t * 3 + k) });
    chk(11, 'feet', feet(['dan'])); return { P: H(0.2, 1.85, 6.2), L: H(0.2, 1.0, -1.5) }; });
  // 12 Daniel + Dad close at gold (hair dark? glasses? the hard hat)
  V(12, 'fgold', t => { SET.dad19({ hat: true }); const p = tw(36.2, 0.016, -9.0); st('dan', p, face(p, tw(37, 1.5, -5.6)), t, 'worried'); st('dad', G(p, -1.1, -0.5), face(G(p, -1.1, -0.5), tw(37, 1.5, -5.6)), t + 1, 'tired');
    return { P: tw(37.0, 1.95, -6.0), L: G(p, -0.5, -0.2).add(v3(0, 1.7, 0)) }; });
  // 13 the teacher at her standing desk, arms folded, sighing; a chair a stud closer behind her
  V(13, 'froom', t => { const p = MAP.ClassTeacher19; SET.foldArms('tchr', p, face(p, CL(0, 0, 3)), t, { sigh: 1 }); chair('school', 1, G(p, 1.2, -1.2), face(G(p, 1.2, -1.2), p) + PI, { t });
    return { P: G(p, 1.7, 3.2).add(v3(0, 1.75, 0)), L: G(p, 0.2, 0).add(v3(0, 1.6, 0)) }; }, { front: 0 });
  // 14 the bathroom: Daniel leaning on the sink, panting; the toilet seat LIFTING by itself
  V(14, 'froom', t => { SET.leanSink('dan', MAP.BathSink19, 0, 0.92, t); return { P: BA(1.3, 2.1, 1.4), L: BA(-0.6, 1.0, -1.0) }; }, { toilet: 0.8 });
  // 15 our porch at gold (still 0): Dad up the path with 2 grocery bags + the hard hat, swaying; D + M on the path; the swing left
  V(15, 'fgold', t => { SET.dad19({ hat: true }); SET.miaLook({ hair: 'loose' }); const p = tw(36.0, 0.016, -9.8); const r = SET.carryBags('dad', p, face(p, tw(31.4, 0, -6.2)) + 0.3, t, { face: 'tired', shake: 0.3 });
    if (r && r.place) r.place(); st('dan', tw(34.4, 0.016, -8.4), face(tw(34.4, 0, -8.4), p), t, 'worried'); st('mia', tw(37.7, 0.016, -8.6), face(tw(37.7, 0, -8.6), p), t + 0.5, 'worried');
    chk(15, 'bags', !!SET.bag18); return { P: tw(33.0, 1.9, -6.4), L: tw(35.9, 1.3, -9.4) }; });
  // 16 the swing off its chains, sliding across the boards behind Dad (low on the deck)
  V(16, 'fgold', t => { SET.dad19({ hat: true }); if (SET.swing19) SET.swing19.visible = false; const p = tw(36.0, 0.585, -12.1);
    st('dad', p, face(p, tw(36, 0, -6)), t, 'tired'); chair('swing', 0, tw(34.6, 0.585, -12.6), 0.4, { y: 0.585, hang: 0, t });
    return { P: tw(39.2, 1.3, -10.0), L: tw(35.4, 1.2, -12.3) }; });
  // 17 the tug of war: Daniel pulls Dad's arm, Mia pulls Daniel, Dad's knees giving (side wide, the swing behind)
  V(17, 'fgold', t => { SET.dad19({ hat: true }); SET.miaLook({ hair: 'loose' }); if (SET.swing19) SET.swing19.visible = false; const p = tw(34.6, 0.585, -12.2);
    const r = SET.tug('dad', 'dan', 'mia', p, -PI / 2, 0.5, t, { check: 1 }); chk(17, 'tug', clashS(r.clash)); chk(17, 'feet', feet(['dad', 'dan', 'mia']));
    chair('swing', 0, tw(33.4, 0.585, -12.4), PI / 2, { y: 0.585, hang: 0, t }); return { P: tw(36.0, 1.9, -6.6), L: tw(36.2, 1.3, -12.0) }; });
  // 18 GULP: just his hat on the boards + ONE work boot; the swing shut; D + M horrified
  V(18, 'fgold', t => { SET.miaLook({ hair: 'loose' }); SET.dad19({ hat: false }); if (SET.swing19) SET.swing19.visible = false; const sp = tw(35.0, 0.585, -12.5);
    chair('swing', 0, sp, 0.1, { y: 0.585, hang: 0, t }); SET.hatProp(tw(35.4, 0.585, -11.6), 0.6, { tip: 1.3 }); SET.bootProp(tw(36.0, 0.585, -11.7), -0.5, { side: true });
    st('dan', tw(37.6, 0.585, -12.5), face(tw(37.6, 0, -12.5), sp), t, 'huge'); st('mia', tw(38.5, 0.585, -12.0), face(tw(38.5, 0, -12.0), sp), t + 0.4, 'fright');
    return { P: tw(36.4, 1.6, -8.6), L: tw(36.2, 0.9, -12.0) }; });
  // 19 Mia close with the ribbon (3/4)
  V(19, 'fday', t => { SET.miaLook({ hair: 'ribbon' }); const p = MAP.Mia19Bakery; st('mia', p, PI + 0.5, t, 'happy'); st('dan', G(p, -0.9, -0.2), PI - 0.2, t, 'normal'); return { P: G(p, 1.3, 2.2).add(v3(0, 1.55, 0)), L: G(p, -0.2, 0).add(v3(0, 1.25, 0)) }; });
  // 20 night living room: Mia on the floor holding Dad's hat; the chairs upright creeping round her
  V(20, 'fnightin', t => { SET.miaLook({ hair: 'loose' }); const p = MAP.LivMia19; SET.holdHat('mia', p, face(p, LV(2.6, 0, 5.6)), t, { floor: true });
    chair('armchair', 0, LV(-2.4, 0, 1.4), face(LV(-2.4, 0, 1.4), p) + PI, { t }); chair('stool', 1, LV(1.2, 0, 1.4), face(LV(1.2, 0, 1.4), p) + PI, { t }); chair('kitchen', 1, LV(-1.6, 0, 3.4), face(LV(-1.6, 0, 3.4), p) + PI, { t });
    return { P: p.clone().add(v3(1.3, 1.3, 2.1)), L: p.clone().add(v3(0, 0.55, 0)) }; }, { nin: 1 });
  // 21 the night square (still 2): D + M sneak in along the north walk; the Big Chair snoring
  V(21, 'fnight', t => { SET.miaLook({ hair: 'loose' }); SET.sneak('dan', tw(93.0, 0.02, 3.4), -PI / 2, t * 0.6, t); SET.sneak('mia', tw(91.8, 0.02, 4.0), -PI / 2, t * 0.6, t + 0.4);
    BIG.pose({ breathe: 1, t }); chk(21, 'feet', feet(['dan', 'mia'])); return { P: tw(87, 3.1, 10.5), L: tw(100, 2.0, -0.5) }; }, { night: 1, win: 0.2 });
  // 22 the stage (still 7): Daniel steps on the squeaky plank, Mia behind; the BUTTON EYES pop
  V(22, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const p = MAP.Squeak.clone(); SET.tiptoe('dan', p, -PI / 2 + 0.6, 0.3, t, { face: 'huge' }); SET.groundFeet('dan');
    st('mia', tw(90.6, 0.82, -15.4), -PI / 2 + 0.7, t + 0.3, 'fright'); BIG.pose({ eyes: 1, glint: 0.8, t }); return { P: tw(88.6, 2.8, -17.4), L: tw(100, 2.4, -5) }; }, { night: 1, win: 0.3 });
  // 23 the band close (faces + shakos + instruments)
  V(23, 'fsun', t => { SET.bandPlay('b3', G(TRAP, -0.6, 3), PI - 0.2, 'trumpet', t); SET.bandPlay('b4', G(TRAP, 0.6, 3.1), PI + 0.2, 'tuba', t); SET.bandPlay('b1', G(TRAP, 1.8, 2.8), PI + 0.3, 'snare', t);
    return { P: G(TRAP, 0.4, 6.4).add(v3(0, 1.9, 0)), L: G(TRAP, 0.4, 3).add(v3(0, 1.5, 0)) }; });
  // ring of chairs at d (for 24-26, 29-30)
  const RK = ['couch', 'bench', 'dentist', 'highchair', 'armchair', 'stool', 'school', 'kitchen', 'school', 'hero', 'school', 'kitchen', 'bus', 'stool'];
  const slots = C.ringSlots(RK, { rIn: 1.7, gap: 0.2, a0: 0.3 });
  const ring = (t, d, o = {}) => { for (const s of slots) { if (o.skip && o.skip(s)) continue; const r = R(s.kind, 20 + s.i); r.pose({ ...C.ringPose(t, s, { center: TRAP, keys: [{ t: -1, d }] }), t, flip: o.flip && o.flip(s) ? 1 : 0 }); } };
  // 24 backs touching inside the ring
  V(24, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const r = SET.backToBack('dan', 'mia', TRAP, 0.6, t, { check: 1 }); chk(24, 'b2b', { gap: +r.gap.toFixed(3), clash: clashS(r.clash) }); ring(t, 0.15);
    BIG.pose({ eyes: 1, t }); return { P: G(TRAP, -2.6, 3.2).add(v3(0, 1.9, 0)), L: G(TRAP, 0, 0).add(v3(0, 1.1, 0)) }; }, { night: 1, win: 1 });
  // 25 Mia's knees buckle, Daniel holds her up (still 3: facing the lens, the Big Chair behind)
  V(25, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const p = G(TRAP, -0.2, 0.6); const r = SET.buckleHold('dan', 'mia', p, face(p, tw(97.6, 0, 9.2)), 0.8, t, { check: 1 });
    chk(25, 'buckle', { err: +r.err.toFixed(3), clash: clashS(r.clash) }); chk(25, 'feet', feet(['dan', 'mia'])); ring(t, 1.2, { skip: s => s.a > 1.6 && s.a < 3.2 });
    BIG.pose({ eyes: 1, t }); return { P: G(p, -1.2, 3.6).add(v3(0, 1.7, 0)), L: G(p, 1.2, -0.6).add(v3(0, 1.4, 0)) }; }, { night: 1, win: 1 });
  // 26 the lean: low between D + M looking up into the mouth; the button eye in Daniel's glasses
  V(26, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const ry = face(TRAP, tw(106, 0, 0)); st('dan', G(TRAP, 0.3, 0.45), ry, t, 'reflect'); st('mia', G(TRAP, 0.2, -0.5), ry, t + 0.3, 'huge');
    BIG.pose({ lean: 1, lid: 1.15, eyes: 1, t }); ring(t, 0.6, { skip: s => s.a < 0.9 || s.a > 5.4 });
    return { P: G(TRAP, 2.3, 0.2).add(v3(0, 0.85, 0)), L: G(TRAP, 0, 0).add(v3(0, 1.5, 0)) }; }, { night: 1, win: 1 });
  // 27 Daniel 3/4 close under the night lamps (hair dark, glasses)
  V(27, 'fnight', t => { const p = G(TRAP, 0, 1); st('dan', p, face(p, tw(96, 0, 4)) + 0.4, t, 'brave'); return { P: G(p, -2.0, 2.0).add(v3(0, 1.85, 0)), L: p.clone().add(v3(0, 1.55, 0)) }; }, { night: 1, win: 1 });
  // 28 Mia close, loose hair, front 3/4 (sunrise)
  V(28, 'fsun', t => { SET.miaLook({ hair: 'loose' }); const p = G(TRAP, -3, 4); st('mia', p, face(p, G(TRAP, -4.4, 6)), t, 'happy'); return { P: G(p, -1.3, 1.8).add(v3(0, 1.2, 0)), L: p.clone().add(v3(0, 1.1, 0)) }; });
  // 29 "Mia... flip it." Mia grins back, cracks her knuckles (medium)
  V(29, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const p = G(TRAP, 0, -0.4); SET.knuckles('mia', p, face(p, tw(96, 0, 1.5)), t); st('dan', G(TRAP, 0.1, 0.55), face(G(TRAP, 0.1, 0.55), G(TRAP, 0, -0.4)), t, 'whisper');
    ring(t, 0.6); return { P: G(TRAP, -2.0, 0.6).add(v3(0, 1.5, 0)), L: p.clone().add(v3(0, 1.0, 0)) }; }, { night: 1, win: 1 });
  // 30 the flip montage: Mia mid-spin flipping a stool, the flipped ones limp around
  V(30, 'fnight', t => { SET.miaLook({ hair: 'loose' }); const sp = G(TRAP, -1.6, 0.6), sy = face(sp, TRAP) + PI; const seat = R('stool', 2).seatW({ p: sp, yaw: sy });
    const mp = G(TRAP, -0.85, 0.35), f = SET.flipSpin('mia', seat, face(mp, sp), 0.5, t); chair('stool', 2, sp, sy, { about: { pivot: f.pivot, axis: f.axis, angle: f.angle }, t });
    ring(t, 1.5, { skip: s => s.kind === 'stool' && s.i === 5, flip: s => s.i % 2 === 0 }); st('dan', G(TRAP, 0.7, -0.4), face(G(TRAP, 0.7, -0.4), mp), t, 'wow');
    return { P: G(TRAP, -3.2, 4.0).add(v3(0, 1.8, 0)), L: G(TRAP, -1.0, 0.3).add(v3(0, 0.9, 0)) }; }, { night: 1, win: 1 });
  // 31 the town runs in (pajamas, nightcaps) from the streets; Daniel on the stage pointing (over his shoulder)
  const PJ = ['v0', 'v1', 'v2', 'v3', 'v6', 'v9', 'v28', 'gma', 'mom', 't1', 't2'].filter(id => CH[id]);
  V(31, 'fnight', t => { SET.point19('dan', MAP.Squeak.clone(), face(MAP.Squeak, tw(106, 0, 0)), tw(106, 1.2, -3), t); SET.groundFeet('dan');
    PJ.forEach((id, k) => { SET.pajamas(id, true); const p = tw(84 + (k % 4) * 3.2, 0.02, -1 + Math.floor(k / 4) * 3.4 + (k % 2)); SET.run(id, p, face(p, tw(106, 0, 0)), t * 2 + k, t + k); SET.groundFeet(id); });
    return { P: tw(90.4, 2.3, -11.6), L: tw(97, 1.2, -2) }; }, { night: 1, win: 1 });
  // 32 heave: teams on the Big Chair's front legs
  V(32, 'fnight', t => { const o = BIG.pose({ t }); const out = []; const team = [['dan', 'FL', 0], ['mom', 'FL', 1], ['v0', 'FR', 0], ['v1', 'FR', 1]];
    for (const [id, leg, k] of team) { if (!CH[id]) continue; SET.pajamas(id, id !== 'dan'); const L = o.feet[leg], d = (k ? v3(-0.35, 0, leg === 'FL' ? -1 : 1) : v3(-1, 0, leg === 'FL' ? -0.25 : 0.25)).normalize();
      const gp = L.clone().addScaledVector(d, 0.45); const r = SET.heave(id, gp, Math.atan2(d.x, d.z), 0.8, t + k, { leg: [L.clone().setY(gy(L.x, L.z) + 0.05), L.clone().setY(L.y + 0.5)] }); out.push(id + ':' + r.err.toFixed(3)); }
    chk(32, 'feetBig', Object.entries(o.feet).map(([k, q]) => k + q.toArray().map(x => x.toFixed(2)).join(',')).join(' ')); chk(32, 'heave', out.join(' ')); chk(32, 'feet', feet(team.map(x => x[0]))); return { P: tw(99.6, 1.9, -9.0), L: tw(104.6, 0.9, -3.2) }; }, { night: 1, win: 1 });
  // 33 sunrise: the 1925 marching band staggers out of the tipped Big Chair playing; the mailman from 1987
  const BAND = [['b1', 'snare', -2.4], ['b2', 'bass', -1.2], ['b3', 'trumpet', 0], ['b4', 'tuba', 1.3], ['b5', 'trumpet', 2.5]];
  V(33, 'fsun', t => { BIG.pose({ tip: 1, t }); for (const [id, k, x] of BAND) SET.bandPlay(id, G(TRAP, -1.5 + x * 0.3, x), PI / 2 + 0.25, k, t + x, { dist: t * 0.7 + x, dazed: 1 });
    if (CH.mail) SET.mailman19('mail', G(TRAP, -2.0, 3.6), face(G(TRAP, -2, 3.6), tw(93.4, 0, 4.8)), t);
    return { P: tw(93.4, 1.9, 4.8), L: tw(97.8, 1.3, 1.6) }; });
  // 34 "like a couch keeps coins": Daniel shows the coins, dazed people sitting up in the pile
  V(34, 'fsun', t => { BIG.pose({ tip: 1, t }); const r = SET.showCoins('dan', G(TRAP, -2, 2), face(G(TRAP, -2, 2), tw(93, 0, 6)), t);
    SET.tumbleOut('b2', G(TRAP, 2, 0).add(v3(0, 2, 0)), G(TRAP, 0.5, 0.4), 1, t); SET.tumbleOut('v4', G(TRAP, 2, 0).add(v3(0, 2, 0)), G(TRAP, -0.4, -1.4), 1, t + 0.5);
    return { P: tw(94.0, 1.6, 5.6), L: G(TRAP, -1.2, 0.8).add(v3(0, 1.0, 0)) }; });
  // 35 the town sits down on the flat bottoms: Dad + Mia on a flipped couch, Daniel on a flipped armchair, Grandma lying on a flipped couch
  V(35, 'fsun', t => { SET.dad19({ ribbon: true, lint: true }); SET.miaLook({ hair: 'loose', badge: false }); BIG.pose({ tip: 1, t }); const cam = tw(92.2, 0, 6.8);
    const pc = G(TRAP, -3.2, 2.0), yc = face(pc, cam) + PI; chair('couch', 0, pc, yc, { flip: 1, t }); const tc = topOf('couch', 0);
    SET.sitFlat('dad', pc.clone().setY(tc), yc + PI, t, { lap: { on: 'mia' } });
    const ps = G(TRAP, -1.2, 3.2), ya = face(ps, cam) + PI; chair('armchair', 3, ps, ya, { flip: 1, t }); SET.sitFlat('dan', ps.clone().setY(topOf('armchair', 3)), ya + PI, t);
    const pg = G(TRAP, -4.6, 4.4), yg = 0.9; chair('couch', 1, pg, yg, { flip: 1, t }); const tg = topOf('couch', 1); SET.lieFlat('gma', pg.clone().setY(tg + 0.3), v3(Math.cos(yg), 0, -Math.sin(yg)), tg, t);
    chk(35, 'clash', clashS(SET.clash('dad', 'mia', { tol: 0.01 }))); chk(35, 'tops', [tc, tg].map(x => x.toFixed(2)).join(' ')); return { P: tw(92.2, 1.9, 6.8), L: G(TRAP, -2.6, 2.8).add(v3(0, 1.0, 0)) }; });
  // 36 the bakery: Mia (CHAIR FLIPPER badge) standing on an upside-down stool reaching a shelf; it twitches
  V(36, 'froom', t => { SET.miaLook({ hair: 'loose', badge: true }); if (SET.bakeryStools19) SET.bakeryStools19[1].visible = false; const sp = B(-1.4, 0, -3.0);
    chair('hero', 0, sp, 0, { flip: 1, t }); const top = topOf('hero', 0); const p = sp.clone().setY(top);
    SET.reachUp('mia', p, 0, B(-1.3, 2.75, -3.6), t, { gy: () => top, twitch: t - 0.05 }); st('dan', B(-3.0, 0, -1.3), face(B(-3.0, 0, -1.3), sp), t, 'wow');
    return { P: B(2.0, 1.7, -2.7), L: B(-1.4, 1.5, -3.0) }; });
  // 37 sunrise: Daniel walks toward the lens through the upside-down chairs (medium, face ~30 %)
  V(37, 'fsun', t => { const p = G(TRAP, -3.5, 1); SET.run('dan', p, face(p, tw(88, 0, 3)), t, t, { walk: 1, face: 'whisper' }); SET.groundFeet('dan');
    ring(t, 4.6, { flip: () => true }); return { P: G(p, -2.6, 0.9).add(v3(0, 1.75, 0)), L: p.clone().add(v3(0, 1.45, 0)) }; });
}
