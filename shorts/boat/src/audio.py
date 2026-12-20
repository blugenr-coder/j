# Video #5 "Dad's New Boat": sound design + music, mixed with the narration (REFERENCE_V2 §7).
#   python3 src/audio.py [build/events.json] [build/mix.wav]        (STEMS=dir also writes voice/music/fx/bed stems)
# Reads the cue list (node src/bt_events.js writes it: the same list buildEvents() in web/scene.js builds, i.e. the acts'
# one-shots rewritten by web/story/sound.js refine() + sound.js events(): the music arc, the bed of the place in frame, the
# crowd, the monster, the wind and the tarp, the rope, the boats) and build/voice.wav. Writes the mix at -14.5 LUFS integrated,
# true peak <= -1 dBTP (checked with ffmpeg ebur128, peak=true).
#
# Music: the user's own track (music/user_bg.wav) looped on its phrase grid (16 beats at 94 BPM, Bm D Bm Bm G D D D), so the
# seam never breaks a bar, plus a synthesized bass layer on the track's chord roots and beat grid. The bed sits 8 dB under the
# voice (0.3-3 kHz, voiced frames); the arc (the 'mus' states of sound.js) moves it inside -6..-9 dB and out of it only on
# purpose: the thin "I'm sorry", the swing rising to "three", the splash under water, the drop to near silence on "it said",
# the dark bed under the deal, the run from "something huge", home, and silence 0.3 s before the loop seam.
# Effects: recorded files in sfx/ (Kenney CC0 / BigSoundBank royalty-free, sfx/LICENSES.md) and the synthesized effects below
# (sea, gulls, wind, tarp, rope, knife, crowd, the monster). Nothing is downloaded.
# Buses: voice on top; fx (actions, lightly ducked), bed (ambience, crowd, the monster's rumble: ducked), music (ducked, arc).
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
rng = np.random.default_rng(5)
EV = sys.argv[1] if len(sys.argv) > 1 else 'build/events.json'
OUT = sys.argv[2] if len(sys.argv) > 2 else 'build/mix.wav'
ev = json.load(open(EV))
TOTAL = ev['total']
N = int(TOTAL * SR) + SR

# ================================================================== helpers
def t_(d): return np.arange(max(1, int(d * SR))) / SR
def noise(d): return rng.standard_normal(max(1, int(d * SR)))
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], 'band', fs=SR, output='sos'), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def env(d, a=0.005, decay=0.3):
    t = t_(d); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / decay)
def norm(x, peak=0.9): m = np.max(np.abs(x)) or 1; return x / m * peak
def rms(x): return np.sqrt(np.mean(x ** 2)) + 1e-12
def rms_to(x, db): return x / rms(x) * 10 ** (db / 20)
def fit(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
def fades(x, a=0.04, b=0.04):
    x = x.copy(); na, nb = min(len(x), int(a * SR)), min(len(x), int(b * SR))
    if na: x[:na] *= np.linspace(0, 1, na)
    if nb: x[-nb:] *= np.linspace(1, 0, nb)
    return x
def pitch(x, r): return resample_poly(x, 1000, int(round(1000 * r)))  # r > 1: higher, shorter
def add(dst, clip, s):
    j = int(round(s * SR))
    if j < 0: clip, j = clip[-j:], 0
    clip = clip[:max(0, len(dst) - j)]; dst[j:j + len(clip)] += clip
def ring(fs, d, decay, amp=None):  # a struck body: sines with their own decays
    t = t_(d); return sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / (decay / (1 + 0.4 * k))) * (1 if amp is None else amp[k]) / (1 + 0.5 * k) for k, f in enumerate(fs))
