// bt_cast.js - the cast of video #5 "Dad's New Boat" (docs/bt_cast.md): who is who, outfits, hair, face sets, caption colours,
// and the dock crowd. Pure ES module (no three import; THREE comes in through D, like lib/crowd.js and lib/gt_cast.js).
// Follows docs/LOOK_CHARS.md section 5 and REFERENCE_V2.md section 13.
//
// Story installer usage (scene.js context):
//   import { BT_CAST, BT_CROWDS, BT_ROLES, BT_AVATARS, btMakeOpts, btDress } from './lib/bt_cast.js';
//   import { ROLES } from './lib/crowd.js';  Object.assign(ROLES, BT_ROLES);            // once, before buildCrowd
//   boot: load RBX[a] for every BT_AVATARS entry (it includes the hair donors)
//   for (const id of Object.keys(BT_CAST)) { makeChar(id, btMakeOpts(id)); btDress({ THREE, RBX, AV_SCALE, AVMETA }, CH[id]); }
//   CROWDS.dock = buildCrowd(crowdDeps(), { ...BT_CROWDS.dock, n: 60, seed: 5, ground: gy, layout });
// Faces: S(id, P, ry, { face: BT_CAST[id].faces.base, faces: [['word', BT_CAST[id].faces.fear]] }). Every name is a faces/*.png
// registered in lib/faces.js FACE_FILES (Daniel uses the dn_ copies with his glasses drawn on).
// Caption colours: narration is white; a quoted line takes its speaker's `cap` colour (hard swap, one word).
import { uvMap } from './crowd.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
function hsv(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; }
function fromHsv(h, s, v) { const C = v * s, X = C * (1 - Math.abs((h / 60) % 2 - 1)), m = v - C;
  const [a, b, e] = h < 60 ? [C, X, 0] : h < 120 ? [X, C, 0] : h < 180 ? [0, C, X] : h < 240 ? [0, X, C] : h < 300 ? [X, 0, C] : [C, 0, X];
  return [(a + m) * 255, (b + m) * 255, (e + m) * 255]; }

// ------------------------------------------------------------------------------------------------ colours (LOOK_CHARS 5.1.6)
// Saturated blue belongs to Daniel, yellow to Dad, red to the mayor (and his guard's armband). Everyone else is earth / muted.
export const BT_COL = {
  danBlue: 0x1f78e0, danHood: 0x1964bd, danString: 0xf4f4f0, black: 0x1b1b1f,
  miaCoral: 0xe8574a, miaCollar: 0xfaf7f0, miaPants: 0x3a3438, miaShoe: 0x5a3a2a,
  momPants: 0x4a4250, shoeWhite: 0xe8e4dc, dadPants: 0x2f2e33,
  suit: 0x1c1f2a, sash: 0xc8323a, gold: 0xe7b23a, shirt: 0xf4f2ec,
  olive: 0x59603a, oliveDark: 0x454b2c, slate: 0x3a3f4a, slateCollar: 0x8a8e96, brownPants: 0x4a3b2c, boot: 0x1d1d1f,
  guard: 0x2a2a30, armband: 0xc8323a,
};

