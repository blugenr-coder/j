// s19 "Never Sit Down": THE CAST (cast part). Extends cast18.js (-> cast17 -> cast15 -> cast14 -> cast12 castSetup).
// sets.js: cast(E) calls cast19(E) INSTEAD of cast18(E) (cast19 makes the #19 extras, calls cast18, then dresses + extends);
// reset(E, t, i) calls castReset19(E) FIRST (instead of castReset18); after(E, t, i) calls castAfter19(E) (instead of castAfter18).
// EXTRAS gets CAST19_EXTRAS. Everything is a pure function of t (and of E.T, the story time, for the by-story-time defaults below):
// per-frame switches go back to their defaults in castReset19; pools are handed out in call order inside one frame.
//
// WHO (ids)   avatar          #19 look                                                                        height (x Daniel)
//   dan       av2_daniel      GLASSES on every face, blue hoodie, denim jeans, red sneakers (#18); his hair re-darkened
//                             (blue-black, low sheen) so it reads BLACK under the gold / night / sunrise looks        1.00 (2.23)
//   mia       av2_sophie x .76 yellow T-shirt + overall shorts (#18) + her BIG RED SATIN HAIR RIBBON (a bow at the crown-back) and
//                             two pigtails with RED ties until line 9 'gulp'; then her hair LOOSE (a chestnut bob, no pigtails,
//                             no ribbon); the CHAIR FLIPPER badge on her bib from line 36                                 0.78
//   dad       av2_dad         plaid + beard (#18) + the YELLOW HARD HAT (15 .. 18 'gulp', and from 34; 33 = SET.hatOnto), big
//                             brown WORK BOOTS (always), from line 33: CRUMBS + LINT on his shirt + MIA'S RIBBON tied on his head 1.22
//   mom       av2_mom         (#18); pajamas in the night run (31-35)
//   tman      av_crowd_26     THE TIRED MAN of the cold open (0-1): his own clothes, grey sneakers (one drops)            1.20
//   tchr      av_teacher      THE TEACHER: a green ARGYLE SWEATER VEST over a white shirt, her round glasses (13)        1.15
//   drv       av_crowd_10     THE BUS DRIVER: a light-blue uniform shirt with a patch, navy trousers, a navy PEAKED CAP  1.18
//   b1..b5    av_crowd_02/08/27/34/44  THE 1925 MARCHING BAND: red tunics with gold frogging + white cross belts, navy
//                             trousers with a gold stripe, black shoes, a red SHAKO with a white plume (hair hidden)     1.12-1.22
//   baker     av_lunchlady    (cast15) the white chef's jacket + the toque
//   gma       av_crowd_06     (cast18) Grandma: grey buns, the lavender cardigan; SET.broomSleep / SET.lieFlat
//   gpa       av_crowd_20     (cast15) the white-bearded old man: the old man with the heavy bags (line 2)
//   jog / pboy / mail          (cast18 / cast17) the jogger, a kid, THE MAILMAN FROM 1987 (his blue uniform, cap, mail bag)
//   v0..v35, t1..t6            townspeople. In the night run (story time line 31 .. line 36) by default in PAJAMAS (striped /
//                             checked flannel per person, long sleeves + trousers) + a floppy striped NIGHTCAP (hair hidden)
//
// FACES (short names; Daniel's dg_ versions automatic; src/faces_r19.py): 'yawn', 'offended', 'sigh', 'narrow', 'flat' (Nope.),
//   'pant', 'dazed', 'reflect' (the button eye in Daniel's glasses, 26), 'cheer' (Mia proud), 'doze' (asleep standing)
//   + #18 'grin' 'wow' 'lip' 'sideL/R' 'exhale' ... + #17 'huge' 'whisper' 'relief' ... + old 'fright' 'brave' 'happy' 'proud'
//   'tears' 'tired' 'tired2' 'sleep' 'scream' 'laugh'.
//   Daniel: scared 'fright' | 'huge', determined 'brave', whisper 'whisper', relieved 'relief', 'narrow', 'flat', 'pant', 'reflect'
//   Mia: happy 'happy' | 'grin', offended 'offended', sad 'tears' | 'lip', scared 'fright' | 'huge', proud 'cheer' | 'proud', 'yawn'
//
// DRESSING SWITCHES (THIS frame only; castReset19 puts the defaults back; unset = the by-story-time default above):
//   SET.miaLook(o)    o.hair 'ribbon' | 'loose'; o.badge true / false
//   SET.dad19(o)      o.hat (the hard hat on his head), o.ribbon (Mia's ribbon tied on his head), o.lint (crumbs + lint),
//                     o.boots (default true)
//   SET.pajamas(id, on)   the pajamas + nightcap on any townsperson for THIS frame (o: SET.pajamas(id, true, { cap: false }))
//
// PROPS (world, pooled; each returns the Object3D, already placed): pure placements, the caller gives the pose
//   SET.hatProp(p, ry, o)       Dad's hard hat lying on the floor at p (o.tip rad: tipped on its side), o.s scale (Dad's size)
//   SET.hatAt(P, Q, o)          the hat at a world pose (P its head-centre point, Q a quaternion) (held / in flight)
//   SET.bootProp(p, ry, o)      ONE work boot lying at p (o.side: on its side), Dad's size
//   SET.shoeProp(id, p, ry, o)  ONE of that person's sneakers lying at p (the tired man's: line 1), on its side
//   SET.bowProp(P, Q, o)        Mia's ribbon bow at a world pose (the tail sticking out of the stool's seam, line 9)
//   SET.broomProp(top, dir, o)  the broom: handle top at `top`, along `dir` (unit, top -> bristles)
//   SET.instrument(kind, P, Q, o)  'snare' | 'stickL' | 'stickR' | 'bass' | 'beater' | 'trumpet' | 'tuba' at a world pose
//   SET.dog19(p, ry, t, o)      the family dog (dog.glb) standing, tail wagging (o.wag), head turned (o.look rad), o.sleep (lying)
//
// POSE HELPERS (pure in t / k; gy = ground (x, z) -> y, default SET.gy; feet ON gy, nothing through anything):
//   SET.midSit(id, seat, ry, k, t, o)   THE HOOK: lowering onto a seat that is BEHIND (seat = the seat top centre, ry = the way he
//                                       faces): k 0 standing 0.35 in front .. 1 the butt ON the seat top (+ o.gap); knees bent,
//                                       arms forward for balance, face 'tired' -> 'yawn'. Returns { ch, butt (world), gap }
//   SET.yawn(id, p, ry, k, t, o)        the big stretch-yawn: k 0..1 arms up + out, head back, 'yawn'; o.dist + o.walk: walking
//   SET.jelly(id, p, ry, t, o)          JELLY LEGS: knees knocking (legs splay in / out at ~8 Hz), body dipping, arms out, 'pant';
//                                       o.k amplitude (1), o.dist walking (o.back: walking backwards), o.face
//   SET.catchUnder(big, small, seat, ry, k, t, o)  line 9: small lowers toward seat (midSit) and big (IN FRONT of her) catches her
//                                       by BOTH HANDS (her arms flung up to him, his straight, leaning back: R6 arms are too short to
//                                       reach under hers): k 0 .. 0.4 she sinks, 0.4 the grab, 1 held ONE INCH (o.gap 0.025) above
//                                       the cushion. Returns { gap, err, clash }
//   SET.flipSpin(id, c, ry, k, t, o)    Mia's happy two-handed FLIP: she faces the chair (c = the seat centre top), grips its two
//                                       sides (o.w half-width, o.h grip height below c), k 0..0.25 reach, 0.25..0.75 lift + SPIN
//                                       (PI about the grip axis), 0.75..1 set down + let go. Returns { ch, pivot, axis, angle,
//                                       lift, L, R } for the chairs part (rotate the chair about axis through pivot by angle)
//   SET.tug(dad, dan, mia, p, ry, k, t, o)  the 3-person TUG OF WAR (17): Dad at p facing ry (his right arm out to Daniel),
//                                       Daniel facing Dad pulling his wrist with both hands, Mia behind Daniel pulling his hoodie;
//                                       k = Dad's knees giving (0 .. 1). Returns { clash }
//   SET.kneesGive(id, p, ry, k, t, o)   the knees giving out (k 0 swaying standing .. 1 down on the knees), 'tired2'
//   SET.holdHat(id, p, ry, t, o)        the hat held to the chest in both hands, head bowed, 'tears'; o.floor: sitting on the
//                                       floor; returns { ch, P, Q } (place it: SET.hatAt(P, Q))
//   SET.hatOnto(small, big, k, t, o)    after big is posed: small reaches up and puts the hat on big's head (k 0 at her chest ..
//                                       1 on his head); returns { P, Q, on } (the hat is placed; at k 1 use SET.dad19({ hat: 1 }))
//   SET.sneak(id, p, ry, dist, t, o)    tiptoeing (cast17 SET.tiptoe), face 'whisper' / 'fright'
//   SET.backToBack(a, b, c, ry, t, o)   back to back at c (a faces ry, b the other way), the backs just touching, trembling,
//                                       heads turned (o.lookA / o.lookB rad), faces o.fa / o.fb. Returns { gap, clash }
//   SET.buckleHold(big, small, p, ry, k, t, o)  (25) small's knees buckle (k 0 .. 1 sinking, feet stay down); big right behind her
//                                       holds her up by the shoulders, his own legs shaking (jelly). Returns { err, clash }
//   SET.heave(id, grip, ry, k, t, o)    a team member pulling a Big Chair leg: both hands on the grip (world), leaning back, a heave
//                                       every o.per (0.9 s): k 0..1 the pull strength; o.leg [A, B]: the grip slides along the leg
//                                       to the height his arms reach (use it: R6 arms are short). Returns { ch, err, p }
//   SET.tumbleOut(id, A, B, k, t, o)    out of the Big Chair onto the cobbles: k 0..0.65 the arc A -> B (tumbling), 0.65..1 sitting
//                                       up dazed on the ground at B ('dazed')
//   SET.groupHug(dad, dan, mia, p, ry, t, o)  Dad kneeling at p, both kids hugging him (Mia on his left, Daniel on his right)
//   SET.sitFlat(id, top, ry, t, o)      sitting on the FLAT BOTTOM of an upside-down chair (top = the sitting surface centre),
//                                       leaning back relaxed, 'relief'; o.lap: { on: id } small sits on big's lap
//   SET.lieFlat(id, c, dir, y, t, o)    lying on the back on a surface at height y (the flipped couch), head toward dir, 'doze'
//   SET.asleepStand(id, p, ry, k, t, o) asleep standing at the table: swaying, 'doze'; k 0 upright .. 1 FACE IN THE PLATE at
//                                       o.plate (world: the potatoes top) - the bend solved so the face meets it
//   SET.broomSleep(id, p, ry, t, o)     Grandma asleep leaning on her broom (both hands on the handle top, chin on them); the broom
//                                       is placed; returns { ch, top, foot }
//   SET.foldArms(id, p, ry, t, o)       arms folded across the chest (the teacher); o.sigh (0..1 the head drops), o.wave (the right
//                                       hand flaps it off)
//   SET.point19(id, p, ry, X, t, o)     pointing the right arm at X (world), 'point' hand, face o.face ('scream')
//   SET.knuckles(id, p, ry, t, o)       cracking the knuckles: hands together in front of the chest, pushing out, 'grin'
//   SET.reachUp(id, p, ry, X, t, o)     standing (on a stool top: o.gy) on tiptoe reaching up for X with the right hand; o.twitch
//                                       = time of the stool twitch (a jolt + 'huge')
//   SET.leanSink(id, p, ry, y, t, o)    both hands on a rim at height y in front (the sink), panting
//   SET.standDrive(id, p, ry, wheel, t, o)  the bus driver STANDING at the wheel (wheel = centre, o.r radius, o.axis column dir)
//   SET.bandPlay(id, p, ry, kind, t, o) a band member with an instrument ('snare' | 'bass' | 'trumpet' | 'tuba'), playing; o.dist
//                                       marching (high knees), o.dazed (staggering, 'dazed'). The instrument is placed.
//   SET.showCoins(id, p, ry, t, o)      the right hand out, palm up (the coins) at chest height; returns the palm point
//   (+ cast18 SET.oneLeg = the class photo on one leg; SET.shout = "MIA, PUT IT BACK!"; SET.carryBags = Dad's bags; SET.waveBye;
//    SET.whisperSide; SET.run; SET.sitOn; SET.kneel; SET.hug; SET.tiptoe; SET.freeze ...)
import { cast18, castReset18, castAfter18, CAST18_EXTRAS } from './cast18.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST19_EXTRAS = [['tman', 'av_crowd_26'], ['tchr', 'av_teacher'], ['drv', 'av_crowd_10'],
  ['b1', 'av_crowd_02'], ['b2', 'av_crowd_08'], ['b3', 'av_crowd_27'], ['b4', 'av_crowd_34'], ['b5', 'av_crowd_44']];
