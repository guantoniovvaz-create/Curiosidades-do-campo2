# Som do T2 "TELEFONE NA VACA?!" (TikTok, 02/01/2027), narrador "Voz 1". Tempos: src/videos/telefoneVaca/contrato.ts (PLANOS e RAIOS).
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from scipy.signal import butter, sosfiltfilt
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass, whistle, snare_roll
from sfx_gen import bird_chirps, breeze, whoosh, crickets, vox, vowel_track, babble, clink, rattle, stroll_step, bubbles, splash_big, water_bed
from tension import drone, stinger, riser, heartbeat, boom, owl, snip
W = json.load(open(f"{D}/words.json")); DUR = 67.0; N = ns(DUR); R = rng(201)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def wt(w, t0=0): return next(x["s"] for x in W["words"] if x["s"] >= t0 and x["w"].lower().startswith(w.lower()))
def noise(d): return R.standard_normal(ns(d))

# ---------------- helpers de música

BPM = 96; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "banjo", "tri", "brush", "pad", "box", "drone"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60], "E": [52, 56, 59, 64], "Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65], "Gm": [43, 50, 55, 58], "A": [45, 52, 57, 61]}
def baiao(a, b, prog, vel=1.0, light=False, banjo=True):
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8; ch = CH[prog[int((t - a) / BAR) % len(prog)]]
        if beat in (0, 3, 4): place(mus["bass"], pan(pluck(m2f(ch[0] - 12 + (7 if beat == 3 else 0)), 0.85 * vel, R, 0.5, 0.35, 0.22), 0), t)
        if not light or beat % 2 == 0: place(mus["guitar"], pan(pluck(m2f(ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]), (0.38 + 0.12 * (beat % 2 == 0)) * vel, R, 0.6, 0.6), 0.25), t)
        if banjo and not light:
            for j, m in enumerate([ch[3] + 12, ch[1] + 12] if beat % 2 else [ch[2] + 12, ch[3] + 12]): place(mus["banjo"], pan(pluck(m2f(m), 0.24 * vel, R, 0.35, 0.95, 0.08), -0.35), t + j * BEAT / 4)
        if not light: place(mus["tri"], pan(triangle((0.18 if beat % 2 else 0.09) * vel, R, 0.3 if beat % 2 else 0.1), -0.3), t)
        if beat in (2, 6) and not light: place(mus["brush"], pan(brush(0.32 * vel, R), 0.1), t)
        t += BEAT / 2
def box_line(a, b, notes, step, vel=0.26, p=0.2):
    t, i = a, 0
    while t < b - 0.1:
        m = notes[i % len(notes)]
        if m: place(mus["box"], pan(musicbox(m2f(m), vel * R.uniform(0.85, 1.1), R, 1.4), p * (1 if i % 2 else -1)), t)
        t += step; i += 1
def pads(a, b, chords, dur, vel, warm=800):
    t, i = a, 0
    while t < b - 0.3: place(mus["pad"], pad([m2f(m) for m in chords[i % len(chords)]], min(dur, b - t), vel, R, att=0.6, rel=0.8, warm=warm), t); t += dur; i += 1


def pop(vel=0.4, f0=900): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(f0 * np.exp(-t / 0.03) + 300) / SR) * np.exp(-t / 0.03) * vel
def boing(vel=0.35): d = 0.45; t = tt(d); f = 180 + 120 * np.sin(TAU * 9 * t) * np.exp(-t / 0.15); return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.18) * vel
def ding(m=88, vel=0.32): return glock(m2f(m), vel, R, 1.3)
def thud(vel=0.5): d = 0.18; t = tt(d); return (lp(noise(d), 400, 2) * 0.6 + np.sin(TAU * 70 * t) * 0.6) * np.exp(-t / 0.04) * vel
def knock(vel=0.5):  # martelo batendo em madeira: estalo seco + corpo
    d = 0.16; t = tt(d); return (bp(noise(d), 1800, 6000, 2) * np.exp(-t / 0.008) * 0.9 + np.sin(TAU * 230 * t) * np.exp(-t / 0.03) * 0.7 + np.sin(TAU * 95 * t) * np.exp(-t / 0.05) * 0.5) * vel
