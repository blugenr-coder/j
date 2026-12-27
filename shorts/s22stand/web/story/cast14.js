// s14 "Never Climb the Mountain": THE CAST - who is who, the faces (+ the eyebrow system), Dad the baker (apron, flour), the
// held props (bread, the basket, the flashlight + beam, Mia's teddy), Mia's tiny footprints, the glowing hands, and the pose
// helpers docs/STAGING.md needs. Built on cast12.js castSetup (round faces, f_c_* redirects, Mia 0.76, SET.clash / reach2 /
// hug / lieAlong / ridePiggy ...), which cast14 calls first, then extends.
// sets.js: RBX_ASSETS includes CAST_RBX (the townspeople); cast(E) calls cast14(E) (instead of castSetup); reset(E, t, i) calls
// castReset14(E) FIRST (props back in their pools, lights off, brows / apron back to default); after(E, t, i) calls
// castAfter14(E) (Dad's apron skirt follows his legs). Everything is a pure function of t: the prop pools are handed out in call
// order inside one frame and taken back by castReset14() before the next; nothing is carried frame to frame.
//
// WHO (ids)       avatar                                     height (feet to hair top, cast12 numbers)
//   dan           Daniel, the narrator: av2_daniel, GLASSES on EVERY face (his rimmed eyes ARE his glasses), blue hoodie   2.15
//   mia           Mia, his little sister (7, as in #12): av2_sophie x MIA_H 0.76 + the r8 hair fix                         1.75
//   mom           Mom: av2_mom                                                                                             2.56
//   dad           Dad, THE BAKER: av2_dad (rain hat + mailbag hidden), a white baker's APRON (bib + neck strap + waist tie +
//                 a skirt that swings out with his legs, never through them), FLOUR on his hands, apron and face, and NO
//                 EYEBROWS on every face (burnt off: bare pink brow patches, stubble, a soot smudge)                     2.70
//   t1..t6        townspeople (TOWN below: t1-t3 adults, t4-t5 kids, t6 the kid who climbed fifty years ago)
//
// FACES (short names; Daniel gets his glasses version automatically). New #14 faces (src/faces_r14.py):
//   laugh (Mia: "hilarious"), spicy (tongue out, red cheeks), sneeze (squeezed, mouth open), kiss (Dad: eyes closed, pucker),
//   chew (eating bread), fright (Daniel scared: small pupils, wobbly mouth), proud (a sheepish grin, the ending)
//   + cast12's (tears, cry_smile, gasp, worried_open, brave, call, terror, scream, tired, sleep ...) + the engine's (normal,
//   happy, smile, worried, grin, shock, sad, closed, talk, scared ...).
// EYEBROWS (the planted detail): SET.brows(id, mode) for THIS frame (castReset14 puts the defaults back):
//   'add'    draw brows on the faces that have none (Daniel's default: so the ending reads when they are gone)
//   'burnt'  erase every brow and draw the burnt-off look (bare pink patches, a few singed stubs, a grey soot smudge) (Dad's
//            default, always; Daniel's at the end: "There go your eyebrows")
//   'keep'   the face as drawn (everybody else)
//   Dad's 'burnt' adds flour on his cheek. Works on ANY face name (it post-processes the head texture).
//
// PROPS (pools; each call places one for THIS frame and returns its group):
//   SET.holdBread(id, arm, o)      a loaf in the hand (through the fist, across the hand): the sets part's loaf (props14 SET.breadGeo
//                                  / breadMats) so it matches the table and the hot rocks; o.burnt (black ends: "mine's a little
//                                  burnt"), o.steam (0..1 warm-bread wisps, animated by o.t), o.s scale, o.roll / o.pitch (rad).
//                                  (A loaf in the WORLD: the sets part's SET.bread(o) mesh.)
//   SET.holdBasket(id, o)          the bread basket: o.arm 'ArmR' | 'ArmL' (hanging from one hand by the handle) or o.both
//                                  (held in front in both hands); 3 loaves, steam (o.steam, o.t)
//   SET.flashlight(id, arm, o)     the flashlight in the fist + a soft beam cone + a real SpotLight; o.at (world point it points
//                                  at) or o.dir (world direction; default: the body's forward, 0.35 rad down), o.on (default 1:
//                                  beam + light; 0..1 fades, the switch-on), o.len (beam length 7), o.I (light intensity 30)
//   SET.teddy(id, arm, o)          Mia's teddy hanging from her hand (by its arm)
//   (Mia's tiny footprints past the TURN BACK sign: the sets part's SET.footprints, m14/props14.js.)
//   SET.glowHands(id, k, t)        Daniel's glowing hands (the transformation, k 0..1): hot cores + halos on both hand ends + a
//                                  warm light; flickers with t
//   SET.stool(p, ry, h)            a small wooden stool (top centre p, height h): the warm-feet pose places its own
//   SET.chair(p, ry)               a wooden kitchen chair (seat top centre p, 1.05 high): the warm-feet pose places its own
//   SET.duvet14(p, ry, len, k, o)  a duvet (cast13's): origin = the foot end centre, along fwdOf(ry), length len * (0.25 + 0.75 k)
//   SET.nose(id)                   { p, dir }: the nose point and the facing (for the sneeze smoke / fire, the FX part)
//
// POSE HELPERS (call every frame from a shot; pure in t; o.face overrides each helper's default face):
//   bed = { p: mattress top centre, ry (the head end lies along fwdOf(ry)) | head (the pillow point), len (3.2), w (2.0),
//           floor (the floor height; default p.y - 1.0) }
//   SET.sleepIn(id, bed, t, o)               asleep in bed, the duvet up to the chin (o.duvet false: none; o.face 'closed')
//   SET.kissGoodnight(dad, kid, bed, k, t, o) the kid asleep / smiling in bed; Dad at the bedside bends over her (k 0 standing
//                                            .. 1 the kiss on her forehead: bend solved so his face meets her forehead from
//                                            the side, no heads through each other), one hand flat on the mattress (solved at
//                                            arm's length: no hand through the bed). o.side (+-1: which bedside), o.face
//                                            ('kiss' at k > 0.55). Returns { clash }
//   SET.tuckIn14(dad, kid, bed, k, t, o)     the kid lies in bed; Dad at the bedside pulls the duvet up (k 0 at the hips .. 1 at
//                                            the chin), both hands ON the duvet's top edge (solved at arm's length), bending
//                                            as much as he needs. o.side. Returns { clash, edge }
//   SET.waveBye(id, p, ry, t, o)             standing wave (the R6 wave clip on the right arm, the body idle)
//   SET.warmFeet(dad, kid, p, ry, t, o)      line 8: Dad on a kitchen chair at p (seat front centre on the floor y of p), facing
//                                            ry, both forearms forward; the kid on a stool facing him, legs out, her soles ON his
//                                            hands (touching, not through). Places the chair + the stool. o.shimmer. Returns
//                                            { clash, stool }
//   SET.hike(id, A, B, k, t, o)              walking up the mountain path A -> B (k 0..1; feet on the ground: the engine's gy),
//                                            leaning into the slope, head up; o.flash (a flashlight in the right hand: o.at /
//                                            o.on as SET.flashlight), o.speed (5), o.wipe (0..1: the left forearm across the
//                                            brow, "the rocks got hotter")
//   SET.slipOff(id, P, out, k, t, o)         line 18: standing on the lip at P (feet), facing out; k 0..0.3 teeter (arms
//                                            windmill, 'whoa'), 0.3..1 slips: tips forward over the edge and drops o.drop (6)
//                                            along a short arc (pure in k). Returns { c (body centre), fall }
//   SET.inClaw(id, d, t, o)                  sitting in a dragon's cupped claw: d = SET.dragons.dad, o.hand 'R', her seat on
//                                            d.palm(hand).p, facing o.ry (world heading; default toward the dragon's head),
//                                            upright in the world, seated on the palm block (raycast), lifted (bisection) until
//                                            no sample of her parts is inside the hand's real shapes (SDF test). Returns { lift, depth }
//   SET.rideDragon(id, d, t, o)              line 36: astride a dragon's back (d.back()), legs round the spine, hands forward on
//                                            his neck; o.wave (0..1: the right hand up, waving). Upright in the world, facing his
//                                            heading; the leg spread is the smallest clear one; lifted until clear (SDF test of
//                                            his chest / torso / neck shapes). Returns { lift, legs, depth }
//   SET.porchHug(big, small, p, ry, t, o)    cast12's SET.hug (o.lift for Mia) with #14 faces (Mom 'laugh' -> 'happy')
//   SET.laughing(id, p, ry, t, o)            Mia laughing: the R6 biglaugh clip looped, face 'laugh'; o.point (0..1 the right arm
//                                            pointing at o.at)
//   SET.eatBread(id, p, ry, t, o)            standing (o.sit: sitting on o.seat) biting a loaf held in the right hand: the hand
//                                            goes to the mouth and back (bite every o.per 1.6 s), face 'chew' between bites;
//                                            o.burnt, o.steam
//   SET.sneeze(id, dt)                       on top of any pose: the sneeze at dt = t - (sneeze time): head back (dt -0.5..0),
//                                            SNAP forward at 0, recover by 0.7; sets the face ('sneeze' -0.3..0.35). Returns
//                                            SET.nose(id)
//   SET.bend(id, th)                         bow at the hips by th (rad) keeping the feet planted (R6: the legs hang from the
//                                            torso; they are turned back so they stay vertical)
//   SET.handOnPlane(id, arm, y, dir, o)      put a rigid arm's hand end ON the horizontal plane y (a mattress, a table), as far
//                                            along the horizontal dir as the arm reaches; returns the hand point (or null)
//   SET.lieIn14(id, bed, t, o)               lie in bed (cast13's lieIn): the torso on the mattress, head on the pillow end
import { castSetup } from './cast12.js';

// ------------------------------------------------------------------------------------------------------------------ roster
export const TOWN = [['t1', 'av_crowd_02'], ['t2', 'av_crowd_05'], ['t3', 'av_crowd_13'], ['t4', 'av_crowd_00'], ['t5', 'av_crowd_11'], ['t6', 'av_crowd_12']];
export const CAST_RBX = [...new Set(TOWN.map(r => r[1]))];

// ------------------------------------------------------------------------------------------------------------------ faces
const FACES14 = ['r_laugh', 'r_spicy', 'r_sneeze', 'r_kiss', 'r_chew', 'r_scared', 'r_proud'];
const SHORT14 = { laugh: 'r_laugh', spicy: 'r_spicy', sneeze: 'r_sneeze', kiss: 'r_kiss', chew: 'r_chew', fright: 'r_scared', proud: 'r_proud' };
const IMGS = {};
// (redo r2) HUMAN DAD's face overlays (src/faces_dad14.py): a neat moustache, the singed pink brow patches, a flour smudge
const DAD14 = ['dad14_stache', 'dad14_brows', 'dad14_flour'];
await Promise.all([...FACES14, ...FACES14.map(n => 'dg_' + n), ...DAD14].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; }
  catch (e) { console.warn('cast14: face not loaded', n); } }));

const POOL = { bread: 10, basket: 2, flash: 2, teddy: 1, glow: 2, stool: 2, chair: 2, duvet: 3 };
const BROW_DEF = { dan: 'add', dad: 'burnt' };
let K = null;

