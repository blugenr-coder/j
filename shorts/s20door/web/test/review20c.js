// s20 MODEL REVIEW 2 (cast + role bodies + poses): the cast20.js helpers staged at the STAGING.md lenses (lines 0-37) on the
// real #20 world (square20 + world20 + stompers20; sets.js untouched). Slot = the STAGING line where it exists; spares hold extra
// angles. Run:  TEST=review20c STILLS=<dir> SHOTS=0,2,... FRAC=0.5 node src/render.js stills 540 960
// Checks print 'RVW <slot> ...' (console.warn): feet over the floor, Daniel's head vs the Puff ball, hair colour.
import { world20 } from '../story/m20/world20.js';
import { roles20 } from '../story/m20/roles20.js';
import { stompers20 } from '../story/m20/stompers20.js';
export default function (E, T) {
  const { THREE, v3, PI, look, cam, S, SET, CH } = E;
  if (!SET.world20Reset) world20(E, {}); if (!SET.role20) roles20(E); if (!SET.stompRig20) stompers20(E);
  if (SET.desatWorld) SET.desatWorld();
  const sq = SET.sq, MAP = SET.MAP, ST = SET.stompers20, LOG = {};
  const once = (i, what, v) => { if (LOG[i + what]) return; LOG[i + what] = 1; console.warn(`RVW ${i} ${what}: ${typeof v === 'string' ? v : JSON.stringify(v)}`); };
  const faceTo = (p, P) => Math.atan2(p.x - P.x, p.z - P.z);   // ry so that the R6 front (-Z local -> world) looks at P
  const G = (x, z) => { const p = sq(x, 0, z); p.y = SET.gy(p.x, p.z); return p; };
  const st = (id, p, P, t, face = 'normal', o = {}) => { if (!CH[id]) return null; const ch = S(id, p, o.ry ?? faceTo(p, P), { t, face, calm: true, ...(o.pose || {}) });
    SET.role20(id, o.role || null, o.ro || {}); SET.groundFeet(id); return ch; };
  const feet = ids => ids.filter(id => CH[id]).map(id => id + ' ' + (SET.footY(id) - SET.gy(CH[id].g.position.x, CH[id].g.position.z)).toFixed(3)).join(' ');
  { const prev = E.scene.onBeforeRender; let hair = null; E.scene.onBeforeRender = (...a) => { if (prev) prev(...a); const n = E.curLookName;
      if (!hair) CH.dan.g.traverse(m => { if (m.isMesh && /Accessory/.test(m.name) && !/glass/i.test(m.name)) hair = m; });
      if (hair && !LOG['hair' + n]) { LOG['hair' + n] = 1; console.warn('RVW hair', n, hair.material.color.getHexString(), JSON.stringify(hair.material.userData)); } }; }
  const views = {
    // 0 HOOK frame 0: a kid mid-step through the Door, red flash 0.35; the queue behind
    0: { look: 'fday', P: sq(2.6, 1.55, -7.6), L: sq(0, 1.7, -12), run(t) { SET.marks20('day1');
        SET.walkThrough20('v30', { p: sq(0, 0.32, -12), ry: PI }, 0.5, t); SET.roleFlash20(sq(0, 1.5, -11.6), 'brick', 0.35);
        ['k1', 'k2', 'k4', 'k5'].forEach((id, k) => st(id, G(0.2 * (k % 2 ? 1 : -1), -14.2 - 1.1 * k), sq(0, 1, 0), t + k, 'happy')); } },
    // 2 four kids through the Door, one per colour (the roles readable at a glance from the staging distance)
    2: { look: 'fday', P: sq(3.2, 2.4, -0.5), L: sq(0, 3.2, -11), run(t) { SET.marks20('day1');
        st('v28', G(-3.6, -8.4), sq(3, 2, 0), t, 'proud', { role: 'brick' });
        st('v33', G(-1.2, -7.4), sq(3, 2, 0), t + 1, 'happy', { role: 'stilt', ro: { leg: 8.4 } });
        st('v34', G(1.6, -8.0), sq(3, 2, 0), t + 2, 'happy', { role: 'stretch', ro: { extL: 1.6, extR: 1.6 } });
        st('v35', G(4.0, -8.6), sq(3, 2, 0), t + 3, 'happy', { role: 'puff', ro: { float: 0.4, bob: 1, t } });
        SET.walkThrough20('v31', { p: sq(0, 0.32, -12), ry: PI }, 0.55, t); SET.role20('v31', 'brick'); SET.groundFeet('v31'); SET.roleFlash20(sq(0, 1.5, -11.4), 'brick', 0.5); } },
    // 3 BRICK side-on (brushing off his shoulder)
    3: { look: 'fday', P: sq(6.5, 1.7, 6), L: sq(1.5, 1.3, 3), run(t) { SET.marks20('day1'); st('v28', G(1.5, 3), sq(8, 1, 6), t, 'proud', { role: 'brick' }); } },
    // 4 STILT: legs 8.4 (hip at a roof), beside the W-row house z 6, low on the lane looking up
    4: { look: 'fday', P: sq(-18, 1.4, 14), L: sq(-26, 6.5, 5), run(t) { SET.marks20('day1'); st('v33', G(-25.5, 7), sq(-18, 1, 14), t, 'happy', { role: 'stilt', ro: { leg: 8.4 } }); } },
    // 5 STRETCH: over his shoulder looking E, both arms shot to the balcony (45 m)
    5: { look: 'fday', P: sq(-18.5, 2.6, 6.5), L: sq(8, 4.0, 5), run(t) { SET.marks20('day1'); const B = MAP.Balcony.clone();
        st('v34', G(-14, 4), B, t, 'happy', { role: 'stretch', ro: { toL: B.clone().add(v3(-0.6, 0.6, -0.4)), toR: B.clone().add(v3(-0.6, 0.6, 0.4)) } }); } },
    // 6 PUFF floating up (float 4) with the little kids, crane
    6: { look: 'fday', P: sq(-16, 5.5, 12), L: sq(-24, 6, 5), run(t) { SET.marks20('day1');
        st('v35', G(-23, 6), sq(-16, 5, 12), t, 'happy', { role: 'puff', ro: { float: 4, bob: 1, t } });
        st('lk1', G(-21, 7.5), sq(-16, 5, 12), t, 'happy'); } },
    // 7 the wall at night: Brick kids asleep in the gaps (snore)
    7: { look: 'fnight', night: 1, moon: 0.5, P: sq(-11, 1.7, -24.5), L: sq(-15, 1.4, -29), run(t) { SET.marks20('night1');
        MAP.WallGaps.slice().sort((a, b) => Math.abs(a.x - sq(-15, 0, 0).x) - Math.abs(b.x - sq(-15, 0, 0).x)).slice(0, 2).forEach((p, k) => st(['v28', 'v30', 'v31'][k], p.clone(), p.clone().add(v3(0, 0, 10)), t + k, 'snore', { role: 'brick' })); } },
    // 9 the bedroom: Mom holding up the hoodie on Daniel in front of the mirror (baggy)
    9: { look: 'froom', bedroom: 1, run(t) { SET.hoodie20('baggy'); const Mr = MAP.Mirror20; if (!Mr) return;
        st('dan', Mr.dan, Mr.p, t, 'flat'); SET.momHoodie20('mom', 'dan', t); } },
    // 12b the bedroom from the mirror side (front): Mom behind him, hands on the hoodie's shoulders (spare slot 12 -> moved: 25)
    25: { look: 'froom', bedroom: 2, run(t) { SET.hoodie20('baggy'); const Mr = MAP.Mirror20; if (!Mr) return; st('dan', Mr.dan, Mr.p, t, 'flat'); SET.momHoodie20('mom', 'dan', t); } },
    // 10 the birthday line from the side (x -6); Kyle (Brick) crack; Mia waving in the crowd
    10: { look: 'fday', P: sq(-6, 1.9, -3.5), L: sq(0, 1.4, -9), run(t) { SET.marks20('day1'); SET.hoodie20('baggy');
        ['k1', 'k2', 'k3', 'k6'].forEach((id, k) => st(id, G(0, -6 + 1.15 * k), sq(0, 1, -12), t + k, 'happy'));
        st('dan', G(0, -1.4), sq(0, 1, -12), t, 'normal');
        SET.crackKnuckles20('v29', G(1.4, -9.0), faceTo(G(1.4, -9), sq(-6, 1, -3.5)), t, { t0: [t - 0.3] }); SET.role20('v29', 'brick'); SET.groundFeet('v29');
        st('mia', G(-3.2, -4.6), sq(-6, 1, -3), t, 'grin', { pose: { act: [[-1, 'wave', {}]] } }); } },
    // 11 the BONK side-on wide (the arch towering over him)
    11: { look: 'fday', P: sq(4.2, 1.9, -6.4), L: sq(0, 2.3, -12), run(t) { SET.marks20('day1'); SET.hoodie20('baggy'); SET.bonk20('dan', { p: sq(0, 0.32, -12), ry: PI }, 0.52, t); } },
    // 12 stepping out the front, no flash, sleeves flapping
    12: { look: 'fday', P: sq(0.8, 1.7, -6.2), L: sq(0, 1.5, -11), run(t) { SET.marks20('day1'); SET.hoodie20('baggy', { flap: 1 }); SET.walkThrough20('dan', { p: sq(0, 0.32, -12), ry: PI }, 0.8, t, { face: 'flat' }); } },
    // 13 Kyle (Brick) points + mimes a door, 3/4
    13: { look: 'fday', P: sq(4.2, 1.8, -1.0), L: sq(1.6, 1.5, -5), run(t) { SET.marks20('day1'); SET.hoodie20('baggy');
        st('dan', G(-1.2, -5.8), sq(1.5, 1, -4.5), t, 'sad');
        SET.pointLaugh20('v29', G(1.6, -4.6), faceTo(G(1.6, -4.6), sq(3.5, 1, -1)), CH.dan.P.HeadMesh.getWorldPosition(v3()), t); SET.role20('v29', 'brick'); SET.groundFeet('v29'); } },
    // 14 the Mayor pats Daniel's head + the mop; crowd laughing
    14: { look: 'fday', P: sq(1.2, 1.8, -1.8), L: sq(0.2, 1.6, -6.5), run(t) { SET.marks20('day1'); SET.hoodie20('baggy');
        st('dan', G(-0.6, -6.4), sq(1.2, 1, -1.8), t, 'sad', { ry: PI / 2 + 0.5 }); st('mayor', G(0.9, -6.9), sq(-0.6, 1, -6.4), t, 'laugh');
        SET.laugh20('mayor', G(0.9, -6.9), faceTo(G(0.9, -6.9), G(-0.6, -6.4)), t); SET.patMop20('mayor', 'dan', 0.75, t);
        SET.laugh20('k1', G(-3.0, -8.2), faceTo(G(-3, -8.2), G(0, -6.5)), t); SET.laugh20('v0', G(3.4, -8.4), faceTo(G(3.4, -8.4), G(0, -6.5)), t + 0.4); } },
    // 15 the marker on the forehead: a close-ish 2-shot (faces ~30 %)
    15: { look: 'fday', P: sq(-1.9, 1.85, -3.6), L: sq(-0.2, 1.7, -6.0), run(t) { SET.marks20('day1'); SET.hoodie20('baggy');
        st('dan', G(0, -6), sq(2, 1, -2.8), t, 'lip'); const pd = CH.dan.g.position, f = v3(-Math.sin(CH.dan.g.rotation.y), 0, -Math.cos(CH.dan.g.rotation.y));
        const kp = pd.clone().addScaledVector(f, 0.95).add(v3(-0.6, 0, 0)); kp.y = SET.gy(kp.x, kp.z); st('k3', kp, pd, t, 'laugh'); SET.drawForehead20('k3', 'dan', 0.6, t); } },
    // 16 night 1: Daniel runs to the wall with the mop (low front)
    16: { look: 'fnight', night: 1, moon: 0.5, P: sq(12.2, 1.3, -18.6), L: sq(11.3, 1.5, -13.5), run(t) { SET.marks20('night1'); SET.hoodie20('baggy');
        SET.sprint20('dan', G(11.5, -13.5), PI, t * 4, t, { face: 'brave' }); const h = SET.hand('dan', 'ArmR'); SET.mop20(h.clone().add(v3(0, 0.55, 0)), new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -0.7)); } },
    // 17 the hood carry: follow them up (side)
    17: { look: 'fnight', night: 1, moon: 0.5, P: sq(5.5, 3.2, 8.5), L: sq(1.5, 3.2, 3.5), run(t) { SET.marks20('night1'); SET.hoodie20('baggy');
        const r = SET.hoodCarry20('v35', 'dan', G(1.5, 3.5), PI + 0.3, t, { float: 2.2, pat: 1 });
        let ball = null; CH.v35.g.traverse(n => { if (n.name === 'PuffBall') ball = n; }); const hd = CH.dan.P.HeadMesh.getWorldPosition(v3()); once(17, 'head-ball', { d: +hd.distanceTo(ball.getWorldPosition(v3())).toFixed(2), R: +(0.5 * ball.getWorldScale(v3()).x).toFixed(2) }); } },
    // 1 the hood carry from the front (spare)
    1: { look: 'fnight', night: 1, moon: 0.5, P: sq(1.0, 2.6, 10.5), L: sq(1.5, 3.0, 3.5), run(t) { SET.marks20('night1'); SET.hoodie20('baggy');
        SET.hoodCarry20('v35', 'dan', G(1.5, 3.5), PI + 0.3, t, { float: 2.2, pat: 1 }); } },
    // 18 Daniel dripping wet in the foreground, the Door + the Mayor behind
    18: { look: 'fnight', night: 1, moon: 0.5, P: sq(-2.2, 1.7, 0.2), L: sq(0, 1.6, -8), run(t) { SET.marks20('night1'); SET.hoodie20('baggy');
        SET.wet20('dan', 1); SET.foreheadDoor20(1, { drip: 1 }); st('dan', G(-1.2, -2.2), sq(-2, 1, 2), t, 'flat'); st('mayor', G(1.6, -8.6), sq(1, 0, -7), t, 'normal'); } },
    // 19 mopping by the Door (low over the bucket)
    19: { look: 'fday', P: sq(2.6, 0.9, -4.8), L: sq(0.6, 1.6, -11), run(t) { SET.marks20('day2'); SET.hoodie20('baggy'); SET.mopping20('dan', G(1.2, -8.2), PI + 0.5, t); } },
    // 20 the palm on the planks (close)
    20: { look: 'fday', P: sq(1.6, 1.6, -9.6), L: sq(0.3, 1.4, -11.8), run(t) { SET.marks20('day2'); SET.hoodie20('baggy');
        SET.palmOn20('dan', sq(0.3, 0.32, -11.25), PI, sq(0.35, 1.35, -11.95), v3(0, 0, 1), t); } },
    // 23 looking at the sleeves (night 2, 'short'): medium, face ~25 %
    23: { look: 'fnight', night: 1, moon: 0.75, P: sq(9.6, 1.8, -21.4), L: sq(8.9, 1.5, -24.4), run(t) { SET.marks20('night2'); SET.hoodie20('short'); SET.lookSleeves20('dan', G(9, -24.6), faceTo(G(9, -24.6), sq(9.6, 1, -21)), t); } },
    // 26 the Stomper's fist round Kyle (Brick): low under the arm
    26: { look: 'fnight', night: 1, moon: 1, P: sq(2.5, 1.6, 9.5), L: sq(8, 9, -4), run(t) { SET.marks20('night3', { walk: false });
        SET.stompGrab20(ST[0], { p: sq(10, 0.02, -8), yaw: -0.3, t: 2.0, kid: 'v29', kidAt: sq(9, 0.02, 4) }); SET.role20('v29', 'brick'); } },
    // 30 Kyle in the fist yelling, close beside the Stomper's head
    30: { look: 'fnight', night: 1, moon: 1, run(t) { SET.marks20('night3', { walk: false });
        const r = SET.stompGrab20(ST[0], { p: sq(10, 0.02, -8), yaw: -0.3, t: 2.4, kid: 'v29', kidAt: sq(9, 0.02, 4) }); SET.role20('v29', 'brick');
        CH.v29.setFace && CH.v29.setFace('yell'); const C = r.C || CH.v29.P.HeadMesh.getWorldPosition(v3()); return [C.clone().add(v3(-4.2, 0.8, 4.6)), C.clone().add(v3(0, 0.4, 0))]; } },
    // 27 the crowd behind the fountain + Daniel sprinting (low front)
    27: { look: 'fnight', night: 1, moon: 1, P: sq(4.5, 1.2, 15.5), L: sq(1, 1.2, 7), run(t) { SET.marks20('night3', { walk: false }); SET.hoodie20('baggy');
        const c = MAP.Fountain; ['k1', 'k2', 'v0', 'v3', 'mia'].forEach((id, k) => { const a = PI + 0.25 * (k - 2), p = c.clone().add(v3(Math.sin(a) * 5.3, 0, -Math.cos(a) * 5.3)); p.y = SET.gy(p.x, p.z);
          SET.hideFountain20(id, p, faceTo(p, c), t + k, { rim: MAP.FountainRimY, peek: 0.7 }); });
        SET.sprint20('dan', G(3.2, 12.5), PI - 0.4, t * 4, t); } },
    // 32 the grow at k 0.35 (fit), low, tilting up
    32: { look: 'fnight', night: 1, moon: 1, P: sq(4, 1.0, 9), L: sq(2.5, 8, 0), run(t) { SET.marks20('night3', { walk: false }); const r = SET.grow20('dan', G(2.5, 0), faceTo(G(2.5, 0), sq(4, 1, 9)), 0.35, t); once(32, 'grow', { s: +r.s.toFixed(2) }); } },
    // 35 giant Daniel where the wall was, wide from the square (sheepish, crop top), the full moon
    35: { look: 'fnight', night: 1, moon: 1, P: sq(5, 2.4, 40), L: sq(0, 26, -29), run(t) { SET.marks20('night3', { walk: false }); SET.wall20 && SET.wall20('shattered'); SET.bunting20On = false;
        const r = SET.grow20('dan', G(0, -29), PI, 1, t, { face: 'sheepish' }); once(35, 'giant', { s: +r.s.toFixed(1), h: +(SET.bodyH('dan') * r.s).toFixed(1) }); } },
    // 34 giant Daniel's face at night (glasses + hair), from the square, up close-ish
    34: { look: 'fnight', night: 1, moon: 1, P: sq(4, 40, -4), L: sq(0, 44, -29), run(t) { SET.marks20('night3', { walk: false }); SET.bunting20On = false; SET.grow20('dan', G(0, -29), PI, 1, t, { face: 'sheepish' }); } },
    // 36 MORNING: giant Daniel sitting cross-legged at z -40, Kyle on his shoulder with the thermos; wide from the square
    36: { look: 'fsun', moon: 1, P: sq(6, 3.0, 18), L: sq(0, 22, -40), run(t) { SET.marks20('morning'); SET.morning20 && SET.morning20(true); SET.moon20 && SET.moon20(1, { day: true }); SET.bunting20On = false;
        SET.hoodie20('crop'); SET.sitCross20('dan', G(0, -40), PI, t, { s: 25 }); SET.shoulderRide20('v29', 'dan', t, { offer: 0.7 }); } },
    // 33 the shoulder ride close (Kyle + thermos) + giant Daniel's face in the morning light
    33: { look: 'fsun', moon: 1, run(t) { SET.marks20('morning'); SET.morning20 && SET.morning20(true); SET.bunting20On = false;
        SET.hoodie20('crop'); SET.sitCross20('dan', G(0, -40), PI, t, { s: 25 }); SET.shoulderRide20('v29', 'dan', t, { offer: 0.7 });
        const k = CH.v29.P.HeadMesh.getWorldPosition(v3()); const bt = SET.torsoPt19('v29', 0, -1, 0);
        const rc = new THREE.Raycaster(bt.clone().add(v3(0, 30, 0)), v3(0, -1, 0)); const hs = rc.intersectObject(CH.dan.g, true).slice(0, 6).map(h => { let vis = true; for (let q = h.object; q; q = q.parent) if (!q.visible) vis = false; return h.object.name + (vis ? '' : '(hid)') + (h.object.material.visible === false ? '(mv)' : '') + '@' + h.point.y.toFixed(2); });
        once(33, 'ride', { butt: +bt.y.toFixed(2), head: +k.y.toFixed(2), hits: hs });
        return [k.clone().add(v3(4, 2.5, 7)), k.clone().add(v3(1.5, 0, -1))]; } },
    // 37 Mia skips through the NEW door, from the south (three phases: 37, 8, 24)
    37: { look: 'fsun', P: sq(1.2, 1.5, -2.6), L: sq(0, 1.2, -9), run(t) { SET.marks20('morning'); SET.morning20 && SET.morning20(true); SET.skip20('mia', G(0.1, -7.6), PI, 0, t); } },
    8: { look: 'fsun', P: sq(1.2, 1.5, -2.6), L: sq(0, 1.2, -9), run(t) { SET.marks20('morning'); SET.morning20 && SET.morning20(true); SET.skip20('mia', G(0.1, -7.6), PI, 0, t + 0.21); } },
    24: { look: 'fsun', P: sq(1.2, 1.5, -2.6), L: sq(0, 1.2, -9), run(t) { SET.marks20('morning'); SET.morning20 && SET.morning20(true); SET.skip20('mia', G(0.1, -7.6), PI, 0, t + 0.43); } },
    // 21 Kyle before the Door (face, spiky red hair, black T) next to Daniel: the 2-shot of line 10's queue, close
    21: { look: 'fday', P: sq(0.6, 1.75, -3.6), L: sq(0.2, 1.75, -6.4), run(t) { SET.marks20('day1'); SET.hoodie20('baggy'); st('dan', G(-0.5, -6.4), sq(0.6, 1, -3), t, 'normal'); st('v29', G(0.8, -6.7), sq(0.6, 1, -3), t, 'smirk'); } },
    // 22 Mia close (pigtails, grin)
    22: { look: 'fday', P: sq(0.3, 1.25, -4.6), L: sq(0, 1.15, -6.6), run(t) { SET.marks20('day1'); st('mia', G(0, -6.6), sq(0.3, 1, -4), t, 'grin'); } },
  };
  for (const [i, v] of Object.entries(views)) {
    const SB = { tag: 'rv', P: (v.P || v3()).toArray(), L: (v.L || v3()).toArray(), drift: 0 };
    T.SHOTS[i] = (u, tt) => {
      SET.world20Reset(tt); look(v.look, v.L || MAP.Bedroom20);
      SET.night20(v.night || 0); if (SET.moon20) SET.moon20(v.moon ?? 1); SET.ridgeNight20(v.look === 'fnight' ? 0.5 : 1); SET.doorLight20(0);
      if (!v.bedroom) SET.bunting20On = true;
      const t = 1.3; const r = v.run(t);
      if (r) { SB.P = r[0].toArray(); SB.L = r[1].toArray(); look(v.look, r[1]); }
      if (v.bedroom) { const Mr = MAP.Mirror20, c = E.camera, f = MAP.BedroomFloor20; if (v.bedroom === 2) { c.position.set(Mr.p.x + 0.35, f + 1.55, Mr.p.z + 0.9); c.lookAt(Mr.dan.x + 0.2, f + 1.5, Mr.dan.z - 0.2); } else { c.position.set(Mr.p.x + 0.9, f + 1.75, Mr.p.z + 2.7); c.lookAt(Mr.p.x + 1.1, f + 1.35, Mr.p.z - 0.3); } c.fov = 85; c.updateProjectionMatrix(); E.CUR.camDone = true; }
      else cam();
      SET.world20After(tt);
      if (i === '21' || i === '33') { const L = []; for (const id of ['v29', 'dan']) CH[id].P.Head.traverse(n => { if (n.isMesh) { let vis = true; for (let q = n; q; q = q.parent) if (!q.visible) vis = false;
          L.push(id + ':' + n.name + (vis && n.material.visible !== false ? '' : '(hid)') + '#' + (n.material.color ? n.material.color.getHexString() : '') + (n.material.map ? 'm' : '')); } }); once(i, 'heads', L.join(' ')); }
      once(i, 'feet', feet(['dan', 'v29', 'mia', 'mom', 'mayor', 'v28', 'v30', 'v31', 'v33', 'v34', 'v35', 'k1', 'k3']));
    };
    T.SUB[i] = [SB];
  }
}
