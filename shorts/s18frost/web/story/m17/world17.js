// s17 "Silent After Dark" - THE WORLD (web/story/m17/world17.js). World part: dresses the design block-in (street17.js, room17.js)
// and adds every world prop that moves, each a PURE FUNCTION OF THE ARGUMENTS the shot passes (story time + word times from
// W(line, 'word')); nothing is carried from frame to frame: every object a helper moves is registered with ST.home (reset() puts
// it back before each shot), every puff layer is cleared by ST.fogReset().
// Install: sets.js build(), after street17 / room17 / hark17 and BEFORE fog17 (it needs SET.billboards: it installs fog17's layer
// lazily on the first call) -> world17(E, ST). Models: src/models/t17_props.py (t17_trashcan, t17_cat, t17_glass, t17_shards,
// t17_sock_rack, t17_padded_door, t17_socks, t17_sash).
//
// API (times are ABSOLUTE story seconds: pass W(line, 'word') values; t = the frame's story time)
//   SET.dust(p, t0, t, o)          dust puff off the shingles where a foot lands at p (world) at t0: a low ring of grey-brown puffs
//                                  that spread + rise + fade over ~1.4 s, plus shingle grit. o.k size (1), o.n puffs (10),
//                                  o.col. Call it every frame of the shot for every landing foot (pure: nothing if t < t0).
//   SET.harkDust(feet, t0, t, o)   SET.dust for each of the four feet (feet = world points on the roof).
//   SET.ceilingDust(t0, t, o)      the bedroom ceiling raining dust + grit at the THUMP on our roof (line 18), o.at (world centre,
//                                  default the bedroom middle), o.k.
//   SET.smoke(t)                   a thin chimney smoke on a few lit houses (not ours): call it in street shots (optional).
//   SET.trashCrash(t, o)           the alley can + the cat (line 22): o.at = the CRASH word time (the can hits the ground at o.at;
//                                  the cat is on the lid before, leaps off at o.at - 0.45 and pushes the can over; the lid flies,
//                                  rolls on its rim and falls flat by o.at + 1.6; the cat runs off behind the cans).
//                                  Before o.at - 0.45 the cat sits on the lid washing a paw (tail swish); o.cat false hides it.
//                                  MAP.TrashCan = the tipping can's ground point, MAP.Cat = the cat on the lid (world).
//   SET.well.pose({ turns, open, hop, tilt })   THE LID + SCREW: turns = how many turns the screw is backed out (0 = tight; it rises
//                                  0.05 per turn and spins), open 0..1 (0 = on the ring, 1 = slid off and leaning against the back
//                                  of the ring on the cobbles), hop = lid lift (m) for the jumps (line 35), tilt = a rattle tilt.
//   SET.well.at(t, K)              the lid timeline from word times: K.unscrew [t0, t1] (the screw backs out 3 turns: squeak),
//                                  K.open [t0, t1] (lid lifted + slid off), K.slam t (the lid falls back in 0.25 s with a bounce:
//                                  the slam lands at t), K.screw [t0, t1] (cranked tight: 3 turns back in), K.hops [t...] (each a
//                                  jump of the closed lid + a rattle of the handle, 0.3 s), K.dusk (true: the sunset plant: Dad
//                                  screws it on: K.screw only, starting from 3 turns out). Returns { turns, open, hop, tilt }.
//                                  SET.well.screwTop() = the handle centre (world) for a hand IK; SET.well.lidAt = the lid centre.
//   SET.bedroom.window(u)          the bedroom's inner lower sash slides up (0 shut .. 1 open: 0.85 m), MAP.BedroomSill = the sill
//                                  centre (world) for the climb-out.
//   SET.bedroom.closet(u)          the wardrobe doors swing open (0 .. 1 = 100 deg; line 15 the gorilla jump: u by time).
//   SET.bedroom.pillowPat(t, times) the pillow dents under each pat (times = the pat contact times).
//   SET.kitchen = { glass(t, K), ... }  THE KITCHEN at MAP.Kitchen (340, 0, 300): TILE floor, counter + sink, fridge, table + chairs,
//                                  the window onto the night street (houses, lamp, lit windows), the HALL wall: THE PADDED FRONT DOOR
//                                  (SET.kitchen.door(u) opens it) and THE SOCK RACK. MAP.KitchenFloor (glass catch spot by the
//                                  table), MAP.KitchenWindow, MAP.FrontDoor, MAP.SockRack.
//   SET.kitchen.glass(t, K)        the glass of water: K.hand (world point or fn(t) -> point: held in Mia's hand until K.slip),
//                                  K.slip t (it slips), K.foot (point or fn(t): top of Daniel's sock foot; K.footQ its tilt: SET.footCatch's q), K.caught t (lands on the
//                                  foot), K.flip t (the hiccup knocks it off), K.smash t (hits the tiles: the glass is replaced by
//                                  the shards flying out + the puddle spreading + droplets). K.floor = the smash point (default the
//                                  foot point projected to the floor + 0.35 m forward). Returns 'hand' | 'fall' | 'foot' | 'flip' | 'smashed'.
//   SET.mailSocks                  the mailman's empty socks + cap on his doormat (south row porch, x -46.5), hidden unless a shot
//                                  sets .visible (line 1 / 34). MAP.MailPorch = the doormat centre (world), MAP.MailDoor.
//   SET.sunset(on)                 the sunset dressing for line 8 (kdusk): all windows dark (the lamps off), no chimney smoke.
export function world17(E, ST) {
  const { THREE, PI, v3, world, SET, place } = E;
  const MAP = SET.MAP, st = SET.st;
  const home = o => (ST.home ? ST.home(o) : o);
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const sm = (a, b, x) => { const u = clamp((x - a) / (b - a)); return u * u * (3 - 2 * u); };
  const lin = (a, b, x) => clamp((x - a) / (b - a));
  const H = (a, b) => E.hash(a, b);
  const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...o });
  const lb = ob => { ob.updateMatrixWorld(true); return new THREE.Box3().setFromObject(ob); };
  const LOG = (...a) => console.warn('WORLD17', ...a);
  const pt = (p, t) => (typeof p === 'function' ? p(t) : p);

  // ================================================================================================ puff layers (lazy)
  let DUST = null, GRIT = null, SMOKE = null, DROP = null;
  const layers = () => { if (DUST || !SET.billboards) return !!DUST;
    DUST = SET.billboards('Dust17', 160, { col: 0x9c9690, near: 1.2, ground: 0.05, order: 5 });
    GRIT = SET.billboards('Grit17', 220, { col: 0x5a4c40, near: 0.4, ground: 0.0, order: 6 });
    SMOKE = SET.billboards('Smoke17', 120, { col: 0xc8ccd8, near: 2.0, ground: 0.5, order: 4 });
    DROP = SET.billboards('Drops17', 60, { col: 0xd8ecff, near: 0.2, ground: 0.0, order: 6 });
    return true; };

  // dust puff off the shingles (a foot landing at p, time t0)
  SET.dust = (p, t0, t, o = {}) => { if (t < t0 || !layers()) return; const a = t - t0, life = o.life ?? 1.5; if (a > life) return;
    const k = o.k ?? 1, n = o.n ?? 10, seed = (o.seed ?? 0) + Math.round(p.x * 7 + p.z * 13);
    for (let j = 0; j < n; j++) { const ang = 2 * PI * (j + H(seed, j) * 0.6) / n, sp = (1.3 + 1.6 * H(seed, j + 40)) * k;
      const r = sp * (1 - Math.exp(-a * 3.2)) * 0.8 + 0.15 * k, up = (0.25 + 0.6 * H(seed, j + 80)) * k * (1 - Math.exp(-a * 2)) + 0.12 * k;
      const s = (0.7 + 1.4 * (1 - Math.exp(-a * 2.5)) + 0.5 * H(seed, j + 120)) * k;
      const al = 0.5 * sm(0, 0.06, a) * (1 - sm(0.25, life, a));
      DUST.add(p.x + Math.cos(ang) * r, p.y + up, p.z + Math.sin(ang) * r, s, ang + a, al, 0.6); }
    // shingle grit: small dark bits kicked up and falling back with gravity
    for (let j = 0; j < 8; j++) { const ang = 2 * PI * H(seed, j + 200), v = (1.5 + 2 * H(seed, j + 210)) * k, vy = (2.5 + 2.5 * H(seed, j + 220)) * k;
      const y = vy * a - 4.9 * a * a; if (y < -0.3) continue;
      GRIT.add(p.x + Math.cos(ang) * v * a, p.y + 0.1 + y, p.z + Math.sin(ang) * v * a, 0.12 * k, j, 0.9 * (1 - sm(0.6, 1.0, a)), 0.2); } };
  SET.harkDust = (feet, t0, t, o = {}) => feet.forEach((f, j) => SET.dust(f, t0, t, { ...o, seed: j * 31 }));

  // the ceiling raining dust (bedroom, line 18)
  SET.ceilingDust = (t0, t, o = {}) => { if (t < t0 || !layers()) return; const a = t - t0; if (a > 3.2) return;
    const c = o.at || v3(MAP.Bedroom.x - 5.6, MAP.Bedroom.y, MAP.Bedroom.z - 1.0), k = o.k ?? 1, ceil = c.y + (o.ceil ?? 4.1);
    for (let j = 0; j < 46; j++) { const t1 = H(j, 3) * 0.5, b = a - t1; if (b < 0) continue;
      const x = c.x + (H(j, 1) - 0.5) * 7, z = c.z + (H(j, 2) - 0.5) * 6, y = ceil - 0.05 - (0.6 + 0.8 * H(j, 4)) * b - 0.9 * b * b;
      if (y < c.y + 0.2) continue;
      DUST.add(x, y, z, (0.35 + 0.5 * b + 0.3 * H(j, 5)) * k, j + b, 0.45 * sm(0, 0.1, b) * (1 - sm(1.2, 2.6, b)), 0.8); }
    for (let j = 0; j < 60; j++) { const t1 = H(j, 13) * 0.35, b = a - t1; if (b < 0) continue;
      const y = ceil - 4.9 * b * b; if (y < c.y + 0.03) continue;
      DUST.add(c.x + (H(j, 11) - 0.5) * 6, y, c.z + (H(j, 12) - 0.5) * 5, 0.07 + 0.05 * H(j, 14), j, 0.6, 0.9); } };

  // ================================================================================================ the street: chimney smoke
  const smokeAt = [];
  for (const k of [6, 4, 3, 1, 'E2']) { const r = SET.ROOFS && SET.ROOFS[k]; if (r && r.chim) smokeAt.push(r.chim.clone()); }
  SET.smoke = t => { if (!layers() || ST.sunset) return;
    smokeAt.forEach((c, i) => { for (let j = 0; j < 9; j++) { const a = ((t * 0.22 + j / 9 + H(i, 9)) % 1);
      SMOKE.add(c.x + a * 1.8 + Math.sin(a * 5 + i) * 0.25, c.y + 0.3 + a * 4.2, c.z + a * 0.6, 0.5 + a * 1.9, a * 2 + i, 0.32 * sm(0, 0.15, a) * (1 - sm(0.45, 1, a)), 0.6); } }); };

  // ================================================================================================ the alley: trash cans + the cat
  // street17 placed three library st_trashcan: hidden, replaced by the modelled t17_trashcan (Can + Lid nodes)
  world.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Galvanized') { let r = n; while (r.parent && r.parent !== world) r = r.parent; r.visible = false; } });
  const cans = [];
  for (const [x, z, ry] of [[21.75, -7.7, 0.0], [20.7, -8.3, -0.5], [21.5, -9.25, 1.2]]) { const c = place('t17_trashcan', st(x, 0, z), ry, 1); cans.push(c); }
  const tip = cans[0], tipCan = tip.getObjectByName('Can'), tipLid = tip.getObjectByName('Lid');
  // the can under the street lamp light: a little rubbish bag + a cardboard box beside the cans (static dressing)
  { const box = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.42, 0.45), M(0xa07a4a)); box.position.copy(st(20.3, 0.21, -9.7)); box.rotation.y = 0.4; box.castShadow = box.receiveShadow = true; world.add(box);
    const flap = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.02, 0.22), M(0x8a6a40)); flap.position.set(0, 0.22, -0.3); flap.rotation.x = -0.6; box.add(flap);
    const tape = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.005, 0.06), M(0xc8b080)); tape.position.y = 0.212; box.add(tape); }
  home(tip); home(tipCan); home(tipLid);
  MAP.TrashCan = st(21.75, 0, -7.7);
  const cat = place('t17_cat', st(21.75, 1.1, -7.7), PI * 0.5, 1); cat.name = 'Cat17';
  const CP = {}; for (const nm of ['Head', 'Tail', 'LegFL', 'LegFR', 'LegBL', 'LegBR', 'Body']) { CP[nm] = cat.getObjectByName(nm); home(CP[nm]); }
  home(cat);
  MAP.Cat = cat.position.clone();
  // the can tips about its bottom edge toward the road (+Z) through the alley mouth (x 21.2 fence end .. 22.45 bus stop post)
  const canTop = 1.0, canR = 0.355;
  SET.trashCrash = (t, o = {}) => { const T0 = o.at ?? 0, push = T0 - 0.45, a = t - T0;
    const dir = o.dir ?? 1;
    // ---- the can: falls from push to T0 (angle ~ gravity), a small bounce after
    let ang = 0;
    if (t >= push) { const u = clamp((t - push) / (T0 - push)); ang = (PI / 2) * u * u; }
    if (t > T0) { const b = t - T0; ang = PI / 2 - 0.12 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 22)); }
    // pivot: the bottom rim on the +Z side (local, before the can's own ry): rotate about the X axis through (0, 0, canR)
    const pv = v3(0, 0, canR), q = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), ang * dir);
    tipCan.position.copy(pv).add(v3(0, 0, 0).sub(pv).applyQuaternion(q)); tipCan.quaternion.copy(q);
    // the lid: rides on the can until T0 - 0.05, then flies off along +Z, lands, rolls on its rim and falls flat
    if (t < T0 - 0.05) { tipLid.position.copy(pv).add(v3(0, canTop, 0).sub(pv).applyQuaternion(q)); tipLid.quaternion.copy(q); }
    else { const b = t - (T0 - 0.05), q0 = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), PI / 2 * 0.95 * dir);
      const start = pv.clone().add(v3(0, canTop, 0).sub(pv).applyQuaternion(q0));
      const roll = Math.min(b, 1.6), dist = 1.9 * (1 - Math.exp(-roll * 1.6));
      const fall = sm(0.9, 1.6, b);                                    // 0 rolling on its rim .. 1 lying flat
      const wob = Math.sin(b * 16) * 0.25 * (1 - fall) * Math.exp(-b * 1.2);
      const hop = b < 0.3 ? Math.sin(b / 0.3 * PI) * 0.18 : 0;
      tipLid.position.set(Math.sin(b * 2.2) * 0.18, (0.36 * (1 - fall) + 0.02 * fall) + hop, start.z + dist);
      const rollQ = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), dist / 0.36);
      const stand = new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), PI / 2 * (1 - fall) + wob);
      const flat = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), PI * fall);
      tipLid.quaternion.copy(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), PI / 2)).multiply(stand).multiply(rollQ).multiply(flat);
      if (fall > 0.99) { tipLid.quaternion.setFromAxisAngle(v3(1, 0, 0), PI); tipLid.position.y = 0.11; } }
    // ---- the cat
    cat.visible = o.cat !== false;
    const base = st(21.75, 0, -7.7), ryW = 0.0;
    const lidTop = v3(0, canTop + 0.1, 0).applyAxisAngle(v3(0, 1, 0), ryW).add(base);
    const land = st(22.7, 0, -8.7), away = st(25.0, 0, -12.5);   // inside the alley (no fence crossing), then off behind the bus stop
    const tc = t - push;
    const legs = (sw, amp) => { CP.LegFL.rotation.x = Math.sin(sw) * amp; CP.LegBR.rotation.x = Math.sin(sw) * amp; CP.LegFR.rotation.x = -Math.sin(sw) * amp; CP.LegBL.rotation.x = -Math.sin(sw) * amp; };
    CP.Tail.rotation.x = 0.25 * Math.sin(t * 2.6); CP.Tail.rotation.z = 0.35 * Math.sin(t * 1.7);
    if (tc < -0.25) {   // sitting on the lid (rear down), washing a paw
      cat.position.copy(lidTop); cat.rotation.set(0, PI * 0.75, 0);
      CP.Body.rotation.x = -0.35; CP.Body.position.y = -0.06; CP.LegBL.rotation.x = CP.LegBR.rotation.x = -1.1;
      CP.LegFL.rotation.x = -0.5 - 0.5 * Math.max(0, Math.sin(t * 5)); CP.Head.rotation.x = 0.25 + 0.2 * Math.max(0, Math.sin(t * 5)); }
    else if (tc < 0) {   // crouch to jump
      const c = sm(-0.25, 0, tc); cat.position.copy(lidTop); cat.position.y -= 0.06 * c; cat.rotation.set(0, PI * 0.75 + 0.6 * c, 0);
      CP.Body.rotation.x = -0.35 * (1 - c) + 0.15 * c; CP.LegBL.rotation.x = CP.LegBR.rotation.x = -1.1 * (1 - c) - 0.4 * c; CP.Head.rotation.x = -0.2 * c; }
    else if (tc < 0.5) {   // the leap: an arc from the lid to the sidewalk (the push knocks the can)
      const u = tc / 0.5; cat.position.lerpVectors(lidTop, land, u); cat.position.y += Math.sin(u * PI) * 0.55;
      cat.rotation.set(-0.5 + 1.0 * u, PI * 0.75 + 0.6, 0); legs(0, 0); CP.LegFL.rotation.x = CP.LegFR.rotation.x = -1.0 + u * 0.6; CP.LegBL.rotation.x = CP.LegBR.rotation.x = 0.9 - u * 0.5; }
    else {   // lands and bolts behind the cans into the dark of the alley
      const b = tc - 0.5, u = sm(0, 1.4, b), dir2 = Math.atan2(away.x - land.x, away.z - land.z);
      cat.position.lerpVectors(land, away, u); cat.position.y = Math.abs(Math.sin(b * 14)) * 0.06; cat.rotation.set(0, dir2 + PI, 0);
      legs(b * 22, 0.9); CP.Body.rotation.x = 0.05 * Math.sin(b * 22); cat.visible = cat.visible && u < 0.98; }
    MAP.Cat = cat.position.clone();
    return { can: ang, lid: tipLid.getWorldPosition(v3()) }; };

  // ================================================================================================ THE WELL: lid + screw
  const W = SET.well, lid = W.lid, screw = W.screw;
  const lid0 = { p: lid.position.clone(), q: lid.quaternion.clone() }, scr0 = { p: screw.position.clone(), q: screw.quaternion.clone() };
  const scrOff = scr0.p.clone().sub(lid0.p);   // the screw's offset from the lid origin (well local)
  // open pose: slid off to the BACK of the ring (-Z local, away from the road), standing on its edge on the cobbles, leaning its
  // bottom face against the rim's outer top edge (rim r 1.08 at y 0.85): solved so it touches, nothing through.
  const lean = 0.3, LR = 0.84, Ry = 0.85, Rr = 1.08;
  const cy = LR * Math.cos(lean), cz = -(Rr + (Ry - cy) * Math.tan(lean));
  const openP = v3(0, cy, cz);
  // local +Y (lid top) -> outward (-Z, up a little); the lid's local +Z edge goes down to the ground
  const openQ = new THREE.Quaternion().setFromAxisAngle(v3(1, 0, 0), -(PI / 2 - lean));
  const Q = new THREE.Quaternion();
  W.pose = (o = {}) => { const turns = o.turns ?? 0, open = clamp(o.open ?? 0), hop = o.hop ?? 0, tilt = o.tilt ?? 0;
    // the lid: lift a bit, swing up + over the back of the ring (an arc high enough to clear the rim), settle leaning
    const u = sm(0, 1, open), lift = Math.sin(u * PI) * 0.55 + 0.04 * sm(0, 0.15, open) * (1 - u);
    lid.position.lerpVectors(lid0.p, openP, u); lid.position.y += lift + hop;
    Q.copy(lid0.q).slerp(openQ, u); lid.quaternion.copy(Q);
    if (tilt) lid.quaternion.multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 0, 1), tilt));
    // the screw rides on the lid: spun by the turns, raised by the thread pitch (0.05 per turn)
    const off = scrOff.clone().add(v3(0, 0.05 * turns, 0)).applyQuaternion(lid.quaternion);
    screw.position.copy(lid.position).add(off);
    screw.quaternion.copy(lid.quaternion).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), -turns * 2 * PI));
    W.lidAt = lid.getWorldPosition(v3());
    return o; };
  W.screwTop = () => { screw.updateMatrixWorld(true); return v3(0, 0.53, 0).applyMatrix4(screw.matrixWorld); };
  home(lid); home(screw);
  W.at = (t, K = {}) => { let turns = 0, open = 0, hop = 0, tilt = 0;
    if (K.dusk && K.screw) turns = 3 * (1 - sm(K.screw[0], K.screw[1], t));
    if (K.unscrew) turns = 3 * sm(K.unscrew[0], K.unscrew[1], t);
    if (K.open) open = sm(K.open[0], K.open[1], t);
    if (K.slam !== undefined && t >= K.slam - 0.25) { const b = t - K.slam; open = b < 0 ? 0.35 * (-b / 0.25) ** 1.6 : 0; if (b >= 0) hop = 0.07 * Math.exp(-b * 9) * Math.abs(Math.sin(b * 26)); }
    if (K.screw && !K.dusk && t >= K.screw[0]) turns = 3 * (1 - sm(K.screw[0], K.screw[1], t));
    for (const th of K.hops || []) { const b = t - th; if (b >= 0 && b < 0.32) { hop += 0.05 * Math.sin(b / 0.32 * PI); tilt += 0.05 * Math.sin(b * 40) * (1 - b / 0.32); } }
    return W.pose({ turns, open, hop, tilt }); };

  // ================================================================================================ the mailman's socks (line 1 / 34)
  { const x = -46.5, zMat = 14 - 3.5 - 0.6;   // the south row faces -Z: its porch deck (y 0.45) runs z 10.5 .. 8.7
    const s = place('t17_socks', st(x, 0.45, 14 - 3.5 - 1.25), PI, 1); s.visible = false; SET.mailSocks = home(s);
    MAP.MailPorch = s.position.clone(); MAP.MailDoor = st(x - 1.55, 0, 10.5); }

  // ================================================================================================ sunset dressing (line 8)
  SET.sunset = on => { ST.sunset = !!on; if (on && E.setWindows) E.setWindows(0); };

  // ================================================================================================ THE BEDROOM
  const B0 = MAP.Bedroom, B = (x, z, y = 0) => v3(B0.x + x, B0.y + y, B0.z + z);
  SET.bedroom = {};
  { // the inner sash in the end-wall window (gd_upstairs 'DanWindow')
    const up = SET.upstairs, bb = new THREE.Box3(); up.updateMatrixWorld(true);
    up.traverse(n => { if (!n.isMesh || !n.material || n.material.name !== 'Glass') return; const b = new THREE.Box3().setFromObject(n);
      if (b.max.x < B0.x - 10.4 && b.min.z > B0.z - 6 && b.max.z < B0.z + 6) bb.union(b); });
    if (bb.isEmpty()) bb.set(B(-11.1, -0.8, 1.5), B(-10.9, 0.8, 3.3));
    LOG('DanWindow box', bb.min.toArray().map(x => x.toFixed(2)).join(','), bb.max.toArray().map(x => x.toFixed(2)).join(','));
    const wz = bb.max.z - bb.min.z, wy = bb.max.y - bb.min.y, cx = (bb.min.x + bb.max.x) / 2, cz = (bb.min.z + bb.max.z) / 2;
    const sash = place('t17_sash', v3(bb.max.x - 0.02, bb.min.y + 0.12, cz), -PI / 2, 1, null, { sx: Math.min(1.2, (wz - 0.2) / 1.5) });
    sash.scale.y = sash.scale.z = 1; sash.scale.set(Math.min(1.2, (wz - 0.2) / 1.5), Math.min(1.2, (wy - 0.24) / 1.8), 1);
    const sh = sash.getObjectByName('Sash'); home(sh); SET.bedroom.sashOb = sash;
    MAP.BedroomSill = v3(bb.max.x, bb.min.y + 0.1, cz);
    SET.bedroom.window = u => { sh.position.z = 0; sh.position.y = 0.85 * sm(0, 1, u); }; }
  { const wd = SET.closet, dl = wd && wd.getObjectByName('Door_L'), dr = wd && wd.getObjectByName('Door_R');
    if (dl) home(dl); if (dr) home(dr);
    SET.bedroom.closet = u => { const a = 1.75 * sm(0, 1, u); if (dl) dl.rotation.y = -a; if (dr) dr.rotation.y = a; }; }
  if (SET.miaPillow) home(SET.miaPillow);
  SET.bedroom.pillowPat = (t, times = []) => { const p = SET.miaPillow; if (!p) return; let d = 0;
    for (const tp of times) { const b = t - tp; if (b > -0.08 && b < 0.35) d = Math.max(d, b < 0 ? 1 + b / 0.08 : Math.exp(-b * 9)); }
    const s0 = p.scale.x; p.scale.set(s0 * (1 + 0.06 * d), s0 * (1 - 0.35 * d), s0 * (1 + 0.04 * d)); };

  // ================================================================================================ THE KITCHEN + the hall wall
  const K0 = MAP.Kitchen = v3(340, 0, 300), K = (x, z, y = 0) => v3(K0.x + x, K0.y + y, K0.z + z);
  const kitchen = SET.kitchen = {};
  const topAt = (ob, x, z, y0 = 6) => { const rc = new THREE.Raycaster(v3(x, y0, z), v3(0, -1, 0)); ob.updateMatrixWorld(true); const h = rc.intersectObject(ob, true)[0]; return h ? h.point.y : null; };
  const kr = place('cw_kitchen_room', K0.clone(), 0, 1); kitchen.room = kr;
  kr.traverse(n => { if (n.name === 'WallFront' || n.name === 'WallFrontMesh') n.visible = false; });
  const kb = lb(kr); LOG('kitchen box', kb.min.toArray().map(x => x.toFixed(2)).join(','), kb.max.toArray().map(x => x.toFixed(2)).join(','));
  const node = nm => { const n = kr.getObjectByName(nm); if (!n) return null; n.updateMatrixWorld(true); return n.getWorldPosition(v3()); };
  const WC = node('WindowCentre'), FD = node('FrontDoorSpot'), BD = node('BackDoorSpot'), HD = node('HallDoor');
  LOG('kitchen nodes window', WC && WC.toArray().map(x => x.toFixed(2)).join(','), 'front door', FD && FD.toArray().map(x => x.toFixed(2)).join(','),
    'back door', BD && BD.toArray().map(x => x.toFixed(2)).join(','), 'hall', HD && HD.toArray().map(x => x.toFixed(2)).join(','));
  // the TILE floor: a canvas texture (cream + slate-blue checker, grout lines, a little wear), laid over the room floor
  const fl = kr.getObjectByName('Floor') || kr.getObjectByName('FloorMesh');
  const flY = fl ? lb(fl).max.y : K0.y;
  { const tile = E.canvasTex(512, 512, (g, w) => { const n = 8, s = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const dark = (i + j) % 2 === 1, h = H(i * 9 + j, 77);
        const c = dark ? [64 + h * 10, 86 + h * 10, 120 + h * 12] : [232 - h * 10, 226 - h * 10, 212 - h * 8];
        g.fillStyle = `rgb(${c.map(Math.round).join(',')})`; g.fillRect(i * s, j * s, s, s);
        const gr = g.createLinearGradient(i * s, j * s, i * s + s, j * s + s); gr.addColorStop(0, 'rgba(255,255,255,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.08)');
        g.fillStyle = gr; g.fillRect(i * s, j * s, s, s); }
      g.strokeStyle = 'rgb(150,146,138)'; g.lineWidth = 5; for (let i = 0; i <= n; i++) { g.beginPath(); g.moveTo(i * s, 0); g.lineTo(i * s, w); g.stroke(); g.beginPath(); g.moveTo(0, i * s); g.lineTo(w, i * s); g.stroke(); } });
    tile.wrapS = tile.wrapT = THREE.RepeatWrapping; tile.repeat.set((kb.max.x - kb.min.x) / 4.8, (kb.max.z - kb.min.z) / 4.8); tile.anisotropy = 8;
    const g = new THREE.PlaneGeometry(kb.max.x - kb.min.x - 0.02, kb.max.z - kb.min.z - 0.02); g.rotateX(-PI / 2);
    const tm = new THREE.MeshStandardMaterial({ map: tile, roughness: 0.32, metalness: 0.0, polygonOffset: true, polygonOffsetFactor: -2 });
    const m = new THREE.Mesh(g, tm); m.position.set((kb.min.x + kb.max.x) / 2, flY + 0.004, (kb.min.z + kb.max.z) / 2); m.receiveShadow = true; m.name = 'KitchenTiles'; world.add(m);
    kitchen.floorY = flY + 0.004; }
  const counter = place('bt2_kitchen_counter', K(0.5, -6.5 + 1.5), 0, 1.0); { const b = lb(counter); counter.position.z += (K0.z - 6.5 + 0.05) - b.min.z; }
  const fr = place('cw_fridge', K(-5.6, -6.5 + 1.0), 0, 0.95); { const b = lb(fr); fr.position.z += (K0.z - 6.5 + 0.06) - b.min.z; }
  place('in_plant_pot', K(6.6, -5.6), 0.5, 0.9);
  if (E.G.ho_clock_wall) place('ho_clock_wall', K(-2.6, -6.5 + 0.12, 3.9), 0, 0.8);
  const TX = 1.6, TZ = 1.2;
  const table = place('bt2_kitchen_table', K(TX, TZ), 0, 1.0); const tbb = lb(table);
  const ttop = topAt(table, K0.x + TX + 0.3, K0.z + TZ + 0.3) ?? (tbb.max.y - 0.25);
  place('cw_kitchen_chair', K(TX - 1.55, TZ), PI / 2, 1.0); place('cw_kitchen_chair', K(TX + 1.55, TZ), -PI / 2, 1.0);
  MAP.KitchenTable = { p: v3(K0.x + TX, ttop, K0.z + TZ), o: table };
  // the catch / smash spot: the open tiles left of the table (between the fridge and the table)
  MAP.KitchenFloor = v3(K0.x - 2.4, kitchen.floorY, K0.z + 1.6);
  MAP.KitchenWindow = WC || K(0.5, -6.5, 2.2);
  // THE HALL WALL (the room's left wall, -X): the padded front door + the sock rack beside it
  { const hd = kr.getObjectByName('HallDoor'); const hp = HD || K(-8.2, 0, 0.8);   // 'HallDoor' is a marker on the hall wall's room face (the doorway centre)
    if (hd) hd.traverse(n => { if (n.isMesh) n.visible = false; });
    const xw = hp.x, dz = hp.z - K0.z;   // the hall wall's room face + the doorway centre (local z)
    const door = place('t17_padded_door', v3(xw + 0.12, flY, K0.z + dz), PI / 2, 1);   // proud of the wall: the chair rail stays behind it kitchen.doorOb = door;
    { const hdr = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.62, 1.78), M(0xeeece4, { roughness: 0.6 })); hdr.position.set(xw + 0.08, flY + 2.84, K0.z + dz); hdr.castShadow = hdr.receiveShadow = true; world.add(hdr); }
    const leaf = door.getObjectByName('Leaf'); home(leaf); kitchen.door = u => { leaf.rotation.y = -1.6 * sm(0, 1, u); };
    MAP.FrontDoor = v3(xw + 0.3, flY, K0.z + dz);
    // a dark hall behind the door (seen when it opens)
    const hall = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 2.2), M(0x2a2622, { side: THREE.BackSide })); hall.position.set(xw - 1.25, flY + 1.5, K0.z + dz); world.add(hall);
    const rack = place('t17_sock_rack', v3(xw + 0.34, flY, K0.z + dz + 1.7), PI / 2, 1); MAP.SockRack = v3(xw + 0.75, flY, K0.z + dz + 1.7);
    if (E.G.in_coat_rack) place('in_coat_rack', v3(xw + 0.4, flY, K0.z + dz - 1.5), PI / 2, 1.0);
    const mat = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.025, 1.3), M(0x7a4a32)); mat.position.set(xw + 0.6, flY + 0.013, K0.z + dz); mat.receiveShadow = true; world.add(mat); }
  // OUTSIDE THE KITCHEN WINDOW: the night street (dark yard, a fence, the row opposite with lit windows, a lamp, pines)
  { const wz = (MAP.KitchenWindow.z), yb = K0.y - 0.0;
    const pl = (w, d, x, z, y, m) => { const g = new THREE.PlaneGeometry(w, d); g.rotateX(-PI / 2); const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.receiveShadow = true; world.add(o); return o; };
    pl(90, 50, K0.x, wz - 30, yb - 0.05, M(0x7d9a62, { map: E.tex('../textures/grass_col.jpg', 20, 12) }));
    pl(90, 8, K0.x, wz - 16, yb - 0.04, M(0x9a9aa2, { map: E.tex('../textures/asphalt_col.jpg', 15, 1.4) }));
    for (const [x, v] of [[-17, 'b'], [-8.5, 'c'], [0, 'a'], [8.5, 'd'], [17, 'b']]) place('t17_house_' + v, v3(K0.x + x, yb, wz - 25), 0, 1);
    place('st_lamp_classic', v3(K0.x + 3, yb, wz - 12.5), 0, 1);
    for (const x of [-6, 6]) place('st_picket_fence', v3(K0.x + x, yb, wz - 6), 0, 1);
    for (let k = 0; k < 10; k++) place('nt_pine_tall', v3(K0.x - 30 + k * 6.5, yb, wz - 36 - H(k, 21) * 6), H(k, 22) * 6, 1.3 + H(k, 23) * 0.5); }

  // ---- the glass of water + the smash
  const glass = place('t17_glass', K(0, 0), 0, 1.25); glass.visible = false; home(glass); kitchen.glassOb = glass;
  const shards = place('t17_shards', K(0, 0), 0, 1.25); shards.visible = false; home(shards);
  const SH = []; shards.traverse(n => { if (/^Shard\d$|^Base$|^Puddle$/.test(n.name)) { SH.push({ n, p: n.position.clone(), q: n.quaternion.clone() }); home(n); } });
  const gq = new THREE.Quaternion();
  kitchen.glass = (t, k = {}) => {
    const hand = pt(k.hand, t), foot = pt(k.foot, t);
    const fY = kitchen.floorY, floor = k.floor || (foot ? v3(foot.x + 0.35, fY, foot.z + 0.15) : MAP.KitchenFloor);
    const set = (p, rx = 0, rz = 0, vis = true) => { glass.visible = vis; glass.position.copy(p); glass.rotation.set(rx, 0, rz); };
    shards.visible = false;
    if (k.slip === undefined || t < k.slip) { if (hand) set(hand); return 'hand'; }
    if (k.caught === undefined || t < k.caught) {   // the fall: hand -> foot top (or the floor), a slow tumble
      const to = foot || floor, u = clamp((t - k.slip) / ((k.caught ?? k.slip + 0.5) - k.slip));
      const p = v3().lerpVectors(hand || to, to, u); set(p, 0.9 * Math.sin(u * PI) * 0.6, 0.5 * u * (1 - u)); return 'fall'; }
    if (k.flip === undefined || t < k.flip) {   // balanced on the sock foot (a little wobble that settles)
      const b = t - k.caught; set(foot, 0.08 * Math.exp(-b * 4) * Math.sin(b * 18), 0.06 * Math.exp(-b * 4) * Math.cos(b * 15));
      // (cast review 2) K.footQ (Quaternion or fn(t), SET.footCatch's q): the glass stands tilted ON the instep, the wobble on top
      const fq = pt(k.footQ, t); if (fq) glass.quaternion.premultiply(fq); return 'foot'; }
    const sT = k.smash ?? k.flip + 0.45;
    if (t < sT) {   // knocked off: up + over in an arc, spinning, onto the tiles
      const u = clamp((t - k.flip) / (sT - k.flip)), p = v3().lerpVectors(foot, floor, u); p.y = foot.y + (fY - foot.y) * u * u + Math.sin(u * PI) * 0.35;
      set(p, -2.6 * u, 1.2 * u); return 'flip'; }
    // smashed: the shards fly out from the impact and settle at their spots; the puddle spreads; droplets
    glass.visible = false; shards.visible = true; shards.position.copy(floor); shards.position.y = fY;
    const b = t - sT;
    for (const [j, s] of SH.entries()) {
      if (s.n.name === 'Puddle') { const g = 0.15 + 0.85 * (1 - Math.exp(-b * 3.5)); s.n.scale.set(g, 1, g); continue; }
      const u = 1 - Math.exp(-b * 9), hop = Math.max(0, Math.sin(Math.min(1, b / 0.32) * PI)) * (0.12 + 0.12 * H(j, 61));
      s.n.position.set(s.p.x * u, s.p.y + hop, s.p.z * u);
      s.n.quaternion.copy(s.q).multiply(gq.setFromAxisAngle(v3(0, 1, 0), (1 - u) * 6 * (H(j, 62) - 0.5))); }
    if (layers() && b < 0.7) for (let j = 0; j < 18; j++) { const ang = 2 * PI * H(j, 71), v = 0.8 + 1.6 * H(j, 72), vy = 1.2 + 2.0 * H(j, 73);
      const y = vy * b - 4.9 * b * b; if (y < 0) continue;
      DROP.add(floor.x + Math.cos(ang) * v * b, fY + 0.03 + y, floor.z + Math.sin(ang) * v * b, 0.06 + 0.05 * H(j, 74), j, 0.85, 0.9); }
    return 'smashed'; };
  return { cans, cat };
}
