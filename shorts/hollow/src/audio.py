# Sound design + music, mixed with the narration.
# Reads build/events.json (cues exported by the three.js timeline: buildEvents() in web/scene.js dry-runs the cut and
# reads footsteps, bell swings, splashes and the ambience of every sub-shot off what happens on screen) and
# build/voice.wav. Writes build/mix.wav.
# Sources: recorded effects in sfx/ (Kenney CC0 / BigSoundBank royalty-free, see sfx/LICENSES.md) and effects
# synthesized below. Nothing is downloaded.
#
# Buses: voice on top; 'fx' (hits, steps, bells, doors: the actions, not ducked: they sit between words or under them
# at a low level) and 'bed' (ambience, water, crowd, drone: ducked under the voice) and the music (ducked harder).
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
    xf = int(0.5 * SR); out = x[off:].copy()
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
    x = np.zeros(int(d * SR))
    for i in range(40):
        f = rng.uniform(200, 650); dd = rng.uniform(0.4, 1.4); t = t_(dd); s = int(rng.uniform(0, d - dd) * SR)
        v = (2 * ((f * t * (1 + 0.2 * t)) % 1) - 1) * np.sin(np.pi * t / dd) * 0.06
        x[s:s + len(v)] += bp(v, 300, 2500)
    x += bp(noise(d), 300, 3000) * 0.12 * np.sin(np.linspace(0, np.pi, len(x)))
    for i in range(10):  # claps
        for c in np.arange(rng.uniform(0.2, 0.6), d - 0.2, rng.uniform(0.18, 0.26)):
            j = int(c * SR); k = hp(noise(0.02), 1200) * env(0.02, 0.0003, 0.005) * 0.12; x[j:j + len(k)] += k[:len(x) - j]
    return norm(x * np.sin(np.linspace(0, np.pi, len(x))) ** 0.5, 0.5)
def gasp():  # a crowd breathes in at once
    d = 1.2; x = np.zeros(int(d * SR))
    for i in range(16):
        dd = rng.uniform(0.25, 0.45); t = t_(dd); s = int(rng.uniform(0, 0.3) * SR); f = rng.uniform(700, 1500)
        v = bp(noise(dd), f, f * 2.2) * (t / dd) ** 1.5 * np.exp(-np.maximum(0, t - dd * 0.8) / 0.03)
        x[s:s + len(v)] += v
    return norm(x, 0.5)
def rumble(): return norm(lp(noise(4), 120, 4) * np.sin(np.linspace(0, np.pi, 4 * SR)), 0.7)
def drip():
    x = np.zeros(int(2.5 * SR))
    for s in (0.1, 0.7, 1.15, 1.9):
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
    elif kind == 'shop': x = rms_to(room(d), -46)                                  # the shop: only a room tone (its sound is the clocks)
    elif kind == 'room_day': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -40) + tick(d, 0.12)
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

# ---------------- "In this town" (hollow) cues ----------------
def chime_low():  # the eleven / midnight stroke of the master clock (deeper on the second)
    return norm(bell(392, 3.4, (1, 2.0, 2.92, 4.1)) * 0.7 + bell(196, 3.4, (1, 2.0, 3.0)) * 0.5, 0.6)
CH12 = [523.3, 440.0, 392.0, 587.3, 349.2, 659.3]                # the clocks of the wall, each its own bell
def chime12(k, muffled=False):  # one stroke of midnight: every clock strikes, a little out of step with each other
    x = np.zeros(int(4.0 * SR))
    for j, f in enumerate(CH12):
        b = bell(f * (1 + rng.uniform(-0.004, 0.004)), 3.2, (1, 2.0, 2.92, 4.1)) * (0.5 + 0.5 * rng.random()) / (1 + 0.25 * j)
        o = int((0.012 + 0.03 * j + rng.uniform(0, 0.02)) * SR); x[o:o + len(b)] += b[:len(x) - o]
    big = bell(196, 3.8, (0.5, 1, 1.19, 1.5, 2.0, 2.51)) * 0.8; x[:len(big)] += big      # the master clock's deep gong under them
    c = bp(noise(0.04), 1500, 6000) * env(0.04, 0.0003, 0.006); x[:len(c)] += c * 0.6     # the hammers
    if muffled: x = lp(x, 700, 2) * 0.5                                                   # heard from the street, through the glass
    return norm(x, 0.9)
