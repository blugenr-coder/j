// s15 "Every Raindrop = 1 Year": THE CAST - who is who, THE AGE STAGES (proportions + looks on top of m15/age15.js's height
// curve), the face system (#15 faces + texture mods: mustache / beard / lashes), the props (umbrellas, Mom's raincoat, Mia's
// coat + THE COAT TENT, the radio, Mr. Hobbs' top hat), the baked baby photos and the pose helpers docs/STAGING.md needs.
// sets.js: RBX_ASSETS includes CAST15_RBX, ASSETS includes CAST15_ASSETS; cast() calls castMake15(E) right after the main three
// makeChar calls (so castSetup / the face resolvers wrap them too); boot() calls cast15(E, ST) AFTER age15(E, ST) (it wraps
// SET.age15). Every per-frame thing is a pure function of its arguments: the prop pools are handed out in call order inside one
// frame and taken back by the ST.reset13 hook this module adds (props hidden, joint scales / hair / coats / face mods default).
//
// WHO (ids)   avatar                                   notes
//   dan       av2_daniel, GLASSES ON EVERY FACE         Daniel 12 (the narrator), blue hoodie. Stages 12 -> 22 (SET.age15).
//   mia       av_crowd_22 + Daniel's skin               #13's big sister look (teal cable sweater, blonde hair). 17 / 18 / 22.
//   mom       av2_mom                                   2.33. SET.raincoat('mom') = her yellow raincoat (line 27 ->).
//   bd        av2_daniel, glasses                       BABY Daniel (age 1: SET.age15('bd', 1)): big head, short limbs.
//   bm        av_crowd_22 + Daniel's skin               BABY Mia (1) -> the LITTLE GIRL (6): SET.age15('bm', 1 .. 6).
//   hobbs     av_crowd_15 (white beard, grey hair)      Mr. Hobbs with his TOP HAT (SET.hobbsHat('hobbs') on his head).
//   u1..u6    townspeople (UMBRELLA_FOLK)               SET.umbWalk / SET.umbStand: open umbrellas, or closed ones in the hand.
//   x0        av_crowd_23 (young man)                   THE AGING EXTRA of the hook (SET.oldify('x0', k): grey hair + beard).
//   x1        av_crowd_05                               the far figure in the storm ("and you're gone").
//
// AGE STAGES (SET.age15(id, age, { hit }) after S(); age15's height curve: 1 0.95, 6 1.55, 12 1.95, 17 2.22, 18 2.28, 22 2.46):
//   on top of the height, the PROPORTIONS follow the age (head / leg / arm length scales, re-solved so the body height is EXACTLY
//   the curve's): baby 1: head 1.5, legs 0.55, arms 0.72 | 6: 1.18 / 0.85 / 0.9 | 12-17: 1 / 1 / 1 | 22: head 0.93, legs 1.08,
//   arms 1.04 (an adult's long legs, a smaller head). Daniel 12 -> 22 grows SMOOTHLY (fractional ages: the count 12 + n): age15's
//   sleeves ride up / the hem shows a strip of belly / the ripped sneakers, plus (here) the MUSTACHE drawn on every face he
//   makes (texture, k > 0.78 grows in) and a light stubble from 19. Mia: 17 the #13 look; 18 a touch taller; >= 20 the ADULT
//   HAIR (a tied-up bun, av_crowd_02's floral bun re-tinted to her own blonde) and lashes on her faces.
//   SET.PROP15(age) -> { head, leg, arm }.
//
// FACES (short names; Daniel gets the glasses version automatically): afraid (r_scared), laugh, laugh_tear (cried, then laughed),
//   soft_cry, crack (THE VOICE CRACK), determined ("My turn."), countup (counting with his face up in the rain), proud + every
//   r13 / r12 / engine face (cry_closed, tears, cry_smile, gasp, worried_open, brave, wide, yell, happy, worried, shock, sad ...).
//   SET.faceMod(id, { must, beard, stub, lash }) for THIS frame (texture post-process of whatever face is on): must 0..1
//   (Daniel's mustache), beard 0..1 + beardC (an extra's beard), stub 0..1, lash true. SET.age15 sets Daniel's / Mia's.
//
// PROPS (pools; each call places one for THIS frame):
//   SET.umbrella(o)           an umbrella in the world: o.p (the grip point), o.dir (shaft direction, default up) or o.q, o.k
//                             (open 0..1), o.inv (inside out 0..1), o.r (canopy radius: 0.62 adult, 1.12 BIG = Mom's black one),
//                             o.ls (grip -> hub), o.col ([c1, c2] panel colours), o.spin (rad about the shaft). Returns
//                             { g, hub, rim (lowest rim y), r }.
//   SET.umbHold(id, o)        the umbrella IN THE HAND: the shaft through the fist of o.arm (default 'ArmR'), the canopy centred
//                             over o.over (world point(s): default the holder's head) + o.clear (0.18) above the highest head;
//                             returns the umbrella (+ .gap: the lowest rim-to-head-top clearance, >= 0.15 means clear).
//   SET.umbFly(p0, wind, dt, o)  the umbrella FLYING AWAY (line 28): dt s after the gust (< 0: nothing). 0..0.25 s it turns inside
//                             out, then tumbles up and away along wind (a pure function of dt). o: r, col, dir0 (its shaft at
//                             release).
//   SET.raincoat(id, on)      Mom's yellow raincoat (shell, sleeves to the wrists, coat tails on the thighs, a hood down at the
//                             back, toggles): parented to her parts, it follows every pose, never through a limb.
//   SET.coat(id, on)          Mia's long coat (dark red wool, the same build): worn from line 26 until she throws it (29).
//   SET.coatTent(o)           THE COAT OVER BOTH HEADS (29-35): a cloth sheet held by o.hands [L, R] (world), its roof over the
//                             heads in o.heads (ids: each head + hair cleared by >= 0.08), the back draped down behind o.back
//                             (id: the holder), the front flap hanging from the hands (o.flap, length). o.u (0..1) unfurls it
//                             (0 = bunched in her hands, the throw). o.out (id): that head is OUT in front of the flap (the flap
//                             parts round it). Returns { mesh, minGap (the smallest head clearance) }.
//   SET.radio(p, ry, o)       the 50s kitchen radio (cream + red, speaker grille, a glowing dial + needle, two knobs); o.on (dial
//                             light 0..1), o.talk (0..1: the dial light pulses with the voice, deterministic in o.t).
//   SET.hobbsHat(id)          Mr. Hobbs' top hat (assets ho_tophat) on his head, his hair tucked under it.
//   SET.oldify(id, k)         an extra ages: hair to grey (k 0..1) and a grey beard grows in (k > 0.35).
//   SET.babyPhotos            three baked warm colour prints (CanvasTextures, made at boot from the 3D babies in the front garden
//                             by day): [0] baby Daniel crawling, the little girl (6) holding his hand; [1] both sitting, she holds
//                             his hand, a birthday cake; [2] the two side by side on the garden bench, her hand in his.
//                             SET.photoStage15[n]() re-stages one (for a lens on the scene itself).
//
// POSE HELPERS (call every frame from a shot; pure in t; each returns { ...placements, clash: [] when o.check }):
//   SET.dragHood(mia, dan, A, B, k, t, o)     Mia walks A -> B (k 0..1) pulling Daniel BY HIS HOOD: her hand on the hood at the
//                                             back of his neck, he stumbles backwards after her (line 5)
//   SET.standFront(mia, dan, p, out, t, o)    Mia in front of Daniel toward `out` (the rain side), arms a little out shielding
//                                             him; Daniel behind her shoulder, peeking (6, 25)
//   SET.countWindow(dan, pane, t, o)          Daniel at the window (pane { c, n (into the room), w, h }): standing 0.42 from
//                                             the glass, face lit, a finger moving drop to drop (the hand stops 0.05 short of
//                                             the glass), head following it (7, 14)
//   SET.coverBody(mia, dan, bed, k, t, o)     Daniel lies face up in bed; Mia (k 0 standing at the bedside .. 0.55 in the air ..
//                                             1 lying over him) covers him with her body, her near arm (o.arm) over his face (the
//                                             drop hits it). bed { p (mattress top centre), dir (toward the pillow) } (17-18)
//   SET.crawl(id, p, dir, t, o)               a baby crawling on hands and knees (a pure crawl cycle; o.speed; o.stop 0..1)
//   SET.babyCover(bm, bd, p, dir, k, t, o)    baby Mia crawls on top of baby Daniel (k 0..1) and lies on him; o.sit (0..1) she
//                                             sits up beside him (a 6-year-old at the end of 21)
//   SET.throwCoat(mia, dan, p, fwd, k, t, o)  THE COAT: Mia (facing fwd) and Daniel face to face under it; k 0..0.35 she pulls
//                                             the coat off her shoulders, 0.35..1 throws it up over both heads (the tent unfurls);
//                                             o.headOut (0..1): Daniel steps out from under the front flap, his head in the rain,
//                                             face up (31-35); o.duck (0..1) ducks back in. Returns { tent, ... }
//   SET.runHands(a, b, A, B, k, t, o)         a and b run A -> B side by side holding hands (a's left in b's right) (27-28)
//   SET.hug3(mom, a, b, p, ry, t, o)          Mom hugs both twins at once (they stand side by side facing her) (39)
//   SET.sideBySide(a, b, p, ry, t, o)         shoulder to shoulder facing ry (the gap solved from both widths: never through each
//                                             other); o.hands (the inner hands meet), o.walk { A, B, k } (40-41)
//   SET.faceToFace(a, b, p, dir, t, o)        standing face to face along dir, the toes 0.06 apart (30, 36-37)
//   SET.umbWalk(id, A, B, k, t, o)            a townsperson walking under an open umbrella (o.closed: carrying it closed, tip
//                                             down, from the hand)
//   SET.umbStand(id, p, ry, t, o)             standing under an open umbrella (o.over: other heads under it too)
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const UMBRELLA_FOLK = [['u1', 'av_crowd_02'], ['u2', 'av_crowd_28'], ['u3', 'av_crowd_13'], ['u4', 'av_crowd_44'], ['u5', 'av_crowd_27'], ['u6', 'av_crowd_11']];
const HAIR22 = 'av_crowd_02';                                    // Mia 22's tied-up bun (re-tinted to her blonde)
export const CAST15_RBX = [...new Set(['av_crowd_15', 'av_crowd_23', 'av_crowd_05', HAIR22, ...UMBRELLA_FOLK.map(x => x[1])])];
export const CAST15_ASSETS = ['ho_tophat'];

// ------------------------------------------------------------------------------------------------------------------ faces
const FACE_FILES = ['r_scared', 'r_laugh', 'r_proud', 'r_crack', 'r_determined', 'r_countup', 'r_laugh_tear', 'r_soft_cry'];
const SHORT15 = { afraid: 'r_scared', laugh: 'r_laugh', proud: 'r_proud', crack: 'r_crack', determined: 'r_determined', countup: 'r_countup',
  laugh_tear: 'r_laugh_tear', soft_cry: 'r_soft_cry' };
const IMGS = {};
await Promise.all([...FACE_FILES, ...FACE_FILES.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; }
  catch (e) { console.warn('cast15: face not loaded', n); } }));

