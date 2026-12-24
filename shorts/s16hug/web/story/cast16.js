// s16 "Hug Before Midnight": THE CAST (cast part). Built on cast14.js (which runs cast12's castSetup: round faces, Mia 0.76,
// SET.clash / selfClash / reach2 / hug ... + the face flip fix), extended for #16. sets.js: cast(E) calls cast16(E) (instead of
// cast14), reset(E, t, i) calls castReset16(E) FIRST, after(E, t, i) calls castAfter16(E). ASSETS includes CAST16_ASSETS.
// Everything is a pure function of the arguments (t, k, word times passed in by the acts): nothing is carried frame to frame;
// the few solver caches are filled from a CANONICAL pose (t = 0, no sway), never from the frame being rendered, so chunked /
// parallel renders give the same picture.
//
// WHO (ids)       avatar         look (#16)                                                                height (x Daniel)
//   dan           av2_daniel     blue hoodie, 3D ROUND GLASSES (a real frame on his face: rims follow the face, bridge,
//                                temples) + the dg_ faces. Glasses ON in every frame unless a shot calls SET.glassesOff /
//                                SET.glassesFly (5, 27, 34) / SET.glassesCatch (35)                                      1.00
//   mia           av2_sophie     PINK quilted PUFFER (t16_puffer, fur collar), PINK MITTENS (t16_mitten). SET.mittens('mia',
//                                mode) per frame; DEFAULT 'left' (this year: the right one is in Leo's fist; STAGING §0).
//                                Last year before W(7,'slipped'): 'pair'. 'right' / 'none' exist                        0.81
//   leo           av2_friend     RED knit beanie with a white pom-pom, a red / cream striped scarf (Daniel's size). As a statue:
//                                SET.ice('leo', 1, ...) turns the wear to ice too. SET.fistMitten('leo', 'blob' | 'mitten')    1.00
//   mom           av2_mom        plum puffer + a mustard scarf                                                          1.19
//   dad           av2_dad        navy puffer + a grey beanie (NO #14 apron, NO burnt brows: switched off every frame)   1.25
//   fenn          av_gary        Mr. Fenn: his own clothes (he ran out of the restroom!), SET.fennRoll(mode, o)          1.2
//   s_hugger      av_rosa        the woman who hugs a statue: teal puffer + earmuffs                                    1.04
//   s_phone / s_sneeze / s_a / s_c / s_lone (adults), s_b (a kid): winter wear (they froze in it)
//   crowd v0..v35, t1..t6: WINTER WEAR by a seeded table (beanies / earmuffs / scarves / puffers, 14 colours); adults are
//                                sized in pairs (crowd16 pairs ADULTS[2k] with ADULTS[2k + 1]): the first of each pair 1.16-1.24,
//                                the second 0.98-1.05, so every adult couple has a real height difference (the hug rig needs
//                                it: rigid R6 arms of the same height always cross, docs/CAST16.md); kids 0.72-0.9
//
// FACES (short names, any character; Daniel gets the glasses version automatically, and the PLAIN one while his glasses are
// off): angry, determined, wobble (Mia's chin), embarrassed (Mr. Fenn), huh (Leo thawed), blink, squint (Daniel without his
// glasses), wail (Mia crying hard) (src/faces_r16.py) + cast14 / cast12 / engine faces (happy, grin, shock, gasp, tears,
// cry_smile, scream, terror, fright, laugh, brave, worried_open ...).
//
// PROPS / WEAR (per frame, reset puts them back):
//   SET.glassesOn(id, on)                Daniel's glasses on his face (true, default every frame) / gone (false: plain face)
//   SET.glassesFly(id, dt, o)            dt = t - W(...) (the knock): dt < 0 on the face; 0.. the frame pops off the face on an arc
//                                        (o.dir world dir of the throw, default up + the facing; o.v speed, o.spin) and lands
//                                        flat in the snow (o.ground 0.02). o.at (world launch point; default: where the face is
//                                        now). Face plain from dt 0 ('squint' unless o.face). Returns { p, landed }
//   SET.glassesCatch(catcher, id, dt, dtc, o)  as glassesFly, but the arc ends IN the catcher's right hand at dt = dtc
//                                        (hand point of this frame); after that he holds them (by the bridge) in that hand.
//                                        Pose the catcher with SET.catchPose first. Returns { p, caught }
//   SET.mittens(id, mode)                'pair' | 'left' | 'right' | 'none' for this frame (Mia default 'left')
//   SET.fistMitten(id, mode, arm)        the pink thing in a fist (default Leo, 'ArmL'): 'blob' (a small crumpled pink lump, only
//                                        the cuff end: could be candy, before line 18) | 'mitten' (the whole mitten hanging out of
//                                        the fist: thumb, cuff, pom-pom: line 18 on) | 'none'
//   SET.fennRoll(mode, o)                Mr. Fenn's toilet paper (t16_tp_roll): 'raised' (in his raised right hand, the ribbon
//                                        trailing) | 'held' (in front of his chest, looking at it) | 'put' (lying at o.at, world,
//                                        o.ry) | 'none'
//   SET.mouth(id)                        { p, dir } the mouth point (breath fog, the scream)
//
// POSES (call after nothing / instead of S(); every helper places the character(s) itself; o.face overrides the default face):
//   SET.hug16(a, b, p, ry, t, o)         a 2-person hug of ANY pair: the taller one at p facing ry, the shorter in front, the
//                                        cast12 rig (small's arms round big's neck, big's hands round small's waist), the spacing
//                                        + arm targets refined by a clash search per height pair (cached from the canonical
//                                        pose). o.lift (Mia: feet off the ground), o.squeeze 0..1 (a squeeze pulse: closer,
//                                        heads in), o.bf / o.sf faces. Returns { clash } with o.check
//   SET.hugAA is re-pointed to SET.hug16 (crowd16's adult pairs: clash-free now that the pairs differ in height)
//   SET.familyHug(ids, c, ry, t, o)      line 6: a family group hug, every face to the lens side (ry = the way Dad faces):
//                                        Dad (ids[0]) in the middle, Daniel (ids[1]) side-hugging his right, Leo (ids[2]) his left,
//                                        Dad's arms round their shoulders from behind, Mom (ids[3]) beyond Daniel lifting Mia
//                                        (ids[4]) in a hug (o.momX / momZ / momYaw, o.miaHeadY). Returns { clash } (review 2: v2)
//   SET.chainHug(c, t, o)                23-31: Daniel hugging ice Leo from Leo's LEFT side (Leo posed by SET.leoStatue or the
//                                        caller FIRST), o.mia 0..1 (Mia runs in from behind, 1 = slammed into his back, arms
//                                        round his waist), o.parents 0..1 (Mom + Dad come round from behind / the far side and
//                                        wrap round the kids, 1 = wrapped), o.slam (dt since the slam: Daniel's jolt), o.faces,
//                                        o.look: +1 (default) the faces (Daniel, Mia, Dad) turn to Leo's FRONT side and Mom stands
//                                        on the far side (lenses that see Leo's face: 23-26, 29-31); -1 the faces turn behind
//                                        Leo and Mom stands on his front side (the SSW crane with the tower, 28). Returns { clash }
//   SET.leoStatue(p, ry, t, o)           Leo in THE pose (right arm out 25° above horizontal, left fist down-forward), ice on
//                                        (o.ice 1) with snow o.snow (0.7), the fist prop o.fist ('blob' default)
//   SET.hugStatue(id, statue, t, o)      a person hugs a (posed) statue: arms round its neck / upper back, cheek on it;
//                                        o.side (yaw offset). The statue does not hug back. Returns { clash }
//   SET.legHug(id, statue, t, o)         Mia kneeling at the statue's leg, both arms round its shin, cheek on it (o.leg 'LegL')
//   SET.push16(pusher, victim, P, ry, k, t, o)  the shove (16, 21): pusher at P facing ry, the victim in front; k 0..0.4 the
//                                        wind-up (hand on her back), 0.4..0.55 the thrust (lunge, arm to THE angle: x 2.02, z
//                                        0.1 = Leo's statue pose), after that the follow-through held. The victim flies forward
//                                        (o.to: where she lands, e.g. Dad's hands; feet off, body pitched, arms reaching).
//                                        o.hands 2 = a two-hand shove. Returns { victimP }
//   SET.dragBy(lead, kid, A, B, u, t, o) Leo dragging Mia by the hand through the crowd (16): lead runs A -> B, the kid behind,
//                                        hand in hand (her bare / mittened hand in his left)
//   SET.weave(id, path, u, t, o)         running through a crowd along a polyline (u 0..1 of its length): run clip locked to the
//                                        ground, a sideways weave (o.amp, o.per), leaning into it, arms pumping, o.dodge times
//   SET.shrug(id, p, ry, t, k, o)        palms up, shoulders up, head tilt ("candy")
//   SET.walkAway(id, A, B, u, t, o)      walking away angry: fast stiff walk, head down, fists, face 'angry'
//   SET.cry(id, p, ry, t, o)             crying: hands to the eyes (o.hands), shoulders heaving, head down, face 'wail' / 'tears'
//   SET.scream(id, p, ry, t, o)          screaming a name: leaning forward, one arm reaching out at o.at, face 'scream'
//   SET.surprised(id, k)                 on top of any pose: the jolt back (head back, hands up a little), face 'shock'
//   SET.blinkAt(id, t, o)                on top of any pose: a natural blink every 2.6-4 s (or o.at: a blink at that time)
//   SET.catchPose(id, p, ry, t, dtc, o)  35: reaching up with the right hand to where the glasses arrive at dt 0 (o.at world),
//                                        closing on them, then bringing them down in front of his chest (o.give 0..1: holds
//                                        them out toward o.to)
import { cast14, castReset14, castAfter14 } from './cast14.js';

export const CAST16_ASSETS = ['t16_puffer', 't16_beanie', 't16_scarf', 't16_earmuffs', 't16_mitten', 't16_tp_roll'];

// ------------------------------------------------------------------------------------------------------------------ faces
const FACES16 = ['r16_angry', 'r16_determined', 'r16_wobble', 'r16_embarrassed', 'r16_huh', 'r16_blink', 'r16_squint', 'r16_wail'];
const SHORT16 = { angry: 'r16_angry', determined: 'r16_determined', wobble: 'r16_wobble', embarrassed: 'r16_embarrassed', huh: 'r16_huh', blink: 'r16_blink', squint: 'r16_squint', wail: 'r16_wail' };
const NO_DG = new Set(['r16_squint']);
const IMGS = {};
await Promise.all([...FACES16, ...FACES16.filter(n => !NO_DG.has(n)).map(n => 'dg_' + n)].map(async n => {
  try { const im = new Image(); im.src = new URL(`../../faces/${n}.png`, import.meta.url).href; await im.decode(); IMGS[n] = im; }
  catch (e) { console.warn('cast16: face not loaded', n); } }));

