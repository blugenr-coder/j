// s21 "Never Stop Pushing": THE CAST (cast part). Extends cast20.js (-> cast19 -> cast18 -> cast17 -> cast15 -> cast14 -> cast12).
// sets.js: cast(E) calls cast21(E) INSTEAD of cast20(E); reset(E, t, i) calls castReset21(E) FIRST; after(E, t, i) calls
// castAfter21(E, t). EXTRAS gets CAST21_EXTRAS (made by SET.crowd before cast21 runs, so every older layer dresses them too:
// socks, round faces, stances). Everything is a pure function of t; pools are handed out in call order inside one frame.
// Modelled parts: src/models/t21_cast.py -> assets/t21_cast.glb (+ textures/t21c_*.png); faces: src/faces_r21.py -> faces/r21_* +
// dg_r21_*; the walker is LIB assets/cl_walker.glb (tennis balls modelled in). Check sheets: web/test/cast21.js (TEST=cast21).
//
// WHO (ids)   avatar          #21 look                                                                       height (x Daniel)
//   dan       av2_daniel      GLASSES on every face (dg_ faces automatic), DARK hair (cast19 blue-black, re-checked under the #21
//                             looks), the blue hoodie ('fit'), jeans, red sneakers; holds the RED book (SET.holdBook21)        1.00
//   mia       av2_sophie x.76 yellow + two pigtails (cast18/19), her YELLOW picture book                                       0.78
//   mom       av2_mom         a GREEN CARDIGAN (knit, open over her top, cream buttons, rib cuffs + hem) instead of cast20's
//                             apron; the brown bun + her glasses; the WOODEN SPOON (SET.spoon21)                               1.19
//   dad       av2_dad         brown beard + red plaid (cast17/18), big shoulders (av2_dad)                                       1.22
//   gary      av_crowd_05     MR. GARY: BALD (hair + glasses hidden), a BROWN CARDIGAN (V over a cream shirt, buttons, pockets),
//                             grey-brown slacks, brown corduroy SLIPPERS (modelled, socks / sneakers hidden)                   1.12
//   mayor     av2_mayor       (cast20) top hat, grey mustache, red sash, belly + the MEGAPHONE (SET.megaphone21)                1.30
//   gma       av_crowd_06     (cast18) GRANDMA: grey buns, lavender cardigan + the WALKER (tennis balls; SET.walkerPush21)      1.08
//   baker     av_lunchlady    (cast15) white chef's jacket + toque
//   bride     av_crowd_13     THE BRIDE: a white satin bodice + lace sleeves, the A-line WEDDING SKIRT + the VEIL + tiara (bpy)  1.12
//   groom     av_crowd_03     THE GROOM: a black suit (lapels, a white shirt V), black trousers, a BOW TIE + a white boutonniere 1.20
//   tchr      av_teacher      (cast19) THE TEACHER: green argyle vest, round glasses; holds the REPORT CARD (SET.holdCard21)     1.15
//   bkid      av_crowd_23     THE BIRTHDAY KID: a striped PARTY HAT (bpy), frosting on the nose (SET.frosting21)                0.85
//   v0..v35, t1..t6, k1..k8, gpa, jog, pboy, tman, drv ...  the townsfolk crowd (SET.pushCrew21 puts them on a pole)
//
// FACES (#21 short names, src/faces_r21.py; Daniel's dg_ versions automatic):
//   'strain' (gritted teeth, everyone pushing), 'straint' (Mia straining, wet eyes), 'stern' (Mom's nag face), 'realise' (Daniel
//   26-27), 'squint' (the first sunshine), 'awe' (looking up), 'shout' (STOP PUSHING!), 'sleepy' (nodding off)
//   + older: 'normal' / 'friendly' (calm), 'fright' / 'huge' (scared), 'brave' (determined), 'happy' / 'grin', 'doze' / 'snore'
//   (asleep), 'tears' / 'lip' (Mia sad), 'kiss', 'dazed', 'yell'.
//   Daniel: calm 'friendly' | 'normal', scared 'fright', realising 'realise', determined 'brave', happy 'happy' | 'squint'
//   Mia: sleepy 'sleepy' | 'doze', strained 'straint', happy 'grin'.  Mom: stern 'stern', smiling 'happy'.
//
// POLES. A pole for the helpers = { A, B, r0, r1, len } in WORLD space: A the butt axis point, B the stone end, the radius r0 at
//   A -> r1 at B. SET.pole21(p) makes one from a street21 pole (SET.poles21[i] / SET.lots21[key].pole, after SET.aimPoles21());
//   SET.mkPole21(A, B, r0, r1) from two points. SET.poleS21(pl, h, gy) = the axis distance s from A where the axis is h above
//   the ground. SET.poleD21(pl, P) = the signed distance of P to the pole SURFACE (< 0 = inside).
//
// POSE HELPERS (pure in t / k; o.gy ground (x, z) -> y (default SET.gy); feet ON gy; hands ON surfaces: every hand is solved
//   numerically so the closest point of the hand mesh + arm end TOUCHES the pole / plane (|gap| < 1 cm) and nothing goes in;
//   the body is kept off the pole (clearance >= 0). Each returns { ch, err (worst hand gap, m), clear (body-to-pole, m), ... }:
//   SET.push21(id, pl, s, side, t, o)       THE PUSH POSE: beside the pole at axis distance s (side +1 = the pole on his RIGHT,
//                                       -1 his left), facing along it toward the stone turned o.yaw (0.75 rad) in to it, leaning
//                                       o.lean (30 deg) forward, legs staggered (o.stride), BOTH palms flat ON the shaft o.spread
//                                       apart, a strain pulse + shake (o.shake 0..1, default 0.3), face o.face ('strain')
//   SET.pushCrew21(pl, ids, t, o)       a whole crew on one pole: alternate sides, stations along the shaft by height (chest /
//                                       shoulder / overhead), o.n, o.faces; returns [results]
//   SET.backRead21(id, pl, t, o)        DANIEL: his BACK against the pole, leaning back on it, feet braced forward, reading the red
//                                       book in both hands (o.book 'red'), o.look (a world point: a glance at camera, o.lookK 0..1),
//                                       o.at (the axis height of his back, default chest)
//   SET.shoulderPush21(id, pl, t, o)    DAD: side-on, his RIGHT shoulder (o.side) driven into the pole, leaning in, legs braced
//                                       wide, the near palm flat on the shaft above, the other fist clenched; 'brave'
//   SET.asleepWall21(id, wall, p, t, o) DAD ASLEEP standing against a wall (wall = { p, n }: a point + the normal into the room):
//                                       leaning in, cheek on the wall, arms limp, FEET STILL CHURNING (a walk cycle in place), 'snore'
//   SET.nodOff21(id, pl, s, side, k, t, o)  MIA nodding off on her feet at the pole: k 0 awake .. 1 asleep (head drops in nods,
//                                       'sleepy' -> 'doze'), o.slide 0..1 her hands slide down the shaft
//   SET.cakePush21(id, cake, pl, t, o)  THE BIRTHDAY KID: bent over the table, FOREHEAD on the cake side point (cake = { p (the
//                                       contact on the cake side), dir (push direction) }), both hands on the pole if it is in reach
//                                       (else flat on o.table y), frosting on his nose (o.frosting)
//   SET.walkerPush21(id, pl, s, side, t, o)  GRANDMA pushing the pole with her WALKER: the walker's front bar ON the shaft, her
//                                       hands on its grips, leaning, little steps (o.dist); the walker is placed + returned
//   SET.couplePush21(a, b, pl, s, t, o) THE WEDDING COUPLE on one pole: a (bride) on its left, b (groom) on its right, both pushing,
//                                       leaning in over the shaft until their CHEEKS TOUCH, faces turned to o.look; o.kiss 0..1
//   SET.bentWalk21(id, p, ry, dist, t, o)  walking BENT IN HALF under the robe (o.bend 1.35 rad), head up; o.point (world): the
//                                       right arm points there (Mom: with the spoon if o.spoon), o.still: standing bent
//   SET.shake21(id, a, t)               ARMS SHAKING on top of any pose (a 0..1)
//   SET.backPush21(front, back, pl, s, side, t, o)  BACK TO BACK: front pushes the pole (push21, 'straint'), back stands behind
//                                       her facing the other way, leaning his back onto her back (touching), legs braced, palms on
//                                       his knees... no: hands braced on his thighs; returns { gap }
//   SET.palmPush21(id, plane, p, t, o)  BARE-HAND PUSH on a stone face (plane = { p, n } toward him): facing it, leaning o.lean (40
//                                       deg), both palms flat ON it at shoulder height, sliding down by o.slide (m)
//   SET.lookBook21(id, p, ry, k, t, o)  holding the open book: k 0 looking UP ('awe' / o.face0) .. 1 looking DOWN at the book
//                                       ('realise' / o.face1)
//   SET.runWave21(id, p, ry, dist, t, o) running (cast15 run) with BOTH arms up waving over his head, 'shout'
//   SET.shoutUp21(id, p, ry, t, o)      standing, head back, arms spread up + out, 'shout'
//   SET.pullBack21(dad, mom, mia, p, ry, k, t, o)  DAD PULLS THE FAMILY BACK: walking backwards from p (k 0 .. 1 over o.dist 3 m),
//                                       his left hand holding Mom's right hand, his right Mia's left; they follow, looking up
//   SET.letGo21(id, pl, s, side, k, t, o)  LETTING GO: k 0 the push pose .. 1 stepped back off the pole, palms up and open, 'fright'
//   SET.awe21(id, p, ry, t, o)          looking UP in awe: head back o.up (0.55), arms slack, 'awe'
//   SET.squint21(id, p, ry, t, o)       the first sunshine: the right hand flat over the brow shading the eyes, 'squint'; o.both
//   SET.hatBonk21(id, tb, t, o)         (after the pose) the PEBBLE BONK on the Mayor's top hat at time tb: the hat squashes +
//                                       tips, his head jolts down, 'dazed' for 0.8 s
//   SET.garyMailbox21(slot, k, t, o)    MR. GARY in the mailbox: slot = { p (the slot centre), n (out of the box), y0 (the box
//                                       floor) }; k 0 hidden .. 1 head + right arm out of the slot, WAVING (o.wave), 'happy'
//   SET.momPoint21(id, p, ry, X, t, o)  MOM spins round (o.spin 0..1: from her back to the camera) and POINTS the wooden spoon at
//                                       X, the other hand on her hip, 'stern'
//   SET.megaphonePose21(id, p, ry, t, o) THE MAYOR shouting into the megaphone (at his mouth, the horn forward + up), the left fist
//                                       pumping; o.gy = the crate top; 'yell'
//   SET.holdCard21(id, p, ry, t, o)     the TEACHER holding the report card up in both hands, face forward
// PROPS (world, pooled; each returns the Object3D):
//   SET.holdBook21(id, kind, o)         after a pose: the open book ('red' | 'yellow') in BOTH hands in front of the chest, tilted
//                                       to his eyes (o.dist, o.h, o.tilt), the hands ON its covers. Returns { book, err }
//   SET.bookAt21(kind, P, Q, o)         the open book at a world pose (origin = the spine centre, +Z = the pages' face, +Y = the top)
//   SET.spoon21(id, arm)                the wooden spoon in that hand (along the arm, the bowl out) / SET.spoonAt21(P, Q, o)
//   SET.megaphoneAt21(P, Q, o)  SET.cardAt21(P, Q, o)  SET.walkerAt21(P, ry, o)
// DRESSING SWITCHES (this frame): SET.frosting21(on) (bkid's nose), SET.veil21(on) (default on), SET.partyHat21(on) (default on)
import { cast20, castReset20, castAfter20, CAST20_EXTRAS } from './cast20.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST21_EXTRAS = [['gary', 'av_crowd_05'], ['bride', 'av_crowd_13'], ['groom', 'av_crowd_03'], ['bkid', 'av_crowd_23']];
export { CAST20_EXTRAS };
const HEIGHTS21 = { gary: 1.05, bride: 1.12, groom: 1.2, bkid: 0.85 };
const HAND21 = ['gary', 'bride', 'groom', 'bkid', 'tchr', 'baker', 'gpa', 'jog', 'pboy', 'tman', 'drv', 't4', 't5', 't6'];

