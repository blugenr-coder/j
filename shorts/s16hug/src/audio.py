# Sound design + music, mixed with the narration. (s16 "Hug Before Midnight": its block "s16" is the last before "fx = np.zeros";
# forked through s14 / s12 / s11 / s8: the older blocks are kept. s11 "Rainy Mia", forked from s8: the s11 cues (cry-cloud rain, thunder, the
# fair and the corn maze) are the last block before "fx = np.zeros"; web/story/cues.js places them. s8's blocks are kept.)
# Reads build/events.json (cues exported by the three.js timeline: buildEvents() in web/scene.js dry-runs the cut and
# reads footsteps, bell swings, splashes and the ambience of every sub-shot off what happens on screen) and
# build/voice.wav. Writes build/mix.wav.
# Sources: recorded effects in sfx/ (Kenney CC0 / BigSoundBank royalty-free, see sfx/LICENSES.md) and effects
# synthesized below. Nothing is downloaded.
#
# Buses: voice on top; 'fx' (hits, steps, bells, doors: the actions, not ducked: they sit between words or under them
# at a low level) and 'bed' (ambience, water, crowd, drone: ducked under the voice, r8: -6 dB) and the music (r8: FLAT, 9.8 dB
# under the speech, no ducking, entering at events 'music_cfg' off / MUSIC_OFF) and 'hits' (r8: cut_hit / cut_air / riser
# from the cut list, set against the speech RMS, never ducked). No fade at the end.
import json, os, subprocess, sys
import numpy as np
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
rng = np.random.default_rng(5)
EV = sys.argv[1] if len(sys.argv) > 1 else 'build/events.json'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'build/mix.wav'
ev = json.load(open(EV))
TOTAL = ev['total']
N = int(TOTAL * SR) + SR

def t_(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(d, a=0.005, decay=0.3):
    t = t_(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / decay)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def rms_to(x, db): return x / (np.sqrt(np.mean(x ** 2)) + 1e-9) * 10 ** (db / 20)
def fit(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
def fades(x, a=0.04, b=0.04):
    na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def pitch(x, r):  # resample by ratio r (> 1 = higher, shorter)
    up = 100; down = max(1, int(round(up * r))); return resample_poly(x, up, down)

_W = {}
def wav(name):
    if name not in _W:
        a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{name}.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        _W[name] = np.frombuffer(a, np.int16).astype(np.float64) / 32768
    return _W[name]
def loop(x, d, off=None):  # a long bed from a loop, starting at a random point, crossfaded at the seam
    n = int(d * SR); off = int(rng.uniform(0, len(x)) if off is None else off) % len(x)
    xf = int(0.5 * SR); off = min(off, max(0, len(x) - 2 * xf)); out = x[off:].copy()  # a start too near the end left less than one crossfade
    while len(out) < n:
        r = np.linspace(0, 1, xf); out = np.concatenate([out[:-xf], out[-xf:] * np.cos(r * np.pi / 2) + x[:xf] * np.sin(r * np.pi / 2), x[xf:]])
    return out[:n]

# ---------------- one-shots ----------------
def bell(f=196, d=5.0, partials=(0.5, 1, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011)):
    t = t_(d); x = np.zeros_like(t)
    for i, p in enumerate(partials):
        x += np.sin(2 * np.pi * f * p * t + i) * np.exp(-t / (d * 0.5 / (1 + i * 0.35))) / (1 + i * 0.4)
    return norm(x * np.minimum(1, t / 0.003))
TOWER = bell(196, 6)                                    # the town-hall bell: one strike of the clapper
def tower_hit(g, muffled, k):
    x = TOWER * (0.9 + 0.1 * rng.random())
    tr = np.zeros_like(x); c = bp(noise(0.04), 900, 5000) * env(0.04, 0.0003, 0.008); tr[:len(c)] = c * 0.5  # the clapper's clank
    x = x + tr
    if muffled: x = lp(x, 900, 2) * 0.8
    return x * g
HB = bell(1046, 0.9, (1, 2.01, 2.76, 3.9))
def handbell_hit(g):
    x = pitch(HB, 1 + rng.uniform(-0.015, 0.015)) * (0.75 + 0.25 * rng.random())
    c = hp(noise(0.02), 3000) * env(0.02, 0.0002, 0.004); x[:len(c)] += c * 0.4
    return x * g
def click(): return norm(hp(noise(0.03), 2000) * env(0.03, 0.0005, 0.006), 0.6)
LOCK = np.concatenate([click(), np.zeros(int(0.09 * SR)), click() * 0.8, np.zeros(int(0.05 * SR)), lp(click(), 1500) * 0.5])
KN = [norm(wav(f'wood_knock_{i}'), 0.95) for i in range(4)]
_kn = [0]
def knock(g=1.0):
    x = KN[_kn[0] % 4]; _kn[0] += 1
    t = t_(0.3); body = np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.06) * 0.35  # the door panel booms a little
    return (fit(x, len(t)) + body) * g
def knock_in():  # from inside the house: closer, boomier, a rattle of the cupboard door
    x = knock(1.0); t = t_(len(x) / SR)
    return norm(lp(x, 1800) + np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.09) * 0.6, 1.0)
def knock_glass():  # on the far side of the mirror: a dull knuckle on glass and a short glassy ring
    t = t_(0.5); x = lp(fit(KN[_kn[0] % 4], len(t)), 2500) * 0.6; _kn[0] += 1
    ring = sum(np.sin(2 * np.pi * f * t + i) * np.exp(-t / (0.06 + 0.03 * i)) / (1 + i) for i, f in enumerate((1730, 2610, 3990)))
    return norm(x + ring * 0.35, 0.9)
def sting(d=2.2):
    t = t_(d); x = np.zeros_like(t)
    for f in (110, 116.5, 164.8, 233, 246.9, 698, 740):  # clustered, dissonant
        ph = np.cumsum(2 * np.pi * f * (1 + 0.003 * np.sin(2 * np.pi * 5 * t)) / SR)
        x += (2 * ((ph / (2 * np.pi)) % 1) - 1) / 7  # saw
    x = lp(x, 3500) * env(d, 0.01, 0.7)
    screech = np.sin(2 * np.pi * (1800 + 900 * t) * t) * env(d, 0.02, 0.4) * 0.15
    return norm(x + screech + bp(noise(d), 200, 2000) * env(d, 0.002, 0.08) * 0.5, 0.9)
STING = sting()
def boom(d=2.5):
    t = t_(d); f = 55 * np.exp(-t / 1.2) + 28
    return norm(np.sin(np.cumsum(2 * np.pi * f / SR)) * env(d, 0.004, 0.9) + lp(noise(d), 200) * env(d, 0.002, 0.3) * 0.6, 0.95)
BOOM = boom()
def hit(d=0.9):  # a short low impact for smaller beats (a head turn, a cut onto a face)
    t = t_(d); f = 80 * np.exp(-t / 0.15) + 40
    return norm(np.sin(np.cumsum(2 * np.pi * f / SR)) * env(d, 0.002, 0.22) + bp(noise(d), 150, 1500) * env(d, 0.001, 0.03) * 0.8, 0.9)
HIT = hit()
def zoom(d=0.3):  # the push of a crash zoom: a rising air rush that peaks on the cut-in (~0.14 s in), then stops
    t = t_(d); x = np.zeros_like(t); k = int(0.14 * SR)
    for lo in (300, 700, 1500, 3000):
        x += bp(noise(d), lo, lo * 2.2) * (t / 0.14) ** (1.5 + lo / 2000)
    e = np.where(np.arange(len(t)) < k, (t / 0.14) ** 2, np.exp(-(t - 0.14) / 0.035))
    return norm(x * e + fit(wav('whoosh_2')[::-1], len(t)) * 0.4 * e, 0.8)
ZOOM = zoom()
def swish(): return norm(fit(wav('cloth_2'), int(0.5 * SR)) + fit(wav('whoosh_2'), int(0.5 * SR)) * 0.5, 0.7)
def creak(d=0.9, lo=180, hi=1100):  # wood under weight: a stick-slip train of pulses whose rate slides
    t = t_(d); rate = 22 + 30 * np.sin(np.pi * t / d) ** 2 + 8 * np.sin(2 * np.pi * 1.7 * t)
    ph = np.cumsum(rate / SR); pulses = np.diff(np.floor(ph), prepend=0) * (0.6 + 0.4 * rng.random(len(t)))
    x = bp(pulses, lo, hi, 2) + bp(pulses, hi * 1.6, hi * 2.4, 2) * 0.3
    return norm(x * np.sin(np.pi * t / d) ** 0.7, 0.7)
def gate(): return norm(creak(0.8, 500, 2200) + fit(np.concatenate([np.zeros(int(0.65 * SR)), click() * 0.6]), int(0.8 * SR)), 0.6)
def chime():  # the hall clock strikes
    return norm(bell(523, 3.0, (1, 2.0, 2.92, 4.1)) * 0.8 + bell(262, 3.0, (1, 2.0, 3.0)) * 0.4, 0.6)
def whisper(d=1.4):
    return norm(bp(noise(d), 2500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.3 * t_(d))) * np.sin(np.linspace(0, np.pi, int(d * SR))), 0.25)
def splash(d=1.6):
    t = t_(d); x = bp(noise(d), 300, 5000) * env(d, 0.003, 0.25) + lp(noise(d), 300) * env(d, 0.002, 0.12) * 1.2
    for i in range(14):
        s = int(rng.uniform(0.05, 1.2) * SR); bt = t_(0.06); f0 = rng.uniform(500, 1400)
        b = np.sin(2 * np.pi * f0 * bt * (1 + 3 * bt)) * np.exp(-bt / 0.02) * 0.25
        x[s:s + len(b)] += b[:len(x) - s]
    return norm(x, 0.8)
def splash_s():  # a body hauling itself out: water sheeting off, a few drips
    d = 1.0; t = t_(d); x = bp(noise(d), 500, 4500) * np.exp(-t / 0.18) * np.minimum(1, t / 0.03)
    for i in range(6):
        s = int(rng.uniform(0.15, 0.9) * SR); bt = t_(0.05); f0 = rng.uniform(700, 1600)
        b = np.sin(2 * np.pi * f0 * bt * (1 + 4 * bt)) * np.exp(-bt / 0.015) * 0.3
        x[s:s + len(b)] += b[:len(x) - s]
    return norm(x, 0.6)
def cheer(d=3.2):
    d = max(0.8, d); x = np.zeros(int(d * SR))
    for i in range(40):
        f = rng.uniform(200, 650); dd = rng.uniform(0.4, min(1.4, d * 0.8)); t = t_(dd); s = int(rng.uniform(0, d - dd) * SR)
        v = (2 * ((f * t * (1 + 0.2 * t)) % 1) - 1) * np.sin(np.pi * t / dd) * 0.06
        x[s:s + len(v)] += bp(v, 300, 2500)
    x += bp(noise(d), 300, 3000) * 0.12 * np.sin(np.linspace(0, np.pi, len(x)))
    for i in range(10):  # claps
        for c in np.arange(rng.uniform(0.2, 0.6), d - 0.2, rng.uniform(0.18, 0.26)):
            j = int(c * SR); k = hp(noise(0.02), 1200) * env(0.02, 0.0003, 0.005) * 0.12; x[j:j + len(k)] += k[:len(x) - j]
    tt = t_(d); shape = np.sin(np.linspace(0, np.pi, len(x))) ** 0.5 if d >= 3.0 else np.minimum(1, tt / 0.12) * np.minimum(1, (d - tt) / 0.35)  # s7: a cheer that lasts its shot
    return norm(x * shape, 0.5)
def gasp():  # a crowd breathes in at once
    d = 1.2; x = np.zeros(int(d * SR))
    for i in range(16):
        dd = rng.uniform(0.25, 0.45); t = t_(dd); s = int(rng.uniform(0, 0.3) * SR); f = rng.uniform(700, 1500)
        v = bp(noise(dd), f, f * 2.2) * (t / dd) ** 1.5 * np.exp(-np.maximum(0, t - dd * 0.8) / 0.03)
        x[s:s + len(v)] += v
    return norm(x, 0.5)
def rumble(d=4.0):  # a deep sub rumble (boat2: takes dur, so it can last while the shadow is in frame)
    d = max(1.0, d); return norm(lp(noise(d), 120, 4) * np.sin(np.linspace(0, np.pi, int(d * SR))) ** 0.6, 0.7)
def drip(d=2.5):
    x = np.zeros(int(max(0.5, d) * SR) + int(0.1 * SR))
    for s in [q for q in (0.1, 0.7, 1.15, 1.9, 2.45, 3.1, 3.6, 4.3, 4.9, 5.4) if q < d - 0.08]:
        t = t_(0.08); d = np.sin(2 * np.pi * (900 + 2500 * t) * t) * np.exp(-t / 0.02)
        i = int(s * SR); x[i:i + len(d)] += d
    return norm(x, 0.4)
def swell(d=1.6):  # a reversed cymbal-like rise that cuts off (he fades)
    t = t_(d); return norm(hp(noise(d), 2500) * (t / d) ** 3 + bp(noise(d), 400, 1200) * (t / d) ** 4 * 0.5, 0.5)

# footsteps: recorded grass / wood steps, a synthesized stone scuff; every step a little different
STEPS = {'grass': [wav(f'step_grass_{i}') for i in range(3)], 'wood': [wav(f'step_wood_{i}') for i in range(3)]}
def stone_step():
    d = 0.16; t = t_(d)
    x = bp(noise(d), 900, 6000) * np.exp(-t / 0.018) * 0.9 + np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.025) * 0.8
    x += bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.03) / 0.03) * (t > 0.03) * 0.25  # grit
    return norm(x, 0.9)
STEPS['stone'] = [stone_step() for _ in range(4)]
_last_step = {}
def step(s, g, run):
    lst = STEPS.get(s, STEPS['grass']); k = rng.integers(len(lst))
    if _last_step.get(s) == k: k = (k + 1) % len(lst)  # never the same sample twice in a row
    _last_step[s] = k
    x = pitch(lst[k], rng.uniform(0.92, 1.08) * (1.05 if run else 1)) * rng.uniform(0.8, 1.0)
    if s == 'wood': x = x + lp(x, 400) * 0.6  # hollow boards
    return x * g * (1.2 if run else 1)

# ---------------- beds (with a duration) ----------------
def birds(d):
    x = np.zeros(int(d * SR)); b = [wav(f'bird_{i}') for i in range(3)]
    for k, s in enumerate(np.arange(rng.uniform(0.1, 0.8), d - 0.5, rng.uniform(1.1, 1.8))):
        c = b[rng.integers(3)] * rng.uniform(0.3, 0.7); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j]
    return x
def room(d): return lp(noise(d), 180, 2) * 0.05 + np.sin(2 * np.pi * 60 * t_(d)) * 0.004
def tick(d, g=1.0):  # a clock: tick and tock, a little uneven
    x = np.zeros(int(d * SR))
    for k, s in enumerate(np.arange(0.05, d, 0.5)):
        c = bp(noise(0.025), 2500 if k % 2 else 1800, 7000) * env(0.025, 0.0003, 0.004); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j] * (0.9 if k % 2 else 1.0)
    return x * g * 0.5
def amb(kind, d):
    if kind == 'night': x = rms_to(loop(wav('amb_night'), d), -30)
    elif kind == 'dusk': x = rms_to(loop(wav('amb_night'), d), -33) + rms_to(loop(wav('amb_suburb'), d), -38) + birds(d) * 0.15
    elif kind == 'day': x = rms_to(loop(wav('amb_suburb'), d), -31) + birds(d) * 0.3
    elif kind == 'fog':
        tt = t_(d); w = lp(noise(d), 380, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.11 * tt + 1) * np.sin(2 * np.pi * 0.047 * tt))
        x = rms_to(w, -32) + rms_to(lp(loop(wav('amb_night'), d), 1200), -42)
    elif kind == 'room_night': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_night'), d), 700), -40)
    elif kind == 'room_day': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -40) + tick(d, 0.12)
    # boat2 kinds (no clock tick in the kitchen bed: the user's rule, the clock only ticks when it is on screen)
    elif kind == 'room_morning': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -42) + rms_to(lp(sea_waves(d, 0.6, 0.4), 700), -45)
    elif kind == 'storm':        # last winter, the wreck: wind, big swells, surf on the rocks (the sea and the rocks fill the frame)
        x = rms_to(wind(d, 1.0, 0.5, 0.6), -36) + rms_to(sea_waves(d, 1.4, 0.5, 1.0, 2.5), -35)
        for s in np.arange(0.3, d - 0.5, 2.1): add(x, surf() * 0.04, s)
    elif kind == 'under':        # under the surface: pressure, a low wash, a few bubbles
        x = rms_to(lp(noise(d), 260, 2) * slow(d, 0.8, 0.6, 1.0), -37)
        for b in rng.uniform(0, d, int(d * 9)): add(x, bubble() * 0.05, b)
    else: x = np.zeros(int(d * SR))
    return fades(x, 0.03, 0.05)
def lap(d):  # water lapping at the shore: slow irregular swells, the odd plop
    tt = t_(d); sw = np.clip(0.55 + 0.3 * np.sin(2 * np.pi * 0.33 * tt + 2) + 0.25 * np.sin(2 * np.pi * 0.71 * tt) + 0.15 * np.sin(2 * np.pi * 1.3 * tt + 1), 0, None) ** 2
    x = bp(noise(d), 180, 900) * sw + bp(noise(d), 1200, 3500) * sw ** 2 * 0.25
    for s in np.arange(rng.uniform(0.2, 1.0), d - 0.1, rng.uniform(0.7, 1.4)):
        bt = t_(0.05); f0 = rng.uniform(350, 800); b = np.sin(2 * np.pi * f0 * bt * (1 + 3 * bt)) * np.exp(-bt / 0.012)
        j = int(s * SR); x[j:j + len(b)] += b[:len(x) - j] * 0.15
    return fades(rms_to(x, -36), 0.3, 0.3)
def fire(d):  # torches: a soft roar and crackles
    x = lp(noise(d), 260, 2) * 0.5
    n = int(d * 14)
    for s in rng.uniform(0, d - 0.02, n):
        c = hp(noise(0.012), 1500) * env(0.012, 0.0002, 0.002) * rng.uniform(0.2, 1) ** 2; j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j] * 3
    return fades(rms_to(x, -38), 0.1, 0.2)
VOW = [(730, 1090), (530, 1840), (270, 2290), (570, 840), (300, 870), (660, 1700), (490, 1350)]
def voice_babble(d, f0, lively):  # one far-off talker: syllables of a buzz through two vowel formants, phrases with pauses
    n = int(d * SR); out = np.zeros(n); tt = t_(d)
    ph = np.cumsum(f0 * (1 + 0.08 * np.sin(2 * np.pi * 0.7 * tt + f0) + 0.03 * rng.standard_normal(n).cumsum() / np.sqrt(np.arange(1, n + 1))) / SR)
    src = 2 * (ph % 1) - 1
    s = rng.uniform(0, 0.8)
    while s < d - 0.1:
        for _ in range(rng.integers(3, 10)):  # a phrase
            ln = rng.uniform(0.11, 0.26); a, b = int(s * SR), min(n, int((s + ln) * SR))
            if b - a < 64: break
            F1, F2 = VOW[rng.integers(len(VOW))]
            seg = bp(src[a:b], F1 * 0.8, F1 * 1.25) + bp(src[a:b], F2 * 0.85, F2 * 1.2) * 0.6
            out[a:b] += seg * np.hanning(b - a) * rng.uniform(0.5, 1.0) * (1.3 if lively and rng.random() < 0.1 else 1)
            s += ln * rng.uniform(0.9, 1.2)
            if s >= d - 0.1: break
        s += rng.uniform(0.25, 1.2) / (1.5 if lively else 1)
    return out
def murmur(d, kind):
    lively = kind in ('fest', 'end'); nv = 18 if kind == 'fest' else 14 if kind == 'end' else 9
    x = sum(voice_babble(d, rng.uniform(95, 250), lively) * rng.uniform(0.4, 1.0) for _ in range(nv))
    x = lp(x, 2600) + bp(noise(d), 300, 1500) * 0.02 * np.sqrt(np.mean(x ** 2)) / 0.01
    return fades(rms_to(x, -31 if kind == 'fest' else -34 if kind == 'end' else -37), 0.6 if kind == 'end' else 0.25, 0.3)
def shuffle(d):  # a crowd walking: many feet, out of step
    x = np.zeros(int(d * SR) + SR)
    for s in rng.uniform(0, d, int(d * 11)):
        c = step(rng.choice(['stone', 'grass']), rng.uniform(0.1, 0.35), False); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j]
    x = lp(x[:int(d * SR)], 3500)
    return fades(x, 0.4, 0.6)
def drone(d):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t + i) * (1 + 0.3 * np.sin(2 * np.pi * (0.07 + 0.03 * i) * t)) for i, f in enumerate((55, 55.6, 82.4, 116.5))) / 4
    x += lp(noise(d), 120, 2) * 0.6 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t))  # a low breath under it
    return norm(x * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0), 0.5)
def bells(d):  # every church in town: far bells out of step with each other
    x = np.zeros(int(d * SR) + 6 * SR)
    for i, s in enumerate(np.arange(0.2, d, 0.55)):
        b = bell([196, 233, 175, 262, 147][i % 5], 4) * (0.5 + 0.3 * rng.random()); j = int(s * SR); x[j:j + len(b)] += b[:len(x) - j]
    return norm(lp(x, 2500), 0.8)

# ---------------- "In this town" (closest) cues ----------------
POLE = bell(174.6, 4.0, (0.5, 1, 1.19, 1.5, 2.0, 2.51, 2.69, 3.03))     # the pole clock's own bell (F3, a little brighter than the lake tower)
def pole_bell(last=False):
    x = POLE * (0.92 + 0.08 * rng.random())
    c = bp(noise(0.05), 800, 5000) * env(0.05, 0.0003, 0.01); x = x.copy(); x[:len(c)] += c * 0.6        # the clapper's clank on the lip
    t = t_(len(x) / SR); x += np.sin(2 * np.pi * 87 * t) * np.exp(-t / 0.5) * 0.25                     # the iron crown hums under it
    if last:  # the twelfth: struck harder, rings longer
        y = bell(174.6, 6.5, (0.5, 1, 1.19, 1.5, 2.0, 2.51, 2.69, 3.03)); x = fit(x, len(y)) * 0.6 + y * 0.6
    return norm(x, 0.95)
def clunk():  # the minute hand jumps: a heavy latch thump, a click, a short iron ring
    d = 0.6; t = t_(d)
    x = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.07) + bp(noise(d), 200, 2500) * env(d, 0.0005, 0.015) * 0.7
    x += sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / (0.12 / (1 + k))) / (2 + k) for k, f in enumerate((910, 1370, 2240)))
    x[:int(0.03 * SR)] += fit(click(), int(0.03 * SR)) * 0.5
    return norm(x, 0.85)
def iron(d=1.0):  # the iron hand bending: a slow stick-slip groan through metal resonances + a ratchet under it
    d = max(0.35, d); t = t_(d)
    rate = 9 + 14 * np.sin(np.pi * t / d) ** 2 + 4 * np.sin(2 * np.pi * 0.9 * t)
    ph = np.cumsum(rate / SR); pulses = np.diff(np.floor(ph), prepend=0) * (0.5 + 0.5 * rng.random(len(t)))
    res = sum(bp(pulses, f * 0.93, f * 1.07, 2) * a for f, a in ((143, 1.0), (311, 0.8), (523, 0.55), (887, 0.35), (1460, 0.2)))
    groan = bp(noise(d), 90, 420) * (0.5 + 0.5 * np.sin(2 * np.pi * 2.3 * t) ** 2) * 0.05
    rat = np.diff(np.floor(np.cumsum(np.full(len(t), 16.0) / SR)), prepend=0); rat = bp(rat, 2500, 6000) * 0.25
    x = res + groan + rat
    return norm(x * np.minimum(1, t / 0.06) * np.minimum(1, (d - t) / 0.2), 0.75)
def clamp():  # the claw shuts: an iron clank, a thump
    d = 0.9; t = t_(d)
    x = sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / (0.35 / (1 + 0.6 * k))) / (1 + 0.5 * k) for k, f in enumerate((412, 1033, 1687, 2459, 3321)))
    x = x * np.minimum(1, t / 0.001) + np.sin(2 * np.pi * (60 + 50 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.12) * 1.4
    x += bp(noise(d), 800, 7000) * env(d, 0.0003, 0.012) * 1.2
    return norm(x, 0.9)
def lift():  # someone is snatched up: a big downward-pitched rush that rises away
    w = pitch(wav('whoosh_1'), 0.75); d = len(w) / SR; t = t_(d)
    x = w + bp(noise(d), 120, 600) * np.sin(np.pi * np.minimum(1, t / d)) * 0.25
    return norm(x, 0.8)
def bark(n=1):  # Biscuit: a medium dog's "rowf" through three formants, a little breath after
    out = np.zeros(int((0.32 * n + 0.2) * SR))
    for k in range(n):
        d = 0.17 + 0.03 * rng.random(); t = t_(d); f0 = (470 - 190 * (t / d) ** 0.7) * (1 + 0.05 * rng.standard_normal())
        src = 2 * ((np.cumsum(f0 / SR)) % 1) - 1 + rng.standard_normal(len(t)) * 0.35
        x = bp(src, 500, 800) * 1.0 + bp(src, 1200, 1800) * 0.7 + bp(src, 2500, 3300) * 0.35
        x *= np.minimum(1, t / 0.012) * np.exp(-np.maximum(0, t - 0.05) / 0.06)
        j = int(k * 0.32 * SR); out[j:j + len(x)] += x * (1 if k == 0 else 0.8)
    b = bp(noise(0.15), 700, 2500) * env(0.15, 0.02, 0.05) * 0.08; j = int((0.32 * n - 0.1) * SR); out[j:j + len(b)] += b[:len(out) - j]
    return norm(out, 0.85)
def leash():  # webbing snapping taut + the clip ring rattling
    d = 0.5; t = t_(d)
    x = bp(noise(d), 900, 6500) * env(d, 0.0004, 0.018) * 1.3 + bp(noise(d), 150, 700) * env(d, 0.001, 0.03) * 0.6
    ring = sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / 0.09) / (1 + k) for k, f in enumerate((2870, 4130, 5560)))
    x += ring * 0.35
    for s in (0.06, 0.11):  # the ring knocks twice against the clip
        j = int(s * SR); c = ring[:int(0.08 * SR)] * 0.25; x[j:j + len(c)] += c
    return norm(x, 0.8)
def bike():  # Benji's bike going over: a metal clatter, the bell ding of the handlebar, spokes ticking, a thump
    d = 1.4; x = np.zeros(int(d * SR))
    for s in (0.0, 0.07, 0.16, 0.3, 0.42):
        dd = 0.45; t = t_(dd); fs = rng.uniform(600, 3800, 4)
        r = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / rng.uniform(0.04, 0.15)) for f in fs) / 4 + bp(noise(dd), 1500, 7000) * env(dd, 0.0003, 0.01)
        j = int(s * SR); x[j:j + len(r)] += r * rng.uniform(0.6, 1.0)
    t = t_(d); x += np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.1) * 0.8                                  # frame hits the road
    for s in np.arange(0.5, 1.3, 0.06 + 0.0):                                                            # the wheel spinning down
        j = int(s * SR); c = hp(noise(0.006), 3000) * 0.12 * (1.3 - s); x[j:j + len(c)] += c
    ding = bell(2100, 0.8, (1, 2.4, 3.9)) * 0.15; j = int(0.1 * SR); x[j:j + len(ding)] += ding[:len(x) - j]
    return norm(x, 0.85)
