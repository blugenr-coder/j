// gt_cast.js - the cast of video #4 "The Golden Ticket" (docs/gt_cast.md): who is who, outfits, props, face sets, caption colours.
// Pure ES module (no three import; THREE comes in through D like lib/crowd.js).
//
// Story installer usage (scene.js context):
//   import { GT_CAST, GT_CROWDS, GT_PROPS, gtMakeOpts, gtDress } from './lib/gt_cast.js';
//   boot: load RBX[GT_AVATARS...] (crowd avatars are loaded already) and G[gt_*] for GT_PROPS;
//   for (const id of Object.keys(GT_CAST)) { makeChar(id, gtMakeOpts(id)); gtDress({ THREE, G, AV_SCALE, AVMETA }, CH[id]); }
//   crowds: CROWDS.poor = buildCrowd(crowdDeps(), { ...GT_CROWDS.poor, layout }) ...
// The faces are any faces/*.png name (S(id, P, ry, { face, faces: [[word, 'terror']] })); `faces` below is each person's set.
// Caption colours: narration is white; a quoted line takes its speaker's `cap` colour (hard swap, one word).
import { uvMap } from './crowd.js';

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const rgb = h => [(h >> 16) & 255, (h >> 8) & 255, h & 255];
function hsv(r, g, b) { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0;
  if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; }
const isBlue = (r, g, b) => { const [h, s, v] = hsv(r, g, b); return h > 185 && h < 265 && s > 0.22 && v > 0.12; };
const deblue = (r, g, b) => { const L = (0.3 * r + 0.59 * g + 0.11 * b) / 255; return [60 + 90 * L, 50 + 75 * L, 40 + 60 * L]; };

