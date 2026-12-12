# Som do piloto "Capim no meio do milho" (estilo dos reels de referência). Tempos: src/videos/causoCapim/story.ts.
# Trilha country/baião animada com banjo, respiros na praga e na colheita do Tonho, e muito efeito de desenho:
# pops nas plaquinhas, ding na folhinha, botões da chamada, enxada, pulverizador, lagarta mastigando, mariposa, trombone triste.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets
from tension import drone, stinger, riser, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 84.0; N = ns(DUR); R = rng(15)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def wt(w, t0=0): return next(x["s"] for x in W["words"] if x["s"] >= t0 and x["w"].lower().startswith(w.lower()))
def noise(d): return R.standard_normal(ns(d))
# marcas (as mesmas de story.ts)
TAGS = [wt("prestar", 11) - 0.05, wt("capim", 16) - 0.05, wt("desmódio", 20) - 0.05, wt("lagarta-do", 23) - 0.05, wt("passou", 30) - 0.05, wt("passou", 31.7) - 0.05,
        wt("passou", 32.5) - 0.05, wt("empurra-puxa", 54) - 0.05, wt("empurra", 60.5) - 0.05, wt("puxa", 66) - 0.05, wt("vespinhas", 68) - 0.05, wt("duzentas", 71) - 0.05, wt("oitenta", 75) - 0.1]
CALS = [21.4, 42.45, 76.55]
CTAS = [wt("marca", 39), wt("segue", 40), wt("final", 41)]
def hits(a, b, sp): return [(n + 0.65) / sp for n in range(int(np.ceil(a * sp)) - 1, int(b * sp) + 1) if a <= (n + 0.65) / sp < b]
HOES = hits(0, 1.45, 1.6) + hits(15.0, 16.65, 1.8) + hits(81.6, wt("arranca", 81), 1.7)
WHIPZ = [3.45, 15.0, 21.35, 23.35, 28.85, 34.0, 42.4, 55.8, 61.45, 66.6, 69.8, 76.5]

# ---------------- música: country/baião animado de ponta a ponta (viola + "banjo" de dedilhado rápido), com respiros
BPM = 118; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "banjo", "tri", "brush", "pad", "box", "drone"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60]}
def baiao(a, b, prog, vel=1.0, light=False, banjo=True):
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8; ch = CH[prog[int((t - a) / BAR) % len(prog)]]
        if beat in (0, 3, 4): place(mus["bass"], pan(pluck(m2f(ch[0] - 12 + (7 if beat == 3 else 0)), 0.85 * vel, R, 0.5, 0.35, 0.22), 0), t)
        if not light or beat % 2 == 0: place(mus["guitar"], pan(pluck(m2f(ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]), (0.38 + 0.12 * (beat % 2 == 0)) * vel, R, 0.6, 0.6), 0.25), t)
        if banjo and not light:  # rolinho de banjo: 2 notas agudas por colcheia
            for j, m in enumerate([ch[3] + 12, ch[1] + 12] if beat % 2 else [ch[2] + 12, ch[3] + 12]): place(mus["banjo"], pan(pluck(m2f(m), 0.24 * vel, R, 0.35, 0.95, 0.08), -0.35), t + j * BEAT / 4)
        place(mus["tri"], pan(triangle((0.18 if beat % 2 else 0.09) * vel, R, 0.3 if beat % 2 else 0.1), -0.3), t)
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
baiao(0, 21.3, ["G", "C", "D", "G"], 1.0)
# praga: a música fica desconfiada (sem banjo, pad menor + caixinha)
pads(21.35, 28.85, [[40, 47, 52], [41, 48, 53]], 1.9, 0.26, 600); box_line(21.4, 28.8, [76, 0, 75, 0, 71, 0, 72, 0], 0.32, 0.2)
mus["drone"] += fit(drone(DUR, R, 41.2, 0.6, 420)) * (env(21.35, 28.85, 0.2, 0.3) + env(34.0, 37.3, 0.2, 0.3))[None, :]
baiao(28.85, 34.0, ["Am", "Em", "Am", "D"], 0.9, False, False)
pads(34.0, 37.3, [[40, 43, 47]], 3.3, 0.28, 500)
baiao(37.3, 42.4, ["G", "C", "D", "G"], 1.05)                       # chamada no meio: alegre
pads(42.45, 46.55, [[45, 48, 52], [40, 43, 47]], 2.0, 0.25, 600)      # colheita do Tonho: murcha
baiao(46.55, 55.8, ["G", "C", "D", "G"], 1.0)
pads(55.8, 69.8, [[43, 50, 55, 59], [48, 55, 60, 64], [50, 57, 62, 66], [43, 50, 55, 59]], 1.75, 0.2, 1000)
box_line(55.85, 69.8, [67, 71, 74, 79, 74, 71, 72, 76, 79, 84, 79, 76], 0.25, 0.2, 0.35)
for t0 in np.arange(55.8, 69.8, BAR / 2): place(mus["bass"], pan(pluck(m2f(43), 0.5, R, 0.9, 0.3), 0), t0)
baiao(69.8, 83.0, ["C", "D", "G", "Em"], 1.05)
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), wt("capim", 82) + 0.05); place(mus["tri"], pan(triangle(0.4, R, 1.3), -0.3), wt("capim", 82) + 0.05)

