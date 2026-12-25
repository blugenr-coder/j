// s19 "Never Sit Down" - THE BAKERY + THE SCHOOL HALLWAY (web/story/m19/rooms19.js). DESIGN part block-in.
//   MAP.Bakery19 (430, 0, -400)  t19_bakery (src/models/t19_sets.py): the room 10 x 8 x 4.2 (x -5 .. 5, z -4 .. 4; front = the
//                                shop window wall at z +4, the display counter across the back at z -2.0, x -3.6 .. 2.0, the
//                                bread wall z -3.75, the kitchen door x 3.6 in the back wall), loaves on the 3 shelves (t14
//                                bread GLBs), 3 pendant lamps (in_ceiling_lamp: the engine's practical light), THE TWO STOOLS at
//                                the window ledge: MAP.StoolA19 (the red one, x -3.0) / MAP.StoolB19 (THE HERO, mint, x -0.4),
//                                z +3.31; MAP.Mia19Bakery (Mia at the counter glass, facing -Z), MAP.Baker19 (behind the counter).
//                                SET.bakeryStools19 = [red, hero] (placed; the chairs part rigs them).
//   MAP.School19 (400, 0, -400)  t18_hallway (#18, reused): 7 x 16 x 3.8 along Z (x -3.5 .. 3.5, z -8 .. 8): lockers on the left
//                                wall (-X), classroom doors on the right wall (+X) at z -6 and z +6, the window wall at the far end
//                                (z -8), bright panels. MAP.Hall19Door = the door at z -6 (the chairs come out of it).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
export const R19_OWN = ['t19_bakery', 't18_hallway', 't14_prop_loaf', 't14_prop_loaf_b', 't14_prop_boule', 't14_prop_baguette', 'in_ceiling_lamp',
  't14_prop_flour_sacks', 't14_prop_bread_rack', 't14_prop_peel', 'in_plant_pot', 't18_trophies', 'st_trashcan', 'in_corkboard', 'in_poster', 't14_prop_rag_rug', 't14_prop_bread_bowl'];   // (review19 r1) lived-in dressing
const LOADED = {};
await Promise.all(R19_OWN.map(async n => { try { LOADED[n] = await new GLTFLoader().loadAsync(new URL(`../../../assets/${n}.glb`, import.meta.url).href); } catch (e) { console.warn('rooms19: no ' + n); } }));