// ------------------------------------------------------------------------------------------------ outfit painters
// q = { part: 'torso' | 'arm' | 'leg', y: 0 (bottom) .. 1 (top) inside the part, x: 0..1 across, front, back, side, top, bottom,
//       c: [r, g, b] original pixel }. Return a hex colour, 'skin' (the person's skin), or null (keep the pixel; blue is still
//       removed where the entry says `deblue`). Shading of the original atlas is kept relative to each part's mean.
const P = {
  // Mia's best dress: dusty-pink dress, white collar, rose sash, puff sleeves, white tights, cherry shoes
  mia(q) {
    if (q.part === 'torso') {
      if (q.front && q.y > 0.84 && Math.abs(q.x - 0.5) < 0.24) return 0xfbf7f0;               // collar
      if (q.y > 0.1 && q.y < 0.19) return 0xc9566e;                                              // sash
      if (q.front && q.y < 0.1 && Math.abs(q.x - 0.5) < 0.42 && ((q.x * 9) | 0) % 2) return 0xe796a8; // pleats
      return 0xf0a3b4;
    }
    if (q.part === 'arm') return q.y > 0.72 ? (q.y > 0.74 ? 0xf0a3b4 : 0xfbf7f0) : 'skin';
    if (q.part === 'leg') return q.y > 0.6 ? (q.y < 0.64 ? 0xfbf7f0 : 0xf0a3b4) : q.y < 0.1 ? 0x8a2433 : 0xf4efe8;
    return null;
  },
  // the doctor: long white coat (lapels open on a grey shirt + gold tie), gold name badge, charcoal trousers, black shoes
  doctor(q) {
    if (q.part === 'torso') {
      const d = Math.abs(q.x - 0.5);
      if (q.front && q.y > 0.45 && d < (q.y - 0.45) * 0.55 + 0.02) return d < 0.045 && q.y < 0.93 ? 0xd8a52c : 0x8d939b; // shirt + tie
      if (q.front && q.x > 0.68 && q.x < 0.86 && q.y > 0.62 && q.y < 0.7) return 0xe2b33c;     // badge
      if (q.front && q.x > 0.14 && q.x < 0.34 && q.y > 0.6 && q.y < 0.63) return 0xc8ccd0;     // pocket edge
      return 0xf7f6f2;
    }
    if (q.part === 'arm') return q.y < 0.09 ? 'skin' : q.y < 0.14 ? 0xe7e6e1 : 0xf7f6f2;
    if (q.part === 'leg') return q.y > 0.55 ? 0xf3f2ee : q.y < 0.08 ? 0x16161a : 0x34353b; // coat tails, trousers, shoes
    return null;
  },
  // the pale girl: white nightgown (mostly under the blanket), white socks
  pale(q) {
    if (q.part === 'torso') return q.front && q.y > 0.86 && Math.abs(q.x - 0.5) < 0.2 ? 0xe9e2f2 : 0xf6f4f8;
    if (q.part === 'arm') return q.y > 0.35 ? 0xf6f4f8 : 'skin';
    if (q.part === 'leg') return q.y > 0.45 ? 0xf6f4f8 : q.y < 0.1 ? 0xdcd6e4 : 'skin';
    return null;
  },
  // her mom: champagne dress, gold belt and neckline, short sleeves with gold bracelets, gold heels
  richmom(q) {
    if (q.part === 'torso') {
      if (q.y > 0.1 && q.y < 0.17) return 0xd9a531;
      if (q.front && q.y > 0.88 && Math.abs(q.x - 0.5) < 0.26) return 0xe6bb4a;
      return 0xf2e4c4;
    }
    if (q.part === 'arm') return q.y > 0.7 ? 0xf2e4c4 : q.y > 0.18 && q.y < 0.25 ? 0xe2b23c : 'skin';
    if (q.part === 'leg') return q.y > 0.32 ? 0xf2e4c4 : q.y < 0.08 ? 0xd9a531 : 'skin';
    return null;
  },
  // the nurse: white uniform with gold piping, white trousers, white shoes
  nurse(q) {
    if (q.part === 'torso') {
      const d = Math.abs(q.x - 0.5);
      if (q.front && q.y > 0.72 && Math.abs(d - (q.y - 0.72) * 0.9) < 0.025) return 0xd9a531; // V-neck piping
      if (q.front && q.y > 0.72 && d < (q.y - 0.72) * 0.9) return 'skin';
      if (q.front && q.x > 0.66 && q.x < 0.82 && q.y > 0.55 && q.y < 0.62) return 0xe2b33c;   // name pin
      return 0xf4f5f2;
    }
    if (q.part === 'arm') return q.y > 0.68 ? (q.y < 0.72 ? 0xd9a531 : 0xf4f5f2) : 'skin';
    if (q.part === 'leg') return q.y < 0.08 ? 0xe6e6e2 : 0xeeefeb;
    return null;
  },
  // the guards (rich side): black uniform, gold buttons, gold cuffs and belt, black boots
  guard(q) {
    if (q.part === 'torso') {
      if (q.y > 0.06 && q.y < 0.13) return q.front && Math.abs(q.x - 0.5) < 0.07 ? 0xf0c860 : 0x6a5420; // belt + buckle
      if (q.front && Math.abs(q.x - 0.5) < 0.04 && [0.35, 0.55, 0.75].some(v => Math.abs(q.y - v) < 0.03)) return 0xe2b23c;
      if (q.front && q.y > 0.88 && Math.abs(q.x - 0.5) < 0.22) return 0x2c2c33;                // collar
      if (q.top && Math.abs(q.x - 0.5) > 0.3) return 0xd9a531;                                  // epaulettes
      return 0x1c1c21;
    }
    if (q.part === 'arm') return q.y < 0.08 ? 'skin' : q.y < 0.14 ? 0xd9a531 : (q.top ? 0xd9a531 : 0x1c1c21);
    if (q.part === 'leg') return q.y < 0.18 ? 0x0e0e10 : 0x202026;
    return null;
  },
};

