# Som de "Como fazer um galinheiro" V2 (receita dos virais). Tempos: src/videos/comoGalinheiro2/story.ts.
# Baião de obra que PARA nos rebobinados (fita rebobinando no lugar), buzina de erro em cada desastre, "plim" a cada
# passo pronto, chuva e trovão, cigarra no calor, grilos de noite, NHAC do gambá, trombone triste e confete no fim.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani, triangle, brush
from sfx_gen import bird_chirps, breeze, whoosh, crickets, hammer_hit
from tension import drone, stinger, riser, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 90.5; N = ns(DUR); R = rng(15)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def wt(w, t0=0): return next(x["s"] for x in W["words"] if x["s"] >= t0 and x["w"].lower().startswith(w.lower()))
def noise(d): return R.standard_normal(ns(d))

# ---------------- música
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "tri", "brush", "pad", "box"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60]}
def baiao(a, b, prog, vel=1.0, light=False):
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8; ch = CH[prog[int((t - a) / BAR) % len(prog)]]
        if beat in (0, 3, 4): place(mus["bass"], pan(pluck(m2f(ch[0] - 12 + (7 if beat == 3 else 0)), 0.85 * vel, R, 0.6, 0.35, 0.22), 0), t)
        if not light or beat % 2 == 0: place(mus["guitar"], pan(pluck(m2f(ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]), (0.4 + 0.12 * (beat % 2 == 0)) * vel, R, 0.7, 0.6), 0.25), t)
        place(mus["tri"], pan(triangle((0.2 if beat % 2 else 0.1) * vel, R, 0.35 if beat % 2 else 0.12), -0.3), t)
        if beat in (2, 6) and not light: place(mus["brush"], pan(brush(0.32 * vel, R), 0.1), t)
        t += BEAT / 2
def box_line(a, b, notes, step, vel=0.28, p=0.2):
    t, i = a, 0
    while t < b - 0.1:
        m = notes[i % len(notes)]
        if m: place(mus["box"], pan(musicbox(m2f(m), vel * R.uniform(0.85, 1.1), R, 1.6), p * (1 if i % 2 else -1)), t)
        t += step; i += 1
REW = [(12.45, 13.5), (26.6, 27.8), (39.95, 41.13), (52.2, 53.33), (63.3, 64.48), (76.45, 77.62)]
NIGHTS = [(50.2, 52.2), (61.1, 63.3), (82.5, 85.15)]
cuts = [0] + [x for r in REW for x in r] + [DUR - 1.4]
progs = [["G", "C", "D", "G"], ["G", "C", "D", "G", "Em", "C", "D", "G"], ["C", "G", "D", "G"], ["G", "Em", "C", "D"], ["C", "G", "Am", "D"], ["G", "C", "D", "G"], ["G", "C"]]
for i in range(0, len(cuts) - 1, 2):
    a0, b0 = cuts[i], cuts[i + 1]; pr = progs[(i // 2) % len(progs)]
    t0 = a0
    for na, nb in NIGHTS + [(b0, b0)]:
        if na >= b0 or nb <= t0: continue
        if na > t0: baiao(t0, na, pr, 1.0)
        baiao(max(na, t0), min(nb, b0), pr, 0.55, True); t0 = min(nb, b0)
    if t0 < b0 - 0.1: baiao(t0, b0, pr, 1.0)
box_line(85.15, DUR - 1.4, [79, 83, 86, 83, 81, 86], 0.3, 0.22)
fin = np.zeros(ns(1.8))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.8, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), DUR - 1.35); place(mus["tri"], pan(triangle(0.4, R, 1.4), -0.3), DUR - 1.3)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "hit", "trans"]}
def creek(d): x = bp(noise(d), 600, 3800, 2); m = 0.6 + 0.4 * lp(np.abs(noise(d)), 6, 1) * 4; return x * np.clip(m, 0, 1.4) * 0.12
def pop(vel=0.4): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(700 * np.exp(-t / 0.03) + 220) / SR) * np.exp(-t / 0.03) * vel
def knock(vel=0.4): d = 0.09; t = tt(d); return (bp(noise(d), 300, 1400, 2) * 0.6 + np.sin(TAU * 180 * t)) * np.exp(-t / 0.02) * vel
def cluck(vel=0.25, hi=1.0):
    out = np.zeros(ns(0.5)); t0 = 0.0
    for k in range(R.integers(2, 4)):
        d = 0.06 + R.uniform(0, 0.04); t = tt(d); f = R.uniform(650, 900) * hi * (1 - 0.3 * t / d)
        y = np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.5 + 0.3 * bp(noise(d), 900, 3000, 2) * np.sin(np.pi * t / d)
        i = ns(t0); out[i:i + len(y)] += y[: len(out) - i]; t0 += d + R.uniform(0.04, 0.09)
    return out * vel
