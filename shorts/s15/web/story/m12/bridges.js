// s12 "The Fog Below" - BRIDGES, DECKS, LADDERS, ROPES (web/story/m12/bridges.js). Owner: the bridges part.
// r2 MODELS UPGRADE (docs/MODELS_12.md section 5): every piece is now built from bevelled (chamfered) blocks with a baked
// AO / lit-edge feel (vertex colours: dark underneath, lighter chamfers), a drawn wood-grain texture + bump, and a twisted-rope
// texture + bump on every rope. Geometry is merged per material per model (decks, rails) or instanced (bridge plank units).
// Kit (kitBridges, called from kit12 buildKit):
//   SET.kit.deck(T, cx, cz, y, w, d, o)  plank platform: staggered boards (seeded length / tone / weathering, 0.05 gaps, nail
//        heads), fascia trim boards, joists + girders underneath, braces into the trunk with bolted brackets, rail posts outside
//        the fascia (caps, rope wraps), two twisted hand ropes. The planks are cut round the trunk (T.r + 0.08). Openings:
//        o.gaps (as before) + automatic openings where a bridge or a ladder lands (KIT.openAt), with tall lashed anchor posts and a
//        hanging lantern (per bridge end: o.endA / o.endB = { anchor: 'tall' | 'short' | 'none', lantern }). o.notch:
//        [[side, u0, u1]] boards left out of the edge strip (the ladder hatch). Returns as before
//        { g, y, top, c, w, d, ry, at(lx, lz) } + openings / rebuild().
//   SET.kit.ropeSeg(a, b, rad, parent, sag)  a twisted rope (one mesh)
//   SET.kit.bridge(A, B, o)  rope bridge: instanced plank units (bevelled plank, rope lashings, nails; seeded tilt +-2 deg,
//        yaw, shift, tone), twisted foot ropes, hand ropes, vertical side ropes + zigzag netting, knots, ends tied to anchor posts on
//        the decks. Returns { g, at(u), A, B, dir, L } (at(u) = the walkable plank top, unchanged) + planks (see below).
//   SET.kit.ladder(P, h, ry, o)  rope ladder: twisted side ropes, round rungs with knot wraps, a header board on the deck, the
//        ropes tied over the deck edge. at(u) unchanged.
//   SET.kit.rope(P, h)  a hanging twisted rope with hand knots and a frayed end; origin at the top (it swings from there).
//   SET.kit.bunting(a, b, o), SET.kit.balloons(P, o), SET.kit.signBoard(text, o): the platform dressing pieces.
// Sets (called from kit12 buildSets): buildTownBridges (SET.bridges + the StormDeck + the school / shop / party dressing),
// buildStormLadder (SET.ladderStorm). Deck tops / bridge end points / at(u) are fixed world coordinates: staging depends on them.
//
// For the destruction part: bridge.planks = { n, u[i], base[i] (Matrix4, local to bridge.g), meshes [plank, lashing, nail]
// InstancedMeshes, set(i, m4) (puts unit i at m4, local to bridge.g), reset() }. The rope meshes are bridge.ropes (one mesh).
import { kitUtil } from './util.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function kitBridges(E, ST) {
  const { THREE, PI, v3, world, SET } = E;
  const { M, mesh } = kitUtil(E);
  const KIT = SET.kit;
  const H = (a, b) => E.hash(a, b);
  // ------------------------------------------------------------------------------------------------ textures (drawn once)
  const woodCanvas = (w, h, seed) => E.canvasTex(w, h, (g) => {
    const id = g.createImageData(w, h), d = id.data;
    const lines = []; for (let k = 0; k < 26; k++) lines.push([H(k, seed) * h, 0.6 + H(k, seed + 1) * 1.6, 0.08 + 0.14 * H(k, seed + 2)]);
    const knots = []; for (let k = 0; k < 3; k++) knots.push([H(k, seed + 5) * w, H(k, seed + 6) * h, 5 + 6 * H(k, seed + 7)]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      let yy = y + 3.5 * Math.sin(x * 0.021 + y * 0.05) + 1.5 * Math.sin(x * 0.067 + seed);
      for (const [kx, ky, kr] of knots) { const dx = (x - kx) / (kr * 3.2), dy = (yy - ky) / kr, q = dx * dx + dy * dy; if (q < 6) yy += (yy > ky ? 1 : -1) * kr * 1.1 / (1 + q); }
      let v = 0.86 + 0.07 * Math.sin(yy * 0.9) + 0.05 * Math.sin(yy * 0.23 + 1.3);
      for (const [ly, lw, ld] of lines) { const dd = Math.abs(((yy - ly) % h + h) % h); if (dd < lw) v -= ld * (1 - dd / lw); }
      for (const [kx, ky, kr] of knots) { const dx = (x - kx) / (kr * 1.3), dy = (y - ky) / kr, q = Math.sqrt(dx * dx + dy * dy); if (q < 1) v -= 0.35 * (1 - q) ** 0.7; else if (q < 1.6) v -= 0.08 * (1.6 - q); }
      v += (H(x * 0.37 + y, seed + 9) - 0.5) * 0.05; v = Math.max(0.35, Math.min(1.05, v));
      const i = (y * w + x) * 4; d[i] = 255 * Math.min(1, v * 0.86); d[i + 1] = 255 * v * 0.66; d[i + 2] = 255 * v * 0.46; d[i + 3] = 255; }
    g.putImageData(id, 0, 0); });
  const woodT = woodCanvas(512, 128, 3); woodT.wrapS = woodT.wrapT = THREE.RepeatWrapping;
  const ropeT = E.canvasTex(64, 64, (g, w, h) => { const id = g.createImageData(w, h), d = id.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const ph = (x / w + 3 * y / h) % 1, s = Math.sin(ph * PI);   // 3 strands, helix
      let v = 0.5 + 0.5 * Math.pow(s, 0.55); v *= 0.92 + 0.08 * Math.sin((x * 3 + y * 0.5) * 0.9); v += (H(x, y) - 0.5) * 0.08;
      const i = (y * w + x) * 4; d[i] = 255 * Math.min(1, 0.92 * v + 0.05); d[i + 1] = 255 * Math.min(1, 0.78 * v + 0.04); d[i + 2] = 255 * Math.min(1, 0.56 * v + 0.03); d[i + 3] = 255; }
    g.putImageData(id, 0, 0); });
  ropeT.wrapS = ropeT.wrapT = THREE.RepeatWrapping;
  // ------------------------------------------------------------------------------------------------ materials
  const plankM = M(0xf8e6cc, { map: woodT, bumpMap: woodT, bumpScale: 1.2, roughness: 0.86, vertexColors: true });
  const beamM = M(0xa8876a, { map: woodT, bumpMap: woodT, bumpScale: 1.5, roughness: 0.9, vertexColors: true });
  const ropeM = M(0xf4e6cc, { map: ropeT, bumpMap: ropeT, bumpScale: 2.0, roughness: 1, vertexColors: true });
  const ironM = M(0x3c3834, { metalness: 0.55, roughness: 0.48, vertexColors: true });
  const glassM = M(0xffd890, { emissive: 0xffa040, emissiveIntensity: 1.9, roughness: 0.6, vertexColors: true });
  const clothM = M(0xffffff, { roughness: 0.9, side: THREE.DoubleSide, vertexColors: true });
  const balloonM = M(0xffffff, { roughness: 0.32, vertexColors: true, emissive: 0x000000 });
  ST.lanternMats = (ST.lanternMats || []).concat([glassM]);
  // ------------------------------------------------------------------------------------------------ geometry helpers
  // chamfered box (flat shaded): half extents a b c, chamfer r. 6 faces, 12 edge bevels, 8 corner triangles.
  const chBox = (w, h, d, r = 0.04) => { const a = w / 2, b = h / 2, c = d / 2; r = Math.min(r, a * 0.45, b * 0.45, c * 0.45);
    const pos = [], P = (sx, sy, sz, ax) => ax === 0 ? [sx * a, sy * (b - r), sz * (c - r)] : ax === 1 ? [sx * (a - r), sy * b, sz * (c - r)] : [sx * (a - r), sy * (b - r), sz * c];
    const poly = pts => { const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length, cz = pts.reduce((s, p) => s + p[2], 0) / pts.length;
      const [p0, p1, p2] = pts, ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2], vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
      const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, flip = nx * cx + ny * cy + nz * cz < 0;
      for (let i = 1; i + 1 < pts.length; i++) { const t = flip ? [pts[0], pts[i + 1], pts[i]] : [pts[0], pts[i], pts[i + 1]]; for (const q of t) pos.push(q[0], q[1], q[2]); } };
    const S = [-1, 1];
    for (let ax = 0; ax < 3; ax++) for (const s of S) { const q = []; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const sg = [0, 0, 0]; sg[ax] = s; sg[(ax + 1) % 3] = u; sg[(ax + 2) % 3] = v; q.push(P(sg[0], sg[1], sg[2], ax)); } poly(q); }
    for (let ax = 0; ax < 3; ax++) { const a1 = (ax + 1) % 3, a2 = (ax + 2) % 3;   // edges along axis ax: between faces a1 and a2
      for (const s1 of S) for (const s2 of S) { const q = []; for (const sa of [-1, 1]) { const sg = [0, 0, 0]; sg[ax] = sa; sg[a1] = s1; sg[a2] = s2; q.push(P(sg[0], sg[1], sg[2], a1)); }
        for (const sa of [1, -1]) { const sg = [0, 0, 0]; sg[ax] = sa; sg[a1] = s1; sg[a2] = s2; q.push(P(sg[0], sg[1], sg[2], a2)); } poly(q); } }
    for (const sx of S) for (const sy of S) for (const sz of S) poly([P(sx, sy, sz, 0), P(sx, sy, sz, 1), P(sx, sy, sz, 2)]);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); return g; };
  // box-projected UVs (grain along local X): su / sv = texture repeats per unit, ou / ov offsets
  const projUV = (g, su = 1 / 3.2, sv = 1 / 0.9, ou = 0, ov = 0) => { const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), az = Math.abs(n.getZ(i)); let u, v;
      if (ay >= ax && ay >= az) { u = p.getX(i); v = p.getZ(i); } else if (az >= ax) { u = p.getX(i); v = p.getY(i); } else { u = p.getZ(i) * 0.3; v = p.getY(i); }
      uv.setXY(i, u * su + ou, v * sv + ov); } return g; };
  // baked feel: vertex colour = tone x (dark at the bottom of the piece) x (lighter on chamfers / edges)
  const paint = (g, tone = 1, ao = 0.38, edge = 1.12, side = 0) => { const c = tone.isColor ? tone : new THREE.Color(tone, tone, tone);
    const p = g.attributes.position, n = g.attributes.normal; g.computeBoundingBox(); const y0 = g.boundingBox.min.y, dy = Math.max(1e-4, g.boundingBox.max.y - y0);
    const col = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) { const t = (p.getY(i) - y0) / dy; let f = 1 - ao * Math.pow(1 - t, 1.6);
      const mx = Math.max(Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))); if (mx < 0.97 && n.getY(i) > -0.3) f *= edge; if (n.getY(i) < -0.3) f *= 1 - ao * 0.75; if (side && Math.abs(n.getY(i)) < 0.3) f *= 1 - side * (1 - t);
      col[i * 3] = c.r * f; col[i * 3 + 1] = c.g * f; col[i * 3 + 2] = c.b * f; }
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); return g; };
  const tm = (x, y, z, rx = 0, ry = 0, rz = 0, s = 1) => new THREE.Matrix4().compose(v3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), s.isVector3 ? s : v3(s, s, s));
  // a piece "along" a segment: local X of the geometry -> the direction p0 -> p1 (up hint u)
  const along = (p0, p1, up = v3(0, 1, 0)) => { const x = p1.clone().sub(p0).normalize(); let z = new THREE.Vector3().crossVectors(x, up); if (z.lengthSq() < 1e-6) z = new THREE.Vector3().crossVectors(x, v3(1, 0, 0)); z.normalize(); const y = new THREE.Vector3().crossVectors(z, x);
    return new THREE.Matrix4().makeBasis(x, y, z).setPosition(p0.clone().lerp(p1, 0.5)); };
  // a bag of geometries per material, merged into one mesh per material
  const Bag = () => { const by = new Map(); return {
    add(mat, g, m4) { if (!g.index) { const n = g.attributes.position.count, ix = new (n > 65535 ? Uint32Array : Uint16Array)(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new THREE.BufferAttribute(ix, 1)); }
      for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
      if (!g.attributes.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.color) paint(g, 1, 0, 1); if (m4) g.applyMatrix4(m4); if (!by.has(mat)) by.set(mat, []); by.get(mat).push(g); return g; },
    flush(parent, name, castFor = m => m !== ropeM && m !== glassM && m !== ironM) { const out = [];
      for (const [mat, list] of by) { if (!list.length) continue; const g = mergeGeometries(list, false); list.forEach(x => x.dispose());
        const m = mesh(g, mat, parent, castFor(mat)); m.name = name; out.push(m); } by.clear(); return out; } }; };
  const wood = (bag, mat, w, h, d, m4, o = {}) => { const g = projUV(chBox(w, h, d, o.r ?? 0.035), o.su, o.sv, o.ou ?? 0, o.ov ?? 0); paint(g, o.tone ?? 1, o.ao ?? 0.38, o.edge ?? 1.12, o.side ?? 0); return bag.add(mat, g, m4); };
  // a twisted rope tube along a curve (uv u = turns of the twist)
  const ropeGeo = (curve, rad, segs, radial = 7, tone = 1) => { const g = new THREE.TubeGeometry(curve, segs, rad, radial, false), L = curve.getLength(), uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * L / (rad * 6.5), uv.getY(i)); paint(g, tone, 0, 1); return g; };
  const sagCurve = (a, b, sag) => { const mid = a.clone().lerp(b, 0.5); mid.y -= sag; return new THREE.QuadraticBezierCurve3(a, mid.clone().multiplyScalar(2).sub(a.clone().lerp(b, 0.5)), b); };
  const ring = (bag, c, axis, R, t, tone = 0.95, sq = null) => { const g = new THREE.TorusGeometry(R, t, 4, 10); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * PI * R / (t * 6.5), uv.getY(i));
    paint(g, tone, 0, 1); const q = new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), axis.clone().normalize()); return bag.add(ropeM, g, new THREE.Matrix4().compose(c, q, sq || v3(1, 1, 1))); };
  const knot = (bag, c, r, tone = 0.9) => { const g = new THREE.IcosahedronGeometry(r, 0); g.scale(1, 0.8, 1); const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, uv.getY(i) * 2); paint(g, tone, 0.2, 1); return bag.add(ropeM, g, tm(c.x, c.y, c.z, 0, H(c.x, c.z) * 6, 0)); };
  // a small hanging lantern (iron frame, warm glass) hanging from point P (its hook), local to the bag
  const lanternAt = (bag, P, s = 1) => { const m = (x, y, z) => tm(P.x + x * s, P.y + y * s, P.z + z * s);
    const gl = chBox(0.24 * s, 0.3 * s, 0.24 * s, 0.02 * s); paint(gl, 1, 0.1, 1.1); bag.add(glassM, gl, m(0, -0.36, 0));
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) bag.add(ironM, paint(chBox(0.035 * s, 0.34 * s, 0.035 * s, 0.008), 1, 0.1, 1.2), m(x * 0.125, -0.36, z * 0.125));
    bag.add(ironM, paint(chBox(0.32 * s, 0.05 * s, 0.32 * s, 0.015), 1, 0.2, 1.2), m(0, -0.535, 0));
    const cap = new THREE.ConeGeometry(0.24 * s, 0.14 * s, 4, 1); cap.rotateY(PI / 4); paint(cap, 1, 0.2, 1); bag.add(ironM, cap, m(0, -0.14, 0));
    const hk = new THREE.TorusGeometry(0.045 * s, 0.012 * s, 4, 10); paint(hk, 1, 0, 1); bag.add(ironM, hk, m(0, -0.03, 0)); };

  // ------------------------------------------------------------------------------------------------ the openings registry
  // Every deck registers itself; every bridge end / ladder top calls KIT.openAt: if the point is on a deck's edge (or inside
  // it), that deck's side gets an opening (no rail across it) with anchor posts, and its rails / fascia are rebuilt.
  KIT._decks = []; KIT._ends = [];
  const SIDES = { N: [[-1, -1], [1, -1]], E: [[1, -1], [1, 1]], S: [[1, 1], [-1, 1]], W: [[-1, 1], [-1, -1]] };
  const sideGeo = (D, s) => { const [[ax, az], [bx, bz]] = SIDES[s]; const a = v3(ax * D.w / 2, 0, az * D.d / 2), b = v3(bx * D.w / 2, 0, bz * D.d / 2);
    const out = { N: v3(0, 0, -1), S: v3(0, 0, 1), W: v3(-1, 0, 0), E: v3(1, 0, 0) }[s]; return { a, b, L: a.distanceTo(b), out }; };
  // where a line (end E1 -> other end E2, world) crosses deck D's edge: { side, u, local point, t (0 at E1 .. 1 at E2) } or null
  const crossDeck = (D, E1, E2) => { D.g.updateMatrixWorld(true); const a = D.g.worldToLocal(E1.clone()), b = D.g.worldToLocal(E2.clone());
    if (Math.abs(a.y) > 0.6) return null; const hw = D.w / 2, hd = D.d / 2, M0 = 0.9;
    if (Math.abs(a.x) > hw + M0 || Math.abs(a.z) > hd + M0) return null;
    const inside = Math.abs(a.x) < hw && Math.abs(a.z) < hd; let side, p, t = 0;
    if (inside) { const dx = b.x - a.x, dz = b.z - a.z; let best = 1e9;
      for (const [s, tt] of [['E', dx > 0 ? (hw - a.x) / dx : 1e9], ['W', dx < 0 ? (-hw - a.x) / dx : 1e9], ['S', dz > 0 ? (hd - a.z) / dz : 1e9], ['N', dz < 0 ? (-hd - a.z) / dz : 1e9]])
        if (tt > 0 && tt < best) { best = tt; side = s; }
      if (best > 1) return null; t = best; p = v3(a.x + dx * t, 0, a.z + dz * t); }
    else { const ex = Math.abs(a.x) - hw, ez = Math.abs(a.z) - hd; side = ex > ez ? (a.x > 0 ? 'E' : 'W') : (a.z > 0 ? 'S' : 'N');
      p = v3(Math.max(-hw, Math.min(hw, a.x)), 0, Math.max(-hd, Math.min(hd, a.z))); if (side === 'E' || side === 'W') p.x = side === 'E' ? hw : -hw; else p.z = side === 'S' ? hd : -hd; }
    const sg = sideGeo(D, side), u = p.clone().sub(sg.a).dot(sg.b.clone().sub(sg.a)) / (sg.L * sg.L);
    return { D, side, u, p, t, inside }; };
  // open deck D at a crossing: hw = half width (scene units) of the opening; kind 'bridge' | 'ladder'. Returns the anchor
  // post tops (world) on both sides of the opening, keyed by their side offset along the edge.
  const openDeck = (cr, hw, kind, eo = {}) => { const D = cr.D, sg = sideGeo(D, cr.side), du = hw / sg.L;
    const op = { side: cr.side, u0: cr.u - du, u1: cr.u + du, kind, anchor: eo.anchor ?? (kind === 'bridge' ? 'tall' : 'short'), lantern: eo.lantern ?? true }; D.openings.push(op); D.rebuild();
    const out = sg.out, posts = [op.u0, op.u1].map(u => { const lp = sg.a.clone().lerp(sg.b, u).addScaledVector(out, op.anchor === 'tall' ? 0.31 : 0.265); return { local: lp, top: D.g.localToWorld(lp.clone().setY(1.25)), foot: D.g.localToWorld(lp.clone().setY(-0.12)) }; });
    return { op, posts }; };
  KIT.openAt = (E1, E2, hw, kind = 'bridge', eo = {}) => { for (const D of KIT._decks) { const cr = crossDeck(D, E1, E2); if (cr) return { cr, ...openDeck(cr, hw, kind, eo) }; } return null; };

  // ------------------------------------------------------------------------------------------------ the deck
  // a plank deck at height y (top), centred at (cx, cz), w along X, d along Z (rotated ry), cut round tree T's trunk if it
  // overlaps. Boards along X in strips ~0.62 wide along Z. The top surface is exactly y. o.rail: false = no rail; o.gaps:
  // [[side, from, to]] openings (side 'N' (-Z) 'S' (+Z) 'W' (-X) 'E' (+X), from / to along that side -0.5..0.5).
  KIT.deck = (T, cx, cz, y, w, d, o = {}) => {
    const g = new THREE.Group(); g.position.set(cx, y, cz); g.rotation.y = o.ry || 0; world.add(g); g.name = o.name || 'Deck';
    g.updateMatrixWorld(true);
    const seed = cx * 0.13 + cz * 0.07 + y * 0.011;
    const n = Math.ceil(d / 0.62), pw = d / n, tr = T ? T.r + 0.08 : 0;
    const tl = T ? g.worldToLocal(v3(T.x, y, T.z)) : null;
    const inTrunk = (x, z, pad = 0) => tl && Math.hypot(x - tl.x, z - tl.z) < tr + pad;
    // intervals of [lo, hi] along a line (fixed other coordinate) outside the trunk (pad), sampled every 0.1
    const freeSpans = (lo, hi, fix, alongX, pad) => { const out = []; let s = null;
      for (let t = lo; t <= hi + 1e-6; t += 0.1) { const tt = Math.min(t, hi), blocked = alongX ? inTrunk(tt, fix, pad) : inTrunk(fix, tt, pad);
        if (!blocked && s === null) s = tt; if (blocked && s !== null) { if (tt - 0.1 - s > 0.3) out.push([s, tt - 0.1]); s = null; } }
      if (s !== null && hi - s > 0.3) out.push([s, hi]); return out; };
    const notch = (o.notch || []).map(([s, a, b]) => ({ s, a, b }));
    const bag = Bag();
    // the boards: staggered lengths, seeded tone / weathering, gaps, bevelled ends, nail heads
    for (let k = 0; k < n; k++) { const z = -d / 2 + pw * (k + 0.5), segs = [];
      if (tl && Math.abs(z - tl.z) < (T.barkR ? T.r + 0.7 : tr) + pw / 2) { const dz = Math.max(0, Math.abs(z - tl.z) - pw / 2), hw = Math.sqrt(Math.max(0, tr * tr - dz * dz));
        // fit pass: each board end is cut 0.03 clear of the real bark under it (T.barkR over the board's end edge) instead of the
        // r + 0.08 circle: the gap to the trunk is the bark's own furrows, not up to 0.3 of daylight (or a board in a ridge)
        const endX = sg => { if (!T.barkR) return tl.x + sg * hw; const Rm = T.r + 0.7; let x = tl.x + sg * Math.sqrt(Math.max(0, Rm * Rm - dz * dz));
          const ok = xe => { for (let q = 0; q <= 4; q++) { const zz = z - pw / 2 + 0.03 + (pw - 0.06) * q / 4, lx = xe - tl.x, lz = zz - tl.z, dd = Math.hypot(lx, lz);
            const wv = v3(lx, 0, lz).applyAxisAngle(v3(0, 1, 0), o.ry || 0), th = Math.atan2(wv.x, wv.z);
            if (dd < T.barkR(th, y - 0.1, 0, 0.12) + 0.03 + (T.vineAt && T.vineAt(th, y) ? 0.16 : 0)) return false; } return true; };   // (+0.16 clear of a vine)
          if (Math.abs(z - tl.z) > Rm + pw / 2) return null;
          while (Math.abs(x - tl.x) > 0.02 && ok(x - sg * 0.02)) x -= sg * 0.02; return x; };
        const xl = endX(-1), xr = endX(1);
        if (xl === null) segs.push([-w / 2, w / 2]); else segs.push([-w / 2, Math.min(w / 2, xl)], [Math.max(-w / 2, xr), w / 2]); } else segs.push([-w / 2, w / 2]);
      // the ladder hatch: boards left out of the edge strip
      const edgeSide = k === 0 ? 'N' : k === n - 1 ? 'S' : null;
      const cuts = notch.filter(q => q.s === edgeSide).map(q => { const xs = [q.a, q.b].map(u => q.s === 'S' ? w / 2 - (u + 0.5) * w : -w / 2 + (u + 0.5) * w); return [Math.min(...xs), Math.max(...xs)]; });
      const segs2 = []; for (const [a, b] of segs) { let pieces = [[a, b]]; for (const [ca, cb] of cuts) pieces = pieces.flatMap(([p, q]) => (cb <= p || ca >= q) ? [[p, q]] : [[p, ca], [cb, q]]); segs2.push(...pieces); }
      let j = 0;
      for (const [x0, x1] of segs2) { if (x1 - x0 < 0.25) continue; let x = x0, first = true;
        while (x < x1 - 0.05) { let len = first ? 0.9 + 2.6 * H(k + seed, 7) : 2.4 + 1.8 * H(k * 7 + j, seed + 3); first = false;
          if (x1 - (x + len) < 0.9) len = x1 - x; const hj = H(k * 31 + j, seed + 11);
          const tone = hj > 0.86 ? new THREE.Color(0.86, 0.87, 0.88) : hj < 0.14 ? new THREE.Color(0.86, 0.72, 0.6) : new THREE.Color(1, 1, 1).multiplyScalar(0.86 + 0.24 * H(j + k, seed + 5));
          wood(bag, plankM, len - 0.04, 0.2, pw - 0.06, tm(x + len / 2, -0.1, z, 0, 0, 0), { r: 0.035, ou: H(k, j + seed), ov: H(j, k + seed), tone, ao: 0.42, side: 0.75 });
          if (len > 0.7) for (const ex of [x + 0.17, x + len - 0.17]) for (const ez of [-pw * 0.26, pw * 0.26]) bag.add(ironM, paint(new THREE.BoxGeometry(0.044, 0.022, 0.044), 2.3, 0.2, 1.15), tm(ex, -0.004, z + ez, 0, H(ex, ez) * 0.6, 0));
          x += len; j++; } } }
    // joists (along Z) and girders (along X) underneath, cut round the trunk
    const nj = Math.max(2, Math.round((w - 1) / 2.1));
    for (let i = 0; i <= nj; i++) { const x = -w / 2 + 0.5 + (w - 1) * i / nj;
      for (const [a, b] of freeSpans(-d / 2 + 0.25, d / 2 - 0.25, x, false, 0.1)) wood(bag, beamM, b - a, 0.36, 0.26, tm(x, -0.38, (a + b) / 2, 0, PI / 2, 0), { r: 0.04, tone: 0.92 }); }
    const gz = d > 11 ? [-d / 2 + 1.1, 0, d / 2 - 1.1] : [-d / 2 + 1.1, d / 2 - 1.1];
    for (const z of gz) for (const [a, b] of freeSpans(-w / 2 + 0.2, w / 2 - 0.2, z, true, 0.1)) wood(bag, beamM, b - a, 0.5, 0.42, tm((a + b) / 2, -0.81, z, 0, 0, 0), { r: 0.05, tone: 0.8 });
    // braces into the trunk: a fan of 3 from bolted brackets on the bark up to the girders
    if (T) { const D = Math.hypot(tl.x, tl.z), dl = D > 0.1 ? v3(-tl.x / D, 0, -tl.z / D) : v3(0, 0, 1), fan = D < T.r ? [0, 1, 2, 3, 4, 5].map(i => i * PI / 3) : [-0.5, 0, 0.5];
      for (const a of fan) { const u = dl.clone().applyAxisAngle(v3(0, 1, 0), a);
        const S = v3(tl.x, -5.2, tl.z).addScaledVector(u, T.r - 0.1);
        const Ep = v3(tl.x, -0.95, tl.z).addScaledVector(u, T.r + 4.6); Ep.x = Math.max(-w / 2 + 0.6, Math.min(w / 2 - 0.6, Ep.x)); Ep.z = Math.max(-d / 2 + 0.6, Math.min(d / 2 - 0.6, Ep.z));
        // fit pass: the brace head goes INTO a girder (the nearest girder line): clamped to the deck edge it could end in the air
        // 0.05-0.17 beside the girder, and the neighbour decks (T6 / T8 / T9) then hung from nothing
        Ep.z = gz.reduce((b, z) => (Math.abs(z - Ep.z) < Math.abs(b - Ep.z) ? z : b), gz[0]);
        if (Math.hypot(Ep.x - tl.x, Ep.z - tl.z) < T.r + 1.2) continue;
        const len = S.distanceTo(Ep); wood(bag, beamM, len + 0.3, 0.44, 0.44, along(S, Ep), { r: 0.06, tone: 0.82, su: 1 / 3.2 });
        // the bracket: a thick plate on the bark (tangent), 4 bolts, an iron strap round the brace foot
        // fit pass: the plate's back face sits 0.04 into the outermost bark ridges under it (T.barkR, the trunk grid): at T.r + 0.02
        // it floated up to 0.3 off the bark where the trunk wobbles in / has a furrow (the neighbours' decks touched no bark at all)
        const uw = u.clone().applyAxisAngle(v3(0, 1, 0), o.ry || 0), tha = Math.atan2(uw.x, uw.z), Rb = Math.max(1, T.r);
        const onVine = T.vineAt && [-0.53, 0, 0.53].some(dx => [-0.75, 0, 0.75].some(dy => T.vineAt(tha + dx / Rb, y - 5.0 + dy)));   // (a vine under it: the plate sits on the vine)
        const rb = T.barkR ? T.barkR(tha, y - 5.0, 0.53, 0.75) - 0.04 + 0.13 + (onVine ? 0.1 : 0) : T.r + 0.02;
        const bp = v3(tl.x, -5.0, tl.z).addScaledVector(u, rb), ry = Math.atan2(u.x, u.z);
        wood(bag, beamM, 1.05, 1.5, 0.26, tm(bp.x, bp.y, bp.z, 0, ry, 0), { r: 0.06, tone: 0.7 });
        for (const [bx, by] of [[-0.34, -0.5], [0.34, -0.5], [-0.34, 0.5], [0.34, 0.5]]) { const q = v3(bx, by, 0.15).applyAxisAngle(v3(0, 1, 0), ry).add(bp); const c = new THREE.CylinderGeometry(0.07, 0.07, 0.08, 8); c.rotateX(PI / 2); paint(c, 1, 0, 1); bag.add(ironM, c, tm(q.x, q.y, q.z, 0, ry, 0)); }
        const st = S.clone().lerp(Ep, 0.12); bag.add(ironM, paint(chBox(0.08, 0.56, 0.56, 0.02), 1, 0.1, 1.2), along(st.clone().addScaledVector(Ep.clone().sub(S).normalize(), -0.04), st.clone().addScaledVector(Ep.clone().sub(S).normalize(), 0.04)));
      } }
    bag.flush(g, o.name || 'Deck');
    // rails, fascia, anchor posts, lanterns: rebuilt whenever an opening is added
    const D = { g, y, w, d, ry: o.ry || 0, T, tl, tr, openings: [], railMeshes: [], rail: o.rail !== false, name: g.name };
    for (const [s, a, b] of (o.gaps || [])) D.openings.push({ side: s, u0: a + 0.5, u1: b + 0.5, kind: 'gap' });
    D.rebuild = () => { for (const m of D.railMeshes) { g.remove(m); m.geometry.dispose(); } D.railMeshes = [];
      const rb = Bag(), posts = new Set();
      const SIDES = ['N', 'E', 'S', 'W'];
      for (const s of SIDES) { const sg = sideGeo(D, s), ops = D.openings.filter(q => q.side === s);
        const open = (u, kinds) => ops.some(q => (!kinds || kinds.includes(q.kind)) && u > q.u0 && u < q.u1);
        // fascia board, interrupted at ladder openings and at the trunk; N / S boards run 0.14 past the corners
        const adir = sg.b.clone().sub(sg.a).normalize(), fo = sg.out.clone().multiplyScalar(0.07), ns = s === 'N' || s === 'S';
        const NS = Math.max(4, Math.ceil(sg.L / 0.1)), spans = []; let s0 = null;
        for (let i = 0; i <= NS; i++) { const u = i / NS, p = sg.a.clone().lerp(sg.b, u).add(fo), blk = open(u, ['ladder']) || inTrunk(p.x, p.z, 0.12);
          if (!blk && s0 === null) s0 = u; if ((blk || i === NS) && s0 !== null) { const e = blk ? (i - 1) / NS : 1; if (e > s0) spans.push([s0, e]); s0 = null; } }
        for (const [u0, u1] of spans) { const e0 = ns && u0 <= 0 ? 0.14 : 0, e1 = ns && u1 >= 1 ? 0.14 : 0;
          const p0 = sg.a.clone().lerp(sg.b, u0).add(fo).addScaledVector(adir, -e0), p1 = sg.a.clone().lerp(sg.b, u1).add(fo).addScaledVector(adir, e1), mid = p0.clone().lerp(p1, 0.5), len = p0.distanceTo(p1);
          if (len > 0.25) wood(rb, beamM, len, 0.5, 0.14, tm(mid.x, -0.26, mid.z, 0, Math.atan2(-adir.z, adir.x), 0), { r: 0.03, tone: 0.86, ou: H(u0, u1) }); }
        if (!D.rail) continue;
        // posts: a grid + anchor posts at the bridge openings' ends
        const np = Math.max(2, Math.round(sg.L / 2.2)), items = [];
        for (let k = 0; k < np; k++) { const u = k / np; if (open(u)) continue; const p = sg.a.clone().lerp(sg.b, u);
          if (inTrunk(p.x, p.z, 0.4)) { items.push({ u, brk: true }); continue; } items.push({ u, p }); }
        { const u = 1, p = sg.b.clone(); if (!open(u) && !inTrunk(p.x, p.z, 0.4)) items.push({ u, p, corner: true }); else items.push({ u, brk: true }); }
        for (const q of ops) if ((q.kind === 'bridge' || q.kind === 'ladder') && q.anchor !== 'none') for (const u of [q.u0, q.u1]) items.push({ u, p: sg.a.clone().lerp(sg.b, u), anchor: q.anchor, op: q });
        items.sort((a, b) => a.u - b.u);
        let prev = null;
        for (const it of items) { if (it.brk) { prev = null; continue; }
          const tall = it.anchor === 'tall';
          // (fit pass: the corner post of a side IS the next side's first post: two posts 0.375 apart, their rope wraps in
          // one another, stood at every corner)
          let nx = it.corner ? sideGeo(D, SIDES[(SIDES.indexOf(s) + 1) % 4]) : null; if (nx && inTrunk(nx.a.x, nx.a.z, 0.4)) nx = null;
          const pp = nx ? nx.a.clone().addScaledVector(nx.out, 0.265) : it.p.clone().addScaledVector(sg.out, tall ? 0.31 : 0.265), key = pp.x.toFixed(2) + ',' + pp.z.toFixed(2);
          if (!posts.has(key)) { posts.add(key);
            const ph = tall ? 2.35 : 1.75, pwid = tall ? 0.36 : 0.27, y0 = tall ? -0.85 : -0.58;
            wood(rb, beamM, ph, pwid, pwid, tm(pp.x, y0 + ph / 2, pp.z, 0, 0, PI / 2), { r: 0.045, tone: 0.95, su: 1 / 2.2, ou: H(pp.x, pp.z) });
            wood(rb, beamM, pwid + 0.08, 0.07, pwid + 0.08, tm(pp.x, y0 + ph + 0.035, pp.z), { r: 0.02, tone: 0.75 });
            const cap = new THREE.ConeGeometry((pwid + 0.04) * 0.72, 0.16, 4, 1); cap.rotateY(PI / 4); projUV(cap); paint(cap, 0.85, 0.3, 1); rb.add(beamM, cap, tm(pp.x, y0 + ph + 0.15, pp.z));
            const wraps = tall ? [1.0, 1.07, 1.14, -0.08, -0.15] : [0.92, 0.99, 0.5];
            for (const wy of wraps) ring(rb, v3(pp.x, wy, pp.z), v3(0, 1, 0), pwid * 0.62 + 0.03, 0.034, 0.9 + 0.1 * H(wy, pp.x));
            if (it.anchor && it.op && it.op.lantern && it.u === it.op.u0) { // a hanging lantern on an arm, on one anchor post of every opening
              const arm0 = v3(pp.x, y0 + ph - 0.18, pp.z), arm1 = arm0.clone().addScaledVector(sg.out, 0.55);
              wood(rb, beamM, 0.62, 0.1, 0.1, along(arm0.clone().addScaledVector(sg.out, 0.05), arm1), { r: 0.02, tone: 0.7 });
              lanternAt(rb, arm1.clone().add(v3(0, -0.05, 0)).addScaledVector(sg.out, -0.06), 1.0); }
          }
          if (prev && !open((prev.u + it.u) / 2)) { const a = prev.pp, b = pp;
            rb.add(ropeM, ropeGeo(sagCurve(v3(a.x, 0.96, a.z), v3(b.x, 0.96, b.z), 0.1), 0.062, 8, 6));
            rb.add(ropeM, ropeGeo(sagCurve(v3(a.x, 0.5, a.z), v3(b.x, 0.5, b.z), 0.07), 0.048, 8, 5)); }
          prev = { u: it.u, pp }; } }
      D.railMeshes = rb.flush(g, D.name + 'Rail'); };
    D.rebuild();
    KIT._decks.push(D);
    // bridge ends / ladders already built before this deck (e.g. the StormDeck) open it now
    for (const e of KIT._ends) { if (e.done) continue; const cr = crossDeck(D, e.E1, e.E2); if (cr) { e.done = true; e.cb(cr, openDeck(cr, e.hw, e.kind, e.eo)); } }
    g.updateMatrixWorld(true);
    return { g, y, top: y, c: v3(cx, y, cz), w, d, ry: o.ry || 0, at: (lx, lz) => g.localToWorld(v3(lx, 0, lz)), openings: D.openings, rebuild: D.rebuild };
  };

  // ------------------------------------------------------------------------------------------------ the trunk lashing
  // r2 (collapse-rain part): a rope lashed round trunk T at height y, centred on bark angle thC (th = atan2(x - T.x, z - T.z)):
  // o.turns (2) tight turns of a thick wet rope ON the bark (on the outermost ridges, T.barkR, pressed 0.45 r in: it bridges
  // the furrows instead of floating round the trunk like a ring), rising o.pitch per turn, between two bolted iron brackets at
  // thC -+ o.spread with forged eyes the ends are knotted through (short frayed tails). The hitch at thC (a big knot on the
  // turns) is where a load rope leaves: returns { meshes, tie (world point just outside the knot), out (unit outward) }.
  // Built in world coordinates into `parent` (default world).
  KIT.lashing = (T, y, thC, o = {}) => {
    const bag = Bag(), rr = o.r ?? 0.1, turns = o.turns ?? 2, pitch = o.pitch ?? rr * 2.3, spread = o.spread ?? 0.42, tone = o.tone ?? 0.62;
    const Rb = (th, yy, hw = 0.06, hh = 0.1) => (T.barkR ? T.barkR(th, yy, hw, hh) : T.r);
    const P = (th, R, yy) => v3(T.x + Math.sin(th) * R, yy, T.z + Math.cos(th) * R), N = th => v3(Math.sin(th), 0, Math.cos(th));
    const a0 = thC - spread, a1 = thC + spread + 2 * PI * (turns - 1), y0 = y - pitch * (turns - 1) / 2;
    const pts = [], n = Math.ceil((a1 - a0) / 0.06);
    for (let k = 0; k <= n; k++) { const a = a0 + (a1 - a0) * k / n, yy = y0 + pitch * (a - a0) / (2 * PI); pts.push(P(a, Rb(a, yy) + rr * 0.55, yy)); }
    bag.add(ropeM, ropeGeo(new THREE.CatmullRomCurve3(pts), rr, n * 2, 8, tone));
    const ends = [];
    for (const [a, yy] of [[a0, y0], [a1, y0 + pitch * (a1 - a0) / (2 * PI)]]) { const th = ((a % (2 * PI)) + 2 * PI) % (2 * PI), nn = N(th), tg = v3(Math.cos(th), 0, -Math.sin(th));
      const pr = Rb(th, yy, 0.22, 0.34), pc = P(th, pr + 0.045 - 0.03, yy), ry = Math.atan2(nn.x, nn.z);
      bag.add(ironM, paint(chBox(0.44, 0.66, 0.09, 0.02), 1, 0.15, 1.2), tm(pc.x, pc.y, pc.z, 0, ry, 0));
      for (const [bx, by] of [[-0.15, -0.23], [0.15, -0.23], [-0.15, 0.23], [0.15, 0.23]]) { const q = pc.clone().addScaledVector(tg, bx).add(v3(0, by, 0)).addScaledVector(nn, 0.06);
        const c = new THREE.CylinderGeometry(0.05, 0.05, 0.05, 6); c.rotateX(PI / 2); paint(c, 1, 0, 1); bag.add(ironM, c, tm(q.x, q.y, q.z, 0, ry, 0)); }
      const eye = pc.clone().addScaledVector(nn, 0.12 + rr); const eg = new THREE.TorusGeometry(0.11, 0.032, 5, 12); paint(eg, 1, 0, 1);
      bag.add(ironM, eg, new THREE.Matrix4().compose(eye, new THREE.Quaternion().setFromUnitVectors(v3(0, 0, 1), tg), v3(1, 1, 1)));
      knot(bag, eye.clone().addScaledVector(nn, 0.06), rr * 1.6, tone * 0.95); ends.push({ eye, nn });
      for (let k = 0; k < 3; k++) { const s0 = eye.clone().addScaledVector(nn, 0.08), s1 = s0.clone().add(v3((H(k, a) - 0.5) * 0.12, -0.3 - 0.15 * H(k, a + 1), 0)).addScaledVector(nn, 0.05 + 0.05 * H(k, 7));
        bag.add(ropeM, ropeGeo(new THREE.LineCurve3(s0, s1), rr * 0.45, 2, 5, tone * 0.9)); } }
    // the hitch: a fat knot over both turns at thC, the load rope leaves it
    const hr = Rb(thC, y, 0.15, 0.2) + rr * 1.5, tie = P(thC, hr + rr * 0.9, y);
    const kg = new THREE.IcosahedronGeometry(rr * 2.1, 1); kg.scale(1.15, 1.35, 0.8); paint(kg, tone * 0.95, 0.2, 1);
    bag.add(ropeM, kg, new THREE.Matrix4().compose(P(thC, hr, y), new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), thC), v3(1, 1, 1)));
    for (const dy of [-pitch * 0.5, pitch * 0.5]) ring(bag, P(thC, hr - rr * 0.3, y + dy), v3(0, 1, 0).applyAxisAngle(N(thC), 0.5), rr * 1.6, rr * 0.45, tone * 0.9);
    const meshes = bag.flush(o.parent || world, o.name || 'TrunkLashing', () => true);
    return { meshes, tie, out: N(thC) }; };

  // ------------------------------------------------------------------------------------------------ rope pieces
  // a rope from a to b (local to parent) with a sag; radius rad
  KIT.ropeSeg = (a, b, rad = 0.07, parent = world, sag = 0) => {
    const g = ropeGeo(sagCurve(a.clone(), b.clone(), sag), rad, 10, 6); return mesh(g, ropeM, parent, false);
  };

  // ------------------------------------------------------------------------------------------------ the rope bridge
  // from world point A to B (deck tops), width 1.9, sag s. Plank units (instanced) on two foot ropes, hand ropes at +1.1, side
  // ropes + netting, ends tied to anchor posts on the decks. Returns { g, at(u) -> walkable point (plank top) at u 0..1, A, B, ... }
  const unitGeo = (W) => { // one plank unit, local: X across the bridge, Z along it, plank top at y 0
    const pl = projUV(chBox(W + 0.2, 0.12, 0.5, 0.03), 1 / 2.6, 1 / 0.6); paint(pl, 1, 0.45, 1.15);
    const lb = Bag(); for (const sx of [-1, 1]) for (const dx of [-0.05, 0.05]) ring(lb, v3(sx * W / 2 + dx, -0.1, 0), v3(1, 0, 0), 0.25, 0.026, 0.92, v3(1.08, 0.56, 1));
    const lash = mergeGeometries(lb_list(lb), false);
    const nails = []; for (const sx of [-1, 1]) for (const z of [-0.13, 0.13]) { const c = paint(chBox(0.055, 0.026, 0.055, 0.01), 2.0, 0.2, 1.2); c.translate(sx * (W / 2 - 0.22), -0.006, z); nails.push(c); }
    return [pl, lash, mergeGeometries(nails, false)]; };
  const lb_list = (bag) => { const tmp = new THREE.Group(); const ms = bag.flush(tmp, 'tmp'); return ms.map(m => m.geometry); };
  const unitCache = new Map();
  KIT.bridge = (A, B, o = {}) => {
    const g = new THREE.Group(); world.add(g); g.name = o.name || 'RopeBridge';
    const L = A.distanceTo(B), s = o.sag ?? Math.min(2.2, L * 0.06), W = o.w ?? 1.9;
    const yAt = u => A.y + (B.y - A.y) * u - s * Math.sin(PI * u);
    const at = u => v3(A.x + (B.x - A.x) * u, yAt(u), A.z + (B.z - A.z) * u);
    const dir = B.clone().sub(A).setY(0).normalize(), side = v3(dir.z, 0, -dir.x);
    const n = Math.max(6, Math.round(L / 0.78));
    const res = { g, at, A, B, dir, L };
    // the ends: open the decks they land on (anchor posts); planks lying on a deck top are left out
    const ends = [null, null], onDeck = [];
    const endCb = (i) => (cr, od) => { ends[i] = { cr, ...od }; };
    for (const [i, E1, E2] of [[0, A, B], [1, B, A]]) { const eo = (i ? o.endB : o.endA) || {}; const r = KIT.openAt(E1, E2, W / 2 + 0.3, 'bridge', eo); if (r) ends[i] = r; else KIT._ends.push({ E1, E2, hw: W / 2 + 0.3, kind: 'bridge', eo, cb: endCb(i), done: false }); }
    const deckTopAt = (p) => { for (const D of KIT._decks) { const l = D.g.worldToLocal(p.clone()); if (Math.abs(l.x) < D.w / 2 - 0.05 && Math.abs(l.z) < D.d / 2 - 0.05 && l.y > -0.3 && l.y < 0.6) return D.g.position.y; } return null; };
    // plank units
    const key = W.toFixed(2); if (!unitCache.has(key)) unitCache.set(key, unitGeo(W)); const [gP, gL, gN] = unitCache.get(key);
    const base = [], us = [], tone = [];
    for (let k = 0; k < n; k++) { const u = (k + 0.5) / n, q = at(u), dt = top => top - (deckTopAt(q) ?? -1e9);
      if (dt(q.y) < 0.16) continue;   // lies on a deck: the deck's own boards are there
      const f = at(Math.min(1, u + 0.01)).sub(at(Math.max(0, u - 0.01))).normalize(); let x = side.clone(), y = new THREE.Vector3().crossVectors(f, x); if (y.y < 0) { x.negate(); y.negate(); }
      const m = new THREE.Matrix4().makeBasis(x, y, f), roll = (H(k, L) - 0.5) * 0.07, yaw = (H(k + 3, L) - 0.5) * 0.06, sh = (H(k + 7, L) - 0.5) * 0.08;
      m.multiply(new THREE.Matrix4().makeRotationZ(roll)).multiply(new THREE.Matrix4().makeRotationY(yaw)).multiply(new THREE.Matrix4().makeScale(0.95 + 0.08 * H(k + 11, L), 1, 0.84 + 0.24 * H(k + 13, L)));
      m.setPosition(q.clone().addScaledVector(x, sh));
      base.push(m); us.push(u); const t = 0.8 + 0.3 * H(k, L + 2), wv = H(k, L + 5); tone.push(wv > 0.88 ? new THREE.Color(0.85, 0.86, 0.87) : wv < 0.1 ? new THREE.Color(0.82, 0.68, 0.56) : new THREE.Color(t, t, t)); }
    const meshes = [[gP, plankM, true], [gL, ropeM, false], [gN, ironM, false]].map(([geo, mat, cast]) => { const im = new THREE.InstancedMesh(geo, mat, base.length);
      base.forEach((m, i) => { im.setMatrixAt(i, m); if (mat === plankM) im.setColorAt(i, tone[i]); }); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; im.name = 'BridgePlanks'; g.add(im); return im; });
    res.planks = { n: base.length, u: us, base, meshes, set: (i, m4) => { for (const im of meshes) { im.setMatrixAt(i, m4); im.instanceMatrix.needsUpdate = true; } },
      reset: () => base.forEach((m, i) => res.planks.set(i, m)) };
    // ropes: foot ropes, hand ropes, side ropes, netting, knots
    const rb = Bag(), live = u => deckTopAt(at(u)) === null || at(u).y - deckTopAt(at(u)) > 0.16;
    const uu = []; for (let k = 0; k <= n; k++) { const u = k / n; if (live(Math.min(1, Math.max(0, u)))) uu.push(u); }
    const foot = (u, sg) => at(u).addScaledVector(side, sg * W / 2).add(v3(0, -0.12, 0));
    const hand = (u, sg) => at(u).addScaledVector(side, sg * (W / 2 + 0.05)).add(v3(0, 1.1 + s * 0.25 * Math.sin(PI * u), 0));
    const anchorFor = (i, sg) => { const e = ends[i]; if (!e || e.op.anchor === 'none') return null; const want = at(i ? 1 : 0).addScaledVector(side, sg * 2); let best = null, bd = 1e9;
      for (const p of e.posts) { const dd = p.top.distanceTo(want.clone().setY(p.top.y)); if (dd < bd) { bd = dd; best = p; } } return best; };
    // anchor 'none': the ropes are tied round the deck's fascia at the edge (a lashing there), no posts
    const tieEdge = (i, sg, ty) => { const e = ends[i]; if (!e || e.op.anchor !== 'none') return null; if (!ty) return true;
      const p = e.cr.D.g.localToWorld(e.cr.p.clone().setY(ty === 'top' ? -0.02 : -0.3)).addScaledVector(side, sg * (ty === 'top' ? W / 2 + 0.05 : W / 2));
      ring(rb, p.clone().add(v3(0, ty === 'top' ? -0.1 : 0.05, 0)), side.clone(), 0.2, 0.03, 0.9, v3(1, 1.5, 1)); return p; };
    for (const sg of [-1, 1]) {
      for (const [fn, rad, ty] of [[foot, 0.072, 'foot'], [hand, 0.088, 'top']]) { const pts = uu.map(u => fn(u, sg));
        const a0 = anchorFor(0, sg), a1 = anchorFor(1, sg);
        const tip = (a, i) => a ? (ty === 'top' ? a.top.clone().add(v3(0, -0.13 - (a.low || 0), 0)) : a.foot.clone().add(v3(0, 0.02, 0))) : null;
        const lowA = i => ends[i] && ends[i].op.anchor === 'short' ? 0.2 : 0;
        if (a0) { a0.low = lowA(0); pts.unshift(tip(a0)); } else if (tieEdge(0, sg)) { if (ty === 'top') pts.splice(0, 2); pts.unshift(tieEdge(0, sg, ty)); }
        if (a1) { a1.low = lowA(1); pts.push(tip(a1)); } else if (tieEdge(1, sg)) { if (ty === 'top') pts.splice(-2, 2); pts.push(tieEdge(1, sg, ty)); }
        rb.add(ropeM, ropeGeo(new THREE.CatmullRomCurve3(pts), rad, pts.length * 4, 7)); }
      // vertical side ropes every 2nd plank gap, a zigzag net between them, knots at both ends
      const vs = uu.filter((u, i) => i > 0 && i < uu.length - 1 && i % 2 === 0);
      for (let i = 0; i < vs.length; i++) { const u = vs[i], a = foot(u, sg), b = hand(u, sg);
        rb.add(ropeM, ropeGeo(new THREE.LineCurve3(a, b), 0.034, 2, 5, 0.95)); knot(rb, b, 0.085); knot(rb, a.clone().add(v3(0, 0.02, 0)), 0.07);
        // r2 (collapse-rain part): the side net was a taut zigzag of straight 0.026 ropes (from far: a stiff triangle truss).
        // Now each bay has two CROSSING diagonals (an X) of finer cord (0.017) that hang slack: the middle sags 0.09-0.15 down and
        // bellies 0.04 out, with a small knot where they cross (a loose rope net)
        if (i + 1 < vs.length) { const u2 = vs[i + 1], out = side.clone().multiplyScalar(sg);
          const slack = (a, b, k) => { const m = a.clone().lerp(b, 0.5).add(v3(0, -(0.09 + 0.06 * H(u * 31 + k, sg + 3)), 0)).addScaledVector(out, 0.04);
            return new THREE.QuadraticBezierCurve3(a, m.clone().multiplyScalar(2).sub(a.clone().lerp(b, 0.5)), b); };
          const c1 = slack(hand(u, sg).add(v3(0, -0.08, 0)), foot(u2, sg).add(v3(0, 0.04, 0)), 1), c2 = slack(foot(u, sg).add(v3(0, 0.04, 0)), hand(u2, sg).add(v3(0, -0.08, 0)), 2);
          rb.add(ropeM, ropeGeo(c1, 0.017, 6, 4, 0.82)); rb.add(ropeM, ropeGeo(c2, 0.017, 6, 4, 0.82));
          knot(rb, c1.getPoint(0.5).lerp(c2.getPoint(0.5), 0.5), 0.032, 0.8); } } }
    res.ropes = rb.flush(g, 'BridgeRopes')[0];
    // r2 (collapse-rain part) o.stays = { T, y, u, th? }: two stay ropes from a lashing round trunk T at height y (hitch at bark
    // angle th, default: facing the bridge) down to both hand
    // ropes at u (a bridle). They hold the bridge's span (u >= stays.u) when its end deck falls away (the house rig tears the
    // end below u and lets it hang from here). Built in a static world group (not g: the wind rocks g, not the stays).
    if (o.stays) { const st = o.stays, Tt = st.T, pu = at(st.u), thC = st.th ?? Math.atan2(pu.x - Tt.x, pu.z - Tt.z);
      const sg0 = new THREE.Group(); sg0.name = (o.name || 'RopeBridge') + 'Stays'; world.add(sg0);
      const lash = KIT.lashing(Tt, st.y, thC, { parent: sg0, r: 0.09, name: 'StayLashing' }), sb = Bag();
      // r2-fit: a cubic with the same 0.18 sag whose lower half bows out along the bridge (dir): the rope comes down OUTSIDE the
      // deck's rail end (the straight-ish quadratic ran 0.1 through the HomeDeck rail end post at (-7.7, 62.5, 19.5))
      for (const sgn of [-1, 1]) { const b = hand(st.u, sgn), a = lash.tie.clone(), dn = v3(0, -0.24, 0);
        const c1 = a.clone().lerp(b, 1 / 3).add(dn), c2 = a.clone().lerp(b, 2 / 3).add(dn).addScaledVector(dir, st.bow ?? 1.7);
        sb.add(ropeM, ropeGeo(new THREE.CubicBezierCurve3(a, c1, c2, b), 0.06, 40, 6, 0.7));
        ring(sb, b, dir.clone(), 0.11, 0.032, 0.7, v3(1, 1, 1)); ring(sb, b.clone().addScaledVector(dir, 0.09), dir.clone(), 0.11, 0.032, 0.66); knot(sb, b.clone().add(v3(0, 0.1, 0)), 0.09, 0.66); } // r2-fit: hitch knot on top of the hand rope (under it, it sat in the HomeDeck rail end post)
      sb.flush(sg0, 'BridgeStays', () => false); res.stays = { g: sg0, u: st.u, T: Tt, y: st.y }; }
    return res;
  };

  // ------------------------------------------------------------------------------------------------ the rope ladder
  // hanging from top point P (world) down h, facing ry (rungs along X); the deck is on the local -Z side (o.deck = -1) or +Z.
  KIT.ladder = (P, h, ry = 0, o = {}) => {
    const g = new THREE.Group(); g.position.copy(P); g.rotation.y = ry; world.add(g); g.name = 'RopeLadder'; g.updateMatrixWorld(true);
    const dz = o.deck ?? -1, bag = Bag();
    for (const x of [-0.47, 0.47]) { const pts = [v3(x, 0.06, dz * 0.75), v3(x, 0.16, dz * 0.3), v3(x, 0.12, 0.02)];
      for (let y = 0; y <= h; y += 0.5) pts.push(v3(x + 0.015 * Math.sin(y * 1.7 + x), -y, 0.015 * Math.sin(y * 1.3)));
      bag.add(ropeM, ropeGeo(new THREE.CatmullRomCurve3(pts), 0.056, pts.length * 4, 7));
      knot(bag, v3(x, -h - 0.05, 0), 0.09); for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4; bag.add(ropeM, ropeGeo(new THREE.LineCurve3(v3(x, -h - 0.08, 0), v3(x + 0.08 * Math.cos(a), -h - 0.36, 0.08 * Math.sin(a))), 0.018, 2, 4, 0.85)); } }
    for (let y = 0.4; y < h - 0.1; y += 0.55) { const c = new THREE.CylinderGeometry(0.055, 0.055, 1.08, 8); c.rotateZ(PI / 2); projUV(c, 1 / 1.4, 1); paint(c, 0.85 + 0.2 * H(y, 3), 0.3, 1);
      bag.add(beamM, c, tm(0, -y, 0, H(y, 5) * 3, 0, 0));
      for (const x of [-0.47, 0.47]) for (const dy of [-0.045, 0.045]) ring(bag, v3(x, -y + dy, 0), v3(0, 1, 0), 0.075, 0.026, 0.9); }
    // the header board on the deck the ropes are tied round
    wood(bag, beamM, 1.4, 0.12, 0.26, tm(0, 0.06, dz * 0.78), { r: 0.03, tone: 0.8 });
    for (const x of [-0.47, 0.47]) ring(bag, v3(x, 0.06, dz * 0.78), v3(1, 0, 0), 0.17, 0.03, 0.9, v3(1, 0.7, 1.1));
    bag.flush(g, 'RopeLadder');
    const res = { g, at: u => g.localToWorld(v3(0, -h * u, 0)) };
    const r = KIT.openAt(P.clone(), P.clone().add(v3(Math.sin(ry), 0, Math.cos(ry)).multiplyScalar(-dz * 3)), 0.75, 'ladder'); res.open = r;
    return res;
  };
  // a single hanging rope (to hold on to) from P down h: twisted, hand knots, a frayed end. Origin at the top (it swings there)
  KIT.rope = (P, h) => { const bag = Bag(), pts = []; for (let y = 0; y < h - 0.3; y += 0.4) pts.push(v3(0.02 * Math.sin(y * 1.9), -y, 0.02 * Math.cos(y * 1.4))); pts.push(v3(0, -h + 0.08, 0));
    bag.add(ropeM, ropeGeo(new THREE.CatmullRomCurve3(pts), 0.075, pts.length * 4, 7));
    ring(bag, v3(0, -0.1, 0), v3(0, 1, 0), 0.1, 0.045, 0.9); ring(bag, v3(0, -0.22, 0), v3(0, 1, 0), 0.1, 0.045, 0.85);
    for (let y = 1.2; y < h - 0.8; y += 1.5) knot(bag, v3(0, -y, 0), 0.14, 0.92);
    knot(bag, v3(0, -h + 0.1, 0), 0.12, 0.88);
    for (let k = 0; k < 7; k++) { const a = k * 2 * PI / 7 + 0.3, r = 0.05 + 0.06 * H(k, 2); bag.add(ropeM, ropeGeo(new THREE.LineCurve3(v3(0.03 * Math.cos(a), -h + 0.08, 0.03 * Math.sin(a)), v3(r * Math.cos(a), -h - 0.3 - 0.12 * H(k, 1), r * Math.sin(a))), 0.016, 2, 4, 0.8 + 0.15 * H(k, 4))); }
    const tmp = new THREE.Group(), ms = bag.flush(tmp, 'Rope'), r = ms[0]; r.removeFromParent(); world.add(r); r.position.copy(P); r.castShadow = false; return r; };

  // ------------------------------------------------------------------------------------------------ platform dressing pieces
  const flagCols = [0xe8423c, 0xf2c230, 0x3c8ae8, 0x48b85a, 0xf07ac0, 0xffffff];
  // bunting: a sagging rope from a to b (world) with triangular flags
  KIT.bunting = (a, b, o = {}) => { const bag = Bag(), sag = o.sag ?? 0.6, c = sagCurve(a, b, sag), L = a.distanceTo(b), nf = Math.floor(L / (o.step ?? 0.55));
    bag.add(ropeM, ropeGeo(c, 0.025, 16, 5, 0.9));
    for (let k = 1; k < nf; k++) { const p0 = c.getPoint((k - 0.32) / nf), p1 = c.getPoint((k + 0.32) / nf), mid = p0.clone().lerp(p1, 0.5); const fl = o.len ?? 0.5;
      const sw = 0.06 * Math.sin(k * 1.7), tip = mid.clone().add(v3(sw, -fl, sw * 0.5));
      const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute([p0.x, p0.y, p0.z, p1.x, p1.y, p1.z, tip.x, tip.y, tip.z], 3)); geo.computeVertexNormals();
      geo.setAttribute('uv', new THREE.Float32BufferAttribute([0, 0, 1, 0, 0.5, 1], 2)); const col = new THREE.Color(flagCols[(k + (o.shift || 0)) % flagCols.length]);
      geo.setAttribute('color', new THREE.Float32BufferAttribute([col.r, col.g, col.b, col.r, col.g, col.b, col.r * 0.8, col.g * 0.8, col.b * 0.8], 3)); bag.add(clothM, geo); }
    const ms = bag.flush(o.parent || world, 'Bunting', () => false); return ms; };
  // a cluster of balloons tied at P (world), floating up h
  KIT.balloons = (P, o = {}) => { const bag = Bag(), nb = o.n ?? 5, h = o.h ?? 2.6, cols = o.cols || [0xe83c3c, 0xffc830, 0x3c8ae8, 0xf07ac0, 0x48c060, 0xa060e0];
    for (let k = 0; k < nb; k++) { const a = k * 2.4 + (o.seed || 0), r = 0.25 + 0.3 * H(k, o.seed || 1), top = P.clone().add(v3(r * Math.cos(a), h + 0.5 * H(k, 7), r * Math.sin(a))).add(o.drift || v3(0, 0, 0));
      const s = new THREE.SphereGeometry(0.36, 14, 10); s.scale(1, 1.18, 1); paint(s, new THREE.Color(cols[k % cols.length]), 0.35, 1); bag.add(balloonM, s, tm(top.x, top.y, top.z));
      const tie = new THREE.ConeGeometry(0.07, 0.1, 6); paint(tie, new THREE.Color(cols[k % cols.length]).multiplyScalar(0.8), 0, 1); bag.add(balloonM, tie, tm(top.x, top.y - 0.45, top.z));
      bag.add(ropeM, ropeGeo(new THREE.QuadraticBezierCurve3(P.clone(), P.clone().lerp(top, 0.5).add(v3(0.12 * Math.sin(a * 3), 0, 0.12 * Math.cos(a * 2))), top.clone().add(v3(0, -0.5, 0))), 0.012, 10, 3, 1.1)); }
    return bag.flush(o.parent || world, 'Balloons', () => true); };
  // a painted sign board (text, colours) on its own; returns a Group (board w x h, centred, facing +Z)
  KIT.signBoard = (text, o = {}) => { const g = new THREE.Group(), w = o.w ?? 2.4, h = o.h ?? 0.8;
    const t = E.canvasTex(512, Math.round(512 * h / w), (c, W, Hh) => { c.fillStyle = o.bg || '#7a4a26'; c.fillRect(0, 0, W, Hh);
      for (let k = 0; k < 4; k++) { c.fillStyle = 'rgba(0,0,0,0.12)'; c.fillRect(0, Math.round(Hh * (k + 1) / 4) - 2, W, 3); }
      c.strokeStyle = o.rim || '#f4e2b8'; c.lineWidth = 10; c.strokeRect(14, 14, W - 28, Hh - 28);
      c.fillStyle = o.fg || '#fff1c8'; c.font = `bold ${Math.round(Hh * 0.52)}px DejaVu Sans, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.shadowColor = 'rgba(0,0,0,0.45)'; c.shadowOffsetY = 4; c.fillText(text, W / 2, Hh / 2 + 4); });
    const bag = Bag(); wood(bag, beamM, w + 0.16, h + 0.16, 0.12, tm(0, 0, -0.03), { r: 0.03, tone: 0.75 }); bag.flush(g, 'SignFrame');
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: t, roughness: 0.8 })); face.position.z = 0.035; face.receiveShadow = true; g.add(face); return g; };

  const plain = m => { const c = m.clone(); c.vertexColors = false; return c; };   // for plain geometry elsewhere (ST.mats)
  return { plankM: plain(plankM), beamM: plain(beamM), ropeM: plain(ropeM) };
}

// rope bridges (deck edge to deck edge), the storm deck, the platform dressing
export function buildTownBridges(E, ST) {
  const { THREE, PI, v3, SET, world, place } = E;
  const K = SET.kit, { T1 } = SET.T;
  // a small deck on the storm tree (y 50) where the homeStorm bridge lands (built first so the bridge ties onto it); the ladder
  // hatch in its south edge (SET.ladderStorm)
  K.deck(T1, -27, 27.5, 50, 9, 8, { name: 'StormDeck', gaps: [['E', -0.3, 0.3], ['S', -0.4, -0.1]], notch: [['S', -0.13, 0.03]] });
  // the two bridges leaving the porch edge (south side of HomeDeck) sit right under the hook lens (sets12 0, camera
  // (1.6, 63.6, 21.6)): no anchor posts at their home end (the ropes are lashed round the fascia), so nothing blocks the porch
  const HOOK = { anchor: 'none', lantern: false };
  SET.bridges = {
    homeSchool: K.bridge(v3(7.5, 62, 13.5), v3(27, 70, 1.5)),
    homeShop: K.bridge(v3(-7.5, 62, 13.5), v3(-32, 58, -8)),
    // r2 (collapse-rain part): homeStorm hangs from two stays off a lashing on T0's west side (y 76) at u 0.16 (out of the hook lens), so when the HomeDeck
    // falls (line 11) only its porch end tears off and hangs; the span the family stands / walks on (u >= 0.2) holds
    homeStorm: K.bridge(v3(-5, 62, 20), v3(-24.5, 50, 26.5), { sag: 1.6, endA: HOOK, stays: { T: SET.T.T0, y: 76, u: 0.16, th: -PI / 2 + 0.15 } }),
    // fit pass (docs/MODELS_12.md 11, announced): the school / shop ends moved along their deck's north edge: from (38, 70, -6.5) and
    // (-40, 58, -19) the bridges ran 1.1-1.4 u deep through the T2 / T3 trunks (the line passed 6.9 / 6.3 from the axis, r 7.5 / 6.5)
    schoolParty: K.bridge(v3(29, 70, -6.5), v3(12, 66, -31)),
    shopParty: K.bridge(v3(-33.6, 58, -19), v3(-1, 66, -38)),
    homeT5: K.bridge(v3(0, 62, 20), v3(46, 54, 37.5), { sag: 2.0, endA: HOOK }),
  };
  dressPlatforms(E, ST);
}

// the school / shop / party platforms dressed (bunting, signs, balloons, a banner); kept off the MAP spots and the bridge ends
function dressPlatforms(E, ST) {
  const { THREE, PI, v3, SET, world } = E;
  const K = SET.kit;
  const pole = (x, y, z, h = 3.4) => { const g = new THREE.Group(); world.add(g);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.09, h, 8), ST.mats.beamM); m.position.set(x, y + h / 2, z); m.castShadow = true; m.receiveShadow = true; g.add(m);
    const tip = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe8c040, roughness: 0.35, metalness: 0.4 })); tip.position.set(x, y + h + 0.06, z); g.add(tip); return v3(x, y + h - 0.12, z); };
  // SCHOOL (deck x 27..49, z -6.5..9.5, y 70): bunting across the front from two flag poles + a sign by the bridge end
  // fit pass: the two runs to the back go along the deck's W / E edges to two back poles (the old diagonals to one back pole at
  // (38, -6) went 0.77 deep through the school roof)
  { const a = pole(27.9, 70, 9.0, 4.3), b = pole(48.1, 70, 9.0, 4.3), m1 = pole(27.9, 70, -4.4, 4.3), m2 = pole(48.1, 70, -4.4, 4.3);
    K.bunting(a, b, { sag: 0.6, shift: 0 }); K.bunting(a.clone(), m1, { sag: 0.6, shift: 2 }); K.bunting(b.clone(), m2, { sag: 0.6, shift: 4 });
    const s = K.signBoard('SCHOOL', { w: 2.0, h: 0.62, bg: '#2f5f8a' }); s.position.set(28.4, 71.75, 4.6); s.rotation.y = PI / 2; world.add(s);
    for (const z of [3.85, 5.35]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.5, 0.12), ST.mats.beamM); p.position.set(28.3, 70.75, z); p.castShadow = true; world.add(p); } }
  // SHOP (deck x -48..-32, z -19..-5, y 58): bunting over the stall, a MARKET sign, a hanging lantern string of flags
  { const a = pole(-47.5, 58, -5.6, 4.3), b = pole(-32.5, 58, -5.6, 4.3), c = pole(-32.5, 58, -16.8, 4.0);
    K.bunting(a, b, { sag: 0.6, shift: 1 }); K.bunting(b.clone(), c.clone(), { sag: 0.5, shift: 3 });
    const s = K.signBoard('MARKET', { w: 2.1, h: 0.66, bg: '#8a2f2a' }); s.position.set(-32.75, 61.5, -11.2); s.rotation.y = PI / 2; world.add(s);
    for (const z of [-12.0, -10.4]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.5, 0.12), ST.mats.beamM); p.position.set(-32.7, 59.75, z); p.castShadow = true; world.add(p); } }
  // PARTY (deck x -1..17, z -45..-31, y 66): a PARTY banner between the banner poles, bunting, balloon clusters
  { const s = K.signBoard('PARTY!', { w: 3.2, h: 0.85, bg: '#d8406a', rim: '#ffe070' }); s.position.set(8, 69.7, -31.6); world.add(s);
    for (const x of [6.25, 9.75]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.6, 0.12), ST.mats.beamM); p.position.set(x, 67.8, -31.65); p.castShadow = true; world.add(p); }
    const a = pole(-0.5, 66, -44.4, 4.0), b = pole(16.5, 66, -44.4, 4.0), c = pole(2.6, 66, -31.6, 4.0), d = pole(13.4, 66, -31.6, 4.0);
    K.bunting(c, v3(6.25, 69.55, -31.65), { sag: 0.2, shift: 0, step: 0.5 }); K.bunting(v3(9.75, 69.55, -31.65), d, { sag: 0.2, shift: 3, step: 0.5 });
    K.bunting(a, c.clone(), { sag: 0.8, shift: 2 }); K.bunting(b, d.clone(), { sag: 0.8, shift: 5 });
    // fit pass: the balloons float clear above the bunting and drift in off the lantern string (at h 2.2-2.6 they sat in the flag
    // line, 0.3 through the flags / strings)
    // (the strings are tied ON the poles: the tie points were 0.3 / 0.7 off them, in the air)
    K.balloons(v3(2.6, 66.9, -31.7), { n: 5, seed: 1, h: 3.7, drift: v3(0, 0, -2.0) }); K.balloons(v3(13.4, 66.9, -31.7), { n: 5, seed: 4, h: 3.7, drift: v3(0, 0, -2.0) }); K.balloons(v3(16.45, 66.9, -44.35), { n: 4, seed: 7, h: 3.7, drift: v3(-0.45, 0, 0.45) }); }
}

export function buildStormLadder(E, ST) {
  const { v3, SET } = E;
  const K = SET.kit;
  // fit pass: 10.08 long (was 10.0): the knotted rope ends now rest on the storm branch (they hung 0.075 over it); the rungs
  // (every 0.55 from 0.4 down) and the top are unchanged
  SET.ladderStorm = K.ladder(v3(-26.5, 50, 31.4), 10.08, 0);
}
