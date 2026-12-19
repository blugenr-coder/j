# Video #4 "The Golden Ticket": sound design + music, mixed with the narration (REFERENCE_V2 §7).
#   python3 src/audio.py [build/events.json] [build/mix.wav]
# Reads the cue list (node src/gt_events.js writes it, the same list buildEvents() in web/scene.js builds: the acts' one-shots
# with their sources on screen + web/story/sound.js: the music arc, the beds, the stethoscope, the alarm, the truck, the feet)
# and build/voice.wav (the user's own voice). Writes the mix at -14.5 LUFS integrated, true peak <= -1 dBTP.
#
# Music: the user's own track (music/user_bg.wav) looped on its phrase grid (16 beats at 94 BPM, Bm D Bm Bm G D D D), so the
# seam never breaks a bar. A synthesized bass layer follows the track's chord roots on its beat grid. The arc ('mus' states):
#   bed (setup) -> bass (enters on the pick) -> drop (bass out, darker, lower: the sign) -> still (near silence: "They can't.")
#   -> run (back up with the bass: the escape) -> home (warm, no bass) -> out (down to silence 0.3 s before the loop seam).
# Sources of the effects: recorded files in sfx/ (Kenney CC0 / BigSoundBank royalty-free, see sfx/LICENSES.md) and the
# synthesized effects below. Nothing is downloaded.
# Buses: voice on top; fx (actions, lightly ducked), bed (ambience, crowds, engines, siren: ducked), music (ducked, arc gain).
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt, resample_poly

SR = 44100
rng = np.random.default_rng(4)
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
    j = int(s * SR)
    if j < 0: clip, j = clip[-j:], 0
    clip = clip[:max(0, len(dst) - j)]; dst[j:j + len(clip)] += clip
def ring(fs, d, decay, amp=None):  # a struck metal / glass body: sines with their own decays
    t = t_(d); return sum(np.sin(2 * np.pi * f * t + k) * np.exp(-t / (decay / (1 + 0.4 * k))) * (1 if amp is None else amp[k]) / (1 + 0.5 * k) for k, f in enumerate(fs))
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

# ================================================================== one-shots
# ---- feet
STEPS = {'grass': [wav(f'step_grass_{i}') for i in range(3)], 'wood': [wav(f'step_wood_{i}') for i in range(3)]}
def stone_step():
    d = 0.16; t = t_(d)
    x = bp(noise(d), 900, 6000) * np.exp(-t / 0.018) * 0.9 + np.sin(2 * np.pi * 85 * t) * np.exp(-t / 0.025) * 0.8
    x += bp(noise(d), 2500, 8000) * np.exp(-np.maximum(0, t - 0.03) / 0.03) * (t > 0.03) * 0.25
    return norm(x, 0.9)
STEPS['stone'] = [stone_step() for _ in range(5)]
_last = {}
def step(s='grass', run=False):
    lst = STEPS.get(s, STEPS['grass']); k = int(rng.integers(len(lst)))
    if _last.get(s) == k: k = (k + 1) % len(lst)
    _last[s] = k
    x = pitch(lst[k], rng.uniform(0.92, 1.08) * (1.06 if run else 1)) * rng.uniform(0.8, 1.0)
    return norm(x, 0.9) * (0.8 if run else 1)
def boots():  # the guard's two heavy steps on the road
    x = np.zeros(int(0.8 * SR))
    for s in (0.0, 0.42):
        c = step("stone"); c = c + fit(np.sin(2 * np.pi * 70 * t_(0.16)) * np.exp(-t_(0.16) / 0.04), len(c)) * 0.5
        add(x, lp(c, 3000), s)
    return norm(x, 0.85)
def stampede(d):  # the hall: kids and guards running, out of step
    x = np.zeros(int(d * SR) + SR)
    for s in rng.uniform(0, d, int(d * 22)): add(x, step('stone', True) * rng.uniform(0.15, 0.5), s)
    return fades(lp(x[:int(d * SR)], 4500), 0.2, 0.4)
def shoe_squeak():  # the nurse's sneaker on the lobby floor
    d = 0.13; t = t_(d); f = 1900 + 900 * np.sin(np.pi * t / d)
    x = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * t / d) ** 0.7 + bp(noise(d), 1500, 4000) * 0.15
    return norm(x, 0.6)

