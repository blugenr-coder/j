// "Mia's Guards" (s8) - the world and the cast (docs/shotlist.md §0.1 is the agreed map; docs/ASSETS.md the models).
// Loaded first; the engine calls build(E) once, cast(E) once, reset(E, t, i) every frame BEFORE the shot, after(E, t, i) after
// it, surface(p, E) for footsteps. ASSETS / RBX_ASSETS list every GLB the story uses (all of them exist in assets/).
//
// THE WORLD (world coordinates; every interior is far from the town and from each other, inside the sky sphere r 500):
//   town     the s7 aerial ring of recoloured houses round the origin (no claw props), cw_clock_tower, cw_school, lamps, trees.
//            Grass only inside x/z +-250 (never under an interior).
//   FRAMES.UP  (300, 0, 0)  gd_upstairs: hall x 0..16, z -2.2..2.2 (Daniel's door x 0, Mia's x 16, window centre x 7.2 in
//            the -Z wall), Daniel's room x -11..-0.2, Mia's x 16.2..27 (z -6..6), ceiling 5.5. A garden at y -4.6 below the
//            windows (houses across the street seen from upstairs), the ground floor as a plain block under the rooms.
//   FRAMES.LIV (420, 0, 0)  gd_living_room x -8..8, z -6.5..6.5 (front wall z +6.5 with two windows, lawn / street outside).
//   FRAMES.KIT (460, 0, 0)  cw_kitchen_room (WallFront hidden), the neighbour's kitchen.
// Local coordinates in every comment below are frame-local (UP / LIV / KIT).
//
// HANDLES ON E.SET (for the acts; each act keeps its own fallback):
//   SET.MAP            world Vector3 of every named spot (Spot_1..9, Throw_*, Land_*, MiaBedEdge, DanBedFoot, ..., LR SitL / SitR,
//                      StairFoot, KIT fridge / chair / pizza1..6 ...)
//   SET.upstairs / SET.living / SET.kitchen   the three set groups (SET.livingRoom, SET.kitchenRoom: the shells)
//   SET.couch, SET.coffeeTable, SET.tv, SET.fridge, SET.kChair, SET.kTable ...  furniture (stay put; HOME-restored every frame)
//   SET.danDoor        the hinge group of Daniel's door (node 'DanDoor'); SET.danDoorOpen(k): 0 closed .. 1 open (out into the
//                      hall, -90 deg). Default every frame: closed for lines < 19, open from 19 on (shotlist continuity).
//   SET.guards.<name>  the 12 gd_plush_* clones, children of world, HIDDEN every frame unless a shot shows them (o.visible = true,
//                      world position). SET.layGuards('path' | 'pile') puts them (and shows them) on Spot_1..9 / Mia's bed.
//   SET.nightlight(k)  Mia's crescent nightlight glow 0..1 (default 1 before line 17, 0 from 17: "died"); SET.setClock(h, m)
//                      (default 11:00). Both stand on Mia's nightstand from line 14 on (act 1 places its own copies).
//   SET.blanket        gd_blanket_drape on the fridge top (hidden by default).
//   THE BLACK FLOOR (ASSETS 5.2): three glossy Reflectors at y SET.WY = 0.05, one per set (up / liv / kit; the up one covers both
//   bedrooms and the hall, masked to the rooms). Default: ON whenever the current look is a night look (moonhall, dark, the
//   engine indoor / night...), else off. Per frame (call from the shot, every frame it applies):
//     SET.black(room, on)                    force a floor on / off ('up' | 'hall' | 'dan' | 'mia' -> 'up'; 'liv'; 'kit')
//     SET.floorFront(room, k, origin, dir)   the spread front: black only within k (0..1) of the room's extent from origin
//                                            (world Vector3); dir (optional [dx, dz]) makes it a straight front moving along dir
//     SET.ring(x, z, t0, k)                  a ring ripple at world x / z that started at story time t0 (0.6 u/s, fades in 2.5 s)
//     SET.bubbles(x, z, t0, dur, r)          a patch of rising bubbles (under a foot / a sinking thing only)
//     SET.float(o, t, ph, k)                 pool-toy bob added to o's current pose (+-0.02 u, +-6 deg)
//     SET.creep(o) -> c; c.set(y, h)         the black creep: o's materials turn black below world y (water y + h)
//     SET.floorLook({ amp, glint })          ripple amplitude / glint for this frame
//   LR stairs: their StairTread_k turn black glossy with the LR floor.
// LOOKS (story looks, r8: lifted readable moonlight + bright soft days, see the LOOKS block and docs/LOOK_R8.md): moonhall, dark,
// indoor, a1moonLR / a1moonKIT / a1memoryKIT / a1nightMR, sunset, a1sunset, evening, a1evening, a1sunsetLR / a1sunsetKIT, sunrise,
// a1sunrise, a1sunriseKIT, day, a1day, office. Their key light comes in through the window of the set the camera is in (hall window
// -Z, LR front windows +Z, kitchen window -Z); sunset lights every Window. A look's env (image-based fill) is set in after().
// r8 style switches (docs/ENGINE_R8.md §1). The project lens is fov 85 (three.js vertical, 9:16 = hFOV 54.5 deg), chosen on the lens
// test in docs/LENS_R8.md: 90-95 only for rooms / top-downs / crash close-ups with the faces inside the middle 60 % of the width,
// never above 95 (R6 blocks at the frame edge stretch). Add any other CAM field to THIS object (one export only).
export const CAM = { fov: 85 };
export const UP = [300, 0, 0], LIV = [420, 0, 0], KIT = [460, 0, 0];
export const HALL = UP, DANR = [294.4, 0, 0], MIAR = [321.6, 0, 0];   // (old placeholder names: the rooms are in UP now)
export const ASSETS = [
  // town
  'house_a', 'house_b', 'house_c', 'house_d', 'townhall', 'ho_shop', 'cw_clock_tower', 'cw_school', 'st_lamp_classic', 'st_picket_fence',
  'st_hedge', 'st_bench_park', 'nt_oak', 'nt_oak2', 'nt_birch', 'nt_pine_tall', 'nt_bush_round',
  // sets + furniture
  'gd_upstairs', 'gd_living_room', 'gd_couch', 'gd_coffee_table', 'gd_tv_stand', 'bed', 'nightstand', 'in_lamp_table', 'in_lamp_floor',
  'in_ceiling_lamp', 'in_wardrobe', 'in_toy_box', 'in_bookshelf_full', 'in_poster', 'in_rug', 'in_plant_pot', 'in_coat_rack', 'in_shoe_rack',
  'ho_slippers', 'door', 'cw_kitchen_room', 'cw_fridge', 'cw_kitchen_chair', 'bt2_kitchen_table', 'bt2_kitchen_counter',
  // story props (the acts place / animate them)
  ...['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'].map(n => 'gd_plush_' + n),
  'gd_pillow', 'gd_backpack_float', 'gd_sneaker', 'gd_nightlight', 'gd_alarm_clock', 'gd_rubber_duck', 'gd_toy_robot', 'gd_remote',
  'gd_pizza_box', 'gd_pickle_jar', 'gd_blanket_drape', 'gd_hands', 'gd_robe_skirt', 'shoe', 'cw_pizza_slice',
  'gd_duvet', 'gd_duvet_lap'];   // FIX r8: Mia's duvet (src/models/gd_duvet.py), on SET.miaBed
// Daniel = av2_daniel (glasses: true), Mia = av2_sophie (+ the hair face-window fix), Mom / Dad = av2_mom / av2_dad, the neighbour
// = av_crowd_10 (beard, bushy hair) in a terry bathrobe (gd_robe_skirt + code shells), av_crowd_31 = the kid on the kitchen chair.
export const RBX_ASSETS = ['av2_daniel', 'av2_sophie', 'av2_mom', 'av2_dad', 'av_crowd_10', 'av_crowd_31'];
export const GUARDS = ['duck', 'frog', 'bunny', 'bear', 'elephant', 'penguin', 'lion', 'unicorn', 'puppy', 'cat', 'turtle', 'owl'];
export const PATH = GUARDS.slice(0, 9);   // Spot_1..9 in this order
// the black water: a near-black body, a glossy mirror that is weak head-on (Fmin) and strong at grazing angles (Fmax). r8: Fmin
// 0.55 -> 0.16, so the lifted moonlit rooms do not lift the water: it still reads black and glossy (docs/LOOK_R8.md).
const BLACK = { deep: 0x05070b, shallow: 0x0a0d14, foam: 0x2a3040, glint: 2.5, fmin: 0.16, fmax: 0.9 };
// sun[2] = the key's direction (toward the light) when the camera is in the UPSTAIRS (hall window, -Z); after() mirrors it to +Z
// in the living room (front windows). The town uses it as given (the sunset looks in the town: the engine's SUN_DUSK).
//
// r8 LOOKS (docs/LOOK_R8.md; STYLE_REF8 §2.3). The reference is bright, soft and desaturated (median Y 137, p2 38, S 0.25, a* +3, no
// vignette); #8 is mostly a night story, so: a lifted, readable moonlight (mean Y >= 65, p2 >= 7) with the black water kept black,
// and bright, soft, near-neutral day / evening interiors (Y 120-150, p2 >= 25). Each look: AgX exposure (exp), a hemisphere fill,
// an image-based fill (env: [sky, horizon, ground, intensity], built in build()), the key through the set's window (sun), the 2D
// grade (sat / con / bri: no sepia, no split tone, no vignette) and a bloom threshold that only lets real highlights glow
// (bloom [b, c] = brightness / contrast of the bright-pass; its strength is POST.bloom 0.28). Every act uses these names; act1 /
// act3's own fallback looks (addLook / lk) only apply when sets.js has none of that name.
const BLOOM_R8 = [0.52, 4.0, 0.28];
// FIX r8 (night look): softer, less blue moonlight and +15 % exposure (the user: "dark shots"; night b* was -12 median, the reference
// night is a pale grey-blue). hemi / key / env move toward a neutral moon grey; the acts' own blue fills are softened in after().
const NIGHT = o => ({ sky: 'night', fog: [0x000000, 200, 600], night: true, indoor: true, water: 0xb0bccc, waterLook: BLACK,
  hemi: [0xa2aecb, 0x4e4c56, 1.12], sun: [0xd2d9ec, 2.9, [-0.12, 1.0, -0.8]], exp: 1.28, env: [0xa4b0cc, 0x5c6476, 0x28292e, 0.52],
  sat: 0.95, con: 0.97, bri: 1.03, bloom: BLOOM_R8, ...o });
