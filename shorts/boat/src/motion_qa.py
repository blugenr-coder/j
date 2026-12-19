#!/usr/bin/env python3
"""motion_qa.py - measure a Short the same way the 4 reference videos were measured.

Reproduces the method of refv/diagnosis.md (work_diag/scripts/measure.py, shots.py, look.py, audio.py),
in one tool, and grades the result against the targets in docs/REFERENCE_V2.md.

Pipeline (identical for every video, ours or a reference):
  1. ffmpeg -> 270x480 @ 30 fps (bicubic), rows 50..440 kept (the reference player UI band is cropped
     from ALL videos for fairness; --nocrop to disable).
  2. per frame: luma / dark / warm / R-B / saturation / highly-saturated / orange / edge density, an HSV
     histogram (for cuts), and LK feature tracking + RANSAC similarity fit (zoom, pan, tilt, roll).
     "locmag" = 90th percentile of the tracking error left after removing the camera fit (px at 270 wide).
  3. cuts: Bhattacharyya hist distance > 0.45, or > 0.25 with tracking collapse (<40 inliers) and MAD > 12;
     cuts within 3 frames merged.
  4. per shot: zoom = prod(scale)-1, pan = sum(tx)/270, tilt = sum(ty)/390, roll = sum(deg),
     locmag = median of per-frame locmag.  In-frame motion shot <=> locmag > 2 px.
  5. captions: white text with a dark edge, centred horizontally, in the lower 55-95% of the frame
     (sampled every 0.5 s, full uncropped frame).
  6. audio: 50 ms RMS dB envelope; onsets = 100 ms rises > 9 dB; with a word file: words/s, gaps,
     pauses, speech-vs-bed level, onsets outside speech per minute.

Usage:
  python3 -I src/motion_qa.py VIDEO.mp4 [--words build/timing.json] [--json out.json] [--contact sheet.jpg]
  python3 -I src/motion_qa.py --build-refs          # (re)compute the 4 references into motion_ref.json
  python3 -I src/motion_qa.py CLIP.mp4 --clip       # short lab strip: per-shot motion only, no gates

Only numpy, opencv-python and the ffmpeg/ffprobe binaries are needed.
"""
import argparse, hashlib, json, math, os, subprocess, sys, wave

import numpy as np
import cv2

cv2.setNumThreads(1)  # the CPU is shared

W, H, FPS = 270, 480, 30
Y0, Y1 = 50, 440

HERE = os.path.dirname(os.path.abspath(__file__))
REFV = os.environ.get('MOTIONQA_REFV', '/tmp/claude-0/s/949951425115/scratchpad/refv')
LAB_REF = os.path.join(HERE, '..', 'web', 'lab', 'motionqa', 'motion_ref.json')
REF_IDS = ['v1', 'v2', 'v3', 'v4']


# ----------------------------------------------------------------------------- decoding
def probe(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type', '-show_entries',
                          'format=duration', '-of', 'json', path], capture_output=True, text=True).stdout
    j = json.loads(out or '{}')
    kinds = [s.get('codec_type') for s in j.get('streams', [])]
    return float(j.get('format', {}).get('duration', 0) or 0), 'audio' in kinds


def frames(path, fps=FPS):
    """Yield BGR uint8 frames at 270x480 / fps. path may be a video or a directory of PNG/JPG frames."""
    if os.path.isdir(path):
        ext = 'png' if any(f.endswith('.png') for f in os.listdir(path)) else 'jpg'
        src = ['-framerate', str(fps), '-pattern_type', 'glob', '-i', os.path.join(path, '*.' + ext)]
    else:
        src = ['-i', path]
    cmd = ['ffmpeg', '-v', 'error', '-nostdin'] + src + [
        '-vf', f'fps={fps},scale={W}:{H}:flags=bicubic', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-']
    p = subprocess.Popen(cmd, stdout=subprocess.PIPE)
    n = W * H * 3
    try:
        while True:
            b = p.stdout.read(n)
            if len(b) < n:
                break
            yield np.frombuffer(b, np.uint8).reshape(H, W, 3)
    finally:
        p.stdout.close(); p.wait()


def small_copy(path, cache=None):
    """The diagnosis measured a re-encoded 270x480 copy (libx264 crf 23, yuv420p). Encoding the same way
    makes our numbers match diagnosis.md exactly (raw decoding drifts by about 1 point)."""
    cache = cache or os.environ.get('MOTIONQA_CACHE') or os.path.join(
        os.environ.get('TMPDIR', '/tmp'), 'motionqa_cache')
    os.makedirs(cache, exist_ok=True)
    if os.path.isdir(path):
        names = sorted(os.listdir(path))
        ext = 'png' if any(f.endswith('.png') for f in names) else 'jpg'
        sig = '|'.join(f'{f}:{os.stat(os.path.join(path, f)).st_mtime_ns}' for f in names if f.endswith(ext))
        src = ['-framerate', str(FPS), '-pattern_type', 'glob', '-i', os.path.join(path, '*.' + ext)]
    else:
        st = os.stat(path); sig = f'{st.st_size}|{int(st.st_mtime)}'; src = ['-i', path]
    key = hashlib.sha1(f'{os.path.abspath(path)}|{sig}'.encode()).hexdigest()[:12]
    out = os.path.join(cache, f'small_{key}.mp4')
    if not os.path.exists(out):
        tmp = out + '.part.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-nostdin', '-y'] + src + ['-vf', f'fps={FPS},scale={W}:{H}',
                        '-c:v', 'libx264', '-crf', '23', '-pix_fmt', 'yuv420p', '-an', tmp], check=True)
        os.replace(tmp, out)
    return out