// ------------------------------------------------------------------------------------------------ outfit painters
// q = { part: 'torso' | 'arm' | 'leg', y: 0 (bottom) .. 1 (top) inside the part, x: 0..1 across, front, back, side, top, bottom,
//       skin: the pixel is the avatar's baked skin, c: [r, g, b] }. Return a hex colour, 'skin', or null (keep the pixel; it is
//       then levelled by `flatten`). The kept shading of a painted pixel is small (flat cloth, LOOK_CHARS 5.1.4).
const C = BT_COL;
const P = {
  // Daniel: ONE flat saturated blue hoodie, two white strings, a slightly darker hood edge; plain black trousers
  dan(q) {
    if (q.part === 'torso') {
      if (q.front && q.y > 0.6 && q.y < 0.9 && (Math.abs(q.x - 0.43) < 0.018 || Math.abs(q.x - 0.57) < 0.018)) return C.danString;
      if (q.y > 0.92 || (q.front && q.y > 0.86 && Math.abs(q.x - 0.5) < 0.2)) return C.danHood;
      return C.danBlue;
    }
    if (q.part === 'arm') return q.y < 0.07 ? C.danHood : C.danBlue;
    if (q.part === 'leg') return q.y < 0.07 ? 0x2c2c31 : C.black;
    return null;
  },
  // Mia (day): coral jacket with a white collar (the one detail), charcoal trousers, brown shoes; hands skin
  mia(q) {
    if (q.part === 'torso') return q.front && q.y > 0.84 && Math.abs(q.x - 0.5) < 0.24 ? C.miaCollar : C.miaCoral;
    if (q.part === 'arm') return q.y < 0.1 ? 'skin' : C.miaCoral;
    if (q.part === 'leg') return q.y < 0.08 ? C.miaShoe : C.miaPants;
    return null;
  },
  // Mia (night, lines 8-11): the same coral as pyjamas with white dots (one pattern), bare feet
  mia_pj(q) {
    const dot = ((Math.floor(q.x * 6) + Math.floor(q.y * 7)) % 2 === 0) && Math.hypot((q.x * 6) % 1 - 0.5, (q.y * 7) % 1 - 0.5) < 0.17;
    if (q.part === 'torso') return q.front && q.y > 0.86 && Math.abs(q.x - 0.5) < 0.22 ? C.miaCollar : dot ? C.miaCollar : C.miaCoral;
    if (q.part === 'arm') return q.y < 0.1 ? 'skin' : dot ? C.miaCollar : C.miaCoral;
    if (q.part === 'leg') return q.y < 0.07 ? 'skin' : dot ? C.miaCollar : C.miaCoral;
    return null;
  },
  // Mom: own lilac hoodie (levelled by flatten); the blue jeans become plain dark plum-grey trousers; white shoes
  mom(q) {
    if (q.part === 'leg' && !q.skin) return q.y < 0.07 ? C.shoeWhite : C.momPants;
    return null;
  },
  // Dad: own yellow raincoat (levelled); the navy jeans become charcoal, black boots
  dad(q) {
    if (q.part === 'leg' && !q.skin) return q.y < 0.1 ? C.boot : C.dadPants;
    return null;
  },
  // the mayor (v2 mayor): dark suit, white shirt V with a dark red tie, ONE red sash shoulder-to-hip, gold buttons and cuffs
  mayor(q) {
    if (q.part === 'torso') {
      const d = Math.abs(q.x - 0.5);
      const sashF = Math.abs(q.y - (1.02 - 1.05 * q.x)) < 0.085, sashB = Math.abs(q.y - (1.02 - 1.05 * (1 - q.x))) < 0.085;
      if ((q.front && sashF) || (q.back && sashB) || (q.top && q.x < 0.32) || (q.side && q.y > 0.55 && q.y < 0.75 && q.x < 0.5)) return C.sash;
      if (q.front && q.y > 0.62 && d < (q.y - 0.62) * 0.55 + 0.02) return d < 0.035 ? 0x7e1a24 : C.shirt;      // shirt V + tie
      if (q.front && Math.abs(q.x - 0.62) < 0.035 && [0.18, 0.32].some(v => Math.abs(q.y - v) < 0.03)) return C.gold; // buttons
      return C.suit;
    }
    if (q.part === 'arm') return q.y < 0.09 ? 'skin' : q.y < 0.14 ? C.gold : C.suit;
    if (q.part === 'leg') return q.y < 0.08 ? 0x111114 : C.suit;
    return null;
  },
  // fisherman A: olive oilskin jacket, dark toggles, darker collar, brown trousers, black wellies
  fisher_oil(q) {
    if (q.part === 'torso') {
      if (q.y > 0.88) return C.oliveDark;
      if (q.front && Math.abs(q.x - 0.5) < 0.03) return C.oliveDark;                                            // the front seam
      if (q.front && Math.abs(q.x - 0.56) < 0.035 && [0.3, 0.5, 0.7].some(v => Math.abs(q.y - v) < 0.03)) return 0x2a2a1e; // toggles
      return C.olive;
    }
    if (q.part === 'arm') return q.y < 0.08 ? 'skin' : C.olive;
    if (q.part === 'leg') return q.y < 0.28 ? C.boot : C.brownPants;
    return null;
  },
  // fisherman B: slate-grey knit jumper with a light roll collar and two cream stripes, brown trousers, black wellies
  fisher_knit(q) {
    if (q.part === 'torso') { if (q.y > 0.88) return C.slateCollar; if (Math.abs(q.y - 0.5) < 0.03 || Math.abs(q.y - 0.42) < 0.03) return 0xcfc6b0; return C.slate; }
    if (q.part === 'arm') return q.y < 0.08 ? 'skin' : q.y < 0.14 ? C.slateCollar : C.slate;
    if (q.part === 'leg') return q.y < 0.28 ? C.boot : C.brownPants;
    return null;
  },
  // the guard (the mayor's man): charcoal coat, gold buttons, black belt, RED armband on the left arm (ties him to the mayor)
  guard(q) {
    if (q.part === 'torso') {
      if (q.y > 0.08 && q.y < 0.15) return 0x121214;
      if (q.front && Math.abs(q.x - 0.5) < 0.04 && [0.35, 0.55, 0.75].some(v => Math.abs(q.y - v) < 0.03)) return C.gold;
      return C.guard;
    }
    if (q.part === 'arm') return q.y < 0.08 ? 'skin' : (q.left && q.y > 0.6 && q.y < 0.72) ? C.armband : C.guard;
    if (q.part === 'leg') return q.y < 0.15 ? C.boot : 0x222226;
    return null;
  },
};

