// Video #5 "Dad's New Boat": the shared story layer (docs/bt_scaffold.md).
// Sets (bt_* GLBs placed once in one world, docs/bt_assets_sets.md), props and the monster (docs/bt_assets_props.md), set frames,
// ground height, the cast (web/lib/bt_cast.js, docs/bt_cast.md), crowds, looks per scene, movable / hand props, the flat sea,
// and the per-frame reset. Act modules (act1.js, act2.js, act3.js) receive the object build() returns as `C` and must not
// place sets of their own: anything shared goes in here so the reset knows about it.
// Every bt_ GLB loaded here passed `node src/model_qa.js --gate --look` (assets/<name>.qa.json verdict PASS, sha1 = the file)
// and its turntable sheet (build/qa/<name>_sheet.jpg) was looked at before it was wired in.
import { BT_CAST, BT_CROWDS, BT_ROLES, BT_AVATARS, btMakeOpts, btDress } from '../lib/bt_cast.js';
import { ROLES } from '../lib/crowd.js';
Object.assign(ROLES, BT_ROLES); // the dock crowd's roles (oilskins, knits, aprons, muted own clothes), once, before any buildCrowd

// ---------------------------------------------------------------------------------------------------------- assets
const SETS = ['bt_town', 'bt_dock', 'bt_boat_shed', 'bt_harbor_mouth', 'bt_seabed', 'bt_sea_flat', 'bt_kitchen', 'bt_bedroom',
  'bt_boat_trawler', 'bt_boat_skiff'];
// movable things (hidden every frame; C.put / C.hold / C.boat show one for the frame). key -> asset
const MOVABLE = {
  boat: 'bt_boat_new', tarp: 'bt_boat_tarp', old: 'bt_boat_old', broken: 'bt_boat_broken',
  shape: 'bt_sea_shape', seaShadow: 'bt_sea_shadow', mback: 'bt_monster_back', eye: 'bt_monster_eye', jaws: 'bt_monster_jaws', mshadow: 'bt_monster_shadow',
  bowl: 'bt_name_bowl', key: 'bt_boat_key', contract: 'bt_contract', sign: 'bt_sign_deal', wallet: 'bt_wallet', glasses: 'bt_glasses',
  pancakes: 'bt_pancakes', paint: 'bt_paint_can', brush: 'bt_paint_brush', ladder: 'bt_ladder', knife: 'bt_knife',
  rope: 'bt_rope_throw', moor: 'bt_rope_moor', coil: 'bt_rope_coil', oar: 'bt_oar', anchor: 'bt_anchor',
  crate: 'bt_crate', fishCrate: 'bt_fish_crate', fish: 'bt_fish', lantern: 'bt_lantern', lampPost: 'bt_lantern_post',
};
export const ASSETS = [...new Set([...SETS, ...Object.values(MOVABLE)])];
export const AVATARS = BT_AVATARS; // the cast avatars + the hair donor (av_crowd_05); scene.js loads every av_crowd_* anyway

// ---------------------------------------------------------------------------------------------------------- set frames
// World offsets of every set (three.js units, Y up, sea level y 0 outdoors). The outdoor sets share one world: the town's quay
// edge runs along x at z 0, the dock runs out from it to z +40, Dad's shed fills the town's ShedLot at x 40, the breakwaters
// and black rocks of the harbor mouth sit at z +95. The interiors are far away on their own. SUB specs can author in set-local
// coordinates with fr: '<key>'.
export const FR = {
  T: [0, 0, 0],          // bt_town (street y 1.50 z -20.3..-0.5, coping 1.53, terraces 9.55 / 17.55; Daniel's house x 20.4 row 1)
  D: [0, 0, 0],          // bt_dock (deck y 1.55, x -5..5, z -0.4..40; MayorSpot (0, 2.4, 35.5), DanielSpot (0, 1.55, 31.6))
  B: [40, 0, 0],         // bt_boat_shed (floor 1.51; BoatCradle (0, 2.06, -6.5) local; slipway to local z 10.9)
  M: [0, 0, 95],         // bt_harbor_mouth (breakwater top 2.2; SailIn -30 -> SailGap 0 -> SailOut 40 -> SailFar 130 local z)
  K: [-1600, 0, 0],      // bt_kitchen (x +-5.5, z +-4.5, floor 0, table top 1.152)
  R: [-1700, 0, 0],      // bt_bedroom (x +-4.5, z +-4, floor 0; window on the back wall at z -4 shows the night harbor)
};
const WL = { boat: 0.60, old: 0.55, broken: 0.55 }; // waterlines: a hull floats at y = waterY - WL

