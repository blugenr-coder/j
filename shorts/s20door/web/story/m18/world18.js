// s18 "Don't Move When The Music Stops" - THE WORLD (web/story/m18/world18.js, world part). Builds on the design block-in
// (m18/street18.js the pastel town + m18/rooms18.js the living room: built here if they are not built yet) and adds every other
// set, the street dressing and the world props, all rigged as PURE functions of story time (no state between frames: every
// dynamic prop is registered with sets.js home(ob, false), so it is hidden + put back every frame unless a shot poses it).
// Models: src/models/t18_world.py -> assets/t18_*.glb (bpy, real scale, named nodes).
//
//   world18(E, ST)                    call once (sets.js build() or a test): returns SET.W18.
// SETS (froom interiors, each a full room with a ceiling; floors registered with SET.addFloor / SET.FLOORS so SET.gy works)
//   MAP.Kitchen18 (330, 0, -400)      cw_kitchen_room (front wall hidden for the lens) + a cream / blue TILE floor, the counter
//                                     (bt2_kitchen_counter), fridge, table + chairs, a sunny backyard outside the window; on the
//                                     counter: THE BLENDER (t18_blender) with its cord to a big wall socket + THE TOASTER
//                                     (t18_toaster) with its own cord + socket. MAP.K18Blender / K18Toaster / K18Mom (where Mom
//                                     stands at the blender) / K18Mia (Mia at the socket) / K18Ceiling (the splat centre).
//     SET.blender18({ t, pull, hand, lid, spray, splat, drip })   pull 0..1 the plug out of the socket into `hand` (world pt);
//                                     lid 0..1 pops the lid up + off (it lands on the counter); spray 0..1 a pink jet of drops
//                                     from the jug to the ceiling; splat 0..1 the ceiling splat grows; drip 0..1 drops hang + fall.
//     SET.toaster18({ pull, hand, pop })   pull its plug; pop 0..1 the toast pops (dead: it just sinks back on pull).
//   MAP.Bath18 (360, 0, -400)         t18_bathroom: tiled bathroom, the vanity + basin on the back wall (-Z), THE MIRROR = a framed
//                                     opening 1.6 x 1.88 (z 1.36 .. 3.24) with a REAL one-sided mirror (three.js Reflector): shoot
//                                     Dad FROM the mirror: MAP.Bath18Cam = a lens point 1.0 m behind the opening, looking +Z (the
//                                     view fits the opening at fov 85: no wall in frame; keep camera drift tiny there), or from
//                                     inside the room (the mirror reflects him). MAP.Bath18Dad (Dad's feet, facing -Z, the mirror). SET.razor18 = Dad's razor
//                                     (t18_razor, for the cast part's hand; hidden unless posed: SET.razor18pose(p, q)).
//   MAP.School18 (400, 0, -400)       t18_hallway (lockers, doors, bulletin board, bright panels) + THE TROPHY CASE (t18_trophies:
//                                     gold cups with tiny frozen R6 statues, "BEST STATUE" plates + wall plaques + banner) on the
//                                     right wall (+X), facing -X. MAP.School18Case (its front centre on the floor), MAP.School18Track
//                                     { a, b } a lateral dolly line along the case (1.9 m out, eye height).
//   living room: rooms18 (design part): MAP.Living18.
// STREET DRESSING (on top of street18): foundation bushes + flower planters in the lots, bikes on lawns / porches, the
//   paperboy's bike on its kickstand at the south kerb by P1 (SET.paperBike18), the DOGHOUSE + DOG on our side lawn
//   (MAP.Doghouse18; SET.dog18({ t, click, wag, look }) click 0..1 the seatbelt tongue travels from his collar to the buckle on the
//   door post and clicks; the belt is a webbing strap re-solved every frame).
// PROPS (all hidden unless posed this frame; p = world point on the ground unless noted)
//   SET.wagon18.behind(hand, yaw, o)  places the wagon so its grip is IN the hand (yaw = the wagon's heading, front toward the
//                                     puller); o = pose options (dist, load). Returns pose()'s result (reach = grip-hand gap).
//   SET.wagon18.pose({ p, yaw, dist, hand, lift, steer, load })   Mia's red wagon: wheels turn by dist (m), the handle aims at
//                                     `hand` (world point: the grip goes there if in reach) or lift / steer by hand; load
//                                     'bag' puts a grocery bag in the tub. Returns { grip (world), tub (world centre top) }.
//   SET.balloon18.pose({ knot, hand, t, len })   the red balloon: knot = world point of the knot (balloon above it); the
//                                     string to `hand` (world) or hanging free (len m) with a sway (pure in t).
//   SET.bee18.pose({ p, yaw, pitch, t, fly, s })   p = body centre; fly 0 wings folded, 1 buzzing (blurred stroke).
//   SET.pigeon18.pose({ p, yaw, t, peck, flap, s })
//   SET.bag18[0 | 1].pose({ p, yaw, tilt, o1, o2 })   grocery bags (o1 / o2: show the oranges on top, default 1)
//   SET.orange18.pose({ p, spin, axis })   one orange: p = its centre; SET.orange18.roll(a, b, u) rolls it from a to b
//                                     (ground points; u 0..1) with the right spin + a little bounce on the zebra stripes.
//   SET.cap18.pose({ p, yaw, tilt })  the paperboy's red cap lying on the ground (SET.cap18.ob: the mesh, for the cast part).
//   SET.sprinkles(p, t0, t, o)        THE SPRINKLES: a puddle of rainbow sprinkles on the ground at p (grows in 0.4 s from t0)
//                                     + o.n (60) sprinkles falling from o.from (world point, default p + 2.4 up) landing on it
//                                     over 0.2-1.1 s and bouncing once; o.r puddle radius (0.75), o.fall (1: with the fall).
//                                     Several calls per frame add up (any number of puddles; pure in t).
// LOOK: gold18() turns LOOKS.fgold's sun to the WEST, low (STAGING: Main Street shadows run east along the road), warm.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { street18 } from './street18.js';
import { rooms18 } from './rooms18.js';
import { home, LOOKS } from '../sets.js';
export const W18_OWN = ['t18_wagon', 't18_balloon', 't18_bee', 't18_pigeon', 't18_grocery', 't18_orange', 't18_cap', 't18_blender', 't18_toaster',
  't18_doghouse', 't18_trophies', 't18_hallway', 't18_bathroom', 't18_razor', 'dog'];
