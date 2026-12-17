# Som do reel da Bergvann "VENENO NO VENTO?!" (bico leque × cone, formato viral, 17/12/2026). Tempos: src/videos/bergvannBicos/story.ts.
# Baião que emenda no loop, chiado da barra (cone com vento / leque), plim nas plaquinhas, página do calendário, dinheiro,
# chicote nos cortes; logo curta com brilho no fim.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets
from tension import drone, stinger, riser
W = json.load(open(f"{D}/words.json")); VOICE = 51.35; DUR = VOICE + 1.8; N = ns(DUR); R = rng(31)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def noise(d): return R.standard_normal(ns(d))
# marcas (as mesmas de src/videos/bergvannBicos/story.ts)
TAGS = [2.85, 41.1]
CALS = [7.8, 15.15, 21.72]
WHIPZ = [1.25, 5.6, 11.7, 15.1, 21.7, 24.9, 28.0, 31.35, 37.4, 45.2, 47.75]
SPRAY = [(0, 1.25, "cone"), (11.7, 15.1, "fan"), (35.5, 37.4, "cone"), (47.75, VOICE + 0.3, "cone")]
EXPL = (28.0, 37.4)   # explicação do Gustavo: caixinha de música por cima do baião leve
# ---------------- música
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

# música: baião que emenda no loop (sem acorde final; a logo entra com brilho)
baiao(0, 15.1, ["G", "C", "D", "G"], 1.0)
baiao(15.1, 24.9, ["Em", "C", "D", "Em"], 0.8)              # a doença e o dinheiro indo embora
pads(15.1, 24.9, [[52, 55, 59], [48, 52, 55]], 2.45, 0.12, 600)
baiao(24.9, EXPL[1], ["G", "D", "C", "G"], 0.7, light=True)
box_line(EXPL[0] + 0.05, EXPL[1] - 0.1, [67, 71, 74, 71, 66, 69, 74, 69], 0.3, 0.22)
baiao(EXPL[1], VOICE + 0.4, ["G", "C", "D", "G"], 1.0)
# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.16
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.22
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
def hiss(d, vel=0.2, f=2500):
    t = tt(d); return fades(hp(noise(d), f, 2) * vel * (0.85 + 0.15 * np.sin(TAU * 9 * t)), 0.08, 0.2)
def chime(t0, root=84, n=6, vel=0.32):
    for i in range(n): place(fx["hit"], pan(glock(m2f(root + [0, 4, 7, 12, 16, 19, 24][i % 7]), vel, R, 1.4), -0.4 + 0.16 * i), t0 + i * 0.05)
def flutter(vel=0.18, d=0.5): t = tt(d); return bp(noise(d), 900, 4000, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 22 * t))) * np.sin(np.pi * t / d) * vel
# a barra ligada: cone = chiado fino + rajada de vento; leque = chiado mais grave e cheio
for a0, b0, kind in SPRAY:
    if kind == "cone": place(fx["foley"], pan(hiss(b0 - a0, 0.15, 3200), -0.1), a0); place(fx["amb"], st(whoosh(min(1.6, b0 - a0), R, 0.3)), a0 + 0.2)
    else: place(fx["foley"], pan(hiss(b0 - a0, 0.2, 1400), 0), a0)
for g0 in TAGS: place(fx["hit"], pan(pop(0.4), 0.15), g0); place(fx["hit"], pan(ding(96, 0.2), 0.3), g0 + 0.25)
for c0 in CALS: place(fx["hit"], pan(ding(84, 0.3), -0.1), c0 + 0.25); place(fx["trans"], pan(lp(noise(0.25), 3000, 2) * np.exp(-tt(0.25) / 0.06) * 0.25, 0), c0 + 0.3)
for tw in WHIPZ: place(fx["trans"], st(whoosh(0.45, R, 0.22)), tw - 0.22)
# o gancho: PARA!
place(fx["hit"], st(stinger(R, 0.4, 1.0, 220)), 0.14); place(fx["hit"], pan(boing(0.35), 0), 0.25)
# a deriva: FIUUU (raio-X e o vento levando a garoa)
for t0 in [6.4, 36.6]: place(fx["trans"], st(whoosh(1.0, R, 0.35)), t0)
# couve queimada: chiado curto; "Foi o vento!": tremor
place(fx["foley"], pan(hiss(0.6, 0.1, 5000), 0.2), 8.8); place(fx["hit"], pan(thud(0.45), 0), 10.35)
# leque de gota grossa: CHUÁ + PLOC das gotas paradas em cima
for t0 in [13.9, 14.15, 14.4]: place(fx["foley"], pan(pop(0.3, 600), R.uniform(-0.3, 0.3)), t0)
for t0 in np.arange(15.4, 16.6, 0.21): place(fx["foley"], pan(pop(0.14, 1100), R.uniform(-0.4, 0.4)), t0)
# XIII…: trombone triste quando a doença aparece embaixo
sad_trombone(17.25, 0.22)
# "veneno tá fraco!" + dinheiro voando
place(fx["hit"], pan(thud(0.45), 0), 20.29)
for t0 in np.arange(22.2, 24.8, 0.28): place(fx["foley"], pan(flutter(0.16), R.uniform(-0.5, 0.5)), t0)
place(fx["hit"], pan(ding(76, 0.25), 0), 22.9)
# "o bico é que tá trocado": boing
place(fx["hit"], pan(boing(0.3), 0.1), 26.6)
# o "?" e o alvo
place(fx["hit"], pan(pop(0.4, 700), 0), 40.3); place(fx["foley"], pan(thud(0.55), 0), 42.7); place(fx["hit"], pan(ding(91, 0.28), 0), 42.75)
# "sei tudo de bico!" brilho
place(fx["hit"], pan(ding(96, 0.22), 0.2), 45.35)
# logo: brilho
chime(VOICE + 0.05, 88, 7, 0.3)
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
mix = to(voice, -16) + to(mu, -25) + to(sfx, -25)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
