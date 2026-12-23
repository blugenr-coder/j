// s13 "Don't Blink": THE CAST - who is who, sizes, the face system (stare / blink / tears / awake), wax, the guard kit, the
// held props (hand lanterns, sacks of gold, wooden shovels, a duvet) and the pose helpers docs/STAGING.md needs.
// sets.js: RBX_ASSETS includes CAST_RBX; cast(E) calls cast13(E); reset(E, t, i) calls castReset(E) FIRST (props back in the
// pools, pool lights off, wax on). Built on cast12.js castSetup (round faces, f_c_* redirects, SET.reach2 / clash / hug /
// lieAlong ...) which cast13 calls, then extends. Everything is a pure function of t (no state carried frame to frame): the
// prop pools are handed out in call order inside one frame and taken back by castReset() before the next.
//
// WHO (ids)                                         avatar                                   height (body: feet to head top, no hair)
//   dan     Daniel (narrator, ~11)                  av2_daniel, glasses on EVERY face        1.00 x (reference, ~2.1 with hair)
//   mia     Mia (big sister, ~15)                   av_crowd_22 + Daniel's skin tone         1.14 x Daniel
//   mom/dad brief                                   av2_mom / av2_dad                        natural (~1.2 x)
//   g0..g7  guards: navy uniform, steel kettle helmet, red earmuffs, belt; lantern / sack props via SET.lantern13 / sack13
//                                                   adult crowd bodies (GUARD_AV)            1.26-1.33 x
//   s0..s47 grown-ups (sleepwalkers / diggers)      ADULT_AV (adult crowd + lake adults)     1.08-1.30 x
//   k0..k49 kids (all wear wax)                     KID_AV (kid crowd + lake kids)           0.80-0.95 x
//   (av_crowd_03 / 43: the astronaut suit; av_crowd_25: a kid body with a long beard; av_crowd_36: kid glasses = Daniel's
//    mark: all excluded)
//
// FACES (short names, every character; Daniel resolves to his glasses dg_ version automatically):
//   wide         THE SLEEPER STARE (pin pupils, no brows, slack mouth)  half / half_smile   the in-between blink frame
//   blink        eyes closed (the blink frame)    blink_smile   closed + a tiny knowing smile (Mia's blinks)
//   water        Daniel's watering eye (red rim, half lid, tear)        wide_tear     the stare with a tear, no squeeze
//   stare        the staring contest              stare_smile   the friendly last contest    stare_wet   eyes starting to shine
//   awake        awake again (kids after the signal, grown-ups waking)  cry_closed    Mia crying, eyes squeezed, tears
//   sus / greedy / yell   the guards (checking a face / with the gold / yelling after the kids)
//   + cast12's: tears, cry_smile, gasp, worried_open, brave, call, terror, scream, tired + the engine's normal, happy, worried,
//   shock, sad, closed ... The engine's auto blink only fires on 'normal': sleepers wear 'wide', so NOBODY blinks unless authored.
//   BLINKS (all authored, all on story time):
//     SET.blinkTL(at, base, o)      -> face-timeline entries for E.faceTL / an act's faces: { mia: [...SET.blinkTL([22, 'blinked'],
//                                     'wide', { smile: true })] }: half 0.04 -> blink (o.dur 0.14) -> half 0.05 -> base (or o.after)
//                                     at: a number (abs s) | [line, 'word', off] | 'word@line'. Total eye-motion 0.23 s, closed 0.14.
//     SET.blinks(at[], base, o)     several (the double blink: SET.blinks([[31, 'twice', -0.2], [31, 'twice', 0.1]], 'wide', ...))
//     SET.blinkFace(base, T[], o)   the face at the current story time E.T for blinks at absolute times T[] (crowd chains inside a
//                                     shot: kid j = SET.blinkFace('wide', [T0 + j * 0.3], { after: 'awake' }))
//   WAX: two small yellow-white blobs on the head's side faces at the eye line, parented to the head joint (they move with it),
//     on dan, mia and every kid; SET.wax(id, false) hides them for this frame (castReset puts them back on).
//
// PROPS (pools; every call places one for THIS frame; castReset hides them all again):
//   SET.lantern13(id, arm, o)     a hand lantern (lake bt_lantern, glowing) hanging from the hand (bail at the grip), upright;
//                                 o.light (intensity, default 8; 0 = no light): a practical in the sets part's light pool
//                                 (SET.light13, the 12 nearest the camera; o.pri priority) or, without the sets, an own pool of 4;
//                                 o.swing (rad, about the bail). Returns the lantern group.
//   SET.sack13(id, arm, o)        a burlap sack of gold hanging from the hand by its neck; o.swing (rad), o.s (scale, 0.72)
//   SET.sackChest13(id, o)        an OPEN sack held at chest height in both hands, gold heaped in the neck (line 38)
//   SHOVELS: instanced (60), the sets part's model (SET.props13.shovelParts) when built, else the prototype. SET.dig /
//                                 SET.holdShovel place theirs on a solved line (see SET.handsOnLine); SET.shovel13(id, o) is
//                                 the legacy 'through both grips' (o.below: how far the blade runs past the lower fist)
//   SET.handsOnLine(id, T, u, [[arm, 'near'|'far'], ...], o)  RIGID-ARM SOLVER: puts each listed hand exactly ON the line
//                                 T + s u (the line meets the sphere the fist reaches round the shoulder; o.smin / o.smax
//                                 bound s). Returns { s: [...], ok } (ok false: a sphere missed, the nearest point used)
//   SET.grip(id, arm)             the world point a held thing passes through (inside the fist: 0.25 stud above the hand end)
//   SET.duvet13(p, ry, len, k)    the blanket over a lying body: from the feet (k 0) up to the chest (k 1) (the tuck-in)
//
// POSE HELPERS (call every frame from a shot; all pure in t; face: o.face, else the face timeline, else the helper's default):
//   SET.sleepwalk(id, p, ry, t, o)        THE SLEEPWALK: slow shuffle (walk clip amp 0.45), arms raised forward (o.arms 0..1, per
//                                         person 0.62-0.86 rad), a small sway, head level and still, face 'wide'. o.dist (ground
//                                         covered; default 0.9 * t: move p at 0.9 u/s and the feet do not slide), o.ph, o.stop
//                                         (0..1: standing still, arms still up)
//   SET.sleepLine(ids, path, s, t, o)     a loose column on a path: path(s) -> { p, dir } (s = distance), walker j at s - row * gap,
//                                         lanes across; o: { lanes 3, gap 2.0, lane 1.5, jit 0.35, speed 0.9, skip: Set(ids) }.
//                                         Returns [{ id, p, ry }]
//   SET.guardWalk(id, p, ry, t, o)        a guard marching: walk clip amp 0.8 (o.dist / o.speed 1.6), lantern in the right hand
//                                         (o.lantern false: none; o.light), sack in the left (o.sack false: none), sacks swing
//                                         with the stride (o.swing amplitude 0.25), face 'sus'
//   SET.dig(id, p, ry, t, o)              digging (the stroke is a moving shaft LINE: blade tip + elevation, both fists solved on
//                                         it, so the shovel is always in both hands): feet planted, the stroke a pure function of t (period
//                                         o.per 1.8 s, phase from the id): push in -> lever -> lift -> toss; the shovel always
//                                         through both fists; o.calm: frozen mid-stroke (Daniel holding still, line 16), o.flick
//                                         (0..1) a toss to the side (line 15)
//   SET.holdShovel(id, p, ry, t, o)       standing, a shovel planted upright in front, blade on the ground, the right fist on the
//                                         shaft (o.both: both fists; o.side -1: the left) (line 38)
//   SET.lanternToFace(g, id, t, o)        a guard at id's side lifts his lantern up beside id's face (o.k 0..1 raise, o.side +-1
//                                         which side of id, o.lean 0..1 leaning closer, line 18), the light on the face; the guard's
//                                         place is SOLVED so the rigid arm exactly reaches the bail point beside the face
//   SET.tuckIn(mia, dan, bed, k, t, o)    dan lies in bed (bed: { p (mattress top centre), ry (head toward ry's facing), len, w?,
//                                         head? (the pillow point: then the head end is toward it, e.g. the sets' MAP.BedDan), floor? }),
//                                         the duvet ends at his neck,
//                                         mia stands at the bed side bending over, hands pulling the duvet up (k 0..1)
//   SET.squishEars(mia, dan, bed, k, t, o) mia bends over dan in bed, hands pressed on his head (k 0..1 hands in, 1 pressed):
//                                         rigid R6 arms cannot reach BOTH ears from a bedside, so the near hand is on the near ear
//                                         and the far hand on the crown/far side (layout SQ found by a search; misses < 0.05);
//                                         returns { missNear, missFar }
//   SET.sitOn(id, seat, ry, t, o)         sit on a seat (seat: world point of the seat top centre), o.lean (torso forward, rad)
//   SET.stareContest(a, b, table, t, o)   a and b sit across a table (table: { p (top centre), ry (a faces along ry), gap
//                                         (half distance between the chairs, 1.0), seatY (seat height) }), leaning in, faces
//                                         'stare' (o.fa / o.fb)
//   SET.crashInto(mia, g, P, dir, k, t, o) mia sleepwalks along dir through P (the guard stands at P facing back toward her);
//                                         at k 0.5 her hands hit his chest: he stumbles back 0.6 (whoa clip), the lantern swings;
//                                         she walks on past him on his side (k 0..1 over o.dur seconds of story)
//   SET.run13(id, A, B, k, t, o)          run A -> B (the run clip, stride locked), face o.face ('brave')
//   SET.kickPost(id, post, dir, k, t, o)  kick: post = world point on the post face at shin height, dir = kick direction; k 0..1:
//                                         wind-up (lunge clip) -> the strike at k 0.5 (the foot on the post) -> recover
//   SET.hug13(big, small, p, ry, t, o)    cast12 SET.hug (Mia hugging Daniel; o.check returns clashes)
//   SET.idle13(id, p, ry, t, o)           a standing extra with one of four stances (by day: stretch / relief / plain / arms
//                                         crossed); o.act: an R6 clip name (relief, confused, look, cheer, ...)
//   SET.wax(id, on)                       wax visibility this frame
//   SET.bodyH(id)                         body height (feet to head top, no hair), for checks
import { castSetup } from './cast12.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ------------------------------------------------------------------------------------------------------------------ roster
const ADULT_AV = ['av_crowd_02', 'av_crowd_05', 'av_crowd_06', 'av_crowd_08', 'av_crowd_13', 'av_crowd_26', 'av_crowd_27', 'av_crowd_28',
  'av_crowd_29', 'av_crowd_34', 'av_crowd_40', 'av_crowd_44', 'av_doctor', 'av_fogg', 'av_gary', 'av_grandma', 'av_lunchlady', 'av_mayor',
  'av_mom', 'av_pizza_guy', 'av_rosa', 'av_teacher', 'av_dad', 'av2_mayor'];
