// s11 "Rainy Mia" - ACT 2: engine lines 13-25 (SCRIPT #14-#26): "Not one drop." -> the maze man's "nobody sees a cloud till morning."
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [13, 25], shots: { i: fn }, sub: { i: [sub-shots] }, events(H) })
//
// THE CUT (no #11 shot list existed when this was written: docs/shotlist.md is still s8's; this act follows docs/STAGING.md
// ACT 2 and the r8 style, ../refs/r8/STYLE_REF8.md 2-3, docs/ENGINE_R8.md). 18 sub-shots over 13 lines, cuts on sentence starts:
//   13   TW  high wide crane-up on Mia sitting on the sidewalk, dry under a clear sky ("Not one drop")
//   14   TW  Mia's height, side: she looks up for "good job", Daniel walks past on his phone; orbit after him on "I"
//   15   FAIR establishing crane over the midway; on "giant" the lens tilts up to the corn sea
//   16   FAIR the corn dog stall: hand in hand, "go" lets go, "grab" he steps to the counter, "corn" the vendor hands it over
//   17a  FAIR Daniel at the counter turns round ("turned")          17b @"She" OTS to the empty spot + the swaying gap, CRASH-IN "gone"
//   18   FAIR gold: wide over the corn to the low sun, the stack small at frame right
//   19   FAIR the hay stack from above the corn edge: two people step up, everyone shades their eyes; push on "looking"
//   20a  Daniel on top, sure of himself, pointing out over the field  20b @"She'd" (memory) Mia in a row under a downpour, CRASH-IN "pouring"
//   21   POV from the stack top: slow pan over the corn, no cloud anywhere; pull back on "field" to the searchers lowering their hands
//   22   Dad on tier 3, 3/4 to Daniel, the shrug; orbit on "Maybe"
//   23a  Daniel worried, looking out (orange)                         23b @"alone" (dis) Mia sitting alone in the row, PULL-OUT + crane on "corn"
//   24a  very wide from behind the stack, orange                       24b @"Then" (dis) the pink sky, the ferris lights on
//   25   the maze man at the stack's east end, low angle; CRASH-IN "nobody", snap PULL-OUT "morning"
// Crash-ins: gone, pouring, nobody (+ the snap pull-outs after them). Dissolves: 20b, 23b, 24b (all mid-move). No shake here.
//
// HOW THIS FILE TALKS TO sets.js (built in parallel; docs/ASSETS.md 5.7 is the agreed fair map, fair-local, -Z = north = the corn):
//  * FRAMES.A2F is FRAMES.FAIR when sets.js builds the real fair (FRAMES.FAIR + SET.fair), else this act's own stand-in fair, built
//    here at the same place ((-800, 0, 0): outside the sky sphere is fine, the sky never writes depth) with the ASSETS 5.7 layout:
//    corn x -70..70, z -150..-1.2 (instanced, swaying in the vertex shader), the gate at 0, the hay stack front at (10, 0, 2), the
//    scarecrow pole at (18, 0, 0.8), the corn dog stall at (-12, 0, 11), the ferris wheel at (34, 0, 52), Mia's row at x -34.
//  * Looks: fairDay / fairGold / fairOrange / fairPink / memory by name when sets.js defines them, else this act's a2* looks.
//  * Cry cloud: SET.cloud(owner, size, t0) when sets.js has it (ASSETS 6.1), else a code stand-in (a puff cluster + rain streaks).
//  * Kyle / the maze man / the vendor: CH.kyle / CH.mazeman / CH.vendor when cast() makes them, else made here (av2_friend,
//    av_crowd_15 + a straw hat, av_crowd_06).
//  * Everything this file builds is FRAME-GATED (drawn only in frames where one of this act's shots called show()).
import * as SETS from './sets.js';

const A2_GLB = ['fs_stall', 'fs_lantern_string', 'fs_picnic_table', 'cl_bike_down', 'nt_oak', 'nt_oak2', 'st_picket_fence'];
const A2_RBX = ['av2_friend', 'av_crowd_04', 'av_crowd_15', 'av_crowd_06', 'av_crowd_04', 'av_crowd_22', 'av_crowd_09', 'av_crowd_13', 'av_crowd_19',
  'av_crowd_02', 'av_crowd_11', 'av_crowd_25', 'av_crowd_07', 'av_crowd_28', 'av_crowd_16'];
try { for (const n of A2_GLB) if (!SETS.ASSETS.includes(n)) SETS.ASSETS.push(n);
  for (const n of A2_RBX) if (!SETS.RBX_ASSETS.includes(n)) SETS.RBX_ASSETS.push(n); } catch (e) { console.warn('act2: could not extend the asset lists', e); }

