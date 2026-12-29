// s18 "Don't Move When The Music Stops" - MR. FROSTY, THE TRUCK RIG (web/story/m18/truck18.js). TRUCK part.
// The bpy model (src/models/t18_truck.py -> assets/t18_truck.glb) posed by PURE functions of their arguments (no state between
// frames): every helper below takes story time t (and word times from the shot: W(line, 'word')) and returns pose fields that
// SET.frosty.pose(o) applies. Drop-in for the design block-out (m18/frosty18.js): same node names, same pose() fields and
// return value, same SET.frosty handle; plus the rig helpers. Build: truck18(E, ST) (call INSTEAD of frosty18(E, ST)).
//
// TRUCK FRAME (local): origin on the ground midway between the axles, FORWARD +X, up +Y, RIGHT +Z = the kerb side (serving
// window + awning), LEFT -Z = the street side (brass SPEAKER horn, coiled CABLE, big yellow PLUG). Length 7.6 (bumpers), width
// 2.7, box roof 3.02 (1.6 x the t17 car), cone + cherry to ~6.6 (cherry lens ~6.25). Wheels r 0.52 at x -2.35 / +2.25.
//
// F = SET.frosty
//  F.pose(o) -> { cherry, circle, head, plug, plugBox, box }  o (all optional):
//     p (world v3 of the origin), yaw (rad about +Y, 0 = facing +X; +PI/2 = facing -Z), bounce (body pitch, + = nose down),
//     roll (body roll), wheel (rad), eyes (0 dark .. 1 lit), wide (0 .. 1: eyes x1.4), idle (engine shiver 0..1, uses o.t),
//     light: null | { at: world v3 } | { yaw, pitch } (truck-local; pitch from straight down) + k (0..1), r (circle radius 2.3)
//     arm: { base, a1, a2, a3, head, roll, lid (0 open .. 1 shut) } (radians; omitted = folded flat on the roof)
//     shadow: { at: world v3 (ground), r, k } the big soft scoop shadow (scoop() returns it)
//     plug: undefined (in its socket) | { k (0 in .. 1 out), at: world v3 (the hand: the plug's grip there), up: v3 (prongs
//           direction, default up), t: seconds since the yank (the loose cable whips, decaying), cable: 'speaker' (still on the
//           speaker: a stretched coil) | 'loose' (ripped off: hangs from the plug) } | { ground: { p: world v3, yaw } } (lying)
//     fold: 0..1 the self-scoop lawn-chair fold (selfScoop() drives it), variant handled at build (truck18(E, ST, { variant }))
//     t: story time (only for the idle shiver + the cable whip)
//  F.route(points: [world v3], { r: corner radius 4 }) -> { L, at(s) -> { p, yaw, k (curvature) } }
//  F.motion(keys: [{ t, s, v }]) -> (t) -> { s, v, a }   (C1 cubic between keys; v 0 keys = stops; extrapolates linearly)
//  F.drive(route, mot, t, o) -> { p, yaw, wheel, bounce, roll }   (brake dip + the PARK BOUNCE after every stop: 2 damped cycles
//           0.6 s, ~3 deg; o.stops = extra stop times; o.idle adds the engine shiver while stopped)
//  F.park(at: { p, yaw }, t, tPark, o) -> the pull-in: rolls the last o.d (6 m) and stops on tPark (+ bounce); o.v (5 m/s) in
//  F.leave(at, t, tGo, o)    -> pulls away from a park spot at tGo (accelerating o.acc 2.2 m/s2)
//  F.eyes(t, tCut) -> 0..1 (the headlight eyes flick on when the music cuts)
//  F.spin(t, t0, o) -> light { yaw, pitch, k }    (the cherry spins up from t0: the circle races round the truck)
//  F.aim(t, keys: [{ t, at: world v3 }], o) -> light { at, k }  (eased glides between ground points; o.settle: overshoot)
//  F.ik(target: world v3 (bowl centre), o) -> arm   (o.pitch3: seg3 pitch, default -0.9; o.lid; o.roll; o.headAbs)
//  F.armFold() -> the folded arm; F.armMix(a, b, u) -> blend
//  F.scoop(t, { at: world v3 (the thing), tSnap (= the SCOOP word), tUp (unfold start, default tSnap - 2.2), hover (1.4),
//           sniff: [t0, t1] (head roll +-0.25 at 2 Hz), retract (tSnap + 0.7), miss: true (no dive: hover + retract only) })
//           -> { arm, shadow, head, caught (t >= tSnap), lid }
//  F.selfScoop(t, { tLand, tTurn, tCrunch, tCone }) -> { light, arm, fold, wide, cone } : 30 settles on its own hood, 31 the head
//           turns 180 deg and looks at its roof (eyes wide), 32 the arm curls over the roof, CRUNCH, folds like a lawn chair
//           (cone in, roof down, sides in, shrink) and the little cone appears at the scoop
//  F.cone(o) -> places the CONE PROP: { p: world v3 (centre), yaw, lie (0 upright .. 1 on its side), crack (0..1), glow
//           (cherry 0..1), s (scale, 1 = 0.53 m long), visible } ; F.plop(t, t0, from, to) -> { p, lie, spin } (the plop
//           onto the road: falls, bounces twice, settles on its side; ground contact computed from the mesh)
//  F.ground(x, z) -> y (SET.gy; the circle, shadow, plug and cone sit ON the set's ground)
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const GLB = await new GLTFLoader().loadAsync(new URL('../../../assets/t18_truck.glb', import.meta.url).href);