def clack(vel=0.3): d = 0.1; t = tt(d); return (bp(noise(d), 1200, 4000, 2) * 0.7 + np.sin(TAU * 520 * t) * 0.4) * np.exp(-t / 0.02) * vel
def zipper(vel=0.25, d=0.7): t = tt(d); am = 0.5 + 0.5 * np.sign(np.sin(TAU * (40 + 60 * t / d) * t)); return bp(noise(d), 2000, 7000, 2) * am * np.sin(np.pi * t / d) ** 0.5 * vel
def creak(vel=0.25, d=0.45): t = tt(d); f = 260 + 140 * t / d; x = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(TAU * 31 * t)); return lp(x, 2200, 2) * np.sin(np.pi * t / d) * vel
def rustle_(vel=0.25, d=0.6): t = tt(d); return bp(noise(d), 1500, 6000, 2) * (0.6 + 0.4 * np.abs(np.sin(TAU * 7 * t))) * np.sin(np.pi * t / d) * vel
def cluck(vel=0.25, f0=700):  # cocoricó curto de galinha: 2-3 "có" com ruído
    out = np.zeros(ns(0.5))
    for i in range(R.integers(2, 4)):
        d = 0.07; t = tt(d); f = f0 * R.uniform(0.9, 1.15) * (1 + 0.3 * np.exp(-t / 0.02))
        x = (np.sin(TAU * np.cumsum(f) / SR) * 0.7 + bp(noise(d), 800, 3000, 2) * 0.4) * np.sin(np.pi * t / d) * vel
        o = ns(i * 0.13); out[o:o + len(x)] += x[: len(out) - o]
    return out
def squawk(vel=0.3, d=0.35): t = tt(d); f = 900 + 700 * np.sin(np.pi * t / d) + 200 * np.sin(TAU * 23 * t); return (np.sign(np.sin(TAU * np.cumsum(f) / SR)) * 0.4 + bp(noise(d), 1500, 5000, 2) * 0.6) * np.sin(np.pi * t / d) * vel
def flap(vel=0.2): d = 0.08; t = tt(d); return lp(noise(d), 1800, 2) * np.exp(-t / 0.02) * vel
def step(vel=0.12): d = 0.06; t = tt(d); return lp(noise(d), 900, 2) * np.exp(-t / 0.015) * vel
def sniff(vel=0.2): d = 0.16; t = tt(d); return bp(noise(d), 1500, 5000, 2) * np.sin(np.pi * t / d) * vel
def sad_trombone(t0, vel=0.32):
    for i, (m, dd) in enumerate([(58, 0.3), (57, 0.3), (56, 0.3), (55, 0.7)]): place(fx["hit"], pan(brass(m2f(m), dd, vel, R, kind="tuba", fall=(-1.0 if i == 3 else 0)), 0.1), t0 + i * 0.3)
def gulp(vel=0.5):
    d = 0.32; t = tt(d); f = 420 * np.exp(-t / 0.08) + 90
    return (np.sin(TAU * np.cumsum(f) / SR) * 0.8 + lp(noise(d), 600, 2) * 0.3) * np.exp(-t / 0.09) * vel
def match(vel=0.35): d = 0.7; t = tt(d); return bp(noise(d), 1500, 7000, 2) * (np.exp(-t / 0.05) * 1.2 + 0.35 * np.exp(-t / 0.4)) * vel
def tick(vel=0.3, f0=2500): d = 0.05; t = tt(d); return (bp(noise(d), f0, f0 * 2.4, 2) + np.sin(TAU * f0 * 0.5 * t) * 0.5) * np.exp(-t / 0.008) * vel
def slurp(vel=0.3): d = 0.55; t = tt(d); f = 300 + 900 * t / d; return (bp(noise(d), 700, 3000, 2) * (0.5 + 0.5 * np.sin(TAU * 26 * t)) + np.sin(TAU * np.cumsum(f) / SR) * 0.3) * np.sin(np.pi * t / d) * vel
def murmur(d, vel=0.12):  # reza baixinha de várias pessoas: ruído vozeado em sílabas soltas
    t = tt(d); x = np.zeros(len(t))
    for f0 in (150, 190, 230):
        syl = np.clip(np.sin(TAU * (R.uniform(3.5, 5.0) * t + R.uniform(0, 1))) + R.uniform(-0.2, 0.3), 0, 1)
        x += bp(np.sign(np.sin(TAU * f0 * t * (1 + 0.02 * np.sin(TAU * 0.7 * t)))) * 0.4 + noise(d) * 0.3, 250, 1400, 2) * syl
    return x * vel
