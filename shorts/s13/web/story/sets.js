// s13 "Don't Blink" (video #13) - the world and the cast. SETUP (docs/SETUP_13.md): a fork of s12's sets.js with s12's STORY
// SETS STRIPPED (the tree town, the giant trees, the home branches, the storm branch / ladder, the lower village, the hands
// field, the destruction rigs, the rain, Mom / Dad / the villagers). The s12 original: /home/user/j/shorts/s12/web/story/sets.js
// (and the setup scratch copy /tmp/claude-0/s/949951425115/scratchpad/s13/setup/s12_story_orig/).
// Loaded first; the engine calls build(E) once, cast(E) once, boot(E) after the lamp fx, reset(E, t, i) every frame BEFORE the
// shot, after(E, t, i) after it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// KEPT (engine glue + the #12 LIBRARY, all importable / callable):
//   CAM { fov: 85 }              the r8 lens (docs/LENS_R8.md). Add any other CAM field to THIS object.
//   kit12.js buildKit(E, ST)     the kit modules + helpers WITHOUT any set: SET.kit.* (m12/trees.js kitTrees: trunk / root /
//                                branch / leaf-crown / breakable-branch builders + the bark textures; m12/bridges.js kitBridges:
//                                decks, planks, rope bridges, ladders, ropes, railings; m12/village.js kitVillage: lantern
//                                strings), SET.aim / SET.hand / SET.reach / SET.prone / SET.piggy, SET.silhouette, SET.bracelet,
//                                SET.wind (needs SET.trees), and m12/fog.js's fog layer (OFF: only looks listed in ST.fogLook
//                                draw it, and none of the s13 looks is).
//   LIB                          the s12 set builders, NOT called here, for the design parts to reuse or crib from:
//                                lanternKit (the glowing bt_lantern_post: ST.lantern), buildHome / buildTownHouses (m12/houses.js,
//                                the t12 cabins), buildVillage (m12/village.js), buildGiants (m12/trees.js), townSchool / Shop /
//                                Party (m12/townbuildings.js), buildDestruct (m12/destruct.js: the baked rigid-body rigs; s12's
//                                rigs need s12's sets, use it as the approach for the tower collapse), buildHands (kit12.js).
//                                NB buildHands hides lamp fx above/below the s12 fog heights: do not call it in s13.
//   LOOKS                        r8 templates (NIGHT / WARM / DAY, docs/LOOK_R8.md) -> s13 PLACEHOLDER looks (tune in design):
//                                bnight (the town street at night), bwoods (the woods at night, lanterns + moon), bhome (the
//                                bedroom at night, warm lamp), bday (the kitchen / town by day), bdawn (the last morning).
//   home(o)                      props reset() puts back every frame (pose + visibility)
//   image-based fill per look, the r8 world desaturation (SET.desatWorld() after adding sets), the night softening of bluish lights
//   cast(): dan (av2_daniel, glasses ON every face), mia (PLACEHOLDER av2_sophie at MIA_H 1.0 in cast12.js: the cast part picks
//           a teen avatar that reads older than Daniel), SET.crowd(id, av); castSetup (cast12.js: faces, stances, pose helpers).
// STUB SET: SET.MAP.Stub (0, 0, 0) on a plain ground disc with one lake house, a tree and a glowing lantern post (setup only).
import { buildKit, buildHands, Y_FB, Y_FT } from './kit12.js';
import { lanternKit, buildVillage } from './m12/village.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { buildGiants } from './m12/trees.js';
import { buildDestruct } from './m12/destruct.js';
import { townSchool, townShop, townParty } from './m12/townbuildings.js';
import { cast13, castReset, CAST_RBX } from './cast13.js';   // THE CAST (docs at the top of cast13.js): roster, sizes, faces / blinks, wax, guard kit, props, pose helpers (+ cast12.js castSetup)
import { buildSets13, reset13, after13, ASSETS13 } from './sets13.js';   // THE s13 SETS (sets part): docs/SETS_13.md
export { Y_FB, Y_FT };
export const LIB = { buildHands, buildVillage, buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool, townShop, townParty };
export const CAM = { fov: 85 };
export const ASSETS = [
  // the lake kit #12 reused (houses, lanterns, bridge, ladder, rope, small trees, nature): the town and the woods are meant to
  // reuse them (docs/MODELS_12.md, docs/ASSETS.md); listed so they are loaded
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern', 'bt_lantern_post', 'fs_lantern_string', 'bridge', 'bt_ladder',
  'bt_rope_coil', 'tree', 'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_grass_tuft', 'nt_birch', 'nt_oak2', 'nt_log', 'nt_mushrooms',
  'st_bench_park', 'st_flowerbed', 'st_picket_fence', 'st_planter', 'nt_bush_flower', 'bt2_barrels', 'st_crates', 'fs_bell_post',
  // #12's own models (src/models/t12_*.py): the village props, the cabins, the school / shop / party
  't12_well', 't12_cart', 't12_trunk_lantern', 't12_paper_lantern', 't12_washline', 't12_market', 't12_kerb',
  't12_home', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c', 't12_school', 't12_shop', 't12_party', ...ASSETS13];
// the cast: Daniel = av2_daniel (glasses: true), Mia = av2_sophie (PLACEHOLDER, cast part); extras via SET.crowd (add the av here)
export const EXTRAS = [];   // [[id, av], ...] (guards, townspeople, kids: the cast part)
export const RBX_ASSETS = [...CAST_RBX, ...EXTRAS.map(x => x[1])];   // cast13.js CAST_RBX: dan, mia, mom, dad, guards, grown-ups, kids

// r8 LOOKS (docs/LOOK_R8.md; STYLE_REF8 2.3): each look: AgX exposure (exp), a hemisphere fill, an image-based fill (env: [sky,
// horizon, ground, intensity]), the key (sun: [colour, intensity, direction toward the light]), the 2D grade (sat / con / bri)
// and a bloom threshold. The engine's look(name, focus) puts the key at focus + dir * 80.
const BLOOM_R8 = [0.52, 4.0, 0.28];
const NIGHT = o => ({ sky: 'night', fog: [0x000000, 200, 600], night: true, indoor: true, water: 0xb0bccc,
  hemi: [0xa2aecb, 0x4e4c56, 1.12], sun: [0xd2d9ec, 2.9, [-0.12, 1.0, -0.8]], exp: 1.28, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.52],
  sat: 0.95, con: 0.97, bri: 1.03, bloom: BLOOM_R8, ...o });
