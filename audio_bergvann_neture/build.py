# Som do reel da Bergvann — NETURE (P01, 72,8 s + logo): baião no causo, caixinha de música na explicação (cigarrinha,
# dengue, até 90%), tchan na caixa do NETURE e baião daí até o fim; efeitos: zumbido, chinelada, bolhas das bactérias,
# despejo no tanque e chiado da pulverização. Tempos: src/videos/bergvannNeture/story.ts.
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, breeze, whoosh, water_bed, bubbles
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/words.json")); DUR = 2258 / 30; N = ns(DUR); R = rng(12)
FLASH = [3.88, 8.45, 11.0, 13.2, 15.35, 19.0, 20.55, 24.25, 25.62, 29.25, 32.6, 35.55, 40.35, 45.35, 47.35, 51.8, 54.4, 56.15, 59.5, 61.85, 66.5, 69.15]
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def noise(d): return R.standard_normal(ns(d))
# ---------------- música
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "tri", "brush", "pad", "box", "timp"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60], "Bm": [47, 54, 59, 62]}
def chord(t, prog): return CH[prog[int(t / BAR) % len(prog)]]
def baiao(a, b, prog, vel=1.0):
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8; ch = chord(t, prog)
        if beat in (0, 3, 4): place(mus["bass"], pan(pluck(m2f(ch[0] - 12 + (7 if beat == 3 else 0)), 0.9 * vel, R, 0.6, 0.35, 0.22), 0), t)
        place(mus["guitar"], pan(pluck(m2f(ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]), (0.42 + 0.12 * (beat % 2 == 0)) * vel, R, 0.7, 0.6), 0.25), t)
        place(mus["tri"], pan(triangle((0.22 if beat % 2 else 0.12) * vel, R, 0.35 if beat % 2 else 0.12), -0.3), t)
        if beat in (2, 6): place(mus["brush"], pan(brush(0.35 * vel, R), 0.1), t)
        t += BEAT / 2
baiao(0, 13.2, ["G", "C", "D", "G"])
t = 13.2
while t < 29.25:
    k = int(round((t - 13.2) / (BEAT / 2))); ch = chord(t - 13.2, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.3, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.55, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
# até 90%: pad grave + tímpano
place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], 2.6, 0.25, R, att=0.3, rel=0.8, warm=700), 21.4)
for i in range(3): place(mus["timp"], pan(timpani(m2f(40), 0.16 + 0.05 * i, R, 1.2), 0), 22.4 + i * 0.45)
baiao(29.25, 72.84, ["G", "C", "D", "G"], 1.0)
for j, m in enumerate(CH["G"]): place(mus["guitar"], pan(pluck(m2f(m), 0.6, R, 2.5, 0.5), -0.3 + 0.2 * j), 72.84 + j * 0.03)
place(mus["bass"], pan(pluck(m2f(43), 0.9, R, 2.5, 0.3), 0), 72.84); place(mus["pad"], pad([m2f(m) for m in CH["G"]], 2.3, 0.3, R, att=0.05, rel=1.2, warm=900), 72.84)
# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "magic", "comic"]}

def plip(f0=1200, d=0.12, vel=0.6):
    t = tt(d); f = f0 * (1 + 0.8 * np.exp(-t / 0.02)); return fades(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.035) * vel, 0.001, 0.02)
def slide(f0, f1, d=0.45, vel=0.35):
    t = tt(d); f = np.geomspace(f0, f1, len(t)) * (1 + 0.012 * np.sin(TAU * 6 * t)); ph = TAU * np.cumsum(f) / SR
    return fades((np.sin(ph) + 0.15 * np.sin(2 * ph)) * vel * (0.6 + 0.4 * np.sin(np.pi * t / d)), 0.01, 0.06)
def chime(t0, root=84, n=6, vel=0.32, buf="magic"):
    for i in range(n): place(fx[buf], pan(glock(m2f(root + [0, 4, 7, 12, 16, 19, 24][i % 7]), vel, R, 1.4), -0.4 + 0.16 * i), t0 + i * 0.05)
def thud(vel=0.6, f=90):
    d = 0.25; t = tt(d); return (np.sin(TAU * f * t * (1 - 0.3 * t / d)) * np.exp(-t / 0.05) + lp(noise(d), 400, 2) * np.exp(-t / 0.03) * 0.5) * vel
def mudsplat(vel=0.4):
    d = 0.14; t = tt(d); return (bp(noise(d), 300, 1800, 2) * np.exp(-t / 0.03) + plip(700, d, 0.3)[:len(t)]) * vel
def crunch(vel=0.35):
    d = 0.09; t = tt(d); return (bp(noise(d), 1200, 5000, 2) * np.exp(-t / 0.015) + plip(1500, d, 0.25)[:len(t)]) * vel
