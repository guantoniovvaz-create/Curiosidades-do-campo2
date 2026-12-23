# Som do piloto "NESSE MUNDO" (Saci), 22/12/2026, narrador "Voz 1". Tempos: src/videos/mundoSaci/trajetos.ts (T) e planos.ts.
# Noite de roça: viola devagar, grilos e coruja; assobio de 4 notas = o menino (volta toda vez que ele apronta); passo miudinho
# de corda nas três noites; baião leve na gargalhada do Tonho; vento + coração na virada; silêncio de verdade; caixinha de música
# na garrafa; baião aberto na última fala e a rolha pulando.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from scipy.signal import butter, sosfiltfilt
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass, whistle, snare_roll
from sfx_gen import bird_chirps, breeze, whoosh, crickets, vox, vowel_track, babble, clink, rattle, stroll_step, bubbles
from tension import drone, stinger, riser, heartbeat, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 52.0; N = ns(DUR); R = rng(33)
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

BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "banjo", "tri", "brush", "pad", "box", "drone"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60], "E": [52, 56, 59, 64]}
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


# ---------------- marcas (as mesmas de src/videos/mundoSaci/trajetos.ts)
T = dict(corda=1.25, sete=4.84, esperando=6.07, sai=7.35, porteira=9.3, dedal=13.37, tesoura=13.79, chave=14.24, queimou=16.17, no=21.74,
         rato=23.35, tranca=26.14, rodou=27.85, risada=30.5, subiu=32.4, atras=33.4, peneira=36.04, jogou=37.42, emcima=37.86, enfiou=40.08,
         rolha=42.24, brasa=43.85, gorro=45.9, perna=47.0, eai=48.23, saci=50.07, poc=50.95)
CUTS = [3.68, 4.6, 5.9, 6.95, 12.85, 14.38, 16.1, 16.95, 19.3, 20.85, 22.25, 23.3, 24.6, 25.4, 26.3, 28.15, 29.2, 31.05, 31.65, 33.1, 34.55, 35.55, 36.45, 41.55, 45.55, 46.75]
SETS = [1.3, 2.72, 8.05, 9.0, 10.95, 15.0, 17.68, 27.15, 42.95, 48.05]
SIL = (38.72, 39.9)                                                                              # "Silêncio."

# ---------------- instrumentos e vozes do mundo
def viola(a, b, prog, bar=2.1, vel=0.6):  # moda de viola dedilhada, com a corda dobrada
    t, i = a, 0; pat = [0, 2, 3, 1, 3, 2]
    while t < b - 0.05:
        ch = CH[prog[int((t - a) / bar) % len(prog)]]; m = ch[pat[i % 6]]
        place(mus["guitar"], pan(pluck(m2f(m), vel * (1.1 if i % 6 == 0 else 0.7), R, 1.4, 0.55), -0.15), t)
        place(mus["guitar"], pan(pluck(m2f(m + 12) * 1.003, vel * 0.35, R, 1.1, 0.7), 0.25), t + 0.012); t += bar / 6; i += 1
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
def assobio(t0, vel=0.4, up=0, p=0.0, half=False):  # o tema do menino: 4 notas marotas
    ns_ = [(0, 0.13, 88), (0.15, 0.13, 91), (0.30, 0.13, 88), (0.46, 0.42, 95)]
    if half: ns_ = ns_[:2] + [(0.30, 0.3, 95)]
    s0, y = whistle([(t0 + a, d, m + up, vel) for a, d, m in ns_], R, breath=0.12); place(fx["bug"], pan(y, p), s0)
def risinho(vel=0.35, n_ha=6, base=420):  # risada de criança: aguda, solta
    per = 0.115; d = n_ha * per + 0.25; n = ns(d); t = np.arange(n) / SR; ph = (t % per) / per
    amp = np.clip(np.sin(np.pi * np.clip(ph / 0.7, 0, 1)), 0, 1) * (t < n_ha * per) * (1 - 0.35 * t / d)
    f0 = base * (1.3 - 0.35 * t / d + 0.12 * np.cos(TAU * ph))
    y = vox(f0, vowel_track(n, [(0, "i"), (d * 0.4, "a"), (d, "i")]), amp, R, 1.45, tilt=0.85, breath=0.35, fmax=7000)
    return (y + hp(noise(d), 2500) * amp * 0.12) * vel