def snore(d, vel=0.2):  # ronco do Zé: inspiração ronca + sopro na saída, ciclo de ~2,4 s
    t = tt(d); cyc = (t % 2.4) / 2.4; inh = np.clip(np.sin(np.pi * cyc / 0.45), 0, 1) * (cyc < 0.45); exh = np.clip(np.sin(np.pi * (cyc - 0.55) / 0.35), 0, 1) * (cyc > 0.55) * (cyc < 0.9)
    ronco = lp(noise(d), 500, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 32 * t))) * inh
    return (ronco + bp(noise(d), 800, 3000, 2) * exh * 0.35) * vel

# ---------------- bichos e gente sintetizados
def _tr(n, pts): t = np.arange(n) / SR; return np.interp(t, [p[0] for p in pts], [p[1] for p in pts])
def moo(vel=0.5, d=1.3):  # mugido: "mmm-ôôô" grave, subindo e caindo
    n = ns(d); t = np.arange(n) / SR
    f0 = _tr(n, [(0, 95), (0.25, 120), (d * 0.6, 128), (d, 92)])
    forms = vowel_track(n, [(0, "u"), (0.25, "u"), (0.45, "o"), (d, "U")])
    amp = np.clip(t / 0.15, 0, 1) * np.clip((d - t) / 0.3, 0, 1)
    return lp(vox(f0, forms, amp, R, 0.78, tilt=1.25, breath=0.25, fmax=3000), 2500, 2) * vel
def rooster(vel=0.5):  # có-có-ri-cóóó
    parts = [(0.0, 0.14, 560, "o"), (0.2, 0.13, 600, "o"), (0.38, 0.16, 760, "i"), (0.6, 0.85, 820, "o")]
    out = np.zeros(ns(1.6))
    for a, d, f, v in parts:
        n = ns(d); t = np.arange(n) / SR
        f0 = f * (1 + 0.25 * np.sin(np.pi * t / d)) * (1 - (0.35 * (t / d) ** 2 if d > 0.5 else 0))
        x = vox(f0, vowel_track(n, [(0, v), (d, "A")]), np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.06, 0, 1), R, 1.35, tilt=0.8, breath=0.45, fmax=6000)
        x = x + bp(noise(d), 1500, 5000, 2) * 0.35 * np.sin(np.pi * t / d)
        o = ns(a); out[o:o + n] += x
    return out * vel
def laugh(vel=0.3, base=None, n_ha=None):  # "ha-ha-ha" de uma pessoa
    base = base or R.uniform(140, 260); k = n_ha or int(R.integers(4, 8)); per = R.uniform(0.15, 0.2); d = k * per + 0.2
    n = ns(d); t = np.arange(n) / SR; ph = (t % per) / per
    amp = np.clip(np.sin(np.pi * np.clip(ph / 0.65, 0, 1)), 0, 1) * (t < k * per) * (1 - 0.4 * t / d)
    f0 = base * (1.25 - 0.3 * t / d) * (1 + 0.08 * np.cos(TAU * ph))
    y = vox(f0, vowel_track(n, [(0, "a"), (d, "A")]), amp, R, R.uniform(0.95, 1.2), tilt=1.0, breath=0.5)
    return (y + hp(noise(d), 1500) * amp * 0.25) * vel
def crowd_laugh(dur, people=9, vel=0.22):
    out = np.zeros((2, ns(dur + 2)))
    for i in range(people):
        t0 = R.uniform(0, max(0.1, dur - 1.0))
        place(out, pan(laugh(vel * R.uniform(0.7, 1.1)), R.uniform(-0.7, 0.7)), t0)
    return out[:, :ns(dur + 1.5)]
def bell(vel=0.4, f=330):  # badalada de relógio de parede
    d = 2.2; t = tt(d); x = np.zeros(len(t))
    for m, a, tau in [(1, 1, 1.2), (2.0, 0.5, 0.7), (2.76, 0.35, 0.5), (5.4, 0.2, 0.2)]: x += np.sin(TAU * f * m * t) * a * np.exp(-t / tau)
    return x * vel * np.clip(t / 0.003, 0, 1)
def tape_out(d, vel=0.25):  # fita métrica saindo do estojo: catraca rápida
    t = tt(d); am = (np.sin(TAU * 55 * t) > 0.6).astype(float)
    return (bp(noise(d), 2500, 8000, 2) * am + bp(noise(d), 600, 2000, 2) * 0.2) * vel * np.clip(t / 0.02, 0, 1) * np.clip((d - t) / 0.05, 0, 1)