def splat():  # the pie, face down
    d = 0.5; t = t_(d)
    x = lp(noise(d), 1200) * env(d, 0.002, 0.06) * 1.2 + bp(noise(d), 200, 900) * env(d, 0.001, 0.1)
    for k in range(5):
        bt = t_(0.05); f0 = rng.uniform(250, 600); b = np.sin(2 * np.pi * f0 * bt * (1 + 2 * bt)) * np.exp(-bt / 0.02) * 0.2
        j = int(rng.uniform(0.02, 0.25) * SR); x[j:j + len(b)] += b
    return norm(x, 0.8)
def alarm():  # bedside alarm: two pairs of square beeps
    x = np.zeros(int(1.2 * SR))
    for s in (0, 0.14, 0.55, 0.69):
        t = t_(0.09); b = np.sign(np.sin(2 * np.pi * 2048 * t)) * np.minimum(1, t / 0.003) * np.minimum(1, (0.09 - t) / 0.003); j = int(s * SR); x[j:j + len(b)] += b
    return norm(lp(x, 6000), 0.5)
def tick1(tock=False):  # one tick (or the lower tock) of the clock's escapement
    d = 0.06; t = t_(d)
    x = bp(noise(d), 1700 if tock else 2500, 7000) * env(d, 0.0003, 0.004) + np.sin(2 * np.pi * (900 if tock else 1300) * t) * np.exp(-t / 0.008) * 0.4
    return norm(x, 0.7)
def stampede(d):  # the whole town running: a carpet of running feet on the road, out of step
    x = np.zeros(int(d * SR) + SR)
    for s in rng.uniform(0, d, int(d * 26)):
        c = step('stone', rng.uniform(0.15, 0.45), True); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j]
    x = lp(x[:int(d * SR)], 4500) + lp(noise(d), 250) * 0.03
    return fades(rms_to(x, -27), 0.25, 0.4)
def kids(d):  # kids in the race: high voices, shouts and laughs
    x = sum(voice_babble(d, rng.uniform(260, 420), True) * rng.uniform(0.5, 1.0) for _ in range(5))
    for s in np.arange(rng.uniform(0.1, 0.4), d - 0.4, rng.uniform(0.45, 0.8)):  # a "wheee" / a shout glide now and then
        dd = rng.uniform(0.25, 0.45); t = t_(dd); f = rng.uniform(380, 560) * (1 + 0.35 * np.sin(np.pi * t / dd))
        v = 2 * ((np.cumsum(f / SR)) % 1) - 1; v = (bp(v, 700, 1100) + bp(v, 1900, 2800) * 0.5) * np.sin(np.pi * t / dd) * 0.3
        j = int(s * SR); x[j:j + len(v)] += v[:len(x) - j]
    return fades(rms_to(lp(x, 4000), -33), 0.15, 0.3)

# ---------------- boat2: "Dad's New Boat" (the sea, the boat, the tarp, the rope, the monster) ----------------
# Ported from ../boat/src/audio.py (all synthesized here, plus the same sfx/ library: cloth, whoosh, wood_knock, bodyfall).
# Levels are set for THIS (the lake's) mix bus: fx * 0.75 and bed * 0.75 under the voice. The cue ids are placed by
# web/story/cues.js (on words, and only while their source is on screen).
def add(dst, clip, s):
    j = int(round(s * SR))
    if j < 0: clip, j = clip[-j:], 0
    clip = clip[:max(0, len(dst) - j)]; dst[j:j + len(clip)] += clip
def ringb(fs, d, decay):  # a struck body: sines with their own decays
    t = t_(d); return sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / (decay / (1 + 0.4 * k))) / (1 + 0.5 * k) for k, f in enumerate(fs))
def slow(d, rate, lo=0.0, hi=1.0):  # a smooth random control curve (rate in Hz), lo..hi
    n = int(d * SR); k = max(4, int(d * rate) + 3)
    y = np.interp(np.arange(n) / SR * rate, np.arange(k), rng.uniform(0, 1, k))
    return lo + (hi - lo) * lp(np.pad(y, (SR // 4, 0), mode='edge'), max(0.5, rate * 2), 2)[SR // 4:]
def space(x, wet=0.25, ms=(37, 71, 113)):  # a little early-reflection slap
    y = x.copy()
    for k, m in enumerate(ms): add(y, lp(x, 3500 - 700 * k) * wet / (1 + k), m / 1000)
    return y
def slap(a=1.0):  # one small wave slapping a hull or a piling
    d = 0.5; t = t_(d); f = rng.uniform(170, 320)
    x = bp(noise(d), f, f * 4.5) * env(d, 0.015, 0.09) * 1.2 + np.sin(2 * np.pi * (f * 0.5) * t * (1 - 0.3 * t)) * np.exp(-t / 0.05) * 0.3
    x += bp(noise(d), 900, 4000) * np.exp(-np.maximum(0, t - 0.04) / 0.12) * (t > 0.04) * 0.22
    return x * a
def sea_waves(d, wash_=1.0, laps=1.0, lap_rate=1.3, swell_s=4.5, low=1.0):  # the sea along the quay: low body, swells, slaps
    n = int(d * SR); x = np.zeros(n + 3 * SR)
    x[:n] += lp(noise(d), 260, 2) * slow(d, 0.25, 0.4, 1.0) * 1.6 * low
    s = rng.uniform(-1.5, 0.5)
    while s < d:
        L = rng.uniform(2.2, 3.6); tt = t_(L); e = np.minimum(1, tt / (L * 0.35)) ** 2 * np.exp(-np.maximum(0, tt - L * 0.35) / (L * 0.3))
        add(x, bp(noise(L), rng.uniform(280, 420), rng.uniform(1600, 2600)) * e * rng.uniform(0.5, 1.0) * wash_, max(0, s)); s += swell_s * rng.uniform(0.7, 1.3)
    s = rng.uniform(0, 0.6)
    while s < d and laps > 0:
        add(x, slap(rng.uniform(0.4, 1.0) * laps), s); s += lap_rate * rng.uniform(0.5, 1.5)
    return x[:n]
def surf(a=1.0):  # a wave breaking on rocks
    d = 2.6; t = t_(d); e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.25) / 0.7)
    x = lp(noise(d), 2600) * e + np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.2) * 0.5 * np.minimum(1, t / 0.05)
    x += bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.3) / 0.6) * (t > 0.3) * 0.35
    return x * a
def wind(d, strength=1.0, whistle=0.3, rate=0.35):
    g = slow(d, rate, 0.25, 1.0) ** 1.5
    x = bp(noise(d), 180, 420) * slow(d, rate * 1.3, 0.3, 1.0) + bp(noise(d), 420, 950) * g + bp(noise(d), 950, 2200) * g ** 2 * 0.7
    x += bp(noise(d), 820, 900, 3) * g ** 3 * whistle * 6 + bp(noise(d), 1250, 1330, 3) * g ** 3 * whistle * 3
    return x * strength
def bubble():
    d = rng.uniform(0.02, 0.05); t = t_(d); f = rng.uniform(380, 1200)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / d) / SR)) * np.exp(-t / (d * 0.35))
def bcreak(d=0.9, lo=300, hi=1500, rate=(14, 20)):  # a stick-slip creak (wood, rope)
    d = max(0.2, d); t = t_(d); r = rate[0] + rate[1] * np.sin(np.pi * t / d) ** 2 * (0.8 + 0.4 * rng.random())
    pulses = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.6 + 0.4 * rng.random(len(t)))
    x = bp(pulses, lo, hi, 2) + bp(pulses, hi * 1.6, hi * 2.4, 2) * 0.3
    return norm(x * np.sin(np.pi * t / d) ** 0.7, 0.6)
def boat_creak(d=1.1):  # a wooden hull working on the water: a low groan and a soft knock
    x = bcreak(d, 140, 620, (9, 16)); add(x, bcreak(d * 0.7, 380, 1100, (18, 25)) * 0.35, rng.uniform(0, d * 0.3))
    add(x, lp(pitch(wav('wood_knock_1'), 0.7), 1500) * 0.3, rng.uniform(0.1, d * 0.6))
    return norm(fades(x, 0.05, 0.15), 0.6)
def wash(d=1.2):  # water rushing along a moving hull (the bow wave)
    x = bp(noise(d), 300, 2500) * slow(d, 1.5, 0.5, 1.0) + lp(noise(d), 300) * 0.6
    for b in rng.uniform(0, d, int(d * 12)): add(x, bubble() * 0.15, b)
    return norm(fades(x, 0.25, 0.4), 0.6)
def bubbles(d=1.3):  # the water boiling up round him
    d = max(0.4, d); x = np.zeros(int(d * SR) + SR); dens = np.linspace(15, 55, 20)
    for k in range(20):
        a = k * d / 20
        for b in rng.uniform(a, a + d / 20, int(dens[k] * d / 20)): add(x, bubble() * rng.uniform(0.3, 1.0), b)
    x += fit(lp(noise(d + 1), 400) * 0.15 * np.minimum(1, t_(d + 1) / d), len(x))
    return norm(fades(x[:int(d * SR)], 0.05, 0.2), 0.6)
def bsplash(size=1.0):  # into the water: the plunge, the bloop, the droplets falling back
    d = 0.6 + 0.9 * size; t = t_(d)
    x = lp(noise(d), 900 + 2200 * size) * env(d, 0.004, 0.06 + 0.12 * size) * 1.3
    x += bp(noise(d), 300, 1200) * env(d, 0.01, 0.15 + 0.2 * size) * 0.6
    x += np.sin(2 * np.pi * np.cumsum((110 - 55 * np.minimum(1, t / 0.2)) / SR)) * np.exp(-t / 0.12) * 0.5 * size
    for s in 0.12 + rng.uniform(0, 0.7 * size + 0.15, int(12 + 26 * size)) ** 1.3:
        add(x, bp(noise(0.02), 1500, 7000) * env(0.02, 0.0002, 0.003) * rng.uniform(0.1, 0.4), s); add(x, bubble() * rng.uniform(0.05, 0.2), s)
    return norm(x, 0.9)
def rope_slap():  # the rope smacks the water
    d = 0.5; x = hp(noise(d), 700) * env(d, 0.0005, 0.018) * 1.2
    add(x, bsplash(0.35) * 0.6, 0.01); return norm(x, 0.8)
def churn(d=1.0):  # his legs kicking at the water while he climbs
    d = max(0.3, d); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.02, d, 0.24): add(x, bsplash(0.22) * rng.uniform(0.4, 0.8), s + rng.uniform(-0.03, 0.03))
    return norm(fades(x[:int(d * SR)], 0.02, 0.2), 0.6)
def growl(d):  # the creature: a deep saw growl with harmonics a phone speaker can play (never a stinger)
    d = max(0.8, d); t = t_(d); f0 = 31 + 5 * np.sin(2 * np.pi * 0.11 * t + 1.0) + 2 * slow(d, 0.7)
    saw = 2 * ((np.cumsum(f0 / SR)) % 1) - 1
    a = np.abs(lp(rng.standard_normal(len(t)), 9, 2)); am = 0.45 + 0.55 * a / (np.percentile(a, 90) + 1e-9)
    body = lp(saw * np.clip(am, 0, 1.4), 240, 4); mid = bp(np.tanh(3 * body), 80, 600, 2) * 1.6
    x = body + mid + np.sin(2 * np.pi * np.cumsum((26 + 3 * np.sin(2 * np.pi * 0.07 * t)) / SR)) * 0.5 + lp(noise(d), 110) * 0.7
    return norm(fades(x, 0.15, 0.4), 0.8)
def jaws_rise():  # the mouth bursts up out of the water: a column of water and the spray coming down
    d = 2.4; t = t_(d)
    x = lp(noise(d), 3000) * env(d, 0.05, 0.45) * 1.2 + np.sin(2 * np.pi * np.cumsum((70 - 30 * np.minimum(1, t / 0.4)) / SR)) * env(d, 0.03, 0.35) * 0.8
    for s in 0.25 + rng.uniform(0, 1.8, 90) ** 1.2:
        add(x, bp(noise(0.03), 1200, 7000) * env(0.03, 0.0002, 0.005) * rng.uniform(0.1, 0.35) * (1.6 - min(1.5, s) / 1.5), s)
    return norm(x, 0.9)
def jaws_snap():  # SNAP: the jaws shut on empty water: a heavy clack, a deep thump, the water slammed flat
    d = 2.0; t = t_(d)
    clack = bp(noise(d), 250, 3200) * env(d, 0.0005, 0.02) * 1.4 + ringb((170, 310, 520), d, 0.07) * 0.6
    thump = np.sin(2 * np.pi * np.cumsum((60 * np.exp(-t / 0.08) + 34) / SR)) * env(d, 0.002, 0.35) * 1.2
    x = clack + thump; add(x, lp(noise(d), 1500) * env(d, 0.01, 0.35) * 0.9, 0.03)
    for s in 0.12 + rng.uniform(0, 1.0, 40) ** 1.3: add(x, bp(noise(0.02), 1500, 7000) * env(0.02, 0.0002, 0.004) * rng.uniform(0.05, 0.25), s)
    return norm(x, 0.95)
def gust(d=2.2):  # the gust that rips the tarp: rising fast, whistling in the banners
    g = np.minimum(1, t_(d) / 0.35) * (0.7 + 0.3 * slow(d, 2.0))
    return norm(fades(wind(d, 1.0, 0.6, 1.2) * g, 0.1, 0.4), 0.8)
def flap_pop(a=1.0):
    d = 0.12; return (bp(noise(d), 180, 2600) * env(d, 0.002, 0.025) + hp(noise(d), 3000) * env(d, 0.0003, 0.003) * 0.6) * a
def tarp_flap(d=0.8, rate=9.0):  # a big plastic tarp flapping in the wind
    d = max(0.3, d); x = np.zeros(int(d * SR) + SR); s = 0.0
    while s < d: add(x, flap_pop(rng.uniform(0.4, 1.0)), s); s += 1 / (rate * rng.uniform(0.7, 1.3))
    x += fit(bp(noise(d + 1), 300, 2500), len(x)) * 0.15
    return norm(fades(x[:int(d * SR)], 0.02, 0.15), 0.7)
def tarp_rip():  # the tarp tears off its ties: a dense crackling tear, then it flies
    d = 0.9; t = t_(d); dens = 200 + 1400 * np.sin(np.pi * np.clip(t / 0.55, 0, 1)) ** 1.5 * (t < 0.55)
    imp = (rng.random(len(t)) < dens / SR) * rng.uniform(0.3, 1, len(t))
    x = bp(imp, 1300, 6500) * 3 + bp(noise(d), 500, 2500) * np.sin(np.pi * np.clip(t / 0.6, 0, 1)) * 0.25
    add(x, tarp_flap(0.5, 11) * 0.5, 0.45)
    return norm(x, 0.8)
def tarp_whump():  # Dad yanks the flap down: one heavy cloth pull and the landing
    d = 0.7; t = t_(d); sh = np.sin(np.pi * np.clip(t / 0.4, 0, 1)) ** 1.5
    x = bp(noise(d), 160, 2000) * sh + np.sin(2 * np.pi * 70 * t) * np.exp(-np.maximum(0, t - 0.36) / 0.06) * (t > 0.36) * 0.6
    return norm(x, 0.75)
def sail_whump():  # the sail fills: the cloth cracks taut, the boom creaks
    d = 1.4; t = t_(d)
    x = lp(noise(d), 1600) * np.sin(np.pi * np.clip(t / 0.25, 0, 1)) * (t < 0.25) + np.sin(2 * np.pi * 66 * t) * np.exp(-np.maximum(0, t - 0.2) / 0.12) * (t > 0.2) * 0.8
    add(x, flap_pop(0.9), 0.2); add(x, tarp_flap(0.6, 6) * 0.3, 0.35); add(x, bcreak(0.8, 250, 900) * 0.5, 0.4)
    return norm(x, 0.8)
def rush(d=1.6):  # falling through the air: the wind in his ears
    t = t_(d); g = (t / d) ** 1.2
    x = bp(noise(d), 300, 1800) * g * (1 + 0.3 * np.sin(2 * np.pi * 11 * t)) + lp(noise(d), 200) * g * 0.6
    return norm(fades(x, 0.05, 0.08), 0.7)
def glint():  # the glasses spinning off: a small fast whoosh and a tiny glassy tick
    w = pitch(wav('whoosh_2'), 1.6); return norm(w + fit(ringb((4200, 6100), 0.1, 0.02) * 0.2, len(w)), 0.5)
def rope_whip():  # a coil of rope thrown: a swish with a zip
    d = 0.45; t = t_(d); sh = np.sin(np.pi * t / d) ** 2
    x = bp(noise(d), 500, 3500) * sh + bp(noise(d), 2500, 7000) * sh ** 3 * (1 + np.sin(2 * np.pi * 40 * t)) * 0.3
    return norm(x, 0.65)
def rope_grab():  # his hands close on the wet rope
    d = 0.4; x = bp(noise(d), 700, 4000) * env(d, 0.003, 0.05) + fit(wav('cloth_2'), int(d * SR)) * 0.4
    add(x, bcreak(0.25, 400, 1200) * 0.5, 0.05); return norm(x, 0.65)
def rope_creak(d=1.5):  # the rope takes his weight over the rail: stick-slip creaks with fibre crackle
    d = max(0.4, d); x = bcreak(d, 330, 1150, (10, 22)) + bcreak(d, 600, 1700, (6, 14)) * 0.4
    imp = (rng.random(len(x)) < 25 / SR) * rng.uniform(0.2, 1, len(x)); x += bp(imp, 3000, 8000) * 2
    return norm(x, 0.65)
def knife_saw(d=0.95):  # the fishing knife sawing the mooring line: back-and-forth rasps, fibres popping
    d = max(0.3, d); x = np.zeros(int(d * SR) + SR); s = 0.0; k = 0
    while s < d - 0.05:
        L = rng.uniform(0.13, 0.19); t = t_(L)
        r = bp(noise(L), 1600 if k % 2 else 2100, 6500) * (0.55 + 0.45 * np.abs(np.sin(2 * np.pi * (80 + 20 * k % 3) * t))) * np.sin(np.pi * t / L) ** 0.8
        add(x, r * (0.8 if k % 2 else 1.0), s); s += L + 0.02; k += 1
    imp = (rng.random(len(x)) < 35 / SR) * rng.uniform(0.2, 1, len(x)); x += bp(imp, 2500, 8000) * 1.5
    return norm(fades(x[:int(d * SR)], 0.01, 0.05), 0.6)
def rope_snap():  # the line parts: a crack, a twang, the end slapping the deck
    d = 0.9; t = t_(d)
    x = hp(noise(d), 1500) * env(d, 0.0003, 0.004) * 1.5 + np.sin(2 * np.pi * np.cumsum((230 - 90 * np.minimum(1, t / 0.25)) / SR)) * np.exp(-t / 0.18) * 0.5
    add(x, lp(noise(0.15), 900) * env(0.15, 0.002, 0.03) * 0.8, 0.17)
    return norm(x, 0.8)
def page():  # paper: a swish and a soft flap
    d = 0.42; t = t_(d); sh = np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 1.5
    x = bp(noise(d), 1500, 7500) * sh * 0.5 + bp(noise(d), 300, 1500) * sh * 0.4
    for s in rng.uniform(0.03, 0.3, 9): add(x, bp(noise(0.008), 2500, 9000) * env(0.008, 0.0002, 0.0015) * rng.uniform(0.3, 1), s)
    add(x, lp(noise(0.08), 500) * env(0.08, 0.002, 0.02) * 0.9, 0.3)
    return norm(x, 0.6)
def glass_tap(a=1.0): return ringb((1450, 2650, 3900, 5600), 0.9, 0.3) * a  # a thick glass bowl: a low clear ring
def bowl():  # the mayor lifts the bowl: the glass rings once, the paper names shift inside
    x = np.zeros(int(1.0 * SR)); add(x, glass_tap(0.5), 0.0); add(x, page() * 0.8, 0.05); add(x, page() * 0.5, 0.3)
    return norm(x, 0.6)
def bowl_tap():  # the bowl's rim touches the rail: a dull knock and the glass ringing
    x = np.zeros(int(0.9 * SR)); add(x, glass_tap(0.5) + fit(lp(noise(0.1), 700) * env(0.1, 0.001, 0.02), int(0.9 * SR)) * 0.8, 0.0)
    return norm(x, 0.55)
def jingle():  # the brass boat key and its ring
    x = np.zeros(int(0.8 * SR))
    for s in np.sort(rng.uniform(0, 0.3, 9)): add(x, ringb(rng.uniform(2600, 6500) * np.array([1, 1.5, 2.3]), 0.3, rng.uniform(0.04, 0.09)) * rng.uniform(0.3, 1), s)
    return norm(x, 0.55)
def coins():  # a few coins tipped out of the wallet onto the wooden table
    x = np.zeros(int(0.9 * SR))
    for s in np.sort(rng.uniform(0, 0.35, 6)): add(x, ringb(rng.uniform(3200, 5200) * np.array([1, 1.41, 2.2]), 0.25, rng.uniform(0.03, 0.06)) * rng.uniform(0.3, 1), s)
    add(x, lp(noise(0.06), 900) * env(0.06, 0.001, 0.012) * 0.5, 0.0)
    return norm(x, 0.5)
def plate():  # the plate set down on the wooden table
    d = 0.5; t = t_(d); return norm(ringb((2300, 3700, 5200), d, 0.05) * 0.25 + lp(noise(d), 900) * env(d, 0.001, 0.02) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.03) * 0.4, 0.6)
def sizzle(d=1.0):  # pancake batter in the pan
    d = max(0.4, d); x = hp(noise(d), 2800) * 0.25 * slow(d, 3, 0.6, 1.0)
    imp = (rng.random(int(d * SR)) < 50 / SR) * rng.uniform(0.2, 1, int(d * SR)); x += bp(imp, 2000, 9000) * 2
    return norm(fades(x, 0.15, 0.3), 0.45)
def brush(d=0.7):  # a wet paint brush on the hull boards: three strokes
    x = np.zeros(int(d * SR) + SR)
    for s in (0.0, 0.24, 0.46):
        L = 0.2; t = t_(L); add(x, bp(noise(L), 1200, 5000) * np.sin(np.pi * t / L) ** 1.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * t)), s)
    return norm(x[:int(d * SR)], 0.5)
def crack():  # the old hull splitting on the rocks: a crunch of splintering planks
    d = 1.0; t = t_(d); x = bp(noise(d), 100, 900) * env(d, 0.002, 0.12) * 1.2
    dens = 1500 * np.exp(-t / 0.2); imp = (rng.random(len(t)) < dens / SR) * rng.uniform(0.2, 1, len(t)); x += bp(imp, 1200, 6000) * 3
    add(x, bcreak(0.5, 600, 1800, (40, 40)) * 0.6, 0.12)
    return norm(x, 0.9)
def crate():  # a wooden fish crate set down on the stones: a knock with a little ring
    d = 0.5; t = t_(d)
    return norm(np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.06) + bp(noise(d), 200, 2500) * env(d, 0.0005, 0.015) * 0.7 + ringb((620, 1130), d, 0.05) * 0.3, 0.85)
def deck_thud():  # a body landing on the deck boards
    x = lp(norm(wav('bodyfall_0'), 0.9), 3500); add(x, lp(pitch(wav('wood_knock_3'), 0.75), 2500) * 0.5, 0.0); return norm(x, 0.85)
def blanket():  # she climbs in under the blanket: a soft cloth rustle, two movements
    x = np.zeros(int(1.0 * SR)); add(x, lp(norm(wav('cloth_0'), 0.6), 3000), 0.0); add(x, lp(norm(wav('cloth_2'), 0.4), 2500) * 0.6, 0.35)
    return norm(x, 0.5)
def scuffle():  # boots shoving on the planks: three quick scrapes
    x = np.zeros(int(0.8 * SR))
    for s in (0.0, 0.17, 0.36): add(x, pitch(STEPS['wood'][int(rng.integers(3))], rng.uniform(0.85, 1.0)) * rng.uniform(0.6, 1.0), s)
    add(x, lp(norm(wav('cloth_2'), 0.4), 3000) * 0.5, 0.08)
    return norm(x, 0.8)
def sea_bed(kind, d):  # 'waves' cue: the harbour water (calm), the open sea at sunset (swell + wash)
    if kind == 'sea': x = rms_to(sea_waves(d, 1.0, 0.6, 1.8, 3.5), -38) + rms_to(wash(d), -46)
    elif kind == 'heavy': x = rms_to(sea_waves(d, 1.4, 0.5, 1.0, 2.5), -36)
    else: x = rms_to(sea_waves(d, 0.8, 0.7), -39)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
def wind_bed(d): return fades(rms_to(wind(d, 1.0, 0.25, 0.3), -45), 0.03, 0.05)

# ---------------- s7: "The Claw" (the sky claw, the CLINK, the arcade machine, the butter, the fountain) ----------------
# All synthesized (no new files in sfx/). Placed by web/story/cues.js on words, and only while the source is on screen.
# Levels sit in the same buses as boat2 (fx * 0.75, bed * 0.75, ducked under the voice); GAIN below.
def coin_ring(f, d=0.6, dec=0.11):  # a quarter: a bright struck disc (inharmonic partials of a thin plate)
    return ringb((f, f * 2.32, f * 3.86, f * 5.43), d, dec)
def clink(big=False):
    # a quarter going into a claw machine: the tink on the slot lip, two bounces in the coin mech, the drop into the box.
    # big (the cloud's CLINK): the same coin, a third lower, with a sub thump and a long tail (it rings round the whole sky).
    d = 1.0; x = np.zeros(int(d * SR))
    f = 3050 * rng.uniform(0.98, 1.02)
    add(x, coin_ring(f, 0.6, 0.12) + fit(hp(noise(0.01), 4000) * env(0.01, 0.0002, 0.0015) * 0.8, int(0.6 * SR)), 0.0)
    add(x, coin_ring(f * 1.07, 0.35, 0.05) * 0.35, 0.075)
    add(x, coin_ring(f * 0.96, 0.3, 0.04) * 0.22, 0.118)
    t = t_(0.3); box = np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03) * 0.5 + lp(noise(0.3), 1200) * env(0.3, 0.001, 0.012) * 0.5
    add(x, box + fit(coin_ring(1900, 0.3, 0.03) * 0.15, len(t)), 0.24)
    if not big: return norm(x, 0.8)
    y = pitch(x, 0.72); n = int(3.2 * SR); y = fit(y, n); tt = t_(3.2)
    out = y.copy()
    for k, ms in enumerate((0.13, 0.27, 0.43, 0.62, 0.86, 1.15)):  # the sky throws it back
        add(out, lp(y, 5000 - 650 * k) * (0.42 / (1 + 0.75 * k)), ms)
    out += np.sin(2 * np.pi * np.cumsum((52 * np.exp(-tt / 0.5) + 36) / SR)) * np.exp(-tt / 0.55) * np.minimum(1, tt / 0.004) * 0.7  # sub thump
    out += bp(noise(3.2), 2500, 7000) * np.exp(-tt / 0.9) * 0.03  # air
    return norm(fades(out, 0.001, 0.4), 0.9)
