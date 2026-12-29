# Sound design + music, mixed with the narration. (s24 "Get To The Bank": its block (the Ram's hoof THUNDER, one drum hit per hoof
# plant read off the rig (build/hooves24.json, src/snd24_hooves.js), the door BOOM gong, the gate bleat-roar, the earbud leak (the
# user's track band-passed), the awning THWUMP, the skid + sparks, sniff + snort; the USER'S TRACK music/user_bg.wav gated in windows,
# no procedural music) is the last before "# the engine's cut thump"; web/story/cues.js places it; s24_finish() in the mix gates the
# music and the pure silences. Before it: s23 "Never Look Back": its block (the Parrot's dives + screeches, the talon
# CLANGs + sparks on the drain covers, the covers clanking / sliding, the worm (rise, mouth, lunge, snap, drone), the net, the low RUMBLE
# under every street bed, the copied voices' squawk tails; the USER'S TRACK music/user_bg.wav gated in windows, no procedural music) is
# the last before "# the engine's cut thump"; web/story/cues.js places it; s23_finish() in the mix gates the music and the pure
# silences. Before it: s22 "We Sleep Standing Up": its block (the Long Man's steps read off the rig,
# the boards + straps, the taps, the SMASH + the CRASH, the grab / yank / squeeze / release, the flight wind, the awning BOING, the
# scratch, the bonfire; the USER'S TRACK music/user_bg.wav gated in windows, no procedural music) is the last before "# the engine's
# cut thump"; web/story/cues.js places it; s22_finish() in the mix gates the music and the pure silence. Before it: s21 "Never Stop Pushing": its block (the Leaners' constant stone creak bed until
# the BONK, the notch BOOMs on the spoken word with the pebble rain, the stone pieces, the pole splits + CRACK CRACK CRACK + the chain,
# the fall, the BONK + 0.8 s of total silence, the hands lacing; the USER'S TRACK music/user_bg.wav gated in windows, no procedural
# music) is the last before "# the engine's cut thump"; web/story/cues.js places it; s21_finish() in the mix gates the music, the
# rise and the silence and adds the megaphone / echo layers. Before it: s20 "I Was Too Big For The Door": its block (the Stompers'
# footstep BOOMs on the camera shake, the Old Door, the four flashes, the role powers, the GROW, the original procedural music20,
# the silences, the black); s20_finish() is a no-op without its 'door20' event.
# Before it: s19 "Never Sit Down": its block (the chair tracker's SCRAPE beds, GULP, the Big
# Chair, the original procedural music19, the silences, the end SCRAPE over black) is the last before "fx = np.zeros"; web/story/cues.js
# places it; s19_finish() in the mix renders the music + the scrape beds and gates the silences. Before it: s18 "Don't Move When The Music Stops": its block (the jingle, the silences, SHHK-PLONK)
# is the last before "fx = np.zeros", web/story/cues.js places it; s18_finish() in the mix gates the beds. Before it: s17 "Silent After Dark":
# web/story/cues.js
# places it. Before it: s15 "Never Stop Running":
# web/story/cues.js places it. Earlier history: s11 "Rainy Mia", forked from s8: the s11 cues (cry-cloud rain, thunder, the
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

# ---------------- s15: "Never Stop Running" (the running town, the wheeled houses, the red cloud, the whistle, STOP!) ----------------
# Owner: the sound part. All synthesized (plus the shared CC0 library in sfx/: step_*, wood_knock_*, cloth_*, whoosh_*, bodyfall,
# amb_night, bird_*). Placed by web/story/cues.js: the town bed 'run15' is read off the screen and the motion model (20 Hz
# envelopes), every object cue on a WORD of the voice, gated on its source being in frame.
# THE ONE IDEA: the "thunder" is the town's own feet. _feet() makes ONE texture (a Poisson carpet of running feet on a dirt road,
# its rate and weight following the town's speed); the thunder is THE SAME impulse train through a long low smear (lowpassed,
# rolling): run15 plays both from the same train, the cloud's inside (kind 'in') only the thunder, echo15 its last roll.
def _envi(e, col, n):  # a run15 envelope column (20 Hz samples, starting e['lead'] s into the piece) at audio rate
    E_ = np.asarray(e.get('env') or [[0] * 6], float); hz = e.get('hz', 20); ts = e.get('lead', 0.0) + np.arange(len(E_)) / hz
    return lp(np.interp(np.arange(n) / SR, ts, E_[:, col]), 12, 1)   # smoothed (a lens change is a 30-50 ms move, not a click)
def _ptrain(n, rate, seed_amp=(0.25, 1.0)):  # Poisson impulses with a time-varying rate (per second): thinning of a cumulative intensity
    lam = np.cumsum(np.maximum(rate, 0) / SR); tot = lam[-1] if len(lam) else 0
    x = np.zeros(n)
    if tot < 1: return x
    pos = np.cumsum(rng.exponential(1.0, int(tot * 1.3) + 10)); pos = pos[pos < tot]
    idx = np.clip(np.searchsorted(lam, pos), 0, n - 1)
    np.add.at(x, idx, rng.uniform(*seed_amp, len(idx)) ** 2)
    return x
def _fkern(kind):  # one foot strike on the dirt road
    d = 0.12; t = t_(d)
    if kind == 'crunch':   # grit and dry earth: a bright crunchy burst
        lo = rng.uniform(500, 900); x = bp(noise(d), lo, lo * rng.uniform(5, 8)) * np.exp(-t / rng.uniform(0.012, 0.024))
        x += bp(noise(d), 2500, 7000) * np.exp(-np.maximum(0, t - 0.008) / 0.012) * (t > 0.008) * 0.35
    else:                  # the body of the step: a soft low thump
        f = rng.uniform(70, 105); x = np.sin(2 * np.pi * f * t * (1 - 0.6 * t)) * np.exp(-t / 0.028) + lp(noise(d), 260) * np.exp(-t / 0.02) * 1.5
    return x * np.minimum(1, t / 0.0015)
_FK = None
def _feet(n, v, dens=1.0):
    # the town's feet over n samples, v = speed / V_RUN (audio-rate array). Returns (close crunch layer, low body layer, the
    # impulse train) - the thunder is made from the same train. ~40 runners at ~2.9 steps/s each at full speed; on the hill
    # (v ~ 0.3) fewer, slower and heavier steps; at v = 0 nothing.
    global _FK
    if _FK is None: _FK = ([_fkern('crunch') for _ in range(5)], [_fkern('body') for _ in range(4)])
    vv = np.clip(v, 0, 1.3); rate = 115 * dens * np.where(vv > 0.03, vv ** 0.65, 0)
    tr = _ptrain(n, rate); amp = 0.55 + 0.45 * np.clip(vv, 0, 1)
    crunch = np.zeros(n); body = np.zeros(n)
    parts = rng.integers(0, 5, n)
    for k, kk in enumerate(_FK[0]): crunch += fftconvolve(tr * (parts == k), kk)[:n]
    for k, kk in enumerate(_FK[1]): body += fftconvolve(tr * (parts % 4 == k), kk)[:n]
    heavy = np.clip(1.0 - vv, 0, 0.7)                         # uphill: the weight of the step comes up, the crunch goes down
    return crunch * amp * (1 - 0.5 * heavy), body * amp * (1 + 1.2 * heavy), tr
_TK = None
def _thunder_of(tr, n, inside=False):
    # THE THUNDER = the same impulse train through a long low smear: each step becomes a soft 0.5 s rumble grain; 40 runners
    # of them pile into one rolling roar, its flutter the crowd's own unevenness. + slow 'rolls' (the hills throwing it back)
    global _TK
    if _TK is None:
        d = 0.6; t = t_(d); _TK = lp(noise(d), 120, 4) * np.minimum(1, t / 0.04) * np.exp(-t / 0.22)
    x = fftconvolve(tr, _TK)[:n]
    x = lp(x, 220 if inside else 160, 4) + bp(x, 160, 420) * (0.35 if inside else 0.2)
    roll = slow((n + 0.5) / SR, 0.45, 0.55, 1.0) ** 1.6
    return x * roll
def _breaths(n, k, f0=1.3, lo=600, hi=2300):  # crowd panting: k runners, in/out breaths at their own running rhythm
    x = np.zeros(n); d = n / SR
    for _ in range(k):
        p = 1 / rng.uniform(f0 * 0.85, f0 * 1.2); s = rng.uniform(0, p); a = rng.uniform(0.4, 1.0); c = rng.uniform(lo, hi)
        while s < d:
            for j, (L, g) in enumerate(((0.15, 0.7), (0.2, 1.0))):    # "hh" in, "hah" out
                tt = t_(L); b = bp(noise(L), c * (0.8 if j == 0 else 1.0), c * 1.9) * np.sin(np.pi * tt / L) ** 1.5 * g * a
                add(x, b, s + j * p * 0.48)
            s += p * rng.uniform(0.95, 1.05)
    return x
def _wheels(n, v, wl):  # the wooden wheels: rolling rumble with the plank-joint bumps, gravel under the rims, the axles creaking
    d = (n + 0.5) / SR; t = np.arange(n) / SR; vv = np.clip(v, 0, 1.3)
    rot = np.cumsum(vv * 5.5 / (2 * np.pi * 0.85) / SR)                  # wheel turns (r 0.85 u, 5.5 u/s)
    bumps = (np.sin(2 * np.pi * rot * 8) > 0.82) * 1.0                   # 8 felloe joints per turn
    roll = lp(noise(d), 240, 2) * (0.6 + 0.4 * lp(bumps, 40, 1) * 2) * 2.5
    grit = fftconvolve(_ptrain(n, 70 * vv), _fkern('crunch'))[:n] * 0.45
    x = roll + grit
    s = 0.2; turns = np.interp(np.arange(0, d, 0.05), t, rot) if n else []
    k_prev = 0
    for k, tt in enumerate(np.arange(0, d, 0.05)):                        # an axle creak about once a turn (2 houses out of step)
        r = turns[k] if len(turns) else 0
        if r - k_prev >= rng.uniform(0.6, 1.2) and vv[min(n - 1, int(tt * SR))] > 0.08:
            k_prev = r; add(x, bcreak(rng.uniform(0.25, 0.45), rng.uniform(220, 380), rng.uniform(900, 1500), (10, 16)) * rng.uniform(0.25, 0.55), tt)
            if rng.random() < 0.3: add(x, _knock(rng.uniform(0.6, 0.85), 1800) * 0.25, tt + rng.uniform(0.05, 0.2))   # the house rattling on its frame
    return x[:n] * np.clip(wl, 0, 1) * np.clip(vv, 0, 1) ** 0.7
def _roar(n, cl, inside=False):  # the cloud itself: a deep slow roar, a dust hiss at its face, the wind it pushes
    d = (n + 0.5) / SR
    x = lp(noise(d), 90, 4) * slow(d, 0.25, 0.5, 1.0) * 3.0 + bp(noise(d), 120, 420) * slow(d, 0.35, 0.3, 1.0) * 0.6
    x += bp(noise(d), 2500, 7500) * slow(d, 0.6, 0.2, 0.8) * (0.06 if inside else 0.1)
    x += wind(d, 0.8, 0.15, 0.3) * (0.35 if inside else 0.5)
    return x * np.clip(cl, 0, 1)
def _near_runners(n, v, k=3):  # the two or three runners nearest the lens: distinct steps in their own rhythm (slower, heavier uphill)
    d = n / SR; x = np.zeros(n + SR)
    for r in range(k):
        per0 = rng.uniform(0.33, 0.38); s = rng.uniform(0, per0); g = (1.0, 0.7, 0.5)[r]
        while s < d:
            vv = v[min(n - 1, int(s * SR))]
            if vv > 0.05:
                add(x, (_fkern('crunch') * 1.2 + _fkern('body') * (0.8 + 0.9 * (1 - min(vv, 1.0)))) * g * rng.uniform(0.75, 1.0), s)
                s += per0 / max(0.45, min(1.2, vv)) ** 0.5 * rng.uniform(0.96, 1.04)
            else: s += 0.1
    return x[:n]
def run15(e):
    # THE TOWN BED. kinds: out (by day; the hill), night, flash (the flashbacks: hushed, low-passed), storm (the memory of the real
    # storm: the feet + the storm wind), mem (line 38: the feet close, no thunder: the truth), in (INSIDE THE CLOUD: only the
    # thunder from up the hill, the murk's roar)
    kind = e.get('kind', 'out'); d = max(0.2, e.get('dur', 2.0)); n = int(d * SR)
    v, lv, th, cl, wl, pp = (_envi(e, c, n) for c in range(6))
    crunch, body, tr = _feet(n, v, 0.7 if kind == 'mem' else 1.0)
    close = crunch + body * 0.8
    thun = _thunder_of(tr, n, kind == 'in')
    if kind == 'in':   # inside: the rolls come in bigger waves (the thunder flickers), the same feet underneath
        tt = np.arange(n) / SR; wv = np.zeros(n); s0 = rng.uniform(0.3, 1.5)
        while s0 < d: w = rng.uniform(0.6, 1.2); wv += np.exp(-0.5 * ((tt - s0) / w) ** 2) * rng.uniform(0.5, 1.0); s0 += rng.uniform(2.5, 4.5)
        thun = thun * (0.6 + 0.9 * wv)
    x = np.zeros(n)
    near = np.clip(lv, 0, 1)
    if kind != 'in':
        x += rms_to(close, -27) * (0.25 + 0.75 * near)                 # the feet: always there (the town is all round), louder near
        x += rms_to(_near_runners(n, v), -31) * np.clip(np.maximum(pp, 0.45 * near), 0, 1)
        x += rms_to(_breaths(n, 7), -44) * np.clip(pp, 0, 1) * np.clip(v, 0, 1)
        x += rms_to(_wheels(n, v, 1.0), -30) * np.clip(wl, 0, 1)
    if kind not in ('mem',):
        x += rms_to(thun, -23 if kind == 'in' else -29) * np.clip(th, 0, 1)
    if kind in ('out', 'night', 'in'):
        x += rms_to(_roar(n, 1.0, kind == 'in'), -30 if kind == 'in' else -34) * np.clip(cl, 0, 1)
    if kind == 'storm': x += rms_to(wind(d, 1.0, 0.4, 0.5), -33)
    if kind == 'flash': x = lp(x, 2400) * 0.75
    if kind == 'night': x *= 0.85
    return fades(x, 0.15, 0.15)
def echo15(e):
    # after the town stops: the last roll of the "thunder" (the same feet texture, at full speed, far, thrown back by the hills),
    # dying in swells, CUT DEAD at the end (on "quiet"): 50 ms
    d = max(0.5, e.get('dur', 3.0)); n = int(d * SR); t = t_(d)
    _, _, tr = _feet(n, np.ones(n)); x = _thunder_of(tr, n)
    sw = 0.55 + 0.45 * np.cos(2 * np.pi * t / 1.35) ** 2
    x = _hall(lp(x, 140, 4), ((0.09, 0.5), (0.21, 0.4), (0.37, 0.3), (0.6, 0.2))) * sw * (1.0 - 0.5 * t / d)
    x = rms_to(x, -35) * np.minimum(1, t / 0.25); k = int(0.05 * SR); x[-k:] *= np.linspace(1, 0, k)
    return x
def whistle15(kind='teach'):
    # THE WHISTLE: two short, one long. The same three notes every time (line 10 Grandpa teaching, line 21 Daniel, line 22 the
    # answer from the murk: lower, far, breathier; line 27 a faint one buried under the running town). A finger whistle: a
    # near-pure tone with a scoop up into each note, a little vibrato on the long one, breath noise round the pitch.
    f = {'teach': 2150.0, 'dan': 2250.0, 'answer': 1900.0, 'buried': 2150.0}[kind]
    notes = ((0.0, 0.13, 1.0, 1.0), (0.23, 0.13, 1.0, 1.0), (0.47, 0.62, 0.89, 0.95))   # (start, length, pitch at the start, at the end)
    d = 1.25; x = np.zeros(int(d * SR) + SR)
    br = {'teach': 0.22, 'dan': 0.18, 'answer': 0.45, 'buried': 0.3}[kind]
    for s, L, p0, p1 in notes:
        tt = t_(L); u = tt / L; fr = f * (p0 + (p1 - p0) * u) * (1 - 0.05 * np.exp(-tt / 0.025)) * (1 + 0.009 * np.sin(2 * np.pi * 5.6 * tt) * (L > 0.3))
        ph = np.cumsum(2 * np.pi * fr / SR); a = np.minimum(1, tt / 0.012) * np.minimum(1, (L - tt) / 0.03)
        tone = np.sin(ph) + 0.06 * np.sin(2 * ph); b = bp(noise(L), f * p0 * 0.85, f * p0 * 1.2) * br * 4
        add(x, (tone + b) * a, s)
    x = x[:int(d * SR)]
    if kind == 'answer': x = _hall(lp(x, 2600), ((0.11, 0.55), (0.23, 0.45), (0.4, 0.35), (0.62, 0.25), (0.9, 0.15)))
    elif kind == 'buried': x = lp(x, 3000)
    else: x = space(x, 0.18, (31, 67))
    return norm(x, {'teach': 0.5, 'dan': 0.55, 'answer': 0.42, 'buried': 0.11}[kind])
def toe15():  # line 14: the toe of his shoe on the rock: a scuff, a dull knock of stone, his weight lurching
    d = 0.5; t = t_(d); x = bp(noise(d), 700, 4500) * np.exp(-t / 0.05) * 0.8
    add(x, ringb((190, 430, 780), 0.3, 0.05) * 0.7 * np.minimum(1, t_(0.3) / 0.002), 0.01)
    add(x, _thump(85, 0.3, 0.8), 0.0); add(x, bp(noise(0.25), 500, 3000) * env(0.25, 0.01, 0.08) * 0.4, 0.14)   # the stumble
    return norm(x, 0.8)
def land15(kind='hard'):  # a landing: hard (two feet onto the road in front of Dad) / soft (Mia onto the grassy slope)
    x = np.zeros(int(0.9 * SR))
    if kind == 'hard':
        add(x, _thump(65, 0.5, 1.2), 0.0); add(x, _thump(75, 0.4, 0.8), 0.03); add(x, lp(norm(wav('bodyfall_0'), 0.6), 2500) * 0.5, 0.0)
        add(x, fftconvolve(_ptrain(int(0.25 * SR), np.full(int(0.25 * SR), 140.0)), _fkern('crunch'))[:int(0.25 * SR)] * 0.5, 0.01)   # grit kicked up
        add(x, norm(wav('cloth_2'), 0.25), 0.02)
    else:
        add(x, lp(norm(wav('bodyfall_0'), 0.7), 1400), 0.0); add(x, norm(wav('cloth_0'), 0.3)[:int(0.5 * SR)], 0.02)
        add(x, bp(noise(0.4), 600, 4000) * env(0.4, 0.01, 0.1) * 0.25, 0.03)   # grass
    return norm(x, 0.8)
def tumble15(d=1.5):  # line 15: Mia rolling down the hill: body thuds getting quicker and smaller, cloth, grass swishing, the slope
    d = max(0.6, d); x = np.zeros(int(d * SR) + SR); s = 0.0; k = 0
    while s < d - 0.15:
        a = 0.9 * np.exp(-s / (d * 0.9)); add(x, _thump(rng.uniform(70, 110), 0.3, a), s)
        add(x, bp(noise(0.25), 500, 4200) * env(0.25, 0.01, 0.07) * a * 0.5, s + 0.02)
        if k % 2 == 0: add(x, norm(wav('cloth_0'), 0.35 * a)[:int(0.4 * SR)], s)
        s += rng.uniform(0.22, 0.34) * (1 - 0.25 * s / d); k += 1
    x = x[:int(d * SR)]; x += bp(noise(d), 800, 5000) * slow(d, 3.0, 0.1, 0.5) * 0.12   # the grass
    return norm(fades(x, 0.01, 0.2), 0.75)
def dust15(kind='swallow'):
    # gust: "the cloud takes you": a dust roll sweeping over the road, grit in it. swallow: the cloud closing over someone: the
    # roar swells, then everything is low-passed shut (the dust swallows the sound)
    d = 1.6 if kind == 'gust' else 1.4; t = t_(d); u = t / d
    x = lp(noise(d), 400, 2) * 2.0 + bp(noise(d), 400, 2400) * 0.6 + bp(noise(d), 2500, 7000) * 0.2
    if kind == 'gust': a = np.sin(np.pi * np.clip(u, 0, 1)) ** 1.5
    else:
        a = np.minimum(1, u / 0.45) ** 2 * np.where(u < 0.55, 1, np.exp(-(u - 0.55) / 0.22))
        k = np.clip((u - 0.35) / 0.35, 0, 1); k = k * k * (3 - 2 * k)     # the dust shuts: bright -> muffled
        x = lp(x, 6000) * (1 - k) + lp(x, 450) * k * 1.4
    return norm(fades(x * a, 0.02, 0.1), 0.7)
def screams15(kind='near'):
    # the town screaming (line 19: the tail looking back as he runs in; line 28: far, remembered): 9 voices (women, men, kids),
    # "aaah" glides rising then falling, staggered, out of breath
    d = 1.6; n = int(d * SR); x = np.zeros(n + SR)
    for k in range(9):
        L = rng.uniform(0.55, 1.1); s = rng.uniform(0, 0.4); tt = t_(L); u = tt / L
        f0b = rng.choice([150, 190, 260, 300, 340, 420]) * rng.uniform(0.95, 1.08)
        f0 = f0b * (1 + 0.45 * np.sin(np.pi * np.clip(u * 1.3, 0, 1)) - 0.15 * u)
        src_ = _glottal(f0, L, 0.35, 0.1)
        v = _formants(src_, (900 if f0b > 200 else 750, 1350 if f0b > 200 else 1150, 2900), 0.2) * np.sin(np.pi * u) ** 0.7
        add(x, v * rng.uniform(0.5, 1.0), s)
    x = x[:n]
    x = lp(x, 4200) if kind == 'near' else _hall(lp(x, 2000), ((0.12, 0.5), (0.27, 0.35), (0.45, 0.25)))
    return norm(fades(x, 0.02, 0.25), 0.55 if kind == 'near' else 0.35)
def grunt15(kind='men'):  # the pushers heaving (men: two or three low "hnnh"s; kid: Daniel hitching Mia up)
    x = np.zeros(int(0.9 * SR))
    for k in range(3 if kind == 'men' else 1):
        L = rng.uniform(0.28, 0.42); tt = t_(L); f0 = (rng.uniform(95, 125) if kind == 'men' else 240) * (1 - 0.15 * tt / L)
        g = _formants(_glottal(f0, L, 0.6, 0.4), (480, 1050, 2500), 0.25) * np.sin(np.pi * tt / L) ** 0.6
        g += bp(noise(L), 400, 2000) * np.sin(np.pi * tt / L) * 0.15
        add(x, g * rng.uniform(0.6, 1.0), rng.uniform(0, 0.25) if k else 0)
    return norm(lp(x, 3500), 0.5)
def wcreak15(d=1.4):  # a long heavy creak of the axles and the house frames (the pushers heave, the hill)
    x = bcreak(d, 160, 850, (8, 13)) * 0.8 + bcreak(d, 300, 1300, (12, 18)) * 0.4
    add(x, _knock(0.7, 1500) * 0.35, 0.02); add(x, _knock(0.62, 1200) * 0.25, d * 0.6)
    return norm(fades(x, 0.05, 0.2), 0.6)
def groan15():
    # line 34: the wheels groan to a stop: the axles' stick-slip slowing down and dropping in pitch over 1.6 s, the houses
    # settling on their frames: a last wooden clunk ~0.95 s in (on "stopped"), a creak of the frames after
    d = 2.6; t = t_(d); x = np.zeros(int(d * SR))
    for lo, hi, g in ((180, 900, 1.0), (260, 1300, 0.55)):
        T = t_(1.6); r = 26 * (1 - T / 1.6) ** 1.4 + 3; ph = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.6 + 0.4 * rng.random(len(T)))
        y = bp(ph, lo, hi, 2) * (1 - T / 1.6) + bp(ph, lo * 0.65, hi * 0.6, 2) * (T / 1.6) * 1.3   # the pitch drops as it slows
        add(x, (y + bp(ph, hi * 1.6, hi * 2.4, 2) * 0.3) * g, 0.0)
    add(x, _thump(60, 0.5, 1.0), 0.95); add(x, _knock(0.62, 1400) * 0.7, 0.95); add(x, _knock(0.7, 1600) * 0.45, 1.05)
    add(x, bcreak(0.7, 300, 1200, (6, 9)) * 0.3, 1.35)
    return norm(fades(x, 0.05, 0.3), 0.7)
def taps15(d=3.0, kind='limp'):
    # Grandpa's limp: a stick tap, the good foot, the bad foot dragged (a scuff), ~1.05 s a cycle. limp: in the murk (soft dirt,
    # a little space); walk: up the grassy road in the sun (softer, a bit quicker)
    d = max(0.4, d); x = np.zeros(int(d * SR) + SR); per = 1.05 if kind == 'limp' else 0.9; s = rng.uniform(0.0, 0.3)
    while s < d:
        add(x, _knock(rng.uniform(1.35, 1.6), 3800) * 0.55 + 0, s)                                          # the stick
        add(x, step('grass', 0.5, False), s + per * 0.3)                                                     # the good foot
        add(x, bp(noise(0.3), 400, 2600) * env(0.3, 0.04, 0.12) * 0.35, s + per * 0.62)                     # the dragged foot
        s += per * rng.uniform(0.96, 1.04)
    x = x[:int(d * SR)]
    x = space(lp(x, 3500), 0.3, (43, 89, 140)) if kind == 'limp' else lp(x, 5000) * 0.8
    return fades(norm(x, 0.6), 0.02, 0.1)
def rungs15():  # line 32: up A3's back ladder: five rungs (a shoe knock each), the ladder creaking under him
    x = np.zeros(int(1.6 * SR))
    for k, s in enumerate(np.linspace(0.0, 1.25, 5)): add(x, _knock(rng.uniform(0.85, 1.0), 2600) * 0.7, s); add(x, step('wood', 0.35, False), s + 0.04)
    add(x, bcreak(1.3, 350, 1500, (10, 16)) * 0.25, 0.1)
    return norm(x, 0.6)
def roof15():
    # line 32 "ran across the roofs": quick steps on A3's ridge (shingles rattling), the leap (a whoosh), the landing on A2's roof
    # (a hollow thump), quick steps on to the front; times match the staging (sl15 roofRun: run 0-0.85 s, leap 0.85-1.3 s)
    x = np.zeros(int(2.1 * SR))
    for s in np.arange(0.0, 0.8, 0.2): add(x, _mx(step('wood', 0.6, True), bp(noise(0.12), 1500, 6000) * env(0.12, 0.002, 0.03) * 0.15), s)
    add(x, norm(wav('whoosh_2'), 0.35), 0.82)
    add(x, _thump(70, 0.5, 0.9), 1.3); add(x, step('wood', 1.0, True), 1.3); add(x, _knock(0.75, 1800) * 0.4, 1.31)
    for s in np.arange(1.52, 1.95, 0.19): add(x, step('wood', 0.55, True), s)
    return norm(x, 0.7)
def knee15(kind='crack'):
    # crack: line 9, Grandpa's knee giving out: a small dry pop, his breath "uh", the stick scraping. kneel: line 40, Dad falling
    # to his knees on the grass: two dull thumps, the cloth
    x = np.zeros(int(0.9 * SR))
    if kind == 'crack':
        add(x, bp(noise(0.03), 1200, 6000) * env(0.03, 0.0005, 0.004) * 1.2, 0.0); add(x, ringb((900, 1700), 0.08, 0.01) * 0.25, 0.0)
        L = 0.3; tt = t_(L); add(x, _formants(_glottal(130 * (1 - 0.2 * tt / L), L, 0.7, 0.4), (600, 1100, 2500)) * np.sin(np.pi * tt / L) * 0.25, 0.05)
        add(x, bp(noise(0.35), 500, 3000) * env(0.35, 0.02, 0.1) * 0.3, 0.12)
    else:
        add(x, _thump(70, 0.35, 0.9), 0.0); add(x, _thump(64, 0.35, 0.8), 0.13); add(x, norm(wav('cloth_0'), 0.4)[:int(0.6 * SR)], 0.0)
    return norm(x, 0.6)
def throw15():  # line 12: the baker's throw: a grunt of effort and the loaf whooshing off into the dark
    x = np.zeros(int(0.9 * SR)); add(x, grunt15('men')[:int(0.4 * SR)] * 0.5, 0.0); add(x, pitch(norm(wav('whoosh_1'), 0.7), 1.25), 0.06)
    return norm(x, 0.6)
def boot15():  # line 8 (S16, the low lens on Dad's boots): one heavy bootfall on the dirt + the push bar creaking in his hands
    x = np.zeros(int(1.0 * SR)); add(x, pitch(stone_step(), 0.8) * 0.9 + 0, 0.0); add(x, _thump(70, 0.4, 0.8), 0.0)
    add(x, bcreak(0.6, 250, 1100, (10, 15)) * 0.4, 0.12)
    return norm(x, 0.7)
def sting15():  # line 3 "a dark shape": a low dark sting under the words: a minor-second cluster swelling and fading (2.6 s)
    d = 2.6; t = t_(d); a = np.minimum(1, t / 0.35) ** 2 * np.exp(-np.maximum(0, t - 0.35) / 0.9)
    x = sum(np.sin(2 * np.pi * f * t + k) * g for k, (f, g) in enumerate(((55, 1.0), (58.3, 0.8), (110, 0.5), (116.5, 0.35), (164.8, 0.2))))
    x += lp(noise(d), 200) * 0.6 + bp(noise(d), 600, 1400) * 0.08
    return norm(fades(x * a, 0.01, 0.3), 0.6)
def warble15():  # line 7: into / out of the sepia flashback: a soft tape wow (a hum bending down and back) and a breath of hiss
    d = 0.45; t = t_(d); w = 1 - 0.12 * np.sin(np.pi * t / d)
    x = (np.sin(2 * np.pi * np.cumsum(330 * w / SR)) * 0.4 + np.sin(2 * np.pi * np.cumsum(495 * w / SR)) * 0.2) * np.sin(np.pi * t / d) ** 2
    x += hp(noise(d), 3000) * np.sin(np.pi * t / d) * 0.12
    return norm(x, 0.4)
def swell15(kind='out', d=1.6):
    # out: "as big as the sky": the thunder swelling (the same feet texture); in: inside, "running town": the thunder overhead
    # swelling; roar: the wall's own roar surging on "monster"; warm: "Grandpa!": a warm major lift (non-diegetic, soft)
    d = max(0.5, d); n = int(d * SR); t = t_(d); u = t / d; a = np.sin(np.pi * np.clip(u / 0.7, 0, 1) * 0.5) ** 2 * np.where(u < 0.7, 1, np.exp(-(u - 0.7) / 0.12))
    if kind in ('out', 'in'):
        _, _, tr = _feet(n, np.full(n, 1.2)); x = _thunder_of(tr, n, kind == 'in')
    elif kind == 'roar':
        x = _roar(n, 1.0) + lp(noise(d), 70, 4) * 2.0
    else:
        x = sum(np.sin(2 * np.pi * f * t + k) / (1 + 0.3 * k) for k, f in enumerate((220, 277.2, 329.6, 440, 554.4)))
        x *= 1 + 0.15 * np.sin(2 * np.pi * 4.5 * t); a = np.minimum(1, t / 0.5) * np.exp(-np.maximum(0, t - 0.8) / 0.6)
        x = lp(x, 2500)
    return norm(fades(x * a, 0.05, 0.15), 0.6)
def snowsh15(d=3.0):  # line 36: red snow falling: a soft airy hush with tiny bright grains (very quiet under the words)
    d = max(0.6, d); t = t_(d); x = bp(noise(d), 3000, 9000) * 0.012 * np.minimum(1, t / 0.6)
    for s in np.sort(rng.uniform(0, d, int(d * 9))):
        L = 0.25; tt = t_(L); add(x, np.sin(2 * np.pi * rng.uniform(3500, 7500) * tt) * np.exp(-tt / 0.05) * rng.uniform(0.05, 0.15), s)
    return norm(fades(x, 0.4, 0.6), 0.35)
def bird15():  # line 36 "blue": the first bird, a second one answering
    x = np.zeros(int(2.0 * SR)); add(x, norm(wav('bird_1'), 0.6), 0.0); add(x, lp(norm(wav('bird_2'), 0.4), 6000), 0.9)
    return x
def hug15():  # line 41: people running into hugs: two cloth swishes and soft back pats
    x = np.zeros(int(1.2 * SR)); add(x, norm(wav('cloth_2'), 0.5), 0.0); add(x, norm(wav('cloth_0'), 0.4)[:int(0.6 * SR)], 0.25)
    for s in (0.5, 0.72, 0.95): add(x, _thump(140, 0.12, 0.25) + bp(noise(0.12), 300, 1500) * env(0.12, 0.002, 0.02) * 0.3, s)
    return norm(x, 0.6)
def closefeet15(d=3.0):
    # line 38 "Our running feet kicked up a new cloud": close running feet on the dry road (crunch + the puff of dust each kicks
    # up), two or three runners past the low lens
    d = max(0.4, d); n = int(d * SR); x = np.zeros(n + SR)
    for k, per in enumerate((0.34, 0.37, 0.31)):
        s = rng.uniform(0, per); g = (1.0, 0.6, 0.45)[k]
        while s < d:
            add(x, _fkern('crunch') * 1.6 * g + _fkern('body') * 0.8 * g, s)
            add(x, lp(noise(0.3), 900) * env(0.3, 0.03, 0.08) * 0.5 * g, s + 0.02)          # the puff
            s += per * rng.uniform(0.95, 1.05)
    return fades(norm(x[:n], 0.6), 0.05, 0.1)
def s15_amb(kind, d):
    # the quiet beds by place (cues.js ambience(): by look). The town itself (feet, wheels, the cloud) is run15, not here.
    if kind == 'r15_day':     # the open hills by day: a dusty wind, the odd far bird far from the cloud
        x = rms_to(wind(d, 1.0, 0.12, 0.3), -44)
    elif kind == 'r15_night': # the night run: crickets in the verges, a light wind
        x = rms_to(lp(loop(wav('amb_night'), d), 4000), -44) + rms_to(wind(d, 1.0, 0.08, 0.2), -48)
    elif kind == 'r15_in':    # inside the cloud: a close murky wind, grit ticking
        x = rms_to(wind(d, 1.0, 0.05, 0.4), -41) + rms_to(bp(noise(d), 3000, 8000) * slow(d, 1.5, 0.2, 1.0), -52)
    elif kind == 'r15_still': # the stopped town: ONLY a soft wind (the silence after "STOP!")
        x = rms_to(wind(d, 1.0, 0.06, 0.18), -47)
    elif kind == 'r15_blue':  # the end: birds, a soft breeze, far kids
        x = birds(d) * 0.3 + rms_to(wind(d, 1.0, 0.04, 0.2), -49)
    elif kind == 'r15_flash': # the flashbacks: the same hills, hushed
        x = rms_to(lp(wind(d, 1.0, 0.05, 0.25), 1500), -48) + rms_to(hp(noise(d), 3000), -62)
    elif kind == 'r15_storm': # the real storm long ago: a hard wind and rain
        x = rms_to(wind(d, 1.0, 0.35, 0.5), -40) + srain(d, 0.7) * 0.5
    else: return s14_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
def _close_gaps(x, min_gap=0.12, xf=0.03):  # splice out dead-silent runs inside a music file (keeps the beat: they are holes, not rests)
    q = np.abs(x) < 1e-4; w = int(0.01 * SR); k = np.convolve(q.astype(float), np.ones(w) / w, 'same') > 0.999
    edges = np.flatnonzero(np.diff(np.concatenate([[0], k.astype(int), [0]])))
    out, last, n_ = [], 0, int(xf * SR)
    for a_, b_ in zip(edges[::2], edges[1::2]):
        if b_ - a_ < min_gap * SR or a_ < n_ or b_ > len(x) - n_: continue
        out.append(x[last:a_]); last = b_
    if not out: return x
    out.append(x[last:]); y = out[0]
    for seg in out[1:]:
        r = np.linspace(0, 1, n_); y = np.concatenate([y[:-n_], y[-n_:] * (1 - r) + seg[:n_] * r, seg[n_:]])
    print(f'music: closed {len(out) - 1} dead gap(s) in the track ({(len(x) - len(y)) / SR:.2f} s)')
    return y
# the music moves (cues.js 'music_gate': t, dur, db, a (fade in s), r (fade out s)): collected here, applied to the music bus below
MGATE = []
def _mgate(e): MGATE.append(e); return np.zeros(1)
def music_env(n):
    g = np.zeros(n)   # dB
    for e in MGATE:
        t0, d, db, a, r = e['t'], e.get('dur', 1.0), e.get('db', 0.0), max(0.01, e.get('a', 0.1)), max(0.01, e.get('r', 0.3))
        tt = np.arange(n) / SR; k = np.clip((tt - t0) / a, 0, 1) * np.clip(1 - (tt - (t0 + d)) / r, 0, 1)
        g += db * k
    return 10 ** (np.maximum(g, -60) / 20)
# levels (x the event's 'g'), set against the speech (50 ms peaks re the speech RMS after the fx bus: small object sounds
# -12..-18 dB, story hits -6..-10); run15 / echo15 are beds (the ducked bus)
GAIN.update({'run15': 1.0, 'echo15': 1.0, 'whistle15': 0.5, 'toe15': 0.4, 'land15': 0.36, 'tumble15': 0.3, 'dust15': 0.32, 'screams15': 0.42,
             'grunt15': 0.3, 'wcreak15': 0.3, 'groan15': 0.42, 'taps15': 0.42, 'rungs15': 0.38, 'roof15': 0.42, 'knee15': 0.38, 'throw15': 0.36,
             'boot15': 0.4, 'sting15': 0.32, 'warble15': 0.18, 'swell15': 0.36, 'snowsh15': 0.2, 'bird15': 0.32, 'hug15': 0.38,
             'closefeet15': 0.5, 'music_gate': 0.0, 'crunch': 0.45, 'snore': 0.6, 'sparkle': 0.13, 'laugh': 0.24, 'giggle': 0.25, 'gasp1': 0.28})
BED |= {'run15', 'echo15'}
ONE.update({'run15': run15, 'echo15': echo15, 'whistle15': lambda e: whistle15(e.get('kind', 'teach')), 'toe15': lambda e: toe15(),
            'land15': lambda e: land15(e.get('kind', 'hard')), 'tumble15': lambda e: tumble15(e.get('dur', 1.5)), 'dust15': lambda e: dust15(e.get('kind', 'swallow')),
            'screams15': lambda e: screams15(e.get('kind', 'near')), 'grunt15': lambda e: grunt15(e.get('kind', 'men')),
            'wcreak15': lambda e: wcreak15(e.get('dur', 1.4)), 'groan15': lambda e: groan15(), 'taps15': lambda e: taps15(e.get('dur', 3.0), e.get('kind', 'limp')),
            'rungs15': lambda e: rungs15(), 'roof15': lambda e: roof15(), 'knee15': lambda e: knee15(e.get('kind', 'crack')), 'throw15': lambda e: throw15(),
            'boot15': lambda e: boot15(), 'sting15': lambda e: sting15(), 'warble15': lambda e: warble15(),
            'swell15': lambda e: swell15(e.get('kind', 'out'), e.get('dur', 1.6)), 'snowsh15': lambda e: snowsh15(e.get('dur', 3.0)), 'bird15': lambda e: bird15(),
            'hug15': lambda e: hug15(), 'closefeet15': lambda e: closefeet15(e.get('dur', 3.0)), 'music_gate': _mgate,
            'amb': lambda e: s15_amb(e['kind'], e.get('dur', 2.0))})

# ---------------- s17: "Silent After Dark" (the Hark, the countdown of roofs, the hiccups, the well that talks back) ----------------
# Owner: the sound part. All synthesized (plus the shared CC0 library in sfx/: amb_night, amb_suburb, bird_*, cloth_*, whoosh_*,
# wood_knock_*). Placed by web/story/cues.js: every cue on a WORD of the voice or on a rig time that is itself a word time (the
# landings of the countdown, Mia's hiccup jolts, the crank turns, the ear's twitches, the lid hops), gated on its source being
# in frame (the user's rule). THE IDEA: in a town where any sound brings the monster one roof closer, every sound is SMALL and
# close (socks, hands, a cute hic), and every landing is HUGE (THUMP). The well is the motif: what goes down comes back many times.
ROOM17 = (19, 37, 61)                                                   # the bedroom / the kitchen (early reflections, ms)
def _cl(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
def _bank(x, fs, q=0.08, g=None):  # a struck / rubbed body: narrow bands at fs
    g = g or [1.0 / (1 + 0.5 * k) for k in range(len(fs))]
    return sum(bp(x, f * (1 - q), f * (1 + q), 2) * a for f, a in zip(fs, g))
def _stick(d, rate_lo, rate_hi, jit=0.4):  # stick-slip impulses (rate per second sliding lo -> hi -> lo)
    t = t_(d); r = rate_lo + (rate_hi - rate_lo) * np.sin(np.pi * t / d) ** 2 * (1 + jit * (slow(d, 3, -0.5, 0.5)))
    return np.diff(np.floor(np.cumsum(np.maximum(1, r) / SR)), prepend=0) * (0.5 + 0.5 * rng.random(len(t)))
def _shaft(x, depth=1.0, wet=0.6):  # down a stone well: a hollow comb (the shaft's round trip ~11 ms) + long dark taps
    y = x.copy(); dl = int(0.011 * SR)
    for k in range(1, 7): add(y, lp(x, 2600 - 300 * k) * (0.55 ** k) * wet, k * dl / SR)
    return _hall(y, tuple((dt * (1 + 0.6 * depth), g * wet) for dt, g in ((0.083, 0.5), (0.137, 0.42), (0.211, 0.33), (0.297, 0.26), (0.389, 0.2), (0.53, 0.14), (0.71, 0.09), (0.95, 0.06))))
def _hic_core(f0=480.0, k=1.0):
    # a little girl's hiccup: the diaphragm snaps a breath in (a short breathy "h"), the glottis slams shut on a tiny voiced
    # "ic" whose pitch jumps up, then the click of the glottal stop. ~0.12 s; the snap is 0.02 s in (the rig's jolt peaks at 0.07)
    x = np.zeros(int(0.32 * SR))
    add(x, bp(noise(0.035), 1100, 4200) * env(0.035, 0.0015, 0.009) * 0.55, 0.0)
    L = 0.08; tt = t_(L); f = f0 * k * (1 + 0.4 * np.minimum(1, tt / 0.018)) * (1 - 0.12 * tt / L)
    v = formant_voice(f, L, [(560, 2250, 3300), (400, 2750, 3600)], 0.13, 0.22) * np.minimum(1, tt / 0.003) * np.exp(-tt / 0.03)
    add(x, v, 0.016)
    add(x, hp(noise(0.006), 1800) * env(0.006, 0.0002, 0.0015) * 0.45, 0.016 + L * 0.75)
    return hp(x, 160)
def hic17(kind='cute'):
    x = _hic_core(rng.uniform(470, 510))
    if kind == 'shaft': x = _cl(x, int(0.9 * SR)); x = x + _shaft(x, 0.3, 0.35) * 0.5   # leaning over the open well: a first dark slap
    else: x = space(x, 0.14, ROOM17)
    return norm(fades(x, 0.001, 0.05), 0.6) * (1.8 if kind == 'shaft' else 1.0)
def hicbody17(big=0):
    # her whole-body jerk: the pajamas jolt (a short cloth snap), the little hop's two soft sock landings
    d = 0.45; x = np.zeros(int(d * SR)); c = _cl(wav('cloth_0'), int(0.18 * SR)) * np.hanning(int(0.18 * SR))
    add(x, hp(c, 700) * (0.9 if big else 0.55), 0.0)
    for s, a in ((0.11, 1.0), (0.14, 0.7)): add(x, lp(noise(0.06), 320) * env(0.06, 0.002, 0.014) * a * (1.4 if big else 1.0), s)
    if big: add(x, bp(noise(0.25), 500, 2500) * env(0.25, 0.01, 0.07) * 0.25, 0.0)
    return norm(fades(x, 0.002, 0.05), 0.45)
def _grit(d, rate, lo=2500, hi=8000, dec=1.0):  # dust / grit pattering down (sparse tiny ticks, thinning out)
    x = np.zeros(int(d * SR) + SR); s = 0.0
    while s < d:
        a = np.exp(-s / dec) * rng.uniform(0.2, 1.0); add(x, bp(noise(0.012), lo, hi) * env(0.012, 0.0003, 0.002) * a, s)
        s += rng.exponential(1 / max(1, rate * np.exp(-s / (dec * 1.5))))
    return x[:int(d * SR)]
def thump17(kind='near', roof=''):
    # THE HARK LANDS: the weight of a two-house-tall thing on a roof. A sub drop (the deck taking it), the deck's body, the
    # shingles cracking under four pole feet, the rafters creaking as it settles, a little dust off the shingles.
    d = 3.0; n = int(d * SR); x = np.zeros(n); t = t_(d)
    heavy = {'far': 1.0, 'mid': 1.0, 'near': 1.1, 'roof': 1.35, 'hop': 0.55, 'bus': 0.9, 'well': 0.7}[kind]
    f = 30 + 30 * np.exp(-t / (0.06 * heavy)); sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, t / 0.003) * np.exp(-t / (0.22 * heavy))
    x += sub * 1.0 + lp(noise(d), 220) * env(d, 0.002, 0.07 * heavy) * 3.0
    x += lp(noise(d), 900) * env(d, 0.001, 0.035) * 0.9                                            # the deck's body
    for k in range(4 if kind != 'hop' else 2):                                                      # the feet: four cracks a few ms apart
        add(x, bp(noise(0.05), 700, 3200) * env(0.05, 0.0005, 0.008) * rng.uniform(0.25, 0.45), k * rng.uniform(0.006, 0.018))
    if kind in ('far', 'mid', 'near', 'roof'):
        add(x, bcreak(0.75 * heavy, 140, 640, (10, 18)) * (0.22 if kind != 'roof' else 0.45), 0.14)   # the rafters take the weight
        add(x, _grit(1.2, 40, dec=0.45) * 0.4, 0.05)                                                # dust off the shingles
    if kind == 'hop':
        for s in rng.uniform(0.02, 0.18, 5): add(x, _knock(rng.uniform(1.3, 1.9), 3500) * rng.uniform(0.12, 0.3), s)   # loose shingles clatter
        add(x, _grit(0.6, 50, dec=0.25) * 0.3, 0.03)
    if kind == 'roof':   # INSIDE, under it: the ceiling booms, the window rattles, dust rains on the beds
        x += lp(noise(d), 120) * env(d, 0.004, 0.25) * 2.0
        add(x, rattle(0.45, True) * 0.12, 0.03)
        add(x, _grit(2.4, 90, 1800, 7000, 0.9) * 0.55, 0.12)
        x = lp(x, 3500)
    if kind == 'bus':    # sheet metal: a BANG and a wobbling ring, the posts taking it
        tt = t_(1.8); ring = ringb((97, 163, 241, 337, 512, 788, 1130, 1617), 1.8, 0.55) * (1 + 0.35 * np.sin(2 * np.pi * 6.5 * tt))
        add(x, ring * 0.5, 0.0); add(x, bp(noise(0.08), 1500, 7000) * env(0.08, 0.0005, 0.012) * 0.6, 0.0)
        add(x, iron(0.7) * 0.15, 0.2)
    if kind == 'well':   # the well's tiny wooden roof: a knock of the boards, a creak of the two posts, the iron lid rattling under it
        add(x, _knock(0.75, 2200) * 0.7, 0.0); add(x, _knock(0.9, 2600) * 0.4, 0.012)
        add(x, bcreak(0.9, 220, 1100, (12, 18)) * 0.4, 0.1); add(x, rattle(0.35, True) * 0.1, 0.04)
    if kind == 'far':    # down the street: duller, and a slap back off the house fronts
        x = lp(x, 1100); add(x, lp(x[:int(1.2 * SR)], 600) * 0.32, 0.19); add(x, lp(x[:int(1.0 * SR)], 450) * 0.18, 0.37)
    elif kind == 'mid': x = lp(x, 2200); add(x, lp(x[:int(1.0 * SR)], 700) * 0.22, 0.14)
    return norm(fades(x, 0.0, 0.3), 0.95) * (0.72 if kind == 'far' else 1.0)
def leap17(dur=0.75):  # the spring off the roof: a scrape of shingles, the air of a big body going up and over
    d = dur + 0.2; t = t_(d); u = np.clip(t / d, 0, 1)
    x = bp(noise(d), 250, 1800) * np.sin(np.pi * u) ** 1.5 * 0.7 + lp(noise(d), 300) * np.sin(np.pi * u) ** 2 * 0.5
    add(x, _grit(0.3, 60, 1500, 6000, 0.15) * 0.5, 0.0); add(x, bcreak(0.25, 200, 900, (20, 25)) * 0.25, 0.0)
    return norm(fades(x, 0.01, 0.05), 0.5)
def over17(dur=0.7):  # a hop right over our heads: a low air rush passing above
    w = pitch(wav('whoosh_2'), 0.55); w = lp(_cl(w, int((dur + 0.3) * SR)), 1800)
    return norm(fades(w + lp(noise(dur + 0.3), 160) * np.sin(np.linspace(0, np.pi, int((dur + 0.3) * SR))) * 0.3, 0.02, 0.1), 0.5)
def earcreak17(kind='swivel', dur=0.9):
    # THE EAR TURNS: a giant rubber ear on a neck joint: a slow rubbery stick-slip creak (a balloon rubbed) with a squeaky tone in it.
    # squish: pressed to bricks (a wet rubber smear + a scuff); stretch: slower and lower (it comes DOWN); snap: one quick twist.
    d = max(0.25, dur); t = t_(d)
    lo, hi, f0 = {'swivel': (18, 55, 420), 'squish': (30, 80, 520), 'stretch': (10, 34, 300), 'snap': (40, 110, 480)}[kind]
    p = _stick(d, lo, hi); x = _bank(p, (f0 * 0.6, f0, f0 * 1.9, f0 * 3.1), 0.1, (0.8, 1.0, 0.45, 0.2)) * 3
    tone = np.sin(2 * np.pi * np.cumsum(f0 * (1 + 0.25 * slow(d, 4, -1, 1)) / SR)) * lp(np.abs(p), 40) * 6
    x = x + tone * 0.35 + lp(noise(d), 250) * slow(d, 2, 0.2, 1.0) * 0.12
    if kind == 'squish': add(x, bp(noise(0.25), 600, 3000) * env(0.25, 0.02, 0.08) * 0.5, 0.0); add(x, _grit(0.3, 40, 2000, 6000, 0.15) * 0.3, 0.05)
    return norm(fades(x * np.sin(np.pi * t / d) ** 0.6, 0.02, 0.08), 0.55)
def sneeze17(pre=0.82):  # the mailman: "ah... ah-HAH... CHOO!": the snap `pre` s in (cues.js: only the "ah"s that fit after the cut)
    x = np.zeros(int((pre + 0.8) * SR)); o = pre - 0.82
    for s, L, f0, a in ((0.0, 0.26, 150, 0.6), (0.38, 0.3, 175, 0.85)):
        if s + o < -0.02: continue
        tt = t_(L); v = formant_voice(np.linspace(f0, f0 * 1.25, len(tt)), L, [(700, 1150, 2500), (780, 1250, 2600)], 0.15, 0.6) * np.sin(np.pi * tt / L) ** 1.2
        add(x, v * a * 0.6 + bp(noise(L), 900, 3000) * np.sin(np.pi * tt / L) * 0.25 * a, max(0.0, s + o))
    add(x, bp(noise(0.16), 1800, 7500) * env(0.16, 0.002, 0.035) * 1.2, pre)                         # the "CH"
    L = 0.24; tt = t_(L); add(x, formant_voice(np.linspace(210, 140, len(tt)), L, [(380, 900, 2400), (330, 800, 2300)], 0.15, 0.3) * np.minimum(1, tt / 0.01) * np.exp(-tt / 0.09) * 0.7, pre + 0.04)
    add(x, hp(noise(0.4), 3000) * env(0.4, 0.01, 0.12) * 0.15, pre + 0.04)                           # the spray
    return norm(fades(space(x, 0.18, (31, 59, 97)), 0.01, 0.1), 0.7)
def sign17(dur=1.2):  # sign language: hands flicking, sleeves brushing, a soft clap of palms
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR); s = rng.uniform(0.05, 0.2)
    while s < d - 0.1:
        L = rng.uniform(0.06, 0.13); tt = t_(L); add(x, bp(noise(L), 900, 4500) * np.sin(np.pi * tt / L) ** 2 * rng.uniform(0.3, 0.7), s)
        if rng.random() < 0.25: add(x, bp(noise(0.03), 600, 2500) * env(0.03, 0.0008, 0.006) * 0.5, s + L)
        s += rng.uniform(0.18, 0.4)
    return norm(fades(x[:int(d * SR)], 0.02, 0.1), 0.35)
def ratchet17(dur=1.5, clicks=(), kind='shut'):
    # the well's screw: an iron pawl clicking over the teeth (a click every 1/8 turn, on the rig's own crank), the screw groaning in
    # its thread under it; open: rusty; shut: the last turns bite (louder, slower) and it seats with a clunk
    d = dur + 0.6; x = np.zeros(int(d * SR)); m = len(clicks)
    for k, c in enumerate(clicks):
        a = 0.6 + 0.4 * rng.random(); a *= (1 + 0.6 * k / max(1, m)) if kind == 'shut' else 1.0
        add(x, _mx(click() * 0.9, ringb((2150, 3380, 4710), 0.06, 0.018) * 0.35, ringb((620, 1330), 0.08, 0.03) * 0.25) * a, c)
    g = iron(max(0.4, dur)); add(x, g * (0.35 if kind != 'open' else 0.5), 0.0)
    if kind == 'shut' and m: add(x, clunk() * 0.55, clicks[-1] + 0.05)
    return norm(fades(lp(x, 7000), 0.005, 0.1), 0.6)
def hoo17():
    # line 9 (day): little Daniel hoots down the open well, "HOOO!", and it hoots back, over and over, each one further down
    # (the plant of the payoff: the same machine as echo17). cues.js cuts it dead on Dad's lid slap.
    L = 0.5; tt = t_(L); f0 = 430 * (1 + 0.12 * np.sin(np.pi * tt / L)) * (1 - 0.1 * tt / L)
    v = formant_voice(f0, L, [(420, 1000, 2600), (360, 850, 2450)], 0.13, 0.25) * np.minimum(1, tt / 0.03) * np.exp(-np.maximum(0, tt - 0.3) / 0.08)
    x = np.zeros(int(6.5 * SR)); add(x, v * 0.9, 0.0)
    for k in range(14):
        e = lp(pitch(v, 0.975 ** (k + 1)), 2600 * 0.88 ** k) * 0.62 * 0.8 ** k; add(x, _shaft(_cl(e, int(1.0 * SR)), 0.4 + 0.1 * k, 0.4), 0.42 + 0.4 * k)
    return norm(fades(x, 0.01, 0.2), 0.6)
def slam17(kind='night'):
    # the heavy round iron lid slammed on the stone ring: a clang (iron partials), the stone's thud, the sub, and under it the shaft
    # booming far down (night: the Hark is in there); day (line 9): Dad's slap, lighter
    d = 2.8; x = np.zeros(int(d * SR)); t = t_(d); k = 1.0 if kind == 'night' else 0.7
    add(x, ringb((138, 296, 471, 689, 1012, 1430, 2050, 2890), 1.6, 0.45) * 0.55 * k, 0.0)
    add(x, lp(noise(0.3), 400) * env(0.3, 0.001, 0.05) * 2.0, 0.0)
    add(x, np.sin(2 * np.pi * np.cumsum(35 + 40 * np.exp(-t_(0.8) / 0.05)) / SR) * np.exp(-t_(0.8) / 0.25) * 1.1 * k, 0.0)
    add(x, bp(noise(0.05), 2000, 8000) * env(0.05, 0.0004, 0.006) * 0.5, 0.0)
    if kind == 'night': add(x, _shaft(lp(_cl(x[:int(0.6 * SR)], int(1.4 * SR)), 500), 1.6, 0.7) * 0.45, 0.05)
    return norm(fades(x, 0.0, 0.3), 0.95)
def scare17():  # line 10 (day): Mom springs out at the padded door: a big sleeve whoosh and the padded door's soft "fwump"
    x = np.zeros(int(0.9 * SR)); add(x, norm(_cl(wav('cloth_2'), int(0.5 * SR)), 0.8), 0.0); add(x, norm(_cl(wav('whoosh_0'), int(0.45 * SR)), 0.4), 0.02)
    add(x, lp(noise(0.25), 260) * env(0.25, 0.004, 0.06) * 1.4, 0.1)
    return norm(fades(space(x, 0.15, ROOM17), 0.005, 0.1), 0.6)
def slosh17():  # a glass of water handed over: a small slosh, a tiny glassy tick
    d = 0.6; t = t_(d); x = bp(noise(d), 300, 2400) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * np.sin(np.pi * t / d) ** 2 * 0.6
    for s in rng.uniform(0.05, 0.5, 6): add(x, blub(rng.uniform(500, 1100), 0.04, 1.5) * 0.15, s)
    add(x, ringb((3150, 5300), 0.15, 0.04) * 0.1, 0.0)
    return norm(fades(space(x, 0.1, ROOM17), 0.01, 0.1), 0.4)
def gulp17(): return norm(gulp(0.42), 0.5)
def glass17(kind='smash'):
    if kind == 'slip':    # wet fingers squeak off the glass, the water lurches
        d = 0.5; p = _stick(0.18, 60, 140); sq = _bank(p, (1900, 2700, 4100), 0.06) * 3
        x = np.zeros(int(d * SR)); add(x, sq, 0.0); add(x, slosh17() * 0.6, 0.05); return norm(fades(x, 0.002, 0.1), 0.5)
    if kind == 'catch':   # onto a sock foot: a soft thud, a muffled glassy note, the water slops
        d = 0.7; x = np.zeros(int(d * SR)); add(x, lp(noise(0.08), 380) * env(0.08, 0.002, 0.018) * 1.2, 0.0)
        add(x, ringb((2350, 3900, 5600), 0.25, 0.04) * 0.15, 0.003); add(x, slosh17() * 0.7, 0.02)
        return norm(fades(space(x, 0.1, ROOM17), 0.001, 0.12), 0.55)
    if kind == 'flip':    # flicked off the foot: a little whoosh, a spill of water in the air
        x = np.zeros(int(0.7 * SR)); add(x, norm(pitch(_cl(wav('whoosh_1'), int(0.5 * SR)), 1.5), 0.5), 0.0)
        add(x, bp(noise(0.35), 1200, 6000) * env(0.35, 0.03, 0.1) * 0.15, 0.05); return norm(fades(x, 0.003, 0.1), 0.45)
    # SMASH on the kitchen tiles: the crack, a burst of shards ringing, shards skittering and bouncing, the water splashing out
    d = 2.0; x = np.zeros(int(d * SR))
    add(x, hp(noise(0.004), 1500) * 2.0, 0.0); add(x, bp(noise(0.06), 1800, 9000) * env(0.06, 0.0003, 0.012) * 1.3, 0.0)
    add(x, lp(noise(0.1), 500) * env(0.1, 0.0008, 0.02) * 0.8, 0.0)
    for s in np.sort(rng.exponential(0.12, 70)):
        if s > 1.6: continue
        f = rng.uniform(2600, 9500); a = rng.uniform(0.15, 0.6) * np.exp(-s / 0.4)
        add(x, ringb((f, f * rng.uniform(1.4, 1.7)), 0.12, rng.uniform(0.015, 0.06)) * a, s)
    add(x, bp(noise(0.5), 300, 2600) * env(0.5, 0.004, 0.12) * 0.45, 0.004)                               # the water
    return norm(fades(space(x, 0.16, ROOM17), 0.0, 0.2), 0.9) * 3.4
def inhale17():  # a big breath in through the nose and mouth, cheeks filling
    d = 0.55; t = t_(d); e = np.sin(np.pi * np.minimum(1, t / d)) ** 0.9
    x = (bp(noise(d), 800, 1600) + bp(noise(d), 2000, 3200) * 0.6) * e * (0.4 + 0.6 * t / d)
    return norm(fades(space(x, 0.1, ROOM17), 0.02, 0.05), 0.4)
def strain17(dur=2.5):
    # holding her breath: a tiny closed-mouth "mmmm" of strain that wobbles and rises (her cheeks red, then purple), little leaks
    # of air through the nose, a squeak of effort near the end
    d = max(0.5, dur); t = t_(d); u = t / d
    f0 = 290 + 80 * u ** 1.5 + 9 * np.sin(2 * np.pi * (7 + 3 * u) * t) + 6 * slow(d, 5, -1, 1)
    v = formant_voice(f0, d, [(260, 2000, 2800), (300, 2200, 3000)], 0.15, 0.15)
    v = lp(v, 1300) * (0.25 + 0.75 * u) * (0.8 + 0.2 * np.sin(2 * np.pi * 9.5 * t)) * np.minimum(1, t / 0.15)
    x = v
    for s in np.sort(rng.uniform(0.2, d - 0.2, max(1, int(d * 1.2)))): add(x, bp(noise(0.12), 2500, 6000) * env(0.12, 0.01, 0.03) * 0.15, s)
    return norm(fades(space(x, 0.1, ROOM17), 0.05, 0.03), 0.35)
def burst17():  # the held breath bursts out (the voice says HIC): a "pfwah" of lips and air
    d = 0.4; x = np.zeros(int(d * SR)); add(x, bp(noise(0.25), 350, 3200) * env(0.25, 0.002, 0.06) * 1.0, 0.0)
    add(x, lp(noise(0.05), 600) * env(0.05, 0.0008, 0.01) * 0.8, 0.0)
    return norm(fades(space(x, 0.12, ROOM17), 0.0, 0.08), 0.55)
def mask17():  # the rubber gorilla mask pulled on: a latex squeak and stretch
    d = 0.42; p = _stick(d, 50, 120); x = _bank(p, (680, 1120, 1730, 2600), 0.07) * 3 + bp(noise(d), 1000, 4000) * slow(d, 6, 0.1, 0.5) * 0.25
    return norm(fades(space(x * np.sin(np.pi * t_(d) / d) ** 0.7, 0.1, ROOM17), 0.01, 0.05), 0.45)
def closet17():  # the closet door flung open: the door bangs the wall, the hangers jangle
    d = 1.3; x = np.zeros(int(d * SR)); add(x, norm(pitch(wav('wood_knock_0'), 0.8), 0.9), 0.0); add(x, lp(noise(0.12), 500) * env(0.12, 0.001, 0.03) * 0.8, 0.0)
    for s in np.sort(rng.uniform(0.01, 0.5, 9)): f = rng.uniform(1700, 3600); add(x, ringb((f, f * 2.76), 0.35, 0.07) * rng.uniform(0.08, 0.2) * np.exp(-s / 0.3), s)
    add(x, bcreak(0.35, 300, 1400, (16, 22)) * 0.3, 0.02)
    return norm(fades(space(x, 0.15, ROOM17), 0.0, 0.15), 0.7)
def roar17():  # Daniel in the gorilla mask: "RAHHH!" (a kid's roar, muffled by the rubber)
    L = 0.55; tt = t_(L); f0 = 250 + 60 * np.sin(np.pi * tt / L) ** 0.5 - 30 * tt / L
    v = formant_voice(f0 * (1 + 0.04 * np.sin(2 * np.pi * 31 * tt)), L, [(760, 1250, 2600), (700, 1150, 2500)], 0.15, 0.45) * np.sin(np.pi * np.minimum(1, tt / L * 1.1)) ** 0.6
    return norm(fades(space(lp(v, 1800), 0.12, ROOM17), 0.01, 0.08), 0.5)
def land17(kind='feet'):  # two sock feet landing on the floorboards, a board creaks
    x = np.zeros(int(0.6 * SR)); add(x, lp(noise(0.08), 300) * env(0.08, 0.002, 0.02) * 1.0, 0.0); add(x, lp(noise(0.08), 340) * env(0.08, 0.002, 0.02) * 0.8, 0.05)
    add(x, bcreak(0.3, 250, 1100, (14, 18)) * 0.25, 0.06); return norm(fades(space(x, 0.12, ROOM17), 0.0, 0.08), 0.5)
def giggle17(n=0):  # one little giggle behind her hand ("hehe", "hihihi", "hehehe")
    k_ = (2, 3, 4)[n % 3]; x = np.zeros(int(0.7 * SR)); s = 0.0
    for k in range(k_):
        L = 0.075; tt = t_(L); f0 = (540 - 25 * k + 20 * n) * (1 + 0.06 * np.sin(np.pi * tt / L))
        add(x, formant_voice(f0, L, [(650, 2300, 3300), (600, 2150, 3200)], 0.12, 0.4) * np.sin(np.pi * tt / L) ** 1.3 * (1 - 0.12 * k), s); s += L + rng.uniform(0.035, 0.055)
    return norm(fades(space(lp(hp(x, 250), 3600), 0.12, ROOM17), 0.005, 0.05), 0.45)
def flue17(kind='near', dur=2.0):
    # a long arm of stick fingers scraping down a brick flue: grit rasping in stick-slip bursts, the hollow flue booming under it,
    # soot trickling, a knuckle knocking the bricks. far (line 2, long ago): hushed, darker.
    d = max(0.4, dur); t = t_(d); p = _stick(d, 25, 75, 0.7)
    x = bp(p, 1500, 5500) * 2.5 + bp(noise(d), 600, 2500) * lp(np.abs(p), 30) * 4
    dl = int(SR / 190); y = x.copy(); y[dl:] += x[:-dl] * 0.6; x = y + lp(noise(d), 200) * slow(d, 1.5, 0.2, 1) * 0.15
    add(x, _grit(d, 18, 3000, 8000, d) * 0.3, 0.0)
    for s in rng.uniform(0.1, d - 0.1, int(d * 1.5)): add(x, _knock(rng.uniform(0.6, 0.9), 1600) * 0.25, s)
    if kind == 'far': x = lp(x, 1300) * 0.6
    return norm(fades(x, 0.06, 0.2), 0.55)
def soot17():  # soot puffs out of the firebox
    x = np.zeros(int(1.4 * SR)); add(x, puff('poof') * 0.6, 0.0); add(x, _grit(1.2, 60, 2500, 7000, 0.4) * 0.35, 0.05)
    return norm(fades(lp(x, 4000), 0.01, 0.2), 0.4)
def feel17(dur=2.2):  # stick fingertips feeling over the floorboards: light taps, a dry drag between them
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR); s = 0.1
    while s < d - 0.1:
        add(x, _knock(rng.uniform(1.6, 2.3), 4200) * rng.uniform(0.15, 0.35), s)
        if rng.random() < 0.4: L = rng.uniform(0.15, 0.3); add(x, bp(_stick(L, 40, 90), 1500, 5000) * 1.5, s + 0.03)
        s += rng.uniform(0.12, 0.35)
    return norm(fades(space(x[:int(d * SR)], 0.12, ROOM17), 0.02, 0.15), 0.45)
def pat17(n=0):  # one pat of a long stick hand on the pillow: a soft fabric thump, a little rustle
    x = np.zeros(int(0.35 * SR)); add(x, lp(noise(0.1), 330) * env(0.1, 0.003, 0.025) * 1.2, 0.0); add(x, bp(noise(0.15), 1800, 6000) * env(0.15, 0.005, 0.04) * 0.12, 0.0)
    return norm(fades(space(x, 0.1, ROOM17), 0.0, 0.05), 0.4 + 0.05 * (n % 2))
def window17():  # the old wooden sash: a creak of the frame, the pane rattles in its putty
    x = np.zeros(int(1.0 * SR)); add(x, bcreak(0.6, 380, 1700, (14, 20)) * 0.9, 0.0); add(x, rattle(0.25, True) * 0.15, 0.4)
    return norm(fades(x, 0.01, 0.1), 0.5)
def shingle17(dur=1.3):  # socks shuffling on the asphalt shingles of the porch roof
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR); s = 0.05
    while s < d - 0.1:
        L = rng.uniform(0.08, 0.16); add(x, bp(noise(L), 1500, 6000) * env(L, 0.005, L * 0.3) * rng.uniform(0.25, 0.5), s)
        add(x, lp(noise(0.05), 300) * env(0.05, 0.002, 0.012) * 0.6, s); s += rng.uniform(0.3, 0.45)
    return norm(fades(x[:int(d * SR)], 0.01, 0.1), 0.4)
def sock17(kind='run'):  # a sock foot on the pavement: a soft padded thud and a scuff of fabric (nobody wears shoes)
    x = np.zeros(int(0.2 * SR)); k = 1.0 if kind == 'run' else 0.55
    add(x, lp(noise(0.05), 360 if kind == 'run' else 300) * env(0.05, 0.002, 0.012) * 1.0 * k, 0.0)
    add(x, bp(noise(0.06), 1200, 4500) * env(0.06, 0.004, 0.014) * 0.25 * k, 0.004)
    add(x, bp(noise(0.02), 3000, 8000) * env(0.02, 0.0004, 0.003) * 0.08, 0.0)
    return x * rng.uniform(0.8, 1.0) * 1.6
def cat17(kind='mrrp'):
    if kind == 'mrrp':   # the cat's little effort as it shoves the can
        L = 0.26; tt = t_(L); f0 = 520 + 140 * tt / L
        v = formant_voice(f0, L, [(700, 1500, 3200), (850, 1900, 3400)], 0.14, 0.4) * (0.6 + 0.4 * np.sin(2 * np.pi * 26 * tt)) * np.sin(np.pi * tt / L)
        return norm(fades(v, 0.01, 0.05), 0.45)
    L = 0.75; tt = t_(L); u = tt / L; f0 = 650 + 420 * np.sin(np.pi * np.minimum(1, u * 1.3)) - 200 * u   # "mrrREEOWW" and a hiss
    v = formant_voice(f0, L, [(800, 1700, 3500), (650, 1150, 3000)], 0.14, 0.45) * np.sin(np.pi * u) ** 0.7
    x = np.zeros(int(1.2 * SR)); add(x, v, 0.0); add(x, hp(noise(0.3), 2500) * env(0.3, 0.02, 0.1) * 0.25, 0.72)
    return norm(fades(x, 0.01, 0.1), 0.55)
def can17():
    # CRASH: a metal trash can goes over on the road: the clang of the body, the lid flying off and rolling round on its rim faster
    # and faster until it settles (an Euler's disk), bottles and trash spilling
    d = 2.8; x = np.zeros(int(d * SR))
    add(x, ringb((212, 383, 594, 871, 1243, 1806, 2610), 1.1, 0.35) * 0.6, 0.0); add(x, bp(noise(0.12), 900, 8000) * env(0.12, 0.0005, 0.03) * 1.0, 0.0)
    add(x, lp(noise(0.15), 300) * env(0.15, 0.001, 0.03) * 1.2, 0.0)
    add(x, ringb((260, 470, 730, 1080), 0.6, 0.2) * 0.3, 0.09)                                      # the bounce
    s, per = 0.25, 0.16
    while s < 2.5 and per > 0.012:
        f = 1900 * rng.uniform(0.97, 1.03); add(x, ringb((f, f * 1.63, 640), 0.08, 0.03) * 0.25 * (0.4 + 0.6 * np.exp(-(s - 0.25) / 1.2)), s); s += per; per *= 0.9
    for s in rng.uniform(0.05, 0.6, 4): f = rng.uniform(1100, 1600); add(x, ringb((f, f * 2.1), 0.3, 0.06) * 0.15, s)   # bottles
    add(x, bp(noise(0.8), 800, 4000) * env(0.8, 0.02, 0.2) * 0.12, 0.05)                              # paper
    return norm(fades(x, 0.0, 0.25), 0.9)
def buscreak17():  # the shelter's sheet-metal roof bending under it: a metal groan and an oil-can "bonk"
    x = np.zeros(int(1.2 * SR)); add(x, iron(0.9) * 0.6, 0.0); add(x, ringb((176, 301, 455), 0.5, 0.12) * 0.4, 0.45)
    return norm(fades(lp(x, 4000), 0.02, 0.15), 0.5)
def roofcreak17():  # our rafters groaning under its weight, grit sifting
    x = np.zeros(int(1.6 * SR)); add(x, bcreak(1.3, 120, 600, (7, 12)) * 0.8, 0.0); add(x, bcreak(0.8, 260, 1000, (14, 20)) * 0.3, 0.4)
    add(x, _grit(1.4, 25, 2500, 7000, 0.6) * 0.25, 0.1); return norm(fades(x, 0.05, 0.2), 0.5)
def sweep17(dur=1.5):  # its long arm sweeping the sidewalk: stick fingers raking the concrete, a big dry scrape and a swish
    d = max(0.4, dur); t = t_(d); p = _stick(d, 40, 160, 0.6); e = np.sin(np.pi * t / d) ** 0.8
    x = (bp(p, 900, 6000) * 2.2 + bp(noise(d), 500, 3000) * lp(np.abs(p), 25) * 3) * e + bp(noise(d), 200, 900) * e * 0.25
    return norm(fades(x, 0.03, 0.1), 0.55)
def brush17(kind='lens'):
    if kind == 'reach':  # the stick fingers creak in, close to his face
        return norm(fades(bcreak(0.35, 900, 2600, (18, 26)), 0.01, 0.05), 0.35) * 2.2
    x = np.zeros(int(0.5 * SR)); d = 0.12; tt = t_(d)                                              # a fingertip on the lens: a tiny squeak, the frame ticks
    add(x, np.sin(2 * np.pi * np.cumsum(2300 + 400 * np.sin(np.pi * tt / d)) / SR) * np.sin(np.pi * tt / d) ** 2 * 0.25, 0.0)
    add(x, bp(_stick(0.25, 60, 120), 2000, 7000) * 2, 0.0); add(x, click() * 0.4, 0.13)
    return norm(fades(x, 0.003, 0.08), 0.35)
def mmph17():  # Mia's "mm!" through my hand, the slap of the hand on her mouth
    x = np.zeros(int(0.5 * SR)); add(x, lp(noise(0.03), 900) * env(0.03, 0.0008, 0.006) * 0.8, 0.0)
    L = 0.22; tt = t_(L); add(x, lp(formant_voice(np.linspace(430, 470, len(tt)), L, [(280, 1900, 2700), (300, 2000, 2800)], 0.15, 0.2), 850) * np.sin(np.pi * tt / L) * 1.0, 0.04)
    return norm(fades(x, 0.002, 0.05), 0.4)
def squeak17():  # the rusty screw's last turn: a high iron squeal
    d = 0.45; t = t_(d); f = 1150 * (1 + 0.08 * np.sin(2 * np.pi * 7 * t) + 0.05 * slow(d, 8, -1, 1))
    p = _stick(d, 300, 700, 0.3); x = (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.4 * np.sin(2 * np.pi * np.cumsum(2 * f) / SR)) * lp(np.abs(p), 60) * 3
    x += _bank(p, (1150, 2310, 3470), 0.05) * 0.8
    return norm(fades(x * np.sin(np.pi * t / d) ** 0.5, 0.01, 0.05), 0.5)
def lidslide17(dur=0.6):  # the heavy lid lifted off the rim: iron dragging on stone, grit, set down with a clank
    d = max(0.3, dur); x = np.zeros(int((d + 0.6) * SR)); p = _stick(d, 30, 70); add(x, (bp(p, 300, 2500) * 2.0 + bp(noise(d), 200, 1200) * 0.3) * np.sin(np.pi * t_(d) / d) ** 0.5, 0.0)
    add(x, _grit(d, 30, 2500, 7000, d) * 0.3, 0.0); add(x, ringb((161, 352, 590, 900), 0.5, 0.15) * 0.4, d); add(x, lp(noise(0.08), 350) * env(0.08, 0.001, 0.02) * 0.7, d)
    return norm(fades(x, 0.02, 0.15), 0.6)
def swish17(): return norm(fades(_cl(wav('cloth_0'), int(0.3 * SR)), 0.005, 0.08), 0.35)
def echo17(dur=6.0, first=(), n=100):
    # THE WELL HICCUPS BACK, A HUNDRED TIMES: Mia's hic comes back up the shaft on the ear's twitches (first: the rig's echo times),
    # then the train goes on down the shaft at the same slow pace; every echo carries its own fast flutter (the shaft ringing:
    # a few faint copies 70-95 ms apart), so about n hics come back in all; each primary a little deeper (pitched down), darker,
    # fainter, wetter. Cut dead at dur (the lid's slam).
    d = max(1.0, dur); x = np.zeros(int((d + 2.0) * SR)); prim = list(first)
    per = (prim[-1] - prim[-2]) if len(prim) > 1 else 0.4
    while prim and prim[-1] + per < d - 0.05: prim.append(prim[-1] + per); per = min(0.55, per * 1.02)
    m = len(prim); flut = max(1, int(round(n / max(1, m))) - 1)
    src = _hic_core(490)
    for k, s in enumerate(prim):
        r = 0.972 ** (k + 1); a = 0.86 ** k; cut = max(500, 3800 * 0.9 ** k)
        e = lp(pitch(src, r), cut) * a
        for j in range(flut + 1): add(x, lp(e, cut * 0.85 ** j) * (0.5 ** j), s + j * rng.uniform(0.07, 0.095))
    x = _shaft(x, 1.0, 0.55)
    x = x[:int(d * SR)]; x[-int(0.02 * SR):] *= np.linspace(1, 0, int(0.02 * SR))
    print(f'echo17: {m} echoes ({len(first)} on the ear twitches) x {flut + 1} flutter = {m * (flut + 1)} hics back up the well, cut at {d:.2f} s')
    return norm(x, 0.7)
def dive17(kind='arm', dur=1.0):
    # the Hark goes down the well: arm first (stick fingers scraping the stones), then the ear (a rubber squeeze through the
    # ring), then all of it (the poles knocking down the shaft, a last far thud): each further down, darker
    d = max(0.4, dur); t = t_(d); p = _stick(d, 25, 90); cut = {'arm': 3000, 'ear': 1900, 'all': 1300}[kind]
    x = (bp(p, 300, 3000) * 2.0 + bp(noise(d), 200, 1500) * lp(np.abs(p), 20) * 2) * np.sin(np.pi * t / d) ** 0.5
    if kind == 'ear': add(x, earcreak17('squish', d * 0.8) * 0.5, 0.05)
    if kind == 'all':
        for s in np.linspace(0.1, d - 0.1, 5): add(x, _knock(rng.uniform(0.5, 0.7), 1200) * 0.4, s)
        add(x, _thump(45, 0.6, 0.8), d - 0.05)
    x = _shaft(_cl(lp(x, cut), int((d + 1.0) * SR)), 1.2, 0.5)
    return norm(fades(x, 0.03, 0.3), 0.6) * (1.6 if kind == 'arm' else 1.0)
def lidhop17(n=0, last=0):
    # line 35: down there the Hark has the hiccups: a huge muffled hic far down the shaft (her hic, pitched way down, through iron
    # and stone), and the lid jumps on the rim: an iron clank, the screw rattling
    d = 1.6; x = np.zeros(int(d * SR)); big = 1.25 if last else 1.0
    h = lp(pitch(_hic_core(480), 0.34), 700) * 1.2; add(x, _shaft(_cl(h, int(1.2 * SR)), 1.3, 0.6) * big, 0.0)
    add(x, _thump(55, 0.4, 0.7) * big, 0.0)
    add(x, ringb((182, 409, 733, 1151, 1650), 0.5, 0.12) * 0.45 * big, 0.05); add(x, lp(noise(0.06), 400) * env(0.06, 0.001, 0.015) * 0.9, 0.05)
    add(x, rattle(0.25, True) * 0.12, 0.08)
    return norm(fades(x, 0.0, 0.2), 0.75)
def sigh17():  # "Gone.": her breath out, relieved
    d = 0.6; tt = t_(d); e = np.minimum(1, tt / 0.04) * np.exp(-tt / 0.22)
    x = (bp(noise(d), 800, 1500) + bp(noise(d), 1800, 2800) * 0.5) * e + formant_voice(np.linspace(430, 360, len(tt)), d, [(800, 1500, 3000), (700, 1300, 2900)], 0.13, 0.7) * e * 0.12
    return norm(fades(space(x, 0.1, ROOM17), 0.005, 0.1), 0.4)
def laugh17():  # Daniel's relieved laugh: "ha-ha-ha", breathy, falling
    x = np.zeros(int(1.1 * SR)); s = 0.0
    for k in range(4):
        L = 0.11 - 0.006 * k; tt = t_(L); f0 = (330 - 15 * k) * (1 - 0.08 * tt / L)
        add(x, formant_voice(f0, L, [(820, 1300, 2800), (760, 1250, 2700)], 0.13, 0.5) * np.sin(np.pi * tt / L) ** 1.2 * (1 - 0.15 * k), s); s += L + 0.06 + 0.01 * k
    return norm(fades(lp(hp(x, 200), 4500), 0.005, 0.05), 0.45)
def town17(dur=2.5):  # line 34: the town out after dark, talking OUT LOUD, laughing, shoes on the pavement
    d = max(0.5, dur); x = sum(voice_babble(d + 0.5, rng.uniform(110, 260), True)[:int(d * SR)] * rng.uniform(0.5, 1.0) for _ in range(5))
    x = lp(x, 3000) * 1.0
    xr = np.sqrt(np.mean(x ** 2)) + 1e-9
    for s in rng.uniform(0.1, max(0.2, d - 0.9), 2): lx = laugh(); add(x, lx * xr * 3.5 / (np.max(np.abs(lx)) + 1e-9), s)
    for s in np.sort(rng.uniform(0.05, d - 0.1, int(d * 2))): add(x, _mx(hp(click(), 1500) * 0.4, lp(noise(0.04), 600) * env(0.04, 0.001, 0.01) * 0.5) * xr * 4, s)
    return fades(rms_to(x, -30), 0.15, 0.2)
def pulse17(dur=40.0):
    # the tense pulse under the chase: a slow "lub-DUB" in the sub, a little faster as it closes in (72 -> 100 bpm), saturated so a
    # phone speaker hears its upper harmonics; fades in over 1.5 s, out over 0.8 s
    d = max(2.0, dur); x = np.zeros(int((d + 1) * SR)); s = 0.2
    while s < d - 0.3:
        u = s / d; bpm = 72 + 28 * u ** 1.3
        for off, f, a in ((0.0, 58, 0.8), (0.2, 50, 1.0)):
            L = 0.16; tt = t_(L); add(x, np.sin(2 * np.pi * np.cumsum(f * (1 + 0.5 * np.exp(-tt / 0.02))) / SR) * np.minimum(1, tt / 0.004) * np.exp(-tt / 0.05) * a, s + off)
        s += 60 / bpm
    x = x[:int(d * SR)]; x = np.tanh(x * 2.2) / 2.2; x = lp(x, 260)
    t = t_(d); x *= np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 0.8)
    return x / peak30(x)
def sting17(d=1.8):  # "...finds you.": a low dark swell (a cluster of low tones and an air swell), no stinger
    t = t_(d); u = t / d; e = np.minimum(1, t / 0.7) ** 2 * np.exp(-np.maximum(0, t - 0.9) / 0.35)
    x = sum(np.sin(2 * np.pi * f * t + k) * a for k, (f, a) in enumerate(((55, 1.0), (58.3, 0.7), (82.4, 0.5), (110, 0.3), (116.5, 0.2)))) * e
    x = np.tanh(x * 1.5) + bp(noise(d), 200, 900) * e * 0.15
    return lp(x, 900) / peak30(lp(x, 900))
def s17_amb(kind, d):
    # the quiet beds by place (cues.js ambience(): by look). THE TOWN IS SILENT AFTER DARK: crickets, a soft wind, nothing else.
    cr = lambda f=4500: lp(loop(wav('amb_night'), d), f)
    if kind == 'n17_night':   # the night street: crickets in the yards, a soft wind in the eaves
        x = rms_to(cr(), -45) + rms_to(wind(d, 1.0, 0.06, 0.18), -49)
    elif kind == 'n17_room':  # the bedroom / the kitchen at night: room tone, the crickets through the window
        x = rms_to(room(d), -48) + rms_to(cr(1600), -51)
    elif kind == 'n17_dusk':  # the sunset well (line 8): the last birds, the first crickets
        x = rms_to(cr(), -49) + lp(birds(d), 5000) * 0.08 + rms_to(wind(d, 1.0, 0.04, 0.2), -51)
    elif kind == 'n17_day':   # the day flashbacks (9, 10): the town by day, birds, hushed (memories)
        x = rms_to(lp(loop(wav('amb_suburb'), d), 3000), -46) + lp(birds(d), 5000) * 0.12
    elif kind == 'n17_morn':  # line 1 "Next morning": morning birds over the socks
        x = birds(d) * 0.22 + rms_to(lp(loop(wav('amb_suburb'), d), 3000), -48)
    elif kind == 'n17_flash': # the flashback nights (1 the mailman, 2 long ago): the same crickets, hushed, darker
        x = rms_to(cr(1300), -48) + rms_to(hp(noise(d), 3000), -64)
    else: return s15_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# levels (x the event's 'g'): set against the speech (50 ms peaks re the speech RMS after the fx bus: small object sounds
# -12..-20 dB, story hits -4..-9: the THUMPs, the SMASH, the CRASH, the SLAM are the big ones)
GAIN.update({'hic17': 0.65, 'hicbody17': 0.28, 'thump17': 0.95, 'leap17': 0.22, 'over17': 0.3, 'earcreak17': 0.3, 'sneeze17': 0.42, 'sign17': 0.4,
             'ratchet17': 0.32, 'hoo17': 0.225, 'slam17': 0.9, 'scare17': 0.38, 'slosh17': 0.25, 'gulp17': 0.3, 'glass17': 0.5, 'inhale17': 0.25,
             'strain17': 0.2, 'burst17': 0.6, 'mask17': 0.476, 'closet17': 0.45, 'roar17': 0.22, 'land17': 0.3, 'giggle17': 0.3, 'flue17': 0.32,
             'soot17': 0.25, 'feel17': 0.325, 'pat17': 0.455, 'window17': 0.75, 'shingle17': 0.5, 'sock17': 0.96, 'cat17': 0.32, 'can17': 0.91,
             'buscreak17': 0.3, 'roofcreak17': 0.576, 'sweep17': 0.63, 'brush17': 0.512, 'mmph17': 0.42, 'squeak17': 0.32, 'lidslide17': 0.35,
             'swish17': 0.375, 'echo17': 0.42, 'dive17': 0.4, 'lidhop17': 0.55, 'sigh17': 0.375, 'laugh17': 0.24, 'town17': 1.0, 'cutmute17': 0.0})
GAIN['bark'] = GAIN.get('bark', 0.5)
BED |= {'town17'}
ONE.update({'hic17': lambda e: hic17(e.get('kind', 'cute')), 'hicbody17': lambda e: hicbody17(e.get('big', 0)),
            'thump17': lambda e: thump17(e.get('kind', 'near'), e.get('roof', '')), 'leap17': lambda e: leap17(e.get('dur', 0.75)),
            'over17': lambda e: over17(e.get('dur', 0.7)), 'earcreak17': lambda e: earcreak17(e.get('kind', 'swivel'), e.get('dur', 0.9)),
            'sneeze17': lambda e: sneeze17(e.get('pre', 0.82)), 'sign17': lambda e: sign17(e.get('dur', 1.2)),
            'ratchet17': lambda e: ratchet17(e.get('dur', 1.5), e.get('clicks', []), e.get('kind', 'shut')), 'hoo17': lambda e: hoo17(),
            'slam17': lambda e: slam17(e.get('kind', 'night')), 'scare17': lambda e: scare17(), 'slosh17': lambda e: slosh17(), 'gulp17': lambda e: gulp17(),
            'glass17': lambda e: glass17(e.get('kind', 'smash')), 'inhale17': lambda e: inhale17(), 'strain17': lambda e: strain17(e.get('dur', 2.5)),
            'burst17': lambda e: burst17(), 'mask17': lambda e: mask17(), 'closet17': lambda e: closet17(), 'roar17': lambda e: roar17(),
            'land17': lambda e: land17(e.get('kind', 'feet')), 'giggle17': lambda e: giggle17(e.get('n', 0)),
            'flue17': lambda e: flue17(e.get('kind', 'near'), e.get('dur', 2.0)), 'soot17': lambda e: soot17(), 'feel17': lambda e: feel17(e.get('dur', 2.2)),
            'pat17': lambda e: pat17(e.get('n', 0)), 'window17': lambda e: window17(), 'shingle17': lambda e: shingle17(e.get('dur', 1.3)),
            'sock17': lambda e: sock17(e.get('kind', 'run')), 'cat17': lambda e: cat17(e.get('kind', 'mrrp')), 'can17': lambda e: can17(),
            'buscreak17': lambda e: buscreak17(), 'roofcreak17': lambda e: roofcreak17(), 'sweep17': lambda e: sweep17(e.get('dur', 1.5)),
            'brush17': lambda e: brush17(e.get('kind', 'lens')), 'mmph17': lambda e: mmph17(), 'squeak17': lambda e: squeak17(),
            'lidslide17': lambda e: lidslide17(e.get('dur', 0.6)), 'swish17': lambda e: swish17(),
            'echo17': lambda e: echo17(e.get('dur', 6.0), e.get('first', []), e.get('n', 100)), 'dive17': lambda e: dive17(e.get('kind', 'arm'), e.get('dur', 1.0)),
            'lidhop17': lambda e: lidhop17(e.get('n', 0), e.get('last', 0)), 'sigh17': lambda e: sigh17(), 'laugh17': lambda e: laugh17(),
            'town17': lambda e: town17(e.get('dur', 2.5)), 'cutmute17': lambda e: np.zeros(1),
            'bark': (lambda e: lp(bark(e.get('n', 1)), 1500) if e.get('far') else bark(e.get('n', 1))),
            'amb': lambda e: s17_amb(e['kind'], e.get('dur', 2.0))})
HITS.update({'pulse17': (lambda e: pulse17(e.get('dur', 40.0)), float(os.environ.get('PULSE_DB', -20.0))),
             'sting17': (lambda e: sting17(), float(os.environ.get('STING17_DB', -17.0)))})
# ---------------- s18: "Don't Move When The Music Stops" (MR. FROSTY, the jingle that stops, SHHK-PLONK, CRUNCH) ----------------
# Owner: the sound part. All synthesized here (plus the shared CC0 library in sfx/: amb_suburb, bird_*, cloth_*, whoosh_*,
# wood_knock_*, step_*). Placed by web/story/cues.js: every cue on a WORD of the voice (build/timing.json) or on a rig time that is
# itself a word time (the parks = W(...) + the shot list's offsets), object sounds gated on their source being in frame.
# THE IDEA: the jingle is the clock. It is an ORIGINAL music-box tune (composed here, not a known ice-cream-truck melody) that
# plays FROM the truck (cues.js 'frosty18' env: louder near it, a far floor when it drives off screen) and is HARD-CUT (3 ms) to
# dead silence on every stop: the music bed, the town ambience and the birds go with it (s18_finish gates them), and only the
# cherry light's ticking whir + the engine idle are left. It always restarts bright, from the top of its phrase.
#   cues.js 'frosty18' (t 0): rate (Hz), J (the jingle's positional gain), Eg (engine gain), V (truck speed m/s), R (the whir
#   gain), jw [[a, b, kind, end]] the jingle windows (kind bright | gold | soft | mem; end cut | die), sw [[a, b, kind]] the
#   silence windows (kind sil | pure: pure also mutes the fx / hits / truck buses), bw [[a, b]] the windows where the user's music
#   bed plays (never under the jingle), wild [a, b] (the light spinning wildly), wh [a, b] (the whispered last words).
TRK18 = {}
def _trk18(e): TRK18.update(e); return np.zeros(1)
def _n2f18(m): return 440.0 * 2 ** ((m - 69) / 12)
_MB18 = {}
def _mbox18(m, vel=1.0, kind='bright'):  # one music-box tine (a struck comb tooth: near-harmonic body, inharmonic high partials)
    key = (m, kind)
    if key not in _MB18:
        f = _n2f18(m); d = 1.1 if kind != 'gold' else 1.4; t = t_(d)
        x = (np.sin(2 * np.pi * f * t) * np.exp(-t / (0.62 if kind != 'gold' else 0.9))
             + 0.30 * np.sin(2 * np.pi * 2.004 * f * t + 0.3) * np.exp(-t / 0.22)
             + 0.10 * np.sin(2 * np.pi * 3.93 * f * t + 1.1) * np.exp(-t / 0.07)
             + 0.05 * np.sin(2 * np.pi * 5.41 * f * t + 2.0) * np.exp(-t / 0.035))
        x *= np.minimum(1, t / 0.0015)
        x += bp(noise(d), 2500, 9000) * np.exp(-t / 0.004) * 0.06          # the pin plucking the tooth
        _MB18[key] = x
    return _MB18[key] * vel
_TP18 = {}
def _toy18(m, vel=1.0):  # the oom-pah under it: a soft toy-piano / celesta note (rounder, shorter)
    if m not in _TP18:
        f = _n2f18(m); d = 0.6; t = t_(d)
        _TP18[m] = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) * np.exp(-t / 0.08)) * np.exp(-t / 0.2) * np.minimum(1, t / 0.003)
    return _TP18[m] * vel
# THE TUNE (original): C major, 2/4, in eighths. A A' B B' = 64 eighths (~14.5 s at 132 bpm), looped. (note, eighths)
_MEL18 = [(67, 1), (72, 1), (76, 1), (79, 1), (76, 1), (72, 1), (74, 1), (76, 1), (77, 1), (76, 1), (74, 1), (72, 1), (74, 2), (67, 2),
          (67, 1), (72, 1), (76, 1), (79, 1), (81, 1), (79, 1), (76, 1), (72, 1), (74, 1), (76, 1), (77, 1), (74, 1), (72, 3), (None, 1),
          (81, 1), (81, 1), (79, 1), (77, 1), (76, 1), (76, 1), (74, 1), (72, 1), (74, 1), (76, 1), (77, 1), (81, 1), (79, 3), (None, 1),
          (84, 1), (83, 1), (81, 1), (79, 1), (77, 1), (81, 1), (79, 1), (76, 1), (74, 1), (79, 1), (77, 1), (74, 1), (72, 2), (None, 2)]
_CH18 = [(48, 55), (48, 55), (53, 60), (43, 50), (48, 55), (45, 52), (43, 50), (48, 55),     # bass root / fifth per bar (4 eighths)
         (53, 60), (48, 55), (50, 57), (43, 50), (45, 52), (53, 60), (43, 50), (48, 55)]
_PAH18 = {48: (64, 67), 53: (65, 69), 43: (62, 65), 45: (64, 69), 50: (65, 69)}              # the "pah" dyad per root
def _tune18(n, kind='bright', bpm=132):
    # the jingle from its top (a bright restart) for n samples: melody tines + bass + pah, through the truck's horn speaker
    E8 = 60.0 / bpm / 2; x = np.zeros(n + 2 * SR); s = 0.0; k = 0; dur = n / SR
    mel = []; tt = 0
    for nt, ln in _MEL18: mel.append((tt, nt, ln)); tt += ln
    loopN = tt; cyc = 0
    while True:
        base = cyc * loopN * E8
        if base > dur: break
        for (q, nt, ln) in mel:
            t0 = base + q * E8
            if t0 > dur: break
            if nt is not None:
                v = 1.0 if (cyc or q) else 1.35                                             # the bright accent on the restart
                v *= 0.92 + 0.08 * ((q % 4) == 0)
                add(x, _mbox18(nt, v, kind), t0)
                if cyc == 0 and q == 0: add(x, _mbox18(nt + 12, 0.45, kind), t0); add(x, _mbox18(nt + 17, 0.3, kind), t0 + 0.002)   # the sparkle
        for b in range(loopN // 4):
            t0 = base + b * 4 * E8
            if t0 > dur: break
            r, f5 = _CH18[b % len(_CH18)]
            add(x, _toy18(r, 0.55), t0); add(x, _toy18(f5, 0.42), t0 + 2 * E8)
            for j in (1, 3):
                for m in _PAH18.get(r, (64, 67)): add(x, _toy18(m, 0.16), t0 + j * E8)
        cyc += 1
    x = x[:n]
    if kind in ('bright', 'die'):   # the horn speaker on the truck's side: band-limited, a little pushed, a slow wow
        x = np.tanh(hp(lp(x, 6800, 2), 260, 2) * 1.2) / 1.2
    elif kind == 'gold':            # golden hour, Mia runs the music: warmer, softer edges
        x = lp(hp(x, 180, 2), 4200, 2)
    elif kind == 'soft':            # the last line: soft, far
        x = lp(hp(x, 220, 2), 3600, 2) * 0.8
    elif kind == 'mem':             # the memory insert: thin, like an old recording
        x = np.tanh(bp(x, 480, 2800, 2) * 2.0) / 2.0 + rms_to(hp(noise(dur), 3000), -52) * (np.max(np.abs(x)) or 1)
    return space(x, 0.12, (29, 53, 83))
_CAL18 = {}
def _cal18():  # the RMS of the bright tune (one 64-eighth loop): the jingle's level reference
    if 'c' not in _CAL18: _CAL18['c'] = np.sqrt(np.mean(_tune18(int(14.5 * SR), 'bright') ** 2)) + 1e-9
    return _CAL18['c']
def _tapestop18(x, d=0.16):  # the plug pulled mid-note: the music slides down and dies (varispeed to zero)
    n = int(d * SR); r = np.linspace(1.0, 0.0, n) ** 1.3; ph = np.cumsum(r); idx = np.clip(ph.astype(int), 0, len(x) - 1)
    return x[idx] * np.linspace(1, 0, n) ** 0.5
def jingle18(n, jw, J, rate):
    # every window of the jingle, rendered from its top, positional gain J (a far one is darker), cut HARD (3 ms) at its end
    out = np.zeros(n); ramp = int(0.003 * SR); tg = np.arange(len(J)) / rate
    for a, b, kind, end in jw:
        ia, ib = int(a * SR), min(n, int(b * SR))
        if ib - ia < int(0.05 * SR): continue
        L = ib - ia + (int(0.3 * SR) if end == 'die' else 0)
        y = _tune18(L, kind, 112 if kind == 'gold' else 132)
        if kind != 'bright' and kind != 'die': y *= _cal18() / (np.sqrt(np.mean(y ** 2)) + 1e-9)   # every kind at the bright tune's level (then g)
        g = np.interp((ia + np.arange(L)) / SR, tg, J) if kind in ('bright', 'die') else np.full(L, {'gold': 1.0, 'soft': 0.62, 'mem': 0.45}.get(kind, 0.8))
        if kind in ('bright', 'die'):
            k = np.clip((g - 0.32) / 0.45, 0, 1); y = y * k + lp(y, 2200, 2) * (1 - k)    # far = darker
        y = y * g
        body = y[:ib - ia].copy(); body[:ramp] *= np.linspace(0, 1, ramp)
        if end == 'die': tail = _tapestop18(y[ib - ia:], 0.16); body = np.concatenate([body, tail])
        else: body[-ramp:] *= np.linspace(1, 0, ramp)
        body = body[:n - ia]; out[ia:ia + len(body)] += body
    return out
def _interp18(n, arr, rate): return np.interp(np.arange(n) / SR, np.arange(len(arr)) / rate, arr) if len(arr) else np.zeros(n)
def truckbed18(n, T):
    # the truck's own beds, positional (cues.js env): the engine (idle putter -> driving rumble + tyres with speed V) and the
    # cherry light's motor: a ticking whir (rotation ~1.4 Hz, faster in `wild`)
    rate = T.get('rate', 30); Eg = _interp18(n, T.get('Eg', []), rate); V = _interp18(n, T.get('V', []), rate); R = _interp18(n, T.get('R', []), rate)
    tt = np.arange(n) / SR; out = np.zeros(n)
    if np.max(Eg) > 0.01:
        f = 24 + 3.4 * np.clip(V, 0, 10); ph = np.cumsum(f / SR) * 2 * np.pi
        pulse = (0.5 + 0.5 * np.cos(ph)) ** 6 * (0.75 + 0.25 * np.cos(ph * 0.5 + 0.7))       # 4 cylinders, uneven
        eng = lp(pulse * (0.6 + 0.4 * lp(noise(n / SR), 60)) + 0.15 * np.sin(ph * 2), 520, 2) + 0.25 * lp(noise(n / SR), 140, 2) * pulse
        eng += bp(noise(n / SR), 700, 2400) * pulse * 0.04                                    # the tappets / the loose body panels
        tyre = lp(noise(n / SR), 380 + 90 * np.clip(V, 0, 8).mean(), 2) * np.clip(V / 6, 0, 1.2)
        out += rms_to(eng, -30) * Eg + rms_to(tyre, -31) * Eg * np.clip(V / 4, 0, 1)
    if np.max(R) > 0.01:
        w0, w1 = T.get('wild', [1e9, 1e9])[:2]
        fr = np.where((tt >= w0) & (tt < w1), 3.6, 1.4); rph = np.cumsum(fr / SR)
        hum = np.sin(2 * np.pi * 148 * tt) + 0.5 * np.sin(2 * np.pi * 296 * tt + 0.4) + 0.25 * np.sin(2 * np.pi * 444 * tt)
        gear = bp(noise(n / SR), 900, 1500, 2) * (0.6 + 0.4 * np.cos(2 * np.pi * rph))
        whir = hum * (0.7 + 0.3 * np.cos(2 * np.pi * rph)) * 0.5 + gear * 1.4
        tick = np.zeros(n); edges = np.flatnonzero(np.diff(np.floor(rph * 2)) > 0)
        tk = bp(noise(0.012), 2200, 7000) * np.exp(-t_(0.012) / 0.0025)
        for j, e in enumerate(edges): c = tk * (1.0 if j % 2 else 0.55); tick[e:e + len(c)] += c[:n - e]
        out += (rms_to(whir, -31) + rms_to(tick, -31) * 2.2) * R
    return out
# ---- one-shots (unit-ish peaks; GAIN sets the level against the speech) ----
def _metal18(d, fs, dec):  # a struck metal bowl / tube
    return ringb(fs, d, dec)
def _tinkle18(d=1.2, rate=45, lo=3500, hi=9500, dec=0.45):  # rainbow sprinkles pattering down: tiny candy ticks, thinning out
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n + SR // 10)
    p = rate * np.exp(-t / dec) / SR; hits = np.flatnonzero(rng.random(n) < p)
    for h in hits:
        L = int(rng.uniform(0.003, 0.008) * SR); tc = np.arange(L) / SR; f = rng.uniform(lo, hi)
        c = (np.sin(2 * np.pi * f * tc) * 0.6 + rng.standard_normal(L) * 0.4) * np.exp(-tc / 0.0018) * rng.uniform(0.2, 1.0)
        x[h:h + L] += c
    return x[:n]
def shhk18(pre=0.18, kind='air'):
    # SCOOP: "SHHK" (the scoop head whipping down: a metal-on-air rasp + a sliding hinge) peaking at `pre`, then "PLONK" (the
    # hemisphere snapping shut: a hollow steel bowl, a rubbery drop in pitch, a low body), then the sprinkles falling (kind
    # glasses: some patter on the lens; road / air: onto the asphalt / out of the air)
    d = pre + 1.9; x = np.zeros(int(d * SR)); t = t_(pre)
    sh = bp(noise(pre), 2200, 9000) * (t / pre) ** 2.2 + _bank(noise(pre), (1850, 3150, 4700), 0.03) * (t / pre) ** 3 * 0.8
    sh += bp(pitch(fit(wav('whoosh_2'), int(0.5 * SR)), 1.6)[:len(t)], 600, 6000) * (t / pre) ** 1.5 * 0.6 if len(t) else 0
    add(x, sh, 0.0)
    tp = t_(0.9); f = 430 * (0.72 + 0.28 * np.exp(-tp / 0.06))
    plonk = np.sin(2 * np.pi * np.cumsum(f / SR)) * np.exp(-tp / 0.16) * 0.9 + _metal18(0.9, (612, 1290, 2105, 3020, 4170), 0.22) * 0.55
    plonk = _mx(plonk + bp(noise(0.9), 1500, 6000) * np.exp(-tp / 0.006) * 0.6, _thump(95, 0.4, 0.9))
    add(x, plonk, pre)
    tk = _tinkle18(1.3, 55 if kind != 'glasses' else 70, dec=0.5); add(x, tk * (0.45 if kind != 'glasses' else 0.6), pre + 0.12)
    if kind == 'glasses': add(x, _tinkle18(0.5, 30, 5000, 11000, 0.2) * 0.5, pre + 0.06)
    return norm(fades(x, 0.003, 0.2), 0.9)
def crunch18():
    # CRUNCH: the scoop bites its own truck: sheet metal buckling (a dense crackle train), a deep body blow, a groan of the frame
    d = 1.6; t = t_(d); x = np.zeros(len(t))
    imp = (rng.random(len(t)) < 900 * np.exp(-t / 0.35) / SR) * rng.uniform(0.2, 1, len(t)) ** 1.5
    x += bp(imp, 300, 5000) * 4 + _bank(imp, (420, 880, 1530, 2400), 0.05) * 3
    x += lp(noise(d), 160) * env(d, 0.002, 0.12) * 2.0; add(x, _thump(58, 0.9, 1.6), 0.0)
    gr = _stick(1.1, 40, 140) ; gr = _bank(gr, (190, 410, 760), 0.06) * 3; add(x, gr * np.linspace(1, 0.2, len(gr)), 0.15)
    return norm(fades(x, 0.002, 0.3), 0.95)
def fold18(dur=1.6):
    # "Folded like a lawn chair": aluminium tubes clacking shut one after another (faster), a spring, the shrink whoosh down
    d = max(0.8, dur); x = np.zeros(int((d + 0.6) * SR)); s = 0.0; gap = d / 4.2
    for k in range(6):
        c = _mx(_metal18(0.25, (1650 * (1 + 0.07 * k), 2840, 4060), 0.05) * env(0.25, 0.001, 0.05), _knock(1.4 + 0.1 * k, 4000) * 0.6)
        add(x, c * (0.8 + 0.2 * rng.random()), s); s += gap * (0.85 ** k)
    tt = t_(d); wh = bp(noise(d), 300, 3000) * np.sin(np.pi * tt / d) ** 2; f = 900 * np.exp(-tt / (d * 0.5)) + 120
    wh += np.sin(2 * np.pi * np.cumsum(f / SR)) * np.sin(np.pi * tt / d) * 0.15
    add(x, wh * 0.5, 0.05)
    return norm(fades(x, 0.003, 0.1), 0.8)
def plop18():  # the one little cone lands on the road: a crisp waffle "plok", two little bounces, the cherry's tiny plink
    x = np.zeros(int(1.0 * SR))
    for s, a in ((0.0, 1.0), (0.21, 0.45), (0.36, 0.22)):
        add(x, _mx(_knock(1.9, 5000) * 0.8, bp(noise(0.05), 1500, 6000) * env(0.05, 0.001, 0.008)) * a, s)
    add(x, ringb((2350, 4900, 7100), 0.5, 0.12) * 0.25, 0.01)
    return norm(x, 0.7)
def crack18():  # the cone cracks open: a crisp waffle crack, a frosty hiss + ice tinkle as the cold puffs out
    x = np.zeros(int(1.6 * SR)); add(x, crunch(True) * 1.2, 0.0); add(x, crunch(True) * 0.7, 0.07)
    tt = t_(1.2); hs = bp(noise(1.2), 3000, 9000) * np.minimum(1, tt / 0.03) * np.exp(-tt / 0.35)
    add(x, hs * 0.5, 0.05); add(x, _tinkle18(1.0, 30, 4000, 9000, 0.35) * 0.4, 0.1)
    return norm(x, 0.75)
def brake18(dur=0.8):  # the brakes: a squeal that swells and stops, a soft "pssht" of air
    d = max(0.4, dur); t = t_(d); u = t / d
    f = 2950 * (1 + 0.03 * np.sin(2 * np.pi * 7 * t)) * (1 + 0.04 * u)
    sq = (np.sin(2 * np.pi * np.cumsum(f / SR)) + 0.3 * np.sin(4 * np.pi * np.cumsum(f / SR))) * np.sin(np.pi * np.clip(u * 1.05, 0, 1)) ** 0.8 * (0.6 + 0.4 * slow(d, 6, 0.3, 1.0))
    x = np.zeros(int((d + 0.7) * SR)); add(x, sq * 0.6, 0.0)
    tp = t_(0.55); add(x, bp(noise(0.55), 1500, 7000) * np.minimum(1, tp / 0.01) * np.exp(-tp / 0.15) * 0.7, d - 0.05)
    return norm(fades(x, 0.01, 0.1), 0.6)
def park18():  # the park: the body dips and bounces on its springs (a coil "boing" creak, two cycles), a heavy body thunk
    d = 0.9; t = t_(d); x = _thump(70, 0.5, 1.2)
    osc = np.sin(2 * np.pi * 3.3 * t) * np.exp(-t / 0.25)
    cr = _bank(_stick(d, 30, 90) * np.abs(osc), (330, 720, 1180), 0.05) * 2.2
    x = _mx(x, cr * 0.8, ringb((140, 310), d, 0.12) * 0.3 * np.abs(osc))
    return norm(fades(x, 0.002, 0.1), 0.8)
def relay18():  # the headlight eyes flick on: a relay clunk and the lamps' hum swelling
    d = 0.6; t = t_(d); x = _mx(bp(noise(0.03), 1500, 6000) * env(0.03, 0.0005, 0.005), np.sin(2 * np.pi * 120 * t) * np.minimum(1, t / 0.12) * np.exp(-t / 0.35) * 0.25)
    return norm(x, 0.5)
def servo18(kind='unfold', dur=1.0):
    # the 3-joint scoop arm: a toy-robot servo whine gliding (unfold: up; retract: down; turn: slow and creaking), gear ticks,
    # a hydraulic hiss, one clunk per joint locking
    d = max(0.3, dur); t = t_(d); u = t / d
    f0, f1 = {'unfold': (260, 520), 'retract': (520, 240), 'turn': (180, 240)}.get(kind, (260, 520))
    f = f0 + (f1 - f0) * u; ph = np.cumsum(f / SR)
    w = (2 * (ph % 1) - 1) * 0.5 + np.sin(2 * np.pi * 2 * ph) * 0.3
    w = bp(w, 200, 2600) * np.sin(np.pi * u) ** 0.4
    w += bp(noise(d), 2500, 6000) * 0.08 * np.sin(np.pi * u) + bp(_stick(d, 40, 80), 1200, 4000) * 0.3
    x = np.zeros(int((d + 0.3) * SR)); add(x, w, 0.0)
    for s in ((0.33, 0.66, 0.98) if kind != 'turn' else (0.97,)): add(x, _mx(_knock(0.8, 2500) * 0.5, _thump(110, 0.2, 0.3)), s * d)
    if kind == 'turn': add(x, _bank(_stick(d, 25, 70), (240, 530, 980), 0.05) * 2.5 * np.sin(np.pi * u), 0.0)
    return norm(fades(x, 0.02, 0.1), 0.6)
def sniff18(dur=1.6):  # the scoop sniffing side to side: little servo chirps left-right and bellows "snf" puffs
    d = max(0.5, dur); x = np.zeros(int((d + 0.3) * SR)); s = 0.0; k = 0
    while s < d:
        c = servo18('unfold' if k % 2 else 'retract', 0.22) * 0.5; add(x, c, s)
        tp = t_(0.12); add(x, bp(noise(0.12), 900, 3500) * np.sin(np.pi * tp / 0.12) ** 2 * 0.5, s + 0.05)
        s += 0.32; k += 1
    return norm(fades(x, 0.01, 0.1), 0.5)
def eyes18():  # the headlight eyes go WIDE: a rising lamp "bwomm" and a glassy tink
    d = 0.7; t = t_(d); f = 280 + 520 * (1 - np.exp(-t / 0.15))
    x = np.sin(2 * np.pi * np.cumsum(f / SR)) * np.minimum(1, t / 0.05) * np.exp(-t / 0.3) * 0.6 + ringb((3100, 5200), d, 0.1) * 0.15
    return norm(x, 0.5)
def yank18(kind='small'):
    # a plug pulled out of its socket. small (the TV / the toaster / the blender): the prongs' friction "thwip", a click, a tiny
    # spark; big (the truck's yellow plug): a fat rubber + brass pull, a big electric POP with crackling sparks, the cable whipping
    if kind == 'big':
        x = np.zeros(int(1.4 * SR)); tt = t_(0.12); add(x, bp(noise(0.12), 400, 2500) * (tt / 0.12) ** 2 * 0.8, 0.0)
        add(x, _mx(_thump(60, 0.6, 1.6), _thump(120, 0.3, 0.7)), 0.12)
        tp = t_(0.5); sp = (rng.random(len(tp)) < 600 * np.exp(-tp / 0.12) / SR) * rng.uniform(0.3, 1, len(tp)); add(x, bp(sp, 1500, 9000) * 3, 0.12)
        add(x, bp(noise(0.05), 300, 6000) * env(0.05, 0.0005, 0.01) * 1.5, 0.12)
        wh = fit(wav('whoosh_1'), int(0.4 * SR)); add(x, bp(pitch(wh, 1.3), 400, 5000) * 0.6, 0.15)
        add(x, _mx(_knock(0.7, 3000) * 0.6, bp(noise(0.04), 800, 5000) * env(0.04, 0.0005, 0.008)), 0.48)   # the cable end slaps the road
        return norm(x, 0.95)
    x = np.zeros(int(0.5 * SR)); tt = t_(0.09)
    add(x, bp(noise(0.09), 1200, 5000) * (tt / 0.09) * 0.5, 0.0)
    add(x, _mx(bp(noise(0.02), 1500, 8000) * env(0.02, 0.0003, 0.003) * 1.2, _knock(1.6, 5000) * 0.3), 0.09)
    sp = (rng.random(int(0.08 * SR)) < 300 / SR).astype(float); add(x, bp(sp, 3000, 9000) * 2.0, 0.09)
    return norm(x, 0.7)
def tv18(dur=2.0, cut=None):  # the game on TV (the last second): a crowd roaring up + a commentator through a small speaker; cut DEAD
    d = max(0.5, dur); tt = t_(d); n = len(tt)
    crowd = bp(noise(d), 450, 2800) * (0.5 + 0.5 * np.clip(tt / d, 0, 1) ** 1.5) * (0.8 + 0.2 * slow(d, 2, 0, 1))
    call = voice_babble(d, 150, True)[:n] if d > 0.3 else np.zeros(n)
    x = bp(crowd * 0.7 + fit(call, n) * 1.2, 300, 3600) + np.sin(2 * np.pi * 15734 * tt) * 0.0
    x = np.tanh(x * 1.5) / 1.5
    if cut is not None:
        c = int(cut * SR); x[c:] = 0; add(x, bp(noise(0.05), 80, 600) * env(0.05, 0.0005, 0.02) * 0.8, cut)   # the CRT "bvt"
    return norm(fades(x, 0.05, 0.0 if cut is not None else 0.1), 0.6)
def blender18(dur=1.5, cut=None):
    # the blender: the motor screaming + the smoothie churning; on the yank the motor spins down, the lid POPS, the jet hisses
    d = max(0.5, dur); tt = t_(d); n = len(tt); c = int((cut if cut is not None else d) * SR)
    f = np.full(n, 190.0); f[c:] = 190 * np.exp(-(tt[c:] - tt[c]) / 0.18)
    ph = np.cumsum(f / SR); mot = (2 * (ph % 1) - 1) + 0.5 * np.sin(2 * np.pi * 3 * ph)
    mot = bp(mot, 150, 5000) * (1 + 0.15 * slow(d, 5, -1, 1)); a = np.ones(n); a[c:] = np.exp(-(tt[c:] - tt[c]) / 0.12)
    churn = lp(noise(d), 900) * (0.7 + 0.3 * np.sin(2 * np.pi * 7 * tt)) * a
    x = (mot * 0.5 + churn * 1.0) * a
    if cut is not None:
        add(x, yank18('small') * 0.8, cut - 0.09)
        add(x, _mx(bp(noise(0.04), 700, 4000) * env(0.04, 0.0005, 0.008) * 1.5, np.sin(2 * np.pi * 620 * t_(0.05)) * np.exp(-t_(0.05) / 0.01)), cut + 0.12)   # the lid POP
        tj = t_(0.45); add(x, bp(noise(0.45), 1500, 7000) * np.sin(np.pi * tj / 0.45) * 0.6, cut + 0.2)                                              # the jet
    return norm(fades(x, 0.05, 0.05), 0.7)
def splat18():  # pink smoothie slapping the ceiling, then dripping
    x = np.zeros(int(2.2 * SR)); add(x, splat() * 1.0, 0.0); add(x, drip(2.0) * 0.6, 0.35); return norm(x, 0.7)
def toaster18(cut=0.6):  # the toaster's element ticking and humming, the plug yanked, the toast sinking with a dead spring clack
    d = cut + 0.9; tt = t_(d); c = int(cut * SR); hum = np.sin(2 * np.pi * 100 * tt) * 0.15 + bp(noise(d), 2000, 6000) * 0.03; hum[c:] = 0
    x = hum.copy(); add(x, yank18('small') * 0.9, cut - 0.09)
    add(x, _mx(_metal18(0.4, (900, 2100, 3400), 0.06) * 0.5, rattle(0.35, True)[:int(0.4 * SR)] * 0.3), cut + 0.12)
    return norm(fades(x, 0.05, 0.05), 0.6)
def bee18(dur=1.0, kind='fly'):  # a bumble bee: a buzzing saw with wingbeat flutter, swelling as it comes; land: stops on a tick
    d = max(0.2, dur); tt = t_(d); f = 205 * (1 + 0.04 * slow(d, 3, -1, 1)) * (1 + 0.012 * np.sin(2 * np.pi * 9 * tt))
    ph = np.cumsum(f / SR); b = (2 * (ph % 1) - 1) + 0.4 * np.sin(4 * np.pi * ph)
    b = bp(b, 180, 3500) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * tt))
    a = {'fly': np.sin(np.pi * np.clip(tt / d, 0, 1)) ** 0.5, 'land': np.minimum(1, tt / 0.15), 'off': np.minimum(1, tt / 0.06) * np.exp(-tt / (d * 0.6))}[kind]
    x = np.zeros(int((d + 0.1) * SR)); add(x, b * a, 0.0)
    if kind == 'land': x[int(d * SR) - int(0.004 * SR):int(d * SR)] *= np.linspace(1, 0, int(0.004 * SR)); x[int(d * SR):] = 0; add(x, ringb((4200, 6900), 0.08, 0.02) * 0.2, d)
    return norm(fades(x, 0.01, 0.005), 0.5)
def balloon18(kind='slip'):  # a rubber balloon: a squeaky rub (slip: the string through her fingers + the rub; back: it bumps into her hand)
    sq = squeak(0.3); sq = pitch(sq, 1.25); tt = t_(len(sq) / SR)
    x = np.zeros(int(0.8 * SR)); add(x, sq * 0.8, 0.0)
    if kind == 'slip': add(x, bp(noise(0.15), 2500, 8000) * np.sin(np.pi * t_(0.15) / 0.15) * 0.25, 0.0)
    else: add(x, lp(noise(0.08), 400) * env(0.08, 0.002, 0.02) * 0.8, 0.05)
    return norm(x, 0.5)
def orange18(dur=1.2):  # an orange rolling out of the bag across the asphalt: a soft grainy roll, bump, bump
    d = max(0.4, dur); tt = t_(d); x = np.zeros(int((d + 0.3) * SR))
    add(x, lp(noise(d), 700) * (0.25 + 0.15 * np.sin(2 * np.pi * 5 * tt)) * np.minimum(1, tt / 0.05), 0.0)
    for s in (0.0, 0.32, 0.58, 0.8):
        if s < d: add(x, _mx(_thump(150, 0.2, 0.7), bp(noise(0.03), 500, 3000) * env(0.03, 0.001, 0.006) * 0.4), s)
    return norm(fades(x, 0.01, 0.1), 0.5)
def bag18(kind='carry', dur=1.5):  # paper grocery bags: carry (rustles at the walking rhythm), shake (a trembling crinkle), drop (a slide + a thud)
    d = max(0.3, dur); tt = t_(d); n = len(tt)
    cr = (rng.random(n) < 260 / SR) * rng.uniform(0.2, 1, n); cr = bp(cr, 1500, 7000) * 3 + bp(noise(d), 1000, 4000) * 0.08
    if kind == 'carry': a = 0.5 + 0.5 * np.abs(np.sin(2 * np.pi * 0.95 * tt)) ** 3
    elif kind == 'shake': a = (0.3 + 0.7 * np.abs(np.sin(2 * np.pi * 7 * tt))) * np.clip(tt / d, 0.2, 1)
    else: a = np.exp(-tt / 0.2)
    x = np.zeros(n + int(0.4 * SR)); add(x, cr * a, 0.0)
    if kind == 'drop': add(x, _mx(_thump(90, 0.35, 1.0), crunch(True) * 0.3), min(d, 0.25))
    return norm(fades(x, 0.02, 0.05), 0.5)
def vault18():  # a picket-fence vault: hands slap the top rail, the wood creaks, sneakers land on the grass
    x = np.zeros(int(1.0 * SR)); add(x, _mx(_knock(1.1, 3500) * 0.8, _knock(1.25, 3500) * 0.6), 0.0); add(x, creak(0.35, 300, 1500)[:int(0.35 * SR)] * 0.4, 0.05)
    add(x, fit(wav('cloth_2'), int(0.4 * SR)) * 0.4, 0.1); add(x, step('grass', 1, True) * 1.2, 0.55); add(x, step('grass', 1, True), 0.63)
    return norm(x, 0.7)
def sprinkler18(dur=1.5):  # the backyard sprinkler: the impact "tch-tch-tch", the spray hiss, water pattering on the kids
    d = max(0.4, dur); tt = t_(d); x = np.zeros(int((d + 0.2) * SR))
    add(x, bp(noise(d), 2500, 9000) * 0.25 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.38 * tt)), 0.0)
    s = 0.03
    while s < d: add(x, bp(noise(0.03), 1200, 6000) * env(0.03, 0.0005, 0.006) * 0.9, s); s += 0.125
    add(x, _tinkle18(d, 60, 1500, 5000, 9e9) * 0.35, 0.0)
    return norm(fades(x, 0.03, 0.08), 0.5)
def wagon18(dur=2.0, stop=0):  # Mia's little red wagon: plastic wheels rumbling, the tub rattling, the handle clinking; stop: it rolls to a halt
    d = max(0.3, dur); tt = t_(d); n = len(tt); v = np.ones(n) if not stop else np.clip(1 - tt / d, 0, 1) ** 0.7
    rum = lp(noise(d), 500) * (0.6 + 0.4 * slow(d, 4, 0, 1)) * v
    rat = rattle(d, True)[:n] * v ** 1.5
    x = rum * 0.8 + fit(rat, n) * 0.6
    if stop: add(x, _knock(1.3, 3000) * 0.3, d - 0.05)
    return norm(fades(x, 0.03, 0.08), 0.55)
def pigeon18(kind='off'):  # peck: tiny taps on the asphalt; off: the clatter of a pigeon taking off (fast small wing claps) + a coo (back)
    if kind == 'peck':
        x = np.zeros(int(1.0 * SR))
        for s in (0.0, 0.22, 0.47, 0.7): add(x, bp(noise(0.01), 2500, 7000) * env(0.01, 0.0003, 0.002), s)
        return norm(x, 0.35)
    x = np.zeros(int(1.6 * SR)); s = 0.0
    for k in range(12): add(x, wingflap(0.25, 1.0) * (1 - k / 14), s); s += 0.085
    if kind == 'back':
        tt = t_(0.5); f = 390 * (1 + 0.15 * np.sin(np.pi * tt / 0.5)); add(x, lp(np.sin(2 * np.pi * np.cumsum(f / SR)) * np.sin(np.pi * tt / 0.5) ** 2, 900) * 0.4, 0.9)
    return norm(x, 0.6)
def seatbelt18():  # the dog clicks his seatbelt: webbing zip, buckle click-clack, the tag jingling
    x = np.zeros(int(0.8 * SR)); tt = t_(0.25); add(x, bp(noise(0.25), 1500, 5000) * np.sin(np.pi * tt / 0.25) * 0.3, 0.0)
    add(x, _metal18(0.15, (2600, 4100, 6200), 0.02) * env(0.15, 0.0003, 0.02) * 1.2, 0.25); add(x, _metal18(0.15, (2200, 3700), 0.02) * env(0.15, 0.0003, 0.02), 0.31)
    add(x, ringb((5200, 6800, 8100), 0.4, 0.08) * 0.2, 0.33)
    return norm(x, 0.6)
def swish18(): return norm(fades(_cl(wav('cloth_0'), int(0.35 * SR)), 0.005, 0.1), 0.4)
def exhale18():  # two kids breathing out at once ("We breathed")
    x = np.zeros(int(1.0 * SR)); add(x, sigh17(), 0.0); add(x, pitch(sigh17(), 1.15) * 0.8, 0.08); return norm(x, 0.5)
def rev18():  # the engine pulls away: revs up, a gear, the tyres starting to roll
    d = 1.5; tt = t_(d); f = 28 + 34 * np.clip(tt / 0.8, 0, 1) - 10 * np.clip((tt - 0.8) / 0.2, 0, 1) + 8 * np.clip((tt - 1.0) / 0.5, 0, 1)
    ph = np.cumsum(f / SR) * 2 * np.pi; p = (0.5 + 0.5 * np.cos(ph)) ** 6
    x = lp(p * (0.6 + 0.4 * lp(noise(d), 60)), 700) + lp(noise(d), 500) * np.clip(tt / d, 0, 1) * 0.3
    return norm(fades(x, 0.05, 0.3), 0.6)
def skid18():  # sneakers squeak to a dead stop (the freeze mid-sprint)
    x = np.zeros(int(0.5 * SR)); add(x, pitch(squeak(0.22), 1.6) * 0.6, 0.0); add(x, pitch(squeak(0.18), 1.8) * 0.5, 0.05); return norm(x, 0.45)
def frost18():  # frost in his eyebrows: a tiny icy shimmer
    return norm(_tinkle18(1.2, 25, 5000, 11000, 0.5) + bp(noise(1.2), 5000, 10000) * np.exp(-t_(1.2) / 0.4) * 0.05, 0.3)
def thud18(kind='wagon'):  # Dad drops out of the cone into the wagon: a body thud, the tub's creak, the bag rustle
    x = np.zeros(int(0.9 * SR)); add(x, norm(wav('bodyfall_0'), 0.8), 0.0); add(x, rattle(0.4, True)[:int(0.4 * SR)] * 0.4, 0.02); add(x, bag18('drop', 0.3) * 0.4, 0.05)
    return norm(x, 0.8)
def knob18():  # the big red MUSIC knob turned off: ratchet detents, a heavy click
    x = np.zeros(int(0.5 * SR))
    for k, s in enumerate((0.0, 0.05, 0.1, 0.15)): add(x, bp(noise(0.012), 2000, 7000) * env(0.012, 0.0003, 0.002) * 0.5, s)
    add(x, _mx(_knock(1.5, 4000) * 0.7, bp(noise(0.02), 1500, 6000) * env(0.02, 0.0003, 0.004)), 0.2)
    return norm(x, 0.6)
def kidsq18(dur=3.0):  # the queue of kids at the new truck: happy chatter, far
    return fades(rms_to(lp(kids(max(0.5, dur)), 3500), -44), 0.3, 0.3)
def s18_amb(kind, d):
    # the town beds by look (cues.js ambience()): f18_day the sunny pastel street (the suburb + birds), f18_room the house / the
    # school by day (room tone, birds through the window), f18_flash the paperboy memory (hushed), f18_gold golden hour (evening
    # birds, far kids), f18_off: the silences (NOTHING: the town holds its breath; s18_finish also gates the bed bus hard)
    if kind == 'f18_off': return np.zeros(int(d * SR))
    if kind == 'f18_day': x = rms_to(lp(loop(wav('amb_suburb'), d), 6000), -42) + birds(d) * 0.2
    elif kind == 'f18_room': x = rms_to(room(d), -47) + lp(birds(d), 4000) * 0.08
    elif kind == 'f18_flash': x = rms_to(lp(loop(wav('amb_suburb'), d), 2500), -46) + lp(birds(d), 3000) * 0.08
    elif kind == 'f18_gold': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -44) + birds(d) * 0.12 + rms_to(lp(kids(d), 2500), -50)
    else: return s17_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
def _gate18(n, wins, ramp=0.003):  # 1 outside the windows, 0 inside, `ramp` s edges (a HARD cut, de-clicked)
    g = np.ones(n); r = max(1, int(ramp * SR))
    for w in wins:
        a, b = int(w[0] * SR), min(n, int(w[1] * SR))
        if b <= a: continue
        g[a:b] = 0
        if a - r >= 0: g[a - r:a] = np.minimum(g[a - r:a], np.linspace(1, 0, r))
        if b + r <= n: g[b:b + r] = np.minimum(g[b:b + r], np.linspace(0, 1, r))
    return g
def s18_finish(n, music, bed, fx, hits, voice, v_rms):
    # (called by the mix below) the s18 music + silences: the user's bed only in bw; the jingle (flat ~10 dB under the speech when
    # near, positional); the beds gated hard to silence in sw (birds off); 'pure' windows also empty fx / hits / the truck
    T = TRK18; X = np.zeros(n)
    if not T: return music, bed, fx, hits, voice, X
    sw = T.get('sw', []); pure = [w for w in sw if (w[2] if len(w) > 2 else '') == 'pure']
    if T.get('bw'):   # the user's music bed: only inside bw
        bw = T['bw']; off = []; last = 0.0
        for a, b in bw: off.append([last, a]); last = b
        off.append([last, n / SR + 1]); music = music * _gate18(n, off, 0.004)
    else: music = music * 0.0
    bed = bed * _gate18(n, sw, 0.003)
    J = jingle18(n, T.get('jw', []), np.array(T.get('J', [0.0])), T.get('rate', 30))
    JDB = float(os.environ.get('JINGLE_DB', -10.0))
    # level: the jingle's NEAR level (J = 1) is JDB re the speech RMS (the music bed's rule: flat, no ducking); J scales it down
    J *= v_rms * 10 ** (JDB / 20) / _cal18()
    X = J + truckbed18(n, T) * v_rms * float(os.environ.get('TRUCK_K', 1.0))
    pg = _gate18(n, pure, 0.003); fx = fx * pg; hits = hits * pg; X = X * pg; bed = bed * pg; music = music * pg
    if T.get('wh') and os.environ.get('WHISPER37', '1') != '0':   # the last words whispered (the placeholder voice is not)
        a, b = int(T['wh'][0] * SR), min(n, int(T['wh'][1] * SR))
        if b - a > int(0.2 * SR):
            seg = voice[a:b].astype(np.float64); w = _whisper(seg); w = w / (np.sqrt(np.mean(w ** 2)) + 1e-9) * np.sqrt(np.mean(seg ** 2)) * 0.9
            xf = int(0.012 * SR); r = np.linspace(0, 1, xf); w[:xf] = seg[:xf] * (1 - r) + w[:xf] * r; w[-xf:] = seg[-xf:] * r[::-1] + w[-xf:] * (1 - r[::-1])
            voice = voice.copy(); voice[a:b] = w
    print(f's18: jingle {len(T.get("jw", []))} windows ({JDB} dB re speech near), silences {len(sw)} ({sum(w[1] - w[0] for w in sw):.1f} s, {len(pure)} pure), '
          f'music bed {len(T.get("bw", []))} windows ({sum(b - a for a, b in T.get("bw", [])):.1f} s)')
    return music, bed, fx, hits, voice, X
GAIN.update({'frosty18': 0.0, 'shhk18': 0.85, 'crunch18': 0.95, 'fold18': 0.5, 'plop18': 0.45, 'crack18': 0.5, 'brake18': 0.3, 'park18': 0.45,
             'relay18': 0.22, 'servo18': 0.26, 'sniff18': 0.3, 'eyes18': 0.25, 'yank18': 0.55, 'tv18': 0.4, 'blender18': 0.42, 'splat18': 0.5,
             'toaster18': 0.35, 'bee18': 0.3, 'balloon18': 0.35, 'orange18': 0.42, 'bag18': 0.3, 'vault18': 0.42, 'sprinkler18': 0.35, 'wagon18': 0.3,
             'pigeon18': 0.35, 'seatbelt18': 0.4, 'swish18': 0.3, 'exhale18': 0.3, 'rev18': 0.35, 'skid18': 0.3, 'frost18': 0.3, 'thud18': 0.45,
             'knob18': 0.42, 'kidsq18': 1.0, 'tinkle18': 0.35})
BED |= {'kidsq18'}
ONE.update({'frosty18': _trk18, 'shhk18': lambda e: shhk18(e.get('pre', 0.18), e.get('kind', 'air')), 'crunch18': lambda e: crunch18(),
            'fold18': lambda e: fold18(e.get('dur', 1.6)), 'plop18': lambda e: plop18(), 'crack18': lambda e: crack18(),
            'brake18': lambda e: brake18(e.get('dur', 0.8)), 'park18': lambda e: park18(), 'relay18': lambda e: relay18(),
            'servo18': lambda e: servo18(e.get('kind', 'unfold'), e.get('dur', 1.0)), 'sniff18': lambda e: sniff18(e.get('dur', 1.6)),
            'eyes18': lambda e: eyes18(), 'yank18': lambda e: yank18(e.get('kind', 'small')), 'tv18': lambda e: tv18(e.get('dur', 2.0), e.get('cutAt')),
            'blender18': lambda e: blender18(e.get('dur', 1.5), e.get('cutAt')), 'splat18': lambda e: splat18(), 'toaster18': lambda e: toaster18(e.get('cutAt', 0.6)),
            'bee18': lambda e: bee18(e.get('dur', 1.0), e.get('kind', 'fly')), 'balloon18': lambda e: balloon18(e.get('kind', 'slip')),
            'orange18': lambda e: orange18(e.get('dur', 1.2)), 'bag18': lambda e: bag18(e.get('kind', 'carry'), e.get('dur', 1.5)),
            'vault18': lambda e: vault18(), 'sprinkler18': lambda e: sprinkler18(e.get('dur', 1.5)), 'wagon18': lambda e: wagon18(e.get('dur', 2.0), e.get('stop', 0)),
            'pigeon18': lambda e: pigeon18(e.get('kind', 'off')), 'seatbelt18': lambda e: seatbelt18(), 'swish18': lambda e: swish18(),
            'exhale18': lambda e: exhale18(), 'rev18': lambda e: rev18(), 'skid18': lambda e: skid18(), 'frost18': lambda e: frost18(),
            'thud18': lambda e: thud18(), 'knob18': lambda e: knob18(), 'giggle': lambda e: giggle(), 'kidsq18': lambda e: kidsq18(e.get('dur', 3.0)),
            'strain17': lambda e: strain17(e.get('dur', 1.2)), 'tinkle18': lambda e: norm(_tinkle18(e.get('dur', 1.0), 30, dec=0.6), 0.5),
            'amb': lambda e: s18_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s19: "Never Sit Down" (the living chairs: SCRAPE, GULP, the Big Chair; original procedural music) ----------------
# web/story/cues.js places every cue on a WORD (or on a chair rig event read off the screen, the rigs being keyed to words):
#   'chairs19' (t 0): rate (Hz), SC (the SCRAPE envelope: the summed floor speed of every upright chair creeping IN FRAME, louder
#   near the lens), RL (the fast waddles / roll-ins: legs clattering), NC (how many), mus ([t0, t1, kind]: the music sections; the
#   music is DROPPED between them), sw ([t0, t1, 'bed' | 'pure']: the silences), endScrape (black + 0.5: the 1 s SCRAPE over black).
#   s19_finish (called by the mix below) renders the music (music19: original, procedural; the user's track is not used in #19),
#   the scrape / roll beds, gates the silences hard and lays the end scrape over the black.
CH19 = {}
def _ch19(e): CH19.update(e); return np.zeros(1)
def _n2f19(m): return 440.0 * 2 ** ((m - 69) / 12)
def _pulses19(rate):  # stick-slip impulses for a per-sample rate array (Hz)
    return np.diff(np.floor(np.cumsum(np.maximum(0.0, rate) / SR)), prepend=0) * (0.55 + 0.45 * rng.random(len(rate)))
WOOD19 = (190, 430, 780, 1290, 2050)   # a chair leg / the floorboards (struck-wood bands)
def _wood19(x, fs=WOOD19, q=0.07): return _bank(x, fs, q, [1.0, 0.8, 0.6, 0.4, 0.25])
def _knock19(d=0.1): return _wood19(np.r_[1.0, np.zeros(int(d * SR) - 1)])   # one struck-wood knock, d s long
def _clack19(f0=950, d=0.09, a=1.0):  # a wooden lid slamming on the seat: a struck plank + a slap of air
    t = t_(d); x = ringb((f0, f0 * 1.47, f0 * 2.31, f0 * 3.2), d, 0.022) + bp(noise(d), 1200, 6000) * env(d, 0.0003, 0.006) * 1.2
    return x * a
def _squash19(d=0.32, a=1.0):  # the cushion squashing down: a dull "fumpf" of air out of the upholstery
    t = t_(d); return (lp(noise(d), 420) * env(d, 0.004, 0.07) * 2.2 + np.sin(2 * np.pi * 70 * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.06) * 0.6) * a
def _wet19(d=0.35, f0=420, f1=180, a=1.0):  # a wet glomp: a cavity resonance dropping, smacky noise in it
    t = t_(d); f = f0 + (f1 - f0) * (t / d) ** 0.6; ph = np.cumsum(f / SR)
    v = np.sin(2 * np.pi * ph) * np.exp(-t / (d * 0.35)) * np.minimum(1, t / 0.006)
    s = bp(noise(d), 300, 2400) * np.abs(np.sin(2 * np.pi * 9 * t)) ** 2 * np.exp(-t / (d * 0.4))
    return (v * 0.8 + s * 0.9) * a

# ---- the SCRAPE (spoken accent / the end over black / the continuous bed from the chairs) ----
def scrape19(kind='hit', dur=0.6):
    # a dry close chair leg dragged on the floor: stick-slip catching (rate swelling then dying), the leg's wood + the floor's
    # boards ringing, grit under the foot; 'hit' = the spoken SCRAPE (a hard shove, a catch at the start), 'end' = the one over black
    d = max(0.25, dur); t = t_(d); u = t / d
    shape = np.minimum(1, u / 0.12) * (1 - np.maximum(0, (u - 0.7) / 0.3)) ** 1.5
    rate = (48 + 70 * np.sin(np.pi * np.minimum(1, u * 1.1)) ** 1.5) * (0.85 + 0.3 * slow(d, 6, 0, 1))
    if kind == 'end': rate = rate * 0.8
    p = _pulses19(rate) * shape
    x = _wood19(p) * 1.4 + bp(p, 2800, 7000) * 0.6 + bp(noise(d), 2500, 8000) * shape ** 2 * 0.05
    x += bp(p, 90, 220) * 0.8                                   # the floor taking the weight
    add(x, _clack19(620, 0.07, 0.5), 0.0)                        # the leg catching
    if kind == 'end': add(x, _clack19(520, 0.08, 0.35), d - 0.08)   # it stops: a soft tock
    return norm(fades(x, 0.002, 0.03), 0.85)
def _cal_scrape19():
    if 'cal' not in CH19: e = np.ones(int(2 * SR)); CH19['cal'] = float(np.sqrt(np.mean(_scrapebed19(e, np.zeros(len(e)))[int(0.3 * SR):] ** 2)) + 1e-9)
    return CH19['cal']
def _scrapebed19(e, r):
    # e, r: per-sample envelopes (the creeping chairs / the roll-ins). A shove = a burst of stick-slip pulses whose rate follows
    # the speed; two decorrelated layers when the sum is past one chair (several legs); the roll-ins = leg knocks + a low rumble
    n = len(e); ec = 1.2 * np.tanh(e / 1.2)
    rate = 26 + 70 * np.minimum(1, ec) + 14 * np.sin(2 * np.pi * 1.3 * np.arange(n) / SR)
    p = _pulses19(rate) * ec
    p2 = _pulses19(rate * 0.83 + 9) * np.maximum(0, ec - 0.7)
    x = _wood19(p) * 1.4 + bp(p, 2800, 7000) * 0.5 + bp(p, 90, 220) * 0.7 + _wood19(p2, (230, 520, 940, 1500, 2400)) * 1.1
    x += bp(rng.standard_normal(n), 2500, 8000) * ec ** 2 * 0.04
    if np.any(r > 0.02):
        rr = 1.2 * np.tanh(r / 1.2); kr = _pulses19(6 + 16 * rr) * rr
        x += _wood19(kr, (160, 360, 700, 1150, 1900)) * 1.6 + lp(rng.standard_normal(n), 160) * rr * 0.25
    return x

# ---- GULP / the lids ----
def gulp19(kind='big', pre=0.06):
    # GULP: the lid's CLACK (at `pre`), the cushion squashing down, the wet glomp of the swallow going down, a little settle creak
    big = kind == 'big'; d = 1.1; x = np.zeros(int(d * SR))
    add(x, _clack19(880 if big else 1050, 0.1, 1.0), pre)
    add(x, _squash19(0.34, 1.0 if big else 0.8), pre + 0.005)
    add(x, _wet19(0.38, 380 if big else 470, 150 if big else 200, 1.0), pre + 0.03)
    add(x, gulp(1.0 if big else 0.7) * 0.7, pre + 0.06)
    add(x, bcreak(0.35, 250, 900, (10, 14)) * 0.25, pre + 0.4)
    return norm(fades(space(x, 0.12, (19, 37, 61)), 0.001, 0.08), 0.9)
def lid19(kind='snap'):
    if kind == 'open':    # the mouth flapping open: a sticky wet "thwap", the hinge
        d = 0.4; x = np.zeros(int(d * SR)); add(x, _wet19(0.22, 260, 520, 0.7), 0.0); add(x, bcreak(0.25, 400, 1400, (16, 24)) * 0.35, 0.02)
        add(x, bp(noise(0.12), 600, 3000) * env(0.12, 0.003, 0.03) * 0.5, 0.0); return norm(fades(x, 0.002, 0.05), 0.5)
    if kind == 'bite':    # an upside-down chair biting the sky: a hollow wooden chomp on nothing
        d = 0.25; x = np.zeros(int(d * SR)); add(x, _clack19(rng.uniform(700, 820), 0.1, 1.0), 0.0); add(x, _squash19(0.15, 0.3), 0.0)
        return norm(fades(lp(x, 5000), 0.001, 0.04), 0.5)
    if kind == 'bigsnap': # the Big Chair's lid: a huge deep clack + its cushion thump
        d = 0.9; x = np.zeros(int(d * SR)); add(x, _clack19(260, 0.25, 1.0), 0.0); add(x, _squash19(0.6, 1.4), 0.0); add(x, _wet19(0.5, 200, 80, 0.8), 0.04)
        return norm(fades(lp(space(x, 0.2, (41, 83, 131)), 3500), 0.001, 0.1), 0.75)
    d = 0.3; x = np.zeros(int(d * SR)); add(x, _clack19(rng.uniform(900, 1100), 0.09, 1.0), 0.0); add(x, _squash19(0.2, 0.5), 0.0)
    return norm(fades(x, 0.001, 0.04), 0.5)
def tease19(dur=1.5):  # the lid teasing open under him: a slow sticky stretch, wet little smacks
    d = max(0.4, dur); x = bcreak(d, 150, 700, (6, 9)) * 0.45; t = t_(d)
    for s in np.sort(rng.uniform(0.05, d - 0.1, max(2, int(d * 3)))): add(x, _wet19(0.08, rng.uniform(500, 800), 300, 0.35), s)
    return norm(fades(lp(x, 4000), 0.05, 0.1), 0.35)
def sit19(kind='hover'):
    d = 1.2 if kind == 'sink' else 0.8; x = np.zeros(int(d * SR))
    add(x, bcreak(0.6 if kind == 'hover' else 0.9, 220, 900, (9, 12)) * 0.6, 0.0)                      # the armchair's leather / frame
    if kind == 'sink':   # a tired man's "ohhhh": a low falling voiced sigh
        L = 0.85; tt = t_(L); f0 = 118 - 30 * tt / L
        v = formant_voice(f0, L, [(550, 950, 2400), (450, 800, 2300)], 0.18, 0.45) * np.sin(np.pi * tt / L) ** 0.8
        add(x, lp(v, 2400) * 0.55, 0.05)
    return norm(fades(space(x, 0.12, (19, 37, 61)), 0.01, 0.08), 0.4)
def thud19(kind='sneaker'):
    if kind == 'hat':   # a soft felt hard-hat? (his work hat): a light pat + a little roll
        d = 0.35; x = np.zeros(int(d * SR)); add(x, lp(noise(0.06), 900) * env(0.06, 0.002, 0.015), 0.0); add(x, _clack19(520, 0.06, 0.25), 0.0)
        return norm(fades(x, 0.001, 0.05), 0.4)
    if kind == 'boot':  # a heavy work boot on the porch boards: a wood thud with the boards ringing, a bounce
        d = 0.55; x = np.zeros(int(d * SR))
        for s, a in ((0.0, 1.0), (0.17, 0.35)): add(x, (lp(noise(0.12), 500) * env(0.12, 0.002, 0.03) * 2 + _knock19(0.12) * 2.5) * a, s)
        return norm(fades(x, 0.001, 0.06), 0.6)
    d = 0.45; x = np.zeros(int(d * SR))   # a sneaker onto the rug: a soft thud, a little bounce, a rubber tick
    for s, a in ((0.0, 1.0), (0.13, 0.3)): add(x, lp(noise(0.08), 600) * env(0.08, 0.002, 0.02) * a, s)
    add(x, bp(noise(0.02), 1500, 4000) * env(0.02, 0.0005, 0.004) * 0.2, 0.0)
    return norm(fades(x, 0.001, 0.05), 0.5)
def burp19(kind='big'):
    if kind == 'small':  # the red armchair, full: a soft cushion "brp" and a puff
        L = 0.3; tt = t_(L); f0 = 78 * (1 - 0.15 * tt / L)
        v = _formants(_glottal(f0, L, 0.6, 0.4), (380, 800, 1900), 0.25) * np.sin(np.pi * tt / L) ** 0.5
        x = np.zeros(int(0.5 * SR)); add(x, lp(v, 1600), 0.0); add(x, lp(noise(0.2), 900) * env(0.2, 0.01, 0.06) * 0.3, 0.2)
        return norm(fades(space(x, 0.1, (19, 37, 61)), 0.005, 0.06), 0.4)
    # THE BIG CHAIR's BURP: a deep belly "BRRAAWP" (a rough glottal source at 30-40 Hz through huge low formants), the velvet
    # rippling, a sub push, a long tail across the square
    L = 1.05; tt = t_(L); u = tt / L; f0 = (42 - 14 * u) * (1 + 0.08 * np.sin(2 * np.pi * 6 * tt))
    v = _formants(_glottal(f0, L, 0.85, 0.6), (260 + 120 * np.sin(np.pi * 0.5), 560, 1400), 0.3, (1.0, 0.8, 0.35))
    v *= np.minimum(1, tt / 0.04) * (1 - u) ** 0.6
    x = np.zeros(int(1.8 * SR)); add(x, lp(v, 2200) * 1.2, 0.0)
    add(x, np.sin(2 * np.pi * np.cumsum((48 - 18 * u) / SR)) * np.minimum(1, tt / 0.03) * np.exp(-tt / 0.35) * 0.9, 0.0)
    add(x, bp(noise(0.7), 500, 2500) * env(0.7, 0.05, 0.2) * 0.15, 0.1)
    return norm(fades(lp(space(x, 0.3, (41, 83, 131)), 3000), 0.004, 0.2), 0.95)
def _brass19(f, d, vel=1.0, bright=1.0):  # a brass voice: harmonics 1/k with a brassy attack (upper partials bloom), vibrato
    t = t_(d); vib = 1 + 0.005 * np.sin(2 * np.pi * 5.5 * t) * np.minimum(1, t / 0.3); ph = np.cumsum(f * vib / SR)
    a = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.05); br = 0.45 + 0.55 * np.exp(-t / 0.12) * bright
    x = sum(np.sin(2 * np.pi * k * ph + 0.3 * k) * (br ** (k - 1)) / k ** 0.6 for k in range(1, 11) if k * f < 9000)
    return x * a * vel
def toot19():  # the trumpet in its seam toots: a muffled sour "bwap-bwaa" falling
    x = np.zeros(int(0.7 * SR)); add(x, _brass19(_n2f19(70), 0.14, 1.0), 0.0); add(x, _brass19(_n2f19(65) * 0.985, 0.32, 0.9), 0.15)
    return norm(fades(lp(x, 2200), 0.003, 0.08), 0.4)
def clamber19():  # a full chair hopping up the Big Chair: a heavy cushioned thud, a wooden knock, the leather creaking
    d = 0.5; x = np.zeros(int(d * SR)); add(x, _squash19(0.3, 0.9), 0.0); add(x, _knock19(0.1) * 1.5, 0.0)
    add(x, bcreak(0.3, 250, 900, (10, 14)) * 0.3, 0.06); return norm(fades(x, 0.001, 0.06), 0.45)
def tipin19():  # its mouth tipped into the giant cushion: muffled fwumps of something tumbling in, a rustle
    d = 1.0; x = np.zeros(int(d * SR))
    for s, a in ((0.0, 0.7), (0.22, 1.0), (0.4, 0.5)): add(x, lp(_squash19(0.3, a), 500), s)
    add(x, bp(noise(0.6), 400, 2200) * env(0.6, 0.05, 0.2) * 0.12, 0.05); return norm(fades(x, 0.01, 0.1), 0.45)
def toot_b19(f, d): return _brass19(f, d, 1.0)

# ---- the town gags ----
def chains19(dur=1.5):  # the bus: the seats chained down rattling with the road
    d = max(0.4, dur); x = rattle(d, True) * 0.5; t = t_(d)
    x += lp(noise(d), 120) * 0.35 * (0.7 + 0.3 * np.sin(2 * np.pi * 2.1 * t))
    return norm(fades(x, 0.05, 0.1), 0.35)
def camera19():  # the class photo: a shutter "ch-chk" + the flash pop with its charge whine
    d = 0.8; x = np.zeros(int(d * SR)); tt = t_(0.35)
    add(x, np.sin(2 * np.pi * np.cumsum((2600 + 3000 * tt / 0.35) / SR)) * 0.05 * np.minimum(1, tt / 0.05), 0.0)
    add(x, bp(noise(0.02), 2000, 8000) * env(0.02, 0.0003, 0.003), 0.12); add(x, bp(noise(0.02), 1500, 6000) * env(0.02, 0.0003, 0.004) * 0.8, 0.16)
    add(x, hp(noise(0.08), 3000) * env(0.08, 0.0005, 0.02) * 0.6, 0.12); return norm(fades(x, 0.002, 0.05), 0.5)
def splat19():  # face in the mashed potatoes: a thick wet SPLAT, a plate clink, a slow squelch
    d = 0.9; x = np.zeros(int(d * SR)); add(x, lp(noise(0.12), 1600) * env(0.12, 0.002, 0.03) * 1.4, 0.0); add(x, _wet19(0.3, 300, 140, 1.0), 0.0)
    add(x, ringb((2400, 3700, 5300), 0.3, 0.06) * 0.15, 0.01)
    for s in (0.3, 0.48): add(x, _wet19(0.12, 650, 400, 0.3), s)
    return norm(fades(x, 0.001, 0.08), 0.6)
def stab19():  # "MIA, PUT IT BACK!": the beat: a low hit + a short brass stab (D minor) + a timpani
    d = 0.9; x = np.zeros(int(d * SR))
    for m in (50, 57, 62, 65): add(x, _brass19(_n2f19(m), 0.26, 0.6, 1.3), 0.0)
    tt = t_(0.7); add(x, np.sin(2 * np.pi * np.cumsum((70 - 25 * tt / 0.7) / SR)) * np.exp(-tt / 0.18) * 1.2 * np.minimum(1, tt / 0.003), 0.0)
    add(x, lp(noise(0.1), 900) * env(0.1, 0.001, 0.03) * 0.5, 0.0)
    return norm(fades(lp(x, 4500), 0.001, 0.1), 0.6)
def yawn19():  # Mia's huge yawn: "aaaaa-ahhh", breathy, sliding down
    L = 1.0; tt = t_(L); u = tt / L; f0 = 330 + 40 * np.sin(np.pi * np.minimum(1, u * 1.6)) - 90 * u
    v = formant_voice(f0, L, [(850, 1300, 2900), (700, 1150, 2700)], 0.15, 0.6) * np.sin(np.pi * u) ** 0.8
    return norm(fades(space(lp(v, 3500), 0.12, (19, 37, 61)), 0.05, 0.1), 0.35)
def huff19():  # "hmph": a nasal huff
    L = 0.32; tt = t_(L); v = formant_voice(300 * (1 - 0.2 * tt / L), L, [(250, 2100, 2800), (260, 2000, 2700)], 0.12, 0.5) * env(L, 0.01, 0.1)
    x = lp(v, 2500) + bp(noise(L), 500, 3000) * env(L, 0.01, 0.08) * 0.3; return norm(fades(x, 0.002, 0.05), 0.35)
def whistle19():  # the gym whistle through the door: a pea whistle's trill, two short + a long blast
    x = np.zeros(int(1.3 * SR))
    for s, L in ((0.0, 0.14), (0.22, 0.14), (0.45, 0.55)):
        tt = t_(L); f = 2950 * (1 + 0.012 * np.sin(2 * np.pi * 28 * tt)); a = (0.6 + 0.4 * np.abs(np.sin(2 * np.pi * 27 * tt))) * np.minimum(1, tt / 0.01) * np.minimum(1, (L - tt) / 0.02)
        add(x, (np.sin(2 * np.pi * np.cumsum(f / SR)) + 0.15 * np.sin(4 * np.pi * np.cumsum(f / SR)) + bp(noise(L), 2600, 3400) * 0.6) * a, s)
    return norm(fades(_hall(lp(x, 4000), ((0.06, 0.4), (0.13, 0.3), (0.21, 0.2), (0.33, 0.12))), 0.002, 0.1), 0.35)
def wobble19(dur=1.2):  # jelly legs: knees knocking, sneakers squeaking on the hall floor
    d = max(0.4, dur); x = np.zeros(int(d * SR)); s = 0.03
    while s < d - 0.05: add(x, lp(noise(0.04), 700) * env(0.04, 0.001, 0.01) * rng.uniform(0.4, 1.0), s); s += rng.uniform(0.11, 0.2)
    for s in rng.uniform(0.1, d - 0.2, 2): tt = t_(0.09); add(x, np.sin(2 * np.pi * np.cumsum((1900 + 700 * tt / 0.09) / SR)) * env(0.09, 0.005, 0.03) * 0.25, s)
    return norm(fades(x, 0.01, 0.06), 0.35)
def sigh19():  # the teacher's long sigh
    L = 0.9; tt = t_(L); x = bp(noise(L), 350, 2200) * np.sin(np.pi * tt / L) ** 1.2 * (1 - 0.4 * tt / L)
    x += formant_voice(210 - 40 * tt / L, L, [(600, 1100, 2600), (500, 950, 2500)], 0.2, 0.9) * np.sin(np.pi * tt / L) ** 2 * 0.15
    return norm(fades(space(lp(x, 3000), 0.12, (19, 37, 61)), 0.05, 0.1), 0.3)
def door19():  # he bursts into the bathroom and leans on the door: the door shut hard, his back on it
    x = np.zeros(int(0.9 * SR)); add(x, _cl(wav('door_close_0'), int(0.65 * SR)), 0.0); add(x, lp(noise(0.12), 500) * env(0.12, 0.003, 0.03) * 0.6, 0.18)
    return norm(fades(space(x, 0.2, (11, 23, 37)), 0.001, 0.08), 0.5)
def toilet19(dur=1.2):  # the toilet seat lifting by itself: a slow plastic hinge creak, the seat chattering like teeth
    d = max(0.4, dur); x = bcreak(d, 900, 2600, (8, 14)) * 0.5; s = 0.1
    while s < d - 0.1: add(x, _clack19(rng.uniform(1600, 1900), 0.04, 0.25), s); s += rng.uniform(0.09, 0.16)
    return norm(fades(space(x, 0.2, (11, 23, 37)), 0.05, 0.1), 0.4)
def sink19():  # hands on the porcelain sink: a dull clunk, a ring
    x = np.zeros(int(0.5 * SR)); add(x, lp(noise(0.05), 1200) * env(0.05, 0.001, 0.012), 0.0); add(x, ringb((1240, 2950, 4600), 0.4, 0.08) * 0.2, 0.0)
    return norm(fades(space(x, 0.2, (11, 23, 37)), 0.001, 0.06), 0.35)
def boards19(dur=1.4):  # the porch boards under his heavy swaying steps
    d = max(0.4, dur); x = np.zeros(int(d * SR))
    for s in np.arange(0.05, d - 0.3, 0.55): add(x, bcreak(0.35, 200, 900, (7, 10)) * rng.uniform(0.5, 0.9), s); add(x, lp(noise(0.08), 400) * env(0.08, 0.003, 0.02) * 0.7, s)
    return norm(fades(x, 0.02, 0.08), 0.4)
def chain19(kind='sway', dur=1.5):
    if kind == 'unhook':   # a chain unhooks: a clank, the links rattling down, the swing's end thumps on the boards
        d = 1.2; x = np.zeros(int(d * SR)); add(x, ringb((1800, 2700, 4100), 0.2, 0.05) * 0.8, 0.0); add(x, rattle(0.5, True) * 0.7, 0.03)
        add(x, lp(noise(0.12), 500) * env(0.12, 0.003, 0.03) * 1.0, 0.42); add(x, _knock19(0.1) * 1.5, 0.42)
        add(x, ringb((1500, 2300), 0.2, 0.05) * 0.5, 0.7); add(x, rattle(0.35, True) * 0.5, 0.72); return norm(fades(x, 0.001, 0.08), 0.5)
    d = max(0.4, dur); t = t_(d); x = np.zeros(int(d * SR))   # the chains swaying: a slow metal creak each way
    for s in np.arange(0.05, d - 0.2, 0.62): tt = t_(0.3); add(x, (bp(_pulses19(np.full(len(tt), 55.0)), 1500, 2600) * np.sin(np.pi * tt / 0.3)) * rng.uniform(0.5, 1.0), s)
    return norm(fades(x, 0.05, 0.1), 0.3)
def tug19(dur=2.0):  # the tug of war: kids straining ("nnngh"), the hoodie stretching, the boards creaking under the pull
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.0, d - 0.3, 0.5): add(x, grunt15('kid') * rng.uniform(0.5, 0.9), s)
    add(x, bcreak(d, 250, 900, (6, 10)) * 0.4, 0.0); add(x, hp(_cl(wav('cloth_2'), int(0.45 * SR)), 600) * 0.4, 0.1)
    return norm(fades(x[:int(d * SR)], 0.05, 0.08), 0.45)
def slump19(kind='adult'):  # his knees give out (a heavy slump, the boards) / Mia's knees buckle (cloth, a small knee thump)
    x = np.zeros(int(0.7 * SR)); a = 1.0 if kind == 'adult' else 0.5
    add(x, hp(_cl(wav('cloth_0'), int(0.3 * SR)), 500) * 0.5, 0.0); add(x, lp(noise(0.12), 450) * env(0.12, 0.004, 0.035) * a * 1.4, 0.12)
    if kind == 'adult': add(x, bcreak(0.35, 200, 800, (8, 11)) * 0.4, 0.15)
    return norm(fades(x, 0.002, 0.08), 0.4 * (1 if kind == 'adult' else 0.8))
def cloth19(): return norm(fades(_cl(wav('cloth_2'), int(0.45 * SR)) + _cl(wav('cloth_0'), int(0.45 * SR)) * 0.5, 0.01, 0.1), 0.3)

# ---- the Big Chair by night ----
def snore19(dur=6.0):
    # THE BIG CHAIR SNORES: a huge slow snore, the cushion breathing: in = a deep fabric rattle (a 20-26 Hz pulse train through
    # dark formants, rising), out = a long soft "pfffooo" through the seams with a little whistle; ~3.4 s a breath
    d = max(1.0, dur); x = np.zeros(int(d * SR) + 3 * SR); s = 0.0
    while s < d:
        ti = 1.6; f0 = np.linspace(19, 26, int(ti * SR)); tt = t_(ti)
        inh = formant_voice(f0, ti, [(300, 700, 1900), (380, 850, 2100)], 0.25, 0.7) * np.sin(np.pi * tt / ti) ** 0.6
        add(x, lp(norm(inh, 1.0), 1500), s)
        te = 1.5; tt = t_(te); ex = bp(noise(te), 250, 1400) * np.sin(np.pi * tt / te) ** 1.3 * 0.5 + np.sin(2 * np.pi * np.cumsum((720 - 220 * tt / te) / SR)) * np.sin(np.pi * tt / te) ** 3 * 0.05
        add(x, ex, s + ti + 0.05); s += ti + te + 0.3
    x = x[:int(d * SR)]
    tail = np.zeros(int(0.5 * SR)); tt = t_(0.18); add(tail, lp(formant_voice(np.full(len(tt), 34.0), 0.18, [(400, 900, 2000), (400, 900, 2000)], 0.25, 0.4), 1200) * env(0.18, 0.005, 0.05) * 1.4, 0.0)
    x = np.concatenate([x * np.minimum(1, (d - t_(d)) / 0.03), tail])   # the snort as it wakes (the squeak cut it)
    return norm(fades(lp(space(x, 0.3, (41, 83, 131)), 2500), 0.2, 0.05), 0.7)
def plank19():  # the squeaky board: a high wooden squeal (stick-slip fast), short
    d = 0.5; t = t_(d); r = 180 + 220 * np.sin(np.pi * t / d); p = _pulses19(r) * np.sin(np.pi * t / d) ** 0.8
    x = _bank(p, (1350, 2150, 3300), 0.04) * 1.5 + bp(p, 400, 900) * 0.3; return norm(fades(space(x, 0.15, (41, 83, 131)), 0.005, 0.05), 0.55)
def eyes19(pre=0.35):  # two button eyes POP open: the velvet stretching (pre s), two button "plinks", a glint shimmer
    d = pre + 1.0; x = np.zeros(int(d * SR)); add(x, bcreak(pre + 0.05, 150, 650, (5, 9)) * 0.5 + lp(noise(pre + 0.05), 900) * 0.04, 0.0)
    for k, f in enumerate((2250, 2480)):
        tt = t_(0.5); add(x, (np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(2 * np.pi * f * 2.73 * tt)) * np.exp(-tt / 0.09) * np.minimum(1, tt / 0.0008) * 0.6, pre + 0.035 * k)
        add(x, _clack19(700 + 90 * k, 0.05, 0.35), pre + 0.035 * k)
    for k in range(6): tt = t_(0.35); f = 5200 + 900 * k; add(x, np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.08) * 0.05, pre + 0.12 + 0.05 * k)
    return norm(fades(space(x, 0.2, (41, 83, 131)), 0.01, 0.1), 0.6)
def rollin19(kind='bed', dur=4.0):
    if kind == 'bed':   # every chair in town rolling in: a swelling low rumble of legs + casters on the cobbles, far knocks
        d = max(0.5, dur); t = t_(d); sw = np.minimum(1, t / (d * 0.5)) ** 1.5 * np.minimum(1, (d - t) / 0.5)
        k = _pulses19(25 + 40 * sw) * sw; x = _wood19(k, (150, 330, 640, 1100, 1800)) * 0.9 + lp(noise(d), 140) * sw * 0.35 + bp(noise(d), 900, 3500) * sw * 0.03
        return norm(fades(space(x, 0.25, (41, 83, 131)), 0.2, 0.3), 0.55)
    d = 0.9; x = np.zeros(int(d * SR))
    if kind == 'couch':   # heavy couches bumping over the cobbles: big cushion thumps, springs
        for s in (0.0, 0.26, 0.5): add(x, _squash19(0.3, 1.0) + ringb((340, 510), 0.3, 0.06) * 0.15, s)
    elif kind == 'bench': # benches: wooden slats clattering
        for s in np.arange(0, 0.7, 0.09): add(x, _clack19(rng.uniform(500, 900), 0.07, rng.uniform(0.4, 0.9)), s)
    elif kind == 'dentist':  # the dentist chair: a hydraulic hiss + whir, a squeaky caster
        tt = t_(0.8); add(x, bp(noise(0.8), 1500, 6000) * env(0.8, 0.05, 0.25) * 0.4 + np.sin(2 * np.pi * np.cumsum((210 + 120 * tt) / SR)) * 0.12 * np.sin(np.pi * tt / 0.8), 0.0)
        add(x, bcreak(0.4, 1800, 3200, (20, 30)) * 0.4, 0.3)
    else:                 # high chairs: a tray rattling, little plastic wheels clicking
        add(x, rattle(0.7, True) * 0.6, 0.0)
        for s in np.arange(0, 0.8, 0.05): add(x, bp(noise(0.01), 2500, 6000) * env(0.01, 0.0002, 0.002) * 0.3, s)
    return norm(fades(space(x, 0.2, (41, 83, 131)), 0.002, 0.1), 0.45)
def circle19(dur=3.0):  # the circle closing: a low swell (a dark cluster + air), cut dead on "touched"
    d = max(0.5, dur); t = t_(d); u = t / d
    x = sum(np.sin(2 * np.pi * f * t * (1 + 0.002 * k)) for k, f in enumerate((55.0, 58.3, 82.4, 87.3))) * 0.25 * u ** 1.6
    x += bp(noise(d), 300, 1500) * u ** 2.5 * 0.2
    return norm(fades(x, 0.3, 0.02), 0.5)
def backs19():  # our backs touched: a soft bump of two hoodies + a little gasp
    x = np.zeros(int(0.6 * SR)); add(x, lp(noise(0.08), 500) * env(0.08, 0.003, 0.02) * 0.8, 0.0); add(x, hp(_cl(wav('cloth_0'), int(0.25 * SR)), 600) * 0.4, 0.0)
    tt = t_(0.25); add(x, bp(noise(0.25), 900, 3500) * np.sin(np.pi * tt / 0.25) * 0.35, 0.05); return norm(fades(x, 0.002, 0.06), 0.35)
def lean19(dur=1.6):  # the Big Chair leans down: a huge slow groan of the frame + the velvet stretching, deep
    d = max(0.5, dur); t = t_(d); r = 7 + 10 * np.sin(np.pi * t / d) ** 2; p = _pulses19(r) * np.sin(np.pi * t / d) ** 0.7
    x = _bank(p, (85, 160, 290, 470), 0.08) * 3.0 + bcreak(d, 300, 900, (5, 8)) * 0.3 + lp(noise(d), 300) * np.sin(np.pi * t / d) * 0.08
    return norm(fades(lp(space(x, 0.3, (41, 83, 131)), 2500), 0.1, 0.2), 0.7)
def maw19(dur=3.0):  # wide open: the dark wet mouth breathing on them, slow drips inside
    d = max(0.5, dur); t = t_(d); x = lp(noise(d), 350) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.45 * t - 1.5)) * 0.6
    x += _bank(noise(d) * 0.05, (120, 190), 0.05) * 2
    for s in np.arange(0.3, d - 0.2, rng.uniform(0.6, 0.9)): add(x, _wet19(0.1, rng.uniform(700, 1000), 500, 0.25), s)
    return norm(fades(_hall(x, ((0.05, 0.4), (0.11, 0.3), (0.19, 0.2))), 0.3, 0.3), 0.45)
def glint19():  # the button eye in his glasses: a tiny high shimmer
    x = np.zeros(int(0.8 * SR))
    for k in range(4): tt = t_(0.6); add(x, np.sin(2 * np.pi * (4100 + 650 * k) * tt) * np.exp(-tt / 0.18) * 0.25, 0.04 * k)
    return norm(fades(x, 0.005, 0.1), 0.25)
def memory19():  # into a memory insert: a soft tape wow + a reversed swell
    x = np.zeros(int(1.0 * SR)); add(x, warble15() * 0.7, 0.0); tt = t_(0.35); add(x, bp(noise(0.35), 800, 5000) * (tt / 0.35) ** 2 * 0.2, 0.0)
    return norm(fades(x, 0.01, 0.15), 0.3)
def knuckle19():  # she cracks her knuckles: three tiny pops
    x = np.zeros(int(0.5 * SR))
    for s in (0.0, 0.09, 0.2): add(x, bp(noise(0.012), 1500, 6000) * env(0.012, 0.0002, 0.002), s)
    return norm(x, 0.35)

# ---- flips ----
def flip19(dur=0.5):  # Mia's two-handed spin: a whoosh through the turn, the legs knocking the floor as it lands
    d = max(0.15, dur) + 0.25; x = np.zeros(int(d * SR)); w = fit(wav('whoosh_2') if dur < 0.4 else wav('whoosh_0'), int((dur + 0.1) * SR))
    add(x, hp(w, 300) * 0.8 + hp(_cl(wav('cloth_2'), len(w)), 500) * 0.3, 0.0)
    add(x, _clack19(rng.uniform(500, 650), 0.08, 0.7) + _knock19(0.08) * 1.2, max(0.0, dur - 0.02))
    return norm(fades(x, 0.003, 0.06), 0.45)
def limp19(kind='one'):
    if kind == 'chorus':   # every one went limp: a chorus of deflating sighs and sagging wood, falling
        d = 1.6; x = np.zeros(int(d * SR) + SR)
        for k in range(7): add(x, limp19('one') * rng.uniform(0.4, 0.8), rng.uniform(0, 0.7))
        tt = t_(1.2); add(x, np.sin(2 * np.pi * np.cumsum((180 - 90 * tt / 1.2) / SR)) * np.sin(np.pi * tt / 1.2) * 0.12, 0.1)
        return norm(fades(x[:int(d * SR)], 0.01, 0.2), 0.55)
    # LIMP: the air going out of the cushion ("pffffff", falling) + a soft sad sag of the wood
    d = 0.7; t = t_(d); u = t / d; lo = 700 - 400 * u
    x = bp(noise(d), 500, 2600) * np.minimum(1, t / 0.03) * (1 - u) ** 1.2 * 0.6 + lp(noise(d), 300) * (1 - u) * 0.2
    add(x, bcreak(d * 0.8, 160, 600, (7, 4)) * 0.35, 0.0)
    return norm(fades(x, 0.005, 0.1), 0.4)
def shiver19():  # flipped back upright, it SHIVERS awake: the legs rattling on the floor (12 Hz), a rising squeak
    d = 0.6; x = np.zeros(int(d * SR)); s = 0.0
    while s < d - 0.05: add(x, _clack19(rng.uniform(600, 900), 0.04, (1 - s / d) * rng.uniform(0.5, 1.0)), s); s += 1 / 12 * rng.uniform(0.85, 1.15)
    tt = t_(0.35); add(x, bp(_pulses19(140 + 260 * tt / 0.35), 1200, 2600) * np.sin(np.pi * tt / 0.35) * 0.5, 0.1)
    return norm(fades(x, 0.002, 0.06), 0.45)
def fliphit19():  # FLIP. (the montage): a whoosh into a punchy low hit + a wooden slam
    d = 0.8; x = np.zeros(int(d * SR)); add(x, hp(fit(wav('whoosh_2'), int(0.28 * SR)), 300) * 0.7, 0.0)
    tt = t_(0.5); add(x, np.sin(2 * np.pi * np.cumsum((85 - 40 * tt / 0.5) / SR)) * np.exp(-tt / 0.12) * 1.3 * np.minimum(1, tt / 0.002), 0.18)
    add(x, _clack19(560, 0.1, 1.0), 0.18); add(x, lp(noise(0.08), 1200) * env(0.08, 0.001, 0.02) * 0.6, 0.18)
    return norm(fades(x, 0.003, 0.08), 0.75)

# ---- the town, THOOM, the cough-up ----
def windows19():  # windows lighting up all round the square: light switches clicking, sashes pushed up, far
    d = 1.6; x = np.zeros(int(d * SR))
    for s in np.sort(rng.uniform(0, 1.3, 9)): add(x, bp(noise(0.015), 1500, 5000) * env(0.015, 0.0003, 0.003) * rng.uniform(0.3, 0.8), s)
    for s in rng.uniform(0.2, 1.2, 3): add(x, bcreak(0.3, 600, 1800, (20, 25)) * 0.25, s)
    return norm(fades(lp(space(x, 0.3, (41, 83, 131)), 5000), 0.01, 0.1), 0.3)
def townrush19(dur=4.0):  # the whole town running in in slippers and pajamas, shouting
    d = max(0.5, dur); x = stampede(d) * 1.0 + kids(d) * 0.6
    x += sum(voice_babble(d, rng.uniform(110, 190), True) * rng.uniform(0.4, 0.8) for _ in range(4)) * 0.03
    t = t_(d); return norm(fades(x * np.minimum(1, t / 1.2), 0.3, 0.05), 0.6)
def groan19(dur=3.0):  # THE BIG CHAIR TIPS: a huge groan of the frame, the velvet tearing tight, cracks quickening into THOOM
    d = max(0.5, dur); t = t_(d); u = t / d
    p = _pulses19(5 + 22 * u ** 2) * (0.4 + 0.6 * u); x = _bank(p, (70, 130, 240, 400), 0.08) * 3.2 + bcreak(d, 200, 700, (4, 10)) * 0.3 * u
    for s in np.sort(rng.uniform(0.3, d - 0.05, int(3 + 4 * d))): add(x, _clack19(rng.uniform(300, 600), 0.06, rng.uniform(0.3, 0.8) * (s / d)), s)
    x += lp(noise(d), 200) * u ** 2 * 0.25
    return norm(fades(lp(space(x, 0.3, (41, 83, 131)), 3000), 0.1, 0.02), 0.75)
def thoom19():  # THOOM: the Big Chair lands upside down: a sub drop, a huge body boom, the stage + cobbles rattling, dust, a long rumble
    d = 3.2; t = t_(d); x = np.zeros(len(t))
    x += np.sin(2 * np.pi * np.cumsum((52 - 24 * np.minimum(1, t / 0.6)) / SR)) * np.exp(-t / 0.55) * 1.6 * np.minimum(1, t / 0.002)
    x += lp(noise(d), 300) * np.exp(-t / 0.35) * 1.2 + bp(noise(d), 300, 2000) * np.exp(-t / 0.12) * 0.6
    add(x, _squash19(0.8, 1.8), 0.0); add(x, _clack19(240, 0.25, 0.8), 0.0)
    add(x, rattle(1.0) * 0.25, 0.08); add(x, _grit(2.6, 70, 2500, 8000, 0.9) * 0.4, 0.15)
    x += lp(noise(d), 90) * np.exp(-t / 1.1) * 0.6 * np.minimum(1, t / 0.05)                 # the camera-shake rumble
    return norm(fades(space(x, 0.3, (41, 83, 131)), 0.001, 0.3), 0.98)
def cough19(n=3, period=0.42):  # it COUGHS: huge chesty "HUH!"s (rough bursts through low formants), the cushion flapping, a sub knock
    d = n * period + 0.8; x = np.zeros(int(d * SR))
    for k in range(n):
        L = 0.3; tt = t_(L); f0 = 55 * (1 - 0.3 * tt / L)
        v = _formants(_glottal(f0, L, 0.9, 0.5) * 0.4 + noise(L), (320, 720, 1600), 0.3) * env(L, 0.004, 0.08)
        add(x, lp(v, 2500) * (1 - 0.15 * k), k * period); add(x, _squash19(0.25, 0.7), k * period)
        add(x, np.sin(2 * np.pi * 45 * tt) * np.exp(-tt / 0.08) * 0.8, k * period)
    return norm(fades(space(x, 0.3, (41, 83, 131)), 0.002, 0.2), 0.8)
def pinata19(kind='shoe'):  # coughed out like a pinata: a pop + a whoosh up, the arc, the landing 0.9 s later
    d = 1.6; x = np.zeros(int(d * SR)); add(x, _wet19(0.12, 500, 900, 0.6), 0.0); add(x, bp(noise(0.03), 800, 4000) * env(0.03, 0.0005, 0.006) * 0.8, 0.0)
    add(x, hp(fit(wav('whoosh_1'), int(0.6 * SR)), 400) * 0.35, 0.05); L0 = 0.9
    if kind == 'trumpet': add(x, ringb((620, 1240, 1890, 2510), 0.6, 0.15) * 0.4, L0); add(x, _brass19(_n2f19(58), 0.25, 0.5), L0)
    elif kind == 'mailbag': add(x, lp(noise(0.12), 700) * env(0.12, 0.002, 0.03) * 1.2, L0); add(x, letters19() * 0.6, L0 + 0.02)
    else: add(x, (lp(noise(0.1), 500) * env(0.1, 0.002, 0.025) * 1.4) * (1.3 if kind == 'boot' else 1.0), L0); add(x, lp(noise(0.06), 600) * env(0.06, 0.002, 0.02) * 0.4, L0 + 0.15)
    return norm(fades(x, 0.002, 0.08), 0.55)
def letters19():  # a mailbag of 1987 letters: paper fluttering + slapping down
    d = 0.9; x = np.zeros(int(d * SR))
    for s in np.sort(rng.uniform(0, 0.7, 12)): add(x, bp(noise(0.05), 1200, 6000) * env(0.05, 0.003, 0.012) * rng.uniform(0.3, 1.0), s)
    return norm(fades(x, 0.005, 0.08), 0.35)
def coins19(kind='rain'):  # coins: a rain of them landing on the cobbles (rain) / a palmful clinking (palm)
    d = 1.8 if kind == 'rain' else 0.7; x = np.zeros(int(d * SR) + SR); k = 40 if kind == 'rain' else 7
    for s in np.sort(rng.uniform(0, d - 0.3, k)):
        f = rng.uniform(3400, 6200); tt = t_(0.25); add(x, (np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(2 * np.pi * f * 1.37 * tt)) * np.exp(-tt / 0.05) * rng.uniform(0.2, 0.8), s)
    return norm(fades(x[:int(d * SR)], 0.002, 0.1), 0.4)
def tumble19():  # Dad tumbling out of the cushion: soft fwumps, crumbs pattering, a dazed "oof"
    d = 1.4; x = np.zeros(int(d * SR))
    for s, a in ((0.0, 0.8), (0.35, 1.0), (0.62, 0.6)): add(x, _squash19(0.3, a), s)
    add(x, _grit(1.0, 40, 2500, 7000, 0.5) * 0.3, 0.3); L = 0.25; tt = t_(L)
    add(x, lp(formant_voice(130 - 20 * tt / L, L, [(600, 1000, 2400), (500, 900, 2300)], 0.2, 0.5) * env(L, 0.01, 0.08), 2500) * 0.5, 0.7)
    return norm(fades(x, 0.005, 0.1), 0.45)
def sitdown19():  # the whole town sat down: relieved sighs everywhere + the flat bottoms creaking under them
    d = 2.2; x = np.zeros(int(d * SR) + SR)
    for k in range(9): add(x, sigh19() * rng.uniform(0.3, 0.7), rng.uniform(0, 1.2))
    for k in range(6): add(x, bcreak(0.4, 200, 900, (8, 11)) * rng.uniform(0.2, 0.4), rng.uniform(0, 1.4))
    return norm(fades(x[:int(d * SR)], 0.02, 0.3), 0.45)
def badge19():  # the CHAIR FLIPPER badge: a small tin tink
    x = np.zeros(int(0.5 * SR)); tt = t_(0.4); add(x, (np.sin(2 * np.pi * 3100 * tt) + 0.5 * np.sin(2 * np.pi * 4700 * tt)) * np.exp(-tt / 0.06) * 0.5, 0.0)
    return norm(x, 0.25)
def twitch19():  # ...it twitched: a tiny wooden jerk of one leg, a rattle, a squeak
    x = np.zeros(int(0.6 * SR)); add(x, _clack19(720, 0.06, 1.0), 0.0); add(x, _clack19(840, 0.05, 0.4), 0.07)
    tt = t_(0.12); add(x, bp(_pulses19(np.full(len(tt), 220.0)), 1400, 2600) * np.sin(np.pi * tt / 0.12) * 0.4, 0.03); return norm(fades(x, 0.001, 0.05), 0.4)

# ---- the music (ORIGINAL, procedural; flat under the voice; sections from cues.js) ----
def _pizz19(f, d=0.45, vel=1.0):  # a plucked string (pizzicato): near-harmonic partials, the upper ones dying fast, a finger click
    t = t_(d); x = sum(np.sin(2 * np.pi * k * f * t * (1 + 0.0007 * k * k) + k) * np.exp(-t * (5 + 2.2 * k * k)) / k ** 1.2 for k in range(1, 8) if k * f < 8000)
    x = x * np.minimum(1, t / 0.0015) + bp(noise(d), 1500, 4000) * env(d, 0.0003, 0.004) * 0.08
    return x * vel
def _reed19(f, d, vel=1.0, kind='clar'):  # clarinet (odd harmonics) / bassoon (all, darker); breath, soft vibrato, staccato-able
    t = t_(d); vib = 1 + 0.005 * np.sin(2 * np.pi * 5.0 * t) * np.minimum(1, t / 0.3); ph = np.cumsum(f * vib / SR)
    ks = (1, 3, 5, 7, 9, 11) if kind == 'clar' else (1, 2, 3, 4, 5, 6, 7)
    am = {1: 1.0, 2: 0.7, 3: 0.45, 4: 0.35, 5: 0.25, 6: 0.15, 7: 0.12, 9: 0.06, 11: 0.03}
    x = sum(np.sin(2 * np.pi * k * ph) * am[k] for k in ks if k * f < 9000)
    a = np.minimum(1, t / 0.025) * np.minimum(1, np.maximum(0, d - t) / 0.04)
    x = x * a + bp(noise(d), f * 1.5, min(f * 6, 9000)) * a * 0.04
    return (lp(x, 3200) if kind == 'bsn' else x) * vel
def _glock19(f, d=1.2, vel=1.0):  # glockenspiel / music box: inharmonic bar partials
    t = t_(d); x = (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.5) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t / 0.15) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t / 0.06))
    return x * np.minimum(1, t / 0.001) * vel
def _pad19(fs, d, vel=1.0):  # soft strings: detuned 6-harmonic saws, slow attack
    t = t_(d); x = np.zeros(len(t))
    for f in fs:
        for det in (0.997, 1.003): x += sum(np.sin(2 * np.pi * k * f * det * t + k * det) / k for k in range(1, 7) if k * f < 6000)
    a = np.minimum(1, t / 0.4) * np.minimum(1, np.maximum(0, d - t) / 0.4); return lp(x, 2200) * a * vel / max(1, len(fs))
def _tick19(vel=1.0):  # a woodblock tock
    tt = t_(0.06); return (np.sin(2 * np.pi * 1250 * tt) * np.exp(-tt / 0.012) + bp(noise(0.06), 1500, 5000) * np.exp(-tt / 0.004) * 0.3) * vel
def _kick19(vel=1.0): tt = t_(0.35); return np.sin(2 * np.pi * np.cumsum((95 - 50 * np.minimum(1, tt / 0.08)) / SR)) * np.exp(-tt / 0.12) * vel
def _snare19(vel=1.0): tt = t_(0.2); return (bp(noise(0.2), 1800, 7000) * np.exp(-tt / 0.05) + np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / 0.03) * 0.5) * vel
def _cym19(vel=1.0): tt = t_(1.4); return hp(noise(1.4), 5000) * np.exp(-tt / 0.45) * vel * 0.5
# the theme (eighth-note grid, 8 bars): (eighth, midi, eighths long); D minor. B = the answer. Chords per bar (bass roots / fifths).
THEME19 = [(0, 74, 1), (1, 76, 1), (2, 77, 2), (4, 76, 1), (5, 74, 1), (6, 73, 2), (8, 74, 2), (10, 69, 2), (14, 70, 1), (15, 69, 1),
           (16, 67, 1), (17, 69, 1), (18, 70, 2), (20, 69, 1), (21, 67, 1), (22, 65, 2), (24, 64, 2), (26, 61, 2), (28, 62, 4),
           (32, 77, 1), (33, 79, 1), (34, 81, 2), (36, 82, 1), (37, 81, 1), (38, 79, 2), (40, 77, 2), (42, 74, 2), (44, 76, 1), (45, 77, 1), (46, 76, 2),
           (48, 74, 1), (49, 73, 1), (50, 74, 1), (51, 76, 1), (52, 77, 2), (54, 79, 2), (56, 81, 1), (58, 73, 2), (60, 74, 4)]
CHORD19 = [(38, 45), (38, 45), (43, 50), (45, 52), (41, 48), (46, 53), (43, 50), (45, 52)]   # (root, fifth) per bar
MAJ19 = {65: 66, 77: 78, 70: 71, 82: 83, 53: 54, 41: 42, 46: 47, 58: 59}                     # D minor -> D major (F -> F#, Bb -> B)
def _maj19(m): return MAJ19.get(m, m)
def _sec19(kind, d):
    # one music section, from the top of its phrase, d seconds (+ a short release); returns the mono mix (unnormalized)
    bpm = {'creep': 104, 'creep2': 104, 'tired': 76, 'pulse': 112, 'sad': 66, 'sneak': 96, 'flip': 132, 'warm': 84, 'heart': 76, 'dread': 60, 'idea': 60}[kind]
    e8 = 60 / bpm / 2; n = int((d + 1.5) * SR); x = np.zeros(n); nb = int(d / e8) + 2
    def put(clip, s):
        if s < d + 0.3: add(x, clip, s)
    if kind in ('creep', 'creep2', 'flip', 'warm', 'tired', 'sad'):
        maj = kind in ('flip', 'warm')
        for k in range(nb):
            bar = (k // 8) % 8; pos = k % 8; s = k * e8; r, fi = CHORD19[bar]; r, fi = (_maj19(r), _maj19(fi)) if maj else (r, fi)
            if kind in ('creep', 'creep2'):   # the sneaky bass: root . fifth . root . fifth (chromatic pick-up)
                pat = {0: r, 2: fi, 4: r, 6: fi, 7: fi - 1 if bar % 2 else None}
                if pos in pat and pat[pos]: put(_pizz19(_n2f19(pat[pos]), 0.4, 0.9 if pos == 0 else 0.65), s)
                if pos in (2, 6): put(_tick19(0.18), s)
            elif kind == 'flip':              # oom-pah, kick + snare
                if pos in (0, 4): put(_pizz19(_n2f19(r), 0.3, 1.0), s); put(_kick19(0.6), s)
                if pos in (2, 6): put(_pizz19(_n2f19(fi + 12), 0.2, 0.5), s); put(_snare19(0.35), s)
                if pos == 0 and bar == 0: put(_cym19(0.4), s)
            elif kind == 'warm':
                if pos in (0, 4): put(_pizz19(_n2f19(r), 0.6, 0.8), s)
                if pos == 0: put(_pad19([_n2f19(r + 24), _n2f19(fi + 24), _n2f19(r + 28 if maj else r + 27)], 8 * e8 + 0.3, 0.25), s)
            elif kind in ('tired', 'sad'):
                if pos == 0: put(_pizz19(_n2f19(r), 0.9, 0.7), s)
                if pos == 4 and kind == 'tired': put(_pizz19(_n2f19(fi), 0.7, 0.5), s)
                if pos == 0 and kind == 'sad': put(_pad19([_n2f19(r + 12), _n2f19(fi + 12)], 8 * e8, 0.18), s)
        L = 64 * e8; reps = int(d / L) + 1
        for rep in range(reps):
            for p, m, ln in THEME19:
                s = rep * L + p * e8; mm = _maj19(m) if maj else m
                if kind == 'creep':
                    put(_reed19(_n2f19(mm - (12 if p >= 32 and rep % 2 else 0)), ln * e8 * 0.72, 0.55, 'clar' if p < 32 or rep % 2 == 0 else 'bsn'), s)
                    if p in (8, 28, 40, 60): put(_glock19(_n2f19(mm + 12), 1.0, 0.22), s)
                elif kind == 'creep2':
                    put(_reed19(_n2f19(mm - 12), ln * e8 * 0.7, 0.6, 'bsn'), s)
                    if ln >= 2: put(_glock19(_n2f19(mm + 12), 0.8, 0.12), s)
                elif kind == 'flip':
                    put(_brass19(_n2f19(mm), ln * e8 * 0.8, 0.45), s); put(_glock19(_n2f19(mm + 12), 0.6, 0.12), s)
                elif kind == 'warm':
                    put(_glock19(_n2f19(mm), 1.4, 0.35), s * 1.0)
                elif kind == 'tired' and p < 32:
                    put(_reed19(_n2f19(mm - 12), ln * e8 * 0.9, 0.55, 'bsn'), s)
                elif kind == 'sad' and p < 32:
                    put(_glock19(_n2f19(mm), 1.6, 0.45), s)
        if kind == 'flip':   # building into the tip: a snare roll over the last 2.2 s
            for s in np.arange(max(0, d - 2.2), d, 0.055): put(_snare19(0.12 + 0.3 * (s - (d - 2.2)) / 2.2), s)
    elif kind == 'sneak':      # tiptoeing: soft pizz on the beats, woodblock ticks, a far glock ping
        for k in range(nb):
            s = k * e8; bar = (k // 8) % 4; r, fi = CHORD19[bar]
            if k % 2 == 0: put(_pizz19(_n2f19(r if (k // 2) % 2 == 0 else fi), 0.3, 0.6), s)
            if k % 4 == 3: put(_tick19(0.15), s)
            if k % 16 == 9: put(_glock19(_n2f19(86), 0.9, 0.1), s)
    elif kind == 'pulse':      # the tug: a low repeated D, crescendo, a low pad
        for k in range(nb): put(_pizz19(_n2f19(38), 0.25, 0.5 + 0.5 * k / nb), k * e8)
        put(_pad19([_n2f19(50), _n2f19(53), _n2f19(57)], d + 0.3, 0.35), 0.0)
    elif kind == 'heart':      # only a heartbeat, quickening
        s = 0.0; per = 60 / 76
        while s < d: put(_kick19(0.8) * 0.6, s); put(_kick19(0.55) * 0.5, s + 0.16); per = max(0.5, per * 0.97); s += per
    elif kind == 'dread':      # a low dread drone: D + A + Eb (a dark cluster), slow swell, a sub pulse
        put(_pad19([_n2f19(26), _n2f19(33), _n2f19(39), _n2f19(38)], d + 0.3, 0.6), 0.0)
        for s in np.arange(0.0, d, 1.6): put(_kick19(0.25), s)
    elif kind == 'idea':       # the idea: a soft rising shimmer (A major), glock arpeggio
        put(_pad19([_n2f19(69), _n2f19(73), _n2f19(76)], d + 0.3, 0.35), 0.0)
        for k, s in enumerate(np.arange(0.4, d, 0.32)): put(_glock19(_n2f19((81, 85, 88, 93)[k % 4]), 0.9, 0.12 + 0.1 * s / d), s)
    return x
MREL19 = {'creep': 0.0, 'creep2': -0.5, 'tired': -2.0, 'pulse': -1.5, 'sad': -3.0, 'sneak': -4.0, 'flip': 1.0, 'warm': -1.5, 'heart': -2.0, 'dread': -3.0, 'idea': -3.5}
def music19(n, secs):
    out = np.zeros(n)
    for a, b, kind in secs:
        d = b - a; s = _sec19(kind, d); m = int((d) * SR); s = s[:m + int(0.02 * SR)]
        r = np.sqrt(np.mean(s[:m] ** 2)) + 1e-9; s = s / r * 10 ** (MREL19.get(kind, 0) / 20)
        hard = kind in ('creep', 'tired', 'pulse', 'sneak', 'flip', 'heart')
        s = fades(s, 0.01 if a < 0.05 else 0.03, 0.02 if hard else 0.35); add(out, s, a)
    return out
# ---- the marching band (diegetic: an ORIGINAL march in Bb, coming out of the Big Chair) ----
BAND19 = [(0, 65, 1), (1, 70, 1), (2, 74, 1), (3, 77, 2), (5, 74, 1), (6, 70, 2), (8, 72, 1), (9, 75, 1), (10, 79, 2), (12, 77, 1), (13, 75, 1), (14, 74, 1), (15, 72, 1),
          (16, 70, 1), (17, 74, 1), (18, 77, 1), (19, 82, 2), (21, 81, 1), (22, 79, 1), (23, 77, 1), (24, 75, 1), (25, 72, 1), (26, 69, 1), (27, 65, 1), (28, 70, 3)]
BCH19 = [(46, 53), (51, 58), (46, 53), (53, 60)]
def band19(dur=4.0):
    d = max(1.0, dur); e = 60 / 120 / 2 * 2 / 2; x = np.zeros(int((d + 1.2) * SR))   # quarter = 0.5 s; the grid is in quarters/2
    q = 0.25; L = 32 * q
    for rep in range(int(d / L) + 1):
        for p, m, ln in BAND19:
            s = rep * L + p * q
            if s < d: add(x, _brass19(_n2f19(m), ln * q * 0.85, 0.5), s); add(x, _brass19(_n2f19(m - 5), ln * q * 0.85, 0.22), s)
        for b in range(8):
            r, fi = BCH19[b % 4]; s0 = rep * L + b * 4 * q
            for k, (mm, v) in enumerate(((r - 12, 0.6), (fi, 0.35), (r - 12 + 7, 0.5), (fi, 0.35))):
                s = s0 + k * q
                if s < d: add(x, _brass19(_n2f19(mm), q * 0.7, v, 0.5) if k % 2 == 0 else _pizz19(_n2f19(mm), 0.2, v), s)
            for k in range(4):
                s = s0 + k * q
                if s < d: add(x, _kick19(0.7) if k % 2 == 0 else _snare19(0.45), s); add(x, _snare19(0.2), s + q / 2) if k == 3 else None
    x = x[:int((d + 0.5) * SR)]; t = t_(len(x) / SR); t = fit(t, len(x))
    muff = np.clip(t / 0.5, 0, 1); x = lp(x, 700) * (1 - muff) + x * muff                            # coming out of the cushion: muffled, then open
    lvl = np.where(t < 1.5, 1.0, 1.0 - 0.55 * np.minimum(1, (t - 1.5) / 0.8))                         # the burst, then under the voice
    x = x * lvl * np.minimum(1, np.maximum(0, d - t + 0.5) / 0.8)
    return norm(fades(space(x, 0.25, (41, 83, 131)), 0.01, 0.3), 0.8)

# ---- the beds ----
def _crickets19(d, k=5, lo=3900, hi=4700):
    x = np.zeros(int(d * SR) + SR)
    for c in range(k):
        f = rng.uniform(lo, hi); per = rng.uniform(0.45, 0.8); s = rng.uniform(0, per); a = rng.uniform(0.3, 1.0)
        while s < d:
            for j in range(3): tt = t_(0.014); add(x, np.sin(2 * np.pi * f * tt) * np.sin(np.pi * tt / 0.014) * a, s + j * 0.03)
            s += per * rng.uniform(0.9, 1.1)
    return x[:int(d * SR)] + bp(noise(d), 4200, 5200) * (0.5 + 0.5 * np.sin(2 * np.pi * 41 * t_(d))) * 0.02
def s19_amb(kind, d):
    if kind == 'c19_off': return np.zeros(int(d * SR))
    if kind == 'c19_day': return s18_amb('f18_day', d)
    if kind == 'c19_gold': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -45) + birds(d) * 0.1 + rms_to(_crickets19(d, 3), -54)
    elif kind == 'c19_room': x = rms_to(room(d), -47) + lp(birds(d), 4000) * 0.06 + tick(d, 0.05)
    elif kind == 'c19_bakery':
        x = rms_to(room(d), -46) + rms_to(np.sin(2 * np.pi * 118 * t_(d)) + 0.4 * np.sin(2 * np.pi * 236 * t_(d)) + lp(noise(d), 300) * 3, -55)
        x += rms_to(lp(sum(voice_babble(d, rng.uniform(150, 260), False) for _ in range(3)), 2500), -53)
        for s in np.arange(rng.uniform(0.5, 2.0), d - 0.3, rng.uniform(2.5, 4.0)): add(x, ringb((2600, 4100), 0.3, 0.05) * 0.004, s)   # cups
    elif kind == 'c19_school':
        x = rms_to(_hall(lp(sum(voice_babble(d, rng.uniform(240, 400), True) for _ in range(4)), 2200), ((0.07, 0.5), (0.15, 0.35), (0.26, 0.22))), -51)
        x += rms_to(room(d), -48) + rms_to(np.sin(2 * np.pi * 120 * t_(d)), -62)
        for s in np.arange(rng.uniform(1.0, 3.0), d - 0.3, rng.uniform(3.5, 5.5)): add(x, _hall(lp(noise(0.1), 500) * env(0.1, 0.002, 0.03), ((0.08, 0.5), (0.17, 0.3))) * 0.006, s)  # a far locker slam
    elif kind == 'c19_class': x = rms_to(room(d), -47) + rms_to(lp(voice_babble(d, 300, False), 2500), -58)
    elif kind == 'c19_bath':
        x = rms_to(room(d), -49)
        for s in np.arange(0.4, d - 0.2, 1.3): add(x, bubble() * 0.003, s)
    elif kind == 'c19_bus': x = rms_to(lp(noise(d), 140) + np.sin(2 * np.pi * 42 * t_(d)) * 0.5, -40) + rms_to(bp(noise(d), 800, 3000), -55)
    elif kind == 'c19_nightin': x = rms_to(room(d), -51) + rms_to(lp(_crickets19(d, 4), 3000), -57) + tick(d, 0.04)
    elif kind == 'c19_night': x = rms_to(_crickets19(d, 7), -47) + rms_to(wind(d, 1.0, 0.25, 0.25), -50) + rms_to(lp(loop(wav('amb_night'), d), 3000), -54)
    elif kind == 'c19_mem': x = rms_to(lp(room(d), 120), -52) + rms_to(bp(noise(d), 500, 2000), -62)
    elif kind == 'c19_sun': x = rms_to(lp(loop(wav('amb_suburb'), d), 3500), -50) + birds(d) * 0.28 + lp(birds(d), 5000) * 0.18
    elif kind == 'c19_final': x = rms_to(lp(noise(d), 260), -53) + rms_to(bp(noise(d), 300, 1200), -63)
    else: return s18_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
def _gate19(n, wins, ramp=0.003): return _gate18(n, wins, ramp)
def s19_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #19: the procedural music in its sections (flat, MUSIC19_DB re the speech), the scrape / roll beds
    # from the chair envelopes, the hard silences ('bed': beds + music; 'pure': everything), the end SCRAPE over the black
    T = CH19; X = np.zeros(n)
    if 'SC' not in T: return music, bed, fx, hits, voice, X
    secs = T.get('mus', []); MDB = float(os.environ.get('MUSIC19_DB', -10.0))
    m = music19(n, secs); act = np.zeros(n, bool)
    for a, b, k in secs: act[int(a * SR):int(b * SR)] = True
    talk = act & (vk > 0.1)
    ref = np.sqrt(np.mean(m[talk if talk.any() else act] ** 2)) + 1e-9
    music = m / ref * v_rms * 10 ** (MDB / 20)                       # the user's track is not used in #19 (original music only)
    rate = T.get('rate', 30); tt = np.arange(n) / SR
    e = lp(np.interp(tt, np.arange(len(T['SC'])) / rate, T['SC']), 14, 2) if len(T['SC']) else np.zeros(n)
    r = lp(np.interp(tt, np.arange(len(T['RL'])) / rate, T['RL']), 10, 2) if len(T['RL']) else np.zeros(n)
    e = np.maximum(0, e); r = np.maximum(0, r)
    SDB = float(os.environ.get('SCRAPE_DB', -15.0))
    sc = _scrapebed19(e, r) / _cal_scrape19() * v_rms * 10 ** (SDB / 20)
    X = sc * (1 - 0.35 * vk)                                          # dry + close: only a touch under the words
    sw = T.get('sw', []); pure = [w for w in sw if w[2] == 'pure']; bw = [w for w in sw if w[2] in ('bed', 'pure')]
    bed = bed * _gate19(n, bw, 0.004); music = music * _gate19(n, bw, 0.004)
    pg = _gate19(n, pure, 0.003); fx = fx * pg; hits = hits * pg; X = X * pg
    if T.get('endScrape') is not None:                                # black + 0.5: one 1 s SCRAPE over the black, the end
        es = scrape19('end', 1.0); pk = np.max(np.abs(sc)) if np.any(sc) else v_rms * 3
        add(X, es * v_rms * 10 ** (float(os.environ.get('END_DB', -7.0)) / 20) / (np.sqrt(np.mean(es[es != 0] ** 2)) + 1e-9) * 0.5, T['endScrape'])
    print(f's19: music {len(secs)} sections ({sum(b - a for a, b, k in secs):.1f} s, {MDB} dB re speech), silences {len(sw)} '
          f'({sum(w[1] - w[0] for w in sw if w[1] < n / SR):.1f} s, {len(pure)} pure), scrape env on {np.mean(e > 0.05) * 100:.0f} % of the film, '
          f'roll {np.mean(r > 0.05) * 100:.0f} %, end scrape at {T.get("endScrape")}')
    return music, bed, fx, hits, voice, X
GAIN.update({'chairs19': 0.0, 'scrape19': 0.95, 'gulp19': 1.0, 'lid19': 0.55, 'tease19': 0.35, 'sit19': 0.45, 'thud19': 0.5, 'burp19': 0.9, 'toot19': 0.35,
             'clamber19': 0.4, 'tipin19': 0.45, 'chains19': 0.35, 'camera19': 0.45, 'splat19': 0.6, 'stab19': 0.6, 'yawn19': 0.45, 'huff19': 0.4,
             'whistle19': 0.4, 'wobble19': 0.35, 'sigh19': 0.4, 'door19': 0.5, 'toilet19': 0.42, 'sink19': 0.35, 'boards19': 0.35, 'chain19': 0.4,
             'tug19': 0.42, 'slump19': 0.45, 'cloth19': 0.3, 'snore19': 0.75, 'plank19': 0.55, 'eyes19': 0.65, 'rollin19': 0.55, 'circle19': 0.4,
             'backs19': 0.35, 'lean19': 0.7, 'maw19': 0.45, 'glint19': 0.25, 'memory19': 0.35, 'knuckle19': 0.35, 'flip19': 0.45, 'limp19': 0.5,
             'shiver19': 0.45, 'fliphit19': 0.75, 'windows19': 0.3, 'townrush19': 0.5, 'groan19': 0.75, 'thoom19': 1.0, 'cough19': 0.8,
             'pinata19': 0.55, 'coins19': 0.4, 'letters19': 0.35, 'tumble19': 0.45, 'sitdown19': 0.45, 'badge19': 0.3, 'twitch19': 0.45,
             'band19': 0.8, 'giggle': 0.25, 'snore': 0.45, 'swish18': 0.3, 'bag18': 0.3, 'grunt15': 0.3, 'zoom': 0.35})
BED |= {'maw19'}
ONE.update({'chairs19': _ch19, 'scrape19': lambda e: scrape19(e.get('kind', 'hit'), e.get('dur', 0.6)),
            'gulp19': lambda e: gulp19(e.get('kind', 'big'), e.get('pre', 0.06)), 'lid19': lambda e: lid19(e.get('kind', 'snap')),
            'tease19': lambda e: tease19(e.get('dur', 1.5)), 'sit19': lambda e: sit19(e.get('kind', 'hover')), 'thud19': lambda e: thud19(e.get('kind', 'sneaker')),
            'burp19': lambda e: burp19(e.get('kind', 'big')), 'toot19': lambda e: toot19(), 'clamber19': lambda e: clamber19(), 'tipin19': lambda e: tipin19(),
            'chains19': lambda e: chains19(e.get('dur', 1.5)), 'camera19': lambda e: camera19(), 'splat19': lambda e: splat19(), 'stab19': lambda e: stab19(),
            'yawn19': lambda e: yawn19(), 'huff19': lambda e: huff19(), 'whistle19': lambda e: whistle19(), 'wobble19': lambda e: wobble19(e.get('dur', 1.2)),
            'sigh19': lambda e: sigh19(), 'door19': lambda e: door19(), 'toilet19': lambda e: toilet19(e.get('dur', 1.2)), 'sink19': lambda e: sink19(),
            'boards19': lambda e: boards19(e.get('dur', 1.4)), 'chain19': lambda e: chain19(e.get('kind', 'sway'), e.get('dur', 1.5)),
            'tug19': lambda e: tug19(e.get('dur', 2.0)), 'slump19': lambda e: slump19(e.get('kind', 'adult')), 'cloth19': lambda e: cloth19(),
            'snore19': lambda e: snore19(e.get('dur', 6.0)), 'plank19': lambda e: plank19(), 'eyes19': lambda e: eyes19(e.get('pre', 0.35)),
            'rollin19': lambda e: rollin19(e.get('kind', 'bed'), e.get('dur', 4.0)), 'circle19': lambda e: circle19(e.get('dur', 3.0)), 'backs19': lambda e: backs19(),
            'lean19': lambda e: lean19(e.get('dur', 1.6)), 'maw19': lambda e: maw19(e.get('dur', 3.0)), 'glint19': lambda e: glint19(), 'memory19': lambda e: memory19(),
            'knuckle19': lambda e: knuckle19(), 'flip19': lambda e: flip19(e.get('dur', 0.5)), 'limp19': lambda e: limp19(e.get('kind', 'one')),
            'shiver19': lambda e: shiver19(), 'fliphit19': lambda e: fliphit19(), 'windows19': lambda e: windows19(), 'townrush19': lambda e: townrush19(e.get('dur', 4.0)),
            'groan19': lambda e: groan19(e.get('dur', 3.0)), 'thoom19': lambda e: thoom19(), 'cough19': lambda e: cough19(e.get('n', 3)),
            'pinata19': lambda e: pinata19(e.get('kind', 'shoe')), 'coins19': lambda e: coins19(e.get('kind', 'rain')), 'letters19': lambda e: letters19(),
            'tumble19': lambda e: tumble19(), 'sitdown19': lambda e: sitdown19(), 'badge19': lambda e: badge19(), 'twitch19': lambda e: twitch19(),
            'band19': lambda e: band19(e.get('dur', 4.0)), 'amb': lambda e: s19_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s20: "I Was Too Big For The Door" (the Stompers' footsteps, the Old Door, the four bodies, the GROW; music20) ----------------
# web/story/cues.js places every cue on a WORD, or on a footstep the Stompers' rig registers (the camera shake's own impact list):
#   'door20' (t 0): mus ([t0, t1, kind]: the music sections; the music is DROPPED between them), sw ([t0, t1, 'bed' | 'pure']: the
#   silences), black. s20_finish (called by the mix below) renders the music (music20: ORIGINAL, procedural, one theme in many
#   dresses; the user's track is not used in #20), sets it flat ~10 dB under the speech, and gates the silences hard.
#   boom20 (every Stomper footstep, on the shake: a deep BOOM + its harmonics (phones), the rumble rolling off, the cobbles rattling
#   when it lands on the square; far ones darker with a mountain slap), the Door (creak20, ping20, groan20, hum20, roar20,
#   explode20), the four flashes (flash20: each its own), the role powers, Daniel's comedy, the grow.
DOOR20 = {}
def _door20(e): DOOR20.update(e); return np.zeros(1)
def _n2f20(m): return 440.0 * 2 ** ((m - 69) / 12)
def _nz20(x, p=0.9): return norm(x, p) if np.any(x) else x
def _sine20(f, d, dec=0.3, a=0.002):  # a decaying sine (f may be an array: a glide)
    t = t_(d); ph = np.cumsum(np.broadcast_to(f, t.shape) / SR); return np.sin(2 * np.pi * ph) * np.minimum(1, t / a) * np.exp(-t / dec)
def _cob20(d=0.9, n=14):  # cobbles jumping and clattering back down: little stone clacks, scattered, thinning
    x = np.zeros(int(d * SR) + SR)
    for s in np.sort(0.04 + rng.uniform(0, d * 0.75, n) ** 1.2):
        L = 0.05; tt = t_(L); f = rng.uniform(1600, 4200)
        add(x, (bp(noise(L), f * 0.7, min(f * 1.4, 15000)) * np.exp(-tt / 0.006) * 3 + np.sin(2 * np.pi * f * 0.45 * tt) * np.exp(-tt / 0.012) * 0.4) * rng.uniform(0.3, 1.0), s)
    return x[:int(d * SR)]
def boom20(kind='step', far=0.0, cob=0):
    # one Stomper footstep: the block foot slamming down (a deep sine drop + its saturated harmonics so a phone plays it), a dull
    # wide thump, stone grinding on stone, the rumble rolling off; cob: the cobbles jump and rattle back; pound: a fist on the
    # wall (a harder stone crack, grit); run: the comedy run (shorter, a timpani "bom"); land: a body landing (longer rumble)
    d = 2.4 if kind != 'run' else 1.0; t = t_(d)
    f = (52 if kind != 'run' else 70) * np.exp(-t / 0.3) + 27
    body = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f / SR))) * np.minimum(1, t / 0.003) * np.exp(-t / (0.5 if kind != 'run' else 0.22))
    thud = norm(lp(noise(d), 240, 2) * env(d, 0.002, 0.06), 1.0) * 0.9
    crunch = norm(bp(noise(d), 280, 2200) * env(d, 0.001, 0.03), 1.0) * 0.45
    rum = norm(lp(noise(d), 85, 4) * np.minimum(1, t / 0.08) * np.exp(-t / (0.8 if kind != 'land' else 1.4)), 1.0) * 0.8
    x = body + thud + crunch * (1 - 0.6 * far) + rum
    if kind == 'pound':
        add(x, rockcrack(False) * 0.6, 0.0); add(x, _grit(1.0, 60, 2000, 7000, 0.4) * 0.5, 0.05)
    if kind == 'run':
        x = x * 0.75; add(x, _sine20(np.linspace(150, 110, int(0.3 * SR)), 0.3, 0.09) * 0.5, 0.0)
    if cob: add(x, _cob20(0.9, 14 if cob >= 1 else 9) * (0.55 if kind != 'run' else 0.3) * cob, 0.02)   # cob 1: the square's setts; 0.5: loose stones on the ridge / road
    if far > 0.02:
        x = lp(x, 4500 - 3600 * far, 2); add(x, lp(x, 700) * 0.35 * far, 0.33); add(x, lp(x, 500) * 0.2 * far, 0.71)
    return norm(fades(fit(x, int(d * SR)), 0.0, 0.25), 0.95)
# ---- the four flashes (each its own) ----
def _flashbase20(d=1.4):  # the Door's flash: an air rush up into a soft burst, a glitter tail
    t = t_(d); u = np.clip(t / 0.22, 0, 1)
    rush = bp(noise(d), 800, 6000) * np.where(t < 0.22, u ** 2, np.exp(-(t - 0.22) / 0.09))
    burst = (np.sin(2 * np.pi * np.cumsum((40 + 50 * np.exp(-t / 0.08)) / SR)) * np.exp(-t / 0.25)) * (t >= 0.2)
    gr = np.zeros(len(t))
    for s in np.sort(rng.uniform(0.2, d - 0.1, 26)): L = 0.05; tt = t_(L); add(gr, np.sin(2 * np.pi * rng.uniform(3500, 8000) * tt) * np.exp(-tt / 0.012) * 0.22 * np.exp(-(s - 0.2) / 0.5), s)
    return norm(rush, 0.5) + norm(burst, 0.6) + gr
def flash20(kind='brick'):
    d = 1.6; x = fit(_flashbase20(1.4), int(d * SR)); t = t_(d)
    if kind == 'brick':      # RED: a stone thud + a clay-brick chime (low C major)
        add(x, _thump(75, 0.5, 1.0) * 0.8, 0.2); add(x, ringb((523, 831, 1290, 2090), 1.2, 0.5) * 0.5, 0.21)
        add(x, ringb((262, 392), 1.2, 0.6) * 0.4, 0.21); add(x, _grit(0.8, 50, 1500, 6000, 0.3) * 0.5, 0.25)
    elif kind == 'stilt':    # GREEN: a rising slide whistle + a hollow wooden "tock" (G)
        n = int(0.5 * SR); f = np.geomspace(700, 1900, n); add(x, _sine20(f, 0.5, 0.45, 0.02) * np.sin(np.pi * t_(0.5) / 0.5) ** 0.5 * 0.5, 0.02)
        add(x, ringb((784, 1175, 1568), 1.0, 0.45) * 0.4, 0.21); add(x, lp(pitch(KN[1], 0.8), 3000) * 0.6, 0.2)
    elif kind == 'stretch':  # PURPLE: a rubbery spring BOING (wobbling down) + a zip (E minor)
        n = int(0.7 * SR); tt = t_(0.7); f = 330 * (1 - 0.35 * tt / 0.7) * (1 + 0.12 * np.sin(2 * np.pi * 16 * tt) * np.exp(-tt / 0.3))
        add(x, _sine20(f, 0.7, 0.3, 0.004) * 0.6, 0.2); add(x, ringb((659, 988, 1319), 1.0, 0.4) * 0.3, 0.21)
        add(x, bp(_stick(0.18, 300, 900), 600, 3000) * 2.5 * np.linspace(0.3, 1, int(0.18 * SR)), 0.03)
    else:                    # YELLOW (puff): an airy balloon squeak + a high bell chord (D major)
        add(x, pitch(squeak(0.3), 1.4) * 0.35, 0.05); add(x, ringb((1175, 1480, 1760, 2349), 1.3, 0.6) * 0.35, 0.21)
        add(x, bp(noise(0.6), 2000, 7000) * np.sin(np.pi * t_(0.6) / 0.6) * 0.15, 0.2)
    return norm(fades(x, 0.0, 0.2), 0.85)
def flex20():  # a Brick kid flexing: a sleeve swish + "hah!"
    x = np.zeros(int(0.7 * SR)); add(x, swish18() * 0.8, 0.0); add(x, kidyell20('hah') * 0.7, 0.12); return norm(x, 0.6)
def night20(kind='hook'):
    # hook: the hard cut to the crest under the full moon: the air drops out (a low whoomp), a long cold swell, wind;
    # full: "Full moon." (night 3): a deep dread swell + a low struck stone gong
    d = 3.0; t = t_(d); x = np.zeros(len(t))
    add(x, norm(np.sin(2 * np.pi * np.cumsum((32 + 26 * np.exp(-t / 0.15)) / SR)) * np.exp(-t / 0.7), 0.8), 0.0)
    add(x, norm(lp(noise(d), 160, 3) * np.sin(np.pi * t / d) ** 0.8, 0.5), 0.0)
    add(x, rms_to(wind(d, 1.0, 0.35, 0.3), -24) * np.sin(np.pi * t / d), 0.0)
    if kind == 'full': add(x, ringb((65.4, 98, 131, 196.5, 262.8), 2.8, 1.6) * 0.5, 0.05)
    return norm(fades(x, 0.004, 0.4), 0.8)
def rise20(dur=1.5):  # three Stompers stand up: stone grinding, the crack-light igniting, gravel pouring off them
    d = max(0.6, dur) + 0.8; x = np.zeros(int(d * SR))
    for k in range(3): add(x, bcreak(dur, 70 + 15 * k, 420, (7, 12)) * 0.6, 0.2 * k)
    add(x, norm(lp(noise(d), 110, 3) * np.sin(np.pi * t_(d) / d), 0.6), 0.0)
    add(x, _grit(d, 70, 1500, 6000, 0.8) * 0.6, 0.15)
    tt = t_(dur); add(x, bp(noise(dur), 300, 1500) * (tt / dur) ** 2 * 0.25, 0.0)   # the cracks lighting: a low hiss rising
    return norm(fades(x, 0.05, 0.3), 0.75)
def mat20():  # the WELCOME mat poking out of the slab: a last puff of dust, one pebble rolling off
    x = np.zeros(int(1.2 * SR)); add(x, lp(noise(0.5), 700) * np.sin(np.pi * t_(0.5) / 0.5) * 0.4, 0.0)
    add(x, _grit(1.0, 25, 1500, 6000, 0.4) * 0.6, 0.1)
    for k, s in enumerate((0.45, 0.62, 0.74)): add(x, bp(noise(0.02), 2000, 6000) * env(0.02, 0.0003, 0.004) * (0.6 - 0.15 * k), s)
    return norm(x, 0.35)
# ---- the four powers ----
def boulder20(dur=0.9):  # the boulder flying in: a heavy tumbling whoosh (a rough whirr at its spin)
    d = max(0.3, dur); t = t_(d); u = t / d
    x = bp(noise(d), 150, 1200) * u ** 1.6 * (1 + 0.5 * np.sin(2 * np.pi * 7 * t)) + lp(noise(d), 250) * u ** 2 * 2
    return norm(fades(x, 0.05, 0.005), 0.6)
def crumble20():  # "bounce off": the boulder SMASHES on the brick shoulder and crumbles to gravel (a stone crack, a shower)
    d = 1.8; x = np.zeros(int(d * SR))
    add(x, rockhit(1.3), 0.0); add(x, rockcrack(True) * 0.7, 0.0); add(x, _thump(90, 0.4, 1.0) * 0.7, 0.0)
    add(x, _grit(1.5, 140, 1200, 7000, 0.45) * 1.2, 0.04)
    for s in np.sort(rng.uniform(0.15, 1.2, 9)): add(x, rockhit(rng.uniform(0.15, 0.4)), s)
    return norm(fades(x, 0, 0.2), 0.9)
def brush20():  # he brushes off his shoulder: two cloth brushes, a little grit
    x = np.zeros(int(0.8 * SR))
    for s in (0.0, 0.28): add(x, bp(noise(0.16), 1500, 6000) * np.sin(np.pi * t_(0.16) / 0.16) * 0.5, s)
    add(x, _grit(0.6, 30, 2000, 7000, 0.3) * 0.5, 0.05); return norm(x, 0.35)
def stilt20(kind='over', dur=1.5):
    # a Stilt kid's long stride: the long legs creaking (a slow wooden stick-slip, like an old step-ladder), the leg's slow swish
    # through the air, the foot planting far away (a hollow thump); pass: two strides (over Daniel and the bucket)
    d = max(0.6, dur); x = np.zeros(int((d + 0.6) * SR))
    n = 1 if kind == 'over' else 2
    for k in range(n):
        a = k * d / n; L = d / n
        add(x, bcreak(L * 0.9, 220, 1100, (6, 11)) * 0.5, a); add(x, norm(bp(noise(L), 250, 1400) * np.sin(np.pi * t_(L) / L) ** 2, 0.35), a)
        add(x, _mx(_thump(85, 0.5, 0.9), norm(wav('step_wood_1'), 0.5)), a + L * 0.95)
    return norm(fades(x, 0.03, 0.2), 0.7)
def wail20():  # the toddler slipping off the balcony: "waah!"
    L = 0.55; tt = t_(L); f0 = 430 * (1 + 0.25 * np.sin(np.pi * tt / L))
    v = formant_voice(f0, L, [(800, 1500, 3000), (900, 1400, 3100)], 0.13, 0.25) * np.sin(np.pi * tt / L) ** 0.8
    return norm(space(hp(v, 250), 0.15), 0.45)
def zip20(dur=0.5):  # Stretch: the rubber arms SHOOT out: a rubber-band zip rising fast, a "fwip" of air
    d = max(0.15, dur); t = t_(d); u = t / d
    f = 180 + 900 * u ** 1.3; tone = np.sign(np.sin(2 * np.pi * np.cumsum(f / SR))) * 0.3 + np.sin(2 * np.pi * np.cumsum(f * 2 / SR)) * 0.3
    x = bp(tone, 200, 4000) * (0.3 + 0.7 * u) + bp(noise(d), 1000, 6000) * (0.4 + 0.6 * u) * 0.5
    x = x * (1 + 0.4 * np.sin(2 * np.pi * 34 * t))
    return norm(fades(x, 0.01, 0.02), 0.6)
def catch20():  # caught: a rubbery thwap, a little spring wobble, the baby giggling
    x = np.zeros(int(1.4 * SR)); add(x, bp(noise(0.08), 300, 3000) * env(0.08, 0.001, 0.02) * 1.5 + _thump(140, 0.25, 0.7)[:int(0.08 * SR)], 0.0)
    tt = t_(0.45); add(x, _sine20(260 * (1 + 0.1 * np.sin(2 * np.pi * 14 * tt)), 0.45, 0.15) * 0.4, 0.01)
    add(x, pitch(giggle(), 1.18) * 0.6, 0.35); return norm(x, 0.6)
def inflate20(dur=0.55):  # Puff: she BALLOONS up: a rubbery stretching squeak rising, the air rushing in, a soft "bloomp"
    d = max(0.3, dur); t = t_(d); u = t / d
    x = bp(_stick(d, 60, 260), 500, 2500) * 1.8 * (0.4 + 0.6 * u) + bp(noise(d), 1500, 6000) * u * 0.3
    x = np.concatenate([x, _sine20(np.linspace(240, 160, int(0.25 * SR)), 0.25, 0.08) * 0.6])
    return norm(fades(x, 0.02, 0.05), 0.55)
def floaty20(dur=1.5):  # floating: a soft airy hush, gently bobbing, a far little chime
    d = max(0.4, dur); t = t_(d); x = bp(noise(d), 400, 3000) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.9 * t)) * 0.4
    for s in np.arange(0.2, d - 0.1, 0.55): add(x, _glock19(_n2f20(rng.choice([86, 88, 90, 93])), 0.8, 0.12), s)
    return norm(fades(x, 0.25, 0.3), 0.35)
def snore20(dur=2.4):  # the Brick kids asleep standing up in the wall: three snorers out of step (the "Zzz" gag)
    d = max(0.8, dur); x = np.zeros(int(d * SR) + SR)
    for k, (per, ph, r) in enumerate(((1.9, 0.0, 1.0), (2.3, 0.7, 0.85), (2.1, 1.3, 1.15))):
        s = ph
        while s < d - 0.6: add(x, pitch(snore(0.9), r) * (0.8 if k == 0 else 0.5), s); s += per
    return fades(x[:int(d * SR)], 0.05, 0.2)
def coo20():  # the pigeon on his head: "croo-croo"
    x = np.zeros(int(0.9 * SR))
    for k, s in enumerate((0.0, 0.36)):
        L = 0.28; tt = t_(L); f0 = 360 * (1 + 0.08 * np.sin(np.pi * tt / L))
        v = formant_voice(f0, L, [(380, 800, 2400), (420, 900, 2500)], 0.15, 0.15) * np.sin(np.pi * tt / L) * (1 + 0.5 * np.sin(2 * np.pi * 22 * tt))
        add(x, v, s)
    return norm(lp(x, 3000), 0.35)
def carve20(kind='hint', dur=2.0):
    # THE MOTIF of the fifth panel (low stone-bell notes): hint = two notes rising, unresolved (D, A), a low hum under them;
    # match = D A D' + the major chord shimmer (the feet match); tell = one low dark note; trace = the light tracing the giant:
    # a shimmer rising over dur, then the motif resolved
    bellf = lambda f, d, dec: ringb((f, f * 2.01, f * 2.98, f * 4.1), d, dec)
    if kind == 'tell':
        x = bellf(_n2f20(39), 2.0, 0.9) * 0.6 + _sine20(_n2f20(27), 2.0, 1.0, 0.05) * 0.4; return norm(fades(x, 0.01, 0.4), 0.4)
    if kind == 'hint':
        x = np.zeros(int(2.6 * SR)); add(x, bellf(_n2f20(50), 2.2, 0.9), 0.0); add(x, bellf(_n2f20(57), 2.0, 0.9) * 0.9, 0.42)
        add(x, _sine20(_n2f20(38), 2.6, 1.2, 0.2) * 0.35, 0.0); return norm(fades(x, 0.003, 0.5), 0.55)
    if kind == 'match':
        x = np.zeros(int(3.0 * SR)); add(x, bellf(_n2f20(50), 2.4, 1.0), 0.0); add(x, bellf(_n2f20(57), 2.2, 1.0) * 0.9, 0.22); add(x, bellf(_n2f20(62), 2.4, 1.1), 0.44)
        add(x, _pad19([_n2f20(62), _n2f20(66), _n2f20(69), _n2f20(74)], 2.4, 0.5), 0.4); add(x, shimmer(1.6) * 0.3, 0.45)
        return norm(fades(x, 0.003, 0.5), 0.6)
    d = max(0.8, dur); x = np.zeros(int((d + 2.5) * SR)); add(x, shimmer(d) * 0.6, 0.0)
    add(x, bellf(_n2f20(62), 2.2, 1.0), d - 0.05); add(x, bellf(_n2f20(69), 2.2, 1.0) * 0.8, d + 0.2); add(x, bellf(_n2f20(74), 2.2, 1.1), d + 0.45)
    return norm(fades(x, 0.1, 0.5), 0.55)
def hoodie20(kind='hold'):  # the huge hoodie held up / tugged: cloth
    x = _mx(fit(wav('cloth_2'), int(0.6 * SR)), fit(wav('cloth_0'), int(0.6 * SR)) * 0.6)
    if kind == 'tug': x = _mx(x, pitch(fit(wav('cloth_0'), int(0.5 * SR)), 1.2) * 0.7)
    return norm(fades(x, 0.01, 0.15), 0.35)
def knuckle20():  # Kyle cracks his BRICK knuckles: three stony pops, a trickle of gravel
    x = np.zeros(int(0.9 * SR))
    for k, s in enumerate((0.0, 0.07, 0.13)): add(x, _mx(bp(noise(0.03), 1200, 6000) * env(0.03, 0.0003, 0.005) * 2, _thump(200, 0.06, 0.4)) * (1 - 0.2 * k), s)
    add(x, _grit(0.7, 60, 2000, 7000, 0.35) * 0.6, 0.1); return norm(x, 0.55)
def bonk20():  # BONK: his head on the top of the frame: a hollow wooden knock, a cartoon "boing" wobbling down, a little head "thock"
    x = np.zeros(int(1.3 * SR))
    add(x, lp(pitch(KN[0], 0.62), 2600) * 1.0, 0.0); add(x, _bank(np.r_[1.0, np.zeros(int(0.4 * SR))], (180, 410, 760, 1220)) * 6, 0.0)
    tt = t_(0.9); f = 240 * (1 - 0.3 * tt / 0.9) * (1 + 0.16 * np.sin(2 * np.pi * 19 * tt) * np.exp(-tt / 0.35))
    add(x, _sine20(f, 0.9, 0.35, 0.004) * 0.55, 0.02); add(x, _thump(160, 0.15, 0.5), 0.0)
    add(x, _grit(0.5, 40, 1500, 5000, 0.25) * 0.4, 0.05)   # the wood-dust puff
    return norm(x, 0.9)
def glasses20():  # his glasses fly off: a small whoosh, they clatter on the cobbles (plastic ticks)
    x = np.zeros(int(1.0 * SR)); add(x, glint() * 0.6, 0.0)
    for k, s in enumerate((0.42, 0.55, 0.61)): add(x, _mx(bp(noise(0.02), 2500, 8000) * env(0.02, 0.0002, 0.003), ringb((3100, 5200), 0.05, 0.01) * 0.3) * (0.6 - 0.15 * k), s)
    return norm(x, 0.45)
def gasp20(): return gasp()
def cricket20(dur=2.5):  # THE DEAD SILENCE: one cricket, clear and alone
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR); s = 0.15
    while s < d - 0.1:
        for j in range(3): tt = t_(0.016); add(x, np.sin(2 * np.pi * 4300 * tt) * np.sin(np.pi * tt / 0.016), s + j * 0.034)
        s += 0.72 * rng.uniform(0.95, 1.05)
    return x[:int(d * SR)] * 0.5
def flap20(dur=0.8):  # the baggy sleeves flapping as he trudges: loose cloth flutters
    d = max(0.3, dur); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.0, d - 0.1, 0.36): add(x, fit(pitch(wav('cloth_0'), rng.uniform(1.1, 1.4)), int(0.25 * SR)) * rng.uniform(0.5, 0.9), s)
    return norm(fades(x[:int(d * SR)], 0.02, 0.1), 0.3)
def _ha20(f0, n, vow=(800, 1250, 2700), gap=0.075, L0=0.11, tail=0.6):  # one person's "ha-ha-ha": n syllables falling
    x = np.zeros(int((n * (L0 + gap) + tail) * SR)); s = 0.0
    for k in range(n):
        L = L0 * rng.uniform(0.85, 1.15); tt = t_(L); f = f0 * (1 - 0.03 * k) * (1 - 0.08 * tt / L)
        add(x, formant_voice(f, L, [vow, tuple(v * 0.95 for v in vow)], 0.13, 0.35) * np.sin(np.pi * tt / L) ** 1.2 * (1 - 0.08 * k), s); s += L + gap * rng.uniform(0.8, 1.2)
    return x
def laughs20(kind='square', dur=3.0):  # THE SQUARE CRACKED UP: kids + grown-ups laughing, bouncing, staggered (kids: the line laughing)
    d = max(0.8, dur); x = np.zeros(int((d + 1.0) * SR)); nv = 16 if kind == 'square' else 6
    for v in range(nv):
        kid = v % 2 == 0 or kind == 'kids'; f0 = rng.uniform(300, 430) if kid else rng.uniform(120, 230)
        vow = (850, 1500, 3000) if kid else (780, 1200, 2650); s = rng.uniform(0, 0.35)
        while s < d - 0.4: n = int(rng.integers(3, 7)); h = _ha20(f0, n, vow); add(x, h * rng.uniform(0.4, 1.0), s); s += len(h) / SR * rng.uniform(0.7, 1.1)
    x = lp(hp(x[:int(d * SR)], 160), 5000)
    return norm(fades(x, 0.05, 0.4), 0.6)
def hoho20():  # the Mayor laughs hardest: a big belly "HO HO HO HO"
    x = _ha20(112, 5, (480, 820, 2500), 0.09, 0.16, 0.5); add(x, bp(noise(0.3), 600, 2500) * np.sin(np.pi * t_(0.3) / 0.3) * 0.05, len(x) / SR - 0.4)
    return norm(lp(hp(x, 90), 4000), 0.6)
def mop20(kind='hand'):  # the mop: handed over (the wooden handle knocks, the wet head flops) / dropped (clatters on the cobbles)
    x = np.zeros(int(1.2 * SR)); wet = bp(noise(0.25), 300, 2500) * env(0.25, 0.004, 0.06) * 0.8
    if kind == 'hand': add(x, lp(pitch(KN[2], 1.1), 3500) * 0.7, 0.0); add(x, wet, 0.05)
    else:
        for k, s in enumerate((0.0, 0.16, 0.27, 0.34)): add(x, lp(pitch(KN[k % 4], 1.25), 4000) * (0.9 - 0.18 * k), s)
        add(x, wet * 1.2, 0.03)
    return norm(x, 0.55)
def marker20(dur=1.0):  # the marker squeaking a little door on my forehead: four squeaky strokes
    d = max(0.3, dur); x = np.zeros(int(d * SR) + SR); L = d / 4.4
    for k in range(4):
        tt = t_(L * 0.85); r = 420 + 160 * np.sin(np.pi * tt / (L * 0.85)) + 60 * k
        p = np.diff(np.floor(np.cumsum(r / SR)), prepend=0)
        add(x, bp(p, 2200 + 300 * k, 4800) * 6 * np.sin(np.pi * tt / (L * 0.85)) ** 0.6, k * L * 1.1)
    return norm(x[:int(d * SR)], 0.4)
def sniff20():  # his lip trembling: a tiny sniff
    x = np.zeros(int(0.5 * SR))
    for s in (0.0, 0.17): add(x, bp(noise(0.1), 1500, 6000) * np.sin(np.pi * t_(0.1) / 0.1) * 0.4, s)
    return norm(x, 0.25)
def grind20(dur=1.6):  # a Stomper's block arm grinding over the wall / reaching down: stone on stone, gravel spilling
    d = max(0.4, dur); x = np.zeros(int((d + 0.5) * SR))
    add(x, bcreak(d, 60, 380, (6, 11)) * 0.8, 0.0); add(x, norm(lp(noise(d), 140, 3) * np.sin(np.pi * t_(d) / d) ** 0.7, 0.6), 0.0)
    add(x, _grit(d, 60, 1500, 6000, d) * 0.6, 0.05)
    return norm(fades(x, 0.08, 0.3), 0.7)
def run20(kind='run', dur=1.5):  # Daniel sprinting: sneakers slapping the cobbles, the baggy sleeves flapping
    d = max(0.3, dur); rate = 3.8 if kind == 'run' else 4.4; x = np.zeros(int((d + 0.4) * SR)); k = 0
    for s in np.arange(0.02, d, 1 / rate):
        st = _mx(norm(stone_step(), 0.8) * rng.uniform(0.7, 1.0), bp(noise(0.06), 1500, 6000) * env(0.06, 0.001, 0.015) * 0.25)
        add(x, st, s + rng.uniform(-0.01, 0.01))
        if k % 2 == 0: add(x, fit(pitch(wav('cloth_0'), 1.3), int(0.2 * SR)) * 0.35, s + 0.05)
        k += 1
    return norm(fades(x[:int(d * SR)], 0.01, 0.08), 0.6)
def scoop20():  # the Puff girl scoops him up by the hood: a cloth yank, his surprised "hey!"
    x = np.zeros(int(0.9 * SR)); add(x, fit(pitch(wav('cloth_2'), 0.85), int(0.5 * SR)), 0.0); add(x, kidyell20('yelp') * 0.6, 0.1); return norm(x, 0.5)
def pat20(n=3):  # pat pat pat on my head (a soft palm on a hood)
    x = np.zeros(int((0.3 * n + 0.3) * SR))
    for k in range(n): add(x, lp(noise(0.05), 900) * env(0.05, 0.001, 0.012) * (1 - 0.1 * k), k * 0.27)
    return norm(x, 0.35)
def splash20():  # SPLASH into the fountain: the plunge, the slosh, drips, the bubbles
    x = np.zeros(int(2.2 * SR)); add(x, bsplash(1.3), 0.0); add(x, splash(1.6) * 0.6, 0.02); add(x, drip(2.0) * 0.4, 0.6)
    return norm(x, 0.9)
def creak20(kind='old', dur=1.2):
    # THE DOOR CREAKS: a big old oak door working on its iron straps: a slow stick-slip through plank resonances, a low groan
    # under it, the straps ticking; new: the new door twice as big: fresh wood, higher, drier, an iron hinge squeal at the end
    d = max(0.4, dur); t = t_(d)
    lo, fs = (14, (150, 320, 590, 1010, 1630)) if kind == 'old' else (20, (240, 520, 930, 1520, 2300))
    p = _stick(d, lo, lo * 3.0, 0.5); x = _bank(p, fs, 0.06) * 8 * np.sin(np.pi * t / d) ** 0.5
    x += norm(bp(noise(d), 80, 300) * np.sin(np.pi * t / d), 0.3) * (1 if kind == 'old' else 0.4)
    for s in np.sort(rng.uniform(0.1, d - 0.1, 4)): add(x, ringb((1800, 2900), 0.08, 0.02) * 0.15, s)
    if kind == 'new': add(x, bp(_stick(0.4, 500, 900), 1800, 4500) * 3 * np.sin(np.pi * t_(0.4) / 0.4), max(0, d - 0.45))
    return norm(fades(x, 0.03, 0.12), 0.75)
def ping20(kind='pop'):
    # pop: a nail pulling out of the old wood: a short wood "tchk", then a bright metallic PING (ringing, a touch of pitch drop);
    # fire: spat out like a bullet: a crack of wood, a fast "pew" zip, a short ring; stick: a nail slamming into the iron lamp
    # post: a dull metal "tung" + the nail twanging (boing)
    x = np.zeros(int(1.6 * SR))
    if kind == 'pop':
        add(x, bp(noise(0.03), 1500, 6000) * env(0.03, 0.0003, 0.006) * 1.0, 0.0)
        tt = t_(1.4); add(x, (np.sin(2 * np.pi * np.cumsum((3150 * (1 - 0.015 * np.minimum(1, tt / 0.3))) / SR)) * np.exp(-tt / 0.32)) * 0.9, 0.01)
        add(x, ringb((4900, 6800, 9100), 1.0, 0.18) * 0.35, 0.01)
    elif kind == 'fire':
        add(x, bp(noise(0.04), 800, 5000) * env(0.04, 0.0003, 0.008) * 1.2 + _thump(180, 0.08, 0.4)[:int(0.04 * SR)], 0.0)
        n = int(0.14 * SR); add(x, _sine20(np.geomspace(4200, 1300, n), 0.14, 0.1) * 0.6, 0.01)
        add(x, ringb((2800, 4400, 6300), 0.5, 0.08) * 0.4, 0.015)
    else:
        add(x, ringb((520, 1340, 2280, 3500), 1.2, 0.35) * 0.8, 0.0); add(x, _thump(120, 0.2, 0.4), 0.0)
        tt = t_(0.8); add(x, np.sin(2 * np.pi * 880 * tt) * (0.5 + 0.5 * np.sin(2 * np.pi * 28 * tt)) * np.exp(-tt / 0.22) * 0.35, 0.01)
        add(x, bp(noise(0.02), 2000, 8000) * env(0.02, 0.0002, 0.004), 0.0)
    return norm(fades(x, 0.0, 0.2), 0.85)
def tink20(kind='land'):  # the nail landing on the cobbles: tink... tink-tink / spin: it spins down like a coin
    x = np.zeros(int(1.6 * SR))
    if kind == 'land':
        for k, s in enumerate((0.0, 0.17, 0.27, 0.32)): add(x, ringb((3600, 5300, 7400), 0.3, 0.05) * (0.8 - 0.17 * k), s)
    else:
        s, per, k = 0.0, 0.11, 0
        while per > 0.012 and s < 1.3: add(x, ringb((3900, 5600), 0.12, 0.03) * (0.6 - 0.3 * s / 1.3), s); s += per; per *= 0.86; k += 1
        add(x, ringb((3700, 5400, 7600), 0.5, 0.12) * 0.4, s)
    return norm(x, 0.5)
def groan20(dur=1.5):  # the planks bowing out: a long low wooden groan, little cracks in it
    d = max(0.5, dur); t = t_(d); x = _bank(_stick(d, 6, 14, 0.5), (95, 210, 380, 640), 0.07) * 10 * np.sin(np.pi * np.minimum(1, t / d * 1.2)) ** 0.6
    for s in np.sort(rng.uniform(0.2, d, 3)): add(x, _splinter(0.12, 1200, 1500) * 0.15, s)
    return norm(fades(x, 0.2, 0.2), 0.6)
def mopping20(dur=2.0):  # Daniel mopping the cobbles: wet swishes back and forth, the odd squelch
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR)
    for k, s in enumerate(np.arange(0.0, d - 0.3, 0.62)):
        L = 0.5; tt = t_(L); add(x, bp(noise(L), 500 if k % 2 else 700, 3000) * np.sin(np.pi * tt / L) ** 2 * 0.5 + bp(noise(L), 200, 600) * np.sin(np.pi * tt / L) ** 2 * 0.3, s)
    return norm(fades(x[:int(d * SR)], 0.1, 0.2), 0.35)
def hum20(kind='warm', dur=3.0, p0=None, per=2.17, h0=None, hper=0.86):
    # the Door's warm HUM (light leaking through the planks): low tones beating slowly, a soft glassy shimmer; leak: faint, fading
    # in; pulse (night 2): throbbing with the footsteps (p0 + k * per) and, from h0, with the heartbeat (lub-dub, hper)
    d = max(0.5, dur); t = t_(d)
    x = sum(np.sin(2 * np.pi * f * t + k) * a for k, (f, a) in enumerate(((110, 1.0), (110.7, 0.8), (220.4, 0.5), (330.2, 0.25), (165, 0.3))))
    x = lp(x, 1800) + bp(noise(d), 2000, 6000) * 0.02 * (1 + np.sin(2 * np.pi * 0.3 * t))
    if kind == 'leak': x = x * np.minimum(1, t / 1.0) * 0.6
    elif kind == 'pulse':
        g = np.full(len(t), 0.25)
        if p0 is not None:
            for s in np.arange(p0 % per - per, d, per): g += 0.9 * np.exp(-np.abs(t - s) / 0.25)
        if h0 is not None:
            w = np.clip((t - h0 + 0.2) / 0.7, 0, 1)
            for s in np.arange(h0, d, hper): g += w * (1.0 * np.exp(-np.maximum(0, t - s) / 0.08) * (t >= s) + 0.6 * np.exp(-np.maximum(0, t - s - 0.18) / 0.08) * (t >= s + 0.18))
        x = x * np.minimum(g, 1.6)
    return norm(fades(x, 0.3 if kind != 'pulse' else 0.1, 0.3), 0.5)
def palm20():  # his palm on the warm planks: a soft pat on wood
    return norm(lp(pitch(KN[3], 0.7), 1500) * 0.6, 0.3)
def bucket20():  # the bucket rocking on the cobbles: a tin wobble, the water sloshing
    x = np.zeros(int(1.2 * SR))
    for k, s in enumerate((0.0, 0.22, 0.38, 0.5)): add(x, ringb((420, 1130, 2050), 0.3, 0.07) * (0.6 - 0.12 * k), s)
    add(x, bp(noise(0.6), 300, 2500) * np.sin(np.pi * t_(0.6) / 0.6) * 0.15, 0.05); return norm(x, 0.4)
def crack20(n=4, dur=0.8):  # the Brick kids in the wall cracking: sharp stony cracks + grit
    d = max(0.3, dur); x = np.zeros(int((d + 0.8) * SR))
    for s in np.sort(rng.uniform(0, d, n)): add(x, rockcrack(False) * rng.uniform(0.6, 1.0), s); add(x, hp(noise(0.03), 1500) * env(0.03, 0.0003, 0.005) * 0.8, s)
    return norm(x, 0.7)
def sandbag20():  # ONE FOOTSTEP BURIED ME: the stack topples onto him: heavy sacks flumping down (rings of bags), sand hissing, "oof"
    x = np.zeros(int(1.6 * SR))
    for k in range(15):
        s = 0.35 * (k / 15) ** 0.8 + rng.uniform(0, 0.04)
        add(x, (lp(noise(0.18), 500) * env(0.18, 0.002, 0.04) * 2.5 + _thump(rng.uniform(70, 110), 0.2, 0.6)[:int(0.18 * SR)]) * rng.uniform(0.6, 1.0), s)
    add(x, bp(noise(0.9), 2000, 7000) * np.exp(-t_(0.9) / 0.3) * 0.15, 0.25)
    L = 0.22; tt = t_(L); add(x, lp(formant_voice(260 * (1 - 0.2 * tt / L), L, [(600, 1100, 2600), (500, 1000, 2500)], 0.15, 0.3), 1500) * np.sin(np.pi * tt / L) * 0.6, 0.42)
    return norm(x, 0.85)
def dig20(dur=0.6):  # digging out of the sandbags: sacks shoved aside, sand pouring, cloth
    d = max(0.3, dur); x = np.zeros(int((d + 0.5) * SR))
    for s in np.arange(0.0, d, 0.22): add(x, lp(noise(0.2), 700) * env(0.2, 0.01, 0.06) * 1.5 * rng.uniform(0.6, 1.0), s)
    add(x, bp(noise(d), 2500, 7000) * 0.06, 0.0); add(x, hoodie20() * 0.6, d * 0.5); return norm(x, 0.45)
def heart20(per=0.86, dur=4.0):  # the heartbeat (lub-dub every `per` s): a deep chest thump with enough harmonics for a phone
    d = max(0.5, dur); x = np.zeros(int((d + 0.6) * SR))
    def th(f0, a): tt = t_(0.3); return np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum((f0 * (1 + 0.5 * np.exp(-tt / 0.02))) / SR))) * np.exp(-tt / 0.07) * a
    k = 0
    for s in np.arange(0.0, d, per): add(x, th(52, 1.0 * min(1, 0.6 + 0.1 * k)), s); add(x, th(46, 0.6 * min(1, 0.6 + 0.1 * k)), s + 0.18); k += 1
    return norm(lp(x, 900), 0.8)
def shatter20():  # THE WALL SHATTERED: a deep impact, the stones bursting, blocks raining down, gravel, dust
    d = 2.4; x = np.zeros(int(d * SR))
    add(x, norm(np.tanh(2 * np.sin(2 * np.pi * np.cumsum((35 + 45 * np.exp(-t_(1.5) / 0.1)) / SR))) * np.exp(-t_(1.5) / 0.4), 1.0), 0.0)
    add(x, rockcrack(True), 0.0); add(x, norm(bp(noise(0.5), 200, 5000) * env(0.5, 0.001, 0.08), 0.9), 0.0)
    for s in np.sort(rng.uniform(0.1, 1.8, 18)): add(x, rockhit(rng.uniform(0.3, 0.9)), s)
    add(x, _grit(2.2, 160, 1200, 7000, 0.8), 0.05)
    return norm(fades(x, 0, 0.3), 0.95)
def kidyell20(kind='whoa'):  # kids: whoa = three "whoaaa"s falling (flying Bricks / Kyle plucked); yelp = Kyle's "hey!"; hah = a flex
    if kind in ('yelp', 'hah'):
        L = 0.2 if kind == 'yelp' else 0.16; tt = t_(L); f0 = (420 if kind == 'yelp' else 330) * (1 + 0.15 * np.sin(np.pi * tt / L))
        return norm(space(hp(formant_voice(f0, L, [(700, 1800, 2900), (750, 1300, 2800)], 0.14, 0.3) * np.sin(np.pi * tt / L) ** 0.7, 200), 0.12), 0.45)
    x = np.zeros(int(1.2 * SR))
    for k in range(3):
        L = rng.uniform(0.6, 0.9); tt = t_(L); f0 = rng.uniform(320, 420) * (1.15 - 0.4 * tt / L)
        add(x, formant_voice(f0, L, [(500, 900, 2600), (700, 1100, 2700)], 0.14, 0.3) * np.sin(np.pi * tt / L) ** 0.7 * rng.uniform(0.6, 1.0), rng.uniform(0, 0.15))
    return norm(lp(hp(x, 200), 4500), 0.45)
def strike20():  # STILTS FELL LIKE BOWLING PINS: the sweep, then a STRIKE: wooden pins (long legs) clattering, the bodies thudding
    d = 2.0; x = np.zeros(int(d * SR))
    add(x, norm(lp(noise(0.4), 300) * np.linspace(0.2, 1, int(0.4 * SR)), 0.5), 0.0)          # the sweep rolling in
    for s in np.sort(0.35 + rng.uniform(0, 0.5, 16) ** 1.5): add(x, lp(pitch(KN[int(rng.integers(4))], rng.uniform(0.8, 1.3)), 5000) * rng.uniform(0.4, 1.0), s)
    for k in range(3): add(x, _thump(rng.uniform(60, 80), 0.4, 0.9) + norm(wav('bodyfall_0'), 0.4)[:int(0.4 * SR)], 0.7 + 0.12 * k)
    return norm(fades(x, 0, 0.3), 0.9)
def knot20(dur=0.6):  # STRETCHES GOT KNOTTED: rubber arms stretched and twisted (a rubbery squeal, a twist creak), pulled tight (squeak-pop)
    d = max(0.3, dur); t = t_(d); r = 150 + 500 * (t / d) ** 1.5
    x = bp(np.diff(np.floor(np.cumsum(r / SR)), prepend=0), 600, 3000) * 7 * (0.4 + 0.6 * t / d)
    x = np.concatenate([x, np.zeros(int(0.4 * SR))]); add(x, pitch(squeak(0.25), 1.1) * 0.6, d - 0.05)
    return norm(fades(x, 0.01, 0.1), 0.6)
def pop20(pre=0.25):  # PUFFS GOT POPPED: the flat-hand swat whooshing in (pre s), POP, the air rushing out (a falling raspberry)
    x = np.zeros(int((pre + 1.2) * SR)); add(x, norm(fit(pitch(wav('whoosh_1'), 0.8), int(pre * SR)), 0.5) * np.linspace(0.3, 1, int(pre * SR)), 0.0)
    add(x, norm(hp(noise(0.012), 800) * env(0.012, 0.0002, 0.003), 1.0) + norm(_thump(110, 0.25, 1.0), 0.6)[:int(0.012 * SR)], pre)
    add(x, norm(_thump(110, 0.25, 1.0), 0.5), pre)
    L = 0.55; tt = t_(L); f0 = 200 * (1 - 0.55 * tt / L)
    add(x, _formants(_glottal(f0, L, 0.6, 0.6), (500, 1100, 2400), 0.3) * np.exp(-tt / 0.3) * 0.5, pre + 0.03)
    return norm(x, 0.9)
def hay20():  # she drops into the hay cart: a crunchy straw "fwump", the cart's wood creaking
    x = np.zeros(int(1.0 * SR)); add(x, _splinter(0.5, 2500, 1500) * 0.4 + lp(noise(0.5), 400) * env(0.5, 0.003, 0.08) * 1.2, 0.0)
    add(x, bcreak(0.4, 300, 1200, (14, 20)) * 0.3, 0.1); return norm(x, 0.55)
def crunch20():  # the fist closing round Kyle: rock fingers crunching shut, a heavy grind, grit
    x = np.zeros(int(1.4 * SR)); add(x, rockcrack(True) * 0.8, 0.0); add(x, _thump(70, 0.5, 1.0), 0.0); add(x, bcreak(0.5, 60, 400, (10, 16)) * 0.5, 0.05)
    add(x, _grit(1.0, 80, 1500, 6000, 0.4) * 0.6, 0.05); return norm(x, 0.9)
def mouth20(dur=2.0):  # lifted toward the glowing mouth: a furnace breathing, a deep growl rising as the crack brightens
    d = max(0.5, dur); t = t_(d); u = t / d; f0 = 46 + 22 * u
    g = _formants(_glottal(f0, d, 0.7, 0.5), (300 + 200 * 0.5, 700, 1800), 0.3) * (0.3 + 0.7 * u)
    fire_ = bp(noise(d), 200, 1500) * (0.5 + 0.5 * slow(d, 6)) * (0.2 + 0.8 * u)
    return norm(fades(norm(g, 0.6) + norm(fire_, 0.5), 0.2, 0.15), 0.7)
def shout20(dur=1.0):  # the crowd hiding behind the fountain: "DOOR BOY, RUN!" (many voices, three accents, under the narration)
    d = max(0.4, dur); x = np.zeros(int((d + 0.6) * SR))
    for v in range(10):
        for k, fr in enumerate((0.08, 0.22, 0.6)):
            L = (0.22, 0.2, 0.42)[k] * rng.uniform(0.9, 1.1); tt = t_(L); f0 = rng.choice([180, 240, 320, 400]) * rng.uniform(0.95, 1.08) * (1 + 0.2 * np.sin(np.pi * tt / L))
            vow = [(500, 900, 2600), (650, 1100, 2700), (700, 1300, 2700)][k]
            add(x, _formants(_glottal(f0, L, 0.4, 0.1), vow, 0.2) * np.sin(np.pi * tt / L) ** 0.6 * rng.uniform(0.5, 1.0), fr * d + rng.uniform(-0.03, 0.04))
    return norm(lp(hp(x, 180), 4000), 0.6)
def roar20(dur=8.0):  # THE DOOR WHITE-HOT: a roaring furnace (fluttering flame, a deep hum, crackles), blazing up in the first second
    d = max(1.0, dur); t = t_(d); ramp = np.clip(t / 1.0, 0, 1) ** 1.5
    x = norm(lp(noise(d), 500, 2) * (0.6 + 0.4 * slow(d, 8)), 0.6) + norm(bp(noise(d), 250, 1600) * (0.5 + 0.5 * slow(d, 14)), 0.4)
    x += (np.sin(2 * np.pi * 60 * t) + 0.5 * np.sin(2 * np.pi * 120 * t + 1) + 0.25 * np.sin(2 * np.pi * 180 * t)) * 0.15
    for s in rng.uniform(0, d, int(d * 9)): add(x, bp(noise(0.015), 2000, 8000) * env(0.015, 0.0002, 0.003) * rng.uniform(0.1, 0.5), s)
    return norm(fades(fit(x, int(d * SR)) * (0.25 + 0.75 * ramp), 0.05, 0.05), 0.6)
def blaze20():  # the Door BLAZES: a whoomp of flame + a bright sizzle
    x = np.zeros(int(1.5 * SR)); add(x, tboom() * 0.8, 0.0); add(x, bp(noise(1.2), 3000, 9000) * np.exp(-t_(1.2) / 0.4) * 0.2, 0.05); return norm(x, 0.8)
def swell20(dur=0.6):  # the shadow climbing the house fronts: a deep reversed swell into "huge", then a low hit
    d = max(0.3, dur); t = t_(d); x = np.concatenate([bp(noise(d), 120, 900) * (t / d) ** 3 + lp(noise(d), 150) * (t / d) ** 2 * 2, np.zeros(int(1.4 * SR))])
    add(x, norm(boom(1.4), 0.9), d - 0.01); return norm(fades(x, 0.02, 0.3), 0.85)
def dis20():  # the dissolve feet onto feet: a soft reversed shimmer
    d = 0.5; t = t_(d); return norm(bp(noise(d), 2000, 8000) * (t / d) ** 2.5 + shimmer(0.5)[:int(d * SR)] * 0.3 * (t / d), 0.3)
def snap20():  # Kyle snaps a brick knuckle off his own fist: a sharp stone CRACK, a grunt, grit
    x = np.zeros(int(0.9 * SR)); add(x, norm(hp(noise(0.03), 1000) * env(0.03, 0.0002, 0.006), 1.0) + norm(_thump(160, 0.12, 1.0), 0.4)[:int(0.03 * SR)], 0.0)
    add(x, _grit(0.6, 70, 2000, 7000, 0.3) * 0.6, 0.02); add(x, grunt15('kid') * 0.4, 0.05); return norm(x, 0.7)
def throw20(kind='small'):  # a throw: small (the brick chunk: a whoosh + a tumbling whirr); giant (the giant hurls the Stomper: a huge slow whoosh, his "hnnah!")
    if kind == 'small':
        w = norm(pitch(wav('whoosh_0'), 1.2), 0.7); x = np.concatenate([w, np.zeros(int(0.3 * SR))]); tt = t_(0.4)
        add(x, bp(noise(0.4), 800, 3000) * (1 + np.sin(2 * np.pi * 18 * tt)) * np.linspace(1, 0.2, len(tt)) * 0.2, 0.08); return norm(x, 0.6)
    w = norm(pitch(wav('whoosh_1'), 0.45), 0.8); x = np.concatenate([w, np.zeros(int(0.8 * SR))])
    add(x, norm(lp(noise(1.2), 300) * np.sin(np.pi * t_(1.2) / 1.2), 0.7), 0.0)
    L = 0.4; tt = t_(L); add(x, lp(_formants(_glottal(110 * (1 + 0.1 * np.sin(np.pi * tt / L)), L, 0.5, 0.3), (500, 1000, 2400), 0.25), 2500) * np.sin(np.pi * tt / L) * 0.4, 0.05)
    return norm(x, 0.85)
def smack20():  # the brick chunk smacks into the white-hot frame: stone on wood, a burst of sparks, a sizzle
    x = np.zeros(int(1.2 * SR)); add(x, lp(pitch(KN[1], 0.75), 3000), 0.0); add(x, rockhit(0.8), 0.0)
    add(x, bp(noise(0.9), 3000, 9000) * np.exp(-t_(0.9) / 0.25) * 0.35, 0.01)
    for s in rng.uniform(0.02, 0.5, 12): add(x, bp(noise(0.01), 3000, 9000) * env(0.01, 0.0002, 0.002) * rng.uniform(0.2, 0.6), s)
    return norm(x, 0.8)
def explode20():  # THE DOOR EXPLODED: a sub boom, the burst, oak splintering, planks raining down and clattering on the cobbles
    d = 3.2; x = np.zeros(int(d * SR)); tt = t_(2.5)
    add(x, norm(np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum((30 + 70 * np.exp(-tt / 0.08)) / SR))) * np.exp(-tt / 0.6), 1.0), 0.0)
    add(x, norm(bp(noise(0.8), 150, 6000) * env(0.8, 0.0005, 0.12), 1.0) * 0.9, 0.0)
    add(x, _splinter(0.9, 2600, 1000) * 0.5, 0.0)
    for s in np.sort(0.45 + rng.uniform(0, 1.8, 16) ** 1.3): add(x, lp(pitch(KN[int(rng.integers(4))], rng.uniform(0.6, 1.0)), 3500) * rng.uniform(0.25, 0.7), s)
    add(x, norm(lp(noise(d), 120, 3) * np.exp(-t_(d) / 1.2), 0.5), 0.0)
    return norm(fades(x, 0, 0.3), 0.97)
def beam20(dur=1.2):  # the white light column bends across the square: a bright zap, then a singing beam (a high chord, wobbling)
    d = max(0.4, dur); t = t_(d); x = np.zeros(int((d + 0.4) * SR))
    n = int(0.25 * SR); add(x, _sine20(np.geomspace(2600, 500, n), 0.25, 0.15) * 0.4, 0.0)
    b = sum(np.sin(2 * np.pi * f * t * (1 + 0.004 * np.sin(2 * np.pi * 5 * t)) + k) for k, f in enumerate((880, 1320, 1760, 2640))) / 4
    add(x, (b * 0.4 + bp(noise(d), 3000, 9000) * 0.15) * np.minimum(1, t / 0.15), 0.05)
    return norm(fades(x, 0.005, 0.25), 0.55)
def hitchest20():  # the light hits his chest: a soft heavy "whump", a glitter, his breath catching
    x = np.zeros(int(1.4 * SR)); add(x, tboom() * 0.8, 0.0); add(x, sparkle() * 0.4, 0.05)
    L = 0.25; tt = t_(L); add(x, bp(noise(L), 800, 3500) * (tt / L) * 0.25, 0.05); return norm(x, 0.75)
def grow20(dur=2.2):
    # THE GROW: a huge rising swell (a low tone gliding up two octaves, the air), a shimmer, the hoodie stretching (cloth creaks
    # quickening and rising), the joints creaking deep; it builds to the size beat
    d = max(0.6, dur); t = t_(d); u = t / d
    f = 45 * 2 ** (2 * u ** 1.3); tone = np.tanh(1.5 * np.sin(2 * np.pi * np.cumsum(f / SR))) * (0.2 + 0.8 * u ** 1.5)
    air = bp(noise(d), 300, 4000) * u ** 2 * 0.6
    cl = bp(np.diff(np.floor(np.cumsum((20 + 120 * u ** 1.5) / SR)), prepend=0), 900, 3500) * 6 * (0.3 + 0.7 * u)
    x = norm(tone, 0.7) + norm(air, 0.4) + norm(cl, 0.35) + shimmer(d)[:len(t)] * 0.35 + bcreak(d, 80, 400, (5, 10))[:len(t)] * 0.3
    return norm(fades(x, 0.1, 0.03), 0.85)
def growhit20():  # the size beat: his head clears the Stomper's: a huge low hit + a brass-like "BWAAM" (D major), a cymbal
    x = np.zeros(int(2.4 * SR)); add(x, norm(boom(2.0), 0.8), 0.0)
    for m in (38, 50, 54, 57, 62): add(x, _brass19(_n2f20(m), 1.6, 0.35) * np.exp(-t_(1.6) / 0.8), 0.0)
    add(x, _cym19(0.8), 0.0); return norm(fades(x, 0, 0.4), 0.9)
def rip20():  # MY HOODIE BECAME A CROP TOP: the seam ripping (a dense tearing crackle), a cloth flap
    d = 0.42; t = t_(d); x = bp((rng.random(len(t)) < 2200 / SR * (0.3 + 0.7 * t / d)) * rng.uniform(0.3, 1, len(t)), 1200, 7000) * 4 * np.minimum(1, (d - t) / 0.02 + 0.0)
    x = np.concatenate([x, np.zeros(int(0.4 * SR))]); add(x, fit(wav('cloth_2'), int(0.35 * SR)) * 0.5, d - 0.02); return norm(x, 0.7)
def pluck20():  # the fist pried open by two giant fingers: rock creaking, a little "pop" as Kyle comes free
    x = np.zeros(int(1.0 * SR)); add(x, bcreak(0.35, 80, 500, (10, 16)) * 0.6, 0.0); add(x, _grit(0.5, 50, 2000, 6000, 0.3) * 0.5, 0.05)
    tt = t_(0.08); add(x, np.sin(2 * np.pi * np.cumsum((900 - 400 * tt / 0.08) / SR)) * np.exp(-tt / 0.03) * 0.5, 0.33); return norm(x, 0.55)
def tumble20(dur=1.5):  # the Stomper tumbling away over the mountain: a receding rush (falling in pitch), rock clattering, fading
    d = max(0.5, dur); t = t_(d); u = t / d
    x = bp(noise(d), 200, 1800) * (1 - u) ** 1.5 * (1 + 0.5 * np.sin(2 * np.pi * (4 - 2 * u) * t))
    x = lp(x, 3000) + norm(lp(noise(d), 200), 0.3) * (1 - u) ** 2
    return norm(fades(x, 0.05, 0.2), 0.55)
def farthud20():  # it lands far away behind the mountain: a dull distant thud, a long rolling rumble, the slopes slapping it back
    d = 3.0; x = np.zeros(int(d * SR)); b = lp(boom20('land', 0.0, 0), 400, 2); add(x, b, 0.0); add(x, lp(b, 300) * 0.4, 0.55); add(x, lp(b, 250) * 0.22, 1.2)
    return norm(fades(x, 0.0, 0.4), 0.7)
def blink20():  # the four Stompers look (up at me / at each other): a nervous little stone creak
    return norm(fades(bcreak(0.3, 120, 700, (14, 22)) * 0.6 + _grit(0.3, 30, 2000, 6000, 0.2)[:int(0.3 * SR)] * 0.4, 0.01, 0.05), 0.35)
def comedy20(dur=1.0):  # AND RAN: the four Stompers' comedy run: fast timpani "bom-bom-bom" footsteps out of step, rocks clattering, going away
    d = max(0.4, dur); x = np.zeros(int((d + 0.6) * SR))
    for r in range(4):
        s = rng.uniform(0, 0.1); per = rng.uniform(0.2, 0.26)
        while s < d:
            g = (1 - 0.6 * s / d) * rng.uniform(0.6, 1.0); f0 = rng.uniform(95, 130)
            add(x, (np.tanh(1.8 * _sine20(np.linspace(f0 * 1.3, f0, int(0.25 * SR)), 0.25, 0.08)) + lp(noise(0.25), 300) * env(0.25, 0.001, 0.03)) * g, s)
            if rng.random() < 0.4: add(x, rockhit(0.2 * g), s + 0.03)
            s += per
    return norm(fades(x[:int(d * SR)], 0.01, 0.15), 0.7)
def thermos20():  # Kyle offers the tiny thermos: the cap clicking off, a little pour, a slurp
    x = np.zeros(int(1.6 * SR))
    for k in range(4): add(x, ringb((2600, 4100), 0.04, 0.01) * 0.4, k * 0.05)
    add(x, bp(noise(0.5), 800, 3500) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t_(0.5))) * np.sin(np.pi * t_(0.5) / 0.5) * 0.3, 0.3)
    for b in rng.uniform(0.3, 0.75, 6): add(x, bubble() * 0.15, b)
    L = 0.3; tt = t_(L); add(x, bp(noise(L), 1000, 5000) * (1 + np.sin(2 * np.pi * 30 * tt)) * np.sin(np.pi * tt / L) * 0.25, 1.0)
    return norm(x, 0.4)
def skip20(dur=2.0):  # Mia skipping through: light sneaker hops (hop-step), a happy hum
    d = max(0.4, dur); x = np.zeros(int((d + 0.4) * SR))
    for s in np.arange(0.0, d, 0.5):
        for k, ds in enumerate((0.0, 0.17)): add(x, norm(stone_step(), 0.6) * (0.7 if k else 1.0) * rng.uniform(0.7, 1.0), s + ds)
    return norm(fades(x[:int(d * SR)], 0.01, 0.1), 0.45)
# ---- the beds ----
def s20_amb(kind, d):
    # c20_day the town square by day (the suburb + birds + the fountain); c20_fest the birthday (+ the crowd murmuring); c20_room
    # Daniel's bedroom; c20_night (nights 1-2: crickets, wind, a far low rumble from the mountain); c20_night3 (the full moon:
    # wind, the rumble stronger, no crickets: they went quiet); c20_sun the morning (birds, lively); c20_off nothing
    if kind == 'c20_off': return np.zeros(int(d * SR))
    if d < 0.35: return np.zeros(int(d * SR))
    if kind in ('c20_day', 'c20_fest'):
        x = rms_to(lp(loop(wav('amb_suburb'), d), 6000), -43) + birds(d) * 0.18 + fit(rms_to(trickle(d), -52), int(d * SR))
        if kind == 'c20_fest': x += rms_to(lp(sum(voice_babble(d, rng.uniform(140, 380), True) * rng.uniform(0.5, 1.0) for _ in range(10)), 3000), -42)
    elif kind == 'c20_room': x = rms_to(room(d), -47) + lp(birds(d), 4000) * 0.07
    elif kind == 'c20_night': x = rms_to(_crickets19(d, 6), -48) + rms_to(wind(d, 1.0, 0.25, 0.25), -49) + rms_to(lp(noise(d), 70, 3), -52)
    elif kind == 'c20_night3': x = rms_to(wind(d, 1.3, 0.35, 0.3), -45) + rms_to(lp(noise(d), 70, 3) * (0.7 + 0.3 * slow(d, 0.3)), -47) + rms_to(_crickets19(d, 2), -60)
    elif kind == 'c20_sun': x = rms_to(lp(loop(wav('amb_suburb'), d), 4000), -49) + birds(d) * 0.32 + lp(birds(d), 5500) * 0.2 + fit(rms_to(trickle(d), -54), int(d * SR))
    else: return s19_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# ---- the music (ORIGINAL, procedural; one theme in many dresses; flat under the voice; sections from cues.js) ----
# THE DOOR THEME (eighth-note grid, 4 bars, semitones above the tonic, major): a climbing "step through" figure that answers itself
THEME20 = [(0, 0, 1), (1, 4, 1), (2, 7, 1), (3, 9, 1), (4, 7, 2), (6, 4, 1), (7, 2, 1),
           (8, 4, 1), (9, 7, 1), (10, 12, 2), (12, 11, 1), (13, 9, 1), (14, 7, 2),
           (16, 5, 1), (17, 9, 1), (18, 12, 1), (19, 14, 1), (20, 12, 2), (22, 9, 1), (23, 5, 1),
           (24, 7, 1), (25, 4, 1), (26, 2, 1), (27, 4, 1), (28, 0, 4)]
CH20 = [(0, 7), (0, 7), (5, 12), (7, 14)]                     # bass (root, fifth) per bar: I I IV V
MIN20 = {4: 3, 9: 8, 11: 10, 16: 15, 21: 20, 23: 22}          # major -> natural minor (3rd, 6th, 7th)
def _deg20(x, minor): return MIN20.get(x % 12, x % 12) + 12 * (x // 12) if minor else x
CFG20 = {   # kind: (bpm, tonic midi, minor, lead, bass, drums, pad, melody density)
    'heroic': (126, 62, 0, 'brass', 'oom', 'march', 1, 1.0), 'hero': (126, 62, 0, 'brass', 'oom', 'march', 1, 1.0),
    'town': (132, 67, 0, 'pizzglock', 'walk', 'block', 0, 1.0), 'town2': (132, 67, 0, 'glock', 'walk', 'block', 0, 0.5),
    'lull': (72, 67, 0, 'glock', 'long', None, 1, 0.5), 'box': (92, 74, 0, 'glock', None, None, 1, 1.0),
    'myst': (66, 62, 1, 'glocklow', 'long', None, 1, 0.35), 'myst2': (70, 62, 0, 'glocklow', 'long', None, 1, 0.35),
    'fest': (128, 65, 0, 'brass', 'oom', 'march', 0, 1.0), 'tease': (120, 65, 0, 'bsn', 'oom', 'block', 0, 1.0),
    'sad': (64, 62, 1, 'bsnslow', 'long', None, 1, 0.5), 'sneak': (100, 62, 1, 'clarlow', 'walk', 'block', 0, 0.5),
    'pulse': (96, 50, 1, None, 'drive', 'toms', 1, 0.0), 'battle': (150, 50, 1, 'brasslow', 'drive', 'battle', 0, 1.0),
    'battle2': (156, 50, 1, 'brasslow', 'drive', 'battle', 0, 1.0), 'dread': (60, 38, 1, None, None, 'slowtom', 1, 0.0),
    'dread2': (60, 38, 1, None, 'drive', 'slowtom', 1, 0.0), 'rise': (110, 50, 1, None, 'drive', 'roll', 1, 0.0),
    'comic': (164, 67, 0, 'bsn', 'oom', 'block', 0, 1.0), 'warm': (84, 62, 0, 'clarglock', 'long', None, 1, 0.5),
}
MREL20 = {'heroic': 0.5, 'hero': 1.0, 'town': 0.0, 'town2': -2.0, 'lull': -3.0, 'box': -2.5, 'myst': -3.5, 'myst2': -3.5, 'fest': 0.0,
          'tease': -0.5, 'sad': -3.0, 'sneak': -2.5, 'pulse': -1.5, 'battle': 0.5, 'battle2': 0.5, 'dread': -2.5, 'dread2': -2.0,
          'rise': -0.5, 'comic': -0.5, 'warm': -1.5}
def _sec20(kind, d):
    bpm, ton, minor, lead, bass, drums, pad, dens = CFG20[kind]
    e8 = 60 / bpm / 2; n = int((d + 1.5) * SR); x = np.zeros(n); nb = int(d / e8) + 2
    N = lambda deg, oc=0: _n2f20(ton + _deg20(deg, minor) + 12 * oc)
    def put(clip, s):
        if s < d + 0.25: add(x, clip, s)
    for k in range(nb):
        bar = (k // 8) % 4; pos = k % 8; s = k * e8; r, fi = CH20[bar]
        if bass == 'oom':
            if pos in (0, 4): put(_pizz19(N(r, -2), 0.35, 1.0), s)
            if pos in (2, 6): put(_pizz19(N(fi, -1), 0.25, 0.55), s)
        elif bass == 'walk':
            pat = {0: r, 2: fi, 4: r + 12, 6: fi}
            if pos in pat: put(_pizz19(N(pat[pos], -2), 0.4, 0.85 if pos == 0 else 0.6), s)
        elif bass == 'drive':
            put(_pizz19(N(r, -1 if ton < 45 else -2), 0.22, 0.75 if pos % 2 == 0 else 0.5), s)
        elif bass == 'long' and pos == 0:
            put(_pizz19(N(r, -2), 1.2, 0.7), s)
        if pad and pos == 0: put(_pad19([N(r, -1), N(r + 4 if not minor else r + 3, -1), N(fi, -1)], 8 * e8 + 0.35, 0.28), s)
        if drums == 'march':
            if pos in (0, 4): put(_kick19(0.55), s)
            if pos in (2, 6): put(_snare19(0.3), s)
            if pos == 7 and bar == 3: put(_snare19(0.2), s + e8 / 2)
            if pos == 0 and bar == 0: put(_cym19(0.35), s)
        elif drums == 'block':
            if pos in (2, 6): put(_tick19(0.22), s)
        elif drums == 'toms':
            if pos in (0, 3, 6): put(_mx(_kick19(0.6), _pizz19(_n2f20(45), 0.3, 0.3)), s)
        elif drums == 'battle':
            if pos in (0, 3, 6): put(_kick19(0.7), s)
            if pos in (2, 6): put(_snare19(0.4), s)
            if pos == 0 and bar % 2 == 0: put(_cym19(0.3), s)
        elif drums == 'slowtom':
            if k % 8 == 0: put(_kick19(0.5), s)
        elif drums == 'roll':
            if pos in (0, 4): put(_kick19(0.6), s)
    if drums == 'roll':     # building: a snare roll swelling over the whole section
        for s in np.arange(0.0, d, 0.06): put(_snare19(0.05 + 0.35 * (s / d) ** 2), s)
    if kind in ('dread', 'dread2'): put(_pad19([N(0, -1), N(7, -1), N(1, 0), N(0, 0)], d + 0.35, 0.5), 0.0)
    if kind == 'rise': put(_pad19([N(0), N(3), N(7)], d + 0.3, 0.3) * np.linspace(0.3, 1.2, int((d + 0.3) * SR)), 0.0)
    if lead and dens > 0:
        L = 32 * e8; reps = int(d / L) + 1
        for rep in range(reps):
            for i_, (p, m, ln) in enumerate(THEME20):
                if dens < 1 and (i_ % int(round(1 / dens))) != 0 and ln < 2: continue
                s = rep * L + p * e8; f = N(m); dl = ln * e8
                if lead == 'brass': put(_brass19(f, dl * 0.85, 0.5), s); put(_glock19(f * 2, 0.6, 0.1), s)
                elif lead == 'brasslow': put(_brass19(f / 2, dl * 0.8, 0.55), s)
                elif lead == 'pizzglock': put(_pizz19(f, 0.35, 0.7), s); put(_glock19(f * 2, 0.7, 0.18), s)
                elif lead == 'glock': put(_glock19(f, 1.3, 0.4), s)
                elif lead == 'glocklow': put(_glock19(f, 1.8, 0.35), s)
                elif lead == 'bsn': put(_reed19(f / 2, dl * 0.6, 0.6, 'bsn'), s)
                elif lead == 'bsnslow': put(_reed19(f / 2, dl * 0.95, 0.6, 'bsn'), s * 1.0)
                elif lead == 'clarlow': put(_reed19(f / 2, dl * 0.7, 0.5, 'clar'), s)
                elif lead == 'clarglock': put(_reed19(f, dl * 0.9, 0.4, 'clar'), s); put(_glock19(f * 2, 1.0, 0.1), s) if ln >= 2 else None
    return x
def music20(n, secs):
    out = np.zeros(n)
    for a, b, kind in secs:
        d = b - a; s = _sec20(kind, d); m = int(d * SR); s = s[:m + int(0.02 * SR)]
        r = np.sqrt(np.mean(s[:m] ** 2)) + 1e-9; s = s / r * 10 ** (0.5 * MREL20.get(kind, 0) / 20)   # half the dress-level spread: the bed stays ~flat
        hard = kind in ('heroic', 'fest', 'pulse', 'battle2', 'rise', 'box', 'myst')   # these are cut DEAD (a hit / a silence follows)
        s = fades(s, 0.006 if a < 0.05 else 0.03, 0.015 if hard else 0.3); add(out, s, a)
    return out
def s20_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #20: the procedural music in its sections (flat, MUSIC20_DB re the speech), the hard silences
    # ('bed': beds + music; 'pure': everything)
    T = DOOR20; X = np.zeros(n)
    if 'mus' not in T: return music, bed, fx, hits, voice, X
    secs = T.get('mus', []); MDB = float(os.environ.get('MUSIC20_DB', -10.0))
    m = music20(n, secs); act = np.zeros(n, bool)
    for a, b, k in secs: act[int(a * SR):int(b * SR)] = True
    talk = act & (vk > 0.1)
    ref = np.sqrt(np.mean(m[talk if talk.any() else act] ** 2)) + 1e-9
    if os.environ.get('ORIG_MUSIC'): music = m / ref * v_rms * 10 ** (MDB / 20)   # default: the user's track (music/user_bg.wav); ORIG_MUSIC=1 = procedural
    sw = T.get('sw', []); pure = [w for w in sw if w[2] == 'pure']; bw = [w for w in sw if w[2] in ('bed', 'pure')]
    bed = bed * _gate18(n, bw, 0.004); music = music * _gate18(n, bw, 0.004)
    pg = _gate18(n, pure, 0.003); fx = fx * pg; hits = hits * pg
    print(f's20: music {len(secs)} sections ({sum(b - a for a, b, k in secs):.1f} s, {MDB} dB re speech), silences {len(sw)} '
          f'({sum(min(w[1], n / SR) - w[0] for w in sw):.1f} s, {len(pure)} pure), black at {T.get("black")}')
    return music, bed, fx, hits, voice, X
GAIN.update({'door20': 0.0, 'cutmute17': 0.0, 'boom20': 1.0, 'flash20': 0.55, 'flex20': 0.35, 'night20': 0.6, 'rise20': 0.6, 'mat20': 0.3,
             'boulder20': 0.45, 'crumble20': 0.75, 'brush20': 0.25, 'stilt20': 0.5, 'wail20': 0.3, 'zip20': 0.45, 'catch20': 0.45,
             'inflate20': 0.45, 'floaty20': 0.3, 'snore20': 0.55, 'coo20': 0.3, 'carve20': 0.5, 'hoodie20': 0.3, 'knuckle20': 0.5,
             'bonk20': 0.95, 'glasses20': 0.4, 'gasp20': 0.3, 'cricket20': 0.35, 'flap20': 0.3, 'laughs20': 0.55, 'hoho20': 0.45,
             'mop20': 0.45, 'marker20': 0.4, 'sniff20': 0.25, 'grind20': 0.55, 'run20': 0.38, 'scoop20': 0.4, 'pat20': 0.3, 'splash20': 0.8,
             'creak20': 0.65, 'ping20': 0.75, 'tink20': 0.4, 'groan20': 0.5, 'mopping20': 0.3, 'hum20': 0.32, 'palm20': 0.3, 'bucket20': 0.35,
             'crack20': 0.55, 'sandbag20': 0.8, 'dig20': 0.35, 'heart20': 0.75, 'shatter20': 0.9, 'kidyell20': 0.35, 'strike20': 0.75,
             'knot20': 0.5, 'pop20': 0.8, 'hay20': 0.45, 'crunch20': 0.75, 'mouth20': 0.5, 'shout20': 0.45, 'roar20': 0.42, 'blaze20': 0.6,
             'swell20': 0.75, 'dis20': 0.3, 'snap20': 0.6, 'throw20': 0.55, 'smack20': 0.65, 'explode20': 1.0, 'beam20': 0.42,
             'hitchest20': 0.6, 'grow20': 0.75, 'growhit20': 0.85, 'rip20': 0.6, 'pluck20': 0.45, 'tumble20': 0.4, 'farthud20': 0.6,
             'blink20': 0.3, 'comedy20': 0.6, 'thermos20': 0.35, 'skip20': 0.35, 'giggle': 0.25, 'grunt15': 0.3, 'zoom': 0.35})
ONE.update({'door20': _door20, 'cutmute17': lambda e: np.zeros(1),
            'boom20': lambda e: boom20(e.get('kind', 'step'), e.get('far', 0.0), e.get('cob', 0)), 'flash20': lambda e: flash20(e.get('kind', 'brick')),
            'flex20': lambda e: flex20(), 'night20': lambda e: night20(e.get('kind', 'hook')), 'rise20': lambda e: rise20(e.get('dur', 1.5)), 'mat20': lambda e: mat20(),
            'boulder20': lambda e: boulder20(e.get('dur', 0.9)), 'crumble20': lambda e: crumble20(), 'brush20': lambda e: brush20(),
            'stilt20': lambda e: stilt20(e.get('kind', 'over'), e.get('dur', 1.5)), 'wail20': lambda e: wail20(), 'zip20': lambda e: zip20(e.get('dur', 0.5)),
            'catch20': lambda e: catch20(), 'inflate20': lambda e: inflate20(e.get('dur', 0.55)), 'floaty20': lambda e: floaty20(e.get('dur', 1.5)),
            'snore20': lambda e: snore20(e.get('dur', 2.4)), 'coo20': lambda e: coo20(), 'carve20': lambda e: carve20(e.get('kind', 'hint'), e.get('dur', 2.0)),
            'hoodie20': lambda e: hoodie20(e.get('kind', 'hold')), 'knuckle20': lambda e: knuckle20(), 'bonk20': lambda e: bonk20(), 'glasses20': lambda e: glasses20(),
            'gasp20': lambda e: gasp20(), 'cricket20': lambda e: cricket20(e.get('dur', 2.5)), 'flap20': lambda e: flap20(e.get('dur', 0.8)),
            'laughs20': lambda e: laughs20(e.get('kind', 'square'), e.get('dur', 3.0)), 'hoho20': lambda e: hoho20(), 'mop20': lambda e: mop20(e.get('kind', 'hand')),
            'marker20': lambda e: marker20(e.get('dur', 1.0)), 'sniff20': lambda e: sniff20(), 'grind20': lambda e: grind20(e.get('dur', 1.6)),
            'run20': lambda e: run20(e.get('kind', 'run'), e.get('dur', 1.5)), 'scoop20': lambda e: scoop20(), 'pat20': lambda e: pat20(e.get('n', 3)),
            'splash20': lambda e: splash20(), 'creak20': lambda e: creak20(e.get('kind', 'old'), e.get('dur', 1.2)), 'ping20': lambda e: ping20(e.get('kind', 'pop')),
            'tink20': lambda e: tink20(e.get('kind', 'land')), 'groan20': lambda e: groan20(e.get('dur', 1.5)), 'mopping20': lambda e: mopping20(e.get('dur', 2.0)),
            'hum20': lambda e: hum20(e.get('kind', 'warm'), e.get('dur', 3.0), e.get('p0'), e.get('per', 2.17), e.get('h0'), e.get('hper', 0.86)),
            'palm20': lambda e: palm20(), 'bucket20': lambda e: bucket20(), 'crack20': lambda e: crack20(e.get('n', 4), e.get('dur', 0.8)),
            'sandbag20': lambda e: sandbag20(), 'dig20': lambda e: dig20(e.get('dur', 0.6)), 'heart20': lambda e: heart20(e.get('per', 0.86), e.get('dur', 4.0)),
            'shatter20': lambda e: shatter20(), 'kidyell20': lambda e: kidyell20(e.get('kind', 'whoa')), 'strike20': lambda e: strike20(),
            'knot20': lambda e: knot20(e.get('dur', 0.6)), 'pop20': lambda e: pop20(e.get('pre', 0.25)), 'hay20': lambda e: hay20(), 'crunch20': lambda e: crunch20(),
            'mouth20': lambda e: mouth20(e.get('dur', 2.0)), 'shout20': lambda e: shout20(e.get('dur', 1.0)), 'roar20': lambda e: roar20(e.get('dur', 8.0)),
            'blaze20': lambda e: blaze20(), 'swell20': lambda e: swell20(e.get('dur', 0.6)), 'dis20': lambda e: dis20(), 'snap20': lambda e: snap20(),
            'throw20': lambda e: throw20(e.get('kind', 'small')), 'smack20': lambda e: smack20(), 'explode20': lambda e: explode20(),
            'beam20': lambda e: beam20(e.get('dur', 1.2)), 'hitchest20': lambda e: hitchest20(), 'grow20': lambda e: grow20(e.get('dur', 2.2)),
            'growhit20': lambda e: growhit20(), 'rip20': lambda e: rip20(), 'pluck20': lambda e: pluck20(), 'tumble20': lambda e: tumble20(e.get('dur', 1.5)),
            'farthud20': lambda e: farthud20(), 'blink20': lambda e: blink20(), 'comedy20': lambda e: comedy20(e.get('dur', 1.0)),
            'thermos20': lambda e: thermos20(), 'skip20': lambda e: skip20(e.get('dur', 2.0)), 'amb': lambda e: s20_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s21: "Never Stop Pushing" (the Leaners: the stone creak, BOOM x4, CRACK x3, BONK; the user's track gated) ----------------
# web/story/cues.js places every cue on a WORD, or on a rig event of kings21 that is itself keyed to a word (SET.K21: the notches,
# the stone pieces, the pole splits, the fall, the BONK, the hands lacing):
#   'push21' (t 0): mus ([t0, t1, kind]: where the USER'S TRACK music/user_bg.wav plays; it is DROPPED between them: the tense
#   silences before each BOOM, "I can't.", the three CRACKs, and cut to nothing for the BONK; 'warm' = the soft return at line 32's
#   sunshine, 1.5 s in), rise ([t0, t1, dB]: the rise through lines 23-29), sw ([t0, t1, 'pure']: the 0.8 s of total silence after
#   the BONK), mega / echo ([t0, t1]: a parallel layer on the user's voice: the Mayor's megaphone on "PUSH HARDER!", the stone
#   echo on "STOP PUSHING! ... EACH OTHER!"; the words are the user's, the dry voice is untouched). s21_finish (called by the mix
#   below) applies them. The music is the user's track only (no procedural music in #21): flat ~10 dB under the speech (MUSIC_DB).
#   s21_amb: the exterior bed until the BONK = THE CONSTANT LOW STONE CREAK (stick-slip groans of the marble on its base + the
#   wooden poles straining) + the dust / pebble trickle, one level per notch (_0.._3, _4 = the fall); the storm adds the HAIL;
#   interiors have no creak; after the BONK: calm air (the relief), birds in the sun, crickets at night.
PUSH21 = {}
CREAK21_DB = float(os.environ.get('CREAK21_DB', 7.0))   # the creak bed's trim (it must read on a phone under the voice: ~25 dB under it)
def _push21(e): PUSH21.update(e); return np.zeros(1)
def _tile21(a=1.0):  # a pebble on a roof tile / shingle: a hard click, the tile's short ring, a dull knock under it
    d = 0.09; tt = t_(d); f = rng.uniform(1700, 3600)
    x = hp(noise(d), 2500) * np.exp(-tt / 0.0012) * 1.2 + np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.012) * 0.45
    x += np.sin(2 * np.pi * f * 1.63 * tt + 1) * np.exp(-tt / 0.007) * 0.25 + bp(noise(d), 300, 900) * np.exp(-tt / 0.006) * 0.5
    return x * a
def _cobtick21(a=1.0):  # a pebble on the cobbles: a drier, lower clack
    d = 0.06; tt = t_(d); f = rng.uniform(1100, 2300)
    return (bp(noise(d), f * 0.7, min(f * 2.2, 15000)) * np.exp(-tt / 0.004) * 2.2 + np.sin(2 * np.pi * f * 0.5 * tt) * np.exp(-tt / 0.01) * 0.3) * a
def _pebrain21(d=2.8, n=60, dec=1.1):  # the pebble rain after a notch: pebbles bouncing on the roofs (2-3 hops each) and the cobbles
    x = np.zeros(int((d + 0.6) * SR))
    for s in np.sort(rng.uniform(0, d, n) ** 1.15):
        a = np.exp(-s / dec) * rng.uniform(0.25, 1.0); roof = rng.random() < 0.65; hop = rng.uniform(0.07, 0.16)
        for k in range(rng.integers(1, 4)):
            add(x, (_tile21(a) if roof else _cobtick21(a)), s); s += hop; hop *= 0.6; a *= 0.45
    x[:int(d * SR)] += bp(noise(d), 3000, 9000) * np.exp(-t_(d) / (dec * 0.8)) * 0.03   # grit hiss
    return x[:int(d * SR)]
def _groan21(d, lo=100, hi=520, r0=14, r1=34, a=1.0):  # one stone groan: a slow stick-slip glide (rate r0 -> r1 -> r0) through low stone bands
    d = max(0.3, d); t = t_(d); u = t / d
    r = r0 + (r1 - r0) * np.sin(np.pi * u) ** 1.5 + 2.5 * np.sin(2 * np.pi * 3.1 * t)
    pulses = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.55 + 0.45 * rng.random(len(t)))
    x = bp(pulses, lo, hi, 2) * 1.0 + bp(pulses, hi * 1.3, hi * 2.2, 2) * 0.22 + bp(noise(d), lo * 0.8, hi * 1.5) * 0.04
    return x * np.sin(np.pi * u) ** 0.8 * a
def _creak21(d, lvl=0):
    # THE CONSTANT LOW STONE CREAK: the marble groaning on its base (overlapping slow groans), the wooden poles straining (higher,
    # shorter creaks), a low grinding floor and a sub weight; lvl = notches passed (louder, deeper, busier each notch; 4 = the fall)
    n = int(d * SR); x = np.zeros(n + 3 * SR)
    s = rng.uniform(-0.8, 0.3)
    while s < d:
        L = rng.uniform(1.2, 2.6); add(x, _groan21(L, 90 - 6 * lvl, 480 - 30 * lvl, 10 + rng.uniform(0, 6), 26 + 4 * lvl + rng.uniform(0, 10), rng.uniform(0.5, 1.0)), max(0, s))
        s += rng.uniform(1.0, 2.4) / (1 + 0.15 * lvl)
    stone = rms_to(x[:n], -44 + 1.5 * lvl)
    w = np.zeros(n + 2 * SR); s = rng.uniform(0, 1.0)
    while s < d:
        L = rng.uniform(0.35, 0.9); add(w, bcreak(L, rng.uniform(180, 260), rng.uniform(700, 1100), (rng.uniform(10, 16), rng.uniform(14, 26))) * rng.uniform(0.3, 1.0), s)
        s += rng.uniform(0.7, 2.2) / (1 + 0.2 * lvl)
    wood = rms_to(w[:n], -50 + 1.2 * lvl)
    floor = rms_to(bp(noise(d), 70, 260) * slow(d, 0.4, 0.4, 1.0), -52 + lvl)
    sub = rms_to(lp(noise(d), 55, 4) * slow(d, 0.25, 0.5, 1.0), -50 + lvl)
    return (stone + wood + floor + sub) * (1.0 if lvl < 4 else 1.15) * 10 ** (CREAK21_DB / 20)
def _trickle21(d, k=1.0):  # the dust trickle off the stone + the odd pebble ticking on a roof
    x = rms_to(_grit(d, 22, 2500, 8000, 1e6), -55) + rms_to(hp(noise(d), 4000) * slow(d, 0.5, 0.2, 1.0), -62)
    p = np.zeros(int(d * SR) + SR)
    for s in np.sort(rng.uniform(0, d, max(1, int(d * 1.3)))): add(p, _tile21(rng.uniform(0.15, 0.5)), s)
    return (x + rms_to(p[:int(d * SR)], -54)) * k
def _hail21(d):  # THE HAILSTORM: ice stones bouncing on the roofs and the cobbles, a rain hiss, gusts
    n = int(d * SR); imp = _drops(n, 230, 1.6) * (1 + 0.35 * slow(d, 0.5, -1, 1))
    tt = t_(0.05); ker = hp(noise(0.05), 2500) * np.exp(-tt / 0.0012) + np.sin(2 * np.pi * 2600 * tt) * np.exp(-tt / 0.006) * 0.35 + bp(noise(0.05), 500, 1500) * np.exp(-tt / 0.004) * 0.35
    x = fftconvolve(imp, ker)[:n]
    imp2 = _drops(n, 45, 1.2); x += fftconvolve(imp2, bp(noise(0.08), 900, 3000) * np.exp(-t_(0.08) / 0.01))[:n] * 0.8   # the bigger stones on the shingles
    x = rms_to(x, -36) + rms_to(bp(noise(d), 1200, 9000) * slow(d, 0.6, 0.6, 1.0), -44) + rms_to(wind(d, 1.2, 0.3, 0.4), -45)
    return x
def s21_amb(kind, d):
    if not kind.startswith('c21_'): return s20_amb(kind, d)
    if kind == 'c21_off' or d < 0.35: return np.zeros(int(d * SR))
    base, _, lv = kind.rpartition('_'); lvl = int(lv) if lv.isdigit() else 0
    if lv.isdigit(): kind = base
    if kind == 'c21_dusk': x = _creak21(d, lvl) + _trickle21(d) + rms_to(wind(d, 0.7, 0.15, 0.25), -54)
    elif kind == 'c21_night': x = _creak21(d, lvl) + _trickle21(d, 0.9) + rms_to(_crickets19(d, 4), -54) + rms_to(wind(d, 0.8, 0.2, 0.25), -55)
    elif kind == 'c21_storm': x = _creak21(d, lvl) + _hail21(d)
    elif kind == 'c21_room': x = rms_to(room(d), -47) + rms_to(lp(_grit(d, 8, 2000, 6000, 1e6), 5000), -64)
    elif kind == 'c21_nroom': x = rms_to(room(d), -48) + rms_to(lp(_crickets19(d, 3), 3000), -60)
    elif kind == 'c21_calm': x = rms_to(wind(d, 0.5, 0.05, 0.15), -56)                                    # after the BONK: nothing but air
    elif kind == 'c21_sun': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -52) + birds(d) * 0.3 + lp(birds(d), 5500) * 0.15
    elif kind == 'c21_night2': x = rms_to(_crickets19(d, 5), -50) + rms_to(wind(d, 0.6, 0.1, 0.2), -56)
    else: return s20_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# ---- the notches (BOOM x4) ----
def notch21(kind='notch', pre=0.3):
    # BOOM: the king drops one notch: a 0.3 s stone groan as it tips (pre), then ON the word: a huge sub drop + its saturated
    # harmonics (a phone plays them), the base slamming (a dull wide thump, a stone crunch), king a landing 0.1 s later, the
    # rumble rolling down the street, and the PEBBLE RAIN bouncing on every roof. demo = the 1.5 deg dip (smaller, shorter).
    k = 0.62 if kind == 'demo' else 1.0; d = pre + (3.4 if kind == 'demo' else 4.6); x = np.zeros(int(d * SR))
    L0 = max(0.3, pre + 0.12); add(x, _groan21(L0, 70, 380, 18, 40, 1.0) * (t_(L0) / L0) ** 1.5 * 4.0, max(0.0, pre + 0.12 - L0))   # the tip: a short stone groan INTO the hit
    D = d - pre; t = t_(D); f = 23 + 36 * np.exp(-t / 0.22)
    body = np.tanh(2.6 * np.sin(2 * np.pi * np.cumsum(f / SR))) * np.minimum(1, t / 0.003) * (0.7 * np.exp(-t / 0.7) + 0.3 * np.exp(-t / 1.8))
    thud = norm(lp(noise(D), 230, 2) * env(D, 0.002, 0.09), 1.0) * 0.9
    crunch = norm(bp(noise(D), 260, 2400) * env(D, 0.001, 0.05), 1.0) * 0.5
    rum = norm(lp(noise(D), 80, 4) * np.minimum(1, t / 0.1) * np.exp(-t / 1.5), 1.0) * 0.85
    hit = body + thud + crunch + rum
    add(hit, rockcrack(True) * 0.35, 0.0)
    a2 = 0.55 * (np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum((26 + 30 * np.exp(-t / 0.2)) / SR))) * np.minimum(1, t / 0.003) * np.exp(-t / 0.6)); add(hit, a2, 0.1)   # king a, 3 frames later
    add(hit, _pebrain21(2.0 if kind == 'demo' else 3.2, 22 if kind == 'demo' else 70) * 2.2, 0.12)
    add(x, hit * k, pre)
    return norm(fades(x, 0.01, 0.4), 0.95 * (0.8 if kind == 'demo' else 1.0))
def snapst21(kind='stone'):  # a stone piece cracking off on the notch (fingertip / elbow), or the crown jewel's hinge shearing (a gold clank + the crack)
    x = rockcrack(True) * 0.8
    if kind == 'jewel': x = _mx(x * 0.6, ringb((520, 1240, 2110, 3020), 0.9, 0.18) * 0.5, bcreak(0.35, 600, 1800, (30, 40)) * 0.3)
    return norm(x, 0.8)
def drop21(dur=0.8):  # a huge stone piece falling through the air: a deep tumbling whoosh rising into the hit
    d = max(0.2, dur); t = t_(d); u = t / d; g = u ** 1.8
    x = bp(noise(d), 120, 900) * g * (1 + 0.35 * np.sin(2 * np.pi * 5 * t)) + lp(noise(d), 160) * g * 0.8
    return norm(fades(x, 0.05, 0.01), 0.6)
def swing21():  # THE FINGERTIP CRUSHES THE SWING SET: the stone slams down, the wooden A-frame snaps and folds, the chains + seats clatter
    d = 2.6; x = np.zeros(int(d * SR))
    add(x, _thump(52, 0.9, 1.4), 0.0); add(x, norm(lp(noise(1.2), 260) * env(1.2, 0.002, 0.12), 1.0) * 0.9, 0.0)
    add(x, crack() * 0.9, 0.01); add(x, _splinter(0.4, 2200, 1200) * 0.6, 0.02); add(x, crack() * 0.6, 0.14)   # the two A-frame legs
    add(x, bcreak(0.5, 150, 700, (14, 24)) * 0.5, 0.22)                                                    # the frame folding
    add(x, rattle(1.1, True) * 0.6, 0.05)                                                                  # the chains
    add(x, ringb((610, 1430, 2380), 0.5, 0.08) * 0.35, 0.3); add(x, ringb((540, 1310), 0.4, 0.06) * 0.3, 0.55)   # the seats clanking down
    add(x, _grit(1.6, 50, 1500, 7000, 0.5) * 0.4, 0.1)
    return norm(fades(space(x, 0.2), 0.0, 0.3), 0.92)
def _ceramic21(big=False):  # one cup / plate breaking: a bright ring cut short + the shatter + shards skittering
    d = 1.0; f = rng.uniform(1700, 2600) if not big else rng.uniform(900, 1400); x = np.zeros(int(d * SR))
    add(x, ringb((f, f * 2.32, f * 3.86, f * 5.1), 0.25, 0.06) * 0.6, 0.0)
    add(x, bp(noise(0.25), 2000, 9000) * env(0.25, 0.0005, 0.04) * 1.2, 0.0); add(x, bp(noise(0.1), 400, 1500) * env(0.1, 0.001, 0.015) * 0.6, 0.0)
    for s in np.sort(rng.uniform(0.03, 0.7, 10 if big else 6)): add(x, _tile21(rng.uniform(0.1, 0.4)) * 0.6, s)
    return x
def kitchen21(p1=0.45, p2=0.9, p3=1.2):
    # PLANT B in SLOW MOTION (0.6x): cups, plates, everything falls (the fruit bowl, the jug, an apple rolling off the table): every
    # break played 0.62x (lower, longer) on the words' own offsets, a low slow-motion air under it; then the room goes still (the
    # book stays standing: nothing on it)
    d = p3 + 2.4; x = np.zeros(int(d * SR))
    add(x, _mx(_ceramic21(), _ceramic21()) , 0.25); add(x, _ceramic21(), 0.38)                          # the cups
    add(x, _mx(_ceramic21(True), _ceramic21(True)), p1 + 0.25)                                            # the plates
    add(x, _mx(_ceramic21(True), _ceramic21(), _ceramic21(True)) * 1.1, p2 + 0.2)                         # everything
    add(x, _thump(140, 0.3, 0.5), p3 + 0.15); add(x, _thump(120, 0.3, 0.35), p3 + 0.5)                    # the apple off the table, rolling
    rl = 0.9; add(x, bp(noise(rl), 200, 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 6 * t_(rl))) * np.exp(-t_(rl) / 0.5) * 0.15, p3 + 0.55)
    y = pitch(x, 0.62)[:int(d * SR)]
    sw = t_(d); y = fit(y, int(d * SR)) + lp(noise(d), 600) * np.sin(np.pi * np.clip(sw / (p3 + 1.0), 0, 1)) ** 2 * 0.05
    return norm(fades(space(y, 0.3, (45, 90, 140)), 0.05, 0.5), 0.75)
def book21(kind='set'):  # the red book: set down open, face down (a soft hardback "tup", a page flutter) / tapped (a finger tap, a tiny wobble)
    if kind == 'tap':
        x = np.zeros(int(0.5 * SR)); add(x, bp(noise(0.03), 600, 3000) * env(0.03, 0.0005, 0.006), 0.0); add(x, bcreak(0.2, 900, 2500, (30, 20)) * 0.15, 0.05)
        add(x, bp(noise(0.03), 500, 2000) * env(0.03, 0.0005, 0.006) * 0.4, 0.22); return norm(x, 0.5)
    x = np.zeros(int(0.6 * SR)); add(x, fit(page(), int(0.4 * SR)) * 0.5, 0.0); add(x, _thump(180, 0.25, 0.6) + bp(noise(0.25), 300, 2500) * env(0.25, 0.001, 0.02) * 0.5, 0.15)
    return norm(x, 0.55)
def spoon21(kind='spin'):  # Mom's wooden spoon: spin (a swish + the pot lid rattling) / point (a sharp jab swish) / sill (two taps on the sill)
    if kind == 'sill':
        x = np.zeros(int(0.6 * SR))
        for s in (0.0, 0.16): add(x, _mx(_knock(1.3, 3500) * 0.8, bp(noise(0.04), 800, 3000) * env(0.04, 0.0005, 0.008) * 0.3), s)
        return norm(x, 0.55)
    w = norm(fit(pitch(wav('whoosh_2'), 1.5 if kind == 'point' else 1.2), int(0.45 * SR)), 0.6)
    if kind == 'spin': w = _mx(w, ringb((880, 2100, 3400), 0.5, 0.07) * 0.25 + bp(noise(0.5), 2000, 7000) * env(0.5, 0.001, 0.03) * 0.2)
    return norm(w, 0.5)
def card21():  # the report card snapped up in front of the class: a crisp card flick
    x = np.zeros(int(0.4 * SR)); add(x, bp(noise(0.06), 1500, 8000) * env(0.06, 0.0005, 0.012), 0.0); add(x, fit(page(), int(0.3 * SR)) * 0.4, 0.02)
    return norm(x, 0.5)
def cake21(dur=1.2):  # the plate nudged across the table: a ceramic slide on wood, a little squish of frosting at the end
    d = max(0.4, dur); x = bp(noise(d), 300, 2000) * slow(d, 3, 0.3, 1.0) * 0.4 + bcreak(d, 600, 1800, (20, 18)) * 0.2
    add(x, bp(noise(0.2), 200, 1200) * env(0.2, 0.005, 0.05) * 0.6, d - 0.25)
    return norm(fades(x, 0.05, 0.1), 0.45)
def walker21(dur=1.5):  # Grandma's walker: tennis-ball feet "pok"s on the porch, an aluminium squeak
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.05, d - 0.1, 0.55): add(x, lp(noise(0.05), 700) * env(0.05, 0.001, 0.01) * 0.8, s); add(x, ringb((1900, 3100), 0.12, 0.03) * 0.12, s + 0.02)
    add(x, bcreak(0.3, 1500, 3200, (40, 30)) * 0.25, d * 0.4)
    return norm(x[:int(d * SR)], 0.45)
def heave21(kind='crowd', dur=2.0):  # pushing: crowd (low "hnngh"s out of step + the poles' creaks), kids (Daniel + Mia), dad (one man)
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR)
    n = {'crowd': int(d * 3.2), 'kids': int(d * 1.2), 'dad': int(d * 1.0)}.get(kind, 3)
    for s in np.sort(rng.uniform(0, max(0.05, d - 0.5), max(1, n))): add(x, grunt15('kid' if kind == 'kids' else 'men') * rng.uniform(0.4, 1.0), s)
    if kind == 'crowd': x[:int(d * SR)] += rms_to(bp(noise(d), 300, 1500) * slow(d, 1.5, 0.3, 1.0), -36) * 0.5
    return norm(fades(lp(x[:int(d * SR)], 3500), 0.1, 0.2), 0.5)
def skid21(kind='skid', dur=0.6):  # the pole: skid (scraping off its notch on the stone), slip (the crew's feet + the shaft sliding), slide (sliding slowly)
    d = max(0.25, dur); t = t_(d)
    r = (40 + 60 * (t / d)) if kind != 'slide' else (14 + 8 * np.sin(np.pi * t / d))
    pulses = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.6 + 0.4 * rng.random(len(t)))
    x = bp(pulses, 250, 1400) + bp(noise(d), 400, 3000) * 0.08 * (1 + slow(d, 4, 0, 1))
    if kind == 'slip': add(x, _mx(stone_step() * 0.6, bp(noise(0.2), 800, 4000) * env(0.2, 0.003, 0.05) * 0.4), d * 0.3)
    return norm(fades(x * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.5, 0.02, 0.06), 0.55 if kind != 'slide' else 0.4)
def shove21():  # the pole shoved back into its notch: a heavy wooden "thunk" on stone, the creak easing off
    x = np.zeros(int(1.6 * SR)); add(x, _thump(90, 0.5, 1.0), 0.0); add(x, _knock(0.6, 1800) * 0.7, 0.0); add(x, bcreak(0.5, 200, 800, (20, 8)) * 0.35, 0.1)
    return norm(x, 0.75)
def hands21():  # wet hands sliding down a wet shaft: two squeaks and a slap
    x = np.zeros(int(0.7 * SR)); add(x, squeak(0.25) * 0.7, 0.0); add(x, squeak(0.2) * 0.5, 0.22); add(x, bp(noise(0.05), 700, 4000) * env(0.05, 0.0005, 0.01) * 0.5, 0.45)
    return norm(x, 0.5)
def polesnap21(kind='snap'):
    # a giant wooden pole splitting: snap (the bakery's, under the hail: a groan, the CRACK, splinters, the upper half dropping off the
    # stone onto the road), crack (the three CRACKs: the sharpest, on the word), chain (pole after pole: a little further, darker),
    # extra (the two extra poles bowing + splitting), last (the Mayor's, in his hands: the CRACK and the stub's ring)
    d = 2.2; x = np.zeros(int(d * SR))
    sharp = {'crack': 1.4, 'last': 1.2, 'snap': 1.0, 'extra': 1.0, 'chain': 0.8}[kind]
    add(x, hp(noise(0.012), 1800) * env(0.012, 0.0002, 0.002) * 2.5 * sharp, 0.0)          # the fibres letting go: a whip-crack transient
    add(x, crack() * sharp, 0.0); add(x, _splinter(0.35, 2600, 1300) * 0.8, 0.005); add(x, _thump(85, 0.4, 0.9), 0.0)
    fall = {'crack': 0.55, 'chain': 0.5, 'last': 0.0, 'snap': 0.6, 'extra': 0.5}[kind]
    if fall:   # the upper half off the stone: a tumbling whoosh, a heavy wooden slam on the cobbles, a bounce
        add(x, rush(fall) * 0.25, 0.08); add(x, _mx(_thump(60, 0.6, 1.1), _knock(0.45, 1200) * 0.8, lp(noise(0.3), 500) * env(0.3, 0.002, 0.04) * 0.6) * 0.8, 0.08 + fall)
        add(x, _knock(0.5, 1200) * 0.35, 0.08 + fall + 0.22)
    if kind == 'last': add(x, ringb((310, 760, 1290), 0.8, 0.15) * 0.15, 0.02)
    if kind == 'chain': x = lp(x, 5000)
    return norm(fades(space(x, 0.22, (60, 120, 190)), 0.0, 0.3), 0.92)
def bakery21():
    # THE ELBOW FLATTENS THE BAKERY: a stone slam, the timber frame bursting, bricks + the tin awning crumpling, the shop window
    # shattering, loaves thumping out onto the road, the oven door clanging
    d = 3.6; x = np.zeros(int(d * SR))
    add(x, _thump(48, 1.0, 1.6), 0.0); add(x, norm(lp(noise(1.6), 220) * env(1.6, 0.002, 0.16), 1.0) * 0.9, 0.0)
    for s in (0.0, 0.06, 0.15, 0.27): add(x, crack() * rng.uniform(0.6, 1.0), s)
    add(x, _splinter(0.6, 2500, 1200) * 0.8, 0.02)
    for s in np.sort(rng.uniform(0.05, 1.4, 16)): add(x, rockhit(rng.uniform(0.3, 0.8)), s)            # bricks
    tin = ringb((410, 980, 1720, 2650), 0.9, 0.12) * 0.4 + bp(noise(0.9), 800, 5000) * env(0.9, 0.003, 0.15) * 0.3; add(x, tin, 0.1)
    gl = ringb((3100, 4700, 6200), 0.5, 0.05) * 0.3 + hp(noise(0.5), 3000) * env(0.5, 0.0005, 0.06) * 0.6; add(x, gl, 0.08)
    for s in (0.6, 0.85, 1.05, 1.3): add(x, _thump(170, 0.25, 0.35), s)                               # loaves
    add(x, ringb((330, 790, 1420), 1.0, 0.25) * 0.3, 0.75)                                            # the oven door
    add(x, _grit(2.5, 40, 1500, 7000, 1.0) * 0.4, 0.3)
    return norm(fades(space(x, 0.25, (50, 100, 170)), 0.0, 0.5), 0.95)
def clang21(kind='jam'):  # the church bell on the flagpole: soft (a rope-tug "ding"), jam (the pole wedged in: a wood THUNK into stone + the bell CLANGING)
    b = bell(330, 3.2, (0.5, 1, 1.19, 1.5, 2.0, 2.5, 2.67, 3.0)); c = bp(noise(0.04), 900, 5000) * env(0.04, 0.0003, 0.008)
    x = _mx(b, c * 0.5)
    if kind == 'soft': return norm(lp(x, 3000), 0.35)
    x = _mx(x * 0.9, _thump(75, 0.5, 1.2), _knock(0.55, 1500) * 0.6, pitch(b, 1.003)[:len(b)] * 0.3)
    return norm(fades(space(x, 0.3, (60, 130, 210)), 0.0, 0.4), 0.85)
def drag21(dur=1.5):  # the flagpole dragged + lifted into place: a long wood-on-cobble scrape, the crew's heaves, the rope creaking
    d = max(0.4, dur); x = bp(noise(d), 200, 1800) * slow(d, 3, 0.4, 1.0) * 0.5 + bcreak(d, 300, 1100, (18, 16)) * 0.4
    add(x, heave21('crowd', d) * 0.7, 0.0)
    return norm(fades(x, 0.1, 0.1), 0.5)
def scrape21(dur=1.5):  # THE ROOFS SCRAPE THE ROBES: stone grinding over the tiles, tiles cracking, shingles flying and clattering down
    d = max(0.4, dur); t = t_(d)
    x = _groan21(d, 140, 900, 30, 60, 1.0) * 0.8 + bp(noise(d), 300, 3000) * slow(d, 5, 0.3, 1.0) * 0.25 * np.sin(np.pi * t / d) ** 0.5
    for s in np.sort(rng.uniform(0, d, int(d * 14))): add(x, _tile21(rng.uniform(0.3, 1.0)) * 1.2, s)
    y = np.zeros(int((d + 1.0) * SR)); y[:len(x)] += x
    for s in np.sort(rng.uniform(0.2, d + 0.6, int(d * 10))): add(y, _cobtick21(rng.uniform(0.2, 0.7)), s)   # shingles landing on the road
    return norm(fades(y, 0.05, 0.3), 0.8)
def mega21():  # the Mayor's megaphone: the trigger click, a feedback squeal rising + choked off
    d = 0.75; t = t_(d); x = np.zeros(int(d * SR)); add(x, click() * 0.6, 0.0)
    f = 2700 + 500 * (t / d); fb = np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f / SR))) * np.minimum(1, t / 0.25) ** 2 * np.clip((d - 0.08 - t) / 0.05, 0, 1)
    x += bp(fb, 1500, 5000) * 0.35
    return norm(fades(x, 0.0, 0.02), 0.45)
def groan21(dur=1.5, kind='extra'):  # poles bowing under the weight: long low wooden groans, little fibre ticks (poles: every pole on the street)
    d = max(0.3, dur); x = bcreak(d, 120, 600, (8, 14)) * 0.8 + bcreak(d, 250, 900, (12, 18)) * 0.4
    if kind == 'poles': x = _mx(x, bcreak(d, 160, 700, (6, 10)) * 0.6, _groan21(d, 90, 400, 12, 22, 0.6))
    for s in np.sort(rng.uniform(d * 0.3, d, int(d * 6))): add(x, bp(noise(0.015), 1800, 6000) * env(0.015, 0.0003, 0.003) * 0.3, s)
    return norm(fades(x, 0.1, 0.05), 0.55)
def chimney21():  # THE CROWN JEWEL KNOCKS THE CHIMNEY OFF: a gold clank on brick, the stack cracking, bricks tumbling down the roof + crashing
    d = 2.8; x = np.zeros(int(d * SR))
    add(x, ringb((470, 1120, 1890, 2870), 1.2, 0.3) * 0.5, 0.0); add(x, _thump(70, 0.5, 1.0), 0.0); add(x, rockcrack(True) * 0.8, 0.0)
    for s in np.sort(0.15 + rng.uniform(0, 0.9, 12)): add(x, rockhit(rng.uniform(0.3, 0.7)) * 0.8, s)   # down the roof
    for s in np.sort(1.05 + rng.uniform(0, 0.5, 9)): add(x, rockhit(rng.uniform(0.5, 1.0)), s)          # onto the ground
    add(x, _grit(1.8, 50, 1500, 7000, 0.7) * 0.4, 0.1)
    return norm(fades(space(x, 0.2), 0.0, 0.3), 0.9)
def jewelroad21():  # the jewel bounces on the road: a heavy gold-on-stone clunk, a rolling rumble
    x = np.zeros(int(1.4 * SR)); add(x, _mx(ringb((380, 930, 1610), 0.8, 0.18) * 0.4, _thump(80, 0.5, 0.9)), 0.0)
    rl = 1.0; add(x, bp(noise(rl), 150, 800) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t_(rl))) * np.exp(-t_(rl) / 0.4) * 0.3, 0.15)
    return norm(x, 0.7)
def shuffle21(dur=1.5):  # walking bent in half: shuffling shoes on the cobbles, a groan or two
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR)
    for s in np.arange(0.05, d, 0.32): add(x, norm(stone_step(), 0.5) * rng.uniform(0.4, 0.8), s + rng.uniform(-0.03, 0.03))
    add(x, grunt15('men') * 0.5, d * 0.3)
    return norm(fades(x[:int(d * SR)], 0.05, 0.1), 0.45)
def bump21(kind='back'):  # back to back: two hoodies bump (back) / two backs on a stone robe (stone: a soft cloth on stone + a little grit)
    x = _mx(cloth19(), _thump(130, 0.25, 0.4))
    if kind == 'stone': x = _mx(x, _grit(0.4, 30, 2000, 6000, 0.3) * 0.3)
    return norm(x, 0.45)
def thunk21():  # the slide stops: the shaft bites, a solid wooden clunk + the creak settling
    x = np.zeros(int(1.6 * SR)); add(x, _mx(_knock(0.5, 1500) * 0.9, _thump(100, 0.4, 0.8)), 0.0); add(x, bcreak(0.4, 200, 700, (14, 6)) * 0.3, 0.08)
    return norm(x, 0.65)
def crowd21(dur=1.5):  # BARE HANDS ON STONE: the town screaming + straining, palms squeaking and sliding on the marble
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR)
    add(x, fit(screams15('near'), int(min(1.6, d) * SR)) * 0.6, 0.0)
    for s in np.sort(rng.uniform(0, d - 0.3, int(d * 3))): add(x, grunt15('men') * rng.uniform(0.3, 0.8), s)
    for s in np.sort(rng.uniform(0, d - 0.2, int(d * 6))): add(x, squeak(rng.uniform(0.12, 0.25)) * rng.uniform(0.2, 0.5), s)
    return norm(fades(x[:int(d * SR)], 0.05, 0.25), 0.55)
def fall21(dur=20.0):
    # THE FALL (W(25,'began') -> BONK): both kings tipping in slow motion, accelerating (the rig: 40 + 10 u^2.5): the stone groaning
    # deeper and busier, a huge air whoosh building with the speed (u^1.5), dust pouring; cut DEAD on the BONK (the BONK takes it)
    d = max(1.0, dur); n = int(d * SR); t = t_(d); u = t / d; sp = np.clip(u, 0, 1) ** 1.5
    x = np.zeros(n + 3 * SR); s = 0.0
    while s < d - 0.3:
        L = rng.uniform(1.0, 2.2); a = 0.25 + 0.75 * (s / d) ** 1.2; add(x, _groan21(L, 60, 340, 10, 22 + 20 * s / d, a), s); s += rng.uniform(0.6, 1.4)
    g = x[:n]
    air = bp(noise(d), 150, 1400) * (0.15 + sp) * (1 + 0.25 * np.sin(2 * np.pi * (0.6 + 3 * u) * t)) + lp(noise(d), 120) * sp * 1.2
    dust = bp(noise(d), 3000, 8000) * (0.2 + 0.8 * sp) * 0.15
    y = rms_to(g, -30) * (0.6 + 0.6 * sp) + rms_to(lp(air, 5000), -30) * (0.25 + 1.6 * sp ** 1.3) + rms_to(dust, -48)
    y = y * np.clip((d - t) / 0.004, 0, 1)
    return norm(fades(y, 0.6, 0.0), 0.8)
def bonk21():
    # BONK: ONE huge bell-like stone clang: crown on crown. A stone bell (inharmonic bar partials over ~62 Hz) + a church-bell body
    # an octave up, a bright attack click, a sub thump + saturated harmonics; it rings under the spoken word, then the mix cuts to
    # total silence (cues.js sw 'pure')
    d = 2.5; t = t_(d)
    f0 = 62.0; x = sum(np.sin(2 * np.pi * f0 * p * t + k) * np.exp(-t / (1.6 / (1 + 0.6 * k))) / (1 + 0.45 * k) for k, p in enumerate((1, 2.76, 5.40, 8.93, 13.34)))
    x = x + bell(124, d, (0.5, 1, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011)) * 0.9
    x = x + np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum((40 + 50 * np.exp(-t / 0.08)) / SR))) * np.exp(-t / 0.35) * 0.9
    x = x * np.minimum(1, t / 0.002)
    att = np.zeros_like(x); c = _mx(hp(noise(0.03), 2000) * env(0.03, 0.0002, 0.004) * 1.5, bp(noise(0.12), 500, 3000) * env(0.12, 0.0005, 0.02)); att[:len(c)] = c
    return norm(space(x + att, 0.3, (80, 170, 260)), 0.98)
def plink21():  # ONE pebble on the Mayor's top hat: a dull felt "tok", then two little clicks on the cobbles
    x = np.zeros(int(0.9 * SR)); add(x, bp(noise(0.05), 500, 2200) * env(0.05, 0.0005, 0.01) + np.sin(2 * np.pi * 380 * t_(0.05)) * np.exp(-t_(0.05) / 0.01) * 0.6, 0.0)
    add(x, _cobtick21(0.7), 0.42); add(x, _cobtick21(0.35), 0.62); return norm(x, 0.55)
def settle21(dur=1.5):  # the dust settling: a last soft hiss of grit, thinning to nothing
    d = max(0.4, dur); t = t_(d); return norm(fades(hp(noise(d), 3000) * np.exp(-t / (d * 0.35)) * 0.4 + _grit(d, 30, 2500, 8000, d * 0.3), 0.2, 0.2), 0.3)
def sun21():  # first sunshine: a warm soft air swell (non-diegetic, low) under the light breaking in
    d = 2.2; t = t_(d); x = lp(noise(d), 900) * np.sin(np.pi * t / d) ** 2 * 0.5 + bp(noise(d), 3000, 8000) * np.sin(np.pi * t / d) ** 4 * 0.1
    return norm(fades(x, 0.3, 0.3), 0.3)
def sigh21():  # the town leaning on the stone, smiling: a few relieved sighs + a soft laugh
    x = np.zeros(int(1.8 * SR))
    for k in range(4):
        L = rng.uniform(0.5, 0.8); tt = t_(L); add(x, bp(noise(L), 400, 1800) * np.sin(np.pi * tt / L) ** 1.5 * np.exp(-tt / 0.6) * rng.uniform(0.4, 1.0), rng.uniform(0, 0.8))
    return norm(fades(x, 0.05, 0.2), 0.3)
def mailbox21(kind='flap'):  # the big blue mailbox: flap (the tin flap squeaking up), plink (a pebble on the tin), out (the flap + a tin clunk as Gary climbs out)
    if kind == 'plink': return norm(_mx(ringb((1650, 2830, 4310), 0.6, 0.12) * 0.5, hp(noise(0.01), 3000) * env(0.01, 0.0002, 0.002)), 0.45)
    x = np.zeros(int(0.9 * SR)); add(x, bcreak(0.3, 1200, 3000, (30, 25)) * 0.4, 0.0); add(x, ringb((520, 1240, 2100), 0.5, 0.08) * 0.35, 0.25)
    if kind == 'out': add(x, _mx(_thump(150, 0.3, 0.6), ringb((440, 1060), 0.4, 0.06) * 0.3), 0.5)
    return norm(x, 0.5)
def flat21():  # the pancaked house: a sad dusty flump, one plank settling
    x = np.zeros(int(1.0 * SR)); add(x, lp(noise(0.5), 400) * env(0.5, 0.01, 0.12) * 0.8, 0.0); add(x, _knock(0.6, 1200) * 0.3, 0.3); add(x, _grit(0.6, 20, 2000, 6000, 0.3) * 0.3, 0.1)
    return norm(x, 0.4)
def realise21():  # Daniel's eyes go wide: a soft rising shimmer (non-diegetic)
    d = 0.9; t = t_(d); f = 1800 + 900 * t / d
    x = np.sin(2 * np.pi * np.cumsum(f / SR)) * (t / d) ** 2 * 0.25 + bp(noise(d), 4000, 9000) * (t / d) ** 2 * 0.2
    return norm(fades(x, 0.05, 0.05), 0.25)
def murmur21(dur=1.5):  # the crowd stares: a confused low murmur ("what?", "is he crazy?")
    d = max(0.5, dur); x = sum(voice_babble(d, rng.uniform(110, 260), False) * rng.uniform(0.4, 1.0) for _ in range(7))
    return norm(fades(lp(x, 2600), 0.2, 0.3), 0.35)
def pull21():  # Dad yanks his broken pole out + pulls Mom and Mia back: a wooden scrape-clunk, cloth, scuffling shoes
    x = np.zeros(int(1.6 * SR)); add(x, _mx(_knock(0.55, 1500) * 0.7, bcreak(0.3, 300, 1100, (25, 20)) * 0.4), 0.0); add(x, cloth19() * 0.8, 0.15)
    for s in (0.3, 0.5, 0.7, 0.85): add(x, norm(stone_step(), 0.5) * 0.6, s)
    return norm(x, 0.6)
def letgo21():  # EVERYONE LET GO: poles clattering down onto the cobbles up and down the street, feet scuffling back
    d = 2.0; x = np.zeros(int(d * SR))
    for s in np.sort(rng.uniform(0.05, 1.3, 9)): add(x, _mx(_knock(rng.uniform(0.4, 0.7), 1400), _thump(70, 0.3, 0.5)) * rng.uniform(0.3, 0.8), s)
    for s in np.sort(rng.uniform(0, 1.2, 14)): add(x, norm(stone_step(), 0.5) * rng.uniform(0.2, 0.5), s)
    return norm(fades(space(x, 0.25, (60, 120, 190)), 0.0, 0.3), 0.6)
def lace21(dur=4.0):  # the stone hands drifting together: a soft, slow stone grind (gentle), easing off before the last line (it stays dry)
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR); s = 0.0
    while s < d - 0.4:
        L = rng.uniform(1.0, 1.8); add(x, _groan21(L, 120, 600, 8, 16, rng.uniform(0.4, 0.8)), s); s += L * 0.7
    x = rms_to(x[:int(d * SR)], -30) + rms_to(_grit(d, 12, 2500, 7000, 1e6), -46)
    return norm(fades(x, 0.6, min(1.2, d * 0.4)), 0.5)
def _megavox21(seg):  # a megaphone: a narrow horn band, driven, a little metallic ring
    y = bp(seg, 600, 3200, 2); y = np.tanh(y / (np.max(np.abs(y)) + 1e-9) * 3.0); y = bp(y, 700, 3500, 2)
    for f in (1150, 2300): y = y + bp(y, f * 0.97, f * 1.03, 2) * 0.6
    return y
def s21_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #21: the user's track gated to the music windows (fade-ins 0.3 s, warm 1.5 s; drops 15 ms before the
    # hits), the rise (23-29), the pure silence after the BONK, and the voice layers (megaphone, stone echo)
    T = PUSH21; X = np.zeros(n)
    if 'mus' not in T: return music, bed, fx, hits, voice, X
    g = np.zeros(n); tt = np.arange(n) / SR
    for a, b, k in T['mus']:
        fi = 1.5 if k == 'warm' else 0.006 if a < 0.05 else 0.3; fo = 0.015
        w = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1); g = np.maximum(g, w)
    if T.get('rise'):
        a, b, db = T['rise']; r = np.clip((tt - a) / max(0.1, b - a), 0, 1) * (tt >= a); g = g * 10 ** (db * r / 20)
    music = music * g
    pure = [w for w in T.get('sw', []) if w[2] == 'pure']; pg = _gate18(n, pure, 0.004)
    music = music * pg; bed = bed * pg; fx = fx * pg; hits = hits * pg; voice = voice * pg   # TOTAL silence (the windows hold no word: only the recording's room tone)
    if T.get('mega'):   # the megaphone: a parallel horn-band copy of the user's voice (the dry voice untouched) + a street slap
        a, b = int(T['mega'][0] * SR), min(n, int(T['mega'][1] * SR)); seg = voice[a:b].astype(np.float64)
        y = _megavox21(seg); y = y / (np.sqrt(np.mean(y ** 2)) + 1e-9) * np.sqrt(np.mean(seg ** 2)) * 0.55; y = fades(y, 0.01, 0.03)
        z = np.zeros(len(y) + int(0.6 * SR)); z[:len(y)] += y; add(z, lp(y, 2500) * 0.3, 0.19); add(z, lp(y, 2000) * 0.15, 0.38)
        X[a:a + len(z)] += z[:n - a]
    if T.get('echo'):   # Daniel's shout coming back off the stone: two dark slaps (0.23 s, 0.47 s) + a short smear
        a, b = int(T['echo'][0] * SR), min(n, int(T['echo'][1] * SR)); seg = voice[a:b].astype(np.float64)
        z = np.zeros(len(seg) + SR); add(z, lp(hp(seg, 250), 2200) * 0.2, 0.23); add(z, lp(hp(seg, 250), 1600) * 0.11, 0.47); add(z, lp(hp(seg, 250), 1300) * 0.05, 0.74)
        X[a:a + len(z)] += z[:n - a]
    X = X * pg
    on = sum(min(b, n / SR) - a for a, b, k in T['mus'])
    print(f's21: user track gated: {len(T["mus"])} windows ({on:.1f} s), rise {T.get("rise")}, pure silences '
          f'{[(round(w[0], 2), round(w[1] - w[0], 2)) for w in pure]}, megaphone {T.get("mega")}, echo {T.get("echo")}')
    return music, bed, fx, hits, voice, X
GAIN.update({'push21': 0.0, 'notch21': 1.0, 'snapst21': 0.5, 'drop21': 0.4, 'swing21': 0.85, 'kitchen21': 0.7, 'book21': 0.4, 'spoon21': 0.4,
             'card21': 0.35, 'cake21': 0.35, 'walker21': 0.35, 'heave21': 0.4, 'skid21': 0.5, 'shove21': 0.5, 'hands21': 0.35, 'polesnap21': 0.85,
             'bakery21': 0.9, 'clang21': 0.7, 'drag21': 0.4, 'scrape21': 0.6, 'mega21': 0.35, 'groan21': 0.45, 'chimney21': 0.85, 'jewelroad21': 0.5,
             'shuffle21': 0.3, 'bump21': 0.35, 'thunk21': 0.45, 'crowd21': 0.5, 'fall21': 0.5, 'bonk21': 1.0, 'plink21': 0.5, 'settle21': 0.3,
             'sun21': 0.3, 'sigh21': 0.3, 'mailbox21': 0.4, 'flat21': 0.35, 'realise21': 0.3, 'murmur21': 0.4, 'pull21': 0.45, 'letgo21': 0.55,
             'lace21': 0.45, 'strain17': 0.35, 'memory19': 0.35, 'run20': 0.38, 'kidyell20': 0.35, 'zoom': 0.35})
ONE.update({'push21': _push21, 'notch21': lambda e: notch21(e.get('kind', 'notch'), e.get('pre', 0.3)), 'snapst21': lambda e: snapst21(e.get('kind', 'stone')),
            'drop21': lambda e: drop21(e.get('dur', 0.8)), 'swing21': lambda e: swing21(),
            'kitchen21': lambda e: kitchen21(e.get('p1', 0.45), e.get('p2', 0.9), e.get('p3', 1.2)), 'book21': lambda e: book21(e.get('kind', 'set')),
            'spoon21': lambda e: spoon21(e.get('kind', 'spin')), 'card21': lambda e: card21(), 'cake21': lambda e: cake21(e.get('dur', 1.2)),
            'walker21': lambda e: walker21(e.get('dur', 1.5)), 'heave21': lambda e: heave21(e.get('kind', 'crowd'), e.get('dur', 2.0)),
            'skid21': lambda e: skid21(e.get('kind', 'skid'), e.get('dur', 0.6)), 'shove21': lambda e: shove21(), 'hands21': lambda e: hands21(),
            'polesnap21': lambda e: polesnap21(e.get('kind', 'snap')), 'bakery21': lambda e: bakery21(), 'clang21': lambda e: clang21(e.get('kind', 'jam')),
            'drag21': lambda e: drag21(e.get('dur', 1.5)), 'scrape21': lambda e: scrape21(e.get('dur', 1.5)), 'mega21': lambda e: mega21(),
            'groan21': lambda e: groan21(e.get('dur', 1.5), e.get('kind', 'extra')), 'chimney21': lambda e: chimney21(), 'jewelroad21': lambda e: jewelroad21(),
            'shuffle21': lambda e: shuffle21(e.get('dur', 1.5)), 'bump21': lambda e: bump21(e.get('kind', 'back')), 'thunk21': lambda e: thunk21(),
            'crowd21': lambda e: crowd21(e.get('dur', 1.5)), 'fall21': lambda e: fall21(e.get('dur', 20.0)), 'bonk21': lambda e: bonk21(),
            'plink21': lambda e: plink21(), 'settle21': lambda e: settle21(e.get('dur', 1.5)), 'sun21': lambda e: sun21(), 'sigh21': lambda e: sigh21(),
            'mailbox21': lambda e: mailbox21(e.get('kind', 'flap')), 'flat21': lambda e: flat21(), 'realise21': lambda e: realise21(),
            'murmur21': lambda e: murmur21(e.get('dur', 1.5)), 'pull21': lambda e: pull21(), 'letgo21': lambda e: letgo21(),
            'lace21': lambda e: lace21(e.get('dur', 4.0)), 'amb': lambda e: s21_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s22: "We Sleep Standing Up" (the Long Man's steps, the boards and straps, the glass, the flight; the user's track gated) ----------------
# web/story/cues.js places every cue on a WORD (W(line, 'word')), or on a Long Man step read off the screen in the dry run (a foot
# of the rig coming down and stopping: the acts key his walks to words). 'stand22' (t 0): mus ([t0, t1, kind]: where the USER'S
# TRACK music/user_bg.wav plays; DROPPED between them: the bakery grab (8), the strap snap + the tap (11-12), the SMASH (15), the
# near-silence 18-19 (the head at the glass), the tense silence from "One crooked word" through the recap (26-27), the awning
# BOING + the scratch (30-31), the tap (32)); kinds: open / tense (fade-in 0.3 s), hit (back HARD on the word), soft (-3 dB),
# warm (1.5 s fade-in); sw ([t0, t1, 'pure']: everything but the voice off: the beat before "They were lying."). s22_finish (called
# by the mix below) applies them. The music is the user's track only: flat ~10 dB under the speech (MUSIC_DB), never procedural.
# s22_amb: c22_night (crickets, wind, a far glass jingle), c22_room (the bedroom at night: room tone, crickets through the glass,
# the odd board / strap creak), c22_hush (18-19: room tone + one cricket), c22_day / c22_dusk / c22_dawn, c22_sun (sunrise birds),
# c22_fly (wind over the rooftops), c22_flyhush (thin air: the stone from above + the recap), c22_fire (the bonfire), c22_off.
STAND22 = {}
def _stand22(e): STAND22.update(e); return np.zeros(1)
def _jingle22(d, rate=0.6, a=1.0):  # a far window pane jingling in its frame now and then (the night: his weight somewhere in town)
    x = np.zeros(int(d * SR) + SR); s = rng.uniform(0.3, 1.5 / max(rate, 0.05))
    while s < d:
        for k in range(rng.integers(2, 5)):
            f = rng.uniform(2400, 4200); add(x, ringb((f, f * 1.52, f * 2.31), 0.25, rng.uniform(0.03, 0.07)) * rng.uniform(0.2, 0.6) * a, s + k * rng.uniform(0.03, 0.07))
        s += rng.exponential(1 / rate) + 0.8
    return x[:int(d * SR)]
def _boardcreaks22(d, rate=0.35):  # boards on the walls and the leather straps creaking now and then (people breathing on them)
    x = np.zeros(int(d * SR) + 2 * SR); s = rng.uniform(0.2, 2.0)
    while s < d:
        L = rng.uniform(0.3, 0.7)
        if rng.random() < 0.6: add(x, bcreak(L, rng.uniform(250, 400), rng.uniform(900, 1500), (rng.uniform(8, 14), rng.uniform(14, 24))) * rng.uniform(0.4, 1.0), s)
        else: add(x, _bank(_stick(L, 20, 60), (520, 880, 1460), 0.09) * 1.5 * rng.uniform(0.4, 1.0), s)   # leather
        s += rng.exponential(1 / rate) + 0.6
    return x[:int(d * SR)]
def _wind22(d, k=1.0):  # wind over the rooftops: a broad rush, gusting, whistling in the chimneys, the odd flap
    t = t_(d); g = slow(d, 0.35, 0.45, 1.0) * k
    x = bp(noise(d), 120, 1400) * g + lp(noise(d), 160) * g * 0.9 + bp(noise(d), 1500, 4500) * slow(d, 0.5, 0.0, 0.35) * g
    wh = sum(np.sin(2 * np.pi * np.cumsum((f + 60 * slow(d, 0.3, -1, 1)) / SR)) for f in (620, 905)) * slow(d, 0.25, 0.0, 0.05) * g
    return x + wh
def s22_amb(kind, d):
    if not kind.startswith('c22_'): return s21_amb(kind, d)
    if kind == 'c22_off' or d < 0.35: return np.zeros(int(d * SR))
    if kind == 'c22_night': x = rms_to(_crickets19(d, 6), -49) + rms_to(wind(d, 0.8, 0.2, 0.25), -53) + rms_to(_jingle22(d, 0.25) + 1e-9 * noise(d), -66)
    elif kind == 'c22_room': x = rms_to(room(d), -47) + rms_to(lp(_crickets19(d, 4), 3200), -58) + rms_to(_boardcreaks22(d) + 1e-9 * noise(d), -58)
    elif kind == 'c22_hush': x = rms_to(room(d), -51) + rms_to(lp(cricket20(d), 3500), -66)
    elif kind == 'c22_day': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -49) + birds(d) * 0.2
    elif kind == 'c22_dusk': x = rms_to(lp(loop(wav('amb_suburb'), d), 3000), -56) + rms_to(_crickets19(d, 3), -55) + rms_to(wind(d, 0.6, 0.1, 0.2), -57)
    elif kind == 'c22_dawn': x = rms_to(wind(d, 0.5, 0.08, 0.2), -54) + rms_to(_crickets19(d, 2), -60) + lp(birds(d), 4000) * 0.05
    elif kind == 'c22_sun': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -52) + birds(d) * 0.18 + lp(birds(d), 5500) * 0.08
    elif kind == 'c22_fly': x = rms_to(_wind22(d, 1.0), -40) + rms_to(lp(_crickets19(d, 5), 3000), -66)
    elif kind == 'c22_flyhush': x = rms_to(_wind22(d, 0.6), -52)
    elif kind == 'c22_fire': x = rms_to(fire(d), -44) + rms_to(_grit(d, 25, 1500, 7000, 1e6), -56) + rms_to(_crickets19(d, 3), -58)
    else: return s21_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# ---- the Long Man ----
def presence22(dur=2.5):  # frame 0: his weight over the house: a low dark swell (sub + its harmonics so a phone plays it), a slow breath
    d = max(0.6, dur); t = t_(d); u = t / d
    sub = np.tanh(1.6 * np.sin(2 * np.pi * np.cumsum((38 + 3 * np.sin(2 * np.pi * 0.4 * t)) / SR))) * (0.6 + 0.4 * u)
    br = bp(noise(d), 180, 700) * (0.5 + 0.5 * np.sin(2 * np.pi * t / 2.2 - 1.5)) * 0.25
    return norm(fades(sub + br, 0.08, 0.4), 0.5)
def slide22(kind='sill', dur=1.5):  # the long black fingers sliding: over a wooden sill (a dry stick-slip rub, the sash rattling) / reaching down (a dry rub + air)
    d = max(0.3, dur); t = t_(d); sh = np.sin(np.pi * np.minimum(1, t / d)) ** 0.6
    x = _bank(_stick(d, 25, 70), (310, 640, 1150, 2100), 0.1) * 2.0 * sh + bp(noise(d), 700, 3500) * sh * 0.12
    if kind == 'sill': add(x, rattle(0.35, True) * 0.15, 0.05); add(x, bcreak(min(0.7, d), 300, 1200, (10, 16)) * 0.35, d * 0.3)
    else: x = x + bp(noise(d), 200, 900) * sh * 0.2
    return norm(fades(x, 0.05, 0.12), 0.45)
def grab22(kind='board'):
    # board: the hand closes on a strapped sleeper and rips the board off the wall: the brackets crack, wood splinters, the board
    # knocks the frame on the way out, a heavy whoosh away. pull: a quick drawing-out whoosh. close: the fingers clench round a body
    # (a leathery creak + cloth). lift: off the floor (a rising rush). ankle: Daniel's hands snatch her ankle (a cloth grab).
    if kind == 'board':
        x = np.zeros(int(1.6 * SR)); add(x, _splinter(0.3, 2200, 1500) * 0.5, 0.0); add(x, _knock(0.7, 2500) * 0.8, 0.0); add(x, _knock(0.55, 1800) * 0.6, 0.22)
        add(x, lp(noise(0.12), 400) * env(0.12, 0.002, 0.03) * 0.8, 0.0); add(x, lift() * 0.7, 0.05); add(x, rattle(0.4, True) * 0.12, 0.2)
        return norm(fades(x, 0.0, 0.2), 0.85)
    if kind == 'pull': return norm(lp(pitch(wav('whoosh_1'), 0.85), 4000), 0.5)
    if kind == 'close':
        x = np.zeros(int(0.8 * SR)); add(x, _bank(_stick(0.4, 40, 110), (260, 520, 950), 0.08) * 2.2, 0.0)
        add(x, _cl(wav('cloth_2'), int(0.45 * SR)) * 0.6, 0.02); add(x, lp(noise(0.06), 500) * env(0.06, 0.002, 0.015) * 0.6, 0.0)
        return norm(fades(x, 0.003, 0.1), 0.6)
    if kind == 'lift': return norm(lp(lift(), 5000), 0.6)
    x = np.zeros(int(0.5 * SR)); add(x, _cl(wav('cloth_0'), int(0.35 * SR)) * 0.8, 0.0); add(x, lp(noise(0.05), 600) * env(0.05, 0.002, 0.012) * 0.5, 0.02)
    return norm(fades(x, 0.003, 0.08), 0.5)
def step22(kind='mid'):
    # one Long Man step: the foot coming down (a deep sine drop + saturated harmonics), a dull wide thump, the ground rumble;
    # near = a BOOM + the cobbles + the glass of every window round it jingling; mid / far = duller, a slap back off the houses;
    # in = heard inside a house: muffled through the wall, the floor shudders, OUR window jingles in its frame
    if kind == 'in':
        x = lp(boom20('step', 0.3, 0), 900); x = _cl(x, int(2.4 * SR)); add(x, _jingle22(0.9, 4.0, 1.0)[:int(0.9 * SR)] * 0.5, 0.03)
        add(x, rattle(0.35, True) * 0.2, 0.02); add(x, bcreak(0.5, 200, 900, (10, 16)) * 0.15, 0.12)
        return norm(fades(x, 0.0, 0.25), 0.9)
    if kind == 'near':
        x = boom20('step', 0.0, 1); add(x, _jingle22(1.0, 5.0, 1.0)[:int(1.0 * SR)] * 0.25, 0.02); return norm(x, 0.95)
    x = boom20('step', 0.45 if kind == 'mid' else 0.85, 0)
    return norm(x, 0.6 if kind == 'mid' else 0.36)
def tik22(kind='glass'):
    # THE TAP: one hard black fingertip. glass: a sharp "tik" on the pane (a click + the pane ringing, short); shoulder: a dry "tik"
    # on the Mayor's coat (a clean click, a soft cloth thump under it) with a deep dark pulse after it (the cold)
    x = np.zeros(int(1.2 * SR)); add(x, hp(noise(0.004), 2500) * env(0.004, 0.0002, 0.0008) * 1.2, 0.0)
    if kind == 'glass':
        add(x, ringb((2300, 3720, 5150, 6900), 0.6, 0.09) * 0.35, 0.0); add(x, lp(noise(0.03), 900) * env(0.03, 0.001, 0.006) * 0.3, 0.0)
        return norm(fades(space(x, 0.12, ROOM17), 0.0, 0.2), 0.6)
    add(x, bp(noise(0.012), 1800, 6000) * env(0.012, 0.0003, 0.002) * 0.9, 0.0); add(x, lp(noise(0.05), 400) * env(0.05, 0.002, 0.012) * 0.6, 0.002)
    tt = t_(1.0); add(x, np.sin(2 * np.pi * np.cumsum((60 - 18 * tt) / SR)) * np.minimum(1, tt / 0.05) * np.exp(-tt / 0.35) * 0.25, 0.04)
    return norm(fades(x, 0.0, 0.25), 0.6)
def smash22(kind='in'):
    # the window: out (the friend's dad's window bursts OUT onto the street: a crack, a burst of shards, the shards raining on the
    # cobbles below); in (CRASH: the fist through OUR window: a deep impact, the frame splintering, a huge burst of glass and the
    # shards raining over the floorboards, skittering, the last ones tinkling)
    big = kind == 'in'; d = 2.6 if big else 2.0; x = np.zeros(int(d * SR))
    add(x, hp(noise(0.005), 1500) * 2.0, 0.0); add(x, bp(noise(0.08), 1800, 9500) * env(0.08, 0.0003, 0.015) * 1.4, 0.0)
    if big:
        add(x, boom20('land', 0.0, 0)[:int(1.4 * SR)] * 0.7, 0.0); add(x, _splinter(0.35, 2500, 1200) * 0.45, 0.005)
    else: add(x, lp(noise(0.1), 500) * env(0.1, 0.0008, 0.02) * 0.6, 0.0)
    nsh = 110 if big else 70
    for s in np.sort(rng.exponential(0.16 if big else 0.12, nsh)):
        if s > d - 0.4: continue
        f = rng.uniform(2400, 9500); a = rng.uniform(0.15, 0.6) * np.exp(-s / (0.55 if big else 0.4))
        add(x, ringb((f, f * rng.uniform(1.4, 1.7)), 0.12, rng.uniform(0.015, 0.06)) * a, s + (0.25 if not big else 0.0) * (s > 0.05))   # out: they land on the street a beat later
    x = space(x, 0.18, ROOM17) if big else space(x, 0.12, (60, 120, 190))
    return norm(fades(x, 0.0, 0.25), 0.95)
def glass22(kind='press', dur=2.0):  # the eyeless head at the glass: the pane creaks under it (a slow glassy stick-slip), a long slow breath fogs it
    d = max(0.6, dur); t = t_(d); u = t / d
    sq = _bank(_stick(d, 6, 22), (1250, 2350, 3550), 0.05) * 1.2 * np.sin(np.pi * u) ** 0.8
    br = (lp(noise(d), 500) * 0.9 + bp(noise(d), 500, 1500) * 0.2) * np.sin(np.pi * np.clip(t / min(d, 2.2), 0, 1)) ** 2
    return norm(fades(lp(sq, 4500) * 0.5 + br, 0.2, 0.3), 0.35)
def yank22():  # YANKED up over the rooftops: a huge upward rush, the clothes flapping, the house falling away below
    d = 1.6; t = t_(d); g = np.minimum(1, t / 0.15) * np.exp(-np.maximum(0, t - 0.5) / 0.5)
    x = bp(noise(d), 250, 2500) * g * (1 + 0.25 * np.sin(2 * np.pi * 13 * t)) + lp(noise(d), 180) * g * 0.8
    add(x, pitch(norm(wav('whoosh_1'), 0.7), 0.7) * 0.6, 0.0); add(x, tarp_flap(0.6, 12.0) * 0.12, 0.15)
    return norm(fades(x, 0.01, 0.3), 0.8)
def squeeze22(kind='squeeze'):  # the black fingers SQUEEZE: a slow deep creaking groan (leathery joints), the clothes compressing / tremble: a quick shiver
    if kind == 'tremble':
        d = 0.9; t = t_(d); x = _bank(_stick(d, 18, 30), (220, 470, 860), 0.1) * 2.0 * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t)) * np.sin(np.pi * t / d)
        return norm(fades(x, 0.05, 0.1), 0.4)
    d = 1.3; t = t_(d); u = t / d
    x = _bank(_stick(d, 8, 26), (150, 330, 610, 1050), 0.09) * 2.5 * np.sin(np.pi * u) ** 0.7
    add(x, _cl(wav('cloth_2'), int(0.5 * SR)) * 0.4, 0.05); add(x, np.sin(2 * np.pi * np.cumsum((55 - 10 * u) / SR)) * np.sin(np.pi * u) * 0.3, 0.0)
    return norm(fades(x, 0.03, 0.15), 0.6)
def slip22(dur=1.0):  # his hands slipping down her ankle: cloth friction, little sneaker-rubber squeaks
    d = max(0.3, dur); x = bp(noise(d), 600, 4500) * slow(d, 6, 0.2, 1.0) * 0.35 + _cl(wav('cloth_2'), int(d * SR)) * 0.4; add(x, _bank(_stick(0.25, 40, 90), (1800, 2600), 0.05) * 1.5, d * 0.55)
    return norm(fades(x, 0.05, 0.08), 0.4)
def release22():  # the fingers OPEN: the joints creak as they unclench (rising), a breath of air as the fist opens
    d = 0.8; t = t_(d); x = _bank(_stick(d, 30, 12), (200, 420, 800), 0.1) * 2.0 * np.exp(-t / 0.4)
    add(x, bp(noise(0.5), 300, 2000) * np.sin(np.pi * t_(0.5) / 0.5) * 0.3, 0.1)
    return norm(fades(x, 0.01, 0.15), 0.55)
def fall22(dur=2.0):  # the fall onto the awning: the wind in their ears, rising
    return norm(rush(max(0.4, dur)) * 0.8 + fit(lp(noise(max(0.4, dur)), 250) * np.linspace(0.2, 1, int(max(0.4, dur) * SR)) * 0.4, int(max(0.4, dur) * SR)), 0.6)
def awning22():  # onto the striped awning: a heavy canvas WHUMP, a springy BOING wobbling down (the frame bounces), the poles creak
    d = 1.4; t = t_(d); x = _thump(65, 0.6, 1.3)
    x = _cl(x, int(d * SR)); add(x, bp(noise(0.12), 200, 1500) * env(0.12, 0.002, 0.03) * 0.9, 0.0)   # canvas
    f = 160 * (1 - 0.3 * np.minimum(1, t / 0.9)) * (1 + 0.15 * np.sin(2 * np.pi * 9 * t) * np.exp(-t / 0.35))
    add(x, _sine20(f, d, 0.35, 0.004) * 0.55, 0.01); add(x, bcreak(0.45, 300, 1300, (14, 20)) * 0.25, 0.08)
    return norm(fades(x, 0.0, 0.2), 0.85)
def scratch22(dur=1.5):  # a thumbnail scraping the white paint off the stone: short gritty strokes, paint flakes pattering down
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR); s = 0.0
    while s < d - 0.1:
        L = rng.uniform(0.14, 0.22); tt = t_(L)
        add(x, (_bank(_stick(L, 120, 260), (2400, 3800, 5200), 0.12) * 1.6 + bp(noise(L), 2500, 8000) * 0.25) * np.sin(np.pi * tt / L) ** 0.8, s); s += L + rng.uniform(0.04, 0.1)
    add(x, _grit(d, 18, 2000, 6500, d) * 0.4, 0.1)
    return norm(fades(x[:int(d * SR)], 0.01, 0.08), 0.45)
def away22():  # the finger slides back into the dark: a slow, low, receding whoosh
    w = lp(pitch(norm(wav('whoosh_2'), 0.7), 0.6), 1800); t = t_(len(w) / SR); return norm(w * np.exp(-t / 0.7), 0.45)
# ---- the boards, the straps, the town ----
def buckle22(kind='creak', dur=1.5):
    if kind == 'open':   # unbuckling: the strap pulled through the leather loop, two buckle clicks, the strap falling slack
        x = np.zeros(int(1.2 * SR)); add(x, _bank(_stick(0.3, 30, 80), (600, 1000, 1700), 0.08) * 1.5, 0.0)
        add(x, _metal18(0.15, (2600, 4100, 6200), 0.02) * env(0.15, 0.0003, 0.02) * 1.0, 0.3); add(x, _metal18(0.15, (2300, 3800), 0.02) * env(0.15, 0.0003, 0.02) * 0.8, 0.62)
        add(x, _cl(wav('cloth_0'), int(0.3 * SR)) * 0.3, 0.7); return norm(fades(x, 0.003, 0.1), 0.5)
    if kind == 'swing':  # the empty straps still buckled, swinging on the bare brackets: slow leather creaks and buckles clinking, dying down
        d = max(0.5, dur); x = np.zeros(int(d * SR) + SR); s = 0.0; k = 0
        while s < d - 0.2:
            a = np.exp(-s / (d * 0.7)); add(x, _bank(_stick(0.35, 15, 40), (500, 900, 1500), 0.09) * 1.3 * a, s)
            f = rng.uniform(2500, 3400); add(x, ringb((f, f * 1.6, f * 2.5), 0.3, 0.05) * 0.35 * a, s + 0.25); s += rng.uniform(0.55, 0.75); k += 1
        return norm(fades(x[:int(d * SR)], 0.02, 0.2), 0.4)
    x = np.zeros(int(1.0 * SR)); add(x, _bank(_stick(0.6, 15, 45), (480, 840, 1400), 0.09) * 1.4, 0.0)       # creak: the leather takes the weight
    f = rng.uniform(2600, 3300); add(x, ringb((f, f * 1.55), 0.3, 0.05) * 0.2, 0.35)
    return norm(fades(x, 0.02, 0.1), 0.35)
def board22(kind='creak'):
    if kind == 'tiny': x = _cl(_knock(1.5, 3200), int(0.4 * SR)); add(x, _knock(1.6, 3200) * 0.6, 0.12); return norm(fades(space(x, 0.1, ROOM17), 0.0, 0.1), 0.4)
    return norm(fades(bcreak(0.7, 260, 1100, (9, 15)), 0.02, 0.1), 0.35)
def strap22(kind='snap'):
    if kind == 'flap':   # the snapped strap held up and shaken: two leather flaps, the buckle clinking
        x = np.zeros(int(0.9 * SR))
        for s in (0.0, 0.32): add(x, bp(noise(0.08), 400, 3000) * env(0.08, 0.002, 0.02) * 0.8, s); add(x, ringb((2900, 4500), 0.2, 0.04) * 0.25, s + 0.02)
        return norm(fades(x, 0.002, 0.1), 0.4)
    # SNAP: the leather tears (a crack + a short tear), the buckle flies and clinks off the wall, the board jolts
    x = np.zeros(int(1.2 * SR)); add(x, hp(noise(0.006), 1200) * 1.8, 0.0); add(x, bp(noise(0.12), 800, 5000) * env(0.12, 0.0005, 0.03) * 0.8, 0.0)
    add(x, _splinter(0.12, 1500, 900) * 0.3, 0.002); add(x, _knock(0.8, 2200) * 0.5, 0.03)
    add(x, _metal18(0.4, (2700, 4300, 6100), 0.06) * env(0.4, 0.0003, 0.06) * 0.7, 0.28); add(x, _metal18(0.3, (2700, 4300), 0.04) * 0.3, 0.45)
    return norm(fades(space(x, 0.12, ROOM17), 0.0, 0.15), 0.75)
def floor22(kind='fall'):
    if kind == 'fall':   # flat on his back on the floorboards: a body thud, the boards creak, a breath knocked out
        x = np.zeros(int(1.0 * SR)); add(x, norm(wav('bodyfall_0'), 0.9), 0.0); add(x, _thump(80, 0.4, 0.9), 0.0); add(x, bcreak(0.4, 220, 900, (10, 16)) * 0.3, 0.1)
        return norm(fades(space(x, 0.15, ROOM17), 0.0, 0.15), 0.8)
    x = np.zeros(int(1.2 * SR))   # lie: two kids lying down on the floor (cloth, two soft body settles, a board creak)
    for s, a in ((0.0, 1.0), (0.35, 0.8)): add(x, _cl(wav('cloth_0'), int(0.35 * SR)) * 0.4 * a, s); add(x, lp(noise(0.1), 300) * env(0.1, 0.004, 0.03) * 0.7 * a, s + 0.15)
    add(x, bcreak(0.5, 230, 900, (8, 12)) * 0.2, 0.5); return norm(fades(space(x, 0.12, ROOM17), 0.003, 0.15), 0.45)
def rattle22(dur=1.5):  # Mia's board rattling against the wall while she shakes: fast irregular wooden knocks, a strap buckle chattering
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR); s = 0.0; env_ = slow(d, 1.5, 0.4, 1.0)
    while s < d:
        a = env_[min(len(env_) - 1, int(s * SR))] * rng.uniform(0.5, 1.0); add(x, _knock(rng.uniform(1.1, 1.4), 2800) * a * 0.6, s)
        if rng.random() < 0.4: f = rng.uniform(2800, 3600); add(x, ringb((f, f * 1.5), 0.08, 0.02) * a * 0.2, s + 0.01)
        s += rng.uniform(0.06, 0.11)
    return norm(fades(space(x[:int(d * SR)], 0.1, ROOM17), 0.02, 0.1), 0.4)
def dog22(kind='grumble'):  # the dog on its tiny board: a low grumpy grumble in the throat and a huffy sigh out of the nose
    L = 0.9; tt = t_(L); f0 = 105 + 15 * np.sin(np.pi * tt / L) + 6 * np.sin(2 * np.pi * 23 * tt)
    v = formant_voice(f0, L, [(450, 1100, 2400), (420, 1000, 2300)], 0.2, 0.5) * np.sin(np.pi * tt / L) ** 0.7 * (0.7 + 0.3 * np.sin(2 * np.pi * 31 * tt))
    x = np.zeros(int(1.6 * SR)); add(x, lp(v, 1600), 0.0); add(x, bp(noise(0.45), 700, 3000) * np.sin(np.pi * t_(0.45) / 0.45) ** 2 * 0.25, 1.0)
    return norm(fades(space(x, 0.1, ROOM17), 0.02, 0.1), 0.45)
def baby22(dur=1.5):  # babies kicking in the hanging backpacks: little coos, the hooks squeaking with the kicks
    d = max(0.6, dur); x = np.zeros(int(d * SR) + SR)
    for s in np.sort(rng.uniform(0, max(0.1, d - 0.6), 3)):
        L = rng.uniform(0.3, 0.5); tt = t_(L); f0 = rng.uniform(420, 520) * (1 + 0.25 * np.sin(np.pi * tt / L))
        add(x, formant_voice(f0, L, [(700, 1600, 3000), (500, 2000, 3200)], 0.15, 0.2) * np.sin(np.pi * tt / L) ** 0.8 * 0.5, s)
    s = 0.1
    while s < d - 0.2: f = rng.uniform(1600, 2400); add(x, _bank(_stick(0.15, 40, 90), (f, f * 1.7), 0.05) * 0.6, s); s += rng.uniform(0.3, 0.5)
    return norm(fades(space(x[:int(d * SR)], 0.1, ROOM17), 0.03, 0.1), 0.4)
def brush22(dur=1.5):  # the Mayor's servants scrubbing the stone: wet brush strokes (stone, not wood)
    d = max(0.5, dur); x = np.zeros(int(d * SR) + SR); s = 0.0
    while s < d - 0.15: L = rng.uniform(0.18, 0.26); t = t_(L); add(x, bp(noise(L), 1500, 6500) * np.sin(np.pi * t / L) ** 1.2 * (0.7 + 0.3 * np.sin(2 * np.pi * 27 * t)) * rng.uniform(0.6, 1.0), s); s += L + rng.uniform(0.02, 0.08)
    return norm(fades(x[:int(d * SR)], 0.02, 0.1), 0.35)
def pat22():  # the Mayor's hand pats the gold board twice (a palm on lacquered wood)
    x = np.zeros(int(0.6 * SR))
    for s in (0.0, 0.22): add(x, lp(noise(0.05), 1200) * env(0.05, 0.001, 0.01) * 0.8, s); add(x, _knock(0.6, 1500) * 0.3, s)
    return norm(fades(x, 0.0, 0.1), 0.4)
def flies22(dur=2.0):  # flies buzzing round the green loaf: two or three saw buzzes with their wing flutter, swinging past
    d = max(0.5, dur); t = t_(d); x = np.zeros(int(d * SR))
    for k in range(3):
        f0 = rng.uniform(170, 230) * (1 + 0.06 * slow(d, 1.2, -1, 1)); ph = np.cumsum(f0 / SR)
        b = (2 * (ph % 1) - 1) * (0.6 + 0.4 * np.sin(2 * np.pi * rng.uniform(1.2, 2.2) * t + k)) ** 2
        x += bp(b, 300, 4000) * (0.6 + 0.4 * slow(d, 0.8, 0, 1)) * (0.5 if k else 1.0)
    return norm(fades(x, 0.15, 0.2), 0.3)
def squish22():  # the fuzzy loaf shoved forward: a soft mouldy squish
    d = 0.35; t = t_(d); x = bp(noise(d), 300, 2200) * np.sin(np.pi * t / d) ** 1.5 * (1 + 0.6 * np.sin(2 * np.pi * 40 * t))
    return norm(fades(x, 0.01, 0.05), 0.35)
def hat22():  # the baker's hat floating down: a soft cloth flutter
    return norm(fades(lp(pitch(_cl(wav('cloth_0'), int(0.5 * SR)), 0.8), 3000), 0.05, 0.2), 0.3)
def banner22():  # TRIPLE STRAPS: the banner unrolls (a cloth roll fluttering down) and pulls taut
    x = np.zeros(int(1.0 * SR)); add(x, tarp_flap(0.55, 14.0) * 0.5, 0.0); add(x, bp(noise(0.08), 200, 1500) * env(0.08, 0.002, 0.02) * 0.6, 0.55)
    return norm(fades(x, 0.01, 0.1), 0.45)
def sash22():  # the friend's dad shoves his window up and leans out
    x = np.zeros(int(0.9 * SR)); add(x, bcreak(0.35, 400, 1700, (20, 30)) * 0.7, 0.0); add(x, _knock(0.9, 2000) * 0.5, 0.33); add(x, rattle(0.2, True) * 0.12, 0.34)
    return norm(fades(x, 0.003, 0.1), 0.45)
def sun22():  # the sunrise floods in: a warm soft air swell + the first bird
    x = _cl(sun21(), int(2.4 * SR)); add(x, bird15() * 0.25, 0.4); return norm(x, 0.35)
def glow22(kind='glow'):  # the crooked white DOWN glowing in the moonlight: a soft glassy shimmer; reveal: the carving underneath (lower, darker)
    x = shimmer(1.0 if kind == 'glow' else 1.4)
    if kind == 'reveal': x = lp(pitch(x, 0.7), 3000)
    return norm(fades(x, 0.05, 0.3), 0.35)
def flash22():  # one recap flash cut: a quick tape flick (a short reversed swish into a click)
    w = _cl(pitch(norm(wav('whoosh_2'), 0.6), 1.8), int(0.22 * SR))[::-1] * np.linspace(0.2, 1, int(0.22 * SR))
    x = np.zeros(int(0.3 * SR)); add(x, w, 0.0); add(x, hp(noise(0.004), 2500) * 0.6, 0.22)
    return norm(fades(x, 0.01, 0.02), 0.35)
def nightcap22(): return swish18()   # the Mayor's lazy wave
def whoomp22():  # the bonfire flares as the boards go on
    return firewhoosh()
def boards22():  # every board thrown on the pile: wooden clatter, then the fire crackling up
    x = np.zeros(int(1.6 * SR))
    for s in np.sort(rng.uniform(0, 0.6, 6)): add(x, _knock(rng.uniform(0.55, 0.9), 2000) * rng.uniform(0.4, 0.9), s)
    imp = (rng.random(int(1.0 * SR)) < 60 / SR) * rng.uniform(0.2, 1, int(1.0 * SR)); add(x, bp(imp, 1500, 7000) * 1.5, 0.5)
    return norm(fades(x, 0.0, 0.2), 0.55)
def s22_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #22: the user's track gated to the music windows (fade-ins: open / hit 6 ms, tense 0.3 s, warm
    # 1.5 s; soft -3 dB; drops 15 ms before the hits) and the pure silences (everything but the voice)
    T = STAND22; X = np.zeros(n)
    if 'mus' not in T: return music, bed, fx, hits, voice, X
    g = np.zeros(n); tt = np.arange(n) / SR
    for a, b, k in T['mus']:
        fi = 1.5 if k == 'warm' else 0.006 if (a < 0.05 or k == 'hit') else 0.3; fo = 0.015
        w = np.clip((tt - a) / fi, 0, 1) * np.clip((b - tt) / fo, 0, 1) * (10 ** (-3 / 20) if k == 'soft' else 1.0); g = np.maximum(g, w)
    music = music * g
    pure = [w for w in T.get('sw', []) if w[2] == 'pure']; pg = _gate18(n, pure, 0.004)
    music = music * pg; bed = bed * pg; fx = fx * pg; hits = hits * pg   # the voice is never gated (the windows hold no word)
    on = sum(min(b, n / SR) - a for a, b, k in T['mus'])
    print(f's22: user track gated: {len(T["mus"])} windows ({on:.1f} s of {n / SR:.1f}), pure silences '
          f'{[(round(w[0], 2), round(w[1] - w[0], 2)) for w in pure]}')
    return music, bed, fx, hits, voice, X
GAIN.update({'stand22': 0.0, 'presence22': 0.3, 'slide22': 0.25, 'grab22': 0.7, 'step22': 0.85, 'tik22': 0.75, 'smash22': 0.95, 'glass22': 0.45,
             'yank22': 0.65, 'squeeze22': 0.45, 'slip22': 0.35, 'release22': 0.5, 'fall22': 0.4, 'awning22': 0.6, 'scratch22': 0.5, 'away22': 0.4,
             'buckle22': 0.42, 'board22': 0.9, 'strap22': 0.7, 'floor22': 0.38, 'rattle22': 0.45, 'dog22': 0.45, 'baby22': 0.35, 'brush22': 0.3,
             'pat22': 0.4, 'gleam22': 0.3, 'flies22': 0.5, 'squish22': 0.35, 'hat22': 0.3, 'banner22': 0.45, 'sash22': 0.42, 'sun22': 0.4,
             'glow22': 0.4, 'flash22': 0.4, 'nightcap22': 0.35, 'whoomp22': 0.55, 'boards22': 0.5, 'coins19': 0.4, 'snore': 0.5, 'gasp1': 0.32,
             'realise21': 0.35, 'memory19': 0.35, 'mega21': 0.35, 'hit': 0.5, 'swish': 0.4, 'blanket': 0.5, 'bark': 0.45, 'zoom': 0.35})
ONE.update({'stand22': _stand22, 'presence22': lambda e: presence22(e.get('dur', 2.5)), 'slide22': lambda e: slide22(e.get('kind', 'sill'), e.get('dur', 1.5)),
            'grab22': lambda e: grab22(e.get('kind', 'board')), 'step22': lambda e: step22(e.get('kind', 'mid')), 'tik22': lambda e: tik22(e.get('kind', 'glass')),
            'smash22': lambda e: smash22(e.get('kind', 'in')), 'glass22': lambda e: glass22(e.get('kind', 'press'), e.get('dur', 2.0)), 'yank22': lambda e: yank22(),
            'squeeze22': lambda e: squeeze22(e.get('kind', 'squeeze')), 'slip22': lambda e: slip22(e.get('dur', 1.0)), 'release22': lambda e: release22(),
            'fall22': lambda e: fall22(e.get('dur', 2.0)), 'awning22': lambda e: awning22(), 'scratch22': lambda e: scratch22(e.get('dur', 1.5)), 'away22': lambda e: away22(),
            'buckle22': lambda e: buckle22(e.get('kind', 'creak'), e.get('dur', 1.5)), 'board22': lambda e: board22(e.get('kind', 'creak')),
            'strap22': lambda e: strap22(e.get('kind', 'snap')), 'floor22': lambda e: floor22(e.get('kind', 'fall')), 'rattle22': lambda e: rattle22(e.get('dur', 1.5)),
            'dog22': lambda e: dog22(e.get('kind', 'grumble')), 'baby22': lambda e: baby22(e.get('dur', 1.5)), 'brush22': lambda e: brush22(e.get('dur', 1.5)),
            'pat22': lambda e: pat22(), 'gleam22': lambda e: sparkle(), 'flies22': lambda e: flies22(e.get('dur', 2.0)), 'squish22': lambda e: squish22(),
            'hat22': lambda e: hat22(), 'banner22': lambda e: banner22(), 'sash22': lambda e: sash22(), 'sun22': lambda e: sun22(),
            'glow22': lambda e: glow22(e.get('kind', 'glow')), 'flash22': lambda e: flash22(), 'nightcap22': lambda e: nightcap22(),
            'whoomp22': lambda e: whoomp22(), 'boards22': lambda e: boards22(), 'amb': lambda e: s22_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s23: "Never Look Back" (the Parrot's dives + screeches, the talon CLANGs + sparks, the drain covers, the worm; the user's track gated) ----------------
# web/story/cues.js places every cue on a WORD (W(line, 'word')) or on a rig time that the staging itself keys to words (web/test/
# sl23.js -> the acts: the grab tG, the cover ramps, the net drop, the worm rise / snap). 'look23' (t 0): mus ([t0, t1, kind]: where
# the USER'S TRACK music/user_bg.wav plays; DROPPED between them: "Peter!" (2), the beak + Zoe's dive (9-10), "Mia! Cookies!" (12-13),
# "Daniel! Help!" through the dive (21-24), the reveal (26-29) and the lunge (31)); kinds: open / hit (back HARD on the word, 6 ms),
# tense (0.3 s fade-in), warm (1.5 s), soft (-6 dB), low (-9 dB); a window that starts where the last one ends glides to its level in
# 0.3 s (no dip). sw ([t0, t1, 'pure']: everything but the voice off: the tense silence before the drain slides (26) and the breath
# before "I turn." (22)). s23_finish (called by the mix below) applies them. The music is the user's track only: flat ~10 dB under the
# speech (MUSIC_DB), never procedural. The worm's drone (27-30) is sound design (the thing breathing under the street), not music.
# s23_amb: c23_street (dusk: wind, pigeons, the church clock, the LOW RUMBLE: it's the worm), c23_sunset (the same, sparser, the rumble
# a little up), c23_square (the square: the clock + pigeons, no rumble: not over the drains), c23_high (the steeple: wind, the clock
# close, pigeons), c23_roof (the rooftops: wind, the net ropes creaking, the rumble faint), c23_room (the bedroom: room tone, the street
# through the glass), c23_hush (26-30: the rumble alone), c23_nest (high wind, twigs), c23_day (35: birds, the town; no rumble: the
# drains are bolted), c23_off.
LOOK23 = {}
def _look23(e): LOOK23.update(e); return np.zeros(1)
def _sat23(x, k=2.0): return np.tanh(k * x) / np.tanh(k)
def _rumble23(d, k=1.0):  # THE WORM under the street: a deep slow rumble (35-60 Hz) + its saturated harmonics (a phone can play 90-250 Hz), breathing
    t = t_(d); g = slow(d, 0.18, 0.55, 1.0) * k
    f = 41 + 4 * slow(d, 0.1, -1, 1)
    sub = _sat23(np.sin(2 * np.pi * np.cumsum(f / SR)) * 0.9 + lp(noise(d), 70, 4) * 4.0, 2.5)
    grind = bp(noise(d), 90, 260) * slow(d, 0.6, 0.2, 1.0) * 0.35
    harm = bp(np.tanh(5 * sub), 150, 450) * 1.1                                    # what a phone speaker plays of it
    return (lp(sub, 260, 2) + grind + harm) * g
def _clock23(d, near=False):  # the church clock: a slow heavy tick ... tock (an iron escapement in a wooden case), once a second
    x = np.zeros(int(d * SR) + SR); ph = rng.uniform(0, 1.0)
    for k, s in enumerate(np.arange(ph, d, 1.0)):
        f = 1150 if k % 2 else 900
        a = 0.85 if k % 2 else 1.0
        add(x, bp(noise(0.03), f, f * 3.2) * env(0.03, 0.0004, 0.006) * a, s); add(x, ringb((f * 0.52, f * 0.81), 0.25, 0.05) * 0.25 * a, s)
        if near: add(x, lp(noise(0.06), 400) * env(0.06, 0.001, 0.015) * 0.5 * a, s)
    x = x[:int(d * SR)]
    return space(x, 0.3, (90, 170, 260)) if not near else space(x, 0.2, (23, 41, 67))
def _pigeons23(d, rate=0.12):  # pigeons on the roofs: a coo now and then, the odd flutter
    x = np.zeros(int(d * SR) + 2 * SR); s = rng.uniform(0.3, 2.5)
    while s < d:
        if rng.random() < 0.7: add(x, lp(coo20(), 2600) * rng.uniform(0.4, 0.9), s)
        else: add(x, lp(pigeon18('off'), 4500) * rng.uniform(0.25, 0.5), s)
        s += rng.exponential(1 / max(rate, 0.02)) + 1.2
    return x[:int(d * SR)]
def _ropes23(d, rate=0.4):  # the net's ropes creaking on the roof hooks
    x = np.zeros(int(d * SR) + 2 * SR); s = rng.uniform(0.2, 1.5)
    while s < d: add(x, bcreak(rng.uniform(0.3, 0.6), 350, 1300, (12, 22)) * rng.uniform(0.4, 1.0), s); s += rng.exponential(1 / rate) + 0.5
    return x[:int(d * SR)]
def s23_amb(kind, d):
    if not kind.startswith('c23_'): return s22_amb(kind, d)
    if kind == 'c23_off' or d < 0.35: return np.zeros(int(d * SR))
    W_ = lambda s, wh=0.1: wind(d, s, wh, 0.25)
    if kind == 'c23_street':
        x = rms_to(W_(0.6), -55) + rms_to(_pigeons23(d) + 1e-9 * noise(d), -60) + rms_to(_clock23(d) + 1e-9 * noise(d), -63) + rms_to(_rumble23(d), -46)
    elif kind == 'c23_sunset':
        x = rms_to(W_(0.7), -55) + rms_to(_pigeons23(d, 0.06) + 1e-9 * noise(d), -63) + rms_to(_clock23(d) + 1e-9 * noise(d), -62) + rms_to(_rumble23(d, 1.0), -44)
    elif kind == 'c23_square':
        x = rms_to(W_(0.6), -55) + rms_to(_pigeons23(d, 0.25) + 1e-9 * noise(d), -57) + rms_to(_clock23(d) + 1e-9 * noise(d), -58)
    elif kind == 'c23_high':
        x = rms_to(_wind22(d, 0.8), -47) + rms_to(_clock23(d, True) + 1e-9 * noise(d), -55) + rms_to(_pigeons23(d, 0.2) + 1e-9 * noise(d), -60)
    elif kind == 'c23_roof':
        x = rms_to(_wind22(d, 0.6), -51) + rms_to(_ropes23(d) + 1e-9 * noise(d), -60) + rms_to(_rumble23(d, 0.8), -55) + rms_to(_clock23(d) + 1e-9 * noise(d), -66)
    elif kind == 'c23_room':
        x = rms_to(room(d), -48) + rms_to(lp(W_(0.6), 900), -60) + rms_to(lp(_clock23(d), 1800) + 1e-9 * noise(d), -64) + rms_to(_rumble23(d, 0.7), -57)
    elif kind == 'c23_hush': x = rms_to(_rumble23(d, 1.0), -43)
    elif kind == 'c23_nest':
        x = rms_to(_wind22(d, 0.7), -50) + rms_to(_ropes23(d, 0.25) + 1e-9 * noise(d), -63) + rms_to(_pigeons23(d, 0.1) + 1e-9 * noise(d), -64)
    elif kind == 'c23_day': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -50) + birds(d) * 0.2 + rms_to(_pigeons23(d, 0.15) + 1e-9 * noise(d), -62)
    else: return s22_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05)
# ---- the Parrot ----
def _macaw23(f0, d, F=(1350, 2500, 3700), rough=0.75, rasp=0.35):  # a macaw's voice: a rough saw through nasal formants + a noisy rasp
    t = t_(d); src = np.tanh(2.2 * _glottal(f0, d, rough, 0.45))
    v = _formants(src, F, 0.22, (1.0, 0.8, 0.45)) + bp(noise(d), 1800, 6000) * rasp * (0.6 + 0.4 * np.sin(2 * np.pi * 70 * t))
    return v
def screech23(kind='dive'):
    # THE SCREECH: a huge macaw's "RAAAAH": dive (long, rising then falling, on every dive), thrash (shorter, angrier, in the net),
    # far (small, from the steeple, lowpassed)
    d = {'dive': 0.95, 'thrash': 0.6, 'far': 0.8}.get(kind, 0.8); t = t_(d); u = t / d
    f0 = 520 + 520 * np.sin(np.pi * np.minimum(1, u * 1.3)) ** 0.8 - 160 * u
    if kind == 'thrash': f0 = 640 + 380 * np.sin(np.pi * u) + 60 * np.sin(2 * np.pi * 11 * t)
    e = np.minimum(1, t / 0.03) * np.minimum(1, (d - t) / 0.25) * (0.75 + 0.25 * np.sin(np.pi * u))
    x = _macaw23(f0, d) * e
    if kind == 'far': x = space(lp(x, 2800), 0.35, (120, 230, 340)) * 0.8
    return norm(fades(x, 0.01, 0.12), 0.8)
def squawk23(kind='tail'):
    # tail: the copied voice's slight squawk at the END of a copied word (a short nasal "awk", 0.14 s, falling); happy: a friendly
    # two-note chirp (the bread, the nest); call: a full friendly "raa-AWK" call from the steeple (36)
    if kind == 'tail':
        d = 0.15; t = t_(d); f0 = 980 - 380 * (t / d)
        x = _macaw23(f0, d, (1100, 2100, 3300), 0.6, 0.2) * np.minimum(1, t / 0.008) * np.exp(-t / 0.07)
        return norm(fades(x, 0.002, 0.03), 0.45)
    if kind == 'happy':
        x = np.zeros(int(0.7 * SR))
        for s, f in ((0.0, 900), (0.22, 1250)):
            d = 0.16; t = t_(d); add(x, _macaw23(f * (1 + 0.25 * t / d), d, (1500, 2700, 3900), 0.4, 0.1) * np.sin(np.pi * t / d), s)
        return norm(fades(x, 0.003, 0.08), 0.5)
    d = 0.55; t = t_(d); u = t / d; f0 = np.where(u < 0.35, 700, 1050 - 300 * (u - 0.35))
    e = np.where(u < 0.3, np.sin(np.pi * u / 0.3), 0) * 0.6 + np.sin(np.pi * np.clip((u - 0.35) / 0.65, 0, 1)) ** 0.6 * (u >= 0.35)
    return norm(fades(space(_macaw23(f0, d) * e, 0.3, (120, 230, 340)), 0.005, 0.1), 0.7)
def beak23():  # the big beak opening: a hard keratin click + a breath of air
    x = np.zeros(int(0.4 * SR)); add(x, bp(noise(0.012), 1200, 6000) * env(0.012, 0.0003, 0.003) * 1.2, 0.0)
    add(x, ringb((820, 1460), 0.15, 0.03) * 0.3, 0.0); add(x, bp(noise(0.25), 400, 2000) * np.sin(np.pi * t_(0.25) / 0.25) * 0.15, 0.04)
    return norm(fades(x, 0.0, 0.08), 0.4)
def ruffle23():  # the head tilting down: feathers ruffling (three soft fluttery bursts), the neck creak
    x = np.zeros(int(0.9 * SR))
    for s in (0.0, 0.12, 0.3): L = 0.18; tt = t_(L); add(x, bp(noise(L), 700, 5000) * np.sin(np.pi * tt / L) ** 2 * (1 + 0.8 * np.sin(2 * np.pi * 38 * tt)) * 0.5, s)
    add(x, bcreak(0.4, 200, 700, (8, 12)) * 0.25, 0.25)
    return norm(fades(x, 0.01, 0.1), 0.35)
def dive23(dur=1.5):
    # A DIVE: the push off the steeple (two huge wing beats), then the long falling air rush rising to its peak at the end of `dur`
    # (the strike), the wing feathers fluttering in the wind
    d = max(0.5, dur); n = int(d * SR); t = t_(d); u = t / d
    x = np.zeros(n + SR)
    for s in (0.0, 0.42):
        if s < d - 0.3: add(x, wingflap(2.6, 1.0) * 0.9, s)
    air = (bp(noise(d), 180, 1400) * 1.0 + bp(noise(d), 1400, 4200) * 0.35 * u) * u ** 2.2 * (1 + 0.3 * np.sin(2 * np.pi * 17 * t) * u)
    x[:n] += air * 0.9 + lp(noise(d), 160) * u ** 2 * 0.6
    w = lp(pitch(norm(wav('whoosh_1'), 0.8), 0.55), 3500); add(x, w * 0.5, max(0.0, d - len(w) / SR * 0.7))
    x = x[:n] * np.minimum(1, (d - t) / 0.05 + 0.15)
    return norm(fades(x, 0.04, 0.03), 0.8)
def flyoff23(dur=2.0, far=0.0):  # climbing away / carrying someone: slow huge wing beats, receding
    d = max(0.6, dur); n = int(d * SR); x = np.zeros(n + SR); t = t_(d)
    for s in np.arange(0.0, d - 0.2, 0.62): add(x, wingflap(2.6, 1.0) * np.exp(-s / (d * (0.9 - 0.5 * far))), s)
    x[:n] += wind(d, 0.25, 0.05, 0.6) * np.exp(-t / d)
    x = x[:n]
    if far: x = lp(x, 2500 - 1500 * far)
    return norm(fades(x, 0.02, 0.3), 0.7)
def land23():  # 1: onto the steeple: three back-beats of the wings braking, the talons scraping the stone, the weight settling
    x = np.zeros(int(2.0 * SR))
    for s, a in ((0.0, 1.0), (0.35, 0.9), (0.7, 0.75)): add(x, wingflap(2.6, a), s)
    add(x, _bank(_stick(0.45, 60, 160), (900, 1700, 2900), 0.08) * 1.6, 0.95); add(x, _thump(55, 0.5, 0.9), 0.95)
    add(x, _grit(0.8, 40, 2000, 7000, 0.4) * 0.4, 1.0)
    return norm(fades(x, 0.01, 0.3), 0.8)
def talon23(kind='grab'):
    # grab: the four talons close round a torso (a leathery keratin clench, coat cloth crushed), the yank off the ground (a rising rush);
    # claw: one claw shoving through the net (a fast swipe + rope rasp); catch: Daniel's hands slap onto the scaly claw and grip
    if kind == 'grab':
        x = np.zeros(int(1.6 * SR)); add(x, _bank(_stick(0.3, 50, 140), (240, 520, 980), 0.08) * 2.2, 0.0)
        add(x, _cl(wav('cloth_2'), int(0.45 * SR)) * 0.7, 0.0); add(x, lp(noise(0.08), 500) * env(0.08, 0.002, 0.02) * 0.8, 0.0)
        add(x, lp(lift(), 5000) * 0.7, 0.18); add(x, wingflap(2.6, 0.8), 0.2)
        return norm(fades(x, 0.003, 0.25), 0.8)
    if kind == 'claw':
        x = np.zeros(int(0.8 * SR)); add(x, lp(pitch(norm(wav('whoosh_2'), 0.8), 1.2), 6000) * 0.7, 0.0)
        add(x, _bank(_stick(0.25, 80, 200), (700, 1300, 2400), 0.1) * 1.4, 0.12); add(x, bcreak(0.3, 400, 1500, (20, 30)) * 0.4, 0.15)
        return norm(fades(x, 0.003, 0.12), 0.7)
    x = np.zeros(int(0.7 * SR)); add(x, lp(noise(0.03), 1800) * env(0.03, 0.0005, 0.008) * 1.0, 0.0)
    add(x, _bank(_stick(0.3, 30, 90), (500, 1000, 1900), 0.09) * 1.5, 0.03); add(x, _cl(wav('cloth_0'), int(0.3 * SR)) * 0.4, 0.0)
    return norm(fades(x, 0.002, 0.1), 0.55)
def burst23():  # 32 WHOOSH: the parrot bursts out from under the net: the net thrown off (rope slither), a huge downbeat, the rush up
    x = np.zeros(int(2.4 * SR)); add(x, wingflap(3.0, 1.0) * 1.2, 0.0); add(x, wingflap(3.0, 1.0), 0.45); add(x, wingflap(2.8, 0.85), 0.95)
    add(x, bp(noise(0.5), 300, 2500) * np.sin(np.pi * t_(0.5) / 0.5) * 0.35, 0.05)   # the net sliding off
    w = pitch(norm(wav('whoosh_1'), 0.9), 0.7); add(x, w * 0.8, 0.02); add(x, yank22() * 0.5, 0.1)
    return norm(fades(x, 0.003, 0.35), 0.9)
# ---- iron: the talons on the drain covers, the covers ----
def _iron23(d, fs=(310, 517, 742, 1093, 1490, 2240), dec=0.35):  # a heavy iron disc struck (inharmonic plate partials)
    return ringb(fs, d, dec)
def spark23(dur=0.8):  # sparks: a dense crackle of hot little grains (sharp clicks + a fizz), thinning out
    d = max(0.3, dur); t = t_(d)
    imp = (rng.random(len(t)) < 2600 * np.exp(-t / (d * 0.3)) / SR) * rng.uniform(0.2, 1, len(t))
    x = hp(imp, 3500) * 2.5 + hp(noise(d), 5000) * np.exp(-t / (d * 0.25)) * 0.12
    return norm(fades(x, 0.002, 0.1), 0.5)
def clang23(kind='strike'):
    # THE TALONS HIT THE COVER: the claws slam a round iron drain cover: a huge metallic CLANG (the disc ringing), the impact thump,
    # the sparks crackling off it. memory: the same through the flashback (darker, a long echo, quieter)
    d = 2.2; t = t_(d); x = np.zeros(int(d * SR))
    add(x, hp(noise(0.004), 1500) * 2.0, 0.0); add(x, _iron23(d, dec=0.45) * 0.9, 0.0); add(x, _metal18(1.2, (2650, 3910, 5230), 0.12) * 0.35, 0.0)
    add(x, _thump(60, 0.5, 1.3), 0.0); add(x, bp(noise(0.06), 300, 2500) * env(0.06, 0.0005, 0.012) * 1.0, 0.0)
    add(x, spark23(0.9) * 0.5, 0.01)
    x = space(x, 0.25, (60, 120, 190))
    if kind == 'memory': x = space(lp(x, 2200), 0.6, (180, 330, 520)) * 0.7
    return norm(fades(x, 0.0, 0.3), 0.95 if kind != 'memory' else 0.6)
def clank23(kind='shut'):  # a drain cover dropping shut into its rim: a heavy iron CLANK, then the disc rocking to rest (knocks, faster)
    x = np.zeros(int(1.2 * SR)); add(x, _iron23(0.9, (260, 430, 640, 950), 0.12) * 0.8, 0.0); add(x, _thump(70, 0.35, 1.0), 0.0)
    s, a, gap = 0.12, 0.5, 0.11
    for k in range(5): add(x, _iron23(0.2, (300, 520, 780), 0.03) * a, s); s += gap; gap *= 0.7; a *= 0.65
    if kind == 'memory': x = space(lp(x, 2000), 0.5, (180, 330, 520)) * 0.7
    return norm(fades(x, 0.0, 0.15), 0.8)
def slide23(dur=0.9):  # a drain cover sliding aside: iron grinding over the stone rim (a slow stick-slip scrape + grit), heavy
    d = max(0.3, dur); t = t_(d); sh = np.sin(np.pi * np.minimum(1, t / d)) ** 0.5
    x = _bank(_stick(d, 18, 45), (180, 340, 610, 1150), 0.1) * 2.4 * sh + bp(noise(d), 500, 3500) * sh * 0.25 + lp(noise(d), 150) * sh * 0.4
    add(x, _grit(d, 30, 2000, 7000, d) * 0.5, 0.0); add(x, _iron23(0.6, (260, 430, 640), 0.1) * 0.35, d - 0.12)
    return norm(fades(x, 0.04, 0.1), 0.7)
def bars23():  # 35 the drains bolted: an iron grille set down over a cover, two bolts ratcheted tight
    x = np.zeros(int(1.4 * SR)); add(x, _iron23(0.8, (420, 690, 1010, 1520), 0.1) * 0.8, 0.0); add(x, _thump(80, 0.3, 0.7), 0.0)
    for s0 in (0.45, 0.9):
        for k in range(4): add(x, _metal18(0.05, (3100, 4700), 0.012) * 0.6, s0 + k * 0.06)
    return norm(fades(x, 0.0, 0.15), 0.6)
# ---- the worm ----
def worm23(kind='rise', dur=1.6):
    # rise: straight up out of the hole: a huge wet body sliding up through the iron rim (a deep slithering groan, wet squelches,
    # the segments creaking); mouth: the round mouth opening (wet sticky strands parting, the ring of blocky teeth clacking out, a
    # hollow breath roar); lunge: the bellow + the air of the body curling down; snap: the teeth slam shut on AIR (a heavy hard clack,
    # no water); sink: back down into the hole (a wet slide, receding); drone: its breathing under 27-30 (deep, slow, a hollow throat)
    if kind == 'snap':
        d = 1.4; t = t_(d); x = np.zeros(int(d * SR))
        add(x, bp(noise(d), 300, 3500) * env(d, 0.0005, 0.02) * 1.6, 0.0); add(x, ringb((190, 330, 560, 880), d, 0.06) * 0.7, 0.0)
        for k in range(5): add(x, _knock(0.45 + 0.1 * k, 2000) * 0.5, 0.004 * k)
        add(x, np.sin(2 * np.pi * np.cumsum((70 * np.exp(-t / 0.07) + 32) / SR)) * env(d, 0.002, 0.3) * 1.1, 0.0)
        return norm(fades(x, 0.0, 0.2), 0.95)
    if kind == 'mouth':
        d = max(0.8, dur); t = t_(d); x = np.zeros(int(d * SR))
        wet = bp(noise(d), 600, 3500) * (rng.random(int(d * SR)) < 0.004) * 6.0
        add(x, lp(wet, 4000) * np.exp(-t / (d * 0.5)), 0.0)
        for s in np.sort(rng.uniform(0.05, 0.45, 7)): add(x, _knock(rng.uniform(0.5, 0.75), 2400) * 0.4, s)
        f0 = 48 + 10 * t / d; v = _formants(np.tanh(2 * _glottal(f0, d, 0.7, 0.6)), (320, 650, 1300), 0.3) * np.minimum(1, t / 0.4)
        add(x, lp(v, 1600) * 0.8 + bp(noise(d), 200, 1200) * np.minimum(1, t / 0.4) * 0.4, 0.0)
        return norm(fades(x, 0.02, 0.3), 0.85)
    if kind == 'lunge':
        d = 1.6; t = t_(d); u = t / d
        f0 = 40 + 18 * np.sin(np.pi * np.minimum(1, u * 1.5)); v = _formants(np.tanh(2.5 * _glottal(f0, d, 0.8, 0.6)), (300, 620, 1250), 0.3)
        x = lp(v, 1800) * np.minimum(1, t / 0.08) * np.exp(-np.maximum(0, t - 0.6) / 0.4) + lp(noise(d), 140) * env(d, 0.05, 0.5) * 1.5
        add(x, lp(pitch(norm(wav('whoosh_1'), 0.9), 0.5), 2500) * 0.6, 0.0)
        return norm(fades(x, 0.01, 0.25), 0.95)
    if kind == 'drone':
        d = max(1.0, dur); t = t_(d); br = 0.5 + 0.5 * np.sin(2 * np.pi * t / 3.2 - 1.6)
        v = _formants(np.tanh(1.8 * _glottal(33 + 3 * slow(d, 0.1, -1, 1), d, 0.5, 0.7)), (260, 520, 1050), 0.3, (1.0, 0.5, 0.2))
        x = lp(v, 900) * (0.4 + 0.6 * br) + lp(noise(d), 110) * (0.5 + 0.5 * br) * 1.6 + bp(noise(d), 300, 900) * br ** 2 * 0.15
        return norm(fades(x, 1.0, 0.6), 0.6)
    if kind == 'sink':
        d = max(0.8, dur); t = t_(d); u = t / d
        x = (lp(noise(d), 200) * 1.2 + bp(noise(d), 300, 1500) * 0.3) * np.exp(-u * 2.5) * np.minimum(1, t / 0.05)
        x += _bank(_stick(d, 25, 8), (150, 290, 520), 0.1) * 1.5 * np.exp(-u * 2)
        return norm(fades(lp(x, 2500 - 1600 * 0.5), 0.02, 0.3), 0.65)
    # rise
    d = max(0.8, dur); t = t_(d); u = t / d
    groan = _formants(np.tanh(2 * _glottal(30 + 22 * u, d, 0.7, 0.6)), (280, 560, 1150), 0.3) * np.sin(np.pi * np.minimum(1, u * 1.2)) ** 0.5
    sl = (bp(noise(d), 150, 1200) * 1.0 + lp(noise(d), 120) * 1.6) * np.minimum(1, t / 0.15) * (1 - 0.6 * u)
    x = lp(groan, 1500) * 0.8 + sl
    wet = bp(noise(d), 700, 3000) * (rng.random(int(d * SR)) < 0.003) * 5.0; x += lp(wet, 4000)
    add(x, _bank(_stick(d * 0.8, 10, 30), (200, 380, 700), 0.1) * 1.4, 0.1)
    return norm(fades(x, 0.03, 0.3), 0.9)
def rumble23(kind='shake', dur=2.0):
    # shake (20): the cobbles trembling round his sneakers: the rumble swells, grit hops and patters, a few stones knock; surge (26-27):
    # the rumble rising hard under the drain toward the worm (+ the cover rattling in its rim); memory (28: the flash of the shaking)
    d = max(0.5, dur); t = t_(d); u = t / d
    sh = np.minimum(1, t / (0.5 * d)) if kind != 'memory' else np.sin(np.pi * u)
    x = _rumble23(d, 1.0) * sh * (1.4 if kind == 'surge' else 1.0)
    x += _grit(d, 45 if kind != 'surge' else 70, 1800, 6500, 1e6) * 0.35 * sh
    ch = np.zeros(int(d * SR) + SR)                                                # the cobbles chattering in their beds (tiny stone clacks)
    for s in np.sort(rng.uniform(0.05, d - 0.05, int(d * (26 if kind == 'surge' else 16)))):
        L = 0.03; tt = t_(L); f = rng.uniform(900, 2600); add(ch, bp(noise(L), f * 0.7, f * 1.5) * np.exp(-tt / 0.005) * rng.uniform(0.3, 1.0), s)
    x += ch[:int(d * SR)] * 0.5 * sh
    if kind == 'surge':
        x *= 0.4 + 0.6 * u ** 1.5
        for s in np.sort(rng.uniform(0.2, d - 0.2, 6)): add(x, _iron23(0.15, (300, 520, 780), 0.03) * 0.2 * (s / d), s)
    if kind == 'memory': x = space(lp(x, 2500), 0.4, (150, 280, 430))
    return norm(fades(x, 0.1, 0.25), 0.7)
# ---- the net, the props, the town ----
def net23(kind='drop', dur=1.5):
    # rip: Grandpa rips the fishing net off the wall hooks (the rope scraping off, the hooks clinking, a heavy cloth-rope slump);
    # drop: the net falling from the rooftops (a rope whoosh); crash: THE NET LANDS on the parrot (CRASH: a heavy body slammed onto the
    # cobbles, the rope + floats rattling, dust); thrash: the parrot fighting in it (rope strain creaks, wings beating the rope); lift:
    # Daniel heaving its edge up (a rope scrape, his effort)
    if kind == 'rip':
        x = np.zeros(int(1.2 * SR)); add(x, bp(noise(0.4), 500, 4000) * np.sin(np.pi * t_(0.4) / 0.4) * 0.5, 0.0)
        for s in (0.05, 0.16, 0.3): add(x, _metal18(0.25, (2400, 3700, 5100), 0.04) * 0.4, s)
        add(x, lp(noise(0.2), 500) * env(0.2, 0.004, 0.05) * 0.8, 0.45); add(x, _cl(wav('cloth_2'), int(0.4 * SR)) * 0.4, 0.4)
        return norm(fades(x, 0.003, 0.15), 0.6)
    if kind == 'drop':
        d = max(0.3, dur); t = t_(d); u = t / d
        x = bp(noise(d), 250, 2500) * u ** 1.5 + bp(noise(d), 2500, 6000) * u ** 2 * 0.2
        return norm(fades(x, 0.05, 0.02), 0.5)
    if kind == 'crash':
        x = np.zeros(int(2.4 * SR)); add(x, boom20('land', 0.0, 1) * 0.9, 0.0); add(x, hp(noise(0.005), 1200) * 1.5, 0.0)
        add(x, bp(noise(0.3), 300, 3000) * env(0.3, 0.001, 0.08) * 0.8, 0.0); add(x, _ropes23(0.8, 4.0) * 1.5, 0.05)
        add(x, _grit(1.4, 40, 1500, 6000, 0.5) * 0.5, 0.1)
        return norm(fades(x, 0.0, 0.3), 0.95)
    if kind == 'thrash':
        d = max(0.6, dur); x = np.zeros(int(d * SR) + SR)
        for s in np.arange(0.0, d - 0.2, 0.33): add(x, wingflap(2.2, rng.uniform(0.5, 0.9)) * 0.7, s + rng.uniform(-0.04, 0.04))
        x[:int(d * SR)] += _ropes23(d, 3.0) * 1.2
        return norm(fades(x[:int(d * SR)], 0.05, 0.2), 0.6)
    x = np.zeros(int(1.0 * SR)); add(x, bp(noise(0.5), 400, 3000) * np.sin(np.pi * t_(0.5) / 0.5) * 0.5, 0.0); add(x, bcreak(0.5, 300, 1200, (15, 25)) * 0.6, 0.05)
    return norm(fades(x, 0.01, 0.12), 0.55)
def case23():  # 2: Mr. Pike's briefcase hits the cobbles: a hard leather-and-brass knock, the latches rattling, spinning on the stones
    x = np.zeros(int(1.4 * SR)); add(x, _thump(110, 0.25, 0.8), 0.0); add(x, _knock(0.8, 2500) * 0.7, 0.0)
    add(x, _metal18(0.2, (2900, 4400), 0.03) * 0.4, 0.01); add(x, rattle(0.25, True) * 0.25, 0.03)
    t = t_(0.9); add(x, bp(noise(0.9), 1500, 6000) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t * (1 - 0.6 * t / 0.9))) * np.exp(-t / 0.35) * 0.3, 0.08)
    return norm(fades(x, 0.0, 0.15), 0.6)
def pack23():  # 11: Zoe's backpack hits the street: a soft heavy fabric thump, the zip pulls jingling, a pencil-case rattle
    x = np.zeros(int(0.9 * SR)); add(x, lp(noise(0.12), 600) * env(0.12, 0.002, 0.03) * 1.2, 0.0); add(x, _thump(85, 0.3, 0.6), 0.0)
    for s in (0.02, 0.07): add(x, _metal18(0.12, (3800, 5600), 0.02) * 0.3, s)
    add(x, rattle(0.2, True) * 0.15, 0.05); add(x, _cl(wav('cloth_0'), int(0.3 * SR)) * 0.3, 0.0)
    return norm(fades(x, 0.0, 0.12), 0.5)
def shoe23(kind='slip'):  # 14: slip: her shoe slipping off in his hands (a rubber squeak, a velcro tick); land: Daniel drops onto the cobbles
    if kind == 'slip':
        x = np.zeros(int(0.5 * SR)); add(x, _bank(_stick(0.15, 60, 140), (1900, 2700), 0.05) * 1.6, 0.0); add(x, hp(noise(0.01), 2000) * 0.4, 0.15)
        return norm(fades(x, 0.003, 0.05), 0.4)
    x = np.zeros(int(1.0 * SR)); add(x, norm(wav('bodyfall_0'), 0.9), 0.0); add(x, _thump(75, 0.4, 0.9), 0.0); add(x, _cl(wav('cloth_2'), int(0.3 * SR)) * 0.4, 0.0)
    return norm(fades(x, 0.0, 0.15), 0.75)
def heart23(dur=6.0, per0=0.85, per1=0.5):  # the crossing (20-22): the heartbeat, getting faster and harder (lub-dub), stopping dead at its end
    d = max(0.5, dur); x = np.zeros(int((d + 0.6) * SR))
    def th(f0, a): tt = t_(0.3); return np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum((f0 * (1 + 0.5 * np.exp(-tt / 0.02))) / SR))) * np.exp(-tt / 0.07) * a
    s = 0.0
    while s < d - 0.15:
        u = s / d; a = 0.6 + 0.4 * u; add(x, th(52, a), s); add(x, th(46, 0.6 * a), s + 0.17); s += per0 + (per1 - per0) * u
    return norm(lp(x[:int(d * SR)], 900), 0.8)
def whine23(dur=1.2):  # 22 "Everything in me screams don't turn": a thin inner ring rising (non-diegetic, very soft), cut dead at the end
    d = max(0.3, dur); t = t_(d); u = t / d; f = 2600 + 1400 * u
    x = np.sin(2 * np.pi * np.cumsum(f / SR)) * u ** 1.5 * 0.4 + bp(noise(d), 3000, 8000) * u ** 2 * 0.15
    x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    return norm(fades(x, 0.1, 0.0), 0.3)
def sign23():  # 4: the DON'T TURN sign on its pole: a metal squeak in the wind and a little tinny "ping" (the gag)
    x = np.zeros(int(1.0 * SR)); add(x, _bank(_stick(0.35, 25, 60), (1450, 2300, 3400), 0.04) * 1.4, 0.0)
    add(x, _metal18(0.6, (2350, 3720, 5100), 0.12) * 0.5, 0.42)
    return norm(fades(x, 0.01, 0.15), 0.45)
def brace23(dur=1.3):  # 4: Grandpa turning his whole body like a tank: the foam neck brace squeaking, his shoes shuffling round in steps
    d = max(0.4, dur); x = np.zeros(int(d * SR) + SR)
    for k, s in enumerate(np.arange(0.0, d - 0.1, 0.3)):
        add(x, _bank(_stick(0.16, 70, 150), (1100 + 120 * k, 1900 + 150 * k), 0.06) * 1.2, s)
        add(x, bp(noise(0.12), 600, 4000) * np.sin(np.pi * t_(0.12) / 0.12) * 0.35, s + 0.12)
    return norm(fades(x[:int(d * SR)], 0.01, 0.08), 0.4)
def twitch23():  # 5: Mia's head twitching at her name: a tiny quick cloth flick + a little "tik" (a pigtail block knocking)
    x = np.zeros(int(0.35 * SR)); add(x, bp(noise(0.05), 1500, 6000) * env(0.05, 0.001, 0.012) * 0.6, 0.0); add(x, _knock(1.8, 4000) * 0.4, 0.03)
    return norm(fades(x, 0.0, 0.05), 0.35)
def waves23(dur=1.6):  # 6 "This one hears the whole town": sound-wave rings flowing up to the steeple: soft rising pulses of air (they converge)
    d = max(0.5, dur); t = t_(d); u = t / d; x = np.zeros(int(d * SR))
    for k, s in enumerate(np.arange(0.0, d - 0.25, 0.22)):
        L = 0.35; tt = t_(L); f = 700 + 900 * (s / d)
        add(x, np.sin(2 * np.pi * np.cumsum((f + 600 * tt / L) / SR)) * np.sin(np.pi * tt / L) ** 2 * 0.25 + bp(noise(L), f, f * 3) * np.sin(np.pi * tt / L) ** 2 * 0.2, s)
    return norm(fades(x * (0.4 + 0.6 * u), 0.05, 0.2), 0.3)
def nest23(kind='jump'):  # 33: jump: Mia jumping up in the nest (twigs crunching, a cloth bounce); kids: happy little cries, a laugh
    if kind == 'jump':
        x = np.zeros(int(0.9 * SR)); add(x, _splinter(0.25, 900, 1500) * 0.4, 0.0); add(x, _cl(wav('cloth_0'), int(0.3 * SR)) * 0.4, 0.0)
        add(x, _splinter(0.3, 1200, 1500) * 0.5, 0.42); add(x, lp(noise(0.08), 400) * env(0.08, 0.003, 0.02) * 0.6, 0.42)
        return norm(fades(x, 0.0, 0.12), 0.45)
    return norm(lp(cheer(1.6), 6000), 0.4)
def riser23(dur=1.6):  # 31 -> 32: the big rise from "I yank up the net" into WHOOSH: air + a low swell sweeping up, cut on the whoosh
    d = max(0.4, dur); t = t_(d); u = t / d; x = np.zeros_like(t)
    for lo in (200, 500, 1200, 2800): x += bp(noise(d), lo, lo * 2.0) * u ** (1.6 + lo / 1500)
    x += np.tanh(2 * np.sin(np.cumsum(2 * np.pi * (45 + 60 * u ** 1.5) / SR))) * u ** 2 * 0.5
    x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    return norm(x, 0.6)
def flash23():  # a flash cut: a quick tape flick (as #22)
    return flash22()
def s23_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #23: the user's track gated to the music windows (levels: open / hit / tense / warm 1.0, soft -6 dB,
    # low -9 dB, warmsoft -6 dB; fade-ins: open / hit 6 ms, tense 0.3 s, warm / warmsoft 1.5 s, soft / low 0.3 s; a window that starts where the last one ended
    # glides between the two levels in 0.3 s, no dip; drops 15 ms before their hits) and the pure silences (everything but the voice)
    T = LOOK23; X = np.zeros(n)
    if 'mus' not in T: return music, bed, fx, hits, voice, X
    LV = {'soft': 10 ** (-6 / 20), 'low': 10 ** (-9 / 20), 'warmsoft': 10 ** (-6 / 20)}; FI = {'warm': 1.5, 'warmsoft': 1.5, 'hit': 0.006, 'open': 0.006}
    pts = []; prev = None
    for a, b, k in sorted(T['mus']):
        lv = LV.get(k, 1.0); fi = 0.006 if a < 0.05 else FI.get(k, 0.3)
        if prev is not None and a - prev[1] < 0.06:   # contiguous: glide prev level -> this level over 0.3 s (replace prev's fade-out)
            pts.pop(); pts.pop(); pts += [(a - 0.15, prev[2]), (a + 0.15, lv)]
        else: pts += [(a, 0.0), (a + fi, lv)]
        pts += [(b - 0.015, lv), (b, 0.0)]; prev = (a, b, lv)
    xs = np.array([p[0] for p in pts]); ys = np.array([p[1] for p in pts]); o = np.argsort(xs, kind='stable')
    g = np.interp(np.arange(n) / SR, xs[o], ys[o], left=0.0, right=0.0)
    music = music * g
    pure = [w for w in T.get('sw', []) if w[2] == 'pure']; pg = _gate18(n, pure, 0.004)
    music = music * pg; bed = bed * pg; fx = fx * pg; hits = hits * pg   # the voice is never gated (the windows hold no word)
    on = sum(min(b, n / SR) - a for a, b, k in T['mus'])
    print(f's23: user track gated: {len(T["mus"])} windows ({on:.1f} s of {n / SR:.1f}), pure silences '
          f'{[(round(w[0], 2), round(w[1] - w[0], 2)) for w in pure]}')
    return music, bed, fx, hits, voice, X
GAIN.update({'look23': 0.0, 'screech23': 0.55, 'squawk23': 0.35, 'beak23': 0.4, 'ruffle23': 0.35, 'dive23': 0.5, 'flyoff23': 0.45, 'land23': 0.6,
             'talon23': 0.65, 'burst23': 0.8, 'spark23': 0.45, 'clang23': 0.95, 'clank23': 0.7, 'slide23': 0.7, 'bars23': 0.55, 'worm23': 0.7,
             'rumble23': 0.35, 'net23': 0.75, 'case23': 0.55, 'pack23': 0.5, 'shoe23': 0.5, 'heart23': 0.4, 'whine23': 0.25, 'sign23': 0.45,
             'brace23': 0.45, 'twitch23': 0.4, 'waves23': 0.35, 'nest23': 0.4, 'riser23': 0.5, 'flash23': 0.4, 'cheer23': 0.5,
             'memory19': 0.35, 'realise21': 0.35, 'gasp1': 0.32, 'swish': 0.4, 'zoom': 0.35})
ONE.update({'look23': _look23, 'screech23': lambda e: screech23(e.get('kind', 'dive')), 'squawk23': lambda e: squawk23(e.get('kind', 'tail')),
            'beak23': lambda e: beak23(), 'ruffle23': lambda e: ruffle23(), 'dive23': lambda e: dive23(e.get('dur', 1.5)),
            'flyoff23': lambda e: flyoff23(e.get('dur', 2.0), e.get('far', 0.0)), 'land23': lambda e: land23(), 'talon23': lambda e: talon23(e.get('kind', 'grab')),
            'burst23': lambda e: burst23(), 'spark23': lambda e: spark23(e.get('dur', 0.8)), 'clang23': lambda e: clang23(e.get('kind', 'strike')),
            'clank23': lambda e: clank23(e.get('kind', 'shut')), 'slide23': lambda e: slide23(e.get('dur', 0.9)), 'bars23': lambda e: bars23(),
            'worm23': lambda e: worm23(e.get('kind', 'rise'), e.get('dur', 1.6)), 'rumble23': lambda e: rumble23(e.get('kind', 'shake'), e.get('dur', 2.0)),
            'net23': lambda e: net23(e.get('kind', 'drop'), e.get('dur', 1.5)), 'case23': lambda e: case23(), 'pack23': lambda e: pack23(),
            'shoe23': lambda e: shoe23(e.get('kind', 'slip')), 'heart23': lambda e: heart23(e.get('dur', 6.0), e.get('per0', 0.85), e.get('per1', 0.5)),
            'whine23': lambda e: whine23(e.get('dur', 1.2)), 'sign23': lambda e: sign23(), 'brace23': lambda e: brace23(e.get('dur', 1.3)),
            'twitch23': lambda e: twitch23(), 'waves23': lambda e: waves23(e.get('dur', 1.6)), 'nest23': lambda e: nest23(e.get('kind', 'jump')),
            'riser23': lambda e: riser23(e.get('dur', 1.6)), 'flash23': lambda e: flash23(), 'cheer23': lambda e: norm(cheer(e.get('dur', 2.0)), 0.5),
            'amb': lambda e: s23_amb(e['kind'], e.get('dur', 2.0))})
# ---------------- s24: "Get To The Bank" (the Ram's hoof THUNDER read off the rig, the door BOOM gong, the gate bleat-roar, the
# earbud leak, the awning THWUMP, the skid, sniff + snort; the user's track gated) ----------------
# web/story/cues.js places every cue on a WORD (W(line, 'word')) or on a rig time that the staging itself keys to words (web/test/
# sl24.js -> the acts: HC, HIT, TURN, the butt loop, the gate, the bangs, the trip, the gap, the awning drop, the skid, the yawn), and
# one 'hoof24' drum hit per hoof plant of the Ram's rig (build/hooves24.json: src/snd24_hooves.js). 'look24' (t 0): mus ([t0, t1,
# kind]: where the USER'S TRACK music/user_bg.wav plays; DROPPED between them: the BOOM (1), the night butts (8-9), the ground jump
# to the gate burst (15), and everything from the reveal (26) to the Second Look (34)); kinds: open / hit (6 ms), tense (0.3 s),
# warm (1.5 s), soft (-6 dB), low (-9 dB); a window that starts where the last one ends glides to its level in 0.3 s. sw ([t0, t1,
# 'pure']: everything but the voice off: the tense silence before the reveal (26) and the hush after the THWUMP (32)). s24_finish
# (called by the mix below) applies them. The music is the user's track only: flat ~10 dB under the speech (MUSIC_DB), never
# procedural. The earbud / headphone leak (tinny24) is the SAME user track, band-passed and squashed (diegetic), not new music. The
# reveal drone (26-29) is sound design (a sub hum + air), not music.
LOOK24 = {}
def _sum24(*xs):  # clips of different lengths, summed (zero-padded to the longest)
    n = max(len(x) for x in xs); return sum(fit(x, n) for x in xs)
def _look24(e): LOOK24.update(e); return np.zeros(1)
_BG24 = {}
def _bg24():  # the user's track (mono, SR) for the earbud leak: the same file the music bed plays
    if 'x' not in _BG24:
        try:
            import soundfile as _sf
            b, r = _sf.read('music/user_bg.wav'); b = b.mean(1) if b.ndim > 1 else b
            if r != SR: b = resample_poly(b, SR, r)
            _BG24['x'] = b
        except Exception: _BG24['x'] = np.zeros(SR)
    return _BG24['x']
def _swallows24(d, rate=0.3):  # swallows / swifts over the dusk roofs: thin high screes now and then, far
    x = np.zeros(int(d * SR) + SR); s = rng.uniform(0.2, 2.0)
    while s < d:
        L = rng.uniform(0.12, 0.3); t = t_(L); f = rng.uniform(4200, 6200) * (1 + 0.15 * np.sin(2 * np.pi * rng.uniform(25, 45) * t))
        add(x, np.sin(2 * np.pi * np.cumsum(f / SR)) * np.sin(np.pi * t / L) ** 2 * rng.uniform(0.3, 1.0), s)
        if rng.random() < 0.5: add(x, np.sin(2 * np.pi * np.cumsum(f * 1.05 / SR)) * np.sin(np.pi * t / L) ** 2 * 0.6, s + L + 0.05)
        s += rng.exponential(1 / rate) + 0.4
    return x[:int(d * SR)]
def _mtn24(d, k=1.0):  # THE MOUNTAIN RUMBLING: a deep slow rumble (30-55 Hz) + the harmonics a phone can play + far rock grind
    t = t_(d); g = slow(d, 0.25, 0.5, 1.0) * k
    sub = _sat23(np.sin(2 * np.pi * np.cumsum((36 + 5 * slow(d, 0.15, -1, 1)) / SR)) * 0.8 + lp(noise(d), 60, 4) * 4.0, 2.2)
    grind = bp(noise(d), 110, 380) * slow(d, 0.8, 0.15, 1.0) * 0.45
    return (lp(sub, 240, 2) + bp(np.tanh(5 * sub), 140, 420) * 0.9 + grind) * g
def _pebbles24(d, rate=14, dec=1e6):  # pebbles bouncing on the cobbles: little stone clicks, 2-3 hops each
    x = np.zeros(int(d * SR) + SR); s = rng.uniform(0, 0.1)
    while s < d:
        a = rng.uniform(0.25, 1.0) * np.exp(-s / dec); q = s
        for h in range(int(rng.integers(1, 4))):
            add(x, _sum24(bp(noise(0.014), 2200, 7500) * env(0.014, 0.0002, 0.0025) * a, ringb((rng.uniform(2600, 4200),), 0.03, 0.004) * a * 0.3), q); a *= 0.5; q += rng.uniform(0.05, 0.12)
        s += rng.exponential(1 / rate)
    return x[:int(d * SR)]
def _townrun24(d, k=1.0):  # the town running down Main Street: a carpet of feet on the cobbles, far shouts
    x = rms_to(fit(stampede(d), int(d * SR)) + 1e-9 * noise(d), -40) * 0.9
    return x + rms_to(_shouts24(d) + 1e-9 * noise(d), -50) * k
def _shouts24(d):  # far shouts: short open vowels through the street (a crowd, not words)
    s = rng.uniform(0.2, 1.0); y = np.zeros(int(d * SR) + 2 * SR)
    while s < d:  # far shouts: short open vowels through the street (a crowd, not words)
        L = rng.uniform(0.25, 0.6); f0 = rng.uniform(170, 320) * np.linspace(1.1, 0.85, int(L * SR))
        v = _formants(np.tanh(1.6 * _glottal(f0, L, 0.3, 0.2)), (rng.uniform(650, 850), rng.uniform(1100, 1400), 2600), 0.25, (1, 0.6, 0.25))
        add(y, lp(v * np.sin(np.pi * t_(L) / L) ** 0.6, 3200) * rng.uniform(0.15, 0.4), s); s += rng.exponential(0.7) + 0.25
    return y[:int(d * SR)]
def _clock24(d):  # the library wall clock: a small dry tick every second
    x = np.zeros(int(d * SR) + SR)
    for s in np.arange(rng.uniform(0, 1), d, 1.0): add(x, _sum24(bp(noise(0.012), 2500, 7000) * env(0.012, 0.0002, 0.002), ringb((3100, 4700), 0.05, 0.008) * 0.2), s)
    return x[:int(d * SR)]
def _murmur24(d):  # people inside the bank hall: a worried low murmur in a stone room
    s = rng.uniform(0.1, 0.6); y = np.zeros(int(d * SR) + 2 * SR)
    while s < d:
        L = rng.uniform(0.3, 0.9); f0 = rng.uniform(120, 260) * (1 + 0.08 * np.sin(2 * np.pi * rng.uniform(2, 5) * t_(L)))
        v = _formants(_glottal(f0, L, 0.4, 0.2), (rng.uniform(450, 700), rng.uniform(1000, 1500), 2400), 0.3, (1, 0.5, 0.2))
        add(y, lp(v * np.sin(np.pi * t_(L) / L), 1800) * rng.uniform(0.2, 0.6), s); s += rng.exponential(0.35) + 0.1
    return space(y[:int(d * SR)], 0.5, (45, 90, 160))
def s24_amb(kind, d):
    if not kind.startswith('c24_'): return s23_amb(kind, d)
    if kind == 'c24_off' or d < 0.35: return np.zeros(int(d * SR))
    W_ = lambda s, wh=0.12: wind(d, s, wh, 0.25)
    if kind == 'c24_street':
        x = rms_to(W_(0.6), -54) + rms_to(_swallows24(d) + 1e-9 * noise(d), -62) + rms_to(_mtn24(d, 0.8), -52)
    elif kind == 'c24_run':
        x = rms_to(W_(0.7), -54) + rms_to(_mtn24(d, 1.0), -45) + rms_to(_pebbles24(d, 6) + 1e-9 * noise(d), -56) + rms_to(_townrun24(d), -47)
    elif kind == 'c24_chase':
        x = rms_to(W_(0.9, 0.2), -51) + rms_to(_mtn24(d, 1.0), -45) + rms_to(_pebbles24(d, 4) + 1e-9 * noise(d), -60)
    elif kind == 'c24_lib':
        x = rms_to(room(d), -48) + rms_to(_clock24(d) + 1e-9 * noise(d), -60) + rms_to(lp(W_(0.6) + _mtn24(d, 0.9), 700), -55)
    elif kind == 'c24_night':
        x = rms_to(_crickets19(d, 6), -50) + rms_to(wind(d, 0.8, 0.2, 0.25), -53)
    elif kind == 'c24_bank':
        x = rms_to(room(d), -46) + rms_to(_murmur24(d) + 1e-9 * noise(d), -52) + rms_to(lp(_mtn24(d, 1.0), 300), -50)
    elif kind == 'c24_hush': x = rms_to(lp(W_(0.4, 0.0), 1200), -60)
    elif kind == 'c24_still': x = rms_to(lp(W_(0.5, 0.05), 1800), -58) + rms_to(_swallows24(d, 0.12) + 1e-9 * noise(d), -68)
    elif kind == 'c24_memory': x = rms_to(lp(W_(0.6), 2500), -58) + rms_to(lp(_mtn24(d, 0.8), 300), -56)
    elif kind == 'c24_calm': x = rms_to(W_(0.5, 0.05), -56) + rms_to(_swallows24(d, 0.4) + 1e-9 * noise(d), -60) + rms_to(_crickets19(d, 2), -64)
    elif kind == 'c24_day': x = rms_to(lp(loop(wav('amb_suburb'), d), 4500), -51) + birds(d) * 0.2 + rms_to(wind(d, 0.6, 0.1, 0.2), -56)
    else: return s23_amb(kind, d)
    return fades(fit(x, int(d * SR)), 0.03, 0.05) * 10 ** (4 / 20)   # +4 dB: the mountain rumble must read under every street shot
# ---- the Ram ----
def hoof24(kind='near'):
    # ONE HOOF PLANT = A DEEP DRUM HIT: a boulder-sized hoof on the cobbles: the sub thud (with the harmonics a phone plays), a stone
    # crack on top, grit. near / far (darker, a slap back off the shop fronts) / walk (soft, the calm walk) / slow (26-29: slowed,
    # deep, a long tail) / memory (the replays: darker, an echo) / stomp (20: the book flattened under it: + a cardboard crunch)
    d = 1.4; x = np.zeros(int(d * SR)); f = rng.uniform(46, 56)
    tt = t_(0.9); body = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum((f + 70 * np.exp(-tt / 0.03)) / SR))) * np.exp(-tt / 0.14)
    add(x, body, 0.0); add(x, bp(noise(0.05), 600, 5000) * env(0.05, 0.0005, 0.01) * 0.6, 0.0)       # the crack of horn on stone
    add(x, _grit(0.5, 30, 2000, 7000, 0.12) * 0.25, 0.01)
    if kind == 'stomp':
        add(x, bp(noise(0.12), 400, 3500) * env(0.12, 0.002, 0.04) * 0.9, 0.0)                           # the book: board + pages crushed
        add(x, _grit(0.25, 90, 1500, 5000, 0.06) * 0.5, 0.01)
        return norm(space(x, 0.25, (60, 110, 170)), 1.0)
    if kind == 'far': x = space(lp(x, 1600), 0.45, (90, 160, 260)) * 0.7
    elif kind == 'walk': x = lp(x, 2400) * 0.55
    elif kind == 'slow':
        y = pitch(lp(x, 1800), 0.6); x = space(y, 0.6, (140, 260, 410))
    elif kind == 'memory': x = space(lp(x, 1800), 0.55, (150, 280, 450)) * 0.75
    else: x = space(x, 0.2, (40, 80, 130))
    return norm(fades(x, 0.0, 0.2), 0.95 if kind in ('near', 'slow') else 0.8)
def gallop24(dur=2.0, g0=0.5, g1=0.6, kind='far'):  # the Ram off screen: the four-beat gallop (BL BR .. FL FR), far, louder over time
    d = max(0.4, dur); x = np.zeros(int((d + 1.5) * SR)); T = 0.82; s = rng.uniform(0, 0.2); OFF = (0.0, 0.09, 0.42, 0.52)
    while s < d:
        for o in OFF:
            q = s + o * T
            if q < d: add(x, hoof24('far') * (g0 + (g1 - g0) * q / d) * rng.uniform(0.8, 1.0), q)
        s += T * rng.uniform(0.97, 1.03)
    x = x[:int((d + 1.0) * SR)]
    if kind == 'wall': x = lp(x, 500) * 1.3           # through the bank's stone wall
    if kind == 'in': x = x * np.linspace(0.6, 1.3, len(x))
    if kind == 'away': x = lp(x, 2200) * np.linspace(1.0, 0.5, len(x))      # bounding home, up the street
    return fades(x, 0.15, 0.4)
def _bleatv24(f0, d, F=(620, 1150, 2500), rough=0.6, trem=7.0, tremA=0.12):  # a huge ram's voice: a rough saw, the bleat's goat-like pitch flutter
    t = t_(d); f = f0 * (1 + tremA * np.sin(2 * np.pi * trem * t) * np.minimum(1, t / 0.15))
    src = np.tanh(2.4 * _glottal(f, d, rough, 0.5))
    return _formants(src, F, 0.24, (1.0, 0.7, 0.35)) + bp(noise(d), 900, 4500) * 0.12
def bleat24(kind='roar', dur=1.3):
    # roar (15: bursting through the gate): a huge "MAAAH" bleat driven into a roar: low (f0 95 -> 120 -> 80), the flutter, a sub under
    # it; grunt (1: turning home after the BOOM: a short low "mh"). 
    if kind == 'grunt':
        d = 0.45; t = t_(d); v = _bleatv24(np.linspace(85, 70, len(t)), d, (500, 950, 2300), 0.7, 5.0, 0.05) * np.sin(np.pi * t / d) ** 0.8
        return norm(space(lp(v, 2600), 0.2), 0.6)
    d = max(0.6, dur); t = t_(d); u = t / d
    f0 = 95 + 30 * np.sin(np.pi * np.minimum(1, u * 1.4)) - 20 * np.maximum(0, u - 0.7)
    e = np.minimum(1, t / 0.08) * (1 - np.maximum(0, (u - 0.75) / 0.25)) ** 1.5
    v = _bleatv24(f0, d) * e + np.tanh(3 * np.sin(2 * np.pi * np.cumsum(f0 * 0.5 / SR))) * e * 0.35
    return norm(space(v, 0.35, (70, 140, 230)), 0.95)
def breath24(kind='charge', dur=2.0):
    # charge: the huffing over a gallop (a heavy exhale per stride, 0.82 s); close: slow huge breaths right by the lens (in / out);
    # lunge: one hard grunt-exhale; calm: two slow relaxed breaths out (it walks home)
    if kind == 'lunge':
        d = 0.5; return norm(bp(noise(d), 180, 1400) * env(d, 0.02, 0.12) + _bleatv24(np.full(int(d * SR), 75.0), d, (450, 900, 2200), 0.8, 4, 0.03) * env(d, 0.02, 0.1) * 0.5, 0.6)
    d = max(0.4, dur); x = np.zeros(int((d + 1) * SR))
    per, a = {'charge': (0.82, 0.8), 'close': (1.9, 1.0), 'calm': (2.4, 0.6)}.get(kind, (1.5, 0.8)); s = rng.uniform(0, 0.2)
    while s < d:
        L = per * (0.45 if kind == 'charge' else 0.55); tt = t_(L)
        ex = bp(noise(L), 160, 1200) * np.sin(np.pi * tt / L) ** (1.5 if kind == 'charge' else 0.8) * a
        ex += bp(noise(L), 1200, 3500) * np.sin(np.pi * tt / L) ** 3 * a * 0.15 * (1 + 0.6 * np.sin(2 * np.pi * 28 * tt))   # the nostril flutter
        add(x, ex, s)
        if kind != 'charge': add(x, bp(noise(L * 0.7), 300, 2000) * np.sin(np.pi * t_(L * 0.7) / (L * 0.7)) ** 1.2 * a * 0.4, s + L + 0.15)   # in
        s += per * rng.uniform(0.95, 1.05)
    return norm(fades(x[:int(d * SR)], 0.1, 0.3), 0.55)
def sniff24():  # the nose on the canvas: two big quick sniffs in through huge nostrils (sniffAt 0.36 s), the canvas ticking
    x = np.zeros(int(0.9 * SR))
    for s, a in ((0.0, 1.0), (0.2, 0.85)):
        L = 0.14; tt = t_(L); add(x, bp(noise(L), 500, 3200) * np.sin(np.pi * tt / L) ** 0.7 * a, s)
        add(x, bp(noise(L), 2500, 6000) * np.sin(np.pi * tt / L) ** 2 * a * 0.3, s)
    add(x, bp(noise(0.05), 800, 3000) * env(0.05, 0.002, 0.015) * 0.3, 0.33)
    return norm(space(x, 0.12), 0.6)
def snort24():  # SNORT: an explosive exhale through the nose with a wet flutter of the nostrils, a low grunt under it
    d = 0.7; t = t_(d); e = np.minimum(1, t / 0.015) * np.exp(-t / 0.18)
    x = bp(noise(d), 150, 2500) * e * (1 + 0.8 * np.sin(2 * np.pi * 32 * t)) + bp(noise(d), 2500, 6000) * e * 0.25
    x += _bleatv24(np.full(len(t), 70.0), d, (420, 850, 2100), 0.8, 4, 0.02) * e * 0.35
    return norm(space(x, 0.15), 0.85)
def yawn24(dur=1.5):  # 37: far up at the gate: a huge lazy yawn (the jaw opening: a low groaning bleat sliding down, the air out)
    d = max(0.6, dur); t = t_(d); u = t / d; f0 = 105 - 45 * u
    v = _bleatv24(f0, d, (520 + 300 * np.sin(np.pi * min(1, 1.0)), 1000, 2300), 0.5, 3.0, 0.03) * np.sin(np.pi * u) ** 0.7
    v += bp(noise(d), 200, 1500) * np.sin(np.pi * u) ** 1.2 * 0.4
    return norm(space(lp(v, 2200), 0.4, (110, 210, 330)), 0.5)
def lie24():  # ...and lies down: a heavy soft whump of a woolly body on the ground, a contented exhale
    x = np.zeros(int(1.6 * SR)); add(x, _thump(48, 0.7, 1.0), 0.0); add(x, bp(noise(0.4), 200, 1500) * env(0.4, 0.02, 0.12) * 0.5, 0.0)
    add(x, breath24('calm', 1.2) * 0.6, 0.35)
    return norm(space(lp(x, 2000), 0.35, (110, 210, 330)), 0.55)
def horn24():  # "Curled horns": the horns' keratin creaking as the head turns (a slow hard stick-slip, low)
    return norm(bcreak(0.6, 250, 900, (9, 14)) + bp(noise(0.6), 150, 600) * env(0.6, 0.05, 0.2) * 0.2, 0.45)
def scoop24(kind='hit'):  # the horn scoops Mrs. Dove from behind: a hollow keratin knock into the coat, the whoosh up, her bags' last rustle
    x = np.zeros(int(1.0 * SR)); add(x, _thump(90, 0.3, 0.8), 0.0); add(x, bp(noise(0.08), 300, 2500) * env(0.08, 0.001, 0.02) * 0.8, 0.0)
    add(x, fit(wav('cloth_2'), int(0.5 * SR)) * 0.8, 0.02); add(x, fit(pitch(wav('whoosh_1'), 1.1), int(0.6 * SR)) * 0.6, 0.08)
    if kind == 'memory': x = space(lp(x, 2200), 0.5, (150, 280, 450)) * 0.75
    return norm(x, 0.75)
def toss24():  # the toss: one back flip high over the Ram: a big rising + falling whoosh, the coat flapping
    x = np.zeros(int(1.6 * SR)); add(x, fit(pitch(wav('whoosh_1'), 0.8), int(1.2 * SR)) * 0.9, 0.0); add(x, fit(wav('cloth_0'), int(0.6 * SR)) * 0.5, 0.3)
    return norm(fades(x, 0.05, 0.3), 0.6)
def wool24():  # onto its woolly back: a deep soft whump (a body into thick wool), the wool blocks creaking
    x = np.zeros(int(0.8 * SR)); add(x, _thump(70, 0.4, 0.9), 0.0); add(x, lp(noise(0.3), 900) * env(0.3, 0.005, 0.08) * 0.8, 0.0)
    add(x, bcreak(0.3, 300, 1100, (12, 16)) * 0.3, 0.06)
    return norm(x, 0.6)
# ---- the door ----
def _steel24(d, base=82.0, dec=1.6):  # the huge round steel door struck (a 2.6 m disc: low inharmonic plate modes, slow decays, beating)
    fs = [base * m for m in (1.0, 1.59, 2.14, 2.30, 2.65, 3.16, 3.50, 4.16, 5.06, 6.12)]
    t = t_(d); x = np.zeros_like(t)
    for k, f in enumerate(fs):
        x += np.sin(2 * np.pi * f * t + k) * (1 + 0.25 * np.sin(2 * np.pi * (0.7 + 0.4 * k) * t)) * np.exp(-t / (dec / (1 + 0.35 * k))) / (1 + 0.45 * k)
    return x
def boom24(kind='hit'):
    # THE BOOM: the Ram's forehead into the round steel door: a huge metal GONG (the disc's low modes ringing for seconds), the impact
    # thud (sub + the harmonics a phone plays), the bolts rattling, the dent buckling (a short metal crunch). hit (1) / replay (7, a
    # little darker) / night (8, on screen: the empty plaza: more slap back) / wall (9: through the bank's stone wall, muffled) /
    # memory + nightmem (the flashes, 28: dark, a long echo, quieter)
    d = 4.5; x = np.zeros(int(d * SR))
    add(x, _steel24(d, rng.uniform(78, 86)) * 0.9, 0.0); add(x, _thump(48, 0.9, 1.6), 0.0)
    add(x, np.tanh(3 * _thump(60, 0.5, 1.0)) * 0.5, 0.0); add(x, bp(noise(0.05), 400, 5000) * env(0.05, 0.0005, 0.01) * 1.2, 0.0)
    add(x, _metal18(1.2, (1830, 2470, 3390, 4610), 0.25) * 0.18, 0.0)                     # the bolts
    for s in (0.05, 0.09, 0.16): add(x, bp(noise(0.03), 1500, 6000) * env(0.03, 0.0003, 0.006) * 0.35, s)   # the bolts rattling
    add(x, bp(noise(0.12), 600, 3000) * env(0.12, 0.002, 0.03) * 0.5, 0.01)              # the dent buckling
    if kind == 'hit': x = space(x, 0.3, (70, 140, 230))
    elif kind == 'replay': x = space(lp(x, 4000), 0.35, (80, 150, 250)) * 0.9
    elif kind == 'night': x = space(x, 0.5, (120, 230, 360))
    elif kind == 'wall': x = space(lp(x, 380), 0.3, (60, 120)) * 1.3
    else: x = space(lp(x, 2000), 0.6, (180, 330, 520)) * 0.65
    return norm(fades(x, 0.0, 0.6), 1.0 if kind == 'hit' else 0.8)
def dent24():  # the dents close up: the steel ticking as it cools / settles (three tiny metal ticks)
    x = np.zeros(int(1.2 * SR))
    for s in (0.1, 0.55, 0.9): add(x, ringb((2900, 4100), 0.15, 0.03) * rng.uniform(0.3, 0.6), s)
    return norm(x, 0.25)
def doorhum24(kind='presence', dur=2.0):  # the door's presence: a soft low steel resonance swelling (non-diegetic, faint); grow (34): swelling up
    d = max(0.4, dur); t = t_(d); u = t / d; x = _steel24(d, 82, 99) * 0.2 + lp(noise(d), 300) * 0.3
    e = np.sin(np.pi * np.minimum(1, u)) ** 1.2 if kind == 'presence' else u ** 1.8
    return norm(fades(x * e, 0.2, 0.15), 0.25)
def hinge24(kind='haul', dur=2.0):
    # the round door swinging on its huge hinge: haul (0: being dragged shut by hand: a low metal groan + the haulers' grunts),
    # swing (21-22: the wheel driving it: a slow grinding groan), strain (23: the steel pushing on Dad's arm: creaks, a held groan)
    d = max(0.4, dur); t = t_(d)
    r = 10 + 6 * slow(d, 0.6, 0, 1) if kind != 'strain' else 6 + 4 * slow(d, 1.2, 0, 1)
    pulses = np.diff(np.floor(np.cumsum(r / SR)), prepend=0) * (0.5 + 0.5 * rng.random(len(t)))
    x = bp(pulses, 120, 520, 2) * 3 + bp(pulses, 600, 1400, 2) * 0.6 + _steel24(d, 82, 0.6) * 0.04 * slow(d, 0.5, 0.3, 1)
    if kind == 'haul': h = fit(heave21('crowd', d), len(x)); x = x + rms_to(h + 1e-9 * noise(d)[:len(x)], -24) * 0.6
    return norm(fades(x, 0.15, 0.25), 0.5 if kind != 'strain' else 0.35)
def wheel24(dur=2.0):  # the big spoked wheel: a heavy ratchet pawl clicking (0.9 rad/s: a click every 0.15 rad), the hub grinding
    d = max(0.4, dur); x = np.zeros(int((d + 0.4) * SR)); s = 0.05
    while s < d: add(x, _sum24(_metal18(0.12, (1200, 1850, 2700), 0.02) * 0.6, bp(noise(0.01), 1500, 6000) * env(0.01, 0.0002, 0.002) * 0.4), s); s += 0.167
    x = x[:int(d * SR)] + bp(noise(d), 120, 600) * 0.06 * slow(d, 1.0, 0.4, 1)
    return norm(fades(space(x, 0.35, (50, 100, 170)), 0.05, 0.2), 0.45)
def gap24():  # 22: the door stops ON Dad's arm: a soft heavy thud (steel edge on a sleeve), a metal clunk as it halts, cloth
    x = np.zeros(int(0.9 * SR)); add(x, _thump(75, 0.35, 0.9), 0.0); add(x, _metal18(0.6, (320, 610, 980), 0.12) * 0.4, 0.0)
    add(x, fit(wav('cloth_0'), int(0.35 * SR)) * 0.6, 0.0)
    return norm(x, 0.7)
def wipe24(kind='wipe', dur=2.0, hz=0.8, ph=0.0):  # the rag in slow circles on the steel: a soft rubbing hiss + a small squeak once a circle
    d = max(0.3, dur); t = t_(d); a = 2 * np.pi * hz * (ph + t)
    x = bp(noise(d), 1500, 6000) * (0.35 + 0.25 * np.sin(a) ** 2) * 0.25
    for k in range(int(d * hz) + 2):
        s = (np.ceil((ph) * hz) + k - ph * hz) / hz   # one squeak per circle, at the same phase of the rig's circle
        if 0 <= s < d - 0.1: add(x, np.sin(2 * np.pi * np.cumsum((2100 + 400 * np.sin(np.pi * t_(0.09) / 0.09)) / SR)) * np.sin(np.pi * t_(0.09) / 0.09) * 0.25, s)
    x = x[:int(d * SR)]
    if kind == 'memory': x = space(lp(x, 3500), 0.5, (150, 280, 450)) * 0.8
    return norm(fades(x, 0.1, 0.15), 0.3)
def tinny24(kind='buds', dur=2.0):
    # the EARBUD LEAK (Mr. Platt, whenever he is on screen) / the HEADPHONE LEAK (Mia, 13-14): the user's own track as it leaks out of
    # a tiny speaker: band-passed (no bass), squashed, a little crackle. Diegetic and tiny: the gag is that he never hears the panic.
    d = max(0.3, dur); bg = _bg24(); n = int(d * SR); off = int(rng.uniform(0.1, 0.6) * len(bg))
    x = np.concatenate([bg[off:], bg])[:n] if len(bg) > n else fit(bg, n)
    lo, hi = (1400, 5200) if kind == 'buds' else (700, 4200)
    x = np.tanh(6 * bp(x, lo, hi, 3) / (np.sqrt(np.mean(bp(x, lo, hi, 3) ** 2)) + 1e-9) * 0.25)
    return norm(fades(x, 0.04, 0.06), 0.3)
def phones24():  # Mia pulls the headphones off: the plastic band clicks, a cushion rubs past her ear
    x = np.zeros(int(0.5 * SR)); add(x, bp(noise(0.02), 2000, 7000) * env(0.02, 0.0003, 0.004) * 0.8, 0.0)
    add(x, fit(wav('cloth_0'), int(0.3 * SR)) * 0.5, 0.03); add(x, ringb((2400, 3600), 0.08, 0.015) * 0.3, 0.2)
    return norm(x, 0.45)
def keys24():  # "the key": the big key ring jingling at his belt
    x = np.zeros(int(0.7 * SR))
    for s in np.sort(rng.uniform(0.0, 0.35, 7)): add(x, _metal18(0.25, (rng.uniform(3200, 4200), rng.uniform(5200, 6400), rng.uniform(7000, 8200)), 0.05) * rng.uniform(0.3, 0.8), s)
    return norm(x, 0.4)
def bang24():  # a palm on the library window: a dull slap on thick glass, the pane buzzing in its frame (heard from inside)
    x = np.zeros(int(0.45 * SR)); add(x, _thump(110, 0.2, 0.7), 0.0); add(x, bp(noise(0.03), 300, 2200) * env(0.03, 0.0005, 0.008) * 0.8, 0.0)
    add(x, ringb((1250, 2380, 3510), 0.3, 0.06) * 0.15, 0.0); add(x, bp(noise(0.2), 900, 2500) * env(0.2, 0.002, 0.05) * 0.12 * (1 + np.sin(2 * np.pi * 70 * t_(0.2))), 0.01)
    return norm(x, 0.6)
def jolt24():  # 15 THE GROUND JUMPS: one deep jolt under the floor, the shelves and the window rattling, the lamp swinging
    x = np.zeros(int(1.8 * SR)); add(x, np.tanh(2 * _thump(38, 1.2, 1.6)), 0.0); add(x, lp(noise(1.2), 160) * env(1.2, 0.01, 0.35) * 1.0, 0.0)
    for s in np.sort(rng.uniform(0.03, 0.7, 14)): add(x, bp(noise(0.02), 1200, 5000) * env(0.02, 0.0003, 0.005) * rng.uniform(0.2, 0.6), s)
    return norm(x, 0.9)
def books24():  # the books falling off the shelves: hardbacks slapping the wooden floor, pages fluttering (libBooks24: one every ~0.06 s)
    x = np.zeros(int(1.8 * SR))
    for k, s in enumerate(np.sort(0.35 + np.arange(12) * 0.06 + rng.uniform(0, 0.12, 12))):
        add(x, _sum24(_thump(rng.uniform(120, 180), 0.18, 0.5), bp(noise(0.04), 400, 3000) * env(0.04, 0.0005, 0.01) * 0.7) * rng.uniform(0.4, 1.0), s)
        if k % 3 == 0: add(x, page() * 0.3, s - 0.12)
    return norm(space(x, 0.25, (25, 45, 70)), 0.6)
def gate24():
    # 15 THE MOUNTAIN GATE BURSTS: a huge wooden crack (the bar snapping), planks splintering, the two doors slamming back on their hinges
    # against the stone wall, a dust whoosh rolling out
    x = np.zeros(int(3.0 * SR)); add(x, np.tanh(2.5 * _thump(44, 1.0, 1.6)), 0.0)
    add(x, bp(noise(0.08), 300, 6000) * env(0.08, 0.0005, 0.02) * 1.4, 0.0)
    for s in np.sort(rng.uniform(0.0, 0.5, 16)): add(x, bp(noise(0.05), 600, 5000) * env(0.05, 0.0005, 0.012) * rng.uniform(0.3, 0.9), s)   # splinters
    for s in (0.28, 0.36): add(x, _sum24(knock(1.0) * 1.2, _thump(70, 0.4, 0.8)), s)                    # the doors hitting the wall
    add(x, lp(noise(2.0), 900) * np.minimum(1, t_(2.0) / 0.1) * np.exp(-t_(2.0) / 0.7) * 0.5, 0.05)   # the dust
    return norm(space(x, 0.35, (80, 160, 260)), 1.0)
def bar24():  # the gate's bar lands on the cobbles far up the street: a heavy wooden clatter, a bounce, rolling
    x = np.zeros(int(1.2 * SR))
    for s, a in ((0.0, 1.0), (0.17, 0.5), (0.29, 0.3)): add(x, _sum24(knock(1.0) * a, _thump(90, 0.25, 0.6 * a)), s)
    return norm(space(lp(x, 3000), 0.4, (90, 170, 270)), 0.45)
def trip24():  # 20 Mia trips: a sneaker scuffing the cobbles, her knees + hands down, the cloth
    x = np.zeros(int(0.8 * SR)); add(x, bp(noise(0.15), 800, 5000) * env(0.15, 0.005, 0.05) * 0.8, 0.0)
    add(x, _thump(120, 0.25, 0.6), 0.16); add(x, _thump(140, 0.2, 0.4), 0.22); add(x, fit(wav('cloth_2'), int(0.4 * SR)) * 0.6, 0.12)
    return norm(x, 0.6)
def flap24():  # the red book flying: its pages flapping in the air
    return norm(fades(_sum24(page() * 1.0, bp(noise(0.5), 800, 4000) * (0.5 + 0.5 * np.sin(2 * np.pi * 14 * t_(0.5))) * env(0.5, 0.02, 0.2) * 0.3), 0.01, 0.1), 0.4)
def booktap24():  # ...landing flat on the cobbles: a hardback slap
    x = _sum24(_thump(150, 0.2, 0.6), bp(noise(0.04), 500, 3500) * env(0.04, 0.0005, 0.01) * 0.8)
    return norm(x, 0.45)
def squeak24(dur=1.2):  # GAG: "breathing like a squeaky toy": a rubber squeak on each pant (in and out, ~2.4 per s)
    d = max(0.3, dur); x = np.zeros(int((d + 0.3) * SR)); s = 0.0; k = 0
    while s < d:
        L = 0.11; tt = t_(L); f = (1650 if k % 2 else 1900) * (1 + 0.25 * np.sin(np.pi * tt / L))
        add(x, np.tanh(2.5 * np.sin(2 * np.pi * np.cumsum(f / SR))) * np.sin(np.pi * tt / L) ** 0.8 * 0.6 + bp(noise(L), 1500, 4000) * np.sin(np.pi * tt / L) * 0.15, s)
        s += 0.21 if k % 2 == 0 else 0.25; k += 1
    return norm(lp(x[:int(d * SR)], 6000), 0.35)
def shadow24(dur=1.3):  # 25 "Its shadow swallows us": a dark low swell sweeping over (non-diegetic), the light going
    d = max(0.4, dur); t = t_(d); u = t / d
    x = lp(noise(d), 400) * u ** 1.5 * 0.8 + np.sin(2 * np.pi * np.cumsum((40 + 12 * u) / SR)) * np.sin(np.pi * u) * 0.5
    return norm(fades(x, 0.1, 0.3), 0.5)
def drone24(dur=8.0):  # THE REVEAL (26-29): a low dark drone: two sub tones beating slowly, a cold airy hiss, swelling a little (sound design)
    d = max(1.0, dur); t = t_(d); u = t / d
    x = np.sin(2 * np.pi * 55 * t) * 0.6 + np.sin(2 * np.pi * 55.7 * t) * 0.5 + np.tanh(2 * np.sin(2 * np.pi * 82.4 * t)) * 0.18
    x += bp(noise(d), 1800, 5000) * 0.05 * (0.6 + 0.4 * np.sin(2 * np.pi * 0.2 * t))
    x *= np.minimum(1, t / 0.8) * (0.8 + 0.25 * u)
    return norm(fades(x, 0.4, 0.5), 0.5)
def glint24(kind='hi'):  # a glint in the steel: a tiny cold shimmer (the first shine of the door)
    x = sparkle() if kind == 'hi' else lp(sparkle(), 3500)
    return norm(x, 0.35)
def line24():  # 29 the charge line drawn on the top-down: a thin rising tone "zing" (non-diegetic, very soft)
    d = 0.7; t = t_(d); x = np.sin(2 * np.pi * np.cumsum((900 + 900 * t / d) / SR)) * np.sin(np.pi * t / d) ** 2
    return norm(x, 0.2)
def flash24(): return flash22()                   # a flash cut: a quick tape flick
def whip24():  # a count whip (12, 18, 23): a fast air swish past a shop front
    return norm(fades(_cl(pitch(norm(wav('whoosh_2'), 0.6), 1.4), int(0.25 * SR)), 0.01, 0.05), 0.4)
def truck24(kind='crunch'):
    # crunch (28 flash): the shiny truck crushed: sheet metal crumpling, glass popping, a cone of plastic snapping; creak (10): the
    # crushed truck's bent panel creaking in the wind
    if kind == 'creak': return norm(_sum24(bcreak(0.7, 500, 1800, (8, 12)) * 0.6, _metal18(0.6, (700, 1130, 1660), 0.1) * 0.1), 0.25)
    x = np.zeros(int(1.6 * SR)); add(x, _thump(55, 0.6, 1.2), 0.0)
    for s in np.sort(rng.uniform(0.0, 0.45, 18)): add(x, _metal18(0.25, (rng.uniform(400, 900), rng.uniform(1200, 2200), rng.uniform(2600, 4200)), 0.04) * rng.uniform(0.2, 0.8), s)
    add(x, bp(noise(0.5), 600, 6000) * env(0.5, 0.002, 0.15) * 0.8, 0.0); add(x, glass17('smash') * 0.3, 0.05)
    return norm(space(lp(x, 3000), 0.5, (150, 280, 450)), 0.8)
def jingle24():  # 11 GAG: the crushed truck's chime: three notes of an ice-cream tune, warped down and dying (one dented speaker)
    x = np.zeros(int(1.4 * SR))
    for k, (f, s) in enumerate(((1046, 0.0), (1318, 0.18), (880, 0.36))):
        d = 0.4; t = t_(d); w = f * (1 - 0.08 * k - 0.05 * t / d)
        add(x, (np.sin(2 * np.pi * np.cumsum(w / SR)) + 0.3 * np.sin(2 * np.pi * np.cumsum(2.01 * w / SR))) * np.exp(-t / 0.15) * (1 - 0.25 * k), s)
    x = bp(np.tanh(2 * x), 500, 4000)
    return norm(x, 0.25)
def huff24():  # Mia's huff: a short annoyed breath out through the nose
    d = 0.3; return norm(bp(noise(d), 400, 3000) * env(d, 0.01, 0.08), 0.25)
def cape24(dur=1.2):  # GAG: the rigid barber cape rattling as he runs (a stiff nylon panel flapping, fast)
    d = max(0.3, dur); t = t_(d); x = bp(noise(d), 700, 4000) * (0.4 + 0.6 * np.maximum(0, np.sin(2 * np.pi * 6.0 * t)) ** 3)
    return norm(fades(x, 0.05, 0.2), 0.3)
def clipper24():  # ...an electric clipper's buzz, cut off mid-buzz (comic)
    d = 0.5; t = t_(d); x = np.tanh(3 * np.sin(2 * np.pi * 120 * t)) * 0.5 + bp(noise(d), 2000, 6000) * 0.2 * (1 + np.sin(2 * np.pi * 120 * t))
    x *= np.minimum(1, t / 0.02); x[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
    return norm(lp(x, 5000), 0.3)
def jump24():  # 3 Daniel jumps off the bank steps: a sneaker squeak + the landing on the cobbles
    x = np.zeros(int(0.7 * SR)); add(x, np.sin(2 * np.pi * np.cumsum((2400 + 600 * t_(0.06) / 0.06) / SR)) * np.sin(np.pi * t_(0.06) / 0.06) * 0.25, 0.0)
    add(x, swish() * 0.5, 0.02); add(x, STEPS['stone'][0] * 0.9, 0.42); add(x, STEPS['stone'][1] * 0.6, 0.5)
    return norm(x, 0.55)
def pebbles24(dur=1.5): return norm(_pebbles24(max(0.3, dur), 18, 0.8 * dur) + 1e-9 * noise(max(0.3, dur)), 0.4)
def rumble24(kind='mtn', dur=2.0):  # the mountain rumbling (2), swelling to the gate (15), the ground shaking under the run (19 near)
    d = max(0.4, dur); u = t_(d) / d
    x = _mtn24(d, 1.0) * (0.5 + 0.5 * u if kind != 'near' else 1.0) + _pebbles24(d, 10 if kind == 'near' else 5) * 0.4
    return norm(fades(x, 0.3, 0.3), 0.6)
def bags24():  # a paper grocery bag hitting the plaza: a papery thump, a can, oranges rolling away
    x = np.zeros(int(1.4 * SR)); add(x, _sum24(_thump(130, 0.2, 0.6), bp(noise(0.15), 700, 5000) * env(0.15, 0.002, 0.04) * 0.8), 0.0)
    add(x, _metal18(0.3, (900, 1500, 2300), 0.05) * 0.2, 0.03)
    for s in np.sort(rng.uniform(0.1, 0.9, 5)): add(x, _thump(rng.uniform(200, 260), 0.1, 0.25), s)
    return norm(x, 0.45)
def crowd24(kind='inside', dur=3.0):  # 0: shouts from inside the bank as the door is hauled ("hurry!" as vowels: a crowd, not words)
    d = max(0.4, dur); return norm(fades(space(lp(_shouts24(d) + 1e-9 * noise(d), 2600), 0.4, (50, 100, 170)), 0.1, 0.3), 0.3)
def riser24(dur=5.0):  # 30-31: THE BIG RISE into the THWUMP: air + a low swell sweeping up, the heartbeat-like pulse under it, cut dead
    d = max(0.5, dur); t = t_(d); u = t / d; x = np.zeros_like(t)
    for lo in (200, 500, 1200, 2800): x += bp(noise(d), lo, lo * 2.0) * u ** (2.2 + lo / 1500)
    x += np.tanh(2 * np.sin(np.cumsum(2 * np.pi * (40 + 70 * u ** 2) / SR))) * u ** 2.5 * 0.6
    x[-int(0.006 * SR):] *= np.linspace(1, 0, int(0.006 * SR))
    return norm(x, 0.6)
def boxes24():  # Mia tumbles onto the flat cardboard box pile: a soft papery crumple, the boxes sliding
    x = np.zeros(int(1.0 * SR)); add(x, _thump(90, 0.3, 0.6), 0.0); add(x, bp(noise(0.4), 500, 4500) * env(0.4, 0.005, 0.1) * 0.9, 0.0)
    for s in np.sort(rng.uniform(0.05, 0.4, 6)): add(x, bp(noise(0.05), 800, 4000) * env(0.05, 0.001, 0.015) * 0.4, s)
    return norm(x, 0.55)
def latch24():  # "yank": the rope latch lets go: a rope creak, a hard wooden clack, the frame starting to swing (hinge creak)
    x = np.zeros(int(0.9 * SR)); add(x, bcreak(0.25, 400, 1500, (14, 18)) * 0.6, 0.0); add(x, knock(1.0) * 0.8, 0.2)
    add(x, bcreak(0.5, 250, 900, (8, 12)) * 0.4, 0.3)
    return norm(x, 0.5)
def awning24(kind='thwump', dur=0.4):
    # fall: the rigid striped panel swinging down (a rising air whoosh + the hinge squeal, 0.4 s); THWUMP: flat over the whole door: a
    # huge heavy canvas-and-frame WHUMP (low, wide), the frame's wooden knock, a little rattle as it settles (awningDrop24's bounce)
    if kind == 'fall':
        d = max(0.2, dur); t = t_(d); x = bp(noise(d), 300, 2500) * (t / d) ** 2 + bcreak(d, 600, 1800, (16, 24)) * 0.3
        return norm(fades(x, 0.02, 0.0), 0.4)
    x = np.zeros(int(1.6 * SR)); add(x, np.tanh(2.5 * _thump(52, 0.8, 1.6)), 0.0); add(x, lp(noise(0.25), 1400) * env(0.25, 0.001, 0.06) * 1.4, 0.0)
    add(x, _sum24(knock(1.0) * 0.7, _steel24(1.0, 82, 0.25) * 0.12), 0.005)
    for s, a in ((0.42, 0.25), (0.6, 0.12)): add(x, knock(1.0) * a, s)
    return norm(space(x, 0.25, (60, 120, 190)), 1.0)
def skid24(dur=1.0):  # 33 THE SKID: four boulder hooves sliding on the cobbles: a long gritty scrape, stones chattering, slowing to a stop
    d = max(0.3, dur); t = t_(d); u = t / d
    x = bp(noise(d), 300, 3500) * (1 - u) ** 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * (30 - 18 * u) * t)) + lp(noise(d), 200) * (1 - u) * 0.8
    x += _grit(d, 80, 1500, 6000, d * 0.6) * 0.6
    x = np.concatenate([x, np.zeros(int(0.5 * SR))]); add(x, _thump(50, 0.5, 0.9), d - 0.05)      # the stop
    return norm(fades(space(x, 0.2), 0.02, 0.2), 0.9)
def canvas24():  # the nose ON the canvas: a soft heavy press, the panel's frame creaking
    x = np.zeros(int(0.7 * SR)); add(x, lp(noise(0.2), 900) * env(0.2, 0.01, 0.06) * 0.8, 0.0); add(x, bcreak(0.4, 300, 1100, (10, 14)) * 0.3, 0.05)
    return norm(x, 0.35)
def munch24():  # 35: a banana bite: soft mushy chew, a peel rustle
    x = np.zeros(int(0.6 * SR)); add(x, bp(noise(0.08), 300, 2500) * env(0.08, 0.005, 0.03) * 0.6, 0.0)
    for s in (0.15, 0.3, 0.45): add(x, lp(noise(0.06), 1200) * env(0.06, 0.005, 0.02) * 0.5, s)
    return norm(x, 0.3)
def roller24(dur=3.0, hz=0.55, ph=0.0):  # 36: the paint roller on the steel: a sticky wet "shhk" per stroke, the roller's squeak
    d = max(0.3, dur); t = t_(d); a = 2 * np.pi * hz * (ph + t); sp_ = np.abs(np.cos(a))   # stroke speed (paint24: contact along e2 * sin)
    x = bp(noise(d), 700, 5000) * sp_ * 0.5 * (1 + 0.5 * (rng.random(len(t)) < 0.002)) + lp(noise(d), 900) * sp_ * 0.25
    return norm(fades(x, 0.1, 0.15), 0.3)
def sign24():  # 37: the wooden town sign creaking on its post in the evening wind
    return norm(bcreak(0.9, 300, 1200, (6, 9)) * 0.7, 0.25)
GAIN.update({'look24': 0.0, 'hoof24': 0.7, 'gallop24': 0.4, 'bleat24': 0.75, 'breath24': 0.35, 'sniff24': 0.55, 'snort24': 0.7, 'yawn24': 0.5,
             'lie24': 0.45, 'horn24': 0.35, 'scoop24': 0.6, 'toss24': 0.45, 'wool24': 0.5, 'boom24': 1.0, 'dent24': 0.3, 'doorhum24': 0.3,
             'hinge24': 0.45, 'wheel24': 0.45, 'gap24': 0.6, 'wipe24': 0.4, 'tinny24': 0.1, 'phones24': 0.4, 'keys24': 0.4, 'bang24': 0.5,
             'jolt24': 0.8, 'books24': 0.55, 'gate24': 0.95, 'bar24': 0.4, 'trip24': 0.55, 'flap24': 0.35, 'booktap24': 0.4, 'squeak24': 0.35,
             'shadow24': 0.4, 'drone24': 0.45, 'glint24': 0.35, 'line24': 0.25, 'flash24': 0.4, 'whip24': 0.35, 'truck24': 0.6, 'jingle24': 0.3,
             'huff24': 0.3, 'cape24': 0.35, 'clipper24': 0.3, 'jump24': 0.5, 'pebbles24': 0.35, 'rumble24': 0.35, 'bags24': 0.5, 'crowd24': 0.35,
             'riser24': 0.5, 'boxes24': 0.5, 'latch24': 0.5, 'awning24': 0.95, 'skid24': 0.8, 'canvas24': 0.4, 'munch24': 0.4, 'roller24': 0.4,
             'sign24': 0.3, 'heart24': 0.4, 'spark23': 0.45, 'gasp1': 0.32, 'swish': 0.4, 'zoom': 0.35})
ONE.update({'look24': _look24, 'hoof24': lambda e: hoof24(e.get('kind', 'near')),
            'gallop24': lambda e: gallop24(e.get('dur', 2.0), e.get('g0', 0.5), e.get('g1', 0.6), e.get('kind', 'far')),
            'bleat24': lambda e: bleat24(e.get('kind', 'roar'), e.get('dur', 1.3)), 'breath24': lambda e: breath24(e.get('kind', 'charge'), e.get('dur', 2.0)),
            'sniff24': lambda e: sniff24(), 'snort24': lambda e: snort24(), 'yawn24': lambda e: yawn24(e.get('dur', 1.5)), 'lie24': lambda e: lie24(),
            'horn24': lambda e: horn24(), 'scoop24': lambda e: scoop24(e.get('kind', 'hit')), 'toss24': lambda e: toss24(), 'wool24': lambda e: wool24(),
            'boom24': lambda e: boom24(e.get('kind', 'hit')), 'dent24': lambda e: dent24(), 'doorhum24': lambda e: doorhum24(e.get('kind', 'presence'), e.get('dur', 2.0)),
            'hinge24': lambda e: hinge24(e.get('kind', 'haul'), e.get('dur', 2.0)), 'wheel24': lambda e: wheel24(e.get('dur', 2.0)), 'gap24': lambda e: gap24(),
            'wipe24': lambda e: wipe24(e.get('kind', 'wipe'), e.get('dur', 2.0), e.get('hz', 0.8), e.get('ph', 0.0)),
            'tinny24': lambda e: tinny24(e.get('kind', 'buds'), e.get('dur', 2.0)), 'phones24': lambda e: phones24(), 'keys24': lambda e: keys24(),
            'bang24': lambda e: bang24(), 'jolt24': lambda e: jolt24(), 'books24': lambda e: books24(), 'gate24': lambda e: gate24(), 'bar24': lambda e: bar24(),
            'trip24': lambda e: trip24(), 'flap24': lambda e: flap24(), 'booktap24': lambda e: booktap24(), 'squeak24': lambda e: squeak24(e.get('dur', 1.2)),
            'shadow24': lambda e: shadow24(e.get('dur', 1.3)), 'drone24': lambda e: drone24(e.get('dur', 8.0)), 'glint24': lambda e: glint24(e.get('kind', 'hi')),
            'line24': lambda e: line24(), 'flash24': lambda e: flash24(), 'whip24': lambda e: whip24(), 'truck24': lambda e: truck24(e.get('kind', 'crunch')),
            'jingle24': lambda e: jingle24(), 'huff24': lambda e: huff24(), 'cape24': lambda e: cape24(e.get('dur', 1.2)), 'clipper24': lambda e: clipper24(),
            'jump24': lambda e: jump24(), 'pebbles24': lambda e: pebbles24(e.get('dur', 1.5)), 'rumble24': lambda e: rumble24(e.get('kind', 'mtn'), e.get('dur', 2.0)),
            'bags24': lambda e: bags24(), 'crowd24': lambda e: crowd24(e.get('kind', 'inside'), e.get('dur', 3.0)), 'riser24': lambda e: riser24(e.get('dur', 5.0)),
            'boxes24': lambda e: boxes24(), 'latch24': lambda e: latch24(), 'awning24': lambda e: awning24(e.get('kind', 'thwump'), e.get('dur', 0.4)),
            'skid24': lambda e: skid24(e.get('dur', 1.0)), 'canvas24': lambda e: canvas24(), 'munch24': lambda e: munch24(),
            'roller24': lambda e: roller24(e.get('dur', 3.0), e.get('hz', 0.55), e.get('ph', 0.0)), 'sign24': lambda e: sign24(),
            'heart24': lambda e: heart23(e.get('dur', 6.0), e.get('per0', 0.8), e.get('per1', 0.42)),
            'amb': lambda e: s24_amb(e['kind'], e.get('dur', 2.0))})
def s24_finish(n, music, bed, fx, hits, voice, v_rms, vk):
    # (called by the mix below) #24: the user's track gated to the music windows (levels: open / hit / tense / warm 1.0, soft -6 dB,
    # low -9 dB; fade-ins: open / hit 6 ms, tense 0.3 s, warm 1.5 s, soft / low 0.3 s; a window that starts where the last one ended
    # glides between the two levels in 0.3 s, no dip; drops 15 ms before their hits) and the pure silences (everything but the voice)
    T = LOOK24; X = np.zeros(n)
    if 'mus' not in T: return music, bed, fx, hits, voice, X
    LV = {'soft': 10 ** (-6 / 20), 'low': 10 ** (-9 / 20)}; FI = {'warm': 1.5, 'hit': 0.006, 'open': 0.006}
    pts = []; prev = None
    for a, b, k in sorted(T['mus']):
        lv = LV.get(k, 1.0); fi = 0.006 if a < 0.05 else FI.get(k, 0.3)
        if prev is not None and a - prev[1] < 0.06:   # contiguous: glide prev level -> this level over 0.3 s (replace prev's fade-out)
            pts.pop(); pts.pop(); pts += [(a - 0.15, prev[2]), (a + 0.15, lv)]
        else: pts += [(a, 0.0), (a + fi, lv)]
        pts += [(b - 0.015, lv), (b, 0.0)]; prev = (a, b, lv)
    xs = np.array([p[0] for p in pts]); ys = np.array([p[1] for p in pts]); o = np.argsort(xs, kind='stable')
    g = np.interp(np.arange(n) / SR, xs[o], ys[o], left=0.0, right=0.0)
    music = music * g
    pure = [w for w in T.get('sw', []) if w[2] == 'pure']; pg = _gate18(n, pure, 0.004)
    music = music * pg; bed = bed * pg; fx = fx * pg; hits = hits * pg   # the voice is never gated (the windows hold no word)
    tail = np.clip((TOTAL - np.arange(n) / SR) / 1.2, 0, 1) ** 1.5       # the end (TOTAL, the film): the track + the world fade over its last 1.2 s (the last word ends 1.6 s before)
    music = music * tail; bed = bed * tail; fx = fx * tail; hits = hits * tail
    on = sum(min(b, n / SR) - a for a, b, k in T['mus'])
    print(f's24: user track gated: {len(T["mus"])} windows ({on:.1f} s of {n / SR:.1f}), pure silences '
          f'{[(round(w[0], 2), round(w[1] - w[0], 2)) for w in pure]}')
    return music, bed, fx, hits, voice, X
# the engine's cut thump (cut_hit + its cut_air lead-in) is dropped where a big diegetic hit lands on the cut (cues.js cutmute17:
# the THUMPs, the SMASH, the CRASH, the SLAM): the hit IS the cut's weight, two would blur it
_mutes = [(e['t'], e.get('w', 0.15)) for e in ev['events'] if e['id'] == 'cutmute17']
_n0 = len(ev['events'])
ev['events'] = [e for e in ev['events'] if not (e['id'] in ('cut_hit', 'cut_air') and any(abs(e['t'] + (0.13 if e['id'] == 'cut_air' else 0) - t) < w for t, w in _mutes))]
if _mutes: print(f's17: {_n0 - len(ev["events"])} cut sounds dropped under {len(_mutes)} big hits')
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
    bg = _close_gaps(bg)                                                # s15: the track's own 0.4 s dead hole at 50.2 s (a hole in every loop)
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
music *= music_env(len(music))                                         # s15: the few music moves (cues.js music_gate)
hits *= v_rms
music, bed, fx, hits, voice, X18 = s18_finish(N, music, bed, fx, hits, voice, v_rms)   # s18: the jingle, the hard silences, the truck beds
music, bed, fx, hits, voice, X19 = s19_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s19: the procedural music, the scrape beds, the silences, the end scrape
music, bed, fx, hits, voice, X20 = s20_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s20: the procedural music20, the silences, the black
music, bed, fx, hits, voice, X21 = s21_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s21: the user's track gated, the rise, the BONK silence, the voice layers
music, bed, fx, hits, voice, X22 = s22_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s22: the user's track gated, the pure silence
music, bed, fx, hits, voice, X23 = s23_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s23: the user's track gated, the pure silences
music, bed, fx, hits, voice, X24 = s24_finish(N, music, bed, fx, hits, voice, v_rms, vk)   # s24: the user's track gated, the pure silences
mix = voice * 1.0 + fx * 0.75 * (1 - 0.5 * vk) + bed * 0.75 * 0.5 * (1 - 0.4 * vk) + music + hits + X18 + X19 + X20 + X21 + X22 + X23 + X24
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
    for k, x in (('fx', fx), ('bed', bed), ('music', music), ('voice', voice), ('hits', hits), ('x18', X18), ('x19', X19), ('x20', X20), ('x21', X21), ('x22', X22), ('x23', X23), ('x24', X24)): _sf.write(f'{os.environ["STEMS"]}/{k}.wav', x[:end].astype(np.float32), SR)
print('mix ok', round(TOTAL, 2), 's')
