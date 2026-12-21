# Som do piloto 3 "MANGA COM LEITE" (20/12/2026, narração única na Voz 1). Tempos: src/videos/viralManga3/ViralManga3.tsx.
# Noite de suspense (pads, caixinha de música, grilos, reza, relógio, sino da meia-noite, trena), baião cômico na aposta,
# galo e passarinhos de manhã, baião de dia, projetor no flashback sépia, corrida da vila com baldes e risada no fim.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets, vox, vowel_track, babble, clink, rattle, stroll_step
from tension import drone, stinger, riser
W = json.load(open(f"{D}/words.json")); DUR = 60.56; N = ns(DUR); R = rng(21)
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

BPM = 118; BEAT = 60 / BPM; BAR = 4 * BEAT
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

# ---------------- marcas (as mesmas de src/videos/viralManga3/ViralManga3.tsx)
T_MORRER = wt("morrer", 3); T_MATAVA1 = wt("matava", 7); T_VACA = wt("vaca", 15); T_VELA = wt("vela", 17); T_MEIA = wt("meia", 21.8)
T_GALO = 30.72; T_MATAVA2 = wt("matava", 38); T_LACT = wt("lactose", 46); T_ENTREGOU = wt("entregou", 54); T_LEITE = wt("leite", 59.3)
print("marcas", T_MORRER, T_MATAVA1, T_VACA, T_VELA, T_MEIA, T_MATAVA2, T_LACT, T_ENTREGOU, T_LEITE)
SETS = [2.62, 8.47, 12.05, 16.57, 35.22, 39.3, 53.8]          # trocas de lugar: whoosh
CUTS = [4.45, 7.12, 9.82, 10.72, 14.25, 18.47, 19.2, 21.72, 22.5, 25.42, 27.0, 31.68, 33.17, 34.37, 37.27, 40.87, 42.92, 45.3, 50.22, 51.47, 55.6, 58.52]
NIGHT = (0.0, 30.32); BET = (12.05, 16.57); SEP = (47.87, 53.8)

