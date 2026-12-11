# Som de "Agouro ou ajuda?" (Causos do Zé — formato "teimoso que tinha razão"). Tempos: src/videos/causoCoruja/story.ts.
# Trilha leve e curiosa (baião de violão, triângulo, escovinha, caixinha de música) com dois respiros sombrios (a lenda e
# a meia-noite) + efeitos: martelo, coruja (pio e grito rasgado), filhotes chiando, ratos, asas, gato roncando.
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani, triangle, brush
from sfx_gen import bird_chirps, breeze, whoosh, crickets, hammer_hit
from tension import drone, stinger, riser, boom, owl
W = json.load(open(f"{D}/words.json")); DUR = 88.7; N = ns(DUR); R = rng(15)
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
BPM = 104; BEAT = 60 / BPM; BAR = 4 * BEAT
mus = {k: np.zeros((2, N)) for k in ["bass", "guitar", "tri", "brush", "pad", "box", "timp", "drone"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60], "Bm": [47, 54, 59, 62]}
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
def pads(a, b, chords, dur, vel, warm=800):
    t, i = a, 0
    while t < b - 0.3: place(mus["pad"], pad([m2f(m) for m in chords[i % len(chords)]], min(dur, b - t), vel, R, att=0.8, rel=1.0, warm=warm), t); t += dur; i += 1