# ----------------------------------------------------------------------------- per-frame measures
def caption_box(full):
    """Find a one-word caption: white pixels next to a dark outline, centred, in rows 55-95%.
    Returns (centre_y_frac, height_frac) or None."""
    f = full.astype(np.int16)
    mn, mx = f.min(2), f.max(2)
    white = (mn > 215) & (mx - mn < 35)
    dark = (mx < 70).astype(np.uint8)
    near_dark = cv2.dilate(dark, np.ones((3, 3), np.uint8)) > 0
    text = white & near_dark
    y0, y1 = int(H * 0.55), int(H * 0.95)
    x0, x1 = int(W * 0.12), int(W * 0.88)
    sub = text[y0:y1, x0:x1]
    rows = sub.sum(1)
    on = rows >= 3
    if on.sum() < 5:
        return None
    # longest run of "on" rows allowing 2-row gaps
    best, cur, start, bs = 0, 0, None, None
    gap = 0
    for i, v in enumerate(on):
        if v:
            if cur == 0:
                start = i
            cur += 1 + gap; gap = 0
            if cur > best:
                best, bs = cur, start
        elif cur:
            gap += 1
            if gap > 2:
                cur, gap = 0, 0
    if best < 6 or best > 40:
        return None
    band = sub[bs:bs + best]
    cols = np.where(band.any(0))[0]
    if len(cols) < 8:
        return None
    cx = (cols[0] + cols[-1]) / 2 + x0
    wd = cols[-1] - cols[0]
    if abs(cx - W / 2) > 0.15 * W or wd > 0.7 * W or band.sum() < 40:
        return None
    # tighten to rows with real ink
    r = np.where(band.sum(1) >= 2)[0]
    top, bot = bs + r[0] + y0, bs + r[-1] + y0
    return ((top + bot) / 2 / H, (bot - top + 1) / H)


def dense_residual(prev, g, M, crop=True):
    """Lab metric (not used by the reference gates): Farneback flow minus the fitted camera motion,
    97th percentile magnitude in px, with the caption band masked out (word swaps are not acting)."""
    fl = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
    hh, ww = g.shape
    ys, xs = np.mgrid[0:hh, 0:ww].astype(np.float32)
    if M is None:
        M = np.array([[1, 0, 0], [0, 1, 0]], np.float32)
    cx_ = M[0, 0] * xs + M[0, 1] * ys + M[0, 2] - xs
    cy_ = M[1, 0] * xs + M[1, 1] * ys + M[1, 2] - ys
    r = np.hypot(fl[..., 0] - cx_, fl[..., 1] - cy_)
    off = Y0 if crop else 0
    a, b = max(0, int(H * 0.62) - off), max(0, int(H * 0.86) - off)
    r[a:b] = 0
    r[:4] = 0; r[-4:] = 0; r[:, :4] = 0; r[:, -4:] = 0
    return float(np.percentile(r, 97))


