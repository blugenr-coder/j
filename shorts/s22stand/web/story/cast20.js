// s21 ("Never Stop Pushing") NOTE: the #20 by-story-time defaults (hoodie fits, forehead door, Kyle's knuckle) are OFF here (setup):
// Daniel wears his own hoodie ('fit') unless a shot switches it. The rest of this file is the #20 cast layer, unchanged.
// s20 "I Was Too Big For The Door": THE CAST (cast part). Extends cast19.js (-> cast18 -> cast17 -> cast15 -> cast14 -> cast12).
// sets.js: cast(E) calls cast20(E) INSTEAD of cast19(E); reset(E, t, i) calls castReset20(E) FIRST; after(E, t, i) calls
// castAfter20(E). EXTRAS gets CAST20_EXTRAS. Everything is a pure function of t (and of E.T, the story time, for the by-story-time
// defaults below); per-frame switches go back to their defaults in castReset20; pools are handed out in call order in one frame.
// Modelled parts: src/models/t20_cast.py -> assets/t20_cast.glb (the baggy hoodie, Kyle's spiky hair, thermos, marker, mop);
// faces: src/faces_r20.py -> faces/r20_* + dg_r20_*. Check sheet: web/test/cast20.js (TEST=cast20).
//
// WHO (ids)   avatar          #20 look                                                                     height (x Daniel)
//   dan       av2_daniel      GLASSES on every face (also when he grows: the face texture scales with him), DARK hair (cast19's
//                             blue-black, re-checked under the #20 looks), jeans, red sneakers; THE HOODIE in four fits:
//                             'baggy' (three sizes too big: sleeves a foot past his hands, hem mid-thigh; lines 9-22),
//                             'short' (the same hoodie, the sleeves now end at his WRISTS + the rig x 1.05; lines 23-31),
//                             'fit' (his normal hoodie: mid-grow), 'crop' (a CROP TOP: belly + forearms out; lines 32-37)
//                             + the MARKER DOOR drawn on his forehead (lines 15-22, fading) + the WET look (17)            1.00
//   v29 = KYLE  av_crowd_14     spiky RED hair (modelled), a BLACK T-shirt, jeans, a smirk. As a Brick: SET.role20('v29','brick')
//                             (the head bricks too, the hair stays); the cracked knuckles + gravel; a missing-knuckle variant   1.10
//   mom       av2_mom         her purple top + a cream APRON (pink trim, pocket, straps), the brown bun, her glasses            1.19
//   mayor     av2_mayor       the top hat + grey mustache (his own) + a red / gold mayoral SASH + a round BELLY (it jiggles)  1.30
//   mia       av2_sophie x .76 yellow + two pigtails (cast18/19), the big grin 'grin'                                           0.78
//   k1..k8    av_ben/dex/ivy/remy/skye/tess/zoe, av2_friend: the kids in the birthday line (all taller than Daniel)   1.04-1.12
//   v28..v35  the crowd kids (role kids: v28 / v30-v32 Brick, v33 Stilt, v34 Stretch, v35 Puff in the design)           1.03-1.1
//   tod       av_crowd_09 x .55: the TODDLER (line 5, off the balcony); lk1..lk3 the little kids (line 6, Puff floats them)
//   v0..v27, t1..t6, gma, gpa ...   townsfolk (adults); gma = the old woman of the carving (line 8)
//
// FACES (short names; Daniel's dg_ versions automatic): #20 'smirk' (Kyle), 'sheepish' (Daniel 35), 'amazed' (Kyle 32-33),
//   'friendly' (Kyle 36), 'yell' (Kyle 29-30), 'sad' (Daniel 13-15), 'snore' (Brick kids asleep 7)
//   + #19 'flat' 'narrow' 'doze' 'pant' 'cheer' ... + #18 'grin' (Mia's big grin) 'lip' 'wow' ... + 'fright' 'brave' 'huge' 'laugh'
//   Daniel: sad 'sad' | 'lip', determined 'brave', scared 'fright' | 'huge', sheepish grin 'sheepish'
//   Kyle: smirk 'smirk', scared 'fright', amazed 'amazed', friendly 'friendly', yelling 'yell'; Mia: big grin 'grin'
//
// DRESSING SWITCHES (THIS frame only; castReset20 puts the defaults back). Call them BEFORE posing Daniel (the 'short' rig scale):
//   SET.hoodie20(mode, o)      Daniel's fit: 'baggy' | 'short' | 'fit' | 'crop' (default by story time: < line 23 baggy, 23-31
//                              short, >= 32 crop; line 32 = the grow sets it from k). o.flap 0..1 the sleeve ends flapping (a run),
//                              o.rig (the line-23 x 1.05: default on with 'short')
//   SET.foreheadDoor20(k, o)           the marker door on his forehead: k opacity (default 1 for lines 15-18, fading to 0.45 by 22, 0 else),
//                              o.draw 0..1 = how much of it is drawn (line 15: the marker draws it), o.drip (wet: drips)
//   SET.wet20(id, k)           soaked (17-18): the clothes darker + shinier, hair darker, drips off the sleeves / hem / chin
//   SET.kyle20(o)              o.knuckle 'missing' (from line 30 'snapped' on: the default by story time) | 'whole'
//   SET.glasses20(on)          false = Daniel's face WITHOUT glasses (only during the line-11 bonk: they fly off, SET.glassesProp)
//   SET.role20(id, kind, o)    THE FOUR ROLE BODIES (after S(), before SET.groundFeet): 'brick' (red bricks over the body AND the
//                              head, the face kept, o.crack 0..1 = night 2 cracks), 'stilt' (green; legs o.leg m, default 8.4 =
//                              the hip at a roof; the shoes stay shoe-sized + green), 'stretch' (purple; arms = 10-segment chains,
//                              o.ext / o.extL / o.extR x the arm length; o.toL / o.toR (world) the hand ON that point; o.pathL /
//                              o.pathR [world points] the chain laid along a path: the knot), 'puff' (yellow ball torso o.ball 2.5
//                              x, o.float m up + o.bob (a float bob, uses o.t))
//   SET.roleFlash20(p, kind, k, o) the coloured transform flash at p (k 0 .. 1: a burst + sparkle ring + a point light; red /
//                              green / purple / yellow by kind; o.s size)
// PROPS (world, pooled, pure placements; each returns the Object3D):
//   SET.glassesProp(P, Q, o)   Daniel's glasses flying (the bonk), o.s scale (his size)
//   SET.mop20(P, Q, o)         the mop (origin = the handle top, the head toward local -Y): o.s
//   SET.marker20(P, Q, o)      the marker (origin the grip, +Y toward the nib)
//   SET.thermos20(P, Q, o)     the tiny thermos (origin its centre, +Y up)
//   SET.gravel20(P, t0, t, o)  a puff of brick GRAVEL from P at time t0 (chips fly out + fall + lie on SET.gy): o.n, o.s, o.dir
//   SET.drips20(P, t, o)       water drops falling from P (a stream of drips, pure in t), o.n, o.s
// POSE HELPERS (pure in t / k; gy = ground (x, z) -> y, default SET.gy; feet ON gy, nothing through anything). Most return { ch, ... }:
//   SET.walkThrough20(id, door, k, t, o)   through the arch: door = { p (the threshold centre on the step), ry (facing OUT) }; k 0
//                                       (o.back m behind, default 1.8) .. 1 (o.fwd m in front, 1.8); o.face
//   SET.bonk20(id, door, k, t, o)       Daniel walks in, BONKS on the top of the frame at k 0.5 (head snapped back, a stagger,
//                                       glasses fly up-forward: placed + returned), then steps through; o.face
//   SET.pointLaugh20(id, p, ry, X, t, o)  pointing at X + laughing (Kyle 13); o.mime: miming walking through a door instead
//   SET.laugh20(id, p, ry, t, o)        the crowd laugh: doubling over + back, bouncing shoulders, 'laugh'; o.k strength, o.belly
//   SET.patMop20(big, small, k, t, o)   the Mayor (big, already standing in front of small) pats small's head (k 0 .. 0.5) and
//                                       hands him the MOP (0.5 .. 1); returns { mop } (the mop is placed)
//   SET.drawForehead20(kid, dan, k, t, o)  kid (in front of Daniel) draws the door on his forehead with the marker: k = progress
//                                       (sets SET.foreheadDoor20(1, { draw: k })); the marker is placed
//   SET.hangFrom20(id, grip, ry, t, o)  hanging by the back of the collar from a world point (carried by the hood / plucked by two
//                                       giant fingers): legs dangle, arms hang + swing; o.kick (flailing), o.face
//   SET.hoodCarry20(puff, dan, p, ry, t, o)  the Puff girl floating at p (o.float) with Daniel hanging from her right hand by
//                                       the hood; o.pat (her left hand pats his head)
//   SET.momHoodie20(mom, dan, t, o)     (review 2) line 9: Mom behind Daniel (o.side -1 his left, o.back 0.5) holding the huge hoodie
//                                       up by its shoulders, beaming; call after posing Daniel
//   SET.splash20(id, A, B, k, t, o)     dropped from A into the fountain water at B (B.y = the water top): k 0 .. 0.35 the fall,
//                                       then sitting in the water (legs out, water to the chest), 'flat'; returns { hit (the
//                                       splash time in k), pos }
//   SET.mopping20(id, p, ry, t, o)      mopping the cobbles: both hands on the handle, the head swishing side to side ON the ground
//   SET.palmOn20(id, p, ry, X, n, t, o) the right palm flat on a surface point X (normal n toward him), leaning in, 'wow'
//   SET.digOut20(id, p, ry, k, t, o)    k 0 crouched low under the bags (head down) .. 1 standing, arms pushing up
//   SET.lookSleeves20(id, p, ry, t, o)  both forearms up in front, palms up, head down at the wrists, 'narrow'
//   SET.sprint20(id, p, ry, dist, t, o) the sprint (cast15 SET.run) + the baggy sleeves flapping; o.face (default 'brave')
//   SET.hideFountain20(id, p, ry, t, o) crouched behind the rim, hands on it (o.rim: the rim top y), o.peek 0..1 (up to see over)
//   SET.throw20(id, p, ry, k, t, o)     an overhand throw: k 0 .. 0.45 wind-up, 0.5 release, follow-through; o.armOnly (Kyle in the
//                                       fist: only his arm). Returns { hand, release (k) }
//   SET.sitCross20(id, p, ry, t, o)     sitting on the ground, legs crossed in front (shins crossed, one over the other), hands on
//                                       the knees; o.lean
//   SET.skip20(id, p, ry, dist, t, o)   skipping (Mia 37): the R6 'skip' clip + a little hop each step (both feet off the ground
//                                       for a moment: a real hop, not a float)
//   SET.grow20(id, p, ry, k, t, o)      THE GROW (32): k 0 .. 1 the scale 1 -> 25 (o.max), on tiptoe at the start (lifted by the
//                                       light), arms out; the hoodie baggy -> fit -> crop by k. Returns { s }
//   SET.shoulderRide20(rider, big, t, o)  Kyle sitting on giant Daniel's (big's) RIGHT shoulder, offering the thermos (o.offer
//                                       0..1); the thermos is placed. Returns { thermos }
//   SET.crackKnuckles20(id, p, ry, t, o)  (Kyle 10) the knuckle crack + GRAVEL off the brick knuckles at each crack (o.t0 list)
import { cast19, castReset19, castAfter19, CAST19_EXTRAS } from './cast19.js';
import { roles20 } from './m20/roles20.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST20_EXTRAS = [['mayor', 'av2_mayor'], ['k1', 'av_ben'], ['k2', 'av_dex'], ['k3', 'av_ivy'], ['k4', 'av_remy'], ['k5', 'av_skye'],
  ['k6', 'av_tess'], ['k7', 'av_zoe'], ['k8', 'av2_friend'], ['tod', 'av_crowd_09'], ['lk1', 'av_crowd_17'], ['lk2', 'av_crowd_24'], ['lk3', 'av_crowd_07']];