def slow(d, rate, lo=0.0, hi=1.0):  # a smooth random control curve (rate in Hz), lo..hi
    n = int(d * SR); k = max(4, int(d * rate) + 3)
    y = np.interp(np.arange(n) / SR * rate, np.arange(k), rng.uniform(0, 1, k))
    return lo + (hi - lo) * lp(np.pad(y, (SR // 4, 0), mode='edge'), max(0.5, rate * 2), 2)[SR // 4:]
def keyed(d, t0, keys):  # piecewise-linear level from [[abs t, level], ...]
    tt = t0 + t_(d); return np.interp(tt, [k[0] for k in keys], [k[1] for k in keys])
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
def click(): return norm(hp(noise(0.03), 2000) * env(0.03, 0.0005, 0.006), 0.6)
def space(x, wet=0.25, ms=(37, 71, 113)):  # a little early-reflection room / open-air slap
    y = x.copy()
    for k, m in enumerate(ms): add(y, lp(x, 3500 - 700 * k) * wet / (1 + k), m / 1000)
    return y

# ================================================================== the sea
def lap(a=1.0):  # one small wave slapping a hull or a piling: a hollow plop and a wash
    d = 0.5; t = t_(d); f = rng.uniform(170, 320)
    x = bp(noise(d), f, f * 4.5) * env(d, 0.015, 0.09) * 1.2 + np.sin(2 * np.pi * (f * 0.5) * t * (1 - 0.3 * t)) * np.exp(-t / 0.05) * 0.3
    x += bp(noise(d), 900, 4000) * np.exp(-np.maximum(0, t - 0.04) / 0.12) * (t > 0.04) * 0.22
    return x * a
def waves(d, wash=1.0, laps=1.0, lap_rate=1.3, swell_s=4.5, low=1.0):
    n = int(d * SR); x = np.zeros(n + 3 * SR)
    x[:n] += lp(noise(d), 260, 2) * slow(d, 0.25, 0.4, 1.0) * 1.6 * low                 # the low body of the water
    s = rng.uniform(-1.5, 0.5)
    while s < d:                                                                     # swells breaking along the quay: "shhhh"
        L = rng.uniform(2.2, 3.6); tt = t_(L); e = np.minimum(1, tt / (L * 0.35)) ** 2 * np.exp(-np.maximum(0, tt - L * 0.35) / (L * 0.3))
        add(x, bp(noise(L), rng.uniform(280, 420), rng.uniform(1600, 2600)) * e * rng.uniform(0.5, 1.0) * wash, max(0, s)); s += swell_s * rng.uniform(0.7, 1.3)
    s = rng.uniform(0, 0.6)
    while s < d and laps > 0:
        add(x, lap(rng.uniform(0.4, 1.0) * laps), s); s += lap_rate * rng.uniform(0.5, 1.5)
    return x[:n]
def crash(a=1.0):  # a big storm wave breaking on rocks
    d = 2.6; t = t_(d); e = np.minimum(1, t / 0.25) * np.exp(-np.maximum(0, t - 0.25) / 0.7)
    x = lp(noise(d), 2600) * e + np.sin(2 * np.pi * 55 * t) * np.exp(-t / 0.2) * 0.5 * np.minimum(1, t / 0.05)
    x += bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.3) / 0.6) * (t > 0.3) * 0.35
    return x * a
def wind(d, strength=1.0, whistle=0.3, rate=0.35):
    g = slow(d, rate, 0.25, 1.0) ** 1.5
    x = bp(noise(d), 180, 420) * slow(d, rate * 1.3, 0.3, 1.0) + bp(noise(d), 420, 950) * g + bp(noise(d), 950, 2200) * g ** 2 * 0.7
    x += bp(noise(d), 820, 900, 3) * g ** 3 * whistle * 6 + bp(noise(d), 1250, 1330, 3) * g ** 3 * whistle * 3
    return x * strength
def gull(dist=1.0):  # a herring gull: a few "kyow"s, harsh, bright; far = darker and quieter
    x = np.zeros(int(2.2 * SR)); s = 0.0
    for _ in range(int(rng.integers(2, 5))):
        d = rng.uniform(0.17, 0.32); t = t_(d); u = t / d; f0 = rng.uniform(950, 1350)
        f = f0 * (0.78 + 0.42 * np.sin(np.pi * np.clip(u * 1.25, 0, 1)) - 0.25 * np.clip(u - 0.7, 0, 1))
        ph = np.cumsum(f * (1 + 0.012 * rng.standard_normal(len(t))) / SR)
        src = sum(np.sin(2 * np.pi * h * ph) / h ** 0.8 for h in range(1, 9)) * (1 + 0.35 * np.sin(2 * np.pi * 37 * t))
        e = np.minimum(1, t / 0.018) * np.minimum(1, (d - t) / 0.05) * (0.8 + 0.2 * np.sin(np.pi * u))
        add(x, bp(src + noise(d) * 0.15, 700, 5200) * e, s); s += d + rng.uniform(0.07, 0.16)
    x = space(x, 0.35, (80, 150, 260))
    return lp(x, 6000 - 2500 * dist) * (1.0 - 0.5 * dist)
def gulls(d, every=5.0):
    x = np.zeros(int(d * SR)); s = rng.uniform(0.4, 2.0)
    while s < d - 1.0: add(x, gull(rng.uniform(0.5, 1.0)) * rng.uniform(0.5, 1.0), s); s += every * rng.uniform(0.6, 1.4)
    return x
def rigging(d, every=3.0):  # halyards tapping masts, a block knocking
    x = np.zeros(int(d * SR)); s = rng.uniform(0.2, 1.5)
    while s < d - 0.3:
        add(x, ring(rng.uniform(1800, 3200) * np.array([1, 2.7, 4.1]), 0.25, 0.04) * rng.uniform(0.2, 0.5), s); s += every * rng.uniform(0.5, 1.5)
    return x
def creak(d=0.9, lo=300, hi=1500, rate=(14, 20)):  # a stick-slip creak (wood, rope)
    t = t_(d); r = rate[0] + rate[1] * np.sin(np.pi * t / d) ** 2 * (0.8 + 0.4 * rng.random())
    pulses = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.6 + 0.4 * rng.random(len(t)))
    x = bp(pulses, lo, hi, 2) + bp(pulses, hi * 1.6, hi * 2.4, 2) * 0.3
    return norm(x * np.sin(np.pi * t / d) ** 0.7, 0.6)
def boat_creak(d=1.1):  # a wooden hull working on the water: a low groan and a soft knock
    x = creak(d, 140, 620, (9, 16)); add(x, creak(d * 0.7, 380, 1100, (18, 25)) * 0.35, rng.uniform(0, d * 0.3))
    add(x, lp(pitch(wav('wood_knock_1'), 0.7), 1500) * 0.3, rng.uniform(0.1, d * 0.6))
    return norm(fades(x, 0.05, 0.15), 0.6)
def wash(d=1.2):  # water rushing along a moving hull
    x = bp(noise(d), 300, 2500) * slow(d, 1.5, 0.5, 1.0) + lp(noise(d), 300) * 0.6
    for b in rng.uniform(0, d, int(d * 12)): add(x, bubble() * 0.15, b)
    return norm(fades(x, 0.25, 0.4), 0.6)
def bubble():
    d = rng.uniform(0.02, 0.05); t = t_(d); f = rng.uniform(380, 1200)
    return np.sin(2 * np.pi * np.cumsum(f * (1 + 1.6 * t / d) / SR)) * np.exp(-t / (d * 0.35))
def bubbles(d=1.3):  # the water boiling up round him
    x = np.zeros(int(d * SR) + SR); dens = np.linspace(15, 55, 20)
    for k in range(20):
        a = k * d / 20
        for b in rng.uniform(a, a + d / 20, int(dens[k] * d / 20)): add(x, bubble() * rng.uniform(0.3, 1.0), b)
    x += fit(lp(noise(d + 1), 400) * 0.15 * np.minimum(1, t_(d + 1) / d), len(x))
    return norm(fades(x[:int(d * SR)], 0.05, 0.2), 0.6)
def splash(size=1.0):  # into the water: the plunge, the bloop, the droplets falling back
    d = 0.6 + 0.9 * size; t = t_(d)
    x = lp(noise(d), 900 + 2200 * size) * env(d, 0.004, 0.06 + 0.12 * size) * 1.3
    x += bp(noise(d), 300, 1200) * env(d, 0.01, 0.15 + 0.2 * size) * 0.6
    x += np.sin(2 * np.pi * np.cumsum((110 - 55 * np.minimum(1, t / 0.2)) / SR)) * np.exp(-t / 0.12) * 0.5 * size
    for s in 0.12 + rng.uniform(0, 0.7 * size + 0.15, int(12 + 26 * size)) ** 1.3:
        add(x, bp(noise(0.02), 1500, 7000) * env(0.02, 0.0002, 0.003) * rng.uniform(0.1, 0.4), s); add(x, bubble() * rng.uniform(0.05, 0.2), s)
    return norm(x, 0.9)