def measure_frames(path, crop=True, caption_every=15, dense=False):
    rows, caps = [], []
    prev = prevh = None
    cx, cy = W / 2, (Y1 - Y0) / 2 if crop else H / 2
    for i, full in enumerate(frames(path)):
        f = full[Y0:Y1] if crop else full
        g = cv2.cvtColor(f, cv2.COLOR_BGR2GRAY)
        hsv = cv2.cvtColor(f, cv2.COLOR_BGR2HSV)
        h = cv2.calcHist([hsv], [0, 1], None, [30, 16], [0, 180, 0, 256]); cv2.normalize(h, h)
        b, gg, r = [f[..., k].astype(np.int16) for k in range(3)]
        luma = g.astype(np.float32)
        row = dict(i=i, luma=float(luma.mean()), dark=float((luma < 40).mean()),
                   warm=float(((r - b > 25) & (luma > 40)).mean()), rb=float((r - b).mean()),
                   sat=float(hsv[..., 1].mean()), contrast=float(luma.std()))
        if i % 15 == 0:  # look.py sampled every 15 frames
            row['hisat'] = float((hsv[..., 1] > 150).mean())
            row['orange'] = float(((hsv[..., 0] < 25) & (hsv[..., 1] > 80)).mean())
            row['edge'] = float((cv2.Canny(g, 80, 160) > 0).mean())
        if i % caption_every == 0:
            c = caption_box(full)
            if c:
                caps.append((i / FPS, c[0], c[1]))
        if prev is not None:
            row['hd'] = float(cv2.compareHist(prevh, h, cv2.HISTCMP_BHATTACHARYYA))
            row['mad'] = float(np.abs(g.astype(np.int16) - prev.astype(np.int16)).mean())
            s, tx, ty, rot, resid, ninl = 1.0, 0.0, 0.0, 0.0, 0.0, 0
            p0 = cv2.goodFeaturesToTrack(prev, 300, 0.01, 6)
            if p0 is not None and len(p0) >= 12:
                p1, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, p0, None, winSize=(21, 21), maxLevel=3)
                m = st.ravel() == 1
                a, bb = p0[m].reshape(-1, 2), p1[m].reshape(-1, 2)
                if len(a) >= 12:
                    M, inl = cv2.estimateAffinePartial2D(a, bb, method=cv2.RANSAC, ransacReprojThreshold=1.5)
                    if M is not None:
                        s = float(np.hypot(M[0, 0], M[1, 0])); rot = float(np.degrees(np.arctan2(M[1, 0], M[0, 0])))
                        c2 = M @ np.array([cx, cy, 1.0]); tx = float(c2[0] - cx); ty = float(c2[1] - cy)
                        ninl = int(inl.ravel().astype(bool).sum())
                        err = np.linalg.norm((M[:, :2] @ a.T).T + M[:, 2] - bb, axis=1)
                        resid = float((err > 1.5).mean())
                        row['locmag'] = float(np.percentile(err, 90))
            row.update(s=s, tx=tx, ty=ty, rot=rot, resid=resid, ninl=ninl)
            if dense:
                Mx = None
                if s != 1.0 or tx or ty:
                    th_ = math.radians(rot)
                    Mx = np.array([[s * math.cos(th_), -s * math.sin(th_), 0], [s * math.sin(th_), s * math.cos(th_), 0]])
                    c2 = Mx[:, :2] @ np.array([cx, cy]); Mx[0, 2] = cx + tx - c2[0]; Mx[1, 2] = cy + ty - c2[1]
                row['dense'] = dense_residual(prev, g, Mx, crop)
        rows.append(row); prev = g; prevh = h
    return rows, caps


# ----------------------------------------------------------------------------- shots
def detect_shots(R, crop=True):
    n = len(R)
    hd = np.array([r.get('hd', 0) for r in R]); mad = np.array([r.get('mad', 0) for r in R])
    ninl = np.array([r.get('ninl', 0) for r in R])
    cut = (hd > 0.45) | ((hd > 0.25) & (ninl < 40) & (mad > 12))
    cuts = []
    for i in range(1, n):
        if cut[i] and (not cuts or i - cuts[-1] > 2):
            cuts.append(i)
    b = [0] + cuts + [n]
    hh = (Y1 - Y0) if crop else H
    shots = []
    for a, c in zip(b[:-1], b[1:]):
        if c - a < 1:
            continue
        seg = R[a + 1:c]
        g = lambda k, d: np.array([r.get(k, d) for r in seg]) if seg else np.array([float(d)])
        S, TX, TY, RO, LM = g('s', 1.0), g('tx', 0.0), g('ty', 0.0), g('rot', 0.0), g('locmag', 0.0)
        logS = np.log(np.clip(S, 1e-3, None))
        th = np.array_split(logS, 3) if len(logS) >= 3 else [logS] * 3
        rng = range(a, c)
        mean = lambda k: float(np.mean([R[j][k] for j in rng]))
        samp = lambda k: [R[j][k] for j in rng if k in R[j]]
        hs, org, edg = samp('hisat'), samp('orange'), samp('edge')
        shots.append(dict(
            t0=a / FPS, dur=(c - a) / FPS, zoom=float(np.prod(S) - 1), pan=float(TX.sum() / W),
            tilt=float(TY.sum() / hh), roll=float(RO.sum()), z3=[float(np.sum(x)) for x in th],
            locmag=float(np.median(LM)), locmag_p90=float(np.percentile(LM, 90)),
            dense=float(np.median(g('dense', 0.0))) if seg and 'dense' in seg[0] else None,
            jitter=float(np.std(np.diff(TX))) if len(TX) > 2 else 0.0,
            luma=mean('luma'), dark=mean('dark'), warm=mean('warm'), rb=mean('rb'), sat=mean('sat'),
            contrast=mean('contrast'),
            hisat=float(np.mean(hs)) if hs else None, orange=float(np.mean(org)) if org else None,
            edge=float(np.mean(edg)) if edg else None))
    return shots