export { CAST19_EXTRAS };
const HEIGHTS = { mayor: 1.3, v29: 1.1, k1: 1.08, k2: 1.06, k3: 1.04, k4: 1.1, k5: 1.05, k6: 1.07, k7: 1.04, k8: 1.12,
  v28: 1.06, v30: 1.08, v31: 1.05, v32: 1.04, v33: 1.07, v34: 1.05, v35: 1.03, tod: 0.55, lk1: 0.68, lk2: 0.66, lk3: 0.7 };
const HAND_IDS = ['v29', 'mayor', 'k1', 'k2', 'k3', 'k4', 'k5', 'k6', 'k7', 'k8', 'tod', 'lk1', 'lk2', 'lk3', 'gma',
  ...Array.from({ length: 24 }, (_, j) => 'v' + (12 + j))];

let GLB = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../assets/t20_cast.glb', import.meta.url).href); } catch (e) { console.warn('cast20: no t20_cast.glb', e && e.message); }
const FACES20 = ['r20_smirk', 'r20_sheepish', 'r20_amazed', 'r20_friendly', 'r20_yell', 'r20_sad', 'r20_snore'];
const SHORT20 = Object.fromEntries(FACES20.map(n => [n.slice(4), n]));
const IMGS = {};
await Promise.all([...FACES20, ...FACES20.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast20: face not loaded', n); } }));

let K = null;
export function cast20(E) {
  const { THREE, PI, v3, CH, SET, AVMETA } = E;
  for (const [id, av] of CAST20_EXTRAS) if (!CH[id] && E.RBX[av]) E.makeChar(id, { av });
  const K19 = cast19(E);
  K = { E, sw: {}, used: {}, pools: {}, H20: {}, H20used: {}, brickMap: {}, wet: {} };
  // ------------------------------------------------------------------------------------------- 0 faces, heights
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT20[k] ? 'f_' + (ch.o.glasses && !K.noGlasses ? 'dg_' : '') + SHORT20[k] : k); }
  { const dIn = CH.dan.g.children[0];
    for (const [id, r] of Object.entries(HEIGHTS)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  K.danSc = CH.dan.g.children[0].scale.x;
  // bodyH: cast14 caches the heights it measured BEFORE these rescales (v28-v35 in cast15's log): measure the rescaled ones fresh
  { const inner = SET.bodyH, H20 = {}; const measure = id => { const ch = CH[id], g = ch.g, p0 = g.position.clone(), r0 = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
      if (ch.base) for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); }
      g.updateMatrixWorld(true); const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
      const pm = k => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
      const top = wb(pm('Head')).max.y, bot = Math.min(wb(pm('LegL')).min.y, wb(pm('LegR')).min.y); g.position.copy(p0); g.rotation.copy(r0); g.updateMatrixWorld(true); return top - bot; };
    for (const id of Object.keys(HEIGHTS)) if (CH[id]) H20[id] = measure(id);
    SET.bodyH = id => HEIGHTS[id] && CH[id] ? (H20[id] ?? (H20[id] = measure(id))) : inner(id); }
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const tilt = (ch, ry, pitch, roll = 0) => { ch.g.quaternion.setFromEuler(new THREE.Euler(-pitch, ry, roll, 'YXZ')); };
  const GY = o => (o && o.gy) || SET.gy;
  const still = (id, p, ry, t, o, face) => E.S(id, p, ry, { t, face: o.face ?? face, calm: true, nostance: true, headY: o.headY, headX: o.headX });
  const S = id => (CH[id] ? CH[id].sc / 0.407 : 1);
  const idH = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  const world = E.world, OFF = v3(0, -500, 0);
  const node = n => GLB && GLB.scene.getObjectByName(n);
  const story = () => (typeof E.T === 'number' ? E.T : 0);
  const STARTS = []; for (let i = 0; i < 60; i++) { let s = null; try { s = E.shotStart(i); } catch (e) { s = null; } if (typeof s !== 'number' || !isFinite(s)) break; STARTS.push(s); }
  const lineNow = () => { const T = story(); let k = 0; for (let i = 0; i < STARTS.length; i++) if (STARTS[i] <= T + 1e-6) k = i; return k; };
  K.lineNow = lineNow;
  const wordAt = (i, w) => { try { const x = E.lineWordTime(i, w, E.shotStart(i)); return x === null ? E.shotStart(i) : x; } catch (e) { return 1e9; } };
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const torsoPt = SET.torsoPt19;
  const hold = (id, L, R) => { if (SET.hands) SET.hands(id, L, R); };

  // ------------------------------------------------------------------------------------------- 1 hands for the #20 extras (cast17's)
  { const SHAPES = { open: { c: [0, 0, 0, 0], sp: 0.02, th: [0.15, 0.25] }, flat: { c: [0, 0, 0, 0], sp: 0.0, th: [0.0, 0.0] }, five: { c: [0, 0, 0, 0], sp: 0.2, th: [1.0, 0.0] },
      fist: { c: [1.5, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, point: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, claw: { c: [0.9, 0.95, 0.95, 0.9], sp: 0.2, th: [0.9, 0.7] },
      cup: { c: [0.6, 0.65, 0.65, 0.6], sp: 0.05, th: [0.7, 0.4] }, pinch: { c: [0.55, 0.6, 1.55, 1.5], sp: 0, th: [0.9, 0.5] }, two: { c: [0, 0, 1.55, 1.5], sp: 0.14, th: [0.25, 1.1] } };
    const skinOf = ch => { const m = AVMETA[ch.o.av] || { skin: [0.9, 0.75, 0.6] }; return new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace); };
    const capG = new THREE.CapsuleGeometry(0.09, 0.2, 4, 10), capT = new THREE.CapsuleGeometry(0.1, 0.16, 4, 10);
    const palmG = (() => { const s = new THREE.Shape(), w = 0.36, h = 0.5, r = 0.12; s.moveTo(-w + r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, r); s.quadraticCurveTo(-w, 0, -w + r, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -0.11); g.rotateX(PI); return g; })();
    const makeHand = (ch, side) => { const g = new THREE.Group(); g.name = 'Hand20' + side; const m = new THREE.MeshStandardMaterial({ color: skinOf(ch), roughness: 0.6 });
      const palm = new THREE.Mesh(palmG, m); palm.castShadow = true; g.add(palm); const fingers = [];
      for (let f = 0; f < 4; f++) { const base = new THREE.Group(); base.position.set((f - 1.5) * 0.17 * side, -0.52, 0); g.add(base); const len = [0.26, 0.29, 0.27, 0.21][f];
        const s1 = new THREE.Mesh(capG, m); s1.scale.set(1, len / 0.3, 1); s1.position.y = -len / 2; s1.castShadow = true; base.add(s1);
        const j2 = new THREE.Group(); j2.position.y = -len; base.add(j2); const s2 = new THREE.Mesh(capG, m); s2.scale.set(0.95, len * 0.85 / 0.3, 0.95); s2.position.y = -len * 0.42; s2.castShadow = true; j2.add(s2); fingers.push({ base, j2 }); }
      const tb = new THREE.Group(); tb.position.set(-0.3 * side, -0.12, -0.05); g.add(tb); const t1 = new THREE.Mesh(capT, m); t1.position.y = -0.13; tb.add(t1);
      const tj = new THREE.Group(); tj.position.y = -0.27; tb.add(tj); const t2 = new THREE.Mesh(capG, m); t2.scale.set(1, 0.7, 1); t2.position.y = -0.1; tj.add(t2);
      g.userData = { fingers, tb, tj, side, m }; g.visible = false; return g; };
    const shapeHand = (g, sh) => { const Sx = SHAPES[sh] || SHAPES.open, { fingers, tb, tj, side } = g.userData;
      fingers.forEach((f, i) => { const c = Sx.c[i]; f.base.rotation.set(c, 0, (i - 1.5) * Sx.sp * side); f.j2.rotation.set(c * 1.05, 0, 0); });
      tb.rotation.set(0.15 + Sx.th[1] * 0.6, 0, -side * (0.12 + Sx.th[0] * 0.9)); tj.rotation.set(Sx.th[1], 0, 0); };
    for (const id of HAND_IDS) { const ch = CH[id]; if (!ch) continue; K.H20[id] = {};
      for (const [arm, side] of [['ArmL', -1], ['ArmR', 1]]) { const h = makeHand(ch, side); h.position.set(0.5 * side, -1.5 + 0.35, 0); ch.P[arm].add(h); K.H20[id][arm] = h; } }
    const inner = SET.hands;
    SET.hands = (id, L, R, o = {}) => { K.H20used[id] = true; const hs = K.H20[id]; if (!hs) return inner(id, L, R, o);
      for (const [arm, sh, w] of [['ArmL', L, o.wL], ['ArmR', R, o.wR]]) { const h = hs[arm]; if (!sh) { h.visible = false; continue; } h.visible = true; shapeHand(h, sh); const [p, y, r] = w || [0, 0, 0]; h.rotation.set(p, y, r); } };
    const tipIn = SET.fingerTip; SET.fingerTip = (id, arm = 'ArmR', f = 0) => { const hs = K.H20[id]; if (!hs) return tipIn(id, arm, f); CH[id].g.updateMatrixWorld(true); return hs[arm].userData.fingers[f].j2.localToWorld(v3(0, -0.25, 0)); };
    K.handTint = (id, c) => { const hs = K.H20[id]; if (hs) for (const h of Object.values(hs)) h.userData.m.color.copy(c); }; }

  // ------------------------------------------------------------------------------------------- 2 body paint (cast19's method, own copy)
  const PARTS = [['Torso', 'T'], ['Left_Arm', 'AL'], ['Right_Arm', 'AR'], ['Left_Leg', 'LL'], ['Right_Leg', 'LR']];
  const bodyMeshes = ch => { const L = []; ch.g.traverse(n => { if (n.isMesh && PARTS.some(([s]) => n.name.endsWith('_' + s))) L.push(n); }); return L; };
  const curMap = ch => { const m = bodyMeshes(ch)[0]; return m ? m.material.map : null; };
  const BM = {};
  const bodyMap = (ch, W2, H) => { const key = ch.o.av + W2 + 'x' + H; if (BM[key]) return BM[key]; const N = W2 * H, part = new Uint8Array(N), Y = new Uint8Array(N), X = new Uint8Array(N), Z = new Uint8Array(N), SD = new Uint8Array(N);
    ch.g.children[0].traverse(n => { if (!n.isMesh) return; const pi = PARTS.findIndex(([s]) => n.name.endsWith('_' + s)); if (pi < 0) return;
      const g = n.geometry, P = g.attributes.position, U = g.attributes.uv, Nn = g.attributes.normal; if (!U) return; g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(v3());
      const idx = g.index ? g.index.array : null, nt = idx ? idx.length / 3 : P.count / 3;
      for (let t = 0; t < nt; t++) { const ii = [0, 1, 2].map(j => idx ? idx[3 * t + j] : 3 * t + j); const uv = ii.map(i => [U.getX(i) * W2, U.getY(i) * H]);
        let nx = 0, ny = 0, nz = 0; for (const i of ii) { nx += Nn.getX(i); ny += Nn.getY(i); nz += Nn.getZ(i); }
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz); const side = ay >= ax && ay >= az ? (ny > 0 ? 5 : 6) : az >= ax ? (nz < 0 ? 1 : 2) : (nx < 0 ? 3 : 4);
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
  const paintBody = (id, fn, o = {}) => { const ch = CH[id]; if (!ch) return null; const src = o.src || curMap(ch); if (!src || !src.image) { console.warn('cast20: no body map', id); return null; }
    const im = src.image, W2 = im.width, Hh = im.height, c = document.createElement('canvas'); c.width = W2; c.height = Hh; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, W2, Hh), px = D.data, M = bodyMap(ch, W2, Hh); const skin = ((AVMETA[ch.o.av] || {}).skin || [0.9, 0.75, 0.6]).map(v => Math.round(255 * v));
    const q = { part: '', x: 0, y: 0, z: 0, side: '', rgb: [0, 0, 0], skin, u: 0, v: 0 };
    for (let k = 0, n = W2 * Hh; k < n; k++) { if (!M.part[k]) continue; const i = 4 * k;
      q.part = PARTS[M.part[k] - 1][1]; q.x = M.X[k] / 255; q.y = M.Y[k] / 255; q.z = M.Z[k] / 255; q.side = SIDES[M.SD[k]]; q.rgb[0] = px[i]; q.rgb[1] = px[i + 1]; q.rgb[2] = px[i + 2];
      q.u = (k % W2) / W2; q.v = Math.floor(k / W2) / Hh; const r = fn(q); if (!r) continue; px[i] = cl(r[0], 0, 255); px[i + 1] = cl(r[1], 0, 255); px[i + 2] = cl(r[2], 0, 255); px[i + 3] = 255; }
    g.putImageData(D, 0, 0);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = src.flipY; tx.wrapS = src.wrapS; tx.wrapT = src.wrapT; tx.anisotropy = 4; tx.needsUpdate = true;
    if (o.apply !== false) for (const n of bodyMeshes(ch)) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; }
    return tx; };
  const setMap = (ch, tx) => { for (const n of bodyMeshes(ch)) if (n.material.map !== tx) { n.material.map = tx; n.material.needsUpdate = true; } };
  const across = q => q.side === 'F' || q.side === 'B' || q.side === 'U' || q.side === 'D' ? q.x : q.z;
  const nz = (a, b) => { const f = s => s - Math.floor(s); return f(Math.sin(a * 127.1 + b * 311.7) * 43758.5453); };
  const flat = (base, q, j = 0.04) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  // the cast19 pajama swap / dressing puts K19.orig back each frame: make OUR maps the originals for these people
  const own = (id, tx) => { if (tx && K19 && K19.orig) K19.orig[id] = tx; };
  // KYLE (v29): a black T-shirt (short sleeves, a grey collar rib), skin forearms, blue jeans
  const DENIM = [62, 92, 150];
  if (CH.v29) own('v29', paintBody('v29', q => {
    if (q.part === 'T') { if (q.side === 'U' && Math.hypot(q.x - 0.5, q.z - 0.5) < 0.2) return flat(q.skin, q, 0.01); if (q.y > 0.94 && q.side === 'F' && Math.abs(across(q) - 0.5) < 0.2) return flat([70, 70, 74], q, 0.02); return flat([24, 24, 27], q, 0.05); }
    if (isArm(q)) return q.y > 0.7 || q.side === 'U' ? flat([24, 24, 27], q, 0.05) : flat(q.skin, q, 0.012);
    if (isLeg(q)) { if (q.y < 0.1 && q.side !== 'U') return flat([40, 60, 104], q, 0.04); return flat(DENIM, q, 0.07); }
    return null; }));
  // MOM: a cream APRON over her top (bib + neck strap, a pink trim + pocket, the skirt to the knees on the leg fronts, waist ties)
  if (CH.mom) own('mom', paintBody('mom', q => {
    const AP = [246, 236, 214], TR = [232, 120, 150];
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'F') { const bib = Math.abs(a - 0.5) < 0.3 && q.y < 0.86, strap = q.y >= 0.86 && Math.abs(Math.abs(a - 0.5) - 0.24) < 0.05;
        if (bib || strap) { if (bib && (Math.abs(Math.abs(a - 0.5) - 0.28) < 0.022 || Math.abs(q.y - 0.84) < 0.02)) return flat(TR, q, 0.02);
          if (bib && Math.abs(a - 0.5) < 0.16 && q.y > 0.34 && q.y < 0.56) return Math.abs(q.y - 0.55) < 0.02 || Math.abs(Math.abs(a - 0.5) - 0.15) < 0.015 ? flat(TR, q, 0.02) : flat([238, 226, 202], q, 0.02);
          return flat(AP, q, 0.025); } }
      if (q.y > 0.06 && q.y < 0.13 && q.side !== 'U' && q.side !== 'D') return flat(TR, q, 0.02);   // the waist tie all round
      if (q.side === 'B' && q.y > 0.0 && q.y < 0.2 && Math.abs(a - 0.5) < 0.1) return flat(TR, q, 0.02);   // the bow knot behind
      return null; }
    if (isLeg(q) && q.side === 'F' && q.y > 0.4) return q.y < 0.46 ? flat(TR, q, 0.02) : flat(AP, q, 0.025);
    if (isLeg(q) && (q.side === 'L' || q.side === 'R') && q.y > 0.4) { const inner = (q.part === 'LL') === (q.side === 'R'); if (!inner && q.z < 0.2) return flat(AP, q, 0.025); }
    return null; }));
  // THE MAYOR: a red mayoral SASH with gold edges from his right shoulder to his left hip (front + back), a gold rosette
  if (CH.mayor) own('mayor', paintBody('mayor', q => {
    if (q.part !== 'T' || q.side === 'U' || q.side === 'D') return null; const a = q.side === 'B' ? 1 - across(q) : across(q);
    if (q.side === 'L' || q.side === 'R') { const d = q.side === 'R' ? Math.abs(q.y - 0.88) : Math.abs(q.y - 0.12); return d < 0.12 ? (d > 0.09 ? flat([236, 190, 70], q, 0.02) : flat([190, 22, 32], q, 0.03)) : null; }
    const line = (a - 0.5) * 0.9 + (q.y - 0.5) * (q.side === 'F' ? -1 : 1) * 0.0; const d = Math.abs((1 - a) * 0.8 + 0.1 - q.y);
    if (q.side === 'F' && Math.hypot(a - 0.33, q.y - 0.36) < 0.07) return Math.hypot(a - 0.33, q.y - 0.36) < 0.04 ? flat([250, 214, 90], q, 0.02) : flat([200, 150, 40], q, 0.03);
    return d < 0.13 ? (d > 0.1 ? flat([236, 190, 70], q, 0.02) : flat([190, 22, 32], q, 0.03)) : null; }));
  // DANIEL's maps: K.danFit (his hoodie as #18/#19: the FIT + the baggy shell colour), K.danCrop (the CROP TOP)
  K.danFit = curMap(CH.dan);
  K.danCrop = paintBody('dan', q => {
    if (q.part === 'T') { if (q.y < 0.3) { if (q.side === 'F' && Math.hypot(across(q) - 0.5, (q.y - 0.16) * 1.6) < 0.035) return flat(q.skin.map(c => c * 0.7), q, 0.01); return q.side === 'D' ? null : flat(q.skin, q, 0.012); }
      if (q.y < 0.37 && q.side !== 'U' && q.side !== 'D') return flat([36, 84, 170], q, 0.04); return null; }
    if (isArm(q)) { if (q.y < 0.5 && q.side !== 'U') return q.y > 0.45 ? flat([36, 84, 170], q, 0.04) : flat(q.skin, q, 0.012); return null; }
    return null; }, { apply: false, src: K.danFit });
  // the hoodie blue (the mean of his torso front) for the baggy shell
  K.hoodBlue = (() => { const im = K.danFit && K.danFit.image; const col = new THREE.Color(0x3a74c8); if (!im) return col; try { const c = document.createElement('canvas'); c.width = im.width; c.height = im.height;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0); const D = g.getImageData(0, 0, im.width, im.height).data, M = bodyMap(CH.dan, im.width, im.height); let r = 0, gg = 0, b = 0, n = 0;
      for (let k = 0; k < im.width * im.height; k++) if (M.part[k] === 1 && SIDES[M.SD[k]] === 'B' && M.Y[k] > 80 && M.Y[k] < 200) { r += D[4 * k]; gg += D[4 * k + 1]; b += D[4 * k + 2]; n++; }
      if (n) col.setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace); } catch (e) { } return col; })();

  // ------------------------------------------------------------------------------------------- 3 the bpy parts (attach to joints)
  const rest = id => { const ch = CH[id]; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); ch.g.scale.set(1, 1, 1); ch.g.updateMatrixWorld(true); };
  const fixMats = o => o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true;
    if (/^t20c_/.test(n.material.name) && !n.material.userData.lin20) { n.material.color.convertSRGBToLinear(); n.material.userData.lin20 = 1; } } });
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; rest(id); const inner = ch.g.children[0];
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    fixMats(o); o.visible = false; o.userData.q0 = o.quaternion.clone(); o.userData.s0 = o.scale.clone(); return o; };
  const HB = {};
  if (CH.dan) { HB.body = attach('dan', 'hb_body', 'Torso'); for (const q of ['FL', 'FR', 'BL', 'BR']) HB['hem' + q] = attach('dan', 'hb_hem' + q, 'Torso');
    HB.slL = attach('dan', 'hb_sleeveL', 'ArmL'); HB.slR = attach('dan', 'hb_sleeveR', 'ArmR');
    const blue = K.hoodBlue.clone(), rib = blue.clone().multiplyScalar(0.82);
    for (const o of Object.values(HB)) if (o) o.traverse(n => { if (!n.isMesh) return; if (/fleece/.test(n.material.name)) n.material.color.copy(blue); if (/t20c_rib/.test(n.material.name)) n.material.color.copy(rib); n.material.userData.c0 = n.material.color.clone(); n.material.userData.r0 = n.material.roughness; });
    // the sleeve ends flap (a run): per-vertex bend of the part below the wrist (pure in t); keep the rest positions
    for (const s of [HB.slL, HB.slR]) if (s) s.traverse(n => { if (n.isMesh) { n.geometry = n.geometry.clone(); n.userData.p0 = n.geometry.attributes.position.array.slice(); } });
    K.danParts = {}; for (const k of ['Torso', 'Left_Arm', 'Right_Arm']) K.danParts[k] = bodyMeshes(CH.dan).find(n => n.name.endsWith('_' + k)); }
  K.HB = HB;
  // Kyle's spiky red hair (his own messy hair hidden for good)
  if (CH.v29) { K.kyHair = attach('v29', 'ky_hair', 'Head'); if (K.kyHair) { K.kyHair.visible = true; CH.v29.g.traverse(n => { if (n.isMesh && /Messy|Hair|Accessory/i.test(n.name) && !/ky_|spike|cap/i.test(n.name)) n.visible = false; });
    // (review 2) cast19's per-frame dressing (applyDress: n.visible = !nightcap over its K.hairs list) turned the brown messy hair
    // back ON every frame: Kyle read brown-haired with red spikes poking through. Take his old hair out of that list.
    if (K19 && K19.hairs && K19.hairs.v29) K19.hairs.v29 = K19.hairs.v29.filter(n => /ky_|spike/i.test(n.name)); } }
  // THE MAYOR's BELLY: a round bulge on the torso front that carries the torso's own texture (shirt, tie, sash, jacket) via the
  // front face's UV rectangle; o.jiggle in SET.laugh20
  // local axes of a part mesh at rest: F (the avatar front, three -Z of the rig), U (up), R (its right) in the mesh's own space
  const localAxes = (id, m) => { rest(id); const inner = CH[id].g.children[0]; const qi = inner.getWorldQuaternion(new THREE.Quaternion()), qm = m.getWorldQuaternion(new THREE.Quaternion()).invert();
    const F = v3(0, 0, -1).applyQuaternion(qi).applyQuaternion(qm).normalize(), U = v3(0, 1, 0).applyQuaternion(qi).applyQuaternion(qm).normalize(); return { F, U, R: v3().crossVectors(F, U).normalize().negate() }; };
  if (CH.mayor) { const ch = CH.mayor, T = bodyMeshes(ch).find(n => n.name.endsWith('_Torso'));
    if (T) { const { F, U, R } = localAxes('mayor', T); const g = T.geometry, P = g.attributes.position, Uv = g.attributes.uv, Nn = g.attributes.normal;
      let fmax = -1e9, u0 = 1e9, u1 = -1e9, w0 = 1e9, w1 = -1e9, d0 = 1e9; const pv = v3(), nv = v3(), rows = [];
      for (let i = 0; i < P.count; i++) { pv.fromBufferAttribute(P, i); const f = pv.dot(F), r = pv.dot(R), u = pv.dot(U); fmax = Math.max(fmax, f); d0 = Math.min(d0, f); u0 = Math.min(u0, r); u1 = Math.max(u1, r); w0 = Math.min(w0, u); w1 = Math.max(w1, u);
        nv.fromBufferAttribute(Nn, i); if (nv.dot(F) > 0.9) rows.push([r, u, Uv.getX(i), Uv.getY(i)]); }
      const lsq = col => { let sxx = 0, sxy = 0, syy = 0, sx = 0, sy = 0, sxv = 0, syv = 0, sv = 0; const n = rows.length; for (const q of rows) { sxx += q[0] * q[0]; sxy += q[0] * q[1]; syy += q[1] * q[1]; sx += q[0]; sy += q[1]; sxv += q[0] * q[col]; syv += q[1] * q[col]; sv += q[col]; }
        return v3(sxv, syv, sv).applyMatrix3(new THREE.Matrix3().set(sxx, sxy, sx, sxy, syy, sy, sx, sy, n).invert()); };
      const fu = rows.length > 3 ? lsq(2) : null, fw = rows.length > 3 ? lsq(3) : null;
      const W = u1 - u0, H = w1 - w0, Dp = fmax - d0, cr = (u0 + u1) / 2, cu = w0 + H * 0.36, rx = W * 0.43, ry = H * 0.33, rz = Dp * 0.36;
      const geo = new THREE.SphereGeometry(1, 32, 20); const BP = geo.attributes.position, BU = geo.attributes.uv;
      for (let i = 0; i < BP.count; i++) { const x = BP.getX(i), y = BP.getY(i), z = Math.abs(BP.getZ(i)); const r = cr + x * rx, u = cu + y * ry, f = fmax - 0.03 * Dp + z * rz;
        const q = R.clone().multiplyScalar(r).addScaledVector(U, u).addScaledVector(F, f); BP.setXYZ(i, q.x, q.y, q.z); if (fu) BU.setXY(i, fu.x * r + fu.y * u + fu.z, fw.x * r + fw.y * u + fw.z); }
      geo.computeVertexNormals(); const belly = new THREE.Mesh(geo, T.material); belly.name = 'MayorBelly20'; belly.castShadow = belly.receiveShadow = true;
      belly.position.copy(T.position); belly.quaternion.copy(T.quaternion); belly.scale.copy(T.scale); T.parent.add(belly); K.belly = belly; K.bellyS = belly.scale.clone(); K.bellyFit = !!fu; } }
  // the props: a pool (cloned from the GLB)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const prop = (name, sc) => () => { const g = new THREE.Group(); g.name = name + '_p20'; const src = node(name); if (!src) return g; const o = src.clone(true); fixMats(o); o.position.set(0, 0, 0); const h = new THREE.Group(); h.add(o); h.scale.setScalar(sc); g.add(h); return g; };
  const DW = CH.dan ? CH.dan.sc : 0.33;   // world per stud (Daniel)
  pool('mop', 2, prop('mop', DW * 1.0)); pool('marker', 2, prop('marker', DW)); pool('thermos', 2, prop('thermos', DW * 1.1));
  SET.mop20 = (P, Q, o = {}) => { const g = take('mop'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(o.s ?? 1); return g; };
  SET.marker20 = (P, Q, o = {}) => { const g = take('marker'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(o.s ?? 1); return g; };
  SET.thermos20 = (P, Q, o = {}) => { const g = take('thermos'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(o.s ?? 1); return g; };
  // Daniel's GLASSES as a prop (they fly off at the bonk): two round black rims + lenses, the bridge, the temples (three.js)
  pool('glasses', 1, () => { const g = new THREE.Group(); g.name = 'glasses20'; const m = new THREE.MeshStandardMaterial({ color: 0x141416, roughness: 0.4 });
    const lens = new THREE.MeshStandardMaterial({ color: 0xdfe8f0, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.35 }); const s = DW;
    for (const sx of [-1, 1]) { const rim = new THREE.Mesh(new THREE.TorusGeometry(0.2 * s, 0.03 * s, 8, 28), m); rim.position.x = sx * 0.25 * s; rim.scale.y = 0.9; g.add(rim);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.19 * s, 24), lens); l.position.copy(rim.position); g.add(l);
      const tmp = new THREE.Mesh(new THREE.BoxGeometry(0.03 * s, 0.03 * s, 0.62 * s), m); tmp.position.set(sx * 0.45 * s, 0.02 * s, 0.3 * s); g.add(tmp);
      const ear = new THREE.Mesh(new THREE.BoxGeometry(0.03 * s, 0.12 * s, 0.03 * s), m); ear.position.set(sx * 0.45 * s, -0.04 * s, 0.6 * s); g.add(ear); }
    const br = new THREE.Mesh(new THREE.TorusGeometry(0.06 * s, 0.022 * s, 6, 12, PI), m); br.position.y = 0.04 * s; g.add(br);
    g.traverse(n => { if (n.isMesh) n.castShadow = true; }); return g; });
  SET.glassesProp = (P, Q, o = {}) => { const g = take('glasses'); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(o.s ?? 1); return g; };
  // gravel chips (brick red / mortar grey), lumpy (displaced icosahedra), a pure ballistic function of time
  const chipGeos = [0, 1, 2, 3].map(k => { const g = new THREE.IcosahedronGeometry(1, 1); const P = g.attributes.position; for (let i = 0; i < P.count; i++) { const v = v3(P.getX(i), P.getY(i), P.getZ(i)); const f = 0.7 + 0.5 * nz(v.x * 3 + k, v.y * 5 + v.z * 7); P.setXYZ(i, v.x * f, v.y * f * 0.8, v.z * f); } g.computeVertexNormals(); return g; });
  const chipM = [new THREE.MeshStandardMaterial({ color: 0xa8402c, roughness: 0.95 }), new THREE.MeshStandardMaterial({ color: 0x8a3020, roughness: 0.95 }), new THREE.MeshStandardMaterial({ color: 0xb8ad9c, roughness: 1 })];
  pool('chip', 120, k => { const m = new THREE.Mesh(chipGeos[k % 4], chipM[k % 3]); m.castShadow = true; return m; });
  SET.gravel20 = (P, t0, t, o = {}) => { const n = o.n ?? 14, s = (o.s ?? 1) * 0.05, gy = GY(o), dir = o.dir || v3(0, 0, 0), seed = o.seed ?? Math.floor(P.x * 13 + P.z * 7);
    const dt = t - t0; if (dt < 0) return; const out = [];
    for (let i = 0; i < n; i++) { const m = take('chip'); if (!m) break; const a = nz(seed + i, 1) * PI * 2, sp = 1.2 + 2.2 * nz(seed + i, 2), up = 1.5 + 2.5 * nz(seed + i, 3);
      const vx = Math.cos(a) * sp + dir.x * 2, vz = Math.sin(a) * sp + dir.z * 2, vy = up + dir.y * 2; const g0 = gy(P.x, P.z);
      // fall time to the ground (y0 = P.y): solve P.y + vy t - 4.9 t^2 = ground
      const h0 = P.y - g0, tl = (vy + Math.sqrt(vy * vy + 19.6 * Math.max(0, h0))) / 9.8, tt = Math.min(dt, tl);
      m.position.set(P.x + vx * tt * 0.6, P.y + vy * tt - 4.9 * tt * tt, P.z + vz * tt * 0.6); const r = s * (0.5 + nz(seed + i, 4)); m.scale.set(r, r, r);
      if (dt >= tl) m.position.y = gy(m.position.x, m.position.z) + r * 0.45; m.rotation.set(tt * 9 * nz(i, 5), tt * 7, tt * 5 * nz(i, 6)); out.push(m); }
    return out; };
  // water drops (pure in t): a drip stream from P
  const dropG = new THREE.SphereGeometry(1, 10, 8); const dropM = new THREE.MeshStandardMaterial({ color: 0x9fc8ee, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.7 });
  pool('drop', 60, () => { const m = new THREE.Mesh(dropG, dropM); m.scale.set(0.025, 0.04, 0.025); return m; });
  SET.drips20 = (P, t, o = {}) => { const n = o.n ?? 3, per = o.per ?? 0.55, gy = GY(o), s = o.s ?? 1, seed = o.seed ?? 1;
    for (let i = 0; i < n; i++) { const ph = ((t + nz(seed, i) * per * 3) % per) / per, fall = ph * per; const m = take('drop'); if (!m) return;
      const y = P.y - 4.9 * fall * fall; const g = gy(P.x, P.z); m.position.set(P.x + (nz(seed + i, 2) - 0.5) * 0.04 * s, Math.max(g + 0.01, y), P.z + (nz(seed + i, 3) - 0.5) * 0.04 * s); m.scale.set(0.022 * s, 0.035 * s, 0.022 * s); } };

  // ------------------------------------------------------------------------------------------- 4 the forehead MARKER DOOR (a decal)
  { const ch = CH.dan; const HM = ch.P.HeadMesh; const AX = localAxes('dan', HM); HM.geometry.computeBoundingBox(); const hb = HM.geometry.boundingBox.clone(), hs = hb.getSize(v3());
    // the door drawn in black marker (wobbly lines): the frame + the arch, two plank lines, the knob; N progress steps
    const STEPS = 8, texs = [];
    const strokes = [[[0.18, 0.95], [0.18, 0.38]], 'arch', [[0.82, 0.38], [0.82, 0.95]], [[0.12, 0.95], [0.88, 0.95]], [[0.4, 0.9], [0.4, 0.42]], [[0.6, 0.9], [0.6, 0.42]], 'knob'];
    for (let s = 0; s <= STEPS; s++) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.strokeStyle = 'rgba(18,18,22,0.92)'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
      const k = s / STEPS * strokes.length; const W = 128;
      strokes.forEach((st, i) => { const f = cl(k - i); if (f <= 0) return; g.beginPath();
        if (st === 'arch') { g.arc(0.5 * W, 0.38 * W, 0.32 * W, PI, PI + PI * f); }
        else if (st === 'knob') { g.fillStyle = 'rgba(18,18,22,0.92)'; g.arc(0.72 * W, 0.68 * W, 5 * f, 0, 2 * PI); g.fill(); return; }
        else { const [a, b] = st; g.moveTo(a[0] * W, a[1] * W); const n = 6; for (let j = 1; j <= n * f; j++) { const u = j / n; g.lineTo((a[0] + (b[0] - a[0]) * u) * W + Math.sin(j * 2.3 + i) * 1.4, (a[1] + (b[1] - a[1]) * u) * W); } }
        g.stroke(); });
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; texs.push(tx); }
    // the decal patch: a small grid projected onto the head's front surface (rest pose raycast along -F), 0.006 studs out
    const pv = v3(); let fmax = -1e9, umax = -1e9, umin = 1e9; const HP = HM.geometry.attributes.position;
    for (let i = 0; i < HP.count; i++) { pv.fromBufferAttribute(HP, i); fmax = Math.max(fmax, pv.dot(AX.F)); umax = Math.max(umax, pv.dot(AX.U)); umin = Math.min(umin, pv.dot(AX.U)); }
    const hh = umax - umin, w = 0.2 * hh / 1.2, h = 0.22 * hh / 1.2, cu = umax - 0.27 * hh, geo = new THREE.PlaneGeometry(w, h, 6, 6); const GP = geo.attributes.position;
    const rc = new THREE.Raycaster(); const hm = new THREE.Mesh(HM.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
    for (let i = 0; i < GP.count; i++) { const x = GP.getX(i), y = cu + GP.getY(i); const o0 = AX.R.clone().multiplyScalar(x).addScaledVector(AX.U, y).addScaledVector(AX.F, fmax + 1);
      rc.set(o0, AX.F.clone().negate()); const hit = rc.intersectObject(hm, false)[0]; const q = hit ? hit.point.clone().addScaledVector(AX.F, 0.006) : o0.addScaledVector(AX.F, -0.994); GP.setXYZ(i, q.x, q.y, q.z); }
    K.doorInfo = { fmax, cu, hh };
    const mat = new THREE.MeshStandardMaterial({ map: texs[STEPS], transparent: true, roughness: 0.7, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide });
    const dec = new THREE.Mesh(geo, mat); dec.name = 'ForeheadDoor20'; dec.renderOrder = 2; dec.visible = false; HM.add(dec); K.door = { dec, mat, texs, STEPS }; }

  // ------------------------------------------------------------------------------------------- 5 THE ROLE BODIES (roles20 + #20 cast)
  if (!SET.role20 || !SET.role20.cast20) roles20(E);
  const baseRole = SET.role20;
  const ROLE = {};   // per id this frame: kind
  // the brick head: the face texture with every skin pixel replaced by bricks (cached per face map)
  const brickCanvas = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, 256, 256);
    const rows = 8, bh = 256 / rows, bw = 256 / 3; for (let r = 0; r < rows; r++) for (let cc = -1; cc < 4; cc++) { const x = cc * bw + (r % 2) * bw / 2, s = Math.sin(r * 12.9 + cc * 78.2) * 43758.5, f = s - Math.floor(s);
      g.fillStyle = `rgb(${150 + 50 * f | 0},${48 + 22 * f | 0},${34 + 14 * f | 0})`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); } return c; })();
  const brickHead = (ch, crack) => { const m = ch.P.HeadMesh.material.map; if (!m || !m.image) return null; const key = m.uuid + (crack ? 'c' : '');
    if (K.brickMap[key]) return K.brickMap[key]; const im = m.image, c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, c.width, c.height), px = D.data; const bg = document.createElement('canvas'); bg.width = c.width; bg.height = c.height; const bgg = bg.getContext('2d'); bgg.drawImage(brickCanvas, 0, 0, c.width, c.height);
    if (crack) { bgg.strokeStyle = '#1a0e0a'; bgg.lineWidth = 4; bgg.beginPath(); bgg.moveTo(c.width * 0.8, 0); bgg.lineTo(c.width * 0.72, c.height * 0.2); bgg.lineTo(c.width * 0.86, c.height * 0.34); bgg.lineTo(c.width * 0.78, c.height * 0.5); bgg.stroke(); }
    const B = bgg.getImageData(0, 0, c.width, c.height).data; const s0 = [px[4 * (4 * c.width + 4)], px[4 * (4 * c.width + 4) + 1], px[4 * (4 * c.width + 4) + 2]];
    for (let i = 0; i < px.length; i += 4) { const d = Math.abs(px[i] - s0[0]) + Math.abs(px[i + 1] - s0[1]) + Math.abs(px[i + 2] - s0[2]); const w = cl(1 - (d - 12) / 60);
      if (w > 0) for (let j = 0; j < 3; j++) px[i + j] = px[i + j] * (1 - w) + B[i + j] * w; }
    g.putImageData(D, 0, 0); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = m.flipY; tx.anisotropy = 4; tx.needsUpdate = true; return (K.brickMap[key] = tx); };
  const shoesOf = id => { const L = []; CH[id].g.traverse(n => { if (n.name === 'Shoe17' || n.name === 'Sock17') L.push(n); }); return L; };
  K.shoeS = {};
  const STILT_SHOE = new THREE.MeshStandardMaterial({ color: 0x1f6a2e, roughness: 0.7 });
  SET.role20 = (id, kind, o = {}) => { const ch = CH[id]; if (!ch) return; const prev = ROLE[id]; ROLE[id] = kind || null;
    // shoes back to normal (the stilt counter-scale + colour) before the base clears the joints
    if (K.shoeS[id]) for (const [n, s, m] of K.shoeS[id]) { n.scale.copy(s); n.traverse(x => { if (x.isMesh && x.userData.m20) { x.material = x.userData.m20; delete x.userData.m20; } }); }
    if (K.H20[id]) K.handTint(id, new THREE.Color().setRGB(...((AVMETA[ch.o.av] || {}).skin || [0.9, 0.75, 0.6]), THREE.SRGBColorSpace));
    baseRole(id, kind === 'stretch' && (o.toL || o.toR || o.pathL || o.pathR) ? 'stretch' : kind, o);
    if (!kind) return;
    if (kind === 'brick') { const bm = brickHead(ch, o.crack); if (bm) { ch.P.HeadMesh.material.map = bm; ch.P.HeadMesh.material.needsUpdate = true; ch.face = '__brick'; }
      if (K.H20[id]) K.handTint(id, new THREE.Color(0xa0402c)); }
    if (kind === 'stilt') { // the shoes: green, shoe-sized again (counter the leg stretch)
      const L = K.shoeS[id] || (K.shoeS[id] = shoesOf(id).map(n => [n, n.scale.clone(), null]));
      for (const [n, s] of L) { const J = n.parent && (n.parent === ch.P.LegL || n.parent === ch.P.LegR) ? n.parent : null; if (!J) continue; n.scale.set(s.x / J.scale.x, s.y / J.scale.y, s.z / J.scale.z);
        n.traverse(x => { if (x.isMesh && /canvas|Shoe|sole/i.test(x.material.name + x.name) && !x.userData.m20) { x.userData.m20 = x.material; x.material = STILT_SHOE; } }); } }
    if (kind === 'stretch') { const r = ch; // hands ON world points / chains along a path: re-lay the segments (roles20 made the chains)
      for (const [arm, to, path, k] of [['ArmL', o.toL, o.pathL, 'Left_Arm'], ['ArmR', o.toR, o.pathR, 'Right_Arm']]) { if (!to && !path) continue;
        const grp = ch.P[arm].children.find(n => n.name === 'Stretch_' + k); if (!grp) continue; const segs = grp.children; const n = segs.length;
        // the chain's start = the shoulder end of the arm (world), the points along the path (world)
        ch.g.updateMatrixWorld(true); const sh = ch.P[arm].localToWorld(v3((arm === 'ArmR' ? 0.5 : -0.5), 0.3, 0));
        const pts = path ? [sh, ...path] : [sh, to]; const curve = new THREE.CatmullRomCurve3(pts, false, 'centripetal'); const L = curve.getLength();
        const w = segs[0].scale.x, wl = w; // world thickness: the segment's local scale x the joint's world scale
        const ws = ch.P[arm].getWorldScale(v3()).x; const inv = new THREE.Matrix4().copy(grp.matrixWorld).invert(); const gq = grp.getWorldQuaternion(new THREE.Quaternion()).invert();
        segs.forEach((m, i) => { const u0 = i / n, u1 = (i + 1) / n, a = curve.getPointAt(u0), b = curve.getPointAt(u1), c = a.clone().add(b).multiplyScalar(0.5), d = b.clone().sub(a);
          m.position.copy(c.applyMatrix4(inv)); const dl = d.clone().applyQuaternion(gq).normalize(); m.quaternion.setFromUnitVectors(v3(0, 1, 0), dl);
          const segL = d.length() / ws * 1.04; m.scale.set(w, i === n - 1 ? Math.min(segL, w * 1.2) : segL, w); }); } }
    if (kind === 'puff' && o.bob) ch.g.position.y += (o.bobA ?? 0.12) * Math.sin((o.t ?? 0) * 2.2 + idH(id)); };
  SET.role20.cast20 = true;
  K.roleNow = ROLE;
  // the coloured TRANSFORM FLASH (a burst sprite + a sparkle ring + a point light), pooled
  const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.18)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.beginPath();
    for (let i = 0; i < 8; i++) { const a = i * PI / 4, r = i % 2 ? 7 : 30; g.lineTo(32 + Math.cos(a) * r, 32 + Math.sin(a) * r); } g.closePath(); g.fill(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const FLASHC = { brick: 0xff3a22, stilt: 0x3cff5a, stretch: 0xb455ff, puff: 0xffd21e, white: 0xffffff };
  pool('flash', 4, () => { const g = new THREE.Group(); g.name = 'roleFlash20';
    const burst = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.add(burst);
    const stars = []; for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); g.add(s); stars.push(s); }
    const L = new THREE.PointLight(0xffffff, 0, 9, 2); g.add(L); g.userData = { burst, stars, L }; return g; });
  SET.roleFlash20 = (p, kind, k, o = {}) => { if (k <= 0 || k >= 1) return null; const g = take('flash'); if (!g) return null; const { burst, stars, L } = g.userData; const col = new THREE.Color(FLASHC[kind] ?? 0xffffff);
    const s = o.s ?? 1, peak = sm(0, 0.12, k) * (1 - sm(0.2, 1, k)); g.position.copy(p);
    burst.material.color.copy(col).lerp(new THREE.Color(0xffffff), 0.35); burst.material.opacity = peak; burst.scale.setScalar(s * (1.6 + 2.4 * sm(0, 0.35, k)));
    stars.forEach((st, i) => { const a = i / stars.length * PI * 2 + k * 2, r = s * (0.4 + 2.2 * sm(0, 0.8, k)), y = (nz(i, 9) - 0.4) * 2.2 * s; st.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
      st.material.color.copy(col); st.material.opacity = (1 - sm(0.45, 1, k)) * sm(0, 0.08, k); st.material.rotation = k * 6 + i; st.scale.setScalar(s * 0.28 * (1 - 0.5 * k)); });
    L.color.copy(col); L.intensity = (o.light ?? 26) * peak; L.distance = 9 * s; return g; };

  // ------------------------------------------------------------------------------------------- 6 switches
  SET.hoodie20 = (mode, o = {}) => { K.sw.hood = mode; if (o.flap !== undefined) K.sw.flap = o.flap; if (o.rig !== undefined) K.sw.rig = o.rig; K.applyRig(); };
  SET.foreheadDoor20 = (k, o = {}) => { K.sw.door = k; if (o.draw !== undefined) K.sw.draw = o.draw; if (o.drip !== undefined) K.sw.drip = o.drip; };
  SET.wet20 = (id, k) => { K.wet[id] = k; };
  SET.kyle20 = (o = {}) => { Object.assign(K.sw, { knuckle: o.knuckle ?? K.sw.knuckle }); };
  SET.glasses20 = on => { K.noGlasses = !on; if (CH.dan) CH.dan.face = null; };
  const hoodMode = () => (K.sw.hood || 'fit');   // s21: the #20 by-story-time default (baggy < 23, short 23-31, crop >= 32) is OFF: Daniel's own hoodie unless a shot calls SET.hoodie20
  K.hoodMode = hoodMode;
  // the line-23 rig x 1.05 ('short' and the default 23..31): applied to Daniel's inner scale BEFORE the shot poses him
  K.applyRig = () => { const ch = CH.dan; if (!ch) return; const m = hoodMode(); const on = K.sw.rig ?? (m === 'short'); const s = K.danSc * (on ? 1.05 : 1);
    if (ch.g.children[0].scale.x !== s) { ch.g.children[0].scale.setScalar(s); ch.sc = s; } };
  // per frame: the hoodie nodes + the arms / torso visibility, the hem riding on the thighs, the sleeve flap
  const _d = v3(), _qa = new THREE.Quaternion();
  const legSwing = (ch, k) => { _d.set(0, -1, 0).applyQuaternion(ch.P[k].quaternion); return Math.atan2(-_d.z, -_d.y); };
  K.dressDan = (t) => { const ch = CH.dan; if (!ch) return; const mode = hoodMode(), baggy = mode === 'baggy' || mode === 'short';
    for (const o of Object.values(HB)) if (o) o.visible = baggy && ch.g.visible;
    const tp = K.danParts; if (tp.Torso) tp.Torso.material.visible = !baggy; for (const k of ['Left_Arm', 'Right_Arm']) if (tp[k]) tp[k].material.visible = !baggy;
    setMap(ch, mode === 'crop' ? K.danCrop : K.danFit);
    if (!baggy) return;
    // the hem quarters: each rides on its own thigh (front quarters forward with a forward leg, back quarters back with a leg
    // going back), + a little margin, so the long hem never cuts a leg (the quarters part like a split hem in a run)
    for (const [q, leg, front] of [['FL', 'LegL', 1], ['FR', 'LegR', 1], ['BL', 'LegL', 0], ['BR', 'LegR', 0]]) { const o = HB['hem' + q]; if (!o) continue; const a = legSwing(ch, leg);
      const r = front ? Math.max(0, a) * 1.04 + (a > 0.02 ? 0.03 : 0) : Math.min(0, a) * 1.04 - (a < -0.02 ? 0.03 : 0); o.quaternion.copy(o.userData.q0).multiply(_qa.setFromAxisAngle(v3(1, 0, 0), r)); }
    // the sleeves: a foot past the hands (baggy) or at the wrists (short); the hands inside them hidden (short: shown, relaxed)
    const len = mode === 'short' ? 0.745 : 1; const flap = K.sw.flap ?? 0;
    for (const [s, arm, sg] of [[HB.slL, 'ArmL', -1], [HB.slR, 'ArmR', 1]]) { if (!s) continue; s.scale.copy(s.userData.s0); s.scale.y *= len;
      s.traverse(n => { if (!n.isMesh || !n.userData.p0) return; const A = n.geometry.attributes.position, p0 = n.userData.p0; const amp = flap * 0.35, ph = t * 11 + (sg > 0 ? 0 : 1.7);
        if (!amp && !n.userData.bent) return; n.userData.bent = amp > 0;
        // the mesh is in the node's space (origin the shoulder top, blender Z -> three Y): bend the part below the wrist (y < -2.08)
        for (let i = 0; i < A.count; i++) { const y = p0[3 * i + 1], u = cl((-2.0 - y) / 0.85); A.array[3 * i] = p0[3 * i] + amp * u * u * 0.4 * Math.sin(ph + u) * sg; A.array[3 * i + 1] = y + amp * u * u * 0.18 * Math.abs(Math.sin(ph)); A.array[3 * i + 2] = p0[3 * i + 2] + amp * u * u * Math.sin(ph * 1.3 + 0.5); }
        A.needsUpdate = true; n.geometry.computeBoundingSphere(); }); }
    // the baggy arms hang a little out from the body (the sleeves clear the long hem)
    if (!K.sw.noAbduct && !K.H20used.dan) { rotJ(ch, 'ArmL', 0, 0, -0.075); rotJ(ch, 'ArmR', 0, 0, 0.075); }
    // the hands: hidden inside the long sleeves; at the wrists (short) shown relaxed unless a pose set them
    if (mode === 'baggy') { if (SET.hands) SET.hands('dan', null, null); }
    else if (mode === 'short' && !K.H20used.dan && SET.hands) SET.hands('dan', 'open', 'open'); };
  K.dressDoor = t => { const D = K.door; if (!D) return; const L = lineNow(); let k = K.sw.door;
    if (k === undefined) k = 0;   // s21: the #20 forehead door (lines 15-22) is OFF by default (SET.foreheadDoor20 still works)
    const draw = K.sw.draw ?? 1; D.dec.visible = k > 0.01 && CH.dan.g.visible; D.mat.opacity = cl(k); const s = Math.round(cl(draw) * D.STEPS); if (D.mat.map !== D.texs[s]) { D.mat.map = D.texs[s]; D.mat.needsUpdate = true; } };
  K.dressWet = (t) => { for (const id of Object.keys(CH)) { const k = K.wet[id] || 0, ch = CH[id]; const st = K.wetSt || (K.wetSt = {});
      if (!k && !st[id]) continue; st[id] = k > 0;
      ch.g.traverse(n => { if (!n.isMesh || !n.material || n.name === 'ForeheadDoor20' || /^(roleFlash|Hand)/.test(n.name)) return; const m = n.material; if (!m.userData.wc0) { m.userData.wc0 = m.color.clone(); m.userData.wr0 = m.roughness; }
        m.color.copy(m.userData.wc0).multiplyScalar(1 - 0.32 * k); if (m.roughness !== undefined) m.roughness = m.userData.wr0 * (1 - 0.55 * k); });
      if (k > 0.2 && ch.g.visible) { const sc = S(id); for (const [arm, sg] of [['ArmL', -1], ['ArmR', 1]]) SET.drips20(SET.hand(id, arm).add(v3(0, -0.1 * sc, 0)), t, { seed: idH(id) + sg, s: sc, n: 2 });
        SET.drips20(torsoPt(id, 0.3, -1, -1), t + 0.2, { seed: idH(id) + 5, s: sc, n: 2 }); SET.drips20(CH[id].P.HeadMesh.getWorldPosition(v3()).add(v3(0, -0.25 * sc, 0)).addScaledVector(fwdOf(ch.g.rotation.y), 0.25 * sc), t + 0.4, { seed: idH(id) + 9, s: sc, n: 1 }); } } };
  K.dressKyle = () => { const ch = CH.v29; if (!ch) return; const L = lineNow(); const miss = (K.sw.knuckle ?? 'whole') === 'missing';   // s21: the #20 by-story-time missing knuckle is OFF
    if (!K.notch) { // the missing knuckle: a jagged dark socket on the right fist's front corner (child of the right arm, brick-coloured rim)
      const g = new THREE.Group(); g.name = 'KyleNotch20'; const inner = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2, 0), new THREE.MeshStandardMaterial({ color: 0x3a1a12, roughness: 1 }));
      inner.scale.set(1.2, 0.8, 1); g.add(inner); for (let i = 0; i < 5; i++) { const c = new THREE.Mesh(chipGeos[i % 4], chipM[i % 2]); c.scale.setScalar(0.08); c.position.set(Math.cos(i * 1.3) * 0.2, (i % 2 ? 1 : -1) * 0.12, Math.sin(i * 1.3) * 0.1); g.add(c); }
      g.position.set(0.85, -1.42, -0.46); g.visible = false; ch.P.ArmR.add(g); K.notch = g; }
    K.notch.visible = miss && ROLE.v29 === 'brick' && ch.g.visible; };
  K.dressMayor = () => { if (K.belly) { K.belly.visible = true; } };

  // ------------------------------------------------------------------------------------------- 7 POSE HELPERS
  const face = (id, f) => { if (CH[id]) CH[id].setFace(f); };
  SET.walkThrough20 = (id, door, k, t, o = {}) => { const f = fwdOf(door.ry), back = o.back ?? 1.8, fwd = o.fwd ?? 1.8, L = back + fwd;
    const p = door.p.clone().addScaledVector(f, -back + L * k); p.y = GY(o)(p.x, p.z);
    const ch = E.S(id, p, door.ry, { t, walk: 0, dist: L * k + (o.ph ?? 0), amp: o.amp ?? 0.8, calm: true, face: o.face ?? 'normal' }); SET.groundFeet(id, GY(o)); return ch; };
  SET.bonk20 = (id, door, k, t, o = {}) => { const hitK = o.hitK ?? 0.5, back = o.back ?? 1.8, fwd = o.fwd ?? 1.8, L = back + fwd, f = fwdOf(door.ry), sc = S(id);
    // he walks to the threshold, BONK (a recoil: a step back + head snapped back + arms flung), then on through (after o.pause)
    const pre = sm(0, hitK, k), hit = k >= hitK, rec = hit ? sm(hitK, hitK + 0.08, k) * (1 - sm(hitK + 0.12, hitK + 0.3, k)) : 0;
    const post = hit ? sm(hitK + 0.3, 1, k) : 0; const d = -back + back * pre + fwd * post - 0.25 * rec;
    const p = door.p.clone().addScaledVector(f, d); p.y = GY(o)(p.x, p.z);
    const walking = !hit || post > 0.02; const ch = walking && rec < 0.3 ? E.S(id, p, door.ry, { t, walk: 0, dist: (back * pre + fwd * post), amp: 0.8, calm: true, face: o.face ?? (hit ? 'huge' : 'normal') }) : still(id, p, door.ry, t, o, 'huge');
    if (rec > 0) { rotJ(ch, 'Head', 0.45 * rec); rotJ(ch, 'Torso', 0.12 * rec); SET.aim(id, 'ArmL', 0.7 * rec, 0, -0.22 * rec); SET.aim(id, 'ArmR', 0.7 * rec, 0, 0.22 * rec); }
    SET.groundFeet(id, GY(o));
    // the glasses: off at the hit, up + forward, spinning, landing on the step (k hitK .. hitK+0.25); back on after o.onK (0.8)
    let glasses = null; const onK = o.onK ?? 0.85;
    if (hit && k < onK) { SET.glasses20(false); const u = cl((k - hitK) / 0.22), head = ch.P.HeadMesh.getWorldPosition(v3());
      const A = head.clone().addScaledVector(f, -0.32 * sc).add(v3(0, 0.05 * sc, 0)), B = p.clone().addScaledVector(f, -0.6 * sc); B.y = GY(o)(B.x, B.z) + 0.02;
      const P = A.clone().lerp(B, u); P.y = A.y + (B.y - A.y) * u + 0.55 * sc * Math.sin(PI * u);
      const Q = new THREE.Quaternion().setFromEuler(new THREE.Euler(u < 1 ? u * 7 : PI / 2, door.ry + PI + u * 4, 0)); glasses = SET.glassesProp(P, Q, { s: sc }); }
    return { ch, hit, glasses, top: ch.P.HeadMesh.getWorldPosition(v3()).add(v3(0, 0.6 * 0.407 * sc, 0)) }; };
  SET.laugh20 = (id, p, ry, t, o = {}) => { const k = o.k ?? 1, ph = t * 7.5 + idH(id) * 0.37, b = Math.sin(ph);
    const ch = E.S(id, p, ry, { t, calm: true, nostance: true, face: o.face ?? 'laugh', act: [[-1, 'biglaugh', { loop: [0.4, 1.6], s: 0.9 * k }]] });
    rotJ(ch, 'Torso', -0.12 * k * (0.5 + 0.5 * Math.sin(t * 1.9 + idH(id))) - 0.05 * k * Math.abs(b)); rotJ(ch, 'Head', 0.18 * k * Math.abs(b));
    SET.groundFeet(id, GY(o));
    if (id === 'mayor' && K.belly) { const j = 1 + 0.06 * k * b; K.belly.scale.set(K.bellyS.x * (1 + 0.03 * k * b), K.bellyS.y * j, K.bellyS.z * (1 + 0.08 * k * b)); }
    return ch; };
  SET.pointLaugh20 = (id, p, ry, X, t, o = {}) => { const sc = S(id);
    if (o.mime) { // miming walking through a door: marching on the spot, both palms pushing a door open
      const ch = E.S(id, p, ry, { t, walk: t * 6, amp: 0.55, calm: true, face: o.face ?? 'laugh' }); SET.groundFeet(id, GY(o)); const f = fwdOf(ry), rt = rightOf(ry);
      const c = torsoPt(id, 0, 0.4, -1).addScaledVector(f, (0.75 + 0.15 * Math.sin(t * 3)) * sc); SET.reach2(id, 'ArmR', c.clone().addScaledVector(rt, 0.3 * sc)); SET.reach2(id, 'ArmL', c.clone().addScaledVector(rt, -0.3 * sc).add(v3(0, 0.1 * sc, 0)));
      hold(id, 'flat', 'flat'); return ch; }
    const ch = still(id, p, ry, t, o, 'laugh'); const b = Math.sin(t * 8); rotJ(ch, 'Torso', -0.06 - 0.05 * Math.abs(b)); rotJ(ch, 'Head', 0.1 * Math.abs(b)); SET.groundFeet(id, GY(o));
    SET.reach2(id, 'ArmR', X); hold(id, 'fist', 'point'); SET.aim(id, 'ArmL', 0.6 + 0.1 * b, 0, -0.35); return ch; };
  SET.patMop20 = (big, small, k, t, o = {}) => { const B = CH[big], s = CH[small], sb = S(big), ss = S(small); B.g.updateMatrixWorld(true); s.g.updateMatrixWorld(true);
    const ry = B.g.rotation.y, f = fwdOf(ry), rt = rightOf(ry); const headTop = s.P.HeadMesh.getWorldPosition(v3()).add(v3(0, 0.62 * 0.407 * ss, 0));
    const pat = k < 0.55 ? 0.05 * sb * Math.max(0, Math.sin(t * 9)) : 0; let mop = null;
    if (k < 0.55) { SET.reach2(big, 'ArmR', headTop.clone().add(v3(0, 0.12 * sb + pat, 0))); hold(big, null, 'flat');
      // the mop in his left hand, upright beside him (the head on the cobbles)
      SET.aim(big, 'ArmL', 0.25, 0, -0.1); const h = SET.hand(big, 'ArmL'); hold(big, 'fist', 'flat');
      mop = SET.mop20(h.clone().add(v3(0, 1.0 * 0.407 * sb, 0)), new THREE.Quaternion().setFromAxisAngle(rt, -0.05), { s: 1 }); }
    else { const u = sm(0.55, 1, k); // the mop goes from his hand to small's two hands (held upright in front of small)
      const sf = fwdOf(s.g.rotation.y); const grip = torsoPt(small, 0, -0.1, -1).addScaledVector(sf, 0.45 * ss);
      SET.aim(big, 'ArmR', 0.2, 0, 0.08); const hB = torsoPt(big, -0.4, 0.1, -1).addScaledVector(f, 0.9 * sb); const g = hB.clone().lerp(grip, u);
      SET.reach2(big, 'ArmL', g.clone().add(v3(0, 0.1 * sb, 0))); hold(big, 'fist', 'open'); if (u > 0.6) { SET.reach2(small, 'ArmR', g.clone().add(v3(0, 0.25 * ss, 0))); SET.reach2(small, 'ArmL', g.clone().add(v3(0, -0.2 * ss, 0))); hold(small, 'fist', 'fist'); }
      mop = SET.mop20(g.clone().add(v3(0, 1.6 * 0.407 * ss, 0)), new THREE.Quaternion().setFromAxisAngle(rt, 0.06 * (1 - u)), { s: 1 }); }
    return { mop }; };
  SET.drawForehead20 = (kid, dan, k, t, o = {}) => { const d = CH[dan], sd = S(dan), sk = S(kid); d.g.updateMatrixWorld(true); const df = fwdOf(d.g.rotation.y);
    const fh = d.P.HeadMesh.getWorldPosition(v3()).add(v3(0, 0.32 * 0.407 * sd, 0)).addScaledVector(df, 0.62 * 0.407 * sd);
    const w = 0.03 * sd; const tip = fh.clone().add(v3(Math.cos(t * 9) * w, Math.sin(t * 7) * w, 0));
    SET.reach2(kid, 'ArmR', tip.clone().addScaledVector(df, 0.42 * sk)); hold(kid, 'open', 'fist'); const h = SET.hand(kid, 'ArmR'); const dir = tip.clone().sub(h).normalize();
    const m = SET.marker20(h.clone().addScaledVector(dir, 0.05 * sk), new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), dir), { s: sk / Math.max(0.01, S('dan')) });
    SET.foreheadDoor20(1, { draw: k }); return { marker: m, tip }; };
  // hanging by the collar from a world grip point: solve the body so the back-of-the-neck point sits at the grip
  SET.hangFrom20 = (id, grip, ry, t, o = {}) => { const sc = S(id), sw = 0.12 * Math.sin(t * 2.1 + idH(id)), kick = o.kick ?? 0.4;
    const ch = still(id, grip, ry, t, o, 'sad'); tilt(ch, ry, 0.04 + 0.05 * sw, 0.06 * sw);
    SET.aim(id, 'LegL', 0.2 + kick * 0.5 * Math.sin(t * 7), 0, -0.06); SET.aim(id, 'LegR', 0.2 + kick * 0.5 * Math.sin(t * 7 + PI), 0, 0.06);
    SET.aim(id, 'ArmL', 0.35 + 0.25 * Math.sin(t * 3.1), 0, -0.25); SET.aim(id, 'ArmR', 0.35 + 0.25 * Math.sin(t * 3.4 + 1), 0, 0.25); rotJ(ch, 'Head', -0.15);
    ch.g.updateMatrixWorld(true); const nk = torsoPt(id, 0, 1.0, 1.0); ch.g.position.add(grip.clone().sub(nk)); ch.g.updateMatrixWorld(true); return { ch, neck: grip }; };
  SET.hoodCarry20 = (puff, dan, p, ry, t, o = {}) => { const sp = S(puff), sd = S(dan), f = fwdOf(ry), rt = rightOf(ry), gy = GY(o);
    // Daniel hangs by the hood with his feet o.lift (0.6 m) off the ground; the Puff girl floats above-behind him, her right
    // hand closed on the hood at the back of his neck
    const bob = 0.08 * Math.sin(t * 2.2); const G = p.clone(); G.y = gy(p.x, p.z) + (o.lift ?? 0.6) + SET.bodyH(dan) * 0.8 + bob;
    const r = SET.hangFrom20(dan, G, ry, t, { face: o.face ?? 'flat', kick: 0.25 });
    const pp = G.clone().addScaledVector(f, -0.55 * sp * 0.407 / 0.407 * 0.5).addScaledVector(rt, -0.45 * sp).add(v3(0, 0.55 * sp, 0));
    const chP = still(puff, pp, ry, t, o.puffO || {}, 'happy'); SET.role20(puff, 'puff', { float: 0 }); chP.g.updateMatrixWorld(true);
    // the ball (radius R from its torso box) sits right behind Daniel's back, a little above the grip; then her right hand
    // reaches the hood (the arm hangs from the ball's side, so turn her a quarter so that side faces his back)
    const tb = SET.partBox(puff, 'Torso'); let ball = null; chP.g.traverse(n => { if (n.name === 'PuffBall' && n.visible) ball = n; });   // (review 2) R = the BALL's radius (the torso box put Daniel's head inside the ball)
    const R = ball ? 0.5 * ball.getWorldScale(v3()).x : Math.max(tb.h[0], tb.h[2]); const cNow = ball ? ball.getWorldPosition(v3()) : tb.c.clone();
    const cWant = G.clone().addScaledVector(f, -(R + 0.12 * sd)).add(v3(0, 0.25 * R, 0)); chP.g.position.add(cWant.sub(cNow)); chP.g.updateMatrixWorld(true);
    const shR = torsoPt(puff, 1, 0.6, 0); if (shR.distanceTo(G) > 0.95 * sp) { chP.g.rotation.y = ry - 0.9; chP.g.updateMatrixWorld(true); const c2 = ball ? ball.getWorldPosition(v3()) : SET.partBox(puff, 'Torso').c; chP.g.position.add(G.clone().addScaledVector(f, -(R + 0.12 * sd)).add(v3(0, 0.25 * R, 0)).sub(c2)); chP.g.updateMatrixWorld(true); }
    SET.reach2(puff, 'ArmR', G.clone().add(v3(0, 0.05 * sp, 0))); hold(puff, o.pat ? 'flat' : 'open', 'fist');
    if (o.pat) { const ht = CH[dan].P.HeadMesh.getWorldPosition(v3()).add(v3(0, 0.3 * sd + 0.04 * Math.max(0, Math.sin(t * 8)) * sd, 0)); SET.reach2(puff, 'ArmL', ht); }
    return { puff: chP, dan: r.ch, grip: G }; };
  // (review 2) line 9: Mom (behind Daniel, a little to his left) holds the huge hoodie up against him by its shoulders, both
  // hands pinching the shoulder seams, beaming over his head at the mirror; Daniel stands flat. o.side (-1 his left | 1 right),
  // o.back (m behind him, 0.5), o.face ('happy'). Call after posing Daniel. Returns { ch }.
  SET.momHoodie20 = (mom, dan, t, o = {}) => { const D = CH[dan], sd = S(dan), sm2 = S(mom); D.g.updateMatrixWorld(true); const ry = D.g.rotation.y, f = fwdOf(ry), rt = rightOf(ry);
    const p = D.g.position.clone().addScaledVector(f, -(o.back ?? 0.5) * sm2).addScaledVector(rt, (o.side ?? -1) * 0.3 * sm2); p.y = GY(o)(p.x, p.z);
    const ch = still(mom, p, ry, t, o, 'happy'); SET.groundFeet(mom, GY(o)); rotJ(ch, 'Head', -0.08, -(o.side ?? -1) * 0.18, 0);
    const lift = 0.04 * sd * Math.sin(t * 1.7);
    SET.reach2(mom, 'ArmL', torsoPt(dan, -0.95, 1.02, 0.15).add(v3(0, lift, 0))); SET.reach2(mom, 'ArmR', torsoPt(dan, 0.95, 1.02, 0.15).add(v3(0, lift, 0))); hold(mom, 'fist', 'fist');
    return { ch }; };
  SET.splash20 = (id, A, B, k, t, o = {}) => { const sc = S(id), ry = o.ry ?? 0, hitK = 0.35;
    if (k < hitK) { const u = k / hitK, P = A.clone().lerp(B, u); P.y = A.y + (B.y - A.y) * u * u; const ch = still(id, P, ry, t, o, 'huge'); tilt(ch, ry, -0.25 * u, 0.1 * Math.sin(t * 5));
      SET.aim(id, 'ArmL', 2.4, 0, -0.5); SET.aim(id, 'ArmR', 2.4, 0, 0.5); SET.aim(id, 'LegL', 0.5 * u, 0, -0.1); SET.aim(id, 'LegR', 0.7 * u, 0, 0.1);
      ch.g.updateMatrixWorld(true); const lo = SET.footY(id); if (lo < B.y - 0.3 * sc) ch.g.position.y += B.y - 0.3 * sc - lo; return { ch, hit: hitK, pos: P }; }
    // sitting in the water: the butt on the basin floor (B.y - o.depth), legs out, water to the chest, dripping, 'flat'
    const floor = B.y - (o.depth ?? 0.45); const P = B.clone(); P.y = floor; const ch = E.S(id, P, ry, { t, sit: 1, calm: true, nostance: true, face: o.face ?? 'flat' });
    SET.aim(id, 'LegL', 1.45, 0, -0.08); SET.aim(id, 'LegR', 1.5, 0, 0.08); SET.aim(id, 'ArmL', 0.3, 0, -0.35); SET.aim(id, 'ArmR', 0.3, 0, 0.35);
    ch.g.updateMatrixWorld(true); const bt = torsoPt(id, 0, -1, 0); ch.g.position.y += floor - bt.y + 0.02; ch.g.updateMatrixWorld(true); SET.wet20(id, 1); return { ch, hit: hitK, pos: P }; };
  SET.mopping20 = (id, p, ry, t, o = {}) => { const sc = S(id), f = fwdOf(ry), rt = rightOf(ry), gy = GY(o); const sw = Math.sin(t * 2.6) * 0.55 * sc;
    const ch = still(id, p, ry, t, o, 'flat'); rotJ(ch, 'Torso', -0.12); rotJ(ch, 'Head', -0.25); SET.groundFeet(id, gy);
    const head = p.clone().addScaledVector(f, 1.25 * sc).addScaledVector(rt, sw); head.y = gy(head.x, head.z);
    const top = torsoPt(id, 0.2, 0.3, -1).addScaledVector(f, 0.35 * sc).addScaledVector(rt, sw * 0.25); const ax = top.clone().sub(head).normalize();
    const hi = head.clone().addScaledVector(ax, 2.05 * 0.407 * sc * 1.25), lo = head.clone().addScaledVector(ax, 1.55 * 0.407 * sc * 1.25);
    SET.reach2(id, 'ArmR', hi); SET.reach2(id, 'ArmL', lo); hold(id, 'fist', 'fist');
    const mopTop = head.clone().addScaledVector(ax, (6.2 + 0.9) * 0.407 * (CH.dan ? CH.dan.sc / 0.407 : 1) * (sc / S('dan')));
    const mop = SET.mop20(mopTop, new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), ax), { s: sc / S('dan') }); return { ch, mop, head }; };
  SET.palmOn20 = (id, p, ry, X, n, t, o = {}) => { const sc = S(id); const ch = still(id, p, ry, t, o, 'wow'); rotJ(ch, 'Torso', -0.08); SET.groundFeet(id, GY(o));
    SET.reach2(id, 'ArmR', X.clone().addScaledVector(n, 0.12 * sc)); hold(id, 'open', 'flat', { wR: [0.2, 0, 0] }); SET.aim(id, 'ArmL', 0.1, 0, -0.1); return { ch, hand: SET.hand(id, 'ArmR') }; };
  SET.digOut20 = (id, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k), push = 1 - kk;
    const ch = SET.kneel ? SET.kneel(id, p, ry, 1 - kk, t, { face: o.face ?? (kk > 0.7 ? 'narrow' : 'fright'), gy: o.gy }) : still(id, p, ry, t, o, 'fright');
    SET.aim(id, 'ArmL', 2.6 - 0.8 * kk + 0.2 * Math.sin(t * 6), 0, -0.3); SET.aim(id, 'ArmR', 2.6 - 0.8 * kk + 0.2 * Math.sin(t * 6 + 1.5), 0, 0.3); rotJ(ch, 'Head', -0.3 * push);
    SET.groundFeet(id, GY(o)); return { ch }; };
  SET.lookSleeves20 = (id, p, ry, t, o = {}) => { const sc = S(id), f = fwdOf(ry), rt = rightOf(ry); const ch = still(id, p, ry, t, o, 'narrow'); SET.groundFeet(id, GY(o));
    const c = torsoPt(id, 0, -0.1, -1).addScaledVector(f, 0.85 * sc); const turn = 0.06 * Math.sin(t * 1.4);
    SET.reach2(id, 'ArmR', c.clone().addScaledVector(rt, (0.32 + turn) * sc)); SET.reach2(id, 'ArmL', c.clone().addScaledVector(rt, (-0.32 + turn) * sc)); hold(id, 'open', 'open', { wL: [0, 0, 0.8], wR: [0, 0, -0.8] });
    rotJ(ch, 'Head', -0.42); return { ch }; };
  SET.sprint20 = (id, p, ry, dist, t, o = {}) => { if (id === 'dan') K.sw.flap = o.flap ?? 1; return SET.run(id, p, ry, dist, t, { face: o.face ?? 'brave', ...o }); };
  SET.hideFountain20 = (id, p, ry, t, o = {}) => { const sc = S(id), f = fwdOf(ry), pk = o.peek ?? 0.3; const ch = SET.crouch ? SET.crouch(id, p, ry, 1 - 0.6 * pk, t, { face: o.face ?? 'fright', gy: o.gy }) : still(id, p, ry, t, o, 'fright');
    if (o.rim !== undefined) { const h = p.clone().addScaledVector(f, 0.5 * sc); h.y = o.rim + 0.05 * sc; SET.reach2(id, 'ArmR', h.clone().addScaledVector(rightOf(ry), 0.3 * sc)); SET.reach2(id, 'ArmL', h.clone().addScaledVector(rightOf(ry), -0.3 * sc)); hold(id, 'claw', 'claw'); }
    SET.groundFeet(id, GY(o)); return { ch }; };
  SET.throw20 = (id, p, ry, k, t, o = {}) => { const sc = S(id), f = fwdOf(ry), rt = rightOf(ry); const ch = o.armOnly ? CH[id] : still(id, p, ry, t, o, 'yell');
    const wind = sm(0, 0.45, k), rel = sm(0.45, 0.55, k), fol = sm(0.55, 0.9, k);
    if (!o.armOnly) { rotJ(ch, 'Torso', 0.05 * wind - 0.2 * rel, 0.35 * wind - 0.6 * rel, 0); SET.aim(id, 'ArmL', 0.9 * wind * (1 - rel), 0, -0.3); SET.groundFeet(id, GY(o)); }
    ch.g.updateMatrixWorld(true); const sh = torsoPt(id, 1, 1, 0); const back = sh.clone().addScaledVector(f, -0.9 * sc).add(v3(0, 0.9 * sc, 0)), front = sh.clone().addScaledVector(f, 1.1 * sc).add(v3(0, -0.2 * sc, 0)), down = sh.clone().addScaledVector(f, 0.6 * sc).add(v3(0, -1.0 * sc, 0)).addScaledVector(rt, -0.4 * sc);
    const X = rel < 1 ? sh.clone().lerp(back, wind).lerp(front, rel) : front.clone().lerp(down, fol); SET.reach2(id, 'ArmR', X); hold(id, 'open', k < 0.5 ? 'fist' : 'five');
    return { ch, hand: SET.hand(id, 'ArmR'), release: 0.5 }; };
  SET.sitCross20 = (id, p, ry, t, o = {}) => { const s0 = o.s ?? CH[id].g.scale.x; const ch = E.S(id, p, ry, { t, sit: 1, calm: true, nostance: true, face: o.face ?? 'happy' }); ch.g.scale.setScalar(s0);   // o.s: the giant (the wall)
    // the shins cross in front: both legs out flat, turned in; the left one lifted over the right (no leg through leg)
    SET.aim(id, 'LegL', 1.57 + 0.32, 0.62, -0.05); SET.aim(id, 'LegR', 1.57, -0.62, 0.05); rotJ(ch, 'Torso', -(o.lean ?? 0.06));
    SET.aim(id, 'ArmL', 0.75, 0, -0.32); SET.aim(id, 'ArmR', 0.75, 0, 0.32);
    ch.g.updateMatrixWorld(true); const bt = torsoPt(id, 0, -1, 0), gy = GY(o); let lo = bt.y - gy(bt.x, bt.z); const leg = SET.partBox(id, 'LegR');
    const legLo = leg.c.y - Math.abs(leg.ax[0].y) * leg.h[0] - Math.abs(leg.ax[1].y) * leg.h[1] - Math.abs(leg.ax[2].y) * leg.h[2]; lo = Math.min(lo, legLo - gy(leg.c.x, leg.c.z));
    ch.g.position.y -= lo; ch.g.updateMatrixWorld(true); return { ch }; };
  SET.skip20 = (id, p, ry, dist, t, o = {}) => { const ch = E.S(id, p, ry, { t, calm: true, face: o.face ?? 'grin', act: [[-1, 'skip', { rate: o.rate ?? 1.1 }]] });
    { const a = o.armsOut ?? 0.38; ch.g.updateMatrixWorld(true); const right = rightOf(ry).negate(), c = ch.P.Torso.getWorldPosition(v3());   // (review 2) the clip's arm swing crossed her face: roll both arms out to her sides
      for (const k of ['ArmL', 'ArmR']) { const J = ch.P[k], jw = J.getWorldPosition(v3()), side = Math.sign(jw.clone().sub(c).dot(right)) || 1;
        const dir = SET.hand(id, k).clone().sub(jw).normalize(), ax = dir.cross(right.clone().multiplyScalar(side)).normalize(); if (ax.lengthSq() < 0.5) continue;   // rotate the arm's own direction toward her side
        ax.applyQuaternion(J.parent.getWorldQuaternion(new THREE.Quaternion()).invert()); J.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, a)); } }
    SET.groundFeet(id, GY(o));
    const ph = (t * (o.rate ?? 1.1) * 2.6) % 1; ch.g.position.y += (o.hop ?? 0.09) * S(id) * Math.max(0, Math.sin(ph * PI * 2)); return ch; };
  SET.grow20 = (id, p, ry, k, t, o = {}) => { const max = o.max ?? 25, e = k * k * (3 - 2 * k), s = 1 + (max - 1) * e; const ch = CH[id];
    SET.hoodie20(k < 0.18 ? (o.from ?? 'short') : k < 0.42 ? 'fit' : 'crop', { rig: false });
    const c = still(id, p, ry, t, o, o.face ?? (k < 0.5 ? 'huge' : 'wow')); ch.g.scale.setScalar(s);
    const toe = sm(0, 0.08, k) * (1 - sm(0.7, 1, k)); SET.aim(id, 'ArmL', 0.2 + 0.5 * toe, 0, -0.35 - 0.3 * toe); SET.aim(id, 'ArmR', 0.2 + 0.5 * toe, 0, 0.35 + 0.3 * toe); rotJ(c, 'Head', 0.25 * toe + 0.15 * (1 - toe) * e);
    SET.groundFeet(id, GY(o)); return { ch: c, s }; };
  SET.shoulderRide20 = (rider, big, t, o = {}) => { const B = CH[big], sb = B.sc * B.g.scale.x / 0.407, sr = S(rider); B.g.updateMatrixWorld(true);
    const ry = B.g.rotation.y; const top = torsoPt(big, o.u ?? 0.8, 1, -0.05);   // (review 2) u 1.12 sat him on the raised arm's box: it rises in front of him at x 25 and swallowed his body + legs; 0.8 = the flat torso top beside the head
    // (review 2) sit ON the shoulder's real surface: the hoodie / sleeve meshes stand well above the R6 torso box at x 25 (Kyle sank
    // in to the neck): drop a ray onto the giant's visible meshes at the seat and lift the seat to the first hit
    { const rc = K.rc20 || (K.rc20 = new THREE.Raycaster()); const f0 = fwdOf(ry), r0 = rightOf(ry), hm = hoodMode(), bag = big === 'dan' && (hm === 'baggy' || hm === 'short');
      // (the hoodie parts' visibility is set later, in after(): judge them by the hoodie mode, everything else by its own flags)
      // only the body's torso / arms and the hoodie count (props / masks / hair are switched later in after(): ignore them)
      const vis = n => { if (/^hb_/.test(n.name) || (n.parent && /^hb_/.test(n.parent.name))) return bag; return /_(Torso|Left_Arm|Right_Arm)$/.test(n.name) && (!bag || big !== 'dan'); };
      let y = top.y; for (const [a, b] of [[0, 0], [0.45, 0], [-0.45, 0], [0, 0.4], [0, -0.4], [1.0, 0]]) { const P = top.clone().addScaledVector(f0, a * sr).addScaledVector(r0, b * sr);   // the seat + the footprint (legs forward)
        rc.set(P.add(v3(0, 2 * sb, 0)), v3(0, -1, 0)); rc.far = 4 * sb; const h = rc.intersectObject(B.g, true).find(x => vis(x.object)); if (h) y = Math.max(y, h.point.y); }
      top.y = y; } const chR = E.S(rider, top, ry, { t, sit: 1, calm: true, nostance: true, face: o.face ?? 'friendly' });
    SET.aim(rider, 'LegL', 1.35, 0, -0.08); SET.aim(rider, 'LegR', 1.35, 0, 0.08); chR.g.updateMatrixWorld(true); const bt = torsoPt(rider, 0, -1, 0.2); chR.g.position.add(top.clone().sub(bt)).add(v3(0, 0.02 * sr, 0));
    const f = fwdOf(ry), rt = rightOf(ry); const off = o.offer ?? 0.5; const X = torsoPt(rider, -0.5, 0.2, -1).addScaledVector(f, (0.45 + 0.45 * off) * sr).addScaledVector(rt, -0.55 * off * sr);
    SET.reach2(rider, 'ArmL', X); SET.aim(rider, 'ArmR', 0.3, 0, 0.25); hold(rider, 'cup', 'flat'); const h = SET.hand(rider, 'ArmL');
    const th = SET.thermos20(h.clone().add(v3(0, 0.1 * sr, 0)).addScaledVector(f, 0.05 * sr), new THREE.Quaternion().setFromAxisAngle(f, 0.15 * off), { s: sr / S('dan') }); return { ch: chR, thermos: th }; };
  SET.crackKnuckles20 = (id, p, ry, t, o = {}) => { const ch = SET.knuckles(id, p, ry, t, { face: o.face ?? 'smirk' }); const sc = S(id); const hR = SET.hand(id, 'ArmR');
    for (const t0 of o.t0 || [0.3, 1.2]) SET.gravel20(hR.clone().add(v3(0, -0.05 * sc, 0)), t0, t, { n: 7, s: sc, seed: Math.round(t0 * 100) + 3, gy: o.gy }); return { ch }; };

  // ------------------------------------------------------------------------------------------- 8 reset
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; } K.used[name] = 0; }
    for (const id of Object.keys(K.H20used)) { const hs = K.H20[id]; if (hs) for (const h of Object.values(hs)) h.visible = false; } K.H20used = {};
    if (K.belly) K.belly.scale.copy(K.bellyS);
    K.sw = {}; K.wet = {}; if (K.noGlasses) { K.noGlasses = false; if (CH.dan) CH.dan.face = null; }
    for (const id of Object.keys(ROLE)) { if (ROLE[id]) SET.role20(id, null); delete ROLE[id]; }
    if (CH.dan) CH.dan.g.scale.set(1, 1, 1);
    K.applyRig(); };
  K.after = t => { K.dressDan(t); K.dressDoor(t); K.dressWet(t); K.dressKyle(); K.dressMayor(); };
  K.reset();
  console.warn('cast20 heights', JSON.stringify(Object.fromEntries(['dan', 'v29', 'mayor', 'mom', 'mia', 'k1', 'k8', 'tod', 'lk1', 'v33'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))),
    'hoodie', Object.keys(HB).filter(k => HB[k]).join(','), 'kyHair', !!K.kyHair, 'belly', !!K.belly, 'hands', Object.keys(K.H20).length, 'lines', STARTS.length);
  return K;
}

export function castReset20(E) { castReset19(E); if (K && K.reset) K.reset(); }
export function castAfter20(E, t = 0) { castAfter19(E); if (K && K.after) K.after(t); }