def rope_slap():  # the rope smacks the water
    d = 0.5; x = hp(noise(d), 700) * env(d, 0.0005, 0.018) * 1.2
    add(x, splash(0.35) * 0.6, 0.01); return norm(x, 0.8)
def churn(d=1.0):  # his legs kicking at the water while he climbs
    x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.02, d, 0.24): add(x, splash(0.22) * rng.uniform(0.4, 0.8), s + rng.uniform(-0.03, 0.03))
    return norm(fades(x[:int(d * SR)], 0.02, 0.2), 0.6)

# ================================================================== the monster (dark shape, the mouth): deep, never a stinger
def growl(d, keys=None, t0=0.0, under=None):
    t = t_(d); f0 = 31 + 5 * np.sin(2 * np.pi * 0.11 * t + 1.0) + 2 * slow(d, 0.7)
    saw = 2 * ((np.cumsum(f0 / SR)) % 1) - 1
    am = 0.45 + 0.55 * np.abs(lp(rng.standard_normal(len(t)), 9, 2)) / (np.percentile(np.abs(lp(rng.standard_normal(len(t)), 9, 2)), 90) + 1e-9)
    body = lp(saw * np.clip(am, 0, 1.4), 240, 4)
    mid = bp(np.tanh(3 * body), 80, 600, 2) * 1.6                                # harmonics a phone speaker can play
    x = body + mid + np.sin(2 * np.pi * np.cumsum((26 + 3 * np.sin(2 * np.pi * 0.07 * t)) / SR)) * 0.5 + lp(noise(d), 110) * 0.7
    g = keyed(d, t0, keys) if keys else np.ones(len(t))
    x = x * g
    if under:  # the underwater shot: the same rumble, close and pressing (more body, more mid), muffled
        m = ((t0 + t) >= under[0]) & ((t0 + t) < under[1]); w = lp(m.astype(float), 8, 2)
        x = x * (1 - w) + lp(x * 1.6 + mid * 0.6, 300, 2) * w
    return fades(x, 0.15, 0.4)
def whoomp():  # the creature's back slides past under the lens: a deep displacement of water
    d = 1.6; t = t_(d)
    x = np.sin(2 * np.pi * np.cumsum((62 - 28 * np.minimum(1, t / 0.6)) / SR)) * env(d, 0.12, 0.45) * 1.2
    x += lp(noise(d), 420) * env(d, 0.15, 0.4) * 0.9 + bp(noise(d), 300, 1500) * np.exp(-np.maximum(0, t - 0.35) / 0.4) * (t > 0.35) * 0.3
    return norm(x, 0.85)
def low_boom():  # one low boom on the letters (DANIEL): soft, deep, under the voice
    d = 2.2; t = t_(d)
    x = np.sin(2 * np.pi * np.cumsum((72 * np.exp(-t / 0.25) + 38) / SR)) * env(d, 0.015, 0.8) + lp(noise(d), 180) * env(d, 0.01, 0.3) * 0.5
    x += bp(np.tanh(2 * x), 90, 300) * 0.5
    return norm(x, 0.85)
def surge():  # the water bulges before the mouth breaks it
    d = 1.4; t = t_(d); r = (t / d) ** 2
    x = lp(noise(d), 600) * r * 1.2 + bp(noise(d), 200, 1400) * r ** 1.5 * 0.7 + np.sin(2 * np.pi * 40 * t) * r * 0.6
    return norm(fades(x, 0.05, 0.05), 0.8)
def jaws_rise():  # the mouth bursts up out of the water: a column of water and the spray coming down
    d = 2.4; t = t_(d)
    x = lp(noise(d), 3000) * env(d, 0.05, 0.45) * 1.2 + np.sin(2 * np.pi * np.cumsum((70 - 30 * np.minimum(1, t / 0.4)) / SR)) * env(d, 0.03, 0.35) * 0.8
    for s in 0.25 + rng.uniform(0, 1.8, 90) ** 1.2:
        add(x, bp(noise(0.03), 1200, 7000) * env(0.03, 0.0002, 0.005) * rng.uniform(0.1, 0.35) * (1.6 - min(1.5, s) / 1.5), s)
    return norm(x, 0.9)
def jaws_snap():  # SNAP: the jaws shut on empty water: a heavy clack, a deep thump, the water slammed flat
    d = 2.0; t = t_(d)
    clack = bp(noise(d), 250, 3200) * env(d, 0.0005, 0.02) * 1.4 + ring((170, 310, 520), d, 0.07) * 0.6
    thump = np.sin(2 * np.pi * np.cumsum((60 * np.exp(-t / 0.08) + 34) / SR)) * env(d, 0.002, 0.35) * 1.2
    x = clack + thump; add(x, lp(noise(d), 1500) * env(d, 0.01, 0.35) * 0.9, 0.03)
    for s in 0.12 + rng.uniform(0, 1.0, 40) ** 1.3: add(x, bp(noise(0.02), 1500, 7000) * env(0.02, 0.0002, 0.004) * rng.uniform(0.05, 0.25), s)
    return norm(x, 0.95)

# ================================================================== wind, cloth, the tarp, the sail
def gust(d=2.2):  # the gust that rips the tarp: rising fast, whistling in the bunting
    g = np.minimum(1, t_(d) / 0.35) * (0.7 + 0.3 * slow(d, 2.0))
    return norm(fades(wind(d, 1.0, 0.6, 1.2) * g, 0.1, 0.4), 0.8)
def gust_hit():  # the first hit of the gust on the tarp: a cloth bang
    d = 0.6; t = t_(d); x = bp(noise(d), 150, 2500) * env(d, 0.01, 0.08) + np.sin(2 * np.pi * 75 * t) * np.exp(-t / 0.05) * 0.4
    return norm(x, 0.75)
def flap_pop(a=1.0):
    d = 0.12; t = t_(d); return (bp(noise(d), 180, 2600) * env(d, 0.002, 0.025) + hp(noise(d), 3000) * env(d, 0.0003, 0.003) * 0.6) * a
def tarp_flap(d=0.8, rate=9.0):  # a big plastic tarp flapping in the wind
    x = np.zeros(int(d * SR) + SR); s = 0.0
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
    add(x, flap_pop(0.9), 0.2); add(x, tarp_flap(0.6, 6) * 0.3, 0.35); add(x, creak(0.8, 250, 900) * 0.5, 0.4)
    return norm(x, 0.8)
