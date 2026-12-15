# Som do teste "A FAZENDA DO ZÉ — EP. 1: o galinheiro". Tempos: src/videos/fazendaEp01/story.ts.
# Baião de obra alegre de dia, suspense de desenho à noite (gambá), baião leve de manhã e fecho cheio no final.
# Efeitos: martelo nas estacas e na mureta, pops das peças brotando, tela, telhas, fita métrica, tampa do ninho rangendo,
# maravalha, porta, galinhas, passos e fungadas do gambá, a bagunça no galinheiro do Tonho, plaquinhas, folhinha e botões.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets
from tension import drone, stinger, riser
W = json.load(open(f"{D}/words.json")); DUR = 76.6; N = ns(DUR); R = rng(21)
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
TAGS = [0.1, wt("dezesseis", 4) - 0.05, wt("Passo", 11) - 0.05, 13.3, wt("Passo", 17.8) - 0.05, 19.75, wt("Até", 23.9) - 0.05, wt("cinco", 26) - 0.05,
        wt("dezesseis", 27.9) - 0.05, wt("Passo", 29.7) - 0.05, wt("Passo", 41.7) - 0.05, 45.95, wt("Passo", 47.95) - 0.05, wt("Assim", 53.5) - 0.05,
        wt("Passo", 55.2) - 0.05, wt("Episódio", 71.8) - 0.05, 73.1]
CALS = [61.65, 67.3]
CTAS = [wt("marca", 38.5), wt("segue", 39.8), wt("começando", 40.9)]
WHIPZ = [5.95, 11.3, 15.4, 17.8, 25.5, 29.7, 33.5, 41.7, 47.95, 55.25, 61.6, 65.85, 67.25, 71.85]
HAMMER = []
for a, b in [(15.5, 17.75), (29.75, 31.6)]:
    n = int(np.ceil(a * 2.2))
    while (n + 0.68) / 2.2 < b:
        h = (n + 0.68) / 2.2
        if h >= a: HAMMER.append(h)
        n += 1
