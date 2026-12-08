# Som do reel de TESTE da Bergvann "Inoculação da soja": baião leve na lavoura, chiado do sol nas sementes, tensão no
# "Ainda não", caixinha de música no "Veja só", baião de volta e acorde final sobre a logo (o cartão quebra o loop).
# Tempos: src/videos/bergvann/story.ts.
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, breeze, whoosh, water_bed, bubbles
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/words.json")); DUR = 1284 / 30; N = ns(DUR); R = rng(11)
FLASH = [3.85, 11.1, 12.88, 16.6, 19.75, 21.95, 32.2, 36.85]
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
baiao(0, 19.75, ["G", "C", "D", "G"])
t = 19.75
while t < 21.95: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.3, R, att=0.3, rel=0.8, warm=700), t); t += BAR
for i in range(4): place(mus["timp"], pan(timpani(m2f(40), 0.18 + 0.05 * i, R, 1.2), 0), 20.0 + i * 0.47)
t = 21.95
while t < 27.6:
    k = int(round((t - 21.95) / (BEAT / 2))); ch = chord(t - 21.95, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.3, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.55, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
baiao(27.65, 40.3, ["G", "C", "D", "G"], 1.0)
# acorde final sobre a logo
for j, m in enumerate(CH["G"]): place(mus["guitar"], pan(pluck(m2f(m), 0.6, R, 2.5, 0.5), -0.3 + 0.2 * j), 40.4 + j * 0.03)
place(mus["bass"], pan(pluck(m2f(43), 0.9, R, 2.5, 0.3), 0), 40.4); place(mus["pad"], pad([m2f(m) for m in CH["G"]], 2.3, 0.3, R, att=0.05, rel=1.2, warm=900), 40.4)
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
# N₂ entrando nos nódulos (gancho, "Veja só" e loop): bolhinhas
for t0 in [0.3, 1.8, 23.0, 24.4, 36.9, 38.4]: place(fx["magic"], pan(bubbles(1.2, R, 7, 500, 1500), 0.1), t0)
# sol forte: chiado/fritura nas sementes e bactérias morrendo
place(fx["foley"], pan(hp(noise(1.7), 3000, 2) * np.linspace(0.05, 0.35, ns(1.7)), 0), 11.15)
for te in np.arange(11.4, 12.7, 0.13): place(fx["comic"], pan(slide(900, 300, 0.12, 0.08), R.uniform(-0.4, 0.4)), te)
# "As bactéria aguenta!": slide confiante; "Não aguentam!": freada
place(fx["comic"], pan(slide(300, 900, 0.4, 0.22), 0.2), 8.3)
place(fx["comic"], pan(slide(900, 350, 0.35, 0.22), -0.2), 9.6)
# plantando: passos na terra
for tp in np.arange(15.05, 16.55, 0.17): place(fx["foley"], pan(thud(0.18, 70), -0.2), tp)
# nódulos brotando na raiz: plips
for i, tp in enumerate(np.linspace(16.7, 17.9, 14)): place(fx["comic"], pan(plip(900 + 60 * i, 0.1, 0.2), R.uniform(-0.3, 0.3)), tp)
# "Ganhamos": tchan
chime(18.35, 86, 5, 0.28)
# "?" e corte do nódulo
place(fx["comic"], pan(slide(500, 300, 0.3, 0.2), 0), 20.9); place(fx["foley"], pan(crunch(0.5), 0), 22.2)
# nódulo branco + X
place(fx["comic"], pan(thud(0.5, 140), 0.2), 26.6)
# escudo do protetor
place(fx["magic"], pan(slide(200, 800, 0.8, 0.25), 0), 34.1); chime(34.3, 84, 5, 0.22)
# plaquinhas: plim
for tg in [1.2, 5.0, 10.3, 13.4, 23.0, 26.0, 28.0, 32.45, 34.1, 35.4]: place(fx["magic"], pan(glock(m2f(96), 0.22, R, 0.6), 0.3), tg)
# logo: brilho
chime(40.35, 88, 7, 0.3)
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