// review 2: kid bodies whose hair hides the EYES are out (a blink on them cannot read: av_crowd_07 / 24 / 35 / av_zoe pink buns
// with bangs, av_crowd_09 / 33 / av_dex doll bangs, av_crowd_17 curls over the eyes); kids' glasses are hidden (KID_GLASSES below)
const KID_AV = ['av_crowd_00', 'av_crowd_01', 'av_crowd_11', 'av_crowd_12', 'av_crowd_14', 'av_crowd_16',
  'av_crowd_18', 'av_crowd_21', 'av_crowd_23', 'av_crowd_30', 'av_crowd_31', 'av_crowd_32',
  'av_crowd_37', 'av_crowd_38', 'av_crowd_39', 'av_crowd_41', 'av_ben', 'av_ivy', 'av_red', 'av_remy', 'av_skye',
  'av_tess', 'av2_friend'];
// glasses on a kid body (only Daniel wears glasses, and a lens over the eyes muddies a blink): hidden on every k*
const KID_GLASSES = /MeshPart|\(gv\)|Glasses/i;
const GUARD_AV = ['av_crowd_19', 'av_crowd_10', 'av_crowd_45', 'av_crowd_15', 'av_crowd_04', 'av_crowd_42', 'av_crowd_20', 'av_crowd_27'];
export const N_ADULTS = 48, N_KIDS = 50, N_GUARDS = 8;
// neighbours in a line never share an avatar: a stride coprime with the pool size walks the pool
const pick = (pool, k, stride) => pool[(k * stride) % pool.length];
export const ROSTER = [
  ['dan', 'av2_daniel'], ['mia', 'av_crowd_22'], ['mom', 'av2_mom'], ['dad', 'av2_dad'],
  ...GUARD_AV.map((av, k) => ['g' + k, av]),
  ...Array.from({ length: N_ADULTS }, (_, k) => ['s' + k, pick(ADULT_AV, k, 7)]),
  ...Array.from({ length: N_KIDS }, (_, k) => ['k' + k, pick(KID_AV, k, 7)]),
];
export const CAST_RBX = [...new Set(ROSTER.map(r => r[1]))];
export const ADULTS = ROSTER.filter(r => /^s\d/.test(r[0])).map(r => r[0]);
export const KIDS = ROSTER.filter(r => /^k\d/.test(r[0])).map(r => r[0]);
export const GUARDS = ROSTER.filter(r => /^g\d/.test(r[0])).map(r => r[0]);

// ------------------------------------------------------------------------------------------------------------------ faces
const FACES13 = ['r_wide', 'r_blink', 'r_blink_smile', 'r_wide_water', 'r_wide_tear', 'r_stare', 'r_awake', 'r_cry_closed',
  'r_half', 'r_half_smile', 'r_sus', 'r_greedy', 'r_yell', 'r_stare_wet', 'r_stare_smile'];
const SHORT13 = { wide: 'r_wide', blink: 'r_blink', blink_smile: 'r_blink_smile', water: 'r_wide_water', wide_tear: 'r_wide_tear',
  stare: 'r_stare', awake: 'r_awake', cry_closed: 'r_cry_closed', half: 'r_half', half_smile: 'r_half_smile', sus: 'r_sus',
  greedy: 'r_greedy', yell: 'r_yell', stare_wet: 'r_stare_wet', stare_smile: 'r_stare_smile' };
const IMGS = {}, LAKE_META = {};
await Promise.all([...FACES13, ...FACES13.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; }
  catch (e) { console.warn('cast13: face not loaded', n); } }));
try { Object.assign(LAKE_META, await (await fetch(new URL('../../assets/rbx/meta.json', import.meta.url).href)).json()); }
catch (e) { console.warn('cast13: assets/rbx/meta.json not loaded (lake avatars get the default skin)'); }

const POOL = { lantern: 14, light: 4, sack: 14, chest: 6, shovel: 60, duvet: 2 };
let K = null;   // module state (built in cast13)