def bite(vel=0.5): d = 0.14; t = tt(d); return (bp(noise(d), 900, 5000, 2) * np.exp(-t / 0.025) * 1.0 + lp(noise(d), 500, 2) * np.exp(-t / 0.05) * 0.5) * vel
def chew(vel=0.3): d = 0.2; t = tt(d); return (lp(noise(d), 700, 2) * 0.8 + bp(noise(d), 1500, 4000, 2) * 0.35) * np.sin(np.pi * t / d) ** 1.5 * vel
def stomach(d=0.9, vel=0.4):  # ronco da barriga
    t = tt(d); f = 70 + 50 * np.sin(TAU * 2.2 * t) + 25 * np.sin(TAU * 7 * t)
    return lp(np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.5 + 0.5 * np.sin(TAU * 13 * t)) + noise(d) * 0.3, 380, 2) * np.sin(np.pi * t / d) * vel
def clank(vel=0.3): return clink(R, R.uniform(900, 1500), 0.25, 0.8) * vel * 2.0
def run_step(vel=0.18): return stroll_step(R, 0.3) * vel * 2.5

def plop(vel=0.25, f0=None):  # gotinha caindo
    f0 = f0 or R.uniform(700, 1300); d = 0.12; t = tt(d); f = f0 * (1 + 2.5 * t / d)
    return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.025) * vel
def oink(vel=0.4, d=0.32):  # grunhido do leitão: vozeado grave e anasalado, com ronco
    t = tt(d); f0 = 210 + 120 * np.sin(np.pi * t / d) + 30 * np.sin(TAU * 31 * t)
    y = vox(f0, vowel_track(ns(d), [(0, "u"), (d, "o")]), np.sin(np.pi * t / d) ** 0.6, R, 1.35, tilt=1.1, breath=0.25)
    return (y + bp(noise(d), 300, 1400, 2) * 0.35 * (0.5 + 0.5 * np.sign(np.sin(TAU * 38 * t))) * np.sin(np.pi * t / d)) * vel
def static_(d, vel=0.12):  # rádio de válvula: chiado + estalos
    t = tt(d); y = bp(noise(d), 1200, 5000, 2) * (0.6 + 0.4 * np.sin(TAU * 0.7 * t))
    for k in range(int(d * 9)): i = R.integers(0, ns(d) - 200); y[i:i + 120] += R.uniform(-1, 1) * np.exp(-np.arange(120) / 25) * 3
    return y * vel
def spray(d, vel=0.2):  # mangueira / regador: chuveirinho
    t = tt(d); return (hp(noise(d), 2500) * 0.7 + bp(noise(d), 600, 2500, 2) * 0.4) * (0.85 + 0.15 * np.sin(TAU * 13 * t)) * np.clip(t / 0.06, 0, 1) * np.clip((d - t) / 0.1, 0, 1) * vel
def pour(d, vel=0.25):  # água enchendo o copo (a nota sobe)
    t = tt(d); f = 500 + 1100 * t / d
    return (bp(noise(d), 400, 3000, 2) * 0.5 + np.sin(TAU * np.cumsum(f) / SR) * 0.18 * (0.6 + 0.4 * np.sin(TAU * 21 * t))) * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.08, 0, 1) * vel
def page(vel=0.3):  # folhinha virando
    d = 0.32; t = tt(d); return bp(noise(d), 1500, 7000, 2) * np.sin(np.pi * t / d) ** 1.5 * (0.6 + 0.4 * np.abs(np.sin(TAU * 11 * t))) * vel
def crackle(d, vel=0.3):  # terra rachando: estalos secos em rajada
    y = np.zeros(ns(d))
    for k in range(int(d * 26)):
        i = R.integers(0, ns(d) - 900); g = R.uniform(0.3, 1.0); y[i:i + 900] += (bp(noise(900 / SR), 800, 4500, 2) * np.exp(-np.arange(900) / 120) * g)[:900]
    return y * vel
def cicada(d, vel=0.08):  # cigarra no calor
    t = tt(d); return bp(noise(d), 4200, 6500, 2) * (0.55 + 0.45 * np.sign(np.sin(TAU * 62 * t))) * (0.7 + 0.3 * np.sin(TAU * 0.25 * t)) * vel