// ------------------------------------------------------------------------------------------------------------------ wear table
// [id, coat colour | 0, coat variant ('hood' | 'fur' | 0), hat ('beanie' | 'muffs' | 0), hat colour, scarf colour | 0]
const PAL = [0xc8323c, 0x2f5fa8, 0x3d8a55, 0xe0a030, 0x7a3f8c, 0x2a9aa0, 0xd8d2c4, 0x404452, 0xb04a7a, 0x8a5a34, 0x5a7ab8, 0xe87040, 0x6a8a3a, 0x9a2a40];
const NAMED_WEAR = {
  mia: { coat: 0xff86b4, cv: 'fur', rib: 0xf06aa0 },
  leo: { hat: 'beanie', hatC: 0xd42a30, cuffC: 0xf2ece0, pomC: 0xfbf8f2, scarf: 0xd42a30 },
  mom: { coat: 0x7c3f7a, cv: 'hood', scarf: 0xe0a830 },
  dad: { coat: 0x2c3a5c, cv: 'hood', hat: 'beanie', hatC: 0x6a6e74, cuffC: 0x55595e, pomC: 0x8a8e94 },
  s_hugger: { coat: 0x2a8a8e, cv: 'hood', hat: 'muffs', hatC: 0xf2ece4 },
  s_phone: { coat: 0x404452, cv: 'hood', scarf: 0x9a2a40 }, s_sneeze: { hat: 'beanie', hatC: 0x5a7ab8, scarf: 0xe87040 },
  s_a: { coat: 0x8a5a34, cv: 'hood', hat: 'beanie', hatC: 0x3d8a55 }, s_b: { coat: 0xe0a030, cv: 'hood', hat: 'beanie', hatC: 0xc8323c },
  s_c: { scarf: 0x2f5fa8, hat: 'muffs', hatC: 0xb04a7a }, s_lone: { coat: 0x5a6a4a, cv: 'hood', scarf: 0xd8d2c4 },
};

let K16 = null;

