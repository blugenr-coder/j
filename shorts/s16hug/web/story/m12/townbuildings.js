// s12 "The Fog Below" - THE TREE-TOWN BUILDINGS (web/story/m12/townbuildings.js). Owner: the r2-buildings part
// (docs/MODELS_12.md 13). The school / shop / party buildings were the lake / s7 "house on a slab" models (cw_school, ho_shop,
// ho_party); now bpy GLBs in the t12 cabin style (src/models/t12_town.py, house units, placed at 1.2 like the cabins):
//   townSchool(E)  t12_school on the SchoolDeck (y 70): log school, SCHOOL letters, bell cupola, play tower + slide, rope swing
//   townShop(E)    t12_shop on the ShopDeck (y 58): plank grocer, striped awning, fruit crates, SHOP blade sign, goods hoist
//   townParty(E, ST)  t12_party on the PartyDeck (y 66): hex gazebo + cake table; here: bunting round its eaves, two paper
//                  lantern strings from its back posts to the back banner poles, balloons tied to its entrance posts and to
//                  two of the deck's E rail posts.
// Called from houses.js buildTownHouses in place of the three old place() calls (same decks, same footprints: the school
// x 32-44 / z -4.6..2.6 (+ porch to 3.4, play E to x 46.8), the shop x -45.9..-40.1 / z -17.2..-11.2 (+ awning / crates to
// z -9.0, hoist E to x -38.0), the gazebo r 3.5 round (8, -40.6)). Each returns the placed Group. Deterministic.
const S = 1.2;
export const TOWN_ASSETS = ['t12_school', 't12_shop', 't12_party'];

// (as houses.js does for the cabins) the lake window kit's curtains lie in the window trim's plane: every curtain vertex goes 0.012
// back along its normal, once per geometry
const curtainsBack = g => { g.traverse(m => { if (!m.isMesh || !m.material || m.material.name !== 'Curtain' || m.geometry.userData.cb) return; m.geometry.userData.cb = 1;
  const ps = m.geometry.attributes.position, nr = m.geometry.attributes.normal; if (!nr) return;
  for (let i = 0; i < ps.count; i++) ps.setXYZ(i, ps.getX(i) - 0.012 * nr.getX(i), ps.getY(i) - 0.012 * nr.getY(i), ps.getZ(i) - 0.012 * nr.getZ(i));
  ps.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); }); return g; };

export function townSchool(E) {
  const { v3, place, SET } = E;
  const g = curtainsBack(place('t12_school', v3(38, 70, -1.0), 0, S)); g.name = 'School'; SET.school = g; return g;
}

export function townShop(E) {
  const { v3, place, SET } = E;
  const g = curtainsBack(place('t12_shop', v3(-43, 58, -14.2), 0, S)); g.name = 'Shop'; SET.shop = g; return g;
}

export function townParty(E, ST) {
  const { v3, place, SET, PI } = E;
  const K = SET.kit, P = v3(8, 66, -40.6);
  const g = place('t12_party', P, 0, S); g.name = 'PartyGazebo'; SET.gazebo = g;
  // the gazebo's six post tops (house units: r 2.9 at angles k*60 deg, eave beam z 3.0; front = -Y (house) = +Z (world))
  const post = (k, z, r = 2.9) => P.clone().add(v3(r * Math.cos(k * PI / 3), z, -r * Math.sin(k * PI / 3)).multiply(v3(S, S, S)));
  // bunting just outside the eave beams (r 3.12: tied round the posts' outer faces; inside, the flags hung in the spindle frieze),
  // post to post; the flags end ~3.1 over the floor (Dad is 2.75)
  for (let k = 0; k < 6; k++) K.bunting(post(k, 2.95, 3.12), post((k + 1) % 6, 2.95, 3.12), { sag: 0.16, shift: k, step: 0.45, len: 0.36 });
  // paper lanterns from the back posts (k 1, 2) to the back banner poles' tops (pole a (-0.5, -44.4), b (16.5, -44.4), h 4.0)
  if (K.lanternString) { K.lanternString(post(1, 3.1), v3(16.5, 66 + 3.88, -44.4), { n: 5, sag: 0.45, c0: 0 });
    K.lanternString(post(2, 3.1), v3(-0.5, 66 + 3.88, -44.4), { n: 5, sag: 0.45, c0: 1 }); }
  // balloons: tied round the entrance posts' outer faces (k 4, 5) at rail height, and to two of the deck's E rail posts (x 17.265, rope top y 66.96)
  if (K.balloons) {
    K.balloons(post(4, 1.25, 3.02), { n: 4, seed: 11, h: 2.5, drift: v3(-0.4, 0, 1.9) });   // (drift: out past the roof's eave)
    K.balloons(post(5, 1.25, 3.02), { n: 4, seed: 13, h: 2.5, drift: v3(0.4, 0, 1.9) });
    K.balloons(v3(17.265, 66.96, -40.33), { n: 3, seed: 17, h: 2.6, drift: v3(-0.4, 0, 0) });
    K.balloons(v3(17.265, 66.96, -35.67), { n: 4, seed: 19, h: 2.8, drift: v3(-0.4, 0, 0.2) });
  }
  return g;
}
