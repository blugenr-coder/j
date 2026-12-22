// s11 "Rainy Mia" - ACT 3: engine lines 26-38 (SCRIPT #27-#39): "Then I remembered her knee." -> "Now they call me Rainy Danny too."
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [26, 38], shots: { i: fn }, sub: { i: [sub-shots] }, events(H) })
//
// THE CUT (docs/STAGING.md ACT 3, docs/ASSETS.md 5.4 / 5.7 / 6.1, the r8 style: ../refs/r8/STYLE_REF8.md 2-3, docs/ENGINE_R8.md).
// 18 sub-shots over 13 lines, cuts on sentence starts (+ the climax's hard cut on "popped"):
//   26a  TW   memory flashback (callback to 13): Mia on the kerb, the scraped knee, biting her lip, no cloud; orbit on "knee"
//   26b  FAIR @"She" (dis) Daniel on the stack top, pink: his eyes widen on "not"; push on "scared"
//   27   MZ   Mia alone in the clearing, hugging her closed duck umbrella, holding it in; the pink sky over the corn: no cloud
//   28   FAIR Daniel sits down on tier 3's edge, head down, the others still searching behind him; push on "me"
//   29   FAIR wide from the stack's east end: he climbs the scarecrow pole bolt by bolt; the lens tilts up with him, crane on "highest"
//   30a  FAIR low angle from the stack side: he steps off the top bolt onto the board, grabs the pole, leans out
//   30b  FAIR @"MIA" front 3/4 over the corn: CRASH-IN on "MIA", the yell, snap PULL-OUT on "cry"
//   30c  FAIR @"IT'S" from behind him over the corn sea; push on "rain"
//   31   FAIR very wide: Daniel tiny on the pole, everyone frozen on the stack, the corn sway stopped ("For a second, nothing")
//   32a  FAIR @"Then" over his right shoulder, looking north; WHIP left on "left" to the empty sky over the corn
//   32b  FAIR @"popped" HARD CUT high over the corn, 16 from the spot: the grey cloud POPS up over Mia's row (THE ONE SHAKE);
//             CRASH-IN toward it on "corn" (from the stack, 60 away, it read as a dot)
//   33   MZ   in the run row ahead of them, tracking back: Daniel leading, Kyle, Dad, Mom behind, running at the lens
//   34   MZ   the clearing: Mia soaked and sobbing under the downpour, the umbrella on the ground; Daniel bursts in and stops;
//             orbit onto her on "I was being brave"
//   35   MZ   she stands, he kneels and hugs her inside her rain; push on "brave"
//   36   MZ   the hug, he lifts his head; on "a cloud" his own cloud forms over him, Mia looks up; tilt + crane up to the two clouds
//   37   MZ   @"Dad" (dis) high wide over the corn: two clouds side by side, the family at the clearing's edge; orbit on "two"
//   38a  TW   next day, the west sidewalk: Mia under her open duck umbrella and her happy drizzle, Daniel with his matching one closed
//   38b  TW   @"Now" a passing kid points at him on "Rainy Danny"; he stops, shrugs, smiles; pull-out at the end
// Crash-ins: "MIA" (the yell) and "corn" (the cloud), each with its snap pull-out / landing. THE ONE SHAKE: "popped" (the climax,
// cues.js CLIMAX: riser -> this hard cut -> sub boom). Dissolves: 26b, 37 (both mid-move). Acts 1-2 used no shake.
//
// HOW THIS FILE TALKS TO THE OTHER ACTS AND sets.js (read-only; nothing in act1/act2/sets.js is edited):
//  * The fair is act2's (FRAMES.A2F, the group 'A2_fair', ASSETS 5.7 fair-local: -Z north = the corn). This act shows that group
//    in its frames and reuses its looks (a2fairPink...), its sky-follow hook, its searchers ('r2k' crowd, a2kyle) and its corn
//    shader: the sway uniforms are read back through the material's own onBeforeCompile (no export needed).
//  * The corn: act2's detail stalks have no rows for the run or a clearing for Mia. This act draws its OWN copy of them (same
//    geometry, same material, same instances) with the run row (gap (-8, -1) -> (-8, -22) -> (-34, -27) -> Mia's row) and Mia's
//    clearing (r 4.6 at (-34, -40)) carved out, and hides act2's in its own frames only.
//  * The scarecrow pole: act2's stand-in (rungs + a board in the climber's way, the scarecrow at shoulder height) could not be
//    climbed. This act replaces it IN BOTH ACTS (same spot (18, 0, 0.8), act2's colours): a 0.64-thick pole, step bolts on its
//    south face (one every 0.45, alternating left / right: the R6 'climb' clip's foot lift), a board at 7.0 on its west side
//    (clear of the climber), the scarecrow above (9.5-11.9) so nobody's head meets its legs.
//  * Cry clouds: act1's cloud code (ASSETS 6.1: puffs, rain streaks to a rain floor, puddle + rings), mirrored here. Every cloud
//    carries userData.cryCloud { who } and SET.miaCloud / SET.danCloud name them for cues.js.
//  * Everything this file builds is FRAME-GATED (drawn only in frames where one of this act's shots called show()).
import * as SETS from './sets.js';

const A3_GLB = ['cl_bike_down'];
const A3_RBX = ['av_crowd_01', 'av2_friend'];
try { for (const n of A3_GLB) if (!SETS.ASSETS.includes(n)) SETS.ASSETS.push(n);
  for (const n of A3_RBX) if (!SETS.RBX_ASSETS.includes(n)) SETS.RBX_ASSETS.push(n); } catch (e) { console.warn('act3: could not extend the asset lists', e); }

