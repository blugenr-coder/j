// s13 "Don't Blink" - ACT 2: engine lines 15-28 (S23-S41 of docs/shotlist.md): the dirt in Daniel's eye, the watering eye, the
// guard's lantern and the count, Mia crashes into the guard, her blink at Daniel ("Mia was awake"), back home: the wax, the
// staring contests were training, every kid lost one and got wax, "Tomorrow night, we stop the bell."
// Contract (docs/ENGINE_R8.md): export default (E) => ({ lines: [15, 28], shots: { i: fn }, sub: { i: [sub-shots] } })
//
// The cut is docs/shotlist.md section 2 (S23-S41) as written in web/test/sl13.js (SUB[15..28]); the staging is that file's on
// the cast13 rigs (SET.dig / holdShovel / lanternToFace / crashInto / sleepwalk / sitOn / stareContest / blinkFace), with the
// fixes noted per shot. Crash-ins here: "Mia" (19), "awake" (23), "wax" (25). Dissolves: S30 "she" (20). No shake (S56, act3).
// BLINKS (all on story time, readable in a CU / close medium): Mia at Daniel on "blinked" (22), the kids' lost contests (27).
// Deterministic: every pose / prop / light / camera override is a pure function of the story time E.CUR.T.
import { home } from './sets.js';
export default function act2(E) {
  const { THREE, B, v3, PI, SET, S, CH, look, clamp } = E;
  const A0 = 15, A1 = 28;
  const M = SET.MAP, TM = E.TIMING.timing, L13 = SET.L13, dep = SET.depth13;
  const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');
  const W = (i, w, n = 0) => { for (const x of TM[i].words) if (norm(x.w) === w && n-- === 0) return x.s; throw new Error(`act2: no word ${w} in line ${i}`); };
  const LS = i => TM[i].start;
  const D0 = { v: 0.25, yaw: 0.4, pitch: 0.15, push: 0.25, mode: 'wander' }, DF = { v: 0.2, yaw: 0.12, pitch: 0.08, push: 0.2, mode: 'wander' },
    DR = { v: 0.07, yaw: 0.5, pitch: 0.2, push: 0.3, mode: 'wander' };
  const A = v => v.toArray ? v.toArray().map(x => +x.toFixed(2)) : v;
  const fwdOf = SET.fwdOf, rightOf = SET.rightOf, ryF = SET.ryFacing;
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const warm = (p, k = 2.5, off = v3(1.5, 2.5, 2.5)) => { E.warm.position.copy(p).add(off); E.warm.intensity = k; };
  const lamp = (p, I = 8, d = 11) => SET.light13(p, { I, d, pri: 2 });
  const bf = SET.blinkFace;
  const headP = id => { CH[id].g.updateMatrixWorld(true); return CH[id].P.HeadMesh.getWorldPosition(v3()); };
  const AD = Array.from({ length: 48 }, (_, k) => 's' + k), KD = Array.from({ length: 50 }, (_, k) => 'k' + k);
  const CROWD = []; for (let k = 0; k < 48; k++) { CROWD.push(AD[k]); CROWD.push(KD[k]); } CROWD.push(KD[48], KD[49]);
  const lineIds = (n, ins = {}) => { const out = CROWD.slice(0, n); for (const [id, j] of Object.entries(ins)) out.splice(j, 0, id); return out; };
  const wp = s => { const z = 30 - s, x = z > -45 ? 0 : L13.pathX(Math.max(z, -142)); return v3(x, dep(x, z), z); };
  const walkPath = s => { const p = wp(s), q = wp(s + 0.4); return { p, dir: q.sub(p).setY(0).normalize() }; };
  const line = (ids, s, T0, o = {}) => SET.sleepLine(ids, walkPath, s, T0, { lanes: 3, gap: 2.0, lane: 1.5, ...o });
  const part = (out, P, R = 1.7) => { for (const w of out) { const g = CH[w.id].g, d = g.position.clone().sub(P).setY(0), r = d.length(); if (r >= R || r < 1e-3) continue;
    const f = fwdOf(w.ry), side = rightOf(w.ry), s = Math.sign(d.dot(side) || 1), push = (R - r) * 1.1;
    g.position.addScaledVector(side, s * push); g.position.y = dep(g.position.x, g.position.z); g.rotation.y += -s * 0.35 * (1 - r / R) * Math.sign(d.dot(f) || 1); g.updateMatrixWorld(true); } };
  // ---- the dig site (same spots / diggers as act1's dig: Daniel's spot on the hole floor, Mia's next to him)
  const SP = SET.digSpots13, nearSpot = (x, z) => SP.reduce((b, s) => (Math.hypot(s.p.x - x, s.p.z - z) < Math.hypot(b.p.x - x, b.p.z - z) ? s : b), SP[0]);
  const DAN = nearSpot(-4, -151), MIAS = nearSpot(-3.6, -148.7), dF = fwdOf(DAN.ry), dR = rightOf(DAN.ry), DANP = DAN.p;
  const DIGGERS = SP.map((s, k) => s === DAN ? 'dan' : s === MIAS ? 'mia' : (k % 3 === 2 ? KD[k] : AD[k]));
  const digAll = (T0, o = {}) => SP.forEach((s, k) => { const id = DIGGERS[k]; if (o.skip && o.skip.includes(id)) return; if (o.only && !o.only(s, k)) return;
    SET.dig(id, s.p, s.ry, T0, { ph: (k * 0.37) % 1 }); });
  const bell = T0 => SET.bellRing(T0);
  const digSite = (T0, o = {}) => { look('bwoods', o.focus || M.HoleFloor); bell(T0); digAll(T0, o); E.CUR.fill = 1.0; };
  const far = r => s => Math.hypot(s.p.x - DANP.x, s.p.z - DANP.z) > r;
  const DH = () => headP('dan');
  // ---- per-frame lenses (pure in T): the engine reads E.CUR.sub.s.P / L every frame, so a shot may set them from the posed cast
  const Y = v3(0, 1, 0), _q = new THREE.Quaternion();
  const headFwd = id => { const h = CH[id].P.HeadMesh; h.updateMatrixWorld(true); return v3(0, 0, -1).applyQuaternion(h.getWorldQuaternion(_q)).setY(0).normalize(); };
  const yawDir = (d, deg, toward) => { const a = d.clone().applyAxisAngle(Y, deg * PI / 180), b = d.clone().applyAxisAngle(Y, -deg * PI / 180); return toward && b.dot(toward) > a.dot(toward) ? b : a; };
  // outdoors: keep the lens >= 0.55 above the ground (the hole's terraces) all along the sight line's first 70 %
  const clear = (P, L) => { if (P.x > 200) return P; for (let j = 0; j <= 7; j++) { const f = j / 10, x = P.x + (L.x - P.x) * f, z = P.z + (L.z - P.z) * f, y = P.y + (L.y - P.y) * f, g = dep(x, z) + 0.55; if (g > y) P.y += (g - y) / Math.max(0.3, 1 - f); } return P; };
  const setPL = (P, L) => { clear(P, L); E.CUR.sub.s.P = A(P); E.CUR.sub.s.L = A(L); };
  // a lens on id's face: d in front of the head (its facing, or o.dir), turned deg (toward o.toward), o.up above the eyes
  const faceCam = (id, d, deg = 0, o = {}) => { const hp = headP(id).add(v3(0, o.ly ?? 0.02, 0)), f = yawDir(o.dir || headFwd(id), deg, o.toward);
    setPL(hp.clone().addScaledVector(f, d).add(v3(0, o.up ?? 0.06, 0)), hp.clone().add(o.lo || v3())); };
  const angTo = (from, to) => { let d = ryF(to) - ryF(from); while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
  // ---- the dirt clods (line 15): a few small lumps flicked into Daniel's face; registered with sets.js home(): hidden every frame
  const clodM = new THREE.MeshStandardMaterial({ color: 0x5a3f28, roughness: 1 });
  const clods = Array.from({ length: 14 }, (_, k) => { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.035 + 0.025 * E.hash(k, 3), 0), clodM); m.visible = false; E.world.add(m); home(m, false); return m; });

  const shots = {}, sub = {}, SH = {};
  const shot = (i, fn) => { SH[i] = fn; shots[i] = (u, lt) => { E.CUR.fill = 0.7; E.warm.intensity = 0; SH[i](E.CUR.tag, lt, E.CUR.T, u); }; };

  // ===================================================================================== THE DIRT, THE EYE, THE GUARD (15-18)
  // S23 line 15 + 16 to "My" "Then, one night, dirt flew into my eye. It burned." Daniel digging (medium); on "dirt" the next digger's
  // toss flicks dirt into his face: a fast push onto his face, the eye starts to water
  const TDIRT = W(15, 'dirt'), NB = DANP.clone().addScaledVector(dR, -1.5).addScaledVector(dF, -0.35);
  // VERIFY: dF 2.6 -> 1.9: at 2.6 the lens sat on the hole's upper terrace step (ground -4.11, lens -4.16: inside the step edge, a
  // dirt wedge across the frame at 53.0 s); at 1.9 it is over the dig floor (-5.9), same height and look; the
  // push on "dirt" 0.5 -> 0.3 so it lands at the same ~1.3 m from his face as before
  sub[15] = [{ tag: 'dirt', P: A(DANP.clone().addScaledVector(dF, 1.9).addScaledVector(dR, 0.9).add(v3(0, 1.75, 0))), L: A(DANP.clone().add(v3(0, 1.45, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'dirt', dolly: 0.3, dur: 0.45, ease: 'inOut', lead: -0.05 }, { at: 'dirt', lookTo: A(DANP.clone().addScaledVector(dF, 0.15).add(v3(0, 1.8, 0))), dur: 0.45, lead: -0.05 }] }];
  sub[16] = [{ cont: true, tag: 'dirt' },
    // S24 "My eye watered. I needed to blink so bad." the watering eye, the tear; dread creep
    { at: 'my', tag: 'water', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'inOut', push: 0.12, dof: true,
      beats: [{ at: 'needed', tilt: -4, orbit: 6, dur: 0.9, ease: 'inOut' }] }];
  // HUNT: the freeze after "dirt" holds the stroke where it was (calm 0.3 snapped it ~0.15 of a stroke mid-shot)
  const UFR = ((TDIRT + 0.3) / 1.8) % 1;
  const danDig = (T0, lt, o = {}) => SET.dig('dan', DANP, DAN.ry, T0, { ph: 0, ...o });
  // Daniel holding still (from "My eye watered" on): the shovel planted at his right side, the right fist on the shaft, the
  // left arm down (sl13 kept him frozen mid-stroke: the raised sleeve crossed every close-up of his face)
  // HUNT: out 0.3 tilts the grip away from his face (it covered his right eye in the line 17 / 18 lenses on his right)
  const danHold = (lt, face) => SET.holdShovel('dan', DANP, DAN.ry, lt, { face, fwd: 0.35, out: 0.3 });
  // the hole wall in front of Daniel's spot: the floor ends ~2.3 ahead (dF), open behind and to both sides: lenses in front
  // stay within dF 2.0
  shot(15, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: far(1.0) });
    danDig(T0, lt, { calm: T0 > TDIRT + 0.3 ? UFR : undefined, face: T0 > W(15, 'eye') ? 'water' : 'wide' });
    const hp = DH(), src = NB.clone().addScaledVector(dF, 0.9).add(v3(0, 1.4, 0));
    clods.forEach((m, k) => { const t = T0 - (TDIRT - 0.12) - k * 0.018; if (t < 0 || t > 1.4) return; m.visible = true; const u = clamp(t / 0.42),
      tgt = hp.clone().addScaledVector(dF, 0.18).add(v3((E.hash(k, 7) - 0.5) * 0.3, (E.hash(k, 8) - 0.5) * 0.25, (E.hash(k, 9) - 0.5) * 0.3));
      m.position.copy(src).lerp(tgt, u); m.position.y += Math.sin(u * PI) * 0.25; if (t > 0.42) { const f = t - 0.42; m.position.y -= 4.9 * f * f; m.position.addScaledVector(dF, 0.3 * f); }
      if (m.position.y < dep(m.position.x, m.position.z) + 0.03) m.position.y = dep(m.position.x, m.position.z) + 0.03; m.rotation.set(t * 9 + k, t * 7, 0); });
    warm(DANP, 2.6, dF.clone().multiplyScalar(2.2).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); });
  shot(16, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: far(1.0) });
    if (tag === 'dirt') danDig(T0, lt, { calm: UFR, face: 'water' }); else { danHold(lt, 'water'); faceCam('dan', 1.0, 14, { toward: dR.clone().negate() }); }
    warm(DANP, 2.6, dF.clone().multiplyScalar(2.2).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); });
  // S25 line 17 "And a guard stopped right in front of me. He lifted his lantern to my face."
  const TSTOP = W(17, 'stopped') + 0.25, TLIFT = W(17, 'lifted');
  // FIX (review): sl13's lens sat behind Daniel (both backs to the lens). Now from his front-right: Daniel's face and the guard in
  // profile at his left as he walks in and stops; on "He lifted" a push onto the two faces and the lantern
  const G17P = DANP.clone().addScaledVector(dF, 1.6).addScaledVector(dR, 2.0).add(v3(0, 2.0, 0));
  sub[17] = [{ tag: 'guard', P: A(G17P), L: A(DANP.clone().addScaledVector(dR, -0.55).addScaledVector(dF, 0.2).add(v3(0, 1.6, 0))), drift: D0, ease: 'out',
    beats: [{ at: 'he', P: A(DANP.clone().addScaledVector(dF, 1.45).addScaledVector(dR, 0.75).add(v3(0, 1.95, 0))), dur: 0.9, ease: 'inOut', lead: -0.1 },
      B.whipTo('he', A(DANP.clone().addScaledVector(dR, -0.3).addScaledVector(dF, 0.15).add(v3(0, 1.85, 0))), { dur: 0.9, lead: -0.1 })] }];
  // S26-S28 line 18 "One second. Two. Three." three cuts on the counts: Daniel's eyes / the guard's face / Daniel closer
  sub[18] = [{ tag: 'c1', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'out', push: 0.08, dof: true },
    { at: 'two', tag: 'c2', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'out', push: 0.1 },
    { at: 'three', tag: 'c3', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'out', push: 0.12, dof: true }];
  const guardCheck = (T0, lt, o = {}) => {
    const k = o.k ?? sm(TLIFT - 0.05, TLIFT + 0.7, T0), lean = o.lean ?? 0;
    const g = SET.lanternToFace('g0', 'dan', T0, { k, side: -1, lean, face: 'sus' });
    if (T0 < TSTOP) { const fin = g.g.position.clone(), from = fin.clone().addScaledVector(dF, 0.6).addScaledVector(dR, -3.4), u = clamp((T0 - (TSTOP - 2.4)) / 2.4), p = from.lerp(fin, u * (2 - u)); p.y = dep(p.x, p.z);
      SET.guardWalk('g0', p, ryF(fin.clone().sub(from.clone())), T0, { dist: 1.6 * u * 2.4, light: 7, face: 'sus' }); }
    return g; };
  shot(17, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: far(2.5) }); danHold(lt, 'wide_tear'); guardCheck(T0, lt);
    warm(DANP, 1.6, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); });
  shot(18, (tag, lt, T0) => { digSite(T0, { skip: ['dan'], only: far(2.5) }); danHold(lt, 'wide_tear');
    guardCheck(T0, lt, { k: 1, lean: sm(LS(18), W(18, 'three') + 0.4, T0) });
    if (tag === 'c1') faceCam('dan', 1.15, 16, { toward: dR }); else if (tag === 'c3') faceCam('dan', 0.85, 8, { toward: dR.clone().negate() });
    if (tag === 'c2') { const gh = headP('g0'), dh = DH(); const cp = dh.clone().addScaledVector(dF, 1.3).add(v3(0, 0.15, 0));
      E.CUR.sub.s.P = A(gh.clone().add(cp.sub(gh).setLength(1.55))); E.CUR.sub.s.L = A(gh.clone().add(v3(0, 0.05, 0))); }
    warm(DANP, 1.6, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); });

  // ===================================================================================== MIA (19-23)
  // Mia's walk is ONE line across the dig floor in front of Daniel, left to right (+dR), at dF * 1.3: the guard at Daniel's left
  // (his lantern place) stands on it, so she walks straight into him (19), walks on past Daniel (20, 22) and away (23).
  // FIX (review): sl13 walked her along world +Z behind Daniel, so the crash and her face were hidden behind his back.
  const TCR = W(19, 'into'), CRD = 2.6, MDIR = dR.clone();
  const crashK = T0 => 0.5 + (T0 - TCR) / CRD;
  const GPOS = T0 => { const g = SET.lanternToFace('g0', 'dan', T0, { k: 1, side: -1, lean: 1 }); return g.g.position.clone(); };
  // S29 line 19 "Then someone crashed into him. Mia." she walks in from the left into the guard (he stumbles, the lantern swings);
  // she side-steps out in front of Daniel and walks on toward the lens; CRASH-IN on "Mia" onto her stare
  sub[19] = [{ tag: 'crash', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [] }];   // HUNT: the crash-in on "Mia" is done in shot(19) (per-frame lens)
  shot(19, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: far(3.0) }); danHold(lt, 'wide_tear');
    const P = GPOS(T0), side = v3(-MDIR.z, 0, MDIR.x).dot(dF) > 0 ? 1 : -1;
    // HUNT: she side-steps round him on Daniel's side (-side): on the far side the guard hid her from every open-side lens
    const r = SET.crashInto('mia', 'g0', P, MDIR, clamp(crashK(T0)), lt, { dur: CRD, side: -side, mf: 'wide' });
    // the lens: in front of the pair (dF), level with the guard / Mia, following her head across
    // HUNT (line 19): the old lens sat on the guard's back with Mia hidden behind him: the crash never read. Now a profile
    // two-shot from the open side behind Daniel (-dF: the wall in front leaves no room), over his left shoulder, a little on her
    // walking side (+dR) so her face reads 3/4; the focus slides from between the two heads onto hers after the hit
    const mh = headP('mia'), gh = headP('g0'), w = sm(TCR - 0.2, TCR + 0.9, T0), L = gh.clone().lerp(mh, 0.45 + 0.55 * w);
    // then the CRASH-IN on "Mia" is this lens's own move (pure in T): from the two-shot onto her face 3/4 from ahead of her,
    // ~1.6 away over Daniel's shoulder (open floor: Daniel stays >= 1 m off the lens)
    const two = L.clone().addScaledVector(dF, -1.75).addScaledVector(dR, 0.45).add(v3(0, 0.15, 0)), TM19 = W(19, 'mia'), kc = sm(TM19 - 0.17, TM19 + 0.13, T0);
    if (kc <= 0) setPL(two, L);
    else { const fp = mh.clone().addScaledVector(dF, -1.0).addScaledVector(dR, 1.25).add(v3(0, 0.45, 0));
      setPL(two.lerp(fp, kc), L.lerp(mh, kc)); }
    lamp(mh.clone().addScaledVector(dF, 1.2).add(v3(0, 0.6, 0)), 6, 6); warm(DANP, 1.8, dF.clone().multiplyScalar(2.2).add(v3(0, 2.2, 0))); });
  // S30 line 20 "She just kept walking, eyes open, like a sleepwalker." tracking ahead of her as she walks on past him (dissolve in);
  // the guard behind her, steadying himself; "open" orbits round her face
  const mLine = (T0, s0) => { const p = DANP.clone().addScaledVector(dF, 1.3).addScaledVector(MDIR, s0 + 0.9 * T0); p.y = dep(p.x, p.z); return p; };
  sub[20] = [{ tag: 'mia', P: [0, 0, 0], L: [0, 0, 0], dis: 0.12, drift: D0, ease: 'out', dof: true, beats: [B.orbit('open', -20, { dur: 0.9 })] }];
  shot(20, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: far(3.0) }); danHold(lt, 'wide_tear');
    const P = GPOS(T0); S('g0', P, ryF(MDIR.clone().negate()) + 0.5, { t: lt, calm: true, face: 'shock', nostance: true }); SET.aim('g0', 'ArmR', 0.6, 0, 0.2); SET.lantern13('g0', 'ArmR', { light: 7 });
    const p = mLine(T0 - LS(20), -0.9); SET.sleepwalk('mia', p, ryF(MDIR), lt, { face: 'wide' });
    const mh = headP('mia'); setPL(mh.clone().addScaledVector(MDIR, 1.8).addScaledVector(dF, 0.6).add(v3(0, 0.05, 0)), mh);
    lamp(mh.clone().addScaledVector(dF, 1.4).add(v3(0, 0.5, 0)), 6, 6); });
  // S31 line 21 "But sleepwalkers walk around guards." high on the column parting round a guard; S32 "They don't crash into them."
  const S21 = T0 => 120 + 0.9 * (T0 - LS(21)), GST = walkPath(120 - 3);
  sub[21] = [{ tag: 'rule', P: A(GST.p.clone().add(v3(6.5, 8.5, -6.5))), L: A(GST.p.clone().add(v3(0, 0.6, 1.0))), drift: DF, ease: 'out', beats: [B.crane('around', -8, { dur: 0.8 })] },
    { at: 'they', tag: 'think', P: [0, 0, 0], L: [0, 0, 0], drift: DR, ease: 'out', push: 0.14, dof: true }];
  shot(21, (tag, lt, T0) => { bell(T0);
    if (tag === 'rule') { look('bwoods', GST.p); const out = line(lineIds(36), S21(T0), T0); const gp = GST.p.clone(); SET.guardWalk('g5', gp, ryF(GST.dir.clone().negate()), lt, { stand: true, light: 9 }); part(out, gp, 1.9); E.CUR.fill = 1.0; }
    else { digSite(T0, { skip: ['dan'] }); danHold(lt, 'wide'); CH.dan.P.Head.rotateY(0.3); faceCam('dan', 1.35, 24, { toward: dR, dir: dF });
      warm(DANP, 2.2, dF.clone().multiplyScalar(2.0).add(v3(0, 2.0, 0))); lamp(DANP.clone().addScaledVector(dF, 1.6).add(v3(0.4, 2.3, 0)), 7, 7); } });
  // S33 line 22 "As she passed me, she blinked. Just once. At me." from just behind Daniel's right shoulder: she crosses in front of
  // him, turns her head to him and BLINKS on "blinked" (closed 0.14 s, a tiny knowing smile), slows; "At me" pushes in
  const TMB = W(22, 'blinked') + 0.04;
  const miaPass = T0 => { const p = DANP.clone().addScaledVector(dF, 1.3).addScaledVector(MDIR, 0.75 * (T0 - TMB) - 0.15); p.y = dep(p.x, p.z); return p; };
  const LOOKD = angTo(MDIR, dF.clone().negate());   // head yaw that faces Daniel from her walk
  sub[22] = [{ tag: 'pass', P: A(DANP.clone().addScaledVector(dF, -0.45).addScaledVector(dR, 0.7).add(v3(0, 2.6, 0))), L: [0, 0, 0], trk: ['mia', [0, 2.0, 0], 1], drift: D0, ease: 'out',
    beats: [{ at: 'she#1', dolly: 0.6, dur: 0.55, ease: 'inOut', lead: -0.2 }, B.push('at', 0.85, 0.5)], dof: true }];   // HUNT: higher + less dolly: her reaching arm filled the lower frame
  shot(22, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: far(2.5) }); danHold(lt, 'wide');
    const turn = sm(W(22, 'she', 1) - 0.5, W(22, 'she', 1) - 0.05, T0);
    SET.sleepwalk('mia', miaPass(T0), ryF(MDIR), lt, { face: bf('wide', [TMB], { smile: true }), headY: 0.85 * LOOKD * turn, stop: sm(TMB - 0.6, TMB, T0) * 0.6 });
    const mh = headP('mia'); lamp(mh.clone().addScaledVector(dF, -0.7).add(v3(0, 0.4, 0)), 7, 6); warm(mh, 1.4, dF.clone().multiplyScalar(-1.5).add(v3(0, 0.4, 0))); });
  // S34 line 23 "Mia was awake." she walks on, her head still turned back to him: her face CU; CRASH-IN on "awake"
  sub[23] = [{ tag: 'awake', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [B.crashIn('awake', 0.52, { lead: -0.1 })], dof: true }];
  shot(23, (tag, lt, T0) => { digSite(T0, { skip: ['dan', 'mia'], only: far(2.5) }); danHold(lt, 'wide');
    const back = angTo(MDIR, dF.clone().negate().addScaledVector(MDIR, -0.5));
    SET.sleepwalk('mia', miaPass(T0 - 0.9), ryF(MDIR), lt, { face: 'wide', headY: clamp(back, -1.3, 1.3) });
    faceCam('mia', 2.6, 26, { toward: MDIR, up: 0.4 });   // HUNT: up 0.4: over her reaching arms
    const mh = headP('mia'); lamp(mh.clone().addScaledVector(dF, -0.9).add(v3(0, 0.4, 0)), 7, 6); warm(mh, 1.6, headFwd('mia').multiplyScalar(1.5).add(v3(0, 0.4, 0))); });

  // ===================================================================================== HOME: THE TRUTH (24-28)
  const BM = M.BedMia, WIN = M.BedroomWindow;
  const ARMLAP = 0.6; // HUNT: hands resting on the thighs
  const sitB = (id, dz) => BM.p.clone().add(v3(BM.w / 2 - 0.2, 0, dz)), sitRy = ryF(v3(1, 0, 0));
  const onBed = (lt, fm = 'brave', fd = 'gasp', o = {}) => { SET.sitOn('mia', sitB('mia', -0.65), sitRy, lt, { face: fm, headY: o.my ?? 0.55, headX: 0.05 });
    SET.sitOn('dan', sitB('dan', 0.6), sitRy, lt + 0.4, { face: fd, headY: o.dy ?? -0.35 });
    for (const id of ['mia', 'dan']) { SET.aim(id, 'ArmL', ARMLAP, 0, -0.06); SET.aim(id, 'ArmR', ARMLAP, 0, 0.06); } };
  // S35 line 24 "Back home, she finally told me everything."
  sub[24] = [{ tag: 'told', P: A(BM.p.clone().add(v3(3.4, 1.35, 0.4))), L: A(BM.p.clone().add(v3(0.8, 1.0, 0))), drift: D0, ease: 'out', push: 0.15 }];
  shot(24, (tag, lt, T0) => { look('bhome', BM.p); SET.bellRing(T0, { amp: 0 }); onBed(lt); warm(BM.p, 2.0, v3(1.8, 1.6, 0.6)); });
  // S36 line 25 "The ear squish was wax." Daniel 3/4 from his ear side, CRASH-IN on "wax" onto the wax in his ear;
  // "She plugs her own ears too." (cut on the sentence) Mia turns her head: her own wax; S37 "Wax blocks the bell." the window
  const TPL = W(25, 'plugs');
  sub[25] = [{ tag: 'wax', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', beats: [B.crashIn('wax', 0.5, { lead: -0.1 })] },
    { at: 'she', tag: 'plugs', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', push: 0.15 },
    { at: 'wax#1', tag: 'window', P: A(BM.p.clone().add(v3(0.6, 1.6, 2.6))), L: [WIN.x, WIN.y + 0.4, WIN.z - 0.3], drift: D0, ease: 'out', push: 0.12 }];
  shot(25, (tag, lt, T0) => { look('bhome', BM.p); SET.bellRing(T0);
    const turn = sm(TPL - 0.45, TPL + 0.1, T0);
    onBed(lt, 'brave', T0 > W(25, 'she') ? 'normal' : 'gasp', { my: 0.55 - 0.5 * turn, dy: -0.35 });
    if (tag === 'wax') faceCam('dan', 1.25, 62, { dir: fwdOf(sitRy), toward: v3(0, 0, 1), lo: v3(0, -0.02, 0) });
    else if (tag === 'plugs') faceCam('mia', 1.4, 42, { dir: fwdOf(sitRy), toward: v3(0, 0, -1) });
    warm(BM.p, 2.0, v3(1.8, 1.6, 0.6)); });
  // S38 line 26 (bday) "And the staring contests weren't a game." the profile two-shot across the table (medium, not the far
  // wide of sl13); "She was training me." (cut on the sentence) Mia's set stare over Daniel's shoulder
  const KT = M.KitchenTable, kp = KT.p;
  const kitchen = (T0, lt, fa, fb) => { look('bday', kp); if (SET.kitchenPancakes) SET.kitchenPancakes.visible = false; return SET.stareContest('dan', 'mia', KT, lt, { fa, fb }); };
  sub[26] = [{ tag: 'game', P: A(kp.clone().add(v3(0.7, 1.35, 3.9))), L: A(kp.clone().add(v3(0.15, 1.0, 0))), drift: D0, ease: 'out', push: 0.12 },
    { at: 'she', tag: 'train', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out', push: 0.15, dof: true }];
  shot(26, (tag, lt, T0) => { kitchen(T0, lt, 'stare', 'stare'); if (tag === 'train') faceCam('mia', 1.45, 30, { toward: v3(0, 0, 1) }); });
  // S39 line 27 (bday) "Not just me. Every kid in town has lost a staring contest to Mia." the square: Mia faces a half ring of
  // kids; each kid BLINKS and loses in turn, the lens over Mia's shoulder whipping from face to face
  // FIX (review): sl13 had Mia facing away from the kids (her back filled the frame); she faces them now, the ring is tighter
  const SQ = v3(0, 0, -27), KR = ['k5', 'k0', 'k4', 'k9'], KBL = [W(27, 'just') + 0.37, W(27, 'kid') + 0.11, W(27, 'lost') + 0.05, W(27, 'contest') + 0.03];
  const kidAt = j => { const a = -0.8 + j * 0.53; return SQ.clone().add(v3(Math.sin(a) * 2.2, 0, -Math.cos(a) * 2.2)); };
  // the lens goes face to face (an eased 0.35 s move, landing 0.1 s before each kid's blink, each face ~17 % of the frame so
  // the blink reads), then on "Mia" round onto her smile (per-frame P / L from the posed heads: pure in T)
  const KMV = [...KBL.slice(1).map(t => t - 0.45), W(27, 'mia') - 0.32];
  sub[27] = [{ tag: 'kids', P: [0, 0, 0], L: [0, 0, 0], drift: D0, ease: 'out' },
    { at: 'and', tag: 'waxline', L: [0, 0, 0], trk: ['k20', [0, 1.45, 0], 1], a: -88, e: 4, head: 0.1, drift: D0, ease: 'out' }];
  shot(27, (tag, lt, T0) => {
    if (tag === 'kids') { look('bday', SQ); SET.idle13('mia', SQ.clone(), ryF(v3(0, 0, -1)), lt, { face: 'stare_smile', stance: 0 });
      KR.forEach((id, j) => { const p = kidAt(j); SET.idle13(id, p, ryF(SQ.clone().sub(p)), lt + j, { face: bf('stare', [KBL[j]], { after: 'worried' }), stance: 0 }); });
      ['s20', 's21', 'k12'].forEach((id, j) => SET.idle13(id, SQ.clone().add(v3(-3.2 + j * 3.2, 0, -5.2 - j)), PI * 0.1 * j, lt + j, { face: 'happy', act: 'clap', live: true }));
      const mh = headP('mia'), tg = [...KR.map((id, j) => { const h = headP(id), d = mh.clone().sub(h).setY(0).normalize(), sd = v3(-d.z, 0, d.x);
        return [h.clone().addScaledVector(d, 1.45).addScaledVector(sd, 0.2).add(v3(0, 0.1, 0)), h.clone().add(v3(0, 0.14, 0))]; }),
        [mh.clone().add(v3(0.75, 0.1, -1.25)), mh]];
      let P = tg[0][0].clone(), L = tg[0][1].clone();
      KMV.forEach((t, j) => { const k = sm(t, t + 0.35, T0); if (k > 0) { P.lerp(tg[j + 1][0], k); L.lerp(tg[j + 1][1], k); } });
      setPL(P, L); }
    else { const s = 100 + 0.9 * (T0 - W(27, 'and')); look('bwoods', walkPath(s).p); bell(T0);
      SET.sleepLine(KD.slice(16, 34), walkPath, s, T0, { lanes: 2, gap: 1.6, lane: 1.1 }); E.CUR.fill = 1.1;
      // the lens on the column's outer (left) side, 35 deg ahead of k20's profile, easing round toward the front (the wax in the
      // kids' near ears)
      { const dd = walkPath(s).dir, r = v3(-dd.z, 0, dd.x), th = (35 + 15 * clamp((T0 - W(27, 'and')) / 1.5)) * PI / 180, c = r.multiplyScalar(-Math.cos(th)).addScaledVector(dd, Math.sin(th));
        E.CUR.sub.s.a = Math.atan2(c.x, c.z) * 180 / PI; } } });
  // S41 line 28 ""Tomorrow night," she said, "we stop the bell."" Mia by the window, turned to Daniel on the bed: the window (the
  // far woods) behind her; on "we" a push onto her face. FIX (review): sl13's lens sat in the curtain
  const MW = v3(WIN.x + 0.95, 0, WIN.z + 0.35);
  sub[28] = [{ tag: 'plan', P: A(MW.clone().add(v3(2.7, 2.05, 0.9))), L: A(MW.clone().add(v3(0, 1.85, 0))), drift: D0, ease: 'out',
    beats: [B.push('we', 0.8, 0.8, { lead: -0.1 })] }];
  shot(28, (tag, lt, T0) => { look('bhome', MW); SET.bellRing(T0); SET.idle13('mia', MW.clone().setY(0), ryF(v3(1, 0, 0.25)), lt, { face: 'brave', stance: 0 });
    SET.sitOn('dan', BM.p.clone().add(v3(BM.w / 2 - 0.2, 0, 1.0)), ryF(v3(-0.4, 0, 1)), lt, { face: 'brave' }); warm(MW, 1.8, v3(1.6, 2.0, 0.8)); });

  return { lines: [A0, A1], shots, sub };
}