// ------------------------------------------------------------------------------------------------ the cast
// av: assets/rbx/<av>.glb; scale: extra size on top of the avatar's meta height (makeChar o.scale). Meta heights already give
// the age scale of LOOK_CHARS 5.1.5 against Dad (1.18): Daniel 0.94 = 0.80, Mia 0.84 = 0.71, Mom 1.12 = 0.95, mayor 1.22 = 1.03.
// skin: hex; paint: a painter above; flatten: 0..1 levelling of the kept cloth pixels (painted folds -> flat colour);
// hide: accessory node-name substrings to hide; hair: { from: avatar, match: node substring, tint } replaces the hair;
// accTint: [[node substring, hex]]; accHue: [[node substring, h0, h1, hex]] repaints a hue window of an accessory's texture;
// faces: the person's set (LOOK_CHARS 4.1 names; 3-6 used per person, swapped in 1 frame on the word); cap: caption colour.
const FAM = '#f1dcc0';
export const BT_CAST = {
  dan: { name: 'Daniel', av: 'av2_daniel', role: 'narrator and hero, 12: round glasses (drawn, dn_ faces), the ONLY saturated blue, black trousers',
    skin: FAM, paint: 'dan', flatten: 0.65, cap: '#7CCBFF',
    faces: { base: 'dn_c_neutral', talk: 'dn_talk', worried: 'dn_worried', sad: 'dn_sad', fear: 'dn_c_terror', scream: 'dn_scream',
      cough: 'dn_c_squeeze', brave: 'dn_c_brave', tears: 'dn_c_tears', happy: 'dn_happy', laugh: 'dn_c_grin', shock: 'dn_c_shock' } },
  mia: { name: 'Mia', av: 'av2_sophie', role: 'little sister, 8: coral jacket with a white collar, auburn bob clear of the eyes (her long fringe hid them)',
    skin: FAM, paint: 'mia', flatten: 0.65, hide: ['Ponytail'], hair: { from: 'av_crowd_05', match: 'hair', tint: 0x6a4028 }, cap: '#FF92C8',
    faces: { base: 'happy', talk: 'talk', worried: 'worried', fear: 'c_terror', scream: 'c_scream', shout: 'c_furious', brave: 'c_brave',
      laugh: 'c_grin', tears: 'c_tears', shock: 'c_shock' } },
  mia_pj: { name: 'Mia (pyjamas)', av: 'av2_sophie', role: 'Mia at night in bed (lines 8-11): the same coral as dotted pyjamas', same: 'mia',
    skin: FAM, paint: 'mia_pj', flatten: 0.65, hide: ['Ponytail'], hair: { from: 'av_crowd_05', match: 'hair', tint: 0x6a4028 }, cap: '#FF92C8',
    faces: { base: 'worried', talk: 'c_worried_open', fear: 'terror', worried: 'worried', calm: 'c_neutral' } },
  mom: { name: 'Mom', av: 'av2_mom', role: 'flat lilac hoodie, bun, thin glasses; never looks at Daniel', skin: FAM, paint: 'mom', flatten: 0.65, cap: '#FFB27A',
    faces: { base: 'neutral', talk: 'talk', away: 'c_sad', sad: 'sad', worried: 'worried', tears: 'c_tears', cry: 'c_cry' } },
  dad: { name: 'Dad', av: 'av2_dad', role: 'the only yellow: rain hat + yellow raincoat, charcoal trousers; no bag, no moustache (5.1.8)',
    skin: FAM, paint: 'dad', flatten: 0.65, hide: ['Mailman Bag', 'mustache'], cap: '#FFE066',
    faces: { base: 'neutral', talk: 'talk', sad: 'sad', stern: 'c_stern', shock: 'c_shock', joy: 'c_joy', yell: 'c_furious', worried: 'c_worried' } },
  mayor: { name: 'the mayor', av: 'av2_mayor', role: 'v2-style mayor: top hat (band repainted red), dark suit, RED sash, gold buttons; stern, never grinning',
    paint: 'mayor', flatten: 0.65, hide: ['Stache'], accHue: [['MeshPartAccessory', 150, 215, '#c8323a']], cap: '#FF6B5E',
    faces: { base: 'c_stern', talk: 'c_stern', sus: 'c_sus', smug: 'c_smug', angry: 'c_angry', yell: 'c_furious', shock: 'c_shock' } },
  fish1: { name: 'fisherman A', av: 'av_crowd_19', role: 'thrower 1: olive oilskin, navy cap (was red), moustache hidden (he counts "One, two, three!")',
    paint: 'fisher_oil', flatten: 0.65, hide: ['mustache'], accTint: [['Red Cap', 0x2b3245]], cap: '#8FE8C8',
    faces: { base: 'blank', talk: 'c_talk', stern: 'c_stern', grin: 'c_grin', shock: 'c_shock', fear: 'c_terror' } },
  fish2: { name: 'fisherman B', av: 'av_crowd_10', role: 'thrower 2: slate knit jumper, black curly hair, full beard (no drawn mouth shows: blank/c_stern only)',
    paint: 'fisher_knit', flatten: 0.65, cap: '#8FE8C8',
    faces: { base: 'c_stern', talk: 'c_stern', shock: 'c_shock', fear: 'c_terror' } },
  guard: { name: 'the guard', av: 'av_crowd_28', role: "the mayor's man who grabs Daniel: charcoal coat, gold buttons, red armband; dark-brown hair",
    paint: 'guard', flatten: 0.65, hairTint: 0x3a2618, cap: '#FFFFFF',
    faces: { base: 'c_stern', pain: 'c_squeeze_open', angry: 'c_angry', shock: 'c_shock' } },
};
export const BT_HAIR_DONORS = [...new Set(Object.values(BT_CAST).filter(c => c.hair).map(c => c.hair.from))];
export const BT_AVATARS = [...new Set(Object.values(BT_CAST).map(c => c.av).concat(BT_HAIR_DONORS))];
const NAMED_CROWD = [...new Set(Object.values(BT_CAST).map(c => c.av))].filter(a => /^av_crowd_/.test(a));

