// looks.js: measured grade and light looks (REFERENCE_V2 section 5), light events and a frame meter.
// Pure ES module, no three.js import: colours are 0xRRGGBB ints, directions are [x, y, z] arrays,
// and the caller passes its own v3() to buildLooks() / skyPaints().
//
// Targets were measured on the 4 reference videos (1 fps, same metric definitions as REFERENCE_V2 section 5):
//   luma  = mean Rec.601 luma (0-255)          dark = share of pixels with luma < 40
//   warm  = share with R > B + 25 and luma > 40  rb  = mean(R - B)      sat = share with HSV S > 150
//   vig   = mean luma of 4 corner boxes / mean luma of the centre box (1.0 = flat, 0.5 = strong falloff)
// Reference sets (frame = second of the video): day v1 1-27, 88-98 + v4 126-133; dusk v3 42-53 + v4 135-146;
// night v2 5-21 + v3 103-108 + v4 21-26; suspense v2 78-97 + v1 146-152; interior v4 54-60, 88-91 + v2 28-35;
// hope v1 108-137; cold v1 41-55 + 84-102 (fog / cold bright).

// ---------------------------------------------------------------------------------------------------------------------
// 1. Targets (median of the reference set; ranges are what a shot of that kind may show). Used by QA, not by the renderer.
export const TARGETS = {
  day:       { luma: [110, 135], dark: [0.03, 0.14], warm: [0.25, 0.55], rb: [5, 30],    sat: [0, 0.30], vig: [0.85, 1.2], ref: { luma: 125, dark: 0.08, warm: 0.43, rb: 17, sat: 0.16, vig: 1.09 } },
  hope:      { luma: [120, 145], dark: [0.02, 0.14], warm: [0.60, 0.92], rb: [45, 80],   sat: [0, 0.35], vig: [0.80, 1.2], ref: { luma: 133, dark: 0.08, warm: 0.73, rb: 55, sat: 0.20, vig: 1.08 } },
  cold:      { luma: [100, 135], dark: [0.01, 0.15], warm: [0.00, 0.25], rb: [-35, 5],   sat: [0, 0.20], vig: [0.85, 1.2], ref: { luma: 125, dark: 0.09, warm: 0.13, rb: -17, sat: 0.11, vig: 0.99 } },
  dusk:      { luma: [75, 100],  dark: [0.15, 0.35], warm: [0.50, 0.85], rb: [35, 60],   sat: [0, 0.45], vig: [0.70, 1.2], ref: { luma: 90, dark: 0.26, warm: 0.71, rb: 50, sat: 0.36, vig: 1.07 } },
  night:     { luma: [45, 75],   dark: [0.35, 0.60], warm: [0.00, 0.15], rb: [-25, 0],   sat: [0, 0.55], vig: [0.40, 0.80], ref: { luma: 57, dark: 0.54, warm: 0.04, rb: -11, sat: 0.38, vig: 0.54 } },
  suspense:  { luma: [28, 50],   dark: [0.60, 0.85], warm: [0.00, 0.10], rb: [-25, -5],  sat: [0, 0.65], vig: [0.30, 0.70], ref: { luma: 38, dark: 0.73, warm: 0.07, rb: -16, sat: 0.53, vig: 0.49 } },
  interior:  { luma: [60, 95],   dark: [0.25, 0.50], warm: [0.30, 0.65], rb: [25, 60],   sat: [0, 0.60], vig: [0.35, 0.80], ref: { luma: 70, dark: 0.47, warm: 0.38, rb: 38, sat: 0.54, vig: 0.50 } },
};
TARGETS.interiorDay = { ...TARGETS.day, luma: [95, 130], warm: [0.35, 0.70], rb: [20, 50] };
TARGETS.morning = TARGETS.hope;

