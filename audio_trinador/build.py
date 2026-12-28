# Som do reel da BERGVANN "Barril quebrado enche?!" (28/12/2026), narrador "Voz 1". Tempos: src/videos/trinador/trajetos.ts (T) e planos.ts.
# Baião de laranjal na abertura; sanfoninha de aposta; três escaladas com a mesma "queda" de água (balde, dez, caminhão-pipa), cada uma maior;
# silêncio curto quando o doutor arranca a folha; caixinha de música no barrilão de tábuas; martelo, água subindo e o banho; fim quente na bula e na logo.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from scipy.signal import butter, sosfiltfilt
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass, whistle, snare_roll
from sfx_gen import bird_chirps, breeze, whoosh, crickets, vox, vowel_track, babble, clink, rattle, stroll_step, bubbles, splash_big, water_bed
from tension import drone, stinger, riser, heartbeat, boom, owl, snip
W = json.load(open(f"{D}/words.json")); DUR = 1828 / 30; N = ns(DUR); R = rng(2812)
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

BPM = 118.0; BEAT = 60 / BPM; BAR = 4 * BEAT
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


# ---------------- cortes (planos.ts)
SETS = [4.38, 9.3, 11.05, 17.05, 22.5, 26.45, 30.55, 36.4, 43.45, 47.0, 51.25, 53.85, 56.05]
CUTS = [1.5, 2.3, 3.1, 5.9, 7.65, 12.5, 13.62, 14.6, 15.55, 18.2, 19.95, 21.0, 23.8, 25.05, 28.05, 32.95, 34.6, 37.85, 39.45, 41.55, 44.95, 48.35, 49.7, 52.4]
RESPIRO = (26.1, 26.5)

# ---------------- música
fx = {k: np.zeros((2, N)) for k in ["amb", "amb2", "foley", "bug", "hit", "trans"]}
baiao(0.0, 4.3, ["G", "C"], 1.0); place(mus["bass"], pan(zabumba(0.5), 0), 0.0)
for t0 in np.arange(0, 4.1, BEAT * 1.5): place(mus["bass"], pan(zabumba(0.35), 0), t0)
baiao(4.38, 9.25, ["Em", "Am", "D"], 0.7, light=True)
passinho(9.35, 13.6, ["Am", "E"], 0.85)
baiao(13.65, 17.0, ["C", "G", "D"], 0.95)                                                          # a aposta: animado
baiao(17.1, 19.9, ["G", "D"], 0.6, light=True); baiao(19.95, 22.45, ["Am", "E"], 0.8, banjo=False); baiao(22.5, 26.05, ["Dm", "E"], 1.0)
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 380)) * env(20.0, 26.1, 1.5, 0.08)[None, :]
pads(26.55, 30.5, [[45, 52, 57, 60], [43, 50, 55, 59]], 2.0, 0.24, 800)
box_line(28.9, 30.5, [76, 79, 83, 88], BEAT * 0.75, 0.22, 0.2)
box_line(30.6, 36.3, [79, 83, 86, 83, 88, 86, 83, 79], BEAT / 2, 0.27, 0.3); pads(30.6, 36.35, [[55, 62, 67, 71], [52, 59, 64, 67], [48, 55, 64, 67]], 1.95, 0.24, 1300)
passinho(36.45, 43.4, ["Am", "Em", "D", "G"], 0.75); pads(36.45, 43.4, [[45, 52, 57, 60], [50, 57, 62, 66]], 1.75, 0.15, 900)
baiao(43.5, 47.0, ["C", "G"], 0.75, light=True); baiao(47.0, 51.2, ["F", "C"], 0.8, light=True)
baiao(51.25, 55.4, ["G", "C", "D"], 1.0)
for t0 in np.arange(51.3, 55.2, BEAT * 1.5): place(mus["bass"], pan(zabumba(0.35), 0), t0)
baiao(56.1, 59.2, ["C", "G"], 0.65, light=True); pads(56.1, 59.3, [[48, 55, 60, 64], [43, 50, 55, 59]], 1.6, 0.18, 1000)
for i, m in enumerate([55, 62, 67, 71, 74]): place(mus["guitar"], pan(pluck(m2f(m), 0.6, R, 1.7, 0.7), -0.2 + 0.1 * i), 59.2 + i * 0.045)   # acorde da logo
pads(59.2, 60.9, [[43, 55, 62, 67, 71]], 1.7, 0.26, 1200)

