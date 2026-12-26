// s14 "Never Climb the Mountain" - THE ERUPTION + LAVA RIVER RIG and the crater's cracking lip (web/story/m14/erupt14.js). Sets
// part. Cribs #12's destruct.js idea (a rig is a PURE FUNCTION of its rig time; reset() puts everything back every frame) but
// needs no baking: every piece here has a closed form (ballistic arcs, eased fronts, hashed per-piece constants).
//
// ONE-CALL TIMELINE   SET.erupt(tr)   tr = seconds of rig time (tr < 0: calm). The default story mapping is SET.eruptAt(T) with T =
//                     story seconds (tr = T - ERUPT.T0, T0 = line 22's start 69.9):
//     tr 0.8 .. 3.0    "the lava bubbled up"   pool(k 0 -> 1): bubbles boil, the pool rises 2.4, the crater light flares
//     tr 5.28         "and it BLEW"          blast(tb = tr - 5.3): the flash (SET.flash), the lava column, ~70 lava bombs + 40
//                                            rocks on ballistic arcs, the plume grows (k 1 -> 3), the crater light x4. THE ONE
//                                            SHAKE is the acts' job (shakeAt on 'blew'): SET.ERUPT.blast is its story time.
//     tr 9.0 .. 34.7  the river              front 0 -> 0.55 (line 25 start, tr 9.0) -> 0.85 (line 25 end, 11.9) -> 0.93 (line 26
//                                            end, 15.3: too much for one dragon) -> crawling while the dragons gulp -> 1.0 at
//                                            tr 34.7 (line 33 "stopped", story 104.59): one step from the door. Then it cools.
//     tr > 34.7       cooling                SET.lavaCool(k): crust closes, heat drops, steam where it stopped.
// PIECES (call them directly when a shot needs a different beat; each is a pure function of its argument):
//   SET.eruptPool(k)            k 0..1 the pool boils up (bubbles k 1 -> 2, level +2.4, heat), k 0 = calm
//   SET.eruptBlast(tb, o)       tb = seconds since the blast (< 0 = nothing): column, bombs, rocks, flash, plume, light
//   SET.lavaRiver.set(front)    the river (world14) up to front 0..1 of SET.lavaRoute + its rounded glowing FRONT LOBE + the
//                               front's light; front 1.0 = the lobe's nose at MAP.LavaStop (0, 0, 27.4), the step is at z 28.56
//   SET.lavaCool(k, t)          0 hot .. 1 crusted over (lines 33-35); steam at the front when t is given (the lava material's
//                               crust uniform is a threshold: lower = more crust)
//   SET.oldRiver.set(front, t)  the FLASHBACK river (50 years ago) down the SW gully into the west half (SET.oldRoute, town14)
//   SET.edgeCrack(k)            Mia's ledge (MAP.Edge, moved here LOW on the SW inner wall, ~3 above the lava, jutting over it)
//                               cracks and breaks (line 18): k 0 intact, 0.0-0.35 the crack spreads (glowing, small jolts),
//                               0.35-1 the outer slab tips and falls into the lava (rigid, closed form). MAP.EdgeTop = where Mia
//                               stands; SET.edgeCrack(k) / SET.edgeTilt(k) return { p, q }: the point under her feet on the slab
//                               (her feet follow it until she slips).
import { lavaMat, onLavaT } from './lava14.js';
import { parts } from './mountain14.js';   // (volcano redo) the bpy GLBs: t14_mtn_lava (fronts, plates, plume), t14_mtn_ledge, t14_mtn_rocks

export const ERUPT = { T0: 69.9, blast: 5.28, river0: 9.0, stop: 34.7 };   // blast = 'blew' (75.18), stop = 'stopped' (104.59)