def redemoinho(a, b, vel=0.4, f=700, giro=1.6, fi=0.15, fo=0.2):  # vento girando em volta de quem ouve
    d = b - a; t = tt(d); n = len(t); lfo = np.sin(TAU * giro * t); nz = noise(d)
    lo = bp(nz, f * 0.45, f * 1.1, 2); hi = bp(nz, f * 1.3, f * 3.2, 2); y = lo * (0.65 + 0.35 * lfo) + hi * (0.35 - 0.3 * lfo) * 0.7
    e = np.clip(t / max(fi, 1e-3), 0, 1) * np.clip((d - t) / max(fo, 1e-3), 0, 1); p = np.sin(TAU * giro * t + 0.8) * 0.6
    place(fx["amb2"], np.stack([y * e * np.sqrt((1 - p) / 2), y * e * np.sqrt((1 + p) / 2)]) * vel * 1.4, a)
def puf(vel=0.4): d = 0.3; t = tt(d); return (bp(noise(d), 900, 5000, 2) * np.exp(-t / 0.05) + np.sin(TAU * np.cumsum(500 + 1500 * t / d) / SR) * 0.35 * np.exp(-t / 0.06)) * vel
def cuica(d=0.35, vel=0.3, a=300, b=620): t = tt(d); f = a + (b - a) * np.sin(np.pi * t / d); x = np.sign(np.sin(TAU * np.cumsum(f) / SR)); return bp(x, 350, 2200, 2) * np.sin(np.pi * t / d) ** 0.7 * vel
def corda(d, vel=0.25): t = tt(d); return lp(np.sign(np.sin(TAU * np.cumsum(90 + 50 * t / d + 10 * np.sin(TAU * 6 * t)) / SR)) * (0.5 + 0.5 * np.sin(TAU * 23 * t)) + noise(d) * 0.3, 1500, 2) * np.sin(np.pi * t / d) * vel
def rolha(vel=0.8): d = 0.2; t = tt(d); return (np.sin(TAU * np.cumsum(420 + 900 * np.exp(-t / 0.012)) / SR) * np.exp(-t / 0.03) + bp(noise(d), 1500, 6000, 2) * np.exp(-t / 0.01) * 0.6) * vel
def fogo(d, vel=0.2):
    y = lp(noise(d), 700, 2) * 0.25
    for k in range(int(d * 22)): i = R.integers(0, ns(d) - 400); y[i:i + 300] += hp(R.standard_normal(300), 2000) * np.exp(-np.arange(300) / 40) * R.uniform(0.3, 1.2)
    return y * vel
def relincho(vel=0.25):  # cavalo bufando
    d = 0.5; t = tt(d); return bp(noise(d), 200, 1600, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 27 * t))) * np.sin(np.pi * t / d) ** 0.7 * vel
def vidro(vel=0.25, f=2300): d = 0.6; t = tt(d); return (np.sin(TAU * f * t) + 0.5 * np.sin(TAU * f * 2.76 * t)) * np.exp(-t / 0.12) * vel