export default function act2(E) {
  const { THREE, v3, PI, S, walk, look, cam: cam0, CH, SET, clamp, lerp, ease, spr, FRAMES, G, RBX, world, canvasTex, std, CUR,
    tagIs, subT, wd, hash, rng, LOOKS, SKIES, paintSky, place, makeChar, face2, aim, FACES, B } = E;
  const A0 = 13, A1 = 25;
  const cam = () => cam0();

  // ================================================================================================ gating
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  const glight = L => { let v = 0, tt = -1; Object.defineProperty(L, 'intensity', { configurable: true, get: () => (tt === E.T ? v : 0), set: x => { v = x; tt = E.T; } }); return L; };

  // ================================================================================================ frames
  const REAL = !!(FRAMES.FAIR && SET.fair);
  FRAMES.A2F = REAL ? FRAMES.FAIR : v3(-800, 0, 0);
  const O = FRAMES.A2F, F = (x, y, z) => v3(O.x + x, O.y + y, O.z + z);
  // town spots (world; ASSETS 5.8: 12-15 on the east sidewalk around z 60-66)
  const MIA_TW = v3(4.3, 0, 63.0), RY_TW = PI / 2;   // sitting on the kerb, facing the street (-X)

  // ================================================================================================ looks
  const SUNNW = (el) => v3(-0.62, el, -0.78);
  const addSky = (n, o) => { if (!SKIES[n]) SKIES[n] = paintSky(o); };
  const warmClouds = (body, rim) => ({ n: 0, shade: 'rgba(214,170,160,0.5)', body, rim, alpha: 0.55 });
  addSky('a2gold', { seed: 61, sunAt: v3(-50, 9, -62), below: '#e8c49a', haze: 'rgba(255,214,160,0.9)',
    grad: [[0, '#6f92c8'], [0.5, '#9fb6d6'], [0.78, '#e0c8b8'], [0.92, '#ffd8a4'], [1, '#ffc98a']],
    glow: [[380, 'rgba(255,200,130,0.4)'], [170, 'rgba(255,226,170,0.75)'], [44, 'rgba(255,248,226,1)']],
    clouds: warmClouds('rgba(255,236,214,0.7)', 'rgba(255,214,150,0.9)'),
    hills: [['rgba(150,140,120,0.55)', 26, 22, 3], ['rgba(110,112,84,0.7)', 15, 12, 7]] });
  addSky('a2orange', { seed: 67, sunAt: v3(-50, 5, -62), below: '#e0a882', haze: 'rgba(255,180,120,0.9)',
    grad: [[0, '#7c88bc'], [0.45, '#b49ab8'], [0.72, '#eaa894'], [0.9, '#ffb070'], [1, '#ffbe7a']],
    glow: [[400, 'rgba(255,160,90,0.4)'], [170, 'rgba(255,196,130,0.75)'], [42, 'rgba(255,240,206,1)']],
    clouds: warmClouds('rgba(255,206,170,0.7)', 'rgba(255,184,120,0.9)'),
    hills: [['rgba(150,112,104,0.55)', 26, 22, 3], ['rgba(110,86,80,0.7)', 15, 12, 7]] });
  addSky('a2pink', { seed: 71, sunAt: v3(-50, 2.5, -62), below: '#d8a09a', haze: 'rgba(255,170,150,0.9)',
    grad: [[0, '#8a80b8'], [0.42, '#b48cb4'], [0.7, '#e69aa6'], [0.9, '#ffa894'], [1, '#ffb898']],
    glow: [[420, 'rgba(255,150,130,0.38)'], [170, 'rgba(255,180,150,0.7)'], [40, 'rgba(255,230,210,1)']],
    clouds: warmClouds('rgba(255,196,196,0.7)', 'rgba(255,170,150,0.9)'),
    hills: [['rgba(140,104,120,0.55)', 26, 22, 3], ['rgba(100,80,96,0.7)', 15, 12, 7]] });
  const BL = [0.52, 4.0, 0.28];
  const mk = (sky, fog, hemi, sun, exp, o = {}) => ({ sky, fog, hemi, sun, exp, night: false, indoor: false, water: 0x9fb0b4, amb: 'day', bloom: BL,
    env: null, sat: 0.9, con: 0.98, bri: 1.03, ...o });
  const addLook = (n, o) => { if (!LOOKS[n]) LOOKS[n] = o; };
  addLook('a2fairDay', mk('day', [0xe8dcc4, 90, 460], [0xe2ecff, 0x9a8a6c, 1.15], [0xfff0d8, 3.0, SUNNW(0.55)], 1.0));
  addLook('a2fairGold', mk('a2gold', [0xf0d2a8, 90, 440], [0xf4e4d0, 0x9a7e5c, 1.25], [0xffd9a0, 2.9, SUNNW(0.26)], 1.12, { amb: 'dusk' }));
  addLook('a2fairOrange', mk('a2orange', [0xf0bc96, 80, 420], [0xf6d8c8, 0x9a7458, 1.32], [0xffbf80, 2.7, SUNNW(0.13)], 1.22, { amb: 'dusk' }));
  addLook('a2fairPink', mk('a2pink', [0xe8b0a6, 80, 400], [0xf6d0d4, 0x9a7064, 1.45], [0xffb090, 2.4, SUNNW(0.06)], 1.32, { amb: 'dusk' }));
  addLook('a2memory', mk('day', [0xeedcbc, 90, 460], [0xfff0e0, 0xa08a68, 1.2], [0xffeccc, 3.0, SUNNW(0.6)], 1.02, { sat: 0.9, bri: 1.05 }));
  addLook('a2town', mk('day', [0xeccaa0, 60, 290], [0xe6eeff, 0x9a8e80, 1.1], [0xfff2e2, 3.0, v3(0.45, 0.75, 0.5)], 0.98));
  const LK = (want, mine) => (LOOKS[want] ? want : mine);
  const LDAY = LK('fairDay', 'a2fairDay'), LGOLD = LK('fairGold', 'a2fairGold'), LORA = LK('fairOrange', 'a2fairOrange'),
    LPINK = LK('fairPink', 'a2fairPink'), LMEM = LK('memory', 'a2memory');
  const LTOWN = LOOKS.day ? 'day' : 'a2town';

  // ================================================================================================ materials, small makers
  const RT = (t, rx, ry) => { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(rx, ry); c.needsUpdate = true; return c; };
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const mesh = (geo, mat, parent, p = [0, 0, 0], r = [0, 0, 0], sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r);
    m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m; };
  const speckle = (base, cols, n, sz, seed, w = 256, h = 256) => canvasTex(w, h, (g) => { g.fillStyle = base; g.fillRect(0, 0, w, h); const r = rng(seed);
    for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.globalAlpha = 0.25 + 0.4 * r(); g.beginPath();
      g.ellipse(r() * w, r() * h, sz * (0.4 + r()), sz * (0.2 + 0.5 * r()), r() * PI, 0, 2 * PI); g.fill(); } g.globalAlpha = 1; });
  const grassT = speckle('#9aa45c', ['#b6b86a', '#7f8c48', '#c8bc78', '#8e9a50'], 1400, 5, 3);
  const dirtT = speckle('#c2a878', ['#d4bc8c', '#a88e62', '#e0cc9c', '#b69a6c'], 1200, 4, 5);
  const soilT = speckle('#7a6444', ['#8a7450', '#665238', '#94805a'], 900, 4, 9);
  const strawT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#d9b860'; g.fillRect(0, 0, w, h); const r = rng(13);
    for (let i = 0; i < 260; i++) { g.strokeStyle = ['#efd488', '#c09a48', '#e4c470', '#b88e40'][i % 4]; g.globalAlpha = 0.5 + 0.4 * r(); g.lineWidth = 1 + r() * 1.5;
      const x = r() * w, y = r() * h, l = 6 + r() * 16, a = (r() - 0.5) * 0.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
    g.globalAlpha = 0.45; g.fillStyle = '#9a7434'; g.fillRect(0, h * 0.3, w, 3); g.fillRect(0, h * 0.7, w, 3); g.globalAlpha = 1; });
  const woodM = M(0x9a7550, { roughness: 0.9 }), darkWoodM = M(0x6e5038, { roughness: 0.9 });

  // ================================================================================================ the stand-in fair
  // The engine's sky sphere (r 500) is centred on the origin; at the fair (x -800) the lens is outside it and the sky drew black.
  // While the lens is in the fair region (x < -500, nothing else of the film is there) the sphere is drawn centred on the lens.
  { const sky = E.stars && E.stars.parent; if (sky && !sky.userData.a2follow) { sky.userData.a2follow = true; sky.frustumCulled = false; const prev = sky.onBeforeRender;
    sky.onBeforeRender = function (r, s, c, ...a) { if (prev) prev.call(this, r, s, c, ...a); if (c.position.x < -500) this.matrixWorld.setPosition(c.position); }; } }
  const FAIRG = gate(new THREE.Group()); FAIRG.name = 'A2_fair'; FAIRG.position.copy(O); world.add(FAIRG);
  const sway = { t: { value: 0 }, gap: { value: new THREE.Vector4(0, 0, 0, 0) } };   // gap: x, z (fair-local), amp, radius
  const swayMat = (o) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide, ...o });
    m.onBeforeCompile = sh => { sh.uniforms.uT = sway.t; sh.uniforms.uGap = sway.gap;
      sh.vertexShader = 'uniform float uT; uniform vec4 uGap;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 ip = vec3(instanceMatrix[3][0], instanceMatrix[3][1], instanceMatrix[3][2]);
        #else
          vec3 ip = vec3(0.0);
        #endif
        float hh = clamp(position.y / 2.6, 0.0, 1.2); hh *= hh;
        float ph = ip.x * 0.37 + ip.z * 0.23;
        float g = 0.035 * sin(uT * 2.5 + ph) + 0.025 * sin(uT * 0.9 + ip.x * 0.05 - ip.z * 0.04);
        float dg = length(ip.xz - uGap.xy); float gk = uGap.z * smoothstep(uGap.w, 0.0, dg);
        transformed.x += (g + gk * sin(uT * 7.0 + ph)) * hh; transformed.z += (0.6 * g + 0.5 * gk * cos(uT * 6.0 + ph)) * hh;`); };
    m.customProgramCacheKey = () => 'a2sway'; return m; };
  if (!REAL) {
    // ground: trampled grass, the straw-and-dirt midway, soil under the corn
    const gnd = mesh(new THREE.PlaneGeometry(700, 700), M(0xffffff, { map: RT(grassT, 120, 120), roughness: 1 }), FAIRG, [0, 0, 0], [-PI / 2, 0, 0], false);
    const off = (m, k) => { m.polygonOffset = true; m.polygonOffsetFactor = -k; m.polygonOffsetUnits = -k; return m; };
    mesh(new THREE.PlaneGeometry(84, 62), off(M(0xffffff, { map: RT(dirtT, 14, 10), roughness: 1 }), 1), FAIRG, [0, 0, 32], [-PI / 2, 0, 0], false);
    mesh(new THREE.PlaneGeometry(150, 156), off(M(0xffffff, { map: RT(soilT, 30, 30), roughness: 1 }), 1), FAIRG, [0, 0, -76], [-PI / 2, 0, 0], false);
    gnd.name = 'A2_ground';

    // ---- the corn. Near detail stalks (stalk + 5 leaves + tassel) along the edge, in Mia's row and around the gap; far blobs.
    const stalkGeo = (() => { const parts = [], col = [];
      const push = (g, c0, c1) => { g = g.toNonIndexed(); const p = g.attributes.position, cc = []; const a = new THREE.Color(c0), b = new THREE.Color(c1), c = new THREE.Color();
        for (let i = 0; i < p.count; i++) { c.copy(a).lerp(b, clamp(p.getY(i) / 2.7)); cc.push(c.r, c.g, c.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.deleteAttribute('uv'); parts.push(g); };
      const st = new THREE.CylinderGeometry(0.025, 0.04, 2.55, 5, 1, true); st.translate(0, 1.275, 0); push(st, '#6f8a3a', '#a8a24c');
      for (let k = 0; k < 6; k++) { const L = 0.75 + 0.15 * (k % 3), lf = new THREE.PlaneGeometry(0.11, L, 1, 3), p = lf.attributes.position;
        for (let i = 0; i < p.count; i++) { const y = p.getY(i) + L / 2; p.setXYZ(i, p.getX(i) * (1 - 0.6 * y / L), 0, y); p.setY(i, -0.35 * (y / L) * (y / L)); }
        lf.rotateY(k * 2.4); lf.translate(0, 0.55 + k * 0.33, 0); push(lf, '#7e9a40', '#c8b45a'); }
      const ts = new THREE.ConeGeometry(0.06, 0.32, 4, 1, true); ts.translate(0, 2.7, 0); push(ts, '#c8a850', '#e8cc78');
      const ear = new THREE.CylinderGeometry(0.035, 0.05, 0.22, 5); ear.rotateZ(0.35); ear.translate(0.05, 1.3, 0); push(ear, '#a4b456', '#c0b860');
      const g = new THREE.BufferGeometry(); const names = ['position', 'normal', 'color'];
      for (const n of names) { const arrs = parts.map(q => q.attributes[n].array); const tot = arrs.reduce((s, a) => s + a.length, 0), out = new Float32Array(tot); let o = 0;
        for (const a of arrs) { out.set(a, o); o += a.length; } g.setAttribute(n, new THREE.BufferAttribute(out, 3)); }
      return g; })();
    const blobGeo = (() => { const g = new THREE.IcosahedronGeometry(1, 1).toNonIndexed(), p = g.attributes.position, cc = [], c = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setXYZ(i, p.getX(i) * 0.95, 1.9 + y * 0.55, p.getZ(i) * 0.95); c.set(y > 0.3 ? '#b8ac58' : y > -0.3 ? '#8ea04a' : '#5e7434'); cc.push(c.r, c.g, c.b); }
      g.setAttribute('color', new THREE.Float32BufferAttribute(cc, 3)); g.computeVertexNormals(); g.deleteAttribute('uv'); return g; })();
    const r = rng(77), mats = [], cols = [];
    const ROW = { x: -34, z0: -54, z1: -26, hw: 1.15 };                       // Mia's row (19-23): along z at x -34
    const inRowBox = (x, z) => x > -44 && x < -24 && z > -56 && z < -24;
    const nearEdge = (x, z) => z > -29 && x > -48 && x < 36;
    const det = [], far = [];
    const jitter = (x, z, s) => [x + (r() - 0.5) * s, z + (r() - 0.5) * s];
    // near band + gap area
    for (let x = -48; x <= 36; x += 0.62) for (let z = -1.4; z >= -30; z -= (z > -11 ? 0.62 : 0.85)) {
      const [jx, jz] = jitter(x, z, 0.3); if (inRowBox(jx, jz)) continue; if (Math.abs(jx) < 1.25 && jz > -9) continue;   // the maze entrance row (gate at x 0)
      det.push([jx, jz]); }
    // Mia's row: two corn walls, the row 2.3 wide
    for (let x = -44; x <= -24; x += 0.6) for (let z = -26; z >= -56; z -= 0.6) { const [jx, jz] = jitter(x, z, 0.25); if (Math.abs(jx - ROW.x) < ROW.hw + 0.2) continue;
      if (Math.abs(jx - ROW.x) < 1.75 && Math.abs(jz + 40) < 1.2) continue;   // verify: no leaf through Mia's head where she sits (MIA_ROW z -40)
      det.push([jx, jz]); }
    // far: blobs everywhere else in the field (spacing 1.35)
    for (let x = -70; x <= 70; x += 1.35) for (let z = -2; z >= -150; z -= 1.35) { const [jx, jz] = jitter(x, z, 0.5);
      if (inRowBox(jx, jz) || nearEdge(jx, jz)) continue; far.push([jx, jz]); }
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = v3(1, 1, 1), cA = new THREE.Color();
    const DET = new THREE.InstancedMesh(stalkGeo, swayMat(), det.length); DET.castShadow = true; DET.receiveShadow = true;
    det.forEach(([x, z], i) => { const h = 0.9 + 0.2 * r(); q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.08, r() * 2 * PI, (r() - 0.5) * 0.08)); sc.set(1, h, 1);
      m4.compose(v3(x, 0, z), q, sc); DET.setMatrixAt(i, m4); cA.setHSL(0.17 + 0.03 * r(), 0.35, 0.85 + 0.25 * r()); DET.setColorAt(i, cA); });
    DET.name = 'corn_detail'; FAIRG.add(DET); DET.frustumCulled = false;
    const FAR = new THREE.InstancedMesh(blobGeo, swayMat({ side: THREE.FrontSide }), far.length); FAR.receiveShadow = true;
    far.forEach(([x, z], i) => { const s = 0.8 + 0.25 * r(); q.setFromEuler(new THREE.Euler(0, r() * 2 * PI, 0)); sc.set(s, 0.9 + 0.25 * r(), s);
      m4.compose(v3(x, 0, z), q, sc); FAR.setMatrixAt(i, m4); cA.setHSL(0.16 + 0.04 * r(), 0.3, 0.82 + 0.3 * r()); FAR.setColorAt(i, cA); });
    FAR.name = 'corn_far'; FAIRG.add(FAR); FAR.frustumCulled = false;
    // the corn body under the far blobs (no ground shows through the gaps); a hole round Mia's row and the near band
    const body = M(0x5f7032, { roughness: 1 });
    const bx = (x0, x1, z0, z1) => mesh(new THREE.BoxGeometry(x1 - x0, 1.8, z1 - z0), body, FAIRG, [(x0 + x1) / 2, 0.9, (z0 + z1) / 2], [0, 0, 0], false);
    bx(-70, 70, -150, -57); bx(-70, -45, -57, -23); bx(-23, 70, -57, -30); bx(-70, -49, -23, -2); bx(37, 70, -30, -2);
    SET.a2corn = { DET, FAR }; if (!SET.corn) SET.corn = DET;

    // ---- the maze gate (0, 0, 0) facing south, the sign
    const signT = canvasTex(512, 128, (g, w, h) => { g.fillStyle = '#f2e6c4'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a3a22'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#b8402a'; g.font = '900 64px Fred, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GIANT CORN MAZE', w / 2, h / 2 + 4); });
    for (const x of [-1.7, 1.7]) mesh(new THREE.CylinderGeometry(0.14, 0.16, 4.4, 8), darkWoodM, FAIRG, [x, 2.2, -0.9]);
    mesh(new THREE.BoxGeometry(4.6, 1.15, 0.14), [darkWoodM, darkWoodM, darkWoodM, darkWoodM, M(0xffffff, { map: signT, roughness: 0.8 }), darkWoodM].map(m => m), FAIRG, [0, 3.85, -0.82]);
    // pumpkins at the gate and the stall
    const pumpM = M(0xe07a2a, { roughness: 0.7 }), stemM = M(0x5a6a2a);
    const pumpkin = (x, z, s) => { const p = mesh(new THREE.SphereGeometry(0.32 * s, 12, 8), pumpM, FAIRG, [x, 0.26 * s, z]); p.scale.y = 0.78; mesh(new THREE.CylinderGeometry(0.03 * s, 0.04 * s, 0.14 * s, 5), stemM, FAIRG, [x, 0.5 * s, z]); };
    [[-2.6, 0.4, 1.2], [-3.2, 0.9, 0.9], [-2.4, 1.3, 0.8], [2.6, 0.5, 1.1], [3.1, 1.1, 0.8], [-14.4, 9.6, 0.9], [-14.9, 10.3, 0.8]].forEach(a => pumpkin(...a));

    // ---- the hay stack: front at (10, 0, 2), tiers step up toward the corn (tier 1 south, top 0.8; tier 2, 1.6; tier 3, 2.4)
    const bale = M(0xffffff, { map: RT(strawT, 1, 1), roughness: 1 });
    const baleGeo = new THREE.BoxGeometry(1.38, 0.78, 0.98);
    let bi = 0; const addBale = (x, y, z) => { const b = mesh(baleGeo, bale, FAIRG, [x, y + 0.39, z], [0, (hash(bi, 3) - 0.5) * 0.06, 0]); bi++; return b; };
    for (let k = 0; k < 8; k++) { const x = 5.1 + k * 1.4;
      for (let l = 0; l < 3; l++) addBale(x, l * 0.8, 0); for (let l = 0; l < 2; l++) addBale(x, l * 0.8, 1.0); addBale(x, 0, 2.0); }

    // ---- the scarecrow pole (18, 0, 0.8): post, rungs, step board, a crossbar and the scarecrow (act 3 climbs it)
    const P0 = [18, 0, 0.8];
    mesh(new THREE.CylinderGeometry(0.16, 0.2, 9.6, 10), darkWoodM, FAIRG, [P0[0], 4.8, P0[2]]);
    for (let y = 0.9; y < 7; y += 0.55) mesh(new THREE.BoxGeometry(0.6, 0.07, 0.09), woodM, FAIRG, [P0[0], y, P0[2] - 0.22]);
    mesh(new THREE.BoxGeometry(1.0, 0.08, 0.6), woodM, FAIRG, [P0[0], 7.0, P0[2] - 0.38]);
    mesh(new THREE.BoxGeometry(2.6, 0.14, 0.14), darkWoodM, FAIRG, [P0[0], 8.6, P0[2]]);
    { const shirt = M(0x7a4a8a), jeans = M(0x4a6488), sack = M(0xe0c890), hat = M(0xc8a050);
      mesh(new THREE.BoxGeometry(0.8, 1.0, 0.36), shirt, FAIRG, [P0[0], 8.45, P0[2] + 0.12]);
      mesh(new THREE.BoxGeometry(2.2, 0.26, 0.26), shirt, FAIRG, [P0[0], 8.62, P0[2] + 0.12]);
      mesh(new THREE.BoxGeometry(0.7, 0.9, 0.3), jeans, FAIRG, [P0[0], 7.55, P0[2] + 0.14]);
      mesh(new THREE.SphereGeometry(0.33, 12, 10), sack, FAIRG, [P0[0], 9.25, P0[2] + 0.12]);
      mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.04, 16), hat, FAIRG, [P0[0], 9.5, P0[2] + 0.12]);
      mesh(new THREE.CylinderGeometry(0.26, 0.3, 0.3, 12), hat, FAIRG, [P0[0], 9.66, P0[2] + 0.12]); }

    // ---- the corn dog stall (-12, 0, 11) facing south-east (fs_stall's counter faces +Z at ry 0) + its sign
    if (G.fs_stall) { const s = place('fs_stall', v3(-12, 0, 11), PI, 1, null, { parent: FAIRG });
      const cdT = canvasTex(256, 64, (g, w, h) => { g.fillStyle = '#c8322a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff4d0'; g.font = '900 40px Fred, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('CORN DOGS', w / 2, h / 2 + 2); });
      const sg = mesh(new THREE.PlaneGeometry(2.4, 0.6), M(0xffffff, { map: cdT, roughness: 0.8 }), s, [0, 3.0, 1.22], [0, 0, 0], false); sg.name = 'A2_cdSign';
      for (const [x, z, ry] of [[-22, 15, 0.35], [22, 16, -0.35]]) place('fs_stall', v3(x, 0, z), ry, 1, null, { parent: FAIRG }); }
    if (G.fs_picnic_table) for (const [x, z, ry] of [[-6, 24, 0.2], [5, 27, -0.3], [-15, 30, 0.6], [14, 23, 0.1]]) place('fs_picnic_table', v3(x, 0, z), ry, 1, null, { parent: FAIRG });
    const poleM = M(0x4a6a3a);
    if (G.fs_lantern_string) for (const z of [18, 26, 34]) { for (const x of [-10, 10]) mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), poleM, FAIRG, [x, 2.3, z]);
      const s = place('fs_lantern_string', v3(0, 0.5, z), 0, 1, null, { parent: FAIRG }); s.scale.x = 2.0; }
    if (G.nt_oak) for (const [x, z, s, n] of [[-60, 30, 1.2, 'nt_oak'], [62, 36, 1.1, 'nt_oak2'], [-44, 58, 1.0, 'nt_oak'], [48, 70, 1.3, 'nt_oak2'], [-75, 8, 1.2, 'nt_oak2'], [76, 6, 1.1, 'nt_oak']])
      if (G[n]) place(n, v3(x, 0, z), x * 0.1, s, null, { parent: FAIRG });
    if (G.st_picket_fence) for (let x = 22; x < 64; x += 2.4) place('st_picket_fence', v3(x, 0, 0.6), 0, 1, null, { parent: FAIRG });

    // ---- the ferris wheel (34, 0, 52): two rims, spokes, 12 gondolas that hang level, A-frame legs, rim bulbs (lit at pink)
    const FW = new THREE.Group(); FW.position.set(34, 11, 52); FAIRG.add(FW);
    const steel = M(0xf0f0ea, { roughness: 0.5, metalness: 0.2 }), red = M(0xd04a3a, { roughness: 0.6 });
    for (const sx of [-1, 1]) { for (const sz of [-1, 1]) { const leg = mesh(new THREE.CylinderGeometry(0.16, 0.2, 12.4, 8), steel, FW, [sx * 3.0, -5.6, sz * 1.1], [sz * 0.08, 0, sx * -0.25]); leg.name = 'leg'; } }
    const ROT = new THREE.Group(); FW.add(ROT); SET.a2wheel = ROT;
    for (const z of [-0.9, 0.9]) mesh(new THREE.TorusGeometry(9, 0.12, 6, 48), steel, ROT, [0, 0, z]);
    for (let k = 0; k < 12; k++) { const a = k / 12 * 2 * PI; const sp = mesh(new THREE.BoxGeometry(0.1, 9, 0.1), steel, ROT, [Math.cos(a) * 4.5, Math.sin(a) * 4.5, 0], [0, 0, a + PI / 2]); sp.castShadow = false; }
    mesh(new THREE.CylinderGeometry(0.5, 0.5, 2.4, 12), steel, ROT, [0, 0, 0], [PI / 2, 0, 0]);
    const GOND = [];
    for (let k = 0; k < 12; k++) { const gd = new THREE.Group(); ROT.add(gd); const a = k / 12 * 2 * PI; gd.position.set(Math.cos(a) * 9, Math.sin(a) * 9, 0);
      mesh(new THREE.BoxGeometry(1.3, 0.9, 1.3), k % 2 ? red : M(0x3a7ac8), gd, [0, -1.0, 0]); mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 4), steel, gd, [0, -0.3, 0]); GOND.push(gd); }
    const bulbM = new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffc870, emissiveIntensity: 0 }); SET.a2bulbs = bulbM;
    for (let k = 0; k < 36; k++) { const a = k / 36 * 2 * PI; const b = mesh(new THREE.SphereGeometry(0.13, 6, 4), bulbM, ROT, [Math.cos(a) * 9.1, Math.sin(a) * 9.1, 1.0], [0, 0, 0], false); b.castShadow = false; }
    SET.a2wheelTurn = T => { ROT.rotation.z = T * 0.06; for (const g of GOND) g.rotation.z = -ROT.rotation.z; };
    // far hills (a low ring of soft green mounds past the field, so no set edge shows at the wide lens)
    const hillM = M(0x7c8a58, { roughness: 1 });
    for (let k = 0; k < 26; k++) { const a = k / 26 * 2 * PI, rr = 230 + 30 * hash(k, 4); const h = mesh(new THREE.SphereGeometry(1, 16, 8), hillM, FAIRG, [Math.cos(a) * rr, -8, Math.sin(a) * rr - 40], [0, 0, 0], false);
      h.scale.set(60 + 30 * hash(k, 2), 26 + 16 * hash(k, 5), 40); }
  }

  // ================================================================================================ props (gated)
  const PROPS = gate(new THREE.Group()); PROPS.name = 'A2_props'; world.add(PROPS);
  const cornDog = (() => { const g = new THREE.Group(); mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.34, 5), M(0xe8d8b0), g, [0, 0.17, 0]);
    const d = mesh(new THREE.CapsuleGeometry(0.055, 0.2, 4, 8), M(0xc8863a, { roughness: 0.7 }), g, [0, 0.42, 0]); d.castShadow = true; PROPS.add(g); return g; })();
  const phone = (() => { const g = new THREE.Group(); mesh(new THREE.BoxGeometry(0.11, 0.2, 0.02), M(0x22262e, { roughness: 0.4 }), g, [0, 0, 0]);
    mesh(new THREE.PlaneGeometry(0.095, 0.17), new THREE.MeshBasicMaterial({ color: 0x9cc8f0 }), g, [0, 0, 0.011], [0, 0, 0], false); PROPS.add(g); return g; })();
  // Mia's closed duck umbrella: rigid, furled yellow canopy, a duck head on the handle
  const umbrella = (() => { if (SET.duckUmbrellaClosed) return SET.duckUmbrellaClosed; const g = new THREE.Group(), yel = M(0xffd23a, { roughness: 0.6 });
    mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.95, 6), M(0xe8e0d0), g, [0, 0.0, 0]);
    mesh(new THREE.ConeGeometry(0.085, 0.62, 8), yel, g, [0, 0.12, 0]);
    mesh(new THREE.SphereGeometry(0.075, 10, 8), yel, g, [0, -0.5, 0]); mesh(new THREE.ConeGeometry(0.03, 0.07, 6), M(0xff8a20), g, [0, -0.5, 0.08], [PI / 2, 0, 0]);
    PROPS.add(g); return g; })();
  const bikeDown = G.cl_bike_down ? place('cl_bike_down', v3(0, 0, 0), 0, 0.9, null, { parent: PROPS }) : null;
  // the straw hat for the maze man (an av_crowd body); his hair is hidden under it
  const strawHat = (() => { const g = new THREE.Group(), hm = M(0xd8b868, { roughness: 0.95 }), band = M(0x8a3a2a);
    mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.035, 20), hm, g, [0, 0, 0]); mesh(new THREE.CylinderGeometry(0.3, 0.33, 0.3, 16), hm, g, [0, 0.16, 0]);
    mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.07, 16), band, g, [0, 0.05, 0]); PROPS.add(g); return g; })();

  // ---- the cry cloud stand-in (ASSETS 6.1): puffs + rain streaks inside its column (a pure function of story time)
  const cloudSI = (() => { const g = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: 0x8e96a4, roughness: 1, transparent: true, opacity: 1 });
    const R = rng(91); const puffs = [];
    for (let k = 0; k < 11; k++) { const s = 0.45 + 0.35 * R(); const m = mesh(new THREE.SphereGeometry(1, 14, 10), cm, g, [(R() - 0.5) * 1.6, 0.25 + R() * 0.45, (R() - 0.5) * 1.0]); m.scale.set(s, s * 0.8, s); m.castShadow = false; puffs.push(m); }
    const N = 320, pos = new Float32Array(N * 6), lg = new THREE.BufferGeometry(); lg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const rain = new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: 0xdfe9f5, transparent: true, opacity: 0.6 })); rain.frustumCulled = false; g.add(rain);
    PROPS.add(g);
    // place(base world pos, floor y, scale, k (0..1 formed), rainK)
    const set = (p, floorY, s, k, rk = 1) => { g.position.copy(p); g.scale.setScalar(Math.max(0.001, s * (k < 1 ? ease(k) * (1 + 0.12 * Math.sin(PI * k)) : 1)));
      cm.opacity = clamp(k * 1.5); const T = E.T, top = 0, h = (p.y - floorY) / g.scale.x;
      for (let i = 0; i < N; i++) { const a = hash(i, 1) * 2 * PI, rr = Math.sqrt(hash(i, 2)) * 0.95, x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        const y = top - (((T * 9 / g.scale.x) + hash(i, 3) * h) % h), on = i < N * rk && k > 0.6;
        pos.set(on ? [x, y, z, x, Math.max(-h, y - 0.3 / g.scale.x), z] : [0, -1e4, 0, 0, -1e4, 0], i * 6); }
      lg.attributes.position.needsUpdate = true; };
    return { g, set }; })();

  // ================================================================================================ the cast
  const has = id => !!CH[id];
  const mk2 = (id, av, o = {}) => (CH[id] ? id : (RBX[av] ? (makeChar(id, { av, ...o }), id) : null));
  const KY = has('kyle') ? 'kyle' : mk2('a2kyle', 'av2_friend');
  const MZ = has('mazeman') ? 'mazeman' : mk2('a2maze', 'av_crowd_04');
  const VD = has('vendor') ? 'vendor' : mk2('a2vend', 'av_crowd_06');
  const CROWD = ['av_crowd_15', 'av_crowd_22', 'av_crowd_09', 'av_crowd_13', 'av_crowd_19', 'av_crowd_02', 'av_crowd_11', 'av_crowd_25', 'av_crowd_07', 'av_crowd_28', 'av_crowd_16']
    .map((av, k) => mk2('r2' + k, av)).filter(Boolean);
  // maze man: hair hidden under the hat (accessory meshes on the head)
  if (MZ && MZ === 'a2maze') CH[MZ].g.traverse(n => { if (n.isMesh && n !== CH[MZ].P.HeadMesh && /Hair|Accessory_?\s?\(a\)/i.test(n.name + ' ' + (n.parent ? n.parent.name : ''))) n.visible = false; });
  const HYc = {}, LEG = {};
  { const b = new THREE.Box3();
    for (const id of ['dan', 'mia', 'mom', 'dad', KY, MZ, VD, ...CROWD]) { const ch = CH[id]; if (!ch) continue; E.resetChar(ch); ch.g.position.set(0, 0, 0); ch.g.updateMatrixWorld(true);
      b.setFromObject(ch.P.HeadMesh); HYc[id] = b.max.y; LEG[id] = 2 * ch.sc; E.resetChar(ch); } }
  const seatY = (id, h) => h + 0.19 * (CH[id].sc / CH.dan.sc) - LEG[id];
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m4 = new THREE.Matrix4(), _dl = v3(0, 0, 0), _NY = v3(0, -1, 0);
  const addRot = (id, k, x, y = 0, z = 0) => CH[id].P[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
  const setRot = (id, k, x, y = 0, z = 0, w = 1) => CH[id].P[k].quaternion.slerp(_q.setFromEuler(_e.set(x, y, z)), w);
  function reachTo(id, k, p, w = 1) { const ch = CH[id], j = ch.P[k]; ch.g.updateMatrixWorld(true);
    const pw = j.getWorldPosition(v3(0, 0, 0)); _dl.copy(p).sub(pw); _m4.copy(j.parent.matrixWorld).invert(); _dl.transformDirection(_m4);
    _q.setFromUnitVectors(_NY, _dl); j.quaternion.slerp(_q, w); j.updateMatrixWorld(true); }
  // the end of an arm (world), along the arm (local -Y) at `along` studs (1.9 = the palm)
  const armEnd = (id, k, along = 1.9) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); return j.localToWorld(v3(0, -along, 0)); };
  const inHand = (obj, id, k, along, tilt = 0) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); obj.position.copy(j.localToWorld(v3(0, -along, 0)));
    j.getWorldQuaternion(obj.quaternion); obj.quaternion.multiply(_q.setFromEuler(_e.set(tilt, 0, 0))); obj.updateMatrixWorld(true); };
  const headTop = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ch.P.HeadMesh).max.y; };
  const headC = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ch.P.HeadMesh).getCenter(v3(0, 0, 0)); };
  // poses
  const shade = (id, w = 1) => { setRot(id, 'ArmR', 2.55, 0, -0.5, w); };                       // shading the eyes (right arm)
  const shrug = (id, w = 1) => { setRot(id, 'ArmL', 0.35, 0, -0.45, w); setRot(id, 'ArmR', 0.35, 0, 0.45, w); addRot(id, 'Head', 0, 0, 0.12 * w); };
  // sitting on the ground: hips on the ground, legs forward on it, hands resting on the knees (ry facing, p feet-centre on the ground)
  function sitGround(id, p, ry, o = {}) {
    S(id, v3(p.x, p.y + seatY(id, 0.02), p.z), ry, { t: o.t || 0, sit: true, calm: true, face: o.face, headX: o.headX || 0, headY: o.headY || 0, lookAt: o.lookAt, lookW: o.lookW });
    setRot(id, 'LegL', PI / 2, 0, -0.04); setRot(id, 'LegR', PI / 2, 0, 0.04);
    if (o.hug) { setRot(id, 'ArmL', 1.0, 0, 0.28); setRot(id, 'ArmR', 1.0, 0, -0.28); }
    else { setRot(id, 'ArmL', 0.95, 0, -0.06); setRot(id, 'ArmR', 0.95, 0, 0.06); }
    if (o.shoulders) addRot(id, 'Torso', -o.shoulders);
    return CH[id];
  }

  // ================================================================================================ fair staging helpers
  const RYN = 0;                                                    // facing north (-Z): the corn
  const STACK = { T3: [[8.0, 2.4, 0], [10.0, 2.4, 0], [12.2, 2.4, 0]], T2: [[6.0, 1.6, 1.0], [8.4, 1.6, 1.0], [13.8, 1.6, 1.0]], T1: [[7.2, 0.8, 2.0], [12.6, 0.8, 2.0]] };
  const Fp = a => F(a[0], a[1], a[2]);
  const STALL = v3(-12, 0, 11), SD = v3(0, 0, -1), SP = v3(1, 0, 0);      // counter direction, its right
  const COUNTER = STALL.clone().addScaledVector(SD, 1.0);                                                        // (+ SD 0.75: Daniel at the counter, 0.5 from it)
  const HANDS = STALL.clone().addScaledVector(SD, 3.1).addScaledVector(SP, 0.3);                               // where they stood hand in hand
  const MIA_F = HANDS.clone().addScaledVector(SP, 1.12);                                                         // Mia, on his left (verify: 0.95 -> 1.12, her shoulder was in his arm)
  const RY_STALL = face2(HANDS, STALL) + PI;                                                                     // facing the stall
  const GAP = v3(-8, 0, -1.6);                                                                                  // where she slipped in
  const MIA_ROW = v3(-34, 0, -40);                                                                              // Mia's spot in the row
  const fairBase = (lk, focus) => { look(lk, focus); if (!REAL) show(FAIRG); show(PROPS); sway.t.value = E.T; sway.gap.value.set(0, 0, 0, 0);
    if (SET.a2wheelTurn) SET.a2wheelTurn(E.T); if (SET.a2bulbs) SET.a2bulbs.emissiveIntensity = lk === LPINK ? 1.6 : lk === LORA ? 0.5 : 0; };
  const hideProps = () => { cornDog.visible = phone.visible = umbrella.visible = strawHat.visible = cloudSI.g.visible = false; if (bikeDown) bikeDown.visible = false; };
  // corn dog in Daniel's right hand (held up-forward), or lying on tier 2 by his feet
  const danCornDog = (w = 1) => { setRot('dan', 'ArmR', 0.95, 0, 0.05, w); cornDog.visible = true; inHand(cornDog, 'dan', 'ArmR', 1.85, -PI / 2 + 0.35); };
  const cornDogOnBale = () => { cornDog.visible = true; cornDog.position.copy(F(10.6, 1.62, 1.15)); cornDog.quaternion.setFromEuler(_e.set(0, 0.6, PI / 2)); };
  // Mia's closed umbrella hanging from her left hand
  const miaUmbrellaSide = id => { setRot(id, 'ArmL', 0.12, 0, -0.06); umbrella.visible = true; inHand(umbrella, id, 'ArmL', 1.75, 0.0);
    umbrella.position.y -= 0.02; umbrella.rotateX(0.25); };
  // the crowd in the midway: idle / slow walks on loops (fair-local spots)
  const CROWD_SPOTS = [[-6, 20, 0.4], [-3.5, 21, -2.6], [6, 19.5, 2.8], [8, 22, -0.3], [-14, 27, 1.2], [15, 28, -2.2], [2, 31, 3.1], [-9, 33, 0.8], [11, 34, -1.0], [-18, 19, 2.0], [19, 21, -2.7]];
  function crowd(t, o = {}) { CROWD.forEach((id, k) => { const [x, z, ry] = CROWD_SPOTS[k]; const ph = hash(k, 7);
    if (o.walkers && k % 3 === 0) { const a = F(x - 3, 0, z), b = F(x + 3, 0, z + 1.5), per = 9 + 3 * ph, u = ((t + ph * per) % per) / per, uu = u < 0.5 ? u * 2 : 2 - u * 2;
      walk(id, u < 0.5 ? a : b, u < 0.5 ? b : a, u < 0.5 ? uu : 1 - uu, t + ph * 5, { speed: 4.5 }); }
    else S(id, F(x, 0, z), ry, { t: t + ph * 7, face: 'normal' }); }); }
  // the searchers on the stack (19-25): the family on top, Kyle and two fair people on tier 2, two on tier 1
  function stack(t, o = {}) {
    const sh = o.shade ?? 1, look0 = o.lookPh || 0;
    const put = (id, a, ry, p = {}) => { if (!id || !CH[id]) return null; const ch = S(id, Fp(a), ry, { t, calm: true, ...p }); return ch; };
    if (!o.noDan) { put('dan', STACK.T3[1], o.danRy ?? RYN, { face: o.danFace || 'worried', look: o.danLook ?? 0.25, lookPh: look0 }); if (o.danPose) o.danPose(); else if (sh) shade('dan', sh); }
    put('dad', STACK.T3[0], o.dadRy ?? RYN + 0.15, { face: o.dadFace || 'worried', look: o.dadLook ?? 0.35, lookPh: 1.3 }); if (o.dadPose) o.dadPose(); else if (sh) shade('dad', sh);
    put('mom', STACK.T3[2], RYN - 0.2, { face: 'worried', look: 0.4, lookPh: 2.1 }); if (sh) shade('mom', sh);
    const upK = o.stepUp === undefined ? 1 : o.stepUp;   // 0 still on tier 1 .. 1 on tier 2 (the step at 19)
    const stepPos = (a, b, k) => { const kk = ease(clamp(k)), p = a.map((v, i) => lerp(v, b[i], kk)); p[1] = lerp(a[1], b[1], clamp(k * 1.6)) + Math.sin(PI * clamp(k)) * 0.12; return p; };
    if (KY) { const p = stepPos([8.4, 0.8, 2.0], STACK.T2[1], upK); const ch = put(KY, p, RYN - 0.1, upK < 1 ? { walk: upK * 8, dist: upK * 1.0, face: 'worried' } : { face: 'worried', look: 0.4, lookPh: 0.7 });
      if (upK >= 1 && sh) shade(KY, sh); }
    if (CROWD[0]) { const p = stepPos([5.8, 0.8, 2.0], STACK.T2[0], clamp(upK * 1.2 - 0.15)); put(CROWD[0], p, RYN + 0.2, upK < 1 ? { walk: upK * 8, dist: upK, face: 'worried' } : { face: 'worried', look: 0.3 }); if (upK >= 1 && sh) shade(CROWD[0], sh); }
    if (CROWD[1]) { put(CROWD[1], STACK.T2[2], RYN - 0.3, { face: 'worried', look: 0.3, lookPh: 3 }); if (sh) shade(CROWD[1], sh * 0.95); }
    if (CROWD[2]) { put(CROWD[2], STACK.T1[0], RYN + 0.1, { face: 'worried', look: 0.5 }); }
    if (CROWD[3]) { put(CROWD[3], STACK.T1[1], RYN - 0.25, { face: 'worried', look: 0.4, lookPh: 4 }); if (sh) shade(CROWD[3], sh); }
    if (o.cornDog !== false) cornDogOnBale();
  }

  // ================================================================================================ shots
  const shots = {}, W = (w, n = 0, fb = 0.5) => wd(w, n, fb);
  const SB = (t, ...ws) => ws.map(w => W(w));

  // 13 "Not one drop." Mia on the kerb, the bike down behind her, dry ground, clear sky; crane up
  shots[13] = (u, t) => {
    look(LTOWN, MIA_TW); hideProps(); show(PROPS);
    sitGround('mia', MIA_TW, RY_TW, { t, face: 'f_c_sad', hug: true, shoulders: 0.1, headX: 0.12 });
    if (bikeDown) { bikeDown.visible = true; bikeDown.position.set(MIA_TW.x + 1.4, 0, MIA_TW.z + 1.3); bikeDown.rotation.set(0, 0.5, 0); }
    cam();
  };
  // 14 "She looked up for a 'good job.' I didn't notice." She looks up at him, he walks past on his phone; her face drops
  // QA_STORY: Mia's faces on 13-14 are f_c_sad (a frown, NO tears): her plan's 'sad' is a tear-streaked cry, and tears with no cloud
  // broke the rule on "Not one drop" / "I didn't notice" (she is holding it in: the plant for the twist)
  shots[14] = (u, t, d) => {
    look(LTOWN, MIA_TW); hideProps(); show(PROPS);
    const tUp = W('looked'), tI = W('i'), a = v3(MIA_TW.x - 1.35, 0, MIA_TW.z + 6.5), b = v3(MIA_TW.x - 1.35, 0, MIA_TW.z - 6.5);
    const dan = walk('dan', a, b, clamp(t / (d + 0.4)), t, { speed: 6, face: 'normal', headX: 0.3 });
    setRot('dan', 'ArmR', 1.2, 0, -0.1); phone.visible = true; inHand(phone, 'dan', 'ArmR', 1.9, -PI / 2 + 0.5);
    const passed = t > tI + 0.25, up = clamp((t - tUp) / 0.25);
    sitGround('mia', MIA_TW, RY_TW, { t, face: passed ? 'f_c_sad' : (t > tUp ? 'happy' : 'f_c_sad'), headX: passed ? 0.18 : -0.3 * up, lookAt: passed ? null : headC('dan'), lookW: passed ? 0 : 0.8 * up });
    if (bikeDown) { bikeDown.visible = true; bikeDown.position.set(MIA_TW.x + 1.4, 0, MIA_TW.z + 1.3); bikeDown.rotation.set(0, 0.5, 0); }
    cam();
  };
  // 15 "Then came the fall fair, and the giant corn maze." the establishing crane; the family walks to the gate
  shots[15] = (u, t, d) => {
    fairBase(LDAY, F(0, 0, 14)); hideProps(); crowd(t, { walkers: true });
    const k = clamp(t / (d + 0.2)), wk = (id, x0, z0, x1, z1, sp = 4.5) => walk(id, F(x0, 0, z0), F(x1, 0, z1), k, t, { speed: sp, face: 'happy' });
    wk('dan', -1.2, 30, -0.8, 23); wk('mia', -2.1, 30.2, -1.7, 23.2); wk('mom', 0.4, 31.6, 0.6, 24.6); wk('dad', 1.5, 31.2, 1.7, 24.2); if (KY) wk(KY, -0.2, 32.8, 0.2, 25.8);
    setRot('dan', 'ArmL', 0.1, 0, -0.22); setRot('mia', 'ArmR', 0.55, 0, 0.12);   // hand in hand
    umbrella.visible = true; setRot('mia', 'ArmL', 0.1, 0, -0.06); inHand(umbrella, 'mia', 'ArmL', 1.75, 0.25);
    cam();
  };
  // 16 "I let go of her hand to grab a corn dog." at the stall
  shots[16] = (u, t, d) => {
    fairBase(LDAY, STALL.clone().add(O)); hideProps(); crowd(t);
    const tGo = W('go'), tGrab = W('grab'), tCorn = W('corn');
    const step = clamp((t - tGrab + 0.15) / 0.6);
    const dp = F(0, 0, 0).add(HANDS.clone().lerp(COUNTER.clone().addScaledVector(SD, 0.75), ease(step)));
    if (step > 0 && step < 1) walk('dan', F(0, 0, 0).add(HANDS), F(0, 0, 0).add(COUNTER).addScaledVector(SD, 0.75), ease(step), t, { speed: 5, face: 'happy' });
    else S('dan', dp, RY_STALL, { t, face: 'happy', calm: true });
    const held = t < tGo + 0.05;
    if (held) setRot('dan', 'ArmL', 0.1, 0, -0.22);
    S('mia', F(0, 0, 0).add(MIA_F), RY_STALL - 0.2 + (t > tGo + 0.4 ? -0.9 * ease(clamp((t - tGo - 0.4) / 0.6)) : 0), { t, face: 'normal', calm: true, lookAt: t > tGo + 0.5 ? F(-8, 1.6, -4) : null, lookW: 0.8 });
    if (held) setRot('mia', 'ArmR', 0.55, 0, 0.12);
    miaUmbrellaSide('mia');
    // the vendor behind the counter hands the corn dog over on "corn"
    if (VD) { const vp = F(0, 0, 0).add(STALL).addScaledVector(SD, 0.25); S(VD, vp, RY_STALL + PI, { t, face: 'happy', calm: true });
      const hk = clamp((t - tCorn + 0.35) / 0.3); setRot(VD, 'ArmR', 1.25 * ease(hk), 0, 0.05);
      if (t < tCorn + 0.08) { if (hk > 0) { cornDog.visible = true; inHand(cornDog, VD, 'ArmR', 1.85, -PI / 2 + 0.3); } }
      else danCornDog(clamp((t - tCorn) / 0.2)); }
    else if (t > tCorn) danCornDog();
    cam();
  };
  // 17 "I turned around. She was gone, into the corn." (a) he turns at the counter (b) the empty spot and the gap still swaying
  shots[17] = (u, t) => {
    fairBase(LDAY, F(-10, 0, 8)); hideProps(); crowd(t);
    const tT = W('turned'), tShe = W('she'), tGone = W('gone');
    const turn = ease(clamp((t - tT + 0.05) / 0.4)), dp = F(0, 0, 0).add(COUNTER).addScaledVector(SD, 0.75);
    S('dan', dp, RY_STALL + PI * 0.95 * turn, { t, face: t > tT + 0.2 ? 'shock' : 'happy', calm: true, headY: 0 });
    danCornDog();
    if (VD) S(VD, F(0, 0, 0).add(STALL).addScaledVector(SD, 0.25), RY_STALL + PI, { t, face: 'normal', calm: true });
    // the gap where she pushed in: stalks still sway, settling over 2 s
    const st = t + 1.2; sway.gap.value.set(GAP.x, GAP.z, 0.35 * Math.exp(-st / 1.4), 2.4);
    cam();
  };
  // 18 "The sun was going down." gold, wide over the corn to the low sun
  shots[18] = (u, t) => {
    fairBase(LGOLD, F(0, 0, -20)); hideProps(); stack(t, { shade: 0, cornDog: false });
    cam();
  };
  // 19 "Everybody climbed the hay bales, looking for her cloud."
  shots[19] = (u, t) => {
    fairBase(LGOLD, F(10, 0, 0)); hideProps();
    const tLook = W('looking'), up = clamp(t / 1.2), sh = ease(clamp((t - 1.1) / 0.35));
    stack(t, { stepUp: up, shade: sh, danFace: 'worried' });
    cam();
  };
  // 20 "She cries at dog food commercials. She'd be pouring." (a) Daniel sure of himself (b) memory: Mia under a downpour in the row
  shots[20] = (u, t) => {
    hideProps();
    if (tagIs('pour')) {
      fairBase(LMEM, MIA_ROW.clone().add(O));
      const ts = subT('pour'), mp = F(0, 0, 0).add(MIA_ROW).add(v3(0, 0, 2));
      S('mia', mp, PI * 0.9, { t, face: 'f_c_wail' in FACES || FACES.f_c_wail ? 'f_c_wail' : 'sad', calm: true, headX: -0.15 });
      setRot('mia', 'ArmL', 0.3, 0, -0.1); setRot('mia', 'ArmR', 0.3, 0, 0.1);
      cloudSI.g.visible = true; cloudSI.set(v3(mp.x, Math.max(2.9, headTop('mia') + 1.1), mp.z), 0.02, 1.35, clamp((ts + 0.6) / 0.5), 1);
    } else {
      fairBase(LGOLD, F(10, 0, 0));
      stack(t, { danFace: 'happy', danLook: 0, danRy: RYN + 1.15, danPose: () => { setRot('dan', 'ArmR', 1.7, 0, 0.12, 1); } });
    }
    cam();
  };
  // 21 "Nothing. Not one cloud over the field." POV pan over the corn; the searchers lower their hands
  shots[21] = (u, t) => {
    fairBase(LGOLD, F(0, 0, -30)); hideProps();
    const down = clamp((t - W('field') + 0.2) / 0.5);
    stack(t, { shade: 1 - ease(down) });
    cam();
  };
  // 22 "Dad said, 'Maybe she's not scared.'" Dad 3/4 to Daniel, the shrug
  shots[22] = (u, t) => {
    fairBase(LGOLD, F(9, 0, 0)); hideProps();
    const tM = W('maybe'), sk = ease(clamp((t - W('not') + 0.15) / 0.35));
    stack(t, { shade: 0, danRy: RYN + 0.75, danFace: 'worried', danLook: 0, dadRy: RYN - 0.9, dadFace: t > tM ? 'talk' : 'normal', dadLook: 0,
      dadPose: () => shrug('dad', sk), danPose: () => {} });
    cam();
  };
  // 23 "But she's six, and alone in the corn." (a) Daniel worried (b) Mia sitting in the row, hugging her closed umbrella
  shots[23] = (u, t) => {
    hideProps();
    if (tagIs('row')) {
      fairBase(LORA, MIA_ROW.clone().add(O));
      const ch = sitGround('mia', F(0, 0, 0).add(MIA_ROW), 0.12, { t, face: 'worried', hug: true, headX: 0.05 });
      umbrella.visible = true; const c = ch.P.Torso.getWorldPosition(v3(0, 0, 0)); const fw = v3(-Math.sin(ch.g.rotation.y), 0, -Math.cos(ch.g.rotation.y));
      umbrella.position.copy(c).addScaledVector(fw, 0.6).add(v3(0, -0.3, 0)); umbrella.quaternion.setFromEuler(_e.set(-0.75, ch.g.rotation.y, 0, 'YXZ')); umbrella.rotateX(0); umbrella.updateMatrixWorld(true);
    } else {
      fairBase(LORA, F(10, 0, 0));
      stack(t, { shade: 0.0, danFace: 'worried', danLook: 0.15, danPose: () => {} });
    }
    cam();
  };
  // 24 "The sky went orange. Then pink." very wide from behind the stack
  shots[24] = (u, t) => {
    const pink = tagIs('pink'); fairBase(pink ? LPINK : LORA, F(10, 0, -10)); hideProps();
    stack(t, { shade: 0.6, danPose: () => {} });
    crowd(t);
    cam();
  };
  // 25 "'Once it's dark,' the maze man said, 'nobody sees a cloud till morning.'" at the stack's east end, low angle
  shots[25] = (u, t) => {
    fairBase(LPINK, F(14, 0, 1)); hideProps();
    stack(t, { shade: 0, danRy: RYN - 1.25, danFace: 'worried', danLook: 0, dadRy: RYN - 1.1, dadLook: 0, danPose: () => {} });
    if (MZ) { const mp = F(17.0, 0, 3.3); S(MZ, mp, face2(mp, F(10, 0, 0.5)) + PI, { t, face: 'talk', calm: true, lookAt: F(10, 3.9, 0), lookW: 0.6 });
      setRot(MZ, 'ArmR', 0.3, 0, 0.12); setRot(MZ, 'ArmL', 0.15, 0, -0.08);
      strawHat.visible = true; const hm = CH[MZ].P.HeadMesh; if (!hm.geometry.boundingBox) hm.geometry.computeBoundingBox(); CH[MZ].g.updateMatrixWorld(true);
      const bb = hm.geometry.boundingBox, top = hm.localToWorld(v3((bb.min.x + bb.max.x) / 2, bb.max.y, (bb.min.z + bb.max.z) / 2)); hm.getWorldQuaternion(strawHat.quaternion);
      strawHat.position.copy(top).add(v3(0, -0.06, 0).applyQuaternion(strawHat.quaternion)); strawHat.updateMatrixWorld(true); }
    cam();
  };

  // ================================================================================================ the cut (sub-shots)
  const L = (x, y, z) => [x, y, z];
  const sub = {
    // 13: high wide on Mia, crane up and away (she is small and dry in the middle of the street)
    13: [{ tag: 'drop', L: L(MIA_TW.x - 0.2, 0.7, MIA_TW.z), a: -55, e: 32, r: 5.2, ease: 'out', push: -0.25,
      beats: [B.crane('drop', 20, { dur: 0.75, lead: -0.1 })] }],
    // 14: at her height, from the street side in front of her; on "I" the lens orbits after Daniel walking away
    14: [{ tag: 'look', L: L(MIA_TW.x - 0.6, 1.0, MIA_TW.z + 0.3), a: -75, e: 7, head: 0.062, hm: 0.41, ease: 'inOut',
      beats: [B.orbit('i', 28, { dur: 0.8 }), B.push('notice', 0.85, 0.9)] }],
    // 15: the establishing crane over the midway; on "giant" it tilts up to the corn sea
    15: [{ tag: 'est', fr: 'A2F', P: L(6, 13, 50), P1: L(4, 11, 40), L: L(0, 1, 18), L1: L(0, 1, 10), ease: 'inOut', drift: 0.12,
      beats: [{ at: 'giant', dur: 0.8, ease: 'inOut', lookTo: L(-6, 2.0, -44) }] }],
    // 16: wide-medium on the two of them at the stall; snap orbit on "grab"
    16: [{ tag: 'stall', fr: 'A2F', L: L(HANDS.x + 0.1, 1.35, HANDS.z + 0.5), a: 38, e: 16, head: 0.055, ease: 'out',
      beats: [B.orbit('grab', -18, { dur: 0.7 })] }],
    // 17a: on Daniel at the counter as he turns; 17b @She: over his shoulder to the empty spot and the swaying gap, crash-in on "gone"
    17: [{ tag: 'turn', fr: 'A2F', L: L(COUNTER.x + SD.x * 0.75, 1.75, COUNTER.z + SD.z * 0.75), a: 150, e: 4, head: 0.1, ease: 'inOut',
      beats: [B.orbit('turned', 18, { dur: 0.7 })] },
      { at: 'she', tag: 'gone', fr: 'A2F', P: L(STALL.x + 1.95, 2.3, STALL.z - 1.15), L: L(GAP.x, 1.2, GAP.z), ease: 'out',
        beats: [B.crashIn('gone', 0.42, { lead: -0.06 }), B.pullOut('corn', 1.9, 6, { dur: 0.65 })] }],
    // 18: wide over the corn toward the low sun, the stack small at frame right
    18: [{ tag: 'sun', fr: 'A2F', P: L(24, 4.2, 9), P1: L(22.5, 4.5, 7.5), L: L(-30, 4, -70), ease: 'inOut', drift: 0.1 }],
    // 19: the stack from above the corn edge (lens north of it at y 3.4, over the corn tops 2.7)
    19: [{ tag: 'stack', fr: 'A2F', L: L(10, 2.6, 0.8), a: 200, e: 9, r: 11.5, ease: 'out',
      beats: [B.push('looking', 0.8, 0.9), B.crane('cloud', 8, { dur: 0.7 })] }],
    // 20a: Daniel on top, pointing; 20b @She'd (dis): memory, high over the row, Mia under her downpour, crash-in on "pouring"
    20: [{ tag: 'sure', fr: 'A2F', L: L(10, 4.05, 0), a: 195, e: 2, head: 0.1, ease: 'inOut', beats: [B.orbit('commercials', -14, { dur: 0.8 })] },
      { at: "she'd", tag: 'pour', fr: 'A2F', L: L(MIA_ROW.x, 1.9, MIA_ROW.z + 2), a: 160, e: 38, r: 14, dis: 0.15, ease: 'out',
        beats: [B.crashIn('pouring', 0.45, { lead: -0.08 })] }],
    // 21: POV from the stack top over the corn: a slow pan right to left across the empty sky; pull back on "field"
    21: [{ tag: 'pov', fr: 'A2F', P: L(10.35, 5.05, 1.45), L: L(9.68, 4.76, -6.51), ease: 'inOut', drift: 0.1,   // QA_STORY: L on the same ray but 8 m out (was L(6, 3.2, -50)): the drift orbits C around L, and 50 m out it swept the camera 8 m sideways through Daniel's and Dad's heads
      beats: [{ at: 'not', dur: 0.8, ease: 'inOut', pan: -28 }, { at: 'field', dur: 0.7, ease: 'out', move: [0, 0.4, 2.6] }] }],
    // 22: Dad and Daniel on tier 3, from the corn side; orbit on "Maybe"
    22: [{ tag: 'dad', fr: 'A2F', L: L(9.0, 3.95, 0.1), a: 180, e: 3, head: 0.06, ease: 'out', beats: [B.orbit('maybe', -16, { dur: 0.75 })] }],
    // 23a: Daniel worried, looking out; 23b @alone (dis): low in Mia's row, pull out + crane on "corn"
    23: [{ tag: 'worry', fr: 'A2F', L: L(10, 4.0, 0), a: 168, e: 0, head: 0.11, ease: 'inOut', push: 0.15 },
      { at: 'alone', tag: 'row', fr: 'A2F', L: L(MIA_ROW.x, 0.75, MIA_ROW.z), a: 172, e: 8, head: 0.12, hm: 0.41, dis: 0.15, ease: 'out',
        beats: [B.pullOut('corn', 2.3, 26, { dur: 0.7 })] }],
    // 24a: very wide from behind (south of) the stack, the searchers small against the orange; 24b @Then (dis): pink, the wheel lit
    24: [{ tag: 'orange', fr: 'A2F', P: L(13.5, 3.2, 10.5), P1: L(12.8, 3.5, 9.5), L: L(6, 4.2, -30), ease: 'inOut', drift: 0.1 },
      { at: 'then', tag: 'pink', fr: 'A2F', P: L(30, 3.0, 14), L: L(4, 4.5, -20), dis: 0.18, ease: 'out', beats: [B.crane('pink', 6, { dur: 0.7 })] }],
    // 25: the maze man, low angle from the field edge, the stack and the pink sky behind; crash-in "nobody", pull-out "morning"
    25: [{ tag: 'maze', fr: 'A2F', L: L(17.0, 2.05, 3.3), a: -35, e: 1, head: 0.09, ease: 'out',
      beats: [B.crashIn('nobody', 0.5, { lead: -0.06 }), B.pullOut('morning', 2.6, 7, { dur: 0.7 })] }],
  };

  return { lines: [A0, A1], shots, sub, events() {} };
}
