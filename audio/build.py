# Som do "As formigas fazendeiras": trilha original (baião caipira + climas), efeitos sintetizados e mixagem com a voz.
# Tudo travado nos tempos da imagem (src/videos/formigas/scene.ts: SHOTS, T, FLASHES).
# Rodar da raiz do projeto: python3 audio/build.py   -> audio/mix.wav (48 kHz, duração exata), audio/stems/*.wav
import sys, os, json
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "tpl"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg, smooth_noise
from instruments import pluck, pad, glock, musicbox, triangle, brush, timpani
from sfx_gen import bird_chirps, crickets, breeze, push_thump, whoosh

# A voz do Geraldo ficou mais pausada: tudo que foi marcado na linha do tempo antiga passa por o2n()
# (mesmo mapa de audio/warp.json que a imagem usa). Os loops de música mantêm o andamento; só as seções mudam de lugar.
WARP = json.load(open("audio/warp.json"))
_A = np.array(WARP["anchors"])
def o2n(t): return float(np.interp(t, _A[:, 0], _A[:, 1]))
OLD = 1908 / 30
DUR = WARP["frames"] / 30
N = ns(DUR)
R = rng(7)
W = json.load(open("audio/words.json"))

# ---------------------------------------------------------------- tempos da imagem
FLASH_T = [o2n(f / 30) for f in [86, 212, 632, 1025, 1139, 1392, 1599]]
SEC = {
    "intro": (0.0, 2.867), "night": (2.867, 7.067), "farm": (7.067, 21.067), "under1": (21.067, 31.9), "farmer": (31.9, 34.167),
    "ancient": (34.167, 37.967), "under2": (37.967, 46.4), "queen": (46.4, 53.3), "quiet": (53.3, 56.35), "outro": (56.35, OLD),
}
SEC = {k: (o2n(a), o2n(b)) for k, (a, b) in SEC.items()}
T = dict(horta=1.04, caiu=1.69, bravo=11.76, horta2=13.93, respirou=15.44, fundo=15.80, picam=22.96, pedacinhos=23.83, saliva=25.75,
         massa=27.06, plantam=28.62, fungo=29.06, fazendeiras=33.07, tirando=43.56, adoecer=45.60,
         pedacinho=49.34, semente=51.26, plantacao=52.13, siga=60.95)
T = {k: o2n(v) for k, v in T.items()}

def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env_seg(a, b, fin=0.25, fout=0.35):  # a, b na linha do tempo antiga
    a, b = o2n(a), o2n(b)
    e = np.zeros(N); i, j = ns(a), min(N, ns(b))
    if j <= i: return e
    e[i:j] = 1
    k = min(ns(fin), j - i); e[i:i + k] *= np.linspace(0, 1, k)
    k = min(ns(fout), j - i); e[j - k:j] *= np.linspace(1, 0, k)
    return e
def as_st(x):
    x = np.asarray(x, float)
    return x if x.ndim == 2 else widen(x, R)
def fit(x):
    x = as_st(x)
    if x.shape[1] < N: x = np.pad(x, ((0, 0), (0, N - x.shape[1])))
    return x[:, :N]

# ---------------------------------------------------------------- música
BPM = 108; BEAT = 60 / BPM; BAR = 4 * BEAT
music = {k: np.zeros((2, N)) for k in ["bass", "guitar", "tri", "brush", "pad", "glock", "box", "timp"]}
CH = {"G": [55, 59, 62, 67], "C": [48, 55, 60, 64], "D": [50, 57, 62, 66], "Em": [52, 55, 59, 64], "Am": [45, 52, 57, 60]}
PROG_FARM = ["G", "C", "D", "G"]; PROG_UNDER = ["Em", "C", "G", "D"]
def chord_at(t, prog): return prog[int(t / BAR) % len(prog)]
for name in ["intro", "farm", "farmer", "outro"]:
    a, b = SEC[name]
    t = np.ceil(a / (BEAT / 2)) * (BEAT / 2)
    while t < b - 0.05:
        beat = int(round(t / (BEAT / 2))) % 8
        ch = CH[chord_at(t, PROG_FARM)]
        if beat in (0, 3, 4):  # baixo de baião
            root = ch[0] - 12 + (7 if beat == 3 else 0)
            place(music["bass"], pan(pluck(m2f(root), 0.9, R, 0.6, 0.35, 0.22), 0), t)
        note = ch[[1, 2, 3, 2, 1, 2, 3, 2][beat]]
        place(music["guitar"], pan(pluck(m2f(note), 0.42 + 0.12 * (beat % 2 == 0), R, 0.7, 0.6), 0.25), t)
        place(music["tri"], pan(triangle(0.22 if beat % 2 else 0.12, R, 0.35 if beat % 2 else 0.12), -0.3), t)
        if beat in (2, 6): place(music["brush"], pan(brush(0.35, R), 0.1), t)
        t += BEAT / 2