const HEIGHTS = { tman: 1.2, tchr: 1.15, drv: 1.18, b1: 1.16, b2: 1.2, b3: 1.12, b4: 1.22, b5: 1.15 };
const BAND = ['b1', 'b2', 'b3', 'b4', 'b5'];

let GLB = null, DOG = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../assets/t19_cast.glb', import.meta.url).href); } catch (e) { console.warn('cast19: no t19_cast.glb', e && e.message); }
try { DOG = await new GLTFLoader().loadAsync(new URL('../../assets/dog.glb', import.meta.url).href); } catch (e) { console.warn('cast19: no dog.glb'); }
// (review 2) Dad's two paper GROCERY BAGS (t18_grocery): world18 made SET.bag18 in #18; world19 does not, so carryBags hugged nothing
let BAG = null;
try { BAG = await new GLTFLoader().loadAsync(new URL('../../assets/t18_grocery.glb', import.meta.url).href); } catch (e) { console.warn('cast19: no t18_grocery.glb'); }
const FACES19 = ['r19_yawn', 'r19_offended', 'r19_sigh', 'r19_narrow', 'r19_flat', 'r19_pant', 'r19_dazed', 'r19_reflect', 'r19_cheer', 'r19_doze'];
const SHORT19 = Object.fromEntries(FACES19.map(n => [n.slice(4), n]));
const IMGS = {};
await Promise.all([...FACES19, ...FACES19.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast19: face not loaded', n); } }));
let LETTER = null;   // (review 2) the 1987 letters' face (src/models/t19_cast.py letters1987 + textures/t19_letter1987.png)
try { LETTER = new Image(); LETTER.src = new URL('../../textures/t19_letter1987.png', import.meta.url).href; await LETTER.decode(); } catch (e) { LETTER = null; console.warn('cast19: no letter texture'); }
let BADGE = null;
try { BADGE = new Image(); BADGE.src = new URL('../../textures/t19_badge.png', import.meta.url).href; await BADGE.decode(); } catch (e) { BADGE = null; console.warn('cast19: no badge texture'); }

let K = null;

export function cast19(E) {
  const { THREE, PI, v3, CH, SET, AVMETA, makeChar } = E;
  // ------------------------------------------------------------------------------------------- 0 faces + the extras (before cast18)
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const [id, av] of CAST19_EXTRAS) if (!CH[id] && E.RBX[av]) makeChar(id, { av });
  const K18 = cast18(E);
  { const dIn = CH.dan.g.children[0];   // heights relative to Daniel (after castSetup's scales)
    for (const [id, r] of Object.entries(HEIGHTS)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT19[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT19[k] : k); }
  K = { E, used: {}, pools: {}, mia: {}, dad: {}, pj: {}, pjMaps: {}, caps: {}, hairs: {}, maps: {} };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const tilt = (ch, ry, pitch, roll = 0) => { ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(-pitch, ry, roll, 'YXZ')); };
  const GY = o => (o && o.gy) || SET.gy;
  const still = (id, p, ry, t, o, face) => E.S(id, p, ry, { t, face: o.face ?? face, calm: true, nostance: true, headY: o.headY, headX: o.headX });
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const node = n => GLB && GLB.scene.getObjectByName(n);
  const world = E.world, OFF = v3(0, -500, 0);
  const idH = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  const S = id => (CH[id] ? CH[id].sc / 0.407 : 1);   // a character's size relative to Daniel's rest scale (studs x 0.407 = world)
  const W = id => (CH[id] ? CH[id].sc : 0.407);        // world units per stud for that character
  const lowPt = (id, k) => { const B = SET.partBox(id, k); let lo = null; for (let i = 0; i < 8; i++) { const q = B.c.clone(); for (let a = 0; a < 3; a++) q.addScaledVector(B.ax[a], B.h[a] * ((i >> a) & 1 ? 1 : -1)); if (!lo || q.y < lo.y) lo = q; } return lo; };
  const story = () => (typeof E.T === 'number' ? E.T : 0);
  const lineAt = i => { try { return E.shotStart(i); } catch (e) { return 1e9; } };
  const wordAt = (i, w) => { try { const x = E.lineWordTime(i, w, 0); return x === null ? lineAt(i) : x; } catch (e) { return 1e9; } };

  // ------------------------------------------------------------------------------------------- 1 BODY PAINT (cast18's method)
  const PARTS = [['Torso', 'T'], ['Left_Arm', 'AL'], ['Right_Arm', 'AR'], ['Left_Leg', 'LL'], ['Right_Leg', 'LR']];
  const origMap = av => { let m = null; E.RBX[av].scene.traverse(n => { if (!m && n.isMesh && /_(Torso)$/.test(n.name) && n.material.map) m = n.material.map; }); return m; };
  const BM = {};
  const bodyMap = (ch, W2, H) => { const key = ch.o.av + W2 + 'x' + H; if (BM[key]) return BM[key]; const N = W2 * H, part = new Uint8Array(N), Y = new Uint8Array(N), X = new Uint8Array(N), Z = new Uint8Array(N), SD = new Uint8Array(N);
    ch.g.children[0].traverse(n => { if (!n.isMesh) return; const pi = PARTS.findIndex(([s]) => n.name.endsWith('_' + s)); if (pi < 0) return;
      const g = n.geometry, P = g.attributes.position, U = g.attributes.uv, Nn = g.attributes.normal; if (!U) return; g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(v3());
      const idx = g.index ? g.index.array : null, nt = idx ? idx.length / 3 : P.count / 3;
      for (let t = 0; t < nt; t++) { const ii = [0, 1, 2].map(j => idx ? idx[3 * t + j] : 3 * t + j);
        const uv = ii.map(i => [U.getX(i) * W2, U.getY(i) * H]);
        let nx = 0, ny = 0, nz = 0; for (const i of ii) { nx += Nn.getX(i); ny += Nn.getY(i); nz += Nn.getZ(i); }
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        const side = ay >= ax && ay >= az ? (ny > 0 ? 5 : 6) : az >= ax ? (nz < 0 ? 1 : 2) : (nx < 0 ? 3 : 4);
        const pos = ii.map(i => [(P.getX(i) - bb.min.x) / sz.x, (P.getY(i) - bb.min.y) / sz.y, (P.getZ(i) - bb.min.z) / sz.z]);
        const x0 = Math.max(0, Math.floor(Math.min(...uv.map(u => u[0])))), x1 = Math.min(W2 - 1, Math.ceil(Math.max(...uv.map(u => u[0]))));
        const y0 = Math.max(0, Math.floor(Math.min(...uv.map(u => u[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...uv.map(u => u[1]))));
        const [a, b, c] = uv, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-9) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5;
          const l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den, l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den, l3 = 1 - l1 - l2;
          if (l1 < -0.002 || l2 < -0.002 || l3 < -0.002) continue; const k = y * W2 + x; part[k] = pi + 1; SD[k] = side;
          X[k] = 255 * cl(l1 * pos[0][0] + l2 * pos[1][0] + l3 * pos[2][0]); Y[k] = 255 * cl(l1 * pos[0][1] + l2 * pos[1][1] + l3 * pos[2][1]); Z[k] = 255 * cl(l1 * pos[0][2] + l2 * pos[1][2] + l3 * pos[2][2]); } } });
    for (let it = 0; it < 3; it++) { const src = part.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W2 - 1; x++) { const k = y * W2 + x; if (src[k]) continue;
      for (const d of [1, -1, W2, -W2]) if (src[k + d]) { part[k] = src[k + d]; Y[k] = Y[k + d]; X[k] = X[k + d]; Z[k] = Z[k + d]; SD[k] = SD[k + d]; break; } } }
    return (BM[key] = { part, Y, X, Z, SD }); };
  const SIDES = ['', 'F', 'B', 'L', 'R', 'U', 'D'];
  const bodyMeshes = ch => { const L = []; ch.g.traverse(n => { if (n.isMesh && PARTS.some(([s]) => n.name.endsWith('_' + s))) L.push(n); }); return L; };
  const curMap = ch => { const m = bodyMeshes(ch)[0]; return m ? m.material.map : null; };
  const paintBody = (id, fn, o = {}) => { const ch = CH[id]; if (!ch) return null; const src = o.src || origMap(ch.o.av); if (!src || !src.image) { console.warn('cast19: no body map', id); return null; }
    const im = src.image, W2 = im.width, Hh = im.height, c = document.createElement('canvas'); c.width = W2; c.height = Hh; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, W2, Hh), px = D.data, M = bodyMap(ch, W2, Hh); const skin = ((AVMETA[ch.o.av] || {}).skin || [0.9, 0.75, 0.6]).map(v => v * 255);
    const q = { part: '', x: 0, y: 0, z: 0, side: '', rgb: [0, 0, 0], L: 0, skin, u: 0, v: 0 };
    for (let k = 0, n = W2 * Hh; k < n; k++) { if (!M.part[k]) continue; const i = 4 * k;
      q.part = PARTS[M.part[k] - 1][1]; q.x = M.X[k] / 255; q.y = M.Y[k] / 255; q.z = M.Z[k] / 255; q.side = SIDES[M.SD[k]]; q.rgb[0] = px[i]; q.rgb[1] = px[i + 1]; q.rgb[2] = px[i + 2];
      q.L = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; q.u = (k % W2) / W2; q.v = Math.floor(k / W2) / Hh;
      const r = fn(q); if (!r) continue; px[i] = cl(r[0], 0, 255); px[i + 1] = cl(r[1], 0, 255); px[i + 2] = cl(r[2], 0, 255); px[i + 3] = 255; }
    g.putImageData(D, 0, 0);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = src.flipY; tx.wrapS = src.wrapS; tx.wrapT = src.wrapT; tx.anisotropy = 4; tx.needsUpdate = true;
    if (o.apply !== false) for (const n of bodyMeshes(ch)) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; }
    return tx; };
  const setMap = (ch, tx) => { for (const n of bodyMeshes(ch)) if (n.material.map !== tx) { n.material.map = tx; n.material.needsUpdate = true; } };
  const across = q => q.side === 'F' || q.side === 'B' || q.side === 'U' || q.side === 'D' ? q.x : q.z;
  const nz = (a, b) => { const f = s => s - Math.floor(s); return f(Math.sin(a * 127.1 + b * 311.7) * 43758.5453); };
  const flat = (base, q, j = 0.04) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  // THE TEACHER: a green argyle sweater vest (V-neck) over a white shirt (long sleeves), charcoal trousers
  paintBody('tchr', q => {
    const SH = [246, 244, 238];
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'F' && q.y > 0.6 && Math.abs(a - 0.5) < 0.28 * (q.y - 0.6) / 0.4 + 0.02) { if (Math.abs(a - 0.5) < 0.05 && q.y < 0.95) return flat([150, 34, 44], q); return flat(SH, q, 0.02); }   // the V-neck: shirt + a red tie
      if (q.y < 0.07) return flat([46, 92, 64], q);   // the ribbed hem
      const u = a * 4, v = q.y * 5, du = Math.abs((u % 1) - 0.5), dv = Math.abs((v % 1) - 0.5);
      const dia = du + dv < 0.5, line = Math.abs(du - dv) < 0.03;
      if (line) return flat([232, 214, 150], q, 0.02);
      return flat(dia ? ((Math.floor(u) + Math.floor(v)) % 2 ? [60, 120, 82] : [92, 156, 108]) : [60, 120, 82], q, 0.03); }
    if (isArm(q)) return q.y < 0.06 ? flat([232, 230, 222], q) : flat(SH, q, 0.02);
    if (isLeg(q)) return flat([62, 62, 70], q, 0.05);
    return null; });
  // THE BUS DRIVER: a light-blue uniform shirt (short sleeves, a patch on the left chest, a black tie), navy trousers
  paintBody('drv', q => {
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'F' && Math.abs(a - 0.5) < 0.04 && q.y > 0.35) return flat([20, 22, 30], q);
      if (q.side === 'F' && q.y > 0.6 && q.y < 0.78 && a > 0.62 && a < 0.82) return flat(q.y > 0.7 ? [240, 190, 40] : [30, 50, 110], q);
      if (q.y < 0.1) return flat([28, 36, 66], q);
      return flat([150, 186, 224], q, 0.03); }
    if (isArm(q)) return q.y > 0.68 || q.side === 'U' ? flat([150, 186, 224], q, 0.03) : flat(q.skin, q, 0.015);
    if (isLeg(q)) return flat([30, 38, 70], q, 0.05);
    return null; });
  // THE 1925 BAND: a red tunic, gold frogging bars across the chest, white cross belts, a gold-buttoned front, a navy collar,
  // red sleeves with gold cuffs, navy trousers with a gold side stripe
  const BANDRED = [196, 24, 30], GOLD = [236, 186, 60], NAVY = [26, 30, 62];
  for (const id of BAND) paintBody(id, q => {
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'U') return flat(NAVY, q);
      if (q.y > 0.9) return flat(NAVY, q);
      if (q.y < 0.1 && q.y > 0.02) return flat([245, 245, 240], q, 0.02);   // the white belt
      if (q.side === 'F' || q.side === 'B') { const x1 = a, d1 = Math.abs((x1 - 0.5) - (q.y - 0.5) * 0.9), d2 = Math.abs((x1 - 0.5) + (q.y - 0.5) * 0.9);
        if ((d1 < 0.045 || d2 < 0.045) && q.y > 0.1) return flat([245, 245, 240], q, 0.02);   // cross belts
        if (q.side === 'F' && q.y > 0.3 && q.y < 0.86) { const bar = (q.y * 9) % 1; if (bar < 0.22 && Math.abs(a - 0.5) < 0.3) return flat(GOLD, q, 0.03);
          if (Math.abs(a - 0.5) < 0.035) return flat(GOLD, q); } }
      return flat(BANDRED, q, 0.04); }
    if (isArm(q)) { if (q.y < 0.1 && q.side !== 'U') return flat(GOLD, q, 0.03); if (q.y > 0.9) return flat(GOLD, q, 0.03); return flat(BANDRED, q, 0.04); }
    if (isLeg(q)) { if ((q.side === 'L' || q.side === 'R') && Math.abs(q.x - 0.5) < 0.09) return flat(GOLD, q, 0.03); return flat(NAVY, q, 0.05); }
    return null; });
  // PAJAMAS (lazily painted per person on the first frame they are asked for; a pure function of the id)
  const PJ_PAL = [[[120, 160, 230], [246, 246, 250]], [[236, 140, 170], [252, 236, 240]], [[96, 176, 128], [236, 246, 236]], [[200, 60, 60], [244, 220, 200]],
    [[160, 130, 210], [244, 240, 252]], [[250, 200, 90], [255, 248, 228]], [[70, 90, 150], [210, 220, 240]], [[90, 190, 200], [240, 252, 252]]];
  const pjMap = id => { if (K.pjMaps[id] !== undefined) return K.pjMaps[id]; const ch = CH[id]; if (!ch) return (K.pjMaps[id] = null);
    const h = idH(id), [A, B] = PJ_PAL[h % PJ_PAL.length], kind = (h >> 3) % 3;   // 0 stripes, 1 checks, 2 dots
    const fab = q => { const a = across(q), yy = q.side === 'U' ? q.z : q.y;
      if (kind === 0) return (Math.floor(a * 9) % 2 ? A : B);
      if (kind === 1) { const c = (Math.floor(a * 6) + Math.floor(yy * 8)) % 2; return c ? A : A.map((v, i) => v * 0.55 + B[i] * 0.45); }
      const fx = (a * 7) % 1 - 0.5, fy = (yy * 9) % 1 - 0.5; return Math.hypot(fx, fy) < 0.2 ? B : A; };
    const src = K.orig[id] || curMap(ch);
    const tx = paintBody(id, q => {
      if (q.part === 'T') { const a = across(q); if (q.side === 'F' && Math.abs(a - 0.5) < 0.03 && q.y > 0.2) return flat(B, q, 0.02);
        if (q.side === 'F' && Math.abs(a - 0.5) < 0.06 && Math.abs(((q.y * 5) % 1) - 0.5) < 0.12 && q.y > 0.2) return [250, 250, 250];
        if (q.y > 0.93 && q.side !== 'U') return flat(B, q, 0.02); return flat(fab(q), q, 0.035); }
      if (isArm(q)) return q.y < 0.07 && q.side !== 'U' ? flat(B, q, 0.02) : flat(fab(q), q, 0.035);
      if (isLeg(q)) return q.y < 0.07 && q.side !== 'D' ? flat(B, q, 0.02) : flat(fab(q), q, 0.035);
      return null; }, { apply: false, src });
    return (K.pjMaps[id] = tx); };
  // every person's clothes map as it is after cast18 (the pajama swap puts it back)
  K.orig = {}; for (const id of Object.keys(CH)) K.orig[id] = curMap(CH[id]);
  // DANIEL'S HAIR: blue-black, low sheen (under the gold / night / sunrise looks it read brown-red in #18)
  K.danHair = []; if (CH.dan) CH.dan.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && !/glass/i.test(n.name)) K.danHair.push(n); });
  for (const n of K.danHair) { const m = n.material = n.material.clone(); m.color.setRGB(0.34, 0.35, 0.42); if (m.roughness !== undefined) m.roughness = Math.max(0.85, m.roughness); if (m.metalness !== undefined) m.metalness = 0; if (m.emissive) m.emissive.set(0); m.needsUpdate = true; }

  // ------------------------------------------------------------------------------------------- 2 the bpy parts (attach)
  const rest = id => { const ch = CH[id]; if (!ch) return; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); ch.g.updateMatrixWorld(true); };
  // the bpy colours of these were authored as display (sRGB) values but exported as linear factors: they read washed out (the boots
  // tan, the hard hat pale): convert them back so the hat is safety yellow, the boots dark leather, the wood + gold rich
  const SRGB19 = /t19_(hardhat_yellow|boot_|lace_tan|wood|straw|broom_red|band_gold|brass|drum_rope|crumb)/;
  const fixMats = o => o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); n.material.side = THREE.DoubleSide; if (n.geometry.attributes.color) n.material.vertexColors = true;
    if (SRGB19.test(n.material.name) && !n.material.userData.lin19) { n.material.color.convertSRGBToLinear(); n.material.userData.lin19 = 1; } } });
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; rest(id); const inner = ch.g.children[0];
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    fixMats(o); o.visible = false; return o; };
  const fitLeg = (o, ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrix), sz = b.getSize(v3());
    o.position.set((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); o.scale.set(sz.x, sz.y / 2, sz.z); ch.P[k].add(o); };
  const headAcc = id => { const L = []; const ch = CH[id]; if (!ch) return L; ch.g.traverse(n => { if (n.isMesh && /Accessory|Hat|Hair|Cap/i.test(n.name) && !/glass|mustache|beard|Bag|Satchel/i.test(n.name) && n.visible && !/^(t19|mia_|dad_|Sock|Shoe|Hand)/.test(n.name)) {
    let p = n; let onHead = false; while (p) { if (p === ch.P.Head) { onHead = true; break; } p = p.parent; } if (onHead) L.push(n); } }); return L; };
  // MIA: the bow, the loose hair; the pigtail ties recoloured RED (the ribbon's colour); the badge on her bib
  const miaParts = { hair: null, tailL: null, tailR: null };
  if (CH.mia) { CH.mia.g.traverse(n => { if (n.name === 'mia_hair') miaParts.hair = n; if (n.name === 'mia_tailL') miaParts.tailL = n; if (n.name === 'mia_tailR') miaParts.tailR = n; });
    for (const tl of [miaParts.tailL, miaParts.tailR]) if (tl) tl.traverse(n => { if (n.isMesh && /tie/i.test(n.material.name)) { n.material = n.material.clone(); n.material.color.set(0xd2121c); n.material.roughness = 0.35; } });
    K.bow = attach('mia', 'mia_bow', 'Head'); K.loose = attach('mia', 'mia_loose', 'Head');
    K.badge = attach('mia', 'badge', 'Torso');
    if (K.badge) { // on the bib, upper left of her chest (her left = -X), the face out (+Y avatar front -> -Z in three after import)
      K.badge.position.set(0, 0, 0); K.badge.quaternion.identity(); K.badge.scale.setScalar(1); const s = 0.95;
      // the node is in its own space (origin = the badge centre, face +Y blender = -Z three): Torso joint space is studs Y-up, the
      // front -Z; the torso box front face at z -0.5 (local); place it on her left chest
      K.badge.position.set(-0.42, 0.42, -0.5 - 0.03); K.badge.scale.setScalar(s); }
    if (K.badge && BADGE) { const tx = new THREE.Texture(BADGE); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.flipY = false;
      // the bpy face UVs fill the atlas quarter u 0.01..0.49, v 0.51..0.99 (+X = the wearer's left = the viewer's left, +Y up = v 0.99):
      // map that quad onto the whole picture, upright and unmirrored
      tx.repeat.set(-1 / 0.48, -1 / 0.48); tx.offset.set(0.49 / 0.48, 0.99 / 0.48); tx.needsUpdate = true;
      K.badge.traverse(n => { if (n.isMesh && /badge_face/.test(n.material.name)) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; } }); } }
  // (review 2) THE MAILMAN FROM 1987: a big leather mail SATCHEL in front of his belly (the avatar's thin strap alone did not read)
  if (CH.mail) { K.mailbag = attach('mail', 'mailbag', 'Torso'); if (K.mailbag) K.mailbag.visible = true; }
  // DAD: the hard hat, the ribbon on his head, the lint, the work boots (his socks + sneakers hidden while they are on)
  if (CH.dad) { K.hat = attach('dad', 'hardhat', 'Head'); K.dribbon = attach('dad', 'dad_ribbon', 'Head'); K.lint = attach('dad', 'dad_lint', 'Torso');
    K.boots = []; const bsrc = node('workboot'); if (bsrc) for (const k of ['LegL', 'LegR']) { const b = bsrc.clone(true); fixMats(b); fitLeg(b, CH.dad, k); b.visible = false; b.name = 'Boot19'; K.boots.push(b); }
    K.dadFeet = []; CH.dad.g.traverse(n => { if (n.name === 'Sock17' || n.name === 'Shoe17') K.dadFeet.push(n); }); }
  // the driver's cap, the band's shakos (their hair hidden for good), the nightcaps on every townsperson
  for (const id of ['drv', ...BAND]) { const ch = CH[id]; if (!ch) continue; const hair = headAcc(id); for (const n of hair) n.visible = false; K.hairs[id] = hair;
    const c = attach(id, id === 'drv' ? 'peakcap' : 'shako', 'Head'); if (c) c.visible = true; K.caps[id] = c; }
  // black shoes for the band + the driver (cast17's sneaker recoloured)
  for (const id of ['drv', ...BAND]) { const ch = CH[id]; if (!ch) continue; ch.g.traverse(n => { if (n.name === 'Shoe17') n.traverse(m => { if (m.isMesh && /canvas/.test(m.material.name)) m.material.color.set(0x15151a); }); }); }
  const PJ_IDS = Object.keys(CH).filter(id => /^(v\d+|t[1-6])$/.test(id) || ['gma', 'mom', 'jog', 'pboy'].includes(id));
  K.ncap = {}; const NC_PAL = [[0x5b7fe0, 0xf6f6f2], [0xe46a96, 0xfbe6ee], [0x4fae78, 0xf0f8f0], [0xc83a3a, 0xf6e4d6], [0x8c6ad0, 0xf2eefa], [0xf0b842, 0xfff6e0]];
  for (const id of PJ_IDS) { const c = attach(id, 'nightcap', 'Head'); if (!c) continue; const [m1, m2] = NC_PAL[idH(id + 'n') % NC_PAL.length];
    c.traverse(n => { if (!n.isMesh) return; if (/nc_main/.test(n.material.name)) n.material.color.set(m1); else if (/nc_stripe/.test(n.material.name)) n.material.color.set(m2); else if (/nc_pom/.test(n.material.name)) n.material.color.set(0xfafaf6); });
    K.ncap[id] = c; K.hairs[id] = headAcc(id); }
  // Daniel's hair list (kept), Mia's (her new cap + tails are hers)

  // ------------------------------------------------------------------------------------------- 3 dressing switches
  SET.miaLook = (o = {}) => { Object.assign(K.mia, o); };
  SET.dad19 = (o = {}) => { Object.assign(K.dad, o); };
  SET.pajamas = (id, on, o = {}) => { K.pj[id] = { on: !!on, cap: o.cap ?? true }; };
  const applyDress = () => {
    const T = story();
    // Mia
    // s20 setup: the s19 by-story-time defaults (ribbon until 9 'gulp', badge from 36, Dad's hat 15-18 / 34+, ribbon + lint from 33,
    // pajamas 31-36) are OFF: s20 defaults = Mia's two pigtails (no bow, no badge), Dad plain, no pajamas. Set them per shot.
    const hair = K.mia.hair ?? 'pigtails', badge = K.mia.badge ?? false;
    if (K.bow) K.bow.visible = hair === 'ribbon'; if (K.loose) K.loose.visible = hair === 'loose';
    if (miaParts.hair) miaParts.hair.visible = hair !== 'loose'; for (const tl of [miaParts.tailL, miaParts.tailR]) if (tl) tl.visible = hair !== 'loose';
    if (K.badge) K.badge.visible = !!badge;
    // Dad
    const d = K.dad, after33 = false;
    const hat = d.hat ?? false;
    if (K.hat) K.hat.visible = !!hat; if (K.dribbon) K.dribbon.visible = !!(d.ribbon ?? after33); if (K.lint) K.lint.visible = !!(d.lint ?? after33);
    const boots = d.boots ?? false;  // s20 setup: Dad's s19 work boots off by default for (const b of K.boots || []) b.visible = boots; if (boots) for (const n of K.dadFeet || []) n.visible = false;
    // pajamas (+ nightcaps, the hair hidden under them)
    const night = false;
    for (const id of PJ_IDS) { const ch = CH[id]; if (!ch) continue; const s = K.pj[id], on = s ? s.on : night, cap = on && (s ? s.cap : true);
      if (on) { const tx = pjMap(id); if (tx) setMap(ch, tx); } else if (K.orig[id]) setMap(ch, K.orig[id]);
      if (K.ncap[id]) K.ncap[id].visible = cap; for (const n of K.hairs[id] || []) n.visible = !cap; }
    // s19 verify: under the SUNRISE look (fsun: low warm sun 0xffcf9a x3.1 on the faces, L33-L35, L37) the 0.34 tint still read
    // dark BROWN on Daniel's hair (L37 the whisper close-up): a darker blue-black there; every other look keeps 0.34.
    { const sun = /^fsun/.test(E.curLookName || ''), k = sun ? 0.07 : 0.34;
      for (const n of K.danHair) if (n.material.userData.k19 !== k) { n.material.color.setRGB(k, k + (sun ? 0.006 : 0.01), k + (sun ? 0.035 : 0.08)); n.material.userData.k19 = k; } } };
  K.applyDress = applyDress;
  K.undress = () => { K.mia = {}; K.dad = {}; K.pj = {}; };

  // ------------------------------------------------------------------------------------------- 4 pools (world props)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const DADW = W('dad');
  // a worn part as a prop: the node's mesh in the avatar's rest space -> a holder whose origin is at `pivot` (studs), scaled
  const asProp = (name, sc, pivot) => { const g = new THREE.Group(); g.name = name + '_prop19'; const src = node(name); if (!src) return g; const o = src.clone(true); fixMats(o);
    const h = new THREE.Group(); h.add(o); o.position.set(-pivot.x, -pivot.y, -pivot.z); h.scale.setScalar(sc); g.add(h); g.userData.h = h; return g; };
  // the hat: pivot = its rim centre (studs, three Y-up: the head space x, z (blender) -> x, y; blender y -> three -z)
  pool('hat', 3, () => asProp('hardhat', DADW, v3(0, 4.92, -0.05)));
  pool('boot', 2, () => { const g = new THREE.Group(); g.name = 'boot_prop19'; const src = node('workboot'); if (!src) return g; const o = src.clone(true); fixMats(o);
    // leg-box space -> world: Dad's leg block is 1 x 2 x 1 studs (x, y, z) -> scale (DADW, DADW, DADW) with y / 2 (the boot nodes are built for a 2-high box)
    o.scale.set(DADW, DADW, DADW); g.add(o); return g; });
  pool('shoe', 3, k => new THREE.Group());
  pool('bow', 2, () => asProp('mia_bow', W('mia'), v3(0, 5.12, 0.6)));
  pool('broom', 2, () => { const g = new THREE.Group(); g.name = 'broom_prop19'; const src = node('broom'); if (!src) return g; const o = src.clone(true); fixMats(o); o.scale.setScalar(W('gma') * 0.92); g.add(o); return g; });
  const INSTR = { snare: 'snare', stickL: 'snare_stickL', stickR: 'snare_stickR', bass: 'bassdrum', beater: 'bassdrum_beater', trumpet: 'trumpet', tuba: 'tuba' };
  for (const [k, n] of Object.entries(INSTR)) pool('i_' + k, k === 'trumpet' ? 3 : 2, () => { const g = new THREE.Group(); g.name = n + '_prop19'; const src = node(n); if (!src) return g; const o = src.clone(true); fixMats(o); o.scale.setScalar(0.407 * 1.16); g.add(o); return g; });
  // (review 2) the 1987 letters (held up by SET.mailman19): the face texture mapped onto the face UV island whatever the GLB packing
  pool('letters', 1, () => { const g = asProp('letters1987', W('mail') * 1.35, v3(0, 0, 0)); if (LETTER) g.traverse(n => { if (n.isMesh && /letter_face/.test(n.material.name) && n.geometry.attributes.uv) {
      const uv = n.geometry.attributes.uv; let u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9; for (let i = 0; i < uv.count; i++) { const u = uv.getX(i), w = uv.getY(i); u0 = Math.min(u0, u); u1 = Math.max(u1, u); w0 = Math.min(w0, w); w1 = Math.max(w1, w); }
      const tx = new THREE.Texture(LETTER); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; tx.flipY = false; tx.repeat.set(1 / (u1 - u0), 1 / (w1 - w0)); tx.offset.set(-u0 / (u1 - u0), -w0 / (w1 - w0)); tx.needsUpdate = true;
      n.material.map = tx; n.material.color.set(0xffffff); n.material.vertexColors = false; n.material.needsUpdate = true; } }); return g; });
  pool('dog', 2, () => { const g = new THREE.Group(); g.name = 'dog19'; if (!DOG) return g; const o = DOG.scene.clone(true); o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); g.add(o);
    g.userData.tail = o.getObjectByName('Tail'); g.userData.head = o.getObjectByName('Head'); if (g.userData.tail) g.userData.tq = g.userData.tail.quaternion.clone(); if (g.userData.head) g.userData.hq = g.userData.head.quaternion.clone(); return g; });
  SET.hatProp = (p, ry = 0, o = {}) => { const g = take('hat'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, 0, 'YXZ');
    if (o.tip) { g.rotation.set(0, ry, o.tip, 'YXZ'); } g.scale.setScalar(o.s ?? 1);
    // resting on its brim: the rim plane at the floor (+ the brim thickness); tipped: on its side (the brim edge + the dome touch)
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); g.position.y += p.y - b.min.y; return g; };
  SET.hatAt = (P, Q, o = {}) => { const g = take('hat'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q); g.scale.setScalar(o.s ?? 1); return g; };
  // (review 2) the dropped boot: the worn t19 workboot is built for the R6 leg block, so lying alone it read as a brown BOX; when the
  // chairs part's free-standing work boot (t19_gulp_boot: a real shaft + toe + sole) is loaded, the prop uses that one instead
  const gBoot = () => { if (K.gboots === undefined) { const g = E.G.t19_gulp_boot; K.gboots = g ? [0, 1].map(() => { const ob = g.scene.clone(true); ob.name = 'gboot19';
      ob.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); ob.visible = false; world.add(ob); return ob; }) : null; K.gbN = 0; }
    if (!K.gboots || K.gbN >= K.gboots.length) return null; const ob = K.gboots[K.gbN++]; ob.visible = true; return ob; };
  SET.bootProp = (p, ry = 0, o = {}) => { const gb = gBoot(); if (gb) { gb.position.copy(p); gb.rotation.set(0, ry, o.side ? PI / 2 * 0.96 : 0, 'YXZ'); gb.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(gb); gb.position.y += p.y - b.min.y; return gb; }
    const g = take('boot'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, o.side ? PI / 2 * 0.96 : 0, 'YXZ'); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g); g.position.y += p.y - b.min.y; return g; };
  SET.shoeProp = (id, p, ry = 0, o = {}) => { const g = take('shoe'); if (!g) return null; while (g.children.length) g.remove(g.children[0]);
    let src = null; const ch = CH[id]; if (ch) ch.g.traverse(n => { if (!src && n.name === 'Shoe17') src = n; }); if (!src) return g;
    const m = src.clone(true); m.visible = true; m.position.set(0, 0, 0); m.quaternion.identity(); const ws = src.getWorldScale(v3()); m.scale.copy(ws); m.traverse(n => { n.visible = true; });
    g.add(m); g.position.copy(p); g.rotation.set(0, ry, o.side === false ? 0 : PI / 2 * 0.94, 'YXZ'); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(g); g.position.y += p.y - b.min.y; return g; };
  SET.bowProp = (P, Q, o = {}) => { const g = take('bow'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(o.s ?? 1); return g; };
  SET.broomProp = (top, dir, o = {}) => { const g = take('broom'); if (!g) return null; g.position.copy(top); g.quaternion.setFromUnitVectors(v3(0, -1, 0), dir.clone().normalize());
    if (o.spin) g.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), o.spin)); return g; };
  SET.instrument = (kind, P, Q, o = {}) => { const g = take('i_' + kind); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q); g.scale.setScalar(o.s ?? 1); return g; };
  SET.dog19 = (p, ry = 0, t = 0, o = {}) => { const g = take('dog'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, 0); g.scale.setScalar(o.s ?? 1);
    const { tail, head, tq, hq } = g.userData;
    if (tail) tail.quaternion.copy(tq).multiply(_q.setFromEuler(_e.set(0, (o.wag ?? 1) * 0.6 * Math.sin(t * 13), 0)));
    if (head) head.quaternion.copy(hq).multiply(_q.setFromEuler(_e.set(0.08 * Math.sin(t * 1.3), o.look ?? 0.25 * Math.sin(t * 0.7), 0)));
    if (o.sleep) { g.rotation.set(0, ry, PI / 2 * 0.9); }
    g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g); g.position.y += p.y - b.min.y; return g; };

  // ------------------------------------------------------------------------------------------- 5 POSE HELPERS
  const armSph = (id, k) => SET.armSph(id, k);
  const hold = (id, L, R) => { if (SET.hands) SET.hands(id, L, R); };
  const torsoC = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.Torso.getWorldPosition(v3()); };
  // the torso's world box points: (u along its right, v up, w toward its back) in -1..1
  const torsoPt = (id, u, v, w) => { const B = SET.partBox(id, 'Torso'); const ch = CH[id]; const q = ch.P.Torso.getWorldQuaternion(new THREE.Quaternion());
    const R = v3(1, 0, 0).applyQuaternion(q), U = v3(0, 1, 0).applyQuaternion(q), Bk = v3(0, 0, 1).applyQuaternion(q);
    const ext = d => B.ax.reduce((m, a, i) => m + Math.abs(a.dot(d)) * B.h[i], 0);
    return B.c.clone().addScaledVector(R, u * ext(R)).addScaledVector(U, v * ext(U)).addScaledVector(Bk, w * ext(Bk)); };
  SET.torsoPt19 = torsoPt;
  // ---- THE HOOK: lowering onto a seat behind
  SET.midSit = (id, seat, ry, k, t, o = {}) => { const ch = CH[id], f = fwdOf(ry), gy = GY(o), kk = sm(0, 1, k), gap = o.gap ?? 0, lf = 0.12 + 0.3 * kk;
    // NB the Torso joint carries the legs: a forward lean lf of the torso swings the legs back by lf, so the legs get th + lf
    const pp = seat.clone().addScaledVector(f, (0.42 - 0.12 * kk) * S(id) + (o.fwd ?? 0)); pp.y = gy(pp.x, pp.z);
    const place = th => { const c0 = still(id, pp, ry, o.t0 ?? 0.4, o, kk > 0.55 ? 'yawn' : 'tired');
      rotJ(c0, 'Torso', -lf * Math.min(1, th / 0.6 + 0.2)); SET.aim(id, 'LegL', th + lf * Math.min(1, th / 0.6 + 0.2), 0, -0.05); SET.aim(id, 'LegR', th + lf * Math.min(1, th / 0.6 + 0.2), 0, 0.05);
      rotJ(c0, 'Head', 0.1 + 0.15 * kk);
      SET.aim(id, 'ArmL', 0.5 + 0.9 * kk, 0, -0.18); SET.aim(id, 'ArmR', 0.5 + 0.9 * kk, 0, 0.18);
      SET.groundFeet(id, gy); c0.g.updateMatrixWorld(true); return { c0, b: torsoPt(id, 0, -1, 0.7) }; };
    const goal = seat.y + gap, top = place(0).b.y, yk = top + (goal - top) * kk;
    let lo = 0, hi = 1.45; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (place(m).b.y > yk) lo = m; else hi = m; }
    const r = place((lo + hi) / 2);
    // slide (feet + all) so the butt is over the seat centre at k 1 (at k 0 he stands in front of it)
    const off = seat.clone().sub(r.b).setY(0); const along = off.dot(f); ch.g.position.addScaledVector(f, along * kk); ch.g.updateMatrixWorld(true);
    if (o.tremble) SET.tremble(id, o.tremble, t);
    const b = torsoPt(id, 0, -1, 0.7); return { ch, butt: b, gap: b.y - seat.y, th: (lo + hi) / 2 }; };

  // ---- the yawn
  SET.yawn = (id, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k);
    const ch = o.dist !== undefined ? E.S(id, p, ry, { t, walk: 0, dist: o.dist, amp: 0.55, calm: true, nostance: true, face: 'yawn' }) : still(id, p, ry, t, o, 'yawn');
    ch.setFace(kk > 0.25 ? 'yawn' : (o.face ?? 'tired'));
    SET.aim(id, 'ArmL', 2.7 * kk + (1 - kk) * 0.1, 0, -0.35 * kk); SET.aim(id, 'ArmR', 2.7 * kk + (1 - kk) * 0.1, 0, 0.35 * kk);
    rotJ(ch, 'Head', 0.32 * kk); rotJ(ch, 'Torso', 0.06 * kk); SET.groundFeet(id, GY(o)); hold(id, kk > 0.5 ? 'fist' : null, kk > 0.5 ? 'fist' : null);
    if (id === 'mia') SET.tails('mia', 0.1 * kk); return ch; };
  // ---- JELLY LEGS
  SET.jelly = (id, p, ry, t, o = {}) => { const a = o.k ?? 1, ph = idH(id) * 0.13, w = Math.sin(t * 8.2 * 2 * PI / 6.28 * 6.28 + ph), w2 = Math.sin(t * 11.3 + ph * 2);
    const walking = o.dist !== undefined;
    const ch = walking ? E.S(id, p, ry, { t, walk: 0, dist: o.dist * (o.back ? -1 : 1), amp: 0.45, calm: true, nostance: true, face: o.face ?? 'pant' }) : still(id, p, ry, t, o, 'pant');
    ch.setFace(o.face ?? 'pant');
    // the knees knock: the legs splay in / out (about the hip's forward axis), alternately; a dip of the body; arms out balancing
    rotJ(ch, 'LegL', 0.1 * a * w2, 0, -0.16 * a * w); rotJ(ch, 'LegR', -0.1 * a * w2, 0, -0.16 * a * w);
    rotJ(ch, 'Torso', -0.08 * a, 0, 0.05 * a * w);
    if (!walking || o.arms) { SET.aim(id, 'ArmL', 0.3 + 0.1 * w2, 0, -0.5 * a); SET.aim(id, 'ArmR', 0.3 - 0.1 * w2, 0, 0.5 * a); }
    SET.tremble(id, 0.02 * a, t); SET.groundFeet(id, GY(o)); return ch; };
  // ---- the catch an inch above the cushion
  // big holds small up under the arms: big at small's back, turned by `ang` (0 straight behind, + toward her right), facing her;
  // the distance is the nearest with no body / leg / head touching (arms excluded), big bends at the hips until both armpits are
  // in reach; small's arms are lifted out of the way (o.limp: limp, a little out)
  const holdUnder = (big, small, t, o = {}) => { const gy = GY(o), sCh = CH[small]; sCh.g.updateMatrixWorld(true);
    const ryS = o.ryS, fS = fwdOf(ryS), back = fS.clone().negate().applyAxisAngle(v3(0, 1, 0), -(o.ang ?? 0));
    SET.aim(small, 'ArmL', o.limp ? 0.25 : 0.45, 0, -0.5); SET.aim(small, 'ArmR', o.limp ? 0.25 : 0.45, 0, 0.5); sCh.g.updateMatrixWorld(true);
    const AL = torsoPt(small, -1.0, 0.55, 0.1), AR = torsoPt(small, 1.0, 0.55, 0.1), base = torsoC(small).setY(0);
    const ryB = ryFacing(back.clone().negate());
    let pB, th = 0;
    const put = (d, th2) => { pB = base.clone().addScaledVector(back, d); pB.y = gy(pB.x, pB.z); const c = o.jelly ? SET.jelly(big, pB, ryB, t, { k: o.jelly, face: o.bf ?? 'pant', gy: o.gy }) : still(big, pB, ryB, t, o, o.bf ?? 'scream');
      if (!o.jelly) SET.groundFeet(big, gy); if (th2) SET.bend(big, th2); return c; };
    const hit = () => SET.clash(big, small, { tol: 0.0 }).filter(c => !/Arm/.test(c.a) && !/Arm/.test(c.b)).length > 0;
    const reachE = () => { const a = armSph(big, 'ArmL'), b = armSph(big, 'ArmR'); return Math.max(a.O.distanceTo(AL) - a.Lh * 0.98, b.O.distanceTo(AR) - b.Lh * 0.98); };
    // the least bend th (0 .. 1.3) at which the distance d where the arms just reach is clear of her body (arms excluded)
    let d = 0.5 * S(big), found = false;
    for (let th2 = 0; th2 <= 1.3 && !found; th2 += 0.1) { th = th2; let lo = 0.05 * S(big), hi = 1.6 * S(big);
      put(lo, th); if (reachE() > 0) continue;
      for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; put(m, th); if (reachE() > 0) hi = m; else lo = m; }
      d = lo; put(d, th); if (!hit()) found = true; }
    if (!found) { for (let m = 0; m < 20 && hit(); m++) { d += 0.03 * S(big); put(d, th); } }
    SET.reach2(big, 'ArmL', AL); SET.reach2(big, 'ArmR', AR); hold(big, 'cup', 'cup');
    const err = Math.max(SET.hand(big, 'ArmL').distanceTo(AL), SET.hand(big, 'ArmR').distanceTo(AR));
    return { err, d, th }; };
  SET.holdUnder = holdUnder;
  SET.catchUnder = (big, small, seat, ry, k, t, o = {}) => { const kk = sm(0, 0.45, k), gap = o.gap ?? 0.025, gy = GY(o);
    // she sinks toward the seat (the butt stops one inch above it once he has her); R6 arms are too short to reach under hers from
    // the front without his head going through hers, so he CATCHES HER BY BOTH HANDS: her arms flung up-forward to him, his arms
    // straight to hers, leaning back (pulling)
    SET.midSit(small, seat, ry, 0.55 + 0.45 * kk, t, { face: k > 0.4 ? 'huge' : 'yawn', gap: gap + (1 - kk) * 0.12, gy: o.gy });
    const sch = CH[small]; sch.g.updateMatrixWorld(true); const b1 = torsoPt(small, 0, -1, 0.7); sch.g.position.y += Math.max(0, seat.y + gap - b1.y); sch.g.updateMatrixWorld(true);
    const w = sm(0.3, 0.45, k), up = o.up ?? 1.75;
    SET.aim(small, 'ArmL', 0.6 + (up - 0.6) * w, 0, -0.08); SET.aim(small, 'ArmR', 0.6 + (up - 0.6) * w, 0, 0.08); hold(small, 'open', 'open');
    const HL = SET.hand(small, 'ArmL'), HR = SET.hand(small, 'ArmR'), mid = HL.clone().lerp(HR, 0.5), fS = fwdOf(ry), ryB = ry + PI, lean = 0.32 * w;
    let d = 0.6, pB; const put = () => { pB = mid.clone().addScaledVector(fS, d).setY(0); pB.y = gy(pB.x, pB.z); still(big, pB, ryB, t, o, o.bf ?? 'scream'); SET.groundFeet(big, gy); SET.bend(big, lean);   // bent over her: his feet clear of her legs
      const a = armSph(big, 'ArmL'), b = armSph(big, 'ArmR'); return Math.max(a.O.distanceTo(HR) - a.Lh * 0.98, b.O.distanceTo(HL) - b.Lh * 0.98); };
    { let lo = 0.0, hi = 2.0 * S(big); for (let n = 0; n < 16; n++) { d = (lo + hi) / 2; if (put() > 0) hi = d; else lo = d; } d = lo; put(); }
    SET.reach2(big, 'ArmL', HR); SET.reach2(big, 'ArmR', HL); hold(big, 'fist', 'fist');
    if (w < 1) for (const arm of ['ArmL', 'ArmR']) { const J = CH[big].P[arm], q1 = J.quaternion.clone(); SET.aim(big, arm, 1.2, 0, arm === 'ArmL' ? -0.2 : 0.2); J.quaternion.slerp(q1, w); }
    if (small === 'mia') SET.tails('mia', 0.1);
    const err = Math.max(SET.hand(big, 'ArmL').distanceTo(HR), SET.hand(big, 'ArmR').distanceTo(HL)) * (w > 0.99 ? 1 : 0);
    return { gap: torsoPt(small, 0, -1, 0.7).y - seat.y, err, clash: o.check ? SET.clash(big, small, { tol: 0.01 }) : null }; };
  // ---- Mia's happy two-handed FLIP
  SET.flipSpin = (id, c, ry, k, t, o = {}) => { const ch = CH[id], f = fwdOf(ry), rt = rightOf(ry), gy = GY(o), sc = S(id);
    const w = o.w ?? 0.36, gh = o.h ?? 0.06, lift = (o.lift ?? 0.32) * sm(0.2, 0.4, k) * (1 - sm(0.72, 0.92, k));
    const ang = PI * sm(0.33, 0.7, k) * (o.dir ?? 1);
    const pivot = c.clone().add(v3(0, -gh + lift, 0)), L = pivot.clone().addScaledVector(rt, -w), R = pivot.clone().addScaledVector(rt, w);
    // she stands behind the chair (it is in front of her): the distance so the grips are comfortably within reach
    const dist0 = o.dist ?? (0.62 + w * 0.2) * sc;
    const pp = c.clone().addScaledVector(f, -dist0); pp.y = gy(pp.x, pp.z);
    const face = o.face ?? (k < 0.2 ? 'happy' : 'grin');
    let th = 0; const fit = th2 => { still(id, pp, ry, o.t0 ?? 0.3, o, face); SET.bend(id, th2); SET.groundFeet(id, gy); const a = armSph(id, 'ArmL'), b = armSph(id, 'ArmR'); return Math.max(a.O.distanceTo(L) - a.Lh * 0.98, b.O.distanceTo(R) - b.Lh * 0.98); };
    if (fit(0) > 0) { let lo = 0, hi = 1.1; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (fit(m) > 0) lo = m; else hi = m; } th = hi; }
    fit(th);
    const g = sm(0.0, 0.22, k) * (1 - sm(0.88, 1, k));   // the hands on the grips
    const qs = {}; for (const arm of ['ArmL', 'ArmR']) { SET.aim(id, arm, 0.25, 0, arm === 'ArmL' ? -0.12 : 0.12); qs[arm] = CH[id].P[arm].quaternion.clone(); }
    if (g > 0) { SET.reach2(id, 'ArmL', L); SET.reach2(id, 'ArmR', R); if (g < 1) for (const arm of ['ArmL', 'ArmR']) { const J = CH[id].P[arm], q1 = J.quaternion.clone(); J.quaternion.copy(qs[arm]).slerp(q1, g); } }
    hold(id, g > 0.5 ? 'cup' : 'open', g > 0.5 ? 'cup' : 'open');
    if (k > 0.3 && k < 0.75) rotJ(ch, 'Head', 0.12);
    if (id === 'mia') SET.tails('mia', 0.25 * Math.sin(PI * sm(0.3, 0.75, k)));
    return { ch, pivot, axis: rt.clone(), angle: ang, lift, L, R, err: Math.max(SET.hand(id, 'ArmL').distanceTo(L), SET.hand(id, 'ArmR').distanceTo(R)) * (g > 0.99 ? 1 : 0) }; };
  // ---- the knees giving out
  SET.kneesGive = (id, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k); const ch = SET.kneel(id, p, ry, kk, t, { face: o.face ?? (kk > 0.3 ? 'tired2' : 'tired'), arms: 'down', gy: o.gy });
    const sw = (1 - kk) * 0.06 * Math.sin(t * 1.9 + idH(id));
    tilt(ch, ry, 0.08 * kk + Math.abs(sw) * 0.5, sw); rotJ(ch, 'Head', -0.25 * kk - 0.1); SET.groundAll(id, GY(o)); return ch; };
  // ---- the 3-person tug of war
  SET.tug = (dad, dan, mia, p, ry, k, t, o = {}) => { const f = fwdOf(ry), rt = rightOf(ry), gy = GY(o), kk = sm(0, 1, k);
    // Dad: swaying, his right arm held out toward Daniel (pulled), knees giving
    const cd = kk > 0.02 ? SET.kneesGive(dad, p, ry, kk * 0.8, t, { gy: o.gy, face: 'tired2' }) : still(dad, p, ry, t, o, 'tired');
    if (kk <= 0.02) { tilt(cd, ry, 0.12 + 0.04 * Math.sin(t * 1.7), 0.05 * Math.sin(t * 1.3)); SET.groundFeet(dad, gy); }
    SET.aim(dad, 'ArmR', 1.35, 0, 0.1); SET.aim(dad, 'ArmL', 0.15, 0, -0.1); hold(dad, 'open', 'open');
    const wrist = SET.hand(dad, 'ArmR');
    // Daniel: facing Dad, leaning BACK (away from him), both hands on the wrist
    const lean = 0.32 + 0.05 * Math.sin(t * 5.1), ryD = ry + PI, fD = fwdOf(ryD);
    let dist = 1.25 * S(dan); let pd;
    const placeD = () => { pd = wrist.clone().addScaledVector(fD, -dist).setY(0); pd.addScaledVector(rt, 0.05); pd.y = gy(pd.x, pd.z);
      const c = still(dan, pd, ryD, t, o, o.df ?? 'scream'); tilt(c, ryD, -lean); SET.groundFeet(dan, gy);
      const a = armSph(dan, 'ArmL'), b = armSph(dan, 'ArmR'); return Math.max(a.O.distanceTo(wrist) - a.Lh * 0.97, b.O.distanceTo(wrist) - b.Lh * 0.97); };
    { let lo = 0.3 * S(dan), hi = 2.2 * S(dan); for (let n = 0; n < 16; n++) { dist = (lo + hi) / 2; if (placeD() > 0) hi = dist; else lo = dist; } dist = lo; placeD(); }
    const uR = rightOf(ryD); SET.reach2(dan, 'ArmL', wrist.clone().addScaledVector(uR, -0.06)); SET.reach2(dan, 'ArmR', wrist.clone().addScaledVector(uR, 0.06)); hold(dan, 'fist', 'fist');
    // Mia: behind Daniel, leaning back, both hands on the back of his hoodie (the torso back, waist high)
    const backL = torsoPt(dan, -0.45, -0.2, 1.3), backR = torsoPt(dan, 0.45, -0.2, 1.3);
    const leanM = 0.28 + 0.06 * Math.sin(t * 4.3 + 1); let dm = 0.85 * S(mia); let pm;
    const mid = backL.clone().lerp(backR, 0.5);
    const placeM = () => { pm = mid.clone().addScaledVector(fD, -dm).setY(0); pm.y = gy(pm.x, pm.z); const c = still(mia, pm, ryD, t, o, o.mf ?? 'fright'); tilt(c, ryD, -leanM); SET.groundFeet(mia, gy);
      const a = armSph(mia, 'ArmL'), b = armSph(mia, 'ArmR'); return Math.max(a.O.distanceTo(backL) - a.Lh * 0.97, b.O.distanceTo(backR) - b.Lh * 0.97); };
    { let lo = 0.2 * S(mia), hi = 1.8 * S(mia); for (let n = 0; n < 16; n++) { dm = (lo + hi) / 2; if (placeM() > 0) hi = dm; else lo = dm; } dm = lo; placeM(); }
    SET.reach2(mia, 'ArmL', backL); SET.reach2(mia, 'ArmR', backR); hold(mia, 'fist', 'fist'); SET.tails('mia', 0.2, { fwd: 0.2 });
    return { clash: o.check ? [...SET.clash(dan, dad, { tol: 0.01 }), ...SET.clash(mia, dan, { tol: 0.01 })] : null, pd, pm }; };
  // ---- holding Dad's hat
  SET.holdHat = (id, p, ry, t, o = {}) => { let ch;
    if (o.floor) { ch = SET.sitUp(id, p, ry, 1, t, { face: o.face ?? 'tears', gy: o.gy }); }
    else { ch = still(id, p, ry, t, o, 'tears'); SET.groundFeet(id, GY(o)); }
    ch.setFace(o.face ?? 'tears'); rotJ(ch, 'Head', -0.14);
    ch.g.updateMatrixWorld(true); const f = fwdOf(ry), sc = S(id);
    // the hat hugged low against her tummy (sitting: in her lap), so her face stays clear above its brim
    const P = torsoPt(id, 0, o.floor ? -0.75 : -0.45, -1).addScaledVector(f, 0.3 * sc * (o.hatS ?? 1));
    SET.reach2(id, 'ArmL', P.clone().addScaledVector(rightOf(ry), -0.32 * sc)); SET.reach2(id, 'ArmR', P.clone().addScaledVector(rightOf(ry), 0.32 * sc)); hold(id, 'cup', 'cup');
    // the hat held upright-ish against the chest, the brim toward her, tipped so its dome faces out
    const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(o.floor ? -0.35 : -1.1, ry, 0, 'YXZ'));
    const g = SET.hatAt(P.clone().addScaledVector(f, -0.05 * sc), Q); if (id === 'mia') SET.tails('mia', 0.05);
    return { ch, P, Q, hat: g }; };
  // ---- the hat back on Dad's head
  SET.hatOnto = (small, big, k, t, o = {}) => { const B = CH[big]; B.g.updateMatrixWorld(true); const kk = sm(0, 1, k);
    const hm = B.P.HeadMesh, on = hm.localToWorld(v3(0, 0.5, 0.0)), qOn = B.P.Head.getWorldQuaternion(new THREE.Quaternion());
    const s0 = torsoPt(small, 0, 0.5, -1).addScaledVector(fwdOf(CH[small].g.rotation.y), 0.25 * S(small));
    const P = kk < 1 ? s0.clone().lerp(on.clone().add(v3(0, 0.25 * S(big) * Math.sin(PI * kk), 0)), kk) : on;
    const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-1.0 * (1 - kk), 0, 0)).premultiply(qOn);
    if (kk < 0.999) { SET.reach2(small, 'ArmL', P.clone().addScaledVector(rightOf(CH[small].g.rotation.y), -0.25 * S(small))); SET.reach2(small, 'ArmR', P.clone().addScaledVector(rightOf(CH[small].g.rotation.y), 0.25 * S(small))); hold(small, 'cup', 'cup');
      // the prop: its rim centre at P (the asProp pivot = the rim centre) - lifted to the head's crown height on k 1
      const g = SET.hatAt(P, Q); return { P, Q, on: false, hat: g }; }
    SET.dad19({ hat: true }); return { P, Q, on: true }; };
  // ---- sneaking
  SET.sneak = (id, p, ry, dist, t, o = {}) => SET.tiptoe(id, p, ry, dist, t, { face: o.face ?? (id === 'dan' ? 'whisper' : 'fright'), ...o });
  // ---- back to back
  SET.backToBack = (a, b, c, ry, t, o = {}) => { const f = fwdOf(ry), gy = GY(o);
    let d = 0.9; const put = () => { const pa = c.clone().addScaledVector(f, d * 0.5); pa.y = gy(pa.x, pa.z); const pb = c.clone().addScaledVector(f, -d * 0.5); pb.y = gy(pb.x, pb.z);
      const A = still(a, pa, ry, t, o, o.fa ?? 'huge'), B2 = still(b, pb, ry + PI, t + 0.7, o, o.fb ?? 'fright');
      for (const [id, l] of [[a, o.lookA ?? 0.5], [b, o.lookB ?? -0.5]]) { rotJ(CH[id], 'Head', 0, l, 0); SET.aim(id, 'ArmL', 0.08, 0, -0.18); SET.aim(id, 'ArmR', 0.08, 0, 0.18); SET.tremble(id, o.tremble ?? 0.02, t); SET.groundFeet(id, gy); } };
    // close in until they touch: the largest d with a clash, + 5 mm
    let lo = 0.1, hi = 1.6; for (let n = 0; n < 16; n++) { d = (lo + hi) / 2; put(); if (SET.clash(a, b, { tol: 0.0 }).length) lo = d; else hi = d; }
    d = hi + 0.005; put(); if (b === 'mia' || a === 'mia') SET.tails('mia', 0.05);
    return { gap: d, clash: o.check ? SET.clash(a, b, { tol: 0.005 }) : null }; };
  // ---- the knees buckle, held up
  SET.buckleHold = (big, small, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k), gy = GY(o);
    // her: the knees go (a half kneel, sinking), held: she does not drop all the way
    const ps = p.clone(); ps.y = gy(ps.x, ps.z);
    const cs = SET.kneel(small, ps, ry, 0.32 * kk, t, { face: o.sf ?? 'fright', arms: 'down', gy: o.gy }); tilt(cs, ry, 0.04 * kk, 0.03 * Math.sin(t * 3)); SET.groundAll(small, gy);
    // him: right behind her, his own legs shaking, both hands on her shoulders holding her up (the shoulders' top back edge)
    const fS = fwdOf(ry), rt = rightOf(ry), SL = torsoPt(small, -1.0, 1.0, 0.9), SR = torsoPt(small, 1.0, 1.0, 0.9), mid = SL.clone().lerp(SR, 0.5);
    let d = 0.3, pB; const put = () => { pB = mid.clone().addScaledVector(fS, -d).setY(0); pB.y = gy(pB.x, pB.z); SET.jelly(big, pB, ry, t, { k: o.shake ?? 0.8, face: o.bf ?? 'pant', gy: o.gy, arms: false });
      const a = armSph(big, 'ArmL'), b = armSph(big, 'ArmR'); return Math.max(a.O.distanceTo(SL) - a.Lh * 0.98, b.O.distanceTo(SR) - b.Lh * 0.98); };
    { let lo = 0.0, hi = 1.5 * S(big); for (let n = 0; n < 16; n++) { d = (lo + hi) / 2; if (put() > 0) hi = d; else lo = d; } d = lo; put(); }
    // never into her: back off until the bodies are clear
    for (let n = 0; n < 15 && SET.clash(big, small, { tol: 0 }).filter(c => !/Arm/.test(c.a)).length; n++) { d += 0.02; put(); }
    SET.reach2(big, 'ArmL', SL); SET.reach2(big, 'ArmR', SR); hold(big, 'flat', 'flat');
    const r = { err: Math.max(SET.hand(big, 'ArmL').distanceTo(SL), SET.hand(big, 'ArmR').distanceTo(SR)) };
    if (small === 'mia') SET.tails('mia', 0.05);
    return { err: r.err, clash: o.check ? SET.clash(big, small, { tol: 0.01 }) : null }; };

  // ---- heaving on a Big Chair leg
  SET.heave = (id, grip0, ry, k, t, o = {}) => { const gy = GY(o), f = fwdOf(ry), rt = rightOf(ry), ph = idH(id) * 0.21, per = o.per ?? 0.9;
    const pulse = 0.5 + 0.5 * Math.sin(2 * PI * t / per + ph), lean = (0.08 + 0.2 * k) * (0.75 + 0.25 * pulse), hw = (o.w ?? 0.2) * S(id);
    let dist = 0.6 * S(id), pp, ch, gL, gR;
    // the pose at dist: leaning back, the front foot forward; the grip (o.leg: slid along the leg to shoulder height - 0.3)
    const put = () => { pp = grip0.clone().addScaledVector(f, -dist).setY(0); pp.y = gy(pp.x, pp.z); ch = still(id, pp, ry, t, o, o.face ?? 'brave'); tilt(ch, ry, -lean);
      SET.aim(id, 'LegL', 0.22 + lean, 0, -0.05); SET.aim(id, 'LegR', -0.05 + lean, 0, 0.05); SET.groundFeet(id, gy);
      const a = armSph(id, 'ArmL'), b = armSph(id, 'ArmR'); let grip = grip0;
      if (o.leg) { const [A, B] = o.leg, sh = (a.O.y + b.O.y) / 2 - 0.3 * S(id); grip = A.clone().lerp(B, cl((sh - A.y) / ((B.y - A.y) || 1e-6))); }
      gL = grip.clone().addScaledVector(rt, -hw); gR = grip.clone().addScaledVector(rt, hw);
      return Math.max(a.O.distanceTo(gL) - a.Lh * 0.97, b.O.distanceTo(gR) - b.Lh * 0.97); };
    { let lo = -0.25 * S(id), hi = 2.0 * S(id); for (let n = 0; n < 16; n++) { dist = (lo + hi) / 2; if (put() > 0) hi = dist; else lo = dist; } dist = lo; put(); }
    SET.reach2(id, 'ArmL', gL); SET.reach2(id, 'ArmR', gR); hold(id, 'fist', 'fist');
    return { ch, err: Math.max(SET.hand(id, 'ArmL').distanceTo(gL), SET.hand(id, 'ArmR').distanceTo(gR)), p: pp, grip: gL.clone().lerp(gR, 0.5) }; };
  // ---- tumbling out of the Big Chair
  SET.tumbleOut = (id, A, B, k, t, o = {}) => { const gy = GY(o);
    if (k < 0.65) { const u = k / 0.65, c = A.clone().lerp(B, u); c.y = A.y + (B.y + 0.7 * S(id) - A.y) * u + (o.arc ?? 1.6) * Math.sin(PI * u) * 0.5 + 0.0;
      const ch = SET.tumble(id, c, u * 1.2, { face: 'dazed', spin: o.spin ?? 3.0, ry: o.ry ?? ryFacing(B.clone().sub(A)), tilt: 0.6 + 2.2 * u });
      // never below the ground while flying
      ch.g.updateMatrixWorld(true); const lo = new THREE.Box3().setFromObject(ch.g).min.y, g0 = gy(c.x, c.z); if (lo < g0) { ch.g.position.y += g0 - lo; ch.g.updateMatrixWorld(true); } return ch; }
    const u = (k - 0.65) / 0.35, ry = o.ry2 ?? ryFacing(B.clone().sub(A)) + PI;
    const ch = SET.sitUp(id, B, ry, sm(0, 1, u), t, { face: 'dazed', gy: o.gy }); SET.tremble(id, 0.015, t); return ch; };
  // ---- the group hug
  SET.groupHug = (dad, dan, mia, p, ry, t, o = {}) => { const f = fwdOf(ry), rt = rightOf(ry), gy = GY(o);
    const cd = SET.kneel(dad, p, ry, 1, t, { face: o.df ?? 'cry_smile', arms: 'down', gy: o.gy }); SET.groundAll(dad, gy);
    const kids = [[mia, -1, o.mf ?? 'tears'], [dan, 1, o.nf ?? 'relief']], out = {};
    for (const [id, s, face] of kids) { let d = 0.75 * S(dad); let pk;
      const put = () => { pk = p.clone().addScaledVector(f, d).addScaledVector(rt, s * 0.42 * S(dad)); pk.y = gy(pk.x, pk.z);
        const ryK = ryFacing(torsoC(dad).sub(pk).setY(0)); still(id, pk, ryK, t + s, o, face); SET.groundFeet(id, gy);
        const back = torsoPt(dad, -s * 0.2, 0.6, 1.0), sh = torsoPt(dad, s * 1.0, 0.85, 0.3);
        SET.reach2(id, s < 0 ? 'ArmR' : 'ArmL', back); SET.reach2(id, s < 0 ? 'ArmL' : 'ArmR', sh); hold(id, 'cup', 'cup'); };
      put(); for (let n = 0; n < 14; n++) { if (!SET.clash(id, dad, { tol: 0.006 }).filter(c => !/Arm/.test(c.a)).length) break; d += 0.03; put(); }
      out[id] = pk; }
    // Dad's arms round both kids' backs
    // (review 2) round the kids' OUTER shoulders to their backs: the old target (the top of each kid's back, at neck height) sent
    // Dad's straight R6 arms through the kids' heads (clash 0.19-0.36). Each kid faces Dad, so the outer side is Mia's right (+u) /
    // Daniel's left (-u); the hands land on the shoulder blade, a little behind the back
    SET.reach2(dad, 'ArmL', torsoPt(mia, 1.15, 0.35, 0.95)); SET.reach2(dad, 'ArmR', torsoPt(dan, -1.15, 0.35, 0.95)); hold(dad, 'cup', 'cup');
    if (mia === 'mia') SET.tails('mia', 0.05);
    return { clash: o.check ? [...SET.clash(mia, dad, { tol: 0.006 }), ...SET.clash(dan, dad, { tol: 0.006 }), ...SET.clash(mia, dan, { tol: 0.006 })] : null, pos: out }; };
  // ---- sitting on the flat bottom of a flipped chair
  SET.sitFlat = (id, top, ry, t, o = {}) => { const ch = SET.sitOn(id, top, ry, t, { face: o.face ?? 'relief', lean: -(o.back ?? 0.12) });
    SET.aim(id, 'ArmL', 0.25, 0, -0.32); SET.aim(id, 'ArmR', 0.25, 0, 0.32); rotJ(ch, 'Head', 0.1);
    if (o.lap) { const sm2 = o.lap.on; const lp = torsoPt(id, 0, -1, -0.2).addScaledVector(fwdOf(ry), 0.25 * S(id)); SET.sitOn(sm2, lp, ry, t + 1, { face: o.lap.face ?? 'cheer' });
      SET.reach2(id, 'ArmL', torsoPt(sm2, -1.05, 0.0, 0)); SET.reach2(id, 'ArmR', torsoPt(sm2, 1.05, 0.0, 0)); if (sm2 === 'mia') SET.tails('mia', 0.05); }
    return ch; };
  // ---- lying on a surface
  SET.lieFlat = (id, c, dir, y, t, o = {}) => { const ch = SET.lieAlong(id, c, dir, t, { face: o.face ?? 'doze' }); ch.setFace(o.face ?? 'doze');
    const br = 0.01 * Math.sin(t * 1.7); ch.g.updateMatrixWorld(true); const lo = new THREE.Box3().setFromObject(CH[id].P.Torso).min.y; ch.g.position.y += y - lo + br * 0; ch.g.updateMatrixWorld(true);
    // the low points of the legs / head stay on the surface (none below it)
    let m = Infinity; for (const k of ['LegL', 'LegR', 'Torso']) m = Math.min(m, lowPt(id, k).y); ch.g.position.y += y + 0.004 - m; ch.g.updateMatrixWorld(true);
    if (o.armUp) SET.aim(id, 'ArmR', 2.6, 0, 0.3);
    return ch; };
  // ---- asleep standing (dinner)
  SET.asleepStand = (id, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k), gy = GY(o), sw = 0.05 * Math.sin(t * 1.4 + idH(id)) * (1 - kk);
    const put = th => { const ch = still(id, p, ry, t, o, 'doze'); ch.setFace('doze'); SET.bend(id, th); tilt(ch, ry, sw * 0.6, sw); SET.bend(id, 0); rotJ(ch, 'Head', -0.2 - 0.25 * kk);
      SET.aim(id, 'ArmL', 0.1 + 0.5 * kk, 0, -0.1); SET.aim(id, 'ArmR', 0.1 + 0.5 * kk, 0, 0.1); SET.groundFeet(id, gy); return ch; };
    let ch = put(0); if (kk > 0 && o.plate) { // the bend where the face (the head front, low) meets the plate
      const faceP = () => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.localToWorld(v3(0, -0.15, -0.6)); };
      let lo = 0, hi = 1.5; for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; ch = still(id, p, ry, t, o, 'doze'); ch.setFace('doze'); SET.bend(id, m * kk); rotJ(ch, 'Head', -0.45 * kk); SET.groundFeet(id, gy);
        if (faceP().y > o.plate.y + 0.02) lo = m; else hi = m; }
      ch = still(id, p, ry, t, o, 'doze'); ch.setFace('doze'); SET.bend(id, hi * kk); rotJ(ch, 'Head', -0.45 * kk); SET.aim(id, 'ArmL', 0.5, 0, -0.18); SET.aim(id, 'ArmR', 0.5, 0, 0.18); SET.groundFeet(id, gy); }
    return { ch, face: CH[id].P.HeadMesh.localToWorld(v3(0, -0.15, -0.6)) }; };
  // ---- Grandma asleep on her broom
  SET.broomSleep = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'doze'); ch.setFace(o.face ?? 'doze'); const gy = GY(o), f = fwdOf(ry), sc = S(id);
    const sw = 0.03 * Math.sin(t * 1.2 + 1); tilt(ch, ry, 0.12 + sw, 0.02); SET.groundFeet(id, gy); rotJ(ch, 'Head', -0.18);
    // the broom handle top just under her chin, a little forward; the bristles on the floor in front
    ch.g.updateMatrixWorld(true); const chin = CH[id].P.HeadMesh.localToWorld(v3(0, -0.62, -0.45));
    const top = chin.clone().addScaledVector(f, 0.2 * sc).add(v3(0, -0.12 * sc, 0)); const foot = p.clone().addScaledVector(f, 0.62 * sc); foot.y = gy(foot.x, foot.z);
    SET.reach2(id, 'ArmL', top.clone().add(v3(0, -0.03 * sc, 0)).addScaledVector(rightOf(ry), -0.07 * sc)); SET.reach2(id, 'ArmR', top.clone().add(v3(0, -0.1 * sc, 0)).addScaledVector(rightOf(ry), 0.07 * sc)); hold(id, 'fist', 'fist');
    const dir = foot.clone().sub(top), L0 = 4.66 * W(id) * 0.92;   // the broom (top -> bristle tips)
    const sTop = foot.clone().addScaledVector(dir.clone().normalize(), -L0);   // the broom's own length decides where its top is
    SET.broomProp(sTop, dir, { spin: ry });
    return { ch, top: sTop, foot }; };
  // ---- arms folded
  SET.foldArms = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, o.sigh ? 'sigh' : 'normal'); SET.groundFeet(id, GY(o));
    const sc = S(id), rt = rightOf(ry), f = fwdOf(ry);
    // each forearm-less R6 arm: the hand end in front of the chest on the OTHER side, one above the other (no arm through the other)
    const cL = torsoPt(id, 0.6, 0.05, -1).addScaledVector(f, 0.2 * sc), cR = torsoPt(id, -0.6, -0.12, -1).addScaledVector(f, 0.38 * sc);
    SET.reach2(id, 'ArmL', cL); if (o.wave) { const w = Math.sin(t * 9) * 0.35; SET.aim(id, 'ArmR', 1.5, 0, 0.6 + w); hold(id, 'fist', 'flat'); }
    else { SET.reach2(id, 'ArmR', cR); hold(id, 'fist', 'fist'); }
    if (o.sigh) rotJ(ch, 'Head', -0.22 * o.sigh, 0.1, 0); return ch; };
  // ---- pointing
  SET.point19 = (id, p, ry, X, t, o = {}) => { const ch = still(id, p, ry, t, o, 'scream'); SET.groundFeet(id, GY(o));
    SET.reach2(id, 'ArmR', X); hold(id, null, 'point'); SET.aim(id, 'ArmL', 0.35, 0, -0.25); return ch; };
  // ---- knuckle crack
  SET.knuckles = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'grin'); SET.groundFeet(id, GY(o)); const sc = S(id), f = fwdOf(ry), rt = rightOf(ry);
    const pump = 0.06 * sc * Math.max(0, Math.sin(t * 7)), c = torsoPt(id, 0, 0.35, -1).addScaledVector(f, (0.55 * sc + pump));
    SET.reach2(id, 'ArmL', c.clone().addScaledVector(rt, -0.07 * sc)); SET.reach2(id, 'ArmR', c.clone().addScaledVector(rt, 0.07 * sc)); hold(id, 'fist', 'fist');
    rotJ(ch, 'Head', -0.08); if (id === 'mia') SET.tails('mia', 0.08); return ch; };
  // ---- reaching up (on a stool)
  SET.reachUp = (id, p, ry, X, t, o = {}) => { const ch = still(id, p, ry, t, o, 'happy'); const gy = GY(o);
    const tw = o.twitch !== undefined ? sm(0, 0.04, t - o.twitch) * (1 - sm(0.12, 0.35, t - o.twitch)) : 0;
    SET.aim(id, 'LegL', -0.05, 0, -0.04); SET.aim(id, 'LegR', 0.05, 0, 0.04); SET.groundFeet(id, gy);
    ch.g.position.y += 0.03 * S(id) + 0.06 * tw * S(id); ch.g.updateMatrixWorld(true);   // up on her toes (+ the jolt)
    SET.reach2(id, 'ArmR', X); hold(id, 'open', 'five'); SET.aim(id, 'ArmL', 0.5 + 0.8 * tw, 0, -0.5 - 0.6 * tw);
    if (o.twitch !== undefined && t >= o.twitch) ch.setFace(o.face2 ?? 'huge');
    if (tw > 0) SET.tremble(id, 0.04 * tw, t);
    if (id === 'mia') SET.tails('mia', 0.1 + 0.3 * tw); return ch; };
  // ---- leaning on the sink
  SET.leanSink = (id, p, ry, y, t, o = {}) => { const ch = still(id, p, ry, t, o, 'pant'); const gy = GY(o); SET.bend(id, o.bend ?? 0.25); SET.groundFeet(id, gy);
    const f = fwdOf(ry); for (const arm of ['ArmL', 'ArmR']) SET.handOnPlane(id, arm, y, f.clone().addScaledVector(rightOf(ry), arm === 'ArmL' ? -0.2 : 0.2)); hold(id, 'flat', 'flat');
    const br = 0.04 * Math.sin(t * 6); rotJ(ch, 'Torso', br * 0.3); return ch; };
  // ---- the bus driver standing at the wheel
  SET.standDrive = (id, p, ry, wheel, t, o = {}) => { const ch = still(id, p, ry, t, o, 'doze'); SET.groundFeet(id, GY(o)); const rt = rightOf(ry), up = v3(0, 1, 0), r = o.r ?? 0.3, errs = [];
    const ax = (o.axis || fwdOf(ry).clone().multiplyScalar(-1).add(v3(0, 0.6, 0))).normalize(), u = v3().crossVectors(ax, rt).normalize();
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { const X = wheel.clone().addScaledVector(rt, s * r * 0.9).addScaledVector(u, r * 0.4); SET.reach2(id, arm, X); errs.push(SET.hand(id, arm).distanceTo(X)); }
    hold(id, 'fist', 'fist'); return { ch, err: Math.max(...errs) }; };
  // ---- the band
  // (review 2) the grocery bags when no world module made them (#19): the #18 API, { ob, pose({ p, yaw, tilt, o1, o2, s }) }, hidden every frame (K.reset)
  if (!SET.bag18 && BAG) { K.bags = [0, 1].map(() => { const b = BAG.scene.clone(true); b.name = 'bag19'; b.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); b.visible = false; world.add(b);
      const O1 = b.getObjectByName('Orange1'), O2 = b.getObjectByName('Orange2');
      return { ob: b, pose({ p, yaw = 0, tilt = 0, o1 = 1, o2 = 1, s = 1.4 } = {}) { b.visible = true; b.position.copy(p); b.rotation.set(tilt, yaw, 0); b.scale.setScalar(s); if (O1) O1.visible = !!o1; if (O2) O2.visible = !!o2; } }; });
    SET.bag18 = K.bags; }
  SET.bandPlay = (id, p, ry, kind, t, o = {}) => { const gy = GY(o), sc = S(id), f = fwdOf(ry), rt = rightOf(ry), Ws = W(id) / (0.407 * 1.16);
    let ch;
    if (o.dist !== undefined) { ch = E.S(id, p, ry, { t, walk: 0, dist: o.dist, amp: 0.8, calm: true, nostance: true, face: o.face ?? (o.dazed ? 'dazed' : 'happy') }); const ph = o.dist * 2.2;
      rotJ(ch, 'LegL', 0.35 * Math.max(0, Math.sin(ph)), 0, 0); rotJ(ch, 'LegR', 0.35 * Math.max(0, -Math.sin(ph)), 0, 0); }
    else ch = still(id, p, ry, t, o, o.dazed ? 'dazed' : 'happy');
    if (o.dazed) { tilt(ch, ry, 0.05, 0.1 * Math.sin(t * 2.3 + idH(id))); }
    SET.groundFeet(id, gy); ch.g.updateMatrixWorld(true);
    const tq = CH[id].P.Torso.getWorldQuaternion(new THREE.Quaternion()), tf = v3(0, 0, -1).applyQuaternion(tq), tr = v3(1, 0, 0).applyQuaternion(tq), tu = v3(0, 1, 0).applyQuaternion(tq);
    const basis = (x, y, z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    if (kind === 'snare') { // the drum hangs at the left hip, tilted, sticks in both fists beating on the head
      const c = torsoPt(id, -0.15, -0.75, -1).addScaledVector(tf, 0.42 * sc).addScaledVector(tu, -0.05 * sc);
      const Q = basis(tr, tu, tf.clone().negate()).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -PI / 2 + 0.3));
      SET.instrument('snare', c, Q, { s: Ws }); const top = c.clone().addScaledVector(tu, 0.17 * sc).addScaledVector(tf, 0.05 * sc);
      for (const [arm, s, kk] of [['ArmL', -1, 'stickL'], ['ArmR', 1, 'stickR']]) { const hit = Math.max(0, Math.sin(t * 12 + (s > 0 ? 0 : PI)));
        const H = top.clone().addScaledVector(tr, s * 0.32 * sc).addScaledVector(tf, -0.18 * sc).add(v3(0, (0.12 + 0.12 * hit) * sc, 0)); SET.reach2(id, arm, H); const h = SET.hand(id, arm);
        const tip = top.clone().addScaledVector(tr, s * 0.08 * sc).add(v3(0, 0.03 * sc + 0.08 * hit * sc, 0)), dir = tip.clone().sub(h).normalize();
        SET.instrument(kk, h, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), dir), { s: Ws }); }
      hold(id, 'fist', 'fist'); }
    else if (kind === 'bass') { const c = torsoPt(id, 0, -0.2, -1).addScaledVector(tf, 0.58 * sc);
      SET.instrument('bass', c, basis(tf.clone().negate(), tu, tr).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), PI / 2)), { s: Ws });
      const hit = Math.max(0, Math.sin(t * 6)); const side = c.clone().addScaledVector(tr, (0.75 + 0.12 * (1 - hit)) * sc).addScaledVector(tf, -0.1 * sc);
      SET.reach2(id, 'ArmR', side.clone().add(v3(0, -0.1 * sc, 0))); const h = SET.hand(id, 'ArmR');
      SET.instrument('beater', h, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), c.clone().addScaledVector(tr, 0.36 * sc).sub(h).normalize()), { s: Ws });
      SET.reach2(id, 'ArmL', c.clone().addScaledVector(tr, -0.8 * sc).add(v3(0, 0.25 * sc, 0))); hold(id, 'cup', 'fist'); }
    else if (kind === 'trumpet') { const m = SET.mouth17(id), sc2 = sc;
      const mp = m.p.clone().addScaledVector(m.f, 0.04 * sc2);   // the mouthpiece at the lips
      const ax = m.f.clone().add(v3(0, 0.12 + 0.06 * Math.sin(t * 2), 0)).normalize(); const xr = v3().crossVectors(ax, v3(0, 1, 0)).normalize(), up = v3().crossVectors(xr, ax).normalize();
      // the trumpet's +Y = the bell direction, the mouthpiece at its -Y 0.74 studs (scaled): origin = valves
      const c = mp.clone().addScaledVector(ax, 0.74 * 0.407 * 1.16 * Ws);
      // (review 2) the GLB is Y-up: the bell (blender +Y) is three -Z -> along ax; the old basis put the bell straight UP (a thin gold stick)
      const Q = basis(xr, up, ax.clone().negate());
      SET.instrument('trumpet', c, Q, { s: Ws }); SET.reach2(id, 'ArmR', c.clone().addScaledVector(up, -0.16 * sc2).addScaledVector(ax, 0.1 * sc2)); SET.reach2(id, 'ArmL', c.clone().addScaledVector(ax, 0.32 * sc2).addScaledVector(up, -0.2 * sc2)); hold(id, 'cup', 'claw'); }
    else if (kind === 'tuba') { const c = torsoPt(id, 0.15, 0.0, -1).addScaledVector(tf, 0.42 * sc);
      // (review 2) Y-up GLB: blender Z (the bell up) = three +Y -> tu, blender front +Y = three -Z -> tf (the old basis laid the tuba flat INTO his chest)
      SET.instrument('tuba', c, basis(tr, tu, tf.clone().negate()), { s: Ws });
      SET.reach2(id, 'ArmR', c.clone().addScaledVector(tr, 0.28 * sc).addScaledVector(tu, 0.05 * sc)); SET.reach2(id, 'ArmL', c.clone().addScaledVector(tr, -0.35 * sc).addScaledVector(tu, -0.15 * sc)); hold(id, 'claw', 'cup'); }
    return ch; };
  // ---- (review 2) THE MAILMAN FROM 1987: dazed, holding up his bundle of letters (the 1987 postmark toward the lens), the satchel worn
  SET.mailman19 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, o.face ?? 'dazed'); const gy = GY(o); SET.groundFeet(id, gy); const sc = S(id), f = fwdOf(ry), rt = rightOf(ry), up = v3(0, 1, 0);
    if (o.dazed ?? true) { tilt(ch, ry, 0.03, 0.06 * Math.sin(t * 2.1 + idH(id))); SET.groundFeet(id, gy); }
    const X = torsoPt(id, 0.5, 0.55, -1).addScaledVector(f, 0.5 * sc).addScaledVector(up, 0.1 * sc); SET.reach2(id, 'ArmR', X); SET.aim(id, 'ArmL', 0.15, 0, -0.12); hold(id, 'fist', 'open');
    const h = SET.hand(id, 'ArmR'), g = take('letters'); if (g) { g.position.copy(h).addScaledVector(up, 0.03 * sc).addScaledVector(f, 0.04 * sc);
      g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(rt, up, f.clone().negate())).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.25)); }
    return { ch, letters: g }; };
  // ---- the coins in the palm
  SET.showCoins = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'wow'); SET.groundFeet(id, GY(o)); const sc = S(id);
    const X = torsoPt(id, 0.4, 0.2, -1).addScaledVector(fwdOf(ry), 0.75 * sc); SET.reach2(id, 'ArmR', X); hold(id, 'open', 'cup'); SET.aim(id, 'ArmL', 0.1, 0, -0.1);
    const h = SET.hand(id, 'ArmR'); return { ch, palm: h.clone().add(v3(0, 0.03 * sc, 0)) }; };

  // ------------------------------------------------------------------------------------------- 6 reset
  K.reset = () => { for (const b of K.bags || []) b.ob.visible = false; for (const b of K.gboots || []) { b.visible = false; b.position.copy(OFF); } K.gbN = 0; for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; } K.used[name] = 0; }
    K.undress(); };
  K.reset();
  console.warn('cast19 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'dad', 'mom', 'tman', 'tchr', 'drv', ...BAND, 'gma', 'gpa', 'baker'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))),
    'parts', ['bow', 'loose', 'badge', 'hat', 'dribbon', 'lint'].filter(k => K[k]).join(','), 'boots', (K.boots || []).length, 'caps', Object.keys(K.caps).length, 'ncaps', Object.keys(K.ncap).length,
    'danHair', K.danHair.map(n => n.name + (n.material.map ? '(map)' : '')).join(','));
  return K;
}

export function castReset19(E) { if (K && K.reset) K.reset(); castReset18(E); }
export function castAfter19(E) { castAfter18(E); if (K && K.applyDress) K.applyDress(); }
