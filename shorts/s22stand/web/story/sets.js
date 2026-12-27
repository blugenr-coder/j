// s22 "We Sleep Standing Up" (video #22) - the world and the cast. SETUP (docs/SETUP_22.md): a fork of s21push's sets.js (the s21
// original: /home/user/j/shorts/s21push/web/story/sets.js; setup scratch copy /tmp/claude-0/s/949951425115/scratchpad/s22stand/setup/
// s21_story_orig/). Loaded first; the engine calls build(E) once, cast(E) once, boot(E) after the lamp fx, reset(E, t, i) every
// frame BEFORE the shot, after(E, t, i) after it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses.
//
// KEPT (engine glue + the #12 / #14 / #15 / #17 / #18 / #19 / #20 / #21 LIBRARIES, all importable / callable, none called for a set):
//   CAM { fov: 85, tail: 1.7 }   the r8 lens (docs/LENS_R8.md) + 1.7 s of picture after the last word. #22 ends on "We just never
//                                lie." + SCRIPT.md 36's 1.5 s overhead hold on the two kids asleep: the act / sound part raises tail
//                                if needed (src/render_par.js / par_plan.py / par_measure.js count the same TOTAL). Add CAM fields HERE.
//   kit12.js buildKit(E, ST)     the #12 kit modules + helpers WITHOUT any set (SET.kit.*, SET.aim / hand / reach / prone / ...).
//   SET.lantern(p, ry, s)        = ST.lantern: the lake's bt_lantern_post made to glow.
//   LIB / LIB14 / LIB15 / LIB17 / LIB18 / LIB19 / LIB20 / LIB21   the earlier libraries: lazy / not called.
//                                LIB18: m18/street18.js (the #18 street, houses, lamp posts), m18/rooms18.js (kitchen, classroom ...);
//                                LIB19: m19/town19.js (the #19 square), m19/rooms19.js (BAKERY, hallway), m19/world19.js (+ kitchen,
//                                bedroom ...); LIB20: m20/square20.js (the #20 square, fountain ...), m20/world20.js; LIB21:
//                                m21/street21.js (Main Street + its houses, built round world (0, 0, -1000)), m21/world21.js (the
//                                BAKERY = asset t17_bakery with its striped awning, barber, church, town hall + the Mayor's crate
//                                t21_crate + t21_megaphone, the kitchen ...), m21/kings21.js (the #21 giants rig: a model for a
//                                word-keyed giant rig). REUSE them (or their assets) for #22's street, houses, bakery + awning,
//                                square, kitchen, bedroom pieces (docs/SETUP_22.md).
//   m17/fog17.js (from #16)      SET.breath, SET.billboards (soft puff layers: mist, the bonfire smoke), SET.puffTex.
//   LOOKS                        r8 templates (NIGHT / WARM / DAY, docs/LOOK_R8.md) -> s22 PLACEHOLDER looks (the design part tunes
//                                them; every day frame mean luma >= 80, night >= 60 WITH FACES LIT BY MOONLIGHT): fnight (MOONLIGHT:
//                                most of the film), fdawn (pre-dawn deep blue + the sunrise, lines 12 / 31-33), fday (the daytime
//                                square: 4-5, 9, 16), fdusk (Monday dusk at the family's door, 7), froom (a lit interior);
//                                fgold kept (world18's gold18() reads it).
//   home(o)                      props reset() puts back every frame (pose + visibility)
//   image-based fill per look, SET.desatWorld(), the night softening of bluish lights (fnight / fdawn are night), SET.flash(k).
//   cast(): the #21 cast layer (cast21 -> cast20 -> cast19 -> cast18 -> cast17 -> cast15 -> cast14 -> cast12): dan (av2_daniel,
//           GLASSES on every face, blue hoodie, jeans, red sneakers, hair re-darkened blue-black: CHECK it reads dark under every #22
//           look), mia (av2_sophie x 0.76, yellow + two pigtails), mom (cast21: green cardigan + bun), dad (brown beard, plaid), mayor
//           (cast20: top hat, red sash, grey moustache + cast21's megaphone), baker (cast15 av_lunchlady: white jacket + toque), the
//           extras (#14 TOWN t1-t6 + VILLAGERS v0-v35, #17 mail, #18 pboy / jog / gma, #19 tman / tchr / drv / b1-b5, #20 Kyle, k1-k8,
//           tod, lk1-lk3, #21 gary / bride / groom / bkid). NOT YET (cast part): pyjama shorts under Daniel's hoodie at night, Mia's
//           stuffed bunny, the Mayor's GOLD board + nightcap, the friend's dad (loosened tie, the CLEAR YOUR DESK box), the baker's
//           flour face, Mom + Dad asleep upright on their boards, the strapped-to-a-board pose, lying flat, the dangling grab poses.
// STUB SET (setup only): SET.MAP.Stub (0, 0.12, 0): a textured street (grass, a cobblestone road, concrete sidewalks), a row of
// lake / #15 houses, picket fences, a parked #17 car. The sets part replaces it (docs/SETUP_22.md "Not done").
import { fog17 } from './m17/fog17.js';
import { buildKit, buildHands, Y_FB, Y_FT } from './kit12.js';
import { lanternKit, buildVillage } from './m12/village.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { buildGiants } from './m12/trees.js';
import { buildDestruct } from './m12/destruct.js';
import { townSchool, townShop, townParty } from './m12/townbuildings.js';
import { TOWN } from './cast14.js';
import { CAST17_EXTRAS } from './cast17.js';
import { CAST18_EXTRAS } from './cast18.js';
import { CAST19_EXTRAS } from './cast19.js';
import { CAST20_EXTRAS } from './cast20.js';
import { cast21, castReset21, castAfter21, CAST21_EXTRAS } from './cast21.js';
import { fix22 } from './cast22.js';   // s22 SAFETY LAYER on top of cast21 (BUG_AUDIT_19_21 root causes: reach clamp, eased weights, sit gate, R6 limits, ground offsets; docs/QA_22.md)   // the #21 CAST layer kept for #22 (cast part: a cast22 layer on top): cast21 -> cast20 -> cast19 -> ... (docs in cast21.js)
//   // (cast part) the #20 CAST: cast20 -> cast19 -> cast18 -> ... (docs in cast20.js)   // (cast part) the #19 CAST: cast19 -> cast18 -> cast17 -> ... (docs in cast19.js)
//   // (cast part) the #18 CAST: cast18 -> cast17 -> cast15 -> cast14 -> cast12 (docs in cast18.js)   // the #17 CAST layer kept for #18: cast17 -> cast15 (pose helpers) -> cast14 -> cast12; Mia yellow + pigtails, Dad plaid + beard, Daniel glasses (docs in cast17.js)
import { buildWorld14, ASSETS14 } from './m14/world14.js';   // #14 LIBRARY (not called)
import { VILLAGERS, townVillage } from './m14/town14v.js';  // #14 LIBRARY: the townsfolk v0..v35 (cast) + townVillage (not called)
import { props14 } from './m14/props14.js';
import { burned14 } from './m14/burned14.js';
import { parts as mtnParts, scatter as mtnScatter } from './m14/mountain14.js';
import { sky14 } from './m14/sky14.js';
import { makeDragon, makeDragons } from './dragons14.js';   // #14 LIBRARY (not built)
export { makeDragon };
export { Y_FB, Y_FT };
export const LIB = { buildHands, buildVillage, buildHome, buildTownHouses, buildGiants, buildDestruct, townSchool, townShop, townParty };
export const LIB14 = { buildWorld14, ASSETS14, townVillage, props14, burned14, mtnParts, mtnScatter, sky14, makeDragon, makeDragons };
export const LIB15 = { world15: () => import('./m15/world15.js'), road15: () => import('./m15/road15.js'), rig15: () => import('./rig15.js') };   // lazy, not loaded
export const LIB17 = { street17: () => import('./m17/street17.js'), room17: () => import('./m17/room17.js'), world17: () => import('./m17/world17.js'), hark17: () => import('./m17/hark17.js') };   // lazy, not built
export const LIB18 = { street18: () => import('./m18/street18.js'), rooms18: () => import('./m18/rooms18.js'), world18: () => import('./m18/world18.js'), truck18: () => import('./m18/truck18.js'), frosty18: () => import('./m18/frosty18.js') };   // lazy, not built
export const LIB20 = { world20: () => import('./m20/world20.js'), square20: () => import('./m20/square20.js'), stompers20: () => import('./m20/stompers20.js'), roles20: () => import('./m20/roles20.js') };   // lazy, not built (#20 library)
export const LIB21 = { street21: () => import('./m21/street21.js'), world21: () => import('./m21/world21.js'), kings21: () => import('./m21/kings21.js') };   // lazy, not built (the #21 story sets are stripped from the acts)
export const LIB19 = { world19: () => import('./m19/world19.js'), town19: () => import('./m19/town19.js'), rooms19: () => import('./m19/rooms19.js'), chairs19: () => import('./m19/chairs19.js') };   // lazy, not built
// tail 1.7 s of picture after the last word (engine TOTAL = last word end + 1.7): #22 ends on "We just never lie." + the 1.5 s
// overhead hold on the two kids asleep: the act part checks it fits (render_par.js / par_plan.py / par_measure.js count the same TOTAL).
export const CAM = { fov: 85, tail: 1.7 };
// (s19) the last word's caption goes off right after it (no long hold over the end)
// s22: Daniel, Mia, Danny are names; Mom / Dad kept capitalised as before; "the Mayor" is a title (lower case "mayor"); "the Long
// Man" is the monster's name: Long + Man stay capitalised (neither word appears anywhere else in the script).
export const CAPCFG = { holdLast: 0.06, keep: ['Daniel', 'Mia', 'Danny', 'Mom', 'Dad', 'Long', 'Man', 'I', "I'm", "I'd", "I'll", "I've"] };
export const ASSETS = [
  // the lake kit (houses, lanterns, small trees, nature, street props): a daytime suburb palette
  'house_a', 'house_b', 'house_c', 'house_d', 'bt_lantern_post', 'tree', 'nt_oak', 'nt_pine_tall', 'nt_bush_round', 'nt_grass_tuft',
  'nt_birch', 'nt_oak2', 'nt_bush_flower', 'st_bench_park', 'st_flowerbed', 'st_picket_fence', 'st_planter', 'st_hedge', 'st_gate',
  'st_bicycle', 'st_hydrant', 'st_lamp_classic', 'st_postbox', 'st_trashcan', 'st_stopsign', 'st_sign',
  // #15 cottages (the sunny town) + #17 street dressing (cars = the scale reference for the truck)
  't15_cottage_a', 't15_cottage_b', 't15_cottage_c', 't15_cottage_d', 't17_car_a', 't17_car_b', 't17_car_c', 't17_trashcan',
  // #12 / #13 / #17 interiors kept loadable (the living room / kitchen / bedroom kits)
  'gd_upstairs', 'bed', 'in_rug', 'in_wardrobe', 'in_bookshelf_full', 'in_lamp_table', 'in_plant_pot', 'ho_clock_wall', 'in_coat_rack',
  'cw_kitchen_room', 'bt2_kitchen_counter', 'cw_fridge', 'cw_kitchen_chair', 'bt2_kitchen_table',
].filter((n, k, a) => a.indexOf(n) === k);
// the cast: Daniel = av2_daniel (glasses: true), Mia (little sister, 6-7) = av2_sophie, Mom = av2_mom, Dad = av2_dad;
// extras via SET.crowd (add [id, av] here so the av is loaded: av_crowd_NN, assets/rbx/meta_crowd.json; #16's crowd: s16hug)
export const EXTRAS = [...TOWN, ...VILLAGERS, ...CAST17_EXTRAS, ...CAST18_EXTRAS, ...CAST19_EXTRAS, ...CAST20_EXTRAS, ...CAST21_EXTRAS];   // cast14 TOWN t1-t6 + VILLAGERS v0..v35, cast17 'mail', cast18 pboy / jog / gma, cast19 tman / tchr / drv / b1-b5, cast20 v29 / k1-k8 / tod / lk1-lk3 (the crowd pool: re-dress them for #21; crowd extras also in s16hug / s18frost / s19chair / s20door)
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_dad', ...EXTRAS.map(x => x[1])];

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
// s22 PLACEHOLDER looks (setup; outdoor = indoor: false so the engine's distance fog applies). Luma-checked on the stub only
// (day >= 80, night >= 60); the design part tunes them. NB fnight is a MOONLIT night (readable, faces lit), not darkness: SCRIPT.md
// wants cool blue moonlight (+ a faint blue / purple rim on the Long Man).
export const LOOKS = {
  fnight: NIGHT({ indoor: false, exp: 1.5, fog: [0x1c2840, 150, 950], sun: [0xc4d4f4, 3.2, [-0.35, 0.85, 0.5]], hemi: [0x9cb0d8, 0x3e4458, 1.5],
    env: [0x8a9cc4, 0x50607e, 0x24283a, 0.7], sat: 0.98, con: 1.0, bri: 1.06 }),                             // MOONLIGHT: most of the film
  fdawn: NIGHT({ indoor: false, exp: 1.45, fog: [0x2c3858, 140, 900], sun: [0xffc8a0, 2.8, [0.8, 0.25, -0.55]], hemi: [0xa4b4dc, 0x50485a, 1.45],
    env: [0x8ea2cc, 0x9a8494, 0x2a2a3a, 0.7], sat: 1.0, con: 1.0, bri: 1.06 }),                               // PRE-DAWN deep blue + the low warm sunrise (12, 31-33)
  fday: DAY({ indoor: false, exp: 1.08, fog: [0xcfe2f4, 160, 1100], sun: [0xfff1dc, 3.1, [0.38, 0.78, 0.5]], hemi: [0xdfeaff, 0xa89c88, 1.15],
    env: [0xd8e6ff, 0xe6e0d6, 0x8a8478, 0.6], sat: 1.12, con: 1.0, bri: 1.04 }),                             // the daytime square (4-5, 9, 16)
  fdusk: WARM({ indoor: false, exp: 1.16, fog: [0xbcaeb2, 70, 620], sun: [0xffc898, 2.9, [-0.76, 0.22, -0.6]], hemi: [0xc8cce8, 0x7a6a64, 1.25],
    env: [0xb8c4e4, 0xe0b8a0, 0x6a5c58, 0.62], sat: 1.0, con: 1.0, bri: 1.04 }),                             // Monday dusk at the family's door (7)
  froom: DAY({ indoor: true, exp: 1.12, sun: [0xfff0dc, 2.6, [0.5, 0.7, 0.6]], hemi: [0xeef0ff, 0x9a8e80, 1.2],
    env: [0xe8ecf8, 0xe6dfd4, 0x8a8278, 0.65], sat: 1.08 }),                                                 // a lit interior (the design part: the night bedroom is moonlit)
  fgold: WARM({ indoor: false, exp: 1.12, fog: [0xf0b888, 90, 460], sun: [0xffc48a, 3.0, [0.75, 0.22, -0.6]], hemi: [0xf2cdb0, 0x7a6458, 1.1],
    env: [0xf6cfa8, 0xe8b490, 0x6a5448, 0.6], sat: 1.1 }),                                                   // (kept: world18's gold18() reads it)
};
const MINE = new Set(Object.keys(LOOKS));
for (const L of Object.values(LOOKS)) L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2] };

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
export function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;                                    // module state (built in build())

