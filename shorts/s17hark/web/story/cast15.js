// s15 "Never Stop Running": THE CAST (cast part). Extends cast14.js (which extends cast12.js castSetup): who is who, Grandpa
// (new), the baker (new), Daniel's RED-TINTED lenses, the crowd's variety + sizes, and the pose helpers docs/STAGING.md needs.
// sets.js: cast(E) calls cast15(E) INSTEAD of cast14(E) (cast15 creates gpa + baker, then calls cast14, then extends);
// reset(E, t, i) calls castReset15(E) FIRST (instead of castReset14); after(E, t, i) calls castAfter15(E) (instead of castAfter14).
// Everything is a pure function of t (and of E.T, the story time): pools are handed out in call order inside one frame and taken
// back by castReset15() before the next; nothing is carried frame to frame.
//
// WHO (ids)  avatar                                                                                       body height
//   dan      Daniel, the narrator: av2_daniel, GLASSES on every face, blue hoodie. His lenses are TINTED RED by the dust       1.95
//            until line 39 'glasses' (+0.15 s), clear after [s17: OFF, clear on every frame: see tClear] (automatic from E.T; SET.lens(k) overrides for THIS frame: 1 red ..
//            0 clear, any value between = the wipe).
//   mia      Mia, his little sister: av2_sophie x 0.76 (+ the r8 hair fix)                                                     1.58
//   dad      Dad: av2_dad (hat / satchel hidden). #15: NOT the baker: no apron, no flour, his own brows (castReset15 turns   2.45
//            cast14's #14 dressing off every frame). Sad / worried / shock faces; 'happy' (the smile) only from line 40.
//   gpa      GRANDPA (new): av_crowd_20's R6 body re-dressed: a dusty brown tweed coat + trousers (texture recoloured from      2.27
//            the avatar's own, dust speckle + patches), its curly hair turned WHITE, the round glasses removed, a full white
//            beard + moustache + bushy white brows (bpy src/models/t15_gpa.py -> assets/t15_gpa.glb, parented to the head),
//            white painted brows + wrinkles on every face, a ragged red neck scarf, the BREAD BAG on a strap (o: SET.gpaBag),
//            the WALKING STICK (assets/t15_stick.glb, in his right hand: SET.limp / SET.stickAt). Raspy face: SET.rasp.
//            THE DARK SHAPE: SET.darkShape('gpa', k) (+ the hood + blanket cloak, assets/t15_cloak.glb): everything a dark
//            red-black, NO face drawn, the hood over the white hair. Use it for every cloud shot before line 24 'Grandpa'.
//   baker    the baker (new): av_lunchlady (the white chef's jacket + toque), SET.throwBread                                   2.3
//   t1..t6, v0..v35   the townspeople (cast14 TOWN + town14v VILLAGERS): 34 grown-ups / 8 kids. cast15 sets the villagers'
//            heights (grown-ups 1.12-1.25 x Daniel, kids 0.82-0.95 x Daniel), re-tints the three t1-t3 doubles of v0 / v1 / v4
//            (they were twins) and takes the chef's toque off v16 (only the baker wears one). KIDS15 / ADULTS15 list them.
//
// FACES (names as cast12 / cast14 / the engine; Daniel's glasses + red lenses are automatic):
//   Daniel  scared 'fright' | 'scared', shouting 'scream', determined 'brave', crying-happy 'cry_smile', 'tears', 'happy', 'proud'
//   Mia     scared 'scared' | 'terror', 'happy', 'laugh', 'tears'      Dad  'sad', 'worried', 'shock', smiling 'happy' (L40+)
//   Grandpa 'tired', 'happy', 'sad', 'worried' + SET.rasp (the raspy talk: mouth on the words, a hoarse squeeze between)
//   whistle 'puff' (cheeks blown) / 'gasp'
//
// POSE HELPERS (call every frame from a shot; pure in t / k / dt; gy = the ground height function (x, z) -> y: default the
// road land (m15/motion15.js ground); pass o.gy for a roof, a deck, a test floor). Every helper puts the feet ON gy
// (SET.groundFeet: the lowest sole touches, none sinks), returns the character (or a small result object).
//   SET.run(id, p, ry, dist, t, o)          the R6 run cycle locked to dist (ground covered), arm swing, lean o.lean (0.12),
//                                           o.amp (1), o.face, o.headY / o.headX, o.back (0..1 a look back over the shoulder),
//                                           o.bread ('ArmR' | 'ArmL': a loaf in that hand), o.sleep (eyes shut, head lolling),
//                                           o.walk (the walk clip instead)
//   SET.eatRun(id, p, ry, dist, t, o)       running and biting a loaf (right hand to the mouth every o.per 1.7 s, 'chew')
//   SET.pushBar(id, grip, fwd, t, o)        pushing a house: leaning o.lean (0.42) into the bar, legs driving (run clip on
//                                           o.dist), BOTH hands on the bar (grip = the bar point in front of his chest; o.axis
//                                           the bar's direction, o.spread hand spacing); o.still: standing at the bar
//                                           (o.lean 0.1). Returns { ch, hands, err (hand-to-bar distance, world) }
//   SET.carrySleep(carrier, kid, p, ry, dist, t, o)  the carrier runs (o.walk: walks) with a sleeping kid in his arms
//                                           (cradled across his forearms, head on his left, 'sleep'); o.kidScale (0.72)
//   SET.sleepSit(id, seat, ry, t, o)        asleep sitting (a cart, a porch rocker): slumped, head lolled, 'sleep'
//   SET.piggyRun(carrier, rider, p, ry, dist, t, o)  running with the rider piggyback: seated on his back, arms round his
//                                           neck, his arms back under her knees. Returns { c, r, clash }
//   SET.fallen(id, p, ry, k, t, o)          k 0 standing .. 1 down on hands + feet (the trip's landing), pitched forward over
//                                           the feet point p; o.face. SET.trip(id, p, ry, dt, t, o) drives it: dt = time since
//                                           the foot hit the rock (dt < 0: running), o.dist, o.slide (how far he skids, 0.8)
//   SET.flyOff(id, c, t, o)                 airborne off a back (cast12 tumble: arms flailing), body centre c, o.spin
//   SET.rollDown(id, P, dir, ang, t, o)     Mia's tumble down the hill: tucked in a ball, rolled about the axis across dir by
//                                           ang (rad), her lowest point ON the ground at P (no part below it)
//   SET.whistle(id, p, ry, t, o)            the right hand's fingertips at the lips (exactly touching, no hand in the face),
//                                           head up a little, 'puff' while blowing; o.blow (0..1, default 1), o.walk
//   SET.limp(id, p, ry, dist, t, o)         GRANDPA's limp: the walk clip at a hobble, the left knee stiff, hunched, the STICK
//                                           in his right hand planted on the ground ahead every step (tip on gy, the knob in
//                                           his fist); o.hold ('mia': her hand in his left), o.face. Returns { ch, tip, grip }
//   SET.limpTo(id, A, B, k, t, o)           the same along A -> B (k 0..1, o.speed 1.1 u/s)
//   SET.stickAt(id, tip, o)                 the stick in the right hand, its tip at tip (world): the arm solved so the knob is
//                                           in the fist (for standing / kneeling Grandpa)
//   SET.handInHand(big, bigArm, small, smallArm)  after both are posed: their hands meet (the two arms solved to one point)
//   SET.climb(id, foot, top, ry, u, t, o)   on a ladder from foot (its base centre) to top, facing ry (toward the ladder), u 0..1
//   SET.mantle(id, edge, dir, k, t, o)      over an eave onto a roof: k 0 hanging at the edge .. 1 standing on the roof at
//                                           edge + dir * 0.7 (o.gy the roof height)
//   SET.leap(id, A, B, k, t, o)             a jump from A to B (feet points), apex o.h (1.2) above the higher end, legs tucked,
//                                           arms flung out; lands in a crouch
//   SET.armsOut(id, p, ry, t, o)            the block: arms straight out to the sides, braced, 'scream' (o.k 0..1, o.crouch)
//   SET.stopDead(id, p, ry, dt, t, o)       a runner stopping: dt since the stop, a sway forward then upright, o.face 'shock'
//   SET.kneel(id, p, ry, k, t, o)           down on both knees (k 0..1: legs fold back, the body lowers onto the shins),
//                                           o.arms 'open' (out for a hug) | 'down' | 'face' (hands to the face)
//   SET.hugKneel(big, small, p, ry, t, o)   big kneeling, small standing in his arms (arms round his neck). { clash }
//   SET.hugAdults(a, b, p, ry, t, o)        two grown-ups in a hug (arms round each other's backs). { clash }
//   SET.throwBread(id, p, ry, k, t, o)      the baker's overarm throw (k 0..1: wind up, release at 0.55, follow through), the
//                                           loaf in hand until release. Returns { release, vel } (world point / velocity)
//   SET.flyingLoaf(p0, v, dt, o)            a loaf in flight from p0 with velocity v after dt s (gravity, tumbling)
//   SET.catchBread(id, p, ry, k, t, o)      both hands up to catch, the loaf in them at k >= 1
//   SET.rasp(id, t, o)                      the raspy talking face on the current line's words (Grandpa: 'talk' on the
//                                           syllables, 'tired' squeezed between); o.base face
//   SET.darkShape(id, k) / SET.cloak(id, on)  the dark-shape silhouette / the cloak (THIS frame)
//   SET.lens(k)                             Daniel's lens tint for THIS frame (1 red, 0 clear)
//   SET.groundFeet(id, gy) / SET.groundAll(id, gy)  lift / drop so the lowest sole (any part) touches gy
import { cast14, castReset14, castAfter14 } from './cast14.js';
import { ground as roadGround } from './m15/motion15.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const GPA_AV = 'av_crowd_20', BAKER_AV = 'av_lunchlady';
const KID_AV = /crowd_(00|01|11|12|14|16|18|21|23|30|31)$/;
const GLB = {};
await Promise.all(['t15_gpa', 't15_cloak', 't15_stick'].map(async n => {
  try { GLB[n] = await new GLTFLoader().loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('cast15: no ' + n); } }));