def clunk_n(n):  # a minute jump; n > 1: the whole wall jumps at once (spread over ~40 ms)
    if n <= 1: return clunk()
    x = np.zeros(int(0.9 * SR))
    for j in range(n):
        c = pitch(clunk(), rng.uniform(0.8, 1.35)) * rng.uniform(0.35, 0.8); o = int(rng.uniform(0, 0.045) * SR); x[o:o + len(c)] += c[:len(x) - o]
    return norm(x, 0.9)
def shop_bell(damp=False):  # the brass shop bell on its spring: one strike of the clapper (+ the spring's jingle)
    d = 0.35 if damp else 1.3; t = t_(d)
    x = sum(np.sin(2 * np.pi * f * (1 + rng.uniform(-0.002, 0.002)) * t + k) * np.exp(-t / (d * 0.45 / (1 + 0.5 * k))) / (1 + 0.6 * k)
            for k, f in enumerate((1318.5, 3163, 4285, 6230)))
    x = x * np.minimum(1, t / 0.0008) + hp(noise(d), 4000) * env(d, 0.0003, 0.005) * 0.4
    jing = sum(np.sin(2 * np.pi * f * t) * np.exp(-t / 0.05) for f in (5100, 7300)) * 0.12; x += jing
    if damp: x = lp(x, 3500) * 0.7                                                         # a hand on it
    return norm(x, 0.8)
def stamp():  # Hollow's pen tip on the watch glass: a hard little tick, the counter's wood knocks under it
    d = 0.25; t = t_(d)
    x = hp(noise(d), 3500) * env(d, 0.0002, 0.003) * 1.2 + np.sin(2 * np.pi * 3100 * t) * np.exp(-t / 0.01) * 0.3
    x += fit(lp(KN[1], 1500), len(t)) * 0.35
    return norm(x, 0.8)
def watch_flip():  # an LCD digit changing: two tiny clicks and a 4 kHz chirp
    x = np.zeros(int(0.12 * SR))
    for s in (0.0, 0.018):
        c = hp(noise(0.006), 5000) * env(0.006, 0.0001, 0.0012); j = int(s * SR); x[j:j + len(c)] += c * 0.6
    t = t_(0.04); ch = np.sin(2 * np.pi * 4000 * t) * np.minimum(1, t / 0.002) * np.minimum(1, (0.04 - t) / 0.004); j = int(0.03 * SR); x[j:j + len(ch)] += ch * 0.7
    return norm(x, 0.6)
def watch_beep(ok=False):  # Daniel's watch: a sharp 2.4 kHz beep on every red 0 (ok: the steady 1 at midnight, two soft rising chirps)
    out = np.zeros(int(0.35 * SR))
    for s, f, d in (((0.0, 2000, 0.06), (0.11, 2660, 0.08)) if ok else ((0.0, 2400, 0.07),)):
        t = t_(d); b = np.sign(np.sin(2 * np.pi * f * t)) * 0.6 + np.sin(2 * np.pi * f * t) * 0.4
        b *= np.minimum(1, t / 0.002) * np.minimum(1, (d - t) / 0.004); j = int(s * SR); out[j:j + len(b)] += b
    return norm(lp(out, 7000), 0.5 if ok else 0.6)
def page():  # a ledger page lifts and turns: a papery swish and a soft flap
    d = 0.42; t = t_(d); sh = np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 1.5
    x = bp(noise(d), 1500, 7500) * sh * 0.5 + bp(noise(d), 300, 1500) * sh * 0.4
    for s in rng.uniform(0.03, 0.3, 9):  # crackles of the paper
        c = bp(noise(0.008), 2500, 9000) * env(0.008, 0.0002, 0.0015) * rng.uniform(0.3, 1); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j]
    f = lp(noise(0.08), 500) * env(0.08, 0.002, 0.02); j = int(0.3 * SR); x[j:j + len(f)] += f[:len(x) - j] * 0.9   # it lands
    return norm(x, 0.6)
def scratch():  # the nib ticks a name off: two quick strokes of a steel nib on paper
    x = np.zeros(int(0.4 * SR))
    for s, d in ((0.0, 0.09), (0.12, 0.17)):
        t = t_(d); fm = 1 + 0.4 * np.sin(2 * np.pi * 37 * t)
        st = bp(noise(d), 2500, 8000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 90 * fm * t))) * np.sin(np.pi * t / d) ** 0.6
        j = int(s * SR); x[j:j + len(st)] += st
    return norm(x, 0.5)