MEL = [(0, 74), (0.5, 76), (1, 79), (2, 78), (2.5, 76), (3, 74), (4, 71), (4.5, 74), (5, 76), (6, 74)]
for t0 in [0.15, o2n(57.0), o2n(60.6)]:
    for (bt, m) in MEL:
        if t0 + bt * BEAT < DUR - 0.3: place(music["glock"], pan(glock(m2f(m), 0.5, R, 1.2), 0.2), t0 + bt * BEAT)
fin = np.zeros(ns(1.6))
for i, m in enumerate([43, 55, 59, 62, 67, 71]):
    y = pluck(m2f(m), 0.6, R, 1.6, 0.6); d = int(i * 0.025 * SR); fin[d:] += y[: len(fin) - d]
place(music["guitar"], pan(fin, 0.1), o2n(62.0))
def pad_sec(a, b, prog, oct=0, vel=0.32, warm=900):
    t = a
    while t < b - 0.2:
        d = min(BAR, b - t)
        ch = CH[chord_at(t - a, prog)]
        place(music["pad"], pad([m2f(m + oct) for m in ch[1:]], d, vel, R, att=0.5, rel=0.8, warm=warm), t)
        t += BAR
pad_sec(*SEC["night"], ["Em", "Am"], 0, 0.28, 700)
pad_sec(*SEC["under1"], PROG_UNDER); pad_sec(*SEC["under2"], PROG_UNDER)
pad_sec(*SEC["ancient"], ["Em", "Em"], -12, 0.4, 500)
pad_sec(*SEC["queen"], ["C", "D", "Em", "G"], 0, 0.3, 1200)
pad_sec(*SEC["quiet"], ["G", "C"], 0, 0.22, 700)
for i, t0 in enumerate(np.arange(3.0, 6.9, 0.75)):
    place(music["glock"], pan(glock(m2f([76, 79, 74, 71, 76, 72][i % 6]), 0.28, R, 1.6), -0.2 + 0.4 * (i % 2)), t0)
for name in ["under1", "under2"]:
    a, b = SEC[name]
    t = a + 0.1
    while t < b - 0.1:
        k = int(round((t - a) / (BEAT / 2)))
        ch = CH[chord_at(t - a, PROG_UNDER)]
        place(music["box"], pan(musicbox(m2f(ch[[1, 2, 3, 2][k % 4]] + 12), 0.32, R, 1.0), 0.15), t)
        if k % 4 == 0: place(music["bass"], pan(pluck(m2f(ch[0] - 12), 0.6, R, 1.0, 0.25), 0), t)
        t += BEAT / 2
for i in range(16):
    place(music["glock"], pan(glock(m2f([67, 71, 74, 79, 83, 86, 91, 95][i % 8] - (12 if i < 8 else 0)), 0.3, R, 1.0), -0.3 + i * 0.04), o2n(47.4) + i * 0.16)
for t0 in [o2n(x) for x in [34.3, 35.45, 36.6, 37.3]]:
    place(music["timp"], pan(timpani(m2f(40), 0.5, R, 2.0), 0), t0)

# ---------------------------------------------------------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "magic", "comic", "wings"]}
def noise(d): return R.standard_normal(ns(d))
def click(f0=3500, d=0.025, vel=1.0):
    t = tt(d); return bp(noise(d), f0 * 0.7, min(f0 * 1.6, 20000), 2) * np.exp(-t / 0.004) * vel
def plip(f0=1200, d=0.12, vel=0.6):
    t = tt(d); f = f0 * (1 + 0.8 * np.exp(-t / 0.02)); y = np.sin(TAU * np.cumsum(f) / SR) * np.exp(-t / 0.035)
    return fades(y * vel, 0.001, 0.02)
def step(vel=0.5):
    t = tt(0.12); return (lp(noise(0.12), 900) * np.exp(-t / 0.03) + bp(noise(0.12), 2500, 7000, 2) * np.exp(-t / 0.015) * 0.4) * vel
