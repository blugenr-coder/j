// s15 "Every Raindrop = 1 Year" - THE WORLD (web/story/m15/world15.js). Design r1 BLOCKOUT, called once by sets.js build().
// The layout + coordinates are in docs/STAGING.md section 0; what each piece is / where it comes from in docs/ASSETS.md.
//
// THE RAIN TOWN = #13's night town (m13/town13.js, read only: the street x -4..4, z +46 .. -42, houses both sides with lit windows,
//   street lamps, lantern strings, the well square at (0, 0, -31); the family home = t12_home on the EAST side, its door facing
//   west: MAP.HomeDoor) + what is new for #15:
//   - COVERED SIDEWALKS ON EVERY STREET: an arcade roof over each sidewalk (|x| 4.4 .. 7.4 = kerb to fence, front edge y 3.1 on the street side,
//     back y 3.5), striped canvas per house front, posts every ~3.3 on the street edge, a gutter + valance, warm bulbs under it
//     (SET.prac13 practicals: they light the walkers and the rain), and a roofed garden path from the arcade to every front door.
//     Rain stops on all of them (SET.rain15.cover) and drips off the front gutters in a curtain (SET.rain15.edge).
//   - THE WET LOOK: the street / square / sidewalks darker + glossy (SET.rain15.wet), puddles on the street, reflection streaks
//     under the lamps and the arcade bulbs (SET.rain15.reflect).
//   - THE SHELTER across the street from the home (WEST side, where a house stood): m15/shelter15.js (sets part): a concrete
//     bunker under an earth mound, a HEAVY STEEL DOOR on a hinge rig (SET.shelterDoor15), a red lamp + a SHELTER sign, and the REAL
//     dry, warm interior behind the door (MAP.ShelterIn, MAP.ShelterDoorIn): a lens inside looks out at the real street.
//   - Mr. Hobbs' HAT: m15/sets15.js, MAP.Hat on the open street by the first puddle (SET.hat15: the water filling it).
//   - THE STORY SETS (m15/sets15.js): the ceiling crack + fat drop, the living room with the baby photos + the radio, the porch,
//     umbrellas everywhere, the flashback yard; THE ROOF RIG (m15/roof15.js).
// THE INTERIORS = #13's (m13/home13.js): the bedroom at MAP.Bedroom (300, 0, 0) (two beds, window MAP.BedroomWindow looking west
//   at a town, the ceiling over Daniel's bed: MAP.BedDan), the kitchen at MAP.Kitchen (330, 0, 0). No rain falls in any interior box.
// The rain / window drops / lightning: m15/rain15.js. The age stages + shimmer: m15/age15.js.
import { util13 } from '../m13/util13.js';
import { props13 } from '../m13/props13.js';
import { town13 } from '../m13/town13.js';
import { home13 } from '../m13/home13.js';
import { rain15 } from './rain15.js';
import { shelter15 } from './shelter15.js';
import { sets15 } from './sets15.js';
import { roof15 } from './roof15.js';

// the GLBs the #15 sets place (sets.js ASSETS includes them): the living room, picture frames, Mr. Hobbs' hat, doors, the coat hook
export const ASSETS15 = ['gd_living_room', 'frame', 'ho_tophat', 'door', 'bt2_raincoat_hook', 'in_bookshelf_full', 'in_plant_pot', 'in_lamp_floor',
  'gd_couch', 'gd_coffee_table', 'gd_tv_stand', 'in_rug', 'st_crates', 'bt2_barrels', 'nt_bush_round', 'st_flowerbed', 'in_ceiling_lamp', 'in_coat_rack',
  'in_shoe_rack', 'gd_blanket_drape', 'gd_rubber_duck', 'gd_plush_duck', 'in_file_cabinet', 'gd_pickle_jar', 'gd_sneaker'];