def book_shut():  # the leather cover comes down
    d = 0.4; t = t_(d); return norm(lp(noise(d), 400) * env(d, 0.002, 0.04) + np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.06) * 0.8 + bp(noise(d), 1500, 5000) * env(d, 0.0005, 0.01) * 0.3, 0.8)
def party_horn():  # a party blower: a reedy buzz that wobbles, the paper unrolling under it
    d = 0.6; t = t_(d); f = 520 * (1 + 0.06 * np.minimum(1, t / 0.08)) * (1 + 0.012 * np.sin(2 * np.pi * 11 * t))
    src = 2 * ((np.cumsum(f / SR)) % 1) - 1; src = np.sign(src) * np.abs(src) ** 0.6
    x = (bp(src, 450, 1400) + bp(src, 1800, 3600) * 0.6) * np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.06)
    x += bp(noise(d), 2000, 6000) * env(d, 0.005, 0.06) * 0.3
    return norm(x, 0.7)
def pop():  # the confetti popper: a snap, the paper bits raining
    d = 1.2; t = t_(d); x = bp(noise(d), 600, 6000) * env(d, 0.0003, 0.012) * 1.5 + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.03) * 0.6
    for s in rng.uniform(0.08, 1.0, 40):
        c = bp(noise(0.01), 3000, 9000) * env(0.01, 0.0002, 0.002) * rng.uniform(0.05, 0.25); j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j]
    return norm(x, 0.8)
def shutter():  # the camera: flash whine + a click-clack
    d = 0.4; t = t_(d); w = np.sin(2 * np.pi * (3000 + 6000 * t) * t) * np.exp(-t / 0.08) * 0.15
    x = w + fit(np.concatenate([click(), np.zeros(int(0.06 * SR)), click() * 0.7]), len(t))
    return norm(x, 0.6)
def slipper():  # a fluffy slipper scuffing: soft, no heel click
    d = 0.22; t = t_(d); x = bp(noise(d), 250, 2500) * np.sin(np.pi * np.clip(t / 0.18, 0, 1)) ** 1.2 * rng.uniform(0.7, 1.0)
    return norm(x, 0.45)
# the wall of clocks as ONE continuous track over the whole video (so its rhythm carries across cuts), gated by the events.
# The minute hands on screen tick on the 0.5 s grid of absolute time (scene.js tick()): the unison tick-tock sits on that grid;
# a dozen smaller clocks on their own rates fill it in; the pendulums swish faintly at 1 Hz.
def tick_wall_track():
    x = np.zeros(N)
    def tk(f_lo, f_hi, ring, d=0.04):
        t = t_(d); return bp(noise(d), f_lo, f_hi) * env(d, 0.0003, 0.004) + np.sin(2 * np.pi * ring * t) * np.exp(-t / 0.012) * 0.5
    for k, s in enumerate(np.arange(0, TOTAL, 0.5)):                                      # the unison: tick / tock
        c = tk(1700, 6500, 1250) if k % 2 == 0 else tk(1200, 4500, 880); j = int(s * SR); x[j:j + len(c)] += c[:N - j] * 0.9
    for c_ in range(12):                                                                    # the others, out of step
        per = rng.choice([0.25, 0.333, 0.4, 0.45, 0.6, 0.75, 1.0, 0.3]) * rng.uniform(0.985, 1.015); ph = rng.uniform(0, per)
        lo = rng.uniform(1500, 3200); ring = rng.uniform(700, 2600); g = rng.uniform(0.12, 0.35)
        for k, s in enumerate(np.arange(ph, TOTAL, per)):
            c = tk(lo * (1 if k % 2 else 0.8), lo * 3.5, ring * (1 if k % 2 else 0.85)) * g * rng.uniform(0.8, 1.0); j = int(s * SR); x[j:j + len(c)] += c[:N - j]
    tt = np.arange(N) / SR
    x += bp(rng.standard_normal(N), 300, 1200) * 0.012 * np.abs(np.sin(2 * np.pi * 1.0 * tt)) ** 4   # pendulums cutting the air
    return x