export function rooms19(E, ST = {}) {
  const { THREE, PI, v3, world, SET, place } = E;
  Object.assign(E.G, LOADED);
  const MAP = SET.MAP;
  const regFloor = m => { if (SET.addFloor) SET.addFloor(m); else { m.updateMatrixWorld(true); (SET.FLOORS = SET.FLOORS || []).push({ m, box: new THREE.Box3().setFromObject(m) }); } return m; };
  const invFloor = (c, w, d) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ visible: false })); m.position.copy(c); world.add(m); return regFloor(m); };
  // ------------------------------------------------------------------------------------------- THE BAKERY
  { const B0 = MAP.Bakery19 = v3(430, 0, -400), B = (x, y, z) => v3(B0.x + x, B0.y + y, B0.z + z);
    const room = SET.bakery19 = place('t19_bakery', B0.clone(), 0, 1, null, { shadow: true });
    invFloor(B0.clone(), 9.9, 7.9);
    room.updateMatrixWorld(true);
    const spot = n => { const o = room.getObjectByName(n); return o ? o.getWorldPosition(v3(0, 0, 0)) : null; };
    MAP.StoolA19 = spot('StoolA') || B(-3.0, 0, 3.31); MAP.StoolB19 = spot('StoolB') || B(-0.4, 0, 3.31);
    MAP.Mia19Bakery = spot('MiaSpot') || B(-1.2, 0, -0.85); MAP.Baker19 = spot('Baker') || B(-0.6, 0, -3.0);
    SET.bakeryStools19 = [place('t19_stool_bakery', MAP.StoolA19.clone(), 0.3, 1, null, { shadow: true }), place('t19_stool_hero', MAP.StoolB19.clone(), -0.2, 1, null, { shadow: true })];
    // loaves on the bread wall (3 shelves, z -3.75, tops 1.575 / 2.175 / 2.775) + baskets of rolls on the counter ends
    const BR = ['t14_prop_loaf', 't14_prop_boule', 't14_prop_loaf_b', 't14_prop_baguette'];
    for (const [r, y] of [1.575, 2.175, 2.775].entries()) for (let k = 0; k < 9; k++) {
      const n = BR[(k + r) % 4]; if (!E.G[n]) continue; const x = -3.5 + k * 0.68 + 0.08 * E.hash(k, r);
      place(n, B(x, y, -3.72 + 0.05 * E.hash(k, r + 3)), n === 't14_prop_baguette' ? 0.15 : E.hash(k, r + 5) * 3, 1); }
    // pendant lamps (the engine's practical light sits in the nearest one)
    for (const x of [-3.0, -0.8, 1.4]) place('in_ceiling_lamp', B(x, 4.2, 0.4), 0, 1);
    // (review19 r1) the empty east half of the shop floor: flour sacks + a peel by the kitchen door, a bread rack on the east wall,
    // a potted plant by the front door (nothing in the stools' slide lane: ledge z +3.3 -> Mia at the counter's west end)
    const dress = (n, p, ry) => E.G[n] && place(n, p, ry, 1, null, { shadow: true });
    dress('t14_prop_flour_sacks', B(4.15, 0, -1.1), -PI / 2 + 0.15); dress('t14_prop_peel', B(4.92, 0, -2.6), -PI / 2);
    dress('t14_prop_bread_rack', B(4.62, 0, 1.55), -PI / 2); dress('in_plant_pot', B(4.4, 0, 3.4), 0.6);
    dress('t14_prop_rag_rug', B(1.9, 0.004, 1.3), 0.08);   // the doormat rug on the empty floor in front of the door (clear of the slide lane)
    if (E.G.t14_prop_bread_bowl) place('t14_prop_bread_bowl', B(0.75, 1.15, 3.72), 0.4, 0.42); }   // rolls on the window ledge
  // ------------------------------------------------------------------------------------------- THE SCHOOL HALLWAY (#18's)
  { const S0 = MAP.School19 = v3(400, 0, -400);
    SET.hall19 = place('t18_hallway', S0.clone(), 0, 1, null, { shadow: true });
    invFloor(S0.clone(), 6.9, 15.9);
    MAP.Hall19Door = v3(S0.x + 3.3, S0.y, S0.z - 6.0); MAP.Hall19Door2 = v3(S0.x + 3.3, S0.y, S0.z + 6.0);
    // (review19 r1) the hallway was bare on the right wall: #18's trophy case between the doors, a corkboard + a poster, a bin
    const dress = (n, p, ry) => E.G[n] && place(n, p, ry, 1, null, { shadow: true });
    dress('t18_trophies', v3(S0.x + 3.5 - 0.285, S0.y, S0.z - 0.8), -PI / 2);
    dress('in_corkboard', v3(S0.x + 3.49, S0.y + 1.75, S0.z + 3.4), -PI / 2); dress('in_poster', v3(S0.x + 3.49, S0.y + 1.85, S0.z - 3.7), -PI / 2);
    dress('st_trashcan', v3(S0.x + 2.95, S0.y, S0.z + 7.35), 0.4);
    // the 3 FLIPPED chairs by the far door (line 12): STAGING's z -3.9 / -4.75 put two of them leg-in-leg; 1.3 m apart instead
    MAP.HallFlip19 = [v3(S0.x + 2.75, S0.y, S0.z - 3.6), v3(S0.x + 2.75, S0.y, S0.z - 4.9), v3(S0.x + 2.75, S0.y, S0.z - 7.2)]; }
  return true;
}

// FLIPPED-chair rest pose (pure): rotate a chair upside down (rotation.x = PI) and roll it about X until it rests stably on the
// floor on its own key points (the seat top / cushion corners, the back top, the leg feet), like a real chair turned over.
// keys = local points [[x, y, z]...] (three coords, front +Z), com = local centre of mass. Returns { rx, y } for ob.rotation.x and
// ob.position.y (above the floor) so the lowest key point touches the floor.
export function flipRest(THREE, keys, com) {
  const q = new THREE.Quaternion(), e = new THREE.Euler(), p = new THREE.Vector3();
  const at = a => { e.set(Math.PI + a, 0, 0); q.setFromEuler(e); let lo = 1e9; for (const k of keys) { p.set(...k).applyQuaternion(q); lo = Math.min(lo, p.y); } p.set(...com).applyQuaternion(q); return { h: p.y - lo, lo }; };
  // roll from a = 0 downhill to the nearest local minimum of the COM height above the support
  let a = 0, best = at(0).h; const st = 0.01;
  for (const dir of [1, -1]) { let b = 0, hb = at(0).h; while (Math.abs(b) < 1.6) { const h = at(b + dir * st).h; if (h > hb + 1e-6) break; b += dir * st; hb = h; } if (hb < best) { best = hb; a = b; } }
  return { rx: Math.PI + a, y: -at(a).lo };
}
