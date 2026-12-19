// Video #4 "The Golden Ticket": the shared story layer (docs/gt_scaffold.md).
// Sets (gt_* GLBs placed once in one world, docs/gt_assets_a.md / _b.md / _props.md), set frames, ground height, the cast
// (web/lib/gt_cast.js, docs/gt_cast.md), crowds, looks per scene, movable props / vehicles / hand props, and the per-frame reset.
// Act modules (act1.js, act2.js, act3.js) receive the object build() returns as `C` and must not place sets of their own
// in build order: anything an act adds goes through C.add* so the reset knows about it.
import { GT_CAST, GT_CROWDS, GT_PROPS, GT_AVATARS, gtMakeOpts, gtDress, gtCrowdProps } from '../lib/gt_cast.js';

// ---------------------------------------------------------------------------------------------------------- assets
const SETS = ['gt_wall_gate', 'gt_wall_seg', 'gt_guard_booth', 'gt_poor_lane', 'gt_trash_heap', 'gt_home_int',
  'gt_rich_street', 'gt_rich_house_a', 'gt_rich_house_b', 'gt_fountain', 'gt_playground',
  'gt_hospital', 'gt_hosp_lobby', 'gt_hosp_hall', 'gt_hosp_room'];
const MOVABLE = ['gt_gold_car', 'gt_trash_truck', 'gt_golden_ticket', 'gt_juice_box', 'gt_fire_ext', 'gt_letter', 'gt_bed_sign',
  'gt_stethoscope_hand', 'gt_peel', 'gt_peel_hat', 'gt_garbage_pile', 'gt_alarm_light'];
export const ASSETS = [...new Set([...SETS, ...MOVABLE, ...GT_PROPS, 'st_trashcan', 'nt_oak', 'nt_pine_tall', 'nt_bush_round'])];
export const AVATARS = GT_AVATARS;

// ---------------------------------------------------------------------------------------------------------- set frames
// World offsets of every set (three.js units). The outdoor sets are one continuous world: the poor lane runs along Z toward the
// wall, the gate section sits at z -45 (poor face z -41.5, rich face z -48.5), the rich street lies beyond it. The hospital and
// the interiors are far away on their own. SUB specs can author in set-local coordinates with fr: '<key>'.
export const FR = {
  P: [0, 0, 0],          // gt_poor_lane origin (lane x -4..4, z +32 LaneStart .. -18 LaneEnd; HomeShack x 6.7, z -8.3)
  G: [0, 0, -45],        // gt_wall_gate origin (gate x -6..6; poor face z +3.5 local; walkway y 28; GateCentre (0, 0, 4.5) local)
  R: [0, 0, -80],        // gt_rich_street origin (road along X at local z 0; front lawn to local z 12 = world -68)
  D: [70, 0, 12],        // gt_trash_heap origin (the dump on the poor side; LandSpot local (3.5, 1.7, 4.5))
  H: [400, 0, 0],        // gt_hospital origin (front z +11, CarStop (0, 0.05, 24.8); back yard z -11..-35, TruckSpot (13, 0.05, -20))
  L: [1600, 0, 0],       // gt_hosp_lobby (x +-8, z +-6)
  A: [1800, 0, 0],       // gt_hosp_hall (along X, x -14..14, z +-2.2)
  M: [1805, 0, -6.6],    // gt_hosp_room, placed on the hall's MiaRoomOrigin (beds' heads at local z -4, door wall local z +4)
  K: [-1600, 0, 0],      // gt_home_int, the kitchen (x +-3.8, z +-2.8, window on the back wall at local z -2.9)
};

