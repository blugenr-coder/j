// s12 "The Fog Below" - THE KIT (design part, docs/ASSETS.md). Called from sets.js build(E). Everything new in #12 is built
// here and in the kit modules web/story/m12/ (split r1, docs/MODELS_12.md: behaviour identical to the single-file kit):
//   m12/util.js      kitUtil: the M() / mesh() helpers
//   m12/trees.js     giant trunks, roots, branches, leaf crowns, THE BREAKABLE BRANCH; the giant trees, the home branches, the storm branch
//   m12/bridges.js   decks / platforms, rope bridges, ladders, ropes, railings; the town bridges, the storm deck, the storm ladder
//   m12/houses.js    the family's tree house (+ SET.homeFall), school / shop / party, the neighbours
//   m12/village.js   lantern strings, the glowing lantern posts, the lower village
//   m12/fog.js       THE FOG LAYER (Y_FB / Y_FT)
//   m12/destruct.js  (empty) the falling bridge / house / branch rigs
// Kept in this file: the storm wind (SET.wind), the yellow bead bracelet, the arm / leg aims + contact rigs (cast part), the
// silhouette tint, and the hands field (buildHands). The lake kit is reused for the houses, lanterns, small trees and props.
//
// WORLD (Y up, units = scene units; Daniel is 2.15 tall, Dad ~2.75):
//   y 0            the lower village's ground (a full floor 860 x 860, a cobble square round the catch spot)
//   y 16 .. 30     THE FOG (Y_FB .. Y_FT; the top billows +-3, the bottom +-1.5); opaque from either side
//   y 40           the storm branch (tree T1), y 44-48 the lowest town decks; the town's platforms y 48 .. 82
//   y 0 .. 150     the giant trunks (root flares in the village, leaf blocks from y 118 up)
// The town and the village share the same trees: the trunks go down through the fog into the village.
import { Y_FB, Y_FT, buildFog } from './m12/fog.js';
import { kitUtil } from './m12/util.js';
import { kitTrees, buildGiants, buildHomeBranches, buildStormBranch } from './m12/trees.js';
import { kitBridges, buildTownBridges, buildStormLadder } from './m12/bridges.js';
import { buildHome, buildTownHouses } from './m12/houses.js';
import { kitVillage, lanternKit, buildVillage } from './m12/village.js';
import { buildDestruct } from './m12/destruct.js';
export { Y_FB, Y_FT };