let GLB = null, WALKER = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../assets/t21_cast.glb', import.meta.url).href); } catch (e) { console.warn('cast21: no t21_cast.glb', e && e.message); }
try { WALKER = await new GLTFLoader().loadAsync(new URL('../../assets/cl_walker.glb', import.meta.url).href); } catch (e) { console.warn('cast21: no cl_walker.glb', e && e.message); }
const FACES21 = ['r21_strain', 'r21_straint', 'r21_stern', 'r21_realise', 'r21_squint', 'r21_awe', 'r21_shout', 'r21_sleepy'];
const SHORT21 = Object.fromEntries(FACES21.map(n => [n.slice(4), n]));
const IMGS = {};
await Promise.all([...FACES21, ...FACES21.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast21: face not loaded', n); } }));
const TEXN = ['t21c_card', 't21c_pages', 't21c_pic', 't21c_cover_red', 't21c_cover_yel'];
const TIMG = {};
await Promise.all(TEXN.map(async n => { try { const im = new Image(); im.src = new URL(`../../textures/${n}.png`, import.meta.url).href; await im.decode(); TIMG[n] = im; } catch (e) { console.warn('cast21: tex not loaded', n); } }));

let K = null;
export function cast21(E) {
  const { THREE, PI, v3, CH, SET, AVMETA } = E;
  for (const [id, av] of CAST21_EXTRAS) if (!CH[id] && E.RBX[av]) E.makeChar(id, { av });
  const K20 = cast20(E);
  K = { E, used: {}, pools: {}, H21: {}, H21used: {}, sw: {}, dress: {}, hpts: new WeakMap() };
  // ------------------------------------------------------------------------------------------- 0 faces, heights
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT21[k] ? 'f_' + (ch.o.glasses && !K20.noGlasses ? 'dg_' : '') + SHORT21[k] : k); }
  { const dIn = CH.dan.g.children[0];
    for (const [id, r] of Object.entries(HEIGHTS21)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  { const inner = SET.bodyH, H21 = {}; const measure = id => { const ch = CH[id], g = ch.g, p0 = g.position.clone(), r0 = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
      if (ch.base) for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); }
      g.updateMatrixWorld(true); const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
      const top = wb(partMesh(ch, 'Head')).max.y, bot = Math.min(wb(partMesh(ch, 'LegL')).min.y, wb(partMesh(ch, 'LegR')).min.y); g.position.copy(p0); g.rotation.copy(r0); g.updateMatrixWorld(true); return top - bot; };
    for (const id of Object.keys(HEIGHTS21)) if (CH[id]) H21[id] = measure(id);
    SET.bodyH = id => HEIGHTS21[id] && CH[id] ? (H21[id] ?? (H21[id] = measure(id))) : inner(id); }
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
  const SC = id => CH[id].sc / 0.407 * 0.407;   // world per stud of this person (ch.sc)
  const ST = id => CH[id].sc;                    // world per stud
  const idH = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };
  const world = E.world, OFF = v3(0, -500, 0);
  const node = n => GLB && GLB.scene.getObjectByName(n);
  function partMesh(ch, k) { return k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh)); }
  const torsoPt = SET.torsoPt19;
  const hold = (id, L, R, o) => { if (SET.hands) SET.hands(id, L, R, o); };

  // ------------------------------------------------------------------------------------------- 1 hands for the #21 extras
  { const SHAPES = { open: { c: [0, 0, 0, 0], sp: 0.02, th: [0.15, 0.25] }, flat: { c: [0, 0, 0, 0], sp: 0.0, th: [0.0, 0.0] }, five: { c: [0, 0, 0, 0], sp: 0.2, th: [1.0, 0.0] },
      fist: { c: [1.5, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, point: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, claw: { c: [0.9, 0.95, 0.95, 0.9], sp: 0.2, th: [0.9, 0.7] },
      cup: { c: [0.6, 0.65, 0.65, 0.6], sp: 0.05, th: [0.7, 0.4] }, pinch: { c: [0.55, 0.6, 1.55, 1.5], sp: 0, th: [0.9, 0.5] }, two: { c: [0, 0, 1.55, 1.5], sp: 0.14, th: [0.25, 1.1] } };
    const skinOf = ch => { const m = AVMETA[ch.o.av] || { skin: [0.9, 0.75, 0.6] }; return new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace); };
    const capG = new THREE.CapsuleGeometry(0.09, 0.2, 4, 10), capT = new THREE.CapsuleGeometry(0.1, 0.16, 4, 10);
    const palmG = (() => { const s = new THREE.Shape(), w = 0.36, h = 0.5, r = 0.12; s.moveTo(-w + r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, r); s.quadraticCurveTo(-w, 0, -w + r, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -0.11); g.rotateX(PI); return g; })();
    const makeHand = (ch, side) => { const g = new THREE.Group(); g.name = 'Hand21' + side; const m = new THREE.MeshStandardMaterial({ color: skinOf(ch), roughness: 0.6 });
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
    const hasHand = ch => ['ArmL', 'ArmR'].every(a => ch.P[a].children.some(n => /^Hand(17|20)/.test(n.name)));
    for (const id of HAND21) { const ch = CH[id]; if (!ch || hasHand(ch)) continue; K.H21[id] = {};
      for (const [arm, side] of [['ArmL', -1], ['ArmR', 1]]) { const h = makeHand(ch, side); h.position.set(0.5 * side, -1.5 + 0.35, 0); ch.P[arm].add(h); K.H21[id][arm] = h; } }
    const inner = SET.hands;
    SET.hands = (id, L, R, o = {}) => { const hs = K.H21[id]; if (!hs) return inner(id, L, R, o); K.H21used[id] = true;
      for (const [arm, sh, w] of [['ArmL', L, o.wL], ['ArmR', R, o.wR]]) { const h = hs[arm]; if (!sh) { h.visible = false; continue; } h.visible = true; shapeHand(h, sh); const [p, y, r] = w || [0, 0, 0]; h.rotation.set(p, y, r); } };
    const tipIn = SET.fingerTip; SET.fingerTip = (id, arm = 'ArmR', f = 0) => { const hs = K.H21[id]; if (!hs) return tipIn(id, arm, f); CH[id].g.updateMatrixWorld(true); return hs[arm].userData.fingers[f].j2.localToWorld(v3(0, -0.25, 0)); }; }
  // the visible hand group of an arm (cast17 / cast20 / cast21 hands)
  const handG = (id, arm) => CH[id].P[arm].children.find(n => /^Hand(17|20|21)/.test(n.name) && n.visible) || null;

  // ------------------------------------------------------------------------------------------- 2 body paint (cast19 / cast20's method, own copy)
  const PARTS = [['Torso', 'T'], ['Left_Arm', 'AL'], ['Right_Arm', 'AR'], ['Left_Leg', 'LL'], ['Right_Leg', 'LR']];
  const bodyMeshes = ch => { const L = []; ch.g.traverse(n => { if (n.isMesh && PARTS.some(([s]) => n.name.endsWith('_' + s))) L.push(n); }); return L; };
  const curMap = ch => { const m = bodyMeshes(ch)[0]; return m ? m.material.map : null; };
  const srcMap = ch => { const R = E.RBX[ch.o.av]; let mp = null; if (R) R.scene.traverse(n => { if (!mp && n.isMesh && n.name.endsWith('_Torso') && n.material && n.material.map) mp = n.material.map; }); return mp || curMap(ch); };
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
  const paintBody = (id, fn, o = {}) => { const ch = CH[id]; if (!ch) return null; const src = o.src || curMap(ch); if (!src || !src.image) { console.warn('cast21: no body map', id); return null; }
    const im = src.image, W2 = im.width, Hh = im.height, c = document.createElement('canvas'); c.width = W2; c.height = Hh; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, W2, Hh), px = D.data, M = bodyMap(ch, W2, Hh); const skin = ((AVMETA[ch.o.av] || {}).skin || [0.9, 0.75, 0.6]).map(v => Math.round(255 * v));
    const q = { part: '', x: 0, y: 0, z: 0, side: '', rgb: [0, 0, 0], skin, u: 0, v: 0 };
    for (let k = 0, n = W2 * Hh; k < n; k++) { if (!M.part[k]) continue; const i = 4 * k;
      q.part = PARTS[M.part[k] - 1][1]; q.x = M.X[k] / 255; q.y = M.Y[k] / 255; q.z = M.Z[k] / 255; q.side = SIDES[M.SD[k]]; q.rgb[0] = px[i]; q.rgb[1] = px[i + 1]; q.rgb[2] = px[i + 2];
      q.u = (k % W2) / W2; q.v = Math.floor(k / W2) / Hh; const r = fn(q); if (!r) continue; px[i] = cl(r[0], 0, 255); px[i + 1] = cl(r[1], 0, 255); px[i + 2] = cl(r[2], 0, 255); px[i + 3] = 255; }
    g.putImageData(D, 0, 0);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = src.flipY; tx.wrapS = src.wrapS; tx.wrapT = src.wrapT; tx.anisotropy = 4; tx.needsUpdate = true;
    return tx; };
  const setMap = (ch, tx) => { for (const n of bodyMeshes(ch)) if (n.material.map !== tx) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; } };
  const across = q => q.side === 'F' || q.side === 'B' || q.side === 'U' || q.side === 'D' ? q.x : q.z;
  const nz = (a, b) => { const f = s => s - Math.floor(s); return f(Math.sin(a * 127.1 + b * 311.7) * 43758.5453); };
  const flat = (base, q, j = 0.04) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700); return base.map(c => c * s); };
  const knit = (base, q, j = 0.05) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700) + 0.05 * Math.sin(q.u * 2400); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  // dress(id, tx): this person wears tx; castAfter21 puts it back after the older layers' per-frame map resets (cast19's dressing
  // re-applies the map it saved; we swap only when the map on the body is that one, so pajama swaps etc. still win)
  const dress = (id, tx) => { if (!tx || !CH[id]) return; K.dress[id] = { from: curMap(CH[id]), to: tx }; setMap(CH[id], tx); };
  // MOM: a GREEN CARDIGAN (open front over her own top, cream buttons on the left edge, rib hem + cuffs), painted on her own avatar map
  if (CH.mom) dress('mom', paintBody('mom', q => {
    const G = [62, 132, 74], GR = [48, 106, 58], BT = [244, 232, 200];
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'U' && Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22) return null;   // the neck
      if (q.side === 'F') { const d = Math.abs(a - 0.5);
        if (d < 0.13 + 0.12 * cl((q.y - 0.55) / 0.45)) return null;                  // the open front: her top shows (a V toward the neck)
        if (d < 0.2 + 0.12 * cl((q.y - 0.55) / 0.45)) { if (a > 0.5 && Math.abs(((q.y * 6) % 1) - 0.5) < 0.09 && q.y < 0.86 && q.y > 0.12 && d < 0.18 + 0.12 * cl((q.y - 0.55) / 0.45)) return flat(BT, q, 0.02); return knit(GR, q); }   // the button bands
        if (q.y > 0.2 && q.y < 0.36 && d > 0.24 && d < 0.42) return Math.abs(q.y - 0.36) < 0.02 ? knit(GR, q) : knit(G.map(c => c * 0.93), q);   // the pockets
      }
      if (q.y < 0.08) return knit(GR, q);                                             // the rib hem
      return knit(G, q); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.09) return knit(GR, q); return knit(G, q); }
    return null; }, { src: srcMap(CH.mom) }));
  // MR. GARY: a BROWN CARDIGAN (V over a cream shirt + a collar, buttons, two pockets, elbow patches), grey-brown slacks
  if (CH.gary) dress('gary', paintBody('gary', q => {
    const BR = [118, 78, 46], BD = [92, 60, 36], SH = [236, 226, 204], SL = [118, 110, 98];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22 ? null : knit(BR, q);
      if (q.side === 'F') { const v = 0.06 + 0.28 * cl((q.y - 0.45) / 0.55);
        if (d < v) { if (q.y > 0.9 && d < 0.14 && d > 0.04) return flat(SH.map(c => c * 0.92), q, 0.02); return flat(SH, q, 0.02); }   // the shirt V + collar points
        if (d < v + 0.05) return knit(BD, q);
        if (d < v + 0.09 && a > 0.5 && Math.abs(((q.y * 5) % 1) - 0.5) < 0.1 && q.y < 0.6) return flat([60, 40, 26], q, 0.02);   // the buttons
        if (q.y > 0.12 && q.y < 0.32 && d > 0.22 && d < 0.42) return Math.abs(q.y - 0.32) < 0.025 ? knit(BD, q) : knit(BR.map(c => c * 0.95), q); }
      if (q.y < 0.07) return knit(BD, q);
      return knit(BR, q); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.08) return knit(BD, q); if (q.y > 0.4 && q.y < 0.6 && (q.side === 'B' || q.side === 'L' || q.side === 'R') && Math.abs(across(q) - 0.5) < 0.3) return flat([96, 70, 48], q, 0.03); return knit(BR, q); }
    if (isLeg(q)) { if (q.side === 'D') return null; return flat(SL, q, 0.06); }
    return null; }, { src: srcMap(CH.gary) }));
  // THE BRIDE: a white satin bodice (a sweetheart neckline: the skin of the shoulders above it), white lace sleeves, white legs
  if (CH.bride) dress('bride', paintBody('bride', q => {
    const W = [246, 242, 236], L = [238, 232, 226];
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'F' && q.y > 0.78 + 0.06 * Math.abs(Math.sin((a - 0.5) * 6.3))) return flat(q.skin, q, 0.01);
      if ((q.side === 'B') && q.y > 0.82) return flat(q.skin, q, 0.01);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.24 ? flat(q.skin, q, 0.01) : flat(q.skin, q, 0.01);
      return flat(W, q, 0.03); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y > 0.88) return flat(q.skin, q, 0.01); const lace = (Math.sin(q.u * 900) * Math.sin(q.v * 900) > 0.3) ? 0.93 : 1; return flat(L.map(c => c * lace), q, 0.03); }
    if (isLeg(q)) { if (q.side === 'D') return null; return flat(W, q, 0.03); }
    return null; }, { src: srcMap(CH.bride) }));
  // THE GROOM: a black suit (satin lapels, a white shirt V), black trousers, white shirt cuffs
  if (CH.groom) dress('groom', paintBody('groom', q => {
    const BK = [30, 30, 34], LP = [16, 16, 18], WH = [244, 244, 240];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'F') { const v = 0.04 + 0.2 * cl((q.y - 0.5) / 0.5); if (d < v) return flat(WH, q, 0.02); if (d < v + 0.1 && q.y > 0.45) return flat(LP, q, 0.02);
        if (d < 0.05 && q.y < 0.5 && Math.abs(((q.y * 6) % 1) - 0.5) < 0.12 && q.y > 0.15) return flat([60, 60, 66], q, 0.02); }
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22 ? null : flat(BK, q, 0.04);
      return flat(BK, q, 0.04); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.06) return flat(WH, q, 0.02); return flat(BK, q, 0.04); }
    if (isLeg(q)) { if (q.side === 'D') return null; return flat([26, 26, 30], q, 0.04); }
    return null; }, { src: srcMap(CH.groom) }));

  // ------------------------------------------------------------------------------------------- 3 the bpy parts (attach to joints)
  const rest = id => { const ch = CH[id]; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); ch.g.scale.set(1, 1, 1); ch.g.updateMatrixWorld(true); };
  const fixMats = o => o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true;
    if (/^t21c_/.test(n.material.name) && !n.material.map && !n.material.userData.lin21) { n.material.color.convertSRGBToLinear(); n.material.userData.lin21 = 1; }
    if (/t21c_tulle/.test(n.material.name)) { n.material.transparent = true; n.material.opacity = 0.62; n.material.depthWrite = false; n.material.side = THREE.DoubleSide; n.renderOrder = 3; }
    if (/t21c_(satin|lace|sash)/.test(n.material.name)) n.material.side = THREE.DoubleSide; } });
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; rest(id); const inner = ch.g.children[0];
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    fixMats(o); o.visible = true; return o; };
  const legBox = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrix); };
  const fitLeg = (o, ch, k) => { const b = legBox(ch, k), sz = b.getSize(v3()); o.position.set((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); o.scale.set(sz.x, sz.y / 2, sz.z); ch.P[k].add(o); };
  K.worn = {};
  if (CH.bride) { K.worn.skirt = attach('bride', 'bride_skirt', 'Torso'); K.worn.veil = attach('bride', 'bride_veil', 'Head'); }
  if (CH.groom) { K.worn.bowtie = attach('groom', 'bowtie', 'Torso'); K.worn.bout = attach('groom', 'boutonniere', 'Torso'); }
  if (CH.bkid) K.worn.hat = attach('bkid', 'party_hat', 'Head');
  if (CH.gary) { const src = node('slipper'); K.worn.slip = [];
    if (src) for (const k of ['LegL', 'LegR']) { const z = src.clone(true); fixMats(z); z.name = 'Slipper21'; fitLeg(z, CH.gary, k); K.worn.slip.push(z); }
    K.garyHide = []; CH.gary.g.traverse(n => { if (n.isMesh && /Accessory|Glasses/i.test(n.name)) K.garyHide.push(n); }); }
  // the frosting blob on the birthday kid's nose (a soft white dollop + a pink sprinkle), parented to the head mesh
  if (CH.bkid) { rest('bkid'); const HM = CH.bkid.P.HeadMesh, hb = new THREE.Box3().setFromObject(HM), sc = ST('bkid');
    const P = v3((hb.min.x + hb.max.x) / 2, hb.min.y + (hb.max.y - hb.min.y) * 0.38, hb.min.z - 0.02 * sc);
    const g = new THREE.Group(); g.name = 'Frosting21'; const fm = new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.45 });
    const blob = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), fm); blob.scale.set(0.22, 0.14, 0.12); g.add(blob);
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), fm); b2.scale.set(0.1, 0.08, 0.08); b2.position.set(0.12, 0.1, -0.02); g.add(b2);
    for (const [x, y, c] of [[-0.08, 0.06, 0xff5c8a], [0.06, -0.04, 0x5cc8ff], [0.1, 0.04, 0xffd23c]]) { const s = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.04, 2, 6), new THREE.MeshStandardMaterial({ color: c })); s.position.set(x, y, -0.1); s.rotation.z = x * 20; g.add(s); }
    g.traverse(n => { if (n.isMesh) n.castShadow = true; });
    const ws = HM.getWorldScale(v3()).x; g.position.copy(HM.worldToLocal(P.clone())); g.scale.setScalar(sc / ws); g.visible = false; HM.add(g); K.frost = g; }

  // ------------------------------------------------------------------------------------------- 4 props (pools)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const texOf = n => { const im = TIMG[n]; if (!im) return null; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; };
  const TEXS = Object.fromEntries(TEXN.map(n => [n, texOf(n)]));
  const prop = name => () => { const g = new THREE.Group(); g.name = name + '_p21'; const src = node(name); if (!src) return g; const o = src.clone(true); fixMats(o);
    o.traverse(n => { if (!n.isMesh) return; const mn = n.material.name; const map = { t21c_card: 't21c_card', t21c_page: 't21c_pages', t21c_pic: 't21c_pic', t21c_coverart: 't21c_cover_red', t21c_ycoverart: 't21c_cover_yel' }[mn];
      if (map && TEXS[map]) { n.material.map = TEXS[map]; n.material.color.set(0xffffff); n.material.needsUpdate = true; } });
    o.position.set(0, 0, 0); o.quaternion.identity(); const h = new THREE.Group(); h.add(o); g.add(h); g.userData.h = h; return g; };
  pool('spoon', 3, prop('spoon')); pool('mega', 1, prop('megaphone')); pool('bookR', 2, prop('readbook_red')); pool('bookY', 2, prop('readbook_yel')); pool('card', 1, prop('report_card'));
  pool('walker', 2, () => { const g = new THREE.Group(); g.name = 'walker_p21'; if (!WALKER) return g; const o = WALKER.scene.clone(true); o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); g.add(o); return g; });
  // the walker's grips + front bar (its own space, metres): measured from the GripFoam / frame vertices
  K.wk = (() => { if (!WALKER) return null; const grip = [], all = new THREE.Box3(); WALKER.scene.updateMatrixWorld(true);
    WALKER.scene.traverse(n => { if (!n.isMesh) return; const P = n.geometry.attributes.position, gr = n.geometry.groups, mats = Array.isArray(n.material) ? n.material : [n.material];
      const idx = n.geometry.index; const isGrip = vi => { if (!gr || !gr.length) return /Grip/i.test(mats[0].name); return false; };
      for (let i = 0; i < P.count; i++) all.expandByPoint(v3().fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld));
      if (/Grip/i.test(n.material.name || '')) for (let i = 0; i < P.count; i++) grip.push(v3().fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld)); });
    const pts = []; WALKER.scene.traverse(n => { if (!n.isMesh) return; const P = n.geometry.attributes.position, st = Math.max(1, Math.floor(P.count / 300)); for (let i = 0; i < P.count; i += st) pts.push(v3().fromBufferAttribute(P, i).applyMatrix4(n.matrixWorld)); });
    return { all, grip, pts }; })();
  if (K.wk) console.warn('cast21 walker box', JSON.stringify([K.wk.all.min.toArray().map(x => +x.toFixed(3)), K.wk.all.max.toArray().map(x => +x.toFixed(3))]), 'grip pts', K.wk.grip.length);
  const placeProp = (name, P, Q, s) => { const g = take(name); if (!g) return null; g.position.copy(P); g.quaternion.copy(Q || new THREE.Quaternion()); g.scale.setScalar(s); g.updateMatrixWorld(true); return g; };
  SET.bookAt21 = (kind, P, Q, o = {}) => placeProp(kind === 'yellow' ? 'bookY' : 'bookR', P, Q, o.s ?? ST('dan') * 0.85);
  SET.spoonAt21 = (P, Q, o = {}) => placeProp('spoon', P, Q, o.s ?? ST('mom'));
  SET.megaphoneAt21 = (P, Q, o = {}) => placeProp('mega', P, Q, o.s ?? ST('mayor'));
  SET.cardAt21 = (P, Q, o = {}) => placeProp('card', P, Q, o.s ?? ST('tchr'));
  SET.walkerAt21 = (P, ry, o = {}) => { const g = take('walker'); if (!g) return null; g.position.copy(P); g.rotation.set(0, ry, 0); g.scale.setScalar(o.s ?? 1.2); g.updateMatrixWorld(true); return g; };
  // a quaternion from the prop's local axes: X, Y, Z (world, orthonormal)
  const basisQ = (X, Y, Z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));

  // ------------------------------------------------------------------------------------------- 5 POLES + contact maths
  const UP = v3(0, 1, 0);
  SET.mkPole21 = (A, B, r0 = 0.43, r1 = 0.38) => ({ A: A.clone(), B: B.clone(), r0, r1, len: A.distanceTo(B), D: B.clone().sub(A).normalize() });
  SET.pole21 = p => { const G = p.shaft.parent; G.updateMatrixWorld(true); return SET.mkPole21(G.localToWorld(p.B.clone()), G.localToWorld(p.C.clone()), 0.43, 0.38); };
  const axisAt = (pl, s) => pl.A.clone().addScaledVector(pl.D, s);
  const radAt = (pl, s) => pl.r0 + (pl.r1 - pl.r0) * cl(s / pl.len);
  SET.poleD21 = (pl, P) => { const s = cl(P.clone().sub(pl.A).dot(pl.D), 0, pl.len); return P.distanceTo(axisAt(pl, s)) - radAt(pl, s); };
  SET.poleS21 = (pl, h, gy) => { const g = (gy || SET.gy)(pl.A.x, pl.A.z); return Math.max(0.2, (g + h - pl.A.y) / Math.max(0.05, pl.D.y)); };
  // sample points of an OBB (corners + edge midpoints + face centres)
  const obbPts = B => { const out = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) { if (!a && !b && !c) continue;
    out.push(B.c.clone().addScaledVector(B.ax[0], a * B.h[0]).addScaledVector(B.ax[1], b * B.h[1]).addScaledVector(B.ax[2], c * B.h[2])); } return out; };
  const bodyPts = (id, parts = ['Torso', 'Head', 'LegL', 'LegR']) => parts.flatMap(k => obbPts(SET.partBox(id, k)));
  // the hand mesh points (local positions cached per geometry) + the arm block's lower end, world
  const geoPts = m => { let L = K.hpts.get(m.geometry); if (!L) { const P = m.geometry.attributes.position, step = Math.max(1, Math.floor(P.count / 60)); L = []; for (let i = 0; i < P.count; i += step) L.push(v3().fromBufferAttribute(P, i)); K.hpts.set(m.geometry, L); } return L; };
  const handPts = (id, arm) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const out = []; const h = handG(id, arm);
    if (h) h.traverse(n => { if (n.isMesh) for (const p of geoPts(n)) out.push(p.clone().applyMatrix4(n.matrixWorld)); });
    const B = SET.partBox(id, arm); for (const a of [-1, 0, 1]) for (const c of [-1, 0, 1]) for (const b of [-1, -0.75, -0.5, -0.25, 0, 0.5]) {   // the arm block (y axis of the box = along the arm): the whole arm stays out
      out.push(B.c.clone().addScaledVector(B.ax[0], a * B.h[0]).addScaledVector(B.ax[1], b * B.h[1]).addScaledVector(B.ax[2], c * B.h[2])); }
    return out; };
  // turn the hand group so its PALM faces `into` (world dir toward the surface) and the fingers point along `fing` (world, ~tangent)
  const orientHand = (id, arm, into, fing) => { const h = handG(id, arm); if (!h) return; const n = into.clone().normalize().negate();   // local +Z = away from the surface
    const F = fing.clone().addScaledVector(n, -fing.dot(n)).normalize(); const Y = F.clone().negate(), X = v3().crossVectors(Y, n).normalize(); const Z = v3().crossVectors(X, Y);
    const qW = basisQ(X, Y, Z); const qP = h.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); h.quaternion.copy(qP.multiply(qW));
    // never bend the wrist past 95 deg off the arm line: slerp back toward the straight hand
    const ang = 2 * Math.acos(Math.min(1, Math.abs(h.quaternion.w))); if (ang > 1.66) h.quaternion.slerp(new THREE.Quaternion(), 1 - 1.66 / ang); };
  // place one hand ON a surface: dist(P) = signed distance to the surface, near(P) = { Q (closest surface point), n (out) }, fing:
  // the finger direction. The arm aims the hand end at Q + n * off; off is corrected until the closest hand point touches (|gap| < 5 mm)
  const handOn = (id, arm, near, dist, fing, o = {}) => { const sc = ST(id);   // (callers set both hand shapes first with SET.hands)
    let off = 0.28 * sc, gap = 0, reach = 0; const { O } = SET.armSph(id, arm);
    for (let it = 0; it < 10; it++) { const N = near(O); const T = N.Q.clone().addScaledVector(N.n, off); const H = SET.reach2(id, arm, T); reach = H.distanceTo(T);
      orientHand(id, arm, N.n.clone().negate(), fing(N));
      let m = Infinity; for (const p of handPts(id, arm)) m = Math.min(m, dist(p)); gap = m; if (Math.abs(m) < 0.004) break; off -= m; }
    return { gap, reach, err: Math.abs(gap) }; };
  const poleNear = (pl, s) => P => { const Q0 = axisAt(pl, s), n = P.clone().sub(Q0); n.addScaledVector(pl.D, -n.dot(pl.D)); n.normalize(); return { Q: Q0.clone().addScaledVector(n, radAt(pl, s)), n, s }; };
  const poleFing = pl => N => UP.clone().multiplyScalar(0.6).addScaledVector(pl.D, 0.8);
  const planeNear = pn => P => { const d = P.clone().sub(pn.p).dot(pn.n); return { Q: P.clone().addScaledVector(pn.n, -d), n: pn.n.clone() }; };
  const planeD = pn => P => P.clone().sub(pn.p).dot(pn.n);
  const clearOf = (id, dfn, parts) => { let m = Infinity; for (const p of bodyPts(id, parts)) m = Math.min(m, dfn(p)); return m; };
  // ---- dressing switches
  SET.frosting21 = on => { K.sw.frost = !!on; };
  SET.veil21 = on => { K.sw.veil = on; };
  SET.partyHat21 = on => { K.sw.hat = on; };
  SET.shake21 = (id, a, t) => { if (!a) return; const ch = CH[id], h = idH(id) % 97; const s = (f, p) => Math.sin(t * f + h * 0.37 + p) * 0.6 + Math.sin(t * f * 1.73 + h + p * 2) * 0.4;
    rotJ(ch, 'ArmL', a * 0.09 * s(29, 1), 0, a * 0.07 * s(33, 2)); rotJ(ch, 'ArmR', a * 0.09 * s(31, 3), 0, a * 0.07 * s(27, 4)); rotJ(ch, 'Head', a * 0.03 * s(23, 5), a * 0.03 * s(19, 6)); };

  // ------------------------------------------------------------------------------------------- 6 THE PUSH POSE
  // lean / stride: the whole body tipped forward `lean` (feet stay planted: the legs counter-rotate so both soles are level), the
  // front leg +stride, the back leg -stride (world angles), the head up to look along the pole
  const stance = (id, p, ry, t, o, lean, roll = 0) => { const ch = still(id, p, ry, t, o, 'strain'); const st = o.stride ?? 0.32, h = idH(id);
    const pulse = (o.pulse ?? 1) * 0.035 * Math.sin(t * 3.1 + h * 0.7);   // the strain pulse: a slow heave into the pole
    const L = lean + pulse; tilt(ch, ry, L, roll);
    const fL = (h % 2) ? 1 : -1;   // which leg is in front
    SET.aim(id, 'LegL', L + fL * st, 0, -0.04 - roll * 0.5); SET.aim(id, 'LegR', L - fL * st, 0, 0.04 - roll * 0.5);
    rotJ(ch, 'Head', 0.75 * L + (o.headUp ?? 0)); SET.groundFeet(id, GY(o)); return ch; };
  SET.push21 = (id, pl, s, side, t, o = {}) => { if (!CH[id]) return null; let r = null; const y0 = o.yaw ?? 0.75;
    for (let k = 0; k < 6; k++) { r = push1(id, pl, s, side, t, { ...o, yaw: Math.min(1.45, y0 + 0.14 * k) }); if (r.gap[1] < 0.012 && r.gap[0] < 0.012) break; }
    return r; };
  const push1 = (id, pl, s, side, t, o = {}) => { const ch = CH[id]; const sc = ST(id);
    const f = v3(pl.D.x, 0, pl.D.z).normalize(), ryF = ryFacing(f), rtF = rightOf(ryF), yaw = o.yaw ?? 0.75, ry = ryF - side * yaw;
    const lean = o.lean ?? 0.52, sp = (o.spread ?? 1.0) * sc, near = side > 0 ? 'ArmR' : 'ArmL', far = side > 0 ? 'ArmL' : 'ArmR';
    const sN = s - sp / 2 / Math.max(0.3, Math.hypot(pl.D.x, pl.D.z)), sF = s + sp / 2 / Math.max(0.3, Math.hypot(pl.D.x, pl.D.z));
    const Qh = axisAt(pl, s); const lat = rtF.clone().multiplyScalar(-side);   // from the axis out to his side
    const back = (o.back ?? 0.35) * sc;                                          // he stands a little behind the grip
    const put = dl => { const p = Qh.clone().addScaledVector(lat, dl).addScaledVector(f, -back); p.y = GY(o)(p.x, p.z); const c = stance(id, p, ry, t, o, lean, o.roll ?? 0);
      if (o.post) o.post(c); return c; };   // (review21 #2) the post (Mia's nod, the couple's head turn) INSIDE the clearance solve: her nodding head went 10 cm into the shaft
    const need = () => { let w = -Infinity; for (const [arm, sa] of [[near, sN], [far, sF]]) { const { O, Lh } = SET.armSph(id, arm); const Q0 = axisAt(pl, sa);
        const n = O.clone().sub(Q0); n.addScaledVector(pl.D, -n.dot(pl.D)); const d = n.length() - radAt(pl, sa) - 0.2 * sc; w = Math.max(w, d - 0.9 * Lh); } return w; };
    const dfn = P => SET.poleD21(pl, P);
    // bisection on the lateral distance: the farthest arm just reaches (0.9 of its length), the body stays clear of the shaft
    let lo = radAt(pl, s) + 0.4 * sc, hi = radAt(pl, s) + 4.5 * sc;
    for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; put(m); if (need() > 0) hi = m; else lo = m; }
    let dl = lo; put(dl); if (clearOf(id, dfn) < 0.03 * sc) { for (let n = 0; n < 80 && clearOf(id, dfn) < 0.03 * sc; n++) { dl += 0.04 * sc; put(dl); } }
    if (o.shake) SET.shake21(id, o.shake, t); else SET.tremble && SET.tremble(id, 0.012, t);
    hold(id, 'flat', 'flat');
    // each palm's grip along the shaft: where the surface is one arm's length (+ the palm) from that shoulder, IN FRONT of him
    // (the rigid R6 arm cannot bend: a grip nearer than its length would put the arm into the pole)
    const gripS = (arm, s0) => { const { O, Lh } = SET.armSph(id, arm), L = Lh + 0.12 * sc, g = sa => poleNear(pl, sa)(O).Q.distanceTo(O) - L;
      const sO = cl(O.clone().sub(pl.A).dot(pl.D), 0, pl.len); let lo = Math.max(sO, s0 - 2 * sc), hi = sO + 4 * sc; if (g(lo) >= 0) return lo; if (g(hi) < 0) return hi;
      for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (g(m) < 0) lo = m; else hi = m; } return hi; };
    const r1 = handOn(id, near, poleNear(pl, gripS(near, sN)), dfn, poleFing(pl)), r2 = handOn(id, far, poleNear(pl, gripS(far, sF)), dfn, poleFing(pl));
    return { ch, err: Math.max(Math.abs(r1.gap), Math.abs(r2.gap)), gap: [r1.gap, r2.gap], clear: clearOf(id, dfn), armClear: clearOf(id, dfn, ['ArmL', 'ArmR']), lat: dl, ry, yaw, out: lat.clone(), fw: f.clone() }; };
  // a crew on one pole: stations by height so each grip is at chest / shoulder / overhead height for that person
  SET.pushCrew21 = (pl, ids, t, o = {}) => { const out = [], HT = o.heights || [0.55, 0.62, 0.8, 0.95]; const used = { '-1': [], '1': [] }, placed = [];
    ids.forEach((id, i) => { if (!CH[id]) return; const side = (i % 2 ? 1 : -1) * (o.flip ? -1 : 1), H = SET.bodyH(id); const k = Math.floor(i / 2);
      let s = SET.poleS21(pl, H * HT[Math.min(k, HT.length - 1)], GY(o)); const gapS = 4.3 * ST(id); for (const u of used[side]) if (Math.abs(u - s) < gapS) s = u + gapS;
      const face = (o.faces && o.faces[i]) || (['strain', 'strain', 'tired', 'brave'][idH(id) % 4]);
      const go = () => SET.push21(id, pl, s, side, t + idH(id) * 0.13, { face, lean: o.lean ?? (k ? 0.26 : undefined), shake: o.shake, gy: o.gy });   // (review21 #2) the overhead stations stand taller (the 30 deg lean dropped the shoulders: hands 20-28 cm short of the shaft)
      // (review21 #2) no two pushers inside each other: the next station on a side is 4.3 studs further up the shaft (was 2.86: the
      // front pusher's head + arms were inside the back of the one ahead, 10-13 part pairs), plus at most 2 steps of 1 stud if it
      // still touches someone already on this pole (cheap: push21 is solved at most 3 times per pusher)
      let r = go(); const sMax = SET.poleS21(pl, H * 1.12, GY(o));
      for (let n = 0; n < 2 && s < sMax && placed.some(q => SET.clash(id, q, { tol: 0.01 }).length); n++) { s += 1.0 * ST(id); r = go(); }
      used[side].push(s); placed.push(id); out.push(r); });
    return out; };

  // ------------------------------------------------------------------------------------------- 7 Daniel / Dad / Mia at the family pole
  // the open book in both hands, in front of the chest, tilted toward the eyes; hands flat UNDER the covers' outer edges
  SET.holdBook21 = (id, kind = 'red', o = {}) => { const ch = CH[id], sc = ST(id); ch.g.updateMatrixWorld(true);
    const q = ch.P.Torso.getWorldQuaternion(new THREE.Quaternion()); const R = v3(1, 0, 0).applyQuaternion(q), U = v3(0, 1, 0).applyQuaternion(q), Fw = v3(0, 0, -1).applyQuaternion(q);
    const C0 = torsoPt(id, 0, o.h ?? 0.45, -1);
    const tiltA = o.tilt ?? 0.75;   // the page face toward his eyes: rotate the up-facing book back toward him
    const Zp = U.clone().multiplyScalar(Math.cos(tiltA)).addScaledVector(Fw, -Math.sin(tiltA)).normalize(), Yp = Fw.clone().multiplyScalar(Math.cos(tiltA)).addScaledVector(U, Math.sin(tiltA)).normalize();
    const Xp = v3().crossVectors(Yp, Zp).normalize(); const Q = basisQ(Xp, Zp, Yp.clone().negate());   // glTF: blender (x, y, z) -> three (x, z, -y)
    const s = (kind === 'yellow' ? 1.0 : 0.85) * sc * (o.s ?? 1.2);   // (review21 #2) held x1.2: at 0.85 stud the open book was a sliver between the hands
    // (review21 #2) the book distance: solved so BOTH cover edges sit one arm length (+ the palm) from the shoulders. The rigid R6
    // arm cannot bend: at a fixed 0.95 stud the edges were nearer than the arm, the hands overshot wide of the book and it floated.
    const C = (() => { const S = ['ArmL', 'ArmR'].map(a => SET.armSph(id, a)); const Wd = 0.8 * (kind === 'yellow' ? 0.5 : 0.55) * s;
      const e = d => { const c = C0.clone().addScaledVector(Fw, d); return Math.max(...S.map((q, k) => c.clone().addScaledVector(Xp, (k ? 1 : -1) * Wd).distanceTo(q.O) - q.Lh - 0.1 * sc)); };
      if (o.fixDist !== undefined) return C0.clone().addScaledVector(Fw, o.fixDist * sc);
      let lo = 0.2 * sc, hi = 3.0 * sc; for (let n = 0; n < 18; n++) { const m = (lo + hi) / 2; if (e(m) > 0) hi = m; else lo = m; }
      return C0.clone().addScaledVector(Fw, lo); })();
    // the hands: under the outer cover edges (the cover's back face), palms up against it
    hold(id, 'open', 'open'); const a10 = 10 * PI / 180, Wst = kind === 'yellow' ? 0.5 : 0.55;
    const hands = Cb => { let err = 0; for (const [arm, sg] of [['ArmL', -1], ['ArmR', 1]]) { const x = 0.8 * Wst; const edge = Cb.clone().addScaledVector(Xp, sg * x * s * Math.cos(a10)).addScaledVector(Zp, (x * Math.sin(a10) - 0.085) * s).addScaledVector(Yp, -0.26 * s);   // (review21 #2) the palms toward the LOWER corners: under the middle of the edges they hid the whole book from the front
      const nb = Zp.clone().multiplyScalar(Math.cos(a10)).addScaledVector(Xp, -sg * Math.sin(a10)).negate();   // the half's back (cover) normal
      const pn = { p: edge, n: nb };
      // aim the rigid arm straight at the point just under the cover edge, palm up against the cover (handOn's offset search ran
      // away 25 cm down the cover normal when the palm could not lie flat, so the hands ended far below the book)
      const T = edge.clone().addScaledVector(nb, 0.05 * sc); SET.reach2(id, arm, T); orientHand(id, arm, nb.clone().negate(), Xp.clone().multiplyScalar(-sg).addScaledVector(Yp, 0.5));
      let m = Infinity; for (const q of handPts(id, arm)) m = Math.min(m, q.distanceTo(edge)); err = Math.max(err, m); } return err; };
    // (review21 #2) then a short scan along the reading line (forward / up) with the REAL hand solve: keep the book where both palms touch
    let best = C, bestE = hands(C); if (bestE > 0.03 && o.fixDist === undefined) for (const df of [-0.3, 0, 0.3, 0.6, 0.9]) for (const du of [-0.45, -0.3, -0.15, 0, 0.2]) { if (!df && !du) continue;
      const Cb = C.clone().addScaledVector(Fw, df * sc).addScaledVector(U, du * sc); const e = hands(Cb); if (e < bestE - 1e-4) { bestE = e; best = Cb; } }
    const err = hands(best); const book = SET.bookAt21(kind, best, Q, { s });
    return { book, err }; };
  SET.backRead21 = (id, pl, t, o = {}) => { const ch = CH[id], sc = ST(id), gy = GY(o);
    const f = v3(-pl.D.x, 0, -pl.D.z).normalize(); const ry = ryFacing(f) + (o.turn ?? 0);   // facing away from the stone
    const H = SET.bodyH(id), s = SET.poleS21(pl, H * (o.at ?? 0.62), gy); const Qa = axisAt(pl, s);
    const bk = o.backLean ?? 0.16, brace = o.brace ?? 0.22;
    const put = d => { const p = Qa.clone().addScaledVector(f, d); p.y = gy(p.x, p.z); const c = still(id, p, ry, t, o, 'friendly'); tilt(c, ry, -bk);
      SET.aim(id, 'LegL', brace - bk + 0.06, 0, -0.05); SET.aim(id, 'LegR', brace - bk - 0.06, 0, 0.05); rotJ(c, 'Head', -(o.read ?? 0.4) + bk);
      if (o.look && (o.lookK ?? 1) > 0) { c.g.updateMatrixWorld(true); const hp = c.P.HeadMesh.getWorldPosition(v3()), to = o.look.clone().sub(hp); const yawTo = Math.atan2(-to.x, -to.z) - ry;
        const k = o.lookK ?? 1; rotJ(c, 'Head', (o.read ?? 0.4) * k * 0.9, Math.atan2(Math.sin(yawTo), Math.cos(yawTo)) * 0.6 * k, 0); }
      SET.groundFeet(id, gy); return c; };
    const dfn = P => SET.poleD21(pl, P);
    // slide him back toward the pole until his back (torso / head) just touches it
    let lo = radAt(pl, s), hi = radAt(pl, s) + 3 * sc; for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; put(m); if (clearOf(id, dfn, ['Torso', 'Head']) > 0.004) hi = m; else lo = m; }
    put(hi); const br = o.book === false ? null : SET.holdBook21(id, o.book || 'red', { h: 0.42, dist: 0.9, tilt: 0.85 });
    return { ch, clear: clearOf(id, dfn, ['Torso', 'Head', 'LegL', 'LegR']), book: br && br.book, err: br ? br.err : 0 }; };
  SET.shoulderPush21 = (id, pl, t, o = {}) => { const ch = CH[id], sc = ST(id), gy = GY(o), side = o.side ?? 1;
    const fz = v3(pl.D.x, 0, pl.D.z).normalize();   // the push direction (toward the stone)
    // side-on: his `side` (right) faces the push direction
    const ry = ryFacing(fz) + side * PI / 2 + (o.turn ?? 0.25) * side; const H = SET.bodyH(id), s = SET.poleS21(pl, H * (o.at ?? 0.74), gy); const Qa = axisAt(pl, s);
    const rt = rightOf(ry).multiplyScalar(side); const roll = o.roll ?? 0.16;
    const put = d => { const p = Qa.clone().addScaledVector(rt, -d); p.y = gy(p.x, p.z); const c = still(id, p, ry, t, o, 'brave'); tilt(c, ry, 0.08, -side * roll);
      SET.aim(id, side > 0 ? 'LegL' : 'LegR', 0.0, 0, -side * (0.42 - roll)); SET.aim(id, side > 0 ? 'LegR' : 'LegL', 0.0, 0, side * (0.06 + roll));
      SET.aim(id, side > 0 ? 'ArmR' : 'ArmL', 0.05, 0, side * 0.02); SET.aim(id, side > 0 ? 'ArmL' : 'ArmR', 1.0, 0, side * 0.3); rotJ(c, 'Head', 0.05, side * 0.35, side * roll * 0.6);
      SET.groundFeet(id, gy); return c; };
    const dfn = P => SET.poleD21(pl, P);
    let lo = radAt(pl, s), hi = radAt(pl, s) + 4 * sc; for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; put(m); if (clearOf(id, dfn, ['Torso', 'Head', side > 0 ? 'ArmR' : 'ArmL']) > 0.004) hi = m; else lo = m; }
    put(hi); SET.tremble && SET.tremble(id, 0.01, t);
    hold(id, side > 0 ? 'fist' : 'flat', side > 0 ? 'flat' : 'fist');
    const nearArm = side > 0 ? 'ArmR' : 'ArmL'; const sH = s + 0.9 * sc; let r = handOn(id, nearArm, poleNear(pl, sH), dfn, poleFing(pl));
    // (review21 #2) the shoulder INTO the pole: the body was solved with the near arm hanging between him and the shaft, then that
    // arm went up to the palm and left him a whole arm (0.47 m) short of the pole, touching nothing. Slide him (no re-pose) toward
    // the shaft until the torso / head / raised near arm touch it, then re-seat the palm (twice: the palm moves the arm a little); the raised arm may touch the shaft, never sink > 2 cm
    for (let it = 0; it < 2; it++) { const P0 = ch.g.position.clone(); let lo = 0, hi = 1.2 * sc / 0.407;
      const at = k => { ch.g.position.copy(P0).addScaledVector(rt, k); ch.g.updateMatrixWorld(true); return clearOf(id, dfn, ['Torso', 'Head']) > 0.004 && clearOf(id, dfn, [nearArm]) > -0.02; };
      if (!at(0)) { ch.g.position.copy(P0); break; }
      for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (at(m)) lo = m; else hi = m; } at(lo); SET.groundFeet(id, gy); r = handOn(id, nearArm, poleNear(pl, sH), dfn, poleFing(pl)); }
    return { ch, err: r.err, gap: r.gap, clear: clearOf(id, dfn, ['Torso', 'Head', 'LegL', 'LegR']) }; };
  SET.asleepWall21 = (id, wall, p, t, o = {}) => { const ch = CH[id], sc = ST(id), gy = GY(o); const n = wall.n.clone().setY(0).normalize(); const ry = ryFacing(n.clone().negate()) + (o.turn ?? 0);
    const lean = o.lean ?? 0.2, dfn = planeD(wall);
    const put = d => { const q = p.clone(); const off = q.clone().sub(wall.p).dot(n); q.addScaledVector(n, d - off); q.y = gy(q.x, q.z);
      const c = E.S(id, q, ry, { t, walk: 0, dist: t * (o.churn ?? 1.1) * sc, amp: 0.55, calm: true, nostance: true, face: o.face ?? 'snore' });
      SET.untilt && SET.untilt(id, 0.1); const e = new THREE.Euler().setFromQuaternion(c.P.Torso.quaternion, 'YXZ'); c.P.Torso.quaternion.setFromEuler(e.set(e.x * 0.2, e.y * 0.2, e.z * 0.2, 'YXZ'));
      tilt(c, ry, lean); rotJ(c, 'Head', 0.12, 0, (o.cheek ?? 1) * 0.5); SET.aim(id, 'ArmL', 0.12 + 0.03 * Math.sin(t * 1.3), 0, -0.06); SET.aim(id, 'ArmR', 0.12 + 0.03 * Math.sin(t * 1.3 + 1), 0, 0.06);
      SET.groundFeet(id, gy); return c; };
    let lo = 0, hi = 4 * sc; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; put(m); if (clearOf(id, dfn, ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) > 0.004) hi = m; else lo = m; }
    put(hi); return { ch, clear: clearOf(id, dfn, ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) }; };
  SET.nodOff21 = (id, pl, s, side, k, t, o = {}) => { const kk = sm(0, 1, k), nod = Math.max(0, Math.sin(t * 2.2)) ** 3;
    const sl = (o.slide ?? 0) * 0.9 * ST(id) * 2;
    const r = SET.push21(id, pl, s - sl, side, t, { ...o, lean: (o.lean ?? 0.28) * (1 - 0.4 * kk), pulse: 1 - kk, face: kk > 0.75 ? 'doze' : kk > 0.15 ? 'sleepy' : (o.face ?? 'strain'),
      post: ch => { rotJ(ch, 'Head', -(0.25 * kk + 0.35 * kk * nod) - 0.2 * kk); } });
    return r; };
  // ---- the birthday kid: forehead on the cake, hands on the pole
  SET.cakePush21 = (id, cake, pl, t, o = {}) => { const ch = CH[id], sc = ST(id), gy = GY(o), f = cake.dir.clone().setY(0).normalize(), ry = ryFacing(f);
    const fh = () => { ch.g.updateMatrixWorld(true); return ch.P.HeadMesh.localToWorld(v3(0, 0.22, -0.62)); };   // the forehead (head-local studs)
    let d = 1.6 * sc, th = 0.6, c;
    const put = () => { const p = cake.p.clone().addScaledVector(f, -d); p.y = gy(p.x, p.z); c = still(id, p, ry, t, o, 'strain'); SET.aim(id, 'LegL', 0.18, 0, -0.04); SET.aim(id, 'LegR', -0.12, 0, 0.04); SET.groundFeet(id, gy); SET.bend(id, th); rotJ(c, 'Head', 0.35); };
    for (let it = 0; it < 4; it++) { let lo = 0, hi = 1.5; for (let n = 0; n < 14; n++) { th = (lo + hi) / 2; put(); if (fh().y > cake.p.y) lo = th; else hi = th; } th = hi; put();
      const e = cake.p.clone().sub(fh()).dot(f); d -= e; }
    put(); if (o.frosting !== false) SET.frosting21(true);
    let err = 0; const nearP = fh();
    if (pl) { hold(id, 'flat', 'flat'); const dfn = P => SET.poleD21(pl, P);
      for (const arm of ['ArmL', 'ArmR']) { const { O } = SET.armSph(id, arm); const s = cl(O.clone().sub(pl.A).dot(pl.D), 0, pl.len); const r = handOn(id, arm, poleNear(pl, s), dfn, poleFing(pl)); err = Math.max(err, r.err); } }
    else if (o.table !== undefined) { hold(id, 'flat', 'flat'); const pn = { p: v3(0, o.table, 0), n: UP.clone() };
      for (const arm of ['ArmL', 'ArmR']) { const { O } = SET.armSph(id, arm); const r = handOn(id, arm, P => ({ Q: v3(P.x, o.table, P.z).addScaledVector(f, 0.5 * sc), n: UP.clone() }), planeD(pn), () => f.clone()); err = Math.max(err, r.err); } }
    return { ch, err, forehead: fh().distanceTo(cake.p) }; };
  // ---- Grandma + walker
  SET.walkerPush21 = (id, pl, s, side, t, o = {}) => { const ch = CH[id], sc = ST(id), gy = GY(o); if (!K.wk) return null;
    const f = v3(pl.D.x, 0, pl.D.z).normalize(), ryF = ryFacing(f), rtF = rightOf(ryF), ryW = ryF - side * (o.yaw ?? 0.45), ws = o.ws ?? 1.25;
    const wb = K.wk.all, gc = K.wk.grip.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / Math.max(1, K.wk.grip.length));
    // the walker's local frame: x across, the grips at gc; its FRONT = away from the grips' side (z)
    const cz = (wb.min.z + wb.max.z) / 2, frontSgn = gc.z > cz ? -1 : 1;   // walker local front along -z or +z
    const wkRy = ryW + (frontSgn > 0 ? PI : 0);   // so the walker's front points along fwdOf(ryW)
    const ptsW = (P0) => { const m = new THREE.Matrix4().compose(P0, new THREE.Quaternion().setFromEuler(new THREE.Euler(0, wkRy, 0)), v3(ws, ws, ws)); return K.wk.pts.map(p => p.clone().applyMatrix4(m)); };
    const Qh = axisAt(pl, s), lat = rtF.clone().multiplyScalar(-side); const dfn = P => SET.poleD21(pl, P);
    const at = dl => { const P0 = Qh.clone().addScaledVector(lat, dl); P0.y = gy(P0.x, P0.z); return P0; };
    let lo = 0, hi = 3; for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; let c = Infinity; for (const p of ptsW(at(m))) c = Math.min(c, dfn(p)); if (c > 0.004) hi = m; else lo = m; }
    const P0 = at(hi); const wk = SET.walkerAt21(P0, wkRy, { s: ws });
    // Grandma behind it: her hands on the grips (world)
    const gW = K.wk.grip.length ? [-1, 1].map(sg => { const L = K.wk.grip.filter(p => Math.sign(p.x) === sg); const c = L.reduce((a, b) => a.add(b), v3()).multiplyScalar(1 / Math.max(1, L.length)); return c.applyMatrix4(wk.matrixWorld); }) : null;
    const fw = fwdOf(ryW); const mid = gW ? gW[0].clone().lerp(gW[1], 0.5) : P0.clone();
    const lean = o.lean ?? 0.3; let c;
    const put = d => { const p = mid.clone().addScaledVector(fw, -d); p.y = gy(p.x, p.z); c = E.S(id, p, ryW, { t, walk: 0, dist: (o.dist ?? 0) + 0.0, amp: 0.4, calm: true, nostance: true, face: o.face ?? 'strain' });
      SET.untilt && SET.untilt(id, 0.1); tilt(c, ryW, lean); rotJ(c, 'Head', 0.6 * lean); SET.groundFeet(id, gy); return c; };
    let dlo = 0.4 * sc, dhi = 4 * sc; for (let n = 0; n < 14; n++) { const m = (dlo + dhi) / 2; put(m); let w = -Infinity; for (const [arm, i] of [['ArmL', 0], ['ArmR', 1]]) { const { O, Lh } = SET.armSph(id, arm); w = Math.max(w, O.distanceTo(gW[i]) - 0.95 * Lh); } if (w > 0) dhi = m; else dlo = m; }
    put(dlo); hold(id, 'fist', 'fist'); let err = 0; for (const [arm, i] of [['ArmL', 0], ['ArmR', 1]]) { const h = SET.reach2(id, arm, gW[i]); err = Math.max(err, h.distanceTo(gW[i])); }
    let wc = Infinity; for (const p of ptsW(P0)) wc = Math.min(wc, dfn(p));
    return { ch, walker: wk, err, walkerGap: wc, clear: clearOf(id, dfn) }; };
  // ---- the wedding couple: cheek to cheek over the shaft
  SET.couplePush21 = (a, b, pl, s, t, o = {}) => { let res; const look = o.look;
    const turnTo = (id, ch) => { if (!look) return; ch.g.updateMatrixWorld(true); const hp = ch.P.HeadMesh.getWorldPosition(v3()), to = look.clone().sub(hp);
      const fw = v3(0, 0, -1).applyQuaternion(ch.g.quaternion); const d = Math.atan2(-to.x, -to.z) - Math.atan2(-fw.x, -fw.z); rotJ(ch, 'Head', 0, cl(Math.atan2(Math.sin(d), Math.cos(d)), -1.25, 1.25), 0); };
    const run = (rho) => { const ra = SET.push21(a, pl, s, -1, t, { face: o.faceA ?? (o.kiss > 0.5 ? 'kiss' : 'happy'), yaw: o.yaw ?? 1.0, lean: o.lean ?? 0.3, roll: rho, gy: o.gy, pulse: 0.3, post: ch => turnTo(a, ch) });
      const rb = SET.push21(b, pl, s, 1, t + 0.4, { face: o.faceB ?? 'happy', yaw: o.yaw ?? 1.0, lean: o.lean ?? 0.3, roll: -rho, gy: o.gy, pulse: 0.3, post: ch => turnTo(b, ch) }); return [ra, rb]; };
    const hd = () => { CH[a].g.updateMatrixWorld(true); CH[b].g.updateMatrixWorld(true); return CH[a].P.HeadMesh.getWorldPosition(v3()).distanceTo(CH[b].P.HeadMesh.getWorldPosition(v3())); };
    run(0.25); const dp = hd(); run(-0.25); const dm = hd(); const sg = dp < dm ? 1 : -1;
    let lo = 0, hi = 1.0; for (let n = 0; n < 12; n++) { const m = (lo + hi) / 2; res = run(sg * m); if (SET.clash(a, b, { pa: ['Head'], pb: ['Head'], tol: 0 }).length) hi = m; else lo = m; }
    hi = sg * hi;
    res = run(hi); return { a: res[0], b: res[1], roll: hi, err: Math.max(res[0].err, res[1].err), headGap: SET.clash(a, b, { pa: ['Head'], pb: ['Head'], tol: 0 }).length ? 0 : 1 }; };
  // ---- bent in half
  SET.bentWalk21 = (id, p, ry, dist, t, o = {}) => { const gy = GY(o); const c = o.still ? still(id, p, ry, t, o, o.face ?? 'strain') : E.S(id, p, ry, { t, walk: 0, dist, amp: 0.45, calm: true, nostance: true, face: o.face ?? 'strain' });
    if (!o.still && SET.untilt) SET.untilt(id, 0.1); SET.groundFeet(id, gy); SET.bend(id, o.bend ?? 1.35); rotJ(c, 'Head', 0.9 * (o.bend ?? 1.35) / 1.35);
    SET.aim(id, 'ArmL', 0.25, 0, -0.08); SET.aim(id, 'ArmR', 0.25, 0, 0.08);
    let spoon = null; if (o.point) { SET.reach2(id, 'ArmR', o.point); hold(id, 'flat', o.spoon ? 'fist' : 'point'); if (o.spoon) spoon = SET.spoon21(id, 'ArmR'); }
    return { ch: c, spoon }; };
  // ---- back to back
  SET.backPush21 = (front, back, pl, s, side, t, o = {}) => { const rf = SET.push21(front, pl, s, side, t, { face: o.faceF ?? 'straint', shake: o.shake ?? 0.5, lean: o.lean ?? 0.42, gy: o.gy });
    const F = CH[front], sb = ST(back), gy = GY(o); F.g.updateMatrixWorld(true); const ryF = rf.ry, fw = fwdOf(ryF), ry = ryF + PI; const base = F.g.position.clone();
    const bk = o.backLean ?? 0.3; let c;
    const put = d => { const p = base.clone().addScaledVector(fw, -d); p.y = gy(p.x, p.z); c = still(back, p, ry, t + 0.5, o, o.faceB ?? 'brave'); tilt(c, ry, -bk);
      SET.aim(back, 'LegL', 0.42 - bk + 0.08, 0, -0.06); SET.aim(back, 'LegR', 0.42 - bk - 0.04, 0, 0.06); SET.aim(back, 'ArmL', 0.35, 0, -0.18); SET.aim(back, 'ArmR', 0.35, 0, 0.18); rotJ(c, 'Head', bk * 0.9);
      SET.groundFeet(back, gy); return c; };
    let lo = 0, hi = 4 * sb; for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; put(m); if (SET.clash(front, back, { tol: 0 }).length) lo = m; else hi = m; }
    put(hi + 0.004); hold(back, 'fist', 'fist'); SET.tremble && SET.tremble(back, 0.02, t);
    const dfn = P => SET.poleD21(pl, P);
    return { front: rf, ch: c, gap: hi, clear: clearOf(back, dfn), err: rf.err }; };
  // ---- bare hands on the stone
  SET.palmPush21 = (id, plane, p, t, o = {}) => { const sc = ST(id), gy = GY(o), n = plane.n.clone().normalize(); const fh = n.clone().setY(0).normalize().negate(); const ry = ryFacing(fh) + (o.turn ?? 0);
    const lean = o.lean ?? 0.68, dfn = planeD({ p: plane.p, n });
    const put = d => { const q = p.clone(); const off = q.clone().sub(plane.p).dot(fh.clone().negate()); q.addScaledVector(fh, off - d); q.y = gy(q.x, q.z); return stance(id, q, ry, t, o, lean); };
    const need = () => { let w = -Infinity; for (const arm of ['ArmL', 'ArmR']) { const { O, Lh } = SET.armSph(id, arm); w = Math.max(w, dfn(O) - 0.25 * sc - 0.92 * Lh); } return w; };
    let lo = 0.2 * sc, hi = 5 * sc; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; put(m); const ok = clearOf(id, dfn) > 0.02 * sc; if (!ok) lo = m; else if (need() > 0) hi = m; else lo = m; }
    const ch = put(lo); if (o.shake) SET.shake21(id, o.shake, t);
    hold(id, 'flat', 'flat'); const sl = o.slide ?? 0; let err = 0;
    for (const arm of ['ArmL', 'ArmR']) { const { O } = SET.armSph(id, arm); const r = handOn(id, arm, P => { const N = planeNear({ p: plane.p, n })(P); N.Q.y -= sl; return N; }, dfn, () => UP.clone().addScaledVector(n, -UP.dot(n))); err = Math.max(err, r.err); }
    return { ch, err, clear: clearOf(id, dfn) }; };
  // ---- look up / at the book; run waving; shout up; awe; squint
  SET.lookBook21 = (id, p, ry, k, t, o = {}) => { const kk = sm(0, 1, k); const ch = still(id, p, ry, t, o, kk > 0.5 ? (o.face1 ?? 'realise') : (o.face0 ?? 'awe')); ch.setFace(kk > 0.5 ? (o.face1 ?? 'realise') : (o.face0 ?? 'awe'));
    rotJ(ch, 'Head', 0.55 * (1 - kk) - 0.45 * kk); SET.groundFeet(id, GY(o)); const r = SET.holdBook21(id, o.book || 'red', { h: 0.4, dist: 0.95, tilt: 0.8 }); return { ch, book: r.book, err: r.err }; };
  SET.runWave21 = (id, p, ry, dist, t, o = {}) => { const ch = SET.run(id, p, ry, dist, t, { face: o.face ?? 'shout', ...o }); const w = Math.sin(t * 9);
    SET.aim(id, 'ArmL', 2.75 + 0.2 * w, 0, -0.35 - 0.25 * w); SET.aim(id, 'ArmR', 2.75 - 0.2 * w, 0, 0.35 - 0.25 * w); hold(id, 'five', 'five'); rotJ(ch, 'Head', 0.35); return ch; };
  SET.shoutUp21 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'shout'); const j = 0.06 * Math.sin(t * 11);
    SET.aim(id, 'ArmL', 2.1 + j, 0, -0.6); SET.aim(id, 'ArmR', 2.1 - j, 0, 0.6); rotJ(ch, 'Head', o.up ?? 0.5); SET.aim(id, 'LegL', 0.12, 0, -0.08); SET.aim(id, 'LegR', -0.12, 0, 0.08); SET.groundFeet(id, GY(o)); hold(id, 'five', 'five'); return ch; };
  SET.awe21 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'awe'); rotJ(ch, 'Head', o.up ?? 0.55); SET.aim(id, 'ArmL', 0.12, 0, -0.14); SET.aim(id, 'ArmR', 0.12, 0, 0.14); SET.groundFeet(id, GY(o)); hold(id, 'open', 'open'); return ch; };
  SET.squint21 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'squint'); rotJ(ch, 'Head', o.up ?? 0.28); SET.groundFeet(id, GY(o)); ch.g.updateMatrixWorld(true);
    const sc = ST(id), hm = ch.P.HeadMesh; const brow = hm.localToWorld(v3(0.0, 0.42, -0.62)), fw = v3(0, 0, -1).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion()));
    const arms = o.both ? [['ArmR', 0.25], ['ArmL', -0.25]] : [['ArmR', 0.1]]; hold(id, 'flat', 'flat');
    for (const [arm, dx] of arms) { const X = brow.clone().addScaledVector(fw, 0.45 * sc).addScaledVector(rightOf(ry), dx * sc).add(v3(0, 0.12 * sc, 0)); SET.reach2(id, arm, X);
      orientHand(id, arm, UP.clone().negate(), fw.clone().multiplyScalar(-1).addScaledVector(rightOf(ry), -Math.sign(dx || 1) * 1.2)); }
    if (!o.both) SET.aim(id, 'ArmL', 0.1, 0, -0.12); return ch; };
  // ---- the Mayor's top hat: the pebble bonk at tb
  // the top hat on a PIVOT at its brim base (made once in the rest pose), so the bonk squashes it down onto his head
  K.hatPiv = {};
  K.hatOf = id => { if (K.hatPiv[id] !== undefined) return K.hatPiv[id]; const ch = CH[id]; if (!ch) return null; let h = null, top = -1e9; rest(id);
    ch.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && !/stache|beard|hair/i.test(n.name)) { const b = new THREE.Box3().setFromObject(n); if (b.max.y > top) { top = b.max.y; h = n; } } });
    if (!h) return (K.hatPiv[id] = null); const b = new THREE.Box3().setFromObject(h), base = v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2);
    const par = h.parent, piv = new THREE.Group(); piv.name = 'HatPivot21'; par.add(piv); piv.position.copy(par.worldToLocal(base.clone())); piv.updateMatrixWorld(true); piv.attach(h);
    return (K.hatPiv[id] = piv); };
  K.hat0 = new Map();
  SET.hatBonk21 = (id, tb, t, o = {}) => { const ch = CH[id], h = K.hatOf(id); const dt = t - tb; if (dt < 0) return { hat: h };
    const k = Math.exp(-dt * 5) * Math.sin(dt * 28), sq = dt < 0.12 ? sm(0, 0.04, dt) * (1 - sm(0.06, 0.12, dt)) : 0;
    rotJ(ch, 'Head', -0.18 * Math.exp(-dt * 4) * (dt < 0.6 ? 1 : 0) - 0.04 * k); if (dt < 0.9) ch.setFace('dazed');
    if (h) { if (!K.hat0.has(h)) K.hat0.set(h, { s: h.scale.clone(), q: h.quaternion.clone(), p: h.position.clone() }); const r = K.hat0.get(h); K.sw.hatTouched = h;
      h.scale.set(r.s.x * (1 + 0.12 * sq), r.s.y * (1 - 0.22 * sq), r.s.z * (1 + 0.12 * sq)); h.quaternion.copy(r.q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0.1 * k + (o.tip ?? 0.12) * sm(0, 0.2, dt), 0, 0.06 * k))); }
    return { hat: h }; };
  // ---- Mr. Gary in the mailbox slot
  SET.garyMailbox21 = (slot, k, t, o = {}) => { const id = o.id || 'gary', ch = CH[id], sc = ST(id); const MAPm = SET.MAP || {};
    slot = slot || { p: MAPm.MailSlot21, n: v3(0, 0, -1), y0: MAPm.MailIn21 && MAPm.MailIn21.y }; if (!slot.p) return null;
    const n = slot.n.clone().setY(0).normalize(), ry = ryFacing(n), rt = rightOf(ry), kk = sm(0, 1, k);
    if (SET.mailFlap21) SET.mailFlap21(cl(k * 3));   // the flap swings in first
    const c = still(id, slot.p.clone(), ry, t, o, o.face ?? 'happy'); ch.setFace(o.face ?? 'happy');
    // the neck stretched forward so his head pokes out of the slot while the torso stays inside the box (hidden behind the face)
    ch.P.Head.position.z -= 1.1 * kk / 1; c.g.updateMatrixWorld(true);
    const want = slot.p.clone().addScaledVector(n, 0.3 * kk - 0.45).addScaledVector(rt, -0.18 * (slot.w ?? 1) * kk);
    const hc = () => { c.g.updateMatrixWorld(true); return ch.P.HeadMesh.getWorldPosition(v3()); };
    // legs folded back (kneeling) until the feet are above the box floor
    const floor = slot.y0 ?? -1e9; let a = 0;
    for (let it = 0; it < 16; it++) { SET.aim(id, 'LegL', -a, 0, -0.05); SET.aim(id, 'LegR', -a, 0, 0.05); c.g.position.add(want.clone().sub(hc())); c.g.updateMatrixWorld(true); if (SET.footY(id) >= floor + 0.02) break; a += 0.1; }
    // the waving right arm out of the slot beside his head (the left arm down inside)
    const w = o.wave ?? 1; hold(id, 'open', 'five');
    const X = slot.p.clone().addScaledVector(n, 0.55 * kk - 0.4).addScaledVector(rt, 0.27 * (slot.w ?? 1)).add(v3(0, 0.55 * kk, 0));
    SET.reach2(id, 'ArmR', X); rotJ(c, 'ArmR', 0, 0, 0.18 * w * Math.sin(t * 8)); SET.aim(id, 'ArmL', 0.3, 0, -0.05);
    rotJ(c, 'Head', 0.05, 0.12 * Math.sin(t * 2), 0.06 * Math.sin(t * 8) * w); return { ch: c, head: hc(), legs: a }; };
  // ---- Mom + spoon
  SET.spoon21 = (id, arm = 'ArmR') => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const J = ch.P[arm], sg = arm === 'ArmR' ? 1 : -1;
    const base = J.localToWorld(v3(0.5 * sg, -1.5, 0)), top = J.localToWorld(v3(0.5 * sg, 0.5, 0)); const ax = base.clone().sub(top).normalize();   // along the arm, out of the fist
    const side = v3(1, 0, 0).applyQuaternion(J.getWorldQuaternion(new THREE.Quaternion())).normalize(); const Y = ax, Z = side.clone().addScaledVector(ax, -side.dot(ax)).normalize(), X = v3().crossVectors(Y, Z);
    return SET.spoonAt21(base.clone().addScaledVector(ax, 0.25 * ST(id)), basisQ(X, Y, Z), { s: ST(id) }); };
  SET.momPoint21 = (id, p, ry, X, t, o = {}) => { const sp = sm(0, 1, o.spin ?? 1); const r = ry + PI * (1 - sp); const ch = still(id, p, r, t, o, sp > 0.6 ? 'stern' : 'normal');
    ch.setFace(o.face ?? (sp > 0.6 ? 'stern' : 'normal')); SET.groundFeet(id, GY(o)); const jab = 0.04 * Math.max(0, Math.sin(t * 9));
    if (sp > 0.5) { SET.reach2(id, 'ArmR', X); rotJ(ch, 'ArmR', -jab); hold(id, 'fist', 'fist'); SET.aim(id, 'ArmL', 0.35, 0, -0.75); rotJ(ch, 'Head', -0.05, 0, 0.06); }
    else { SET.aim(id, 'ArmR', 0.9, 0, 0.15); hold(id, 'open', 'fist'); }
    const spoon = SET.spoon21(id, 'ArmR'); return { ch, spoon }; };
  // ---- the Mayor + megaphone
  SET.megaphonePose21 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'yell'); ch.setFace(o.face ?? 'yell'); SET.aim(id, 'LegL', 0.1, 0, -0.07); SET.aim(id, 'LegR', -0.1, 0, 0.07);
    rotJ(ch, 'Head', o.up ?? 0.18); SET.groundFeet(id, GY(o)); ch.g.updateMatrixWorld(true); const sc = ST(id), hm = ch.P.HeadMesh;
    const qh = hm.getWorldQuaternion(new THREE.Quaternion()), fw = v3(0, 0, -1).applyQuaternion(qh), up = v3(0, 1, 0).applyQuaternion(qh), rt = v3(1, 0, 0).applyQuaternion(qh);
    const mouth = hm.localToWorld(v3(0, -0.27, -0.62)); const Y3 = up.clone(), Z3 = fw.clone().negate(), X3 = v3().crossVectors(Y3, Z3);   // blender +Y (the horn) = three -Z
    const grip = mouth.clone().addScaledVector(fw, 0.34 * sc).addScaledVector(up, -0.45 * sc);   // the mouthpiece (blender -Y 0.3, +Z 0.45) at the lips
    const mg = SET.megaphoneAt21(grip, basisQ(X3, Y3, Z3), { s: sc }); hold(id, 'fist', 'fist'); if (SET.megaphone21 && SET.megaphone21.isObject3D && o.hideRest !== false) SET.megaphone21.visible = false;
    const r = SET.reach2(id, 'ArmR', grip); const pump = Math.max(0, Math.sin(t * 6));
    // (review21 #2) the rigid arm cannot fold to the lips: the fist ended 19 cm past the grip and the megaphone floated. Move the
    // megaphone onto the fist (it is held a hand's width off the mouth instead)
    if (mg) { const d = r.clone().sub(grip); mg.position.add(d); mg.updateMatrixWorld(true); grip.add(d); }
    SET.aim(id, 'ArmL', 2.2 + 0.5 * pump, 0, -0.35); return { ch, megaphone: mg, err: r.distanceTo(grip) }; };
  // ---- the teacher + report card
  SET.holdCard21 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'happy'); SET.groundFeet(id, GY(o)); ch.g.updateMatrixWorld(true); const sc = ST(id);
    const f = fwdOf(ry), rt = rightOf(ry); const C = torsoPt(id, 0, o.h ?? 1.25, -1).addScaledVector(f, 1.05 * sc);
    const Y3 = UP.clone(), Z3 = f.clone().negate(), X3 = v3().crossVectors(Y3, Z3); const card = SET.cardAt21(C, basisQ(X3, Y3, Z3), { s: sc * (o.s ?? 1.2) });
    hold(id, 'pinch', 'pinch'); let err = 0; const W = 0.575 * sc * (o.s ?? 1.2);
    for (const [arm, sg] of [['ArmL', -1], ['ArmR', 1]]) { const X0 = C.clone().addScaledVector(rt, sg * W * 0.95).addScaledVector(f, -0.05 * sc); const h = SET.reach2(id, arm, X0); err = Math.max(err, h.distanceTo(X0)); }
    return { ch, card, err }; };
  // ---- letting go
  SET.letGo21 = (id, pl, s, side, k, t, o = {}) => { const kk = sm(0, 1, k); if (kk <= 0) return SET.push21(id, pl, s, side, t, o);
    const r = SET.push21(id, pl, s, side, t, { ...o, lean: (o.lean ?? 0.52) * (1 - kk) + 0.0, face: kk > 0.3 ? 'fright' : (o.face ?? 'strain') }); const ch = CH[id], sc = ST(id);
    const away = v3().subVectors(ch.g.position, axisAt(pl, s)).setY(0).normalize(); ch.g.position.addScaledVector(away, 0.9 * sc * kk); SET.groundFeet(id, GY(o));
    for (const arm of ['ArmL', 'ArmR']) { const h = SET.hand(arm === 'ArmL' ? id : id, arm); }
    SET.aim(id, 'ArmL', 1.2 + 0.5 * kk, 0, -0.35 * kk); SET.aim(id, 'ArmR', 1.2 + 0.5 * kk, 0, 0.35 * kk); hold(id, 'five', 'five'); rotJ(ch, 'Head', 0.3 * kk);
    return { ch, clear: clearOf(id, P => SET.poleD21(pl, P), ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) }; };
  // ---- Dad pulls the family back
  SET.pullBack21 = (dad, mom, mia, p, ry, k, t, o = {}) => { const gy = GY(o), f = fwdOf(ry), rt = rightOf(ry), dist = (o.dist ?? 3) * k, sd = ST(dad);
    const P = p.clone().addScaledVector(f, -dist); P.y = gy(P.x, P.z);
    const D = E.S(dad, P, ry, { t, walk: 0, dist: -dist, amp: 0.6, calm: true, nostance: true, face: o.faceD ?? 'brave' }); SET.untilt && SET.untilt(dad, 0.1); tilt(D, ry, -0.12); SET.groundFeet(dad, gy);
    const pm = P.clone().addScaledVector(f, 1.9 * sd).addScaledVector(rt, -1.4 * sd); pm.y = gy(pm.x, pm.z); const pk = P.clone().addScaledVector(f, 1.7 * sd).addScaledVector(rt, 1.4 * sd); pk.y = gy(pk.x, pk.z);
    const ryF = ry + PI; const M = E.S(mom, pm, ry + 0.12, { t: t + 0.3, walk: 0, dist: -dist, amp: 0.6, calm: true, nostance: true, face: o.faceM ?? 'fright' }); SET.untilt && SET.untilt(mom, 0.1); SET.groundFeet(mom, gy);
    const Mi = E.S(mia, pk, ry - 0.12, { t: t + 0.6, walk: 0, dist: -dist * 1.2, amp: 0.7, calm: true, nostance: true, face: o.faceK ?? 'fright' }); SET.untilt && SET.untilt(mia, 0.1); SET.groundFeet(mia, gy);
    rotJ(M, 'Head', 0.4, 0.2); rotJ(Mi, 'Head', 0.45, -0.2);
    hold(dad, 'fist', 'fist'); hold(mom, 'fist', 'open'); hold(mia, 'open', 'fist');
    let err = 0; for (const [a, aa, b, bb] of [[dad, 'ArmL', mom, 'ArmR'], [dad, 'ArmR', mia, 'ArmL']]) { const A = SET.armSph(a, aa).O, B = SET.armSph(b, bb).O; const m = A.clone().lerp(B, 0.5);
      const h1 = SET.reach2(a, aa, m), h2 = SET.reach2(b, bb, m); err = Math.max(err, h1.distanceTo(h2) - 0.2 * sd); }
    return { err, clash: [...SET.clash(dad, mom, { tol: 0.01 }), ...SET.clash(dad, mia, { tol: 0.01 }), ...SET.clash(mom, mia, { tol: 0.01 })] }; };

  // ------------------------------------------------------------------------------------------- 8 reset / after
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; } K.used[name] = 0; }
    for (const id of Object.keys(K.H21used)) { const hs = K.H21[id]; if (hs) for (const h of Object.values(hs)) h.visible = false; } K.H21used = {};
    if (K.sw.hatTouched) { const h = K.sw.hatTouched, r = K.hat0.get(h); if (r) { h.scale.copy(r.s); h.quaternion.copy(r.q); h.position.copy(r.p); } }
    K.sw = {}; };
  K.after = t => { for (const [id, d] of Object.entries(K.dress)) { const ch = CH[id]; if (!ch) continue; const cur = curMap(ch); if (cur === d.from || cur === d.to || !cur) setMap(ch, d.to); }
    if (K.frost) K.frost.visible = !!K.sw.frost;
    if (K.worn.veil) K.worn.veil.visible = K.sw.veil !== false;
    if (K.worn.hat) K.worn.hat.visible = K.sw.hat !== false;
    if (CH.bkid && K.worn.hat && K.sw.hat !== false) CH.bkid.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && /cap|hat/i.test(n.name)) n.visible = false; });
    if (CH.gary) { for (const n of K.garyHide) n.visible = false; CH.gary.g.traverse(n => { if (n.name === 'Sock17' || n.name === 'Shoe17') n.visible = false; }); for (const z of K.worn.slip || []) z.visible = true; } };
  K.reset();
  console.warn('cast21 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'mom', 'dad', 'mayor', 'gma', 'baker', 'tchr', ...Object.keys(HEIGHTS21)].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))),
    'worn', Object.keys(K.worn).filter(k => K.worn[k]).join(','), 'hands21', Object.keys(K.H21).join(','), 'dressed', Object.keys(K.dress).join(','), 'mayorHat', (K.hatOf('mayor') || {}).name);
  return K;
}

export function castReset21(E) { castReset20(E); if (K && K.reset) K.reset(); }
export function castAfter21(E, t = 0) { castAfter20(E, t); if (K && K.after) K.after(t); }