export function erupt14(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const mtnY = SET.mtnY, MC = MAP.Mtn, LAVA_Y = MAP.DragonPool.y;
  const RESET = ST.eruptReset = [];
  SET.ERUPT = { ...ERUPT, blastT: ERUPT.T0 + ERUPT.blast };

  // ============================================================================================ THE POOL BOILS UP
  const pool = SET.lavaPool, bub = SET.lavaBubbles, pl = SET.craterLight;
  const pool0 = pool.position.y, plI = pl ? pl.intensity : 0;
  const poolHeat0 = pool.material.uniforms.uHeat.value * 0.92;
  // (volcano redo) the pool: more crust plates (it blew out to flat orange in L17-L22) and a chilled CRUST RIM at the wall
  const POOL_CRUST = 0.4; pool.material.uniforms.uCrust.value = POOL_CRUST; pool.material.uniforms.uHeat.value = poolHeat0;
  pool.material.uniforms.uRim.value.set(11.6, 15.3);
  SET.eruptPool = k => { k = clamp01(k);
    pool.position.y = pool0 + 2.4 * sm(0, 1, k); bub.g.position.y = 2.4 * sm(0, 1, k);
    pool.material.uniforms.uHeat.value = poolHeat0 * (1 + 0.12 * k); pool.material.uniforms.uCrust.value = POOL_CRUST + 0.06 * k;   // (review14_0: less, it washed to cream)   // (higher = more molten)
    if (pl) pl.intensity = plI * (1 + 1.2 * k);
    if (SET.craterHalo) { SET.craterHalo.scale.set(95 * (1 + 0.5 * k), 60 * (1 + 0.5 * k), 1); } if (SET.skyGlow) SET.skyGlow.scale.set(520 * (1 + 0.4 * k), 330 * (1 + 0.4 * k), 1);
    bub.set(ST.lavaTime || 0, 1 + k); };
  RESET.push(() => { if (SET.craterHalo) SET.craterHalo.scale.set(95, 60, 1); if (SET.skyGlow) SET.skyGlow.scale.set(520, 330, 1); pool.position.y = pool0; bub.g.position.y = 0; pool.material.uniforms.uHeat.value = poolHeat0; pool.material.uniforms.uCrust.value = POOL_CRUST; if (pl) pl.intensity = plI; });

  // ============================================================================================ THE BLAST
  const blastG = new THREE.Group(); blastG.name = 'Eruption'; world.add(blastG);
  const top = v3(MC.x, LAVA_Y + 2.4, MC.z);
  // the lava column: an open tube, a fountain (narrow throat, flaring top), its lava flowing upward (uv mode, flow along v)
  const colM = lavaMat(E, { mode: 'uv', uvScale: [5, 4], flow: -0.5, crust: 0.6, heat: 1.0, front: 1.0, ragged: 0.45, side: THREE.DoubleSide, fog: false });   // (review14_0: more molten, a torn spray top, not a capped scoop)
  const colGeo = new THREE.CylinderGeometry(1, 1, 1, 24, 16, true); colGeo.translate(0, 0.5, 0);
  // (review14_0: the jet's profile bursts and closes in at its top, not a vase / cup)
  { const p = colGeo.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), w = (0.42 + 0.5 * y + 0.35 * y * y * y) * (1 - 0.55 * Math.pow(Math.max(0, y - 0.82) / 0.18, 2)) + 0.1 * Math.sin(y * 9 + Math.atan2(p.getZ(i), p.getX(i)) * 3); p.setX(i, p.getX(i) * w); p.setZ(i, p.getZ(i) * w); } colGeo.computeVertexNormals(); }
  const column = new THREE.Mesh(colGeo, colM); column.position.copy(top); column.frustumCulled = false; blastG.add(column);
  // bombs (glowing lava blobs) and rocks: instanced, ballistic; each has a hashed launch (speed, direction, size, spin)
  const NB = 90, NR = 50, G = 30;
  const bombM = lavaMat(E, { mode: 'world', scale: 0.8, crust: 0.72, heat: 1.35, fog: false });
  // (volcano redo) the bombs are chiselled hot-rock lumps (t14_mtn_rocks hot_a) under the lava shader, the rocks are real boulders
  // (rock_a: strata sides, ash top) with a dull ember glow, not icospheres / flat dodecahedra
  const hotP = parts(E, 't14_mtn_rocks', 'hot_a'), rockP = parts(E, 't14_mtn_rocks', 'rock_a');
  const bombGeo = hotP.length ? hotP[0].geo : new THREE.IcosahedronGeometry(1, 1);
  const bombs = new THREE.InstancedMesh(bombGeo, bombM, NB); bombs.frustumCulled = false; blastG.add(bombs);
  const rockIMs = (rockP.length ? rockP : [{ geo: new THREE.DodecahedronGeometry(1, 0), mat: new THREE.MeshStandardMaterial({ color: 0x241c1a }) }]).map(p => {
    const m = p.mat.clone(); m.emissive = new THREE.Color(0x5a1404); m.emissiveIntensity = 0.6;
    const im = new THREE.InstancedMesh(p.geo, m, NR); im.frustumCulled = false; blastG.add(im); return im; });
  const rocks = { set visible(v) { for (const im of rockIMs) im.visible = v; }, ims: rockIMs };
  const L = (n, s) => Array.from({ length: n }, (_, i) => { const a = H(i, s) * 2 * PI, up = 0.6 + 0.38 * H(i, s + 1), sp = 40 + 45 * H(i, s + 2);
    return { v: v3(Math.cos(a) * Math.sqrt(1 - up * up) * sp, up * sp, Math.sin(a) * Math.sqrt(1 - up * up) * sp), t0: 0.9 * H(i, s + 3), size: 1.4 + 3.6 * H(i, s + 4) ** 2, spin: v3(H(i, s + 5), H(i, s + 6), H(i, s + 7)).multiplyScalar(6) }; });
  const LB = L(NB, 201), LR = L(NR, 301);
  const mx = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), pp = v3(), sc = v3();
  const fly = (im, list, tb, kind) => { let n = 0;
    for (const b of list) { const t = tb - b.t0; if (t <= 0) continue;
      pp.set(top.x + b.v.x * t, top.y + 3 + b.v.y * t - 0.5 * G * t * t, top.z + b.v.z * t);
      if (pp.y < mtnY(pp.x, pp.z) - 0.2 && t > 0.5) continue;             // landed (inside the slope): gone
      const s = b.size * (kind ? 1.0 : (1 - 0.4 * clamp01(t / 4)));
      e.set(b.spin.x * t, b.spin.y * t, b.spin.z * t); q.setFromEuler(e); sc.set(s, s * (kind ? 0.8 : 1), s); mx.compose(pp, q, sc); for (const m of (im.ims || [im])) m.setMatrixAt(n, mx); n++; }
    for (const m of (im.ims || [im])) { m.count = n; m.instanceMatrix.needsUpdate = true; m.visible = n > 0; } };
  // the blast's own light (an orange flood over the mountain top) and the flash sprite
  const bl = new THREE.PointLight(0xff5a1e, 0, 420, 1.2); bl.position.set(MC.x, LAVA_Y + 60, MC.z + 10); blastG.add(bl);   // (review14_0: redder: the slope went beige)
  const flT = E.glowTex([[0, 'rgba(255,240,200,1)'], [0.2, 'rgba(255,170,80,0.7)'], [0.6, 'rgba(255,90,30,0.2)'], [1, 'rgba(0,0,0,0)']]);
  const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flT, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); flash.position.set(MC.x, LAVA_Y + 18, MC.z); flash.renderOrder = 7; blastG.add(flash);
  const topGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flT, color: 0xffa060, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false, opacity: 0.85 })); topGlow.renderOrder = 8; blastG.add(topGlow);
  // the ash cloud: big dark puffs boiling up over the column, lit orange from below, spreading with tb
  const ashT = E.glowTex([[0, 'rgba(60,52,56,0.95)'], [0.5, 'rgba(44,38,42,0.6)'], [1, 'rgba(30,26,30,0)']]);
  const ash = Array.from({ length: 30 }, (_, i) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: ashT, transparent: true, depthWrite: false, fog: false })); sp.renderOrder = 6; blastG.add(sp);
    return { sp, a: H(i, 501) * 2 * PI, r: H(i, 502), h: H(i, 503), s: 0.7 + 0.6 * H(i, 504), d: 0.3 * H(i, 505) }; });
  // (volcano redo) THE ASH PLUME: a modelled cauliflower column (t14_mtn_lava plume, 100 high) that boils up behind the lava jet,
  // lit orange from below (emissive by height, brightest at the vent, fading up), growing with tb; the sprite puffs stay as a thin haze
  const plP = parts(E, 't14_mtn_lava', 'plume')[0];
  const plU = { uLit: { value: 1 } };
  const plM = new THREE.MeshStandardMaterial({ color: 0x2a2427, roughness: 1, emissive: 0x000000, fog: false });
  plM.onBeforeCompile = sh => { Object.assign(sh.uniforms, plU);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vH;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvH = position.y / 100.0;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uLit; varying float vH;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{ float under = smoothstep(0.3, -0.7, normalize(vNormal).y); totalEmissiveRadiance += vec3(1.0, 0.32, 0.08) * uLit * (pow(1.0 - clamp(vH, 0.0, 1.0), 5.0) * 1.5 + 0.3 * under * pow(1.0 - clamp(vH, 0.0, 1.0), 2.0)); }'); };
  plM.customProgramCacheKey = () => 'plume14';
  const plume = plP ? new THREE.Mesh(plP.geo, plM) : new THREE.Group(); plume.frustumCulled = false; plume.name = 'AshPlume'; blastG.add(plume);
  SET.eruptBlast = (tb, o = {}) => {
    if (plP) { const g = tb < 0 ? 0 : 1 - Math.exp(-tb * 0.55); plume.visible = tb > 0.05;
      const sH = 0.15 + 1.7 * g, sW = 0.3 + 2.1 * g; plume.scale.set(sW, sH, sW); plume.position.set(top.x, top.y + 2, top.z - 10 * g); plume.rotation.y = 0.3 + tb * 0.04;
      plU.uLit.value = 0.6 + 0.8 * Math.exp(-tb * 0.8); }
    // (review14_0: the ash boils up BEHIND the jet (-Z, away from the town) and fades in slower: it hid the column as a brown blob)
    for (const a of ash) { const t = Math.max(0, tb - a.d), g = 1 - Math.exp(-t * 1.1), hh = top.y + 30 + 230 * g * (0.4 + 0.6 * a.h);
      a.sp.position.set(top.x + Math.cos(a.a) * (8 + a.r * 110 * g), hh + (a.h - 0.5) * 40, top.z - 6 - Math.abs(Math.sin(a.a)) * (8 + a.r * 110 * g) * 0.6); const sc = (30 + 120 * g) * a.s; a.sp.scale.set(sc, sc, 1);
      const lit = Math.max(0, 1 - (hh - top.y) / 200); a.sp.material.color.setRGB(0.75 + 1.4 * lit, 0.5 + 0.55 * lit, 0.48 + 0.18 * lit); a.sp.material.opacity = Math.min(1, t * 1.4) * (plP ? 0.35 : 0.9); a.sp.visible = t > 0; }
    if (tb < 0) return;
    const k = Math.exp(-tb * 5);                                            // the flash
    if (o.flash !== false && k > 0.02) SET.flash(Math.min(1, k * 1.2));
    flash.visible = true; flash.material.opacity = Math.min(1, 0.25 + k); const fs = 60 + 140 * (1 - Math.exp(-tb * 3)); flash.scale.set(fs, fs, 1);
    flash.material.opacity *= 0.5 + 0.5 * Math.exp(-tb * 0.6);
    // the column: shoots up in 0.5 s to ~70, then sinks to a 25-high fountain over ~4 s
    // (review14_0: 210 in 0.6 s outran the bombs and showed a bare torn rim; now 150 over 0.55 s (line 23 cuts ~0.5 s after blew), not a bare rim and a
    // hot glow sprite sits on it)
    const hgt = 150 * sm(0, 0.55, tb) * (1 - 0.5 * sm(2.0, 7, tb)), wdt = 13 + 9 * sm(0, 1.5, tb);
    column.visible = hgt > 0.5; column.scale.set(wdt, hgt, wdt);
    topGlow.visible = hgt > 0.5; topGlow.position.set(top.x, top.y + hgt * 0.97, top.z); const tg = wdt * 5; topGlow.scale.set(tg, tg * 0.85, 1);
    fly(bombs, LB, tb, 0); fly(rocks, LR, tb, 1);
    bl.intensity = 8e3 * (0.4 + 0.6 * Math.exp(-tb * 1.5));   // (review14_0: 7e3 -> 8e3 with the redder colour)
    if (pl) pl.intensity = plI * 4;
    if (SET.plume) SET.plume(o.t ?? tb, 1 + 2 * sm(0, 4, tb));
    SET.eruptPool(1); };
  const hideBlast = () => { plume.visible = false; for (const a of ash) a.sp.visible = false; column.visible = false; topGlow.visible = false; bombs.visible = false; rocks.visible = false; flash.visible = false; bl.intensity = 0; };
  hideBlast(); RESET.push(hideBlast);

  // ============================================================================================ THE RIVER'S FRONT LOBE + LIGHT + COOLING
  const R = SET.lavaRiver, route = SET.lavaRoute, rMat = R.mat, setRiver0 = R.set;
  if (rMat.uniforms.uBanks) rMat.uniforms.uBanks.value = 1;   // (review) ragged crusted levees, not a ruled orange strip
  const lobeM = lavaMat(E, { mode: 'world', scale: 0.9, crust: 0.38, heat: 1.2 });
  // (volcano redo) THE FRONT is a modelled lobed flow front (t14_mtn_lava front_adv / front_slow / front_stop: toes, a crust rim,
  // crust plates closing over it, a cold ropy crust when stopped) in the old hemisphere's unit frame (x -1..1, y 0..~0.9, the
  // nose at z +1), so the rig below (position / turn / scale) is unchanged. 'LavaMolten' -> the lava shader; 'LavaCrust' /
  // 'LavaCool' keep the GLB's crust art (emissive cracks dimmed as it cools).
  const lobe = new THREE.Group(); lobe.name = 'LavaFront'; lobe.frustumCulled = false; world.add(lobe);
  const FRONT = {}, crustMats = [];
  for (const st of ['adv', 'slow', 'stop']) { const ps = parts(E, 't14_mtn_lava', 'front_' + st); const sub = new THREE.Group(); sub.name = 'front_' + st; lobe.add(sub); FRONT[st] = sub;
    const bb = new THREE.Box3(); for (const p of ps) { p.geo.computeBoundingBox(); bb.union(p.geo.boundingBox); }
    const sx = 2 / Math.max(1e-3, bb.max.x - bb.min.x), sy = (st === 'stop' ? 0.62 : 0.8) / Math.max(1e-3, bb.max.y - bb.min.y), sz = sx * 1.25, dz = 1.06 - bb.max.z * sz;
    for (const p of ps) { const geo = p.geo.clone(); geo.applyMatrix4(new THREE.Matrix4().makeTranslation(-(bb.max.x + bb.min.x) / 2, -bb.min.y, 0)).applyMatrix4(new THREE.Matrix4().makeScale(sx, sy, sz)).applyMatrix4(new THREE.Matrix4().makeTranslation(0, 0, dz));
      let mat = p.mat; if (/LavaMolten/.test(p.mat.name)) mat = lobeM; else { mat = p.mat.clone(); if (st !== 'adv' && mat.color) { mat.color.multiplyScalar(st === 'stop' ? 0.5 : 0.6); mat.roughness = 1; }   // (review: the stopped front read as a smooth brown tongue: chilled basalt)
        mat.userData.e0 = mat.emissiveIntensity || 1; crustMats.push(mat); }
      const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.receiveShadow = true; sub.add(m); } }
  if (!FRONT.adv.children.length) { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 14, 0, 2 * PI, 0, PI / 2), lobeM); FRONT.adv.add(m); }
  const frontState = st => { for (const [k, g] of Object.entries(FRONT)) g.visible = (k === st) || (!g.children.length && k === 'adv'); };
  frontState('adv');
  // CRUST PLATES floating down the river (instanced, drifting with the flow; they freeze where the flow stopped)
  const cpP = parts(E, 't14_mtn_lava', 'crust_plate'), NPL = 170, PL = [];
  const plIMs = cpP.map(p => { const m = p.mat.clone(); m.userData.e0 = m.emissiveIntensity || 1; crustMats.push(m); const im = new THREE.InstancedMesh(p.geo, m, NPL); im.frustumCulled = false; im.count = 0; world.add(im); return im; });
  for (let i = 0; i < NPL; i++) PL.push({ u0: H(i, 851), x: (H(i, 852) - 0.5) * 1.5, s: 0.5 + 0.9 * H(i, 853), ry: H(i, 854) * 6.28 });
  const fl = new THREE.PointLight(0xff6a24, 0, 34, 1.3); world.add(fl);
  const fl2 = new THREE.PointLight(0xff6a24, 0, 40, 1.3); world.add(fl2);
  const LEN = route.getLength(), LOBE_L = 1.7;
  R.frontPoint = front => route.getPointAt(clamp01(front));
  const pm = new THREE.Matrix4(), pq = new THREE.Quaternion(), pe = new THREE.Euler(), pv = v3(), ps = v3();
  const setPlates = front => { const tt = Math.min(ST.lavaTime || 0, ERUPT.T0 + ERUPT.stop); let n = 0;
    if (front > 0.01) for (const P of PL) { const u = ((P.u0 + 0.0045 * tt) % 1 + 1) % 1; if (u > front - 0.012 || u < 0.03) continue;
      const p = route.getPointAt(u), tg = route.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize(), w = R.wAt ? R.wAt(u) : 6;
      pv.copy(p).addScaledVector(sd, P.x * w * 0.3); pv.y = mtnY(pv.x, pv.z) + 0.12 + 0.55 * (1 - (P.x * 0.3 * 2) ** 2) + 0.02;
      pe.set(0, P.ry + tt * 0.05, 0); pq.setFromEuler(pe); ps.set(P.s, 1, P.s); pm.compose(pv, pq, ps); for (const im of plIMs) im.setMatrixAt(n, pm); n++; }
    for (const im of plIMs) { im.count = n; im.instanceMatrix.needsUpdate = true; im.visible = n > 0; } };
  R.set = front => { setRiver0(front); const on = front > 0.002; lobe.visible = on; fl.intensity = 0; fl2.intensity = 0; setPlates(on ? front : 0); if (!on) return;
    frontState(front < 0.9 ? 'adv' : 'slow');
    const u = clamp01(front), p = route.getPointAt(u), tg = route.getTangentAt(u), w = R.wAt ? R.wAt(Math.max(0, u - LOBE_L / LEN)) : (u < 0.7 ? 7.5 : 6.0);   // (review14_0: the ribbon's own wavy width at the lobe centre)
    // the lobe's nose sits at the route point (front 1.0 -> MAP.LavaStop): its centre LOBE_L back along the flow
    const c = p.clone().addScaledVector(tg, -LOBE_L); c.y = mtnY(c.x, c.z) + 0.1;
    lobe.position.copy(c); lobe.rotation.set(0, Math.atan2(tg.x, tg.z), 0); lobe.scale.set(w * 0.52, 0.85, LOBE_L * 1.02);
    // (the ribbon ends where the lobe's centre is, so the nose is the lobe's)
    rMat.uniforms.uFront.value = Math.max(0, u - LOBE_L / LEN);
    fl.position.copy(c).add(v3(0, 2.5, 0)).addScaledVector(tg, 1); fl.intensity = 120 - 60 * sm(0.9, 1.0, u);   // (less near the home: its front not washed out)
    const m = route.getPointAt(Math.max(0, u - 30 / LEN)); fl2.position.copy(m).add(v3(0, 4, 0)); fl2.intensity = u > 0.05 ? 340 : 0; };
  const heat0 = rMat.uniforms.uHeat.value, crust0 = rMat.uniforms.uCrust.value, lh0 = lobeM.uniforms.uHeat.value, lc0 = lobeM.uniforms.uCrust.value;
  let frontWisps = null;
  SET.lavaCool = (k, t) => { k = clamp01(k);
    // (volcano redo) cooling: the crust closes and goes cold grey (uCool), the front turns to its stopped ropy crust, the plates
    // and crust cracks dim, steam rises off the stopped front: the river reads CONTAINED (lines 33-35), not flowing
    rMat.uniforms.uCool.value = sm(0.0, 0.8, k) * 0.9; lobeM.uniforms.uCool.value = sm(0.0, 0.6, k) * 0.9;
    if (k > 0.2) frontState('stop');
    for (const m of crustMats) m.emissiveIntensity = m.userData.e0 * (1 - 0.8 * sm(0.0, 0.7, k));
    if (t !== undefined && lobe.visible && SET.makeWisps) { if (!frontWisps) frontWisps = SET.makeWisps(10, 861);
      const p = lobe.position; frontWisps(v3(p.x, p.y + 0.5, p.z), 3.0, t, 0.4 + 0.6 * sm(0.1, 0.5, k), { rise: 7, size: 1.0, drift: 2.5, life: 5, op: 0.38 }); }
    rMat.uniforms.uHeat.value = heat0 * (1 - 0.55 * k); rMat.uniforms.uCrust.value = crust0 + (0.2 - crust0) * k;   // (lower = more crust)
    lobeM.uniforms.uHeat.value = lh0 * (1 - 0.55 * k); lobeM.uniforms.uCrust.value = lc0 + (0.2 - lc0) * k;
    fl.intensity *= 1 - 0.6 * k; fl2.intensity *= 1 - 0.6 * k;
    if (t !== undefined && lobe.visible && SET.steam) { const p = lobe.position; SET.steam(v3(p.x, p.y + 0.6, p.z + 0.6), t, { s: 0.9, n: 9, k: 0.5 + 0.5 * k, seed: 7 }); } };
  RESET.push(() => { rMat.uniforms.uHeat.value = heat0; rMat.uniforms.uCrust.value = crust0; lobeM.uniforms.uHeat.value = lh0; lobeM.uniforms.uCrust.value = lc0; lobe.visible = false; fl.intensity = 0; fl2.intensity = 0;
    rMat.uniforms.uCool.value = 0; lobeM.uniforms.uCool.value = 0; frontState('adv'); for (const m of crustMats) m.emissiveIntensity = m.userData.e0; setPlates(0);
    if (frontWisps) frontWisps(v3(0, -999, 0), 0, 0, 0); });

  // ============================================================================================ THE FLASHBACK RIVER (50 years ago)
  { const curve = SET.oldRoute; const N = 500, pos = [], uvs = [], idx = [], wAt = u => 6.0 + 5 * Math.max(0, (u - 0.72) / 0.28);
    for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPointAt(u), tg = curve.getTangentAt(u), sd = v3(tg.z, 0, -tg.x).normalize(), w = wAt(u);
      for (let k = 0; k <= 4; k++) { const s = (k / 4 - 0.5) * 2, qq = p.clone().addScaledVector(sd, s * w / 2); qq.y = mtnY(qq.x, qq.z) + 0.62 + 0.5 * (1 - s * s); pos.push(qq.x, qq.y, qq.z); uvs.push(k / 4, u); } }
    for (let i = 0; i < N; i++) for (let k = 0; k < 4; k++) { const a = i * 5 + k, b = a + 5; idx.push(a, b, a + 1, a + 1, b, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
    const m = lavaMat(E, { mode: 'uv', uvScale: [4.5, 200], flow: 0.006, crust: 0.4, heat: 1.15, front: 0, side: THREE.DoubleSide, banks: 1 });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = 'OldRiver'; world.add(mesh);
    const ol = new THREE.PointLight(0xff6a24, 0, 40, 1.3); world.add(ol);
    SET.oldRiver = { mesh, mat: m, set: (front) => { mesh.visible = front > 0.002; m.uniforms.uFront.value = front; ol.intensity = 0;
      if (!mesh.visible) return; const p = curve.getPointAt(clamp01(front)); ol.position.copy(p).add(v3(0, 4, 0)); ol.intensity = 420; } };
    RESET.push(() => SET.oldRiver.set(0)); }

  // ============================================================================================ MIA'S LEDGE CRACKS (line 18)
  // (sets r1) the ledge is LOW on the SW inner wall (r 16.8, ~3 above the lava), jutting out over the pool: MAP.Edge moves there
  // (its root on the wall), MAP.EdgeTop = where Mia stands (on the outer slab, by its lip: the lava ~3 below her).
  { const ed = MAP.Edge = SET.onRim(-0.5, 16.4), toC = v3(MC.x - ed.x, 0, MC.z - ed.z).normalize(), ang = Math.atan2(toC.x, toC.z);
    const g = new THREE.Group(); g.position.copy(ed); g.rotation.y = ang; world.add(g); SET.edge = g;     // local +Z = toward the pool (out over the lava)
    const rockM = new THREE.MeshStandardMaterial({ color: 0x3a302c, roughness: 0.95, flatShading: true });
    // a faceted rock slab (icosahedron, noisy) with a FLAT walkable top at local y +h/2
    const slab = (w, h, d, seed) => { const geo = new THREE.IcosahedronGeometry(1, 1); const p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const k = `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`; let hh = 0; for (let j = 0; j < k.length; j++) hh = (hh * 31 + k.charCodeAt(j)) | 0;
        const n = 1 + 0.16 * (H(hh & 1023, 401 + seed) - 0.5); let x = p.getX(i) * w / 2 * n, y = p.getY(i) * h * n, z = p.getZ(i) * d / 2 * n; y = Math.min(y, h / 2); p.setXYZ(i, x, y, z); }
      geo.computeVertexNormals(); return geo; };
    // the inner slab (stays; its uphill end buried in the wall) and the outer slab (breaks: pivot at its inner bottom edge)
    const inner = new THREE.Mesh(slab(4.4, 1.6, 3.8, 0), rockM); inner.position.set(0, -0.55, -1.0); inner.castShadow = inner.receiveShadow = true; g.add(inner);
    const piv = new THREE.Group(); piv.position.set(0, -1.1, 0.75); g.add(piv);
    const outer = new THREE.Mesh(slab(3.4, 1.0, 2.9, 7), rockM); outer.position.set(0, 0.85, 1.35); outer.castShadow = outer.receiveShadow = true; piv.add(outer);
    // (review14_0) the outer slab's KEEL: a rock mass under it, down into the lava (it read as a slab floating over a black slit); a
    // child of the pivot, so it breaks off and falls with the slab
    const keel = new THREE.Mesh(slab(3.0, 1.7, 2.5, 13), rockM); keel.position.set(0, -0.45, 1.05); keel.castShadow = keel.receiveShadow = true; piv.add(keel);
    // the buttress under the lip down into the lava (the ledge does not float)
    { const geo = new THREE.CylinderGeometry(1.5, 2.6, 6, 7, 2); const p = geo.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + 0.18 * (H(i, 411) - 0.5)), p.getY(i), p.getZ(i) * (1 + 0.18 * (H(i, 412) - 0.5)));
      geo.computeVertexNormals(); const bt = new THREE.Mesh(geo, rockM); bt.position.set(0, -3.9, -0.4); bt.scale.set(1.05, 1, 0.8); bt.castShadow = bt.receiveShadow = true; g.add(bt); }
    // the crack: a glowing strip in the gap between the slabs, opening with k
    const cm = lavaMat(E, { mode: 'world', scale: 3, crust: 0.7, heat: 0.85 });   // (review14_0: 0.85 / 1.4 read as a pale plank)
    const crack = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 0.09), cm); crack.rotation.x = -PI / 2; crack.position.set(0, 0.255, 0.75); g.add(crack);
    // (volcano redo) the ledge is the bpy model (t14_mtn_ledge: ONE rock cut in two, strata sides, a flat top at 0.25, the break
    // faces glowing hot): ledge_a in the group, ledge_b under the pivot; the code slabs stay as (hidden) transform references
    { const A = parts(E, 't14_mtn_ledge', 'ledge_a'), Bp = parts(E, 't14_mtn_ledge', 'ledge_b');
      if (A.length && Bp.length) { for (const o of [inner, outer, keel]) o.visible = false; g.children.forEach(c => { if (c.isMesh && c !== crack && c.geometry.type === 'CylinderGeometry') c.visible = false; });
        for (const p of A) { const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = m.receiveShadow = true; m.name = 'ledge_a'; g.add(m); }
        for (const p of Bp) { const m = new THREE.Mesh(p.geo, p.mat); m.castShadow = m.receiveShadow = true; m.name = 'ledge_b'; piv.add(m); }
        crack.geometry.dispose(); crack.geometry = new THREE.PlaneGeometry(3.4, 0.05); } }
    MAP.EdgeTop = g.localToWorld(v3(0, 0.25, 2.0));
    g.updateMatrixWorld(true);
    SET.edgeTilt = k => { const a = sm(0.35, 1, k), tip = a * a * 1.9 + 0.045 * sm(0.06, 0.33, k), drop = sm(0.55, 1, k) * 7; piv.rotation.set(tip, 0, 0.25 * a); piv.position.set(0, -1.1 - drop, 0.8 + 0.8 * a);
      g.updateMatrixWorld(true); const p = outer.localToWorld(v3(0, 0.5, 0.65)); return { p, q: outer.getWorldQuaternion(new THREE.Quaternion()) }; };
    SET.edgeCrack = k => { k = clamp01(k); crack.scale.set(sm(0, 0.3, k), 1 + 3 * sm(0.15, 0.4, k), 1); crack.visible = k > 0.01 && k < 0.55;
      const j = k < 0.35 ? Math.sin(k * 120) * 0.012 * sm(0.05, 0.3, k) : 0; g.rotation.z = j; return SET.edgeTilt(k); };
    RESET.push(() => { SET.edgeCrack(0); crack.visible = false; g.rotation.z = 0; }); }

  // ============================================================================================ THE ONE-CALL TIMELINE
  const ease = (a, b, x) => sm(a, b, x);
  // line 25: 0 -> 0.55 in its first ~0.9 s (the rush down the gully), -> 0.85 by its end (2.9 s); line 26: -> 0.93; then it crawls
  // to 1.0 while the dragons gulp (stops at ERUPT.stop)
  SET.riverFront = tr => { const a = tr - ERUPT.river0; if (a <= 0) return 0;
    if (a < 0.9) return 0.55 * (1 - Math.pow(1 - a / 0.9, 2));
    if (a < 2.9) return 0.55 + 0.30 * (1 - Math.pow(1 - (a - 0.9) / 2.0, 1.6));
    if (a < 6.3) return 0.85 + 0.08 * (1 - Math.pow(1 - (a - 2.9) / 3.4, 1.6));
    return 0.93 + 0.07 * ease(6.3, ERUPT.stop - ERUPT.river0, a); };
  SET.erupt = (tr, o = {}) => { if (tr < 0) return;
    SET.eruptPool(sm(0.8, 3.0, tr));
    SET.eruptBlast(tr - ERUPT.blast, { t: o.t ?? tr, flash: o.flash });
    const f = SET.riverFront(tr); if (f > 0) R.set(f);
    if (tr > ERUPT.stop) SET.lavaCool(sm(ERUPT.stop, ERUPT.stop + 8, tr), o.t ?? tr); };
  SET.eruptAt = (T, o = {}) => SET.erupt(T - ERUPT.T0, { t: T, ...o });
  ST.eruptResetAll = () => { for (const f of RESET) f(); };
}