CLINK_S, CLINK_B = clink(False), clink(True)
def rattle(d=0.8, small=False):
    # the claw's metal rattle: prong hinges and the hub knocking as it wobbles (a 3 Hz sway), a low groan of the cable mount.
    d = max(0.3, d); x = np.zeros(int(d * SR) + SR); s = rng.uniform(0, 0.02); tt = t_(d)
    sway = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * 2.6 * tt + 0.3))
    k = 1.7 if small else 1.0
    while s < d - 0.03:
        a = np.interp(s, tt, sway) * rng.uniform(0.35, 1.0)
        f0 = rng.choice([780, 1130, 1490, 2210]) * k * rng.uniform(0.97, 1.03)
        add(x, (ringb((f0, f0 * 1.53, f0 * 2.41), 0.12, 0.035) + bp(noise(0.12), 1500, 7000) * env(0.12, 0.0002, 0.004)) * a, s)
        s += rng.uniform(0.03, 0.09)
    if not small: x[:int(d * SR)] += iron(d) * 0.25
    return norm(fades(x[:int(d * SR)], 0.01, 0.12), 0.7)
def whine(d=1.5, mode='up'):
    # the cable winch: a geared motor (a buzzy tone + its harmonics), ratchet clicks at a rate tied to the speed, the cable hiss.
    # mode: 'up' (reeling in: the pitch climbs as it loads), 'down' (paying out: the pitch sags), 'fast' (a quick lunge).
    d = max(0.4, d); t = t_(d); u = t / d
    if mode == 'fast': f = 210 + 190 * np.minimum(1, u * 2.5) - 60 * np.maximum(0, u - 0.6)
    elif mode == 'down': f = 230 - 50 * u + 6 * np.sin(2 * np.pi * 0.8 * t)
    else: f = 165 + 70 * u ** 0.7 + 5 * np.sin(2 * np.pi * 0.9 * t)
    ph = np.cumsum(f / SR); saw = 2 * (ph % 1) - 1
    x = bp(saw, 150, 1400) * 0.6 + np.sin(2 * np.pi * ph * 3) * 0.18 + np.sin(2 * np.pi * ph * 5.02) * 0.08
    rat = np.diff(np.floor(ph / 9), prepend=0); x += bp(rat, 1800, 5000) * 2.0  # the ratchet
    x += bp(noise(d), 900, 3500) * 0.05 * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * t))  # cable through the guide
    a = np.minimum(1, t / (0.06 if mode == 'fast' else 0.18)) * np.minimum(1, (d - t) / 0.25)
    return norm(lp(x, 3200) * a, 0.6)
def squeak(d=0.32):  # butter: a slick rubbery squeak (stick-slip on a greased coat) and a wet smear under it
    d = d * rng.uniform(0.85, 1.15); t = t_(d); u = t / d
    f = rng.uniform(820, 1050) * (1 + 0.55 * np.sin(np.pi * u * 0.9)) * (1 + 0.04 * np.sin(2 * np.pi * 38 * t))
    ph = np.cumsum(f / SR); v = np.sin(2 * np.pi * ph) + 0.35 * np.sin(4 * np.pi * ph) + 0.12 * np.sin(6 * np.pi * ph)
    am = (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 42 * t))) * np.sin(np.pi * u) ** 0.8
    smear = bp(noise(d), 500, 3000) * np.sin(np.pi * u) * 0.25
    return norm(v * am * 0.8 + smear, 0.6)
def slide(d=0.8):  # Mia skidding across the floor on a buttered coat: a long slick hiss with squeaks in it
    d = max(0.3, d); t = t_(d); x = bp(noise(d), 700, 4500) * np.sin(np.pi * t / d) ** 0.6 * (0.6 + 0.4 * slow(d, 6))
    for s in (0.05, d * 0.45): add(x, squeak(0.25) * 0.6, s)
    return norm(fades(x, 0.02, 0.15), 0.55)
def zipper(d=0.55):  # zipping the raincoat up: the slider clicking over the teeth, faster as it goes
    x = np.zeros(int(d * SR)); s = 0.0; k = 0
    while s < d - 0.02:
        add(x, bp(noise(0.012), 2500, 8000) * env(0.012, 0.0002, 0.0018) * rng.uniform(0.5, 1.0), s); k += 1
        s += 0.022 - 0.012 * (s / d)
    x += bp(noise(d), 1500, 6000) * np.sin(np.pi * t_(d) / d) * 0.06
    return norm(x, 0.55)
# the claw machine's attract tune (chiptune through the cabinet speaker). `off` = seconds into the tune, so the pieces of a
# tune heard across several cuts carry on where the last one stopped.
TUNE_BPM = 150; TUNE_B = 60 / TUNE_BPM / 2
TUNE_MEL = [12, 16, 19, 24, 19, 16, 12, 16, 14, 17, 21, 26, 21, 17, 14, 11, 12, 16, 19, 24, 26, 24, 21, 19, 17, 21, 19, 16, 14, 11, 12, None]
TUNE_BASS = [0, 0, 7, 7, 2, 2, 7, 7, 0, 0, 5, 5, 7, 7, 0, None]
def attract_tune(d, off=0.0):
    n = int(d * SR); x = np.zeros(n + SR); k0 = int(np.floor(off / TUNE_B))
    for k in range(k0, int(np.ceil((off + d) / TUNE_B)) + 1):
        s = k * TUNE_B - off
        for f_, nn, amp, dd in ((1, TUNE_MEL[k % len(TUNE_MEL)], 0.5, TUNE_B * 0.85), (0.5, TUNE_BASS[(k // 2) % len(TUNE_BASS)], 0.45, TUNE_B * 1.95)):
            if nn is None or (f_ == 0.5 and k % 2): continue
            fr = 261.6 * 2 ** (nn / 12) * f_; tt = t_(dd)
            sq = np.sign(np.sin(2 * np.pi * fr * tt)) * (0.5 if f_ == 1 else 0.7) + (np.sign(np.sin(2 * np.pi * fr * 2.005 * tt)) * 0.15 if f_ == 1 else 0)
            e = np.minimum(1, tt / 0.004) * np.exp(-tt / (0.12 if f_ == 1 else 0.2))
            j = int(round(s * SR))
            if j + len(tt) <= 0 or j >= n: continue
            add(x, sq * e * amp, s)
    x = x[:n]
    x = bp(x, 300, 3800) + lp(x, 200) * 0.3   # a small cabinet speaker
    return fades(rms_to(x, -32), 0.08, 0.15)
def buzzer():  # TRY AGAIN: two flat square blasts, the second longer and lower
    x = np.zeros(int(1.1 * SR))
    for s, f, d in ((0.0, 233, 0.26), (0.32, 185, 0.6)):
        t = t_(d); v = np.sign(np.sin(2 * np.pi * f * t)) + 0.6 * np.sign(np.sin(2 * np.pi * f * 1.5 * t))
        add(x, v * np.minimum(1, t / 0.005) * np.minimum(1, (d - t) / 0.02), s)
    return norm(lp(hp(x, 120), 2800), 0.6)
def formant_voice(f0, d, F, bw=0.18, breath=0.1):  # a glottal saw through formant bands; F = [(F1, F2, F3) at the start, at the end]
    t = t_(d); u = t / d
    ph = np.cumsum(f0 / SR) if np.ndim(f0) else np.cumsum(np.full(len(t), f0) / SR)
    src = 2 * (ph % 1) - 1 + rng.standard_normal(len(t)) * breath
    out = np.zeros(len(t)); seg = max(1, len(t) // 12)
    for a in range(0, len(t), seg):  # formants glide: filter in short blocks with overlap-free crossfade is enough at this level
        b = min(len(t), a + seg + 256); m = (a + b) / 2 / len(t)
        Fs = [F[0][q] + (F[1][q] - F[0][q]) * m for q in range(3)]
        y = sum(bp(src[a:b], fq * (1 - bw), fq * (1 + bw)) * g for fq, g in zip(Fs, (1.0, 0.6, 0.3)))
        w = np.ones(b - a); w[-min(256, b - a):] = np.linspace(1, 0, min(256, b - a))
        if a: w[:min(256, b - a)] = np.linspace(0, 1, min(256, b - a))
        out[a:b] += y * w
    return out
def moo(d=1.5):  # the cow on the school roof: a long low "mmm-ooo" that swells and falls (far off: lowpassed)
    d = max(0.6, d); t = t_(d); u = t / d
    f0 = 118 + 32 * np.sin(np.pi * np.minimum(1, u * 1.3)) - 18 * np.maximum(0, u - 0.75)
    v = formant_voice(f0, d, [(300, 900, 2300), (420, 780, 2400)], 0.2, 0.15)
    v = lp(v, 400) * np.maximum(0, 1 - u * 4) + v * np.minimum(1, u * 4)   # closed "mm" opening into "oo"
    e = np.minimum(1, t / min(0.25, d * 0.25)) * np.minimum(1, (d - t) / min(0.35, d * 0.35))
    return norm(lp(v * e, 2500), 0.7)
def burp():  # Kyle: a rough low "uhrp" (irregular glottal pulses through an "uh")
    d = 0.45; t = t_(d); u = t / d
    f0 = (88 - 18 * u) * (1 + 0.12 * lp(rng.standard_normal(len(t)), 40) / 0.1)
    v = formant_voice(np.clip(f0, 50, 140), d, [(620, 1150, 2500), (520, 980, 2400)], 0.22, 0.3)
    v *= (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.minimum(1, t / 0.02) * np.exp(-np.maximum(0, t - 0.2) / 0.08)
    return norm(lp(v, 3000), 0.75)
def clap(n=4):  # a kid's claps: small hands, quick
    x = np.zeros(int((0.2 * n + 0.3) * SR))
    for k in range(n):
        d = 0.06; c = bp(noise(d), 900, 5500) * env(d, 0.0004, 0.009) + bp(noise(d), 1100, 1600, 3) * env(d, 0.0004, 0.02) * 0.8
        add(x, c * rng.uniform(0.75, 1.0), k * rng.uniform(0.17, 0.21))
    return norm(x, 0.7)
def scrape(d=0.7):  # the spatula scraping the empty plastic butter tub: two strokes, a hollow plastic note under them
    x = np.zeros(int(d * SR) + SR)
    for s, L in ((0.0, 0.3), (0.36, 0.3)):
        t = t_(L); st = 0.55 + 0.45 * np.abs(np.sin(2 * np.pi * rng.uniform(55, 75) * t))
        add(x, (bp(noise(L), 1400, 6000) * st + ringb((690, 1530), L, 0.06) * 0.15) * np.sin(np.pi * t / L) ** 0.7, s)
    return norm(x[:int(d * SR)], 0.55)
def tink():  # a spoon on a cereal bowl: a small ceramic tick
    d = 0.4; return norm(ringb((2650, 4410, 6900), d, 0.05) * 0.6 + bp(noise(d), 2000, 8000) * env(d, 0.0002, 0.003), 0.5)
def scream():  # Mom, far across the square: "Da-NIEL!" (two vowels through a high glottal source, lowpassed, with a slap back)
    x = np.zeros(int(1.6 * SR))
    a = formant_voice(np.linspace(420, 470, int(0.2 * SR)), 0.2, [(780, 1700, 2700), (760, 1750, 2700)], 0.16, 0.2)
    b = formant_voice(np.concatenate([np.linspace(520, 560, int(0.25 * SR)), np.linspace(560, 430, int(0.3 * SR))]), 0.55, [(600, 2000, 2800), (420, 1100, 2600)], 0.16, 0.25)
    add(x, a * np.sin(np.pi * t_(0.2) / 0.2) ** 0.5, 0.0); add(x, b * np.minimum(1, t_(0.55) / 0.03) * np.minimum(1, (0.55 - t_(0.55)) / 0.2), 0.24)
    return norm(space(lp(x, 2600), 0.5, (90, 170, 260)), 0.6)
def trickle(d):  # the fountain: water falling from the bowls into the basin, a bright patter and bubbles
    d = max(0.3, d); x = bp(noise(d), 700, 6000) * (0.6 + 0.4 * slow(d, 9)) * 0.5 + lp(noise(d), 500) * 0.25
    for b in rng.uniform(0, d, int(d * 30)): add(x, bubble() * rng.uniform(0.05, 0.2), b)
    return fades(rms_to(fit(x, int(d * SR)), -40), 0.15, 0.2)
def arcade_bed(d):  # inside Pizza Pete's: room tone, far kids, cabinets bleeping now and then
    x = rms_to(room(d), -44) + rms_to(lp(sum(voice_babble(d, rng.uniform(240, 400), True) * rng.uniform(0.5, 1.0) for _ in range(5)), 3000), -44)
    for s in np.arange(rng.uniform(0.2, 1.0), d - 0.3, rng.uniform(0.9, 1.7)):
        t = t_(0.12); f = rng.choice([660, 880, 990, 1320]); add(x, np.sign(np.sin(2 * np.pi * f * t)) * np.exp(-t / 0.05) * 0.004, s)
    return x
def s7_amb(kind, d):
    if kind == 'claw':      # Claw Day under the cloud: the square's far traffic gone quiet, wind, a low pressure under it
        x = rms_to(wind(d, 1.0, 0.25, 0.3), -40) + rms_to(lp(loop(wav('amb_suburb'), d), 1500), -43) + rms_to(lp(noise(d), 90, 2), -46)
    elif kind == 'arcade': x = arcade_bed(d)
    elif kind == 'kitchen': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -41) + birds(d) * 0.05
    elif kind == 'cloud':   # inside the cloud: dense wind, a deep roar
        x = rms_to(wind(d, 1.0, 0.4, 0.5), -37) + rms_to(lp(noise(d), 110, 4), -40)
    else: return amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)

# ---------------- s8: "Mia's Guards" (the black night floor, the floating guards, the nightlight, the neighbour) ----------------
# All synthesized (no new files in sfx/; cloth_0 / cloth_2 / whoosh_1 / wood_knock are the existing library). Placed by
# web/story/cues.js on words, and only while the source is in frame. The floor is a still, oily, black indoor water: every
# water sound here is LOW and SOFT (no surf, no bright spray), with a small-room slap so it sits in the hall, not outdoors.
ROOMS = (23, 41, 67)                                     # early reflections of the hall / a bedroom (ms)
def blub(f0=160.0, d=0.12, rise=1.8):  # one big bubble surfacing: a resonant "bloop" whose pitch climbs as the cavity closes
    t = t_(d); f = f0 * (1 + rise * (t / d) ** 1.5)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.004) * np.exp(-t / (d * 0.4))
def plop(size=0.5, soft=False):
    # something lands ON the black floor and floats: a short dark wet slap, the low "bloop" of the cavity closing, a soft body
    # thump (bigger for the bear), a few droplets falling back, then two small after-laps as it bobs. soft: a pillow (duller).
    d = 0.95 + 0.6 * size; t = t_(d); x = np.zeros(len(t))
    sl = lp(noise(0.09), (700 if soft else 1200) + 1600 * size) * env(0.09, 0.002, 0.016 + 0.025 * size)
    add(x, sl * (0.55 if soft else 0.85), 0.0)
    add(x, blub(rng.uniform(150, 200) / (1 + 0.7 * size), 0.1 + 0.09 * size, 1.6) * 0.9, 0.012)
    x += np.sin(2 * np.pi * np.cumsum((62 + 45 * np.exp(-t / 0.05)) / SR)) * np.exp(-t / (0.05 + 0.07 * size)) * (0.25 + 0.6 * size)
    for s in 0.07 + rng.uniform(0, 0.2 + 0.3 * size, int(3 + 9 * size)): add(x, bubble() * rng.uniform(0.04, 0.14), s)
    for k, s in enumerate((0.33 + 0.12 * size, 0.66 + 0.18 * size)): add(x, lp(slap(0.35 / (1 + k)), 1400), s)  # the bob
    return norm(space(lp(x, 4200), 0.18, ROOMS), 0.85)
def glug(d=1.1, deep=1.0):
    # an object going under: three or four deep gulps of air escaping (each a low bloop), then a thinning fizz of small
    # bubbles and the dark wash of the water closing over it. deep > 1: a bigger thing (the bear), lower.
    d = max(0.6, d); n = int(d * SR); x = np.zeros(n + SR); s = 0.0
    for k in range(3 if d < 1.3 else 4):
        f0 = rng.uniform(95, 135) / deep * (1 + 0.1 * k)
        add(x, blub(f0, rng.uniform(0.11, 0.16) * deep ** 0.5, 2.2) * (1 - 0.17 * k), s); add(x, blub(f0 * 1.9, 0.06, 1.4) * 0.3 * (1 - 0.17 * k), s + 0.01)
        s += rng.uniform(0.12, 0.2) * deep ** 0.5
    for b in s * 0.6 + rng.exponential(0.22, int(28 * d)):
        if b < d - 0.05: add(x, bubble() * rng.uniform(0.03, 0.12), b)
    x[:n] += lp(noise(d), 280) * 0.08 * np.exp(-t_(d) / 0.45)
    return norm(fades(space(lp(x[:n], 3600), 0.15, ROOMS), 0.004, 0.2), 0.8)
def blackwater(d):
    # THE BED of the black night floor (only while it is in frame): an oily, slow dark wash (very low), slow swells running
    # along the walls, soft wet licks at the furniture legs and the baseboard, and now and then one deep slow bubble
    # surfacing with a little fizz (something breathing under it). Quiet and close: the hall's walls give it a short slap.
    d = max(0.3, d); n = int(d * SR); x = np.zeros(n + 2 * SR)
    x[:n] += lp(noise(d), 150, 2) * slow(d, 0.3, 0.35, 1.0)
    x[:n] += bp(noise(d), 200, 650) * slow(d, 0.45, 0.0, 1.0) ** 2 * 0.3
    s = rng.uniform(0.1, 0.8)
    while s < d: add(x, lp(slap(rng.uniform(0.1, 0.28)), 1300), s); s += rng.uniform(0.55, 1.4)
    s = rng.uniform(0.5, 1.8)
    while s < d:
        add(x, blub(rng.uniform(70, 105), rng.uniform(0.17, 0.25), 1.3) * rng.uniform(0.25, 0.45), s)
        for b in s + 0.05 + rng.exponential(0.12, 6): add(x, bubble() * rng.uniform(0.02, 0.06), b)
        s += rng.uniform(1.5, 3.0)
    x = space(x[:n], 0.22, (29, 53, 89))
    return fades(rms_to(x, -37), 0.25, 0.3)
def spread(d=1.0):
    # the floor TURNS: a thin dark sheet of water running across the planks, a wet hiss with a dense fizz in it that grows
    # as the front crosses the room, ending in a soft low settle when it reaches the far wall.
    d = max(0.5, d); n = int(d * SR); t = t_(d); u = t / d
    sh = np.minimum(1, u / 0.2) * np.clip((1.05 - u) / 0.2, 0, 1)
    x = bp(noise(d), 260, 1500) * sh * (0.4 + 0.6 * u) + lp(noise(d), 180) * sh * 0.6
    x += hp(noise(d), 2500) * sh * u * 0.06
    for b in rng.uniform(0, d, int(d * 60)): add(x, bubble() * rng.uniform(0.02, 0.07) * (0.3 + 0.7 * b / d), b)
    y = np.zeros(n + SR); y[:n] = x; add(y, lp(noise(0.5), 220) * env(0.5, 0.03, 0.15) * 0.7, d * 0.92)
    return norm(fades(space(y[:n + int(0.4 * SR)], 0.18, ROOMS), 0.05, 0.25), 0.6)
def bob():  # a floating thing tipping like a pool toy: two soft licks of water and one small bubble
    x = np.zeros(int(0.9 * SR)); add(x, lp(slap(0.5), 1500), 0.0); add(x, lp(slap(0.3), 1300), rng.uniform(0.3, 0.45))
    add(x, bubble() * 0.08, 0.15); return norm(space(x, 0.15, ROOMS), 0.5)
def nightlight(flick=0.0):
    # the crescent nightlight dies: (flick s of) the bulb's buzz stuttering on and off, then the small plastic switch click
    # and the hum gone. flick 0 = the click alone.
    flick = max(0.0, min(0.7, flick)); x = np.zeros(int((flick + 0.45) * SR))
    if flick > 0.05:
        t = t_(flick); ph = 2 * np.pi * 120 * t
        hum = np.sin(ph) * 0.5 + np.sin(2 * ph) * 0.3 + np.sin(3 * ph + 1) * 0.15 + bp(noise(flick), 2000, 6000) * 0.04
        g = np.zeros(len(t)); s = 0.0; on = True
        while s < flick:
            L = rng.uniform(0.025, 0.09) * (0.6 if not on else 1); a, b = int(s * SR), min(len(t), int((s + L) * SR))
            g[a:b] = 1.0 if on else 0.08
            if on and a: add(x, bp(noise(0.006), 2500, 7000) * 0.15, s)
            on = not on; s += L
        g = lp(g, 400, 1); x[:len(t)] += hum * g * 0.25
    c = hp(noise(0.012), 2500) * env(0.012, 0.0002, 0.002) + fit(ringb((2300, 3650, 5200), 0.06, 0.012) * 0.5, int(0.012 * SR))
    add(x, c, flick); add(x, fit(ringb((2300, 3650), 0.08, 0.015) * 0.25, int(0.08 * SR)), flick + 0.004)
    add(x, lp(noise(0.05), 600) * env(0.05, 0.001, 0.01) * 0.3, flick)
    return norm(x, 0.6)
def snore(d=0.85):
    # the neighbour on the fridge: a comic snore. In: a low rattle (a 30 Hz pulse train through "aw" formants, rising);
    # out: a soft "pfff" with a little whistle falling at the end.
    ti = d * 0.55; te = d - ti
    f0 = np.linspace(26, 34, int(ti * SR))
    inh = formant_voice(f0, ti, [(420, 900, 2300), (520, 1100, 2500)], 0.25, 0.9) * np.sin(np.pi * t_(ti) / ti) ** 0.6
    t = t_(te); ex = bp(noise(te), 500, 2600) * np.sin(np.pi * t / te) ** 1.2 * 0.5
    ex += np.sin(2 * np.pi * np.cumsum((1150 - 380 * t / te) / SR)) * np.sin(np.pi * np.clip((t / te - 0.3) / 0.7, 0, 1)) * 0.12
    x = np.zeros(int(d * SR) + int(0.1 * SR)); add(x, norm(inh, 1.0), 0.0); add(x, norm(ex, 0.55), ti + 0.03)
    return norm(lp(x, 3500), 0.65)
def squeaker(hard=1.0):
    # Mia's plush duck has a squeaker: air forced through the reed ("squee-ak", a buzzy tone sliding up and back), then the
    # toy breathing back in (a thin "wheep", softer). hard: how hard it is stepped on.
    d = 0.26 + 0.1 * hard; t = t_(d); u = t / d
    f = (1250 + 650 * hard) * (1 + 0.32 * np.sin(np.pi * np.minimum(1, u * 1.25))) * (1 + 0.02 * np.sin(2 * np.pi * 47 * t))
    ph = np.cumsum(f / SR); v = bp(2 * (ph % 1) - 1, 1000, 5500) * 0.7 + np.sin(2 * np.pi * ph) * 0.5
    x = v * np.sin(np.pi * u) ** 0.5 * (0.8 + 0.2 * np.sin(2 * np.pi * 61 * t)) + bp(noise(d), 1800, 6500) * np.sin(np.pi * u) * 0.12
    r = 0.14; tr = t_(r); fr = 900 * (1 + 0.5 * tr / r); pr = np.cumsum(fr / SR)
    back = (np.sin(2 * np.pi * pr) + bp(noise(r), 1500, 5000) * 0.6) * np.sin(np.pi * tr / r) * 0.07
    y = np.zeros(int((d + 0.08 + r) * SR)); add(y, x, 0.0); add(y, back, d + 0.08)
    return norm(space(y, 0.12, ROOMS), 0.6)
def plush(heavy=0.5):  # a stuffed animal set down / bouncing / landing on a bed: a soft cloth puff and a dull felt thump
    d = 0.32; t = t_(d); c = lp(fit(norm(wav('cloth_2'), 0.6), int(d * SR)), 2200) * np.exp(-t / 0.09)
    th = np.sin(2 * np.pi * np.cumsum((95 + 50 * np.exp(-t / 0.02)) / SR)) * np.exp(-t / (0.03 + 0.03 * heavy)) * (0.4 + 0.5 * heavy)
    return norm(pitch(c * 0.8 + th + lp(noise(d), 900) * env(d, 0.001, 0.012) * 0.4, rng.uniform(0.9, 1.1)), 0.6)
def gasp1():  # Mia: one small sharp intake of breath ("hh-ah" breathed in), a kid's high formants
    d = 0.38; t = t_(d); e = np.minimum(1, t / 0.035) * np.exp(-np.maximum(0, t - 0.05) / 0.09)
    x = (bp(noise(d), 950, 1500) + bp(noise(d), 2100, 2900) * 0.7 + bp(noise(d), 3300, 4300) * 0.35) * e
    x += formant_voice(np.linspace(420, 520, len(t)), d, [(900, 2000, 3100), (850, 2200, 3200)], 0.12, 0.6) * e * 0.12
    return norm(space(x, 0.12, ROOMS), 0.5)
def windup(d=1.5):
    # the tin wind-up robot marching: a fast clockwork escapement (bright ticks at ~15 Hz), the little gear whirr under it,
    # and a tin clank of its feet every quarter second.
    d = max(0.3, d); n = int(d * SR); x = np.zeros(n + SR); t = t_(d)
    for k, s in enumerate(np.arange(0.0, d, 1 / 15.0)):
        add(x, bp(noise(0.01), 3000, 8000) * env(0.01, 0.0002, 0.0015) * (1.0 if k % 2 else 0.7), s + rng.uniform(-0.003, 0.003))
    ph = np.cumsum(np.full(n, 190.0) / SR); x[:n] += bp(2 * (ph % 1) - 1, 300, 2500) * 0.05 * (0.7 + 0.3 * np.sin(2 * np.pi * 4 * t))
    for s in np.arange(0.05, d, 0.25): add(x, ringb((1750, 2900, 4100), 0.12, 0.03) * 0.25, s)
    return norm(fades(x[:n], 0.03, 0.08), 0.5)
def tv_bed(d):  # the TV in the dark living room, far: two voices and a music bed through a small speaker, a mains hum
    d = max(0.3, d); x = voice_babble(d, 115, False) + voice_babble(d, 205, False) * 0.7
    x = bp(x, 350, 3200) + bp(sum(np.sin(2 * np.pi * f * t_(d)) for f in (220, 277, 330)) * 0.02, 200, 2000)
    x += np.sin(2 * np.pi * 60 * t_(d)) * 0.004 * np.sqrt(np.mean(x ** 2)) / 0.01
    return fades(rms_to(space(x, 0.25, (31, 59)), -40), 0.15, 0.2)
def fridge():  # the fridge door yanked open: the rubber seal's suction "thwuck", bottles clinking in the door, the light hum
    d = 1.0; t = t_(d); x = np.zeros(int(d * SR))
    add(x, lp(noise(0.06), 700) * env(0.06, 0.003, 0.02) * 1.0 + np.sin(2 * np.pi * 75 * t_(0.06)) * np.exp(-t_(0.06) / 0.03) * 0.6, 0.0)
    for s in (0.09, 0.15, 0.24): add(x, ringb(rng.uniform(1600, 2600) * np.array([1, 1.62, 2.4]), 0.35, 0.06) * rng.uniform(0.15, 0.3), s)
    add(x, (bp(noise(0.8), 60, 180) * 0.25 + np.sin(2 * np.pi * 100 * t_(0.8)) * 0.05) * np.minimum(1, t_(0.8) / 0.2) * np.exp(-t_(0.8) / 0.5), 0.1)
    return norm(space(x, 0.15, ROOMS), 0.7)
PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
def ping(n=0):  # the twist's "diagram": a soft glassy note per spot outline lighting up, rising up the pentatonic scale
    f = 784 * 2 ** (PENTA[int(n) % len(PENTA)] / 12); d = 0.9; t = t_(d)
    x = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * f * 2.0 * t + 1) + 0.08 * np.sin(2 * np.pi * f * 3.01 * t)) * np.minimum(1, t / 0.006) * np.exp(-t / 0.35)
    return norm(space(x, 0.3, (60, 110, 170)), 0.5)
def whoosh_slow(): return norm(lp(pitch(wav('whoosh_1'), 0.62), 3000), 0.6)  # the slow-motion launch (35)
def s8_amb(kind, d):
    # the house's beds by look (cues.js ambience() maps the story looks to them). No clock tick in any of them: a clock only
    # ticks when it is on screen (17a, the 'tick' cue). Outdoors (0a) stays the lake's 'dusk'.
    if kind == 'house_night':   # the house at night: room tone, crickets far off through the closed windows
        x = rms_to(room(d), -46) + rms_to(lp(loop(wav('amb_night'), d), 650), -43)
    elif kind == 'house_eve':   # golden evening: the street winding down outside, a few late birds, the first crickets
        x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 800), -43) + rms_to(lp(loop(wav('amb_night'), d), 900), -48) + lp(birds(d), 3500) * 0.03
    elif kind == 'house_day':   # by day: room tone, the street outside, birds through the glass (s7's kitchen bed)
        x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -41) + lp(birds(d), 4000) * 0.05
    elif kind == 'house_dawn':  # sunrise: the dawn chorus through the window, the house still asleep
        x = rms_to(room(d), -45) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -46) + lp(birds(d), 4500) * 0.12
    else: return s7_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)