# ---- crowds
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
def murmur(d, kind=None):
    kids = kind == 'kids'
    x = sum(voice_babble(d, rng.uniform(230, 380) if kids else rng.uniform(95, 250), kids) * rng.uniform(0.4, 1.0) for _ in range(12))
    return fades(rms_to(lp(x, 3200), -34), 0.3, 0.4)
def cheer(d=3.0):  # the town: voices rising, whoops, claps
    x = np.zeros(int(d * SR))
    for i in range(46):
        f = rng.uniform(200, 650); dd = rng.uniform(0.4, 1.4); t = t_(dd)
        v = (2 * ((f * t * (1 + 0.25 * t)) % 1) - 1) * np.sin(np.pi * t / dd) * 0.06
        add(x, bp(v, 300, 2500), rng.uniform(0, d - dd))
    x += bp(noise(d), 300, 3000) * 0.12 * np.sin(np.linspace(0, np.pi, len(x)))
    for i in range(12):
        for c in np.arange(rng.uniform(0.15, 0.5), d - 0.2, rng.uniform(0.17, 0.25)):
            add(x, hp(noise(0.02), 1200) * env(0.02, 0.0003, 0.005) * 0.12, c)
    return norm(x * np.minimum(1, t_(d) / 0.12) * np.minimum(1, (d - t_(d)) / 1.2), 0.6)

# ---- the gate, the car, the truck
def grind(d=1.7):  # the big steel gate leaves on their hinges and rollers: an iron groan, roller rumble, the latch at the end
    t = t_(d); rate = 7 + 10 * np.sin(np.pi * t / d) ** 2 + 3 * np.sin(2 * np.pi * 0.8 * t)
    pulses = np.diff(np.floor(np.cumsum(rate / SR)), prepend=0) * (0.5 + 0.5 * rng.random(len(t)))
    res = sum(bp(pulses, f * 0.94, f * 1.06, 2) * a for f, a in ((96, 1.0), (213, 0.8), (377, 0.5), (640, 0.3), (1130, 0.15)))
    roll = lp(noise(d), 160, 2) * (0.5 + 0.5 * np.sin(2 * np.pi * 9 * t) ** 2) * 0.08
    x = (res + roll) * np.minimum(1, t / 0.1) * np.minimum(1, (d - t) / 0.25)
    c = np.sin(2 * np.pi * 60 * t_(0.3)) * np.exp(-t_(0.3) / 0.06) * 0.4 + fit(ring((520, 1240, 2110), 0.3, 0.1), int(0.3 * SR)) * 0.2
    add(x, c, d - 0.32)
    return norm(x, 0.8)
def gate_shut():  # the leaves meet: a heavy iron clang and thud
    d = 1.4; t = t_(d)
    x = ring((180, 410, 760, 1220, 1890), d, 0.5) * 0.5 + np.sin(2 * np.pi * (48 + 40 * np.exp(-t / 0.05)) * t) * np.exp(-t / 0.18) * 1.2
    return norm(lp(x + bp(noise(d), 300, 4000) * env(d, 0.0005, 0.02), 4500), 0.85)
def flap():  # the mailbox flap: a little tin squeak and tap
    d = 0.4; t = t_(d); f = 1500 + 700 * np.sin(np.pi * t / 0.3)
    x = np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * np.clip(t / 0.3, 0, 1)) * 0.4
    add(x, ring((1800, 2900), 0.1, 0.03) * 0.5, 0.3)
    return norm(x, 0.6)
def engine(d, f0, f1, rough, cut):  # a combustion engine: a firing pulse train with an exhaust body, the revs gliding f0 -> f1
    t = t_(d); f = f0 + (f1 - f0) * np.clip(t / max(0.3, d * 0.6), 0, 1) ** 0.7
    f = f * (1 + 0.02 * np.sin(2 * np.pi * 3.1 * t))
    ph = np.cumsum(f / SR); pulse = np.exp(-((ph % 1) * 9)) * (1 + rough * rng.standard_normal(len(t)) * 0.3)
    x = lp(pulse - pulse.mean(), cut, 2) + lp(noise(d), cut * 0.6) * rough * 0.15
    x += np.sin(2 * np.pi * np.cumsum(f / 2) / SR) * 0.15
    return x