// the characters (sets.js cast() calls this right after dan / mia / mom: castSetup then wraps them all)
export function castMake15(E) {
  const { makeChar } = E;
  makeChar('bd', { av: 'av2_daniel', glasses: true });     // baby Daniel
  makeChar('bm', { av: 'av_crowd_22' });                   // baby Mia -> the little girl (Daniel's skin: sets.js patched the meta)
  makeChar('hobbs', { av: 'av_crowd_15' });                // Mr. Hobbs
  makeChar('x0', { av: 'av_crowd_23' });                   // the aging extra (hook)
  makeChar('x1', { av: 'av_crowd_05' });                   // the far figure in the storm
  for (const [id, av] of UMBRELLA_FOLK) makeChar(id, { av });
}

let K = null;
export function cast15(E, ST) {
  const { THREE, PI, v3, CH, SET } = E;
  K = { used: {}, pools: {}, mods: {}, props: new Set() };
  const H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));             // a character's facing (rotY 0 faces -Z)
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));            // its +X (ArmR) side
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const sgn = arm => arm === 'ArmR' ? 1 : -1;
  const UP = v3(0, 1, 0);
  const OFF = v3(0, -500, 0);

  // ============================================================================================= FACES
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  const ORIG = new WeakMap(), MT = new Map();
  const modKey = m => m ? [m.must ? (Math.round(m.must * 8) / 8) : 0, m.beard ? Math.round(m.beard * 8) / 8 : 0, m.beardC || '', m.stub ? Math.round(m.stub * 4) / 4 : 0, m.lash ? 1 : 0].join(',') : '';
  const applyMod = ch => { const mat = ch.P.HeadMesh.material, cur = mat.map; if (!cur || !cur.image) return; const orig = ORIG.get(cur) || cur, m = K.mods[ch.id], key = modKey(m);
    if (!key || key === '0,0,,0,0') { if (cur !== orig) { mat.map = orig; mat.needsUpdate = true; } return; }
    const k = orig.uuid + '|' + key; let tx = MT.get(k);
    if (!tx) { tx = drawMod(orig.image, m, ch.id); ORIG.set(tx, orig); MT.set(k, tx); }
    if (cur !== tx) { mat.map = tx; mat.needsUpdate = true; } };
  // face texture layout (256 x 256): eyes centred y 120 (x 85 / 170, r ~38), the mouth y ~180-226: the mustache sits on the
  // upper lip just above the mouth's top ink (found per face), never over the eyes
  const drawMod = (src, m, id) => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.drawImage(src, 0, 0, 256, 256);
    const D = g.getImageData(0, 0, 256, 256), px = D.data, sk = [px[(8 * 256 + 128) * 4], px[(8 * 256 + 128) * 4 + 1], px[(8 * 256 + 128) * 4 + 2]];
    const skL = 0.2126 * sk[0] + 0.7152 * sk[1] + 0.0722 * sk[2];
    const ink = i => { const r = px[i], gg = px[i + 1], b = px[i + 2]; return 0.2126 * r + 0.7152 * gg + 0.0722 * b < skL - 40 && !(b > r + 25); };
    let mouthTop = 200; outer: for (let y = 160; y < 236; y++) for (let x = 96; x < 160; x++) if (ink((y * 256 + x) * 4)) { mouthTop = y; break outer; }
    const my = Math.max(166, Math.min(196, mouthTop - 9));
    if (m.stub) { g.fillStyle = `rgba(70,50,38,${0.05 + 0.2 * m.stub})`; for (let k = 0; k < 150; k++) { const x = 70 + H(k, 3) * 116, y = my - 2 + H(k, 4) * (240 - my); if (Math.hypot((x - 128) / 64, (y - 214) / 46) > 1.05) continue; g.beginPath(); g.arc(x, y, 1.1, 0, 2 * PI); g.fill(); } }
    if (m.beard) { const b = m.beard, col = m.beardC || '#c8c8cc';
      g.fillStyle = col; g.beginPath();   // round chin beard under the mouth + the sideburns up the cheeks (size b)
      const w = 50 + 26 * b, top = my + 4, bot = 214 + 40 * b;
      g.moveTo(128 - w - 8, 150 - 30 * b); g.quadraticCurveTo(128 - w - 14, bot - 10, 128, bot); g.quadraticCurveTo(128 + w + 14, bot - 10, 128 + w + 8, 150 - 30 * b);
      g.lineTo(128 + w - 6, 150 - 30 * b); g.quadraticCurveTo(128 + w - 8, top + 30, 128, top + 34); g.quadraticCurveTo(128 - w + 8, top + 30, 128 - w + 6, 150 - 30 * b); g.closePath();
      g.globalAlpha = sm(0, 0.35, b); g.fill(); g.globalAlpha = 1;
      g.strokeStyle = 'rgba(60,60,64,0.35)'; g.lineWidth = 2; for (let k = 0; k < 14; k++) { const x = 128 + (H(k, 9) - 0.5) * 2 * w, y = top + 36 + H(k, 8) * (bot - top - 40); g.beginPath(); g.moveTo(x, y); g.lineTo(x + 2, y + 9); g.stroke(); } }
    if (m.must || m.beard) { const k = Math.max(m.must || 0, m.beard ? sm(0.2, 0.6, m.beard) : 0), col = m.beard ? (m.beardC || '#c8c8cc') : '#3a2416';
      const w = 22 + 16 * k, h = 6 + 6 * k;
      g.fillStyle = col; g.beginPath();   // the handlebar-free classic: two lobes from the middle of the upper lip, ends drooping
      g.moveTo(128, my - h * 0.55);
      g.bezierCurveTo(128 - w * 0.45, my - h * 1.25, 128 - w * 0.95, my - h * 0.7, 128 - w, my + h * 0.55);
      g.bezierCurveTo(128 - w * 0.7, my + h * 0.15, 128 - w * 0.35, my + h * 0.55, 128, my + h * 0.25);
      g.bezierCurveTo(128 + w * 0.35, my + h * 0.55, 128 + w * 0.7, my + h * 0.15, 128 + w, my + h * 0.55);
      g.bezierCurveTo(128 + w * 0.95, my - h * 0.7, 128 + w * 0.45, my - h * 1.25, 128, my - h * 0.55);
      g.closePath(); g.fill();
      g.strokeStyle = 'rgba(0,0,0,0.25)'; g.lineWidth = 1.6; for (let j = -3; j <= 3; j++) { if (!j) continue; const x = 128 + j * w * 0.26; g.beginPath(); g.moveTo(x, my - h * 0.4); g.lineTo(x + j * 1.2, my + h * 0.35); g.stroke(); } }
    if (m.lash) {   // two short lashes at the outer top of each eye (a grown-up's face; Mia 22)
      g.strokeStyle = '#141414'; g.lineCap = 'round'; g.lineWidth = 4.5;
      for (const [cx, s] of [[85.5, -1], [169.5, 1]]) for (let j = 0; j < 2; j++) { const a = (-PI / 2) + s * (0.95 + j * 0.3), x0 = cx + Math.cos(a) * 37, y0 = 120 + Math.sin(a) * 33;
        g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + Math.cos(a) * 9, y0 + Math.sin(a) * 8); g.stroke(); } }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t; };
  for (const ch of E.allChars) { const inner = ch.setFace;
    ch.setFace = k => { inner(SHORT15[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT15[k] : k); if (K.mods[ch.id]) applyMod(ch); }; }
  // a character made later (a test clone): the same short names (#15 + any r_<name> face)
  SET.wrapFace15 = id => { const ch = CH[id]; if (!ch || ch._w15) return; ch._w15 = true; const inner = ch.setFace;
    ch.setFace = k => { const f = SHORT15[k] || (E.FACES['f_r_' + k] ? 'r_' + k : null); inner(f ? 'f_' + (ch.o.glasses ? 'dg_' : '') + f : k); if (K.mods[ch.id]) applyMod(ch); }; };
  SET.faceMod = (id, m) => { const ch = CH[id]; if (!ch) return; K.mods[id] = m ? { ...(K.mods[id] || {}), ...m } : null; applyMod(ch); };

  // ============================================================================================= THE AGE STAGES (proportions)
  // R6 (studs): legs 2 (hip pivot -> sole), torso 2, head top 1.1 above the neck: body 5.1. Scaling the head about the neck, the
  // legs / arms about their joints, then re-solving the whole scale keeps the body height EXACTLY age15's curve.
  const PK = [[1, 1.5, 0.55, 0.72], [3, 1.34, 0.7, 0.8], [6, 1.18, 0.85, 0.9], [12, 1, 1, 1], [17, 1, 1, 1], [18, 0.99, 1.01, 1.0], [22, 0.93, 1.08, 1.04], [40, 0.93, 1.08, 1.04]];
  const PROP = SET.PROP15 = a => { for (let i = 1; i < PK.length; i++) if (a <= PK[i][0]) { const p = PK[i - 1], q = PK[i], u = clamp01((a - p[0]) / (q[0] - p[0])); return { head: lerp(p[1], q[1], u), leg: lerp(p[2], q[2], u), arm: lerp(p[3], q[3], u) }; } const q = PK[PK.length - 1]; return { head: q[1], leg: q[2], arm: q[3] }; };
  const pbase = {};
  const pinit = id => { if (pbase[id]) return pbase[id]; const ch = CH[id]; const root = ch.P.Torso.parent; return (pbase[id] = { ch, root, ry: root.position.y }); };
  const touched = new Set();
  const age15 = SET.age15;
  // Mia 22's hair: the donor's bun mesh re-tinted (its texture as grey value x Mia's own hair colour), hidden until >= 20
  const hairOf = ch => ch.P.HeadMesh.children.filter(n => n.isMesh && !/^age15_/.test(n.name));   // the avatar's own head accessories (hair, glasses)
  const avgCol = tex => { try { const im = tex.image, c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 16);
    const d = g.getImageData(0, 0, 16, 16).data; let r = 0, gg = 0, b = 0, n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; n++; }
    return new THREE.Color().setRGB(r / n / 255, gg / n / 255, b / n / 255, THREE.SRGBColorSpace); } catch (e) { return new THREE.Color(0xd8b878); } };
  const tintMat = (src, col, k = 1.25) => { const m = src.clone(); m.color = col.clone().multiplyScalar(k);
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
      { float lw = dot(diffuseColor.rgb / max(diffuse, vec3(1e-3)), vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = diffuse * (0.35 + 0.9 * lw); }`); };
    m.customProgramCacheKey = () => 'tint15'; return m; };
  const HAIRX = {};
  const buildHair22 = id => { if (HAIRX[id] !== undefined) return HAIRX[id]; const ch = CH[id], own = hairOf(ch);
    let donor = null; E.RBX[HAIR22].scene.traverse(n => { if (!donor && n.isMesh && /Accessory/i.test(n.name) && /Head$/.test(n.parent.name)) donor = n; });
    if (!donor || !own.length) return (HAIRX[id] = null);
    const col = own[0].material.map ? avgCol(own[0].material.map) : own[0].material.color.clone();
    const m = new THREE.Mesh(donor.geometry, tintMat(donor.material, col)); m.position.copy(donor.position); m.quaternion.copy(donor.quaternion); m.scale.copy(donor.scale);
    m.name = 'hair22_Accessory'; m.castShadow = m.receiveShadow = true; m.visible = false; ch.P.HeadMesh.add(m);
    return (HAIRX[id] = { m, own }); };
  SET.age15 = (id, age, o = {}) => { const f = age15(id, age, o), b = pinit(id), ch = b.ch, P = PROP(age); touched.add(id);
    ch.P.Head.scale.setScalar(P.head); for (const k of ['LegL', 'LegR']) ch.P[k].scale.set(1, P.leg, 1); for (const k of ['ArmL', 'ArmR']) ch.P[k].scale.set(1, P.arm, 1);
    b.root.position.y = b.ry - 2 * (1 - P.leg);
    const g = 5.1 / (2 * P.leg + 2 + 1.1 * P.head), inner = ch.g.children[0]; inner.scale.multiplyScalar(g); ch.sc *= g;
    if (ch.o.av === 'av2_daniel') { const k = clamp01((age - 12) / 10);
      ch.g.traverse(n => { if (n.name === 'age15_must') n.visible = false; });       // the mustache is drawn on the face (below)
      if (k > 0.62) SET.faceMod(id, { must: sm(0.78, 0.96, k), stub: sm(0.62, 0.9, k) }); }
    if (ch.o.av === 'av_crowd_22' && age >= 6) { const X = buildHair22(id), adult = age >= 20;
      if (X) { X.m.visible = adult; for (const h of X.own) h.visible = !adult; }
      if (adult) SET.faceMod(id, { lash: true }); }
    return f * g; };
  SET.hairNow15 = id => { const X = HAIRX[id]; return X && X.m.visible ? X.m : hairOf(CH[id]).find(h => h.visible); };
  // the TOP of a character's head INCLUDING the hair (world y) and its horizontal centre + radius: for clearances (umbrella, tent)
  const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
  SET.headTop = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const hb = wb(ch.P.HeadMesh);
    for (const h of hairOf(ch)) if (h.visible) hb.union(wb(h));
    { const X = HAIRX[id]; if (X && X.m.visible) hb.union(new THREE.Box3().setFromObject(X.m)); }
    const hat = K.hats && K.hats[id]; if (hat && hat.visible) hb.union(new THREE.Box3().setFromObject(hat));
    const c = hb.getCenter(v3()); return { top: hb.max.y, c, r: Math.max(hb.max.x - hb.min.x, hb.max.z - hb.min.z) / 2, box: hb }; };

  // ============================================================================================= POOLS
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.visible = false; o.position.copy(OFF); E.world.add(o); list.push(o); } K.pools[name] = list; K.used[name] = 0; return list; };
  const take = name => { const L = K.pools[name]; if (!L || K.used[name] >= L.length) return null; const o = L[K.used[name]++]; o.visible = true; return o; };

  // ============================================================================================= THE UMBRELLA
  // local frame: origin = the grip (inside the fist), +Y = up the shaft; the hub at y = ls; 8 ribs; the canopy a grid of 32 x 6
  // (4 columns per panel), its rib angle alpha from the -Y axis (closed 0.13, open 1.3, inside out up to 2.45); panels in two
  // alternating colours (vertex colours); a hook handle below the grip; a finial over the hub.
  const NR = 8, NA = 32, NS = 6;
  const rodM = M(0x2a2a2e, { roughness: 0.5, metalness: 0.4 }), woodM = M(0x6a3e22, { roughness: 0.55 }), canM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, side: THREE.DoubleSide });
  const mkUmb = () => { const g = new THREE.Group(); g.name = 'umbrella15';
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 1, 8), rodM); shaft.castShadow = true; g.add(shaft);
    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.022, 0.15, 10), woodM); grip.position.y = -0.03; g.add(grip);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.016, 8, 16, PI), woodM); hook.rotation.z = PI; hook.position.set(0.042, -0.105, 0); g.add(hook);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.012, 0.07, 8), rodM); g.add(fin);
    const geo = new THREE.BufferGeometry(), np = (NA + 1) * (NS + 1);
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(np * 3), 3)); geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(np * 3), 3));
    const idx = []; for (let j = 0; j < NA; j++) for (let s = 0; s < NS; s++) { const a = j * (NS + 1) + s, b = (j + 1) * (NS + 1) + s; idx.push(a, b, a + 1, b, b + 1, a + 1); } geo.setIndex(idx);
    const can = new THREE.Mesh(geo, canM); can.castShadow = true; can.frustumCulled = false; g.add(can);
    g.userData = { shaft, fin, can, key: '' }; return g; };
  pool('umb', 14, mkUmb);
  const _c1 = new THREE.Color(), _c2 = new THREE.Color();
  const shapeUmb = (g, o) => { const U = g.userData, r = o.r ?? 0.62, ls = o.ls ?? (0.42 + 0.62 * r), k = clamp01(o.k ?? 1), inv = clamp01(o.inv ?? 0);
    const alpha = inv > 0 ? lerp(1.3, 2.45, inv) : lerp(0.13, 1.3, k), droop = 0.32 * k * (1 - inv) - 0.25 * inv, col = o.col || [0x2b5fa8, 0xe8e4da];
    const key = [r, ls, alpha.toFixed(3), droop.toFixed(3), col.join()].join('|'); U.r = r; U.ls = ls; U.alpha = alpha;
    U.shaft.scale.y = ls + 0.03; U.shaft.position.y = (ls + 0.03) / 2 - 0.02; U.fin.position.y = ls + 0.035;
    if (U.key === key) return; U.key = key;
    const P = U.can.geometry.attributes.position, C = U.can.geometry.attributes.color; _c1.set(col[0]); _c2.set(col[1] ?? col[0]);
    const closedR = 0.035 + 0.02 * (1 - k);
    for (let j = 0; j <= NA; j++) { const th = j / NA * 2 * PI, f = (j % (NA / NR)) / (NA / NR), w = Math.sin(PI * f), panel = Math.floor(j / (NA / NR)) % NR;
      for (let s = 0; s <= NS; s++) { const u = s / NS, a = alpha + droop * u * u, R = r * u * (1 - 0.09 * w * u * k);
        let x = Math.sin(a) * Math.cos(th) * R, y = -Math.cos(a) * R + 0.035 * w * u * k * (1 - inv), z = Math.sin(a) * Math.sin(th) * R;
        if (k < 0.5 && inv === 0) { const fold = 1 - k * 2, rr = Math.hypot(x, z), lim = closedR * (0.4 + 0.6 * Math.sin(PI * Math.min(1, u * 1.15))) + 0.01 * w;   // closed: the fabric folds round the shaft
          if (rr > lim) { const q = lerp(1, lim / rr, fold); x *= q; z *= q; } }
        const i = j * (NS + 1) + s; P.setXYZ(i, x, ls + y, z); const c = (panel % 2 ? _c2 : _c1); C.setXYZ(i, c.r * (0.82 + 0.18 * u), c.g * (0.82 + 0.18 * u), c.b * (0.82 + 0.18 * u)); } }
    P.needsUpdate = true; C.needsUpdate = true; U.can.geometry.computeVertexNormals(); U.can.geometry.computeBoundingSphere(); };
  const _qa = new THREE.Quaternion();
  SET.umbrella = (o = {}) => { const g = take('umb'); if (!g) return null; shapeUmb(g, o);
    g.position.copy(o.p); if (o.q) g.quaternion.copy(o.q); else g.quaternion.setFromUnitVectors(UP, (o.dir || UP).clone().normalize());
    if (o.spin) g.quaternion.multiply(_qa.setFromAxisAngle(UP, o.spin));
    g.updateMatrixWorld(true); const U = g.userData;
    const hub = g.localToWorld(v3(0, U.ls, 0)); let rim = Infinity; const P = U.can.geometry.attributes.position, wv = v3();
    for (let j = 0; j < NA; j += 2) { wv.fromBufferAttribute(P, j * (NS + 1) + NS); g.localToWorld(wv); rim = Math.min(rim, wv.y); }
    // the rain stops under an open canopy (rain15.js's dynamic covers of this frame, when that layer is loaded)
    if (SET.fx15 && SET.fx15.coverDyn && (o.k ?? 1) > 0.5 && !(o.inv > 0.3)) SET.fx15.coverDyn(hub.x, hub.z, U.r * Math.sin(Math.min(U.alpha, PI / 2)) * 0.95, rim);
    return { g, hub, rim, r: U.r, grip: o.p.clone() }; };
  // the grip point inside the fist (0.25 stud up the arm block from its end) and the arm's long axis (world, toward the hand)
  SET.grip15 = (id, arm = 'ArmR', up = 0.25) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return ch.P[arm].localToWorld(v3(0.5 * sgn(arm), -1.5 + up, 0)); };
  // the umbrella in a hand: the canopy centred over the head(s) `over`
  SET.umbHold = (id, o = {}) => { let arm = o.arm || 'ArmR'; const r = o.r ?? 0.62;
    const heads = (o.over || [id]).map(h => SET.headTop(h)), cx = heads.reduce((s, h) => s.add(h.c), v3()).multiplyScalar(1 / heads.length);
    const top = Math.max(...heads.map(h => h.top)), clear = o.clear ?? 0.18;
    // the hub sits so the RIM (r * cos(alpha) + droop below the hub) clears the highest head by `clear`
    const drop = o._drop ?? (r * 0.42 + 0.05), hubT = v3(cx.x, top + clear + drop, cx.z);
    if (o.wind) hubT.add(o.wind.clone().setY(0).multiplyScalar(0.25));
    // the fist goes under the hub (o.solve, default on): the arm swings toward a grip point a shaft-length below it, pulled in
    // toward the holder's own shoulder side so the shaft stays clear of every head (>= the head radius + 0.08 sideways)
    // over more than one head: the arm on the hub's side holds it (never an arm across her own head)
    if (!o.arm && (o.over || []).length > 1) { const dl = CH[id].P.ArmL.getWorldPosition(v3()).setY(0).distanceTo(hubT.clone().setY(0)), dr = CH[id].P.ArmR.getWorldPosition(v3()).setY(0).distanceTo(hubT.clone().setY(0)); arm = dl < dr ? 'ArmL' : 'ArmR'; }
    if (o.solve !== false) { const ch = CH[id], sh = ch.P[arm].getWorldPosition(v3()), my = SET.headTop(id);
      const g0 = hubT.clone(); g0.y = Math.min(sh.y + 0.25 * ch.sc / 0.383, top - 0.05);
      const away = g0.clone().sub(my.c).setY(0); if (away.length() < my.r + 0.14) { const d = sh.clone().sub(my.c).setY(0).normalize(); g0.x = my.c.x + d.x * (my.r + 0.16); g0.z = my.c.z + d.z * (my.r + 0.16); }
      SET.reach2(id, arm, g0); }
    const gp = SET.grip15(id, arm);
    // the shaft leans at most 0.3 rad off vertical (the canopy over the hand's side, still over both heads when it is wide)
    { const off = hubT.clone().sub(gp).setY(0), up = hubT.y - gp.y, mx = Math.tan(o.lean ?? 0.3) * up; if (off.length() > mx) { off.setLength(mx); hubT.set(gp.x + off.x, hubT.y, gp.z + off.z); } }
    const dir = hubT.clone().sub(gp), ls = o.ls ?? dir.length(); dir.normalize();
    const U = SET.umbrella({ ...o, p: gp, dir, r, ls });
    if (U) { U.gap = U.rim - top;
      // (review 2) the drop guess is far off for the big canopy (Mom's r 1.08 sat 0.70 over the heads: it read as floating and
      // could not keep the rain off): one re-solve with the measured rim drop, re-using the same pooled umbrella
      if (o._drop === undefined && U.gap > clear + 0.04) { K.used.umb--; return SET.umbHold(id, { ...o, arm, _drop: drop - (U.gap - clear) }); } }
    return U; };
  // flying away: dt seconds after the gust; p0 = the grip at release, wind = the push (world, m/s-ish)
  SET.umbFly = (p0, wind, dt, o = {}) => { if (dt < 0) return null; const w = wind.clone(), ax = v3().crossVectors(UP, w).normalize();
    const inv = sm(0, 0.25, dt), p = p0.clone().addScaledVector(w, 0.6 * dt + 0.9 * dt * dt).addScaledVector(UP, 1.8 * dt + 0.7 * dt * dt);
    const q = new THREE.Quaternion().setFromUnitVectors(UP, (o.dir0 || UP).clone().normalize());
    q.premultiply(_qa.setFromAxisAngle(ax.lengthSq() > 0 ? ax : v3(1, 0, 0), 1.1 * dt + 1.6 * dt * dt));
    return SET.umbrella({ ...o, p, q, k: 1, inv, spin: 3.2 * dt }); };

  // ============================================================================================= COATS (raincoat, Mia's coat)
  // boxes a little bigger than the R6 part blocks, parented to the part meshes: they follow every pose and can never cross a
  // limb (a sleeve is its own arm, a coat tail its own thigh). Built lazily per id, shown per frame (reset hides them).
  const COATS = {};
  const lbox = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone(); };
  const buildCoat = (id, kind) => { const key = id + kind; if (COATS[key]) return COATS[key]; const parts = [];
    const yel = kind === 'rain', mat = yel ? M(0xf2c230, { roughness: 0.32, metalness: 0.0 }) : M(0x7c2a26, { roughness: 0.92 });
    const trim = yel ? M(0xd9a420, { roughness: 0.35 }) : M(0x5a1c1a, { roughness: 0.9 }), btn = M(yel ? 0x30302c : 0xd8c8a0, { roughness: 0.5 });
    const add = (k, geo, m, x, y, z) => { const pm = SET.partMesh(id, k), o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; o.visible = false; o.name = 'coat15_' + kind; pm.add(o); parts.push(o); return o; };
    // the shell round the torso (the head joint sits on top: the collar stays below the neck)
    const tb = lbox(SET.partMesh(id, 'Torso')), tw = tb.max.x - tb.min.x, th = tb.max.y - tb.min.y, td = tb.max.z - tb.min.z;
    add('Torso', new THREE.BoxGeometry(tw * 1.05, th * 1.0, td * 1.1), mat, 0, 0, 0);
    add('Torso', new THREE.BoxGeometry(tw * 0.62, th * 0.12, td * 1.16), trim, 0, th * 0.44, 0);                  // the collar
    for (let j = 0; j < 4; j++) add('Torso', new THREE.BoxGeometry(0.13, 0.13, 0.05), btn, 0, th * (0.3 - j * 0.24), tb.min.z * 1.1 - 0.02);   // buttons (front = -Z)
    if (yel) { const hood = add('Torso', new THREE.BoxGeometry(tw * 0.6, th * 0.34, td * 0.38), trim, 0, th * 0.38, tb.max.z * 1.1 + td * 0.17); }
    // sleeves to the wrists (the hand = the last 0.22 of the arm block stays bare)
    for (const k of ['ArmL', 'ArmR']) { const ab = lbox(SET.partMesh(id, k)), aw = ab.max.x - ab.min.x, ah = ab.max.y - ab.min.y, ad = ab.max.z - ab.min.z, cxm = (ab.min.x + ab.max.x) / 2;
      add(k, new THREE.BoxGeometry(aw * 1.08, ah * 0.78, ad * 1.08), mat, cxm, ab.max.y - ah * 0.39 + 0.01, (ab.min.z + ab.max.z) / 2);
      add(k, new THREE.BoxGeometry(aw * 1.12, ah * 0.06, ad * 1.12), trim, cxm, ab.max.y - ah * 0.78 + 0.02, (ab.min.z + ab.max.z) / 2); }
    // coat tails: the top of each thigh (raincoat 0.42 of the leg, Mia's long coat 0.62)
    const L = yel ? 0.42 : 0.62;
    for (const k of ['LegL', 'LegR']) { const bb = lbox(SET.partMesh(id, k)), lw = bb.max.x - bb.min.x, lh = bb.max.y - bb.min.y, ld = bb.max.z - bb.min.z;
      add(k, new THREE.BoxGeometry(lw * 1.08, lh * L, ld * 1.12), mat, (bb.min.x + bb.max.x) / 2, bb.max.y - lh * L / 2 + 0.01, (bb.min.z + bb.max.z) / 2); }
    return (COATS[key] = parts); };
  const coatOn = (id, kind, on) => { const P = buildCoat(id, kind); for (const o of P) o.visible = !!on; if (on) K.props.add(P); };
  SET.raincoat = (id, on = true) => coatOn(id, 'rain', on);
  SET.coat = (id, on = true) => coatOn(id, 'wool', on);

  // ============================================================================================= THE COAT TENT
  // a cloth sheet (NU x NV grid) in a frame on the holder's hands: X across (left hand -> right hand), F forward (from the holder
  // toward the front edge), the edge at the hands. The centre profile (F, Y) goes: front hem (flap) -> the hands -> over the
  // heads -> over the holder's head -> behind her back -> the back hem; across, the sides fall away past the hands. Then every
  // vertex is pushed clear of the heads listed (up on the roof, forward on the flap): nothing goes through a head.
  const NU = 22, NV = 30;
  const tentM = new THREE.MeshStandardMaterial({ color: 0x7c2a26, roughness: 0.92, side: THREE.DoubleSide });
  const mkTent = () => { const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((NU + 1) * (NV + 1) * 3), 3));
    const uv = new Float32Array((NU + 1) * (NV + 1) * 2); for (let i = 0; i <= NU; i++) for (let j = 0; j <= NV; j++) { uv[(i * (NV + 1) + j) * 2] = i / NU; uv[(i * (NV + 1) + j) * 2 + 1] = j / NV; }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    const idx = []; for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * (NV + 1) + j, b = (i + 1) * (NV + 1) + j; idx.push(a, a + 1, b, b, a + 1, b + 1); } geo.setIndex(idx);
    const m = new THREE.Mesh(geo, tentM); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.name = 'coatTent15'; return m; };
  pool('tent', 2, mkTent);
  const crSpline = (pts, s) => { const n = pts.length - 1, x = Math.max(0, Math.min(n - 1e-6, s * n)), i = Math.floor(x), u = x - i;
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n, i + 2)];
    const f = (a, b, c, d) => 0.5 * ((2 * b) + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (-a + 3 * b - 3 * c + d) * u * u * u);
    return [f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]; };
  SET.coatTent = (o) => { const m = take('tent'); if (!m) return null; m.position.set(0, 0, 0); const [HL, HR] = o.hands, u = clamp01(o.u ?? 1);
    const O = HL.clone().lerp(HR, 0.5), X = HR.clone().sub(HL).setY(0); const half = Math.max(0.12, X.length() / 2); X.normalize();
    const F = o.fwd ? o.fwd.clone().setY(0).normalize() : v3().crossVectors(X, UP).normalize();
    const loc = p => { const d = p.clone().sub(O); return [d.dot(X), d.dot(F), d.y]; };
    const heads = (o.heads || []).map(id => ({ id, ...SET.headTop(id) })).map(h => ({ ...h, l: loc(h.c) }));
    const back = o.back ? SET.headTop(o.back) : null, bl = back ? loc(back.c) : [0, -0.5, 0];
    const roofTop = Math.max(0, ...heads.filter(h => h.id !== o.out).map(h => h.top - O.y + 0.1));
    // the centre profile (F, Y) relative to O, front -> back: the flap, the hands, a ridge over the heads, behind the holder
    const flap = (o.flap ?? 0.55) * u, bF = bl[1], yR = roofTop + 0.02;
    const prof = [[0.08, -flap], [0.05, -flap * 0.45], [0, 0], [bF * 0.45, Math.max(yR, 0.04)], [bF, yR + 0.03], [bF - 0.3, yR - 0.06], [bF - 0.42, yR - 0.5 * u], [bF - 0.46, yR - (o.backLen ?? 1.0) * u]]
      .map(([f, y]) => [f * lerp(0.35, 1, u), y]);
    const W = (o.width ?? 1.55) * lerp(0.45, 1, u) / 2;
    const P = m.geometry.attributes.position, wv = v3(); let minGap = Infinity;
    for (let i = 0; i <= NU; i++) { const a = -W + 2 * W * i / NU, ex = Math.max(0, Math.abs(a) - half - (o.edge ?? 0));
      for (let j = 0; j <= NV; j++) { const s = j / NV; let [f, y] = crSpline(prof, s);
        y -= 1.4 * ex * ex + 0.35 * ex;                                                   // the sides fall away past the hands
        if (s > 0.25 && s < 0.85) y -= 0.05 * Math.sin(PI * (i / NU)) * 0;
        // clearance: on the roof push up over a head; on the flap (s < 0.14) push forward round a head that is out in front
        for (const h of heads) { const [hx, hf, hy] = h.l, r = h.r + 0.05, d = Math.hypot(a - hx, f - hf);
          if (s > 0.16 && d < r + 0.1) { const need = h.top - O.y + 0.08 + 0.06 * (1 - d / (r + 0.1)); if (y < need && h.id !== o.out) y = need; }
          if (h.id === o.out && s <= 0.2) { const yb = h.box.min.y - O.y - 0.12, inZ = y > yb && y < h.top - O.y + 0.1, da = Math.abs(a - hx);
            // (review 2) the flap parts BEHIND the head that is out (it used to be pushed in front of his face: a red brim over
            // his eyes); his face is in the rain, the cloth behind his head
            if (inZ && da < r + 0.06 && f > hf - r - 0.08 && f < hf + r + 0.06) { f = hf - Math.sqrt(Math.max(0, (r + 0.08) ** 2 - da * da)) - 0.02; } } }
        wv.copy(O).addScaledVector(X, a).addScaledVector(F, f); wv.y += y; P.setXYZ(i * (NV + 1) + j, wv.x, wv.y, wv.z);
        for (const h of heads) if (h.id !== o.out && s > 0.16) { const d = Math.hypot(wv.x - h.c.x, wv.z - h.c.z); if (d < h.r) minGap = Math.min(minGap, wv.y - h.top); } } }
    P.needsUpdate = true; m.geometry.computeVertexNormals(); m.geometry.computeBoundingSphere(); m.material.color.set(o.color ?? 0x7c2a26);
    if (SET.fx15 && SET.fx15.coverDyn && u > 0.6) { const c = O.clone().addScaledVector(F, bF * 0.5); SET.fx15.coverDyn(c.x, c.z, W * 0.85, O.y + roofTop * 0.5); }
    return { mesh: m, minGap, O, X, F }; };

  // ============================================================================================= THE RADIO
  const radioG = (() => { const g = new THREE.Group(); g.name = 'radio15';
    const cream = M(0xeadfc4, { roughness: 0.45 }), red = M(0xb8322c, { roughness: 0.4 }), dark = M(0x2a2420, { roughness: 0.7 }), chrome = M(0xd8d8dc, { roughness: 0.2, metalness: 0.9 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.34, 0.24), red); body.position.y = 0.17; body.castShadow = true; g.add(body);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.56, 18, 1, false, 0, PI), red); top.rotation.z = PI / 2; top.rotation.y = 0; top.position.y = 0.34; top.scale.set(1, 1, 1); top.rotation.set(0, 0, PI / 2); g.add(top);
    const face = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.26, 0.012), cream); face.position.set(0, 0.17, -0.125); g.add(face);
    const grilleT = E.canvasTex(128, 128, (c, w) => { c.fillStyle = '#d8ccb0'; c.fillRect(0, 0, w, w); c.fillStyle = '#5a4a3a'; for (let y = 10; y < w; y += 14) c.fillRect(8, y, w - 16, 6); });
    const grille = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.2), new THREE.MeshStandardMaterial({ map: grilleT, roughness: 0.8 })); grille.position.set(-0.11, 0.17, -0.132); grille.rotation.y = PI; g.add(grille);
    const dialT = E.canvasTex(128, 64, (c, w, h) => { c.fillStyle = '#ffe9b0'; c.fillRect(0, 0, w, h); c.fillStyle = '#6a4a20'; c.font = 'bold 13px sans-serif';
      for (let k = 0; k < 7; k++) { c.fillRect(10 + k * 17, 40, 2, 12); c.fillText(String(54 + k * 16).slice(0, 2), 4 + k * 17, 32); } });
    const dialM = new THREE.MeshStandardMaterial({ map: dialT, emissive: 0xffb050, emissiveMap: dialT, emissiveIntensity: 0.6, roughness: 0.4 });
    const dial = new THREE.Mesh(new THREE.PlaneGeometry(0.19, 0.1), dialM); dial.position.set(0.12, 0.2, -0.132); dial.rotation.y = PI; g.add(dial);
    const needle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.085, 0.004), M(0xc82020, { emissive: 0x801010 })); needle.position.set(0.1, 0.2, -0.136); g.add(needle);
    for (const x of [0.07, 0.17]) { const kb = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.03, 0.03, 16), chrome); kb.rotation.x = PI / 2; kb.position.set(x, 0.08, -0.14); g.add(kb); }
    for (const x of [-0.24, 0.24]) { const ft = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.02, 0.2), dark); ft.position.set(x, 0.01, 0); g.add(ft); }
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: E.glowTex([[0, 'rgba(255,220,150,0.9)'], [0.4, 'rgba(255,180,90,0.3)'], [1, 'rgba(255,160,60,0)']]), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
    glow.position.set(0.12, 0.2, -0.16); glow.scale.setScalar(0.3); g.add(glow);
    g.userData = { dialM, glow, needle }; g.visible = false; E.world.add(g); return g; })();
  SET.radio = (p, ry = 0, o = {}) => { const g = radioG, U = g.userData; g.visible = true; g.position.copy(p); g.rotation.set(0, ry, 0); K.props.add([g]);
    const on = o.on ?? 1, t = o.t ?? E.T, talk = o.talk ?? 0, pulse = talk * (0.5 + 0.5 * Math.abs(Math.sin(t * 17.3) * Math.sin(t * 5.1 + 1.3)));
    U.dialM.emissiveIntensity = on * (0.55 + 0.9 * pulse); U.glow.material.opacity = on * (0.45 + 0.55 * pulse); U.glow.visible = on > 0; U.needle.position.x = 0.1 + 0.03 * (o.tune ?? 0);
    return g; };

  // ============================================================================================= MR. HOBBS' TOP HAT
  K.hats = {};
  SET.hobbsHat = (id = 'hobbs', on = true) => { const ch = CH[id]; let hat = K.hats[id];
    if (!hat) { const src = E.G.ho_tophat && E.G.ho_tophat.scene; if (!src) return null; hat = src.clone(true); hat.traverse(n => { if (n.isMesh) { n.castShadow = true; n.material = n.material.clone(); } });
      const bb = new THREE.Box3().setFromObject(hat), sz = bb.getSize(v3()), hm = ch.P.HeadMesh, hair = hairOf(ch);
      const hb = lbox(hm); const top = hb.max.y, wdt = hb.max.x - hb.min.x;
      const s = wdt * 1.25 / Math.max(sz.x, sz.z); hat.scale.setScalar(s);
      hat.position.set(-(bb.min.x + bb.max.x) / 2 * s, top - 0.06 - bb.min.y * s, -(bb.min.z + bb.max.z) / 2 * s);
      hat.visible = false; hm.add(hat); K.hats[id] = hat; hat.userData.hair = hair; }
    hat.visible = on; for (const h of hat.userData.hair) h.visible = !on; if (on) K.props.add([hat, ...hat.userData.hair.map(h => ({ hair: h }))]); return hat; };

  // ============================================================================================= THE AGING EXTRA
  const HAIRT = {};
  SET.oldify = (id, k) => { const ch = CH[id]; let X = HAIRT[id];
    if (!X) { X = HAIRT[id] = hairOf(ch).map(h => ({ h, m0: h.material, m1: tintMat(h.material, new THREE.Color(0xb8b8bc), 1.15) })); }
    for (const x of X) x.h.material = k > 0.15 ? x.m1 : x.m0;
    if (X.length) K.props.add(X.map(x => ({ remat: x })));
    if (k > 0.35) SET.faceMod(id, { beard: sm(0.35, 1, k), beardC: '#d4d4d8' }); };

  // ============================================================================================= POSE HELPERS
  const S = E.S;
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  // reach toward target; if the arm then runs through anybody in `avoid` (or its own torso / head), try nearby targets (up, out to
  // the arm's side, back, forward; growing steps) and keep the first clear one (else the least deep). Deterministic.
  SET.reachFree = (id, arm, target, avoid = [], o = {}) => { const ch = CH[id], sd = arm === 'ArmR' ? 1 : -1;
    const side = v3(1, 0, 0).applyQuaternion(ch.g.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize().multiplyScalar(sd), fw = fwdOf(ch.g.rotation.y);
    const depth = () => { let d = 0; for (const b of avoid) for (const c of SET.clash(id, b, { pa: [arm], tol: o.tol ?? 0.006 })) d += c.d;
      for (const c of SET.selfClash(id)) if (c.a.endsWith(arm) || c.b.endsWith(arm)) d += c.d; return d; };
    const st = o.step ?? 0.06 * ch.sc / 0.383, dirs = o.dirs || [[0, 1, 0], [1, 0, 0], [1, 1, 0], [0, 0, -1], [0, 1, -1], [1, 0, -1], [0, -1, 0], [0, 0, 1], [1, -1, 0]];
    let best = null, bd = 1e9;
    for (let n = 0; n <= (o.rings ?? 5); n++) for (const [a, b, c] of n ? dirs : [[0, 0, 0]]) {
      const q = target.clone().addScaledVector(side, a * st * n).add(v3(0, b * st * n, 0)).addScaledVector(fw, c * st * n);
      SET.reach2(id, arm, q); const d = depth(); if (d < bd) { bd = d; best = q; } if (d === 0) return { hand: SET.hand(id, arm), q, d: 0 }; }
    SET.reach2(id, arm, best); return { hand: SET.hand(id, arm), q: best, d: bd }; };
  const chk = (o, ...pairs) => o.check ? pairs.flatMap(([a, b]) => b ? SET.clash(a, b, { tol: o.tol ?? 0.01 }) : SET.selfClash(a)) : null;
  const torsoW = id => { const B = SET.partBox(id, 'Torso'); return B.h[0]; };   // half width (world)
  const halfW = id => 2 * torsoW(id) + 0.01;                                     // torso + one arm block (arms hang straight)
  const headWorld = id => CH[id].P.HeadMesh.getWorldPosition(v3());
  const handLen = id => { const ch = CH[id]; return 1.5 * ch.sc * (ch.P.ArmR.scale.y || 1); };

  // ---- drag by the hood (5): Mia walks A -> B; her right hand reaches back to the hood (the back of his neck); he is pulled
  // backwards after her, stumbling (a short backward walk, arms flailing a little)
  SET.dragHood = (mia, dan, A, B, k, t, o = {}) => { const dir = B.clone().sub(A).setY(0).normalize(), L = A.distanceTo(B), ry = ryFacing(dir), sp = o.speed ?? 5;
    const m = E.walk(mia, A, B, k, t, { speed: sp, face: o.mf ?? 'worried', calm: true, nostance: true }); if (o.ma !== undefined) SET.age15(mia, o.ma);
    SET.aim(mia, 'ArmR', -0.55, 0, 0.32);                                     // the arm back and out (a reach behind her)
    const hand = SET.hand(mia, 'ArmR');
    // Daniel facing back toward her (he is dragged backwards), his hood point on her hand
    const dist = k * L, ryD = ry + PI, phase = (dist / (0.9 * CH[dan].sc / 0.383)) * 2 * PI;
    const d = S(dan, v3(0, 0, 0), ryD, { t: t + 0.3, walk: -phase, amp: 0.45, face: o.df ?? 'afraid', calm: true, nostance: true }); if (o.da !== undefined) SET.age15(dan, o.da);
    rotJ(d, 'Torso', 0.12); SET.aim(dan, 'ArmL', 0.9, 0, -0.5); SET.aim(dan, 'ArmR', 1.1, 0, 0.45);
    d.g.updateMatrixWorld(true); const hood = SET.partMesh(dan, 'Torso').localToWorld(v3(0, 0.88, 0.56));
    const off = hand.clone().sub(hood).add(fwdOf(ry).multiplyScalar(-0.03)); off.y = 0; d.g.position.add(off); d.g.updateMatrixWorld(true);
    // her hand ends ON the hood (re-solve the arm toward the moved hood point)
    const hood2 = SET.partMesh(dan, 'Torso').localToWorld(v3(0, 0.9, 0.62)); SET.reach2(mia, 'ArmR', hood2);
    return { hood: hood2, clash: chk(o, [mia, dan], [mia], [dan]) }; };

  // ---- stand in front (6, 25): Mia between Daniel and the rain; arms a little out, shielding
  SET.standFront = (mia, dan, p, out, t, o = {}) => { const f = out.clone().sub(p).setY(0).normalize(), ry = ryFacing(f), r = rightOf(ry);
    const pm = p.clone().addScaledVector(f, 0.42 * (o.gap ?? 1)), pd = p.clone().addScaledVector(f, -0.3).addScaledVector(r, o.peek ?? 0.38);
    S(mia, pm, ry, { t, face: o.mf ?? 'determined', calm: true, nostance: true }); if (o.ma !== undefined) SET.age15(mia, o.ma);
    SET.aim(mia, 'ArmL', 0.12, 0, -0.42); SET.aim(mia, 'ArmR', 0.12, 0, 0.42);
    S(dan, pd, ry + (o.turn ?? -0.25), { t: t + 0.7, face: o.df ?? 'worried', calm: true, nostance: true, headY: -0.15 }); if (o.da !== undefined) SET.age15(dan, o.da);
    SET.aim(dan, 'ArmL', 0.55, 0, -0.1); SET.aim(dan, 'ArmR', 0.35, 0, 0.05);
    return { pm, pd, clash: chk(o, [mia, dan], [mia], [dan]) }; };

  // ---- counting the drops at the window (7, 14)
  SET.countWindow = (dan, pane, t, o = {}) => { const n = pane.n.clone().setY(0).normalize(), ry = ryFacing(n.clone().negate()), r = rightOf(ry);
    const p = pane.c.clone().addScaledVector(n, o.dist ?? 0.46); p.y = o.floor ?? 0; p.addScaledVector(r, o.side ?? -0.12);
    const ch = S(dan, p, ry, { t, face: o.face ?? 'normal', calm: true, nostance: true }); if (o.age !== undefined) SET.age15(dan, o.age);
    // the finger hops drop to drop (a pure function of t: one drop every o.per s), the hand 0.05 short of the glass
    const per = o.per ?? 0.55, j = Math.floor(t / per), u = (t - j * per) / per, hop = sm(0, 0.35, u);
    const spot = j2 => v3((H(j2, 3) - 0.5) * pane.w * 0.55, (H(j2, 4) - 0.45) * pane.h * 0.45, 0);
    const s0 = spot(j - 1), s1 = spot(j), sp = s0.lerp(s1, hop);
    const tgt = pane.c.clone().addScaledVector(r, sp.x).add(v3(0, sp.y, 0)).addScaledVector(n, 0.05);
    if (o.point !== false) { const hd = SET.reach2(dan, 'ArmR', tgt); if (hd.clone().sub(pane.c).dot(n) < 0.05) SET.reach2(dan, 'ArmR', tgt.clone().addScaledVector(n, 0.06)); }
    SET.aim(dan, 'ArmL', 0.08, 0, -0.06);
    const hw = headWorld(dan), lookD = tgt.clone().sub(hw); ch.P.Head.rotation.set(0, 0, 0);
    ch.P.Head.quaternion.setFromEuler(_e.set(Math.atan2(lookD.y, Math.hypot(lookD.x, lookD.z)) * 0.8, -Math.atan2(lookD.dot(r), lookD.dot(n.clone().negate())) * 0.7, 0));
    return { p, tgt }; };

  // ---- Mia jumps on top of Daniel in bed (17-18): k 0 at the bedside .. 1 lying over him (prone), her near arm over his face
  const lieUp = (id, c, dir, t, o) => SET.lieAlong(id, c, dir, t, o);
  SET.coverBody = (mia, dan, bed, k, t, o = {}) => { const dir = bed.dir.clone().setY(0).normalize(), side = v3(-dir.z, 0, dir.x).multiplyScalar(o.side ?? 1);
    // Daniel face up, his back on the mattress: torso centre 0.5 stud above it, his head on the pillow point (bed.head) if given
    const d = lieUp(dan, bed.p, dir, t, { face: o.df ?? 'afraid' }); SET.age15(dan, o.da ?? 12); const scD = CH[dan].sc;
    const cD = bed.head ? bed.head.clone().addScaledVector(dir, -1.5 * scD - (o.along ?? 0)) : bed.p.clone().addScaledVector(dir, -(o.along ?? 0)); cD.y = bed.p.y + 0.5 * scD + 0.005;
    d.g.updateMatrixWorld(true); d.g.position.add(cD.clone().sub(d.P.Torso.getWorldPosition(v3()))); d.g.updateMatrixWorld(true);
    SET.aim(dan, 'ArmL', 0.1, 0, -0.1); SET.aim(dan, 'ArmR', 0.1, 0, 0.1);
    // Mia: her final lying pose (face down over him: her torso over his chest, shifted to the near side so her head lies
    // beside his, her near arm across over his face)
    const m = S(mia, v3(0, 0, 0), 0, { t: t + 0.4, face: o.mf ?? 'afraid', calm: true, nostance: true }); if (o.ma !== undefined) SET.age15(mia, o.ma);
    const scM = CH[mia].sc, dTop = SET.partTop(dan, 'Head'), tTop = SET.partTop(dan, 'Torso');
    const lieC = cD.clone().addScaledVector(dir, o.up ?? 0.1).addScaledVector(side, o.lat ?? 0.26); lieC.y = Math.max(tTop, dTop - 0.5 * scM * 0) + 0.012;
    const lieQ = new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(dir.x, dir.z) + PI).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -PI / 2));
    // standing start at the bedside, facing the bed
    const st = cD.clone().addScaledVector(side, 1.25); st.y = bed.floor ?? (bed.p.y - 0.81);
    const stQ = new THREE.Quaternion().setFromAxisAngle(UP, ryFacing(side.clone().negate()));
    const kk = sm(0.08, 0.8, k), lift = Math.sin(PI * clamp01((k - 0.15) / 0.6)) * 0.55;
    m.g.quaternion.copy(stQ).slerp(lieQ, kk);
    // the lying placement: feet origin so the torso front sits on lieC (SET.prone's convention: torso centre 3 studs along)
    const lieO = lieC.clone().addScaledVector(dir, -3 * scM); lieO.y = lieC.y + 0.5 * scM;
    m.g.position.copy(st).lerp(lieO, kk); m.g.position.y += lift;
    // arms: crouch-jump arms forward, then the near arm over his face, the far one round his shoulder
    if (k < 0.5) { SET.aim(mia, 'ArmL', 1.3 * kk + 0.2, 0, -0.15); SET.aim(mia, 'ArmR', 1.3 * kk + 0.2, 0, 0.15); }
    else { const w = sm(0.5, 0.95, k); m.g.updateMatrixWorld(true);
      const face = SET.partBox(dan, 'Head').c.clone(); face.y = dTop + 0.06; const far = SET.partBox(dan, 'Torso').c.clone().addScaledVector(side, -0.3); far.y = tTop + 0.03;
      const nearArm = (o.side ?? 1) > 0 ? 'ArmL' : 'ArmR', farArm = nearArm === 'ArmL' ? 'ArmR' : 'ArmL';
      SET.reachFree(mia, farArm, far.addScaledVector(dir, 0.15), [], { dirs: [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1]] }); SET.reachFree(mia, nearArm, face.addScaledVector(dir, 0.08), [], { dirs: [[1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1]] });
      SET.aim(mia, 'LegL', 0, 0, -0.06 * w); SET.aim(mia, 'LegR', 0, 0, 0.06 * w); }
    m.g.updateMatrixWorld(true);
    // never through him: lift her until clear (a few bisection steps on the SAT depth; pure in the pose)
    if (k > 0.6) { let lo = 0, hi = 0.5; const ok = dy => { m.g.position.y += dy; m.g.updateMatrixWorld(true); const c = SET.clash(mia, dan, { tol: 0.004 }).length === 0; m.g.position.y -= dy; return c; };
      if (!ok(0)) { for (let n = 0; n < 9; n++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; } m.g.position.y += hi; m.g.updateMatrixWorld(true); } }
    const arm = (o.side ?? 1) > 0 ? 'ArmL' : 'ArmR';
    return { hitP: SET.hand(mia, arm).lerp(CH[mia].P[arm].getWorldPosition(v3()), 0.4), clash: chk(o, [mia, dan], [mia]) }; };

  // ---- the baby crawl: on hands and knees (R6: the arm and leg blocks straight down to the grass), the torso tipped forward,
  // the head up looking ahead; diagonal pairs swing together (a pure function of the distance crawled)
  SET.crawl = (id, p, dir, t, o = {}) => { dir = dir.clone().setY(0).normalize(); const ch = S(id, v3(0, 0, 0), 0, { t, face: o.face ?? 'happy', calm: true, nostance: true });
    if (o.age !== undefined) SET.age15(id, o.age);
    const P = PROP(o.age ?? 1), Ll = 2 * P.leg, La = 2 * P.arm, Lt = 1.5;                      // studs: leg, arm (to the hand end), hip -> shoulder
    const tilt = Math.asin(Math.max(-0.6, Math.min(0.6, (La - Ll) / Lt)));            // shoulders higher than the hips
    const ph = (o.dist ?? (o.speed ?? 0.35) * t) / (0.22 * ch.sc / 0.383) * PI * (1 - (o.stop ?? 0)), sw = 0.32 * (1 - (o.stop ?? 0));
    const s1 = Math.sin(ph) * sw, s2 = -s1;
    const base = PI / 2 - tilt;                                                       // limbs world-vertical
    SET.aim(id, 'ArmL', base + s1, 0, 0); SET.aim(id, 'ArmR', base + s2, 0, 0); SET.aim(id, 'LegL', base + s2 * 0.8, 0, 0); SET.aim(id, 'LegR', base + s1 * 0.8, 0, 0);
    ch.P.Head.quaternion.setFromEuler(_e.set(PI / 2 - tilt - 0.35, Math.sin(ph * 0.5) * 0.15, 0));
    const ry = Math.atan2(dir.x, dir.z) + PI;
    ch.g.quaternion.setFromAxisAngle(UP, ry).multiply(_q.setFromAxisAngle(v3(1, 0, 0), -(PI / 2 - tilt)));
    ch.g.position.copy(p); ch.g.updateMatrixWorld(true);
    // the hands / knees on the ground (y = p.y), the body centred on p
    const lowY = Math.min(...['ArmL', 'ArmR', 'LegL', 'LegR'].map(k => { const B = SET.partBox(id, k); return B.c.y - Math.abs(B.ax[0].y) * B.h[0] - Math.abs(B.ax[1].y) * B.h[1] - Math.abs(B.ax[2].y) * B.h[2]; }));
    const tc = ch.P.Torso.getWorldPosition(v3()); ch.g.position.x += p.x - tc.x; ch.g.position.z += p.z - tc.z; ch.g.position.y += p.y - lowY; ch.g.updateMatrixWorld(true);
    return ch; };

  // prone with the torso centre exactly over p (horizontally) and the front of the torso on height y (any proportions)
  const prone15 = (id, p, dir, y) => { const ch = SET.prone(id, p, dir, y); ch.g.updateMatrixWorld(true); const tc = ch.P.Torso.getWorldPosition(v3()); ch.g.position.x += p.x - tc.x; ch.g.position.z += p.z - tc.z;
    ch.g.position.y += y + 0.5 * ch.sc - tc.y; ch.g.updateMatrixWorld(true); return ch; };
  SET.prone15 = prone15;
  // ---- baby Mia lies on baby Daniel (21): he lies on his tummy in the grass, she crawls over him (k 0..1) and lies on his back,
  // her arms round him; o.sit (0..1) she sits up beside him (now six)
  SET.babyCover = (bm, bd, p, dir, k, t, o = {}) => { dir = dir.clone().setY(0).normalize(); const side = v3(-dir.z, 0, dir.x);
    const d = S(bd, v3(0, 0, 0), 0, { t, face: o.df ?? 'happy', calm: true, nostance: true }); SET.age15(bd, 1); prone15(bd, p, dir, p.y);
    SET.aim(bd, 'ArmL', 2.6, 0, -0.35); SET.aim(bd, 'ArmR', 2.6, 0, 0.35); d.P.Head.quaternion.setFromEuler(_e.set(0.6, 0, 0));
    d.g.updateMatrixWorld(true);
    { const lowY = Math.min(...['Torso', 'ArmL', 'ArmR', 'LegL', 'LegR', 'Head'].map(kk => { const B = SET.partBox(bd, kk); return B.c.y - Math.abs(B.ax[0].y) * B.h[0] - Math.abs(B.ax[1].y) * B.h[1] - Math.abs(B.ax[2].y) * B.h[2]; })); d.g.position.y += p.y - lowY; d.g.updateMatrixWorld(true); }
    const age = o.age ?? 1, sit = clamp01(o.sit ?? 0);
    if (k < 1 || sit === 0) { const top = SET.partTop(bd, 'Torso');
      const from = p.clone().addScaledVector(dir, -1.1).addScaledVector(side, 0.25);
      if (k < 0.55) { SET.crawl(bm, from.clone().lerp(p, k / 0.55 * 0.6), dir, t, { age, face: o.mf ?? 'worried', dist: k * 2 }); }
      else { const m = S(bm, v3(0, 0, 0), 0, { t: t + 0.3, face: o.mf ?? 'worried', calm: true, nostance: true }); SET.age15(bm, age, { hit: o.hit });
        const c = p.clone().addScaledVector(dir, (o.up ?? 0.02) + 0.04 * (age - 1)); prone15(bm, c, dir, top + 0.006);
        SET.aim(bm, 'ArmL', 0.4, 0, -0.55); SET.aim(bm, 'ArmR', 0.4, 0, 0.55); m.P.Head.quaternion.setFromEuler(_e.set(0.35, 0, 0));
        m.g.updateMatrixWorld(true); let lo = 0, hi = 0.4; const ok = dy => { m.g.position.y += dy; m.g.updateMatrixWorld(true); const c2 = SET.clash(bm, bd, { tol: 0.004 }).length === 0; m.g.position.y -= dy; return c2; };
        if (!ok(0)) { for (let n = 0; n < 9; n++) { const mid = (lo + hi) / 2; if (ok(mid)) hi = mid; else lo = mid; } m.g.position.y += hi; m.g.updateMatrixWorld(true); } } }
    else { const sp = p.clone().addScaledVector(side, 0.95 + 0.04 * (age - 1)).addScaledVector(dir, -0.15); const m = S(bm, sp, ryFacing(dir), { t, sit: 1, face: o.mf ?? 'happy', calm: true, nostance: true });
      SET.age15(bm, age, { hit: o.hit }); m.g.updateMatrixWorld(true); const lowY = Math.min(...['LegL', 'LegR'].map(kk => { const B = SET.partBox(bm, kk); return B.c.y - Math.abs(B.ax[0].y) * B.h[0] - Math.abs(B.ax[1].y) * B.h[1] - Math.abs(B.ax[2].y) * B.h[2]; })); m.g.position.y += p.y - lowY; }
    return { clash: chk(o, [bm, bd]) }; };

  // ---- THE COAT (29-35): Mia faces fwd, Daniel faces her (his back to the front flap); she throws the coat up over both
  SET.throwCoat = (mia, dan, p, fwd, k, t, o = {}) => { const f = fwd.clone().setY(0).normalize(), ry = ryFacing(f), r = rightOf(ry);
    const am = o.ma ?? 18, ad = o.da ?? 12, out = clamp01(o.headOut ?? 0), duck = clamp01(o.duck ?? 0);
    const m = S(mia, p, ry, { t, face: o.mf ?? 'determined', calm: true, nostance: true }); SET.age15(mia, am, { hit: o.mhit });
    // Daniel in front of her, facing her; out: he steps forward out from under the flap (still facing back toward her? no: he
    // turns to face the rain, his back to her), his face up
    const gap = 0.62 + 0.02 * (ad - 12);
    const pd = p.clone().addScaledVector(f, gap + out * 0.5 * (1 - duck)), ryD = ry + PI * (1 - out * (1 - duck));
    const dch = S(dan, pd, ryD, { t: t + 0.5, face: o.df ?? (out > 0.5 ? 'countup' : 'afraid'), calm: true, nostance: true, headX: out > 0 ? -0.5 * out * (1 - duck) : 0.05 });
    SET.age15(dan, ad, { hit: o.dhit });
    if (duck > 0) rotJ(dch, 'Torso', -0.35 * duck);
    SET.aim(dan, 'ArmL', 0.25, 0, -0.12); SET.aim(dan, 'ArmR', 0.25, 0, 0.12);
    // Mia's arms: 0..0.35 down at her sides pulling the coat off (worn coat visible), then up and forward holding the edge
    const raise = sm(0.3, 0.85, k);
    let tent = null;
    if (k < 0.32) { SET.coat(mia, true); SET.aim(mia, 'ArmL', 0.35, 0, -0.2); SET.aim(mia, 'ArmR', 0.35, 0, 0.2); }
    else { const hTop = SET.headTop(dan).top, shY = CH[mia].P.ArmR.getWorldPosition(v3()).y;
      const hy = Math.max(hTop + 0.32, shY + 0.75) * raise + (shY - 0.2) * (1 - raise);
      const hz = lerp(0.15, 0.5 + 0.02 * (ad - 12), raise);
      // (review 2) the hands straight above the shoulders (was +-0.36: inside the shoulders, so the cloth's sides fell away
      // past the hands THROUGH her raised arms)
      const sw = torsoW(mia) + 0.25 * CH[mia].sc;
      const L = p.clone().addScaledVector(f, hz).addScaledVector(r, -sw); L.y = hy; const R = p.clone().addScaledVector(f, hz).addScaledVector(r, sw); R.y = hy;
      const hl = SET.reach2(mia, 'ArmL', L), hr = SET.reach2(mia, 'ArmR', R);
      tent = SET.coatTent({ hands: [hl, hr], fwd: f, heads: [mia, dan], back: mia, out: out * (1 - duck) > 0.4 ? dan : null, u: sm(0.32, 0.9, k), flap: o.flap ?? 0.5, color: 0x7c2a26, edge: 0.32 * CH[mia].sc }); }
    return { tent, clash: chk(o, [mia, dan], [mia], [dan]) }; };

  // ---- run holding hands (27-28): a (left hand) + b (right hand), side by side, a on the right of the pair
  SET.runHands = (a, b, A, B, k, t, o = {}) => { const dir = B.clone().sub(A).setY(0).normalize(), r = v3(-dir.z, 0, dir.x), sp = o.speed ?? 12, gap = o.gap ?? 0.95;
    const ca = E.walk(a, A.clone().addScaledVector(r, gap / 2), B.clone().addScaledVector(r, gap / 2), k, t, { speed: sp, run: 1, amp: 1.2, face: o.fa ?? 'afraid', calm: true, nostance: true }); if (o.aa !== undefined) SET.age15(a, o.aa);
    const cb = E.walk(b, A.clone().addScaledVector(r, -gap / 2), B.clone().addScaledVector(r, -gap / 2), k, t + 0.37, { speed: sp, run: 1, amp: 1.2, face: o.fb ?? 'afraid', calm: true, nostance: true }); if (o.ab !== undefined) SET.age15(b, o.ab);
    const sa = CH[a].P.ArmL.getWorldPosition(v3()), sb = CH[b].P.ArmR.getWorldPosition(v3()), mid = sa.clone().lerp(sb, 0.5);
    const la = handLen(a), lb = handLen(b), dy = Math.sqrt(Math.max(0.01, Math.min(la, lb) ** 2 - (sa.distanceTo(sb) / 2) ** 2)) * 0.92;
    mid.y = Math.min(sa.y, sb.y) - dy; mid.addScaledVector(dir, 0.08);
    const w = 0.5 * Math.max(CH[a].sc, CH[b].sc) + 0.01, ha = SET.reach2(a, 'ArmL', mid.clone().addScaledVector(r, w)), hb = SET.reach2(b, 'ArmR', mid.clone().addScaledVector(r, -w));
    return { mid, miss: ha.distanceTo(hb), clash: chk(o, [a, b]) }; };

  // ---- the hug of three (39): a and b side by side facing Mom; Mom's arms round both, theirs round her and each other
  SET.hug3 = (mom, a, b, p, ry, t, o = {}) => { const f = fwdOf(ry), r = rightOf(ry);
    const mo = S(mom, p, ry, { t, face: o.momf ?? 'cry_smile', calm: true, nostance: true, headX: 0.12 }); if (o.raincoat) SET.raincoat(mom, true);
    const place = (id, x, yaw, tt, face, age) => { S(id, p.clone().addScaledVector(r, x).addScaledVector(f, 1.2), ry + PI + yaw, { t: tt, face, calm: true, nostance: true, headX: 0.05 }); if (age !== undefined) SET.age15(id, age); };
    const yw = o.yaw ?? 0.3; place(a, -0.9, yw, t + 0.4, o.fa ?? 'laugh_tear', o.aa); place(b, 0.9, -yw, t + 0.8, o.fb ?? 'happy', o.ab);
    // (review 2) R6 blocks cannot wrap round a torso: the old back / blade reaches went 0.3-0.4 through bodies. Now the twins
    // stand shoulder to shoulder close in front of her, turned in a little, arms hanging a touch forward-out; Mom's hands on them
    SET.aim(a, 'ArmL', 0.1, 0, 0.03); SET.aim(a, 'ArmR', 0.22, 0, 0.1); SET.aim(b, 'ArmR', 0.1, 0, -0.03); SET.aim(b, 'ArmL', 0.22, 0, -0.1);
    // the twins side by side (shoulders 0.06 apart) a hand's breadth in front of Mom's chest
    const gap = o.gap ?? (halfW(a) + halfW(b) + 0.06), tM = SET.partBox(mom, 'Torso');
    for (const [id, sx] of [[a, -1], [b, 1]]) { const g = CH[id].g, d = tM.h[2] + SET.partBox(id, 'Torso').h[2] + (o.near ?? 0.1);
      const q = p.clone().addScaledVector(r, sx * gap / 2).addScaledVector(f, d); g.position.set(q.x, g.position.y, q.z); g.updateMatrixWorld(true); }
    // Mom's hands on their upper chests, just inside each inner shoulder (an R6 arm reaches only 1.5 studs from the joint: it can
    // never get round or over the taller twins without going through them). The hand point lies on the reach sphere, on
    // the twin's front face (arm thickness off it)
    const armT = id => 0.5 * CH[id].sc, R = [];
    for (const [arm, id, sx] of [['ArmL', a, -1], ['ArmR', b, 1]]) { const B = SET.partBox(id, 'Torso'), j = CH[mom].P[arm].getWorldPosition(v3()), L = handLen(mom);
      const q = B.c.clone().addScaledVector(r, -sx * B.h[0] * 0.55).addScaledVector(f, -(B.h[2] + armT(mom) * 0.58));
      const hz = Math.hypot(q.x - j.x, q.z - j.z); q.y = j.y + (hz < L ? Math.sqrt(L * L - hz * hz) : 0);
      q.y = Math.min(q.y, B.c.y + B.h[1] - armT(mom) * 0.5);
      R.push(SET.reachFree(mom, arm, q, [a, b], { rings: 4, dirs: [[0, -1, 0], [0, 0, -1], [-1, 0, 0], [0, 1, 0]] })); }
    return { depth: R.map(x => +x.d.toFixed(3)), clash: chk(o, [mom, a], [mom, b], [a, b], [mom], [a], [b]) }; };

  // ---- side by side (40-41): facing ry, a on the left, b on the right, shoulders 0.05 apart; o.hands: inner hands meet
  SET.sideBySide = (a, b, p, ry, t, o = {}) => { const r = rightOf(ry); let pa, pb;
    const place = (id, q, tt, face) => { if (o.walk) { const { A, B, k } = o.walk, d = B.clone().sub(A); return E.walk(id, A.clone().add(q.clone().sub(p)), B.clone().add(q.clone().sub(p)), k, tt, { speed: o.speed ?? 3, face, calm: true, nostance: true }); } return S(id, q, ry, { t: tt, face, calm: true, nostance: true }); };
    place(a, p, t, o.fa ?? 'happy'); if (o.aa !== undefined) SET.age15(a, o.aa); place(b, p, t + 0.6, o.fb ?? 'happy'); if (o.ab !== undefined) SET.age15(b, o.ab);
    // the half widths across the shoulders (torso + arm blocks)
    const wa = torsoW(a) + 2 * CH[a].sc * 0.5 + 0.02, wb2 = torsoW(b) + 2 * CH[b].sc * 0.5 + 0.02, gap = (o.gap ?? 0.05);
    pa = p.clone().addScaledVector(r, -(wa + gap / 2)); pb = p.clone().addScaledVector(r, wb2 + gap / 2);
    place(a, pa, t, o.fa ?? 'happy'); if (o.aa !== undefined) SET.age15(a, o.aa); place(b, pb, t + 0.6, o.fb ?? 'happy'); if (o.ab !== undefined) SET.age15(b, o.ab);
    if (o.hands) { const sa = CH[a].P.ArmR.getWorldPosition(v3()), sb = CH[b].P.ArmL.getWorldPosition(v3()), mid = sa.clone().lerp(sb, 0.5); mid.y -= Math.min(handLen(a), handLen(b)) * 0.95; mid.addScaledVector(fwdOf(ry), 0.12);
      const w = 0.5 * Math.max(CH[a].sc, CH[b].sc) + 0.01; SET.reach2(a, 'ArmR', mid.clone().addScaledVector(r, -w)); SET.reach2(b, 'ArmL', mid.clone().addScaledVector(r, w)); }
    return { pa, pb, clash: chk(o, [a, b]) }; };

  // ---- face to face (30, 36-37): along dir, a at p facing +dir, b facing a, toes 0.06 apart
  SET.faceToFace = (a, b, p, dir, t, o = {}) => { const f = dir.clone().setY(0).normalize(), ry = ryFacing(f);
    S(a, p, ry, { t, face: o.fa ?? 'normal', calm: true, nostance: true }); if (o.aa !== undefined) SET.age15(a, o.aa);
    const pb = p.clone().addScaledVector(f, 2);
    S(b, pb, ry + PI, { t: t + 0.6, face: o.fb ?? 'normal', calm: true, nostance: true }); if (o.ab !== undefined) SET.age15(b, o.ab);
    const hd = id => Math.max(SET.partBox(id, 'Torso').h[2], SET.partBox(id, 'Head').h[2]), dist = o.dist ?? (hd(a) + hd(b) + 0.12);
    pb.copy(p).addScaledVector(f, dist); CH[b].g.position.x = pb.x; CH[b].g.position.z = pb.z; CH[b].g.updateMatrixWorld(true);
    SET.aim(a, 'ArmL', 0.1, 0, -0.08); SET.aim(a, 'ArmR', 0.1, 0, 0.08); SET.aim(b, 'ArmL', 0.1, 0, -0.08); SET.aim(b, 'ArmR', 0.1, 0, 0.08);
    return { pb, clash: chk(o, [a, b]) }; };

  // ---- townspeople with umbrellas
  const UCOL = [[0x2b5fa8, 0xe8e4da], [0xb8322c, 0xf0e8d8], [0x2e7a4a, 0xe8e0c8], [0x2a2a30, 0x2a2a30], [0x7a3a8a, 0xf0d8e8], [0xd8a020, 0x2a4a8a]];
  const ucol = id => UCOL[E.idHash(id) % UCOL.length];
  SET.umbWalk = (id, A, B, k, t, o = {}) => { const ch = E.walk(id, A, B, k, t, { speed: o.speed ?? 2.6, face: o.face ?? 'normal', calm: true, nostance: true });
    if (o.age !== undefined) SET.age15(id, o.age);
    if (o.closed) { SET.aim(id, 'ArmR', 0.12 + 0.1 * Math.sin(t * 3.3 + 1), 0, 0.07); return { ch, U: SET.umbCarry(id, o) }; }
    const U = SET.umbHold(id, { r: o.r ?? 0.62, col: o.col ?? ucol(id), clear: 0.2, wind: o.wind });
    return { ch, U }; };
  SET.umbStand = (id, p, ry, t, o = {}) => { const ch = S(id, p, ry, { t, face: o.face ?? 'normal', calm: true, nostance: true }); if (o.age !== undefined) SET.age15(id, o.age);
    const U = SET.umbHold(id, { r: o.r ?? 0.62, col: o.col ?? ucol(id), over: o.over, clear: o.clear ?? 0.18, wind: o.wind, k: o.k ?? 1 });
    return { ch, U }; };
  // a CLOSED umbrella carried tip down from the fist (the hook in the hand, the shaft along the arm's line, below the hand)
  SET.umbCarry = (id, o = {}) => { const ch = CH[id]; const gp = SET.grip15(id, 'ArmR'), a0 = ch.P.ArmR.localToWorld(v3(0.5, 0, 0)), down = gp.clone().sub(a0).normalize();
    const g = SET.umbrella({ p: gp, dir: down, k: 0, r: o.r ?? 0.55, ls: o.len ?? 0.7, col: o.col ?? ucol(id) }); return g; };

  // ============================================================================================= THE BABY PHOTOS (baked at boot)
  // three warm colour prints from the 3D babies by day in the front garden (MAP.FlashYard): the little girl (bm at 6) always
  // holds baby Daniel's hand. Pure staging functions (also callable for a lens on the scene).
  const Y0 = (SET.MAP && SET.MAP.FlashYard) ? SET.MAP.FlashYard.clone() : v3(7.5, 0, 11.53);
  // pose(n, p, toCam): p = baby Daniel's ground point, toCam = the horizontal direction to the lens; the girl stands on his
  // screen-left (she is taller: never in front of him)
  const photoPose = (n, p, toCam) => { const f = toCam.clone().setY(0).normalize(), ry = ryFacing(f), r = rightOf(ry);
    if (n === 0) { const dir = r.clone().negate().lerp(f, 0.35).normalize();                 // he crawls toward her, three-quarter to the lens
      SET.crawl('bd', p, dir, 1.2, { age: 1, face: 'happy', stop: 1 });
      S('bm', p.clone().addScaledVector(r, -1.05).addScaledVector(f, -0.1), ry + 0.25, { t: 1, face: 'happy', calm: true, nostance: true }); SET.age15('bm', 6);
      SET.reach2('bm', 'ArmR', SET.hand('bd', 'ArmL').add(v3(0, 0.07, 0))); return; }
    if (n === 1) { const d = S('bd', p, ry, { t: 1, sit: 1, face: 'happy', calm: true, nostance: true }); SET.age15('bd', 1);
      d.g.updateMatrixWorld(true); const lowY = Math.min(...['LegL', 'LegR', 'Torso'].map(kk => { const B = SET.partBox('bd', kk); return B.c.y - Math.abs(B.ax[0].y) * B.h[0] - Math.abs(B.ax[1].y) * B.h[1] - Math.abs(B.ax[2].y) * B.h[2]; })); d.g.position.y += p.y - lowY; d.g.updateMatrixWorld(true);
      S('bm', p.clone().addScaledVector(r, -0.95).addScaledVector(f, -0.1), ry + 0.2, { t: 1, face: 'happy', calm: true, nostance: true }); SET.age15('bm', 6);
      const hd = SET.hand('bd', 'ArmL'); SET.reach2('bm', 'ArmR', hd.clone().add(v3(0, 0.08, 0))); SET.reach2('bd', 'ArmL', SET.hand('bm', 'ArmR').add(v3(0, -0.06, 0))); return; }
    S('bd', p, ry, { t: 2, face: 'happy', calm: true, nostance: true }); SET.age15('bd', 2.2);
    S('bm', p.clone().addScaledVector(r, -0.86), ry, { t: 2, face: 'happy', calm: true, nostance: true }); SET.age15('bm', 6.5);
    const sa = CH.bm.P.ArmR.getWorldPosition(v3()), sb = CH.bd.P.ArmL.getWorldPosition(v3()), mid = sa.clone().lerp(sb, 0.5); mid.y = Math.min(sa.y, sb.y) - handLen('bd') * 0.8;
    SET.reach2('bm', 'ArmR', mid.clone().addScaledVector(r, -0.02).add(v3(0, 0.03, 0))); SET.reach2('bd', 'ArmL', mid.clone().addScaledVector(r, 0.02).add(v3(0, -0.03, 0))); };
  // the three lenses (the sets part's places: the yard, the stoop, the arcade), framed on the pair. (review 2) aimed 0.82 up
  // with a 44 deg lens: at 0.55 / 38 deg the little girl's head was cut off the top of every print (her face IS the clue)
  const PH_AT = 0.82, PH_FOV = 44;
  const HZ = SET.HZ ?? 8.93;
  // (review 2) print 0 was shot from the street THROUGH the garden fence (pickets over the baby), print 2 had an arcade post
  // standing between the camera and the pair: 0 now from inside the garden (the fence behind them), 2 from under the arcade
  const LENS = [{ p: v3(Y0.x - 0.4, 0, Y0.z + 0.7), cam: v3(Y0.x + 1.6, 0.95, Y0.z + 2.2) },
    { p: v3(9.0, 0.3, HZ - 0.5), cam: v3(6.9, 1.15, HZ - 0.2) },
    { p: v3(6.7, 0, HZ - 7.5), cam: v3(4.75, 1.15, HZ - 6.6) }];
  SET.photoStage15 = LENS.map((L, n) => () => { const toCam = L.cam.clone().sub(L.p); photoPose(n, L.p, toCam);
    const r = rightOf(ryFacing(toCam.clone().setY(0).normalize())), at = L.p.clone().addScaledVector(r, -0.3); at.y = L.p.y + PH_AT;
    return { cam: L.cam.clone(), at, look: 'day', fov: PH_FOV }; });
  SET.photoLens15 = n => { const L = LENS[n], r = rightOf(ryFacing(L.cam.clone().sub(L.p).setY(0).normalize())), at = L.p.clone().addScaledVector(r, -0.3); at.y = L.p.y + PH_AT; return { cam: L.cam.clone(), at }; };
  // the sets part bakes them at boot (ST.boot15, after this): hand it our stages; with no sets part, bake here
  if (SET.photos15) { for (let n = 0; n < 3; n++) SET.photos15.stage[n] = () => { if (!CH.bd.B || !CH.bm.B) { const L = SET.photoLens15(n); return { cam: L.cam, at: L.at, look: 'day', fov: PH_FOV }; }   // the lens query before the engine's first resetChar
      try { return SET.photoStage15[n](); } catch (e) { console.warn('cast15 photo stage', n, e.stack.slice(0, 500)); throw e; } }; }
  else { SET.babyPhotos = [];
    try { for (let n = 0; n < 3; n++) { const L = SET.photoLens15(n); SET.babyPhotos.push(E.bakePhoto(() => { SET.photoStage15[n](); }, L.cam, L.at, { look: 'day', sepia: false, w: 640, h: 480, fov: PH_FOV })); reset(); } }
    catch (e) { console.warn('cast15: baby photos not baked', e.message); } }

  // ============================================================================================= PER FRAME RESET
  function reset() { for (const k of Object.keys(K.used)) { K.used[k] = 0; for (const o of K.pools[k]) { if (o.visible) { o.visible = false; o.position.copy(OFF); } } }
    for (const id of touched) { const b = pbase[id], ch = b.ch; ch.P.Head.scale.setScalar(1); for (const k of ['LegL', 'LegR', 'ArmL', 'ArmR']) ch.P[k].scale.set(1, 1, 1); b.root.position.y = b.ry;
      const X = HAIRX[id]; if (X) { X.m.visible = false; for (const h of X.own) h.visible = true; } }
    touched.clear();
    for (const P of K.props) for (const o of P) { if (o.hair) o.hair.visible = true; else if (o.remat) o.remat.h.material = o.remat.m0; else o.visible = false; }
    K.props.clear();
    for (const id of Object.keys(K.mods)) if (K.mods[id]) { K.mods[id] = null; applyMod(CH[id]); } }
  ST.reset13 = ST.reset13 || [];
  ST.reset13.push(reset);
  K.reset = reset;
}