# ---------------- música
fx = {k: np.zeros((2, N)) for k in ["amb", "amb2", "foley", "bug", "hit", "trans"]}
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 360)) * (env(0, 2.7, 0.05, 0.3) + env(27.15, 38.2, 0.6, 0.15) * 1.25)[None, :]
viola(0.0, 2.7, ["Am", "E"], 1.35, 0.62)
pads(2.72, 7.3, [[45, 52, 57, 60], [41, 48, 53, 57]], 2.3, 0.2, 700); box_line(2.8, 4.8, [76, 0, 72, 0, 69, 0, 71, 0], 0.26, 0.17)
for i in range(7): place(mus["box"], pan(glock(m2f([69, 71, 72, 74, 76, 77, 80][i]), 0.24, R, 1.0), (i - 3) * 0.12), T["sete"] + i * 0.15)   # um ano por nó
viola(7.45, 10.95, ["Am", "Am", "E"], 1.4, 0.55)
passinho(10.95, 22.2, ["Am", "Am", "E", "Am"], 0.85)
baiao(22.25, 26.3, ["C", "G", "C"], 0.8, light=True)
for t0 in np.arange(28.2, 37.3, BEAT): place(mus["bass"], pan(zabumba(0.34 + 0.4 * (t0 - 28.2) / 9.1), 0), t0)                             # a zabumba chegando
for t0 in np.arange(32.4, 37.3, BEAT / 2): place(mus["brush"], pan(brush(0.16 + 0.14 * (t0 - 32.4) / 5, R, 0.15), 0.1), t0 + BEAT / 4)
for i, t0 in enumerate(np.arange(28.2, 37.2, BEAT)): place(mus["guitar"], pan(pluck(m2f([45, 48, 47, 44][i % 4]), 0.6, R, 0.5, 0.45), -0.1), t0)
pads(29.2, 37.6, [[45, 52, 57, 60], [44, 50, 53, 59], [45, 51, 57, 60]], 2.8, 0.2, 620)
passinho(40.0, 42.9, ["Am", "E"], 0.6)
pads(42.95, 48.2, [[45, 52, 57, 64], [41, 48, 57, 65], [43, 50, 59, 67]], 1.8, 0.24, 950); box_line(43.9, 48.0, [81, 76, 72, 76, 84, 77, 72, 77, 83, 79, 74, 79], 0.23, 0.2, 0.15)
baiao(48.05, DUR + 0.3, ["C", "G", "C", "C"], 1.05)