def rush(d=1.6):  # falling through the air: the wind in his ears
    t = t_(d); g = (t / d) ** 1.2
    x = bp(noise(d), 300, 1800) * g * (1 + 0.3 * np.sin(2 * np.pi * 11 * t)) + lp(noise(d), 200) * g * 0.6
    return norm(fades(x, 0.05, 0.08), 0.7)
def swish(big=False):  # an arm / a body swinging through the air
    w = pitch(wav('whoosh_0' if big else 'whoosh_2'), rng.uniform(0.85, 1.0) if big else rng.uniform(1.0, 1.15))
    return norm(lp(w, 7000), 0.7)
def glint():  # the glasses spinning off
    return norm(pitch(wav('whoosh_2'), 1.6) + fit(ring((4200, 6100), 0.1, 0.02) * 0.2, len(pitch(wav('whoosh_2'), 1.6))), 0.5)

# ================================================================== rope, knife
def rope_whip():  # a coil of rope thrown: a swish with a zip
    d = 0.45; t = t_(d); sh = np.sin(np.pi * t / d) ** 2
    x = bp(noise(d), 500, 3500) * sh + bp(noise(d), 2500, 7000) * sh ** 3 * (1 + np.sin(2 * np.pi * 40 * t)) * 0.3
    return norm(x, 0.65)
def rope_grab():  # his hands close on the wet rope
    d = 0.4; x = bp(noise(d), 700, 4000) * env(d, 0.003, 0.05) + fit(wav('cloth_2'), int(d * SR)) * 0.4
    add(x, creak(0.25, 400, 1200) * 0.5, 0.05); return norm(x, 0.65)
def rope_creak(d=1.5):  # the rope takes his weight over the rail: hard stick-slip creaks with fibre crackle
    x = creak(d, 330, 1150, (10, 22)) + creak(d, 600, 1700, (6, 14)) * 0.4
    imp = (rng.random(len(x)) < 25 / SR) * rng.uniform(0.2, 1, len(x)); x += bp(imp, 3000, 8000) * 2
    return norm(x, 0.65)
def knife_saw(d=0.95):  # the fishing knife sawing the mooring line: back-and-forth rasps, fibres popping
    x = np.zeros(int(d * SR) + SR); s = 0.0; k = 0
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

# ================================================================== the dock, the bowl, the key, the kitchen, the hull
VOW = [(730, 1090), (530, 1840), (270, 2290), (570, 840), (300, 870), (660, 1700), (490, 1350)]
def voice_babble(d, f0, lively):  # one talker: syllables through two vowel formants, phrases with pauses
    n = int(d * SR); out = np.zeros(n); tt = t_(d)
    ph = np.cumsum(f0 * (1 + 0.08 * np.sin(2 * np.pi * 0.7 * tt + f0)) / SR); src = 2 * (ph % 1) - 1
    s = rng.uniform(0, 0.6)
    while s < d - 0.1:
        for _ in range(int(rng.integers(3, 10))):
            ln = rng.uniform(0.11, 0.26); a, b = int(s * SR), min(n, int((s + ln) * SR))
            if b - a < 64: break
            F1, F2 = VOW[int(rng.integers(len(VOW)))]
            out[a:b] += (bp(src[a:b], F1 * 0.8, F1 * 1.25) + bp(src[a:b], F2 * 0.85, F2 * 1.2) * 0.6) * np.hanning(b - a) * rng.uniform(0.5, 1.0)
            s += ln * rng.uniform(0.9, 1.2)
            if s >= d - 0.1: break
        s += rng.uniform(0.25, 1.0) / (1.5 if lively else 1)
    return out
def murmur(d, kind=None, rise=1.0):  # a crowd talking low (outdoors: no room)
    x = sum(voice_babble(d, rng.uniform(95, 260), rise > 1) * rng.uniform(0.4, 1.0) for _ in range(14))
    x = rms_to(lp(x, 3000), -34) * np.linspace(1.0, rise, len(x))
    return fades(x, 0.3, 0.4)
def gasp():  # the dock crowd catches its breath: many short inhaled "ah"s, close together
    d = 1.0; x = np.zeros(int(d * SR) + SR)
    for _ in range(22):
        L = rng.uniform(0.28, 0.5); t = t_(L); F1, F2 = rng.uniform(650, 900), rng.uniform(1150, 1750)
        e = np.minimum(1, t / rng.uniform(0.04, 0.08)) * np.exp(-t / (L * 0.45))
        br = bp(noise(L), F1 * 0.8, F1 * 1.3) + bp(noise(L), F2 * 0.85, F2 * 1.2) * 0.7 + bp(noise(L), 2500, 5000) * 0.25
        f0 = rng.uniform(170, 330) * (1 + 0.15 * t / L); v = bp(2 * ((np.cumsum(f0 / SR)) % 1) - 1, F1 * 0.8, F2 * 1.2) * 0.25
        add(x, (br + v) * e * rng.uniform(0.5, 1.0), rng.uniform(0, 0.16))
    return norm(fades(lp(x[:int(d * SR)], 5000), 0.005, 0.2), 0.8)
def applause(d=4.0):  # polite: a dozen people clapping, not cheering
    x = np.zeros(int(d * SR) + SR)
    for _ in range(14):
        r = rng.uniform(2.6, 3.6); s = rng.uniform(0, 0.4); a = rng.uniform(0.4, 1.0); lo, hi = rng.uniform(600, 1000), rng.uniform(3000, 5000)
        while s < d - rng.uniform(0.3, 1.4):
            add(x, bp(noise(0.03), lo, hi) * env(0.03, 0.0005, 0.006) * a * rng.uniform(0.7, 1.0), s); s += 1 / r * rng.uniform(0.9, 1.1)
    x = space(x[:int(d * SR)], 0.2)
    return norm(fades(x, 0.05, 1.0), 0.7)
STEPS = {'grass': [wav(f'step_grass_{i}') for i in range(3)], 'wood': [wav(f'step_wood_{i}') for i in range(3)]}
def stone_step():
    d = 0.16; t = t_(d)
    x = bp(noise(d), 900, 6000) * np.exp(-t / 0.018) * 0.9 + np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.025) * 0.8
    x += bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.03) / 0.03) * (t > 0.03) * 0.25
    return norm(x, 0.9)