def buzz(d=0.9, vel=0.18, f=190):
    t = tt(d); ph = TAU * f * t + 0.8 * np.sin(TAU * 31 * t); return fades(np.sign(np.sin(ph)) * 0.3 * np.sin(np.pi * t / d) * vel + np.sin(ph) * 0.5 * vel * np.sin(np.pi * t / d), 0.02, 0.1)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.5)) * 0.5
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.3
for tf in FLASH: place(fx["comic"], st(whoosh(0.55, R, 0.3)), tf - 0.3, 0.55)
def hiss(d, vel=0.2):
    t = tt(d); return fades(hp(noise(d), 2500, 2) * vel * (0.85 + 0.15 * np.sin(TAU * 9 * t)), 0.08, 0.2)
# cigarrinha zumbindo no gancho; molicutes entrando
place(fx["comic"], pan(buzz(1.6, 0.1, 420), 0.2), 0.4)
for i, tp in enumerate(np.linspace(1.0, 3.4, 8)): place(fx["comic"], pan(plip(700 + 40 * i, 0.08, 0.15), R.uniform(-0.3, 0.3)), tp)
# "passo veneno!": slide bravo
place(fx["comic"], pan(slide(300, 900, 0.4, 0.22), 0.2), 9.3)
# semanas passando -> enfezado
place(fx["comic"], pan(slide(500, 220, 1.2, 0.18), 0), 14.0)
# mosquito da dengue + chinelada
place(fx["comic"], pan(buzz(1.4, 0.12, 650), 0.4), 15.5); place(fx["foley"], pan(thud(0.8, 120), 0.3), 17.05)
# espiga falhando: até 90%
place(fx["comic"], pan(slide(900, 160, 1.8, 0.2), 0), 21.5)
# OLHA AQUI: NETURE — sai de trás das costas
place(fx["comic"], st(whoosh(0.6, R, 0.35)), 29.25, 0.6); chime(29.9, 84, 7, 0.34)
for t0 in [33.2, 36.0]: place(fx["magic"], pan(bubbles(1.4, R, 7, 500, 1500), 0.1), t0)
for i, tp in enumerate(np.linspace(33.3, 34.8, 6)): place(fx["comic"], pan(plip(900 + 80 * i, 0.1, 0.2), R.uniform(-0.3, 0.3)), tp)
# bactérias cercando; cigarrinha para de comer
for i, tp in enumerate(np.linspace(35.9, 37.9, 12)): place(fx["comic"], pan(plip(1100 + 40 * i, 0.06, 0.16), R.uniform(-0.4, 0.4)), tp)
place(fx["comic"], pan(slide(800, 150, 1.0, 0.2), 0), 38.9)
# manejo: cartões + X na tiguera
place(fx["foley"], pan(thud(0.45, 160), -0.3), 42.3); place(fx["foley"], pan(thud(0.45, 160), 0.3), 43.85); place(fx["foley"], pan(crunch(0.45), 0.3), 44.2)
# rótulo: três alvos
for tp in [47.6, 48.6, 49.6]: chime(tp, 88, 3, 0.18)
# despejo no tanque + pulverização
place(fx["foley"], pan(bubbles(0.9, R, 9, 200, 700), -0.2), 53.4)
place(fx["foley"], pan(hiss(1.75, 0.16), 0), 54.4)
# milho alto; "vacina antes da febre!"
chime(56.3, 86, 5, 0.26); chime(60.35, 88, 4, 0.22)
# enquete: botões
place(fx["comic"], pan(plip(1200, 0.1, 0.3), -0.2), 66.8); place(fx["comic"], pan(plip(1500, 0.1, 0.3), 0.2), 67.0)
# plaquinhas: plim
for tg in [0.3, 4.0, 11.1, 15.45, 20.6, 25.7, 29.4, 32.7, 35.65, 40.45, 47.45, 51.9, 56.2, 61.95, 66.6]: place(fx["magic"], pan(glock(m2f(96), 0.2, R, 0.6), 0.3), tg)
# logo: brilho
chime(72.8, 88, 7, 0.3)
# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.1, 3)
mu = sum(mus[k] * g for k, g in {"bass": 0.55, "guitar": 0.5, "tri": 0.35, "brush": 0.35, "pad": 0.55, "box": 0.4, "timp": 0.5}.items())
mu = 0.85 * mu + 0.25 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.55 + fx["foley"] * 0.9 + fx["magic"] * 0.5 + fx["comic"] * 0.8; sfx = 0.9 * sfx + 0.12 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same"); mu = mu * (dbg(-13.0) ** g)[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -26) + to(sfx, -28)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