def stone(vel=0.6):  # pedra tampando a boca da moringa: "clonc" de barro
    d = 0.35; t = tt(d); return (np.sin(TAU * 240 * t) * 0.6 + np.sin(TAU * 610 * t) * 0.35 + lp(noise(d), 1500, 2) * 0.5) * np.exp(-t / 0.05) * vel


def passinho(a, b, prog, vel=0.8):  # corda beliscada na ponta do pé
    t, i = a, 0; st8 = BEAT / 2
    while t < b - 0.05:
        ch = CH[prog[int((t - a) / (BAR)) % len(prog)]]
        if i % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.85 * vel, R, 0.3, 0.35, 0.22), 0), t)
        if i % 4 == 2: place(mus["bass"], pan(pluck(m2f(ch[0] - 5), 0.6 * vel, R, 0.25, 0.35, 0.22), 0), t)
        if i % 2 == 1: place(mus["guitar"], pan(pluck(m2f(ch[2]), 0.4 * vel, R, 0.18, 0.5), 0.2), t); place(mus["guitar"], pan(pluck(m2f(ch[3]), 0.32 * vel, R, 0.18, 0.5), 0.25), t + 0.008)
        if i % 8 == 7: place(mus["banjo"], pan(pluck(m2f(ch[3] + 12), 0.3 * vel, R, 0.2, 0.9, 0.08), -0.3), t)
        place(mus["brush"], pan(brush(0.13 * vel, R, 0.12), -0.2), t + st8 / 2); t += st8; i += 1
