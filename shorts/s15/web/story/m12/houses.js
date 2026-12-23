// s12 "The Fog Below" - THE TREE HOUSES (web/story/m12/houses.js; split out of kit12.js with identical behaviour,
// docs/MODELS_12.md). Owner: the houses part. buildHome: the family's tree house (HomeDeck y 62 on T0 + house_c + porch
// lanterns; SET.home, MAP.HomePorch / HomeDeckW / HomeDeckE) and SET.homeFall(k) (THE TREE HOUSE FALLS, line 11).
// buildTownHouses: school (T2, y 70), shop (T3, y 58), party (T4, y 66) and the four neighbours. lantern = village.js lanternKit.
import { townSchool, townShop, townParty } from './townbuildings.js';   // (r2-buildings) the school / shop / party GLBs
const HOUSE_S = 1.2;   // the t12 cabins are built in lake house units; 1.2 makes the doors fit Dad (2.70)
export function buildHome(E, ST, lantern) {
  const { THREE, PI, v3, world, SET, place } = E;
  const K = SET.kit, MAP = SET.MAP, { T0 } = SET.T;
  // ---------------------------------------------------------------------- THE TOWN (decks, houses, bridges, lanterns)
  // HOME: the family's tree house on T0's deck (y 62), house_c at 0.8 facing +Z (door on the +Z side), porch toward +Z
  const homeG = new THREE.Group(); homeG.name = 'Home'; world.add(homeG);
  SET.home = { g: homeG };
  {
    const d = K.deck(T0, 0, 13, 62, 15, 14, { name: 'HomeDeck', gaps: [['S', -0.1, 0.1], ['E', -0.3, -0.05], ['W', -0.3, -0.05]] });
    homeG.attach(d.g);
    // (houses part) the family's tree-house cabin: src/models/t12_houses.py home() at 1.2 (door 1.56 x 2.88). Front wall
    // z 13.9, stoop to z 14.6 (|x| < 1.4), side walls x +-5.1, knee braces from the back wall into T0 (z ~5.3), the pulley
    // bucket hangs outside the deck's E edge (x ~8). Named nodes for the falling rig: SET.home.parts.
    const h = place('t12_home', v3(0, 62, 11.1), 0, HOUSE_S, null, { parent: homeG });
    SET.home.deck = d; SET.home.house = h;
    SET.home.parts = {}; for (const n of ['Body', 'Roof', 'Stoop', 'Chimney', 'Pulley', 'Braces']) SET.home.parts[n.toLowerCase()] = h.getObjectByName(n);
    MAP.HomePorch = v3(0, 62, 17.0); MAP.HomeDeckW = v3(-5.5, 62, 18.5); MAP.HomeDeckE = v3(5.5, 62, 18.5);
    for (const p of [v3(-6.8, 62, 19.6), v3(6.8, 62, 19.6)]) { const l = lantern(p, 0); homeG.attach(l); }
  }
  // THE TREE HOUSE FALLS (11): SET.homeFall(k) tips the whole home (deck + house + lanterns) outward about the deck's back
  // edge at the trunk (pivot (0, 61.4, 6.2), axis X) and drops it. k 0 intact | 0..0.25 the supports crack: it sags 5 deg |
  // 0.25..1 it tips to 40 deg | > 1: it falls (k - 1 = seconds, 9.8 u/s2, keeps tipping). reset() puts it back every frame.
  { const piv = v3(0, 61.4, 6.2), q = new THREE.Quaternion(), ax = v3(1, 0, 0);
    // the rope bridges tied to the home deck (all but homeStorm, which the family is on in 11-12) snap at the home end and swing
    // down from their far end as it tips (k 0.25 .. 1: 0 -> 78 deg), so the falling deck never passes through a bridge
    const swing = (br, a) => { const v = br.A.clone().sub(br.B).setY(0).normalize(), ax = v.clone().cross(v3(0, -1, 0)).normalize();
      const qq = new THREE.Quaternion().setFromAxisAngle(ax, a); br.g.quaternion.copy(qq); br.g.position.copy(br.B).sub(br.B.clone().applyQuaternion(qq)); };
    SET.homeFallBridges = ['homeSchool', 'homeShop', 'homeT5'];
    SET.homeFall = (k, o = {}) => { let a, dy = 0, dz = 0;
      const sw = k <= 0.25 ? 0 : 1.36 * E.easeIn(Math.min(1, (k - 0.25) / 0.6));
      for (const n of o.bridges || SET.homeFallBridges) if (SET.bridges && SET.bridges[n]) swing(SET.bridges[n], sw);
      if (k <= 0.25) a = 0.087 * (k / 0.25) ** 2; else if (k <= 1) a = 0.087 + (0.70 - 0.087) * E.easeIn((k - 0.25) / 0.75); else { const f = k - 1; a = 0.70 + f * 0.9; dy = -4.9 * f * f; dz = f * 2.5; }
      q.setFromAxisAngle(ax, a); homeG.quaternion.copy(q); homeG.position.copy(piv).sub(piv.clone().applyQuaternion(q)).add(v3(0, dy, dz)); }; }
}