def tick_one_track():  # a single clock up close (Ruiz's clock, the master clock): a clear tick-tock on the hands' grid
    x = np.zeros(N)
    for k, s in enumerate(np.arange(0, TOTAL, 0.5)):
        c = tick1(k % 2 == 1); t = t_(len(c) / SR); c = c + np.sin(2 * np.pi * (520 if k % 2 else 690) * t) * np.exp(-t / 0.03) * 0.25
        j = int(s * SR); x[j:j + len(c)] += c[:N - j]
    return x
def party_track(d):  # the party: the street talking and laughing, kids shrieking, a laugh or a whoop now and then
    x = murmur(d, 'fest') + kids(d) * 0.9
    for s in np.arange(rng.uniform(0.3, 1.0), d - 0.6, rng.uniform(0.9, 1.6)):            # bursts of laughter
        dd = rng.uniform(0.35, 0.6); t = t_(dd); f = rng.uniform(180, 320)
        v = 2 * ((np.cumsum(f * (1 + 0.15 * np.sin(2 * np.pi * 7 * t)) / SR)) % 1) - 1
        v = (bp(v, 500, 900) + bp(v, 1100, 1700) * 0.5) * np.abs(np.sin(2 * np.pi * 6.5 * t)) * np.sin(np.pi * t / dd)
        j = int(s * SR); x[j:j + len(v)] += rms_to(v, -38)[:len(x) - j]
    return x