// ------------------------------------------------------------------------------------------------ the cast
// av: the avatar file (assets/rbx/<av>.glb); scale: extra height on top of the avatar's meta height (makeChar's o.scale);
// skin: override (hex string); paint: a painter above (null = own clothes); deblue: repaint blue cloth brown;
// props: [prop, joint, { col: { Material: hex } }]; hideAcc: 'hair' (accessories above the brow) | 'all'; cap: caption colour.
export const GT_CAST = {
  dan: { name: 'Daniel', av: 'av2_daniel', role: 'narrator, 12, big brother: glasses, the BLUE hoodie (the most saturated thing in frame)',
    paint: null, props: [], cap: '#7CCBFF',
    faces: { base: 'neutral', talk: 'talk', fear: 'terror', shock: 'shock', sad: 'sad', worried: 'worried', happy: 'happy', grin: 'grin', determined: 'c_brave', cry: 'cry' } },
  mia: { name: 'Mia', av: 'av2_sophie', role: 'little sister, 8: best dress (dusty pink, white collar, rose sash), little bag', scale: 0.97,
    paint: 'mia', props: [['gt_kid_bag', 'Torso', { col: { BagBody: 0xf1dfae, BagFlap: 0xc9566e } }]], cap: '#FF92C8',
    faces: { base: 'happy', talk: 'talk', fear: 'terror', shock: 'shock', sad: 'cry', cry: 'c_cry', worried: 'worried', happy: 'grin', asleep: 'sleep' } },
  mom: { name: 'Mom', av: 'av2_mom', role: 'poor-side mom: lilac hoodie, jeans repainted worn brown', deblue: 'legs', props: [], cap: '#FFB27A',
    faces: { base: 'neutral', talk: 'talk', fear: 'worried', shock: 'shock', sad: 'sad', cry: 'cry', worried: 'worried', happy: 'happy' } },
  doctor: { name: 'the doctor', av: 'av_crowd_26', role: 'tall, calm, neat brown hair, round glasses, long white coat, GOLD stethoscope, gold tie + badge', scale: 1.15,
    paint: 'doctor', flat: true, props: [['gt_stethoscope', 'Torso']], cap: '#FFC93C',
    faces: { base: 'happy', talk: 'talk', calm: 'happy', evil: 'evil', listen: 'blank', shout: 'c_angry_open', shock: 'shock' } },
  pale: { name: 'the pale girl', av: 'av_crowd_21', role: 'rich girl, ~9: paper-white skin, platinum buns, nightgown, wrapped in a cream blanket',
    scale: 0.92, skin: '#f3eeee', paint: 'pale', props: [['gt_blanket', 'Torso']], hair: 0xfff4dc, cap: '#DCE8FF',
    faces: { base: 'blank', point: 'blank', sad: 'sad', asleep: 'sleep', shock: 'shock', worried: 'worried' } },
  richmom: { name: "the pale girl's mom", av: 'av_crowd_05', role: 'rich mom: blonde, sunglasses up on her hair, champagne dress, gold belt + bracelets, pearls with a green gem',
    paint: 'richmom', props: [['gt_necklace', 'Torso']], cap: '#C8A8FF',
    faces: { base: 'neutral', talk: 'talk', smile: 'happy', smug: 'evil', shock: 'shock', fear: 'terror' } },
  nurse: { name: 'the nurse', av: 'av_crowd_02', role: 'white uniform with gold piping, nurse cap; gives Mia the juice box', paint: 'nurse',
    flat: true, props: [['gt_nurse_cap', 'Head']], cap: '#8FE8C8',
    faces: { base: 'happy', talk: 'talk', smile: 'happy', shock: 'shock', evil: 'evil' } },
  guard1: { name: 'the gate guard', av: 'av_crowd_04', role: 'gate guard (speaks "Ticket kids only"): black + gold uniform, peaked cap, moustache', scale: 1.04,
    paint: 'guard', props: [['gt_guard_cap', 'Head']], hideAcc: 'hair', cap: '#FF6B5E',
    faces: { base: 'blank', talk: 'c_talk', shout: 'c_angry_open', angry: 'c_angry', shock: 'shock' } },
  guard2: { name: 'the hospital guard', av: 'av_crowd_45', role: 'second guard: same uniform, beard', scale: 1.02,
    paint: 'guard', props: [['gt_guard_cap', 'Head']], hideAcc: 'hair', cap: '#FF6B5E',
    faces: { base: 'blank', talk: 'c_talk', shout: 'c_angry_open', angry: 'c_angry', shock: 'shock' } },
};
export const GT_PROPS = ['gt_stethoscope', 'gt_necklace', 'gt_kid_bag', 'gt_blanket', 'gt_guard_cap', 'gt_nurse_cap', 'gt_headband'];
export const GT_AVATARS = [...new Set(Object.values(GT_CAST).map(c => c.av))];
const NAMED_CROWD = GT_AVATARS.filter(a => /^av_crowd_/.test(a));

