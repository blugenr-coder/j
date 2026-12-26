// s18 "Don't Move When The Music Stops": THE CAST (cast part). Extends cast17.js (-> cast15 -> cast14 -> cast12 castSetup).
// sets.js: cast(E) calls cast18(E) INSTEAD of cast17(E) (cast18 makes the #18 extras, calls cast17, then dresses + extends);
// reset(E, t, i) calls castReset18(E) FIRST (instead of castReset17); after(E, t, i) calls castAfter18(E) (instead of castAfter17).
// EXTRAS gets CAST18_EXTRAS (the paperboy, the jogger, Grandma). Everything is a pure function of t (and of the arguments): the
// per-frame switches below go back to their defaults in castReset18, nothing is carried frame to frame.
//
// WHO (ids)   avatar          #18 look                                                                       body height (x Daniel)
//   dan       av2_daniel      GLASSES on every face (dg_ faces), blue hoodie, DENIM JEANS (was charcoal), red sneakers   1.00 (2.23)
//   mia       av2_sophie x .76 YELLOW: a lemon T-shirt (short sleeves) + mustard-yellow OVERALL SHORTS (bib, two straps, brass
//                             buttons, a cuff), bare knees, pink sneakers; chestnut hair + the two PIGTAILS (cast17)  0.78 (1.73)
//   dad       av2_dad         brown beard + red plaid shirt + jeans (cast17), brown shoes. Variants per frame: SET.dadLook  1.22 (2.72)
//   mom       av2_mom         purple top, jeans, glasses, bun; lilac shoes. SET.smoothie('mom', on): pink smoothie splats  1.19
//   pboy      av_crowd_38     THE PAPERBOY (~13): navy / white STRIPED T-shirt, khaki shorts, his own RED CAP turned
//                             BACKWARDS, the canvas NEWSPAPER SATCHEL (rolled papers), blue sneakers. SET.cap('pboy', ...)  1.05
//   jog       av_crowd_03     THE JOGGER: a teal running vest, black running shorts, a pink terry HEADBAND, neon sneakers  1.18
//   gma       av_crowd_06     GRANDMA: grey hair buns + her glasses, a LAVENDER KNIT CARDIGAN (open over the floral blouse,
//                             cream buttons), the purple skirt, beige shoes                                        1.08
//   t1..t6, v0..v35, mail      townspeople (cast14 / cast15 / cast17): every one in SNEAKERS by day (hash colours)
//
// FACES (short names; Daniel's dg_ glasses versions automatic; src/faces_r18.py): 'grin' (Mia's plug-yanking delight), 'tongue'
//   (mid-sprint freeze), 'lip' (the trembling lip: SET.lipFace(t) alternates lip / lip2), 'wow' (staring at the plug), 'tear'
//   (Daniel's watering eye, static tear), 'soft' (Dad's small smile), 'sideL' / 'sideR' (frozen, eyes slid aside), 'dartL' / 'dartR'
//   (Dad's corner-of-the-mouth whisper), 'lick' (Dad frozen mid-lick), 'achoo' (Grandma mid-sneeze), 'exhale' (the breath out).
//   + cast17: 'huge' (frozen wide eyes), 'whisper', 'relief', 'giggle', 'hic', 'puff'; + old: 'fright' | 'scared', 'brave',
//   'happy', 'laugh', 'scream', 'gasp', 'terror', 'tears', 'sneeze', 'normal'.
//
// DRESSING SWITCHES (THIS frame only; castReset18 puts the defaults back):
//   SET.dadLook(o)     Dad: o.beard 'full' (default) | 'half' (line 6) | 'none'; o.foam (shaving foam on the shaved cheek);
//                      o.frost (frost eyebrows + a rimed beard, line 34: combine with SET.frost('dad', k)); o.cap (the white
//                      ice-cream-man cap) + o.apron (the PINK apron, cast14's apron recoloured) (35-36); o.cream (vanilla on his nose)
//   SET.frost(id, k)   the frost tint of a figure out of the cone (33-34): k 1 white-blue icy .. 0 normal (every mesh of the body)
//   SET.smoothie(id, on)  Mom's pink smoothie splats (line 10; body atlas swap)
//   SET.cap(id, mode, o)  the paperboy's cap: 'head' (default, backwards) | 'off' (gone) | 'hand' (o.k 0 in his right hand at the
//                      hip .. 1 back on his head: the arm follows it, line 33). SET.capProp(p, ry) = the lone cap on the ground (1)
//   SET.shoes(id, on)  (cast17) sneakers ON is the #18 default for everyone; SET.shoes(id, false) = socks (indoors, if wanted)
//   SET.lens(k)        (cast15) Daniel's lenses tinted red (the light in his glasses, line 27: ~0.6)
//
// POSE HELPERS (pure in t / k; gy = ground (x, z) -> y, default SET.gy (the s18 floors); feet ON gy, nothing through anything):
//   SET.tremble(id, a, t)              ON TOP of any pose: a micro tremble (a ~0.01 .. 0.05 rad), deterministic per id
//   SET.held(t, tf)                    min(t, tf): pass it as the pose clock and any pose HARD-FREEZES at tf, perfectly still
//   SET.freezeRun(id, p, ry, d, tf, t, o)  the run cycle frozen at distance d (mid-stride, exactly as the run was at tf), the
//                                      body perfectly still after tf (o.tremble adds the micro tremble), o.face (default 'huge')
//   SET.sprintFreeze(id, p, ry, t, o)  an authored frozen sprint: a planted stride, arms pumping; o.oneFoot = balanced on the
//                                      LEFT foot, the right leg kicked back high (Daniel 24); o.wob (a wobble about the foot)
//   SET.oneLeg(id, p, ry, t, o)        hopscotch on the LEFT foot (the right foot lifted behind), arms out balancing; o.wob
//                                      (0..1 the windmill wobble), o.k (0 standing on both .. 1 on one); pivots about the planted foot
//   SET.hopTip(id, onto, p, ry, k, t, o)  Mia on one foot TIPPING sideways onto `onto`'s shoulder (k 0 upright .. 1 her near hand
//                                      resting ON his shoulder, the body rolled about her planted foot; his feet stay planted).
//                                      o.side +1 he is on her right | -1 (default: from where he stands). Returns { roll, err, clash }
//   SET.jogFreeze(id, p, ry, t, o)     the jogger frozen on ONE leg mid-stride, arms pumping, a wobble (o.wob)
//   SET.sneezeFreeze(id, p, ry, t, o)  Grandma frozen in the sneeze wind-up: head + chest back, face 'achoo', going RED (o.red 0..1)
//   SET.waveFreeze(id, p, ry, tf, t, o)   the wave (paperboy) frozen at tf
//   SET.vault(id, A, B, fence, k, t, o)   over a picket fence from A to B (feet points): k 0 .. 0.3 run in, 0.3 .. 0.72 over (the
//                                      near hand on the top rail, legs tucked up, nothing below fence.top + 0.05 within the
//                                      fence band), 0.72 .. 1 land + run on. fence = { p (a point on its line), top (y) }
//   SET.pullWagon(id, p, ry, dist, t, o)  running (o.walk) with the right hand back on the wagon's handle: o.handle (world) the
//                                      grip to reach, else the arm back-down; returns { ch, hand } (the props part hangs the handle there)
//   SET.liftWagon(id, p, ry, t, o)     both hands forward-up holding the wagon over the fence: o.L / o.R grip points. { ch, L, R }
//   SET.carryBags(id, p, ry, t, o)     Dad with two paper grocery bags in the crook of his arms (arms forward-down); o.shake (0..1 the arms tremble, growing),
//                                      o.drop (0..1 the right arm falls to his side). Returns { ch, L: { p, q }, R: { p, q } | null }
//                                      the bag bottom-centre poses (props); the bag size the anchors assume: o.bag [w, d, h] (world)
//   SET.yank(id, p, ry, plug, k, t, o) the plug yank: k 0 .. 0.4 the right hand to `plug` (world; she bends if she must), 0.5 the
//                                      YANK (leaning back), 0.65 .. 1 the plug held up high in the fist, the grin. { ch, hand, out }
//   SET.hugStiff(small, big, t, o)     small hugs big round the chest (big already posed: e.g. sitting stiff in the wagon). { clash }
//   SET.chase(id, pts, s, t, o)        SET.run along a polyline pts by distance s (pure). Returns { ch, p, ry }
//   SET.crouch(id, p, ry, k, t, o)     down low beside the truck (knees on the ground, leaning forward, hands on the thighs)
//   SET.whisperSide(id, p, ry, t, o)   frozen, whispering out of the corner of the mouth (head a little to o.to, eyes darting
//                                      every o.per s for Dad: 'dartL' / 'dartR'; Daniel: 'whisper')
//   SET.facepalm(id, p, ry, t, o)      the right hand flat on the forehead, head down a little, smiling ('happy')
//   SET.lick(id, p, ry, t, o)          holding a cone up at the mouth (o.sit: seated at o.seat); returns { ch, hand, cone (cone-top point) }
//   SET.drive(id, seat, ry, t, o)      seated, both hands on the wheel (o.wheel centre, o.r radius, o.axis the column direction)
//   SET.reachTo(id, arm, X, t)         the hand end exactly on X (the knob, a socket) if reachable; returns err
//   SET.collarPull(big, small, o)      after both are posed: big's right hand on the back of small's collar, small tipped back a little
//   SET.sitCheer(id, seat, ry, t, o)   on the couch, both arms up (the last second of the game)
//   SET.shout(id, p, ry, t, o)         "MIA, THE PLUG!": leaning in, arms out a little, 'scream'
//   SET.balloon(id, p, ry, t, o)       Mia with the cone in the left hand at her chest + the balloon string up in the right hand;
//                                      o.slip (0..1 the hand opening + dropping a little). Returns { ch, cone, string }
//   SET.sitUp(id, p, ry, k, t, o)      on the ground: k 0 lying on the back (head toward -facing) .. 1 sitting up, legs out
//   SET.hugSit / SET.sitOn / SET.run / SET.leap / SET.mantle / SET.kneel / SET.freeze / SET.whistle ... (cast15 / cast17) as before
import { cast17, castReset17, castAfter17, CAST17_EXTRAS } from './cast17.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST18_EXTRAS = [['pboy', 'av_crowd_38'], ['jog', 'av_crowd_03'], ['gma', 'av_crowd_06']];
const HEIGHTS = { pboy: 1.05, jog: 1.18, gma: 1.08 };