STEPS['stone'] = [stone_step() for _ in range(5)]
_last = {}
def step(s='wood', run=False):
    lst = STEPS.get(s, STEPS['wood']); k = int(rng.integers(len(lst)))
    if _last.get(s) == k: k = (k + 1) % len(lst)
    _last[s] = k
    x = pitch(lst[k], rng.uniform(0.92, 1.08) * (1.06 if run else 1)) * rng.uniform(0.8, 1.0)
    return norm(x, 0.9) * (0.8 if run else 1)
def boots():  # a fisherman's / Dad's boot on the dock planks: a heavier wooden step
    c = pitch(step('wood'), 0.85); c = c + fit(np.sin(2 * np.pi * 75 * t_(0.16)) * np.exp(-t_(0.16) / 0.04), len(c)) * 0.5
    return norm(lp(c, 3500), 0.85)
def shuffle(d):  # the whole town walking down the dock, out of step
    x = np.zeros(int(d * SR) + SR)
    for s in rng.uniform(0, d, int(d * 14)): add(x, step('wood') * rng.uniform(0.15, 0.45), s)
    return fades(lp(x[:int(d * SR)], 3500), 0.3, 0.4)
def page():  # paper: a swish and a soft flap
    d = 0.42; t = t_(d); sh = np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 1.5
    x = bp(noise(d), 1500, 7500) * sh * 0.5 + bp(noise(d), 300, 1500) * sh * 0.4
    for s in rng.uniform(0.03, 0.3, 9): add(x, bp(noise(0.008), 2500, 9000) * env(0.008, 0.0002, 0.0015) * rng.uniform(0.3, 1), s)
    add(x, lp(noise(0.08), 500) * env(0.08, 0.002, 0.02) * 0.9, 0.3)
    return norm(x, 0.6)
def glass_tap(a=1.0):  # a thick glass bowl: a low clear ring
    return ring((1450, 2650, 3900, 5600), 0.9, 0.3) * a
def bowl():  # the mayor lifts the bowl: the glass rings once, the paper names shift inside
    x = np.zeros(int(1.0 * SR)); add(x, glass_tap(0.5), 0.0); add(x, page() * 0.8, 0.05); add(x, page() * 0.5, 0.3)
    return norm(x, 0.6)
def bowl_set():  # the bowl set down on the crate
    x = np.zeros(int(0.9 * SR)); add(x, glass_tap(0.35) + fit(lp(noise(0.1), 700) * env(0.1, 0.001, 0.02), int(0.9 * SR)) * 0.8, 0.0)
    return norm(x, 0.55)
def bowl_slide():  # pushed aside: glass scraping the wood, a knock as it tips, the names spilling
    d = 1.2; t = t_(d); x = np.zeros(int(d * SR))
    add(x, bp(np.diff(np.floor(np.cumsum((30 + 30 * rng.random(int(0.35 * SR))) / SR)), prepend=0), 700, 2600) * 1.5, 0.0)
    add(x, glass_tap(0.6), 0.33); add(x, page(), 0.38); add(x, page() * 0.7, 0.6)
    return norm(x, 0.65)
def jingle():  # the brass key and its ring into Dad's hand
    x = np.zeros(int(0.8 * SR))
    for s in np.sort(rng.uniform(0, 0.3, 9)): add(x, ring(rng.uniform(2600, 6500) * np.array([1, 1.5, 2.3]), 0.3, rng.uniform(0.04, 0.09)) * rng.uniform(0.3, 1), s)
    return norm(x, 0.55)
def key_drop():  # the key on the planks: two small bounces
    x = np.zeros(int(0.8 * SR))
    for s, a in ((0.0, 1.0), (0.14, 0.5), (0.24, 0.25)): add(x, ring((3100, 4700, 6900), 0.25, 0.05) * a + fit(lp(noise(0.04), 1500) * env(0.04, 0.0005, 0.01), int(0.25 * SR)) * a, s)
    return norm(x, 0.55)
def pat():  # a hand slapping the hull boards
    d = 0.3; t = t_(d); return norm(lp(noise(d), 1400) * env(d, 0.001, 0.02) + np.sin(2 * np.pi * 150 * t) * np.exp(-t / 0.04) * 0.7, 0.7)
def plate():  # the plate set down on the wooden table
    d = 0.5; t = t_(d); return norm(ring((2300, 3700, 5200), d, 0.05) * 0.25 + lp(noise(d), 900) * env(d, 0.001, 0.02) + np.sin(2 * np.pi * 180 * t) * np.exp(-t / 0.03) * 0.4, 0.6)
def sizzle(d=1.0):  # pancake batter in the pan at the stove
    x = hp(noise(d), 2800) * 0.25 * slow(d, 3, 0.6, 1.0)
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
    add(x, creak(0.5, 600, 1800, (40, 40)) * 0.6, 0.12)
    return norm(x, 0.9)
def hit(d=0.6):  # a short low impact
    t = t_(d); f = 80 * np.exp(-t / 0.15) + 40
    return norm(np.sin(np.cumsum(2 * np.pi * f / SR)) * env(d, 0.002, 0.18) + bp(noise(d), 150, 1500) * env(d, 0.001, 0.03) * 0.8, 0.9)
def clunk():  # a wooden knock with a little ring (the bow on the rocks, a box lid)
    d = 0.5; t = t_(d)
    return norm(np.sin(2 * np.pi * 95 * t) * np.exp(-t / 0.06) + bp(noise(d), 200, 2500) * env(d, 0.0005, 0.015) * 0.7 + ring((620, 1130), d, 0.05) * 0.3, 0.85)
def deck_thud():  # a body landing on the deck boards
    x = lp(norm(wav('bodyfall_0'), 0.9), 3500); add(x, lp(pitch(wav('wood_knock_3'), 0.75), 2500) * 0.5, 0.0); return norm(x, 0.85)
def whip():  # the loop whip: the air rush and a soft low boom under it
    d = 1.2; t = t_(d); w = fit(wav('whoosh_1'), len(t))
    b = np.sin(np.cumsum(2 * np.pi * (50 * np.exp(-t / 0.8) + 30) / SR)) * env(d, 0.004, 0.4) * 0.6
    return norm(w + b, 0.7)

