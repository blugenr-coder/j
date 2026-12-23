// s13 DESIGN PROOF (docs/ASSETS.md, docs/STAGING.md): fixed lenses that prove the three risky things BEFORE the sets / cast
// parts build them for real. Everything here is a PROTOTYPE built inside the test (sets.js / cast12.js are not touched):
//   (a) faces: the sleeper stare (r_wide), the blink (r_blink), the watering eye / tears, on Daniel (glasses), Mia and a crowd
//       avatar, at a medium close-up; plus the Mia candidates line-up (a teen that reads older than Daniel)
//   (b) the dig site scale: the hole (terraced heightfield) + the bell tower + 50 diggers with wooden shovels in both hands
//   (c) a guard: helmet + earmuffs + uniform + a lantern in the hand + a sack of gold
// Run: TEST=design13 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8 FRAC=0.5 node src/render.js stills 540 960
// Deterministic: every pose / prop placement is a pure function of t (the shot functions re-place everything every frame).
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const MIA_CANDS = ['av_ivy', 'av_tess', 'av_skye', 'av_zoe', 'av_rosa', 'av_crowd_13', 'av_crowd_22', 'av_crowd_44', 'av_crowd_11', 'av_crowd_21'];
const CROWD_AV = ['av_crowd_00', 'av_crowd_01', 'av_crowd_02', 'av_crowd_03', 'av_crowd_04', 'av_crowd_07', 'av_crowd_08', 'av_crowd_09', 'av_crowd_12',
  'av_crowd_14', 'av_crowd_16', 'av_crowd_17', 'av_crowd_18', 'av_crowd_23', 'av_crowd_24', 'av_crowd_26', 'av_crowd_28', 'av_crowd_30', 'av_crowd_31', 'av_crowd_33',
  'av_crowd_36', 'av_crowd_37', 'av_crowd_38', 'av_crowd_39', 'av_crowd_40', 'av_crowd_41', 'av_crowd_43'];
const GUARD_AV = ['av_crowd_19', 'av_crowd_10', 'av_crowd_25', 'av_crowd_45'];
const FACES13 = ['r_wide', 'r_blink', 'r_blink_smile', 'r_wide_water', 'r_wide_tear', 'r_stare', 'r_awake', 'r_cry_closed'];
const LOADED = {}, IMG = {}, META = {};
{
  const L = new GLTFLoader();
  await Promise.all([...MIA_CANDS, ...CROWD_AV, ...GUARD_AV].map(async n => { LOADED[n] = await L.loadAsync(new URL(`../../assets/rbx/${n}.glb`, import.meta.url).href); }));
  await Promise.all([...FACES13, ...FACES13.map(n => 'dg_' + n)].map(async n => { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMG[n] = im; }));
  Object.assign(META, await (await fetch(new URL('../../assets/rbx/meta.json', import.meta.url).href)).json());
}