# ---------------- r8: the cut sounds (STYLE_REF8 2.5; web/scene.js buildEvents emits them from the cut list) ----------------
# Each is made at unit level (its loudest 30 ms window = RMS 1) and set against the SPEECH RMS on the 'hits' bus (never
# ducked, never soft-limited): cut_hit -18.5 dB (reference median -17.4, p25-p75 -20.8..-12.5), cut_air -30 dB, riser -20 dB.
HIT_DB, AIR_DB, RISER_DB = -18.5, -30.0, -20.0
def peak30(x):  # the loudest 30 ms window RMS
    w = int(0.03 * SR); c = np.convolve(x ** 2, np.ones(w) / w, 'same'); return np.sqrt(np.max(c)) + 1e-12
def cut_hit(d=0.6):
    # a sub thump: sine sweep 75 -> 45 Hz + noise low-passed at 120 Hz; 5 ms attack, swelling to its peak at +0.07 s,
    # about -8 dB by +0.20 s, a soft tail to +0.5 s; nothing added above ~90 Hz; mono
    t = t_(d); f = 45 + 30 * np.exp(-t / 0.09)
    x = np.sin(np.cumsum(2 * np.pi * f / SR)) + 0.35 * lp(noise(d), 120, 2) / 0.12
    a = np.minimum(1, t / 0.005) * np.where(t < 0.07, 0.62 + 0.38 * np.sin(np.clip(t / 0.07, 0, 1) * np.pi / 2),
                                            0.7 * np.exp(-(t - 0.07) / 0.11) + 0.3 * np.exp(-(t - 0.07) / 0.33))
    x = lp(x * a, 95, 4); x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    return x / peak30(x)
def cut_air(d=0.13):  # the small lead-in into a hard cut: a short rising breath of air that stops on the cut
    t = t_(d); x = bp(noise(d), 400, 3500) * (t / d) ** 2.2; x[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR))
    return x / peak30(x)
def riser(d=0.45):  # a proper riser (0.3-0.6 s) peaking on the cut: noise sweeping up + a low swell, cut off at the cut
    t = t_(d); u = t / d; x = np.zeros_like(t)
    for lo in (250, 600, 1400, 3000): x += bp(noise(d), lo, lo * 2.0) * u ** (1.5 + lo / 1500)
    x += np.sin(np.cumsum(2 * np.pi * (60 + 50 * u) / SR)) * u ** 2 * 0.6
    x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    return x / peak30(x)
HITS = {'cut_hit': (lambda e: cut_hit(), HIT_DB), 'cut_air': (lambda e: cut_air(), AIR_DB), 'riser': (lambda e: riser(e.get('dur', 0.45)), RISER_DB)}

# ---------------- place the cues ----------------
# GAIN: level of each cue (x the event's own 'g'); BED: cues on the ducked bus
GAIN = {'bell': 0.42, 'bells': 0.25, 'handbell_hit': 0.22, 'curtain': 0.5, 'lock': 0.5, 'knock': 1.0, 'knock_in': 1.0, 'knock_glass': 0.9,
        'sting': 0.4, 'boom': 0.5, 'hit': 0.5, 'zoom': 0.35, 'whoosh': 0.45, 'swish': 0.45, 'whisper': 0.6, 'splash': 0.6, 'splash_s': 0.25,
        'cheer': 0.55, 'gasp': 0.4, 'rumble': 0.55, 'drip': 0.6, 'drone': 0.45, 'creak': 0.35, 'gate': 0.4, 'door_open': 0.45, 'door_close': 0.6,
        'chime': 0.4, 'tick': 0.7, 'swell': 0.4, 'step': 0.4,
        'amb': 1.0, 'lap': 1.0, 'fire': 1.0, 'murmur': 1.0, 'shuffle': 0.5,
        'pole_bell': 0.4, 'clunk': 0.5, 'iron': 0.42, 'clamp': 0.55, 'lift': 0.5, 'bark': 0.5, 'leash': 0.45, 'bike': 0.6, 'splat': 0.5,
        'alarm': 0.3, 'bodyfall': 0.6, 'tick1': 0.22, 'stampede': 1.0, 'kids': 1.0}
BED = {'amb', 'lap', 'fire', 'murmur', 'shuffle', 'drone', 'bells', 'tick', 'stampede', 'kids'}
ONE = {'curtain': lambda e: norm(wav('cloth_0'), 0.6), 'lock': lambda e: LOCK, 'knock': lambda e: knock(), 'knock_in': lambda e: knock_in(),
       'knock_glass': lambda e: knock_glass(), 'sting': lambda e: STING, 'boom': lambda e: BOOM, 'hit': lambda e: HIT, 'zoom': lambda e: ZOOM,
       'whoosh': lambda e: norm(wav('whoosh_1'), 0.6), 'swish': lambda e: swish(), 'whisper': lambda e: whisper(), 'splash': lambda e: splash(),
       'splash_s': lambda e: splash_s(), 'cheer': lambda e: cheer(e.get('dur', 3.2)), 'gasp': lambda e: gasp(), 'rumble': lambda e: rumble(e.get('dur', 4.0)), 'drip': lambda e: drip(e.get('dur', 2.5)),
       'creak': lambda e: creak(), 'gate': lambda e: gate(), 'door_open': lambda e: norm(wav('door_open_0'), 0.7), 'door_close': lambda e: norm(wav('door_close_0'), 0.8),
       'chime': lambda e: chime(), 'swell': lambda e: swell(),
       'bell': lambda e: tower_hit(1, e.get('muffled'), 0), 'handbell_hit': lambda e: handbell_hit(1), 'step': lambda e: step(e['s'], 1, e.get('run')),
       'amb': lambda e: amb(e['kind'], e.get('dur', 2.0)), 'lap': lambda e: lap(e.get('dur', 2.0)), 'fire': lambda e: fire(e.get('dur', 2.0)), 'murmur': lambda e: murmur(e.get('dur', 2.0), e.get('kind')),
       'shuffle': lambda e: shuffle(e.get('dur', 2.0)), 'drone': lambda e: drone(e.get('dur', 2.0)), 'bells': lambda e: bells(e.get('dur', 2.0)), 'tick': lambda e: tick(e.get('dur', 2.0)),
       'pole_bell': lambda e: pole_bell(e.get('last')), 'clunk': lambda e: clunk(), 'iron': lambda e: iron(e.get('dur', 1.0)), 'clamp': lambda e: clamp(),
       'lift': lambda e: lift(), 'bark': lambda e: bark(e.get('n', 1)), 'leash': lambda e: leash(), 'bike': lambda e: bike(), 'splat': lambda e: splat(),
       'alarm': lambda e: alarm(), 'bodyfall': lambda e: norm(wav('bodyfall_0'), 0.9), 'tick1': lambda e: tick1(e.get('tock')),
       'stampede': lambda e: stampede(e.get('dur', 2.0)), 'kids': lambda e: kids(e.get('dur', 2.0))}
# boat2 cues (web/story/cues.js)
GAIN.update({'waves': 1.0, 'wind': 1.0, 'gust': 0.32, 'boat_creak': 0.6, 'crack': 0.55, 'crate': 0.45, 'coins': 0.45, 'blanket': 0.6,
             'sizzle': 0.55, 'plate': 0.9, 'brush': 0.75, 'tarp_flap': 0.6, 'tarp_whump': 0.5, 'tarp_rip': 0.5, 'rush': 0.3, 'glint': 0.35,
             'keyring': 0.45, 'page': 0.45, 'bowl': 0.45, 'bowl_tap': 0.5, 'rope_slap': 0.5, 'rope_grab': 0.75, 'rope_creak': 0.38,
             'rope_whip': 0.45, 'churn': 0.42, 'knife_saw': 0.5, 'rope_snap': 0.95, 'sail_whump': 0.55, 'wash': 0.3, 'deck_thud': 0.5,
             'bubbles': 0.45, 'growl': 0.3, 'jaws_rise': 0.5, 'jaws_snap': 0.85, 'surf': 0.4, 'scuffle': 0.4})
BED |= {'waves', 'wind', 'gust', 'wash', 'growl', 'rumble', 'sizzle'}
ONE.update({'waves': lambda e: sea_bed(e.get('kind', 'harbour'), e.get('dur', 2.0)), 'wind': lambda e: wind_bed(e.get('dur', 2.0)), 'gust': lambda e: gust(e.get('dur', 2.2)),
            'boat_creak': lambda e: boat_creak(e.get('dur', 1.1)), 'crack': lambda e: crack(), 'crate': lambda e: crate(), 'coins': lambda e: coins(),
            'blanket': lambda e: blanket(), 'sizzle': lambda e: sizzle(e.get('dur', 1.0)), 'plate': lambda e: plate(), 'brush': lambda e: brush(),
            'tarp_flap': lambda e: tarp_flap(e.get('dur', 0.8), e.get('rate', 9.0)), 'tarp_whump': lambda e: tarp_whump(), 'tarp_rip': lambda e: tarp_rip(),
            'rush': lambda e: rush(e.get('dur', 1.6)), 'glint': lambda e: glint(), 'keyring': lambda e: jingle(), 'page': lambda e: page(),
            'bowl': lambda e: bowl(), 'bowl_tap': lambda e: bowl_tap(), 'rope_slap': lambda e: rope_slap(), 'rope_grab': lambda e: rope_grab(),
            'rope_creak': lambda e: rope_creak(e.get('dur', 1.5)), 'rope_whip': lambda e: rope_whip(), 'churn': lambda e: churn(e.get('dur', 1.0)),
            'knife_saw': lambda e: knife_saw(e.get('dur', 0.95)), 'rope_snap': lambda e: rope_snap(), 'sail_whump': lambda e: sail_whump(),
            'wash': lambda e: wash(e.get('dur', 1.2)), 'deck_thud': lambda e: deck_thud(), 'bubbles': lambda e: bubbles(e.get('dur', 1.3)),
            'growl': lambda e: growl(e.get('dur', 2.0)), 'jaws_rise': lambda e: jaws_rise(), 'jaws_snap': lambda e: jaws_snap(),
            'surf': lambda e: surf(), 'scuffle': lambda e: scuffle(),
            'splash': lambda e: bsplash(e['size']) if 'size' in e else splash()})
# s7 cues (web/story/cues.js): the claw, the CLINK, the arcade machine, the butter, the fountain
GAIN.update({'clink': 0.6, 'rattle': 0.42, 'whine': 0.22, 'squeak': 0.4, 'slide': 0.4, 'zip': 0.7, 'jingle': 1.0, 'buzzer': 0.3,
             'moo': 0.34, 'burp': 0.45, 'clap': 0.5, 'scrape': 0.4, 'tink': 0.6, 'scream': 0.35, 'trickle': 1.0})
BED |= {'jingle', 'trickle', 'whine'}
ONE.update({'clink': lambda e: CLINK_B if e.get('big') else CLINK_S, 'rattle': lambda e: rattle(e.get('dur', 0.8), e.get('small', False)),
            'whine': lambda e: whine(e.get('dur', 1.5), e.get('mode', 'up')), 'squeak': lambda e: squeak(), 'slide': lambda e: slide(e.get('dur', 0.8)),
            'zip': lambda e: zipper(), 'jingle': lambda e: attract_tune(e.get('dur', 2.0), e.get('off', 0.0)), 'buzzer': lambda e: buzzer(),
            'moo': lambda e: moo(e.get('dur', 1.5)), 'burp': lambda e: burp(), 'clap': lambda e: clap(e.get('n', 4)), 'scrape': lambda e: scrape(), 'tink': lambda e: tink(),
            'scream': lambda e: scream(), 'trickle': lambda e: trickle(e.get('dur', 2.0)),
            'amb': lambda e: s7_amb(e['kind'], e.get('dur', 2.0))})
# s8 cues (web/story/cues.js): the black night floor (bed, plops, glugs, the spread), the guards, the nightlight, the neighbour
# levels set against s7's mix (50 ms peaks relative to the voice: small object sounds -11..-18 dB, story hits -8..-10)
GAIN.update({'blackwater': 1.0, 'plop': 0.5, 'glug': 0.32, 'spread': 0.42, 'bob': 0.4, 'nightlight': 0.9, 'snore': 0.6, 'squeaker': 0.42,
             'plush': 0.5, 'gasp1': 0.28, 'windup': 0.15, 'tv': 1.0, 'fridge': 0.5, 'ping': 0.18, 'whoosh_slow': 0.25})
BED |= {'blackwater', 'tv'}
ONE.update({'blackwater': lambda e: blackwater(e.get('dur', 2.0)), 'plop': lambda e: plop(e.get('size', 0.5), e.get('soft', False)),
            'glug': lambda e: glug(e.get('dur', 1.1), e.get('deep', 1.0)), 'spread': lambda e: spread(e.get('dur', 1.0)), 'bob': lambda e: bob(),
            'nightlight': lambda e: nightlight(e.get('flick', 0.0)), 'snore': lambda e: snore(e.get('dur', 0.85)),
            'squeaker': lambda e: squeaker(e.get('hard', 1.0)), 'plush': lambda e: plush(e.get('heavy', 0.5)), 'gasp1': lambda e: gasp1(),
            'windup': lambda e: windup(e.get('dur', 1.5)), 'tv': lambda e: tv_bed(e.get('dur', 2.0)), 'fridge': lambda e: fridge(),
            'ping': lambda e: ping(e.get('n', 0)), 'whoosh_slow': lambda e: whoosh_slow(),
            'amb': lambda e: s8_amb(e['kind'], e.get('dur', 2.0))})
# s8 r8 (STYLE_REF8 2.5; web/story/cues.js beats): the two non-diegetic weights, on the 'hits' bus (dB re the speech RMS,
# 30 ms peak, never ducked) like the engine's cut sounds. The music has no low end, so all the weight comes from these.
def subrumble(d=2.0):  # the hook's opening sub rumble: 36-50 Hz tones + noise below 60 Hz, swelling in 0.5 s, fading out
    t = t_(d); u = t / d
    x = np.sin(np.cumsum(2 * np.pi * (44 - 8 * u) / SR)) + 0.6 * np.sin(np.cumsum(2 * np.pi * (31 + 3 * np.sin(2 * np.pi * 0.7 * t)) / SR))
    x += 0.8 * lp(noise(d), 60, 4) / (np.std(lp(noise(d), 60, 4)) + 1e-9) * 0.35
    a = np.minimum(1, t / 0.5) ** 1.5 * np.minimum(1, (d - t) / 0.9) ** 1.3
    return lp(x * a, 80, 4) / peak30(lp(x * a, 80, 4))
def subboom(d=1.6):  # the climax impact on "crashed" (with the one shake): a deep sweep 70 -> 30 Hz, 4 ms attack, long tail
    t = t_(d); f = 30 + 40 * np.exp(-t / 0.18)
    x = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.minimum(1, t / 0.004) * (0.55 * np.exp(-t / 0.12) + 0.45 * np.exp(-t / 0.55))
    x += lp(noise(d), 180, 2) * np.exp(-t / 0.05) * 4.0
    x = lp(x, 150, 4); x[-int(0.03 * SR):] *= np.linspace(1, 0, int(0.03 * SR))
    return x / peak30(x)
HITS.update({'subrumble': (lambda e: subrumble(e.get('dur', 2.0)), float(os.environ.get('RUMBLE_DB', -14.0))),
             'subboom': (lambda e: subboom(), float(os.environ.get('BOOM_DB', -10.0)))})
from scipy.signal import fftconvolve
# ---------------- s11: "Rainy Mia" (the personal cry clouds, the thunder, the fair, the corn maze) ----------------
# All synthesized (no new files in sfx/; cloth_0 / cloth_2 / whoosh_1 / wood_knock / amb_* / bird_* are the existing CC0
# library). Placed by web/story/cues.js: on WORDS of the voice, and only while the source is in frame (the user's rule).
# The motif is the RAIN of a cry cloud: it is small and close (one person's own drizzle, not a storm), so it is a patter of
# separate drops + a soft hiss, never a wall of noise. Its bed ('rain') is read off the screen by cues.js dry() (the clouds
# in frame: how hard they rain, how close, and whether the drops land on an umbrella / the corn / the ground).
def _drops(n, rate, amp_pow=2.0):  # a Poisson train of drop impulses (rate per second), random sizes
    return (rng.random(n) < rate / SR) * rng.uniform(0.08, 1.0, n) ** amp_pow
def _drop_kernel(kind):  # one drop landing (convolved with the drop train): what it lands on is in the kernel
    t = t_(0.04)
    if kind == 'umb':    # a taut plastic canopy: a hollow "tak" (two ringing modes) and a low thud of the cloth
        k = (np.sin(2 * np.pi * 1150 * t) + 0.6 * np.sin(2 * np.pi * 2650 * t + 1)) * np.exp(-t / 0.006) + np.sin(2 * np.pi * 240 * t) * np.exp(-t / 0.01) * 0.6
        k += hp(noise(0.04), 3000) * np.exp(-t / 0.0015) * 0.5
    elif kind == 'corn': # a leaf: a dry-wet tick, brighter, with a little rattle
        k = bp(noise(0.04), 2500, 9000) * np.exp(-t / 0.003) + bp(noise(0.04), 900, 2000) * np.exp(-t / 0.006) * 0.4
    else:                # a shoulder / the pavement / a cushion: a soft wet tick
        k = bp(noise(0.04), 1500, 7000) * np.exp(-t / 0.002) + bp(noise(0.04), 400, 1300) * np.exp(-t / 0.006) * 0.5
    return k
def rain(d, inten=1.0, kind='ground'):
    # one cry cloud raining. inten: 0.5 a drizzle, 1 a small cloud, 1.8 a downpour (the dog-food ad, Mia found). kind:
    # 'ground' (on a kid, the pavement, the couch: wet ticks + puddle plinks), 'umb' (on an umbrella canopy: hollow plastic
    # taps), 'corn' (on corn leaves). A personal cloud is SMALL: separate drops you can count, a soft hiss under them.
    d = max(0.3, d); n = int(d * SR); inten = max(0.2, float(inten))
    imp = _drops(n, 35 + 150 * inten, 1.6) * (1 + 0.3 * slow(d, 0.8, -1, 1))
    x = fftconvolve(imp, _drop_kernel(kind))[:n]
    x += bp(noise(d), 1500, 9000) * slow(d, 0.6, 0.75, 1.0) * (0.006 + 0.008 * inten)          # the fine spray
    if kind != 'umb':      # drops into the little puddle under the person: short rising plinks
        x = np.concatenate([x, np.zeros(SR)])
        for s in rng.uniform(0, d, int(d * (2 + 4 * inten))): add(x, blub(rng.uniform(900, 2200), rng.uniform(0.018, 0.035), 1.2) * rng.uniform(0.05, 0.14), s)
        x = x[:n]
    if inten >= 1.4: x = x + lp(noise(d), 500, 2) * 0.012 * (inten - 1.0)   # a downpour has body
    return fades(rms_to(x, -31 + 3.5 * np.log2(inten)), 0.15, 0.25)
def thunder(kind='big'):
    # 'big': the bleachers' thundercloud (line 2): a near CRACK (a dense tearing crackle) and a 3.5 s roll of low rumbles.
    # 'pop': Mia's tiny cloud popping up over the corn (the climax, with the sub boom on the hits bus): a soft "whump" of air,
    #        a small crack and a short roll. 'soft': Daniel's own cloud opening (37): no crack, a gentle far roll.
    d = {'big': 4.2, 'pop': 2.2, 'soft': 2.6}[kind]; n = int(d * SR); t = t_(d); x = np.zeros(n)
    if kind != 'soft':
        cd = 0.35 if kind == 'big' else 0.18; ct = t_(cd)
        dens = (2500 if kind == 'big' else 1200) * np.exp(-ct / (0.07 if kind == 'big' else 0.04))
        imp = (rng.random(len(ct)) < dens / SR) * rng.uniform(0.2, 1, len(ct))
        crack = bp(imp, 900, 7000) * 2.5 + hp(noise(cd), 400) * env(cd, 0.001, 0.05 if kind == 'big' else 0.03) * 0.8
        add(x, crack * (1.0 if kind == 'big' else 0.45), 0.0)
    if kind == 'pop':      # the cloud puffs into being: a round low whump
        wt = t_(0.35); add(x, np.sin(2 * np.pi * np.cumsum((55 + 70 * np.exp(-wt / 0.05)) / SR)) * np.exp(-wt / 0.12) * 0.9 + lp(noise(0.35), 300) * env(0.35, 0.004, 0.08) * 0.6, 0.0)
    bumps = np.zeros(n); s = 0.05 if kind != 'soft' else 0.15
    while s < d * 0.8:   # the roll: overlapping swells, each later one weaker
        w = rng.uniform(0.25, 0.6); bumps += np.exp(-0.5 * ((t - s - w) / (w * 0.55)) ** 2) * np.exp(-s / (d * 0.45)) * rng.uniform(0.6, 1.0)
        s += rng.uniform(0.25, 0.6)
    bumps = lp(bumps, 30, 1)
    roll = lp(noise(d), 140, 4) * 3.0 + bp(noise(d), 140, 420) * 0.9 + bp(noise(d), 420, 1200) * 0.15 * (kind == 'big')
    x += roll * bumps * {'big': 1.0, 'pop': 0.6, 'soft': 0.55}[kind]
    if kind == 'soft': x = lp(x, 500)
    x = space(x, 0.25, (60, 110, 190))
    return norm(fades(x, 0.003, 0.6), 0.9) * {'big': 1.0, 'pop': 0.45, 'soft': 0.18}[kind]  # (the pop has the sub boom under it)
def chop():  # the onion farmer's knife through an onion onto the board: a crisp crunch, the board's wooden knock
    x = np.zeros(int(0.35 * SR)); add(x, bp(noise(0.03), 2200, 7000) * env(0.03, 0.0005, 0.008) * 0.9, 0.0)
    add(x, lp(pitch(KN[int(rng.integers(4))], rng.uniform(1.25, 1.45)), 3500) * 0.8, 0.012)
    return norm(x, 0.7)
def juice():  # the plastic cup tipping over on the table and the juice spilling out: a hollow knock, a splash, drips
    d = 1.2; x = np.zeros(int(d * SR))
    add(x, lp(pitch(KN[1], 1.7), 3000) * 0.7, 0.0); add(x, ringb((620, 1480), 0.15, 0.03) * 0.3, 0.0)
    st = t_(0.45); add(x, lp(noise(0.45), 1800) * np.minimum(1, st / 0.01) * np.exp(-st / 0.13) * 0.9, 0.06)
    for s in 0.08 + rng.uniform(0, 0.35, 10): add(x, bubble() * rng.uniform(0.08, 0.2), s)
    for s in (0.55, 0.78, 1.02): add(x, blub(rng.uniform(1100, 1600), 0.03, 1.2) * 0.25, s)
    return norm(space(x, 0.12, ROOMS), 0.75)
def radio(d=1.6):  # a sad song on the kitchen radio: a slow minor tune, soft piano tones through a small speaker
    d = max(0.5, d); x = np.zeros(int(d * SR) + SR); A = 440.0
    for k, s in enumerate(np.arange(0.0, d, 0.42)):
        f = A * 2 ** ([0, -2, -4, -5, -7, -5, -4, -2][k % 8] / 12); nt = t_(1.0)
        tone = (np.sin(2 * np.pi * f * nt) + 0.35 * np.sin(2 * np.pi * 2 * f * nt) + 0.1 * np.sin(2 * np.pi * 3 * f * nt)) * np.exp(-nt / 0.45) * np.minimum(1, nt / 0.006)
        add(x, tone, s)
        if k % 2 == 0: add(x, np.sin(2 * np.pi * f / 2 * nt) * np.exp(-nt / 0.6) * 0.35, s)
    x = bp(x[:int(d * SR)], 450, 3200) + bp(noise(d), 2000, 6000) * 0.006
    return fades(norm(space(x, 0.15, ROOMS), 0.5), 0.05, 0.2)
def whimper():  # the sad puppy in the dog-food ad, through the TV speaker: two little rising-falling whines
    x = np.zeros(int(1.2 * SR))
    for s, dd, f0 in ((0.0, 0.42, 900), (0.55, 0.55, 980)):
        tt = t_(dd); u = tt / dd; f = f0 * (1 + 0.45 * np.sin(np.pi * np.minimum(1, u * 1.3))) * (1 + 0.025 * np.sin(2 * np.pi * 7 * tt))
        v = 2 * (np.cumsum(f / SR) % 1) - 1; v = bp(v, 900, 1800) + bp(v, 2400, 3600) * 0.5 + bp(noise(dd), 1500, 4000) * 0.15
        add(x, v * np.sin(np.pi * u) ** 0.8, s)
    return norm(space(bp(x, 400, 3600), 0.18, ROOMS), 0.55)
def corn(d=1.2):  # corn stalks swaying where she slipped in: dry leaves brushing, a dense crackle that swells and settles
    d = max(0.3, d); n = int(d * SR); tt = t_(d); sh = np.sin(np.pi * np.minimum(1, tt / d)) ** 0.8
    dens = 600 * sh + 40; imp = (rng.random(n) < dens / SR) * rng.uniform(0.1, 1, n) ** 2
    x = hp(imp, 2500) * 1.2 + bp(imp, 700, 2500) * 0.5 + bp(noise(d), 700, 4500) * sh * 0.05
    return norm(fades(x, 0.03, 0.25), 0.6)