# ---------------- efeitos de desenho
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
dusk = env(21.35, 23.35, 0.1, 0.1)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.2 * np.clip(1 - dusk, 0, 1)[None, :]
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.2 * dusk[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.28
def pop(vel=0.4, f0=900): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(f0 * np.exp(-t / 0.03) + 300) / SR) * np.exp(-t / 0.03) * vel
def boing(vel=0.35): d = 0.45; t = tt(d); f = 180 + 120 * np.sin(TAU * 9 * t) * np.exp(-t / 0.15); return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.18) * vel
def ding(m=88, vel=0.32): return glock(m2f(m), vel, R, 1.3)
def chomp(vel=0.3): d = 0.09; t = tt(d); return bp(noise(d), 900, 3500, 2) * np.exp(-t / 0.025) * vel
def thud(vel=0.5): d = 0.18; t = tt(d); return (lp(noise(d), 400, 2) * 0.6 + np.sin(TAU * 70 * t) * 0.6) * np.exp(-t / 0.04) * vel
def flapw(vel=0.2): d = 0.1; t = tt(d); return lp(noise(d), 700, 2) * np.exp(-t / 0.03) * vel
def buzz(d, vel=0.12): t = tt(d); return np.sign(np.sin(TAU * (210 + 15 * np.sin(TAU * 6 * t)) * t)) * lp(np.ones(ns(d)), 2000, 1) * np.sin(np.pi * t / d) ** 0.5 * vel
def hissy(d, vel=0.12): t = tt(d); return bp(noise(d), 2500, 8000, 2) * (0.7 + 0.3 * np.sin(TAU * 4 * t)) * np.minimum(1, np.minimum(t, d - t) / 0.05) * vel
def bleh(vel=0.25): d = 0.6; t = tt(d); return np.sin(TAU * np.cumsum(260 - 120 * t / d + 25 * np.sin(TAU * 14 * t)) / SR) * np.sin(np.pi * t / d) * vel
def sad_trombone(t0, vel=0.32):
    for i, (m, d) in enumerate([(58, 0.35), (57, 0.35), (56, 0.35), (55, 0.9)]): place(fx["hit"], pan(brass(m2f(m), d, vel, R, kind="tuba", fall=(-1.0 if i == 3 else 0)), 0.1), t0 + i * 0.36)
for g0 in TAGS: place(fx["hit"], pan(pop(0.4), 0.15), g0)                 # plaquinha cai: pop
for c0 in CALS: place(fx["hit"], pan(ding(84, 0.3), -0.1), c0 + 0.25); place(fx["trans"], pan(lp(noise(0.25), 3000, 2) * np.exp(-tt(0.25) / 0.06) * 0.25, 0), c0 + 0.3)
for b0 in CTAS: place(fx["hit"], pan(pop(0.45, 1300), 0.0), b0); place(fx["hit"], pan(ding(91, 0.22), 0.1), b0 + 0.45)
for h0 in HOES: place(fx["foley"], pan(thud(0.45), -0.1), h0)
# capim e desmódio brotando: pops em cascata
for i in range(14): place(fx["hit"], pan(pop(0.18, 700 + 60 * i), R.uniform(-0.5, 0.5)), 15.2 + i * 0.18)
for i in range(12): place(fx["hit"], pan(pop(0.16, 1000 + 50 * i), R.uniform(-0.5, 0.5)), 18.1 + i * 0.2)
place(fx["hit"], pan(boing(0.35), 0), wt("propós", 2)); place(fx["hit"], pan(ding(91, 0.3), 0.2), wt("Apostado", 13) + 0.1)
for t0 in np.arange(21.4, 23.3, 0.09): place(fx["bug"], pan(flapw(0.12), R.uniform(-0.4, 0.4)), t0)
place(fx["hit"], st(stinger(R, 0.45, 1.2, 147)), wt("lagarta-do", 23))
for t0 in np.arange(wt("lagarta-do", 23), 28.8, 0.27): place(fx["bug"], pan(chomp(0.28), 0.1), t0)
place(fx["foley"], pan(hissy(5.1, 0.1), 0.25), 28.9)
for t0 in [wt("Passou", 30), wt("Passou", 31.7), wt("Passou", 32.5)]: place(fx["hit"], pan(pop(0.3, 600), 0.2), t0)
for t0 in np.arange(34.1, 36.2, 0.21): place(fx["foley"], pan(pop(0.08, 1800), R.uniform(-0.6, 0.6)), t0 + R.uniform(0, 0.05))
place(fx["hit"], pan(boing(0.3), 0), wt("molhou", 36) - 0.05)
sad_trombone(wt("furado", 44) - 0.05)
place(fx["hit"], pan(ding(88, 0.3), 0.2), wt("verdinho", 46)); place(fx["hit"], pan(ding(93, 0.25), -0.2), wt("verdinho", 46) + 0.15)
place(fx["hit"], pan(ding(86, 0.28), 0), wt("empurra-puxa", 54))
for t0 in np.arange(55.8, 61.4, 0.1): place(fx["bug"], pan(flapw(0.1), 0), t0)
place(fx["bug"], pan(bleh(0.3), 0), wt("sente", 58) + 0.05)
for t0 in np.arange(61.5, 65.0, 0.4): place(fx["hit"], pan(ding(96, 0.08), R.uniform(-0.5, 0.5)), t0)
for i in range(6): place(fx["hit"], pan(pop(0.15, 1500), 0.1), 64.45 + i * 0.07)
place(fx["bug"], pan(buzz(1.9, 0.08), 0.2), 66.6); place(fx["hit"], pan(pop(0.35, 500), 0), 68.5)
place(fx["hit"], pan(ding(84, 0.28), 0), wt("duzentas", 71)); place(fx["hit"], pan(ding(91, 0.32), 0), wt("oitenta", 75))
place(fx["hit"], st(stinger(R, 0.35, 1.0, 196)), wt("capim", 82)); place(fx["hit"], pan(boing(0.35), 0), wt("capim", 82) + 0.05)
for tw in WHIPZ: place(fx["trans"], st(whoosh(0.45, R, 0.22)), tw - 0.22)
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
