# Som de "Como fazer um galinheiro" (teste do formato "como fazer"). Tempos: src/videos/comoGalinheiro/story.ts.
# Baião animado de obra o tempo todo, um "plim" em cada PASSO, martelo nos planos do Zé martelando, "pop" de madeira
# quando cada peça brota, córrego no começo, galinhas cacarejando quando chegam, rangido da tampa e "plim" do ovo.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani, triangle, brush
from sfx_gen import bird_chirps, breeze, whoosh, crickets, hammer_hit
from tension import drone, stinger, riser, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 48.9; N = ns(DUR); R = rng(15)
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
baiao(0, 7.8, ["G", "C", "D", "G"], 0.9, True)
baiao(7.86, 27.4, ["G", "C", "D", "G", "Em", "C", "D", "G"], 1.0)
baiao(27.5, 46.1, ["C", "G", "D", "G", "Am", "D", "G", "G"], 0.95)
box_line(44.05, 46.1, [79, 83, 86, 83, 81, 86], 0.3, 0.22)
baiao(46.19, DUR - 1.4, ["G", "C"], 1.0)
fin = np.zeros(ns(1.8))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.8, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), DUR - 1.35); place(mus["tri"], pan(triangle(0.4, R, 1.4), -0.3), DUR - 1.3)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "hit", "trans"]}
def creek(d): x = bp(noise(d), 600, 3800, 2); m = 0.6 + 0.4 * lp(np.abs(noise(d)), 6, 1) * 4; return x * np.clip(m, 0, 1.4) * 0.12
def pop(vel=0.4): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(700 * np.exp(-t / 0.03) + 220) / SR) * np.exp(-t / 0.03) * vel
def knock(vel=0.4): d = 0.09; t = tt(d); return (bp(noise(d), 300, 1400, 2) * 0.6 + np.sin(TAU * 180 * t)) * np.exp(-t / 0.02) * vel
def cluck(vel=0.25):
    out = np.zeros(ns(0.5)); t0 = 0.0
    for k in range(R.integers(2, 4)):
        d = 0.06 + R.uniform(0, 0.04); t = tt(d); f = R.uniform(650, 900) * (1 - 0.3 * t / d)
        y = np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 0.5 + 0.3 * bp(noise(d), 900, 3000, 2) * np.sin(np.pi * t / d)
        i = ns(t0); out[i:i + len(y)] += y[: len(out) - i]; t0 += d + R.uniform(0.04, 0.09)
    return out * vel
def creak(d=0.5, vel=0.25): t = tt(d); f = 300 + 180 * np.sin(np.pi * t / d); return bp(np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.7 + 0.3 * noise(d)), 400, 2600, 2) * np.sin(np.pi * t / d) * vel
fx["amb"] += fit(creek(DUR + 0.1)) * env(0, 7.9, 0.1, 0.4)[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.22
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.3
# martelo (mesmos tempos do boneco: golpe em (n + 0,7) / 3,2 s), só nos planos em que ele aparece martelando
for a, b in [(0, 3.8), (12.2, 17.3), (27.5, 29.75)]:
    for n in range(int(np.ceil(a * 3.2)), int(b * 3.2) + 1):
        th = (n + 0.7) / 3.2
        if a <= th < b: place(fx["foley"], pan(hammer_hit(R, 0.5 if th < 4 or th > 27 else 0.35), -0.2), th)
# peças brotando (madeira e telha)
for t0, n, d in [(wt("alto") - 0.1, 8, 0.8), (12.25, 6, 1.2), (17.5, 4, 0.7), (18.2, 3, 0.9), (19.5, 3, 0.5), (28.0, 6, 1.6), (33.9, 10, 1.2)]:
    for i in range(n): place(fx["hit"], pan(knock(0.32) if i % 2 else pop(0.3), R.uniform(-0.4, 0.4)), t0 + d * i / max(1, n))
place(fx["trans"], st(whoosh(0.6, R, 0.18)), 18.85)                                   # a tela desenrolando
place(fx["trans"], pan(lp(noise(1.6), 2500, 2) * np.sin(np.pi * tt(1.6) / 1.6) * 0.18, 0), wt("cama", 40) - 0.1)  # maravalha caindo
# galinhas chegando e cacarejando
for i in range(6): place(fx["foley"], pan(cluck(0.22), R.uniform(-0.6, 0.6)), 19.9 + i * 0.27)
for i in range(16): place(fx["foley"], pan(cluck(0.2), R.uniform(-0.7, 0.7)), wt("trinta", 22) - 0.5 + i * 0.09 + R.uniform(0, 0.05))
for t0 in [26.0, 26.9, 31.0, 32.2, 35.0, 37.8, 44.3, 45.2, 46.6, 47.5]: place(fx["foley"], pan(cluck(0.18), R.uniform(-0.6, 0.6)), t0)
place(fx["foley"], pan(creak(0.5, 0.25), -0.2), wt("tampa", 36) - 0.05)
place(fx["hit"], pan(glock(m2f(88), 0.3, R, 1.4), 0.2), wt("ovo", 37))
# "plim" de cada PASSO
for w, t0, m in [("alto", 0, 79), ("leste", 12, 81), ("seis", 19, 83), ("centímetros", 28, 84), ("quatro", 34, 86), ("dez", 41, 88)]:
    place(fx["hit"], pan(glock(m2f(m), 0.32, R, 1.2), 0.15), wt(w, t0) - 0.03)
place(fx["hit"], pan(glock(m2f(91), 0.25, R, 1.4), -0.2), wt("hotel", 44))
for tw in [3.8, 7.86, 12.2, 17.3, 27.5, 33.42, 39.76, 46.19]: place(fx["trans"], st(whoosh(0.5, R, 0.2)), tw - 0.25)
gap = np.ones(N)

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
