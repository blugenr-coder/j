// s21 "Never Stop Pushing" - THE WORLD (web/story/m21/world21.js, world part). Builds ON the design block-in (m21/street21.js:
// Main Street, the two Leaners + the notch rig, the poles, the haze, the meter lens; built here if not built yet) and adds every
// other set, the swaps, the FX and the looks' helpers. EVERYTHING IS A PURE FUNCTION OF STORY TIME + the kings' current pose:
//   * the props a shot moves are registered with sets.js home(ob, vis) (reset() puts them back every frame);
//   * the event FX (pole splits, pebble rain, hail, the bonk ring ...) are REQUESTS made by a shot for THIS frame (they are dropped
//     when the story time changes) and drawn in the scene's onBeforeRender hook (after the shot set the kings + the lens);
//   * the AUTOMATIC world (no call needed): the robe-crush of the end houses (the stone never goes through a roof), the dust
//     trickle off the kings (until the meet), the pebble rain + base dust on every notch drop in street21's NOTCH21 table (live: the
//     act part's re-keyed times are read every frame), the kitchen / classroom window views (the same king at the same angle), the
//     barber pole spin, the flag wave.
//
// Install: world21(E, ST) once after the cast (sets.js cast() or boot(); web/test/world21.js calls it). Models:
// src/models/t21_world.py -> assets/t21_mailbox_big / pancake / debris / flag_top / bellrope / crate / megaphone / barber_pole / oven /
// bakery_flat / kitchen / cake / report_card / glass_hole.glb (bpy, real scale, named nodes) + street21's t21_* + LIB #13 / #18 / #19.
//
// MAIN STREET dressing (street-local coords, SET.mn(x, y, z); x EAST, z SOUTH; docs/STAGING.md 1a)
//   Mr. GARY (south x -53.5): t21_pancake on his lot + THE OLD FINGERTIP (a clone of king a's TipR3, lying on its side at
//     MAP.OldTip) + THE BIG BLUE MAILBOX t21_mailbox_big at MAP.Mailbox (street21's small st_postbox hidden). MAP.MailSlot21 = the
//     slot centre (world; Gary's chin goes here, facing -z), MAP.MailIn21 = his feet INSIDE the box (y = the box floor);
//     SET.mailFlap21(k) the slot flap 0 shut .. 1 swung in (the cast part opens it while he pops out).
//   BAKERY (south x 51.5): the t17_bakery (its striped awning) + THE BRICK OVEN annex t21_oven on its west side (mouth to the
//     street, embers glowing). SET.bakery21('whole' | 'flat'): the flattened twin t21_bakery_flat (line 17 on; the oven stays
//     intact: the baker clings to it, MAP.Oven21 = the spot in front of its mouth). MAP.BakeryRoof21 = the roof point the
//     elbow lands on (whole), MAP.BakeryFlatTop21 = the flattened heap's top (the elbow rests here after the crunch).
//   BARBER (south x -27.5): the shop + a spinning barber pole t21_barber_pole on its facade (right of the door).
//   CHURCH (north x 0): THE FLAGPOLE (27 m, white-painted timber, gilt finial, a flag waving by sin(t), the halyard) in the yard;
//     SET.flagpole21(k, o): k 0 standing .. 1 JAMMED into king a (the butt in a chock on the road at MAP.FlagButt21, the finial end
//     ON his robe, the BELL ROPE wrapped round the join, the flag still flapping); o.lift (0..1) raises it off the ground for the
//     drag (in between the poses: an arc). MAP.FlagGrip21(k, along) -> a world point on the shaft (for the pushers' hands).
//   TOWN HALL (north x 27.5): THE MAYOR'S CRATE t21_crate on the walk at MAP.Crate (top MAP.CrateTop21) + t21_megaphone resting
//     on it (SET.megaphone21: the cast part re-parents it to the Mayor's hand).
//   GRANDMA (south x -14.5): her house's own Chimney node. SET.chimney21(tSince): < 0 intact; >= 0 the top 70 % is KNOCKED OFF
//     (the jewel hit): the cut stack (a clipped clone) tumbles off the roof toward the street with 12 loose bricks (pure in tSince,
//     settles by 1.6 s in her yard), a ragged brick course on the stub. MAP.Chimney21 = the hit point (the stack top, world).
//   THE END HOUSES: the robe CRUSH (automatic, every frame): every vertex of the end-lot houses (|x| > 45) that would be inside a
//     king's robe at its CURRENT angle is pushed back onto the robe front (0.03 m in front of it): the scrape at 35, the dents at 40,
//     the crushed top floor at the meet - and the stone never goes through a roof. Shingles fly off where it first bites (FX).
//   SET.night21(k) the town's windows lit warm (the final night frame under the A-frame; the night looks light them anyway).
// POLES (street21's SET.poles21 + the flagpole)
//   SET.split21(key, tSince, o)  the pole of lot `key` (SET.lots21[key].pole) SNAPS at tSince 0: the shaft swaps to two halves
//     with jagged splintered ends (break at o.f of its length, default by the key's hash 0.38..0.58), 14 splinters burst from the
//     break; the lower half falls toward the king about its butt, the upper half slides down the robe (its cap end on the stone)
//     and lies on the street; all settled by ~1.3 s. o.hold: the lower half stays up (the Mayor holding the stub: line 25).
//     tSince < 0: nothing. Call it every frame from the split on (the pieces stay down).
//   SET.wet21(k)  the poles wet + glossy (the hailstorm, 16-17).
// FX (requests for this frame; t = story time of the event, ts = now - t)
//   AUTOMATIC: dust trickle (both kings, shoulders + chins + crown, until FALL21.t1 = the BONK; SET.fx21.dust = multiplier,
//     2.5 during the fall), on every NOTCH21 drop: pebble rain over the whole town (falls ~2.2 s, bounces on the roofs / walks:
//     a height map of the town) + a dust ring out from each king's base.
//   SET.hail21(k)       this frame: hail (white pellets falling round the lens, bouncing on roofs / cobbles; never inside the stone)
//   SET.bonk21(ts)      the ring of dust bursting out from the crown contact (0, 56.3, 0) + a dust fall off the crowns
//   SET.pebble21(P, ts) one pebble dropping from 6 m above world point P and bouncing (the one on the Mayor's top hat, line 32)
//   SET.sun21(k)        THE FIRST SUNSHINE: golden god-ray beams slanting in under the open south side of the A-frame onto the
//                       street + rain streaming off both robes' sides / backs (rain outside the stone footprint only: the street
//                       stays dry). Use with look 'fsun' and SET.sky21({ haze: 0 }).
//   SET.fall21(k)       extra dust pouring off both kings while they fall (25-30).
// INTERIORS (froom; each a room far from the town; floors registered with SET.addFloor)
//   KITCHEN  MAP.Kitchen21 (300, 0, -2000): cw_kitchen_room (front wall hidden), blue-cream tiles, the counter + sink under THE
//     WINDOW (back wall), THE WINDOWSILL (MAP.Sill21 = the sill top centre), the stove (MAP.Stove21 = Mom's spot facing it), the
//     table (bt2_kitchen_table with its mugs, jug, fruit bowl + 4 plates + 2 cups), THE ANCESTOR PORTRAIT on the left wall
//     (MAP.Portrait21), the fridge. THE RED BOOK open face-down (SET.bookRed21, on the table at MAP.Book21) + Mia's yellow one
//     (SET.bookYellow21, hidden until line 7). SET.kitchen21({ book: 'table' | 'sill' | 'off', mia: bool }).
//     SET.topple21(ts): notch one in the kitchen (14): every cup / mug / plate / the jug / the bowl tip over, the fruit rolls, one
//     apple rolls off the table onto the floor (all settled by 2.4 s; play it slow); THE BOOK STAYS STANDING.
//     THE VIEW: the window looks onto the family GARDEN as it is in the street (lawn, fence, the swing set or its crushed twin,
//     the oak, KING A at his current angle with his hand above the swing set) - a mirror of the real garden rotated into the room.
//   CLASSROOM MAP.Class21 (360, 0, -2000): t19_classroom, the desks turned to face the windows (+X), 3 POLES through the window
//     glass (a broken-glass ring round each) up to KING A outside (his robe seen through the windows), MAP.ClassPole21[k] = the
//     grip points; THE REPORT CARD SET.report21 (hidden; the cast part puts it in the teacher's hand), MAP.ClassTeacher21.
//   PARTY    MAP.Party21 (420, 0, -2000): a pink-papered dining room (cw_kitchen_room re-papered), the table + THE BIRTHDAY CAKE
//     (SET.cake21; SET.cakeSlide21(k) k 0..1 nudged 0.6 m across the table), balloons, the trophy case with the plaque STRONGEST
//     SHOULDERS 3 YEARS RUNNING (in-world), a pole through the window. MAP.PartyKid21 = the kid's feet (facing -Z, the pole at his hands).
//   LIVING   MAP.Living21 (480, 0, -2000): gd_living_room + couch + lamp + rug (Dad asleep standing against the wall: MAP.DadWall21,
//     facing -Z into the wall; Dad on the couch: MAP.Couch21). SET.livingNight21(k): the lamp + moonlight.
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { home } from '../sets.js';
import { street21, NOTCH21, FALL21, X0 } from './street21.js';
export const W21_OWN = ['t21_mailbox_big', 't21_pancake', 't21_debris', 't21_flag_top', 't21_bellrope', 't21_crate', 't21_megaphone', 't21_barber_pole',
  't21_oven', 't21_bakery_flat', 't21_kitchen', 't21_cake', 't21_report_card', 't21_glass_hole', 't21_book_red', 't21_book_yellow', 't21_pole_cap', 't21_pole_butt',
  'cw_kitchen_room', 'bt2_kitchen_table', 'bt2_kitchen_counter', 'cw_fridge', 't19_classroom', 't19_standing_desk', 'gd_living_room', 'gd_couch',
  'in_lamp_floor', 'in_rug', 't18_trophies', 't18_balloon', 'in_plant_pot', 'in_ceiling_lamp', 'nt_oak2', 'nt_bush_round', 'st_picket_fence', 't21_swing',
  't21_swing_crushed', 't21_king_a', 'in_bookshelf_full'];
const LOADED = {};
await Promise.all(W21_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('world21: no ' + n); } }));