def car_engine(d=1.5):  # the gold car: a smooth, quiet engine pulling away
    d = max(0.8, d); x = engine(d, 42, 58, 0.25, 520)
    return norm(fades(x, 0.25, 0.4), 0.7)
def truck_engine(d=1.8):  # the trash truck: a rough diesel rumble with a rattle, passing
    d = max(0.8, d); x = engine(d, 30, 36, 1.0, 700)
    x += bp(noise(d), 1500, 4000) * (np.sin(2 * np.pi * 17 * t_(d)) > 0.6) * 0.05  # the body panels rattle
    return norm(fades(x * np.sin(np.linspace(0.15, np.pi - 0.15, len(x))) ** 0.5, 0.25, 0.5), 0.8)
def truck_rev():  # the truck pulling off / the bed tipping: revs up under load
    d = 2.2; x = engine(d, 28, 46, 1.0, 750); x += lp(noise(d), 120, 4) * 0.4 * np.sin(np.linspace(0, np.pi, len(x)))
    return norm(fades(x, 0.15, 0.6), 0.85)
def car_door():  # a heavy car door shutting: thunk + latch
    d = 0.5; t = t_(d)
    x = np.sin(2 * np.pi * (70 + 60 * np.exp(-t / 0.03)) * t) * np.exp(-t / 0.07) + lp(noise(d), 900) * env(d, 0.001, 0.03) * 0.8
    add(x, click() * 0.5, 0.015)
    return norm(x, 0.85)
def brake_squeak():  # the gold car's brakes at the hospital
    d = 0.6; t = t_(d); f = 2350 - 300 * t / d
    x = np.sin(np.cumsum(2 * np.pi * f * (1 + 0.004 * np.sin(2 * np.pi * 31 * t)) / SR)) * np.sin(np.pi * t / d) ** 0.5
    return norm(lp(x + bp(noise(d), 300, 1500) * 0.1, 5000), 0.45)
def gravel_slide():  # Daniel on his back sliding over the road
    d = 0.8; t = t_(d); fr = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 23 * t + 3 * np.sin(2 * np.pi * 3 * t)))
    x = bp(noise(d), 700, 5000) * fr * np.exp(-t / 0.4) * np.minimum(1, t / 0.02)
    for s in rng.uniform(0, 0.6, 18): add(x, hp(noise(0.006), 2500) * env(0.006, 0.0002, 0.0015) * rng.uniform(0.3, 1.0), s)
    return norm(x, 0.7)
def clunk():  # hands on the chassis rail / the extinguisher off its wall bracket: a latch thump and a short iron ring
    d = 0.6; t = t_(d)
    x = np.sin(2 * np.pi * 72 * t) * np.exp(-t / 0.07) + bp(noise(d), 200, 2500) * env(d, 0.0005, 0.015) * 0.7
    x += ring((910, 1370, 2240), d, 0.12) * 0.5
    return norm(x, 0.85)
def shove():  # the guard's shove: a cloth swish and a chest thump
    d = 0.45; t = t_(d)
    x = fit(wav('cloth_2'), len(t)) * 0.7 + np.sin(2 * np.pi * 90 * t) * np.exp(-t / 0.05) * 0.6 * (t > 0.08)
    return norm(x, 0.7)
def lift():  # the booth barrier rising: a motor whir and a stop clunk
    d = 1.0; t = t_(d); f = 180 + 120 * np.clip(t / 0.7, 0, 1)
    x = (bp(2 * ((np.cumsum(f / SR)) % 1) - 1, 150, 1200) * 0.4) * np.minimum(1, t / 0.08) * (t < 0.8)
    add(x, clunk() * 0.4, 0.78)
    return norm(x, 0.6)

# ---- the rich side, the hospital
def sprinkler(d=1.0):  # an impact sprinkler: the spring arm's ticks and the spray hiss
    d = max(0.5, d); x = bp(noise(d), 3000, 9000) * 0.12
    for s in np.arange(0.02, d, 0.13): add(x, ring((2400, 3900), 0.05, 0.012) * 0.6 + fit(bp(noise(0.02), 1500, 6000) * env(0.02, 0.0002, 0.004), int(0.05 * SR)), s)
    return fades(norm(x, 0.5), 0.05, 0.15)