// crowds (lib/crowd.js buildCrowd options; add layout / ground in the shot installer)
export const GT_CROWDS = {
  // poor side: shabby, faded, never blue; kids line up at the gate on ticket day
  poor: { roles: { poor_dull: 0.45, poor_coat: 0.3, poor_apron: 0.25 }, kids: 0.35, exclude: NAMED_CROWD },
  // the kids' line at the gate (all kids)
  line: { roles: { poor_dull: 0.6, poor_apron: 0.4 }, kids: 1, exclude: NAMED_CROWD },
  // rich side: old people only (grey / white / blonde hair), cream / pastel / gold, jogging; never kids
  rich: { roles: { rich_coat: 0.55, rich_jog: 0.45 }, kids: 0,
    avatars: ['av_crowd_06', 'av_crowd_15', 'av_crowd_20', 'av_crowd_29', 'av_crowd_06', 'av_crowd_15', 'av_crowd_20', 'av_crowd_29', 'av_crowd_39', 'av_crowd_28'],
    headband: 'rich_jog' }, // rich_jog people wear gt_headband (gtCrowdProps)
};

// makeChar options for a cast id
export function gtMakeOpts(id) {
  const c = GT_CAST[id], o = { av: c.av, face: c.faces.base };
  if (c.scale) o.scale = c.scale; if (c.skin) o.skin = c.skin;
  return o;
}

// ------------------------------------------------------------------------------------------------ dressing
const OUT = new Map();
function paintAtlas(D, ch, c) {
  const THREE = D.THREE, inner = ch.g.children[0]; let body = null;
  inner.traverse(n => { if (n.isMesh && /_body$/.test(n.material.name || '')) body = n.material; });
  if (!body || !body.map || !body.map.image) return null;
  const key = c.av + '|' + id(c); if (OUT.has(key)) return OUT.get(key);
  const N = 1024, M = 512, cv = document.createElement('canvas'); cv.width = N; cv.height = M;
  const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(body.map.image, 0, 0, N, M);
  const im = g.getImageData(0, 0, N, M), d = im.data, U = uvMap(THREE, inner, N, M);
  const meta = (D.AVMETA[c.av] || { skin: [0.9, 0.75, 0.6] }), sk = meta.skin.map(x => x * 255);
  const newSkin = c.skin ? rgb(parseInt(c.skin.slice(1), 16)) : sk;
  const fn = c.paint ? P[c.paint] : null, PART = { 1: 'torso', 2: 'arm', 3: 'arm', 4: 'leg', 5: 'leg' };
  const lsum = [0, 0, 0, 0, 0, 0], ln = [0, 0, 0, 0, 0, 0];
  for (let j = 0; j < N * M; j++) { const p = U.part[j]; if (!p) continue; lsum[p] += 0.3 * d[j * 4] + 0.59 * d[j * 4 + 1] + 0.11 * d[j * 4 + 2]; ln[p]++; }
  for (let j = 0; j < N * M; j++) {
    const p = U.part[j]; if (!p) continue;
    const r = d[j * 4], gg = d[j * 4 + 1], b = d[j * 4 + 2], part = PART[p];
    const isSkin = Math.max(Math.abs(r - sk[0]), Math.abs(gg - sk[1]), Math.abs(b - sk[2])) < 28;
    const L = 0.3 * r + 0.59 * gg + 0.11 * b, Lm = lsum[p] / Math.max(1, ln[p]), k = c.flat ? clamp(0.97 + 0.12 * (L - Lm) / 255, 0.9, 1.03) : clamp(0.92 + 0.4 * (L - Lm) / 255, 0.74, 1.08);
    const sd = U.side[j], q = { part, y: U.ny[j], x: U.nx[j], front: sd === 1, back: sd === 2, top: sd === 3, bottom: sd === 4, side: sd >= 5, c: [r, gg, b] };
    let v = fn ? fn(q) : null, out = null;
    if (v === 'skin' || (v === null && isSkin)) { if (c.skin || v === 'skin') out = isSkin ? [newSkin[0] * r / sk[0], newSkin[1] * gg / Math.max(1, sk[1]), newSkin[2] * b / Math.max(1, sk[2])] : newSkin.map(x => x * k); }
    else if (v !== null) { const cc = rgb(v); out = [cc[0] * k, cc[1] * k, cc[2] * k]; }
    else if (c.deblue && (c.deblue === 'all' || c.deblue === part + 's') && isBlue(r, gg, b)) out = deblue(r, gg, b);
    if (out) { d[j * 4] = clamp(out[0], 0, 255); d[j * 4 + 1] = clamp(out[1], 0, 255); d[j * 4 + 2] = clamp(out[2], 0, 255); }
  }
  g.putImageData(im, 0, 0);
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.flipY = false; tex.anisotropy = 4;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.75 }); mat.name = body.name; OUT.set(key, mat); return mat;
}
const id = c => (c.paint || '-') + (c.skin || '') + (c.deblue || '') + (c.flat ? 'f' : '');

