// s15 "Every Raindrop = 1 Year" - RAIN + AGING FX (web/story/rain15.js): the layer the acts call on top of the design r1
// blockouts (m15/rain15.js = SET.rain15: streaks / splashes / ripples / drips / panes / lightning; m15/age15.js = SET.age15 /
// SET.shimmer15). EVERYTHING HERE IS A PURE FUNCTION OF STORY TIME (E.T) + THE POSES OF THIS FRAME: no state is carried
// between frames (umbrella / coat meshes are rebuilt from their arguments; reset() hides everything every frame).
// Called from sets.js boot() (after age15). All ages / steps are keyed on WORDS (words.js), never on absolute seconds.
//
// ---- THE AGE CURVES (the cast reads them) --------------------------------------------------------------------------------
//   SET.fx15.ageOf(track, T = E.T) -> { age, step, dt, part, i }   track 'mia' | 'dan' | 'miaBaby':
//      mia      17 ............ 18 at W(17,'hit') (her ARM) ........ 19 / 20 / 21 / 22 = the four drops on her NECK, spread from
//               W(29,'four') to W(29,'neck')
//      dan      12 ............ 13..17 on "One." .. "Five..." (33) (his FACE), 18 'tight' / 19 'cracked' / 20 'ripped' (34),
//               21 "Nine." / 22 "Ten." (35)
//      miaBaby  1 ............. 2..6 = the five drops on her BACK, spread from W(21,'five') to W(21,'her') (the flashback)
//      age eases up over STEP_S (0.28 s) after each step (never a pop); dt = seconds since the last step (the pulse / shimmer
//      clock; Infinity before the first), part = where that drop hit.
//   SET.fx15.aging(charId, T = E.T, o) apply it: SET.age15(charId, age, { hit: dt }) + the falling drop + the shimmer at the
//      contact point for every step within [-0.25, 0.6] s. o.track (default = charId), o.fx: false = sizes only, o.s shimmer size.
//      Returns the ageOf() record. Call AFTER S() / the pose (it scales about the feet and reads the part positions).
//   SET.fx15.hit(charId, dt, part = 'ArmR', o)  one DROP HITS SKIN by hand: dt = seconds since contact. -0.25..0: the drop
//      falls onto the point (a bright elongated bead, from up-wind); 0..0.6: SET.shimmer15 (core flash + ring + sparkles).
//      parts: 'ArmR' 'ArmL' (forearm) 'face' 'head' (top) 'neck' (back of the neck) 'back' 'cheek'. Returns the world point.
//   SET.fx15.point(charId, part) the contact point itself (world).
//
// ---- THE UMBRELLA ----------------------------------------------------------------------------------------------------------
//   const u = SET.fx15.umbrella(key, o)   one umbrella per key (made once, at the first call: do it in a shot or at boot).
//      o = { r: canopy radius (1.08 = Mom's big black one: covers two kids), c: 0x15161c, len: shaft 1.0 }
//   u.hold(charId, arm, open, o)  the shaft through the hand end of that arm (call AFTER the pose), canopy up. open 0..1
//      (0 = furled, ribs folded on the shaft; 1 = open), o.tilt (rad, toward o.wind / the storm wind), o.inv 0..1 (inside out)
//      -> { grip, crown, rim (height of the rim), r }. The rain stops under an open canopy (a dynamic cover for this frame).
//   u.at(grip, up, open, o)        free placement (lying on the ground, in a stand ...): grip point + shaft direction
//   u.fly(dt, from, o)              FLYING AWAY IN THE WIND (28): dt = seconds since 'flew'; from = the grip pose at release
//      ({ grip, up } as hold() returned it, or a point). 0..0.25 s: it turns INSIDE OUT and is yanked up; then it tumbles up and
//      away down-wind on a curve (~5 m at 1 s, ~14 m at 2 s, up ~4 m), spinning. o.wind (unit horizontal, default the storm
//      wind), o.side (+-1 the lateral drift). Pure function of dt.
//   SET.fx15.UMB_GRIP = 0.05: the hand end sits this far above the hook's top on the shaft.
//
// ---- THE COAT OVER TWO HEADS (29-35) ---------------------------------------------------------------------------------------
//   SET.fx15.coat(o) -> { clear, top, mesh }   Mia's long coat as a cloth-like tent DRAPED OVER the obstacles of this frame:
//      the head (+ hair), torso and arm blocks of o.in (default ['mia', 'dan']) are boxes, the cloth is a 17 x 13 grid whose height is a
//      smooth max of a hanging drape and every box top + o.clr (0.09): it can never pass through a head. o.hands = [pL, pR]
//      pins the front corners to Mia's hands; o.front = a world point the pair faces (else in[0]'s facing); o.k 0..1 = the
//      THROW (0: bunched over Mia's hands, flung high; 1: settled); o.out = ids whose HEAD is out from under the front edge
//      (31-35: Daniel's head pokes out: his head is not an obstacle, his torso still is; clear reports if the cloth touches it).
//      Flutter in the wind (edges move most), a pure function of T. clear = the smallest gap between the cloth and any
//      obstacle top under it (>= 0 = nothing through anything; < 0 logs a page warning with the id).
//
// ---- THE STORM WIND -------------------------------------------------------------------------------------------------------
//   SET.fx15.wind(k, T) -> [dx, dz]  the rain slant for intensity k with GUSTS (a sum of slow sines: pure function of T); the
//      rain draws with it unless a shot passes its own o.wind; the umbrella / coat flutter use the same gusts.
//   SET.fx15.gust(T) 0..1 the gust strength now.
//   SET.fx15.flashAt(list, T) lightning on cue: list = [[t, seed, az], ...] (word times) -> the flash of this frame (0..1).
//
// Rain under umbrellas / the coat: the dynamic covers of this frame (SET.fx15.coverDyn(x, z, r, y)) are added to rain15's
// floor() (streaks stop on them, no splash under them). reset() empties them.
import { words } from './words.js';