# ================================================================== beds (with a duration): the place in frame
def room(d): return lp(noise(d), 180, 2) * 0.05 + np.sin(2 * np.pi * 60 * t_(d)) * 0.004
def amb(kind, d):
    if kind == 'harbor':      # the day harbor: the water along the quay, laps on the pilings, gulls far off, halyards
        x = rms_to(waves(d, 0.8, 0.7), -38) + gulls(d, 4.5) * 0.06 + rigging(d, 3.5) * 0.03
    elif kind == 'night':     # the harbor at night: laps and the low water, a halyard now and then, no birds
        x = rms_to(waves(d, 0.4, 1.0, 1.6), -38) + rigging(d, 4.0) * 0.025
    elif kind == 'evening':   # the dock at dusk: no gulls, a little wind
        x = rms_to(waves(d, 0.7, 0.8), -37) + rms_to(wind(d, 1.0, 0.2, 0.25), -46) + rigging(d, 3.0) * 0.025
    elif kind in ('water', 'water_eve'):  # the camera at the surface beside him: close slosh and laps, the sky open
        x = rms_to(waves(d, 0.5, 1.4, 0.7, low=1.5), -36)
        if kind == 'water': x = x + gulls(d, 6.0) * 0.05
    elif kind == 'under':     # under the surface: pressure, a low wash, a few bubbles
        x = rms_to(lp(noise(d), 260, 2) * slow(d, 0.8, 0.6, 1.0), -40)
        for b in rng.uniform(0, d, int(d * 9)): add(x, bubble() * 0.05, b)
    elif kind == 'storm':     # last winter's storm: wind, big swells, waves breaking on the rocks
        x = rms_to(wind(d, 1.0, 0.5, 0.6), -35) + rms_to(waves(d, 1.4, 0.5, 1.0, 2.5), -35)
        for s in (0.3, 2.1): add(x, crash() * 0.035, s)
    elif kind == 'sea':       # the open sea at sunset: swell, wind in the sail, the hull's wash
        x = rms_to(waves(d, 1.0, 0.6, 1.8, 3.5), -37) + rms_to(wind(d, 1.0, 0.25, 0.3), -42) + rms_to(wash(d), -44) + rigging(d, 2.5) * 0.025
    elif kind == 'room_night':  # the bedroom / the kitchen at night: the room, the sea muffled through the wall
        x = rms_to(room(d), -45) + rms_to(lp(waves(d, 0.6, 0.6), 500), -43)
    elif kind == 'room_day':  # the kitchen in the morning: the room, the harbor through the window
        x = rms_to(room(d), -45) + rms_to(lp(waves(d, 0.6, 0.4), 700), -44) + lp(gulls(d, 5.0), 2500) * 0.035
    elif kind == 'shed':      # Dad's boat shed: a big wooden room, the harbor outside the open door
        x = rms_to(room(d), -44) + rms_to(lp(waves(d, 0.8, 0.8), 900), -40) + lp(gulls(d, 6.0), 3000) * 0.04
    elif kind == 'room_empty':  # Daniel's empty bedroom: the room and the wind outside
        x = rms_to(room(d), -46) + rms_to(lp(wind(d, 1.0, 0.4, 0.3), 1200), -44)
    else: x = np.zeros(int(d * SR))
    return fades(fit(x, int(d * SR)), 0.025, 0.04)

# ================================================================== place the cues
# GAIN: level of each cue (x the event's own 'g'); BED: cues on the ducked bus. Ids are the acts' (after sound.js refine())
# and sound.js's own.
ONE = {
    'step': lambda e: step(e.get('s', 'wood'), e.get('run')), 'boots': lambda e: boots(), 'shuffle': lambda e: shuffle(e.get('dur', 2)),
    'murmur': lambda e: murmur(e.get('dur', 1.5)), 'crowd': lambda e: murmur(e.get('dur', 2), rise=e.get('rise', 1.0)),
    'gasp': lambda e: gasp(), 'applause': lambda e: applause(e.get('dur', 4)),
    'splash': lambda e: splash(e.get('size', 1.0)), 'rope_slap': lambda e: rope_slap(), 'churn': lambda e: churn(e.get('dur', 1.0)),
    'bubbles': lambda e: bubbles(e.get('dur', 1.3)), 'wash': lambda e: wash(e.get('dur', 1.2)),
    'boat_creak': lambda e: boat_creak(e.get('dur', 1.1)), 'creak': lambda e: boat_creak(e.get('dur', 0.9)),
    'monster': lambda e: growl(e['dur'], e.get('k'), e['t'], e.get('under')), 'rumble': lambda e: growl(2.0),
    'whoomp': lambda e: whoomp(), 'low_boom': lambda e: low_boom(), 'surge': lambda e: surge(), 'swell': lambda e: surge(),
    'jaws_rise': lambda e: jaws_rise(), 'jaws_snap': lambda e: jaws_snap(), 'boom': lambda e: low_boom(),
    'gust': lambda e: gust(e.get('dur', 2.2)), 'gust_hit': lambda e: gust_hit(), 'tarp_flap': lambda e: tarp_flap(e.get('dur', 0.8)),
    'tarp_rip': lambda e: tarp_rip(), 'tarp_whump': lambda e: tarp_whump(), 'sail_whump': lambda e: sail_whump(),
    'rush': lambda e: rush(e.get('dur', 1.6)), 'swish': lambda e: swish(e.get('big')), 'whoosh': lambda e: swish(), 'glint': lambda e: glint(),
    'rope_whip': lambda e: rope_whip(), 'rope_grab': lambda e: rope_grab(), 'rope_creak': lambda e: rope_creak(e.get('dur', 1.5)),
    'knife_saw': lambda e: knife_saw(e.get('dur', 0.95)), 'scratch': lambda e: brush(), 'rope_snap': lambda e: rope_snap(),
    'page': lambda e: page(), 'bowl': lambda e: bowl(), 'bowl_set': lambda e: bowl_set(), 'bowl_slide': lambda e: bowl_slide(),
    'jingle': lambda e: jingle(), 'key_drop': lambda e: key_drop(), 'pat': lambda e: pat(), 'plate': lambda e: plate(),
    'sizzle': lambda e: sizzle(e.get('dur', 1.0)), 'brush': lambda e: brush(), 'crack': lambda e: crack(),
    'hit': lambda e: hit(), 'clunk': lambda e: clunk(), 'shove': lambda e: norm(wav('cloth_2'), 0.7), 'grab': lambda e: norm(wav('cloth_2'), 0.7),
    'blanket': lambda e: norm(wav('cloth_0'), 0.6), 'curtain_swish': lambda e: norm(wav('cloth_0'), 0.6),
    'door_open': lambda e: norm(wav('door_open_0'), 0.7), 'bodyfall': lambda e: deck_thud(), 'deck_thud': lambda e: deck_thud(),
    'whip': lambda e: whip(), 'amb': lambda e: amb(e['kind'], e['dur']),
}
GAIN = {'step': 0.26, 'boots': 0.3, 'shuffle': 0.5, 'murmur': 0.75, 'crowd': 0.75, 'gasp': 0.3, 'applause': 0.22,
        'splash': 0.34, 'rope_slap': 0.3, 'churn': 0.28, 'bubbles': 0.3, 'wash': 0.12,
        'boat_creak': 0.4, 'creak': 0.4, 'monster': 0.12, 'rumble': 0.2, 'whoomp': 0.4, 'low_boom': 0.36, 'boom': 0.36,
        'surge': 0.9, 'swell': 0.3, 'jaws_rise': 0.3, 'jaws_snap': 0.7,
        'gust': 0.2, 'gust_hit': 0.3, 'tarp_flap': 0.55, 'tarp_rip': 0.34, 'tarp_whump': 0.32, 'sail_whump': 0.32,
        'rush': 0.2, 'swish': 0.3, 'whoosh': 0.3, 'glint': 0.22,
        'rope_whip': 0.28, 'rope_grab': 0.55, 'rope_creak': 0.24, 'knife_saw': 0.32, 'scratch': 0.25, 'rope_snap': 0.8,
        'page': 0.28, 'bowl': 0.3, 'bowl_set': 0.26, 'bowl_slide': 0.25, 'jingle': 0.4, 'key_drop': 0.7, 'pat': 0.7,
        'plate': 0.9, 'sizzle': 0.45, 'brush': 0.6, 'crack': 0.4, 'hit': 0.28, 'clunk': 0.3, 'shove': 0.26, 'grab': 0.3,
        'blanket': 0.45, 'curtain_swish': 0.24, 'door_open': 0.24, 'bodyfall': 0.3, 'deck_thud': 0.32, 'whip': 0.6, 'amb': 1.0}