const WARM = o => ({ sky: 'dusk', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x7a7080,
  hemi: [0xc0d8f8, 0x7a746e, 1.0], sun: [0xffe8d8, 2.6, [0.25, 0.21, -1]], exp: 1.1, env: [0xc4d6f2, 0xd0ccc6, 0x62605a, 0.5],
  sat: 0.92, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
const DAY = o => ({ sky: 'day', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x8fa3a8,
  hemi: [0xe6eeff, 0x9a8e80, 1.0], sun: [0xfff2e2, 2.8, [0.4, 0.75, -1]], exp: 0.96, env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.55],
  sat: 1.05, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
// s13 PLACEHOLDER looks (setup; outdoor = indoor: false so the engine's distance fog and lamp glows apply). bnight / bwoods start
// from #12's tnight (the lake night: deep blue, warm practicals, mean luma >= 65). The design part tunes them; names are free.
export const LOOKS = {
  bnight: NIGHT({ indoor: false, exp: 1.34, fog: [0x1e2c4a, 70, 380], sun: [0xc4d0f2, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x8ea2d8, 0x34303e, 1.12],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.14, con: 1.08, bloomK: 0.5 }),                       // the town street at night
  bwoods: NIGHT({ indoor: false, exp: 1.5, fog: [0x22304e, 40, 260], sun: [0xc4d0f2, 2.7, [-0.3, 1.0, -0.6]], hemi: [0x8ea2d8, 0x403a48, 1.3],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.12, con: 1.07, bloomK: 0.5 }),                       // the woods at night
  bhome: NIGHT({ indoor: true, exp: 1.32, fog: [0x000000, 200, 600], hemi: [0xa6b2d6, 0x5e5048, 1.2], sun: [0xc8d4f4, 1.1, [-1.0, 0.55, 0.15]],
    env: [0xa8b4d4, 0x7a7070, 0x3a3230, 0.6], sat: 1.04, con: 1.03 }),                                      // the bedroom at night (moon through the window + the warm lamp)
  bday: DAY({ indoor: false, fog: [0xdfe6ee, 80, 420] }),                                                   // the kitchen / town by day
  bdawn: WARM({ indoor: false, sky: 'day', fog: [0xe8dccc, 80, 420], sun: [0xffe6c8, 2.7, [0.5, 0.35, -1]] }),   // the last morning
};
const MINE = new Set(Object.keys(LOOKS));
for (const L of Object.values(LOOKS)) L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2] };

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
export function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;                                    // module state (built in build())

export function build(E) {
  const { THREE, PI, v3, world, SET, setGround } = E;
  setGround(() => 0);
  for (const L of Object.values(LOOKS)) if (!L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  SET.MAP = {};
  ST = { E };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });

  // ===================================================================================================== THE KIT (#12 library)
  // kit12.js buildKit: the kit modules + helpers (no set); the fog layer stays off (no s13 look is in ST.fogLook)
  buildKit(E, ST);
  ST.lantern = lanternKit(E, ST);   // lantern(p, ry, s): the lake's bt_lantern_post made to glow (+ the engine's halo / pool fx)
  SET.lantern = ST.lantern;

  // ===================================================================================================== THE s13 SETS
  // sets13.js (web/story/m13/*): the ground + dig site, the bell tower + collapse, the tunnel, the woods, the town, the interiors.
  // (the setup stub set is gone; SET.MAP.Stub stays (0, 0, 0) = the town street centre for the stub acts)
  buildSets13(E, ST);
  SET.MAP.Stub = v3(0, 0, 0);

  // ===================================================================================================== r8 image-based fill
  ST.pmrem = new THREE.PMREMGenerator(E.renderer); ST.envs = {};
  ST.envOf = (top, mid, bot) => { const key = [top, mid, bot].join(); if (ST.envs[key]) return ST.envs[key];
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const ct = new THREE.Color(top), cm = new THREE.Color(mid), cb = new THREE.Color(bot), c = new THREE.Color();
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / 10; if (y >= 0) c.copy(cm).lerp(ct, Math.pow(y, 0.6)); else c.copy(cm).lerp(cb, Math.pow(-y, 0.45)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = ST.pmrem.fromScene(sc, 0.04); g.dispose(); return (ST.envs[key] = rt.texture); };
  for (const L of Object.values(LOOKS)) if (L.env) ST.envOf(L.env[0], L.env[1], L.env[2]);   // made at boot, not mid-render
  SET.flash = (k = 1) => { ST.flash = Math.max(ST.flash || 0, k); };

  // ===================================================================================================== r8 world desaturation
  // the world's albedo (NOT the cast) is desaturated toward the reference's pastel PBR world (S 0.25, a* +3): call
  // SET.desatWorld() again at the end of build() after adding sets (materials already done are skipped).
  const DESAT = {}, DESAT_K = 0.88;   // (sets part, r2: 0.72 -> 0.88, nearer the lake's own albedo)
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined) return;
    const k = DESAT[m.name] ?? DESAT_K; m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  SET.desat = DESAT;
  SET.desatWorld = (skip = new Set()) => { const walk = o => { if (skip.has(o) || o === ST.rainIM) return; if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); for (const c of o.children) walk(c); }; walk(world); };
  SET.desatWorld();
}