NIGHT = (61.6, 67.25)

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
# obra de dia: baião alegre (mais leve nas falas do Gustavo explicando, cheio nas obras)
baiao(0, 33.5, ["G", "C", "D", "G"], 1.0)
baiao(33.5, 36.35, ["Em", "D"], 0.9)                    # o Tonho debochando
baiao(36.35, 59.4, ["G", "C", "D", "G", "Em", "C", "D", "G"], 1.0)
# fim de tarde: violão manso
baiao(59.4, 61.6, ["C", "G"], 0.75, light=True); pads(59.4, 61.6, [[48, 55, 60, 64]], 2.2, 0.16, 700)
# a noite do gambá: suspense de desenho
pads(61.6, 67.25, [[45, 48, 52], [44, 47, 52]], 2.2, 0.24, 600); box_line(61.65, 65.3, [69, 0, 72, 0, 68, 0, 71, 0], 0.34, 0.22)
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 420)) * env(61.6, 67.25, 0.3, 0.2)[None, :]
# manhã: violão leve; final: baião cheio e acorde
baiao(67.25, 71.85, ["G", "C", "G", "D"], 0.8, light=True)
baiao(71.85, DUR - 1.3, ["G", "C", "D", "G"], 1.05)
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), DUR - 1.35); place(mus["tri"], pan(triangle(0.4, R, 1.3), -0.3), DUR - 1.35)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
night = env(*NIGHT, 0.2, 0.2)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.34 * night[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.16 * np.clip(1 - night, 0, 1)[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.24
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
for g0 in TAGS: place(fx["hit"], pan(pop(0.4), 0.15), g0)
for c0 in CALS: place(fx["hit"], pan(ding(84, 0.3), -0.1), c0 + 0.25); place(fx["trans"], pan(lp(noise(0.25), 3000, 2) * np.exp(-tt(0.25) / 0.06) * 0.25, 0), c0 + 0.3)
for b0 in CTAS: place(fx["hit"], pan(pop(0.45, 1300), 0.0), b0); place(fx["hit"], pan(ding(91, 0.22), 0.1), b0 + 0.45)
for tw in WHIPZ: place(fx["trans"], st(whoosh(0.45, R, 0.22)), tw - 0.22)
# o lote vazio piscando
for t0 in np.arange(0.15, 2.2, 0.7): place(fx["hit"], pan(ding(96, 0.12), 0), t0)
place(fx["hit"], pan(ding(91, 0.28), 0), wt("galinheiro", 3.5))
# martelo (estacas e mureta) e as peças brotando
for h in HAMMER: place(fx["foley"], pan(knock(0.5), -0.2), h)
for t0 in np.linspace(15.7, 17.5, 6): place(fx["hit"], pan(pop(0.16, 700), R.uniform(-0.4, 0.4)), t0)          # estacas
place(fx["hit"], pan(zipper(0.2, 0.8), 0), 18.0)                                                                  # a seta riscando o chão
for i, t0 in enumerate(np.linspace(19.2, 21.8, 10)): place(fx["hit"], pan(pop(0.2, 800 + 40 * i), R.uniform(-0.5, 0.5)), t0)  # esteios
for i, t0 in enumerate(np.linspace(19.8, 22.2, 7)): place(fx["hit"], pan(ding(79 + [0, 2, 4, 7, 9, 12, 14][i], 0.12), -0.5 + i * 0.16), t0)  # o sol passando
for t0 in np.linspace(30.25, 31.45, 9): place(fx["foley"], pan(thud(0.25), R.uniform(-0.4, 0.4)), t0)              # tijolos
place(fx["foley"], pan(zipper(0.28, 1.0), 0.1), 31.85)                                                            # a tela
for t0 in np.linspace(32.65, 33.35, 6): place(fx["foley"], pan(clack(0.3), R.uniform(-0.5, 0.5)), t0)             # telhas
place(fx["hit"], pan(boing(0.32), 0), wt("Bobagem", 33.5))
for t0 in [42.5, 42.9, 43.25]: place(fx["foley"], pan(thud(0.3), 0), t0)                                          # poleiro
place(fx["foley"], pan(zipper(0.22, 0.85), 0.2), 43.9)                                                            # fita métrica
for t0 in np.linspace(48.95, 49.75, 4): place(fx["hit"], pan(pop(0.3, 1000), R.uniform(-0.3, 0.3)), t0)          # ninhos
place(fx["foley"], pan(creak(0.25), -0.2), 53.7); place(fx["hit"], pan(ding(93, 0.22), 0), 54.35)                 # tampa e o ovo
place(fx["foley"], pan(rustle_(0.3, 0.8), 0), 56.2)                                                               # maravalha
place(fx["hit"], pan(pop(0.3, 1100), 0.2), 57.0)                                                                  # porta
fc = wt("fechada", 59.5); place(fx["foley"], pan(creak(0.22, 0.5), 0.2), fc - 0.1); place(fx["foley"], pan(thud(0.4), 0.2), fc + 0.4)
# galinhas
for a, b, v in [(57.4, 61.6, 0.2), (67.25, 71.85, 0.14), (71.85, DUR - 1.5, 0.1), (33.5, 36.35, 0.1)]:
    t0 = a + 0.2
    while t0 < b - 0.4: place(fx["bug"], pan(cluck(v, R.uniform(600, 850)), R.uniform(-0.6, 0.6)), t0); t0 += R.uniform(0.8, 1.6)
# o gambá rodeando: passinhos e fungadas
for t0 in np.arange(61.7, 64.3, 0.14): place(fx["foley"], pan(step(0.1), np.sin(t0 * 2) * 0.6), t0)
for t0 in [62.4, 63.1, 63.8, 64.6]: place(fx["foley"], pan(sniff(0.22), 0), t0)
sad_trombone(wt("fresta", 64.5) + 0.15, 0.24)
# no galinheiro do Tonho: bagunça
place(fx["hit"], st(stinger(R, 0.3, 1.0, 196)), 66.2)
for t0 in np.arange(66.2, 67.2, 0.12): place(fx["bug"], pan(squawk(0.2, R.uniform(0.2, 0.35)), R.uniform(-0.7, 0.7)), t0 + R.uniform(0, 0.06))
for t0 in np.arange(66.2, 67.2, 0.05): place(fx["foley"], pan(flap(0.16), R.uniform(-0.8, 0.8)), t0)
# fecho: a tampa abrindo por fora
ff = wt("fora", 70.5); place(fx["foley"], pan(creak(0.22, 0.45), 0), ff - 0.45); place(fx["hit"], pan(ding(93, 0.3), 0.1), ff); place(fx["hit"], pan(ding(88, 0.24), -0.1), ff + 0.14)
place(fx["hit"], st(riser(1.6, R, 0.2)), 71.9)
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
