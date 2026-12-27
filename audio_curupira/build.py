# Som do "NESSE MUNDO" N02 (o rastro que fica mais longe), 27/12/2026, narrador "Voz 1". Tempos: src/videos/mundoCurupira/trajetos.ts (T) e planos.ts.
# Trilha própria: mata viva de dia com viola lenta, machadada seca com eco, o ASSOBIO de duas notas que vem de um lado, do outro e de cima (a marca dele),
# baião torto nos três "andou" (cada um mais lento e mais grave), noite de grilo e coruja, respiro quase mudo no escuro, kalimba nas mãozinhas,
# brasa e tema claro na revelação, respiro antes da última palavra, baião no fim.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from scipy.signal import butter, sosfiltfilt
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass, whistle, snare_roll
from sfx_gen import bird_chirps, breeze, whoosh, crickets, vox, vowel_track, babble, clink, rattle, stroll_step, bubbles
from tension import drone, stinger, riser, heartbeat, boom, owl, snip
W = json.load(open(f"{D}/words.json")); DUR = 60.04; N = ns(DUR); R = rng(1227)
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


# ---------------- marcas (as mesmas de src/videos/mundoCurupira/trajetos.ts)
T = dict(rastro=1.0, longe=2.97, mata=5.08, machado=8.85, golpe1=11.85, assobio=12.61, esquerda=13.52, direita=14.33, cima=15.1, golpe2=16.2, sumiu=17.05, golpe3=18.0, tombo=18.45, pegada=19.09,
         mesma=23.88, corte=24.16, tonto=26.95, rodando=29.15, voce=30.92, perto=32.45, puxao=34.55, ponta=36.4, chao=37.7, sopro=38.95, maos=40.35, pega=40.75, puxa=41.3, escuro=42.2,
         daqui=42.97, dali=43.89, nada=44.9, voltou=46.35, viu=49.55, cabelo=50.4, pes=52.87, mexe=53.4, tapa=55.75, eai=56.5, nome=58.33, assobio2=58.95, some=59.35)
CUTS = [1.62, 2.78, 5.5, 7.5, 12.2, 13.4, 14.2, 14.95, 15.65, 16.6, 17.55, 20.45, 21.6, 22.22, 22.72, 26.1, 27.5, 29.95, 31.15, 33.85, 34.9, 37.0, 38.15, 42.5, 43.55, 44.45, 45.35, 47.4, 48.8, 52.05, 55.55, 58.2]
SETS = [3.95, 9.36, 18.7, 23.4, 25.0, 46.1, 54.2, 56.3]
SILS = [(39.15, 40.3), (49.8, 50.2), (57.98, 58.3)]                                               # o escuro; antes do cabelo; antes do nome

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
def _assobio_saci(t0, vel=0.4, up=0, p=0.0, half=False):  # o tema do menino: 4 notas marotas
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
TEMA = [74, 81, 77, 79, 76, 77, 72, 74]                                                          # tema nosso: 8 notas em ré
def harpa(a, b, prog, bar=1.84, vel=0.6, dobra=True):                                            # dedilhado subindo e descendo
    t, i = a, 0; pat = [0, 1, 2, 3, 2, 1]
    while t < b - 0.05:
        ch = CH[prog[int((t - a) / bar) % len(prog)]]; m = ch[pat[i % 6]] + (12 if i % 12 >= 6 else 0)
        place(mus["guitar"], pan(pluck(m2f(m), vel * (1.1 if i % 6 == 0 else 0.72), R, 1.5, 0.7), -0.2 + 0.07 * (i % 6)), t)
        if dobra and i % 6 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.75 * vel, R, 1.2, 0.35, 0.22), 0), t)
        t += bar / 6; i += 1
def flauta(notas, vel=0.3, p=0.15): s0, y = whistle([(t0, d, m, vel) for t0, d, m in notas], R, breath=0.1); place(mus["pad"], pan(y, p), s0)
def tema(t0, st_=0.23, vel=0.22, up=0, p=0.15, n=8, inst=musicbox):
    for i in range(n): place(mus["box"], pan(inst(m2f(TEMA[i] + up), vel * (1.1 if i % 4 == 0 else 0.85), R, 1.5), p * (1 if i % 2 else -1)), t0 + i * st_)