const LOADED = {};
await Promise.all(W18_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world18: no ' + n); } }));

export function gold18() {   // the golden-hour look: the sun low in the WEST (-X), slightly south; warmer fill
  const L = LOOKS.fgold; if (!L) return; const d = { x: -0.9, y: 0.24, z: 0.12 };
  if (L.sun[2].isVector3) L.sun[2].set(d.x, d.y, d.z); else L.sun[2] = d;
  L.sun[0] = 0xffbe7a; L.sun[1] = 3.3; L.hemi = [0xf6d2b4, 0x806a5c, 1.18]; L.exp = 1.14;
}

export function world18(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  if (!SET.T18) street18(E, ST);
  if (!SET.lv) rooms18(E, ST);
  gold18();
  const MAP = SET.MAP, tw = SET.tw, hash = E.hash;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.8, ...o });
  const lb = o => { o.updateMatrixWorld(true); return new THREE.Box3().setFromObject(o); };
  const addFloor = m => { m.updateMatrixWorld(true); if (SET.addFloor) SET.addFloor(m); else (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); };
  const wp = (ob, name) => { const n = ob.getObjectByName(name); if (!n) return null; n.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a, b) => Math.min(b, Math.max(a, x));
  const W18 = SET.W18 = {};
  if (SET.desat) for (const n of ['CapRed', 'CapSeam', 'BalloonRed', 'BalloonKnot', 'WagonRed', 'WagonRedDark', 'Sprinkles18', 'SprinklePuddle18', 'OrangePeel', 'SmoothiePink', 'SmoothieSplat18',
    'SmoothieDrop18', 'BeeStripes', 'BlenderMint', 'BlenderLid', 'TrophyGold', 'StatueGold', 'CaseBanner', 'T18Water', 'T18Arc', 'T18Hose', 'BeltWebbing18']) SET.desat[n] = 1;
  const hid = ob => { home(ob, false); ob.visible = false; return ob; };   // a posed prop: hidden every frame unless a shot poses it
  const kids = (ob, names) => { const o = {}; for (const n of names) { o[n] = ob.getObjectByName(n); if (o[n]) home(o[n]); } return o; };

  // ================================================================================================ STREET DRESSING
  { // foundation bushes + flower planters inside the lots (behind the fences, clear of the porch paths), bikes on lawns
    const lots = [];
    for (let x = -60; x <= 50; x += 10) lots.push([x, -1]);
    for (let x = -60; x <= 90; x += 10) lots.push([x, 1]);
    for (const [x, s] of lots) { const z = s * 8.35, h = hash(x * 3 + s, 17);
      if (x === 0 && s < 0) continue;   // our lawn: the doghouse lot (below)
      place(h > 0.5 ? 'nt_bush_flower' : 'nt_bush_round', tw(x - 3.6, 0, z), h * 6, 0.55 + 0.15 * h);
      if (h < 0.75) place('nt_bush_round', tw(x + 4.0, 0, z), hash(x, 19) * 6, 0.5 + 0.2 * hash(x, 23));
      if (hash(x, 29 + s) > 0.55) place('st_planter', tw(x - 1.9 * s, 0, s * 9.05), s < 0 ? 0 : PI, 0.55); }
    for (const [x, z, ry] of [[-33.5, -8.6, 0.4], [12.6, 8.7, PI - 0.3], [-46.0, 8.8, PI + 0.2], [41.4, -8.7, -0.2]]) place('st_bicycle', tw(x, 0, z), ry, 1);
    // the paperboy's bike on its kickstand at the south kerb by P1 (STAGING line 1), leaning a little
    SET.paperBike18 = place('st_bicycle', tw(-37, 0.12, 5.0), PI + 0.08, 1, null, { rz: 0.06 });
    MAP.PaperBike18 = tw(-37, 0.12, 5.0); }

  // ================================================================================================ THE DOGHOUSE + THE DOG (line 7)
  { const DH = MAP.Doghouse18 = tw(-5.6, 0, -11.7);
    const dh = place('t18_doghouse', DH, 0, 1, null, { shadow: true }); W18.doghouse = dh;
    const buckle = wp(dh, 'Buckle'), spot = wp(dh, 'DogSpot');
    const dog = place('dog', spot.clone().setY(0), 0, 1, null, { shadow: true }); W18.dog = dog; home(dog);
    const D = kids(dog, ['Head', 'Tail', 'TailTip', 'Collar', 'CollarRing']);
    const web = M(0x4a4f5a, { roughness: 0.7, name: 'BeltWebbing18', side: THREE.DoubleSide }), steel = M(0xd0d4dc, { metalness: 0.9, roughness: 0.25, name: 'BeltTongue18' });
    const BELT = new THREE.Mesh(new THREE.BufferGeometry(), web); BELT.castShadow = true; world.add(BELT);
    const TONGUE = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.13, 0.015), steel); TONGUE.castShadow = true; world.add(TONGUE);
    // the HARNESS: a webbing band round his chest (behind the front legs) with a steel D-ring on the near side, so the belt reads
    // as a car seatbelt: band -> strap -> tongue -> the buckle on the doghouse post
    const body = dog.getObjectByName('Chest') || dog.getObjectByName('Body'); dog.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(body); const inv = dog.matrixWorld.clone().invert(); bb.applyMatrix4(inv);
    const bc = bb.getCenter(v3()), bs = bb.getSize(v3());
    const band = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 40), web); band.castShadow = true;
    band.scale.set(bs.x / 2 + 0.03, bs.y / 2 + 0.03, 1); band.position.copy(bc); band.position.z += bs.z * 0.18; dog.add(band);   // the torus lies in local XY: round the body's long (Z) axis
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.012, 6, 16), steel); ring.position.set(bc.x + bs.x / 2 + 0.05, bc.y + 0.02, bc.z + bs.z * 0.18); ring.rotation.y = PI / 2; dog.add(ring);
    const strap = (pts, w = 0.075) => { const curve = new THREE.CatmullRomCurve3(pts); const N = 28, pos = [], idx = [];
      for (let i = 0; i <= N; i++) { const u = i / N, p = curve.getPoint(u), tg = curve.getTangent(u); const side = v3(0, 1, 0).cross(tg).normalize().multiplyScalar(w / 2);
        if (side.lengthSq() < 1e-6) side.set(w / 2, 0, 0); const up = tg.clone().cross(side).normalize().multiplyScalar(w / 2);
        pos.push(p.x - up.x, p.y - up.y, p.z - up.z, p.x + up.x, p.y + up.y, p.z + up.z);
        if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; };
    SET.dog18 = ({ t = 0, click = 1, wag = 1, look = 0 } = {}) => {
      if (D.Tail) D.Tail.rotation.y = wag * 0.45 * Math.sin(t * 11);
      if (D.Head) D.Head.rotation.y = look;
      dog.updateMatrixWorld(true);
      const col = ring.getWorldPosition(v3());
      const k = sm(0, 1, click);
      // the tongue: hanging from the D-ring (k 0) -> lifted in an arc -> into the buckle (k 1, a tiny shake = the click)
      const hang = col.clone().add(v3(0, -0.3, 0)), arcMid = hang.clone().lerp(buckle, 0.5).add(v3(0, 0.25, 0));
      const q1 = hang.clone().lerp(arcMid, Math.min(1, k * 2)), q2 = arcMid.clone().lerp(buckle, Math.max(0, k * 2 - 1));
      const tip = k < 0.5 ? q1 : q2; if (click > 0.98) tip.add(v3(0, 0.006 * Math.sin((click - 0.98) * 300), 0));
      TONGUE.position.copy(tip); TONGUE.lookAt(col);
      const mid = col.clone().lerp(tip, 0.5); mid.y -= 0.1 * (1 - k) + 0.04;
      BELT.geometry.dispose(); BELT.geometry = strap([col, mid, tip]);
      return { collar: col, buckle: buckle.clone() }; };
    SET.dog18({}); MAP.Dog18 = spot.clone().setY(0); }

  // ================================================================================================ THE SPRINKLES (fx helper)
  { const COLS = [0xff4f7b, 0xffd23f, 0x4fc3ff, 0x7be36b, 0xb48cff, 0xff9a3c, 0xffffff, 0xff7fd0];
    const NMAX = 900;
    const sg = new THREE.CapsuleGeometry(0.02, 0.085, 3, 6);
    const sprk = new THREE.InstancedMesh(sg, new THREE.MeshStandardMaterial({ roughness: 0.45, name: 'Sprinkles18' }), NMAX);
    sprk.castShadow = true; sprk.frustumCulled = false; sprk.count = 0; world.add(sprk); hid(sprk);
    const col = new THREE.Color(); for (let i = 0; i < NMAX; i++) sprk.setColorAt(i, col.setHex(COLS[i % COLS.length]));
    sprk.instanceColor.needsUpdate = true;
    // the puddle decal: a soft melted pastel ice cream pool dotted with printed sprinkles
    const pudTex = E.canvasTex(512, 512, (g, w) => { const c = w / 2;
      g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, w, w);
      const blob = (r, fill) => { g.fillStyle = fill; g.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * 2 * PI, rr = r * (0.82 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7 + 2)); k ? g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.fill(); };
      blob(w * 0.47, 'rgba(250,214,226,0.97)'); blob(w * 0.4, 'rgba(255,150,190,0.97)'); blob(w * 0.24, 'rgba(255,236,214,0.97)');
      g.strokeStyle = 'rgba(214,90,140,0.55)'; g.lineWidth = 6; g.beginPath(); for (let k = 0; k <= 48; k++) { const a = k / 48 * 2 * PI, rr = w * 0.47 * (0.82 + 0.12 * Math.sin(a * 3 + 1) + 0.07 * Math.sin(a * 7 + 2)); k ? g.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr) : g.moveTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); } g.stroke();
      for (let k = 0; k < 300; k++) { const a = E.hash(k, 3) * 2 * PI, r = Math.sqrt(E.hash(k, 4)) * w * 0.42; const x = c + Math.cos(a) * r, y = c + Math.sin(a) * r;
        g.save(); g.translate(x, y); g.rotate(E.hash(k, 5) * PI); g.fillStyle = 'rgba(0,0,0,0.18)'; g.beginPath(); g.roundRect(-15, -3, 32, 11, 5); g.fill();
        g.fillStyle = '#' + new THREE.Color(COLS[k % COLS.length]).getHexString(); g.beginPath(); g.roundRect(-16, -5, 32, 10, 5); g.fill(); g.restore(); } });
    const pudM = new THREE.MeshStandardMaterial({ map: pudTex, transparent: true, depthWrite: false, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -4, name: 'SprinklePuddle18' });
    const PUD = []; for (let k = 0; k < 10; k++) { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, pudM); m.receiveShadow = true; m.renderOrder = 2; world.add(m); hid(m); PUD.push(m); }
    // (review 1) the per-frame reset is keyed on a home()'d sentinel (hidden by sets.js reset() every frame), not only on t: a
    // frame rendered twice at the same t (stills warm-up, a held frame) used to keep counting up, so the puddles ran out (hidden)
    const TICK = new THREE.Object3D(); TICK.name = 'Sprinkles18Tick'; world.add(TICK); home(TICK, false); TICK.visible = false;
    let lastT = null, used = 0, pud = 0; const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _s = v3(1, 1, 1);
    SET.sprinkles = (p, t0, t, o = {}) => {
      if (t !== lastT || !TICK.visible) { lastT = t; TICK.visible = true; used = 0; pud = 0; sprk.count = 0; }
      const age = t - t0; if (age < 0) return;
      const r = o.r ?? 0.75, n = o.n ?? 60, gy = SET.gy ? SET.gy(p.x, p.z) : p.y, seed = o.seed ?? Math.round(p.x * 13 + p.z * 7);
      if (pud < PUD.length) { const m = PUD[pud++]; const k = sm(0, 0.4, age) * (0.55 + 0.45 * sm(0, 0.4, age)); m.visible = k > 0.01; m.position.set(p.x, gy + 0.008, p.z); m.scale.setScalar(Math.max(0.01, r * k)); m.rotation.y = seed; }
      if (o.fall === 0) { sprk.visible = used > 0; return; }
      const from = o.from || p.clone().setY(gy + 2.4); sprk.visible = true;
      for (let i = 0; i < n && used < NMAX; i++) { const h1 = E.hash(i, seed), h2 = E.hash(i + 99, seed), h3 = E.hash(i + 199, seed);
        const d = 0.2 + 0.9 * h1, a = h2 * 2 * PI, rr = Math.sqrt(h3) * r * 0.95; const land = v3(p.x + Math.cos(a) * rr, gy + 0.018, p.z + Math.sin(a) * rr);
        const src = from.clone().add(v3((h2 - 0.5) * 0.4, (h3 - 0.5) * 0.2, (h1 - 0.5) * 0.4));
        const T = Math.sqrt(Math.max(0.05, 2 * (src.y - land.y) / 9.8)), tt = age - d * 0.6;
        let q;
        if (tt < 0) continue;
        if (tt < T) { const u = tt / T; q = src.clone().lerp(land, u); q.y = src.y - 4.9 * tt * tt; _e.set(tt * 9 + i, tt * 7, tt * 5); }
        else { const b = tt - T, bh = 0.12 * Math.max(0, Math.sin(Math.min(PI, b * 9))) * Math.exp(-b * 2); q = land.clone(); q.y += bh; _e.set(PI / 2, h1 * 6, 0); }
        _q.setFromEuler(_e); _m.compose(q, _q, _s); sprk.setMatrixAt(used++, _m); }
      sprk.count = used; sprk.instanceMatrix.needsUpdate = true; };
  }

  // ================================================================================================ PROPS
  // --- Mia's red wagon
  { const wg = place('t18_wagon', tw(0, 0, 0), 0, 1, null, { shadow: true }); hid(wg); W18.wagon = wg;
    const N = kids(wg, ['Steer', 'Handle', 'WheelBL', 'WheelBR', 'WheelFL', 'WheelFR', 'Tub']);
    const bagIn = place('t18_grocery', v3(), 0, 0.85, null, { shadow: true }); wg.add(bagIn); bagIn.position.set(0.02, 0.27, -0.05); bagIn.rotation.y = 0.3; home(bagIn, false); bagIn.visible = false;
    const R = 0.13, HL = 1.1, PIV = v3(0, 0.14, 0.65 - 0.22 + 0.2);   // the handle pivot in the wagon frame (three: front +Z)
    SET.wagon18 = { ob: wg, pose({ p, yaw = 0, dist = 0, hand = null, lift = 0.5, steer = 0, load = null } = {}) {
      wg.visible = true; wg.position.copy(p); wg.rotation.set(0, yaw, 0);
      for (const w of ['WheelBL', 'WheelBR', 'WheelFL', 'WheelFR']) if (N[w]) N[w].rotation.x = dist / R;
      bagIn.visible = load === 'bag';
      wg.updateMatrixWorld(true);
      if (hand) { const h = wg.worldToLocal(hand.clone()).sub(PIV); steer = cl(Math.atan2(h.x, h.z), -1.2, 1.2); const hz = Math.hypot(h.x, h.z); lift = cl(Math.atan2(h.y, hz), -0.1, 1.45); }
      if (N.Steer) N.Steer.rotation.y = steer; if (N.Handle) N.Handle.rotation.x = -lift;
      wg.updateMatrixWorld(true);
      const grip = N.Handle ? N.Handle.localToWorld(v3(0, 0, HL + 0.05)) : p.clone();
      return { grip, tub: wg.localToWorld(v3(0, 0.55, 0)), reach: hand ? grip.distanceTo(hand) : 0 }; },
      // behind(hand, yaw, o): the wagon behind a puller: heading yaw (its front toward the hand), the grip exactly IN the hand
      behind(hand, yaw, o = {}) { const L = HL + 0.05, gy0 = SET.gy ? SET.gy(hand.x, hand.z) : 0;
        const lift = Math.asin(cl((hand.y - gy0 - PIV.y) / L, -0.1, 0.95)), d = PIV.z + L * Math.cos(lift);
        const p = v3(hand.x - Math.sin(yaw) * d, 0, hand.z - Math.cos(yaw) * d); p.y = SET.gy ? SET.gy(p.x, p.z) : gy0;
        return this.pose({ ...o, p, yaw, hand }); } }; }
  // --- the red balloon + its string
  { const bl = place('t18_balloon', v3(), 0, 1, null, { shadow: true }); hid(bl); W18.balloon = bl;
    const sM = new THREE.MeshStandardMaterial({ color: 0xf4f0ea, roughness: 0.8, name: 'BalloonString18' });
    const ST_ = new THREE.Mesh(new THREE.BufferGeometry(), sM); ST_.castShadow = true; world.add(ST_); hid(ST_);
    SET.balloon18 = { ob: bl, pose({ knot, hand = null, t = 0, len = 1.0, tilt = 0 } = {}) {
      bl.visible = ST_.visible = true; bl.position.copy(knot); bl.rotation.set(0.08 * Math.sin(t * 1.3) + tilt, t * 0.2, 0.06 * Math.sin(t * 1.7 + 1));
      const end = hand ? hand.clone() : knot.clone().add(v3(0.08 * Math.sin(t * 2.1), -len, 0.06 * Math.cos(t * 1.6)));
      const mid = knot.clone().lerp(end, 0.5).add(v3(0.06 * Math.sin(t * 2.6 + 0.4), hand ? -0.05 : 0, 0.05 * Math.sin(t * 2.2)));
      ST_.geometry.dispose(); ST_.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([knot.clone(), mid, end]), 24, 0.011, 5, false); } }; }
  // --- the bee
  { const be = place('t18_bee', v3(), 0, 1, null, { shadow: true }); hid(be); W18.bee = be; const N = kids(be, ['WingL', 'WingR']);
    SET.bee18 = { ob: be, pose({ p, yaw = 0, pitch = 0, t = 0, fly = 0, s = 1 } = {}) {
      be.visible = true; be.position.copy(p); be.rotation.set(pitch, yaw, 0); be.scale.setScalar(s);
      if (fly > 0) be.position.y += 0.03 * s * Math.sin(t * 17);
      for (const [w, sx] of [['WingL', -1], ['WingR', 1]]) if (N[w]) { const a = fly * (0.9 + 0.35 * Math.sin(t * 143 + sx)); N[w].rotation.set(0, 0, sx * a * -1); } } }; }
  // --- the pigeon
  { const pg = place('t18_pigeon', v3(), 0, 1, null, { shadow: true }); hid(pg); W18.pigeon = pg; const N = kids(pg, ['Head', 'WingL', 'WingR']);
    SET.pigeon18 = { ob: pg, pose({ p, yaw = 0, t = 0, peck = 0, flap = 0, s = 1.2 } = {}) {
      pg.visible = true; pg.position.copy(p); pg.rotation.set(0, yaw, 0); pg.scale.setScalar(s);
      if (N.Head) { N.Head.rotation.x = peck * 0.8 * Math.max(0, Math.sin(t * 9)); N.Head.position.z = (N.Head.userData.z0 ??= N.Head.position.z) + 0.02 * Math.sin(t * 6) * (1 - flap); }
      for (const [w, sx] of [['WingL', -1], ['WingR', 1]]) if (N[w]) N[w].rotation.set(0, 0, sx * -flap * (0.6 + 0.9 * (0.5 + 0.5 * Math.sin(t * 22)))); } }; }
  // --- grocery bags + the orange
  { SET.bag18 = [0, 1].map(k => { const b = place('t18_grocery', v3(), 0, 1, null, { shadow: true }); hid(b); const N = kids(b, ['Orange1', 'Orange2']);
      return { ob: b, pose({ p, yaw = 0, tilt = 0, o1 = 1, o2 = 1, s = 1.4 } = {}) { b.visible = true; b.position.copy(p); b.rotation.set(tilt, yaw, 0); b.scale.setScalar(s); if (N.Orange1) N.Orange1.visible = !!o1; if (N.Orange2) N.Orange2.visible = !!o2; } }; });
    const or = place('t18_orange', v3(), 0, 1, null, { shadow: true }); hid(or); const OS = 1.5, R = 0.085 * OS; or.scale.setScalar(OS);
    SET.orange18 = { ob: or, pose({ p, spin = 0, axis = v3(1, 0, 0) } = {}) { or.visible = true; or.position.copy(p); or.quaternion.setFromAxisAngle(axis.clone().normalize(), spin); },
      roll(a, b, u) { const d = b.clone().sub(a); const L = Math.hypot(d.x, d.z), x = L * u; const p = a.clone().lerp(b, u);
        const gy = SET.gy ? SET.gy(p.x, p.z) : p.y; p.y = gy + R + 0.012 * Math.abs(Math.sin(x / 0.55 * PI));   // a tiny bump over each zebra stripe edge
        const ax = v3(d.z, 0, -d.x).normalize(); this.pose({ p, spin: x / R, axis: ax }); return p; } }; }
  // --- the paperboy's red cap (lying on the ground)
  { const cp = place('t18_cap', v3(), 0, 1, null, { shadow: true }); hid(cp); W18.cap = cp;
    SET.cap18 = { ob: cp, pose({ p, yaw = 0, tilt = 0.12, s = 1 } = {}) { cp.visible = true; cp.position.copy(p); cp.position.y += 0.01; cp.rotation.set(tilt, yaw, 0.05); cp.scale.setScalar(s); } }; }

  // ================================================================================================ THE KITCHEN (lines 8, 10)
  { const K0 = MAP.Kitchen18 = v3(330, 0, -400), K = (x, z, y = 0) => v3(K0.x + x, K0.y + y, K0.z + z);
    const kr = place('cw_kitchen_room', K0.clone(), 0, 1); W18.kitchen = kr;
    kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; });
    const kb = lb(kr); const fl = kr.getObjectByName('Floor') || kr.getObjectByName('FloorMesh'); const flY = fl ? lb(fl).max.y : K0.y;
    const cm = kr.getObjectByName('Ceiling') || kr.getObjectByName('CeilingMesh'); const ceilY = cm ? lb(cm).min.y : K0.y + 5.4;
    // the TILE floor (cream + powder blue checker, grout) registered as the floor
    const tile = E.canvasTex(512, 512, (g, w) => { const n = 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = (i + j) % 2 === 1, h = hash(i * 9 + j, 77);
        const c = dark ? [120 + h * 10, 168 + h * 10, 214 + h * 8] : [246 - h * 8, 240 - h * 8, 226 - h * 8];
        g.fillStyle = `rgb(${c.map(Math.round).join(',')})`; g.fillRect(i * s, j * s, s, s);
        const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(0,0,0,0.07)'); g.fillStyle = gr; g.fillRect(i * s, j * s, s, s); }
      g.strokeStyle = 'rgb(170,166,158)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set((kb.max.x - kb.min.x) / 4.8, (kb.max.z - kb.min.z) / 4.8); tile.anisotropy = 8;
    { const g = new THREE.PlaneGeometry(kb.max.x - kb.min.x - 0.4, kb.max.z - kb.min.z - 0.4); g.rotateX(-PI / 2);
      const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.32, polygonOffset: true, polygonOffsetFactor: -2, name: 'K18Tiles' }));
      m.position.set((kb.min.x + kb.max.x) / 2, flY + 0.004, (kb.min.z + kb.max.z) / 2); m.receiveShadow = true; m.name = 'Kitchen18Tiles'; world.add(m); addFloor(m); }
    const BACK = K0.z - 6.5;   // the counter wall's room face (as world17 measured it)
    const counter = place('bt2_kitchen_counter', K(0.5, -6.5 + 1.5), 0, 1.0); { const b = lb(counter); counter.position.z += (BACK + 0.05) - b.min.z; }
    const fr = place('cw_fridge', K(-5.6, -6.5 + 1.0), 0, 0.95); { const b = lb(fr); fr.position.z += (BACK + 0.06) - b.min.z; }
    place('in_plant_pot', K(6.6, -5.6), 0.5, 0.9);
    const TX = 1.6, TZ = 1.4; place('bt2_kitchen_table', K(TX, TZ), 0, 1.0);
    place('cw_kitchen_chair', K(TX - 1.55, TZ), PI / 2, 1.0); place('cw_kitchen_chair', K(TX + 1.55, TZ), -PI / 2, 1.0);
    // the worktop height (a ray down onto the counter)
    const rc = new THREE.Raycaster(); const topAt = (x, z) => { rc.set(v3(x, K0.y + 6, z), v3(0, -1, 0)); counter.updateMatrixWorld(true); const h = rc.intersectObject(counter, true).find(h => h.point.y < K0.y + 2.0); return h ? h.point.y : K0.y + 1.3; };
    const cb = lb(counter), czMid = cb.min.z + (cb.max.z - cb.min.z) * 0.55;
    const BX = K0.x - 1.2, BZ = BACK + 0.5, TXo = K0.x + 1.5;
    const topY = topAt(BX, BZ); MAP.K18Top = topY;
    // THE BLENDER on the worktop + its cord to a big socket on the backsplash
    const bl = place('t18_blender', v3(BX, topY, BZ), 0.15, 1.6, null, { shadow: true }); W18.blender = bl;
    const BN = kids(bl, ['Lid', 'Smoothie', 'Jug']);
    const cordM = M(0x1a1a1e, { roughness: 0.5, name: 'K18Cord' }), plugM = M(0xf4f4f0, { roughness: 0.45, name: 'K18Plug' }), plateM = M(0xfaf6ee, { roughness: 0.5, name: 'K18Socket' }), holeM = M(0x2a2a2e, { name: 'K18SocketHole' });
    const socket = (x, y, z) => { const S = new THREE.Group(); S.position.set(x, y, z); world.add(S);
      const ad = (geo, m, a, b, c) => { const o = new THREE.Mesh(geo, m); o.position.set(a, b, c); o.castShadow = o.receiveShadow = true; S.add(o); return o; };
      ad(new THREE.BoxGeometry(0.42, 0.6, 0.04), plateM, 0, 0, 0.02); for (const yy of [0.14, -0.14]) for (const xx of [-0.06, 0.06]) ad(new THREE.BoxGeometry(0.035, 0.09, 0.01), holeM, xx, yy, 0.041);
      return S; };
    const mkPlug = () => { const P = new THREE.Group(); world.add(P); const a = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.17, 0.12), plugM); a.position.z = 0.06; a.castShadow = true; P.add(a);
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.08), plugM); b.position.z = 0.15; b.castShadow = true; P.add(b); return P; };
    const SKB = v3(BX + 0.75, topY + 0.55, BACK + 0.02); socket(SKB.x, SKB.y, SKB.z);
    const SKT = v3(TXo + 0.7, topY + 0.55, BACK + 0.02); socket(SKT.x, SKT.y, SKT.z);
    const bPlug = mkPlug(), tPlug = mkPlug(); home(bPlug); home(tPlug);
    const bCord = new THREE.Mesh(new THREE.BufferGeometry(), cordM), tCord = new THREE.Mesh(new THREE.BufferGeometry(), cordM); bCord.castShadow = tCord.castShadow = true; world.add(bCord); world.add(tCord);
    const cordTo = (mesh, from, sock, plug, k, hand) => {
      const inS = sock.clone().add(v3(0, 0.14, 0.02)), out = hand ? hand.clone() : inS.clone().add(v3(-0.3, -0.25, 0.7));
      const p = inS.clone().lerp(out, sm(0, 1, k)); plug.position.copy(p); plug.rotation.set(0, k * 0.5, k * 0.8);
      const back = p.clone().add(v3(0, 0, 0.17).applyEuler(plug.rotation));
      const sag = from.clone().lerp(back, 0.5); sag.y = Math.min(from.y, back.y) - 0.02 + 0.0 * k; sag.z = Math.max(BACK + 0.06, sag.z);
      mesh.geometry.dispose(); mesh.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([from, from.clone().add(v3(0, 0.0, -0.08)), sag, back]), 40, 0.016, 6, false); };
    // the spray + the ceiling splat + drips
    const CEIL = MAP.K18Ceiling = v3(BX + 0.2, ceilY - 0.01, BZ + 0.6);
    const splTex = E.canvasTex(512, 512, (g, w) => { const c = w / 2; g.clearRect(0, 0, w, w);
      const col = 'rgba(244,112,160,0.97)', lite = 'rgba(255,170,200,0.9)';
      g.fillStyle = col; g.beginPath(); for (let k = 0; k <= 64; k++) { const a = k / 64 * 2 * PI, r = w * (0.26 + 0.05 * Math.sin(a * 5 + 1) + 0.04 * Math.sin(a * 9)); k ? g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r) : g.moveTo(c + Math.cos(a) * r, c + Math.sin(a) * r); } g.fill();
      for (let k = 0; k < 14; k++) { const a = E.hash(k, 61) * 2 * PI, L = w * (0.28 + 0.16 * E.hash(k, 62)); g.strokeStyle = col; g.lineWidth = 10 + 18 * E.hash(k, 63); g.lineCap = 'round'; g.beginPath(); g.moveTo(c, c); g.lineTo(c + Math.cos(a) * L, c + Math.sin(a) * L); g.stroke();
        g.fillStyle = col; g.beginPath(); g.arc(c + Math.cos(a) * L, c + Math.sin(a) * L, 8 + 14 * E.hash(k, 64), 0, 2 * PI); g.fill(); }
      for (let k = 0; k < 40; k++) { const a = E.hash(k, 71) * 2 * PI, r = w * (0.3 + 0.17 * E.hash(k, 72)); g.fillStyle = col; g.beginPath(); g.arc(c + Math.cos(a) * r, c + Math.sin(a) * r, 3 + 9 * E.hash(k, 73), 0, 2 * PI); g.fill(); }
      g.fillStyle = lite; g.beginPath(); g.ellipse(c - w * 0.05, c - w * 0.05, w * 0.12, w * 0.08, 0.5, 0, 2 * PI); g.fill(); });
    const splM = new THREE.MeshStandardMaterial({ map: splTex, transparent: true, depthWrite: false, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -4, name: 'SmoothieSplat18', side: THREE.DoubleSide });
    const SPL = new THREE.Mesh((() => { const g = new THREE.PlaneGeometry(2.6, 2.6); g.rotateX(PI / 2); return g; })(), splM); SPL.position.copy(CEIL); SPL.renderOrder = 2; world.add(SPL); hid(SPL);
    const pinkM = new THREE.MeshStandardMaterial({ color: 0xf46ea0, roughness: 0.3, name: 'SmoothieDrop18' });
    const DR = []; for (let k = 0; k < 9; k++) { const g = new THREE.SphereGeometry(0.05, 10, 8); g.scale(1, 1.6, 1); const m = new THREE.Mesh(g, pinkM); m.castShadow = true; world.add(m); hid(m); DR.push(m); }
    const SPR = new THREE.InstancedMesh(new THREE.SphereGeometry(0.035, 8, 6), pinkM, 140); SPR.frustumCulled = false; world.add(SPR); hid(SPR);
    const lidRest = BN.Lid ? BN.Lid.position.clone() : null;
    const _m = new THREE.Matrix4();
    SET.blender18 = ({ t = 0, pull = 0, hand = null, lid = 0, spray = 0, splat = 0, drip = 0, level = 1 } = {}) => {
      bl.updateMatrixWorld(true);
      const from = bl.localToWorld(v3(0, 0.04, -0.14));
      cordTo(bCord, from, SKB, bPlug, pull, hand);
      if (BN.Lid && lidRest) { const k = sm(0, 1, lid), up = 0.9 * Math.sin(Math.min(1, k) * PI * 0.9) + 0.02;
        BN.Lid.position.set(lidRest.x + 0.45 * k, lidRest.y + up * 1.0 - 0.52 * sm(0.75, 1, lid), lidRest.z + 0.2 * k); BN.Lid.rotation.set(k * 2.6, 0, k * 1.2); }
      if (BN.Smoothie) BN.Smoothie.scale.set(1, Math.max(0.05, level), 1);
      // spray: drops on a fountain from the jug mouth to the splat point
      const mouth = bl.localToWorld(v3(0, 0.52, 0)); SPR.visible = spray > 0 && spray < 1;
      if (SPR.visible) { let n = 0; for (let i = 0; i < 90; i++) { const ph = (spray * 1.6 - E.hash(i, 81) * 0.6); if (ph < 0 || ph > 1) continue;
          const tgt = CEIL.clone().add(v3((E.hash(i, 82) - 0.5) * 0.9, 0, (E.hash(i, 83) - 0.5) * 0.9)); const q = mouth.clone().lerp(tgt, Math.pow(ph, 0.8)); q.x += Math.sin(ph * PI) * (E.hash(i, 84) - 0.5) * 0.18; q.z += Math.sin(ph * PI) * (E.hash(i, 85) - 0.5) * 0.18;
          _m.makeScale(1, 1.8, 1).setPosition(q); SPR.setMatrixAt(n++, _m); } SPR.count = n; SPR.instanceMatrix.needsUpdate = true; }
      const sk = sm(0, 1, splat); SPL.visible = sk > 0.01; SPL.scale.setScalar(Math.max(0.02, sk));
      for (let k = 0; k < DR.length; k++) { const d = DR[k]; const a = E.hash(k, 91) * 2 * PI, r = 0.15 + 0.55 * E.hash(k, 92); const base = CEIL.clone().add(v3(Math.cos(a) * r * sk, -0.04, Math.sin(a) * r * sk));
        const ph = drip * 1.4 - E.hash(k, 93) * 0.4; d.visible = sk > 0.3 && ph > 0;
        if (d.visible) { const hang = Math.min(1, ph * 2.2); d.position.copy(base); d.scale.set(1, 0.6 + hang, 1); if (ph > 0.55) { const ft = (ph - 0.55) * 1.4; d.position.y -= 4.9 * ft * ft * 4; if (d.position.y < flY + 0.03) d.visible = false; } } }
      return { plug: bPlug.position.clone(), socket: SKB.clone(), mouth }; };
    SET.blender18({});
    // THE TOASTER + its cord
    const tTop = topAt(TXo, BZ);
    const to = place('t18_toaster', v3(TXo, tTop, BZ - 0.05), -0.1, 1.4, null, { shadow: true }); W18.toaster = to; const TN = kids(to, ['Toast1', 'Toast2']);
    SET.toaster18 = ({ pull = 0, hand = null, pop = 0 } = {}) => { to.updateMatrixWorld(true);
      cordTo(tCord, to.localToWorld(v3(0, 0.05, -0.11)), SKT, tPlug, pull, hand);
      for (const n of ['Toast1', 'Toast2']) if (TN[n]) { TN[n].position.y = (TN[n].userData.y0 ??= TN[n].position.y) + 0.09 * Math.sin(Math.min(1, pop) * PI * 0.5); } };
    SET.toaster18({});
    MAP.K18Blender = v3(BX, topY, BZ); MAP.K18Toaster = v3(TXo, tTop, BZ); MAP.K18Mom = v3(BX - 1.05, flY, BZ + 1.0); MAP.K18Mia = v3(BX + 1.25, flY, BZ + 1.1);
    MAP.K18Socket = SKB.clone(); MAP.K18TSocket = SKT.clone();
    // outside the kitchen window: a sunny backyard (lawn, a fence, the neighbours' pastel houses, trees)
    const WC = (() => { const n = kr.getObjectByName('WindowCentre'); if (!n) return null; n.updateMatrixWorld(true); return n.getWorldPosition(v3()); })();
    const wz = WC ? WC.z : BACK;
    const pl = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; world.add(o); return o; };
    pl(110, 60, K0.x, wz - 32, K0.y - 0.05, M(0x8fbf6a, { map: E.tex('../textures/grass_col.jpg', 26, 14) }));
    for (let x = -12; x <= 12; x += 4) place('st_picket_fence', v3(K0.x + x, K0.y, wz - 7), 0, 1);
    const PAST = [0xf9c9da, 0xc4dcf6, 0xf8ecb4, 0xc5ecd8, 0xdccdf2];
    [['b', -18], ['c', -9], ['a', 0], ['d', 9], ['b', 18]].forEach(([v, x], k) => { const h = place('t17_house_' + v, v3(K0.x + x, K0.y, wz - 22), 0, 1);
      h.traverse(n => { if (n.isMesh && n.material.name === 'Wall') { n.material = n.material.clone(); n.material.color.setHex(PAST[k]); } }); });
    for (let k = 0; k < 9; k++) place(k % 3 ? 'nt_oak' : 'nt_birch', v3(K0.x - 26 + k * 6.5, K0.y, wz - 12 - hash(k, 21) * 5), hash(k, 22) * 6, 0.9 + hash(k, 23) * 0.4);
    place('t18_swing', v3(K0.x + 5, K0.y, wz - 12), 0.3, 1);   // (review 1: the pastel swing set)
    W18.kitchenFloorY = flY; }

  // ================================================================================================ THE BATHROOM (line 6)
  { const B0 = MAP.Bath18 = v3(360, 0, -400);
    const br = place('t18_bathroom', B0.clone(), 0, 1, null, { shadow: true }); W18.bath = br;
    br.traverse(n => { if (n.isMesh && /MirrorSilver|MirrorFilm/.test(n.material.name)) { n.material.side = THREE.FrontSide; n.castShadow = false; if (/MirrorSilver/.test(n.material.name)) n.visible = false; } });
    // a REAL mirror (three.js Reflector, one-sided: from the MirrorCam behind it the lens looks straight through the opening; from
    // inside the room it reflects Dad + the room). It only renders while on screen (the bathroom shots).
    { const mr = new Reflector(new THREE.PlaneGeometry(1.6, 1.88), { textureWidth: 512, textureHeight: 600, color: 0xd4dce2, clipBias: 0.003 });
      mr.position.copy(B0).add(v3(0, 2.3, -1.702)); mr.name = 'BathMirror18'; world.add(mr); W18.mirror = mr; }
    // the floor: a thin invisible slab at the tile top for SET.gy
    { const g = new THREE.PlaneGeometry(3.9, 3.3); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.set(B0.x, B0.y + 0.0, B0.z); world.add(m); addFloor(m); }
    MAP.Bath18Dad = wp(br, 'DadSpot') || v3(B0.x, 0, B0.z - 0.85); MAP.Bath18Dad.y = B0.y;
    MAP.Bath18Cam = wp(br, 'MirrorCam') || v3(B0.x, 2.4, B0.z - 1.72);
    const rz = place('t18_razor', v3(), 0, 1.3, null, { shadow: true }); hid(rz); SET.razor18 = rz;
    SET.razor18pose = (p, q) => { rz.visible = true; rz.position.copy(p); if (q) rz.quaternion.copy(q); };
    // a faint foam dollop helper for Dad's cheek is the cast part's (face decal); a foam puff on the basin edge here
    const foam = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 8), M(0xffffff, { roughness: 0.9, name: 'BathFoam18' })); foam.scale.set(1.6, 0.6, 1.2); foam.position.copy(B0).add(v3(0.4, 1.235, -1.33)); world.add(foam); }

  // ================================================================================================ THE SCHOOL HALLWAY + TROPHY CASE (line 7)
  { const S0 = MAP.School18 = v3(400, 0, -400);
    const hw = place('t18_hallway', S0.clone(), 0, 1, null, { shadow: true }); W18.hall = hw;
    { const g = new THREE.PlaneGeometry(6.9, 15.9); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(S0); world.add(m); addFloor(m); }
    const D = 0.55, xw = S0.x + 3.5 - D / 2 - 0.01;
    const tc = place('t18_trophies', v3(xw, S0.y, S0.z - 0.8), -PI / 2, 1, null, { shadow: true }); W18.trophies = tc;
    MAP.School18Case = v3(xw - D / 2, S0.y, S0.z - 0.8);
    MAP.School18Track = { a: v3(xw - 2.2, S0.y + 1.75, S0.z + 1.2), b: v3(xw - 2.2, S0.y + 1.75, S0.z - 2.8), look: v3(xw, S0.y + 1.5, S0.z - 0.8) }; }

  { const cache = {}; const avg = tex => { const im = tex && tex.image; if (!im) return null; if (cache[tex.uuid]) return cache[tex.uuid];
      try { const c = document.createElement('canvas'); c.width = c.height = 16; const g = c.getContext('2d'); g.drawImage(im, 0, 0, 16, 16); const d = g.getImageData(0, 0, 16, 16).data;
        let r = 0, gg = 0, b = 0; for (let i = 0; i < d.length; i += 4) { r += d[i]; gg += d[i + 1]; b += d[i + 2]; } const n = d.length / 4;
        const lin = x => Math.pow(x / n / 255, 2.2); return (cache[tex.uuid] = [lin(r), lin(gg), lin(b)]); } catch (e) { return null; } };
    const done = new Set();
    world.traverse(n => { if (!n.isMesh || !n.material || n.material.name !== 'Wall' || !n.material.map || done.has(n.material)) return; done.add(n.material);
      const a = avg(n.material.map); if (!a) return; const c = n.material.color; const t = [c.r, c.g, c.b];
      if (Math.abs(t[0] - t[1]) + Math.abs(t[1] - t[2]) < 0.02) return;   // not recoloured (white): leave it
      c.setRGB(Math.min(2.6, t[0] * 0.92 / Math.max(0.05, a[0])), Math.min(2.6, t[1] * 0.92 / Math.max(0.05, a[1])), Math.min(2.6, t[2] * 0.92 / Math.max(0.05, a[2]))); }); }
  W18.ok = true;
  return W18;
}