// ---------------------------------------------------------------------------------------------------------------------
// 2. Skies: option objects for scene.js paintSky(). sunAt is a direction array; skyPaints(v3) converts it.
const SKY = {
  // clear midday blue, a thin pale haze at the horizon, white cumulus (no peach band: that was the warm-everywhere look)
  day2: { seed: 13, sunAt: [40, 22, 30], below: '#b9c7cf', haze: 'rgba(214,228,240,0.85)',
    grad: [[0, '#1d5fc4'], [0.45, '#3a84dc'], [0.78, '#6aa8e6'], [0.93, '#a8cdec'], [1, '#d6e6f2']],
    glow: [[520, 'rgba(255,244,220,0.35)'], [160, 'rgba(255,250,236,0.7)'], [40, 'rgba(255,255,250,1)'], [24, 'rgba(255,255,255,1)']],
    clouds: { n: 34, shade: 'rgba(150,166,196,0.95)', body: 'rgba(255,255,255,0.98)', rim: 'rgba(255,248,232,1)' },
    cirrus: [18, 'rgba(255,255,255,0.3)'],
    hills: [['rgba(110,140,150,0.55)', 26, 22, 3], ['rgba(70,104,86,0.8)', 15, 12, 7]] },
  // real night: blue-black zenith, deep navy horizon, a dense star field, a cold halo round the moon, dark cloud banks
  night2: { seed: 39, sunAt: [-120, 150, -380], below: '#0a1020', haze: 'rgba(34,52,96,0.75)', stars: 1400,
    grad: [[0, '#03061a'], [0.45, '#08122e'], [0.78, '#102048'], [0.93, '#1b2f5e'], [1, '#253a6c']],
    glow: [[340, 'rgba(90,120,210,0.20)'], [110, 'rgba(170,190,250,0.30)'], [34, 'rgba(230,236,255,0.6)']],
    clouds: { n: 14, shade: 'rgba(6,10,24,0.85)', body: 'rgba(18,28,56,0.8)', rim: 'rgba(120,145,210,0.55)', alpha: 0.85 },
    hills: [['rgba(10,16,34,0.9)', 24, 22, 3], ['rgba(4,8,18,0.96)', 14, 12, 7]] },
  // the darkest act: no moon glow, few stars, a heavy overcast that swallows the horizon
  dark: { seed: 59, sunAt: [-120, 150, -380], below: '#05070e', haze: 'rgba(16,22,40,0.9)', stars: 160,
    grad: [[0, '#020309'], [0.5, '#050a18'], [0.85, '#0b1428'], [1, '#121c34']],
    glow: [[260, 'rgba(60,80,140,0.10)']],
    clouds: { n: 30, shade: 'rgba(3,5,12,0.95)', body: 'rgba(10,15,30,0.9)', rim: 'rgba(50,64,100,0.4)', alpha: 1 },
    hills: [['rgba(4,6,14,0.95)', 24, 22, 3], ['rgba(2,3,8,0.98)', 14, 12, 7]] },
  // cold bright overcast (fog, snow, the grey day): white-grey sky, no sun disc
  cold: { seed: 43, sunAt: [-46, 30, -40], below: '#b8c0c8', haze: 'rgba(220,226,232,1)',
    grad: [[0, '#7f8ea4'], [0.5, '#a9b5c4'], [0.85, '#cdd5de'], [1, '#e2e7ec']],
    glow: [[520, 'rgba(240,244,250,0.3)']],
    clouds: { n: 26, shade: 'rgba(150,158,172,0.6)', body: 'rgba(214,220,228,0.6)', rim: 'rgba(236,240,246,0.5)' },
    hills: [['rgba(150,160,170,0.6)', 26, 22, 3], ['rgba(120,130,140,0.75)', 15, 12, 7]] },
};
export function skyPaints(v3) {
  const o = {}; for (const [k, s] of Object.entries(SKY)) o[k] = { ...s, sunAt: v3(...s.sunAt) }; return o;
}

