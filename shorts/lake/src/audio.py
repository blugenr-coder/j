# Sound design + music, all synthesized in code, then mixed with the narration.
# Reads build/events.json (cues exported by the three.js timeline) and build/voice.wav.
# Writes build/mix.wav
import json, subprocess
import numpy as np
from scipy.signal import butter, sosfilt

SR = 44100
rng = np.random.default_rng(5)
ev = json.load(open('build/events.json'))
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

def bell(f=196, d=5.0, partials=(0.5, 1, 1.183, 1.506, 2.0, 2.514, 2.662, 3.011)):
    t = t_(d); x = np.zeros_like(t)
    for i, p in enumerate(partials):
        x += np.sin(2 * np.pi * f * p * t + i) * np.exp(-t / (d * 0.5 / (1 + i * 0.35))) / (1 + i * 0.4)
    return norm(x * np.minimum(1, t / 0.003))

def wav(name):  # real recorded effects (Kenney CC0 / BigSoundBank, see sfx/LICENSES.md)
    a = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'sfx/{name}.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(a, np.int16).astype(np.float64) / 32768
SFX = {}
SFX['bell'] = bell(196, 6) * 0.9
def fit(x, n): return np.pad(x, (0, max(0, n - len(x))))[:n]
SFX['handbell'] = sum(fit(np.pad(bell(1046, 0.7, (1, 2.01, 2.76, 3.9)), (int(i * 0.11 * SR), 0)), int(1.6 * SR)) * (0.8 - i * 0.05) for i in range(9))
SFX['handbell'] = norm(SFX['handbell'], 0.7)
SFX['curtain_synth'] = norm(bp(noise(0.7), 1500, 6000) * np.sin(np.linspace(0, np.pi, int(0.7 * SR))) ** 2, 0.35)
def click(): return norm(hp(noise(0.03), 2000) * env(0.03, 0.0005, 0.006), 0.6)
SFX['lock'] = np.concatenate([click(), np.zeros(int(0.09 * SR)), click() * 0.8])
def knock(gain=1.0, f=110):
    t = t_(0.25)
    body = np.sin(2 * np.pi * f * t * (1 + 0.4 * np.exp(-t / 0.01))) * np.exp(-t / 0.05)
    snap = bp(noise(0.25), 400, 3000) * np.exp(-t / 0.012)
    return norm(body + snap * 0.6, 0.95 * gain)
KN = [norm(wav(f'wood_knock_{i}'), 0.95) for i in range(4)]
SFX['knock'] = KN[0]; SFX['knock_in'] = norm(KN[2], 1.0)
def sting(d=2.2):
    t = t_(d); x = np.zeros_like(t)
    for f in (110, 116.5, 164.8, 233, 246.9, 698, 740):  # clustered, dissonant
        ph = np.cumsum(2 * np.pi * f * (1 + 0.003 * np.sin(2 * np.pi * 5 * t)) / SR)
        x += (2 * ((ph / (2 * np.pi)) % 1) - 1) / 7  # saw
    x = lp(x, 3500) * env(d, 0.01, 0.7)
    screech = np.sin(2 * np.pi * (1800 + 900 * t) * t) * env(d, 0.02, 0.4) * 0.15
    return norm(x + screech + bp(noise(d), 200, 2000) * env(d, 0.002, 0.08) * 0.5, 0.9)
SFX['sting'] = sting()
def boom(d=2.5):
    t = t_(d); f = 55 * np.exp(-t / 1.2) + 28
    return norm(np.sin(np.cumsum(2 * np.pi * f / SR)) * env(d, 0.004, 0.9) + lp(noise(d), 200) * env(d, 0.002, 0.3) * 0.6, 0.95)