const WARM = o => ({ sky: 'dusk', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x7a7080,
  hemi: [0xc0d8f8, 0x7a746e, 1.0], sun: [0xffe8d8, 2.6, [0.25, 0.21, -1]], exp: 1.1, env: [0xc4d6f2, 0xd0ccc6, 0x62605a, 0.5],
  sat: 0.92, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
const DAY = o => ({ sky: 'day', fog: [0x000000, 200, 600], night: false, indoor: true, water: 0x8fa3a8,
  hemi: [0xe6eeff, 0x9a8e80, 1.0], sun: [0xfff2e2, 2.8, [0.4, 0.75, -1]], exp: 0.96, env: [0xdfe8ff, 0xe4e0da, 0x86807a, 0.55],
  sat: 1.05, con: 0.98, bri: 1.02, bloom: BLOOM_R8, ...o });
export const LOOKS = {
  // night (moonlight through the window; the black water on)
  moonhall: NIGHT({}),
  dark: NIGHT({ hemi: [0x96a4c6, 0x44424c, 0.98], sun: [0xc6d0ea, 2.1, [-0.12, 1.0, -0.8]], env: [0x96a4c6, 0x4e566a, 0x222328, 0.44] }),  // after the nightlight dies
  indoor: NIGHT({}),                                                     // (engine fallback name)
  a1moonLR: NIGHT({ sun: [0xd2d9ec, 2.5, [0.35, 1.0, 1]] }),             // living room (front windows +Z)
  a1moonKIT: NIGHT({ sun: [0xd2d9ec, 2.6, [0.25, 1.0, -1]] }),           // the neighbour's kitchen (window -Z)
  a1memoryKIT: NIGHT({ sun: [0xd2d9ec, 2.4, [0.25, 1.0, -1]] }),
  a1nightMR: NIGHT({ sun: [0xc6d0ea, 2.0, [1, 1.1, 0.35]] }),           // Mia's room (her window)
  // evening / sunset (warm key, near-neutral fill: a* within +-4 where the set allows it)
  sunset: WARM({ fog: [0x7a4a50, 70, 340], sun: [0xffdcc0, 2.6, [0.3, 0.2, -1]], amb: 'dusk', indoor: false }),
  a1sunset: WARM({ fog: [0x7a4a50, 70, 320], sun: [0xffdcc0, 2.8, [0.3, 0.2, -1]], exp: 1.25, indoor: false }),   // the town (key = SUN_DUSK there)
  evening: WARM({}),
  a1evening: WARM({ sun: [0xffe8d8, 2.7, [0.55, 0.24, -1]] }),
  a1sunsetLR: WARM({ sun: [0xffdcc0, 2.8, [0.55, 0.22, 1]] }),
  a1sunsetKIT: WARM({ sun: [0xffdcc0, 2.7, [0.4, 0.25, -1]] }),
  // morning (sunrise: a soft low key; day / office: bright, soft daylight)
  sunrise: WARM({ sky: 'dawn', water: 0x8fa3a8, sun: [0xffe8d4, 2.7, [-0.6, 0.2, -1]] }),
  a1sunrise: WARM({ sky: 'dawn', water: 0x8fa3a8, sun: [0xffe8d4, 2.7, [-0.6, 0.2, -1]] }),
  a1sunriseKIT: WARM({ sky: 'dawn', water: 0x8fa3a8, sun: [0xffe8d4, 2.7, [0.6, 0.22, -1]] }),
  day: DAY({ fog: [0xeccaa0, 60, 290], indoor: false }),
  a1day: DAY({}),
  office: DAY({}),
};
const MINE = new Set(Object.keys(LOOKS));
const KEYDIR = {};   // look name -> its key direction array (kept: after() rebuilds sun[2] per set)
for (const [k, L] of Object.entries(LOOKS)) { KEYDIR[k] = L.sun[2].slice(); L.sun[2] = { x: L.sun[2][0], y: L.sun[2][1], z: L.sun[2][2] }; }

const HOME = [];                                  // props reset() puts back every frame (pose + visibility)
function home(o, vis) { if (!o) return o; HOME.push({ o, parent: o.parent, p: o.position.clone(), q: o.quaternion.clone(), s: o.scale.clone(), v: vis ?? o.visible }); return o; }
let ST = null;                                    // module state (built in build())

// ===================================================================================================== the black floor shader
const BF_VS = /* glsl */`
  uniform mat4 textureMatrix; varying vec4 vUv; varying vec3 vWorld;
  #include <common>
  #include <fog_pars_vertex>
  #include <logdepthbuf_pars_vertex>
  void main() { vUv = textureMatrix * vec4(position, 1.0); vWorld = (modelMatrix * vec4(position, 1.0)).xyz;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;
    #include <logdepthbuf_vertex>
    #include <fog_vertex>
  }`;
const BF_FS = /* glsl */`
  uniform vec3 color; uniform sampler2D tDiffuse;
  uniform float uTime, uWave, uAmp, uGlint, uFmin, uFmax, uMask, uPatchK;
  uniform vec3 uDeep, uShallow, uLightDir, uLightCol, uPatchCol;
  uniform vec4 uRings[8]; uniform vec4 uFront; uniform vec2 uFD, uOrg; uniform vec4 uPatch;
  varying vec4 vUv; varying vec3 vWorld;
  #include <common>
  #include <fog_pars_fragment>
  #include <logdepthbuf_pars_fragment>
  vec2 wv(vec2 p, vec2 d, float k, float w, float a) { return d * (a * k * cos(dot(p, d) * k + uWave * w)); }
  float hs(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float vn(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hs(i), hs(i + vec2(1.0, 0.0)), f.x), mix(hs(i + vec2(0.0, 1.0)), hs(i + 1.0), f.x), f.y); }
  void main() {
    #include <logdepthbuf_fragment>
    vec2 p = vWorld.xz, l = p - uOrg;
    // the upstairs body: the hall strip (|z| < 2.25) plus both bedrooms (x < -0.15, x > 16.15); nothing under the outer hall walls
    if (uMask > 0.5 && l.x > -0.15 && l.x < 16.15 && abs(l.y) > 2.25) discard;
    float fr = uFront.w > 0.5 ? dot(p - uFront.xy, uFD) : length(p - uFront.xy);
    if (fr > uFront.z) discard;
    vec2 q = p + 0.6 * vec2(sin(p.y * 0.31 + uWave * 0.2), sin(p.x * 0.27 - uWave * 0.17));
    vec2 g = uAmp * (wv(q, vec2(0.958, 0.287), 0.7, 0.5, 0.05) + wv(q, vec2(-0.371, 0.928), 1.1, -0.6, 0.035) + wv(q, vec2(0.753, -0.659), 1.9, 0.8, 0.018)
           + wv(q, vec2(-0.981, -0.196), 3.3, 1.0, 0.008));
    for (int k = 0; k < 8; k++) { vec4 R = uRings[k]; float a = uTime - R.z; if (R.w <= 0.0 || a < 0.0 || a > 2.5) continue;
      vec2 dv = p - R.xy; float r = length(dv) + 1e-4, rad = 0.06 + 0.6 * a, x = r - rad;
      float env = exp(-x * x / 0.006) * (1.0 - a / 2.5) * R.w; g += (dv / r) * env * 0.55 * sin(x * 60.0); }
    vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
    vec4 uv = vUv; uv.xy += n.xz * 0.05 * uv.w;
    vec3 refl = texture2DProj(tDiffuse, uv).rgb * color;
    vec3 V = normalize(cameraPosition - vWorld);
    float cosT = clamp(dot(V, n), 0.0, 1.0);
    float F = mix(uFmin, uFmax, pow(1.0 - cosT, 3.0));
    // the moonlit patch under the window (soft box): a faint cool sheen and stronger glints
    vec2 pd = abs(p - uPatch.xy) / max(uPatch.zw, vec2(0.01));
    float pk = uPatchK * (1.0 - smoothstep(0.7, 1.15, max(pd.x, pd.y)));
    vec3 body = uDeep + uShallow * 0.6 * vn(p * 0.6 + uWave * 0.05) + uPatchCol * pk * 0.035;
    vec3 col = mix(body, refl, F);
    vec3 Hv = normalize(uLightDir + V); float nh = max(dot(n, Hv), 0.0);
    float tw = vn(p * 3.0 + uWave * vec2(0.35, -0.25));
    // FIX r8: the moon's specular glint is only strong in the window's light patch; elsewhere (inside the bedrooms, under the beds) the
    // moon is behind the walls, and the full glint made a blown white blob on the water at a low lens (L36 under her bed)
    col += uLightCol * uGlint * (0.05 + 2.95 * pk) * (pow(nh, 900.0) * 4.0 + pow(nh, 160.0) * 0.06) * (0.3 + 1.7 * tw * tw);
    float lip = smoothstep(0.18, 0.0, uFront.z - fr) * step(uFront.z, 900.0);
    col += vec3(0.5, 0.55, 0.65) * lip * 0.35;
    gl_FragColor = vec4(col, 1.0);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    #include <fog_fragment>
  }`;

export function build(E) {
  const { THREE, PI, v3, world, place, P, FRAMES, SET, setGround, tex, canvasTex, Reflector, hookReflector, SUN_DUSK } = E;
  setGround(() => 0);
  for (const [k, L] of Object.entries(LOOKS)) if (!L.sun[2].isVector3) L.sun[2] = v3(L.sun[2].x, L.sun[2].y, L.sun[2].z);
  KEYDIR.sunsetTown = [SUN_DUSK.x, SUN_DUSK.y, SUN_DUSK.z];
  const MAP = SET.MAP = {};
  FRAMES.UP = v3(...UP); FRAMES.LIV = v3(...LIV); FRAMES.KIT = v3(...KIT);
  FRAMES.HALL = FRAMES.UP; FRAMES.DANR = v3(...DANR); FRAMES.MIAR = v3(...MIAR);
  ST = { E, rings: [], bub: [], floorO: {}, frontO: {}, flo: {}, creeps: [] };
  const grp = (name, pos, parent = world) => { const g = new THREE.Group(); g.name = name; g.position.copy(pos); parent.add(g); return g; };
  const at = (parent, n, x, y, z, ry = 0, s = 1, rc = null, o = {}) => (E.G[n] ? home(place(n, v3(x, y, z), ry, s, rc, { parent, clone: !!rc, shadow: true, ...o })) : null);
  const wpos = (o, n) => { const e = o && o.getObjectByName(n); if (!e) return null; e.updateWorldMatrix(true, false); return e.getWorldPosition(v3(0, 0, 0)); };
  const plain = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const flat = (w, d, x, y, z, m, parent = world) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, d), m); s.rotation.x = -PI / 2; s.position.set(x, y, z); s.receiveShadow = true; parent.add(s); return s; };
  const grassM = (rx, ry, c = 0x88a068) => new THREE.MeshStandardMaterial({ map: tex('../textures/grass_col.jpg', rx, ry), color: c, roughness: 1 });
  const PAL = [ // house recolours (s7): Wall, Shutter, DoorPaint, Roof
    { Wall: 0xf2e2c4, Shutter: 0x2f5a46, DoorPaint: 0x8a2a24, Roof: 0x6a4a3a }, { Wall: 0xc9dcd8, Shutter: 0x24405c, DoorPaint: 0xd8a030, Roof: 0x4a4a52 },
    { Wall: 0xf0c8b0, Shutter: 0x5a2a2a, DoorPaint: 0x2a5a3a, Roof: 0x5a3a30 }, { Wall: 0xe8e0a8, Shutter: 0x4a6a2a, DoorPaint: 0x2a3a6a, Roof: 0x6a5040 },
    { Wall: 0xd8c8e0, Shutter: 0x3a2a5a, DoorPaint: 0xb04030, Roof: 0x3e3e48 }, { Wall: 0xf4f0e6, Shutter: 0x8a3020, DoorPaint: 0x1f4f6f, Roof: 0x5e4436 },
    { Wall: 0xb8d0b0, Shutter: 0x6a4020, DoorPaint: 0xe0c060, Roof: 0x50463e }];
  const HM = ['house_a', 'house_c', 'house_b', 'house_d'];
  const house = (m, x, y, z, ry, pk, parent = world, shadow = true) => place(m, v3(x, y, z), ry, 1, PAL[pk % 7], { clone: true, shadow, parent });

  // ===================================================================================================== TOWN (line 0a)
  {
    const grass = flat(500, 500, 0, -0.015, 0, grassM(84, 84));   // x / z +-250 only: never under an interior (x >= 288)
    const cob = new THREE.Mesh(new THREE.CircleGeometry(33, 96), new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 59, 59), color: 0xc8c0b4, roughness: 0.95 }));
    cob.rotation.x = -PI / 2; cob.position.y = 0.004; cob.receiveShadow = true; world.add(cob);
    const sett = new THREE.MeshStandardMaterial({ map: tex('../textures/cobble_col.jpg', 40, 40), color: 0x8a8278, roughness: 0.95 });
    for (const [r0, r1] of [[6.6, 7.3], [11.6, 12.2], [17.2, 17.8]]) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 128, 1), sett); m.rotation.x = -PI / 2; m.position.y = 0.006; m.receiveShadow = true; world.add(m); }
    // the middle of the square: a round green with an old oak, benches and a flower ring (no fountain in this town)
    const green = new THREE.Mesh(new THREE.CircleGeometry(6.6, 64), grassM(6, 6, 0x7a9a5a)); green.rotation.x = -PI / 2; green.position.y = 0.012; green.receiveShadow = true; world.add(green);
    P('nt_oak', 0, 0, 0.4, 1.25, { shadow: true }); for (const a of [0.4, 1.97, 3.54, 5.11]) P('st_bench_park', Math.sin(a) * 4.6, Math.cos(a) * 4.6, a + PI, 1);
    for (let k = 0; k < 14; k++) { const a = k / 14 * 2 * PI; P('nt_bush_round', Math.sin(a) * 6.0, Math.cos(a) * 6.0, a, 0.55); }
    const asphalt = new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 2, 40), color: 0x9a9690, roughness: 0.95 });
    const walk = new THREE.MeshStandardMaterial({ map: tex('../textures/concrete_col.jpg', 1, 30), color: 0xd0c8bc, roughness: 0.92 });
    const strip = (w, l, x, z, ry, m, y = 0.005) => { const s = new THREE.Mesh(new THREE.PlaneGeometry(w, l), m); s.rotation.set(-PI / 2, 0, ry); s.position.set(x, y, z); s.receiveShadow = true; world.add(s); return s; };
    strip(6, 70, 0, 61, 0, asphalt); strip(2, 66, -4, 63, 0, walk, 0.007); strip(2, 66, 4, 63, 0, walk, 0.007);
    strip(6, 80, -72, 0, PI / 2, asphalt); strip(6, 80, 72, 0, PI / 2, asphalt); strip(6, 70, 0, -68, 0, asphalt);
    const ringFace = (x, z) => Math.atan2(-x, -z);
    const RING = [['house_a', 1.95, 25.5, 0], ['house_c', 1.42, 25, 1], ['house_b', 0.94, 25.5, 2], ['house_d', 0.48, 26, 3], ['house_c', -0.49, 26, 4], ['house_a', -0.98, 25.5, 5],
      ['house_b', -1.55, 25.5, 6], ['house_d', -2.1, 26, 2]];
    SET.ringHouses = RING.map(([m, a, R, pk]) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; return house(m, x, 0, z, ringFace(x, z), pk); });
    P('townhall', 18, -26, ringFace(18, -26), 1.25, { shadow: true });
    for (const [x, z, rc] of [[-4.9, -25.5, { PaintGreen: 0x7a2a3a }], [8.6, -24.8, { PaintGreen: 0x2a4a6a }]]) P('ho_shop', x, z, ringFace(x, z), 1, { rc, clone: true, shadow: true });
    if (E.G.cw_clock_tower) SET.tower = P('cw_clock_tower', 2, -30, ringFace(2, -30), 1, { shadow: true });
    if (E.G.cw_school) SET.school = P('cw_school', -24.5, -24.5, PI / 4, 1, { shadow: true });
    for (let k = 0; k < 8; k++) { const a = (k / 8) * PI * 2 + 0.39, x = Math.sin(a) * 10.5, z = Math.cos(a) * 10.5; P('st_lamp_classic', x, z, ringFace(x, z) + PI, 1); }
    const sh = (m, x, z, ry, pk) => house(m, x, 0, z, ry, pk);
    sh('house_d', -11, 51, PI / 2, 5); sh('house_b', 18, 42, -PI / 2, 2); sh('house_a', -11, 33, PI / 2, 1); sh('house_c', -11, 69, PI / 2, 3);
    sh('house_a', 18, 60, -PI / 2, 4); sh('house_c', 18, 78, -PI / 2, 0); sh('house_b', -11, 87, PI / 2, 6);
    for (let z = 30; z <= 92; z += 6.4) { P('st_picket_fence', -5.2, z, PI / 2, 1); P('st_picket_fence', 7.6, z + 2.2, PI / 2, 1); }
    P('st_lamp_classic', 5.4, 44, -PI / 2, 1); P('st_lamp_classic', -5.4, 60, PI / 2, 1); P('st_lamp_classic', 5.4, 76, -PI / 2, 1);
    const far = [];
    for (let k = 0; k < 16; k++) { const a = k / 16 * 2 * PI + 0.2; if (Math.abs(Math.sin(a / 2)) < 0.12) continue; far.push([a, 46 + (k % 3) * 2]); }
    for (let k = 0; k < 24; k++) { const a = k / 24 * 2 * PI + 0.05; if (Math.abs(Math.sin(a / 2)) < 0.08) continue; far.push([a, 70 + (k % 2) * 3]); }
    far.forEach(([a, R], k) => { const x = Math.sin(a) * R, z = Math.cos(a) * R; house(HM[k % 4], x, 0, z, ringFace(x, z), k, world, false); });
    for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI + 0.11, R = 36 + (k % 4) * 9; const x = Math.sin(a) * R, z = Math.cos(a) * R; if (Math.abs(x) < 6 && z > 0) continue;
      P(['nt_oak', 'nt_pine_tall', 'nt_oak2', 'nt_birch'][k % 4], x, z, k * 1.3, 0.8 + (k % 3) * 0.1, { shadow: false }); }
  }

  // ===================================================================================================== UPSTAIRS (FRAMES.UP)
  const UPG = SET.upstairs = grp('Upstairs', FRAMES.UP);
  const U = (x, y, z) => v3(UP[0] + x, UP[1] + y, UP[2] + z);
  SET.upstairsRoom = place('gd_upstairs', v3(0, 0, 0), 0, 1, null, { parent: UPG, shadow: true });
  const sconceMats = [];
  SET.upstairsRoom.traverse(n => { if (n.isMesh) { if (n.material.name === 'GlowSconce') { n.material = n.material.clone(); sconceMats.push(n.material); n.material.userData.k = n.material.emissiveIntensity; }
    if (n.material.name === 'HallRunnerRug') n.receiveShadow = true; } });
  ST.sconceMats = sconceMats;
  for (const n of ['Spot_1', 'Spot_2', 'Spot_3', 'Spot_4', 'Spot_5', 'Spot_6', 'Spot_7', 'Spot_8', 'Spot_9', 'Throw_Pillow', 'Throw_Pack', 'Throw_Shoe1', 'Throw_Shoe2',
    'Land_Duck', 'Land_Bunny', 'Land_Frog', 'Land_Bear', 'MiaBedEdge', 'DanBedFoot', 'MiaBedFoot', 'DoorHinge_Dan', 'DoorHinge_Mia', 'FloorWater_Hall', 'FloorWater_Dan',
    'FloorWater_Mia', 'MoonPatch', 'Pendant', 'HallWindowCentre', 'DanWindow', 'MiaWindow', 'SconceA', 'SconceB']) { const p = wpos(SET.upstairsRoom, n); if (p) MAP[n] = p; }
  // Daniel's room (x -11 .. -0.2): bed foot at the doorway, nightstand + lamp at the head (-Z side), shelf, wardrobe, poster, rug
  SET.danBed = at(UPG, 'bed', -2.3, 0, 0, PI / 2, 1, { Blanket: 0x2a4470, Sheet: 0xe8eef8, Pillow: 0xf0f4ff, StarYellow: 0x6a8ac8, BedWood: 0x8a5a34 });
  SET.danStand = at(UPG, 'nightstand', -4.85, 0, -2.05, 0, 1);
  SET.danLamp = at(UPG, 'in_lamp_table', -4.45, 1.0, -2.25, 0, 1);
  at(UPG, 'in_bookshelf_full', -7.6, 0, -5.72, 0, 1); at(UPG, 'in_bookshelf_full', -9.2, 0, -5.72, 0, 1, { Book0: 0x3a6ab0, Book3: 0xc04030 });
  at(UPG, 'in_wardrobe', -10.5, 0, 4.0, PI / 2, 1);
  at(UPG, 'in_poster', -2.6, 3.0, -5.99, 0, 1.4); at(UPG, 'in_poster', -6.2, 3.1, 5.99, PI, 1.2, { PosterArt: 0xa0c8ff });
  at(UPG, 'in_rug', -5.6, 0.004, 2.4, 0.1, 1.1, { RugWool: 0x3a5a8a });
  at(UPG, 'in_toy_box', -8.2, 0, 4.9, PI, 0.9, { ToyPaint: 0x2a5a9a });
  // Mia's room (x 16.2 .. 27): bed right inside the door (foot x 16.3), nightstand with the nightlight + clock, wardrobe, toy box
  SET.miaBed = at(UPG, 'bed', 18.3, 0, 0, -PI / 2, 1, { Blanket: 0xf08ab0, Sheet: 0xffffff, Pillow: 0xfff0f6, BedWood: 0xf4e8ee, StarYellow: 0xffd860 });
  // FIX r8: Mia's duvet. The `bed` asset's own 'Duvet' sheet (thin, flat, clipped at the foot) and its 'SheetCuff' are hidden on
  // her bed; gd_duvet ('made': puffy, top ~1.0, turned down at the pillow) / gd_duvet_lap (folded to her waist, a hump over her legs;
  // she sits on the sheet at 0.87) take the bed's exact transform. SET.miaDuvet(mode) picks one for the frame: 'made' (default),
  // 'lap', 'off'. reset() puts it back to 'made' every frame, so an act calls it in its shot when it wants the lap.
  if (SET.miaBed) SET.miaBed.traverse(n => { if (n.isMesh && /^(Duvet|SheetCuff)/.test(n.name)) { n.visible = false; HOME.push({ o: n, parent: n.parent, p: n.position.clone(), q: n.quaternion.clone(), s: n.scale.clone(), v: false }); } });
  ST.duvets = { made: at(UPG, 'gd_duvet', 18.3, 0, 0, -PI / 2, 1), lap: at(UPG, 'gd_duvet_lap', 18.3, 0, 0, -PI / 2, 1) };
  for (const d of Object.values(ST.duvets)) if (d) d.traverse(n => { if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } });
  if (ST.duvets.lap) HOME[HOME.length - 1].v = false;
  SET.miaDuvet = mode => { for (const [k, d] of Object.entries(ST.duvets)) if (d) d.visible = k === mode; };
  { const t = ST.duvets.made && ST.duvets.made.getObjectByName('Top'); if (t) { t.updateWorldMatrix(true, false); MAP.MiaDuvetTop = t.getWorldPosition(v3(0, 0, 0)); } }
  SET.miaStand = at(UPG, 'nightstand', 19.7, 0, -2.0, 0, 1, { Wood: 0xf6eef2, DarkWood: 0xe8d8e0 });
  at(UPG, 'in_wardrobe', 25.2, 0, -5.55, 0, 1, { WardrobeWood: 0xf6e6ee }); at(UPG, 'in_toy_box', 22.4, 0, -5.3, 0.1, 1);
  at(UPG, 'in_poster', 22.6, 3.2, 5.99, PI, 1.3, { PosterArt: 0xffc0d8 }); at(UPG, 'in_rug', 21.6, 0.004, 2.6, -0.1, 1, { RugWool: 0xe890b0 });
  SET.slippers = at(UPG, 'ho_slippers', 17.4, 0, 2.0, 0.5, 1);
  at(UPG, 'in_bookshelf_full', 26.55, 0, 3.6, -PI / 2, 0.85, { Book1: 0xf080b0, Book4: 0xffd060 });
  // Mia's nightstand props (top y 1.0), facing her pillow (19.6, 1.35, 0.2)
  ST.nl = SET.nightlightObj = at(UPG, 'gd_nightlight', 19.55, 1.0, -2.05, -0.1, 1);
  ST.clock = SET.clockObj = at(UPG, 'gd_alarm_clock', 19.95, 1.0, -1.85, -0.15, 1);
  if (ST.nl) { ST.nl.traverse(n => { if (n.isMesh && n.material.name === 'NightGlow') { n.material = n.material.clone(); ST.nlMat = n.material; } }); }
  ST.nlLight = new THREE.PointLight(0xffd890, 0, 5.5, 2); ST.nlLight.position.copy(U(19.5, 1.25, -1.8)); world.add(ST.nlLight);
  ST.hands = ST.clock ? { h: ST.clock.getObjectByName('HourHand'), m: ST.clock.getObjectByName('MinuteHand') } : {};
  SET.setClock = (h, m) => { if (ST.hands.h) ST.hands.h.rotation.set(0, 0, -((h % 12) + m / 60) / 12 * 2 * PI); if (ST.hands.m) ST.hands.m.rotation.set(0, 0, -m / 60 * 2 * PI); };
  SET.nightlight = k => { ST.nlK = k; };
  // Daniel's bedside lamp: a real warm light at night (16-38: his door's warm spill), the engine's lamp halo on its glass
  ST.danLampLight = new THREE.PointLight(0xffc890, 0, 10, 2); ST.danLampLight.position.copy(U(-4.45, 1.75, -2.25)); world.add(ST.danLampLight);
  // the hall pendant (switched off all night: its glass is not a glow, no halo)
  SET.pendant = at(UPG, 'in_ceiling_lamp', 8.0, 5.5, 0, 0, 1);
  if (SET.pendant) SET.pendant.traverse(n => { if (n.isMesh && n.material.name === 'LampGlass') { n.material = n.material.clone(); n.material.name = 'PendantShade'; n.material.emissive && n.material.emissive.set(0x000000); } });
  // sconce lights (evening / sunset only)
  ST.sconceL = ['SconceA', 'SconceB'].map(n => { const l = new THREE.PointLight(0xffd8b4, 0, 7, 2); /* r8: less orange */ if (MAP[n]) l.position.copy(MAP[n]); world.add(l); return l; });
  // Daniel's door: a hinge group at DoorHinge_Dan (0, 0, 0.9), the leaf along -Z when closed; opens out into the hall (+X)
  {
    const hinge = new THREE.Group(); hinge.name = 'DanDoor'; hinge.position.set(0, 0, 0.9); UPG.add(hinge);
    const d = E.G.door ? place('door', v3(-0.07, 1.4 * 3.0 / 2.8, -0.9), PI / 2, 1, { Door: 0x2e4a78, DoorPanel: 0x3a5a8a }, { parent: hinge, clone: true, shadow: true }) : null;
    if (d) d.scale.set(1.8 / 1.51, 3.0 / 2.8, 0.7);
    SET.danDoor = hinge; SET.danDoorOpen = k => { hinge.rotation.y = -PI / 2 * Math.max(-0.05, Math.min(1.05, k)); ST.doorSet = true; };
    // Mia's door: always open, folded flat against the hall face of her end wall (x 16), from her doorway (z 0.92) to z 2.17
    SET.miaDoor = E.G.door ? home(place('door', v3(15.93, 1.4 * 3.0 / 2.8, 1.55), -PI / 2, 1, { Door: 0xf4d0dc, DoorPanel: 0xffe0ea }, { parent: UPG, clone: true, shadow: true })) : null;
    if (SET.miaDoor) { SET.miaDoor.scale.set(1.2 / 1.51, 3.0 / 2.8, 0.6); HOME[HOME.length - 1].s.copy(SET.miaDoor.scale); }
  }
  // outside the upstairs: the ground floor as a plain block under the rooms, a garden 4.6 below the windows, houses across
  {
    const og = grp('UpOutside', FRAMES.UP);
    const base = new THREE.Mesh(new THREE.BoxGeometry(38.6, 4.4, 12.6), plain(0xd8d0c4)); base.position.set(8, -2.5, 0); base.receiveShadow = true; og.add(base);
    flat(160, 140, 8, -4.6, 0, grassM(30, 28, 0x7a9660), og);
    const road = new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 20, 1), color: 0x8a8680, roughness: 0.95 });
    flat(120, 7, 8, -4.57, -15, road, og); flat(7, 90, -24, -4.575, 0, road, og); flat(7, 90, 40, -4.575, 0, road, og);
    const Y = -4.6;
    [[-2, -26, 0], [12, -25, 1], [26, -26.5, 2], [-16, -25, 3]].forEach(([x, z, k]) => house(HM[k], x, Y, z, 0, k + 2, og));      // across the street (hall window)
    [[-36, -8, 0], [-36, 8, 1]].forEach(([x, z, k]) => house(HM[k + 1], x, Y, z, PI / 2, k + 4, og));                                 // beyond Daniel's window
    [[52, -6, 2], [52, 10, 3]].forEach(([x, z, k]) => house(HM[k], x, Y, z, -PI / 2, k, og));                                       // beyond Mia's window
    for (const [n, x, z, s] of [['nt_oak', 4, -10, 1.1], ['nt_birch', 15, -9.5, 1], ['nt_pine_tall', -6, -11, 1], ['nt_oak2', 22, -11, 1], ['nt_oak', -18, 4, 1], ['nt_birch', 34, -2, 1], ['nt_oak2', -20, -12, 1]])
      place(n, v3(x, Y, z), x * 0.7, s, null, { parent: og, shadow: false });
    for (const x of [-10, 6, 22]) place('st_lamp_classic', v3(x, Y, -11.6), 0, 1, null, { parent: og });
    for (let x = -12; x < 30; x += 6.4) place('st_picket_fence', v3(x, Y, -8.2), 0, 1, null, { parent: og });
  }
  // the moon / sun shaft through the hall window (an additive prism from the opening to its floor patch; tinted per look)
  {
    const geo = new THREE.BufferGeometry(), pos = [], col = [];
    ST.shaftGeo = geo; ST.shaftPos = pos;
    const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false });
    for (let k = 0; k < 4 * 6; k++) { pos.push(0, 0, 0); col.push(1, 1, 1); }
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    ST.shaft = new THREE.Mesh(geo, m); ST.shaft.frustumCulled = false; ST.shaft.userData.noRefl = true; ST.shaft.renderOrder = 6; E.tagged.push(ST.shaft); world.add(ST.shaft);
  }
  // the guards (12 clones, children of world, hidden unless a shot shows them)
  SET.guards = {};
  for (const n of GUARDS) { const nm = 'gd_plush_' + n; if (!E.G[nm]) continue; const o = place(nm, v3(0, -40, 0), 0, 1, null, { shadow: true }); o.name = 'Guard_' + n; SET.guards[n] = home(o, false); }
  const DUVET = 1.03;
  const PILE = { // Mia's bed pile (UP local; the -Z half of her bed: lenses to her face stay clear)
    elephant: [17.3, DUVET, -0.6, 0.4], penguin: [17.8, DUVET, -1.0, -0.9], lion: [18.3, DUVET, -0.5, 2.2], unicorn: [18.8, DUVET, -1.0, 0.8],
    puppy: [19.2, DUVET, -0.45, -0.3], cat: [17.0, DUVET, -1.05, 1.4], turtle: [18.0, DUVET, -0.2, 3.0], owl: [19.5, DUVET, -1.05, -0.6],
    bear: [18.55, DUVET + 0.05, -0.8, -PI / 2 + 0.35], duck: [17.55, DUVET + 0.42, -0.75, 0.9], bunny: [18.05, DUVET + 0.38, -0.55, -0.9], frog: [17.25, DUVET + 0.36, -0.55, 2.5] };
  SET.guardPile = PILE;
  SET.layGuards = (mode = 'path', which = GUARDS) => {
    for (const n of which) { const o = SET.guards[n]; if (!o) continue; o.visible = true; o.rotation.set(0, 0, 0);
      const k = PATH.indexOf(n);
      if (mode === 'path' && k >= 0) { o.position.copy(MAP['Spot_' + (k + 1)] || U(1 + 1.8 * k, 0, 0)); o.rotation.y = -PI / 2 + 0.2 * (E.hash(k, 5) - 0.5); }
      else if (mode === 'pile' || k < 0) { const q = PILE[n]; o.position.copy(U(q[0], q[1], q[2])); o.rotation.y = q[3]; }
    }
  };

  // ===================================================================================================== LIVING ROOM (FRAMES.LIV)
  const LVG = SET.living = grp('Living', FRAMES.LIV);
  const LV = (x, y, z) => v3(LIV[0] + x, LIV[1] + y, LIV[2] + z);
  SET.livingRoom = place('gd_living_room', v3(0, 0, 0), 0, 1, null, { parent: LVG, shadow: true });
  ST.treads = []; SET.livingRoom.traverse(n => { if (n.isMesh && n.material.name === 'StairTread') { if (!ST.treadMat) { ST.treadMat = n.material; ST.treadMat0 = { c: n.material.color.getHex(), r: n.material.roughness, m: n.material.metalness, map: n.material.map }; } ST.treads.push(n); } });
  for (const n of ['WindowL', 'WindowR', 'DoorFront', 'StairFoot', 'StairTop', 'FloorWater_LIV']) { const p = wpos(SET.livingRoom, n); if (p) MAP['LIV_' + n] = p; }
  SET.couch = at(LVG, 'gd_couch', 0, 0, -3.6, 0, 1);
  for (const n of ['SitL', 'SitR', 'FeetL', 'FeetR']) { const p = wpos(SET.couch, n); if (p) MAP['LIV_' + n] = p; }
  SET.coffeeTable = at(LVG, 'gd_coffee_table', 0, 0, -1.4, 0.05, 1);
  SET.tv = at(LVG, 'gd_tv_stand', 0, 0, 6.0, PI, 1);
  if (SET.tv) SET.tv.traverse(n => { if (n.isMesh && n.material.name === 'GlowScreen') { n.material = n.material.clone(); SET.tvScreen = n.material; } });
  at(LVG, 'in_bookshelf_full', 7.6, 0, -2.0, -PI / 2, 1);
  SET.livLamp = at(LVG, 'in_lamp_floor', 2.9, 0, -4.6, 0, 1);
  at(LVG, 'in_plant_pot', 6.3, 0, 5.85, 0.6, 1);
  at(LVG, 'in_rug', 0, 0.004, -1.6, 0, 1.6, { RugWool: 0x8a3a30 });
  at(LVG, 'in_coat_rack', 7.45, 0, 1.9, -PI / 2, 1); at(LVG, 'in_shoe_rack', 7.55, 0, 5.1, -PI / 2, 1);
  MAP.LIV_couch = LV(0, 0, -3.6); MAP.LIV_table = LV(0, 0, -1.4); MAP.LIV_tv = LV(0, 0, 6.0);
  {   // outside the front windows: more lawn, a fence, the street and the houses across (the model's FrontYard is z 6.7..18)
    const og = grp('LivOutside', FRAMES.LIV);
    flat(130, 84, 0, -0.16, 6.75 + 42, grassM(26, 17, 0x7a9660), og);
    flat(130, 7, 0, -0.1, 22.5, new THREE.MeshStandardMaterial({ map: tex('../textures/asphalt_col.jpg', 20, 1), color: 0x8a8680, roughness: 0.95 }), og);
    for (let x = -14; x < 14; x += 3.2) if (x < 1.2 || x > 3.6) place('st_picket_fence', v3(x + 1.6, -0.02, 18.4), 0, 0.5, null, { parent: og, sx: 1 });
    [[-22, 34, 0], [-6, 33, 1], [10, 34.5, 2], [26, 33, 3]].forEach(([x, z, k]) => house(HM[k], x, -0.1, z, PI, k + 1, og));
    for (const [n, x, z] of [['nt_oak', -11, 14], ['nt_birch', 12, 13], ['nt_oak2', -3, 28], ['nt_pine_tall', 18, 28]]) place(n, v3(x, -0.02, z), x, 1, null, { parent: og, shadow: false });
    place('st_lamp_classic', v3(4.8, -0.1, 19.6), PI, 1, null, { parent: og });
  }

  // ===================================================================================================== KITCHEN (FRAMES.KIT)
  const KG = SET.kitchen = grp('Kitchen', FRAMES.KIT);
  const K = (x, y, z) => v3(KIT[0] + x, KIT[1] + y, KIT[2] + z);
  SET.kitchenRoom = place('cw_kitchen_room', v3(0, 0, 0), 0, 1, null, { parent: KG, shadow: true });
  { const wf = SET.kitchenRoom.getObjectByName('WallFront'); if (wf) { wf.visible = false; ST.kWallFront = wf; } }   // (r8: back while the lens is inside, after())
  SET.kitchenRoom.traverse(n => { if (n.isMesh && n.material.name === 'LitOutside') { n.material = n.material.clone(); ST.litOut = n.material; ST.litOut0 = { c: n.material.color.getHex(), e: n.material.emissive ? n.material.emissive.getHex() : 0, ei: n.material.emissiveIntensity ?? 1, map: n.material.map }; } });
  SET.fridge = at(KG, 'cw_fridge', -6.4, 0, -5.4, 0, 1);
  if (SET.fridge) {   // the fridge notes (s7's claw note -> a pizza doodle, the list -> milk / eggs / PICKLES)
    const note = (draw) => canvasTex(128, 160, (g, w, h) => { g.fillStyle = '#fffbe8'; g.fillRect(0, 0, w, h); draw(g, w, h); });
    const tPizza = note((g, w, h) => { g.fillStyle = '#e8b050'; g.beginPath(); g.moveTo(64, 140); g.lineTo(20, 40); g.quadraticCurveTo(64, 18, 108, 40); g.closePath(); g.fill(); g.fillStyle = '#c03028';
      for (const [x, y] of [[50, 60], [76, 64], [62, 96]]) { g.beginPath(); g.arc(x, y, 9, 0, 2 * Math.PI); g.fill(); } g.fillStyle = '#2a2a3a'; g.font = '900 24px Cap'; g.textAlign = 'center'; g.fillText('YUM', 64, 30); });
    const tList = note((g, w, h) => { g.fillStyle = '#2a3a6a'; g.font = '700 19px Fred'; ['milk', 'eggs', 'bread', 'PICKLES!'].forEach((s, k) => g.fillText(s, 14, 34 + k * 30)); g.fillStyle = '#c03028'; g.fillRect(12, 128, 100, 3); });
    SET.fridge.traverse(n => { if (!n.isMesh) return; if (n.material.name === 'Note_claw') { n.material = n.material.clone(); n.material.map = tPizza; n.material.needsUpdate = true; }
      if (n.material.name === 'Note_list') { n.material = n.material.clone(); n.material.map = tList; n.material.needsUpdate = true; } });
  }
  SET.kTable = at(KG, 'bt2_kitchen_table', 2.5, 0, 1.5, 0, 1);
  SET.kChair = at(KG, 'cw_kitchen_chair', 2.5, 0, 2.7, PI, 1);
  SET.kCounter = at(KG, 'bt2_kitchen_counter', 7.85, 0, -2.6, -PI / 2, 1);
  SET.kLamp = at(KG, 'in_ceiling_lamp', 2.5, 5.5, 1.5, 0, 1);
  SET.blanket = E.G.gd_blanket_drape ? home(place('gd_blanket_drape', K(-6.4, 3.0, -5.4), 0, 1, null, { shadow: true })) : null;
  if (SET.blanket) HOME[HOME.length - 1].v = false;
  MAP.KIT_fridge = K(-6.4, 0, -5.4); MAP.KIT_fridgeTop = K(-6.4, 3.0, -5.4); MAP.KIT_table = K(2.5, 0, 1.5); MAP.KIT_chair = K(2.5, 0, 2.7);
  { const p = wpos(SET.kChair, 'SeatTop'); if (p) MAP.KIT_seat = p; }
  [[1.0, 0.8], [-0.4, 0.0], [-1.8, -0.8], [-3.2, -1.6], [-4.4, -2.6], [-5.6, -3.6]].forEach(([x, z], k) => { MAP['KIT_pizza' + (k + 1)] = K(x, 0, z); });

  // ===================================================================================================== THE BLACK FLOORS
  SET.WY = 0.05;
  const mkFloor = (name, org, cx, cz, w, d, mask) => {
    const shader = { name: 'S8BlackFloor', vertexShader: BF_VS, fragmentShader: BF_FS, uniforms: {
      color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, uTime: { value: 0 }, uWave: { value: 0 }, uAmp: { value: 0.35 },
      uGlint: { value: 2.5 }, uFmin: { value: 0.55 }, uFmax: { value: 1 }, uMask: { value: mask ? 1 : 0 }, uOrg: { value: new THREE.Vector2(org.x, org.z) },
      uDeep: { value: new THREE.Color(BLACK.deep) }, uShallow: { value: new THREE.Color(BLACK.shallow) },
      uLightDir: { value: v3(0, 1, 0) }, uLightCol: { value: new THREE.Color(0xdfe8ff) },
      uPatch: { value: new THREE.Vector4(0, 0, 1, 1) }, uPatchK: { value: 0 }, uPatchCol: { value: new THREE.Color(0xa8bce8) },
      uRings: { value: [...Array(8)].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uFront: { value: new THREE.Vector4(0, 0, 1e4, 0) }, uFD: { value: new THREE.Vector2(1, 0) },
      ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog) } };
    const r = new Reflector(new THREE.PlaneGeometry(w, d), { textureWidth: Math.round(E.WIDTH * 0.5), textureHeight: Math.round(E.HEIGHT * 0.5), color: 0x9aa6b8, clipBias: 0.003, shader });
    r.material.fog = true; r.rotation.x = -PI / 2; r.position.set(org.x + cx, SET.WY, org.z + cz); r.name = name; world.add(r); hookReflector(r);
    r.userData.box = [org.x + cx - w / 2, org.x + cx + w / 2, org.z + cz - d / 2, org.z + cz + d / 2]; r.visible = false; return r;
  };
  ST.floors = SET.floors = {
    up: mkFloor('FloorWater_UP', FRAMES.UP, 8, 0, 38.4, 12.4, true),
    liv: mkFloor('FloorWater_LIV', FRAMES.LIV, 0, 0, 16, 13, false),
    kit: mkFloor('FloorWater_KIT', FRAMES.KIT, 0, 0, 16.6, 13.6, false) };
  const ROOMK = { up: 'up', hall: 'up', dan: 'up', mia: 'up', liv: 'liv', lr: 'liv', kit: 'kit', nk: 'kit' };
  SET.black = (room, on = true) => { const k = ROOMK[room]; if (k) ST.floorO[k] = !!on; };
  SET.floorFront = (room, k, origin, dir) => { const f = ROOMK[room]; if (!f) return; ST.floorO[f] = true; ST.frontO[f] = { k, o: origin, dir }; };
  SET.ring = (x, z, t0, k = 1) => { if (E.T - t0 >= 0 && E.T - t0 <= 2.5) ST.rings.push([x, z, t0, k]); };
  SET.floorLook = o => { ST.flo = { ...ST.flo, ...o }; };
  // bubbles: a pool of additive specks (deterministic: a pure function of the frame time)
  {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(3 * 200), 3));
    const m = new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.05, transparent: true, opacity: 0.9, depthWrite: false, blending: THREE.AdditiveBlending });
    ST.bubP = new THREE.Points(g, m); ST.bubP.frustumCulled = false; ST.bubP.userData.noRefl = true; E.tagged.push(ST.bubP); world.add(ST.bubP);
  }
  SET.bubbles = (x, z, t0, dur = 0.8, r = 0.16) => { ST.bub.push([x, z, t0, dur, r]); };
  SET.float = (o, t = E.T, ph = 0, k = 1) => { o.position.y += 0.02 * k * Math.sin(2 * PI * 0.6 * t + ph * 6);
    o.rotation.x += 0.1 * k * Math.sin(2 * PI * 0.45 * t + ph * 4); o.rotation.z += 0.1 * k * Math.sin(2 * PI * 0.52 * t + ph * 9 + 1); };
  SET.creep = root => {
    const U0 = { uWY: { value: 0 }, uCreep: { value: -99 } };
    const fix = m0 => { const m = m0.clone();
      m.onBeforeCompile = sh => { Object.assign(sh.uniforms, U0);
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vS8Y;').replace('#include <project_vertex>', '#include <project_vertex>\nvS8Y = (modelMatrix * vec4(transformed, 1.0)).y;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vS8Y; uniform float uWY, uCreep;')
          .replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(0.006, 0.008, 0.012), smoothstep(uWY + uCreep + 0.015, uWY + uCreep - 0.015, vS8Y));'); };
      m.customProgramCacheKey = () => 's8creep'; return m; };
    root.traverse(n => { if (n.isMesh) n.material = Array.isArray(n.material) ? n.material.map(fix) : fix(n.material); });
    const c = { set: (y, h = 0) => { U0.uWY.value = y; U0.uCreep.value = h; }, off: () => { U0.uCreep.value = -99; } }; ST.creeps.push(c); return c;
  };
  SET.frameOf = p => (p.x > 280 && p.x < 345 ? 'up' : p.x > 395 && p.x < 444 ? 'liv' : p.x > 444 && p.x < 490 ? 'kit' : 'town');
  // r8 LOOK (docs/LOOK_R8.md): image-based fill. A look's env: [sky, horizon, ground, k] is a soft gradient sphere turned into a
  // PMREM environment (scene.environment, intensity k): the sky/bounce fill of the reference's soft daylight, and the readable
  // moonlit fill at night. The black floors are Reflector shaders and take no light from it (they stay black).
  E.WATER_LOOKS.blackfloor = E.WATER_LOOKS.blackfloor || BLACK;
  ST.pmrem = new THREE.PMREMGenerator(E.renderer); ST.envs = {};
  ST.envOf = (top, mid, bot) => { const key = [top, mid, bot].join(); if (ST.envs[key]) return ST.envs[key];
    const sc = new THREE.Scene(), g = new THREE.SphereGeometry(10, 48, 24), pos = g.attributes.position, col = [];
    const ct = new THREE.Color(top), cm = new THREE.Color(mid), cb = new THREE.Color(bot), c = new THREE.Color();
    for (let k = 0; k < pos.count; k++) { const y = pos.getY(k) / 10; if (y >= 0) c.copy(cm).lerp(ct, Math.pow(y, 0.6)); else c.copy(cm).lerp(cb, Math.pow(-y, 0.45)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    sc.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide })));
    const rt = ST.pmrem.fromScene(sc, 0.04); g.dispose(); return (ST.envs[key] = rt.texture); };
  for (const L of Object.values(LOOKS)) if (L.env) ST.envOf(L.env[0], L.env[1], L.env[2]);   // made at boot, not mid-render
  // r8 LOOK: the world (rooms, furniture, town; NOT the cast, the guards or the acts' story props) is desaturated in its albedo,
  // the reference's pastel PBR world (S 0.25, a* +3), so the 2D grade can stay mild and the characters keep their colour. The
  // red runner rugs carry most of the a* of our hall shots: they get more.
  const DESAT = { MiaDuvet: 0.88, MiaDuvetCuff: 0.88, HallRunnerRug: 0.5, HallRug: 0.5, RugWool: 0.55, MiaPaper: 0.6, HallFloor: 0.66, DanFloor: 0.66, MiaFloor: 0.66, LivFloor: 0.66, KitFloor: 0.66 }, DESAT_K = 0.72;
  const desat = m => { if (!m || !m.isMeshStandardMaterial || m.userData.r8desat !== undefined) return;
    const k = DESAT[m.name] ?? DESAT_K; m.userData.r8desat = k; const prev = m.onBeforeCompile, pk = m.customProgramCacheKey;
    m.onBeforeCompile = (sh, r) => { if (prev) prev.call(m, sh, r);
      sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `#include <map_fragment>
        { float lw = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)); diffuseColor.rgb = mix(vec3(lw), diffuseColor.rgb, ${k.toFixed(3)}); }`); };
    m.customProgramCacheKey = () => (pk ? pk.call(m) : '') + '|r8desat' + k; m.needsUpdate = true; };
  const skip = new Set(Object.values(SET.guards || {}));
  const walk = o => { if (skip.has(o)) return; if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(desat); for (const c of o.children) walk(c); };
  walk(world);
}