def creak(d=0.9, lo=300, hi=1500):  # an empty swing's chain: a slow stick-slip creak
    t = t_(d); rate = 14 + 20 * np.sin(np.pi * t / d) ** 2
    pulses = np.diff(np.floor(np.cumsum(rate / SR)), prepend=0) * (0.6 + 0.4 * rng.random(len(t)))
    x = bp(pulses, lo, hi, 2) + bp(pulses, hi * 1.6, hi * 2.4, 2) * 0.3
    return norm(x * np.sin(np.pi * t / d) ** 0.7, 0.6)
def straw_pop():  # the straw pokes through the foil: a plastic tick and a tiny pop
    d = 0.2; t = t_(d); x = hp(noise(d), 2500) * env(d, 0.0002, 0.004) + np.sin(2 * np.pi * 900 * t) * np.exp(-t / 0.015) * 0.5
    return norm(x, 0.6)
def slurp():  # two sips through the straw: bubbly suction
    x = np.zeros(int(1.1 * SR))
    for s, d in ((0.0, 0.32), (0.55, 0.38)):
        t = t_(d); g = bp(noise(d), 900, 3200) * (0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 19 * t))) * np.sin(np.pi * t / d) ** 0.8
        for b in rng.uniform(0, d - 0.04, 5): add(g, np.sin(2 * np.pi * rng.uniform(600, 1100) * t_(0.03)) * np.exp(-t_(0.03) / 0.008) * 0.4, b)
        add(x, g, s)
    return norm(x, 0.55)
def box_drop():  # the juice box hits the floor and bumps once
    x = np.zeros(int(0.5 * SR))
    for s, a in ((0.0, 1.0), (0.17, 0.4)):
        d = 0.12; t = t_(d); add(x, (lp(noise(d), 1500) * env(d, 0.0005, 0.02) + np.sin(2 * np.pi * 190 * t) * np.exp(-t / 0.03) * 0.6) * a, s)
    return norm(x, 0.7)
def door_click():  # the room door's latch
    return np.concatenate([click(), np.zeros(int(0.07 * SR)), lp(click(), 2000) * 0.6])
def monitor_beep():  # the heart monitor
    d = 0.14; t = t_(d); return norm(np.sin(2 * np.pi * 1000 * t) * np.minimum(1, t / 0.004) * np.minimum(1, (d - t) / 0.01), 0.4)
def steth():  # the chest piece lands: a dull close tap, heard through the tubes
    d = 0.35; t = t_(d)
    x = lp(noise(d), 600) * env(d, 0.001, 0.025) + np.sin(2 * np.pi * 110 * t) * np.exp(-t / 0.06) * 0.7 + ring((2600, 4100), d, 0.03) * 0.08
    return norm(x, 0.7)
def heartbeat(d, bpm=96):  # lub-dub: low thumps with a little body so a phone speaker carries them
    x = np.zeros(int(d * SR) + SR)
    def thump(f, a): tt = t_(0.18); return (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt)) * np.exp(-tt / 0.045) * np.minimum(1, tt / 0.004) * a
    for s in np.arange(0.02, d, 60 / bpm): add(x, thump(58, 1.0), s); add(x, thump(66, 0.6), s + 0.21)
    return fades(lp(x[:int(d * SR)], 400), 0.15, 0.2)

# ---- the escape
def glass():  # the door window shatters: the crack, a burst, shards falling and tinkling
    d = 1.6; t = t_(d)
    x = bp(noise(d), 1500, 9000) * env(d, 0.0003, 0.05) * 1.2 + np.sin(2 * np.pi * 140 * t) * np.exp(-t / 0.04) * 0.5
    for s in np.concatenate([rng.uniform(0.0, 0.15, 25), rng.uniform(0.15, 1.3, 30) ** 1.3]):
        dd = 0.12; fs = rng.uniform(2500, 9000, 3)
        add(x, ring(fs, dd, rng.uniform(0.01, 0.04)) * rng.uniform(0.1, 0.5) * (1.2 - min(1, s)), s)
    return norm(x, 0.9)
def knock_glass():  # the extinguisher's dull knock on the glass just before it gives
    t = t_(0.4); return norm(lp(noise(0.4), 2000) * env(0.4, 0.001, 0.02) + ring((1730, 2610, 3990), 0.4, 0.06) * 0.3, 0.8)