export function world15(E, ST) {
  const { THREE, v3, PI, world, SET } = E;
  const MAP = SET.MAP, H = (a, b) => E.hash(a, b);
  const U = util13(E); const { M, mesh, merge } = U;
  ST.reset13 = ST.reset13 || [];
  props13(E, ST, U);                      // SET.prac13 / SET.light13 (the 12-light practical pool: ST.after13) + held props
  ST.dirtT13 = U.dirtTex(5);              // town13's sidewalk texture (ground13 normally makes it)
  SET.L13 = { STREET: { x0: -4, x1: 4, z0: 46, z1: -42 } };
  // ------------------------------------------------------------------------------------------------ ground (wet grass / dirt)
  { const g = new THREE.CircleGeometry(160, 64); g.rotateX(-PI / 2); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 60);
    const m = mesh(g, M(0x5c7048, { map: E.tex('../textures/grass_col.jpg', 1, 1), roughness: 0.7 }), world, false); m.name = 'Ground15'; m.position.z = 5; }
  town13(E, ST, U);
  home13(E, ST, U);
  const R = rain15(E, ST);
  ST.reset13.push(() => R.reset());
  (ST.after15 = ST.after15 || []).push(() => R.flush());
  // ------------------------------------------------------------------------------------------------ THE SHELTER (west, across from the home)
  const home = SET.townHouses.find(h => h.name === 't12_home');
  const HZ = home ? home.z : 8;
  MAP.Shelter = v3(-9.2, 0, HZ); MAP.ShelterDoor = v3(-6.75, 0, HZ);   // the door face (x -6.9) looks east at the street; stand at ShelterDoor
  { // clear the west house + garden props in front of it
    const lampObs = new Set((E.LAMPS || []).map(l => l.ob));
    const rm = []; for (const o of world.children) { if (lampObs.has(o)) continue; const p = o.position; if (o.isGroup || o.isMesh) { if (p.x < -4.6 && p.x > -40 && Math.abs(p.z - HZ) < 6.2 && !/Ground15|Street13|Sidewalk13|Square13/.test(o.name)) rm.push(o); } }
    // (review 1) the removed house's cobble path strip (geometry translated, mesh at the origin) z-fought through the shelter floor
    for (const o of world.children) { if (!o.isMesh || !o.geometry || rm.includes(o)) continue; const g = o.geometry; if (!g.boundingBox) g.computeBoundingBox(); const b = g.boundingBox;
      if (o.position.lengthSq() < 1e-6 && b.max.y < 0.06 && b.max.x < -5.5 && b.min.x > -11 && Math.abs((b.min.z + b.max.z) / 2 - HZ) < 6.2 && b.max.z - b.min.z < 2.5) rm.push(o); }
    for (const o of rm) world.remove(o);
    SET.townHouses = SET.townHouses.filter(h => !(h.side < 0 && Math.abs(h.z - HZ) < 6.2));
  }
  // THE SHELTER itself (bunker + earth mound + the heavy door rig + the real dry interior behind it): m15/shelter15.js
  shelter15(E, ST, U, R, HZ);
  // ------------------------------------------------------------------------------------------------ COVERED SIDEWALKS
  const SW = 4, X0 = 4.4, X1 = 7.4, YF = 3.1, YB = 3.5, Z0 = 45.6, Z1 = -22.4;   // the square (z < -22.5) has no arcade: it is open
  const stripes = [[0xc8463c, 0xf0e6d2], [0x3c7a5a, 0xf0e6d2], [0x3a5a96, 0xeee2c8], [0xd8a032, 0xf4ead6], [0x8a4a7a, 0xf0e6d2]];
  const stripeTex = (a, b) => { const ca = '#' + new THREE.Color(a).getHexString(), cb = '#' + new THREE.Color(b).getHexString();
    const t = E.canvasTex(256, 64, (g, w, h) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? cb : ca; g.fillRect(i * 32, 0, 32, h); } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const postM = M(0x3a3632, { roughness: 0.5, metalness: 0.3 }), gutM = M(0x5a5e62, { roughness: 0.4, metalness: 0.5 });
  const bulbM = new THREE.MeshBasicMaterial({ color: 0xffd9a0 }); bulbM.name = 'Glow';
  SET.arcade = [];
  for (const s of [-1, 1]) {
    // segments between the lamp posts / the shelter gap; the canvas changes colour every ~10 m
    const lampsZ = (MAP.StreetLamps || []).filter(p => Math.sign(p.x) === s).map(p => p.z);
    const gaps = s < 0 ? [[HZ - 3.1, HZ + 3.1]] : [];       // the shelter stands where the west arcade would be (it has its own canopy)
    for (const lz of lampsZ) gaps.push([lz - 0.42, lz + 0.42]);   // a slot round each street lamp's pole (its head is above the roof)
    const L = []; let seg = 0;
    for (let z = Z0; z > Z1; z -= 10) {
      const za = z, zb = Math.max(Z1, z - 10); const parts = [[zb, za]];
      for (const [g0, g1] of gaps) for (let i = parts.length - 1; i >= 0; i--) { const [a, b] = parts[i]; if (b <= g0 || a >= g1) continue; parts.splice(i, 1); if (a < g0) parts.push([a, g0]); if (b > g1) parts.push([g1, b]); }
      const [ca, cb] = stripes[(seg++ + (s > 0 ? 2 : 0)) % stripes.length], tx = stripeTex(ca, cb); tx.repeat.set(1, 1);
      const canvM = M(0xffffff, { map: tx, roughness: 0.75, side: THREE.DoubleSide });
      for (const [a, b] of parts) { const len = b - a; if (len < 0.5) continue;
        // the sloped roof: from (s*X1, YB) at the back to (s*X0, YF) at the street edge
        const dx = X1 - X0, dy = YB - YF, wid = Math.hypot(dx, dy);
        const g = new THREE.BoxGeometry(wid, 0.05, len); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * len / 2, uv.getY(i));
        g.rotateZ(s * Math.atan2(dy, dx)); g.translate(s * (X0 + X1) / 2, (YF + YB) / 2, (a + b) / 2);
        // rotate the texture so the stripes run across the street (u along z)
        const gg = g; L.push([gg, canvM]);
        // valance (a hanging strip along the street edge), gutter
        const v = new THREE.BoxGeometry(0.03, 0.32, len); v.translate(s * (X0 - 0.02), YF - 0.14, (a + b) / 2); L.push([v, canvM]);
        const gu = new THREE.BoxGeometry(0.12, 0.08, len); gu.translate(s * (X0 - 0.06), YF + 0.02, (a + b) / 2); L.push([gu, gutM]);
        R.cover(s > 0 ? X0 - 0.1 : -X1, s > 0 ? X1 : -X0 + 0.1, a, b, YB + 0.05);
        R.edge(s * (X0 - 0.12), a, b, YF);
        // posts every ~3.3 on the street edge (not where a lamp post stands)
        for (let pz = b - 0.2; pz > a + 0.1; pz -= 3.3) { if (lampsZ.some(lz => Math.abs(lz - pz) < 0.6)) continue; const pg = new THREE.CylinderGeometry(0.07, 0.08, YF, 8); pg.translate(s * (X0 + 0.08), YF / 2, pz); L.push([pg, postM]); }
        // bulbs under the roof every ~6.6 (warm practicals)
        for (let bz = b - 1.8; bz > a + 0.5; bz -= 6.6) { const bg = new THREE.SphereGeometry(0.09, 10, 8); bg.translate(s * 5.9, 3.12, bz); L.push([bg, bulbM]);
          SET.prac13(v3(s * 5.9, 3.0, bz), { c: 0xffc488, I: 5, d: 8, tag: 'arcade' }); R.lights.push({ p: v3(s * 5.9, 3.05, bz), r: 3.2 }); R.reflect(v3(s * 5.9, 0, bz), { c: 0xffb868, w: 0.55, len: 3.2, k: 0.55 }); }
        SET.arcade.push({ s, z0: a, z1: b }); }
    }
    merge(L, world, { name: 'Arcade15' });
  }
  // roofed garden paths: from the arcade's back edge to every front door (FRONT 9.5), 1.8 wide
  { const L = [], cm = M(0xe6dcc6, { roughness: 0.8, side: THREE.DoubleSide });
    for (const h of SET.townHouses) { const s = h.side, xa = X1, xb = 9.9, z = h.z;
      const g = new THREE.BoxGeometry(xb - xa, 0.05, 1.9); g.translate(s * (xa + xb) / 2, YB, z); L.push([g, cm]);
      for (const zz of [z - 0.9, z + 0.9]) { const pg = new THREE.CylinderGeometry(0.05, 0.06, YB, 8); pg.translate(s * 8.6, YB / 2, zz); L.push([pg, postM]); }
      R.cover(s > 0 ? xa : -xb, s > 0 ? xb : -xa, z - 0.95, z + 0.95, YB + 0.05); }
    merge(L, world, { name: 'Paths15' }); }
  // the houses' own roofs stop the rain too (a box per house, its footprint)
  for (const h of SET.townHouses) { const s = h.side; R.cover(s > 0 ? 9.4 : -9.4 - h.depth, s > 0 ? 9.4 + h.depth : -9.4, h.z - h.wid / 2, h.z + h.wid / 2, 8);
    R.solid(s > 0 ? 9.6 : -9.6 - h.depth, s > 0 ? 9.6 + h.depth : -9.6, h.z - h.wid / 2 + 0.2, h.z + h.wid / 2 - 0.2); }
  // ------------------------------------------------------------------------------------------------ the wet look, puddles, reflections
  world.traverse(n => { if (n.isMesh && /Street13|Square13|Sidewalk13/.test(n.name)) R.wet(n, n.name === 'Sidewalk13' ? 0.6 : 1); });
  for (const [x, z, rx, rz, ry] of [[-1.2, -12.3, 1.4, 0.9, 0.3], [1.8, -6, 1.1, 0.7, -0.5], [-2.0, 4.5, 1.6, 0.8, 0.1], [1.4, HZ + 2.2, 1.3, 0.75, 0.6], [-0.6, 18, 1.2, 0.8, -0.2], [2.2, 28, 1.0, 0.6, 0.4], [-1.6, 36, 1.5, 0.9, 0.2]])
    R.puddle(v3(x, 0, z), rx, rz, ry);
  for (const p of MAP.StreetLamps || []) { R.lights.push({ p: v3(p.x - Math.sign(p.x) * 0.6, 4.2, p.z), r: 5.5 }); R.reflect(v3(p.x - Math.sign(p.x) * 0.6, 0, p.z), { c: 0xffc070, w: 0.9, len: 6.5, k: 0.85 }); }
  // no rain inside the interiors (bedroom / kitchen): Daniel's room has its OWN cover (SET.coverDan15) so the roof rig can lift it
  { const B = MAP.Bedroom, x0 = B.x - 11.25, x1 = B.x - 0.15;
    R.cover(285, 345, -12, B.z - 6.25, 99); R.cover(285, 345, B.z + 6.25, 12, 99); R.cover(285, x0, B.z - 6.25, B.z + 6.25, 99); R.cover(x1, 345, B.z - 6.25, B.z + 6.25, 99);
    R.cover(x0, x1, B.z - 6.25, B.z + 6.25, 99); const c = SET.coverDan15 = R.covers[R.covers.length - 1]; c.ox0 = c.x0; c.ox1 = c.x1; }
  // ------------------------------------------------------------------------------------------------ anchors
  MAP.ArcadeEast = v3(6.3, 0, HZ - 4);    // under the east arcade, a few steps from the home's path
  MAP.ArcadeWest = v3(-6.3, 0, -4);
  MAP.StreetMid = v3(0, 0, HZ);           // the middle of the street between the home and the shelter (the run)
  MAP.FlashYard = MAP.HomeDoor ? MAP.HomeDoor.clone().add(v3(-0.6, 0, 2.6)) : v3(7.6, 0, HZ + 2.6);   // the flashback: the front garden (open)
  MAP.Stub = v3(0, 0, -4);                // the stub acts stand here (the open street)
  SET.HZ = HZ;
  // ------------------------------------------------------------------------------------------------ THE STORY SETS (sets part)
  sets15(E, ST, U, R);    // Mr. Hobbs' hat, the ceiling crack + fat drop, the living room + baby photos + the radio, the porch, umbrellas, the flashback yard
  roof15(E, ST, U, R);    // THE ROOF RIPPED OFF (outside + the bedroom ceiling)
  return R;
}