// ---------------------------------------------------------------------------------------------------------------------
// 3. The looks. Light rig fields keep scene.js LOOKS' shape (sky, fog, hemi, sun, exp, night, indoor, water) and add:
//   stars   star points + moon visible            windows  window / lamp-glass emissive level 0..1 (setWindows(k))
//   lamps   lamp halos + ground pools on           prac     interior practical intensity (lampFx; 0 = leave scene's own)
//   fill    [colour, intensity] camera-side face key (night needs a key on faces; 0 in day looks)
//   css     2D canvas filter applied when the GL frame is copied (saturate stays 1.0-1.08: no sepia anywhere)
//   bloom   [brightness, contrast, strength] for scene.js bloom()
//   tone    [top rgba, bottom rgba] soft-light split tone (warm key from above, cool or neutral shade below)
//   lift    [r, g, b] screened over everything (0 = black stays black). Only a tiny blue lift at night: never brown.
//   vig     { a, r0, r1, col, cy } radial vignette: alpha at the corner, inner/outer radius as a fraction of H
const LK = {
  day: {
    sky: 'day2', fog: [0xc4d4e2, 70, 330], hemi: [0xbcd6ff, 0x8a7a62, 1.7], sun: [0xffd49c, 3.5, [28, 22, -10]], exp: 1.1, // sun ~37 deg up from +x (Future look: low sun, crisp long shadows; from the side so the tall walls do not shade a whole street)
    night: false, stars: false, windows: 0, lamps: false, prac: 0, fill: [0xffffff, 0], water: 0x9fb0b4, wl: 'day',
    css: 'saturate(1.04) contrast(1.06)', bloom: [0.66, 3.2, 0.4],
    tone: ['rgba(255,220,170,0.26)', 'rgba(160,170,200,0.08)'], lift: [12, 13, 16], vig: { a: 0.12, r0: 0.34, r1: 0.74, col: [10, 14, 24], cy: 0.47 } },
  // hope / home / the lure: golden low sun, the warmest look (R-B >= +45)
  hope: {
    sky: 'day', fog: [0xeccaa0, 60, 290], hemi: [0xffe6c8, 0x8a6a48, 1.85], sun: [0xffc88e, 4.0, [28, 20, -10]], exp: 1.06, // ~34 deg
    night: false, stars: false, windows: 0.3, lamps: false, prac: 0, fill: [0xffffff, 0], water: 0x9fb0b4, wl: 'day',
    css: 'saturate(0.85) contrast(1.06)', bloom: [0.62, 3.2, 0.55],
    tone: ['rgba(255,196,120,0.2)', 'rgba(255,170,100,0.08)'], lift: [14, 9, 3], vig: { a: 0.14, r0: 0.34, r1: 0.74, col: [30, 14, 0], cy: 0.47 } },
  morning: null, // filled below (hope with the dawn sky)
  // cold bright overcast: fog, the grey day, snow. Neutral to cool, low saturation.
  cold: {
    sky: 'cold', fog: [0xc8d0d8, 25, 160], hemi: [0xdfe6f0, 0x8a8e96, 1.9], sun: [0xdce6ff, 1.6, [-46, 50, -40]], exp: 1.1,
    night: false, stars: false, windows: 0, lamps: false, prac: 0, fill: [0xffffff, 0], water: 0x8a9498, wl: 'fog',
    css: 'saturate(0.86) contrast(1.04)', bloom: [0.62, 3.0, 0.35],
    tone: ['rgba(180,205,255,0.3)', 'rgba(100,130,180,0.26)'], lift: [10, 12, 16], vig: { a: 0.1, r0: 0.34, r1: 0.74, col: [20, 26, 36], cy: 0.47 } },
  dusk: {
    sky: 'dusk', fog: [0x6a4658, 40, 200], hemi: [0xc49ab8, 0x5a3634, 1.75], sun: [0xff9a62, 3.3, [-50, 13, -40]], exp: 1.2,
    night: false, stars: false, windows: 0.7, lamps: true, prac: 0, fill: [0xffd8b8, 0.35], water: 0x7a7080, wl: 'dusk',
    css: 'saturate(1.04) contrast(1.08)', bloom: [0.62, 3.0, 0.6],
    tone: ['rgba(255,150,90,0.28)', 'rgba(170,90,100,0.22)'], lift: [8, 4, 10], vig: { a: 0.3, r0: 0.3, r1: 0.72, col: [16, 6, 18], cy: 0.47 } },
  // true night: blue moonlight, stars, warm windows and lamps as accents only, a key light on faces
  night: {
    sky: 'night2', fog: [0x0c1630, 28, 165], hemi: [0x8a94b4, 0x201e26, 0.85], sun: [0xc6ceec, 1.6, [-30, 50, -40]], exp: 0.9,
    night: true, stars: true, windows: 1, lamps: true, prac: 0, fill: [0xe4e8ff, 0.7], water: 0xb0bccc, wl: 'night',
    css: 'saturate(1.0) contrast(1.1)', bloom: [0.72, 3.6, 0.6],
    tone: ['rgba(110,120,160,0.16)', 'rgba(34,40,70,0.22)'], lift: [2, 5, 14], vig: { a: 0.5, r0: 0.26, r1: 0.7, col: [0, 3, 14], cy: 0.47 } },
  // the darkest act (the threat, the twist): lights out, no moon glow, faces barely keyed
  suspense: {
    sky: 'dark', fog: [0x060a16, 14, 90], hemi: [0x56648e, 0x12141c, 0.9], sun: [0x9aaad8, 1.2, [-30, 50, -40]], exp: 1.05,
    night: true, stars: true, windows: 0, lamps: false, prac: 0, fill: [0xd0d8ff, 0.65], water: 0x7a8496, wl: 'night',
    css: 'saturate(0.9) contrast(1.14)', bloom: [0.74, 3.8, 0.55],
    tone: ['rgba(50,70,140,0.24)', 'rgba(10,16,40,0.36)'], lift: [0, 2, 8], vig: { a: 0.5, r0: 0.22, r1: 0.68, col: [0, 2, 8], cy: 0.47 } },
  // interior by lamp light (night): the lamp is the key, everything else falls off to brown-black; moonlight through windows
  interior: {
    sky: 'night2', fog: [0x000000, 200, 600], hemi: [0xffc896, 0x3a2416, 1.2], sun: [0x7088d0, 0.6, [-10, 40, 30]], exp: 1.12,
    night: true, indoor: true, stars: true, windows: 1, lamps: true, prac: 3.2, fill: [0xffd2a8, 0.3], water: 0xb0bccc, wl: 'night',
    css: 'saturate(0.86) contrast(1.1)', bloom: [0.66, 3.6, 0.5],
    tone: ['rgba(255,176,96,0.18)', 'rgba(40,28,60,0.24)'], lift: [0, 0, 0], vig: { a: 0.5, r0: 0.24, r1: 0.7, col: [14, 6, 0], cy: 0.47 } },
  // interior by day (classroom, office, shop at noon): window light, mild warmth
  interiorDay: {
    sky: 'day2', fog: [0x000000, 200, 600], hemi: [0xfff0dc, 0x5a3c26, 0.85], sun: [0xfff2e0, 1.8, [20, 40, 30]], exp: 1.0,
    night: false, indoor: true, stars: false, windows: 0, lamps: false, prac: 1.2, fill: [0xffffff, 0], water: 0x8fa3a8, wl: 'day',
    css: 'saturate(1.02) contrast(1.08)', bloom: [0.62, 3.2, 0.45],
    tone: ['rgba(255,214,160,0.16)', 'rgba(110,120,150,0.12)'], lift: [0, 0, 0], vig: { a: 0.28, r0: 0.3, r1: 0.72, col: [12, 8, 4], cy: 0.47 } },
};
// env: scene.environmentIntensity (the PMREM RoomEnvironment: plastic sheen + soft corner fill of Roblox Future lighting).
// The room is neutral white, so night looks keep it low (it would grey the navy) and the lamp pools do the work.
export const ENV_DEFAULT = 0.12;
const ENV_LEVEL = { day: 0.12, hope: 0.1, cold: 0.12, dusk: 0.08, night: 0.03, suspense: 0.02, interior: 0.05, interiorDay: 0.1 };
for (const [k, v] of Object.entries(ENV_LEVEL)) if (LK[k]) LK[k].env = v;
LK.morning = { ...LK.hope, sky: 'dawn', sun: [0xffae62, 4.3, [-46, 17, -40]], fog: [0xf4c494, 55, 260] };
// old scene.js names -> new looks (so existing shots keep working)
export const ALIAS = { indoor: 'interior', office: 'interiorDay', fog: 'cold' };
export const LOOK_NAMES = Object.keys(LK);

