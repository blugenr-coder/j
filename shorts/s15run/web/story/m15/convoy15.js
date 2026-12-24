// s15 "Never Stop Running" - THE TOWN ON THE ROAD (web/story/m15/convoy15.js). DESIGN part prototype.
// buildConvoy(E, ST, MOT) -> CV; CV.update(t, o) every frame stages, as a pure function of t (motion15):
//   HOUSES   FORM.houses: a library village cabin (t12_cabin_a / b / c, scaled to the deck) on the t15_wagon undercarriage
//            (t15_wagon_dad under A1), four t15_wheel wheels turning by distance / radius; the whole house pitches and rolls with
//            the ground under its four wheels (no wheel in the air, none sunk).
//   PUSHERS  two grown-ups at every push bar (Dad alone at A1's long bar), leaning in, both hands on the cloth grips (arm IK),
//            the run cycle locked to the ground covered (no foot slide).
//   RUNNERS  every other extra in a loose crowd round the houses (slots: lanes, verges, between the houses), each drifting a
//            little in its slot (a slow sine: some overtake, some fall back), the run cycle locked to its own distance; mixed
//            faces (scared / worried / closed: the sleepers), some looking back at the cloud, some with bread in hand.
//   o: { hideCrowd, only: [ids], skip: [ids], dan: false } ; CV.houseFrame(id) -> the house's road frame (for the roof run).
import { roadAt, FORM, HOUSE, V_CRAWL } from './motion15.js';

