// s19 "Never Sit Down" - THE WORLD (web/story/m19/world19.js, world part). Builds on the design block-in (m19/town19.js the
// town + our porch + the swing + THE SQUARE; m19/rooms19.js the bakery + the school hallway: both built here if not built yet)
// and adds every other set, the looks' helpers and the dust. Everything is a PURE function of story time: every dynamic prop is
// registered with sets.js home(ob, vis), so reset() puts it back every frame unless a shot poses it.
// Models: src/models/t19_world.py -> assets/t19_toilet / t19_tall_table / t19_classroom / t19_standing_desk / t19_bus /
// t19_dogbed.glb (bpy, real scale, named nodes). The chairs (stools, armchair, couch, swing, bench ...) are the chairs part's;
// this module only gives their SPOTS (MAP.*) in each set.
//
//   world19(E, ST)                    call once (sets.js build() or a test). Returns SET.W19.
// SETS (froom interiors, each a full room far from the town; floors registered so SET.gy / SET.groundFeet stand people ON them)
//   MAP.Living19 (300, 0, -400)       THE LIVING ROOM (0-1, 20): gd_living_room shell (16 x 13 x 5.5; front wall z +6.5 with two
//                                     windows, the front door on the right wall x +8 at z 3.6, stairs on the left wall), the couch
//                                     (z -1.6, facing +Z), the coffee table, a big pink rug, a floor lamp, bookshelf, plant, the TV
//                                     (dark screen), THE DOG'S SPOT (t19_dogbed + the family dog asleep on it, by the window).
//                                     SET.lv19(x, y, z) room-local -> world. MAP.LivArm19 (the red armchair's spot on the rug, facing
//                                     +Z; the chairs part places t19_armchair there), MAP.LivMan19 (the tired man's feet in front of
//                                     it), MAP.LivDoor19 (the front door: the armchair shuffles there, line 1), MAP.LivMia19 (Mia on
//                                     the floor with Dad's hat, line 20), MAP.LivDog19. Night (line 20): look 'fnightin' + SET.night19in(k)
//                                     (a warm lamp + blue moonlight through the windows).
//   MAP.Kitchen19 (330, 0, -400)      THE KITCHEN (5-7): cw_kitchen_room (the front wall hidden for the lens), the cream / blue tile
//                                     floor, counter, fridge, a sunny backyard outside the window, THE TALL STANDING DINNER TABLE
//                                     (t19_tall_table: top 1.42, R6 chest height) centred at MAP.KTable19 with 4 places (MAP.KDad19 / KDan19 / KMom19 /
//                                     KMia19 = where each STANDS, facing the table), SET.potato19(k): k 0 Dad's mound .. 1 the SPLAT
//                                     (his face in it, line 5); MAP.KStoolA19 / KStoolB19 (the two kitchen stools' spots: the chairs
//                                     part's t19_kitchen_stool), MAP.KGma19 (Grandma asleep on her broom by the fridge), MAP.KDoor19 (the
//                                     hall door on the left wall: Mom in the door, line 7).
//   MAP.Bath19 (360, 0, -400)         THE BATHROOM (14): t18_bathroom (vanity + basin + the real mirror, tub, towel, the door on the
//                                     front wall at x -1.0) + THE TOILET (t19_toilet) against the back wall left of the vanity.
//                                     SET.toilet19({ lid, seat, t, chatter }) lid / seat 0..1 (1 = up 85 deg; chatter adds a little
//                                     mouth-like wobble while lifting); MAP.BathSink19 (Daniel leaning on the basin, facing -Z),
//                                     MAP.BathDoor19 (inside the door, facing -Z), MAP.BathToilet19.
//   MAP.Class19 (460, 0, -400)        THE STANDING-DESK CLASSROOM (4, 13): t19_classroom (board at -Z, windows +X, the door to the
//                                     hallway on -X with a clear window + a hallway stub behind it, THE CLASS PHOTO frame on the -X
//                                     wall, the teacher's standing desk front-left) + 20 t19_standing_desk (5 columns x 4 rows).
//                                     MAP.ClassTeacher19, MAP.ClassDoorOut19 (the hallway floor seen through the door window: a
//                                     school chair creeps there), MAP.ClassPhotoCam19, MAP.ClassLineup19 (+ SET.classDesks19 = the
//                                     desk spots: { p (desk origin), kid (where the kid stands, facing -Z) }), MAP.ClassPhoto19 (the
//                                     frame centre on the wall). SET.classFront19(vis) hides / shows the front wall (cubbies).
//   MAP.Bus19 (500, 0, -400)          THE BUS INTERIOR (5 cutaway): t19_bus (seats CHAINED to the floor, padlocks, straps) + the street
//                                     scrolling past both window bands and the windshield: SET.bus19({ t, speed }) (call every bus
//                                     frame; pure in t). MAP.BusDriver19 (standing at the wheel, facing -Z), MAP.BusAisle19[0..3].
// TOWN HELPERS
//   SET.windows19(u, o)               the town's house windows light up one by one: u 0 all dark .. 1 all lit (ordered by a hash
//                                     per house; o.k brightness 1). Call after look() (look() sets them all by its night flag).
//   SET.dust19(p, t0, t, o)           a DUST CLOUD (THOOM, the chairs' landings, the Big Chair's cough): o.r final radius (4),
//                                     o.n puffs (48), o.dur life (2.4 s), o.h rise (1.6), o.col (0xe8dcc8), o.k strength (1), o.s puff
//                                     size (1.6). Several per frame add up. Pure in t (nothing before t0, gone after t0 + dur).
//   SET.puff19(p, t0, t, o)           a small puff (a burp, a stool landing): SET.dust19 with r 0.6, n 10, dur 0.9, h 0.5, s 0.5.
// LOOKS: sets.js LOOKS.fnight (moonlight blue) + LOOKS.fsun (sunrise) + 'fnightin' (the living room at night, line 20; added to
//   sets.js LOOKS). SET.night19in(k) the living room's night practicals (a warm floor-lamp pool + a cool window light).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { town19 } from './town19.js';
import { rooms19 } from './rooms19.js';
import { home } from '../sets.js';
export const W19_OWN = ['t19_toilet', 't19_tall_table', 't19_classroom', 't19_standing_desk', 't19_bus', 't19_dogbed', 't18_bathroom', 'dog',
  'gd_living_room', 'gd_couch', 'gd_tv_stand', 'gd_coffee_table', 'in_lamp_floor', 'in_rug', 'in_bookshelf_full', 'in_plant_pot', 'in_lamp_table',
  'cw_kitchen_room', 'bt2_kitchen_counter', 'cw_fridge', 'in_ceiling_lamp', 'st_picket_fence', 'nt_oak', 'nt_birch', 't17_house_a', 't17_house_b',
  't17_house_c', 't17_house_d', 'ho_clock_wall', 'in_coat_rack'];
