// s14 "Never Climb the Mountain" - SMALL PROPS (web/story/m14/props14.js). Sets part. Every animated piece is a pure function of
// the time / k it is given (nothing carried between frames).
//   SET.bread(o)            a new loaf Mesh (o: { burnt 0..1, s scale (1 = 0.46 long: a loaf an R6 hand holds), seed }). Golden
//                           brown, a domed top with three scored cuts; burnt = darker crust, black ends. The loaf's origin is the
//                           centre of its BOTTOM, its length along local X. Parent it to a hand (SET.hand) or put it on a surface.
//   SET.steam(p, t, o)      a few steam wisps rising from p for this frame (o: { k 0..1, s size, n }); pooled sprites, hidden by
//                           reset (SET.propsReset). Bread steam: s 0.25; the lava's steam where the river stops: s 3 (erupt14).
//   SET.clock(text)         the bedroom wall clock (MAP.Clock) shows '11:59' | '6:00' | '12:00' (default '11:59'): the hands are
//                           set from the text, a pure function. (a round wall clock, numbers, hour + minute hands)
//   SET.footprints          Mia's tiny footprints: an InstancedMesh of small dark prints along SET.path.at(0 .. 0.09) from the
//                           street past the TURN BACK sign (visible by default; hide it with SET.footprints.visible = false).
//   SET.hotRocks            the flat glowing rocks by the upper path (MAP.HotRocks, line 40) with loaves baking on them
//                           (SET.hotRockLoaves[]).
//   deadTree(E, p, s, seed) a burnt dead tree (black trunk + bare branches) for the burned half.
import { lavaMat } from './lava14.js';
import { burned14, BURNED14_ASSETS } from './burned14.js';   // (props redo, REDO_LOG.md) the burned half: modelled houses, fences, the melted swing
// (props redo) the bpy props (src/models/t14_prop_*.py -> assets/): sets.js spreads this into ASSETS. Every use below falls back to the
// old code-built prop when a GLB is missing.
export const PROPS14_ASSETS = ['t14_prop_loaf', 't14_prop_loaf_b', 't14_prop_boule', 't14_prop_baguette', 't14_prop_loaf_burnt', 't14_prop_basket',
  't14_prop_bread_bowl', 't14_prop_bread_rack', 't14_prop_flashlight', 't14_prop_oven', 't14_prop_flour_sacks', 't14_prop_worktable', 't14_prop_peel',
  't14_prop_counter_set', 't14_prop_bunting_mia', 't14_prop_fairy_lights', 't14_prop_wall_shelf', 't14_prop_toys', 't14_prop_dollhouse', 't14_prop_rug_round',
  't14_prop_kid_lamp',
  // (review14 r2) filling the interiors: the kitchen's pot rack, dresser, jar shelf, rag rug, log basket; the bedroom's desk + reading
  // lamp, mobile, bean bag; and a few existing library pieces (stools, a floor lamp, plush toys)
  't14_prop_pot_rack', 't14_prop_hutch', 't14_prop_jar_shelf', 't14_prop_rag_runner', 't14_prop_log_basket', 't14_prop_kid_desk', 't14_prop_mobile',
  't14_prop_beanbag', 'cw_stool', 'in_lamp_floor', 'gd_plush_owl', 'gd_plush_elephant', 'gd_plush_cat', 'gd_toy_robot', 'in_coat_rack', 'in_toy_box', ...BURNED14_ASSETS];