export function buildTownHouses(E, ST, lantern) {
  const { THREE, PI, v3, world, SET, place } = E;
  const K = SET.kit, MAP = SET.MAP, { T2, T3, T4, T5, T6, T7, T8, T9 } = SET.T;
  // SCHOOL on T2 (y 70): cw_school at 0.55 on a big deck, a bell post
  { const d = K.deck(T2, 38, 1.5, 70, 22, 16, { name: 'SchoolDeck', gaps: [['S', -0.08, 0.08], ['W', -0.1, 0.1]] });
    townSchool(E); place('fs_bell_post', v3(46, 70, 7.5), 0, 1.2);
    MAP.School = v3(38, 70, 8.5); lantern(v3(28.5, 70, 8.8)); lantern(v3(47.5, 70, 8.8)); }
  // SHOP on T3 (y 58): ho_shop + a market stall + crates
  { const d = K.deck(T3, -40, -12, 58, 16, 14, { name: 'ShopDeck', gaps: [['E', -0.1, 0.1], ['S', -0.1, 0.1]] });
    townShop(E); place('fs_stall', v3(-35, 58, -9), -PI / 2, 1.0); place('st_crates', v3(-46.5, 58, -6.5), 0.3, 0.8);
    MAP.Shop = v3(-40, 58, -6.5); lantern(v3(-33, 58, -5.6)); }
  // PARTY on T4 (y 66): balloons, picnic tables, a lantern string, banner poles
  { const d = K.deck(T4, 8, -38, 66, 18, 14, { name: 'PartyDeck', gaps: [['N', -0.08, 0.08], ['S', -0.08, 0.08]] });
    townParty(E, ST); place('fs_picnic_table', v3(4, 66, -36.5), 0, 1.0); place('fs_picnic_table', v3(12.5, 66, -35.5), 0.2, 1.0);
    // fit pass: the lantern string hangs from the banner poles' arms (scale 1.22, the E pole turned to face in): its ends were
    // 1 u above the W arm and 1.1 off the E pole, tied to nothing
    place('fs_lantern_string', v3(8, 66 - 0.3, -32.2), 0, 1.4); place('fs_banner_pole', v3(-0.2, 66, -32.2), 0, 1.22); place('fs_banner_pole', v3(16.2, 66, -32.2), Math.PI, 1.22);
    MAP.Party = v3(8, 66, -34); }
  // neighbours: four more tree houses (house_a / b / d) on decks at different heights
  // (houses part) t12 cabins (src/models/t12_houses.py): c = wide log cabin + porch, a = A-frame, b = two-storey + balcony
  const nb = [[T5, 't12_cabin_c', 46, 44, 54], [T6, 't12_cabin_a', -2, 82, 74], [T7, 't12_cabin_b', -60, 8, 50], [T8, 't12_cabin_a', 80, -36, 78], [T9, 't12_cabin_b', -62, -56, 64]];
  // (houses part) the cabins now face AWAY from their trunk (the lake houses faced into it), backs 0.5 off the deck centre
  SET.cabins = [];
  for (const [T, hn, x, z, y] of nb) { K.deck(T, x, z, y, 14, 13, { gaps: [['N', -0.1, 0.1], ['S', -0.1, 0.1], ['E', -0.1, 0.1], ['W', -0.1, 0.1]] });
    const ry = Math.atan2(x - T.x, z - T.z), P = v3(x, y, z).add(v3(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(0.5));
    SET.cabins.push({ g: place(hn, P, ry, HOUSE_S), P, ry, name: hn }); lantern(v3(x + 5.6, y, z + 5.2)); }
  // fit pass: the curtains of the t12 cabins / home were in the window-frame trim's plane (the trim's inner faces z-fought
  // with them): every curtain vertex goes 0.012 back along its normal, once per shared geometry
  const done = new Set();
  for (const ob of [SET.home.g, ...SET.cabins.map(c => c.g)]) ob.traverse(m => { if (!m.isMesh || !m.material || m.material.name !== 'Curtain' || done.has(m.geometry)) return; done.add(m.geometry);
    const ps = m.geometry.attributes.position, nr = m.geometry.attributes.normal; if (!nr) return;
    for (let i = 0; i < ps.count; i++) ps.setXYZ(i, ps.getX(i) - 0.012 * nr.getX(i), ps.getY(i) - 0.012 * nr.getY(i), ps.getZ(i) - 0.012 * nr.getZ(i));
    ps.needsUpdate = true; m.geometry.computeBoundingBox(); m.geometry.computeBoundingSphere(); });
}