def cornrun(d=1.0):  # the family crashing through the corn rows: bursts of leaves pushed aside at running pace, stalks whipping back
    d = max(0.4, d); n = int(d * SR); x = np.zeros(n + SR)
    s = rng.uniform(0.0, 0.15)
    while s < d: add(x, corn(rng.uniform(0.25, 0.4)) * rng.uniform(0.5, 1.0), s); s += rng.uniform(0.16, 0.3)
    for s in rng.uniform(0, d, int(d * 2.5)): add(x, lp(norm(wav('whoosh_2'), 0.4), 4000) * rng.uniform(0.1, 0.25), s)
    return fades(rms_to(x[:n], -30), 0.1, 0.25)
def rung():  # a foot on a wooden rung of the scarecrow pole: the knock of the shoe, the old pole creaking under him
    x = np.zeros(int(0.7 * SR)); add(x, lp(pitch(KN[int(rng.integers(4))], rng.uniform(0.75, 0.9)), 2200) * 0.8, 0.0)
    add(x, creak(0.5, 220, 900) * 0.45, 0.06); return norm(x, 0.7)
def s11_amb(kind, d):
    # the beds by place (cues.js ambience() picks the kind from the look name, else from the line): all quiet (r8: beds
    # -6 dB, no audible ambience bed in the reference), never a tick, never a tune.
    if kind == 'fair':          # the fall fair in the golden afternoon: far crowd, far kids, a light wind over the field, birds
        x = murmur(d, 'town') * 0.55 + kids(d) * 0.25 + rms_to(lp(loop(wav('amb_suburb'), d), 1400), -44) + rms_to(wind(d, 1.0, 0.0, 0.25), -46) + lp(birds(d), 5000) * 0.08
    elif kind == 'fair_dusk':   # sunset at the fair: the crowd thinned, first crickets, the wind over the corn
        x = murmur(d, 'town') * 0.35 + rms_to(lp(loop(wav('amb_night'), d), 4000), -44) + rms_to(wind(d, 1.0, 0.0, 0.3), -44)
    elif kind in ('maze', 'maze_dusk'):  # inside the corn: the leaves stirring all round, wind, (dusk) crickets
        g = slow(d, 0.35, 0.0, 1.0) ** 2   # the gusts that stir the leaves
        x = rms_to(wind(d, 1.0, 0.0, 0.3), -44) + rms_to(bp(noise(d), 1500, 6500) * g + fftconvolve(_drops(int(d * SR), 60, 2.0) * g, _drop_kernel('corn'))[:int(d * SR)] * 0.3, -49)
        x += rms_to(lp(loop(wav('amb_night'), d), 4000), -45) if kind == 'maze_dusk' else lp(birds(d), 5000) * 0.06
    elif kind == 'mall':        # the mall: a big room tone, far shoppers, a hum
        x = rms_to(space(lp(noise(d), 300, 2), 0.4, (70, 130, 210)), -46) + rms_to(lp(murmur(d, 'town'), 1800), -42) + np.sin(2 * np.pi * 120 * t_(d)) * 0.0008
    elif kind == 'stadium':     # the bleachers: an outdoor crowd, far, a breeze
        x = rms_to(lp(murmur(d, 'fest'), 2200), -40) + rms_to(wind(d, 1.0, 0.0, 0.3), -47)
    elif kind == 'street':      # the sunny town street: the suburb, birds
        x = rms_to(loop(wav('amb_suburb'), d), -37) + birds(d) * 0.2
    else: return s8_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# levels (x the event's 'g'): set by ear against the speech (50 ms peaks re the speech RMS after the fx bus: small object
# sounds -12..-18 dB, story hits -6..-10: the bleachers' thunder is the one big diegetic SFX); 'rain' is a bed (the ducked bus)
GAIN.update({'rain': 1.0, 'thunder': 0.6, 'chop': 0.38, 'juice': 0.35, 'radio': 0.32, 'whimper': 0.17, 'corn': 0.8, 'cornrun': 1.0, 'rung': 0.24})
BED |= {'rain', 'cornrun'}
ONE.update({'rain': lambda e: rain(e.get('dur', 2.0), e.get('inten', 1.0), e.get('kind', 'ground')), 'thunder': lambda e: thunder(e.get('kind', 'big')),
            'chop': lambda e: chop(), 'juice': lambda e: juice(), 'radio': lambda e: radio(e.get('dur', 1.6)), 'whimper': lambda e: whimper(),
            'corn': lambda e: corn(e.get('dur', 1.2)), 'cornrun': lambda e: cornrun(e.get('dur', 1.0)), 'rung': lambda e: rung(),
            'amb': lambda e: s11_amb(e['kind'], e.get('dur', 2.0))})

# ---------------- s12: "The Fog Below" (the tree town over the fog, the storm, the fall, the village under the fog) ----------------
# Owner: the sound part (docs/SOUND_12.md). All synthesized from the shared CC0 library (sfx/: wood_knock, cloth, whoosh,
# bodyfall, amb_night, bird_*) and from THE VOICE ITSELF (build/voice.wav + build/timing.json): the fog's chant is the user's own
# two "Daniel..." of line 2, whispered (random phase) and layered into a far choir; the yell of line 34 echoes up into the fog.
# Placed by web/story/cues.js: on WORDS of the voice and on the destruction rigs' own sub-event times (SET.fx.events, passed
# here as e['ev']), and only while the source is in frame (the user's rule).
_VC = {}
def _voice():  # the narration (mono, SR), read once
    if 'v' not in _VC:
        a = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
        _VC['v'] = np.frombuffer(a, np.int16).astype(np.float64) / 32768
    return _VC['v']
def _whisper(x):  # a voiced word -> the same word whispered: STFT magnitudes with random phases (no pitch left, breath only)
    from scipy.signal import stft, istft
    _, _, Z = stft(x, SR, nperseg=1024, noverlap=768)
    Z = np.abs(Z) * np.exp(2j * np.pi * rng.random(Z.shape))
    _, y = istft(Z, SR, nperseg=1024, noverlap=768); y = hp(y[:len(x)], 900, 2) + bp(y[:len(x)], 300, 900) * 0.4
    return norm(y, 0.8)
def _names():  # the two "Daniel..." of line 2 (the fog's own chant in the script), cut out of the user's recording
    if 'n' not in _VC:
        T = json.load(open('build/timing.json'))['timing']; v = _voice(); out = []
        for w in (T[2]['words'] if len(T) > 2 else []):
            s, e = int(max(0, w['s'] - 0.03) * SR), int((w['e'] + 0.08) * SR)
            if e - s > int(0.15 * SR): seg = v[s:e].copy(); seg = fades(seg, 0.02, 0.06); out.append(seg / (np.max(np.abs(seg)) + 1e-9))
        if not out:  # no voice: a breathy two-syllable "dan-yel" shape
            out = [bp(noise(0.5), 1200, 5000) * np.sin(np.pi * np.minimum(1, t_(0.5) / 0.5)) ** 0.5]
        _VC['n'] = out; _VC['nw'] = [_whisper(x) for x in out]
    return _VC['n'], _VC['nw']
def _hall(x, taps=((0.083, 0.5), (0.137, 0.42), (0.211, 0.33), (0.297, 0.26), (0.389, 0.2), (0.53, 0.14), (0.71, 0.09))):  # a big soft space (the fog all round)
    y = x.copy()
    for k, (dt, g) in enumerate(taps): add(y, lp(x, 3000 - 300 * k) * g, dt)
    return y
def chant(d, kind='whisper'):
    # THE FOG CHANTS NAMES (the motif). whisper: the night fog under the town (1-2): far, breathy, "...niel ...niel", the voices
    # out of step; loud: "louder than ever" (15-17): denser, closer, more of them; warm: the villagers calling the names from
    # below (27): voiced (not whispered), many people of different pitch, a village square's air, warm and quiet.
    d = max(0.5, d); n = int(d * SR); x = np.zeros(n + 2 * SR); voiced, wh = _names()
    src = voiced if kind == 'warm' else wh
    gap = {'whisper': (0.45, 0.95), 'loud': (0.22, 0.5), 'warm': (0.3, 0.6)}[kind]
    for layer in range({'whisper': 2, 'loud': 3, 'warm': 3}[kind]):
        s = rng.uniform(0.0, 0.5)
        while s < d:
            g = rng.choice(src); r = rng.uniform(0.82, 1.18) if kind != 'warm' else rng.choice([0.72, 0.8, 0.9, 1.05, 1.2, 1.35]) * rng.uniform(0.97, 1.03)
            add(x, pitch(g, r) * rng.uniform(0.35, 1.0), s); s += rng.uniform(*gap)
    x = x[:n]
    if kind == 'warm': x = lp(hp(x, 180), 2600); x = _hall(x * 0.8, ((0.06, 0.35), (0.11, 0.25), (0.19, 0.18)))  # (the square's murmur is the village bed)
    else: x = _hall(lp(hp(x, 350), 5200 if kind == 'loud' else 4200))
    tt = t_(d); breath = lp(noise(d), 420, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.21 * tt) * np.sin(2 * np.pi * 0.083 * tt + 1))   # the fog's own slow breath
    x = rms_to(x, {'whisper': -33, 'loud': -31.5, 'warm': -33}[kind]) + (rms_to(breath, -40 if kind == 'whisper' else -39) if kind != 'warm' else 0)
    if kind == 'loud': x *= np.minimum(1, 0.55 + 0.45 * tt / max(1.0, d * 0.4))   # it swells ("louder than ever")
    return fades(x, 0.5, 0.6)
def srain(d, k=1.0):  # the storm: a wall of rain on the bark, the planks and the leaves, gusting (a bed, while the rain streaks are drawn)
    d = max(0.3, d); n = int(d * SR); k = max(0.3, float(k)); g = slow(d, 0.4, 0.55, 1.0)
    x = bp(noise(d), 900, 9000) * g * 0.05 + bp(noise(d), 300, 1100) * g * 0.02 + lp(noise(d), 300, 2) * 0.012
    x += fftconvolve(_drops(n, 900 * k, 1.8), _drop_kernel('corn'))[:n] * 0.35 + fftconvolve(_drops(n, 260 * k, 2.2), _drop_kernel('ground'))[:n] * 0.5
    return fades(rms_to(x, -30 + 4 * np.log2(k)), 0.15, 0.25)
def _mx(*xs):  # sum clips of different lengths (padded)
    out = np.zeros(max(len(a) for a in xs))
    for a in xs: out[:len(a)] += a
    return out
def _knock(r=1.0, lo=2500):  # one wooden knock (a plank, a board), pitched
    return lp(pitch(KN[int(rng.integers(4))], r), lo)
def _splinter(d=0.35, dens=1800, lo=1200):  # wood fibres tearing: a dense crackle that thins out
    t = t_(d); imp = (rng.random(len(t)) < dens * np.exp(-t / (d * 0.35)) / SR) * rng.uniform(0.2, 1, len(t)); return bp(imp, lo, 7000) * 3
def _thump(f=70, d=0.5, k=1.0):
    t = t_(d); return (np.sin(2 * np.pi * np.cumsum((f * 0.6 + f * 0.4 * np.exp(-t / 0.05)) / SR)) * np.exp(-t / 0.09) + lp(noise(d), 200) * env(d, 0.002, 0.04) * 2) * k
def bridgefall(ev=None):  # 5: the homeShop rope bridge: the rope snaps (a whip crack), the lashings tear, the planks tumble away into the fog
    ev = ev or {}; s0, tear = ev.get('snap', 0.0), ev.get('tear', 0.38); d = 3.0; x = np.zeros(int(d * SR))
    add(x, rope_snap(), s0); add(x, rope_snap() * 0.6, s0 + 0.09)
    add(x, _mx(_splinter(0.4, 1500) * 0.6, bcreak(0.5, 300, 1200, (25, 30)) * 0.5), tear)
    add(x, rope_whip() * 0.4, tear + 0.05)
    for j, s in enumerate(np.sort(rng.uniform(tear + 0.1, d - 0.4, 14))):   # the planks knocking on each other as they fall: further, softer, duller
        u = (s - tear) / (d - tear); add(x, _knock(rng.uniform(0.8, 1.3), 3200 - 2500 * u) * (1 - 0.85 * u) * rng.uniform(0.5, 1.0), s)
    return norm(fades(space(x, 0.2, (60, 110, 190)), 0.002, 0.3), 0.85)
def branchsnap(ev=None, snap=True):  # 6: the branch under Mom: three jolts of the crack opening, the SNAP, it hinges down on its fibres, tears free
    ev = ev or {}; js = ev.get('jolts', [0, 0.2, 0.4]); sn = ev.get('snap', 0.55); d = 2.2 if snap else 1.4; x = np.zeros(int(d * SR))
    for k, s in enumerate(js):   # each jolt: a deep creak and a small crackle of fibres (getting bigger)
        a = 0.45 + 0.25 * k; add(x, _mx(bcreak(0.2, 140, 650, (30, 25)), _splinter(0.12, 700, 1500) * 0.4, _knock(0.6, 900) * 0.6) * a, s)
    if snap:
        add(x, crack() * 1.1, sn); add(x, _thump(75, 0.6, 1.2), sn); add(x, _splinter(0.25, 3000, 1800) * 0.7, sn)
        add(x, bcreak(0.45, 120, 600, (12, 20)) * 0.7, sn + 0.12)           # it hinges down on the last fibres
        fr = ev.get('free') or sn + 0.5; add(x, _mx(_splinter(0.3, 900, 1200) * 0.5, bcreak(0.3, 200, 900) * 0.4), min(fr, d - 0.4))   # it tears free
    else: add(x, bcreak(0.6, 150, 700, (10, 18)) * 0.5, js[-1] + 0.1)
    return norm(fades(space(x, 0.18, (50, 95, 160)), 0.002, 0.2), 0.9 if snap else 0.4)   # (the jolts alone are much smaller than the snap)
def housefall(ev=None):  # 11: THE TREE HOUSE: the frame groans in jolts, the braces tear, it tips, breaks, the roof and the walls go, debris into the fog
    ev = ev or {}; d = 5.5; x = np.zeros(int(d * SR))
    for k, s in enumerate(ev.get('jolts', [0, 0.3, 0.55])): add(x, _mx(bcreak(0.35, 90, 450, (9, 14)), _knock(0.55, 700) * 0.5) * (0.5 + 0.2 * k), s)
    bg = ev.get('bracesGo', 0.35); add(x, _mx(crack() * 0.55, rope_snap() * 0.35), bg)
    tp = ev.get('tip', 0.7); add(x, _mx(bcreak(0.8, 70, 380, (6, 12)) * 0.9, bcreak(0.7, 250, 900, (14, 18)) * 0.3), tp)
    br = ev.get('break', 1.5)
    add(x, crack() * 1.0, br); add(x, _splinter(0.6, 3500, 900) * 0.8, br); add(x, _thump(55, 0.9, 1.6), br)
    for key, a in (('roof', 0.8), ('walls', 0.7)):
        s = ev.get(key)
        if s is not None: add(x, _mx(crack() * 0.5, _knock(0.5, 1200) * 0.8, _thump(65, 0.5, 0.8)) * a, s)
    for s in np.sort(rng.uniform(br + 0.2, br + 2.6, 22)):   # debris: boards, shingles, the furniture inside, falling away (duller)
        u = (s - br) / 2.6; add(x, _knock(rng.uniform(0.55, 1.1), 2400 - 1800 * u) * (1 - 0.8 * u) * rng.uniform(0.3, 0.9), s)
    rs = ev.get('ropeSnap')
    if rs is not None and rs < d - 0.6: add(x, rope_snap() * 0.5, rs)
    return norm(fades(space(x, 0.25, (60, 110, 190)), 0.002, 0.4), 0.9)
def limbcreak():  # 13-14: the storm branch working under the three of them: a long low groan, a higher stick-slip over it
    x = bcreak(1.3, 100, 480, (6, 12)); add(x, bcreak(0.8, 280, 900, (14, 20)) * 0.35, 0.25)
    return norm(fades(x, 0.05, 0.2), 0.7)
def mfall(d=3.0):  # 7: Mom falls away from him into the fog: the air rushes past, then it is swallowed (darker, further)
    d = max(0.8, d); t = t_(d); u = t / d
    x = bp(noise(d), 250, 2600) * (1 + 0.25 * np.sin(2 * np.pi * 9 * t)) + lp(noise(d), 180) * 0.7
    a = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.4) / (d * 0.35))
    y = x * (1 - u) ** 2 + lp(x, 450) * (1 - (1 - u) ** 2) * 1.6
    return norm(fades(y * a, 0.02, 0.3), 0.6)
def dfall(d=3.3, marks=None):
    # 21 THE FALL: "I fell through the fog." the wind roars up past him; "Cold. Loud." inside the fog: a muffled white roar
    # pressing on the ears (a low drone of air, close); "Blind.": gone, silence (the village comes up after, in the bed)
    d = max(1.0, d); m = list(marks or [0.4 * d, 0.6 * d, 0.8 * d]); c0, l0, b0 = (m + [d * 0.9] * 3)[:3]; t = t_(d)
    wind_ = bp(noise(d), 300, 2400) * (1 + 0.3 * np.sin(2 * np.pi * 13 * t)) + lp(noise(d), 160) * 0.9
    white = lp(noise(d), 900, 2) * 1.2 + lp(noise(d), 120, 2) * 2.0
    a_w = np.minimum(1, (t / 0.5) ** 1.3) * np.clip(1 - (t - c0) / 0.35, 0, 1)                       # the open-air roar until "Cold."
    a_m = np.clip((t - c0 + 0.2) / 0.35, 0, 1) * (0.75 + 0.35 * np.exp(-((t - l0) / 0.25) ** 2))      # inside the fog, peaking on "Loud."
    out = (rms_to(wind_, -20) * a_w + rms_to(white, -22) * a_m) * np.clip((b0 + 0.06 - t) / 0.06, 0, 1)   # cut to silence on "Blind."
    return fades(out, 0.03, 0.02)
def grip():  # 20 "And I let go.": his hand slides off Dad's wet sleeve / the bark: a short scrape and a cloth pull
    x = np.zeros(int(0.6 * SR)); add(x, bp(noise(0.25), 900, 5000) * env(0.25, 0.01, 0.08) * 0.8, 0); add(x, fit(wav('cloth_2'), int(0.45 * SR)) * 0.7, 0.02)
    add(x, bcreak(0.18, 400, 1300, (30, 20)) * 0.3, 0.0); return norm(x, 0.6)
def catch(small=False):  # 22 / 37: caught in many arms: a soft body thud into arms (no floor), the clothes, a short shuffle of feet under the weight
    x = np.zeros(int(0.9 * SR)); add(x, lp(norm(wav('bodyfall_0'), 0.9), 1400) * (0.5 if small else 0.9), 0.0)
    add(x, fit(wav('cloth_0'), int(0.5 * SR)) * 0.6, 0.0); add(x, fit(wav('cloth_2'), int(0.4 * SR)) * 0.4, 0.05)
    add(x, _thump(80, 0.4, 0.5 if small else 0.9), 0.0)
    for s in (0.12, 0.22, 0.31) if not small else (0.12,): add(x, lp(step('grass', 1, False), 2500) * 0.25, s)
    return norm(space(x, 0.1, (40, 75, 120)), 0.75)
def leap():  # 36 "and he jumped.": the push off the plank (a thud of the board, it springs back) and the air
    x = np.zeros(int(0.9 * SR)); add(x, _mx(_knock(0.7, 1500) * 0.6, _thump(70, 0.3, 0.6)), 0)
    add(x, fit(wav('cloth_2'), int(0.4 * SR)) * 0.5, 0.02); add(x, lp(pitch(norm(wav('whoosh_1'), 0.7), 0.85), 4000) * 0.9, 0.06)
    add(x, bcreak(0.3, 250, 900) * 0.25, 0.08); return norm(x, 0.75)
def echo(t0, t1):  # 34 "DAD! JUMP!": the yell going up through the fog: the voice itself, no dry, late soft repeats, darker each time
    v = _voice(); s, e = int(t0 * SR), int(min(len(v) / SR, t1 + 0.05) * SR); seg = hp(v[s:e].copy(), 250); seg = fades(seg, 0.01, 0.05)
    y = np.zeros(len(seg) + int(1.6 * SR))
    for k, (dt, g) in enumerate(((0.19, 0.55), (0.37, 0.36), (0.58, 0.23), (0.82, 0.14), (1.08, 0.08))): add(y, lp(seg, 3200 - 500 * k) * g, dt)
    y = _hall(y * 0.8, ((0.05, 0.3), (0.09, 0.22), (0.14, 0.15))); return fades(y, 0.0, 0.3)
def s12_amb(kind, d):
    # the beds by place (cues.js ambience(): by look). All quiet (r8: beds on the -6 dB bus, softened under the words).
    tt = t_(d)
    if kind == 'tree_night':    # high in the trees at night: wind through the crowns, the leaves, far crickets, now and then a far wind chime
        x = rms_to(wind(d, 1.0, 0.15, 0.22), -41) + rms_to(bp(noise(d), 2000, 7000) * slow(d, 0.3, 0.2, 1.0) ** 2, -50) + rms_to(lp(loop(wav('amb_night'), d), 3000), -47)
        for s in np.arange(rng.uniform(1.0, 3.0), d - 2.0, rng.uniform(5.0, 7.5)): add(x, sum(bell(f, 2.5, (1, 2.76, 5.4)) for f in rng.choice([1568, 1760, 2093, 2349], 2, replace=False)) * 0.003, s)
    elif kind == 'tree_day':    # by day: a lighter wind, leaves, birds in the crowns
        x = rms_to(wind(d, 1.0, 0.05, 0.25), -44) + rms_to(bp(noise(d), 2000, 7000) * slow(d, 0.35, 0.2, 1.0) ** 2, -50) + birds(d) * 0.22
    elif kind == 'tree_dusk':   # the flashback dusk: the wind, the last birds, the first crickets
        x = rms_to(wind(d, 1.0, 0.1, 0.22), -43) + lp(birds(d), 5000) * 0.08 + rms_to(lp(loop(wav('amb_night'), d), 3500), -48)
    elif kind == 'tree_storm':  # the storm (the rain itself is the srain bed, read off the screen): wind howling in the crowns, gusts, a low roar
        x = rms_to(wind(d, 1.0, 0.55, 0.5), -36) + rms_to(bp(noise(d), 1500, 6500) * slow(d, 0.6, 0.3, 1.0) ** 2, -42) + rms_to(lp(noise(d), 90, 2), -44)
    elif kind == 'village':     # under the fog: a still night square, people about, crickets, the lanterns' little flames, no wind
        x = murmur(d, 'town') * 0.5 + rms_to(lp(loop(wav('amb_night'), d), 5000), -42) + fire(d) * 0.35 + rms_to(lp(noise(d), 160, 2), -50)
    elif kind == 'fall': x = np.zeros(int(d * SR))
    else: return s11_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# levels (x the event's 'g'): set against the speech (50 ms peaks re the speech RMS after the fx bus: small object sounds
# -12..-18 dB, story hits -6..-10: the tree house and the branch snap are the big diegetic hits); chant / srain are beds
GAIN.update({'chant': 1.0, 'srain': 1.0, 'bridgefall': 0.37, 'branchsnap': 0.28, 'housefall': 0.42, 'limbcreak': 0.37, 'mfall': 0.38, 'dfall': 0.5,
             'grip': 0.075, 'catch': 0.24, 'leap': 0.2, 'echo': 0.42})
BED |= {'chant', 'srain'}
ONE.update({'chant': lambda e: chant(e.get('dur', 2.0), e.get('kind', 'whisper')), 'srain': lambda e: srain(e.get('dur', 2.0), e.get('k', 1.0)),
            'bridgefall': lambda e: bridgefall(e.get('ev')), 'branchsnap': lambda e: branchsnap(e.get('ev'), e.get('snap', True)),
            'housefall': lambda e: housefall(e.get('ev')), 'limbcreak': lambda e: limbcreak(), 'mfall': lambda e: mfall(e.get('dur', 3.0)),
            'dfall': lambda e: dfall(e.get('dur', 3.3), e.get('marks')), 'grip': lambda e: grip(), 'catch': lambda e: catch(e.get('small', False)),
            'leap': lambda e: leap(), 'echo': lambda e: echo(e['t0'], e['t1']),
            'amb': lambda e: s12_amb(e['kind'], e.get('dur', 2.0))})

# ---------------- s14: "Never Climb the Mountain" (the roaring mountain, the dragons, the lava, the eruption, the sneeze) ----------------
# Owner: the sound part. All synthesized (plus the shared CC0 library in sfx/: whoosh, cloth, door, bodyfall, amb_night,
# amb_suburb, bird_*). Placed by web/story/cues.js: on WORDS of the voice, gated on the source being in frame (the user's rule).
# A cue whose sound swells to a peak (the roars) is pushed PK14[kind] seconds before its word, so the peak lands on the word.
PK14 = {'mountain': 1.0, 'dragon': 0.32, 'muffled': 1.0, 'small': 0.22, 'far': 0.32}
def _glottal(f0, d, rough=0.5, subh=0.35):  # a rough saw source: f0 (array) + period doubling + 20-40 Hz roughness
    t = t_(d); f0 = np.asarray(f0) * (1 + 0.04 * lp(rng.standard_normal(len(t)), 12, 2) / 0.05)
    ph = np.cumsum(f0 / SR); src = 2 * (ph % 1) - 1 + subh * (2 * ((ph / 2) % 1) - 1)
    a = np.abs(lp(rng.standard_normal(len(t)), 32, 2)); am = 1 - rough + rough * a / (np.percentile(a, 90) + 1e-9)
    return src * np.clip(am, 0, 1.5)
def _formants(x, F, bw=0.22, g=(1.0, 0.7, 0.35)):
    return sum(bp(x, f * (1 - bw), f * (1 + bw)) * k for f, k in zip(F, g))