export default function act3(E) {
  const { THREE, v3, PI, S, look, cam, CH, SET, clamp, lerp, ease, spr, FRAMES, G, RBX, world, canvasTex, tagIs, subT, wd, hash, rng,
    LOOKS, place, makeChar, face2, B, CUR, atAbs } = E;
  const A0 = 26, A1 = 38;

  // ================================================================================================ gating
  const gate = o => { o.userData._t = -1; Object.defineProperty(o, 'visible', { configurable: true, get() { return o.userData._t === E.T; }, set() {} }); return o; };
  const show = (...os) => { for (const o of os) if (o) o.userData._t = E.T; };
  const ON = gate(new THREE.Group()); ON.name = 'A3_on'; world.add(ON);          // sentinel: "this frame is an act-3 frame"
  const mine = () => ON.userData._t === E.T;

  // ================================================================================================ frames, looks
  if (!FRAMES.A2F) FRAMES.A2F = v3(-800, 0, 0);
  const O = FRAMES.A2F, F = (x, y, z) => v3(O.x + x, O.y + y, O.z + z);
  const FAIRG = world.getObjectByName('A2_fair');
  const LK = (want, mine2, fb = 'day') => (LOOKS[want] ? want : LOOKS[mine2] ? mine2 : fb);
  const LPINK = LK('fairPink', 'a2fairPink'), LMEM = LK('memory', 'a2memory');
  const LTOWN = LOOKS.day ? 'day' : LK('a2town', 'a2town');

  // ================================================================================================ materials, small makers
  const M = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
  const mesh = (geo, mat, parent, p = [0, 0, 0], r = [0, 0, 0], sh = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r);
    m.castShadow = sh; m.receiveShadow = true; parent.add(m); return m; };
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _m4 = new THREE.Matrix4(), _dl = v3(0, 0, 0), _NY = v3(0, -1, 0), _bx = new THREE.Box3();

  // ================================================================================================ the corn: act2's stalks, rows carved
  const A2C = SET.a2corn || null, DET = A2C ? A2C.DET : null;
  let SW = null;   // act2's sway uniforms { t, gap } (read back through the material's onBeforeCompile)
  if (DET) try { const fk = { uniforms: {}, vertexShader: '#include <begin_vertex>' }; DET.material.onBeforeCompile(fk); if (fk.uniforms.uT) SW = { t: fk.uniforms.uT, gap: fk.uniforms.uGap }; } catch (e) { console.warn('act3: no corn sway uniforms', e); }
  const RUN = [[-8, -0.4], [-8, -22], [-34, -27], [-34, -37]];                      // the run row (fair-local x, z)
  const CLR = { x: -34, z: -40, r: 4.6 };                                            // Mia's clearing
  const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], l2 = dx * dx + dz * dz, u = clamp(((x - a[0]) * dx + (z - a[1]) * dz) / l2);
    return Math.hypot(x - a[0] - u * dx, z - a[1] - u * dz); };
  const carved = (x, z) => { if (Math.hypot(x - CLR.x, z - CLR.z) < CLR.r) return true; for (let k = 0; k + 1 < RUN.length; k++) if (segD(x, z, RUN[k], RUN[k + 1]) < 1.35) return true; return false; };
  let CORN = null;
  if (DET && FAIRG) {
    const n0 = DET.count, keep = [], a = DET.instanceMatrix.array;
    for (let i = 0; i < n0; i++) { const x = a[i * 16 + 12], z = a[i * 16 + 14]; if (!carved(x, z)) keep.push(i); }
    CORN = gate(new THREE.InstancedMesh(DET.geometry, DET.material, keep.length)); CORN.name = 'corn_a3'; CORN.castShadow = true; CORN.receiveShadow = true; CORN.frustumCulled = false;
    const m = new THREE.Matrix4(), c = new THREE.Color();
    keep.forEach((i, j) => { DET.getMatrixAt(i, m); CORN.setMatrixAt(j, m); if (DET.instanceColor) { DET.getColorAt(i, c); CORN.setColorAt(j, c); } });
    FAIRG.add(CORN);
    // act2's own stalks are hidden in this act's frames (its frames are untouched)
    Object.defineProperty(DET, 'visible', { configurable: true, get: () => !mine(), set() {} });
    // the soil of the run row / clearing (a little darker, trampled), so the carved rows read as paths from above
    const soilM = M(0x8a7450, { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pathG = gate(new THREE.Group()); FAIRG.add(pathG); SET.a3paths = pathG;
    for (let k = 0; k + 1 < RUN.length; k++) { const [x0, z0] = RUN[k], [x1, z1] = RUN[k + 1], l = Math.hypot(x1 - x0, z1 - z0);
      const p = mesh(new THREE.PlaneGeometry(3.6, l + 3.0), soilM, pathG, [(x0 + x1) / 2, 0.02 + 0.002 * k, (z0 + z1) / 2], [-PI / 2, 0, 0], false); p.rotation.z = Math.atan2(x1 - x0, z1 - z0) + PI; p.rotation.order = 'XYZ'; }
    mesh(new THREE.CircleGeometry(CLR.r + 2.5, 48), soilM, pathG, [CLR.x, 0.028, CLR.z], [-PI / 2, 0, 0], false);
  }
  SET.snd = SET.snd || {}; SET.snd.corn = [...[].concat(SET.snd.corn || []), CORN].filter(Boolean);

  // ================================================================================================ the scarecrow pole (both acts)
  // fair-local: centre (18, 0, 0.8); bolts on the SOUTH face (the climber faces north, the pole in front of him); the board on
  // the WEST side at 7.0 (L-shaped, clear of the climbing body); the scarecrow above the board level so no head meets it.
  const PO = { x: 18, z: 0.8 }, PR = 0.32, BOLT0 = 0.45, PITCH = 0.45, NB = 15, BOARD = 7.0;
  const CLIMB = { x: PO.x, z: PO.z + PR + 0.2 };                    // the climber's root (facing north)
  const STAND1 = { x: PO.x - 1.1, z: CLIMB.z }, STAND = { x: PO.x - 1.1, z: PO.z - 0.3 };   // the sidestep, then the step north
  const POLE = new THREE.Group(); POLE.name = 'scarecrow_pole'; POLE.position.set(PO.x, 0, PO.z);
  if (FAIRG) {
    // act2's stand-in pole: hidden for good (its post, rungs, board, crossbar and scarecrow are the meshes round (18, *, 0.8))
    for (const ch of [...FAIRG.children]) if (ch.isMesh && Math.abs(ch.position.x - PO.x) < 1.5 && Math.abs(ch.position.z - PO.z) < 0.6 && ch.position.y > 0.8) ch.visible = false;
    FAIRG.add(POLE);
  }
  SET.pole = POLE;
  { const woodT = canvasTex(64, 256, (g, w, h) => { g.fillStyle = '#6e5038'; g.fillRect(0, 0, w, h); const r = rng(5);
      for (let i = 0; i < 60; i++) { g.strokeStyle = ['#5a3e2a', '#7e6046', '#634632'][i % 3]; g.globalAlpha = 0.5; g.lineWidth = 1 + r() * 2; const x = r() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (r() - 0.5) * 6, h); g.stroke(); } g.globalAlpha = 1; });
    woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping; woodT.repeat.set(2, 6);
    const postM = M(0xffffff, { map: woodT, roughness: 0.95 }), boltM = M(0x8a6a48, { roughness: 0.8 }), boardM = M(0x9a7550, { roughness: 0.9 }), stoneM = M(0x9a948a, { roughness: 1 });
    const post = mesh(new THREE.CylinderGeometry(PR - 0.03, PR, 11.6, 14), postM, POLE, [0, 5.8, 0]); post.name = 'scarecrow_post';
    mesh(new THREE.CylinderGeometry(0.62, 0.72, 0.32, 12), stoneM, POLE, [0, 0.16, 0]);
    mesh(new THREE.CircleGeometry(1.6, 24), M(0xd8bc6a, { roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), POLE, [0, 0.015, 0], [-PI / 2, 0, 0], false);
    // step bolts: dowels out of the south face toward the climber, left / right alternating, top at BOLT0 + k * PITCH
    for (let k = 0; k < NB; k++) { const sx = k % 2 ? 0.18 : -0.18, y = BOLT0 + k * PITCH - 0.035;
      const b = mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.42, 8), boltM, POLE, [sx, y, PR + 0.05], [PI / 2, 0, 0]); b.name = 'Peg_' + String(k).padStart(2, '0'); }
    // the board (top at 7.0): the south-west part (clear of the climber's arms) + a strip along the pole's west side
    const bd1 = mesh(new THREE.BoxGeometry(0.95, 0.1, 1.6), boardM, POLE, [-1.275, BOARD - 0.05, 0.1]); bd1.name = 'Step';
    mesh(new THREE.BoxGeometry(0.5, 0.1, 0.7), boardM, POLE, [-0.55, BOARD - 0.05, -0.35]);
    for (const z of [-0.5, -0.05]) { const x0 = -PR + 0.04, y0 = BOARD - 1.3, x1 = -1.55, y1 = BOARD - 0.1, l = Math.hypot(x1 - x0, y1 - y0);
      mesh(new THREE.BoxGeometry(0.08, l, 0.08), boardM, POLE, [(x0 + x1) / 2, (y0 + y1) / 2, z], [0, 0, Math.atan2(x0 - x1, y1 - y0)]); }
    mesh(new THREE.BoxGeometry(0.1, 0.1, 1.6), boardM, POLE, [-1.7, BOARD + 0.02, 0.1]);   // a lip on the outer edge
    // the scarecrow (act2's colours), facing north over the corn
    const shirt = M(0x7a4a8a), jeans = M(0x4a6488), sack = M(0xe0c890), hat = M(0xc8a050), straw = M(0xe8cc78), dark = M(0x2a2420);
    const SC = new THREE.Group(); SC.position.set(0, 0, -0.05); POLE.add(SC); SC.name = 'scarecrow';
    mesh(new THREE.BoxGeometry(0.66, 0.75, 0.36), jeans, SC, [0, 9.88, 0]);
    mesh(new THREE.BoxGeometry(0.84, 0.95, 0.42), shirt, SC, [0, 10.7, 0]);
    mesh(new THREE.BoxGeometry(2.7, 0.26, 0.28), shirt, SC, [0, 11.0, 0]);
    for (const sx of [-1, 1]) { mesh(new THREE.ConeGeometry(0.16, 0.3, 7), straw, SC, [sx * 1.45, 11.0, 0], [0, 0, sx * PI / 2]);
      mesh(new THREE.ConeGeometry(0.15, 0.28, 7), straw, SC, [sx * 0.18, 9.42, 0], [PI, 0, 0]); }
    mesh(new THREE.SphereGeometry(0.36, 14, 12), sack, SC, [0, 11.5, 0]);
    for (const sx of [-0.12, 0.12]) mesh(new THREE.SphereGeometry(0.045, 8, 6), dark, SC, [sx, 11.56, -0.33]);
    mesh(new THREE.TorusGeometry(0.13, 0.018, 6, 12, PI), dark, SC, [0, 11.43, -0.335], [0, 0, PI]);
    mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.04, 18), hat, SC, [0, 11.8, 0]);
    mesh(new THREE.CylinderGeometry(0.27, 0.31, 0.3, 14), hat, SC, [0, 11.96, 0]);
    POLE.traverse(n => { if (n.isMesh) n.castShadow = true; }); }

  // ================================================================================================ the cry cloud (act1's, ASSETS 6.1)
  const cloudM = M(0x9aa2ae, { roughness: 1, emissive: 0x30363e, emissiveIntensity: 0.25 }); cloudM.fog = false;   // reads against the haze from the stack (60 away)
  const rainM = new THREE.MeshBasicMaterial({ color: 0xdfe9f5, transparent: true, opacity: 0.5, depthWrite: false });
  const puddleM = new THREE.MeshStandardMaterial({ /* sits at 0.045, over the trampled soil (0.02-0.028) */ color: 0x6a7684, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.72, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const ringM = new THREE.MeshBasicMaterial({ color: 0xe6eef8, transparent: true, opacity: 0.5, depthWrite: false, side: THREE.DoubleSide });
  const puffGeo = new THREE.IcosahedronGeometry(1, 3), streakGeo = new THREE.BoxGeometry(0.013, 0.3, 0.013), _q0 = new THREE.Quaternion(), _s1 = v3(1, 1, 1), _s0 = v3(0, 0, 0);
  const CK = { S: { w: 1.0, n: 160, r: 0.62, spd: 9 }, B: { w: 1.35, n: 380, r: 0.85, spd: 10 } };
  const PUFFS = [[0, 0.42, 0, 0.5], [0.5, 0.32, 0.05, 0.4], [-0.52, 0.33, -0.02, 0.42], [0.22, 0.62, -0.12, 0.38], [-0.24, 0.6, 0.14, 0.36], [0.85, 0.24, -0.06, 0.28],
    [-0.86, 0.25, 0.04, 0.29], [0.05, 0.36, 0.36, 0.34], [0.0, 0.34, -0.36, 0.34], [0.5, 0.42, 0.32, 0.27], [-0.48, 0.45, -0.3, 0.28]];
  const makeCloud = (kind, who) => {
    const c = CK[kind], g = gate(new THREE.Group()); world.add(g); const body = new THREE.Group(); g.add(body);
    g.name = 'cry_cloud_' + who; g.userData.cryCloud = { who, rain: 1, surface: 'ground' };
    for (const [x, y, z, r] of PUFFS) { const m = mesh(puffGeo, cloudM, body, [x * c.w, y * c.w, z * c.w], [0, 0, 0], true); m.scale.set(r * c.w, r * c.w * 0.82, r * c.w); }
    const rain = new THREE.InstancedMesh(streakGeo, rainM, c.n); rain.frustumCulled = false; gate(rain); world.add(rain);
    const pud = gate(mesh(new THREE.CircleGeometry(1, 40), puddleM, world, [0, 0, 0], [-PI / 2, 0, 0], false));
    const rings = [0, 1, 2, 3, 4].map(() => gate(mesh(new THREE.RingGeometry(0.88, 1, 32), ringM, world, [0, 0, 0], [-PI / 2, 0, 0], false)));
    const o = { kind, c, g, body, rain, pud, rings };
    // x, z: centre; base: the cloud's bottom y; k: size; rainK 0..1; floor(x, z): the rain floor; pud: [x, z, r, y] | null
    o.set = ({ x, z, base, k = 1, rainK = 1, floor = () => 0, pud = null, t = E.T, drips = null }) => {
      if (k <= 0.01) return o;
      g.userData.cryCloud.rain = clamp(k * 1.3) * rainK * (kind === 'S' ? 1 : 1.8);
      show(g); g.position.set(x, base + 0.04 * Math.sin(t * 1.3 + x), z); body.scale.setScalar(k); body.rotation.y = 0.15 * Math.sin(t * 0.3 + z);
      const n = Math.round(c.n * clamp(rainK) * clamp(k * 1.3)); show(rain);
      for (let j = 0; j < c.n; j++) {
        if (j >= n) { _m4.compose(g.position, _q0, _s0); rain.setMatrixAt(j, _m4); continue; }
        const a = hash(j, 11) * 2 * PI, rr = c.r * k * Math.sqrt(hash(j, 13)), px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr;
        const top = base + 0.05, fl = floor(px, pz), H = Math.max(0.05, top - fl), spd = c.spd * (0.85 + 0.3 * hash(j, 17));
        const y = top - ((t * spd + hash(j, 19) * 50) % H);
        _m4.compose(v3(px, y + 0.17, pz), _q0, y < fl + 0.02 ? _s0 : _s1); rain.setMatrixAt(j, _m4);
      }
      if (drips) { const [cx, cz, R, ry, gy0] = drips, nd = Math.min(32, c.n - n);
        for (let q = 0; q < nd; q++) { const j = n + q, a = q / nd * 2 * PI + 0.1, Hh = Math.max(0.05, ry - gy0), y = ry - ((t * 6 + hash(j, 23) * 9) % Hh);
          _m4.compose(v3(cx + Math.cos(a) * R * 1.02, y - 0.12, cz + Math.sin(a) * R * 1.02), _q0, _s1); rain.setMatrixAt(j, _m4); } }
      rain.instanceMatrix.needsUpdate = true;
      if (pud && pud[2] > 0.01) { show(o.pud); o.pud.position.set(pud[0], Math.max(0.045, pud[3] ?? 0.045), pud[1]); o.pud.scale.setScalar(pud[2]);
        rings.forEach((m, q) => { const per = 0.9, ph = ((t + q * 0.19 + hash(q, 31)) % per) / per, a = hash(q + Math.floor((t + q * 0.19 + hash(q, 31)) / per) * 7, 41) * 2 * PI, rr = pud[2] * 0.6 * hash(q, 43);
          show(m); m.position.set(pud[0] + Math.cos(a) * rr, Math.max(0.045, pud[3] ?? 0.045) + 0.005, pud[1] + Math.sin(a) * rr); m.scale.setScalar(0.03 + 0.22 * ph * Math.min(1, pud[2])); m.material.opacity = 0.5 * (1 - ph); }); }
      return o;
    };
    return o;
  };
  const CL = { mia: makeCloud('B', 'mia'), dan: makeCloud('S', 'dan'), mia38: makeCloud('S', 'mia') };
  CL.mia.g.userData.cryCloud.surface = 'corn';
  SET.miaCloud = CL.mia.g; SET.danCloud = CL.dan.g;
  SET.clouds = Object.assign(SET.clouds || {}, { mia: CL.mia.g, dan: CL.dan.g });

  // ================================================================================================ the cast
  const has = id => !!CH[id];
  const mk = (id, av) => (CH[id] ? id : (RBX[av] ? (makeChar(id, { av }), id) : null));
  const KY = has('kyle') ? 'kyle' : has('a2kyle') ? 'a2kyle' : mk('a3kyle', 'av2_friend');
  const CROWD = []; for (let k = 0; k < 11; k++) if (CH['r2' + k]) CROWD.push('r2' + k);
  const KID = has('a1k1') ? 'a1k1' : mk('a3kid', 'av_crowd_01');
  const SCALE = { mia: SET.miaScale ?? 0.82, a1k1: 0.66, a3kid: 0.66 };
  const scOf = id => SCALE[id] ?? 1;
  const put = (id, p, ry, o = {}) => { if (!id || !CH[id]) return null; const ch = S(id, p, ry, o); ch.g.scale.setScalar(scOf(id)); ch.g.updateMatrixWorld(true); return ch; };
  const addRot = (id, k, x, y = 0, z = 0) => CH[id].P[k].quaternion.multiply(_q.setFromEuler(_e.set(x, y, z)));
  const setRot = (id, k, x, y = 0, z = 0, w = 1) => CH[id].P[k].quaternion.slerp(_q.setFromEuler(_e.set(x, y, z)), w);
  function reachTo(id, k, p, w = 1) { const ch = CH[id], j = ch.P[k]; ch.g.updateMatrixWorld(true);
    const pw = j.getWorldPosition(v3(0, 0, 0)); _dl.copy(p).sub(pw); _m4.copy(j.parent.matrixWorld).invert(); _dl.transformDirection(_m4);
    _q.setFromUnitVectors(_NY, _dl); j.quaternion.slerp(_q, w); j.updateMatrixWorld(true); }
  const firstMesh = o => { let r = null; o.traverse(n => { if (!r && n.isMesh) r = n; }); return r; };
  const headTop = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return _bx.setFromObject(ch.P.HeadMesh).max.y + 0.08 * scOf(id); };
  const headC = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ch.P.HeadMesh).getCenter(v3(0, 0, 0)); };
  // drop / lift a posed character so the lowest point of the given parts touches y
  const groundTo = (id, y, parts = ['LegL', 'LegR']) => { const ch = CH[id]; if (!ch) return; ch.g.updateMatrixWorld(true); let mn = 1e9;
    for (const k of parts) { _bx.setFromObject(firstMesh(ch.P[k])); mn = Math.min(mn, _bx.min.y); } ch.g.position.y += y - mn; ch.g.updateMatrixWorld(true); };
  // sitting on the ground: legs forward on it, hands on the knees or hugging them
  function sitGround(id, p, ry, o = {}) {
    const ch = put(id, p, ry, { t: o.t || 0, sit: true, calm: true, face: o.face, headX: o.headX || 0, lookAt: o.lookAt, lookW: o.lookW }); if (!ch) return null;
    setRot(id, 'LegL', PI / 2, 0, -0.05); setRot(id, 'LegR', PI / 2, 0, 0.05);
    if (o.hug) { setRot(id, 'ArmL', 1.05, 0, 0.3); setRot(id, 'ArmR', 1.05, 0, -0.3); } else { setRot(id, 'ArmL', 0.95, 0, -0.06); setRot(id, 'ArmR', 0.95, 0, 0.06); }
    if (o.shoulders) addRot(id, 'Torso', -o.shoulders);
    if (o.headX) addRot(id, 'Head', o.headX);
    groundTo(id, p.y + 0.0, ['LegL', 'LegR', 'Torso']);
    return ch;
  }
  // the rain floor over a person (head top, shoulders), else the ground (act1's)
  const bodyFloor = (id, ground = 0) => {
    if (!id || !CH[id] || !CH[id].g.visible) return () => ground;
    const ch = CH[id], s = scOf(id) * (ch.sc / CH.dan.sc), top = headTop(id), p = ch.g.position, ry = ch.g.rotation.y, c = Math.cos(ry), sn = Math.sin(ry);
    const sh = top - 0.55 * s;
    return (x, z) => { const dx = x - p.x, dz = z - p.z, lx = dx * c - dz * sn, lz = dx * sn + dz * c;
      if (Math.abs(lx) < 0.3 * s && Math.abs(lz) < 0.3 * s) return top;
      if (Math.abs(lx) < 0.95 * s && Math.abs(lz) < 0.32 * s) return sh;
      return ground; };
  };
  const anyFloor = (...fs) => (x, z) => Math.max(...fs.map(f => f(x, z)));
  // Mia soaked (35-38 in STAGING = lines 34-37): her materials darkened and glossier, only in this act's frames that ask for it
  let soakT = -1;
  if (CH.mia) CH.mia.g.traverse(n => { if (!n.isMesh || n === CH.mia.P.HeadMesh || !n.material || !n.material.color) return;
    const m = n.material, c0 = m.color.clone(), r0 = m.roughness; const prev = n.onBeforeRender;
    n.onBeforeRender = function (...a) { if (prev) prev.apply(this, a); const w = soakT === E.T; m.color.copy(c0); if (w) m.color.multiplyScalar(0.8); if (r0 !== undefined) m.roughness = w ? Math.min(r0, 0.42) : r0; }; });

  // ================================================================================================ props (gated)
  const PROPS = gate(new THREE.Group()); PROPS.name = 'A3_props'; world.add(PROPS);
  // the duck umbrella (act1's shape): open canopy with the duck head on top, or furled
  const mkUmb = (s0 = 1) => {
    const g = gate(new THREE.Group()); g.name = 'duck_umbrella'; world.add(g); const cm = M(0xf2c62a, { roughness: 0.6, side: THREE.DoubleSide }), dk = M(0x2a2a2e, { roughness: 0.5 });
    const yel = M(0xf6cc2a, { roughness: 0.55 }), org = M(0xf08a1c, { roughness: 0.5 }), blk = M(0x1a1a1a, { roughness: 0.3 });
    const open = new THREE.Group(); g.add(open);
    const can = mesh(new THREE.ConeGeometry(1.0, 0.42, 8, 1, true), cm, open, [0, 0, 0]); can.name = 'Canopy';
    for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * 2 * PI; mesh(new THREE.SphereGeometry(0.04, 8, 6), org, open, [Math.sin(a) * 0.95, -0.2, Math.cos(a) * 0.95]); }
    const hd = new THREE.Group(); hd.position.set(0, 0.32, 0); open.add(hd);
    mesh(new THREE.SphereGeometry(0.2, 16, 12), yel, hd, [0, 0.06, 0]); mesh(new THREE.ConeGeometry(0.07, 0.16, 10), org, hd, [0, 0.03, 0.24], [PI / 2, 0, 0]);
    for (const sx of [-0.08, 0.08]) mesh(new THREE.SphereGeometry(0.032, 8, 6), blk, hd, [sx, 0.12, 0.17]);
    const shaft = mesh(new THREE.CylinderGeometry(0.022, 0.022, 1, 8), dk, g, [0, 0.5, 0]);
    const handle = mesh(new THREE.TorusGeometry(0.07, 0.022, 6, 12, PI), dk, g, [0.07, 0, 0], [0, 0, PI]);
    // furled: a slim yellow cone round the shaft, the duck head at the tip's other end (the handle end)
    const closed = new THREE.Group(); g.add(closed);
    mesh(new THREE.ConeGeometry(0.1, 0.95, 8), cm, closed, [0, 0.5, 0]); mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.25, 6), dk, closed, [0, 1.08, 0]);
    const dh = mesh(new THREE.SphereGeometry(0.085, 12, 10), yel, closed, [0, -0.03, 0]); mesh(new THREE.ConeGeometry(0.032, 0.08, 8), org, closed, [0, -0.03, 0.1], [PI / 2, 0, 0]);
    for (const sx of [-0.035, 0.035]) mesh(new THREE.SphereGeometry(0.014, 6, 4), blk, closed, [sx, 0.01, 0.075]);
    return { g, open, can, shaft, handle, closed, s0 };
  };
  const UMB = { mia: mkUmb(1), dan: mkUmb(1.15), miaC: mkUmb(1) };
  SET.umbrellas = [...[].concat(SET.umbrellas || []), UMB.mia.g, UMB.dan.g, UMB.miaC.g];
  // hand point (world) at the end of an arm (palm: 1.9 studs down the arm)
  const armEnd = (id, k, along = 1.9) => { const j = CH[id].P[k]; CH[id].g.updateMatrixWorld(true); return j.localToWorld(v3(0, -along, 0)); };
  // open, held at the hand, shaft vertical, canopy rim at rimY; returns the canopy floor (for the rain)
  const holdOpen = (U, id, side, rimY, s) => {
    show(U.g); const h = armEnd(id, 'Arm' + side), c = headC(id), top = v3(c.x, rimY + 0.21 * s, c.z);
    // the shaft runs from her hand to the canopy's centre right over her head (a slight lean, like a kid holding one)
    U.g.position.copy(h); U.g.quaternion.setFromUnitVectors(v3(0, 1, 0), top.clone().sub(h).normalize()); U.g.scale.setScalar(1);
    U.open.visible = true; U.shaft.visible = true; U.handle.visible = true; U.closed.visible = false;
    const L = top.distanceTo(h); U.open.position.set(0, L, 0); U.open.scale.setScalar(s); U.shaft.scale.set(1, L, 1); U.shaft.position.set(0, L / 2, 0);
    // keep the canopy level
    U.open.quaternion.copy(U.g.quaternion).invert();
    const cx = c.x, cz = c.z, R = 1.0 * s, ctop = rimY + 0.42 * s;
    return { floor: (x, z) => { const r = Math.hypot(x - cx, z - cz); return r < R ? ctop - (ctop - rimY) * (r / R) : -1; }, drips: [cx, cz, R, rimY, 0], top: ctop, cx, cz };
  };
  // furled, hanging from the hand (tip down)
  const holdClosed = (U, id, side) => { show(U.g); const j = CH[id].P['Arm' + side], h = armEnd(id, 'Arm' + side, 1.8); U.g.position.copy(h); j.getWorldQuaternion(U.g.quaternion);
    U.g.rotateX(PI); U.g.scale.setScalar(U.s0 * scOf(id) / 0.95 * 0.95); U.open.visible = false; U.shaft.visible = false; U.handle.visible = false; U.closed.visible = true; U.g.updateMatrixWorld(true); };
  // furled, lying on the ground (x, z, heading)
  const lieClosed = (U, p, ry) => { show(U.g); U.g.position.set(p.x, 0.1, p.z); U.g.rotation.set(0, ry, PI / 2, 'YXZ'); U.g.scale.setScalar(U.s0 * 0.9);
    U.open.visible = false; U.shaft.visible = false; U.handle.visible = false; U.closed.visible = true; };
  // hugged to her chest while she sits (act2 23b)
  const huggedClosed = (U, id) => { show(U.g); const ch = CH[id], c = ch.P.Torso.getWorldPosition(v3(0, 0, 0)), ry = ch.g.rotation.y, fw = v3(-Math.sin(ry), 0, -Math.cos(ry));
    U.g.position.copy(c).addScaledVector(fw, 0.36).add(v3(0, -0.42, 0)); U.g.quaternion.setFromEuler(_e.set(-0.5, ry, 0, 'YXZ')); U.g.scale.setScalar(0.85);
    U.open.visible = false; U.shaft.visible = false; U.handle.visible = false; U.closed.visible = true; U.g.updateMatrixWorld(true); };
  // the bike on its side and the knee scrape (act1's decal on Mia's right leg, found by colour; else one of ours)
  const bikeDown = G.cl_bike_down ? place('cl_bike_down', v3(0, 0, 0), 0, 0.9, null, { parent: PROPS }) : null;
  let scrape = null;
  if (CH.mia) { CH.mia.P.LegR.traverse(n => { if (!scrape && n.isMesh && n.material && n.material.color && n.material.color.getHex() === 0xc8404a) scrape = n; });
    if (!scrape) { const m = firstMesh(CH.mia.P.LegR); m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox;
      scrape = gate(mesh(new THREE.BoxGeometry(0.6, 0.5, 0.04), M(0xc8404a, { roughness: 0.7 }), CH.mia.P.LegR, [0, (bb.min.y + bb.max.y) / 2 - 0.3, bb.min.z - 0.02], [0, 0, 0], false)); } }

  // ================================================================================================ the stack (act2's searchers)
  const RYN = 0;
  const STACK = { T3: [[8.0, 2.4, 0], [10.0, 2.4, 0], [12.2, 2.4, 0]], T2: [[6.0, 1.6, 1.0], [8.4, 1.6, 1.0], [13.8, 1.6, 1.0]], T1: [[7.2, 0.8, 2.0], [12.6, 0.8, 2.0]] };
  const Fp = a => F(a[0], a[1], a[2]);
  const shade = (id, w = 1) => setRot(id, 'ArmR', 2.55, 0, -0.5, w);
  // o: noDan, dan (pose fn), point (0..1: everyone points at the cloud), freeze (no idle motion), shade, faces
  function stack(t, o = {}) {
    const sh = o.shade ?? 0.6, tt = o.freeze ? 0 : t, pt = o.point || 0, face = o.face || 'worried';
    const tgt = F(CLR.x, 3.4, CLR.z);
    const put2 = (id, a, ry, p = {}) => { if (!id || !CH[id]) return null; return put(id, Fp(a), ry, { t: tt, calm: true, face, ...p }); };
    const aimR = id => { if (!pt) { if (sh) shade(id, sh); return; } reachTo(id, 'ArmR', tgt, pt); };
    const turnTo = (a, ry) => (pt ? lerp(ry, face2(Fp(a), tgt) + PI, ease(pt)) : ry);
    if (!o.noDan) { put2('dan', STACK.T3[1], o.danRy ?? RYN, { face: o.danFace || 'worried', look: o.freeze ? 0 : 0.2 }); if (o.danPose) o.danPose(); }
    put2('dad', STACK.T3[0], turnTo(STACK.T3[0], RYN + 0.15), { look: o.freeze || pt ? 0 : 0.35, lookPh: 1.3 }); if (CH.dad) aimR('dad');
    put2('mom', STACK.T3[2], turnTo(STACK.T3[2], RYN - 0.2), { look: o.freeze || pt ? 0 : 0.4, lookPh: 2.1 }); if (CH.mom) aimR('mom');
    if (KY) { put2(KY, STACK.T2[1], turnTo(STACK.T2[1], RYN - 0.1), { look: o.freeze || pt ? 0 : 0.4, lookPh: 0.7 }); aimR(KY); }
    if (CROWD[0]) { put2(CROWD[0], STACK.T2[0], turnTo(STACK.T2[0], RYN + 0.2), { look: o.freeze || pt ? 0 : 0.3 }); aimR(CROWD[0]); }
    if (CROWD[1]) { put2(CROWD[1], STACK.T2[2], turnTo(STACK.T2[2], RYN - 0.3), { look: o.freeze || pt ? 0 : 0.3, lookPh: 3 }); aimR(CROWD[1]); }
    if (CROWD[2]) put2(CROWD[2], STACK.T1[0], turnTo(STACK.T1[0], RYN + 0.1), { look: o.freeze || pt ? 0 : 0.5 });
    if (CROWD[3]) { put2(CROWD[3], STACK.T1[1], turnTo(STACK.T1[1], RYN - 0.25), { look: o.freeze || pt ? 0 : 0.4, lookPh: 4 }); aimR(CROWD[3]); }
  }
  // the fair, this act's frame: look, act2's set + this act's corn and pole, the sway, the wheel and its bulbs
  let swayHold = null;
  const fairBase = (lk, focus, o = {}) => { look(lk, focus); show(ON, FAIRG, CORN, SET.a3paths, PROPS);
    if (SW) { SW.t.value = o.still !== undefined ? o.still : E.T; SW.gap.value.set(0, 0, 0, 0); }
    if (SET.a2wheelTurn) SET.a2wheelTurn(E.T); if (SET.a2bulbs) SET.a2bulbs.emissiveIntensity = 1.6; };

  // ================================================================================================ Daniel on the pole
  // the climb: the R6 'climb' clip (0.458 s cycle; each half cycle lifts a foot 0.45 = one bolt), the root rising in step with it so
  // the planted foot stays on its bolt (left foot planted at clip 0.17 on the even bolts, right at 0.40 on the odd ones)
  const CC = E.CLIPS && E.CLIPS.climb, CLEN = CC ? CC.len : 0.4583;
  const T_CLIMB = atAbs([29, 'climbed']) - 0.12;                        // he starts up as "climbed" is said
  const RATE = 1.2;                                                       // clip seconds per story second
  const TOPY = BOLT0 + (NB - 1) * PITCH;                                  // the top bolt (6.75)
  const climbX = T => -0.059 + (T - T_CLIMB) * RATE;                      // clip phase (root y 0 at -0.059: right foot on the ground)
  const climbY = x => clamp(0.45 + (x - 0.17) / CLEN * 0.9, 0, TOPY);
  const T_TOP = T_CLIMB + ((TOPY - 0.45) / 0.9 * CLEN + 0.17 + 0.059) / RATE;  // the root reaches the top bolt
  const T_S1 = T_TOP + 0.05, T_S2 = T_S1 + 0.42, T_ON = T_S2 + 0.42;      // sidestep west, step north, standing on the board
  const ONBOARD = v3(STAND.x, BOARD, STAND.z);
  // the yell (dg_scream on the three bursts, a pump of the torso on each), the right hand up on the pole, the left by his mouth
  const YELL = [[30, 'mia'], [30, 'cry'], [30, 'rain']].map(a => atAbs(a));
  const T_YELL0 = atAbs([30, 'mia']) - 0.12, T_YELL1 = atAbs([30, 'rain']) + 0.55;
  function danPole(T, o = {}) {
    const t = T - T_CLIMB;
    if (T < T_TOP) {   // on the bolts (or at the foot of the pole, hands on it, before the first step)
      const x = Math.max(climbX(T), -0.059), y = T < T_CLIMB ? 0 : climbY(x);
      put('dan', F(CLIMB.x, y, CLIMB.z), 0, { t: T, calm: true, face: o.face || 'f_c_brave', act: [[T - 1, 'climb', { off: x - 1, sync: true }]] });
      return;
    }
    if (T < T_ON) {    // off the top bolt: a sidestep west (arc up onto the board), then a step north onto its middle
      const a = F(CLIMB.x, TOPY, CLIMB.z), b = F(STAND1.x, BOARD, STAND1.z), c = F(STAND.x, BOARD, STAND.z);
      const k1 = ease(clamp((T - T_S1) / (T_S2 - T_S1))), k2 = ease(clamp((T - T_S2) / (T_ON - T_S2)));
      const p = T < T_S2 ? a.clone().lerp(b, k1).add(v3(0, Math.sin(PI * k1) * 0.16, 0)) : b.clone().lerp(c, k2);
      const dist = T < T_S2 ? 1.1 * k1 : 1.1 + 0.82 * k2;
      put('dan', p, 0, { t: T, calm: true, face: 'f_c_brave', walk: T * 9, dist: dist / CH.dan.sc * CH.dan.sc, amp: 0.6 });
      setRot('dan', 'ArmR', 1.9 - 0.6 * k2, 0, 0.35, 1 - k2 * 0.3);
      return;
    }
    // standing on the board, facing north over the corn
    const yk = sm(T_YELL0 - 0.35, T_YELL0, T) * (1 - sm(T_YELL1, T_YELL1 + 0.5, T));
    let pump = 0; for (const y of YELL) pump += Math.exp(-Math.max(0, T - y) * 6) * (T > y - 0.05 ? 1 : 0);
    const face = o.face || (yk > 0.5 ? 'f_c_scream' : T > T_YELL1 + 0.3 ? 'f_c_worried' : 'f_c_brave');
    put('dan', ONBOARD.clone().add(O), o.ry ?? 0, { t: T, calm: true, face, headX: -0.05 * yk });
    groundTo('dan', BOARD);
    // the right hand up on the pole beside his head (holding on), the left cupped by his mouth for the yell
    reachTo('dan', 'ArmR', F(PO.x - PR - 0.02, 9.35, PO.z - 0.12), 0.95);
    if (o.point) { reachTo('dan', 'ArmL', F(CLR.x, 3.5, CLR.z), o.point); }
    else { setRot('dan', 'ArmL', 2.85 * yk + 0.1 * (1 - yk), 0.0, (-0.3 + 0.18 * Math.sin(T * 9)) * yk - 0.05, 1); }
    addRot('dan', 'Torso', -0.12 * yk - 0.05 * Math.min(1, pump));
  }

  // ================================================================================================ the clearing
  const MIA_C = F(CLR.x, 0, CLR.z);                       // Mia sits here, facing south (the row mouth)
  const RY_MIA = PI;                                      // facing +Z
  const MOUTH = F(CLR.x, 0, CLR.z + 3.3);                 // where the row comes in
  const UMB_GROUND = F(CLR.x + 1.35, 0, CLR.z - 0.55);    // the closed umbrella on the ground by her hip
  // Mia's cloud in the clearing: never below 2.7 (over the corn tops)
  const FAR_K = 2.4;   // seen from the stack (60 away) and from the run: the cloud reads at this size; 0.6-0.8 over her in the clearing
  const miaCloudAt = (k, o = {}) => { const p = CH.mia.g.position, top = headTop('mia');
    return CL.mia.set({ x: p.x + (o.dx || 0) - 0.05 * Math.sin(E.T * 0.8), z: p.z + (o.dz || 0), base: Math.max(k > 1.2 ? 4.4 : 2.7, top + 1.1), k, rainK: o.rain ?? 1,
      floor: o.floor || anyFloor(bodyFloor('mia', 0), o.extra || (() => -1)), pud: o.pud === false ? null : [p.x, p.z + 0.15, o.pr ?? 0.85, 0.014] }); };
  const danCloudAt = (k, o = {}) => { const p = CH.dan.g.position, top = headTop('dan');
    return CL.dan.set({ x: p.x + (o.dx || 0) + 0.05 * Math.sin(E.T * 0.7), z: p.z + (o.dz || 0), base: Math.max(2.7, top + 1.1), k, rainK: o.rain ?? 1,
      floor: o.floor || anyFloor(bodyFloor('dan', 0), o.extra || (() => -1)), pud: o.pud ? [p.x + (o.pdx || 0), p.z + (o.pdz || 0), o.pud, 0.05] : null }); };
  // Daniel kneeling (R6: legs back, hips low), facing ry; his arms round her (hug 0..1)
  function danKneel(p, ry, t, o = {}) {
    put('dan', p, ry, { t, calm: true, face: o.face || 'f_c_sad', headX: o.headX || 0 });
    setRot('dan', 'LegL', -1.05, 0, -0.1); setRot('dan', 'LegR', -1.05, 0, 0.1);
    groundTo('dan', 0, ['LegL', 'LegR']);
    const h = o.hug ?? 1; setRot('dan', 'ArmL', 1.35, 0, 0.55, h); setRot('dan', 'ArmR', 1.35, 0, -0.55, h);
    if (o.lift) addRot('dan', 'Head', -0.35 * o.lift);
  }
  // Mia standing in the hug (arms up round his neck), or getting up (up 0..1 from sitting)
  function miaHugStand(p, ry, t, o = {}) {
    const ch = put('mia', p, ry, { t, calm: true, face: o.face || 'f_c_cry', headX: o.headX || 0 }); if (!ch) return;
    const h = o.hug ?? 1; setRot('mia', 'ArmL', 2.05, 0, 0.5, h); setRot('mia', 'ArmR', 2.05, 0, -0.5, h);
    if (o.lean) addRot('mia', 'Torso', o.lean);
    if (o.look) addRot('mia', 'Head', -0.55 * o.look);
    groundTo('mia', 0);
  }
  function miaGetUp(p, ry, t, up, o = {}) {   // sitting -> standing: the legs swing down under her as the hips rise
    if (up <= 0) return sitGround('mia', p, ry, { t, face: o.face, headX: o.headX });
    const ch = put('mia', p, ry, { t, calm: true, face: o.face, headX: o.headX || 0 }); const th = PI / 2 * (1 - up);
    setRot('mia', 'LegL', th, 0, -0.05); setRot('mia', 'LegR', th, 0, 0.05); addRot('mia', 'Torso', -0.45 * Math.sin(PI * up));
    setRot('mia', 'ArmL', 0.6 * (1 - up), 0, -0.1); setRot('mia', 'ArmR', 0.6 * (1 - up), 0, 0.1);
    groundTo('mia', 0, ['LegL', 'LegR', 'Torso']);
    return ch;
  }

  // ================================================================================================ shots
  const shots = {}, W = (w, n = 0, fb = 0.5) => wd(w, n, fb);
  const MIA_TW = v3(4.3, 0, 63.0), RY_TW = PI / 2;      // act2 13: the kerb on the east sidewalk, facing the street (-X)

  // 26 "Then I remembered her knee. She wasn't not scared."
  shots[26] = (u, t) => {
    if (tagIs('knee')) {   // the memory (a callback to 12-13): the kerb, the bike down, the scraped knee, the bitten lip, no cloud
      look(LMEM, MIA_TW); CUR.memory = true; show(ON, PROPS);
      const tK = W('knee'), sh = t < tK + 0.35 ? (Math.floor(t * 10) % 2 ? 'f_c_brave' : 'f_c_worried') : 'f_c_brave';
      sitGround('mia', MIA_TW, RY_TW, { t, face: sh, shoulders: 0.06, headX: 0.08 });
      setRot('mia', 'ArmL', 0.75, 0, 0.12); setRot('mia', 'ArmR', 0.75, 0, -0.12);
      if (scrape) show(scrape);
      if (bikeDown) { bikeDown.position.set(MIA_TW.x + 1.4, 0, MIA_TW.z + 1.3); bikeDown.rotation.set(0, 0.5, 0); }
    } else {               // the fair, pink: Daniel on the stack; his eyes widen on "not"
      fairBase(LPINK, F(10, 0, 0));
      const tN = W('not');
      stack(t, { shade: 0.3, danFace: t > tN - 0.05 ? 'f_c_shock' : 'f_c_worried', danPose: () => { if (t > tN - 0.05) addRot('dan', 'Head', -0.1 * sm(tN - 0.05, tN + 0.2, t)); } });
    }
    cam();
  };
  // 27 "She was being brave because I told her to." Mia alone in the clearing, holding it in; clear pink sky over the corn
  shots[27] = (u, t) => {
    fairBase(LPINK, MIA_C);
    const ch = sitGround('mia', MIA_C, RY_MIA + 0.35, { t, face: Math.floor(t * 4) % 3 === 0 ? 'f_c_worried' : 'f_c_brave', hug: true, shoulders: 0.08 + 0.02 * Math.sin(t * 19), headX: 0.06 });
    if (ch) huggedClosed(UMB.miaC, 'mia');
    cam();
  };
  // 28 "There was no cloud because of me." Daniel sits down on tier 3's front edge, head down; the others search on behind him
  shots[28] = (u, t) => {
    fairBase(LPINK, F(10, 0, 0));
    const tB = W('because'), dn = sm(0.0, 0.55, t);
    stack(t, { noDan: true, shade: 0.5 });
    const p = F(10.0, 2.4, 0.3);
    const ch = put('dan', p, PI, { t, sit: true, calm: true, face: t > tB ? 'f_c_sad' : 'f_c_worried' });
    setRot('dan', 'LegL', 1.15, 0, -0.06); setRot('dan', 'LegR', 1.15, 0, 0.06);
    setRot('dan', 'ArmL', 0.75, 0, -0.04); setRot('dan', 'ArmR', 0.75, 0, 0.04);     // hands on his knees
    addRot('dan', 'Torso', 0.2 * dn); addRot('dan', 'Head', 0.12 + 0.28 * sm(tB - 0.1, tB + 0.6, t));
    groundTo('dan', 2.4, ['Torso']);
    cam();
  };
  // 29 "I climbed the scarecrow pole, the highest thing in the field." the climb, bolt by bolt
  shots[29] = (u, t) => {
    fairBase(LPINK, F(PO.x, 4, PO.z));
    stack(t, { noDan: true, shade: 0, face: 'worried' });
    danPole(E.T);
    cam();
  };
  // 30 "I yelled as loud as I could. 'MIA! YOU'RE ALLOWED TO CRY! IT'S OKAY TO RAIN!'"
  shots[30] = (u, t) => {
    fairBase(LPINK, F(PO.x, 7, PO.z));
    stack(t, { noDan: true, shade: 0, face: 'worried' });
    danPole(E.T);
    cam();
  };
  // 31 "For a second, nothing." very wide; everyone frozen, the corn still
  let still31 = null;
  shots[31] = (u, t) => {
    if (still31 === null) still31 = atAbs([31, 'for']);
    fairBase(LPINK, F(10, 0, -4), { still: still31 });
    stack(t, { noDan: true, shade: 0, freeze: true, face: 'worried' });
    danPole(E.T, { face: 'f_c_worried' });
    cam();
  };
  // 32 "Then, way off left, a tiny gray cloud popped up over the corn."
  shots[32] = (u, t) => {
    fairBase(LPINK, F(-10, 0, -20));
    const tP = W('popped'), pk = clamp((t - tP + 0.02) / 0.25);             // the pop: 0.25 s with an overshoot
    const pt = spr(t - tP - 0.18, 3.25, 0.7);
    stack(t, { noDan: true, shade: 0, point: Math.max(0, Math.min(1, pt)), face: t > tP + 0.15 ? 'f_c_gasp' : 'worried' });
    danPole(E.T, { point: t > tP + 0.25 ? Math.min(1, spr(t - tP - 0.25, 3.25, 0.7)) : 0, face: t > tP + 0.2 ? 'f_c_gasp' : 'f_c_worried' });
    sitGround('mia', MIA_C, RY_MIA + 0.35, { t, face: 'f_c_wail', hug: true, shoulders: 0.1 });
    if (CH.mia) huggedClosed(UMB.miaC, 'mia');
    if (pk > 0) { const kk = pk < 1 ? ease(pk) * (1 + 0.35 * Math.sin(PI * pk)) : 1; miaCloudAt(FAR_K * kk, { pud: false, rain: clamp((t - tP - 0.1) / 0.3) }); }
    cam();
  };
  // 33 "We ran straight to it." in the run row, behind the four of them; the cloud over the corn ahead
  const RUNA = F(-8, 0, -22), RUNB = F(-34, 0, -27);
  shots[33] = (u, t, d) => {
    fairBase(LPINK, F(-20, 0, -25));
    const sp = 6.2, L0 = Math.hypot(RUNB.x - RUNA.x, RUNB.z - RUNA.z), dir = RUNB.clone().sub(RUNA).normalize();
    const runner = (id, lead, side) => { if (!id || !CH[id]) return; const s = clamp(2.2 + lead + sp * t, 0, L0); const p = RUNA.clone().addScaledVector(dir, s).add(v3(-dir.z * side, 0, dir.x * side));
      put(id, p, face2(RUNA, RUNB) + PI, { t, walk: t * 13, dist: s, run: true, amp: 1, face: 'f_c_worried' }); };
    runner('dan', 4.8, 0.0); runner(KY, 3.3, 0.48); runner('dad', 1.7, -0.45); runner('mom', 0.1, 0.3);
    sitGround('mia', MIA_C, RY_MIA, { t, face: 'f_c_wail', hug: true });
    miaCloudAt(FAR_K, { rain: 1 });
    cam();
  };
  // 34 "She was under it, soaked and sobbing. 'I was being brave, Danny.'" the clearing; he bursts in and stops 1.2 from her
  const DAN_STOP = F(CLR.x + 0.45, 0, CLR.z + 1.3);
  shots[34] = (u, t) => {
    fairBase(LPINK, MIA_C); soakT = E.T;
    const tS = W('soaked'), tI = W('i'), arr = clamp((t + 0.25) / 1.05);
    const sob = t < tI ? 'f_c_wail' : 'f_c_tears';
    sitGround('mia', MIA_C, RY_MIA, { t, face: sob, shoulders: 0.06 + 0.03 * Math.sin(t * 17), headX: t > tI ? -0.12 : 0.05, lookAt: t > tI ? headC('dan') : null, lookW: 0.35 });
    lieClosed(UMB.miaC, UMB_GROUND, 0.3);
    const a = MOUTH.clone().add(v3(0, 0, 1.2));
    if (arr < 1) put('dan', a.clone().lerp(DAN_STOP, ease(arr)), 0, { t, walk: t * 12, dist: 4.6 * ease(arr), run: arr < 0.8, amp: arr < 0.8 ? 1 : 0.75, face: 'f_c_shock' });
    else put('dan', DAN_STOP, 0, { t, calm: true, face: t > tS + 0.2 ? 'f_c_sad' : 'f_c_shock', headX: 0.03 });
    miaCloudAt(0.78, { rain: 1 });
    cam();
  };
  // 35 "I hugged her. 'You don't have to be brave for me.'" she gets up, he kneels and hugs her inside her rain
  const HUG_M = F(CLR.x, 0, CLR.z - 0.05), HUG_D = F(CLR.x + 0.05, 0, CLR.z + 0.4);
  shots[35] = (u, t) => {
    fairBase(LPINK, MIA_C); soakT = E.T;
    const tH = W('hugged'), up = ease(clamp((t - tH + 0.3) / 0.5)), hk = ease(clamp((t - tH - 0.05) / 0.35));
    lieClosed(UMB.miaC, UMB_GROUND, 0.3);
    if (up < 1) miaGetUp(MIA_C.clone().lerp(HUG_M, up), RY_MIA, t, up, { face: 'f_c_tears' });
    else miaHugStand(HUG_M, RY_MIA, t, { face: 'f_c_cry', hug: hk });
    // Daniel: from standing 1.25 away, down to his knees in front of her
    const dk = ease(clamp((t - tH + 0.1) / 0.45));
    if (dk < 0.02) put('dan', DAN_STOP, 0, { t, calm: true, face: 'f_c_sad', headX: 0.12 });
    else danKneel(DAN_STOP.clone().lerp(HUG_D, dk), 0, t, { hug: hk, face: t > W('you') ? 'f_c_tears' : 'f_c_sad', headX: 0.08 });
    miaCloudAt(0.72, { rain: 1, extra: bodyFloor('dan', 0) });
    cam();
  };
  // 36 "And for the first time since I was five, a cloud opened over me." his cloud forms; Mia leans back and looks up at it
  shots[36] = (u, t) => {
    fairBase(LPINK, MIA_C); soakT = E.T;
    const tA = W('a'), tO = W('opened'), lift = sm(0.4, 0.9, t), back = sm(tA + 0.2, tA + 0.9, t);
    lieClosed(UMB.miaC, UMB_GROUND, 0.3);
    miaHugStand(HUG_M.clone().add(v3(0, 0, -0.3 * back)), RY_MIA, t, { face: t > tO + 0.4 ? 'f_c_cry_smile' : t > tA + 0.3 ? 'f_c_gasp' : 'f_c_cry', hug: 1 - 0.75 * back, lean: 0.15 * back, look: back });
    danKneel(HUG_D, 0, t, { hug: 1 - 0.4 * back, face: t > tA ? 'f_c_cry' : 'f_c_tears', lift: lift * (1 - 0.5 * back) + back * 0.6 });
    const dk = clamp((t - tA - 0.05) / 0.9);
    miaCloudAt(0.72 - 0.16 * back, { rain: 1, dz: -0.55 * back, extra: bodyFloor('dan', 0) });
    if (dk > 0) danCloudAt((dk < 1 ? ease(dk) * (1 + 0.12 * Math.sin(PI * dk)) : 1) * 0.66, { rain: clamp((t - tO + 0.1) / 0.4), dz: 0.55 * back, extra: bodyFloor('mia', 0) });
    cam();
  };
  // 37 "Dad says it rained there for an hour. Two little clouds, side by side." high wide; the family at the clearing's edge
  shots[37] = (u, t) => {
    fairBase(LPINK, MIA_C); soakT = E.T;
    lieClosed(UMB.miaC, F(CLR.x + 2.5, 0, CLR.z - 1.3), 0.9);   // (glitch hunt) was under Daniel's legs
    // the two of them sitting side by side in the rain (an hour), each under a cloud
    sitGround('mia', F(CLR.x - 0.9, 0, CLR.z - 0.2), RY_MIA, { t, face: 'f_c_cry_smile', headX: -0.05 });
    const dp = F(CLR.x + 0.9, 0, CLR.z - 0.2);
    put('dan', dp, PI, { t, sit: true, calm: true, face: 'f_c_cry_smile' }); setRot('dan', 'LegL', PI / 2, 0, -0.05); setRot('dan', 'LegR', PI / 2, 0, 0.05);
    setRot('dan', 'ArmL', 0.9, 0, -0.08); setRot('dan', 'ArmR', 0.9, 0, 0.08); groundTo('dan', 0, ['LegL', 'LegR', 'Torso']);
    miaCloudAt(0.62, { rain: 1, pr: 0.9 }); danCloudAt(0.66, { rain: 1, pud: 0.7 });
    // the family arriving at the row mouth: Dad's arm round Mom, Kyle beside them
    // (at the clearing's west edge, watching the two of them, Mom close at Dad's side)
    const fam = (id, x, z) => { const p = F(CLR.x + x, 0, CLR.z + z); put(id, p, face2(p, F(CLR.x, 0, CLR.z)) + PI, { t, calm: true, face: id === KY ? 'happy' : 'f_c_cry_smile' }); };
    fam('dad', -3.35, 0.95); fam('mom', -3.0, 2.35);
    if (KY) fam(KY, -2.9, -1.0);
    cam();
  };
  // 38 "People still call her Rainy Mia. Now they call me Rainy Danny too." the next day, the west sidewalk
  const TW0 = v3(-4.05, 0, 72.0);
  shots[38] = (u, t) => {
    look(LTOWN, v3(-4, 0, 76)); show(ON, PROPS);
    const T = E.T, t0 = atAbs([38]) - 0.05, tRD = atAbs([38, 'danny']) - 0.36;      // "Rainy Danny": "Rainy" is 0.36 before "Danny"
    const tStop = tRD + 0.15, sp = 1.25;
    const walked = Math.min(T, tStop) - t0, stopK = sm(tStop - 0.1, tStop + 0.35, T);
    const mp = TW0.clone().add(v3(0, 0, sp * walked));
    const mia = mp.clone().add(v3(-0.5, 0, 0)), dan = mp.clone().add(v3(0.5, 0, 0));
    if (T < tStop) { put('mia', mia, PI, { t: T, walk: T * 9, dist: sp * walked / scOf('mia'), amp: 0.7, face: 'f_c_happy' }); put('dan', dan, PI, { t: T, walk: T * 9, dist: sp * walked, amp: 0.7, face: 'f_c_happy' }); }
    else {
      put('mia', mia, PI - 0.3 * stopK, { t: T, calm: true, face: 'f_c_happy', lookAt: headC('dan'), lookW: 0.5 * stopK });
      put('dan', dan, PI - 0.5 * stopK, { t: T, calm: true, face: T > tStop + 0.3 ? 'f_c_grin' : 'f_c_happy' });
      const sk = sm(tStop + 0.15, tStop + 0.5, T) * (1 - sm(tStop + 1.25, tStop + 1.65, T));
      setRot('dan', 'ArmL', 0.35 * sk, 0, -0.5 * sk); addRot('dan', 'Head', 0, 0, 0.13 * sk);   // the shrug (his right hand keeps the umbrella)
    }
    // her open duck umbrella and her happy drizzle; his matching one furled in his right hand
    setRot('mia', 'ArmR', 1.45, 0, 0.42);
    const rim = headTop('mia') + 0.22, U = holdOpen(UMB.mia, 'mia', 'R', rim, 0.74);
    CL.mia38.set({ x: U.cx - 0.03 * Math.sin(T), z: U.cz, base: U.top + 0.55, k: 0.55, rainK: 0.45, floor: anyFloor(U.floor, () => 0), drips: U.drips });
    setRot('dan', 'ArmR', 0.15, 0, 0.06); holdClosed(UMB.dan, 'dan', 'R');
    // the passing kid: comes the other way on the kerb side, level with Daniel on "Rainy Danny", turns his head and points at him
    if (KID && T > tRD - 1.8) { const zD = TW0.z + sp * (tStop - t0), kz = zD - 2.0 * (T - tRD) + 0.1, kp = v3(-1.95, 0, kz);
      const pk = sm(tRD - 0.3, tRD + 0.05, T) * (1 - sm(tRD + 1.0, tRD + 1.4, T));
      put(KID, kp, 0, { t: T, walk: T * 10, dist: 2.0 * (T - tRD + 1.8) / scOf(KID), amp: 0.8, face: pk > 0.3 ? 'f_c_grin' : 'happy', lookAt: headC('dan'), lookW: 0.85 * pk });
      if (pk > 0.01) reachTo(KID, 'ArmR', headC('dan'), pk); }
    cam();
  };

  // ================================================================================================ the cut (sub-shots)
  const L = (x, y, z) => [x, y, z];
  const sub = {
    26: [{ tag: 'knee', L: L(MIA_TW.x - 0.15, 0.62, MIA_TW.z), a: -62, e: 14, head: 0.075, hm: 0.38, ease: 'out',
      beats: [B.orbit('knee', -32, { dur: 0.75, lead: -0.1 })] },
      { at: 'she', tag: 'stackA', fr: 'A2F', L: L(10, 4.15, 0), a: 168, e: 2, head: 0.095, ease: 'inOut', dis: 0.15,
        beats: [B.push('scared', 0.62, 0.7, { lead: -0.25 })] }],
    27: [{ tag: 'alone', fr: 'A2F', L: L(CLR.x, 0.75, CLR.z), a: 2, e: 13, r: 2.9, ease: 'out',
      beats: [B.orbit('brave', 26, { dur: 0.75 }), B.push('told', 0.72, 0.7)] }],
    28: [{ tag: 'sit', fr: 'A2F', L: L(10, 3.55, 0.45), a: 14, e: -6, head: 0.085, ease: 'inOut',
      beats: [B.orbit('cloud', -20, { dur: 0.75 }), B.push('me', 0.68, 0.7, { lead: -0.1 })] }],
    29: [{ tag: 'climb', fr: 'A2F', P: L(23.5, 1.7, 8.2), trk: ['dan', [0, 1.0, 0], 1], L: L(0, 0, 0), ease: 'inOut', drift: 0.12,
      beats: [B.crane('scarecrow', 10, { dur: 0.75 }), B.orbit('highest', -22, { dur: 0.75 })] }],
    30: [{ tag: 'step', fr: 'A2F', L: L(STAND.x + 0.3, 8.0, STAND.z), a: -62, e: -16, r: 5.2, ease: 'out',
      beats: [B.orbit('loud', 18, { dur: 0.75 }), B.push('could', 0.8, 0.6)] },
      { at: 'mia', tag: 'yell', fr: 'A2F', L: L(STAND.x, 8.75, STAND.z), a: -152, e: -6, head: 0.075, ease: 'out',
        beats: [B.crashIn('mia', 0.45, { lead: -0.06 }), B.pullOut('cry', 2.3, 14, { dur: 0.65 })] },
      { at: "it's", tag: 'over', fr: 'A2F', P: L(STAND.x - 0.85, 10.4, STAND.z + 3.7), L: L(STAND.x - 2.0, 6.6, STAND.z - 10), ease: 'out', drift: 0.08,
        beats: [B.push('rain', 0.9, 0.6, { lead: -0.1 })] }],   // (glitch hunt) the old 0.84 push from 3.4 behind went through his raised arm
    31: [{ tag: 'nothing', fr: 'A2F', P: L(-3.0, 8.5, 21.5), P1: L(-2.2, 8.9, 20.2), L: L(12.5, 4.4, -1.0), ease: 'inOut', drift: { v: 0.07, mode: 'wander' } }],
    32: [{ tag: 'look', fr: 'A2F', P: L(STAND.x - 0.7, 9.8, STAND.z + 2.6), L: L(STAND.x + 1.5, 7.2, STAND.z - 12), ease: 'inOut', drift: 0.12,
      beats: [B.whipTo('left', L(CLR.x, 7.5, CLR.z), { dur: 0.7, lead: -0.08 })] },
      { at: 'popped', tag: 'pop', fr: 'A2F', P: L(CLR.x + 6.5, 6.0, CLR.z + 15), L: L(CLR.x, 5.0, CLR.z), ease: 'out', drift: 0.1, shakeAt: 'popped', thump: 1.4,
        beats: [B.crashIn('corn', 0.55, { lead: -0.12, dur: 0.45 })] }],
    33: [{ tag: 'run', fr: 'A2F', trk: ['dan', [0, 1.3, 0], 1], L: L(0, 0, 0), a: -110, e: 15, r: 4.8, ease: 'inOut', drift: 0.1,
      beats: [B.crane('straight', -8, { dur: 0.7 }), B.push('it', 0.8, 0.5)] }],
    34: [{ tag: 'found', fr: 'A2F', L: L(CLR.x + 0.2, 0.85, CLR.z + 0.4), a: -38, e: 15, r: 3.3, ease: 'out', drift: 0.06,
      beats: [B.push('sobbing', 0.85, 0.7), B.orbit('i', 16, { dur: 0.75, lead: -0.05 }), B.push('danny', 0.88, 0.6)] }],
    35: [{ tag: 'hug', fr: 'A2F', L: L(CLR.x, 1.15, CLR.z + 0.2), a: 66, e: 6, r: 3.3, ease: 'inOut',
      beats: [B.orbit('hugged', 22, { dur: 0.75 }), B.push('brave', 0.75, 0.7)] }],
    36: [{ tag: 'open', fr: 'A2F', L: L(CLR.x, 1.3, CLR.z + 0.2), a: 100, e: 4, r: 3.4, ease: 'inOut',
      beats: [B.orbit('since', -18, { dur: 0.75 }), { at: 'cloud', dur: 0.8, ease: 'inOut', lookTo: L(CLR.x, 2.75, CLR.z + 0.1) }, B.pullOut('over', 1.45, 12, { dur: 0.8 })] }],
    37: [{ tag: 'two', fr: 'A2F', P: L(CLR.x + 3.6, 7.4, CLR.z + 8.0), P1: L(CLR.x + 3.0, 6.6, CLR.z + 6.9), L: L(CLR.x - 0.9, 1.9, CLR.z + 0.4), ease: 'inOut', dis: 0.18,
      beats: [B.orbit('two', -20, { dur: 0.8 }), B.crane('side', 7, { dur: 0.75 })] }],
    38: [{ tag: 'street', trk: ['mia', [0.5, 1.0, 0], 1], L: L(0, 0, 0), a: -6, e: 5, r: 3.6, ease: 'inOut',
      beats: [B.orbit('rainy', 20, { dur: 0.75 })] },
      { at: 'now', tag: 'danny', trk: ['dan', [0.05, 1.0, 0], 1], L: L(0, 0, 0), a: -10, e: 5, r: 3.8, ease: 'out',
        beats: [B.orbit('danny', -16, { dur: 0.75 }), B.pullOut('too', 1.6, 10, { dur: 0.8, lead: 0.15 })] }],
  };

  return { lines: [A0, A1], shots, sub, events() {} };
}