def zabumba(vel=0.6): d = 0.3; t = tt(d); return (np.sin(TAU * (62 * t + 1.6 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.09) + lp(noise(d), 500, 2) * np.exp(-t / 0.02) * 0.5) * vel
def risinho(vel=0.35, n_ha=6, base=420):  # risada de criança: aguda, solta
    per = 0.115; d = n_ha * per + 0.25; n = ns(d); t = np.arange(n) / SR; ph = (t % per) / per
    amp = np.clip(np.sin(np.pi * np.clip(ph / 0.7, 0, 1)), 0, 1) * (t < n_ha * per) * (1 - 0.35 * t / d)
    f0 = base * (1.3 - 0.35 * t / d + 0.12 * np.cos(TAU * ph))
    y = vox(f0, vowel_track(n, [(0, "i"), (d * 0.4, "a"), (d, "i")]), amp, R, 1.45, tilt=0.85, breath=0.35, fmax=7000)
    return (y + hp(noise(d), 2500) * amp * 0.12) * vel
def puf(vel=0.4): d = 0.3; t = tt(d); return (bp(noise(d), 900, 5000, 2) * np.exp(-t / 0.05) + np.sin(TAU * np.cumsum(500 + 1500 * t / d) / SR) * 0.35 * np.exp(-t / 0.06)) * vel
def cuica(d=0.35, vel=0.3, a=300, b=620): t = tt(d); f = a + (b - a) * np.sin(np.pi * t / d); x = np.sign(np.sin(TAU * np.cumsum(f) / SR)); return bp(x, 350, 2200, 2) * np.sin(np.pi * t / d) ** 0.7 * vel
def vidro(vel=0.25, f=2300): d = 0.6; t = tt(d); return (np.sin(TAU * f * t) + 0.5 * np.sin(TAU * f * 2.76 * t)) * np.exp(-t / 0.12) * vel

def flauta(notas, vel=0.3, p=0.15): s0, y = whistle([(t0, d, m, vel) for t0, d, m in notas], R, breath=0.1); place(mus["pad"], pan(y, p), s0)
def sininhos(t0, n=5, vel=0.12, m0=86, passo=0.07):
    for i in range(n): place(mus["box"], pan(glock(m2f(m0 + [0, 3, 7, 10, 12, 15, 19][i % 7]), vel * (1 - 0.08 * i), R, 1.2), -0.4 + 0.8 * i / max(1, n - 1)), t0 + i * passo)


# ---------------- cortes (contrato.ts)
C = open(f"{D}/../src/videos/telefoneVaca/contrato.ts").read(); import re
CUTS = [float(x) for x in re.findall(r'P\("s\d+", ([\w.]+),', C)][1:]; SETS = [19.75, 34.7, 43.0, 46.0, 46.95, 48.7, 55.4, 59.2]
RAIOS = json.loads(re.search(r"RAIOS = (\[.*?\])", C)[1])
fx = {k: np.zeros((2, N)) for k in ["amb", "amb2", "foley", "bug", "hit", "trans"]}
def trovao(d=2.6, vel=0.8):  # estalo + ronco que rola e some
    t = tt(d); r = lp(noise(d), 220, 2) * (0.6 + 0.4 * np.sin(TAU * 2.3 * t + 1)) * np.exp(-t / 0.9) * 3.0; e = bp(noise(d), 700, 5000, 2) * np.exp(-t / 0.07) * 0.8
    return (r + e + np.sin(TAU * 46 * t) * np.exp(-t / 0.5) * 0.5) * np.clip(t / 0.004, 0, 1) * vel
def moo_(t0, v=0.35, p=0.3, d=1.0): place(fx["bug"], pan(moo(v, d), p), t0)
# ---------------- música: baião na pintura; ponta do pé no rio; drone na enchente; caixinha na lição; baião no fim
def H(x, t0, p=0.0, k="hit"): place(fx[k], pan(x, p), t0)
baiao(0.05, 7.2, ["G", "C", "G", "D"], 0.95); passinho(7.35, 13.65, ["Am", "E", "Am", "Dm"], 0.95); baiao(13.75, 18.55, ["C", "G", "D", "G"], 0.9)
mus["drone"] += fit(drone(DUR, R, 49.0, 0.7, 420)) * env(19.75, 32.3, 0.5, 0.3)[None, :]; pads(20.0, 32.6, [[43, 50, 55, 58], [41, 48, 53, 56], [39, 46, 51, 55]], 2.6, 0.26, 600)
for t0 in np.arange(22.6, 31.9, BEAT): place(mus["bass"], pan(zabumba(0.5 + 0.02 * (t0 - 22.6)), 0), t0)
passinho(26.6, 29.7, ["Gm", "D", "Gm", "D"], 0.7); baiao(32.95, 34.5, ["G", "D"], 1.0)
passinho(34.9, 41.2, ["C", "G", "Am", "G"], 0.7); baiao(43.0, 48.55, ["C", "G", "D", "G"], 0.9)
box_line(48.8, 55.3, [79, 76, 72, 76, 81, 77, 74, 77], BEAT / 2, 0.24); pads(48.7, 55.5, [[48, 55, 60, 64], [45, 52, 57, 60], [53, 57, 60, 65]], 2.9, 0.2, 700)
box_line(55.5, 59.0, [76, 79, 83, 79, 74, 79, 81, 83], BEAT / 2, 0.24); pads(55.4, 59.2, [[50, 57, 62, 65], [48, 55, 60, 64]], 2.0, 0.22, 700); passinho(55.5, 59.1, ["D", "G"], 0.5)
baiao(59.25, 62.15, ["G", "C"], 0.95); passinho(62.2, 63.9, ["Am", "E"], 0.9); baiao(64.0, DUR + 0.3, ["G", "D"], 0.95)
# ---------------- ambiente
dia = env(34.6, 48.7, 0.3, 0.2) + env(59.2, DUR + 0.1, 0.2, 0.01) + 0.25 * env(0, 7.3, 0.05, 0.5); fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.35)) * (0.17 * np.clip(dia, 0, 1))[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.12 + 0.16 * env(0, 19.7, 0.05, 0.4) + 0.25 * env(48.7, 59.1, 0.3, 0.3))[None, :]
ch = np.stack([hp(noise(DUR), 1800) * 0.5 + bp(noise(DUR), 400, 1800, 2) * 0.55 for _ in range(2)]); fx["amb2"] += fit(ch) * (0.085 * env(19.75, 34.75, 0.2, 0.15))[None, :]
rio = np.stack([lp(noise(DUR), 420, 2) for _ in range(2)]); fx["amb2"] += fit(rio) * (0.4 * env(7.3, 8.7, 0.15, 0.2) + 0.5 * env(19.9, 34.7, 0.8, 0.2) + 0.3 * env(57.05, 59.2, 0.2, 0.2))[None, :]
for tw in CUTS: place(fx["trans"], st(whoosh(0.4 if tw in SETS else 0.28, R, 0.2 if tw in SETS else 0.07)), max(0, tw - (0.2 if tw in SETS else 0.14)))
for a in RAIOS: place(fx["hit"], st(trovao(2.4, 0.5 if a < 19 else 0.75 if a < 21 else 0.5)), a + 0.04)
# ---------------- efeitos
H(spray(1.0, 0.45), 0.02, 0.1); H(ding(88, 0.26), 1.0, 0.1); H(clack(0.3), 1.12, 0.1, "foley"); H(pop(0.3), 1.3, -0.3); H(pop(0.3, 1000), 1.5); H(pop(0.3, 1150), 1.7, 0.3)
H(creak(0.42, 0.95), 2.5, 0.1, "foley"); H(knock(0.45), 3.55, 0.2)
H(whoosh(0.35, R, 0.3), 3.8); H(boing(0.3), 4.6); H(laugh(0.36, 150, 4), 7.0, -0.1, "bug")
for t0 in [7.5, 7.9, 8.3]: H(plop(0.35, 420), t0, R.uniform(-0.4, 0.4), "foley")
H(creak(0.42, 0.75), 10.5, -0.1, "foley"); H(knock(0.55), 11.27); H(knock(0.3), 11.85, 0.2); H(thud(0.3), 12.2, -0.2)
for i in range(4): H(clank(0.16), 12.5 + i * 0.07, 0.1, "foley")
H(clank(0.4), 13.0); H(clack(0.5), 13.0); H(ding(76, 0.2), 13.05)
H(boing(0.2), 14.3, 0.1); H(rustle_(0.28, 0.4), 15.25, 0.1, "foley"); H(rustle_(0.34, 0.5), 15.55, 0.1, "foley"); H(creak(0.2, 0.3), 16.02, 0.1, "foley")
for i, t0 in enumerate(np.arange(17.0, 18.6, 0.16)): H(step(0.34), t0 + R.uniform(0, 0.04), 0.35 * (-1) ** i, "foley")
H(whoosh(0.35, R, 0.3), 18.62); place(fx["hit"], st(riser(1.1, R, 0.24, 140, 1000)), 18.65)
place(fx["hit"], st(boom(0.45, 45, 1.2)), 19.8); place(fx["hit"], st(splash_big(R)), 20.3) if False else None
for t0 in [21.3, 21.7, 22.2, 22.7, 23.1]: H(plop(0.4, 420), t0, R.uniform(-0.4, 0.4), "foley")
H(clank(0.2), 24.3, 0, "foley"); place(fx["hit"], st(stinger(R, 0.3, 1.0, 98)), 25.5)
H(bp(noise(0.95), 250, 1700, 2) * np.hanning(ns(0.95)) * 0.45, 21.2, 0.0, "foley") # água entra no curral
for t0 in np.arange(26.7, 27.9, 0.3): H(bp(noise(0.25), 300, 1600, 2) * np.hanning(ns(0.25)) * 0.35, t0, 0.2, "foley")
for t0 in [28.4, 29.3]: H(clank(0.18), t0, 0, "foley"); H(slurp(0.22), t0 - 0.1, 0, "bug")
for i, t0 in enumerate(np.arange(29.9, 31.7, 0.28)): H(bp(noise(0.3), 300, 2200, 2) * np.hanning(ns(0.3)) * 0.5, t0, 0.3 * (-1) ** i, "foley")
place(fx["hit"], st(riser(1.9, R, 0.24, 140, 1000)), 30.4); H(clack(0.35), 32.05, 0, "foley"); H(clank(0.3), 32.2); H(clack(0.5), 32.36); H(ding(91, 0.3), 32.4); H(ding(96, 0.26), 32.5)
H(creak(0.35, 0.5), 33.0, 0, "foley"); 
for i, t0 in enumerate(np.arange(33.2, 34.6, 0.22)): H(bp(noise(0.3), 300, 2200, 2) * np.hanning(ns(0.3)) * 0.42, t0, 0.35 * (-1) ** i, "foley")
sininhos(34.75, 6, 0.13); H(creak(0.16, 0.8), 36.9, -0.1, "foley"); H(creak(0.16, 0.8), 38.0, 0.1, "foley"); H(cuica(0.35, 0.2, 520, 300), 39.2)
def toque(t0, n=2):  # campainha de telefone: dois tons rápidos
    for k in range(n):
        d = 0.34; t = tt(d); y = (np.sin(TAU * 1250 * t) + np.sin(TAU * 1570 * t)) * (0.5 + 0.5 * np.sign(np.sin(TAU * 21 * t))) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.03, 0, 1); H(lp(y, 4500, 2) * 0.24, t0 + k * 0.46, 0.15)
