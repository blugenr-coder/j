// s14 "Never Climb the Mountain" - THE TWO DRAGONS (web/story/m14/dragon14.js). Design part (BLOCKOUT r1: the rig and the
// proportions are final-intent; the models part refines shapes / materials on the same joint names).
// three.js hierarchical parts animated in code (no Blender on this box): chunky, rounded, Roblox-friendly blocks that sit next to
// the R6 cast. One builder, two characters:
//   makeDragon(E, 'dad')   THE HUGE RED DRAGON (Dad): scale 2.0 -> head top ~9.0 u standing (the R6 adults are ~2.1: 4.3x),
//                          wingspan ~17 u; NO EYEBROWS (bare singed brow ridges, a little soot), a white FLOUR patch on the chest,
//                          big ivory claws, curled horns, a long neck.
//   makeDragon(E, 'dan')   THE SMALL BLUE DRAGON (Daniel): scale 0.95 -> head top ~4.3 u (2x human Daniel; Mia rides on his back),
//                          sky blue with a HOODIE-BLUE belly + a hood-like collar ridge, dark RINGS AROUND THE EYES LIKE GLASSES
//                          (+ the bridge on the snout), nub horns, bigger eyes (younger).
// Local frame: feet on y 0, facing +Z (rotY 0 faces -Z in the cast's convention is NOT used here: d.g.rotation.y = heading that
// points the dragon's +Z where you want). The SCALE IS FIXED PER CHARACTER (consistent sizes across shots): never rescale d.g.
//
// d.pose(o) is a PURE FUNCTION of its options (every joint is set from scratch each call; nothing is carried between frames):
//   t        seconds (idle breathing, blinks, the wing / tail sway)
//   breathe  0..1 (default 1) chest swell
//   gulp     0..1 one swallow: the throat bulge (glowing lava inside) travels from the jaw down the neck into the chest; or
//   gulps    { rate, n } repeated swallows from t (gulp = frac(t * rate)); the jaw closes and the head tips up on each
//   dip      0..1 the neck bends down and forward (drinking from the crater / the lava river), jaw open at the bottom
//   roar     0..1 jaw wide open, neck stretched up / forward, arms out, wings half open
//   wing     0 folded .. 1 spread       flap  phase (radians; undefined = no flap) with flapAmp (default 1)
//   fly      0..1 the body goes horizontal (wings spread, legs trail back, tail straight)
//   dive     0..1 (with fly) nose down, wings swept back
//   clawR / clawL  { reach 0..1 (arm forward / down), up 0..1 (palm turned up: the cupped claw that holds Mia), close 0..1 }
//   look     [yaw, pitch] of the head (radians, small)
//   brows    0..1 (Daniel only: his little dark eyebrow tufts; 0 after the lava burns them off, "There go your eyebrows")
//   glow     0..1 belly / throat inner glow (after gulping; the transformation)
//   smoke    0..1 the nostril smoke wisps' size
//   spicy    0..1 (Daniel) "the spiciest soup in the world": eyes squeezed, cheeks red, tongue out
// Handles: d.g (root; place / rotate it), d.J (joints), d.palm('R'|'L') -> { p: world point at the palm centre top, q: world
// quaternion (palm up = local +Y) }, d.back() -> world point on the spine where a rider sits (+ its quaternion), d.mouth() ->
// world point in the mouth, d.H (head top height at rest, world units), d.S (scale).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const SPEC = {
  dad: { S: 2.0, body: 0xc8322a, body2: 0xa4241f, belly: 0xf0c27a, wing: 0xe0603a, wingBone: 0x8e1d18, claw: 0xf4ead2, horn: 0xf1e2c0,
    eye: 0xffd23a, spikes: 0xf09a3a, brow: 0xe7988a, neckLen: 4, wingK: 1.0, eyeR: 0.2, horns: 'big', flour: true },
  dan: { S: 0.95, body: 0x4f9fe8, body2: 0x3a7fcc, belly: 0x2f6fd0, wing: 0x8cc8ff, wingBone: 0x2d64b4, claw: 0xf2f2ea, horn: 0xe8f2ff,
    eye: 0xffffff, spikes: 0x9fd8ff, brow: 0x2a2a3a, neckLen: 3, wingK: 1.45, eyeR: 0.25, horns: 'nub', rings: true, hood: true, brows: true },
};