export function cast13(E) {
  const { THREE, PI, v3, CH, SET, makeChar, AVMETA } = E;
  K = { E, wax: {}, used: {}, pools: {} };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const H = (a, b) => E.hash(a, b);
  // lake avatars' skin (meta.json: not loaded by the engine)
  for (const [k, v] of Object.entries(LAKE_META)) if (!AVMETA['av_' + k] && v && v.skin) AVMETA['av_' + k] = v;
  // Mia: av_crowd_22 with Daniel's skin (siblings)
  if (AVMETA.av_crowd_22 && AVMETA.av2_daniel) AVMETA.av_crowd_22 = { ...AVMETA.av_crowd_22, skin: AVMETA.av2_daniel.skin };
  for (const [id, av] of ROSTER) if (!CH[id] && E.RBX[av]) makeChar(id, { av, ...(id === 'dan' ? { glasses: true } : {}) });
  for (const id of KIDS) if (CH[id]) CH[id].g.traverse(n => { if (n.isMesh && KID_GLASSES.test(n.name)) n.visible = false; });
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  // ---- faces: register the r13 set, then cast12's resolver (round faces / redirects), then the short names on top
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  castSetup(E);
  for (const ch of E.allChars) { const inner = ch.setFace;
    ch.setFace = k => inner(SHORT13[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT13[k] : k); }

  // ---- sizes (body height: feet to the top of the head block, hair not counted)
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  SET.partMesh = (id, k) => partMesh(CH[id], k);
  const wbox = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
  const bodyH = id => { const ch = CH[id]; const g = ch.g, p0 = g.position.clone(), r0 = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    if (ch.base) for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); }
    g.updateMatrixWorld(true); const top = wbox(partMesh(ch, 'Head')).max.y, bot = Math.min(wbox(partMesh(ch, 'LegL')).min.y, wbox(partMesh(ch, 'LegR')).min.y);
    g.position.copy(p0); g.rotation.copy(r0); g.updateMatrixWorld(true); return top - bot; };
  const setH = (id, h) => { const ch = CH[id]; if (!ch) return; const inner = ch.g.children[0]; inner.scale.multiplyScalar(h / bodyH(id)); ch.sc = inner.scale.x; };
  const DH = bodyH('dan');
  K.DH = DH;
  setH('mia', DH * 1.14);
  GUARDS.forEach((id, k) => setH(id, DH * (1.26 + 0.07 * H(k, 901))));
  ADULTS.forEach((id, k) => setH(id, DH * (1.08 + 0.22 * H(k, 902))));
  KIDS.forEach((id, k) => setH(id, DH * (0.8 + 0.15 * H(k, 903))));
  // cached (measuring resets the joints: never call it mid-pose)
  K.H = {}; for (const ch of E.allChars) K.H[ch.id] = bodyH(ch.id);
  SET.bodyH = id => K.H[id];
  K.heights = Object.fromEntries(['dan', 'mia', 'mom', 'dad', 'g0', 's0', 'k0'].filter(i => CH[i]).map(i => [i, +K.H[i].toFixed(2)]));
  console.warn('cast13 body heights', JSON.stringify(K.heights));

  // ---- the head's local frame (for wax, the guard kit and the ear squish): head mesh box in the head JOINT's space
  const localBox = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrix); };
  // ---- WAX
  const waxM = M(0xf2e6a8, { roughness: 0.45, emissive: 0x3a3010, emissiveIntensity: 0.45 });
  const waxG = new THREE.IcosahedronGeometry(0.15, 1);
  // the hair's side extent in the head joint's space at the ear line (Mia only): the hair meshes' boxes
  const hairX = {};
  for (const id of ['mia']) { const ch = CH[id]; if (!ch) continue; const J = ch.P.HeadMesh.parent; ch.g.updateMatrixWorld(true);
    const inv = J.matrixWorld.clone().invert(), bx = new THREE.Box3();
    ch.g.traverse(n => { if (n.isMesh && /hair/i.test(n.name)) { n.geometry.computeBoundingBox(); bx.union(n.geometry.boundingBox.clone().applyMatrix4(inv.clone().multiply(n.matrixWorld))); } });
    if (!bx.isEmpty()) hairX[id] = [bx.min.x, bx.max.x]; }
  const addWax = id => { const ch = CH[id]; if (!ch) return; const b = localBox(ch, 'Head'), J = ch.P.HeadMesh.parent, c = b.getCenter(v3()), sz = b.getSize(v3()); const list = [];
    for (const s of [-1, 1]) { const w = new THREE.Mesh(waxG, waxM); w.scale.set(0.62, 1, 1); w.castShadow = false;
      w.position.set(c.x + s * (sz.x / 2 + 0.035), c.y - sz.y * 0.06, c.z + 0.04); w.name = 'Wax'; J.add(w); list.push(w);
      // review 2: Mia's hair covers her ears (line 25 shows HER wax): her blobs sit in the hair's side surface, half out
      if (hairX[id]) w.position.x = s > 0 ? hairX[id][1] - 0.05 : hairX[id][0] + 0.05; }
    K.wax[id] = list; };
  ['dan', 'mia', ...KIDS].forEach(addWax);
  SET.wax = (id, on) => { for (const w of K.wax[id] || []) w.visible = !!on; };

  // ---- GUARD KIT: uniform (navy coat with two red stripes, brass buttons, a belt + brass buckle, dark trousers), steel kettle
  // helmet (dome + brim + ridge), red earmuffs on a steel band (the bell does not reach them). Hair / hats hidden under the
  // helmet; beards / moustaches kept.
  const coat = M(0x27345e, { roughness: 0.75 }), trou = M(0x23211f, { roughness: 0.8 }), belt = M(0x4a3020, { roughness: 0.6 }), brass = M(0xd8a640, { roughness: 0.35, metalness: 0.7 });
  const steel = M(0x8d96a2, { roughness: 0.35, metalness: 0.75 }), muff = M(0xb8322e, { roughness: 0.7 }), band = M(0x2a2a2e, { roughness: 0.5, metalness: 0.4 }), stripe = M(0xb8322e, { roughness: 0.7 });
  const dressGuard = id => { const ch = CH[id]; if (!ch) return;
    // every mesh that is not a body part (hair, caps, beanies, glasses: not all are named 'Accessory', e.g. av_crowd_27's
    // 'Red Bear Beanie', av_crowd_42's glasses) goes, except beards / moustaches
    const body = new Set(['Torso', 'ArmL', 'ArmR', 'LegL', 'LegR'].map(k => partMesh(ch, k)).concat([ch.P.HeadMesh]));
    ch.g.traverse(n => { if (n.isMesh && !body.has(n) && !/beard|mustache|moustache/i.test(n.name)) n.visible = false; });
    for (const k of ['Torso', 'ArmL', 'ArmR']) partMesh(ch, k).material = coat;
    for (const k of ['LegL', 'LegR']) partMesh(ch, k).material = trou;
    const tb = localBox(ch, 'Torso'), ts = tb.getSize(v3()), tc = tb.getCenter(v3()), TJ = partMesh(ch, 'Torso').parent;
    const add = (geo, m, x, y, z, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.z = rz; o.castShadow = true; TJ.add(o); return o; };
    add(new THREE.BoxGeometry(ts.x + 0.06, 0.28, ts.z + 0.06), belt, tc.x, tb.min.y + 0.22, tc.z);
    add(new THREE.BoxGeometry(0.34, 0.24, 0.06), brass, tc.x, tb.min.y + 0.22, tb.min.z - 0.03);
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.24, ts.y * 0.95, 0.04), stripe, tc.x + s * 0.36, tc.y, tb.min.z - 0.025, s * 0.05);
    for (let k = 0; k < 3; k++) add(new THREE.SphereGeometry(0.06, 8, 6), brass, tc.x, tb.max.y - 0.35 - k * 0.42, tb.min.z - 0.03);
    const hb = localBox(ch, 'Head'), hs = hb.getSize(v3()), hc = hb.getCenter(v3()), HJ = ch.P.HeadMesh.parent, R = Math.max(hs.x, hs.z) * 0.56;
    const hadd = (geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; HJ.add(o); return o; };
    hadd(new THREE.SphereGeometry(R, 24, 12, 0, 2 * PI, 0, PI / 2), steel, hc.x, hc.y + hs.y * 0.12, hc.z).scale.y = 0.85;
    hadd(new THREE.CylinderGeometry(R * 1.3, R * 1.36, 0.08, 28), steel, hc.x, hc.y + hs.y * 0.12, hc.z);
    hadd(new THREE.BoxGeometry(0.08, R * 0.5, R * 1.9), steel, hc.x, hc.y + hs.y * 0.12 + R * 0.75, hc.z);
    for (const s of [-1, 1]) { const p = hadd(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 20), muff, hc.x + s * (hs.x / 2 + 0.1), hc.y - hs.y * 0.05, hc.z); p.rotation.z = PI / 2;
      const c = hadd(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), band, hc.x + s * (hs.x / 2 + 0.23), hc.y - hs.y * 0.05, hc.z); c.rotation.z = PI / 2; }
    hadd(new THREE.TorusGeometry(hs.x / 2 + 0.2, 0.06, 8, 24, PI), band, hc.x, hc.y - hs.y * 0.05, hc.z + 0.12);
  };
  GUARDS.forEach(dressGuard);

  // ------------------------------------------------------------------------------------------------------------ PROP POOLS
  const world = E.world, OFF = v3(0, -400, 0);
  // (pool lights stay visible with intensity 0: the scene's light count never changes, so no shader recompiles)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = !!o.isLight; world.add(o); list.push(o); } K.pools[name] = list; return list; };
  const take = name => { const k = K.used[name] || 0, list = K.pools[name]; if (k >= list.length) { if (!K.warnPool) console.warn('cast13: pool exhausted', name); K.warnPool = 1; return null; } K.used[name] = k + 1; const o = list[k]; o.visible = true; return o; };
  // hand lanterns (lake bt_lantern, the glass glowing)
  const glowLantern = o => o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffb050); n.material.emissiveIntensity = 2.4; } });
  let LAN_TOP = 0;
  pool('lantern', POOL.lantern, k => { const g = new THREE.Group(), o = E.place('bt_lantern', v3(0, 0, 0), 0, 1); glowLantern(o);
    const b = new THREE.Box3().setFromObject(o), s = 0.62 / (b.max.y - b.min.y); o.scale.setScalar(s); o.updateMatrixWorld(true);
    const b2 = new THREE.Box3().setFromObject(o); o.position.y = -b2.max.y; LAN_TOP = 0; g.add(o); g.userData.h = b2.max.y - b2.min.y; return g; });
  // lantern light: the sets part's practical-light pool (SET.light13, nearest-the-camera 12) when it exists, else a small own pool
  const LIGHT13 = typeof SET.light13 === 'function';
  pool('light', LIGHT13 ? 0 : POOL.light, () => new THREE.PointLight(0xffb468, 0, 11, 1.5));
  // sacks (burlap lathe, rope tie, gold in the open neck). Origin = the neck (the hand), body hangs below.
  const sackG = (() => { const pts = [[0.0, 0], [0.32, 0.03], [0.46, 0.16], [0.5, 0.38], [0.46, 0.6], [0.34, 0.76], [0.16, 0.86], [0.13, 0.9], [0.2, 0.97], [0.24, 1.02], [0.2, 1.04]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 22); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), k = 1 + 0.07 * Math.sin(a * 5 + y * 7) + 0.05 * Math.sin(a * 3 - y * 11) * (y < 0.85 ? 1 : 0);
      P.setXYZ(i, x * k * 1.08, y, z * k * 0.86); }
    g.computeVertexNormals(); g.translate(0, -1.0, 0); return g; })();
  // the sets part's burlap / gold / rope materials when they exist (one look for every sack and nugget in the film)
  const PM = (SET.props13 && SET.props13.mats) || {};
  const sackM = PM.sackM || M(0x9c7b4c, { roughness: 1, side: THREE.DoubleSide }), goldM = PM.goldM || M(0xffc83c, { roughness: 0.25, metalness: 0.9, emissive: 0x7a5200, emissiveIntensity: 0.6 }), ropeM = PM.ropeM || M(0x4a3a2a);
  const nugG = new THREE.IcosahedronGeometry(0.07, 0);
  SET.goldM13 = goldM; SET.sackG13 = sackG; SET.sackM13 = sackM;
  pool('sack', POOL.sack, () => { const g = new THREE.Group(); const s = new THREE.Mesh(sackG, sackM); s.castShadow = true; g.add(s);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 6, 16), ropeM); tie.rotation.x = PI / 2; tie.position.y = -0.12; g.add(tie);
    for (let k = 0; k < 6; k++) { const n = new THREE.Mesh(nugG, goldM); n.position.set(Math.sin(k * 2.1) * 0.09, -0.03 + 0.03 * (k % 2), Math.cos(k * 2.1) * 0.09); g.add(n); }
    return g; });
  // the open sack held at the chest: a short wide burlap bowl (origin = its rim centre) with a heap of gold
  const chestG = (() => { const pts = [[0.0, -0.55], [0.3, -0.52], [0.42, -0.4], [0.45, -0.2], [0.43, -0.02], [0.47, 0.04], [0.44, 0.06]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 20); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), k = 1 + 0.06 * Math.sin(a * 4 + y * 9); P.setXYZ(i, x * k, y, z * k * 0.8); }
    g.computeVertexNormals(); return g; })();
  pool('chest', POOL.chest, () => { const g = new THREE.Group(); const s = new THREE.Mesh(chestG, sackM); s.castShadow = true; g.add(s);
    for (let k = 0; k < 22; k++) { const r = 0.32 * Math.sqrt(H(k, 71)), a = H(k, 72) * 2 * PI, n = new THREE.Mesh(nugG, goldM); n.position.set(Math.sin(a) * r, 0.02 + 0.12 * (1 - r / 0.34) * H(k, 73), Math.cos(a) * r * 0.8); n.rotation.set(k, k * 2, 0); g.add(n); }
    return g; });
  // WOODEN SHOVEL along +Y: 0 = blade tip, 2.2 = grip top (a 1.6 shaft, a wooden spade blade with a rounded tip, a collar, a
  // D-grip, dirt on the blade)
  const woodM = M(0x8a6038, { roughness: 0.85 }), bladeM = M(0x6e4a2c, { roughness: 0.9 }), dirtM = M(0x5a3e26, { roughness: 1 });
  const shovelParts = (() => { const parts = [];
    const sh = new THREE.CylinderGeometry(0.05, 0.055, 1.6, 8); sh.translate(0, 1.3, 0); parts.push([sh, woodM]);
    const bl = new THREE.BoxGeometry(0.4, 0.5, 0.05); bl.translate(0, 0.29, 0); parts.push([bl, bladeM]);
    const tip = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12, 1, false, 0, PI); tip.rotateX(PI / 2); tip.rotateZ(PI); tip.translate(0, 0.06, 0); parts.push([tip, bladeM]);
    const col = new THREE.CylinderGeometry(0.075, 0.1, 0.16, 8); col.translate(0, 0.58, 0); parts.push([col, woodM]);
    const gr = new THREE.BoxGeometry(0.3, 0.06, 0.06); gr.translate(0, 2.18, 0); parts.push([gr, woodM]);
    for (const s of [-1, 1]) { const u = new THREE.BoxGeometry(0.05, 0.14, 0.05); u.translate(s * 0.13, 2.12, 0); parts.push([u, woodM]); }
    const dl = new THREE.BoxGeometry(0.36, 0.08, 0.06); dl.translate(0, 0.06, 0.0); parts.push([dl, dirtM]);
    return parts; })();
  const SHOVEL_L = 2.2;
  // INSTANCED (one InstancedMesh per material, POOL.shovel instances): the sets part's shovel model (SET.props13.shovelParts: the
  // same convention, origin = blade tip, +Y up the shaft, 2.2 long) when it exists, else the design prototype's
  const SH_PARTS = (SET.props13 && SET.props13.shovelParts) || shovelParts, _off = new THREE.Matrix4().makeTranslation(0, -400, 0), _m4 = new THREE.Matrix4();
  const shIM = (() => { const by = new Map(); for (const [g, m] of SH_PARTS) { if (!by.has(m)) by.set(m, []); const gg = g.index ? g.toNonIndexed() : g.clone(); for (const k of Object.keys(gg.attributes)) if (!['position', 'normal', 'uv'].includes(k)) gg.deleteAttribute(k); if (!gg.attributes.uv) gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gg.attributes.position.count * 2), 2)); by.get(m).push(gg); }
    return [...by].map(([m, gs]) => { const im = new THREE.InstancedMesh(mergeGeometries(gs), m, POOL.shovel); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.name = 'Shovels13cast';
      for (let k = 0; k < POOL.shovel; k++) im.setMatrixAt(k, _off); im.instanceMatrix.needsUpdate = true; world.add(im); return im; }); })();
  K.pools.shovel = Array.from({ length: POOL.shovel }, (_, k) => ({ k, isShovel: true, position: v3(), visible: false }));
  // the duvet (a soft rounded slab; origin = its foot end centre, length along -Z local, height 0.32)
  const duvetM = M(0x6f8fc4, { roughness: 0.95 });
  pool('duvet', POOL.duvet, () => { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(1.0, 0.3, 1.0, 6, 2, 12); const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const r = 1 - 0.55 * (2 * Math.abs(x)) ** 4; P.setY(i, y * r + (y > 0 ? 0.02 * Math.sin(z * 9 + x * 4) : 0)); }
    geo.computeVertexNormals(); geo.translate(0, 0.15, -0.5); const m = new THREE.Mesh(geo, duvetM); m.castShadow = m.receiveShadow = true; g.add(m); return g; });

  // ------------------------------------------------------------------------------------------------------------ holding
  const sgn = arm => arm === 'ArmR' ? 1 : -1;
  // inside the fist: 0.25 stud above the hand end, on the block's centre line
  SET.grip = (id, arm = 'ArmR', up = 0.25) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[arm].localToWorld(v3(0.5 * sgn(arm), -1.5 + up, 0)); };
  SET.lantern13 = (id, arm = 'ArmR', o = {}) => { const g = take('lantern'); if (!g) return null; const h = SET.grip(id, arm, 0.1);
    g.position.copy(h); g.rotation.set(o.swing || 0, o.yaw ?? CH[id].g.rotation.y, o.swingZ || 0); g.scale.setScalar(o.s ?? 1);
    const I = o.light ?? 8; if (I > 0) { g.updateMatrixWorld(true); const lp = v3(0, -0.3, 0).applyMatrix4(g.matrixWorld);
      if (LIGHT13) SET.light13(lp, { I, d: o.dist ?? 11, pri: o.pri ?? 2 }); else { const l = take('light'); if (l) { l.intensity = I; l.distance = o.dist ?? 11; l.position.copy(lp); } } }
    return g; };
  SET.sack13 = (id, arm = 'ArmL', o = {}) => { const g = take('sack'); if (!g) return null; const h = SET.grip(id, arm, 0.1);
    g.position.copy(h); g.rotation.set(o.swing || 0, CH[id].g.rotation.y, o.swingZ || 0); g.scale.setScalar(o.s ?? 0.72); return g; };
  SET.sackChest13 = (id, o = {}) => { const g = take('chest'); if (!g) return null; const a = SET.grip(id, 'ArmL'), b = SET.grip(id, 'ArmR');
    g.position.copy(a).lerp(b, 0.5).add(v3(0, o.dy ?? 0.04, 0)); g.rotation.set(0, CH[id].g.rotation.y, 0);
    const w = a.distanceTo(b); g.scale.set(Math.max(0.6, w / 0.95), 1, 1).multiplyScalar(o.s ?? 1); return g; };
  const _q = new THREE.Quaternion();
  // shovel through both fists: the shaft line through the two grips (lower -> blade), the grip top o.top past the upper hand,
  // the blade face turned toward the holder's front
  // place a shovel along a line: tip (blade end) at T, the shaft going up along u (unit), the blade face turned toward the
  // holder's front; o.sy shortens it (a shovel leant on: 0.8)
  const placeShovel = (id, T, u, o = {}) => { const slot = take('shovel'); if (!slot) return null; u = u.clone().normalize(); const g = { quaternion: new THREE.Quaternion(), position: v3() };
    g.quaternion.copy(_q.setFromUnitVectors(v3(0, 1, 0), u));
    const ry = CH[id].g.rotation.y, f = fwdOf(ry);
    const zN = v3(0, 0, 1).applyQuaternion(g.quaternion), tgt = f.clone().addScaledVector(u, -f.dot(u)).normalize();
    const ang = Math.atan2(v3().crossVectors(zN, tgt).dot(u), zN.dot(tgt));
    g.quaternion.premultiply(_q.setFromAxisAngle(u, ang));
    g.position.copy(T); _m4.compose(T, g.quaternion, v3(1, o.sy ?? 1, 1)); for (const im of shIM) { im.setMatrixAt(slot.k, _m4); im.instanceMatrix.needsUpdate = true; }
    return g; };
  // hands ON a line: for each [arm, root] solve where the line meets the sphere the arm's grip can reach from its shoulder
  // ('near': the intersection nearer T, 'far': the other); the arm is then aimed exactly there (rigid R6 arms: no elbow, so
  // the hand can only be at arm's length). Returns { s: [line params], ok } (ok false: a sphere missed, closest point used)
  const armSph = (id, k) => { const ch = CH[id], J = ch.P[k], sg = sgn(k); SET.aim(id, k, 0, 0, 0); ch.g.updateMatrixWorld(true);
    const O = J.parent.localToWorld(ch.base[k].clone().add(v3(0.5 * sg, 0, 0))); return { O, Lh: O.distanceTo(SET.hand(id, k)), Lg: O.distanceTo(SET.grip(id, k)) }; };
  SET.handsOnLine = (id, T, u, arms, o = {}) => { u = u.clone().normalize(); const res = { s: [], ok: true }; const lo = o.smin ?? 0.75, hi = o.smax ?? 2.05;
    const sphs = arms.map(([k]) => armSph(id, k));   // shoulders first (all arms at rest), then aim
    arms.forEach(([k, root], j) => { const { O, Lh, Lg } = sphs[j], w = T.clone().sub(O), b = u.dot(w), c = w.lengthSq() - Lg * Lg, D = b * b - c;
      let sv; if (D < 0) { sv = -b; res.ok = false; } else { const r = Math.sqrt(D); sv = root === 'far' ? -b + r : -b - r; if (sv < lo || sv > hi) { const alt = root === 'far' ? -b - r : -b + r; if (alt >= lo && alt <= hi) sv = alt; else res.ok = false; } }
      sv = Math.min(hi, Math.max(lo, sv)); res.s.push(sv);
      const X = T.clone().addScaledVector(u, sv), tgt = O.clone().add(X.clone().sub(O).multiplyScalar(Lh / Math.max(1e-4, X.distanceTo(O))));
      SET.reach2(id, k, tgt); });
    return res; };
  // legacy: a shovel through both grips (when the hands were posed some other way)
  SET.shovel13 = (id, o = {}) => { const a = SET.grip(id, 'ArmL'), b = SET.grip(id, 'ArmR');
    const lower = a.y < b.y ? a : b, upper = a.y < b.y ? b : a, u = upper.clone().sub(lower).normalize();
    const T = lower.clone().addScaledVector(u, -(o.below ?? 0.9)); const g = placeShovel(id, T, u, o); return g && { g, blade: T, u }; };
  SET.duvet13 = (p, ry, len, k = 1, o = {}) => { const g = take('duvet'); if (!g) return null; const L = Math.max(0.15, len * (0.25 + 0.75 * k));
    g.position.copy(p); g.rotation.set(0, ry, 0); g.scale.set(o.w ?? 1.5, o.h ?? 1, L); return g; };

  // ------------------------------------------------------------------------------------------------------------ BLINKS
  const offAt = (at, d) => typeof at === 'number' ? at + d : typeof at === 'string' ? (([w, l]) => [+l, w, d])(at.split('@')) : [at[0], at[1], (at[2] || 0) + d];
  SET.blinkTL = (at, base = 'wide', o = {}) => { const d = o.dur ?? 0.14, sm = o.smile ? '_smile' : '', after = o.after ?? base;
    return [[offAt(at, -0.04), 'half' + sm], [offAt(at, 0), 'blink' + sm], [offAt(at, d), 'half' + sm], [offAt(at, d + 0.05), after]]; };
  SET.blinks = (ats, base = 'wide', o = {}) => ats.flatMap((at, j) => SET.blinkTL(at, base, { ...o, after: j === ats.length - 1 ? (o.after ?? base) : base }));
  SET.blinkFace = (base, Ts, o = {}) => { const T = o.T ?? E.T, d = o.dur ?? 0.14, sm = o.smile ? '_smile' : ''; let f = base;
    for (let j = 0; j < Ts.length; j++) { const x = T - Ts[j]; if (x < -0.04) continue;
      if (x < 0) f = 'half' + sm; else if (x < d) f = 'blink' + sm; else if (x < d + 0.05) f = 'half' + sm; else f = j === Ts.length - 1 ? (o.after ?? base) : base; }
    return f; };
  // the face a helper uses: explicit > the story face timeline (left to the engine: no face passed) > the default
  const faceOf = (id, o, def) => o.face !== undefined ? o.face : (E.FACE_TL[id] && E.FACE_TL[id].length ? undefined : def);

  // ------------------------------------------------------------------------------------------------------------ poses
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const rotJ = (ch, k, x, y = 0, z = 0) => { ch.P[k].quaternion.premultiply(_q.setFromEuler(new THREE.Euler(x, y, z))); };
  const headLevel = (ch, y = 0, x = 0) => { ch.P.Head.quaternion.setFromEuler(new THREE.Euler(x, y, 0)); };
  SET.ryFacing = ryFacing; SET.fwdOf = fwdOf; SET.rightOf = rightOf;

  // ---- THE SLEEPWALK
  SET.sleepwalk = (id, p, ry, t, o = {}) => { const ch = CH[id], ph = o.ph ?? ch.ph * 6.28, stop = o.stop ?? 0;
    const dist = o.dist ?? (o.speed ?? 0.9) * t;
    const pp = stop >= 1 ? {} : { walk: t * 2.2 + ph, dist: dist + ph, amp: 0.45 * (1 - stop) };
    E.S(id, p, ry, { t, ...pp, calm: true, face: faceOf(id, o, 'wide'), nostance: true });
    const arms = (o.arms ?? 1) * (0.62 + 0.24 * H(ch.hs, 11)), sw = Math.sin(t * 1.6 + ph) * 0.05, out = 0.04 + 0.05 * H(ch.hs, 12);
    SET.aim(id, 'ArmL', arms + sw, 0, -out); SET.aim(id, 'ArmR', arms - sw, 0, out);
    headLevel(ch, o.headY ?? 0, (o.headX ?? 0) + 0.04 * (H(ch.hs, 13) - 0.5));
    if (stop >= 1) { for (const k of ['LegL', 'LegR']) { ch.P[k].quaternion.identity(); ch.P[k].position.copy(ch.base[k]); } }
    return ch; };
  // ---- a column of sleepwalkers on a path
  SET.sleepLine = (ids, path, s, t, o = {}) => { const lanes = o.lanes ?? 3, gap = o.gap ?? 2.0, lane = o.lane ?? 1.5, jit = o.jit ?? 0.35, out = [];
    ids.forEach((id, j) => { if (o.skip && o.skip.has(id)) return; const row = Math.floor(j / lanes), col = j % lanes;
      const sj = s - row * gap - (col % 2) * gap * 0.45 + (H(j, 21) - 0.5) * jit * 2, q = path(sj);
      const r = v3(-q.dir.z, 0, q.dir.x), off = (col - (lanes - 1) / 2) * lane + (H(j, 22) - 0.5) * jit;
      const p = q.p.clone().addScaledVector(r, off), ry = ryFacing(q.dir);
      SET.sleepwalk(id, p, ry, t, { dist: sj, ph: H(j, 23) * 6, face: o.faces ? o.faces(id, j) : undefined, stop: o.stop ? o.stop(id, j) : 0 });
      out.push({ id, p, ry }); });
    return out; };
  // ---- a guard marching (lantern right, sack left)
  SET.guardWalk = (id, p, ry, t, o = {}) => { const ch = CH[id], dist = o.dist ?? (o.speed ?? 1.6) * t;
    const st = o.stand ? { } : { walk: t * 4, dist, amp: o.amp ?? 0.8 };
    E.S(id, p, ry, { t, ...st, calm: true, face: faceOf(id, o, 'sus'), nostance: true });
    const cyc = Math.sin((dist / (ch.sc * 4.2)) * 2 * PI + ch.ph * 6), sw = (o.swing ?? 0.25) * cyc * (o.stand ? 0 : 1);
    if (o.lantern !== false) SET.aim(id, 'ArmR', 0.32 + 0.06 * cyc, 0, 0.1);
    if (o.sack !== false) SET.aim(id, 'ArmL', 0.12 - 0.08 * cyc, 0, -0.2);
    if (o.lantern !== false) SET.lantern13(id, 'ArmR', { light: o.light ?? 7, swing: -0.15 * cyc });
    if (o.sack !== false) SET.sack13(id, 'ArmL', { swing: sw, swingZ: -0.12 });
    return ch; };
  // ---- DIG. The stroke is a moving shaft LINE in the digger's frame (f forward, up, r right): the blade tip T and the shaft's
  // elevation (deg, from horizontal, rising back toward the body) + its sideways yaw; the hands are then solved ON that line
  // (SET.handsOnLine: right hand nearer the blade, left hand further up), so the shovel is in both fists every frame.
  // Phases (u 0..1 over o.per s): push the blade into the dirt ahead -> lever (the handle comes down) -> lift -> toss -> back.
  const STROKE = [   // [u, tip (f, up, r) x body height, elevation deg, yaw deg, torso lean, torso twist]
    [0.00, [0.50, 0.00, 0.06], 58, 8, -0.22, 0.35],
    [0.28, [0.50, -0.05, 0.06], 62, 8, -0.30, 0.35],
    [0.45, [0.52, -0.02, 0.06], 38, 6, -0.26, 0.38],
    [0.64, [0.50, 0.20, 0.08], 40, 4, -0.16, 0.40],
    [0.82, [0.55, 0.30, 0.22], 34, -10, -0.12, 0.50],
    [1.00, [0.50, 0.00, 0.06], 58, 8, -0.22, 0.35]];
  const strokeAt = u => { let i = 0; while (i < STROKE.length - 2 && STROKE[i + 1][0] <= u) i++; const A = STROKE[i], Bq = STROKE[i + 1];
    const f = sm(0, 1, (u - A[0]) / (Bq[0] - A[0])), L = (x, y) => x + (y - x) * f;
    return { tip: A[1].map((x, k) => L(x, Bq[1][k])), el: L(A[2], Bq[2]), yaw: L(A[3], Bq[3]), lean: L(A[4], Bq[4]), tw: L(A[5], Bq[5]) }; };
  SET.dig = (id, p, ry, t, o = {}) => { const ch = CH[id], per = o.per ?? 1.8;
    let u = ((t / per) + (o.ph ?? H(ch.hs, 31))) % 1; if (o.calm !== undefined && o.calm !== false) u = typeof o.calm === 'number' ? o.calm : 0.3;
    E.S(id, p, ry, { t, calm: true, face: faceOf(id, o, 'wide'), nostance: true });
    const st = strokeAt(u), bh = K.H[id], f = fwdOf(ry), r = rightOf(ry), up = v3(0, 1, 0);
    if (o.flick) { st.tip[1] += 0.12 * o.flick; st.tip[2] += 0.2 * o.flick; st.el -= 8 * o.flick; }
    // body: lean into the stroke, shoulders twisted (right shoulder forward), a stance (left foot forward)
    rotJ(ch, 'Torso', st.lean, st.tw, 0); rotJ(ch, 'LegL', 0.3, 0, -0.05); rotJ(ch, 'LegR', -0.22, 0, 0.05);
    // keep the feet on the ground under the lean: the torso joint pivots at the hips, so nothing to fix vertically
    const T = p.clone().addScaledVector(f, st.tip[0] * bh).addScaledVector(up, st.tip[1] * bh).addScaledVector(r, st.tip[2] * bh);
    const e = st.el * PI / 180, yw = st.yaw * PI / 180;
    const back = f.clone().negate().applyAxisAngle(up, yw);                       // from the tip back toward the body
    const uu = back.multiplyScalar(Math.cos(e)).add(v3(0, Math.sin(e), 0)).normalize();
    const hs = SET.handsOnLine(id, T, uu, [['ArmR', 'near'], ['ArmL', 'far']], { smin: 0.75, smax: 1.8 });
    // the head stays level and looks ahead (the stare): undo the torso's lean / twist
    headLevel(ch, -st.tw * 0.8 + (o.headY ?? 0), -st.lean * 0.85 + (o.headX ?? 0));
    const g = placeShovel(id, T, uu);
    return { ch, T, u: uu, ok: hs.ok, s: hs.s, g }; };
  // ---- standing with a shovel planted upright in front (a 0.8-long shovel, blade on the ground), the right hand on the shaft,
  // the left hanging (o.both: the left hand on it too, lower)
  SET.holdShovel = (id, p, ry, t, o = {}) => { const ch = E.S(id, p, ry, { t, calm: true, face: faceOf(id, o, 'awake'), nostance: true });
    const f = fwdOf(ry), r = rightOf(ry), side = o.side ?? 1;
    const T = p.clone().addScaledVector(f, o.fwd ?? 0.62).addScaledVector(r, 0.42 * side).setY(p.y + 0.01), uu = v3(0, 1, 0).addScaledVector(f, -0.12).addScaledVector(r, (o.out ?? 0) * side).normalize();   // o.out (HUNT 15-29): tilt the top out to the side (default 0: unchanged)
    SET.handsOnLine(id, T, uu, o.both ? [['ArmR', 'far'], ['ArmL', 'near']] : [[side > 0 ? 'ArmR' : 'ArmL', 'near']], { smin: 0.8, smax: 1.7 });
    if (!o.both) SET.aim(id, side > 0 ? 'ArmL' : 'ArmR', 0.05, 0, side > 0 ? -0.08 : 0.08);
    placeShovel(id, T, uu, { sy: 0.8 }); if (o.headY) headLevel(ch, o.headY, 0); return ch; };
  // ---- a guard lifting his lantern beside a face
  SET.lanternToFace = (g, id, t, o = {}) => { const T = CH[id], gc = CH[g], k = o.k ?? 1, side = o.side ?? 1, lean = o.lean ?? 0;
    T.g.updateMatrixWorld(true); const hp = T.P.HeadMesh.getWorldPosition(v3()), try_ = T.g.rotation.y, tf = fwdOf(try_), tr = rightOf(try_);
    // where the lantern's body should be: beside the face, a little in front, at eye height (k < 1: lower, coming up)
    const lc = hp.clone().addScaledVector(tr, side * (0.55 - 0.08 * lean)).addScaledVector(tf, 0.32).add(v3(0, 0.02 - 1.2 * (1 - k), 0));
    const X = lc.clone().add(v3(0, 0.33, 0));   // the fist (the bail) above it
    const arm = side > 0 ? 'ArmL' : 'ArmR', other = side > 0 ? 'ArmR' : 'ArmL';
    // the guard stands out to that side and a little in front, facing the face; then slides so his arm exactly reaches X
    // the guard stands out to that side (a little in front), facing back across the face: his lantern shoulder exactly an arm's
    // reach from X (solved: pose, measure the shoulder offset, move; the facing is fixed so it converges)
    const out = tr.clone().multiplyScalar(side).addScaledVector(tf, o.fwd ?? 0.35).normalize(), gry = ryFacing(out.clone().negate()) - side * 0.35;
    let gp = X.clone().addScaledVector(out, 1.0).setY(T.g.position.y); const face = () => gry;
    for (let n = 0; n < 3; n++) { E.S(g, gp, gry, { t, calm: true, face: faceOf(g, o, 'sus'), nostance: true }); rotJ(gc, 'Torso', -0.06 - 0.12 * lean);
      const { O, Lg } = armSph(g, arm), dy = X.y - O.y, need = Math.sqrt(Math.max(0.01, Lg * Lg - dy * dy)) * 0.97, off = O.clone().sub(gp).setY(0);
      gp = X.clone().addScaledVector(out, need).sub(off).setY(T.g.position.y); }
    E.S(g, gp, face(), { t, calm: true, face: faceOf(g, o, 'sus'), nostance: true }); rotJ(gc, 'Torso', -0.06 - 0.12 * lean);
    headLevel(gc, -side * 0.25, -0.1);
    const { O, Lh } = armSph(g, arm); SET.reach2(g, arm, O.clone().add(X.clone().sub(O).setLength(Lh)));
    SET.lantern13(g, arm, { light: o.light ?? 7, swing: 0.03 * Math.sin(t * 2.3), dist: 6, pri: 3 });
    SET.aim(g, other, 0.1, 0, side > 0 ? 0.12 : -0.12);
    if (o.sack !== false) SET.sack13(g, other, { swingZ: side > 0 ? 0.12 : -0.12 });
    return gc; };
  // ---- bed scenes. bed: { p: mattress top centre, ry: the bed's head end lies along fwdOf(ry), len (mattress length) }
  // bed: { p, ry, len, w?, head?, floor? } -- with bed.head (the sets part's MAP.BedDan: the pillow point) the head end is toward it
  const bedF = bed => bed.head ? bed.head.clone().sub(bed.p).setY(0).normalize() : fwdOf(bed.ry);
  const bedHW = (bed, o) => o.halfW ?? (bed.w ? bed.w / 2 : 0.9);
  const bedFloor = (bed, o) => o.floor ?? bed.floor ?? (bed.p.y - (o.mattressH ?? 1.0));
  const lieIn = (id, bed, t, o = {}) => { const ch = CH[id], f = bedF(bed), bh = K.H[id];
    // torso centre: half a body up the bed from the middle (the head on the pillow end), back on the mattress
    const c = (bed.head && o.pillow === undefined ? bed.head.clone().setY(bed.p.y).addScaledVector(f, -0.38 * bh) : bed.p.clone().addScaledVector(f, (bed.len ?? 3.2) * 0.5 - 0.38 * bh - (o.pillow ?? 0.55))).add(v3(0, 0.5 * ch.sc, 0));
    SET.lieAlong(id, c, f, t, { face: faceOf(id, o, 'normal') });
    SET.aim(id, 'ArmL', -0.04, 0, -0.03); SET.aim(id, 'ArmR', -0.04, 0, 0.03);
    if (o.headY) ch.P.Head.quaternion.setFromEuler(new THREE.Euler(0, o.headY, 0));
    return { ch, c, f }; };
  SET.lieIn = lieIn;
  SET.tuckIn = (mia, dan, bed, k, t, o = {}) => { const L = lieIn(dan, bed, t, { face: o.df, pillow: o.pillow }), f = L.f, r = v3(-f.z, 0, f.x), side = o.side ?? 1;
    const foot = bed.p.clone().addScaledVector(f, -(bed.len ?? 3.2) * 0.5 + 0.1);
    const dc = CH[dan], len = Math.max(0.5, L.c.clone().addScaledVector(f, 0.8 * dc.sc).sub(foot).dot(f)), dv = SET.duvet13(foot.clone().add(v3(0, 0.01, 0)), ryFacing(f), len, k, { w: o.duvetW ?? Math.min(bed.w ? bed.w - 0.06 : 1.84, 4.5 * dc.sc), h: (1.0 * dc.sc + 0.08) / 0.3 });
    const edge = dv ? foot.clone().addScaledVector(f, len * (0.25 + 0.75 * k)) : L.c;
    const mp = bed.p.clone().addScaledVector(f, -0.35 + 0.6 * k).addScaledVector(r, side * (bedHW(bed, o) + 0.62)).setY(bedFloor(bed, o));
    E.S(mia, mp, ryFacing(r.clone().multiplyScalar(-side)), { t, calm: true, face: faceOf(mia, o, 'happy'), nostance: true });
    rotJ(CH[mia], 'Torso', -0.42, 0, 0); headLevel(CH[mia], 0, -0.3);
    const hy = edge.y + 1.0 * dc.sc + 0.12, a = edge.clone().addScaledVector(r, 0.32).setY(hy), b = edge.clone().addScaledVector(r, -0.32).setY(hy);
    SET.reach2(mia, 'ArmL', side > 0 ? b : a); SET.reach2(mia, 'ArmR', side > 0 ? a : b);
    return L; };
  const SQ = { al: 0.15, lat: 0.05, ry: 0.45, lean: -0.9, tw: -0.15, roll: 0.15, hx: 0.25 };   // the squish layout (found by a search over Mia's place / lean / twist so both rigid arms reach his ears)
  SET.squishEars = (mia, dan, bed, k, t, o = {}) => { const L = lieIn(dan, bed, t, { face: o.df, pillow: o.pillow }), f = L.f, r = v3(-f.z, 0, f.x), side = o.side ?? 1;
    const foot = bed.p.clone().addScaledVector(f, -(bed.len ?? 3.2) * 0.5 + 0.1);
    const dc = CH[dan];
    if (o.duvet !== false) SET.duvet13(foot.clone().add(v3(0, 0.01, 0)), ryFacing(f), Math.max(0.5, L.c.clone().addScaledVector(f, 0.8 * dc.sc).sub(foot).dot(f)), 1, { w: o.duvetW ?? Math.min(bed.w ? bed.w - 0.06 : 1.84, 4.5 * dc.sc), h: (1.0 * dc.sc + 0.08) / 0.3 }); dc.g.updateMatrixWorld(true);
    const hm = dc.P.HeadMesh, hb = localBox(dc, 'Head'), hc = hb.getCenter(v3()), hs = hb.getSize(v3());
    const J = hm.parent, ear = s => J.localToWorld(v3(hc.x + s * (hs.x / 2 + 0.5 + 0.06 + 0.9 * (1 - k)), hc.y, hc.z));   // a hand's half width out from the side face
    // she stands at the bedside level with his head (a little toward the foot), leaning right over him
    const Q = Object.assign({ al: -0.25, lat: 0.3, ry: 0.25, lean: -0.62, tw: 0, hx: 0.15 }, SQ, o.q || {});
    const hw = hm.getWorldPosition(v3()), along = hw.clone().sub(bed.p).dot(f) + Q.al;
    const mp = bed.p.clone().addScaledVector(f, along).addScaledVector(r, side * (bedHW(bed, o) + Q.lat)).setY(bedFloor(bed, o));
    if (Q.sit) {   // sitting on the mattress edge, facing out (legs over the side), the torso twisted back toward him
      const seat = bed.p.clone().addScaledVector(f, along).addScaledVector(r, side * (bedHW(bed, o) - Q.lat)).setY(bed.p.y);
      SET.sitOn(mia, seat, ryFacing(r.clone().multiplyScalar(side)) + side * Q.ry, t, { face: faceOf(mia, o, 'happy') });
    } else E.S(mia, mp, ryFacing(r.clone().multiplyScalar(-side)) + side * Q.ry, { t, calm: true, face: faceOf(mia, o, 'happy'), nostance: true, ...(Q.cr ? { act: [[-99, 'crouch', { hold: Q.cr }]] } : {}) });
    rotJ(CH[mia], 'Torso', Q.lean, side * Q.tw, side * (Q.roll || 0)); headLevel(CH[mia], -side * Q.tw * 0.7, Q.hx); CH[mia].g.updateMatrixWorld(true);
    // which ear is nearer which hand: her left hand to the ear on her left
    // the NEAR ear (nearer her) gets the hand on that side; the FAR hand goes as far round the head toward the far ear as a rigid
    // arm reaches: along the arc from the far ear over the crown (head-local), the first point it lands on (miss < 0.05)
    CH[mia].g.updateMatrixWorld(true);
    const mc = CH[mia].P.Torso.getWorldPosition(v3()), eA = ear(-1), eB = ear(1), nearS = eA.distanceTo(mc) < eB.distanceTo(mc) ? -1 : 1;
    const nearE = ear(nearS), mr = rightOf(CH[mia].g.rotation.y), nearArm = nearE.clone().sub(mc).dot(mr) > 0 ? 'ArmL' : 'ArmR', farArm = nearArm === 'ArmL' ? 'ArmR' : 'ArmL';
    // (ArmL is the character's right-hand side in this rig: mr points to +x of the body = ArmL's side; checked by SET.hand)
    const off = 0.5 + 0.06 + 0.9 * (1 - k);
    const onArc = (arm, sgn) => { let best = null;   // sgn: which ear the arc starts at; th 0 = that ear, PI/2 = the crown
      for (let i = 0; i <= (o.arcMax ?? 8); i++) { const th = i / 8 * PI / 2, of2 = off * Math.cos(th) + (0.15 + 0.9 * (1 - k)) * Math.sin(th), X = J.localToWorld(v3(hc.x + sgn * Math.cos(th) * (hs.x / 2 + of2), hc.y + Math.sin(th) * (hs.y / 2 + of2), hc.z));
        SET.reach2(mia, arm, X); const m = SET.hand(mia, arm).distanceTo(X); if (!best || m < best.m - 1e-3) best = { m, X, i }; if (m < 0.05) break; }
      SET.reach2(mia, arm, best.X); return best; };
    const bn = onArc(nearArm, nearS), bf = onArc(farArm, -nearS);
    L.missNear = bn.m; L.missFar = bf.m; L.arcN = bn.i; L.arcF = bf.i; L.miss = Math.max(bn.m, bf.m);
    return L; };
  // ---- sit on a seat: the bottom of the thighs on the seat top
  // the under-thigh at the hip end of a leg block (the lowest of the 4 hip-end corners), world
  const seatPt = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y, z)); if (!lo || w.y < lo.y) lo = w; } return lo; };
  // the sole of a leg block (bottom centre), world
  SET.legEnd = (id, k = 'LegR') => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, c = bb.getCenter(v3());
    return m.localToWorld(v3(c.x, bb.min.y, c.z)); };
  // ---- sit on a seat: the under-thighs on the seat top, the hips over the seat centre (+ o.back)
  SET.sitOn = (id, seat, ry, t, o = {}) => { const ch = E.S(id, seat, ry, { t, sit: 1, calm: true, face: faceOf(id, o, 'normal'), nostance: true });
    if (o.lean) rotJ(ch, 'Torso', -o.lean); ch.g.updateMatrixWorld(true);
    const a = seatPt(ch, 'LegL'), b = seatPt(ch, 'LegR'), hip = a.clone().lerp(b, 0.5), y = Math.min(a.y, b.y);
    ch.g.position.y += seat.y - y + 0.005; const f = fwdOf(ry);
    ch.g.position.sub(hip.clone().sub(seat).setY(0)).addScaledVector(f, -(o.back ?? 0.0)); ch.g.updateMatrixWorld(true);
    if (o.headY !== undefined || o.headX !== undefined) headLevel(ch, o.headY ?? 0, o.headX ?? 0);
    return ch; };
  SET.stareContest = (a, b, tb, t, o = {}) => { const f = fwdOf(tb.ry), gap = tb.gap ?? 1.0, seatY = tb.seatY ?? (tb.p.y - 0.75);
    const sa = tb.p.clone().addScaledVector(f, -gap).setY(seatY), sb = tb.p.clone().addScaledVector(f, gap).setY(seatY);
    const A = SET.sitOn(a, sa, tb.ry, t, { face: o.fa ?? faceOf(a, {}, 'stare'), lean: o.leanA ?? 0.22, headX: 0.04 });
    const Bc = SET.sitOn(b, sb, tb.ry + PI, t + 0.7, { face: o.fb ?? faceOf(b, {}, 'stare'), lean: o.leanB ?? 0.22, headX: 0.04 });
    // forearms on the table: hands forward onto the top
    for (const [id, s] of [[a, 1], [b, -1]]) { const ch = CH[id], ry = ch.g.rotation.y, ff = fwdOf(ry), rr = rightOf(ry); ch.g.updateMatrixWorld(true);
      const tp = ch.P.Torso.getWorldPosition(v3()), y = tb.p.y + 0.12;
      SET.reach2(id, 'ArmL', tp.clone().addScaledVector(ff, 0.95).addScaledVector(rr, -0.35).setY(y)); SET.reach2(id, 'ArmR', tp.clone().addScaledVector(ff, 0.95).addScaledVector(rr, 0.35).setY(y)); }
    return { A, B: Bc }; };
  // ---- Mia walks into a guard (line 19). P: where he stands; dir: her walking direction; k 0..1 over the beat
  SET.crashInto = (mia, g, P, dir, k, t, o = {}) => { dir = dir.clone().setY(0).normalize(); const r = v3(-dir.z, 0, dir.x);
    const hit = 0.5, bump = sm(hit - 0.02, hit + 0.18, k), D = o.dur ?? 2.0, gc = CH[g];
    // the guard: facing her, stumbling back along dir on the hit (whoa clip), turning to follow her
    const gp = P.clone().addScaledVector(dir, 0.65 * bump);
    E.S(g, gp, ryFacing(dir.clone().negate()) + 0.5 * sm(hit, 1, k), { t, calm: true, face: faceOf(g, o, k < hit ? 'sus' : 'shock'), nostance: true,
      act: k >= hit ? [[t - (k - hit) * D, 'whoa', { s: 0.8 }]] : undefined });
    const swing = k < hit ? 0 : 0.7 * Math.exp(-(k - hit) * D * 1.6) * Math.sin((k - hit) * D * 7);
    SET.aim(g, 'ArmR', 0.35 + 0.5 * bump * (1 - sm(hit + 0.2, 0.9, k)), 0, 0.15);
    SET.lantern13(g, 'ArmR', { light: o.light ?? 7, swing });
    // Mia: walks along dir; before the hit her hands reach his chest; she side-steps round him after it
    const toHit = (hit - k) * D * 0.9, lat = 0.95 * sm(hit, hit + 0.3, k);
    const reachD = 0.45 * CH[g].sc / 0.45 + 0.9;   // her hands land on his chest
    const mp = P.clone().addScaledVector(dir, -reachD - toHit).addScaledVector(r, lat * (o.side ?? 1));
    SET.sleepwalk(mia, mp, ryFacing(dir), t, { dist: t * 0.9, face: o.mf });
    return { g: gc, mp }; };
  // ---- run
  SET.run13 = (id, A, B, k, t, o = {}) => { const ch = E.walk(id, A, B, k, t, { speed: o.speed ?? 14, face: faceOf(id, o, 'brave'), calm: true, nostance: true });
    return ch; };
  // ---- kick a post: lunge wind-up, the right leg straight out at the strike (k 0.5), the foot end on the post face
  SET.kickPost = (id, post, dir, k, t, o = {}) => { dir = dir.clone().setY(0).normalize(); const ch = CH[id];
    const ex = sm(0.15, 0.5, k) * (1 - sm(0.62, 0.95, k)), wind = sm(0, 0.3, k) * (1 - sm(0.3, 0.5, k));
    E.S(id, v3(0, 0, 0), ryFacing(dir), { t, calm: true, face: faceOf(id, o, 'brave'), nostance: true });
    SET.aim(id, 'LegR', -0.45 * wind + 1.35 * ex, 0, 0.05); SET.aim(id, 'LegL', -0.08 * ex, 0, -0.04);
    rotJ(ch, 'Torso', 0.22 * ex - 0.08 * wind); SET.aim(id, 'ArmL', 0.5 + 0.4 * ex, 0, -0.35); SET.aim(id, 'ArmR', -0.4 * ex + 0.2 * wind, 0, 0.3);
    headLevel(ch, 0, -0.15 * ex);
    // place: at the strike the foot end touches the post; else the body stands where the strike pose would put it
    ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true);
    const foot = SET.legEnd(id, 'LegR');
    // standing on the floor (o.floor) with the support foot down
    const lb = new THREE.Box3().setFromObject(partMesh(ch, 'LegL'));
    const pos = post.clone().sub(foot.clone().setY(0)).addScaledVector(dir, -0.04 - 0.35 * (1 - ex));
    pos.y = (o.floor ?? 0) - lb.min.y;
    ch.g.position.copy(pos); ch.g.updateMatrixWorld(true);
    return { ch, foot: SET.legEnd(id, 'LegR') }; };
  // ---- hug (cast12's rig)
  SET.hug13 = (big, small, p, ry, t, o = {}) => SET.hug(big, small, p, ry, t, { bf: 'cry_smile', sf: 'happy', ...o });
  // ---- idle extras by day / waking up
  SET.idle13 = (id, p, ry, t, o = {}) => { const st = o.stance ?? E.idHash(id + 'i') % 4, ch = CH[id];
    const act = o.act ? [[o.at ?? 0, o.act, o.ao || {}]] : undefined;
    E.S(id, p, ry, { t, calm: !o.live, face: faceOf(id, o, 'normal'), act, nostance: true });
    if (!o.act) { if (st === 1) { SET.aim(id, 'ArmL', 0.9, 0, 0.6); SET.aim(id, 'ArmR', 0.85, 0, -0.55); }   // arms crossed
      if (st === 2) { rotJ(ch, 'Torso', 0.04, 0.1); rotJ(ch, 'Head', 0, 0, 0.1); }
      if (st === 3) { rotJ(ch, 'ArmR', 0.2, 0, 0.1); rotJ(ch, 'LegR', -0.1, 0, 0.05); } }
    return ch; };

  // ---- reset hook state
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { const o = list[k]; if (o.isShovel) { for (const im of shIM) { im.setMatrixAt(k, _off); im.instanceMatrix.needsUpdate = true; } continue; } o.visible = !!o.isLight; o.position.copy(OFF); if (o.isLight) o.intensity = 0; } K.used[name] = 0; }
    for (const ws of Object.values(K.wax)) for (const w of ws) w.visible = true; };
  for (const l of K.pools.light) l.intensity = 0;
  return K;
}

// sets.js reset(E, t, i) calls this first every frame: every prop back in its pool, the pool lights off, wax back on
export function castReset(E) { if (K && K.reset) K.reset(); }
