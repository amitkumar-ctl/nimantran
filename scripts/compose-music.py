"""
Original, royalty-free background music for Nimantran invites, synthesized
from scratch (no samples). Each track loops seamlessly: reverb tails wrap to
the start, and phrases end where they begin.

  python3 synth.py OUTDIR
"""
import sys, os, subprocess
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def t_axis(dur):
    return np.arange(int(dur * SR)) / SR


def adsr(n, a=0.01, d=0.1, s=0.7, r=0.2):
    env = np.ones(n) * s
    A, D, R = int(a * SR), int(d * SR), int(r * SR)
    A = min(A, n); env[:A] = np.linspace(0, 1, A, endpoint=False)
    D = min(D, max(0, n - A)); env[A:A + D] = np.linspace(1, s, D, endpoint=False)
    R = min(R, n); env[n - R:] *= np.linspace(1, 0, R)
    return env


def bandpass(x, lo, hi, order=2):
    return sosfilt(butter(order, [lo, hi], btype='band', fs=SR, output='sos'), x)


def lowpass(x, f, order=2):
    return sosfilt(butter(order, f, btype='low', fs=SR, output='sos'), x)


def highpass(x, f, order=2):
    return sosfilt(butter(order, f, btype='high', fs=SR, output='sos'), x)


def place(buf, sig, start, gain=1.0, pan=0.0):
    """Add a mono signal into a stereo loop buffer, wrapping past the end."""
    n = buf.shape[1]
    i = int(start * SR) % n
    l, r = gain * np.sqrt(0.5 * (1 - pan)), gain * np.sqrt(0.5 * (1 + pan))
    end = i + len(sig)
    if end <= n:
        buf[0, i:end] += sig * l; buf[1, i:end] += sig * r
    else:
        k = n - i
        buf[0, i:] += sig[:k] * l; buf[1, i:] += sig[:k] * r
        rest = sig[k:]
        while len(rest):
            m = min(len(rest), n)
            buf[0, :m] += rest[:m] * l; buf[1, :m] += rest[:m] * r
            rest = rest[m:]


def reverb(buf, seconds=2.2, wet=0.25):
    """Stereo convolution reverb with the tail wrapped around (seamless loop)."""
    n = buf.shape[1]
    L = int(seconds * SR)
    out = np.copy(buf)
    for ch in range(2):
        ir = rng.standard_normal(L) * np.exp(-np.linspace(0, 7, L))
        ir = lowpass(ir, 5000); ir /= np.sqrt(np.sum(ir ** 2))
        tail = fftconvolve(buf[ch], ir)
        wrapped = tail[:n].copy()
        extra = tail[n:]
        while len(extra):
            m = min(len(extra), n); wrapped[:m] += extra[:m]; extra = extra[m:]
        out[ch] = buf[ch] * (1 - wet) + wrapped * wet
    return out


# ------------------------------------------------------------------ voices