// ===================================================================================================== CAST
// r8 (lead decision): every character uses the original round-eye faces again (the QA_FINAL NOGLASS dot-eye remap is gone).
// Daniel alone wears glasses (glasses: true: drawn on every face he has); he is the narrator.
export function cast(E) {
  const { makeChar, CH, THREE, G, canvasTex } = E;
  makeChar('dan', { av: 'av2_daniel', glasses: true });   // Daniel: glasses on EVERY face, blue hoodie, the narrator
  makeChar('mia', { av: 'av2_sophie' });                   // Mia, 8: the round-eye faces
  makeChar('mom', { av: 'av2_mom' });
  makeChar('dad', { av: 'av2_dad' });
  makeChar('nbr', { av: 'av_crowd_10' });                  // the neighbour (beard, bushy hair), in his bathrobe
  // boat2 QA_LOOK fix kept (as s7): cut a face window out of Sophie's ponytail hair so Mia's eyes read (head-local, the face looks down -Z)
  const faceWin = (id, zc, ytop, xw) => { const mh = CH[id] && CH[id].P.HeadMesh && CH[id].P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
    if (!mh) return; let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed(); const p = g.attributes.position, keep = [];
    for (let i = 0; i < p.count; i += 3) { let cx = 0, cz = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { cx += p.getX(i + j) / 3; cz += p.getZ(i + j) / 3; y0 = Math.min(y0, p.getY(i + j)); y1 = Math.max(y1, p.getY(i + j)); }
      if (!(cz < zc && y0 < ytop && y1 > -0.62 && Math.abs(cx) < xw)) keep.push(i); }
    const ng = new THREE.BufferGeometry();
    for (const [k, a] of Object.entries(g.attributes)) { const n = a.itemSize, arr = new a.array.constructor(keep.length * 3 * n);
      keep.forEach((i, q) => { for (let j = 0; j < 3 * n; j++) arr[q * 3 * n + j] = a.array[i * n + j]; }); ng.setAttribute(k, new THREE.BufferAttribute(arr, n, a.normalized)); }
    ng.computeBoundingSphere(); mh.geometry = ng; };
  miaHair(E);           // FIX r8: no strands through her chest / arms (replaces faceWin('mia', -0.5, 0.3, 0.5), whose window it keeps)
  miaPajamas(E);        // FIX r8: pajama trousers instead of the white boots at night (after() swaps them in)
  // Dad at home: no sou'wester, no satchel (av2_dad's outdoor accessories)
  if (CH.dad) CH.dad.g.traverse(n => { if (n.isMesh && /hat|satchel|bag|souwest/i.test(n.name)) n.visible = false; });
  // the neighbour's bathrobe (ASSETS 5.8, until av8_neighbor exists): terry shells on the torso and arms (R6 stud units: torso
  // 2 x 2 x 1, bottom at y -1), white piping on the shawl collar, a darker belt, and the flared gd_robe_skirt from the waist
  if (CH.nbr) {
    const T = CH.nbr.P.Torso, terryT = canvasTex(128, 128, (g, w, h) => { g.fillStyle = '#7fb2d8'; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 1400; k++) { const x = (k * 73) % w, y = (k * 151) % h; g.fillStyle = k % 3 ? 'rgba(255,255,255,0.10)' : 'rgba(30,60,90,0.12)'; g.fillRect(x, y, 2, 2); } });
    terryT.wrapS = terryT.wrapT = THREE.RepeatWrapping; terryT.repeat.set(2, 2);
    const robe = new THREE.MeshStandardMaterial({ map: terryT, roughness: 0.96 }), pip = new THREE.MeshStandardMaterial({ color: 0xf4f4f0, roughness: 0.8 }), belt = new THREE.MeshStandardMaterial({ color: 0x4a7aa8, roughness: 0.9 });
    const add = (geo, mat, parent, pos, rot = [0, 0, 0]) => { const m = new THREE.Mesh(geo, mat); m.position.set(...pos); m.rotation.set(...rot); m.castShadow = true; m.receiveShadow = true; parent.add(m); return m; };
    add(new THREE.BoxGeometry(2.08, 2.04, 1.08), robe, T, [0, 0.02, 0]);
    add(new THREE.BoxGeometry(0.42, 1.7, 0.04), pip, T, [0.3, 0.18, -0.56], [0, 0, -0.38]); add(new THREE.BoxGeometry(0.42, 1.7, 0.04), pip, T, [-0.3, 0.18, -0.565], [0, 0, 0.38]);
    add(new THREE.BoxGeometry(2.14, 0.22, 1.14), belt, T, [0, -0.72, 0]);
    add(new THREE.BoxGeometry(0.36, 0.42, 0.04), robe, T, [-0.52, 0.2, -0.57]);
    for (const a of ['ArmL', 'ArmR']) if (CH.nbr.P[a]) add(new THREE.BoxGeometry(1.08, 1.5, 1.08), robe, CH.nbr.P[a], [0, -0.5, 0]);
    if (G.gd_robe_skirt) { const s = G.gd_robe_skirt.scene.clone(true); s.scale.setScalar(1.95); s.position.set(0, -0.82, 0); s.rotation.y = Math.PI; s.traverse(n => { if (n.isMesh) { n.castShadow = true; n.material = n.material.clone(); n.material.side = THREE.DoubleSide; } }); T.add(s); }
  }
}