export function props14(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, ...o });
  const RESET = ST.propsReset = [];

  // ============================================================================================ BREAD
  // the crust texture: golden brown with a paler flour dusting and the scored cuts' lighter crumb (u along the loaf)
  const crustTex = (burnt) => E.canvasTex(256, 128, (g, w, h) => {
    const base = burnt ? [78, 40, 18] : [168, 92, 34];
    g.fillStyle = `rgb(${base})`; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 900; k++) { const x = H(k, 1 + burnt * 7) * w, y = H(k, 2 + burnt * 7) * h, l = 0.85 + 0.3 * H(k, 3);
      g.fillStyle = `rgba(${(base[0] * l) | 0},${(base[1] * l) | 0},${(base[2] * l) | 0},0.6)`; g.fillRect(x, y, 2 + 3 * H(k, 4), 2 + 2 * H(k, 5)); }
    // flour dusting (top band)
    for (let k = 0; k < 260; k++) { g.fillStyle = `rgba(255,246,228,${burnt ? 0.06 : 0.16})`; g.fillRect(H(k, 6) * w, h * (0.25 + 0.5 * H(k, 7)), 2, 2); }
    // the three scored cuts (diagonal, paler crumb)
    for (let i = 0; i < 3; i++) { const cx = w * (0.28 + i * 0.22); g.strokeStyle = burnt ? 'rgba(160,110,60,0.8)' : 'rgba(250,214,150,0.95)'; g.lineWidth = 9;
      g.beginPath(); g.moveTo(cx - 16, h * 0.32); g.lineTo(cx + 16, h * 0.68); g.stroke(); }
    // burnt ends: black toward u 0 and u 1
    if (burnt) { const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, 'rgba(14,8,6,0.96)'); gr.addColorStop(0.2, 'rgba(20,10,6,0.5)'); gr.addColorStop(0.35, 'rgba(0,0,0,0)');
      gr.addColorStop(0.65, 'rgba(0,0,0,0)'); gr.addColorStop(0.8, 'rgba(20,10,6,0.5)'); gr.addColorStop(1, 'rgba(14,8,6,0.96)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); } });
  const breadM = [M(0xffffff, { map: crustTex(0), roughness: 0.75 }), M(0xffffff, { map: crustTex(1), roughness: 0.8 })];
  breadM[0].name = 'Bread'; breadM[1].name = 'BreadBurnt';
  // a loaf: a sphere squashed to a batard (long X, flat bottom), uv u along X
  const loafGeo = (() => { const g = new THREE.SphereGeometry(1, 28, 16); const p = g.attributes.position, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
      const tip = 1 - 0.35 * x * x;                                 // tapered ends
      y = y < 0 ? y * 0.18 : y * (0.9 + 0.1 * (1 - x * x));       // flat bottom, domed top
      p.setXYZ(i, x * 0.23, (y * 0.5 + 0.09) * 0.42 * tip + 0.0, z * 0.13 * tip);
      uv.setXY(i, (x + 1) / 2, (z + 1) / 2); }
    g.computeVertexNormals(); g.computeBoundingBox(); const y0 = g.boundingBox.min.y; g.translate(0, -y0, 0); g.computeBoundingSphere(); return g; })();
  // (props redo) the modelled loaf (t14_prop_loaf: a scored batard with grooves, ears, blisters, flour; _loaf_burnt = "a little
  // burnt"): the same contract (origin bottom centre, long along X, 0.46 long), so the cast's held loaf (SET.breadGeo / breadMats)
  // picks it up too. SET.breadKinds: the other shapes for set dressing (SET.bread({ kind: 'boule' | 'loaf_b' | 'baguette' })).
  const glbMesh = n => { let m = null; if (E.G[n]) E.G[n].scene.traverse(c => { if (!m && c.isMesh) m = c; }); return m; };
  const gL = glbMesh('t14_prop_loaf'), gB = glbMesh('t14_prop_loaf_burnt');
  let loafGeoU = loafGeo;
  if (gL && gB) { loafGeoU = gL.geometry; breadM[0] = gL.material; breadM[1] = gB.material; breadM[0].name = 'Bread'; breadM[1].name = 'BreadBurnt';
    for (const m of breadM) { m.roughness = Math.max(m.roughness ?? 0.7, 0.72); m.metalness = 0; m.envMapIntensity = 0.7; }
    breadM[1].color.setRGB(1, 1, 1); breadM[1].roughness = 1.0; breadM[1].envMapIntensity = 0.15;
    // (review14 r2: "the line 42 loaf must clearly be a dark BURNT loaf") a charcoal crust: the map's darkest crust goes coal black,
    // its mid crust a very dark smoky brown, its paler parts (the scores' crumb, the flour) an ash grey, so the loaf keeps its scored
    // shape (it read as a tuft of hair beside Daniel's head as a plain dark-brown blob) without reading as chocolate
    breadM[1].onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
{ float l = dot(diffuseColor.rgb, vec3(0.3, 0.59, 0.11));
  vec3 coal = vec3(0.014, 0.012, 0.011), roast = vec3(0.15, 0.065, 0.024), ash = vec3(0.26, 0.25, 0.24);
  vec3 c = mix(coal, roast, smoothstep(0.003, 0.035, l)); c = mix(c, ash, smoothstep(0.1, 0.3, l));
  // char blotches + blistered black crackle + ash specks over the whole crust (so every side of it reads burnt, not only the
  // modelled black ends: the held loaf is often seen from its side / underneath)
  vec2 q = vMapUv * vec2(26.0, 13.0); vec2 qi = floor(q), qf = fract(q); qf = qf * qf * (3.0 - 2.0 * qf);
  #define HS(p) fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453)
  float vn = mix(mix(HS(qi), HS(qi + vec2(1, 0)), qf.x), mix(HS(qi + vec2(0, 1)), HS(qi + vec2(1, 1)), qf.x), qf.y);
  vec2 r = vMapUv * vec2(90.0, 45.0); float sp = HS(floor(r));
  c = mix(c, coal, smoothstep(0.48, 0.66, vn) * 0.92);
  c = mix(c, ash, step(0.985, sp) * 0.3);
  diffuseColor.rgb = c; }`); };
    breadM[1].customProgramCacheKey = () => 'breadBurnt14r2'; }   // (review14 r1 pulled it to grey-brown; r2 the charcoal map above)
  SET.breadKinds = {}; for (const k of ['loaf_b', 'boule', 'baguette']) { const m = glbMesh('t14_prop_' + k); if (m) SET.breadKinds[k] = m; }
  SET.bread = (o = {}) => { const kk = o.kind && SET.breadKinds[o.kind];
    if (kk) { const m = new THREE.Mesh(kk.geometry, kk.material); m.name = 'Loaf_' + o.kind; m.scale.setScalar(o.s ?? 1); m.castShadow = m.receiveShadow = true; return m; }
    const m = new THREE.Mesh(loafGeoU, o.burnt ? breadM[1] : breadM[0]); m.name = o.burnt ? 'LoafBurnt' : 'Loaf';
    m.scale.setScalar(o.s ?? 1); m.castShadow = true; m.receiveShadow = true; return m; };
  SET.breadGeo = loafGeoU; SET.breadMats = breadM;
  // (review14 r2) a crust that keeps its own colour under coloured light (the volcano's orange / red): the lit result is re-tinted
  // to the crust's albedo at the lit brightness (k 0.8), plus a little self light so the loaf never goes to a black blob
  SET.warmCrust = (src, k = 0.9) => { const m = src.clone(); m.roughness = 0.9; m.metalness = 0; m.envMapIntensity = 0.25; m.name = (src.name || 'Bread') + 'Warm';
    m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `{ vec3 a = max(diffuseColor.rgb, vec3(1e-3)); float la = dot(a, vec3(0.299, 0.587, 0.114)), lo = dot(outgoingLight, vec3(0.299, 0.587, 0.114));
      // (capped at 0.7 x the albedo: brighter, the tone mapping washed the crust out to cream)
      outgoingLight = mix(outgoingLight, a * clamp(lo / la, 0.25, 0.7), ${k.toFixed(2)}) + a * 0.05; }
#include <opaque_fragment>`); };
    m.customProgramCacheKey = () => 'warmCrust14_' + k; return m; };
  // per-render hooks (after the shot set the look + the camera): the shared ST.frameHooks chain (mountain14 / sky14 idiom)
  SET.frameHook = f => { ST.frameHooks = ST.frameHooks || [];
    if (!ST.frameHooksOn) { ST.frameHooksOn = true; const prev = E.scene.onBeforeRender;
      E.scene.onBeforeRender = function (r, s, cam, rt) { if (prev) prev.call(this, r, s, cam, rt); for (const h of ST.frameHooks) h(cam); }; }
    ST.frameHooks.push(f); };
  // (review14 r2) the burnt loaf SMOKES: any visible held / placed loaf in the charcoal crust (SET.breadMats[1]: the cast's held loaf
  // in line 42) trails a thin curling wisp, dark grey at the crust going pale as it rises (pure function of the story time)
  { const smT = E.glowTex([[0, 'rgba(255,255,255,1)'], [0.4, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]);
    const SP = []; for (let i = 0; i < 20; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: smT, transparent: true, depthWrite: false, fog: true })); sp.visible = false; sp.renderOrder = 7; world.add(sp); SP.push(sp); }
    const wp = new THREE.Vector3(), ws = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
    const shown = o => { for (let a = o; a; a = a.parent) if (!a.visible) return false; return true; };
    SET.frameHook(() => { const loaves = []; E.scene.traverse(o => { if (o.isMesh && o.geometry === loafGeoU && o.material === breadM[1] && o !== SET.burntLoaf) loaves.push(o); });   // (the cast's pooled loaves join the scene only when taken)
      let n = 0; const t = ST.lavaTime || 0;
      for (const l of loaves) { if (n >= SP.length) break; if (l.material !== breadM[1] || !shown(l)) continue;
        l.getWorldScale(ws); const s = Math.min(ws.x, 2.5);   // (1 = a 0.46 loaf)
        if (!l.geometry.boundingBox) l.geometry.computeBoundingBox(); l.geometry.boundingBox.getCenter(wp); l.localToWorld(wp); wp.y -= 0.06 * s;   // from the crust's middle
        for (let k = 0; k < 10 && n < SP.length; k++) { const sp = SP[n++], u = ((t / 2.2 + k / 10) % 1 + 1) % 1, h = 0.1 * s + u * 0.8 * s;
          const curl = Math.sin(t * 1.4 + u * 5.2) * 0.12 * s * u;
          sp.position.set(wp.x + curl + 0.04 * s * Math.sin(u * 9), wp.y + h, wp.z + Math.cos(t * 1.1 + u * 4.4) * 0.07 * s * u);
          const sc = s * (0.12 + 0.3 * u); sp.scale.set(sc, sc * 1.35, 1);
          const g0 = 0.025 + 0.11 * u; sp.material.color.setRGB(g0, g0 * 0.97, g0 * 0.95); sp.material.opacity = Math.min(1, u * 5) * (1 - u) ** 0.6; sp.visible = true; sp.updateMatrixWorld(); } }
      for (let k = n; k < SP.length; k++) SP[k].visible = false; }); }

  // ============================================================================================ STEAM (pooled sprites)
  const steamT = E.glowTex([[0, 'rgba(255,255,255,0.75)'], [0.45, 'rgba(240,240,244,0.35)'], [1, 'rgba(230,230,236,0)']]);
  const POOL = [];
  for (let i = 0; i < 64; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: steamT, transparent: true, depthWrite: false, fog: true }));
    s.visible = false; s.renderOrder = 6; world.add(s); POOL.push(s); }
  let used = 0;
  RESET.push(() => { for (let i = 0; i < used; i++) POOL[i].visible = false; used = 0; });
  SET.steam = (p, t, o = {}) => { const n = o.n ?? 5, s = o.s ?? 0.25, k = o.k ?? 1, seed = o.seed ?? 0;
    for (let i = 0; i < n && used < POOL.length; i++) { const sp = POOL[used++], per = 1.6 + 0.6 * H(i, 91 + seed), u = ((t / per + H(i, 92 + seed)) % 1 + 1) % 1;
      const sw = Math.sin(t * 1.3 + i * 2.1) * s * 0.6;
      sp.position.set(p.x + (H(i, 93 + seed) - 0.5) * s * 1.6 + sw * u, p.y + u * s * 6, p.z + (H(i, 94 + seed) - 0.5) * s * 1.6);
      const sc = s * (0.8 + u * 2.4); sp.scale.set(sc, sc, 1); sp.material.opacity = k * 0.55 * Math.sin(PI * u) * (o.a ?? 1);
      sp.material.color.setHex(o.color ?? 0xffffff); sp.visible = true; } };

  // ============================================================================================ FOOTPRINTS (line 14)
  // (props redo) a child's shoe print PRESSED INTO the dirt (AUDIT L14 "flat black ovals"): a sole outline (wide ball, narrow waist,
  // separate heel), the dent darker toward its deep end, a pale pushed-up rim on the lit side, zig-zag tread bars, a little scuff
  { const ft = E.canvasTex(128, 256, (g, w, h) => {
      const sole = (inset) => { g.beginPath(); // the ball (toe end at the top = the walking direction) + the waist + the heel
        g.ellipse(w * 0.5, h * 0.3, w * 0.34 - inset, h * 0.25 - inset, 0, 0, 2 * PI); g.moveTo(w * 0.5 + w * 0.2 - inset, h * 0.68);
        g.ellipse(w * 0.5, h * 0.76, w * 0.24 - inset, h * 0.17 - inset, 0, 0, 2 * PI); };
      const waist = (inset) => { g.beginPath(); g.moveTo(w * 0.2 + inset, h * 0.42); g.quadraticCurveTo(w * 0.36, h * 0.56, w * 0.3 + inset, h * 0.7);
        g.lineTo(w * 0.68 - inset, h * 0.7); g.quadraticCurveTo(w * 0.62, h * 0.55, w * 0.8 - inset, h * 0.42); g.closePath(); };
      // the pushed-up rim (pale, offset toward the light)
      g.save(); g.translate(-3, -4); g.fillStyle = 'rgba(214,196,170,0.55)'; sole(-6); g.fill(); waist(-6); g.fill(); g.restore();
      // the dent: dark brown, deepest at the ball and the heel
      const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(46,34,26,0.95)'); gr.addColorStop(0.45, 'rgba(70,54,40,0.85)'); gr.addColorStop(0.75, 'rgba(48,36,28,0.95)'); gr.addColorStop(1, 'rgba(60,46,34,0.9)');
      g.fillStyle = gr; sole(0); g.fill(); waist(0); g.fill();
      // the inner shadow wall on the far side
      g.save(); g.clip(); g.translate(5, 6); g.globalCompositeOperation = 'source-atop'; g.lineWidth = 9; g.strokeStyle = 'rgba(20,14,10,0.6)'; sole(0); g.stroke(); g.restore();
      // tread bars (zig-zag) in the ball and heel
      g.strokeStyle = 'rgba(122,100,76,0.75)'; g.lineWidth = 4;
      for (let k = 0; k < 6; k++) { const y = h * (0.12 + k * 0.06); g.beginPath(); for (let j = 0; j <= 6; j++) g.lineTo(w * (0.24 + j * 0.087), y + (j % 2 ? 5 : -5)); g.stroke(); }
      for (let k = 0; k < 3; k++) { const y = h * (0.68 + k * 0.055); g.beginPath(); for (let j = 0; j <= 4; j++) g.lineTo(w * (0.32 + j * 0.09), y + (j % 2 ? 4 : -4)); g.stroke(); }
      // a scuff of loose dirt kicked out from the toe
      for (let k = 0; k < 40; k++) { g.fillStyle = `rgba(${k % 2 ? 90 : 190},${k % 2 ? 70 : 170},${k % 2 ? 54 : 144},0.6)`; g.fillRect(w * (0.3 + 0.4 * H(k, 55)), h * (0.0 + 0.06 * H(k, 56)), 2 + 3 * H(k, 57), 2 + 2 * H(k, 58)); } });
    const fm = new THREE.MeshStandardMaterial({ map: ft, transparent: true, depthWrite: false, opacity: 0.92, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, fog: true });
    const fg = new THREE.PlaneGeometry(0.16, 0.3); fg.rotateX(-PI / 2);
    const N = 70, im = new THREE.InstancedMesh(fg, fm, N), mx = new THREE.Matrix4(), q = new THREE.Quaternion();
    // from the street end (6, -52) to the sign, then up the path (u 0 .. 0.09): stride 0.42, alternate feet 0.1 apart
    const pts = []; const a = v3(3.4, 0, -50), b = SET.path.at(0); a.y = 0.04 - 0.03; b.y = SET.path.at(0).y;
    for (let s = 0; s < 1; s += 0.42 / a.distanceTo(b)) { const q = a.clone().lerp(b, s); q.y = s < 0.85 ? 0.01 : q.y; pts.push(q); }
    const L = SET.path.curve.getLength(); for (let s = 0; s < 0.09 * L; s += 0.42) pts.push(SET.path.at(s / L));
    let n = 0; for (let i = 0; i < pts.length - 1 && n < N; i++) { const p = pts[i], d = pts[i + 1].clone().sub(p); d.y = 0; d.normalize();
      const side = (i % 2 ? 1 : -1) * 0.07, sd = v3(d.z, 0, -d.x), ry = Math.atan2(d.x, d.z) + (H(i, 51) - 0.5) * 0.25;
      const x = p.x + sd.x * side, z = p.z + sd.z * side, y = p.y + 0.03;   // (p.y = the path's top - 0.02, or the ground)
      q.setFromAxisAngle(v3(0, 1, 0), ry + PI); mx.compose(v3(x, Math.max(y, 0.04), z), q, v3(i % 2 ? -1 : 1, 1, 1)); im.setMatrixAt(n++, mx); }
    im.count = n; im.name = 'Footprints'; im.frustumCulled = false; world.add(im); SET.footprints = im;
    // (props redo) the ground under the prints is only final after the whole world is built (the path / slope redo, the village
    // paving): on the first reset each print is dropped onto the first visible solid surface under it (once; then fixed)
    let settled = false;
    SET.settleFootprints = () => { if (settled) return; settled = true;
      const rc = new THREE.Raycaster(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), S = new THREE.Vector3(), chars = new Set(Object.values(E.CH || {}).map(c => c.g).filter(Boolean));
      const ok = o => { if (!o.isMesh || o.isInstancedMesh || o === im) return false; const m = Array.isArray(o.material) ? o.material[0] : o.material; if (!m || (m.transparent && !m.depthWrite)) return false;
        for (let a = o; a; a = a.parent) { if (!a.visible || chars.has(a)) return false; } return true; };
      const cand = []; world.updateMatrixWorld(true);
      { const bb = new THREE.Box3(); for (let i = 0; i < n; i++) { im.getMatrixAt(i, mx); mx.decompose(P, Q, S); bb.expandByPoint(P); } bb.expandByVector(v3(2, 6, 2));
        const ob = new THREE.Box3(); world.traverse(o => { if (!ok(o)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); ob.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); if (ob.intersectsBox(bb)) cand.push(o); }); }
      for (let i = 0; i < n; i++) { im.getMatrixAt(i, mx); mx.decompose(P, Q, S); rc.set(v3(P.x, P.y + 4, P.z), v3(0, -1, 0)); rc.far = 9;
        const h = rc.intersectObjects(cand, false)[0]; if (h) { P.y = h.point.y + 0.02; mx.compose(P, Q, S); im.setMatrixAt(i, mx); } }
      im.instanceMatrix.needsUpdate = true; };
    RESET.push(SET.settleFootprints);   // (sets.js calls it right after buildWorld14, before the acts copy the prints; this is the fallback)
  }

  // ============================================================================================ HOT ROCKS + BREAD (line 40)
  // a level rock SHELF beside the upper path (its uphill side buried in the slope, its downhill face a short cliff), and on it four
  // flat hot stones (dark crust, glowing cracks) with loaves baking on them
  { const g = new THREE.Group(); g.name = 'HotRocks'; world.add(g); SET.hotRocks = g; SET.hotRockLoaves = [];
    const u0 = 0.9, p0 = SET.path.at(u0), tg = SET.path.curve.getTangentAt(u0), sd = v3(tg.z, 0, -tg.x).normalize();
    const R0 = 3.6; let c = null;
    // clear of every switchback of the path (ribbon half-width 1.6 + the shelf's foot radius 4.8 + a margin)
    const pts = SET.path.curve.getSpacedPoints(400);
    for (const off of [7, 8, 9, 10, -7, -8, -9, -10]) { const q = p0.clone().addScaledVector(sd, off); let dmin = 1e9; for (const pt of pts) dmin = Math.min(dmin, Math.hypot(pt.x - q.x, pt.z - q.z)); if (dmin > 6.9) { c = q; break; } }
    if (!c) c = p0.clone().addScaledVector(sd, 7);
    let hi = -1e9, lo = 1e9; for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI; const yy = SET.mtnY(c.x + Math.cos(a) * R0, c.z + Math.sin(a) * R0); hi = Math.max(hi, yy); lo = Math.min(lo, yy); }
    const top = (hi + lo) / 2 + 0.4, depth = top - lo + 1.0; c.y = top; MAP.HotRocks = c.clone();
    const rockM = M(0x3a302c, { roughness: 0.95, flatShading: true });
    { const NS = 14, geo = new THREE.CylinderGeometry(R0, R0 + 1.2, depth, NS, 3); const p = geo.attributes.position;
      // an irregular outline (radius noise per angle, the same at every height so the walls stay closed), the walls bulging out
      // and leaning back as they go down; the top stays level
      for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = Math.round((a / (2 * PI) + 1) * NS) % NS;
        const rn = 1 + 0.22 * (H(k, 66) - 0.5) + 0.1 * Math.sin(y * 2.1 + k), dn = (depth / 2 - y) / depth;
        p.setXYZ(i, x * rn * (1 + 0.15 * dn * H(k, 67)), y, z * rn * (1 + 0.15 * dn * H(k, 68))); }
      geo.computeVertexNormals(); const sh = new THREE.Mesh(geo, rockM); sh.position.set(c.x, top - depth / 2, c.z); sh.castShadow = sh.receiveShadow = true; g.add(sh);
      // boulders round its foot and on its edge (break the silhouette)
      const bgeo = new THREE.DodecahedronGeometry(1, 0);
      for (let k = 0; k < 9; k++) { const a = k / 9 * 2 * PI + H(k, 69), r = R0 + 0.3 + 0.6 * H(k, 70), x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, s2 = 0.5 + 0.7 * H(k, 71);
        const b = new THREE.Mesh(bgeo, rockM); b.position.set(x, Math.max(SET.mtnY(x, z), k % 3 ? -1e9 : top - 0.2) + s2 * 0.2, z); b.scale.set(s2, s2 * 0.7, s2); b.rotation.set(H(k, 72) * 3, H(k, 73) * 3, 0); b.castShadow = b.receiveShadow = true; g.add(b); } }
    const stoneM = M(0x2a2220, { roughness: 0.95, flatShading: true });
    // (review14 r2: "the bread on the hot rocks looks like red sausages / shrimps") REAL LOAVES: round scored boules, batards and a
    // baguette or two (the modelled kinds), each on its own stone pair. Their crust keeps its golden brown under the volcano's red
    // light: SET.warmCrust() re-tints whatever light reaches the crust to the crust's own colour (only its brightness is kept),
    // so the orange point light + the red sky make it a lit loaf, not a red one. A slow steam rises off each (a frame hook).
    // Each entry of SET.hotRockLoaves is a GROUP (act3 line 40 scales it x2.3 and spreads the pairs; home() puts it back), the
    // loaf inside at its own size (origin bottom centre, as before).
    const KINDS = [['boule', 0.98], ['boule', 0.92], ['loaf_b', 0.88], ['baguette', 0.74], [null, 0.9], ['boule', 0.95], ['baguette', 0.72], ['boule', 0.9]];
    const crustOf = {}; const crust = (kind) => { if (crustOf[kind || 'loaf']) return crustOf[kind || 'loaf'];
      const src = kind && SET.breadKinds[kind] ? SET.breadKinds[kind].material : breadM[0]; return (crustOf[kind || 'loaf'] = SET.warmCrust(src)); };
    const hotM = lavaMat(E, { mode: 'world', scale: 1.3, crust: 0.3, heat: 0.9 });   // mostly dark crust, glowing cracks
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.4, r = 1.75, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, w = 0.85 + 0.2 * H(i, 61);
      const st = new THREE.Mesh(new THREE.CylinderGeometry(w, w * 1.1, 0.3, 9), stoneM); st.position.set(x, top + 0.15, z); st.rotation.y = H(i, 62) * 3; st.castShadow = st.receiveShadow = true; g.add(st);
      const tp = new THREE.Mesh(new THREE.CircleGeometry(w * 0.9, 9), hotM); tp.rotation.set(-PI / 2, 0, H(i, 62) * 3); tp.position.set(x, top + 0.305, z); g.add(tp);
      for (let j = 0; j < 2; j++) { const [kind, s0] = KINDS[i * 2 + j], lg = new THREE.Group(); lg.name = 'HotLoaf';
        const l = SET.bread({ kind, s: s0 }); l.material = crust(kind); l.rotation.y = kind === 'boule' ? H(i * 5 + j, 65) * 6 : 0; lg.add(l);
        lg.position.set(x + (j - 0.5) * 0.4, top + 0.305, z + (H(i * 5 + j, 63) - 0.5) * 0.2); lg.rotation.y = PI / 2 + (H(i * 5 + j, 64) - 0.5) * 0.4; g.add(lg); SET.hotRockLoaves.push(lg); } }
    // the steam off the hot loaves (its own sprites; a frame hook while the shelf is near the lens: line 40 + the path wides)
    { const stT = E.glowTex([[0, 'rgba(255,250,244,0.8)'], [0.4, 'rgba(250,244,236,0.35)'], [1, 'rgba(240,236,230,0)']]);
      const SP = []; for (let i = 0; i < 40; i++) { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: stT, transparent: true, depthWrite: false, fog: true, color: 0xfff4ea })); sp.visible = false; sp.renderOrder = 6; world.add(sp); SP.push(sp); }
      const wp = new THREE.Vector3(), ws = new THREE.Vector3();
      SET.frameHook((cam) => { let n = 0; const near = g.visible && cam.position.distanceTo(c) < 26;
        if (near) { const t = ST.lavaTime || 0;
          SET.hotRockLoaves.forEach((lg, i) => { lg.getWorldPosition(wp); lg.getWorldScale(ws); const s = ws.x;
            for (let k = 0; k < 5 && n < SP.length; k++) { const sp = SP[n++], per = 2.2 + 0.7 * H(i * 7 + k, 96), u = ((t / per + H(i * 7 + k, 97)) % 1 + 1) % 1;
              const sw = Math.sin(t * 0.9 + k * 1.7 + i) * 0.06 * s;
              sp.position.set(wp.x + (H(i * 7 + k, 98) - 0.5) * 0.22 * s + sw * u, wp.y + 0.12 * s + u * 0.75 * s, wp.z + (H(i * 7 + k, 99) - 0.5) * 0.22 * s + sw * u * 0.5);
              const sc = s * (0.1 + u * 0.34); sp.scale.set(sc, sc * 1.25, 1); sp.material.opacity = 0.42 * Math.sin(PI * u) ** 1.2; sp.visible = true; sp.updateMatrixWorld(); } }); }
        for (let k = n; k < SP.length; k++) SP[k].visible = false; }); }
    const pl = new THREE.PointLight(0xff6a2a, 3, 7, 1.6); pl.position.set(c.x, top + 1.8, c.z); g.add(pl); }

  // ============================================================================================ THE WALL CLOCK (bedroom)
  SET.clockFace = (parent, p, ry, r = 0.36) => {
    const g = new THREE.Group(); g.position.copy(p); g.rotation.y = ry; parent.add(g);
    const ft = E.canvasTex(256, 256, (c, w) => { c.fillStyle = '#f4efe2'; c.beginPath(); c.arc(w / 2, w / 2, w / 2 - 2, 0, 2 * PI); c.fill();
      c.fillStyle = '#2a2420'; c.font = 'bold 34px DejaVu Sans, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (let k = 1; k <= 12; k++) { const a = k / 12 * 2 * PI; c.fillText(String(k), w / 2 + Math.sin(a) * w * 0.38, w / 2 - Math.cos(a) * w * 0.38); }
      for (let k = 0; k < 60; k++) { const a = k / 60 * 2 * PI, r0 = k % 5 ? 0.465 : 0.45; c.fillRect(w / 2 + Math.sin(a) * w * r0 - 1, w / 2 - Math.cos(a) * w * r0 - 1, 3, 3); } });
    const face = new THREE.Mesh(new THREE.CircleGeometry(r, 40), M(0xffffff, { map: ft, roughness: 0.6 })); face.position.z = 0.05; g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r, 0.045, 8, 40), M(0x6a4428, { roughness: 0.5 })); rim.position.z = 0.05; g.add(rim);
    const back = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.08, 40), M(0x6a4428)); back.rotation.x = PI / 2; back.position.z = 0.0; g.add(back);
    const handM = M(0x1a1614, { roughness: 0.5 });
    const hand = (len, w) => { const hg = new THREE.BoxGeometry(w, len, 0.015); hg.translate(0, len / 2 - 0.03, 0); const m = new THREE.Mesh(hg, handM); m.position.z = 0.075; g.add(m); return m; };
    const hh = hand(r * 0.55, 0.05), mh = hand(r * 0.82, 0.032);
    const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.03, 10), handM); pin.rotation.x = PI / 2; pin.position.z = 0.09; g.add(pin);
    const set = (text = '11:59') => { const [hS, mS] = text.split(':').map(Number); const mn = mS / 60, hr = ((hS % 12) + mn) / 12;
      mh.rotation.z = -mn * 2 * PI; hh.rotation.z = -hr * 2 * PI; };
    set('11:59'); RESET.push(() => set('11:59'));
    return { g, set };
  };

  // ============================================================================================ DEAD TREE (burned half)
  const deadM = M(0x1b1614, { roughness: 1 });
  SET.deadTree = (p, s = 1, seed = 0) => { const g = new THREE.Group(); g.position.copy(p); g.scale.setScalar(s); g.rotation.y = H(seed, 71) * 6; world.add(g);
    // (props redo) the modelled burnt tree (t14_prop_dead_tree: twisted trunk, an ash-grey split, broken limbs, twigs, roots)
    if (E.G.t14_prop_dead_tree) { E.place('t14_prop_dead_tree', v3(0, 0, 0), 0, 0.92 + 0.16 * H(seed, 79), null, { parent: g, shadow: true }); return g; }
    const limb = (a, b, r0, r1) => { const d = b.clone().sub(a), L = d.length(), geo = new THREE.CylinderGeometry(r1, r0, L, 7); geo.translate(0, L / 2, 0);
      geo.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(v3(0, 1, 0), d.normalize())); geo.translate(a.x, a.y, a.z); const m = new THREE.Mesh(geo, deadM); m.castShadow = true; g.add(m); };
    const top = v3((H(seed, 72) - 0.5) * 0.6, 4.2, (H(seed, 73) - 0.5) * 0.6); limb(v3(0, -0.2, 0), top, 0.32, 0.1);
    for (let k = 0; k < 6; k++) { const y = 1.6 + k * 0.45, a = k * 2.4 + H(seed, 74 + k) * 1.5, len = 1.4 - k * 0.12, b0 = v3(top.x * y / 4.2, y, top.z * y / 4.2);
      const b1 = b0.clone().add(v3(Math.cos(a) * len, 0.5 + 0.5 * H(seed, 80 + k), Math.sin(a) * len)); limb(b0, b1, 0.1 - k * 0.008, 0.03);
      if (k < 4) limb(b1, b1.clone().add(v3(Math.cos(a + 0.8) * 0.5, 0.45, Math.sin(a + 0.8) * 0.5)), 0.035, 0.015); }
    return g; };

  // ============================================================================================ THE BURNED HALF (props redo)
  burned14(E, ST);
}