export function fx15(E, ST) {
  const { THREE, v3, PI, SET, CH, world } = E;
  const R = SET.rain15, H = (a, b) => E.hash(a, b);
  const FX = SET.fx15 = {};
  const clamp01 = x => Math.max(0, Math.min(1, x));
  const sm = (a, b, x) => { const u = clamp01((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const { W, WE } = words(E, 'fx15');

  // ================================================================================================ wind + gusts
  FX.gust = T => clamp01(0.5 + 0.28 * Math.sin(T * 0.61 + 1.3) + 0.17 * Math.sin(T * 1.37 + 0.4) + 0.1 * Math.sin(T * 2.9 + 2.2));
  FX.wind = (k, T = E.T) => { const s = sm(0.35, 1, k), g = FX.gust(T);
    return [0.04 + 0.22 * s * (0.7 + 0.6 * g), 0.01 + 0.05 * s * (0.8 + 0.4 * g)]; };
  FX.windDir = () => v3(0.97, 0, 0.23).normalize();
  // rain: default wind = the gusting one
  const draw0 = R.draw;
  R.draw = (o = {}) => { draw0(o); if (!o.wind && R.req) R.req.wind = FX.wind(R.req.k, E.T); };
  // dynamic covers (umbrella / coat) on top of the static roofs
  const dyn = [];
  FX.coverDyn = (x, z, r, y) => dyn.push({ x, z, r2: r * r, y });
  const floor0 = R.floor, open0 = R.open;
  R.floor = (x, z) => { let y = floor0(x, z); for (const c of dyn) if ((x - c.x) ** 2 + (z - c.z) ** 2 < c.r2 && c.y > y) y = c.y; return y; };
  R.open = (x, z) => { if (!open0(x, z)) return false; for (const c of dyn) if ((x - c.x) ** 2 + (z - c.z) ** 2 < c.r2) return false; return true; };
  FX.flashAt = (list, T = E.T, o = {}) => { let k = 0; for (const [t, seed, az] of list) { const dt = T - t; if (dt >= 0 && dt < 0.9) k = Math.max(k, R.lightning(dt, { seed, az, ...o })); } return k; };

  // ================================================================================================ the age curves
  const lerpT = (a, b, i, n) => a + (b - a) * (n > 1 ? i / (n - 1) : 0);
  const TRACKS = {};
  const mk = (a0, steps) => ({ a0, steps: steps.sort((x, y) => x.t - y.t) });
  try {
    const neck = [0, 1, 2, 3].map(i => ({ t: lerpT(W(29, 'four'), W(29, 'neck'), i, 4), a: 19 + i, part: 'neck' }));
    TRACKS.mia = mk(17, [{ t: W(17, 'hit'), a: 18, part: 'ArmR' }, ...neck]);
    const cnt = ['one', 'two', 'three', 'four', 'five'].map((w, i) => ({ t: W(33, w), a: 13 + i, part: 'face' }));
    const l34 = ['tight', 'cracked', 'ripped'].map((w, i) => ({ t: W(34, w), a: 18 + i, part: i === 1 ? 'cheek' : 'face' }));
    TRACKS.dan = mk(12, [...cnt, ...l34, { t: W(35, 'nine'), a: 21, part: 'face' }, { t: W(35, 'ten'), a: 22, part: 'face' }]);
    TRACKS.miaBaby = mk(1, [0, 1, 2, 3, 4].map(i => ({ t: lerpT(W(21, 'five'), W(21, 'her'), i, 5), a: 2 + i, part: 'back' })));
  } catch (e) { console.warn('fx15 age tracks: ' + e.message); throw e; }
  FX.TRACKS = TRACKS;
  const STEP_S = FX.STEP_S = 0.28;
  FX.ageOf = (track, T = E.T) => { const tr = TRACKS[track]; if (!tr) throw new Error('fx15: no age track ' + track);
    let age = tr.a0, prev = tr.a0, last = -1;
    for (let i = 0; i < tr.steps.length; i++) { const s = tr.steps[i]; if (T < s.t) break; last = i;
      const e = sm(0, STEP_S, T - s.t); age = prev + (s.a - prev) * e; prev = s.a; }
    const s = last >= 0 ? tr.steps[last] : null;
    return { age, step: s ? s.a : tr.a0, dt: s ? T - s.t : Infinity, part: s ? s.part : null, i: last }; };
  FX.aging = (id, T = E.T, o = {}) => { const tr = TRACKS[o.track || id]; const r = FX.ageOf(o.track || id, T);
    SET.age15(id, r.age, { hit: r.dt });
    if (o.fx !== false) for (const s of tr.steps) { const dt = T - s.t; if (dt >= -0.25 && dt <= 0.6) FX.hit(id, dt, o.part || s.part, o); }
    return r; };

  // ================================================================================================ contact points + the hit
  const _v = v3(0, 0, 0), _b = new THREE.Box3();
  const fwdOf = (obj) => { obj.updateMatrixWorld(true); const e = obj.matrixWorld.elements; return v3(-e[8], -e[9], -e[10]).normalize(); };   // rotY 0 faces -Z
  // the way a character's FACE points: the group's facing turned by the head joint's yaw / pitch relative to the torso joint
  const faceDir = (id) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const f = fwdOf(ch.g);
    const qh = ch.P.Head.getWorldQuaternion(new THREE.Quaternion()), qt = ch.P.Torso.getWorldQuaternion(new THREE.Quaternion());
    return f.applyQuaternion(qh.multiply(qt.invert())).normalize(); };
  FX.faceDir = faceDir;
  FX.point = (id, part = 'ArmR') => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const P = ch.P;
    if (part === 'ArmR' || part === 'ArmL') { const sh = P[part].getWorldPosition(v3(0, 0, 0)), hd = SET.hand(id, part); return sh.lerp(hd, 0.62); }
    visBox(P.HeadMesh, _b); const c = _b.getCenter(v3(0, 0, 0)), sz = _b.getSize(v3(0, 0, 0)), f = faceDir(id), hd = Math.min(sz.x, sz.z) * 0.5;
    if (part === 'face') return c.addScaledVector(f, hd).add(v3(0, -sz.y * 0.04, 0));
    if (part === 'cheek') { const rt = f.clone().cross(v3(0, 1, 0)).normalize(); return c.addScaledVector(f, hd * 0.8).addScaledVector(rt, hd * 0.55); }
    if (part === 'head') return c.add(v3(0, sz.y * 0.5, 0));
    if (part === 'neck') { const fg = fwdOf(ch.g); return c.addScaledVector(fg, -hd * 0.9).add(v3(0, -sz.y * 0.5, 0)); }
    if (part === 'back') { visBox(SET.partMesh(id, 'Torso'), _b); const tc = _b.getCenter(v3(0, 0, 0)), ts = _b.getSize(v3(0, 0, 0)), ft = fwdOf(ch.g);
      return tc.addScaledVector(ft, -Math.min(ts.x, ts.z) * 0.5).add(v3(0, ts.y * 0.2, 0)); }
    return c; };
  // the falling drop: a bright elongated bead (pool of 6 per frame)
  const dropM = new THREE.MeshStandardMaterial({ color: 0xcfe4ff, emissive: 0x6a88b8, emissiveIntensity: 0.9, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.92 });
  const dropG = new THREE.SphereGeometry(0.04, 14, 10); dropG.scale(1, 2.6, 1);
  const DROPS = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(dropG, dropM); m.visible = false; m.name = 'fx15_drop'; m.renderOrder = 7; world.add(m); DROPS.push(m); }
  let nDrop = 0;
  FX.hit = (id, dt, part = 'ArmR', o = {}) => { const p = o.p ? o.p.clone() : FX.point(id, part);
    if (dt < 0 && dt >= -0.14 && nDrop < DROPS.length) { const m = DROPS[nDrop++], w = FX.wind(1, E.T), f = -dt * 9.5;   // 9.5 m/s, from up-wind
      m.position.set(p.x - w[0] * f, p.y + f, p.z - w[1] * f); m.rotation.set(-w[1], 0, w[0]); m.scale.setScalar(o.s ?? 1); m.visible = true; }
    if (dt >= 0 && dt <= 0.6) SET.shimmer15(p, dt, { s: o.s ?? 0.9, lift: o.lift ?? (part === 'ArmR' || part === 'ArmL' ? 0.12 : 0.05) });
    return p; };

  // ================================================================================================ THE UMBRELLA
  const NG = 8, NA = 5, NRr = 7;
  const UMB_GRIP = FX.UMB_GRIP = 0.05;
  const UMB = {};
  const metalM = new THREE.MeshStandardMaterial({ color: 0x8a8f98, roughness: 0.35, metalness: 0.8 });
  const handleM = new THREE.MeshStandardMaterial({ color: 0x3a2416, roughness: 0.5 });
  FX.umbrella = (key, o = {}) => { if (UMB[key]) return UMB[key];
    const r = o.r ?? 1.08, len = o.len ?? 1.0, col = new THREE.Color(o.c ?? 0x1e2a44);
    const g = new THREE.Group(); g.name = 'fx15_umbrella_' + key; g.visible = false; world.add(g);
    // shaft (local +Y from the grip), tip, hook handle below the grip
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, len + 0.1, 8), metalM); shaft.position.y = (len + 0.1) / 2 - 0.02; g.add(shaft);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.016, 0.16, 8), metalM); g.add(tip);
    const hookC = new THREE.CatmullRomCurve3([v3(0, 0.02, 0), v3(0, -0.12, 0), v3(0.02, -0.21, 0), v3(0.09, -0.25, 0), v3(0.15, -0.2, 0), v3(0.155, -0.13, 0)]);
    const hook = new THREE.Mesh(new THREE.TubeGeometry(hookC, 24, 0.024, 8, false), handleM); hook.position.y = -UMB_GRIP; g.add(hook);
    // the canopy: NG gores, each an (NA+1) x (NRr+1) patch; vertex colours darker on the seams
    const nv = NG * (NA + 1) * (NRr + 1), pos = new Float32Array(nv * 3), colA = new Float32Array(nv * 3), idx = [];
    for (let gi = 0; gi < NG; gi++) for (let a = 0; a <= NA; a++) for (let q = 0; q <= NRr; q++) { const vi = (gi * (NA + 1) + a) * (NRr + 1) + q;
      const seam = Math.min(a, NA - a) === 0 ? 1.6 : 1, rimB = q === NRr ? 1.5 : 1, cc = col.clone().multiplyScalar(seam * rimB * (0.92 + 0.08 * (gi % 2)));
      colA.set([cc.r, cc.g, cc.b], vi * 3);
      if (a < NA && q < NRr) { const v0 = vi, v1 = vi + 1, v2 = vi + NRr + 1, v3_ = vi + NRr + 2; idx.push(v0, v2, v1, v1, v2, v3_); } }
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); cg.setAttribute('color', new THREE.BufferAttribute(colA, 3)); cg.setIndex(idx);
    const canM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.3, metalness: 0.0, side: THREE.DoubleSide, envMapIntensity: 1.0 });
    const can = new THREE.Mesh(cg, canM); can.castShadow = true; can.name = 'fx15_canopy'; g.add(can);
    const ribM = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), metalM, NG); ribM.frustumCulled = false; g.add(ribM);
    const U = UMB[key] = { g, r, len, key, last: null };
    const crownY = len - 0.06;
    // rib angle from the shaft's downward axis: furled 0.06, open 1.2 (~69 deg), inside out -> 2.55 (ribs point up)
    const shape = (open, inv) => { const th = 0.06 + 1.14 * open + 1.35 * inv, bend = 0.32 * open * (1 - inv) - 0.45 * inv;
      const P = (phi, rr, f) => { const t = th + bend * rr * 0.6, d = rr * r * f; return [Math.sin(t) * d * Math.cos(phi), crownY - Math.cos(t) * d, Math.sin(t) * d * Math.sin(phi)]; };
      for (let gi = 0; gi < NG; gi++) for (let a = 0; a <= NA; a++) for (let q = 0; q <= NRr; q++) { const vi = (gi * (NA + 1) + a) * (NRr + 1) + q, aa = a / NA, rr = q / NRr;
        const phi = (gi + aa) / NG * 2 * PI, s = Math.sin(PI * aa);
        const f = (1 - 0.06 * s * Math.pow(rr, 1.4) * open) * (1 + 0.9 * (1 - open) * s * Math.min(1, rr * 3) * 0.12 / Math.max(0.12, Math.sin(th)));
        const p = P(phi, rr, Math.min(f, 1.6)); pos.set(p, vi * 3); }
      cg.attributes.position.needsUpdate = true; cg.computeVertexNormals(); cg.computeBoundingSphere();
      const _m = new THREE.Matrix4(); for (let gi = 0; gi < NG; gi++) { const p = P(gi / NG * 2 * PI, 1, 1); _m.makeTranslation(p[0], p[1], p[2]); ribM.setMatrixAt(gi, _m); } ribM.instanceMatrix.needsUpdate = true;
      tip.position.y = crownY + 0.08;
      const rim = P(0, 1, 1); return { rimY: rim[1], rimR: Math.hypot(rim[0], rim[2]) }; };
    const _q = new THREE.Quaternion(), Y = v3(0, 1, 0);
    U.at = (grip, up, open = 1, o = {}) => { const key2 = (open.toFixed(4)) + ':' + (o.inv || 0).toFixed(4);
      if (U.last !== key2) { U.shp = shape(clamp01(open), clamp01(o.inv || 0)); U.last = key2; }
      const u = up.clone().normalize(); _q.setFromUnitVectors(Y, u); if (o.spin) _q.multiply(new THREE.Quaternion().setFromAxisAngle(Y, o.spin));
      g.position.copy(grip); g.quaternion.copy(_q); g.visible = true; g.updateMatrixWorld(true);
      const crown = grip.clone().addScaledVector(u, crownY), rimC = grip.clone().addScaledVector(u, U.shp.rimY);
      if (open > 0.6 && !(o.inv > 0.3) && u.y > 0.7 && o.cover !== false) FX.coverDyn(rimC.x, rimC.z, U.shp.rimR * 0.92, rimC.y);
      return { grip: grip.clone(), up: u, crown, rim: rimC.y, rimC, r: U.shp.rimR }; };
    U.hold = (id, arm = 'ArmR', open = 1, o = {}) => { const hp = SET.hand(id, arm);
      let up = v3(0, 1, 0); if (o.tilt) { const w = o.wind || FX.windDir(); up = up.multiplyScalar(Math.cos(o.tilt)).addScaledVector(w, -Math.sin(o.tilt)).normalize(); }   // leaned INTO the wind
      return U.at(hp, up, open, o); };
    U.fly = (dt, from, o = {}) => { if (dt < 0) return null;
      const grip0 = from.isVector3 ? from : from.grip, w = (o.wind || FX.windDir()).clone().normalize(), side = v3(-w.z, 0, w.x).multiplyScalar(o.side ?? 1);
      const inv = sm(0, 0.25, dt), d = 9 * dt * dt / (1 + 0.8 * dt), h = 3.6 * (1 - Math.exp(-dt * 1.3)) + 0.6 * dt + 0.25 * Math.sin(dt * 3.3);
      const p = grip0.clone().addScaledVector(w, d).addScaledVector(side, 0.7 * Math.sin(dt * 1.6)).add(v3(0, h, 0));
      // tumble: tips down-wind, then rolls over and over about the side axis, + spin round the shaft
      const ax = side.clone().normalize(), ang = 0.35 * inv + 2.4 * Math.max(0, dt - 0.2) + 0.3 * Math.sin(dt * 2.1);
      const up = v3(0, 1, 0).applyAxisAngle(ax, ang);
      // the canopy rides above the grip: lift the grip so the canopy centre follows the path
      return U.at(p.addScaledVector(up, -0.5), up, 1, { inv: Math.min(1, inv), spin: dt * 4.5, cover: false }); };
    return U; };

  // ================================================================================================ THE COAT (a draped tent)
  const NU = 17, NV = 13;
  const coatPos = new Float32Array(NU * NV * 3), coatUV = new Float32Array(NU * NV * 2), cidx = [];
  for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { coatUV.set([i / (NU - 1), j / (NV - 1)], (j * NU + i) * 2);
    if (i < NU - 1 && j < NV - 1) { const a = j * NU + i; cidx.push(a, a + NU, a + 1, a + 1, a + NU, a + NU + 1); } }
  const coatG = new THREE.BufferGeometry(); coatG.setAttribute('position', new THREE.BufferAttribute(coatPos, 3)); coatG.setAttribute('uv', new THREE.BufferAttribute(coatUV, 2)); coatG.setIndex(cidx);
  const coatT = E.canvasTex(256, 256, (g2, w, h) => { g2.fillStyle = '#ffffff'; g2.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 4) { g2.fillStyle = `rgba(0,0,0,${0.05 + 0.04 * ((y / 4) % 2)})`; g2.fillRect(0, y, w, 2); }   // a soft wool weave
    g2.strokeStyle = 'rgba(40,20,10,0.55)'; g2.lineWidth = 5; g2.strokeRect(4, 4, w - 8, h - 8);                                // the hem stitched round the edge
    g2.strokeStyle = 'rgba(0,0,0,0.25)'; g2.lineWidth = 3; g2.beginPath(); g2.moveTo(w / 2, 0); g2.lineTo(w / 2, h); g2.stroke(); });   // the back seam
  coatT.colorSpace = THREE.SRGBColorSpace;
  const coatM = new THREE.MeshStandardMaterial({ color: 0x8a5a36, map: coatT, roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 1.3 });
  const coat = new THREE.Mesh(coatG, coatM); coat.name = 'fx15_coat'; coat.castShadow = true; coat.receiveShadow = true; coat.frustumCulled = false; coat.visible = false; world.add(coat);
  // world box of the VISIBLE meshes under obj (Box3.setFromObject also counts hidden helpers: the age extras, cast props)
  const _bb = new THREE.Box3();
  const visBox = (obj, out = new THREE.Box3()) => { out.makeEmpty(); obj.updateMatrixWorld(true);
    const walk = n => { if (!n.visible) return; if (n.isMesh && n.geometry) { if (!n.geometry.boundingBox) n.geometry.computeBoundingBox(); out.union(_bb.copy(n.geometry.boundingBox).applyMatrix4(n.matrixWorld)); } for (const ch of n.children) walk(ch); };
    walk(obj); return out; };
  FX.visBox = visBox;
  const boxesOf = (id, parts) => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const out = [];
    for (const k of parts) { const obj = k === 'Head' ? ch.P.Head : SET.partMesh(id, k); if (!obj) continue; const b = visBox(obj, new THREE.Box3()); if (b.isEmpty()) continue; b.id = id; b.part = k; out.push(b); }
    return out; };
  const smax = (a, b, k) => { const h = clamp01(0.5 + 0.5 * (b - a) / k); return a * (1 - h) + b * h + k * h * (1 - h); };
  FX.coat = (o = {}) => { const ins = o.in || ['mia', 'dan'], out = new Set(o.out || []), clr = o.clr ?? 0.09, T = E.T, k = o.k ?? 1;
    const obs = []; for (const id of ins) obs.push(...boxesOf(id, out.has(id) ? ['Torso', 'ArmL', 'ArmR'] : ['Head', 'Torso', 'ArmL', 'ArmR']));
    const heads = obs.filter(b => b.part === 'Head'), outHeads = [...out].flatMap(id => boxesOf(id, ['Head']));
    // the frame: X across the two heads, Z = front (toward o.front / in[0]'s facing)
    const hc = heads.map(b => b.getCenter(v3(0, 0, 0))), c = hc.reduce((a, p) => a.add(p), v3(0, 0, 0)).multiplyScalar(1 / Math.max(1, hc.length));
    let ax = hc.length > 1 ? hc[hc.length - 1].clone().sub(hc[0]) : v3(1, 0, 0); ax.y = 0; if (ax.lengthSq() < 1e-4) ax.set(1, 0, 0); ax.normalize();
    const fz = v3(-ax.z, 0, ax.x), fr = o.front ? o.front.clone().sub(c) : fwdOf(CH[ins[0]].g); fr.y = 0; if (fz.dot(fr) < 0) fz.negate();
    let hx = 0.2, zf = 0.2, zb = -0.2, top = -Infinity, topMin = Infinity;
    for (const b of obs.filter(b => b.part !== 'Torso')) { for (const x of [b.min.x, b.max.x]) for (const z of [b.min.z, b.max.z]) { const d = v3(x - c.x, 0, z - c.z), lz = d.dot(fz); hx = Math.max(hx, Math.abs(d.dot(ax))); zf = Math.max(zf, lz); zb = Math.min(zb, lz); } if (b.part === 'Head') { top = Math.max(top, b.max.y); topMin = Math.min(topMin, b.max.y); } }
    if (!heads.length) top = topMin = Math.max(...obs.map(b => b.max.y));
    const mx = o.mx ?? 0.3, ytop = topMin + clr + 0.02, hang = o.hang ?? 0.95, side = o.side ?? 0.65;
    // cloth size (rest lengths): across = 2 (hx + mx); front -> back over the heads then down the backs
    const ZF = zf + (o.mf ?? 0.12), ZB = zb - 0.1, over = ZF - ZB, Ltot = over + hang;
    // the front corners: Mia's hands (o.hands) or the front edge at the top
    const pins = o.hands || null;
    const g = FX.gust(T), fl = (0.03 + 0.04 * g) * (o.flutter ?? 1);
    const lp = (x, y, z) => v3(c.x + ax.x * x + fz.x * z, y, c.z + ax.z * x + fz.z * z);
    let clear = Infinity, hitId = null;
    for (let j = 0; j < NV; j++) for (let i = 0; i < NU; i++) { const u = i / (NU - 1) * 2 - 1, v = j / (NV - 1);   // v 0 = front edge, 1 = the back hem
      const sv = v * Ltot, au = Math.abs(u);
      // the rest shape: flat over the heads (a slight dome), then hanging down behind the backs; the sides droop
      let x = u * (hx + mx), z, y;
      if (sv <= over) { z = ZF - sv; y = ytop + 0.05 * Math.sin(PI * sv / over); }
      else { const d = sv - over; z = ZB - 0.18 * Math.sin(Math.min(1, d / hang) * PI / 2); y = ytop - d; }
      const sd = side * Math.pow(sm(0.55, 1, au), 1.3); y -= sd; x *= 1 - 0.12 * sm(0.55, 1, au);
      // flutter: travelling waves, more at the free edges (pure function of T)
      const e = Math.max(sm(0.4, 1, au), sm(0.55, 1, v), 0.25 * sm(0.0, 0.25, 0.25 - v));
      y += e * fl * Math.sin(T * 7.1 + u * 4.2 + v * 5.3); z += e * 0.6 * fl * Math.sin(T * 9.3 - u * 3.1 + 1.1);
      const p = lp(x, y, z);
      // the front corners pinned to the hands, falling off over the grid
      if (pins) for (const [pi, uu] of [[0, -1], [1, 1]]) { const hp = pins[pi]; if (!hp) continue; const w = Math.exp(-((u - uu) ** 2) / 0.35 - (v * v) / 0.03); p.lerp(hp, w * 0.95); }
      // the throw: k < 1 = bunched toward the hands and flung up, settling as k -> 1
      if (k < 1) { const hm = pins ? pins[0].clone().lerp(pins[1], 0.5) : c.clone(); const kk = sm(0, 1, k), w = (1 - kk) * (0.35 + 0.5 * v);
        p.lerp(hm.add(v3(0, 0.35, 0)), w); p.y += (1 - kk) * 0.45 * Math.sin(PI * (1 - kk)); }
      // drape over every obstacle box: the cloth never goes below (box top + clr) over its footprint, falling off outside it
      for (const b of obs) { const dx = Math.max(b.min.x - p.x, 0, p.x - b.max.x), dz = Math.max(b.min.z - p.z, 0, p.z - b.max.z), d = Math.hypot(dx, dz);
        if (d > 0.5) continue; const env = b.max.y + clr - 3.5 * Math.pow(d, 1.3); if (env > p.y - 0.1) p.y = smax(p.y, env, 0.05); }
      coatPos.set([p.x, p.y, p.z], (j * NU + i) * 3); }
    coatG.attributes.position.needsUpdate = true; coatG.computeVertexNormals(); coatG.computeBoundingSphere(); coatG.computeBoundingBox();
    coat.visible = true; coat.updateMatrixWorld(true);
    // the check: cast down onto every head / torso top (corners + centre): the cloth must be above it (in) / not inside it (out)
    const _r = new THREE.Raycaster(), dn = v3(0, -1, 0);
    const test = [...obs.filter(b => b.part === 'Head' || b.part === 'Torso'), ...outHeads.map(b => (b.out = 1, b))];
    for (const b of test) for (const [fx_, fz_] of [[0.5, 0.5], [0.06, 0.06], [0.94, 0.06], [0.06, 0.94], [0.94, 0.94]]) {
      const x = b.min.x + (b.max.x - b.min.x) * fx_, z = b.min.z + (b.max.z - b.min.z) * fz_;
      _r.set(v3(x, b.max.y + 4, z), dn); const hits = _r.intersectObject(coat, false); if (!hits.length) continue;
      let gap;
      if (b.out) gap = hits.some(h => h.point.y < b.max.y + 0.02 && h.point.y > b.min.y - 0.02) ? -1 : 1;
      else { const under = hits.filter(h => h.point.y < b.max.y + 0.5); gap = under.length ? Math.min(...under.map(h => h.point.y - b.max.y)) : 1; }
      if (gap < clear) { clear = gap; hitId = b.id + ':' + b.part + (b.out ? '(out)' : ''); } }
    if (clear < 0) console.warn(`fx15 coat: cloth through ${hitId} (${clear.toFixed(3)}) at T ${T.toFixed(2)}`);
    if (k > 0.7) FX.coverDyn(c.x + fz.x * (ZF + ZB) / 2, c.z + fz.z * (ZF + ZB) / 2, Math.min(hx + mx, over / 2) * 1.05, ytop - 0.25);
    return { clear, top: ytop, mesh: coat, c, ax, fz, hx, ZF, ZB }; };

  // ================================================================================================ RAIN ON GLASS (shader)
  // Every pane made with SET.rain15.glass() also gets a procedural shader layer (per pixel, a pure function of uT): thousands of
  // small impact beads that pop in and dry away + runners that slide down in jerks leaving a wet trail with beads, shaded as
  // water on night glass (a dark refracting body, a bright lower rim, a highlight), + a faint wet film. pane.set(k) drives it;
  // the old fine-droplet textures are switched off (the big instanced beads + trails stay on top). o.flash: lightning (0..1).
  const GLASS_VS = `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
  const GLASS_FS = `precision highp float; varying vec2 vUv; uniform float uT, uK, uF, uSeed; uniform vec2 uSize;
    float h1(vec2 p) { p = fract(p * vec2(123.34, 456.21) + uSeed * 0.137); p += dot(p, p + 45.32); return fract(p.x * p.y); }
    vec3 h3(vec2 p) { return vec3(h1(p), h1(p + 17.31), h1(p + 41.7)); }
    // one drop: q = offset / radius; returns (alpha, colour) composited over acc
    void drop(vec2 q, float a, inout vec4 acc, float aa) { float d = length(q); if (d > 1.0 + aa) return;
      float m = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d); float h = sqrt(max(0.0, 1.0 - d * d));
      vec3 c = mix(vec3(0.10, 0.13, 0.19), vec3(0.03, 0.04, 0.07), h);                         // the refracting body (dark night glass)
      float rim = smoothstep(0.55, 0.95, d) * smoothstep(0.2, -0.6, q.y);                     // light caught in the lower rim
      c = mix(c, vec3(0.80, 0.86, 1.0) * (1.0 + 0.8 * uF), rim * 0.85);
      float hl = smoothstep(0.32, 0.05, length(q - vec2(-0.32, 0.38)));                       // the highlight
      c = mix(c, vec3(1.0), hl * 0.9);
      float al = m * a * (0.42 + 0.45 * rim + 0.5 * hl);
      acc.rgb = mix(acc.rgb, c, al); acc.a = acc.a + al * (1.0 - acc.a); }
    void main() { vec2 p = vUv * uSize; float aa, px = length(fwidth(p)) * 1.2;   // px: one pixel in metres (continuous: no seams at cell edges)                                              // p in metres, y up
      vec4 acc = vec4(0.62, 0.68, 0.80, 0.05 + 0.05 * uK);                                    // a faint wet film on the glass
      // ---- impact beads: a 3.4 cm grid, the share that is wet grows with uK; each bead pops in, sits, dries away
      for (int L = 0; L < 2; L++) { float cs = L == 0 ? 0.052 : 0.031; vec2 g = p / cs + float(L) * 0.37; g.x += 0.5 * floor(g.y) * float(1 - L); vec2 id = floor(g), f = fract(g) - 0.5;
        vec3 n = h3(id + float(L) * 9.1); if (n.x > (L == 0 ? 0.1 + 0.5 * uK : 0.06 + 0.3 * uK)) continue;
        float P = 3.0 + 5.0 * n.y, ph = fract(uT / P + n.z), life = smoothstep(0.0, 0.015, ph) * (1.0 - smoothstep(0.7, 1.0, ph));
        float r = (L == 0 ? 0.0045 + 0.012 * n.y * n.y * n.y : 0.0025 + 0.0035 * n.z) * (0.85 + 0.3 * smoothstep(0.0, 0.3, ph));
        vec3 j = h3(id + 3.7); vec2 c = (j.xy - 0.5) * (cs - 2.2 * r) / cs; aa = px / r;
        drop((f - c) * cs / r, life, acc, aa); }
      // ---- runners: 3 lanes of columns; each column's drop slides down the whole pane in jerks, a trail + beads above it
      for (int L = 0; L < 3; L++) { float cw = 0.085 + 0.025 * float(L), ox = float(L) * 0.031; float cx = floor((p.x + ox) / cw);
        vec3 n = h3(vec2(cx, 7.0 + float(L) * 3.0)); if (n.x > 0.1 + 0.3 * uK) continue;
        float P = 2.6 + 3.5 * n.y, tt = uT / P + n.z, cyc = floor(tt), s = fract(tt); vec3 m = h3(vec2(cx, cyc + float(L) * 13.0));
        float sit = 0.25 + 0.3 * m.x, u = max(0.0, s - sit) / (1.0 - sit);
        float jerk = u + 0.035 * sin(u * 31.0 + m.y * 6.0) * (1.0 - u), y0 = uSize.y * (0.55 + 0.45 * m.z);
        float y = y0 - jerk * jerk * (y0 + 0.1) * 1.05;
        float wig = 0.012 * sin(p.y * 9.0 + m.y * 6.0) + 0.006 * sin(p.y * 23.0 + m.x * 3.0);
        float xc = (cx + 0.5) * cw - ox + (m.y - 0.5) * cw * 0.35 + wig;
        float r = 0.009 + 0.008 * m.x;
        float fade = smoothstep(0.0, 0.04, s) * (1.0 - smoothstep(0.93, 1.0, s));
        // the trail: a thin wet line from y0 down to the drop, thinning upward, with beads left behind
        if (p.y > y && p.y < y0 + r) { float k = (p.y - y) / max(0.01, y0 - y), w = r * (0.42 - 0.22 * k), dx = abs(p.x - xc);
          float tl = (1.0 - smoothstep(w * 0.6, w, dx)) * (0.32 - 0.22 * k) * fade; acc.rgb = mix(acc.rgb, vec3(0.75, 0.8, 0.92), tl); acc.a += tl * (1.0 - acc.a);
          float bs = 0.04, bi = floor((p.y - y) / bs); vec3 b = h3(vec2(cx * 3.1 + bi, cyc + float(L)));
          if (b.x < 0.3) { float br = r * (0.28 + 0.25 * b.y); vec2 bq = vec2(p.x - xc - (b.z - 0.5) * r * 0.5, p.y - (y + (bi + 0.5) * bs)) / br; aa = px / br; drop(bq, fade, acc, aa); } }
        vec2 q = vec2((p.x - xc) / r, (p.y - y) / (r * (1.0 + 0.25 * smoothstep(0.0, 0.2, u)))); aa = px / r;
        drop(q, fade, acc, aa); }
      acc.rgb += uF * 0.25 * acc.a;
      gl_FragColor = vec4(acc.rgb, clamp(acc.a, 0.0, 0.95)); }`;
  const glass0 = R.glass;
  R.glass = (o) => { const pane = glass0(o);
    const mat = new THREE.ShaderMaterial({ vertexShader: GLASS_VS, fragmentShader: GLASS_FS, transparent: true, depthWrite: false, fog: false,
      uniforms: { uT: { value: 0 }, uK: { value: 0 }, uF: { value: 0 }, uSeed: { value: o.seed ?? 1 }, uSize: { value: new THREE.Vector2(o.w, o.h) } } });
    mat.extensions = { derivatives: true };
    const sh = new THREE.Mesh(new THREE.PlaneGeometry(o.w, o.h), mat); sh.position.z = 0.003; sh.renderOrder = 7; sh.name = 'fx15_glass'; sh.frustumCulled = false; pane.grp.add(sh);
    const fine = pane.grp.children.filter(c => c.isMesh && !c.isInstancedMesh && c !== sh);
    const set0 = pane.set;
    pane.set = (k = 1, so = {}) => { set0(k); const kk = typeof k === 'string' ? ({ drizzle: 0.35, storm: 1 })[k] : k;
      for (const m of fine) m.visible = so.fine === true;
      mat.uniforms.uT.value = E.T; mat.uniforms.uK.value = kk; mat.uniforms.uF.value = so.flash ?? Math.min(1, ST.flash || 0); };
    return pane; };
  // ================================================================================================ per frame
  ST.reset13 = ST.reset13 || [];
  ST.reset13.push(() => { dyn.length = 0; nDrop = 0; for (const m of DROPS) m.visible = false; for (const U of Object.values(UMB)) U.g.visible = false; coat.visible = false; });
  return FX;
}