# ---------------- música
pads(0.0, 12.05, [[45, 52, 57, 60], [44, 50, 53, 59], [45, 52, 57, 60], [41, 48, 53, 57]], 1.5, 0.22, 650)
box_line(0.05, 12.0, [69, 0, 72, 0, 76, 0, 75, 0, 72, 0, 71, 0], 0.25, 0.2)
baiao(BET[0], BET[1], ["Am", "E", "Am", "E"], 0.75, light=False, banjo=True)                         # a aposta: baião cômico em menor
pads(BET[1], NIGHT[1], [[45, 48, 52], [44, 47, 52], [41, 45, 48], [40, 44, 47]], 1.7, 0.22, 600)
box_line(BET[1] + 0.05, 27.0, [76, 0, 72, 0, 69, 0, 68, 0], 0.32, 0.18)
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 420)) * env(0.0, NIGHT[1], 0.05, 0.3)[None, :] * (1 - env(*BET, 0.2, 0.2))[None, :]
baiao(31.68, 35.22, ["G", "C", "D", "G"], 0.8, light=True)                                           # amanhece
pads(35.22, 39.3, [[50, 57, 62, 65], [52, 55, 59, 62]], 2.0, 0.2, 700)                              # "mas espera…": mistério
box_line(35.3, 39.2, [74, 0, 77, 0, 76, 0, 72, 0], 0.26, 0.18)
baiao(39.3, SEP[0], ["G", "Em", "C", "D"], 0.85)
box_line(SEP[0] + 0.05, SEP[1] - 0.1, [64, 67, 71, 67, 62, 66, 69, 66], 0.28, 0.24, 0.1); pads(SEP[0], SEP[1], [[40, 47, 52, 55], [38, 45, 50, 54]], 2.0, 0.18, 500)
baiao(SEP[1], DUR + 0.3, ["G", "C", "D", "G"], 1.0)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
night = env(0, 30.5, 0.05, 0.3); sep = env(*SEP, 0.1, 0.1); day = np.clip(1 - night - sep, 0, 1)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.3 * night[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.35)) * 0.2 * day[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.18 * np.clip(1 - sep, 0, 1)[None, :]
for tw in SETS: place(fx["trans"], st(whoosh(0.45, R, 0.24)), tw - 0.22)
for tw in CUTS: place(fx["trans"], st(whoosh(0.3, R, 0.09)), tw - 0.15)
# 01 o Zé virando a jarra (a jarra sobe 0,1–0,5 s e esvazia até 2,45 s)
for t0 in np.arange(0.62, 2.4, 0.36): place(fx["foley"], pan(gulp(0.45), 0.15), t0)
place(fx["foley"], pan(clack(0.3), 0.1), 2.5)
place(fx["hit"], st(stinger(R, 0.42, 1.2, 220)), T_MORRER - 0.06)
fx["amb"] += fit(murmur(DUR, 0.08)) * env(2.62, 7.1, 0.4, 0.3)[None, :]                             # a vila chegando
for t0 in np.arange(2.75, 4.4, 0.27): place(fx["foley"], pan(step(0.1), 0.5 * np.sin(t0 * 5)), t0)
place(fx["hit"], st(stinger(R, 0.4, 1.0, 196)), T_MATAVA1 - 0.06)
# a avó, o padre, o delegado: um "tum" seco em cada
for t0 in [8.47, 9.82, 10.72]: place(fx["hit"], pan(thud(0.45), 0), t0 + 0.02)
# a aposta e a vaca
place(fx["foley"], pan(moo(0.42), 0.3), 13.3); place(fx["foley"], pan(moo(0.5, 1.5), 0.2), T_VACA - 0.15)
place(fx["hit"], pan(ding(88, 0.24), 0.2), T_VACA + 0.05)
# o Tonho com a vela
place(fx["foley"], pan(match(0.4), -0.3), 16.75); place(fx["foley"], pan(creak(0.2, 0.6), -0.4), 16.6)
# o relógio: tique-taque às dez; gira até a meia-noite e bate o sino
for t0 in np.arange(18.5, 19.2, 0.5): place(fx["foley"], pan(tick(0.28, 2600 if int(t0 * 2) % 2 else 2100), -0.05), t0)
for t0 in np.arange(21.75, 22.05, 0.035): place(fx["foley"], pan(tick(0.18, 2400), -0.05), t0)
for i in range(3): place(fx["hit"], pan(bell(0.32 if i == 0 else 0.22), -0.05), T_MEIA + 0.02 + i * 1.1)
# a reza baixinha das doze vizinhas (mais baixa quando o Zé fala)
fx["amb"] += fit(murmur(DUR, 0.13)) * env(19.2, 30.3, 0.6, 0.3)[None, :] * np.where(np.arange(N) < ns(27.0), 1.0, 0.5)[None, :]
place(fx["foley"], pan(tape_out(1.1, 0.24), -0.15), 23.6)                                           # a trena esticando
place(fx["foley"], pan(clack(0.25), -0.2), 24.72)
# o galo, o amanhecer
place(fx["foley"], pan(rooster(0.5), 0.25), T_GALO)
place(fx["hit"], pan(ding(84, 0.2), 0), 32.5)
place(fx["foley"], pan(creak(0.22, 0.5), -0.2), 33.25)                                              # a cama rangendo
place(fx["hit"], pan(boing(0.28), 0.1), 33.4)
# com fome: mordida na manga e mastigação
place(fx["foley"], pan(bite(0.5), 0.15), 34.6)
for t0 in np.arange(34.85, 35.2, 0.22): place(fx["foley"], pan(chew(0.3), 0.15), t0)
# "mas espera…"
place(fx["hit"], st(stinger(R, 0.3, 1.0, 175)), T_MATAVA2 - 0.06)
# a padaria: sininho da porta, liquidificador, o Zé no copo
place(fx["hit"], pan(ding(95, 0.18), -0.3), 39.35); place(fx["hit"], pan(ding(91, 0.14), -0.3), 39.45)
place(fx["foley"], pan(slurp(0.28), 0.2), 40.0)
# o Tonho bebe leite puro e passa mal
place(fx["foley"], pan(slurp(0.3), 0.0), 43.2)
for t0 in [43.6, 43.85, 44.1]: place(fx["foley"], pan(gulp(0.45), 0.0), t0)
place(fx["foley"], pan(stomach(1.1, 0.5), 0.0), 44.35)
sad_trombone(44.7, 0.22)
place(fx["hit"], st(stinger(R, 0.32, 0.9, 247)), T_LACT - 0.06)
# o flashback sépia: projetor, correntes e cadeado
proj = bp(noise(SEP[1] - SEP[0]), 800, 4000, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 18 * tt(SEP[1] - SEP[0])))) * 0.07
place(fx["amb"], st(proj), SEP[0]); place(fx["foley"], pan(clack(0.4), 0), SEP[0] + 0.05); place(fx["foley"], pan(clack(0.3), 0), SEP[1] - 0.1)
place(fx["foley"], pan(rattle(0.7, R) * 0.5, 0.1), 51.55); place(fx["foley"], pan(clack(0.35), 0.1), 52.3)
# o Tonho entrega a vaca
place(fx["foley"], pan(moo(0.4, 1.2), 0.35), 54.0); place(fx["hit"], st(stinger(R, 0.3, 0.9, 196)), T_ENTREGOU + 0.05)
# a vila correndo com baldes
for t0 in np.arange(55.65, 58.5, 0.11): place(fx["foley"], pan(run_step(R.uniform(0.6, 1.0) * 0.12), R.uniform(-0.6, 0.6)), t0)
for t0 in np.arange(55.8, 58.5, 0.37): place(fx["foley"], pan(clank(R.uniform(0.15, 0.3)), R.uniform(-0.6, 0.6)), t0 + R.uniform(0, 0.1))
fx["amb"] += fit(murmur(DUR, 0.1)) * env(55.6, 58.6, 0.3, 0.3)[None, :]
# o fim: todo mundo rindo debaixo da mangueira, a vaca muge no "leite"
cl = crowd_laugh(DUR - 58.55, 10, 0.2); place(fx["foley"], cl, 58.55)
place(fx["foley"], pan(moo(0.35, 0.9), 0.3), T_LEITE + 0.25)
gap = np.ones(N)

# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.4, 5)
mu = sum(mus[k] * g for k, g in {"bass": 0.7, "guitar": 0.75, "banjo": 0.55, "tri": 0.5, "brush": 0.5, "pad": 0.55, "box": 0.5, "drone": 0.7}.items())
mu = 0.85 * mu + 0.22 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["foley"] * 0.95 + fx["bug"] * 1.0 + fx["hit"] * 1.0 + fx["trans"] * 0.7
sfx = 0.88 * sfx + 0.15 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same")
mu = mu * (dbg(-12.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :] * gap[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -25) + to(sfx, -26)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