// ===================================================================================================== CAST
// Every character uses the original round-eye faces. Daniel ALWAYS wears his glasses (glasses: true: drawn on EVERY face he has).
export function cast(E) {
  const { makeChar, CH, SET } = E;
  // cast13.js: dan (av2_daniel, glasses), mia (av_crowd_22, the teen sister), mom, dad, guards g0-g7, grown-ups s0-s47, kids
  // k0-k49, + cast12 castSetup (round faces), the r13 faces / blinks, wax, the guard kit, the prop pools and the pose helpers
  cast13(E);
  // more extras: SET.crowd('x1', 'av_crowd_12') (add the av to EXTRAS first, or it is not loaded)
  for (const [id, av] of EXTRAS) SET.crowd(id, av);
}

// FIX r8 (Mia's model, from s8). av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head: 9 pieces (head-local,
// face -Z). The long front strands and the back hair's outer strands hung through her chest and arms in every pose that is not
// standing straight. The fix keeps the look: the curls hanging in front below the chin are removed; the bangs are cut at the chin
// (+ the face window); below the shoulders the back hair is drawn in behind her back and carried by the TORSO (a crawl / a
// piggyback does not swing it through her chest); the two shoulder curls behind move back 0.14.
function miaHair(E) {
  const { CH, THREE } = E;
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (!mh) return;
  let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed();
  const P = g.attributes.position, nT = P.count / 3;
  const key = new Map(), wid = new Int32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); } wid[i] = w; }
  const par = new Int32Array(key.size).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let t = 0; t < nT; t++) { const a = f(wid[3 * t]), b = f(wid[3 * t + 1]), c = f(wid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
  const comp = new Int32Array(nT), box = new Map();
  for (let t = 0; t < nT; t++) { const c = comp[t] = f(wid[3 * t]); let b = box.get(c); if (!b) box.set(c, b = [9, -9, 9, -9, 9, -9]);
    for (let j = 0; j < 3; j++) { const x = P.getX(3 * t + j), y = P.getY(3 * t + j), z = P.getZ(3 * t + j);
      b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } }
  const kind = c => { const b = box.get(c);
    if (b[3] < -0.5 && b[5] < 0) return 'drop';
    if (b[5] < -0.3 && b[3] > 0.3) return 'bangs';
    if (b[4] > -0.05 && b[2] < -1.5) return 'back';
    if (b[4] > 0.3 && b[3] < -0.4) return 'curl';
    return 'keep'; };
  const keep = [];
  for (let t = 0; t < nT; t++) { const k = kind(comp[t]); if (k === 'drop') continue;
    if (k === 'bangs') { let cx = 0, cz = 0, cy = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { const i = 3 * t + j; cx += P.getX(i) / 3; cy += P.getY(i) / 3; cz += P.getZ(i) / 3; y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
      if (cy < -0.62) continue;
      if (cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.64) continue; }
    keep.push(t); }
  const cy = t => (P.getY(3 * t) + P.getY(3 * t + 1) + P.getY(3 * t + 2)) / 3;
  const onTail = t => { const k = kind(comp[t]); return (k === 'back' || k === 'curl') && cy(t) < -0.6; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const make = list => { const ng = new THREE.BufferGeometry();
    for (const [name, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(list.length * 3 * n);
      list.forEach((t, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[t * 3 * n + j]; }); ng.setAttribute(name, new THREE.BufferAttribute(arr, n, a.normalized)); }
    const Q = ng.attributes.position;
    list.forEach((t, q) => { const k = kind(comp[t]);
      for (let j = 0; j < 3; j++) { const i = 3 * q + j; let x = Q.getX(i), y = Q.getY(i), z = Q.getZ(i);
        if (k === 'back') { const w = sm(-0.45, -0.85, y); x *= 1 - w * 0.34; z = z + w * (0.56 + (z - 0.01) * 0.64 - z); }
        if (k === 'curl') { z += 0.14; x *= 0.92; }
        Q.setXYZ(i, x, y, z); } });
    ng.computeVertexNormals(); ng.computeBoundingSphere(); ng.computeBoundingBox(); return ng; };
  const headL = keep.filter(t => !onTail(t)), tailL = keep.filter(onTail);
  mh.geometry = make(headL);
  const HM = CH.mia.P.HeadMesh, HJ = HM.parent, TM = HJ && HJ.parent;
  if (TM && tailL.length) { const tg = make(tailL); const tail = new THREE.Mesh(tg, mh.material); tail.name = 'MiaHairTail'; tail.castShadow = tail.receiveShadow = true;
    HJ.updateMatrix(); HM.updateMatrix(); mh.updateMatrix(); tail.applyMatrix4(new THREE.Matrix4().multiplyMatrices(HJ.matrix, HM.matrix).multiply(mh.matrix)); TM.add(tail); }
}

// after the cast (engine order: build, cast, lamp fx, boot). (s12 built the hands field here: not in s13.)
export function boot(E) { }

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  castReset(E);   // cast13: props back in their pools, pool lights off, wax on
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
  reset13(E, ST, t);                                               // s13 sets: props pools hidden, tower standing, bell still, lid shut
  E.SET.fogK = 1; E.SET.fogFlash = 0; ST.flash = 0;
  ST.handsOn = false; for (const im of ST.handsIM || []) im.visible = false;   // the hands field: only in frames whose shot calls SET.hands()
  for (const id of [...(ST.sil || [])]) E.SET.silhouette(id, 0);
  for (const b of Object.values(ST.bracelets || {})) b.visible = false;
}

export function after(E, t, i) {
  if (!ST) return;
  const { THREE } = E, L = E.curLook;
  const night = !!(L && L.night);
  // r8 night look: every bluish light an act adds (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores
  // it, so it never compounds); warm practicals (lanterns, windows) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  if (L && L.noMoon) { E.moon.visible = false; E.stars.visible = false; }
  // SET.flash(k): a lightning flash for this frame (k 0..1): the sky fill jumps, the storm fog lights up (reset() undoes it)
  if (ST.flash > 0) { const k = Math.min(1, ST.flash); E.hemi.intensity *= 1 + 2.2 * k; E.SET.fogFlash = k; }
  if (ST.fogFrame) ST.fogFrame(E);   // kit12: the fog layer follows the look (off for looks without a fog entry)
  after13(E, ST);                    // s13 sets: the practical-light pool goes to the practicals nearest the camera
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// footsteps: placeholder (the design part decides: the street, the woods' earth, the dig's dirt, floors)
export function surface(p, E) {
  return 'grass';
}