toque(41.34); toque(42.45, 1); H(pop(0.3, 700), 42.9); toque(46.0, 1)
for t0 in [44.55, 44.9, 45.3, 45.65]: H(chew(0.45), t0, -0.1, "foley")
H(bite(0.4), 44.6, -0.1, "foley"); H(pop(0.3), 47.2, -0.3); H(pop(0.3, 1000), 47.45); H(pop(0.3, 1150), 47.7, 0.3)
H(bp(noise(1.5), 300, 1200, 2) * np.hanning(ns(1.5)) * 0.5, 48.75); H(ding(84, 0.2), 49.0)
for t0 in [52.35, 52.75]: H(bp(noise(0.28), 1200, 6000, 2) * np.hanning(ns(0.28)) * 0.6, t0, -0.1)
H(spray(1.1, 0.32), 53.95, 0.1); H(ding(91, 0.24), 55.05, 0.1); sininhos(55.45, 5, 0.1)
for i, t0 in enumerate(np.arange(55.6, 59.0, 0.2)): H(step(0.22), t0 + R.uniform(0, 0.04), 0.35 * (-1) ** i, "foley")
H(ding(88, 0.28), 59.3); H(ding(93, 0.25), 59.42); H(boing(0.28), 62.35); H(cuica(0.35, 0.26, 420, 800), 63.05); H(ding(93, 0.24), 66.05, 0.2)
for t0, v_, p_, d_ in [(0.95, 0.3, -0.3, 0.9), (17.2, 0.35, -0.2, 1.1), (18.0, 0.28, 0.3, 0.9), (33.1, 0.42, -0.2, 1.0), (44.1, 0.3, -0.3, 0.8), (48.35, 0.32, 0.1, 0.7), (60.4, 0.35, -0.2, 0.8), (61.9, 0.3, -0.3, 0.8), (66.0, 0.42, -0.3, 0.95)]: moo_(t0, v_, p_, d_)
gap = 1 - np.maximum(env(32.35, 32.75, 0.05, 0.1), env(41.1, 41.9, 0.1, 0.2)) * 0.92