def gate_env(evs, n):  # an envelope from gated segments (t, dur, g) with 25 ms ramps; overlapping segments take the louder
    e = np.zeros(n); r = int(0.025 * SR)
    for ev_ in evs:
        a = int(ev_['t'] * SR); b = min(n, int((ev_['t'] + ev_['dur']) * SR)); g = ev_.get('g', 1)
        if b <= a: continue
        seg = np.full(b - a, float(g)); k = min(r, (b - a) // 2)
        if k: seg[:k] *= np.linspace(0, 1, k); seg[-k:] *= np.linspace(1, 0, k)
        e[a:b] = np.maximum(e[a:b], seg)
    return e

# ---------------- place the cues ----------------
# GAIN: level of each cue (x the event's own 'g'); BED: cues on the ducked bus
GAIN = {'bell': 0.42, 'bells': 0.25, 'handbell_hit': 0.22, 'curtain': 0.5, 'lock': 0.5, 'knock': 1.0, 'knock_in': 1.0, 'knock_glass': 0.9,
        'sting': 0.4, 'boom': 0.5, 'hit': 0.5, 'zoom': 0.35, 'whoosh': 0.45, 'swish': 0.45, 'whisper': 0.6, 'splash': 0.6, 'splash_s': 0.25,
        'cheer': 0.55, 'gasp': 0.4, 'rumble': 0.55, 'drip': 0.6, 'drone': 0.45, 'creak': 0.35, 'gate': 0.4, 'door_open': 0.45, 'door_close': 0.6,
        'chime': 0.4, 'tick': 0.7, 'swell': 0.4, 'step': 0.4,
        'amb': 1.0, 'lap': 1.0, 'fire': 1.0, 'murmur': 1.0, 'shuffle': 0.5,
        'pole_bell': 0.4, 'clunk': 0.5, 'iron': 0.42, 'clamp': 0.55, 'lift': 0.5, 'bark': 0.5, 'leash': 0.45, 'bike': 0.6, 'splat': 0.5,
        'alarm': 0.3, 'bodyfall': 0.6, 'tick1': 0.22, 'stampede': 1.0, 'kids': 1.0,
        'chime12': 0.42, 'shop_bell': 0.38, 'stamp': 0.35, 'watch_flip': 0.22, 'watch_beep': 0.2, 'page': 0.45, 'scratch': 0.32, 'book_shut': 0.5,
        'party_horn': 0.4, 'pop': 0.45, 'shutter': 0.4, 'slipper': 0.45}
BED = {'amb', 'lap', 'fire', 'murmur', 'shuffle', 'drone', 'bells', 'tick', 'stampede', 'kids'}
ONE = {'curtain': lambda e: norm(wav('cloth_0'), 0.6), 'lock': lambda e: LOCK, 'knock': lambda e: knock(), 'knock_in': lambda e: knock_in(),
       'knock_glass': lambda e: knock_glass(), 'sting': lambda e: STING, 'boom': lambda e: BOOM, 'hit': lambda e: HIT, 'zoom': lambda e: ZOOM,
       'whoosh': lambda e: norm(wav('whoosh_1'), 0.6), 'swish': lambda e: swish(), 'whisper': lambda e: whisper(), 'splash': lambda e: splash(),
       'splash_s': lambda e: splash_s(), 'cheer': lambda e: cheer(), 'gasp': lambda e: gasp(), 'rumble': lambda e: rumble(), 'drip': lambda e: drip(),
       'creak': lambda e: creak(), 'gate': lambda e: gate(), 'door_open': lambda e: norm(wav('door_open_0'), 0.7), 'door_close': lambda e: norm(wav('door_close_0'), 0.8),
       'chime': lambda e: chime(), 'swell': lambda e: swell(),
       'bell': lambda e: tower_hit(1, e.get('muffled'), 0), 'handbell_hit': lambda e: handbell_hit(1), 'step': lambda e: step(e['s'], 1, e.get('run')),
       'amb': lambda e: amb(e['kind'], e['dur']), 'lap': lambda e: lap(e['dur']), 'fire': lambda e: fire(e['dur']), 'murmur': lambda e: murmur(e['dur'], e.get('kind')),
       'shuffle': lambda e: shuffle(e['dur']), 'drone': lambda e: drone(e['dur']), 'bells': lambda e: bells(e['dur']), 'tick': lambda e: tick(e['dur']),
       'pole_bell': lambda e: pole_bell(e.get('last')), 'clunk': lambda e: clunk(), 'iron': lambda e: iron(e.get('dur', 1.0)), 'clamp': lambda e: clamp(),
       'lift': lambda e: lift(), 'bark': lambda e: bark(e.get('n', 1)), 'leash': lambda e: leash(), 'bike': lambda e: bike(), 'splat': lambda e: splat(),
       'alarm': lambda e: alarm(), 'bodyfall': lambda e: norm(wav('bodyfall_0'), 0.9), 'tick1': lambda e: tick1(e.get('tock')),
       'stampede': lambda e: stampede(e['dur']), 'kids': lambda e: kids(e['dur']),
       'chime12': lambda e: chime12(e.get('k', 0), e.get('muffled')), 'shop_bell': lambda e: shop_bell(e.get('damp')), 'stamp': lambda e: stamp(),
       'watch_flip': lambda e: watch_flip(), 'watch_beep': lambda e: watch_beep(e.get('ok')), 'page': lambda e: page(), 'scratch': lambda e: scratch(),
       'book_shut': lambda e: book_shut(), 'party_horn': lambda e: party_horn(), 'pop': lambda e: pop(), 'shutter': lambda e: shutter(), 'slipper': lambda e: slipper()}
ONE['chime'] = lambda e: chime_low() if e.get('low') else chime()
ONE['clunk'] = lambda e: clunk_n(e.get('n', 1))
# continuous beds (one track for the whole video, opened and closed by the gated segments): not in ONE
CONT = {'tick_wall', 'tick_one', 'party', 'mduck'}
fx = np.zeros(N); bed = np.zeros(N); miss = set()
for e in ev['events']:
    i = e['id']
    if i in CONT: continue
    if i not in ONE: miss.add(i); continue
    clip = ONE[i](e) * GAIN[i] * e.get('g', 1)
    s = int(e['t'] * SR); clip = clip[:N - s]
    (bed if i in BED else fx)[s:s + len(clip)] += clip
if miss: print('unknown cues (skipped):', sorted(miss))
# the continuous beds: the wall of clocks (full / through the glass from the street), a single clock up close, the party
EVC = lambda k, f=lambda e: True: [e for e in ev['events'] if e['id'] == k and f(e)]
if EVC('tick_wall') or EVC('tick_one'):
    TW = tick_wall_track()
    TW = TW / (np.sqrt(np.mean(TW ** 2)) + 1e-9) * 10 ** (-28 / 20)                    # the wall at full: -28 dBFS RMS before the bed bus
    bed += TW * gate_env(EVC('tick_wall', lambda e: not e.get('muffled')), N)
    bed += lp(TW, 1100, 2) * 1.6 * gate_env(EVC('tick_wall', lambda e: e.get('muffled')), N)   # through the shop window
    if EVC('tick_one'):
        T1 = tick_one_track(); T1 = T1 / (np.sqrt(np.mean(T1 ** 2)) + 1e-9) * 10 ** (-30 / 20)
        bed += T1 * gate_env(EVC('tick_one'), N)
if EVC('party'):
    a_ = min(e['t'] for e in EVC('party')); b_ = max(e['t'] + e['dur'] for e in EVC('party'))
    PT = np.zeros(N); pt = party_track(b_ - a_ + 0.5); PT[int(a_ * SR):int(a_ * SR) + len(pt)] = pt[:N - int(a_ * SR)]
    bed += PT * 1.15 * gate_env(EVC('party'), N)
# the music steps back (mduck: dur, db) and comes back up over 0.6 s
mgain = np.ones(N)
for e in EVC('mduck'):
    g = 10 ** (e.get('db', -8) / 20); a_ = int(e['t'] * SR); b_ = min(N, int((e['t'] + e['dur']) * SR)); r = int(0.6 * SR)
    mgain[a_:b_] = np.minimum(mgain[a_:b_], g); mgain[max(0, a_ - r):a_] = np.minimum(mgain[max(0, a_ - r):a_], np.linspace(1, g, a_ - max(0, a_ - r)))
    mgain[b_:b_ + r] = np.minimum(mgain[b_:b_ + r], np.linspace(g, 1, len(mgain[b_:b_ + r])))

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
    xf = int(2.0 * SR); ramp = np.linspace(0, 1, xf); music = bg.copy()
    while len(music) < N:                                               # loop with 2 s equal-power crossfades
        music = np.concatenate([music[:-xf], music[-xf:] * np.cos(ramp * np.pi / 2) + bg[:xf] * np.sin(ramp * np.pi / 2), bg[xf:]])
    music = music[:N]; music *= 0.11 / (np.sqrt(np.mean(music ** 2)) + 1e-9)  # fixed loudness under the voice
    fo = int(2.5 * SR); music[-fo:] *= np.linspace(1, 0, fo)            # fade out at the end
    print('music: user track, looped', round(N / SR / (len(bg) / SR), 2), 'times')
else:
    music = synth_music()

# narration + ducking of music and the beds under the voice
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(v, np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
venv = lp(np.abs(voice), 6)
vk = np.clip(venv / (np.percentile(venv, 95) + 1e-6), 0, 1)
fx = np.tanh(fx * 1.2) / 1.2                                            # soft-limit stacked hits (a sting on a boom on a knock)
mix = voice * 1.0 + fx * 0.75 * (1 - 0.5 * vk) + bed * 0.75 * (1 - 0.4 * vk) + music * mgain * 0.3 * (1 - 0.55 * vk)
# fade out the very end
fo = int(1.2 * SR); end = int(TOTAL * SR); mix[end - fo:end] *= np.linspace(1, 0, fo); mix[end:] = 0
mix = mix[:end]
mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.95
# loudness: measure, set the gain toward -14.5 LUFS integrated, then a fast limiter holds the peaks under -1 dBFS (the limiter
# takes back ~0.5 dB on the sting / boom peaks, so the gain aims 0.5 dB above the target; LUFS env var overrides)
pcm = (mix * 32767).astype(np.int16).tobytes()
m = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.0:print_format=json', '-f', 'null', '-'],
                   input=pcm, capture_output=True, check=True).stderr.decode()
I_in = float(json.loads(m[m.rindex('{'):m.rindex('}') + 1])['input_i'])
TARGET = float(os.environ.get('LUFS', -14.5)); gain = TARGET + 0.5 - I_in
for _ in range(5):  # the limiter eats a little of the gain on the peaks: measure what came out, correct, at most 5 passes
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-af', f'volume={gain:.2f}dB,alimiter=limit=0.78:attack=1:release=80:level=0', '-ar', str(SR), OUT], input=pcm, check=True)
    r_ = subprocess.run(['ffmpeg', '-v', 'info', '-nostats', '-i', OUT, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True).stderr.decode()
    I_out = float(r_[r_.rindex('I:'):].split()[1])
    if abs(I_out - TARGET) <= 0.15: break
    gain += TARGET - I_out
print('loudness', I_out, 'LUFS (target', TARGET, ')')
if os.environ.get('STEMS'):  # debug: write the buses for inspection
    import soundfile as _sf
    for k, x in (('fx', fx), ('bed', bed), ('music', music * mgain), ('voice', voice)): _sf.write(f'{os.environ["STEMS"]}/{k}.wav', x[:end].astype(np.float32), SR)
print('mix ok', round(TOTAL, 2), 's')
