// s23 "Never Look Back": THE CAST layer (cast part). Installed by sets.js cast() right AFTER fix22 (cast22.js), so every helper
// here goes through the #22 safety layer (reach clamps, eased switches, sit gating, the R6 head clamp, the arm net). Docs:
// docs/CAST_23.md. Proof: web/test/cast23t.js (TEST=cast23t: lineup + pose sheets; LINES=0-N node src/qa22.js on every pose).
// Modelled parts: src/models/t23_cast.py -> assets/t23_cast.glb (flat cap, neck brace, Zoe's hair + ponytail + hood + backpack,
// the briefcase, the bread bag); faces: src/faces_r23.py -> faces/r23_* + dg_r23_* (squeeze, twitch, stiff, cheer, gasp, point).
// LIB props read (never written): assets/gd_plush_bunny.glb (Mia's bunny), assets/t14_prop_boule.glb (the baker's biggest loaf),
// cast17's Shoe17 sneaker meshes (Mia's small YELLOW shoes + the loose shoe prop), cast15's walking stick (Grandpa's cane),
// cast19's broom (SET.broomProp).
//
// WHO (ids)  avatar        #23 look                                                                                 height (x Daniel)
//   dan      av2_daniel    GLASSES on every face (dg_ automatic, the r23 faces too), DARK hair, the blue hoodie, jeans, red
//                          sneakers (all older layers, unchanged). Mia's yellow shoe in his hoodie pocket: SET.pocketShoe23(true)   1.00
//   mia      av2_sophie    yellow overalls + two pigtails (older layers), BOTH feet in small YELLOW shoes (cast17's sneaker,
//                          recoloured); SET.miaShoe23(1) = her LEFT shoe gone (the white sock shows): lines 14 ->. Bunny:
//                          SET.carry23('mia', 'ArmL', 'bunny')                                                              0.81
//   mom      av2_mom       the GREEN CARDIGAN + brown bun (cast21); the paper BREAD BAG: SET.carry23('mom', 'ArmR', 'breadbag')  1.19
//   gpa      av_crowd_20   GRANDPA: white hair, a MAROON CARDIGAN (painted over cast15's coat: V over a white shirt, buttons,
//                          pockets), the BIG WHITE NECK BRACE (bpy, on the torso: his head is locked inside it, yaw +-0.08,
//                          pitch +-0.08: the tank gag), the CANE = cast15's stick (SET.stickAt). cast15's scarf + bag hidden   1.16
//   pike     av_crowd_04   MR. PIKE: tall, a long BROWN COAT (painted: lapels, a cream shirt + a dark tie, buttons, pockets,
//                          cuffs), dark grey trousers, the FLAT CAP (bpy tweed, fitted over his hair), his mustache; the
//                          BRIEFCASE: SET.carry23('pike', 'ArmR', 'briefcase')                                              1.33
//   baker    av_lunchlady  MR. PIKE's WIFE, the baker (cast15): white chef's jacket + the baker's hat (toque); a WHITE APRON is
//                          painted over the lower jacket + the legs top (a waist band + a pocket)                          1.20
//   zoe      av_zoe        ZOE (Daniel's classmate): a PURPLE HOODIE (painted body + bpy hood + drawstrings, a kangaroo pocket),
//                          blue jeans, dark brown hair + a high PONYTAIL (bpy; her pink buns hidden), the PINK BACKPACK worn
//                          (bpy; SET.pack23(false) takes it off: the act drops SET.propAt23('pack', ...))                   0.97
//   townsfolk v0..v35, t1..t6, k1..k8 (older layers): brooms (SET.broom23), the robot walk, the rooftop crew (lieProne23, cheer23)
//
// FACES. SET.face23(id, mood) -> a face name. New r23 faces: 'squeeze' (Daniel 22: eyes squeezed shut, bracing), 'twitch' (Mia 5),
//   'stiff' (the robot walk 3), 'cheer' (rooftops 24-25), 'gasp' (the nest 33), 'point' (Daniel 17 "Me.").
//   Older: 'friendly'/'normal' calm, 'fright'/'huge' scared, 'realise' (r21), 'brave', 'happy'/'grin', 'flour' (the beaming baker),
//   'yep' (r22, eyes wide), 'whisper', 'closed', 'shout' (r21), 'awe' (r21: looking up).
//
// POSE HELPERS: every one is a PURE function of its arguments (call it every frame), grounds the feet on o.gy (default SET.gy) or
//   declares its contact (SET.qaState22: 'air' when off the ground), and returns { ch, ... measurements }. Turns and switches are
//   eased over >= 0.25 s inside the helper (SET.ramp22 / sm), so the act passes plain word times.
//   SET.robotWalk23(id, p0, ry, t, o)       THE ROBOT WALK (3): walking straight ahead along ry from p0 (o.speed 1.05 m/s x size,
//                                          o.dist overrides), stiff: arms locked straight down with a tiny swing, head locked
//                                          forward, eyes front ('stiff'). Returns { ch, p }
//   SET.turn23(id, p, ry0, ry1, t, t0, o)  TURNING AROUND on the spot from ry0 to ry1, starting at t0 over o.dur (0.8 s, eased),
//                                          the feet stepping round (alternate small leg lifts, no foot below the ground), the head
//                                          leads a little (within the clamp). o.stiff (Grandpa: the whole body, the head locked,
//                                          slow shuffles = the TANK gag), o.face / o.face1 (after the turn). Returns { ch, ry }
//   SET.twitch23(id, p, ry, t, times, o)    MIA's HEAD TWITCH (5): at each time in times a sideways head jerk (yaw 0.32 + roll
//                                          0.12, up 0.25 s / hold 0.1 / back 0.3 s) with the 'twitch' face while it lasts
//   SET.steady23(dan, mia, t, o)            DANIEL STEADIES HER HEAD with two fingers (5): Daniel at o.side (+1 = on Mia's right)
//                                          facing her; his near arm up, the hand 'two', the two fingertips ON her temple (the head
//                                          cylinder): the stance distance is solved so the gap is 0..1 cm. Returns { gap, tip }
//   SET.fingerUp23(id, p, ry, t, o)         GRANDPA's raised finger (6): the right forearm... (R6: the whole arm) up in front, the
//                                          hand 'point' straight up, face 'normal'; o.wag a small wag
//   SET.pikeTurn23(id, p, ry, k, t, o)      MR. PIKE (0, 2, 34): k 0 = walking along ry .. 1 = STOPPED MID-STRIDE, HALF-TURNED back
//                                          (the body turned o.turn = 1.25 rad toward his left shoulder / the church), the FRONT
//                                          foot raised o.hover (6 cm) over the ground ahead (the rear foot carries him: 'feet'),
//                                          the briefcase in his right hand (o.case !== false). Returns { ch, front } (front = the
//                                          front sole centre, world: put the ajar cover under it)
//   SET.held23(id, C, ry, t, o)             HELD AROUND THE TORSO by the talons (0, 10, 13, 15, 34): the torso centre at C, facing
//                                          ry, o.tilt, arms o.arms ('up' | 'limp' | 'reach'), legs dangling + kicking (o.kick);
//                                          declares 'air'. (= SET.grabbed22 with the torso anchor + the #23 faces)
//   SET.hangFrom23(id, X, t, o)             HANGING by o.arms ('R' | 'L' | 'both') from world point X (a claw toe, Mia's foot), the
//                                          arm(s) straight up, the body below, legs swinging; declares 'air'. o.swing, o.face
//   SET.grabHand23(a, aArm, b, bArm, o)     after both are posed: hand in hand (the two arms solved to one meeting point, cast15
//                                          handInHand), both hands 'fist'. Returns { gap } (m, hand ends)
//   SET.land23(id, p, ry, t, tLand, o)      LANDING (14): before tLand hanging / dropping is the act's; from tLand a crouch that
//                                          rises back to standing over 0.5 s, feet on the ground every frame
//   SET.pointSelf23(id, p, ry, t, o)        "Me." (17): the right arm across in front of him (R6 arms are rigid: the hand end one arm
//                                          length from the shoulder, clear of the hoodie by the arm's half width), the index finger
//                                          turned back at his chest as far as the tip stays >= 1.5 cm in front of it, face 'point'.
//                                          Returns { hand (m off the target), tipFront (m in front of the chest) }
//   SET.kneeKnock23(id, p, ry, t, o)        "My legs shake" (20): the legs shake fast (alternate small pitch + an inward roll,
//                                          clash-checked), the body trembles, feet grounded every frame; o.k 0..1
//   SET.stumbleBack23(id, p0, ry, t, t0, o) STUMBLING BACK (25): from t0 a few quick steps backwards (o.dist 0.9 m) facing ry,
//                                          leaning back, both arms up in front (fending), face 'fright'. Returns { p }
//   SET.liftNet23(id, A, B, t, o)           LIFTING THE NET EDGE (31): both fists ON the edge points A, B (sorted to his left / right),
//                                          facing o.dir, the stance distance solved so both are in reach (o.lean). Returns { errL, errR, back }
//   SET.lieProne23(id, P, N, dir, t, o)     LYING FLAT face down on a (roof) plane P, N, head toward dir, chin up looking ahead,
//                                          arms forward flat; the torso front ON the plane (+4 mm). Declares 'lie'
//   SET.cheer23(id, p, ry, t, o)            CHEERING (24-25): both arms pumping up, little hops (o.hop), face 'cheer'; o.gy
//   SET.broom23(id, p, ry, t, o)            A TOWNSPERSON WITH A BROOM (16): the broom upright at his right side like a spear, the
//                                          bristles on the ground, the right hand round the handle. Returns { broom }
//   SET.ripNet23(id, p, ry, k, t, o)        GRANDPA RIPS THE NET OFF THE WALL (16): both hands forward at o.at (world, the net's
//                                          grip line) k 0 reaching .. 1 pulled back + leaning back; returns { hl, hr }
//   SET.jumpUp23(id, p, ry, t, t0, o)       MIA JUMPS UP (33): from t0 a crouch -> hop (o.h 0.45 m) -> land, arms up, 'gasp';
//                                          'air' while off the ground
//   SET.holdUp23(id, p, ry, t, o)           THE BAKER HOLDS UP THE BIGGEST LOAF (35): both arms up-forward, the loaf between the
//                                          hands (placed), face 'flour'. Returns { loaf }
//   SET.wave23(id, p, ry, t, o)             WAVING UP (36): the right arm up waving, the head up (within the clamp), 'happy'
// PROPS (pooled, reset every frame; each returns the Object3D):
//   SET.carry23(id, arm, kind, o)           after the pose: kind ('briefcase' | 'breadbag' | 'bunny' | 'shoe' | 'loaf') in that hand:
//                                          the grip ON the hand end, hanging props hang plumb (no part inside the leg)
//   SET.propAt23(kind, P, Q, o)             kind at a world transform ('pack' = Zoe's loose backpack too)
//   SET.drop23(kind, P0, Q0, t, t0, o)      a prop let go at t0 from P0/Q0: falls (g), lands ON o.gy (lowest point +2 mm), bounces
//                                          once a little, the briefcase spins on the cobbles (o.spin); declares qaRest when down
// DRESSING SWITCHES (this frame, reset each frame): SET.miaShoe23(2|1), SET.pocketShoe23(on), SET.pack23(on) (Zoe, default on),
//   SET.brace23(on) (default on), SET.cap23(on) (default on)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST23_EXTRAS = [['pike', 'av_crowd_04'], ['zoe', 'av_zoe']];
const HEIGHTS23 = { pike: 1.33, zoe: 0.97 };

