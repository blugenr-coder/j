// faces.js: face timelines keyed to narration words, talking (mouth flaps / face cycling / one face swap), one gesture per
// spoken line, and blinks. Pure functions of time: no THREE, no scene state. The integrator passes in the line's words
// (absolute seconds, { w, s, e } from timing.json), the shot start, a per-character seed and the shot's face spec, and applies
// the result with the scene's own ch.setFace(), ch.faceVar() and an additive joint rotation (addRot in lifePass).
//
// Measured in the references (docs/REFERENCE_V2.md section 3.3, refv/v1..v4):
//  - a face swap lands ON the beat word, in 1 frame, no tween (all 4);
//  - v4 talking: the mouth decal swaps closed <-> open about 5 times a second while the line plays; a state is held 4-7 frames at
//    30 fps (v4 23.2-24.3 s, measured frame by frame), and there are 2 open shapes (wide, narrow); the body stays still, one
//    gesture per line;
//  - v3 talking: the face cycles closed smile -> open grin -> O at 3-4 swaps a second (152.1-153.5 s);
//  - v1 talking: one face swap + one arm gesture per line, no flaps.

// ---------- face names ----------
// every PNG in faces/ (the integrator loads each as FACE_PNG['f_' + name]); the NEW ones were drawn for this module
export const FACE_FILES_OLD = ['neutral', 'blank', 'terror', 'sad', 'sleep', 'evil', 'worried', 'grin', 'happy', 'talk', 'shock', 'c_angry', 'c_cry', 'c_grin', 'c_happy', 'c_neutral', 'c_sad', 'c_shock', 'c_smug', 'c_sus', 'c_talk', 'c_worried'];
export const FACE_FILES_NEW = ['c_scream', 'c_gasp', 'c_terror', 'c_wail', 'c_cry_smile', 'c_brave', 'c_talk_open', 'c_sad_open', 'c_angry_open', 'c_worried_open', 'c_tears', 'scream', 'cry'];
// video #5 (LOOK_CHARS.md section 4): the 9 pass-2 names and the 44 `dn_` copies (Daniel's round glasses drawn on)
export const FACE_FILES_LOOK = ['c_joy', 'c_stern', 'c_furious', 'c_bored', 'c_closed', 'c_dazed', 'c_squeeze', 'c_squeeze_open', 'c_terror_cry'];
export const FACE_FILES_DN = FACE_FILES_OLD.concat(FACE_FILES_NEW, FACE_FILES_LOOK).map(f => 'dn_' + f).concat(['dn_blank']).filter((f, i, a) => a.indexOf(f) === i && f !== 'dn_c_blank');
export const FACE_FILES_V5 = FACE_FILES_LOOK.concat(FACE_FILES_DN);
export const FACE_FILES = FACE_FILES_OLD.concat(FACE_FILES_NEW, FACE_FILES_V5);
// the scene's legacy keys (they go through each character's cast face plan, fmap): kept as they are
const LEGACY = new Set(['normal', 'blank', 'scared', 'sad', 'closed', 'smile', 'worried', 'grin', 'happy', 'talk', 'shock']);
// a short name in a shot spec -> a scene face key: 'c_cry' / 'terror' -> 'f_c_cry' / 'f_terror'; 'f_...' and legacy keys unchanged
export function faceKey(name) {
  if (!name) return name; if (name.startsWith('f_') || LEGACY.has(name) || name.includes('#')) return name;
  return 'f_' + name;
}
// expressions by meaning, for shot authors (c_ = the classic Roblox dot-eye family the references use)
export const EXPR = {
  calm: 'f_c_neutral', smile: 'f_c_neutral', happy: 'f_c_happy', grin: 'f_c_grin', joy: 'f_c_happy', smug: 'f_c_smug', sus: 'f_c_sus',
  sad: 'f_c_sad', tears: 'f_c_tears', cry: 'f_c_cry', wail: 'f_c_wail', crysmile: 'f_c_cry_smile', worried: 'f_c_worried', angry: 'f_c_angry',
  shock: 'f_c_gasp', gasp: 'f_c_gasp', surprise: 'f_c_shock', scream: 'f_c_scream', terror: 'f_c_terror', brave: 'f_c_brave', talk: 'f_c_talk',
};
// mouth pairs for flapping: face -> [closed, open]. A face not listed flaps with its own auto '#m' variant (scene faceVar).
export const MOUTH = {
  f_c_neutral: ['f_c_neutral', 'f_c_talk_open'], f_c_talk: ['f_c_talk', 'f_c_talk_open'], f_c_talk_open: ['f_c_neutral', 'f_c_talk_open'],
  f_c_happy: ['f_c_neutral', 'f_c_happy'], f_c_grin: ['f_c_grin', 'f_c_happy'], f_c_smug: ['f_c_smug', 'f_c_talk_open'], f_c_sus: ['f_c_sus', 'f_c_talk_open'],
  f_c_sad: ['f_c_sad', 'f_c_sad_open'], f_c_sad_open: ['f_c_sad', 'f_c_sad_open'],
  f_c_cry: ['f_c_cry', 'f_c_wail'], f_c_wail: ['f_c_cry', 'f_c_wail'], f_c_tears: ['f_c_tears', 'f_c_wail'],
  f_c_angry: ['f_c_angry', 'f_c_angry_open'], f_c_angry_open: ['f_c_angry', 'f_c_angry_open'], f_c_brave: ['f_c_brave', 'f_c_angry_open'],
  f_c_worried: ['f_c_worried', 'f_c_worried_open'], f_c_worried_open: ['f_c_worried', 'f_c_worried_open'],
  f_c_shock: ['f_c_shock', 'f_c_gasp'], f_c_gasp: ['f_c_shock', 'f_c_gasp'], f_c_scream: ['f_c_gasp', 'f_c_scream'], f_c_terror: ['f_c_terror', 'f_c_scream'],
  f_terror: ['f_terror', 'f_scream'], f_scream: ['f_terror', 'f_scream'], f_sad: ['f_sad', 'f_cry'], f_cry: ['f_sad', 'f_cry'],
  f_neutral: ['f_neutral', 'f_talk'], f_happy: ['f_happy', 'f_grin'], f_grin: ['f_happy', 'f_grin'], f_talk: ['f_neutral', 'f_talk'],
  // video #5 (LOOK_CHARS.md 4.1 talking pairs)
  f_c_stern: ['f_c_stern', 'f_c_angry_open'], f_c_furious: ['f_c_furious', 'f_c_angry_open'], f_c_joy: ['f_happy', 'f_grin'],
  f_c_squeeze: ['f_c_squeeze', 'f_c_squeeze_open'], f_c_squeeze_open: ['f_c_squeeze', 'f_c_squeeze_open'], f_c_bored: ['f_c_bored', 'f_c_talk_open'],
  f_blank: ['f_c_talk', 'f_c_talk_open'], f_worried: ['f_c_worried', 'f_c_worried_open'], f_c_terror_cry: ['f_c_terror_cry', 'f_c_terror_cry'],
};
// Daniel's glasses set: every pair above, with the `dn_` prefix on both faces (the dn_ files exist for every name in FACE_FILES_DN)
for (const [k, [a, b]] of Object.entries(MOUTH)) { const d = x => x.replace(/^f_/, 'f_dn_');
  if (FACE_FILES_DN.includes(k.slice(2).replace(/^/, 'dn_')) && FACE_FILES_DN.includes(a.slice(2).replace(/^/, 'dn_')) && FACE_FILES_DN.includes(b.slice(2).replace(/^/, 'dn_'))) MOUTH[d(k)] = [d(a), d(b)]; }

