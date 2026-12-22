// s12 "The Fog Below" (video #12) - the world and the cast. SETUP STRIP (docs/SETUP_12.md): s11's sets.js was s8's ("Mia's
// Guards": the town ring, upstairs, living room, kitchen, the black floors) and is GONE; what is kept is the engine glue the
// design / act authors build on. The s11 original is in /home/user/j/shorts/s11/web/story/sets.js (and the setup scratch copy
// /tmp/claude-0/s/949951425115/scratchpad/s12t/setup/s11_story_orig/).
// Loaded first; the engine calls build(E) once, cast(E) once, reset(E, t, i) every frame BEFORE the shot, after(E, t, i) after
// it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses (all of them exist in assets/).
//
// KEPT (engine helpers):
//   CAM { fov: 85 }                     the r8 lens (docs/LENS_R8.md). Add any other CAM field to THIS object (one export only).
//   LOOKS                               r8 look templates (NIGHT / WARM / DAY, docs/LOOK_R8.md) -> s12 placeholder looks:
//                                       tnight (the lake night: moonlight + warm lanterns), tday, tdusk, tstorm, below (the
//                                       village under the fog). The design agent tunes these; the names are free to change.
//   home(o)                             props reset() puts back every frame (pose + visibility)
//   image-based fill per look (env: [sky, horizon, ground, k] -> a PMREM gradient, set in after())
//   r8 albedo desaturation of the world (not the cast)
//   night softening of the acts' bluish fills (after())
//   cast(): dan (av2_daniel, glasses ON every face), mia (av2_sophie + the r8 hair fix), mom (av2_mom), dad (av2_dad, no hat /
//           satchel); SET.crowd(id, av) makes a villager / tree-town extra from av_crowd_NN.
//   SET.rain(o)                         s11's rain streaks (the cry-cloud rain, act1.js) as a STORM field, frame-gated (below).
// DESIGN (docs/ASSETS.md): the tree kit, the fog layer, the bracelet and every set are built in kit12.js (buildKit, buildSets,
// buildHands in boot()); SET.MAP.Stub (stub.js) is now the home porch.
import { buildKit, buildSets, buildHands, Y_FB, Y_FT } from './kit12.js';
import { castSetup } from './cast12.js';   // the cast part: round faces, Mia's size, crowd stances, pose helpers (docs in cast12.js)
export { Y_FB, Y_FT };
export const CAM = { fov: 85 };
export const ASSETS = [
  // lake kit the tree town and the lower village are meant to reuse (docs/SETUP_12.md); listed so they are loaded
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern', 'bt_lantern_post', 'fs_lantern_string', 'bridge', 'bt_ladder',
  'bt_rope_coil', 'tree', 'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_grass_tuft',
  // town decks (design, docs/ASSETS.md): school, shop, party
  'cw_school', 'fs_bell_post', 'ho_shop', 'fs_stall', 'st_crates', 'ho_party', 'fs_picnic_table', 'fs_banner_pole',
  // the lower village (village part, docs/MODELS_12.md 5): src/models/t12_village.py + lake street / nature dressing
  't12_well', 't12_cart', 't12_trunk_lantern', 't12_paper_lantern', 't12_washline', 't12_market', 't12_kerb',
  'st_bench_park', 'st_flowerbed', 'st_picket_fence', 'st_planter', 'nt_bush_flower', 'nt_birch', 'nt_oak2', 'nt_log', 'nt_mushrooms', 'bt2_barrels',
  // the tree-house cabins (houses part, docs/MODELS_12.md 2.3): src/models/t12_houses.py
  't12_home', 't12_cabin_a', 't12_cabin_b', 't12_cabin_c',
  // the school / shop / party gazebo (r2-buildings part, docs/MODELS_12.md 13): src/models/t12_town.py
  't12_school', 't12_shop', 't12_party'];
// Daniel = av2_daniel (glasses: true), Mia (7) = av2_sophie, Mom = av2_mom, Dad = av2_dad; extras: av_crowd_NN (meta_crowd.json)
// villagers below (v1-v16, docs/ASSETS.md): av_crowd 00 01 03 04 05 06 07 08 09 11 13 14 15 16 17 18
export const VILLAGERS = ['av_crowd_00', 'av_crowd_01', 'av_crowd_03', 'av_crowd_04', 'av_crowd_05', 'av_crowd_06', 'av_crowd_07', 'av_crowd_08',
  'av_crowd_09', 'av_crowd_11', 'av_crowd_13', 'av_crowd_14', 'av_crowd_15', 'av_crowd_16', 'av_crowd_17', 'av_crowd_18',
  // v17-v38 (cast part): the crowd round the square, at the doors, along the lanes (25-40 villagers on screen in the wides)
  'av_crowd_10', 'av_crowd_19', 'av_crowd_20', 'av_crowd_21', 'av_crowd_22', 'av_crowd_23', 'av_crowd_24', 'av_crowd_25', 'av_crowd_26', 'av_crowd_27',
  'av_crowd_28', 'av_crowd_29', 'av_crowd_30', 'av_crowd_32', 'av_crowd_34', 'av_crowd_35', 'av_crowd_36', 'av_crowd_38', 'av_crowd_39', 'av_crowd_40',
  'av_crowd_43', 'av_crowd_45'];