# ---------------- mixagem (metas do canal)
def media(x, k):  # média móvel de k amostras (igual a np.convolve(..., "same"), mas em segundos)
    c = np.cumsum(np.concatenate([[0.0], np.pad(x, (k // 2, k - 1 - k // 2))])); return (c[k:] - c[:-k]) / k
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.6, 5)
mu = sum(mus[k] * g for k, g in {"bass": 0.7, "guitar": 0.75, "banjo": 0.55, "tri": 0.5, "brush": 0.5, "pad": 0.55, "box": 0.5, "drone": 0.7}.items())
mu = 0.85 * mu + 0.22 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["amb2"] * 0.9 + fx["foley"] * 0.95 + fx["bug"] * 1.0 + fx["hit"] * 1.0 + fx["trans"] * 0.7
sfx = 0.88 * sfx + 0.15 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = media(g, k)
mu = mu * (dbg(-12.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :] * (1 - (1 - gap) * 0.45)[None, :]
def to(x, L): return x * dbg(L - integrated(x))
vz, resto = to(voice, -16), to(mu, -25) + to(sfx, -26)
# palavra por palavra: onde o resto cobre a fala (500–4000 Hz, onde ela se entende), ele abaixa só o que falta para a voz ficar 3 dB acima (até 10 dB)
faixa = butter(4, [500, 4000], "band", fs=SR, output="sos"); fv, fr = (sosfiltfilt(faixa, x.mean(0)) for x in (vz, resto)); falta = np.zeros(N)
for w in W["words"]:
    i, j = ns(w["s"]), min(N, ns(w["e"])); d = 3.0 - 10 * np.log10((np.mean(fv[i:j] ** 2) + 1e-12) / (np.mean(fr[i:j] ** 2) + 1e-12))
    if d > 0: i, j = max(0, i - ns(0.05)), min(N, j + ns(0.05)); falta[i:j] = np.maximum(falta[i:j], min(d, 10.0))
resto = resto * (dbg(-1.0) ** media(falta, ns(0.07)))[None, :]
mix = vz + resto
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = media(np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), win)
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
f = ns(0.004); fo = ns(0.35); mix[:, -fo:] *= np.linspace(1, 0, fo)[None, :]; mix[:, -f:] *= np.linspace(1, 0, f)[None, :]; mix[:, :f] *= np.linspace(0, 1, f)[None, :]  # só tira o estalo: a música segue até o fim, a volta não pode ter buraco
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
