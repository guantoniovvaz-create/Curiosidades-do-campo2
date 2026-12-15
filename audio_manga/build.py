# Som de "MANGA COM LEITE MATA?!" (formato viral, 15/12/2026). Tempos: src/videos/viralManga/story.ts.
# Baião que emenda no loop, gole, vela, relógio da noite, carimbo MITO, projetor do filme antigo; sem acorde final.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets
from tension import drone, stinger, riser
W = json.load(open(f"{D}/words.json")); DUR = 36.12; N = ns(DUR); R = rng(21)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def wt(w, t0=0): return next(x["s"] for x in W["words"] if x["s"] >= t0 and x["w"].lower().startswith(w.lower()))
def noise(d): return R.standard_normal(ns(d))
# marcas (as mesmas de src/videos/viralManga/story.ts)
T_BEBEU = wt("Ele", 5); T_HORA = wt("Uma", 5.5); T_NOITE = wt("noite", 10.5); T_SEMANA = wt("semana", 15.5)
T_VITA = wt("vitamina", 19); T_CONTAM = wt("Contam", 26); T_COPO = wt("copo", 32); T_QUEM = wt("Quem", 22)
STAMP = T_VITA + 0.35
TAGS = [T_QUEM - 0.05, T_CONTAM - 0.05, 28.7]
CALS = [T_HORA - 0.05, T_NOITE - 0.25, T_SEMANA - 0.4]
WHIPZ = [0.8, 4.64, 7.25, 11.15, 15.99, 20.49, 24.72, 31.33, 35.0]
NIGHT = (11.15, 15.99); SEP = (T_CONTAM - 0.1, 31.33)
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

# música: baião que emenda no loop (começa e termina no meio da frase, sem acorde final)
baiao(0, 4.64, ["G", "C", "D", "G"], 1.0)
pads(4.64, 7.25, [[50, 57, 62, 66]], 2.6, 0.2, 700)                      # o gole: suspense curto
baiao(7.25, 11.15, ["Em", "C", "D", "Em"], 0.75, light=True); pads(7.25, 11.15, [[52, 55, 59]], 1.95, 0.14, 600)
pads(11.15, 15.99, [[45, 48, 52], [44, 47, 52]], 2.4, 0.24, 600); box_line(11.2, 15.9, [69, 0, 72, 0, 68, 0, 71, 0], 0.3, 0.2)
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 420)) * env(11.15, 15.99, 0.3, 0.2)[None, :]
baiao(15.99, SEP[0], ["G", "C", "G", "D"], 0.85)
box_line(SEP[0] + 0.05, SEP[1] - 0.1, [64, 67, 71, 67, 62, 66, 69, 66], 0.28, 0.24, 0.1); pads(SEP[0], SEP[1], [[40, 47, 52, 55], [38, 45, 50, 54]], 2.4, 0.18, 500)
baiao(31.33, DUR + 0.3, ["G", "C", "D", "G"], 1.0)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
night = env(*NIGHT, 0.2, 0.2); sep = env(*SEP, 0.1, 0.1)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.34 * night[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.16 * np.clip(1 - night - sep, 0, 1)[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.2 * np.clip(1 - sep, 0, 1)[None, :]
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
for g0 in TAGS: place(fx["hit"], pan(pop(0.4), 0.15), g0)
for c0 in CALS: place(fx["hit"], pan(ding(84, 0.3), -0.1), c0 + 0.25); place(fx["trans"], pan(lp(noise(0.25), 3000, 2) * np.exp(-tt(0.25) / 0.06) * 0.25, 0), c0 + 0.3)
for tw in WHIPZ: place(fx["trans"], st(whoosh(0.45, R, 0.22)), tw - 0.22)
# o gancho: PARA!
place(fx["hit"], st(stinger(R, 0.4, 1.0, 220)), 0.82); place(fx["hit"], pan(boing(0.35), 0), 0.9)
# o gole
for t0 in [4.75, 5.15, 5.5]: place(fx["foley"], pan(gulp(0.55), -0.1), t0)
place(fx["hit"], st(stinger(R, 0.28, 0.8, 196)), T_BEBEU + 0.3)
# a vela acendendo e o relógio da noite
place(fx["foley"], pan(match(0.4), 0.2), 7.35)
for i, t0 in enumerate(np.arange(11.3, 15.9, 0.5)): place(fx["foley"], pan(tick(0.28, 2600 if i % 2 else 2000), 0.3 if i % 2 else -0.3), t0)
for t0 in [9.85, 14.6]: place(fx["hit"], pan(ding(91, 0.28), 0.1), t0); place(fx["hit"], pan(ding(96, 0.2), -0.1), t0 + 0.12)
# a semana: passos do Tonho e do doutor chegando
for t0 in np.arange(16.1, 17.9, 0.23): place(fx["foley"], pan(step(0.14), 0.4 * np.sin(t0 * 3)), t0)
# vitamina pulando + carimbo MITO
place(fx["hit"], pan(boing(0.3), -0.3), T_VITA - 0.05); place(fx["foley"], pan(thud(0.7), 0), STAMP); place(fx["hit"], pan(ding(88, 0.3), 0), STAMP + 0.05)
for i in range(3): place(fx["hit"], pan(ding(96 - i * 2, 0.16), -0.2 + 0.2 * i), STAMP + 0.15 + i * 0.08)
# o projetor do filme antigo (sépia)
proj = bp(noise(SEP[1] - SEP[0]), 800, 4000, 2) * (0.5 + 0.5 * np.sign(np.sin(TAU * 18 * tt(SEP[1] - SEP[0])))) * 0.07
place(fx["amb"], st(proj), SEP[0]); place(fx["foley"], pan(clack(0.4), 0), SEP[0] + 0.05)
for t0 in [27.6, 29.0]: place(fx["foley"], pan(clack(0.25), 0.2), t0)
# me dá um copo! / cuidado...
place(fx["foley"], pan(slurp(0.3), 0.2), T_COPO + 0.1); place(fx["hit"], pan(ding(93, 0.24), 0.2), 33.5)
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