const LD = new GLTFLoader();
const load = async n => { try { return await LD.loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('cast23: no', n, e && e.message); return null; } };
const [GLB, BUNNY, BOULE] = await Promise.all([load('t23_cast'), load('gd_plush_bunny'), load('t14_prop_boule')]);
const FACES23 = ['r23_squeeze', 'r23_twitch', 'r23_stiff', 'r23_cheer', 'r23_gasp', 'r23_point'];
const SHORT23 = Object.fromEntries(FACES23.map(n => [n.slice(4), n]));
const IMG23 = {};
await Promise.all([...FACES23, ...FACES23.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMG23[n] = im; } catch (e) { console.warn('cast23: face not loaded', n); } }));

export const MOOD23 = {
  dan: { calm: 'friendly', scared: 'fright', realise: 'realise', determined: 'brave', happy: 'happy', squeeze: 'squeeze', wide: 'huge', me: 'point', stiff: 'stiff', gasp: 'gasp' },
  mia: { calm: 'normal', scared: 'fright', twitch: 'twitch', happy: 'grin', gasp: 'gasp', stiff: 'stiff', wide: 'yep', sad: 'tears' },
  gpa: { calm: 'normal', wise: 'normal', shout: 'shout', cheer: 'cheer', scared: 'fright' },
  pike: { calm: 'normal', scared: 'fright', happy: 'happy', gasp: 'gasp' },
  baker: { beam: 'flour', scared: 'fright', happy: 'happy' },
  zoe: { calm: 'normal', scared: 'fright', happy: 'happy', gasp: 'gasp' },
  any: { scared: 'fright', happy: 'happy', calm: 'normal', cheer: 'cheer', stiff: 'stiff', gasp: 'gasp' },
};