export function buildConvoy(E, ST, MOT) {
  const { THREE, v3, PI, world, CH, S, SET, place } = E;
  const H = (a, b) => { const x = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return x - Math.floor(x); };
  const G = new THREE.Group(); G.name = 'convoy15'; world.add(G);
  const WR = 1.2, WX = HOUSE.W / 2 + 0.42, WY = 2.55, DECK = 1.45;
  // WORLD part hook: when buildWorld15 (m15/world15.js) ran first, its six houses (HOUSES15, dressed, on wheels) are THE houses
  const houses = ST.W15 ? ST.W15.houses : FORM.houses.map(h => {
    const g = new THREE.Group(); g.name = 'house_' + h.id; G.add(g);
    const wag = place(h.dad ? 't15_wagon_dad' : 't15_wagon', v3(0, 0, 0), 0, 1, null, { parent: g, shadow: true });
    const cab = place(h.model, v3(0, 0, 0), h.flip ? PI : 0, 1, null, { parent: g, shadow: true });
    // fit the cabin onto the deck: scale to (W - 0.3) x (L - 0.3), its footprint centre on the deck centre
    cab.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(cab), sz = b.getSize(v3(0, 0, 0)), c = b.getCenter(v3(0, 0, 0));
    const s = Math.min((HOUSE.W - 0.3) / sz.x, (HOUSE.L - 0.3) / sz.z, 1);
    cab.scale.setScalar(s); cab.position.set(-c.x * s, DECK - b.min.y * s, -c.z * s);
    const top = DECK + sz.y * s;
    // the ladder at the back wall (right of centre), its top at the eaves (~62 % of the cabin's height)
    const eave = DECK + 0.62 * sz.y * s, lad = place('t15_ladder', v3(-2.0, DECK, -(HOUSE.L / 2) - 0.02 + 0.0), PI, 1, null, { parent: g, shadow: true });
    lad.scale.set(1, (eave - DECK) / 4.0, 1);
    const wheels = [];
    for (const wz of [-WY, WY]) for (const wx of [-WX, WX]) { const w = place('t15_wheel', v3(wx, WR, wz), 0, 1, null, { parent: g, shadow: true }); if (wx < 0) w.rotation.y = PI; wheels.push(w); }
    return { ...h, g, wag, cab, wheels, top, sc: s };
  });
  // the crowd: who pushes, who runs (extras present in the cast)
  const ids = Object.keys(CH).filter(id => /^(v\d+|t[1-6])$/.test(id));
  const kids = ids.filter(id => { const a = CH[id].o && CH[id].o.av; return /crowd_(01|14|16|18|21|23|30|31|00|11)$/.test(a || ''); });
  const adults = ids.filter(id => !kids.includes(id));
  const pushers = []; let ai = 0;
  for (const h of houses) { if (h.dad) { pushers.push({ id: 'dad', h, gx: 0 }); continue; }
    for (const gx of [-0.75, 0.75]) if (ai < adults.length) pushers.push({ id: adults[ai++], h, gx }); }
  const runIds = [...adults.slice(ai), ...kids];
  // runner slots: [o, x] relative to sTown (x + = right), away from the houses' footprints and push bars
  const slots = [];
  // review15_0: a slot is blocked over its WHOLE drift range (o +- amp, + the 1.1 s late-stop bunching forward), not only at its
  // centre (runners drifted into the house bumpers / push bars / the bread cart), and the bread cart is blocked too (CART15 at
  // o -32, x 4.6 when world15 ran: three runners stood inside it). Lateral: body half-width 0.55 off the wheel's outer face.
  const CARTB = ST.W15 ? { o: -32.0, x: 4.6 } : null;
  const blocked = (o, x, amp) => houses.some(h => Math.abs(x - h.x) < HOUSE.W / 2 + 0.45 + 0.55 && o - amp - 0.4 < h.o + HOUSE.L / 2 + 0.6 && o + amp + 1.0 > h.o - HOUSE.L / 2 - (h.dad ? HOUSE.dadBar : HOUSE.bar) - 1.6)
    || (CARTB && Math.abs(x - CARTB.x) < 2.4 && o - amp - 0.4 < CARTB.o + 2.3 && o + amp + 1.0 > CARTB.o - 4.0);
  for (let k = 0; slots.length < runIds.length && k < 4000; k++) {
    const o = 7 - H(k, 1) * 42, x = (H(k, 2) - 0.5) * 20.4, amp = 0.6 + 1.4 * H(slots.length, 4);
    if (blocked(o, x, amp) || slots.some(([a, b]) => Math.hypot(a - o, b - x) < 2.1)) continue; slots.push([o, x]); }
  // the lateral sway is limited by the clearance to the nearest house side over the slot's range (no shoulder into a wheel)
  const latAmp = (o, x, amp) => { let g = 9;
    for (const h of houses) if (o - amp - 0.4 < h.o + HOUSE.L / 2 + 0.6 && o + amp + 1.0 > h.o - HOUSE.L / 2 - HOUSE.dadBar - 1.6) g = Math.min(g, Math.abs(x - h.x) - (HOUSE.W / 2 + 0.45));
    return Math.max(0, Math.min(0.6, g - 0.55)); };
  if (slots.length < runIds.length) console.warn('convoy15: only', slots.length, 'runner slots for', runIds.length, 'runners');
  const runners = runIds.slice(0, slots.length).map((id, k) => ({ id, o: slots[k][0], x: slots[k][1], ph: H(k, 3) * 6.28, amp: 0.6 + 1.4 * H(k, 4), lat: latAmp(slots[k][0], slots[k][1], 0.6 + 1.4 * H(k, 4)), kid: kids.includes(id),
    face: H(k, 5) < 0.12 ? 'closed' : H(k, 5) < 0.55 ? 'scared' : H(k, 5) < 0.8 ? 'worried' : 'normal', back: H(k, 6) < 0.22, bread: H(k, 7) < 0.16 }));
  const _m = new THREE.Matrix4(), X = v3(0, 0, 0), Y = v3(0, 0, 0), Z = v3(0, 0, 0);
  const frameAt = (s, x) => {   // the house frame on the ground under its four wheels
    const f = roadAt(s + WY, x), b = roadAt(s - WY, x), l = roadAt(s, x - WX), r = roadAt(s, x + WX), m = roadAt(s, x);
    Z.set(f.x - b.x, f.y - b.y, f.z - b.z).normalize(); X.set(l.x - r.x, l.y - r.y, l.z - r.z).normalize();   // three's local +X = the traveller's LEFT (X x Y = Z forward) Y.crossVectors(Z, X).normalize(); X.crossVectors(Y, Z).normalize();
    const y = (f.y + b.y + l.y + r.y) / 4; return { pos: v3(m.x, y, m.z), X: X.clone(), Y: Y.clone(), Z: Z.clone(), r: m }; };
  // review15_0: runners STEP ROUND the line-14 rock (they ran straight through it as the town passed it, t ~45-60): a smooth
  // sidestep to the verge side of the rock while it is within 4 u along the road (full clearance 1.25 u within 1.4 u), pure in s
  const rockStep = (s, x) => { const R = ST.W15 && ST.W15.rock; if (!R || !R.obj.visible) return 0;
    const ds = Math.abs(s - R.s), sd = R.x < 0 ? -1 : 1, dx = (x - R.x) * sd; if (ds > 4 || dx > 1.25 || dx < -1.25) return 0;
    const w = ds < 1.4 ? 1 : (k => k * k * (3 - 2 * k))((4 - ds) / 2.6); return sd * (1.25 + 0.36 * (dx + 1.25) - dx) * w; };   // into a band 1.25-2.15 u past the rock on the verge side (order kept)
  const CV = { group: G, houses, pushers, runners, frameAt,
    sOf: (o, lag, t) => MOT.sTown(t) + o + MOT.bunch(t, lag || 0),
    houseFrame(id, t) { const h = houses.find(q => q.id === id); return frameAt(CV.sOf(h.o, h.lag, t), h.x); },
    update(t, o = {}) {
      G.visible = !o.hideHouses;
      if (ST.W15) ST.W15.update(t, o);
      else for (const h of houses) {
        const s = CV.sOf(h.o, h.lag, t), F = frameAt(s, h.x);
        _m.makeBasis(F.X, F.Y, F.Z); h.g.quaternion.setFromRotationMatrix(_m); h.g.position.copy(F.pos); h.F = F; h.s = s;
        for (const w of h.wheels) w.rotation.x = (w.rotation.y ? -1 : 1) * s / WR;
      }
      if (o.hideCrowd) return;
      const skip = new Set(o.skip || []);
      for (const p of pushers) { if (skip.has(p.id) || !CH[p.id]) continue; const h = p.h, F = h.F;
        const back = HOUSE.L / 2 + (h.dad ? HOUSE.dadBar : HOUSE.bar);   // the crossbar's distance behind the house centre
        const s = h.s - back - 0.85, r = roadAt(s, h.x + p.gx * 1.1), dist = s;
        const still = MOT.vTown(t) < 0.05;
        const bar = F.pos.clone().addScaledVector(F.Z, -back).addScaledVector(F.Y, 1.32 - 0.0).addScaledVector(F.X, 0);
        if (SET.pushBar) {   // rv2 (cast review): the cast's push pose: leaning in, legs driving on the ground covered, torso square to the bar,
          // each straight arm exactly an arm's length from its grip (F.X is the traveller's LEFT: the bar axis to his right is -F.X)
          const grip = bar.clone().addScaledVector(F.X, p.gx * 1.1), w = p.id === 'dad' ? 1.18 : 0.76;
          SET.pushBar(p.id, grip, F.Z.clone(), t, { dist, still, axis: F.X.clone().negate(), spread: w / (CH[p.id].sc / 0.407), amp: MOT.vTown(t) > 3 ? 0.9 : 0.75, face: p.id === 'dad' ? 'worried' : (still ? 'normal' : 'tired') });
          continue; }
        const ch = S(p.id, v3(r.x, r.y, r.z), r.ry + PI, still ? { t, face: 'normal', calm: true } : { t, walk: 0, dist, run: true, amp: MOT.vTown(t) > 3 ? 1 : 0.8, face: p.id === 'dad' ? 'worried' : 'normal', calm: true });
        // lean into the bar, both hands on the grips (IK to the crossbar in world space)
        ch.g.quaternion.setFromEuler(new THREE.Euler(still ? 0 : -0.16, r.ry + PI, 0, 'YXZ'));   // lean into the bar (absolute: never accumulates)
        for (const [arm, dx] of [['ArmL', -0.42], ['ArmR', 0.42]]) SET.reach(p.id, arm, bar.clone().addScaledVector(F.X, p.gx * 1.1 + dx * (p.id === 'dad' ? 1.4 : 0.9)));
      }
      for (const q of runners) { if (skip.has(q.id) || !CH[q.id]) continue;
        const drift = q.amp * Math.sin(t * 0.21 + q.ph), s = MOT.sTown(t) + q.o + drift + MOT.bunch(t, 1.1), xr = q.x + q.lat * Math.sin(t * 0.13 + q.ph * 2), r = roadAt(s, xr + rockStep(s, xr));
        const v0 = MOT.vTown(t), v = v0 < 0.1 ? 0 : v0 + q.amp * 0.21 * Math.cos(t * 0.21 + q.ph);
        if (o.cam && Math.hypot(r.x - o.cam.x, r.z - o.cam.z) < 3.5) { CH[q.id].g.visible = false; continue; }
        if (v < 0.1) { S(q.id, v3(r.x, r.y, r.z), r.ry + PI + (q.back ? 2.6 : 0.4 * Math.sin(q.ph)), { t, face: q.face === 'closed' ? 'normal' : q.face, calm: true }); continue; }
        if (SET.run) {   // rv2 (cast review): the cast's run cycle (stride-locked, the clip's 27 deg fall-over pitch removed, feet on the road)
          SET.run(q.id, v3(r.x, r.y, r.z), r.ry + PI, s, t, { walk: v <= 2.2, amp: v > 2.2 ? 0.85 + 0.15 * H(q.ph, 9) : 0.75, face: q.face === 'closed' ? undefined : q.face, sleep: q.face === 'closed',
            back: q.back ? 0.9 : 0, backSide: q.ph > 3 ? 1 : -1, bread: q.bread ? 'ArmR' : undefined, lean: v > 2.2 ? 0.1 + 0.06 * H(q.ph, 8) : 0.03 });
          continue; }
        S(q.id, v3(r.x, r.y, r.z), r.ry + PI, { t, walk: 0, dist: s, run: v > 2.2, amp: v > 2.2 ? 1 : 0.75, face: q.face, calm: true, headY: q.back ? (q.ph > 3 ? 1.0 : -1.0) : undefined });
        if (q.bread && SET.holdBread) SET.holdBread(q.id, 'ArmR');
      }
    } };
  return CV;
}