def hit(d=0.9):  # a short low impact (the swing landing)
    t = t_(d); f = 80 * np.exp(-t / 0.15) + 40
    return norm(np.sin(np.cumsum(2 * np.pi * f / SR)) * env(d, 0.002, 0.22) + bp(noise(d), 150, 1500) * env(d, 0.001, 0.03) * 0.8, 0.9)
def relay():  # the beacon switching on: a heavy relay clack
    return norm(np.concatenate([click(), np.zeros(int(0.02 * SR)), lp(click(), 1500)]) + 0, 0.6)
def siren(d, muffled=False):  # the hospital alarm: a two-tone electronic whoop, a little harsh, from the ceiling beacons
    t = t_(d); f = np.where((t % 0.7) < 0.35, 880, 660) * (1 + 0.01 * np.sin(2 * np.pi * 6 * t))
    ph = np.cumsum(f / SR); x = np.sign(np.sin(2 * np.pi * ph)) * 0.5 + np.sin(2 * np.pi * ph) * 0.5
    x = bp(x, 400, 4000) + bp(x, 400, 4000) * 0.0
    if muffled: x = lp(x, 650, 4) * 1.8
    return fades(x * 0.5, 0.04, 0.3)
def splat():  # landing in the hopper / on the pile
    d = 0.5; t = t_(d)
    x = lp(noise(d), 1200) * env(d, 0.002, 0.06) * 1.2 + bp(noise(d), 200, 900) * env(d, 0.001, 0.1)
    for k in range(5): add(x, np.sin(2 * np.pi * rng.uniform(250, 600) * t_(0.05) * (1 + 2 * t_(0.05))) * np.exp(-t_(0.05) / 0.02) * 0.2, rng.uniform(0.02, 0.25))
    return norm(x, 0.8)
def squish():  # garbage under a body: a wet squelch, bubbles, a plastic bag crinkle
    d = 0.6; t = t_(d); w = np.sin(np.pi * np.clip(t / 0.45, 0, 1)) ** 1.5
    x = bp(noise(d), 250, 1400) * w * (0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)) + bp(noise(d), 2500, 7000) * w * 0.15
    for b in rng.uniform(0.02, 0.4, 7): add(x, np.sin(2 * np.pi * rng.uniform(300, 750) * t_(0.04) * (1 + 3 * t_(0.04))) * np.exp(-t_(0.04) / 0.012) * 0.35, b)
    return norm(x, 0.7)
def swell(d=1.6):  # a soft rising air under the hug
    t = t_(d); return norm(hp(noise(d), 2500) * (t / d) ** 3 + bp(noise(d), 400, 1200) * (t / d) ** 4 * 0.5, 0.4)
def page():  # paper: a swish and a soft flap
    d = 0.42; t = t_(d); sh = np.sin(np.pi * np.clip(t / 0.32, 0, 1)) ** 1.5
    x = bp(noise(d), 1500, 7500) * sh * 0.5 + bp(noise(d), 300, 1500) * sh * 0.4
    for s in rng.uniform(0.03, 0.3, 9): add(x, bp(noise(0.008), 2500, 9000) * env(0.008, 0.0002, 0.0015) * rng.uniform(0.3, 1), s)
    add(x, lp(noise(0.08), 500) * env(0.08, 0.002, 0.02) * 0.9, 0.3)
    return norm(x, 0.6)
def scratch():  # Mia's pen: quick strokes of a ballpoint on paper
    x = np.zeros(int(0.6 * SR))
    for s, d in ((0.0, 0.09), (0.12, 0.17), (0.33, 0.12)):
        t = t_(d); fm = 1 + 0.4 * np.sin(2 * np.pi * 37 * t)
        add(x, bp(noise(d), 2000, 7000) * (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 90 * fm * t))) * np.sin(np.pi * t / d) ** 0.6, s)
    return norm(x, 0.5)
def whip():  # the loop whip: the air rush and a soft low boom under it
    d = 1.2; t = t_(d); w = fit(wav('whoosh_1'), len(t))
    b = np.sin(np.cumsum(2 * np.pi * (50 * np.exp(-t / 0.8) + 30) / SR)) * env(d, 0.004, 0.4) * 0.6
    return norm(w + b, 0.7)