def reed(freqs, dur, vib=5.5, vib_depth=0.012, bright=1.0):
    """Shehnai-like double reed: harmonics shaped by two nasal formants, vibrato, breath."""
    n = len(freqs)
    t = np.arange(n) / SR
    vib_env = np.clip(t / 0.35, 0, 1)  # vibrato grows into a held note
    f = freqs * (1 + vib_depth * vib_env * np.sin(2 * np.pi * vib * t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    out = np.zeros(n)
    f0 = float(np.median(freqs))
    for k in range(1, 22):
        fk = k * f0
        if fk > 9000: break
        form = 1.0 + 2.2 * np.exp(-((fk - 1250) / 380) ** 2) + 1.4 * np.exp(-((fk - 2700) / 600) ** 2)
        out += (form / k ** (0.95 / bright)) * np.sin(k * phase)
    breath = bandpass(rng.standard_normal(n), 1800, 5200) * 0.05
    return (out / 6 + breath)


def glide_freqs(notes, beat, sa, glide=0.07):
    """Frequency curve for a melody of (semitones-from-Sa, beats) with short slides (meend)."""
    segs = []
    prev = None
    for semi, beats in notes:
        n = int(beats * beat * SR)
        f = sa * 2 ** (semi / 12)
        seg = np.full(n, f)
        if prev is not None:
            g = min(int(glide * SR), n)
            seg[:g] = prev * (f / prev) ** (np.linspace(0, 1, g) ** 0.6)
        segs.append(seg); prev = f
    return np.concatenate(segs)


def pluck_ks(freq, dur, bright=0.5, decay=0.996):
    """Karplus-Strong plucked string (tumbi / santoor flavour)."""
    n = int(dur * SR)
    p = max(2, int(SR / freq))
    buf = rng.uniform(-1, 1, p)
    buf = lowpass(np.tile(buf, 3), 3000 + 6000 * bright)[-p:]
    out = np.zeros(n)
    for i in range(n):
        v = buf[i % p]
        out[i] = v
        buf[i % p] = decay * 0.5 * (v + buf[(i + 1) % p])
    return out * np.exp(-np.linspace(0, 3, n))


def tanpura(freq, dur):
    """Long buzzing pluck with jawari shimmer."""
    t = t_axis(dur)
    out = np.zeros(len(t))
    for k in range(1, 16):
        dec = np.exp(-t * (0.45 + 0.08 * k))
        shimmer = 1 + 0.35 * np.sin(2 * np.pi * (0.7 + 0.13 * k) * t + k)
        out += dec * shimmer * np.sin(2 * np.pi * k * freq * (1 + 0.0008 * k) * t) / k ** 0.7
    return out * adsr(len(t), 0.005, 0.2, 1, 0.3) / 4


def piano(freq, dur, vel=1.0):
    t = t_axis(dur)
    out = np.zeros(len(t))
    B = 0.0004
    for k in range(1, 12):
        fk = k * freq * np.sqrt(1 + B * k * k)
        if fk > 12000: break
        out += np.exp(-t * (0.9 + 0.55 * k) * (freq / 440) ** 0.4) * np.sin(2 * np.pi * fk * t) / k ** 1.3
    hammer = highpass(rng.standard_normal(len(t)), 2000) * np.exp(-t * 90) * 0.05
    return (out + hammer) * vel * adsr(len(t), 0.002, 0.05, 1, 0.15) / 2


def pad(freq, dur):
    """Soft string pad: detuned saws, filtered, slow swell."""
    t = t_axis(dur)
    out = np.zeros(len(t))
    for det in (-0.004, 0.0, 0.005):
        ph = (freq * (1 + det) * t) % 1.0
        out += 2 * ph - 1
    out = lowpass(out, 1400)
    return out * adsr(len(t), 0.9, 0.3, 0.8, 0.9) / 6


def harmonium(freqs, dur):
    t = t_axis(dur)
    out = np.zeros(len(t))
    for f in freqs:
        for k in range(1, 14):
            amp = (1 / k) * (1.0 if k % 2 else 0.55) * (1 + 1.5 * np.exp(-((k * f - 1000) / 500) ** 2))
            out += amp * np.sin(2 * np.pi * k * f * (1 + 0.0015 * (k % 3)) * t)
    bellows = 1 + 0.08 * np.sin(2 * np.pi * 0.35 * t)
    return out * bellows * adsr(len(t), 0.06, 0.1, 0.9, 0.12) / (8 * len(freqs))


# ------------------------------------------------------------------ drums

def tabla_na(f=620):
    t = t_axis(0.45)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 6 * k)) / k for k in (1, 2, 3))
    return s * 0.6 + highpass(rng.standard_normal(len(t)), 3000) * np.exp(-t * 120) * 0.15


def tabla_ge(f=95):
    t = t_axis(0.7)
    f_t = f * (1 + 0.35 * (1 - np.exp(-t * 6)))  # the bayan's rising "wah"
    return np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t * 4.5) * 0.9


def dagga():
    t = t_axis(0.45)
    f_t = 62 + 80 * np.exp(-t * 28)
    return np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t * 7) + highpass(rng.standard_normal(len(t)), 1500) * np.exp(-t * 200) * 0.25


def tilli():
    t = t_axis(0.12)
    return bandpass(rng.standard_normal(len(t)), 900, 5000) * np.exp(-t * 45) * 0.8 + np.sin(2 * np.pi * 380 * t) * np.exp(-t * 40) * 0.4


def daf_dum():
    t = t_axis(0.6)
    f_t = 70 + 40 * np.exp(-t * 20)
    return np.sin(2 * np.pi * np.cumsum(f_t) / SR) * np.exp(-t * 6)


def daf_tek():
    t = t_axis(0.25)
    ring = sum(np.sin(2 * np.pi * f * t) for f in (5400, 6900, 8100)) * np.exp(-t * 18) * 0.12
    return bandpass(rng.standard_normal(len(t)), 700, 4000) * np.exp(-t * 35) * 0.7 + ring


# ------------------------------------------------------------------ tracks

SW = {'S': 0, 'r': 1, 'R': 2, 'g': 3, 'G': 4, 'm': 5, 'M': 6, 'P': 7, 'd': 8, 'D': 9, 'n': 10, 'N': 11}