export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world } = E;
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const H = (a, b) => E.hash(a, b);
  // ------------------------------------------------------------------------------------------------ faces + extra avatars
  for (const [n, im] of Object.entries(IMG)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const [n, g] of Object.entries(LOADED)) E.RBX[n] = g;
  for (const [k, v] of Object.entries(META)) if (!E.AVMETA['av_' + k] && v.skin) E.AVMETA['av_' + k] = v;
  Object.assign(E.LOOKS.bwoods, { exp: 1.5, hemi: [0x8ea2d8, 0x403a48, 1.3] });
  const F = (id, f) => (CH[id].o.glasses ? 'f_dg_' : 'f_') + f;   // face key for a character
  const mk = (id, av, o = {}) => { if (!CH[id]) E.makeChar(id, { av, ...o }); return CH[id]; };
  // Mia (chosen, view 0): av_crowd_22 (long blonde hair, teal cable-knit sweater, the adult 'mom' body) with DANIEL'S skin tone
  E.AVMETA.av_crowd_22 = { ...E.AVMETA.av_crowd_22, skin: E.AVMETA.av2_daniel.skin };
  MIA_CANDS.forEach((av, k) => mk('mc' + k, av));
  // the crowd: 50 sleepers / diggers (s0..s49) over 27 crowd avatars
  for (let k = 0; k < 50; k++) mk('s' + k, CROWD_AV[k % CROWD_AV.length]);
  GUARD_AV.forEach((av, k) => mk('g' + k, av));
  // Mia = the chosen candidate (see view 0): av_crowd_22 tinted? no: av_tess. Scaled to a teen height (~2.45 vs Daniel 2.15)
  const MIA = 'mc' + MIA_CANDS.indexOf('av_crowd_22');
  const height = id => { const ch = CH[id]; ch.g.visible = true; ch.g.position.set(0, -500, 0); ch.g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(ch.g); ch.g.visible = false; return b.max.y - b.min.y; };
  const setH = (id, h) => { const ch = CH[id], h0 = height(id), inner = ch.g.children[0]; inner.scale.multiplyScalar(h / h0); ch.sc = inner.scale.x; };
  // ------------------------------------------------------------------------------------------------ attachments (head / torso)
  const partMesh = (ch, k) => { if (k === 'Head') return ch.P.HeadMesh; return ch.P[k].children.find(n => n.isMesh && !/Accessory/i.test(n.name)) || ch.P[k].children.find(n => n.isMesh); };
  const localBox = (ch, k) => { const m = partMesh(ch, k); m.geometry.computeBoundingBox(); m.updateMatrix(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrix); return b; };
  // WAX: a small yellow-white blob in each ear (the R6 head's side faces, at the eye line); parented to the head joint
  const waxM = M(0xf2e6a8, { roughness: 0.45, emissive: 0x3a3010, emissiveIntensity: 0.4 });
  const addWax = id => { const ch = CH[id], b = localBox(ch, 'Head'), J = ch.P.HeadMesh.parent, c = b.getCenter(v3()), sz = b.getSize(v3());
    for (const s of [-1, 1]) { const w = new THREE.Mesh(new THREE.IcosahedronGeometry(0.17, 1), waxM); w.scale.set(0.7, 1, 1);
      w.position.set(c.x + s * (sz.x / 2 + 0.03), c.y - sz.y * 0.04, c.z + 0.02); w.name = 'Wax'; J.add(w); } };
  // GUARD: uniform (navy coat, dark trousers), a belt with a brass buckle, a steel kettle helmet with a brim, earmuffs (red
  // pads + a band over the helmet), head accessories (hair / hats) hidden under the helmet
  const coat = M(0x27345e, { roughness: 0.75 }), trou = M(0x23211f, { roughness: 0.8 }), belt = M(0x4a3020, { roughness: 0.6 }), brass = M(0xd8a640, { roughness: 0.35, metalness: 0.7 });
  const steel = M(0x8d96a2, { roughness: 0.35, metalness: 0.75 }), muff = M(0xb8322e, { roughness: 0.7 }), band = M(0x2a2a2e, { roughness: 0.5, metalness: 0.4 });
  const dressGuard = id => { const ch = CH[id];
    ch.g.traverse(n => { if (n.isMesh && /Accessory/i.test(n.name) && n.parent && (n.parent === ch.P.HeadMesh || n.parent === ch.P.HeadMesh.parent || n.parent.parent === ch.P.HeadMesh)) n.visible = false; });
    for (const k of ['Torso', 'ArmL', 'ArmR']) { const m = partMesh(ch, k); m.material = coat; }
    for (const k of ['LegL', 'LegR']) partMesh(ch, k).material = trou;
    const tb = localBox(ch, 'Torso'), ts = tb.getSize(v3()), tc = tb.getCenter(v3()), TJ = partMesh(ch, 'Torso').parent;
    const bl = new THREE.Mesh(new THREE.BoxGeometry(ts.x + 0.06, 0.28, ts.z + 0.06), belt); bl.position.set(tc.x, tb.min.y + 0.22, tc.z); TJ.add(bl);
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.06), brass); bk.position.set(tc.x, tb.min.y + 0.22, tb.min.z - 0.03); TJ.add(bk);
    for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.BoxGeometry(0.24, ts.y * 0.95, 0.04), M(0xb8322e, { roughness: 0.7 })); st.position.set(tc.x + s * 0.36, tc.y, tb.min.z - 0.025); st.rotation.z = s * 0.05; TJ.add(st); }   // red front stripes
    for (let k = 0; k < 3; k++) { const bt = new THREE.Mesh(new THREE.SphereGeometry(0.06, 8, 6), brass); bt.position.set(tc.x, tb.max.y - 0.35 - k * 0.42, tb.min.z - 0.03); TJ.add(bt); }
    const hb = localBox(ch, 'Head'), hs = hb.getSize(v3()), hc = hb.getCenter(v3()), HJ = ch.P.HeadMesh.parent, R = Math.max(hs.x, hs.z) * 0.56;
    const dome = new THREE.Mesh(new THREE.SphereGeometry(R, 24, 12, 0, 2 * PI, 0, PI / 2), steel); dome.position.set(hc.x, hc.y + hs.y * 0.12, hc.z); dome.scale.y = 0.85; HJ.add(dome);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(R * 1.3, R * 1.36, 0.08, 28), steel); brim.position.set(hc.x, hc.y + hs.y * 0.12, hc.z); HJ.add(brim);
    const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.08, R * 0.5, R * 1.9), steel); ridge.position.set(hc.x, hc.y + hs.y * 0.12 + R * 0.75, hc.z); HJ.add(ridge);
    for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.22, 20), muff); p.rotation.z = PI / 2; p.position.set(hc.x + s * (hs.x / 2 + 0.1), hc.y - hs.y * 0.05, hc.z); HJ.add(p);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 16), band); cap.rotation.z = PI / 2; cap.position.set(hc.x + s * (hs.x / 2 + 0.23), hc.y - hs.y * 0.05, hc.z); HJ.add(cap); }
    const arc = new THREE.Mesh(new THREE.TorusGeometry(hs.x / 2 + 0.2, 0.06, 8, 24, PI), band); arc.position.set(hc.x, hc.y - hs.y * 0.05, hc.z + 0.12); HJ.add(arc);   // over the brim, just behind the dome
  };
  GUARD_AV.forEach((_, k) => dressGuard('g' + k));
  addWax('dan'); addWax(MIA);
  // ------------------------------------------------------------------------------------------------ held props
  // the hand lantern (lake bt_lantern) made to glow; hangs from a hand end (its bail top at the hand)
  const lanterns = [0, 1, 2, 3, 4].map(() => { const o = E.place('bt_lantern', v3(0, -400, 0), 0, 1); o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffb050); n.material.emissiveIntensity = 2.4; } }); return o; });
  { const b = new THREE.Box3().setFromObject(lanterns[0]); const h = b.max.y - b.min.y; lanterns.forEach(o => o.scale.setScalar(0.62 / h)); }
  const lanTop = (() => { const o = lanterns[0]; o.position.set(0, 0, 0); o.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(o); return b.max.y; })();
  const lights = [0, 1, 2].map(() => { const l = new THREE.PointLight(0xffb468, 0, 11, 1.5); world.add(l); return l; });
  const holdLantern = (k, id, arm = 'ArmR', li = -1, I = 9) => { const h = SET.hand(id, arm), o = lanterns[k]; o.position.copy(h).add(v3(0, -lanTop + 0.06, 0)); o.rotation.set(0, 0, 0);
    if (li >= 0) { lights[li].position.copy(h).add(v3(0, -0.3, 0)); lights[li].intensity = I; } return o; };
  // the SACK (burlap lathe, open neck with gold showing), hangs from a hand end
  const sackG = (() => { const pts = [[0.0, 0], [0.32, 0.03], [0.46, 0.16], [0.5, 0.38], [0.46, 0.6], [0.34, 0.76], [0.16, 0.86], [0.13, 0.9], [0.2, 0.97], [0.24, 1.02], [0.2, 1.04]].map(([r, y]) => new THREE.Vector2(r, y));
    const g = new THREE.LatheGeometry(pts, 22); const P = g.attributes.position;
    for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), k = 1 + 0.07 * Math.sin(a * 5 + y * 7) + 0.05 * Math.sin(a * 3 - y * 11) * (y < 0.85 ? 1 : 0);
      P.setXYZ(i, x * k * 1.08, y, z * k * 0.86); }
    g.computeVertexNormals(); g.translate(0, -1.0, 0); return g; })();
  const sackM = M(0x9c7b4c, { roughness: 1, side: THREE.DoubleSide }), goldM = M(0xffc83c, { roughness: 0.25, metalness: 0.9, emissive: 0x7a5200, emissiveIntensity: 0.6 }), ropeM = M(0x4a3a2a);
  const sacks = [0, 1, 2, 3, 4, 5].map(() => { const g = new THREE.Group(); const s = new THREE.Mesh(sackG, sackM); s.castShadow = true; g.add(s);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 6, 16), ropeM); tie.rotation.x = PI / 2; tie.position.y = -0.12; g.add(tie);
    for (let k = 0; k < 6; k++) { const n = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07, 0), goldM); n.position.set(Math.sin(k * 2.1) * 0.09, -0.03 + 0.03 * (k % 2), Math.cos(k * 2.1) * 0.09); g.add(n); }
    g.position.set(0, -400, 0); world.add(g); return g; });
  const holdSack = (k, id, arm = 'ArmL', sw = 0) => { const h = SET.hand(id, arm), g = sacks[k]; g.position.copy(h).add(v3(0, 0.02, 0)); g.rotation.set(sw, 0, 0); g.scale.setScalar(0.95); return g; };
  // WOODEN SHOVEL: a shaft through both hand ends (so it is ALWAYS in the hands), a D-grip on top, a wooden spade blade at the
  // bottom (the blade's face across the shaft). Built along +Y (0 = blade tip, 2.15 = grip top).
  const woodM = M(0x8a6038, { roughness: 0.85 }), bladeM = M(0x6e4a2c, { roughness: 0.9 }), dirtM = M(0x5a3e26, { roughness: 1 });
  const shovelGeo = (() => { const parts = [];
    const sh = new THREE.CylinderGeometry(0.05, 0.055, 1.6, 8); sh.translate(0, 0.5 + 0.8, 0); parts.push([sh, woodM]);
    const bl = new THREE.BoxGeometry(0.4, 0.5, 0.05); bl.translate(0, 0.25 + 0.04, 0); parts.push([bl, bladeM]);
    const tip = new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12, 1, false, 0, PI); tip.rotateX(PI / 2); tip.rotateZ(PI); tip.translate(0, 0.06, 0); parts.push([tip, bladeM]);
    const col = new THREE.CylinderGeometry(0.075, 0.1, 0.16, 8); col.translate(0, 0.58, 0); parts.push([col, woodM]);
    const gr = new THREE.BoxGeometry(0.3, 0.06, 0.06); gr.translate(0, 2.1 + 0.08, 0); parts.push([gr, woodM]);
    for (const s of [-1, 1]) { const u = new THREE.BoxGeometry(0.05, 0.14, 0.05); u.translate(s * 0.13, 2.1 + 0.02, 0); parts.push([u, woodM]); }
    const dl = new THREE.BoxGeometry(0.36, 0.08, 0.06); dl.translate(0, 0.06, 0.0); parts.push([dl, dirtM]);
    return parts; })();
  const shovels = [];
  const mkShovel = () => { const g = new THREE.Group(); for (const [geo, m] of shovelGeo) { const x = new THREE.Mesh(geo, m); x.castShadow = true; g.add(x); } g.position.set(0, -400, 0); world.add(g); shovels.push(g); return g; };
  for (let k = 0; k < 54; k++) mkShovel();
  const _q = new THREE.Quaternion();
  // put shovel k through the two hand ends; uTop = where the upper hand sits from the grip (0..1 of the 2.2 length)
  const holdShovel = (k, id, yaw) => { const a = SET.hand(id, 'ArmL'), b = SET.hand(id, 'ArmR'); const d = b.clone().sub(a); const len = d.length(); d.normalize();
    const lower = a.y < b.y ? a : b, upper = a.y < b.y ? b : a, dir = lower.clone().sub(upper).normalize();   // pointing down the shaft (to the blade)
    const g = shovels[k]; _q.setFromUnitVectors(v3(0, -1, 0), dir); g.quaternion.copy(_q);
    // keep the blade face across the digger: spin about the shaft so the blade's normal faces the digger's front
    g.rotateY(yaw + PI - Math.atan2(dir.x, dir.z));
    g.position.copy(upper).addScaledVector(dir, -0.32).addScaledVector(dir, 2.2).addScaledVector(dir, -2.2);   // grip top 0.32 above the upper hand
    // the shaft runs grip(top) -> blade: local +Y is up the shaft, so place origin (blade tip) at grip - 2.2*(-dir)
    g.position.copy(upper).addScaledVector(dir, 2.2 - 0.32);
    return { len }; };

  // ------------------------------------------------------------------------------------------------ THE DIG SITE (prototype)
  // world: the clearing in the woods at HC = (0, 0, -150) (docs/ASSETS.md layout). The hole: an irregular ellipse R(th) ~13,
  // three terraces (y -2 / -4 / floor -6) with steep dirt walls, a ramp down on the south side (the path in), spoil heaps
  // round the rim (not on the tower side, east; not on the ramp, south). The tower stands on the east rim.
  const HC = v3(0, 0, -150);
  const Rh = th => 13 + 1.1 * Math.sin(3 * th + 1) + 0.6 * Math.sin(5 * th + 2.4);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const heaps = [[-17, 8, 3.2, 4.5], [-15, -11, 2.6, 4], [-4, -18, 2.4, 4.2], [8, -17.5, 1.8, 3.5], [-20, -1, 2.0, 3.6], [13, 14.5, 1.6, 3.2], [-10, 16, 1.8, 3.4]];
  const depth = (x, z) => {   // y of the ground at (x, z) (world)
    const dx = x - HC.x, dz = z - HC.z, th = Math.atan2(dx, dz), r = Math.hypot(dx, dz), q = r / Rh(th);
    let y = 0;
    // terraces: q 0.88-1 wall 0 -> -2, 0.74-0.88 terrace -2, 0.64-0.74 wall -> -4, 0.5-0.64 terrace -4, 0.42-0.5 wall -> -6
    y -= 2 * sm(1.0, 0.9, q) + 2 * sm(0.74, 0.65, q) + 2 * sm(0.5, 0.43, q);
    y += 0.12 * Math.sin(x * 1.3 + z * 0.7) * sm(1.05, 0.95, q);   // dug-up unevenness in the hole
    // the ramp: south (th ~ 0, +z), a straight slope from the rim to the floor
    const ramp = sm(0.32, 0.18, Math.abs(Math.atan2(Math.sin(th), Math.cos(th))));
    if (ramp > 0 && q < 1.05) y = y * (1 - ramp) + ramp * (-6 * sm(1.02, 0.42, q));
    for (const [hx, hz, hh, hr] of heaps) { const d = Math.hypot(x - HC.x - hx, z - HC.z - hz); y += hh * Math.exp(-(d * d) / (hr * hr)) * sm(0.95, 1.05, q); }
    return y; };
  SET.depth13 = depth;
  {   // the ground: a non-uniform grid (fine round the hole, coarse outside), vertex coloured: dirt in the hole / heaps, forest floor outside
    const xs = []; for (let u = -150; u <= 150; ) { xs.push(u); const a = Math.abs(u); u += a < 24 ? 0.35 : a < 40 ? 1 : a < 80 ? 3 : 6; }
    const N = xs.length, pos = [], col = [], idx = [], c = new THREE.Color();
    const dirt = [new THREE.Color(0x7a5434), new THREE.Color(0x5e3f26), new THREE.Color(0x8a6440)], forest = new THREE.Color(0x3c4a2c), moss = new THREE.Color(0x4f5e34);
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = HC.x + xs[i], z = HC.z + xs[j], y = depth(x, z); pos.push(x, y, z);
      const th = Math.atan2(x - HC.x, z - HC.z), q = Math.hypot(x - HC.x, z - HC.z) / Rh(th);
      const heap = heaps.reduce((m, [hx, hz, hh, hr]) => Math.max(m, Math.exp(-((x - HC.x - hx) ** 2 + (z - HC.z - hz) ** 2) / (hr * hr * 1.4))), 0);
      const dk = Math.max(sm(1.12, 0.98, q), heap > 0.25 ? 1 : heap * 4), n = H(Math.round(x * 3), Math.round(z * 3));
      c.copy(dirt[Math.floor(n * 3) % 3]).lerp(dirt[1], sm(-1, -6, y) * 0.5);
      const g = forest.clone().lerp(moss, H(Math.round(x * 0.5), Math.round(z * 0.5) + 7));
      c.lerp(g, 1 - dk); col.push(c.r, c.g, c.b); }
    for (let j = 0; j < N - 1; j++) for (let i = 0; i < N - 1; i++) { const a = j * N + i; idx.push(a, a + N, a + 1, a + 1, a + N, a + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, M(0xffffff, { vertexColors: true, roughness: 1 })); m.receiveShadow = true; m.name = 'DigGround'; world.add(m); }
  {   // gold glints in the dirt (instanced little nuggets on the terraces / floor / heaps)
    const n = 260, im = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.09, 0), goldM, n), mm = new THREE.Matrix4(); let c = 0;
    for (let k = 0; k < 900 && c < n; k++) { const a = H(k, 1) * 2 * PI, r = 4 + H(k, 2) * 18, x = HC.x + Math.sin(a) * r, z = HC.z + Math.cos(a) * r, y = depth(x, z);
      if (y > -1.5 && r < 13) continue; if (r > 13 && y < 0.5) continue; mm.makeTranslation(x, y + 0.04, z); im.setMatrixAt(c++, mm); }
    im.count = c; world.add(im); }
  // sacks of gold stacked at the guards' cart (north rim) + loose wooden shovels / planks
  const pileSacks = [];
  for (let k = 0; k < 9; k++) { const g = new THREE.Group(); const s = new THREE.Mesh(sackG, sackM); s.castShadow = true; g.add(s); const tie = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.04, 6, 16), ropeM); tie.rotation.x = PI / 2; tie.position.y = -0.12; g.add(tie);
    const x = HC.x - 5 + (k % 4) * 0.9 + (k > 3 ? 0.45 : 0), z = HC.z - 17.2 + (k > 3 ? 0.7 : 0) - (k > 7 ? 0.35 : 0); g.position.set(x, depth(x, z) + 1.0 + (k > 7 ? 0.7 : 0), z); g.scale.setScalar(1.1); world.add(g); pileSacks.push(g); }
  E.place('t12_cart', v3(HC.x + 2.5, depth(HC.x + 2.5, HC.z - 18.5), HC.z - 18.5), 0.2, 1);
  // ------------------------------------------------------------------------------------------------ THE BELL TOWER (prototype)
  // on the east rim: 4 splayed log posts (0.5 thick) on stone footings, two levels of X braces, a plank platform at 11.5, a
  // yoke beam at 14.2 carrying the BRONZE BELL (lathe, two halves so it can CRACK IN HALF), a shingle pyramid roof, a pull rope.
  const TW = v3(HC.x + 17.5, 0, HC.z), logM = M(0x6b4a2e, { roughness: 0.9 }), plankM = M(0x8a6a44, { roughness: 0.9 }), roofM = M(0x4a3a36, { roughness: 0.85 }), stoneM = M(0x6d6a66, { roughness: 1 });
  const bronze = M(0xb07a3a, { roughness: 0.35, metalness: 0.85 }), bronzeIn = M(0x3a2410, { roughness: 0.6, metalness: 0.5, side: THREE.DoubleSide });
  const tower = new THREE.Group(); tower.position.copy(TW); world.add(tower); SET.tower13 = tower;
  const beam = (a, b, r, m) => { const d = b.clone().sub(a), L = d.length(), x = new THREE.Mesh(new THREE.BoxGeometry(r, L, r), m); x.position.copy(a).add(b).multiplyScalar(0.5); x.quaternion.setFromUnitVectors(v3(0, 1, 0), d.normalize()); x.castShadow = x.receiveShadow = true; tower.add(x); return x; };
  const FT = 3.0, TP = 2.1, TH = 11.5, TOP = 18.4, YK = 16.7, BS = 1.35;   // + the top of the posts, the yoke, the bell scale   // half spread at the foot / top, platform height
  const legs = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([sx, sz]) => [v3(sx * FT, 0, sz * FT), v3(sx * TP, TOP, sz * TP)]);
  legs.forEach(([a, b]) => { beam(a, b, 0.55, logM); const f = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 1.1), stoneM); f.position.copy(a).add(v3(0, 0.15, 0)); f.castShadow = f.receiveShadow = true; tower.add(f); });
  const at = (k, y) => { const [a, b] = legs[k]; return a.clone().lerp(b, y / TOP); };
  for (const [y0, y1] of [[1.2, 6.0], [6.0, 11.0]]) for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; beam(at(k, y0), at(j, y1), 0.26, logM); beam(at(j, y0), at(k, y1), 0.26, logM); beam(at(k, y1), at(j, y1), 0.3, logM); }
  { const w = 2 * TP + 1.8, p = new THREE.Mesh(new THREE.BoxGeometry(w, 0.25, w), plankM); p.position.y = TH; p.castShadow = p.receiveShadow = true; tower.add(p);
    for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; const a = at(k, TH + 1.1), b = at(j, TH + 1.1); beam(a, b, 0.16, logM); } }
  { const yoke = beam(v3(-TP - 0.2, YK, 0), v3(TP + 0.2, YK, 0), 0.4, logM); }
  { const r = new THREE.Mesh(new THREE.ConeGeometry(TP * 1.95, 3.0, 4, 1), roofM); r.rotation.y = PI / 4; r.position.y = TOP + 1.4; r.castShadow = true; tower.add(r); }
  // the bell: two half-lathes about the swing pivot (the yoke); bellPiv rotates about X when it rings
  const bellPiv = new THREE.Group(); bellPiv.position.set(0, YK - 0.2, 0); bellPiv.scale.setScalar(BS); tower.add(bellPiv); SET.bell13 = bellPiv;
  { const prof = [[0.0, 0.0], [0.5, -0.05], [0.75, -0.3], [0.82, -0.8], [0.9, -1.4], [1.15, -1.95], [1.4, -2.25], [1.42, -2.38], [1.32, -2.38]].map(([r, y]) => new THREE.Vector2(r, y));
    const halves = [0, PI].map(p0 => { const g = new THREE.Group(); const o = new THREE.Mesh(new THREE.LatheGeometry(prof, 24, p0, PI), bronze); o.castShadow = true; g.add(o);
      const i = new THREE.Mesh(new THREE.LatheGeometry(prof.map(v => new THREE.Vector2(Math.max(0, v.x - 0.1), v.y)), 24, p0, PI), bronzeIn); g.add(i); bellPiv.add(g); return g; });
    SET.bellHalves13 = halves;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.1, 8, 16), bronze); crown.position.y = 0.05; bellPiv.add(crown);
    const clap = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 8), M(0x2a2420, { metalness: 0.6, roughness: 0.5 })); clap.position.y = -2.0; bellPiv.add(clap);
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 13.4, 6), ropeM); rope.scale.y = 1.15; rope.position.set(1.4 * BS, YK - 0.2 - 7.7 - 0.8, 0.6); tower.add(rope); }
  { // two lanterns hung from the platform beams (they light the bell from below) + their light
    for (const [x, z] of [[-1.6, 1.6], [1.6, -1.6]]) { const o = E.place('bt_lantern', v3(0, 0, 0), 0, 1); const b = new THREE.Box3().setFromObject(o); o.scale.setScalar(0.62 / (b.max.y - b.min.y));
      o.traverse(n => { if (n.isMesh && /glow|glass|flame|light/i.test(n.material.name)) { n.material = n.material.clone(); n.material.emissive = new THREE.Color(0xffb050); n.material.emissiveIntensity = 2.4; } });
      o.position.set(x, TH - 0.75, z); tower.add(o); }
    const l = new THREE.PointLight(0xffb468, 14, 26, 1.3); l.position.set(0, TH - 1.0, 0); tower.add(l); }
  // ------------------------------------------------------------------------------------------------ THE WOODS (prototype)
  // a ring of big trees (the #12 trunk kit at r 1.4-2.6, top 46) round the clearing + lake pines / oaks behind; nothing inside 26
  { let n = 0; for (let k = 0; k < 60 && n < 26; k++) { const a = H(k, 31) * 2 * PI, r = 30 + H(k, 32) * 40, x = HC.x + Math.sin(a) * r, z = HC.z + Math.cos(a) * r;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.22) continue;   // keep the path (south) open
      SET.kit.tree(x, z, 1.4 + H(k, 33) * 1.2, { top: 44 + H(k, 34) * 12, lod: r > 50 ? 1 : 0 }); n++; }
    for (let k = 0; k < 40; k++) { const a = H(k, 41) * 2 * PI, r = 26 + H(k, 42) * 50, x = HC.x + Math.sin(a) * r, z = HC.z + Math.cos(a) * r;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.18) continue;
      E.place(k % 3 ? 'nt_pine_tall' : 'nt_oak', v3(x, 0, z), H(k, 43) * 6, 2.2 + H(k, 44) * 1.5); } }
  // standing lantern posts round the rim (the light the diggers work by)
  const posts = [[-11, -9], [-13, 6], [9, -12], [6, 13.5], [-3, 15], [12, 7]].map(([x, z]) => { const p = v3(HC.x + x * 1.08, 0, HC.z + z * 1.08); p.y = depth(p.x, p.z); return SET.lantern(p, Math.atan2(-x, -z), 1.2); });
  const rimLights = [[-12, -10, 3.2], [-14, 6.5, 3.2], [10, -13, 3.2], [6.5, 14.5, 3.2], [-2, 2, -3.0], [4, -4, -3.0], [21, 4, 2.6], [21, -4, 2.6]].map(([x, z, y]) => { const l = new THREE.PointLight(0xffb060, 0, 22, 1.4); l.position.set(HC.x + x, y, HC.z + z); world.add(l); return l; });

  // ------------------------------------------------------------------------------------------------ posing helpers
  // SLEEPWALK: the walk clip slowed (amp 0.45), arms raised forward (~0.75 rad) and a little apart, the head level and still
  // (no glances), the r_wide face. (Applied after S: SET.aim overrides the walk clip's arm swing.)
  const sleepwalk = (id, p, ry, t, o = {}) => { const ch = S(id, p, ry, { t, walk: t * 2.2 + (o.ph || 0), amp: 0.45, calm: true, face: o.face || F(id, 'r_wide'), headY: 0 });
    const sw = Math.sin(t * 1.6 + (o.ph || 0)) * 0.05; SET.aim(id, 'ArmL', 0.78 + sw, 0, -0.05); SET.aim(id, 'ArmR', 0.78 - sw, 0, 0.05); ch.P.Head.quaternion.identity(); return ch; };
  // DIG: plant feet facing the wall, both hands on the shaft; the stroke (a pure function of t) pushes the blade down/forward
  // then levers it back. Arms by SET.reach to two points on the stroke's shaft line; the shovel is then put through the hands.
  const dig = (id, k, p, ry, t, o = {}) => { const ph = (t * 0.55 + H(k, 77)) % 1, push = Math.sin(ph * 2 * PI);
    const ch = S(id, p, ry, { t, calm: true, face: o.face || F(id, 'r_wide') }); ch.P.Head.quaternion.identity();
    const f = v3(-Math.sin(ry), 0, -Math.cos(ry)), side = v3(-Math.cos(ry), 0, Math.sin(ry));   // front (ry 0 faces -Z) / the right
    // targets: lower hand ~ waist height forward, upper hand ~ chest height near the body (a shovel held across)
    const lowT = p.clone().addScaledVector(f, 0.78 + 0.1 * push).add(v3(0, 0.82 - 0.1 * push, 0)).addScaledVector(side, 0.1);
    const upT = p.clone().addScaledVector(f, 0.36 + 0.05 * push).add(v3(0, 1.22 + 0.04 * push, 0)).addScaledVector(side, -0.1);
    SET.reach(id, 'ArmR', lowT); SET.reach(id, 'ArmL', upT);
    holdShovel(k, id, ry);
    return ch; };
  const hide = () => { shovels.forEach(s => s.position.y = -400); sacks.forEach(s => s.position.y = -400); lanterns.forEach(o => o.position.y = -400); lights.forEach(l => l.intensity = 0); rimLights.forEach(l => l.intensity = 0); };
  const MIA_OK = () => { const h = height('dan'); setH(MIA, h * 1.14); return h; };
  const danH = MIA_OK();
  console.warn('design13 heights: dan', danH.toFixed(2), 'mia', height(MIA).toFixed(2), 'guard g0', height('g0').toFixed(2), 's0', height('s0').toFixed(2));
  MIA_CANDS.forEach((av, k) => { if ('mc' + k !== MIA) setH('mc' + k, danH * 1.14); });
  // ------------------------------------------------------------------------------------------------ the views
  const FP = v3(HC.x - 2, 0, HC.z + 32); FP.y = depth(FP.x, FP.z);   // the face lens spot: on the path into the clearing
  const trio = (t, f) => { sleepwalk('dan', v3(FP.x - 1.25, FP.y, FP.z), PI, t, { face: F('dan', f[0]) }); sleepwalk(MIA, v3(FP.x + 0.05, FP.y, FP.z - 0.55), PI, t, { ph: 1, face: F(MIA, f[1]) });
    sleepwalk('s3', v3(FP.x + 1.35, FP.y, FP.z - 0.2), PI, t, { ph: 2, face: F('s3', f[2]) }); lights[0].position.set(FP.x + 0.6, FP.y + 2.7, FP.z + 2.2); lights[0].intensity = 10; };
  const views = {
    // 0: Mia candidates line-up next to Daniel (by day, all scaled to 1.14 x Daniel: the teen sister)
    0: { look: 'bday', P: [0, 1.9, 6.2], L: [0, 1.5, 0], fn: t => { hide(); S('dan', v3(-2.6, 0, 0), PI, { t, face: 'normal' });
      ['av_tess', 'av_crowd_13', 'av_crowd_22', 'av_crowd_44'].forEach((av, k) => S('mc' + MIA_CANDS.indexOf(av), v3(-1.2 + k * 1.3, 0, 0), PI, { t, face: 'normal' })); } },
    // 1: (a) THE SLEEPER STARE: Daniel, Mia, a crowd sleeper side by side on the woods path, walking at us, medium close-up
    1: { look: 'bwoods', P: [FP.x, 2.05, FP.z + 4.3], L: [FP.x, 1.8, FP.z], fn: t => { hide(); trio(t, ['r_wide', 'r_wide', 'r_wide']); } },
    // 2: (a) THE BLINK: the same lens, everyone's eyes closed (the blink frame); Mia's blink carries the tiny knowing smile
    2: { look: 'bwoods', P: [FP.x, 2.05, FP.z + 4.3], L: [FP.x, 1.8, FP.z], fn: t => { hide(); trio(t, ['r_blink', 'r_blink_smile', 'r_blink']); } },
    // 3: (a) Daniel's watering eye (close-up, lantern at his face) + Mia crying with her eyes shut (the last line)
    3: { look: 'bwoods', P: [FP.x - 0.1, 2.0, FP.z + 2.5], L: [FP.x - 0.1, 1.85, FP.z], fn: t => { hide(); S('dan', v3(FP.x - 0.75, FP.y, FP.z), PI - 0.2, { t, calm: true, face: F('dan', 'r_wide_water') }); CH.dan.P.Head.quaternion.identity();
      S(MIA, v3(FP.x + 0.75, FP.y, FP.z - 0.3), PI + 0.3, { t, calm: true, face: F(MIA, 'r_cry_closed') }); CH[MIA].P.Head.quaternion.identity();
      lights[0].position.set(FP.x, FP.y + 2.3, FP.z + 1.7); lights[0].intensity = 8; } },
    // 4: (b) THE DIG SITE: high wide over the hole, the tower on the east rim, 50 diggers on the terraces / floor
    4: { look: 'bwoods', P: [HC.x - 22, 21, HC.z + 26], L: [HC.x + 3, -2, HC.z - 1], fn: t => { hide(); diggers(t); bellRing(t); rimLights.forEach(l => l.intensity = 14); } },
    // 5: (b) from the hole floor's south ramp, low: the diggers above on the terraces, the tower against the sky
    5: { look: 'bwoods', P: [HC.x - 8.5, 3.4, HC.z + 15.5], L: [HC.x + 6, 2.5, HC.z - 3], fn: t => { hide(); diggers(t); bellRing(t); rimLights.forEach(l => l.intensity = 18); } },
    // 6: (c) A GUARD: helmet, earmuffs, uniform, lantern in the right hand, a sack of gold in the left, on the rim
    6: { look: 'bwoods', P: [HC.x - 7.2, 2.1, HC.z - 9.2], L: [HC.x - 8.6, 1.5, HC.z - 13.0], fn: t => { hide(); diggers(t); bellRing(t);
      const p = v3(HC.x - 8.6, 0, HC.z - 13.6); p.y = depth(p.x, p.z); S('g0', p, PI + 0.35, { t, calm: true, face: 'normal' }); SET.aim('g0', 'ArmR', 0.55, 0, 0.12); SET.aim('g0', 'ArmL', 0.05, 0, -0.12);
      holdLantern(0, 'g0', 'ArmR', 0, 9); holdSack(0, 'g0', 'ArmL');
      const p2 = v3(HC.x - 11.2, 0, HC.z - 15.2); p2.y = depth(p2.x, p2.z); S('g1', p2, PI + 0.6, { t, walk: t * 4, amp: 0.7, calm: true }); holdLantern(1, 'g1', 'ArmR', 1, 6); holdSack(1, 'g1', 'ArmL', Math.sin(t * 3) * 0.2);
      rimLights.forEach(l => l.intensity = 10); } },
    // 7: (c) line 17's lens: the guard lifts his lantern to Daniel's face (Daniel wide-eyed, his eye watering, wax in his ear)
    7: { look: 'bwoods', P: [FP.x - 0.3, FP.y + 1.85, FP.z - 1.7], L: [FP.x + 0.3, FP.y + 1.72, FP.z - 4.0], fn: t => { hide();
      const p = v3(FP.x, FP.y, FP.z - 4.0); S('dan', p, PI, { t, calm: true, face: F('dan', 'r_wide_tear') }); CH.dan.P.Head.quaternion.identity();
      const g = v3(FP.x + 1.0, FP.y, FP.z - 3.45); S('g2', g, 1.07, { t, calm: true }); CH.g2.P.Head.quaternion.identity();
      SET.reach('g2', 'ArmL', CH.dan.P.Head.getWorldPosition(v3()).add(v3(0.42, 0.42, 0.32)));
      holdLantern(2, 'g2', 'ArmL', 0, 7); holdSack(2, 'g2', 'ArmR'); } },
    // 8: the sleepwalkers' line on the path at night (crowd of 14 + Daniel + Mia, guards walking the line), at eye height
    8: { look: 'bwoods', P: [HC.x + 3.5, 2.0, HC.z + 36], L: [HC.x - 0.5, 1.6, HC.z + 26], fn: t => { hide();
      for (let k = 0; k < 14; k++) { const x = HC.x - 2.6 + (k % 3) * 1.6 + (H(k, 5) - 0.5) * 0.4, z = HC.z + 24 + Math.floor(k / 3) * 2.2 + (t * 0.9) % 2.2; sleepwalk('s' + (k + 10), v3(x, 0, z), PI, t, { ph: k }); }
      sleepwalk('dan', v3(HC.x - 1.0, 0, HC.z + 33.5 + (t * 0.9) % 2.2 - 2.2), PI, t); sleepwalk(MIA, v3(HC.x + 0.6, 0, HC.z + 31.0 + (t * 0.9) % 2.2 - 2.2), PI, t, { ph: 3 });
      const g = v3(HC.x + 2.6, 0, HC.z + 30.5); S('g3', g, PI * 0.75, { t, walk: t * 4, amp: 0.7, calm: true }); holdLantern(3, 'g3', 'ArmR', 0, 9); holdSack(3, 'g3', 'ArmL');
      lights[1].position.set(HC.x - 3, 3, HC.z + 28); lights[1].intensity = 8; } },
  };
  views[9] = { look: 'bwoods', P: [FP.x, FP.y + 1.55, FP.z + 2.4], L: [FP.x, FP.y + 1.1, FP.z - 1.5], fn: t => { hide();
    [-1.7, 0, 1.7].forEach((dx, k) => { const p = v3(FP.x + dx, 0, FP.z - 1.5 - 0.3 * k); p.y = depth(p.x, p.z); dig('s' + (40 + k), 40 + k, p, PI / 2 + (k - 1) * 0.25, t + k * 0.6); });
    lights[0].position.set(FP.x + 0.5, FP.y + 2.6, FP.z + 1.0); lights[0].intensity = 9; } };
  views[10] = { look: 'bwoods', fill: 1.6, P: [HC.x + 31, 3.2, HC.z + 12], L: [HC.x + 15, 7.5, HC.z - 1], fn: t => { hide(); diggers(t); bellRing(t); rimLights.forEach(l => l.intensity = 18);
    sleepwalk('dan', v3(HC.x + 22.5, depth(HC.x + 22.5, HC.z + 4.5), HC.z + 4.5), -PI / 2 - 0.4, t); } };
  // 11: the bell at the top of the tower, ringing (the swing about the yoke), lit by the platform lanterns
  views[11] = { look: 'bwoods', fill: 1.0, P: [TW.x - 6.0, 15.6, TW.z + 5.5], L: [TW.x, 14.6, TW.z], fn: t => { hide(); diggers(t); bellRing(t); rimLights.forEach(l => l.intensity = 18); } };
  // the diggers: 50 on the terraces (-2, -4) and the floor (-6), each facing the wall in front of it (outward), staggered
  const diggers = t => { let n = 0;
    const ring = (q, cnt, a0) => { for (let k = 0; k < cnt; k++) { const a = a0 + (k + 0.35 * H(k, q * 10)) / cnt * 2 * PI;
      if (Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.3) continue;   // the ramp
      const r = Rh(a) * q, p = v3(HC.x + Math.sin(a) * r, 0, HC.z + Math.cos(a) * r); p.y = depth(p.x, p.z);
      dig('s' + n, n, p, a + PI + (H(n, 3) - 0.5) * 0.5, t); n++; if (n >= 50) return; } };
    ring(0.81, 24, 0.2); ring(0.575, 18, 0.5); ring(0.3, 9, 0.1);
    for (; n < 50; n++) { const a = 1.3 + n * 2.4, r = 1.6, p = v3(HC.x + Math.sin(a) * r, 0, HC.z + Math.cos(a) * r); p.y = depth(p.x, p.z); dig('s' + n, n, p, a + 2.5, t); }
    return n; };
  const bellRing = t => { SET.bell13.rotation.x = 0.42 * Math.sin(t * 2 * PI / 1.7); };
  for (const [i, v] of Object.entries(views)) {
    T.SHOTS[i] = (u, t) => { const f = v3(...v.L); look(v.look, f); v.fn(t); E.CUR.fill = v.fill ?? 0.55;
      E.warm.position.copy(f).add(v3(1.5, 2.5, 2.5)); E.warm.intensity = v.warm ?? 2.0; cam(); };
    T.SUB[i] = [{ tag: 'd', P: v.P, L: v.L, drift: 0 }];
  }
}