# ================================================================== beds (with a duration)
def birds(d, rate=1.5):
    x = np.zeros(int(d * SR)); b = [wav(f'bird_{i}') for i in range(3)]
    for s in np.arange(rng.uniform(0.1, 0.8), d - 0.5, rate * rng.uniform(0.8, 1.2)): add(x, b[int(rng.integers(3))] * rng.uniform(0.3, 0.7), s)
    return x
def room(d): return lp(noise(d), 180, 2) * 0.05 + np.sin(2 * np.pi * 60 * t_(d)) * 0.004
def amb(kind, d):
    if kind == 'day': x = rms_to(loop(wav('amb_suburb'), d), -32) + birds(d, 2.2) * 0.2
    elif kind == 'rich': x = rms_to(loop(wav('amb_suburb'), d), -36) + birds(d, 0.9) * 0.35       # quieter street, more birds
    elif kind == 'night': x = rms_to(loop(wav('amb_night'), d), -30)
    elif kind == 'dawn': x = rms_to(loop(wav('amb_night'), d), -36) + birds(d, 2.5) * 0.15
    elif kind == 'room_day': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_suburb'), d), 900), -40)
    elif kind == 'room_night': x = rms_to(room(d), -44) + rms_to(lp(loop(wav('amb_night'), d), 900), -37)
    elif kind == 'hosp':  # the hospital: air handling and a fluorescent hum
        tt = t_(d); x = rms_to(lp(noise(d), 420, 2), -40) + rms_to(np.sin(2 * np.pi * 120 * tt) + 0.3 * np.sin(2 * np.pi * 240 * tt), -50)
    else: x = np.zeros(int(d * SR))
    return fades(x, 0.03, 0.05)

# ================================================================== place the cues
# GAIN: level of each cue (x the event's own 'g'); BED: cues on the ducked bus. Ids are the acts' and sound.js's.
ONE = {
    'step': lambda e: step(e.get('s', 'grass'), e.get('run')), 'boots': lambda e: boots(), 'stampede': lambda e: stampede(e.get('dur', 1.5)),
    'shoe_squeak': lambda e: shoe_squeak(), 'splash': lambda e: norm(bp(noise(0.5), 300, 5000) * env(0.5, 0.003, 0.08), 0.6),
    'cheer': lambda e: cheer(), 'murmur': lambda e: murmur(e.get('dur', 1.5), e.get('kind')),
    'gate': lambda e: grind(), 'gate_creak': lambda e: grind(), 'boom': lambda e: gate_shut(), 'creak': lambda e: flap(),
    'car_engine': lambda e: car_engine(e.get('d', 1.5)), 'truck_engine': lambda e: truck_engine(e.get('d', 1.8)), 'rumble': lambda e: truck_rev(),
    'truck': lambda e: truck_engine(e.get('dur', 3)), 'car_door': lambda e: car_door(), 'brake_squeak': lambda e: brake_squeak(),
    'gravel_slide': lambda e: gravel_slide(), 'metal_clunk': lambda e: clunk(), 'clunk': lambda e: clunk(), 'shove': lambda e: shove(), 'lift': lambda e: lift(),
    'sprinkler': lambda e: sprinkler(e.get('d', 1.0)), 'swing_creak': lambda e: creak(e.get('d', 0.9)),
    'straw_pop': lambda e: straw_pop(), 'slurp': lambda e: slurp(), 'box_drop': lambda e: box_drop(), 'door_click': lambda e: door_click(),
    'monitor_beep': lambda e: monitor_beep(), 'curtain_swish': lambda e: norm(wav('cloth_0'), 0.6),
    'steth': lambda e: steth(), 'heartbeat': lambda e: heartbeat(e.get('dur', 1.0)),
    'door_open': lambda e: norm(wav('door_open_0'), 0.7), 'door_close': lambda e: norm(wav('door_close_0'), 0.8),
    'glass': lambda e: glass(), 'knock_glass': lambda e: knock_glass(), 'hit': lambda e: hit(), 'alarm': lambda e: relay(),
    'siren': lambda e: siren(e.get('dur', 2), e.get('muffled')), 'splat': lambda e: splat(), 'squish': lambda e: squish(),
    'bodyfall': lambda e: norm(wav('bodyfall_0'), 0.9), 'swell': lambda e: swell(), 'page': lambda e: page(), 'scratch': lambda e: scratch(),
    'whoosh': lambda e: whip(), 'amb': lambda e: amb(e['kind'], e['dur']),
}
GAIN = {'step': 0.28, 'boots': 0.3, 'stampede': 0.35, 'shoe_squeak': 0.15, 'splash': 0.2, 'cheer': 0.5, 'murmur': 1.0,
        'gate': 0.3, 'gate_creak': 0.3, 'boom': 0.32, 'creak': 0.22, 'car_engine': 0.32, 'truck_engine': 0.42, 'rumble': 0.3, 'truck': 0.17,
        'car_door': 0.22, 'brake_squeak': 0.18, 'gravel_slide': 0.3, 'metal_clunk': 0.28, 'clunk': 0.3, 'shove': 0.28, 'lift': 0.25,
        'sprinkler': 0.22, 'swing_creak': 0.2, 'straw_pop': 0.25, 'slurp': 0.3, 'box_drop': 0.28, 'door_click': 0.22, 'monitor_beep': 0.15,
        'curtain_swish': 0.25, 'steth': 0.35, 'heartbeat': 0.5, 'door_open': 0.25, 'door_close': 0.28, 'glass': 0.3, 'knock_glass': 0.18,
        'hit': 0.2, 'alarm': 0.25, 'siren': 0.1, 'splat': 0.35, 'squish': 0.32, 'bodyfall': 0.35, 'swell': 0.25, 'page': 0.3,
        'scratch': 0.3, 'whoosh': 0.35, 'amb': 1.0}
