// s21 DESIGN PROOF (docs/STAGING.md "3. Design proof"): builds the design block-in (m21/street21.js: Main Street, the two Leaners
// with the notch rig, the poles, the backyard swing set, the locked meter camera; sets.js untouched apart from the stub being hidden
// here) and replaces lines 0..N with fixed test lenses. Run:
//   TEST=design21 STILLS=<dir> SHOTS=0,1,2,3,4,5,6,7,8,9,10,11 FRAC=0.5 node src/render.js stills 540 960
//   (a) 0 the hook-style wide: low in Main Street looking WEST up at king a at 25, the poles converging into his robe, pushers
//       1 the drone side wide (line 2): both kings at 25, the whole street, every pole
//   (b) 2..6 THE LOCKED METER SHOT at 25 / 30 / 35 / 40 / 50 (the same lens every time: MAP.MeterP / MeterL, fov 85)
//   (c) 7 the backyard swing set at notch one: king a's left little fingertip (TipL3) detached + falling onto it (block-out)
//   (d) 8 THE MEET from the south: the stone A-frame over the town   9 the red book open face-down on the kitchen table (same angle)
//      10 king b's face + crown close at 25 (the marble, the closed eyes) 11 the robe scrape at notch two: the end houses + robe a
import { street21, LAYOUT21, X0 } from '../story/m21/street21.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH, world } = E;
  // hide the setup STUB set (stub_* meshes + the place()d stub props near the origin)
  world.traverse(n => { if (/^stub_/.test(n.name)) n.visible = false; });
  for (const c of [...world.children]) { if (c.isGroup || c.type === 'Object3D') { const p = c.position; if (Math.abs(p.x) < 95 && Math.abs(p.z) < 95 && Math.abs(p.y) < 2 && !/Main21/.test(c.name) && !c.userData.isChar) { if (!Object.values(CH).some(ch => ch.g === c)) c.visible = false; } } }
  street21(E, {});
  if (SET.desatWorld) SET.desatWorld();
  const mn = SET.mn, MAP = SET.MAP, LOG = {};
  // a kitchen table at a test spot for the book (9): world (0, 0, -1400)
  const KT = v3(0, 0, -1400);
  { const tb = E.G.bt2_kitchen_table ? E.place('bt2_kitchen_table', KT, 0, 1) : null;
    const fl = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), new THREE.MeshStandardMaterial({ map: E.tex('../textures/concrete_col.jpg', 3, 3), color: 0xc8b49a, roughness: 0.8 }));
    fl.rotation.x = -PI / 2; fl.position.copy(KT); world.add(fl);
    let top = 0.8; if (tb) { tb.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(tb); top = b.max.y - KT.y; }
    const bk = E.place('t21_book_red', KT.clone().add(v3(0, top, 0)), 0, 1, null, { shadow: true }); SET.book21 = bk; MAP.BookTop = top; }
  const face = (p, P) => Math.atan2(P.x - p.x, P.z - p.z) + PI;
  const shadowWide = r => { const c = E.sun.shadow.camera; Object.assign(c, { left: -r, right: r, top: r, bottom: -r, near: 1, far: Math.max(170, 4 * r) }); c.updateProjectionMatrix(); E.sun.shadow.needsUpdate = true; };
  // pushers on the poles: beside the pole (lateral 0.43 to its side surface), facing 35 deg in toward it, both hands ON it
  const pusher = (id, pole, along, side, t, o = {}) => { if (!CH[id]) return null;
    const d = pole.C.clone().sub(pole.B).normalize(), hz = v3(d.x, 0, d.z).normalize(), lat = v3(-hz.z, 0, hz.x).multiplyScalar(side);
    const A = mn(0, 0, 0).add(pole.B).addScaledVector(d, along);             // the axis point (world)
    const grip = A.clone().addScaledVector(lat, 0.45);
    const f = hz.clone().applyAxisAngle(v3(0, 1, 0), side * 0.6);
    const r = SET.pushBar(id, grip, f, t, { axis: d, spread: 0.7, face: o.face || 'worried', lean: 0.36, gy: SET.gy });
    return r; };
  const atPole = key => SET.lots21[key] && SET.lots21[key].pole;
  const meter = { look: 'fdusk', P: MAP.MeterP, L: MAP.MeterL, fov: LAYOUT21.meter.fov };
  const views = {
    0: { look: 'fdusk', th: 25, P: mn(-12, 1.7, 3.2), L: mn(-60, 34, -3), wide: 140, run(t) {
        const p1 = atPole('FAMILY'), p2 = atPole('SCHOOL'), p3 = atPole('BARBER'), p4 = atPole('house_-40.5_1');
        if (p1) { pusher('dad', p1, 1.6, -1, t, { face: 'worried' }); pusher('dan', p1, 3.0, 1, t + 0.4, { face: 'worried' }); }
        if (p2) { pusher('v3', p2, 1.6, 1, t + 0.2); pusher('v4', p2, 3.0, -1, t + 0.7); }
        if (p3) { pusher('v5', p3, 1.6, -1, t + 0.3); pusher('v6', p3, 3.0, 1, t + 0.9); }
        if (p4) { pusher('v7', p4, 1.6, 1, t + 0.5); pusher('mom', p4, 3.0, -1, t + 1.1); } } },
    1: { look: 'fdusk', th: 25, P: mn(4, 62, 128), L: mn(0, 28, -6), wide: 170, run(t) {} },
    2: { ...meter, th: 25 }, 3: { ...meter, th: 30 }, 4: { ...meter, th: 35 }, 5: { ...meter, th: 40 }, 6: { ...meter, th: 50 },
    7: { look: 'fnight', th: 30, P: mn(-58.4, 1.8, -31.6), L: mn(-48.5, 6.5, -21.0), wide: 40, run(t) {
        if (SET.swing21) SET.swing21.visible = true;
        // the fingertip block-out: king a's TipL3 lifted off the hand and set 2.2 m over the swing beam (mid-fall at notch one)
        const k = SET.kings.a, tip = k.nodes.TipL3; if (tip) { tip.updateMatrixWorld(true); const wp = tip.getWorldPosition(v3()), wq = tip.getWorldQuaternion(new THREE.Quaternion());
          LOG.tip = wp.clone().sub(mn(0, 0, 0)); world.attach(tip);
          tip.position.copy(mn(LOG.tip.x, 5.55, LOG.tip.z)); tip.quaternion.copy(wq); tip.rotateX(0.5); } } },
    8: { look: 'fdusk', th: 50, P: mn(3, 22, 150), L: mn(0, 30, 0), wide: 180, run(t) {} },
    9: { look: 'froom', th: 25, P: KT.clone().add(v3(0.02, MAP.BookTop + 0.06, 0.5)), L: KT.clone().add(v3(0, MAP.BookTop + 0.07, 0)), fov: 40, run(t) {} },
    12: { look: 'fdusk', th: 25, P: mn(-35.5, 3.0, -4.6), L: mn(-38.6, 3.6, -9.0), wide: 30, run(t) { const p1 = atPole('FAMILY'); if (p1) { pusher('dad', p1, 1.3, -1, t, { face: 'worried' }); } } },
    14: { look: 'fdusk', th: 50, P: mn(0, 52, 34), L: mn(0, 56, 0), fov: 40, wide: 60, run(t) {} },
    13: { look: 'fdusk', th: 25, P: mn(-26, 2.4, 4.0), L: mn(-44, 18, -10), wide: 60, run(t) { } },
    10: { look: 'fdusk', th: 25, P: mn(28, 46, 14), L: mn(36, 72, 0), wide: 60, run(t) {} },
    11: { look: 'fdusk', th: 35, P: mn(-34, 3.2, 1.0), L: mn(-60, 11, -6), wide: 60, run(t) {} },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'd', P: v.P.toArray(), L: v.L.toArray(), drift: 0, fov: v.fov };
    T.SHOTS[i] = (u, tt) => {
      look(v.look, v.L);
      SET.kingReset21(); SET.kings21({ th: v.th }); SET.aimPoles21(); SET.sky21({ zen: v.look === 'fnight' ? 0x141c34 : 0x3c3f86, haze: v.look === 'fdusk' ? 1 : 0 });
      if (SET.swing21) SET.swing21.visible = true;
      shadowWide(v.wide || 26);
      if (v.run) v.run(tt);
      cam();
      if (!LOG[i]) { LOG[i] = 1;
        const kb = k => { const b = new THREE.Box3().setFromObject(SET.kings[k].m); return 'y ' + b.min.y.toFixed(1) + '..' + b.max.y.toFixed(1) + ' x ' + (b.min.x - mn(0, 0, 0).x).toFixed(1) + '..' + (b.max.x - mn(0, 0, 0).x).toFixed(1); };
        const cr = k => { const n = SET.kings[k].nodes.Crown; const b = new THREE.Box3().setFromObject(n); return 'crown x ' + (b.min.x - mn(0, 0, 0).x).toFixed(1) + '..' + (b.max.x - mn(0, 0, 0).x).toFixed(1) + ' y ' + b.min.y.toFixed(1) + '..' + b.max.y.toFixed(1); };
        const pc = SET.poleClear21();
        const pl = SET.poles21.map(p => p.key.replace('house_', 'h') + ':u' + p.u.toFixed(1) + ' L' + p.len.toFixed(1)).join(' ');
        { const K = SET.kings, ta = K.a.nodes.CrownTip, tb = K.b.nodes.CrownTip; if (ta && tb) { const A = ta.getWorldPosition(v3()), B = tb.getWorldPosition(v3());
          // the closest pair of crown-gold vertices between the two kings (the real gap / contact)
          const pts = id => { const o = []; K[id].m.traverse(n => { if (n.isMesh && /KingGold/.test(n.material.name)) { const P = n.geometry.attributes.position; for (let j = 0; j < P.count; j += 1) o.push(n.localToWorld(v3().fromBufferAttribute(P, j))); } }); return o; };
          const pa = pts('a'), pb = pts('b'); let md = 1e9, mp = null; for (const x of pa) if (x.x > -25) for (const y of pb) if (y.x < 25) { const d = x.distanceTo(y); if (d < md) { md = d; mp = [x, y]; } }
          const S0 = new E.THREE.Vector3(...(SET.S21.S0.toArray ? SET.S21.S0.toArray() : SET.S21.S0)); console.warn('CROWN', i, 'tipA', A.sub(S0).toArray().map(x => x.toFixed(2)).join(','), 'tipB', B.sub(S0).toArray().map(x => x.toFixed(2)).join(','), 'gold gap', md.toFixed(2), mp ? mp[0].clone().sub(S0).toArray().map(x => x.toFixed(1)).join(',') + ' / ' + mp[1].clone().sub(S0).toArray().map(x => x.toFixed(1)).join(',') : ''); } }
        console.warn('VIEW', i, 'th', v.th, 'kingA', kb('a'), cr('a'), '| kingB', kb('b'), cr('b'), '| pole clear', pc.best.toFixed(2), pc.pair, '| pole-house hit', pc.house < 0 ? 'none' : pc.hpair, '| tip', LOG.tip ? LOG.tip.toArray().map(x => x.toFixed(2)).join(',') : '-');
        if (i === '1') console.warn('POLES', pl);
        if (i === '0') { const h = k => { const c = CH[k]; if (!c || !c.g.visible) return '-'; const b = new THREE.Box3().setFromObject(c.g); return (b.max.y - b.min.y).toFixed(2) + '@' + (b.min.y - (SET.gy ? SET.gy(c.g.position.x, c.g.position.z) : 0)).toFixed(3); };
          console.warn('CAST dan', h('dan'), 'dad', h('dad'), 'v3', h('v3'));
          for (const n of SET.houses21.slice(0, 18)) { const hb = new THREE.Box3().setFromObject(n); console.warn('HOUSE', n.name, 'h', (hb.max.y - hb.min.y).toFixed(2), 'x', (hb.min.x - mn(0, 0, 0).x).toFixed(1), '..', (hb.max.x - mn(0, 0, 0).x).toFixed(1), 'z', (hb.min.z - mn(0, 0, 0).z).toFixed(1), '..', (hb.max.z - mn(0, 0, 0).z).toFixed(1)); } } }
    };
    T.SUB[i] = [SB];
  }
}
