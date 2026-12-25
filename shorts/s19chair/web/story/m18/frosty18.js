// s18 "Don't Move When The Music Stops" - MR. FROSTY BLOCK-OUT + RIG CONTRACT (web/story/m18/frosty18.js). DESIGN part.
// A detailed three.js block-out at the FINAL size, with the node names and the pose API the truck part keeps when it swaps the
// meshes for the bpy GLB (src/models/t18_frosty.py -> assets/t18_frosty.glb). Everything is posed by SET.frosty.pose(o): a pure
// function of its arguments (no state between frames), so a shot can call it with values computed from story time.
//
// TRUCK FRAME (local): origin on the ground midway between the axles, FORWARD = +X, up +Y, RIGHT = +Z (the kerb / serving
// side: window + striped awning), LEFT = -Z (the street side: the brass SPEAKER horn, its coiled cable and the big yellow PLUG
// in its socket box). Size: length 7.2 (x -3.6 .. 3.6), width 2.7, box roof 3.0 (= 1.6 x the t17 car's 1.86), giant cone tip
// up to 5.35 with the cherry on top (light origin ~5.5). Wheels r 0.52 at x -2.35 / +2.25.
//
// pose(o):  o.p (world v3 of the origin), o.yaw (rad about +Y; 0 = facing +X), o.bounce (body pitch, rad: + nose down, the
//           park bounce), o.roll, o.wheel (rad, wheel spin), o.eyes (0 dark .. 1 glowing), o.wide (0 .. 1 eyes widen x1.35),
//           o.light: null (off) | { yaw, pitch } (truck-local: pitch from straight down, yaw about +Y) | { at: world v3 } (aimed
//           at a ground point), o.light.k (0..1 strength), o.light.r (ground circle radius, default 2.3)
//           o.arm: { base (yaw about +Y, 0 = folded pointing forward), a1 (shoulder lift), a2 (elbow), a3 (wrist), head (head
//           pitch), roll (head sniff roll), lid (0 open .. 1 shut: the lever + the scoop lid) } | o.armFold (0..1: 1 = folded
//           flat on the roof, the default), o.fold (0..1: the self-scoop lawn-chair fold, 1 = gone: the truck part replaces this)
// returns { cherry (world v3: the lens), circle (world v3: centre of the red circle on the ground, or null), head (world v3:
//           the scoop bowl centre), plug (world v3), plugBox: Box3 }
// SET.frosty.ground = (x, z) -> y   (the set's ground under the circle; default 0.012 = the road)
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export function frosty18(E, ST, o = {}) {
  const { THREE, PI, v3, world, SET, canvasTex } = E;
  const G = new THREE.Group(); G.name = 'Frosty'; world.add(G);
  const BODY = new THREE.Group(); BODY.name = 'Body'; G.add(BODY);
  const M = (c, x = {}) => { const m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...x }); return m; };
  const mats = {
    pink: M(0xf29bbd, { name: 'FrostyPink', roughness: 0.45 }), white: M(0xfbf7f2, { name: 'FrostyWhite', roughness: 0.45 }),
    chrome: M(0xd8dde2, { name: 'FrostyChrome', metalness: 0.9, roughness: 0.25 }), tyre: M(0x1c1c20, { name: 'FrostyTyre', roughness: 0.9 }),
    glass: M(0x5f86a8, { name: 'FrostyGlass', metalness: 0.2, roughness: 0.12 }), dark: M(0x2a2830, { name: 'FrostyDark', roughness: 0.7 }),
    steel: M(0xa9b0b8, { name: 'FrostyArm', metalness: 0.75, roughness: 0.35 }), joint: M(0x6c7682, { name: 'FrostyJoint', metalness: 0.8, roughness: 0.3 }),
    waffle: M(0xd9a55e, { name: 'FrostyWaffle', roughness: 0.8 }), cream: M(0xfff6e6, { name: 'FrostyCream', roughness: 0.6 }),
    cherry: M(0xe0102a, { name: 'FrostyCherry', roughness: 0.25, emissive: 0xff1030, emissiveIntensity: 0 }),
    lens: M(0xffd0d8, { name: 'FrostyLens', roughness: 0.05, emissive: 0xff2040, emissiveIntensity: 0, transparent: true, opacity: 0.85 }),
    brass: M(0xd9a441, { name: 'FrostyBrass', metalness: 0.85, roughness: 0.3 }), cable: M(0x16161a, { name: 'FrostyCable', roughness: 0.5 }),
    plug: M(0xffd21a, { name: 'FrostyPlug', roughness: 0.4 }), prong: M(0xe8e4dc, { name: 'FrostyProng', metalness: 0.9, roughness: 0.2 }),
    socket: M(0x5a5e66, { name: 'FrostySocket', roughness: 0.6, metalness: 0.3 }),
    eye: M(0xfffbe8, { name: 'FrostyEye', roughness: 0.2, emissive: 0xfff2c0, emissiveIntensity: 0 }), pupil: M(0x1a1a22, { name: 'FrostyPupil', roughness: 0.4 }),
  };
  for (const m of Object.values(mats)) if (SET.desat) SET.desat[m.name] = 1;   // full colour: pink / cherry red / plug yellow
  const add = (geo, m, x, y, z, par = BODY, name) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; if (name) o.name = name; par.add(o); return o; };
  const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
  build(); return SET.frosty;

  function build() {
    // ------------------------------------------------------------------------------------------- the box body + the cab
    // box (serving body) x -3.6 .. 1.3, the cab x 1.3 .. 3.6 (lower: hood to 1.55, cab roof 2.55)
    add(rbox(4.95, 1.05, 2.7, 0.2), mats.pink, -1.15, 1.2, 0);                  // lower pink band 0.68 .. 1.72
    add(rbox(4.95, 1.38, 2.7, 0.28), mats.white, -1.15, 2.33, 0);               // upper white 1.64 .. 3.02
    add(rbox(4.8, 0.08, 2.56, 0.03), mats.pink, -1.15, 3.04, 0);                // pink roof trim
    add(rbox(2.3, 0.95, 2.6, 0.22), mats.pink, 2.45, 1.15, 0);                  // cab lower / hood 0.68 .. 1.62
    add(rbox(1.5, 1.0, 2.5, 0.25), mats.white, 2.05, 2.05, 0);                  // cab upper 1.55 .. 2.55
    { const ws = add(new THREE.BoxGeometry(0.06, 0.72, 2.2), mats.glass, 2.82, 2.06, 0); ws.rotation.z = 0.28; }   // windshield
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.9, 0.62, 0.04), mats.glass, 2.0, 2.1, s * 1.255);     // cab side windows
    add(rbox(0.25, 0.42, 2.66, 0.1), mats.chrome, 3.6, 0.82, 0);                // front bumper
    add(rbox(0.22, 0.36, 2.74, 0.1), mats.chrome, -3.62, 0.84, 0);              // rear bumper
    add(new THREE.BoxGeometry(6.6, 0.3, 2.3), mats.dark, -0.2, 0.55, 0);        // chassis under the body (hides the wheel wells)
    // the FACE: painted smiling grille on the front (canvas) + the two headlight EYES (glowing / widening)
    const grille = canvasTex(512, 256, (g, w, h) => { g.fillStyle = '#f29bbd'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#3a2430'; g.beginPath(); g.moveTo(70, 70); g.quadraticCurveTo(w / 2, 300, w - 70, 70); g.quadraticCurveTo(w / 2, 170, 70, 70); g.fill();
      g.fillStyle = '#fffaf2'; for (let k = 0; k < 9; k++) { const x0 = 104 + k * 34; g.fillRect(x0, 92 + Math.abs(k - 4) * -2 + 8, 26, 34 - Math.abs(k - 4) * 3); }
      g.strokeStyle = '#c86a90'; g.lineWidth = 10; g.lineCap = 'round'; g.beginPath(); g.arc(70, 66, 18, PI * 0.9, PI * 1.6); g.stroke(); g.beginPath(); g.arc(w - 70, 66, 18, PI * 1.4, PI * 0.1); g.stroke(); });
    { const gm = M(0xffffff, { map: grille, name: 'FrostyGrille' }); if (SET.desat) SET.desat.FrostyGrille = 1;
      const f = add(new THREE.PlaneGeometry(2.3, 0.82), gm, 3.611, 1.12, 0); f.rotation.y = PI / 2; }
    const eyes = [];
    for (const s of [-1, 1]) { const E0 = new THREE.Group(); E0.position.set(3.58, 1.42, s * 0.92); BODY.add(E0);
      const rim = add(new THREE.TorusGeometry(0.24, 0.05, 10, 28), mats.chrome, 0, 0, 0, E0); rim.rotation.y = PI / 2;
      const ball = add(new THREE.SphereGeometry(0.23, 24, 14, 0, PI), mats.eye, 0, 0, 0, E0); ball.rotation.y = PI / 2; ball.scale.set(1, 1, 0.45);
      const pu = add(new THREE.CircleGeometry(0.085, 20), mats.pupil, 0.106, 0.02, -s * 0.02, E0); pu.rotation.y = PI / 2;
      eyes.push(E0); }
    // wheels (pure function of o.wheel)
    const wheels = [];
    for (const x of [-2.35, 2.25]) for (const s of [-1, 1]) { const W = new THREE.Group(); W.position.set(x, 0.52, s * 1.2); G.add(W);
      const ty = add(new THREE.CylinderGeometry(0.52, 0.52, 0.42, 28), mats.tyre, 0, 0, 0, W); ty.rotation.x = PI / 2;
      const hb = add(new THREE.CylinderGeometry(0.3, 0.3, 0.44, 20), mats.chrome, 0, 0, 0, W); hb.rotation.x = PI / 2;
      for (let k = 0; k < 5; k++) { const sp = add(new THREE.BoxGeometry(0.06, 0.4, 0.06), mats.dark, 0, 0, s * 0.225, W); sp.rotation.z = k * 2 * PI / 5; sp.position.set(0, 0, s * 0.225); }
      wheels.push(W); }
    // fenders over the wheels (pink arches)
    for (const x of [-2.35, 2.25]) for (const s of [-1, 1]) { const f = add(new THREE.TorusGeometry(0.66, 0.11, 8, 20, PI), mats.pink, x, 0.6, s * 1.33); }
    // ------------------------------------------------------------------------------------------- the lettering + the window
    const sideTex = flip => canvasTex(1024, 256, (g, w, h) => { g.clearRect(0, 0, w, h);
      g.font = '900 150px Cap'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.lineWidth = 26; g.strokeStyle = '#ffffff'; g.strokeText('MR. FROSTY', w / 2, h / 2 + 6);
      g.fillStyle = '#e8508a'; g.fillText('MR. FROSTY', w / 2, h / 2 + 6);
      g.fillStyle = '#7ac8f0'; for (let k = 0; k < 14; k++) { g.beginPath(); g.arc(30 + k * 74, h - 18, 7, 0, 2 * PI); g.fill(); } });
    const lt = M(0xffffff, { map: sideTex(), transparent: true, name: 'FrostyLetters', roughness: 0.5 }); if (SET.desat) SET.desat.FrostyLetters = 1;
    { const a = add(new THREE.PlaneGeometry(3.9, 0.98), lt, -1.4, 2.42, -1.352); a.rotation.y = PI; a.castShadow = false; }    // left (street) side
    // right (kerb) side: the serving window + the awning; lettering above the window is lower case smaller (painted)
    add(new THREE.BoxGeometry(2.2, 0.95, 0.04), mats.glass, -1.7, 2.18, 1.352, BODY, 'ServeWindow');
    add(new THREE.BoxGeometry(2.4, 0.08, 0.36), mats.white, -1.7, 1.66, 1.5, BODY, 'ServeShelf');
    { const st = canvasTex(256, 64, (g, w, h) => { for (let k = 0; k < 8; k++) { g.fillStyle = k % 2 ? '#fbf7f2' : '#f06a9e'; g.fillRect(k * 32, 0, 32, h); }
        g.fillStyle = '#f06a9e'; for (let k = 0; k < 8; k++) { g.beginPath(); g.arc(k * 32 + 16, h - 2, 16, 0, PI); g.fill(); } });
      const am = M(0xffffff, { map: st, side: THREE.DoubleSide, name: 'FrostyAwning' }); if (SET.desat) SET.desat.FrostyAwning = 1;
      const aw = add(new THREE.PlaneGeometry(2.6, 0.75), am, -1.7, 2.88, 1.66, BODY, 'Awning'); aw.rotation.x = -1.05; }
    { const a = add(new THREE.PlaneGeometry(2.6, 0.66), lt, 0.25, 2.62, 1.353); a.castShadow = false; a.scale.set(0.62, 0.62, 1); a.position.x = 0.55; }
    // ------------------------------------------------------------------------------------------- the GIANT CONE + the CHERRY light
    const CONE = new THREE.Group(); CONE.name = 'Cone'; CONE.position.set(-0.4, 3.06, 0.45); BODY.add(CONE);
    add(new THREE.CylinderGeometry(0.55, 0.62, 0.18, 24), mats.pink, 0, 0.09, 0, CONE);                       // the holder ring on the roof
    { const wt = canvasTex(256, 256, (g, w, h) => { g.fillStyle = '#d9a55e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#a8732e'; g.lineWidth = 9;
        for (let k = -8; k < 16; k++) { g.beginPath(); g.moveTo(k * 32, 0); g.lineTo(k * 32 + h, h); g.stroke(); g.beginPath(); g.moveTo(k * 32, h); g.lineTo(k * 32 + h, 0); g.stroke(); } });
      wt.wrapS = wt.wrapT = THREE.RepeatWrapping; wt.repeat.set(3, 2); mats.waffle.map = wt;
      add(new THREE.CylinderGeometry(0.78, 0.16, 1.4, 28, 1, true), mats.waffle, 0, 0.88, 0, CONE).material.side = THREE.DoubleSide; }
    add(new THREE.TorusGeometry(0.76, 0.07, 10, 32), mats.waffle, 0, 1.57, 0, CONE).rotation.x = PI / 2;      // cone rim
    // soft-serve swirl: four stacked tori shrinking + the tip
    [[0.72, 0.26, 1.72], [0.58, 0.24, 2.06], [0.42, 0.21, 2.36], [0.26, 0.17, 2.6]].forEach(([R, r, y]) => { const t = add(new THREE.TorusGeometry(R, r, 14, 36), mats.cream, 0, y, 0, CONE); t.rotation.x = PI / 2; });
    add(new THREE.ConeGeometry(0.24, 0.42, 20), mats.cream, 0, 2.86, 0, CONE);
    const CH = new THREE.Group(); CH.name = 'Cherry'; CH.position.set(0, 3.2, 0); CONE.add(CH);                 // the searchlight head (spins)
    add(new THREE.SphereGeometry(0.34, 28, 18), mats.cherry, 0, 0, 0, CH);
    const LENS = add(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 24), mats.lens, 0, -0.04, 0.3, CH); LENS.rotation.x = PI / 2;   // the lens on its +Z face
    { const stem = add(new THREE.CylinderGeometry(0.025, 0.035, 0.42, 8), M(0x4c7a2a, { name: 'FrostyStem' }), 0.08, 0.42, -0.05, CH); stem.rotation.z = -0.35; }
    // the visible red light: a soft open cone from the lens to the ground + the red CIRCLE on the ground + a real red spot
    const beamTex = canvasTex(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,60,80,0.75)'); gr.addColorStop(1, 'rgba(255,30,60,0.10)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const beamM = new THREE.MeshBasicMaterial({ map: beamTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: true, opacity: 0.55, name: 'FrostyBeam' });
    const BEAM = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.04, 1, 40, 1, true), beamM); BEAM.name = 'Beam'; BEAM.renderOrder = 6; world.add(BEAM);
    const ringTex = canvasTex(256, 256, (g, w) => { const rg = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      rg.addColorStop(0, 'rgba(255,40,60,0.55)'); rg.addColorStop(0.78, 'rgba(255,40,60,0.6)'); rg.addColorStop(0.86, 'rgba(255,90,100,0.95)'); rg.addColorStop(0.93, 'rgba(255,40,60,0.5)'); rg.addColorStop(1, 'rgba(255,0,30,0)');
      g.fillStyle = rg; g.fillRect(0, 0, w, w); });
    const circM = new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: true, polygonOffset: true, polygonOffsetFactor: -4, name: 'FrostyCircle' });
    const CIRC = new THREE.Mesh(new THREE.CircleGeometry(1, 48), circM); CIRC.rotation.x = -PI / 2; CIRC.name = 'RedCircle'; CIRC.renderOrder = 5; world.add(CIRC);
    const SPOT = new THREE.SpotLight(0xff2a40, 0, 30, 0.3, 0.35, 1.2); SPOT.castShadow = false; world.add(SPOT); world.add(SPOT.target);
    // ------------------------------------------------------------------------------------------- the 3-joint SCOOP ARM
    // base turntable on the roof's left rear (x -2.9, z -0.75); seg1 2.7, seg2 2.4, seg3 1.7, the scoop head (hemisphere r 0.55
    // bowl + a lid on a lever). FK: base yaw -> J1 (pitch about local Z) -> seg1 along +X -> J2 -> seg2 -> J3 -> seg3 -> HEAD.
    const ARM = new THREE.Group(); ARM.name = 'ArmBase'; ARM.position.set(-2.9, 3.06, -0.85); BODY.add(ARM);
    add(new THREE.CylinderGeometry(0.42, 0.48, 0.22, 24), mats.joint, 0, 0.11, 0, ARM);
    const J = [], L = [2.7, 2.4, 1.7];
    let par = ARM; let y0 = 0.36;
    for (let k = 0; k < 3; k++) { const j = new THREE.Group(); j.name = 'J' + (k + 1); j.position.set(k ? L[k - 1] : 0, k ? 0 : y0, k === 1 ? -0.3 : k === 2 ? 0.3 : 0); par.add(j);   // the joints step sideways: the folded arm is a flat Z-fold, segments side by side
      const pin = add(new THREE.CylinderGeometry(0.2 - k * 0.025, 0.2 - k * 0.025, k ? 0.74 : 0.5, 18), mats.joint, 0, 0, k === 1 ? 0.15 : k === 2 ? -0.15 : 0, j); pin.rotation.x = PI / 2;
      const s = 0.26 - k * 0.04; add(rbox(L[k] - 0.2, s, s, 0.05), mats.steel, L[k] / 2, 0, 0, j, 'Seg' + (k + 1));
      add(new THREE.BoxGeometry(L[k] * 0.6, 0.05, s + 0.02), mats.joint, L[k] / 2, s / 2 + 0.02, 0, j);    // a rib on top
      J.push(j); par = j; }
    const HEAD = new THREE.Group(); HEAD.name = 'ScoopHead'; HEAD.position.set(L[2], 0, 0); par.add(HEAD);
    const bowlG = new THREE.SphereGeometry(0.58, 28, 14, 0, 2 * PI, PI / 2, PI / 2);       // lower hemisphere (open up)
    const bowl = add(bowlG, mats.chrome, 0.62, 0, 0, HEAD, 'Bowl'); bowl.material = mats.chrome; bowl.geometry.computeVertexNormals(); bowl.rotation.z = -PI / 2; // opening faces +X (forward along the arm)
    mats.chrome.side = THREE.DoubleSide;
    add(new THREE.CylinderGeometry(0.1, 0.1, 0.5, 12), mats.joint, 0.15, 0, 0, HEAD).rotation.z = PI / 2;
    const LID = new THREE.Group(); LID.name = 'Lid'; LID.position.set(0.62, 0.0, 0); HEAD.add(LID);         // the scraper band (swings shut)
    { const band = add(new THREE.TorusGeometry(0.56, 0.05, 8, 24, PI), mats.steel, 0, 0, 0, LID); band.rotation.y = PI / 2; }
    const LEVER = new THREE.Group(); LEVER.name = 'Lever'; LEVER.position.set(0.0, 0.18, 0); HEAD.add(LEVER);
    add(new THREE.BoxGeometry(0.6, 0.06, 0.08), mats.joint, -0.3, 0.05, 0, LEVER); add(new THREE.SphereGeometry(0.07, 10, 8), M(0xe0102a, { name: 'FrostyKnob' }), -0.6, 0.05, 0, LEVER);
    // ------------------------------------------------------------------------------------------- SPEAKER + CABLE + PLUG (left side)
    const SPK = new THREE.Group(); SPK.name = 'Speaker'; SPK.position.set(-3.05, 2.62, -1.36); BODY.add(SPK);
    add(new THREE.BoxGeometry(0.5, 0.36, 0.12), mats.brass, 0, 0, -0.06, SPK);                              // mount plate
    { const pts = []; for (let k = 0; k <= 16; k++) { const u = k / 16; pts.push(new THREE.Vector2(0.09 + 0.55 * Math.pow(u, 2.6), u * 0.95)); }
      const horn = add(new THREE.LatheGeometry(pts, 36), mats.brass, 0, 0, -0.12, SPK, 'Horn'); horn.material = mats.brass; mats.brass.side = THREE.DoubleSide;
      horn.rotation.x = -PI / 2 + 0.0; horn.rotation.z = 0; horn.rotation.order = 'YXZ'; horn.rotation.y = -0.45;   // the bell points out (-Z) and back
      add(new THREE.TorusGeometry(0.64, 0.035, 8, 36), mats.brass, 0, 0, 0, horn).position.y = 0.95;
      const grill = add(new THREE.CircleGeometry(0.6, 32), mats.dark, 0, 0.9, 0, horn); grill.rotation.x = PI / 2; grill.material = M(0x3a2c20, { name: 'FrostyHornIn', side: THREE.DoubleSide }); }
    // socket box low on the side panel + the big yellow PLUG in it (node Plug: the plug part pulls it out with SET.frosty.plug)
    const SOCK = new THREE.Group(); SOCK.name = 'Socket'; SOCK.position.set(-1.45, 1.16, -1.35); BODY.add(SOCK);
    add(rbox(0.86, 0.8, 0.16, 0.06), mats.socket, 0, 0, -0.08, SOCK);
    add(new THREE.BoxGeometry(0.72, 0.66, 0.02), M(0xe7e3da, { name: 'FrostyFace' }), 0, 0, -0.165, SOCK);
    const PLUG = new THREE.Group(); PLUG.name = 'Plug'; PLUG.position.set(0, 0, -0.17); SOCK.add(PLUG);
    add(rbox(0.6, 0.52, 0.4, 0.1), mats.plug, 0, 0, -0.2, PLUG);
    add(rbox(0.42, 0.32, 0.14, 0.05), mats.plug, 0, 0, -0.46, PLUG);                                          // grip collar
    for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.05, 0.12, 0.2), mats.prong, s * 0.1, 0, 0.06, PLUG); // prongs (in the socket)
    // the thick coiled cable: from the horn mount down the side to the back of the plug, never inside the body (z <= -1.45)
    { const base = new THREE.CatmullRomCurve3([v3(-3.05, 2.42, -1.5), v3(-3.2, 1.95, -1.62), v3(-3.05, 1.45, -1.7), v3(-2.4, 1.3, -1.78), v3(-1.45, 1.16, -2.02)]);
      // the coil: a helix wound round that path (offsets in the plane across the tangent), never inside the body (z <= -1.45)
      const pts = [], N = 260, turns = 11, Z = v3(0, 0, -1);
      for (let k = 0; k <= N; k++) { const u = k / N, c = base.getPoint(u), tg = base.getTangent(u), n2 = tg.clone().cross(Z).normalize();
        const coil = (u > 0.08 && u < 0.86) ? 1 : (u <= 0.08 ? u / 0.08 : (1 - u) / 0.14), a = u * turns * 2 * PI;
        c.addScaledVector(Z, Math.cos(a) * 0.09 * coil).addScaledVector(n2, Math.sin(a) * 0.09 * coil); pts.push(c); }
      const curve = new THREE.CatmullRomCurve3(pts);
      add(new THREE.TubeGeometry(curve, 600, 0.045, 10, false), mats.cable, 0, 0, 0, BODY, 'Cable'); }
    // ------------------------------------------------------------------------------------------- pose (pure)
    const _q = new THREE.Quaternion(), _v = v3(0, 0, 0), _w = v3(0, 0, 0);
    const F = SET.frosty = { G, BODY, CONE, CH, LENS, BEAM, CIRC, SPOT, ARM, J, HEAD, LID, LEVER, PLUG, SOCK, SPK, eyes, wheels, mats, L,
      ground: (x, z) => (SET.gy ? SET.gy(x, z) : 0.014),
      pose(o = {}) {
        G.position.copy(o.p || v3(0, 0, 0)); G.rotation.set(0, o.yaw || 0, 0);
        BODY.position.set(0, 0, 0); BODY.rotation.set(o.roll || 0, 0, -(o.bounce || 0));
        for (const w of wheels) w.rotation.z = -(o.wheel || 0);
        const ek = o.eyes ?? 0, wd = 1 + 0.35 * (o.wide ?? 0);
        mats.eye.emissiveIntensity = 1.6 * ek; for (const e of eyes) e.scale.setScalar(wd);
        // arm: folded flat by default (seg1 forward along the roof, seg2 back, seg3 forward), or the explicit angles
        const a = o.arm || { base: 0, a1: 0.02, a2: PI - 0.06, a3: -(PI - 0.08), head: 0.1, roll: 0, lid: 1 };
        ARM.rotation.set(0, a.base || 0, 0);
        J[0].rotation.set(0, 0, a.a1 || 0); J[1].rotation.set(0, 0, a.a2 || 0); J[2].rotation.set(0, 0, a.a3 || 0);
        HEAD.rotation.set(a.roll || 0, 0, a.head || 0);
        LID.rotation.set(0, 0, -(1 - (a.lid ?? 1)) * 1.6); LEVER.rotation.set(0, 0, 0.6 * (1 - (a.lid ?? 1)));
        G.updateMatrixWorld(true);
        const cherry = LENS.getWorldPosition(v3(0, 0, 0));
        const L0 = o.light; let circle = null;
        if (L0) { const k = L0.k ?? 1, R = L0.r ?? 2.3;
          let tgt;
          if (L0.at) tgt = L0.at.clone();
          else { const dir = v3(Math.sin(L0.pitch ?? 0.8), -Math.cos(L0.pitch ?? 0.8), 0).applyAxisAngle(v3(0, 1, 0), (L0.yaw || 0) + (o.yaw || 0)); const tt = (cherry.y - F.ground(cherry.x, cherry.z)) / Math.max(0.05, -dir.y); tgt = cherry.clone().addScaledVector(dir, tt); }
          tgt.y = F.ground(tgt.x, tgt.z);
          // turn the cherry so its lens faces the target
          const dl = tgt.clone().sub(cherry); const yawW = Math.atan2(dl.x, dl.z) - (o.yaw || 0);
          CH.rotation.set(0, 0, 0); CH.rotation.order = 'YXZ'; CH.rotation.y = yawW; CH.rotation.x = Math.atan2(-dl.y, Math.hypot(dl.x, dl.z));
          const len = dl.length();
          BEAM.visible = CIRC.visible = true; BEAM.position.copy(cherry).addScaledVector(dl, 0.5);
          BEAM.quaternion.setFromUnitVectors(v3(0, 1, 0), dl.clone().normalize()); BEAM.scale.set(R * 0.97, len, R * 0.97);
          beamM.opacity = 0.22 * k; circM.opacity = k;
          CIRC.position.set(tgt.x, tgt.y + 0.02, tgt.z); CIRC.scale.setScalar(R);
          SPOT.position.copy(cherry); SPOT.target.position.copy(tgt); SPOT.target.updateMatrixWorld(); SPOT.angle = Math.atan(R / len) * 1.05; SPOT.intensity = 260 * k; SPOT.distance = len * 1.6;
          mats.cherry.emissiveIntensity = 1.2 * k; mats.lens.emissiveIntensity = 3 * k; circle = tgt;
        } else { BEAM.visible = CIRC.visible = false; SPOT.intensity = 0; mats.cherry.emissiveIntensity = 0.15; mats.lens.emissiveIntensity = 0; }
        const head = HEAD.localToWorld(v3(0.62, 0, 0));
        const plug = PLUG.getWorldPosition(v3(0, 0, 0)); const plugBox = new THREE.Box3().setFromObject(PLUG);
        return { cherry, circle, head, plug, plugBox };
      },
      // 2-link IK helper for the design proofs: angles that put the scoop bowl near a world point (base yaw toward it, a3 keeps
      // the head level). The rig part replaces it with the real arm IK.
      reach(target, o = {}) {   // o.p / o.yaw: the truck pose this frame (set before solving)
        if (o.p) { G.position.copy(o.p); G.rotation.set(0, o.yaw || 0, 0); BODY.rotation.set(0, 0, 0); }
        G.updateMatrixWorld(true); const b = ARM.localToWorld(v3(0, 0.36, 0)); const lt = BODY.worldToLocal(target.clone()); const lb = BODY.worldToLocal(b.clone());
        const dx = lt.x - lb.x, dz = lt.z - lb.z; const base = Math.atan2(-dz, dx);
        const h = Math.hypot(dx, dz) - (L[2] + 0.62) * Math.cos(o.headDown ?? 0.9), y = lt.y - lb.y + (L[2] + 0.62) * Math.sin(o.headDown ?? 0.9);
        const d = Math.min(L[0] + L[1] - 0.01, Math.hypot(h, y));
        const c2 = (d * d - L[0] * L[0] - L[1] * L[1]) / (2 * L[0] * L[1]); const a2 = -Math.acos(Math.max(-1, Math.min(1, c2)));
        const a1 = Math.atan2(y, h) - Math.atan2(L[1] * Math.sin(a2), L[0] + L[1] * Math.cos(a2));
        const a3 = -(o.headDown ?? 0.9) - a1 - a2;
        return { base, a1, a2, a3, head: 0, roll: o.roll || 0, lid: o.lid ?? 0 };
      },
    };
    F.pose({});
  }
}