def sw(name):
    """'N.' = lower octave, "S'" = upper octave."""
    base = SW[name[0]]
    return base - 12 if name.endswith('.') else base + 12 if name.endswith("'") else base


def shehnai():
    """Raag Yaman, a mangal (auspicious) phrase over tanpura and soft keherwa."""
    bpm = 75; beat = 60 / bpm; beats = 40; dur = beats * beat
    sa = 293.66  # D4
    buf = np.zeros((2, int(dur * SR)))
    phrase = [
        ('N.', 1), ('R', 1), ('G', 2), ('R', 1), ('S', 1), ('N.', 1), ('R', 1),
        ('G', 1), ('M', 1), ('P', 2), ('M', .5), ('G', .5), ('R', 1), ('S', 2),
        ('P', 1), ('D', 1), ('N', 1), ("S'", 3), ('N', 1), ('D', 1),
        ('P', 2), ('M', 1), ('G', 1), ('R', 1), ('G', 1), ('R', .5), ('S', .5), ('S', 1),
        ('N.', 1), ('R', 1), ('G', 1), ('P', 1), ('G', 1), ('R', 1), ('S', 2),
    ]
    freqs = glide_freqs([(sw(n), b) for n, b in phrase], beat, sa)
    mel = reed(freqs, dur)
    # Gentle swell at each note start, breathing between phrases.
    env = np.ones(len(mel)); pos = 0
    for _, b in phrase:
        n = int(b * beat * SR); seg = env[pos:pos + n]
        seg *= np.clip(np.arange(n) / (0.06 * SR), 0.55, 1)
        pos += n
    place(buf, mel * env, 0, 0.55, -0.1)
    # Tanpura: Pa. Sa Sa Sa., one string per 1.5 beats.
    strings = [sa * 2 ** (-5 / 12), sa, sa, sa / 2]
    for i in range(int(beats / 1.5) + 1):
        place(buf, tanpura(strings[i % 4], 4.0), i * 1.5 * beat, 0.32, 0.35)
    # Keherwa (dha ge na ti | na ka dhi na), soft, from the second cycle.
    for b in range(8, beats):
        pos = b % 8
        if pos in (0, 4): place(buf, tabla_ge(), b * beat, 0.45, 0.15)
        place(buf, tabla_na(620 if pos not in (3, 7) else 760), b * beat, 0.22 if pos else 0.3, 0.2)
        if pos in (1, 5): place(buf, tabla_na(840), (b + 0.5) * beat, 0.1, 0.25)
    return reverb(buf, 2.6, 0.3)


def dhol():
    """Baraat groove: dhol chaal, tumbi riff and a bright pluck melody (A major pentatonic)."""
    bpm = 100; beat = 60 / bpm; bars = 12; dur = bars * 4 * beat
    buf = np.zeros((2, int(dur * SR)))
    pattern = ['D', 't', '', 'D', 'D', 't', 'D', 't']  # eighths in a bar
    for bar in range(bars):
        for i, hit in enumerate(pattern):
            at = (bar * 4 + i / 2) * beat
            if hit == 'D': place(buf, dagga(), at, 0.55, -0.05)
            if hit == 't': place(buf, tilli(), at, 0.45, 0.1)
            if hit == '' or i % 2: place(buf, tilli(), at + beat / 4, 0.18, 0.15)
    A = 220.0
    chords = [0, 5, 7, 0]  # A D E A (semitones)
    # Bass pulse on the roots.
    for bar in range(bars):
        root = A / 2 * 2 ** (chords[bar % 4] / 12)
        for q in (0, 2, 2.5):
            place(buf, pluck_ks(root, 0.6, 0.2, 0.994), (bar * 4 + q) * beat, 0.5, 0)
    # Tumbi riff (eighths), two bars repeating, over the chord.
    riff = [12, 16, 19, 16, 21, 19, 16, 14, 12, 16, 19, 21, 24, 21, 19, 16]
    for bar in range(2, bars):
        for i in range(8):
            semi = riff[(bar % 2) * 8 + i] + chords[bar % 4]
            place(buf, pluck_ks(A * 2 ** (semi / 12), 0.35, 0.9, 0.99), (bar * 4 + i / 2) * beat, 0.42, 0.3)
    # Clap on 2 and 4 in the second half.
    for bar in range(6, bars):
        for q in (1, 3):
            place(buf, bandpass(rng.standard_normal(int(0.15 * SR)), 1000, 6000) * np.exp(-np.linspace(0, 12, int(0.15 * SR))), (bar * 4 + q) * beat, 0.25, -0.2)
    return reverb(buf, 1.4, 0.16)