export function build(E) {
  const { THREE, PI, v3, clamp, ease, world, scene, place, CH, CUR, FRAMES, WALLS, STAGE_RESET, CAP_COL, makeChar, AV_SCALE, AVMETA, RBX,
    buildCrowd, crowdDeps, CROWDS, setGround, std, look, warm, prac, red, hemi, fill, FC, MV } = E;
  const V = (k, x = 0, y = 0, z = 0) => v3(FR[k][0] + x, FR[k][1] + y, FR[k][2] + z); // set-local -> world
  for (const k in FR) FRAMES[k] = v3(...FR[k]);
  const warned = new Set(), warn = m => { if (!warned.has(m)) { warned.add(m); console.warn(m); } };

  // ---- per-frame rest state: any node an act animates must be registered (C.node() does it), the reset puts it back
  const REST = [];
  const rest = n => { if (n && !n.userData.__rest) { n.userData.__rest = 1; REST.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone(), n.visible]); } return n; };
  const resetRest = () => { for (const [n, p, q, s, v] of REST) { n.position.copy(p); n.quaternion.copy(q); n.scale.copy(s); n.visible = v; } };

  // ---- the sets (static, always present)
  const S = {};
  S.town = place('bt_town', V('T'), 0, 1, null, { shadow: true });
  S.dock = place('bt_dock', V('D'), 0, 1, null, { shadow: true });
  S.shed = place('bt_boat_shed', V('B'), 0, 1, null, { shadow: true });
  S.mouth = place('bt_harbor_mouth', V('M'), 0, 1, null, { shadow: true });
  S.seabed = place('bt_seabed', v3(0, 0, 0), 0, 1, null, { shadow: false });
  S.kitchen = place('bt_kitchen', V('K'), 0, 1, null, { shadow: true });
  S.bedroom = place('bt_bedroom', V('R'), 0, 1, null, { shadow: true });
  // the sea: one flat opaque plane in one colour per look (REFERENCE_V2 §14.15: no waves, no reflections), its own material
  S.sea = place('bt_sea_flat', v3(0, 0, 0), 0, 1, null, { clone: true, shadow: false });
  let seaMat = null, seaMesh = null; S.sea.traverse(n => { if (n.isMesh) { seaMat = n.material; seaMesh = n; n.receiveShadow = true; } });
  // QA: the RoomEnvironment sheen + the sun's specular put a soft white haze blob on the flat sea at every low lens (60-71 s,
  // the swimmer shots). The sea is matte and gets no environment light (the face-decal trick: an explicit map at intensity 0).
  if (seaMat) { seaMat.roughness = 1; seaMat.metalness = 0; if (scene.environment) { seaMat.envMap = scene.environment; seaMat.envMapIntensity = 0; } seaMat.needsUpdate = true; }
  // under a low sun (storm / dusk / night) the dock piles laid long black shafts across the water: those looks get no sea shadow
  const seaShade = on => { if (seaMesh) seaMesh.receiveShadow = on; };
  const SEA = { day: 0x2e4a5c, grey: 0x34495a, storm: 0x395066, dusk: 0x2e3a56, night: 0x0a1522 };
  const seaCol = h => { if (seaMat) seaMat.color.setHex(h); };
  // the underside of the surface and a closed fog-coloured dome, only in the underwater look (the sky never shows under water)
  const under = new THREE.Group(); world.add(under); under.visible = false;
  { const ceil = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), new THREE.MeshStandardMaterial({ color: 0x5f8fa8, roughness: 0.6, emissive: 0x1c3a4c, emissiveIntensity: 0.6 }));
    ceil.rotation.x = PI / 2; ceil.position.set(0, -0.03, 60); under.add(ceil); // faces down (culled from above)
    const dome = new THREE.Mesh(new THREE.SphereGeometry(140, 32, 16), new THREE.MeshBasicMaterial({ color: 0x1a3448, side: THREE.BackSide, fog: false }));
    dome.position.set(0, -6, 45); dome.scale.y = 0.45; under.add(dome); }

  // the harbor fleet: trawlers and skiffs at the town berths and on the dock's west side, one hull colour each (many boats)
  const fleet = [];
  { const at0 = (s, n) => s.getObjectByName(n).getWorldPosition(v3(0, 0, 0));
    const F = [['bt_boat_trawler', at0(S.town, 'QuayBoat_0'), PI / 2, '#C0392B'], ['bt_boat_skiff', at0(S.town, 'QuayBoat_1'), PI / 2, '#2E8B57'],
      ['bt_boat_skiff', at0(S.town, 'QuayBoat_2'), PI / 2, '#E3B23C'], ['bt_boat_trawler', at0(S.town, 'QuayBoat_3'), PI / 2, '#2E8B57'],
      ['bt_boat_trawler', at0(S.dock, 'FleetA'), PI, '#E3B23C'], ['bt_boat_skiff', at0(S.dock, 'FleetB'), PI, '#C0392B']];
    F.forEach(([a, p, ry, col], k) => { const ob = place(a, p, ry, 1, { Hull: col }, { shadow: true }); fleet.push({ ob, y: p.y, ry, ph: k * 1.7 }); }); }
  S.fleet = fleet.map(f => f.ob);
  const bob = (ob, t, ph = 0, y0 = 0, a = 1) => { ob.position.y = y0 + 0.05 * a * Math.sin(t * 1.3 + ph); ob.rotation.x = 0.03 * a * Math.sin(t * 0.9 + ph); ob.rotation.z = 0.025 * a * Math.sin(t * 1.1 + ph * 1.3); };

  // cut-away walls (SUB spec cut: ['kitchen.front', ...]): registered by name so cutWalls() can hide them per sub-shot
  const wall = (key, set, name) => { const n = S[set].getObjectByName(name); if (n) (WALLS[key] = WALLS[key] || []).push(n); };
  for (const w of ['WallFront', 'WallBack', 'WallLeft', 'WallRight', 'Ceiling']) { const k = w.replace('Wall', '').toLowerCase(); wall('kitchen.' + k, 'kitchen', w); wall('bedroom.' + k, 'bedroom', w); wall('shed.' + k, 'shed', w); }

  // Glow* materials (the bedroom diorama's moon and stars, the lantern glass, the monster eye) do not match the engine's GLOWS
  // rule (Window / LampGlass / Glow): they are lit here by the night looks and put back by the reset
  const glowMats = [];
  for (const k in S) if (S[k] && S[k].traverse) S[k].traverse(n => { if (n.isMesh && /^Glow/.test(n.material.name || '') && !glowMats.includes(n.material)) glowMats.push(n.material); });
  const glow0 = glowMats.map(m => [m.emissive.clone(), m.emissiveIntensity]);
  const glowOn = (k = 1.4) => { for (const m of glowMats) { m.emissive.copy(m.color); m.emissiveIntensity = k; } };

  // ---- named nodes: C.node('shed', 'StepLadder') returns the node (registered for the reset) ; C.at('dock', 'MayorSpot') its world point
  const node = (set, name) => { const n = S[set] && S[set].getObjectByName(name); if (!n) warn('common: no node ' + set + ' ' + name); return rest(n); };
  const at = (set, name, dy = 0) => { const n = S[set] && S[set].getObjectByName(name); if (!n) { warn('common: no node ' + set + ' ' + name); return v3(0, 0, 0); } n.updateWorldMatrix(true, false); return n.getWorldPosition(v3(0, 0, 0)).add(v3(0, dy, 0)); };
  // the hide / show groups (rest state = visible): Bunting (dock), DadCoat (kitchen), StepLadder (shed), Blanket / BlanketMia (bedroom)
  for (const [s, n] of [['dock', 'Bunting'], ['kitchen', 'DadCoat'], ['kitchen', 'DoorOut'], ['shed', 'StepLadder'], ['bedroom', 'Blanket'], ['bedroom', 'BlanketMia'], ['bedroom', 'Door']]) node(s, n);

  // ---- QA: the dock bunting flutters in the wind (it hung dead still: a frozen festival). Each flag (a thin prism hanging
  // 0.62 u under its line) swings about its top edge across the line, two sines per flag with its own phase; a function of
  // the absolute time (no state), so it carries across cuts. The flags are found once by welding the vertices by position.
  const FLAGS = [];
  { const B = S.dock.getObjectByName('Bunting');
    if (B) B.traverse(n => {
      if (!n.isMesh || !/^Flag\d/.test(n.material && n.material.name || '')) return;
      const g = n.geometry = n.geometry.clone(), P = g.attributes.position, N = P.count, p0 = Float32Array.from(P.array);
      const par = new Int32Array(N).map((_, k) => k), fd = k => { while (par[k] !== k) k = par[k] = par[par[k]]; return k; };
      const un = (a, b) => { a = fd(a); b = fd(b); if (a !== b) par[a] = b; };
      const key = new Map(); for (let k = 0; k < N; k++) { const q = Math.round(p0[3 * k] * 1e3) + ',' + Math.round(p0[3 * k + 1] * 1e3) + ',' + Math.round(p0[3 * k + 2] * 1e3); if (key.has(q)) un(k, key.get(q)); else key.set(q, k); }
      const I = g.index ? g.index.array : null; const T = I ? I.length : N;
      for (let k = 0; k < T; k += 3) { const a = I ? I[k] : k, b = I ? I[k + 1] : k + 1, c = I ? I[k + 2] : k + 2; un(a, b); un(b, c); }
      const C = new Map(); for (let k = 0; k < N; k++) { const r = fd(k); if (!C.has(r)) C.set(r, []); C.get(r).push(k); }
      const hang = new Float32Array(N), nx = new Float32Array(N), nz = new Float32Array(N), ph = new Float32Array(N), top = new Float32Array(N);
      let f = 0;
      for (const vs of C.values()) {
        let y1 = -1e9, y0 = 1e9, cx = 0, cz = 0; for (const k of vs) { const y = p0[3 * k + 1]; y1 = Math.max(y1, y); y0 = Math.min(y0, y); cx += p0[3 * k]; cz += p0[3 * k + 2]; }
        cx /= vs.length; cz /= vs.length; let sxx = 0, szz = 0, sxz = 0;
        for (const k of vs) { const dx = p0[3 * k] - cx, dz = p0[3 * k + 2] - cz; sxx += dx * dx; szz += dz * dz; sxz += dx * dz; }
        const th = 0.5 * Math.atan2(2 * sxz, sxx - szz), ax = Math.cos(th), az = Math.sin(th); // the line direction (widest spread)
        const hgt = y1 - y0, phase = (f++ * 2.399) % (2 * PI);
        for (const k of vs) { top[k] = y1; hang[k] = hgt > 0.3 && hgt < 1.0 ? (y1 - p0[3 * k + 1]) : 0; nx[k] = -az; nz[k] = ax; ph[k] = phase; }
      }
      g.computeBoundingSphere(); g.boundingSphere.radius += 0.8;
      FLAGS.push({ P, p0, hang, nx, nz, ph, top, N });
    });
  }
  let wind = 1, windT = 0; // per look: 1 by day, 1.6 in the storm (the storm look re-runs the flutter)
  const flutter = t => {
    for (const F of FLAGS) { const a = F.P.array;
      for (let k = 0; k < F.N; k++) { const d = F.hang[k]; if (!d) continue; const p = F.ph[k];
        const th = wind * (0.22 + 0.16 * Math.sin(t * 2.6 + p)) * Math.sin(t * (12.5 + 1.5 * Math.sin(p)) + p * 3) + 0.18 * wind; // a lean downwind + a fast flap
        const o = d * Math.sin(th); a[3 * k] = F.p0[3 * k] + F.nx[k] * o; a[3 * k + 2] = F.p0[3 * k + 2] + F.nz[k] * o; a[3 * k + 1] = F.top[k] - d * Math.cos(th); }
      F.P.needsUpdate = true; }
  };

  // ---- ground height (walk / crowd feet). Sea level 0 everywhere else (a swimmer sets his own y). Interiors: floor 0.
  setGround((x, z) => {
    if (x < -1000) return 0;                                                           // kitchen, bedroom
    if (Math.abs(x) <= 5 && z >= -0.5 && z <= 40) return 1.55;                         // the dock deck
    const lx = x - FR.B[0];
    if (Math.abs(lx) <= 6.4 && z > -13.9 && z <= 0.2) return 1.51;                     // the shed floor
    if (Math.abs(lx) <= 3.8 && z > 0.2 && z <= 10.9) return 1.51 - 1.81 * (z - 0.2) / 10.7; // the slipway into the water
    if (z > -0.6 && z <= 0.15 && Math.abs(x) < 280) return 1.53;                       // the quay coping
    if (z > -20.3 && z <= -0.6 && Math.abs(x) < 280) {                                 // the cobbled quay street (+ the stone stair to T1)
      if (x >= -49 && x <= -36 && z < -16.5 && z > -19) return 1.5 + (9.55 - 1.5) * clamp((x + 49) / 13);
      return 1.5;
    }
    if (z > -41 && z <= -21 && Math.abs(x) <= 73) return 9.55;                         // terrace 1
    if (z > -76.5 && z <= -41 && Math.abs(x) <= 73) return 17.55;                      // terrace 2
    if (z > 92 && z < 98.2 && Math.abs(x) >= 9 && Math.abs(x) <= 73) return 2.2;       // the breakwater tops
    return 0;
  });

  // ---- the cast (docs/bt_cast.md): dan mia mia_pj mom dad mayor fish1 fish2 guard; caption colours from BT_CAST[id].cap
  for (const id of Object.keys(BT_CAST)) {
    const o = btMakeOpts(id); o.face = FC.faceKey(o.face);
    makeChar(id, o); btDress({ THREE, RBX, AV_SCALE, AVMETA }, CH[id]); CAP_COL[id] = BT_CAST[id].cap;
  }
  // the person's face set: FACE('mia').scream -> 'c_scream'. Daniel's glasses fly off on line 25 ("My glasses flew off"):
  // FACE('dan', i) gives the dn_ (glasses drawn) set for lines <= 25 and the plain set from line 26 on.
  const DAN_PLAIN = { base: 'c_neutral', talk: 'c_talk', worried: 'c_worried', sad: 'c_sad', fear: 'c_terror', scream: 'c_scream', cough: 'c_squeeze',
    brave: 'c_brave', tears: 'c_tears', happy: 'c_happy', laugh: 'c_grin', shock: 'c_shock' };
  const FACE = (id, i = 0) => (id === 'dan' && i >= 26 ? DAN_PLAIN : BT_CAST[id].faces);
  for (const f of [...Object.values(DAN_PLAIN), ...Object.values(BT_CAST).flatMap(c => Object.values(c.faces))]) if (!FC.FACE_FILES.includes(f)) warn('common: face file missing ' + f);

  // ---- crowds (lib/crowd.js); a shot poses one with E.crowd(name, TL)
  const D = crowdDeps(), gy = E.gy;
  { const lo = at('dock', 'CrowdMin'), hi = at('dock', 'CrowdMax');   // the whole town on the dock, facing the mayor's crate (+Z)
    CROWDS.dock = buildCrowd(D, { ...BT_CROWDS.dock, n: 60, seed: 5, ground: gy, layout: { type: 'box', x: (lo.x + hi.x) / 2, z: (lo.z + hi.z) / 2, w: hi.x - lo.x, d: hi.z - lo.z, heading: PI } }); }
  CROWDS.fishers = buildCrowd(D, { ...BT_CROWDS.fishers, n: 10, seed: 2, ground: gy, layout: { type: 'box', x: -2, z: -4.5, w: 30, d: 4, heading: PI } }); // the quay, facing the sea
  CROWDS.quay = buildCrowd(D, { ...BT_CROWDS.dock, n: 24, seed: 8, ground: gy, layout: { type: 'box', x: 0, z: -9, w: 80, d: 6, heading: PI / 2 } });  // townsfolk on the quay street (aerial)

  // ---- movable things: hidden every frame; C.put(key, pos, ry, s, { rx, rz }) shows one for this frame
  const MOV = {};
  const addMov = (key, asset, o = {}) => { const ob = place(asset, v3(0, 0, 0), 0, 1, null, { clone: true, shadow: true, ...o }); ob.visible = false; MOV[key] = ob;
    ob.traverse(n => { if (n.name) rest(n); }); return ob; };
  for (const [k, a] of Object.entries(MOVABLE)) if (k !== 'tarp') addMov(k, a);
  // the tarp has the boat's origin: it is a child of the boat root, so it rocks and sails with it (C.boat({ tarp }))
  MOV.tarp = place('bt_boat_tarp', v3(0, 0, 0), 0, 1, null, { clone: true, shadow: true, parent: MOV.boat }); MOV.tarp.traverse(n => { if (n.name) rest(n); });
  const tarpMesh = MOV.tarp.getObjectByName('TarpCloth'); if (tarpMesh) tarpMesh.frustumCulled = false; // morphs do not grow the bounds
  // the flat dark silhouettes slide on the water: drawn after the sea, no depth write (bt_assets_sets §10.2)
  for (const k of ['seaShadow', 'mshadow']) MOV[k].traverse(n => { if (n.isMesh) { n.material = n.material.clone(); n.material.depthWrite = false; n.material.transparent = true; n.renderOrder = 2; n.castShadow = false; n.receiveShadow = false; } });
  const morphs = []; for (const k in MOV) MOV[k].traverse(n => { if (n.isMesh && n.morphTargetInfluences) morphs.push(n); });
  const put = (key, pos, ry = 0, s = 1, o = {}) => { const ob = MOV[key]; ob.visible = true; ob.position.copy(pos); ob.rotation.set(o.rx || 0, ry, o.rz || 0); ob.scale.setScalar(s); return ob; };
  // a hand prop in a fist: MV.weld puts its `Grip` empty on the hand's R6 grip after every pose (FIX_PLAN B7; never world space)
  const hold = (key, id, side = 'R', o = {}) => { const ob = MOV[key]; ob.visible = true; ob.scale.setScalar(o.s || 1); MV.weld(ob, id, side, o); return ob; };
  // a world point of a named empty inside a movable thing, after it has been put this frame: C.mpt('boat', 'DeckSpot')
  const mpt = (key, name, dy = 0) => { const ob = MOV[key], n = ob.getObjectByName(name); if (!n) { warn('common: no node ' + key + ' ' + name); return ob.position.clone(); }
    ob.updateMatrixWorld(true); return n.getWorldPosition(v3(0, 0, 0)).add(v3(0, dy, 0)); };
  // a floating hull: put it at the water (y 0) on its own waterline. o.dry: pos is the keel point (the shed cradle).
  const floatAt = (key, pos, ry = 0, o = {}) => put(key, o.dry ? pos : v3(pos.x, (pos.y || 0) - WL[key], pos.z), ry, 1, o);
  // Dad's new boat. o: { dry, t (bob clock), bob: amplitude, sail: 'furled' | 'full' | 'slack', name: false (an unpainted hull),
  //   tarp: false | true (covered) | { Lift, Fold, Billow, Peel, Fly, FlapA, FlapB } (morph weights), boom: sail swing (rad), tiller }
  const morph = (mesh, W) => { if (!mesh || !mesh.morphTargetDictionary) return; for (const [k, v] of Object.entries(W)) { const j = mesh.morphTargetDictionary[k]; if (j !== undefined) mesh.morphTargetInfluences[j] = v; } };
  const boat = (pos, ry = 0, o = {}) => {
    const b = floatAt('boat', pos, ry, o); if (o.t !== undefined) bob(b, o.t, 0.4, b.position.y, o.bob ?? 1);
    const sail = o.sail || 'furled'; for (const s of ['Furled', 'Full', 'Slack']) { const n = b.getObjectByName('Sail' + s); if (n) n.visible = sail === s.toLowerCase(); }
    if (o.boom) b.getObjectByName('Sail').rotation.y = o.boom; if (o.tiller) b.getObjectByName('Tiller').rotation.y = o.tiller;
    if (o.name === false) for (const n of ['NameF', 'NameB']) b.getObjectByName(n).visible = false;
    MOV.tarp.visible = !!o.tarp; if (o.tarp && typeof o.tarp === 'object') morph(tarpMesh, o.tarp);
    return b;
  };

  // ---- looks per scene. Each takes the focus point (the shadow / key centre). Built on the engine's looks with the
  // LOOK_WORLD §5.4 values: true blacks (lift 0), no day vignette, tone <= 0.06, bloom on emitters only, the sea's own colour.
  // morning: Daniel goes down to the harbor slip (low warm sun) | day: Picking Day noon on the dock (the clean bright look)
  // grey: the grey sea / town aerial / swimming (cool overcast) | storm: the dusk storm (the old boat on the rocks; the monster
  // and the escape) | dusk: the open sea at sunset (the ending) | night: the harbor and the bedroom at night (navy + warm lamp)
  // kitchen: the morning kitchen (warm interior day) | kitchenNight: the kitchen by lamp ("We can't fix it") | under: under water
  const LS = E.LOOKS, sunV = a => v3(...a);
  const mk = (k, base, o) => { LS[k] = { ...LS[base], name: k, ...o, vig: { ...LS[base].vig, ...(o.vig || {}) }, target: LS[base].target }; };
  mk('btMorning', 'morning', { sky: 'dawn', fog: [0xe8c8a8, 110, 480], hemi: [0xd8e4f4, 0x8a7a62, 1.5], sun: [0xffd6a8, 3.3, sunV([-30, 26, 24])], exp: 1.05,
    css: 'saturate(0.85) contrast(1.10)', bloom: [0.82, 3.2, 0.15], tone: ['rgba(255,214,170,0.06)', 'rgba(150,160,190,0.04)'], lift: [0, 0, 0], vig: { a: 0 }, env: 0.12 });
  mk('btDay', 'day', { sky: 'day2', fog: [0xb4c8d8, 120, 500], hemi: [0xc4dcff, 0x8a7a62, 1.5], sun: [0xfff1d6, 3.4, sunV([28, 34, -12])], exp: 1.05,
    css: 'saturate(0.85) contrast(1.10)', bloom: [0.82, 3.2, 0.15], tone: ['rgba(255,225,180,0.06)', 'rgba(160,170,200,0.04)'], lift: [0, 0, 0], vig: { a: 0 }, env: 0.12 });
  mk('btGrey', 'cold', { sky: 'cold', fog: [0x9db4c6, 90, 420], hemi: [0xcfe0f2, 0x7a828c, 1.6], sun: [0xf2f4ff, 2.4, sunV([30, 40, -20])], exp: 1.05,
    css: 'saturate(0.85) contrast(1.10)', bloom: [0.82, 3.2, 0.15], tone: ['rgba(200,215,240,0.05)', 'rgba(110,130,170,0.05)'], lift: [0, 0, 0], vig: { a: 0 }, env: 0.12 });
  mk('btStorm', 'dusk', { sky: 'dusk', fog: [0x5a4e66, 60, 300], hemi: [0xb0a2bc, 0x3e3646, 1.75], sun: [0xff9a62, 2.9, sunV([-50, 16, -40])], exp: 1.12, // QA: act 3 sat at luma 30-60
    css: 'saturate(0.85) contrast(1.12)', bloom: [0.74, 3.4, 0.25], tone: ['rgba(255,150,100,0.06)', 'rgba(60,50,90,0.06)'], lift: [0, 0, 0], vig: { a: 0.06 }, env: 0.08 });
  mk('btDusk', 'dusk', { sky: 'dusk', fog: [0x8a5448, 80, 360], hemi: [0xd8a0a0, 0x4a2c30, 1.4], sun: [0xff9a52, 3.4, sunV([-50, 16, -40])], exp: 1.1,
    css: 'saturate(0.85) contrast(1.10)', bloom: [0.74, 3.2, 0.3], tone: ['rgba(255,160,100,0.07)', 'rgba(90,60,90,0.05)'], lift: [0, 0, 0], vig: { a: 0.1 }, env: 0.08 });
  mk('btNight', 'night', { sky: 'night2', fog: [0x08101e, 40, 220], hemi: [0x6878a8, 0x14161e, 0.7], sun: [0xb8c8f0, 1.3, sunV([-30, 50, -40])], exp: 0.95,
    css: 'saturate(0.85) contrast(1.12)', bloom: [0.74, 3.6, 0.35], tone: ['rgba(110,120,160,0.05)', 'rgba(34,40,70,0.06)'], lift: [0, 0, 0], vig: { a: 0.15 }, env: 0.03 });
  mk('btBedroom', 'interior', { css: 'saturate(0.85) contrast(1.1)', tone: ['rgba(255,190,120,0.06)', 'rgba(40,40,80,0.06)'], lift: [0, 0, 0], vig: { a: 0.15 } });
  mk('btKitchen', 'interiorDay', { hemi: [0xfff0d6, 0x8a5a30, 1.5], sun: [0xfff0d8, 2.2, sunV([20, 30, 30])], exp: 1.08, prac: 1.6,
    css: 'saturate(0.85) contrast(1.08)', bloom: [0.84, 3.2, 0.12], tone: ['rgba(255,214,160,0.06)', 'rgba(120,110,140,0.04)'], lift: [0, 0, 0], vig: { a: 0 } });
  mk('btKitchenNight', 'interior', { css: 'saturate(0.85) contrast(1.1)', tone: ['rgba(255,190,120,0.06)', 'rgba(40,30,60,0.06)'], lift: [0, 0, 0], vig: { a: 0.15 } });
  mk('btUnder', 'suspense', { sky: 'dark', fog: [0x1f3d54, 6, 60], hemi: [0x5a7a9a, 0x122030, 1.35], sun: [0x9ab4d8, 1.4, sunV([0, 80, 10])], exp: 1.12, stars: false,
    css: 'saturate(0.85) contrast(1.12)', bloom: [0.74, 3.8, 0.25], tone: ['rgba(80,140,180,0.06)', 'rgba(10,20,40,0.06)'], lift: [4, 7, 10], vig: { a: 0.2 } });
  const lampAt = (set, name, k, dist) => { warm.position.copy(at(set, name)); warm.intensity = k; warm.distance = dist; };
  const LOOK = {
    morning: f => { look('btMorning', f); seaCol(SEA.day); },
    day: f => { look('btDay', f); seaCol(SEA.day); },
    grey: f => { look('btGrey', f); seaCol(SEA.grey); },
    storm: f => { look('btStorm', f); seaCol(SEA.storm); seaShade(false); wind = 1.6; flutter(windT); },
    dusk: f => { look('btDusk', f); seaCol(SEA.dusk); seaShade(false); },
    night: f => { look('btNight', f); seaCol(SEA.night); seaShade(false); glowOn(1.4); },
    bedroom: f => { look('btBedroom', f); CUR.noSun = true; glowOn(1.6); lampAt('bedroom', 'LampSpot', 5, 7); },
    kitchen: f => { look('btKitchen', f); prac.position.copy(at('kitchen', 'LampSpot')); prac.intensity = 1.6; prac.distance = 12; },
    kitchenNight: f => { look('btKitchenNight', f); CUR.noSun = true; lampAt('kitchen', 'LampSpot', 6, 10); },
    under: f => { look('btUnder', f); seaCol(SEA.grey); under.visible = true; },
  };

  // ---- the per-frame reset: pivots back to rest, movable things hidden, morphs 0, the fleet bobbing, the sea back to day
  STAGE_RESET.push((t = 0) => {
    resetRest(); for (const k in MOV) MOV[k].visible = false; MOV.tarp.visible = false;
    for (const m of morphs) m.morphTargetInfluences.fill(0);
    for (const f of fleet) bob(f.ob, t, f.ph, f.y);
    glowMats.forEach((m, j) => { m.emissive.copy(glow0[j][0]); m.emissiveIntensity = glow0[j][1]; });
    under.visible = false; seaCol(SEA.day); seaShade(true); warm.distance = 18;
    wind = 1; windT = t; if (FLAGS.length) flutter(t);
  });

  // ---- placeholder shot (every line has one until its act fills it in): who stands / walks where, one creep push-in.
  // spec: { at: Vector3 world anchor, look: LOOK key, who: [[id, dx | Vector3, dz, ry0?, speed?, poseOpts?]], a, e, r, push,
  //   ly (look-at height above `at`, 1.2), cut: [...], crowd: [name, TL], fn(u, t), and the lint flags low / ecu / back / fg / fov }
  // who: dx, dz are offsets from `at`, or dx is an absolute Vector3 (then dz is ignored). ry0 0 = facing +Z (toward a camera at
  // a 0), PI = facing -Z; or ry0 is a Vector3 to face. poseOpts: S() pose options (face, faces, say, point, sit, lie, float...)
  // plus dy (lift) and seat (a seat height: sits there, the root put at seat + sitY). speed > 0 walks 5 u along the heading.
  const placeholder = (i, spec) => {
    const A = spec.at, sp = { tag: 'ph', mv: 'push', L: [A.x, A.y + (spec.ly ?? 1.2), A.z], a: spec.a ?? 20, e: spec.e ?? 8, r: spec.r ?? 5, push: spec.push ?? 0.08 };
    if (spec.cut) sp.cut = spec.cut; if (spec.who && spec.who[0]) sp.who = spec.who[0][0];
    for (const k of ['low', 'ecu', 'back', 'fg', 'fov', 'head', 'capY']) if (spec[k] !== undefined) sp[k] = spec[k];
    E.SUB[i] = [sp];
    E.SHOTS[i] = (u, t) => {
      LOOK[spec.look || 'day'](A);
      if (spec.pre) spec.pre(u, t); // things the cast stands on (boats) are placed first
      for (const [id, dx, dz, ry0 = 0, speed = 0, po = {}] of spec.who || []) {
        const { dy = 0, seat, ...p } = po;
        const base = typeof dx === 'function' ? dx() : dx && dx.isVector3 ? dx.clone() : v3(A.x + dx, A.y, A.z + dz);
        const ry = ry0 && ry0.isVector3 ? E.faceTo(base, ry0) : ry0 + PI;
        if (seat !== undefined) { base.y = seat + E.sitY(id); p.sit = 1; }
        base.y += dy;
        if (speed) { const dir = v3(-Math.sin(ry), 0, -Math.cos(ry));
          E.walkPath(id, [[base.x - dir.x * 1.2, base.z - dir.z * 1.2], [base.x + dir.x * 4, base.z + dir.z * 4]], t, { speed, ...p }); }
        else E.S(id, base, ry, { t, ...p });
      }
      if (spec.crowd) E.crowd(spec.crowd[0], spec.crowd[1]);
      if (spec.fn) spec.fn(u, t);
    };
  };

  // ---- the handy anchor points (world), for placeholders and staging
  const A = {
    // town / quay
    aerial: at('town', 'AerialFocus'), quay: v3(0, 1.5, -5), quayW: at('town', 'StreetW'), quayE: at('town', 'StreetE'),
    danDoor: at('town', 'DanielDoor'), danWindowOut: at('town', 'DanielWindow'), terrace1: at('town', 'Terrace1Walk'),
    quayBoat: [0, 1, 2, 3].map(k => at('town', 'QuayBoat_' + k)),
    // dock (Picking Day)
    dockRoot: at('dock', 'DockRoot'), dockEnd: at('dock', 'DockEnd'), mayor: at('dock', 'MayorSpot'), danDock: at('dock', 'DanielSpot'),
    crowdMin: at('dock', 'CrowdMin'), crowdMax: at('dock', 'CrowdMax'), edge: at('dock', 'EdgeSpot'), splash: at('dock', 'SplashSpot'),
    moor: at('dock', 'NewBoatMoor'), board: at('dock', 'BoardSpot'), bollard: at('dock', 'MoorBollard'), cleat: at('dock', 'MoorCleat'),
    ladderTop: at('dock', 'LadderTop'), ladderWater: at('dock', 'LadderWater'), runStart: at('dock', 'DadRunStart'), runEnd: at('dock', 'DadRunEnd'),
    fleetA: at('dock', 'FleetA'), fleetB: at('dock', 'FleetB'),
    // Dad's shed (the slip)
    cradle: at('shed', 'BoatCradle'), dadPaint: at('shed', 'DadPaint'), danArrive: at('shed', 'DanielArrive'), danInDoor: at('shed', 'DanielInDoor'),
    shedFront: at('shed', 'ShedFront'), slipEnd: at('shed', 'SlipwayEnd'),
    // harbor mouth / open sea
    gap: at('mouth', 'MouthGap'), sailIn: at('mouth', 'SailIn'), sailOut: at('mouth', 'SailOut'), sailFar: at('mouth', 'SailFar'),
    wreck: at('mouth', 'WreckSpot'), lighthouse: at('mouth', 'LighthouseTop'),
    // kitchen
    kitchen: V('K', 0, 0, 0.6), seatDan: at('kitchen', 'SeatDaniel'), seatDad: at('kitchen', 'SeatDad'), seatMia: at('kitchen', 'SeatMia'), seatMom: at('kitchen', 'SeatMom'),
    plate: at('kitchen', 'PlateSpot'), table: at('kitchen', 'TableCentre'), stove: at('kitchen', 'StoveSpot'), kWindow: at('kitchen', 'WindowSpot'),
    counter: at('kitchen', 'CounterSpot'), kDoor: at('kitchen', 'DoorSpot'), coatHook: at('kitchen', 'CoatHook'),
    // bedroom
    bedroom: V('R', 0, 0, 0.5), bedDan: at('bedroom', 'BedDanielLie'), pillowDan: at('bedroom', 'PillowDaniel'), bedDanEdge: at('bedroom', 'BedDanielEdge'),
    bedMia: at('bedroom', 'BedMiaLie'), bWindow: at('bedroom', 'WindowSpot'), bDoor: at('bedroom', 'DoorSpot'), hall: at('bedroom', 'HallSpot'),
  };

  return { S, FR, V, A, WL, node, at, rest, MOV, put, hold, mpt, floatAt, boat, morph, bob, LOOK, FACE, placeholder, BT_CAST, glowMats, under, fleet,
    seg: (t, a, b) => clamp((t - a) / Math.max(1e-3, b - a)), ease };
}