export function build(E) {
  const { THREE, PI, v3, world, SET, setGround, place } = E;
  setGround(() => 0);
  for (const L of Object.values(LOOKS)) if (!L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  SET.MAP = {};
  ST = { E };
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });

  // ===================================================================================================== THE KIT (#12 library)
  buildKit(E, ST);
  ST.lantern = lanternKit(E, ST);
  SET.lantern = ST.lantern;
  ST.home = home;

  // ===================================================================================================== STUB SET (setup only)
  // SET.MAP.Stub (0, 0, 0) = Daniel's feet on the sidewalk. A daytime street along X: asphalt road z -1.5 .. -9.5 (8 m), concrete
  // sidewalks either side (+0.12 kerb), grass behind; lake / #15 houses on the far side, picket fences on the near lawn, a parked
  // #17 car. Every ground surface is textured (asphalt_col / concrete_col / grass_col). The sets part removes all of this.
  SET.MAP.Stub = v3(0, 0.12, 0);
  SET.gy = (x, z) => (Math.abs(z) < 1.3 || Math.abs(z + 11) < 1.3 ? 0.12 : 0);   // the stub ground (sidewalks + 0.12): cast15's GY reads it
  { const tl = new THREE.TextureLoader();
    const tex = (f, rx, ry) => { const t = tl.load(new URL(`../../textures/${f}`, import.meta.url).href); t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
    const slab = (name, w, d, h, x, z, map, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), M(col, { map }));
      m.position.set(x, h / 2, z); m.receiveShadow = true; m.name = name; world.add(m); return m; };
    const g = new THREE.Mesh(new THREE.CircleGeometry(90, 72), M(0xffffff, { map: tex('grass_col.jpg', 60, 60) }));
    g.rotation.x = -PI / 2; g.position.y = -0.002; g.receiveShadow = true; g.name = 'stub_grass'; world.add(g);
    slab('stub_road', 160, 8, 0.02, 0, -5.5, tex('cobble_col.jpg', 64, 3.2));
    slab('stub_walk_n', 160, 2.6, 0.12, 0, 0, tex('concrete_col.jpg', 64, 1));
    slab('stub_walk_s', 160, 2.6, 0.12, 0, -11, tex('concrete_col.jpg', 64, 1));
    const cot = ['t15_cottage_a', 't15_cottage_b', 't15_cottage_c', 't15_cottage_d'], lake = ['house_a', 'house_b', 'house_c', 'house_d'];
    for (let k = 0; k < 8; k++) { const x = -28 + k * 8; place(k % 2 ? cot[(k >> 1) % 4] : lake[(k >> 1) % 4], v3(x, 0, -19), 0, 1); }
    for (let k = 0; k < 6; k++) place('st_picket_fence', v3(-12 + k * 4.5, 0, 3.2), 0, 1);
    place('t17_car_a', v3(7.5, 0.02, -3.2), PI / 2, 1);
    place('nt_oak', v3(-5, 0, 6), 0.4, 1); place('nt_bush_round', v3(3.5, 0, 4.4), 0, 1); place('st_hydrant', v3(-2.5, 0.12, -0.9), 0, 1); }

  // ===================================================================================================== #22 SETS (sets part)
  // (none yet, docs/SETUP_22.md: THE LONG MAN (src/models/t22_longman.py -> assets/t22_longman.glb: ~25-30 m, thin blocky limbs,
  // matte black + faint blue rim, eyeless head, very long 3-joint fingers; walk / lean-down / window reach / grab / squeeze /
  // fingers-open / one-finger tap, all pure functions of t keyed on words), the STANDING BOARDS (straps + buckles, snapped, triple,
  // the Mayor's GOLD board, the dog board, hanging baby backpacks), THE CARVED STONE (AT NIGHT, IF YOU LIE, THE LONG MAN TAKES YOU +
  // the crooked white painted DOWN; scratched + moonlit variants), the family BEDROOM at night (two boards, the window + sill), the
  // TOWN SQUARE (#18-#21 street / houses / bakery + striped awning reused, the Mayor's stall + crate, the seven empty windows), the
  // baker's window, the friend's window + the CLEAR YOUR DESK box, ROOFTOPS from above, the awning landing, the BONFIRE of boards,
  // two real beds, the green fuzzy bread)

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
  // the world's albedo (NOT the cast) is desaturated toward the reference's pastel PBR world: call SET.desatWorld() again at the
  // end of build() after adding sets (materials already done are skipped). SET.desat[materialName] = k overrides per material
  // (the truck's pink, the red light, the yellow plug may want k 1: full colour).
  const DESAT = {}, DESAT_K = 0.88;
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined) return;
    const k = DESAT[m.name] ?? DESAT_K; m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  SET.desat = DESAT;
  SET.desatWorld = (skip = new Set()) => { const walk = o => { if (skip.has(o)) return; if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); for (const c of o.children) walk(c); }; walk(world); };
  fog17(E, ST);   // m17/fog17.js: SET.breath, SET.billboards (puff layers)
  SET.desatWorld();
}