def roar(kind='dragon'):
    # THE ROAR. mountain: the midnight roar far up the mountain: a low rumble that swells for 1 s into a huge dark growl, a long
    # tail off the slopes. dragon: Dad's roar close: an open "aaah" growl, rough, a sub under it. small: Daniel's (higher, shorter,
    # a bit cute). muffled: the mountain through the bedroom glass (+ the pane buzzing). far: the dragon on the rim (dark, a tail).
    pk = PK14[kind]
    if kind in ('mountain', 'muffled'):
        d = 3.6; t = t_(d); u = np.clip((t - pk) / (d - pk), 0, 1)
        f0 = np.where(t < pk, 44 + 10 * t / pk, 54 - 16 * u)
        v = _formants(np.tanh(2.2 * _glottal(f0, d, 0.6, 0.5)), (380, 760, 1700), 0.25)
        e = np.where(t < pk, (t / pk) ** 2.2, np.exp(-(t - pk) / 1.1))
        rum = lp(noise(d), 75, 4) * np.where(t < pk, (t / pk) ** 1.2, np.exp(-(t - pk) / 1.6)) * 6
        x = lp(v * e, 1500) + rum + lp(noise(d), 600) * e * 0.15
        x = _hall(x, ((0.11, 0.5), (0.23, 0.4), (0.37, 0.3), (0.55, 0.22), (0.8, 0.14), (1.1, 0.08)))[:len(t)]
        if kind == 'muffled':
            x = lp(x, 420, 4) * 1.6; buzz = bp(noise(d), 1800, 3600) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 37 * t))) * e
            x += buzz * 0.06 * np.std(x) / (np.std(buzz) + 1e-9) * 3
        return norm(fades(x, 0.02, 0.5), 0.85)
    big = kind in ('dragon', 'far'); d = 2.0 if big else 1.15; t = t_(d); u = t / d
    a = pk / d
    f0 = (np.where(u < a, 75 + 40 * u / a, 115 - 45 * (u - a) / (1 - a))) if big else (np.where(u < a, 150 + 70 * u / a, 220 - 60 * (u - a) / (1 - a)))
    F = (620, 1080, 2450) if big else (820, 1500, 3000)
    v = _formants(np.tanh(2.5 * _glottal(f0, d, 0.55 if big else 0.4, 0.45 if big else 0.2)), F)
    br = _formants(noise(d), F, 0.3) * 0.2
    e = np.minimum(1, t / pk) ** 1.4 * np.exp(-np.maximum(0, t - pk - (0.45 if big else 0.2)) / (0.35 if big else 0.2))
    x = (v + br) * e + (lp(noise(d), 110, 4) * e * 3 if big else 0)
    if big: x += np.sin(2 * np.pi * np.cumsum(f0 / 2 / SR)) * e * 0.5 * np.std(v)
    x = lp(x, 2600 if kind == 'far' else 5000)
    x = _hall(x, ((0.07, 0.35), (0.15, 0.28), (0.26, 0.2), (0.41, 0.12))) if kind == 'far' else space(x, 0.2, (31, 59, 97))
    return norm(fades(x[:len(t)], 0.005, 0.25), 0.85)
def gulp(size=1.0):
    # one big wet swallow: a wet click at the back of the throat, a dark "glunk" (a resonant cavity that drops then closes),
    # a heavy low push going down (the lava bulge), a little lava gurgle after. size 1 = Dad, ~0.55 = Daniel (higher, smaller).
    d = 0.75; t = t_(d); x = np.zeros(len(t)); r = 1 / max(0.3, size)
    add(x, bp(noise(0.03), 700 * r ** 0.5, 2600 * r ** 0.5) * env(0.03, 0.0008, 0.008) * 0.7, 0.0)
    L = 0.26; tt = t_(L); f = (95 * r ** 0.6) * (1 - 0.35 * np.sin(np.pi * np.minimum(1, tt / L))) * (1 + 0.6 * (tt / L) ** 3)
    add(x, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.01) * np.exp(-tt / 0.1) * 1.0, 0.02)
    add(x, _formants(_glottal(np.full(len(tt), 70 * r ** 0.6), L, 0.4, 0.3), (420 * r ** 0.4, 850 * r ** 0.4, 2000), 0.2) * np.sin(np.pi * tt / L) ** 2 * 0.35, 0.03)
    LL = 0.45; t2 = t_(LL); add(x, np.sin(2 * np.pi * np.cumsum((70 - 35 * t2 / LL) * r ** 0.5 / SR)) * np.minimum(1, t2 / 0.02) * np.exp(-t2 / 0.16) * 0.8 * size ** 0.5, 0.12)
    for s in 0.25 + rng.uniform(0, 0.35, 5): add(x, blub(rng.uniform(70, 140) * r ** 0.5, rng.uniform(0.05, 0.1), 1.4) * rng.uniform(0.1, 0.25), s)
    return norm(fades(space(lp(x, 4500), 0.12, ROOMS), 0.002, 0.15), 0.85)
def lava(d, kind='pool', k=1.0):
    # THE LAVA (a bed while it is in frame). pool: the crater: a deep viscous roar of heat, slow heavy bubbles bursting (low
    # bloops), a hiss and the crust crackling. boil: the pool bubbling up (line 22): denser, bigger, rising. river: the lava
    # river rolling down to the house: a rolling low roar, chunks tumbling, dense crackle. rocks: the hot rocks (40): crackle + sizzle.
    d = max(0.3, d); n = int(d * SR); x = np.zeros(n + SR); tt = t_(d); u = tt / d
    rate = {'pool': 2.6, 'boil': 7.0, 'river': 2.2, 'rocks': 0.6}[kind] * k
    s = rng.exponential(1 / rate)
    while s < d:
        big = rng.uniform(0.6, 1.0) * (1 + (0.6 * u[min(n - 1, int(s * SR))] if kind == 'boil' else 0))
        add(x, blub(rng.uniform(45, 95) / big, rng.uniform(0.14, 0.3) * big, 1.1) * big, s)
        add(x, bp(noise(0.08), 300, 1800) * env(0.08, 0.002, 0.02) * 0.35 * big, s + rng.uniform(0.1, 0.2))   # the skin bursting
        s += rng.exponential(1 / rate)
    heat = lp(noise(d), 220, 2) * slow(d, 0.4, 0.5, 1.0) * (1.2 if kind != 'rocks' else 0.2)
    crk_rate = {'pool': 40, 'boil': 70, 'river': 110, 'rocks': 60}[kind]
    imp = (rng.random(n) < crk_rate / SR) * rng.uniform(0.15, 1, n) ** 2
    x[:n] += heat * 0.5 + bp(imp, 1500, 7000) * 1.6 + hp(noise(d), 3500) * 0.03 * slow(d, 1.5, 0.4, 1.0)
    if kind == 'river':   # the roll: a heavy low rumble that surges, rocks and chunks tumbling in it
        x[:n] += lp(noise(d), 90, 4) * slow(d, 0.6, 0.5, 1.0) * 6 + bp(noise(d), 150, 600) * slow(d, 0.9, 0.3, 1.0) * 0.5
        for s in rng.uniform(0, d, int(d * 3)): add(x, _thump(rng.uniform(55, 95), 0.4, rng.uniform(0.3, 0.8)), s)
    if kind == 'boil': x[:n] *= 0.6 + 0.4 * u
    if kind == 'rocks': x[:n] += sizzle(d) * 0.6 * np.std(x[:n]) / 0.05
    lvl = {'pool': -31, 'boil': -28, 'river': -27, 'rocks': -33}[kind]
    return fades(rms_to(lp(x[:n], 6000), lvl + 6 * np.log10(max(0.2, k))), 0.25, 0.3)
def rockhit(a=1.0):  # one rock landing (the falling rocks after the blast, the ledge breaking)
    d = 0.45; t = t_(d); f = rng.uniform(55, 110)
    return (bp(noise(d), 300, 3500) * env(d, 0.001, 0.03) + np.sin(2 * np.pi * np.cumsum((f * (1 + np.exp(-t / 0.03))) / SR)) * np.exp(-t / 0.09) * 0.8
            + bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.03) / 0.05) * (t > 0.03) * 0.25) * a
def rockcrack(big=True):
    # big: Mia's ledge cracking (18): a sharp stone CRACK, the slab grinding, pebbles trickling down into the lava.
    # small: the hot rocks crackling on the path (16): a few dry pops and ticks.
    if not big:
        d = 0.9; x = np.zeros(int(d * SR))
        for s in np.sort(rng.uniform(0, 0.7, 9)): add(x, bp(noise(0.02), 1500, 7000) * env(0.02, 0.0004, 0.004) * rng.uniform(0.3, 1.0), s)
        add(x, rockhit(0.4), 0.05); return norm(space(x, 0.15), 0.6)
    d = 1.6; t = t_(d); x = np.zeros(len(t))
    add(x, hp(noise(0.05), 1200) * env(0.05, 0.0003, 0.008) * 1.5, 0.0)
    add(x, bp(noise(0.3), 250, 3000) * env(0.3, 0.001, 0.06), 0.0); add(x, _thump(70, 0.6, 1.2), 0.0)
    add(x, bcreak(0.55, 180, 900, (25, 35)) * 0.7, 0.08)                      # the slab grinding on its break
    for s in np.sort(rng.uniform(0.15, 1.4, 14)): add(x, bp(noise(0.02), 1200, 6000) * env(0.02, 0.0004, 0.005) * rng.uniform(0.1, 0.5), s)
    return norm(fades(space(x, 0.25, (40, 80, 130)), 0.0, 0.2), 0.9)
def pebble():  # a pebble skittering off the ledge and into the lava: clicks, a little "plip" and a hiss
    x = np.zeros(int(1.1 * SR))
    for k, s in enumerate((0.0, 0.11, 0.19, 0.25)): add(x, bp(noise(0.015), 2500, 8000) * env(0.015, 0.0003, 0.003) * (1 - 0.2 * k), s)
    add(x, blub(220, 0.06, 1.5) * 0.4, 0.55); add(x, hp(noise(0.5), 3000) * env(0.5, 0.01, 0.15) * 0.15, 0.56)
    return norm(x, 0.5)
def eruption():
    # 23 "And it BLEW.": the blast: a cracking split, a huge low boom (55 -> 22 Hz), the roar of the column going up, lava bombs
    # and rocks raining down for 5 s, a long rumble off the mountain under it all.
    d = 7.5; t = t_(d); x = np.zeros(len(t))
    add(x, hp(noise(0.12), 900) * env(0.12, 0.0005, 0.025) * 1.5, 0.0)
    boomx = np.sin(2 * np.pi * np.cumsum((22 + 33 * np.exp(-t / 0.25)) / SR)) * np.minimum(1, t / 0.004) * (0.6 * np.exp(-t / 0.3) + 0.4 * np.exp(-t / 1.6))
    x += boomx * 1.4 + lp(noise(d), 250, 2) * np.exp(-t / 0.35) * 3.0
    x += bp(noise(d), 120, 1400) * np.minimum(1, t / 0.05) * np.exp(-t / 1.4) * 1.2 * (0.7 + 0.3 * slow(d, 3, 0, 1))   # the column's roar
    x += lp(noise(d), 80, 4) * np.minimum(1, t / 0.3) * np.exp(-t / 3.2) * 8                                          # the rumble
    for s in np.sort(rng.uniform(0.9, 5.8, 34)): u = (s - 0.9) / 4.9; add(x, rockhit(rng.uniform(0.25, 0.8) * (1 - 0.6 * u)), s)
    for s in rng.uniform(0.4, 3.0, 8): add(x, bp(noise(0.5), 400, 2500) * np.sin(np.pi * np.minimum(1, t_(0.5) / 0.5)) * 0.25, s)   # bombs whistling past
    return norm(fades(_hall(x, ((0.09, 0.35), (0.19, 0.28), (0.33, 0.2), (0.52, 0.12)))[:len(t)], 0.0, 0.6), 0.95)
def wingflap(size=1.0, a=1.0):  # one leathery wing beat: a deep air whump, the membrane snapping taut
    d = 0.5; t = t_(d); r = 1 / max(0.3, size)
    x = lp(noise(d), 380 * r ** 0.5, 2) * np.minimum(1, t / 0.04) * np.exp(-t / 0.11) * 2.2 + bp(noise(d), 150 * r ** 0.5, 700 * r ** 0.5) * env(d, 0.02, 0.08)
    x += bp(noise(d), 900 * r ** 0.4, 3200) * env(d, 0.002, 0.018) * 0.35 + np.sin(2 * np.pi * np.cumsum((45 + 30 * np.exp(-t / 0.05)) * r ** 0.4 / SR)) * np.exp(-t / 0.08) * 0.4 * size
    return x * a
def flaps(d, rate=1.4, size=1.0, both=False):  # flying: wing beats at the flap rate (both: Dad's slower, bigger beats too), the wind
    d = max(0.3, d); n = int(d * SR); x = np.zeros(n + SR)
    for s in np.arange(rng.uniform(0, 0.3), d, 1 / rate): add(x, wingflap(size, rng.uniform(0.75, 1.0)), s + rng.uniform(-0.02, 0.02))
    if both:
        for s in np.arange(rng.uniform(0.2, 0.6), d, 1 / (rate * 0.72)): add(x, wingflap(1.0, rng.uniform(0.55, 0.75)) * 0.7, s)
    x[:n] += wind(d, 0.25, 0.1, 0.5)
    return norm(fades(x[:n], 0.08, 0.2), 0.7)
def wingsweep():  # 35: Dad spreading his wings over the town: one slow huge sweep (a long air whoosh and a low whump)
    x = np.zeros(int(1.6 * SR)); add(x, lp(pitch(norm(wav('whoosh_1'), 0.7), 0.5), 1800) * 0.8, 0.0); add(x, wingflap(1.3, 1.0), 0.45)
    return norm(fades(x, 0.1, 0.3), 0.7)
def wingsnap():  # 28 "and I grew wings.": the membranes unfolding and snapping open
    x = np.zeros(int(0.9 * SR)); add(x, pitch(fit(wav('cloth_2'), int(0.4 * SR)), 0.8) * 0.6, 0.0)
    add(x, wingflap(0.6, 1.0), 0.12); add(x, hp(noise(0.04), 1500) * env(0.04, 0.0005, 0.006) * 0.7, 0.13)
    return norm(x, 0.75)
def claw_whoosh():  # 19 "The dragon spun around": the big body turning, the claw sweeping through the air
    x = np.zeros(int(1.0 * SR)); add(x, lp(pitch(norm(wav('whoosh_1'), 0.7), 0.7), 3200), 0.0); add(x, fit(norm(wav('whoosh_2'), 0.6), int(0.6 * SR)) * 0.5, 0.12)
    add(x, wingflap(1.0, 0.6), 0.25); return norm(fades(x, 0.01, 0.2), 0.75)
def dive():  # 31 "So I dove": the small dragon diving past: a long falling whoosh with the wind in it
    x = np.zeros(int(1.3 * SR)); add(x, lp(pitch(norm(wav('whoosh_1'), 0.7), 0.6), 4000), 0.0)
    w = wind(1.1, 0.6, 0.2, 2.0) * np.linspace(0.3, 1, int(1.1 * SR)) ** 2; add(x, w * 0.3, 0.0); return norm(fades(x, 0.05, 0.2), 0.75)
def lsplash():  # 31 into the lava: a thick heavy slap, a big low bloop, it sizzles
    d = 1.4; t = t_(d); x = np.zeros(len(t))
    add(x, lp(noise(0.15), 700) * env(0.15, 0.002, 0.04) * 1.5, 0.0); add(x, blub(55, 0.3, 1.2) * 1.0, 0.02); add(x, _thump(60, 0.5, 1.0), 0.0)
    add(x, sizzle(1.1) * 0.8, 0.15); return norm(fades(x, 0.0, 0.3), 0.85)
def puff(kind='sneeze'):
    # sneeze: a little puff of smoke out of the nose (12, 27) and a hiss; flour: a soft dusty puff; poof: a comic puff (37);
    # fff: a smoky "fff" breath out of the burnt loaf (42)
    d = {'sneeze': 0.7, 'flour': 0.45, 'poof': 0.6, 'fff': 0.9}[kind]; t = t_(d); x = np.zeros(len(t))
    if kind == 'fff': x += bp(noise(d), 1200, 6000) * np.sin(np.pi * np.minimum(1, t / d)) ** 0.8 * 0.6 + lp(noise(d), 400) * env(d, 0.03, 0.2) * 0.3
    else:
        lo, hi, dec = {'sneeze': (350, 2600, 0.09), 'flour': (500, 3500, 0.06), 'poof': (180, 1600, 0.12)}[kind]
        x += bp(noise(d), lo, hi) * env(d, 0.006, dec)
        if kind == 'poof': x += np.sin(2 * np.pi * np.cumsum((160 - 90 * t / d) / SR)) * np.exp(-t / 0.08) * 0.4
        if kind == 'sneeze': x += hp(noise(d), 3500) * np.minimum(1, t / 0.08) * np.exp(-t / 0.25) * 0.3
    return norm(fades(x, 0.002, 0.1), 0.6)
def firewhoosh():  # 27 "It was fire.": the flame bursting out: an ignition rush, a roaring flame body that flutters, crackles
    d = 1.5; t = t_(d); e = np.minimum(1, t / 0.06) * np.exp(-np.maximum(0, t - 0.25) / 0.45)
    fl = 0.75 + 0.25 * np.sin(2 * np.pi * 11 * t + 2 * slow(d, 4)); x = (lp(noise(d), 900, 2) * 1.5 + bp(noise(d), 900, 4500) * 0.5) * e * fl
    x += np.sin(2 * np.pi * np.cumsum((70 + 40 * np.exp(-t / 0.1)) / SR)) * np.exp(-t / 0.15) * 0.5
    imp = (rng.random(len(t)) < 80 * e / SR) * rng.uniform(0.2, 1, len(t)); x += bp(imp, 1500, 7000) * 2.0
    y = np.zeros(len(t)); add(y, lp(pitch(norm(wav('whoosh_1'), 0.7), 0.8), 5000) * 0.5, 0.0)
    return norm(fades(space(x + y, 0.15), 0.004, 0.3), 0.85)
def shimmer(d=2.0):
    # 28 "My hands glowed. And I grew wings.": the transformation building: a soft hum that climbs an octave, a tremolo in it,
    # a glitter of tiny bright grains getting denser (soft: under the words)
    d = max(0.5, d); t = t_(d); u = t / d; f = 220 * 2 ** u
    x = sum(np.sin(2 * np.pi * np.cumsum(f * h / SR) + h) / h for h in (1, 2, 3, 4.01)) * (0.7 + 0.3 * np.sin(2 * np.pi * (6 + 4 * u) * t))
    x *= np.minimum(1, t / 0.3) * (0.4 + 0.6 * u)
    gr = np.zeros(len(t))
    for s in np.sort(rng.uniform(0, d, int(d * 30))) :
        if rng.random() < 0.3 + 0.7 * s / d: L = 0.04; tt = t_(L); add(gr, np.sin(2 * np.pi * rng.uniform(3000, 7000) * tt) * np.exp(-tt / 0.01) * 0.25, s)
    return norm(fades(lp(x, 4000) + gr, 0.1, 0.15), 0.55)
def tboom():  # 29 "I was a dragon.": the flash of the change: a deep soft whoomp, an air burst, a glittering tail
    d = 1.6; t = t_(d); x = np.sin(2 * np.pi * np.cumsum((35 + 30 * np.exp(-t / 0.12)) / SR)) * np.minimum(1, t / 0.006) * np.exp(-t / 0.4) * 1.2
    x += bp(noise(d), 300, 3000) * env(d, 0.004, 0.15) * 0.6 + hp(noise(d), 4000) * np.exp(-t / 0.5) * 0.1
    add(x, shimmer(1.2)[: int(1.2 * SR)] * 0.25 * np.linspace(1, 0, int(1.2 * SR)), 0.1)
    return norm(fades(x, 0.0, 0.3), 0.85)
def sparkle():  # 29 "...like glasses.": a tiny glint on the rings round his eyes
    x = np.zeros(int(0.6 * SR))
    for k, (s, f) in enumerate(((0, 4200), (0.06, 5600), (0.12, 7000))): L = 0.3; tt = t_(L); add(x, np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.06) * (1 - 0.25 * k), s)
    return norm(x, 0.4)
def coolhiss(d=2.4, small=False):  # 33 "The lava stopped.": the front stops and steams: a big hiss, a crust crackle, a low settle
    d = 0.9 if small else d; t = t_(d); e = np.minimum(1, t / (0.05 if not small else 0.15)) * np.exp(-t / (d * 0.45))
    x = (hp(noise(d), 2200) + bp(noise(d), 4000, 9000) * 0.6) * e * (0.8 + 0.2 * slow(d, 6))
    imp = (rng.random(len(t)) < 60 * e / SR) * rng.uniform(0.2, 1, len(t)); x += bp(imp, 1200, 6000) * 1.2
    if not small: add(x, _thump(55, 0.6, 0.6), 0.0)
    return norm(fades(x, 0.003, 0.3), 0.6 if not small else 0.35)
def spicy():  # 32 "the spiciest soup in the world": a comic sizzle and a steam whistle with a wobble (his ears steaming)
    d = 1.5; t = t_(d); e = np.minimum(1, t / 0.15) * np.minimum(1, (d - t) / 0.3)
    wh = np.sin(2 * np.pi * np.cumsum((1900 + 700 * np.minimum(1, t / 0.5) + 60 * np.sin(2 * np.pi * 7 * t)) / SR)) * e * 0.35 + bp(noise(d), 1800, 3200) * e * 0.15
    return norm(wh + sizzle(d) * 0.7, 0.5)
def kiss():  # 5: a soft goodnight kiss on the forehead
    x = np.zeros(int(0.25 * SR)); add(x, bp(noise(0.03), 1200, 4500) * env(0.03, 0.001, 0.006), 0.0); add(x, bp(noise(0.05), 600, 2500) * env(0.05, 0.002, 0.012) * 0.5, 0.035)
    return norm(x, 0.4)
def ticks(d, n0=0):  # the bedroom clock, close: tick ... tock, once a second
    x = np.zeros(int(d * SR) + SR)
    for k, s in enumerate(np.arange(0.02, d, 1.0)): add(x, tick1((k + n0) % 2 == 1) * 0.9 + lp(tick1(), 900) * 0.3, s)
    return x[:int(d * SR)]
def fclick():  # 15 the flashlight switching on: a small plastic switch, two clicks
    x = np.zeros(int(0.15 * SR)); add(x, click() * 0.8, 0.0); add(x, lp(click(), 3000) * 0.6, 0.03); return x
def giggle():  # 7 "Mia thinks it's hilarious.": a little girl's giggle, "hehehehe" falling
    x = np.zeros(int(1.1 * SR)); s = 0.0
    for k in range(6):
        L = 0.085; tt = t_(L); f0 = (470 - 18 * k) * (1 + 0.05 * np.sin(np.pi * tt / L))
        v = formant_voice(f0, L, [(700, 2300, 3300), (650, 2100, 3200)], 0.12, 0.35) * np.sin(np.pi * tt / L) ** 1.3 * (1 - 0.1 * k)
        add(x, v, s); s += L + rng.uniform(0.04, 0.06)
    return norm(space(hp(x, 250), 0.12, ROOMS), 0.5)
def laugh():  # 37 "She just laughed.": Mom's warm laugh, "ha-ha-ha-ha" falling off, a breath after
    x = np.zeros(int(1.5 * SR)); s = 0.0
    for k in range(5):
        L = 0.13 - 0.008 * k; tt = t_(L); f0 = (265 - 12 * k) * (1 - 0.08 * tt / L)
        v = formant_voice(f0, L, [(820, 1250, 2700), (760, 1200, 2650)], 0.13, 0.3) * np.sin(np.pi * tt / L) ** 1.2 * (1 - 0.13 * k)
        add(x, v, s); s += L + 0.07 + 0.01 * k
    add(x, bp(noise(0.3), 700, 2500) * np.sin(np.pi * t_(0.3) / 0.3) * 0.08, s + 0.05)
    return norm(lp(hp(x, 180), 4500), 0.5)
def grunt():  # 24 the dragon turning to look: a curious low "hm?" rising
    d = 0.55; t = t_(d); u = t / d; f0 = 72 + 40 * u ** 1.5
    v = _formants(np.tanh(2 * _glottal(f0, d, 0.4, 0.3)), (330, 900, 2200), 0.2) * np.sin(np.pi * np.minimum(1, u * 1.05)) ** 0.8
    return norm(lp(v, 2500), 0.6)
def purr(d=1.4):  # 20 "Got you, peanut.": a warm low rumble in the big chest under the line
    d = max(0.5, d); t = t_(d); f0 = 40 + 4 * np.sin(2 * np.pi * 0.8 * t)
    v = lp(_glottal(f0, d, 0.7, 0.2), 320, 4) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 1.1 * t)))
    return norm(fades(v + lp(noise(d), 90) * 2, 0.25, 0.4), 0.6)
def chain(d=1.4):  # 3 the melted swing set: a bent chain creaking slowly in the wind (metal stick-slip, a faint ring)
    x = bcreak(d, 900, 2600, (6, 9)); add(x, ringb((1850, 2770, 4120), 0.8, 0.12) * 0.15, d * 0.4); return norm(fades(x, 0.1, 0.2), 0.5)
def crunch(bite=True):  # bread: a crusty bite (41, 42) / the crust crackling (6 the basket, 40 the loaves on the hot rocks)
    d = 0.35 if bite else 0.8; t = t_(d); e = env(d, 0.003, 0.08) if bite else np.sin(np.pi * t / d) ** 0.6
    imp = (rng.random(len(t)) < (2500 if bite else 400) * e / SR) * rng.uniform(0.2, 1, len(t)) ** 2
    x = bp(imp, 1200, 8000) * 3 + bp(noise(d), 800, 3000) * e * (0.25 if bite else 0.05)
    if bite: add(x, _thump(140, 0.15, 0.3), 0.0)
    return norm(x, 0.55 if bite else 0.35)
def s14_amb(kind, d):
    # the beds by place (cues.js ambience(): by look). Quiet (r8: the -6 dB bed bus, softened under the words).
    tt = t_(d); cr = lambda f=4000: lp(loop(wav('amb_night'), d), f)
    far = lambda: lp(noise(d), 70, 4) * slow(d, 0.15, 0.3, 1.0) ** 2       # the mountain's far grumble under the town
    if kind == 'm_night':      # the town at night: crickets, a light wind, the mountain grumbling far off
        x = rms_to(cr(), -45) + rms_to(wind(d, 1.0, 0.1, 0.2), -47) + rms_to(far(), -45)
    elif kind == 'm_flash':    # the flashbacks: the same night, low-passed and hushed, a faint film hiss
        x = rms_to(lp(cr(), 1200), -48) + rms_to(lp(far(), 60), -46) + rms_to(hp(noise(d), 3000), -60)
    elif kind == 'm_erupt':    # the night of the eruption after the blast: the mountain rumbling hard, far crackle, wind
        x = rms_to(lp(noise(d), 80, 4) * slow(d, 0.3, 0.5, 1.0), -36) + rms_to(wind(d, 1.0, 0.2, 0.3), -44) + rms_to(cr(3000), -50)
    elif kind == 'm_home':     # the bedroom at night: room tone, the crickets through the window
        x = rms_to(room(d), -46) + rms_to(cr(1800), -50)
    elif kind == 'm_morning':  # the kitchen / the bedroom in the morning: room tone, birds outside the window
        x = rms_to(room(d), -47) + lp(birds(d), 4500) * 0.12
    elif kind == 'm_day':      # the street by day: the town about, birds
        x = rms_to(lp(loop(wav('amb_suburb'), d), 6000), -42) + birds(d) * 0.18
    elif kind == 'm_path':     # the mountain path: wind on the slope, the grumble closer, sparse crickets
        x = rms_to(wind(d, 1.0, 0.3, 0.3), -41) + rms_to(far(), -42) + rms_to(cr(2500), -53)
    elif kind == 'm_crater':   # the rim: hot wind, the heat's low roar (the lava itself is the lava bed, read off the screen)
        x = rms_to(wind(d, 1.0, 0.2, 0.4), -43) + rms_to(lp(noise(d), 130, 2), -43)
    elif kind == 'm_dawn':     # sunrise over the town: morning birds, a soft high wind
        x = birds(d) * 0.3 + rms_to(wind(d, 1.0, 0.05, 0.25), -47)
    else: return s12_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# levels (x the event's 'g'), set against the speech (50 ms peaks re the speech RMS after the fx bus: small object sounds