export function build(E) {
  const { THREE, PI, v3, clamp, ease, seg, world, place, G, CH, CUR, FRAMES, WALLS, STAGE_RESET, CAP_COL, makeChar, AV_SCALE, AVMETA,
    buildCrowd, crowdDeps, CROWDS, setGround, std, addBox, look, warm, prac, red, hemi, FC, handPos } = E;
  const V = (k, x = 0, y = 0, z = 0) => v3(FR[k][0] + x, FR[k][1] + y, FR[k][2] + z); // set-local -> world
  for (const k in FR) FRAMES[k] = v3(...FR[k]);

  // ---- per-frame rest state: any node an act animates must be registered (C.node() does it), the reset puts it back
  const REST = [];
  const rest = n => { if (n && !n.userData.__rest) { n.userData.__rest = 1; REST.push([n, n.position.clone(), n.quaternion.clone(), n.scale.clone(), n.visible]); } return n; };
  const resetRest = () => { for (const [n, p, q, s, v] of REST) { n.position.copy(p); n.quaternion.copy(q); n.scale.copy(s); n.visible = v; } };

  // ---- grounds (under the sets' own ground meshes): mud on the poor side, lawn on the rich side and at the hospital
  const plane = (w, d, x, z, col, y = -0.02) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), std(col, { roughness: 1 })); m.rotation.x = -PI / 2; m.position.set(x, y, z); m.receiveShadow = true; world.add(m); return m; };
  plane(700, 360, 0, 138, 0x6b5f50);              // poor side: z -42 .. +318
  plane(700, 360, 0, -228, 0x86a565);             // rich side: z -48 .. -408
  plane(240, 240, FR.H[0], 0, 0x86a565, -0.03);   // hospital grounds

  // ---- the sets (static, always present; their pivots are reset every frame once an act touches them)
  const S = {};
  S.lane = place('gt_poor_lane', V('P'), 0, 1, null, { shadow: true });
  S.gate = place('gt_wall_gate', V('G'), 0, 1, null, { shadow: true });
  for (const x of [-50, 50, -90, 90, -130, 130, -170, 170, -210, 210, -250, 250, -290, 290]) place('gt_wall_seg', V('G', x), 0, 1, null, { shadow: Math.abs(x) < 100 });
  { const b = S.gate.getObjectByName('BoothSpot').getWorldPosition(v3(0, 0, 0)); S.booth = place('gt_guard_booth', b, 0, 1, null, { shadow: true }); }
  // a road from the gate's rich side to the rich street (the gold car's route)
  addBox(world, [11, 0.04, 22], [0, 0.02, -58.5 - 0.5], std(0x55575a, { roughness: 0.95 }));
  S.rich = place('gt_rich_street', V('R'), 0, 1, null, { shadow: true });
  { const at = n => S.rich.getObjectByName(n).getWorldPosition(v3(0, 0, 0));
    S.house0 = place('gt_rich_house_a', at('HouseLot_0'), 0, 1, null, { shadow: true }); S.house1 = place('gt_rich_house_b', at('HouseLot_1'), 0, 1, null, { shadow: true });
    S.house2 = place('gt_rich_house_a', at('HouseLot_2'), 0, 1, null, { shadow: true });
    S.fountain0 = place('gt_fountain', at('FountainSpot_0')); S.fountain1 = place('gt_fountain', at('FountainSpot_1'));
    S.playground = place('gt_playground', at('PlaygroundSpot')); }
  S.heap = place('gt_trash_heap', V('D'), 0, 1, null, { shadow: true });
  S.hospital = place('gt_hospital', V('H'), 0, 1, null, { shadow: true });
  S.lobby = place('gt_hosp_lobby', V('L'), 0, 1, null, { shadow: true });
  S.hall = place('gt_hosp_hall', V('A'), 0, 1, null, { shadow: true });
  S.room = place('gt_hosp_room', V('M'), 0, 1, null, { shadow: true });
  S.kitchen = place('gt_home_int', V('K'), 0, 1, null, { shadow: true });
  // trees behind the shacks and along the rich lawns (hand-placed)
  for (const [x, z, s] of [[-22, 20, 1.1], [24, 14, 1.0], [-26, -6, 1.2], [27, -20, 1.05], [-30, 34, 0.95]]) place('nt_pine_tall', v3(x, 0, z), x * 0.1, s);
  for (const [x, z, s] of [[-34, -66, 1.1], [34, -64, 1.0], [-12, -125, 1.15], [18, -127, 1.05]]) place('nt_oak', v3(x, 0, z), z * 0.1, s, null, { shadow: true });
  // the hospital's trash cans against the back wall
  for (const k of [0, 1, 2]) { const n = S.hospital.getObjectByName('TrashCanSpot_' + k); if (n) place('st_trashcan', n.getWorldPosition(v3(0, 0, 0)), 0.2 * k); }
  // the door pane breaks: the shards stay hidden until the smash (gt_assets_b §8)
  { const ps = S.room.getObjectByName('PaneShards'); if (ps) ps.visible = false; }

  // cut-away walls (SUB spec cut: ['room.front', ...]): registered by name so cutWalls() can hide them per sub-shot
  const wall = (key, set, name) => { const n = S[set].getObjectByName(name); if (n) (WALLS[key] = WALLS[key] || []).push(n); };
  for (const w of ['WallFront', 'WallBack', 'WallLeft', 'WallRight', 'Ceiling']) { const k = w.replace('Wall', '').toLowerCase(); wall('room.' + k, 'room', w); wall('kitchen.' + k, 'kitchen', w); wall('hall.' + k, 'hall', w); wall('lobby.' + k, 'lobby', w); }
  wall('room.front', 'room', 'DoorJamb');

  // interior glow panels (material Glow) light up in the hospital looks
  const hospGlow = []; for (const k of ['lobby', 'hall', 'room']) S[k].traverse(n => { if (n.isMesh && n.material.name === 'Glow' && !hospGlow.includes(n.material)) hospGlow.push(n.material); });
  const alarmMats = []; for (const k of ['hall', 'room']) S[k].traverse(n => { if (n.isMesh && n.material.name === 'AlarmRed') { n.material = n.material.clone(); alarmMats.push(n.material); } });

  // ---- named nodes: C.node('gate', 'GateL') returns the node (registered for the reset) ; C.at('rich', 'CarStop') its world point
  const node = (set, name) => { const n = S[set] && S[set].getObjectByName(name); if (!n) console.warn('common: no node', set, name); return rest(n); };
  const at = (set, name, dy = 0) => { const n = S[set] && S[set].getObjectByName(name); if (!n) { console.warn('common: no node', set, name); return v3(0, 0, 0); } return n.getWorldPosition(v3(0, 0, 0)).add(v3(0, dy, 0)); };

  // ---- ground height (walk / crowd feet): the rich street's kerbs and lawns, the hospital plaza and steps; 0 elsewhere
  setGround((x, z) => {
    let lx = x - FR.R[0], lz = z - FR.R[2];
    if (Math.abs(lx) <= 40 && lz <= 12 && lz >= -40) { const a = Math.abs(lz); return a < 4.175 ? 0.05 : a < 7.25 ? 0.2 : 0.16; }
    lx = x - FR.H[0]; lz = z - FR.H[2];
    if (Math.abs(lx) <= 24 && lz >= 11 && lz <= 20) return 1.0;
    if (Math.abs(lx) <= 24 && lz > 20 && lz < 22.2) return 1.0 - 0.95 * (lz - 20) / 2.2;
    if (Math.abs(lx) <= 36 && lz >= 22.2 && lz <= 30.2) return 0.05;
    return 0;
  });

  // ---- the cast (docs/gt_cast.md): dan mia mom doctor pale richmom nurse guard1 guard2; caption colours from GT_CAST[id].cap
  for (const id of Object.keys(GT_CAST)) {
    const o = gtMakeOpts(id); o.face = FC.faceKey(o.face);
    makeChar(id, o); gtDress({ THREE, G, AV_SCALE, AVMETA }, CH[id]); CAP_COL[id] = GT_CAST[id].cap;
  }
  const FACE = id => GT_CAST[id].faces; // the person's face set: FACE('mia').asleep -> 'sleep'

  // ---- crowds (lib/crowd.js); a shot poses one with E.crowd(name, TL)
  const D = crowdDeps(), gy = E.gy;
  CROWDS.poor = buildCrowd(D, { ...GT_CROWDS.poor, n: 44, seed: 3, ground: gy, layout: { type: 'box', x: 0, z: 8, w: 6.5, d: 34, heading: PI } });
  CROWDS.line = buildCrowd(D, { ...GT_CROWDS.line, n: 24, seed: 5, ground: gy, layout: { type: 'box', x: 0, z: -27, w: 2.2, d: 18, heading: 0 } });
  CROWDS.cheer = buildCrowd(D, { ...GT_CROWDS.poor, n: 50, seed: 9, ground: gy, layout: { type: 'box', x: 0, z: -24, w: 22, d: 10, heading: 0 } });
  CROWDS.rich = buildCrowd(D, { ...GT_CROWDS.rich, n: 16, seed: 4, ground: gy, layout: { type: 'box', x: 0, z: FR.R[2] - 10, w: 2.2, d: 46, heading: -PI / 2 } });
  gtCrowdProps({ THREE, G, AV_SCALE }, CROWDS.rich);

  // ---- movable things: hidden every frame; C.put(key, pos, ry, s) shows one for this frame. Vehicles, the dump pile, inserts.
  const MOV = {};
  const addMov = (key, asset, o = {}) => { const ob = place(asset, v3(0, 0, 0), 0, 1, null, { clone: true, shadow: true, ...o }); ob.visible = false; MOV[key] = ob;
    ob.traverse(n => { if (n.name) rest(n); }); return ob; };
  addMov('car', 'gt_gold_car'); addMov('truck', 'gt_trash_truck'); addMov('pile', 'gt_garbage_pile'); addMov('beacon', 'gt_alarm_light');
  addMov('ticket', 'gt_golden_ticket'); addMov('juice', 'gt_juice_box'); addMov('ext', 'gt_fire_ext'); addMov('letter', 'gt_letter');
  addMov('sign', 'gt_bed_sign'); addMov('steth', 'gt_stethoscope_hand'); addMov('peel', 'gt_peel'); addMov('hatD', 'gt_peel_hat'); addMov('hatM', 'gt_peel_hat');
  const put = (key, pos, ry = 0, s = 1, o = {}) => { const ob = MOV[key]; ob.visible = true; ob.position.copy(pos); ob.rotation.set(o.rx || 0, ry, o.rz || 0); ob.scale.setScalar(s); return ob; };
  // a hand prop in a fist: its grip node (Grip, if it has one) on the hand; up = toward the shoulder (o.flip: away, a raised ticket)
  const _q = new THREE.Quaternion(), _qf = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), PI);
  const hold = (key, id, side = 'R', o = {}) => {
    const ob = MOV[key], ch = CH[id]; ob.visible = true; ch.g.updateMatrixWorld(true);
    ch.P['Arm' + side].getWorldQuaternion(_q); if (o.flip) _q.multiply(_qf); if (o.ry) _q.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), o.ry));
    ob.quaternion.copy(_q); ob.scale.setScalar(o.s || 1); ob.position.copy(handPos(id, side));
    const g = ob.getObjectByName('Grip'); if (g) { ob.updateMatrixWorld(true); const gw = g.getWorldPosition(v3(0, 0, 0)); ob.position.add(ob.position.clone().sub(gw)); }
    return ob;
  };
  // a peel hat on a head (covered in banana peels): key 'hatD' / 'hatM'
  const peelHat = (key, id) => { const ob = MOV[key], ch = CH[id]; ob.visible = true; ch.g.updateMatrixWorld(true);
    ob.position.copy(ch.P.Head.localToWorld(v3(0, 1.1, 0))); ch.P.Head.getWorldQuaternion(ob.quaternion); ob.scale.setScalar(1); return ob; };

  // ---- looks per scene (web/lib/looks.js names underneath). Each takes the focus point (the shadow / key light centre).
  // day: the poor side and the gate by day | rich: the rich side, the warm lure (hope look) | morning: ticket-day / car morning
  // dusk: the evening at home | night: real blue night (exteriors) | home: the kitchen at night (lamp key) | hosp: the white
  // hospital interior | twist: the darkest frames (the sign, "They can't.") | alarm: red alarm strobe at 2 Hz from local t0
  // story grades (motion QA §5: highly saturated px <= 40%, the hoodie the most saturated thing): the poor side's rust / mud
  // textures under the warm looks read as orange soup (S>150 on 75-95% of the frame), so the poor-side and home looks are
  // desaturated and their warm split tone halved; the rich side keeps more colour (the lure) but loses the orange cast.
  // HSV saturation explodes in dark warm browns, so the darks get a neutral-cool lift and vignette instead of hope's warm ones.
  { const LS = E.LOOKS, mk = (k, base, css, tone, o = {}) => { LS[k] = { ...LS[base], name: k, css, tone: tone || LS[base].tone, ...o,
      vig: { ...LS[base].vig, ...(o.vig || {}) } }; };
    const coolVig = { col: [10, 12, 20] };
    mk('gtDay', 'day', 'saturate(0.66) contrast(1.06)', ['rgba(255,226,190,0.14)', 'rgba(150,165,200,0.12)'], { lift: [16, 17, 21], vig: coolVig });
    mk('gtMorning', 'morning', 'saturate(0.6) contrast(1.08)', ['rgba(255,214,170,0.14)', 'rgba(130,140,175,0.16)'], { lift: [16, 17, 22], vig: coolVig });
    mk('gtRich', 'hope', 'saturate(0.78) contrast(1.06)', ['rgba(255,220,170,0.18)', 'rgba(150,160,190,0.1)'], { lift: [14, 14, 16], vig: coolVig });
    mk('gtHome', 'interior', 'saturate(0.62) contrast(1.1)', ['rgba(255,190,130,0.1)', 'rgba(40,28,60,0.24)'], { lift: [8, 9, 13], vig: { col: [8, 8, 14] } });
    mk('gtDusk', 'dusk', 'saturate(0.8) contrast(1.08)'); }
  const LOOK = {
    day: f => look('gtDay', f), rich: f => look('gtRich', f), morning: f => look('gtMorning', f), dusk: f => look('gtDusk', f),
    night: f => look('night', f), dawn: f => look('cold', f), cold: f => look('cold', f), // cold: the wall top (pale girl)
    home: f => { look('gtHome', f); CUR.noSun = true; const b = at('kitchen', 'Bulb'); warm.position.copy(b); warm.intensity = 6; warm.distance = 9; },
    hosp: f => { look('interiorDay', f); CUR.noSun = true; for (const m of hospGlow) { m.emissive.set(0xfff6e8); m.emissiveIntensity = 1.4; }
      prac.position.copy(f).add(v3(0, 3.2, 0)); prac.intensity = 5; prac.distance = 12; hemi.intensity *= 1.25; },
    twist: f => { look('suspense', f); CUR.noSun = true; },
    alarm: (f, t0 = 0, t = CUR.lt) => {
      // a smooth 1.25 Hz red pulse (a rotating beacon sweeping by), not a hard on/off strobe: hard strobes read as white
      // flash frames and false cuts in motion QA (REFERENCE_V2 §1.4: no flashes)
      look('suspense', f); CUR.noSun = true; const k = t >= t0 ? 0.5 - 0.5 * Math.cos((t - t0) * 2 * PI * 1.25) : 0;
      for (const m of alarmMats) { m.emissive.set(0xff1a10); m.emissiveIntensity = 0.6 + 2.2 * k; }
      red.color.set(0xff2414); red.position.copy(f).add(v3(0, 2.6, 0)); red.distance = 14; red.intensity = 2.2 + 3.6 * k; },
  };

  // ---- the per-frame reset: pivots back to rest, movable things hidden, alarm lamps dark
  STAGE_RESET.push(() => {
    resetRest(); for (const k in MOV) MOV[k].visible = false;
    for (const m of alarmMats) { m.emissive.set(0x000000); m.emissiveIntensity = 0; }
    for (const m of hospGlow) { m.emissiveIntensity = 0; }
    warm.distance = 18;
  });

  // ---- placeholder shot (every line has one until its act fills it in): who walks where in which set, one push-in
  // spec: { at: [x, y, z] world anchor, look: LOOK key, who: [[id, dx, dz, ry?, speed?]], a, e, r, push, cut: [...] , face }
  const placeholder = (i, spec) => {
    const A = spec.at, sp = { tag: 'ph', L: [A.x, A.y + 1.2, A.z], a: spec.a ?? 20, e: spec.e ?? 8, r: spec.r ?? 7, push: spec.push ?? 0.15 };
    if (spec.cut) sp.cut = spec.cut;
    E.SUB[i] = [sp];
    E.SHOTS[i] = (u, t) => {
      LOOK[spec.look || 'day'](A, 0, t);
      for (const [id, dx, dz, ry0 = 0, speed = 0] of spec.who || []) { // ry0 0 = facing +Z (toward a camera at a 0); PI = facing -Z
        const p = v3(A.x + dx, A.y, A.z + dz), ry = ry0 + PI;
        if (speed) { const dir = v3(-Math.sin(ry), 0, -Math.cos(ry)); E.walkPath(id, [[p.x - dir.x * 1.2, p.z - dir.z * 1.2], [p.x + dir.x * 2.5, p.z + dir.z * 2.5]], t, { speed, face: spec.face, y: A.y > 0.5 ? A.y : undefined }); }
        else E.S(id, p, ry, { t, face: spec.face });
      }
      if (spec.crowd) E.crowd(spec.crowd[0], spec.crowd[1]);
      if (spec.fn) spec.fn(u, t);
    };
  };

  // ---- the handy anchor points (world), for placeholders and staging
  const A = {
    laneMid: V('P', 0, 0, 8), home: at('lane', 'HomeFront'), gateFront: V('G', 0, 0, 10), gateCentre: at('gate', 'GateCentre'),
    wallTop: V('G', 2, 28, 3.0), walkway: at('gate', 'WalkwayCentre'), richRoad: V('R', 0, 0.05, 0), richWalk: V('R', 0, 0.2, 5.6),
    playground: at('rich', 'PlaygroundSpot'), carStop: at('hospital', 'CarStop'), stepsBottom: at('hospital', 'StepsBottom'),
    backDoor: at('hospital', 'BackDoorSpot'), truckSpot: at('hospital', 'TruckSpot'), yardExit: at('hospital', 'YardExit'),
    lobby: V('L', 0, 0, 1.5), miaChair: at('lobby', 'MiaChairSeat'), nurseDesk: at('lobby', 'NurseDeskSpot'),
    hall: V('A', 0, 0, 0), miaDoorHall: at('hall', 'MiaDoorHall'), extSpot: at('hall', 'ExtinguisherSpot'),
    room: V('M', 0, 0, 0), between: at('room', 'Between'), lieMia: at('room', 'LieSpotMia'), lieGirl: at('room', 'LieSpotGirl'),
    signCentre: at('room', 'BedSignCentre'), girlMom: at('room', 'GirlMomSpot'), doorRoom: at('room', 'DoorRoomSide'),
    kitchen: V('K', 0, 0, 0.6), windowInside: at('kitchen', 'WindowInside'), cot: at('kitchen', 'CotSpot'),
    dump: at('heap', 'LandSpot'), dump2: at('heap', 'LandSpot2'), dumpTail: at('heap', 'DumpSpot'),
  };

  return { S, FR, V, A, node, at, rest, MOV, put, hold, peelHat, LOOK, FACE, placeholder, GT_CAST, alarmMats, hospGlow,
    seg: (t, a, b) => clamp((t - a) / Math.max(1e-3, b - a)), ease };
}