// ===================================================================================================== CAST
// Every character uses the original round-eye faces. Daniel ALWAYS wears his glasses (glasses: true: drawn on EVERY face he has).
export function cast(E) {
  const { makeChar, CH, SET } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel: glasses on EVERY face, blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                   // Mia, 6-7, the little sister: the round-eye faces (yellow + pigtails: cast17)
  makeChar('mom', { av: 'av2_mom' });
  makeChar('dad', { av: 'av2_dad' });                      // Dad (brown beard + plaid shirt: cast17; half-shave / cap + apron: cast part)
  miaHair(E);   // r8 fix kept: no strands through her chest / arms in any pose that is not standing straight
  // Dad: no sou'wester, no satchel (av2_dad's outdoor accessories)
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) n.visible = false; });
  // extras: SET.crowd('x1', 'av_crowd_12') -> a character id (add [id, av] to EXTRAS first, or the av is not loaded)
  SET.crowd = (id, av) => { if (!CH[id]) makeChar(id, { av }); return id; };
  for (const [id, av] of EXTRAS) SET.crowd(id, av);
  cast21(E);
  fix22(E);    // s22: cast22.js wraps SET.reach2 / foldArms / sitOn / midSit / bend / backPush21 + adds stIn22, reachAt22, mix22, grabProp22, handOver22, groundSafe22 (docs/QA_22.md)
  // (the #21 layer kept for #22; a cast22 layer goes on top in the cast part) (#21 layer: Gary, bride, groom, birthday kid, Mom's cardigan, props, push poses) then (#20 layer, s21: its by-story-time defaults OFF) cast20.js: Kyle, the Mayor, kids, Daniel's hoodies, the role bodies, faces + poses; then the #19 cast layer (s20: its story-time dressing defaults OFF): cast19.js -> cast18.js (the #18 dressing, faces + poses) -> cast17.js (the #17 dressing + poses) -> cast15.js (gpa + baker, then cast14, then #15) <- cast14.js: cast12's castSetup (round faces, Mia 0.76, stances, helpers) + the #14 faces / brows / apron / props / poses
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