export function world21(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place, scene } = E;
  for (const [k, g] of Object.entries(LOADED)) if (!E.G[k]) E.G[k] = g;
  if (!SET.kings) street21(E, ST);
  const MAP = SET.MAP, mn = SET.mn, S0 = MAP.Main, kings = SET.kings;
  const W = SET.W21 = { fx: { T: -1 } };
  const hash = E.hash || ((a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); });
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const tx = (f, r) => E.tex('../textures/' + f, r, r);
  const P = (n, p, ry = 0, s = 1, o = {}) => (E.G[n] ? place(n, p, ry, s, null, { shadow: true, ...o }) : null);
  const lb = o => { o.updateWorldMatrix(true, true); return new THREE.Box3().setFromObject(o); };
  const regFloor = m => { m.updateMatrixWorld(true); if (SET.addFloor) SET.addFloor(m); else (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); return m; };
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const node = (gl, name) => { let f = null; gl.scene.traverse(n => { if (!f && n.name === name) f = n; }); return f; };
  const geoOf = (gl, name) => { const n = node(gl, name); let g = null; if (n) n.traverse(c => { if (!g && c.isMesh) g = c; }); if (g && !g.userData.cen) { g.geometry = g.geometry.clone(); g.geometry.computeBoundingBox(); const b = g.geometry.boundingBox; g.geometry.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2); g.userData.cen = 1; } return g; };
  const now = () => E.T;
  // a request list for THIS frame (dropped when the story time changes)
  const REQ = () => { if (W.fx.T !== now()) W.fx = { T: now(), split: {}, hail: 0, bonk: null, pebble: [], sun: 0, fall: 0, wet: 0, night: -1, flag: 0, flagLift: 0, living: 0 }; return W.fx; };
  SET.fx21 = { dust: 1 };

  // =============================================================================================== MR. GARY: pancake, fingertip, mailbox
  { if (SET.mailbox21) SET.mailbox21.visible = false;
    if (SET.mailbox21) home(SET.mailbox21, false);
    const pc = W.pancake = P('t21_pancake', mn(-53.5, 0.0, 17.5), PI);
    // the old fingertip: king a's TipR3 (the stone the story says fell long ago), lying on its side by the slab
    const tip = kings.a && kings.a.nodes.TipR3;
    if (tip) { let src = null; tip.traverse(n => { if (!src && n.isMesh) src = n; });
      if (src) { const g = src.geometry.clone(); g.computeBoundingBox(); const c = g.boundingBox.getCenter(v3()); g.translate(-c.x, -c.y, -c.z);
        const m = new THREE.Mesh(g, src.material); m.castShadow = m.receiveShadow = true; m.name = 'OldTip21';
        // the tip's local size: lay its long axis along x, the nail side up, then sit it on the grass
        const sz = g.boundingBox.getSize(v3()); const long = sz.x > sz.y && sz.x > sz.z ? 'x' : sz.y > sz.z ? 'y' : 'z';
        if (long === 'y') m.rotation.set(0, 0.5, PI / 2 + 0.06); else if (long === 'z') m.rotation.set(PI / 2, 0.35, 0.05);
        m.position.copy(MAP.OldTip); world.add(m); const b = lb(m); m.position.y += MAP.OldTip.y - b.min.y - 0.15; W.oldTip = m; } }
    const mb = W.mailbox = P('t21_mailbox_big', MAP.Mailbox.clone(), PI);
    const flap = mb && mb.getObjectByName('Flap'); if (flap) home(flap);
    SET.mailFlap21 = (k = 0) => { if (flap) flap.rotation.x = 1.35 * cl(k); };   // (front -Y blender = +Z three; ry PI: faces -z) swings IN
    MAP.MailSlot21 = MAP.Mailbox.clone().add(v3(0, 1.82, -0.66)); MAP.MailIn21 = MAP.Mailbox.clone().add(v3(0, 0.47, 0.1));
    SET.megaphone21 = null; }

  // =============================================================================================== BAKERY: oven + flattened twin
  { const lot = SET.lots21.BAKERY, ob = lot && lot.ob;
    if (ob) { const b = lb(ob);
      const ov = W.oven = P('t21_oven', v3(b.max.x + 1.45, S0.y, b.min.z + 2.6), PI);   // the EAST side (the king's side), mouth to the street (-z)
      MAP.Oven21 = v3(b.max.x + 1.45, S0.y, b.min.z + 2.6 - 1.9);
      MAP.BakeryRoof21 = v3((b.min.x + b.max.x) / 2, b.max.y - 1.0, (b.min.z + b.max.z) / 2);
      const fl = W.bakeryFlat = P('t21_bakery_flat', ob.position.clone(), ob.rotation.y, ob.scale.x);
      if (fl) { fl.visible = false; home(fl, false); const fb = lb(fl); MAP.BakeryFlatTop21 = v3((fb.min.x + fb.max.x) / 2, fb.max.y, (fb.min.z + fb.max.z) / 2); }
      home(ob, true);
      SET.bakery21 = (s = 'whole') => { ob.visible = s !== 'flat'; if (fl) fl.visible = s === 'flat'; }; } }

  // =============================================================================================== BARBER: the pole sign
  { const lot = SET.lots21.BARBER, ob = lot && lot.ob;
    if (ob) { const rc = new THREE.Raycaster(mn(lot.x + 3.0, 2.4, 0), v3(0, 0, 1)); rc.far = 30; ob.updateMatrixWorld(true); const hit = rc.intersectObject(ob, true)[0]; const z = hit ? hit.point.z : lb(ob).min.z; W.barberZ = z;
      const bp = W.barber = P('t21_barber_pole', v3(mn(0, 0, 0).x + lot.x + 3.0, 1.05, z - 0.01), PI, 1.25);
      if (bp) { let core = null; bp.traverse(n => { if (n.isMesh && n.material.name === 'BarberStripes') core = n; });
        if (core) { core.material = core.material.clone(); core.material.map = core.material.map.clone(); core.material.map.wrapS = core.material.map.wrapT = THREE.RepeatWrapping; core.material.map.needsUpdate = true; W.barberCore = core; } } } }

  // =============================================================================================== TOWN HALL: the crate + megaphone
  { const cr = W.crate = P('t21_crate', MAP.Crate.clone(), 0);
    if (cr) { const b = lb(cr); MAP.CrateTop21 = v3(MAP.Crate.x, b.max.y, MAP.Crate.z);
      const mg = SET.megaphone21 = P('t21_megaphone', v3(MAP.Crate.x + 0.35, b.max.y + 0.05, MAP.Crate.z + 0.1), 0.9, 1, { rz: PI / 2 });
      if (mg) { const mb2 = lb(mg); mg.position.y += b.max.y - mb2.min.y + 0.002; home(mg); } } }

  // =============================================================================================== GRANDMA: the chimney (knock-off)
  // the stub + the falling top are both made from the house's own Chimney meshes: every vertex clamped below / above the cut height
  // (world y), so each part is a closed solid (no clipping); the top part is re-centred on its own middle so it can tumble.
  { const lot = SET.lots21.GRANDMA, ob = lot && lot.ob, ch = ob && ob.getObjectByName('Chimney');
    if (ch) { ob.updateMatrixWorld(true); const b = lb(ch), cut = b.min.y + (b.max.y - b.min.y) * 0.5;
      MAP.Chimney21 = v3((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2);
      const part = (below) => { const g = new THREE.Group(); const meshes = [];
        ch.traverse(n => { if (!n.isMesh) return; const geo = n.geometry.clone(); const Pp = geo.attributes.position, mw = n.matrixWorld, mi = mw.clone().invert(), p = v3();
          for (let i = 0; i < Pp.count; i++) { p.fromBufferAttribute(Pp, i).applyMatrix4(mw); p.y = below ? Math.min(p.y, cut) : Math.max(p.y, cut); Pp.setXYZ(i, p.x, p.y, p.z); }
          geo.computeVertexNormals(); const m = new THREE.Mesh(geo, n.material); m.castShadow = m.receiveShadow = true; meshes.push(m); void mi; });
        // geometry is now in WORLD coords: centre it on the part's own middle (the group carries the position)
        const bb = new THREE.Box3(); for (const m of meshes) { m.geometry.computeBoundingBox(); bb.union(m.geometry.boundingBox); }
        const c = bb.getCenter(v3()); for (const m of meshes) { m.geometry.translate(-c.x, -c.y, -c.z); g.add(m); }
        g.position.copy(c); g.userData.half = bb.getSize(v3()).multiplyScalar(0.5); world.add(g); g.visible = false; home(g, false); return g; };
      const stub = part(true), top = part(false); const T0p = top.position.clone();
      const dg = E.G.t21_debris; const capSrc = dg && geoOf(dg, 'BrokenCap');
      const cap = capSrc ? new THREE.Mesh(capSrc.geometry, capSrc.material) : null;
      if (cap) { cap.scale.set(b.max.x - b.min.x - 0.04, 0.8, b.max.z - b.min.z - 0.04); cap.position.set((b.min.x + b.max.x) / 2, cut - 0.02, (b.min.z + b.max.z) / 2); cap.castShadow = true; world.add(cap); cap.visible = false; home(cap, false); }
      const brick = dg && geoOf(dg, 'Brick0');
      const bricks = brick ? new THREE.InstancedMesh(brick.geometry, brick.material, 12) : null;
      if (bricks) { bricks.castShadow = true; bricks.frustumCulled = false; world.add(bricks); bricks.visible = false; home(bricks, false); }
      const C0 = v3((b.min.x + b.max.x) / 2, cut, (b.min.z + b.max.z) / 2);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
      SET.chimney21 = (ts) => { if (ts === undefined || ts < 0) return; ch.visible = false; stub.visible = true; if (cap) cap.visible = true; top.visible = true;
        // the top: kicked toward the street (-z) + tumbling, gravity, comes to rest on the height map (the roof, then the yard)
        const tt = Math.min(ts, 1.6), vz = -6.0, vy = 1.5;
        const x = T0p.x + 0.8 * tt, z = T0p.z + vz * tt; let y = T0p.y + vy * tt - 4.9 * tt * tt;
        const ang = Math.min(PI / 2, tt * 3.4); top.quaternion.setFromEuler(e.set(-ang, 0.3 * Math.min(1, tt), 0));
        const hf = top.userData.half; const rest = (SET.hmap21 ? SET.hmap21(x, z) : 0) + (ang > 1.2 ? hf.z : hf.y);
        if (y < rest) y = rest; top.position.set(x, y, z);
        if (bricks) { for (let k = 0; k < 12; k++) { const h1 = hash(k, 3), h2 = hash(k, 4), h3 = hash(k, 5);
            const vx = (h1 - 0.5) * 3.2, vz2 = -2.0 - 4.5 * h2, vy2 = 1.0 + 2.5 * h3, t = Math.max(0, ts - 0.04 * k);
            const bx = C0.x + vx * t, bz = C0.z + vz2 * t; let by = C0.y + 0.2 + vy2 * t - 4.9 * t * t; const gy0 = (SET.hmap21 ? SET.hmap21(bx, bz) : 0) + 0.05; const down = by <= gy0; if (down) by = gy0;
            q.setFromEuler(down ? e.set(0, h1 * 6, 0) : e.set(t * (3 + 5 * h1), t * 4 * h2, t * 2 * h3)); m4.compose(v3(bx, by, bz), q, v3(1, 1, 1)); bricks.setMatrixAt(k, m4); }
          bricks.instanceMatrix.needsUpdate = true; bricks.visible = true; } }; } }

  // =============================================================================================== THE CHURCH FLAGPOLE
  { const FL = 27, woodT = E.tex('../textures/t21_wood_col.png', 1, 8);
    const paintT = E.canvasTex(64, 512, (c, w, h) => { c.fillStyle = '#f4f2ec'; c.fillRect(0, 0, w, h); for (let k = 0; k < 220; k++) { c.fillStyle = `rgba(150,140,120,${0.05 + 0.08 * hash(k, 5)})`; c.fillRect(hash(k, 6) * w, hash(k, 7) * h, 1 + 2 * hash(k, 8), 6 + 40 * hash(k, 9)); } });
    paintT.wrapS = paintT.wrapT = THREE.RepeatWrapping; paintT.repeat.set(2, 6); void woodT;
    const pm = new THREE.MeshStandardMaterial({ map: paintT, color: 0xffffff, roughness: 0.5, name: 'M21FlagPole' });
    const g = new THREE.CylinderGeometry(0.2, 0.36, FL, 20, 1); g.translate(0, FL / 2, 0);
    const shaft = new THREE.Mesh(g, pm); shaft.castShadow = shaft.receiveShadow = true; shaft.name = 'FlagPole21';
    const grp = W.flagpole = new THREE.Group(); grp.name = 'FlagPoleG21'; world.add(grp); grp.add(shaft);
    const top = E.G.t21_flag_top ? E.G.t21_flag_top.scene.clone(true) : new THREE.Group(); top.position.y = FL; grp.add(top); top.traverse(n => { if (n.isMesh) n.castShadow = true; });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.9, 0.35, 24), M(0xb8b0a4, { map: tx('concrete_col.jpg', 1), name: 'M21FlagBase' })); base.castShadow = base.receiveShadow = true; world.add(base);
    // the flag (2.9 x 1.9): a town flag (blue, a gold double-crown-in-roof emblem = no text), waving by a pure sin of t
    const flagT = E.canvasTex(256, 168, (c, w, h) => { c.fillStyle = '#2f4f9a'; c.fillRect(0, 0, w, h); c.fillStyle = '#f2f2ea'; c.fillRect(0, h * 0.78, w, h * 0.08);
      c.fillStyle = '#e7b844'; c.beginPath(); c.moveTo(w * 0.3, h * 0.66); c.lineTo(w * 0.5, h * 0.2); c.lineTo(w * 0.7, h * 0.66); c.lineTo(w * 0.62, h * 0.66); c.lineTo(w * 0.5, h * 0.36); c.lineTo(w * 0.38, h * 0.66); c.fill(); });
    const fg = new THREE.PlaneGeometry(2.9, 1.9, 24, 10); fg.translate(1.45, -0.95, 0);
    const F0 = fg.attributes.position.array.slice();
    const flag = new THREE.Mesh(fg, new THREE.MeshStandardMaterial({ map: flagT, side: THREE.DoubleSide, roughness: 0.85, name: 'M21Flag' })); flag.castShadow = true; grp.add(flag);
    const hal = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, FL - 1, 4), M(0xeeeeee)); hal.position.set(0.24, FL / 2, 0); grp.add(hal);
    // the bell rope (wrapped round the join when jammed) + the chock + the iron butt band
    const rope = E.G.t21_bellrope ? E.G.t21_bellrope.scene.clone(true) : null; if (rope) { grp.add(rope); rope.visible = false; }
    const tail = rope && rope.getObjectByName('Tail');
    const chock = E.G.t21_pole_butt ? E.G.t21_pole_butt.scene.clone(true) : null; if (chock) { world.add(chock); chock.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); }
    const STAND = mn(-5.2, 0.35, -8.25);
    MAP.FlagButt21 = mn(-36, 0.02, 0.6); MAP.FlagStand21 = STAND;
    const solve = th => { // the jammed contact on king a (king-local (s, u, -0.6)) so that |C - B| = FL + 0.25 (the finial ball on the stone)
      const k = kings.a, B = MAP.FlagButt21.clone().add(v3(0, 0.62, 0)); let lo = 4, hi = 40;
      for (let n = 0; n < 32; n++) { const u = (lo + hi) / 2, C = SET.kingPt21('a', 0.8, u, -0.6); if (C.distanceTo(B) > FL + 0.9) hi = u; else lo = u; }
      return SET.kingPt21('a', 0.8, (lo + hi) / 2, -0.6); };
    W.flagK = 0;
    const place_ = (A, Bp) => { // shaft from A (butt) to Bp (top end) in world
      const d = Bp.clone().sub(A); const len = d.length(); d.normalize(); grp.position.copy(A); grp.quaternion.setFromUnitVectors(v3(0, 1, 0), d); grp.scale.set(1, len / FL, 1); };
    SET.flagpole21 = (k = 0, o = {}) => { const R = REQ(); R.flag = k; R.flagLift = o.lift ?? 1; };
    SET.flagGrip21 = (along) => { grp.updateMatrixWorld(true); return grp.localToWorld(v3(0, along, 0)); };
    // per frame (hook): pose from W.flagK + the current king a angle; the flag wave from t
    W.flagFrame = (t) => { const k = cl(W.fx.T === t ? W.fx.flag : 0);
      const Bs = STAND.clone(), Ts = STAND.clone().add(v3(0, FL, 0));
      const Bj = MAP.FlagButt21.clone().add(v3(0, 0.62, 0)); let Tj = null;
      if (k > 0) { const C = solve(kings.a.th); const d = C.clone().sub(Bj).normalize(); Tj = C.clone().addScaledVector(d, -0.9); W.flagC = C; }
      let A, Bp;
      if (k <= 0) { A = Bs; Bp = Ts; } else if (k >= 1) { A = Bj; Bp = Tj; }
      else { const lift = Math.sin(k * PI) * 3.0; A = Bs.clone().lerp(Bj, k).add(v3(0, lift * 0.4, 0)); Bp = Ts.clone().lerp(Tj, sm(0, 1, k)).add(v3(0, lift, 0)); }
      place_(A, Bp); base.position.copy(STAND).setY(S0.y + 0.17); base.visible = k <= 0.02;
      if (chock) { chock.visible = k >= 0.98; chock.position.copy(MAP.FlagButt21); const d = Bp.clone().sub(A); const pb = chock.getObjectByName('PoleBand'), pc = chock.getObjectByName('Chock');
        if (pb) { pb.quaternion.setFromUnitVectors(v3(0, 1, 0), d.clone().normalize()); pb.position.set(0, 0.62, 0).addScaledVector(d.clone().normalize(), -0.45); } if (pc) pc.rotation.set(0, Math.atan2(d.x, d.z), 0); }
      top.visible = true;
      if (rope) { rope.visible = k >= 0.98; rope.position.set(0, FL - 2.6, 0); rope.scale.set(1, FL / (FL * grp.scale.y), 1);
        if (tail) { tail.quaternion.identity(); grp.updateMatrixWorld(true); const gq = grp.getWorldQuaternion(new THREE.Quaternion()).invert(); tail.quaternion.copy(gq); } }
      // the flag: hoisted near the top end, waving (pure sin of t); jammed: it hangs from the shaft, still flapping
      flag.position.set(0.24, FL - 0.7, 0); flag.scale.set(1, 1 / Math.max(0.2, grp.scale.y), 1);
      const Pp = fg.attributes.position; for (let i = 0; i < Pp.count; i++) { const x = F0[3 * i], y = F0[3 * i + 1]; const a = x / 2.9;
        Pp.setXYZ(i, x * (1 - 0.06 * a), y - 0.12 * a * a, a * (0.32 * Math.sin(t * 6.1 - x * 2.3) + 0.12 * Math.sin(t * 9.7 - x * 4.1 + y))); }
      Pp.needsUpdate = true; fg.computeVertexNormals();
      flag.rotation.set(0, k >= 0.98 ? 0.6 : 0, 0); }; }

  // =============================================================================================== THE HEIGHT MAP (hail, pebbles, bricks)
  // the town's top surface (roofs, walks, the ground) on a 1 m grid x -72..72, z -40..40 (rays down on the houses' meshes; boxes first)
  { const x0 = -72, z0 = -40, NX = 145, NZ = 81, H = new Float32Array(NX * NZ); const rc = new THREE.Raycaster(); rc.far = 80;
    const hs = SET.houses21.filter(Boolean); const boxes = hs.map(h => lb(h));
    for (let i = 0; i < NX; i++) for (let j = 0; j < NZ; j++) { const x = x0 + i, z = z0 + j, w = mn(x, 70, z); let y = Math.abs(z) < 5 ? 0.02 : Math.abs(z) < 7.5 ? 0.12 : 0;
      const cand = []; for (let k = 0; k < hs.length; k++) { const b = boxes[k]; if (w.x >= b.min.x && w.x <= b.max.x && w.z >= b.min.z && w.z <= b.max.z) cand.push(hs[k]); }
      if (cand.length) { rc.set(w, v3(0, -1, 0)); const hit = rc.intersectObjects(cand, true)[0]; if (hit) y = Math.max(y, hit.point.y - S0.y); }
      H[i * NZ + j] = y; }
    SET.hmap21 = (wx, wz) => { const x = wx - S0.x - x0, z = wz - S0.z - z0; const i = Math.round(x), j = Math.round(z); if (i < 0 || j < 0 || i >= NX || j >= NZ) return 0; return S0.y + H[i * NZ + j]; };
    W.hTop = (x, z) => { const i = Math.round(x - x0), j = Math.round(z - z0); if (i < 0 || j < 0 || i >= NX || j >= NZ) return 0; return H[i * NZ + j]; }; }

  // =============================================================================================== THE ROBE CRUSH (end houses)
  { const crushers = SET.houses21.filter(h => { const b = lb(h); const cx = (b.min.x + b.max.x) / 2 - S0.x; return Math.abs(cx) > 45; });
    if (W.bakeryFlat) crushers.push(W.bakeryFlat); if (W.oven) crushers.push(W.oven);
    const MESH = []; for (const h of crushers) h.traverse(n => { if (n.isMesh) { n.geometry = n.geometry.clone(); MESH.push({ n, rest: n.geometry.attributes.position.array.slice(), key: '' }); } });
    // the robe front's half-width by height (king-local, from king a's Body vertices on the front plane)
    const hw = new Float32Array(60).fill(0); { const body = kings.a.nodes.Body; if (body) { body.traverse(n => { if (!n.isMesh) return; const Pp = n.geometry.attributes.position; n.updateMatrixWorld(true);
        const mI = new THREE.Matrix4().copy(kings.a.m.matrixWorld).invert().multiply(n.matrixWorld);
        for (let i = 0; i < Pp.count; i++) { const p = v3().fromBufferAttribute(Pp, i).applyMatrix4(mI); if (Math.abs(p.z + 0.6) < 0.08 && p.y >= 0 && p.y < 60) { const b = Math.floor(p.y); hw[b] = Math.max(hw[b], Math.abs(p.x)); } } }); }
      const got = []; for (let i = 0; i < 60; i++) if (hw[i]) got.push(i);
      for (let i = 0; i < 60; i++) if (!hw[i] && got.length) { let a = -1, b = -1; for (const g of got) { if (g < i) a = g; if (g > i && b < 0) b = g; }
        hw[i] = a < 0 ? hw[b] : b < 0 ? hw[a] : hw[a] + (hw[b] - hw[a]) * (i - a) / (b - a); } }
    W.robeHW = y => hw[Math.max(0, Math.min(59, Math.floor(y)))] || 0;
    const mI = new THREE.Matrix4(), mW = new THREE.Matrix4(), p = v3();
    W.crushFrame = () => { const ka = kings.a, kb = kings.b; const key = ka.th.toFixed(2) + '/' + kb.th.toFixed(2) + '/' + (W.bakeryFlat && W.bakeryFlat.visible ? 1 : 0);
      for (const it of MESH) { if (it.key === key) continue; const n = it.n; let vis = true; for (let o = n; o; o = o.parent) if (!o.visible) { vis = false; break; } if (!vis) continue; it.key = key;
        n.updateMatrixWorld(true); const Pp = n.geometry.attributes.position, A = Pp.array, R = it.rest; let moved = 0;
        const cx = n.getWorldPosition(v3()).x - S0.x, k = cx < 0 ? ka : kb;
        k.m.updateMatrixWorld(true); mI.copy(k.m.matrixWorld).invert().multiply(n.matrixWorld); mW.copy(mI).invert();
        for (let i = 0; i < A.length; i += 3) { p.set(R[i], R[i + 1], R[i + 2]).applyMatrix4(mI);
          if (p.z < -0.57 && p.z > -30 && p.y > 0.3 && p.y < 58 && Math.abs(p.x) < W.robeHW(p.y) + 0.2) { p.z = -0.57; p.applyMatrix4(mW); A[i] = p.x; A[i + 1] = p.y; A[i + 2] = p.z; moved++; }
          else { A[i] = R[i]; A[i + 1] = R[i + 1]; A[i + 2] = R[i + 2]; } }
        Pp.needsUpdate = true; if (moved) n.geometry.computeVertexNormals(); else if (it.hadMoved) n.geometry.computeVertexNormals(); it.hadMoved = moved > 0; n.geometry.computeBoundingSphere();
        it.moved = moved; } };
    W.crushed = () => MESH.filter(m => m.moved).length; }

  // =============================================================================================== POLES: split + wet
  { const dg = E.G.t21_debris, spl = dg && geoOf(dg, 'Splinter0');
    const POOL = {}; const UP = v3(0, 1, 0);
    const jagged = (r0, r1, h, top, seed) => { const g = new THREE.CylinderGeometry(r1, r0, h, 20, 4, false); g.translate(0, h / 2, 0);
      const Pp = g.attributes.position; for (let i = 0; i < Pp.count; i++) { const x = Pp.getX(i), y = Pp.getY(i), z = Pp.getZ(i); const end = top ? y > h - 1e-4 : y < 1e-4; if (!end) continue;
        const a = Math.atan2(z, x), r = Math.hypot(x, z), j = 0.42 * Math.abs(Math.sin(a * 3 + seed)) + 0.22 * Math.abs(Math.sin(a * 7 + 2 * seed)) + 0.1 * hash(Math.round(a * 10), seed);
        Pp.setY(i, y + (top ? 1 : -1) * j * (r > 1e-3 ? 1 : 0.5)); }
      g.computeVertexNormals(); return g; };
    const getPool = (p) => { if (POOL[p.key]) return POOL[p.key];
      const mat = p.mat.clone(); mat.map = p.mat.map.clone(); mat.map.needsUpdate = true;
      const lo = new THREE.Mesh(new THREE.BufferGeometry(), mat), hi = new THREE.Mesh(new THREE.BufferGeometry(), mat); lo.castShadow = hi.castShadow = lo.receiveShadow = hi.receiveShadow = true;
      world.add(lo); world.add(hi); lo.visible = hi.visible = false; home(lo, false); home(hi, false);
      const sp = spl ? new THREE.InstancedMesh(spl.geometry, spl.material, 14) : null; if (sp) { sp.frustumCulled = false; sp.castShadow = true; world.add(sp); sp.visible = false; home(sp, false); }
      return (POOL[p.key] = { lo, hi, sp, mat, gk: '' }); };
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    SET.split21 = (key, ts, o = {}) => { if (ts === undefined || ts < 0) return; REQ().split[key] = { ts, o }; };
    W.splitFrame = () => { const R = W.fx; if (!R.split) return;
      for (const [key, { ts, o }] of Object.entries(R.split)) {
        const lot = SET.lots21[key]; const p = lot && lot.pole; if (!p || !p.C) continue; const pl = getPool(p);
        const f = o.f ?? (0.38 + 0.2 * hash(key.length * 13 + key.charCodeAt(0), 7)), Bw = mn(0, 0, 0).add(p.B), Cw = mn(0, 0, 0).add(p.C);
        const d = Cw.clone().sub(Bw); const L = d.length() - 1.6; d.normalize();
        const gk = L.toFixed(2) + f; if (pl.gk !== gk) { pl.gk = gk; const h0 = L * f, r = t => 0.43 - 0.05 * t;
          pl.lo.geometry.dispose(); pl.lo.geometry = jagged(0.43, r(f), h0, true, 1.3); pl.hi.geometry.dispose(); pl.hi.geometry = jagged(r(f), 0.38, L - h0, false, 2.1);
          pl.mat.map.repeat.set(1, Math.max(1, L / 3.2 / 2)); }
        p.shaft.visible = false; pl.lo.visible = pl.hi.visible = true;
        // lower half: hinged at the butt, falls toward the king (ease-in) to rest on the ground
        const Ll = L * f, e0 = Math.asin(cl(d.y, -1, 1)), eEnd = Math.asin(cl(0.55 / Ll, 0, 1)), Tl = 0.5 + 0.06 * Ll;
        const ul = o.hold ? 0 : cl(ts / Tl) ** 2, el = e0 + (eEnd - e0) * ul;
        const hz = v3(d.x, 0, d.z).normalize(), dl = hz.clone().multiplyScalar(Math.cos(el)).add(v3(0, Math.sin(el), 0));
        pl.lo.position.copy(Bw); pl.lo.quaternion.setFromUnitVectors(UP, dl);
        // upper half: its cap end slides down the robe face to the hem while the piece swings down to lie on the street
        const Lu = L - Ll, Th = Math.sqrt(2 * Math.max(1, Cw.y - S0.y) / 9.8) * 1.15, uu = cl(ts / Th) ** 2;
        const k = kings[p.king]; const foot = SET.kingPt21(p.king, p.contact.x, 0.7, 0.4);
        const Ecap = Cw.clone().lerp(foot, uu); const dirH = hz.clone().negate(); const dir0 = d.clone().negate();
        const du = dir0.clone().lerp(dirH.clone().add(v3(0, 0.02, 0)), sm(0, 1, uu)).normalize();
        // the hi geometry runs y 0..Lu from the BREAK end (bottom) to the cap end (top): place its base at the break end
        const brk = Ecap.clone().addScaledVector(du, Lu); pl.hi.position.copy(brk); pl.hi.quaternion.setFromUnitVectors(UP, du.clone().negate());
        if (brk.y < S0.y + 0.45) pl.hi.position.y += S0.y + 0.45 - brk.y;
        p.cap.position.copy(Ecap); p.cap.quaternion.setFromUnitVectors(UP, du.clone().negate()); void k;
        // splinters: burst from the break point (pure ballistic, land and lie)
        if (pl.sp) { const Bk = Bw.clone().addScaledVector(d, Ll); for (let i = 0; i < 14; i++) { const h1 = hash(i, 11), h2 = hash(i, 12), h3 = hash(i, 13);
            const v = v3((h1 - 0.5) * 7, 2 + 5 * h2, (h3 - 0.5) * 7), t = ts; let x = Bk.x + v.x * t, z = Bk.z + v.z * t, y = Bk.y + v.y * t - 4.9 * t * t; const gy0 = (SET.hmap21 ? SET.hmap21(x, z) : S0.y) + 0.04;
            const down = y <= gy0; if (down) y = gy0; q.setFromEuler(down ? e.set(PI / 2, h1 * 6, 0) : e.set(t * 9 * h1, t * 7 * h2, t * 5)); m4.compose(v3(x, y, z), q, v3(1, 1, 0.6 + 0.8 * h3)); pl.sp.setMatrixAt(i, m4); }
          pl.sp.instanceMatrix.needsUpdate = true; pl.sp.visible = true; } } };
    SET.wet21 = (k = 1) => { REQ().wet = k; };
    W.wetFrame = () => { const k = W.fx.T === now() ? W.fx.wet : 0; for (const p of SET.poles21) { if (!p.mat.userData.c0) p.mat.userData.c0 = p.mat.color.clone(); p.mat.color.copy(p.mat.userData.c0).multiplyScalar(1 - 0.35 * k); p.mat.roughness = 0.82 - 0.6 * k; } }; }

  // =============================================================================================== PARTICLES (dust, pebbles, hail, rain, beams)
  const BB = SET.billboards;
  const dustL = BB ? BB('Dust21', 900, { col: 0xd8cfc6, near: 3, ground: 0.5, order: 5, auto: false }) : null;
  const dg = E.G.t21_debris;
  const peb = dg && geoOf(dg, 'Pebble0'), hailS = dg && geoOf(dg, 'Hail0'), shS = dg && geoOf(dg, 'Shingle0');
  const NPEB = 700, NHAIL = 1600, NSH = 40;
  const pebM = peb ? new THREE.InstancedMesh(peb.geometry, peb.material, NPEB) : null; if (pebM) { pebM.frustumCulled = false; pebM.castShadow = false; world.add(pebM); pebM.count = 0; }
  const hailM = hailS ? new THREE.InstancedMesh(hailS.geometry, new THREE.MeshStandardMaterial({ color: 0xf4f8ff, roughness: 0.2, emissive: 0x404850, name: 'M21Hail' }), NHAIL) : null; if (hailM) { hailM.frustumCulled = false; world.add(hailM); hailM.count = 0; }
  const shM = shS ? new THREE.InstancedMesh(shS.geometry, shS.material, NSH) : null; if (shM) { shM.frustumCulled = false; shM.castShadow = true; world.add(shM); shM.count = 0; }
  // rain + beams
  const rainG = new THREE.BufferGeometry(); const NR = 2400; rainG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NR * 6), 3));
  const rain = new THREE.LineSegments(rainG, new THREE.LineBasicMaterial({ color: 0xdfe8f4, transparent: true, opacity: 0.55, depthWrite: false })); rain.frustumCulled = false; world.add(rain); rain.visible = false;
  const beamT = E.canvasTex(64, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, w, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    const g2 = c.createLinearGradient(0, 0, 0, h); g2.addColorStop(0, 'rgba(0,0,0,1)'); g2.addColorStop(0.2, 'rgba(0,0,0,0)'); g2.addColorStop(0.75, 'rgba(0,0,0,0)'); g2.addColorStop(1, 'rgba(0,0,0,1)'); c.globalCompositeOperation = 'destination-out'; c.fillStyle = g2; c.fillRect(0, 0, w, h); });
  const skyG = new THREE.SphereGeometry(455, 48, 24); { const Pp = skyG.attributes.position, col = [], ct = new THREE.Color(0x3d7fe0), ch = new THREE.Color(0xf6dcc0), cb = new THREE.Color(0xe8cdb0), c = new THREE.Color();
    for (let i = 0; i < Pp.count; i++) { const y = Pp.getY(i) / 455; if (y >= 0) c.copy(ch).lerp(ct, Math.pow(y, 0.55)); else c.copy(ch).lerp(cb, Math.min(1, -y * 4)); col.push(c.r, c.g, c.b); } skyG.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); }
  const sky = new THREE.Mesh(skyG, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, transparent: true, opacity: 1, depthWrite: false, fog: false }));
  sky.renderOrder = -4; sky.frustumCulled = false; sky.visible = false; sky.name = 'ClearSky21'; scene.add(sky); sky.onBeforeRender = (r, sc, c) => { sky.position.copy(c.position); sky.updateMatrixWorld(true); };
  const NB = 9, beamG = new THREE.BufferGeometry(); beamG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NB * 4 * 3), 3));
  { const uv = [], ix = []; for (let b = 0; b < NB; b++) { uv.push(0, 0, 1, 0, 1, 1, 0, 1); ix.push(4 * b, 4 * b + 1, 4 * b + 2, 4 * b, 4 * b + 2, 4 * b + 3); } beamG.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); beamG.setIndex(ix); }
  const beams = new THREE.Mesh(beamG, new THREE.MeshBasicMaterial({ map: beamT, color: 0xffd08a, transparent: true, opacity: 0.34, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }));
  beams.frustumCulled = false; beams.renderOrder = 6; world.add(beams); beams.visible = false;
  // the kings' dust sources (king-local): crown base corners, chin, shoulders (from the nodes' boxes)
  const SRC = {}; for (const [id, k] of Object.entries(kings)) { k.m.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(k.m.matrixWorld).invert();
    const box = nm => { const n = k.nodes[nm]; if (!n) return null; const b = new THREE.Box3(); n.traverse(c => { if (c.isMesh) { c.geometry.computeBoundingBox(); b.union(c.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().copy(inv).multiply(c.matrixWorld))); } }); return b; };
    const hd = box('Head'), al = box('ArmL'), ar = box('ArmR'), cr = box('Crown');
    SRC[id] = [];
    if (hd) SRC[id].push([v3(0, hd.min.y + 1, hd.max.z), 1.6], [v3(hd.min.x + 1, hd.min.y + 2, hd.max.z - 1), 0.8], [v3(hd.max.x - 1, hd.min.y + 2, hd.max.z - 1), 0.8]);
    if (al) SRC[id].push([v3((al.min.x + al.max.x) / 2, al.max.y, al.max.z - 2), 1.3]);
    if (ar) SRC[id].push([v3((ar.min.x + ar.max.x) / 2, ar.max.y, ar.max.z - 2), 1.3]);
    if (cr) SRC[id].push([v3(cr.min.x + 1, cr.min.y, cr.max.z), 0.7], [v3(cr.max.x - 1, cr.min.y, cr.max.z), 0.7]); }
  const _p = v3(), m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), one = v3(1, 1, 1);
  const inStone = (x, y, z) => { // street-local point inside a king's body (robe frustum approx: behind the front plane, within the half-width)
    for (const id of ['a', 'b']) { const k = kings[id]; _p.set(x, y, z).add(S0); k.m.worldToLocal(_p); if (_p.z < -0.6 && _p.z > -31 && _p.y > -0.5 && _p.y < 88 && Math.abs(_p.x) < (W.robeHW(_p.y) || 26) + 0.5) return true; } return false; };
  W.inStone = inStone;
  const NOTCHES = () => (SET.fx21.notches || NOTCH21.slice(1).map(n => n[0]));
  W.fxFrame = (t) => {
    const R = W.fx.T === t ? W.fx : { split: {}, hail: 0, bonk: null, pebble: [], sun: 0, fall: 0 };
    if (dustL) dustL.clear();
    const t1 = SET.fx21.bonkT ?? FALL21.t1;
    // ---- the dust trickle (until the meet): each source drops a stream of soft puffs falling 3-5 m/s, drifting, fading
    const dk = (SET.fx21.dust ?? 1) * (t < t1 ? 1 : 0) * (1 + 1.8 * (R.fall || 0)), PER = 7.0;
    if (dustL && dk > 0) for (const [id, list] of Object.entries(SRC)) { const k = kings[id]; k.m.updateMatrixWorld(true);
      list.forEach(([lp, str], si) => { const N = Math.round(14 * str * Math.min(2.5, dk)); const src = k.m.localToWorld(lp.clone());
        for (let n = 0; n < N; n++) { const ph = (t / PER + n / N + hash(si, n + 3)) % 1, age = ph * PER, h1 = hash(n, si * 7 + (id === 'a' ? 1 : 2));
          const y = src.y - (2.2 + 2.6 * h1) * age - 0.4 * age * age; if (y < S0.y + 1) continue;
          const x = src.x + (h1 - 0.5) * 3 + Math.sin(age * 0.9 + n) * 1.2 * age, z = src.z + (hash(n, si + 9) - 0.5) * 4 + 0.8 * age;
          dustL.add(x, y, z, 2.2 + 3.4 * age / PER + 1.5 * h1, h1 * 6, 0.26 * Math.min(1, age * 3) * (1 - ph) * Math.min(1.3, dk), 0.5); } }); }
    // ---- pebble rain (+ base dust ring) on every notch drop, + the requests
    let np = 0; const addPeb = (x, y, z, s, rx) => { if (!pebM || np >= NPEB) return; q4.setFromEuler(e4.set(rx, rx * 1.7, rx * 0.6)); m4.compose(_p.set(x, y, z), q4, v3(s, s, s)); pebM.setMatrixAt(np++, m4); };
    for (const t0 of NOTCHES()) { const ts = t - t0 + 0.3; if (ts < 0 || ts > 4.2) continue;      // (the drop starts 0.3 s before the word: 0.3 lead)
      for (let n = 0; n < 420; n++) { const h1 = hash(n, 31), h2 = hash(n, 32), h3 = hash(n, 33), h4 = hash(n, 34);
        const x = -62 + 124 * h1, z = -34 + 68 * h2, y0 = 30 + 40 * h3, tt = ts - 0.25 * h4; if (tt < 0) continue;
        const gy0 = W.hTop(x, z) + 0.08; const tl = Math.sqrt(2 * (y0 - gy0) / 9.8); let y;
        if (tt < tl) { y = y0 - 4.9 * tt * tt; if (inStone(x, y, z)) continue; } else { const tb = tt - tl, vb = 2.2 * (0.4 + h4); y = gy0 + Math.max(0, vb * tb - 4.9 * tb * tb); if (tb > 1.4) y = gy0; }
        addPeb(S0.x + x + (tt > tl ? (h1 - 0.5) * 0.8 * Math.min(1, tt - tl) : 0), S0.y + y, S0.z + z, 0.12 + 0.18 * h3, tt * 6 * h2); }
      if (dustL) for (const id of ['a', 'b']) { const sgn = id === 'a' ? -1 : 1; for (let n = 0; n < 40; n++) { const a = n / 40 * PI * 2, r = 4 + 18 * sm(0, 2.5, ts) * (0.7 + 0.5 * hash(n, 41));
          const x = sgn * (X0 + 14) + Math.cos(a) * r * 1.4, z = Math.sin(a) * r * 1.6; dustL.add(S0.x + x, S0.y + 1.5 + 2.5 * hash(n, 42) + ts, S0.z + z, 6 + 6 * ts, a, 0.42 * (1 - sm(0.8, 4.2, ts)), 0.6); } } }
    for (const [Pw, ts] of R.pebble || []) { if (ts < 0) continue; const tl = Math.sqrt(2 * 6 / 9.8); let y;
      if (ts < tl) y = Pw.y + 6 - 4.9 * ts * ts; else { const tb = ts - tl; y = Pw.y + Math.max(0, 1.6 * tb - 4.9 * tb * tb); }
      addPeb(Pw.x + (ts > tl ? 0.35 * Math.min(0.33, ts - tl) : 0), y + 0.06, Pw.z, 0.07, ts * 8); }
    if (pebM) { pebM.count = np; pebM.instanceMatrix.needsUpdate = true; }
    // ---- the bonk: the dust ring at the crown contact + a dust fall
    if (R.bonk !== null && R.bonk !== undefined && dustL) { const ts = R.bonk; if (ts >= 0) { const C = mn(0, 56.3, 0);
        for (let n = 0; n < 90; n++) { const a = n / 90 * PI * 2, r = 2 + 34 * (1 - Math.exp(-ts * 1.6)) * (0.8 + 0.3 * hash(n, 51)), yy = (hash(n, 52) - 0.5) * 6;
          dustL.add(C.x + Math.cos(a) * r * 0.55, C.y + Math.sin(a) * r * 0.7 + yy - 2 * ts, C.z + Math.sin(a) * r, 7 + 7 * ts, a, 0.5 * (1 - sm(1.0, 5, ts)), 0.7); }
        for (let n = 0; n < 50; n++) { const h1 = hash(n, 53), age = ts - 0.2 * hash(n, 54); if (age < 0) continue; dustL.add(C.x + (h1 - 0.5) * 18, C.y - 4 - (3 + 4 * h1) * age - 2 * age * age, C.z + (hash(n, 55) - 0.5) * 12, 4 + 3 * age, h1 * 5, 0.35 * (1 - sm(2, 5.5, age)), 0.5); } } }
    // ---- shingles off the scraped roofs: on notch two + three, from the crushed houses' highest moved vertex region
    let ns = 0;
    if (shM) { for (const t0 of NOTCHES().slice(-2)) { const ts = t - t0; if (ts < 0 || ts > 3) continue;
        for (const [hx, hz] of [[53.5, -14], [-53.5, -14], [51.5, 14]]) for (let n = 0; n < 12 && ns < NSH; n++) { const h1 = hash(n, 61 + hx), h2 = hash(n, 62), h3 = hash(n, 63), tt = ts - 0.1 * h3; if (tt < 0) continue;
          const sx = Math.sign(hx); const x = hx - sx * (2 + 4 * h1) - sx * (3 + 3 * h2) * tt, z = hz + (h2 - 0.5) * 8 + (h1 - 0.5) * 2 * tt; let y = 11 + 2 * h3 + 3 * tt - 4.9 * tt * tt; const gy0 = W.hTop(x, z) + 0.03; const down = y <= gy0; if (down) y = gy0;
          q4.setFromEuler(down ? e4.set(0, h1 * 6, 0) : e4.set(tt * 8 * h1, tt * 5, tt * 6 * h2)); m4.compose(_p.set(S0.x + x, S0.y + y, S0.z + z), q4, one); shM.setMatrixAt(ns++, m4); } } shM.count = ns; shM.instanceMatrix.needsUpdate = true; }
    // ---- hail round the lens
    let nh = 0;
    if (hailM && R.hail > 0) { const c = E.camera.position, cx = c.x - S0.x, cz = c.z - S0.z, BOX = 34, N = Math.round(NHAIL * cl(R.hail));
      for (let n = 0; n < N; n++) { const h1 = hash(n, 71), h2 = hash(n, 72), h3 = hash(n, 73); const ph = (t * (0.75 + 0.2 * h3) + h3) % 1;
        const x = cx + (h1 - 0.5) * 2 * BOX, z = cz + (h2 - 0.5) * 2 * BOX; const gy0 = W.hTop(x, z) + 0.05, top = gy0 + 24; let y = top - ph * 26, s = 0.06 + 0.04 * h3, sy = 2.6;
        if (y < gy0) { const tb = (gy0 - y) / 26 / (0.75 + 0.2 * h3); y = gy0 + Math.max(0, 1.8 * h2 * tb * 8 - 30 * tb * tb * 8); sy = 1; }
        if (inStone(x, y, z)) continue; m4.compose(_p.set(S0.x + x, S0.y + y, S0.z + z), q4.identity(), v3(s, s * sy, s)); hailM.setMatrixAt(nh++, m4); } }
    if (hailM) { hailM.count = nh; hailM.instanceMatrix.needsUpdate = true; }
    // ---- the sunshine: god rays under the south side + rain off the robes (outside the stone footprint)
    rain.visible = beams.visible = false; sky.visible = false;
    if (R.sun > 0) { const k = cl(R.sun), Lk = E.curLook && E.curLook.sun ? E.curLook.sun[2] : v3(0.72, 0.3, 0.55); const dir = v3(-Lk.x, -Lk.y, -Lk.z).normalize();   // light travel direction
      const Pp = beamG.attributes.position, cam = E.camera.position;
      for (let b = 0; b < NB; b++) { const h1 = hash(b, 81), h2 = hash(b, 82); const end = mn(-46 + 92 * (b + 0.5) / NB + (h1 - 0.5) * 6, 0.5, -2 + 6 * h2);   // where the beam lands (the street)
        const start = end.clone().addScaledVector(dir, -95); const w = 5 + 6 * h2; const ax = end.clone().sub(start).normalize(); const mid = start.clone().lerp(end, 0.5);
        const side = ax.clone().cross(mid.clone().sub(cam).normalize()).normalize().multiplyScalar(w / 2);
        const qd = [start.clone().sub(side), start.clone().add(side), end.clone().add(side.clone().multiplyScalar(1.6)), end.clone().sub(side.clone().multiplyScalar(1.6))];
        for (let j = 0; j < 4; j++) Pp.setXYZ(4 * b + j, qd[j].x, qd[j].y, qd[j].z); }
      Pp.needsUpdate = true; beamG.computeBoundingSphere(); beams.material.opacity = 0.55 * k; beams.visible = true; sky.visible = true; sky.material.opacity = k;
      const RA = rainG.attributes.position; let nr = 0; const BOX = 70, cx = cam.x - S0.x, cz = cam.z - S0.z;
      for (let n = 0; n < NR; n++) { const h1 = hash(n, 91), h2 = hash(n, 92), h3 = hash(n, 93); const x = cx + (h1 - 0.5) * 2 * BOX, z = cz + (h2 - 0.5) * 2 * BOX;
        const under = Math.abs(z) < 27 && Math.abs(x) < X0 + 32; const ph = (t * 1.4 + h3) % 1; const y = 60 - ph * 62; if (y < 0.1) continue;
        if (under) { // rain sheeting off the robe sides: only in a thin curtain along the robe edges (|z| ~ 26) and behind the backs
          if (Math.abs(Math.abs(z) - 26.5) > 1.2 && Math.abs(x) < X0 + 28) continue; }
        if (inStone(x, y, z)) continue;
        RA.setXYZ(2 * nr, S0.x + x, S0.y + y, S0.z + z); RA.setXYZ(2 * nr + 1, S0.x + x + 0.05, S0.y + y - 1.4, S0.z + z); nr++; }
      for (let i = 2 * nr; i < NR * 2; i++) RA.setXYZ(i, 0, -9999, 0); RA.needsUpdate = true; rain.material.opacity = 0.5 * k; rain.visible = nr > 0; }
    // ---- the barber pole + night windows
    if (W.barberCore) W.barberCore.material.map.offset.set(0, -(t * 0.35) % 1);
    if (R.night >= 0 && E.setWindows) E.setWindows(R.night);
  };
  SET.hail21 = (k = 1) => { REQ().hail = k; };
  SET.bonk21 = (ts) => { REQ().bonk = ts; };
  SET.pebble21 = (Pw, ts) => { REQ().pebble.push([Pw.clone(), ts]); };
  SET.sun21 = (k = 1) => { REQ().sun = k; };
  SET.fall21 = (k = 1) => { REQ().fall = k; };
  SET.night21 = (k = 1) => { REQ().night = k; };

  // =============================================================================================== INTERIORS
  // a pole from butt B (axis point, world) along d into a king clone's robe front (model-local plane z -0.6): shaft + iron cap + chock
  const poleTo = (B, d, km, mat, floorY) => { km.updateMatrixWorld(true); const nW = v3(0, 0, 1).applyQuaternion(km.getWorldQuaternion(new THREE.Quaternion())).normalize();
    const pt = km.localToWorld(v3(0, 0, -0.6)); const pl = new THREE.Plane().setFromNormalAndCoplanarPoint(nW, pt); const hit = new THREE.Ray(B, d).intersectPlane(pl, v3());
    const C = hit || B.clone().addScaledVector(d, 30); const len = C.distanceTo(B); const ca = Math.max(0.2, Math.abs(d.dot(nW))), back = 0.75 * Math.sqrt(1 - ca * ca) / ca;
    const g = new THREE.CylinderGeometry(0.38, 0.43, Math.max(0.5, len - back - 0.6), 18); g.translate(0, (len - back - 0.6) / 2, 0); const m = new THREE.Mesh(g, mat); m.position.copy(B); m.quaternion.setFromUnitVectors(v3(0, 1, 0), d); m.castShadow = m.receiveShadow = true; world.add(m);
    if (E.G.t21_pole_cap) { const cap = E.G.t21_pole_cap.scene.clone(true); cap.quaternion.setFromUnitVectors(v3(0, 1, 0), d); cap.position.copy(C).addScaledVector(d, -back); cap.traverse(n => { if (n.isMesh) n.castShadow = true; }); world.add(cap); }
    const ck = P('t21_pole_butt', v3(B.x, floorY, B.z), 0, 1); if (ck) { const pb = ck.getObjectByName('PoleBand'), pc = ck.getObjectByName('Chock'); if (pb) { pb.quaternion.setFromUnitVectors(v3(0, 1, 0), d); pb.position.set(0, 0.62, 0).addScaledVector(d, -0.45); } if (pc) pc.rotation.set(0, Math.atan2(d.x, d.z), 0); }
    return { B, d, C, shaft: m }; };
  const ROOMY = 0;
  // ---------------------------------------------------------------- the KITCHEN
  { const K0 = MAP.Kitchen21 = v3(300, ROOMY, -2000), K = (x, y, z) => v3(K0.x + x, K0.y + y, K0.z + z);
    const kr = W.kitchen = P('cw_kitchen_room', K0.clone(), 0, 1, { shadow: true });
    kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; if (n.isMesh && n.material && n.material.name === 'LitOutside') n.visible = false; });
    const fl = kr.getObjectByName('Floor') || kr.getObjectByName('FloorMesh'); const flY = fl ? lb(fl).max.y : K0.y; MAP.KitchenFloorY21 = flY;
    const RX0 = K0.x - 8, RX1 = K0.x + 8, RZ0 = K0.z - 6.5, RZ1 = K0.z + 6.5;
    const tile = E.canvasTex(512, 512, (g, w) => { const n = 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = (i + j) % 2 === 1, h = hash(i * 9 + j, 77);
        const c = dark ? [112 + h * 10, 150 + h * 10, 120 + h * 8] : [246 - h * 8, 240 - h * 8, 226 - h * 8];
        g.fillStyle = `rgb(${c.map(Math.round).join(',')})`; g.fillRect(i * s, j * s, s, s); }
      g.strokeStyle = 'rgb(170,166,158)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set(16 / 4.8, 13 / 4.8);
    { const g = new THREE.PlaneGeometry(15.9, 12.9); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tile, roughness: 0.35, polygonOffset: true, polygonOffsetFactor: -2, name: 'K21Tiles' }));
      m.position.set(K0.x, flY + 0.004, K0.z); m.receiveShadow = true; world.add(m); regFloor(m); }
    // the window (back wall): its glass box -> the sill under it, the counter + sink below it
    let gb = null; kr.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Glass') { const b = lb(n); if (b.max.z < RZ0 + 0.6) gb = gb ? gb.union(b) : b; } });   // the BACK wall's window only
    const WC = kr.getObjectByName('WindowCentre'); const wc = WC ? WC.getWorldPosition(v3()) : K(0.5, 3.75, -6.5);
    const winBot = gb ? gb.min.y : wc.y - 1.0, winX = gb ? (gb.min.x + gb.max.x) / 2 : wc.x;
    const counter = P('bt2_kitchen_counter', v3(winX, flY, RZ0 + 1.5), 0, 1.0); if (counter) { const b = lb(counter); counter.position.z += (RZ0 + 0.05) - b.min.z; }
    const kit = E.G.t21_kitchen; const kn = nm => { const n = kit && node(kit, nm); if (!n) return null; const c = n.clone(true); c.position.set(0, 0, 0); c.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); world.add(c); return c; };
    const seat = (o, x, y, z) => { if (!o) return o; o.position.set(x, y, z); const b = lb(o); o.position.y += y - b.min.y; return o; };
    const sill = W.sill = kn('Sill'); if (sill) { sill.position.set(winX, winBot, RZ0 + 0.16); const b = lb(sill); sill.position.y += winBot - b.max.y + 0.0; MAP.SillTopY21 = winBot; }
    MAP.Sill21 = v3(winX - 0.15, winBot, RZ0 + 0.17);
    const stove = kn('Stove'); if (stove) { const cb = counter ? lb(counter) : null; seat(stove, cb ? cb.max.x + 0.45 : winX + 3.4, flY, RZ0 + 0.36); const sb = lb(stove); stove.position.z += (RZ0 + 0.04) - sb.min.z; }
    MAP.Stove21 = stove ? v3(stove.position.x, flY, stove.position.z + 1.1) : K(3.4, 0, -5);
    const fr = P('cw_fridge', K(-5.6, 0, -5.5), 0, 0.95); if (fr) { const b = lb(fr); fr.position.z += (RZ0 + 0.06) - b.min.z; fr.position.y += flY - b.min.y; }
    P('in_ceiling_lamp', K(0.6, 5.5, 0.6), 0, 1.2);
    const pt = W.portrait = kn('Portrait'); if (pt) { pt.rotation.y = PI / 2; seat(pt, RX0 + 0.1, flY + 1.85, K0.z - 1.2); const pb = lb(pt); pt.position.x += (RX0 + 0.02) - pb.min.x; }   // the left wall, facing +X
    MAP.Portrait21 = v3(RX0 + 0.1, flY + 2.3, K0.z - 1.2);
    // the table + its things (the bt2 table's own mugs / jug / bowl / fruit) + 4 plates + 2 cups
    const TX = 0.6, TZ = 0.8; const tb = W.table = P('bt2_kitchen_table', K(TX, 0, TZ), 0, 1.0); let top = 0.8;
    if (tb) { const b = lb(tb); tb.position.y += flY - b.min.y; const tn = tb.getObjectByName('Top'); top = tn ? lb(tn).max.y : lb(tb).max.y; }
    MAP.TableTop21 = top; MAP.Table21 = K(TX, top - K0.y, TZ);
    const TOP = []; // [object, its rest + the topple]
    if (tb) for (const nm of ['MugA', 'MugB', 'Jug', 'FruitBowl', 'Fruit0', 'Fruit1', 'Fruit2', 'Fruit3', 'Salt', 'Pepper']) { const n = tb.getObjectByName(nm); if (n) { home(n); TOP.push(n); } }
    const plates = []; const tbb = tb ? lb(tb) : null;
    if (kit && tbb) { const cx = (tbb.min.x + tbb.max.x) / 2, cz = (tbb.min.z + tbb.max.z) / 2, hx = (tbb.max.x - tbb.min.x) / 2, hz = (tbb.max.z - tbb.min.z) / 2;
      [[-0.55, 1], [0.55, 1], [-0.55, -1], [0.55, -1]].forEach(([fx, fz], k) => { const p = kn('Plate' + k); if (!p) return; seat(p, cx + fx * hx, top + 0.001, cz + fz * (hz - 0.28)); home(p); plates.push(p); TOP.push(p); });
      [[0.12, 1], [-0.25, -1]].forEach(([fx, fz], k) => { const c = kn('Cup' + k); if (!c) return; seat(c, cx + (fx * hx) + 0.3, top + 0.001, cz + fz * (hz - 0.42)); home(c); TOP.push(c); });
      MAP.Book21 = v3(cx - 0.05, top + 0.001, cz + 0.05); MAP.BookMia21 = v3(cx + 0.32, top + 0.001, cz - 0.08); MAP.TableEdge21 = v3(cx, flY, cz + hz + 0.62); }
    MAP.Book21 = MAP.Book21 || K(TX, top - K0.y, TZ);
    const br = SET.bookRed21 = P('t21_book_red', MAP.Book21.clone(), 0.25); const by = SET.bookYellow21 = P('t21_book_yellow', (MAP.BookMia21 || MAP.Book21).clone(), -0.35);
    if (br) home(br, true); if (by) { by.visible = false; home(by, false); }
    SET.kitchen21 = (o = {}) => { if (br) { if (o.book === 'sill') { br.position.copy(MAP.Sill21); br.rotation.set(0, 0.1, 0); br.visible = true; } else if (o.book === 'off') br.visible = false; else { br.position.copy(MAP.Book21); br.rotation.set(0, 0.25, 0); br.visible = true; } }
      if (by) by.visible = !!o.mia; };
    // the topple (notch one in the kitchen): each item tips over about its base edge away from the jolt (+x), slides a little;
    // the fruit rolls; Fruit0 rolls off the table edge and drops to the floor
    const REST = TOP.map(n => ({ n, p: n.position.clone(), q: n.quaternion.clone() }));
    SET.topple21 = (ts) => { if (ts === undefined || ts < 0) return;
      REST.forEach(({ n, p, q }, k) => { const h1 = hash(k, 101), h2 = hash(k, 102), d0 = 0.08 * k % 0.3, tt = Math.max(0, ts - d0 * 0.5);
        const isFruit = /Fruit/.test(n.name), isPlate = /Plate/.test(n.name);
        const dir = v3(Math.cos(h1 * 2 - 1), 0, Math.sin(h1 * 2 - 1)).normalize();
        const parW = n.parent; const dirL = dir.clone(); if (parW !== world) { const iq = parW.getWorldQuaternion(new THREE.Quaternion()).invert(); dirL.applyQuaternion(iq); }
        if (isFruit) { const roll = n.name === 'Fruit0' ? 1.4 : 0.25 + 0.2 * h2, u = 1 - Math.exp(-tt * 1.6), x = roll * u;
          n.position.copy(p).addScaledVector(dirL, x); n.quaternion.copy(q).premultiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0).cross(dirL).normalize(), x / 0.05));
          if (n.name === 'Fruit0' && tbb) { // off the edge: falls to the floor after x passes the edge
            const wp = n.getWorldPosition(v3()); const off = Math.max(0, x - 0.55); if (off > 0) { const tf = off / (roll * 1.6 * Math.exp(-tt * 1.6) + 0.3); const dy = Math.min(top - flY - 0.05, 4.9 * tf * tf);
              n.position.y -= dy / (parW.getWorldScale(v3()).y || 1); } void wp; } return; }
        const ang = (isPlate ? 0.0 : 1.5) * sm(0, 0.55, tt); const ax = v3(0, 1, 0).cross(dirL).normalize();
        n.quaternion.copy(q).premultiply(new THREE.Quaternion().setFromAxisAngle(ax, ang)); n.position.copy(p).addScaledVector(dirL, 0.06 * ang + (isPlate ? 0.08 * sm(0, 0.6, tt) : 0)).add(v3(0, isPlate ? 0.02 * Math.sin(Math.min(1, tt * 2) * PI) : 0.03 * ang, 0));
        if (isPlate) n.rotation.z += 0.0; }); };
    // THE VIEW out of the window: the family garden as in the street, rotated into the room (street -x = room -z)
    const OUT = W.kOut = new THREE.Group(); OUT.name = 'KitchenView21'; world.add(OUT);
    const XW = -46.5, ZW = -20.0;                       // the kitchen window in the street (the house's west wall)
    OUT.position.set(winX, flY, RZ0 - 0.4); OUT.rotation.y = -PI / 2;
    const at = (n, x, y, z, ry = 0, s = 1) => { if (!E.G[n]) return null; const o = E.G[n].scene.clone(true); o.position.set(x - XW, y, z - ZW); o.rotation.y = ry; o.scale.setScalar(s); o.traverse(m => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; } }); OUT.add(o); return o; };
    { const g = new THREE.PlaneGeometry(160, 120); g.rotateX(-PI / 2); const gm = new THREE.Mesh(g, M(0x8fb86a, { map: tx('grass_col.jpg', 1 / 4), name: 'K21Lawn' })); gm.position.set(-30, -0.02, 0); gm.receiveShadow = true; OUT.add(gm);
      const U = g.attributes.uv, Pp = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i) / 4, Pp.getZ(i) / 4); }
    const swA = at('t21_swing', -52.8, 0, -24.9), swB = at('t21_swing_crushed', -52.8, 0, -24.9); if (swB) swB.visible = false;
    at('nt_oak2', -57.0, 0, -12.5, 1.2, 0.9); at('nt_bush_round', -48.5, 0, -31.0, 0, 1); at('nt_bush_round', -57.6, 0, -31.0, 0.7, 0.9);
    for (let j = 0; j < 6; j++) at('st_picket_fence', -59.5, 0, -9.0 + (-33 + 9.0) * (j + 0.5) / 6, PI / 2, 1);
    for (let j = 0; j < 3; j++) at('st_picket_fence', -59.5 + 12.9 * (j + 0.5) / 3, 0, -33, 0, 1);
    const kA = W.kKing = new THREE.Group(); kA.position.set(-X0 - XW, 0, 0 - ZW); OUT.add(kA);
    const kM = E.G.t21_king_a ? E.G.t21_king_a.scene.clone(true) : null; const kNodes = {};
    if (kM) { kM.rotation.y = PI / 2; kM.traverse(n => { if (n.name) kNodes[n.name] = n; if (n.isMesh) { n.castShadow = true; n.receiveShadow = true; } }); kA.add(kM);
      kM.traverse(n => { if (n.isMesh && /KingMarble/.test(n.material.name)) { n.material = n.material.clone(); n.material.roughness = 0.32; n.material.envMapIntensity = 1.2; } }); }
    W.kitchenFrame = () => { const k = kings.a; kA.rotation.z = -k.th * PI / 180;
      for (const [nm, n] of Object.entries(kNodes)) { const s = k.nodes[nm]; if (s) n.visible = s.visible && (!s.userData.rest || s.parent === s.userData.rest.par); }
      if (swA && SET.swing21) swA.visible = SET.swing21.visible; if (swB && SET.swingCrushed21) swB.visible = SET.swingCrushed21.visible; };
    MAP.KDan21 = MAP.TableEdge21 || K(TX, 0, TZ + 1.4); MAP.KMom21 = MAP.Stove21; }

  // ---------------------------------------------------------------- the CLASSROOM
  { const C0 = MAP.Class21 = v3(360, ROOMY, -2000);
    const cr = W.classroom = P('t19_classroom', C0.clone(), 0, 1);
    if (cr) { const f = cr.getObjectByName('Floor') || cr.getObjectByName('FloorSlab'); if (f) regFloor(f); else { let fm = null; cr.traverse(n => { if (!fm && n.isMesh && n.material.name === 'ClassFloor') fm = n; }); if (fm) regFloor(fm); }
      const wf = cr.getObjectByName('WallFront'); if (wf) { wf.visible = false; home(wf, false); }
      // the window band (+X): its daylight panes -> find them, the poles go out through them
      let db = null; cr.traverse(n => { if (n.isMesh && /ClassDaylight/.test(n.material.name)) { const b = lb(n); db = db ? db.union(b) : b; W.classDay = W.classDay || []; W.classDay.push(n); } });
      W.classWin = db;
      const t = cr.getObjectByName('Teacher'); MAP.ClassTeacher21 = t ? t.getWorldPosition(v3()) : C0.clone();
      // desks turned to face the windows: 3 rows x 3, each kid facing +X
      MAP.ClassDesks21 = [];
      const wx = db ? db.min.x : C0.x + 6;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const p = v3(wx - 4.4 - i * 2.0, C0.y, C0.z - 2.6 + j * 2.4); const d = P('t19_standing_desk', p, -PI / 2, 1); if (d) MAP.ClassDesks21.push({ p, kid: p.clone().add(v3(-0.75, 0, 0)) }); }
      // 3 poles: a chock on the floor between the desk rows, rising +X out through the window glass (a broken-glass ring at the pane)
      MAP.ClassPole21 = []; const woodT = E.tex('../textures/t21_wood_col.png', 1, 6);
      const poleM = new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.82, color: 0xe0c8a8, name: 'M21ClassPole' });
      // outside the window: grass + KING A (tilted 30, his robe 30 m out; the poles end in it)
      const go = new THREE.PlaneGeometry(200, 160); go.rotateX(-PI / 2); const gm = new THREE.Mesh(go, M(0x8fb86a, { map: tx('grass_col.jpg', 1 / 4), name: 'C21Lawn' })); gm.position.set(C0.x + 100, C0.y - 0.05, C0.z); gm.receiveShadow = true; world.add(gm);
      { const U = go.attributes.uv, Pp = go.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i) / 4, Pp.getZ(i) / 4); }
      let km = null;
      if (E.G.t21_king_a && db) { const kc = new THREE.Group(); kc.position.set(db.min.x + 30, C0.y, C0.z); world.add(kc); km = E.G.t21_king_a.scene.clone(true); km.rotation.y = -PI / 2; kc.add(km); kc.rotation.z = 25 * PI / 180; W.classKing = kc;
        km.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; } }); }
      if (db && km) for (let j = 0; j < 3; j++) { const B = v3(wx - 2.5, C0.y + 0.62, C0.z - 2.6 + j * 2.4 + 1.2);
        const yWin = (db.min.y + db.max.y) / 2 + 0.2; const Wp = v3(db.min.x, yWin, B.z); const d = Wp.clone().sub(B).normalize();
        const r = poleTo(B, d, km, poleM, C0.y); P('t21_glass_hole', Wp.clone().add(v3(-0.02, 0, 0)), -PI / 2, 0.9);
        MAP.ClassPole21.push({ B, d, C: r.C, grip: B.clone().addScaledVector(d, 1.6) }); }
      // the daylight panes become clear glass so the view + the poles read through them
      for (const n of W.classDay || []) { n.material = n.material.clone(); n.material.transparent = true; n.material.opacity = 0.18; n.material.depthWrite = false; n.material.emissiveIntensity = 0; }
      const rc = SET.report21 = P('t21_report_card', MAP.ClassTeacher21.clone().add(v3(0, 1.2, 0)), 0, 1); if (rc) { rc.visible = false; home(rc, false); } } }

  // ---------------------------------------------------------------- the PARTY room (birthday)
  { const B0 = MAP.Party21 = v3(420, ROOMY, -2000), B = (x, y, z) => v3(B0.x + x, B0.y + y, B0.z + z);
    const pr = W.party = P('cw_kitchen_room', B0.clone(), 0, 1);
    if (pr) { pr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; if (n.isMesh && n.material.name === 'Wallpaper') { n.material = n.material.clone(); n.material.color.setHex(0xf6c4d4); } });
      const f = pr.getObjectByName('Floor') || pr.getObjectByName('FloorMesh'); const flY = f ? lb(f).max.y : B0.y; if (f) regFloor(f);
      const tb = P('bt2_kitchen_table', B(0, 0, 0.6), 0, 1); let top = 0.8;
      if (tb) { const b = lb(tb); tb.position.y += flY - b.min.y; for (const nm of ['MugA', 'MugB', 'Jug', 'FruitBowl', 'Fruit0', 'Fruit1', 'Fruit2', 'Fruit3', 'Salt', 'Pepper', 'MugABand', 'MugBBand', 'MugAH', 'MugBH', 'JugH', 'JugMilk', 'Spout']) { const n = tb.getObjectByName(nm); if (n) n.visible = false; }
        const tn = tb.getObjectByName('Top'); top = tn ? lb(tn).max.y : lb(tb).max.y; }
      const ck = SET.cake21 = P('t21_cake', B(-0.3, top - B0.y + 0.002, 0.6), 0, 1.6); if (ck) home(ck);
      MAP.Cake21 = B(-0.3, top - B0.y, 0.6); MAP.PartyKid21 = B(-0.3, flY - B0.y, 0.6 + 1.05);
      SET.cakeSlide21 = (k = 0) => { if (ck) ck.position.copy(MAP.Cake21).add(v3(0, 0.002, -0.6 * cl(k))); };
      // balloons, the trophy case (STRONGEST SHOULDERS), a pole in through the window
      for (let k = 0; k < 5; k++) P('t18_balloon', B(-5 + k * 0.6, 0, -5.2 + (k % 2) * 0.4), k, 1);
      const tc = P('t18_trophies', B(6.5, 0, -6.0), 0, 1);
      if (tc) { const plq = E.canvasTex(512, 128, (c, w, h) => { c.fillStyle = '#2a2a30'; c.fillRect(0, 0, w, h); c.fillStyle = '#e7c35a'; c.font = '700 40px Fred, DejaVu Sans, sans-serif'; c.textAlign = 'center'; c.fillText('STRONGEST SHOULDERS', w / 2, 56); c.font = '700 30px Fred, DejaVu Sans, sans-serif'; c.fillText('3 YEARS RUNNING', w / 2, 100); });
        tc.traverse(n => { if (n.isMesh && /CaseBanner/.test(n.material.name)) { n.material = n.material.clone(); n.material.map = plq; n.material.color.setHex(0xffffff); n.material.needsUpdate = true; } }); }
      let gb = null; pr.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Glass') { const b = lb(n); if (b.max.z < B0.z - 6.0) gb = gb ? gb.union(b) : b; } });
      const go = new THREE.PlaneGeometry(120, 80); go.rotateX(-PI / 2); const gm = new THREE.Mesh(go, M(0x8fb86a, { map: tx('grass_col.jpg', 1 / 4) })); gm.position.set(B0.x, B0.y - 0.05, B0.z - 46); gm.receiveShadow = true; world.add(gm);
      { const U = go.attributes.uv, Pp = go.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, Pp.getX(i) / 4, Pp.getZ(i) / 4); }
      let km = null;
      if (E.G.t21_king_b) { const kc = new THREE.Group(); kc.position.set(B0.x - 4, B0.y, B0.z - 34); world.add(kc); km = E.G.t21_king_b.scene.clone(true); kc.add(km); kc.rotation.x = 25 * PI / 180; km.traverse(n => { if (n.isMesh) n.castShadow = n.receiveShadow = true; }); }
      if (gb && km) { const Wp = v3((gb.min.x + gb.max.x) / 2 - 1.0, (gb.min.y + gb.max.y) / 2, gb.min.z), Bp = v3(-0.3 + B0.x - 1.3, flY + 0.62, B0.z + 1.9); const d = Wp.clone().sub(Bp).normalize();
        const woodT = E.tex('../textures/t21_wood_col.png', 1, 6);
        const r = poleTo(Bp, d, km, new THREE.MeshStandardMaterial({ map: woodT, roughness: 0.82, color: 0xe0c8a8 }), flY);
        P('t21_glass_hole', Wp.clone().add(v3(0, 0, 0.02)), 0, 0.9); MAP.PartyPole21 = { B: Bp, d, C: r.C }; } } }

  // ---------------------------------------------------------------- the LIVING ROOM (Dad asleep at the wall, the couch)
  { const L0 = MAP.Living21 = v3(480, ROOMY, -2000), L = (x, y, z) => v3(L0.x + x, L0.y + y, L0.z + z);
    const lr = W.living = P('gd_living_room', L0.clone(), 0, 1);
    if (lr) { lr.traverse(n => { if (n.isMesh && /FloorWater/.test(n.name)) n.visible = false; }); const f = lr.getObjectByName('Floor') || lr.getObjectByName('FloorSlab'); if (f) regFloor(f);
      SET.couch21 = P('gd_couch', L(0, 0, -0.6), 0, 1); P('in_lamp_floor', L(2.9, 0, -1.4), 0, 1); P('in_rug', L(0, 0.004, 1.4), 0, 1.6); P('in_bookshelf_full', L(7.6, 0, -2.0), -PI / 2, 1);
      MAP.Couch21 = L(0, 0, -0.2); MAP.DadWall21 = L(-3.5, 0, -5.6);
      const lp = new THREE.PointLight(0xffc488, 0, 9, 1.4); lp.position.copy(L(2.9, 2.4, -1.4)); world.add(lp);
      const mo = new THREE.SpotLight(0x8eaaff, 0, 24, 0.75, 0.6, 1.0); mo.position.copy(L(-1.0, 4.6, 9.5)); mo.target.position.copy(L(-2.5, 0, -4)); world.add(mo); world.add(mo.target);
      W.livingFrame = () => { const k = W.fx.T === now() ? W.fx.living : 0; lp.intensity = 2.5 * k; mo.intensity = 140 * k; }; SET.livingNight21 = (k = 1) => { REQ().living = k; }; } }

  // =============================================================================================== THE FRAME HOOK
  const prev = scene.onBeforeRender;
  scene.onBeforeRender = (...a) => { if (prev) prev(...a); const t = now();
    try { W.crushFrame(); W.splitFrame(); if (W.livingFrame) W.livingFrame(); W.wetFrame(); W.flagFrame(t); W.kitchenFrame(); W.fxFrame(t); } catch (e) { console.error('world21 frame', e); } };
  // per-frame defaults for the swaps the act part toggles (registered with home: reset() restores them)
  if (SET.swing21) home(SET.swing21, true); if (SET.swingCrushed21) home(SET.swingCrushed21, false);
  for (const p of SET.poles21) { home(p.shaft, true); home(p.cap, true); }
  G_desat(SET);
  SET.world21 = (t, v) => {};
  return W;
}

function G_desat(SET) { if (SET.desatWorld) SET.desatWorld(); }