def cam_class(s):
    z, p, t, r = s['zoom'], s['pan'], s['tilt'], s['roll']
    if abs(z) < 0.03 and abs(p) < 0.08 and abs(t) < 0.08 and abs(r) < 2:
        return 'static'
    # dominant component, each normalised by its threshold
    sc = {'push': z / 0.03 if z > 0 else 0, 'pull': -z / 0.03 if z < 0 else 0,
          'pan': abs(p) / 0.08, 'tilt': abs(t) / 0.08, 'roll': abs(r) / 2}
    return max(sc, key=sc.get)


def flashes(R):
    """flash frames: luma jumps up (or down) by >= 40 in one frame, then decays back by >= 25 within
    10 frames while mostly moving monotonically (a white flash or a flash-fade). A plain cut to a brighter
    shot does not decay, so it is not counted."""
    L = np.array([r['luma'] for r in R]); out = []
    for i in range(1, len(L) - 10):
        for sgn in (1, -1):
            d = sgn * (L[i] - L[i - 1])
            if d < 40:
                continue
            back = sgn * (L[i] - L[i + 1:i + 11])
            steps = sgn * np.diff(L[i:i + 8])
            if back.max() >= 25 and np.mean(steps < 0.5) >= 0.6:
                if not out or i - out[-1] > 5:
                    out.append(i)
    return [round(i / FPS, 2) for i in out]


# ----------------------------------------------------------------------------- audio
def load_audio(path, sr=None):
    """mono float32 at the source sample rate (the diagnosis read 44.1/48 kHz wavs; resampling shifts onsets)."""
    if sr is None:
        o = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'a:0', '-show_entries', 'stream=sample_rate',
                            '-of', 'csv=p=0', path], capture_output=True, text=True).stdout.strip()
        sr = int(o.split()[0]) if o else 48000
    cmd = ['ffmpeg', '-v', 'error', '-nostdin', '-i', path, '-vn', '-ac', '1', '-ar', str(sr), '-f', 's16le', '-']
    b = subprocess.run(cmd, capture_output=True).stdout
    return np.frombuffer(b, np.int16).astype(np.float32) / 32768, sr


def load_words(p):
    j = json.load(open(p))
    if isinstance(j, dict) and 'timing' in j:          # our build/timing.json
        return [(w['s'], w['e'], w['w']) for L in j['timing'] for w in L['words']]
    if isinstance(j, list) and j and 'w' in j[0]:       # reference tr.json
        return [(w[0], w[1], w[2]) for s in j for w in s['w']]
    if isinstance(j, list) and j and isinstance(j[0], dict) and 's' in j[0]:
        return [(w['s'], w['e'], w.get('w', '')) for w in j]
    raise ValueError('unknown word-timing format: ' + p)


def measure_audio(path, words=None, t_end=None):
    x, sr = load_audio(path)
    if len(x) < sr:
        return None
    hop = int(sr * 0.05)
    n = len(x) // hop
    rms = np.sqrt((x[:n * hop].reshape(n, hop) ** 2).mean(1) + 1e-12)
    db = 20 * np.log10(rms)
    tt = np.arange(n) * 0.05
    dur = len(x) / sr
    rise = np.zeros(n, bool); rise[2:] = (db[2:] - db[:-2]) > 9
    on_idx = np.where(rise)[0]
    # merge consecutive onset frames into one event
    ev = [i for k, i in enumerate(on_idx) if k == 0 or i - on_idx[k - 1] > 2]
    A = dict(dur=dur, onsets_per_s=float(rise.sum() / dur), onset_events_per_min=float(len(ev) / dur * 60),
             loud_db=float(np.percentile(db, 95)))
    if words:
        W_ = [w for w in words if t_end is None or w[0] < t_end]
        speech = np.zeros(n, bool)
        for s, e, _ in W_:
            speech[(tt >= s - 0.05) & (tt <= e + 0.05)] = True
        gaps = [W_[i + 1][0] - W_[i][1] for i in range(len(W_) - 1)]
        span = W_[-1][1] - W_[0][0]
        sp = float(np.median(db[speech])); bed = float(np.median(db[~speech])) if (~speech).any() else float('nan')
        out_ev = [i for i in ev if not speech[i]]
        A.update(words=len(W_), wps=len(W_) / span, wpm=len(W_) / span * 60, first_word=W_[0][0],
                 gaps_025_total=float(sum(g for g in gaps if g > 0.25)), pauses_05=int(sum(g > 0.5 for g in gaps)),
                 pauses_04=int(sum(g > 0.4 for g in gaps)), max_gap=float(max(gaps) if gaps else 0),
                 speech_db=sp, bed_db=bed, bed_rel_db=bed - sp,
                 sfx_onsets_per_min=float(len(out_ev) / max(1e-6, (~speech).sum() * 0.05) * 60))
    return A


