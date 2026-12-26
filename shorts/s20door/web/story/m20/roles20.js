// s20 - THE FOUR ROLE BODIES on the R6 rig (web/story/m20/roles20.js). DESIGN part proof (docs/ASSETS.md "Role bodies"); the
// cast part turns this into the real dressing (cast19's paintBody for the shirts + the brick skin, per-frame reset of every joint
// scale it sets). Frame-agnostic: every offset is worked out from the avatar's own part boxes (no hard-coded joint frames).
//   SET.role20(id, kind, o) after S(id, ...) and BEFORE SET.groundFeet(id), every frame (pure; call SET.role20(id, null) to clear):
//     'brick'   red BRICK texture over torso / arms / legs (the head keeps its face; hair + hats stay). o.crack 0..1 (night 2: cracks).
//     'stilt'   green shirt + the legs stretched along their own long axis to o.leg (default 8.4 m = the hip at a 2-storey roof, 8.1).
//     'stretch' purple shirt + each arm replaced by a chain of 10 segments (sleeve purple / darker bands, the hand in skin) of
//               o.ext x the arm length (1 = normal, 6+ = across the square); o.extL / o.extR per arm.
//     'puff'    yellow shirt; the torso hidden and a BALL (o.ball x the torso height in diameter, default 2.5) in its place; the arms,
//               head and legs moved out onto the ball; floats o.float m (a bob is the shot's job).
export function roles20(E) {
  if (E.SET.role20 && E.SET.role20.cast20) return;   // (cast part) cast20.js already installed the role bodies (on top of this module): keep its wrapper
  const { THREE, CH, SET, v3 } = E;
  const PARTS = ['Torso', 'Left_Arm', 'Right_Arm', 'Left_Leg', 'Right_Leg'];
  const brickTex = (() => { const t = E.canvasTex(512, 512, (g, w, h) => {
    g.fillStyle = '#d9cbb4'; g.fillRect(0, 0, w, h);
    const rows = 16, bh = h / rows, bw = w / 6;
    for (let r = 0; r < rows; r++) for (let c = -1; c < 7; c++) { const x = c * bw + (r % 2) * bw / 2, s = Math.sin(r * 12.9 + c * 78.2) * 43758.5, f = s - Math.floor(s);
      g.fillStyle = `rgb(${150 + 50 * f | 0},${48 + 22 * f | 0},${34 + 14 * f | 0})`; g.fillRect(x + 3, r * bh + 3, bw - 6, bh - 6); } });
    t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 2); return t; })();
  const crackTex = (() => E.canvasTex(512, 512, (g, w, h) => { g.drawImage(brickTex.image, 0, 0); g.strokeStyle = '#1a0e0a'; g.lineWidth = 7;
    for (let k = 0; k < 6; k++) { let x = w * (0.1 + 0.16 * k), y = h * 0.05; g.beginPath(); g.moveTo(x, y); for (let i = 0; i < 9; i++) { x += (Math.sin(k * 9 + i * 3.7) * 0.5) * 60; y += h * 0.1; g.lineTo(x, y); } g.stroke(); } }))();
  const ST = {};   // per character: original materials + part info
  const info = id => { if (ST[id]) return ST[id]; const ch = CH[id]; const r = { mats: new Map(), parts: {}, extra: [] };
    ch.g.traverse(n => { if (n.isMesh) { const k = PARTS.find(s => n.name.endsWith('_' + s)); if (k && !r.parts[k]) { r.parts[k] = n; r.mats.set(n, n.material); } } });
    // the role skins are TWIN meshes (same geometry, own material) beside each part: cast19's per-frame applyDress re-sets every
    // body part's material.map (setMap), so swapping the part's material would be overwritten; the twin's name has no '_Part'
    // suffix, so the dressing never touches it. The original part is hidden by its own (per-character) material.visible.
    r.twin = {}; for (const k of PARTS) { const n = r.parts[k]; if (!n) continue; const t = new THREE.Mesh(n.geometry, MATS.brick); t.name = 'Role20' + k.replace('_', '');
      t.position.copy(n.position); t.quaternion.copy(n.quaternion); t.scale.copy(n.scale); t.castShadow = t.receiveShadow = true; t.visible = false; n.parent.add(t); r.twin[k] = t; r.extra.push(t); }
    r.joint = { Torso: ch.P.Torso, Left_Arm: ch.P.ArmL, Right_Arm: ch.P.ArmR, Left_Leg: ch.P.LegL, Right_Leg: ch.P.LegR, Head: ch.P.Head };
    // each part's box in its joint's local frame: the long axis + the far end (away from the pivot)
    ch.g.updateMatrixWorld(true);
    for (const k of PARTS) { const m = r.parts[k], J = r.joint[k]; if (!m || !J) continue;
      m.geometry.computeBoundingBox(); const bb = m.geometry.boundingBox.clone();
      const M = new THREE.Matrix4().copy(J.matrixWorld).invert().multiply(m.matrixWorld); bb.applyMatrix4(M);
      const sz = bb.getSize(v3()), ax = sz.x > sz.y && sz.x > sz.z ? 'x' : sz.y > sz.z ? 'y' : 'z';
      const far = Math.abs(bb.min[ax]) > Math.abs(bb.max[ax]) ? -1 : 1;
      const inner = ch.g.children[0], bi = m.geometry.boundingBox.clone().applyMatrix4(new THREE.Matrix4().copy(inner.matrixWorld).invert().multiply(m.matrixWorld));
      r[k] = { bb, sz, ax, far, len: sz[ax], szIn: bi.getSize(v3()).divideScalar(inner.scale.x) }; }
    return (ST[id] = r); };
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
  const MATS = { brick: mat(0xffffff, { map: brickTex, roughness: 0.92 }), brickC: mat(0xffffff, { map: crackTex, roughness: 0.92 }), stilt: mat(0x3dac52), stiltL: mat(0x1d6630, { roughness: 0.8 }), stretch: mat(0x8a4fd0),
    stretchD: mat(0x6a36a8), puff: mat(0xf4cf2a), skin: mat(0xf2c9a8) };
  const clear = id => { const r = ST[id]; if (!r) return; for (const [m] of r.mats) { m.material.visible = true; m.visible = true; }
    for (const k of Object.keys(r.joint)) { const J = r.joint[k]; if (J) J.scale.set(1, 1, 1); }
    for (const x of r.extra) x.visible = false; };
  const chain = (r, k, n) => { r.chains = r.chains || {}; if (r.chains[k]) return r.chains[k];
    const A = r[k], J = r.joint[k], grp = new THREE.Group(); grp.name = 'Stretch_' + k; J.add(grp); r.extra.push(grp);
    const w = Math.min(...['x', 'y', 'z'].filter(a => a !== A.ax).map(a => A.sz[a]));
    const segs = []; for (let i = 0; i < n; i++) { const last = i === n - 1;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), last ? MATS.skin : (i % 2 ? MATS.stretchD : MATS.stretch)); m.castShadow = true; grp.add(m); segs.push(m); }
    return (r.chains[k] = { grp, segs, w }); };
  SET.role20 = (id, kind, o = {}) => { const ch = CH[id]; if (!ch) return; const r = info(id); clear(id); if (!kind) return;
    const set = (k, m) => { const n = r.parts[k], t = r.twin[k]; if (!n || !t) return; n.material.visible = false; t.material = m; t.visible = true; };
    const hide = k => { const n = r.parts[k]; if (n) n.material.visible = false; };
    if (kind === 'brick') { for (const k of PARTS) set(k, o.crack ? MATS.brickC : MATS.brick); return; }
    if (kind === 'stilt') { for (const k of PARTS) set(k, k.endsWith('Leg') ? MATS.stiltL : MATS.stilt);
      for (const k of ['Left_Leg', 'Right_Leg']) { const A = r[k], J = r.joint[k]; if (!A || !J) continue;
        const legW = A.len * ch.g.children[0].scale.x;  // the leg length in world units (the inner rig is scaled)
        const kk = (o.leg || 8.4) / Math.max(0.1, legW); J.scale[A.ax] = kk;
        // (review 2) an A-stance: each leg rolled out o.spread rad (default 0.035: a ~0.6 m gap at the feet of an 8.4 m leg) so the
        // two stretched legs read as TWO legs, not one green pole. Applied once per frame (a second role20 call in the same frame
        // with the joint untouched since is skipped).
        const sp = o.spread ?? 0.035, ud = J.userData; if (sp && !(ud.spr20 && ud.spr20.T === E.T && ud.spr20.q.equals(J.quaternion))) {
          ch.g.updateMatrixWorld(true); const right = v3(1, 0, 0).applyQuaternion(ch.g.quaternion), side = Math.sign(J.getWorldPosition(v3()).sub(ch.P.Torso.getWorldPosition(v3())).dot(right)) || (k === 'Left_Leg' ? -1 : 1);
          const ax = v3(0, -1, 0).cross(right.multiplyScalar(side)).normalize(); const pq = J.parent.getWorldQuaternion(new THREE.Quaternion()).invert(); ax.applyQuaternion(pq);
          J.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(ax, sp)); ud.spr20 = { T: E.T, q: J.quaternion.clone() }; } } return; }
    if (kind === 'stretch') { set('Torso', MATS.stretch);
      for (const k of ['Left_Arm', 'Right_Arm']) { const A = r[k]; if (!A) continue; hide(k);
        const ext = (k === 'Left_Arm' ? o.extL : o.extR) ?? o.ext ?? 1, n = 10, c = chain(r, k, n); c.grp.visible = true;
        const L = A.len * ext, start = A.far > 0 ? A.bb.min[A.ax] : A.bb.max[A.ax], dir = A.far, sl = L / n;
        const ctr = A.bb.getCenter(v3());
        c.segs.forEach((m, i) => { const s = [c.w * (i === n - 1 ? 1.0 : 0.82), c.w * (i === n - 1 ? 1.0 : 0.82), c.w * (i === n - 1 ? 1.0 : 0.82)];
          const isAx = { x: 0, y: 1, z: 2 }[A.ax]; s[isAx] = i === n - 1 ? Math.min(sl, c.w * 1.2) : sl * 0.96;
          m.scale.set(...s); m.position.copy(ctr); m.position[A.ax] = start + dir * (sl * (i + 0.5)); }); } return; }
    if (kind === 'puff') { set('Torso', MATS.puff); set('Left_Arm', MATS.puff); set('Right_Arm', MATS.puff);
      const T = r.Torso; if (!T) return; hide('Torso'); r.twin.Torso.visible = false;
      if (!r.ball) { r.ball = new THREE.Mesh(new THREE.SphereGeometry(0.5, 32, 20), MATS.puff); r.ball.castShadow = true; r.ball.name = 'PuffBall'; r.joint.Torso.add(r.ball); r.extra.push(r.ball); }
      const D = (o.ball || 2.5) * T.sz.y, ctr = T.bb.getCenter(v3()); r.ball.visible = true; r.ball.scale.setScalar(D); r.ball.position.copy(ctr);
      // move the arms / head / legs out onto the ball (offsets in the character's own frame, converted into each joint's parent)
      const g = ch.g, sc = g.children[0].scale.x; g.updateMatrixWorld(true);
      const shift = (J, dx, dy) => { if (!J) return; const w0 = J.getWorldPosition(v3()), off = v3(dx, dy, 0).applyQuaternion(g.quaternion).multiplyScalar(sc);
        const w1 = w0.clone().add(off); J.parent.updateMatrixWorld(true); J.position.copy(J.parent.worldToLocal(w1)); };
      const R = D / 2, hy = T.sz.y / 2, hx = T.sz.x / 2;
      shift(r.joint.Left_Arm, -(R - hx) * 0.9, 0); shift(r.joint.Right_Arm, (R - hx) * 0.9, 0);
      shift(r.joint.Head, 0, R - hy); shift(r.joint.Left_Leg, -0.15, -(R - hy) * 0.8); shift(r.joint.Right_Leg, 0.15, -(R - hy) * 0.8);
      if (o.float) g.position.y += o.float; return; }
  };
}