export function makeDragon(E, who = 'dad') {
  const { THREE, v3 } = E;
  const C = SPEC[who], S = C.S;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.0, ...o });
  const mat = {
    body: M(C.body), body2: M(C.body2), belly: M(C.belly, { roughness: 0.7 }), wing: M(C.wing, { side: THREE.DoubleSide, roughness: 0.75 }),
    bone: M(C.wingBone), claw: M(C.claw, { roughness: 0.45 }), horn: M(C.horn, { roughness: 0.5 }), spikes: M(C.spikes),
    eyeW: M(0xffffff, { roughness: 0.3 }), iris: M(C.eye, { roughness: 0.3, emissive: C.eye, emissiveIntensity: who === 'dad' ? 0.25 : 0 }),
    pupil: M(0x141018, { roughness: 0.2 }), hl: new THREE.MeshBasicMaterial({ color: 0xffffff }),
    mouth: M(0x5a1418, { roughness: 0.8 }), tongue: M(0xd85a6a), tooth: M(0xfffaf0, { roughness: 0.4 }),
    brow: M(C.brow, { roughness: 0.8 }), soot: M(0x2a2222, { roughness: 1 }), flour: M(0xfbfaf4, { roughness: 1 }),
    ring: M(0x1d2233, { roughness: 0.5 }), nostril: M(0x2a0c0c),
    glow: new THREE.MeshStandardMaterial({ color: 0xff7a1e, emissive: 0xff5a10, emissiveIntensity: 0.9, roughness: 0.6, transparent: true, opacity: 0.0, depthWrite: false }),
    cheek: new THREE.MeshBasicMaterial({ color: 0xff5050, transparent: true, opacity: 0 }),
    bulge: M(0xff7a2a, { emissive: 0xff4a0a, emissiveIntensity: 0.0 }),
    smoke: new THREE.MeshStandardMaterial({ color: 0x9a9aa4, roughness: 1, transparent: true, opacity: 0.0, depthWrite: false }),
  };
  const RB = (w, h, d, r = 0.12, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001));
  const CAP = (r, l) => new THREE.CapsuleGeometry(r, l, 6, 14);
  const g = new THREE.Group(); g.name = 'Dragon_' + who;
  const root = new THREE.Group(); root.scale.setScalar(S); g.add(root);
  const J = {};
  const grp = (name, parent, x = 0, y = 0, z = 0) => { const o = new THREE.Group(); o.name = name; o.position.set(x, y, z); parent.add(o); J[name] = o; o.userData.p0 = o.position.clone(); return o; };
  const add = (geo, m, parent, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, name) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz);
    o.castShadow = true; o.receiveShadow = true; if (name) o.name = name; parent.add(o); return o; };

  // ---------------------------------------------------------------- body: hips -> (legs, tail), torso -> (arms, wings, neck)
  const body = grp('body', root, 0, 0, 0);               // fly / dive rotate the whole body about the hips
  const hips = grp('hips', body, 0, 1.25, 0);
  add(RB(1.55, 1.15, 1.35, 0.4), mat.body, hips, 0, 0, -0.05);
  add(RB(1.1, 0.7, 0.3, 0.14), mat.belly, hips, 0, -0.05, 0.62);
  // legs (chunky, digitigrade-ish but simple): thigh -> shin -> foot (3 toe claws)
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const th = grp('thigh' + k, hips, 0.62 * s, -0.05, 0.1);
    add(RB(0.66, 0.95, 0.9, 0.3), mat.body, th, 0.04 * s, -0.32, 0.12, -0.25, 0, 0);
    const sh = grp('shin' + k, th, 0.04 * s, -0.66, 0.28);
    add(RB(0.46, 0.62, 0.5, 0.2), mat.body2, sh, 0, -0.24, -0.08, 0.3);
    const ft = grp('foot' + k, sh, 0, -0.48, -0.12);
    add(RB(0.62, 0.26, 0.86, 0.11), mat.body2, ft, 0, 0.0, 0.16);
    for (const x of [-0.19, 0, 0.19]) add(new THREE.ConeGeometry(0.075, 0.22, 10), mat.claw, ft, x, -0.04, 0.66, Math.PI / 2, 0, 0); }
  // tail: 7 segments toward -Z, tapering, spikes on top
  { let par = hips, w = 0.78;
    for (let i = 0; i < 7; i++) { const sg = grp('tail' + i, par, 0, i ? 0 : -0.15, i ? -0.56 : -0.55);
      add(RB(w, w * 0.82, 0.68, w * 0.36), i % 2 ? mat.body2 : mat.body, sg, 0, 0, -0.28);
      add(new THREE.ConeGeometry(w * 0.16, w * 0.4, 8), mat.spikes, sg, 0, w * 0.48, -0.28, -0.25);
      par = sg; w *= 0.82; }
    add(new THREE.ConeGeometry(0.22, 0.5, 4), mat.spikes, J.tail6, 0, 0, -0.75, -Math.PI / 2, Math.PI / 4); }
  // torso (leans forward a little), chest + belly plates, spikes down the back
  const torso = grp('torso', hips, 0, 0.32, -0.05);
  const chest = grp('chest', torso, 0, 0, 0);
  add(RB(1.75, 2.0, 1.5, 0.55), mat.body, chest, 0, 0.95, 0);
  add(RB(1.15, 1.7, 0.34, 0.16), mat.belly, chest, 0, 0.88, 0.66);
  for (const y of [0.42, 0.82, 1.22]) add(RB(1.0, 0.05, 0.05, 0.02), mat.body2, chest, 0, y, 0.84);
  for (const [y, s] of [[0.35, 0.9], [0.85, 1.05], [1.35, 1.0], [1.8, 0.85]]) add(new THREE.ConeGeometry(0.17 * s, 0.42 * s, 8), mat.spikes, chest, 0, y, -0.8, -1.05);
  if (C.flour) {   // the baker's flour on the chest: soft white puffs (3D, catches light), off-centre, like a floured hand-wipe
    for (const [x, y, z, r] of [[0.18, 1.35, 0.84, 0.26], [-0.05, 1.5, 0.82, 0.21], [0.36, 1.18, 0.82, 0.17], [0.0, 1.22, 0.85, 0.16], [0.3, 1.52, 0.8, 0.14], [-0.22, 1.32, 0.83, 0.12]]) {
      const f = add(new THREE.SphereGeometry(r, 14, 10), mat.flour, chest, x, y, z); f.scale.z = 0.28; }
    for (const [x, y] of [[0.55, 1.0], [-0.3, 1.62], [0.48, 1.7]]) { const f = add(new THREE.SphereGeometry(0.05, 8, 6), mat.flour, chest, x, y, 0.82); f.scale.z = 0.3; } }
  if (C.hood) {    // Daniel: a hood-like collar ridge round the neck base in hoodie blue (+ two drawstring nubs)
    const h = add(new THREE.TorusGeometry(0.5, 0.17, 10, 22), mat.belly, chest, 0, 1.86, 0.05, Math.PI / 2 - 0.25); h.scale.set(1.15, 1, 1);
    for (const x of [-0.16, 0.16]) add(CAP(0.035, 0.28), mat.claw, chest, x, 1.6, 0.82); }
  // inner glow (the lava he swallowed shows through the belly): a soft emissive blob, opacity = glow
  const bellyGlow = add(new THREE.SphereGeometry(0.62, 16, 12), mat.glow, chest, 0, 0.8, 0.5); bellyGlow.scale.set(1, 1.2, 0.5); bellyGlow.castShadow = false;
  // arms: shoulder -> elbow -> hand (palm + 3 fingers with claws + thumb); 'palm' marker = the palm centre top
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const sh = grp('arm' + k, chest, 0.92 * s, 1.45, 0.38);
    add(new THREE.SphereGeometry(0.32, 14, 10), mat.body, sh);
    add(CAP(0.24, 0.5), mat.body, sh, 0.02 * s, -0.4, 0);
    const el = grp('fore' + k, sh, 0.02 * s, -0.75, 0);
    add(CAP(0.21, 0.42), mat.body2, el, 0, -0.3, 0.05);
    const hd = grp('hand' + k, el, 0, -0.62, 0.06);
    add(RB(0.6, 0.24, 0.56, 0.1), mat.body2, hd, 0, -0.08, 0.1);
    const pm = grp('palm' + k, hd, 0, 0.06, 0.1);
    for (const [i, x] of [[0, -0.2], [1, 0], [2, 0.2]]) { const f = grp(`fing${k}${i}`, hd, x, -0.08, 0.36);
      add(CAP(0.075, 0.14), mat.body2, f, 0, 0, 0.1, Math.PI / 2);
      add(new THREE.ConeGeometry(0.07, 0.24, 10), mat.claw, f, 0, -0.01, 0.32, Math.PI / 2); }
    const th = grp('thumb' + k, hd, -0.3 * s, -0.08, 0.05);
    add(CAP(0.07, 0.12), mat.body2, th, 0, 0, 0.06, Math.PI / 2, 0, 0);
    add(new THREE.ConeGeometry(0.065, 0.2, 10), mat.claw, th, 0, 0, 0.24, Math.PI / 2); }
  // wings (one group per side; the bones and the membrane are re-laid every pose from the computed points)
  const wingParts = {};
  for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R';
    const w = grp('wing' + k, chest, 0.5 * s, 1.55, -0.62);
    const bones = [0, 1, 2, 3, 4].map(() => add(new THREE.CylinderGeometry(1, 1, 1, 8), mat.bone, w));
    const knob = add(new THREE.SphereGeometry(0.13, 10, 8), mat.bone, w);
    const tips = [0, 1, 2].map(() => add(new THREE.ConeGeometry(0.06, 0.22, 8), mat.claw, w));
    const geo = new THREE.BufferGeometry(); const NV = 3 * 12; geo.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(NV * 3), 3));
    const mem = add(geo, mat.wing, w); mem.frustumCulled = false;
    wingParts[k] = { w, bones, knob, tips, geo, mem, s }; }
  // neck: N segments (capsules) chained upward; a throat bulge (lava glowing through) per segment
  const neckN = C.neckLen; const bulges = [];
  { let par = grp('neck0', chest, 0, 1.78, 0.25);
    for (let i = 0; i < neckN; i++) { const sg = i ? grp('neck' + i, par, 0, 0.5, 0) : par;
      const r = 0.42 - i * 0.03;
      add(CAP(r, 0.3), mat.body, sg, 0, 0.25, 0);
      add(RB(r * 1.1, 0.42, 0.2, 0.08), mat.belly, sg, 0, 0.25, r * 0.82);
      add(new THREE.ConeGeometry(0.1, 0.28, 8), mat.spikes, sg, 0, 0.3, -r * 0.95, -1.0);
      const b = add(new THREE.SphereGeometry(r * 1.06, 16, 12), mat.bulge, sg, 0, 0.25, 0.08); b.castShadow = false; b.visible = false; bulges.push(b);
      par = sg; }
    // head
    const head = grp('head', par, 0, 0.55, 0.05);
    add(RB(1.12, 0.9, 1.05, 0.36), mat.body, head, 0, 0.35, 0.08);
    add(RB(0.86, 0.5, 0.82, 0.2), mat.body, head, 0, 0.2, 0.8);                    // snout (upper jaw)
    add(RB(0.6, 0.12, 0.5, 0.05), mat.mouth, head, 0, 0.0, 0.78);                   // the roof of the mouth (seen when open)
    for (const x of [-0.27, -0.09, 0.09, 0.27]) add(new THREE.ConeGeometry(0.05, 0.13, 6), mat.tooth, head, x, -0.03, 1.08, Math.PI);
    for (const x of [-0.16, 0.16]) add(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 8), mat.nostril, head, x, 0.4, 1.19, Math.PI / 2);
    const jaw = grp('jaw', head, 0, 0.0, 0.3);
    add(RB(0.78, 0.22, 0.86, 0.1), mat.body2, jaw, 0, -0.1, 0.46);
    add(RB(0.56, 0.06, 0.66, 0.03), mat.mouth, jaw, 0, 0.0, 0.46);
    const tg = add(RB(0.34, 0.06, 0.56, 0.03), mat.tongue, jaw, 0, 0.04, 0.42, 0.0, 0, 0, 'tongue'); J.tongue = tg;
    for (const x of [-0.25, 0.25]) add(new THREE.ConeGeometry(0.05, 0.12, 6), mat.tooth, jaw, x, 0.06, 0.82);
    // eyes (big, round, cute: white + coloured iris + pupil + highlight); lids for blinks / the spicy squeeze
    const eyes = [];
    for (const s of [-1, 1]) { const k = s < 0 ? 'L' : 'R', R = C.eyeR;
      const eg = grp('eye' + k, head, 0.33 * s, 0.5, 0.58);
      const wb = add(new THREE.SphereGeometry(R, 18, 14), mat.eyeW, eg); wb.scale.z = 0.7;
      add(new THREE.SphereGeometry(R * 0.62, 16, 12), mat.iris, eg, 0.02 * s, 0, R * 0.5).scale.z = 0.5;
      add(new THREE.SphereGeometry(R * 0.36, 12, 10), mat.pupil, eg, 0.02 * s, 0, R * 0.62).scale.z = 0.5;
      add(new THREE.SphereGeometry(R * 0.13, 8, 6), mat.hl, eg, -0.05 + 0.04 * s, R * 0.3, R * 0.78);
      const lid = add(new THREE.SphereGeometry(R * 1.06, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat.body, eg, 0, 0, 0); lid.scale.z = 0.76; lid.name = 'lid';
      eyes.push({ eg, lid, s });
      if (C.rings) {   // Daniel: GLASSES RINGS (dark markings round each eye)
        const rg = add(new THREE.TorusGeometry(R * 1.12, 0.055, 8, 26), mat.ring, eg, 0, 0, R * 0.42); rg.scale.z = 0.8; }
      // the brow ridge: Dad = bare, pinkish, singed (NO EYEBROWS: a soot smudge where they were); Daniel = his dark eyebrow tufts
      if (C.brows) { const br = add(RB(0.36, 0.11, 0.16, 0.05), mat.brow, head, 0.33 * s, 0.5 + R + 0.07, 0.6, 0.15, 0, -0.14 * s, 'brow' + k); J['brow' + k] = br; }
      else {   // NO EYEBROWS: a smooth bald ridge in body colour, a soot smudge where the brows were, one singed curl of smoke-grey hair
        add(RB(0.4, 0.12, 0.22, 0.05), mat.body, head, 0.33 * s, 0.5 + R + 0.04, 0.5, 0.15, 0, -0.1 * s);
        add(new THREE.SphereGeometry(0.1, 10, 8), mat.soot, head, 0.33 * s, 0.5 + R + 0.075, 0.6).scale.set(1.6, 0.32, 0.5);
        add(new THREE.TorusGeometry(0.035, 0.012, 6, 12, 4.5), mat.soot, head, 0.42 * s, 0.5 + R + 0.12, 0.6, 0, 0, s); } }
    if (C.rings) add(RB(0.3, 0.06, 0.08, 0.025), mat.ring, head, 0, 0.5, 0.86);       // the glasses' bridge, over the snout's top
    // horns
    if (C.horns === 'big') for (const s of [-1, 1]) { const hg = grp('horn' + (s < 0 ? 'L' : 'R'), head, 0.36 * s, 0.75, -0.18);
      add(new THREE.ConeGeometry(0.15, 0.5, 10), mat.horn, hg, 0, 0.18, -0.06, -0.55, 0, -0.18 * s);
      add(new THREE.ConeGeometry(0.08, 0.36, 10), mat.horn, hg, 0.04 * s, 0.4, -0.36, -1.35, 0, -0.18 * s); }
    else for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.11, 0.26, 10), mat.horn, head, 0.3 * s, 0.84, -0.12, -0.35, 0, -0.15 * s);
    // ear fins
    for (const s of [-1, 1]) add(new THREE.ConeGeometry(0.13, 0.42, 4), mat.wing, head, 0.6 * s, 0.42, -0.16, -1.2, 0, -0.9 * s);
    // cheeks (the spicy blush), smoke wisps from the nostrils
    const cheeks = [-1, 1].map(s => { const c = add(new THREE.CircleGeometry(0.13, 16), mat.cheek, head, 0.5 * s, 0.25, 0.45, 0, 0.9 * s, 0); c.castShadow = false; return c; });
    const smoke = [-1, 1].map(s => [0, 1, 2].map(k => { const p = add(new THREE.SphereGeometry(0.12, 10, 8), mat.smoke, head, 0.16 * s, 0.45, 1.25); p.castShadow = false; return p; }));
    J.eyes = eyes; J.cheeks = cheeks; J.smoke = smoke; }

  // ---------------------------------------------------------------- the pose (pure function of o)
  const L = (m, a, b, r) => { const d = b.clone().sub(a), l = d.length(); m.position.copy(a).addScaledVector(d, 0.5);
    m.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); m.scale.set(r, l, r); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = x => { x = cl(x); return x * x * (3 - 2 * x); };
  const R = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
  function layWing(P, open, flapA, sweep) {
    // points in the wing group's frame (side s mirrors x). open 0: folded along the back; 1: spread
    const s = P.s, o = sm(open);
    const K = C.wingK, arm = v3(s * (0.5 + 1.0 * o) * (1 + (K - 1) * 0.6 * o), 0.55 + 0.25 * o - 0.25 * sweep, -0.35 - 0.2 * (1 - o) - 0.5 * sweep);   // the wrist
    arm.applyAxisAngle(v3(0, 0, 1), s * flapA);
    const fan = [0, 1, 2].map(i => { const a = (-0.25 - 0.55 * i) * (0.25 + 0.75 * o), len = [2.1, 2.3, 1.9][i] * (0.55 + 0.45 * o) * (1 + (K - 1) * o);
      const d = v3(s * Math.cos(a) * (0.35 + 0.65 * o), Math.sin(a) - 0.2 * (1 - o), -0.25 - 0.4 * (1 - o) - 0.15 * i - 0.6 * sweep).normalize();
      d.applyAxisAngle(v3(0, 0, 1), s * flapA * 1.25);
      return arm.clone().addScaledVector(d, len); });
    const base = v3(s * 0.05, -0.9, -0.15), sh = v3(0, 0, 0);
    L(P.bones[0], sh, arm, 0.1); P.knob.position.copy(arm);
    fan.forEach((f, i) => { L(P.bones[1 + i], arm, f, 0.07 - 0.012 * i); const t = P.tips[i]; t.position.copy(f); t.quaternion.setFromUnitVectors(v3(0, 1, 0), f.clone().sub(arm).normalize()); });
    P.bones[4].visible = false;
    // membrane: fan from the wrist with scalloped trailing edges between the finger tips, down to the body attach
    const mid = (a, b, k) => a.clone().lerp(b, 0.5).lerp(arm, k);
    const poly = [fan[0], mid(fan[0], fan[1], 0.22), fan[1], mid(fan[1], fan[2], 0.22), fan[2], mid(fan[2], base, 0.25), base, sh];
    const pos = P.geo.attributes.position; let k = 0;
    const tri = (a, b, c) => { pos.setXYZ(k++, a.x, a.y, a.z); pos.setXYZ(k++, b.x, b.y, b.z); pos.setXYZ(k++, c.x, c.y, c.z); };
    tri(sh, arm, fan[0]);
    for (let i = 0; i < poly.length - 1; i++) tri(arm, poly[i], poly[i + 1]);
    while (k < pos.count) { pos.setXYZ(k, arm.x, arm.y, arm.z); k++; }
    pos.needsUpdate = true; P.geo.computeVertexNormals(); P.geo.computeBoundingSphere();
  }
  function pose(o = {}) {
    const t = o.t || 0, br = (o.breathe ?? 1) * Math.sin(t * 1.7);
    const fly = sm(o.fly || 0), dive = sm(o.dive || 0), roar = sm(o.roar || 0), dip = sm(o.dip || 0);
    let gulp = o.gulp ?? -1;
    if (o.gulps) { const ph = t * o.gulps.rate; gulp = ph < 0 || ph >= (o.gulps.n ?? 1e9) ? -1 : ph % 1; }
    const gl = gulp >= 0 ? Math.sin(Math.PI * gulp) : 0;
    // body: fly = horizontal (about the hips), dive = nose down
    body.position.set(0, fly * 0.6, 0);
    R(body, fly * 1.15 + dive * 0.55, 0, 0);
    R(hips, 0, 0, 0);
    R(torso, 0.22 + 0.06 * br * 0.2 - 0.1 * roar + 0.18 * dip - fly * 0.2, 0, 0);
    chest.scale.set(1 + 0.025 * br, 1 + 0.012 * br, 1 + 0.03 * br);
    // legs: standing (feet flat under the hips) / flying (trail back)
    for (const k of ['L', 'R']) { R(J['thigh' + k], -0.1 + fly * 1.1, 0, 0); R(J['shin' + k], 0.15 + fly * 0.5, 0, 0); R(J['foot' + k], -0.05 - fly * 0.4 + (1 - fly) * 0.0, 0, 0); }
    // keep the standing feet level whatever the torso does: the hips don't rotate when not flying, so the feet stay flat
    // tail: lies on the ground behind (standing), straight out (flying); a slow sway
    for (let i = 0; i < 7; i++) { const sw = Math.sin(t * 1.1 - i * 0.5) * (0.05 + 0.03 * i) * (1 - 0.5 * fly);
      R(J['tail' + i], (i === 0 ? -0.55 : i < 3 ? 0.18 : 0.08) * (1 - fly) + (fly ? (i === 0 ? -0.95 : 0.02) * fly : 0) + 0.12 * dive * (i ? 1 : 0), sw, 0); }
    // neck: an S up and forward; dip bends it down to the lava; roar stretches it up / forward; the gulp tips the head up
    const nk = o.look ? o.look : [0, 0];
    for (let i = 0; i < neckN; i++) {
      const base = i === 0 ? 0.35 : i === neckN - 1 ? -0.18 : 0.05;
      const dp = i === 0 ? 0.7 : 0.45, rr = i === 0 ? 0.2 : -0.05;
      R(J['neck' + i], base + dip * dp + roar * rr - fly * (i === 0 ? 0.65 : 0.1) - gl * 0.06 + dive * 0.2, nk[0] / neckN, 0); }
    R(J.head, -0.35 + 0.2 * dip - 0.45 * roar - 0.25 * gl - fly * 0.15 + dive * 0.4 + nk[1], nk[0] * 0.5, 0);
    R(J.jaw, cl(0.1 + 0.85 * roar + 0.55 * dip * (1 - gl) + (o.jaw || 0) + (o.spicy ? 0.25 * o.spicy : 0) - gl * 0.1, 0, 1.0), 0, 0);
    if (J.tongue) { J.tongue.position.z = 0.42 + 0.35 * (o.spicy || 0); J.tongue.rotation.x = 0.3 * (o.spicy || 0); }
    // throat bulges (glowing lava going down)
    bulges.forEach((b, i) => { const k = neckN - 1 - i;   // k 0 = the top segment
      const u = gulp >= 0 ? cl(1 - Math.abs(gulp * (neckN + 1) - k - 0.5) * 1.1) : 0;
      b.visible = u > 0.01; b.scale.set(0.9 + 0.3 * u, 0.9 + 0.15 * u, 0.9 + 0.3 * u); });
    mat.bulge.emissiveIntensity = gulp >= 0 ? 0.75 : 0;   // the swelling throat glows orange (lava going down)
    const glowK = cl((o.glow || 0) + (gulp >= 0 ? cl(gulp * (neckN + 1) - neckN) * 0.8 : 0));
    mat.glow.opacity = glowK * 0.85; bellyGlow.visible = glowK > 0.01; bellyGlow.scale.set(1, 1.2, 0.5).multiplyScalar(0.7 + 0.3 * glowK);
    // arms: rest (hanging, slightly forward, claws relaxed) / roar (out) / claw catch (reach forward-down, palm up, close)
    for (const k of ['L', 'R']) { const s = k === 'L' ? -1 : 1, c = o['claw' + k] || {};
      const reach = sm(c.reach || 0), up = sm(c.up || 0), close = cl(c.close ?? 0.25);
      R(J['arm' + k], -0.35 - 1.15 * reach - 0.5 * roar - fly * 0.6, 0, s * (0.18 + 0.45 * roar + 0.25 * reach + 0.05 * br * 0.1));
      R(J['fore' + k], -0.55 - 0.35 * reach + 0.45 * up - fly * 0.3, 0, 0);
      R(J['hand' + k], 0.2 - 0.25 * reach - 1.2 * up, s * -0.15 * up, 0);
      for (let i = 0; i < 3; i++) R(J[`fing${k}${i}`], -0.15 - 1.25 * close * (up ? 1 : 0.8), s * (i - 1) * 0.12, 0);
      R(J['thumb' + k], -0.4 - 1.1 * close, s * 0.6, 0); }
    // wings
    const wo = cl(Math.max(o.wing ?? 0, roar * 0.6, fly)), fa = o.flap !== undefined ? Math.sin(o.flap) * 0.55 * (o.flapAmp ?? 1) : Math.sin(t * 0.9) * 0.03;
    for (const k of ['L', 'R']) layWing(wingParts[k], wo, fa, dive * 0.9);
    // eyes: blink (one per ~5 s from t; deterministic), the spicy squeeze, brows
    const bl = ((t * 0.21 + (who === 'dad' ? 0.3 : 0.7)) % 1), blink = bl < 0.03 ? Math.sin(bl / 0.03 * Math.PI) : 0;
    const shut = cl(Math.max(blink, (o.spicy || 0) * 0.85, o.squint || 0));
    J.eyes.forEach(e => { e.lid.rotation.x = -Math.PI * 0.55 + shut * Math.PI * 0.55; e.lid.visible = shut > 0.02; });
    J.cheeks.forEach(c => { c.material.opacity = 0.75 * (o.spicy || 0); });
    if (C.brows) for (const k of ['L', 'R']) { J['brow' + k].visible = (o.brows ?? 1) > 0.5; J['brow' + k].scale.y = 1; }
    // smoke wisps: rise and fade on a loop (pure function of t)
    const sk = o.smoke || 0; mat.smoke.opacity = 0.55 * sk;
    J.smoke.forEach((list, si) => list.forEach((p, k) => { const u = ((t * 0.6 + k / 3 + si * 0.17) % 1);
      p.visible = sk > 0.01; p.position.set((si ? 0.16 : -0.16) + (si ? 1 : -1) * u * 0.25, 0.45 + u * 0.9, 1.25 + u * 0.35); p.scale.setScalar((0.5 + 1.6 * u) * sk); }));
    root.updateMatrixWorld(true);
  }
  const _q = new THREE.Quaternion();
  const palm = k => { g.updateMatrixWorld(true); const m = J['palm' + k]; return { p: m.getWorldPosition(v3(0, 0, 0)), q: m.getWorldQuaternion(_q.clone()) }; };
  const back = () => { g.updateMatrixWorld(true); const p = chest.localToWorld(v3(0, 1.75, -0.45)); return { p, q: chest.getWorldQuaternion(_q.clone()) }; };
  const mouth = () => { g.updateMatrixWorld(true); return J.head.localToWorld(v3(0, 0.05, 0.95)); };
  pose({ t: 0 });
  const bb = new THREE.Box3().setFromObject(g);
  return { g, J, pose, palm, back, mouth, S, H: bb.max.y, who, mat };
}