// buildLooks(v3) -> the LOOKS table for scene.js (sun direction as a Vector3, everything else as data)
export function buildLooks(v3) {
  const o = {};
  for (const [k, L] of Object.entries(LK)) o[k] = { ...L, name: k, sun: [L.sun[0], L.sun[1], v3(...L.sun[2])], target: TARGETS[k] };
  for (const [a, b] of Object.entries(ALIAS)) o[a] = o[b];
  return o;
}
export const lookData = name => LK[ALIAS[name] || name];

// ---------------------------------------------------------------------------------------------------------------------
// 4. Mixing two looks inside a shot ("and then the lights went out"): numeric fields and colours are blended, flags
//    switch at k = 0.5. Returns a plain look object (sun direction as an array) for applyRig().
const lerp = (a, b, u) => a + (b - a) * u;
const lerpHex = (a, b, u) => { let o = 0; for (const s of [16, 8, 0]) o |= Math.round(lerp((a >> s) & 255, (b >> s) & 255, u)) << s; return o; };
const lerpArr = (a, b, u) => a.map((x, i) => lerp(x, b[i], u));
const rgbaParse = s => s.match(/[\d.]+/g).map(Number);
const lerpRgba = (a, b, u) => { const A = rgbaParse(a), B = rgbaParse(b); return `rgba(${lerpArr(A, B, u).map((x, i) => i < 3 ? Math.round(x) : x.toFixed(3)).join(',')})`; };
export function mixLooks(a, b, k) {
  const A = typeof a === 'string' ? lookData(a) : a, B = typeof b === 'string' ? lookData(b) : b;
  if (k <= 0) return A; if (k >= 1) return B;
  const pick = (x, y) => (k < 0.5 ? x : y);
  return {
    ...pick(A, B),
    fog: [lerpHex(A.fog[0], B.fog[0], k), lerp(A.fog[1], B.fog[1], k), lerp(A.fog[2], B.fog[2], k)],
    hemi: [lerpHex(A.hemi[0], B.hemi[0], k), lerpHex(A.hemi[1], B.hemi[1], k), lerp(A.hemi[2], B.hemi[2], k)],
    sun: [lerpHex(A.sun[0], B.sun[0], k), lerp(A.sun[1], B.sun[1], k), lerpArr(A.sun[2], B.sun[2], k)],
    exp: lerp(A.exp, B.exp, k), windows: lerp(A.windows, B.windows, k), prac: lerp(A.prac, B.prac, k),
    fill: [lerpHex(A.fill[0], B.fill[0], k), lerp(A.fill[1], B.fill[1], k)],
    bloom: lerpArr(A.bloom, B.bloom, k), tone: [lerpRgba(A.tone[0], B.tone[0], k), lerpRgba(A.tone[1], B.tone[1], k)],
    lift: lerpArr(A.lift, B.lift, k), env: lerp(A.env ?? ENV_DEFAULT, B.env ?? ENV_DEFAULT, k),
    vig: { a: lerp(A.vig.a, B.vig.a, k), r0: lerp(A.vig.r0, B.vig.r0, k), r1: lerp(A.vig.r1, B.vig.r1, k), col: lerpArr(A.vig.col, B.vig.col, k), cy: lerp(A.vig.cy, B.vig.cy, k) },
    css: mixCss(A.css, B.css, k),
  };
}
function mixCss(a, b, k) { // 'saturate(x) contrast(y) brightness(z)' blended per function (missing = 1)
  const P = s => Object.fromEntries([...s.matchAll(/(\w+)\(([\d.]+)\)/g)].map(m => [m[1], +m[2]]));
  const A = P(a), B = P(b), keys = new Set([...Object.keys(A), ...Object.keys(B)]);
  return [...keys].map(f => `${f}(${lerp(A[f] ?? (f === 'sepia' ? 0 : 1), B[f] ?? (f === 'sepia' ? 0 : 1), k).toFixed(3)})`).join(' ');
}