// after the cast (engine order: build, cast, lamp fx, boot). (s12 built the hands field here: not in s14.)
export function boot(E) {
  // (#17 kept) the sky dome (engine: a 500 sphere at the origin) follows the lens, so sets placed far from the origin (interiors,
  // the school) see the same sky in the same direction
  const { THREE, scene, camera } = E;
  const sky = scene.children.find(n => n.isMesh && n.geometry && n.geometry.type === 'SphereGeometry' && n.material && n.material.side === THREE.BackSide);
  // s22 (qa22 setup check): cast17 (in cast()) REPLACES the SET.gy that build() set for the stub street with its floor-list ground
  // (0 where no floor is registered): every helper that grounds feet with the default SET.gy put the cast 12 cm INTO the stub
  // sidewalks. Register the stub's ground meshes as floors (cast17 SET.addFloor: SET.gy raycasts them). The sets part: register
  // every walkable mesh the same way (SET.addFloor(mesh)) after cast, or the feet sink / float (src/qa22.js reports it).
  if (E.SET.addFloor) for (const n of ['stub_walk_n', 'stub_walk_s', 'stub_road', 'stub_grass']) { const m = E.world.getObjectByName(n); if (m) E.SET.addFloor(m); }
  if (E.SET.groundAuto22) E.SET.groundAuto22();   // s22: every ground-named world mesh pushed back (polygonOffset): no z-fighting with flush set pieces
  const prev = scene.onBeforeRender; scene.onBeforeRender = (...a) => { if (prev) prev(...a); if (sky) { sky.position.copy(camera.position); sky.updateMatrixWorld(true); } };
}

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  if (E.SET.qaReset22) E.SET.qaReset22();   // s22: the QA declarations of this frame (cast22.js)
  castReset21(E);   // cast21 -> cast20 -> cast19 -> cast18 -> cast17 (+ cast15 + cast14): props back in their pools, brows / apron to default
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  if (E.SET.lavaT) { E.SET.lavaReset(); E.SET.lavaT(t); }   // the lava (crater, cracks, river), bubbles and plume: pure functions of story time
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  for (const b of ST.breakables || []) b.snap(0);                 // kit12: breakable branches intact unless a shot snaps them
  E.SET.fogK = 1; E.SET.fogFlash = 0; ST.flash = 0;
  if (ST.fogReset) ST.fogReset();   // fog17: breath + puff layers cleared
  for (const id of [...(ST.sil || [])]) E.SET.silhouette(id, 0);
  for (const b of Object.values(ST.bracelets || {})) b.visible = false;
}