def slide_whistle(f0, f1, d=0.45, vel=0.35):
    t = tt(d); f = np.geomspace(f0, f1, len(t)) * (1 + 0.012 * np.sin(TAU * 6 * t))
    ph = TAU * np.cumsum(f) / SR
    return fades((np.sin(ph) + 0.15 * np.sin(2 * ph)) * vel * (0.6 + 0.4 * np.sin(np.pi * t / d)), 0.01, 0.06)
def chime(t0, root=84, n=6, vel=0.32, buf="magic"):
    for i in range(n): place(fx[buf], pan(glock(m2f(root + [0, 4, 7, 12, 16, 19, 24][i % 7]), vel, R, 1.4), -0.4 + 0.16 * i), t0 + i * 0.055)
def breath(d, vel=0.25, up=True):
    t = tt(d); return bp(noise(d), 500 if up else 350, 2500 if up else 1800, 2) * np.sin(np.pi * t / d) ** 1.5 * vel

day = env_seg(0, 2.867) + env_seg(7.067, 21.067) + env_seg(56.35, OLD, 0.3, 1.0)
gold = env_seg(46.4, 50.9) + env_seg(53.3, 56.35)
under = env_seg(21.067, 34.167) + env_seg(37.967, 46.4) + env_seg(50.9, 53.3)
nightE = env_seg(2.867, 7.067); old = env_seg(34.167, 37.967)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.35 * (day + gold + old) + 0.2 * nightE)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.55)) * (0.5 * day + 0.25 * gold + 0.6 * old)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.6 * nightE
rumble = lp(R.standard_normal(N), 140, 2) * (0.6 + 0.4 * smooth_noise(N, R, 0.3))
fx["amb"] += st(rumble) * (0.5 * under + 1.4 * old * (1 + 1.5 * env_seg(35.3, 36.4, 0.3, 0.6)))
ants = env_seg(7.067, 10.15) * 0.9 + under * 0.4 + env_seg(39.0, 42.1) * 0.5 + env_seg(53.3, 56.35) * 0.5
t0 = 0.0
while t0 < DUR:
    k = ants[min(N - 1, ns(t0))]
    if k > 0.01: place(fx["foley"], pan(click(R.uniform(4000, 7000), 0.012, 0.08 * k), R.uniform(-0.6, 0.6)), t0)
    t0 += R.uniform(0.018, 0.05)
for tf in FLASH_T: place(fx["comic"], as_st(whoosh(0.55, R, 0.3)), tf - 0.32, 0.5)
for t0 in [0.05, 0.34, 0.64, 0.93]: place(fx["foley"], pan(step(0.5), 0.05), t0)
place(fx["comic"], pan(slide_whistle(700, 1500, 0.22, 0.25), 0), T["horta"] - 0.02)
place(fx["comic"], pan(slide_whistle(1500, 380, 0.5, 0.33), 0), T["caiu"] - 0.06)
place(fx["foley"], as_st(push_thump(R)), 2.05, 0.8)
for k in range(8, 0, -1):
    tv = 3.3 + (8 - k) * 0.33
    for j in range(3): place(fx["foley"], pan(click(R.uniform(2500, 4500), 0.03, 0.35), -0.2), tv - 0.05 + j * 0.03)
