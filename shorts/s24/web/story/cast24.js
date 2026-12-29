// s24 "Get To The Bank": THE CAST layer (cast part). Installed by sets.js cast() right AFTER cast23 (which sits on fix22 / cast22.js),
// so every helper here goes through the #22 safety layer (reach clamps, eased switches, sit gating, the R6 head clamp, the arm net)
// and keeps cast23's fixes. Docs: docs/CAST_24.md. Proof: web/test/cast24t.js (TEST=cast24t: lineup + pose sheets;
// TEST=cast24t LINES=0-N node src/qa22.js on every pose).
// Modelled parts: src/models/t24_cast.py -> assets/t24_cast.glb (Platt's comb-over, earbuds, droopy tie, key ring; the rag; the paint
// roller; the banana + the half-peeled banana; Mia's pink headphones; the half haircut + the rigid barber cape); faces:
// src/faces_r24.py -> faces/r24_* + dg_r24_* (bored, glare, pant, munch, hum, shove).
// LIB props read (never written): assets/t18_grocery.glb (Mrs. Dove's paper bags), assets/t21_book_red.glb (Mia's library book).
//
// WHO (ids)  avatar        #24 look                                                                                 height (x Daniel)
//   dan      av2_daniel    GLASSES on every face (dg_, the r24 faces too), DARK hair, blue hoodie, jeans, red sneakers (older
//                          layers, unchanged)                                                                                 1.00
//   mia      av2_sophie    yellow + two pigtails (older layers); the big PINK HEADPHONES: SET.phones24(true) (worn), or the prop
//                          (SET.phonesOff24); the red library book: SET.book24(id, arm | 'both', o)                             0.81
//   mom      av2_mom       the green cardigan + brown bun (cast21)                                                             1.19
//   dad      av2_dad       red plaid + beard (cast17)                                                                         1.22
//   dove     av_crowd_06   MRS. DOVE: grey bun + glasses (the avatar's own), a long LILAC COAT painted over the body (a collar,
//                          two button rows, a belt, pockets, the skirt of the coat over the thighs), dark stockings; her two
//                          paper GROCERY BAGS (t18_grocery) with a BANANA sticking out of one: SET.bags24                       1.05
//   platt    av_crowd_03   MR. PLATT: THIN (body blocks narrowed: torso x 0.80, arms + legs x 0.84, the joints moved in), TALL,
//                          a grey suit (lapels, pocket, buttons, cuffs), white shirt, the bpy DROOPY TIE (knot hanging low), a
//                          solid COMB-OVER (bpy, his hair hidden), WHITE EARBUDS (bpy), the KEY RING on his belt (SET.keys24(false)
//                          hides it), the GREY RAG (SET.wipe24 / SET.rag24), the ROLLER (SET.paint24)                        1.30
//   half     av_crowd_10   THE HALF-HAIRCUT MAN: his right half thick dark hair, the left half SHAVED (stubble), his beard kept,
//                          the RIGID BARBER CAPE (striped, front + back panels clear of the arms and the running legs)          1.18
//   townsfolk v0..v35, t1..t6, k1..k8, b1..b5 (older layers): the crowd running downhill (SET.run24), door haulers (SET.haul24)
//
// FACES. SET.face24(id, mood) -> a face name. New r24 faces: 'bored' (Platt), 'glare' (Mia 11), 'pant' (Mia 23), 'munch' (Dove 35),
//   'hum' (Platt 36), 'shove' (Daniel 31). Older ones kept: 'fright', 'brave', 'shout', 'scream', 'realise', 'point', 'squeeze', ...
//
// POSE HELPERS: every one is a PURE function of its arguments (call it every frame), grounds the feet on o.gy (default SET.gy) or
//   declares its contact (SET.qaState22), returns { ch, ... measurements }; switches inside are eased >= 0.25 s (SET.ramp22 / sm).
//   (the list with signatures is in docs/CAST_24.md and at each helper below)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const CAST24_EXTRAS = [['platt', 'av_crowd_03'], ['half', 'av_crowd_10'], ['dove', 'av_crowd_06']];
const HEIGHTS24 = { platt: 1.3, half: 1.18, dove: 1.05 };