// the tree-town people (never below the fog): x1 adult, x2 kid, x3 adult, x4 kid, x5 kid, x6 adult, x7 adult, x8 kid
export const TOWNFOLK = [['x1', 'av_crowd_02'], ['x2', 'av_crowd_31'], ['x3', 'av_crowd_12'], ['x4', 'av_crowd_33'], ['x5', 'av_crowd_41'], ['x6', 'av_crowd_42'],
  ['x7', 'av_crowd_44'], ['x8', 'av_crowd_37']];
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_dad', ...TOWNFOLK.map(x => x[1]), ...VILLAGERS];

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
// s12 PLACEHOLDER looks (setup): outdoor (indoor: false) so the engine's distance fog and lamp glows apply. Tune in design.
export const LOOKS = {
  // (sets part, r2) the night looks move toward the lake's night (docs/LAKE_STYLE.md 4: deep saturated blue, contrast, warm
  // practicals, bloom) while keeping the r8 floor of mean luma >= 65: bluer fills, sat 1.12-1.14, con 1.07-1.08, bloom 0.5
  tnight: NIGHT({ indoor: false, fog: [0x1e2c4a, 70, 380], sun: [0xc4d0f2, 2.9, [-0.35, 1.0, -0.7]], hemi: [0x8ea2d8, 0x34303e, 1.12],
    env: [0x8ea4d8, 0x4c5878, 0x1c2030, 0.55], sat: 1.14, con: 1.08, bloomK: 0.5 }),   // the tree town at night (lake night)
  tday: DAY({ indoor: false, fog: [0xdfe6ee, 80, 420] }),                                               // the tree town by day (lines 4-5)
  tdusk: WARM({ indoor: false, fog: [0x7a4a50, 70, 340], sun: [0xffdcc0, 2.6, [0.3, 0.2, -1]] }),
  tstorm: NIGHT({ sky: 'storm', indoor: false, exp: 1.48, fog: [0x5a6272, 40, 260], hemi: [0x96a4c6, 0x44424c, 1.05], sun: [0xc6d0ea, 2.2, [-0.2, 1.0, -0.6]], noMoon: true,
    sat: 1.02, con: 1.06, bloomK: 0.4 }),
  below: NIGHT({ indoor: false, exp: 1.38, fog: [0x7f8cab, 40, 230], noMoon: true, hemi: [0x96a8dc, 0x3e3430, 1.08], env: [0x9aaee0, 0x5a5650, 0x262018, 0.5],
    sun: [0xc8d2ee, 1.5, [0.15, 1.0, 0.25]], sat: 1.12, con: 1.07, bloomK: 0.55 }),                                                        // the village under the fog: night, the ceiling glows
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
  ST = { E, rain: [] };
  // THE STORM SKY (tstorm): low heavy cloud, no moon, no stars (after() hides the engine's moon / stars for noMoon looks)
  if (!E.SKIES.storm) E.SKIES.storm = E.paintSky({ seed: 61, below: '#3a4252', haze: 'rgba(96,106,124,0.9)',
    grad: [[0, '#10141c'], [0.45, '#1c2330'], [0.8, '#2e3646'], [1, '#4a5466']],
    clouds: { n: 70, pow: 0.7, shade: 'rgba(14,18,26,0.95)', body: 'rgba(40,46,60,0.92)', rim: 'rgba(92,102,122,0.55)', alpha: 1 } });
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });

  // ===================================================================================================== THE KIT + THE SETS
  // web/story/kit12.js (docs/ASSETS.md): the tree kit, the fog layer, the bracelet, the town / storm branch / village.
  buildKit(E, ST);
  buildSets(E, ST);
  SET.MAP.Stub = SET.MAP.HomePorch.clone();   // stub.js (setup placeholder shots) stands Daniel on the home deck
  for (const b of ST.breakables || []) for (const o of [b.piv, b.crack, b.spl]) home(o);
  home(SET.home.g); home(SET.braceletLoose, false); home(SET.stormRope);
  for (const b of Object.values(SET.bridges || {})) home(b.g);   // homeFall swings some of them down
  for (const T of SET.trees || []) home(T.crown);                  // SET.wind rocks the crowns

  // ===================================================================================================== THE RAIN (s11)
  // s11's rain streaks (s11/web/story/act1.js, the cry-cloud rain), as a storm field. Per frame, from a shot:
  //   SET.rain({ c: Vector3 centre (ground point), r: 14 radius, h: 30 height above c, n: 1500 streaks (<= 3000), k: 0..1 amount,
  //              wind: [dx, dz] slant per unit fall (0.25 = a hard slant), spd: 18, floor: (x, z) => y (default c.y) })
  // Deterministic (a pure function of E.T and the streak index), drawn only in frames that called it. cues.js finds it as a rain
  // system (an InstancedMesh of thin tall boxes).
  {
    const NMAX = 3000;
    const rainM = new THREE.MeshBasicMaterial({ color: 0xdfe9f5, transparent: true, opacity: 0.45, depthWrite: false });
    // r2 (collapse-rain part): a streak that fell right past the lens drew a big white bar over the frame (models12 15). In the
    // vertex shader each streak now (1) shrinks with its distance d to the lens below R_REF (8 u): its on-screen length / width
    // stay what they are at 8 u (~5 % of the frame height at fov 50) instead of growing as 1 / d, and (2) fades out below
    // R_MIN (fully gone at 1.2 u, full at 3.5 u). The streak is thinner too (0.014). Deterministic (camera + instance only).
    rainM.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vRainA;')
        .replace('#include <project_vertex>', `vec4 rc = modelViewMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0);
          float rd = length(rc.xyz), rk = clamp(rd / 8.0, 0.0, 1.0);
          vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(transformed * rk, 1.0);
          vRainA = smoothstep(1.2, 3.5, rd);
          gl_Position = projectionMatrix * mvPosition;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vRainA;')
        .replace('#include <alphamap_fragment>', '#include <alphamap_fragment>\ndiffuseColor.a *= vRainA;'); };
    rainM.customProgramCacheKey = () => 'rainNearClamp1';
    const streak = new THREE.BoxGeometry(0.014, 0.55, 0.014);
    const im = ST.rainIM = new THREE.InstancedMesh(streak, rainM, NMAX); im.name = 'storm_rain'; im.frustumCulled = false; im.visible = false; world.add(im);
    const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s1 = v3(1, 1, 1), _s0 = v3(0, 0, 0), _p = v3(0, 0, 0), _e = new THREE.Euler();
    SET.rain = ({ c = v3(0, 0, 0), r = 14, h = 30, n = 1500, k = 1, wind = [0.12, 0.04], spd = 18, floor = null } = {}) => {
      const cnt = Math.min(NMAX, Math.round(n * Math.max(0, Math.min(1, k)))); im.visible = cnt > 0; ST.rainOn = cnt > 0;
      _e.set(wind[1], 0, -wind[0]); _q.setFromEuler(_e);
      for (let j = 0; j < NMAX; j++) {
        if (j >= cnt) { _m.compose(c, _q, _s0); im.setMatrixAt(j, _m); continue; }
        const a = E.hash(j, 11) * 2 * PI, rr = r * Math.sqrt(E.hash(j, 13)), x0 = c.x + Math.cos(a) * rr, z0 = c.z + Math.sin(a) * rr;
        const fl = floor ? floor(x0, z0) : c.y, top = c.y + h, H = Math.max(0.1, top - fl), s = spd * (0.85 + 0.3 * E.hash(j, 17));
        const fall = (E.T * s + E.hash(j, 19) * 97) % H, y = top - fall;
        _p.set(x0 + wind[0] * fall, y + 0.27, z0 + wind[1] * fall);
        _m.compose(_p, _q, y < fl + 0.02 ? _s0 : _s1); im.setMatrixAt(j, _m);
      }
      im.instanceMatrix.needsUpdate = true;
    };
  }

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
// Every character uses the original round-eye faces. Daniel alone wears glasses (glasses: true: drawn on EVERY face he has).
export function cast(E) {
  const { makeChar, CH, SET } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel: glasses on EVERY face, blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                   // Mia, 7: the round-eye faces
  makeChar('mom', { av: 'av2_mom' });                      // Mom (the yellow bead bracelet goes on her wrist: design part)
  makeChar('dad', { av: 'av2_dad' });
  miaHair(E);   // r8 fix kept: no strands through her chest / arms in any pose that is not standing straight
  // Dad: no sou'wester, no satchel (av2_dad's outdoor accessories)
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) n.visible = false; });
  // extras: SET.crowd('v1', 'av_crowd_12') -> a character id (add the av to RBX_ASSETS first, or it is not loaded)
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  for (const [id, av] of TOWNFOLK) SET.crowd(id, av);
  VILLAGERS.forEach((av, k) => SET.crowd('v' + (k + 1), av));   // the villagers under the fog (and the hands seen from above)
  castSetup(E);   // cast12.js: faces (round set + f_c_* redirects), Mia 0.76, crowd stances, the pose helpers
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

// after the cast (engine order: build, cast, lamp fx, boot): the hands field needs posed villagers
export function boot(E) { buildHands(E, ST); }

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  if (ST.rainIM) ST.rainIM.visible = false; ST.rainOn = false;   // the rain is drawn only in frames whose shot calls SET.rain()
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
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
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// footsteps: planks / branches are wood; the lower village's ground (design part) decides its own
export function surface(p, E) {
  if (p.y < -5) return 'grass';
  return 'wood';
}
