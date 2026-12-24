// s16 "Hug Before Midnight" - THE WORLD part (on top of square16's layout: docs/ASSETS.md, docs/STAGING.md §1).
// Everything is a pure function of story time t (no state carried between frames). Built once by sets.js build() AFTER
// square16 / ice16 / fx16; ST.worldReset(E) runs in reset() (every frame, before the shot), ST.worldAfter(E, t, i) in after().
//
// PROPS (bpy, src/models/t16_world.py -> assets/t16_*.glb): the RESTROOM kiosk for Mr. Fenn at MAP.RestroomDoor (door facing the
//   square, SE), the HAPPY NEW YEAR banner over the south street, 4 fire BRAZIERS (flickering flames + warm lights), 3 SNOWMEN,
//   sleds, gift piles under the New Year tree, barrels / crates by the stalls, lantern posts at the tower door.
//   SET.restroomDoor(k)        the kiosk door: 0 shut .. 1 wide open (outward); default 0.55 (ajar: Mr. Fenn burst out of it).
//   MAP.RestroomDoor           = the threshold outside the kiosk door (world, y 0); MAP.RestroomFace = the outward door normal.
//   SET.WORLD_KEEP             [[x, z, r]] footprints of every world prop (stalls, benches, lamps, braziers, the tree...):
//                              SET.crowd16 is wrapped so its o.clear always includes them (no extra stands inside a stall).
// CLOCK + BELL (the t16_clock_tower nodes; square16 SET.clock / SET.clockAt / SET.bell stay):
//   SET.clockStory(t, T0, T1)  the hands at 11:58 at T0 -> 12:00 at T1 (pure of t; acts key T0 / T1 to words).
//   SET.bellAt(t, times)       the bell swings for the latest chime in `times` (absolute s) at or before t.
// LOOK VARIANTS (automatic on the look name, or forced):
//   'hday'  (line 13): string lights / stall lights / braziers / the canopy OFF (the bulbs read as unlit glass), light snow
//           (SET.snowK 0.35), the falling flakes darker against the bright sky.
//   'hflash' / 'hmia' (last year / Mia's memory): a 2D cool wash + soft vignette (hflash) or a pale dreamy edge (hmia), kept light
//           (mean luma stays >= 65). SET.flashTint(kind, k) forces one on any look ('last' | 'mia' | null).
// FIREWORKS: SET.fw(list, t) queues bursts (fx16 format) for this frame, drawn at the caller's time t (line-local or absolute,
//   as long as the bursts' t0 use the same clock); SET.fwShow(t, o) queues a deterministic show over the
//   tower (o.seed, o.T0, o.T1, o.every, o.area, o.r); the queue is drawn once in after() with SET.fireworks (which still works
//   called directly when nothing is queued).
// LAST YEAR'S FIREWORK (lines 7-10, 15-16):
//   SET.skid(t, o)   o.T0 the shell hits the cobbles (falls in a 0.8 s arc before), skids + tumbles + fizzes sparks along the
//                    path o.from -> o.to (default NE of MAP.Firework -> MAP.Firework), o.T1 = the ground BURST at o.to (flash,
//                    crackling ring of sparks, a warm light on the crowd, then embers). Shell hidden after the burst (charred bits).
//   SET.smoke(t, o)  the SMOKE BANK: o.at (centre, default MAP.Firework), o.T0 (born: billows out from the burst over ~1.4 s),
//                    o.Tclear (starts clearing: puffs drift off o.drift + fade over o.clearDur 2.2 s), o.r (radius 7), o.h (height
//                    3.2), o.n (puffs, <= 160), o.k (density), o.lit [x, y, z] + o.litCol (a light that rims the puffs: default
//                    the burst / the nearest warm practical), o.haze (0..1: a 2D smoke wash for a lens INSIDE the bank).
//                    Puffs fade near the lens (never a sprite wall in the face) and near the ground (no hard ground lines).
// BREATH FOG: SET.breath(id, t, o)  a puff of breath from id's mouth every o.period (2.3 s, phase per id) or at o.at (absolute
//   times list); o.k strength. Up to 24 puffs a frame. Never over a face: curls to the side of the view, fades between lens + faces.
// CHIME NUMBERS: OFF (user: no on-screen UI but the captions). SET.chimes is a no-op; the old drawer is SET.chimesUI_off. list = [[T, n], ...] (absolute s, n 1..12): the latest chime at or before t shows BIG
//   (Roblox style: Fredoka bold, gold-to-white fill, thick dark outline, a pop: 1.7x -> 1x with overshoot + a little tilt + shake
//   on BONG ones, fading out after o.hold 1.5 s or at the next chime). o.y (0.2 of the frame), o.x (0.5), o.size (0.17 of the
//   frame height; 1 and 12 are 1.25x), o.big (numbers drawn bigger, default [1, 12]).
//   SET.overlay(fn)  any 2D layer for this frame (fn(ctx, W, H, t)), drawn after the grade, under the caption.
import { snowCapWorld } from './snow16.js';

export const WORLD_ASSETS = ['t16_restroom', 't16_banner', 't16_brazier', 't16_snowman', 't16_sled', 't16_gifts', 't16_fwshell', 'bt2_barrels', 'st_crates'];