# ---------------- ambiente
galp = env(36.4, 44.95, 0.05, 0.05); fora = 1 - galp
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.35)) * 0.16 * fora[None, :]; fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.11 * fora[None, :]
fx["amb2"] += fit(bird_chirps(DUR + 0.1, R, 0.2)) * 0.05 * galp[None, :]
wb = fit(water_bed(DUR + 0.1, R, 0.6, 0.5))
for a, b, g in [(0.0, 4.3, 0.55), (18.5, 19.95, 0.5), (19.95, 22.5, 0.7), (22.5, 23.9, 0.45), (23.9, 26.3, 1.25), (27.9, 30.4, 0.16), (35.6, 36.35, 0.45), (55.2, 56.4, 0.5)]: fx["amb2"] += wb * g * env(a, b, 0.12, 0.2)[None, :]
for tw in SETS: place(fx["trans"], st(whoosh(0.4, R, 0.2)), tw - 0.2)
for tw in CUTS: place(fx["trans"], st(whoosh(0.28, R, 0.08)), tw - 0.14)
def tchibum(vel, d=1.1): x = np.asarray(splash_big(R), float); x = x if x.ndim == 1 else x.mean(0); x = x[:ns(d)].copy(); k = ns(0.3); x[-k:] *= np.linspace(1, 0, k); return x / max(1e-9, np.abs(x).max()) * vel
def baldada(t0, vel, p=0.0): place(fx["foley"], pan(pour(0.42, vel * 0.7), p), t0); place(fx["hit"], pan(tchibum(vel, 0.6), p), t0 + 0.1); place(fx["foley"], pan(clank(vel * 0.4), p), t0 - 0.06)
def jorro(d, vel): return (bp(noise(d), 300, 3500, 2) * 0.8 + lp(noise(d), 250, 2) * 0.9) * (0.85 + 0.15 * np.sin(TAU * 9 * tt(d))) * np.clip(tt(d) / 0.12, 0, 1) * np.clip((d - tt(d)) / 0.15, 0, 1) * vel
def motor(d, vel): t = tt(d); f = 42 + 8 * np.sin(TAU * 0.8 * t); return lp(np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.6 + 0.4 * np.sin(TAU * 21 * t)) + noise(d) * 0.35, 420, 2) * np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.3, 0, 1) * vel
def espirro(vel=0.4): d = 0.32; t = tt(d); return (bp(noise(d), 1200, 7000, 2) * np.exp(-((t - 0.07) / 0.05) ** 2) * 1.3 + bp(noise(d), 600, 2600, 2) * np.exp(-((t - 0.16) / 0.07) ** 2) * 0.5) * vel