let K = null;
export function cast23(E) {
  const { THREE, SET, CH, v3, PI, AVMETA } = E;
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (id, k, x, y = 0, z = 0) => { CH[id].P[k].quaternion.premultiply(_q.setFromEuler(_e.set(x, y, z))); };
  const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const zeroJ = id => { const ch = CH[id]; for (const k of JK) { ch.P[k].quaternion.identity(); ch.P[k].position.copy(ch.base[k]); } };
  const hsh = id => ((E.idHash ? E.idHash(id) : 7) % 1000) / 1000;
  const GY = o => (o && o.gy) || SET.gy;
  const SZ = id => CH[id].sc / 0.407;                     // world metres per stud / 0.407 (Daniel's base = 1 stud 0.407)
  const ST = id => (CH[id] ? CH[id].sc : 0.407) / (CH.dan ? CH.dan.sc : 0.407);   // size vs Daniel
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const world = E.world, OFF = v3(0, -500, 0);
  K = { E, used: {}, pools: {}, sw: {}, dress: {}, worn: {}, log: {} };
  SET.K23 = K;
  const once = (k, ...a) => { if (K.log[k]) return; K.log[k] = 1; console.warn('cast23', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };

  // ------------------------------------------------------------------------------------------------ 0 faces + heights
  for (const [n, im] of Object.entries(IMG23)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT23[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT23[k] : k); }
  SET.face23 = (id, mood) => (MOOD23[id] && MOOD23[id][mood]) || MOOD23.any[mood] || (SET.face22 ? SET.face22(id, mood) : mood);
  { const dIn = CH.dan.g.children[0];
    for (const [id, r] of Object.entries(HEIGHTS23)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  const rest = id => { const ch = CH[id]; for (const k of JK) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); ch.g.scale.set(1, 1, 1); ch.g.updateMatrixWorld(true); };
  { const inner = SET.bodyH, H = {}; const measure = id => { const ch = CH[id], g = ch.g, p0 = g.position.clone(), q0 = g.quaternion.clone(); rest(id);
      const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
      const top = wb(partMesh(ch, 'Head')).max.y, bot = Math.min(wb(partMesh(ch, 'LegL')).min.y, wb(partMesh(ch, 'LegR')).min.y); g.position.copy(p0); g.quaternion.copy(q0); g.updateMatrixWorld(true); return top - bot; };
    SET.bodyH = id => HEIGHTS23[id] && CH[id] ? (H[id] ?? (H[id] = measure(id))) : inner(id); }

  // ------------------------------------------------------------------------------------------------ 1 body paint (cast21's method, own copy)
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
  const paintBody = (id, fn) => { const ch = CH[id]; if (!ch) return null; const src = curMap(ch); if (!src || !src.image) { console.warn('cast23: no body map', id); return null; }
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
  const denim = (base, q) => { const s = 0.93 + 0.1 * nz(q.u * 1400, q.v * 1400) + 0.04 * Math.sin((q.u + q.v) * 3000); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  const dress = (id, tx) => { if (!tx || !CH[id]) return; K.dress[id] = tx; setMap(CH[id], tx); };
  // MR. PIKE: a long BROWN COAT (lapels open over a cream shirt + a dark tie, two buttons, flap pockets, cuffs), dark grey trousers
  if (CH.pike) dress('pike', paintBody('pike', q => {
    const BR = [112, 74, 44], BD = [84, 54, 32], SH = [232, 222, 200], TIE = [58, 40, 52], TR = [70, 70, 76];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22 ? null : flat(BR, q, 0.05);
      if (q.side === 'F') { const v = 0.05 + 0.22 * cl((q.y - 0.5) / 0.5);
        if (d < v) { if (d < 0.05 && q.y > 0.5) return flat(TIE, q, 0.03); if (q.y > 0.88 && d < 0.13 && d > 0.05) return flat(SH.map(c => c * 0.9), q, 0.02); return flat(SH, q, 0.02); }
        if (d < v + 0.09 && q.y > 0.5) return flat(BD, q, 0.04);                                   // the lapels
        if (d < 0.045 && q.y < 0.5) return flat(BD, q, 0.03);                                      // the front opening line
        if (Math.abs(a - 0.56) < 0.035 && (Math.abs(q.y - 0.42) < 0.035 || Math.abs(q.y - 0.24) < 0.035)) return flat([40, 28, 18], q, 0.02);   // buttons
        if (q.y > 0.14 && q.y < 0.3 && d > 0.2 && d < 0.42) return Math.abs(q.y - 0.3) < 0.03 ? flat(BD, q, 0.03) : flat(BR.map(c => c * 0.96), q, 0.05); }
      if (q.side === 'B' && Math.abs(a - 0.5) < 0.015 && q.y < 0.35) return flat(BD, q, 0.03);       // the back vent
      return flat(BR, q, 0.05); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.1) return flat(BD, q, 0.04); return flat(BR, q, 0.05); }
    if (isLeg(q)) { if (q.side === 'D') return null; if (q.y > 0.82) return flat(BR, q, 0.05); return flat(TR, q, 0.06); }   // the coat skirt over the thighs top
    return null; }));
  // ZOE: a PURPLE HOODIE (a kangaroo pocket, a rib hem + cuffs, a centre seam), BLUE JEANS (seams, a hem turn-up)
  if (CH.zoe) dress('zoe', paintBody('zoe', q => {
    const PU = [118, 62, 170], PD = [92, 46, 136], JE = [62, 92, 150], JD = [46, 70, 118];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22 ? flat(PD, q, 0.04) : knit(PU, q);
      if (q.y < 0.08) return knit(PD, q);                                                            // rib hem
      if (q.side === 'F') { if (q.y > 0.1 && q.y < 0.42 && d < 0.3 - 0.12 * (q.y - 0.1) / 0.32 + 0.12) { if (d > 0.27 - 0.12 * (q.y - 0.1) / 0.32 + 0.12 || Math.abs(q.y - 0.42) < 0.025) return knit(PD, q); return knit(PU.map(c => c * 0.94), q); } }
      return knit(PU, q); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.09) return knit(PD, q); return knit(PU, q); }
    if (isLeg(q)) { if (q.side === 'D') return null; if (q.y < 0.07) return denim(JD, q); if ((q.side === 'L' || q.side === 'R') && Math.abs(across(q) - 0.5) < 0.02) return denim(JD, q); return denim(JE, q); }
    return null; }));
  // GRANDPA: a MAROON CARDIGAN (V over a white shirt, cream buttons, two pockets, rib cuffs + hem) over cast15's re-dressed body
  if (CH.gpa) dress('gpa', paintBody('gpa', q => {
    const MR = [128, 40, 48], MD = [100, 28, 36], WH = [238, 236, 228], BT = [236, 224, 196];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.22 ? null : knit(MR, q);
      if (q.side === 'F') { const v = 0.05 + 0.25 * cl((q.y - 0.45) / 0.55);
        if (d < v) return flat(WH, q, 0.02);
        if (d < v + 0.05) { if (a > 0.5 && Math.abs(((q.y * 5) % 1) - 0.5) < 0.12 && q.y < 0.6) return flat(BT, q, 0.02); return knit(MD, q); }
        if (q.y > 0.12 && q.y < 0.32 && d > 0.22 && d < 0.42) return Math.abs(q.y - 0.32) < 0.025 ? knit(MD, q) : knit(MR.map(c => c * 0.95), q); }
      if (q.y < 0.07) return knit(MD, q);
      return knit(MR, q); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.09) return knit(MD, q); return knit(MR, q); }
    return null; }));
  // THE BAKER: a WHITE APRON over the chef's jacket (a waist band, a big front pocket) down over the thighs
  if (CH.baker) dress('baker', paintBody('baker', q => {
    const AP = [250, 250, 246], AD = [222, 222, 216];
    if (q.part === 'T' && q.side === 'F') { if (Math.abs(q.y - 0.42) < 0.03) return flat(AD, q, 0.02); if (q.y < 0.42) { if (q.y > 0.12 && q.y < 0.3 && Math.abs(across(q) - 0.5) < 0.22) return Math.abs(q.y - 0.3) < 0.025 || Math.abs(Math.abs(across(q) - 0.5) - 0.22) < 0.02 ? flat(AD, q, 0.02) : flat(AP, q, 0.02); return flat(AP, q, 0.02); } }
    if (q.part === 'T' && (q.side === 'L' || q.side === 'R' || q.side === 'B') && Math.abs(q.y - 0.42) < 0.03) return flat(AD, q, 0.02);   // the apron strings round the waist
    if (isLeg(q) && q.side === 'F' && q.y > 0.4) return flat(AP, q, 0.02);
    return null; }));

  // ------------------------------------------------------------------------------------------------ 2 the bpy parts (attach to joints)
  const node = n => GLB && GLB.scene.getObjectByName(n);
  const fixMats = o => o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true;
    if (/^t23c_/.test(n.material.name) && !n.material.map && !n.material.userData.lin23) { n.material.color.convertSRGBToLinear(); n.material.userData.lin23 = 1; } } });
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) return null; rest(id); const inner = ch.g.children[0];
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    fixMats(o); o.visible = true; o.name = name + '23'; return o; };
  if (CH.pike) { CH.pike.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && !/mustache/i.test(n.name)) { n.visible = false; n.userData.hide23 = true; } }); K.worn.cap = attach('pike', 'pike_cap', 'Head'); }
  if (CH.gpa) K.worn.brace = attach('gpa', 'gpa_brace', 'Torso');
  if (CH.zoe) { CH.zoe.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name)) { n.visible = false; n.userData.hide23 = true; } });
    K.worn.zhair = attach('zoe', 'zoe_hair', 'Head'); K.worn.ztail = attach('zoe', 'zoe_tail', 'Head'); K.worn.zhood = attach('zoe', 'zoe_hood', 'Torso'); K.worn.pack = attach('zoe', 'zoe_pack', 'Torso'); }
  // older-layer parts that do not belong to the #23 looks: Grandpa's scarf + bread-bag strap (cast15), Zoe's buns
  K.hide = []; if (CH.gpa) CH.gpa.g.traverse(n => { if (n.isMesh && /scarf|gpa_bag/i.test((n.name || '') + ' ' + ((n.parent && n.parent.name) || ''))) K.hide.push(n); });
  for (const id of ['gpa']) if (CH[id]) { const walk = o => { if (/gpa_scarf|gpa_bag/.test(o.name)) K.hide.push(o); for (const c of o.children) walk(c); }; walk(CH[id].g); }
  // MIA's small YELLOW shoes = cast17's sneaker meshes on her legs, recoloured (both shown by default; SET.miaShoe23(1): the left gone)
  K.miaShoes = []; K.miaSocks = []; if (CH.mia) for (const k of ['LegL', 'LegR']) for (const n of CH.mia.P[k].children) { if (n.name === 'Shoe17') K.miaShoes.push(n); if (n.name === 'Sock17') K.miaSocks.push(n); }
  for (const s of K.miaShoes) s.traverse(n => { if (n.isMesh) { n.material = n.material.clone(); if (/canvas/.test(n.material.name)) n.material.color.setRGB(1.0, 0.8, 0.16); } });
  // (qagate3: her bare-foot sock (shoe gone, L14 ->) was cast17's PINK sock: in the nest it read as a second, pink shoe. White, as the notes say)
  for (const s of K.miaSocks) s.traverse(n => { if (n.isMesh && n.material) { n.material = n.material.clone(); n.material.color.setRGB(0.95, 0.95, 0.93); } });
  // ---- hands for Pike + Zoe (cast21's fingered hand, own copy; shown only when SET.hands(id, ...) is called, like everyone's)
  { const SHAPES = { open: { c: [0, 0, 0, 0], sp: 0.02, th: [0.15, 0.25] }, flat: { c: [0, 0, 0, 0], sp: 0.0, th: [0.0, 0.0] }, fist: { c: [1.5, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] },
      point: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, cup: { c: [0.6, 0.65, 0.65, 0.6], sp: 0.05, th: [0.7, 0.4] }, two: { c: [0, 0, 1.55, 1.5], sp: 0.14, th: [0.25, 1.1] }, grip: { c: [1.25, 1.3, 1.3, 1.25], sp: 0, th: [0.5, 0.9] } };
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
    K.H23 = {};
    for (const id of ['pike', 'zoe']) { const ch = CH[id]; if (!ch || ch.P.ArmR.children.some(n => /^Hand(17|20|21)/.test(n.name))) continue; K.H23[id] = {};
      for (const [arm, side] of [['ArmL', -1], ['ArmR', 1]]) { const h = makeHand(ch, side); h.position.set(0.5 * side, -1.5 + 0.35, 0); ch.P[arm].add(h); K.H23[id][arm] = h; } }
    const inner = SET.hands;
    SET.hands = (id, L, R, o = {}) => { const hs = K.H23[id]; if (!hs) return inner(id, L, R, o); K.sw.hands = K.sw.hands || {}; K.sw.hands[id] = true;
      for (const [arm, sh, w] of [['ArmL', L, o.wL], ['ArmR', R, o.wR]]) { const h = hs[arm]; if (!sh) { h.visible = false; continue; } h.visible = true; shapeHand(h, sh); const [p, y, r] = w || [0, 0, 0]; h.rotation.set(p, y, r); } };
    const tipIn = SET.fingerTip; SET.fingerTip = (id, arm = 'ArmR', f = 0) => { const hs = K.H23[id]; if (!hs) return tipIn(id, arm, f); CH[id].g.updateMatrixWorld(true); return hs[arm].userData.fingers[f].j2.localToWorld(v3(0, -0.25, 0)); }; }

  // ------------------------------------------------------------------------------------------------ 3 props (pooled)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) return null; K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const cloneFix = src => { const o = src.clone(true); fixMats(o); return o; };
  // prop frames: each pool item is a Group whose origin = the GRIP (where the hand holds it) and +Y = up when hanging; .userData.s =
  // the size it is made at (world metres per stud of its owner), .userData.low = its lowest point below the origin (m) at rest
  const PS = { pike: 0.407 * 1.33, mom: 0.407 * 1.19, mia: 0.407 * 0.81, zoe: 0.407 * 0.97 };
  const wrap = (src, s, name, rot) => { const g = new THREE.Group(); g.name = name; if (!src) return g; const o = cloneFix(src); if (rot) o.rotation.copy(rot); o.scale.setScalar(s); g.add(o); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o); g.userData.box = b; return g; };
  const ZUP = new THREE.Euler(0, 0, 0);   // bpy Z-up nodes come in Y-up already (glTF)
  pool('briefcase', 2, () => wrap(node('briefcase'), PS.pike, 'Briefcase23'));
  pool('breadbag', 2, () => wrap(node('breadbag'), PS.mom, 'BreadBag23'));
  pool('pack', 2, () => wrap(node('zoe_packP'), PS.zoe, 'PackProp23'));
  // the loose shoe: Mia's yellow sneaker (bpy mia_shoe, her size: origin = the sole centre, toe -Z, top +Y)
  const MS = CH.mia ? CH.mia.sc : 0.33;
  pool('shoe', 2, () => wrap(node('mia_shoe'), MS, 'MiaShoe23'));
  pool('bunny', 2, () => { const g = BUNNY ? wrap(BUNNY.scene, 0.8, 'Bunny23') : new THREE.Group(); return g; });
  pool('loaf', 2, () => { const g = BOULE ? wrap(BOULE.scene, 2.6, 'BigLoaf23') : new THREE.Group(); return g; });
  // the pocket shoe on Daniel: on his Torso joint, at the hoodie's front pocket (his left, low), TOE DOWN, the sole against the
  // hoodie, the heel + collar sticking up out of the pocket line (most of it below: in the pocket)
  if (CH.dan && node('mia_shoe')) { rest('dan'); const T = SET.torsoFrame22('dan');
    const o = cloneFix(node('mia_shoe')); o.name = 'PocketShoe23';
    // world: the shoe's side (+X local) -> out (+F), toe (-Z local) -> down (-U), its top (+Y local) -> his left (-R)
    const Mb = new THREE.Matrix4().makeBasis(T.F, T.R.clone().negate(), T.U);
    const Q = new THREE.Quaternion().setFromRotationMatrix(Mb).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), 0.18));
    const PS2 = 0.8 * MS, P = T.c.clone().addScaledVector(T.F, T.hd + 0.32 * PS2).addScaledVector(T.R, -0.2 * T.hw).addScaledVector(T.U, -0.36 * T.hh);
    const W = new THREE.Matrix4().compose(P, Q, v3(PS2, PS2, PS2)); const J = CH.dan.P.Torso;
    const L = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(W); L.decompose(o.position, o.quaternion, o.scale); J.add(o);
    K.pocket = o; o.visible = false; }

  // ------------------------------------------------------------------------------------------------ 4 per-frame switches + reset
  const qr0 = SET.qaReset22;
  SET.qaReset22 = () => { if (qr0) qr0(); K.used = {}; for (const L of Object.values(K.pools)) for (const o of L) { o.visible = false; o.position.copy(OFF); o.userData.qaProp = false; o.userData.qaHeldBy = null; o.userData.qaRest = false; }
    K.sw = { miaShoe: 2, pocket: false, pack: true, brace: true, cap: true, hands: {} };
    for (const hs of Object.values(K.H23 || {})) for (const h of Object.values(hs)) h.visible = false; };
  SET.qaReset22();
  SET.miaShoe23 = n => { K.sw.miaShoe = n; };
  SET.pocketShoe23 = on => { K.sw.pocket = !!on; };
  SET.pack23 = on => { K.sw.pack = !!on; };
  SET.brace23 = on => { K.sw.brace = !!on; };
  SET.cap23 = on => { K.sw.cap = !!on; };
  K.after = () => { for (const [id, tx] of Object.entries(K.dress)) if (CH[id]) setMap(CH[id], tx);
    for (const n of K.hide) n.visible = false;
    if (K.worn.brace) K.worn.brace.visible = K.sw.brace; if (K.worn.cap) K.worn.cap.visible = K.sw.cap; if (K.worn.pack) K.worn.pack.visible = K.sw.pack;
    for (const id of ['zoe', 'pike']) if (CH[id]) CH[id].g.traverse(n => { if (n.userData.hide23) n.visible = false; });
    K.miaShoes.forEach((s, j) => { s.visible = j === 0 ? K.sw.miaShoe >= 2 : true; }); K.miaSocks.forEach((s, j) => { s.visible = !K.miaShoes[j] || !K.miaShoes[j].visible; });
    if (K.pocket) K.pocket.visible = K.sw.pocket; };
  // Grandpa's head is locked in the brace (the tank gag): after the engine's look pass + cast22's clamp
  const pp0 = SET.postPose22;
  SET.postPose22 = () => { if (pp0) pp0(); const g = CH.gpa; if (!g || !g.g.userData.active || !K.sw.brace) return;
    const q = g.P.Head.quaternion; _e.setFromQuaternion(q, 'YXZ'); _e.x = cl(_e.x, -0.08, 0.08); _e.y = cl(_e.y, -0.08, 0.08); _e.z = cl(_e.z, -0.05, 0.05); q.setFromEuler(_e); g.g.updateMatrixWorld(true); };

  // ------------------------------------------------------------------------------------------------ 5 pose helpers
  const ground = (id, o) => { SET.groundFeet(id, GY(o)); };
  const still = (id, p, ry, t, face, o = {}) => { const ch = E.S(id, p.clone(), ry, { t, face, calm: true, nostance: true, headY: o.headY, headX: o.headX }); ch.setFace(face); return ch; };
  const upd = id => CH[id].g.updateMatrixWorld(true);

  SET.robotWalk23 = (id, p0, ry, t, o = {}) => { const s = SZ(id), sp = (o.speed ?? 1.05) * s, dist = o.dist ?? sp * t, f = fwdOf(ry);
    const p = p0.clone().addScaledVector(f, dist); const face = o.face ?? 'stiff';
    const ch = E.S(id, p, ry, { t, walk: 0, dist, amp: 0.6, face, calm: true, nostance: true }); ch.setFace(face);
    const ph = dist / (1.25 * s) * 2 * PI + hsh(id) * 6, sw = Math.sin(ph);
    // stiff: the arms locked straight at the sides (a tiny pendulum), torso + head locked upright and forward
    ch.P.ArmL.quaternion.identity(); ch.P.ArmL.position.copy(ch.base.ArmL); ch.P.ArmR.quaternion.identity(); ch.P.ArmR.position.copy(ch.base.ArmR);
    SET.aim(id, 'ArmL', 0.07 * sw, 0, -0.035); SET.aim(id, 'ArmR', -0.07 * sw, 0, 0.035);
    ch.P.Torso.quaternion.identity(); ch.P.Head.quaternion.identity();
    upd(id); ground(id, o); return { ch, p: ch.g.position.clone() }; };

  SET.turn23 = (id, p, ry0, ry1, t, t0, o = {}) => { const dur = Math.max(0.25, o.dur ?? (o.stiff ? 1.4 : 0.8)), k = sm(t0, t0 + dur, t);
    let d = ry1 - ry0; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; const ry = ry0 + d * k;
    const face = k < 0.5 ? (o.face ?? 'normal') : (o.face1 ?? o.face ?? 'normal');
    const ch = still(id, p, ry, t, face, o);
    const steps = o.stiff ? 4 : 2, u = cl((t - t0) / dur) * steps, ph = u - Math.floor(u), lift = (k > 0 && k < 1) ? Math.sin(PI * ph) : 0, left = Math.floor(u) % 2 === 0;
    zeroJ(id);
    const a = o.stiff ? 0.12 : 0.28;
    if (left) SET.aim(id, 'LegL', a * lift, 0, -0.04 - 0.06 * lift); else SET.aim(id, 'LegR', a * lift, 0, 0.04 + 0.06 * lift);
    if (o.stiff) { SET.aim(id, 'ArmL', 0.02, 0, -0.06); SET.aim(id, 'ArmR', 0.02, 0, 0.06); }
    else { SET.aim(id, 'ArmL', 0.12 * Math.sin(PI * k), 0, -0.12); SET.aim(id, 'ArmR', -0.1 * Math.sin(PI * k), 0, 0.12);
      if (k > 0 && k < 1) rotJ(id, 'Head', 0, Math.sign(d) * 0.35 * Math.sin(PI * k), 0); }   // the head leads into the turn (within the clamp)
    if (o.headX) rotJ(id, 'Head', -o.headX, 0, 0);
    upd(id); ground(id, o); return { ch, ry, k }; };

  SET.twitch23 = (id, p, ry, t, times = [], o = {}) => { let w = 0, sg = 1;
    times.forEach((t1, j) => { const x = sm(t1, t1 + 0.25, t) * (1 - sm(t1 + 0.35, t1 + 0.65, t)); if (x > w) { w = x; sg = j % 2 ? -1 : 1; } });
    const face = w > 0.15 ? 'twitch' : (o.face ?? 'normal');
    const ch = o.posed ? CH[id] : still(id, p, ry, t, face, o); ch.setFace(face);
    rotJ(id, 'Head', 0.04 * w, sg * 0.32 * w, sg * 0.12 * w); upd(id); if (!o.posed) ground(id, o); return { ch, w }; };

  // Daniel steadies Mia's head with two fingers on her temple: the stance distance is solved (bisection) to a 0..1 cm gap
  const headCyl = id => { const ch = CH[id]; upd(id); const H = ch.P.HeadMesh; const c = H.localToWorld(v3(0, 0, 0)), up = v3(0, 1, 0).applyQuaternion(H.getWorldQuaternion(new THREE.Quaternion()));
    const r = 0.6 * H.getWorldScale(v3()).x; return { c, up, r, h: 0.6 * H.getWorldScale(v3()).y }; };
  const cylGap = (P, C) => { const d = P.clone().sub(C.c), a = d.dot(C.up); const rad = d.clone().addScaledVector(C.up, -a).length(); const out = Math.max(rad - C.r, Math.abs(a) - C.h); return out; };
  SET.cylGap23 = (P, id) => cylGap(P, headCyl(id));
  SET.steady23 = (dan, mia, t, o = {}) => { const side = o.side ?? 1, mp = CH[mia].g.position.clone(), mry = CH[mia].g.rotation.y, R = rightOf(mry), F = fwdOf(mry);
    const arm = side > 0 ? 'ArmL' : 'ArmR';
    const C = headCyl(mia), temple = C.c.clone().addScaledVector(R, side * C.r).addScaledVector(C.up, 0.35 * C.r).addScaledVector(F, 0.45 * C.r);   // high on the temple: his arm block clears her shoulder
    const ryD = ryFacing(R.clone().multiplyScalar(-side).addScaledVector(F, -0.9));   // he stands in FRONT of her shoulder, turned to her (his arm clear of hers)
    const pose = dist => { const p = mp.clone().addScaledVector(R, side * dist * 0.55).addScaledVector(F, dist * 0.85); still(dan, p, ryD, t, o.face ?? 'friendly', o); ground(dan, o);
      SET.hands(dan, arm === 'ArmL' ? 'two' : null, arm === 'ArmR' ? 'two' : null); SET.reach2(dan, arm, temple.clone().addScaledVector(R, side * 0.02)); upd(dan);
      const tip = SET.fingerTip(dan, arm, 0), tip2 = SET.fingerTip(dan, arm, 1); return { tip, gap: Math.min(cylGap(tip, C), cylGap(tip2, C)) }; };
    let lo = 0.6 * SZ(dan), hi = 2.2 * SZ(dan), r = null;
    for (let it = 0; it < 18; it++) { const m = (lo + hi) / 2; r = pose(m); if (r.gap < 0.004) lo = m; else hi = m; }
    r = pose(lo); if (r.gap < 0) { r = pose(lo + 0.006); }
    SET.qaAllow22(dan, mia, { parts: [arm, 'Head'], tol: 0.06 });   // the intended touch: two fingers on her temple
    return { gap: +r.gap.toFixed(4), tip: r.tip }; };

  SET.fingerUp23 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'normal', o); zeroJ(id);
    const wag = (o.wag ?? 1) * 0.06 * Math.sin(t * 2 * PI * 1.6);
    SET.aim(id, 'ArmR', 2.35 + wag, 0, 0.22); SET.hands(id, null, 'point', { wR: [0.0, 0, 0] });
    SET.aim(id, 'ArmL', 0.05, 0, -0.08); upd(id); ground(id, o); return { ch, clash: SET.armClash22 ? SET.armClash22(id, 'ArmR') : [] }; };

  SET.pikeTurn23 = (id, p, ry, k, t, o = {}) => { const s = SZ(id), tk = sm(0, 1, k), turn = (o.turn ?? 1.25) * tk;
    const walkDist = o.dist ?? 0;
    const ch = E.S(id, p.clone(), ry + turn * 0.55, { t, walk: 0, dist: walkDist, amp: 0.75 * (1 - tk), face: o.face ?? (tk > 0.4 ? 'fright' : 'normal'), calm: true, nostance: true });
    ch.setFace(o.face ?? (tk > 0.4 ? 'fright' : 'normal'));
    if (tk > 0) { // the frozen mid-stride: front (right) leg forward + raised, rear leg back, torso twisted back, head over the shoulder
      const qs = JK.map(k2 => ch.P[k2].quaternion.clone()), ps = JK.map(k2 => ch.P[k2].position.clone());
      zeroJ(id);
      SET.aim(id, 'LegR', 0.42, 0, 0.03); SET.aim(id, 'LegL', -0.34, 0, -0.03);
      rotJ(id, 'Torso', -0.04, turn * 0.45, 0);
      SET.aim(id, 'ArmL', 0.35, 0, -0.32); SET.aim(id, 'ArmR', -0.15, 0, 0.1);
      rotJ(id, 'Head', 0.12, 0.45, 0);
      JK.forEach((k2, j) => { const J = ch.P[k2]; const qf = J.quaternion.clone(), pf = J.position.clone(); J.quaternion.copy(qs[j]).slerp(qf, tk); J.position.copy(ps[j]).lerp(pf, tk); }); }
    upd(id); ground(id, o);
    // the front foot hovers: lift the whole body? no: rotate the front leg up a touch more so its sole clears the ground by o.hover
    const hov = (o.hover ?? 0.06) * tk; if (hov > 0) { const L = SET.partBox(id, 'LegR'); const lowR = L.c.y - L.ax.reduce((m, a, i) => m + Math.abs(a.y) * L.h[i], 0);
      const g0 = GY(o)(L.c.x, L.c.z); if (lowR - g0 < hov) { rotJ(id, 'LegR', Math.min(0.5, (hov - (lowR - g0)) / (1.9 * s * 0.407)), 0, 0); upd(id); ground(id, o); } }
    if (o.case !== false) SET.carry23(id, 'ArmR', 'briefcase');
    const L = SET.partBox(id, 'LegR'); const front = L.c.clone(); front.y = GY(o)(front.x, front.z);
    return { ch, front, ry: ch.g.rotation.y }; };

  SET.held23 = (id, C, ry, t, o = {}) => { const r = SET.grabbed22(id, C, ry, t, { anchor: 'torso', arms: o.arms ?? 'up', kick: o.kick ?? 0.5, tilt: o.tilt, face: o.face ?? 'fright', headX: o.headX });
    SET.qaState22(id, 'air'); return r; };

  SET.hangFrom23 = (id, X, t, o = {}) => { const arms = o.arms ?? 'R', s = SZ(id), face = o.face ?? 'fright', ry = o.ry ?? CH[id].g.rotation.y;
    const ch = still(id, v3(0, 0, 0), ry, t, face, o); zeroJ(id);
    const sw = (o.swing ?? 1) * 0.08 * Math.sin(t * 2 * PI * 0.9 + hsh(id) * 6), kick = (o.kick ?? 0.5), f = t * 2 * PI * 1.7;
    if (arms === 'R' || arms === 'both') SET.aim(id, 'ArmR', PI - 0.05, 0, arms === 'both' ? -0.12 : 0.02);
    if (arms === 'L' || arms === 'both') SET.aim(id, 'ArmL', PI - 0.05, 0, arms === 'both' ? 0.12 : -0.02);
    if (arms === 'R') SET.aim(id, 'ArmL', 0.25, 0, -0.35); if (arms === 'L') SET.aim(id, 'ArmR', 0.25, 0, 0.35);
    SET.aim(id, 'LegL', 0.1 + kick * 0.25 * Math.sin(f), 0, -0.04); SET.aim(id, 'LegR', 0.1 + kick * 0.25 * Math.sin(f + PI), 0, 0.04);
    rotJ(id, 'Head', o.headUp ?? 0.25, 0, 0);
    ch.g.quaternion.setFromEuler(new THREE.Euler(sw, ry, 0.04 * sw, 'YXZ')); upd(id);
    // the grip: the hand ends (or their mid point) ON X
    const H = arms === 'both' ? SET.hand(id, 'ArmL').add(SET.hand(id, 'ArmR')).multiplyScalar(0.5) : SET.hand(id, arms === 'L' ? 'ArmL' : 'ArmR');
    const up = v3(0, 1, 0).applyQuaternion(ch.g.quaternion); ch.g.position.add(X.clone().sub(H).addScaledVector(up, -(o.below ?? 0.1) * s * 0.407)); upd(id);
    if (o.hands !== false) SET.hands(id, arms !== 'R' ? 'fist' : null, arms !== 'L' ? 'fist' : null);
    SET.qaState22(id, 'air'); return { ch }; };

  SET.grabHand23 = (a, aArm, b, bArm, o = {}) => { const M = SET.handInHand(a, aArm, b, bArm); if (o.hands !== false) { SET.hands(a, aArm === 'ArmL' ? 'fist' : null, aArm === 'ArmR' ? 'fist' : null); SET.hands(b, bArm === 'ArmL' ? 'fist' : null, bArm === 'ArmR' ? 'fist' : null); }
    const gap = SET.hand(a, aArm).distanceTo(SET.hand(b, bArm)); SET.qaAllow22(a, b, { parts: [aArm, bArm], tol: 0.12 }); return { M, gap: +gap.toFixed(3) }; };

  SET.land23 = (id, p, ry, t, tLand, o = {}) => { const u = t - tLand, c = 1 - sm(0, 0.55, u), face = o.face ?? (u < 0.4 ? 'fright' : 'realise');
    const ch = still(id, p, ry, t, face, o); zeroJ(id); const s = SZ(id);
    // the crouch: legs swung forward / back + the torso pitched forward, the body lowered (feet stay ON the ground: groundFeet)
    SET.aim(id, 'LegL', 0.55 * c, 0, -0.05); SET.aim(id, 'LegR', -0.35 * c, 0, 0.05); rotJ(id, 'Torso', -0.35 * c, 0, 0);
    SET.aim(id, 'ArmL', 0.5 * c + 0.05, 0, -0.35 * c - 0.06); SET.aim(id, 'ArmR', 0.6 * c + 0.1, 0, 0.3 * c + 0.06);
    upd(id); ground(id, o); return { ch, c }; };

  // the fingered hand group on an arm (cast17 / 20 / 21 / 23 hands), after SET.hands
  const handObj = (id, arm) => CH[id].P[arm].children.find(n => /^Hand/.test(n.name) && n.visible) || null;
  SET.handObj23 = handObj;
  SET.pointSelf23 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'point', o); zeroJ(id); SET.aim(id, 'ArmL', 0.06, 0, -0.08); upd(id); ground(id, o);
    const T = SET.torsoFrame22(id), s = SZ(id);
    // R6 arms are rigid: the hand end is always one arm length from the shoulder. So it goes in front of his BELLY (the arm block
    // clear of the torso front by its half width), at the height where that point is one arm length away, and the index finger
    // turns up-back at the chest
    const { O, Lh } = SET.armSph(id, 'ArmR'), AB = SET.partBox(id, 'ArmR'), aw = Math.min(...AB.h);
    const X = T.c.clone().addScaledVector(T.F, T.hd + aw * 1.25 + 0.02 * s).addScaledVector(T.R, 0.1 * T.hw); X.y = O.y;
    const dh = Lh * 0.995, hz = X.clone().sub(O).setY(0).length(); X.y = O.y - Math.sqrt(Math.max(0, dh * dh - hz * hz));
    const A2 = SET.armTo22(id, 'ArmR', X, { xs: [0.2, 1.7], zs: [0, 1.3], n: 15 }); SET.hands(id, null, 'point'); upd(id);   // the clash-free arm nearest X
    const h = handObj(id, 'ArmR'), C = T.c.clone().addScaledVector(T.F, T.hd).addScaledVector(T.U, 0.45 * T.hh);
    if (h) { const hp = h.getWorldPosition(v3()), dW = C.clone().sub(hp), qa = ch.P.ArmR.getWorldQuaternion(new THREE.Quaternion()).invert();
      const dL = dW.applyQuaternion(qa).normalize(), down = v3(0, -1, 0);
      const ax = v3().crossVectors(down, dL); let ang = Math.min(down.angleTo(dL), o.maxBend ?? 1.75);
      // bend toward the chest only as far as the fingertip stays in front of the hoodie (>= 1.5 cm): no finger through the body
      if (ax.lengthSq() > 1e-8) { ax.normalize(); for (; ang > 0; ang -= 0.05) { h.quaternion.setFromAxisAngle(ax, ang); upd(id); const tp = SET.fingerTip(id, 'ArmR', 0); if (tp.clone().sub(T.c).dot(T.F) - T.hd >= 0.015) break; } } }
    const tip = SET.fingerTip(id, 'ArmR', 0);
    return { ch, hand: +SET.hand(id, 'ArmR').distanceTo(X).toFixed(3), clash: SET.limbClash22(id).length, tipFront: +(tip.clone().sub(T.c).dot(T.F) - T.hd).toFixed(3) }; };

  SET.kneeKnock23 = (id, p, ry, t, o = {}) => { const k = o.k ?? 1, ch = still(id, p, ry, t, o.face ?? 'fright', o); zeroJ(id);
    const f = t * 2 * PI * 7.5, a = Math.sin(f), b = Math.sin(f + PI);
    SET.aim(id, 'LegL', 0.06 * k * a, 0, -0.02 + 0.025 * k * (0.5 + 0.5 * a)); SET.aim(id, 'LegR', 0.06 * k * b, 0, 0.02 - 0.025 * k * (0.5 + 0.5 * b));
    rotJ(id, 'Torso', 0.01 * k * Math.sin(f * 1.3), 0, 0.012 * k * Math.sin(f * 0.9));
    SET.aim(id, 'ArmL', 0.08 + 0.03 * k * a, 0, -0.1); SET.aim(id, 'ArmR', 0.08 + 0.03 * k * b, 0, 0.1);
    rotJ(id, 'Head', 0.04 * k * Math.sin(f * 1.1), 0, 0.02 * k * Math.sin(f * 0.7));
    upd(id); ground(id, o); return { ch, clash: SET.limbClash22(id, { pairs: [['LegL', 'LegR']] }) }; };

  SET.stumbleBack23 = (id, p0, ry, t, t0, o = {}) => { const s = SZ(id), dur = o.dur ?? 0.7, u = sm(t0, t0 + dur, t), dist = (o.dist ?? 0.9) * s * u;
    const p = p0.clone().addScaledVector(fwdOf(ry), -dist), face = o.face ?? 'fright';
    const ch = still(id, p, ry, t, face, o); zeroJ(id);
    // quick backward steps: the leg swing follows the ground covered (one step per 0.3 m x size), its size eases in and out
    const ph = dist / (0.3 * s) * PI, amp = 0.45 * Math.sin(PI * u);
    SET.aim(id, 'LegL', amp * Math.sin(ph), 0, -0.04); SET.aim(id, 'LegR', -amp * Math.sin(ph), 0, 0.04);
    const w = sm(t0, t0 + 0.3, t);
    SET.aim(id, 'ArmL', 0.08 + 1.27 * w, 0, -0.08 - 0.24 * w); SET.aim(id, 'ArmR', 0.08 + 1.37 * w, 0, 0.08 + 0.24 * w);
    rotJ(id, 'Torso', 0.12 * w, 0, 0); rotJ(id, 'Head', -0.08 * w, 0, 0);
    upd(id); ground(id, o); return { ch, p: ch.g.position.clone() }; };

  SET.liftNet23 = (id, A, B, t, o = {}) => { const s = SZ(id), mid = A.clone().add(B).multiplyScalar(0.5);
    // he faces o.dir (default: away from his current spot ... toward the net: the horizontal normal of A-B on the side of o.from)
    let ab = B.clone().sub(A).setY(0), fwd = v3(-ab.z, 0, ab.x).normalize(); if (o.dir) { if (fwd.dot(o.dir) < 0) fwd.negate(); }
    if (rightOf(ryFacing(fwd)).dot(A.clone().sub(B)) > 0) { const T0 = A; A = B; B = T0; }   // A = the point on HIS LEFT (ArmL), B = his right
    const ry = ryFacing(fwd), lean = o.lean ?? 0.1;
    // the stance distance behind the edge: both shoulders ~0.9 arm length from their point (solved over a few passes)
    let back = 0.5 * s, ch;
    const place = () => { const p = mid.clone().addScaledVector(fwd, -back); p.y = GY(o)(p.x, p.z); ch = still(id, p, ry, t, o.face ?? 'brave', o); zeroJ(id); rotJ(id, 'Torso', -lean, 0, 0);
      SET.aim(id, 'LegL', 0.18, 0, -0.06); SET.aim(id, 'LegR', -0.12, 0, 0.06); upd(id); ground(id, o); };
    for (let it = 0; it < 4; it++) { place(); const SL = SET.armSph(id, 'ArmL'), SR = SET.armSph(id, 'ArmR'), want = 0.9 * SL.Lh;
      // move back so that the farther point sits at `want` from its shoulder: along_new = sqrt(want^2 - rest^2)
      const delta = Math.min(...[[SL.O, A], [SR.O, B]].map(([O, P]) => { const d = P.clone().sub(O), along = d.dot(fwd), rest2 = d.lengthSq() - along * along; return Math.sqrt(Math.max(0.0001, want * want - rest2)) - along; }));
      back = Math.max(0.15 * s, back + delta); }
    place(); SET.reach2(id, 'ArmL', A); SET.reach2(id, 'ArmR', B); SET.hands(id, 'fist', 'fist'); upd(id);
    return { ch, errL: +SET.hand(id, 'ArmL').distanceTo(A).toFixed(3), errR: +SET.hand(id, 'ArmR').distanceTo(B).toFixed(3), ry, back: +back.toFixed(3) }; };

  SET.lieProne23 = (id, P, N, dir, t, o = {}) => { N = N.clone().normalize(); if (N.y > 0.995 && !o.surf) P = P.clone().setY(GY(o)(P.x, P.z)); const d = dir.clone().addScaledVector(N, -dir.dot(N)).normalize();
    const ch = still(id, v3(0, 0, 0), 0, t, o.face ?? 'normal', o); zeroJ(id);
    // body frame: the torso's front (-Z local) faces -N (down into the roof), the head (+Y local) toward d
    const Yb = d.clone(), Zb = N.clone(), Xb = v3().crossVectors(Yb, Zb).normalize(); const M = new THREE.Matrix4().makeBasis(Xb, Yb, Zb);
    ch.g.quaternion.setFromRotationMatrix(M);
    SET.aim(id, 'ArmL', PI - 0.25, 0, -0.2); SET.aim(id, 'ArmR', PI - 0.25, 0, 0.2);   // arms forward (over the head, a little out: clear of it), flat on the roof
    SET.aim(id, 'LegL', 0, 0, -0.04); SET.aim(id, 'LegR', 0, 0, 0.04);
    rotJ(id, 'Head', o.chin ?? 0.42, 0, 0);   // chin up: looking ahead along d
    ch.g.position.copy(P); upd(id);
    const mn = SET.minAlong22(id, P, N); ch.g.position.addScaledVector(N, 0.004 - mn); upd(id);
    SET.qaState22(id, 'lie', o.surf || null); return { ch, along: +SET.minAlong22(id, P, N).toFixed(4) }; };

  SET.cheer23 = (id, p, ry, t, o = {}) => { const ph = hsh(id) * 6, f = t * 2 * PI * (o.rate ?? 2.2) + ph, hop = (o.hop ?? 0.06) * SZ(id) * Math.max(0, Math.sin(f));
    const ch = still(id, p, ry, t, o.face ?? 'cheer', o); zeroJ(id);
    SET.aim(id, 'ArmL', PI - 0.35 + 0.2 * Math.sin(f), 0, -0.12); SET.aim(id, 'ArmR', PI - 0.35 + 0.2 * Math.sin(f + 0.8), 0, 0.12);
    SET.hands(id, 'fist', 'fist'); rotJ(id, 'Head', 0.12, 0, 0); upd(id); ground(id, o);
    if (hop > 0.004) { ch.g.position.y += hop; upd(id); SET.qaState22(id, 'air'); }
    return { ch }; };

  SET.broom23 = (id, p, ry, t, o = {}) => { const s = SZ(id), ch = still(id, p, ry, t, o.face ?? 'normal', o); zeroJ(id);
    SET.aim(id, 'ArmR', 0.55, 0, 0.2); SET.aim(id, 'ArmL', 0.05, 0, -0.08); SET.hands(id, null, 'fist'); upd(id); ground(id, o);
    const h = SET.hand(id, 'ArmR'), R = rightOf(ry), F = fwdOf(ry);
    const foot = p.clone().addScaledVector(R, 0.62 * s).addScaledVector(F, 0.55 * s); foot.y = GY(o)(foot.x, foot.z);
    const dir = foot.clone().sub(h).normalize(); const L = 4.62 * (CH.gma ? CH.gma.sc : 0.407) * 0.92;   // cast19's broom: handle top -> bristle tips 4.62 studs at gma's size x 0.92
    const top = foot.clone().addScaledVector(dir, -L); if (top.distanceTo(foot) < h.distanceTo(foot)) once('broomShort', id);
    const b = SET.broomProp ? SET.broomProp(top, dir, {}) : null;
    return { ch, broom: b, top, foot }; };

  SET.ripNet23 = (id, p, ry, k, t, o = {}) => { const s = SZ(id), ku = sm(0, 1, k); const ch = still(id, p, ry, t, o.face ?? 'brave', o); zeroJ(id);
    rotJ(id, 'Torso', 0.2 * ku - 0.08 * (1 - ku), 0, 0); SET.aim(id, 'LegL', 0.3 * ku, 0, -0.05); SET.aim(id, 'LegR', -0.25 * ku, 0, 0.05); upd(id); ground(id, o);
    const at = o.at || p.clone().addScaledVector(fwdOf(ry), 0.9 * s).setY(p.y + 1.4 * s), R = rightOf(ry);
    const pull = at.clone().addScaledVector(fwdOf(ry), -0.35 * s * ku);
    const hl = SET.reach2(id, 'ArmL', pull.clone().addScaledVector(R, -0.3 * s)), hr = SET.reach2(id, 'ArmR', pull.clone().addScaledVector(R, 0.3 * s)); SET.hands(id, 'fist', 'fist'); upd(id);
    return { ch, hl: SET.hand(id, 'ArmL'), hr: SET.hand(id, 'ArmR') }; };

  SET.jumpUp23 = (id, p, ry, t, t0, o = {}) => { const s = SZ(id), h = (o.h ?? 0.45) * s, u = t - t0, T1 = 0.18, T2 = 0.42;
    const crouch = u < T1 ? sm(0, T1, u) : u < T1 + T2 ? 0 : (1 - sm(T1 + T2, T1 + T2 + 0.3, u)) * 0.6;
    const air = u > T1 && u < T1 + T2 ? Math.sin(PI * (u - T1) / T2) : 0;
    const ch = still(id, p, ry, t, o.face ?? 'gasp', o); zeroJ(id);
    const up = u > T1 ? sm(T1, T1 + 0.2, u) : 0;
    SET.aim(id, 'ArmL', lerp(0.3, PI - 0.3, up), 0, -0.15); SET.aim(id, 'ArmR', lerp(0.3, PI - 0.3, up), 0, 0.15);
    SET.aim(id, 'LegL', 0.45 * crouch + 0.15 * air, 0, -0.05); SET.aim(id, 'LegR', -0.3 * crouch + 0.1 * air, 0, 0.05); rotJ(id, 'Torso', -0.25 * crouch, 0, 0);
    upd(id); ground(id, o);
    if (air > 0) { ch.g.position.y += h * air; upd(id); if (h * air > 0.03) SET.qaState22(id, 'air'); }
    return { ch, air }; };

  SET.holdUp23 = (id, p, ry, t, o = {}) => { const s = SZ(id), ch = still(id, p, ry, t, o.face ?? 'flour', o); zeroJ(id);
    const bob = 0.04 * Math.sin(t * 2 * PI * 1.2);
    const up = o.armUp ?? 2.55; const ai = o.armIn ?? 0; SET.aim(id, 'ArmL', up + bob, 0, -0.05 + ai); SET.aim(id, 'ArmR', up + bob, 0, 0.05 - ai);   /* (qagate1: o.armUp; L35 holds the loaf out in FRONT, not on top of her head) */ rotJ(id, 'Head', 0.3, 0, 0); SET.hands(id, 'open', 'open'); upd(id); ground(id, o);
    const hl = SET.hand(id, 'ArmL'), hr = SET.hand(id, 'ArmR'), mid = hl.clone().add(hr).multiplyScalar(0.5);
    const loaf = take('loaf'); if (loaf) { const b = loaf.userData.box, half = b ? (b.max.y - b.min.y) / 2 : 0.3; loaf.position.copy(mid).add(v3(0, half * 0.9 + 0.02, 0)).addScaledVector(fwdOf(ry), 0.05 * s); loaf.quaternion.setFromEuler(new THREE.Euler(0, ry, 0)); loaf.updateMatrixWorld(true); loaf.userData.qaProp = true; loaf.userData.qaHeldBy = id; }
    return { ch, loaf }; };

  SET.wave23 = (id, p, ry, t, o = {}) => { const ch = still(id, p, ry, t, o.face ?? 'happy', o); zeroJ(id); const w = Math.sin(t * 2 * PI * 2.0 + hsh(id) * 6);
    const arm = o.arm ?? 'ArmR', sg = arm === 'ArmR' ? 1 : -1;
    SET.aim(id, arm, 2.75, 0, sg * (0.35 + 0.22 * w)); SET.aim(id, arm === 'ArmR' ? 'ArmL' : 'ArmR', 0.08, 0, -sg * 0.1);
    SET.hands(id, arm === 'ArmL' ? 'open' : null, arm === 'ArmR' ? 'open' : null); rotJ(id, 'Head', o.up ?? 0.4, 0, 0); upd(id); ground(id, o); return { ch }; };

  // ------------------------------------------------------------------------------------------------ 6 props in hands / in the world
  // grip offsets per kind: where the prop's origin sits relative to the hand end (studs of the holder, along the arm (-Y = down the
  // arm)), and how it hangs: 'plumb' (straight down, turned with the body) or 'hand' (rotates with the hand)
  const KIND = { briefcase: { pool: 'briefcase', off: 0.12, hang: 'plumb' }, breadbag: { pool: 'breadbag', off: 0.1, hang: 'plumb' }, bunny: { pool: 'bunny', off: 0.25, hang: 'plumb', drop: 0.18, fwd: 0.35 },
    shoe: { pool: 'shoe', off: 0.2, hang: 'hand' }, loaf: { pool: 'loaf', off: 0.3, hang: 'plumb' }, pack: { pool: 'pack', off: 0.1, hang: 'plumb' } };
  SET.carry23 = (id, arm, kind, o = {}) => { const K2 = KIND[kind]; if (!K2 || !CH[id]) return null; const obj = take(K2.pool); if (!obj) return null; const ch = CH[id]; upd(id);
    const J = ch.P[arm], qa = J.getWorldQuaternion(new THREE.Quaternion()), down = v3(0, -1, 0).applyQuaternion(qa), s = ch.sc;
    const P = SET.hand(id, arm).addScaledVector(down, (o.off ?? K2.off) * s);
    if (K2.hang === 'plumb') { obj.quaternion.setFromEuler(new THREE.Euler(0, ch.g.rotation.y + (o.yaw ?? 0), 0)); }
    else obj.quaternion.copy(qa).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || [PI, 0, 0]))));
    obj.position.copy(P); if (K2.drop) obj.position.y -= K2.drop * s; if (K2.fwd) obj.position.addScaledVector(fwdOf(ch.g.rotation.y), K2.fwd * s); obj.updateMatrixWorld(true);
    obj.userData.qaProp = true; obj.userData.qaHeldBy = id;
    if (SET.hands && o.hand !== false) SET.hands(id, arm === 'ArmL' ? 'fist' : null, arm === 'ArmR' ? 'fist' : null);
    return obj; };
  SET.propAt23 = (kind, P, Q, o = {}) => { const K2 = KIND[kind]; if (!K2) return null; const obj = take(K2.pool); if (!obj) return null; obj.position.copy(P); obj.quaternion.copy(Q); obj.updateMatrixWorld(true);
    if (o.rest) { obj.userData.qaRest = true; } else obj.userData.qaProp = true; return obj; };
  const lowOf = obj => { obj.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(obj); return b.min.y; };
  SET.drop23 = (kind, P0, Q0, t, t0, o = {}) => { const K2 = KIND[kind]; if (!K2) return null; const obj = take(K2.pool); if (!obj) return null; const gy = GY(o);
    const u = Math.max(0, t - t0), g = 9.8, V = o.v || v3(0, 0, 0);
    obj.position.copy(P0); obj.quaternion.copy(Q0); obj.updateMatrixWorld(true);
    const y0 = lowOf(obj) - gy(P0.x, P0.z);                       // the drop height of its lowest point
    const tl = (V.y + Math.sqrt(V.y * V.y + 2 * g * Math.max(0, y0 - 0.002))) / g;   // touch-down time
    const ul = Math.min(u, tl);
    const P = P0.clone().addScaledVector(V, ul); P.y = P0.y + V.y * ul - 0.5 * g * ul * ul;
    // tumble while falling (o.tumble rad/s about the prop's x), settle flat on landing over 0.25 s; then spin on the cobbles (o.spin)
    const fall = new THREE.Quaternion().setFromEuler(new THREE.Euler((o.tumble ?? 0) * ul, 0, 0));
    const after = Math.max(0, u - tl), settle = sm(0, 0.25, after);
    const flatQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.restRot || [0, 0, 0]))).premultiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, new THREE.Euler().setFromQuaternion(Q0, 'YXZ').y + (o.spin ?? 0) * (1 - Math.exp(-after * 1.6)) / 1.6, 0)));
    const qFall = Q0.clone().multiply(fall);
    obj.quaternion.copy(after > 0 ? qFall.slerp(flatQ, settle) : qFall);
    obj.position.copy(P); obj.updateMatrixWorld(true);
    const bounce = after > 0 ? 0.08 * (o.bounce ?? 1) * Math.max(0, Math.sin(PI * after / 0.22)) * (after < 0.22 ? 1 : 0) : 0;
    obj.position.y += gy(obj.position.x, obj.position.z) + 0.002 - lowOf(obj) > 0 || after > 0 ? (gy(obj.position.x, obj.position.z) + 0.002 - lowOf(obj)) + bounce : 0;
    obj.updateMatrixWorld(true);
    if (after > 0.3) obj.userData.qaRest = true; else obj.userData.qaProp = true;
    return obj; };

  once('ready', 'pike', !!CH.pike, 'zoe', !!CH.zoe, 'worn', Object.keys(K.worn).filter(k => K.worn[k]), 'miaShoes', K.miaShoes.length, 'hide', K.hide.length, 'pocket', !!K.pocket, 'bunny', !!BUNNY, 'boule', !!BOULE);
  return K;
}

export function castAfter23(E, t) { if (K && K.after) K.after(); }
