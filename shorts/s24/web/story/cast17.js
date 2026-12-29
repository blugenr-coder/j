// s17 "Silent After Dark": THE CAST (cast part). Extends cast15.js (-> cast14 -> cast12 castSetup): who is who in #17, the
// dressing (Mia's yellow pajamas + pigtails, Dad's flannel + beard, the mailman's uniform + cap + bag, SOCKS on everybody,
// Dad's rubber gorilla mask), the #17 faces, fingered sign-language hands, and the pose helpers docs/STAGING.md needs.
// sets.js: cast(E) calls cast17(E) INSTEAD of cast15(E) (cast17 calls cast15, then dresses + extends); reset(E, t, i) calls
// castReset17(E) FIRST (instead of castReset15); after(E, t, i) calls castAfter17(E). EXTRAS gets CAST17_EXTRAS (the mailman).
// Everything is a pure function of t (and of E.T): pools are handed out in call order inside one frame and taken back by
// castReset17() before the next; per-frame dressing switches (mask, shoes, tint, hands, tails) go back to default there too.
//
// WHO (ids)   avatar                                                                                         body height
//   dan       Daniel, 12, the narrator: av2_daniel, GLASSES on every face (and OVER the gorilla mask), blue hoodie,       1.95
//             white socks with blue cuffs (NO shoes)
//   mia       Mia, about 6: av2_sophie x 0.76, YELLOW PAJAMAS (butter-yellow flannel with white dots, top + trousers),    1.58
//             a new chestnut hair cap + TWO PIGTAILS with pink ties (bpy t17_cast mia_hair / mia_tailL / R; they bounce on
//             every hiccup and fly up on the burst), pink socks
//   dad       Dad: av2_dad, a red-and-black FLANNEL shirt (his raincoat recoloured: plaid with the folds kept), jeans, his   2.45
//             moustache + a short full dark BEARD (bpy dad_beard), grey wool socks with a red cuff
//   mom       Mom: av2_mom (purple top, jeans, glasses, bun), lilac socks: one quick sign-language flash (SET.sign 'fine')
//   mail      THE MAILMAN (new): av_crowd_19 re-dressed: light-blue postal shirt, navy trousers, a NAVY cap (his own cap     ~2.3
//             recoloured), moustache, the leather MAIL BAG (bpy mail_bag: letters poking out), navy socks. SET.bigSneeze;
//             afterwards only SET.mailPile(p, ry): his neat pair of socks + his cap on the porch mat
//   t1..t6, v0..v35   townspeople (cast14 / cast15): every one in socks (hash colours); SET.signTalk for the signing gag
//
// FACES (short names, Daniel's glasses automatic): new #17 (src/faces_r17.py): 'hic' (Mia's hiccup: brows up, pin pupils, 'o'),
//   'giggle' (squeezed happy, blush), 'puff' (holding breath, cheeks blown), 'burst' (the HIC! > < + big O), 'whisper'
//   (Daniel: eyes aside, small o), 'relief' (eyes shut, wide smile), 'huge' (THE BIG SCARE: huge eyes, pin pupils), 'presneeze'
//   (the mailman's ah-ah-). + the old ones: Daniel scared 'fright' | 'scared', determined 'brave', 'happy', 'proud', 'gasp';
//   Mia 'scared' | 'terror', 'happy', 'laugh'; 'sneeze' (cast14).
//
// DRESSING SWITCHES (THIS frame only; castReset17 puts the defaults back):
//   SET.mask(id, on)          the gorilla mask on Daniel (his hair hidden under it, his glasses worn over it). (dan only)
//   SET.maskProp(p, ry, o)    the mask as a loose prop (hanging on a closet hook: o.hang; lying: default)
//   SET.shoes(id, on)         noisy sneakers instead of the socks (line 34)
//   SET.tint(id, k)           the face colour while holding the breath: 0 normal, 0.5 RED, 1 PURPLE
//   SET.hands(id, L, R, o)    fingered hands for THIS frame (shapes: 'open' 'five' 'fist' 'point' 'L' 'Y' 'ily' 'claw' 'cup'
//                             'flat'); o.wL / o.wR: wrist [pitch, yaw, roll] (rad) relative to the arm end; null = no hand mesh
//   SET.tails(id, swing, o)   Mia's pigtails swung (rad, up) for THIS frame (the helpers below drive them)
//
// POSE HELPERS (pure in t; gy = ground (x, z) -> y, default SET.gy = the street ground / the room floor (raycast onto SET.FLOORS);
// feet ON gy unless the pose leaves the ground on purpose):
//   SET.hicK(dt) / SET.hicDt(times, t)       the hiccup jolt curve (0 .. 1, peak at dt 0.07 s) / dt since the last hic in times
//   SET.hiccup(id, dt, o)                    ON TOP of any pose: the whole-body hiccup jerk at dt = t - hic time: a little hop
//                                            (o.hop 0.035 x height), shoulders up, head + torso snap back, arms jolt out, pigtails
//                                            bounce, face 'hic' (-0.02 .. 0.45). o.amp scales it. Returns k
//   SET.hicStand(id, p, ry, t, hics, o)      Mia standing (idle, calm) with hiccups at the times in hics (story or shot-local:
//                                            the same clock as t). o.face (between hics)
//   SET.gulp(id, p, ry, k, t, o)             drinking: the right hand brings a glass to the lips (k 0 low .. 1 at the mouth, the
//                                            head tips back), o.glass (an Object3D to place) | returns { hand, at, q, dir }
//   SET.holdBreath(id, p, ry, k, t, o)       cheeks puffed (face 'puff'), stiff, fists, shoulders up, trembling with k, the face
//                                            RED at 0.5 -> PURPLE at 1 (SET.tint)
//   SET.burst(id, p, ry, dt, t, o)           the HIC! burst out of a held breath: dt < 0 = still holding (holdBreath, o.k), at 0
//                                            the big jerk: arms fling out, head back, hop, pigtails fly up, face 'burst'
//   SET.giggle(id, p, ry, t, o)              giggling behind her hand (right hand over the mouth, left arm across the tummy),
//                                            a shoulder shake + bounce on each time in o.gigs, face 'giggle'
//   SET.footCatch(id, p, ry, k, t, o)        Daniel catching the glass on his sock foot: k 0 standing .. 1 balanced on the left
//                                            leg, the right foot out low (its lowest point o.lift (0.025) over gy), arms out,
//                                            wobbling. Returns { top (the point on the foot's top the glass stands on), up (its
//                                            normal), q (the glass orientation standing on it: pass as K.footQ), ch }
//   SET.countFingers(id, p, ry, t, o)        counting on the fingers (line 13): right hand up in front of the chest, o.n fingers
//                                            (or one more every o.per from o.t0), the head tipped to it
//   SET.mouthCover(big, arm, small, o)       after both are posed: big's hand end flat over small's mouth (the arm solved to the
//                                            point on the line out of her mouth that is exactly arm's length away). Returns err
//   SET.frontCarry(c, r, p, ry, dist, t, o)  running (o.walk) with the rider held in front against the chest (seated on the left
//                                            forearm), o.mouth: the right hand clamped over her mouth (line 25). { c, r, clash }
//   (piggyback: SET.piggyRun (cast15); being carried asleep: SET.carrySleep)
//   SET.climbOut(id, sill, out, k, t, o)     out of a window: sill = the sill top centre, out = the outward direction; k 0 inside
//                                            at the sill .. 0.35 one leg over .. 0.6 sitting on the sill, legs out .. 1 standing
//                                            outside on o.gyOut (the porch roof). o.rider: piggyback rider (SET.ridePiggy)
//   SET.leanOver(id, p, c, t, o)          bent over the well's rim (c = rim-top centre), hands on the rim, hiccups at o.hics
//   SET.freeze(id, p, ry, t, o)              dead still, not breathing (no idle motion at all), arms tight, shoulders up, face
//                                            o.face ('huge'); o.rider for a piggyback rider frozen too
//   SET.crank(id, c, ry, A, t, o)            turning the well lid's screw handle: c = the handle hub (world), the T bar's end at
//                                            angle A (rad, about +Y) radius o.r (0.28): the right hand on it (the body bends to keep
//                                            it at arm's length), the left hand on the lid rim (o.leftOn world point) or o.both
//                                            (both hands on the two bar ends). o.rider (piggyback). SET.crankA(t0, t, turns, dur)
//                                            = the eased handle angle for (un)screwing
//   SET.slamLid(id, lid, ry, k, t, o)        both hands on the lid's rim: k 0 the lid held up in front (o.up height) .. 0.62 SLAM
//                                            down onto the rim (lid = { c (rim centre on the well), R (0.84) }) .. 1 leaning on it.
//                                            Returns { p, q } the lid's world pose for this k (the shot puts the Lid node there)
//   SET.maskJump(id, A, B, k, t, o)          out of the closet in the gorilla mask: crouched at A (k 0) .. leap .. landing at B
//                                            (k 0.75) .. 1 the big RAAH (legs wide, arms up, claws). The mask is put on
//   SET.sign(id, p, ry, word, t, o)          one sign held with its motion ('hello' 'you' 'good' 'yes' 'no' 'quiet' 'scared'
//                                            'fine' 'socks' 'sleep' 'bread' 'thanks'); fingered hands on. o.k (0..1 into the sign)
//   SET.signTalk(id, p, ry, t, o)            a signed conversation: a deterministic sequence of signs (o.words or by id) every
//                                            o.per (0.6 s), eased between, the head nodding
//   SET.shush(id, p, ry, t, o)               the index finger up at the lips ('point' hand, face 'whisper'); o.walk / o.dist
//   SET.bigSneeze(id, p, ry, dt, t, o)       the mailman's sneeze: dt < 0 the wind-up (ah-ah-: head + chest back, 'presneeze')
//                                            .. 0 ACHOO (whole body jack-knifes forward, 'sneeze') .. 0.9 recovered
//   SET.tiptoe(id, p, ry, dist, t, o)        tiptoeing in socks: a slow high-knee sneak, arms bent up in front, leaning forward
//   SET.mailPile(p, ry, o)                   the mailman's neat pair of socks + his cap on the ground at p (all that was left)
import { cast15, castReset15, castAfter15 } from './cast15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const MAIL_AV = 'av_crowd_19';
export const CAST17_EXTRAS = [['mail', MAIL_AV]];