baiao(0, 3.05, ["G", "C"], 0.9)
pads(3.1, 5.6, [[40, 47, 52]], 2.5, 0.3, 500); mus["drone"] += fit(drone(DUR, R, 41.2, 0.7, 420)) * (env(3.1, 5.6, 0.1, 0.4) + env(30.0, 33.6, 0.4, 0.4) + env(39.0, 43.4, 0.4, 0.5))[None, :]
baiao(5.6, 21.0, ["G", "C", "D", "G"])
box_line(21.1, 26.4, [71, 74, 79, 74, 76, 72, 71, 0], 0.5, 0.25); pads(21.1, 26.4, [[52, 55, 59], [48, 52, 55]], 2.6, 0.2)
baiao(26.5, 28.85, ["C", "G"], 0.8, True)
pads(30.0, 33.6, [[40, 43, 47], [39, 43, 46]], 1.8, 0.3, 500); box_line(30.1, 33.5, [76, 0, 75, 0, 71, 0], 0.45, 0.2)
baiao(33.7, 39.0, ["Am", "D", "G", "Em"], 0.85, True)
pads(39.0, 43.4, [[40, 43, 47]], 4.4, 0.3, 500)
box_line(43.5, 47.9, [79, 83, 86, 83, 81, 78, 79, 0], 0.32, 0.22); pads(43.5, 47.9, [[55, 59, 62], [50, 54, 57]], 2.2, 0.18)
baiao(48.0, 53.45, ["G", "C", "D", "G"])
box_line(53.5, 55.8, [79, 74, 71, 67, 71, 74], 0.4, 0.2); pads(53.5, 55.8, [[55, 59, 62]], 2.3, 0.18, 700)
baiao(55.9, 65.1, ["G", "D", "Em", "C"], 1.05)
pads(65.2, 68.9, [[52, 55, 59], [50, 54, 57]], 1.85, 0.22); box_line(65.3, 68.9, [71, 0, 72, 0, 74, 0, 76, 0], 0.23, 0.22)
# virada: a ciência — arpejo curioso e luminoso de noite
pads(69.0, 80.7, [[43, 50, 55, 59], [48, 55, 60, 64], [50, 57, 62, 66], [43, 50, 55, 59]], 2.9, 0.22, 1000)
box_line(69.0, 80.7, [67, 71, 74, 79, 74, 71, 72, 76, 79, 84, 79, 76], 0.24, 0.2, 0.35)
for t0 in np.arange(69.0, 80.7, BAR / 2): place(mus["bass"], pan(pluck(m2f(43), 0.5, R, 1.0, 0.3), 0), t0)
baiao(80.8, wt("pros", 86) - 0.05, ["C", "D", "G", "G"], 0.95)
fin = np.zeros(ns(1.8))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.8, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(mus["guitar"], pan(fin, 0.1), wt("pros", 86) + 0.02); place(mus["tri"], pan(triangle(0.4, R, 1.4), -0.3), wt("ratos", 86) + 0.05)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "owl", "hit", "trans"]}
night = env(3.1, 5.6, 0.05, 0.1) + env(9.4, 11.7, 0.1, 0.1) + env(30.0, 33.6, 0.1, 0.1) + env(39.0, 43.4, 0.1, 0.1) + env(45.0, 47.9, 0.1, 0.1) + env(53.5, 55.8, 0.1, 0.1) + env(69.0, 80.7, 0.1, 0.1)
day = np.clip(1 - night, 0, 1)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.22 * night[None, :]
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.22 * day[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * 0.3
# martelo (mesmos tempos do boneco: golpe em (n + 0,7) / 3,2 s)
for a, b in [(0, 3.1), (1.8, 3.1), (18.3, 19.45)]:
    for n in range(int(np.ceil(a * 3.2)), int(b * 3.2) + 1):
        th = (n + 0.7) / 3.2
        if a <= th < b and (a, b) != (1.8, 3.1): place(fx["foley"], pan(hammer_hit(R, 0.55), -0.2), th)
def screech(d=1.0, vel=0.6):
    t = tt(d); x = bp(noise(d), 1800, 5200, 2) * (0.6 + 0.4 * np.sin(TAU * 38 * t)) * (0.5 + 0.5 * np.sin(TAU * 7 * t) ** 2)
    x += 0.3 * np.sin(TAU * np.cumsum(2400 + 500 * np.sin(TAU * 3 * t)) / SR); return fades(x * np.sin(np.pi * t / d) ** 0.6 * vel, 0.02, 0.2)
def squeak(vel=0.3): d = 0.09 + R.uniform(0, 0.06); t = tt(d); f = R.uniform(3600, 5200) * (1 + 0.25 * np.sin(np.pi * t / d)); return np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * vel
def hiss(d=0.5, vel=0.2): t = tt(d); return hp(noise(d), 2800, 2) * np.sin(np.pi * t / d) ** 0.7 * vel
def flap(vel=0.3): d = 0.18; t = tt(d); return lp(noise(d), 500, 2) * np.exp(-t / 0.05) * vel
def snore(d=1.6, vel=0.25): t = tt(d); return lp(noise(d), 300, 2) * np.sin(np.pi * t / d) ** 2 * (0.6 + 0.4 * np.sin(TAU * 30 * t)) * vel
def pop(vel=0.4): d = 0.12; t = tt(d); return np.sin(TAU * np.cumsum(900 * np.exp(-t / 0.03) + 300) / SR) * np.exp(-t / 0.03) * vel
ta = wt("assombra")
place(fx["hit"], st(stinger(R, 0.7, 2.0, 110)), ta + 0.03); place(fx["owl"], pan(owl(R, 0.5), 0.2), ta + 0.4)
for i in range(14): place(fx["foley"], pan(squeak(0.22), R.uniform(-0.5, 0.5)), 9.6 + i * 0.15 + R.uniform(0, 0.08))
place(fx["foley"], pan(lp(noise(2.0), 2500, 2) * 0.12, 0), 9.6)  # roendo
place(fx["hit"], pan(pop(0.35), 0.3), wt("veneno", 14)); place(fx["hit"], pan(pop(0.3), -0.3), wt("ratoeira", 13))
place(fx["foley"], pan(np.sin(TAU * np.cumsum(np.full(ns(0.6), 520) * (1 + 0.3 * np.sin(np.linspace(0, 3, ns(0.6))))) / SR) * np.sin(np.linspace(0, np.pi, ns(0.6))) * 0.18, 0.3), wt("gordo", 15) - 0.1)  # miau
for t0 in np.arange(21.1, 22.95, 0.25): place(fx["owl"], pan(flap(0.3), 0.2), t0)
place(fx["owl"], pan(owl(R, 0.35), 0.1), 24.0)
place(fx["hit"], pan(glock(m2f(84), 0.3, R, 1.4), 0.2), wt("suindara", 25))
place(fx["hit"], st(stinger(R, 0.5, 1.4, 147)), wt("rasga", 28)); place(fx["hit"], st(boom(0.4, 44)), wt("rasga", 28))
place(fx["owl"], pan(screech(1.0, 0.45), -0.2), wt("grita", 30) + 0.05); place(fx["hit"], st(boom(0.6, 38)), wt("morrer", 33))
place(fx["trans"], st(riser(1.4, R, 0.25)), 39.2)
place(fx["owl"], pan(screech(1.3, 0.7), 0.0), wt("grito", 39) - 0.03); place(fx["owl"], pan(screech(1.0, 0.6), 0.0), 41.05); place(fx["hit"], st(boom(0.7, 36)), 41.0)
for i in range(10): place(fx["owl"], pan(hiss(0.45, 0.15), -0.4 + 0.08 * i), 45.1 + i * 0.29)
place(fx["hit"], pan(pop(0.35), 0.3), 48.4)
for i in range(3): place(fx["owl"], pan(hiss(0.3, 0.06), 0.3), 54.0 + i * 0.6)
place(fx["trans"], pan(lp(noise(0.5), 400, 2) * np.exp(-tt(0.5) / 0.1) * 0.6, 0), 56.0); place(fx["trans"], pan(lp(noise(0.5), 400, 2) * np.exp(-tt(0.5) / 0.1) * 0.6, 0), 21.15)
place(fx["hit"], pan(pop(0.4), 0.2), 58.6)
for i in range(34): place(fx["foley"], pan(squeak(0.22), R.uniform(-0.7, 0.7)), 59.5 + i * 0.16 + R.uniform(0, 0.1))
for t0 in [62.3, 63.9]: place(fx["foley"], pan(snore(1.5, 0.3), 0.15), t0)
place(fx["hit"], st(stinger(R, 0.4, 1.0, 196)), wt("nenhum", 66))
for t0 in np.arange(70.9, 73.9, 0.24): place(fx["owl"], pan(flap(0.32), 0.1), t0)
place(fx["foley"], pan(squeak(0.3), 0.2), 71.6)
for i in range(8): place(fx["owl"], pan(hiss(0.4, 0.14), -0.3 + 0.08 * i), 74.0 + i * 0.28)
place(fx["hit"], pan(glock(m2f(86), 0.3, R, 1.6), 0.2), wt("cento", 73)); place(fx["hit"], pan(glock(m2f(88), 0.3, R, 1.6), -0.2), wt("três", 78))
for t0 in np.arange(76.3, 78.45, 0.26): place(fx["owl"], pan(flap(0.28), R.uniform(-0.4, 0.4)), t0)
place(fx["hit"], pan(pop(0.35), -0.2), wt("chap", 80))
place(fx["owl"], pan(owl(R, 0.4), 0.2), wt("ratos", 86) + 0.3)
for tw in [3.1, 5.59, 11.72, 26.5, 30.0, 39.0, 69.0, 80.75]: place(fx["trans"], st(whoosh(0.5, R, 0.22)), tw - 0.25)

# ---------------- silêncio antes do grito da meia-noite e no preto
gap = np.ones(N)
for a, b in [(wt("grito", 39) - 0.35, wt("grito", 39) - 0.04)]:
    i, j = ns(a), ns(b); k = ns(0.06); gap[i:j] = 0.08; gap[i - k:i] = np.linspace(1, 0.08, k); gap[j:j + k] = np.linspace(0.08, 1, k)
for a, b in [(20.85, 21.3), (55.6, 56.1)]:
    i, j = ns(a), ns(b); gap[i:j] *= 0.25 + 0.75 * np.abs(np.linspace(-1, 1, j - i))

# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.4, 5)
mu = sum(mus[k] * g for k, g in {"bass": 0.7, "guitar": 0.75, "tri": 0.5, "brush": 0.5, "pad": 0.55, "box": 0.5, "timp": 0.6, "drone": 0.7}.items())
mu = 0.85 * mu + 0.22 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["foley"] * 0.95 + fx["owl"] * 1.1 + fx["hit"] * 1.0 + fx["trans"] * 0.7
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