export function buildKit(E, ST) {
  const { THREE, PI, v3, world, SET, place, canvasTex, planks } = E;
  const MAP = SET.MAP;
  const { M, mesh } = kitUtil(E);
  // ------------------------------------------------------------------------------------------------- the kit modules
  SET.kit = {};
  const TR = kitTrees(E, ST), BR = kitBridges(E, ST);
  ST.mats = { barkT: TR.barkT, plankM: BR.plankM, beamM: BR.beamM, ropeM: BR.ropeM, leafM: TR.leafM, crackM: TR.crackM };
  kitVillage(E, ST);

  // ------------------------------------------------------------------------------------------------- the wind (storm)
  // SET.wind(k, o): the storm's wind for this frame (k 0..1): every tree's leaf crown rocks (gusts, deterministic in E.T), the
  // rope bridges swing about their end-to-end line (except o.still: names of bridges someone stands on, e.g. ['homeStorm']),
  // and the hanging rope swings. reset() puts everything back every frame (sets.js home()).
  SET.wind = (k = 1, o = {}) => { const T = E.T, still = new Set(o.still || []);
    for (const t of SET.trees) { const ph = t.x * 0.07 + t.z * 0.05, g = 0.6 + 0.4 * Math.sin(T * 0.7 + ph * 0.3);
      t.crown.rotation.set(k * g * 0.035 * Math.sin(T * 1.9 + ph), 0, k * g * 0.03 * Math.sin(T * 1.5 + ph * 1.3)); }
    for (const [n, br] of Object.entries(SET.bridges || {})) { if (still.has(n)) continue;
      const ax = br.B.clone().sub(br.A).normalize(), a = k * 0.09 * Math.sin(T * 1.7 + br.L * 0.3) * (0.7 + 0.3 * Math.sin(T * 0.6));
      const R = new THREE.Quaternion().setFromAxisAngle(ax, a);   // about the line through A: pos' = A + R (pos - A)
      br.g.quaternion.premultiply(R); br.g.position.sub(br.A).applyQuaternion(R).add(br.A); }
    if (SET.stormRope && SET.stormRope.visible) { SET.stormRope.rotation.set(k * 0.08 * Math.sin(T * 2.1), 0, k * 0.06 * Math.sin(T * 1.6)); }
  };

  // ------------------------------------------------------------------------------------------------- the bracelet
  // Mia's yellow bead bracelet: 12 big round beads (bright yellow, a touch self-lit so it reads at night) on a cord, sized for an
  // R6 arm block (1 x 1 stud): ring r 0.8 stud, beads r 0.2 stud. SET.bracelet(id, on) puts one on a character's LEFT wrist
  // (child of the arm joint: it follows every pose); SET.braceletLoose = a free copy (world) for the falling shot (line 7).
  // r2 (sets part): the first bracelet was a loose ring r 0.8 + beads r 0.2 (2x the arm's width: it read as a hoop of
  // oranges). Now 15 beads r 0.16 roll round the arm block itself: their centres follow the 1 x 1 stud arm section grown by
  // one bead radius (a rounded square), so every bead touches the arm and none goes into it; a thin cord on the same path.
  const beadM = M(0xffc000, { roughness: 0.3, emissive: 0x8a5a00, emissiveIntensity: 0.7 }), beadM2 = M(0xffd400, { roughness: 0.3, emissive: 0x8a6a00, emissiveIntensity: 0.7 });
  const cordM = M(0xfff0c0, { roughness: 0.6 });
  ST.braceletMats = [beadM, beadM2];
  const RB = 0.16, NB = 15;
  const braceletPath = u => { // u 0..1 round the rounded square (half side 0.5, corner radius RB), centre (0, 0)
    const P4 = 4 * 1.0 + 2 * PI * RB; let d = u * P4;
    const sides = [[v3(0.5 + RB, 0, -0.5), v3(0, 0, 1), v3(0.5, 0, 0.5), 0], [v3(0.5, 0, 0.5 + RB), v3(-1, 0, 0), v3(-0.5, 0, 0.5), 1],
      [v3(-0.5 - RB, 0, 0.5), v3(0, 0, -1), v3(-0.5, 0, -0.5), 2], [v3(-0.5, 0, -0.5 - RB), v3(1, 0, 0), v3(0.5, 0, -0.5), 3]];
    for (const [s0, dir, cc, k] of sides) { if (d <= 1) return s0.clone().addScaledVector(dir, d); d -= 1;
      const arc = PI / 2 * RB; if (d <= arc) { const a0 = k * PI / 2 + d / RB; return cc.clone().add(v3(Math.cos(a0) * RB, 0, Math.sin(a0) * RB)); } d -= arc; }
    return sides[0][0].clone(); };
  const mkBracelet = () => { const g = new THREE.Group(); g.name = 'YellowBracelet';
    for (let k = 0; k < NB; k++) { const b = mesh(new THREE.SphereGeometry(RB, 14, 10), k % 2 ? beadM2 : beadM, g, false); b.position.copy(braceletPath((k + 0.5) / NB)); }
    const pts = []; for (let k = 0; k <= 48; k++) pts.push(braceletPath(k / 48));
    mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 48, 0.035, 5, true), cordM, g, false); return g; };
  ST.bracelets = {};
  SET.bracelet = (id, on = true) => { const ch = E.CH[id]; if (!ch) return; let b = ST.bracelets[id];
    if (!b) { b = ST.bracelets[id] = mkBracelet(); b.position.set(-0.5, -1.0, 0); ch.P.ArmL.add(b); }   // the left wrist (arm block x -1..0, y -1.5..0.5)
    b.visible = on; return b; };
  SET.braceletLoose = mkBracelet(); SET.braceletLoose.scale.setScalar(0.456); SET.braceletLoose.visible = false; world.add(SET.braceletLoose);

  // ------------------------------------------------------------------------------------------------- arm / leg aims
  // Pose overrides AFTER S(): SET.aim(id, 'ArmR', x, y, z) sets a joint to an absolute rotation (the engine's aim() convention:
  // x > 0 swings an arm / leg forward, ArmR z > 0 / ArmL z < 0 raise it to the side), with the engine's side-raise pivot fix.
  // Used for the hand-in-hand / hanging / holding contacts the stock pose options do not cover (docs/STAGING.md).
  SET.aim = (id, k, x, y = 0, z = 0) => { const ch = E.CH[id]; if (!ch || !ch.base) return; const P = ch.P[k];
    P.quaternion.setFromEuler(new THREE.Euler(x, y, z)); P.position.copy(ch.base[k]);
    if (z && (k === 'ArmR' || k === 'ArmL')) { const sx = k === 'ArmR' ? 0.3 : -0.3, sy = 0.1, c = Math.cos(z), s = Math.sin(z); P.position.x += sx - (sx * c - sy * s); P.position.y += sy - (sx * s + sy * c); } };
  // the world position of a character's hand end (the end of the arm block, 2 studs from the shoulder), after S() / SET.aim()
  SET.hand = (id, k = 'ArmR') => { const ch = E.CH[id]; ch.g.updateMatrixWorld(true); const P = ch.P[k];
    return P.localToWorld(v3(k === 'ArmR' ? 0.5 : -0.5, -1.5, 0)); };
  // IK for one arm: rotate the arm joint so the hand end (2 studs down the block) lies on the line to `target` (world). The arm
  // keeps its length; returns the hand end's world position (short of the target if it is out of reach).
  const HV = v3(0.5, -1.5, 0), HVn = HV.clone().normalize();
  SET.reach = (id, k, target) => { const ch = E.CH[id]; const J = ch.P[k]; ch.g.updateMatrixWorld(true);
    const hv = k === 'ArmR' ? HVn : v3(-0.5, -1.5, 0).normalize();
    J.position.copy(ch.base[k]); J.updateMatrixWorld(true);
    const pq = J.parent.getWorldQuaternion(new THREE.Quaternion()), jw = J.getWorldPosition(v3(0, 0, 0));
    const d = target.clone().sub(jw).applyQuaternion(pq.invert()).normalize();
    J.quaternion.setFromUnitVectors(hv, d); ch.g.updateMatrixWorld(true); return SET.hand(id, k); };
  // a piggyback: carrier at p facing ry with the rider on the back (closest's tuned offsets; ride + the carrier's pose options)
  SET.piggy = (carrier, rider, p, ry, t, co = {}, ro = {}) => {
    const c = E.S(carrier, p, ry, { t, calm: true, ...co }); const hc = c.sc / E.AV_SCALE, hr = E.CH[rider].sc / E.AV_SCALE;
    const off = v3(0.2, 0.8 * hc + 0.4 - 0.8 * hr + (c.g.position.y - p.y), 0.38).applyAxisAngle(v3(0, 1, 0), ry);
    if (co.act) { c.g.updateMatrixWorld(true); const tw = c.P.Torso.getWorldPosition(v3(0, 0, 0)); c.g.position.y; off.y += 0; ST._pgTorso = tw; }
    return E.S(rider, p.clone().add(off), ry, { t: t + 1, ride: 1, calm: true, headX: -0.05, ...ro }); };
  // PRONE: lay a character face down along `dir` (head toward dir) with the front of its torso on height y, its body axis
  // through point p (world). Call after S() (which sets the facing); returns the character.
  SET.prone = (id, p, dir, y) => { const ch = E.CH[id]; const ry = Math.atan2(dir.x, dir.z) + PI;
    ch.g.quaternion.setFromAxisAngle(v3(0, 1, 0), ry).multiply(new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -PI / 2));
    // feet at the g origin, the torso centre 3 studs along the body: put the torso centre at p, its front on y
    ch.g.position.copy(p).addScaledVector(dir, -3 * ch.sc); ch.g.position.y = y + 0.5 * ch.sc; ch.g.updateMatrixWorld(true); return ch; };
  // THE HANG (lines 13-20): Dad lies face down along the storm branch (head toward its tip), his body a little toward the hang
  // side, his left arm flat along the branch top (holding on), Mia lying on his back (her head between his shoulders, arms at
  // his sides); his right arm goes down over the side to Daniel's wrist; Daniel hangs below the branch's side face (torso
  // >= o.dist clear of it), right arm straight up, legs swinging a little over the fog.
  // o: { u (along the branch, default 0.5), df, nf, mf, shake (Dad's arm tremble 0..1), dist (default 0.16) }. Returns
  // { clear: Daniel's torso clearance from the branch side face (u) }.
  SET.hang = (t, o = {}) => {
    const b = SET.storm, dir = b.dir, up = v3(0, 1, 0), HW = b.w / 2, top = b.top;
    const p = b.at(o.u ?? 0.5);
    E.S('dad', v3(0, 0, 0), 0, { t, face: o.df || 'worried', calm: true });
    const dad = E.CH.dad; const right = v3(1, 0, 0).applyQuaternion(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), Math.atan2(dir.x, dir.z) + PI));
    SET.prone('dad', p.clone().addScaledVector(right, 0.22), dir, top);
    SET.aim('dad', 'LegL', 0, 0, -0.04); SET.aim('dad', 'LegR', 0, 0, 0.04);
    // left arm: flat along the branch top toward the tip (in the prone frame 'up' along the body = raise the arm overhead)
    SET.aim('dad', 'ArmL', 2.95, 0, 0.06);
    dad.g.updateMatrixWorld(true);
    const J = dad.P.ArmR.getWorldPosition(v3(0, 0, 0)), tr = o.shake ? Math.sin(E.T * 41) * 0.025 * o.shake : 0;
    const want = HW + 0.19 + (o.dist ?? 0.16), sOff = J.clone().sub(p).dot(right), reachU = 1.58 * dad.sc * 0.98;
    const dx = Math.min(reachU * 0.85, Math.max(0.2, want - sOff)), dy = Math.sqrt(Math.max(0.01, reachU * reachU - dx * dx));
    const H = SET.reach('dad', 'ArmR', J.clone().addScaledVector(right, dx).addScaledVector(up, -dy + tr));
    // Mia on his back: prone too, her torso front on his back (torso depth 1 stud), her head between his shoulder blades
    E.S('mia', v3(0, 0, 0), 0, { t: t + 1, face: o.mf || 'sad', calm: true });
    SET.prone('mia', p.clone().addScaledVector(right, 0.22).addScaledVector(dir, -0.35), dir, top + 1.0 * dad.sc + 0.01);
    SET.aim('mia', 'ArmL', 0.35, 0, -0.35); SET.aim('mia', 'ArmR', 0.35, 0, 0.35);   // hands down round his sides
    // Daniel facing the branch, right arm up
    E.S('dan', v3(0, 0, 0), Math.atan2(right.x, right.z), { t, face: o.nf || 'scared', calm: true });
    SET.aim('dan', 'ArmR', 3.05, 0, -0.06); SET.aim('dan', 'LegL', 0.18 + 0.1 * Math.sin(E.T * 1.3)); SET.aim('dan', 'LegR', -0.12 - 0.1 * Math.sin(E.T * 1.3));
    const g = E.CH.dan.g; g.updateMatrixWorld(true); const hn = SET.hand('dan', 'ArmR');
    g.position.add(H.clone().sub(hn)).addScaledVector(up, 0.28).addScaledVector(dir, 0.43);   // his wrist beside Dad's hand
    g.updateMatrixWorld(true);
    const tc = E.CH.dan.P.Torso.getWorldPosition(v3(0, 0, 0)); ST.hangClear = tc.clone().sub(p).dot(right) - 0.19 - HW;
    SET.stormRope.visible = false;
    return { dad, mia: E.CH.mia, dan: E.CH.dan, clear: ST.hangClear, H };
  };
  // silhouette tint (the hands in the fog seen from above): k 0 normal .. 1 a dark blue-grey shape
  ST.sil = new Set();
  SET.silhouette = (id, k) => { const ch = E.CH[id]; if (!ch) return; if (k > 0) ST.sil.add(id); else ST.sil.delete(id); ch.g.traverse(n => { if (!n.isMesh) return; const m = n.material;
    if (!m.userData.c0) m.userData.c0 = m.color.clone(); m.color.copy(m.userData.c0).lerp(ST.silC || (ST.silC = new THREE.Color(0x232a3a)), k); }); };

  // ------------------------------------------------------------------------------------------------- THE FOG LAYER (m12/fog.js)
  buildFog(E, ST);
}