# ---------------- ambiente
fora = np.ones(N)
for a, b in [(10.95, 17.65), (5.9, 6.95), SIL]: fora *= 1 - env(a, b, 0.05, 0.08)
dia = env(17.68, 27.1, 0.1, 0.1)
fx["amb"] += fit(crickets(DUR + 0.1, R, 3)) * 0.13 * (fora * (1 - dia) + 0.25 * env(10.95, 17.65, 0.1, 0.1))[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.5)) * 0.13 * dia[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.13 * fora[None, :]
place(fx["amb"], pan(owl(R, 0.22), -0.5), 2.9); place(fx["amb"], pan(owl(R, 0.16), 0.5), 10.1); place(fx["amb"], pan(rooster(0.16), -0.5), 17.8)
for tw in SETS: place(fx["trans"], st(whoosh(0.42, R, 0.22)), tw - 0.2)
for tw in CUTS: place(fx["trans"], st(whoosh(0.3, R, 0.08)), tw - 0.15)

# ---------------- efeitos, plano a plano
redemoinho(0.0, 1.9, 0.5, 750, 2.2, 0.02, 0.3); place(fx["foley"], pan(corda(1.2, 0.3), -0.2), 0.05)                                    # o laço no vento
place(fx["foley"], pan(puf(0.35), 0), T["corda"]); place(fx["foley"], pan(rustle_(0.35, 0.35), 0), T["corda"] + 0.1); place(fx["foley"], pan(thud(0.4), 0), 1.88)
assobio(1.95, 0.42, 0, 0.3); place(fx["hit"], st(stinger(R, 0.3, 1.1, 110)), 0.0)
place(fx["foley"], pan(rustle_(0.15, 1.2), 0.3), 2.9); place(fx["foley"], pan(creak(0.1, 0.6), -0.3), 3.1)                               # bambu rangendo
place(fx["foley"], pan(heartbeat(2, 92, 0.35), 0), 3.75); place(fx["foley"], pan(heartbeat(2, 88, 0.45), 0), 5.92)
place(fx["hit"], pan(pop(0.22, 1300), -0.1), T["esperando"]); place(fx["hit"], pan(pop(0.18, 1500), 0.1), T["esperando"] + 0.36)      # abriu os olhos
place(fx["foley"], pan(crackle(0.4, 0.35), 0), 6.95); place(fx["hit"], pan(knock(0.7), 0), T["sai"]); place(fx["hit"], pan(rolha(0.4), 0), T["sai"] + 0.01)
redemoinho(7.35, 10.7, 0.42, 850, 2.0, 0.05, 0.5); assobio(7.6, 0.36, 0, 0.4)
place(fx["foley"], pan(creak(0.25, 0.5), -0.1), T["porteira"]); place(fx["foley"], pan(thud(0.5), -0.1), 9.92); place(fx["foley"], pan(clack(0.25), -0.2), 9.95)
place(fx["foley"], pan(clank(0.1), 0.1), 10.25)
place(fx["foley"], pan(snore(2.4, 0.22), -0.3), 10.95); place(fx["foley"], pan(risinho(0.12, 3, 460), 0.5), 12.1)                        # o vulto na parede
for i, k in enumerate(["dedal", "tesoura", "chave"]):
    place(fx["hit"], pan(puf(0.45), (i - 1) * 0.35), T[k]); place(fx["hit"], pan(ding([84, 88, 91][i], 0.16), (i - 1) * 0.35), T[k] + 0.02)
place(fx["foley"], pan(clink(R, 1900, 0.2, 1.0) * 0.5, 0), T["tesoura"] - 0.05)
place(fx["hit"], pan(boing(0.22), 0), 14.42); place(fx["foley"], pan(risinho(0.14, 4, 450), -0.5), 14.5)
for t0 in np.arange(15.05, 16.1, 0.09): place(fx["foley"], pan(clank(0.1 + 0.12 * (t0 - 15.05)), 0.2), t0 + R.uniform(0, 0.02))          # a tampa batendo
place(fx["foley"], pan(bubbles(1.1, R, 18) * 0.25, 0.2), 15.0); place(fx["foley"], pan(fogo(2.6, 0.25), 0.2), 15.0)
place(fx["hit"], pan(clank(0.6), 0.2), T["queimou"]); place(fx["hit"], pan(boom(0.5, 55, 0.6), 0), T["queimou"]); place(fx["foley"], pan(puf(0.6), 0.2), T["queimou"] + 0.02); place(fx["foley"], pan(clank(0.35), 0.4), 16.7)
sad_trombone(16.85, 0.13)
place(fx["foley"], pan(relincho(0.3), -0.3), 18.3)
for i in range(5): place(fx["hit"], pan(glock(m2f([76, 79, 81, 84, 88][i]), 0.13, R, 0.7), -0.3 + i * 0.15), 19.5 + i * 0.17)            # as tranças, uma por uma
place(fx["foley"], pan(corda(1.2, 0.32), -0.2), 20.95); place(fx["foley"], pan(crackle(0.9, 0.08), 0), 21.1); place(fx["hit"], pan(boing(0.28), -0.2), T["no"] + 0.3)
place(fx["foley"], pan(laugh(0.34, 150, 7), 0.25), 22.3); place(fx["foley"], pan(laugh(0.2, 140, 4), 0.25), 24.05)
place(fx["hit"], pan(ding(79, 0.12), -0.2), 24.7); place(fx["foley"], pan(relincho(0.26), -0.1), 25.9)
place(fx["hit"], pan(zipper(0.12, 0.35), 0.2), 26.55); place(fx["hit"], st(boom(0.5, 45, 1.0)), 26.5)                                     # o riso murcha
redemoinho(27.3, 38.0, 0.62, 620, 1.5, 1.4, 0.12); place(fx["foley"], pan(creak(0.18, 0.7), -0.5), 27.4); place(fx["foley"], pan(rustle_(0.3, 1.0), 0.3), 27.8)
place(fx["hit"], st(riser(1.3, R, 0.28, 180, 1800)), 29.1); place(fx["hit"], st(stinger(R, 0.36, 1.2, 147)), 29.62)                       # dois olhos no vento
place(fx["bug"], pan(risinho(0.62, 7, 430), 0), T["risada"] - 0.02); place(fx["bug"], pan(risinho(0.22, 5, 470), -0.6), T["risada"] + 0.45)
place(fx["hit"], st(boom(0.6, 42, 1.0)), 31.05)
place(fx["foley"], pan(cuica(0.5, 0.28, 280, 700), 0.2), T["subiu"]); assobio(T["subiu"] + 0.35, 0.3, 0, 0.2, True)
for t0 in np.arange(33.12, 34.5, 0.19): place(fx["foley"], pan(run_step(0.3), (t0 - 33.8) * 0.6), t0)
for t0 in np.arange(34.6, 35.5, 0.19): place(fx["foley"], pan(run_step(0.12), 0.5 - (t0 - 34.6)), t0)
place(fx["foley"], pan(clack(0.3), -0.3), T["peneira"]); place(fx["foley"], pan(rustle_(0.2, 0.25), -0.3), T["peneira"] + 0.05)
place(fx["foley"], pan(heartbeat(3, 110, 0.5, 0.3), 0), 36.0)
place(fx["hit"], st(whoosh(0.44, R, 0.55)), T["jogou"] - 0.02); place(fx["hit"], pan(thud(1.0), 0.1), T["emcima"]); place(fx["hit"], pan(boom(0.7, 50, 0.7), 0), T["emcima"]); place(fx["foley"], pan(clack(0.5), 0.1), T["emcima"] + 0.01)
for t0 in np.arange(37.98, 38.6, 0.055): place(fx["foley"], pan(clack(0.2 * (38.68 - t0) / 0.7), 0.1), t0)                                 # a peneira tremendo e parando
place(fx["foley"], pan(vidro(0.1, 1900), -0.2), 40.1); place(fx["foley"], pan(rustle_(0.2, 1.1), -0.1), 40.12)                            # a garrafa raspando no chão
place(fx["foley"], pan(puf(0.3), 0), 41.32); place(fx["foley"], pan(risinho(0.12, 3, 500), 0), 41.4)
place(fx["foley"], pan(corda(0.35, 0.2), -0.1), T["rolha"] - 0.32); place(fx["hit"], pan(rolha(0.5), -0.1), T["rolha"] + 0.05); place(fx["foley"], pan(vidro(0.16, 2100), -0.1), T["rolha"] + 0.07)
redemoinho(42.3, 43.6, 0.12, 1800, 3.0, 0.1, 0.3)                                                                                        # o ventinho preso no vidro
place(fx["foley"], pan(match(0.4), 0), T["brasa"] - 0.03); place(fx["foley"], pan(fogo(4.0, 0.06), 0), T["brasa"] + 0.1); place(fx["hit"], pan(ding(88, 0.18), 0), T["brasa"] + 0.12)
place(fx["hit"], pan(ding(84, 0.2), -0.1), T["gorro"]); place(fx["hit"], pan(ding(91, 0.2), 0.1), T["gorro"] + 0.1)
place(fx["hit"], pan(boing(0.2), 0), T["perna"] + 0.1); place(fx["foley"], pan(vidro(0.14, 1700), 0), T["perna"] + 0.42)                  # um pulinho no fundo da garrafa
place(fx["hit"], pan(ding(88, 0.22), 0), T["eai"]); assobio(48.55, 0.26)
place(fx["hit"], pan(pop(0.2, 1500), 0), 50.4)
place(fx["hit"], pan(rolha(1.1), 0), T["poc"]); place(fx["hit"], st(whoosh(0.7, R, 0.5)), T["poc"] - 0.05); redemoinho(T["poc"], DUR, 0.5, 900, 2.6, 0.02, 0.15)
place(fx["bug"], pan(risinho(0.6, 7, 440), 0.1), T["poc"] + 0.12)
gap = 1 - env(SIL[0], SIL[1], 0.12, 0.05) * 0.97

# ---------------- mixagem (metas do canal)
def media(x, k):  # média móvel de k amostras (igual a np.convolve(..., "same"), mas em segundos)
    c = np.cumsum(np.concatenate([[0.0], np.pad(x, (k // 2, k - 1 - k // 2))])); return (c[k:] - c[:-k]) / k
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.4, 5)
mu = sum(mus[k] * g for k, g in {"bass": 0.7, "guitar": 0.75, "banjo": 0.55, "tri": 0.5, "brush": 0.5, "pad": 0.55, "box": 0.5, "drone": 0.7}.items())
mu = 0.85 * mu + 0.22 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["amb2"] * 0.9 + fx["foley"] * 0.95 + fx["bug"] * 1.0 + fx["hit"] * 1.0 + fx["trans"] * 0.7
sfx = 0.88 * sfx + 0.15 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = media(g, k)
mu = mu * (dbg(-12.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :] * gap[None, :]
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
f = ns(0.35); mix[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f))[None, :] ** 1.2  # fecho sem corte seco
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
