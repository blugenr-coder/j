// s14 "Never Climb the Mountain" - THE WORLD LAYOUT (web/story/m14/world14.js). Design part, BLOCKOUT r1.
// One continuous world so the acts can run between the places (docs/STAGING.md "World layout"). Units: scene units (the R6 adults
// are ~2.1 tall). North = -Z (the mountain), the town is round the origin, the family home closes the main street at the south.
//
//   THE MOUNTAIN     MAP.Mtn (0, 0, -240): a volcano, base radius 175 (its foot crosses the town's north edge at z ~ -65), rim r 20
//                    at y 138, the LAVA POOL at y 131 (r 15). SET.mtnY(x, z) = the slope height (feet on the mountain). Two gullies:
//                    the OLD one (SW, 50 years ago, toward the burned west half) and the SOUTH one (the eruption's river, straight
//                    down to the main street). Dark basalt, a red rim lit by the lava, scrub at the foot.
//   THE TOWN         the main street x -4..4 from z -58 (the mountain foot / the path gate) to z 24 (our house). WEST of the street
//                    (x < -5) = THE BURNED HALF (charred black houses, scorched ground, the MELTED SWING SET at MAP.Swing); EAST =
//                    the living half (lit windows, lanterns); the BAKERY on the east side at MAP.Bakery (OVEN BROKEN sign).
//   THE HOME         MAP.Home (0, 0, 32), t12_home x1.2 facing -Z (north, up the street at the mountain): front wall z ~29.2, the
//                    stoop to z ~28.5, MAP.HomeDoor (0, 0, 28.2) = one step in front of the door; MAP.LavaStop (0, 0, 27.4) = where the
//                    lava front stops ("one step from our front door"). The interior (bedroom: Daniel's + Mia's beds, Mom's window)
//                    is a separate room set (s13's home13 approach: far from the town at MAP.Bedroom (300, 0, 0)).
//   THE PATH         SET.path.at(u) (u 0..1: the TURN BACK sign at the foot (6, 0, -64) -> switchbacks up the SE face -> the rim
//                    at MAP.Rim = SET.onRim(0.55, 21.2)); MAP.TurnBack; the rocks glow hotter with u (emissive cracks).
//   THE SUMMIT       MAP.Rim (Daniel arrives), MAP.Edge (Mia's ledge: the south-west lip, it cracks), MAP.DragonPool (Dad stands IN the
//                    lava: feet at MAP.DragonPool + (0, -1.5, 0), MAP.DragonPool = (0, 131, -238)).
//   THE LAVA ROUTE   SET.lavaRoute = CatmullRom points crater notch (0, ~136, -219) -> the south gully -> the foot (0, 0, -60) -> the
//                    street -> MAP.LavaStop. SET.lavaRiver.set(front 0..1) shows the river up to front (the eruption part drives it).
import { lavaMat, lavaBubbles, lavaAll } from './lava14.js';
import { props14 } from './props14.js';     // sets r1: bread, steam, clock, footprints, hot rocks, dead trees
import { town14 } from './town14.js';       // sets r1: the burned half, the living half, the bakery
import { home14 } from './home14.js';       // sets r1: the bedroom (window on the mountain), the kitchen, Mom's window
import { erupt14 } from './erupt14.js';     // sets r1: the eruption + river rig, the flashback river, Mia's cracking ledge
import { MTN_ASSETS, mtnDetail, mountain14 } from './mountain14.js';   // (volcano redo, REDO_LOG) terraces, slope shader, rocks, path, signs
import { crater14 } from './crater14.js';   // (volcano redo) the broken rim crags, the inner wall, wisps + plume
import { sky14 } from './sky14.js';         // (volcano redo) the painted night / volcano / sunrise domes, the moon
// the GLBs the sets need beyond sets.js's list (sets.js spreads this into ASSETS)
export const ASSETS14 = ['gd_upstairs', 'bed', 'gd_pillow', 'gd_duvet', 'nightstand', 'in_lamp_table', 'gd_nightlight', 'in_rug', 'in_wardrobe',
  'in_bookshelf_full', 'in_toy_box', 'gd_plush_bear', 'gd_plush_bunny', 'in_poster', 'cw_kitchen_room', 'bt2_kitchen_counter', 'cw_fridge',
  'in_plant_pot', 'ho_clock_wall', 'bt2_kitchen_table', 'cw_kitchen_chair', 'st_lamp_classic', ...MTN_ASSETS];