// D = { THREE, G (loaded GLTFs incl. gt_*), AV_SCALE, AVMETA }. Re-dresses one makeChar'd person in place; returns ch.gt
// ({ props: { gt_x: Object3D } }). Safe to call once per character, at install.
export function gtDress(D, ch, cid = ch.id) {
  const c = GT_CAST[cid]; if (!c) return null; const THREE = D.THREE, inner = ch.g.children[0];
  const out = { props: {} };
  if (c.paint || c.skin || c.deblue) { const m = paintAtlas(D, ch, c); if (m) inner.traverse(n => { if (n.isMesh && /_body$/.test(n.material.name || '')) n.material = m; }); }
  // accessories: tint (pale girl's platinum hair) or hide (guards under their caps)
  const head = ch.P.HeadMesh; head.updateWorldMatrix(true, false);
  const hb = new THREE.Box3().setFromObject(head), hTop = hb.max.y, hMid = (hb.min.y + hb.max.y) / 2;
  inner.traverse(n => {
    if (!n.isMesh || !/_acc_/.test(n.material.name || '')) return;
    if (c.hair) { n.material = n.material.clone(); n.material.color.set(c.hair); }
    if (c.hideAcc) {
      const b = new THREE.Box3().setFromObject(n), sz = b.getSize(new THREE.Vector3());
      const glasses = sz.y < (hb.max.y - hb.min.y) * 0.45 && b.max.y < hTop && b.min.y > hMid - (hb.max.y - hb.min.y) * 0.25;
      const hair = b.max.y > hTop - (hb.max.y - hb.min.y) * 0.08;
      if ((c.hideAcc === 'hair' && hair) || (c.hideAcc === 'glasses' && glasses) || c.hideAcc === 'all') n.visible = false;
    }
  });
  for (const [name, joint, po = {}] of c.props || []) {
    if (!D.G[name]) { console.warn('gt_cast: prop not loaded', name); continue; }
    const p = D.G[name].scene.clone(true);
    p.traverse(n => { if (!n.isMesh) return; n.castShadow = true; n.receiveShadow = true; n.material = n.material.clone();
      const col = po.col && po.col[n.material.name]; if (col !== undefined) n.material.color.set(col); });
    p.scale.setScalar(1 / D.AV_SCALE); p.rotation.y = Math.PI; ch.P[joint].add(p); out.props[name] = p;
  }
  ch.gt = out; return out;
}

// headbands on a rich crowd (after buildCrowd): every person whose role is GT_CROWDS.rich.headband gets one
export function gtCrowdProps(D, C, role = 'rich_jog') {
  if (!D.G.gt_headband) return;
  for (const pp of C.people) if (pp.role === role) {
    const p = D.G.gt_headband.scene.clone(true); p.scale.setScalar(1 / D.AV_SCALE); p.rotation.y = Math.PI; pp.P.Head.add(p);
  }
}