// ---------------------------------------------------------------------------------------------------------------------
// 5. Applying a look to the three.js rig (replaces the body of scene.js look()).
//    R = { scene, THREE, hemi, sun, renderer, skyMat, SKIES, stars, moon, focus } ; returns the look object.
export function applyRig(L, R) {
  const { THREE } = R;
  // Future/Realistic plastic sheen: the PMREM room environment (scene.environment, built once in scene.js) at the look's level
  if (R.scene.environment) R.scene.environmentIntensity = L.env ?? ENV_DEFAULT;
  if (R.skyMat.map !== R.SKIES[L.sky]) { R.skyMat.map = R.SKIES[L.sky]; R.skyMat.needsUpdate = true; }
  if (!R.scene.fog) R.scene.fog = new THREE.Fog(L.fog[0], L.fog[1], L.fog[2]);
  else { R.scene.fog.color.set(L.fog[0]); R.scene.fog.near = L.fog[1]; R.scene.fog.far = L.fog[2]; }
  R.hemi.color.set(L.hemi[0]); R.hemi.groundColor.set(L.hemi[1]); R.hemi.intensity = L.hemi[2];
  R.sun.color.set(L.sun[0]); R.sun.intensity = L.sun[1];
  const d = Array.isArray(L.sun[2]) ? new THREE.Vector3(...L.sun[2]) : L.sun[2].clone();
  R.sun.position.copy(R.focus).add(d.setLength(80)); R.sun.target.position.copy(R.focus);
  R.renderer.toneMappingExposure = L.exp;
  R.stars.visible = R.moon.visible = !!L.stars;
  return L;
}