t0 = 10.2
while t0 < 11.6: place(fx["foley"], pan(step(0.55), 0.1), t0); t0 += 0.161
place(fx["foley"], as_st(push_thump(R)), T["bravo"] - 0.02, 0.9)
place(fx["foley"], as_st(push_thump(R)), T["horta2"] - 0.02, 0.8)
place(fx["foley"], pan(breath(0.42, 0.22, True), 0.2), T["respirou"] - 0.02)
place(fx["foley"], pan(breath(0.5, 0.18, False), 0.2), T["fundo"] + 0.05)
for i in range(14):
    tb = T["picam"] - 0.05 + (i % 12) * ((T["pedacinhos"] + 0.4 - T["picam"]) / 12) + (i // 12) * 0.05
    place(fx["foley"], pan(click(R.uniform(2200, 3800), 0.03, 0.45), R.uniform(-0.4, 0.4)), tb)
    place(fx["foley"], pan(plip(R.uniform(1500, 2400), 0.08, 0.12), 0), tb + 0.05)
for i in range(6): place(fx["foley"], pan(plip(R.uniform(900, 1400), 0.14, 0.35), -0.3 + i * 0.12), T["saliva"] - 0.1 + i * 0.12 + 0.35)
sq = lp(noise(0.5), 600, 2) * np.sin(np.linspace(0, np.pi, ns(0.5))) ** 2 * (1 + 0.5 * np.sin(TAU * 18 * tt(0.5)))
place(fx["foley"], pan(sq * 0.6, 0), T["massa"] - 0.3)
place(fx["foley"], pan(plip(700, 0.15, 0.4), 0), T["plantam"])
chime(T["fungo"] - 0.04, 84, 6, 0.3)
place(fx["comic"], pan(slide_whistle(500, 1300, 0.25, 0.22), 0), T["fazendeiras"] - 0.35)
chime(T["fazendeiras"] - 0.02, 88, 4, 0.3)
for i in range(4): place(fx["comic"], pan(triangle(0.3, R, 0.4), 0.3), T["fazendeiras"] + i * BEAT / 2)
place(fx["foley"], pan(plip(1800, 0.1, 0.4), 0.2), T["tirando"] - 0.02)
chime(T["adoecer"] - 0.12, 86, 5, 0.26)
w0, w1 = o2n(47.47), o2n(53.3)
wt = tt(w1 - w0)
buzz = np.sign(np.sin(TAU * 185 * wt + 0.4 * np.sin(TAU * 7 * wt))) * (0.6 + 0.4 * np.sin(TAU * 55 * wt))
buzz = bp(buzz, 300, 3500, 2)
we = np.interp(wt + w0, [o2n(x) for x in [47.47, 47.7, 48.8, 49.0, 50.9, 51.0, 53.3]], [0, 0.35, 0.45, 0.8, 0.8, 0, 0])
place(fx["wings"], widen(buzz * we * 0.35, R), w0)
chime(T["pedacinho"] - 0.08, 91, 4, 0.22)
place(fx["foley"], pan(plip(1000, 0.14, 0.45), 0.1), T["semente"] - 0.02)
chime(T["plantacao"] - 0.17, 84, 7, 0.32)
chime(T["siga"] - 0.03, 91, 3, 0.25, "comic")

# ---------------------------------------------------------------- mixagem
v, sr = read_wav("audio/voice.wav"); assert sr == SR
voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.1, 3)
mus = sum(music[k] * g for k, g in {"bass": 0.55, "guitar": 0.5, "tri": 0.35, "brush": 0.35, "pad": 0.55, "glock": 0.45, "box": 0.4, "timp": 0.5}.items())
mus = 0.85 * mus + 0.25 * convolve_st(mus, ir)[:, :N]
sfx = fx["amb"] * 0.55 + fx["foley"] * 0.9 + fx["magic"] * 0.5 + fx["comic"] * 0.8 + fx["wings"] * 0.7
sfx = 0.9 * sfx + 0.12 * convolve_st(sfx, ir)[:, :N]
spans = []
for w in W["words"]:
    if spans and w["s"] - spans[-1][1] < 0.35: spans[-1][1] = w["e"]
    else: spans.append([w["s"], w["e"]])
g = np.zeros(N)
for a, b in spans: g[max(0, ns(a - 0.08)):min(N, ns(b + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same")
mus = mus * (dbg(-13.0) ** g)[None, :]  # trilha abaixa 13 dB debaixo da fala
def to_lufs(x, target):
    L = integrated(x); return x * dbg(target - L), L
voice_n, Lv = to_lufs(voice, -16.0)
mus_n, Lm = to_lufs(mus, -26.0)   # trilha (regra da skill: música +3 dB sobre o nível-base de -28)
sfx_n, Ls = to_lufs(sfx, -30.0)   # efeitos (regra: -6 dB sobre o nível-base de -24)
mix = voice_n + mus_n + sfx_n
ceil = dbg(-1.2)
a = np.abs(mix).max(0)
gain = np.minimum(1.0, ceil / np.maximum(a, 1e-9))
win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]
mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
os.makedirs("audio/stems", exist_ok=True)
write_wav("audio/stems/voice.wav", voice_n); write_wav("audio/stems/music.wav", mus_n); write_wav("audio/stems/sfx.wav", sfx_n)
write_wav("audio/mix.wav", mix)
print(f"dur {N / SR:.3f}s  voice {Lv:.1f}->-16  music {Lm:.1f}->-25  sfx {Ls:.1f}->-30  mix {integrated(mix):.1f} LUFS  peak {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
