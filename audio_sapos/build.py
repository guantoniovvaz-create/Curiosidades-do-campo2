# Som do teste "Os sapos que tomaram conta da Austrália" (formato "só a história"). Tempos: src/videos/causoSapos/story.ts.
# Varanda de noite (violão manso + grilos), flashback de 1935 com chiado de disco velho e baião de banjo, suspense de
# desenho no "sapo olhou pro besouro", escalada no espalhamento, e efeitos: coaxar, pulos, língua, besouro mastigando,
# cachorro, caixotes, pops nas plaquinhas, ding na folhinha, botões da chamada.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani, triangle, brush, brass
from sfx_gen import bird_chirps, breeze, whoosh, crickets
from tension import drone, stinger, riser, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 89.35; N = ns(DUR); R = rng(15)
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
TAGS = [wt("sapo-cururu", 16) - 0.05, wt("cento", 18.8) - 0.05, wt("morreu", 20.4) - 0.1, wt("milhares", 27.5) - 0.05, wt("dez", 33) - 0.05, wt("sessenta", 61) - 0.05, wt("milhão", 69.5) - 0.05]
CALS = [5.05, 21.95, 29.15, 60.0, 67.98]
CTAS = [wt("marca", 37), wt("segue", 38.5), wt("desanda", 39.5)]
WHIPZ = [5.0, 9.6, 14.0, 18.85, 21.9, 29.1, 41.3, 50.9, 59.95, 67.95, 72.9, 76.0, 79.05, 83.45]
SEPIA = [(5.0, 67.95), (79.05, 83.45)]
PORCH = [(0, 5.0), (76.0, 79.05), (83.45, DUR)]

# ---------------- música
BPM = 116; BEAT = 60 / BPM; BAR = 4 * BEAT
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
# varanda: violão manso
baiao(0, 5.0, ["G", "Em", "C", "D"], 0.8, light=True); pads(0, 5.0, [[43, 50, 55, 59], [40, 47, 52, 55]], 2.5, 0.16, 700)
# 1935: baião de banjo, alegre, até o "Me dá dez caixotes!" e a chamada
baiao(5.0, 41.3, ["G", "C", "D", "G", "G", "C", "D", "G"], 1.0)
# o sapo olha pro besouro: suspense de desenho (pizzicato da caixinha + pad)
pads(41.3, 50.9, [[45, 48, 52], [44, 47, 52]], 2.4, 0.24, 600); box_line(41.35, 49.4, [69, 0, 72, 0, 68, 0, 71, 0], 0.36, 0.22)
mus["drone"] += fit(drone(DUR, R, 55.0, 0.5, 420)) * env(41.3, 49.5, 0.3, 0.3)[None, :]
# come tudo, cachorro, espalha: baião em lá menor, cada vez mais cheio
baiao(50.9, 59.95, ["Am", "E", "Am", "E"], 0.95)
baiao(59.95, 67.95, ["Am", "Em", "D", "E"], 1.1)
# hoje: o mapa e o besouro tranquilo
pads(67.95, 76.0, [[43, 50, 55, 59], [48, 55, 60, 64], [50, 57, 62, 66], [43, 50, 55, 59]], 2.0, 0.2, 1000)
box_line(68.0, 76.0, [67, 71, 74, 79, 74, 71, 72, 76], 0.25, 0.18, 0.35)
# varanda de novo; volta do flashback; o fecho
baiao(76.0, 79.05, ["G", "C"], 0.8, light=True)
baiao(79.05, 83.45, ["G", "C", "D", "G"], 0.85, banjo=True)
baiao(83.45, wt("pulou", 84) + 0.3, ["G"], 0.7, light=True)
baiao(86.0, DUR - 0.6, ["G", "C", "D", "G"], 1.0)
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), wt("também", 87) + 0.15); place(mus["tri"], pan(triangle(0.4, R, 1.3), -0.3), wt("também", 87) + 0.15)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "bug", "hit", "trans"]}
night = sum(env(a, b, 0.1, 0.1) for a, b in PORCH); old = sum(env(a, b, 0.05, 0.05) for a, b in SEPIA)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.32 * night[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.16 * np.clip(1 - night, 0, 1)[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.24
# chiado de disco velho no flashback
crk = np.zeros(N); idx = R.integers(0, N, int(DUR * 18)); crk[idx] = R.uniform(-1, 1, len(idx)); crk = hp(crk, 1500, 2) * 0.9 + hp(R.standard_normal(N), 3000, 2) * 0.03
fx["amb"] += st(crk * old) * 0.55
def pop(vel=0.4, f0=900): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(f0 * np.exp(-t / 0.03) + 300) / SR) * np.exp(-t / 0.03) * vel
def boing(vel=0.35): d = 0.45; t = tt(d); f = 180 + 120 * np.sin(TAU * 9 * t) * np.exp(-t / 0.15); return np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.18) * vel
def ding(m=88, vel=0.32): return glock(m2f(m), vel, R, 1.3)
def chomp(vel=0.3): d = 0.09; t = tt(d); return bp(noise(d), 900, 3500, 2) * np.exp(-t / 0.025) * vel
def thud(vel=0.5): d = 0.18; t = tt(d); return (lp(noise(d), 400, 2) * 0.6 + np.sin(TAU * 70 * t) * 0.6) * np.exp(-t / 0.04) * vel
def croak(vel=0.3, f0=150, d=0.55):  # coaxar: ronco grave pulsado
    t = tt(d); am = (0.5 + 0.5 * np.sign(np.sin(TAU * 22 * t))) * np.sin(np.pi * t / d) ** 0.6
    x = np.sin(TAU * f0 * t) + 0.5 * np.sin(TAU * 2 * f0 * t) + 0.25 * np.sin(TAU * 3 * f0 * t); return lp(x * am, 1400, 2) * vel