export function world16(E, ST) {
  const { THREE, PI, v3, world, SET, scene, CH } = E;
  const MAP = SET.MAP;
  const has = n => !!E.G[n];
  const W16 = new THREE.Group(); W16.name = 'World16'; world.add(W16);
  const P = (n, x, z, ry = 0, s = 1, o = {}) => has(n) ? E.place(n, v3(x, o.y ?? 0, z), ry, s, null, { shadow: true, parent: W16, ...o }) : null;
  const H = (a, b) => E.hash(a, b);
  const sm = (a, b, x) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
  const KEEP = [];   // [x, z, r]
  // ================================================================================================ static props
  // ---- the restroom kiosk: its door threshold sits on MAP.RestroomDoor, the door facing the square centre (SE)
  { const D = MAP.RestroomDoor, ry = Math.atan2(-D.x, -D.z);             // local +Z (the door side) -> toward (0, 0)
    // DoorAt is (0.25, 0, 1.9) in the kiosk's frame (t16_world.py): put it on D
    const off = v3(0.25, 0, 1.9).applyAxisAngle(v3(0, 1, 0), ry);
    const k = P('t16_restroom', D.x - off.x, D.z - off.z, ry, 1);
    SET.restroom = k; MAP.RestroomFace = v3(Math.sin(ry), 0, Math.cos(ry));
    if (k) { ST.wcDoor = k.getObjectByName('RestroomDoor'); ST.wcDoorQ = ST.wcDoor && ST.wcDoor.quaternion.clone();
      KEEP.push([D.x - off.x, D.z - off.z, 2.6]);
      // the room light (the door is ajar: the inside reads warm) + the lamp over the door
      const c = v3(D.x - off.x, 0, D.z - off.z);
      const l1 = new THREE.PointLight(0xffd8a8, 9, 5, 2); l1.position.copy(c).add(v3(0, 2.6, 0)); W16.add(l1);
      const l2 = new THREE.PointLight(0xffc080, 16, 7, 2); l2.position.copy(D).add(MAP.RestroomFace.clone().multiplyScalar(0.3)).setY(2.6); W16.add(l2);
      ST.wcLights = [[l1, 9], [l2, 16]]; } }
  SET.restroomDoor = (k = 0.55) => { if (!ST.wcDoor) return; ST.wcDoor.quaternion.copy(ST.wcDoorQ).multiply(new THREE.Quaternion().setFromAxisAngle(v3(0, 1, 0), -1.75 * k)); };
  // ---- the HAPPY NEW YEAR banner over the south street entrance (reads from the square and from the street)
  P('t16_banner', 0, 23.3, 0, 1); KEEP.push([-4.6, 23.3, 0.6], [4.6, 23.3, 0.6]);
  // ---- fire braziers (warm pools where the crowd gathers; they keep the night readable)
  const BRZ = [[-11.2, 13.6], [12.6, 12.4], [-13.6, -8.6], [10.8, -16.2]];
  const fireGlow = E.glowTex([[0, 'rgba(255,220,150,0.9)'], [0.25, 'rgba(255,150,60,0.45)'], [0.6, 'rgba(255,100,30,0.12)'], [1, 'rgba(255,80,20,0)']]);
  ST.braziers = BRZ.map(([x, z], k) => { const b = P('t16_brazier', x, z, k * 1.7, 1.05); if (!b) return null; KEEP.push([x, z, 1.1]);
    const f = b.getObjectByName('Flames'); const l = new THREE.PointLight(0xff9a48, 26, 11, 2); l.position.set(x, 1.9, z); W16.add(l);
    const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: fireGlow, color: 0xff9a40, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    gl.position.set(x, 1.55, z); gl.scale.setScalar(1.9); gl.renderOrder = 4; W16.add(gl);
    const mats = []; b.traverse(n => { if (n.isMesh && /Fire|Ember/.test(n.material.name)) { n.material = n.material.clone(); const e0 = /Core/.test(n.material.name) ? 1.5 : /Ember/.test(n.material.name) ? 1.1 : 1.25; n.material.color.multiplyScalar(0.3); mats.push([n.material, e0]); n.userData.noSnow = true; } });
    return { b, f, l, gl, mats, k }; }).filter(Boolean);
  // ---- snowmen, sleds, gifts under the New Year tree, barrels / crates by the stalls
  for (const [x, z, ry, s] of [[-7.6, -20.2, 0.25, 1.0], [18.6, 16.2, -2.4, 0.95], [-19.2, 15.6, 2.2, 1.05]]) { P('t16_snowman', x, z, ry + PI, s); KEEP.push([x, z, 0.9]); }
  for (const [x, z, ry] of [[-6.2, -20.9, 0.9], [19.9, 14.7, -0.6], [-18.6, 17.4, 2.6]]) { P('t16_sled', x, z, ry, 1); KEEP.push([x, z, 0.8]); }
  if (MAP.NYTree) for (const [a, r, ry] of [[2.2, 3.0, 0.3], [3.4, 3.1, -0.4], [1.2, 3.2, 1.2]]) { const x = MAP.NYTree.x + Math.cos(a) * r, z = MAP.NYTree.z + Math.sin(a) * r; P('t16_gifts', x, z, ry, 1.1); }
  if (MAP.NYTree) KEEP.push([MAP.NYTree.x, MAP.NYTree.z, 3.9]);
  for (const [x, z, ry] of [[-21.0, 7.4, 0.4], [21.1, -5.8, 1.2], [20.4, -19.8, 0.2]]) { P('bt2_barrels', x, z, ry, 0.8); KEEP.push([x, z, 1.0]); }
  for (const [x, z, ry] of [[-21.0, 2.2, 0.2], [-14.8, 21.1, 0.1], [21.2, 0.6, -0.3]]) { P('st_crates', x, z, ry, 0.85); KEEP.push([x, z, 1.0]); }
  // lantern posts either side of the tower door
  if (SET.lantern) for (const x of [-4.4, 4.4]) { SET.lantern(v3(x, 0, -22.9), 0, 1); KEEP.push([x, -22.9, 0.5]); }
  // the square's own furniture (square16): keep the crowd out of it too
  KEEP.push([-19.5, 4.5, 2.4], [19.8, -3.0, 2.4], [-12.5, 19.6, 2.4], [13.5, 19.4, 2.4], [18.5, -17.5, 2.4]);                  // stalls
  for (const [x, z] of [[-13, -19.6], [13, -19.6], [-21.2, -5.5], [21.2, 6.5], [-10.5, 21.2], [10.5, 21.2]]) KEEP.push([x, z, 1.3]);  // benches
  for (const [x, z] of [[-11, -19], [11, -19], [-20.5, -9], [20.5, -9], [-20.5, 11], [20.5, 11], [-7, 20.5], [7, 20.5], [-3.5, -21], [3.5, -21]]) KEEP.push([x, z, 0.55]);
  for (const [x, z] of [[-17.5, 7.6], [16.2, 19.8], [-15.5, 19.9], [19.9, -0.2]]) KEEP.push([x, z, 0.5]);
  KEEP.push([-17.5, 0.8, 1.9], [17.8, 2.3, 1.9], [0, -27, 4.4]);
  SET.WORLD_KEEP = KEEP;
  if (SET.crowd16 && !SET.crowd16.w16) { const c0 = SET.crowd16; SET.crowd16 = (t, o = {}) => c0(t, { ...o, clear: [...(o.clear || []), ...KEEP] }); SET.crowd16.w16 = true; }
  snowCapWorld(W16);
  // the bulbs / practicals of the square (for the day variant): every 'Bulb' material + every PointLight of the square group
  ST.bulbMats = []; ST.sqLights = [];
  world.traverse(n => { if (n.isMesh && n.material && n.material.name === 'Bulb' && !ST.bulbMats.some(e => e[0] === n.material)) ST.bulbMats.push([n.material, n.material.emissiveIntensity]);
    if (n.isPointLight && !/Firework/.test(n.name)) ST.sqLights.push([n, n.intensity]); });

  // ================================================================================================ clock + bell
  SET.clockStory = (t, T0, T1) => SET.clockAt(T0, T1, t);
  SET.bellAt = (t, times) => { let last; for (const T of times || []) if (T <= t + 1e-6 && (last === undefined || T > last)) last = T; SET.bell(t, last); };

  // ================================================================================================ billboards (smoke + breath)
  // camera-facing soft puffs (one InstancedMesh per kind): per instance centre, size, rotation, alpha, shade; the vertex shader
  // builds the quad in world space from the camera's right / up so the fragment knows its world height (ground fade) and depth
  // (near-lens fade). Normal alpha blending, no depth write.
  const puffTex = E.canvasTex(128, 128, (c, w) => { const img = c.createImageData(w, w), d = img.data;
    const blobs = Array.from({ length: 26 }, (_, k) => { const r = Math.sqrt(H(k, 4)) * 0.26, a = H(k, 5) * 6.283; return [0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.09 + 0.13 * H(k, 3) * (1 - r)]; });
    for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const u = x / w, v = y / w; let a = 0;
      for (const [bx, by, br] of blobs) { const q = Math.hypot(u - bx, v - by) / br; a += Math.max(0, 1 - q * q) ** 1.5; }
      const edge = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2); a = sm(0.05, 1.2, a * 0.75) * Math.min(1, edge * 2.0);
      // top-lit shade: brighter toward the top of the puff and where the density thins toward the upper edge
      let up = 0; for (const [bx, by, br] of blobs) { const q = Math.hypot(u - bx, v - (by - br * 0.35)) / br; up += Math.max(0, 1 - q * q) ** 2; }
      const shade = Math.min(1, 0.35 + 0.65 * (1 - v) * 0.8 + 0.25 * Math.max(0, up - a * 1.4));
      const i = (y * w + x) * 4; d[i] = Math.round(255 * shade); d[i + 1] = Math.round(255 * Math.min(1, a * 1.5)); d[i + 2] = 255; d[i + 3] = Math.round(255 * a); }
    c.putImageData(img, 0, 0); });
  puffTex.colorSpace = THREE.NoColorSpace;
  const billboards = (name, MAX, o) => {
    const g = new THREE.InstancedBufferGeometry(); const pl = new THREE.PlaneGeometry(1, 1);
    g.index = pl.index; g.setAttribute('position', pl.attributes.position); g.setAttribute('uv', pl.attributes.uv);
    const iP = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), iS = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 4), 4);
    g.setAttribute('iP', iP); g.setAttribute('iS', iS); g.instanceCount = 0;
    const U = { uMap: { value: puffTex }, uCol: { value: new THREE.Color(o.col) }, uLit: { value: new THREE.Color(0xffa060) }, uLitP: { value: v3() }, uLitK: { value: 0 },
      uNear: { value: o.near ?? 2.2 }, uGround: { value: o.ground ?? 0.9 } };
    const m = new THREE.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute vec3 iP; attribute vec4 iS; varying vec2 vUv; varying float vA; varying float vSh; varying float vWy; varying float vD; varying vec3 vW;
        void main() { vUv = uv; vA = iS.z; vSh = iS.w;
          vec3 R = vec3(viewMatrix[0][0], viewMatrix[1][0], viewMatrix[2][0]), Up = vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]);
          float c = cos(iS.y), s = sin(iS.y); vec2 q = vec2(c * position.x - s * position.y, s * position.x + c * position.y) * iS.x;
          vec3 w = iP + R * q.x + Up * q.y; vW = w; vWy = w.y; vec4 mv = viewMatrix * vec4(w, 1.0); vD = -mv.z; gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform sampler2D uMap; uniform vec3 uCol; uniform vec3 uLit; uniform vec3 uLitP; uniform float uLitK; uniform float uNear; uniform float uGround;
        varying vec2 vUv; varying float vA; varying float vSh; varying float vWy; varying float vD; varying vec3 vW;
        void main() { vec4 tx = texture2D(uMap, vUv); float a = tx.a * vA * smoothstep(0.0, uGround, vWy) * smoothstep(uNear * 0.45, uNear, vD);
          if (a < 0.004) discard;
          float rim = 1.0 - tx.g;                                   // thin edges catch the light
          float li = uLitK / (1.0 + 0.04 * dot(vW - uLitP, vW - uLitP));
          vec3 c = mix(uCol * 0.62, uCol * 1.12, tx.r) * (0.88 + 0.24 * vSh) + uLit * li * (0.35 + 0.9 * rim);
          gl_FragColor = vec4(c, a); }` });
    const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.name = name; mesh.renderOrder = o.order ?? 3; scene.add(mesh);
    let n = 0;
    return { U, mesh, clear() { n = 0; g.instanceCount = 0; },
      add(x, y, z, size, rot, a, sh) { if (n >= MAX) return; iP.setXYZ(n, x, y, z); iS.setXYZW(n, size, rot, a, sh); n++; g.instanceCount = n; iP.needsUpdate = iS.needsUpdate = true; } };
  };
  const SMK = billboards('Smoke16', 220, { col: 0xb8bfcc, near: 2.4, ground: 0.6, order: 3 });
  const BRE = billboards('Breath16', 48, { col: 0xf2f6ff, near: 0.35, ground: 0.2, order: 4 });

  // ================================================================================================ smoke bank
  SET.smoke = (t, o = {}) => {
    const C = o.at || MAP.Firework, R = o.r ?? 7, Hh = o.h ?? 5, N = Math.min(160, o.n ?? 130), T0 = o.T0 ?? -1e9, K = o.k ?? 1;
    const Tc = o.Tclear ?? 1e9, cd = o.clearDur ?? 2.2, dr = o.drift || [-1.6, 0.25];
    const age = t - T0; if (age < 0) return;
    const grow = sm(0, 1.4, age), clr = sm(Tc, Tc + cd, t), base = new THREE.Color(o.col ?? 0xb8bfcc);
    SMK.U.uCol.value.copy(base); SMK.U.uNear.value = o.near ?? 3.4;
    for (let i = 0; i < N; i++) {
      const a = H(i, 11) * 2 * PI, rr = Math.sqrt(H(i, 12)) * R, yy = H(i, 13);
      // billow out from the burst point (fast, then slow), rise a little, churn, drift with the wind (strongly once clearing)
      const out = 0.25 + 0.75 * grow, ch = Math.sin(t * (0.3 + 0.3 * H(i, 14)) + i) * 0.35;
      const lift = (0.6 + yy * yy * Hh) * (0.35 + 0.65 * grow) + 0.1 * Math.min(age, 6) * H(i, 15);
      const wind = (0.12 * age) + clr * (4 + 3 * H(i, 16)) * (t - Tc > 0 ? (t - Tc) / cd : 0);
      const x = C.x + Math.cos(a) * rr * out + ch + dr[0] * wind, z = C.z + Math.sin(a) * rr * 0.75 * out + ch * 0.6 + dr[1] * wind;
      const size = (2.6 + 2.8 * H(i, 17)) * (1 - 0.35 * yy) * (0.45 + 0.55 * grow) * (1 + 0.25 * clr) * (o.size ?? 1);
      const fade = (1 - clr * (0.6 + 0.4 * H(i, 18))) * (age < 0.15 ? age / 0.15 : 1);
      SMK.add(x, Math.max(size * 0.32, lift), z, size, H(i, 19) * 6.28 + t * (H(i, 20) - 0.5) * 0.3, Math.min(1, 0.8 * K * fade), H(i, 21));
    }
    const lp = o.lit || [C.x, 1.5, C.z]; SMK.U.uLitP.value.set(lp[0], lp[1], lp[2]); SMK.U.uLit.value.set(o.litCol ?? 0xffa060);
    SMK.U.uLitK.value = o.litK ?? (ST.burstK > 0 ? 1.4 * ST.burstK : 0.35);
    if (o.haze > 0) { const hk = o.haze * (1 - clr); SET.overlay((ctx, w, h) => { const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.1, w / 2, h * 0.45, h * 0.75);
      g.addColorStop(0, `rgba(150,156,170,${0.16 * hk})`); g.addColorStop(1, `rgba(170,176,190,${0.5 * hk})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); }); }
  };

  // ================================================================================================ the skidding firework
  const shell = has('t16_fwshell') ? E.G.t16_fwshell.scene.clone(true) : null;
  if (shell) { shell.traverse(n => { if (n.isMesh) { n.castShadow = true; n.userData.noSnow = true; } }); shell.visible = false; scene.add(shell); }
  const MAXS = 2400, sp = new Float32Array(MAXS * 3), sc = new Float32Array(MAXS * 4), ss = new Float32Array(MAXS);
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('color', new THREE.BufferAttribute(sc, 4)); sg.setAttribute('size', new THREE.BufferAttribute(ss, 1));
  const sparkT = E.canvasTex(64, 64, (c, w) => { const r = c.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.85)'); r.addColorStop(0.5, 'rgba(255,255,255,0.2)'); r.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = r; c.fillRect(0, 0, w, w); });
  const SU = { uMap: { value: sparkT }, uH: { value: 960 } };
  const spm = new THREE.ShaderMaterial({ uniforms: SU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false,
    vertexShader: `attribute vec4 color; attribute float size; uniform float uH; varying vec4 vC;
      void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vC = color; vC.a *= clamp((-mv.z - 1.0) / 7.0, 0.2, 1.0); gl_PointSize = clamp(size * uH / max(-mv.z, 0.4), 1.0, 44.0 * uH / 960.0); }`,
    fragmentShader: `uniform sampler2D uMap; varying vec4 vC; void main() { float a = texture2D(uMap, gl_PointCoord).a * vC.a; if (a < 0.004) discard; gl_FragColor = vec4(vC.rgb * a, a); }` });
  const spk = new THREE.Points(sg, spm); spk.frustumCulled = false; spk.renderOrder = 7; spk.name = 'SkidSparks'; scene.add(spk);
  spk.onBeforeRender = () => { SU.uH.value = E.HEIGHT; };
  let ns = 0; const SC = new THREE.Color(), WH = new THREE.Color(1, 0.95, 0.82), OR = new THREE.Color(1, 0.55, 0.15);
  const put = (x, y, z, c, a, s) => { if (ns >= MAXS) return; sp[ns * 3] = x; sp[ns * 3 + 1] = y; sp[ns * 3 + 2] = z; sc[ns * 4] = c.r; sc[ns * 4 + 1] = c.g; sc[ns * 4 + 2] = c.b; sc[ns * 4 + 3] = a; ss[ns] = s; ns++; };
  const skidLight = new THREE.PointLight(0xffa050, 0, 40, 2); skidLight.name = 'SkidLight'; scene.add(skidLight);
  SET.skid = (t, o = {}) => {
    const B = o.to || MAP.Firework, A = o.from || v3(B.x + 8.5, 0, B.z - 7.5), T0 = o.T0 ?? 0, T1 = o.T1 ?? T0 + 1.6;
    const sky = o.sky || v3(A.x + 5, 11, A.z - 6);
    // the shell's position at time u (absolute): falling arc (0.8 s) -> skid A..B (eased out, it slows) -> burst
    const pos = T => { if (T < T0) { const u = Math.max(0, 1 + (T - T0) / 0.8); return sky.clone().lerp(A, u).setY(sky.y * (1 - u * u) + 0.32 * u * u); }
      const u = Math.min(1, (T - T0) / Math.max(0.1, T1 - T0)), e = 1 - (1 - u) * (1 - u);
      const p = A.clone().lerp(B, e); p.x += Math.sin(u * 9) * 0.35 * (1 - u); p.z += Math.cos(u * 7) * 0.25 * (1 - u); p.y = 0.32 + Math.abs(Math.sin(u * 14)) * 0.12 * (1 - u); return p; };
    const live = t >= T0 - 0.8 && t < T1;
    if (shell) { shell.visible = live; if (live) { const p = pos(t), q = pos(t + 0.03), d = q.clone().sub(p);
      shell.position.copy(p); shell.rotation.set(0, Math.atan2(-d.z, d.x) + Math.sin(t * 23) * 0.25, t < T0 ? -0.9 : Math.sin(t * 31) * 0.12); shell.scale.setScalar(1.3); } }
    // fizzing sparks from the fuse end (emitted every 1/90 s while live, each a pure function of its emission time)
    for (let k = 0; ; k++) { const te = T0 - 0.8 + k / 160; if (te > Math.min(t, T1)) break; const ag = t - te; if (ag > 0.7) continue;
      const e = pos(te), h1 = H(k, 31), h2 = H(k, 32), h3 = H(k, 33);
      const vx = (h1 - 0.5) * 6, vz = (h2 - 0.5) * 6, vy = 2 + 4 * h3;
      const x = e.x + vx * ag, y = Math.max(0.03, e.y + vy * ag - 4.9 * ag * ag), z = e.z + vz * ag;
      SC.copy(WH).lerp(OR, Math.min(1, ag * 2)); put(x, y, z, SC, (1 - ag / 0.7), 0.16 + 0.1 * h1); }
    // a smoke trail: puffs dropped every 0.07 s along the path, growing + fading over 1.6 s
    SMK.U.uCol.value.set(0xb8bfcc);
    for (let k = 0; ; k++) { const te = T0 - 0.8 + k * 0.07; if (te > Math.min(t, T1)) break; const ag = t - te; if (ag > 1.6) continue;
      const e = pos(te), s0 = (0.5 + 1.6 * ag) * (te < T0 ? 0.7 : 1);
      SMK.add(e.x + (H(k, 51) - 0.5) * 0.3, e.y + 0.25 + 0.5 * ag, e.z + (H(k, 52) - 0.5) * 0.3, s0, H(k, 53) * 6, 0.5 * (1 - ag / 1.6), H(k, 54)); }
    // the ground burst at T1: a crackling ring of sparks bouncing off the cobbles + a flash
    const ab = t - T1; ST.burstK = 0;
    if (ab >= 0 && ab < 2.6) {
      for (let i = 0; i < 340; i++) { const a = i / 340 * 2 * PI + H(i, 41) * 0.2, el = 0.15 + H(i, 42) * 1.25, v = 8 + 9 * H(i, 43), life = 0.9 + 1.3 * H(i, 44);
        for (let j = 0; j < 4; j++) { const ag = ab - j * 0.035; if (ag < 0 || ag > life) continue;
          const dd = (1 - Math.exp(-1.6 * ag)) / 1.6 * v, yb = 1.0 + Math.sin(el) * dd - 3.2 * ag * ag;
          const x = B.x + Math.cos(a) * Math.cos(el) * dd, z = B.z + Math.sin(a) * Math.cos(el) * dd, y = yb < 0.05 ? 0.05 + Math.abs(yb) * 0.25 : yb;
          let al = (1 - j / 4) * (1 - ag / life); if (ag > 0.5) al *= H(i * 5 + Math.floor(t * 20), 45) > 0.5 ? 1.4 : 0.2;
          SC.setHex(i % 3 ? 0xffc060 : 0xff6040).lerp(WH, Math.max(0, 1 - ag / 0.2)); put(x, y, z, SC, Math.min(1, al), 0.28 + 0.14 * H(i, 46)); } }
      ST.burstK = Math.exp(-ab * 2.4) * Math.min(1, ab * 25 + 0.3);
      if (ab < 0.25) SET.flash(0.3 * (1 - ab / 0.25));
    }
    // charred bits where it burst (after)
    const fizzK = live ? (t < T0 ? 0.35 : 0.8 + 0.2 * Math.sin(t * 40)) : 0;
    const lp = live ? pos(t) : B; skidLight.position.set(lp.x, 2.2, lp.z);
    ST.skidI = (o.lightI ?? 70) * fizzK + (o.burstI ?? 900) * ST.burstK;   // scaled by the lens distance in worldAfter (never blinding up close)
    sg.setDrawRange(0, ns); sg.attributes.position.needsUpdate = sg.attributes.color.needsUpdate = sg.attributes.size.needsUpdate = true;
  };

  // ================================================================================================ breath fog
  SET.breath = (id, t, o = {}) => {
    const ch = CH[id]; if (!ch || !ch.P.Head) return;
    ch.g.updateMatrixWorld(true);
    const hd = ch.P.Head, hp = hd.getWorldPosition(v3()), q = hd.getWorldQuaternion(new THREE.Quaternion()), sc0 = ch.sc || 1;
    let fwd = v3(0, 0, -1).applyQuaternion(q); const up = v3(0, 1, 0).applyQuaternion(q);
    const rf = v3(0, 0, -1).applyQuaternion(ch.g.getWorldQuaternion(new THREE.Quaternion())); if (fwd.dot(rf) < 0) fwd.negate();
    const mouth = hp.clone().addScaledVector(fwd, (o.fwd ?? 0.7) * sc0).addScaledVector(up, (o.up ?? 0.42) * sc0);
    const per = o.period ?? 2.3, ph = ((E.idHash ? E.idHash(id) : 0) % 997) / 997 * per;
    const times = o.at || (() => { const L = []; const k0 = Math.floor((t - ph) / per); for (let k = k0 - 1; k <= k0; k++) L.push(ph + k * per); return L; })();
    // (user notes, hook review) breath never washes a FACE out: queued here, put down in worldAfter (after the lens of THIS frame
    // is set and every character is staged): when the head looks toward the lens the puff curls off to the side of the view (away
    // from the face), and any puff still between the lens and ANY face fades out. Pure function of t + this frame's camera.
    const q0 = { hp, fwd, mouth, sc0, odd: ((E.idHash ? E.idHash(id) : 0) & 1), k: o.k ?? 1, puffs: [] };
    for (const T of times) { const ag = t - T; if (ag < 0 || ag > 1.3) continue;
      for (let j = 0; j < 3; j++) { const a = ag - j * 0.06; if (a >= 0) q0.puffs.push([a, j]); } }
    if (q0.puffs.length) ST.breQ.push(q0);
  };
  ST.breQ = [];
  const breathPut = () => { if (!ST.breQ.length) return;
    const cp = E.camera.position, heads = [];
    for (const k in CH) { const c = CH[k]; if (!c || !c.P || !c.P.Head || !c.g.visible) continue; const q = c.P.Head.getWorldPosition(v3());
      if (q.distanceTo(cp) < 14) heads.push([q, 0.34 * (c.sc || 0.4) / 0.4]); }
    const faceMask = (p, rp) => { let m = 1; const dp = p.clone().sub(cp), lp = dp.length();
      for (const [q, R] of heads) { const dq = q.clone().sub(cp), lq = dq.length(); if (lp > lq + 0.15) continue;   // behind that face: fine
        const perp = dp.clone().sub(dq.clone().multiplyScalar(dp.dot(dq) / (lq * lq))).length() * (lq / Math.max(lp, 0.2));   // at the face's depth
        m = Math.min(m, sm(R + 0.15 * rp, R + 0.55 * rp + 0.12, perp)); }
      return m; };
    for (const { hp, fwd, mouth, sc0, odd, k, puffs } of ST.breQ) {
      const toC = cp.clone().sub(hp).normalize(), facing = Math.max(0, fwd.dot(toC));
      const vside = v3().crossVectors(toC, v3(0, 1, 0)); if (vside.lengthSq() < 1e-6) vside.set(1, 0, 0); vside.normalize();
      if (vside.dot(fwd) < -0.05 || (Math.abs(vside.dot(fwd)) <= 0.05 && odd)) vside.negate();
      for (const [a, j] of puffs) {
        const d = (0.25 + 1.5 * a) * sc0, p = mouth.clone().addScaledVector(fwd, d * (0.8 + 0.2 * j) * (1 - 0.55 * facing)).add(v3(0, (-0.25 * a + 0.35 * a * a) * sc0 + 0.03 * j, 0))
          .addScaledVector(vside, facing * (0.3 + 1.2 * a) * sc0 * 1.4);
        const s = (0.5 + 1.3 * a) * sc0 * (1 - 0.15 * j);
        const al = k * 0.62 * sm(0.04, 0.25, a) * (1 - a / 1.3) ** 1.5 * faceMask(p, s);
        if (al > 0.01) BRE.add(p.x, p.y, p.z, s, a * 0.8 + j, al, 0.5); } }
    ST.breQ.length = 0; };

  // ================================================================================================ fireworks queue + shows
  ST.fwQ = [];
  SET.fw = (list, t) => { for (const b of list) ST.fwQ.push(b); if (t !== undefined) ST.fwT = t; };
  const SHOWS = {};
  SET.fwShow = (t, o = {}) => { const key = [o.seed ?? 7, o.T0 ?? 0, o.T1 ?? 0, o.every ?? 0.85].join('|');
    if (!SHOWS[key]) { const C = MAP.FwSky || v3(0, 30, -55);
      SHOWS[key] = SET.fwList(o.seed ?? 7, (o.T0 ?? 0) - 3, o.T1 ?? (o.T0 ?? 0) + 60, { every: o.every ?? 0.85, r: o.r ?? 13,
        area: o.area || [C.x - 26, C.x + 26, C.y - 6, C.y + 10, C.z - 12, C.z + 14] }); }
    SET.fw(SHOWS[key].filter(b => t - b.t0 > -1.2 && t - b.t0 < 4.2), t); };

  // ================================================================================================ 2D overlays: chimes, flash tints
  ST.overlays = [];
  SET.overlay = fn => ST.overlays.push(fn);
  SET.flashTint = (kind, k = 1) => { ST.tint = kind ? [kind, k] : ['none', 0]; };
  const tintFn = (kind, k) => (ctx, w, h) => {
    if (kind === 'last') {      // last year: a cool blue wash (soft-light keeps the luma) + a soft dark vignette
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(90,130,200,${0.5 * k})`; ctx.fillRect(0, 0, w, h); ctx.restore();
      const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.28, w / 2, h * 0.45, h * 0.72);
      g.addColorStop(0, 'rgba(10,16,34,0)'); g.addColorStop(1, `rgba(10,16,34,${0.42 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (kind === 'mia') { // Mia's memory: cool + a pale dreamy edge (light, not dark), a faint warm glow on one side
      ctx.save(); ctx.globalCompositeOperation = 'soft-light'; ctx.fillStyle = `rgba(110,140,210,${0.45 * k})`; ctx.fillRect(0, 0, w, h); ctx.restore();
      const g = ctx.createRadialGradient(w / 2, h * 0.45, h * 0.3, w / 2, h * 0.45, h * 0.7);
      g.addColorStop(0, 'rgba(220,228,246,0)'); g.addColorStop(1, `rgba(220,228,246,${0.38 * k})`); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      const g2 = ctx.createRadialGradient(w * 0.95, h * 0.35, 0, w * 0.95, h * 0.35, h * 0.45);
      g2.addColorStop(0, `rgba(255,170,90,${0.16 * k})`); g2.addColorStop(1, 'rgba(255,170,90,0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g2; ctx.fillRect(0, 0, w, h); ctx.restore();
    } };
  // (user notes, hook review) NO on-screen UI but the one-word captions: the big chime numbers are OFF for the whole film (the
  // count is carried by the voice + the bells). SET.chimes stays callable (a no-op) so nothing that still calls it throws.
  SET.chimes = () => {};
  SET.chimesUI_off = (t, list, o = {}) => {
    let cur = null, next = Infinity;
    for (const [T, n] of list) { if (T <= t && (!cur || T > cur[0])) cur = [T, n]; }
    if (!cur) return;
    for (const [T] of list) if (T > cur[0] && T < next) next = T;
    const ag = t - cur[0], hold = o.hold ?? 1.5; if (ag > hold + 0.35 || t >= next) return;
    const n = cur[1], big = (o.big || [1, 12]).includes(n);
    SET.overlay((ctx0, w, h) => {
      // drawn on an offscreen layer, then put down with the fade (the outline never shows through the fill while fading)
      const cv = ST.chimeCv || (ST.chimeCv = document.createElement('canvas')); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
      const ctx = cv.getContext('2d'); ctx.clearRect(0, 0, w, h);
      // the pop: 1.7x -> 1x, a damped overshoot; a small tilt; BONG ones shake
      const pop = 1 + 0.7 * Math.exp(-ag * 9) * Math.cos(ag * 22), tilt = (H(n, 3) - 0.5) * 0.16 * Math.exp(-ag * 5);
      const fade = ag < hold ? 1 : Math.max(0, 1 - (ag - hold) / 0.35);
      const sh = big ? Math.exp(-ag * 6) * h * 0.012 : 0, jx = Math.sin(ag * 71) * sh, jy = Math.cos(ag * 53) * sh;
      const fs = h * (o.size ?? 0.17) * (big ? 1.25 : 1) * pop, txt = String(n);
      ctx.save(); ctx.translate(w * (o.x ?? 0.5) + jx, h * (o.y ?? 0.2) + jy); ctx.rotate(tilt);
      ctx.font = `700 ${Math.round(fs)}px Fred`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
      // hard drop shadow, thick dark outline, a gold -> white fill, a thin bright inner line
      ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.lineWidth = fs * 0.2; ctx.strokeText(txt, fs * 0.05, fs * 0.07); ctx.fillText(txt, fs * 0.05, fs * 0.07);
      ctx.strokeStyle = '#1a1230'; ctx.lineWidth = fs * 0.2; ctx.strokeText(txt, 0, 0);
      const gr = ctx.createLinearGradient(0, -fs * 0.42, 0, fs * 0.42); gr.addColorStop(0, '#fffbe8'); gr.addColorStop(0.5, big ? '#ffd23a' : '#ffe27a'); gr.addColorStop(1, big ? '#ff9a1e' : '#ffbe3a');
      ctx.fillStyle = gr; ctx.fillText(txt, 0, 0);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = fs * 0.025; ctx.strokeText(txt, 0, -fs * 0.01);
      ctx.restore(); ctx0.save(); ctx0.globalAlpha = fade; ctx0.drawImage(cv, 0, 0); ctx0.restore(); });
  };

  // ================================================================================================ per frame
  ST.worldReset = () => { SMK.clear(); BRE.clear(); SMK.U.uNear.value = 3.4; ns = 0; sg.setDrawRange(0, 0); if (shell) shell.visible = false; skidLight.intensity = 0; ST.skidI = 0; ST.burstK = 0;
    ST.fwQ.length = 0; ST.fwT = undefined; ST.overlays.length = 0; ST.breQ.length = 0; ST.tint = null; SET.restroomDoor(0.55); };
  ST.worldAfter = (E, t, i) => {
    const name = E.curLookName, day = name === 'hday';
    // fireworks queued this frame (only when something was queued: a direct SET.fireworks call stays as it is)
    if (ST.fwQ.length) SET.fireworks(ST.fwT ?? t, ST.fwQ);
    breathPut();   // the breath of this frame (needs this frame's lens)
    if (ST.skidI > 0) { const dc = E.camera.position.distanceTo(skidLight.position); skidLight.intensity = ST.skidI * Math.min(1, (dc / 9) ** 2); }
    // braziers: flicker (pure function of t), off by day
    for (const b of ST.braziers) { const f1 = 0.82 + 0.1 * Math.sin(t * 13.1 + b.k * 2) + 0.08 * Math.sin(t * 29.3 + b.k * 5) + 0.05 * Math.sin(t * 7.7 + b.k);
      if (b.f) { b.f.visible = !day; b.f.scale.set(1 + 0.06 * Math.sin(t * 17 + b.k), f1 * 1.05, 1 + 0.06 * Math.cos(t * 15 + b.k)); b.f.rotation.y = t * 0.7 + b.k; }
      b.l.intensity = day ? 0 : 26 * f1; b.gl.visible = !day; b.gl.material.opacity = 0.55 + 0.35 * f1; b.gl.scale.setScalar(1.8 + 0.25 * f1); for (const [m, e0] of b.mats) m.emissiveIntensity = day ? 0 : e0 * f1; }
    // the day variant: string lights + stall / tree / kiosk lights off; light snow
    for (const [m, e0] of ST.bulbMats) m.emissiveIntensity = day ? 0.0 : e0;
    for (const [l, i0] of ST.sqLights) l.intensity = day ? 0 : (ST.braziers.some(b => b.l === l) ? l.intensity : i0);
    if (day) E.SET.snowK = Math.min(E.SET.snowK ?? 1, 0.35);
    // overlays: the flashback tint (auto on the look name unless forced), then the queued layers (chimes...)
    const tint = ST.tint || (name === 'hflash' ? ['last', 1] : name === 'hmia' ? ['mia', 1] : null);
    const layers = [...(tint && tint[1] > 0 ? [tintFn(tint[0], tint[1])] : []), ...ST.overlays];
    if (layers.length) { const prev = E.CUR.overlay; E.CUR.overlay = (ctx, w, h, tt) => { if (prev) prev(ctx, w, h, tt); for (const f of layers) f(ctx, w, h, tt); }; }
  };
  return W16;
}