SFX['boom'] = boom()
SFX['curtain'] = norm(wav('cloth_0'), 0.6)
SFX['whoosh_synth'] = norm(np.concatenate([bp(noise(0.9), 300, 3000)]) * np.sin(np.linspace(0, np.pi, int(0.9 * SR))) ** 3, 0.5)
SFX['whoosh'] = norm(wav('whoosh_1'), 0.6)
SFX['whisper'] = norm(bp(noise(1.4), 2500, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 3.3 * t_(1.4))) * np.sin(np.linspace(0, np.pi, int(1.4 * SR))), 0.25)
def splash(d=1.6):
    t = t_(d); x = bp(noise(d), 300, 5000) * env(d, 0.003, 0.25)
    for i in range(14):
        s = int(rng.uniform(0.05, 1.2) * SR); bt = t_(0.06); f0 = rng.uniform(500, 1400)
        b = np.sin(2 * np.pi * f0 * bt * (1 + 3 * bt)) * np.exp(-bt / 0.02) * 0.25
        x[s:s + len(b)] += b[:len(x) - s]
    return norm(x, 0.8)
SFX['splash'] = splash()
def cheer(d=3.0):
    x = np.zeros(int(d * SR))
    for i in range(30):
        f = rng.uniform(250, 700); dd = rng.uniform(0.4, 1.2); t = t_(dd); s = int(rng.uniform(0, d - dd) * SR)
        v = np.sin(2 * np.pi * f * t * (1 + 0.15 * t)) * np.sin(np.pi * t / dd) * 0.08
        x[s:s + len(v)] += v
    x += bp(noise(d), 300, 3000) * 0.15
    return norm(x * np.sin(np.linspace(0, np.pi, len(x))) ** 0.5, 0.45)
SFX['cheer'] = cheer()
SFX['rumble'] = norm(lp(noise(4), 120, 4) * np.sin(np.linspace(0, np.pi, 4 * SR)), 0.7)
def drip():
    x = np.zeros(int(2.5 * SR))
    for s in (0.1, 0.7, 1.15, 1.9):
        t = t_(0.08); d = np.sin(2 * np.pi * (900 + 2500 * t) * t) * np.exp(-t / 0.02)
        i = int(s * SR); x[i:i + len(d)] += d
    return norm(x, 0.4)
SFX['drip'] = drip()
def drone(d):
    t = t_(d); x = sum(np.sin(2 * np.pi * f * t + i) for i, f in enumerate((55, 55.6, 82.4, 116.5))) / 4
    return norm(x * np.minimum(1, t / 1.5) * np.minimum(1, (d - t) / 1.0), 0.5)
SFX['drone'] = drone(6)
def birds(d):
    x = np.zeros(int(d * SR))
    for i in range(int(d * 2.2)):
        s = int(rng.uniform(0, d - 0.3) * SR); f0 = rng.uniform(2500, 4200)
        for k in range(rng.integers(2, 5)):
            t = t_(0.07); c = np.sin(2 * np.pi * (f0 + 1500 * np.sin(np.pi * t / 0.07)) * t) * np.sin(np.pi * t / 0.07) * 0.12
            j = s + int(k * 0.09 * SR); x[j:j + len(c)] += c[:max(0, len(x) - j)]
    return x
def bells(d):
    x = np.zeros(int(d * SR) + 6 * SR)
    for i, s in enumerate(np.arange(0, d, 0.55)):
        b = bell([196, 233, 175, 262, 147][i % 5], 4) * (0.5 + 0.3 * rng.random()); j = int(s * SR); x[j:j + len(b)] += b[:len(x) - j]
    return norm(x, 0.8)
def loop(x, d):
    n = int(d * SR); r = np.tile(x, n // len(x) + 1)[:n]; f = int(0.5 * SR); r[:f] *= np.linspace(0, 1, f); r[-f:] *= np.linspace(1, 0, f); return r
def night_amb(d): return norm(loop(wav('amb_night'), d), 0.35)
def birds_synth(d):
    x = loop(wav('amb_suburb'), d) * 0.5; b = [wav(f'bird_{i}') for i in range(3)]
    for k, s in enumerate(np.arange(0.2, d - 1, 1.3)):
        c = b[k % 3]; j = int(s * SR); x[j:j + len(c)] += c[:len(x) - j] * 0.6
    return norm(x, 0.5)
def night_amb_synth(d):
    wind = lp(noise(d), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.07 * t_(d)))
    cr = np.zeros(int(d * SR))
    for s in np.arange(0, d, 0.9):
        t = t_(0.25); c = np.sin(2 * np.pi * 4700 * t) * (np.sin(2 * np.pi * 30 * t) > 0) * np.sin(np.pi * t / 0.25)
        j = int((s + rng.uniform(0, 0.3)) * SR); cr[j:j + len(c)] += c[:max(0, len(cr) - j)] * 0.04
    return norm(wind, 0.12) + cr

