// s24 CAST PROOF views (web/test/cast24t.js installs them; a dev page re-imports this file to swap them without a reboot).
// Every view: run(t) poses the cast at local line time t (the second argument of a shot function = seconds into the line);
// P() / L() = the lens (called after run, so they can frame what run() posed). rep(k, v) logs a measurement once per key set.
export function views24(C) {
  const { THREE, v3, PI, SET, CH, tn, T24, RAM, gh24, f3, rep } = C;
  const Z = 152, at = (x, dz = 0) => tn(x, 0, Z + dz);
  const pos = id => CH[id].g.position.clone();
  const head = id => CH[id].P.HeadMesh.getWorldPosition(v3());
  // a lens round a subject point: azimuth az (0 = from the north -z, PI/2 = from the east +x), elevation el, distance d
  const orbit = (c, az, el, d) => c.clone().add(v3(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el)).multiplyScalar(d));
  const mid = ids => { const c = v3(); ids.forEach(id => c.add(CH[id].P.Torso.getWorldPosition(v3()))); return c.multiplyScalar(1 / ids.length); };
  const ray = new THREE.Raycaster();
  const hit = (root, P0, dir, far = 60) => { ray.set(P0, dir.clone().normalize()); ray.far = far; const h = ray.intersectObject(root, true).filter(x => x.object.visible && x.object.isMesh)[0]; if (!h) return null;
    const n = h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : dir.clone().negate(); if (n.dot(dir) > 0) n.negate(); return { p: h.point.clone(), n }; };
  const doorPt = (x, y, o = {}) => { SET.door24({ open: 0, ...o }); return hit(T24.door.disc, tn(x, y, 168), v3(0, 0, 1)); };
  const ramSeat = dz => { const b = RAM.box(), c = b.getCenter(v3()); let best = null; for (const ddz of [-0.5, 0, 0.5]) for (const dx of [-0.45, 0, 0.45]) { const h = hit(RAM.root, v3(c.x + dx, b.max.y + 3, c.z + dz + ddz), v3(0, -1, 0)); if (h && (!best || h.p.y > best.p.y)) best = h; }
    if (best) { best.p.x = c.x; best.p.z = c.z + dz; best.n = v3(0, 1, 0); } return best; };   // the highest wool over a 1 m patch on the spine (the rider rests ON the top lumps)
  // the bank's steps + platform + floor are NOT in SET.gy yet (world part; measured 0.02 at z 174-180): a raycast floor over the bank group
  const bankG = T24.door.piv.parent, dn = v3(0, -1, 0);
  const rayB = new THREE.Raycaster(); rayB.far = 3.0;
  // (review 2) gyB's first up-face under 2.6 m was not always the floor (on the steps at z 172.6 it returned 0.9 where the tread is
  // 0.6: Daniel floated 0.28 m through the shove): every view now grounds on cast24's SET.gyRay24 (the director's ground too)
  const gyB = (x, z) => SET.gyRay24(x, z);
  const gyB0 = (x, z) => { const y0 = SET.gy(x, z); rayB.set(v3(x, tn(0, 0, 0).y + 2.6, z), dn); for (const h of rayB.intersectObject(bankG, true)) { if (!h.object.visible || !h.face) continue; { let q = h.object, mv = false; for (; q; q = q.parent) if (/Door24|Awning24/i.test(q.name || '')) { mv = true; break; } if (mv) continue; }   // (review 2) never stand on the moving door (Dad was grounded on its rim, 1.37 m up)
      const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (n.y > 0.2) return Math.max(h.p ? h.p.y : h.point.y, y0); } return y0; };   // only UP-facing faces below 2.6 m (the steps, the platform, the floor)
  // TEST ONLY: the town's SET.gy lacks the bank steps and sits ~7 cm under the street cobbles: this page grounds everyone on the
  // raycast top of the world (cast24 SET.gyRay24). The director must pass { gy: SET.gyRay24 } (or the world fixes SET.gy)
  if (!SET.gy._base) { const g0 = SET.gy; SET.gy = Object.assign((x, z) => SET.gyRay24(x, z), { _base: g0 }); }
  const topAt = P => { const y = SET.gyRay24(P.x, P.z, P.y + 0.6); return P.clone().setY(y); };
  const LINE_A = ['platt', 'dad', 'mom', 'dan', 'mia'], LINE_B = ['half', 'dove', 'dan', 'mia'];
  const row = (ids, t, ry, gap = 2.3) => ids.forEach((id, i) => SET.stand24(id, at(((ids.length - 1) / 2 - i) * gap * (ry ? -1 : 1)), ry, t + 0.37 * i, 'calm', id === 'mia' ? {} : {}));
  const lineLens = (ids, back) => ({ fov: 50, P: () => { const c = mid(ids); c.y = tn(0, 0, 0).y + 1.45; return c.add(v3(0, 0.15, -19.5)); }, L: () => { const c = mid(ids); c.y = tn(0, 0, 0).y + 1.25; return c; } });
  const views = {
    // ---- lineups: A = Platt, Dad, Mom, Daniel, Mia; B = the half-haircut man, Mrs. Dove, Daniel, Mia (front dusk / day / back)
    0: { look: 'fdusk', wide: 14, ...lineLens(LINE_A), run(t) { row(LINE_A, t, 0); SET.phones24(true); SET.rag24('platt', 'ArmR'); } },
    1: { look: 'fdusk', wide: 14, ...lineLens(LINE_B), run(t) { row(LINE_B, t, 0); SET.phones24(true); SET.book24('mia', { arm: 'ArmR' }); } },
    2: { look: 'fdusk', wide: 14, ...lineLens(LINE_A), run(t) { row(LINE_A, t, PI); SET.phones24(true); } },
    26: { look: 'fday', wide: 14, ...lineLens(LINE_A), run(t) { row(LINE_A, t, 0); } },
    27: { look: 'fdusk', wide: 14, ...lineLens(LINE_B), run(t) { row(LINE_B, t, PI); } },
    // ---- heads: Platt (comb-over, buds, tie), the half haircut (his left = shaved, his right = hair), Mia's headphones, Mrs. Dove
    3: { look: 'fdusk', wide: 8, fov: 35, P: () => orbit(head('platt'), 0.55, 0.12, 2.6).add(v3(0, -0.35, 0)), L: () => head('platt').add(v3(0, -0.4, 0)), run(t) { SET.stand24('platt', at(0), 0, t, 'bored'); } },
    4: { look: 'fdusk', wide: 8, fov: 35, P: () => orbit(head('half'), -0.8, 0.1, 2.4), L: () => head('half').add(v3(0, -0.3, 0)), run(t) { SET.stand24('half', at(0), 0, t, 'scared'); } },
    7: { look: 'fdusk', wide: 8, fov: 35, P: () => orbit(head('half'), 0.8, 0.1, 2.4), L: () => head('half').add(v3(0, -0.3, 0)), run(t) { SET.stand24('half', at(0), 0, t, 'scared'); } },
    5: { look: 'fdusk', wide: 8, fov: 35, P: () => orbit(head('mia'), 0.6, 0.15, 2.0), L: () => head('mia').add(v3(0, -0.15, 0)), run(t) { SET.stand24('mia', at(0), 0, t, 'happy'); SET.phones24(true); } },
    6: { look: 'fdusk', wide: 8, fov: 35, P: () => orbit(head('dove'), -0.5, 0.1, 2.4), L: () => head('dove').add(v3(0, -0.35, 0)), run(t) { SET.stand24('dove', at(0), 0, t, 'scared'); } },
    // ---- 8 THE CROWD running downhill (0, 16-17): flailing townsfolk + the half-haircut man on the grade
    8: { look: 'fdusk', wide: 30, fov: 50, P: () => orbit(mid(['v7', 'half']), PI - 0.6, 0.1, 12), L: () => mid(['v7', 'half']), run(t) {
        const ids = ['v3', 'v7', 'v12', 'k2', 't2', 'half', 'b3']; ids.forEach((id, k) => { if (!CH[id]) return; SET.run24(id, tn(-4 + (k % 4) * 2.3, 0, 48 + (k >> 2) * 3.2 + (k % 2) * 1.1), PI, t, { arms: k % 3 ? 'flail' : null, speed: 3.4 + 0.2 * (k % 3), look: k === 1 ? 0.6 : 0 }); }); } },
    9: { look: 'fdusk', wide: 12, fov: 40, P: () => orbit(pos('half').add(v3(0, 1.3, 0)), PI - 0.5, 0.08, 5.5), L: () => pos('half').add(v3(0, 1.2, 0)), run(t) { SET.run24('half', tn(0, 0, 55), PI, t, { arms: 'flail' }); } },
    // ---- 10 HAND IN HAND downhill (17-19): Mia on Daniel's left (screen right from the side lens), her book in her free hand
    10: { look: 'fdusk', wide: 14, fov: 42, P: () => orbit(mid(['dan', 'mia']), PI - 0.9, 0.1, 6.5), L: () => mid(['dan', 'mia']), run(t) {
        const r = SET.runHand24('dan', 'mia', tn(0, 0, 40), PI, t, { side: -1 }); SET.book24('mia', { arm: 'ArmL' }); rep('hand', r.gap); } },
    // ---- 11 THE TRIP + the yank (20): she trips at 1.0 s, he yanks her up from 1.7 s; the book flies off at the trip
    11: { look: 'fdusk', wide: 14, fov: 45, P: () => orbit(mid(['dan', 'mia']), PI - 1.2, 0.12, 7), L: () => mid(['dan', 'mia']), run(t) {
        const r = SET.tripYank24('dan', 'mia', tn(0, 0, 40), PI, t, 1.0, 1.7, { side: -1 }); rep('trip', [r.gap, +(r.k || 0).toFixed(2)]);
        if (t < 1.0) SET.book24('mia', { arm: 'ArmL' }); } },
    // ---- 12 MRS. DOVE's sprint (0, 34): looking back, the bags let go at 1.4 s
    12: { look: 'fdusk', wide: 18, fov: 45, P: () => orbit(pos('dove').add(v3(0, 1.2, 1.5)), PI - 0.9, 0.1, 8), L: () => pos('dove').add(v3(0, 1.0, 1.0)), run(t) { const r = SET.doveSprint24('dove', tn(0, 0, 58), PI, t, { drop: 1.4 }); rep('bags', r.bags.length); } },
    // ---- 13 HOOKED + FLIPPED onto the Ram (1): over 0.9 s from 0.8 s; 14 RIDING (1, 7): gripping the wool, then the banana up
    13: { look: 'fdusk', wide: 30, fov: 55, P: () => tn(20, 8.0, 158), L: () => tn(0, 7.0, 155.5), run(t) { RAM.pose({ p: tn(0, 0, 150), ry: PI, ...RAM.stand() });
        const S = ramSeat(-1.0); if (!S) { rep('noSeat', 1); return; } const A = tn(0, 2.4, 163.0); SET.flip24('dove', A, S.p, PI, Math.min(1, Math.max(0, (t - 0.8) / 2.6)), t, { n: S.n }); rep('seat', [f3(S.p), f3(S.n)]); } },
    14: { look: 'fdusk', wide: 30, fov: 40, P: () => tn(-9.5, 11.5, 143.5), L: () => pos('dove').add(v3(0, 0.8, 0)), run(t) { RAM.pose({ p: tn(0, 0, 150), ry: PI, ...RAM.stand() });
        const S = ramSeat(-1.0); if (!S) return; SET.ride24('dove', S.p, PI, t, { n: S.n, banana: t > 2, bob: 0.06 * Math.abs(Math.sin(t * 5)) }); } },
    // ---- 15 ON THE LEDGE eating the banana (35)
    15: { look: 'fday', wide: 20, fov: 38, P: () => orbit(pos('dove').add(v3(0, 0.9, 0)), -PI * 0.8 - 1.2, 0.12, 4.6), L: () => pos('dove').add(v3(0, 0.8, 0)), run(t) {
        const top = T24._sit15 || (T24._sit15 = (() => { const c0 = T24.ledge.position.clone().setY(T24.ledgeTop); let best = c0, bs = -1;   // (review 2) a spot where the whole seat is ON the ledge top (the ledge GLB has holes / a lower slab near its origin)
          for (let dx = -3; dx <= 3; dx += 0.5) for (let dz = -3; dz <= 3; dz += 0.5) { const c = c0.clone().add(v3(dx, 0, dz)); let ok = 0; for (const ox of [-0.9, 0, 0.9]) for (const oz of [-0.9, 0, 0.9]) { const y = SET.gyRay24(c.x + ox, c.z + oz, c.y + 1.4); if (Math.abs(y - c0.y) < 0.015) ok++; } const sc = ok * 10 - Math.hypot(dx, dz); if (sc > bs) { bs = sc; best = c; } }
          return best; })()); SET.ledgeSit24('dove', top, PI * 0.8, t); rep('ledge', [T24.ledgeTop, +top.y.toFixed(3)]); } },
    // ---- 16 PLATT WIPING THE DOOR (6); 18 PAINTING IT BROWN (36)
    16: { look: 'fdusk', wide: 12, fov: 45, P: () => tn(-4.0, 3.3, 172.4), L: () => tn(-0.9, 2.8, 175.4), run(t) { const D = doorPt(-0.6, 3.0); if (!D) { rep('noDoor', 1); return; }
        rep('gy', [170, 172, 174, 175.8, 178, 180].map(z => +(gyB(tn(0, 0, z).x, tn(0, 0, z).z) - tn(0, 0, 0).y).toFixed(2)), f3(D.p), f3(D.n));
        const r = SET.wipe24('platt', { c: D.p, n: D.n }, t, { gy: gyB }); rep('wipeErr', r.err); } },
    18: { look: 'fdusk', wide: 12, fov: 45, P: () => tn(-4.0, 3.3, 172.2), L: () => tn(-1.0, 2.8, 175.4), run(t) { const D = doorPt(-0.8, 2.75, { paint: 0.6 }); if (!D) return;
        const r = SET.paint24('platt', { c: D.p, n: D.n }, t, { gy: gyB }); rep('paintErr', r.err); } },
    // ---- 17 PLATT TURNING THE WHEEL (21) from inside
    17: { look: 'fdusk', wide: 12, fov: 50, P: () => tn(3.2, 3.9, 182.0), L: () => tn(0, 3.5, 177.6), run(t) { const ang = 0.6 * t; const D = SET.door24({ open: 0.05, wheel: ang });
        const c = D.wheel.getWorldPosition(v3()), n = v3(0, 0, 1).transformDirection(D.wheel.matrixWorld); if (n.z < 0) n.negate();
        const r = SET.wheel24('platt', { c, n, r: 1.15 }, ang, t, { gy: gyB }); rep('wheel', [r.errL, r.errR, f3(c), r.p, r.dbg]); } },
    // ---- 19 THE GAP (21-22): Dad's arm through the gap from inside, Mom looking round behind him
    19: { look: 'fdusk', wide: 14, fov: 50, P: () => tn(-6.4, 3.0, 170.0), L: () => tn(-2.8, 3.0, 175.6), run(t) { const D = SET.door24({ open: 0.055, refl: 0.3 });
        const yy = -1.2, edge = D.disc.localToWorld(v3(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), yy, 0)), fr = tn(-3.0 * Math.sqrt(1 - (yy / 3) ** 2), 4.3 + yy, 176); const G = edge.clone().lerp(fr, 0.5); G.z = Math.max(G.z, tn(0, 0, 175.9).z);   // (review 2) the gap where it crosses the frame plane (mid-wedge it lay 0.65 m outside: out of his reach from inside)
        const r = SET.gapArm24('dad', G, v3(0, 0, -1), t, { depth: 0.2, gy: gyB, wall: { p: tn(0, 0, 176.35), n: v3(0, 0, 1) } }); SET.lookAround24('mom', tn(-4.6, 0, 179.4), PI, t, { gy: gyB }); rep('gap', [r.err, r.dbg, f3(G), f3(edge), f3(fr)]); } },
    // ---- 20 a HAULER on the door edge (21)
    20: { look: 'fdusk', wide: 14, fov: 50, P: () => tn(-9.5, 3.4, 168.0), L: () => pos('v3').add(v3(0, 1.4, 0)), run(t) { const D = SET.door24({ open: 0.3 });
        const a = D.disc.localToWorld(v3(-2.2, -1.9, -0.05)), b = D.disc.localToWorld(v3(-1.7, -2.4, -0.05)); const nIn = D.disc.localToWorld(v3(0, 0, -1)).sub(D.disc.localToWorld(v3(0, 0, 0))).normalize(); const r = SET.haul24('v3', a, b, t, { dir: nIn, gy: gyB }); rep('nIn', f3(nIn)); rep('haul', [r.errL, r.errR, f3(CH.v3.g.position), +CH.v3.g.rotation.y.toFixed(2), f3(a), f3(b)]); } },
    // ---- 21 THE LIBRARY (13-14): Mia in the nook (phones, book, legs swinging), Daniel banging on the glass; phones off from 2.0 s
    21: { look: 'fdusk', wide: 14, fov: 50, P: () => orbit(mid(['dan', 'mia']), 0.2, 0.1, 5.0), L: () => mid(['dan', 'mia']), run(t) { const n = T24.nook;
        const seat = n.grp.localToWorld(n.local.clone()); const nOut = n.grp.localToWorld(n.local.clone().setZ(0)).sub(n.grp.localToWorld(n.local.clone().setZ(1))).normalize();
        const ryM = Math.atan2(nOut.x, nOut.z) + 0.25; SET.nook24('mia', seat, ryM, t, { phones: t < 2.0 });
        if (t >= 2.0) SET.phonesOff24('mia', t, 2.0); else SET.phones24(true);
        const gp = n.grp.localToWorld(n.local.clone().setZ(0.06)); gp.y = SET.gy(gp.x, gp.z) + 1.5;
        const r = SET.bang24('dan', { c: gp, n: nOut }, t); rep('bang', [r.gapL, r.gapR, f3(seat), f3(nOut)]); } },
    // ---- 22 MIA GLARING (11) + Daniel decided (30); 25 PANTING (23)
    22: { look: 'fdusk', wide: 10, fov: 40, P: () => orbit(mid(['dan', 'mia']), 0.15, 0.08, 5.5), L: () => mid(['dan', 'mia']), run(t) { SET.glare24('mia', at(0.8), 0.3, t); SET.stand24('dan', at(-0.8), -0.3, t, 'decided', { fists: true }); } },
    25: { look: 'fdusk', wide: 10, fov: 40, P: () => orbit(mid(['dan', 'mia']), 0.15, 0.08, 5.5), L: () => mid(['dan', 'mia']), run(t) { SET.stand24('mia', at(0.85), 0.2, t, 'pant', { pant: true }); SET.stand24('dan', at(-0.85), -0.2, t, 'scared', { pant: true }); } },
    // ---- 23 THE SHOVE (31): Daniel shoves Mia into the alley onto the boxes (0.8 s); 28 THE JUMP for the rope (0.6 s)
    23: { look: 'fdusk', wide: 16, fov: 60, P: () => tn(10.4, 3.0, 165.4), L: () => tn(10.0, 1.3, 173.3), run(t) { SET.awning24(0);
        const bt = T24.boxTop(), top = bt.clone().setY(SET.gyRay24(bt.x, bt.z, bt.y + 0.3)), P0 = tn(8.4, 0, 172.6);   // (review 2) the crate top the ray finds (boxTop() sits 0.07 over it: she lay 0.18 in the air) SET.tumble24('mia', P0, -PI / 2, top, t, 0.8, { head: v3(0, 0, 1), gy: gyB });
        const shv = () => { const r = SET.shove24('dan', 'mia', Math.min(t, 1.8), 0.8, { gy: gyB, dir: v3(1, 0, 0), herAt: tt => SET.tumble24('mia', P0, -PI / 2, top, tt < 1.79 ? tt : t, 0.8, { head: v3(0, 0, 1), gy: gyB }) }); rep('shove', [r.errL, r.errR]); };
        const std = () => SET.stand24('dan', tn(7.0, 0, 172.6), -PI / 2, t, 'brave', { gy: gyB });
        if (t < 1.8) shv(); else if (t < 2.6) SET.mix22('dan', (q => q * q * (3 - 2 * q))((t - 1.8) / 0.8), shv, std); else std(); } },   // (review 2) eased out of the shove (it was a one-frame switch)
    28: { look: 'fdusk', wide: 16, fov: 50, P: () => tn(-0.5, 3.2, 166.5), L: () => tn(-4.0, 3.2, 173.6), run(t) { SET.awning24(0);
        const lt0 = T24.latch.getWorldPosition(v3()), tip = SET.awning24(0).tip; const rp = lt0.clone().add(v3(0.15, 0.25, -0.12)).lerp(tip, 0.01);
        const r = SET.jumpYank24('dan', tn(-4.0, 0, 173.5), 0.0, rp, t, 0.6, { gy: gyB }); rep('jump', [r.H, f3(rp)]); } },
    30: { look: 'fdusk', wide: 14, fov: 50, P: () => tn(-5.5, 3.4, 171.3), L: () => tn(-2.9, 3.0, 175.8), run(t) { views[19].run(t); } },
    31: { look: 'fdusk', wide: 14, fov: 50, P: () => orbit(mid(['dan']), 0.95, 0.12, 4.6), L: () => mid(['dan']).add(v3(0, 0.2, 0)), run(t) { views[21].run(t); } },
    32: { look: 'fdusk', wide: 14, fov: 50, P: () => tn(-3.2, 9.0, 172.0), L: () => tn(-2.9, 2.6, 176.0), run(t) { views[19].run(t); } },
    29: { look: 'fdusk', wide: 14, fov: 50, P: () => tn(-3.2, 3.4, 187.0), L: () => tn(-3.6, 2.4, 177.2), run(t) { views[19].run(t); } },
    // ---- 24 COWERING under the canvas (32-33): between the dropped canvas and the door
    24: { look: 'fdusk', wide: 12, fov: 55, P: () => tn(-4.6, 2.3, 175.1), L: () => CH.dan.P.Torso.getWorldPosition(v3()), run(t) { SET.awning24(1); SET.door24({ open: 0 });
        const p = tn(-0.6, 0, 175.2), D = doorPt(-0.6, 2.2); const a = 0.19, cv = { p: tn(0, 8.6, 175.7), n: v3(0, -Math.sin(a), Math.cos(a)), clr: 0.06 };
        const r = SET.cower24('dan', p, 0, t, { gy: gyB, planes: [cv, { p: D ? D.p : tn(0, 0, 175.9), n: v3(0, 0, -1), clr: 0.05 }] }); const y0 = gyB(p.x, p.z); rep('cower', [+(r.top - y0).toFixed(2), +(y0 - tn(0, 0, 0).y).toFixed(2), r.mins, f3(CH.dan.P.Torso.getWorldPosition(v3())), f3(pos('dan')), D ? f3(D.p) : null, [0.3, 0.8, 1.2].map(h => { const y = y0 + h; return +((D ? D.p.z : 0) - (cv.p.z + Math.tan(a) * (y - cv.p.y))).toFixed(2); }), (() => { const b = new THREE.Box3().setFromObject(CH.dan.g); return [f3(b.min), f3(b.max)]; })()]); } },
  };
  return views;
}