def creak(d=0.5, vel=0.25): t = tt(d); f = 300 + 180 * np.sin(np.pi * t / d); return bp(np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.7 + 0.3 * noise(d)), 400, 2600, 2) * np.sin(np.pi * t / d) * vel
def tape(d):  # fita rebobinando: chiado + gorjeio agudo acelerando
    t = tt(d); f = 900 + 2600 * (t / d) + 500 * np.sin(TAU * 7 * t)
    y = 0.35 * np.sin(TAU * np.cumsum(f) / SR) + 0.25 * bp(noise(d), 2000, 8000, 2)
    e = np.minimum(1, t / 0.05) * np.minimum(1, (d - t) / 0.08); return y * e * 0.5
def buzz(vel=0.3):  # buzina de erro: duas notas descendo
    out = np.zeros(ns(0.7))
    for i, (f, d) in enumerate([(220, 0.25), (165, 0.4)]):
        t = tt(d); y = lp(np.sign(np.sin(TAU * f * t)) * 0.6, 1800, 2) * np.minimum(1, (d - t) / 0.05); k = ns(i * 0.27); out[k:k + len(y)] += y[: len(out) - k]
    return out * vel
def chomp(vel=0.5): d = 0.18; t = tt(d); return (bp(noise(d), 200, 2400, 2) + 0.6 * np.sin(TAU * 90 * t)) * np.exp(-t / 0.05) * vel
def sadbone(vel=0.3):
    out = np.zeros(ns(1.6))
    for i, m in enumerate([58, 57, 56, 55]):
        d = 0.32 if i < 3 else 0.8; t = tt(d); f = m2f(m) * (1 + (0.02 * np.sin(TAU * 6 * t) if i == 3 else 0))
        y = lp(np.sin(TAU * np.cumsum(f) / SR) + 0.4 * np.sign(np.sin(TAU * np.cumsum(f) / SR)), 1500, 2) * np.minimum(1, (d - t) / 0.06); k = ns(i * 0.34); out[k:k + len(y)] += y[: len(out) - k]
    return out * vel
def rain(d): return bp(noise(d), 800, 7000, 2) * 0.3
def cicada(d): t = tt(d); return bp(noise(d), 4000, 7000, 2) * (0.6 + 0.4 * np.sin(TAU * 18 * t)) * 0.18
def boing(vel=0.3): d = 0.5; t = tt(d); return np.sin(TAU * np.cumsum(220 + 60 * np.sin(TAU * 9 * t)) / SR) * np.exp(-t / 0.18) * vel