// FIX r8 (Mia's model). av2_sophie's 'Swirly Playful Ponytail' is one rigid accessory on the head: 9 pieces (head-local, face
// -Z; the torso is x +-1, z +-0.5, its top at y -0.5; the arms are x +-1..2). Long front strands (y down to -2.4, z < -0.5) and
// the back hair's outer strands (|x| up to 1.39 at z 0..0.5) hung through her chest and arms in every pose that is not standing
// straight (sitting, crawling, reaching, hugging). The fix keeps the look (bangs, the side locks at her cheeks, the long back hair):
//  - the pieces that hang entirely in front below the chin (4 curls) are removed;
//  - the bangs piece is cut at the chin line (y -0.62), plus the old face window (QA_LOOK: her eyes read under the bangs);
//  - below the shoulders the back hair is drawn in behind her back (|x| <= 0.92, z >= 0.56), blended over y -0.45 .. -0.85, so
//    it hangs down her back and never enters the torso or the arms;
//  - the two shoulder curls behind are moved back 0.14 off the arm tops.
function miaHair(E) {
  const { CH, THREE } = E;
  const mh = CH.mia && CH.mia.P.HeadMesh && CH.mia.P.HeadMesh.children.find(n => n.isMesh && /Accessory/.test(n.name));
  if (!mh) return;
  let g = mh.geometry.clone(); if (g.index) g = g.toNonIndexed();
  const P = g.attributes.position, nT = P.count / 3;
  // pieces: weld by position, union-find over the triangles
  const key = new Map(), wid = new Int32Array(P.count);
  for (let i = 0; i < P.count; i++) { const k = `${P.getX(i).toFixed(4)},${P.getY(i).toFixed(4)},${P.getZ(i).toFixed(4)}`; let w = key.get(k); if (w === undefined) { w = key.size; key.set(k, w); } wid[i] = w; }
  const par = new Int32Array(key.size).map((_, i) => i), f = x => { while (par[x] !== x) { par[x] = par[par[x]]; x = par[x]; } return x; };
  for (let t = 0; t < nT; t++) { const a = f(wid[3 * t]), b = f(wid[3 * t + 1]), c = f(wid[3 * t + 2]); par[b] = a; par[f(c)] = a; }
  const comp = new Int32Array(nT), box = new Map();
  for (let t = 0; t < nT; t++) { const c = comp[t] = f(wid[3 * t]); let b = box.get(c); if (!b) box.set(c, b = [9, -9, 9, -9, 9, -9]);
    for (let j = 0; j < 3; j++) { const x = P.getX(3 * t + j), y = P.getY(3 * t + j), z = P.getZ(3 * t + j);
      b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], y); b[3] = Math.max(b[3], y); b[4] = Math.min(b[4], z); b[5] = Math.max(b[5], z); } }
  const kind = c => { const b = box.get(c);
    if (b[3] < -0.5 && b[5] < 0) return 'drop';                     // front curls below the chin
    if (b[5] < -0.3 && b[3] > 0.3) return 'bangs';                  // the bangs + front locks
    if (b[4] > -0.05 && b[2] < -1.5) return 'back';                 // the long back hair
    if (b[4] > 0.3 && b[3] < -0.4) return 'curl';                   // the two shoulder curls behind
    return 'keep'; };
  const keep = [];
  for (let t = 0; t < nT; t++) { const k = kind(comp[t]); if (k === 'drop') continue;
    if (k === 'bangs') { let cx = 0, cz = 0, cy = 0, y0 = 9, y1 = -9;
      for (let j = 0; j < 3; j++) { const i = 3 * t + j; cx += P.getX(i) / 3; cy += P.getY(i) / 3; cz += P.getZ(i) / 3; y0 = Math.min(y0, P.getY(i)); y1 = Math.max(y1, P.getY(i)); }
      if (cy < -0.62) continue;                                     // below the chin
      if (cz < -0.5 && y0 < 0.3 && y1 > -0.62 && Math.abs(cx) < 0.64) continue; }   // the face window (as faceWin; verify r8: widened 0.5 -> 0.64 so the cheek locks no longer cross her eyes in 3/4 views)
    keep.push(t); }
  // the long back hair below the nape (y < -0.6) becomes a 'tail' carried by the TORSO (not the head): with the head raised in a
  // crawl (lines 20-28) a head-carried tail hung straight down through her chest; on the torso it lies along her back in any pose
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
  // the tail: same material, parented to the torso mesh (the head joint's parent) at the head mesh's REST transform, so at rest it
  // meets the head part exactly (no duplicated triangles: no z-fight); its normals are welded across the cut by position
  const HM = CH.mia.P.HeadMesh, HJ = HM.parent, TM = HJ && HJ.parent;
  if (TM && tailL.length) { const tg = make(tailL); const tail = new THREE.Mesh(tg, mh.material); tail.name = 'MiaHairTail'; tail.castShadow = tail.receiveShadow = true;
    HJ.updateMatrix(); HM.updateMatrix(); mh.updateMatrix(); tail.applyMatrix4(new THREE.Matrix4().multiplyMatrices(HJ.matrix, HM.matrix).multiply(mh.matrix)); TM.add(tail); }
}

