# Som de "A palhada do Seu Zé": baião na tarde, tensão quando o céu fecha, tempestade (chuva, vento, trovões),
# manhã de revelação, caixinha de música no corte do solo, baião de volta na virada. Tempos: src/videos/palha2d/story.ts.
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "audio", "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, breeze, whoosh, water_bed, bubbles
D = os.path.dirname(os.path.abspath(__file__))
W = json.load(open(f"{D}/words.json")); DUR = 1902 / 30; N = ns(DUR); R = rng(9)
FLASH = [27.7, 35.7, 40.5, 56.72]; STRIKES = [28.55, 29.45, 30.95, 33.4]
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
baiao(0, 22.6, ["G", "C", "D", "G"])
# céu fechando: pad menor + tímpano crescendo
t = 22.6
while t < 27.7: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.32, R, att=0.8, rel=1.0, warm=700), t); t += BAR
for i in range(10): place(mus["timp"], pan(timpani(m2f(40), 0.15 + 0.05 * i, R, 1.4), 0), 23.2 + i * 0.45)
# noite: pad grave escuro
t = 27.7
while t < 35.7: place(mus["pad"], pad([m2f(m) for m in [40, 47, 52]], BAR, 0.3, R, att=1.0, rel=1.2, warm=500), t); t += BAR
# manhã: arpejo claro de revelação
for i, m in enumerate([67, 71, 74, 79, 74, 71, 67, 71, 74, 79, 83]): place(mus["box"], pan(musicbox(m2f(m), 0.35, R, 1.2), -0.3 + 0.06 * i), 35.9 + i * BEAT / 2)
place(mus["pad"], pad([m2f(m) for m in CH["G"][1:]], 4.4, 0.25, R, att=0.6, rel=0.8, warm=1100), 35.8)
# laboratório: caixinha de música curiosa
t = 40.6
while t < 56.6:
    k = int(round((t - 40.6) / (BEAT / 2))); ch = chord(t - 40.6, ["Em", "C", "G", "D"])
    place(mus["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.3, R, 1.0), 0.15), t)
    if k % 4 == 0: place(mus["bass"], pan(pluck(m2f(ch[0] - 12), 0.55, R, 1.0, 0.25), 0), t)
    t += BEAT / 2
t = 40.6
while t < 56.6: place(mus["pad"], pad([m2f(m) for m in CH["Em"][1:]], BAR, 0.22, R, att=0.5, rel=0.8, warm=900), t); t += BAR
# virada: baião de volta e batida final
baiao(56.8, 62.4, ["G", "C", "D", "G"], 1.1)
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), 62.45)
# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "rain", "thunder", "foley", "magic", "comic"]}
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
def thunder(big=1.0):
    d = 4.5; t = tt(d); crack = hp(noise(d), 1500, 2) * np.exp(-t / 0.06) * 0.6
    rum = lp(noise(d), 160, 4) * 3.5 * (np.exp(-t / 1.4) * (1 + 0.6 * np.sin(TAU * 2.2 * t) ** 2)); body = lp(noise(d), 600, 2) * np.exp(-t / 0.4)
    return fades((crack + rum + body) * big, 0.002, 0.8)
gold = env(0, 22.6, 0.1, 2.5); morn = env(35.7, 40.5, 0.3, 0.3) + env(56.72, DUR, 0.3, 1.0)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.55)) * 0.5 * (gold + morn)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.3 * (gold + morn) + 1.1 * env(23, 27.7, 2.0, 0.1) + 1.6 * env(27.7, 35.7, 0.1, 0.3))
# chuva: chiado largo + pingos
rain = st(hp(lp(R.standard_normal(N), 6500, 2), 900, 2)) * 0.5 + st(lp(R.standard_normal(N), 900, 2)) * 0.25
renv = env(26.4, 27.7, 1.2, 0.05) * 0.45 + env(27.7, 35.7, 0.05, 0.25)
fx["rain"] += rain * renv[None, :]
for i in range(400): place(fx["rain"], pan(plip(R.uniform(1800, 4200), 0.05, R.uniform(0.04, 0.12)), R.uniform(-0.8, 0.8)), 27.7 + R.uniform(0, 8))
for s in STRIKES: place(fx["thunder"], st(thunder(1.0 if s != 29.45 else 1.3)), s)
for tf in FLASH: place(fx["comic"], st(whoosh(0.55, R, 0.3)), tf - 0.3, 0.55)
# piadas e reações
place(fx["comic"], pan(slide(400, 700, 0.3, 0.2), 0.2), 5.85); place(fx["comic"], pan(slide(700, 420, 0.3, 0.18), 0.2), 6.15)
for i in range(5): place(fx["comic"], pan(slide(500 + 60 * i, 800 + 60 * i, 0.16, 0.12), R.uniform(-0.6, 0.6)), 17.3 + i * 0.22)
place(fx["comic"], pan(slide(900, 300, 0.7, 0.22), 0), 19.0)
for i in range(3): place(fx["foley"], pan(plip(1700, 0.1, 0.25), -0.2), 19.2 + i * 0.9)
place(fx["comic"], pan(slide(300, 1100, 0.35, 0.25), 0.2), 36.6)
chime(38.9, 88, 6, 0.3)
# laboratório: gota caindo (whoosh subindo), impacto, respingos, enxurrada, água entrando
place(fx["comic"], st(whoosh(3.2, R, 0.75, 300, 3000, 0.9, 0.05)), 40.55)
place(fx["foley"], pan(thud(0.9, 70), 0), 43.75); place(fx["foley"], pan(mudsplat(0.8), 0), 43.76)
sys.path.insert(0, os.path.join(D, "..", "src")); 
for k, tt0 in enumerate(np.arange(44.2, 56.6, 0.11)):
    pel = tt0 < 52.2
    place(fx["foley"], pan(mudsplat(0.25) if pel else plip(R.uniform(2200, 3600), 0.06, 0.1), R.uniform(-0.5, 0.5)), tt0 + R.uniform(0, 0.05))
for k in [44.9, 45.4, 45.9]: place(fx["foley"], pan(thud(0.45, 120), 0), k)
place(fx["amb"], fit(water_bed(3.6, R, 0.8, 1.2)) [:, :ns(3.6)] * env(0, 3.6, 0.5, 0.6)[:ns(3.6)][None, :], 48.6)
place(fx["foley"], pan(thud(0.7, 80), 0), 53.05); place(fx["foley"], pan(plip(2600, 0.1, 0.3), 0), 53.08)
place(fx["magic"], pan(bubbles(2.0, R, 14, 400, 1600), 0.2), 54.6)
# virada: chiado de vapor do Tonho, tchan final
def hiss(d=1.2, vel=0.25): t = tt(d); return hp(noise(d), 3000, 2) * np.sin(np.pi * t / d) * vel
place(fx["comic"], pan(hiss(1.3, 0.3), 0.3), 58.2); place(fx["comic"], pan(hiss(1.2, 0.25), 0.3), 61.6)
chime(62.45, 91, 4, 0.28, "comic")
# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.1, 3)
mu = sum(mus[k] * g for k, g in {"bass": 0.55, "guitar": 0.5, "tri": 0.35, "brush": 0.35, "pad": 0.55, "box": 0.4, "timp": 0.5}.items())
mu = 0.85 * mu + 0.25 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.55 + fx["rain"] * 0.6 + fx["thunder"] * 1.2 + fx["foley"] * 0.9 + fx["magic"] * 0.5 + fx["comic"] * 0.8; sfx = 0.9 * sfx + 0.12 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same"); mu = mu * (dbg(-13.0) ** g)[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -26) + to(sfx, -28)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