// ------------------------------------------------------------------------------------------------ crowds
// New roles for lib/crowd.js (merge with Object.assign(ROLES, BT_ROLES) once; kinds are crowd.js painters). >= 70% earth.
export const BT_ROLES = {
  bt_oil: { kind: 'coat', label: 'fishing-town oilskin (olive / brown / grey / dark green)', torso: [0x59603a, 0x6a4a2e, 0x5e5e5a, 0x3f4a36], button: 0x2a241e, legs: [0x3a3530, 0x4b4239, 0x2e2c2a] },
  bt_knit: { kind: 'vest', label: 'knit jumper with a cream stripe (tan / olive / plum-grey / brown)', torso: [0x7a6650, 0x4e5236, 0x5a4a5a, 0x6e4a36], band: 0xcfc6b0, sleeves: [0x7a6650, 0x4e5236, 0x5a4a5a, 0x6e4a36], legs: [0x3a3530, 0x4b4239, 0x55493a] },
  bt_apron: { kind: 'apron_brown', label: 'fishmonger apron', apron: 0x5e4028, shirt: [0xb8ad96, 0x6e3a32, 0x6b6a4a, 0x8a7350], legs: [0x3e362e, 0x4a4036] },
  bt_dull: { kind: 'dull', label: 'own clothes, muted (blue -> brown)', sat: 0.4, val: 0.8 },
};
// avatars that pass LOOK_CHARS 5.2 on face and outfit (05 16 36), plus the earth-repaint ones (all roles above repaint);
// never 01 02 03 (outfits), never the 'hair hides eyes' list, never a red cap (38), never the named cast's bodies
const DOCK_AV = ['av_crowd_05', 'av_crowd_16', 'av_crowd_36', 'av_crowd_00', 'av_crowd_14', 'av_crowd_17', 'av_crowd_18', 'av_crowd_23', 'av_crowd_37', 'av_crowd_41'];
export const BT_CROWDS = {
  // the whole town on the dock on Picking Day (lines 17-35, 48-52): oilskins and knits, a few aprons, some kids
  dock: { roles: { bt_oil: 0.34, bt_knit: 0.3, bt_apron: 0.14, bt_dull: 0.22 }, kids: 0.18, avatars: DOCK_AV, exclude: NAMED_CROWD },
  // fishermen hauling nets / on boats (line 5): grown men only
  fishers: { roles: { bt_oil: 0.6, bt_knit: 0.4 }, kids: 0, avatars: ['av_crowd_00', 'av_crowd_18', 'av_crowd_23', 'av_crowd_36', 'av_crowd_15'], exclude: NAMED_CROWD },
};
export const BT_CROWD_AVATARS = [...new Set(Object.values(BT_CROWDS).flatMap(c => c.avatars))];