// ---------------------------------------------------------------------------------------------------------------------
// 6. The 2D grade (replaces scene.js grade() and GRADE / LIFT / BLOOM). Call cssFor(L) for the copy filter, then
//    bloom with L.bloom, then gradePass(ctx, W, H, L). No flashes, no fades: REFERENCE_V2 rule 3.
export const cssFor = L => L.css;
export function gradePass(ctx, W, H, L, o = {}) {
  // split tone: warm key from above, the shade colour below
  ctx.save(); ctx.globalCompositeOperation = 'soft-light';
  const tone = ctx.createLinearGradient(0, 0, 0, H); tone.addColorStop(0, L.tone[0]); tone.addColorStop(1, L.tone[1]);
  ctx.fillStyle = tone; ctx.fillRect(0, 0, W, H); ctx.restore();
  const lf = L.lift;
  if (lf[0] + lf[1] + lf[2] > 0) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = `rgb(${lf.map(Math.round).join(',')})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const v = L.vig, a = v.a * (o.vig ?? 1);
  if (a > 0.005) {
    const c = v.col.map(Math.round).join(','), cy = H * v.cy;
    const vg = ctx.createRadialGradient(W / 2, cy, H * v.r0, W / 2, cy, H * v.r1);
    vg.addColorStop(0, `rgba(${c},0)`); vg.addColorStop(0.55, `rgba(${c},${(a * 0.3).toFixed(3)})`); vg.addColorStop(1, `rgba(${c},${a.toFixed(3)})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  // 'dim' fades the whole frame toward black for an in-shot lights-out (0 = none, 1 = black); used by light events
  if (o.dim > 0) { ctx.fillStyle = `rgba(0,2,8,${Math.min(1, o.dim).toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
}

// ---------------------------------------------------------------------------------------------------------------------
// 7. Light events: lamps and windows popping on and off on a word, flicker, a failing bulb.
//    A track is a list of keys [at, level, opts]: `at` is a word (resolved with wd(word, n)) or a number (shot-local seconds),
//    level is 0..1, opts = { n: occurrence of the word, flick: seconds of stutter before settling, hz, ramp: seconds }.
//    Before the first key the track sits at its base (the look's own level, or track.base). Keys snap in one frame
//    (v2: the floodlights pop bank by bank, on the word) unless ramp is given.
//    lightLevel(track, lt, wd, base) -> 0..1. Deterministic in lt.
const hash = x => { const s = Math.sin(x * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
export function resolveKeys(track, wd) {
  return (track.keys || track).map(([at, lev, op = {}]) => ({ t: typeof at === 'number' ? at : wd(at, op.n || 0) + (op.dt || 0), lev, ...op }));
}
export function lightLevel(track, lt, wd, base = 1) {
  if (!track) return base;
  const ks = resolveKeys(track, wd).sort((a, b) => a.t - b.t);
  let cur = track.base ?? base;
  for (const k of ks) {
    if (lt < k.t) break;
    const dt = lt - k.t, prev = cur; cur = k.lev;
    if (k.flick && dt < k.flick) { // stutter: random on/off frames at ~hz, settling toward the new level
      const hz = k.hz || 14, step = Math.floor(dt * hz), p = dt / k.flick;
      cur = hash(step + k.t * 7.3) < 0.35 + 0.65 * p ? k.lev : prev;
    } else if (k.ramp && dt < k.ramp) cur = lerp(prev, k.lev, dt / k.ramp);
  }
  return cur;
}
// windows that come on one house at a time: element i of n is delayed by i / n * spread seconds (spread < 0 reverses)
export function staggerLevel(track, lt, wd, base, i, n, spread = 0.6) {
  const f = n > 1 ? i / (n - 1) : 0, d = spread >= 0 ? f * spread : (1 - f) * -spread;
  return lightLevel(track, lt - d, wd, base);
}
// continuous flicker for torches, candles and a failing bulb: 1 +- depth (smooth), or with drop-outs when o.fail
export function flicker(t, seed = 0, depth = 0.08, o = {}) {
  let f = 1 + depth * (0.55 * Math.sin(t * 17 + seed) + 0.3 * Math.sin(t * 29 + 1.3 + seed * 2) + 0.15 * Math.sin(t * 53 + 0.7 + seed * 3));
  if (o.fail) { const s = Math.floor(t * (o.hz || 12)); if (hash(s + seed * 13.1) < o.fail) f *= 0.08; }
  return f;
}
// lightState(spec, lt, wd, L) resolves a shot's `lights` spec against the look:
//   spec = { windows: track, lamps: track, prac: track, key: track, dim: track, mix: { to: 'suspense', track } }
//   -> { windows: k, lamps: k, prac: k, key: k (multiplies sun + hemi + fill), dim: 0..1 (2D), look: mixed look or L }
export function lightState(spec, lt, wd, L) {
  const s = spec || {};
  const win = lightLevel(s.windows, lt, wd, L.windows), lamps = lightLevel(s.lamps, lt, wd, L.lamps ? 1 : 0);
  const prac = lightLevel(s.prac, lt, wd, 1), key = lightLevel(s.key, lt, wd, 1), dim = lightLevel(s.dim, lt, wd, 0);
  const look = s.mix ? mixLooks(L, s.mix.to, lightLevel(s.mix.track || s.mix, lt, wd, 0)) : L;
  return { windows: win, lamps, prac, key, dim, look };
}

// ---------------------------------------------------------------------------------------------------------------------
// 8. Frame meter (QA in the browser, same definitions as the Python meter): frameStats(ctx, W, H, step)
export function frameStats(ctx, W, H, step = 4) {
  const d = ctx.getImageData(0, 0, W, H).data; let n = 0, sy = 0, dark = 0, warm = 0, rb = 0, sat = 0;
  for (let y = 0; y < H; y += step) for (let x = 0; x < W; x += step) {
    const i = (y * W + x) * 4, r = d[i], g = d[i + 1], b = d[i + 2], Y = 0.299 * r + 0.587 * g + 0.114 * b;
    const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
    n++; sy += Y; if (Y < 40) dark++; if (r > b + 25 && Y > 40) warm++; rb += r - b; if (mx > 0 && (mx - mn) / mx * 255 > 150) sat++;
  }
  return { luma: sy / n, dark: dark / n, warm: warm / n, rb: rb / n, sat: sat / n };
}
// checkLook(stats, name) -> list of failures against TARGETS (empty = in range)
export function checkLook(st, name) {
  const T = TARGETS[ALIAS[name] || name]; if (!T) return [];
  return ['luma', 'dark', 'warm', 'rb', 'sat'].filter(k => st[k] < T[k][0] || st[k] > T[k][1]).map(k => `${k} ${st[k].toFixed(2)} not in [${T[k]}]`);
}

// ---------------------------------------------------------------------------------------------------------------------
// 9. Material normaliser (FIX_PLAN C1, MODEL_DIAG root causes 1-3, 8): every loaded GLB goes through this once, so the
//    old assets follow the SmoothPlastic rules without a re-export. Mutates the materials in place (they are shared by
//    every clone). normalizeMaterials(root, THREE, { name, log }) -> list of changes (also logged once per asset).
//    - metalness -> 0. Metal (>= 0.25) that is gold-ish becomes bright plastic gold #FFC93C (rough 0.35; a dark gold
//      #D99A1E keeps a two-tone part readable); light silver-ish metal becomes #C8CDD3; dark iron keeps its colour.
//    - transparent / BLEND -> opaque, except Glow* / Beam* / Card* (node or material). Glass, tint and panes become
//      opaque dark blue-grey #2E3A48 rough 0.1; lamp glass and windows keep their colour (they glow at night).
//    - side -> FrontSide unless Card* / Leaf* / Cloth* / Flag* or the mesh is a flat sheet (a single plane needs both sides).
//    - Beam* / Glow*, additive and transparent meshes are tagged userData.noShadow (scene.js place() keeps castShadow off).
//    - texture anisotropy <= 4, mipmaps on.
export const GOLD = 0xeda617, GOLD_DARK = 0xbf7f0e, SILVER = 0xc8cdd3, GLASS = 0x2e3a48;
const FX_RE = /beam|glow/i, CARD_RE = /^card(?!board)/i, TWO_RE = /^(card(?!board)|leaf|cloth|flag|banner|bunting)/i;
const GLASS_RE = /glass|tint|pane|windscreen|windshield/i, KEEP_COL_RE = /^(window|lampglass|glow)|neon/i;
export function normalizeMaterials(root, THREE, o = {}) {
  const changes = [], seen = new Set(), flat = new Map();
  const isFlat = g => { if (!flat.has(g)) { g.computeBoundingBox(); const s = g.boundingBox.getSize(new THREE.Vector3()); const a = [s.x, s.y, s.z].sort((x, y) => x - y); flat.set(g, a[0] < Math.max(0.002, a[2] * 0.004)); } return flat.get(g); };
  const chain = n => { const ns = []; for (let p = n; p && p !== root.parent; p = p.parent) if (p.name) ns.push(p.name); return ns; };
  root.traverse(n => {
    if (!n.isMesh) return;
    const names = chain(n), mats = Array.isArray(n.material) ? n.material : [n.material];
    for (const m of mats) {
      if (!m) continue;
      const all = [...names, m.name || ''], fx = all.some(x => FX_RE.test(x)), card = all.some(x => CARD_RE.test(x)), two = all.some(x => TWO_RE.test(x));
      if (fx || m.blending === THREE.AdditiveBlending || (m.transparent && (fx || card))) n.userData.noShadow = true;
      if (!two && m.side !== THREE.FrontSide && !isFlat(n.geometry)) {
        // a mesh shares the material with sheets elsewhere? only cull when every user is solid (checked per material below)
        m.userData.__solidUse = (m.userData.__solidUse ?? true);
      } else if (m.side !== THREE.FrontSide) m.userData.__solidUse = false;
      if (seen.has(m) || m.userData.__norm) continue; seen.add(m); m.userData.__norm = 1;
      const ch = [];
      if (m.metalness !== undefined && m.metalness > 0) {
        if (m.metalness >= 0.25 && m.color && !m.map) {
          const { h, s, l } = m.color.getHSL({}, THREE.SRGBColorSpace);
          if (h > 0.06 && h < 0.18 && s > 0.35) { m.color.setHex(l < 0.5 ? GOLD_DARK : GOLD); m.roughness = 0.35; ch.push('gold'); }
          else if (s < 0.25 && l > 0.55) { m.color.setHex(SILVER); m.roughness = Math.min(m.roughness, 0.35); ch.push('silver'); }
        }
        ch.push(`metal ${m.metalness.toFixed(2)}->0`); m.metalness = 0;
      }
      if ((m.transparent || m.opacity < 1) && !fx && !card && m.blending !== THREE.AdditiveBlending) {
        const nm = m.name || '';
        if (GLASS_RE.test(nm) && !KEEP_COL_RE.test(nm)) { m.color.setHex(GLASS); m.roughness = 0.1; ch.push('glass->opaque tint'); }
        else ch.push('blend->opaque');
        m.transparent = false; m.opacity = 1; m.depthWrite = true;
      }
      if (fx && m.transparent) { m.depthWrite = false; }
      for (const k of ['map', 'emissiveMap', 'roughnessMap', 'normalMap']) {
        const t = m[k]; if (!t) continue; if (t.anisotropy > 4) t.anisotropy = 4; t.generateMipmaps = true;
        if (t.minFilter === THREE.LinearFilter) { t.minFilter = THREE.LinearMipmapLinearFilter; t.needsUpdate = true; }
      }
      if (ch.length) changes.push(`${m.name || '?'}: ${ch.join(', ')}`);
      m.needsUpdate = true;
    }
  });
  // backface culling: a material goes single-sided only when no mesh using it is a sheet or a card
  const cull = new Set();
  root.traverse(n => { if (!n.isMesh) return; for (const m of [].concat(n.material)) if (m && m.side !== THREE.FrontSide && m.userData.__solidUse) cull.add(m); });
  for (const m of cull) { m.side = THREE.FrontSide; m.needsUpdate = true; m.userData.__solidUse = undefined; changes.push(`${m.name || '?'}: double->front`); }
  if (o.log !== false && changes.length) console.info(`[normalize] ${o.name || root.name || 'asset'}: ${changes.join('; ')}`);
  return changes;
}