GAIN = {'bell': 0.55, 'bells': 0.5, 'handbell': 0.45, 'curtain': 0.5, 'lock': 0.5, 'knock': 0.95, 'knock_in': 1.0, 'sting': 0.42,
        'boom': 0.7, 'whoosh': 0.5, 'whisper': 0.6, 'splash': 0.6, 'cheer': 0.55, 'rumble': 0.6, 'drip': 0.6, 'drone': 0.55,
        'birds': 0.5, 'night_amb': 0.5}
sfx = np.zeros(N)
for e in ev['events']:
    i, d = e['id'], e.get('dur')
    if i == 'knock': kn_i = globals().get('kn_i', -1) + 1; globals()['kn_i'] = kn_i; SFX['knock'] = KN[kn_i % 4]
    clip = {'bells': lambda: bells(d), 'birds': lambda: birds(d), 'night_amb': lambda: night_amb(d)}.get(i, lambda: SFX[i])()
    s = int(e['t'] * SR); clip = clip[:N - s]; sfx[s:s + len(clip)] += clip * GAIN[i]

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
    music = lp(music, 5000)
    
    
    return music
import os
if os.path.exists('music/user_bg.wav'):
    import soundfile as _sf
    bg, bsr = _sf.read('music/user_bg.wav'); bg = bg.mean(1) if bg.ndim > 1 else bg
    if bsr != SR:
        from scipy.signal import resample_poly; bg = resample_poly(bg, SR, bsr)
    nz = np.where(np.abs(bg) > 1e-3)[0]; bg = bg[nz[0]:nz[-1]]          # trim silent edges
    xf = int(2.0 * SR); ramp = np.linspace(0, 1, xf); music = bg.copy()
    while len(music) < N:                                               # loop with 2 s equal-power crossfades
        music = np.concatenate([music[:-xf], music[-xf:] * np.cos(ramp * np.pi / 2) + bg[:xf] * np.sin(ramp * np.pi / 2), bg[xf:]])
    music = music[:N]; music *= 0.11 / (np.sqrt(np.mean(music ** 2)) + 1e-9)  # fixed loudness under the voice
    fo = int(2.5 * SR); music[-fo:] *= np.linspace(1, 0, fo)            # fade out at the end
    print('music: user track, looped', round(N / SR / (len(bg) / SR), 2), 'times')
else:
    music = synth_music()

# narration + ducking of music/ambience under the voice
v = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'build/voice.wav', '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
voice = np.frombuffer(v, np.int16).astype(np.float32) / 32768
voice = np.pad(voice, (0, max(0, N - len(voice))))[:N]
venv = lp(np.abs(voice), 6)
duck = 1 - 0.55 * np.clip(venv / (np.percentile(venv, 95) + 1e-6), 0, 1)
mix = voice * 1.0 + sfx * 0.75 + music * 0.3 * duck
# fade out the very end
fo = int(1.2 * SR); end = int(TOTAL * SR); mix[end - fo:end] *= np.linspace(1, 0, fo); mix[end:] = 0
mix = mix[:end]
mix = mix / max(1e-6, np.max(np.abs(mix))) * 0.95
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-af', 'loudnorm=I=-14:TP=-1.0', '-ar', str(SR), 'build/mix.wav'],
               input=(mix * 32767).astype(np.int16).tobytes(), check=True)
print('mix ok', round(TOTAL, 2), 's')