export function buildWorld14(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.92, ...o });
  const W = new THREE.Group(); W.name = 'world14'; world.add(W);
  const H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };

  // ============================================================================================ THE MOUNTAIN (height field)
  const MC = MAP.Mtn = v3(0, 0, -240), RR = 20, HR = 138, RB = 175, LAVA_Y = 131, RP = 15;
  // value noise in angle (periodic) for the ridges
  const n1 = (a, f, s) => { const x = a / (2 * PI) * f, i = Math.floor(x), u = x - i, w = u * u * (3 - 2 * u); return H(((i % f) + f) % f, s) * (1 - w) + H((((i + 1) % f) + f) % f, s) * w; };
  const ang = (x, z) => Math.atan2(x - MC.x, z - MC.z);         // 0 = toward +Z (the town)
  const mtnD = mtnDetail(E, { MC, RR, RB, HR, n1 }); ST.mtnPathD = mtnD.pathD; ST.mtnN1 = n1;   // (volcano redo) the terraces
  const gully = (a, a0, wdt) => { let d = a - a0; d = Math.atan2(Math.sin(d), Math.cos(d)); return Math.exp(-(d * d) / (wdt * wdt)); };
  function mtnH(x, z) {
    const r = Math.hypot(x - MC.x, z - MC.z), a = ang(x, z);
    if (r < RR) return LAVA_Y - 2 + (HR - LAVA_Y + 2) * sm(RP - 2, RR, r) + ((n1(ang(x, z), 17, 4) - 0.5) * 4 + (n1(ang(x, z), 41, 6) - 0.5) * 2) * sm(RP, RR, r) * sm(RR + 0.01, RR - 3, r);
    const u = (r - RR) / (RB - RR);
    if (u >= 1) return 0;
    let h = HR * Math.pow(1 - u, 1.55);
    const ridge = (n1(a, 9, 3) - 0.5) * 16 + (n1(a, 23, 5) - 0.5) * 8 + (n1(a, 51, 7) - 0.5) * 3.5 + (n1(a, 97, 8) - 0.5) * 1.5;
    h += ridge * Math.sin(Math.min(1, u * 1.4) * PI) * 1.0;
    h -= 7 * gully(a, 0, 0.09) * Math.sin(Math.min(1, u * 1.2) * PI * 0.92);           // the south gully (the river)
    h -= 6 * gully(a, -0.55, 0.1) * Math.sin(Math.min(1, u * 1.2) * PI * 0.92);        // the old SW gully (50 years ago)
    h -= 4.5 * gully(a, 0, 0.06) * (1 - sm(0, 0.12, u)) * 0;                           // (the rim notch: below)
    if (u < 0.08) h -= 5 * gully(a, 0, 0.07) * (1 - u / 0.08);                          // the rim notch the lava spills through
    h = mtnD(x, z, h, u, a);   // (volcano redo) ledge tiers
    return Math.max(0, h * sm(1, 0.9, u) + 0 * u);
  }
  // the engine ground (sets.js setGround): the slope, and the home's front stoop (deck top 0.36 at x -1.38..1.38, z 28.56..29.3) so
  // feet put on MAP.Porch stand on the boards
  SET.mtnY = (x, z) => (Math.abs(x) < 1.38 && z > 28.56 && z < 29.32 ? 0.36 : mtnH(x, z));
  SET.slopeY = mtnH;
  {
    const NA = 220, rings = [];
    for (let r = 0; r <= RP - 3; r += 4) rings.push(r);
    for (let r = RP - 2; r < RR + 6; r += 0.8) rings.push(r);
    for (let r = RR + 6; r < RB + 2; r += r < 70 ? 2.2 : 4) rings.push(r);
    rings.push(RB + 2);
    const pos = [], col = [], idx = [], uvq = [];
    const cR = new THREE.Color(0x3b3533), cT = new THREE.Color(0x1c1716), cG = new THREE.Color(0x34402c), cH = new THREE.Color(0x8a2a14), c = new THREE.Color();
    rings.forEach((r, ri) => { for (let k = 0; k <= NA; k++) { const a = k / NA * 2 * PI; const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, y = mtnH(x, z);
      pos.push(x, y, z); uvq.push(x / 9, z / 9);
      const u = (r - RR) / (RB - RR), nn = H(ri * 7 + k, 11);
      c.copy(cR).lerp(cT, sm(0.5, 0.0, u) * 0.7).offsetHSL(0, 0, (nn - 0.5) * 0.05);
      c.lerp(cG, sm(0.6, 0.9, u) * 0.75 * (0.6 + 0.4 * n1(a, 37, 9)));
      c.lerp(cH, sm(0.08, -0.02, u) * 0.3);        // the rim, reddened by the lava light
      c.multiplyScalar(1 - 0.35 * Math.pow(n1(a, 61, 13), 3) * sm(0.05, 0.4, u));      // old lava streaks (darker) down the slopes
      c.lerp(cT, 0.55 * gully(a, -0.55, 0.08) * sm(0.95, 0.2, u));                     // the old SW flow (50 years ago), black
      if (r < RR) c.copy(cT).lerp(cH, 0.3 * sm(RP + 1, RP - 1, r) + 0.12);
      // (review14_0) the inner wall in layered strata (dark / rust bands by height, broken by angle noise): it read as a flat orange cup
      if (r < RR + 1.5) { const band = 0.5 + 0.5 * Math.sin(y * 1.9 + n1(a, 29, 17) * 5); c.multiplyScalar(0.55 + 0.6 * band * (0.6 + 0.4 * n1(a, 73, 19))); }
      col.push(c.r, c.g, c.b); } });
    for (let ri = 0; ri < rings.length - 1; ri++) for (let k = 0; k < NA; k++) { const a = ri * (NA + 1) + k, b = a + NA + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uvq, 2));
    g.setIndex(idx); g.computeVertexNormals();
    // (review14_0) a basalt rock texture (planar XZ, 9 units a tile) multiplied into the vertex colours: the slope read as smooth grey
    // felt next to #12's textured bark / cobbles. Mean ~0.78, so the colour gain 1.28 keeps the slope's luma where it was.
    const rockT = E.canvasTex(512, 512, (g2, w, h) => { g2.fillStyle = '#c4c4c4'; g2.fillRect(0, 0, w, h);
      for (let k = 0; k < 900; k++) { const x = H(k, 901) * w, y = H(k, 902) * h, rr = 3 + 34 * H(k, 903) ** 2.2, l = H(k, 904);
        const v = l < 0.55 ? 120 + 50 * H(k, 905) : 215 + 40 * H(k, 905);
        for (const [ox, oy] of [[0, 0], [w, 0], [-w, 0], [0, h], [0, -h]]) { g2.fillStyle = `rgba(${v},${v},${v},0.33)`; g2.beginPath();
          g2.ellipse(x + ox, y + oy, rr, rr * (0.45 + 0.5 * H(k, 906)), H(k, 907) * 3, 0, 2 * PI); g2.fill(); } }
      g2.lineWidth = 1.6;
      for (let k = 0; k < 90; k++) { let x = H(k, 911) * w, y = H(k, 912) * h; g2.strokeStyle = `rgba(40,40,40,${0.35 + 0.3 * H(k, 913)})`; g2.beginPath(); g2.moveTo(x, y);
        for (let j = 0; j < 6; j++) { x += (H(k * 9 + j, 914) - 0.5) * 46; y += (H(k * 9 + j, 915) - 0.5) * 46; g2.lineTo(x, y); } g2.stroke(); }
      for (let k = 0; k < 2500; k++) { const v = H(k, 921) < 0.5 ? 70 : 245; g2.fillStyle = `rgba(${v},${v},${v},0.5)`; g2.fillRect(H(k, 922) * w, H(k, 923) * h, 2, 2); } });
    rockT.wrapS = rockT.wrapT = THREE.RepeatWrapping; rockT.anisotropy = 8;
    const m = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, roughness: 0.95, flatShading: false, map: rockT }));
    m.material.color.setScalar(1.95); m.name = 'Mountain'; m.receiveShadow = true; m.castShadow = false; W.add(m); SET.mountain = m;
    // boulders on the slopes and the rim (deterministic scatter)
    const bg = new THREE.DodecahedronGeometry(1, 0), bm = M(0x2e2826, { flatShading: true });
    const inst = new THREE.InstancedMesh(bg, bm, 330); const mx = new THREE.Matrix4(), q = new THREE.Quaternion(); let n = 0;
    for (let i = 0; i < 400 && n < 260; i++) { const a = H(i, 21) * 2 * PI, r = RR + 1 + Math.pow(H(i, 22), 1.3) * (RB - RR - 10);
      if (gully(a, 0, 0.12) > 0.4 && r > RR + 4) continue;
      const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, s = 0.8 + H(i, 23) * (r < 50 ? 3.5 : 2.2);
      q.setFromEuler(new THREE.Euler(H(i, 24) * 3, H(i, 25) * 3, 0)); mx.compose(v3(x, mtnH(x, z) + s * 0.3, z), q, v3(s, s * 0.7, s)); inst.setMatrixAt(n++, mx); }
    // the crater's inner wall + rim: a ring of big broken boulders (the bowl reads as rock, not a smooth cup)
    for (let i = 0; i < 120 && n < 330; i++) { const a = i / 120 * 2 * PI + H(i, 31) * 0.05, r = RP + 0.6 + Math.pow(H(i, 32), 1.6) * (RR - RP + 1.5);
      if (gully(a, 0, 0.06) > 0.5) continue;
      const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, s = 1.0 + H(i, 33) * 1.8;
      q.setFromEuler(new THREE.Euler(H(i, 34) * 3, H(i, 35) * 3, 0)); mx.compose(v3(x, mtnH(x, z) + s * 0.2, z), q, v3(s, s * 0.8, s)); inst.setMatrixAt(n++, mx); }
    inst.count = n; inst.receiveShadow = true; W.add(inst);
    // (sets r1) the crater's inner wall: rocks and rubble all round between the pool and the rim (not on the notch, the path top,
    // Mia's ledge), so the bowl reads as broken rock lit by the lava, not a smooth orange cup
    { const im2 = new THREE.InstancedMesh(bg, M(0x2c2422, { flatShading: true }), 420); let n2 = 0;
      for (let i = 0; i < 1200 && n2 < 420; i++) { const a = H(i, 41) * 2 * PI - PI, r = RP + 0.4 + H(i, 42) * (RR - RP + 0.2);
        let dA = a - 0.55; dA = Math.atan2(Math.sin(dA), Math.cos(dA)); let dE = a + 0.5; dE = Math.atan2(Math.sin(dE), Math.cos(dE));
        if (gully(a, 0, 0.07) > 0.4 || Math.abs(dA) < 0.14 || Math.abs(dE) < 0.22) continue;
        const x = MC.x + Math.sin(a) * r, z = MC.z + Math.cos(a) * r, s = 0.5 + 1.5 * H(i, 43) ** 2;
        q.setFromEuler(new THREE.Euler(H(i, 44) * 3, H(i, 45) * 3, 0)); mx.compose(v3(x, mtnH(x, z) + s * 0.15, z), q, v3(s, s * 0.6, s)); im2.setMatrixAt(n2++, mx); }
      im2.count = n2; im2.receiveShadow = true; im2.castShadow = false; W.add(im2); }
  }
  // ---- the crater: the lava pool (animated), bubbles, the glow (light + halo sprites + the sky's red halo behind the peak)
  {
    const pool = new THREE.Mesh(new THREE.CircleGeometry(RP + 0.5, 64), lavaMat(E, { mode: 'world', scale: 0.32, flow: [0.0, 0.0], swirl: 0.03, crust: 0.5, heat: 1.1, center: [MC.x, MC.z] }));
    pool.rotation.x = -PI / 2; pool.position.set(MC.x, LAVA_Y, MC.z); pool.name = 'LavaPool'; W.add(pool); SET.lavaPool = pool;
    const bub = lavaBubbles(E, v3(MC.x, LAVA_Y, MC.z), RP - 2, 22); W.add(bub.g); SET.lavaBubbles = bub;
    const pl = new THREE.PointLight(0xff5a1a, 650, 150, 1.5); pl.position.set(MC.x, LAVA_Y + 5, MC.z);   // low: lights the bowl, not the outer slopes
    W.add(pl); SET.craterLight = pl;   // (sets r1: this line was inside the comment above, so the light was never added)
    const pl2 = new THREE.PointLight(0xff7a30, 260, 60, 1.8); pl2.position.set(MC.x, LAVA_Y + 3, MC.z + 12); W.add(pl2);
    const glowT = E.glowTex([[0, 'rgba(255,170,90,0.9)'], [0.25, 'rgba(255,90,30,0.45)'], [0.6, 'rgba(160,30,10,0.12)'], [1, 'rgba(0,0,0,0)']]);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    halo.scale.set(95, 60, 1); halo.position.set(MC.x, HR + 14, MC.z); halo.renderOrder = 3; W.add(halo); SET.craterHalo = halo;
    // the halo is for the town's view: it fades out as the lens comes within ~120 of the crater (no pink wash at the summit)
    halo.onBeforeRender = (r, s, cam) => { const d = cam.position.distanceTo(halo.position); halo.material.opacity = Math.min(1, Math.max(0, (d - 60) / 90)); };
    // the red glow behind / above the peak (in front of the sky, behind the mountain: the mountain occludes its lower half)
    const skyT = E.glowTex([[0, 'rgba(255,90,40,0.55)'], [0.3, 'rgba(200,50,30,0.3)'], [0.7, 'rgba(90,20,30,0.08)'], [1, 'rgba(0,0,0,0)']]);
    const sg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: skyT, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    sg.scale.set(520, 330, 1); sg.position.set(MC.x, HR + 20, MC.z - 200); sg.renderOrder = 1; W.add(sg); SET.skyGlow = sg;
    // the smoke plume over the crater, lit orange from below (soft sprites on a slow deterministic loop: SET.plume(t))
    const smT = E.glowTex([[0, 'rgba(70,60,66,0.75)'], [0.5, 'rgba(50,44,50,0.4)'], [1, 'rgba(30,26,30,0)']]);
    const puffs = [];
    for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, color: 0xffffff, fog: true }));
      s.renderOrder = 2; W.add(s); puffs.push({ s, ph: H(i, 61), dx: (H(i, 62) - 0.5) * 14, dz: (H(i, 63) - 0.5) * 14 }); }
    SET.plume = (t, k = 1) => puffs.forEach(p => { const u = ((t * 0.035 + p.ph) % 1);
      p.s.visible = k > 0.01; p.s.position.set(MC.x + p.dx * (1 + u * 2) + u * 30, HR + 4 + u * 80 * (0.6 + 0.4 * k), MC.z + p.dz * (1 + u));
      const sc = (14 + u * 50) * (0.7 + 0.3 * k); p.s.scale.set(sc, sc, 1);
      const lit = Math.max(0, 1 - u * 1.6); p.s.material.color.setRGB(0.55 + 0.9 * lit, 0.42 + 0.25 * lit, 0.42 + 0.05 * lit); p.s.material.opacity = (1 - u) * 0.9 * k; });
    SET.plume(0);
    MAP.DragonPool = v3(MC.x, LAVA_Y, MC.z + 2);
    const onRim = (a, r) => v3(MC.x + Math.sin(a) * r, mtnH(MC.x + Math.sin(a) * r, MC.z + Math.cos(a) * r), MC.z + Math.cos(a) * r);
    MAP.Rim = onRim(0.55, RR + 1.2);      // where the path tops out (Daniel arrives)
    MAP.Edge = onRim(-0.5, RR + 0.2);     // Mia's ledge (it cracks): the SW lip
    SET.onRim = onRim;
  }

  // ============================================================================================ THE PATH (TURN BACK -> the rim)
  {
    // control points (x, z) up the SE face in switchbacks; y = the slope + 0.12 (a flat trodden ribbon on top)
    const ctl = [[6, -60], [10, -72], [24, -84], [16, -98], [30, -112], [22, -128], [34, -144], [26, -160], [32, -176], [24, -192], [17.5, -204], [12.6, -222.4]];
    const curve = new THREE.CatmullRomCurve3(ctl.map(([x, z]) => v3(x, 0, z)), false, 'centripetal');
    const N = 600, pts = curve.getSpacedPoints(N);
    const at = u => { const p = curve.getPointAt(Math.min(1, Math.max(0, u))); p.y = mtnH(p.x, p.z) + 0.12; return p; };
    const pos = [], uvs = [], idx = [];
    for (let i = 0; i <= N; i++) { const p = pts[i], tng = curve.getTangentAt(i / N), sd = v3(tng.z, 0, -tng.x).normalize();
      for (const s of [-1, 1]) { const q = p.clone().addScaledVector(sd, s * 1.6); q.y = Math.max(mtnH(q.x, q.z), mtnH(p.x, p.z)) + 0.14; pos.push(q.x, q.y, q.z); uvs.push((s + 1) / 2, i / N * 60); } }
    for (let i = 0; i < N; i++) { const a = 2 * i; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const pm = new THREE.Mesh(g, M(0x5a4a40, { roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); pm.receiveShadow = true; pm.name = 'Path'; W.add(pm);
    SET.path = { curve, at };
    MAP.TurnBack = v3(8.6, 0, -60.5);
    // the glowing cracks along the upper path (hotter with height): thin lava strips beside it
    const cm = lavaMat(E, { mode: 'world', scale: 2.2, crust: 0.6, heat: 0.9 });   // (review14_0: 0.72 / scale 1.1 + the vivid lava = solid orange planks; now cracks)
    for (let i = 0; i < 70; i++) { const u = 0.35 + 0.65 * H(i, 71), p = at(u), tng = curve.getTangentAt(u), sd = v3(tng.z, 0, -tng.x).normalize();
      const s = (H(i, 72) > 0.5 ? 1 : -1) * (2.3 + H(i, 73) * 3), q = p.clone().addScaledVector(sd, s); q.y = mtnH(q.x, q.z) + 0.06;
      // (review14_0) a jagged crack (a zig-zag strip of 7 kinks, tapering at both ends), not a straight flat tape
      const len = 1.2 + 2.6 * H(i, 74) * u, wd = 0.07 + 0.1 * u, cp = [], ci = [];
      for (let j = 0; j <= 7; j++) { const f = j / 7, y = (f - 0.5) * len, x = (H(i * 11 + j, 76) - 0.5) * 0.35 * len / 3, hw = wd * Math.sin(Math.PI * Math.min(1, 0.15 + f * 0.85)) * (0.6 + 0.6 * H(i * 11 + j, 77));
        cp.push(x - hw, y, 0, x + hw, y, 0); if (j < 7) { const a = 2 * j; ci.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(cp, 3)); cg.setIndex(ci);
      const crack = new THREE.Mesh(cg, cm); crack.material.side = THREE.DoubleSide;
      crack.rotation.set(-PI / 2, 0, H(i, 75) * PI); crack.position.copy(q); W.add(crack); (SET.pathCracks = SET.pathCracks || []).push(crack); }
  }
  // TURN BACK sign (post + painted board) at the foot of the path
  {
    const t = E.canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#7a5434'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 4; i++) { g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(0, i * 64, w, 3); }
      g.fillStyle = '#e8e2d0'; g.font = 'bold 118px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TURN', w / 2, 74); g.fillText('BACK', w / 2, 186);
      g.strokeStyle = '#c0392b'; g.lineWidth = 14; g.strokeRect(10, 10, w - 20, h - 20); });
    const sg = new THREE.Group(); sg.position.copy(MAP.TurnBack); sg.rotation.y = 0.15; W.add(sg); SET.turnBack = sg;
    const wood = M(0x5e4430);
    for (const x of [-0.9, 0.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.6, 0.16), wood); p.position.set(x, 1.3, 0); p.castShadow = true; sg.add(p); }
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.3, 1.15, 0.1), [wood, wood, wood, wood, M(0xffffff, { map: t }), wood]); b.position.set(0, 1.95, 0.05); b.rotation.z = -0.05; b.castShadow = true; sg.add(b);
  }

  // ============================================================================================ THE TOWN (blockout)
  {
    // (flicker fix) 90 x 90 segments, not 2 triangles: a 900 m triangle clipped at the near plane lost ~cm of depth precision
    // (SwiftShader), so on single frames this plate (y -0.02) beat the interiors' floors (y 0) and they rendered as grass
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 90, 90), M(0x3c4630, { roughness: 1 })); ground.rotation.x = -PI / 2; ground.position.y = -0.02; ground.receiveShadow = true; W.add(ground);
    // the burned half's scorched ground (west of the street)
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(70, 90), M(0x2b2725, { roughness: 1 })); sc.rotation.x = -PI / 2; sc.position.set(-40, 0.0, -14); sc.receiveShadow = true; W.add(sc);
    // the main street (cobbles)
    const ct = E.tex('../textures/cobble_col.jpg', 3, 28); const st = new THREE.Mesh(new THREE.PlaneGeometry(8, 84), M(0x9a9088, { map: ct }));
    st.rotation.x = -PI / 2; st.position.set(0, 0.02, -16); st.receiveShadow = true; W.add(st);
    MAP.Street = v3(0, 0, 0); MAP.Square = v3(0, 0, -6);
    // houses: west = charred (50 years ago), east = alive. Lake houses + #12 cabins, fronts on the street.
    // charcoal: (sets r1) mapped surfaces get a burnt-wood texture (black, a lighter alligator-crack network, ash streaks) so the
    // houses read BURNED (not just dark) under the moon; unmapped parts a near-black warm charcoal
    const charT = E.canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#121010'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 160; k++) { const x = H(k, 301) * w, y = H(k, 302) * h, cw = 14 + 22 * H(k, 303), chh = 8 + 10 * H(k, 304);
        g.fillStyle = `rgb(${(26 + 22 * H(k, 305)) | 0},${(22 + 18 * H(k, 305)) | 0},${(20 + 16 * H(k, 305)) | 0})`; g.fillRect(x, y, cw - 2, chh - 2); }
      for (let k = 0; k < 40; k++) { g.fillStyle = 'rgba(120,112,104,0.18)'; g.fillRect(H(k, 306) * w, H(k, 307) * h, 2 + 3 * H(k, 308), 30 + 60 * H(k, 309)); } });
    charT.wrapS = charT.wrapT = THREE.RepeatWrapping;
    const char = ob => ob.traverse(n => { if (!n.isMesh) return; const hadMap = !!n.material.map; n.material = n.material.clone(); const c = n.material.color;
      const l = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b;
      if (hadMap) { n.material.map = charT; c.setRGB(1.9, 1.78, 1.7); } else { n.material.map = null; c.setRGB(0.07 + l * 0.06, 0.06 + l * 0.05, 0.056 + l * 0.045); }
      if (n.material.emissive) n.material.emissive.setHex(0); n.material.name = 'Charred'; n.material.roughness = 1; n.material.needsUpdate = true; });
    const names = ['house_a', 't12_cabin_a', 'house_b', 't12_cabin_b', 'house_c', 't12_cabin_c', 'house_d'];
    SET.townHouses = [];
    for (let i = 0; i < 6; i++) { const z = -48 + i * 11.5;
      const e = place(names[i % names.length], v3(13, 0, z), -PI / 2, names[i % names.length].startsWith('t12') ? 1.1 : 1.0); SET.townHouses.push({ o: e, side: 'E', z });
      if (i === 3) continue;   // the gap on the west = the swing-set yard
      const w = place(names[(i + 3) % names.length], v3(-13, 0, z), PI / 2, names[(i + 3) % names.length].startsWith('t12') ? 1.1 : 1.0, null, { clone: true });
      char(w); w.rotation.z = (H(i, 81) - 0.5) * 0.08; w.position.y = -0.15 - 0.3 * H(i, 82); SET.townHouses.push({ o: w, side: 'W', z, burned: true }); }
    // the bakery (east, by the square): t12_shop + the OVEN BROKEN sign on its street front
    MAP.Bakery = v3(13, 0, -6);
    // (the bakery replaces the east house at z -36.5 + ...: blockout = an extra shop at z 21 east)
    const bk = place('t12_shop', v3(14, 0, 16), -PI / 2, 1.1); SET.bakery = bk; MAP.Bakery = v3(8.5, 0, 16);
    const ot = E.canvasTex(512, 200, (g, w, h) => { g.fillStyle = '#f1e6cc'; g.fillRect(0, 0, w, h); g.strokeStyle = '#6b4a2a'; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);
      g.fillStyle = '#b8322a'; g.font = 'bold 84px DejaVu Sans, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OVEN', w / 2, 62); g.fillText('BROKEN', w / 2, 146); });
    const sign = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.8, 0.06), [M(0x6b4a2a), M(0x6b4a2a), M(0x6b4a2a), M(0x6b4a2a), M(0xffffff, { map: ot }), M(0x6b4a2a)]);
    sign.position.set(9.2, 1.7, 16); sign.rotation.y = -PI / 2 + 0.0; sign.rotation.z = 0.06; W.add(sign); SET.ovenSign = sign;
    // lantern posts down the living side
    for (const z of [-40, -20, 0, 14]) ST.lantern(v3(5.2, 0, z), -PI / 2, 1.2);
    // the family home: t12_home x1.2 facing north (-Z), closing the street
    MAP.Home = v3(0, 0, 32); const hm = place('t12_home', MAP.Home.clone(), PI, 1.2); SET.homeHouse = hm;
    MAP.HomeDoor = v3(0, 0, 28.2); MAP.LavaStop = v3(0, 0, 27.4); MAP.Porch = v3(0, 0.36, 28.95);   // (sets r1: the porch = the stoop deck top)
    MAP.Stub = v3(0, 0, 6);   // (the setup stub acts stand here: the street, the mountain up the street)
  }
  // the MELTED SWING SET (the burned half, west yard at z -13.5): a frame whose top bar sags like wax, one leg folded, the chains
  // stretched into drips, the seats melted into a puddle
  {
    const sw = new THREE.Group(); sw.name = 'MeltedSwing'; MAP.Swing = v3(-13, 0, -13.5); sw.position.copy(MAP.Swing); sw.rotation.y = PI / 2 + 0.25; W.add(sw); SET.swing = sw;
    const metal = M(0x3a3634, { roughness: 0.7, metalness: 0.3 }), rust = M(0x4a2a1e, { roughness: 0.9 });
    const tube = (pts, r, m) => { const c = new THREE.CatmullRomCurve3(pts.map(p => v3(...p))); const o = new THREE.Mesh(new THREE.TubeGeometry(c, 40, r * 1.7, 10), m); o.castShadow = true; o.receiveShadow = true; sw.add(o); return o; };
    tube([[-2.2, 0, -0.9], [-2.05, 1.2, -0.45], [-1.95, 2.3, 0]], 0.07, metal); tube([[-2.2, 0, 0.9], [-2.05, 1.2, 0.45], [-1.95, 2.3, 0]], 0.07, metal);
    tube([[2.2, 0, -0.9], [2.1, 0.7, -0.5], [2.3, 1.1, -0.2], [2.05, 1.5, 0]], 0.07, metal); tube([[2.2, 0, 0.9], [2.15, 0.8, 0.5], [2.05, 1.5, 0]], 0.07, metal);
    tube([[-1.95, 2.3, 0], [-1.0, 2.0, 0.05], [0, 1.45, 0], [1.0, 1.25, -0.05], [2.05, 1.5, 0]], 0.08, metal);   // the sagging top bar
    // drips + stretched chains
    for (const [x, len] of [[-1.0, 1.4], [-0.55, 1.1], [0.6, 0.9], [1.05, 0.8]]) { const y0 = x < 0 ? 1.95 + x * 0.35 : 1.3; tube([[x, y0, 0], [x + 0.05, y0 - len * 0.5, 0.02], [x - 0.02, y0 - len, 0]], 0.025, rust);
      const d = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), rust); d.position.set(x - 0.02, y0 - len - 0.03, 0); d.scale.y = 1.6; sw.add(d); }
    // the melted seats: a puddle on the ground
    const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.0, 0.06, 18), rust); pd.position.set(-0.2, 0.03, 0.1); pd.scale.z = 0.6; sw.add(pd);
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.05, 0.25), rust); seat.position.set(0.7, 0.08, 0.2); seat.rotation.set(0.1, 0.5, 0.35); sw.add(seat);
  }

  // ============================================================================================ THE LAVA ROUTE + RIVER (the eruption)
  {
    const route = [[0, -219], [0.4, -205], [1.4, -192], [-1.0, -180], [-2.6, -165], [0.5, -152], [3.2, -140], [1.0, -125], [-3.4, -110], [-1.5, -97], [2.0, -85], [0.8, -75], [0, -66], [0, -50],   // (review: meanders inside the gully, not a ruled strip)
      [0, -20], [0, 10], [0, 27.4]].map(([x, z]) => v3(x, mtnH(x, z), z));
    const curve = new THREE.CatmullRomCurve3(route, false, 'centripetal');
    SET.lavaRoute = curve;
    const N = 700, pos = [], uvs = [], idx = [];
    const wAt = u => (u < 0.7 ? 7.5 : 6.0) * (1 + 0.1 * Math.sin(u * 173) + 0.06 * Math.sin(u * 431 + 1.3));   // (review14_0: wavy banks, not a ruled sheet)
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tng = curve.getTangentAt(u), sd = v3(tng.z, 0, -tng.x).normalize(), w = wAt(u);
      for (let k = 0; k <= 4; k++) { const s = (k / 4 - 0.5) * 2, q = p.clone().addScaledVector(sd, s * w / 2);
        const bulge = 0.55 * (1 - s * s);   // a rounded flow surface (thicker in the middle)
        q.y = Math.max(mtnH(q.x, q.z), p.y) * 0 + mtnH(q.x, q.z) + 0.12 + bulge; pos.push(q.x, q.y, q.z); uvs.push(k / 4, u); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const mat = lavaMat(E, { mode: 'uv', uvScale: [4.5, 240], flow: 0.006, crust: 0.42, heat: 1.15, front: 1.01, side: THREE.DoubleSide });
    const river = new THREE.Mesh(g, mat); river.name = 'LavaRiver'; river.frustumCulled = false; W.add(river);
    SET.lavaRiver = { mesh: river, mat, wAt, set: (front) => { river.visible = front > 0.001; mat.uniforms.uFront.value = front; } };
    SET.lavaRiver.set(0);
  }
  // the RED SKY (the path's and the summit's looks: "the sky turned red"): a dome inside the painted sky, additive, red low and
  // fading up; sets.js after() shows it at SET.redSkyK (per look; 0 elsewhere)
  { const t = E.canvasTex(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.4, 'rgba(70,10,16,0.25)');
      gr.addColorStop(0.6, 'rgba(150,30,22,0.5)'); gr.addColorStop(0.75, 'rgba(210,60,30,0.6)'); gr.addColorStop(1, 'rgba(90,20,14,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const dm = new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false });
    const dome = new THREE.Mesh(new THREE.SphereGeometry(470, 48, 24), dm); dome.renderOrder = -1; dome.visible = false; E.scene.add(dome); SET.redSky = dome; }
  // ============================================================================================ SETS r1 (the sets part's modules)
  props14(E, ST);
  // (review14_0) no path crack runs under / through the hot rocks' stones (one lay across them as a flat orange tape)
  if (MAP.HotRocks && SET.pathCracks) for (const c of SET.pathCracks) if (Math.hypot(c.position.x - MAP.HotRocks.x, c.position.z - MAP.HotRocks.z) < 5) c.visible = false;
  town14(E, ST);
  home14(E, ST);
  erupt14(E, ST);
  // the sunrise sky (look mdawn / mmorning): a low sun in the east-north-east beside the mountain, pink-gold horizon
  if (E.SKIES && E.paintSky && !E.SKIES.sunrise) E.SKIES.sunrise = E.paintSky({ seed: 61, sunAt: v3(70, 7, -60), below: '#e0a07a', haze: 'rgba(255,184,130,0.95)',
    grad: [[0, '#3a5ea8'], [0.4, '#6a88c8'], [0.68, '#c8a0b8'], [0.84, '#f4b08a'], [0.95, '#ffb46a'], [1, '#ff9a50']],
    glow: [[720, 'rgba(255,150,80,0.55)'], [260, 'rgba(255,196,120,0.8)'], [56, 'rgba(255,240,210,1)'], [30, 'rgba(255,255,246,1)']],
    clouds: { n: 30, shade: 'rgba(150,110,140,0.9)', body: 'rgba(255,214,200,0.95)', rim: 'rgba(255,186,110,1)' },
    cirrus: [30, 'rgba(255,200,170,0.45)'],
    hills: [['rgba(120,100,120,0.55)', 26, 22, 3], ['rgba(80,70,80,0.75)', 15, 12, 7]] });
  // per frame (sets.js reset(): SET.lavaReset() then SET.lavaT(t), BEFORE the shot): every rig back to rest, the lava's clock set
  SET.lavaReset = () => { SET.lavaRiver.set(0); SET.redSky.visible = false; if (ST.eruptResetAll) ST.eruptResetAll(); for (const f of ST.propsReset || []) f(); };
  SET.lavaT = t => { ST.lavaTime = t; lavaAll(t); if (SET.lavaBubbles) SET.lavaBubbles.set(t, 1); if (SET.plume) SET.plume(t, 1); };
  mountain14(E, ST, W); crater14(E, ST, W); sky14(E, ST);   // (volcano redo, docs/audit14/REDO_LOG.md)
  return W;
}