# -12..-18 dB, story hits -6..-10: the eruption, the roars and the gulps are the big ones); lava is a bed
GAIN.update({'roar': 0.5, 'gulp': 0.2, 'lava': 0.85, 'rockcrack': 0.32, 'pebble': 0.32, 'eruption': 0.55, 'wingflap': 0.3, 'flaps': 0.3,
             'wingsweep': 0.28, 'wingsnap': 0.25, 'claw_whoosh': 0.26, 'dive': 0.22, 'lsplash': 0.21, 'puff': 0.22, 'firewhoosh': 0.36,
             'shimmer': 0.14, 'tboom': 0.24, 'sparkle': 0.13, 'coolhiss': 0.45, 'spicy': 0.16, 'kiss': 0.38, 'ticks': 0.53, 'fclick': 0.6,
             'giggle': 0.25, 'laugh': 0.24, 'grunt': 0.22, 'purr': 0.2, 'chain': 0.25, 'crunch': 0.45})
BED |= {'lava'}
ONE.update({'roar': lambda e: roar(e.get('kind', 'dragon')), 'gulp': lambda e: gulp(e.get('size', 1.0)),
            'lava': lambda e: lava(e.get('dur', 2.0), e.get('kind', 'pool'), e.get('k', 1.0)), 'rockcrack': lambda e: rockcrack(e.get('big', True)),
            'pebble': lambda e: pebble(), 'eruption': lambda e: eruption(), 'wingflap': lambda e: wingflap(e.get('size', 1.0)),
            'flaps': lambda e: flaps(e.get('dur', 2.0), e.get('rate', 1.4), e.get('size', 0.6), e.get('both', False)), 'wingsweep': lambda e: wingsweep(),
            'wingsnap': lambda e: wingsnap(), 'claw_whoosh': lambda e: claw_whoosh(), 'dive': lambda e: dive(), 'lsplash': lambda e: lsplash(),
            'puff': lambda e: puff(e.get('kind', 'sneeze')), 'firewhoosh': lambda e: firewhoosh(), 'shimmer': lambda e: shimmer(e.get('dur', 2.0)),
            'tboom': lambda e: tboom(), 'sparkle': lambda e: sparkle(), 'coolhiss': lambda e: coolhiss(small=e.get('small', False)), 'spicy': lambda e: spicy(),
            'kiss': lambda e: kiss(), 'ticks': lambda e: ticks(e.get('dur', 1.5)), 'fclick': lambda e: fclick(), 'giggle': lambda e: giggle(),
            'laugh': lambda e: laugh(), 'grunt': lambda e: grunt(), 'purr': lambda e: purr(e.get('dur', 1.4)), 'chain': lambda e: chain(e.get('dur', 1.4)),
            'crunch': lambda e: crunch(e.get('bite', True)),
            'amb': lambda e: s14_amb(e['kind'], e.get('dur', 2.0))})

# ---------------- s16: "Hug Before Midnight" (the square at midnight, the bell, the frost, the ice, last year's firework) ----------------
# All synthesized here (plus the shared CC0 sfx/: cloth_*, whoosh_*, bodyfall_0, wood_knock_*, amb_*, bird_*). Placed by
# web/story/cues.js on WORDS of the voice (every cue moves with a new recording) and on the picture's own firework show.
# Ids are h_* (+ the older step / subboom / zoom / shimmer / catch / whoosh / swish). The beds h_night / h_flash / h_mia / h_day /
# h_fest come in as 'amb' kinds (cues.js ambience()).
def _env2(d, a, r):  # attack a, release r, sustain 1 between (a soft pad shape)
    t = t_(d); return np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, np.maximum(0, d - t) / max(r, 1e-3))
def _sinsum(fs, d, amps=None, det=0.0):
    t = t_(d); amps = amps or [1] * len(fs)
    return sum(a * (np.sin(2 * np.pi * f * t + k) + (np.sin(2 * np.pi * f * (1 + det) * t + 2 * k) if det else 0)) for k, (f, a) in enumerate(zip(fs, amps)))
def _saw(f, d, det=0.004):  # two detuned saws (a soft string / organ body once low-passed)
    t = t_(d); return sum(2 * ((f * (1 + s * det) * t + k * 0.3) % 1) - 1 for k, s in enumerate((-1, 1))) / 2
def _pop(d=0.03, lo=1500):  # one sharp little crack (a firework crackle, a crystal breaking)
    return bp(noise(d), lo, min(lo * 5, 16000)) * env(d, 0.0002, d / 6)
def _sprinkle(d, rate, mk, shape=None):  # a Poisson train of clips mk() over d (rate per s, shaped 0..1 by `shape(u)`)
    x = np.zeros(int(d * SR) + SR); s = 0.0
    while True:
        s += rng.exponential(1 / max(rate, 1e-3))
        if s >= d: break
        if shape is None or rng.random() < shape(s / d): add(x, mk(), s)
    return x[:int(d * SR)]

# ---- the BELL (the tower bell; one strike). A deep church bell: hum, prime, tierce, quint, nominal ... each partial a
# beating doublet (the warble), the clapper's iron clank on top (r2: B2 = 123.5 Hz, high-passed at 85 Hz: no sub mud), a long tail in the square (the houses round it slap it back).
BELL_P = ((0.5, 0.4, 9.0), (1.0, 0.6, 6.0), (1.19, 0.55, 4.0), (1.5, 0.35, 3.0), (2.0, 0.6, 3.2), (2.51, 0.3, 2.0), (2.66, 0.25, 1.8),
          (3.01, 0.2, 1.4), (4.17, 0.12, 0.9), (5.43, 0.07, 0.6))
BELL_F = 123.5   # B2: a big tower bell whose prime still sits above the phone-speaker floor
def _bell_core(f=BELL_F, d=7.0):
    t = t_(d); x = np.zeros_like(t)
    for k, (p, a, dec) in enumerate(BELL_P):
        fr = f * p; bt = 0.6 + 0.4 * k
        x += a * (np.sin(2 * np.pi * fr * t + k) + 0.7 * np.sin(2 * np.pi * (fr + bt) * t + 2 * k)) * np.exp(-t / dec)
    return x * np.minimum(1, t / 0.002)
_BELL = {}
def h_bell(kind='chime'):
    d = {'bong': 8.0, 'bong12': 9.0, 'chime': 6.0, 'far': 4.5, 'last': 5.5}.get(kind, 6.0)
    if kind not in _BELL: _BELL[kind] = _bell_core(BELL_F, d)
    x = _BELL[kind].copy() * rng.uniform(0.95, 1.0)
    clank = _mx(bp(noise(0.06), 700, 5000) * env(0.06, 0.0003, 0.012) * 2.2, ringb((1830, 2770, 4120), 0.25, 0.05) * 0.5)
    add(x, clank, 0.0)
    if kind in ('bong', 'bong12'):   # the big ones: the iron really hit, a low body under it
        t = t_(1.2); add(x, np.sin(2 * np.pi * BELL_F * t) * np.exp(-t / 0.5) * 0.5 + lp(noise(1.2), 250) * env(1.2, 0.002, 0.08) * 1.2, 0.0)
        x = _hall(x, ((0.11, 0.45), (0.19, 0.38), (0.29, 0.3), (0.41, 0.24), (0.57, 0.18), (0.78, 0.12), (1.05, 0.08)))
        return norm(hp(x, 85, 2), 0.95 if kind == 'bong12' else 0.9)   # (the weight under it is the subboom on the hits bus)
    if kind == 'far': x = lp(x, 1600, 2) * 0.8
    if kind == 'last': x = lp(x, 2200, 2)   # last year (the flashback): softer, a little far
    return norm(hp(_hall(x), 85, 2), 0.55 if kind == 'chime' else 0.38)
def h_numslam(n=1):  # the big chime number slamming onto the screen: a short punchy thump + a bright air pop
    d = 0.6; t = t_(d); x = np.sin(2 * np.pi * np.cumsum((55 + 60 * np.exp(-t / 0.03)) / SR)) * np.exp(-t / 0.12)
    x += bp(noise(d), 1500, 7000) * env(d, 0.001, 0.02) * 0.5
    return norm(x * (1.0 if n == 12 else 0.85), 0.8)

# ---- FROST: crystals forming over a body (a crisp crackle with glassy rings), the climbing bed, the ICE LOCK
def _crystal(): f = rng.uniform(2600, 7500); return _mx(ringb((f, f * 1.47), 0.12, 0.025) * rng.uniform(0.2, 0.7), _pop(0.02, 3000) * rng.uniform(0.3, 1))
def h_frost(size=0.7):
    d = 0.45 + 0.35 * size
    x = _sprinkle(d, 140 * (0.6 + size), _crystal, lambda u: (1 - u) ** 1.2)
    x += hp(noise(d), 4000) * env(d, 0.004, 0.09) * 0.35 * size          # the "fsst" of the frost spreading
    x += lp(_sinsum((1650, 2475), d), 6000) * env(d, 0.01, 0.15) * 0.04   # a faint glassy whine
    return norm(fades(x, 0.003, 0.05), 0.6)
def h_frostbed(d=2.0, k=1.0):
    d = max(0.4, d); x = _sprinkle(d, 160 * k, _crystal, lambda u: 0.25 + 0.75 * u)
    x += hp(noise(d), 3500) * (0.2 + 0.8 * t_(d) / d) * 0.12
    return norm(fades(x, 0.1, 0.15), 0.5)
def h_icelock():  # "On the twelfth, you're ICE.": a sub knock, a hard glassy clank, a burst of crystals, a cold ring
    d = 2.2; t = t_(d); x = np.zeros(int(d * SR))
    add(x, np.sin(2 * np.pi * np.cumsum((38 + 40 * np.exp(-t / 0.05)) / SR)) * np.exp(-t / 0.35) * 1.3, 0)
    add(x, ringb((1210, 1930, 2890, 4730, 6120), 1.6, 0.5) * 0.45, 0.0)
    add(x, bp(noise(0.08), 800, 9000) * env(0.08, 0.0002, 0.015) * 1.5, 0)
    add(x, h_frost(1.0) * 0.6, 0.01)
    add(x, _sinsum((2637, 3951), d, det=0.0015) * np.exp(-t / 0.9) * 0.05, 0.05)
    return norm(_hall(x), 0.9)
def h_tink(n=0, g=1.0):  # a glassy "tink" on a statue cut (each one its own note, up a pentatonic)
    f = (1760, 1975, 2349, 2637, 3136, 3520)[n % 6]
    return norm(_mx(ringb((f, f * 2.76, f * 5.4), 0.9, 0.35), _pop(0.01, 4000) * 0.3), 0.5) * g
def h_creak(size=0.7):  # the ice taking weight: a slow stick-slip groan through glassy resonances + a deep settle
    d = 0.6 + 0.7 * size; t = t_(d); rate = 18 + 26 * np.sin(np.pi * t / d) ** 2
    pulses = np.diff(np.floor(np.cumsum(rate / SR)), prepend=0) * (0.5 + 0.5 * rng.random(len(t)))
    x = bp(pulses, 700, 1600, 2) * 1.2 + bp(pulses, 2400, 3600, 2) * 0.6 + bp(pulses, 180, 420, 2) * 1.5 * size
    x *= np.sin(np.pi * t / d) ** 0.6
    x += _sprinkle(d, 30, _crystal) * 0.5
    return norm(x, 0.6)
def h_wind(d=2.0): return norm(fades(wind(max(0.5, d), 1.0, 0.6, 0.8) * np.sin(np.linspace(0, np.pi, int(max(0.5, d) * SR))) ** 0.7, 0.1, 0.3), 0.5)

# ---- the comic bits: the flush, the door, the toilet-paper stings, the squeeze, the glasses, the catch
def h_flush():  # the flush through a kiosk door (memory: a little muffled): the handle clunk, the rush, the swirl, the gurgle
    d = 2.2; t = t_(d); x = np.zeros(int(d * SR))
    add(x, _mx(_knock(1.6, 4000) * 0.5, _thump(140, 0.15, 0.3)), 0.0)
    sw = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.9) / 0.5)
    x += bp(noise(d), 400, 3500) * sw * (0.7 + 0.3 * np.sin(2 * np.pi * (3 + 2 * t) * t)) * 0.8
    for s in np.sort(rng.uniform(0.9, 2.0, 12)): add(x, blub(rng.uniform(220, 420), 0.1, 2.2) * 0.3, s)
    return norm(lp(x, 3000), 0.7)
def h_doorbang():  # the kiosk door flung open, slamming the wall
    x = np.zeros(int(0.8 * SR)); add(x, knock(1.0) * 1.2, 0); add(x, _thump(75, 0.5, 1.0), 0.0)
    add(x, bp(noise(0.3), 300, 2500) * env(0.3, 0.002, 0.06) * 0.6, 0.01); add(x, _knock(0.8, 3000) * 0.4, 0.12)
    return norm(space(x, 0.25), 0.85)
def h_comic(kind='wah'):  # 'wah': a muted-trumpet "wah-waaah" (the toilet paper); 'tada': a little two-note "ta-da!"
    if kind == 'tada':
        x = np.zeros(int(1.2 * SR))
        for s, f, L in ((0.0, 523.25, 0.12), (0.14, 783.99, 0.8)):
            tt = t_(L); v = sum(np.sin(2 * np.pi * f * h * tt) / h ** 1.3 for h in range(1, 7)) * np.minimum(1, tt / 0.01) * np.exp(-tt / (L * 0.6))
            v *= 1 + 0.15 * np.sin(2 * np.pi * 5.5 * tt) * (tt > 0.15); add(x, v, s)
        return norm(lp(x, 4500), 0.6)
    x = np.zeros(int(1.4 * SR)); s = 0.0
    for f, L in ((233.1, 0.28), (220.0, 0.28), (207.7, 0.75)):
        tt = t_(L); u = tt / L; f0 = f * (1 + 0.012 * np.sin(2 * np.pi * 6 * tt) * (u > 0.3)) * (1 - 0.06 * (u ** 3 if L > 0.5 else 0))
        src = 2 * ((np.cumsum(f0 / SR)) % 1) - 1
        wah = 500 + 1300 * np.sin(np.pi * np.minimum(1, u * (1.6 if L < 0.5 else 1.0))) ** 2
        y = np.zeros(len(tt)); blk = max(1, len(tt) // 16)
        for a in range(0, len(tt), blk): b = min(len(tt), a + blk); c = wah[(a + b) // 2]; y[a:b] = bp(src[a:b], c * 0.7, c * 1.3)
        add(x, y * np.minimum(1, tt / 0.02) * np.minimum(1, (L - tt) / 0.06), s); s += L + 0.02
    return norm(lp(x, 3500), 0.6)
def h_squeeze():  # a big squeeze hug: the coats crushed, a little comic rubber squeak
    x = np.zeros(int(0.7 * SR)); add(x, fit(wav('cloth_2'), int(0.5 * SR)) * 0.8, 0); add(x, fit(wav('cloth_0'), int(0.45 * SR)) * 0.5, 0.05)
    add(x, pitch(squeak(0.22), 1.25) * 0.45, 0.12)
    return norm(x, 0.6)
def h_glasses(far=0, nofall=0):  # the glasses pop off: a fast whoosh + glint ... and land on the cobbles: clatter, a bounce, a tick
    x = np.zeros(int(1.4 * SR)); add(x, glint() * 0.8, 0.0); add(x, ringb((5200, 7400), 0.25, 0.06) * 0.25, 0.02)
    if not nofall:
        s = 0.42 + 0.12 * far
        for k, (dt, a) in enumerate(((0, 1.0), (0.13, 0.55), (0.22, 0.35), (0.28, 0.2))):
            add(x, _mx(bp(noise(0.03), 2000, 9000) * env(0.03, 0.0002, 0.006), ringb((3100 + 400 * k, 6300), 0.12, 0.03) * 0.3) * a, s + dt)
    return norm(x, 0.6)
def h_catch():  # Leo catches the glasses: a palm closing (a soft slap), the plastic tick inside the hand
    x = np.zeros(int(0.5 * SR)); add(x, _mx(hp(noise(0.04), 900) * env(0.04, 0.0005, 0.009) * 1.0, _thump(160, 0.12, 0.5)), 0)
    add(x, ringb((3900, 5800), 0.08, 0.015) * 0.3, 0.012); add(x, fit(wav('cloth_0'), int(0.25 * SR)) * 0.25, 0.0)
    return norm(x, 0.6)
def h_paper():  # the toilet-paper roll set down: a soft cardboard thump and a paper rustle
    x = np.zeros(int(0.6 * SR)); add(x, _mx(_thump(220, 0.15, 0.4), bp(noise(0.08), 400, 2500) * env(0.08, 0.001, 0.02) * 0.5), 0)
    add(x, bp(noise(0.35), 2500, 9000) * np.sin(np.pi * t_(0.35) / 0.35) * 0.15, 0.04); return norm(x, 0.5)
def h_hugs(n=2):  # coats pressing into hugs: n soft cloth rustles with a soft "fmp" each
    x = np.zeros(int((0.6 + 0.35 * n) * SR))
    for k in range(n):
        s = k * rng.uniform(0.15, 0.32); add(x, fit(pitch(wav('cloth_0' if k % 2 else 'cloth_2'), rng.uniform(0.85, 1.1)), int(0.5 * SR)) * rng.uniform(0.6, 1.0), s)
        add(x, lp(_thump(110, 0.2, 0.25), 600), s + 0.04)
    return norm(x, 0.55)
def h_slip(): return norm(fit(pitch(wav('cloth_0'), 1.35), int(0.35 * SR)) * np.linspace(1, 0.2, int(0.35 * SR)) + fit(pitch(wav('cloth_2'), 1.5), int(0.35 * SR)) * 0.4, 0.5)
def h_wrapper():  # candy wrapper: a dense crinkle in two little scrunches
    x = np.zeros(int(0.8 * SR))
    for s, L in ((0.0, 0.25), (0.32, 0.3)):
        y = _sprinkle(L, 420, lambda: _pop(0.006, 2500) * rng.uniform(0.2, 1)); add(x, y * np.sin(np.pi * t_(L) / L) ** 0.5, s)
    return norm(x, 0.45)
def h_push():  # a shove: an arm thrown through the air + the coat + a soft body push
    x = np.zeros(int(0.7 * SR)); add(x, fit(pitch(wav('whoosh_2'), 1.3), int(0.4 * SR)) * 0.8, 0); add(x, fit(wav('cloth_2'), int(0.45 * SR)) * 0.6, 0.06)
    add(x, _thump(95, 0.3, 0.6), 0.12); return norm(x, 0.7)
def h_slam():  # Mia slamming into his back: a heavy body thud, the coats, a little "huff" of air, the ice under him groaning
    x = np.zeros(int(1.4 * SR)); add(x, norm(wav('bodyfall_0'), 0.9) * 0.8, 0); add(x, _thump(62, 0.6, 1.4), 0)
    add(x, fit(wav('cloth_2'), int(0.5 * SR)) * 0.7, 0.0); add(x, bp(noise(0.2), 400, 2200) * env(0.2, 0.004, 0.05) * 0.4, 0.03)
    add(x, h_creak(0.4) * 0.35, 0.18); return norm(x, 0.9)
def h_dash(d=0.8):  # Mia's quick little running steps on the snow (+ the air as she launches)
    d = max(0.3, d); x = np.zeros(int((d + 0.4) * SR))
    for s in np.arange(0.02, d - 0.05, 0.19): add(x, step('snow', 0.7, True), s)
    add(x, fit(pitch(wav('whoosh_1'), 1.2), int(0.4 * SR)) * 0.3, max(0, d - 0.3)); return norm(x[:int(d * SR)], 0.55)
def h_pant(d=2.0):  # a kid running: quick breaths in and out
    d = max(0.5, d); x = np.zeros(int(d * SR)); s = 0.1; k = 0
    while s < d - 0.25:
        L = 0.17 if k % 2 else 0.22; tt = t_(L); v = bp(noise(L), 600 if k % 2 else 900, 2600) * np.sin(np.pi * tt / L) ** 1.5 * (0.6 if k % 2 else 1.0)
        add(x, v, s); s += L + 0.08; k += 1
    return norm(fades(x, 0.05, 0.1), 0.35)

# ---- last year: the falling shell, the skid, the burst, the smoke, the screams, the stampede
def h_fall(d=0.8):  # the shell falling out of the sky: a descending whistle, sputtering
    d = max(0.3, d); t = t_(d); u = t / d; f = 2600 * (1 - 0.6 * u)
    x = np.sin(2 * np.pi * np.cumsum(f / SR)) * (0.5 + 0.5 * rng.random(len(t)) ** 4) * 0.4 + bp(noise(d), 1500, 6000) * 0.4
    return norm(x * np.minimum(1, t / 0.1) * (0.4 + 0.6 * u), 0.5)
def h_skid(d=1.0):  # it hits the cobbles: a clank, then skids + tumbles + fizzes (cardboard scraping, sparks spitting)
    d = max(0.3, d); t = t_(d); x = np.zeros(int(d * SR))
    add(x, _mx(_knock(1.3, 5000) * 0.8, _thump(120, 0.2, 0.6)), 0)
    x += bp(noise(d), 600, 3000) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 7 * t))) * 0.5
    x += _sprinkle(d, 120, lambda: _pop(0.01, 2500) * rng.uniform(0.2, 1))
    x += hp(noise(d), 5000) * 0.25 * (0.6 + 0.4 * np.sin(2 * np.pi * 31 * t))
    return norm(x * np.minimum(1, (d - t) / 0.05 + 0.3), 0.6)
def h_burst():  # the ground BURST in the crowd: a hard bang, a boom, a crackling ring of sparks, glass rattling in the windows
    d = 3.0; x = np.zeros(int(d * SR)); t = t_(d)
    add(x, bp(noise(0.05), 300, 9000) * env(0.05, 0.0002, 0.01) * 2.5, 0)
    add(x, BOOM * 0.9, 0)
    add(x, _sprinkle(1.8, 260, lambda: _pop(0.012, 2000) * rng.uniform(0.2, 1), lambda u: (1 - u) ** 1.5) * 0.7, 0.08)
    add(x, ringb((2400, 3600, 5100), 0.6, 0.15) * 0.08, 0.05)
    return norm(_hall(x), 0.95)
def h_smoke(kind='bank'):  # the smoke bank billowing out (a big soft whoosh) / clearing (a long wind wash)
    if kind == 'clear': d = 2.6; return norm(fades(wind(d, 1.0, 0.1, 0.4) * np.sin(np.linspace(0, np.pi, int(d * SR))), 0.2, 0.4), 0.4)
    d = 1.6; t = t_(d); x = lp(noise(d), 900, 2) * np.minimum(1, t / 0.08) * np.exp(-t / 0.6) + bp(noise(d), 200, 600) * np.exp(-t / 0.4) * 0.5
    return norm(x, 0.6)
def _scream1(L, f0):  # one person screaming: a high glottal "aaah", a rough rising-falling glide
    tt = t_(L); u = tt / L; f = f0 * (1 + 0.25 * np.sin(np.pi * u) + 0.03 * np.sin(2 * np.pi * 7 * tt))
    v = formant_voice(f, L, [(850, 1500, 2900), (750, 1300, 2700)], 0.15, 0.35) * np.sin(np.pi * u) ** 0.7
    return v
def h_screams(d=3.0):  # the crowd panicking: screams, shouts, out of step, thinning out (last year: kept a little back)
    d = max(1.0, d); x = np.zeros(int(d * SR) + SR)
    for k in range(14):
        L = rng.uniform(0.35, 0.9); s = rng.uniform(0, d * 0.85) * (0.6 if k < 6 else 1)
        add(x, _scream1(L, rng.uniform(380, 900)) * rng.uniform(0.3, 1.0), s)
    for k in range(10):
        L = rng.uniform(0.15, 0.3); add(x, formant_voice(rng.uniform(180, 320), L, [(700, 1200, 2600), (500, 900, 2400)], 0.18, 0.3) * np.sin(np.pi * t_(L) / L) * 0.6, rng.uniform(0, d))
    x = x[:int(d * SR)] * (1 - 0.6 * t_(d) / d)
    return norm(fades(_hall(lp(hp(x, 250), 4500)), 0.05, 0.4), 0.6)
def h_stampede(d=2.0): return norm(lp(stampede(max(0.6, d)), 3500), 0.6)
def h_roar(d=2.2):  # the crowd closing over Leo (Mia's memory): a muffled roar of voices and feet swelling, then swallowed
    t = t_(d); x = murmur(d, 'fest') + stampede(d) * 0.5 + bp(noise(d), 200, 1200) * 0.02
    return norm(lp(x, 1300) * np.sin(np.pi * np.minimum(1, t / d * 1.2)) ** 1.2, 0.6)

# ---- music-like cues (pads, tones, pulses, stings, swells): soft, under the words
def h_pad(d=4.0, kind='sad'):  # a soft sad pad: A minor (A2 C3 E3 + B3 colour), slow in, slow out, gently moving
    d = max(1.0, d); t = t_(d)
    x = sum(_saw(f, d) * a for f, a in ((110, 0.8), (130.8, 0.6), (164.8, 0.6), (246.9, 0.25), (329.6, 0.2)))
    x = lp(x, 700, 2) * (0.85 + 0.15 * np.sin(2 * np.pi * 0.25 * t)) + _sinsum((220, 261.6, 329.6), d) * 0.05
    return norm(x * _env2(d, 1.2, 1.2), 0.45)
def h_tone(d=3.0, kind='held'):  # 'held': a soft held fifth (E4 B4); 'thin': one high cold tone with a slow beat + air
    d = max(0.6, d); t = t_(d)
    if kind == 'thin': x = _sinsum((1318.5,), d, det=0.002) * 0.5 + hp(noise(d), 6000) * 0.08
    else: x = _sinsum((329.6, 493.9), d, det=0.003) * 0.5 + lp(_saw(164.8, d), 500) * 0.15
    return norm(x * _env2(d, 0.8, 0.6), 0.35)
def h_heart(d=4.0):  # a heartbeat (lub-dub, ~72 bpm), soft and low
    d = max(0.8, d); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.05, d, 0.83): add(x, _thump(55, 0.25, 1.0), s); add(x, _thump(48, 0.22, 0.6), s + 0.24)
    return norm(lp(x[:int(d * SR)], 140, 4), 0.6)
def h_pulse(d=2.0):  # the rising pulse into the BONG: low synth pulses getting faster and higher, a swell, cut at the end
    d = max(0.6, d); t = t_(d); u = t / d; rate = 2.0 + 4.0 * u ** 1.5
    ph = np.cumsum(rate / SR); gate = np.exp(-((ph % 1) * 9))
    f = 55 * 2 ** (u * 0.5); sw = 2 * ((np.cumsum(f / SR)) % 1) - 1; x = (lp(sw, 350, 2) * (1 - u) + lp(sw, 1500, 2) * u) * gate
    x += hp(noise(d), 3000) * u ** 4 * 0.3
    return norm(x * (0.3 + 0.7 * u) * np.minimum(1, (d - t) / 0.02), 0.55)
def h_revcym(d=1.0):  # a reverse cymbal rising into the word, cut on it
    d = max(0.3, d); t = t_(d); u = t / d
    x = (hp(noise(d), 3000) * 0.8 + bp(noise(d), 800, 3000) * 0.3) * u ** 3
    x[-int(0.004 * SR):] *= np.linspace(1, 0, int(0.004 * SR)); return norm(x, 0.55)