// makeChar options for a cast id
export function btMakeOpts(id) {
  const c = BT_CAST[id], o = { av: c.av, face: c.faces.base };
  if (c.scale) o.scale = c.scale; if (c.skin) o.skin = c.skin;
  return o;
}

// ------------------------------------------------------------------------------------------------ dressing
const OUT = new Map();
function paintAtlas(D, ch, c, cid) {
  const THREE = D.THREE, inner = ch.g.children[0]; let body = null;
  inner.traverse(n => { if (n.isMesh && /_body$/.test(n.material.name || '')) body = n.material; });
  if (!body || !body.map || !body.map.image) return null;
  const key = cid; if (OUT.has(key)) return OUT.get(key);
  const N = 1024, M = 512, cv = document.createElement('canvas'); cv.width = N; cv.height = M;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(body.map.image, 0, 0, N, M);
  const im = g.getImageData(0, 0, N, M), d = im.data, U = uvMap(THREE, inner, N, M);
  const meta = (D.AVMETA[c.av] || { skin: [0.9, 0.75, 0.6] }), sk = meta.skin.map(x => x * 255);
  const newSkin = c.skin ? rgb(parseInt(c.skin.slice(1), 16)) : sk;
  const fn = c.paint ? P[c.paint] : null, PART = { 1: 'torso', 2: 'arm', 3: 'arm', 4: 'leg', 5: 'leg' };
  const fam = {}, keyOf = (h, s, v) => s < 0.18 ? (v < 0.3 ? 'k' : v < 0.7 ? 'g' : 'w') : 'h' + Math.round(h / 30);
  const isSkinAt = j => Math.max(Math.abs(d[j * 4] - sk[0]), Math.abs(d[j * 4 + 1] - sk[1]), Math.abs(d[j * 4 + 2] - sk[2])) < 28;
  if (c.flatten) for (let j = 0; j < N * M; j += 5) { if (!U.part[j] || isSkinAt(j)) continue; const [h, s, v] = hsv(d[j * 4], d[j * 4 + 1], d[j * 4 + 2]); (fam[keyOf(h, s, v)] ||= []).push(v); }
  const med = {}; for (const k in fam) { fam[k].sort((a, b) => a - b); med[k] = fam[k][Math.floor(fam[k].length * 0.62)]; }
  for (let j = 0; j < N * M; j++) {
    const p = U.part[j]; if (!p) continue;
    const r = d[j * 4], gg = d[j * 4 + 1], b = d[j * 4 + 2], part = PART[p], isSkin = isSkinAt(j);
    const sd = U.side[j], q = { part, y: U.ny[j], x: U.nx[j], front: sd === 1, back: sd === 2, top: sd === 3, bottom: sd === 4, side: sd >= 5,
      left: p === 2 || p === 4, skin: isSkin, c: [r, gg, b] };
    let v = fn ? fn(q) : null, out = null;
    if (v === 'skin' || (v === null && isSkin)) { if (c.skin || v === 'skin') out = isSkin ? [newSkin[0] * r / Math.max(1, sk[0]), newSkin[1] * gg / Math.max(1, sk[1]), newSkin[2] * b / Math.max(1, sk[2])] : newSkin.slice(); }
    else if (v !== null) { out = rgb(v); }                                                     // flat colour (rule 13.1)
    else if (c.flatten) { const [h, s, vv] = hsv(r, gg, b), m = med[keyOf(h, s, vv)]; if (m !== undefined) out = fromHsv(h, s, clamp(m + (vv - m) * (1 - c.flatten))); }
    if (out) { d[j * 4] = clamp(out[0], 0, 255); d[j * 4 + 1] = clamp(out[1], 0, 255); d[j * 4 + 2] = clamp(out[2], 0, 255); }
  }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.6 }); mat.name = body.name; OUT.set(key, mat); return mat;
}
function hueTex(THREE, map, h0, h1, to) {
  const im = map.image, cv = document.createElement('canvas'); cv.width = im.width; cv.height = im.height;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const id = g.getImageData(0, 0, cv.width, cv.height), d = id.data;
  const [th, ts, tv] = hsv(...rgb(parseInt(to.slice(1), 16)));
  for (let i = 0; i < d.length; i += 4) { const [h, s, v] = hsv(d[i], d[i + 1], d[i + 2]); if (s > 0.2 && h >= h0 && h <= h1) { const o = fromHsv(th, ts, clamp(tv * (0.8 + 0.4 * v))); d[i] = o[0]; d[i + 1] = o[1]; d[i + 2] = o[2]; } }
  g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.flipY = map.flipY; t.anisotropy = 4; return t;
}