BED = {'amb', 'murmur', 'crowd', 'shuffle', 'applause', 'monster', 'rumble', 'gust', 'wash'}
fx = np.zeros(N); bed = np.zeros(N); miss = set()
for e in ev['events']:
    i = e['id']
    if i == 'mus': continue
    if i not in ONE: miss.add(i); continue
    add(bed if i in BED else fx, ONE[i](e) * GAIN[i] * e.get('g', 1), e['t'])
if miss: print('unknown cues (skipped):', sorted(miss))
# the DANIEL boom (one low boom on the letters) sits with the music drop: placed where the 'dark' state starts
for e in ev['events']:
    if e['id'] == 'mus' and e['st'] == 'dark': add(fx, low_boom() * GAIN['low_boom'], e['t'] + 0.02)

# ================================================================== music: the user's track on its phrase grid + the bass layer
bg, bsr = sf.read('music/user_bg.wav'); bg = bg.mean(1) if bg.ndim > 1 else bg
if bsr != SR: bg = resample_poly(bg, SR, bsr)
BEAT, PH0, TUNE = 0.6385, 0.26, -0.48        # measured: 94 BPM, first downbeat 0.26 s, tuned 0.48 semitone flat of A440
PHRASE = 16 * BEAT                           # Bm D Bm Bm G D D D, two beats each
LA, LB = PH0, PH0 + 5 * PHRASE               # the loop: five whole phrases
ROOTS = [2, 5, 2, 2, -2, 5, 5, 5]            # semitones from A: B D B B G D D D
def track_time(tau):                         # timeline seconds -> seconds in the track (the first pass from 0, then the loop)
    return np.where(tau < LB, tau, LA + np.mod(tau - LB, LB - LA))