let GLB = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../assets/t17_cast.glb', import.meta.url).href); } catch (e) { console.warn('cast17: no t17_cast.glb', e && e.message); }
const FACES17 = ['r17_hic', 'r17_giggle', 'r17_puff', 'r17_burst', 'r17_whisper', 'r17_relief', 'r17_huge', 'r17_sneeze'];
const SHORT17 = { hic: 'r17_hic', giggle: 'r17_giggle', puff: 'r17_puff', burst: 'r17_burst', whisper: 'r17_whisper', relief: 'r17_relief', huge: 'r17_huge', presneeze: 'r17_sneeze' };
const IMGS = {};
await Promise.all([...FACES17, ...FACES17.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast17: face not loaded', n); } }));

// sock colours: [main, cuff, toe] (sRGB hex)
const SOCKS = { dan: [0xf4f4f0, 0x2f6fd8, 0xc8d4e6], mia: [0xff9cc4, 0xffffff, 0xe0709e], dad: [0x8c8478, 0xc0302a, 0x5c564e], mom: [0xb89ae0, 0xffffff, 0x8a6cb8],
  mail: [0x1e2a4a, 0x8fb0e0, 0x141c34] };
const SOCK_PAL = [[0xe8e2d4, 0x7a9a5a, 0xb0a890], [0x6a8ab8, 0xf0f0f0, 0x48668e], [0xd86a4a, 0xf2d070, 0xa84a30], [0x3a3a40, 0xd03838, 0x26262a], [0x9ad0a0, 0xffffff, 0x5a9a6a],
  [0xf0c040, 0x3a5a9a, 0xc09020], [0xb05a8a, 0xf0d0e0, 0x804060], [0xd8d8d8, 0x404040, 0xa0a0a0]];
const SHOE_PAL = [0xc83a30, 0x2f5fb8, 0x2a8a4a, 0xe0b030, 0x303036, 0x8a4ab0];

let K = null;

export function cast17(E) {
  const { THREE, PI, v3, CH, SET, AVMETA, makeChar } = E;
  // ------------------------------------------------------------------------------------------- 0 faces + the mailman (before cast15)
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  if (!CH.mail && E.RBX[MAIL_AV]) makeChar('mail', { av: MAIL_AV });
  cast15(E);
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT17[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT17[k] : k); }
  K = { E, pools: {}, used: {}, mask: {}, shoes: {}, tint: {}, hands: {}, tails: {}, dress: {} };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const H = (a, b) => E.hash(a, b);
  const world = E.world, OFF = v3(0, -500, 0);
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const tilt = (ch, ry, pitch, roll = 0) => { ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(-pitch, ry, roll, 'YXZ')); };
  const node = n => GLB && GLB.scene.getObjectByName(n);

  // ------------------------------------------------------------------------------------------- 1 the ground: SET.gy (raycast)
  // the street ground planes + the bedroom shell + whatever floors the sets part pushes onto SET.FLOORS (kitchen tiles, porches)
  // fast + exact: the street's layered ground (street17: grass 0, road 0.012, walks 0.02, the well square 0.025), the bedroom
  // floor (measured once), and any extra floor the sets part registers: SET.addFloor(mesh) (kitchen tiles, a porch deck: a
  // downward raycast onto it inside its xz box)
  SET.FLOORS = SET.FLOORS || [];
  const rc = new THREE.Raycaster(), DOWN = v3(0, -1, 0), _o = v3();
  // (read lazily: the sets may be built after the cast)
  let roomY = null;
  const room = () => { const B0 = SET.MAP && SET.MAP.Bedroom; if (!B0) return 0; if (roomY !== null) return roomY; roomY = B0.y;
    if (SET.upstairs) { rc.set(v3(B0.x - 5.6, B0.y + 2.2, B0.z + 2.5), DOWN); rc.far = 6; const h = rc.intersectObject(SET.upstairs, true)[0]; if (h && h.point.y < B0.y + 0.6) roomY = h.point.y; }
    return roomY; };
  Object.defineProperty(K, 'roomY', { get: room });
  SET.addFloor = m => { m.updateMatrixWorld(true); SET.FLOORS.push({ m, box: new THREE.Box3().setFromObject(m) }); };
  SET.gy = (x, z, y0) => {
    for (const f of SET.FLOORS) { const b = f.box; if (x < b.min.x || x > b.max.x || z < b.min.z || z > b.max.z) continue;
      rc.set(_o.set(x, (y0 ?? b.max.y) + 0.5, z), DOWN); rc.far = 8; const h = rc.intersectObject(f.m, true)[0]; if (h) return h.point.y; }
    const MAP = SET.MAP || {}, B0 = MAP.Bedroom, S0 = MAP.Street, KF = MAP.KitchenFloor, K0 = MAP.Kitchen;
    if (B0 && Math.abs(x - B0.x + 5.6) < 7 && Math.abs(z - B0.z) < 7.5) return room();
    if (K0 && KF && Math.abs(x - K0.x) < 12 && Math.abs(z - K0.z) < 12) return KF.y;
    if (S0) { const lx = x - S0.x, lz = z - S0.z;
      if (lx >= 27 && lx <= 47 && lz >= -11 && lz <= 11) return S0.y + 0.025;
      if (lx >= -82 && lx <= 27) { if (lz >= -4 && lz <= 4) return S0.y + 0.012; if ((lz >= -6.5 && lz < -4) || (lz > 4 && lz <= 6.5)) return S0.y + 0.02; }
      return S0.y; }
    return 0; };
  const GY = o => (o && o.gy) || SET.gy;

  // ------------------------------------------------------------------------------------------- 2 texture re-dressing (atlas)
  const canvasOf = (img, w, h) => { const c = document.createElement('canvas'); c.width = w || img.width; c.height = h || img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); return { c, g }; };
  const texFrom = (c, like) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = like ? like.flipY : false; t.anisotropy = 4; if (like) { t.wrapS = like.wrapS; t.wrapT = like.wrapT; } t.needsUpdate = true; return t; };
  const rgb2hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; };
  const BODY = /_(Torso|Left_Arm|Right_Arm|Left_Leg|Right_Leg)$/;
  const isSkin = (h, s, v) => h > 10 && h < 42 && s > 0.12 && s < 0.5 && v > 0.62;
  // recolour a character's body atlas: fn(px rgb, hsv, x, y) -> rgb | null (keep). One processed texture for all its body parts.
  const redress = (id, fn, post) => { const ch = CH[id]; if (!ch) return; let src = null; ch.g.traverse(n => { if (!src && n.isMesh && BODY.test(n.name) && n.material.map && n.material.map.image) src = n.material.map; });
    if (!src) { console.warn('cast17: no body map', id); return; }
    const { c, g } = canvasOf(src.image); const W = c.width, Hh = c.height, D = g.getImageData(0, 0, W, Hh), px = D.data;
    for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = px[i], gg = px[i + 1], b = px[i + 2]; if (px[i + 3] < 8) continue;
      const o = fn([r, gg, b], rgb2hsv(r, gg, b), x / W, y / Hh); if (!o) continue; px[i] = cl(o[0], 0, 255); px[i + 1] = cl(o[1], 0, 255); px[i + 2] = cl(o[2], 0, 255); }
    g.putImageData(D, 0, 0); if (post) post(g, W, Hh, D);
    const tx = texFrom(c, src); ch.g.traverse(n => { if (n.isMesh && BODY.test(n.name)) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; } }); };
  const accTex = (mesh, fn) => { const m = mesh.material, src = m.map; if (!src || !src.image) return; const { c, g } = canvasOf(src.image); const D = g.getImageData(0, 0, c.width, c.height), px = D.data;
    for (let i = 0; i < px.length; i += 4) { const o = fn([px[i], px[i + 1], px[i + 2]], rgb2hsv(px[i], px[i + 1], px[i + 2])); if (o) { px[i] = cl(o[0], 0, 255); px[i + 1] = cl(o[1], 0, 255); px[i + 2] = cl(o[2], 0, 255); } }
    g.putImageData(D, 0, 0); m.map = texFrom(c, src); m.color.set(0xffffff); m.needsUpdate = true; };
  const vnz = (x, y, s) => { const f = q => q - Math.floor(q), hs = (i, j) => f(Math.sin(i * 127.1 + j * 311.7 + s * 17.3) * 43758.5453);
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b);
    return (hs(i, j) * (1 - A) + hs(i + 1, j) * A) * (1 - B) + (hs(i, j + 1) * (1 - A) + hs(i + 1, j + 1) * A) * B; };
  // MIA: every non-skin pixel -> butter-yellow flannel (the source folds kept as shading) + white polka dots
  redress('mia', ([r, g, b], [h, s, v], u, w) => { if (isSkin(h, s, v)) return null;
    const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, k = 0.78 + 0.32 * Math.min(1, L / 0.62);
    return [255 * k, 222 * k, 112 * k]; },
    (g, W, Hh, D) => { // dots: on the cloth only (re-read: skin pixels skipped)
      const px = D.data; g.save(); const R = Math.max(3, W / 300);
      for (let y = R * 3; y < Hh; y += R * 7) for (let x = R * 3 + ((y / (R * 7)) % 2) * R * 3.5; x < W; x += R * 7) { const i = (Math.floor(y) * W + Math.floor(x)) * 4; const [hh, ss, vv] = rgb2hsv(px[i], px[i + 1], px[i + 2]);
        if (isSkin(hh, ss, vv) || px[i + 3] < 8) continue; g.fillStyle = 'rgba(255,252,240,0.92)'; g.beginPath(); g.arc(x, y, R, 0, 2 * PI); g.fill(); }
      g.restore(); });
  // DAD: the yellow raincoat -> a red / black buffalo-check flannel with a thin cream line, the folds kept; jeans + skin kept
  redress('dad', ([r, g, b], [h, s, v], u, w) => { if (!(h > 36 && h < 70 && s > 0.38 && v > 0.45)) return null;
    const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, k = 0.62 + 0.55 * Math.min(1.1, L / 0.78);
    const X = u * 2048, Y = w * 1024, P = 46, bx = (X % P) < P * 0.45, by = (Y % P) < P * 0.45, ln = Math.abs((X + 10) % P - P * 0.75) < 1.4 || Math.abs((Y + 10) % P - P * 0.75) < 1.4;
    let c = bx && by ? [26, 18, 20] : bx || by ? [112, 22, 24] : [178, 38, 34];
    if (ln) c = [214, 196, 160];
    return c.map(q => q * k); });
  // THE MAILMAN: the grey shirt -> postal light blue, the dark jeans -> navy uniform trousers; the red cap -> navy
  if (CH.mail) {
    redress('mail', ([r, g, b], [h, s, v]) => { if (isSkin(h, s, v)) return null;
      const L = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
      if (s < 0.16 && v > 0.45) { const k = 0.7 + 0.4 * L; return [128 * k, 166 * k, 214 * k]; }   // the shirt
      if (v < 0.5 && s < 0.6) { const k = 0.55 + 1.2 * L; return [30 * k, 40 * k, 74 * k]; }         // trousers
      return null; });
    // (review 2) the avatar's scribbly 'mustache' card sat ACROSS the drawn eyes (as Dad's in cast14): hidden, a clean face
    CH.mail.g.traverse(n => { if (n.isMesh && /mustache/i.test(n.name)) { n.visible = false; } });
    CH.mail.g.traverse(n => { if (n.isMesh && /Cap/i.test(n.name)) { accTex(n, ([r, g, b], [h, s, v]) => (h < 20 || h > 340) && s > 0.45 ? [34 * (0.5 + v), 46 * (0.5 + v), 86 * (0.5 + v)] : null); K.mailCap = n; } });
  }
  // the mailman's size: a grown-up a little taller than Mom
  { const ch = CH.mail, DH = SET.bodyH('dan'); if (ch) { const h0 = SET.bodyH('mail'), inner = ch.g.children[0]; inner.scale.multiplyScalar(DH * 1.2 / h0); ch.sc = inner.scale.x; }
    // cast15 caches bodyH: answer the new height for the mailman
    if (ch) { const mh = DH * 1.2, bh0 = SET.bodyH; SET.bodyH = id => id === 'mail' ? mh : bh0(id); } }

  // ------------------------------------------------------------------------------------------- 3 the bpy parts (attach)
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; const inner = ch.g.children[0]; ch.g.updateMatrixWorld(true);
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true; } });
    o.userData.q0 = o.quaternion.clone(); return o; };
  // MIA: her ponytail accessory + the r8 tail piece hidden, the new cap + pigtails on the head joint
  if (CH.mia && node('mia_hair')) {
    CH.mia.g.traverse(n => { if (n.isMesh && (n.name === 'MiaHairTail' || (/Accessory/i.test(n.name) && n.parent === CH.mia.P.HeadMesh))) n.visible = false; });
    K.dress.miaHair = attach('mia', 'mia_hair', 'Head'); K.tailL = attach('mia', 'mia_tailL', 'Head'); K.tailR = attach('mia', 'mia_tailR', 'Head'); }
  if (CH.dad) K.dress.beard = attach('dad', 'dad_beard', 'Head');
  if (CH.mail) K.dress.bag = attach('mail', 'mail_bag', 'Torso');
  if (CH.dan) { K.maskO = attach('dan', 'gorilla_mask', 'Head'); K.maskG = attach('dan', 'gorilla_glasses', 'Head');
    K.danHair = []; CH.dan.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name)) K.danHair.push(n); }); }
  // ------------------------------------------------------------------------------------------- 4 SOCKS + sneakers on every leg
  const sockSrc = node('sock'), shoeSrc = node('sneaker');
  const paint = (o, map) => o.traverse(n => { if (!n.isMesh) return; const m = n.material; for (const [re, c] of map) if (re.test(m.name)) m.color.set(c); });
  const legBox = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrix); };
  const fitLeg = (o, ch, k) => { const b = legBox(ch, k), sz = b.getSize(v3()); o.position.set((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2); o.scale.set(sz.x, sz.y / 2, sz.z); ch.P[k].add(o); };
  K.socks = {}; K.shoeO = {};
  for (const ch of E.allChars) { if (!sockSrc || !ch.P.LegL || ch.o.reflOnly) continue; const hk = E.idHash(ch.id);
    const col = SOCKS[ch.id] || SOCK_PAL[hk % SOCK_PAL.length], shoe = SHOE_PAL[(hk >> 3) % SHOE_PAL.length];
    K.socks[ch.id] = []; K.shoeO[ch.id] = [];
    for (const k of ['LegL', 'LegR']) {
      const s = sockSrc.clone(true); s.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.castShadow = n.receiveShadow = true; if (n.geometry.attributes.color) n.material.vertexColors = true; } });
      paint(s, [[/sock_main/, col[0]], [/sock_cuff/, col[1]], [/sock_toe/, col[2]]]); fitLeg(s, ch, k); s.name = 'Sock17'; K.socks[ch.id].push(s);
      if (shoeSrc) { const z = shoeSrc.clone(true); z.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.castShadow = n.receiveShadow = true; if (n.geometry.attributes.color) n.material.vertexColors = true; } });
        paint(z, [[/canvas/, shoe]]); fitLeg(z, ch, k); z.visible = false; z.name = 'Shoe17'; K.shoeO[ch.id].push(z); } } }

  // ------------------------------------------------------------------------------------------- 5 pools: world props
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const cloneFix = src => { const o = src.clone(true); o.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.castShadow = n.receiveShadow = true; if (n.geometry.attributes.color) n.material.vertexColors = true; } }); return o; };
  const STUD = 0.407 * 1.2;   // world units per stud for a grown-up's props (the mailman's size)
  pool('pile', 2, () => { const g = new THREE.Group(); g.name = 'MailPile17'; const sp = node('sock_pair');
    if (sp) { const o = cloneFix(sp); paint(o, [[/sock_main/, SOCKS.mail[0]], [/sock_cuff/, SOCKS.mail[1]], [/sock_toe/, SOCKS.mail[2]]]); o.scale.setScalar(STUD); g.add(o); }
    if (K.mailCap) { const cap = new THREE.Mesh(K.mailCap.geometry, K.mailCap.material.clone()); cap.castShadow = true;
      // the cap mesh is in the head's frame (studs, y up): set down on the floor beside the socks, tipped a little
      cap.geometry.computeBoundingBox(); const b = cap.geometry.boundingBox, c = b.getCenter(v3());
      const holder = new THREE.Group(); cap.position.set(-c.x, -b.min.y, -c.z); holder.add(cap); holder.scale.setScalar(STUD * 1.0); holder.position.set(0.62 * STUD, 0, -0.1 * STUD); holder.rotation.set(0, 0.6, 0.0); g.add(holder); }
    return g; });
  pool('mask', 1, () => { const g = new THREE.Group(); g.name = 'MaskProp17'; const m = node('gorilla_mask'); if (m) { const o = cloneFix(m); o.position.set(0, -4.72, 0); const h = new THREE.Group(); h.add(o); h.scale.setScalar(0.407); g.add(h); g.userData.h = h; } return g; });

  // ------------------------------------------------------------------------------------------- 6 FINGERED HANDS (three.js)
  // A hand = palm (a rounded slab) + 4 fingers (2 capsule segments each) + a thumb, in the ARM JOINT's frame at the hand end
  // (studs: the end face centre is (+-0.5, -1.5, 0); the hand continues the arm (-Y), the palm faces the arm's front (-Z),
  // the thumb on the inner side). Skin from the avatar meta. Wrist [pitch, yaw, roll] turns the whole hand about the hand end.
  const SHAPES = { // per finger [index, middle, ring, pinky] curl (rad, both segments), spread; thumb { out, curl }
    open: { c: [0, 0, 0, 0], sp: 0.02, th: [0.15, 0.25] }, flat: { c: [0, 0, 0, 0], sp: 0.0, th: [0.0, 0.0] },
    five: { c: [0, 0, 0, 0], sp: 0.2, th: [1.0, 0.0] }, fist: { c: [1.5, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] },
    point: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, L: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [1.4, 0] },
    Y: { c: [1.55, 1.55, 1.55, 0], sp: 0.15, th: [1.3, 0] }, ily: { c: [0, 1.55, 1.55, 0], sp: 0.15, th: [1.3, 0] },
    claw: { c: [0.9, 0.95, 0.95, 0.9], sp: 0.2, th: [0.9, 0.7] }, cup: { c: [0.6, 0.65, 0.65, 0.6], sp: 0.05, th: [0.7, 0.4] },
    // (review 2) counting on the fingers: 1 = 'point'; two / three / four
    two: { c: [0, 0, 1.55, 1.5], sp: 0.14, th: [0.25, 1.1] }, three: { c: [0, 0, 0, 1.5], sp: 0.12, th: [0.25, 1.1] }, four: { c: [0, 0, 0, 0], sp: 0.12, th: [0.2, 1.25] } };
  const skinOf = ch => { const m = AVMETA[ch.o.av] || { skin: [0.9, 0.75, 0.6] }; return new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace); };
  const capG = new THREE.CapsuleGeometry(0.09, 0.2, 4, 10), capT = new THREE.CapsuleGeometry(0.1, 0.16, 4, 10);
  const palmG = (() => { const s = new THREE.Shape(), w = 0.36, h = 0.5, r = 0.12; s.moveTo(-w + r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, r); s.quadraticCurveTo(-w, 0, -w + r, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -0.11); g.rotateX(PI); return g; })();   // y 0 .. -0.5 down the arm
  const makeHand = (ch, side) => { const g = new THREE.Group(); g.name = 'Hand17' + side; const m = new THREE.MeshStandardMaterial({ color: skinOf(ch), roughness: 0.6 });
    const palm = new THREE.Mesh(palmG, m); palm.castShadow = true; g.add(palm);
    const fingers = []; for (let f = 0; f < 4; f++) { const base = new THREE.Group(); base.position.set((f - 1.5) * 0.17 * side, -0.52, 0); g.add(base);
      const len = [0.26, 0.29, 0.27, 0.21][f];
      const s1 = new THREE.Mesh(capG, m); s1.scale.set(1, len / 0.3, 1); s1.position.y = -len / 2; s1.castShadow = true; base.add(s1);
      const j2 = new THREE.Group(); j2.position.y = -len; base.add(j2); const s2 = new THREE.Mesh(capG, m); s2.scale.set(0.95, len * 0.85 / 0.3, 0.95); s2.position.y = -len * 0.42; s2.castShadow = true; j2.add(s2);
      fingers.push({ base, j2 }); }
    const tb = new THREE.Group(); tb.position.set(-0.3 * side, -0.4, -0.06); g.add(tb); const t1 = new THREE.Mesh(capT, m); t1.position.y = -0.14; t1.castShadow = true; tb.add(t1);
    const tj = new THREE.Group(); tj.position.y = -0.27; tb.add(tj); const t2 = new THREE.Mesh(capG, m); t2.scale.set(1, 0.7, 1); t2.position.y = -0.1; tj.add(t2);
    g.userData = { fingers, tb, tj, side }; g.visible = false; return g; };
  const shapeHand = (g, sh) => { const S = SHAPES[sh] || SHAPES.open, { fingers, tb, tj, side } = g.userData;
    // curl toward the palm (the arm's front, -Z): +X rotations; spread fans the index toward the thumb side
    fingers.forEach((f, i) => { const c = S.c[i]; f.base.rotation.set(c, 0, (i - 1.5) * S.sp * side); f.j2.rotation.set(c * 1.05, 0, 0); });
    // thumb: out = swung away to the inner side (about Z), curl = across the palm (+X)
    tb.rotation.set(0.15 + S.th[1] * 0.6, 0, -side * (0.12 + S.th[0] * 0.9)); tj.rotation.set(S.th[1], 0, 0); };
  K.handO = {};
  for (const id of ['dan', 'mia', 'mom', 'dad', 'mail', 't1', 't2', 't3', ...Array.from({ length: 12 }, (_, j) => 'v' + j)]) { const ch = CH[id]; if (!ch) continue;
    K.handO[id] = {};
    for (const [arm, side] of [['ArmL', -1], ['ArmR', 1]]) { const h = makeHand(ch, side); h.position.set(0.5 * side, -1.5 + 0.35, 0); ch.P[arm].add(h); K.handO[id][arm] = h; } }
  SET.hands = (id, L, R, o = {}) => { const hs = K.handO[id]; if (!hs) return; K.hands[id] = true;
    for (const [arm, sh, w] of [['ArmL', L, o.wL], ['ArmR', R, o.wR]]) { const h = hs[arm]; if (!sh) { h.visible = false; continue; } h.visible = true; shapeHand(h, sh);
      const [p, y, r] = w || [0, 0, 0]; h.rotation.set(p, y, r); } };
  // the hand's fingertip point (index tip) in world, after SET.hands
  SET.fingerTip = (id, arm = 'ArmR', f = 0) => { const h = K.handO[id][arm]; CH[id].g.updateMatrixWorld(true); const F = h.userData.fingers[f]; return F.j2.localToWorld(v3(0, -0.25, 0)); };

  // ------------------------------------------------------------------------------------------- 7 dressing switches
  SET.mask = (id, on) => { if (id !== 'dan') return; K.mask[id] = !!on; };
  SET.maskProp = (p, ry = 0, o = {}) => { const g = take('mask'); if (!g) return null; g.position.copy(p); g.rotation.set(o.hang ? 0 : -PI / 2 * 0.92, ry, 0); g.scale.setScalar(o.s ?? 1); return g; };
  SET.shoes = (id, on) => { K.shoes[id] = !!on; };
  SET.tint = (id, k) => { K.tint[id] = k; };
  SET.tails = (id, swing, o = {}) => { K.tails[id] = { swing, side: o.side ?? 0, fwd: o.fwd ?? 0 }; };
  SET.mailPile = (p, ry = 0, o = {}) => { const g = take('pile'); if (!g) return null; g.position.copy(p); g.rotation.set(0, ry, 0); g.scale.setScalar(o.s ?? 1); return g; };
  const RED = new THREE.Color(1.0, 0.45, 0.4), PURPLE = new THREE.Color(0.62, 0.42, 1.0), _c = new THREE.Color();
  const applyDress = () => {
    // mask: on = mask + glasses shown, his hair hidden
    if (K.maskO) { const on = !!K.mask.dan; K.maskO.visible = on; if (K.maskG) K.maskG.visible = on; for (const n of K.danHair) n.visible = !on; }
    for (const [id, list] of Object.entries(K.socks)) { const sh = !!K.shoes[id]; for (const s of list) s.visible = !sh; for (const z of K.shoeO[id] || []) z.visible = sh; }
    for (const id of Object.keys(CH)) { const ch = CH[id]; const k = K.tint[id]; if (k === undefined || !ch.P.HeadMesh) continue; const m = ch.P.HeadMesh.material;
      if (k <= 0.5) _c.setRGB(1, 1, 1).lerp(RED, k / 0.5); else _c.copy(RED).lerp(PURPLE, (k - 0.5) / 0.5); m.color.copy(_c); }
    for (const [id, tl] of Object.entries(K.tails)) if (id === 'mia' && K.tailL) for (const [o, s] of [[K.tailL, -1], [K.tailR, 1]]) {
      // swing up = about the head's Z (outward-up) for each side + a little forward / back
      o.quaternion.copy(o.userData.q0).multiply(_q.setFromEuler(_e.set(tl.fwd, 0, s * tl.swing + tl.side))); } };
  K.undress = () => { if (K.maskO) { K.maskO.visible = false; if (K.maskG) K.maskG.visible = false; for (const n of K.danHair) n.visible = true; }
    for (const [id, list] of Object.entries(K.socks)) { for (const s of list) s.visible = true; for (const z of K.shoeO[id] || []) z.visible = false; }
    for (const id of Object.keys(K.tint)) { const ch = CH[id]; if (ch && ch.P.HeadMesh) ch.P.HeadMesh.material.color.set(0xffffff); }
    for (const id of Object.keys(K.hands)) { const hs = K.handO[id]; if (hs) for (const h of Object.values(hs)) h.visible = false; }
    if (K.tailL) { K.tailL.quaternion.copy(K.tailL.userData.q0); K.tailR.quaternion.copy(K.tailR.userData.q0); }
    K.mask = {}; K.shoes = {}; K.tint = {}; K.hands = {}; K.tails = {}; };
  K.applyDress = applyDress;
  SET.dressNow = applyDress;   // a shot that reads world positions of the dressing mid-frame can apply the switches early

  // ------------------------------------------------------------------------------------------- 8 geometry helpers
  const armSph = (id, k) => SET.armSph(id, k);
  const mouthPt = id => { const ch = CH[id], hm = ch.P.HeadMesh; ch.g.updateMatrixWorld(true); return { p: hm.localToWorld(v3(0, -0.3, -0.62)), f: v3(0, 0, -1).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion())).normalize() }; };
  SET.mouth17 = mouthPt;
  // the point on the ray M + a f (a >= amin) exactly an arm's length L from the shoulder O (null if none)
  const onRay = (O, L, M, f, amin = 0) => { const D = M.clone().sub(O), b = D.dot(f), c = D.lengthSq() - L * L, disc = b * b - c; if (disc < 0) return null;
    const r = Math.sqrt(disc), a1 = -b - r, a2 = -b + r; const a = a1 >= amin ? a1 : a2 >= amin ? a2 : null; return a === null ? null : M.clone().addScaledVector(f, a); };
  SET.onRay = onRay;
  // the hand end at the ray point (exact contact) or, out of reach, as close as the arm gets; returns { X, err }
  const handAt = (id, arm, M, f, amin = 0) => { const { O, Lh } = armSph(id, arm), X = onRay(O, Lh * 0.995, M, f, amin) || M.clone().addScaledVector(f, amin);
    let h = SET.reach2(id, arm, X), tg = X.clone();
    // reach2 aims the block's line; side raises shift the joint (SET.aim): walk the aim point until the hand end sits on X
    for (let n = 0; n < 6 && h.distanceTo(X) > 0.004; n++) { tg.add(X.clone().sub(h)); h = SET.reach2(id, arm, tg); }
    return { X, h, err: h.distanceTo(X) }; };
  SET.handAt = handAt;
  const ground = (id, o) => { if (o.gy !== null) SET.groundFeet(id, GY(o)); };
  const still = (id, p, ry, t, o, face) => E.S(id, p, ry, { t, face: o.face ?? face, calm: true, nostance: true, headY: o.headY, headX: o.headX });

  // ------------------------------------------------------------------------------------------- 9 HICCUPS
  SET.hicK = dt => dt < 0 ? 0 : Math.sin(Math.min(1, dt / 0.07) * PI / 2) * Math.exp(-Math.max(0, dt - 0.07) / 0.13);
  SET.hicDt = (times, t) => { let best = -1e9; for (const x of times || []) if (x <= t + 0.03 && x > best) best = x; return t - best; };
  const tailBounce = dt => dt < 0 || dt > 2 ? 0 : 0.55 * Math.exp(-dt / 0.32) * Math.sin(Math.min(dt / 0.06, PI / 2) + dt * 17);
  SET.hiccup = (id, dt, o = {}) => { const ch = CH[id], k = SET.hicK(dt) * (o.amp ?? 1); if (k > 0.001) {
      const sh = 0.16 * k;
      for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { rotJ(ch, arm, 0.12 * k, 0, s * 0.32 * k); ch.P[arm].position.y += sh; }
      ch.P.Head.position.y += sh * 0.6; rotJ(ch, 'Head', 0.3 * k); rotJ(ch, 'Torso', 0.1 * k);
      rotJ(ch, 'LegL', -0.06 * k, 0, -0.05 * k); rotJ(ch, 'LegR', 0.04 * k, 0, 0.05 * k);
      ch.g.updateMatrixWorld(true); ch.g.position.y += (o.hop ?? 0.035) * SET.bodyH(id) * k; }
    if (dt > -0.02 && dt < 0.45) ch.setFace(o.face ?? 'hic');
    if (id === 'mia') SET.tails('mia', tailBounce(dt) * (o.amp ?? 1));
    return k; };
  SET.hicStand = (id, p, ry, t, hics, o = {}) => { const ch = still(id, p, ry, t, o, 'scared'); ground(id, o); const dt = SET.hicDt(hics, t); SET.hiccup(id, dt, o); return ch; };

  // ------------------------------------------------------------------------------------------- 10 GULP / HOLD BREATH / BURST / GIGGLE
  SET.gulp = (id, p, ry, k, t, o = {}) => { const ch = still(id, p, ry, t, o, k > 0.7 ? 'puff' : 'normal'); ground(id, o);
    rotJ(ch, 'Head', 0.38 * sm(0.5, 1, k)); rotJ(ch, 'Torso', 0.06 * sm(0.5, 1, k)); ch.g.updateMatrixWorld(true);
    const m = mouthPt(id), sc = ch.sc, rt = rightOf(ry), upW = v3(0, 1, 0), kk = sm(0, 1, k);
    // the glass (0.2 tall): low in front of the tummy (k 0) .. its rim on the lips, tipped toward her (k 1)
    const tip = 0.95 * sm(0.55, 1, k);
    const q = new THREE.Quaternion().setFromAxisAngle(rt, -tip).multiply(new THREE.Quaternion().setFromAxisAngle(upW, ry));
    const axis = upW.clone().applyQuaternion(new THREE.Quaternion().setFromAxisAngle(rt, -tip));
    const atHi = m.p.clone().addScaledVector(m.f, 0.07 * sc).addScaledVector(axis, -0.2 * sc * 0.6).addScaledVector(rt, 0.02 * sc);
    const atLo = m.p.clone().addScaledVector(m.f, 0.75 * sc).addScaledVector(upW, -1.25 * sc).addScaledVector(rt, 0.25 * sc);
    const at = atLo.lerp(atHi, kk);
    // the hand end against the glass's right side (the arm solved onto the ray out of the glass to the right)
    const hh = handAt(id, 'ArmR', at.clone().addScaledVector(axis, 0.09 * sc), rt.clone().multiplyScalar(0.8).addScaledVector(m.f, 0.2).normalize(), 0.08 * sc);
    SET.aim(id, 'ArmL', 0.15, 0, -0.08);
    ch.g.updateMatrixWorld(true); const hand = SET.hand(id, 'ArmR'), dir = rt.clone();
    if (o.glass) { o.glass.position.copy(at); o.glass.quaternion.copy(q); o.glass.updateMatrixWorld(true); }
    return { hand, at, q, dir, ch }; };
  SET.holdBreath = (id, p, ry, k, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? 0.3, o, 'puff'); ch.setFace(o.face ?? 'puff'); ground(id, o);
    const tr = (0.01 + 0.035 * k) * Math.sin(t * 37 + 1.3) + 0.02 * k * Math.sin(t * 23);
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { SET.aim(id, arm, 0.05 + tr, 0, s * (0.06 + 0.06 * k)); ch.P[arm].position.y += 0.08 + 0.06 * k; }
    ch.P.Head.position.y += 0.04 + 0.04 * k; rotJ(ch, 'Head', 0.05 + 0.04 * k + tr * 0.5, 0, tr * 0.6); rotJ(ch, 'Torso', 0.03 * k);
    SET.hands(id, 'fist', 'fist'); SET.tint(id, k); if (id === 'mia') SET.tails('mia', 0.04 * Math.sin(t * 37) * k);
    return ch; };
  SET.burst = (id, p, ry, dt, t, o = {}) => { if (dt < 0) return SET.holdBreath(id, p, ry, o.k ?? 1, t, o);
    const ch = still(id, p, ry, t, o, 'burst'); ground(id, o);
    const k = dt < 0.09 ? Math.sin(dt / 0.09 * PI / 2) : Math.exp(-(dt - 0.09) / 0.32), set = sm(0.3, 1.0, dt);
    // (review 2) arms fling UP and out (a V over the shoulders), not straight out to the sides (read as a T-pose)
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { SET.aim(id, arm, 0.35 * k, 0, s * (2.2 * k + 0.08)); ch.P[arm].position.y += 0.15 * k; }
    rotJ(ch, 'Head', 0.45 * k); rotJ(ch, 'Torso', 0.18 * k); SET.aim(id, 'LegL', -0.05 * k, 0, -0.16 * k); SET.aim(id, 'LegR', 0.05 * k, 0, 0.16 * k);
    ch.g.updateMatrixWorld(true); ch.g.position.y += 0.08 * SET.bodyH(id) * Math.max(0, Math.sin(Math.min(1, dt / 0.3) * PI));
    ch.setFace(dt < 0.7 ? 'burst' : (o.after ?? 'scared')); SET.hands(id, 'five', 'five'); SET.tint(id, (o.k ?? 1) * (1 - sm(0, 0.6, dt)));
    if (id === 'mia') SET.tails('mia', 1.1 * k + tailBounce(dt) * set);
    return ch; };
  SET.giggle = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'giggle'); ch.setFace(o.face ?? 'giggle'); ground(id, o);
    const dt = SET.hicDt(o.gigs, t), g = dt >= 0 && dt < 0.8 ? Math.exp(-dt / 0.25) * Math.abs(Math.sin(dt * 28)) : 0;
    rotJ(ch, 'Torso', -0.06 - 0.06 * g, 0, 0.05 * g * Math.sin(dt * 31)); rotJ(ch, 'Head', 0.1 + 0.12 * g, 0.3, 0.1);
    ch.g.position.y += 0.012 * SET.bodyH(id) * g;
    ch.g.updateMatrixWorld(true); const m = mouthPt(id), sc = ch.sc;
    // right hand over the mouth (flat, fingers across), the left arm across the tummy
    const r = handAt(id, 'ArmR', m.p.clone().addScaledVector(v3(0, 1, 0), -0.12 * sc), m.f.clone().addScaledVector(v3(0, -1, 0), 0.9).normalize(), 0.1 * sc);
    const tum = ch.P.Torso.localToWorld(v3(0.2, -0.4, -0.6)); SET.reach2(id, 'ArmL', tum);
    if (id === 'mia') SET.tails('mia', 0.12 * g * Math.sin(dt * 20));
    return { ch, err: r.err }; };

  // (review 2) Daniel counting the seconds on his fingers (line 13): the right forearm up in front of his chest, the fingers
  // up one by one (o.n fixed, else 1 + one more every o.per (0.85 s) from o.t0 (shot clock), max 5), the head tipped to the hand
  const COUNT = ['point', 'point', 'two', 'three', 'four', 'five'];
  SET.countFingers = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, o.face ?? 'brave'); ground(id, o);
    const n = Math.max(1, Math.min(5, o.n ?? 1 + Math.floor(Math.max(0, t - (o.t0 ?? 0)) / (o.per ?? 0.85))));
    SET.aim(id, 'ArmR', 1.3, 0, -0.38); SET.aim(id, 'ArmL', 0.12, 0, -0.06);
    SET.hands(id, null, COUNT[n], { wR: [0, PI, 0] }); rotJ(ch, 'Head', -0.18, -0.15, 0); return { ch, n }; };

  // ------------------------------------------------------------------------------------------- 11 THE FOOT CATCH
  SET.footCatch = (id, p, ry, k, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? 0.2, o, k > 0.6 ? 'gasp' : 'fright'); const gy = GY(o);
    const wob = Math.sin(t * 5.3) * 0.05 + Math.sin(t * 8.9 + 1) * 0.025, a = sm(0, 1, k);
    // the standing (left) leg straight, the right leg swung forward until its lowest corner is o.lift over the ground
    SET.aim(id, 'LegL', -0.04 * a, 0, -0.03); tilt(ch, ry, -0.08 * a + wob * a * 0.4, wob * a * 0.6);
    // (review 2) balancing arms out LOW and a little forward, uneven (straight out level read as a T-pose)
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) SET.aim(id, arm, (s < 0 ? 0.55 : 0.3) * a, 0, s * ((s < 0 ? 1.1 : 0.8) * a + 0.05) + wob * a * s);
    rotJ(ch, 'Head', -0.35 * a);   // looking down at the foot
    // (review 2) the toe a few cm higher (0.1): the swing is then ~0.8 rad, so the sock's instep (the leg's front face) tips up enough
    // for the glass to sit ON it (at 0.025 the face was near vertical and the glass stood on the tiles beside the toe)
    const lift = (o.lift ?? 0.1);
    // put the standing foot on the ground first (the right leg straight down), then swing the right leg up
    SET.aim(id, 'LegR', 0, 0, 0.03); SET.groundFeet(id, gy);
    const lowR = () => { ch.g.updateMatrixWorld(true); const m = partMesh(ch, 'LegR'); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; let lo = Infinity;
      for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) { const w = m.localToWorld(v3(x, b.min.y, z)); lo = Math.min(lo, w.y - gy(w.x, w.z)); } return lo; };
    let lo = 0.05, hi = 1.2; for (let n = 0; n < 18; n++) { const mid = (lo + hi) / 2; SET.aim(id, 'LegR', mid, 0, 0.03); if (lowR() < lift) lo = mid; else hi = mid; }
    const th = hi * a; SET.aim(id, 'LegR', th, 0, 0.03); ch.g.updateMatrixWorld(true);
    // the top of the foot: the leg's front face near the sole (sock toe), its normal = the leg's front (tilted up by the swing)
    const m = partMesh(ch, 'LegR'); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox, cx = (b.min.x + b.max.x) / 2;
    // the glass stands ON the instep: the point on the front face just above the toe, its up = that face's normal (q: the glass's
    // world orientation for it). The world's SET.kitchen.glass takes K.footQ (a fn(t) or a Quaternion) for the 'foot' state
    const nq = m.getWorldQuaternion(new THREE.Quaternion()), up = v3(0, 0, -1).applyQuaternion(nq).normalize();
    const top = m.localToWorld(v3(cx, b.min.y + (b.max.y - b.min.y) * 0.16, b.min.z)).addScaledVector(up, 0.004);
    const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), up);
    return { ch, top, up, q, th }; };

  // ------------------------------------------------------------------------------------------- 12 HAND OVER MOUTH / FRONT CARRY
  SET.mouthCover = (big, arm, small, o = {}) => { const m = mouthPt(small), sc = CH[small].sc; const r = handAt(big, arm, m.p.clone().add(v3(0, 0.02 * sc, 0)), m.f, o.amin ?? 0.06 * sc);
    return r.err; };
  SET.frontCarry = (carrier, rider, p, ry, dist, t, o = {}) => {
    const c = SET.run(carrier, p, ry, dist, t, { amp: o.walk ? 0.6 : 0.7, walk: o.walk, lean: 0.08, face: o.face ?? 'brave', gy: o.gy });
    const C = CH[carrier], R = CH[rider], f = fwdOf(ry), rt = rightOf(ry); C.g.updateMatrixWorld(true);
    const tq = C.P.Torso.getWorldQuaternion(new THREE.Quaternion()), tj = C.P.Torso.getWorldPosition(v3());
    const fr = v3(0, 0, -1).applyQuaternion(tq), up = v3(0, 1, 0).applyQuaternion(tq), sd = v3(1, 0, 0).applyQuaternion(tq);
    // she faces forward, her back against his chest, sitting on his left forearm: thighs forward, shins hanging
    E.S(rider, v3(0, 0, 0), 0, { t: t + 1.3, face: o.riderFace ?? 'scared', calm: true, nostance: true });
    R.g.rotation.set(0, 0, 0); R.g.quaternion.copy(tq);
    SET.aim(rider, 'LegL', 1.35, 0, -0.1); SET.aim(rider, 'LegR', 1.35, 0, 0.1); SET.aim(rider, 'ArmL', 0.55, 0, -0.08); SET.aim(rider, 'ArmR', 0.3, 0, 0.25);
    const u0 = C.sc;
    const put = (gap, upv, xv) => { R.g.position.set(0, 0, 0); R.g.updateMatrixWorld(true); const rtj = R.P.Torso.getWorldPosition(v3());
      R.g.position.copy(tj.clone().addScaledVector(fr, 0.5 * C.sc + 0.5 * R.sc + gap).addScaledVector(up, upv * u0).addScaledVector(sd, xv * u0).sub(rtj)); R.g.updateMatrixWorld(true); };
    const settle = (upv, xv) => { let gap = 0; put(gap, upv, xv);
      for (let n = 0; n < 20; n++) { const cl2 = SET.clash(carrier, rider, { tol: 0.005, pa: ['Torso', 'Head', 'LegL', 'LegR'], pb: ['Torso', 'Head', 'LegL', 'LegR'] }); if (!cl2.length) break; gap += 0.025; put(gap, upv, xv); }
      return gap; };
    // where she sits (height, side) is searched so that his right hand can reach her mouth (o.mouth) with the least push-out
    const mouthErr = () => { const m = mouthPt(rider), sc = R.sc, f2 = m.f.clone().multiplyScalar(0.55).addScaledVector(rt, 0.85).normalize(), { O, Lh } = armSph(carrier, 'ArmR');
      const X = onRay(O, Lh * 0.995, m.p.clone().addScaledVector(m.f, 0.04 * sc), f2, 0.12 * sc); return X ? 0 : O.distanceTo(m.p) - Lh; };
    let best = null;
    if (o.mouth && o.up === undefined) { for (let upv = -0.25; upv <= 1.51; upv += 0.25) for (let xv = -0.5; xv <= 1.51; xv += 0.25) { const gp = settle(upv, xv), e = mouthErr(), sc2 = e * 3 + gp;
        if (!best || sc2 < best.s) best = { s: sc2, upv, xv, e }; } }
    const UPV = best ? best.upv : (o.up ?? 0.75), XV = best ? best.xv : (o.x ?? -0.6);
    const gap = settle(UPV, XV);
    const bob = Math.sin(dist / 0.55) * 0.012; R.g.position.y += bob; R.g.updateMatrixWorld(true);
    // his left forearm under her bottom
    { const lb = partMesh(R, 'LegL'), lr = partMesh(R, 'LegR'); lb.geometry.computeBoundingBox(); const b = lb.geometry.boundingBox;
      // under both thighs, a hand's width out from her hips: the forearm across under her lap
      const A1 = lb.localToWorld(v3((b.min.x + b.max.x) / 2, b.max.y - (b.max.y - b.min.y) * 0.45, b.max.z + 0.02)), A2 = lr.localToWorld(v3((b.min.x + b.max.x) / 2, b.max.y - (b.max.y - b.min.y) * 0.45, b.max.z + 0.02));
      const under = A1.lerp(A2, 0.7).addScaledVector(up, -0.06 * C.sc); SET.reach2(carrier, 'ArmL', under); }
    let err = 0; if (o.mouth) { const m = mouthPt(rider), sc = R.sc, f2 = m.f.clone().multiplyScalar(0.55).addScaledVector(rt, 0.85).normalize();
      err = handAt(carrier, 'ArmR', m.p.clone().addScaledVector(m.f, 0.04 * sc), f2, 0.12 * sc).err; } else SET.reach2(carrier, 'ArmR', R.P.Torso.localToWorld(v3(-1.3, -0.6, 0.1)));
    if (o.check && 0) console.warn('frontCarry dbg', JSON.stringify({ rf: v3(0, 0, -1).applyQuaternion(R.g.quaternion).toArray().map(x => +x.toFixed(2)), cf: fr.toArray().map(x => +x.toFixed(2)), rp: R.g.position.clone().sub(C.g.position).toArray().map(x => +x.toFixed(2)) }));
    return { c, r: R, gap, err, seat: [UPV, XV], clash: o.check ? SET.clash(carrier, rider, { tol: 0.01 }) : null }; };

  // ------------------------------------------------------------------------------------------- 12b PIGGYBACK ARMS (review 2)
  // Mia's arms ROUND HIS NECK (down over his shoulders, crossing on his chest) instead of #15's arms stuck forward past his
  // head (from the front they read as two horns, from the side her near arm hid his face). SET.NECK = the aim; every #17
  // piggyback (piggyRun, climbOut, freeze, crank riders) uses it; o.ax / o.az override.
  const NECK = SET.NECK = { ax: 1.15, az: 0.3 };
  // her arms must not sink into his chest / head: opened out a little (az) and raised (ax) until clear (<= 1 cm)
  const ride = SET.ride17 = (id, r, t, o = {}) => { let ax = o.ax ?? NECK.ax, az = o.az ?? NECK.az, rr = null;
    for (let n = 0; n < 8; n++) { rr = SET.ridePiggy(id, r, t, { ...o, ax, az }); if (!SET.clash(id, r, { tol: 0.01, pa: ['Torso', 'Head'], pb: ['ArmL', 'ArmR'] }).length) break; az -= 0.07; ax += 0.05; }
    return rr; };
  SET.piggyRun = (carrier, rider, p, ry, dist, t, o = {}) => {
    const c = SET.run(carrier, p, ry, dist, t, { amp: o.amp ?? 0.85, lean: o.lean ?? 0.25, face: o.face ?? 'normal', gy: o.gy, walk: o.walk });
    const r = ride(carrier, rider, t, { face: o.riderFace ?? 'happy', ax: o.ax ?? NECK.ax, az: o.az ?? NECK.az, lx: 0.3, lz: 0.3, up: o.up ?? 0.3 });
    const R = CH[rider]; R.g.updateMatrixWorld(true);
    for (const [arm, leg] of [['ArmL', 'LegL'], ['ArmR', 'LegR']]) if (!(o.mouth && arm === 'ArmR')) SET.reach2(carrier, arm, R.P[leg].localToWorld(v3(0, -1.6, 0)));
    // o.mouth (line 25 'I clamped my hand over Mia's mouth'): his right hand up over his right shoulder, flat over her mouth (her face
    // is over that shoulder): the arm comes up from below her chin (it covers mouth + chin, not her eyes); the left hand still
    // hooks under her knee
    let err = 0; if (o.mouth) { const m = mouthPt(rider); err = handAt(carrier, 'ArmR', m.p.clone().add(v3(0, -0.06 * R.sc, 0)), m.f.clone().multiplyScalar(0.55).add(v3(0, -0.85, 0)).normalize(), o.amin ?? 0.05 * R.sc).err; SET.hands(carrier, null, 'flat'); }
    return { c, r, err, clash: o.check ? SET.clash(carrier, rider, { tol: 0.01 }) : null }; };

  // ------------------------------------------------------------------------------------------- 13 CLIMB OUT OF THE WINDOW
  SET.climbOut = (id, sill, out, k, t, o = {}) => { const ch = CH[id], d = out.clone().setY(0).normalize(), ry = ryFacing(d), sc = ch.sc / 0.407, gyIn = GY(o), gyOut = o.gyOut || gyIn;
    const a = sm(0, 0.35, k), b = sm(0.35, 0.6, k), c = sm(0.6, 1, k);
    let c0;
    if (k < 0.35) {   // stepping up: standing at the sill, the right leg lifted over it, hands on the sill
      const p = sill.clone().addScaledVector(d, -0.75 * sc); p.y = gyIn(p.x, p.z);
      c0 = E.S(id, p, ry, { t, face: o.face ?? 'brave', calm: true, nostance: true }); SET.groundFeet(id, gyIn);
      SET.aim(id, 'LegR', 1.45 * a, 0, 0.05); tilt(c0, ry, 0.35 * a); SET.groundFeet(id, gyIn);
    } else if (k < 0.6) {   // sitting on the sill, legs going out
      c0 = SET.sitOn(id, sill.clone().addScaledVector(d, 0.05 * sc), ry, t, { face: o.face ?? 'brave' });
      SET.aim(id, 'LegL', 1.45 * b + 0.3 * (1 - b), 0, -0.05); SET.aim(id, 'LegR', 1.45, 0, 0.05);
    } else {   // sliding off onto the roof outside
      const p0 = sill.clone().addScaledVector(d, 0.05 * sc), p1 = sill.clone().addScaledVector(d, 0.85 * sc); p1.y = gyOut(p1.x, p1.z);
      if (c < 0.5) { c0 = SET.sitOn(id, p0.clone().addScaledVector(d, 0.35 * sc * c), ry, t, { face: o.face ?? 'brave' }); const kk = c / 0.5; SET.aim(id, 'LegL', 1.45 * (1 - kk), 0, -0.05); SET.aim(id, 'LegR', 1.45 * (1 - kk), 0, 0.05);
        const y0 = c0.g.position.y; SET.groundFeet(id, gyOut); const yg = c0.g.position.y; c0.g.position.y = Math.max(yg, y0 - (y0 - yg) * kk); }
      else { c0 = E.S(id, p1, ry, { t, face: o.face ?? 'brave', calm: true, nostance: true }); tilt(c0, ry, 0.18 * (1 - sm(0.5, 1, c))); SET.groundFeet(id, gyOut); }
    }
    // hands on the sill (both, either side) while inside / sitting
    if (k < 0.8) { ch.g.updateMatrixWorld(true); const r = rightOf(ry), w = (k < 0.35 ? 0.8 : 1.15) * sc;
      for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) SET.reach2(id, arm, sill.clone().addScaledVector(r, s * w).addScaledVector(d, k < 0.35 ? -0.1 * sc : 0.05 * sc)); }
    if (o.rider) ride(id, o.rider, t, { face: o.riderFace ?? 'scared' });
    return c0; };

  // ------------------------------------------------------------------------------------------- 14 FREEZE (not breathing)
  SET.freeze = (id, p, ry, t, o = {}) => { const ch = E.S(id, p, ry, { t: o.t0 ?? 0.25, face: o.face ?? 'huge', calm: true, nostance: true, headY: o.headY, headX: o.headX });
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { SET.aim(id, arm, 0.02, 0, s * 0.02); ch.P[arm].position.y += 0.06; }
    SET.aim(id, 'LegL', 0, 0, -0.01); SET.aim(id, 'LegR', 0, 0, 0.01); tilt(ch, ry, 0);
    const tr = 0.006 * Math.sin(t * 41); rotJ(ch, 'Head', tr, 0, 0); ground(id, o);
    if (o.rider) { const r = ride(id, o.rider, o.t0 ?? 0.25, { face: o.riderFace ?? 'huge' }); for (const k of ['ArmL', 'ArmR', 'LegL', 'LegR']) CH[o.rider].P[k].rotation.x += 0; }
    return ch; };

  // ------------------------------------------------------------------------------------------- 14b LEAN OVER THE RIM (review 2)
  // line 29 'Mia hiccupped one last time down the well': standing at the ring (feet at p, facing its centre c = the rim-top
  // centre, world), bent over it (o.th, default: bent until the head is over the inner edge of the rim, max 1.1), both hands on
  // the rim top either side, looking down the hole; hiccups at o.hics (SET.hiccup on top, its hop off). o.R = the rim's outer
  // radius (0.84). Returns { ch, th, err (hands off the rim) }
  SET.leanOver = (id, p, c, t, o = {}) => { const d = c.clone().sub(p).setY(0).normalize(), ry = ryFacing(d), R = o.R ?? 0.84, gy = GY(o);
    const place = th => { const c0 = still(id, p, ry, o.t0 ?? 0.3, o, o.face ?? 'scared'); tilt(c0, ry, 0); SET.bend(id, th); SET.groundFeet(id, gy); return c0; };
    const over = th => { place(th); CH[id].g.updateMatrixWorld(true); const h = CH[id].P.HeadMesh.getWorldPosition(v3()); return h.clone().setY(0).distanceTo(c.clone().setY(0)) - (R - 0.22); };
    let th = o.th; if (th === undefined) { let lo = 0, hi = 1.1; if (over(hi) > 0) th = hi; else { for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (over(m) > 0) lo = m; else hi = m; } th = hi; } }
    const ch = place(th); rotJ(ch, 'Head', -0.25);
    const rt = rightOf(ry); let err = 0;
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { const P = c.clone().addScaledVector(d, -Math.cos(0.75) * (R - 0.12)).addScaledVector(rt, s * Math.sin(0.75) * (R - 0.12)); P.y = c.y + 0.02;
      const h = SET.reach2(id, arm, P); err = Math.max(err, h.distanceTo(P)); }
    SET.hands(id, 'flat', 'flat');
    if (o.hics) SET.hiccup(id, SET.hicDt(o.hics, t), { hop: 0, ...o.hic });
    return { ch, th, err }; };

  // ------------------------------------------------------------------------------------------- 15 THE SCREW HANDLE / THE LID
  SET.crankA = (t0, t, turns = 1, dur = 1.2) => -2 * PI * turns * sm(0, 1, (t - t0) / dur);
  SET.crank = (id, c, ry, A, t, o = {}) => { const ch = CH[id], r = (o.r ?? 0.28), gy = GY(o), f = fwdOf(ry), sc = ch.sc / 0.407;
    const end = (a) => c.clone().add(v3(Math.cos(a) * r, 0, Math.sin(a) * r));
    const p = c.clone().addScaledVector(f, -(o.d ?? 0.9) * ch.sc / 0.407 * 0.407 * 2.0); p.y = gy(p.x, p.z);
    const place = th => { const c0 = E.S(id, p, ry, { t: o.t0 ?? t, face: o.face ?? 'brave', calm: true, nostance: true }); tilt(c0, ry, 0); SET.bend(id, th); SET.groundFeet(id, gy); return c0; };
    const E1 = end(A), E2 = end(A + PI);
    // bend th so the right shoulder is exactly an arm's length from the bar end (bisection; out of range: the nearest)
    const fd = th => { place(th); const { O, Lh } = armSph(id, 'ArmR'); return O.distanceTo(E1) - Lh * 0.995; };
    let lo = 0, hi = 1.1, flo = fd(lo), th = 0;
    if (flo > 0) { for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (fd(m) > 0) lo = m; else hi = m; } th = hi; }
    const c0 = place(th); rotJ(c0, 'Head', -0.3);
    SET.reach2(id, 'ArmR', E1);
    if (o.both) SET.reach2(id, 'ArmL', E2);
    else if (o.leftOn) SET.reach2(id, 'ArmL', o.leftOn);
    else SET.aim(id, 'ArmL', 0.2, 0, -0.1);
    if (o.strain) SET.tired && SET.tired(id, o.strain, t);
    if (o.rider) ride(id, o.rider, t, { face: o.riderFace ?? 'scared' });
    ch.g.updateMatrixWorld(true);
    return { ch: c0, bend: th, err: SET.hand(id, 'ArmR').distanceTo(E1), end: E1 }; };
  SET.slamLid = (id, lid, ry, k, t, o = {}) => { const ch = CH[id], R = lid.R ?? 0.84, f = fwdOf(ry), rt = rightOf(ry), gy = GY(o), sc = ch.sc / 0.407;
    // the lid: held up in front (centre at o.up over the rim, tipped toward him), SLAM at k 0.62 (eased in: it drops fast)
    const drop = k < 0.45 ? 0 : k < 0.62 ? ((k - 0.45) / 0.17) ** 2 : 1, hold = 1 - drop;
    const C = lid.c.clone().add(v3(0, (o.up ?? 0.75) * hold, 0)).addScaledVector(f, -0.2 * hold);
    const q = new THREE.Quaternion().setFromAxisAngle(rt, -0.45 * hold);
    const n = v3(0, 1, 0).applyQuaternion(q);
    // the near rim points at +-50 deg from his side: hands there
    const P = s => C.clone().add(v3().copy(f).multiplyScalar(-Math.cos(0.87)).addScaledVector(rt, s * Math.sin(0.87)).applyQuaternion(new THREE.Quaternion()).multiplyScalar(R)).addScaledVector(n, 0.03);
    const HL = P(-1), HR = P(1), M = HL.clone().lerp(HR, 0.5);
    // stand behind the near rim; bend so both hands are at arm's length (bisection on the bend)
    const p = lid.c.clone().addScaledVector(f, -(R + 0.55 * ch.sc / 0.407 * 0.407 * 1.6)); p.y = gy(p.x, p.z);
    const place = th => { const c0 = E.S(id, p, ry, { t: o.t0 ?? t, face: o.face ?? (k > 0.55 && k < 0.9 ? 'scream' : 'brave'), calm: true, nostance: true }); tilt(c0, ry, 0); SET.bend(id, th); SET.groundFeet(id, gy); return c0; };
    const fd = th => { place(th); const { O, Lh } = armSph(id, 'ArmR'); return O.distanceTo(HR) - Lh * 0.995; };
    let lo = 0, hi = 1.2, th = 0; if (fd(0) > 0) { for (let j = 0; j < 16; j++) { const m = (lo + hi) / 2; if (fd(m) > 0) lo = m; else hi = m; } th = hi; }
    place(th); SET.reach2(id, 'ArmL', HL); SET.reach2(id, 'ArmR', HR); SET.hands(id, 'cup', 'cup');
    // the lid's pose: centre C, tipped by q (the origin of the Lid node = its centre on the rim)
    return { p: C, q, hands: [HL, HR], bend: th }; };

  // ------------------------------------------------------------------------------------------- 16 THE GORILLA MASK JUMP
  SET.maskJump = (id, A, B, k, t, o = {}) => { SET.mask(id, true); const ch = CH[id], d = B.clone().sub(A).setY(0), ry = d.lengthSq() > 1e-6 ? ryFacing(d) : (o.ry ?? 0), gy = GY(o);
    const kk = cl(k / 0.75), land = sm(0.75, 0.9, k), roar = sm(0.8, 1, k);
    let c0;
    if (k < 0.75) { c0 = SET.leap(id, A, B, kk, t, { h: o.h ?? 0.45, face: 'scream' }); if (kk < 0.12) { c0.g.position.copy(A); SET.groundFeet(id, gy); } }
    else { c0 = E.S(id, B, ry, { t, face: 'scream', calm: true, nostance: true }); tilt(c0, ry, 0.12 * (1 - roar) + 0.05);
      SET.aim(id, 'LegL', 0.1, 0, -0.22 * (0.5 + 0.5 * land)); SET.aim(id, 'LegR', -0.08, 0, 0.22 * (0.5 + 0.5 * land)); SET.groundFeet(id, gy); }
    const up = k < 0.75 ? sm(0.1, 0.5, kk) : 1, sh = 0.06 * Math.sin(t * 19) * roar;
    SET.aim(id, 'ArmL', 2.5 * up + 0.3 * (1 - up), 0, -(0.45 + sh)); SET.aim(id, 'ArmR', 2.5 * up + 0.3 * (1 - up), 0, 0.45 + sh);
    rotJ(c0, 'Head', 0.15 * roar); SET.hands(id, 'claw', 'claw', { wL: [-0.5, 0, 0], wR: [-0.5, 0, 0] });
    return c0; };

  // ------------------------------------------------------------------------------------------- 17 SIGN LANGUAGE
  // a sign: arm aims [x, z] for L and R (null = hanging), hand shapes, wrists, + a motion fn(u 0..1 cycle) -> deltas
  const SIGNS = {
    hello: { R: [2.55, 0.35], hR: 'open', wR: [0, PI, 0], m: u => ({ Rz: 0.18 * Math.sin(u * 2 * PI) }) },
    you: { R: [1.45, -0.12], hR: 'point', wR: [0.3, 0, 0], m: u => ({ Rx: 0.05 * Math.sin(u * 2 * PI) }) },
    good: { R: [2.05, -0.55], hR: 'flat', wR: [0.2, PI, 0], m: u => ({ Rx: -0.4 * sm(0, 1, u) }) },
    yes: { R: [1.5, -0.2], hR: 'fist', wR: [0, 0, 0], m: u => ({ wRx: 0.45 * Math.max(0, Math.sin(u * 4 * PI)) }) },
    no: { R: [1.6, -0.25], hR: 'cup', wR: [0, PI / 2, 0], m: u => ({ wRx: 0.4 * Math.max(0, Math.sin(u * 4 * PI)) }) },
    quiet: { L: [1.75, 0.38], R: [1.75, -0.38], hL: 'flat', hR: 'flat', wL: [0, 0, 0.3], wR: [0, 0, -0.3], m: u => ({ Lx: -0.6 * sm(0, 1, u), Rx: -0.6 * sm(0, 1, u) }) },
    scared: { L: [1.3, 0.42], R: [1.3, -0.42], hL: 'fist', hR: 'fist', wL: [0, 0, 0], wR: [0, 0, 0], m: u => ({ open: u > 0.35, Lz: -0.12 * sm(0.35, 0.5, u), Rz: 0.12 * sm(0.35, 0.5, u) }) },
    fine: { R: [1.05, -0.6], hR: 'five', wR: [0.4, PI / 2, 0], m: u => ({ Rx: 0.25 * sm(0, 0.5, u) - 0.25 * sm(0.5, 1, u) }) },
    socks: { L: [0.95, 0.3], R: [0.95, -0.3], hL: 'point', hR: 'point', wL: [0.9, 0, 0], wR: [0.9, 0, 0], m: u => ({ Lx: 0.15 * Math.sin(u * 4 * PI), Rx: -0.15 * Math.sin(u * 4 * PI) }) },
    sleep: { R: [2.35, -0.5], hR: 'five', wR: [0, PI, 0], m: u => ({ Rx: -0.35 * sm(0, 1, u), shut: u > 0.6 }) },
    bread: { L: [1.4, 0.35], R: [1.35, -0.2], hL: 'flat', hR: 'flat', wL: [0, PI / 2, 0], wR: [0, PI / 2, 0], m: u => ({ Rx: -0.15 * Math.abs(Math.sin(u * 3 * PI)) }) },
    thanks: { R: [2.15, -0.5], hR: 'flat', wR: [0.2, PI, 0], m: u => ({ Rx: -0.6 * sm(0, 1, u) }) },
  };
  const WORDS = Object.keys(SIGNS);
  // arm aims are in each arm's own convention (SET.aim: x > 0 forward; ArmR z > 0 / ArmL z < 0 out to the side, the other sign
  // across the body)
  const poseSign = (id, s, u, mix = 1) => { const m = s.m ? s.m(u) : {}; const ch = CH[id];
    for (const [arm, key, sg] of [['ArmL', 'L', -1], ['ArmR', 'R', 1]]) { const a = s[key];
      const ax = a ? a[0] + (m[key + 'x'] || 0) : 0.05, az = a ? a[1] + (m[key + 'z'] || 0) : sg * 0.06;
      SET.aim(id, arm, ax, 0, az); }
    const hL = s.hL ? (m.open && s.hL === 'fist' ? 'five' : s.hL) : null, hR = s.hR ? (m.open && s.hR === 'fist' ? 'five' : s.hR) : null;
    const wL = s.wL ? [s.wL[0] + (m.wLx || 0), s.wL[1], s.wL[2]] : undefined, wR = s.wR ? [s.wR[0] + (m.wRx || 0), s.wR[1], s.wR[2]] : undefined;
    SET.hands(id, hL, hR, { wL, wR }); if (m.shut) ch.setFace('closed'); };
  SET.SIGNS = SIGNS;
  SET.sign = (id, p, ry, word, t, o = {}) => { const ch = still(id, p, ry, t, o, o.face ?? 'normal'); ground(id, o); const s = SIGNS[word] || SIGNS.hello;
    const per = o.per ?? 0.9, u = ((t / per) % 1 + 1) % 1, k = o.k ?? 1;
    poseSign(id, s, u, k); rotJ(ch, 'Head', 0.06 * Math.sin(t * 2.2), 0, 0); return ch; };
  SET.signTalk = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, o.face ?? 'happy'); ground(id, o);
    const per = o.per ?? 0.6, hk = E.idHash(id), list = o.words || [0, 1, 2, 3, 4, 5].map(j => WORDS[(hk * 7 + j * 5) % WORDS.length]);
    const x = t / per + (o.ph ?? (hk % 7) * 0.37), n = Math.floor(x), u = x - n, w0 = list[((n % list.length) + list.length) % list.length], w1 = list[(((n + 1) % list.length) + list.length) % list.length];
    // ease from this sign's last pose into the next one over the last 20 % of the slot (the next sign's hand shapes win)
    const grab = () => ['ArmL', 'ArmR'].map(a => [ch.P[a].quaternion.clone(), ch.P[a].position.clone()]);
    poseSign(id, SIGNS[w0], u, 1);
    if (u > 0.8) { const A = grab(); poseSign(id, SIGNS[w1], 0, 1); const B = grab(), w = sm(0.8, 1, u);
      ['ArmL', 'ArmR'].forEach((a, j) => { ch.P[a].quaternion.copy(A[j][0]).slerp(B[j][0], w); ch.P[a].position.copy(A[j][1]).lerp(B[j][1], w); }); }
    rotJ(ch, 'Head', 0.08 * Math.sin(t * 3.1 + hk), 0.1 * Math.sin(t * 0.9 + hk), 0); return ch; };
  SET.shush = (id, p, ry, t, o = {}) => { const ch = o.walk ? SET.tiptoe(id, p, ry, o.dist ?? 0, t, o) : still(id, p, ry, t, o, 'whisper'); ch.setFace(o.face ?? 'whisper'); if (!o.walk) ground(id, o);
    ch.g.updateMatrixWorld(true); const m = mouthPt(id), sc = ch.sc, up = v3(0, 1, 0);
    // the wrist below + in front of the mouth so that the 'point' finger, held upright, touches the lips
    const W = m.p.clone().addScaledVector(up, -1.02 * sc);
    const r = handAt(id, 'ArmR', W, m.f, 0.25 * sc);
    // the hand upright in the world (fingers up, palm toward the face): its wrist rotation relative to the arm joint
    ch.g.updateMatrixWorld(true); const J = ch.P.ArmR, qJ = J.getWorldQuaternion(new THREE.Quaternion()), want = new THREE.Quaternion().setFromUnitVectors(v3(0, -1, 0), up);
    const yaw = new THREE.Quaternion().setFromAxisAngle(up, ryFacing(m.f) + PI); want.premultiply(yaw);
    const loc = qJ.clone().invert().multiply(want); const eu = new THREE.Euler().setFromQuaternion(loc);
    SET.hands(id, null, 'point', { wR: [eu.x, eu.y, eu.z] }); SET.aim(id, 'ArmL', 0.1, 0, -0.08);
    return { ch, err: r.err }; };

  // ------------------------------------------------------------------------------------------- 18 THE SNEEZE / TIPTOE
  SET.bigSneeze = (id, p, ry, dt, t, o = {}) => { const ch = still(id, p, ry, t, o, 'normal'); ground(id, o);
    const wind = sm(-0.9, -0.08, dt) * (1 - sm(-0.06, 0.02, dt)), snap = sm(-0.04, 0.05, dt) * (1 - sm(0.2, 0.9, dt));
    rotJ(ch, 'Head', 0.45 * wind - 0.5 * snap); rotJ(ch, 'Torso', 0.14 * wind);
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) SET.aim(id, arm, 0.45 * wind + 0.9 * snap, 0, s * (0.15 * wind + 0.25 * snap));
    SET.bend(id, 0.42 * snap); SET.groundFeet(id, GY(o));
    ch.setFace(dt < -0.06 && dt > -0.95 ? 'presneeze' : dt >= -0.06 && dt < 0.4 ? 'sneeze' : (o.after ?? 'normal'));
    return { ch, nose: SET.nose(id), k: snap }; };
  SET.tiptoe = (id, p, ry, dist, t, o = {}) => { const ch = E.S(id, p, ry, { t, walk: 0, dist: dist * 1.6, amp: 0.55, sneak: true, face: o.face ?? 'worried', calm: true, nostance: true });
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) SET.aim(id, arm, 0.95 + 0.06 * Math.sin(dist * 6), 0, s * 0.22);
    tilt(ch, ry, 0.14); rotJ(ch, 'Head', -0.15); if (o.gy !== null) SET.groundFeet(id, GY(o)); SET.hands(id, 'cup', 'cup'); return ch; };

  // ------------------------------------------------------------------------------------------- 19 reset
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; } K.used[name] = 0; }
    K.undress(); };
  K.reset();
  console.warn('cast17 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'dad', 'mom', 'mail'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))), 'socks', Object.keys(K.socks).length, 'hands', Object.keys(K.handO).length);
  return K;
}

export function castReset17(E) { castReset15(E); if (K && K.reset) K.reset(); }
// after the shot: the per-frame dressing switches are applied (mask, shoes, tint, tails), then cast15's after
export function castAfter17(E) { if (K && K.applyDress) K.applyDress(); castAfter15(E); }