const LOADED = {};
await Promise.all(W19_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world19: no ' + n); } }));

export function world19(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  for (const [k, v] of Object.entries(LOADED)) if (!E.G[k]) E.G[k] = v;
  SET.MAP = SET.MAP || {};
  if (!SET.T19) town19(E, ST);
  if (!SET.bakery19) rooms19(E, ST);
  const MAP = SET.MAP, hash = E.hash;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const lb = o => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
  const addFloor = m => { m.updateMatrixWorld(true); if (SET.addFloor) SET.addFloor(m); else (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  const invFloor = (c, w, d) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(c); m.name = 'w19floor'; world.add(m); return addFloor(m); };
  const wp = (ob, name) => { const n = ob.getObjectByName(name); if (!n) return null; n.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const W19 = SET.W19 = {};
  if (SET.desat) for (const n of ['MashedPotato', 'Gingham', 'Butter', 'Gravy', 'Apple', 'ClassPhotoImg', 'BusYellow', 'BusSeatVinyl', 'Padlock', 'ToiletSeat', 'Dust19']) SET.desat[n] = 1;

  // ================================================================================================ THE LIVING ROOM (0-1, 20)
  { const L0 = MAP.Living19 = v3(300, 0, -400), LV = SET.lv19 = (x, y, z) => v3(L0.x + x, L0.y + y, L0.z + z);
    if (!MAP.Living18) MAP.Living18 = L0;
    const G = new THREE.Group(); G.name = 'Living19'; G.position.copy(L0); world.add(G); G.updateMatrixWorld(true);
    const at = (n, x, y, z, ry, s = 1, rc = null) => E.G[n] ? place(n, v3(x, y, z), ry, s, rc, { parent: G, shadow: true }) : null;
    const room = W19.living = at('gd_living_room', 0, 0, 0, 0);
    room.traverse(n => { if (n.isMesh && /FloorWater/.test(n.name)) n.visible = false; });
    { const f = room.getObjectByName('Floor') || room.getObjectByName('FloorSlab'); if (f) addFloor(f); }
    SET.couch19 = at('gd_couch', 0.6, 0, -1.8, 0, 1, { CouchFabric: 0x7aa0c8 });
    at('gd_coffee_table', 0.6, 0, 0.5, 0.05);
    at('in_rug', -0.6, 0.004, 1.5, 0, 1.75, { RugWool: 0xe0a0b8 });
    at('in_lamp_floor', -3.9, 0, -1.7, 0); at('in_bookshelf_full', 7.6, 0, -2.6, -PI / 2); at('in_plant_pot', 6.4, 0, 5.85, 0.6);
    at('in_lamp_table', 3.4, 0, -2.2, 0.3); at('in_coat_rack', 7.2, 0, 1.6, -PI / 2); at('ho_clock_wall', -2.0, 3.6, -6.36, 0);
    const tv = at('gd_tv_stand', 0.6, 0, 6.0, PI);
    if (tv) tv.traverse(n => { if (n.isMesh && n.material.name === 'GlowScreen') { n.material = n.material.clone(); n.material.color.setHex(0x101418); n.material.emissive = new THREE.Color(0x000000); n.material.name = 'TVOff19'; } });
    // THE DOG'S SPOT: the bed by the front window + the family dog asleep on it (lying: legs tucked, head down)
    const DB = v3(4.6, 0, 4.4); at('t19_dogbed', DB.x, 0, DB.z, -0.5);
    // the dog stands on the cushion inside the rim (natural pose: no limb hacks), its long axis along the bed's long axis
    if (E.G.dog) { const dg = W19.dog = at('dog', DB.x, 0.2, DB.z, -0.5 + PI / 2 + 0.35, 0.8); const b = lb(dg); dg.position.y += (L0.y + 0.205) - b.min.y; MAP.LivDogY19 = 0.205; }
    MAP.LivArm19 = LV(-1.7, 0, 1.8); MAP.LivArmYaw19 = 0.35;          // the red armchair on the rug, turned a little toward the lens
    MAP.LivMan19 = LV(-1.55, 0, 2.55);                                 // the tired man's feet in front of it (he sits back into it)
    MAP.LivDoor19 = LV(7.6, 0, 3.6); MAP.LivMia19 = LV(-0.4, 0, 2.6); MAP.LivDog19 = LV(DB.x, 0.2, DB.z); MAP.LivCouch19 = LV(0.6, 0, -1.8);
    // night (line 20): a warm pool from the floor lamp + cool moonlight through the front windows (0 by day)
    const lp = new THREE.PointLight(0xffc488, 0, 9, 1.4); lp.position.copy(LV(-3.9, 2.6, -1.4)); world.add(lp);
    const mn = new THREE.SpotLight(0x8eaaff, 0, 22, 0.75, 0.6, 1.0); mn.position.copy(LV(-1.0, 4.6, 9.5)); mn.target.position.copy(LV(-0.8, 0, 1.2)); world.add(mn); world.add(mn.target);
    SET.night19in = (k = 1) => { lp.intensity = 2.5 * k; mn.intensity = 140 * k; }; SET.night19in(0); }

  // ================================================================================================ THE KITCHEN (5-7)
  { const K0 = MAP.Kitchen19 = v3(330, 0, -400), K = (x, z, y = 0) => v3(K0.x + x, K0.y + y, K0.z + z);
    if (!MAP.Kitchen18) MAP.Kitchen18 = K0;
    const kr = W19.kitchen = place('cw_kitchen_room', K0.clone(), 0, 1);
    kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; });
    const kb = lb(kr); const fl = kr.getObjectByName('Floor') || kr.getObjectByName('FloorMesh'); const flY = fl ? lb(fl).max.y : K0.y;
    const RX0 = K0.x - 8.0, RX1 = K0.x + 8.0, RZ0 = K0.z - 6.5, RZ1 = K0.z + 6.5;   // the room's inner faces
    const tile = E.canvasTex(512, 512, (g, w) => { const n = 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = (i + j) % 2 === 1, h = hash(i * 9 + j, 77);
        const c = dark ? [120 + h * 10, 168 + h * 10, 214 + h * 8] : [246 - h * 8, 240 - h * 8, 226 - h * 8];
        g.fillStyle = `rgb(${c.map(Math.round).join(',')})`; g.fillRect(i * s, j * s, s, s);
        const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.07)'); g.fillStyle = gr; g.fillRect(i * s, j * s, s, s); }
      g.strokeStyle = 'rgb(170,166,158)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set((RX1 - RX0) / 4.8, (RZ1 - RZ0) / 4.8); tile.anisotropy = 8;
    { const g = new THREE.PlaneGeometry(RX1 - RX0 - 0.1, RZ1 - RZ0 - 0.1); g.rotateX(-PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -2, name: 'K19Tiles' }));
      m.position.set((RX0 + RX1) / 2, flY + 0.004, (RZ0 + RZ1) / 2); m.receiveShadow = true; m.name = 'Kitchen19Tiles'; world.add(m); addFloor(m); }
    const BACK = RZ0;
    const counter = place('bt2_kitchen_counter', K(0.5, -6.5 + 1.5), 0, 1.0); { const b = lb(counter); counter.position.z += (BACK + 0.05) - b.min.z; }
    const fr = place('cw_fridge', K(-5.6, -6.5 + 1.0), 0, 0.95); { const b = lb(fr); fr.position.z += (BACK + 0.06) - b.min.z; }
    place('in_plant_pot', K(6.6, -5.6), 0.5, 0.9);
    place('in_ceiling_lamp', K(0.6, 0.6, 5.5), 0, 1.2);
    // THE TALL TABLE (centred a little toward the lens: the counter + window behind it)
    const TX = 0.6, TZ = 0.4;
    const tt = W19.table = place('t19_tall_table', K(TX, TZ), 0, 1, null, { shadow: true });
    const pot = tt.getObjectByName('PotatoDad'), spl = tt.getObjectByName('SplatDad');
    if (pot) home(pot, true); if (spl) home(spl, false); if (spl) spl.visible = false;
    SET.potato19 = (k = 0) => { if (pot) pot.visible = k < 0.5; if (spl) spl.visible = k >= 0.5; };   // (the node's origin is the table's: no scaling)
    MAP.KTable19 = K(TX, TZ, 1.42); MAP.KTableTop19 = 1.42;
    const plc = n => { const p = wp(tt, n); return p || K(TX, TZ, 1.42); };
    for (const [nm, key] of [['DadPlace', 'KDadPlate19'], ['DanPlace', 'KDanPlate19'], ['MomPlace', 'KMomPlate19'], ['MiaPlace', 'KMiaPlate19']]) MAP[key] = plc(nm);
    // where each one STANDS (feet on the tiles, 0.75 out from the long edge, facing the table): Dad + Daniel on the lens side (+Z)
    const st = (p, sz) => v3(p.x, flY, K0.z + TZ + sz * (1.15 / 2 + 0.62));
    MAP.KDad19 = st(MAP.KDadPlate19, 1); MAP.KDan19 = st(MAP.KDanPlate19, 1); MAP.KMom19 = st(MAP.KMomPlate19, -1); MAP.KMia19 = st(MAP.KMiaPlate19, -1);
    MAP.KStoolA19 = K(TX - 2.35, TZ + 1.4); MAP.KStoolB19 = K(TX + 2.6, TZ - 1.5);
    MAP.KGma19 = K(-5.6 + 1.25, -6.5 + 1.9); MAP.KDoor19 = K(-7.6, 0.8);   // Grandma by the fridge; the hall door (left wall)
    // outside the kitchen window: a sunny backyard (lawn, a fence, the neighbours' pastel houses, trees)
    const WC = wp(kr, 'WindowCentre'); const wz = WC ? WC.z : BACK;
    const pl = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; world.add(o); return o; };
    pl(110, 60, K0.x, wz - 32, K0.y - 0.05, M(0x8fbf6a, { map: E.tex('../textures/grass_col.jpg', 26, 14), name: 'K19Yard' }));
    for (let x = -12; x <= 12; x += 4) place('st_picket_fence', v3(K0.x + x, K0.y, wz - 7), 0, 1);
    const PAST = [0xf9c9da, 0xc4dcf6, 0xf8ecb4, 0xc5ecd8, 0xdccdf2];
    [['b', -18], ['c', -9], ['a', 0], ['d', 9], ['b', 18]].forEach(([v, x], k) => { const h = place('t17_house_' + v, v3(K0.x + x, K0.y, wz - 22), 0, 1.3);
      h.traverse(n => { if (n.isMesh && n.material.name === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PAST[k]); } }); });
    for (let k = 0; k < 9; k++) place(k % 3 ? 'nt_oak' : 'nt_birch', v3(K0.x - 26 + k * 6.5, K0.y, wz - 12 - hash(k, 21) * 5), hash(k, 22) * 6, 0.9 + hash(k, 23) * 0.4);
    W19.kitchenFloorY = flY; }

  // ================================================================================================ THE BATHROOM (14)
  { const B0 = MAP.Bath19 = v3(360, 0, -400), B = (x, y, z) => v3(B0.x + x, B0.y + y, B0.z + z);
    if (!MAP.Bath18) MAP.Bath18 = B0;
    const br = W19.bath = place('t18_bathroom', B0.clone(), 0, 1, null, { shadow: true });
    br.traverse(n => { if (n.isMesh && /MirrorSilver|MirrorFilm/.test(n.material.name)) { n.material.side = THREE.FrontSide; n.castShadow = false; if (/MirrorSilver/.test(n.material.name)) n.visible = false; } });
    { const mr = new Reflector(new THREE.PlaneGeometry(1.6, 1.88), { textureWidth: 512, textureHeight: 600, color: 0xd4dce2, clipBias: 0.003 });
      mr.position.copy(B0).add(v3(0, 2.3, -1.702)); mr.name = 'BathMirror19'; world.add(mr); W19.mirror = mr; }
    invFloor(B0.clone(), 3.9, 3.3);
    // THE TOILET against the back wall (z -1.7), left of the vanity (x -0.75 .. 0.75), clear of the towel on the left wall
    const tl = W19.toilet = place('t19_toilet', B(-1.42, 0, -1.69), 0, 1, null, { shadow: true });
    const lid = tl.getObjectByName('Lid'), seat = tl.getObjectByName('Seat');
    if (lid) home(lid); if (seat) home(seat);
    SET.toilet19 = ({ lid: kl = 0, seat: ks = 0, t = 0, chatter = 0 } = {}) => {
      const ch = chatter * Math.max(0, Math.sin(t * 2 * PI * 5.5)) * 0.09;   // a little chomp-chomp while it rises
      if (lid) lid.rotation.x = -1.48 * Math.min(1, kl) - (kl > 0.02 && kl < 0.98 ? ch : 0);
      if (seat) seat.rotation.x = -1.44 * Math.min(1, ks); };
    MAP.BathToilet19 = B(-1.42, 0, -1.2); MAP.BathSink19 = B(0.05, 0, -0.78); MAP.BathDoor19 = B(-1.0, 0, 1.25); }

  // ================================================================================================ THE STANDING-DESK CLASSROOM (4, 13)
  { const C0 = MAP.Class19 = v3(460, 0, -400), C = (x, y, z) => v3(C0.x + x, C0.y + y, C0.z + z);
    const cr = W19.classroom = place('t19_classroom', C0.clone(), 0, 1, null, { shadow: true });
    invFloor(C0.clone(), 9.9, 8.9);
    invFloor(C(-6.72, 0, 2.6), 3.1, 5.9);   // the hallway stub behind the door
    const front = cr.getObjectByName('WallFront'); if (front) home(front, true);
    SET.classFront19 = vis => { if (front) front.visible = !!vis; };
    SET.classDesks19 = [];
    const XS = [-3.4, -1.7, 0, 1.7, 3.4], ZS = [-1.4, -0.1, 1.2, 2.5];
    for (const [j, z] of ZS.entries()) for (const [i, x] of XS.entries()) {
      const p = C(x + 0.06 * (hash(i, j) - 0.5), 0, z + 0.06 * (hash(j, i + 7) - 0.5)), ry = 0.04 * (hash(i + 3, j) - 0.5);
      place('t19_standing_desk', p, ry, 1, null, { shadow: true }); SET.classDesks19.push({ p, kid: p.clone().add(v3(0, 0, 0.62)) }); }
    MAP.ClassTeacher19 = wp(cr, 'Teacher') || C(-3.3, 0, -3.35); MAP.ClassTeacher19.y = C0.y;
    MAP.ClassDoorOut19 = wp(cr, 'DoorOut') || C(-6.46, 0, 2.8); MAP.ClassDoorOut19.y = C0.y;
    MAP.ClassDoorIn19 = wp(cr, 'DoorIn') || C(-4.36, 0, 2.6); MAP.ClassDoorIn19.y = C0.y;
    MAP.ClassPhotoCam19 = wp(cr, 'PhotoCam') || C(0, 1.7, 3.6);
    MAP.ClassLineup19 = wp(cr, 'Lineup') || C(0, 0, -2.4); MAP.ClassLineup19.y = C0.y;
    MAP.ClassPhoto19 = C(-4.92, 2.15, -1.6); }

  // ================================================================================================ THE BUS INTERIOR (5 cutaway)
  { const U0 = MAP.Bus19 = v3(500, 0, -400), U = (x, y, z) => v3(U0.x + x, U0.y + y, U0.z + z);
    const bus = W19.bus = place('t19_bus', U0.clone(), 0, 1, null, { shadow: true });
    invFloor(U0.clone(), 3.1, 11.9);
    MAP.BusDriver19 = wp(bus, 'Driver') || U(-0.85, 0, -4.4); MAP.BusDriver19.y = U0.y;
    MAP.BusWheel19 = wp(bus, 'WheelC');
    MAP.BusAisle19 = [0, 1, 2, 3].map(k => { const p = wp(bus, 'Aisle' + k) || U(0, 0, -1.8 + 1.5 * k); p.y = U0.y; return p; });
    // the street outside: a painted strip (sky, pastel houses, trees, a fence, the kerb) on both sides + ahead; it scrolls
    const street = E.canvasTex(2048, 512, (g, w, h) => {
      const sk = g.createLinearGradient(0, 0, 0, h * 0.7); sk.addColorStop(0, '#9fd0ff'); sk.addColorStop(1, '#e6f3ff'); g.fillStyle = sk; g.fillRect(0, 0, w, h);
      for (let k = 0; k < 6; k++) { g.fillStyle = 'rgba(255,255,255,0.85)'; const x = hash(k, 3) * w, y = 40 + hash(k, 4) * 80; for (let j = 0; j < 4; j++) { g.beginPath(); g.ellipse(x + j * 34, y + (j % 2) * 8, 46, 24, 0, 0, 2 * PI); g.fill(); } }
      const PC = ['#f9c9da', '#c5ecd8', '#c4dcf6', '#f8ecb4', '#dccdf2', '#fad6b8'];
      for (let k = 0; k < 9; k++) { const x = k * w / 9 + 20, hw = 150 + hash(k, 5) * 40, hh = 150 + hash(k, 6) * 40, base = h * 0.74;
        g.fillStyle = '#5f9a4a'; g.beginPath(); g.ellipse(x + hw + 40, base - 90, 50, 70, 0, 0, 2 * PI); g.fill(); g.fillStyle = '#7a5a3a'; g.fillRect(x + hw + 34, base - 40, 12, 40);
        g.fillStyle = PC[k % PC.length]; g.fillRect(x, base - hh, hw, hh);
        g.fillStyle = ['#ffffff', '#d8e4f2', '#f2d6cc'][k % 3]; g.beginPath(); g.moveTo(x - 14, base - hh); g.lineTo(x + hw / 2, base - hh - 70); g.lineTo(x + hw + 14, base - hh); g.fill();
        g.fillStyle = '#bfe0f6'; g.fillRect(x + 20, base - hh + 30, 40, 40); g.fillRect(x + hw - 60, base - hh + 30, 40, 40);
        g.fillStyle = '#a26a44'; g.fillRect(x + hw / 2 - 18, base - 70, 36, 70); }
      g.fillStyle = '#f4f4ee'; for (let x = 0; x < w; x += 24) g.fillRect(x, h * 0.74 - 34, 8, 34); g.fillRect(0, h * 0.74 - 26, w, 6);
      g.fillStyle = '#9fd07a'; g.fillRect(0, h * 0.74, w, h * 0.06); g.fillStyle = '#d8d2c8'; g.fillRect(0, h * 0.8, w, h * 0.08); g.fillStyle = '#8a8c92'; g.fillRect(0, h * 0.88, w, h * 0.12); });
    street.wrapS = THREE.RepeatWrapping; street.repeat.set(1, 1);
    const sMat = new THREE.MeshBasicMaterial({ map: street, name: 'BusStreet19', fog: false, toneMapped: true });
    const strips = [];
    for (const sx of [-1, 1]) { const g = new THREE.PlaneGeometry(26, 6.5); const m = new THREE.Mesh(g, sMat.clone()); m.material.map = street.clone(); m.material.map.needsUpdate = true;
      m.position.copy(U(sx * 4.2, 1.4, 0)); m.rotation.y = -sx * PI / 2; world.add(m); strips.push([m, sx]); }
    const ahead = new THREE.Mesh(new THREE.PlaneGeometry(9, 5.5), sMat.clone()); ahead.material.map = street.clone(); ahead.material.map.repeat.set(0.3, 1); ahead.material.map.needsUpdate = true;
    ahead.position.copy(U(0, 1.4, -8.2)); world.add(ahead);
    SET.bus19 = ({ t = 0, speed = 0.12 } = {}) => { for (const [m, sx] of strips) m.material.map.offset.x = ((sx > 0 ? -1 : 1) * t * speed) % 1; ahead.material.map.offset.x = 0.35 + 0.01 * Math.sin(t * 0.7); };
    SET.bus19({}); }

  // ================================================================================================ TOWN WINDOWS + DUST
  SET.windows19 = (u = 1, o = {}) => { const k = o.k ?? 1;
    for (const m of E.windowMats) { if (m.name !== 'Window') continue; const hx = m.userData.hx ?? 0; const h = hash(Math.round(hx * 7.13) & 4095, 19);
      const on = sm(h - 0.04, h + 0.04, u * 1.08 - 0.04); m.emissive.set(0xffc060); m.emissiveIntensity = 1.6 * k * on; } };
  { const DU = SET.billboards ? SET.billboards('Dust19', 320, { col: 0xe8dcc8, near: 0.8, ground: 0.05, order: 3 }) : null; W19.dustLayer = DU;
    SET.dust19 = (p, t0, t, o = {}) => { if (!DU) return; const age = t - t0, dur = o.dur ?? 2.4; if (age < 0 || age > dur) return;
      const n = o.n ?? 48, R = o.r ?? 4, Hh = o.h ?? 1.6, S0 = o.s ?? 1.6, K = o.k ?? 1, seed = o.seed ?? 5;
      if (o.col !== undefined) DU.U.uCol.value.set(o.col);
      for (let i = 0; i < n; i++) { const a = hash(i, seed) * 2 * PI, rr = 0.35 + 0.65 * Math.sqrt(hash(i, seed + 1)), sp = 0.6 + 0.8 * hash(i, seed + 2);
        const ph = Math.min(1, age / dur), out = 1 - Math.exp(-3.2 * age * sp);
        const r = R * rr * out, y = (p.y || 0) + 0.15 + Hh * (0.3 + 0.7 * hash(i, seed + 3)) * (1 - Math.exp(-1.6 * age));
        const size = S0 * (0.5 + 0.8 * hash(i, seed + 4)) * (0.6 + 1.2 * out);
        const al = K * 0.55 * sm(0, 0.08, age) * (1 - sm(0.45, 1, ph));
        DU.add(p.x + Math.cos(a) * r, y, p.z + Math.sin(a) * r, size, hash(i, seed + 5) * 6.28 + age * 0.4 * (hash(i, seed + 6) - 0.5), al, 0.6 + 0.4 * hash(i, seed + 7)); } };
    SET.puff19 = (p, t0, t, o = {}) => SET.dust19(p, t0, t, { r: 0.6, n: 10, dur: 0.9, h: 0.5, s: 0.5, ...o }); }
  W19.ok = true;
  return W19;
}