def h_reveal(kind='hard'):  # the reveal stings. hard ("pushing"): a low hit + a minor string stab that blooms; soft ("mitten"): a tender swell + a glass bell
    if kind == 'hard':
        d = 2.6; t = t_(d); x = np.zeros(int(d * SR))
        add(x, HIT * 1.0, 0)
        ch = sum(_saw(f, d) * a for f, a in ((73.4, 0.9), (146.8, 0.7), (174.6, 0.6), (220, 0.55), (293.7, 0.4), (349.2, 0.3)))   # D minor
        add(x, lp(ch, 2200, 2) * env(d, 0.01, 0.9) * 0.9, 0)
        add(x, ringb((1174.7, 1396.9, 1760), 2.0, 0.7) * 0.15, 0.0)
        return norm(_hall(x), 0.9)
    d = 3.0; t = t_(d); ch = sum(_saw(f, d) * a for f, a in ((174.6, 0.6), (220, 0.5), (261.6, 0.5), (392, 0.3)))   # F add9 (warm, tender)
    x = lp(ch, 1500, 2) * np.minimum(1, t / 0.35) * np.exp(-np.maximum(0, t - 0.5) / 1.2)
    x += ringb((1396.9, 2093, 2793.8), d, 0.9) * 0.18
    return norm(_hall(x), 0.6)
def h_warm(d=4.0):  # THE WARMTH: a warm major swell (C major spread wide, string-ish), opening up, glittering on top
    d = max(1.5, d); t = t_(d); u = t / d
    ch = sum(_saw(f, d, 0.005) * a for f, a in ((65.4, 0.7), (130.8, 0.7), (196, 0.6), (261.6, 0.55), (329.6, 0.5), (392, 0.4), (523.3, 0.3)))
    cut = 500 + 2500 * np.minimum(1, u / 0.55) ** 1.5
    y = np.zeros(len(t)); blk = 2048
    for a in range(0, len(t), blk): b = min(len(t), a + blk + 512); y[a:b] += lp(ch[a:b], cut[min(len(t) - 1, (a + b) // 2)], 2) * np.hanning(b - a)
    sh = _sprinkle(d, 18, lambda: ringb((rng.choice([1046.5, 1318.5, 1568, 2093, 2637]),), 0.7, 0.3) * 0.25, lambda q: q)
    x = y * np.minimum(1, u / 0.6) ** 1.6 * np.minimum(1, (1 - u) / 0.35) + sh
    return norm(x, 0.6)
def h_musicbox(d=3.0):  # Mia's motif on a music box (C major, soft)
    d = max(1.0, d); x = np.zeros(int(d * SR) + SR)
    for k, (s, n) in enumerate(((0, 76), (0.32, 79), (0.64, 81), (0.96, 79), (1.44, 76), (1.76, 74), (2.08, 76), (2.56, 72))):
        if s > d - 0.2: break
        f = 440 * 2 ** ((n - 69) / 12); tt = t_(1.4)
        add(x, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2.01 * f * tt) + 0.1 * np.sin(2 * np.pi * 3.97 * f * tt)) * np.exp(-tt / 0.45) * np.minimum(1, tt / 0.003), s)
    return norm(x[:int(d * SR)], 0.4)
def h_chord():  # the end: a warm bell chord, arpeggiated up (C E G C)
    x = np.zeros(int(2.4 * SR))
    for k, f in enumerate((523.3, 659.3, 784.0, 1046.5)): add(x, ringb((f, f * 2.0, f * 3.0), 2.2, 0.9) * (0.8 - 0.1 * k), k * 0.07)
    return norm(x, 0.5)
def h_rwhoosh(kind=None):  # a reversed whoosh that peaks ON the cut (cue led 0.5-0.55 s); 'time' + a reversed bell shimmer; 'soft' darker
    w = norm(wav('whoosh_1')[::-1], 0.8); n = int(0.6 * SR); w = fit(w[-n:] if len(w) >= n else np.pad(w, (n - len(w), 0)), n)
    if kind == 'time': w = w + fit(ringb((1568, 2093, 3136), 0.6, 0.3)[::-1], n) * 0.25
    if kind == 'soft': w = lp(w, 1800)
    return norm(w, 0.6)

# ---- the climax: the shards, the CRACK, the snow-fall, the cheers, the laughs
def _shard(): f = rng.uniform(1800, 6500); return _mx(ringb((f, f * 1.63, f * 2.41), 0.35, rng.uniform(0.05, 0.14)) * rng.uniform(0.2, 0.8), _pop(0.008, 3500) * 0.5)
def h_crack(small=0):  # CRACK!: the shell splitting: a sharp crack, a glassy shatter, a deep boom (small: a statue cracking free, far)
    d = 2.4; x = np.zeros(int(d * SR))
    add(x, bp(noise(0.03), 1200, 12000) * env(0.03, 0.0001, 0.004) * 3.0, 0)                 # the crack itself
    add(x, bp(noise(0.12), 400, 3000) * env(0.12, 0.0005, 0.03) * 1.2, 0.004)
    add(x, _sprinkle(0.8, 140, _shard, lambda u: (1 - u) ** 2), 0.02)                        # the shatter
    if not small:
        add(x, BOOM * 0.8, 0.0); add(x, ringb((990, 1480, 2210), 1.5, 0.5) * 0.15, 0.0)
        return norm(_hall(x), 0.95)
    return norm(lp(_hall(x), 4500), 0.6)
def h_cracking(d=1.5):  # cracks spreading over the ice: sharp ticks and short creaks getting denser
    d = max(0.4, d); x = _sprinkle(d, 40, lambda: _mx(_pop(0.015, 1800) * rng.uniform(0.3, 1), ringb((rng.uniform(1500, 4000),), 0.1, 0.03) * 0.3), lambda u: 0.2 + 0.8 * u ** 1.5)
    add(x, h_creak(0.5) * 0.3, 0.0); return norm(fades(x, 0.02, 0.02), 0.5)
def h_shards(d=1.8):  # shards flying, landing on the cobbles, sliding, tinkling to a stop
    d = max(0.5, d); x = _sprinkle(d, 55, _shard, lambda u: (1 - u) ** 1.3)
    x += bp(noise(d), 2500, 8000) * np.exp(-t_(d) / 0.5) * 0.15
    return norm(fades(x, 0.003, 0.1), 0.55)
def h_snowfall(d=1.5):  # his frost falling off like snow: a soft powder whoosh full of tiny tinkles
    d = max(0.5, d); t = t_(d)
    x = hp(noise(d), 2500) * np.sin(np.pi * t / d) * 0.25 + _sprinkle(d, 45, lambda: ringb((rng.uniform(3000, 8000),), 0.2, 0.05) * 0.3)
    return norm(fades(x, 0.1, 0.2), 0.4)
def h_cheer(d=3.0, kind='near'):  # the square cheering: voices, whoops, whistles, claps
    d = max(1.0, d); x = cheer(d)
    for k in range(5):  # whoops
        L = rng.uniform(0.3, 0.6); tt = t_(L); add(x, formant_voice(rng.uniform(300, 520) * (1 + 0.4 * tt / L), L, [(600, 1000, 2500), (750, 1300, 2700)], 0.15, 0.25) * np.sin(np.pi * tt / L) * 0.05, rng.uniform(0.05, d * 0.6))
    for k in range(2):  # finger whistles
        L = 0.5; tt = t_(L); add(x, np.sin(2 * np.pi * np.cumsum((2200 + 600 * np.sin(np.pi * tt / L)) / SR)) * np.sin(np.pi * tt / L) * 0.03, rng.uniform(0.1, d * 0.6))
    if kind == 'far': x = lp(_hall(x), 2200)
    return norm(fades(x[:int(d * SR)], 0.05, 0.4), 0.55)
def h_laugh():  # the crowd laughs: several laughs out of step, a few close, most far
    x = np.zeros(int(2.0 * SR))
    for k in range(6): add(x, pitch(laugh(), rng.uniform(0.75, 1.3)) * rng.uniform(0.4, 1.0), rng.uniform(0, 0.4))
    return norm(_hall(lp(x, 4000)), 0.5)
def h_drips(d=2.4): return drip(d)

# ---- fireworks (read off the picture's show)
def h_fw(kind='peony', far=1, muf=0, seed=0):
    d = 3.2 if kind == 'willow' else 2.2; t = t_(d); x = np.zeros(int(d * SR))
    f = 45 + 35 * np.exp(-t / 0.08)
    add(x, np.sin(2 * np.pi * np.cumsum(f / SR)) * np.exp(-t / 0.3) * 0.5, 0)                  # the thump
    add(x, bp(noise(0.06), 200, 5000) * env(0.06, 0.0003, 0.012) * 1.4, 0)                       # the bang
    add(x, lp(noise(d), 300) * env(d, 0.002, 0.25) * 0.6, 0)
    if kind == 'crackle': add(x, _sprinkle(1.2, 90, lambda: _pop(0.01, 2000) * rng.uniform(0.2, 1)) * 0.5, 0.35)
    if kind == 'willow': add(x, hp(noise(2.4), 3500) * np.exp(-t_(2.4) / 1.0) * 0.12 * np.minimum(1, t_(2.4) / 0.2), 0.2)
    x = _hall(x, ((0.21, 0.4), (0.33, 0.3), (0.47, 0.22), (0.66, 0.15), (0.9, 0.1)))                   # slapped back by the houses
    if far: x = lp(x, 1800, 2)
    if muf: x = lp(x, 1000, 2)
    return norm(hp(x, 60, 2), 0.8)
def h_whistle(muf=0, seed=0):  # a rocket going up: a rising whistle with a fizz (1.1 s, ends at the burst)
    d = 1.1; t = t_(d); u = t / d; f = 900 + 1700 * u ** 0.8
    x = np.sin(2 * np.pi * np.cumsum(f / SR)) * 0.35 + bp(noise(d), 2000, 7000) * 0.3
    x *= np.minimum(1, t / 0.1) * (1 - 0.6 * u) * np.minimum(1, (d - t) / 0.02)
    return norm(lp(x, 1000) if muf else lp(x, 5000), 0.5)

# ---- the tower clock + the beds
def _tk(lo, body): d = 0.12; t = t_(d); return bp(noise(d), lo, lo * 4) * env(d, 0.0003, 0.008) + np.sin(2 * np.pi * body * t) * np.exp(-t / 0.03) * 0.6
def h_tick(d=4.0, fast=0):  # the tower clock: a big wooden-iron tick ... tock (1 s apart, 0.5 s when it is close to midnight)
    d = max(0.5, d); x = np.zeros(int(d * SR) + SR); per = 0.5 if fast else 1.0
    for k, s in enumerate(np.arange(0.02, d, per)): add(x, _tk(1400 if k % 2 == 0 else 950, 420 if k % 2 == 0 else 330) * (1.0 if k % 2 == 0 else 0.85), s)
    return norm(fades(space(x[:int(d * SR)], 0.3, (60, 130, 210)), 0.02, 0.1), 0.5)
def _band(d):  # far music across the square: a little brass/accordion band playing a slow waltz (oom-pah-pah), indistinct
    x = np.zeros(int(d * SR) + SR); beat = 60 / 132; prog = [(130.8, (261.6, 329.6, 392.0)), (98.0, (246.9, 293.7, 392.0)), (110.0, (261.6, 329.6, 440.0)), (87.3, (261.6, 349.2, 440.0))]
    k = 0
    for s in np.arange(0, d, beat):
        root, ch = prog[(k // 6) % 4]
        if k % 3 == 0: add(x, lp(_saw(root, 0.35), 500) * np.exp(-t_(0.35) / 0.15), s)
        else: add(x, lp(sum(_saw(f, 0.25) for f in ch) / 3, 1500) * np.exp(-t_(0.25) / 0.1) * 0.6, s)
        k += 1
    return lp(_hall(x[:int(d * SR)]), 1800)
def s16_amb(kind, d):
    tt = t_(d)
    if kind in ('h_night', 'h_fest', 'h_flash', 'h_mia'):
        lively = kind == 'h_fest'
        crowd = murmur(d, 'fest' if lively else 'end')
        x = rms_to(crowd, -33 if lively else -35) + rms_to(_band(d), -45 if lively else -47) + rms_to(wind(d, 1.0, 0.15, 0.25), -50)
        for s in rng.uniform(0, max(0.1, d - 1.5), int(d / (2.5 if lively else 5.0))): add(x, laugh() * (0.015 if lively else 0.01), s)   # a far laugh now and then
        if kind == 'h_flash': x = lp(x, 1600) * 0.85 + rms_to(hp(noise(d), 3000), -62)          # last year: hushed, a faint film hiss
        if kind == 'h_mia': x = lp(x, 750) * 0.8 + rms_to(_sinsum((880, 1318.5), d, det=0.002), -56)   # Mia's memory: muffled, a pale ring
    elif kind == 'h_day':
        x = rms_to(lp(loop(wav('amb_suburb'), d), 6000), -42) + birds(d) * 0.18 + rms_to(murmur(d, ''), -46) + rms_to(wind(d, 1.0, 0.05, 0.2), -52)
    else: return s14_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# snow under the feet: a crunch (many tiny ice grains collapsing) + a soft low pad of the boot
def _snow_step():
    d = 0.2; t = t_(d); a = np.minimum(1, t / 0.01) * np.exp(-t / 0.06)
    imp = (rng.random(len(t)) < 2500 * a / SR) * rng.uniform(0.2, 1, len(t))
    return norm(bp(imp, 1200, 7000) * 2.0 + lp(noise(d), 400) * a * 0.6 + np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.03) * 0.4, 0.9)
STEPS['snow'] = [_snow_step() for _ in range(6)]

# levels (x the event's 'g'): set against the speech (src/s16 report: 50 ms peaks re the speech RMS; story hits -4..-9 dB, object
# sounds -10..-18 dB, the fireworks -14..-22 before midnight). Beds (BED) on the ducked bus.
GAIN.update({'h_bell': 0.62, 'h_numslam': 0.35, 'h_frost': 0.32, 'h_frostbed': 0.65, 'h_icelock': 0.55, 'h_tink': 0.4, 'h_creak': 0.4, 'h_wind': 0.35,
             'h_flush': 0.4, 'h_doorbang': 0.35, 'h_comic': 0.28, 'h_squeeze': 0.45, 'h_glasses': 0.6, 'h_catch': 0.9, 'h_paper': 0.4,
             'h_hugs': 0.4, 'h_slip': 0.55, 'h_wrapper': 0.7, 'h_push': 0.3, 'h_slam': 0.35, 'h_dash': 0.45, 'h_pant': 0.35,
             'h_fall': 0.32, 'h_skid': 0.5, 'h_burst': 0.6, 'h_smoke': 0.45, 'h_screams': 0.42, 'h_stampede': 0.55, 'h_roar': 0.45,
             'h_pad': 0.5, 'h_tone': 0.3, 'h_heart': 0.25, 'h_pulse': 0.65, 'h_revcym': 0.38, 'h_reveal': 0.55, 'h_warm': 0.55,
             'h_musicbox': 0.34, 'h_chord': 0.4, 'h_rwhoosh': 0.26, 'h_crack': 0.7, 'h_cracking': 0.4, 'h_shards': 0.42, 'h_snowfall': 0.4,
             'h_cheer': 0.6, 'h_laugh': 0.5, 'h_drips': 0.45, 'h_fw': 0.25, 'h_whistle': 0.22, 'h_tick': 0.7, 'h_fwcrackle': 0.8})
BED |= {'h_tick', 'h_pad', 'h_tone', 'h_heart', 'h_stampede', 'h_frostbed', 'h_pulse'}
ONE.update({'h_bell': lambda e: h_bell(e.get('kind', 'chime')), 'h_numslam': lambda e: h_numslam(e.get('n', 1)), 'h_frost': lambda e: h_frost(e.get('size', 0.7)),
            'h_frostbed': lambda e: h_frostbed(e.get('dur', 2.0), e.get('k', 1.0)), 'h_icelock': lambda e: h_icelock(), 'h_tink': lambda e: h_tink(e.get('n', 0)),
            'h_creak': lambda e: h_creak(e.get('size', 0.7)), 'h_wind': lambda e: h_wind(e.get('dur', 2.0)), 'h_flush': lambda e: h_flush(),
            'h_doorbang': lambda e: h_doorbang(), 'h_comic': lambda e: h_comic(e.get('kind', 'wah')), 'h_squeeze': lambda e: h_squeeze(),
            'h_glasses': lambda e: h_glasses(e.get('far', 0), e.get('nofall', 0)), 'h_catch': lambda e: h_catch(), 'h_paper': lambda e: h_paper(),
            'h_hugs': lambda e: h_hugs(e.get('n', 2)), 'h_slip': lambda e: h_slip(), 'h_wrapper': lambda e: h_wrapper(), 'h_push': lambda e: h_push(),
            'h_slam': lambda e: h_slam(), 'h_dash': lambda e: h_dash(e.get('dur', 0.8)), 'h_pant': lambda e: h_pant(e.get('dur', 2.0)),
            'h_fall': lambda e: h_fall(e.get('dur', 0.8)), 'h_skid': lambda e: h_skid(e.get('dur', 1.0)), 'h_burst': lambda e: h_burst(),
            'h_smoke': lambda e: h_smoke(e.get('kind', 'bank')), 'h_screams': lambda e: h_screams(e.get('dur', 3.0)), 'h_stampede': lambda e: h_stampede(e.get('dur', 2.0)),
            'h_roar': lambda e: h_roar(), 'h_pad': lambda e: h_pad(e.get('dur', 4.0), e.get('kind', 'sad')), 'h_tone': lambda e: h_tone(e.get('dur', 3.0), e.get('kind', 'held')),
            'h_heart': lambda e: h_heart(e.get('dur', 4.0)), 'h_pulse': lambda e: h_pulse(e.get('dur', 2.0)), 'h_revcym': lambda e: h_revcym(e.get('dur', 1.0)),
            'h_reveal': lambda e: h_reveal(e.get('kind', 'hard')), 'h_warm': lambda e: h_warm(e.get('dur', 4.0)), 'h_musicbox': lambda e: h_musicbox(e.get('dur', 3.0)),
            'h_chord': lambda e: h_chord(), 'h_rwhoosh': lambda e: h_rwhoosh(e.get('kind')), 'h_crack': lambda e: h_crack(e.get('small', 0)),
            'h_cracking': lambda e: h_cracking(e.get('dur', 1.5)), 'h_shards': lambda e: h_shards(e.get('dur', 1.8)), 'h_snowfall': lambda e: h_snowfall(e.get('dur', 1.5)),
            'h_cheer': lambda e: h_cheer(e.get('dur', 3.0), e.get('kind', 'near')), 'h_laugh': lambda e: h_laugh(), 'h_drips': lambda e: h_drips(e.get('dur', 2.4)),
            'h_fw': lambda e: h_fw(e.get('kind', 'peony'), e.get('far', 1), e.get('muf', 0), e.get('seed', 0)),
            'h_whistle': lambda e: h_whistle(e.get('muf', 0), e.get('seed', 0)), 'h_tick': lambda e: h_tick(e.get('dur', 4.0), e.get('fast', 0)),
            'h_fwcrackle': lambda e: norm(_sprinkle(1.3, 110, lambda: _pop(0.01, 2000) * rng.uniform(0.2, 1), lambda u: 1 - u), 0.5),
            'amb': lambda e: s16_amb(e['kind'], e.get('dur', 2.0))})
# cues.js pushes the running feet itself (h16: 1; the dry run does not stage the cast): drop engine footsteps when those exist
if any(e['id'] == 'step' and e.get('h16') for e in ev['events']):
    _ns = sum(1 for e in ev['events'] if e['id'] == 'step' and not e.get('h16'))
    ev['events'] = [e for e in ev['events'] if e['id'] != 'step' or e.get('h16')]
    if _ns: print(f's16: dropped {_ns} engine footsteps (cues.js places the feet)')


fx = np.zeros(N); bed = np.zeros(N); hits = np.zeros(N); miss = set(); MUSIC_OFF = float(os.environ.get('MUSIC_OFF', 0))
for e in ev['events']:
    i = e['id']
    if i == 'music_cfg': MUSIC_OFF = float(os.environ.get('MUSIC_OFF', e.get('off', 0))); continue
    if i in HITS:  # r8 cut sounds: unit level x the event's gain, set against the speech below
        clip = HITS[i][0](e) * 10 ** (HITS[i][1] / 20) * e.get('g', 1); s = int(e['t'] * SR); clip = clip[:N - s]; hits[s:s + len(clip)] += clip; continue
    if i not in ONE: miss.add(i); continue
    clip = ONE[i](e) * GAIN[i] * e.get('g', 1)
    if 'cut' in e: clip = fades(clip[:int(e['cut'] * SR)].copy(), 0, 0.12)  # s7: an object sound ends with its shot (cues.js fit)
    s = int(e['t'] * SR); clip = clip[:N - s]
    (bed if i in BED else fx)[s:s + len(clip)] += clip
if miss: print('unknown cues (skipped):', sorted(miss))

# music: the USER-PROVIDED background track (music/user_bg.wav, not in git) looped with crossfades;
# falls back to the synthesized music-box + pad if the file is missing. Keep this choice: the user asked for this track.
def synth_music():
    def musicbox(f, d=1.6):
        t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t * 1.002) + 0.12 * np.sin(2 * np.pi * 3.97 * f * t)) * np.exp(-t / 0.5) * np.minimum(1, t / 0.004)
    A4 = 440; nt = lambda s: A4 * 2 ** (s / 12)
    melody = [0, 3, 7, 12, 10, 7, 3, 2, 0, 3, 7, 5, 3, 2, -2, 0]
    music = np.zeros(N); beat = 60 / 70 / 2
    k = 0
    for s in np.arange(0, TOTAL, beat):
        n = musicbox(nt(melody[k % 16] + (0 if (k // 16) % 2 == 0 else -2)) * (1 - 0.004 * np.sin(k)), 1.6) * 0.18
        j = int(s * SR); music[j:j + len(n)] += n[:N - j]; k += 1
    tt = np.arange(N) / SR
    pad = sum(np.sin(2 * np.pi * f * tt + i) for i, f in enumerate((110, 110.4, 130.8, 164.8, 55)))
    music += lp(pad, 800) * 0.035 * (0.7 + 0.3 * np.sin(2 * np.pi * 0.05 * tt))
    return lp(music, 5000)
if os.path.exists('music/user_bg.wav'):
    import soundfile as _sf
    bg, bsr = _sf.read('music/user_bg.wav'); bg = bg.mean(1) if bg.ndim > 1 else bg
    if bsr != SR: bg = resample_poly(bg, SR, bsr)
    nz = np.where(np.abs(bg) > 1e-3)[0]; bg = bg[nz[0]:nz[-1]]          # trim silent edges
    xf = int(2.0 * SR); ramp = np.linspace(0, 1, xf)
    off = int(MUSIC_OFF * SR) % len(bg); music = bg[off:].copy()      # r8: enters at MUSIC_OFF s into the file, no fade-in
    while len(music) < N:                                               # loop with 2 s equal-power crossfades
        music = np.concatenate([music[:-xf], music[-xf:] * np.cos(ramp * np.pi / 2) + bg[:xf] * np.sin(ramp * np.pi / 2), bg[xf:]])
    music = music[:N]; music *= 0.11 / (np.sqrt(np.mean(music ** 2)) + 1e-9)  # (set against the voice below: flat, no ducking)
    print('music: user track from', MUSIC_OFF, 's, looped', round(N / SR / (len(bg) / SR), 2), 'times')
else:
    music = synth_music()

# narration + ducking of music and the beds under the voice
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(v, np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
venv = lp(np.abs(voice), 6)
vk = np.clip(venv / (np.percentile(venv, 95) + 1e-6), 0, 1)
fx = np.tanh(fx * 1.2) / 1.2                                            # soft-limit stacked hits (a sting on a boom on a knock)
# r8 (STYLE_REF8 2.5): the music FLAT at MUSIC_DB under the voice during the words (no ducking), the beds -6 dB, the cut
# sounds against the speech RMS. Speech RMS = RMS of the voice where its envelope is above 10 % of its p95.
MUSIC_DB = float(os.environ.get('MUSIC_DB', -9.8))
talk = venv > 0.1 * np.percentile(venv, 95)
v_rms = np.sqrt(np.mean(voice[talk].astype(np.float64) ** 2)) + 1e-9
music *= v_rms / (np.sqrt(np.mean(music[talk] ** 2)) + 1e-9) * 10 ** (MUSIC_DB / 20)
hits *= v_rms
mix = voice * 1.0 + fx * 0.75 * (1 - 0.5 * vk) + bed * 0.75 * 0.5 * (1 - 0.4 * vk) + music + hits
_ch = [e for e in ev['events'] if e['id'] == 'cut_hit']  # (was a 0/1 flag: "cut sounds 1" meant "some", not one)
print(f'speech rms {20 * np.log10(v_rms):.1f} dBFS; music {MUSIC_DB} dB under it, flat; cut sounds {len(_ch)} cut_hit '
      f'({sum(1 for e in _ch if not e.get("dis"))} hard cuts + {sum(1 for e in _ch if e.get("dis"))} dissolves), '
      f'{sum(1 for e in ev["events"] if e["id"] == "cut_air")} cut_air, {sum(1 for e in ev["events"] if e["id"] == "riser")} risers')
# no fade at the end (the reference loops): only a 40 ms de-click on the last samples
fo = int(0.04 * SR); end = int(TOTAL * SR); mix[end - fo:end] *= np.linspace(1, 0, fo); mix[end:] = 0
mix = mix[:end]
mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.95
# loudness: measure, set the gain, then a fast limiter holds the peaks under -1.9 dBFS. The limiter takes back about 1.5 LU
# (the sting / boom / splash peaks), so the result is measured again and the gain corrected once: boat2 lands on the lake
# final's loudness (-14.3 LUFS measured on lake_final.mp4; target -14.5, LUFS=... to change it).
TARGET = float(os.environ.get('LUFS', -14.5))
pcm = (mix * 32767).astype(np.int16).tobytes()
def meas(args):  # (integrated LUFS, true peak dBTP)
    m = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', *args, '-af', 'loudnorm=I=-14:TP=-1.0:print_format=json', '-f', 'null', '-'],
                       input=pcm if args[0] == '-f' else None, capture_output=True, check=True).stderr.decode()
    j = json.loads(m[m.rindex('{'):m.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp'])
def lufs(args): return meas(args)[0]
I_in = lufs(['-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-'])
gain = TARGET + 1.5 - I_in; lim = 0.8   # the limiter's ceiling (linear); lowered if the true peak lands above -1 dBTP
for _ in range(6):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-af', f'volume={gain:.2f}dB,alimiter=limit={lim:.3f}:attack=1:release=80:level=0', '-ar', str(SR), OUT], input=pcm, check=True)
    I_out, TP = meas(['-i', OUT])
    if abs(I_out - TARGET) < 0.15 and TP <= -1.0: break
    if TP > -1.0: lim *= 10 ** ((-1.1 - TP) / 20)
    gain += (TARGET - I_out) * 1.4
print(f'loudness {I_out:.1f} LUFS (target {TARGET}), true peak {TP:.1f} dBTP (max -1.0)')
if os.environ.get('STEMS'):  # debug: write the buses for inspection
    import soundfile as _sf
    for k, x in (('fx', fx), ('bed', bed), ('music', music), ('voice', voice), ('hits', hits)): _sf.write(f'{os.environ["STEMS"]}/{k}.wav', x[:end].astype(np.float32), SR)
print('mix ok', round(TOTAL, 2), 's')
