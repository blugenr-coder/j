// s23 "Never Look Back" - THE WORM, design BLOCK-OUT rig (web/story/m23/worm23.js). docs/ASSETS.md 1.2.
// A giant CHALK-WHITE segmented worm. Risen it stands 12.9 m above the street (1.5 x the parrot's 8.6 m), body 1.9 m across
// (the drain hole is 2.2 m), NO EYES, a round mouth ringed with three rows of blocky teeth that opens into a dark red throat.
// It reads as a creature, not a pipe: every segment is a bulging ring with a pink-grey crease between rings, a thicker pink
// saddle band (clitellum), rows of short dark bristles, a wet sheen, a fleshy lip that flares when it opens.
// The models part may swap the meshes for a bpy GLB (src/models/t23_worm.py -> assets/t23_worm.glb) keeping: Root > Seg00..SegNN
// (Seg00 = the head end), Head > Lip, Teeth1..3, Throat. All poses are pure functions of their arguments (acts key them on words).
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export const WORM23 = { height: 12.9, radius: 0.95, segLen: 0.52, segs: 36 };

export function worm23(E) {
  const { THREE, v3, PI, world, SET } = E;
  const R = WORM23.radius, SL = WORM23.segLen, NS = WORM23.segs;
  const root = new THREE.Group(); root.name = 'Worm23'; world.add(root);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.5, ...o });
  // one ring: a lathe profile with a bulge + a crease at each end (vertex colours: the crease pink-grey, the bulge chalk white)
  const ringGeo = (r, len, crease = 0.92) => { const pts = []; const n = 10;
    for (let i = 0; i <= n; i++) { const u = i / n, b = Math.sin(u * PI); pts.push(new THREE.Vector2(r * (crease + (1 - crease) * b), -len / 2 + len * u)); }
    const g = new THREE.LatheGeometry(pts, 14); const P = g.attributes.position, col = [];
    const cW = new THREE.Color(0xf2ede8), cC = new THREE.Color(0xdcc6c2), c = new THREE.Color();
    for (let i = 0; i < P.count; i++) { const y = P.getY(i), u = (y + len / 2) / len, b = Math.pow(Math.max(0, Math.sin(Math.min(1, Math.max(0, u)) * PI)), 0.8); c.copy(cC).lerp(cW, b);   // (clamped: a NaN here drew black bands)
      // faint vertical striation (muscle) + a slightly darker underside
      const a = Math.atan2(P.getZ(i), P.getX(i)); c.multiplyScalar(0.96 + 0.04 * Math.cos(a * 7)); col.push(c.r, c.g, c.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    // normals mostly RADIAL: the crease ends of a ring must not face down into the dark (they read as black bands); the vertex
    // colours carry the crease instead
    const N = g.attributes.normal; for (let i = 0; i < N.count; i++) { const x = P.getX(i), z = P.getZ(i), l = Math.hypot(x, z) || 1;
      const nx = 0.85 * x / l + 0.15 * N.getX(i), ny = 0.15 * N.getY(i), nz = 0.85 * z / l + 0.15 * N.getZ(i), m = Math.hypot(nx, ny, nz); N.setXYZ(i, nx / m, ny / m, nz / m); }
    return g; };
  const skin = M(0xffffff, { vertexColors: true, roughness: 0.42, metalness: 0.0 }); skin.name = 'Worm23_skin';
  const saddle = M(0xe2b4b0, { roughness: 0.5 }); saddle.name = 'Worm23_saddle';
  const bristleM = M(0x3a302e, { roughness: 0.6 });
  const toothM = M(0xf6eed2, { roughness: 0.35 }); toothM.name = 'Worm23_tooth';
  const lipM = M(0xe8c4c0, { roughness: 0.45 }); lipM.name = 'Worm23_lip';
  const throatM = new THREE.MeshBasicMaterial({ color: 0x1a0508 }); throatM.name = 'Worm23_throat';
  const gumM = M(0x7a2a30, { roughness: 0.6 }); gumM.name = 'Worm23_gum';
  const segs = [];
  // radius per segment: a fat neck right under the head ("all mouth"), the body, a slow taper below; +-3 % irregularity
  const segR = k => R * (k === 0 ? 1.12 : k === 1 ? 1.09 : k < 5 ? 1.04 : 1.0 - 0.003 * k) * (1 + 0.02 * Math.sin(k * 2.3));
  for (let k = 0; k < NS; k++) { const r = segR(k), sad = k >= 8 && k <= 11;
    const g = new THREE.Group(); g.name = 'Seg' + String(k).padStart(2, '0'); root.add(g);
    const m = new THREE.Mesh(ringGeo(r, SL * 1.08, sad ? 0.985 : 0.95), sad ? saddle : skin); m.castShadow = true; m.receiveShadow = true; m.rotation.y = k * 0.7; g.add(m);
    if (k > 1 && k % 2 === 0) for (let j = 0; j < 8; j++) { const a = j / 8 * 2 * PI + (k % 2) * 0.39; const b = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.16, 5), bristleM);
      b.position.set(Math.cos(a) * r * 0.99, 0, Math.sin(a) * r * 0.99); b.lookAt(Math.cos(a) * 3, -0.6, Math.sin(a) * 3); b.rotateX(PI / 2); g.add(b); }
    g.userData.tilt = (k % 2 ? 1 : -1) * 0.025; segs.push(g); }
  // HEAD: a collar, the fleshy lip (flares open), three rings of blocky teeth, the gum ring, the dark throat
  const head = new THREE.Group(); head.name = 'Head'; root.add(head);
  const collar = new THREE.Mesh(ringGeo(R * 1.16, 0.7, 0.92), skin); collar.position.y = 0.0; collar.castShadow = true; head.add(collar);
  const lip = new THREE.Group(); lip.name = 'Lip'; lip.position.y = 0.3; head.add(lip);
  const lipPieces = [];
  for (let j = 0; j < 18; j++) { const a = j / 18 * 2 * PI; const p = new THREE.Group(); p.rotation.y = -a; lip.add(p);
    const blk = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.55, 0.38, 2, 0.15), lipM); blk.position.set(0, 0.2, 0); blk.castShadow = true;
    const arm = new THREE.Group(); arm.position.set(R * 0.9, 0, 0); p.add(arm); arm.add(blk); blk.rotation.y = PI / 2; lipPieces.push(arm); }
  const gum = new THREE.Mesh(new THREE.CylinderGeometry(R * 0.86, R * 0.7, 0.5, 18, 1, true), gumM); gum.material.side = THREE.DoubleSide; gum.position.y = 0.05; head.add(gum);
  const throat = new THREE.Mesh(new THREE.CircleGeometry(R * 0.78, 18), throatM); throat.rotation.x = -PI / 2; throat.position.y = -0.25; throat.name = 'Throat'; head.add(throat);
  const teeth = [];
  for (const [ring, n, rr, h, ty] of [[1, 16, 0.86, 0.62, 0.36], [2, 13, 0.66, 0.46, 0.14], [3, 10, 0.46, 0.34, -0.05]]) {
    const tg = new THREE.Group(); tg.name = 'Teeth' + ring; head.add(tg);
    for (let j = 0; j < n; j++) { const a = (j + ring * 0.33) / n * 2 * PI; const p = new THREE.Group(); p.rotation.y = -a; tg.add(p);
      const hinge = new THREE.Group(); hinge.position.set(R * rr, ty, 0); p.add(hinge);
      const t = new THREE.Mesh(new RoundedBoxGeometry(0.24, h, 0.26, 2, 0.06), toothM); t.position.y = h / 2; t.castShadow = true; hinge.add(t);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.16, 4), toothM); tip.position.y = h + 0.07; tip.rotation.y = PI / 4; hinge.add(tip);
      teeth.push({ hinge, ring }); } }
  // ------------------------------------------------------------------ POSE (pure)
  // o: base (world v3: the hole centre ON the street surface), rise 0..1 (head height = rise * 12.9 m), lean (v3, horizontal offset
  //    of the head at full height), aim (v3 world point the mouth turns toward; with bend 0..1), mouth 0..1, sway (rad phase: a slow
  //    S-curve, 0 = straight), depth (m of body still drawn below the street).
  const _up = v3(0, 1, 0);
  const W = {
    root, head, segs,
    reset() { root.visible = false; root.position.set(0, 0, 0); },
    pose(o = {}) {
      root.visible = true; root.position.set(0, 0, 0);
      const B = o.base.clone(), rise = Math.max(0, Math.min(1.2, o.rise ?? 1)), Hh = rise * WORM23.height;
      const lean = (o.lean || v3(0, 0, 0)).clone().multiplyScalar(Math.min(1, rise));
      let H = B.clone().add(v3(0, Hh, 0)).add(lean);
      let hdir = _up.clone();
      if (o.aim && (o.bend ?? 0) > 0) { const d = o.aim.clone().sub(H).normalize(); hdir.lerp(d, Math.min(1, o.bend)).normalize();
        H.addScaledVector(d, (o.reach ?? 0)); }
      // the spine: a cubic from deep in the pit (vertical) up to the head, the head end along hdir
      const deep = B.clone().add(v3(0, -(o.depth ?? 6), 0));
      const c1 = B.clone().add(v3(0, Math.max(0.5, Hh * 0.45), 0));
      const c2 = H.clone().addScaledVector(hdir, -Math.max(0.6, Hh * 0.35));
      const curve = new THREE.CubicBezierCurve3(deep, c1, c2, H);
      const total = curve.getLength(), sw = o.sway ?? 0;
      for (let k = 0; k < NS; k++) { const s = Math.max(0, 1 - (k + 0.5) * SL / total); const g = segs[k];
        if (s <= 0) { g.visible = false; continue; } g.visible = true;
        const p = curve.getPointAt(s), tan = curve.getTangentAt(s);
        if (sw) { const w = Math.sin(sw + k * 0.45) * 0.18 * Math.min(1, (1 - s) * 3) * (1 - s); p.x += w; }
        g.position.copy(p); g.quaternion.setFromUnitVectors(_up, tan);
        // segments deeper than the pit bottom never matter; above the street they show
      }
      head.position.copy(H); head.quaternion.setFromUnitVectors(_up, curve.getTangentAt(1));
      const m = Math.max(0, Math.min(1, o.mouth ?? 0));
      // closed: lip pieces pulled in (a puckered ring) and the teeth folded inward, tips meeting; open: lip flared out + down,
      // teeth splayed outward (a ring of fangs round the dark throat)
      for (const a of lipPieces) { a.position.x = R * (0.66 + 0.72 * m); a.rotation.z = 0.7 - 1.55 * m; }
      for (const t of teeth) { const k = t.ring; t.hinge.rotation.z = (0.95 - 0.12 * k) * (1 - m) - (0.35 + 0.1 * k) * m; t.hinge.position.x = R * ([0, 0.82, 0.64, 0.46][k]) * (0.55 + 0.45 * m + 0.25 * m * (k === 1)); }
      throat.scale.setScalar(0.35 + 0.65 * m);
      root.updateMatrixWorld(true);
    },
    mouthC() { return head.localToWorld(v3(0, 0.3, 0)); },
    box() { return new THREE.Box3().setFromObject(root); },
  };
  W.reset();
  SET.WORM23 = W;
  return W;
}