export function cast14(E) {
  const { THREE, PI, v3, CH, SET } = E;
  K = { E, used: {}, pools: {}, brow: {}, lights: [] };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const H = (a, b) => E.hash(a, b);
  for (const [n, im] of Object.entries(IMGS)) { if (DAD14.includes(n)) continue; const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  castSetup(E);
  for (const ch of E.allChars) { const inner = ch.setFace;
    ch.setFace = k => { if (ch.id === 'dad' && k === 'smile') k = 'proud';   // (redo r2) av2_dad's plan 'smile' is c_angry (a frown): line 37 "She always knew" wants a knowing grin
      inner(SHORT14[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT14[k] : k); if (K.brow[ch.id] && K.brow[ch.id] !== 'keep') browTex(ch); }; }

  // ---------------------------------------------------------------------------------------------- shared geometry helpers
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const localBox = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrix); };
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));       // the body's +X side in world (ArmR's side)
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const sgn = arm => arm === 'ArmR' ? 1 : -1;
  // body height (feet to head block top, hair not counted), measured once in the rest pose
  const bodyH = id => { const ch = CH[id]; const g = ch.g, p0 = g.position.clone(), r0 = g.rotation.clone(); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0);
    if (ch.base) for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].rotation.set(0, 0, 0); ch.P[k].position.copy(ch.base[k]); }
    g.updateMatrixWorld(true); const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
    const top = wb(partMesh(ch, 'Head')).max.y, bot = Math.min(wb(partMesh(ch, 'LegL')).min.y, wb(partMesh(ch, 'LegR')).min.y);
    g.position.copy(p0); g.rotation.copy(r0); g.updateMatrixWorld(true); return top - bot; };
  K.H = {}; SET.bodyH = id => K.H[id] ?? (K.H[id] = bodyH(id));
  // OBB / SAT (as cast12's, for props and dragon meshes)
  const obb = m => { m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, c = b.getCenter(v3()), h = b.getSize(v3()).multiplyScalar(0.5);
    const Mx = m.matrixWorld, ax = [0, 1, 2].map(i => v3().setFromMatrixColumn(Mx, i)), len = ax.map(a => a.length());
    return { c: c.applyMatrix4(Mx), ax: ax.map(a => a.normalize()), h: [h.x * len[0], h.y * len[1], h.z * len[2]] }; };
  const sat = (A, B) => { const axes = [...A.ax, ...B.ax]; for (const a of A.ax) for (const b of B.ax) { const x = v3().crossVectors(a, b); if (x.lengthSq() > 1e-8) axes.push(x.normalize()); }
    const d = B.c.clone().sub(A.c); let mn = Infinity;
    for (const L of axes) { const ra = A.h[0] * Math.abs(A.ax[0].dot(L)) + A.h[1] * Math.abs(A.ax[1].dot(L)) + A.h[2] * Math.abs(A.ax[2].dot(L));
      const rb = B.h[0] * Math.abs(B.ax[0].dot(L)) + B.h[1] * Math.abs(B.ax[1].dot(L)) + B.h[2] * Math.abs(B.ax[2].dot(L));
      const o = ra + rb - Math.abs(d.dot(L)); if (o <= 0) return 0; mn = Math.min(mn, o); }
    return mn; };
  K.obb = obb; K.sat = sat;

  // ---------------------------------------------------------------------------------------------- EYEBROWS (head texture post-process)
  const ORIG = new WeakMap(), BT = new Map();
  const browTex = ch => { const mat = ch.P.HeadMesh.material, cur = mat.map; if (!cur) return; const orig = ORIG.get(cur) || cur, mode = K.brow[ch.id] || 'keep';
    if (mode === 'keep') { if (cur !== orig) { mat.map = orig; mat.needsUpdate = true; } return; }
    const key = orig.uuid + '|' + mode + '|' + ch.id; let tx = BT.get(key);
    if (!tx) { tx = makeBrow(orig.image, mode, ch.id); tx.flipY = orig.flipY; tx.needsUpdate = true; ORIG.set(tx, orig); BT.set(key, tx); }   // (user: 'Daniel's face is upside down, brows below, mouth above') the canvas copy must keep the source texture's flipY (FACES png: true; GLB-embedded: false)
    if (cur !== tx) { mat.map = tx; mat.needsUpdate = true; } };
  const makeBrow = (src, mode, id) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.drawImage(src, 0, 0, 256, 256);
    const D = g.getImageData(0, 0, 256, 256), px = D.data;
    // (props redo) the skin colour = the band's own typical pixel (its 70th-percentile luminance), not one sample at the top edge: a
    // shaded face made the whole band count as "ink" and the erase showed as a pale rectangle
    const sk = (() => { const L = []; for (let y = 24; y <= 86; y += 2) for (let x = 34; x <= 222; x += 2) { const i = (y * 256 + x) * 4; L.push([0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2], i]); }
      L.sort((a, b) => a[0] - b[0]); const i = L[Math.floor(L.length * 0.7)][1]; return [px[i], px[i + 1], px[i + 2]]; })();
    const skL = 0.2126 * sk[0] + 0.7152 * sk[1] + 0.0722 * sk[2];
    // the brow band: above the eyes (eye tops at y 87), across both eyes; ink = clearly darker than the skin and not blue (sweat)
    const ink = i => { const r = px[i], gg = px[i + 1], b = px[i + 2], L = 0.2126 * r + 0.7152 * gg + 0.0722 * b; return L < skL - 28 && !(b > r + 25); };
    let n = 0; for (let y = 26; y <= 84; y++) for (let x = 36; x <= 220; x++) if (ink((y * 256 + x) * 4)) n++;
    if (mode === 'add') { if (n > 60) return new THREE.CanvasTexture(c);   // the face already has brows
      g.strokeStyle = '#1a1412'; g.lineCap = 'round'; g.lineWidth = 9.5;
      for (const [a, m, b] of [[[56, 74], [84, 62], [112, 70]], [[144, 70], [172, 62], [200, 74]]]) { g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...b); g.stroke(); } }
    else {   // burnt: erase every ink pixel in the band (+1 px ring of anti-aliasing), then the bare singed patches
      const kill = new Uint8Array(256 * 256);
      for (let y = 24; y <= 85; y++) for (let x = 34; x <= 222; x++) if (ink((y * 256 + x) * 4)) for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) kill[(y + dy) * 256 + x + dx] = 1;
      for (let y = 22; y <= 87; y++) for (let x = 32; x <= 224; x++) { const j = y * 256 + x; if (!kill[j] || (y > 84 && !ink(j * 4))) continue; px[j * 4] = sk[0]; px[j * 4 + 1] = sk[1]; px[j * 4 + 2] = sk[2]; }
      g.putImageData(D, 0, 0);
      const hs = (H(id.length, 7) - 0.5) * 6;
      // (redo r2, director: "goggly eyes + a drawn moustache look off next to #13's clean faces") HUMAN DAD: the clean round-eye
      // face as drawn, + the PIL overlays (src/faces_dad14.py): small singed pink patches where the brows were, a neat
      // trimmed moustache, a flour smudge on his cheek. No soot cloud / stubble hairs / smoke curl (those stay Daniel's)
      if (id === 'dad' && IMGS.dad14_stache) { for (const n of DAD14) if (IMGS[n]) g.drawImage(IMGS[n], 0, 0, 256, 256);
        const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; }
      for (const [cx, cy, s] of [[84, 70 + hs * 0.3, -1], [172, 70 - hs * 0.3, 1]]) {
        // (props redo: AUDIT L7 "the burn reads as pink blush"; a dark arch read as brows again) the brows are GONE: the bare
        // skin stays where they were, a soft grey soot cloud drifts UP the forehead from there (no brow-shaped line), three tiny
        // curled singed hairs stand up at each old brow and a few char flecks; a thin grey smoke curl above the outer end
        const gs = g.createRadialGradient(cx, cy - 12, 3, cx, cy - 12, 40); gs.addColorStop(0, 'rgba(84,78,74,0.5)'); gs.addColorStop(0.6, 'rgba(90,84,80,0.26)'); gs.addColorStop(1, 'rgba(90,84,80,0)');
        g.save(); g.translate(cx, cy - 12); g.scale(1.05, 0.55); g.translate(-cx, -(cy - 12)); g.fillStyle = gs; g.beginPath(); g.arc(cx, cy - 12, 40, 0, 2 * PI); g.fill(); g.restore();
        // (review14: three curls in a row read as the digits '999' / 'ppp' on the forehead) singed stubble instead: a dozen
        // short kinked hairs of mixed length and lean along the old brow line, soft brown-grey, no loops
        g.lineWidth = 1.6; g.lineCap = 'round';
        for (let k = 0; k < 12; k++) { const x = cx - 22 + k * 4 + (H(k, cx) - 0.5) * 3, y = cy + 2 + (H(k, cy) - 0.5) * 4 - 3 * Math.sin((k / 11) * PI), L = 2.5 + 3.5 * H(k, cx + 5), lean = (H(k, cy + 9) - 0.5) * 3;
          g.strokeStyle = `rgba(${40 + 30 * H(k, 61) | 0},${30 + 22 * H(k, 61) | 0},${24 + 18 * H(k, 61) | 0},${0.55 + 0.3 * H(k, 62)})`;
          g.beginPath(); g.moveTo(x, y + L * 0.5); g.lineTo(x + lean * 0.5, y); g.lineTo(x + lean - s * 0.8, y - L * 0.5); g.stroke(); }
        g.fillStyle = 'rgba(30,24,20,0.7)'; for (let k = 0; k < 6; k++) { g.beginPath(); g.arc(cx - 22 + H(k, 41 + cx) * 44, cy - 6 + H(k, 42) * 10, 0.9 + H(k, 43), 0, 2 * PI); g.fill(); }
        g.strokeStyle = 'rgba(110,106,102,0.5)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx + s * 22, cy - 6); g.bezierCurveTo(cx + s * 30, cy - 14, cx + s * 18, cy - 20, cx + s * 27, cy - 30); g.stroke(); }
      if (id === 'dad') {   // flour: a dusty white smear on his left cheek and a dot on the forehead
        for (const [fx, fy, fr, a] of [[60, 176, 18, 0.7], [72, 186, 10, 0.55], [118, 40, 7, 0.6]]) { const gf = g.createRadialGradient(fx, fy, 1, fx, fy, fr); gf.addColorStop(0, `rgba(255,252,244,${a})`); gf.addColorStop(1, 'rgba(255,252,244,0)'); g.fillStyle = gf; g.beginPath(); g.arc(fx, fy, fr, 0, 2 * Math.PI); g.fill(); }
        g.fillStyle = 'rgba(255,252,244,0.85)'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(46 + H(k, 31) * 36, 166 + H(k, 32) * 26, 0.8 + H(k, 33) * 1.4, 0, 2 * Math.PI); g.fill(); } } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; };
  SET.brows = (id, mode) => { K.brow[id] = mode; if (CH[id]) browTex(CH[id]); };

  // ---------------------------------------------------------------------------------------------- DAD THE BAKER
  // fine flour speckle texture (white dots on transparent) for the apron and the hands
  const speck = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.fillStyle = '#f6f2ea'; g.fillRect(0, 0, 128, 128);
    // (props redo: AUDIT L7 "the apron is a flat slab") twill lines and a floury handprint
    g.strokeStyle = 'rgba(200,192,178,0.35)'; g.lineWidth = 1; for (let k = -128; k < 128; k += 5) { g.beginPath(); g.moveTo(k, 128); g.lineTo(k + 128, 0); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; g.beginPath(); g.ellipse(84, 78, 13, 15, 0.2, 0, 2 * PI); g.fill();
    for (let k = 0; k < 4; k++) { g.beginPath(); g.ellipse(74 + k * 7, 56 - (k === 1 || k === 2 ? 4 : 0), 3, 8, 0.15, 0, 2 * PI); g.fill(); }
    g.beginPath(); g.ellipse(68, 80, 3, 7, -0.9, 0, 2 * PI); g.fill();
    for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(${200 + H(k, 1) * 30},${196 + H(k, 2) * 26},${188 + H(k, 3) * 20},${0.25 + H(k, 4) * 0.35})`; g.beginPath(); g.arc(H(k, 5) * 128, H(k, 6) * 128, 0.6 + H(k, 7) * 1.6, 0, 2 * PI); g.fill(); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })();
  const apronM = M(0xf3f0e8, { roughness: 0.95, map: speck }), tieM = M(0xe8e2d6, { roughness: 0.9 }), flourM = M(0xf8f5ee, { roughness: 1, transparent: true, opacity: 0.92 });
  const pocketM = M(0xe6e0d2, { roughness: 0.95 });
  K.apron = [];
  // (redo r2) the avatar's 3D 'mustache' accessory (a scribbly black hair card over the bottom of his eyes) is hidden: the neat
  // moustache is part of his face (dad14_stache)
  if (CH.dad && IMGS.dad14_stache) CH.dad.g.traverse(n => { if (n.isMesh && /mustache/i.test(n.name + ' ' + (n.parent ? n.parent.name : ''))) n.visible = false; });
  if (CH.dad) { const ch = CH.dad, TJ = partMesh(ch, 'Torso').parent, tb = localBox(ch, 'Torso'), ts = tb.getSize(v3()), tc = tb.getCenter(v3());
    const add = (par, geo, m, x, y, z) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; o.name = 'Apron'; par.add(o); K.apron.push(o); return o; };
    const fz = tb.min.z - 0.022;                                        // the torso's front face (faces -Z) (props redo: flush, 0.04 thick)
    add(TJ, new THREE.BoxGeometry(ts.x * 0.66, ts.y * 0.5, 0.04), apronM, tc.x, tb.max.y - ts.y * 0.31, fz);                 // the bib
    add(TJ, new THREE.BoxGeometry(ts.x * 0.92, ts.y * 0.5, 0.04), apronM, tc.x, tb.min.y + ts.y * 0.25, fz);                 // the waist part
    add(TJ, new THREE.BoxGeometry(ts.x * 0.34, ts.y * 0.16, 0.04), pocketM, tc.x, tb.min.y + ts.y * 0.3, fz - 0.035);         // the pocket
    add(TJ, new THREE.BoxGeometry(ts.x + 0.08, 0.13, ts.z + 0.08), tieM, tc.x, tb.min.y + ts.y * 0.47, tc.z);                // the waist tie
    for (const s of [-1, 1]) add(TJ, new THREE.BoxGeometry(0.12, 0.05, ts.z * 0.55), tieM, tc.x + s * ts.x * 0.27, tb.max.y + 0.02, tc.z - ts.z * 0.2);   // neck strap over the shoulders
    { const bow = add(TJ, new THREE.BoxGeometry(0.34, 0.14, 0.06), tieM, tc.x, tb.min.y + ts.y * 0.47, tb.max.z + 0.07); bow.rotation.z = 0.1; }   // the bow at the back
    // the skirt: hinged at the torso's bottom front edge, hanging over the thighs; castAfter14 swings it out with the legs
    const hinge = new THREE.Group(); hinge.position.set(tc.x, tb.min.y + 0.02, fz); TJ.add(hinge); K.skirt = hinge;
    const sk = add(hinge, new THREE.BoxGeometry(ts.x * 0.92, 1.05, 0.06), apronM, 0, -0.52, 0); sk.name = 'ApronSkirt'; K.skirtMesh = sk;
    // flour on the hands: a dusting round the hand end of each arm
    for (const k of ['ArmL', 'ArmR']) { const am = partMesh(ch, k), ab = localBox(ch, k), as = ab.getSize(v3()), ac = ab.getCenter(v3());
      add(am.parent, new THREE.BoxGeometry(as.x + 0.05, 0.42, as.z + 0.05), flourM, ac.x, ab.min.y + 0.2, ac.z); }
    K.brow.dad = 'burnt'; }
  if (CH.dan) K.brow.dan = 'add';
  for (const id of ['dan', 'dad']) if (CH[id]) browTex(CH[id]);
  SET.apron = on => { for (const o of K.apron) o.visible = !!on; };
  // the skirt: start hanging (0), swing out until neither leg block is inside it (pure: from the current leg pose)
  K.skirtSolve = () => { const ch = CH.dad; if (!ch || !ch.g.visible || !K.skirt || !K.skirtMesh.visible) return;
    const legs = ['LegL', 'LegR'].map(k => partMesh(ch, k));
    const hit = a => { K.skirt.rotation.set(a, 0, 0); ch.g.updateMatrixWorld(true); const S = obb(K.skirtMesh); return legs.some(m => sat(S, obb(m)) > 0.004); };
    if (!hit(0)) return; let lo = 0, hi = 2.0; if (hit(hi)) return; for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (hit(m)) lo = m; else hi = m; } hit(hi); };

  // ---------------------------------------------------------------------------------------------- PROP POOLS
  const world = E.world, OFF = v3(0, -400, 0);
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; return list; };
  const take = name => { const k = K.used[name] || 0, list = K.pools[name]; if (k >= list.length) { if (!K.warnPool) console.warn('cast14: pool exhausted', name); K.warnPool = 1; return null; } K.used[name] = k + 1; const o = list[k]; o.visible = true; return o; };
  const softTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.4, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(c); return t; })();
  K.softTex = softTex;
  // ---- BREAD: a plump oval loaf (scaled sphere, flattened bottom, 3 slashes), golden crust darker on top; the burnt one has black ends
  const loafGeo = burnt => { const g = new THREE.SphereGeometry(0.5, 28, 16), P = g.attributes.position, col = [], cc = new THREE.Color();
    for (let i = 0; i < P.count; i++) { let x = P.getX(i), y = P.getY(i), z = P.getZ(i); if (y < -0.18) y = -0.18 - (y + 0.18) * 0.15; P.setXYZ(i, x * 1.0, y * 0.62, z * 0.56);
      const top = Math.max(0, y) / 0.5, end = Math.abs(x) / 0.5;
      cc.setRGB(0.86 - 0.22 * top, 0.6 - 0.22 * top, 0.3 - 0.13 * top);
      if (burnt) { const b = sm(0.45, 0.85, end) * 0.9 + 0.25 * top; cc.lerp(new THREE.Color(0.08, 0.06, 0.05), Math.min(1, b)); }
      col.push(cc.r, cc.g, cc.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); g.translate(0, 0.112, 0); return g; };
  // the sets part's loaf (m14/props14.js SET.breadGeo / SET.breadMats: origin = bottom centre, long along X, 0.46 long) when it is
  // built, so a loaf in a hand is the same loaf as on the table / the hot rocks; else this fallback (1.0 long, centred on y 0.112)
  const SETLOAF = !!(SET.breadGeo && SET.breadMats);
  const LOAF = SETLOAF ? { gold: SET.breadGeo, burnt: SET.breadGeo } : { gold: loafGeo(false), burnt: loafGeo(true) }, crustM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 }), slashM = M(0xf0d8a8, { roughness: 0.9 });
  const LOAF_L = SETLOAF ? 0.46 : 1.0, LOAF_C = SETLOAF ? 0.08 : 0.112;   // length, centre height above the origin
  const steamM = () => new THREE.SpriteMaterial({ map: softTex, color: 0xfff6ec, transparent: true, opacity: 0, depthWrite: false });
  const makeLoaf = () => { const g = new THREE.Group(), m = new THREE.Mesh(LOAF.gold, SETLOAF ? SET.breadMats[0] : crustM); m.castShadow = m.receiveShadow = true; m.name = 'Loaf'; m.scale.setScalar(1 / LOAF_L); g.add(m);
    if (!SETLOAF) for (let k = 0; k < 3; k++) { const s = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.22), slashM); s.position.set(-0.24 + k * 0.24, 0.27, 0); s.rotation.set(0, 0.6, 0); s.name = 'Slash'; g.add(s); }
    for (let k = 0; k < 3; k++) { const sp = new THREE.Sprite(steamM()); sp.name = 'Steam'; g.add(sp); }
    g.userData.mesh = m; return g; };
  pool('bread', POOL.bread, makeLoaf);
  const steamOn = (g, k, t, s = 1) => { let j = 0; for (const sp of g.children) { if (sp.name !== 'Steam') continue; const ph = ((t * 0.55 + j * 0.333) % 1 + 1) % 1;
      sp.position.set(Math.sin(t * 1.3 + j * 2) * 0.08 + (j - 1) * 0.12, 0.3 + ph * 0.9, Math.cos(t * 1.1 + j) * 0.05); sp.scale.setScalar((0.18 + 0.4 * ph) * s);
      sp.material.opacity = k * 0.42 * Math.sin(PI * ph); sp.visible = k > 0; j++; } };
  const dressLoaf = (g, o) => { const m = g.userData.mesh; m.geometry = o.burnt ? LOAF.burnt : LOAF.gold; if (SETLOAF) m.material = SET.breadMats[o.burnt ? 1 : 0];
    for (const c of g.children) if (c.name === 'Slash') c.visible = !o.burnt;
    // (props redo) a burnt loaf trails a thin grey smoke wisp (o.smoke 0..1, default 0.7 when burnt); else the warm steam
    const smoke = o.burnt ? (o.smoke ?? 1) : 0;
    for (const c of g.children) if (c.name === 'Steam') c.material.color.setHex(smoke > 0 ? 0x4e4844 : 0xfff6ec);
    steamOn(g, smoke > 0 ? smoke : (o.steam ?? 0), (o.t ?? E.CUR?.t ?? 0), o.s ?? 1); };
  SET.grip = SET.grip || ((id, arm = 'ArmR', up = 0.25) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[arm].localToWorld(v3(0.5 * sgn(arm), -1.5 + up, 0)); });
  const armQ = (id, arm) => { CH[id].g.updateMatrixWorld(true); return CH[id].P[arm].getWorldQuaternion(new THREE.Quaternion()); };
  // a loaf through the fist: its long axis across the hand (the arm block's X), the loaf's centre in the grip
  // ---- (redo r2, director: "the held loaf / burnt loaf pass through the fist") THE HAND GRIP. An R6 hand is the end face of the
  // arm block (joint-local y = block min y, -1.5); a held prop sits AT that end: its near side tucked o.inset (studs, default
  // 0.2) into the fist, centred on the block (o.dx / o.dz shift it), oriented by o.q (a quaternion in the arm joint's frame).
  // The prop's extent is measured from its own meshes (sprites ignored), so any prop works: SET.holdProp(id, arm, obj, o) places
  // obj (already scaled) and returns { obj, hand (the hand end centre, world), out (the arm's pointing direction, world),
  // reach (how far the prop's centre sits beyond the hand end, world) }.
  const _hb = new THREE.Box3(), _hv = v3();
  const handEnd = (id, arm) => { const ch = CH[id], b = localBox(ch, arm), J = ch.P[arm]; ch.g.updateMatrixWorld(true);
    const c = v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); return { J, b, c, w: J.localToWorld(c.clone()), up: J.localToWorld(c.clone().add(v3(0, 1, 0))) }; };
  SET.handEnd = (id, arm = 'ArmR') => handEnd(id, arm).w;
  SET.holdProp = (id, arm, obj, o = {}) => { const H0 = handEnd(id, arm), J = H0.J, qJ = J.getWorldQuaternion(new THREE.Quaternion());
    obj.quaternion.copy(qJ).multiply(o.q || new THREE.Quaternion()); obj.position.copy(H0.w); obj.updateMatrixWorld(true);
    // the prop's box in the joint's frame
    _hb.makeEmpty(); obj.traverse(n => { if (!n.isMesh || !n.visible || !n.geometry) return; n.geometry.computeBoundingBox(); const bb = n.geometry.boundingBox;
      for (let i = 0; i < 8; i++) { _hv.set(i & 1 ? bb.max.x : bb.min.x, i & 2 ? bb.max.y : bb.min.y, i & 4 ? bb.max.z : bb.min.z).applyMatrix4(n.matrixWorld); _hb.expandByPoint(J.worldToLocal(_hv)); } });
    if (_hb.isEmpty()) return { obj, hand: H0.w, out: H0.w.clone().sub(H0.up).normalize(), reach: 0 };
    const pc = _hb.getCenter(v3()), want = v3(H0.c.x + (o.dx ?? 0), H0.c.y + (o.inset ?? 0.2), H0.c.z + (o.dz ?? 0)), have = v3(pc.x, _hb.max.y, pc.z);
    obj.position.add(J.localToWorld(want.clone()).sub(J.localToWorld(have.clone()))); obj.updateMatrixWorld(true);
    const out = H0.w.clone().sub(H0.up).normalize(), cen = J.localToWorld(v3(H0.c.x + (o.dx ?? 0), H0.c.y + (o.inset ?? 0.2) - _hb.getSize(v3()).y / 2, H0.c.z + (o.dz ?? 0)));
    return { obj, hand: H0.w, out, reach: cen.distanceTo(H0.w) }; };
  // a loaf held at the hand: its long axis across the hand (the arm block's X), its crust top facing the arm's front (-Z: the
  // lens side when the arm hangs, up when the arm is held out), its near side tucked 0.2 studs into the fist (o.inset)
  SET.holdBread = (id, arm = 'ArmR', o = {}) => { const g = take('bread'); if (!g) return null; const ch = CH[id], s = (o.s ?? 1) * 0.5 * ch.sc / 0.407;
    g.scale.setScalar(s); dressLoaf(g, { ...o, s });
    const r = SET.holdProp(id, arm, g, { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2 + (o.pitch ?? 0), 0, o.roll ?? 0)), inset: o.inset ?? 0.2, dz: o.dz });
    g.userData.reach = r.reach; return g; };
  // ---- BASKET: a wicker bowl (lathe) with a hoop handle and three loaves (origin = the handle top)
  const wickerTex = (() => { const c = document.createElement('canvas'); c.width = 64; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#a77a44'; g.fillRect(0, 0, 64, 64);
    for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) { g.fillStyle = ((x + y) / 8) % 2 ? '#8a6234' : '#c09058'; g.fillRect(x + 1, y + 1, 6, 6); }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 2); return t; })();
  const wickerM = M(0xffffff, { map: wickerTex, roughness: 0.95, side: THREE.DoubleSide }), clothM = M(0xd8e4f0, { roughness: 1 });
  pool('basket', POOL.basket, () => { const g = new THREE.Group();
    if (E.G.t14_prop_basket) { const b = E.place('t14_prop_basket', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true }); b.name = 'Basket14'; g.userData.loaves = []; return g; }   // (props redo)
    const pts = [[0.0, 0.0], [0.38, 0.0], [0.5, 0.1], [0.56, 0.3], [0.6, 0.36]].map(([r, y]) => new THREE.Vector2(r, y));
    const bowl = new THREE.Mesh(new THREE.LatheGeometry(pts, 24), wickerM); bowl.scale.set(1.2, 1, 0.85); bowl.castShadow = true; bowl.position.y = -0.95; g.add(bowl);
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.035, 6, 20, PI), wickerM); h.position.y = -0.62; h.scale.set(1.15, 1, 1); g.add(h);
    const cloth = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), clothM); cloth.rotation.x = -PI / 2; cloth.position.y = -0.62; cloth.scale.set(1.15, 0.8, 1); g.add(cloth);
    const loaves = []; for (let k = 0; k < 3; k++) { const l = makeLoaf(); l.scale.setScalar(0.5 * (SETLOAF ? 1 : 1)); l.position.set(-0.28 + k * 0.28, -0.66 + (k === 1 ? 0.06 : 0), (k - 1) * 0.06); l.rotation.set(0, 0.4 * (k - 1), k === 1 ? 0 : 0.2 * (k - 1)); g.add(l); loaves.push(l); }
    g.userData.loaves = loaves; return g; });
  SET.holdBasket = (id, o = {}) => { const g = take('basket'); if (!g) return null; const ch = CH[id], s = ch.sc / 0.48;
    g.scale.setScalar(s); g.rotation.set(0, ch.g.rotation.y + PI / 2, 0);
    if (o.both) { const a = SET.grip(id, 'ArmL', 0.1), b = SET.grip(id, 'ArmR', 0.1); g.position.copy(a).lerp(b, 0.5).add(v3(0, 0.62 * s - 0.04, 0)); g.rotation.y = ch.g.rotation.y; }
    else g.position.copy(SET.grip(id, o.arm || 'ArmR', 0.15));
    for (const l of g.userData.loaves) steamOn(l, o.steam ?? 0, (o.t ?? 0) + l.position.x * 3, 1);
    return g; };
  // ---- FLASHLIGHT: body + head + glowing lens; a soft additive beam cone; a SpotLight (pool lights stay in the scene at 0)
  const rubberM = M(0x2c2f36, { roughness: 0.6, metalness: 0.3 }), chromeM = M(0xb8bec8, { roughness: 0.25, metalness: 0.9 }), lensM = new THREE.MeshBasicMaterial({ color: 0xfff6d8 });
  const beamM = () => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    uniforms: { uK: { value: 1 }, uCol: { value: new THREE.Color(0xfff1cc) } },
    vertexShader: 'varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ vU = uv; vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'uniform float uK; uniform vec3 uCol; varying vec2 vU; varying vec3 vN; varying vec3 vV; void main(){ float along = vU.y; float edge = pow(abs(dot(vN, vV)), 1.6); float a = uK * 0.34 * edge * pow(along, 1.2); gl_FragColor = vec4(uCol * a, a); }' });
  pool('flash', POOL.flash, () => { const g = new THREE.Group();
    const add = (geo, m, z) => { const o = new THREE.Mesh(geo, m); o.rotation.x = PI / 2; o.position.z = z; o.castShadow = true; g.add(o); return o; };
    if (E.G.t14_prop_flashlight) {   // (props redo) the modelled flashlight, scaled so its lens sits where the old one's did (z 0.352)
      const b = E.place('t14_prop_flashlight', v3(0, 0, 0), 0, 0.352 / 0.456, null, { parent: g, clone: true, shadow: true }); b.name = 'Flashlight14';
      b.traverse(n => { if (n.isMesh && n.material.name === 'FlashLens') { n.material = lensM; } });
    } else {
    add(new THREE.CylinderGeometry(0.085, 0.085, 0.5, 14), rubberM, -0.05);
    add(new THREE.CylinderGeometry(0.135, 0.09, 0.16, 16), chromeM, 0.27);
    const lens = add(new THREE.CircleGeometry(0.12, 18), lensM, 0.352); lens.rotation.x = 0;
    add(new THREE.CylinderGeometry(0.09, 0.09, 0.04, 12), chromeM, -0.31); }
    // the beam: a cone from the lens along +Z (uv.y 1 at the lens .. 0 at the far end)
    const L = 1, cone = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 1, L, 28, 1, true), beamM()); cone.rotation.x = -PI / 2; cone.position.z = 0.36 + L / 2; cone.name = 'Beam'; cone.renderOrder = 5; g.add(cone);
    const sp = new THREE.SpotLight(0xfff0d0, 0, 18, 0.42, 0.55, 1.4); sp.castShadow = false; sp.position.set(0, 0, 0.36); const tg = new THREE.Object3D(); tg.position.set(0, 0, 5); g.add(tg); sp.target = tg; g.add(sp);
    g.userData = { cone, sp, tg }; return g; });
  for (const g of K.pools.flash) g.visible = true;   // the SpotLights stay in the scene (intensity 0) so the light count never changes
  SET.flashlight = (id, arm = 'ArmR', o = {}) => { const g = take('flash'); if (!g) return null; const ch = CH[id], s = ch.sc / 0.407, gp = SET.grip(id, arm, 0.25);
    // (review14: aimed level at a path point it pointed its lens straight down the lens axis and read as a white disc in the fist)
    // an o.at aim dips 0.3 toward the path just ahead (the pool lands on the ground in front of him) and the torch is 1.3x bigger
    let dir = o.dir ? o.dir.clone() : o.at ? o.at.clone().sub(gp).normalize().add(v3(0, -0.3, 0)) : fwdOf(ch.g.rotation.y).add(v3(0, -0.36, 0)); dir.normalize();
    g.position.copy(gp); g.quaternion.setFromUnitVectors(v3(0, 0, 1), dir); g.scale.setScalar(s * 0.95 * 1.3);
    const on = o.on ?? 1, len = (o.len ?? 7) / (s * 0.95 * 1.3), { cone, sp, tg } = g.userData;
    cone.scale.set(len * 0.32, len, len * 0.32); cone.position.z = 0.36 + len / 2; cone.material.uniforms.uK.value = on; cone.visible = on > 0;
    sp.intensity = (o.I ?? 80) * on; sp.distance = (o.len ?? 7) * 2.4; tg.position.set(0, 0, 5); g.userData.dir = dir; return g; };
  // ---- TEDDY (Mia's): spheres; origin = the paw she holds
  const furM = M(0xa8784c, { roughness: 1 }), muzM = M(0xe2c49a, { roughness: 1 }), eyeM = M(0x161210, { roughness: 0.3 });
  pool('teddy', POOL.teddy, () => { const g = new THREE.Group(), add = (r, m, x, y, z, sy = 1) => { const o = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), m); o.position.set(x, y, z); o.scale.y = sy; o.castShadow = true; g.add(o); return o; };
    add(0.17, furM, 0.05, -0.32, 0, 1.15); add(0.13, furM, 0.05, -0.06, 0); add(0.05, furM, -0.04, 0.05, 0); add(0.05, furM, 0.14, 0.05, 0); add(0.055, muzM, 0.05, -0.08, -0.11);
    add(0.018, eyeM, 0.0, -0.02, -0.12); add(0.018, eyeM, 0.1, -0.02, -0.12); add(0.06, furM, -0.07, -0.14, 0, 1.4); add(0.06, furM, 0.12, -0.5, -0.02); add(0.06, furM, -0.02, -0.5, -0.02);
    return g; });
  SET.teddy = (id, arm = 'ArmL', o = {}) => { const g = take('teddy'); if (!g) return null; const ch = CH[id], s = ch.sc / 0.31;
    g.position.copy(SET.grip(id, arm, 0.05)); g.rotation.set(o.swing || 0, ch.g.rotation.y, 0); g.scale.setScalar(s); return g; };
  // ---- GLOWING HANDS (the transformation): a hot core + an additive halo on each hand end, one warm light
  const coreM = new THREE.MeshBasicMaterial({ color: 0xffd27a }), haloM = () => new THREE.SpriteMaterial({ map: softTex, color: 0xff8a2a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  pool('glow', POOL.glow, () => { const g = new THREE.Group(), c = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), coreM); c.name = 'Core'; g.add(c);
    const h = new THREE.Sprite(haloM()); h.name = 'Halo'; g.add(h); const l = new THREE.PointLight(0xff9a40, 0, 6, 1.6); g.add(l); g.userData = { c, h, l }; return g; });
  for (const g of K.pools.glow) { g.visible = true; g.userData.c.visible = g.userData.h.visible = false; }
  SET.glowHands = (id, k, t = 0) => { const out = []; for (const arm of ['ArmL', 'ArmR']) { const g = take('glow'); if (!g) break; const ch = CH[id], s = ch.sc / 0.407;
      const f = 1 + 0.12 * Math.sin(t * 23 + (arm === 'ArmL' ? 1 : 0)) + 0.08 * Math.sin(t * 37);
      g.position.copy(SET.grip(id, arm, 0.25)); const { c, h, l } = g.userData; c.visible = h.visible = k > 0;
      c.scale.setScalar(s * (0.9 + 0.4 * k) * 1.05); h.scale.setScalar(s * (0.6 + 1.6 * k) * f); h.material.opacity = Math.min(1, k * 1.2);
      l.intensity = (arm === 'ArmR' ? 9 : 0) * k * f; out.push(g); } return out; };
  // ---- STOOL + CHAIR (for the warm-feet pose; wood)
  const woodM = M(0x8a6038, { roughness: 0.8 }), wood2M = M(0x6e4a2c, { roughness: 0.85 });
  pool('stool', POOL.stool, () => { const g = new THREE.Group(), top = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.08, 18), woodM); top.position.y = -0.04; top.castShadow = top.receiveShadow = true; g.add(top);
    for (let k = 0; k < 3; k++) { const a = k * 2 * PI / 3, leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1, 0.07), wood2M); leg.position.set(Math.sin(a) * 0.24, -0.5, Math.cos(a) * 0.24); leg.castShadow = true; leg.name = 'Leg'; g.add(leg); }
    return g; });
  SET.stool = (p, ry, h) => { const g = take('stool'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, 0); g.scale.set(1, 1, 1);
    for (const c of g.children) if (c.name === 'Leg') { c.scale.y = Math.max(0.05, h - 0.08); c.position.y = -0.08 - c.scale.y / 2; } return g; };
  pool('chair', POOL.chair, () => { const g = new THREE.Group(), add = (sx, sy, sz, x, y, z, m = woodM) => { const o = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
    add(1.15, 0.1, 1.05, 0, -0.05, 0);                                           // seat (top at y 0)
    for (const [x, z] of [[-0.5, -0.45], [0.5, -0.45], [-0.5, 0.45], [0.5, 0.45]]) add(0.09, 1.0, 0.09, x, -0.6, z, wood2M);
    for (const x of [-0.5, 0.5]) add(0.09, 1.3, 0.09, x, 0.65, 0.47, wood2M);        // back posts (behind: local +Z)
    add(1.1, 0.22, 0.07, 0, 1.12, 0.47); add(1.1, 0.12, 0.06, 0, 0.6, 0.47);
    return g; });
  SET.chair = (p, ry) => { const g = take('chair'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, 0); return g; };   // ry: the sitter's facing (back of the chair behind him)
  // ---- DUVET (cast13's soft slab; origin = the foot end centre, length along -Z local)
  const duvetM = M(0x6f8fc4, { roughness: 0.95 }), duvetM2 = M(0xe8a0a8, { roughness: 0.95 });
  pool('duvet', POOL.duvet, k => { const g = new THREE.Group(); const geo = new THREE.BoxGeometry(1.0, 0.3, 1.0, 6, 2, 12); const P = geo.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); const r = 1 - 0.55 * (2 * Math.abs(x)) ** 4; P.setY(i, y * r + (y > 0 ? 0.02 * Math.sin(z * 9 + x * 4) : 0)); }
    geo.computeVertexNormals(); geo.translate(0, 0.15, -0.5); const m = new THREE.Mesh(geo, k === 1 ? duvetM2 : duvetM); m.castShadow = m.receiveShadow = true; m.name = 'Duvet'; g.add(m); g.userData.m = m; return g; });
  SET.duvet14 = (p, ry, len, k = 1, o = {}) => { const g = take('duvet'); if (!g) return null; const L = Math.max(0.15, len * (0.25 + 0.75 * k));
    g.position.copy(p); g.rotation.set(0, ry, 0); g.scale.set(o.w ?? 1.5, o.h ?? 1, L); if (o.pink !== undefined) g.userData.m.material = o.pink ? duvetM2 : duvetM; return g; };
  // ---------------------------------------------------------------------------------------------- POSE HELPERS
  const faceOf = (o, def) => o.face ?? def;
  const headLevel = (ch, y, x) => { ch.P.Head.quaternion.setFromEuler(new THREE.Euler(x, y, 0)); };
  // a joint's world point
  const wpt = (id, k, lp) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[k].localToWorld(lp.clone()); };
  // the shoulder (arm pivot) world point + the arm's reach to the hand end / the grip
  const armSph = (id, k) => { const ch = CH[id], J = ch.P[k], sg = sgn(k), q0 = J.quaternion.clone(), p0 = J.position.clone(); SET.aim(id, k, 0, 0, 0); ch.g.updateMatrixWorld(true);
    const O = J.parent.localToWorld(ch.base[k].clone().add(v3(0.5 * sg, 0, 0))), Lh = O.distanceTo(SET.hand(id, k)); J.quaternion.copy(q0); J.position.copy(p0); ch.g.updateMatrixWorld(true); return { O, Lh }; };
  SET.armSph = armSph;
  // ---- bow at the hips, feet planted
  SET.bend = (id, th) => { const ch = CH[id]; if (!th) return ch; ch.g.updateMatrixWorld(true);
    const f0 = SET.footY(id), lp = ['LegL', 'LegR'].map(k => wpt(id, k, v3(0, -2, 0))), c0 = lp[0].clone().lerp(lp[1], 0.5);
    rotJ(ch, 'Torso', -th); rotJ(ch, 'LegL', th); rotJ(ch, 'LegR', th); ch.g.updateMatrixWorld(true);
    const lp1 = ['LegL', 'LegR'].map(k => wpt(id, k, v3(0, -2, 0))), c1 = lp1[0].clone().lerp(lp1[1], 0.5);
    ch.g.position.add(c0.sub(c1).setY(0)); ch.g.position.y += f0 - SET.footY(id); ch.g.updateMatrixWorld(true); return ch; };
  // ---- a rigid arm's hand end ON a horizontal plane, as far along dir as the arm reaches
  SET.handOnPlane = (id, arm, y, dir, o = {}) => { const { O, Lh } = armSph(id, arm), dy = O.y - y; if (dy >= Lh || dy < -0.2) return null;
    const r = Math.sqrt(Lh * Lh - dy * dy) * (o.k ?? 0.999), d = dir.clone().setY(0).normalize(), X = O.clone().addScaledVector(d, r).setY(y);
    SET.reach2(id, arm, X); return SET.hand(id, arm); };
  // ---- beds
  const bedF = bed => bed.head ? bed.head.clone().sub(bed.p).setY(0).normalize() : fwdOf(bed.ry);
  const bedHW = bed => bed.w ? bed.w / 2 : 1.0;
  const bedFloor = bed => bed.floor ?? (bed.p.y - 1.0);
  const lieIn = (id, bed, t, o = {}) => { const ch = CH[id], f = bedF(bed), bh = SET.bodyH(id);
    const c = bed.p.clone().addScaledVector(f, (bed.len ?? 3.2) * 0.5 - 0.38 * bh - (o.pillow ?? 0.55)).add(v3(0, 0.5 * ch.sc + 0.01, 0));
    SET.lieAlong(id, c, f, t, { face: faceOf(o, 'normal') });
    SET.aim(id, 'ArmL', -0.04, 0, -0.03); SET.aim(id, 'ArmR', -0.04, 0, 0.03);
    if (o.headY) ch.P.Head.quaternion.setFromEuler(new THREE.Euler(0, o.headY, 0));
    return { ch, c, f }; };
  SET.lieIn14 = lieIn;
  const duvetFor = (id, bed, L, k, o = {}) => { const f = L.f, foot = bed.p.clone().addScaledVector(f, -(bed.len ?? 3.2) * 0.5 + 0.1), dc = CH[id];
    const len = Math.max(0.5, L.c.clone().addScaledVector(f, 0.8 * dc.sc).sub(foot).dot(f));
    const dv = SET.duvet14(foot.clone().add(v3(0, 0.01, 0)), ryFacing(f), len, k, { w: o.duvetW ?? Math.min(bedHW(bed) * 2 - 0.08, 4.6 * dc.sc), h: (1.0 * dc.sc + 0.1) / 0.3, pink: o.pink });
    return { dv, foot, len, edge: foot.clone().addScaledVector(f, len * (0.25 + 0.75 * k)), top: foot.y + 0.01 + 1.0 * dc.sc + 0.1 }; };
  SET.sleepIn = (id, bed, t, o = {}) => { const L = lieIn(id, bed, t, { face: faceOf(o, 'closed'), pillow: o.pillow, headY: o.headY });
    if (o.duvet !== false) L.duvet = duvetFor(id, bed, L, o.k ?? 1, { pink: o.pink ?? id === 'mia' }); return L; };
  // Dad at a bedside facing across the bed (toward the kid), feet just off the bed side
  const atBedside = (dad, bed, along, side, t, o) => { const f = bedF(bed), r = v3(-f.z, 0, f.x), ry = ryFacing(r.clone().multiplyScalar(-side));
    const p = bed.p.clone().addScaledVector(f, along).addScaledVector(r, side * (bedHW(bed) + 0.5 * CH[dad].sc + (o.gap ?? 0.12))).setY(bedFloor(bed));
    const ch = E.S(dad, p, ry, { t, calm: true, face: o.face, nostance: true }); return { ch, p, ry, f, r }; };
  SET.kissGoodnight = (dad, kid, bed, k, t, o = {}) => { const side = o.side ?? 1;
    const L = SET.sleepIn(kid, bed, t, { face: o.kf ?? (k > 0.5 ? 'happy' : 'closed'), pink: kid === 'mia' });
    const kh = CH[kid].P.HeadMesh.getWorldPosition(v3()), along = kh.clone().sub(bed.p).dot(bedF(bed)) - (o.back ?? 0.15) * CH[dad].sc / 0.48;
    const B = atBedside(dad, bed, along, side, t, { face: faceOf(o, k > 0.55 ? 'kiss' : 'happy') });
    // bend until his face is a head's width from her forehead (or as far as k allows), never into her
    const want = kh.clone().add(v3(0, 0.62 * CH[kid].sc / 0.31 * 0.31 + 0.5 * CH[dad].sc, 0));
    const thMax = 1.35 * sm(0, 1, k), pose = th => { E.S(dad, B.p, B.ry, { t, calm: true, face: faceOf(o, k > 0.55 ? 'kiss' : 'happy'), nostance: true }); SET.bend(dad, th); };
    // the bend that brings his head down to 'want' (bisection), then backed off until nothing of him is inside her
    const bad = th => { pose(th); return CH[dad].P.HeadMesh.getWorldPosition(v3()).y < want.y || SET.clash(dad, kid, { tol: 0.01, pa: ['Head', 'Torso'] }).length > 0; };
    let th = thMax; if (bad(thMax)) { let lo = 0, hi = thMax; for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (bad(m)) hi = m; else lo = m; } th = lo; } pose(th);
    headLevel(CH[dad], 0, -0.35 * k);
    if (SET.clash(dad, kid, { pa: ['Head'], tol: 0.005 }).length) { headLevel(CH[dad], 0, 0); }
    // one hand on the mattress beside her (across the bed), the other hanging relaxed
    const inw = B.r.clone().multiplyScalar(-side);
    for (const arm of ['ArmL', 'ArmR']) { const { O } = armSph(dad, arm), toFoot = O.clone().sub(kh).dot(B.f) < 0 ? -1 : 1;   // this hand goes to its own end of the bed
      for (let a = 0.35; a <= 1.4; a += 0.15) { const dir = inw.clone().multiplyScalar(Math.cos(a)).addScaledVector(B.f, toFoot * Math.sin(a));
        if (!SET.handOnPlane(dad, arm, bed.p.y + 0.02, dir)) { SET.aim(dad, arm, th, 0, 0); break; }
        if (!SET.clash(dad, kid, { pa: [arm], tol: 0.005 }).length) break; } }
    const clash = o.check ? [...SET.clash(dad, kid, { tol: 0.01 }), ...SET.selfClash(dad)] : null;
    return { clash, th, L }; };
  SET.tuckIn14 = (dad, kid, bed, k, t, o = {}) => { const side = o.side ?? 1;
    const L = lieIn(kid, bed, t, { face: o.kf ?? 'happy' }), D = duvetFor(kid, bed, L, k, { pink: kid === 'mia' });
    const along = D.edge.clone().sub(bed.p).dot(bedF(bed));
    const B = atBedside(dad, bed, along, side, t, { face: faceOf(o, 'happy') });
    // bend until both hands can lie on the duvet's top edge
    const pose = th => { E.S(dad, B.p, B.ry, { t, calm: true, face: faceOf(o, 'happy'), nostance: true }); SET.bend(dad, th); };
    const ok = th => { pose(th); return ['ArmL', 'ArmR'].every(a => { const { O, Lh } = armSph(dad, a); return O.y - D.top < Lh * 0.9; }); };
    let th = o.minBend ?? 0.35; if (!ok(th)) { let lo = th, hi = 1.5; for (let n = 0; n < 7; n++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; } th = hi; } pose(th);
    headLevel(CH[dad], 0, -0.3);
    const inward = B.r.clone().multiplyScalar(-side);
    const hp = ['ArmL', 'ArmR'].map(a => { const { O, Lh } = armSph(dad, a), dy = O.y - D.top, rr = Math.sqrt(Math.max(0, Lh * Lh - dy * dy)) * 0.999;
      // the hand's along-bed position: the duvet edge (each hand 0.3 to its side), then as far inward as the arm reaches
      const lat = O.clone().sub(D.edge).dot(B.f), own = (lat >= 0 ? 1 : -1) * 0.42 * CH[dad].sc / 0.48;   // this hand's spot on the edge: its own side
      const a2 = Math.max(-rr, Math.min(rr, -lat + own)), w = Math.sqrt(Math.max(0, rr * rr - a2 * a2));
      const X = O.clone().addScaledVector(B.f, a2).addScaledVector(inward, w).setY(D.top + 0.01); SET.reach2(dad, a, X); return SET.hand(dad, a); });
    const clash = o.check ? [...SET.clash(dad, kid, { tol: 0.01 }), ...SET.selfClash(dad)] : null;
    return { clash, edge: D.edge, hands: hp, th }; };
  SET.waveBye = (id, p, ry, t, o = {}) => E.S(id, p, ry, { t, calm: true, face: faceOf(o, 'happy'), waveR: 1, nostance: true });
  // ---- line 8: Mia's feet on Dad's hot hands
  SET.warmFeet = (dad, kid, p, ry, t, o = {}) => { const f = fwdOf(ry), r = rightOf(ry), Dc = CH[dad], Kc = CH[kid];
    // Dad on the chair (seat top 1.05 above the floor; the seat centre 0.45 behind p)
    const seat = p.clone().addScaledVector(f, -0.45).setY(p.y + 1.05);
    if (o.chair !== false) SET.chair(seat.clone(), ry + PI);
    SET.sitOn(dad, seat, ry, t, { face: faceOf(o, 'happy'), back: 0.05, lean: o.lean ?? 0 });
    headLevel(Dc, 0, -0.3);
    // his arms forward and down: the hands just in front of his knees, a little above them
    Dc.g.updateMatrixWorld(true); const knee = SET.legEnd(dad, 'LegL').lerp(SET.legEnd(dad, 'LegR'), 0.5);
    // (R6 sitting: the legs are straight out, so 'knee' = the leg tips, at seat height.) The hands rest just past them, a
    // shoulder-width apart (rigid arms angled inward would cut his chest), palms up, a little above the thighs
    const M0 = knee.clone().addScaledVector(f, 0.34 * Dc.sc / 0.48).add(v3(0, (o.handUp ?? 0.16) * Dc.sc / 0.48, 0)), lat = 0.8 * Dc.sc;
    SET.reach2(dad, 'ArmL', M0.clone().addScaledVector(r, -lat)); SET.reach2(dad, 'ArmR', M0.clone().addScaledVector(r, lat));
    const hL = SET.hand(dad, 'ArmL'), hR = SET.hand(dad, 'ArmR');
    // Mia: sitting facing him, legs straight out toward him, slightly down
    E.S(kid, v3(0, 0, 0), ry + PI, { t: t + 0.6, sit: 1, calm: true, face: o.kf ?? 'laugh', nostance: true });
    const spread = Math.asin(Math.min(0.9, Math.max(0, (lat - 0.5 * Kc.sc) / (1.6 * Kc.sc / 0.31 * 0.31))));
    SET.aim(kid, 'LegL', 1.45, 0, -spread); SET.aim(kid, 'LegR', 1.45, 0, spread); SET.aim(kid, 'ArmL', 0.3, 0, -0.35); SET.aim(kid, 'ArmR', 0.3, 0, 0.35);
    Kc.g.updateMatrixWorld(true);
    // her soles' bottom edge sits ON his arm blocks: the sole centre over the hand, a leg half-depth + an arm half-depth above
    const sole = SET.legEnd(kid, 'LegL').lerp(SET.legEnd(kid, 'LegR'), 0.5), hm = hL.clone().lerp(hR, 0.5);
    const tgt = hm.clone().addScaledVector(f, -0.18 * Kc.sc / 0.31).add(v3(0, 0.5 * Dc.sc + 0.5 * Kc.sc + 0.01, 0));
    Kc.g.position.add(tgt.sub(sole)); Kc.g.updateMatrixWorld(true);
    for (let n = 0; n < 20 && SET.clash(dad, kid, { tol: 0.006 }).length; n++) { Kc.g.position.y += 0.015; Kc.g.updateMatrixWorld(true); }
    // her stool: under her seat
    const sp = ['LegL', 'LegR'].map(k => { const m = partMesh(Kc, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; return m.localToWorld(v3(0, bb.max.y, 0)); });
    const sc = sp[0].lerp(sp[1], 0.5), y = Math.min(...['LegL', 'LegR'].map(k => SET.partBox(kid, k)).map(B => B.c.y - B.h[0] * Math.abs(B.ax[0].y) - B.h[1] * Math.abs(B.ax[1].y) - B.h[2] * Math.abs(B.ax[2].y)));
    const tb = SET.partBox(kid, 'Torso'), tBot = tb.c.y - tb.h[0] * Math.abs(tb.ax[0].y) - tb.h[1] * Math.abs(tb.ax[1].y) - tb.h[2] * Math.abs(tb.ax[2].y);
    const stoolTop = Math.min(y, tBot) - 0.003, stP = sc.clone().addScaledVector(f, 0.12).setY(stoolTop);
    const st = o.stool !== false ? SET.stool(stP, ry, stoolTop - p.y) : null;
    const clash = o.check ? [...SET.clash(dad, kid, { tol: 0.01 }), ...SET.selfClash(dad), ...SET.selfClash(kid)] : null;
    return { clash, stool: stP, hands: [hL, hR] }; };
  // ---- the climb up the mountain path
  SET.hike = (id, A, B, k, t, o = {}) => { const ch = E.walk(id, A, B, k, t, { speed: o.speed ?? 5, face: faceOf(o, 'fright'), calm: true, nostance: true });
    const pos = A.clone().lerp(B, k); ch.g.position.y += E.gy(pos.x, pos.z) - pos.y;
    rotJ(ch, 'Torso', -0.16 * (o.lean ?? 1)); headLevel(ch, 0, 0.18 * (o.lean ?? 1));
    const w = o.wipe ?? 0; if (w > 0) { SET.aim(id, 'ArmL', 1.0 + 1.6 * w, 0, -0.15 - 0.5 * w); }
    if (o.flash) { SET.aim(id, 'ArmR', 0.55 + 0.04 * Math.sin(t * 4), 0, 0.06); SET.flashlight(id, 'ArmR', { at: o.at, on: o.on ?? 1, len: o.len }); }
    return ch; };
  // ---- line 18: on the edge, peeking over / slipping (redo r2, director: "Mia's ledge pose is a stiff T-pose")
  // SET.edgePeek(id, P, out, t, o)   standing on the lip at P (feet), facing out (horizontal): feet together at the edge, a bow at
  //                                  the hips (o.bend 0.3), hands on her knees, the head tipped back up (o.look -0.14: the face stays
  //                                  readable from a lens below / in front), peering over the drop, a slow sway (o.sway 1). Pure in t.
  // SET.slipping(id, P, out, k, t, o) k 0..1 of the slip: the front foot shoots out over the edge, the body tilts BACK (the
  //                                  feet go out from under her) and rolls a little to one side, both arms flung UP (flailing),
  //                                  head back; she moves out o.fwd (1.0) and drops o.drop (6) along a short arc (pure in k).
  //                                  Returns { c (torso centre), fall }
  // SET.slipOff (the act's call, unchanged signature): k 0 = edgePeek; 0..0.3 the teeter (the peek bend wobbles, the arms
  // windmill); 0.3..1 = slipping (with k' = (k - 0.3) / 0.7). Returns { c, fall }.
  const legsTogether = (id, sp = 0.02) => { SET.aim(id, 'LegL', 0, 0, -sp); SET.aim(id, 'LegR', 0, 0, sp); };
  SET.edgePeek = (id, P, out, t, o = {}) => { out = out.clone().setY(0).normalize(); const ry = ryFacing(out);
    const ch = E.S(id, P, ry, { t, calm: true, face: faceOf(o, 'happy'), nostance: true });
    ch.g.quaternion.setFromEuler(new THREE.Euler(0, ry, 0, 'YXZ')); ch.g.position.copy(P); ch.g.updateMatrixWorld(true);
    legsTogether(id); const sw = (o.sway ?? 1) * Math.sin(t * 1.7 + 0.6), wob = o.wob ?? 0;
    SET.bend(id, (o.bend ?? 0.3) + 0.03 * sw + wob);
    // hands on her knees (rigid arms forward-down from the bowed torso, just in front of the thighs), peering down over the lip
    SET.aim(id, 'ArmL', 0.32 + 0.03 * sw, 0, -0.05); SET.aim(id, 'ArmR', 0.32 - 0.03 * sw, 0, 0.05);
    headLevel(ch, 0.12 * Math.sin(t * 0.9), -(o.look ?? -0.14));
    ch.g.updateMatrixWorld(true); return ch; };
  SET.slipping = (id, P, out, k, t, o = {}) => { out = out.clone().setY(0).normalize(); const ry = ryFacing(out), ch = CH[id];
    E.S(id, P, ry, { t, calm: true, face: faceOf(o, 'terror'), nostance: true });
    const kick = sm(0, 0.35, k), fall = k, fl = Math.sin(t * 11), fl2 = Math.sin(t * 13 + 1.3);
    // arms flung up, flailing (out-of-phase), a little out to the sides
    SET.aim(id, 'ArmL', 2.45 + 0.28 * fl, 0, -0.68 - 0.12 * fl2); SET.aim(id, 'ArmR', 2.45 - 0.28 * fl, 0, 0.68 + 0.12 * fl2);
    // the front foot shoots out over the edge, the other trails
    SET.aim(id, 'LegR', 0.95 * kick + 0.12 * fl2 * kick, 0, 0.06); SET.aim(id, 'LegL', 0.3 * kick - 0.1 * fl * kick, 0, -0.06);
    headLevel(ch, 0, 0.32 * kick);
    // tilt back (pivot: the feet) + a little roll; out and down along a short arc
    const tilt = 0.5 * kick + 0.15 * sm(0.4, 1, k), roll = 0.16 * kick * (o.side ?? 1), drop = (o.drop ?? 6) * fall * fall, fw = (o.fwd ?? 1.0) * sm(0, 1, fall) + 0.25 * kick;
    ch.g.quaternion.setFromEuler(new THREE.Euler(tilt, ry, roll, 'YXZ'));
    ch.g.position.copy(P).addScaledVector(out, fw).add(v3(0, -drop, 0)); ch.g.updateMatrixWorld(true);
    return { c: ch.P.Torso.getWorldPosition(v3()), fall }; };
  SET.slipOff = (id, P, out, k, t, o = {}) => { const ch = CH[id];
    if (k < 0.3) { const te = sm(0, 0.3, k), w = Math.sin(t * 7.5);
      SET.edgePeek(id, P, out, t, { face: faceOf(o, k < 0.05 ? 'happy' : 'shock'), sway: 1 - te, wob: te * (0.1 + 0.16 * w), look: -0.14 * (1 - te) - 0.2 * te });
      if (te > 0) {   // the teeter: arms windmill (big opposite circles), the head comes up
        const a = t * 8.5, ax = te * (1.8 + 0.9 * Math.sin(a)), bx = te * (1.8 + 0.9 * Math.sin(a + PI));
        SET.aim(id, 'ArmL', 0.42 * (1 - te) + ax, 0, -0.06 - te * (0.65 + 0.35 * Math.cos(a))); SET.aim(id, 'ArmR', 0.42 * (1 - te) + bx, 0, 0.06 + te * (0.65 + 0.35 * Math.cos(a + PI)));
        SET.aim(id, 'LegR', 0.12 * te * Math.max(0, w), 0, 0.03); }
      ch.g.updateMatrixWorld(true); return { c: ch.P.Torso.getWorldPosition(v3()), fall: 0 }; }
    return SET.slipping(id, P, out, (k - 0.3) / 0.7, t, o); };
  // ---- dragons: rider seat helpers (generic over the dragon part's sockets: d.palm(k) / d.back() -> { p, q }, the dragon's
  // forward = its local +Z, up = local +Y). CONTACT is tested on the real primitive shapes (rounded boxes, capsules, spheres,
  // cylinders / cones: an inside test in each mesh's own frame), against points sampled on her R6 part boxes (3 x 3 x 3 each).
  const shapeOf = g => { if (g.userData.cast14shape !== undefined) return g.userData.cast14shape; const t = g.type || '', P = g.parameters || {}; let sh = null;
    g.computeBoundingBox(); const bb = g.boundingBox, c = bb.getCenter(v3()), h = bb.getSize(v3()).multiplyScalar(0.5);
    if (/Capsule/.test(t)) sh = { k: 'cap', r: P.radius, l: P.length, c };
    else if (/Sphere/.test(t) && P.thetaLength === undefined || /Sphere/.test(t) && P.thetaLength >= PI - 1e-3 && P.phiLength >= 2 * PI - 1e-3) sh = { k: 'sph', r: P.radius, c };
    else if (/Cylinder|Cone/.test(t)) sh = { k: 'cyl', rt: P.radiusTop ?? 0, rb: P.radiusBottom ?? P.radius, hh: P.height / 2, c };
    else if (/Box/.test(t)) { const pos = g.attributes.position; let mx = 0; for (let i = 0; i < pos.count; i++) mx = Math.max(mx, Math.abs(pos.getX(i) - c.x) + Math.abs(pos.getY(i) - c.y) + Math.abs(pos.getZ(i) - c.z));
      sh = { k: 'box', h, r: Math.max(0, Math.min(h.x, h.y, h.z, (h.x + h.y + h.z - mx) / (3 - Math.sqrt(3)))), c }; }
    return (g.userData.cast14shape = sh); };
  // signed distance (mesh-local units) of a local point to the shape (< 0 inside)
  const sdLocal = (sh, q) => { const x = q.x - sh.c.x, y = q.y - sh.c.y, z = q.z - sh.c.z;
    if (sh.k === 'sph') return Math.hypot(x, y, z) - sh.r;
    if (sh.k === 'cap') { const yy = Math.max(-sh.l / 2, Math.min(sh.l / 2, y)); return Math.hypot(x, y - yy, z) - sh.r; }
    if (sh.k === 'cyl') { const u = Math.max(0, Math.min(1, (y + sh.hh) / (2 * sh.hh))), r = sh.rb + (sh.rt - sh.rb) * u; return Math.max(Math.hypot(x, z) - r, Math.abs(y) - sh.hh); }
    const r = sh.r, qx = Math.abs(x) - sh.h.x + r, qy = Math.abs(y) - sh.h.y + r, qz = Math.abs(z) - sh.h.z + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - r; };
  const solidsOf = (d, root, near, rad) => { const out = []; d.g.updateMatrixWorld(true);
    (root || d.g).traverse(n => { if (!n.isMesh || !n.visible || !n.geometry || n.material.transparent) return; const sh = shapeOf(n.geometry); if (!sh) return;
      const c = n.getWorldPosition(v3()); if (near && c.distanceTo(near) > rad) return;
      const sc = n.getWorldScale(v3()); out.push({ n, sh, inv: n.matrixWorld.clone().invert(), s: Math.min(sc.x, sc.y, sc.z) }); }); return out; };
  const GRID = []; for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) for (const c of [-1, 0, 1]) GRID.push([a, b, c]);
  const samples = (id, parts) => { const pts = []; for (const k of parts) { const B = SET.partBox(id, k);
      for (const [a, b, c] of GRID) pts.push(B.c.clone().addScaledVector(B.ax[0], a * B.h[0] * 0.96).addScaledVector(B.ax[1], b * B.h[1] * 0.96).addScaledVector(B.ax[2], c * B.h[2] * 0.96)); } return pts; };
  // how deep (world units, max) any sample point of id's parts is inside the solids
  const depthIn = (id, solids, parts = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) => { let worst = 0; const q = v3();
    for (const p of samples(id, parts)) for (const S of solids) { q.copy(p).applyMatrix4(S.inv); const d = sdLocal(S.sh, q) * S.s; if (d < -worst) worst = -d; } return worst; };
  const surfaceY = (solids, p, up) => { let best = null; const rc = new THREE.Raycaster(p.clone().addScaledVector(up, 6), up.clone().negate());
    const hits = rc.intersectObjects(solids.map(S => S.n), false); for (const h of hits) { best = h.point; break; } return best; };
  // move id along up by the smallest lift (bisection, <= max) that clears the solids; returns the lift
  const liftClear = (id, solids, up, max, parts) => { const ch = CH[id], p0 = ch.g.position.clone(), at = L => { ch.g.position.copy(p0).addScaledVector(up, L); ch.g.updateMatrixWorld(true); return depthIn(id, solids, parts) <= 0.012; };
    if (at(0)) return 0; let lo = 0, hi = max; if (!at(hi)) return hi; for (let n = 0; n < 8; n++) { const m = (lo + hi) / 2; if (at(m)) hi = m; else lo = m; } at(hi); return hi; };
  const seatAt = (id, p) => { const ch = CH[id]; ch.g.updateMatrixWorld(true);   // move so the under-thighs (hip end) sit on p
    const pts = ['LegL', 'LegR'].map(k => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
      for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y, z)); if (!lo || w.y < lo.y) lo = w; } return lo; });
    const hip = pts[0].lerp(pts[1], 0.5); ch.g.position.add(p.clone().sub(hip)); ch.g.updateMatrixWorld(true); };
  SET.inClaw = (id, d, t, o = {}) => {
    // (review14_2) the models r2 dragons (dragons14.js, now SET.dragons): their own seat (DR.holdMia: on the palm pad, the curled
    // fingers round her back, arms forward onto the front claws, checked against the finger meshes). The SDF lift below left her
    // floating 2.4 above the r2 palm (CHK 20 lift 2.41, depth 0.64), so it is kept only for the old blockout.
    if (d.fingerMeshes && SET.dragons && SET.dragons.holdMia) { const r = SET.dragons.holdMia(d, id, t, { side: o.hand || 'R', face: faceOf(o, 'fright'), yaw: o.yaw, reach: o.armsUp ? 1 : 0 });
      return { lift: 0, depth: o.check ? r.clash.length : null, clash: r.clash, ch: r.ch }; }
    const hand = o.hand || 'R', pm = d.palm(hand), up = v3(0, 1, 0);   // she sits upright in the world on the palm
    const head = d.J && d.J.head ? d.J.head.getWorldPosition(v3()) : d.g.position.clone().add(v3(0, 10, 0));
    const ry = o.ry ?? ryFacing(head.clone().sub(pm.p).setY(0));
    E.S(id, v3(0, 0, 0), ry, { t, sit: 1, calm: true, face: faceOf(o, 'fright'), nostance: true, headX: o.headX ?? -0.35 });
    SET.aim(id, 'LegL', o.legX ?? 1.25, 0, -0.1); SET.aim(id, 'LegR', o.legX ?? 1.25, 0, 0.1);
    if (o.armsUp) { SET.aim(id, 'ArmL', 2.4, 0, -0.3); SET.aim(id, 'ArmR', 2.4, 0, 0.3); } else { SET.aim(id, 'ArmL', 0.6, 0, -0.25); SET.aim(id, 'ArmR', 0.6, 0, 0.25); }
    const solids = solidsOf(d, (d.J && d.J['fore' + hand]) || null, pm.p, 4 * d.S);
    const sy = surfaceY(solids.filter(S => S.n.parent === d.J['hand' + hand] || S.n.parent === d.J['palm' + hand]), pm.p, up) || pm.p;
    seatAt(id, sy.clone().addScaledVector(up, 0.004));
    const lift = liftClear(id, solids, up, 1.2 * d.S);
    return { lift, depth: o.check ? +depthIn(id, solids).toFixed(3) : null }; };
  SET.rideDragon = (id, d, t, o = {}) => { const b = d.back(), up = v3(0, 1, 0);   // she sits upright in the world (as on a horse), facing his way
    const fw = v3(0, 0, 1).applyQuaternion(d.g.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
    E.S(id, v3(0, 0, 0), ryFacing(fw), { t, calm: true, face: faceOf(o, 'laugh'), nostance: true });
    const ch = CH[id];
    const wv = o.wave ?? 0;
    SET.aim(id, 'ArmL', 1.25, 0, -0.12);
    if (wv > 0) SET.aim(id, 'ArmR', 1.25 + (2.7 - 1.25) * wv, 0, 0.15 + 0.3 * wv * (0.5 + 0.5 * Math.sin(t * 9))); else SET.aim(id, 'ArmR', 1.25, 0, 0.12);
    rotJ(ch, 'Torso', -0.1); headLevel(ch, 0, 0.1);
    // the body the rider touches: the chest / torso / neck base shapes near the seat (not the wings, arms, head)
    const skip = new Set(['wingL', 'wingR', 'armL', 'armR', 'head'].map(k => d.J && d.J[k]).filter(Boolean));
    const solids = solidsOf(d, null, b.p, 3.2 * d.S).filter(S => { let n = S.n; while (n && n !== d.g) { if (skip.has(n)) return false; n = n.parent; } return true; });
    const seatP = b.p.clone().addScaledVector(fw, o.fwd ?? 0), J = d.J || {};
    const body = solids.filter(S => [J.chest, J.torso, J.hips, J.neck0].includes(S.n.parent));   // the seat surface: his back itself
    const sy = surfaceY(body.length ? body : solids, seatP, up) || seatP;
    // the legs: astride, as far down the flanks as they go without entering him (the first clear spread)
    const lx = o.legX ?? 1.1, clearAt = z => { SET.aim(id, 'LegL', lx, 0, -z); SET.aim(id, 'LegR', lx, 0, z); seatAt(id, sy.clone().addScaledVector(up, 0.004)); return depthIn(id, solids, ['LegL', 'LegR']) <= 0.012; };
    let z = 0.3; if (!clearAt(z)) { let lo = 0.3, hi = 1.3; if (clearAt(hi)) { for (let n = 0; n < 8; n++) { const m = (lo + hi) / 2; if (clearAt(m)) hi = m; else lo = m; } } z = hi; }
    const best = [lx, +z.toFixed(3)]; clearAt(z);
    const lift = liftClear(id, solids, up, 1.0 * d.S);
    return { lift, legs: best, depth: o.check ? +depthIn(id, solids).toFixed(3) : null }; };
  // ---- the porch: hugs, laughing
  SET.porchHug = (big, small, p, ry, t, o = {}) => SET.hug(big, small, p, ry, t, { bf: 'happy', sf: 'happy', ...o });
  SET.laughing = (id, p, ry, t, o = {}) => { const ch = E.S(id, p, ry, { t, calm: true, face: faceOf(o, 'laugh'), nostance: true, act: [[-1, 'biglaugh', { loop: [0.4, 1.6], s: o.s ?? 0.9 }]] });
    if (o.point && o.at) { ch.g.updateMatrixWorld(true); const { O, Lh } = armSph(id, 'ArmR'); SET.reach2(id, 'ArmR', O.clone().add(o.at.clone().sub(O).setLength(Lh))); }
    return ch; };
  // ---- eating bread (lines 41, 42)
  SET.eatBread = (id, p, ry, t, o = {}) => { const ch = o.seat ? SET.sitOn(id, o.seat, ry, t, { face: 'happy' }) : E.S(id, p, ry, { t, calm: true, nostance: true, face: 'happy' });
    const per = o.per ?? 1.6, ph = ((t + (o.ph ?? 0)) / per) % 1, near = o.k ?? (0.5 + 0.5 * Math.cos(2 * PI * ph));   // 1 = at the mouth
    ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh, f = fwdOf(ch.g.rotation.y), mouth = hm.localToWorld(v3(0, -0.42, -0.6));
    const far = mouth.clone().addScaledVector(f, 0.5).add(v3(0, -0.75, 0)).addScaledVector(rightOf(ch.g.rotation.y), 0.25);
    const loaf = SET.holdBread(id, 'ArmR', { burnt: o.burnt, steam: o.steam ?? 0.6, t, roll: 0.25 });
    const { O, Lh } = armSph(id, 'ArmR');
    // (redo r2) the loaf sits BEYOND the hand end now (the grip): the bite point Q is where the LOAF's centre (arm length + its
    // reach along the arm) meets the line out of the mouth along the facing, so the loaf (not the fist) is at the mouth
    const sk = ch.sc / 0.407, R = Lh + (loaf ? loaf.userData.reach || 0 : 0), D = mouth.clone().sub(O), fd = f.dot(D), disc = fd * fd - D.lengthSq() + R * R;
    const a = Math.max(0.1 * sk, disc > 0 ? -fd + Math.sqrt(disc) : 0.36 * sk), Q = mouth.clone().addScaledVector(f, a).add(v3(0, -0.04 * sk, 0));
    const tgt = far.lerp(Q, near);
    SET.reach2(id, 'ArmR', O.clone().add(tgt.clone().sub(O).setLength(Lh)));
    SET.aim(id, 'ArmL', 0.25, 0, -0.08);
    ch.setFace(o.face ?? (near > 0.75 ? 'chew' : (o.after ?? 'happy')));
    if (o.brows) SET.brows(id, o.brows);
    if (loaf) SET.holdProp(id, 'ArmR', loaf, { q: new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2, 0, 0.25)), inset: 0.2 });
    return { ch, loaf }; };
  // ---- sitting (cast13's): the under-thighs on the seat top, the hips over the seat centre (+ o.back)
  const seatPt = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox; let lo = null;
    for (const x of [bb.min.x, bb.max.x]) for (const z of [bb.min.z, bb.max.z]) { const w = m.localToWorld(v3(x, bb.max.y, z)); if (!lo || w.y < lo.y) lo = w; } return lo; };
  SET.legEnd = SET.legEnd || ((id, k = 'LegR') => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox, c = bb.getCenter(v3());
    return m.localToWorld(v3(c.x, bb.min.y, c.z)); });
  SET.sitOn = SET.sitOn || ((id, seat, ry, t, o = {}) => { const ch = E.S(id, seat, ry, { t, sit: 1, calm: true, face: faceOf(o, 'normal'), nostance: true });
    if (o.lean) rotJ(ch, 'Torso', -o.lean); ch.g.updateMatrixWorld(true);
    const a = seatPt(ch, 'LegL'), b = seatPt(ch, 'LegR'), hip = a.clone().lerp(b, 0.5), y = Math.min(a.y, b.y);
    ch.g.position.y += seat.y - y + 0.005; const f = fwdOf(ry);
    ch.g.position.sub(hip.clone().sub(seat).setY(0)).addScaledVector(f, -(o.back ?? 0.0)); ch.g.updateMatrixWorld(true);
    return ch; });
  // ---- the sneeze: on top of any pose
  SET.nose = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; const p = hm.localToWorld(v3(0, -0.08, -0.62)), q = hm.getWorldQuaternion(new THREE.Quaternion());
    return { p, dir: v3(0, 0, -1).applyQuaternion(q) }; };
  SET.sneeze = (id, dt) => { const ch = CH[id]; const wind = sm(-0.55, -0.02, dt) * (1 - sm(-0.02, 0.04, dt)), snap = sm(-0.03, 0.05, dt) * (1 - sm(0.12, 0.75, dt));
    rotJ(ch, 'Head', 0.32 * wind - 0.38 * snap); rotJ(ch, 'Torso', 0.08 * wind - 0.16 * snap);
    if (dt > -0.32 && dt < 0.4) ch.setFace('sneeze'); return SET.nose(id); };

  // ---------------------------------------------------------------------------------------------- reset
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0;
      for (let k = 0; k < n; k++) { const o = list[k]; o.position.copy(OFF);
        if (name === 'flash') { o.userData.sp.intensity = 0; o.userData.cone.visible = false; continue; }
        if (name === 'glow') { o.userData.l.intensity = 0; o.userData.c.visible = o.userData.h.visible = false; continue; }
        o.visible = false; } K.used[name] = 0; }
    for (const id of Object.keys(K.brow)) if (K.brow[id] !== (BROW_DEF[id] || 'keep')) { K.brow[id] = BROW_DEF[id] || 'keep'; if (CH[id]) browTex(CH[id]); }
    for (const o of K.apron) o.visible = true; if (K.skirt) K.skirt.rotation.set(0, 0, 0); };
  for (const g of K.pools.flash) g.userData.cone.visible = false;
  // the townspeople's heights: grown-ups 1.15-1.22 x Daniel, the kids 0.93-1.0 x Daniel (the kid of fifty years ago is Daniel's size)
  const DH = SET.bodyH('dan'), setH = (id, h) => { const ch = CH[id]; if (!ch) return; const inner = ch.g.children[0]; inner.scale.multiplyScalar(h / bodyH(id)); ch.sc = inner.scale.x; K.H[id] = bodyH(id); };
  for (const [id] of TOWN) { const k = +id.slice(1), kid = k >= 4; setH(id, DH * (kid ? 0.93 + 0.07 * H(k, 941) : 1.15 + 0.07 * H(k, 942))); }
  for (const ch of E.allChars) SET.bodyH(ch.id);
  console.warn('cast14 body heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'mom', 'dad', ...TOWN.map(r => r[0])].filter(i => CH[i]).map(i => [i, +K.H[i].toFixed(2)]))));
  return K;
}

// sets.js reset(E, t, i) calls this FIRST every frame: props back in their pools, the pool lights off, brows / apron default
export function castReset14(E) { if (K && K.reset) K.reset(); }
// sets.js after(E, t, i): Dad's apron skirt swings out with his legs (never through them)
export function castAfter14(E) { if (K && K.skirtSolve) K.skirtSolve(); }
