// s21 "Never Stop Pushing" - ACT 3 (lines 25-36 = docs/shotlist.md S56-S85): bare hands on the stone, the last pole snaps in the
// Mayor's hands, both kings begin to fall (METER); Daniel looks up, then at the red book on the windowsill: two halves leaning =
// standing (the 0.5 s flashback of the L14 mess); he runs under the crowns: "STOP PUSHING!"; Dad pulls Mom + Mia back, everyone
// lets go; the slow fall, the crowns meet: BONK (METER); the stone A-frame over the town, match cut to the book; one pebble on the
// Mayor, the dust settles (METER, clear sky), the first sunshine; the town leans on each other, Mr. Gary climbs out into the sun;
// Mom leaves the book open herself; Daniel + Mia back to back; night, the kings' hands drift together and lace on "Tag".
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [25, 36], shots: { i: fn }, sub: { i: [sub-shots] } }).
// Ported from web/test/sl21.js (the runnable shot list), self-contained (docs/ACT_NOTES.md SHARED INIT): street21 / kings21 /
// world21 are built idempotently (the same guards as act2).
// EVERY time is a word time W(line, 'word', n) (n = 0-based occurrence) or a line start / end from build/timing.json, never
// seconds. Lenses are re-solved every frame and written into the sub-shot's P / L before cam(), so the engine's beats (crash-ins)
// and drift ride on top. THE METER sub-shots use SET.meter21()'s fixed P / L / fov verbatim (identical framing every time).
import { street21 } from './m21/street21.js';
import { kings21 } from './m21/kings21.js';
import { world21 } from './m21/world21.js';
function build(E) {
  const { THREE, v3, PI, look, cam, SET, CH, B, world } = E;
  const S = E.S;
  const clamp = E.clamp || ((x, a = 0, b = 1) => Math.min(b, Math.max(a, x)));
  E.CAM.cutOffset = 0.03;
  // ------------------------------------------------------------------------------------------------ the #21 world (guarded, as act2)
  if (!SET.kings) { world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
    for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
    street21(E, {}); }
  if (!SET.K21) kings21(E);
  if (!SET.MAP.MailSlot21) world21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const MAP = SET.MAP, mn = SET.mn, K21 = SET.K21, KEY = K21.keys;
  if (SET.fx21) { SET.fx21.notches = [KEY.demo, KEY.n1, KEY.n2, KEY.n3]; SET.fx21.bonkT = KEY.bonk; }
  // ------------------------------------------------------------------------------------------------ helpers (sl21.js)
  const TM = E.TIMING.timing, norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act3: no word ${w} in line ${i}`); };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const lerp = (a, b, k) => a + (b - a) * k;
  const gy = (x, z) => SET.gy(x, z);
  const G = (x, z) => { const p = mn(x, 0, z); p.y = gy(p.x, p.z); return p; };            // a street point on the ground
  const M = (x, y, z) => mn(x, y, z);
  const ryTo = (p, X) => Math.atan2(-(X.x - p.x), -(X.z - p.z));                       // R6 ry so that p faces X (PI faces +z)
  const head = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const st = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; const q = p.clone(); q.y = gy(q.x, q.z); S(id, q, ry, { t, face, calm: true, ...pose }); SET.groundFeet(id); return CH[id]; };
  const stIn = (id, p, ry, t, face = 'normal', pose = {}) => { if (!CH[id]) return null; S(id, p.clone(), ry, { t, face, calm: true, ...pose }); SET.groundFeet(id); return CH[id]; };   // rooms
  const mv = (P0, L0, P1, L1, ta, tb) => (t) => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return { P: P0.clone().lerp(P1, k), L: L0.clone().lerp(L1, k) }; };
  const mvS = (p0, l0, p1, l1, ta, tb) => mv(M(...p0), M(...l0), M(...p1), M(...l1), ta, tb);   // street-local arrays
  const around = (X, az, el, d, dy = 0) => { const a = az * PI / 180, e = el * PI / 180; return { P: X.clone().add(v3(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(d)), L: X.clone().add(v3(0, dy, 0)) }; };
  const arc = (X, az0, az1, el, d0, d1, dy, ta, tb) => t => { const k = eio((t - ta) / Math.max(0.05, tb - ta)); return around(X, lerp(az0, az1, k), el, lerp(d0, d1, k), dy); };
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.12, yaw: 0.3, pitch: 0.06, push: 0.15, mode: 'wander' },
    DS = { v: 0.14, yaw: 0.45, pitch: 0.03, push: 0.18, mode: 'wander' }, DD = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' },
    DT = { v: 0.03, yaw: 0.25, pitch: 0.08, push: 0.15, mode: 'wander' };
  const LN = {}, LOG = {};
  const sp = (tag, at, lens, o = {}) => ({ tag, at, lens, drift: D0, ease: 'out', ...o });
  const meter = (at, o = {}) => ({ ...SET.meter21({ at }), lens: () => ({ P: MAP.MeterP.clone(), L: MAP.MeterL.clone() }), meter: true, wide: 150, ...o });
  const chk = (k, ...a) => { if (LOG[k]) return; LOG[k] = 1; console.warn('ACT3', k, ...a); };
  const turnHead = (id, y) => { if (CH[id]) CH[id].P.Head.quaternion.premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, y, 0))); };   // hunt3: additive head yaw (keeps the pose's tilt)
  const crash = (at, k = 0.62, o = {}) => B.crashIn(at, k, { lead: -0.02, dur: 0.2, ...o });
  // ------------------------------------------------------------------------------------------------ the world state per story time
  const sched = K21.sched;
  const pole = key => { const l = SET.lots21[key]; return l && l.pole ? SET.pole21(l.pole) : null; };
  const VX = Array.from({ length: 36 }, (_, k) => 'v' + k).filter(i => CH[i]);
  // what the world shows at story time t (sl21.js world21At, verbatim)
  const world21At = (t, lk) => {
    SET.leaners21(t);
    const haze = (lk === 'fdusk' || lk === 'fstorm' || lk === 'fnight') ? 1 - sm(W(32, 'settled'), W(32, 'settled') + 1.2, t) : 0;
    if (SET.sky21) SET.sky21({ zen: lk === 'fnight' ? 0x141c34 : lk === 'fsun' ? 0x4f86d8 : lk === 'fstorm' ? 0x4a4f5e : 0x3c3f86, haze: lk === 'fnight' && t > W(32, 'settled') ? 0 : haze });
    if (SET.bakery21) SET.bakery21(t >= KEY.elbowHit ? 'flat' : 'whole');
    if (SET.chimney21 && t >= KEY.jewelHit) SET.chimney21(t - KEY.jewelHit);
    if (SET.flagpole21) { const k = sm(W(18, 'we'), W(18, 'now') - 0.1, t); if (t >= W(18, 'we')) SET.flagpole21(k, { lift: 1 - k }); }
    if (SET.kitchen21) SET.kitchen21({ book: t >= W(21, 'now') && t < W(34, 'and') ? 'sill' : 'table', mia: t >= W(7, 'mia') });
    if (t >= KEY.fall0 && t < KEY.bonk + 1.0 && SET.fall21) SET.fall21(1);
    if (t >= KEY.bonk && t < KEY.bonk + 6 && SET.bonk21) SET.bonk21(t - KEY.bonk);
  };
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  const DUSK = { look: 'fdusk' }, NIGHT = { look: 'fnight' }, ROOM = { look: 'froom', room: true }, SUN = { look: 'fsun' };
  // ------------------------------------------------------------------------------------------------ rooms
  const KI = MAP.Kitchen21, KR = (x, y, z) => KI.clone().add(v3(x, y, z));
  const BOOK = () => MAP.Book21.clone(), SILL = () => MAP.Sill21.clone();
  const kitchenLens = (dx = 0) => ({ P: KR(0.8 + dx, 2.0, 5.0), L: KR(0.5 + dx, 1.3, -4.0) });
  const bookLens = (az, el, d, dy = 0.02, at = BOOK) => around(at().add(v3(0, 0.08, 0)), az, el, d, dy);
  const KFAR = (dx = 0) => { const e = MAP.TableEdge21 || KR(0.6, 0, 2.2), cz = (MAP.Book21 || e).z - 0.05; return v3(e.x + dx, e.y, 2 * cz - e.z); };
  const profile = (c, n, side, back, h = 0) => { const sd = v3(0, 1, 0).cross(n).normalize(); return { P: c.clone().addScaledVector(sd, side).addScaledVector(n, back).add(v3(0, h, 0)), L: c.clone() }; };
  // king a's robe front at height y (a raycast on the marble): { p, n } with n pointing out of the stone toward the street
  const robePlane = (id, y) => { const A0 = SET.kingPt21(id, 0, y, -0.6), B0 = SET.kingPt21(id, 0, y, 0.4); const n = A0.clone().sub(B0).setY(0).normalize();
    const rc = new THREE.Raycaster(A0.clone().addScaledVector(n, 12), n.clone().negate()); const hit = rc.intersectObject(SET.kings[id].m, true)[0]; return { p: hit ? hit.point.clone() : A0, n }; };

  // ================================================================================================ ACT 3 (lines 25-36)
  // L25 "We pushed with bare hands.": townsfolk with their palms on king a's robe hem, sliding; "The last pole snapped.": the town
  // hall pole splits in the Mayor's hands, he stares at the stub (crash-in); "Both kings began to fall.": THE METER, closing.
  LN[25] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'hands') { const pl = robePlane('a', 1.6); const P0 = pl.p.clone().addScaledVector(pl.n, 1.2); P0.y = gy(P0.x, P0.z);
      ['dan', 'v5', 'v6', 'dad'].forEach((id, j) => SET.palmPush21(id, pl, P0.clone().add(v3(0, 0, (j - 1.5) * 1.5)), t + j, { shake: 0.7, slide: 0.15 * sm(TM[25].start, W(25, 'the'), t), face: 'strain' })); }
    if (tag === 'mayor') { const pl = pole('TOWNHALL'); if (t < sched.TOWNHALL) SET.push21('mayor', pl, SET.poleS21(pl, 1.3), 1, t, { face: 'strain', shake: 1 });
      else { const p = G(27.5 + 1.2, -7.8); st('mayor', p, ryTo(p, G(40, -14)), t, 'fright', { hold: 1 }); } }   // hunt3: faces the lens (his arm hid his face)
    return {}; }, subs: [
    sp('hands', 0, (A, t) => { const h = head('dan').lerp(head('dad'), 0.5); const pl = robePlane('a', 1.6); const sd = v3(0, 1, 0).cross(pl.n).normalize(); const k = eio((t - TM[25].start) / (W(25, 'the') - TM[25].start));
      return { P: h.clone().addScaledVector(sd, lerp(4.4, 3.9, k)).addScaledVector(pl.n, lerp(3.6, 3.2, k)).add(v3(0, -0.3, 0)), L: h.clone().addScaledVector(pl.n, -0.8).add(v3(0, 1.4, 0)) }; }, { drift: DD, wide: 30 }),   // hunt3: lower, looking up the robe (was a flat stone wall over 4 backs)
    sp('mayor', 'the', (A, t) => { const h = head('mayor'); return arc(h, 140, 150, 5, 4.0, 3.5, -0.35, W(25, 'the'), W(25, 'both'))(t); }, { drift: DD, wide: 30, beats: [crash([25, 'snapped'], 0.72)] }),
    meter('both'),
  ] };
  // L26 "I looked up at the kings...": Daniel in the middle of the street looking UP (the falling kings over him); "then at my
  // book.": the red book on the kitchen windowsill, two halves; "Leaning.": low wide, the two kings leaning over the town;
  // "Standing.": the FLASHBACK insert: the book alone standing in the line-14 kitchen mess.
  LN[26] = { lookOf: tag => (tag === 'sill' || tag === 'flash' ? ROOM : DUSK), stage: (t, tag) => {
    if (tag === 'up') { const p = G(-3, 0.0); SET.awe21('dan', p, -PI / 2 + 0.35, t, { up: 0.22 });   /* hunt3: 0.5 tipped the face out of view (hair only); off the house_0_1 pole half (the lens sat in it) */ ['v6', 'v7', 'v8'].forEach((id, j) => { const q = G(-6 + 2.4 * j, -1.9 - 0.3 * j);   /* hunt3: v8 stood in the FAMILY pole half (z -4) */ SET.awe21(id, q, ryTo(q, G(-2, 30)), t + j); }); }
    if (tag === 'flash') { if (SET.kitchen21) SET.kitchen21({ book: 'table', mia: false }); if (SET.topple21) SET.topple21(4.0); }
    return {}; }, subs: [
    sp('up', 0, (A, t) => { const h = head('dan'); return arc(h, 100, 90, -10, 4.2, 3.7, 0.45, TM[26].start, W(26, 'then'))(t); }, { drift: DD, wide: 30 }),
    sp('sill', 'then', (A, t) => { const a = bookLens(0, 8, 1.2, 0.02, SILL), b = bookLens(0, 6, 0.8, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, W(26, 'then'), W(26, 'leaning'))(t); }, { drift: DT, fov: 45, wide: 8 }),
    sp('lean', 'leaning', (A, t) => mvS([0, 22, 86], [0, 40, 0], [0, 22.5, 82], [0, 41, 0], W(26, 'leaning'), W(26, 'standing'))   /* hunt3: above the south tree belt */(t), { drift: DF, wide: 150 }),
    sp('flash', 'standing', (A, t) => { const a = bookLens(15, 8, 0.85), b = bookLens(12, 8, 0.75); return mv(a.P, a.L, b.P, b.L, W(26, 'standing'), TM[27].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L27 "A book stands up...": the book close on the sill, two halves leaning together; "because both sides lean on each other.":
  // Daniel's face, eyes wide ('realise').
  LN[27] = { lookOf: tag => (tag === 'book' ? ROOM : DUSK), stage: (t, tag) => { if (tag === 'eyes') { const p = G(-3, 0.0); st('dan', p, PI + 0.3, t, 'realise'); } return {}; }, subs: [
    sp('book', 0, (A, t) => { const a = bookLens(-12, 6, 0.95, 0.02, SILL), b = bookLens(-6, 5, 0.8, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, TM[27].start, W(27, 'because'))(t); }, { drift: DT, fov: 40, wide: 8 }),
    sp('eyes', 'because', (A, t) => { const h = head('dan'); return arc(h, -15, -5, 2, 1.9, 1.6, -0.1, W(27, 'because'), TM[28].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L28 "I ran under the crowns.": Daniel sprints along the street to the middle, arms up (tracking low); "STOP PUSHING!": under the
  // gap, head back, arms spread, crash-in, the crowns falling above; "onto EACH OTHER!": the crowd stares at him like he's crazy.
  const RUN0 = -16, STOPX = -1.2, STOPZ = 0.0;   // hunt3: off the lying house_0_1 pole half (its end at x 0, z 1.4: his feet were in it)
  LN[28] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'run') { const u = sm(TM[28].start, W(28, 'stop') - 0.1, t), x = lerp(RUN0, STOPX, u); SET.runWave21('dan', G(x, STOPZ), -PI / 2, (t - TM[28].start) * 6, t, {}); }
    else { const p = G(STOPX, STOPZ); SET.shoutUp21('dan', p, ryTo(p, G(4.6, 4.2)), t, {}); const j = 0.06 * Math.sin(t * 11); SET.aim('dan', 'ArmL', 2.7 + j, 0, -0.42); SET.aim('dan', 'ArmR', 2.7 - j, 0, 0.42); }   // hunt3: arms up in a V (2.1 / 0.6 read as a T-pose)
    const crowd = [['v6', -3.5, 4.5], ['v7', 2.6, 6.8]   /* hunt3: v7 (3.2, 4.2) filled the lens on the 'stop' crash-in */, ['v8', -6, 5.5], ['v10', 5.8, 5.2], ['mayor', 1.2, 6.0], ['gary', -1.6, 6.4]];
    crowd.forEach(([id, x, z], j) => { const p = G(x, z); st(id, p, ryTo(p, G(STOPX, STOPZ)), t + j, j % 2 ? 'fright' : 'awe'); }); return {}; }, subs: [
    sp('run', 0, (A, t) => { const h = head('dan'); return { P: h.clone().add(v3(4.2, -0.3, 2.6)), L: h.clone().add(v3(-0.6, -0.1, 0)) }; }, { drift: DD, wide: 30 }),
    sp('stop', 'stop', (A, t) => mvS([4.4, 1.5, 4.2], [-1.4, 3.3, -0.3], [3.9, 1.5, 3.7], [-1.4, 3.45, -0.3], W(28, 'stop'), W(28, 'onto'))(t), { drift: DD, wide: 60, beats: [crash([28, 'stop'], 0.66)] }),
    sp('crowd', 'onto', (A, t) => mvS([-2.8, 2.1, -3.0], [0.6, 1.7, 5], [-2.4, 2.0, -2.4], [0.6, 1.7, 5], W(28, 'onto'), TM[29].start)(t), { drift: DD, wide: 30 }),
  ] };
  // L29 "Crazy? Maybe.": Dad looks at Daniel (a beat); "Dad looked at me... and pulled Mom and Mia back": he pulls them onto the walk;
  // "Everyone let go.": the town steps back off the stone, arms over their heads.
  LN[29] = { ...DUSK, stage: (t, tag) => {
    if (tag === 'dad') { const p = G(-4, 4.5); st('dad', p, ryTo(p, G(STOPX, STOPZ)), t, 'brave'); st('dan', G(STOPX, STOPZ), PI + 0.6, t, 'shout'); }
    if (tag === 'pull') { SET.pullBack21('dad', 'mom', 'mia', G(-4, 3.0), PI, sm(W(29, 'pulled'), W(29, 'back') + 0.3, t), t, {}); }
    if (tag === 'letgo') { const pl = robePlane('a', 1.6); for (let j = 0; j < 6; j++) { const id = VX[j]; const P0 = pl.p.clone().addScaledVector(pl.n, 1.2 + 2.2 * sm(W(29, 'let'), W(29, 'go') + 0.3, t + 0.05 * j)); P0.y = gy(P0.x, P0.z); P0.add(v3(0, 0, (j - 2.5) * 1.6));
      const away = sm(W(29, 'let'), W(29, 'go') + 0.3, t + 0.05 * j) > 0.35; st(id, P0, ryTo(P0, away ? P0.clone().add(pl.n) : P0.clone().sub(pl.n)), t + j, 'fright', { cower: sm(W(29, 'go'), W(29, 'go') + 0.4, t) });
      if (away) { const u = sm(W(29, 'go') - 0.1, W(29, 'go') + 0.35, t + 0.05 * j); SET.aim(id, 'ArmL', lerp(1.2, 2.7, u), 0, -0.5 * u); SET.aim(id, 'ArmR', lerp(1.2, 2.7, u), 0, 0.5 * u); } } }
    return {}; }, subs: [
    sp('dad', 0, (A, t) => { const h = head('dad'); return arc(h, 120, 135, 4, 3.0, 2.6, -0.3, TM[29].start, W(29, 'dad'))(t); }, { drift: DD, wide: 20 }),
    sp('pull', 'dad', (A, t) => { const h = head('dad').add(head('mom')).add(head('mia')).multiplyScalar(1 / 3); return arc(h, 75, 62, 8, 4.8, 4.2, -0.3, W(29, 'dad'), W(29, 'everyone'))(t); }   /* hunt3: Mom + Dad faces (az 20 showed Mom's side, Dad hidden) */, { drift: DD, wide: 20 }),
    sp('letgo', 'everyone', (A, t) => { const pl = robePlane('a', 1.6); const c = pl.p.clone().addScaledVector(pl.n, 2.6); c.y = gy(c.x, c.z); const sd = v3(0, 1, 0).cross(pl.n).normalize();   // hunt3: eye level, in front: the faces as they turn
      const k = eio((t - W(29, 'everyone')) / 1.2); return { P: c.clone().addScaledVector(pl.n, lerp(6.0, 5.3, k)).addScaledVector(sd, 1.6).add(v3(0, 1.1, 0)), L: c.clone().add(v3(0, 1.9, 0)) }; }, { drift: DS, wide: 40 }),
  ] };
  // L30 "The kings fell...": the last stretch of the fall, slow (the meet wide from the south); "and their crowns met": THE METER:
  // the crowns close and touch ON "BONK" (the giant shake + the dust ring), then dead still (the 0.8 s silence).
  LN[30] = { ...DUSK, stage: () => ({}), subs: [
    sp('fall', 0, (A, t) => mvS([0, 24, 100], [0, 40, 0], [0, 25, 94], [0, 41, 0], TM[30].start, W(30, 'and'))   /* hunt3: above the tree belt */(t), { drift: DF, wide: 150 }),
    meter('and'),
  ] };
  // L31 "Forehead to forehead.": the stone A-frame over the whole town (meet wide); "A stone roof over the whole town.": under it,
  // looking up at the touching crowns; "Exactly like my book.": MATCH CUT to the red book face-down on the WINDOWSILL.
  LN[31] = { lookOf: tag => (tag === 'book' ? ROOM : DUSK), stage: (t, tag) => { if (tag !== 'book' && SET.bonk21) SET.bonk21(t - KEY.bonk + 2.5); return {}; }, subs: [   // hunt3: the ring 2.5 s on (it hid the crowns / filled the under shot)
    sp('aframe', 0, (A, t) => mvS([0, 26, 96], [0, 38, 0], [0, 25, 90], [0, 38, 0], TM[31].start, W(31, 'a'))(t), { drift: DF, wide: 150 }),
    sp('under', 'a', (A, t) => mvS([2, 1.8, 7], [0, 33, -13], [1, 1.8, 6.5], [0, 35, -13], W(31, 'a'), W(31, 'exactly'))   /* hunt3: from the street middle straight up at the touching crowns */(t), { drift: DF, wide: 100 }),
    sp('book', 'exactly', (A, t) => { const a = bookLens(0, 5, 0.85, 0.02, SILL), b = bookLens(0, 5, 0.72, 0.02, SILL); return mv(a.P, a.L, b.P, b.L, W(31, 'exactly'), TM[32].start)(t); }, { drift: DT, fov: 45, wide: 8 }),
  ] };
  // L32 "One pebble dropped on the Mayor.": the pebble bonks his top hat; "The dust settled.": THE METER, the haze thinning to clear
  // sky (the same frame); "Then... our first sunshine. Ever.": golden beams under the A-frame, townsfolk shading their eyes.
  LN[32] = { lookOf: tag => (tag === 'sun' ? SUN : DUSK), stage: (t, tag) => {
    if (tag === 'pebble') { const p = G(3, 3.0);   /* hunt3: z 2 put his back into the house_0_1 pole half (z 1.4) */ st('mayor', p, ryTo(p, G(6, 8)), t, 'normal'); const tb = W(32, 'mayor') - 0.05; if (SET.hatBonk21) SET.hatBonk21('mayor', tb, t); if (SET.pebble21) SET.pebble21(head('mayor').add(v3(0, 0.45, 0)), t - tb + 1.1); st('v6', G(0.5, 4.2), ryTo(G(0.5, 4.2), p), t, 'awe'); }
    if (tag === 'sun') { if (SET.sun21) SET.sun21(sm(W(32, 'then') - 0.2, W(32, 'sunshine'), t)); const L = [['dan', -2, 2], ['mia', -0.8, 2.2], ['mom', -3.4, 1.4], ['v6', -4.8, 2.4], ['v7', 1.4, -0.4]];   // hunt3: v6 stood IN the house_0_1 pole half (z 1.4, x 0..42), v7 touched it
      L.forEach(([id, x, z], j) => SET.squint21(id, G(x, z), PI - 0.15 + 0.1 * j, t + j, {})); }
    return {}; }, subs: [
    sp('pebble', 0, (A, t) => { const h = head('mayor'); return arc(h, 30, 42, 6, 3.4, 3.0, 0.1, TM[32].start, W(32, 'the', 1))(t); }, { drift: DD, wide: 20 }),
    meter('the#1'),
    sp('sun', 'then', (A, t) => mvS([-1.3, 1.4, 6.6], [-1.3, 20, -6], [-1.3, 1.5, 5.6], [-1.3, 3.0, -6], W(32, 'then'), W(32, 'sunshine') + 0.2)   /* hunt3: tilt down from the sunlit A-frame to the faces (low: the hands no longer hide the eyes) */(t), { drift: DT, wide: 60 }),
  ] };
  // L33 "For a hundred years we pushed them apart.": sunlit street, townsfolk leaning on each other, smiling; "The only thing holding
  // them up... was each other.": Mr. Gary climbs out of his mailbox into the sun, waving.
  LN[33] = { ...SUN, stage: (t, tag) => { if (SET.sun21) SET.sun21(1);
    // hunt3: on king a's plaza by the robe hem (dad + mom stood IN the GRANDMA pole half lying at z 4), back to back along z, heads to the lens
    if (tag === 'lean') { [['v6', 'v7', -5.0], ['dad', 'mom', -2.9], ['v9', 'v10', -0.8]].forEach(([a, b, z], j) => { const x = -57.5;
      const pa = G(x, z - 0.29), pb = G(x, z + 0.29); st(a, pa, ryTo(pa, G(x, z - 5)), t + j, 'happy'); st(b, pb, ryTo(pb, G(x, z + 5)), t + j + 0.5, 'happy'); turnHead(a, -0.8); turnHead(b, 0.8); }); }
    if (tag === 'gary' && SET.garyMailbox21) { if (SET.mailFlap21) SET.mailFlap21(1); SET.garyMailbox21(null, 1, t, { wave: 1 }); }
    return {}; }, subs: [
    sp('lean', 0, (A, t) => mvS([-53.0, 1.95, -2.4], [-57.5, 1.5, -2.9], [-53.5, 2.0, -2.7], [-57.5, 1.55, -2.9], TM[33].start, W(33, 'the'))(t), { drift: DS, wide: 40 }),
    sp('gary', 'the', (A, t) => { const S0 = MAP.MailSlot21 || MAP.Mailbox; return mv(S0.clone().add(v3(1.4, 0.45, -3.0)), S0.clone().add(v3(0, -0.1, 0)), S0.clone().add(v3(1.1, 0.4, -2.5)), S0.clone().add(v3(0, -0.1, 0)), W(33, 'the'), TM[34].start)(t); }, { drift: DD, wide: 20 }),
  ] };
  // L34 STING: the kitchen in sunlight: Mom sets Daniel's red book face-down on the table herself; "She leaves my book open
  // herself.": closer, Mom's smile, Daniel grinning beside her.
  LN[34] = { ...ROOM, stage: (t, tag) => { const pm = KFAR(-0.55); stIn('mom', pm, ryTo(pm, BOOK()), t, 'happy', { reach: 1 - sm(W(34, 'she'), W(34, 'open'), t) });
    const p = KFAR(0.6); stIn('dan', p, PI - 0.35, t, 'grin'); return {}; }, subs: [
    sp('mom', 0, (A, t) => mv(KR(0.5, 1.65, 3.0), KR(0.5, 1.3, -4.0), KR(0.8, 1.55, 2.5), KR(0.8, 1.25, -4.0), TM[34].start, W(34, 'she'))(t)   /* hunt3: closer (faces were ~4 % of the frame) */, { drift: DT, wide: 12 }),
    sp('smile', 'she', (A, t) => { const m = head('mom').lerp(BOOK(), 0.4); return arc(m, 8, -4, 10, 2.4, 2.1, 0, W(34, 'she'), TM[35].start)(t); }, { drift: DT, wide: 12 }),
  ] };
  // L35 "Now, in this town, we never stop leaning.": Daniel + Mia back to back in the sunny street; "And some nights, I swear... the
  // kings hold hands.": pull wide + up: NIGHT, the stone A-frame over the lit town, the hands drifting together.
  LN[35] = { lookOf: tag => (tag === 'night' ? NIGHT : SUN), stage: (t, tag) => {
    if (tag === 'b2b') { if (SET.sun21) SET.sun21(1); const a = G(-20.42, -6.2), b = G(-19.66, -6.2); st('dan', a, ryTo(a, G(-30, -6.2)), t, 'happy'); st('mia', b, ryTo(b, G(-10, -6.2)), t, 'grin'); turnHead('dan', 0.85); turnHead('mia', -1.0); }   // hunt3: truly back to back (they stood in a V, both facing the lens), heads to the lens
    if (tag === 'night' && SET.night21) SET.night21(1);
    return {}; }, subs: [
    sp('b2b', 0, (A, t) => mvS([-19.8, 1.95, -3.4], [-20.0, 1.5, -6.2], [-20.2, 2.0, -3.6], [-20.0, 1.55, -6.2], TM[35].start, W(35, 'and'))   /* hunt3: over the FAMILY pole half (z -4: it filled the frame bottom) */(t), { drift: DD, wide: 20 }),
    sp('night', 'and', (A, t) => mvS([0, 22, 80], [0, 36, 0], [0, 22, 72], [0, 37, 0], W(35, 'and'), TM[36].start)   /* hunt3: above the tree belt */(t), { drift: DF, wide: 150 }),
  ] };
  // L36 "So who holds YOU up? Tag them.": a slow push toward the hands over the lit town; the fingers lace ON "Tag"; hold.
  LN[36] = { ...NIGHT, stage: () => { if (SET.night21) SET.night21(1); return {}; }, subs: [
    sp('hands', 0, (A, t) => mvS([0, 14, 52], [0, 33, 0], [0, 17, 42], [0, 34, 0], TM[36].start, TM[36].end + 1.5)(t), { drift: DT, wide: 120 }),
  ] };

  // ------------------------------------------------------------------------------------------------ install (as sl21.js)
  const LINES = [25, 36], shots = {}, sub = {};
  for (let i = LINES[0]; i <= LINES[1]; i++) sub[i] = LN[i].subs.map(s => { const o = { ...s }; delete o.lens; delete o.wide; delete o.meter; if (!s.meter) { o.P = [0, 0, 0]; o.L = [0, 0, -1]; } return o; });
  for (let i = LINES[0]; i <= LINES[1]; i++) {
    const ln = LN[i];
    shots[i] = (u, tt) => {
      const tag = E.CUR.tag || ln.subs[0].tag; let spec = ln.subs.find(q => q.tag === tag), SB = spec && sub[i].find(q => q.tag === spec.tag);
      if (!spec) { spec = ln.subs[0]; SB = sub[i][0]; }
      const t = E.CUR.T ?? tt ?? E.T;
      const lk = ln.lookOf ? ln.lookOf(spec.tag) : ln;
      world21At(t, lk.look);
      const A = ln.stage(t, spec.tag) || {};
      const { P, L } = spec.lens(A, t);
      if (!lk.room && !spec.meter) { const g1 = gy(P.x, P.z) ?? -1e9; if (P.y < g1 + 0.35) P.y = g1 + 0.35; }
      look(lk.look, L);
      shadowWide(spec.wide || 30);
      SB.P = P.toArray(); SB.L = L.toArray();
      cam();
      if (window.READY) chk(i + spec.tag, 't', t.toFixed(2), 'th', SET.kingAngle21(t).toFixed(1), 'P', P.toArray().map(x => x.toFixed(1)).join(','), 'L', L.toArray().map(x => x.toFixed(1)).join(','),
        'feet', ['dan', 'mia', 'mom', 'dad', 'mayor', 'gma', 'gary'].filter(id => CH[id] && CH[id].g.visible).map(id => id + ' ' + (SET.footY(id) - gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(2)).join(' '));
    };
  }
  return { lines: LINES, shots, sub };
}
export default function act3(E) { return build(E); }