let GLB = null;
try { GLB = await new GLTFLoader().loadAsync(new URL('../../assets/t18_cast.glb', import.meta.url).href); } catch (e) { console.warn('cast18: no t18_cast.glb', e && e.message); }
const FACES18 = ['r18_grin', 'r18_tongue', 'r18_lip', 'r18_lip2', 'r18_wow', 'r18_tear', 'r18_soft', 'r18_sideL', 'r18_sideR', 'r18_dartL', 'r18_dartR', 'r18_lick', 'r18_achoo', 'r18_exhale'];
const SHORT18 = Object.fromEntries(FACES18.map(n => [n.slice(4), n]));
const IMGS = {};
await Promise.all([...FACES18, ...FACES18.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; } catch (e) { console.warn('cast18: face not loaded', n); } }));

const SHOE = { dan: 0xd8352a, mia: 0xff7eb6, dad: 0x5a4030, mom: 0x8a6ac8, pboy: 0x2f5fb8, jog: 0x46e07a, gma: 0xcdb898 };
let K = null, K17 = null;

export function cast18(E) {
  const { THREE, PI, v3, CH, SET, AVMETA, makeChar } = E;
  // ------------------------------------------------------------------------------------------- 0 faces + the extras (before cast17)
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const [id, av] of CAST18_EXTRAS) if (!CH[id] && E.RBX[av]) makeChar(id, { av });
  // sizes: every R6 rest body is the same in studs, so a height ratio to Daniel is an inner-scale ratio
  { const dIn = CH.dan.g.children[0], dm = (AVMETA[CH.dan.o.av] || {}).height || 1;
    for (const [id, r] of Object.entries(HEIGHTS)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  K17 = cast17(E);
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT18[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT18[k] : k); }
  K = { E, used: {}, pools: {}, frost: {}, dad: {}, smoothie: {}, cap: {}, maps: {} };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const tilt = (ch, ry, pitch, roll = 0) => { ch.g.rotation.set(0, 0, 0); ch.g.quaternion.setFromEuler(new THREE.Euler(-pitch, ry, roll, 'YXZ')); };
  const GY = o => (o && o.gy) || SET.gy;
  const ground = (id, o) => { if (!o || o.gy !== null) SET.groundFeet(id, GY(o)); };
  const still = (id, p, ry, t, o, face) => E.S(id, p, ry, { t, face: o.face ?? face, calm: true, nostance: true, headY: o.headY, headX: o.headX });
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const node = n => GLB && GLB.scene.getObjectByName(n);
  const world = E.world, OFF = v3(0, -500, 0);
  const idH = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return h; };

  // ------------------------------------------------------------------------------------------- 1 BODY PAINT in body space
  // Every body atlas pixel is mapped (once, by rasterising the part meshes' UV triangles) to its body part + where it is on the
  // part: y (0 bottom .. 1 top), x / z (0 .. 1 across the part's local box), side (F front, B back, L, R, U top, D bottom). The
  // outfits below are written in those terms (sleeve lengths, shorts, a bib, stripes) on the avatar's ORIGINAL texture.
  const PARTS = [['Torso', 'T'], ['Left_Arm', 'AL'], ['Right_Arm', 'AR'], ['Left_Leg', 'LL'], ['Right_Leg', 'LR']];
  const origMap = av => { let m = null; E.RBX[av].scene.traverse(n => { if (!m && n.isMesh && /_(Torso)$/.test(n.name) && n.material.map) m = n.material.map; }); return m; };
  const bodyMap = (ch, W, H) => { const N = W * H, part = new Uint8Array(N), Y = new Uint8Array(N), X = new Uint8Array(N), Z = new Uint8Array(N), SD = new Uint8Array(N);
    ch.g.children[0].traverse(n => { if (!n.isMesh) return; const pi = PARTS.findIndex(([s]) => n.name.endsWith('_' + s)); if (pi < 0) return;
      const g = n.geometry, P = g.attributes.position, U = g.attributes.uv, Nn = g.attributes.normal; if (!U) return; g.computeBoundingBox(); const bb = g.boundingBox, sz = bb.getSize(v3());
      const idx = g.index ? g.index.array : null, nt = idx ? idx.length / 3 : P.count / 3;
      for (let t = 0; t < nt; t++) { const ii = [0, 1, 2].map(j => idx ? idx[3 * t + j] : 3 * t + j);
        const uv = ii.map(i => [U.getX(i) * W, U.getY(i) * H]);
        let nx = 0, ny = 0, nz = 0; for (const i of ii) { nx += Nn.getX(i); ny += Nn.getY(i); nz += Nn.getZ(i); }
        const ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
        const side = ay >= ax && ay >= az ? (ny > 0 ? 5 : 6) : az >= ax ? (nz < 0 ? 1 : 2) : (nx < 0 ? 3 : 4);   // 1 F 2 B 3 L(-x) 4 R 5 U 6 D
        const pos = ii.map(i => [(P.getX(i) - bb.min.x) / sz.x, (P.getY(i) - bb.min.y) / sz.y, (P.getZ(i) - bb.min.z) / sz.z]);
        const x0 = Math.max(0, Math.floor(Math.min(...uv.map(u => u[0])))), x1 = Math.min(W - 1, Math.ceil(Math.max(...uv.map(u => u[0]))));
        const y0 = Math.max(0, Math.floor(Math.min(...uv.map(u => u[1])))), y1 = Math.min(H - 1, Math.ceil(Math.max(...uv.map(u => u[1]))));
        const [a, b, c] = uv, den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]); if (Math.abs(den) < 1e-9) continue;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const px = x + 0.5, py = y + 0.5;
          const l1 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den, l2 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den, l3 = 1 - l1 - l2;
          if (l1 < -0.002 || l2 < -0.002 || l3 < -0.002) continue; const k = y * W + x; part[k] = pi + 1; SD[k] = side;
          X[k] = 255 * cl(l1 * pos[0][0] + l2 * pos[1][0] + l3 * pos[2][0]); Y[k] = 255 * cl(l1 * pos[0][1] + l2 * pos[1][1] + l3 * pos[2][1]); Z[k] = 255 * cl(l1 * pos[0][2] + l2 * pos[1][2] + l3 * pos[2][2]); } } });
    // dilate 3 px (texture filtering at the seams samples the neighbours)
    for (let it = 0; it < 3; it++) { const src = part.slice(); for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const k = y * W + x; if (src[k]) continue;
      for (const d of [1, -1, W, -W]) if (src[k + d]) { part[k] = src[k + d]; Y[k] = Y[k + d]; X[k] = X[k + d]; Z[k] = Z[k + d]; SD[k] = SD[k + d]; break; } } }
    return { part, Y, X, Z, SD }; };
  const SIDES = ['', 'F', 'B', 'L', 'R', 'U', 'D'];
  const paintBody = (id, fn, o = {}) => { const ch = CH[id]; if (!ch) return null; const src = origMap(ch.o.av); if (!src || !src.image) { console.warn('cast18: no body map', id); return null; }
    const im = src.image, W = im.width, Hh = im.height, c = document.createElement('canvas'); c.width = W; c.height = Hh; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    const D = g.getImageData(0, 0, W, Hh), px = D.data, M = bodyMap(ch, W, Hh); const skin = ((AVMETA[ch.o.av] || {}).skin || [0.9, 0.75, 0.6]).map(v => v * 255);
    const q = { part: '', x: 0, y: 0, z: 0, side: '', rgb: [0, 0, 0], L: 0, skin, u: 0, v: 0 };
    for (let k = 0, n = W * Hh; k < n; k++) { if (!M.part[k]) continue; const i = 4 * k;
      q.part = PARTS[M.part[k] - 1][1]; q.x = M.X[k] / 255; q.y = M.Y[k] / 255; q.z = M.Z[k] / 255; q.side = SIDES[M.SD[k]]; q.rgb[0] = px[i]; q.rgb[1] = px[i + 1]; q.rgb[2] = px[i + 2];
      q.L = (0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2]) / 255; q.u = (k % W) / W; q.v = Math.floor(k / W) / Hh;
      const r = fn(q); if (!r) continue; px[i] = cl(r[0], 0, 255); px[i + 1] = cl(r[1], 0, 255); px[i + 2] = cl(r[2], 0, 255); px[i + 3] = 255; }
    g.putImageData(D, 0, 0);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.flipY = src.flipY; tx.wrapS = src.wrapS; tx.wrapT = src.wrapT; tx.anisotropy = 4; tx.needsUpdate = true;
    if (o.apply !== false) ch.g.traverse(n => { if (n.isMesh && PARTS.some(([s]) => n.name.endsWith('_' + s))) { n.material.map = tx; n.material.color.set(0xffffff); n.material.needsUpdate = true; } });
    return tx; };
  // the across-the-face coordinate of the pixel (0 .. 1 left -> right as seen from that side) and a value noise
  const across = q => q.side === 'F' || q.side === 'B' || q.side === 'U' || q.side === 'D' ? q.x : q.z;
  const nz = (a, b) => { const f = s => s - Math.floor(s); return f(Math.sin(a * 127.1 + b * 311.7) * 43758.5453); };
  const shade = (base, q, lo = 0.82, k = 0.3) => { const s = lo + k * Math.min(1.2, q.L / 0.6); return base.map(c => c * s); };
  const flat = (base, q, j = 0.04) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  // DANIEL: the dark trousers -> mid-blue denim (twill speckle), the hoodie kept
  paintBody('dan', q => isLeg(q) ? (() => { const tw = 0.9 + 0.14 * nz(q.u * 1500, q.v * 1300) + (q.side === 'F' && Math.abs(across(q) - 0.5) > 0.46 ? -0.12 : 0);
    const s = 0.78 + 0.35 * Math.min(1, q.L / 0.25); return [66 * s * tw, 102 * s * tw, 158 * s * tw]; })() : null);
  // MIA: lemon T-shirt (short sleeves), mustard overall shorts with a bib + straps + buttons, bare arms + knees
  const LEMON = [255, 214, 62], MUST = [236, 172, 34], MUSTD = [196, 136, 22];
  paintBody('mia', q => {
    if (q.part === 'T') { const a = across(q);
      if (q.side === 'F') { if (q.y < 0.62 && Math.abs(a - 0.5) < 0.31) { if (q.y > 0.56 && (Math.abs(a - 0.27) < 0.035 || Math.abs(a - 0.73) < 0.035)) return [120, 96, 40];   // buttons
          if (q.y > 0.585 || Math.abs(Math.abs(a - 0.5) - 0.29) < 0.02) return flat(MUSTD, q); const pk = Math.abs(a - 0.5) < 0.12 && q.y > 0.3 && q.y < 0.46; return flat(pk ? MUSTD : MUST, q); }
        if (q.y >= 0.58 && (Math.abs(a - 0.27) < 0.05 || Math.abs(a - 0.73) < 0.05)) return flat(MUSTD, q); }
      if (q.side === 'B' && q.y >= 0.3 && (Math.abs(a - 0.27) < 0.05 || Math.abs(a - 0.73) < 0.05)) return flat(MUSTD, q);
      if (q.side === 'U' && (Math.abs(q.x - 0.27) < 0.05 || Math.abs(q.x - 0.73) < 0.05)) return flat(MUSTD, q);
      if (q.y < 0.3 && q.side !== 'U') return flat(q.y > 0.26 ? MUSTD : MUST, q);
      return flat(LEMON, q, 0.03); }
    if (isArm(q)) return q.y > 0.74 || q.side === 'U' ? flat(q.y < 0.78 ? [236, 196, 50] : LEMON, q, 0.03) : flat(q.skin, q, 0.015);
    if (isLeg(q)) { if (q.side === 'U' || q.y > 0.56) return flat(q.y < 0.6 ? MUSTD : MUST, q); return flat(q.skin, q, 0.015); }
    return null; });
  // MOM: a smoothie-splattered variant (line 10): pink blobs over the shoulders, chest + arms (a second texture, switched per frame)
  { const clean = (() => { let m = null; CH.mom && CH.mom.g.traverse(n => { if (!m && n.isMesh && /_Torso$/.test(n.name)) m = n.material.map; }); return m; })();
    const spl = paintBody('mom', q => { if (!(q.part === 'T' || isArm(q))) return null; const top = q.side === 'U' ? 1 : q.y;
      const cx = Math.floor(across(q) * 6), cy = Math.floor(top * 8), r = nz(cx + (q.part.length * 13), cy + q.side.charCodeAt(0));
      const fx = across(q) * 6 - cx - 0.5, fy = top * 8 - cy - 0.5, d = Math.hypot(fx, fy);
      const drip = q.side !== 'U' && Math.abs(fx) < 0.12 && r > 0.55 && fy < 0.4;
      if ((top > 0.55 || q.side === 'U') && r > 0.38 && (d < 0.18 + 0.22 * r || drip)) return [246, 128, 176].map(c => c * (0.92 + 0.08 * nz(q.u * 500, q.v * 500)));
      return null; }, { apply: false });
    K.maps.mom = { clean, spl }; }
  // THE PAPERBOY: navy / white striped T-shirt (sleeves to mid upper arm), khaki shorts, bare shins
  paintBody('pboy', q => { const st = (y) => (Math.floor(y * 11) % 2 ? [244, 244, 240] : [30, 52, 112]);
    if (q.part === 'T') return flat(q.side === 'U' ? [30, 52, 112] : st(q.y), q, 0.03);
    if (isArm(q)) return q.y > 0.7 || q.side === 'U' ? flat(st(q.y * 0.55 + 0.45), q, 0.03) : flat(q.skin, q, 0.015);
    if (isLeg(q)) return q.side === 'U' || q.y > 0.52 ? flat(q.y < 0.56 ? [168, 140, 92] : [196, 168, 116], q) : flat(q.skin, q, 0.015);
    return null; });
  // THE JOGGER: a teal running vest (bare arms), black running shorts with a white side stripe, bare legs
  paintBody('jog', q => { if (q.part === 'T') { const a = across(q); if (q.side === 'F' && q.y > 0.86 && Math.abs(a - 0.5) < 0.2) return flat(q.skin, q, 0.015); return flat(q.y < 0.08 ? [16, 112, 120] : [30, 176, 184], q, 0.03); }
    if (isArm(q)) return q.side === 'U' && q.part ? flat([30, 176, 184], q) : flat(q.skin, q, 0.015);
    if (isLeg(q)) { if (q.side === 'U' || q.y > 0.6) return (q.side === 'L' || q.side === 'R') && Math.abs(q.x - 0.5) < 0.1 ? [240, 240, 240] : flat([28, 28, 34], q); return flat(q.skin, q, 0.015); }
    return null; });
  // GRANDMA: a lavender knit cardigan (ribbed, open in front over her blouse, cream buttons down one edge), the skirt kept
  paintBody('gma', q => { const LAV = [186, 158, 214];
    const knit = (q2) => { const rib = 0.9 + 0.1 * Math.sin((q2.side === 'F' || q2.side === 'B' ? q2.x : q2.z) * 90) + 0.06 * nz(q2.u * 1200, q2.v * 1200); return LAV.map(c => c * rib); };
    if (q.part === 'T') { const a = across(q); if (q.side === 'F' && Math.abs(a - 0.5) < 0.16) return null;
      if (q.side === 'F' && Math.abs(a - 0.5) < 0.22) { const by = (q.y * 6) % 1; if (a < 0.5 && Math.abs(by - 0.5) < 0.16 && Math.abs(a - 0.31) < 0.03) return [242, 232, 206]; return LAV.map(c => c * 0.84); }
      if (q.y < 0.08) return LAV.map(c => c * 0.84); return knit(q); }
    if (isArm(q)) return q.y < 0.07 && q.side !== 'U' ? LAV.map(c => c * 0.84) : knit(q);
    return null; });

  // ------------------------------------------------------------------------------------------- 2 the bpy parts (attach)
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; const inner = ch.g.children[0]; ch.g.updateMatrixWorld(true);
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); n.material.side = THREE.DoubleSide; if (n.geometry.attributes.color) n.material.vertexColors = true; } });   // (double-sided: the opened meta-blob shells)
    o.visible = false; o.userData.q0 = o.quaternion.clone(); return o; };
  // the rest pose for attaching (cast17 attached at load time in the rest pose too)
  for (const id of ['dad', 'pboy', 'jog']) { const ch = CH[id]; if (!ch) continue; for (const k of ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR']) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); }
  K.half = attach('dad', 'dad_beard_half', 'Head'); K.foam = attach('dad', 'shave_foam', 'Head'); K.fbrows = attach('dad', 'frost_brows', 'Head');
  K.fbeard = attach('dad', 'frost_beard', 'Head'); K.cream = attach('dad', 'nose_cream', 'Head'); K.icecap = attach('dad', 'ice_cap', 'Head');
  K.satchel = attach('pboy', 'news_satchel', 'Torso'); K.band = attach('jog', 'sweatband', 'Head');
  // the half beard uses the full beard's material (same brown)
  if (K.half && K17.dress.beard) { const bm = K17.dress.beard.getObjectByProperty('isMesh', true); K.half.traverse(n => { if (n.isMesh && bm) n.material = bm.material; }); }
  // Dad's buzz cut stays under the paper cap (the cap sits on the crown); his own accessories kept
  // the jogger's hair: the band goes ON the hair (scaled out round the head axis until it clears the hair mesh)
  if (K.band && CH.jog) { let hair = null; CH.jog.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name)) hair = hair || n; });
    if (hair) { hair.updateMatrixWorld(true); hair.geometry.computeBoundingBox(); const hb = hair.geometry.boundingBox.clone().applyMatrix4(hair.matrixWorld);
      CH.jog.g.updateMatrixWorld(true); K.band.updateMatrixWorld(true); const bb = new THREE.Box3().setFromObject(K.band);
      const s = Math.max(1, Math.min(1.35, ((hb.max.x - hb.min.x) / (bb.max.x - bb.min.x)) * 0.97)); K.band.scale.set(s, 1, s); K.bandS = s; } }
  // the paperboy's cap: his own red cap accessory turned BACKWARDS (180 deg about the head's vertical axis through its centre)
  if (CH.pboy) { CH.pboy.g.traverse(n => { if (!K.pcap && n.isMesh && /Cap/i.test(n.name)) K.pcap = n; });
    if (K.pcap) { const cap = K.pcap, par = cap.parent; const hm = CH.pboy.P.HeadMesh; CH.pboy.g.updateMatrixWorld(true);
      hm.geometry.computeBoundingBox(); const hc = hm.localToWorld(hm.geometry.boundingBox.getCenter(v3())); const c = par.worldToLocal(hc.clone());
      const upW = v3(0, 1, 0).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion())), pq = par.getWorldQuaternion(new THREE.Quaternion()).invert(), up = upW.applyQuaternion(pq).normalize();
      const R = new THREE.Quaternion().setFromAxisAngle(up, PI); cap.position.sub(c).applyQuaternion(R).add(c); cap.quaternion.premultiply(R);
      // turned round, the cap's crown sits over the curls' front: 13 % bigger about the head centre + a touch up, so no strand pokes through
      cap.position.sub(c).multiplyScalar(1.13).add(c).addScaledVector(up, 0.02); cap.scale.multiplyScalar(1.13); cap.updateMatrix();
      K.capRest = { p: cap.position.clone(), q: cap.quaternion.clone(), par }; } }
  // Dad's pink apron (cast14's apron, recoloured: candy pink, a white tie)
  // (cast14's apron came with #14's flour on the hands: those transparent dustings are hidden in #18; the ties stay white)
  K.flour = []; const pinkM = {};
  if (CH.dad) CH.dad.g.traverse(n => { if (!n.isMesh || !/^Apron/.test(n.name)) return; const m = n.material;
    if (m.transparent) { K.flour.push(n); return; }
    const hex = m.color.getHex(); if (hex !== 0xf3f0e8 && hex !== 0xe6e0d2) return;
    n.material = pinkM[hex] || (pinkM[hex] = (() => { const c = m.clone(); c.color.set(hex === 0xf3f0e8 ? 0xff9cc2 : 0xf27aa8); return c; })()); });
  // shoes: each person's own canvas colour (cast17's sneaker), ON by default
  for (const [id, list] of Object.entries(K17.shoeO || {})) { const col = SHOE[id]; if (col === undefined) continue; for (const z of list) z.traverse(n => { if (n.isMesh && /canvas/.test(n.material.name)) n.material.color.set(col); }); }
  // review 2: the SOLE BOTTOM. A seated R6 leg points its sole at the lens (couch, wagon, driver's seat): the bare sole cap read as
  // a flat white box with shadow-acne triangles. Every sneaker gets a rubber TREAD decal on its bottom face (grey rubber, a
  // white rim, chevron grooves, a heel pad), drawn over the sole (polygon offset, no shadow receive: no acne).
  { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
    const rr = (x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
    g.fillStyle = '#efece4'; g.fillRect(0, 0, 128, 256); rr(7, 7, 114, 242, 26); g.fillStyle = '#8f8a84'; g.fill();
    g.strokeStyle = '#5d5853'; g.lineWidth = 7; g.lineCap = 'round';
    for (let y = 26; y < 150; y += 19) { g.beginPath(); g.moveTo(22, y + 9); g.lineTo(64, y); g.lineTo(106, y + 9); g.stroke(); }   // the fore-foot chevrons
    rr(24, 172, 80, 62, 16); g.fillStyle = '#7b7670'; g.fill(); g.lineWidth = 5; for (let x = 36; x < 100; x += 14) { g.beginPath(); g.moveTo(x, 182); g.lineTo(x, 224); g.stroke(); }   // the heel pad
    for (let k = 0; k < 900; k++) { const x = (Math.sin(k * 12.9898) * 43758.5453 % 1 + 1) % 1 * 128, y = (Math.sin(k * 78.233) * 12345.678 % 1 + 1) % 1 * 256; g.fillStyle = k % 2 ? 'rgba(0,0,0,0.05)' : 'rgba(255,255,255,0.05)'; g.fillRect(x, y, 2, 2); }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    const TM = new THREE.MeshStandardMaterial({ map: tx, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, name: 'Tread18' });
    for (const list of Object.values(K17.shoeO || {})) { const tm = TM.clone(); for (const z of list) { let sole = null; z.traverse(n => { if (!sole && n.isMesh && /sole/.test(n.material.name)) sole = n; }); if (!sole) continue;
      sole.geometry.computeBoundingBox(); const b = sole.geometry.boundingBox.clone().applyMatrix4(sole.matrix), sz = b.getSize(v3()), cc = b.getCenter(v3());
      const pg = new THREE.PlaneGeometry(1, 1); pg.rotateX(PI / 2);   // normal -Y (faces the ground); the texture's long axis along the foot (local z)
      const d = new THREE.Mesh(pg, tm); d.scale.set(sz.x * 0.93, 1, sz.z * 0.93); d.position.set(cc.x, b.min.y, cc.z); d.castShadow = false; d.receiveShadow = false; d.name = 'Tread18'; z.add(d);
      sole.receiveShadow = false; } } }
  // frost: every material of a character remembers its colour / emissive (SET.frost lerps from them)
  const matsOf = id => { const L = []; CH[id].g.traverse(n => { if (n.isMesh) (Array.isArray(n.material) ? n.material : [n.material]).forEach(m => { if (m.color) L.push(m); }); }); return L; };
  const ICE = new THREE.Color(0.74, 0.88, 1.0), ICEE = new THREE.Color(0.1, 0.17, 0.26);

  // ------------------------------------------------------------------------------------------- 3 dressing switches
  SET.dadLook = (o = {}) => { K.dad = { ...o }; };
  SET.frost = (id, k) => { K.frost[id] = cl(k); };
  SET.smoothie = (id, on) => { K.smoothie[id] = !!on; };
  SET.cap = (id, mode, o = {}) => { K.cap[id] = { mode, k: o.k ?? 1 }; };
  const applyDress = () => {
    const d = K.dad, beard = d.beard || 'full';
    if (K17.dress.beard) K17.dress.beard.visible = beard === 'full';
    if (K.half) K.half.visible = beard === 'half';
    if (K.foam) K.foam.visible = !!d.foam; if (K.fbrows) K.fbrows.visible = !!d.frost; if (K.fbeard) K.fbeard.visible = !!d.frost && beard !== 'none';
    if (K.cream) K.cream.visible = !!d.cream; if (K.icecap) K.icecap.visible = !!d.cap;
    if (SET.apron) SET.apron(!!d.apron); for (const f of K.flour) f.visible = false;
    if (K.satchel) K.satchel.visible = true; if (K.band) K.band.visible = true;
    if (CH.mom && K.maps.mom && K.maps.mom.spl) { const want = K.smoothie.mom ? K.maps.mom.spl : K.maps.mom.clean; if (want) CH.mom.g.traverse(n => { if (n.isMesh && PARTS.some(([s]) => n.name.endsWith('_' + s)) && n.material.map !== want) { n.material.map = want; n.material.needsUpdate = true; } }); }
    for (const [id, k] of Object.entries(K.frost)) { if (!CH[id]) continue; if (!K.frostM[id]) K.frostM[id] = matsOf(id).map(m => [m, m.color.clone(), m.emissive ? m.emissive.clone() : null]);
      for (const [m, c0, e0] of K.frostM[id]) { m.color.copy(c0).lerp(ICE, 0.75 * k); if (e0) m.emissive.copy(e0).lerp(ICEE, k); } }
    const cp = K.cap.pboy; if (K.pcap) { const mode = cp ? cp.mode : 'head'; K.pcap.visible = mode !== 'off'; } };
  K.frostM = {};
  K.applyDress = applyDress;
  K.undress = () => { for (const [id] of Object.entries(K.frost)) for (const [m, c0, e0] of K.frostM[id] || []) { m.color.copy(c0); if (e0) m.emissive.copy(e0); }
    // the frost materials are re-read every time they are first used in a frame (the head colour is cast17's tint's)
    K.frostM = {}; K.frost = {}; K.dad = {}; K.smoothie = {}; K.cap = {};
    if (K.pcap && K.capRest) { if (K.pcap.parent !== K.capRest.par) K.capRest.par.add(K.pcap); K.pcap.position.copy(K.capRest.p); K.pcap.quaternion.copy(K.capRest.q); K.pcap.visible = true; } };

  // ------------------------------------------------------------------------------------------- 4 pools (world props)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  if (K.pcap) { CH.pboy.g.updateMatrixWorld(true); const ws = K.pcap.getWorldScale(v3()), wq = K.pcap.getWorldQuaternion(new THREE.Quaternion()).premultiply(CH.pboy.g.getWorldQuaternion(new THREE.Quaternion()).invert());
    pool('pcap', 2, () => { const g = new THREE.Group(); g.name = 'PaperboyCap18'; const m = new THREE.Mesh(K.pcap.geometry, K.pcap.material.clone()); m.castShadow = true;
      const h = new THREE.Group(); h.add(m); h.scale.copy(ws); h.quaternion.copy(wq); g.add(h); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(h), c = b.getCenter(v3());
      h.position.set(-c.x, -b.min.y, -c.z); return g; }); }
  SET.capProp = (p, ry = 0, o = {}) => { const g = take('pcap'); if (!g) return null; g.position.copy(p); g.rotation.set(o.tip ?? 0, ry, o.roll ?? 0.12); return g; };

  // ------------------------------------------------------------------------------------------- 5 POSE HELPERS
  const armSph = (id, k) => SET.armSph(id, k);
  SET.held = (t, tf) => Math.min(t, tf);
  SET.tremble = (id, a, t) => { const ch = CH[id]; if (!ch || !a) return; const h = idH(id) % 97;
    const s = (f, p) => Math.sin(t * f + h * 0.37 + p) * 0.6 + Math.sin(t * f * 1.73 + h + p * 2) * 0.4;
    rotJ(ch, 'Head', a * 0.5 * s(31, 0), a * 0.4 * s(27, 1), a * 0.3 * s(37, 2)); rotJ(ch, 'Torso', a * 0.2 * s(23, 3), 0, a * 0.25 * s(29, 4));
    rotJ(ch, 'ArmL', a * 0.6 * s(41, 5), 0, a * 0.5 * s(35, 6)); rotJ(ch, 'ArmR', a * 0.6 * s(39, 7), 0, a * 0.5 * s(33, 8)); };
  SET.lipFace = t => (Math.floor(t * 11) % 2 ? 'lip2' : 'lip');
  // the pivot: keep a world point of the body fixed while the whole body rolls / pitches (the planted foot)
  const soleOf = (id, leg) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const m = partMesh(ch, leg); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
    return m.localToWorld(v3((b.min.x + b.max.x) / 2, b.min.y, (b.min.z + b.max.z) / 2)); };
  const rollAbout = (id, ry, pitch, roll, leg) => { const ch = CH[id], A = soleOf(id, leg); tilt(ch, ry, pitch, roll); const B = soleOf(id, leg); ch.g.position.add(A.sub(B)); ch.g.updateMatrixWorld(true); };
  // ---- frozen run (the run clip held at tf)
  SET.freezeRun = (id, p, ry, d, tf, t, o = {}) => { const ch = SET.run(id, p, ry, d, Math.min(t, tf), { ...o, face: o.face ?? (t >= tf ? 'huge' : 'brave') });
    if (t >= tf && o.tremble) SET.tremble(id, o.tremble, t); return ch; };
  // ---- the authored frozen sprint
  SET.sprintFreeze = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? 0.2, o, o.face ?? 'huge'); const gy = GY(o);
    const wob = (o.wob ?? 0) * (Math.sin(t * 4.1 + idH(id)) * 0.06 + Math.sin(t * 7.3) * 0.025);
    if (o.oneFoot) { SET.aim(id, 'LegL', 0.0, 0, -0.03); SET.aim(id, 'LegR', -1.05, 0, 0.06);
      SET.aim(id, 'ArmL', 1.05, 0, -0.18); SET.aim(id, 'ArmR', -0.75, 0, 0.22); rotJ(ch, 'Head', 0.2);
      tilt(ch, ry, 0, 0); SET.bend(id, 0.22 + wob * 0.3); SET.groundFeet(id, gy); rollAbout(id, ry, 0, wob, 'LegL'); SET.groundFeet(id, gy); }
    else { const s = o.lead === 'R' ? 1 : -1;   // the leading leg (default the LEFT forward)
      SET.aim(id, 'LegL', 0.55 * -s, 0, -0.04); SET.aim(id, 'LegR', 0.55 * s, 0, 0.04);
      SET.aim(id, 'ArmL', 0.85 * s, 0, -0.14); SET.aim(id, 'ArmR', -0.85 * s, 0, 0.14);
      tilt(ch, ry, 0.12 + wob * 0.3, wob); rotJ(ch, 'Head', 0.12); SET.groundFeet(id, gy); }
    if (o.tremble) SET.tremble(id, o.tremble, t);
    if (id === 'mia') SET.tails('mia', 0.35, { fwd: -0.25 });
    return ch; };
  // ---- hopscotch on one foot (the LEFT), the right foot lifted behind
  SET.oneLeg = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? 0.3, o, o.face ?? 'happy'); const gy = GY(o), k = o.k ?? 1;
    const w = o.wob ?? 0, ph = idH(id) * 0.1, wob = w * (0.11 * Math.sin(t * 5.2 + ph) + 0.05 * Math.sin(t * 8.7 + 1 + ph));
    SET.aim(id, 'LegL', 0, 0, -0.02); SET.aim(id, 'LegR', -0.95 * k, 0, 0.05 * k);
    const wind = w * Math.sin(t * 6.1 + ph);   // arms windmill with the wobble
    SET.aim(id, 'ArmL', 0.25 + 0.35 * w * Math.sin(t * 6.1 + ph + 1.4), 0, -(0.75 * k + 0.25 + 0.45 * wind));
    SET.aim(id, 'ArmR', 0.25 - 0.35 * w * Math.sin(t * 6.1 + ph + 1.4), 0, 0.75 * k + 0.25 - 0.45 * wind);
    SET.groundFeet(id, gy); rollAbout(id, ry, 0.03 * k + (o.pitch ?? 0), wob + (o.roll ?? 0), 'LegL'); SET.groundFeet(id, gy);
    if (id === 'mia') SET.tails('mia', 0.12 + 0.35 * Math.abs(wob) * 3 * w, { side: -wob * 2 });
    return ch; };
  // ---- Mia tipping onto Daniel's shoulder
  SET.tipDbg = () => K.tipDbg && { sc: +K.tipDbg.sc.toFixed(3), ss: +K.tipDbg.ss.toFixed(3), R: K.tipDbg.R };
  SET.hopTip = (id, onto, p, ry, k, t, o = {}) => { const B = CH[onto]; B.g.updateMatrixWorld(true);
    const side = o.side ?? (B.g.position.clone().sub(p).dot(rightOf(ry)) >= 0 ? 1 : -1), arm = side > 0 ? 'ArmR' : 'ArmL', ch = CH[id];
    // the target: the top of his near shoulder (the arm joint top, on her side)
    const sh = SET.partBox(onto, side > 0 ? 'ArmL' : 'ArmR'); const ax = [0, 1, 2].map(i => sh.ax[i]); const upI = ax.reduce((bi, a, i) => Math.abs(a.y) > Math.abs(ax[bi].y) ? i : bi, 0);
    // (the outer top edge of his arm, toward her: her straight arm comes up from the side, so the hand rests there and the arm
    // does not cut through the corner of his)
    const top = sh.c.clone().addScaledVector(ax[upI], sh.h[upI] * Math.sign(ax[upI].y)).add(v3(0, 0.03, 0)).addScaledVector(rightOf(ry), -side * 0.11 * CH[onto].sc / 0.407);
    // she leans a fixed roll (o.roll, default 0.3 rad at k 1) about her planted foot; her standing spot slides along the side axis
    // (at most o.slide, default 0.45) until her near hand reaches his shoulder top without her body touching him (the solve is
    // done at k 1, so the spot does not drift while she tips: k only blends the roll + the arm)
    const rt = rightOf(ry).multiplyScalar(side), rr = (o.roll ?? 0.3) * sm(0, 1, k);
    let pp = p.clone();
    const pose = (r, s) => { pp = p.clone().addScaledVector(rt, s); pp.y = GY(o)(pp.x, pp.z); SET.oneLeg(id, pp, ry, t, { ...o, wob: (o.wob ?? 0) * (1 - k), roll: -side * r, face: o.face ?? (k > 0.3 ? 'huge' : 'happy') }); };
    const R1 = o.roll ?? 0.3, fd = s => { pose(R1, s); const { O, Lh } = armSph(id, arm); return O.distanceTo(top) - Lh * 0.97; };
    const smax = o.slide ?? 0.6; let s = 0;
    if (fd(0) > 0) { let lo = 0, hi = smax; if (fd(hi) > 0) s = hi; else { for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (fd(m) > 0) lo = m; else hi = m; } s = hi; } }
    else { let lo = -smax, hi = 0; if (fd(lo) < 0) s = lo; else { for (let n = 0; n < 16; n++) { const m = (lo + hi) / 2; if (fd(m) > 0) lo = m; else hi = m; } s = hi; } }
    // never into him: back off while any of her parts touches his (checked at the full lean)
    const body = () => SET.clash(id, onto, { tol: 0.01 }).filter(c => c.a !== id + '.' + arm && c.b !== id + '.' + arm);   // (her reaching arm is re-aimed below)
    for (let n = 0; n < 20; n++) { pose(R1, s); if (!body().length) break; s -= 0.03; }
    // review 2: her shoulder ended right beside his arm, so her straight reaching arm passed THROUGH his upper arm (0.29 deep) for
    // any hand target on his shoulder. Search (done at the full lean): step her away from him and lean her a little further until
    // the reaching arm is clear of him with the hand on his shoulder (or the best compromise)
    let R1b = R1;
    { const armClear = () => !SET.clash(id, onto, { tol: 0.03, pa: [arm] }).length;
      // the targets: the top of his shoulder, else her palm flat on the OUTER side of his upper arm (just below the shoulder)
      const upK = ax.reduce((bi, a, i) => Math.abs(a.y) > Math.abs(ax[bi].y) ? i : bi, 0), sdK = [0, 1, 2].filter(i => i !== upK).reduce((bi, i) => Math.abs(ax[i].dot(rt)) > Math.abs(ax[bi].dot(rt)) ? i : bi, upK === 0 ? 1 : 0);
      const sideT = sh.c.clone().addScaledVector(ax[sdK], -Math.sign(ax[sdK].dot(rt)) * (sh.h[sdK] + 0.01)).addScaledVector(ax[upK], Math.sign(ax[upK].y) * sh.h[upK] * 0.55);
      const tryAt = (ss, R, tg) => { pose(R, ss); SET.reach2(id, arm, tg); return { ok: armClear() && !body().length, err: SET.hand(id, arm).distanceTo(tg) }; };
      const r0 = tryAt(s, R1, top);
      if (!r0.ok || r0.err > 0.06) { let bc = null;
        search: for (const tg of [top, sideT]) for (const dR of [0, 0.06, 0.12, 0.18, 0.24]) for (let n = 0; n <= 16; n++) { const ss = s - n * 0.025, r2 = tryAt(ss, R1 + dR, tg), sc = (r2.ok ? 0 : 10) + r2.err;
          if (!bc || sc < bc.sc) bc = { sc, ss, R: R1 + dR, tg }; if (r2.ok && r2.err < 0.05) break search; }
        s = bc.ss; R1b = bc.R; top.copy(bc.tg); K.tipDbg = bc; } }
    const rr2 = R1b * sm(0, 1, k); pose(rr2, s); const r = rr2;
    let err = 0; if (k > 0.05) { const h0 = SET.hand(id, arm); const h1 = SET.reach2(id, arm, top); const w = sm(0.3, 1, k);
      // blend from the balancing arm toward the shoulder (at k 1 the hand end on it)
      if (w < 1) { const q1 = ch.P[arm].quaternion.clone(), p1 = ch.P[arm].position.clone(); pose(rr2, s); const q0 = ch.P[arm].quaternion.clone(), p0 = ch.P[arm].position.clone();
        ch.P[arm].quaternion.copy(q0).slerp(q1, w); ch.P[arm].position.copy(p0).lerp(p1, w); }
      err = SET.hand(id, arm).distanceTo(top); }
    // early in the tip (her near arm still balancing, out to the side): it drops toward hanging just enough not to be in him
    if (k < 0.6) { const J = ch.P[arm], q0 = J.quaternion.clone(), p0 = J.position.clone(), arms = () => SET.clash(id, onto, { tol: 0.01, pa: [arm] }).length;
      if (arms()) { SET.aim(id, arm, 0.05, 0, side > 0 ? 0.05 : -0.05); const q1 = J.quaternion.clone(), p1 = J.position.clone(); let lo = 0, hi = 1;
        for (let n = 0; n < 8; n++) { const m = (lo + hi) / 2; J.quaternion.copy(q0).slerp(q1, m); J.position.copy(p0).lerp(p1, m); if (arms()) lo = m; else hi = m; }
        J.quaternion.copy(q0).slerp(q1, hi); J.position.copy(p0).lerp(p1, hi); } }
    return { roll: rr2, err, top, shift: s, p: pp, clash: o.check ? SET.clash(id, onto, { tol: 0.01 }) : null }; };
  // ---- the jogger frozen on one leg
  SET.jogFreeze = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? 0.2, o, o.face ?? 'huge'); const gy = GY(o);
    const w = o.wob ?? 1, wob = w * (0.05 * Math.sin(t * 4.6) + 0.025 * Math.sin(t * 9.1 + 2));
    // review 2: at 0.85 forward the straight raised leg hid the standing leg from a front 3/4 lens (he read as hovering)
    // (a knee-up 0.85 .. 1.28 still hid the standing leg from the front: the free leg is kicked BACK, mid-stride, the body pitched
    // forward a little over the planted foot: the standing leg reads from the front, the side and behind)
    SET.aim(id, 'LegL', 0.1, 0, -0.03); SET.aim(id, 'LegR', -0.95, 0, 0.06);
    SET.aim(id, 'ArmL', 0.95, 0, -0.16); SET.aim(id, 'ArmR', -0.7, 0, 0.18); rotJ(ch, 'Head', 0.08);
    SET.bend(id, 0.08 + wob * 0.4); SET.groundFeet(id, gy); rollAbout(id, ry, 0, wob, 'LegL'); SET.groundFeet(id, gy); return ch; };
  // ---- Grandma's frozen sneeze
  SET.sneezeFreeze = (id, p, ry, t, o = {}) => { const r = SET.bigSneeze(id, p, ry, -0.12, 0, { face: 'achoo' }); const ch = r.ch; ch.setFace(o.face ?? 'achoo');
    SET.tint(id, 0.5 * (o.red ?? 0.8)); SET.tremble(id, o.tremble ?? 0.012, t); SET.groundFeet(id, GY(o)); return ch; };
  SET.waveFreeze = (id, p, ry, tf, t, o = {}) => { const ch = E.S(id, p, ry, { t: Math.min(t, tf), calm: true, face: o.face ?? (t >= tf ? 'huge' : 'happy'), waveR: 1, nostance: true }); ground(id, o); return ch; };
  // ---- over a picket fence
  const cornersOf = (id, parts) => { const ch = CH[id], out = []; ch.g.updateMatrixWorld(true); for (const k of parts) { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox;
      for (let i = 0; i < 27; i++) { const fx = i % 3, fy = Math.floor(i / 3) % 3, fz = Math.floor(i / 9); out.push(m.localToWorld(v3(b.min.x + (b.max.x - b.min.x) * fx / 2, b.min.y + (b.max.y - b.min.y) * fy / 2, b.min.z + (b.max.z - b.min.z) * fz / 2))); } } return out; };
  SET.vault = (id, A, B, fence, k, t, o = {}) => { const ch = CH[id], d = B.clone().sub(A).setY(0), L = d.length(), dn = d.clone().normalize(), ry = ryFacing(dn), gy = GY(o), sc = ch.sc / 0.407;
    const sF = dn.dot(fence.p.clone().sub(A).setY(0));   // the fence along the path
    const s0 = Math.max(0, sF - 0.75 * sc), s1 = Math.min(L, sF + 0.75 * sc), top = fence.top;
    if (k < 0.3 || k > 0.72) { const u = k < 0.3 ? k / 0.3 : (k - 0.72) / 0.28, s = k < 0.3 ? s0 * u : s1 + (L - s1) * u, pp = A.clone().addScaledVector(dn, s);
      if (k > 0.72 && u < 0.18) { const c0 = still(id, pp, ry, t, o, o.face ?? 'brave'); SET.aim(id, 'LegL', 0.3, 0, -0.08); SET.aim(id, 'LegR', -0.2, 0, 0.08); SET.aim(id, 'ArmL', 0.6, 0, -0.5); SET.aim(id, 'ArmR', 0.6, 0, 0.5); tilt(c0, ry, 0.22); SET.groundFeet(id, gy); return { ch: c0 }; }
      return { ch: SET.run(id, pp, ry, (o.dist0 ?? 0) + s, t, { face: o.face ?? 'brave', gy: o.gy, lean: 0.14 }) }; }
    const u = (k - 0.3) / 0.42, s = s0 + (s1 - s0) * u, pp = A.clone().addScaledVector(dn, s);
    const c0 = still(id, pp, ry, t, o, o.face ?? 'brave');
    const tuck = Math.sin(PI * u);
    SET.aim(id, 'LegL', 1.35 * tuck + 0.2, 0, -0.1); SET.aim(id, 'LegR', 1.1 * tuck + 0.1, 0, 0.12 + 0.2 * tuck);
    tilt(c0, ry, -0.12 * tuck + 0.1, 0.1 * tuck);
    SET.aim(id, 'ArmR', 0.5, 0, 1.2 * tuck + 0.3);
    // height: the body rises so that every sampled point near the fence plane is above the top (+0.05), ground otherwise
    c0.g.position.y = gy(pp.x, pp.z); c0.g.updateMatrixWorld(true); SET.groundFeet(id, gy);
    const band = 0.09 + 0.12 * sc; let need = 0;
    for (const q of cornersOf(id, ['LegL', 'LegR', 'Torso', 'ArmR'])) { const sd = dn.dot(q.clone().sub(fence.p).setY(0)); if (Math.abs(sd) < band) need = Math.max(need, top + 0.05 - q.y); }
    const arc = 0.15 * sc * tuck; c0.g.position.y += need + arc; c0.g.updateMatrixWorld(true);
    // the near (left) hand on the top rail, beside the path
    const rail = fence.p.clone().addScaledVector(rightOf(ry), -0.45 * sc); rail.y = top + 0.01; const R2 = rail.clone().addScaledVector(dn, dn.dot(pp.clone().sub(rail).setY(0)) * 0);
    const { O, Lh } = armSph(id, 'ArmL'); let err = null; if (O.distanceTo(R2) < Lh * 1.02) { SET.reach2(id, 'ArmL', R2); err = SET.hand(id, 'ArmL').distanceTo(R2); } else SET.aim(id, 'ArmL', 0.9, 0, -0.3);
    if (id === 'mia') SET.tails('mia', 0.5 * tuck);
    return { ch: c0, err, lift: need }; };
  // ---- pulling the wagon
  SET.pullWagon = (id, p, ry, dist, t, o = {}) => { const ch = SET.run(id, p, ry, dist, t, { ...o, face: o.face ?? 'brave', back: o.back ?? 0.25, lean: o.lean ?? 0.14 });
    let hand; if (o.handle) { SET.reach2(id, 'ArmR', o.handle); hand = SET.hand(id, 'ArmR'); } else { SET.aim(id, 'ArmR', -0.55, 0, 0.12); hand = SET.hand(id, 'ArmR'); }
    SET.hands && SET.hands(id, null, 'fist'); return { ch, hand }; };
  SET.liftWagon = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, o.face ?? 'brave'); ground(id, o); const f = fwdOf(ry), rt = rightOf(ry), sc = ch.sc / 0.407;
    ch.g.updateMatrixWorld(true); const tc = ch.P.Torso.getWorldPosition(v3());
    const L = o.L || tc.clone().addScaledVector(f, 1.0 * sc * 0.407 * 2.2).addScaledVector(rt, -0.4 * sc * 0.407 * 2).add(v3(0, 0.15 * sc, 0));
    const R = o.R || tc.clone().addScaledVector(f, 1.0 * sc * 0.407 * 2.2).addScaledVector(rt, 0.4 * sc * 0.407 * 2).add(v3(0, 0.15 * sc, 0));
    SET.reach2(id, 'ArmL', L); SET.reach2(id, 'ArmR', R); tilt(ch, ry, -0.06); SET.groundFeet(id, GY(o)); SET.hands && SET.hands(id, 'fist', 'fist');
    return { ch, L: SET.hand(id, 'ArmL'), R: SET.hand(id, 'ArmR') }; };
  // ---- Dad's grocery bags
  SET.carryBags = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, o.t0 ?? t, o, o.face ?? 'normal'); ground(id, o); const sh = o.shake ?? 0, dr = sm(0, 1, o.drop ?? 0);
    // review 2: HUGGING the two paper bags to his chest. The old cradle (arms forward-down 0.8, a bag in front of each fist) left the
    // bags hanging in the air in front of the hands. Now the bags stand side by side against his belly, bottoms at the hip line,
    // and his straight arms come forward along their OUTER sides (each bag squeezed between an arm and the other bag): the arm
    // blocks touch the bags' sides, nothing passes through. shake 0..1 the arms tremble (growing); drop 0..1 the RIGHT arm falls
    // to his side (its bag is then unsupported: R = null, the props / act drop it).
    const tr = sh * (0.035 * Math.sin(t * 33) + 0.02 * Math.sin(t * 51 + 1)), pit = o.pitch ?? 0.95;
    rotJ(ch, 'Torso', -0.03 - 0.02 * sh);
    SET.aim(id, 'ArmL', pit + tr, 0, -0.015); SET.aim(id, 'ArmR', (pit - tr) * (1 - dr) + 0.04 * dr, 0, 0.015 * (1 - dr) + 0.06 * dr);
    SET.tremble(id, 0.012 * sh, t); SET.groundFeet(id, GY(o)); SET.hands && SET.hands(id, 'cup', dr > 0.3 ? 'open' : 'cup');
    ch.g.updateMatrixWorld(true); const f = fwdOf(ry), rt = rightOf(ry), s = o.bagScale ?? 1.0;
    const bag = o.bag || [0.48 * s, 0.32 * s, 0.62 * s];
    const T0 = SET.partBox(id, 'Torso'), tc = T0.c, axes = [0, 1, 2].map(k => ({ a: T0.ax[k], h: T0.h[k] }));
    const ext = d => axes.reduce((m, A) => m + Math.abs(A.a.dot(d)) * A.h, 0);   // the torso half-size along a world direction
    const front = ext(f), halfW = ext(rt), hip = tc.y - ext(v3(0, 1, 0));
    // the arms' inner faces: the bag's outer side sits there (never wider than the torso half)
    const inner = arm => { const B = SET.partBox(id, arm); const d = Math.abs(B.c.clone().sub(tc).dot(rt)); return d - B.ax.reduce((m, a, k) => m + Math.abs(a.dot(rt)) * B.h[k], 0); };
    const anchor = (arm, sgn) => { const xi = Math.max(bag[0] / 2 + 0.01, Math.min(inner(arm) - bag[0] / 2 - 0.005, halfW)); const c = tc.clone().addScaledVector(rt, sgn * xi).addScaledVector(f, front + bag[1] / 2 + 0.012);
      c.y = hip + (o.lift ?? 0.12) * ch.sc / 0.407; return { p: c, q: new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry + (sgn < 0 ? PI : 0)), yaw: ry + (sgn < 0 ? PI : 0), hand: SET.hand(id, arm) }; };
    const L = anchor('ArmL', -1), R = dr < 0.15 ? anchor('ArmR', 1) : null;
    // the props' SET.bag18 defaults to scale 1.4 (a 0.87 m bag, the produce at his ears): place() poses them at scale s (1.0)
    const place = () => { const B = SET.bag18; if (!B) return; B[0].pose({ p: L.p, yaw: L.yaw, s }); if (R && B[1]) B[1].pose({ p: R.p, yaw: R.yaw, s }); };
    return { ch, L, R, dropped: dr >= 0.15, bag, place }; };
  // ---- yank a plug
  SET.yank = (id, p, ry, plug, k, t, o = {}) => { const ch = CH[id], gy = GY(o), f = fwdOf(ry);
    const place = (th, lean) => { const c0 = still(id, p, ry, o.t0 ?? 0.3, o, 'grin'); tilt(c0, ry, -lean); SET.bend(id, th); SET.groundFeet(id, gy); return c0; };
    const fd = th => { place(th, 0); const { O, Lh } = armSph(id, 'ArmR'); return O.distanceTo(plug) - Lh * 0.99; };
    let th = 0; if (fd(0) > 0) { let lo = 0, hi = 0.9; for (let n = 0; n < 14; n++) { const m = (lo + hi) / 2; if (fd(m) > 0) lo = m; else hi = m; } th = hi; }
    const a = sm(0.4, 0.55, k), up = sm(0.55, 0.8, k);
    const c0 = place(th * (1 - a), 0.22 * a * (1 - up) + 0.04 * up);
    let hand;
    if (k < 0.4) { const J = c0.P.ArmR; SET.aim(id, 'ArmR', 0.1, 0, 0.08); const q0 = J.quaternion.clone(), p0 = J.position.clone(); SET.reach2(id, 'ArmR', plug);
      const w = sm(0, 0.35, k); J.quaternion.copy(q0.slerp(J.quaternion.clone(), w)); J.position.copy(p0.lerp(J.position.clone(), w)); }
    else if (k < 0.55) { SET.aim(id, 'ArmR', 0.9 - 0.5 * a, 0, 0.15); }
    else SET.aim(id, 'ArmR', 0.4 + 2.35 * up, 0, 0.15 + 0.15 * up);
    SET.aim(id, 'ArmL', 0.25 + 0.4 * up, 0, -0.35 * up - 0.08);
    SET.groundFeet(id, gy); hand = SET.hand(id, 'ArmR'); SET.hands && SET.hands(id, null, k > 0.38 ? 'fist' : 'open');
    c0.setFace(o.face ?? (k < 0.3 ? 'wow' : 'grin')); if (id === 'mia') SET.tails('mia', 0.3 * a * (1 - up) + 0.15 * up);
    return { ch: c0, hand, out: k >= 0.5 }; };
  // ---- the stiff hug
  SET.hugStiff = (small, big, t, o = {}) => { const B = CH[big], Sm = CH[small]; B.g.updateMatrixWorld(true);
    const bt = B.P.Torso.getWorldPosition(v3()), bq = B.P.Torso.getWorldQuaternion(new THREE.Quaternion()), bf = v3(0, 0, -1).applyQuaternion(bq).setY(0).normalize(), br = v3(1, 0, 0).applyQuaternion(bq).setY(0).normalize();
    const dir = (o.from ? o.from.clone().sub(bt).setY(0).normalize() : bf), ry = ryFacing(dir.clone().negate()), sb = B.sc / 0.407;
    let D = 0.55 * sb + 0.3 * Sm.sc / 0.407; let pp;
    const put = () => { pp = bt.clone().addScaledVector(dir, D); pp.y = GY(o)(pp.x, pp.z); E.S(small, pp, ry, { t: o.t0 ?? 0.4, face: o.face ?? 'tears', calm: true, nostance: true, headY: 0.4 }); SET.groundFeet(small, GY(o));
      const side = v3().crossVectors(v3(0, 1, 0), dir).normalize();
      for (const [arm, s] of [['ArmL', 1], ['ArmR', -1]]) SET.reach2(small, arm, bt.clone().addScaledVector(side, s * 1.05 * sb).addScaledVector(dir, -0.45 * sb).add(v3(0, (o.up ?? 0.35) * sb, 0)));
      if (small === 'mia') SET.tails('mia', 0.1); };
    put(); for (let n = 0; n < 16; n++) { if (!SET.clash(small, big, { tol: 0.006 }).length) break; D += 0.03; put(); }
    return { clash: o.check ? SET.clash(small, big, { tol: 0.006 }) : null, p: pp }; };
  // ---- along a polyline
  SET.pathAt = (pts, s) => { let acc = 0; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], L = a.distanceTo(b); if (s <= acc + L || i === pts.length - 2) { const u = cl((s - acc) / L); return { p: a.clone().lerp(b, u), ry: ryFacing(b.clone().sub(a)) }; } acc += L; } return { p: pts[0].clone(), ry: 0 }; };
  SET.chase = (id, pts, s, t, o = {}) => { const { p, ry } = SET.pathAt(pts, s); const ch = SET.run(id, p, ry, s, t, { face: o.face ?? 'brave', ...o }); return { ch, p, ry }; };
  // ---- crouch
  SET.crouch = (id, p, ry, k, t, o = {}) => { const ch = SET.kneel(id, p, ry, k, t, { face: o.face ?? 'huge', arms: 'down', gy: o.gy });
    rotJ(ch, 'Torso', -0.3 * k); SET.aim(id, 'ArmL', 0.55 * k, 0, -0.1); SET.aim(id, 'ArmR', 0.55 * k, 0, 0.1); rotJ(ch, 'Head', 0.25 * k); SET.groundAll(id, GY(o)); return ch; };
  // ---- whispers / faces of the body
  SET.whisperSide = (id, p, ry, t, o = {}) => { const ch = SET.freeze(id, p, ry, t, { face: 'huge', gy: o.gy });
    let yaw = 0; if (o.to) { const d = o.to.clone().sub(p).setY(0); yaw = cl((ryFacing(d) - ry + 3 * PI) % (2 * PI) - PI, -0.35, 0.35); }
    rotJ(ch, 'Head', 0, yaw * 0.6, 0);
    if (id === 'dan') ch.setFace(o.face ?? 'whisper'); else ch.setFace(o.face ?? (Math.floor(t / (o.per ?? 0.4)) % 2 ? 'dartR' : 'dartL'));
    if (o.tremble) SET.tremble(id, o.tremble, t); return ch; };
  SET.facepalm = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'happy'); ground(id, o); rotJ(ch, 'Head', -0.15); ch.g.updateMatrixWorld(true);
    const hm = ch.P.HeadMesh, F = hm.localToWorld(v3(0, 0.34, -0.66)), n = v3(0, 0, -1).applyQuaternion(hm.getWorldQuaternion(new THREE.Quaternion())).normalize();
    // review 2: the palm stood 0.26-0.35 INSIDE the head (the arm block's inner corner): back the hand off the forehead along the
    // face normal until the arm is clear of the head (the palm then rests on the brow, the face still covered)
    let r = null; for (let a = 0.02; a <= 0.4; a += 0.03) { r = SET.handAt(id, 'ArmR', F, n, a * ch.sc / 0.407); if (!SET.selfClash(id).some(c => /ArmR/.test(c.a + c.b) && /Head/.test(c.a + c.b))) break; }
    SET.hands && SET.hands(id, null, 'flat'); SET.aim(id, 'ArmL', 0.1, 0, -0.08); return { ch, err: r.err }; };
  // ---- review 2: Dad frozen MID-SHAVE (line 6): the razor in his right fist, its head ON the foamy (right) cheek, the handle down
  // and out; the left hand resting forward (on the basin edge, if o.basin). Returns { ch, razor: { p, q, s } (SET.razor18pose(p, q) +
  // SET.razor18.scale.setScalar(s): t18_razor's origin = the grip, head toward its +Y), err, gap }
  SET.shave = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'huge'); ground(id, o); rotJ(ch, 'Head', 0.12, 0.3, -0.08); ch.g.updateMatrixWorld(true);   // chin up, the head turned to show the razor its cheek
    const hm = ch.P.HeadMesh; hm.geometry.computeBoundingBox(); const hb = hm.geometry.boundingBox, hc = hm.localToWorld(hb.getCenter(v3()));
    let cheek; if (K.foam) { K.foam.updateMatrixWorld(true); const fb = new THREE.Box3().setFromObject(K.foam); cheek = fb.isEmpty() ? null : fb.getCenter(v3()); }
    if (!cheek) cheek = hm.localToWorld(v3(hb.max.x * 0.8, hb.min.y + (hb.max.y - hb.min.y) * 0.3, hb.min.z * 0.75));
    const f = fwdOf(ry), out = cheek.clone().sub(hc).setY(0).normalize(), sc = ch.sc / 0.407;
    const S0 = cheek.clone().addScaledVector(out, 0.035 * sc).addScaledVector(f, 0.03 * sc);             // where the razor head touches
    // the straight R6 arm puts the fist on a sphere round the shoulder that stops SHORT of the cheek (Dad: shoulder -> cheek 0.86,
    // arm 0.72): a fist beside the cheek is impossible (only above the head or ~0.5 in front of the face). So the arm aims AT the
    // cheek, the fist stops at the jaw line just outside / in front of it, and the razor (its own size, 1.3 .. o.maxS 1.9) bridges
    // the last 0.14 to the foam. Of a few aim points round the cheek: the least arm-into-head overlap (the arm grazes the jaw, it
    // does not cross the mouth), then the shortest razor gap.
    const A0 = armSph(id, 'ArmR'); let best = null;
    const ovl = () => { const d = SET.selfClash(id, { tol: -1 }).filter(k => /ArmR/.test(k.a + k.b) && /Head/.test(k.a + k.b)); return d.length ? d[0].d : 0; };
    for (const a of [0, 0.1, 0.2, 0.3]) for (const c of [0, 0.1, 0.2]) for (const b of [-0.35, -0.22, -0.1, 0]) {
      const tg = S0.clone().addScaledVector(f, a * sc).addScaledVector(out, c * sc).add(v3(0, b * sc, 0)); SET.reach2(id, 'ArmR', tg);
      const h = SET.hand(id, 'ArmR'), gap = h.distanceTo(S0), ov = ovl(), lat = h.clone().sub(hc).dot(out);
      // (+ the fist LOW at the jaw, not over the eyes: from the mirror the razor then shows, rising from the fist to the foam)
      const low = Math.max(0, h.y - (S0.y - 0.12 * sc));
      const score = Math.max(0, ov - 0.06 * sc) * 4 + Math.max(0, gap - 1.9 * 0.118) * 3 + gap * 0.2 + low * 2 + (lat > 0 ? 0 : 1); if (!best || score < best.s) best = { s: score, tg, gap, ov }; }
    SET.reach2(id, 'ArmR', best.tg); const r = { err: 0 };
 SET.hands && SET.hands(id, o.basin ? 'flat' : null, 'fist');
    SET.aim(id, 'ArmL', o.basin ? 0.55 : 0.12, 0, -0.06);
    ch.g.updateMatrixWorld(true); const h = SET.hand(id, 'ArmR'), y = S0.clone().sub(h).normalize(), z0 = hc.clone().sub(h).normalize();
    const x = v3().crossVectors(y, z0).normalize(), z = v3().crossVectors(x, y).normalize();
    const q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const s = cl(h.distanceTo(S0) / 0.118, 1.3, o.maxS ?? 1.9);   // the razor scale (t18_razor: grip origin, head at +0.118 Y)
    return { ch, razor: { p: h, q, s }, err: Math.max(0, h.distanceTo(S0) - s * 0.118), gap: best.gap, ov: best.ov, cheek: S0 }; };
  SET.reachTo = (id, arm, X) => { const { O, Lh } = armSph(id, arm); SET.reach2(id, arm, X); return SET.hand(id, arm).distanceTo(X); };
  SET.lick = (id, p, ry, t, o = {}) => { const ch = o.sit ? SET.sitOn(id, o.seat, ry, t, { face: o.face ?? 'lick' }) : still(id, p, ry, t, o, 'lick'); if (!o.sit) ground(id, o);
    ch.setFace(o.face ?? 'lick'); ch.g.updateMatrixWorld(true); const m = SET.mouth17(id), sc = ch.sc;
    // the fist as close under the mouth as the straight R6 arm allows (on a ray from the mouth, forward-down); the cone's axis
    // runs from the fist up to the scoop just in front of the tongue (props: a cone of that length on that axis)
    const cone = m.p.clone().addScaledVector(m.f, 0.3 * sc);
    const r = SET.handAt(id, 'ArmR', cone, m.f.clone().multiplyScalar(0.55).add(v3(0, -1, 0)).normalize(), 0.5 * sc); SET.hands && SET.hands(id, null, 'fist');
    SET.aim(id, 'ArmL', 0.1, 0, -0.08); if (id === 'dad') K.dad.cream = K.dad.cream ?? !!o.cream;
    const hand = SET.hand(id, 'ArmR'); return { ch, hand, cone, axis: cone.clone().sub(hand).normalize(), len: cone.distanceTo(hand), err: r.err }; };
  SET.drive = (id, seat, ry, t, o = {}) => { const ch = SET.sitOn(id, seat, ry, t, { face: o.face ?? 'happy' }); const f = fwdOf(ry), rt = rightOf(ry); ch.g.updateMatrixWorld(true);
    const C = o.wheel || ch.P.Torso.getWorldPosition(v3()).addScaledVector(f, 1.6 * ch.sc).add(v3(0, 0.1 * ch.sc, 0)), r = o.r ?? 0.75 * ch.sc;
    const up = v3(0, 1, 0), errs = [];
    for (const [arm, s] of [['ArmL', -1], ['ArmR', 1]]) { const X = C.clone().addScaledVector(rt, s * r * 0.866).addScaledVector(up, r * 0.5); SET.reach2(id, arm, X); errs.push(SET.hand(id, arm).distanceTo(X)); }
    SET.hands && SET.hands(id, 'fist', 'fist'); return { ch, wheel: C, err: Math.max(...errs) }; };
  SET.collarPull = (big, small, o = {}) => { const S2 = CH[small]; S2.g.updateMatrixWorld(true); const tq = S2.P.Torso.getWorldQuaternion(new THREE.Quaternion());
    const X = S2.P.Torso.localToWorld(v3(0, 0.85, 0.62)); const err = SET.reachTo(big, 'ArmR', X); SET.hands && SET.hands(big, null, 'fist'); return err; };
  SET.sitCheer = (id, seat, ry, t, o = {}) => { const ch = SET.sitOn(id, seat, ry, t, { face: o.face ?? 'laugh' }); const j = 0.06 * Math.sin(t * 9);
    SET.aim(id, 'ArmL', -0.1, 0, -2.55 - j); SET.aim(id, 'ArmR', -0.1, 0, 2.55 + j); rotJ(ch, 'Head', 0.15); SET.hands && SET.hands(id, 'fist', 'fist'); return ch; };
  SET.shout = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'scream'); ground(id, o); const j = 0.04 * Math.sin(t * 13);
    SET.aim(id, 'ArmL', 0.55 + j, 0, -0.45); SET.aim(id, 'ArmR', 0.55 - j, 0, 0.45); tilt(ch, ry, 0.1); rotJ(ch, 'Head', 0.1); SET.groundFeet(id, GY(o)); SET.hands && SET.hands(id, 'five', 'five'); return ch; };
  SET.balloon = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o, 'happy'); ground(id, o); const sl = sm(0, 1, o.slip ?? 0);
    SET.aim(id, 'ArmR', 2.45 - 0.35 * sl, 0, 0.22); SET.aim(id, 'ArmL', 1.15, 0, 0.18); rotJ(ch, 'Head', 0.25 * sl);
    SET.hands && SET.hands(id, 'fist', sl > 0.4 ? 'open' : 'fist'); ch.g.updateMatrixWorld(true);
    return { ch, cone: SET.hand(id, 'ArmL'), string: SET.hand(id, 'ArmR') }; };
  SET.sitUp = (id, p, ry, k, t, o = {}) => { const ch = E.S(id, p, ry, { t, sit: 1, calm: true, face: o.face ?? 'huge', nostance: true }); const kk = sm(0, 1, k);
    // the legs stay along the ground: the body rolls back about the hip by (1 - k) * 90 deg, the legs come up relative to it
    for (const leg of ['LegL', 'LegR']) rotJ(ch, leg, -(1 - kk) * PI / 2 * 0.98);
    ch.g.updateMatrixWorld(true); const hip = ch.P.Torso.localToWorld(v3(0, -1, 0)); tilt(ch, ry, -(1 - kk) * PI / 2 * 0.98); ch.g.updateMatrixWorld(true);
    const hip2 = ch.P.Torso.localToWorld(v3(0, -1, 0)); ch.g.position.add(hip.sub(hip2)); SET.groundAll(id, GY(o)); return ch; };
  // ---- the paperboy's cap in the hand / back on
  SET.capOn = (id, p, ry, k, t, o = {}) => { SET.cap(id, 'hand', { k }); const ch = CH[id]; ch.g.updateMatrixWorld(true);
    const cap = K.pcap; if (!cap || !K.capRest) return null; const par = K.capRest.par;
    cap.position.copy(K.capRest.p); cap.quaternion.copy(K.capRest.q); cap.updateMatrixWorld(true);
    const onHead = cap.getWorldPosition(v3()), qHead = cap.getWorldQuaternion(new THREE.Quaternion());
    cap.geometry.computeBoundingBox(); const ctr = cap.localToWorld(cap.geometry.boundingBox.getCenter(v3()));
    const f = fwdOf(ry), rt = rightOf(ry), sc = ch.sc / 0.407;
    const hip = ch.P.Torso.localToWorld(v3(1.0, -0.6, -1.4)), u = sm(0, 1, k);
    const mid = ctr.clone().add(v3(0, 0.35 * sc, 0)).addScaledVector(f, 0.4 * sc);
    const at = u < 0.6 ? hip.clone().lerp(mid, u / 0.6) : mid.clone().lerp(ctr, (u - 0.6) / 0.4);
    const qy = new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), ry), qHand = qy.clone().multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.8));
    const qq = qHand.clone().slerp(qHead, sm(0.4, 1, u));
    // world pose: the cap's centre at `at` with orientation qq -> its node (parent) local
    const off = ctr.clone().sub(onHead).applyQuaternion(qHead.clone().invert()), wp = at.clone().sub(off.applyQuaternion(qq));
    const pinv = par.matrixWorld.clone().invert(); cap.position.copy(wp.applyMatrix4(pinv)); cap.quaternion.copy(par.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(qq)); cap.updateMatrixWorld(true);
    if (u < 0.999) { const e = SET.reachTo(id, 'ArmR', at.clone().add(v3(0, -0.05 * sc, 0))); SET.hands && SET.hands(id, null, 'claw'); return { at, err: e }; }
    return { at, err: 0 }; };

  // ------------------------------------------------------------------------------------------- 6 reset
  K.reset = () => { for (const [name, list] of Object.entries(K.pools)) { const n = K.used[name] || 0; for (let k = 0; k < n; k++) { list[k].position.copy(OFF); list[k].visible = false; } K.used[name] = 0; }
    K.undress(); };
  K.defaults = () => { for (const id of Object.keys(CH)) SET.shoes(id, true); };
  K.reset(); K.defaults();
  console.warn('cast18 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'dad', 'mom', 'pboy', 'jog', 'gma'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))),
    'parts', ['half', 'foam', 'fbrows', 'fbeard', 'cream', 'icecap', 'satchel', 'band', 'pcap'].filter(k => K[k]).join(','));
  return K;
}

// (order: the frost colours are put back BEFORE cast17's undress resets the head tint; the shoes default after it)
export function castReset18(E) { if (K && K.reset) K.reset(); castReset17(E); if (K && K.defaults) K.defaults(); }
// after the shot: cast17's dressing (shoes, tint, tails, hands) then the #18 switches (Dad's look, the frost over the tint, the cap)
export function castAfter18(E) { castAfter17(E); if (K && K.applyDress) K.applyDress(); }