def hop(vel=0.2): d = 0.1; t = tt(d); return np.sin(TAU * np.cumsum(500 + 900 * t / d) / SR) * np.exp(-t / 0.03) * vel
def slurp(vel=0.3): d = 0.3; t = tt(d); return np.sin(TAU * np.cumsum(300 + 1400 * (t / d) ** 2) / SR) * np.sin(np.pi * t / d) * vel
def sniff(vel=0.2): d = 0.16; t = tt(d); return bp(noise(d), 1500, 5000, 2) * np.sin(np.pi * t / d) * vel
def slide_down(vel=0.3, d=1.1): t = tt(d); return np.sin(TAU * np.cumsum(1400 * (1 - 0.8 * t / d)) / SR) * np.minimum(1, (d - t) / 0.1) * vel
def sad_trombone(t0, vel=0.32):
    for i, (m, dd) in enumerate([(58, 0.3), (57, 0.3), (56, 0.3), (55, 0.7)]): place(fx["hit"], pan(brass(m2f(m), dd, vel, R, kind="tuba", fall=(-1.0 if i == 3 else 0)), 0.1), t0 + i * 0.3)
for g0 in TAGS: place(fx["hit"], pan(pop(0.4), 0.15), g0)
for c0 in CALS: place(fx["hit"], pan(ding(84, 0.3), -0.1), c0 + 0.25); place(fx["trans"], pan(lp(noise(0.25), 3000, 2) * np.exp(-tt(0.25) / 0.06) * 0.25, 0), c0 + 0.3)
for b0 in CTAS: place(fx["hit"], pan(pop(0.45, 1300), 0.0), b0); place(fx["hit"], pan(ding(91, 0.22), 0.1), b0 + 0.45)
for tw in WHIPZ: place(fx["trans"], st(whoosh(0.45, R, 0.22)), tw - 0.22)
# coaxar
for t0 in [0.1, 0.9]: place(fx["bug"], pan(croak(0.35), 0.1), t0)
for t0 in np.arange(18.9, 21.9, 0.35): place(fx["bug"], pan(croak(0.12, R.uniform(120, 200), 0.4), R.uniform(-0.6, 0.6)), t0 + R.uniform(0, 0.15))
for t0 in np.arange(21.9, 24.5, 0.5): place(fx["bug"], pan(croak(0.14, R.uniform(130, 180)), R.uniform(-0.6, 0.6)), t0)
for t0 in np.arange(59.95, 67.95, 0.16): place(fx["bug"], pan(croak(0.08, R.uniform(110, 220), 0.35), R.uniform(-0.8, 0.8)), t0 + R.uniform(0, 0.1))
for t0 in [55.4, 56.0]: place(fx["bug"], pan(croak(0.3, 130), 0), t0)
for t0 in [79.3, 80.2]: place(fx["bug"], pan(croak(0.14, 160), -0.2), t0)
for t0 in [86.3, 87.3, 88.3]: place(fx["bug"], pan(croak(0.3, 140), -0.1), t0)
# pulos
for t0 in np.arange(29.2, 31.6, 0.11): place(fx["foley"], pan(hop(0.12), R.uniform(-0.5, 0.5)), t0 + R.uniform(0, 0.05))
for t0 in np.arange(41.35, 43.3, 0.2): place(fx["foley"], pan(hop(0.14), R.uniform(-0.4, 0.4)), t0)
for t0 in np.arange(64.1, 67.9, 0.07): place(fx["foley"], pan(hop(0.07), R.uniform(-0.8, 0.8)), t0 + R.uniform(0, 0.04))
for i in range(3): place(fx["foley"], pan(hop(0.2), -0.3), wt("embora", 49.5) - 0.3 + i * 0.6)
# filhotes brotando: cascata de pops
for i in range(40): place(fx["hit"], pan(pop(0.1, 900 + 25 * i), R.uniform(-0.7, 0.7)), 27.3 + i * 0.035)
# língua
place(fx["foley"], pan(slurp(0.35), 0.1), wt("tudo", 18) - 0.1)
for w in [("grilo", 50.9), ("barata", 51.5)]: place(fx["foley"], pan(slurp(0.32), 0.1), wt(*w) - 0.15); place(fx["foley"], pan(chomp(0.3), 0.1), wt(*w) + 0.2)
for t0 in np.arange(53.1, 55.2, 0.3): place(fx["foley"], pan(chomp(0.22), 0), t0)
# besouro mastigando lá no alto
for a, b in [(7.3, 9.55), (43.5, 47.2), (48.8, 50.8), (72.95, 75.4)]:
    for t0 in np.arange(a, b, 0.22): place(fx["bug"], pan(chomp(0.16), 0.2), t0)