fx["amb"] += fit(creek(DUR + 0.1)) * env(0, 13.5, 0.1, 0.4)[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.22 * (1 - sum(env(a, b, 0.2, 0.2) for a, b in NIGHTS + [(10.5, 12.5)]))[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.3
for a, b in NIGHTS: place(fx["amb"], fit(crickets(b - a, R))[:, :ns(b - a)] * 0.8, a)
place(fx["amb"], st(rain(1.95)) * np.sin(np.pi * np.minimum(1, tt(1.95) / 1.95)) ** 0.3, 10.55)
place(fx["hit"], st(boom(0.6)), 10.75)
place(fx["amb"], st(cicada(4.0)), 22.6)
# martelo do Zé
for a, b in [(2.5, 5.48), (49.0, 50.2)]:
    for n in range(int(np.ceil(a * 3.2)), int(b * 3.2) + 1):
        th = (n + 0.7) / 3.2
        if a <= th < b: place(fx["foley"], pan(hammer_hit(R, 0.4), -0.2), th)
# peças brotando
for t0, n, d in [(7.3, 6, 0.8), (7.8, 8, 0.9), (wt("alto", 15) - 0.1, 4, 0.6), (wt("alto", 15) + 0.3, 6, 1.0), (19.6, 8, 1.0), (wt("Mureta", 53), 4, 0.6), (wt("porta", 55), 2, 0.4), (wt("Poleiro", 64) - 0.1, 6, 1.2), (wt("ninho", 77) - 0.1, 10, 1.2)]:
    for i in range(n): place(fx["hit"], pan(knock(0.32) if i % 2 else pop(0.3), R.uniform(-0.4, 0.4)), t0 + d * i / max(1, n))
for i in range(6): place(fx["hit"], pan(knock(0.3), R.uniform(-0.3, 0.3)), 53.6 + i * 0.1)        # cerquinha saindo
place(fx["trans"], st(whoosh(0.6, R, 0.18)), wt("tela", 54) - 0.05)
place(fx["foley"], pan(creak(1.0, 0.3), 0), wt("virar", 19))                                       # o galinheiro girando
place(fx["trans"], pan(lp(noise(1.4), 2500, 2) * np.sin(np.pi * tt(1.4) / 1.4) * 0.18, 0), wt("maravalha", 66) - 0.1)
place(fx["foley"], pan(creak(0.5, 0.25), -0.2), wt("tampa", 78) - 0.05)
place(fx["hit"], pan(glock(m2f(88), 0.3, R, 1.4), 0.2), wt("ovo", 79))
# galinhas
for i in range(6): place(fx["foley"], pan(cluck(0.2), R.uniform(-0.6, 0.6)), 8.7 + i * 0.25)
for t0 in [22.6, 23.4, 24.6, 25.6]: place(fx["foley"], pan(cluck(0.16, 0.85), R.uniform(-0.6, 0.6)), t0)
for i in range(22): place(fx["foley"], pan(cluck(0.18), R.uniform(-0.7, 0.7)), 35.75 + i * 0.07 + R.uniform(0, 0.04))
for i in range(14): place(fx["foley"], pan(cluck(0.24, 1.3), R.uniform(-0.8, 0.8)), 37.6 + i * 0.16 + R.uniform(0, 0.06))   # se bicando
for i in range(10): place(fx["foley"], pan(cluck(0.18), R.uniform(-0.7, 0.7)), wt("trinta", 42) - 0.3 + i * 0.1)
for t0 in [45.0, 47.0, 55.8, 56.9, 58.2, 66.8, 67.6, 71.0, 80.0, 86.2, 88.0, 89.0]: place(fx["foley"], pan(cluck(0.16), R.uniform(-0.6, 0.6)), t0)
# gambá
for k in range(6): place(fx["foley"], pan(knock(0.08), 0.3), 50.5 + k * 0.13)
for at in [51.62, 75.05]: place(fx["hit"], pan(chomp(0.55), 0), at)
place(fx["foley"], pan(cluck(0.32, 1.5), 0.1), 51.7)
place(fx["hit"], pan(knock(0.3), 0), 75.1)
place(fx["hit"], pan(boing(0.3), 0.1), 83.5)
place(fx["hit"], pan(sadbone(0.3), 0), wt("fora", 83) - 0.05)
# erros, rebobinados e passos prontos
for a in [10.73, 22.65, 37.6, 50.39, 61.25, 73.34]: place(fx["hit"], pan(buzz(0.28), 0), a)
for a, b in REW: place(fx["trans"], st(tape(b - a)), a); place(fx["hit"], pan(knock(0.35), 0), b - 0.02)
for done in [17.36, 31.79, 45.86, 57.32, 69.63, 81.75]:
    for i, m in enumerate([79, 83, 86]): place(fx["hit"], pan(glock(m2f(m), 0.28, R, 1.0), 0.15), done + 0.07 * i)
for a in [5.48, 17.81, 32.24, 46.31, 57.77, 70.08]: place(fx["hit"], pan(pluck(m2f(67), 0.35, R, 0.6, 0.5), -0.1), a)
place(fx["hit"], pan(glock(m2f(91), 0.25, R, 1.4), -0.2), wt("hotel", 85))
for i in range(8): place(fx["hit"], pan(pop(0.22), R.uniform(-0.8, 0.8)), 85.2 + i * 0.06)
for tw in [5.48, 17.81, 32.24, 46.31, 57.77, 70.08, 87.11]: place(fx["trans"], st(whoosh(0.5, R, 0.2)), tw - 0.25)
gap = np.ones(N)
for a, b in REW: gap = gap * (1 - env(a - 0.05, b + 0.05, 0.06, 0.12))

# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.4, 5)
mu = sum(mus[k] * g for k, g in {"bass": 0.7, "guitar": 0.75, "tri": 0.5, "brush": 0.5, "pad": 0.55, "box": 0.5}.items())
mu = 0.85 * mu + 0.22 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["foley"] * 0.95 + fx["hit"] * 1.0 + fx["trans"] * 0.7
sfx = 0.88 * sfx + 0.15 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same")
mu = mu * (dbg(-12.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :] * gap[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -26) + to(sfx, -28)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
