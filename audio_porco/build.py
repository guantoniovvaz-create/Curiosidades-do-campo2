# Som de "Não tire a lama" (porco): baião no chiqueiro, mangueira, tensão do calor no "Ainda não", caixinha de música
# no "Veja só", baião de volta; o fim emenda no começo (loop). Tempos: src/videos/porco2d/story.ts.
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, breeze, whoosh, water_bed, bubbles
D = os.path.dirname(os.path.abspath(__file__))
FRAMES = 1101
W = json.load(open(f"{D}/words.json")); DUR = FRAMES / 30; N = ns(DUR); R = rng(11)
FLASH = [35.0]
XFADE = [8.75, 14.2, 18.1, 23.8, 27.6, 29.25, 32.3]
CUTS = [10.45, 20.1]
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
baiao(0, 20.1, ["G", "C", "D", "G"])
# "Ainda não": o calor sobe — pad menor + tímpano crescendo até o Bolota ofegante
t = 20.1
while t < 23.8: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.3, R, att=0.4, rel=0.8, warm=700), t); t += BAR
for i in range(7): place(mus["timp"], pan(timpani(m2f(40), 0.15 + 0.05 * i, R, 1.2), 0), 20.5 + i * 0.47)
# "Veja só": caixinha de música curiosa
t = 23.8
while t < 27.55:
    k = int(round((t - 23.8) / (BEAT / 2))); ch = chord(t - 23.8, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.3, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.55, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
# baião de volta até o fim (emenda no começo do loop)
baiao(27.6, DUR, ["G", "C", "D", "G"], 1.0)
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
def squelch(vel=0.35):
    d = 0.22; t = tt(d); f = 180 + 500 * t / d
    return (lp(noise(d), 900, 2) * np.exp(-t / 0.06) * 0.7 + np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.05) * 0.4) * vel
def pant(vel=0.25):
    d = 0.2; t = tt(d); return bp(noise(d), 500, 2500, 2) * np.sin(np.pi * t / d) * vel
def tick(vel=0.25):
    d = 0.04; t = tt(d); return (hp(noise(d), 3000, 2) * np.exp(-t / 0.004) + np.sin(TAU * 2400 * t) * np.exp(-t / 0.01) * 0.4) * vel
def sizzle(d=1.0, vel=0.12):
    t = tt(d); return hp(noise(d), 4000, 2) * (0.5 + 0.5 * np.abs(np.sin(TAU * 11 * t))) * np.sin(np.pi * t / d) * vel
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.5)) * 0.45
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.3
for tf in FLASH: place(fx["comic"], st(whoosh(0.55, R, 0.3)), tf - 0.3, 0.55)
for tf in XFADE: place(fx["comic"], st(whoosh(0.45, R, 0.18)), tf - 0.15, 0.45)
for tf in CUTS: place(fx["comic"], pan(thud(0.35, 70), 0), tf)
# lama: chafurdar no gancho, no rolar e no loop
for t0 in [0.3, 0.95, 1.7, 2.4, 35.3, 36.0]: place(fx["foley"], pan(squelch(R.uniform(0.25, 0.4)), R.uniform(-0.3, 0.3)), t0)
for t0 in np.arange(29.4, 32.2, 0.75):
    place(fx["foley"], pan(squelch(0.45), R.uniform(-0.3, 0.3)), t0); place(fx["foley"], pan(mudsplat(0.35), R.uniform(-0.4, 0.4)), t0 + 0.12)
# drone sobe e desce
place(fx["comic"], st(whoosh(1.5, R, 0.35, 200, 1500, 0.9, 0.1)), 2.9); place(fx["comic"], st(whoosh(1.6, R, 0.3, 1500, 300, 0.2, 0.9)), 4.4)
# Zé bravo: "Porco sujo, não!"
place(fx["comic"], pan(slide(300, 900, 0.4, 0.22), 0.2), 6.15)
# Gustavo correndo
for t0 in np.arange(8.8, 10.3, 0.19): place(fx["foley"], pan(thud(0.22, 120), -0.1), t0)
place(fx["comic"], pan(slide(900, 350, 0.35, 0.22), -0.2), 10.5)
# mangueira: jato de água lavando o Bolota
wb = water_bed(1.9, R, 0.6); wb = wb if np.ndim(wb) == 2 else st(wb); wb = wb * np.minimum(1, np.minimum(np.linspace(0, 8, wb.shape[1]), np.linspace(6, 0, wb.shape[1])))[None, :]; place(fx["foley"], wb * 1.2, 18.2)
chime(19.3, 86, 5, 0.26)
# termômetro sobe
place(fx["comic"], pan(slide(400, 1400, 1.9, 0.12), 0.2), 20.65)
# Bolota ofegante
for t0 in np.arange(22.4, 23.8, 0.22): place(fx["foley"], pan(pant(0.3), 0.1), t0)
# "Veja só": água chiando e evaporando rápido; relógio correndo
place(fx["magic"], pan(sizzle(1.4, 0.14), -0.2), 24.4); place(fx["magic"], pan(bubbles(0.8, R, 6, 600, 1800), -0.1), 24.5)
for t0 in np.arange(24.45, 27.4, 0.25): place(fx["foley"], pan(tick(0.22), 0.3), t0)
chime(25.75, 84, 4, 0.2)
# pano molhado: gotinhas
for t0 in [27.8, 28.25, 28.7]: place(fx["foley"], pan(plip(1100, 0.1, 0.25), 0), t0)
# plaquinhas: plim
for tg in [11.6, 12.6, 24.55, 30.4]: place(fx["magic"], pan(glock(m2f(96), 0.22, R, 0.6), 0.3), tg)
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