// FIX r8: Mia's pajama trousers (lilac flannel, little white stars) on both legs at night; her white tall boots (whose relief
// print read as a "grey patterned box" on the bed in the sitting close-ups) by day. after() swaps the leg materials per frame.
function miaPajamas(E) {
  const { CH, THREE, canvasTex } = E; if (!CH.mia) return;
  const legs = ['LegL', 'LegR'].map(k => CH.mia.P[k] && CH.mia.P[k].children.find(n => n.isMesh)).filter(Boolean);
  if (!legs.length) return;
  const t = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#b49ee0'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = (k * 73) % w, y = (k * 151) % h; g.fillStyle = k % 2 ? 'rgba(255,255,255,0.06)' : 'rgba(60,40,110,0.07)'; g.fillRect(x, y, 2, 2); }
    g.fillStyle = 'rgba(255,255,255,0.10)'; for (let y = 0; y < h; y += 8) g.fillRect(0, y, w, 1);   // soft flannel ribs
    g.fillStyle = '#fbf7ff';
    for (let j = 0; j < 5; j++) for (let i = 0; i < 5; i++) { const cx = (i + 0.5 + 0.5 * (j % 2)) * w / 5, cy = (j + 0.5) * h / 5, r0 = 7, r1 = 3;
      g.beginPath(); for (let q = 0; q < 10; q++) { const a = q * Math.PI / 5 - Math.PI / 2, r = q % 2 ? r1 : r0; g.lineTo(((cx + r * Math.cos(a)) % w + w) % w, cy + r * Math.sin(a)); } g.closePath(); g.fill(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); t.colorSpace = THREE.SRGBColorSpace;
  const pj = new THREE.MeshStandardMaterial({ map: t, roughness: 0.95, name: 'MiaPajama' });
  ST_PJ.legs = legs.map(m => ({ m, day: m.material, pj }));
}
const ST_PJ = { legs: [] };

// ===================================================================================================== PER FRAME
export function reset(E, t, i) {
  for (const h of HOME) { const o = h.o; if (o.parent !== h.parent) h.parent.add(o); o.position.copy(h.p); o.quaternion.copy(h.q); o.scale.copy(h.s); o.visible = h.v; }
  if (!ST) return;
  for (const [l, c] of ST.lightC0 || []) l.color.copy(c);   // undo last frame's night softening (after()) before the shot runs
  if (ST.lightC0) ST.lightC0.length = 0;
  const S_ = E.SET;
  ST.rings.length = 0; ST.bub.length = 0; ST.floorO = {}; ST.frontO = {}; ST.flo = {}; ST.doorSet = false;
  for (const c of ST.creeps) c.off();
  S_.danDoorOpen(i >= 19 ? 1 : 0); ST.doorSet = false;
  ST.nlK = i < 17 ? 1 : 0; S_.setClock(11, 0);
  // act 1 (lines 0-13) places its own nightlight / clock on Mia's nightstand: ours stand there from line 14 on
  if (ST.nl) ST.nl.visible = i >= 14; if (ST.clock) ST.clock.visible = i >= 14;
}

const _d = { x: 0, y: 0, z: 0 };
export function after(E, t, i) {
  if (!ST) return;
  const { THREE, camera, sun, SET: S_ } = E, L = E.curLook, name = E.curLookName;
  const fr = S_.frameOf(camera.position);
  // ---- the key through the set's window (story looks only)
  let kd = null;
  if (MINE.has(name)) {
    const d = /sunset/.test(name) && fr === 'town' ? KEYDIR.sunsetTown : KEYDIR[name];
    kd = new THREE.Vector3(d[0], d[1], fr === 'liv' ? Math.abs(d[2]) : d[2]).normalize();
    sun.position.copy(sun.target.position).addScaledVector(kd, 80); sun.updateMatrixWorld();
  }
  const night = !!(L && L.night);
  for (const l of ST_PJ.legs) l.m.material = night ? l.pj : l.day;   // FIX r8: Mia's pajama trousers at night
  // FIX r8 night look: the acts' cool fills / spots (0xa8c0ff, 0xa8bce8, 0x9fb4e8 ...) made the night frames read deep blue (b* -12
  // to -21). At night every bluish light (b > r) is pulled 45 % toward a pale moon grey for this frame (reset() restores the act's
  // colour, so it never compounds); warm practicals (nightlight, lamps) are untouched.
  if (night) { if (!ST.lights || ST.lightsN !== E.scene.children.length) { ST.lights = []; E.scene.traverse(n => { if (n.isLight && !n.isHemisphereLight && !n.isAmbientLight) ST.lights.push(n); }); ST.lightsN = E.scene.children.length; }
    ST.lightC0 = ST.lightC0 || []; const mc = ST.moonGrey || (ST.moonGrey = new THREE.Color(0xdfe3ee));
    for (const l of ST.lights) { const c = l.color; if (!(c.b > c.r + 0.02) || l === E.sun) continue; ST.lightC0.push([l, c.clone()]);
      const y = 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; c.lerp(ST._g = (ST._g || new THREE.Color()).copy(mc).multiplyScalar(y / 0.888), 0.45); } }
  // ---- r8 wide lens (docs/LENS_R8.md): the kitchen's front wall is hidden so lenses beyond it can look in, but a wide lens INSIDE
  // the room looking to +Z (or along the side walls) saw the night outside through the gap: the wall is there while the lens is in
  if (ST.kWallFront) { const c = camera.position, K0 = E.FRAMES.KIT; ST.kWallFront.visible = c.x > K0.x - 8.3 && c.x < K0.x + 8.3 && c.z < K0.z + 6.3 && c.y < 5.5; }
  // ---- r8 image-based fill (the look's env; looks without one: none, as before)
  if (L && L.env) { E.scene.environment = ST.envOf(L.env[0], L.env[1], L.env[2]); E.scene.environmentIntensity = L.env[3]; }
  else { E.scene.environment = null; E.scene.environmentIntensity = 1; }
  // ---- practical lights
  const evening = name === 'evening' || name === 'sunset';
  for (const m of ST.sconceMats) m.emissiveIntensity = evening ? m.userData.k : 0.0;
  ST.sconceL.forEach(l => (l.intensity = evening && fr === 'up' ? 1.8 : 0));
  if (name === 'sunset') E.setWindows(1);
  ST.danLampLight.intensity = night && fr === 'up' && i >= 14 ? 3.2 : 0;
  const nk = ST.nlK ?? 0;
  if (ST.nlMat) { ST.nlMat.emissiveIntensity = (night ? 1.0 : 0.25) * nk; if (!ST.nlCol) ST.nlCol = ST.nlMat.color.clone(); ST.nlMat.color.copy(ST.nlCol).multiplyScalar(0.3 + 0.7 * Math.min(1, nk)); } // QA: off = a dim grey crescent (the white base colour read as still lit)
  ST.nlLight.intensity = night && fr === 'up' && ST.nl && ST.nl.visible ? 3.4 * nk : 0;
  if (ST.litOut) { const o = ST.litOut0, m = ST.litOut;   // the neighbour's window: night outside after dark
    if (night) { m.color.set(0x0c1630); if (m.emissive) { m.emissive.set(0x0a1226); m.emissiveIntensity = 0.6; } }
    else { m.color.set(o.c); if (m.emissive) { m.emissive.set(o.e); m.emissiveIntensity = o.ei; } } }
  // ---- the black floors
  const lightDir = night ? (kd ? kd.clone() : E.moon.position.clone().normalize()) : (kd ? kd.clone() : new THREE.Vector3(L.sun[2].x, L.sun[2].y, L.sun[2].z).normalize());
  const lightCol = night ? 0xdfe8ff : (L ? L.sun[0] : 0xffffff);
  for (const [k, w] of Object.entries(ST.floors)) {
    const on = ST.floorO[k] ?? night;
    w.visible = !!on; if (!on) continue;
    const u = w.material.uniforms, b = w.userData.box;
    u.uTime.value = E.T; u.uWave.value = E.T * 0.6; u.uAmp.value = ST.flo.amp ?? 0.35;
    // r8: the floor's body and Fresnel come from the look (lifted rooms must not lift the water: a lower head-on reflectance)
    const wl = (L && L.waterLook) || BLACK;
    u.uGlint.value = ST.flo.glint ?? wl.glint ?? 2.5; u.uFmin.value = wl.fmin ?? 0.55; u.uFmax.value = wl.fmax ?? 1.0;
    u.uDeep.value.set(wl.deep ?? BLACK.deep); u.uShallow.value.set(wl.shallow ?? BLACK.shallow);
    u.uLightDir.value.copy(lightDir); u.uLightCol.value.set(lightCol);
    const rs = ST.rings.filter(r => r[0] >= b[0] - 1 && r[0] <= b[1] + 1 && r[1] >= b[2] - 1 && r[1] <= b[3] + 1).slice(-8);
    u.uRings.value.forEach((v, j) => { const g = rs[j]; if (g) v.set(g[0], g[1], g[2], g[3]); else v.set(0, 0, 0, 0); });
    const f = ST.frontO[k];
    if (f) { const o = f.o || w.position, cs = [[b[0], b[2]], [b[1], b[2]], [b[0], b[3]], [b[1], b[3]]];
      if (f.dir) { const dl = Math.hypot(f.dir[0], f.dir[1]) || 1, dx = f.dir[0] / dl, dz = f.dir[1] / dl; const mx = Math.max(...cs.map(c => (c[0] - o.x) * dx + (c[1] - o.z) * dz));
        u.uFront.value.set(o.x, o.z, Math.max(0, f.k) * mx, 1); u.uFD.value.set(dx, dz); }
      else { const mx = Math.max(...cs.map(c => Math.hypot(c[0] - o.x, c[1] - o.z))); u.uFront.value.set(o.x, o.z, Math.max(0, f.k) * mx, 0); } }
    else u.uFront.value.set(0, 0, 1e4, 0);
    // the window's light patch on the hall water (moon / low sun through the -Z window), from the key direction
    if (k === 'up' && kd && kd.y > 0.05) {
      const O = E.FRAMES.UP, zw = O.z - 2.2, pts = [1.4, 4.3].map(y => ({ x: -kd.x * y / kd.y, z: zw - kd.z * y / kd.y }));
      const z0 = Math.min(pts[0].z, pts[1].z), z1 = Math.min(O.z + 2.2, Math.max(pts[0].z, pts[1].z)), xs = (pts[0].x + pts[1].x) / 2;
      u.uPatch.value.set(O.x + 7.2 + xs, (z0 + z1) / 2, 1.3 + Math.abs(pts[0].x - pts[1].x) / 2, Math.max(0.2, (z1 - z0) / 2));
      u.uPatchK.value = night ? 1 : 0.6; u.uPatchCol.value.set(night ? 0xa8bce8 : (L ? L.sun[0] : 0xffffff));
    } else u.uPatchK.value = 0;
  }
  // the LR stairs: black glossy treads with the LR floor
  if (ST.treadMat) { const m = ST.treadMat, o = ST.treadMat0;
    if (ST.floors.liv.visible) { m.color.set(0x020306); m.roughness = 0.05; m.metalness = 0.85; m.map = null; } else { m.color.set(o.c); m.roughness = o.r; m.metalness = o.m; m.map = o.map; }
    m.needsUpdate = true; }
  // ---- the shaft through the hall window (night: cool moon; evening / sunset / sunrise: warm sun)
  const shaftOn = fr === 'up' && kd && kd.y > 0.05 && ['moonhall', 'dark', 'evening', 'sunset', 'sunrise'].includes(name);
  ST.shaft.visible = !!shaftOn;
  if (shaftOn) {
    const O = E.FRAMES.UP, zw = O.z - 2.21, x0 = O.x + 5.9, x1 = O.x + 8.5, ya = 1.4, yb = 4.3;
    const hit = (x, y) => { let s = y / kd.y; const zMax = O.z + 2.2; if (zw - kd.z * s > zMax) s = (zw - zMax) / kd.z; return [x - kd.x * s, y - kd.y * s, zw - kd.z * s]; };
    const W = [[x0, ya, zw], [x1, ya, zw], [x1, yb, zw], [x0, yb, zw]], F = [hit(x0, ya), hit(x1, ya), hit(x1, yb), hit(x0, yb)];
    const quads = [[0, 1], [1, 2], [2, 3], [3, 0]], c = new THREE.Color(night ? 0x8aa4e0 : 0xffb070), k = (name === 'dark' ? 0.01 : night ? 0.02 : 0.026);
    const pa = ST.shaftGeo.attributes.position.array, ca = ST.shaftGeo.attributes.color.array; let q = 0;
    for (const [a, bb] of quads) { const v = [W[a], W[bb], F[bb], W[a], F[bb], F[a]], al = [1, 1, 0.15, 1, 0.15, 0.15];
      v.forEach((p, j) => { pa[q * 3] = p[0]; pa[q * 3 + 1] = p[1]; pa[q * 3 + 2] = p[2]; ca[q * 3] = c.r * k * al[j]; ca[q * 3 + 1] = c.g * k * al[j]; ca[q * 3 + 2] = c.b * k * al[j]; q++; }); }
    ST.shaftGeo.attributes.position.needsUpdate = true; ST.shaftGeo.attributes.color.needsUpdate = true;
  }
  // ---- bubbles
  { const a = ST.bubP.geometry.attributes.position.array; let n = 0;
    for (const [x, z, t0, dur, rad] of ST.bub) { const age = E.T - t0; if (age < 0 || age > dur) continue;
      for (let j = 0; j < 18 && n < 200; j++) { const per = 0.5 + 0.4 * E.hash(j, 3), ph = (age + E.hash(j, 7) * per) % per, kk = ph / per;
        const ang = E.hash(j, 11) * 2 * Math.PI, r0 = rad * Math.sqrt(E.hash(j, 13));
        a[3 * n] = x + Math.cos(ang) * r0; a[3 * n + 1] = E.SET.WY + 0.01 + kk * 0.1; a[3 * n + 2] = z + Math.sin(ang) * r0; n++; } }
    for (let j = n; j < 200; j++) a[3 * j + 1] = -999; ST.bubP.geometry.attributes.position.needsUpdate = true; ST.bubP.visible = n > 0; }
}

export function surface(p, E) {
  if (p.x > 250) return 'wood';                                     // interiors (and the black floor: the acts add the water sounds)
  const r = Math.hypot(p.x, p.z);
  if (r < 6.6) return 'grass';
  if (r < 34 || Math.abs(p.x) < 5) return 'stone';
  return 'grass';
}