// #15 faces (src/faces_r15.py): the round sad with SAD brows (Dad's 'sad': the stock one reads angry), the hurt look
const FACES15 = ['r15_sadbrow', 'r15_hurt'], IMGS = {};
await Promise.all([...FACES15, ...FACES15.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast15: face not loaded', n); } }));
let K = null;

export function cast15(E) {
  const { THREE, PI, v3, CH, SET, AVMETA, makeChar } = E;
  // ------------------------------------------------------------------------------------------- 1 the new people (before cast14)
  const mk = (id, av, h, skin) => { const m0 = AVMETA[av]; AVMETA[av] = { ...(m0 || { skin: [0.9, 0.75, 0.6] }), height: h, ...(skin ? { skin } : {}) };
    const ch = makeChar(id, { av }); if (m0) AVMETA[av] = m0; else delete AVMETA[av]; return ch; };
  if (!CH.gpa) mk('gpa', GPA_AV, 1.12, [0.93, 0.79, 0.68]);
  if (!CH.baker) mk('baker', BAKER_AV, 1.12);
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  cast14(E);
  // short names for the #15 faces (Daniel gets the glasses version)
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => { if (k === 'sadbrow' || k === 'hurt') k = 'f_' + (ch.o.glasses ? 'dg_' : '') + 'r15_' + k; inner(k); }; }
  K = { E, pools: {}, used: {}, lensK: 1, lensSet: null, dark: {}, cloak: {}, matC0: new Map() };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const H = (a, b) => E.hash(a, b);
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const world = E.world, OFF = v3(0, -500, 0);

  // ------------------------------------------------------------------------------------------- 2 sizes (villagers) + variety
  const bodyH = id => { const ch = CH[id]; const g = ch.g, p0 = g.position.clone(), q0 = g.quaternion.clone(), s0 = g.scale.clone(); g.position.set(0, 0, 0); g.quaternion.identity(); g.scale.setScalar(1);
    const keep = {}; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { keep[k] = [ch.P[k].quaternion.clone(), ch.P[k].position.clone()]; ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); }
    g.updateMatrixWorld(true); const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
    const top = wb(partMesh(ch, 'Head')).max.y, bot = Math.min(wb(partMesh(ch, 'LegL')).min.y, wb(partMesh(ch, 'LegR')).min.y);
    for (const k of Object.keys(keep)) { ch.P[k].quaternion.copy(keep[k][0]); ch.P[k].position.copy(keep[k][1]); }
    g.position.copy(p0); g.quaternion.copy(q0); g.scale.copy(s0); g.updateMatrixWorld(true); return top - bot; };
  const BH = {}; SET.bodyH = id => BH[id] ?? (BH[id] = bodyH(id));
  const DH = SET.bodyH('dan');
  const setH = (id, h) => { const ch = CH[id]; if (!ch) return; const inner = ch.g.children[0]; inner.scale.multiplyScalar(h / bodyH(id)); ch.sc = inner.scale.x; BH[id] = bodyH(id); };
  const vil = Object.keys(CH).filter(id => /^v\d+$/.test(id));
  for (const id of vil) { const k = +id.slice(1), kid = KID_AV.test(CH[id].o.av || ''); setH(id, DH * (kid ? 0.82 + 0.13 * H(k, 951) : 1.12 + 0.13 * H(k, 952))); }
  setH('gpa', DH * 1.16); setH('baker', DH * 1.2);
  E.KIDS15 = Object.keys(CH).filter(id => /^(v\d+|t[1-6])$/.test(id) && KID_AV.test(CH[id].o.av || ''));
  E.ADULTS15 = Object.keys(CH).filter(id => /^(v\d+|t[1-6])$/.test(id) && !E.KIDS15.includes(id));
  // the t1-t3 doubles: their clothes tinted (the body material only; skin parts of the atlas keep their colour roughly)
  const tint = (id, c) => { const ch = CH[id]; if (!ch) return; ch.g.traverse(n => { if (!n.isMesh || n === ch.P.HeadMesh) return; if (/Accessory/i.test(n.name)) { n.material.color.multiply(new THREE.Color(c)); return; } n.material.color.set(c); }); };
  tint('t1', 0xb8d0ff); tint('t2', 0xffd2a8); tint('t3', 0xc6f0c0);
  const hideAcc = (id, re) => { const ch = CH[id]; if (ch) ch.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && re.test(n.name)) n.visible = false; }); };
  { const acc = []; CH.v16 && CH.v16.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name)) acc.push(n.name); }); console.warn('cast15 v16/baker accessories', acc.join(' | ')); }
  hideAcc('v16', /hat|chef|toque|cap/i);

  // ------------------------------------------------------------------------------------------- 3 GRANDPA's dressing
  const G = CH.gpa;
  const canvasOf = (img, w, h) => { const c = document.createElement('canvas'); c.width = w || img.width; c.height = h || img.height; const g = c.getContext('2d'); g.drawImage(img, 0, 0, c.width, c.height); return { c, g }; };
  const texFrom = (c, like) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = like ? like.flipY : false; t.anisotropy = 4; if (like) { t.wrapS = like.wrapS; t.wrapT = like.wrapT; } t.needsUpdate = true; return t; };
  const rgb2hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
    if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; };
  const vnz = (x, y, s) => { const f = q => q - Math.floor(q), hs = (i, j) => f(Math.sin(i * 127.1 + j * 311.7 + s * 17.3) * 43758.5453);
    const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, A = a * a * (3 - 2 * a), B = b * b * (3 - 2 * b);
    return (hs(i, j) * (1 - A) + hs(i + 1, j) * A) * (1 - B) + (hs(i, j + 1) * (1 - A) + hs(i + 1, j + 1) * A) * B; };
  if (G) {
    G.g.traverse(n => { if (!n.isMesh) return;
      if (/glasses/i.test(n.name)) { n.visible = false; return; }
      const m = n.material, map = m.map;
      if (n === G.P.HeadMesh || !map || !map.image) return;
      if (/Accessory/i.test(n.name)) {   // the curly hair -> white (keep its shading)
        const { c, g } = canvasOf(map.image); const D = g.getImageData(0, 0, c.width, c.height), px = D.data;
        for (let i = 0; i < px.length; i += 4) { const L = (px[i] + px[i + 1] + px[i + 2]) / 3; const w = 236 - (236 - L) * 0.42;
          px[i] = Math.min(255, w * 1.0); px[i + 1] = Math.min(255, w * 0.99); px[i + 2] = Math.min(255, w * 0.955); }
        g.putImageData(D, 0, 0); m.map = texFrom(c, map); m.color.set(0xffffff); m.needsUpdate = true; return; }
      // the body atlas: purple -> a warm brown tweed, black -> a dark brown vest, skin kept; then dust
      const { c, g } = canvasOf(map.image); const W = c.width, Hh = c.height, D = g.getImageData(0, 0, W, Hh), px = D.data;
      for (let y = 0; y < Hh; y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, r = px[i], gg = px[i + 1], b = px[i + 2];
        const [h, s, v] = rgb2hsv(r, gg, b);
        const skin = h > 12 && h < 45 && s > 0.15 && s < 0.6 && v > 0.62;
        const tw = 0.9 + 0.12 * vnz(x * 0.9, y * 0.9, 1) + 0.08 * ((x + y) % 4 < 2 ? 1 : 0);   // tweed grain
        const dust = vnz(x / 40, y / 40, 2), spk = vnz(x * 0.7, y * 0.7, 3) > 0.82 ? 1 : 0;
        let o;
        if (skin) o = [r, gg, b];
        else if (v < 0.22) { const k = (0.55 + 2.2 * v) * tw; o = [92 * k, 70 * k, 52 * k]; }                    // the vest / dark parts
        else { const k = (0.45 + 0.75 * v) * tw; o = [142 * k, 104 * k, 70 * k]; }                               // the coat + trousers
        if (!skin) { const d = 0.22 * sm(0.45, 0.8, dust) + 0.18 * spk; o = o.map((q, j) => q + ([200, 168, 132][j] - q) * d); }
        px[i] = Math.min(255, o[0]); px[i + 1] = Math.min(255, o[1]); px[i + 2] = Math.min(255, o[2]); }
      g.putImageData(D, 0, 0);
      // patches: two darker sewn squares with stitches (elbow / knee spots of the atlas: anywhere on the cloth is fine)
      for (const [px0, py0, w, h] of [[300, 120, 46, 40], [700, 420, 40, 44], [520, 200, 36, 30]]) {
        g.fillStyle = 'rgba(70,52,38,0.75)'; g.fillRect(px0, py0, w, h); g.strokeStyle = 'rgba(220,200,170,0.7)'; g.setLineDash([3, 3]); g.lineWidth = 1.5; g.strokeRect(px0 + 2, py0 + 2, w - 4, h - 4); g.setLineDash([]); }
      m.map = texFrom(c, map); m.color.set(0xffffff); m.needsUpdate = true; });
    // the bpy parts in the avatar's rest space -> parented to the head / torso joint with the rest transform
    const inner = G.g.children[0]; G.g.updateMatrixWorld(true);
    const attach = (src, joint) => { const o = src.clone(true); const J = G.P[joint];
      const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
      o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true; } }); return o; };
    K.gpaParts = {};
    const gp = GLB.t15_gpa && GLB.t15_gpa.scene;
    if (gp) for (const [name, joint] of [['gpa_beard', 'Head'], ['gpa_stache', 'Head'], ['gpa_brows', 'Head'], ['gpa_bag', 'Torso'], ['gpa_scarf', 'Torso']]) {
      const src = gp.getObjectByName(name); if (src) K.gpaParts[name] = attach(src, joint); }
    const cl = GLB.t15_cloak && GLB.t15_cloak.scene;
    if (cl) for (const [name, joint] of [['cloak_hood', 'Head'], ['cloak_cape', 'Torso']]) { const src = cl.getObjectByName(name); if (src) { const o = attach(src, joint); o.visible = false; K.gpaParts[name] = o; } }
  }
  SET.gpaBag = on => { if (K.gpaParts && K.gpaParts.gpa_bag) K.gpaParts.gpa_bag.visible = !!on; };
  // the baker: a flour dusting on the jacket is in the avatar already; nothing to add

  // ------------------------------------------------------------------------------------------- 4 HEAD TEXTURE post-process
  // (as cast14's brows: the head map is replaced by a processed canvas copy; the copy keeps the source's flipY)
  const REV = new WeakMap(), CACHE = new Map();
  const LC = [[85.5, 120], [169.5, 120]];
  const proc = {
    // Daniel's lenses: every near-white pixel inside each lens circle tinted red (k), the pupils / rims kept, a glint
    lens: (g, k) => { const D = g.getImageData(0, 0, 256, 256), px = D.data;
      for (const [cx, cy] of LC) for (let y = Math.floor(cy - 33); y <= cy + 33; y++) for (let x = Math.floor(cx - 33); x <= cx + 33; x++) {
        const r2 = (x - cx) ** 2 + (y - cy) ** 2; if (r2 > 33 * 33) continue; const i = (y * 256 + x) * 4, r = px[i], gg = px[i + 1], b = px[i + 2];
        const mn = Math.min(r, gg, b), mx = Math.max(r, gg, b); if (mn < 150 || mx - mn > 60) continue;   // only the white of the lens
        const v = (y - (cy - 30)) / 60, T = [238 - 30 * v, 104 - 22 * v, 88 - 16 * v], w = k * sm(140, 200, mn);
        px[i] = r + (T[0] - r) * w; px[i + 1] = gg + (T[1] - gg) * w; px[i + 2] = b + (T[2] - b) * w; }
      g.putImageData(D, 0, 0);
      g.save(); g.globalAlpha = 0.55 * k; g.strokeStyle = '#fff4ee'; g.lineCap = 'round'; g.lineWidth = 4;
      for (const [cx, cy] of LC) { g.beginPath(); g.arc(cx, cy, 24, PI * 1.08, PI * 1.38); g.stroke(); }
      g.restore(); },
    // Grandpa: white bushy brows over the drawn ones, wrinkles (forehead, eye corners, under-eye bags), a little dust
    old: g => { const D = g.getImageData(0, 0, 256, 256), px = D.data;
      const sk = [px[(20 * 256 + 128) * 4], px[(20 * 256 + 128) * 4 + 1], px[(20 * 256 + 128) * 4 + 2]], skL = (sk[0] + sk[1] + sk[2]) / 3;
      for (let y = 22; y <= 90; y++) for (let x = 30; x <= 226; x++) { const i = (y * 256 + x) * 4, L = (px[i] + px[i + 1] + px[i + 2]) / 3;
        if (L < skL - 50 && !(px[i + 2] > px[i] + 25) && !((x - 85.5) ** 2 + (y - 120) ** 2 < 39 * 39) && !((x - 169.5) ** 2 + (y - 120) ** 2 < 39 * 39)) {
          px[i] = 236; px[i + 1] = 233; px[i + 2] = 226; } }
      g.putImageData(D, 0, 0);
      g.save(); g.lineCap = 'round'; g.strokeStyle = 'rgba(110,70,50,0.32)'; g.lineWidth = 2;
      for (const [y, a] of [[34, 0.9], [42, 1.0], [50, 0.8]]) { g.beginPath(); g.moveTo(92, y + 2); g.quadraticCurveTo(128, y - 4 * a, 164, y + 2); g.stroke(); }
      for (const s of [-1, 1]) { const cx = 128 + s * 86; for (const d of [-7, 0, 7]) { g.beginPath(); g.moveTo(cx, 120 + d); g.lineTo(cx + s * 12, 117 + d * 1.5); g.stroke(); } }
      g.strokeStyle = 'rgba(120,80,60,0.28)'; for (const cx of [85.5, 169.5]) { g.beginPath(); g.arc(cx, 150, 22, PI * 0.15, PI * 0.85); g.stroke(); }
      g.fillStyle = 'rgba(170,120,90,0.16)'; for (let n = 0; n < 40; n++) { g.beginPath(); g.arc(30 + H(n, 5) * 196, 20 + H(n, 6) * 220, 1 + 2.5 * H(n, 7), 0, 2 * PI); g.fill(); }
      g.restore(); },
  };
  const modeOf = ch => ch.id === 'dan' ? (() => { const k = K.lensSet ?? K.lensK; const q = Math.round(Math.max(0, Math.min(1, k)) * 8) / 8; return q > 0 ? 'lens' + q : null; })()
    : ch.id === 'gpa' ? 'old' : null;
  const apply = ch => { const mat = ch.P.HeadMesh.material, cur = mat.map; if (!cur) return; const src = REV.get(cur) || cur, mode = modeOf(ch);
    if (!mode) { if (cur !== src) { mat.map = src; mat.needsUpdate = true; } return; }
    if (!src.image) return;
    const key = src.uuid + '|' + mode; let tx = CACHE.get(key);
    if (!tx) { const { c, g } = canvasOf(src.image, 256, 256); if (mode.startsWith('lens')) proc.lens(g, +mode.slice(4)); else proc[mode](g); tx = texFrom(c, src); REV.set(tx, src); CACHE.set(key, tx); }
    if (cur !== tx) { mat.map = tx; mat.needsUpdate = true; } };
  for (const id of ['dan', 'gpa']) { const ch = CH[id]; if (!ch) continue; const inner = ch.setFace; ch.setFace = k => { inner(k); apply(ch); }; apply(ch); }
  if (CH.dad) { const inner = CH.dad.setFace; CH.dad.setFace = k => inner(k === 'sad' ? 'f_r15_sadbrow' : k); }
  SET.lens = k => { K.lensSet = k; if (CH.dan) apply(CH.dan); };
  // s17: NO red lenses in #17 (Daniel's lenses clear on every frame; #15 cleared them at line 39 'glasses', which #17 does not
  // have: the old rule left them red for the whole film). SET.lens(k) still overrides one frame if a shot ever wants it.
  const tClear = -1e9;
  K.lensAuto = () => { K.lensK = E.T < tClear ? 1 : 0; };

  // ------------------------------------------------------------------------------------------- 5 the dark shape + cloak
  const matsOf = ch => { const out = []; ch.g.traverse(n => { if (n.isMesh && n.material) out.push(n); }); return out; };
  const DARK = new THREE.Color(0x1c0c0a);
  SET.cloak = (id, on) => { K.cloak[id] = !!on; if (id === 'gpa' && K.gpaParts) for (const n of ['cloak_hood', 'cloak_cape']) if (K.gpaParts[n]) K.gpaParts[n].visible = !!on; };
  SET.darkShape = (id, k = 1) => { const ch = CH[id]; if (!ch) return; K.dark[id] = k; SET.cloak(id, k > 0.01);
    for (const n of matsOf(ch)) { const m = n.material; if (!K.matC0.has(m)) K.matC0.set(m, { c: m.color.clone(), e: m.emissive ? m.emissive.clone() : null, map: m.map });
      const c0 = K.matC0.get(m); m.color.copy(c0.c).lerp(DARK, k); if (m.emissive) m.emissive.copy(c0.e).multiplyScalar(1 - k); }
    // no face on the shape: the head drawn as plain dark skin (the map off)
    const hm = ch.P.HeadMesh.material; if (k > 0.5) { if (hm.map) { K.faceMap = K.faceMap || new Map(); K.faceMap.set(id, hm.map); hm.map = null; hm.needsUpdate = true; } }
    // rv2: a stick already placed this frame (SET.limp before SET.darkShape) goes dark too (r1: a lit pink stick on the black shape)
    if (id === 'gpa' && K.pools.stick) for (let n = 0; n < (K.used.stick || 0); n++) K.pools.stick[n].traverse(q => { if (!q.isMesh) return; const m = q.material; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(DARK, k); }); };
  const undoDark = () => { for (const [id, k] of Object.entries(K.dark)) { const ch = CH[id]; if (!ch || !k) continue;
      for (const n of matsOf(ch)) { const m = n.material, c0 = K.matC0.get(m); if (!c0) continue; m.color.copy(c0.c); if (m.emissive && c0.e) m.emissive.copy(c0.e); }
      const hm = ch.P.HeadMesh.material; if (K.faceMap && K.faceMap.has(id)) { hm.map = K.faceMap.get(id); K.faceMap.delete(id); hm.needsUpdate = true; } }
    K.dark = {}; for (const id of Object.keys(K.cloak)) SET.cloak(id, false); };

  // ------------------------------------------------------------------------------------------- 6 props: the stick, thrown loaves
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const stickSrc = GLB.t15_stick && GLB.t15_stick.scene;
  pool('stick', 2, () => { const g = new THREE.Group(); g.name = 'Stick15';
    if (stickSrc) { const o = stickSrc.clone(true); o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true; } }); g.add(o); }
    return g; });
  const STICK_L = 2.45;   // studs, tip -> knob
  const loafGeo = (() => { const s = E.G.t14_prop_loaf && E.G.t14_prop_loaf.scene; return s || null; })();
  pool('loaf', 8, () => { const g = new THREE.Group(); g.name = 'Loaf15'; if (loafGeo) { const o = loafGeo.clone(true); o.traverse(n => { if (n.isMesh) n.castShadow = true; }); g.add(o); }
    else { const m = new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 10), new THREE.MeshStandardMaterial({ color: 0xc8843a, roughness: 0.7 })); m.scale.set(1.5, 0.8, 1); g.add(m); } return g; });
  if (loafGeo) { const b = new THREE.Box3().setFromObject(loafGeo); K.loafLen = Math.max(...b.getSize(v3()).toArray()); } else K.loafLen = 0.6;

  // ------------------------------------------------------------------------------------------- 7 contact helpers
  const legCorners = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox; const out = [];
    for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) out.push(m.localToWorld(v3(x, b.min.y, z))); return out; };
  const allCorners = ch => { const out = []; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      for (let i = 0; i < 8; i++) out.push(m.localToWorld(v3(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z))); } return out; };
  const GY = o => (o && o.gy) || SET.gy || ((x, z) => roadGround(x, z));   // s17: SET.gy = the #17 street / room ground (cast17.js)
  SET.groundFeet = (id, gy = GY()) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); let d = Infinity;
    for (const k of ['LegL', 'LegR']) for (const p of legCorners(ch, k)) d = Math.min(d, p.y - gy(p.x, p.z));
    ch.g.position.y -= d; ch.g.updateMatrixWorld(true); return d; };
  SET.groundAll = (id, gy = GY()) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); let d = Infinity;
    for (const p of allCorners(ch)) d = Math.min(d, p.y - gy(p.x, p.z)); ch.g.position.y -= d; ch.g.updateMatrixWorld(true); return d; };
  // the engine's R6 run clip pitches the Torso joint ~0.46 rad forward (the legs hang from it): the whole body leant ~27 deg,
  // which read as falling over. untilt keeps the clip's twist / roll and only `keep` of its pitch; the helpers add their own lean.
  const _eu = new THREE.Euler();
  const untilt = (ch, keep = 0.15, tw = 1) => { const q = ch.P.Torso.quaternion; _eu.setFromQuaternion(q, 'YXZ'); _eu.x *= keep; _eu.y *= tw; _eu.z *= tw; q.setFromEuler(_eu); };
  SET.untilt = (id, keep) => untilt(CH[id], keep);
  const tilt = (ch, ry, pitch, roll = 0) => { ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(-pitch, ry, roll, 'YXZ')); };
  const mouthPt = id => { const hm = CH[id].P.HeadMesh; CH[id].g.updateMatrixWorld(true); return { p: hm.localToWorld(v3(0, -0.27, -0.62)), f: v3(0, 0, -1).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion())) }; };
  // the hand end exactly at X (world) if reachable: the point on the ray from the shoulder at the arm's length
  const handTo = (id, arm, X) => SET.reach2(id, arm, X);

  // ------------------------------------------------------------------------------------------- 8 RUN
  // the run clip swings the straight R6 legs up to 90 deg (a high kick that reads as sitting / falling): legs at LEGK of the
  // clip's angle, the arms at ARMK; the cadence is sped up by the stride ratio so the planted foot still does not slide
  const LEGK = 0.6, ARMK = 0.8, _qi = new THREE.Quaternion();
  const strideK = k => { const c = E.CLIPS.run; if (!c || !c.tr.LegL) return 1; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; const f = v3(0, 0, 0), q = new THREE.Quaternion();
    for (const L of ['LegL', 'LegR']) for (const key of c.tr[L]) { f.set(0, -2, 0).applyQuaternion(key.q).add(key.p); a0 = Math.min(a0, f.z); a1 = Math.max(a1, f.z);
      q.identity().slerp(key.q, k); f.set(0, -2, 0).applyQuaternion(q).add(key.p); b0 = Math.min(b0, f.z); b1 = Math.max(b1, f.z); }
    return (b1 - b0) / (a1 - a0); };
  const RUNK = strideK(LEGK); console.warn('cast15 run stride ratio', RUNK.toFixed(3));
  const calmLegs = (ch, lk = LEGK, ak = ARMK) => { for (const k of ['LegL', 'LegR']) ch.P[k].quaternion.slerp(_qi, 1 - lk); for (const k of ['ArmL', 'ArmR']) ch.P[k].quaternion.slerp(_qi, 1 - ak); };
  SET.run = (id, p, ry, dist, t, o = {}) => {
    const sleep = !!o.sleep, face = o.face ?? (sleep ? 'sleep' : undefined);
    const back = o.back || 0;
    const ch = E.S(id, p, ry, { t, walk: 0, dist: o.walk ? dist : dist / RUNK, run: !o.walk, amp: o.amp ?? (o.walk ? 0.75 : 1), face, calm: true, headY: o.headY, headX: o.headX });
    if (!o.walk) { untilt(ch, o.keep ?? 0.3); calmLegs(ch, o.legK ?? LEGK); }
    if (sleep) { rotJ(ch, 'Head', -0.3 + 0.06 * Math.sin(t * 5.3), 0, 0.28 * Math.sin(t * 0.7 + ch.ph * 5)); for (const k of ['ArmL', 'ArmR']) ch.P[k].quaternion.slerp(new THREE.Quaternion(), 0.55); }
    if (back) { rotJ(ch, 'Torso', 0, back * 0.45 * (o.backSide ?? 1), 0); rotJ(ch, 'Head', 0.05 * back, back * 0.85 * (o.backSide ?? 1), 0); }
    tilt(ch, ry, o.lean ?? (o.walk ? 0.03 : 0.12), o.roll || 0);
    if (o.bread) SET.holdBread(id, o.bread);
    if (o.gy !== null) SET.groundFeet(id, GY(o));
    return ch; };
  SET.eatRun = (id, p, ry, dist, t, o = {}) => {
    const per = o.per ?? 1.7, x = ((t + (CH[id].ph || 0) * per) % per) / per, bite = sm(0.0, 0.18, x) * (1 - sm(0.42, 0.62, x));
    const ch = SET.run(id, p, ry, dist, t, { ...o, face: bite > 0.3 || (x > 0.3 && x < 0.9) ? 'chew' : (o.face ?? 'normal') });
    if (bite > 0.01) { const m = mouthPt(id), arm = 'ArmR'; const sw = ch.P[arm].quaternion.clone(); const H0 = SET.hand(id, arm);
      const tgt = m.p.clone().addScaledVector(m.f, 0.18 * ch.sc / 0.407).addScaledVector(rightOf(ry), 0.12 * ch.sc / 0.407);
      handTo(id, arm, tgt); const q1 = ch.P[arm].quaternion.clone(); ch.P[arm].quaternion.copy(sw).slerp(q1, bite); }
    SET.holdBread(id, 'ArmR', { roll: 0.3 });
    if (o.gy !== null) SET.groundFeet(id, GY(o));
    return ch; };

  // ------------------------------------------------------------------------------------------- 9 PUSH
  SET.pushBar = (id, grip, fwd, t, o = {}) => {
    const ch = CH[id], f = fwd.clone().setY(0).normalize(), ry = ryFacing(f), ax = (o.axis || rightOf(ry)).clone().normalize();
    const still = !!o.still, lean = o.lean ?? (still ? 0.1 : (id === 'dad' ? 0.46 : 0.4)), gy = GY(o);
    const sp = (o.spread ?? 0.95) * ch.sc / 0.407;
    const place = p => { const c = still ? E.S(id, p, ry, { t, face: o.face, calm: true, nostance: true }) : E.S(id, p, ry, { t, walk: 0, dist: (o.dist ?? 0) / RUNK, run: true, amp: o.amp ?? 0.8, face: o.face, calm: true, nostance: true });
      if (!still) { untilt(c, 0, 0.15); calmLegs(c); } tilt(c, ry, lean); rotJ(c, 'Head', 0.6 * lean); SET.groundFeet(id, gy); return c; };   // rv2: the torso's run twist / roll held (both hands on one bar: the shoulders square to it)
    // the shoulders at 0.92 x arm length from the bar: two passes (the ground under the feet changes with the step back)
    let p = grip.clone().addScaledVector(f, -0.9 * ch.sc / 0.407); p.y = gy(p.x, p.z);
    for (let n = 0; n < 3; n++) { place(p); const { O: OL, Lh } = SET.armSph(id, 'ArmL'), { O: OR } = SET.armSph(id, 'ArmR'), S0 = OL.clone().lerp(OR, 0.5);
      const lat = Math.max(0, OL.distanceTo(OR) / 2 - sp / 2), dy = S0.y - grip.y, want = Math.sqrt(Math.max(0.01, (0.985 * Lh) ** 2 - dy * dy - lat * lat));   // rv2: straight arms: each shoulder exactly an arm's length from its grip
      const have = grip.clone().sub(S0).setY(0).dot(f); p.addScaledVector(f, have - want); p.y = gy(p.x, p.z); }
    const c = place(p);
    const hands = [['ArmL', -1], ['ArmR', 1]].map(([arm, s]) => { const X = grip.clone().addScaledVector(ax, s * sp / 2); const h = handTo(id, arm, X); return { arm, X, h, err: h.distanceTo(X) }; });
    if (o.strain) SET.tired(id, o.strain, t);
    return { ch: c, hands, err: Math.max(...hands.map(q => q.err)) }; };

  // ------------------------------------------------------------------------------------------- 10 CARRY / SLEEP
  SET.carrySleep = (carrier, kid, p, ry, dist, t, o = {}) => {
    const c = SET.run(carrier, p, ry, dist, t, { amp: o.walk ? 0.7 : 0.8, walk: o.walk, lean: 0.06, face: o.face ?? 'worried', gy: o.gy });
    for (const [arm, z] of [['ArmL', -0.32], ['ArmR', 0.32]]) SET.aim(carrier, arm, 1.28, 0, z);
    const f = fwdOf(ry), r = rightOf(ry), C = CH[carrier], Kd = CH[kid];
    C.g.updateMatrixWorld(true);
    const hL = SET.hand(carrier, 'ArmL'), hR = SET.hand(carrier, 'ArmR'), mid = hL.clone().lerp(hR, 0.5);
    E.S(kid, v3(0, 0, 0), 0, { t: t + 2, face: 'sleep', calm: true, nostance: true });
    Kd.g.scale.setScalar(o.kidScale ?? 0.72);
    // rv2: carried upright against his chest, facing him, the sleeping head on his LEFT shoulder (r1 lay across his forearms and
    // read as a box); her arms hang over his shoulders, legs down round his front; his arms under her bottom
    C.g.updateMatrixWorld(true); const tq = C.P.Torso.getWorldQuaternion(new THREE.Quaternion()), tj = C.P.Torso.getWorldPosition(v3());
    const fr = v3(0, 0, -1).applyQuaternion(tq), up = v3(0, 1, 0).applyQuaternion(tq), sd = v3(1, 0, 0).applyQuaternion(tq);
    Kd.g.rotation.set(0, 0, 0); Kd.g.quaternion.copy(tq).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.12, PI, 0)));
    SET.aim(kid, 'ArmL', 2.2, 0, -0.1); SET.aim(kid, 'ArmR', 1.7, 0, 0.15); SET.aim(kid, 'LegL', -0.3, 0, -0.12); SET.aim(kid, 'LegR', -0.22, 0, 0.12);
    rotJ(Kd, 'Head', 0.25, 0, -0.42);
    const put = gap => { Kd.g.position.set(0, 0, 0); Kd.g.updateMatrixWorld(true); const kt = Kd.P.Torso.getWorldPosition(v3());
      Kd.g.position.copy(tj.clone().addScaledVector(fr, 0.5 * C.sc + 0.5 * Kd.sc * Kd.g.scale.x + gap).addScaledVector(up, o.up ?? 0.32).addScaledVector(sd, -0.28 * C.sc / 0.407).sub(kt)); Kd.g.updateMatrixWorld(true); };
    let gap = 0.04, lift = 0; put(gap);
    for (let n = 0; n < 30; n++) { const cl = SET.clash(carrier, kid, { tol: 0.005, pa: ['Torso', 'Head'] }); if (!cl.length) break; gap += 0.02; put(gap); }
    Kd.g.updateMatrixWorld(true);   // his hands beside her hips (kid frame: she faces him, so his left is her right: +x)
    for (const [arm, s2] of [['ArmL', 1], ['ArmR', -1]]) SET.reach2(carrier, arm, Kd.P.Torso.localToWorld(v3(s2 * 1.62, -0.95, 0.1)));
    const bob = Math.sin(dist / 0.55) * 0.012; Kd.g.position.y += bob;
    return { c, k: Kd, lift: gap }; };
  SET.sleepSit = (id, seat, ry, t, o = {}) => { const ch = SET.sitOn(id, seat, ry, t, { face: 'sleep' }); ch.setFace('sleep');
    rotJ(ch, 'Head', -0.38 + 0.03 * Math.sin(t * 1.1), 0, (o.side ?? 1) * 0.3); rotJ(ch, 'Torso', -0.12); for (const k of ['ArmL', 'ArmR']) SET.aim(id, k, 0.5, 0, k === 'ArmL' ? 0.05 : -0.05); return ch; };

  // ------------------------------------------------------------------------------------------- 11 PIGGYBACK
  SET.piggyRun = (carrier, rider, p, ry, dist, t, o = {}) => {
    const c = SET.run(carrier, p, ry, dist, t, { amp: o.amp ?? 0.85, lean: o.lean ?? 0.25, face: o.face ?? 'normal', gy: o.gy, walk: o.walk });
    // rv2: she sits snug on his back (her chest on his shoulder blades, her face over his right shoulder, thighs down round his
    // hips) instead of perched high and pushed back off him (r1 floated 0.48 behind); his hands hook under her knees
    const r = SET.ridePiggy(carrier, rider, t, { face: o.riderFace ?? 'happy', ax: 2.3, az: -0.05, lx: 0.3, lz: 0.3, up: o.up ?? 0.3 });
    const R = CH[rider]; R.g.updateMatrixWorld(true);
    for (const [arm, leg] of [['ArmL', 'LegL'], ['ArmR', 'LegR']]) SET.reach2(carrier, arm, R.P[leg].localToWorld(v3(0, -1.6, 0)));
    const clash = o.check ? SET.clash(carrier, rider, { tol: 0.01 }) : null;
    return { c, r, clash }; };

  // ------------------------------------------------------------------------------------------- 12 TRIP / FALL / TUMBLE
  SET.fallen = (id, p, ry, k, t, o = {}) => { const ch = E.S(id, p, ry, { t, face: o.face ?? 'fright', calm: true, nostance: true });
    const th = 1.22 * k, f = fwdOf(ry);
    SET.aim(id, 'LegL', 0.08 * k, 0, -0.06); SET.aim(id, 'LegR', -0.1 * k, 0, 0.06);
    tilt(ch, ry, th); rotJ(ch, 'Head', 0.75 * k);
    // arms: reach for the ground ahead (k), flail up while falling
    const gy = GY(o); ch.g.updateMatrixWorld(true);
    if (k > 0.02) for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { const { O, Lh } = SET.armSph(id, arm);
      const X = O.clone().addScaledVector(f, 0.25 * Lh).addScaledVector(rightOf(ry), s * 0.1 * Lh); X.y = O.y - Lh * 2;   // straight-ish down, a bit ahead
      handTo(id, arm, X); }
    SET.groundAll(id, gy); return ch; };
  SET.trip = (id, p, ry, dt, t, o = {}) => { if (dt < 0) return SET.run(id, p, ry, o.dist ?? 0, t, o);
    const k = sm(0, 0.42, dt) * (1 - (o.up ? sm(o.up, o.up + 0.6, dt) : 0)), slide = (o.slide ?? 0.8) * (1 - Math.exp(-dt * 6));
    return SET.fallen(id, p.clone().addScaledVector(fwdOf(ry), slide), ry, k, t, { face: dt < 0.5 ? 'shock' : 'fright', ...o }); };
  SET.flyOff = (id, c, t, o = {}) => SET.tumble(id, c, t, { face: o.face ?? 'terror', spin: o.spin ?? 2.2, ry: o.ry, tilt: o.tilt });
  SET.rollDown = (id, P, dir, ang, t, o = {}) => { const ch = E.S(id, v3(0, 0, 0), 0, { t, face: o.face ?? 'terror', calm: true, nostance: true });
    // tucked: knees up, arms round them, head down
    SET.aim(id, 'LegL', 1.55, 0, -0.05); SET.aim(id, 'LegR', 1.45, 0, 0.05); SET.aim(id, 'ArmL', 1.25, 0, 0.12); SET.aim(id, 'ArmR', 1.3, 0, -0.12); rotJ(ch, 'Head', -0.35); rotJ(ch, 'Torso', -0.25);
    const d = dir.clone().setY(0).normalize(), ry = ryFacing(d);
    ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(-ang, ry, 0.15 * Math.sin(ang * 0.5), 'YXZ'));
    ch.g.updateMatrixWorld(true); const tc = ch.P.Torso.getWorldPosition(v3());
    ch.g.position.add(P.clone().sub(tc)); SET.groundAll(id, GY(o)); return ch; };

  // ------------------------------------------------------------------------------------------- 13 WHISTLE
  SET.whistle = (id, p, ry, t, o = {}) => { const blow = o.blow ?? 1;
    const ch = o.walk ? E.S(id, p, ry, { t, walk: 0, dist: o.dist ?? 0, amp: 0.5, face: blow > 0.5 ? 'f_puff' : 'gasp', calm: true, nostance: true })
      : E.S(id, p, ry, { t, face: blow > 0.5 ? 'f_puff' : 'gasp', calm: true, nostance: true });
    if (o.face) ch.setFace(o.face);
    rotJ(ch, 'Head', 0.12 + 0.04 * blow, -0.12, 0); tilt(ch, ry, 0);
    // fingertips at the lips: solve the gap g so |mouth + f g - shoulder| = arm length (the hand end then touches the lip front)
    // fingers at the RIGHT mouth corner (the arm side), a little in front: the arm comes up from the side and leaves most of the face clear
    ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh, X = hm.localToWorld(v3(o.side ?? 0.62, -0.42, -0.66));   // rv2: 0.62 (r1 0.4 hid the glasses + mouth behind the arm)
    handTo(id, 'ArmR', X);
    if (o.gy !== null) SET.groundFeet(id, GY(o)); return ch; };

  // ------------------------------------------------------------------------------------------- 14 GRANDPA's limp + stick
  const stickPlace = (S, tip, hand, sc) => { const d = hand.clone().sub(tip), L = d.length() + 0.12 * sc; S.position.copy(tip); S.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize());
    S.scale.setScalar(L / STICK_L); S.updateMatrixWorld(true); };
  SET.stickAt = (id, tip, o = {}) => { const S = take('stick'); if (!S) return null; const ch = CH[id], sc = ch.sc;
    const Ls = (STICK_L - 0.12) * sc, { O, Lh } = SET.armSph(id, 'ArmR');
    // the grip: |G - tip| = Ls and |G - O| = Lh (two spheres), the point on their circle nearest a hand-forward guess
    const D = O.clone().sub(tip), dd = D.length();
    let G0;
    if (dd >= Ls + Lh) G0 = tip.clone().addScaledVector(D.normalize(), Ls);   // out of reach: as far up the stick as possible
    else { const a = (dd * dd + Ls * Ls - Lh * Lh) / (2 * dd), h = Math.sqrt(Math.max(0, Ls * Ls - a * a)), n = D.clone().normalize(), C = tip.clone().addScaledVector(n, a);
      const guess = (o.prefer || O.clone().add(v3(0, -Lh, 0))).clone().sub(C); guess.addScaledVector(n, -guess.dot(n)); if (guess.lengthSq() < 1e-8) guess.set(0, -1, 0);
      G0 = C.addScaledVector(guess.normalize(), h); }
    const hand = handTo(id, 'ArmR', G0);
    stickPlace(S, tip, hand, sc);
    const dk = K.dark[id] || 0; S.traverse(n => { if (!n.isMesh) return; const m = n.material; if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(DARK, dk); });
    return { S, hand, tip }; };
  SET.limp = (id, p, ry, dist, t, o = {}) => {
    const ch = CH[id], sc = ch.sc / 0.407, gy = GY(o);
    const c0 = E.S(id, p, ry, { t, walk: 0, dist: dist * 1.25, amp: o.amp ?? 0.55, face: o.face ?? 'tired', calm: true, nostance: true });
    const cyc = dist / (0.95 * sc);                         // one stick plant per 0.95 u (x size)
    const ph = cyc - Math.floor(cyc);
    ch.P.LegL.quaternion.slerp(new THREE.Quaternion(), 0.62);   // the stiff left knee: half the swing
    const hitch = Math.sin(ph * 2 * PI);
    tilt(ch, ry, 0.2 + 0.04 * Math.max(0, hitch), -0.07 * hitch);   // hunched, a roll onto the good leg
    rotJ(ch, 'Head', 0.22, 0, 0.05 * hitch);
    SET.groundFeet(id, gy);
    // the stick: planted for 65 % of the step at the plant point (ahead right of where he was at the step's start), then swung
    const f = fwdOf(ry), r = rightOf(ry), base = n => p.clone().addScaledVector(f, (n - cyc) * 0.95 * sc + 0.42 * sc).addScaledVector(r, 0.48 * sc);
    const n0 = Math.floor(cyc); let tip;
    if (ph < 0.65) tip = base(n0); else tip = base(n0).lerp(base(n0 + 1), sm(0.65, 1, ph));
    tip.y = gy(tip.x, tip.z) + (ph < 0.65 ? 0 : 0.18 * sc * Math.sin(PI * sm(0.65, 1, ph)));
    const st = SET.stickAt(id, tip, { prefer: p.clone().addScaledVector(f, 0.5 * sc).addScaledVector(r, 0.6 * sc).setY(p.y + 0.9 * sc) });
    if (o.hold) SET.handInHand(id, 'ArmL', o.hold, 'ArmR');
    return { ch: c0, tip, grip: st && st.hand }; };
  SET.limpTo = (id, A, B, k, t, o = {}) => { const d = B.clone().sub(A).setY(0), L = d.length(), ry = ryFacing(d), p = A.clone().lerp(B, k);
    return SET.limp(id, p, ry, (o.dist0 ?? 0) + L * k, t, o); };

  // ------------------------------------------------------------------------------------------- 15 HAND IN HAND
  SET.handInHand = (big, bigArm, small, smallArm) => {
    const A = SET.armSph(big, bigArm), B = SET.armSph(small, smallArm), S1 = A.O, S2 = B.O, L1 = A.Lh * 0.985, L2 = B.Lh * 0.985;
    const ax = S2.clone().sub(S1), d = ax.length(); if (d >= L1 + L2 || d < 1e-4) { const M = S1.clone().lerp(S2, L1 / (L1 + L2)); handTo(big, bigArm, M); handTo(small, smallArm, M); return M; }
    const n = ax.normalize(), a = (d * d + L1 * L1 - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), C = S1.clone().addScaledVector(n, a);
    const dn = v3(0, -1, 0).addScaledVector(n, n.y); if (dn.lengthSq() < 1e-6) dn.set(0, 0, 1); dn.normalize();
    const M = C.addScaledVector(dn, h);
    handTo(big, bigArm, M); handTo(small, smallArm, M); return M; };

  // ------------------------------------------------------------------------------------------- 16 CLIMB / MANTLE / LEAP / BLOCK
  SET.climb = (id, foot, top, ry, u, t, o = {}) => { const ch = CH[id], f = fwdOf(ry), d = (o.d ?? 0.42) * ch.sc / 0.407;
    const p = foot.clone().lerp(top, u).addScaledVector(f, -d); const c = E.S(id, p, ry, { t, climb: 1, face: o.face ?? 'brave', calm: true, nostance: true });
    rotJ(c, 'Head', 0.3); return c; };
  SET.mantle = (id, edge, dir, k, t, o = {}) => { const ch = CH[id], d = dir.clone().setY(0).normalize(), ry = ryFacing(d), sc = ch.sc / 0.407, gy = o.gy || (() => edge.y);
    const a = sm(0, 0.5, k), b = sm(0.45, 1, k);
    const p = edge.clone().addScaledVector(d, -0.5 * sc * (1 - a) + 0.7 * sc * b); p.y = edge.y - 1.6 * sc * (1 - a);
    const c = E.S(id, p, ry, { t, face: o.face ?? 'brave', calm: true, nostance: true });
    tilt(c, ry, 0.85 * a * (1 - b) + 0.12 * b);
    const up = 1 - a * 0.7; SET.aim(id, 'ArmL', 2.6 * up + 0.4 * (1 - up), 0, -0.1); SET.aim(id, 'ArmR', 2.6 * up + 0.4 * (1 - up), 0, 0.1);
    SET.aim(id, 'LegR', 1.2 * a * (1 - b), 0, 0.05); SET.aim(id, 'LegL', 0.3 * a * (1 - b), 0, -0.05);
    if (b > 0) { const y0 = c.g.position.y; SET.groundFeet(id, gy); c.g.position.y = y0 + (c.g.position.y - y0) * Math.min(1, b * 1.5 + a * 0.6); }
    return c; };
  SET.leap = (id, A, B, k, t, o = {}) => { const ch = CH[id], d = B.clone().sub(A).setY(0), ry = ryFacing(d), h = o.h ?? 1.2;
    const p = A.clone().lerp(B, k); p.y = A.y + (B.y - A.y) * k + (Math.max(A.y, B.y) - Math.min(A.y, B.y) * 0 - A.y * 0 + h) * 4 * k * (1 - k) * (1 - 0.3 * Math.abs(B.y - A.y) / (h + Math.abs(B.y - A.y)));
    const c = E.S(id, p, ry, { t, face: o.face ?? 'scream', calm: true, nostance: true });
    const air = sm(0, 0.2, k) * (1 - sm(0.82, 1, k)), land = sm(0.86, 1, k);
    SET.aim(id, 'LegL', 0.9 * air + 0.5 * land, 0, -0.08); SET.aim(id, 'LegR', 0.4 * air + 0.3 * land, 0, 0.08);
    SET.aim(id, 'ArmL', 0.4, 0, -(0.6 + 1.0 * air + 0.9 * land)); SET.aim(id, 'ArmR', 0.4, 0, 0.6 + 1.0 * air + 0.9 * land);
    tilt(c, ry, 0.1 + 0.25 * land); return c; };
  SET.armsOut = (id, p, ry, t, o = {}) => { const k = o.k ?? 1, cr = o.crouch ?? 0;
    const c = E.S(id, p, ry, { t, face: o.face ?? 'scream', calm: true, nostance: true });
    const j = 0.03 * Math.sin(t * 9);
    SET.aim(id, 'ArmL', 0.25 * k, 0, -1.55 * k - j); SET.aim(id, 'ArmR', 0.25 * k, 0, 1.55 * k + j);
    SET.aim(id, 'LegL', 0.18 + 0.3 * cr, 0, -0.16); SET.aim(id, 'LegR', -0.12, 0, 0.16);
    tilt(c, ry, 0.06 + 0.22 * cr); rotJ(c, 'Head', 0.08); SET.groundFeet(id, GY(o)); return c; };
  SET.stopDead = (id, p, ry, dt, t, o = {}) => { const c = E.S(id, p, ry, { t, face: o.face ?? 'shock', calm: true, nostance: true });
    const sway = 0.22 * Math.exp(-dt * 3.2) * Math.cos(dt * 7);
    tilt(c, ry, Math.max(-0.05, sway)); SET.aim(id, 'ArmL', 0.35 * Math.exp(-dt * 2), 0, -0.12); SET.aim(id, 'ArmR', 0.3 * Math.exp(-dt * 2), 0, 0.12);
    SET.groundFeet(id, GY(o)); return c; };

  // ------------------------------------------------------------------------------------------- 17 KNEEL / HUG
  SET.kneel = (id, p, ry, k, t, o = {}) => { const ch = E.S(id, p, ry, { t, face: o.face ?? 'cry_smile', calm: true, nostance: true });
    SET.aim(id, 'LegL', -1.5 * k, 0, -0.05); SET.aim(id, 'LegR', -1.5 * k, 0, 0.05);
    tilt(ch, ry, 0.08 * k);
    const arms = o.arms ?? 'down';
    if (arms === 'open') { SET.aim(id, 'ArmL', 1.1 * k, 0, -0.55 * k); SET.aim(id, 'ArmR', 1.1 * k, 0, 0.55 * k); }
    if (arms === 'face') { SET.aim(id, 'ArmL', 2.2 * k, 0, 0.35 * k); SET.aim(id, 'ArmR', 2.2 * k, 0, -0.35 * k); rotJ(ch, 'Head', -0.2 * k); }
    // the shins on the ground: move the body back so the knees (the leg tops) stay over p, then drop onto the ground
    ch.g.updateMatrixWorld(true); SET.groundAll(id, GY(o)); return ch; };
  SET.hugKneel = (big, small, p, ry, t, o = {}) => { const f = fwdOf(ry), B = CH[big], Sm = CH[small];
    SET.kneel(big, p, ry, 1, t, { face: o.bf ?? 'cry_smile', arms: 'down', gy: o.gy });
    B.g.updateMatrixWorld(true); const bt = B.P.Torso.getWorldPosition(v3());
    let D = 0.62 * B.sc / 0.407 + 0.25 * Sm.sc / 0.407; let sp;
    const put = () => { sp = bt.clone().addScaledVector(f, D); sp.y = GY(o)(sp.x, sp.z); E.S(small, sp, ry + PI, { t: t + 0.5, face: o.sf ?? 'tears', calm: true, nostance: true, headY: 0.5 });
      SET.groundFeet(small, GY(o)); Sm.g.updateMatrixWorld(true);
      const nk = B.P.Head.getWorldPosition(v3()); for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) handTo(small, arm, nk.clone().addScaledVector(rightOf(ry + PI), s * 0.55 * B.sc / 0.407).addScaledVector(f, -0.15 * B.sc / 0.407));
      Sm.g.updateMatrixWorld(true); const st = Sm.P.Torso.getWorldPosition(v3());
      for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) handTo(big, arm, st.clone().addScaledVector(rightOf(ry), s * 0.7 * Sm.sc / 0.407).addScaledVector(f, 0.35 * Sm.sc / 0.407)); };
    put(); for (let n = 0; n < 14; n++) { const cl = SET.clash(big, small, { tol: 0.005 }); if (!cl.length) break; D += 0.03; put(); }
    return { clash: o.check ? SET.clash(big, small, { tol: 0.005 }) : null, sp }; };
  SET.hugAdults = (a, b, p, ry, t, o = {}) => { const f = fwdOf(ry), A = CH[a], B = CH[b]; let D = 0.62 * (A.sc + B.sc) / 0.814;
    const put = () => { E.S(a, p, ry, { t, face: o.af ?? 'cry_smile', calm: true, nostance: true, headY: 0.35 }); SET.groundFeet(a, GY(o));
      const q = p.clone().addScaledVector(f, D).addScaledVector(rightOf(ry), (o.side ?? 0.42) * B.sc); /* rv2: b a little to a's right: the heads side by side */ E.S(b, q, ry + PI, { t: t + 0.7, face: o.bf ?? 'happy', calm: true, nostance: true, headY: 0.35 }); SET.groundFeet(b, GY(o));
      A.g.updateMatrixWorld(true); B.g.updateMatrixWorld(true);
      const ta = A.P.Torso.getWorldPosition(v3()), tb = B.P.Torso.getWorldPosition(v3());
      // round each other's backs: on the +r side a's right arm high, b's left arm low; on the -r side b's right high, a's left low
      // rv2: the taller one's two arms go OVER (round the other's shoulders), the shorter one's two arms UNDER (round the waist):
      // on each side one arm is above the other, so they never cross (r1: one high + one low per person crossed, 0.32 deep)
      const r = rightOf(ry), sa = A.sc / 0.407, sb = B.sc / 0.407, [hi, lo, wd] = VAR, aTall = SET.bodyH(a) >= SET.bodyH(b);
      const ya = aTall ? hi : lo, yb = aTall ? lo : hi;
      handTo(a, 'ArmR', tb.clone().addScaledVector(f, 0.3 * sb).addScaledVector(r, wd * sb).add(v3(0, ya * sb, 0)));
      handTo(a, 'ArmL', tb.clone().addScaledVector(f, 0.3 * sb).addScaledVector(r, -wd * sb).add(v3(0, ya * sb, 0)));
      handTo(b, 'ArmL', ta.clone().addScaledVector(f, -0.3 * sa).addScaledVector(r, wd * sa).add(v3(0, yb * sa, 0)));
      handTo(b, 'ArmR', ta.clone().addScaledVector(f, -0.3 * sa).addScaledVector(r, -wd * sa).add(v3(0, yb * sa, 0))); };
    // rv2: r1 (0.3 / -0.22 / 0.5) put a's high arm through b's face and the arms through each other (0.32): search the arm
    // heights and width (and then the distance) for the first pose with nothing inside anything
    let VAR = [0.3, -0.22, 0.5], best = null;
    for (const v of [[0.35, -0.3, 0.66], [0.45, -0.45, 0.7], [0.55, -0.5, 0.72], [0.3, -0.55, 0.78], [0.6, -0.35, 0.66]]) { VAR = v; D = 0.62 * (A.sc + B.sc) / 0.814; put();
      for (let n = 0; n < 10; n++) { if (!SET.clash(a, b, { tol: 0.005 }).length) break; D += 0.03; put(); }
      const sc = SET.clash(a, b, { tol: 0.005 }).reduce((q, c) => q + c.d, 0); if (!best || sc < best.sc) best = { v, D, sc }; if (!sc) break; }
    VAR = best.v; D = best.D; put();
    return { clash: o.check ? SET.clash(a, b, { tol: 0.005 }) : null }; };

  // ------------------------------------------------------------------------------------------- 18 THE BAKER's throw / loaves
  SET.throwBread = (id, p, ry, k, t, o = {}) => { const ch = E.S(id, p, ry, { t, face: o.face ?? 'worried', calm: true, nostance: true });
    const w = sm(0, 0.45, k), s = sm(0.45, 0.62, k), fo = sm(0.62, 1, k);
    const ax = -0.9 * w * (1 - s) + 2.9 * s * (1 - fo) + 1.3 * fo * 1;   // arm: back -> over the top -> down in front
    SET.aim(id, 'ArmR', ax + (1 - w) * 0.1, 0, 0.35 * w * (1 - s));
    SET.aim(id, 'ArmL', 0.9 * w * (1 - fo * 0.6), 0, -0.25);
    rotJ(ch, 'Torso', 0.12 * w * (1 - s) - 0.2 * s, -0.35 * w * (1 - s) + 0.3 * s * (1 - fo * 0.5), 0);
    SET.aim(id, 'LegL', 0.35 * w, 0, -0.1); SET.aim(id, 'LegR', -0.25 * w, 0, 0.1);
    tilt(ch, ry, 0.05 + 0.18 * s);
    SET.groundFeet(id, GY(o));
    if (k < 0.55) SET.holdBread(id, 'ArmR', { roll: 0.2 });
    const f = fwdOf(ry); ch.g.updateMatrixWorld(true); const hand = SET.hand(id, 'ArmR');
    return { release: hand, vel: f.clone().multiplyScalar(o.speed ?? 9).add(v3(0, o.up ?? 5.5, 0)) }; };
  SET.flyingLoaf = (p0, v, dt, o = {}) => { const L = take('loaf'); if (!L) return null; const g = o.g ?? 9.8;
    L.position.copy(p0).addScaledVector(v, dt); L.position.y -= 0.5 * g * dt * dt; L.rotation.set(dt * (o.spin ?? 7), dt * 2.1, dt * 3.3); L.scale.setScalar(o.s ?? 1); return L; };
  SET.catchBread = (id, p, ry, k, t, o = {}) => { const ch = E.S(id, p, ry, { t, face: o.face ?? 'happy', calm: true, nostance: true });
    const a = sm(0, 0.6, k); rotJ(ch, 'Head', 0.15 * a);
    SET.groundFeet(id, GY(o)); ch.g.updateMatrixWorld(true);
    // rv2: the two hands close on the loaf (r1: parallel arms, the loaf floating between hands a shoulder width apart)
    const f = fwdOf(ry), rt = rightOf(ry), st = ch.sc, tc = ch.P.Torso.getWorldPosition(v3());   // st: world units per stud
    const C = tc.clone().addScaledVector(f, 1.55 * st).add(v3(0, 0.45 * st, 0)), hw = 0.42 * K.loafLen;
    const down = tc.clone().addScaledVector(f, 0.6 * st).add(v3(0, -1.6 * st, 0));
    for (const [arm, s2] of [['ArmL', -1], ['ArmR', 1]]) handTo(id, arm, down.clone().lerp(C, a).addScaledVector(rt, s2 * (hw + 1.0 * (1 - a) * st)));
    if (k >= 1) { const L = take('loaf'); if (L) { L.position.copy(C); L.rotation.set(0, ry + PI / 2, 0); L.updateMatrixWorld(true);
      const bc = new THREE.Box3().setFromObject(L).getCenter(v3()); L.position.add(C.clone().sub(bc)); } }   // rv2: the loaf's middle (not its origin) between the hands
    return ch; };

  // ------------------------------------------------------------------------------------------- 19 THE RASP (talking face)
  SET.rasp = (id, t, o = {}) => { const ch = CH[id], T = E.T, W = (E.TIMING.timing[E.CUR.i] || {}).words || [], base = o.base ?? 'tired';
    let f = base; for (const w of W) { const e = Math.max(w.e, w.s + 0.14); if (T >= w.s && T < e) { const x = (T - w.s) / (e - w.s); f = x < 0.6 ? 'talk' : base; break; } }
    ch.setFace(f); return f; };

  // ------------------------------------------------------------------------------------------- 20 per-frame reset
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; list[k].scale.setScalar(1); } K.used[name] = 0; }
    undoDark(); K.lensSet = null; K.lensAuto(); if (CH.dan) apply(CH.dan);
    SET.apron(false); SET.brows('dad', 'keep'); SET.brows('dan', 'keep'); SET.gpaBag(true); };
  K.reset();
  console.warn('cast15 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'dad', 'gpa', 'baker', 't1', 't4', 'v0', 'v5', 'v28', 'v33'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))));
  return K;
}

export function castReset15(E) { castReset14(E); if (K && K.reset) K.reset(); }
export function castAfter15(E) { castAfter14(E); }