// ---------- small pure helpers (copies of scene.js's) ----------
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export function hash(a, b) { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); }
function spr(x, f = 6, z = 0.45) {
  if (x <= 0) return 0; const w = 2 * PI * f, wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * x) * (Math.cos(wd * x) + z * w / wd * Math.sin(wd * x));
}
// FIX_PLAN B6: gestures are TWEENS (quadOut in over 0.2 s, held for the whole line, out over 0.2 s): no spring, no dip
const tw = (t, t0, d) => (t <= t0 ? 0 : t >= t0 + d ? 1 : 1 - (1 - (t - t0) / d) ** 2);
void spr;
export const norm = w => w.toLowerCase().replace(/[^a-z0-9']/g, '');

// ---------- words ----------
// absolute onset of a word spec in a line: 'broke' (first), 'broke#1' (second), { w: 'broke', n: 1, d: -0.03 } (offset s),
// a number = shot-local seconds (returned as absolute). null if the word is not in the line.
export function wordAt(words, at, s0 = 0) {
  if (typeof at === 'number') return s0 + at;
  let w = at, n = 0, d = 0;
  if (typeof at === 'object') { w = at.w; n = at.n || 0; d = at.d || 0; if (at.t !== undefined) return s0 + at.t; }
  if (typeof w === 'string' && w.includes('#')) { const [a, b] = w.split('#'); w = a; n = +b; }
  const key = norm(w);
  for (const o of words) if (norm(o.w) === key && n-- === 0) return o.s + d;
  return null;
}
// which words of a line are inside quote marks (true per word); a line without quotes counts every word as spoken
export function quoteFlags(words) {
  if (!words.some(w => /["“”]/.test(w.w))) return words.map(() => true);
  let inq = false;
  return words.map(w => { const n = (w.w.match(/["“”]/g) || []).length, open = /^["“]/.test(w.w), r = inq || open; if (n % 2) inq = !inq; return r; });
}
// the quoted stretches of a line: [{ s, e, j0, j1 }] (absolute seconds, word indices)
export function stretches(words, flags = quoteFlags(words)) {
  const out = [];
  words.forEach((w, j) => { if (!flags[j]) return; const L = out[out.length - 1]; if (L && j === L.j1 + 1) { L.e = w.e; L.j1 = j; } else out.push({ s: w.s, e: w.e, j0: j, j1: j }); });
  return out;
}
// the stretches character `id` speaks. who: the scene's SPK entry for the line (an id, or one id per quoted stretch, the last one
// repeating), or an explicit list of stretch indices for this character ({ idx: [0, 2] })
export function spansFor(id, words, who) {
  const S = stretches(words); if (!who) return [];
  if (who.idx) return who.idx.map(k => S[k]).filter(Boolean);
  return S.filter((_, k) => (Array.isArray(who) ? who[Math.min(k, who.length - 1)] : who) === id);
}
// a stretch split into phrases at gaps (pauses between words) longer than `gap`: the mouth shuts in a pause
function phrases(words, sp, gap = 0.16) {
  const out = []; let cur = null;
  for (let j = sp.j0; j <= sp.j1; j++) { const w = words[j], e = Math.max(w.e, w.s + 0.12);
    if (cur && w.s - cur.e <= gap) cur.e = e; else out.push(cur = { s: w.s, e }); }
  return out;
}

// ---------- the face timeline ----------
// list: [[at, face], [at, face, until], ...] in shot order. at / until: word specs (see wordAt) or shot-local seconds.
// An entry with `until` reverts to the face before it at that word. Options per entry as a 4th element: { x: true } = a blink
// across the switch (a double-take, 3 frames). Returns { face, x } where x = this frame is the switch blink.
export function timelineFace(T, base, list, words, s0 = 0) {
  let face = faceKey(base), x = false;
  for (const it of list || []) {
    const [at, f, until, o] = it, t0 = wordAt(words, at, s0); if (t0 === null || T < t0) continue;
    const t1 = until === undefined || until === null ? null : wordAt(words, until, s0);
    if (t1 !== null && T >= t1) continue;
    face = faceKey(f); x = !!(o && o.x) && T < t0 + 0.09;
  }
  return { face, x };
}

// ---------- blinks ----------
// eyes shut now? one blink every min..max seconds (irregular, per seed), dur long (3 frames), sometimes a double blink
export function blinkShut(T, seed = 0, o = {}) {
  const mn = o.min ?? 3, mx = o.max ?? 5, dur = o.dur ?? 0.1, P = (mn + mx) / 2, a = (mx - mn) / 2;
  const off = hash(seed, 41) * P, x = T + off, n = Math.floor(x / P);
  for (const k of [n - 1, n, n + 1]) {
    const tb = k * P + (hash(k, seed + 42) - 0.5) * a, dt = x - tb;
    if (dt >= 0 && dt < dur) return true;
    if (hash(k, seed + 43) < (o.dbl ?? 0.2) && dt >= dur + 0.12 && dt < 2 * dur + 0.12) return true;
  }
  return false;
}

// ---------- talking ----------
// mouth state sequence inside a phrase: states alternate open / closed, each held (1 / rate) x 0.7..1.3 (4-7 frames at the
// default 5 swaps a second); the first state is open. Returns { open, k } (k = state index) or null outside the phrase.
function flapState(T, ph, rate, seed) {
  if (T < ph.s || T >= ph.e) return null;
  let t = ph.s, k = 0;
  while (k < 400) { const d = (0.7 + 0.6 * hash(k + ph.s * 13.7, seed + 7)) / rate; if (T < t + d) break; t += d; k++; }
  return { open: k % 2 === 0, k };
}
// the v3 cycle: a new face every (1 / rate) x 0.8..1.2 s, never the same twice in a row (v3 152.1-153.5 s: 4-6 swaps a second)
function cycleFace(T, sp, list, rate, seed) {
  let t = sp.s, k = 0, i = 1 % list.length; // the line opens on an open face
  while (k < 400) { const d = (0.8 + 0.4 * hash(k, seed + 17)) / rate; if (T < t + d) break; t += d; k++; i = (i + 1 + Math.floor(hash(k, seed + 19) * (list.length - 1))) % list.length; }
  return list[i];
}
// the gesture kinds: additive rotations [joint, x, y, z] at full weight (the scene's joint frames: Head x < 0 nods down,
// Arm x > 0 raises the arm forward, ArmR z > 0 / ArmL z < 0 swing it out sideways)
const GEST = {
  // (front-on, an arm raised straight forward foreshortens to nothing: the beats also swing the arm out so they read in a MED)
  beat: [['ArmR', 1.05, 0, 0.45], ['Torso', -0.03, 0.08, 0], ['Head', -0.07, 0, 0]],
  beatL: [['ArmL', 1.0, 0, -0.45], ['Torso', -0.03, -0.08, 0], ['Head', -0.07, 0, 0]],
  open: [['ArmL', 0.75, 0, -0.6], ['ArmR', 0.75, 0, 0.6], ['Torso', -0.04, 0, 0], ['Head', 0.06, 0, 0]],
  raise: [['ArmR', 1.35, 0, 0.9], ['Torso', 0, 0, 0.04], ['Head', 0.05, 0, -0.06]], // a hand up (to ask, to call out)
  point: [['ArmR', 1.5, 0, 0.05], ['Torso', 0, -0.1, 0], ['Head', -0.04, -0.08, 0]],
  fist: [['ArmR', 1.25, 0, 0.12], ['Torso', -0.05, 0.05, 0], ['Head', -0.1, 0, 0]],
  shrug: [['ArmL', 0.35, 0, -0.38], ['ArmR', 0.35, 0, 0.38], ['Head', 0, 0, 0.14], ['Torso', 0.03, 0, 0]],
  nod: [['Head', -0.2, 0, 0], ['Torso', -0.03, 0, 0]],
  up: [['ArmL', 0.3, 0, -2.3], ['ArmR', 0.3, 0, 2.3], ['Head', 0.12, 0, 0], ['Torso', 0.05, 0, 0]], // both arms up ("We did it!")
};
export const GESTURES = Object.keys(GEST);
const AUTO = ['beat', 'open', 'beatL', 'raise', 'beat', 'shrug'];
// rotations for one gesture at weight w (0..~1.2, springy). busy = { R, L }: an arm already doing something is left alone
export function gestureRots(kind, w, busy = {}, dt = 0) {
  if (!w) return [];
  let k = kind;
  if ((k === 'beat' || k === 'point' || k === 'fist' || k === 'raise') && busy.R) k = busy.L ? 'nod' : 'beatL';
  else if (k === 'beatL' && busy.L) k = busy.R ? 'nod' : 'beat';
  else if ((k === 'open' || k === 'shrug' || k === 'up') && (busy.R || busy.L)) k = 'nod';
  const out = GEST[k].map(([j, x, y, z]) => [j, x * w, y * w, z * w]);
  void dt; return out; // (the old fist shake is gone: one held pose per line)
}

// ---------- the whole thing, per character per frame ----------
// T: absolute seconds. ctx: { words (the line's words), s0 (shot start, absolute), seed (ch.hs), base (the shot's face key),
//   spans (this character's quoted stretches, from spansFor), busy: { R, L } }
// spec (from the shot): {
//   faces: [[at, face, until?, { x }], ...]   the face timeline keyed to words (short names: 'c_cry', 'terror', 'f_...', legacy)
//   say: true | { mode: 'flap' | 'cycle' | 'swap', rate, open, closed, cycle: [faces], face, gesture: kind | false | [kinds per
//         line], gAt: word spec for the gesture, gw: gesture weight, hold, nods: true }
//   blink: true (default) | false | { min, max, dur, dbl }
// }
// Returns { face, v, talking, open, rots }: face = key for ch.setFace, v = null | 'b' (blink) | 'm' (auto open-mouth variant)
// for ch.faceVar, rots = additive joint rotations [[joint, x, y, z], ...] (the gesture and phrase nods).
export function faceFrame(T, ctx, spec = {}) {
  const words = ctx.words || [], s0 = ctx.s0 || 0, seed = ctx.seed || 0, spans = ctx.spans || [];
  const tl = timelineFace(T, ctx.base || 'normal', spec.faces, words, s0);
  let face = tl.face, v = tl.x ? 'b' : null, talking = false, open = false; const rots = [];
  const say = spec.say === true ? {} : spec.say;
  if (say && spans.length) {
    const mode = say.mode || 'flap';
    for (let li = 0; li < spans.length; li++) {
      const sp = spans[li];
      // one gesture per line, on its first word (or say.gAt): tweened in over 0.2 s, HELD for the whole line, out over 0.2 s
      const gk = Array.isArray(say.gesture) ? say.gesture[li % say.gesture.length] : say.gesture;
      if (gk !== false && gk !== null) {
        let tg = sp.s; if (say.gAt) { const a = wordAt(words, say.gAt, s0); if (a !== null && a >= sp.s - 0.05 && a <= sp.e) tg = a; }
        const dt = T - tg, hold = say.hold ?? Math.max(0.3, sp.e - tg + 0.15); // held until the line ends (v4: one held pose)
        if (dt > -0.1 && dt < hold + 0.2) {
          const w = tw(dt, -0.1, 0.2) * (1 - tw(dt, hold, 0.2)) * (say.gw ?? 1);
          rots.push(...gestureRots(gk || AUTO[Math.floor(hash(li + 3, seed + 5) * AUTO.length)], w, ctx.busy, dt));
        }
      }
      if (T < sp.s - 0.02 || T >= sp.e + 0.04) continue;
      talking = true;
      if (mode === 'swap') { face = faceKey(say.face || face); continue; } // v1: one face for the line, no flaps
      if (mode === 'cycle') { // v3: closed smile -> open grin -> O ...
        const [c0, o0] = MOUTH[face] || [face, face + '#m'];
        const list = (say.cycle || [c0, o0, 'f_c_gasp']).map(faceKey);
        const f = cycleFace(T, sp, list, say.rate || 4.5, seed); if (f.endsWith('#m')) { face = f.slice(0, -2); v = 'm'; } else face = f;
        open = f !== c0; continue;
      }
      // v4 flap: closed <-> open (the MOUTH pair, else the auto '#m' variant); say.two = every other open state uses the
      // closed face's auto '#m' (a second, narrower open shape, as in v4)
      const pr = MOUTH[face], closed = faceKey(say.closed) || (pr ? pr[0] : face), openF = faceKey(say.open) || (pr ? pr[1] : null);
      for (const ph of phrases(words, sp)) {
        const st = flapState(T, ph, say.rate || 5, seed); if (!st) continue;
        open = st.open;
        if (!open) face = closed;
        else if (openF && !(say.two && st.k % 4 === 2)) face = openF;
        else { face = closed; v = 'm'; }
        if (say.nods) { const dp = T - ph.s; rots.push(['Head', dp < 0.2 ? -0.05 : 0, 0, 0]); } // opt-in: a 1-frame dip per phrase
      }
    }
  }
  // blinks: not on an open-mouth frame of a flap that uses the auto variant, not over the switch blink
  const bl = spec.blink === undefined ? true : spec.blink;
  if (bl && !v && blinkShut(T, seed, bl === true ? {} : bl)) v = 'b';
  return { face, v, talking, open, rots };
}