export function cast16(E) {
  const { THREE, PI, v3, CH, SET } = E;
  const K14 = cast14(E);
  const K = K16 = { E, mit: {}, fist: {}, gl: {}, tp: null, caches: {} };
  const H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const fwdOf = ry => v3(-Math.sin(ry), 0, -Math.cos(ry));
  const rightOf = ry => v3(Math.cos(ry), 0, -Math.sin(ry));
  const ryTo = (a, b) => Math.atan2(b.x - a.x, b.z - a.z) + PI;        // R6: rotY 0 faces -Z; this faces a -> b
  const _q = new THREE.Quaternion(), _e = new THREE.Euler();
  const rotJ = (ch, k, x, y = 0, z = 0) => { _q.setFromEuler(_e.set(x, y, z)); ch.P[k].quaternion.premultiply(_q); };
  const S = (id, p, ry, po) => E.S(id, p, ry, po);
  const wp = (id, k) => { CH[id].g.updateMatrixWorld(true); return CH[id].P[k].getWorldPosition(v3()); };
  const torsoC = id => SET.partBox(id, 'Torso').c;

  // ---------------------------------------------------------------------------------------------- faces
  for (const [n, im] of Object.entries(IMGS)) { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; E.FACES['f_' + n] = t; }
  for (const ch of E.allChars) { const inner = ch.setFace;
    ch.setFace = k => { ch.face16 = k; const s = SHORT16[k];
      if (s) { const g = ch.o.glasses && !NO_DG.has(s) && IMGS['dg_' + s]; return inner('f_' + (g ? 'dg_' : '') + s); }
      return inner(k); }; }
  // re-apply the current face (after the glasses change)
  const refaceNow = ch => { const f = ch.face16 ?? 'normal'; ch.face = null; ch.setFace(f); };

  // ---------------------------------------------------------------------------------------------- heights
  const DH = SET.bodyH('dan');
  const setH = (id, h) => { const ch = CH[id]; if (!ch) return; const inner = ch.g.children[0], h0 = SET.bodyH(id); inner.scale.multiplyScalar(h / h0); ch.sc = inner.scale.x; delete K14.H[id]; SET.bodyH(id); };
  setH('leo', DH * 1.0); setH('mom', DH * 1.19); setH('dad', DH * 1.25);
  setH('fenn', DH * 1.2); setH('s_hugger', DH * 1.2); setH('s_phone', DH * 1.2); setH('s_sneeze', DH * 1.12); setH('s_a', DH * 0.99);
  setH('s_b', DH * 0.88); setH('s_c', DH * 1.15); setH('s_lone', DH * 1.18);
  // the crowd (crowd16 order: ADULTS = v0..v27, t1..t6 in pairs; KIDS = v28..v35)
  const ADULTS = Array.from({ length: 28 }, (_, k) => 'v' + k).concat(['t1', 't2', 't3', 't4', 't5', 't6']);
  ADULTS.forEach((id, k) => setH(id, DH * (k % 2 === 0 ? 1.16 + 0.08 * H(k, 71) : 0.98 + 0.07 * H(k, 72))));
  for (let k = 28; k < 36; k++) setH('v' + k, DH * (0.72 + 0.18 * H(k, 73)));

  // Leo's avatar carries a glasses accessory ('gv'): off (glasses are DANIEL's, nobody else may read as him)
  if (CH.leo) CH.leo.g.traverse(n => { if (/Accessory.?\(gv\)/.test(n.name)) { n.visible = false; n.userData.hide16 = 1; } });
  // ---------------------------------------------------------------------------------------------- Dad: no #14 apron / brows
  const dadPlain = () => { if (K14.apron) for (const o of K14.apron) o.visible = false; if (CH.dad) SET.brows('dad', 'keep'); };

  // ---------------------------------------------------------------------------------------------- WINTER WEAR
  const G = E.G;
  const tint = (m, col) => { const c = m.clone(); c.color = new THREE.Color(col); return c; };
  const headBox = ch => { ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; hm.geometry.computeBoundingBox(); return hm.geometry.boundingBox.clone().applyMatrix4(hm.matrixWorld); };
  const hairOf = ch => ch.P.HeadMesh.children.filter(a => /Accessory/.test(a.name) && !/Glass/i.test(a.name));
  const wear = (id, w) => { const ch = CH[id]; if (!ch || !w) return; const list = [];
    ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); ch.g.updateMatrixWorld(true);
    if (w.coat && G.t16_puffer) { const mats = {};
      const mm = m => { if (mats[m.name]) return mats[m.name];
        if (m.name === 'PufferPaint') return mats[m.name] = tint(m, w.coat);
        if (m.name === 'PufferRib') return mats[m.name] = tint(m, w.rib ?? new THREE.Color(w.coat).multiplyScalar(0.8).getHex());
        return mats[m.name] = m.clone(); };
      for (const [n, j] of [['Coat_Torso', 'Torso'], [w.cv === 'fur' ? 'Coat_FurCollar' : w.cv === 'hood' ? 'Coat_Hood' : null, 'Torso'], ['Coat_ArmL', 'ArmL'], ['Coat_ArmR', 'ArmR']]) {
        if (!n) continue; const src = G.t16_puffer.scene.getObjectByName(n); if (!src || !ch.P[j]) continue;
        // the R6 blocks are square: the round sleeve (r 0.575) / the quilted body would let the block CORNERS poke out between
        // the baffles, so the sleeve is widened round the arm's centre line (x +-0.5) to enclose the corners, the body a little
        const o = src.clone(true); o.name = 'Wear16_' + n; const hold = new THREE.Group(); hold.name = 'Wear16_' + n + '_fit';
        if (j === 'Torso') { hold.scale.set(1.05, 1, 1.16); o.position.set(0, 0, 0); }
        else { const cx = j === 'ArmR' ? 0.5 : -0.5; hold.position.set(cx, 0, 0); hold.scale.set(1.28, 1, 1.28); o.position.set(-cx, 0, 0); }
        hold.add(o); ch.P[j].add(hold);
        o.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.material = mm(m.material); m.name = 'Wear16_' + m.name; m.userData.wear16 = 1; });
        list.push(hold); } }
    if (w.scarf && G.t16_scarf) { const src = G.t16_scarf.scene.getObjectByName(w.coat ? 'ScarfCoat' : 'Scarf');
      if (src) { const o = src.clone(true); o.position.set(0, 0, 0); o.name = 'Wear16_Scarf'; if (w.coat) o.scale.set(1.05, 1, 1.16); ch.P.Torso.add(o); const mats = {};
        o.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.name = 'Wear16_' + m.name; m.userData.wear16 = 1;
          m.material = mats[m.material.name] || (mats[m.material.name] = m.material.name === 'Scarf' ? tint(m.material, w.scarf) : tint(m.material, new THREE.Color(w.scarf).lerp(new THREE.Color(0xffffff), 0.35).getHex())); });
        list.push(o); } }
    if (w.hat) { const name = w.hat === 'muffs' ? 't16_earmuffs' : 't16_beanie', src = G[name];
      if (src) { const hm = ch.P.HeadMesh, bb = headBox(ch), sz = bb.getSize(v3()), c = bb.getCenter(v3());
        // the hat sits on the head block; hair that pokes above the head top goes (the beanie covers it), long hair below the
        // cuff stays. Earmuffs: the band is sized to the hair too, so it sits ON the hair
        let top = bb.max.y, wid = Math.max(sz.x, sz.z);
        const hairs = hairOf(ch); let hb = null;
        for (const a of hairs) { const b = new THREE.Box3().setFromObject(a); hb = hb ? hb.union(b) : b; }
        if (w.hat === 'beanie') { for (const a of hairs) { const b = new THREE.Box3().setFromObject(a); if (b.max.y > bb.max.y + 0.03 && (b.max.y - b.min.y) < sz.y * 1.4) a.visible = false; } }
        else if (hb) { top = Math.max(top, hb.max.y); wid = Math.max(wid, hb.max.x - hb.min.x); }
        const s = wid / 0.54 * (w.hat === 'beanie' ? 1.04 : 1.0);
        const o = src.scene.clone(true); o.name = 'Wear16_Hat'; o.scale.setScalar(s); o.rotation.set(0, PI, 0);
        o.position.set(c.x, w.hat === 'beanie' ? bb.max.y - sz.y * 0.34 : top + 0.01, c.z + (w.hat === 'beanie' ? 0.01 : 0)); E.world.add(o); o.updateMatrixWorld(true);
        const mats = {};
        o.traverse(m => { if (!m.isMesh) return; m.castShadow = m.receiveShadow = true; m.name = 'Wear16_' + m.name; m.userData.wear16 = 1; const nm = m.material.name;
          m.material = mats[nm] || (mats[nm] = nm === 'Knit' || nm === 'MuffFur' ? tint(m.material, w.hatC) : nm === 'KnitCuff' ? tint(m.material, w.cuffC ?? w.hatC) : nm === 'Pom' ? tint(m.material, w.pomC ?? 0xf6f2ea) : m.material.clone()); });
        hm.attach(o); list.push(o); } }
    ch.wear16 = list; return list; };
  // the crowd's wear: a seeded table so neighbours differ; ~45 % puffers, most hats, most scarves
  const crowdIds = [...ADULTS, ...Array.from({ length: 8 }, (_, k) => 'v' + (28 + k))];
  const WEAR = { ...NAMED_WEAR };
  crowdIds.forEach((id, k) => { if (!CH[id]) return; const h1 = H(k, 501), h2 = H(k, 502), h3 = H(k, 503), h4 = H(k, 504);
    const col = PAL[(k * 5 + 3) % PAL.length], col2 = PAL[(k * 3 + 7) % PAL.length], col3 = PAL[(k * 7 + 1) % PAL.length];
    WEAR[id] = { coat: h1 < 0.45 ? col : 0, cv: h1 < 0.3 ? 'hood' : 'fur', hat: h2 < 0.5 ? 'beanie' : h2 < 0.72 ? 'muffs' : 0, hatC: col2, cuffC: h4 < 0.5 ? 0xf0ece4 : col2, pomC: h4 < 0.6 ? 0xf6f2ea : col3,
      scarf: h3 < 0.7 ? (col3 === col ? col2 : col3) : 0 }; });
  for (const [id, w] of Object.entries(WEAR)) wear(id, w);
  K.WEAR = WEAR;

  // ---------------------------------------------------------------------------------------------- DANIEL'S GLASSES (3D frame)
  // built on his head mesh from the face texture's eye rims (u, v of the drawn eyes -> the head surface by UV lookup, raycasts
  // in front of the face for the rims and beside the head for the temples): the frame follows the face, never inside it
  const buildGlasses = id => { const ch = CH[id]; const hm = ch.P.HeadMesh; ch.g.position.set(0, 0, 0); ch.g.rotation.set(0, 0, 0); ch.g.updateMatrixWorld(true);
    const geo = hm.geometry, pos = geo.attributes.position, uv = geo.attributes.uv, idx = geo.index, nT = idx ? idx.count / 3 : pos.count / 3;
    const vi = (t, j) => idx ? idx.getX(3 * t + j) : 3 * t + j;
    const W = (i) => v3().fromBufferAttribute(pos, i).applyMatrix4(hm.matrixWorld);
    // UV (u, v) -> world point on the FRONT (normal toward -Z) of the head
    const uvPt = (u, v) => { let best = null;
      for (let t = 0; t < nT; t++) { const a = vi(t, 0), b = vi(t, 1), c = vi(t, 2);
        const ua = uv.getX(a), va = uv.getY(a), ub = uv.getX(b), vb = uv.getY(b), uc = uv.getX(c), vc = uv.getY(c);
        const d = (vb - vc) * (ua - uc) + (uc - ub) * (va - vc); if (Math.abs(d) < 1e-12) continue;
        const l1 = ((vb - vc) * (u - uc) + (uc - ub) * (v - vc)) / d, l2 = ((vc - va) * (u - uc) + (ua - uc) * (v - vc)) / d, l3 = 1 - l1 - l2;
        if (l1 < -1e-4 || l2 < -1e-4 || l3 < -1e-4) continue;
        const A = W(a), B = W(b), C = W(c), n = v3().crossVectors(B.clone().sub(A), C.clone().sub(A)).normalize();
        const p = A.multiplyScalar(l1).add(B.multiplyScalar(l2)).add(C.multiplyScalar(l3));
        if (!best || p.z < best.z) best = p; }
      return best; };
    const hb = new THREE.Box3().setFromBufferAttribute(pos).applyMatrix4(hm.matrixWorld), hc = hb.getCenter(v3());
    // which way the face image runs on the UVs: the drawn eyes are above the face centre
    let e1 = uvPt(85.5 / 256, 120 / 256), e2 = uvPt(169.5 / 256, 120 / 256), f1 = uvPt(85.5 / 256, 1 - 120 / 256);
    if (f1 && e1 && f1.y > e1.y) { e1 = f1; e2 = uvPt(169.5 / 256, 1 - 120 / 256); K.glFlip = true; }
    if (!e1 || !e2) { console.warn('cast16: glasses: eye UV not found'); return null; }
    const flip = K.glFlip ? -1 : 1, vOf = y => K.glFlip ? 1 - y / 256 : y / 256;
    const ray = new THREE.Raycaster(); const hit = (o, d) => { ray.set(o, d); const r = ray.intersectObject(hm, false); return r.length ? r[0].point : null; };
    const front = (x, y) => { const h = hit(v3(x, y, hc.z - 5), v3(0, 0, 1)); return h ? h.z : hb.min.z; };
    const M = new THREE.MeshStandardMaterial({ name: 'GlassesFrame', color: 0x18181c, roughness: 0.32, metalness: 0.35 });
    const g = new THREE.Group(); g.name = 'Wear16_Glasses';
    const rimPts = (e, sgnX) => { const px = Math.abs(uvPt((e === e1 ? 85.5 + 34.5 : 169.5 + 34.5) / 256, vOf(120)).x - e.x);
      const pyP = uvPt((e === e1 ? 85.5 : 169.5) / 256, vOf(120 - 30.5)); const py = pyP ? Math.abs(pyP.y - e.y) : px * 0.88; const pts = [];
      for (let k = 0; k < 40; k++) { const a = k / 40 * 2 * PI, x = e.x + px * Math.cos(a), y = e.y + py * Math.sin(a); pts.push(v3(x, y, front(x, y) - 0.016)); }
      return { pts, px, py }; };
    const R1 = rimPts(e1), R2 = rimPts(e2), tube = Math.max(R1.px, R2.px) * 0.085;
    for (const R of [R1, R2]) g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(R.pts, true), 64, tube, 8, true), M));
    // the bridge: from the inner rim edges, arched up over the nose
    const inner = (R, e, s) => R.pts.reduce((b, p) => (s * (p.x - e.x) > s * (b.x - e.x) ? p : b), R.pts[0]);
    const lX = e1.x < e2.x ? [R1, e1, R2, e2] : [R2, e2, R1, e1];
    const bi1 = inner(lX[0], lX[1], 1), bi2 = inner(lX[2], lX[3], -1), mid = bi1.clone().lerp(bi2, 0.5); mid.y += lX[0].py * 0.32; mid.z = front(mid.x, mid.y) - 0.024;
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(bi1.clone().add(v3(0, lX[0].py * 0.1, 0)), mid, bi2.clone().add(v3(0, lX[2].py * 0.1, 0))), 16, tube * 0.85, 6, false), M));
    // the temples: from each outer rim edge round the side of the head (raycast from outside) back to the ear
    for (const [R, e, s] of [[lX[0], lX[1], -1], [lX[2], lX[3], 1]]) {
      const o = R.pts.reduce((b, p) => (s * (p.x - e.x) > s * (b.x - e.x) ? p : b), R.pts[0]), y0 = e.y + R.py * 0.25, pts = [o.clone().setY(y0)];
      for (let k = 1; k <= 10; k++) { const z = o.z + (hc.z + (hb.max.z - hc.z) * 0.15 - o.z) * (k / 10);
        const hh = hit(v3(hc.x + s * 5, y0 - k * 0.004, z), v3(-s, 0, 0)); const x = hh ? hh.x + s * 0.014 : hb.max.x * (s > 0 ? 1 : 0) + hb.min.x * (s > 0 ? 0 : 1) + s * 0.014;
        pts.push(v3(s > 0 ? Math.max(x, pts[pts.length - 1].x) : Math.min(x, pts[pts.length - 1].x), y0 - k * 0.004, z)); }
      g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, tube * 0.7, 6, false), M)); }
    // a soft glint on each lens (thin, transparent) so the frame reads as glasses, not drawn rings
    const LM = new THREE.MeshPhysicalMaterial({ name: 'GlassesLens', color: 0xdfefff, roughness: 0.05, metalness: 0, transparent: true, opacity: 0.12, depthWrite: false, clearcoat: 1 });
    for (const [R, e] of [[R1, e1], [R2, e2]]) { const sh = new THREE.Shape(); R.pts.forEach((p, k) => k ? sh.lineTo(p.x - e.x, p.y - e.y) : sh.moveTo(p.x - e.x, p.y - e.y));
      const m = new THREE.Mesh(new THREE.ShapeGeometry(sh, 24), LM); m.position.set(e.x, e.y, Math.min(...R.pts.map(p => p.z)) - 0.004); m.renderOrder = 2; g.add(m); }
    g.traverse(n => { if (n.isMesh) { n.castShadow = false; n.receiveShadow = false; n.name = 'Wear16_' + (n.material.name || 'Glasses'); n.userData.noIce = 1; } });
    for (const n of g.children) n.position.sub(mid); g.position.copy(mid);   // the pivot = the bridge (spins about its middle when it flies)
    E.world.add(g); g.updateMatrixWorld(true); hm.attach(g);
    // its rest transform on the head (put back by reset), and the grip point (the bridge) for a hand
    return { g, hm, p: g.position.clone(), q: g.quaternion.clone(), s: g.scale.clone(), bridgeL: hm.worldToLocal(mid.clone()), ch }; };
  if (CH.dan) K.gl.dan = buildGlasses('dan');

  SET.glassesOn = (id = 'dan', on = true) => { const ch = CH[id], G2 = K.gl[id]; if (!ch) return;
    if (!!ch.o.glasses !== !!on) { ch.o.glasses = !!on; refaceNow(ch); }
    if (G2) { if (on) putGlasses(G2); else G2.g.visible = false; } };
  const putGlasses = G2 => { if (G2.g.parent !== G2.hm) G2.hm.add(G2.g); G2.g.position.copy(G2.p); G2.g.quaternion.copy(G2.q); G2.g.scale.copy(G2.s); G2.g.visible = true; };
  // free flight (world): the glasses group leaves the head and is placed in the world each frame (world scale 1: built in world units)
  const headPose = G2 => { G2.ch.g.updateMatrixWorld(true); putGlasses(G2); G2.g.updateMatrixWorld(true); const p = v3(), q = new THREE.Quaternion(), s = v3(); G2.g.matrixWorld.decompose(p, q, s); return { p, q, s }; };
  const glPlace = (G2, p, q) => { const g = G2.g; if (g.parent !== E.world) E.world.add(g); g.position.copy(p); g.quaternion.copy(q); g.scale.set(1, 1, 1); g.visible = true; };
  SET.glassesFly = (id, dt, o = {}) => { const G2 = K.gl[id]; if (!G2) return null; if (dt < 0) { SET.glassesOn(id, true); return { p: null, landed: false }; }
    const ch = CH[id], hp = headPose(G2), p0 = o.at || hp.p, ry = ch.g.rotation.y;
    const dir = (o.dir || fwdOf(ry).multiplyScalar(0.55).add(rightOf(ry).multiplyScalar(o.side ?? 0.25)).add(v3(0, 1, 0))).clone().normalize(), sp = o.v ?? 4.2, g = 9.8, gy = (o.ground ?? 0) + 0.025;
    // time of flight to the ground
    const vy = dir.y * sp, h = p0.y - gy, tl = (vy + Math.sqrt(vy * vy + 2 * g * h)) / g, tt = Math.min(dt, tl);
    const p = p0.clone().addScaledVector(dir, sp * tt); p.y -= 0.5 * g * tt * tt;
    const spin = o.spin ?? 9, a = spin * tt;
    let q = hp.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(a * 0.8, a * 0.35, a * 0.5)));
    const landed = dt >= tl;
    if (landed) { const sl = dt - tl, skid = Math.min(sl, 0.25) * (1 - Math.min(sl, 0.25) * 2) * 0.6;   // a short skid in the snow
      p.addScaledVector(dir.clone().setY(0).normalize(), skid); p.y = gy;
      q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-PI / 2 + 0.12, ry + a * 0.2, 0, 'YXZ')); }
    glPlace(G2, p, q);
    if (ch.o.glasses) { ch.o.glasses = false; } refaceNow(ch); if (!o.keepFace) ch.setFace(o.face || 'squint');
    return { p, landed }; };
  SET.glassesCatch = (catcher, id, dt, dtc, o = {}) => { const G2 = K.gl[id]; if (!G2) return null; if (dt < 0) { SET.glassesOn(id, true); return { p: null, caught: false }; }
    const ch = CH[id], hp = headPose(G2), p0 = o.at || hp.p;
    const hand = SET.hand(catcher, o.arm || 'ArmR'), grip = hand.clone().add(v3(0, 0.02, 0));
    let p, q;
    if (dt < dtc) { const T = dtc, g = 9.8, u = dt / T;   // the ballistic arc that ends at the hand at dtc
      const v0 = grip.clone().sub(p0).divideScalar(T); v0.y += 0.5 * g * T;
      p = p0.clone().addScaledVector(v0, dt); p.y -= 0.5 * g * dt * dt;
      const a = (o.spin ?? 7) * dt; q = hp.q.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(a * 0.7, a * 0.3, a * 0.4))); }
    else { // held by the bridge in the fist, lenses facing out
      const C = CH[catcher]; C.g.updateMatrixWorld(true); const aq = C.P[o.arm || 'ArmR'].getWorldQuaternion(new THREE.Quaternion());
      q = aq.clone().multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, 0, 0)));
      p = grip.clone().add(v3(0, -0.05, 0).applyQuaternion(aq)); }
    glPlace(G2, p, q); if (ch.o.glasses) ch.o.glasses = false; refaceNow(ch);
    return { p, caught: dt >= dtc }; };

  // ---------------------------------------------------------------------------------------------- MITTENS
  // t16_mitten: origin = the cuff opening, fingers down (three -Y), thumb +X, palm +Z. On an R6 arm (joint frame, studs): the
  // cuff tucked 0.05 under the puffer's rib cuff (y -0.95), the mitten covering the arm end like a mitt (1.15 wide, 1.2 deep,
  // to y -1.62), the thumb FORWARD (-Z)
  const MIT = (arm) => ({ at: [arm === 'ArmR' ? 0.5 : -0.5, -0.95, 0], rot: [0, PI / 2, 0], sv: [6.0, 1.95, arm === 'ArmR' ? -10.4 : 10.4] });
  // (review 2) the knit a deeper hot pink than Mia's light-pink puffer (0xff86b4): at 0.4 x the old value the mittens read as
  // mittens against the coat in every Mia shot. Tinted ON THE SOURCE material, so every clone (her mittens, Leo's fist blob /
  // full mitten, ice16's statue prop) stays the same pink
  if (G.t16_mitten && !G.t16_mitten.userData.tint16) { G.t16_mitten.userData.tint16 = 1;
    G.t16_mitten.scene.traverse(n => { if (n.isMesh && n.material && n.material.name === 'MittenPink') n.material.color.setRGB(1.0, 0.32, 0.56); }); }
  const mitOf = (id, arm) => { const key = id + arm; if (K.mit[key]) return K.mit[key]; if (!G.t16_mitten) return null;
    const m = G.t16_mitten.scene.clone(true); m.name = 'Wear16_Mitten'; m.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); } });
    CH[id].P[arm].add(m); const f = MIT(arm); m.position.set(...f.at); m.rotation.set(...f.rot); m.scale.set(...f.sv); m.visible = false;
    // (hunt2) the knit ellipsoid does not contain the R6 hand box (arm x/z +-0.5, end y -1.5): its corners poked through the knit
    // (pink / skin mottling in every close-up). A knit box just round the hand (arm frame y -0.92..-1.53, 1.06 wide), same
    // material, a child of the mitten (shown / hidden with it; Dad's gloves recolour it with the rest)
    let pm = null; m.traverse(n => { if (n.isMesh && /MittenPink/.test(n.material.name)) pm = n.material; });
    if (pm) { m.updateMatrix(); const g = new THREE.BoxGeometry(1.06, 0.61, 1.06);
      g.applyMatrix4(m.matrix.clone().invert().multiply(new THREE.Matrix4().makeTranslation(f.at[0], -1.225, 0)));
      const mat = pm.clone(); mat.side = THREE.DoubleSide; const kv = new THREE.Mesh(g, mat); kv.name = 'MitCover16'; kv.castShadow = kv.receiveShadow = true; m.add(kv); }
    return K.mit[key] = m; };
  if (CH.mia) { mitOf('mia', 'ArmL'); mitOf('mia', 'ArmR'); }
  // Dad: dark grey knitted mittens (his avatar's hands are yellow #14 kitchen gloves under the puffer sleeve), always on
  K.gloves = {};
  for (const [id, col] of [['dad', 0x4a4e56]]) if (CH[id]) for (const arm of ['ArmL', 'ArmR']) { const m = mitOf(id, arm); if (!m) continue;
    m.traverse(n => { if (n.isMesh) { n.material.color = new THREE.Color(/Pom/.test(n.material.name) ? 0x6a6e76 : col); n.material.name = 'Glove16'; } if (n.name === 'MitCover16') n.visible = false; }); K.gloves[id + arm] = m; }   // (hunt2) no cover box on Dad's dark gloves (it read as a box with holes)
  K.mitMode = {};
  SET.mittens = (id, mode) => { K.mitMode[id] = mode; applyMit(id); };
  const applyMit = id => { const mode = K.mitMode[id] ?? (id === 'mia' ? 'left' : K.gloves[id + 'ArmL'] ? 'pair' : 'none');
    for (const arm of ['ArmL', 'ArmR']) { const m = K.mit[id + arm]; if (!m) continue; m.visible = mode === 'pair' || (mode === 'left' && arm === 'ArmL') || (mode === 'right' && arm === 'ArmR'); } };
  // the pink thing in a fist
  SET.fistMitten = (id = 'leo', mode = 'blob', arm = 'ArmL') => { const key = id + arm; let m = K.fist[key];
    if (!m && G.t16_mitten) { m = G.t16_mitten.scene.clone(true); m.name = 'Wear16_FistMitten'; m.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); } }); K.fist[key] = m; }
    if (!m) return null; const ch = CH[id]; if (m.parent !== ch.P[arm]) ch.P[arm].add(m);
    const s = arm === 'ArmL' ? 1 : -1;   // ice16's numbers are for the left fist; the right one mirrored
    // (hunt2) x was s * 0.5 = the hand end of the OTHER side (+0.5 on the left arm, whose block spans x -1..0): the mitten hung 1 stud
    // inboard, in front of his hip, not in the fist. Now the hand end (-0.5 left / +0.5 right) + ice16's offset, as SET.statueHold
    if (mode === 'blob') { m.position.set(-s * 0.5 + s * 0.05, -1.5 + 0.36, 0.05); m.rotation.set(0.25, 0.6 * s, 0.2 * s); m.scale.set(3.4, 1.75, 5.2); }   // (= ice16 'blob')
    else if (mode === 'mitten') { // (= ice16 statue16 'full') gripped by the cuff, the mitten out of the fist: thumb, body, cuff show
      m.position.set(-s * 0.5, -1.5 + 0.16, 0.12); m.rotation.set(0.5, 0.35 * s, 0.15 * s); m.scale.set(5.0, 2.3, 8.4); }
    m.visible = mode !== 'none'; return m; };

  // ---------------------------------------------------------------------------------------------- Mr. Fenn's toilet paper
  SET.fennRoll = (mode = 'raised', o = {}) => { const id = o.id || 'fenn', ch = CH[id]; if (!G.t16_tp_roll || !ch) return null;
    if (!K.tp) { K.tp = G.t16_tp_roll.scene.clone(true); K.tp.name = 'Wear16_TP'; K.tp.traverse(n => { if (n.isMesh) { n.castShadow = n.receiveShadow = true; n.material = n.material.clone(); } }); }
    const r = K.tp; r.visible = mode !== 'none'; if (mode === 'none') return r;
    if (mode === 'put') { if (r.parent !== E.world) E.world.add(r); r.position.copy(o.at || v3()); r.rotation.set(0, o.ry || 0, 0); r.scale.setScalar(o.s ?? 1.25); return r; }
    if (r.parent !== ch.P.ArmR) ch.P.ArmR.add(r);
    // held in the fist (the roll's axis across the hand), the ribbon hanging; 'held': the same, he looks at it
    r.position.set(0.5, -1.62, -0.05); r.rotation.set(0, 0, PI / 2); r.scale.setScalar((o.s ?? 1.25) / ch.sc);
    return r; };

  // ---------------------------------------------------------------------------------------------- the mouth (breath fog)
  SET.mouth = id => { const ch = CH[id]; ch.g.updateMatrixWorld(true); const hm = ch.P.HeadMesh; const p = hm.localToWorld(v3(0, -0.3, -0.62)), q = hm.getWorldQuaternion(new THREE.Quaternion());
    return { p, dir: v3(0, -0.15, -1).normalize().applyQuaternion(q) }; };

  // ================================================================================================ POSES
  // ---- the ARM SOLVER: put a rigid arm's hand end near T0 so the arm block clears `others` (every part) and its own body.
  // Candidates T0 + a * U + b * V (grid of 0.07 x body-scale steps); the cost = the summed SAT depths (tol 0.005) x 20 + the
  // distance moved. Returns the offset (a, b) found; the caller caches it (canonical pose) and replays it every frame.
  const armCost = (id, arm, others) => { let d = 0;
    for (const o of others) for (const c of SET.clash(id, o, { pa: [arm], tol: 0.004 })) d += c.d;
    for (const c of SET.selfClash(id)) if (c.a.endsWith('.' + arm) || c.b.endsWith('.' + arm)) d += c.d;
    return d; };
  const solveArm = (id, arm, T0, U, V, others, o = {}) => { const st = (o.step ?? 0.07) * CH[id].sc / 0.407; let best = null;
    const A = o.A || [0, 1, -1, 2, -2, 3, -3, 4], Bs = o.B || [0, 1, 2, 3, 4, -1, 5];
    for (const a of A) { for (const b of Bs) { const T = T0.clone().addScaledVector(U, a * st).addScaledVector(V, b * st);
      SET.reach2(id, arm, T); const d = armCost(id, arm, others), sc = d * 20 + (Math.abs(a) + Math.abs(b)) * 0.01;
      if (!best || sc < best.sc) best = { a, b, d, sc }; if (d === 0) break; } if (best && best.d === 0 && best.a === a) break; }
    SET.reach2(id, arm, T0.clone().addScaledVector(U, best.a * st).addScaledVector(V, best.b * st)); return best; };
  const applyArm = (id, arm, T0, U, V, s, o = {}) => { const st = (o.step ?? 0.07) * CH[id].sc / 0.407; return SET.reach2(id, arm, T0.clone().addScaledVector(U, s.a * st).addScaledVector(V, s.b * st)); };
  K.solveArm = solveArm;
  const WIDE = { step: 0.06, A: [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, 6, 7], B: [0, 1, -1, 2, -2, 3, -3, 4, 5, 6] };
  const allClash = (ids, o = {}) => { const out = []; for (let i = 0; i < ids.length; i++) { out.push(...SET.selfClash(ids[i]));
    for (let j = i + 1; j < ids.length; j++) out.push(...SET.clash(ids[i], ids[j], { tol: o.tol ?? 0.01 })); } return out; };
  SET.allClash = allClash;

  // ---- SET.hug16: any two people (the taller = big). Two rigs, searched per height pair at the canonical pose (t 0, no sway),
  // the clash-free (or least-clash) rig + spacing cached and replayed every frame:
  //   'neck'  the small one's arms up round big's neck, big's hands round the small one's waist / lower back
  //   'waist' the small one's arms round big's waist, big's arms over the small one's shoulders onto the upper back
  // Each arm is placed by the arm solver (reach2 to a grid of targets round the ideal one, least SAT depth), in two passes.
  const hugRig = (big, small, p, ry, t, o, sol) => {
    const B = CH[big], Sm = CH[small], f = fwdOf(ry), side = rightOf(ry), can = sol.canon, sw = can ? 0 : Math.sin(t * 1.7) * 0.012;
    const bS = B.sc, sS = Sm.sc, up = v3(0, 1, 0);
    const sq = o.squeeze ? Math.max(0, Math.sin(PI * cl(o.squeeze))) : 0;
    const D = sol.D - 0.03 * sq * bS;
    S(big, p, ry, { t, face: o.bf || 'happy', calm: true, nostance: true, headX: 0.12 + 0.1 * sq, headY: o.bHeadY || 0 });
    const lift = o.lift ? (typeof o.lift === 'number' ? o.lift : (sol.L ?? 0.4) * bS / 0.407) : 0;
    const sp = p.clone().addScaledVector(f, D).setY(p.y + lift);
    S(small, sp, ry + PI, { t: t + 0.5, face: o.sf || 'happy', calm: true, nostance: true, headY: o.headY ?? 0.9 });
    if (lift) { SET.aim(small, 'LegL', 0.18, 0, -0.06); SET.aim(small, 'LegR', -0.08, 0, 0.06); }
    if (can) { SET.aim(big, 'ArmL', 2.4, 0, -0.9); SET.aim(big, 'ArmR', 2.4, 0, 0.9); }   // out of the way for the first pass
    Sm.g.updateMatrixWorld(true); B.g.updateMatrixWorld(true);
    const nb = wp(big, 'Head'), bt = torsoC(big), st = torsoC(small);
    let sT, bT;
    if (sol.v === 'neck') {
      sT = s2 => nb.clone().addScaledVector(side, s2 * 0.62 * bS).addScaledVector(f, -0.25 * bS).add(v3(0, -0.1 * bS, 0));
      bT = s2 => st.clone().addScaledVector(side, s2 * 0.95 * sS).addScaledVector(f, 0.35 * sS).add(v3(0, (-0.1 + sw) * sS, 0)); }
    else {
      const sy = wp(small, 'ArmR').y;
      sT = s2 => bt.clone().setY(Math.min(sy, bt.y + 0.3 * bS)).addScaledVector(side, s2 * 0.85 * bS).addScaledVector(f, -0.35 * bS);
      bT = s2 => st.clone().addScaledVector(side, s2 * 0.6 * sS).addScaledVector(f, 0.55 * sS).add(v3(0, (0.75 + sw) * sS, 0)); }
    // small's ArmL is on +side (it faces big), big's ArmL on -side
    const doS = (k) => { for (const arm of ['ArmL', 'ArmR']) { const s2 = arm === 'ArmL' ? 1 : -1, U = side.clone().multiplyScalar(s2);
      if (can) sol['s' + arm + k] = solveArm(small, arm, sT(s2), up, U, [big], WIDE); else if (sol['s' + arm + k]) applyArm(small, arm, sT(s2), up, U, sol['s' + arm + k], WIDE); } };
    const doB = k => { for (const arm of ['ArmL', 'ArmR']) { const s2 = arm === 'ArmL' ? -1 : 1, U = side.clone().multiplyScalar(s2);
      if (can) sol['b' + arm + k] = solveArm(big, arm, bT(s2), U, up, [small], WIDE); else if (sol['b' + arm + k]) applyArm(big, arm, bT(s2), U, up, sol['b' + arm + k], WIDE); } };
    doS(0); doB(0); doS(1); doB(1);
    return { D, sp };
  };
  const hugCost = ids => allClash(ids, { tol: 0.01 }).reduce((a, c) => a + c.d, 0);
  SET.hug16 = (a, b, p, ry, t, o = {}) => {
    let big = a, small = b; if (SET.bodyH(b) > SET.bodyH(a)) { big = b; small = a; }
    const key = 'hug|' + CH[big].sc.toFixed(3) + '|' + CH[small].sc.toFixed(3) + '|' + (o.lift ? 1 : 0) + '|' + (o.rig || '');
    let sol = K.caches[key];
    if (!sol) { let best = null; const bS = CH[big].sc, sS = CH[small].sc;
      // (review 2) the lift puts the small one's head top at about the big one's chin (never over the big one's face: Daniel's
      // face + glasses must read in 5 / 34 / 35): Daniel + Mia ~0.06 x his height, Mom / Dad + Mia ~0.2
      const Hb = SET.bodyH(big), Hs = SET.bodyH(small), L0 = Math.max(0.06 * Hb, 0.86 * Hb - Hs) * 0.407 / bS;
      for (const L of o.lift === true ? [L0, L0 * 1.25, L0 * 0.8, L0 * 1.5] : [0]) for (const v of o.rig ? [o.rig] : ['neck', 'waist']) for (const Dk of [0, 0.05, 0.1, 0.18, 0.28]) {
        if (best && best.c < 0.002) break;
        const s0 = { canon: true, v, L, D: 0.5 * bS + 0.62 * sS + Dk * bS * 2.4 };
        hugRig(big, small, p, ry, 0, { ...o, squeeze: 0 }, s0); s0.canon = false; hugRig(big, small, p, ry, 0, { ...o, squeeze: 0 }, s0);
        const c = hugCost([big, small]) + Dk * 0.05; if (!best || c < best.c) best = { c, s0 }; if (c < 0.002) break; }
      sol = best.s0; sol.c = allClash([big, small], { tol: 0.01 }); K.caches[key] = sol; if (sol.c.length) console.warn('cast16 hug16 clash', key, sol.v, JSON.stringify(sol.c)); }
    const r = hugRig(big, small, p, ry, t, o, sol);
    return { clash: o.check ? allClash([big, small], { tol: 0.01 }) : null, sp: r.sp, big, small, rig: sol.v };
  };
  SET.hugAA = (a, b, p, ry, t, o = {}) => SET.hug16(a, b, p, ry, t, { bf: 'happy', sf: 'happy', ...o });

  // ---- Leo's statue pose (STAGING §2): right arm out ~25° above horizontal toward the tower / sky, left fist down-forward
  SET.leoStatue = (p, ry, t, o = {}) => { const f = o.fist || 'blob';
    if (SET.statue16) return SET.statue16('leo', p, ry, { t: 3, ice: o.ice ?? 1, snow: o.snow ?? 0.7, mitten: f === 'mitten' ? 'full' : f, face: o.face });
    S('leo', p, ry, { t: 3, face: o.face || 'happy', calm: true, nostance: true }); SET.aim('leo', 'ArmR', 2.02, 0, 0.1); SET.aim('leo', 'ArmL', 0.22, 0, -0.04);
    if (f !== 'none') SET.fistMitten('leo', f, 'ArmL'); };

  // ---- a SIDE HUG: id stands at the target's side (side -1 = the target's left, +1 its right), facing the target's flank,
  // arms round the target's torso (+ its arm on that side): one arm along the target's front, one along its back, hands
  // past its middle. Height: the hugger's own shoulder line (a kid round an adult's waist, Daniel round Leo's chest).
  const sideRig = (id, tg, side, tt, o, sol, pre) => { const can = sol.canon;
    const T = CH[tg]; T.g.updateMatrixWorld(true); const ry = T.g.rotation.y, fT = fwdOf(ry), rT = rightOf(ry), cT = T.sc, cI = CH[id].sc;
    const dist = (o.dist ?? 2.0) * cT + 0.66 * cI + 0.02, tp = T.g.position.clone();
    const p = tp.clone().addScaledVector(rT, side * dist).addScaledVector(fT, (o.fwd ?? 0.05) * cT).setY(o.y ?? tp.y);
    if (o.jolt) p.addScaledVector(rT, -side * 0.06 * cI * o.jolt);
    const iry = ryTo(p, p.clone().addScaledVector(rT, -side));
    const ch = S(id, p, iry, { t: tt, face: o.face || 'cry_smile', calm: true, nostance: true, headY: o.headY ?? (0.5 * side * -1 * (o.look ?? 1)), headX: o.headX ?? -0.06 });
    if (o.jolt) rotJ(ch, 'Torso', -0.14 * o.jolt);
    ch.g.updateMatrixWorld(true);
    const lt = torsoC(tg), ty = Math.min(wp(id, 'ArmR').y + (o.h ?? 0.05) * cI, lt.y + 0.6 * cT);
    const dep = 0.5 * cT + 0.44 * cI, past = (o.past ?? 0.35) * cT;
    const TF = o.frontT ? o.frontT() : lt.clone().setY(ty).addScaledVector(fT, dep).addScaledVector(rT, -side * past), TB = lt.clone().setY(ty).addScaledVector(fT, -dep).addScaledVector(rT, -side * past);
    const dR = rightOf(iry), front = dR.dot(fT) > 0 ? 'ArmR' : 'ArmL', back = front === 'ArmR' ? 'ArmL' : 'ArmR', up = v3(0, 1, 0);
    const others = [tg, ...(o.others || [])];
    if (can) { sol[pre + 'F'] = solveArm(id, front, TF, fT, up, others); sol[pre + 'B'] = solveArm(id, back, TB, fT.clone().negate(), up, others); }
    else { applyArm(id, front, TF, fT, up, sol[pre + 'F']); applyArm(id, back, TB, fT.clone().negate(), up, sol[pre + 'B']); }
    return { p, ry: iry }; };
  SET.sideHug = (id, tg, side, t, o = {}) => { const key = 'side|' + id + '|' + tg + '|' + side + '|' + (o.key || '');
    let sol = K.caches[key]; if (!sol) { sol = { canon: true }; sideRig(id, tg, side, 0, { ...o, jolt: 0 }, sol, 's'); sol.canon = false; sol.c = allClash([id, tg]); K.caches[key] = sol; if (sol.c.length) console.warn('cast16 sideHug clash', key, JSON.stringify(sol.c)); }
    const r = sideRig(id, tg, side, t, o, sol, 's'); return { ...r, clash: o.check ? allClash([id, tg, ...(o.others || [])]) : null }; };

  // ---- SET.chainHug: the climax chain (23-31). Leo posed FIRST (SET.leoStatue). Daniel side-hugs Leo from Leo's LEFT
  // (outside Leo's fist arm: his arms round Leo's torso AND that arm, along Leo's front and back), his cheek on Leo's shoulder;
  // Mia behind Daniel (arms round his waist, under his arms); Dad behind Mia (tall: arms over her shoulders to Daniel's sides);
  // Mom on the kids' far side from the lens (Leo's FRONT side, +fL), wrapping round Mia + Daniel.
  const chainRig = (c, t, o, sol) => {
    const L = CH.leo, ry = L.g.rotation.y, fL = fwdOf(ry), rL = rightOf(ry), can = sol.canon;
    const jolt = o.slam !== undefined ? Math.exp(-Math.max(0, o.slam) * 7) * sm(-0.02, 0.02, o.slam) : 0;
    // (review 2) o.look: the side the faces turn to: +1 (default) Leo's FRONT (the lens sees Leo's face; Mom stands on the far
    // side, behind the chain), -1 behind Leo (the SSW crane with the tower; Mom then stands on Leo's front side)
    const lk = o.look ?? 1;
    const d = sideRig('dan', 'leo', -1, t, { face: (o.faces && o.faces.dan) || 'scared', jolt, headY: 0.45 * lk, look: 1, dist: 2.12 }, sol, 'd');
    const dp = d.p, dry = d.ry, ids = ['dan', 'leo'], up = v3(0, 1, 0), sD = CH.dan.sc;
    const doArm = (who, arm, T0, U, V, others, key, so = {}) => { if (can) sol[key] = solveArm(who, arm, T0, U, V, others, so); else applyArm(who, arm, T0, U, V, sol[key], so); };
    // Mia: behind Daniel (along -rL), facing his back; arms round his waist, under his arms
    const km = cl(o.mia ?? 0);
    if (CH.mia && km > 0) { ids.push('mia'); const sM = CH.mia.sc;
      const end = dp.clone().addScaledVector(rL, -(0.5 * sD + 0.86 * sM + 0.02)), start = end.clone().addScaledVector(rL, -8 * sD);
      const run = km < 1, mpos = start.clone().lerp(end, km), mry = ryTo(mpos, dp);
      S('mia', mpos, mry, run ? { t, walk: t * 13, dist: 8 * sD * km, run: 1, amp: 1.25, face: (o.faces && o.faces.mia) || 'determined' }
        : { t, face: (o.faces && o.faces.mia) || 'tears', calm: true, nostance: true, headY: 0.6 * lk, headX: -0.12 });
      if (!run) { CH.mia.g.updateMatrixWorld(true); const dt = torsoC('dan'), dRm = rightOf(mry), yW = Math.min(dt.y - 0.55 * sD, wp('mia', 'ArmR').y);
        const TM = { ArmR: dt.clone().setY(yW).addScaledVector(dRm, 1.45 * sD).addScaledVector(rL, 1.0 * sD), ArmL: dt.clone().setY(yW).addScaledVector(dRm, -1.45 * sD).addScaledVector(rL, 1.0 * sD) };
        for (const arm of ['ArmL', 'ArmR']) doArm('mia', arm, TM[arm], dRm.clone().multiplyScalar(arm === 'ArmR' ? 1 : -1), up, ['dan'], 'm' + arm, { A: [0, 1, 2, 3, 4, 5], B: [0, -1, 1, -2, 2, -3] }); }
      else { SET.aim('mia', 'ArmL', 1.5 + 0.2 * Math.sin(t * 13), 0, -0.1); SET.aim('mia', 'ArmR', 1.5 - 0.2 * Math.sin(t * 13), 0, 0.1); } }
    // Mom + Dad (o.parents 0..1): Dad behind Mia (tall: his arms over her shoulders, hands on Daniel's shoulders / upper back,
    // above Mia's arms); Mom at Dad's side (the lens side, -fL... o.momSide), side-hugging him: her back arm round his back, her
    // front hand on Mia's shoulder. They run in from behind (5 body widths) until 1
    const kp = cl(o.parents ?? 0);
    if (kp > 0 && CH.mom && CH.dad && CH.mia) { ids.push('mom', 'dad'); const cM = CH.mom.sc, cD = CH.dad.sc;
      const mp = CH.mia.g.position.clone(), arrive = sm(0, 1, kp), run = arrive < 1;
      const dadEnd = mp.clone().addScaledVector(rL, -(sol.pD ?? (0.5 * cD + 0.86 * CH.mia.sc + 0.04))), dadP = dadEnd.clone().addScaledVector(rL, -6 * (1 - arrive) * cD);
      const dadRy = ryTo(dadP, dadP.clone().add(rL));
      S('dad', dadP, dadRy, run ? { t, walk: t * 11, dist: 6 * cD * kp, run: 1, amp: 1.1, face: 'shock' } : { t, face: (o.faces && o.faces.dad) || 'cry_smile', calm: true, nostance: true, headX: 0.22, headY: 0.55 * lk });
      if (!run) { CH.dad.g.updateMatrixWorld(true); const dRd = rightOf(dadRy), dt = torsoC('dan');
        const TD = s2 => dt.clone().addScaledVector(dRd, s2 * 0.78 * sD).addScaledVector(rL, -0.1 * sD).add(v3(0, 0.62 * sD, 0));
        for (const arm of ['ArmL', 'ArmR']) { const s2 = arm === 'ArmR' ? 1 : -1; doArm('dad', arm, TD(s2), dRd.clone().multiplyScalar(s2), up, ['mia', 'dan'], 'p' + arm, { A: [0, 1, 2, 3, 4, 5, 6, -1], B: [0, 1, 2, 3, -1, 4, 5, -2] }); } }
      else for (const arm of ['ArmL', 'ArmR']) SET.aim('dad', arm, 1.5 + (arm === 'ArmL' ? 0.25 : -0.25) * Math.sin(t * 11), 0, arm === 'ArmL' ? -0.15 : 0.15);
      const ms = o.momSide ?? lk;
      if (!run) { const m = sideRig('mom', 'dad', ms, t + 0.7, { face: (o.faces && o.faces.mom) || 'cry_smile', headY: 0.3 * ms, dist: 2.1, fwd: -0.7, h: -0.3, others: ['mia', 'dan'],
          frontT: () => { const dt = torsoC('dad'), fD = fwdOf(dadRy); return dt.addScaledVector(fD, 0.95 * cD).addScaledVector(fL, -ms * 0.3 * cD).add(v3(0, -0.8 * cD, 0)); } }, sol, 'q'); }
      else { const mp2 = dadP.clone().addScaledVector(fL, -ms * 2.6 * cD).addScaledVector(rL, -0.8 * cD); S('mom', mp2, dadRy, { t, walk: t * 11, dist: 6 * cM * kp, run: 1, amp: 1.1, face: 'shock' }); } }
    return { ids, dp, dry };
  };
  SET.chainHug = (c, t, o = {}) => {
    const key = 'chain|' + (o.mia >= 1 ? 1 : 0) + '|' + (o.parents >= 1 ? 1 : 0) + '|' + (o.look ?? 1) + '|' + (o.momSide ?? '');
    let sol = K.caches[key];
    if (!sol) { sol = { canon: true }; chainRig(c, 0, { ...o, slam: undefined }, sol); sol.canon = false; sol.c = allClash(['dan', 'leo', ...(o.mia >= 1 ? ['mia'] : []), ...(o.parents >= 1 ? ['mom', 'dad'] : [])]);
      K.caches[key] = sol; if (sol.c.length) console.warn('cast16 chainHug clash', key, JSON.stringify(sol.c)); }
    const r = chainRig(c, t, o, sol);
    return { clash: o.check ? allClash(r.ids) : null, ...r };
  };

  // ---- a person hugging a (posed) statue from the front: cheek against it. Taller than the statue: her arms over its
  // shoulders onto its upper back; shorter: round its neck. The spacing + each arm searched clash-free at the canonical pose
  // (cached per pair / side). The statue does not hug back (its pose is the caller's, set FIRST).
  SET.hugStatue = (id, statue, t, o = {}) => {
    const Sx = CH[statue]; Sx.g.updateMatrixWorld(true); const sry = Sx.g.rotation.y + (o.side || 0), f = fwdOf(sry), side = rightOf(sry), sS = Sx.sc, sI = CH[id].sc, up = v3(0, 1, 0);
    const key = 'hugS|' + id + '|' + statue + '|' + (o.side || 0);
    const rig = (tt, sol) => { const p = Sx.g.position.clone().addScaledVector(f, sol.D);
      S(id, p, sry + PI, { t: tt, face: o.face || 'tears', calm: true, nostance: true, headY: o.headY ?? 0.85, headX: 0.15 });
      if (sol.canon) { SET.aim(id, 'ArmL', 2.4, 0, -0.9); SET.aim(id, 'ArmR', 2.4, 0, 0.9); }
      CH[id].g.updateMatrixWorld(true); const nb = wp(statue, 'Head'), st = torsoC(statue), tall = SET.bodyH(statue) < SET.bodyH(id) * 0.93;
      const T = s2 => tall ? st.clone().addScaledVector(side, s2 * 0.6 * sS).addScaledVector(f, -0.55 * sS).add(v3(0, 0.8 * sS, 0))
        : nb.clone().addScaledVector(side, s2 * 0.62 * sS).addScaledVector(f, -0.25 * sS).add(v3(0, -0.1 * sS, 0));
      for (const arm of ['ArmL', 'ArmR']) { const s2 = arm === 'ArmL' ? 1 : -1, U = side.clone().multiplyScalar(s2);
        if (sol.canon) sol[arm] = solveArm(id, arm, T(s2), U, up, [statue], { A: [0, 1, 2, 3, 4, 5, -1], B: [0, 1, -1, 2, -2, 3, -3] }); else applyArm(id, arm, T(s2), U, up, sol[arm]); } };
    let sol = K.caches[key];
    if (!sol) { let best = null;
      for (const Dk of [0, 0.06, 0.12, 0.2, 0.3]) { const s0 = { canon: true, D: 0.5 * sS + 0.62 * sI + Dk * sI * 2.4 }; rig(0, s0); s0.canon = false; rig(0, s0);
        const c = hugCost([id, statue]) + Dk * 0.05; if (!best || c < best.c) best = { c, s0 }; if (c < 0.002) break; }
      sol = best.s0; sol.c = allClash([id, statue]); K.caches[key] = sol; if (sol.c.length) console.warn('cast16 hugStatue clash', key, JSON.stringify(sol.c)); }
    rig(t, sol); return { clash: o.check ? allClash([id, statue]) : null }; };

  // ---- Mia kneeling at a statue's leg, hugging its shin (13)
  SET.legHug = (id, statue, t, o = {}) => {
    const Sx = CH[statue]; Sx.g.updateMatrixWorld(true); const leg = o.leg || 'LegR', yaw = o.yaw ?? (leg === 'LegR' ? -0.7 : 0.7), lb = SET.partBox(statue, leg), sry = Sx.g.rotation.y + yaw, f = fwdOf(sry), sI = CH[id].sc / 0.407;
    const key = 'legHug|' + id + '|' + statue + '|' + leg + '|' + yaw; let sol = K.caches[key];
    const rig = (tt, sol) => { const lc = lb.c.clone().setY(Sx.g.position.y);
      const p = lc.clone().addScaledVector(f, sol.D);
      const ch = S(id, p, sry + PI, { t: tt, face: o.face || 'sad', calm: true, nostance: true, headY: 0.7, headX: 0.1 });
      // kneel: both legs folded back (horizontal), the body lowered so the knees / shins rest on the snow
      SET.aim(id, 'LegL', -1.45, 0, -0.04); SET.aim(id, 'LegR', -1.45, 0, 0.04); ch.g.updateMatrixWorld(true);
      ch.g.position.y += (Sx.g.position.y + 0.01) - SET.footY(id); ch.g.updateMatrixWorld(true);
      rotJ(ch, 'Torso', -0.12); ch.g.updateMatrixWorld(true);
      const yT = torsoC(id).y + 0.45 * CH[id].sc, side = rightOf(sry);
      const T = { ArmL: lc.clone().setY(yT).addScaledVector(side, 1.0 * Sx.sc).addScaledVector(f, -0.25 * Sx.sc), ArmR: lc.clone().setY(yT).addScaledVector(side, -1.0 * Sx.sc).addScaledVector(f, -0.25 * Sx.sc) };
      for (const arm of ['ArmL', 'ArmR']) { const U = side.clone().multiplyScalar(arm === 'ArmL' ? 1 : -1);
        if (sol.canon) sol[arm] = solveArm(id, arm, T[arm], U, v3(0, 1, 0), [statue], { A: [0, 1, 2, 3, 4, 5], B: [0, 1, -1, 2, -2] }); else applyArm(id, arm, T[arm], U, v3(0, 1, 0), sol[arm]); } };
    if (!sol) { let best = null;
      for (const Dk of [0, 0.1, 0.2, 0.32, 0.45]) { const s0 = { canon: true, D: 0.5 * Sx.sc + 0.5 * CH[id].sc + Dk * CH[id].sc * 2.4 }; rig(0, s0); s0.canon = false; rig(0, s0);
        const c = hugCost([id, statue]) + Dk * 0.03; if (!best || c < best.c) best = { c, s0 }; if (c < 0.002) break; }
      sol = best.s0; sol.c = allClash([id, statue]); K.caches[key] = sol; if (sol.c.length) console.warn('cast16 legHug clash', key, JSON.stringify(sol.c)); }
    rig(t, sol); return { clash: o.check ? allClash([id, statue]) : null }; };

  // ---- SET.familyHug (6): ids = [Dad, Daniel, Leo, Mom, Mia].
  // (review 2) v2: every face to the lens (the v1 hug16 put Daniel's back to it). Dad (ids[0]) in the middle facing ry (the
  // lens side); Daniel (ids[1]) side-hugs Dad's RIGHT, Leo (ids[2]) Dad's LEFT (SET.sideHug: arms along Dad's front + back,
  // heads turned to the lens); Dad's arms round the kids' shoulders; Mom (ids[3]) beyond Daniel lifting Mia (ids[4]) in a
  // hug16, turned in to the group (o.momYaw), Mia's face to the lens. Every arm clash-solved at the canonical pose (cached).
  SET.familyHug = (ids, c, ry, t, o = {}) => { const [big, k1, k2, big2, small] = ids, f = fwdOf(ry), r = rightOf(ry), F = o.faces || {}, up = v3(0, 1, 0);
    const key = 'fam3|' + ids.join(','); let sol = K.caches[key]; const can = !sol; if (can) sol = { canon: true };
    S(big, c, ry, { t, face: F[big] || 'cry_smile', calm: true, nostance: true, headX: 0.12 });
    if (can) { SET.aim(big, 'ArmL', -1.2, 0, -0.2); SET.aim(big, 'ArmR', -1.2, 0, 0.2); }   // back, out of the kids' way
    // the kids close in, a little in front of Dad's shoulder line (Dad's arms go round THEM, behind their heads)
    SET.sideHug(k1, big, 1, t + 0.6, { face: F[k1] || 'happy', key: 'fam3', dist: o.kd ?? 1.55, fwd: o.kf ?? 0.95, past: 0.3 });
    SET.sideHug(k2, big, -1, t + 1.1, { face: F[k2] || 'grin', key: 'fam3', dist: o.kd ?? 1.55, fwd: o.kf ?? 0.95, past: 0.3 });
    // Dad's arms: over each kid's far shoulder onto the upper back (the kid's torso top, outside him)
    CH[big].g.updateMatrixWorld(true);
    for (const [arm, kid, s2] of [['ArmR', k1, 1], ['ArmL', k2, -1]]) { const kc = torsoC(kid), cK = CH[kid].sc;
      // behind the kid's head, round his outer shoulder blade (an arm round the shoulders from behind)
      const T0 = kc.clone().addScaledVector(r, s2 * 0.75 * cK).addScaledVector(f, -0.6 * cK).add(v3(0, 0.55 * cK, 0)), U = f.clone().negate();
      if (can) sol['d' + arm] = solveArm(big, arm, T0, U, up, [k1, k2], WIDE); else applyArm(big, arm, T0, U, up, sol['d' + arm], WIDE); }
    if (big2 && small) { const side = o.side ?? 1, mp = c.clone().addScaledVector(r, side * (o.momX ?? 2.3) * CH[big].sc / 0.407).addScaledVector(f, o.momZ ?? 0.35);
      SET.hug16(big2, small, mp, ry + side * (o.momYaw ?? 1.57), t + 1.7, { lift: true, bf: F[big2] || 'happy', sf: F[small] || 'laugh', headY: o.miaHeadY ?? 0.9 * side, bHeadY: o.momHeadY ?? 0.5 * side }); }
    if (can) { sol.canon = false; K.caches[key] = sol; const cc = allClash(ids); if (cc.length) console.warn('cast16 familyHug clash', JSON.stringify(cc)); }
    return { clash: o.check ? allClash(ids) : null }; };

  // ---- the shove (16, 21): pusher P / ry, the victim in front; k 0..1
  SET.PUSH_POSE = { x: 2.02, z: 0.1 };   // = Leo's statue right arm (the match cut)
  SET.push16 = (pusher, victim, P, ry, k, t, o = {}) => { const f = fwdOf(ry), sP = CH[pusher].sc / 0.407, sV = CH[victim].sc / 0.407;
    const wind = sm(0, 0.4, k), thrust = sm(0.4, 0.55, k), fly = sm(0.45, 1, k);
    const lunge = 0.45 * sP * thrust;
    const ch = S(pusher, P.clone().addScaledVector(f, lunge), ry, { t, face: o.face || 'determined', calm: true, nostance: true, headX: -0.05 });
    // a lunge: front leg forward, back leg back, torso forward
    SET.aim(pusher, 'LegL', 0.38 * thrust, 0, -0.02); SET.aim(pusher, 'LegR', -0.3 * thrust, 0, 0.02); rotJ(ch, 'Torso', -0.16 * thrust - 0.05 * wind);
    ch.g.updateMatrixWorld(true); ch.g.position.y += (P.y) - SET.footY(pusher); ch.g.updateMatrixWorld(true);
    // the pushing arm: palm on her back (x ~1.25) -> THE pose (2.02 / 0.1)
    const ax = 1.15 + 0.15 * wind + (SET.PUSH_POSE.x - 1.3) * thrust;
    SET.aim(pusher, 'ArmR', ax, 0, SET.PUSH_POSE.z * thrust + 0.05 * (1 - thrust));
    if (o.hands === 2) SET.aim(pusher, 'ArmL', ax, 0, -SET.PUSH_POSE.z * thrust - 0.05 * (1 - thrust));
    else if (o.leftHold !== false) SET.aim(pusher, 'ArmL', 0.5 - 0.28 * thrust, 0, -0.06);   // (Leo) the left hand still closing on her mitten
    // the victim: her back at his hand before the thrust, then flying forward to o.to on an arc (feet off), pitched forward
    const h0 = P.clone().addScaledVector(f, 0.95 * sP + 0.55 * sV);
    const to = o.to || h0.clone().addScaledVector(f, 3.0 * sP), vp = h0.clone().lerp(to, fly);
    const arc = Math.sin(PI * fly) * 0.35 * sV + (fly >= 1 ? 0 : 0);
    const vry = ry + (o.vyaw || 0);
    const vc = S(victim, vp.clone().add(v3(0, arc + (o.toY ?? 0) * fly, 0)), vry, fly > 0.02 ? { t, face: o.vface || 'terror', calm: true, nostance: true, headX: -0.15 } : { t, walk: t * 9, amp: 0.6, face: o.vface0 || 'tears' });
    if (fly > 0.02 && fly < 1) { rotJ(vc, 'Torso', -0.5 * Math.sin(PI * Math.min(1, fly * 1.4)));
      SET.aim(victim, 'ArmL', 2.2, 0, -0.1); SET.aim(victim, 'ArmR', 2.2, 0, 0.1); SET.aim(victim, 'LegL', -0.35, 0, -0.03); SET.aim(victim, 'LegR', 0.15, 0, 0.03); }
    return { victimP: vp, fly };
  };
  // ---- dragging a kid by the hand (16): lead runs A -> B, the kid follows behind-right, his LEFT hand in her right
  SET.dragBy = (lead, kid, A, B, u, t, o = {}) => { const d = A.distanceTo(B), ry = ryTo(A, B), f = fwdOf(ry), r = rightOf(ry), sL = CH[lead].sc / 0.407;
    const p = A.clone().lerp(B, u); S(lead, p, ry, { t, walk: t * 12, dist: d * u, run: 1, amp: 1.1, face: o.face || 'scared' });
    const kp = p.clone().addScaledVector(f, -1.15 * sL).addScaledVector(r, -0.75 * sL);
    S(kid, kp, ry - 0.15, { t, walk: t * 14, dist: d * u * 1.05 + 0.4, run: 1, amp: 1.0, face: o.kface || 'tears' });
    // hands: his left arm back-down to her right hand; hers forward-up to his
    const mid = SET.hand(lead, 'ArmL').lerp(SET.hand(kid, 'ArmR'), 0.5);
    const hL = wp(lead, 'ArmL'), hK = wp(kid, 'ArmR'), m = hL.clone().lerp(hK, 0.5).add(v3(0, -0.35 * sL, 0));
    SET.reach2(lead, 'ArmL', m); SET.reach2(kid, 'ArmR', SET.hand(lead, 'ArmL'));
    return { mid };
  };
  // ---- running through a crowd along a polyline (21-22), weaving
  SET.weave = (id, path, u, t, o = {}) => { const segs = []; let L = 0;
    for (let i = 0; i + 1 < path.length; i++) { const l = path[i].distanceTo(path[i + 1]); segs.push([path[i], path[i + 1], L, l]); L += l; }
    const s = cl(u) * L; let sg = segs[segs.length - 1]; for (const g of segs) if (s <= g[2] + g[3]) { sg = g; break; }
    const w = (s - sg[2]) / sg[3], p = sg[0].clone().lerp(sg[1], w), ry = ryTo(sg[0], sg[1]), r = rightOf(ry);
    const amp = (o.amp ?? 0.55) * CH[id].sc / 0.407, per = o.per ?? 3.2, ph = s / per * 2 * PI;
    p.addScaledVector(r, Math.sin(ph) * amp);
    const turn = Math.cos(ph) * (amp * 2 * PI / per) * 0.45;   // heading change from the weave
    const ch = S(id, p, ry - turn, { t, walk: t * 13, dist: s, run: 1, amp: 1.25, face: o.face || 'determined' });
    rotJ(ch, 'Torso', -0.12, 0, -Math.sin(ph) * 0.12);   // leaning into the weave
    return { p, ry: ry - turn, s, L };
  };
  // ---- the shrug ("candy"): palms up, shoulders up, head tilt
  SET.shrug = (id, p, ry, t, k = 1, o = {}) => { const ch = S(id, p, ry, { t, face: o.face || 'sad', calm: true, nostance: true }); const e = sm(0, 1, k);
    SET.aim(id, 'ArmL', 0.75 * e, -0.5 * e, -0.55 * e); SET.aim(id, 'ArmR', 0.75 * e, 0.5 * e, 0.55 * e);
    for (const a of ['ArmL', 'ArmR']) ch.P[a].position.y += 0.16 * e;   // shoulders up
    rotJ(ch, 'Head', 0, 0, 0.2 * e); return ch; };
  // ---- walking away angry (12)
  SET.walkAway = (id, A, B, u, t, o = {}) => { const ch = E.walk(id, A, B, u, t, { speed: 10, amp: 0.6, face: o.face || 'angry' });
    rotJ(ch, 'Head', 0.22); rotJ(ch, 'Torso', -0.06); rotJ(ch, 'ArmL', 0, 0, 0.06); rotJ(ch, 'ArmR', 0, 0, -0.06); return ch; };
  // ---- crying (15, 14)
  SET.cry = (id, p, ry, t, o = {}) => { const ch = S(id, p, ry, { t, face: o.face || 'wail', calm: true, nostance: true, headX: 0.22 });
    const sob = Math.max(0, Math.sin(t * 7.5)) * (o.sob ?? 1), hk = o.hands ?? 1;
    rotJ(ch, 'Torso', 0.04 * sob); rotJ(ch, 'Head', -0.08 * sob);
    if (hk) { // fists to the eyes: both arms up, in front of the face (outside the head block)
      SET.aim(id, 'ArmL', 2.55 * hk, 0.0, 0.42 * hk); SET.aim(id, 'ArmR', 2.55 * hk, 0.0, -0.42 * hk); }
    for (const a of ['ArmL', 'ArmR']) ch.P[a].position.y += 0.06 * sob;
    return ch; };
  // ---- screaming a name (8)
  SET.scream = (id, p, ry, t, o = {}) => { const ch = S(id, p, ry, { t, face: o.face || 'scream', calm: true, nostance: true, headX: -0.18 });
    rotJ(ch, 'Torso', -0.12); const tr = Math.sin(t * 31) * 0.02;
    if (o.at) { ch.g.updateMatrixWorld(true); const { O, Lh } = SET.armSph(id, 'ArmR'); SET.reach2(id, 'ArmR', O.clone().add(o.at.clone().sub(O).setLength(Lh))); }
    else SET.aim(id, 'ArmR', 1.7 + tr, 0, 0.12);
    SET.aim(id, 'ArmL', 0.55, 0, -0.35 + tr); return ch; };
  // ---- the jolt of surprise, on top of any pose
  SET.surprised = (id, k = 1, o = {}) => { const ch = CH[id], e = Math.sin(PI * cl(k)) * (o.amp ?? 1);
    rotJ(ch, 'Torso', 0.1 * e); rotJ(ch, 'Head', 0.16 * e); if (o.hands !== false) { rotJ(ch, 'ArmL', 0.5 * e, 0, -0.2 * e); rotJ(ch, 'ArmR', 0.5 * e, 0, 0.2 * e); }
    if (k > 0.05 && o.face !== false) ch.setFace(o.face || 'shock'); return ch; };
  // ---- blinks (pure in t): every 2.6-4 s for 0.12 s, or once at o.at
  SET.blinkAt = (id, t, o = {}) => { const ch = CH[id]; let on;
    if (o.at !== undefined) on = t >= o.at && t < o.at + (o.len ?? 0.13);
    else { const per = 2.6 + 1.4 * (ch.ph || 0.5), x = (t + (ch.ph || 0) * 7) % per; on = x < 0.12; }
    if (on) ch.setFace('blink'); return on; };
  // ---- the catch (35): the right hand reaches up to o.at (where the glasses arrive at dtc = 0), closes, comes down to the chest
  SET.catchPose = (id, p, ry, t, dtc, o = {}) => { const ch = S(id, p, ry, { t, face: o.face || (dtc < 0 ? 'shock' : 'grin'), calm: true, nostance: true, headX: dtc < 0.2 ? -0.25 : 0.1 });
    ch.g.updateMatrixWorld(true); const f = fwdOf(ry), sh = wp(id, 'ArmR');
    const at = o.at || sh.clone().addScaledVector(f, 0.55 * ch.sc / 0.407).add(v3(0, 0.75 * ch.sc / 0.407, 0));
    const chest = torsoC(id).addScaledVector(f, 1.35 * ch.sc / 0.407).add(v3(0, 0.25 * ch.sc / 0.407, 0));
    const down = sm(0.15, 0.7, dtc), give = cl(o.give ?? 0);
    const tgt = at.clone().lerp(chest, down);
    if (give > 0 && o.to) tgt.lerp(o.to.clone(), give * 0.8);
    SET.reach2(id, 'ArmR', tgt); SET.aim(id, 'ArmL', 0.15, 0, -0.08);
    return { at }; };

  // ---------------------------------------------------------------------------------------------- reset / after
  K.reset = () => {
    dadPlain();
    // the glasses back on Daniel's face, the face with glasses
    for (const [id, G2] of Object.entries(K.gl)) { if (!G2) continue; putGlasses(G2); const ch = CH[id]; if (!ch.o.glasses) { ch.o.glasses = true; refaceNow(ch); } }
    K.mitMode = {};
    for (const m of Object.values(K.fist)) m.visible = false;
    if (K.tp) K.tp.visible = false;
  };
  K.after = () => { for (const id of ['mia', 'dad']) applyMit(id); };
  K.reset();
  console.warn('cast16 heights', JSON.stringify(Object.fromEntries(['dan', 'mia', 'leo', 'mom', 'dad', 'fenn', 's_hugger'].filter(i => CH[i]).map(i => [i, +SET.bodyH(i).toFixed(2)]))));
  return K;
}

export function castReset16(E) { castReset14(E); if (K16) K16.reset(); }
export function castAfter16(E) { castAfter14(E); if (K16) K16.after(); }