export function after(E, t, i) {
  castAfter21(E, t);   // cast20 after cast19 (Mia's hair / badge, Dad's hat / boots / ribbon, pajamas) after cast18 (Dad's look, frost, cap) after cast17: this frame's dressing switches; cast15 (+ cast14): Dad's apron skirt clear of his legs
  if (!ST) return;
  if (E.SET.townAfter) E.SET.townAfter(E, t, i);   // (village redo, town14v.js) the townsfolk + chimney smoke for this frame
  const { THREE } = E, L = E.curLook;
  const night = !!(L && L.night);
  // r8 night look: every bluish light an act adds (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores
  // it, so it never compounds); warm practicals (lanterns, windows, lava) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  if (L && L.noMoon) { E.moon.visible = false; E.stars.visible = false; }
  // the red sky dome (world14) on the looks that have redSky (the path, the summit)
  if (E.SET.redSky && L && L.redSky) { E.SET.redSky.visible = true; E.SET.redSky.material.opacity = L.redSky; }
  // SET.flash(k): a light flash for this frame (k 0..1): the sky fill jumps (reset() undoes it)
  if (ST.flash > 0) { const k = Math.min(1, ST.flash); E.hemi.intensity *= 1 + 2.2 * k; E.SET.fogFlash = k; }
  if (ST.fogAfter) ST.fogAfter(E, t, i);   // fog17: this frame's breath puffs (needs this frame's lens + staged cast)
  if (ST.fogFrame) ST.fogFrame(E);   // kit12: the fog layer follows the look (off for looks without a fog entry)
  // r8 image-based fill (the look's env; looks without one: none)
  if (L && L.env && MINE.has(E.curLookName)) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
}

// s22: after the engine's look pass (web/scene.js stage): the R6 head clamp + the arm-through-body net (cast22.js SET.postPose22)
export function postPose(E, t, i) { if (E.SET.postPose22) E.SET.postPose22(); }

// footsteps: placeholder (the sets part decides)
export function surface(p, E) {   // (s22 setup: the stub street; the sets part: the square's cobbles, sidewalks, the bedroom floor boards, rooftops)
  if (Math.abs(p.z + 5.5) < 4) return 'stone';
  return Math.abs(p.z) < 1.3 || Math.abs(p.z + 11) < 1.3 ? 'stone' : 'grass';
}