def tambor(vel=0.6, f=74): d = 0.4; t = tt(d); return (np.sin(TAU * (f * t + 1.3 * (1 - np.exp(-t / 0.03)))) * np.exp(-t / 0.12) + lp(noise(d), 700, 2) * np.exp(-t / 0.018) * 0.45) * vel
def sininhos(t0, n=5, vel=0.12, m0=86, passo=0.07):
    for i in range(n): place(mus["box"], pan(glock(m2f(m0 + [0, 3, 7, 10, 12, 15, 19][i % 7]), vel * (1 - 0.08 * i), R, 1.2), -0.4 + 0.8 * i / max(1, n - 1)), t0 + i * passo)

def apito(t0, vel=0.42, p=0.0, up=0, cai=False):                                                  # o assobio dele: duas notas, a segunda comprida e escorregando
    a, b = (93, 88) if cai else (86, 93)
    s0, y = whistle([(t0, 0.2, a + up, vel), (t0 + 0.24, 0.52, b + up, vel)], R, breath=0.12); place(fx["bug"], pan(y, p), s0)
def feliz(t0, vel=0.3, p=0.0, passo=0.15):                                                         # ele passeando: a mesma terça, virada musiquinha
    s0, y = whistle([(t0 + i * passo, passo * (0.85 if m else 0.1), m, vel) for i, m in enumerate([86, 93, 91, 93, 90, 86, 88, 93]) if m], R, breath=0.1); place(fx["bug"], pan(y, p), s0)
def kalimba(a, b, notas, passo=0.23, vel=0.34):                                                    # lâmina de metal com caixinha: curiosidade
    t, i = a, 0
    while t < b - 0.08:
        m = notas[i % len(notas)]
        if m: place(mus["box"], pan(pluck(m2f(m), vel, R, 0.55, 0.85, 0.3), 0.3 * (1 if i % 2 else -1)), t); place(mus["box"], pan(musicbox(m2f(m + 12), vel * 0.35, R, 0.9), 0.2), t)
        t += passo; i += 1