# ----------------------------------------------------------------------------- summary
def pct(a):
    return float(np.mean(a) * 100) if len(a) else 0.0


def summarise(R, shots, caps, audio, crop=True):
    d = np.array([s['dur'] for s in shots]); w = d / d.sum()
    z = np.array([s['zoom'] for s in shots]); p = np.array([s['pan'] for s in shots])
    tl = np.array([s['tilt'] for s in shots]); ro = np.array([s['roll'] for s in shots])
    lm = np.array([s['locmag'] for s in shots])
    cls = [cam_class(s) for s in shots]
    dur = len(R) / FPS
    wsum = lambda k: float(np.sum(np.array([s[k] for s in shots]) * w))
    # linearity of zoom over thirds, for shots with a real push/pull
    lin = []
    for s in shots:
        if abs(s['zoom']) >= 0.05 and s['dur'] >= 0.3:
            tot = sum(s['z3'])
            if abs(tot) > 1e-6:
                sh = [x / tot for x in s['z3']]
                lin.append(all(0.18 <= v <= 0.48 for v in sh))
    cpt = [sum(1 for s in shots if k * 10 <= s['t0'] < (k + 1) * 10) for k in range(int(dur // 10))]
    hs = [s['hisat'] for s in shots if s['hisat'] is not None]
    S = dict(
        duration=dur, frames=len(R), shots=len(shots),
        shot_median=float(np.median(d)), shot_mean=float(d.mean()),
        shot_p10=float(np.percentile(d, 10)), shot_p90=float(np.percentile(d, 90)),
        shots_lt_08=pct(d < 0.8), shots_ge_2=pct(d >= 2), shot_max=float(d.max()),
        cuts_per_10s_mean=float(np.mean(cpt)) if cpt else 0, cuts_per_10s_min=min(cpt) if cpt else 0,
        cuts_per_10s_max=max(cpt) if cpt else 0,
        push_in=pct(z >= 0.03), push_median=float(np.median(z[z >= 0.03])) if (z >= 0.03).any() else 0.0,
        push_speed_median=float(np.median((z / d)[z >= 0.03])) if (z >= 0.03).any() else 0.0,
        pull_out=pct(z <= -0.03), big_push_30=int(np.sum(z >= 0.30)), big_pull_40=int(np.sum(z <= -0.40)),
        big_pull_30=int(np.sum(z <= -0.30)),
        static=pct(np.array([c == 'static' for c in cls])),
        pan_8=pct(np.abs(p) >= 0.08), tilt_8=pct(np.abs(tl) >= 0.08), roll_2=pct(np.abs(ro) >= 2),
        roll_3=pct(np.abs(ro) >= 3), linear=pct(np.array(lin)) if lin else None,
        cam_classes={k: pct(np.array([c == k for c in cls])) for k in ['push', 'pull', 'pan', 'tilt', 'roll', 'static']},
        motion_shots=pct(lm > 2), motion_time=float(np.sum(w * (lm > 2)) * 100), locmag_w=float(np.sum(lm * w)),
        locmag_median=float(np.median(lm)),
        luma=wsum('luma'), dark=wsum('dark') * 100, warm=wsum('warm') * 100, rb=wsum('rb'), sat=wsum('sat'),
        contrast=wsum('contrast'),
        hisat=float(np.mean([r['hisat'] for r in R if 'hisat' in r]) * 100),
        hisat_shots_over_40=pct(np.array(hs) > 0.40) if hs else 0.0,
        orange=float(np.mean([r['orange'] for r in R if 'orange' in r]) * 100),
        edge=float(np.mean([r['edge'] for r in R if 'edge' in r]) * 100),
        luma_quarters=[float(np.mean([r['luma'] for r in R[int(len(R) * q / 4):int(len(R) * (q + 1) / 4)]])) for q in range(4)],
        dark_quarters=[float(np.mean([r['dark'] for r in R[int(len(R) * q / 4):int(len(R) * (q + 1) / 4)]]) * 100) for q in range(4)],
        flashes=flashes(R),
        end_black=float(np.mean([r['luma'] < 12 for r in R[-36:]])) * 100 if len(R) > 36 else 0.0,
        captions_found=len(caps),
        caption_y=float(np.median([c[1] for c in caps]) * 100) if len(caps) >= 3 else None,
        caption_h=float(np.median([c[2] for c in caps]) * 100) if len(caps) >= 3 else None,
    )
    if audio:
        S['audio'] = audio
    return S


# ----------------------------------------------------------------------------- targets (REFERENCE_V2)
# (key, label, lo, hi, source).  lo/hi None = open.  Value None = not measured.
TARGETS = [
    ('shot_median', 'median shot (s)', 1.05, 1.25, '1.1'),
    ('shots_lt_08', 'shots < 0.8 s (%)', 10, 18, '1.1'),
    ('shots_ge_2', 'shots >= 2 s (%)', None, 6, '1.1'),
    ('shot_max', 'longest shot (s)', None, 3.3, '1.1'),
    ('cuts_per_10s_min', 'min cuts in a 10 s window', 6, None, '1.2'),
    ('cuts_per_10s_max', 'max cuts in a 10 s window', None, 11, '1.2'),
    ('push_in', 'push-in >= 3% (% shots)', 65, 80, '2.1'),
    ('push_median', 'median push per shot', 0.10, 0.17, '2.1'),
    ('push_speed_median', 'median push speed (/s)', 0.08, 0.15, '2.1'),
    ('pull_out', 'pull-out <= -3% (% shots)', 12, 16, '2.1'),
    ('static', 'static shots (%)', None, 5, '2.1/9.11'),
    ('pan_8', 'pans >= 8% width (%)', 20, 25, '2.1'),
    ('tilt_8', 'tilts >= 8% height (%)', 10, 15, '2.1'),
    ('roll_2', 'roll >= 2 deg (%)', 25, 30, '2.1'),
    ('linear', 'linear push curve (% of moves)', 85, None, '2.1'),
    ('big_push_30', 'big pushes >= +30% (count)', 4, 7, '2.2'),
    ('big_pull_40', 'big pulls <= -40% (count)', 2, 3, '2.2'),
    ('motion_shots', 'IN-FRAME MOTION > 2 px (% shots)', 50, None, '3.1/9.12'),
    ('locmag_w', 'residual motion px (time-weighted)', 2.0, None, 'diag'),
    ('hisat', 'highly saturated px S>150 (%)', None, 40, '5'),
    ('hisat_shots_over_40', 'shots with > 40% saturated px (%)', None, 10, '5'),
    ('edge', 'edge density (%)', None, 7.0, '4.2'),
    ('n_flashes', 'flash frames (count)', None, 0, '1.4/9.14'),
    ('end_black', 'black frames in last 1.2 s (%)', None, 0, '10.1'),
    ('caption_y', 'caption centre (% height)', 70, 78, '6'),
    ('a_wps', 'words per second', 4.1, 4.5, '7'),
    ('a_gaps', 'gaps > 0.25 s total (s)', None, 12, '7'),
    ('a_pauses', 'pauses > 0.5 s (count)', 1, 3, '7'),
    ('a_bed', 'bed between words vs speech (dB)', -9, -3, '7'),
]
INFO = [('shots', 'shots'), ('duration', 'length (s)'), ('cuts_per_10s_mean', 'cuts per 10 s (mean)'),
        ('roll_3', 'roll >= 3 deg (%)'), ('caption_h', 'caption ink height (% height)'), ('motion_time', 'in-frame motion (% of runtime)'),
        ('luma', 'mean luma'), ('dark', 'dark px < 40 (%)'), ('warm', 'warm px R>B+25 (%)'), ('rb', 'mean R-B'),
        ('orange', 'orange/brown px (%)'), ('a_onsets', 'audio onsets per s (diag)'),
        ('a_sfx', 'onsets outside speech per min')]


def flat(S):
    f = dict(S)
    f['n_flashes'] = len(S.get('flashes', []))
    a = S.get('audio') or {}
    f['a_wps'] = a.get('wps'); f['a_gaps'] = a.get('gaps_025_total'); f['a_pauses'] = a.get('pauses_05')
    f['a_bed'] = a.get('bed_rel_db'); f['a_onsets'] = a.get('onsets_per_s'); f['a_sfx'] = a.get('sfx_onsets_per_min')
    return f


HARD = {'motion_shots', 'locmag_w', 'static', 'hisat', 'n_flashes', 'end_black', 'a_wps', 'a_gaps'}


def verdict(v, lo, hi, refs, hard=False):
    if v is None:
        return 'n/a'
    if (lo is None or v >= lo) and (hi is None or v <= hi):
        return 'PASS'
    if hard:
        return 'FAIL'  # §9 QA gates: the range of the references does not excuse these
    rv = [r for r in refs if r is not None]
    if rv and min(rv) <= v <= max(rv):
        return 'NEAR'  # outside the target but inside the range of the 4 references
    return 'FAIL'


def fmt(v):
    if v is None:
        return '-'
    if isinstance(v, (int, np.integer)):
        return str(int(v))
    a = abs(v)
    return f'{v:.3f}' if a < 1 else (f'{v:.2f}' if a < 10 else f'{v:.1f}' if a < 100 else f'{v:.0f}')


def report(name, S, refs, extra=None):
    F = flat(S); RF = {k: flat(v) for k, v in refs.items()}
    ids = [k for k in REF_IDS if k in RF]
    for k, v in (extra or {}).items():   # earlier runs of ours, shown as columns (not part of NEAR)
        RF[k] = flat(v)
    xids = list((extra or {}).keys())
    head = f"{'measure':38s} {'target':>12s} " + ' '.join(f'{k:>7s}' for k in ids) + ''.join(
        f' {k[:9]:>9s}' for k in xids) + f" {name[:10]:>10s}  verdict"
    lines = [head, '-' * len(head)]
    npass = nfail = 0
    fails = []
    for key, lab, lo, hi, src in TARGETS:
        tgt = ('' if lo is None else ('≥' if hi is None else '') + fmt(lo)) + ('' if hi is None else ('-' if lo is not None else '≤') + fmt(hi))
        rv = [RF[k].get(key) for k in ids]
        v = F.get(key)
        vd = verdict(v, lo, hi, rv, key in HARD)
        npass += vd == 'PASS'; nfail += vd == 'FAIL'
        if vd == 'FAIL':
            fails.append(lab)
        xv = ''.join(f' {fmt(RF[k].get(key)):>9s}' for k in xids)
        lines.append(f'{lab:38s} {tgt:>12s} ' + ' '.join(f'{fmt(x):>7s}' for x in rv) + xv + f' {fmt(v):>10s}  {vd}  §{src}')
    lines.append('-' * len(head))
    for key, lab in INFO:
        lines.append(f'{lab:38s} {"(info)":>12s} ' + ' '.join(f'{fmt(RF[k].get(key)):>7s}' for k in ids) +
                     ''.join(f' {fmt(RF[k].get(key)):>9s}' for k in xids) + f' {fmt(F.get(key)):>10s}')
    cc = S['cam_classes']
    lines.append(f"{'camera class mix (dominant, % shots)':38s} " + ', '.join(f'{k} {v:.0f}' for k, v in cc.items()))
    lines.append(f"{'luma by quarter':38s} " + ' / '.join(f'{x:.0f}' for x in S['luma_quarters']) +
                 '   dark% ' + ' / '.join(f'{x:.0f}' for x in S['dark_quarters']))
    if S['flashes']:
        lines.append(f"{'flash frames at (s)':38s} " + ', '.join(str(x) for x in S['flashes'][:20]))
    lines.append(f'RESULT: {npass} PASS, {nfail} FAIL (NEAR = outside target but inside the 4-reference range; hard gates never NEAR). '
                 f'MOTION GATE {"PASS" if F["motion_shots"] >= 50 else "FAIL"} ({F["motion_shots"]:.0f}% shots, target ≥ 50%)')
    if fails:
        lines.append('FAILED: ' + '; '.join(fails))
    return '\n'.join(lines)


# ----------------------------------------------------------------------------- driver
def analyse(path, words=None, crop=True, t_end=None, audio=True, fast=False, dense=False):
    vid = path if fast else small_copy(path)
    R, caps = measure_frames(vid, crop=crop, dense=dense)
    if t_end:
        R = R[:int(t_end * FPS)]; caps = [c for c in caps if c[0] < t_end]
    shots = detect_shots(R, crop=crop)
    A = None
    if audio and not os.path.isdir(path):
        _, has_a = probe(path)
        if has_a:
            A = measure_audio(path, load_words(words) if words else None, t_end=t_end)
    return R, shots, caps, summarise(R, shots, caps, A, crop=crop)


def contact_sheet(path, shots, out, cols=10):
    want = {int((s['t0'] + s['dur'] * 0.5) * FPS): s for s in shots}
    tiles = []
    for i, f in enumerate(frames(path)):
        if i in want:
            s = want[i]
            t = cv2.resize(f, (135, 240))
            lab = f"{s['t0']:.1f} {cam_class(s)[:4]} m{s['locmag']:.1f}"
            col = (0, 255, 0) if s['locmag'] > 2 else (0, 0, 255)
            cv2.rectangle(t, (0, 0), (135, 14), (0, 0, 0), -1)
            cv2.putText(t, lab, (2, 11), cv2.FONT_HERSHEY_SIMPLEX, 0.36, col, 1)
            tiles.append(t)
    if not tiles:
        return
    while len(tiles) % cols:
        tiles.append(np.zeros_like(tiles[0]))
    cv2.imwrite(out, np.vstack([np.hstack(tiles[k:k + cols]) for k in range(0, len(tiles), cols)]),
                [cv2.IMWRITE_JPEG_QUALITY, 80])


def ref_path(arg=None):
    if arg:
        return arg
    p = os.path.join(REFV, 'motion_ref.json')
    return p if os.path.exists(p) or not os.path.exists(LAB_REF) else LAB_REF


# known story ends (the v2/v3 recordings run into the looped restart; v2's first 3.6 s is buffering)
REF_END = {'v1': None, 'v2': None, 'v3': None, 'v4': None}


def build_refs(out):
    refs = {}
    for v in REF_IDS:
        src = os.path.join(REFV, v, 'v.mp4')
        words = os.path.join(REFV, v, 'tr.json')
        print('measuring', v, file=sys.stderr)
        _, shots, _, S = analyse(src, words if os.path.exists(words) else None, t_end=REF_END[v])
        refs[v] = S
    json.dump(refs, open(out, 'w'), indent=1)
    try:
        os.makedirs(os.path.dirname(LAB_REF), exist_ok=True)
        if os.path.abspath(out) != os.path.abspath(LAB_REF):
            json.dump(refs, open(LAB_REF, 'w'), indent=1)
    except OSError:
        pass
    return refs


# dense residual threshold: walking/acting reference shots measure 2.2-6 px, held poses in #3 0.25-0.65 px
DENSE_ACT = 1.5


def clip_report(shots, S):
    out = [f"{'t0':>6s} {'dur':>5s} {'class':>6s} {'zoom':>6s} {'pan':>6s} {'tilt':>6s} {'roll':>6s} {'locmag':>7s} {'p90':>6s} {'dense':>6s} ref>2px acting"]
    for s in shots:
        out.append(f"{s['t0']:6.2f} {s['dur']:5.2f} {cam_class(s):>6s} {s['zoom']:+6.3f} {s['pan']:+6.3f} {s['tilt']:+6.3f} "
                   f"{s['roll']:+6.1f} {s['locmag']:7.2f} {s['locmag_p90']:6.2f} {fmt(s.get('dense')):>6s} "
                   f"{'YES' if s['locmag'] > 2 else 'no':>7s} {'YES' if (s.get('dense') or 0) > DENSE_ACT else 'no'}")
    act = [s for s in shots if (s.get('dense') or 0) > DENSE_ACT]
    out.append(f"acting (dense > {DENSE_ACT} px, caption band masked): {len(act)}/{len(shots)} shots")
    out.append(f"shots {S['shots']}  in-frame motion {S['motion_shots']:.0f}% of shots  residual(w) {S['locmag_w']:.2f} px  "
               f"luma {S['luma']:.0f} hisat {S['hisat']:.0f}%")
    return '\n'.join(out)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('video', nargs='?', help='mp4 (any size) or a directory of PNG/JPG frames')
    ap.add_argument('--words', help='word timings: build/timing.json or a tr.json')
    ap.add_argument('--ref', help='motion_ref.json path (default ${REFV}/motion_ref.json, else lab copy)')
    ap.add_argument('--build-refs', action='store_true', help='measure v1..v4 and write motion_ref.json')
    ap.add_argument('--json', help='write the full measurement (summary + shots + captions) here')
    ap.add_argument('--contact', help='write a contact sheet (one frame per shot, green = in-frame motion)')
    ap.add_argument('--clip', action='store_true', help='short lab strip: per-shot table, no gates')
    ap.add_argument('--nocrop', action='store_true', help='do not crop rows 50..440 (breaks comparability)')
    ap.add_argument('--end', type=float, help='only analyse the first N seconds')
    ap.add_argument('--name', default='ours')
    ap.add_argument('--col', action='append', default=[], metavar='NAME=run.json',
                    help='add an earlier --json run as a column (e.g. hollow3=h.json); repeatable')
    ap.add_argument('--dense', action='store_true', help='also compute the lab dense-flow residual per shot')
    ap.add_argument('--fast', action='store_true', help='skip the x264 270x480 intermediate (numbers drift ~1 pt)')
    a = ap.parse_args(argv)
    if a.build_refs:
        out = a.ref or os.path.join(REFV, 'motion_ref.json')
        build_refs(out); print('wrote', out)
        if not a.video:
            return 0
    if not a.video:
        ap.error('video required')
    R, shots, caps, S = analyse(a.video, a.words, crop=not a.nocrop, t_end=a.end, audio=not a.clip,
                                fast=a.fast, dense=a.clip or a.dense)
    if a.json:
        json.dump(dict(summary=S, shots=shots, captions=caps), open(a.json, 'w'), indent=1)
    if a.contact:
        contact_sheet(a.video if a.fast else small_copy(a.video), shots, a.contact)
    if a.clip:
        print(clip_report(shots, S)); return 0
    rp = ref_path(a.ref)
    refs = json.load(open(rp)) if os.path.exists(rp) else {}
    if not refs:
        print(f'(no reference cache at {rp}; run --build-refs)', file=sys.stderr)
    extra = {}
    for c in a.col:
        k, _, pth = c.partition('=')
        extra[k] = json.load(open(pth))['summary']
    print(report(a.name, S, refs, extra))
    return 0


if __name__ == '__main__':
    sys.exit(main())