// D = { THREE, RBX (loaded avatar GLTFs incl. the hair donors), AV_SCALE, AVMETA }. Re-dresses one makeChar'd person in place.
// cid: the cast entry (defaults to ch.id). Safe to call once per character, at install. Returns ch.bt = { hair }.
export function btDress(D, ch, cid = ch.id) {
  const c = BT_CAST[cid]; if (!c) return null; const THREE = D.THREE, inner = ch.g.children[0];
  if (c.paint || c.skin || c.flatten) { const m = paintAtlas(D, ch, c, cid); if (m) inner.traverse(n => { if (n.isMesh && /_body$/.test(n.material.name || '')) n.material = m; }); }
  const lc = s => (s || '').toLowerCase().replace(/[\s_]+/g, ' '); // GLTFLoader turns spaces in node names into _
  inner.traverse(n => {
    if (!n.isMesh || n === ch.P.HeadMesh || !/_acc_/.test(n.material.name || '')) return;
    if ((c.hide || []).some(h => lc(n.name).includes(lc(h)))) { n.visible = false; return; }
    const t = (c.accTint || []).find(a => lc(n.name).includes(lc(a[0])));
    if (t) { n.material = n.material.clone(); n.material.map = null; n.material.color.set(t[1]); }
    const hu = (c.accHue || []).find(a => lc(n.name).includes(lc(a[0])));
    if (hu && n.material.map && n.material.map.image) { n.material = n.material.clone(); n.material.map = hueTex(THREE, n.material.map, hu[1], hu[2], hu[3]); }
    if (c.hairTint && !/glasses/i.test(n.name)) { n.material = n.material.clone(); n.material.color.set(c.hairTint); }
  });
  const out = { hair: null };
  if (c.hair && D.RBX[c.hair.from]) { // a donor's hair accessory: a child of its Head mesh with an identity transform, so it fits any R6 head
    let src = null; D.RBX[c.hair.from].scene.traverse(n => { if (!src && n.isMesh && /Accessory/.test(n.name) && lc(n.name).includes(lc(c.hair.match))) src = n; });
    if (src) { const h = src.clone(true); h.name = ch.id + '_Accessory (hair)'; h.material = src.material.clone(); h.castShadow = h.receiveShadow = true;
      if (c.hair.tint !== undefined) h.material.color.set(c.hair.tint); ch.P.HeadMesh.add(h); out.hair = h; }
    else console.warn('bt_cast: hair donor has no match', c.hair.from, c.hair.match);
  }
  ch.bt = out; return out;
}