const LD = new GLTFLoader();
const load = async n => { try { return await LD.loadAsync(new URL(`../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('cast24: no', n, e && e.message); return null; } };
const [GLB, GROC, BOOK] = await Promise.all([load('t24_cast'), load('t18_grocery'), load('t21_book_red')]);
const FACES24 = ['r24_bored', 'r24_glare', 'r24_pant', 'r24_munch', 'r24_hum', 'r24_shove'];
const SHORT24 = Object.fromEntries(FACES24.map(n => [n.slice(4), n]));
const IMG24 = {};
await Promise.all([...FACES24, ...FACES24.map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMG24[n] = im; } catch (e) { console.warn('cast24: face not loaded', n); } }));

export const MOOD24 = {
  dan: { calm: 'friendly', scared: 'fright', run: 'brave', shout: 'shout', realise: 'realise', decided: 'point', brave: 'brave', squeeze: 'squeeze', shove: 'shove', wide: 'huge', happy: 'happy', pant: 'fright' },
  mia: { calm: 'normal', read: 'happy', scared: 'fright', glare: 'glare', pant: 'pant', wide: 'yep', happy: 'grin', shock: 'gasp' },
  platt: { calm: 'bored', bored: 'bored', hum: 'hum', happy: 'hum', scared: 'bored' },
  dove: { calm: 'normal', scared: 'fright', munch: 'munch', annoyed: 'munch', shock: 'gasp' },
  half: { calm: 'normal', scared: 'fright' },
  dad: { calm: 'normal', shout: 'shout', grim: 'normal', scared: 'fright', happy: 'happy' },
  mom: { calm: 'friendly', scared: 'fright', worried: 'fright', happy: 'happy' },
  any: { scared: 'fright', happy: 'happy', calm: 'normal', shout: 'shout' },
};

let K = null;
export function cast24(E) {
  const { THREE, SET, CH, v3, PI, AVMETA } = E;
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry)), rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryFacing = d => Math.atan2(-d.x, -d.z);
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (id, k, x, y = 0, z = 0) => { CH[id].P[k].quaternion.premultiply(_q.setFromEuler(_e.set(x, y, z))); };
  const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const zeroJ = id => { const ch = CH[id]; for (const k of JK) { ch.P[k].quaternion.identity(); ch.P[k].position.copy(ch.base[k]); } };
  const hsh = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) % 9973; return (h % 1000) / 1000; };
  const GY = o => (o && o.gy) || SET.gy;
  // SET.gyRay24(x, z): the TOP of the static world under (x, z): a ray down from SET.gy + 2.6 m against the visible non-character,
  // non-prop meshes, the first face whose normal points up (> 0.2). SET.gy lacks the bank steps / platform and sits ~7 cm under the
  // Main Street cobble mesh; acts that need contact there pass { gy: SET.gyRay24 }. The mesh list is built once (static world)
  SET.gyRay24 = (() => { let S = null; const rc = new THREE.Raycaster(), dn = v3(0, -1, 0), cache = new Map();
    // the static world's meshes with their world boxes (built once); a query only casts against the few whose box covers (x, z)
    const build = () => { const cm = new Set(); for (const id of Object.keys(CH)) CH[id].g.traverse(n => cm.add(n)); S = []; E.scene.updateMatrixWorld(true);
      E.scene.traverse(n => { if (!n.isMesh || cm.has(n) || n.isSkinnedMesh || n.isInstancedMesh) return; for (let q = n; q; q = q.parent) { if (q.userData && (q.userData.qaProp || q.userData.qaRest || q.userData.noGround24)) return; if (/Ram24|Rag24|Roller24|Groc24|Book24|Banana|Phones24|Keys24|Door24|Disc24|Awning24|Canvas/i.test(q.name || '')) return; }
        const mt = [].concat(n.material)[0]; if (!mt || mt.side === THREE.BackSide || (mt.transparent && mt.opacity < 0.6) || /fog|puff|glow|beam|mist|smoke|shadowblob|halo|ray|sky/i.test(n.name)) return;
        const bx = new THREE.Box3().setFromObject(n); if (!isFinite(bx.min.x) || bx.max.x - bx.min.x > 400) return; S.push({ n, bx }); }); };
    const vis = n => { for (let q = n; q; q = q.parent) if (!q.visible) return false; return true; };
    return (x, z, yFrom) => { if (!S) build(); const y0 = (SET.gy._base || SET.gy)(x, z), ys = yFrom ?? y0 + 2.6, far = yFrom !== undefined ? 1.5 : 3.4;   // yFrom: start there (a ledge / a box top, 1.5 m down at most)
      const key = `${Math.round(x * 200)},${Math.round(z * 200)},${Math.round(ys * 20)}`; if (cache.has(key)) return cache.get(key);
      const ms = []; for (const m of S) { const b = m.bx; if (x >= b.min.x && x <= b.max.x && z >= b.min.z && z <= b.max.z && b.max.y >= ys - far && b.min.y <= ys && vis(m.n)) ms.push(m.n); }
      let y = y0; if (ms.length) { rc.set(v3(x, ys, z), dn); rc.near = 0; rc.far = far; for (const h of rc.intersectObjects(ms, false)) { if (!h.face) continue; const nn = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (nn.y > 0.2) { y = h.point.y; break; } } }
      if (cache.size > 200000) cache.clear(); cache.set(key, y); return y; }; })();
  const SZ = id => CH[id].sc / 0.407;
  const world = E.world, OFF = v3(0, -500, 0);
  K = { E, used: {}, pools: {}, sw: {}, dress: {}, worn: {}, log: {}, hide: [] };
  SET.K24 = K;
  const once = (k, ...a) => { if (K.log[k]) return; K.log[k] = 1; console.warn('cast24', k, ...a.map(x => typeof x === 'string' ? x : JSON.stringify(x))); };
  const partMesh = (ch, k) => k === 'Head' ? ch.P.HeadMesh : (ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh));
  const rest = id => { const ch = CH[id]; for (const k of JK) { ch.P[k].quaternion.identity(); if (ch.base) ch.P[k].position.copy(ch.base[k]); } ch.g.position.set(0, 0, 0); ch.g.quaternion.identity(); ch.g.scale.set(1, 1, 1); ch.g.updateMatrixWorld(true); };
  const upd = id => CH[id].g.updateMatrixWorld(true);

  // ------------------------------------------------------------------------------------------------ 0 faces + heights + Platt thin
  for (const [n, im] of Object.entries(IMG24)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace; ch.setFace = k => inner(SHORT24[k] ? 'f_' + (ch.o.glasses ? 'dg_' : '') + SHORT24[k] : k); }
  SET.face24 = (id, mood) => (MOOD24[id] && MOOD24[id][mood]) || MOOD24.any[mood] || (SET.face23 ? SET.face23(id, mood) : mood);
  { const dIn = CH.dan.g.children[0];
    for (const [id, r] of Object.entries(HEIGHTS24)) { const ch = CH[id]; if (!ch) continue; const inner = ch.g.children[0]; inner.scale.setScalar(dIn.scale.x * r); ch.sc = inner.scale.x; } }
  // Mr. Platt is THIN: each body block narrowed about its own centre (x = across the body, z = front-back in the mesh frame), the
  // shoulder + hip joints moved in by what the torso + limb lost, so the arms sit against the narrower torso exactly as before
  const narrow = (m, kx, kz) => { m.geometry.computeBoundingBox(); const c = m.geometry.boundingBox.getCenter(v3()); m.updateMatrix();
    const c0 = c.clone().applyMatrix4(m.matrix); m.scale.x *= kx; m.scale.z *= kz; m.updateMatrix(); const c1 = c.clone().applyMatrix4(m.matrix); m.position.add(c0.sub(c1)); m.updateMatrix(); };
  if (CH.platt) { const ch = CH.platt; rest('platt'); const KT = 0.8, KA = 0.84, KZ = 0.88;
    narrow(partMesh(ch, 'Torso'), KT, KZ); for (const k of ['ArmL', 'ArmR']) narrow(partMesh(ch, k), KA, KZ); for (const k of ['LegL', 'LegR']) narrow(partMesh(ch, k), KT, KZ);
    const da = 1.0 * (1 - KT), dl = 0.5 * (1 - KT);   // the arm joints ON the narrowed torso side (the R6 pivot), the narrowed arm blocks a hair off it
    const J = ch.base || { ArmL: ch.P.ArmL.position, ArmR: ch.P.ArmR.position, LegL: ch.P.LegL.position, LegR: ch.P.LegR.position };   // scene.js clones base from P lazily
    J.ArmL.x += da; J.ArmR.x -= da; J.LegL.x += dl; J.LegR.x -= dl; rest('platt'); }
  { const inner = SET.bodyH, H = {}; const measure = id => { const ch = CH[id], g = ch.g, p0 = g.position.clone(), q0 = g.quaternion.clone(); rest(id);
      const wb = m => { m.geometry.computeBoundingBox(); return m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); };
      const top = wb(partMesh(ch, 'Head')).max.y, bot = Math.min(wb(partMesh(ch, 'LegL')).min.y, wb(partMesh(ch, 'LegR')).min.y); g.position.copy(p0); g.quaternion.copy(q0); g.updateMatrixWorld(true); return top - bot; };
    SET.bodyH = id => HEIGHTS24[id] && CH[id] ? (H[id] ?? (H[id] = measure(id))) : inner(id); }

  // ------------------------------------------------------------------------------------------------ 1 body paint (cast21 / 23's method, own copy)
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
  const paintBody = (id, fn) => { const ch = CH[id]; if (!ch) return null; const src = curMap(ch); if (!src || !src.image) { console.warn('cast24: no body map', id); return null; }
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
  const wool = (base, q, j = 0.05) => { const s = 1 - j + j * 2 * nz(q.u * 900, q.v * 700) + 0.04 * Math.sin((q.u + q.v) * 2600); return base.map(c => c * s); };
  const isArm = q => q.part === 'AL' || q.part === 'AR', isLeg = q => q.part === 'LL' || q.part === 'LR';
  const dress = (id, tx) => { if (!tx || !CH[id]) return; K.dress[id] = tx; setMap(CH[id], tx); };
  // MR. PLATT: a grey SUIT (notched lapels open over a white shirt, a breast pocket + a white pocket square, two buttons, flap pockets,
  // a back vent, cuffs), grey trousers with a crease, a black belt, black shoes. The painted tie is the bpy one's shadow line
  if (CH.platt) dress('platt', paintBody('platt', q => {
    const GR = [118, 120, 126], GD = [92, 94, 100], SH = [238, 238, 232], BL = [30, 30, 34], TR = [104, 106, 112];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.2 ? flat(SH, q, 0.02) : flat(GR, q, 0.04);
      if (q.y < 0.05) return flat(BL, q, 0.03);                                                     // the belt
      if (q.side === 'F') { const v = 0.06 + 0.2 * cl((q.y - 0.45) / 0.55);
        if (d < v && q.y > 0.45) return flat(SH, q, 0.02);                                         // the shirt V
        if (d < v + 0.1 && q.y > 0.5) return flat(GD, q, 0.03);                                     // the lapels
        if (d < 0.02 && q.y <= 0.45) return flat(GD, q, 0.03);                                      // the front edge
        if (Math.abs(a - 0.54) < 0.03 && (Math.abs(q.y - 0.38) < 0.03 || Math.abs(q.y - 0.22) < 0.03)) return flat([46, 46, 50], q, 0.02);
        if (a < 0.38 && a > 0.2 && Math.abs(q.y - 0.72) < 0.05) return q.y > 0.735 && a > 0.24 && a < 0.33 ? flat(SH, q, 0.02) : flat(GD, q, 0.03);   // the breast pocket + square (his left)
        if (q.y > 0.12 && q.y < 0.22 && d > 0.2 && d < 0.4) return Math.abs(q.y - 0.22) < 0.02 ? flat(GD, q, 0.03) : flat(GR, q, 0.04); }
      if (q.side === 'B' && d < 0.012 && q.y < 0.3) return flat(GD, q, 0.03);
      return flat(GR, q, 0.04); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.06) return flat(SH, q, 0.02); if (q.y < 0.1) return flat(GD, q, 0.03); return flat(GR, q, 0.04); }
    if (isLeg(q)) { if (q.side === 'D') return flat(BL, q, 0.02); if (q.y < 0.08) return flat(BL, q, 0.03);
      if ((q.side === 'F' || q.side === 'B') && Math.abs(q.x - 0.5) < 0.012) return flat(GD, q, 0.03); return flat(TR, q, 0.04); }
    return null; }));
  // MRS. DOVE: a long LILAC COAT (a round collar, two rows of big buttons, a belt with a buckle, patch pockets, the coat skirt over
  // the thighs down to the knees, cuffs), dark grey stockings below, plum shoes
  if (CH.dove) dress('dove', paintBody('dove', q => {
    const LI = [190, 160, 220], LD = [158, 126, 192], BT = [244, 236, 246], ST = [70, 66, 76], SHO = [96, 46, 82];
    if (q.part === 'T') { const a = across(q), d = Math.abs(a - 0.5);
      if (q.side === 'U') return Math.hypot(q.x - 0.5, q.z - 0.5) < 0.24 ? flat(LD, q, 0.03) : wool(LI, q);
      if (q.side === 'F' && q.y > 0.86 && d < 0.24) return wool(LD, q);                             // the collar
      if (Math.abs(q.y - 0.36) < 0.035) { if (q.side === 'F' && d < 0.06) return flat([214, 200, 150], q, 0.02); return flat(LD, q, 0.03); }   // the belt + buckle
      if (q.side === 'F') { if (d < 0.012) return flat(LD, q, 0.02);
        for (const bx of [0.36, 0.64]) for (const by of [0.5, 0.66, 0.8]) if (Math.hypot((a - bx) * 1.1, q.y - by) < 0.035) return flat(BT, q, 0.02);
        if (q.y > 0.08 && q.y < 0.26 && d > 0.18 && d < 0.4) return Math.abs(q.y - 0.26) < 0.02 ? wool(LD, q) : wool(LI.map(c => c * 0.97), q); }
      return wool(LI, q); }
    if (isArm(q)) { if (q.side === 'D') return null; if (q.y < 0.1) return wool(LD, q); return wool(LI, q); }
    if (isLeg(q)) { if (q.side === 'D') return flat(SHO, q, 0.02); if (q.y < 0.1) return flat(SHO, q, 0.03); if (q.y > 0.5) return q.y < 0.56 ? wool(LD, q) : wool(LI, q); return flat(ST, q, 0.05); }
    return null; }));

  // her shoes: the older layers' crowd sneakers re-coloured plum (an old lady's walking shoes), the tread soles dark (close up they read as paper)
  if (CH.dove) CH.dove.g.traverse(n => { if (!n.isMesh || !n.material) return; const nm = n.material.name || '';
    if (/t17_shoe_canvas|t17_shoe_lace/.test(nm)) { n.material = n.material.clone(); n.material.color.setRGB(0.38, 0.17, 0.32, THREE.SRGBColorSpace); }
    else if (/t17_sock/.test(nm)) { n.material = n.material.clone(); n.material.color.setRGB(0.27, 0.26, 0.3, THREE.SRGBColorSpace); }
    else if (/t17_shoe_sole|Tread18/.test(nm)) { n.material = n.material.clone(); n.material.color.setRGB(0.22, 0.2, 0.22, THREE.SRGBColorSpace); } });
  // ------------------------------------------------------------------------------------------------ 2 the bpy parts (attach to joints)
  const node = n => GLB && GLB.scene.getObjectByName(n);
  const fixMats = o => o.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); if (n.geometry.attributes.color) n.material.vertexColors = true;
    if (/^t24c_/.test(n.material.name) && !n.material.map && !n.material.userData.lin24) { n.material.color.convertSRGBToLinear(); n.material.userData.lin24 = 1; } } });
  const attach = (id, name, joint) => { const ch = CH[id], src = node(name); if (!ch || !src) { once('noAttach' + name, id); return null; } rest(id); const inner = ch.g.children[0];
    const o = src.clone(true); const J = ch.P[joint]; const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(inner.matrixWorld); o.applyMatrix4(M); J.add(o);
    fixMats(o); o.visible = true; o.name = name + '24'; return o; };
  const hideAcc = (id, keep) => { if (CH[id]) CH[id].g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && !(keep && keep.test(n.name))) { n.visible = false; n.userData.hide24 = true; } }); };
  if (CH.platt) { hideAcc('platt'); K.worn.phair = attach('platt', 'platt_hair', 'Head'); K.worn.buds = attach('platt', 'platt_buds', 'Head'); K.worn.tie = attach('platt', 'platt_tie', 'Torso');
    // the key ring on his belt: on the torso joint, at his right front hip, the ring flat against the coat front, keys hanging over the thigh top
    const src = node('platt_keys'); if (src) { rest('platt'); const T = SET.torsoFrame22('platt'), s = CH.platt.sc * 0.55; const o = src.clone(true); fixMats(o);
      const P = T.c.clone().addScaledVector(T.F, T.hd + 0.02 * s / 0.407).addScaledVector(T.R, 0.55 * T.hw).addScaledVector(T.U, -0.86 * T.hh);
      // the GLB node: ring in the XZ plane (Blender XZ = three XY) facing +Y (three -Z?) -> keep its own orientation turned to the body
      const Q = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(T.R, T.U, T.F.clone().negate()));   // the GLB ring lies in its XY plane, the keys hang to -Y
      const W = new THREE.Matrix4().compose(P, Q, v3(s, s, s));
      const J = CH.platt.P.Torso; const L = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(W); L.decompose(o.position, o.quaternion, o.scale); J.add(o); o.name = 'PlattKeys24'; K.worn.keys = o; } }
  if (CH.half) { hideAcc('half', /beard/i); K.worn.hhair = attach('half', 'half_hair', 'Head'); K.worn.cape = attach('half', 'half_cape', 'Torso');
    // the SHAVED side: the stubble shell takes his own scalp colour (the vertex dots darken it), so it reads as shaved skin, not short hair
    const sk = (AVMETA[CH.half.o.av] || {}).skin; if (K.worn.hhair && sk) K.worn.hhair.traverse(n => { if (n.isMesh && /stub/.test(n.material.name)) n.material.color.setRGB(sk[0] * 0.92, sk[1] * 0.9, sk[2] * 0.9, THREE.SRGBColorSpace); }); }
  // (review 2) MRS. DOVE's own av_crowd_06 hair (white buns + long bangs) hung over her eyes and glasses in every close shot: hidden,
  // replaced by the bpy GREY BUN (combed back off the forehead, a big coiled bun, a band + two pins); her glasses kept
  if (CH.dove) { hideAcc('dove', /glasses/i); K.worn.dhair = attach('dove', 'dove_hair', 'Head'); if (!K.worn.dhair) CH.dove.g.traverse(n => { if (n.userData.hide24) { n.visible = true; n.userData.hide24 = false; } }); }
  if (CH.mia) { K.worn.phones = attach('mia', 'mia_phones', 'Head'); if (K.worn.phones) K.worn.phones.visible = false; }

  // ---- fingered hands for the new people (cast21's hand, own copy; shown only when SET.hands(id, ...) is called, like everyone's)
  { const SHAPES = { open: { c: [0, 0, 0, 0], sp: 0.02, th: [0.15, 0.25] }, flat: { c: [0, 0, 0, 0], sp: 0.0, th: [0.0, 0.0] }, fist: { c: [1.5, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] },
      point: { c: [0, 1.55, 1.55, 1.5], sp: 0, th: [0.25, 1.1] }, cup: { c: [0.6, 0.65, 0.65, 0.6], sp: 0.05, th: [0.7, 0.4] }, grip: { c: [1.25, 1.3, 1.3, 1.25], sp: 0, th: [0.5, 0.9] } };
    const skinOf = ch => { const m = AVMETA[ch.o.av] || { skin: [0.9, 0.75, 0.6] }; return new THREE.Color().setRGB(...m.skin, THREE.SRGBColorSpace); };
    const capG = new THREE.CapsuleGeometry(0.09, 0.2, 4, 10), capT = new THREE.CapsuleGeometry(0.1, 0.16, 4, 10);
    const palmG = (() => { const s = new THREE.Shape(), w = 0.36, h = 0.5, r = 0.12; s.moveTo(-w + r, 0); s.lineTo(w - r, 0); s.quadraticCurveTo(w, 0, w, r); s.lineTo(w, h - r); s.quadraticCurveTo(w, h, w - r, h); s.lineTo(-w + r, h); s.quadraticCurveTo(-w, h, -w, h - r); s.lineTo(-w, r); s.quadraticCurveTo(-w, 0, -w + r, 0);
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.06, bevelSize: 0.06, bevelSegments: 3, curveSegments: 6 }); g.translate(0, 0, -0.11); g.rotateX(PI); return g; })();
    const makeHand = (ch, side) => { const g = new THREE.Group(); g.name = 'Hand24' + side; const m = new THREE.MeshStandardMaterial({ color: skinOf(ch), roughness: 0.6 });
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
    K.H24 = {};
    for (const id of ['platt', 'dove', 'half']) { const ch = CH[id]; if (!ch || ch.P.ArmR.children.some(n => /^Hand(17|20|21|23)/.test(n.name))) continue; K.H24[id] = {};
      for (const [arm, side] of [['ArmL', -1], ['ArmR', 1]]) { const h = makeHand(ch, side); h.position.set(0.5 * side, -1.5 + 0.35, 0); if (id === 'platt') h.scale.set(0.86, 1, 0.9); ch.P[arm].add(h); K.H24[id][arm] = h; } }
    const inner = SET.hands;
    SET.hands = (id, L, R, o = {}) => { const hs = K.H24[id]; if (!hs) return inner(id, L, R, o); K.sw.hands = K.sw.hands || {}; K.sw.hands[id] = true;
      for (const [arm, sh, w] of [['ArmL', L, o.wL], ['ArmR', R, o.wR]]) { const h = hs[arm]; if (!sh) { h.visible = false; continue; } h.visible = true; shapeHand(h, sh); const [p, y, r] = w || [0, 0, 0]; h.rotation.set(p, y, r); } };
    const tipIn = SET.fingerTip; SET.fingerTip = (id, arm = 'ArmR', f = 0) => { const hs = K.H24[id]; if (!hs) return tipIn(id, arm, f); CH[id].g.updateMatrixWorld(true); return hs[arm].userData.fingers[f].j2.localToWorld(v3(0, -0.25, 0)); }; }

  // ------------------------------------------------------------------------------------------------ 3 props (pooled)
  const pool = (name, n, make) => { const list = []; for (let k = 0; k < n; k++) { const o = make(k); o.position.copy(OFF); o.visible = false; world.add(o); list.push(o); } K.pools[name] = list; };
  const take = name => { const L = K.pools[name], n = K.used[name] || 0; if (!L || n >= L.length) { once('poolFull' + name); return null; } K.used[name] = n + 1; const o = L[n]; o.visible = true; return o; };
  const cloneFix = src => { const o = src.clone(true); fixMats(o); return o; };
  // each pool item is a Group whose origin = the GRIP (where the hand holds it) / the node's own origin; .userData.s = its size
  const wrap = (src, s, name, rot, pos) => { const g = new THREE.Group(); g.name = name; if (!src) return g; const o = cloneFix(src); o.position.set(0, 0, 0); if (rot) o.rotation.copy(rot); o.scale.setScalar(s); if (pos) o.position.copy(pos); g.add(o); g.updateMatrixWorld(true);
    g.userData.box = new THREE.Box3().setFromObject(o); g.userData.s = s; return g; };
  const PS = id => CH[id] ? CH[id].sc : 0.407;
  pool('rag', 2, () => wrap(node('rag'), PS('platt'), 'Rag24'));
  pool('roller', 2, () => wrap(node('roller'), PS('platt'), 'Roller24'));
  pool('keys', 2, () => wrap(node('platt_keys'), PS('platt') * 0.55, 'Keys24'));
  pool('banana', 3, () => wrap(node('banana'), PS('dove') * 0.95, 'Banana24'));
  pool('banana_peel', 2, () => wrap(node('banana_peel'), PS('dove') * 0.95, 'BananaPeel24'));
  // the loose headphones: the worn node re-centred on its band top (its own head-space origin would put it far off the hand)
  pool('phones', 2, () => { const g = new THREE.Group(); g.name = 'Phones24'; const src = node('mia_phones'); if (!src) return g; const o = cloneFix(src); const s = PS('mia');
    o.scale.setScalar(s); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o), c = b.getCenter(v3()); o.position.set(-c.x, -b.max.y, -c.z); g.add(o); g.updateMatrixWorld(true); g.userData.box = new THREE.Box3().setFromObject(o); return g; });
  // Mrs. Dove's paper grocery bag (t18_grocery, the #18 asset) with a BANANA sticking up out of the back corner (bag 1) / oranges (bag 2)
  const GSC = 1.1;
  pool('groc', 4, k => { const g = new THREE.Group(); g.name = 'Groc24_' + k; if (!GROC) return g; const o = cloneFix(GROC.scene); o.scale.setScalar(GSC); g.add(o); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o); o.position.y -= b.min.y; o.position.x -= (b.min.x + b.max.x) / 2; o.position.z -= (b.min.z + b.max.z) / 2; g.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(o); g.userData.box = bb; g.userData.h = bb.max.y;
    if (k % 2 === 0 && node('banana')) { const n2 = cloneFix(node('banana')); const s = PS('dove') * 1.0; n2.scale.setScalar(s); n2.rotation.set(-0.25, 0.4, 0.3); n2.position.set((bb.max.x - bb.min.x) * 0.18, bb.max.y * 0.62, -(bb.max.z - bb.min.z) * 0.12); g.add(n2); g.userData.banana = n2; }
    g.updateMatrixWorld(true); g.userData.boxAll = new THREE.Box3().setFromObject(g); return g; });
  pool('book', 2, () => { const g = new THREE.Group(); g.name = 'MiaBook24'; if (!BOOK) return g; const o = cloneFix(BOOK.scene); o.scale.setScalar(1.6); g.add(o); g.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(o), c = b.getCenter(v3()); o.position.sub(c); g.updateMatrixWorld(true); g.userData.box = new THREE.Box3().setFromObject(o); return g; });
  once('props', Object.fromEntries(Object.entries(K.pools).map(([k, L]) => [k, L[0] && L[0].userData.box ? L[0].userData.box.getSize(v3()).toArray().map(x => +x.toFixed(3)) : null])));

  // ------------------------------------------------------------------------------------------------ 4 per-frame switches + reset
  const qr0 = SET.qaReset22;
  SET.qaReset22 = () => { if (qr0) qr0(); K.used = {}; for (const L of Object.values(K.pools)) for (const o of L) { o.visible = false; o.position.copy(OFF); o.scale.set(1, 1, 1); o.userData.qaProp = false; o.userData.qaHeldBy = null; o.userData.qaRest = false; }
    K.sw = { phones: false, keys: true, buds: true, cape: true, hands: {} };
    for (const hs of Object.values(K.H24 || {})) for (const h of Object.values(hs)) h.visible = false; };
  SET.qaReset22();
  SET.phones24 = on => { K.sw.phones = !!on; };
  SET.keys24 = on => { K.sw.keys = !!on; };
  SET.cape24 = on => { K.sw.cape = !!on; };
  K.after = () => { for (const [id, tx] of Object.entries(K.dress)) if (CH[id]) setMap(CH[id], tx);
    for (const id of ['platt', 'half', 'dove']) if (CH[id]) CH[id].g.traverse(n => { if (n.userData.hide24) n.visible = false; });
    if (K.worn.phones) K.worn.phones.visible = K.sw.phones; if (K.worn.keys) K.worn.keys.visible = K.sw.keys; if (K.worn.cape) K.worn.cape.visible = K.sw.cape; if (K.worn.buds) K.worn.buds.visible = K.sw.buds; };

  // ------------------------------------------------------------------------------------------------ 5 pose helpers
  K.U = { sm, cl, lerp, fwdOf, rightOf, ryFacing, rotJ, zeroJ, hsh, GY, SZ, once, upd, take, partMesh };
  installPoses24(E, K.U);
  // (fix24) Dad's chin-curtain beard (cast17 dad_beard, also the material of cast18's half beard) read GREY (0x65574d x the light-grey
  // vertex AO) at the L9 night window and from behind at L22: a dark brown, matte, like his buzz cut
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && n.name === 'dad_beard') { n.material.color.set(0x3a2516); n.material.roughness = 1.0; n.material.needsUpdate = true; } });
  // (fix24) the av2_dad shirt texture has a grey patch at the top of the BACK (u 0.124-0.158, v 0.52-0.73 of the 2048x1024 map): from
  // behind (L22 'my', the hall lens) it read as a grey beard ring under his head. Painted over with the plaid itself, two pattern
  // periods (92 px) to the left (measured: mean abs error 2.4 / 255 against the bands above and below the patch)
  if (CH.dad) CH.dad.g.traverse(n => { if (!n.isMesh || n.name !== 'dad_Torso' || !n.material.map || n.material.map.userData.fix24) return; const mp = n.material.map, im = mp.image;
    if (!im || !im.width || typeof document === 'undefined') return; const k = im.width / 2048, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
    const c2 = cv.getContext('2d'); c2.drawImage(im, 0, 0); c2.drawImage(cv, (254 - 92) * k, 532 * k, 70 * k, 214 * k, 254 * k, 532 * k, 70 * k, 214 * k); mp.image = cv; mp.userData.fix24 = true; mp.needsUpdate = true; });
  once('ready', 'platt', !!CH.platt, 'half', !!CH.half, 'dove', !!CH.dove, 'worn', Object.keys(K.worn).filter(k => K.worn[k]), 'faces', Object.keys(IMG24).length, 'h', Object.fromEntries(['dan', 'mia', 'mom', 'dad', 'dove', 'platt', 'half'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)])));
  return K;
}

export function castAfter24(E, t) { if (K && K.after) K.after(); }

// ==================================================================================================================== THE POSES
// Every helper: a PURE function of its arguments (call it every frame). Points are WORLD points; ry 0 faces -Z (north, uphill on Main
// Street); o.gy = the ground function (default SET.gy, the town's registered floors). The act passes plain word times: every switch
// inside is eased >= 0.25 s.
export function installPoses24(E, U) {
  const { THREE, SET, CH, v3, PI } = E;
  const { sm, cl, lerp, fwdOf, rightOf, ryFacing, rotJ, zeroJ, hsh, GY, SZ, once, upd, take } = U;
  const K = SET.K24;
  const ground = (id, o) => { SET.groundFeet(id, GY(o)); };
  const still = (id, p, ry, t, face, o = {}) => { const ch = E.S(id, p.clone(), ry, { t, face, calm: true, nostance: true, headY: o.headY, headX: o.headX }); ch.setFace(face); return ch; };
  const faceOf = (id, o, mood) => o.face ?? SET.face24(id, o.mood ?? mood);
  const JK = ['Torso', 'Head', 'ArmL', 'ArmR', 'LegL', 'LegR'];
  const snap = id => { const ch = CH[id]; return { p: ch.g.position.clone(), q: ch.g.quaternion.clone(), J: JK.map(k => [ch.P[k].quaternion.clone(), ch.P[k].position.clone()]) }; };
  const apply = (id, A, B = null, w = 0) => { const ch = CH[id]; if (!B) B = A; ch.g.position.copy(A.p).lerp(B.p, w); ch.g.quaternion.copy(A.q).slerp(B.q, w);
    JK.forEach((k, j) => { ch.P[k].quaternion.copy(A.J[j][0]).slerp(B.J[j][0], w); ch.P[k].position.copy(A.J[j][1]).lerp(B.J[j][1], w); }); upd(id); };
  const wq = o => o.getWorldQuaternion(new THREE.Quaternion());
  const basisQ = (X, Y, Z) => new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X, Y, Z));
  const planeBasis = n => { const N = n.clone().normalize(); let e1 = v3().crossVectors(v3(0, 1, 0), N); if (e1.lengthSq() < 1e-6) e1.set(1, 0, 0); e1.normalize(); const e2 = v3().crossVectors(N, e1).normalize(); return { N, e1, e2 }; };
  // the point of the sphere (O, L) that lies on the plane (P, N) nearest X (null if the sphere misses the plane)
  const spherePlane = (O, L, P, N, X) => { const d = O.clone().sub(P).dot(N); if (Math.abs(d) >= L) return null; const C = O.clone().addScaledVector(N, -d), r = Math.sqrt(L * L - d * d);
    const v = X.clone().sub(C); v.addScaledVector(N, -v.dot(N)); if (v.lengthSq() < 1e-10) v.copy(planeBasis(N).e2); return C.addScaledVector(v.normalize(), Math.min(r, r)); };
  const hand0 = (id, arm) => SET.hand(id, arm);
  // the hand end's REACH SPHERE: the R6 arm turns about its joint (the shoulder pivot, base[k]), the hand end (+-0.5, -1.5) studs
  // from it, so the reachable hand ends lie on the sphere (joint, |(0.5, 1.5)| studs) (cast14 armSph's O is the arm-top centre,
  // which is NOT the pivot: a target on that sphere can be 13 cm out of reach). SET.aim's side-raise shift is fixed by reachX.
  const armL = (id, arm) => { const ch = CH[id], J = ch.P[arm], q0 = J.quaternion.clone(), p0 = J.position.clone(); SET.aim(id, arm, 0, 0, 0); upd(id);
    const O = J.getWorldPosition(v3()), Lh = hand0(id, arm).distanceTo(O); J.quaternion.copy(q0); J.position.copy(p0); upd(id); return { O, Lh }; };
  const minAlongParts = (id, parts, P, N) => { let m = Infinity; for (const k of parts) { const B = SET.partBox(id, k); for (let i = 0; i < 8; i++) { const c = B.c.clone(); B.ax.forEach((a, j) => c.addScaledVector(a, (i >> j & 1 ? 1 : -1) * B.h[j])); m = Math.min(m, c.sub(P).dot(N)); } } return m; };
  SET.snap24 = snap; SET.applySnap24 = apply;
  // the R6 arm turns about its JOINT, not about armSph's O (the arm-top centre), so one reach2 lands the hand a few cm off a
  // target it can reach: a fixed-point pass on the target (4 x) puts the hand end ON it (returns the miss in m)
  // Gauss-Newton on the two aim angles (x swing, z raise) so the hand END lands on X (or as near as it can)
  const gnArm = (id, arm, X, a, b, n = 14) => { const err = (aa, bb) => { SET.aim(id, arm, aa, 0, bb); return X.clone().sub(hand0(id, arm)); };
    for (let i = 0; i < n; i++) { const e0 = err(a, b); if (e0.length() < 5e-4) break; const h = 1e-3;
      const ea = err(a + h, b).sub(e0).divideScalar(h), eb = err(a, b + h).sub(e0).divideScalar(h);
      const A11 = ea.dot(ea) + 1e-4, A12 = ea.dot(eb), A22 = eb.dot(eb) + 1e-4, r1 = -ea.dot(e0), r2 = -eb.dot(e0), det = A11 * A22 - A12 * A12; if (Math.abs(det) < 1e-12) break;
      let da = (A22 * r1 - A12 * r2) / det, db = (A11 * r2 - A12 * r1) / det; const m = Math.max(Math.abs(da), Math.abs(db)); if (m > 0.3) { da *= 0.3 / m; db *= 0.3 / m; } a += da; b += db; }
    a = Math.atan2(Math.sin(a), Math.cos(a)); b = Math.atan2(Math.sin(b), Math.cos(b)); const e = err(a, b).length(); return { a, b, e }; };
  // an arm END on a point has TWO solutions (the block turned either way round the shoulder-hand line, its centre 1/2 stud off that
  // line): flipping between them is a 2-3 rad snap, and one of them can put the block through the head or the torso. Both are solved
  // and the one whose block centre stays farther from the own head + torso is kept (a pure choice: no memory, no flip-flop while
  // the clearances differ)
  const armClear = (id, arm) => { upd(id); const c = SET.partBox(id, arm).c, hc = CH[id].P.HeadMesh.getWorldPosition(v3()), T = SET.torsoFrame22(id);
    const d = c.clone().sub(T.c); const lat = Math.abs(d.dot(T.R)) - T.hw, fr = Math.abs(d.dot(T.F)) - T.hd, up = d.dot(T.U) - T.hh; return Math.min(c.distanceTo(hc), Math.max(lat, fr, up) + 0.3); };
  const pickArm = (id, arm, X, a0, b0) => { const A = gnArm(id, arm, X, a0, b0), B = gnArm(id, arm, X, a0 + PI, (b0 > 0 ? PI : -PI) - b0);
    const sc = S => { SET.aim(id, arm, S.a, 0, S.b); return armClear(id, arm) - 4 * S.e + (Math.abs(S.b) <= PI / 2 + 0.05 ? 10 : 0); }; const sa = sc(A), sb = sc(B); /* the untwisted branch (|z| <= pi/2) first, always: then the clearance */ const W = sb > sa + 1e-3 ? B : A; SET.aim(id, arm, W.a, 0, W.b); upd(id); return W.e; };
  const reachX = (id, arm, X) => { SET.reach2(id, arm, X, 3, { free: true }); upd(id); const J = CH[id].P[arm]; return pickArm(id, arm, X, J.rotation.x, J.rotation.z); };   // the hand END exactly on X when X is in reach
  SET.reachX24 = reachX;
  // the cast12 reach2 refine can wander onto the twisted branch (|z| > pi/2) for some targets and back the next frame: a 2-3 rad flip
  // of the arm between frames with the hand where it was. Wrapped ONCE: the same target, the untwisted branch kept when it lands as close
  SET._pick24 = pickArm; SET._armL24 = armL;   // (the wrapper below reads these, so a re-install updates it)
  if (!SET.reach2._c24) { const R0 = SET.reach2; SET.reach2 = (id, k, target, it = 3, o2) => { const r = R0(id, k, target, it, o2); const J = CH[id] && CH[id].P[k];
      if (!J || !(k === 'ArmL' || k === 'ArmR') || !CH[id].base) return r;
      const { O, Lh } = SET._armL24(id, k), d = target.clone().sub(O), X = d.length() > Lh ? O.clone().addScaledVector(d.normalize(), Lh) : target;   // out of reach: the nearest reachable point on the line
      SET._pick24(id, k, X, J.rotation.x, J.rotation.z); return SET.hand(id, k); }; SET.reach2._c24 = true; }
  // stance solver: move the body (along N, toward / away from a wall, and sideways so `latArm`'s shoulder sits in front of `latX`)
  // until every [arm, X] target lies at k x the arm's reach; body(p) poses + grounds it. Returns p
  const stanceTo = (id, body, p0, N, tg, o = {}) => { const k = o.k ?? 0.97, gy = o.gy || SET.gy; let p = p0.clone();
    for (let n = 0; n < 8; n++) { p.y = gy(p.x, p.z); body(p); const ds = tg.map(([arm, X]) => { const { O, Lh } = armL(id, arm), d = O.clone().sub(X), along = d.dot(N), rest2 = d.lengthSq() - along * along; return Math.sqrt(Math.max(0.0001, (k * Lh) ** 2 - rest2)) - along; });
      if (o.latX) { const { O } = armL(id, o.latArm || tg[0][0]); const lat = O.clone().sub(o.latX); lat.addScaledVector(N, -lat.dot(N)); lat.y = 0; p.sub(lat.multiplyScalar(0.8)); }
      p.addScaledVector(N, Math.min(...ds)); }
    p.y = gy(p.x, p.z); body(p); return p; };
  // an ARM END pressed flat ON a plane (P, N): the hand end solved on the arm's reach sphere x the plane (offset), nearest X, then the
  // offset corrected from the measured block corners (2 passes) so the lowest corner of the arm block sits exactly `off` off the plane.
  // Returns the measured gap (m) of the arm block (>= 0 = not into the plane)
  const palmOn = (id, arm, P, N, X, off = 0.003) => { let o2 = off, m = 0;
    for (let n = 0; n < 7; n++) { const { O, Lh } = armL(id, arm); const HP = spherePlane(O, Lh * 0.999, P.clone().addScaledVector(N, o2), N, X.clone().addScaledVector(N, o2));
      if (!HP) break; reachX(id, arm, HP); m = minAlongParts(id, [arm], P, N); o2 += off - m; if (Math.abs(off - m) < 0.001) break; }
    return +m.toFixed(4); };
  SET.palmOn24 = palmOn;

  // ---------------------------------------------------------------------------------------------- props in hands / in the world
  // grip frames (prop local): rag = the bunch top against the palm (the wiping face away from the palm); keys = the ring in the fist;
  // banana = the stem end in the fist, the fruit up; phones = the band top in the hand; book = the spine in the fist
  const GRIP = { rag: { off: 0.1, rot: [PI / 2, 0, 0] }, keys: { off: 0.12, rot: [0, 0, 0] }, banana: { off: 0.1, rot: [PI, 0, 0] }, banana_peel: { off: 0.1, rot: [PI, 0, 0] },
    phones: { off: 0.15, rot: [0, 0, 0] }, book: { off: 0.2, rot: [0, 0, PI / 2] }, groc: { off: 0.05, hang: true } };
  // SET.carry24(id, arm, kind, o): kind in that hand (after the pose): the grip ON the hand end; o.rot / o.off override. Returns the prop
  SET.carry24 = (id, arm, kind, o = {}) => { const G = GRIP[kind]; if (!G || !CH[id]) return null; const obj = take(kind); if (!obj) return null; upd(id);
    const J = CH[id].P[arm], qa = wq(J), down = v3(0, -1, 0).applyQuaternion(qa), s = CH[id].sc;
    const P = hand0(id, arm).addScaledVector(down, (o.off ?? G.off) * s);
    if (G.hang) { obj.quaternion.setFromEuler(new THREE.Euler(0, CH[id].g.rotation.y + (o.yaw ?? 0), 0)); P.y -= (obj.userData.h || 0) * 0.15; }
    else obj.quaternion.copy(qa).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.rot || G.rot))));
    obj.position.copy(P); obj.updateMatrixWorld(true); obj.userData.qaProp = true; obj.userData.qaHeldBy = id;
    if (o.hand !== false) SET.hands(id, arm === 'ArmL' ? 'fist' : null, arm === 'ArmR' ? 'fist' : null);
    return obj; };
  // SET.prop24(kind, P, Q, o): a loose prop at a world transform (o.rest: lying still = qaRest)
  SET.prop24 = (kind, P, Q, o = {}) => { const obj = take(kind); if (!obj) return null; obj.position.copy(P); obj.quaternion.copy(Q || new THREE.Quaternion()); if (o.s) obj.scale.setScalar(o.s); obj.updateMatrixWorld(true);
    if (o.rest) obj.userData.qaRest = true; else obj.userData.qaProp = true; return obj; };
  const lowOf = obj => { obj.updateMatrixWorld(true); return new THREE.Box3().setFromObject(obj).min.y; };
  // SET.fly24(kind, P0, Q0, V, t, t0, o): a prop let go at t0 from P0 / Q0 with velocity V: a ballistic arc (o.tumble rad/s round its
  // own x, o.spin round y), lands ON o.gy (lowest point +2 mm), settles flat over 0.25 s (o.restRot), skids a little; qaRest when down
  SET.fly24 = (kind, P0, Q0, V, t, t0, o = {}) => { const obj = take(kind); if (!obj) return null; const gy = GY(o), g = 9.8, u = Math.max(0, t - t0);
    obj.position.copy(P0); obj.quaternion.copy(Q0); obj.updateMatrixWorld(true);
    const y0 = lowOf(obj) - gy(P0.x, P0.z); const tl = (V.y + Math.sqrt(V.y * V.y + 2 * g * Math.max(0, y0))) / g; const ul = Math.min(u, tl), after = Math.max(0, u - tl);
    const H = V.clone().setY(0), skid = after > 0 ? H.clone().multiplyScalar(0.12 * (1 - Math.exp(-after * 5))) : v3(0, 0, 0);
    const P = P0.clone().addScaledVector(H, ul).add(skid); P.y = P0.y + V.y * ul - 0.5 * g * ul * ul;
    const fallQ = Q0.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler((o.tumble ?? 0) * ul, (o.spin ?? 0) * ul, 0)));
    const restQ = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, new THREE.Euler().setFromQuaternion(fallQ, 'YXZ').y, 0)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(...(o.restRot || [0, 0, 0]))));
    obj.quaternion.copy(fallQ).slerp(restQ, sm(0, 0.25, after)); obj.position.copy(P); obj.updateMatrixWorld(true);
    { const bc = new THREE.Box3().setFromObject(obj).getCenter(v3()), gc = gy(bc.x, bc.z); if (after > 0 || lowOf(obj) < gc) { obj.position.y += gc + 0.002 - lowOf(obj); obj.updateMatrixWorld(true); } }
    if (after > 0.3) obj.userData.qaRest = true; else obj.userData.qaProp = true;
    return obj; };

  // ---------------------------------------------------------------------------------------------- running (the street)
  // SET.run24(id, p0, ry, t, o): running straight along ry from p0 (o.speed m/s, default 3.4 x size; o.dist overrides the distance),
  // feet on o.gy every frame (the 12 m grade included). o.lean, o.amp; o.arms 'flail' (the panicked crowd: arms up + out, waving);
  // o.pant (Mia 23: the 'pant' face + the shoulders heaving); o.look (-1..1: the body + head turned back over a shoulder, clamped);
  // o.mood / o.face. Returns { ch, p }
  SET.run24 = (id, p0, ry, t, o = {}) => { const s = SZ(id), sp = (o.speed ?? 3.4) * s, dist = (o.dist ?? sp * t) + (o.dist0 ?? 0);
    const p = p0.clone().addScaledVector(fwdOf(ry), o.dist ?? sp * t); const face = faceOf(id, o, o.pant ? 'pant' : 'scared');
    const ch = SET.run(id, p, ry, dist, t, { face, lean: o.lean ?? 0.12, amp: o.amp ?? 1, gy: GY(o), back: o.look ? cl(o.look, -1, 1) : 0, backSide: 1 }); ch.setFace(face);
    if (o.arms === 'flail') { const f = t * 2 * PI * 2.1 + hsh(id) * 6; SET.aim(id, 'ArmL', 2.3 + 0.35 * Math.sin(f), 0, -0.35 - 0.12 * Math.sin(f * 0.7)); SET.aim(id, 'ArmR', 2.3 + 0.35 * Math.sin(f + 2.1), 0, 0.35 + 0.12 * Math.sin(f * 0.8)); }
    if (o.pant) { const hv = Math.sin(t * 2 * PI * 3.2); rotJ(id, 'Torso', 0.03 * hv, 0, 0); rotJ(id, 'Head', 0.05 * hv, 0, 0); }
    upd(id); ground(id, o); return { ch, p: ch.g.position.clone() }; };
  // SET.runHand24(a, b, p0, ry, t, o): a + b running side by side HAND IN HAND (17-25): b at o.side (+1 = on a's right) o.gap metres
  // apart, the same speed (the small one takes faster steps), the two inner hands solved to one meeting point (fists). Returns { gap }
  // the clasp: the two hand ends at the meeting point of grabHand23, each pulled back along its own arm so the blocks touch
  // end to end (+5 mm) instead of passing through each other; declared as the one intended touch (the hands, 6 cm)
  const clasp = (a, aArm, b, bArm, t = 0) => {
    // (review 2) the meeting point is no longer the midpoint of the two RUN-CLIP hands (they swing +-1 rad out of phase, so the
    // solve flipped Mia's held arm 1-3 rad between frames, qa22 snaps): both held arms start from ONE natural pose (rolled out
    // toward the other child, a small shared swing), the hands meet halfway between those ends, and each arm is solved onto it
    // from that same seed (a smooth function of t, no branch pick)
    const ph = 0.16 * Math.sin(t * 2 * PI * 1.5), seed = arm => [ph, arm === 'ArmL' ? -0.5 : 0.5];
    SET.aim(a, aArm, ...seed(aArm).slice(0, 1), 0, seed(aArm)[1]); SET.aim(b, bArm, seed(bArm)[0], 0, seed(bArm)[1]); upd(a); upd(b);
    const M = hand0(a, aArm).add(hand0(b, bArm)).multiplyScalar(0.5);
    for (const [id, arm] of [[a, aArm], [b, bArm]]) { const { O } = armL(id, arm), d = M.clone().sub(O), L = d.length(), w = 0.55 * CH[id].sc; const X = O.clone().addScaledVector(d.normalize(), Math.max(0.2, L - w));
      const [x0, z0] = seed(arm), W = gnArm(id, arm, X, x0, z0, 24); SET.aim(id, arm, W.a, 0, W.b); upd(id); }
    SET.hands(a, aArm === 'ArmL' ? 'fist' : null, aArm === 'ArmR' ? 'fist' : null); SET.hands(b, bArm === 'ArmL' ? 'fist' : null, bArm === 'ArmR' ? 'fist' : null);
    SET.qaAllow22(a, b, { parts: [aArm, bArm], tol: 0.06 }); };
  SET.runHand24 = (a, b, p0, ry, t, o = {}) => { const side = o.side ?? 1, gap = o.gap ?? (2 * 0.407 * (SZ(a) + SZ(b)) + 0.5), sp = o.speed ?? 3.4;   // the two half-widths (torso + arm, 2 studs each) + room for the joined hands
    const pa = p0.clone().addScaledVector(rightOf(ry), -side * gap * 0.5), pb = p0.clone().addScaledVector(rightOf(ry), side * gap * 0.5);
    SET.run24(a, pa, ry, t, { ...o, speed: sp / SZ(a), face: o.faceA, mood: o.moodA ?? 'scared', pant: false });
    SET.run24(b, pb, ry, t, { ...o, speed: sp / SZ(b), face: o.faceB, mood: o.moodB ?? 'scared', pant: o.pantB, dist0: 0.37 });
    const aArm = side > 0 ? 'ArmR' : 'ArmL', bArm = side > 0 ? 'ArmL' : 'ArmR';
    const r = SET.grabHand23(a, aArm, b, bArm); clasp(a, aArm, b, bArm, t); return { gap: r.gap }; };

  // ---------------------------------------------------------------------------------------------- MRS. DOVE
  // SET.doveSprint24(id, p0, ry, t, o): her sprint downhill (0, 34): leaning in, big strides, o.look (default 0.8) = the body + head
  // turned back over her right shoulder at the Ram (within the R6 clamp). The two GROCERY BAGS: carried hugged in front (one per arm)
  // until o.drop (story time of the let-go); from o.drop they fly from exactly where they were held (forward with her speed, up, a
  // tumble), land on the cobbles and settle; her arms fling up + out over 0.3 s. o.bags false = none. Returns { ch, p, bags }
  const carryBag = (id, arm, k) => { const obj = take('groc'); if (!obj) return null; upd(id); const T = SET.torsoFrame22(id), s = SZ(id), sg = arm === 'ArmL' ? -1 : 1;
    const h = obj.userData.h || 0.5; const P = T.c.clone().addScaledVector(T.F, T.hd + 0.42 * s).addScaledVector(T.R, sg * 1.18 * T.hw).addScaledVector(T.U, 0.45 * T.hh - 0.2 * h);   // (review 2) in front of each SHOULDER line: hugged at the chest centre the R6 arms cut her torso + head (0.1 m)   // hugged at the chest: the bag bottom above the thigh swing
    obj.position.copy(P); obj.quaternion.copy(wq(CH[id].P.Torso)); obj.updateMatrixWorld(true); obj.userData.qaProp = true; obj.userData.qaHeldBy = id;
    reachX(id, arm, P.clone().addScaledVector(T.U, 0.62 * h).addScaledVector(T.F, -0.05 * s).addScaledVector(T.R, sg * 0.12 * s)); return obj; };
  SET.doveSprint24 = (id, p0, ry, t, o = {}) => { const s = SZ(id), drop = o.drop ?? Infinity, sp = (o.speed ?? 3.6) * s;
    const pose = tt => { const r = SET.run24(id, p0, ry, tt, { speed: o.speed ?? 3.6, lean: 0.2, amp: o.amp ?? (o.bags !== false ? lerp(0.75, 0.95, sm(drop, drop + 0.4, tt)) : 0.95),   /* (review 2) eased: the step 0.75 -> 0.95 snapped her legs 1.25 rad */ look: o.look ?? 0.8, mood: 'scared', gy: o.gy, face: o.face }); return r; };
    let rel = null;
    if (o.bags !== false && t >= drop) { pose(drop); rel = [['ArmL', 0], ['ArmR', 1]].map(([arm, k]) => { const b = carryBag(id, arm, k); if (!b) return null; const r = { P: b.position.clone(), Q: b.quaternion.clone() }; b.visible = false; b.position.set(0, -500, 0); return r; }); K.used.groc = 0; var qC = { ArmL: CH[id].P.ArmL.quaternion.clone(), ArmR: CH[id].P.ArmR.quaternion.clone() }; }
    const r = pose(t); const bags = [];
    if (o.bags !== false && t < drop) { bags.push(carryBag(id, 'ArmL', 0), carryBag(id, 'ArmR', 1)); SET.hands(id, 'open', 'open'); }
    else if (rel) { const w = sm(drop, drop + 0.3, t), f = t * 2 * PI * 2.4;
      SET.aim(id, 'ArmL', lerp(0.9, 2.5 + 0.2 * Math.sin(f), w), 0, -lerp(0.1, 0.55, w)); SET.aim(id, 'ArmR', lerp(0.9, 2.4 + 0.2 * Math.sin(f + 1.7), w), 0, lerp(0.1, 0.5, w));
      for (const k of ['ArmL', 'ArmR']) CH[id].P[k].quaternion.copy(qC[k].clone().slerp(CH[id].P[k].quaternion, w));   // (review 2) the fling starts FROM the carry pose (it began at a fixed 0.9 rad: a 2 rad one-frame snap at the drop)
      upd(id); SET.hands(id, 'open', 'open');
      const F = fwdOf(ry), Rr = rightOf(ry);
      rel.forEach((q, k) => { if (!q) return; const V = F.clone().multiplyScalar(sp * 1.2).addScaledVector(Rr, (k ? 1 : -1) * 2.6).add(v3(0, 2.2 + 0.5 * k, 0));   // out to her sides, ahead of her: she never runs through them
        bags.push(SET.fly24('groc', q.P, q.Q, V, t, drop, { tumble: k ? -3.2 : 2.6, spin: k ? 1.1 : -0.8, gy: o.gy, restRot: [k ? PI / 2 : -PI / 2, 0, 0] })); }); }
    return { ch: r.ch, p: r.p, bags }; };

  // SET.ride24(id, seat, ry, t, o): RIDING the Ram's back (1, 7, 34): her bottom ON the seat point (o.n = the back's normal, default
  // up) facing ry (along the spine), the legs out in front + apart (flat over the broad woolly back), the torso leant forward, both
  // fists gripping the wool ahead (o.grip: world points; default seat + forward + sides) or o.banana: the right hand holding the
  // banana up. o.bob (m) bounces her with the gait. Declares 'seat' on o.surf. Returns { ch }
  const ridePose = (id, seat, ry, t, o = {}) => { const N = (o.n || v3(0, 1, 0)).clone().normalize(), s = SZ(id), face = faceOf(id, o, 'scared');
    const ch = still(id, v3(0, 0, 0), ry, t, face, o); zeroJ(id);
    const f = fwdOf(ry), F = f.clone().addScaledVector(N, -f.dot(N)).normalize(), Xb = v3().crossVectors(N, F).negate().normalize();   // body right
    ch.g.quaternion.copy(basisQ(Xb, N, F.clone().negate()));
    SET.aim(id, 'LegL', 1.45, 0, -0.42); SET.aim(id, 'LegR', 1.45, 0, 0.42); rotJ(id, 'Torso', -(o.lean ?? 0.32), 0, 0); rotJ(id, 'Head', 0.3, 0, 0);
    upd(id); { const tc = ch.P.Torso.getWorldPosition(v3()); ch.g.position.add(seat.clone().sub(tc)); upd(id); }   // the torso over the seat point, then lowered ON it
    const lo = minAlongParts(id, ['Torso'], seat, N); ch.g.position.addScaledVector(N, -lo + 0.004 + (o.bob ?? 0)); upd(id);
    const legLo = minAlongParts(id, ['LegL', 'LegR'], seat, N); if (legLo < 0.004) { ch.g.position.addScaledVector(N, 0.004 - legLo); upd(id); }
    const g = o.grip || [-1, 1].map(sg => seat.clone().addScaledVector(F, 0.2 * s * 0.407 * 2.2).addScaledVector(Xb, sg * 1.35 * s * 0.407 * 2.2).addScaledVector(N, 0.06 * s));   // the wool beside the thighs (arms outside the legs)
    if (o.banana) { SET.aim(id, 'ArmR', 2.75, 0, 0.25); SET.reach2(id, 'ArmL', g[0]); } else { reachX(id, 'ArmL', g[0]); reachX(id, 'ArmR', g[1]); }
    upd(id); return ch; };
  SET.ride24 = (id, seat, ry, t, o = {}) => { const ch = ridePose(id, seat, ry, t, o);
    if (o.banana) { SET.hands(id, 'fist', 'fist'); SET.carry24(id, 'ArmR', 'banana', { rot: [0, 0, 0] }); } else SET.hands(id, 'fist', 'fist');
    SET.qaState22(id, 'seat', o.surf || null); return { ch }; };
  // SET.flip24(id, A, seat, ry, u, t, o): HOOKED + FLIPPED onto the Ram's back (1, 34): u 0..1 (the act eases it over >= 0.5 s from
  // the hook word). Her torso centre goes from A (where the horn takes her) up over the horns (o.h, default 3.2 m above the higher
  // end) to the ride pose on `seat`, the whole body turning one BACKWARD somersault (2 pi round her right axis), arms up + legs tucked
  // mid-air, blending joint by joint into the ride pose at the end (u 0.7 .. 1): at u = 1 it IS SET.ride24(seat). Declares 'air'.
  SET.flip24 = (id, A, seat, ry, u, t, o = {}) => { const k = cl(u), face = faceOf(id, o, 'scared');
    ridePose(id, seat, ry, t, o); const Rd = snap(id), Cr = CH[id].P.Torso.getWorldPosition(v3());
    const ch = still(id, v3(0, 0, 0), ry, t, face, o); zeroJ(id); const tuck = Math.sin(PI * cl(k / 0.8));
    SET.aim(id, 'ArmL', 0.5 + 0.5 * tuck, 0, -1.25); SET.aim(id, 'ArmR', 0.5 + 0.5 * tuck, 0, 1.25);   // (review 2) arms flung out to her sides, not straight up (raised arms clipped the horns early in the arc)
    SET.aim(id, 'LegL', 0.2 + 1.2 * tuck, 0, -0.06); SET.aim(id, 'LegR', 0.1 + 1.25 * tuck, 0, 0.06); rotJ(id, 'Torso', -0.3 * tuck, 0, 0); rotJ(id, 'Head', -0.2 * tuck, 0, 0);
    const th = 2 * PI * sm(0.05, 0.95, k);
    ch.g.quaternion.copy(Rd.q).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), th)); ch.g.position.set(0, 0, 0); upd(id);
    const tc = ch.P.Torso.getWorldPosition(v3()), H = o.h ?? 4.8, top = Math.max(A.y, Cr.y) + H;   // (review 2) 3.4 -> 4.8: at 3.4 her head went 0.25 m into the Ram's head/horns mid-arc
    // a cubic arc A -> (above A) -> (above the seat) -> seat: high over the head + horns (o.h above the higher end), no corner
    const B1 = A.clone().setY(top), B2 = A.clone().lerp(Cr, 0.75).setY(top), q = sm(0, 1, k), r1 = 1 - q;
    const C = A.clone().multiplyScalar(r1 * r1 * r1).addScaledVector(B1, 3 * r1 * r1 * q).addScaledVector(B2, 3 * r1 * q * q).addScaledVector(Cr, q * q * q);
    ch.g.position.copy(C).sub(tc); upd(id); const Fl = snap(id);
    apply(id, Fl, Rd, sm(0.7, 1, k)); SET.hands(id, 'open', 'open');
    SET.qaState22(id, k > 0.97 ? 'seat' : 'air', o.surf || null); return { ch, C }; };

  // SET.ledgeSit24(id, top, ry, t, o): MRS. DOVE on the ledge (35): sitting cross-legged ON `top` (a floor point), the HALF-PEELED
  // BANANA in her right hand going to her mouth every o.per (2.6) s (eased up / down), the left hand on her knee, 'munch' face,
  // a slow annoyed head shake. Returns { ch, banana }
  // (review 2) the cast part's sitCross20 base splayed the rigid R6 legs into the raised V of #20 F02 (soles at the lens, the shins
  // crossing in the air). Now the Roblox sit: both legs out FLAT along the rock, a hand-width apart, the torso upright, the left palm
  // propped on the rock beside her hip, the right fist bringing the banana up beside her chin (never across her eyes). Shoot it from
  // her side / 3/4 (az >= 0.9 rad off her front), not straight at the soles.
  SET.ledgeSit24 = (id, top, ry, t, o = {}) => { const face = faceOf(id, o, 'munch');
    const ch = still(id, top, ry, t, face, o); zeroJ(id); ch.setFace(face);
    SET.aim(id, 'LegL', PI / 2, 0, -0.07); SET.aim(id, 'LegR', PI / 2, 0, 0.07); upd(id);   // level legs: the backs of the thighs flat on the rock from hip to heel
    { let m = Infinity; for (const k of ['Torso', 'LegL', 'LegR']) { const B = SET.partBox(id, k); for (let i = 0; i < 8; i++) { const c = B.c.clone(); B.ax.forEach((a, j) => c.addScaledVector(a, (i >> j & 1 ? 1 : -1) * B.h[j])); m = Math.min(m, c.y - top.y); } }
      ch.g.position.y += 0.004 - m; upd(id); }   // the lowest corner of the seat + legs ON the rock
    // (the R6 sit: the torso bottom rides half a leg above the rock, the backs of the thighs on it, as Roblox seats people)
    const per = o.per ?? 2.6, x = ((t + hsh(id) * per) % per) / per, bite = sm(0.05, 0.3, x) * (1 - sm(0.5, 0.78, x));
    SET.aim(id, 'ArmL', 0.06, 0, -0.16); rotJ(id, 'Head', 0.05 * Math.sin(t * 1.3) - 0.04 * bite, 0.12 * Math.sin(t * 0.9), 0); upd(id);
    { const hL = SET.hand(id, 'ArmL'); if (hL.y < top.y + 0.01) { SET.aim(id, 'ArmL', 0.06, 0, -0.16 - (top.y + 0.01 - hL.y) / (2 * SZ(id) * 0.407)); upd(id); } }   // the palm just on the rock
    const T = SET.torsoFrame22(id), u = T.hw, hc = ch.P.HeadMesh.getWorldPosition(v3());
    const rest = T.c.clone().addScaledVector(T.F, T.hd + 1.4 * u).addScaledVector(T.R, 1.5 * u).addScaledVector(T.U, 0.6 * u);   // the peel hangs clear of her thighs   // in front of her right shoulder line, chest high
    const chin = hc.clone().addScaledVector(T.F, 1.9 * u).addScaledVector(T.R, 1.45 * u).addScaledVector(T.U, -0.7 * u);   // the fist under the chin, out front: the banana's tip up at her mouth (a raised fist angled the R6 arm into her torso + head)         // beside her chin, out in front (the arm clear of the head)
    SET.reach2(id, 'ArmR', rest.clone().lerp(chin, bite)); upd(id);
    SET.hands(id, 'flat', 'fist'); const banana = SET.carry24(id, 'ArmR', 'banana_peel', { rot: [PI, 0, 0] });
    SET.qaState22(id, 'seat', o.surf || null); return { ch, banana, bite }; };

  // ---------------------------------------------------------------------------------------------- MR. PLATT
  // the stance for a hand on a vertical plane: body facing -N, the shoulder `dp` x arm length off the plane, its projection at Pc
  const faceWall = (id, ry, Pc, N, armK, dp, poseFn, gyF = SET.gy) => { const AS = k => { if (k !== 'both') return armL(id, k); const a = armL(id, 'ArmL'), b = armL(id, 'ArmR'); return { O: a.O.clone().add(b.O).multiplyScalar(0.5), Lh: a.Lh }; }; let p = Pc.clone().addScaledVector(N, 1.2 * SZ(id)); for (let n = 0; n < 4; n++) { p.y = gyF(p.x, p.z); poseFn(p); const { O, Lh } = AS(armK);
      const d = O.clone().sub(Pc).dot(N); p.addScaledVector(N, dp * Lh - d); const lat = O.clone().sub(Pc); lat.addScaledVector(N, -lat.dot(N)); lat.y = 0; p.sub(lat.multiplyScalar(0.9)); } p.y = gyF(p.x, p.z); poseFn(p); return p; };
  // SET.wipe24(id, D, t, o): WIPING THE DOOR in slow circles (6, 29 flash): D = { c (a point ON the steel), n (its outward normal,
  // (fix24) o.twist (torso yaw, rad) / o.headYaw / o.headP: he wipes without looking at the steel, his face turned to a side lens (L6 / L29); the arm + rag are solved after the twist
  // toward him) }. He faces the door; the RAG under his right palm, its wiping face ON the steel (+3 mm) every frame (the hand is
  // solved on the arm's reach sphere x the plane, nearest the circle point: no float, no dig-in); circles o.r (0.25 m) at o.hz (0.8).
  // Left hand loose, keys on the belt, earbuds in, 'bored', a slow sway. o.gy. Returns { ch, rag, X (circle point), err (m) }
  SET.wipe24 = (id, D, t, o = {}) => { const { N, e1, e2 } = planeBasis(D.n), ry = ryFacing(N.clone().negate().setY(0)), face = faceOf(id, o, 'bored');
    const sr = CH[id].sc, rb = K.pools.rag && K.pools.rag[0].userData.box, ragT = rb ? rb.max.y - rb.min.y : 0.13;   // the rag's thickness (its wiping face = local y 0, the bunch up +y)
    const body = p => { const ch = still(id, p, ry, t, face, o); zeroJ(id); const sw = Math.sin(t * 0.9 + hsh(id) * 5);
      rotJ(id, 'Torso', -0.04, 0.03 * sw + (o.twist ?? 0), 0.015 * sw); rotJ(id, 'Head', -0.18 + (o.headP ?? 0), -0.12 + 0.05 * sw + (o.headYaw ?? 0), 0.06); SET.aim(id, 'ArmL', 0.08, 0, -0.06); upd(id); ground(id, o); };
    const hz = o.hz ?? 0.8, r = o.r ?? 0.25, a = t * 2 * PI * hz;
    // the circles are drawn by the ARM (the R6 arm is rigid, the hand end on a sphere round the shoulder): swing a0 + A cos, raise
    // b0 + B sin (b0 a little OUT so the arm block never swings into his narrow suit), and the stance set so the deepest point of the
    // circle has the rag's wiping face ON the steel; elsewhere on the circle the palm backs off the plane by < 1 cm (the rag stays ON)
    faceWall(id, ry, D.c, N, 'ArmR', o.dp ?? 0.9, body, GY(o));
    const off = ragT + 0.003, a0 = o.a0 ?? 1.5, b0 = o.b0 ?? 0.26, A = o.A ?? (r / 0.77) * 0.5, B = o.B ?? (r / 0.77) * 0.4;
    const aimAt = ph => { SET.aim(id, 'ArmR', a0 + A * Math.cos(ph), 0, b0 + B * Math.sin(ph)); upd(id); };
    for (let n = 0; n < 2; n++) { let m = Infinity; for (let k = 0; k < 16; k++) { aimAt(k / 16 * 2 * PI); m = Math.min(m, minAlongParts(id, ['ArmR'], D.c, N)); }
      const Nh = N.clone().setY(0); const L2 = Nh.length(); CH[id].g.position.addScaledVector(Nh.normalize(), (off - m) / Math.max(0.3, L2)); const p2 = CH[id].g.position; p2.y = GY(o)(p2.x, p2.z); body(p2.clone()); }
    aimAt(a); const X = hand0(id, 'ArmR'); const gap = minAlongParts(id, ['ArmR'], D.c, N), err = gap - off;
    const h = hand0(id, 'ArmR'); const rag = take('rag'); if (rag) { const P = h.clone().addScaledVector(N, -(h.clone().sub(D.c).dot(N)) + 0.003); const spin = 0.4 * Math.sin(a), X1 = e1.clone().applyAxisAngle(N, spin);
      rag.quaternion.copy(basisQ(X1, N, v3().crossVectors(X1, N))); rag.position.copy(P); rag.updateMatrixWorld(true); rag.userData.qaProp = true; rag.userData.qaHeldBy = id; }
    K.sw.buds = true;
    return { ch: CH[id], rag, X, err: +err.toFixed(4) }; };
  // SET.rag24(id, arm): the rag simply held (bunched in the fist), e.g. walking past
  SET.rag24 = (id, arm = 'ArmR') => { SET.aim(id, arm, 0.12, 0, arm === 'ArmR' ? 0.32 : -0.32); upd(id); return SET.carry24(id, arm, 'rag'); };   // the arm a little out so the bunched rag clears the hip
  // SET.wheel24(id, W, ang, t, o): TURNING THE BIG WHEEL inside the door (21): W = { c (the wheel centre), n (its axis, toward him),
  // r (the rim radius) }; ang = the wheel's turn (rad, the act's / the door's SET.door24({ wheel })). Both fists ON the rim: each hand
  // rides the rim with the wheel for 80 % of a 0.9 rad stroke, then slides back along the rim (eased, the other hand holding), the
  // stance solved so both grips are in reach (0.92 x arm). 'bored'. Returns { ch, errL, errR, gL, gR }
  SET.wheel24 = (id, W, ang, t, o = {}) => { const { N, e1, e2 } = planeBasis(W.n), ry = ryFacing(N.clone().negate().setY(0)), face = faceOf(id, o, 'bored'), sr = CH[id].sc;
    const stroke = o.stroke ?? 0.45, gripF = (base, f) => { const off = f < 0.8 ? stroke * f : stroke * 0.8 * (1 - sm(0.8, 1, f)); const phi = base - 0.4 * stroke + off;   // rides WITH the rim for 80 % of the stroke, slides back (eased) over the rest
      return W.c.clone().addScaledVector(e1, W.r * Math.cos(phi)).addScaledVector(e2, W.r * Math.sin(phi)).addScaledVector(N, 0.12 * sr); };
    const grip = (base, ph) => { const x = ang / stroke + ph; return gripF(base, x - Math.floor(x)); };
    const spr = o.spread ?? 0.7, gL = grip(-PI / 2 - spr, 0), gR = grip(-PI / 2 + spr, 0.5);   // (QA gate r1) was +-0.95 (with the wheel at the door centre): the grips rode up to 1.23 rad off the bottom, a whole arm from his shoulders in the wheel's plane, so the solve stood him IN that plane (head among the spokes, the hub over his face). Now +-0.7 (stroke 0.7 -> 0.45) with the wheel 0.6 m lower (world24 door24): hands outside his shoulder line, ~0.55 m of reach left, head clear in front of the wheel   // the lower rim either side (R6 arms reach 1.5 studs: the hub at 4.3 m is above his shoulders)
    const Lh0 = () => armL(id, 'ArmR').Lh;
    const body = p => { const ch = still(id, p, ry, t, face, o); zeroJ(id); rotJ(id, 'Torso', -0.06, 0, 0); rotJ(id, 'Head', -0.1, 0, 0); upd(id); ground(id, o); };
    // which grip is on his left: e1 points to his left or right?
    const eR = rightOf(ry).dot(e1) > 0; const A = eR ? gL : gR, Bp = eR ? gR : gL;   // gL lies at -e1: on his LEFT when e1 points to his right
    // (QA gate r1) the STANCE is solved once for the whole stroke (both grips at f 0 / 0.4 / 0.8, the farthest one rules), not from this
    // frame's grips: solved per frame he slid 0.26 m to and from the wheel on every stroke (feet skating on the hall floor)
    const bA = eR ? -PI / 2 - spr : -PI / 2 + spr, bB = eR ? -PI / 2 + spr : -PI / 2 - spr, FS = [0, 0.4, 0.8];
    const mid = gripF(bA, 0.4).add(gripF(bB, 0.4)).multiplyScalar(0.5); let p = mid.clone().addScaledVector(N, 1.0 * SZ(id)); const DBG = [];
    for (let n = 0; n < 8; n++) { p.y = GY(o)(p.x, p.z); body(p); const SL = armL(id, 'ArmL'), SR = armL(id, 'ArmR'), want = 0.995 * SL.Lh;
      const ds = FS.flatMap(f => [[SL.O, gripF(bA, f)], [SR.O, gripF(bB, f)]]).map(([O, P]) => { const d = O.clone().sub(P), along = d.dot(N), rest2 = d.lengthSq() - along * along; return [Math.sqrt(Math.max(0.0001, want * want - rest2)) - along, along, Math.sqrt(rest2), want]; });
      DBG.push(ds.map(q => q.map(x => +x.toFixed(2)))); p.addScaledVector(N, Math.min(...ds.map(q => q[0]))); }
    p.y = GY(o)(p.x, p.z); body(p); reachX(id, 'ArmL', A); reachX(id, 'ArmR', Bp); SET.hands(id, 'fist', 'fist'); upd(id);
    return { ch: CH[id], errL: +hand0(id, 'ArmL').distanceTo(A).toFixed(3), errR: +hand0(id, 'ArmR').distanceTo(Bp).toFixed(3), gL: A, gR: Bp, p: CH[id].g.position.toArray().map(x => +x.toFixed(2)), dbg: DBG }; };
  // SET.paint24(id, D, t, o): PAINTING THE DOOR BROWN with the roller (36): D = { c (the stroke centre ON the door), n }. The roller's
  // nap ON the steel (its axis along the door, r 0.27 stud x size above the plane) going up and down (o.amp 0.7 m, o.hz 0.55), the
  // handle pivoting round the nap so the grip sits exactly in his right fist; the left hand on his hip side; 'hum' (he loves it),
  // a happy bob. Returns { ch, roller, contact (the nap's line on the door, world), err }
  SET.paint24 = (id, D, t, o = {}) => { const { N, e1, e2 } = planeBasis(D.n), ry = ryFacing(N.clone().negate().setY(0)), face = faceOf(id, o, 'hum'), sr = CH[id].sc;
    const amp = o.amp ?? 0.5, hz = o.hz ?? 0.55, contact = D.c.clone().addScaledVector(e2, amp * 0.5 * Math.sin(t * 2 * PI * hz));
    const body = p => { const ch = still(id, p, ry, t, face, o); zeroJ(id); const b = Math.sin(t * 2 * PI * 1.1);
      rotJ(id, 'Torso', -0.03, 0.04 * b, 0); rotJ(id, 'Head', 0.05 + 0.04 * b, 0.1, 0.05 * b); SET.aim(id, 'ArmL', 0.1, 0, -0.12); upd(id); ground(id, o); };
    const rN = 0.27 * sr, axisC = contact.clone().addScaledVector(N, rN);
    // the roller node (three space): grip at the origin, the nap axis along +X centred at Ln, paint face -Y (glTF of Blender +Z up)
    const Ln = v3(0.91, 0, -1.45).multiplyScalar(sr); const right = rightOf(ry);
    const ax = e1.clone().multiplyScalar(right.dot(e1) > 0 ? -1 : 1);   // the nap runs to his LEFT of the grip (x 0.2 .. 1.6)
    const gripAt = (al, C = axisC) => { const Y = N.clone().applyAxisAngle(ax, al), Zz = v3().crossVectors(ax, Y).normalize(); const Q = basisQ(ax, Y, Zz); return { Q, G: C.clone().sub(Ln.clone().applyQuaternion(Q)) }; };
    // the handle tilts OUT toward him and down from the nap: the sign of the tilt that brings the grip off the steel and below the nap
    const sgn = gripAt(1).G.clone().sub(D.c).dot(N) - 0.3 * gripAt(1).G.y > gripAt(-1).G.clone().sub(D.c).dot(N) - 0.3 * gripAt(-1).G.y ? 1 : -1;
    // the stance from the stroke CENTRE (fixed while he paints): the grip there at a 1.0 rad tilt, 0.86 x his reach
    const G0 = gripAt(sgn * (o.al ?? 1.0), D.c.clone().addScaledVector(N, rN)).G;
    stanceTo(id, body, D.c.clone().addScaledVector(N, 1.0 * SZ(id)).setY(D.c.y), N, [['ArmR', G0]], { gy: GY(o), latX: G0.clone().addScaledVector(right, -(0.5 * sr + 0.08)), k: 0.86 });   // the shoulder joint half a stud INSIDE the grip: the arm reaches straight or a little out, never in across the suit
    // each frame the tilt that puts the grip ON his reach (0.985 x), searched from the most tilted down (one continuous root)
    const { O, Lh } = armL(id, 'ArmR'), f = al => gripAt(al).G.distanceTo(O) - 0.985 * Lh;
    let best = null, prev = null, bd = Infinity, bAl = sgn;
    for (let i = 0; i <= 60; i++) { const al = sgn * (1.5 - 1.6 * i / 60), v = f(al); if (Math.abs(v) < bd) { bd = Math.abs(v); bAl = al; }
      if (prev && Math.sign(v) !== Math.sign(prev.v)) { const al2 = prev.al + (al - prev.al) * prev.v / (prev.v - v); best = gripAt(al2); break; } prev = { al, v }; }
    if (!best) best = gripAt(bAl);
    const err = reachX(id, 'ArmR', best.G);
    const roller = take('roller'); if (roller) { roller.quaternion.copy(best.Q); roller.position.copy(hand0(id, 'ArmR')).add(axisC.clone().sub(best.G).sub(axisC.clone().sub(best.G))); roller.position.copy(best.G); roller.updateMatrixWorld(true); roller.userData.qaProp = true; roller.userData.qaHeldBy = id; }
    SET.hands(id, 'open', 'fist'); K.sw.buds = true;
    return { ch: CH[id], roller, contact, err: +err.toFixed(3) }; };

  // ---------------------------------------------------------------------------------------------- DAD + MOM at the door
  // SET.gapArm24(id, G, dirIn, t, o): DAD's ARM JAMMED IN THE GAP (22): G = the point in the gap the arm passes (world: between the
  // door's free edge and the frame), dirIn = into the bank through the gap. His right arm straight out level (R6: rigid) through G,
  // the hand end o.depth (0.3 m) past it, the body turned so the right shoulder leads (o.turn 0.55), braced (feet apart, lean in);
  // the left hand flat on the steel face beside the gap if o.face2 = { c, n } is given; 'shout' (WAIT!). Returns { ch, arm (the arm
  // block's box: clamp the door edge to it), err }
  SET.gapArm24 = (id, G, dirIn, t, o = {}) => { const d = dirIn.clone().setY(0).normalize(), turn = o.turn ?? 0.55, ry = ryFacing(d) + turn, face = faceOf(id, o, 'shout');
    const ch = still(id, v3(0, 0, 0), ry, t, face, o); zeroJ(id); SET.aim(id, 'LegL', 0.22, 0, -0.08); SET.aim(id, 'LegR', -0.18, 0, 0.08); rotJ(id, 'Torso', -0.1, 0, 0);
    // the arm along d: aim it with reach2 at a far point along d from the shoulder
    const depth = (o.depth ?? 0.3), want = G.clone().addScaledVector(d, depth);
    // the arm straight through G with the hand end `depth` past it: aim the arm from the shoulder at `want`, move the body so the
    // hand end lands on it (horizontally), ground, repeat (the shoulder height then set by the ground, the arm tilt absorbs it)
    // (review 2) the body moves HORIZONTALLY only (a 3-D move let the solve hang the arm and lift the body; in the door's frame ring the
    // ground then held him 1.1-1.4 m up). o.wall = { p, n (into the room) }: his body stays behind that plane (the bank's front wall)
    for (let n = 0; n < 8; n++) { upd(id); const { O } = armL(id, 'ArmR'); SET.reach2(id, 'ArmR', O.clone().add(want.clone().sub(O).normalize().multiplyScalar(3)), 3, { free: true }); upd(id);
      const mv = want.clone().sub(hand0(id, 'ArmR')); mv.y = 0; ch.g.position.add(mv); upd(id);
      if (o.wall) { const Wn = o.wall.n.clone().setY(0).normalize(); let m = Infinity; for (const k of ['Torso', 'Head', 'LegL', 'LegR', 'ArmL']) m = Math.min(m, minAlongParts(id, [k], o.wall.p, Wn)); const need = (o.wall.clr ?? 0.04) - m; if (need > 0) { ch.g.position.addScaledVector(Wn, need); upd(id); } }
      ground(id, o); upd(id); }
    { const { O } = armL(id, 'ArmR'); SET.reach2(id, 'ArmR', O.clone().add(want.clone().sub(O).normalize().multiplyScalar(3)), 3, { free: true }); upd(id); }
    if (o.face2) { const { O: OL, Lh } = armL(id, 'ArmL'), N2 = o.face2.n.clone().normalize(); const HP = spherePlane(OL, Lh * 0.995, o.face2.c.clone().addScaledVector(N2, 0.04 * CH[id].sc / 0.407), N2, o.face2.c); if (HP) SET.reach2(id, 'ArmL', HP, 3, { free: true }); SET.hands(id, 'flat', 'open'); }
    else { SET.aim(id, 'ArmL', 0.9, 0, -0.35); SET.hands(id, 'open', 'open'); }
    upd(id); const arm = SET.partBox(id, 'ArmR'); const axisErr = (() => { const L = SET.partBox(id, 'ArmR'); let ia = 0; for (let i = 1; i < 3; i++) if (L.h[i] > L.h[ia]) ia = i; const v = G.clone().sub(L.c); return v.addScaledVector(L.ax[ia], -v.dot(L.ax[ia])).length(); })();
    const OO = armL(id, 'ArmR').O, hh = hand0(id, 'ArmR'); return { ch, arm, err: +axisErr.toFixed(3), dbg: [+hh.clone().sub(OO).normalize().dot(G.clone().sub(OO).normalize()).toFixed(3), +OO.distanceTo(G).toFixed(2)] }; };
  // SET.lookAround24(id, p, ry, t, o): MOM looking round for Mia (2): the body turning left / right (o.amp 0.55 rad, o.hz 0.35), the
  // head leading (within the clamp), hands up at her chest, 'scared'. o.posed: only the upper body on an existing pose
  SET.lookAround24 = (id, p, ry, t, o = {}) => { const a = (o.amp ?? 0.55) * Math.sin(t * 2 * PI * (o.hz ?? 0.35) + hsh(id) * 4), face = faceOf(id, o, 'worried');
    const ch = SET.turn23 ? SET.turn23(id, p, ry + a * 0.6, ry + a * 0.6, t, -10, { face, gy: o.gy }).ch : still(id, p, ry + a * 0.6, t, face, o);
    rotJ(id, 'Head', 0.05, a * 0.75, 0); SET.aim(id, 'ArmL', 1.15, 0, 0.12); SET.aim(id, 'ArmR', 1.15, 0, -0.12); upd(id);
    // (review 2) the hands went to the middle of her chest: the rigid R6 arms swung in through her torso + head (qa22 limb 0.18 m);
    // hands raised in front of the shoulders read as zombie arms. Now the arms hang a little forward + out, swaying with the turn
    // (the worry is in the turning body, the head and the face)
    SET.aim(id, 'ArmL', 0.22 + 0.06 * Math.sin(t * 2 * PI * 0.7), 0, -0.1 + 0.05 * a); SET.aim(id, 'ArmR', 0.22 - 0.06 * Math.sin(t * 2 * PI * 0.7), 0, 0.1 + 0.05 * a); SET.hands(id, 'open', 'open'); upd(id); ground(id, o);
    return { ch }; };
  // SET.haul24(id, A, B, t, o): A TOWNSPERSON HAULING THE DOOR SHUT (0, 21): both fists ON the door's edge / handle points A, B,
  // leaning BACK (o.lean -0.22), the legs braced; 'scared'. (= cast23 liftNet23 with a back lean.) Returns { ch, errL, errR }
  SET.haul24 = (id, A, B, t, o = {}) => { const face = faceOf(id, o, 'scared'), N = (o.dir || v3(0, 0, 1)).clone().setY(0).normalize(), ry = ryFacing(N.clone().negate());
    // facing the door edge (N = from the edge toward him), leaning BACK into the pull, both fists ON the grips A / B (each on his side)
    const lean = o.lean ?? 0.16, body = p => { still(id, p, ry, t, face, o); zeroJ(id); rotJ(id, 'Torso', lean, 0, 0); SET.aim(id, 'LegL', -0.25, 0, -0.05); SET.aim(id, 'LegR', 0.12, 0, 0.05); upd(id); ground(id, o); };
    const Rr = rightOf(ry), L = A.clone().sub(B).dot(Rr) < 0 ? A : B, R = L === A ? B : A, mid = L.clone().add(R).multiplyScalar(0.5); let p = mid.clone().addScaledVector(N, SZ(id));
    for (let n = 0; n < 8; n++) { p.y = GY(o)(p.x, p.z); body(p); const SL = armL(id, 'ArmL'), SR = armL(id, 'ArmR'), want = 0.97 * SL.Lh;
      const ds = [[SL.O, L], [SR.O, R]].map(([O, P]) => { const d = O.clone().sub(P), along = d.dot(N), rest2 = d.lengthSq() - along * along; return Math.sqrt(Math.max(0.0001, want * want - rest2)) - along; });
      const lat = SL.O.clone().add(SR.O).multiplyScalar(0.5).sub(mid); lat.addScaledVector(N, -lat.dot(N)); lat.y = 0; p.sub(lat.multiplyScalar(0.8)); p.addScaledVector(N, Math.min(ds[0], ds[1])); }
    p.y = GY(o)(p.x, p.z); body(p); const eL = reachX(id, 'ArmL', L), eR = reachX(id, 'ArmR', R); SET.hands(id, 'fist', 'fist'); upd(id);
    return { ch: CH[id], errL: +(L === A ? eL : eR).toFixed(3), errR: +(L === A ? eR : eL).toFixed(3) }; };
  // SET.stand24(id, p, ry, t, mood, o): standing with a mood face, breathing; o.fists (clenched at the sides, the decided beat 30),
  // o.headX (+ looks down), o.yaw (head, clamped), o.pant. Returns { ch }
  SET.stand24 = (id, p, ry, t, mood = 'calm', o = {}) => { const face = o.face ?? SET.face24(id, mood); const ch = still(id, p, ry, t, face, o); zeroJ(id);
    const br = Math.sin(t * 2 * PI * (o.pant ? 3.0 : 0.3) + hsh(id) * 6) * (o.pant ? 1 : 0.4);
    rotJ(id, 'Torso', 0.012 * br, 0, 0); rotJ(id, 'Head', -(o.headX ?? 0) + 0.015 * br, cl(o.yaw ?? 0, -0.5, 0.5), 0);
    if (o.fists) { SET.aim(id, 'ArmL', 0.06, 0, -0.1); SET.aim(id, 'ArmR', 0.06, 0, 0.1); SET.hands(id, 'fist', 'fist'); } else { SET.aim(id, 'ArmL', 0.05, 0, -0.07); SET.aim(id, 'ArmR', 0.05, 0, 0.07); }
    upd(id); ground(id, o); return { ch }; };

  // ---------------------------------------------------------------------------------------------- DANIEL + MIA at the library
  // SET.bang24(id, G, t, o): BANGING ON THE WINDOW (14): G = { c (a point ON the glass at head height), n (toward him) }. Both palms
  // FLAT on the glass (+1.5 cm palm) at head height o.dx apart, beating alternately (o.hz 2.6: each hand comes 0.1 m off and slams
  // back, eased), the stance solved on the arm sphere x the glass plane; 'shout'. Returns { ch, gapL, gapR }
  SET.bang24 = (id, G, t, o = {}) => { const { N, e1, e2 } = planeBasis(G.n), ry = ryFacing(N.clone().negate().setY(0)), face = faceOf(id, o, 'shout'), sr = CH[id].sc;
    const body = p => { const ch = still(id, p, ry, t, face, o); zeroJ(id); rotJ(id, 'Torso', -0.06, 0, 0); rotJ(id, 'Head', 0.06, 0, 0); SET.aim(id, 'LegL', 0.12, 0, -0.06); SET.aim(id, 'LegR', -0.08, 0, 0.06); upd(id); ground(id, o); };
    const dx = o.dx ?? 3.8 * CH[id].sc, Rr = rightOf(ry);   // the palms about shoulder width apart (R6 arms cannot swing in)
    let p = faceWall(id, ry, G.c, N, 'both', o.dp ?? 0.5, body, GY(o));
    { const dL = armL(id, 'ArmL'), dR = armL(id, 'ArmR'); const far = Math.max(dL.O.clone().sub(G.c).dot(N) / dL.Lh, dR.O.clone().sub(G.c).dot(N) / dR.Lh);   // BOTH shoulders in reach of the glass
      if (far > (o.dp ?? 0.5)) { p = p.clone().addScaledVector(N, -(far - (o.dp ?? 0.5)) * dL.Lh); p.y = GY(o)(p.x, p.z); body(p); } }
    // (review 2) the library window has a 1.14 m wall base 0.2-0.3 m out from the glass: his toes landed on it and groundFeet lifted
    // him 0.43 m (floating). Step back off it (the palms still reach the glass: palmOn below)
    for (let n = 0; n < 14; n++) { const y0 = GY(o)(p.x, p.z); if (CH[id].g.position.y - y0 < 0.02) break; p = p.clone().addScaledVector(N, 0.05); p.y = GY(o)(p.x, p.z); body(p); }
    const res = {}; for (const [arm, sg, ph] of [['ArmL', -1, 0], ['ArmR', 1, 0.5]]) { const x = t * (o.hz ?? 2.6) + ph, f = x - Math.floor(x), off = 0.1 * sm(0.15, 0.55, f) * (1 - sm(0.6, 0.85, f));
      const X = G.c.clone().addScaledVector(Rr, sg * dx * 0.5).addScaledVector(e2, 0.05);
      res[arm] = +(palmOn(id, arm, G.c, N, X, 0.003 + off) - off).toFixed(4); }
    return { ch: CH[id], gapL: res.ArmL, gapR: res.ArmR }; };
  // SET.nook24(id, seat, ry, t, o): MIA IN THE WINDOW NOOK (13): sitting ON the cushion (seat = the sitting point; seatNow gated), the
  // red book open in both hands (cast21 holdBook21), her legs swinging (alternate, 1.3 Hz), the head bobbing to the music, the PINK
  // HEADPHONES on (o.phones false = not), 'happy' (o.mood). Returns { ch }
  SET.nook24 = (id, seat, ry, t, o = {}) => { const face = faceOf(id, o, 'read'); const ch = SET.sitOn(id, seat, ry, t, { face, seatNow: o.seatNow || seat }); ch.setFace(face);
    const sw = Math.sin(t * 2 * PI * 1.3), bob = Math.sin(t * 2 * PI * 2.0);
    rotJ(id, 'LegL', 0.16 * sw, 0, 0); rotJ(id, 'LegR', -0.16 * sw, 0, 0); rotJ(id, 'Head', -0.12 + 0.05 * bob, 0, 0.04 * bob); upd(id);
    if (o.book !== false && SET.holdBook21) { SET.holdBook21(id, 'red', { tilt: 0.95, s: 1.6, h: 0.8 });
      // (review 2) R6 arms pitched forward and in cut her torso front (0.09 m, qa22 limb): each arm opens outward until clear,
      // in small steps (the same each frame: no pop); the book rides between the hands (holdBook21 carries it on the torso frame)
      for (const [k, sg] of [['ArmL', -1], ['ArmR', 1]]) for (let n = 0; n < 12 && SET.limbClash22(id, { pairs: [[k, 'Torso']], tol: 0.02 }).length; n++) { rotJ(id, k, 0, 0, sg * 0.04); upd(id); }
      for (const [k, kl, sg] of [['ArmL', 'LegL', -1], ['ArmR', 'LegR', 1]]) for (let n = 0; n < 8 && SET.limbClash22(id, { pairs: [[k, kl]], tol: 0.02 }).length; n++) { rotJ(id, k, -0.05, 0, 0); upd(id); } }   // (review 2) the book OPEN wide (the hands near her own shoulder lines) + higher: at h 0.45 / s 1.25 her arms cut her torso + swinging thighs (0.13 m)
    if (o.phones !== false) SET.phones24(true);
    SET.qaState22(id, 'seat', o.surf || null); return { ch }; };
  // SET.phonesOff24(id, t, t0, o): after Mia is posed (any pose): from t0 her right hand goes up to the right cup (0.4 s, eased), takes
  // the headphones OFF (from t0 + 0.4 they are a prop carried with exactly the world transform they had on her head at that moment,
  // then follow her hand) and lowers them to her lap / side over 0.5 s. Before t0 they are worn. Returns { phones (prop or null) }
  SET.phonesOff24 = (id, t, t0, o = {}) => { const ch = CH[id], tg = t0 + 0.4; upd(id);
    const T = SET.torsoFrame22(id), s = SZ(id);
    const up = (() => { const hm = ch.P.HeadMesh; return hm.localToWorld(v3(1.75, 0.3, -0.35)); })();   // (review 2) the cup, reached from OUTSIDE (x 1.35 swept the arm through her head)
    const down = T.c.clone().addScaledVector(T.F, T.hd + 0.9 * s).addScaledVector(T.R, 1.7 * T.hw).addScaledVector(T.U, -0.1 * T.hh);   // (review 2) held out beside her knee (in her lap the phones cut her thighs + torso)
    const armAt = tt => { const w1 = sm(t0, tg, tt), w2 = sm(tg + 0.05, tg + 0.55, tt); const q0 = ch.P.ArmR.quaternion.clone(), p0 = ch.P.ArmR.position.clone();
      // (review 2) one fixed-seed solve per target (reach2's branch flipped between frames: a 1.2 rad one-frame snap at 68.8)
      gnArm(id, 'ArmR', up, 2.7, 0.55, 24); const qU = ch.P.ArmR.quaternion.clone(), pU = ch.P.ArmR.position.clone(); gnArm(id, 'ArmR', down, 0.7, 0.2, 24); const qD = ch.P.ArmR.quaternion.clone(), pD = ch.P.ArmR.position.clone();
      ch.P.ArmR.quaternion.copy(q0).slerp(qU, w1).slerp(qD, w2); ch.P.ArmR.position.copy(p0).lerp(pU, w1).lerp(pD, w2); upd(id); };
    const q0 = ch.P.ArmR.quaternion.clone(), p0 = ch.P.ArmR.position.clone();
    if (t < tg) { armAt(t); SET.phones24(true); SET.hands(id, null, t > t0 + 0.2 ? 'cup' : 'open'); return { phones: null }; }
    armAt(tg); const Hg = ch.P.ArmR.matrixWorld.clone(); const Pw = K.worn.phones ? K.worn.phones.matrixWorld.clone() : new THREE.Matrix4();
    ch.P.ArmR.quaternion.copy(q0); ch.P.ArmR.position.copy(p0); armAt(t); const Ht = ch.P.ArmR.matrixWorld.clone();
    const M = Ht.multiply(Hg.invert()).multiply(Pw); SET.phones24(false);
    const obj = take('phones'); if (obj) { const inner = obj.children[0]; const Mi = new THREE.Matrix4().compose(inner.position, inner.quaternion, inner.scale).invert(); M.multiply(Mi);
      M.decompose(obj.position, obj.quaternion, obj.scale); obj.updateMatrixWorld(true); obj.userData.qaProp = true; obj.userData.qaHeldBy = id; }
    SET.hands(id, null, 'cup'); return { phones: obj }; };
  // SET.book24(id, o): Mia's red library book held at her side in one fist (running 17-20) = carry24(id, o.arm || 'ArmL', 'book')
  SET.book24 = (id, o = {}) => SET.carry24(id, o.arm || 'ArmL', 'book', o);
  // SET.glare24(id, p, ry, t, o): MIA GLARING (11): R6 arms cannot fold (cast22 measured: they always cut each other + the chest), so
  // the huff is the stiff-armed one: both arms straight down + back, fists clenched, the torso leant in at the truck, the chin down,
  // 'glare', a small foot stamp (o.stamp 1). Returns { ch }
  SET.glare24 = (id, p, ry, t, o = {}) => { const face = faceOf(id, o, 'glare'); const ch = still(id, p, ry, t, face, o); zeroJ(id);
    const st = (o.stamp ?? 1) * Math.max(0, Math.sin(t * 2 * PI * 1.4));
    SET.aim(id, 'ArmL', -0.32, 0, -0.16); SET.aim(id, 'ArmR', -0.32, 0, 0.16); SET.hands(id, 'fist', 'fist');
    rotJ(id, 'Torso', -0.12, 0, 0); rotJ(id, 'Head', -0.1, 0, 0); SET.aim(id, 'LegR', 0.12 * st, 0, 0.03); upd(id); ground(id, o); return { ch }; };

  // ---------------------------------------------------------------------------------------------- the trip (20)
  // SET.tripYank24(a, b, p0, ry, t, tTrip, tYank, o): hand in hand downhill; b (Mia) TRIPS at tTrip (falls forward onto her free hand,
  // cast15 trip), a (Daniel) slows, turns half back and YANKS her up by the held hand from tYank (she is back on her feet + running by
  // tYank + 0.6). Before tTrip = runHand24. Returns { gap, k (her fall 0..1) }
  SET.tripYank24 = (a, b, p0, ry, t, tTrip, tYank, o = {}) => { if (t < tTrip) return SET.runHand24(a, b, p0, ry, t, o);
    const side = o.side ?? 1, gap = o.gap ?? (2 * 0.407 * (SZ(a) + SZ(b)) + 0.5), sp = o.speed ?? 3.4, F = fwdOf(ry), Rr = rightOf(ry);
    const dt = t - tTrip, up = tYank - tTrip;
    // the distance run: full speed to tTrip, both slow to a stop by ~0.5 s, accelerate again after the yank
    const slow = d => d < 0 ? d : d < 0.5 ? d - d * d : 0.25 + 0;
    const dRun = sp * (tTrip + slow(Math.min(dt, 0.5)) + Math.max(0, t - tYank - 0.25) * sm(tYank, tYank + 0.6, t));
    const pa = p0.clone().addScaledVector(Rr, -side * gap * 0.5).addScaledVector(F, dRun), pb = p0.clone().addScaledVector(Rr, side * gap * 0.5).addScaledVector(F, dRun - 0.25);
    const k = sm(0, 0.42, dt) * (1 - sm(up, up + 0.6, dt));
    const herTrip = () => SET.mix22(b, sm(up + 0.15, up + 0.6, dt), () => { SET.trip(b, pb.clone().addScaledVector(F, -0.8 * (1 - Math.exp(-dt * 6))), ry, Math.min(dt, up + 0.15), t, { gy: GY(o), up: up, face: o.faceB }); },
      () => { SET.run24(b, pb, ry, t, { dist: 0, dist0: dRun, mood: 'scared', gy: o.gy }); });
    // (review 2) she goes into the trip FROM her hand-in-hand run over 0.25 s (the trip pose replaced it in one frame: her free arm snapped 1.07 rad)
    if (dt < 0.25) SET.mix22(b, sm(0, 0.25, dt), () => { SET.runHand24(a, b, p0, ry, tTrip, o); }, herTrip); else herTrip();
    const yank = sm(up - 0.1, up + 0.2, dt) * (1 - sm(up + 0.6, up + 1.0, dt));
    SET.mix22(a, Math.max(sm(0, 0.3, dt) * (1 - sm(up + 0.4, up + 0.8, dt)), 0), () => { SET.run24(a, pa, ry, t, { dist: 0, dist0: dRun, mood: 'scared', gy: o.gy }); },
      () => { SET.stand24(a, pa, ry + side * 0.5, t, 'shout', { gy: o.gy }); rotJ(a, 'Torso', 0.12 * yank, 0, 0); upd(a); });
    const r = SET.grabHand23(a, side > 0 ? 'ArmR' : 'ArmL', b, side > 0 ? 'ArmL' : 'ArmR'); clasp(a, side > 0 ? 'ArmR' : 'ArmL', b, side > 0 ? 'ArmL' : 'ArmR', t);
    if (k > 0.2) SET.qaState22(b, 'lie'); return { gap: r.gap, k }; };

  // ---------------------------------------------------------------------------------------------- the decisive act (30-33)
  // SET.tumblePath24(P0, Ptop, t, t0, o) -> { C (her torso centre), u }: the arc of the shove (o.dur 0.75 s, o.h 0.7 m)
  const tumbleU = (t, t0, o) => cl((t - t0) / (o.dur ?? 0.75));
  // SET.tumble24(id, P0, ry0, Ptop, t, t0, o): MIA SHOVED INTO THE ALLEY (31): standing at P0 (feet) facing ry0 until t0; then an arc
  // (o.h) sideways onto the flat box pile, rolling onto her back, landing ON the pile top (Ptop = a point on it, o.n its normal, head
  // toward o.head), then sitting up dazed (from t0 + dur + 0.5, 0.8 s, eased) on the pile. qa: 'air' in flight, 'lie' / 'seat' after.
  SET.tumble24 = (id, P0, ry0, Ptop, t, t0, o = {}) => { const u = tumbleU(t, t0, o), N = (o.n || v3(0, 1, 0)).clone().normalize(), hd = (o.head || fwdOf(ry0)).clone(), face = faceOf(id, o, 'scared');
    const dur = o.dur ?? 0.75, tUp = t0 + dur + (o.up ?? 0.5);   // (fix24) o.up: the delay before she sits up (default 0.5 s), o.upDur: the sit-up blend (default 0.8 s)
    const standF = () => { still(id, P0, ry0, t, face, o); zeroJ(id); SET.aim(id, 'ArmL', 0.3, 0, -0.3); SET.aim(id, 'ArmR', 0.3, 0, 0.3); upd(id); ground(id, o); };
    const onTop = () => { upd(id); const m = minAlongParts(id, ['Torso', 'Head', 'LegL', 'LegR'], Ptop, N); CH[id].g.position.addScaledVector(N, 0.004 - m); upd(id);
      // (review 2) the body lies ON the top; an arm that would dip under it is swung up off the surface (resting on the arms held her torso 0.18 m in the air)
      for (const k of ['ArmL', 'ArmR']) for (let n = 0; n < 8 && minAlongParts(id, [k], Ptop, N) < 0.004; n++) { rotJ(id, k, -0.12, 0, 0); upd(id); } };
    const lieF = () => { SET.lieOn22(id, Ptop.clone().addScaledVector(N, 0.25 * SZ(id) * 0.407), N, hd, t, { face, armUp: 0.6, knee: 0.35, surf: o.surf }); onTop(); };
    const sitF = () => { const ry1 = ryFacing(hd.clone().negate().setY(0)); SET.sitOn(id, Ptop, ry1, t, { face: faceOf(id, o, 'wide'), seatNow: Ptop }); rotJ(id, 'Head', 0.05, 0, 0.1); upd(id); { const m = minAlongParts(id, ['Torso', 'LegL', 'LegR'], Ptop, N); CH[id].g.position.addScaledVector(N, 0.004 - m); upd(id); } };
    if (t < t0) { standF(); return { ch: CH[id], u: 0 }; }
    if (u >= 1) { SET.mix22(id, sm(tUp, tUp + (o.upDur ?? 0.8), t), lieF, sitF); { upd(id); const m = minAlongParts(id, ['Torso', 'LegL', 'LegR'], Ptop, N); CH[id].g.position.addScaledVector(N, 0.004 - m); upd(id); }   // (review 2) the blend stays ON the top (mid-mix she rose 0.15 m)
      SET.qaState22(id, t > tUp + 0.4 ? 'seat' : 'lie', o.surf || null); return { ch: CH[id], u: 1 }; }
    standF(); const A = snap(id), Ca = CH[id].P.Torso.getWorldPosition(v3()); lieF(); const Bs = snap(id), Cb = CH[id].P.Torso.getWorldPosition(v3());
    const w = sm(0, 1, u); apply(id, A, Bs, w); const C = Ca.clone().lerp(Cb, w); C.y += (o.h ?? 0.7) * Math.sin(PI * u);
    const now = CH[id].P.Torso.getWorldPosition(v3()); CH[id].g.position.add(C.sub(now)); upd(id);
    // (review 2) the flail eases in and out (a fixed 2.2 rad set snapped the arms 1.5-1.9 rad in one frame at take-off and landing)
    { const P = CH[id].P, q0 = { ArmL: P.ArmL.quaternion.clone(), ArmR: P.ArmR.quaternion.clone() }, fw = sm(0, 0.3, u) * (1 - sm(0.7, 1, u));
      SET.aim(id, 'ArmL', 2.2, 0, -0.5); SET.aim(id, 'ArmR', 2.2, 0, 0.5); for (const k of ['ArmL', 'ArmR']) P[k].quaternion.copy(q0[k].slerp(P[k].quaternion.clone(), fw)); }
    upd(id); SET.qaState22(id, 'air'); return { ch: CH[id], u }; };
  // SET.shove24(a, b, t, t0, o): DANIEL SHOVES MIA sideways (31): before t0 he stands beside her (o.side: -1 = she is on his left);
  // from t0 both his open hands go ON her near shoulder + upper arm (the stance solved, cast23 liftNet23), he lunges (0.25 s) and his
  // arms follow through to full length as she leaves (she must be posed first by SET.tumble24 with the same t0). 'shove'. Returns
  // { ch, errL, errR }
  SET.shove24 = (a, b, t, t0, o = {}) => { const face = faceOf(a, o, 'shove');
    // the contact is solved on HER pose at the moment of the push (o.herAt(time) re-poses her: SET.tumble24 with the same t0), then
    // his stance stays put: his arms follow through toward where she was while she flies (no body chasing her)
    const tc = Math.min(t, t0 + 0.12); if (o.herAt) o.herAt(tc); upd(b);
    const TB = SET.torsoFrame22(b), toB = (o.dir || TB.R).clone().setY(0).normalize(), side = v3(-toB.z, 0, toB.x);
    const mNear = minAlongParts(b, ['Torso', 'ArmL', 'ArmR'], TB.c, toB), near = TB.c.clone().addScaledVector(toB, mNear - 0.012);   // her near side: the outer face of her near arm
    // his hands land shoulder-width apart (R6 arms cannot swing in): on her shoulder blocks / upper arms, high on her torso
    // (review 2: w 0.42 -> 0.55: at 0.42 the follow-through arms angled in and cut his torso, qa22 autofix 0.16)
    const w = 0.55 * SZ(a), A = near.clone().addScaledVector(TB.U, 0.6 * TB.hh).addScaledVector(side, -w), Bp = near.clone().addScaledVector(TB.U, 0.6 * TB.hh).addScaledVector(side, w);
    const fol = sm(t0, t0 + 0.3, t) * 0.18 * SZ(a);
    const r = SET.liftNet23(a, A.addScaledVector(toB, fol), Bp.addScaledVector(toB, fol), tc, { dir: toB, lean: 0.12 + 0.14 * sm(t0 - 0.1, t0 + 0.2, t), face, gy: o.gy });
    // (review 2) settle the soles on the tread under THEM (groundFeet's toe probe met the next riser up: he hovered 0.28 m on the steps)
    { const gyF = GY(o), y0 = gyF(CH[a].g.position.x, CH[a].g.position.z), back = toB.clone().setY(0).normalize().negate();
      const scan = () => { let g = Infinity, hit = false; for (const k of ['LegL', 'LegR']) { const B = SET.partBox(a, k); for (let i = 0; i < 8; i++) { const c = B.c.clone(); B.ax.forEach((x, j) => c.addScaledVector(x, (i >> j & 1 ? 1 : -1) * B.h[j])); const gy = gyF(c.x, c.z); if (gy - y0 > 0.1) hit = true; else g = Math.min(g, c.y - gy); } } return { g, hit }; };
      let S0 = scan(); for (let n = 0; n < 10 && S0.hit; n++) { CH[a].g.position.addScaledVector(back, 0.05); upd(a); S0 = scan(); }   // a toe over her crate stack: step back off it
      if (isFinite(S0.g) && Math.abs(S0.g) > 0.01) { CH[a].g.position.y -= S0.g; upd(a); } }
    if (t <= t0 + 0.12) { const Np = toB.clone().negate(); palmOn(a, 'ArmL', near, Np, A, 0.004); palmOn(a, 'ArmR', near, Np, Bp, 0.004); }   // the arm ends flat ON her (4 mm), never into her
    if (o.herAt) o.herAt(t);
    SET.hands(a, 'open', 'open'); SET.qaAllow22(a, b, { parts: ['ArmL', 'ArmR', 'Torso'], tol: 0.06 }); return r; };
  // SET.jumpYank24(id, p, ry, rope, t, t0, o): DANIEL JUMPS FOR THE ROPE LATCH (31): at p facing ry; from t0 a crouch (0.15 s), a jump
  // just high enough that his raised right fist closes ON `rope` at the top (t0 + 0.15 + 0.22), then he drops back down pulling the
  // rope end with him (returned ropeEnd = the fist from the grab on; before it = rope). 'brave'. 'air' while off the ground.
  SET.jumpYank24 = (id, p, ry, rope, t, t0, oIn = {}) => { const s = SZ(id), face = faceOf(id, oIn, 'brave'), T1 = 0.15;
    // (review 2) the feet never leave their tread: the ground is the one under his stance point for every pose (re-grounding the
    // crouched legs per foot found the column plinth and lifted him 0.78 m in ONE frame at take-off and landing: qa22 snaps)
    const yS = GY(oIn)(p.x, p.z), o = { ...oIn, gy: () => yS };
    // the hand on the rope's side (o.arm overrides): the fist goes up over ITS shoulder, never across the head
    const RA = o.arm || (rope.clone().sub(p).dot(rightOf(ry)) >= 0 ? 'ArmR' : 'ArmL'), LA = RA === 'ArmR' ? 'ArmL' : 'ArmR', sg = RA === 'ArmR' ? 1 : -1;
    const pose = (yAir, armUp) => { const ch = still(id, p, ry, t, face, o); zeroJ(id);
      SET.aim(id, 'LegL', 0.45 * crouch + 0.12 * air, 0, -0.05); SET.aim(id, 'LegR', -0.3 * crouch + 0.08 * air, 0, 0.05); rotJ(id, 'Torso', -0.25 * crouch, 0, 0);
      SET.aim(id, RA, lerp(0.3, PI - 0.05, armUp), 0, sg * 0.22); SET.aim(id, LA, lerp(0.2, 0.9, armUp), 0, -sg * 0.2); upd(id); ground(id, o); if (yAir > 0) { ch.g.position.y += yAir; upd(id); } return ch; };
    // the jump height: the raised fist reaches rope at the apex; the air time is the real one for that height (2 sqrt(2H/g))
    let TA = 0.44, ta = t0 + T1 + TA / 2, crouch = 0, air = 0;
    pose(0, 1); const hUp = hand0(id, RA).y, H = Math.max(0.05, rope.y - hUp + 0.04); TA = Math.max(0.3, 2 * Math.sqrt(2 * H / 9.8)); ta = t0 + T1 + TA / 2;
    { const u = t - t0; crouch = u < 0 ? 0 : u < T1 ? sm(0, T1, u) : u < T1 + TA ? 0 : (1 - sm(T1 + TA, T1 + TA + 0.35, u)) * 0.7; const q = (u - T1) / TA; air = u > T1 && u < T1 + TA ? 4 * q * (1 - q) : 0; }
    const armUp = sm(t0 + 0.05, t0 + T1 + 0.1, t) * (1 - 0.6 * sm(ta + 0.05, ta + 0.6, t));
    const ch = pose(H * air, armUp);
    const g = sm(ta - 0.12, ta, t); if (g > 0 && t < ta + 0.05) { SET.reach2(id, RA, rope.clone().lerp(hand0(id, RA), 1 - g), 3, { free: true }); upd(id); }
    SET.hands(id, RA === 'ArmL' && t > ta - 0.05 ? 'fist' : 'open', RA === 'ArmR' && t > ta - 0.05 ? 'fist' : 'open');
    if (H * air > 0.03) SET.qaState22(id, 'air');
    return { ch, ropeEnd: t >= ta ? hand0(id, RA) : rope.clone(), grab: g, H: +H.toFixed(3) }; };
  // SET.cower24(id, p, ry, t, o): DANIEL DROPPED ON THE STEPS UNDER THE CANVAS (32-33): crouched (kneeling, low), both arms up over his
  // head, 'squeeze'; o.maxY (world): the whole body (head + arms) kept below it (he crouches lower / bends forward until it fits).
  // Returns { ch, top }
  SET.cower24 = (id, p, ry, t, o = {}) => { const face = faceOf(id, o, 'squeeze'); let bend = o.bend ?? 0.05, top = 0;
    const pose = () => { const ch = SET.kneel(id, p, ry, 1, t, { face, arms: 'down', gy: o.gy }); ch.setFace(face); rotJ(id, 'Torso', -bend, 0, 0); rotJ(id, 'Head', -0.3, 0, 0);
      SET.aim(id, 'ArmL', 2.95, 0, 0.1); SET.aim(id, 'ArmR', 2.95, 0, -0.1); upd(id); SET.groundAll(id, GY(o)); /* the arms straight up over the head, not out in front: the pocket under the canvas is ~1.4 m deep */ let m = -Infinity; for (const k of ['Head', 'ArmL', 'ArmR', 'Torso']) m = Math.max(m, SET.partTop(id, k)); top = m; return ch; };
    let ch = pose(); if (o.maxY !== undefined) for (let n = 0; n < 8 && top > o.maxY; n++) { bend = Math.min(0.85, bend + 0.1); ch = pose(); }
    // o.planes [{ p, n, clr }]: keep the whole body on the n side of each plane (the canvas, the door) with clr (default 0.06 m)
    if ((o.planes || []).length === 2) { // two facing planes (the canvas, the door): centre him in the pocket along their horizontal normals
      const [P1, P2] = o.planes, N1 = P1.n.clone().setY(0).normalize(), m1 = SET.minAlong22(id, P1.p, P1.n.clone().normalize()) - (P1.clr ?? 0.06), m2 = SET.minAlong22(id, P2.p, P2.n.clone().normalize()) - (P2.clr ?? 0.06);
      const k1 = P1.n.clone().normalize().dot(N1), k2 = -P2.n.clone().normalize().dot(N1); if (k1 > 0.2 && k2 > 0.2) { ch.g.position.addScaledVector(N1, (m2 / k2 - m1 / k1) * 0.5); upd(id); } }
    const mins = []; for (let pass = 0; pass < 2; pass++) for (const P of o.planes || []) { const N = P.n.clone().normalize(), m = SET.minAlong22(id, P.p, N), c = P.clr ?? 0.06;
      if (pass === 1) mins.push(+m.toFixed(3)); else if (m < c) { ch.g.position.addScaledVector(N.clone().setY(0), (c - m) / Math.max(0.2, N.clone().setY(0).length() ** 2)); upd(id); } }
    SET.groundAll(id, GY(o)); return { ch, top: +top.toFixed(3), mins }; };
  once('poses', ['run24', 'runHand24', 'doveSprint24', 'ride24', 'flip24', 'ledgeSit24', 'wipe24', 'wheel24', 'paint24', 'gapArm24', 'lookAround24', 'haul24', 'stand24', 'bang24', 'nook24', 'phonesOff24', 'book24', 'glare24', 'tripYank24', 'tumble24', 'shove24', 'jumpYank24', 'cower24', 'carry24', 'prop24', 'fly24'].filter(k => typeof SET[k] === 'function').length);
}