// =================================================================================================== THE SETS
// sets.js build() calls buildSets(E, ST) after buildKit(). Anchors go to SET.MAP (feet points, deck tops). The order is the
// single-file kit's (the scene graph order is unchanged).
export function buildSets(E, ST) {
  const lantern = lanternKit(E, ST);   // village.js
  buildGiants(E, ST);                  // trees.js: T0-T9 + the far forest
  buildHome(E, ST, lantern);           // houses.js: the family's tree house + SET.homeFall
  buildHomeBranches(E, ST);            // trees.js: the walk branch, the breakable branch
  buildTownHouses(E, ST, lantern);     // houses.js: school, shop, party, neighbours
  buildTownBridges(E, ST);             // bridges.js: the rope bridges, the storm deck
  buildStormBranch(E, ST);             // trees.js: the storm branch, its fork and rope
  buildStormLadder(E, ST);             // bridges.js
  buildVillage(E, ST, lantern);        // village.js: the lower village
  buildDestruct(E, ST);                // destruct.js (empty)
}

// =================================================================================================== THE HANDS FIELD
// "Hands were reaching up out of the fog. Hundreds of them." (16-17): seen from above. r2 (fog-hands part): the old field (160
// dark arms-up villager silhouettes with their heads in the fog) read as dark debris. Now ~170 people's ARMS rise out of the fog
// round the hang point: R6 arm blocks in skin tones (some with a shirt sleeve and cuff), each ending in a blocky open hand
// (a flat palm, four fingers, a thumb) bent back at the wrist so the palm faces up toward the hang point (Daniel); a few close
// ones are bigger. Every arm stands in the fog: its base is put a fixed depth under the LOCAL fog top (the same noise as the
// fog volume, evaluated in the vertex shader), so each one comes out of a billow by the same length, and soft fog puffs wrap
// round every wrist where it breaks the surface. A slow deterministic sway (E.T). From below the real villagers stand on the
// ground; the field only exists in frames whose shot calls SET.hands(k, rise) (sets.js reset() hides ST.handsIM).
export function buildHands(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  // additive lamp fx (halos / ground pools, made by the engine before boot) add the fog colour on top of the fog when seen
  // through it: the village's are hidden while the lens is above the fog bottom, the town's while it is below the fog top
  ST.lowFx = []; ST.highFx = [];
  world.traverse(o => { if (!(o.isSprite || (o.isMesh && o.material && o.material.blending === THREE.AdditiveBlending))) return;
    const p = o.getWorldPosition(v3(0, 0, 0)); (p.y < 16 ? ST.lowFx : p.y > 30 ? ST.highFx : []).push(o); });
  // ---- the geometry: one arm (base at the origin, up +y), palm toward +z; open / grasping hand, right / left (mirrored)
  const LA = 2.6;   // the arm block (R6: 1 stud wide); the hand adds ~0.9
  const box = (parts, w, h, d, cx, cy, cz, rx = 0, rz = 0, pivot = null) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(cx, cy, cz);
    if (rz || rx) { const pv = pivot || v3(cx, cy - h / 2, cz); g.translate(-pv.x, -pv.y, -pv.z); if (rz) g.rotateZ(rz); if (rx) g.rotateX(rx); g.translate(pv.x, pv.y, pv.z); }
    parts.push(g.toNonIndexed()); };
  const merge = (parts, mirror) => { let n = 0; for (const p of parts) n += p.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3); let o = 0;
    for (const p of parts) { const P = p.attributes.position.array, N = p.attributes.normal.array;
      for (let t = 0; t < P.length; t += 9) for (const k of mirror ? [0, 2, 1] : [0, 1, 2]) { const i = t + k * 3;
        pos[o] = mirror ? -P[i] : P[i]; pos[o + 1] = P[i + 1]; pos[o + 2] = P[i + 2]; nor[o] = mirror ? -N[i] : N[i]; nor[o + 1] = N[i + 1]; nor[o + 2] = N[i + 2]; o += 3; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.computeBoundingSphere(); return g; };
  const armGeo = (curl, mirror) => { const parts = [], wb = -0.62 + 0.12 * curl;   // wb: the wrist bent back (palm up toward the lens)
    box(parts, 0.5, LA, 0.5, 0, LA / 2, 0);
    const hand = []; box(hand, 0.5, 0.52, 0.24, 0, LA + 0.26, 0.02);                                        // the palm (flatter than the arm)
    [-0.18, -0.06, 0.06, 0.18].forEach((x, k) => box(hand, 0.105, 0.4 - (k === 0 ? 0.07 : k === 3 ? 0.03 : 0), 0.17, x, LA + 0.52 + 0.2, 0.02, curl * (0.55 + 0.1 * k), [0.15, 0.05, -0.05, -0.15][k]));   // fingers
    box(hand, 0.12, 0.32, 0.16, 0.31, LA + 0.12 + 0.16, 0.06, 0.25 * curl, -0.8);                         // the thumb
    for (const g of hand) { g.translate(0, -LA, 0); g.rotateX(wb); g.translate(0, LA, 0); parts.push(g); }
    return merge(parts, mirror); };
  const sleeveGeo = () => { const parts = []; box(parts, 0.56, LA - 0.8, 0.56, 0, (LA - 0.8) / 2, 0); box(parts, 0.62, 0.13, 0.62, 0, LA - 0.8 - 0.06, 0); return merge(parts, false); };
  // ---- the material: the arm's base is moved to a fixed depth under the local fog top (vertex shader, the fog's own noise)
  const TOP = `
float sfTopAt(vec2 xz) { float t = sfA.z; vec3 p = vec3(xz.x, sfA.y, xz.y);
  vec3 q = vec3(p.x * 0.045 + t * 0.03, p.y * 0.09 - t * 0.02, p.z * 0.045 + t * 0.022);
  float n1 = sfNoise(q), n = n1 * 0.62 + sfNoise(q * 2.6 + vec3(3.1, 7.7 + n1, 1.3) + vec3(-t * 0.07, t * 0.05, t * 0.06)) * 0.38;
  float b2 = sfNoise(vec3(p.x * 0.018 - t * 0.01 + n1 * 0.35, 0.5, p.z * 0.018 + t * 0.012)), cdd, csw, cl = sfTrunk(p, t, cdd, csw);
  return sfA.y + (n - 0.5) * sfB.w * 2.0 + (b2 - 0.5) * sfB.w * 1.6 + 2.4 * cl; }`;
  const onTop = (m, lift) => { m.onBeforeCompile = sh => {
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + ST.SF_COMMON + TOP)
        .replace('#include <project_vertex>', `vec4 mvPosition = instanceMatrix * vec4(transformed, 1.0);
mvPosition.y += sfTopAt(instanceMatrix[3].xz) - sfA.y;
{ vec3 ip = instanceMatrix[3].xyz; ip.y = sfA.y; float near = smoothstep(4.5, 8.0, length(ip - cameraPosition) / max(length(instanceMatrix[0].xyz), 0.5));   // r2-judge: no arm right at the lens (a cut chunk in the frame corner)
  mvPosition.xyz = mix(ip + vec3(0.0, -4.0, 0.0), mvPosition.xyz, near); }
mvPosition = modelViewMatrix * mvPosition; gl_Position = projectionMatrix * mvPosition;`);
      // lit: a little self-light so the skin reads in the storm night (the fog's glow from below on the arms)
      if (lift) sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ' + lift.toFixed(3) + ';'); };
    m.customProgramCacheKey = () => 'sfHands' + lift; return m; };
  const skinM = onTop(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0 }), 0.16);
  const sleeveM = onTop(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0 }), 0.12);
  // ---- the people: a few big ones close under the hang point first (SET.hands(0.3) shows those), then the rest by area
  const C = SET.MAP.Catch, HP = SET.storm ? SET.storm.at(0.5) : C.clone().setY(40), NP = 170, people = [];
  for (let j = 0; j < NP; j++) { const big = j < 7;
    const a = E.hash(j, 31) * 2 * PI + (big ? j * 0.9 : 0), r = big ? 3.2 + 5.5 * E.hash(j, 37) : 3 + 33 * Math.sqrt(E.hash(j, 37));
    const x = C.x + Math.sin(a) * r, z = C.z + Math.cos(a) * r;
    people.push({ x, z, ry: Math.atan2(HP.x - x, HP.z - z) + (E.hash(j, 43) - 0.5) * 0.7, s: 0.8 * (big ? 1.35 + 0.25 * E.hash(j, 49) : 0.85 + 0.3 * E.hash(j, 49)),   // HUNT: x0.8 (the arms were ~4x a cast member's arm next to Daniel)
      two: big || E.hash(j, 51) > 0.18, ph: E.hash(j, 47) * 6, sk: Math.floor(E.hash(j, 57) * 7), sl: E.hash(j, 59) < 0.45 ? Math.floor(E.hash(j, 61) * 8) : -1,
      dep: (big ? 0.65 : 0.3) + (big ? 0.35 : 1.15) * E.hash(j, 63),   // r2-judge: wider spread (some just a hand, some to the shoulder)
      curl: E.hash(j, 67) < 0.4 ? 1 : 0, open: 0.1 + 0.25 * E.hash(j, 69) }); }
  const SKIN = [[0.96, 0.70, 0.52], [0.90, 0.62, 0.44], [0.74, 0.48, 0.31], [0.56, 0.35, 0.22], [0.40, 0.25, 0.16], [0.96, 0.78, 0.18], [0.94, 0.68, 0.56]];
  const CLOTH = [[0.20, 0.35, 0.75], [0.75, 0.20, 0.18], [0.20, 0.55, 0.30], [0.90, 0.70, 0.20], [0.45, 0.25, 0.60], [0.25, 0.25, 0.28], [0.85, 0.85, 0.80], [0.15, 0.55, 0.60]];
  // the arms (two per person, some one): which geometry (curl x side), the shoulder point, the reach direction
  const arms = [];
  for (const [pi, P] of people.entries()) for (const side of P.two ? [-1, 1] : [E.hash(pi, 71) < 0.5 ? -1 : 1]) {
    const fw = v3(Math.sin(P.ry), 0, Math.cos(P.ry)), rt = v3(fw.z, 0, -fw.x);
    const bx = P.x + rt.x * side * 0.48 * P.s, bz = P.z + rt.z * side * 0.48 * P.s;
    arms.push({ P, pi, side, bx, bz, g: P.curl * 2 + (side < 0 ? 1 : 0), out: side * (P.open + 0.08 * E.hash(pi, 73 + side)), ph: P.ph + side * 0.7 }); }
  const NG = 4, ims = [], cnt = [0, 0, 0, 0];
  for (const A of arms) A.k = cnt[A.g]++;
  for (let g = 0; g < NG; g++) { const im = new THREE.InstancedMesh(armGeo(g >> 1, (g & 1) === 1), skinM, Math.max(1, cnt[g])); im.name = 'HandsField' + g; im.visible = false; im.frustumCulled = false;
    im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, cnt[g]) * 3), 3); world.add(im); ims.push(im); }
  const slIM = new THREE.InstancedMesh(sleeveGeo(), sleeveM, arms.length); slIM.name = 'HandsFieldSleeves'; slIM.visible = false; slIM.frustumCulled = false;
  slIM.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(arms.length * 3), 3); world.add(slIM);
  const lin = c => c.map(x => Math.pow(x, 2.2));   // the palettes are sRGB; instance colours are linear
  SKIN.forEach((c, i) => { SKIN[i] = lin(c); }); CLOTH.forEach((c, i) => { CLOTH[i] = lin(c); });
  arms.forEach((A, j) => { const c = SKIN[A.P.sk]; ims[A.g].instanceColor.setXYZ(A.k, c[0], c[1], c[2]); const d = CLOTH[Math.max(0, A.P.sl)]; slIM.instanceColor.setXYZ(j, d[0], d[1], d[2]); });
  // ---- the fog round the wrists: soft camera-facing puffs where each arm breaks the fog top (same vertex-shader fog top)
  const NPF = 3, pq = new THREE.InstancedBufferGeometry(); pq.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); pq.setIndex([0, 1, 2, 0, 2, 3]);
  const aP = new THREE.InstancedBufferAttribute(new Float32Array(arms.length * NPF * 4), 4); pq.setAttribute('aP', aP); pq.instanceCount = arms.length * NPF;
  const puffM = new THREE.ShaderMaterial({ uniforms: ST.fogUni, transparent: true, depthWrite: false, fog: false, toneMapped: false,
    vertexShader: ST.SF_COMMON + TOP + `
attribute vec4 aP; varying vec2 vUv; varying float vA;
void main() { vUv = position.xy; vA = step(0.001, aP.z) * (0.75 + 0.25 * fract(aP.w * 7.13));
  vec3 c = vec3(aP.x, sfTopAt(aP.xy) - 0.25 + 0.12 * sin(sfA.z * 0.8 + aP.w), aP.y);
  vec3 r = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), u = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
  gl_Position = projectionMatrix * viewMatrix * vec4(c + (r * position.x * 1.15 + u * position.y * 0.7) * aP.z * smoothstep(4.0, 8.0, length(c - cameraPosition)), 1.0); }`,
    fragmentShader: ST.SF_COMMON + `
varying vec2 vUv; varying float vA;
void main() { float d = length(vUv), n = sfNoise(vec3(vUv * 2.7, vA * 9.0));
  float a = (1.0 - smoothstep(0.1 + 0.3 * n, 1.0, d)) * vA * 0.6; if (a < 0.004) discard;   // r2-judge: softer, fog-coloured (no white collar ring)
  vec3 col = sfB.rgb * (0.98 + 0.08 * vUv.y + 0.08 * n);   // a little brighter than the fog top: lit billows round the wrist
  gl_FragColor = vec4(min(col, vec3(1.0)), a); }` });
  const puffs = new THREE.Mesh(pq, puffM); puffs.name = 'HandsFieldPuffs'; puffs.visible = false; puffs.frustumCulled = false; puffs.renderOrder = 3; world.add(puffs);
  ST.handsIM = [...ims, slIM, puffs];
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qy = new THREE.Quaternion(), sc = v3(1, 1, 1), p = v3(0, 0, 0), Z = v3(0, 0, 0), up = v3(0, 1, 0), dir = v3(0, 0, 0);
  // k: 0 off .. 1 all of them; rise: extra height (u) for a "reaching higher" beat
  SET.hands = (k = 1, rise = 0) => { k = Math.max(0, Math.min(1, k)); const n = Math.round(people.length * k);
    ST.handsOn = n > 0; for (const o of ST.handsIM) o.visible = n > 0;
    const T = E.T;
    arms.forEach((A, j) => { const P = A.P, on = A.pi < n || (k > 0 && E.hash(A.pi, 53) < k * 0.6);
      const sw = Math.sin(T * 1.3 + A.ph) * 0.07, sw2 = Math.sin(T * 0.9 + A.ph * 1.7) * 0.05, reach = 0.5 + 0.5 * Math.sin(T * 0.7 + P.ph);
      // reach: up, leaning a little out to the side and toward the hang point (Daniel), swaying
      const fw = v3(Math.sin(P.ry), 0, Math.cos(P.ry)), rt = v3(fw.z, 0, -fw.x);
      dir.set(0, 1, 0).addScaledVector(rt, -A.out + sw).addScaledVector(fw, 0.18 + sw2).normalize();
      q.setFromUnitVectors(up, dir).multiply(qy.setFromAxisAngle(up, P.ry + A.side * 0.12));
      const dep = P.dep * P.s - (rise + 0.18 * reach) ;   // how deep the shoulder is under the local fog top
      p.set(A.bx, 30 - dep, A.bz); m.compose(p, q, on ? sc.setScalar(P.s) : Z); ims[A.g].setMatrixAt(A.k, m);
      m.compose(p, q, on && P.sl >= 0 ? sc.setScalar(P.s) : Z); slIM.setMatrixAt(j, m);
      // the puffs: round the point where the arm breaks the fog top
      const t0 = dep / dir.y, cx = A.bx + dir.x * t0, cz = A.bz + dir.z * t0;
      for (let f = 0; f < NPF; f++) { const a = f * 2.1 + A.ph, rr = (f ? 0.42 : 0.12) * P.s, i = j * NPF + f;
        aP.setXYZW(i, cx + Math.sin(a) * rr, cz + Math.cos(a) * rr, on ? (0.5 + 0.28 * E.hash(j, 81 + f)) * P.s * (f ? 1 : 1.25) : 0, E.hash(j, 91 + f) * 6.28); } });
    for (const im of ims) im.instanceMatrix.needsUpdate = true; slIM.instanceMatrix.needsUpdate = true; aP.needsUpdate = true; };
}