export function truck18(E, ST = {}, opt = {}) {
  const { THREE, PI, v3, world, SET } = E;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const eio = u => (u = clamp(u), u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2);
  const eout = u => 1 - Math.pow(1 - clamp(u), 3);
  const lerp = (a, b, u) => a + (b - a) * u;
  const variant = opt.variant || 'old';
  // ------------------------------------------------------------------------------------------------ the instance
  const MATS = {};
  const cloneMat = m => { if (!MATS[m.name]) { const c = m.clone(); c.name = m.name; MATS[m.name] = c; } return MATS[m.name]; };
  const src = GLB.scene.getObjectByName('Frosty'), srcCone = GLB.scene.getObjectByName('ConeProp');
  const G = src.clone(true), CP = srcCone.clone(true);
  G.name = variant === 'old' ? 'Frosty' : 'Frosty_' + variant; CP.name = 'ConeProp';
  for (const R of [G, CP]) R.traverse(n => { if (n.isMesh) { n.material = cloneMat(n.material); n.castShadow = true; n.receiveShadow = true; n.frustumCulled = false; } });
  world.add(G); world.add(CP); CP.visible = false;
  const N = (name, R = G) => { const o = R.getObjectByName(name); if (!o) console.warn('t18_truck: missing node', name); return o; };
  const BODY = N('Body'), SHELL = N('Shell'), LOWER = N('Lower'), UPPER = N('Upper'), CAB = N('Cab'), CONE = N('Cone'), CH = N('Cherry'),
    LENS = N('Lens'), ARM = N('ArmBase'), J = [N('J1'), N('J2'), N('J3')], HEAD = N('ScoopHead'), BOWL = N('Bowl'), LID = N('Lid'),
    LEVER = N('Lever'), SPK = N('Speaker'), SOCK = N('Socket'), PLUG = N('Plug'), CABLE = N('Cable'), FREE = N('FreeSign'),
    eyes = [N('EyeL'), N('EyeR')], wheels = ['WheelFL', 'WheelFR', 'WheelRL', 'WheelRR'].map(n => N(n)),
    HALF = [N('ConeHalfA', CP), N('ConeHalfB', CP)];
  const REST = new Map(); G.traverse(n => REST.set(n, { p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone() }));
  const rest = n => { const r = REST.get(n); n.position.copy(r.p); n.quaternion.copy(r.q); n.scale.copy(r.s); };
  // materials: full colour (no world desat), the glows
  const mats = MATS;
  for (const m of Object.values(MATS)) { if (SET.desat) SET.desat[m.name] = 1; if (m.map) m.map.anisotropy = 4; }
  const em = (name, hex) => { const m = MATS[name]; if (m) { m.emissive = new THREE.Color(hex); m.emissiveIntensity = 0; } return m; };
  em('FrostyEye', 0xfff0c0); em('FrostyCherry', 0xff1030); em('FrostyLens', 0xff2a48); em('FrostyTail', 0xff2030); em('FrostyShine', 0xffffff); em('FrostyFrostIn', 0xcfe6ff);
  if (MATS.FrostyShine) MATS.FrostyShine.emissiveIntensity = 0.6;
  if (MATS.FrostyFrostIn) MATS.FrostyFrostIn.emissiveIntensity = 0.25;
  if (MATS.FrostyGlass) { MATS.FrostyGlass.metalness = 0.3; MATS.FrostyGlass.roughness = 0.08; }
  if (MATS.FrostyLens) { MATS.FrostyLens.transparent = false; }
  // the NEW truck (35-36): mint + white, no arm, no cherry light, no speaker; the FREE sign
  if (variant === 'new') {
    ARM.visible = false; CH.visible = false; SPK.visible = false; CABLE.visible = false; SOCK.visible = false;
    if (MATS.FrostyPink) MATS.FrostyPink.color.setHex(0xaef0d8); if (MATS.FrostyPinkPlain) MATS.FrostyPinkPlain.color.setHex(0x9fe8cf);
    if (MATS.FrostyPinkDark) MATS.FrostyPinkDark.color.setHex(0x7fd4b8); if (MATS.FrostyGrille) MATS.FrostyGrille.color.setHex(0xc8ffe8);
  } else if (FREE) FREE.visible = false;
  const CPM = {}; for (const h of HALF) h.traverse(n => { if (n.isMesh) { const m = n.material; CPM[m.name] = m; } });
  // ------------------------------------------------------------------------------------------------ world-level light fx
  // the visible red light cone: a soft volumetric shell (brighter where the view crosses more of the cone) + an inner core
  const beamMat = (soft, op) => new THREE.ShaderMaterial({ name: 'FrostyBeam', transparent: true, depthWrite: false, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, col: { value: new THREE.Color(0xff2a44) }, soft: { value: soft }, op: { value: op }, axis: { value: new THREE.Vector3(0, -1, 0) } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying float vY; varying float vD; void main(){ vec4 wp = modelMatrix * vec4(position,1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); vD = length(cameraPosition - wp.xyz); vY = uv.y; gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform float k; uniform vec3 col; uniform float soft; uniform float op; uniform vec3 axis; varying vec3 vN; varying vec3 vV; varying float vY; varying float vD;
      void main(){ float f = abs(dot(normalize(vN), normalize(vV))); float a = pow(f, soft) * op * k * (0.35 + 0.65 * vY) * smoothstep(0.0, 0.08, 1.0 - vY) * smoothstep(0.6, 3.5, vD) * (1.0 - 0.85 * pow(abs(dot(normalize(vV), axis)), 6.0));
        gl_FragColor = vec4(col * a, a); }` });
  const beamG = new THREE.CylinderGeometry(0.04, 1, 1, 48, 1, true);      // top radius 0.04 at the lens (uv.y 1), bottom 1 on the ground (uv.y 0)
  const BEAM = new THREE.Mesh(beamG, beamMat(1.4, 0.55)); BEAM.name = 'Beam'; BEAM.renderOrder = 7; BEAM.frustumCulled = false;
  const CORE = new THREE.Mesh(beamG, beamMat(2.6, 0.6)); CORE.renderOrder = 7; CORE.frustumCulled = false;
  world.add(BEAM); world.add(CORE);
  // ground decals (the red circle + the scoop shadow): a polar grid draped on the set's ground every frame
  const drape = (rings, segs) => { const g = new THREE.BufferGeometry(), P = [], U = [], I = [];
    for (let r = 0; r <= rings; r++) for (let s = 0; s <= segs; s++) { const rr = r / rings, a = s / segs * 2 * PI; P.push(rr * Math.cos(a), 0, rr * Math.sin(a)); U.push(0.5 + 0.5 * rr * Math.cos(a), 0.5 + 0.5 * rr * Math.sin(a)); }
    for (let r = 0; r < rings; r++) for (let s = 0; s < segs; s++) { const a = r * (segs + 1) + s, b = a + segs + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
  const ctex = (draw, n = 256) => { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };
  const ringTex = ctex((g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, 'rgba(255,40,64,0.40)'); rg.addColorStop(0.72, 'rgba(255,34,58,0.48)'); rg.addColorStop(0.81, 'rgba(255,30,54,0.62)');
    rg.addColorStop(0.845, 'rgba(255,22,48,1.0)'); rg.addColorStop(0.92, 'rgba(235,10,40,1.0)'); rg.addColorStop(0.955, 'rgba(255,20,48,0.45)'); rg.addColorStop(1, 'rgba(255,0,30,0)');
    g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const circM = new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, name: 'FrostyCircle', fog: false });
  const CIRC = new THREE.Mesh(drape(10, 64), circM); CIRC.name = 'RedCircle'; CIRC.renderOrder = 5; CIRC.frustumCulled = false; world.add(CIRC);
  const shadTex = ctex((g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    rg.addColorStop(0, 'rgba(20,8,24,0.62)'); rg.addColorStop(0.45, 'rgba(20,8,24,0.5)'); rg.addColorStop(1, 'rgba(20,8,24,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); });
  const shadM = new THREE.MeshBasicMaterial({ map: shadTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6, name: 'FrostyShadow', fog: false });
  const SHAD = new THREE.Mesh(drape(8, 48), shadM); SHAD.name = 'ScoopShadow'; SHAD.renderOrder = 6; SHAD.frustumCulled = false; world.add(SHAD);
  const drapeOn = (M, c, R, lift) => { const P = M.geometry.attributes.position, n = P.count, s = (M.userData.s0 ||= Float32Array.from(P.array));
    M.position.set(c.x, 0, c.z); M.scale.set(1, 1, 1);
    for (let i = 0; i < n; i++) { const x = s[i * 3] * R, z = s[i * 3 + 2] * R; P.setXYZ(i, x, F.ground(c.x + x, c.z + z) + lift, z); }
    P.needsUpdate = true; M.geometry.computeBoundingSphere(); };
  const SPOT = new THREE.SpotLight(0xff2a40, 0, 30, 0.3, 0.45, 1.2); SPOT.castShadow = false; world.add(SPOT); world.add(SPOT.target);
  // headlight glow sprites (soft additive halos in front of the eyes when lit)
  const haloTex = ctex((g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); rg.addColorStop(0, 'rgba(255,246,210,0.9)'); rg.addColorStop(0.25, 'rgba(255,236,180,0.45)'); rg.addColorStop(1, 'rgba(255,230,170,0)'); g.fillStyle = rg; g.fillRect(0, 0, w, w); }, 128);
  const halos = eyes.map(e => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, name: 'FrostyHalo', fog: false }));
    s.position.set(0.12, 0, 0); s.scale.setScalar(0.9); s.renderOrder = 8; e.add(s); return s; });
  const cherryHalo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, color: 0xff3048, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, name: 'FrostyCherryHalo', fog: false }));
  cherryHalo.renderOrder = 8; LENS.add(cherryHalo); cherryHalo.position.set(0, 0, 0.06); cherryHalo.scale.setScalar(0.8);
  // ------------------------------------------------------------------------------------------------ the dynamic cable (plug out)
  const cableM = MATS.FrostyCable;
  const DYN = new THREE.Mesh(new THREE.BufferGeometry(), cableM); DYN.name = 'CableDyn'; DYN.castShadow = true; DYN.frustumCulled = false; world.add(DYN); DYN.visible = false;
  const CAB_START = v3(-3.0, 2.4, -1.55);      // truck-local: the speaker end of the cable (by the horn mount)
  const CABLE_LEN = 3.4;
  const coilTube = (path, turns, amp, r = 0.045) => {   // path: [v3 world], a helix wound round it
    const curve = new THREE.CatmullRomCurve3(path), n = 220, pts = [], up = v3(0, 1, 0);
    for (let k = 0; k <= n; k++) { const u = k / n, c = curve.getPointAt(u), tg = curve.getTangentAt(u);
      let n1 = tg.clone().cross(up); if (n1.lengthSq() < 1e-6) n1 = tg.clone().cross(v3(1, 0, 0)); n1.normalize(); const n2 = tg.clone().cross(n1).normalize();
      const cl = Math.min(1, u / 0.05, (1 - u) / 0.06), a = u * turns * 2 * PI;
      pts.push(c.addScaledVector(n1, Math.cos(a) * amp * cl).addScaledVector(n2, Math.sin(a) * amp * cl)); }
    DYN.geometry.dispose(); DYN.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 520, r, 8, false); DYN.visible = true; };
  // ------------------------------------------------------------------------------------------------ cone prop contact (rest)
  CP.updateMatrixWorld(true);
  const cpVerts = []; for (const h of HALF) h.traverse(n => { if (n.isMesh) { const P = n.geometry.attributes.position; const step = Math.max(1, Math.floor(P.count / 1500));
    for (let i = 0; i < P.count; i += step) cpVerts.push({ n, v: v3(P.getX(i), P.getY(i), P.getZ(i)) }); } });
  const LIE = Math.atan2(0.135, 0.37);     // the cone's axis tilt when it lies on its side (rim + swirl on the road, tip up a little)
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler();
  // ------------------------------------------------------------------------------------------------ F
  const L = [2.7, 2.4, 1.7], HEADX = 0.94;   // segment lengths + the bowl centre ahead of the ScoopHead pivot
  const FOLDED = { base: 0, a1: 0.02, a2: PI - 0.06, a3: -(PI - 0.08), head: 0.02, roll: 0, lid: 1 };
  const F = SET.frosty = { G, BODY, SHELL, LOWER, UPPER, CAB, CONE, CH, LENS, BEAM, CIRC, SPOT, SHAD, ARM, J, HEAD, BOWL, LID, LEVER, PLUG, SOCK, SPK, CABLE, eyes, wheels, mats, L,
    CP, HALF, variant,
    ground: (x, z) => (SET.gy ? SET.gy(x, z) : 0.012),
    armFold: () => ({ ...FOLDED }),
    armMix(a, b, u) { const o = {}; for (const k of ['base', 'a1', 'a2', 'a3', 'head', 'roll', 'lid']) o[k] = lerp(a[k] ?? FOLDED[k], b[k] ?? FOLDED[k], u); return o; },
    pose(o = {}) {
      const yaw = o.yaw || 0, t = o.t || 0;
      for (const n of [BODY, SHELL, LOWER, UPPER, CAB, CONE, CH, ARM, ...J, HEAD, LID, LEVER, PLUG, ...wheels, ...eyes]) rest(n);
      G.position.copy(o.p || v3(0, 0, 0)); G.rotation.set(0, yaw, 0); G.scale.setScalar(1); G.visible = true;
      CONE.visible = true; CH.visible = variant === 'old'; ARM.visible = variant === 'old';
      const idle = (o.idle || 0) * (0.0025 * Math.sin(t * 2 * PI * 23) + 0.0015 * Math.sin(t * 2 * PI * 37 + 1));
      BODY.position.set(0, idle, 0); BODY.rotation.set(o.roll || 0, 0, -(o.bounce || 0));
      for (const w of wheels) w.rotation.z = -(o.wheel || 0);
      const ek = o.eyes ?? 0, wd = 1 + 0.4 * (o.wide ?? 0);
      if (MATS.FrostyEye) MATS.FrostyEye.emissiveIntensity = 1.4 * ek;
      eyes.forEach((e, k) => { e.scale.setScalar(wd); halos[k].material.opacity = 0.75 * ek; halos[k].visible = ek > 0.02; });
      if (MATS.FrostyTail) MATS.FrostyTail.emissiveIntensity = 0.35 * ek;
      // ---------------------------------------------------------------- the fold (self-scoop): cone in, roof down, sides in, shrink
      const fk = clamp(o.fold || 0);
      let roofY = 3.06, sideK = 1;
      if (fk > 0) {
        const c1 = sm(0.0, 0.3, fk), c2 = sm(0.3, 0.55, fk), c3 = sm(0.55, 0.8, fk), c4 = sm(0.8, 1.0, fk);
        const crunch = fk > 0.66 ? Math.exp(-(fk - 0.7) * (fk - 0.7) / 0.0009) : 0;      // the CRUNCH squash pulse
        // cone goes into the bowl: shrinks toward its swirl top (the bowl sits over it)
        CONE.scale.setScalar(Math.max(0.001, 1 - c1)); CONE.position.y = REST.get(CONE).p.y + 2.6 * c1; CONE.visible = c1 < 0.995;
        // roof folds down: the white box squashes onto the pink band (pivot = its base), the cab swings up and back over it
        const sy = lerp(1, 0.22, c2) * (1 - 0.12 * crunch); UPPER.scale.set(1, sy, 1);
        UPPER.rotation.z = -0.08 * Math.sin(PI * c2);
        CAB.rotation.z = 1.75 * c2 + 0.25 * c3; CAB.scale.set(1, 1 - 0.35 * c3, 1);
        // sides fold in (the whole shell narrows), CRUNCH
        sideK = lerp(1, 0.3, c3) * (1 - 0.15 * crunch); SHELL.scale.set(1 - 0.18 * c3 - 0.1 * crunch, 1 - 0.25 * c3, sideK);
        for (const w of wheels) { const r = REST.get(w); w.position.set(r.p.x * (1 - 0.3 * c3), r.p.y, r.p.z * sideK); w.rotation.x = (r.p.z > 0 ? 1 : -1) * 1.2 * c3; w.scale.setScalar(1 - 0.4 * c3); }
        roofY = 1.64 + 1.38 * sy * (1 - 0.25 * c3);
        // shrink to one little cone: the whole truck collapses toward the bowl; hidden at 1 (the cone prop takes over)
        if (c4 > 0) { const s = lerp(1, 0.04, c4), pv = v3(-0.4, 2.4, 0.1);   // toward the closed scoop over the folded roof
          G.scale.setScalar(s); G.position.add(pv.applyAxisAngle(v3(0, 1, 0), yaw).multiplyScalar(1 - s)); }
        G.visible = fk < 0.999;
      }
      ARM.position.set(REST.get(ARM).p.x, roofY, REST.get(ARM).p.z * sideK);
      // ---------------------------------------------------------------- the arm (folded flat by default)
      const a = o.arm || FOLDED;
      ARM.rotation.set(0, a.base || 0, 0);
      J[0].rotation.set(0, 0, a.a1 || 0); J[1].rotation.set(0, 0, a.a2 || 0); J[2].rotation.set(0, 0, a.a3 || 0);
      _e.set(a.roll || 0, 0, a.head || 0, 'ZXY'); HEAD.quaternion.setFromEuler(_e);
      const lid = clamp(a.lid ?? 1); LID.rotation.set(0, 0, -2.0 * (1 - lid)); LEVER.rotation.set(0, 0, -0.5 * (1 - lid));
      G.updateMatrixWorld(true);
      // ---------------------------------------------------------------- the cherry light + the beam + the red circle
      const cherry = LENS.getWorldPosition(v3(0, 0, 0));
      const L0 = variant === 'old' ? o.light : null; let circle = null;
      if (L0 && fk < 0.3) { const k = (L0.k ?? 1) * (1 - sm(0.05, 0.3, fk)), R = L0.r ?? 2.3;
        const cw = CH.getWorldPosition(v3(0, 0, 0));
        let tgt;
        if (L0.at) tgt = L0.at.clone();
        else { const dir = v3(Math.sin(L0.pitch ?? 0.8), -Math.cos(L0.pitch ?? 0.8), 0).applyAxisAngle(v3(0, 1, 0), (L0.yaw || 0) + yaw);
          const tt = (cw.y - F.ground(cw.x, cw.z)) / Math.max(0.05, -dir.y); tgt = cw.clone().addScaledVector(dir, tt); }
        tgt.y = F.ground(tgt.x, tgt.z);
        // turn the cherry so its lens faces the target (cherry yaw/pitch in the body frame)
        const dW = tgt.clone().sub(cw), qB = CH.parent.getWorldQuaternion(new THREE.Quaternion()).invert(), dl = dW.clone().applyQuaternion(qB);
        CH.rotation.order = 'YXZ'; CH.rotation.set(Math.atan2(-dl.y, Math.hypot(dl.x, dl.z)), Math.atan2(dl.x, dl.z), 0);
        CH.updateMatrixWorld(true); LENS.getWorldPosition(cherry);
        const dd = tgt.clone().sub(cherry), len = dd.length();
        for (const [B, w] of [[BEAM, 0.97], [CORE, 0.55]]) { B.visible = true; B.position.copy(cherry).addScaledVector(dd, 0.5);
          B.quaternion.setFromUnitVectors(v3(0, -1, 0), dd.clone().normalize()); B.scale.set(R * w, len, R * w); B.material.uniforms.k.value = k; B.material.uniforms.axis.value.copy(dd).normalize(); }
        CIRC.visible = true; circM.opacity = clamp(k * 1.15); drapeOn(CIRC, tgt, R, 0.025);
        SPOT.position.copy(cherry); SPOT.target.position.copy(tgt); SPOT.target.updateMatrixWorld(); SPOT.angle = Math.atan(R / len) * 1.05; SPOT.intensity = 320 * k; SPOT.distance = len * 1.6;
        if (MATS.FrostyCherry) MATS.FrostyCherry.emissiveIntensity = 0.9 * k; if (MATS.FrostyLens) MATS.FrostyLens.emissiveIntensity = 3.2 * k;
        cherryHalo.visible = true; cherryHalo.material.opacity = 0.9 * k; circle = tgt;
      } else { BEAM.visible = CORE.visible = CIRC.visible = false; SPOT.intensity = 0; cherryHalo.visible = false;
        if (MATS.FrostyCherry) MATS.FrostyCherry.emissiveIntensity = o.cherryGlow ?? 0.12; if (MATS.FrostyLens) MATS.FrostyLens.emissiveIntensity = (o.cherryGlow ?? 0) * 3; }
      // ---------------------------------------------------------------- the scoop shadow
      const sh = o.shadow; if (sh && sh.k > 0.01) { SHAD.visible = true; shadM.opacity = clamp(sh.k); drapeOn(SHAD, sh.at, sh.r || 1.2, 0.03); } else SHAD.visible = false;
      // ---------------------------------------------------------------- the plug + the cable
      const pg = o.plug; DYN.visible = false; CABLE.visible = variant === 'old'; PLUG.visible = variant === 'old';
      if (pg && variant === 'old') {
        CABLE.visible = false;
        const sockW = SOCK.localToWorld(v3(0, 0, -0.18)), outW = SOCK.localToWorld(v3(0, 0, -0.5));
        const qSock = PLUG.parent.getWorldQuaternion(new THREE.Quaternion());
        let pW, qW;
        if (pg.ground) {   // lying on the road on its side (prongs sideways), its weight on the body
          const gp = pg.ground.p.clone(); gp.y = F.ground(gp.x, gp.z) + 0.26;
          pW = gp; qW = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, pg.ground.yaw || 0, PI / 2, 'YXZ'));
        } else {
          const k = clamp(pg.k ?? 1), slide = sm(0, 0.25, k), fly = sm(0.2, 1, k);
          const sl = sockW.clone().lerp(outW, slide);
          pW = pg.at ? sl.clone().lerp(pg.at, fly) : sl;
          const qUp = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, -1), (pg.up || v3(0, 1, 0)).clone().normalize());   // the plug's -Z (its back, the cable boot) ... prongs (+Z) point opposite
          qW = qSock.clone().slerp(qUp, fly);
        }
        // put the plug at world pW / qW (local to its parent)
        const par = PLUG.parent; par.updateMatrixWorld(true); _m.compose(pW, qW, v3(1, 1, 1)); _m.premultiply(par.matrixWorld.clone().invert()); _m.decompose(PLUG.position, PLUG.quaternion, PLUG.scale);
        PLUG.updateMatrixWorld(true);
        const boot = PLUG.localToWorld(v3(0, 0, -0.64));      // the cable leaves the plug's boot (plug local -Z)
        const back = PLUG.localToWorld(v3(0, 0, -1.2)).sub(boot).normalize();
        const tY = pg.t ?? 9;
        if (pg.ground) {   // the cable lies on the road in loose S-curves from the boot
          const gp = []; const dir = back.clone().setY(0).normalize(), side = v3(-dir.z, 0, dir.x);
          for (let k = 0; k <= 10; k++) { const u = k / 10, q = boot.clone().addScaledVector(dir, u * 2.6).addScaledVector(side, 0.35 * Math.sin(u * 7.5));
            q.y = F.ground(q.x, q.z) + 0.05 + (k === 0 ? 0.2 : 0); gp.push(q); }
          coilTube(gp, 20, 0.07);
        } else if ((pg.cable || 'speaker') === 'speaker') {   // still on the speaker: a stretched coil from the horn mount to the boot
          const a0 = G.localToWorld(CAB_START.clone()), d = a0.distanceTo(boot), sag = Math.max(0.05, (CABLE_LEN - d) * 0.35);
          const mid = a0.clone().lerp(boot, 0.5); mid.y -= sag;
          coilTube([a0, a0.clone().lerp(mid, 0.5).add(v3(0, -sag * 0.3, 0)), mid, mid.clone().lerp(boot, 0.5), boot.clone().addScaledVector(back, -0.0)], Math.max(6, 13 * (1.2 - d / 6)), 0.08);
        } else {           // ripped loose: hangs from the boot, whipping (decaying swing), the free end near the ground
          const pts = [], sw = Math.exp(-tY * 2.2), ph = tY * 9;
          const hang = 2.4; let q = boot.clone();
          pts.push(q.clone());
          for (let k = 1; k <= 8; k++) { const u = k / 8;
            const off = v3(Math.sin(ph - u * 3) * 1.4 * sw * u, 0, Math.cos(ph * 0.7 - u * 2.5) * 0.9 * sw * u);
            const p = boot.clone().addScaledVector(back, 0.25 * u).add(v3(0, -hang * u, 0)).add(off);
            const gy = F.ground(p.x, p.z) + 0.05; if (p.y < gy) { p.y = gy; p.x += (u - 0.6) * 0.5; } pts.push(p); }
          coilTube(pts, 11, 0.07);
        }
      }
      const head = BOWL.getWorldPosition(v3(0, 0, 0));
      const plug = PLUG.getWorldPosition(v3(0, 0, 0)); const plugBox = new THREE.Box3().setFromObject(PLUG);
      return { cherry, circle, head, plug, plugBox, box: new THREE.Box3().setFromObject(SHELL), foldPoint: G.localToWorld(v3(-0.4, 2.4, 0.1)) };
    },
    // ------------------------------------------------------------------------------------------------ IK (bowl centre to a point)
    ik(target, o = {}) {
      G.updateMatrixWorld(true);
      const base = ARM.parent.localToWorld(ARM.position.clone().add(v3(0, 0.9, 0)));   // J1 in world (unrotated base)
      const lt = BODY.worldToLocal(target.clone()), lb = BODY.worldToLocal(base.clone());
      const dx = lt.x - lb.x, dz = lt.z - lb.z, by = Math.atan2(-dz, dx);
      const psi = o.headAbs ?? 0, p3 = o.pitch3 ?? -0.9;            // head absolute pitch (0 = level, mouth down), seg3 pitch
      const hz = Math.hypot(dx, dz), y = lt.y - lb.y;
      // J3 = target - L3 (cos p3, sin p3) - HEADX (cos psi, sin psi)
      let h = hz - L[2] * Math.cos(p3) - HEADX * Math.cos(psi), yy = y - L[2] * Math.sin(p3) - HEADX * Math.sin(psi);
      const d = Math.min(L[0] + L[1] - 0.02, Math.max(0.3, Math.hypot(h, yy)));
      const c2 = (d * d - L[0] * L[0] - L[1] * L[1]) / (2 * L[0] * L[1]); const a2 = -Math.acos(clamp(c2, -1, 1));
      const a1 = Math.atan2(yy, h) - Math.atan2(L[1] * Math.sin(a2), L[0] + L[1] * Math.cos(a2));
      const a3 = p3 - a1 - a2, head = psi - p3;
      return { base: by, a1, a2, a3, head, roll: o.roll || 0, lid: o.lid ?? 0 };
    },
    // ------------------------------------------------------------------------------------------------ paths + motion
    route(points, o = {}) {
      const R = o.r ?? 4, S = []; const push = p => { if (S.length && S[S.length - 1].p.distanceTo(p) < 1e-4) return; S.push({ p: p.clone(), s: S.length ? S[S.length - 1].s + S[S.length - 1].p.distanceTo(p) : 0 }); };
      const P = points.map(p => p.clone().setY(0)); push(P[0]);
      for (let i = 1; i < P.length - 1; i++) { const a = P[i - 1], b = P[i], c = P[i + 1]; const d0 = b.clone().sub(a), d1 = c.clone().sub(b), l0 = d0.length(), l1 = d1.length();
        const r = Math.min(R, l0 * 0.45, l1 * 0.45); const A = b.clone().addScaledVector(d0, -r / l0), C = b.clone().addScaledVector(d1, r / l1);
        push(A); for (let k = 1; k <= 12; k++) { const u = k / 12; push(A.clone().multiplyScalar((1 - u) ** 2).addScaledVector(b, 2 * u * (1 - u)).addScaledVector(C, u * u)); } }
      push(P[P.length - 1]);
      const Lr = S[S.length - 1].s;
      const seg = s => { let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].s <= s) lo = m; else hi = m; } return lo; };
      const yawOf = d => Math.atan2(-d.z, d.x);
      return { L: Lr, S, at(s) {
        if (s <= 0) { const d = S[1].p.clone().sub(S[0].p).normalize(); return { p: S[0].p.clone().addScaledVector(d, s), yaw: yawOf(d), k: 0 }; }
        if (s >= Lr) { const n = S.length, d = S[n - 1].p.clone().sub(S[n - 2].p).normalize(); return { p: S[n - 1].p.clone().addScaledVector(d, s - Lr), yaw: yawOf(d), k: 0 }; }
        const i = seg(s), a = S[i], b = S[i + 1], u = (s - a.s) / Math.max(1e-6, b.s - a.s), d = b.p.clone().sub(a.p).normalize();
        // heading eased across the vertex (no yaw pops): blend this segment's and the next's direction
        const j = Math.min(S.length - 2, i + 1), d2 = S[j + 1].p.clone().sub(S[j].p).normalize(), dd = d.clone().lerp(d2, u * 0.5).normalize();
        const ya = yawOf(d), yb = yawOf(d2); let dy = yb - ya; while (dy > PI) dy -= 2 * PI; while (dy < -PI) dy += 2 * PI;
        return { p: a.p.clone().lerp(b.p, u), yaw: yawOf(dd), k: dy / Math.max(1e-4, b.s - a.s) }; } };
    },
    motion(keys) {
      const K = keys.slice().sort((a, b) => a.t - b.t);
      return t => {
        if (t <= K[0].t) return { s: K[0].s + (K[0].v || 0) * (t - K[0].t), v: K[0].v || 0, a: 0 };
        const n = K.length; if (t >= K[n - 1].t) return { s: K[n - 1].s + (K[n - 1].v || 0) * (t - K[n - 1].t), v: K[n - 1].v || 0, a: 0 };
        let i = 0; while (i < n - 2 && t > K[i + 1].t) i++;
        const A = K[i], B = K[i + 1], T = B.t - A.t, u = (t - A.t) / T, v0 = (A.v || 0) * T, v1 = (B.v || 0) * T;
        const h00 = 2 * u ** 3 - 3 * u * u + 1, h10 = u ** 3 - 2 * u * u + u, h01 = -2 * u ** 3 + 3 * u * u, h11 = u ** 3 - u * u;
        const s = h00 * A.s + h10 * v0 + h01 * B.s + h11 * v1;
        const d00 = 6 * u * u - 6 * u, d10 = 3 * u * u - 4 * u + 1, d01 = -6 * u * u + 6 * u, d11 = 3 * u * u - 2 * u;
        const v = (d00 * A.s + d10 * v0 + d01 * B.s + d11 * v1) / T;
        const e00 = 12 * u - 6, e10 = 6 * u - 4, e01 = -12 * u + 6, e11 = 6 * u - 2;
        const acc = (e00 * A.s + e10 * v0 + e01 * B.s + e11 * v1) / (T * T);
        return { s, v, a: acc, stops: K };
      };
    },
    bounceAt(dt, p0 = 0.05) {   // the park bounce: forward pitch released into 2 damped cycles (0.6 s)
      if (dt < 0) return 0; return p0 * Math.exp(-dt * 5.5) * Math.cos(2 * PI * dt / 0.3);
    },
    drive(route, mot, t, o = {}) {
      const m = mot(t), at = route.at(m.s);
      // brake dip: nose down while decelerating (a < 0), squat while accelerating
      let bounce = clamp(-m.a * 0.011, -0.03, 0.045);
      // park bounce after each stop key (a key with v 0 after a moving one)
      const K = m.stops || [];
      for (let i = 1; i < K.length; i++) if (!(K[i].v) && (K[i - 1].v || Math.abs(K[i].s - K[i - 1].s) > 0.5)) { const dt = t - K[i].t; if (dt >= 0 && dt < 1.2) bounce += F.bounceAt(dt, 0.05) - (dt < 0.02 ? 0 : 0); }
      for (const ts of o.stops || []) { const dt = t - ts; if (dt >= 0 && dt < 1.2) bounce += F.bounceAt(dt, 0.05); }
      const roll = clamp(at.k * m.v * m.v * 0.012, -0.05, 0.05);
      return { p: at.p.clone().setY(o.y ?? 0.012), yaw: at.yaw, wheel: m.s / 0.52, bounce, roll, v: m.v, s: m.s };
    },
    park(spot, t, tPark, o = {}) {   // pull in along the spot's heading: rolls o.d metres at o.v and stops exactly on tPark
      const d = o.d ?? 6, v = o.v ?? 5, Tb = (2 * d) / v;          // a constant-deceleration stop from v over d metres
      const fwd = v3(Math.cos(spot.yaw), 0, -Math.sin(spot.yaw));
      const dt = t - tPark; let s, a;
      if (dt >= 0) { s = 0; a = 0; } else if (dt > -Tb) { const u = -dt; s = -(v / (2 * Tb)) * u * u; a = -v / Tb; } else { s = -d + (dt + Tb) * v; a = 0; }
      let bounce = clamp(-a * 0.011, -0.03, 0.045) * (dt < 0 ? 1 : 0) + F.bounceAt(dt, 0.05);
      const p = spot.p.clone().addScaledVector(fwd, s);
      return { p, yaw: spot.yaw, wheel: s / 0.52, bounce, roll: 0, v: dt < 0 && dt > -Tb ? v * (-dt / Tb) : (dt < 0 ? v : 0) };
    },
    leave(spot, t, tGo, o = {}) {
      const acc = o.acc ?? 2.2, vmax = o.v ?? 7, dt = Math.max(0, t - tGo), tA = vmax / acc;
      const s = dt < tA ? 0.5 * acc * dt * dt : 0.5 * acc * tA * tA + vmax * (dt - tA);
      const fwd = v3(Math.cos(spot.yaw), 0, -Math.sin(spot.yaw)); const p = spot.p.clone().addScaledVector(fwd, s);
      const bounce = t > tGo && dt < tA ? -0.02 * Math.exp(-dt * 2) : 0;
      return { p, yaw: spot.yaw, wheel: s / 0.52, bounce, roll: 0, v: Math.min(vmax, acc * dt) };
    },
    eyes(t, tCut) { const d = t - tCut; if (d < 0) return 0; if (d < 0.06) return d / 0.06; if (d < 0.11) return 0.35; if (d < 0.16) return 1.0; if (d < 0.2) return 0.6; return 1; },
    spin(t, t0, o = {}) {   // spins up from t0 (w rad/s), the circle racing round the truck at o.pitch
      const w = o.w ?? 5.5, d = Math.max(0, t - t0), ramp = o.ramp ?? 0.6;
      const ang = d < ramp ? 0.5 * w / ramp * d * d : 0.5 * w * ramp + w * (d - ramp);
      return { yaw: (o.yaw0 ?? 0) + ang, pitch: o.pitch ?? 0.95, k: (o.k ?? 1) * sm(0, 0.12, d), r: o.r ?? 2.2 };
    },
    aim(t, keys, o = {}) {   // eased glides between ground points; o.settle adds a small overshoot at each arrival
      const K = keys; if (t <= K[0].t) return { at: K[0].at.clone(), k: o.k ?? 1, r: o.r ?? 2.3 };
      let i = 0; while (i < K.length - 1 && t > K[i + 1].t) i++;
      if (i >= K.length - 1) return { at: K[K.length - 1].at.clone(), k: o.k ?? 1, r: o.r ?? 2.3 };
      const A = K[i], B = K[i + 1], u = clamp((t - A.t) / (B.t - A.t));
      let e = eio(u); if (o.settle) e = u < 1 ? 1 - Math.pow(1 - u, 3) * Math.cos(u * PI * 1.5) : 1;
      return { at: A.at.clone().lerp(B.at, e), k: o.k ?? 1, r: o.r ?? 2.3 };
    },
    // ------------------------------------------------------------------------------------------------ the scoop timeline
    scoop(t, o) {
      const tS = o.tSnap, tU = o.tUp ?? tS - 2.2, tR = o.retract ?? tS + 0.7, hov = o.hover ?? 1.4, miss = !!o.miss;
      const at = o.at.clone();
      const high = F.ik(at.clone().add(v3(0, hov + 1.6, 0)), { pitch3: -0.5, lid: 0.4 });
      const hover = F.ik(at.clone().add(v3(0, hov, 0)), { pitch3: -0.9, lid: 0 });
      const dive = F.ik(at.clone().add(v3(0, 0.05, 0)), { pitch3: -1.05, lid: 0 });
      let arm, lidK = 0;
      if (t < tU) arm = F.armFold();
      else if (t < tU + 1.0) arm = F.armMix(F.armFold(), high, eio((t - tU) / 1.0));
      else if (miss || t < tS - 0.12) {
        const u = eio((t - tU - 1.0) / Math.max(0.2, (miss ? tR : tS - 0.12) - tU - 1.0) * 1.6);
        arm = F.armMix(high, hover, u);
        if (miss && t > tR) arm = F.armMix(hover, F.armFold(), eio((t - tR) / 1.2));
      } else if (t < tS) arm = F.armMix(hover, dive, eio((t - (tS - 0.12)) / 0.12));
      else if (t < tS + 0.13) { const u = (t - tS) / 0.13; arm = F.armMix(dive, high, eout(u)); }
      else if (t < tR) arm = { ...high };
      else arm = F.armMix(high, F.armFold(), eio((t - tR) / 1.2));
      if (!miss) { lidK = t < tS - 0.03 ? 0 : 1; if (t >= tS - 0.03 && t < tS + 0.04) lidK = clamp((t - (tS - 0.03)) / 0.07); if (t < tU + 1.0) lidK = lerp(1, 0, eio((t - tU) / 1.0)); if (t > tR) lidK = 1; }
      else lidK = t < tU + 1 ? lerp(1, 0, eio((t - tU) / 1.0)) : (t > tR ? sm(tR, tR + 0.6, t) : 0);
      arm.lid = lidK;
      if (o.sniff && t > o.sniff[0] && t < o.sniff[1]) { const d = t - o.sniff[0], env = sm(0, 0.3, d) * (1 - sm(o.sniff[1] - o.sniff[0] - 0.3, o.sniff[1] - o.sniff[0], d));
        arm.roll = (arm.roll || 0) + 0.25 * env * Math.sin(2 * PI * 2 * d); arm.head = (arm.head || 0) + 0.06 * env * Math.sin(2 * PI * 4 * d + 1); }
      // the big soft shadow on the target before (and through) the snap: grows as the head comes down over it
      const sk = miss ? sm(tU + 0.8, tU + 1.8, t) * (1 - sm(tR, tR + 0.8, t)) : sm(tU + 0.8, tS - 0.12, t) * (1 - sm(tS + 0.1, tS + 0.5, t));
      const shadow = { at: at.clone(), r: lerp(2.0, 1.15, sm(tU + 1, tS, t)), k: 0.75 * sk };
      return { arm, shadow, caught: !miss && t >= tS, lid: lidK };
    },
    // ------------------------------------------------------------------------------------------------ the self-scoop (30-32)
    selfScoop(t, o) {
      const { tLand, tTurn, tCrunch } = o, tCone = o.tCone ?? tCrunch + 1.6;
      const pose = {};
      // the light: settles on its own hood (truck-local target ahead of the windshield)
      pose.lightLocal = v3(3.15, 1.62, 0);
      // the arm: up and out over the street side, seg3 hanging DOWN, the bowl's mouth facing out (roll PI); turns 180 to face
      // the truck (roll 0) on tTurn (slow, 1.4 s); curls back over the roof to the cone (tCrunch - 0.9 .. tCrunch - 0.1); snaps
      const up = { base: 1.25, a1: 1.15, a2: -1.0, a3: -1.6, head: 0.0, roll: PI, lid: 0.2 };
      const look = { ...up, roll: 0, head: 0.35 };
      let arm;
      const fold0 = F.armFold();
      if (t < tLand - 1.5) arm = F.armMix(fold0, up, 0);
      else if (t < tLand) arm = F.armMix(fold0, up, eio((t - (tLand - 1.5)) / 1.5));
      else if (t < tTurn) arm = { ...up };
      else if (t < tTurn + 1.4) { const u = eio((t - tTurn) / 1.4); arm = F.armMix(up, look, u); arm.roll = lerp(PI, 0, u); }
      else arm = { ...look };
      pose.wide = sm(tTurn + 0.6, tTurn + 1.0, t);
      // curl over the roof: the bowl over the cone's swirl
      if (t > tCrunch - 0.9) {
        const coneTop = v3(-0.4, 5.9, 0.45);   // truck-local, over the swirl
        pose.curlLocal = coneTop;
        pose.curlU = eio((t - (tCrunch - 0.9)) / 0.8);
      }
      pose.lidAt = tCrunch;
      pose.fold = sm(tCrunch - 0.05, tCone, t) ** 0.85;
      pose.look = look; pose.arm = arm; pose.tCone = tCone;
      return pose;
    },
    // apply a selfScoop() result to a full pose (needs the truck's p / yaw this frame): returns the pose object for F.pose
    selfPose(t, o, base) {
      const s = F.selfScoop(t, o); const P = { ...base };
      G.position.copy(base.p); G.rotation.set(0, base.yaw || 0, 0); BODY.rotation.set(0, 0, 0); rest(ARM); G.updateMatrixWorld(true);
      P.light = { at: BODY.localToWorld(s.lightLocal.clone()), k: 1, r: 1.8 };
      if (o.lightFrom && t < o.tLand) { const u = eio((t - (o.tLand - 2.2)) / 2.2); P.light.at = o.lightFrom.clone().lerp(P.light.at, u); }
      let arm = s.arm;
      if (s.curlLocal) { const tgt = BODY.localToWorld(s.curlLocal.clone().add(v3(0, 0.15, 0)));
        const ik = F.ik(tgt, { pitch3: -1.25, lid: 0 }); arm = F.armMix(s.look, ik, s.curlU); arm.roll = lerp(s.look.roll, 0, s.curlU);
        arm.lid = t < s.lidAt - 0.03 ? 0 : 1; }
      if (s.fold > 0) { const k = sm(0, 0.55, s.fold);   // ride the folding roof down: keep the bowl over the shrinking body
        const tgt = BODY.localToWorld(v3(-0.4, lerp(5.9, 2.6, k), lerp(0.45, 0.1, k)));
        const ik = F.ik(tgt, { pitch3: -1.25, lid: 1 }); arm = F.armMix(arm, ik, sm(0, 0.2, s.fold)); arm.lid = 1; }
      P.arm = arm; P.wide = s.wide; P.fold = s.fold; P.eyes = 1;
      return P;
    },
    // ------------------------------------------------------------------------------------------------ the cone prop
    cone(o = {}) {
      CP.visible = o.visible ?? true; if (!CP.visible) return null;
      const s = o.s ?? 1, lie = clamp(o.lie ?? 0), crack = clamp(o.crack ?? 0);
      // orientation: yaw about up, then lie (rotate about the yaw frame's X: the cone axis tips from +Y toward +Z ... on its side,
      // the split plane horizontal (half A on top), the tip slightly up
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, o.yaw || 0, 0));
      // one rotation about local X lays it down: the axis (+Y) goes to +Z, the split plane horizontal with half A on top, the
      // tip tilted up by LIE so the rim + swirl rest on the road
      const qLie = new THREE.Quaternion().setFromEuler(new THREE.Euler((PI / 2 + LIE) * lie, 0, 0));
      CP.quaternion.copy(q).multiply(qLie); CP.scale.setScalar(s); CP.position.copy(o.p || v3(0, 0, 0));
      HALF[0].rotation.set(0, 0, 0); HALF[1].rotation.set(0, 0, 0);
      // crack: the two halves swing apart about the tip hinge (local X axis through the tip)
      HALF[0].rotation.x = -1.1 * eout(crack); HALF[1].rotation.x = 0.0;
      if (CPM.FrostyCherry) CPM.FrostyCherry.emissiveIntensity = 1.4 * (o.glow ?? 0);
      if (CPM.FrostyFrostIn) CPM.FrostyFrostIn.emissiveIntensity = 0.25 + 0.6 * crack;
      CP.updateMatrixWorld(true);
      if (o.ground) {   // sit it ON the ground: lift so the lowest vertex touches F.ground
        let mn = 1e9; const w = v3(0, 0, 0); for (const { n, v } of cpVerts) { w.copy(v).applyMatrix4(n.matrixWorld); mn = Math.min(mn, w.y - F.ground(w.x, w.z)); }
        CP.position.y -= mn; CP.updateMatrixWorld(true); }
      return CP.getWorldPosition(v3(0, 0, 0));
    },
    plop(t, t0, from, to) {   // falls from `from` (world) to the road at `to` (x, z), two little bounces, tips onto its side
      const d = t - t0; if (d <= 0) return { p: from.clone(), lie: 0, ground: false };
      const T = Math.sqrt(2 * Math.max(0.05, from.y - F.ground(to.x, to.z)) / 9.8);
      if (d < T) { const u = d / T; return { p: from.clone().lerp(to, u).setY(from.y - 0.5 * 9.8 * d * d), lie: 0.25 * u, ground: false }; }
      const b = d - T, h = 0.35 * Math.abs(Math.sin(b * PI / 0.32)) * Math.exp(-b * 6) * (b < 0.64 ? 1 : 0);
      return { p: to.clone().setY(F.ground(to.x, to.z) + h), lie: clamp(0.25 + 0.75 * eout(b / 0.5)), ground: true, lift: h };
    },
  };
  F.pose({});
  return F;
}