def soft_piano():
    """I–V–vi–IV in D, arpeggiated piano over a string pad. For church and modern weddings."""
    bpm = 72; beat = 60 / bpm; bars = 8; dur = bars * 4 * beat
    buf = np.zeros((2, int(dur * SR)))
    D = 146.83  # D3
    prog = [(0, [0, 4, 7]), (7, [0, 4, 7]), (9, [0, 3, 7]), (5, [0, 4, 7])]
    for bar in range(bars):
        root, triad = prog[bar % 4]
        f_root = D * 2 ** (root / 12)
        for k, semi in enumerate(triad):
            place(buf, pad(f_root * 2 * 2 ** (semi / 12), 4 * beat + 0.6), bar * 4 * beat, 0.16, -0.4 + 0.4 * k)
        arp = [0, 7, 12, 16 if triad[1] == 4 else 15, 19, 16 if triad[1] == 4 else 15, 12, 7]
        for i, a in enumerate(arp):
            place(buf, piano(f_root * 2 ** (a / 12), 2.2, 0.8 if i else 1.0), (bar * 4 + i / 2) * beat, 0.32, -0.2 + 0.05 * i)
    # A simple top line, from bar 3.
    mel = [(14, 2), (12, 1), (9, 1), (7, 2), (9, 2), (11, 2), (12, 1), (14, 1), (16, 4), (14, 2), (12, 2), (11, 4), (9, 4)]
    at = 2 * 4 * beat
    for semi, b in mel:
        if at >= dur: break
        place(buf, piano(D * 2 * 2 ** (semi / 12), b * beat + 1.2, 0.9), at, 0.3, 0.25)
        at += b * beat
    return reverb(buf, 3.0, 0.32)


def sufi():
    """Harmonium in Kafi (S R g m P D n) over a daf in dadra (6/8). For Nikah and Walima."""
    bpm = 84; eighth = 60 / bpm / 2; bars = 14; bar_len = 6 * eighth; dur = bars * bar_len
    buf = np.zeros((2, int(dur * SR)))
    sa = 261.63  # C4
    for bar in range(bars):
        start = bar * bar_len
        place(buf, daf_dum(), start, 0.5, -0.1)
        place(buf, daf_tek(), start + 2 * eighth, 0.24, 0.2)
        place(buf, daf_dum(), start + 3 * eighth, 0.45, -0.1)
        place(buf, daf_tek(), start + 5 * eighth, 0.3, 0.2)
        if bar >= 2: place(buf, daf_tek(), start + 4 * eighth, 0.15, 0.25)
    # Drone chord under everything (Sa-Pa), and the melody on top.
    for bar in range(0, bars, 2):
        place(buf, harmonium([sa / 2, sa / 2 * 1.5, sa], 2 * bar_len + 0.1), bar * bar_len, 0.4, 0)
    line = [('S', 3), ('R', 1), ('g', 2), ('m', 3), ('P', 3), ('m', 2), ('g', 1), ('R', 3),
            ('g', 2), ('m', 1), ('P', 2), ('D', 1), ('n', 3), ('D', 1), ('P', 2), ('m', 3), ('g', 1), ('R', 2),
            ('S', 3), ('n.', 3), ('S', 6), ('R', 2), ('g', 1), ('R', 3), ('S', 6)]
    at = 2 * bar_len
    for name, e in line:
        if at >= dur: break
        f = sa * 2 ** (sw(name) / 12)
        place(buf, harmonium([f, f * 2], e * eighth + 0.05), at, 0.7, 0.15)
        at += e * eighth
    return reverb(buf, 2.2, 0.26)


TRACKS = {'shehnai-mangal': shehnai, 'dhol-baraat': dhol, 'soft-piano': soft_piano, 'sufi-harmonium': sufi}

if __name__ == '__main__':
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    for name, fn in TRACKS.items():
        x = fn()
        x = x / np.max(np.abs(x)) * 0.89
        wav = f'/tmp/{name}.wav'
        from scipy.io import wavfile
        wavfile.write(wav, SR, (x.T * 32767).astype(np.int16))
        # Even loudness across tracks, then AAC (plays in every browser; decodable for video export).
        subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11',
                        '-ar', '44100', '-c:a', 'aac', '-b:a', '128k', '-movflags', '+faststart', f'{out}/{name}.m4a'], check=True)
        print(name, f'{x.shape[1] / SR:.1f}s')