xf = int(0.04 * SR); a_, b_ = int(LA * SR), int(LB * SR); r = np.linspace(0, 1, xf)
head = bg[a_:a_ + xf] * np.sin(r * np.pi / 2) + bg[b_:b_ + xf] * np.cos(r * np.pi / 2)   # the seam: 40 ms equal-power
parts = [bg[:b_]]; n_ = b_
while n_ < N: parts += [head, bg[a_ + xf:b_]]; n_ += b_ - a_
music = np.concatenate(parts)[:N]
tau = np.arange(N) / SR; u = track_time(tau)
def bass_layer():
    k = np.floor((u - PH0) / BEAT).astype(int); k = np.maximum(k, 0)
    ch = (k // 2) % 8; root = np.array(ROOTS)[ch]
    f = 440 * 2 ** ((root + TUNE) / 12) / 8; f = np.where(f < 52, f * 2, f)          # B1 ~60 Hz, D2 ~71 Hz, G2 ~95 Hz
    ph = np.cumsum(f / SR) * 2 * np.pi
    x = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    pos = np.mod(u - PH0, BEAT); acc = np.where(k % 2 == 0, 1.0, 0.8)             # a pulse on every beat, the chord's first beat harder
    e = np.minimum(1, pos / 0.008) * (0.55 + 0.45 * np.exp(-pos / 0.18)) * np.minimum(1, (BEAT - pos) / 0.03) * acc
    return lp(np.tanh(2.2 * x * e), 420, 4)
bass = bass_layer()
music *= 1.0 / rms(music[:int(LB * SR)])                    # unit RMS; the arc + the level below set it
bass *= 0.75 / rms(bass)                                     # the heavy layer: about 2.5 dB under the track's RMS, all low end
dark = lp(music, 900, 2) * 1.3                               # the twist / under-water colour

# the arc: per-state target (music dB, bass on, dark mix, ramp s). sound.js may set 'ramp' per cue ('rise': over the swing).
STATES = {'bed': (0, 0, 0, 0.5), 'bass': (0.5, 1, 0, BEAT), 'tense': (0, 1, 0, BEAT), 'tense2': (0, 1, 0, 0.3),
          'still': (-6, 0, 0.5, 0.25), 'rise': (3, 1, 0, 4.0), 'under': (-5, 0, 1, 0.06), 'surface': (-2, 0, 0.4, 0.4),
          'drop': (-30, 0, 1, 0.12), 'dark': (-1.5, 0, 0.6, 0.25), 'run': (1.5, 1, 0, 0.08), 'run_under': (-2.5, 1, 1, 0.06),
          'home': (-1.5, 0, 0, 0.8), 'out': (-7, 0, 0.3, 1.5)}
cues = sorted([e for e in ev['events'] if e['id'] == 'mus'], key=lambda e: e['t']) or [{'t': 0, 'st': 'bed'}]
def curve(idx):
    y = np.zeros(N); cur = STATES[cues[0]['st']][idx]; y[:] = cur
    for c in cues:
        tgt = STATES[c['st']][idx]; ramp = c.get('ramp', STATES[c['st']][3]); a = int(c['t'] * SR); b = min(N, a + max(1, int(ramp * SR)))
        if c['st'] in ('bass', 'tense') and idx == 1 and (y[a - 1] if a > 0 else 0) < 0.5:  # the bass waits for a chord downbeat
            tt = track_time(np.array([c['t']]))[0]; kk = np.ceil((tt - PH0) / (2 * BEAT)); a = int((c['t'] + (PH0 + kk * 2 * BEAT - tt)) * SR); b = min(N, a + int(ramp * SR))
        y[a:b] = np.linspace(y[a - 1] if a > 0 else cur, tgt, b - a); y[b:] = tgt
    return y
mdb, bon, dmix = curve(0), curve(1), curve(2)
mg = 10 ** (mdb / 20)
END = int(TOTAL * SR); seam = END - int(0.3 * SR); fo = int(2.5 * SR)       # the music reaches silence 0.3 s before the loop seam
tail = np.ones(N); tail[seam - fo:seam] = np.linspace(1, 0, fo) ** 2; tail[seam:] = 0
musbus = ((1 - dmix) * music + dmix * dark) * mg * tail + bass * bon * mg * tail

# ================================================================== narration, ducking, levels
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = fit(np.frombuffer(v, np.int16).astype(np.float64) / 32768, N)
venv = lp(np.abs(voice), 6)
vk = np.clip(venv / (np.percentile(venv, 95) + 1e-6), 0, 1)
voiced = venv > np.percentile(venv, 95) * 0.25                 # frames where he is talking
duck_m = 1 - 0.3 * vk                                         # about -3 dB under words, the bed never drops out
band = lambda x: bp(x, 300, 3000, 2)
# the music level: MUS_DB under the voice (0.3-3 kHz, over voiced frames in the 'bed' state; REFERENCE_V2 §7: -6 to -9 dB)
ref = voiced & (bon < 0.01) & (np.abs(mdb) < 0.5) & (dmix < 0.01) & (np.arange(N) < seam - fo)
VB = rms(band(voice)[ref]); MB = rms(band(musbus * duck_m)[ref])
MUS_DB = float(os.environ.get('MUS_DB', -8.0))
musbus *= VB / MB * 10 ** (MUS_DB / 20)
fx = np.tanh(fx * 1.5) / 1.5
mix = voice + fx * (1 - 0.25 * vk) + bed * (1 - 0.4 * vk) + musbus * duck_m
mix[END:] = 0; mix = mix[:END]
S = {'voice': voice[:END], 'music': (musbus * duck_m)[:END], 'fx': (fx * (1 - 0.25 * vk))[:END], 'bed': (bed * (1 - 0.4 * vk))[:END]}

# per-state music level under the voice (0.3-3 kHz, voiced frames)
vb, mb = band(S['voice']), band(S['music']); vo = voiced[:END]
print('music under voice, dB (0.3-3 kHz, voiced frames):')
for i, c in enumerate(cues):
    a = int(c['t'] * SR); b = int(cues[i + 1]['t'] * SR) if i + 1 < len(cues) else END
    m_ = vo[a:b]
    if m_.sum() > SR * 0.3: print(f"  {c['st']:9s} {c['t']:6.2f}-{b / SR:6.2f}  {20 * np.log10(rms(mb[a:b][m_]) / rms(vb[a:b][m_])):6.1f}")
    else: print(f"  {c['st']:9s} {c['t']:6.2f}-{b / SR:6.2f}  (no speech)")
allv = vo & (np.arange(END) < seam - fo)
print(f"  overall (voiced, to the fade): {20 * np.log10(rms(mb[allv]) / rms(vb[allv])):.1f} dB")

# loudness: -14.5 LUFS integrated, a fast limiter keeps true peak <= -1 dBTP (measured with ffmpeg ebur128, true peak on)
pcm = (np.clip(mix / max(1e-6, np.max(np.abs(mix))) * 0.95, -1, 1) * 32767).astype(np.int16).tobytes()
def measure(path):
    r_ = subprocess.run(['ffmpeg', '-nostats', '-i', path, '-af', 'ebur128=peak=true+sample', '-f', 'null', '-'], capture_output=True).stderr.decode()
    s_ = r_[r_.rindex('Summary:'):]
    I = float(s_.split('I:')[1].split()[0]); LRA = float(s_.split('LRA:')[1].split()[0])
    TP = float(s_.split('True peak:')[1].split('Peak:')[1].split()[0]); SP = float(s_.split('Sample peak:')[1].split('Peak:')[1].split()[0])
    return I, TP, SP, LRA
TARGET = float(os.environ.get('LUFS', -14.5)); tmp = OUT + '.pre.wav'
with open(tmp, 'wb') as f_: subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', tmp], input=pcm, check=True)
I0 = measure(tmp)[0]; gain = TARGET - I0
for _ in range(6):
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.74:attack=0.5:release=60:level=0:asc=1',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True)
    I, TP, SP, LRA = measure(OUT)
    if abs(I - TARGET) <= 0.05: break
    gain += TARGET - I
os.remove(tmp)
print(f'loudness {I} LUFS (target {TARGET}), true peak {TP} dBTP, sample peak {SP} dBFS, LRA {LRA} LU')
if os.environ.get('STEMS'):
    d_ = os.environ['STEMS']; os.makedirs(d_, exist_ok=True)
    for k_ in S: sf.write(f'{d_}/{k_}.wav', S[k_].astype(np.float32), SR)
print('mix ok', round(TOTAL, 2), 's ->', OUT)