BED = {'amb', 'murmur', 'stampede', 'truck', 'siren', 'cheer', 'sprinkler'}
fx = np.zeros(N); bed = np.zeros(N); miss = set()
for e in ev['events']:
    i = e['id']
    if i == 'mus': continue
    if i not in ONE: miss.add(i); continue
    add(bed if i in BED else fx, ONE[i](e) * GAIN[i] * e.get('g', 1), e['t'])
if miss: print('unknown cues (skipped):', sorted(miss))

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
music = np.concatenate(parts)
music = music[:N]
tau = np.arange(N) / SR; u = track_time(tau)
def bass_layer():
    k = np.floor((u - PH0) / BEAT).astype(int); k = np.maximum(k, 0)
    ch = (k // 2) % 8; root = np.array(ROOTS)[ch]
    f = 440 * 2 ** ((root + TUNE) / 12) / 8; f = np.where(f < 52, f * 2, f)          # B1 ~60 Hz, D2 ~71 Hz, G2 ~95 Hz
    ph = np.cumsum(f / SR) * 2 * np.pi
    x = np.sin(ph) + 0.55 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    pos = np.mod(u - PH0, BEAT); acc = np.where(k % 2 == 0, 1.0, 0.8)             # a pulse on every beat, the chord's first beat harder
    e = np.minimum(1, pos / 0.008) * (0.55 + 0.45 * np.exp(-pos / 0.18)) * np.minimum(1, (BEAT - pos) / 0.03) * acc
    x = np.tanh(2.2 * x * e) ; x = lp(x, 420, 4)
    return x
bass = bass_layer()
music *= 1.0 / rms(music[:int(LB * SR)])                    # unit RMS; the arc + the level below set it
bass *= 0.75 / rms(bass)                                     # the heavy layer: about 2.5 dB under the track's RMS, all low end
dark = lp(music, 900, 2) * 1.3                               # the twist / "They can't." colour

# the arc: per-state target (music dB, bass on, dark mix) and the ramp into it (s)
STATES = {'bed': (0, 0, 0, 0.5), 'bass': (1, 1, 0, BEAT), 'drop': (-3, 0, 0.75, 0.12), 'still': (-24, 0, 1, 0.25),
          'run': (1, 1, 0, 0.08), 'home': (0, 0, 0, 0.8), 'out': (-7, 0, 0.3, 1.5)}
cues = sorted([e for e in ev['events'] if e['id'] == 'mus'], key=lambda e: e['t']) or [{'t': 0, 'st': 'bed'}]
def curve(idx):
    y = np.zeros(N); cur = STATES[cues[0]['st']][idx]; y[:] = cur
    for c in cues:
        tgt = STATES[c['st']][idx]; ramp = STATES[c['st']][3]; a = int(c['t'] * SR); b = min(N, a + max(1, int(ramp * SR)))
        if c['st'] == 'bass' and idx == 1:               # the bass waits for the next downbeat of a chord, then fades in over one beat
            kk = np.ceil((track_time(np.array([c['t']]))[0] - PH0) / (2 * BEAT)); a = int((c['t'] + (PH0 + kk * 2 * BEAT - track_time(np.array([c['t']]))[0])) * SR); b = min(N, a + int(ramp * SR))
        y[a:b] = np.linspace(y[a - 1] if a > 0 else cur, tgt, b - a); y[b:] = tgt
    return y
mdb, bon, dmix = curve(0), curve(1), curve(2)
mg = 10 ** (mdb / 20)
END = int(TOTAL * SR); seam = END - int(0.3 * SR); fo = int(2.5 * SR)       # the music reaches silence 0.3 s before the loop seam
tail = np.ones(N); tail[seam - fo:seam] = np.linspace(1, 0, fo) ** 2; tail[seam:] = 0
musbus = ((1 - dmix) * music + dmix * dark) * mg * tail + bass * bon * mg * tail

# ================================================================== narration, ducking, levels
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(v, np.int16).astype(np.float64) / 32768
voice = fit(voice, N)
venv = lp(np.abs(voice), 6)
vk = np.clip(venv / (np.percentile(venv, 95) + 1e-6), 0, 1)
voiced = venv > np.percentile(venv, 95) * 0.25                 # frames where he is talking
duck_m = 1 - 0.3 * vk                                         # about -3 dB under words, the bed never drops out
band = lambda x: bp(x, 300, 3000, 2)
# the music level: 7.5 dB under the voice (0.3-3 kHz, over voiced frames in the 'bed' state; REFERENCE_V2 §7: -6 to -9 dB)
ref = voiced & (bon < 0.01) & (mdb > -0.5) & (np.arange(N) < seam - fo)
VB = rms(band(voice)[ref]); MB = rms(band(musbus * duck_m)[ref])
MUS_DB = float(os.environ.get('MUS_DB', -7.5))
musbus *= VB / MB * 10 ** (MUS_DB / 20)
fx = np.tanh(fx * 1.5) / 1.5
mix = voice + fx * (1 - 0.25 * vk) + bed * (1 - 0.4 * vk) + musbus * duck_m
mix[END:] = 0; mix = mix[:END]
for k_, x_ in (('voice', voice), ('music', musbus * duck_m), ('fx', fx), ('bed', bed)): globals()['S_' + k_] = x_[:END]

# per-state music level under the voice (0.3-3 kHz, voiced frames)
vb, mb = band(S_voice), band(S_music); vo = voiced[:END]
print('music under voice, dB (0.3-3 kHz, voiced frames):')
for i, c in enumerate(cues):
    a = int(c['t'] * SR); b = int(cues[i + 1]['t'] * SR) if i + 1 < len(cues) else END
    m_ = vo[a:b]
    if m_.sum() > SR * 0.3: print(f"  {c['st']:6s} {c['t']:6.2f}-{b / SR:6.2f}  {20 * np.log10(rms(mb[a:b][m_]) / rms(vb[a:b][m_])):6.1f}")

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
    subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', tmp, '-af', f'volume={gain:.2f}dB,alimiter=limit=0.79:attack=0.5:release=60:level=0:asc=1',
                    '-ar', str(SR), '-c:a', 'pcm_s16le', OUT], check=True)
    I, TP, SP, LRA = measure(OUT)
    if abs(I - TARGET) <= 0.05: break
    gain += TARGET - I
os.remove(tmp)
print(f'loudness {I} LUFS (target {TARGET}), true peak {TP} dBTP, sample peak {SP} dBFS, LRA {LRA} LU')
if os.environ.get('STEMS'):
    d_ = os.environ['STEMS']; os.makedirs(d_, exist_ok=True)
    for k_ in ('voice', 'music', 'fx', 'bed'): sf.write(f'{d_}/{k_}.wav', globals()['S_' + k_].astype(np.float32), SR)
print('mix ok', round(TOTAL, 2), 's ->', OUT)