# ---------------- efeitos
# s01–s04 o balde no barril que vaza, a gargalhada do Tonho
baldada(0.12, 0.55, -0.15); place(fx["bug"], pan(laugh(0.26, 150, 6), 0.35), 0.55); place(fx["foley"], pan(rustle_(0.16, 0.5), 0), 1.55); place(fx["bug"], pan(cuica(0.4, 0.14, 420, 240), 0), 1.75)
place(fx["trans"], pan(whoosh(0.3, R, 0.25), 0.1), 2.55); place(fx["hit"], pan(ding(84, 0.16), 0), 2.72); baldada(3.15, 0.5, -0.1); place(fx["hit"], pan(knock(0.5), 0.1), 3.7); place(fx["foley"], pan(jorro(0.55, 0.32), 0.15), 3.74)
# s05–s07 pá, carroças, folha amarela
for t0 in [4.62, 5.2]: place(fx["foley"], pan(rustle_(0.36, 0.3), -0.1), t0); place(fx["foley"], pan(thud(0.28), -0.1), t0 + 0.24)
for i, t0 in enumerate([6.35, 6.49, 7.0]): place(fx["hit"], pan(thud(0.5), -0.35 + 0.35 * i), t0); place(fx["foley"], pan(rustle_(0.3, 0.35), -0.35 + 0.35 * i), t0)
place(fx["bug"], pan(cuica(0.45, 0.17, 460, 230), 0), 8.72); place(fx["foley"], pan(rustle_(0.13, 0.7), 0.1), 7.9)
# s08–s09 o barril chega rolando
t = tt(1.45); place(fx["foley"], pan(lp(noise(1.45), 320, 2) * (0.55 + 0.45 * np.sin(TAU * 5.2 * t)) * np.sin(np.pi * t / 1.45) ** 0.5 * 0.75, -0.2), 9.35)
place(fx["hit"], pan(thud(0.7), 0), 10.8); place(fx["foley"], pan(knock(0.35), 0), 10.82); place(fx["foley"], pan(knock(0.45), 0.1), 11.53); place(fx["foley"], pan(knock(0.5), 0.1), 11.82)
# s10–s13 o balde muda de mão, a risada, o boné
place(fx["foley"], pan(clank(0.32), 0), 12.9); place(fx["bug"], pan(boing(0.14), 0.1), 13.25); place(fx["bug"], pan(laugh(0.4, 150, 7), 0.2), 13.7)
place(fx["foley"], pan(rustle_(0.24, 0.2), 0.2), 14.65); place(fx["trans"], pan(whoosh(0.3, R, 0.25), 0.2), 14.85); place(fx["hit"], pan(clack(0.5), 0.1), 15.11); place(fx["hit"], pan(ding(91, 0.18), 0.1), 15.13); place(fx["hit"], pan(pop(0.3, 900), 0.1), 16.41)
# s14–s15 um balde; a água acha a tábua curta
baldada(17.42, 0.6, 0.15); place(fx["hit"], pan(plop(0.5, 520), 0.1), 18.5); place(fx["foley"], pan(jorro(1.35, 0.3), 0.2), 18.55); place(fx["bug"], pan(cuica(0.35, 0.16, 420, 240), 0.2), 19.44)
# s16–s17 dez baldes
for i in range(10): place(fx["foley"], pan(clank(0.26), -0.5 + 0.1 * i), 20.0 + 0.08 * i)
for t0 in [20.05, 20.4, 20.74]: baldada(t0, 0.48, R.uniform(-0.2, 0.2))
place(fx["foley"], pan(jorro(1.4, 0.42), 0.2), 21.02); place(fx["foley"], pan(plop(0.4, 380), 0), 21.12); place(fx["bug"], pan(cuica(0.4, 0.2, 400, 200), 0.2), 21.95)
# s18–s20 o caminhão-pipa
place(fx["foley"], pan(motor(1.5, 0.55), 0.35), 22.45)
for t0 in [22.62, 22.98, 23.34]: place(fx["bug"], pan(np.sin(TAU * 1050 * tt(0.17)) * np.clip(tt(0.17) / 0.01, 0, 1) * np.clip((0.17 - tt(0.17)) / 0.02, 0, 1) * 0.12, 0.4), t0)
place(fx["hit"], pan(clank(0.45), 0.2), 23.78); place(fx["hit"], st(riser(0.8, R, 0.26, 160, 1500)), 23.1); place(fx["foley"], pan(jorro(2.35, 0.75), 0), 23.88); place(fx["hit"], st(boom(0.4, 50, 0.9)), 23.95)
place(fx["hit"], pan(tchibum(0.6, 1.0), 0.1), 24.35); place(fx["hit"], pan(tchibum(0.4, 0.8), 0.2), 25.1); place(fx["hit"], st(stinger(R, 0.3, 0.9, 147)), 25.64); sad_trombone(25.62, 0.07)
# s21–s22 a folha na tábua curta
place(fx["foley"], pan(rustle_(0.2, 0.4), -0.1), 26.75); place(fx["hit"], pan(tick(0.45, 1800), -0.1), 27.1); place(fx["foley"], pan(rustle_(0.16, 0.25), 0), 27.14)
place(fx["hit"], pan(ding(86, 0.26), 0), 28.98); place(fx["hit"], pan(ding(91, 0.2), 0.15), 29.6); sininhos(29.62, 5, 0.12, 88, 0.06)
# s23–s25 o barrilão de tábuas
for i in range(7): place(fx["hit"], pan(knock(0.42), -0.6 + 0.2 * i), 33.15 + 0.2 * i - 0.02); place(mus["box"], pan(musicbox(m2f([72, 74, 76, 67, 77, 79, 71][i]), 0.24, R, 0.9), -0.6 + 0.2 * i), 33.15 + 0.2 * i)
place(fx["foley"], pan(pour(1.05, 0.34), 0), 34.62); place(fx["hit"], pan(plop(0.55, 460), 0), 35.65); place(fx["foley"], pan(jorro(0.65, 0.3), 0), 35.68)
# s26–s29 a análise e as dez folhas
place(fx["foley"], pan(page(0.4), -0.1), 36.6); place(fx["foley"], pan(page(0.3), 0), 37.7)
for t0 in [38.38, 38.82]: place(fx["hit"], pan(knock(0.4), 0.1), t0); place(fx["hit"], pan(ding(81, 0.14), 0.1), t0 + 0.01)
for i in range(4): place(fx["hit"], pan(pop(0.45, 760 - 70 * i), -0.4 + 0.2 * i), 41.62 + 0.16 * i); place(fx["foley"], pan(rustle_(0.16, 0.14), -0.4 + 0.2 * i), 41.62 + 0.16 * i)
place(fx["bug"], pan(cuica(0.35, 0.13, 420, 260), 0), 42.95)
# s30–s31 MZ e o pulverizador
place(fx["hit"], pan(thud(0.6), 0), 44.1); place(fx["foley"], pan(rustle_(0.26, 0.3), 0), 44.1); place(fx["hit"], pan(ding(88, 0.18), 0), 44.55)
for t0 in [45.1, 45.75, 46.4]: place(fx["foley"], pan(spray(0.55, 0.3), -0.2), t0)
sininhos(46.47, 4, 0.1, 86, 0.07)
# s32–s34 soja, grão, K MAX
place(fx["foley"], pan(rustle_(0.2, 1.1), 0.2), 47.1)
for i in range(3): place(fx["hit"], pan(cuica(0.3, 0.15, 300 + 60 * i, 620 + 60 * i), -0.2 + 0.2 * i), 48.75 + 0.24 * i); place(fx["hit"], pan(pop(0.36, 620 + 120 * i), -0.2 + 0.2 * i), 49.0 + 0.24 * i)
place(fx["foley"], pan(rustle_(0.24, 0.3), 0), 50.05); place(fx["hit"], pan(ding(88, 0.18), 0), 50.6)
# s35–s37 martelo, água até a boca, o banho
place(fx["hit"], pan(knock(0.75), 0.15), 51.56); place(fx["hit"], pan(knock(0.85), 0.15), 51.97); place(fx["hit"], pan(ding(91, 0.16), 0.1), 52.0)
place(fx["foley"], pan(pour(1.3, 0.42), 0), 52.12); place(fx["hit"], pan(plop(0.5, 900), 0), 53.5); place(fx["foley"], pan(creak(0.3, 0.6), 0.2), 54.7); place(fx["hit"], st(riser(0.65, R, 0.3, 200, 1800)), 54.72)
place(fx["hit"], pan(boing(0.2), 0.2), 54.76); place(fx["foley"], pan(jorro(0.75, 0.7), 0.15), 55.12); place(fx["hit"], pan(tchibum(1.0, 1.3), 0.2), 55.36); place(fx["hit"], st(boom(0.5, 50, 0.9)), 55.38); place(fx["bug"], pan(laugh(0.24, 160, 5), -0.35), 55.75)
# s38 o rótulo, o espirro; a logo
for t0 in [56.3, 56.7, 57.15, 57.5]: place(fx["foley"], pan(plop(0.14), 0.4), t0)
place(fx["foley"], pan(tick(0.3, 1500), 0), 56.87); place(fx["bug"], pan(espirro(0.3), 0.4), 58.1); sininhos(59.25, 6, 0.13, 86, 0.07)
gap = 1 - env(*RESPIRO, 0.12, 0.06) * 0.9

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
f = ns(0.004); mix[:, :f] *= np.linspace(0, 1, f)[None, :]; f = ns(0.7); mix[:, -f:] *= (np.linspace(1, 0, f) ** 1.5)[None, :]
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