def torto(a, b, tom, vel=0.8, lento=1.0):                                                          # baião de quem está perdido: manca e desafina
    t, i = a, 0; q = 0.155 * lento
    while t < b - 0.04:
        if i % 4 in (0, 3): place(mus["bass"], pan(pluck(m2f(38 + tom + (7 if i % 4 == 3 else 0)), 0.95 * vel, R, 0.35, 0.4, 0.22), 0), t)
        if i % 2: place(mus["guitar"], pan(pluck(m2f(62 + tom + [0, 3, 7, 6][i // 2 % 4]) * (1 + 0.008 * R.uniform(-1, 1)), 0.5 * vel, R, 0.3, 0.7), 0.2), t)
        place(mus["brush"], pan(brush(0.2 * vel, R, 0.1), -0.2), t + 0.02); t += q * (1.18 if i % 2 else 0.86); i += 1

mus["drone"] += fit(drone(DUR, R, 73.4, 0.5, 420)) * (env(0, 4.0, 0.05, 0.4) * 0.8 + env(11.9, 17.6, 0.3, 0.3) * 0.85 + env(23.9, 26.2, 0.2, 0.6) * 0.8 + env(32.0, 33.9, 0.3, 0.3) + env(38.95, 46.1, 0.3, 0.3) * 0.5 + env(48.8, 49.85, 0.3, 0.1) * 0.9)[None, :]
kalimba(0.02, 3.9, [62, 69, 65, 69, 62, 70, 65, 74], 0.25, 0.42); pads(0.0, 3.95, [[50, 57, 62], [46, 53, 62]], 2.0, 0.22, 700)
viola(3.98, 7.45, ["D", "G"], 1.75, 0.62); pads(3.98, 7.5, [[50, 57, 62, 66], [55, 59, 62, 67]], 1.75, 0.2, 1100); flauta([(4.35, 0.2, 86), (4.6, 0.2, 90), (4.85, 0.45, 93), (6.0, 0.2, 91), (6.25, 0.5, 86)], 0.2)
passinho(7.5, 9.36, ["D", "A"], 0.95); tema(9.4, 0.21, 0.2, 0, 0.2, 6); pads(9.36, 11.8, [[50, 57, 62, 65], [46, 53, 58, 65]], 1.25, 0.34, 1200)
passinho(10.5, 11.75, ["Dm"], 0.8)
for t0, m in ((12.75, 50), (13.55, 51), (14.35, 52), (15.1, 53)): place(mus["pad"], pad([m2f(m), m2f(m + 6), m2f(m + 12)], 0.78, 0.2, R, att=0.05, rel=0.3, warm=900), t0)
passinho(15.65, 16.15, ["Dm"], 0.9)
kalimba(18.95, 20.4, [74, 77, 81, 77, 79, 0], 0.24, 0.36); passinho(20.4, 21.55, ["D"], 0.95)
torto(21.6, 22.22, 0, 0.95, 1.0); torto(22.22, 22.72, -2, 0.95, 1.15); torto(22.72, 23.4, -5, 0.9, 1.45)
pads(25.1, 27.5, [[50, 57, 62, 65], [46, 53, 58, 65]], 1.25, 0.24, 700); kalimba(25.2, 27.4, [62, 0, 69, 0, 65, 0, 70, 0], 0.27, 0.26)
for i, t0 in enumerate(np.arange(27.5, 29.9, 0.26)):                                              # valsa tonta: a caixinha sobe e desce torta
    place(mus["box"], pan(musicbox(m2f([74, 81, 77, 73, 80, 76][i % 6] + 0.5 * np.sin(i * 1.3)), 0.26, R, 0.9), 0.6 * np.sin(i * 1.05)), t0)
    if i % 3 == 0: place(mus["bass"], pan(pluck(m2f(38 + [0, -1, -2][i // 3 % 3]), 0.8, R, 0.6, 0.35, 0.22), 0), t0)
passinho(30.0, 31.15, ["Dm"], 0.7); pads(31.15, 32.1, [[50, 56, 62]], 0.95, 0.24, 800)
passinho(33.85, 38.8, ["Dm", "A", "Dm"], 0.95); kalimba(35.0, 36.8, [62, 65, 69, 74, 77, 74], 0.115, 0.2)
kalimba(40.95, 45.9, [74, 0, 81, 77, 0, 79, 76, 0, 72, 77, 0, 74], 0.2, 0.36); pads(42.5, 46.0, [[50, 57, 62], [48, 55, 62]], 1.75, 0.13, 620)
pads(46.1, 47.6, [[50, 57, 62, 66]], 1.5, 0.34, 1500); sininhos(46.3, 7, 0.2, 86, 0.08)
passinho(47.4, 48.75, ["D", "D"], 0.9)
pads(50.2, 54.2, [[50, 57, 62, 66], [55, 59, 62, 67], [50, 57, 62, 66]], 1.4, 0.36, 1500); tema(50.3, 0.23, 0.26, 12); harpa(50.25, 54.1, ["D", "G"], 1.4, 0.55); sininhos(50.3, 7, 0.18, 86, 0.07)
baiao(54.2, 55.6, ["D"], 0.85, light=True); baiao(55.85, 57.95, ["G", "A"], 0.6, light=True)
baiao(T["nome"], DUR + 0.3, ["D", "D"], 1.0); sininhos(T["nome"], 7, 0.22, 86, 0.06); sininhos(T["some"] + 0.05, 7, 0.18, 90, 0.05)

# ---------------- ambiente
diaa = env(3.95, 22.3, 0.15, 0.6); mudo = env(11.9, 13.4, 0.05, 0.3) * 0.75; escuro = env(38.95, 40.2, 0.05, 0.2) * 0.6; noite = np.clip(1 - diaa, 0, 1) * (1 - escuro)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.16
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 1.1)) * 0.2 * (diaa * (1 - mudo))[None, :]                # a mata se cala depois da machadada
fx["amb"] += pan(cicada(DUR, 0.06), 0.3)[:, :N] * (diaa * (1 - mudo) * (1 - env(18.7, 23, 0.2, 0.2)))[None, :]
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.17 * noite[None, :]
for t0, v_, p in ((2.25, 0.16, -0.5), (25.35, 0.36, 0.5), (31.5, 0.14, -0.6), (45.5, 0.14, 0.6)): place(fx["amb"], pan(owl(R, v_), p), t0)
for tw in SETS: place(fx["trans"], st(whoosh(0.42, R, 0.2)), tw - 0.2)
for tw in CUTS: place(fx["trans"], st(whoosh(0.3, R, 0.07)), tw - 0.15)

# ---------------- efeitos, plano a plano
def machada(vel=0.9):                                                                             # machado na madeira: estalo, corpo grave e eco na mata
    d = 0.9; t = tt(d); seco = bp(noise(d), 1500, 6500, 2) * np.exp(-t / 0.007) + (np.sin(TAU * 165 * t) * 0.9 + np.sin(TAU * 410 * t) * 0.35) * np.exp(-t / 0.05) + lp(noise(d), 500, 2) * np.exp(-t / 0.04) * 0.7
    out = np.zeros((2, ns(1.6)))
    for a, g, p in ((0, 1, 0), (0.19, 0.22, -0.7), (0.36, 0.13, 0.7), (0.58, 0.07, -0.4)): place(out, pan((seco if a == 0 else lp(seco, 1500, 2)) * g * vel, p), a)
    return out
def pezinho(vel=0.2): d = 0.09; t = tt(d); return (lp(noise(d), 1400, 2) * np.exp(-t / 0.018) + np.sin(TAU * (260 + 500 * t / d) * t) * 0.35 * np.exp(-t / 0.03)) * vel      # pé descalço no barro
def bota(vel=0.3): d = 0.14; t = tt(d); return (lp(noise(d), 700, 2) * np.exp(-t / 0.03) + np.sin(TAU * 85 * t) * 0.5 * np.exp(-t / 0.04) + bp(noise(d), 1200, 4000, 2) * 0.25 * np.exp(-t / 0.05)) * vel
def carroca(d, vel=0.3): t = tt(d); return creak(1.0, d) * (0.4 + 0.6 * np.clip(np.sin(TAU * 2.1 * t), 0, 1)) * vel + lp(noise(d), 260, 2) * 0.8 * vel
def sopro(vel=0.5, d=0.32): t = tt(d); return bp(noise(d), 700, 5000, 2) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6 * vel
def palmada(vel=0.6): d = 0.15; t = tt(d); return (bp(noise(d), 900, 5500, 2) * np.exp(-t / 0.01) * 1.3 + np.sin(TAU * 210 * t) * np.exp(-t / 0.025) * 0.5) * vel
def folhas_voando(vel=0.6, d=0.8): t = tt(d); return bp(noise(d), 1800, 8000, 2) * np.exp(-t / 0.25) * (0.6 + 0.4 * np.abs(np.sin(TAU * 13 * t))) * np.clip(t / 0.02, 0, 1) * vel
place(fx["hit"], st(stinger(R, 0.28, 1.1, 147)), 0.0)
for i, t0 in enumerate(np.arange(0.08, 1.6, 0.36)): place(fx["foley"], pan(bota(0.4), 0.1), t0)
for i, t0 in enumerate(np.arange(1.66, 2.75, 0.105)): place(fx["foley"], pan(pezinho(0.55), -0.4 + 0.08 * i), t0)     # a câmera corre pelo rastro: pezinhos
for t0 in (2.9, 3.35): place(fx["foley"], pan(bota(0.22), 0.4), t0)
place(fx["hit"], pan(pop(0.3, 1100), -0.3), 3.1); apito(3.25, 0.14, -0.6)
for t0 in (4.3, 4.37, 4.45, 4.54, 4.62): place(fx["foley"], pan(flap(0.4), R.uniform(0, 0.6)), t0)
place(fx["foley"], pan(carroca(1.75, 0.5), 0.0), 5.6)
for t0 in np.arange(5.6, 7.4, 0.42): place(fx["foley"], pan(bota(0.3), 0.1), t0)
place(fx["hit"], pan(boing(0.16), -0.4), 6.7); place(fx["trans"], st(whoosh(0.3, R, 0.35)), 8.4); place(fx["foley"], pan(thud(0.5), 0.1), 8.68); place(fx["hit"], pan(ding(93, 0.34), 0.2), T["machado"]); place(fx["hit"], pan(clink(R, 2600, 0.25, 1.0) * 0.5, 0.2), T["machado"])
place(fx["hit"], st(riser(1.2, R, 0.16, 120, 700)), 9.5); place(fx["foley"], pan(rustle_(0.16, 0.9), 0), 9.6)
for k_, v_ in (("golpe1", 1.0), ("golpe2", 1.05), ("golpe3", 1.05)): place(fx["trans"], st(whoosh(0.26, R, 0.4)), T[k_] - 0.27); place(fx["hit"], machada(v_), T[k_]); place(fx["foley"], pan(clack(0.35), 0.2), T[k_] + 0.12)
place(fx["hit"], pan(boom(0.4, 52, 0.7), 0), T["golpe1"]); place(fx["hit"], st(stinger(R, 0.24, 1.0, 139)), 12.5)
apito(12.58, 0.42, 0.0); apito(13.5, 0.62, -0.92); apito(14.28, 0.62, 0.92, 0, True); apito(15.0, 0.6, 0.0, 5)
place(fx["foley"], pan(rustle_(0.5, 0.7), -0.8), 13.5); place(fx["foley"], pan(rustle_(0.5, 0.6), 0.8), 14.3); place(fx["foley"], pan(folhas_voando(0.5, 0.7), 0), 15.0); place(fx["hit"], pan(boing(0.14), -0.3), 13.45); place(fx["foley"], pan(puf(0.3), 0), 15.4)
place(fx["foley"], pan(rustle_(0.7, 0.75), -0.5), 16.68); place(fx["foley"], pan(crackle(0.6, 0.35), -0.5), 16.7); place(fx["hit"], pan(boom(0.45, 44, 1.0), 0), T["sumiu"]); place(fx["foley"], pan(thud(0.5), 0), 17.32)
place(fx["foley"], pan(creak(0.35, 0.3), 0), 18.1); place(fx["hit"], pan(rolha(0.45), 0), 18.34); place(fx["foley"], pan(thud(1.0), 0), T["tombo"]); place(fx["hit"], pan(boing(0.26), 0), T["tombo"] + 0.03)
place(fx["hit"], pan(plop(0.4, 800), 0), T["pegada"]); place(fx["hit"], pan(ding(86, 0.2), 0), T["pegada"] + 0.05); place(fx["hit"], pan(ding(93, 0.24), 0), 20.2)
for t0 in (20.6, 20.9, 21.2, 21.5, 21.72, 21.98): place(fx["foley"], pan(bota(0.42), 0), t0)
place(fx["foley"], pan(cuica(0.3, 0.26, 300, 640), 0), 22.3); place(fx["foley"], pan(bota(0.6), 0), 22.6); place(fx["foley"], pan(rustle_(0.35, 0.35), 0), 22.76); place(fx["foley"], pan(rustle_(0.3, 0.35), 0), 23.08); place(fx["foley"], pan(sniff(0.35), 0), 23.2)
place(fx["hit"], st(stinger(R, 0.4, 1.0, 147)), T["corte"]); place(fx["hit"], pan(boom(0.6, 46, 0.9), 0), T["corte"])
for t0 in (26.15, 26.42, 26.68): place(fx["foley"], pan(bota(0.3), 0.4), t0)
place(fx["foley"], pan(clank(0.25), 0.4), 26.5); place(fx["hit"], pan(cuica(0.5, 0.24, 520, 260), -0.3), T["tonto"] - 0.05)
redemoinho(28.85, 29.98, 0.5, 520, 1.7, 0.1, 0.12)
place(fx["hit"], pan(boing(0.2), 0.2), 31.0); place(fx["hit"], pan(ding(81, 0.2), 0), 31.25); place(fx["hit"], pan(ding(80, 0.2), 0), 31.5)
apito(32.4, 0.6, 0.55); apito(33.12, 0.4, 0.45, -1, True); place(fx["foley"], pan(rustle_(0.6, 1.1), 0.6), 32.45); place(fx["hit"], pan(heartbeat(3, 110, 0.5), 0), 32.1); place(fx["foley"], pan(puf(0.35), -0.1), 32.6)
place(fx["foley"], pan(corda(0.24, 0.3), 0), 34.3); place(fx["hit"], pan(snip(R, 0.35), 0), T["puxao"]); place(fx["foley"], pan(folhas_voando(0.7, 0.6), 0), T["puxao"]); place(fx["foley"], pan(thud(0.5), 0), T["puxao"] + 0.12)
for i, t0 in enumerate(np.arange(34.95, 36.25, 0.13)): place(fx["foley"], pan(corda(0.11, 0.35), 0.25 * (1 if i % 2 else -1)), t0)
place(fx["hit"], pan(pop(0.4, 700), 0), T["ponta"]); place(fx["foley"], pan(pezinho(0.5), 0), 36.65); place(fx["foley"], pan(pezinho(0.4), 0), 36.76)
place(fx["foley"], pan(thud(0.7), 0.1), T["chao"]); place(fx["foley"], pan(rustle_(0.2, 0.25), 0.1), T["chao"]); place(fx["foley"], pan(sniff(0.4), 0), 38.6); place(fx["hit"], pan(sopro(0.9), 0), T["sopro"] - 0.12); place(fx["hit"], pan(boom(0.35, 40, 0.8), 0), T["sopro"] + 0.1)
for t0 in (39.15, 39.3): place(fx["foley"], pan(tick(0.25, 1800), -0.2), t0)
place(fx["foley"], pan(rustle_(0.3, 0.45), 0.7), 40.05)
for i, t0 in enumerate((40.38, 40.5, 40.62)): place(fx["foley"], pan(pezinho(0.4), 0.5), t0)
place(fx["hit"], pan(pop(0.36, 900), 0.4), T["pega"]); place(fx["foley"], pan(rustle_(0.5, 0.9), 0.55), T["puxa"]); place(fx["foley"], pan(corda(0.8, 0.22), 0.5), T["puxa"]); place(fx["foley"], pan(rustle_(0.45, 0.5), 0.8), 41.95)
for t0 in (T["daqui"], T["dali"]): place(fx["foley"], pan(corda(0.25, 0.35), 0.1), t0 - 0.1); place(fx["hit"], pan(pop(0.2, 800), 0.1), t0)
for i in range(5): place(fx["foley"], pan(brush(0.6, R, 0.09), 0.3 * (1 if i % 2 else -1)), T["nada"] + i * 0.1)
place(fx["hit"], pan(cuica(0.35, 0.16, 420, 300), 0.1), 45.42); place(fx["foley"], pan(risinho(0.14, 3, 260), -0.3), 45.75)
place(fx["foley"], pan(rustle_(0.6, 0.8), -0.5), T["voltou"]); place(fx["hit"], st(riser(0.7, R, 0.14, 300, 2200)), 45.75)
for i, t0 in enumerate(np.arange(47.45, 48.75, 0.2)): place(fx["foley"], pan(step(0.55), -0.2 - 0.05 * i), t0)
place(fx["hit"], st(riser(1.0, R, 0.26, 200, 2000)), 48.75); place(fx["hit"], pan(boing(0.18), 0), T["viu"])
place(fx["foley"], pan(puf(0.6), 0.1), 50.2); place(fx["hit"], pan(boom(0.5, 48, 1.0), 0), 50.2); fx["foley"] += pan(fogo(DUR, 0.5), 0.1)[:, :N] * (env(50.2, 54.2, 0.05, 0.1) + 0.5 * env(56.3, 59.5, 0.1, 0.2))[None, :]
place(fx["hit"], pan(boing(0.26), 0.1), T["pes"]); place(fx["hit"], pan(ding(93, 0.28), 0.1), T["pes"])
for i, t0 in enumerate((53.4, 53.5, 53.6)): place(fx["foley"], pan(pop(0.18, 1000 + 200 * i), 0.1), t0)
feliz(54.25, 0.3, -0.4)
for i, t0 in enumerate(np.arange(54.25, 55.55, 0.2)): place(fx["foley"], pan(pezinho(0.5), -0.1 - 0.1 * i), t0)
for i, t0 in enumerate(np.arange(54.35, 55.55, 0.36)): place(fx["foley"], pan(bota(0.3), 0.1 + 0.15 * i), t0)
place(fx["hit"], pan(palmada(0.9), 0.1), T["tapa"]); place(fx["foley"], pan(laugh(0.3, 170, 4), -0.3), 55.82)
place(fx["hit"], pan(ding(86, 0.2), 0), T["eai"]); place(fx["bug"], pan(risinho(0.22, 4, 430), 0.1), 57.1)
place(fx["hit"], pan(rolha(0.7), 0), T["nome"]); place(fx["foley"], pan(corda(0.7, 0.3), 0), T["nome"] + 0.05); place(fx["hit"], pan(bell(0.3, 440), 0), T["nome"]); place(fx["hit"], pan(boom(0.4, 50, 0.8), 0), T["nome"])
apito(T["assobio2"], 0.6, 0.0); place(fx["trans"], st(whoosh(0.35, R, 0.5)), T["some"] - 0.2); place(fx["foley"], pan(folhas_voando(0.9, 0.7), 0), T["some"]); place(fx["foley"], pan(puf(0.6), 0), T["some"]); place(fx["foley"], pan(thud(0.3), 0), 59.8)
gap = np.ones(N)
for a, b in SILS: gap *= 1 - env(a, b, 0.12, 0.05) * (0.93 if a < 45 else 0.9)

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
f = ns(0.35); mix[:, -f:] *= np.cos(np.linspace(0, np.pi / 2, f))[None, :] ** 1.2  # fecho sem corte seco
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