place(fx["hit"], pan(ding(93, 0.3), 0.2), wt("tranquilo", 74.5)); place(fx["hit"], pan(ding(88, 0.24), -0.2), wt("tranquilo", 74.5) + 0.14)
# o sapo e o besouro se encaram
place(fx["hit"], pan(boing(0.22), -0.2), wt("olhou", 45.6)); place(fx["hit"], pan(boing(0.22), 0.2), wt("olhou", 47.2))
place(fx["hit"], pan(slide_down(0.22, 0.6), 0), wt("embora", 49.5) - 0.2)
# caixotes um a um
c0 = wt("dez", 33)
for i in range(10): place(fx["foley"], pan(thud(0.35), 0.3), c0 + i * 0.14)
place(fx["hit"], pan(boing(0.3), 0), wt("teimoso", 11.5))
place(fx["hit"], pan(ding(91, 0.28), 0), wt("inteiro", 3.5))
sad_trombone(wt("morreu", 20.4) + 0.25, 0.26)
for t0 in np.arange(25.6, 27.2, 0.3): place(fx["hit"], pan(ding(R.integers(88, 98), 0.1), R.uniform(-0.5, 0.5)), t0)
# cachorro
for t0 in np.arange(55.6, 57.4, 0.22): place(fx["foley"], pan(sniff(0.22), 0.3), t0)
place(fx["hit"], pan(slide_down(0.3, 1.2), 0), 57.5); place(fx["foley"], pan(thud(0.5), 0.2), 57.6)
# o mapa
place(fx["hit"], st(riser(3.5, R, 0.25)), 68.4)
# o pulo no colo
place(fx["hit"], pan(boing(0.4), -0.2), wt("pulou", 84)); place(fx["hit"], st(stinger(R, 0.35, 1.0, 196)), wt("pulou", 84) + 0.35)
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
