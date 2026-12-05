# Som de "Não mate esse bicho" (joaninha): baião leve na horta, mordidas, tensão das formigas, caixinha de música
# no "Veja só", baião de volta; o fim emenda no começo (loop). Tempos: src/videos/joaninha2d/story.ts.
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, breeze, whoosh, water_bed, bubbles
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/words.json")); DUR = 1116 / 30; N = ns(DUR); R = rng(9)
FLASH = [2.8, 5.0, 7.35, 13.25, 19.45, 20.65, 30.1, 32.85, 34.0]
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
baiao(0, 20.6, ["G", "C", "D", "G"])
# "Ainda não": formigas subindo — pad menor + tímpano crescendo
t = 20.65
while t < 24.3: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.3, R, att=0.4, rel=0.8, warm=700), t); t += BAR
for i in range(7): place(mus["timp"], pan(timpani(m2f(40), 0.15 + 0.05 * i, R, 1.2), 0), 21.0 + i * 0.47)
# "Veja só": caixinha de música curiosa
t = 24.35
while t < 30.0:
    k = int(round((t - 24.35) / (BEAT / 2))); ch = chord(t - 24.35, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.3, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.55, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
# virada: baião de volta até o fim (emenda no começo do loop)
baiao(30.1, DUR, ["G", "C", "D", "G"], 1.0)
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
# sombra da mão chegando (gancho e loop)
place(fx["comic"], st(whoosh(2.2, R, 0.5, 200, 1200, 0.9, 0.05)), 0.4); place(fx["comic"], st(whoosh(2.6, R, 0.5, 200, 1200, 0.9, 0.05)), 34.4)
# "Esse eu esmago!": slide de ameaça; "Para!": freada
place(fx["comic"], pan(slide(300, 900, 0.4, 0.22), 0.2), 8.1)
place(fx["comic"], pan(slide(900, 350, 0.35, 0.22), -0.2), 11.35)
# mordidas da larva e da joaninha (pulgões comidos)
for te in [15.43, 15.75, 16.23, 16.55, 18.3, 18.85]: place(fx["foley"], pan(crunch(0.45), R.uniform(-0.3, 0.3)), te); place(fx["comic"], pan(plip(1900, 0.1, 0.18), 0.2), te + 0.05)
# joaninha chega voando e foge enxotada
place(fx["foley"], pan(buzz(0.95, 0.2), -0.3), 17.0); place(fx["foley"], pan(buzz(1.1, 0.2, 230), 0.4), 28.95)
# "Ganhamos": tchan
chime(19.5, 86, 5, 0.28)
# formigas: passinhos
for tt0 in np.arange(20.9, 24.3, 0.07): place(fx["foley"], pan(plip(R.uniform(2600, 3800), 0.03, 0.06), R.uniform(-0.4, 0.4)), tt0 + R.uniform(0, 0.03))
for tt0 in np.arange(24.3, 29.0, 0.12): place(fx["foley"], pan(plip(R.uniform(2600, 3800), 0.03, 0.04), R.uniform(-0.4, 0.4)), tt0)
# melzinho: gota brilhante e gole da formiga
place(fx["magic"], pan(bubbles(0.8, R, 6, 600, 1800), 0.1), 25.45); place(fx["foley"], pan(plip(900, 0.15, 0.35), 0), 26.5); chime(25.8, 91, 4, 0.22)
# guarda-costas avança
place(fx["comic"], pan(slide(250, 600, 0.5, 0.25), 0), 27.95)
# plaquinhas na tela: plim
for tg in [11.9, 17.3, 25.6, 27.95, 32.75]: place(fx["magic"], pan(glock(m2f(96), 0.22, R, 0.6), 0.3), tg)
# vira a folha: farfalhar + revelação
place(fx["foley"], pan(hp(noise(0.5), 2000, 2) * np.sin(np.pi * tt(0.5) / 0.5) * 0.3, 0), 32.9); chime(33.1, 84, 6, 0.26)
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
