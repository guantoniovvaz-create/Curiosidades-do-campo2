# Som do teste 2D: baião original sob a voz, climas e efeitos nos momentos da imagem (src/videos/campo2d/story.ts).
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg, smooth_noise
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, crickets, breeze, push_thump, whoosh
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/words.json")); DUR = 867 / 30; N = ns(DUR); R = rng(5)
CAP = {c["w"].strip(".,!?:").lower(): c["s"] for c in json.load(open(f"{D}/captions.json"))}
def T(w): return CAP[w]
FLASH = [1.6, 4.0, 10.85, 18.4, 21.4]
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
# ---------------- música: baião rápido (dia), caixinha de música no formigueiro, pad noturno, timpano na floresta
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "tri", "brush", "pad", "glock", "box", "timp"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60]}
def chord(t, prog): return CH[prog[int(t / BAR) % len(prog)]]
for a, b in [(0, 1.6), (4.0, 10.85), (21.4, DUR)]:
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8; ch = chord(t, ["G", "C", "D", "G"])
        if beat in (0, 3, 4): place(mus["bass"], pan(pluck(m2f(ch[0] - 12 + (7 if beat == 3 else 0)), 0.9, R, 0.6, 0.35, 0.22), 0), t)
        place(mus["guitar"], pan(pluck(m2f(ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]), 0.42 + 0.12 * (beat % 2 == 0), R, 0.7, 0.6), 0.25), t)
        place(mus["tri"], pan(triangle(0.22 if beat % 2 else 0.12, R, 0.35 if beat % 2 else 0.12), -0.3), t)
        if beat in (2, 6): place(mus["brush"], pan(brush(0.35, R), 0.1), t)
        t += BEAT / 2
t = 1.6
while t < 4.0: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.28, R, att=0.4, rel=0.8, warm=700), t); t += BAR
t = 10.9
while t < 18.4:
    k = int(round((t - 10.9) / (BEAT / 2))); ch = chord(t - 10.9, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.32, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.6, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
for t0 in [18.45, 19.6, 20.75]: place(mus["timp"], pan(timpani(m2f(40), 0.5, R, 2.0), 0), t0)
t = 18.4
while t < 21.4: place(mus["pad"], pad([m2f(m - 12) for m in CH["Em"][1:]], BAR, 0.4, R, att=0.5, rel=0.8, warm=500), t); t += BAR
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), 27.75)
# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "magic", "comic"]}
def noise(d): return R.standard_normal(ns(d))
def click(f0=3500, d=0.025, vel=1.0): t = tt(d); return bp(noise(d), f0 * 0.7, min(f0 * 1.6, 20000), 2) * np.exp(-t / 0.004) * vel
def plip(f0=1200, d=0.12, vel=0.6):
    t = tt(d); f = f0 * (1 + 0.8 * np.exp(-t / 0.02)); return fades(np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.035) * vel, 0.001, 0.02)
def step(vel=0.5): t = tt(0.12); return (lp(noise(0.12), 900) * np.exp(-t / 0.03) + bp(noise(0.12), 2500, 7000, 2) * np.exp(-t / 0.015) * 0.4) * vel
def slide(f0, f1, d=0.45, vel=0.35):
    t = tt(d); f = np.geomspace(f0, f1, len(t)) * (1 + 0.012 * np.sin(TAU * 6 * t)); ph = TAU * np.cumsum(f) / SR
    return fades((np.sin(ph) + 0.15 * np.sin(2 * ph)) * vel * (0.6 + 0.4 * np.sin(np.pi * t / d)), 0.01, 0.06)
def chime(t0, root=84, n=6, vel=0.32, buf="magic"):
    for i in range(n): place(fx[buf], pan(glock(m2f(root + [0, 4, 7, 12, 16, 19, 24][i % 7]), vel, R, 1.4), -0.4 + 0.16 * i), t0 + i * 0.05)
day = env(0, 1.6) + env(4.0, 10.85); gold = env(21.4, DUR, 0.3, 1.0); night = env(1.6, 4.0); under = env(10.85, 18.4); old = env(18.4, 21.4)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.35 * (day + gold + old) + 0.2 * night)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.55)) * (0.5 * day + 0.25 * gold + 0.6 * old)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.7 * night
fx["amb"] += st(lp(R.standard_normal(N), 140, 2)) * (0.5 * under + 1.2 * old)
t0 = 0.0
while t0 < DUR:
    k = (night + under * 0.5 + gold * 0.4)[min(N - 1, ns(t0))]
    if k > 0.01: place(fx["foley"], pan(click(R.uniform(4000, 7000), 0.012, 0.08 * k), R.uniform(-0.6, 0.6)), t0)
    t0 += R.uniform(0.02, 0.05)
for tf in FLASH: place(fx["comic"], fit(whoosh(0.55, R, 0.3))[:, :ns(0.6)] if False else st(whoosh(0.55, R, 0.3)), tf - 0.3, 0.55)
place(fx["comic"], pan(slide(1500, 380, 0.5, 0.33), 0), 0.12)          # susto no começo
for k in range(6): place(fx["foley"], pan(click(R.uniform(2500, 4500), 0.03, 0.35), -0.2), 2.0 + k * 0.33)  # mordidas na alface
t0 = 4.05
while t0 < 5.35: place(fx["foley"], pan(step(0.55), 0.1), t0); t0 += 0.16
place(fx["foley"], st(push_thump(R)), T("alface") - 0.02, 0.8)
place(fx["comic"], pan(slide(500, 900, 0.25, 0.2), 0), T("plantar") - 0.05)
place(fx["comic"], pan(slide(1300, 260, 0.6, 0.3), 0), 10.3)            # mergulho no buraco
for i in range(12): place(fx["foley"], pan(click(R.uniform(2200, 3800), 0.03, 0.45), R.uniform(-0.4, 0.4)), T("picam") - 0.05 + i * 0.08)
for i in range(5): place(fx["foley"], pan(plip(R.uniform(900, 1400), 0.14, 0.35), -0.3 + i * 0.12), T("mastigam") + i * 0.18)
sq = lp(noise(0.5), 600, 2) * np.sin(np.linspace(0, np.pi, ns(0.5))) ** 2 * (1 + 0.5 * np.sin(TAU * 18 * tt(0.5)))
place(fx["foley"], pan(sq * 0.6, 0), 14.43 - 0.2)
place(fx["foley"], pan(plip(700, 0.15, 0.4), 0), T("plantam"))
chime(16.57 - 0.04, 84, 6, 0.3)
place(fx["comic"], pan(slide(400, 1200, 0.3, 0.2), 0), T("comem") - 0.05)
place(fx["comic"], pan(slide(900, 450, 0.4, 0.25), 0), 23.21 - 0.05)
for i in range(4): place(fx["comic"], pan(triangle(0.3, R, 0.4), 0.3), 26.01 + 0.3 + i * BEAT / 2)
chime(T("siga") - 0.03, 91, 4, 0.25, "comic")
# ---------------- mixagem (mesmas metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.1, 3)
mu = sum(mus[k] * g for k, g in {"bass": 0.55, "guitar": 0.5, "tri": 0.35, "brush": 0.35, "pad": 0.55, "glock": 0.45, "box": 0.4, "timp": 0.5}.items())
mu = 0.85 * mu + 0.25 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.55 + fx["foley"] * 0.9 + fx["magic"] * 0.5 + fx["comic"] * 0.8; sfx = 0.9 * sfx + 0.12 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same"); mu = mu * (dbg(-13.0) ** g)[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -26) + to(sfx, -30)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
