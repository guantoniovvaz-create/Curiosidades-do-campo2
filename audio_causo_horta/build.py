# Som de "A horta que sumia de noite" (Causos do Zé — conto de suspense). Tempos: src/videos/causoHorta/story.ts.
# Trilha de suspense original (zumbido, pad menor, caixinha de música torta) + efeitos de tensão (audio_causo/tension.py).
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, fades, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pluck, pad, musicbox, glock, timpani
from sfx_gen import bird_chirps, breeze, whoosh, crickets, creak
from tension import drone, heartbeat, stinger, riser, boom, owl, whimper, snip, snip_bed, rustle, match_strike, blow_out, rumble, shutter_bang
W = json.load(open(f"{D}/words.json")); DUR = 104.6; N = ns(DUR); R = rng(14)
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = ns(a), min(N, ns(b)); e[i:j] = 1
    k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R)
    return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def wt(w, t0=0): return next(x["s"] for x in W["words"] if x["s"] >= t0 and x["w"].lower().startswith(w.lower()))

# ---------------- música
mus = {k: np.zeros((2, N)) for k in ["drone", "pad", "box", "low", "timp"]}
def pads(a, b, chords, dur, vel, warm=700):
    t, i = a, 0
    while t < b - 0.3: place(mus["pad"], pad([m2f(m) for m in chords[i % len(chords)]], min(dur, b - t), vel, R, att=1.2, rel=1.4, warm=warm), t); t += dur; i += 1
def box_line(a, b, notes, step, vel=0.28, p=0.2):
    t, i = a, 0
    while t < b - 0.1:
        m = notes[i % len(notes)]
        if m: place(mus["box"], pan(musicbox(m2f(m), vel * R.uniform(0.85, 1.1), R, 1.8), p * (1 if i % 2 else -1)), t + R.uniform(-0.01, 0.01))
        t += step; i += 1
# noite: zumbido grave
mus["drone"] += fit(drone(DUR, R, 36.7, 0.9, 420)) * (env(0, 5.6, 0.3, 0.2) + env(38.4, 40.8, 2.0, 0.2) + env(41.2, DUR, 0.6, 1.5))[None, :]
mus["drone"] += fit(drone(DUR, R, 73.4 * 1.0595, 0.35, 900, 0.21)) * (env(45.3, 68.5, 2, 1) + env(99.0, DUR, 2.5, 1.5))[None, :]
# flashback cinzento: pad Dm–Bb–Gm–A baixinho + caixinha torta (2ª menor de vez em quando)
pads(5.75, 38.2, [[50, 53, 57], [46, 50, 53], [43, 46, 50], [45, 49, 52]], 4.2, 0.22, 650)
box_line(5.9, 21.3, [74, 0, 77, 75, 0, 74, 0, 70, 69, 0, 0, 0], 0.48, 0.22)
box_line(21.5, 32.4, [74, 75, 0, 74, 0, 70, 0, 69, 0, 0], 0.42, 0.25)
box_line(32.6, 38.0, [62, 65, 69, 74, 69, 65], 0.36, 0.2)
for k, t0 in enumerate([wt("pelada", 8), wt("pegada", 10), wt("roseira", 24)]): place(mus["timp"], pan(timpani(m2f(38), 0.5, R, 1.6), 0), t0)
# revelação: arpejo curioso e misterioso
pads(68.6, 89.4, [[50, 53, 57, 62], [46, 50, 53, 58], [43, 46, 50, 55], [45, 49, 52, 57]], 3.0, 0.24, 900)
box_line(68.7, 89.3, [62, 65, 69, 74, 70, 65, 67, 70, 74, 79, 73, 69], 0.25, 0.2, 0.35)
for t0 in np.arange(68.7, 89.3, 1.0): place(mus["low"], pan(pluck(m2f(38), 0.5, R, 1.2, 0.3), 0), t0)
# dica: mais calmo
pads(89.5, 95.5, [[50, 53, 57], [46, 50, 53]], 3.0, 0.2, 1100)
box_line(89.6, 95.4, [74, 69, 65, 69], 0.5, 0.16)
# fecho: caixinha lenta e tensão subindo até o estalo final
box_line(96.0, 99.0, [74, 0, 73, 0, 70, 0], 0.5, 0.18)
pads(99.1, DUR, [[50, 51, 57]], 6.0, 0.3, 600)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "tens", "foley", "hit", "trans"]}
night = env(0, 5.65, 0.05, 0.1) + env(41.0, 42.5, 0.4, 0.15) + env(89.4, 99.0, 0.8, 0.6)
fx["amb"] += fit(crickets(DUR + 0.1, R, 4)) * 0.22 * night[None, :]
day = env(5.7, 38.3, 0.6, 1.2)
fx["amb"] += fit(bird_chirps(DUR + 0.1, R, 0.25)) * 0.25 * day[None, :]
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.3 * day + 0.45 * (env(0, 5.65, 0.1, 0.1) + env(41, DUR, 1, 1)))[None, :]
# cena fria: lampião apagando, 0,3 s de silêncio, a horta sendo cortada (tesourinhas crescendo), crash
place(fx["foley"], pan(blow_out(R, 0.6), 0.3), 1.72)
place(fx["tens"], pan(snip_bed(3.0, R, 140, 0.35, [0, 0.4, 1.0]), -0.2), 2.65)
place(fx["tens"], pan(rustle(3.0, R, 0.12), 0.2), 2.65)
place(fx["hit"], st(stinger(R, 0.9, 2.4, 98)), wt("cortada", 4) - 0.02); place(fx["hit"], st(boom(0.9)), wt("cortada", 4) - 0.02)
# transições (whip) e mergulhos no preto
for tw in [5.65, 21.4, 32.55, 57.85, 73.95, 84.05, 89.45]: place(fx["trans"], st(whoosh(0.5, R, 0.25)), tw - 0.25)
place(fx["trans"], st(riser(1.6, R, 0.35)), 39.15)
# flashback: cachorro quieto (ganido), Tonho "coisa do outro mundo" (sopro grave), trilha aparecendo
place(fx["foley"], pan(whimper(0.18), -0.3), 12.8)
place(fx["tens"], st(riser(1.8, R, 0.25, 120, 900)), 19.3); place(fx["hit"], st(boom(0.5, 42)), wt("mundo", 20))
place(fx["tens"], st(riser(1.4, R, 0.25)), 33.0)
# meia-noite: coruja, coruja cala (grilos param), cachorro ganindo
place(fx["foley"], pan(owl(R, 0.45), 0.4), 41.45)
place(fx["foley"], pan(whimper(0.25), -0.3), wt("orelha", 44) - 0.2)
# o barulho: coração, tesourinhas baixinho, três "tec" bem marcados
place(fx["tens"], st(heartbeat(16, 62, 0.8, 0.5)), 45.4)
place(fx["tens"], pan(snip_bed(6.4, R, 90, 0.3, [0.1, 0.5, 1.0]), -0.25), wt("barulho", 45))
for w0 in [48.88, 49.64, 49.99]: place(fx["foley"], pan(snip(R, 1.0, 4800), 0.15), w0); place(fx["foley"], pan(snip(R, 0.8, 6200), -0.15), w0 + 0.02)
# lampião acende; buraco de silêncio antes do susto; o chão andando
place(fx["foley"], pan(match_strike(R, 0.7), 0.3), wt("acendeu", 50) + 0.1)
place(fx["hit"], st(stinger(R, 1.0, 3.0, 104)), wt("andando", 53) - 0.03); place(fx["hit"], st(boom(1.0, 34)), wt("andando", 53) - 0.03)
riv = env(53.0, 66.0, 0.6, 0.8) + env(84.0, 89.4, 0.5, 0.5) * 0.8
fx["tens"] += fit(rustle(DUR + 0.1, R, 0.22)) * riv[None, :]
fx["tens"] += fit(snip_bed(DUR + 0.1, R, 60, 0.2)) * riv[None, :]
place(fx["hit"], st(boom(0.8, 40)), 54.8)
place(fx["hit"], pan(stinger(R, 0.5, 1.6, 147), 0), wt("buracos", 62))
# ouvido no chão: rumor lá embaixo + coração; descida debaixo da terra
place(fx["tens"], st(rumble(5.2, R, 0.5)), 63.6); place(fx["tens"], st(heartbeat(5, 56, 0.7)), 64.0)
place(fx["trans"], st(whoosh(1.0, R, 0.3, 200, 900)), 66.3)
# revelação no corte
place(fx["trans"], st(whoosh(2.4, R, 0.5, 250, 1600, 0.9, 0.1)), 74.0); place(fx["hit"], st(boom(0.7, 36)), wt("cinco", 74))
for a, b in [(66.0, 68.6), (73.95, 77.85), (79.7, 86.6)]:
    place(fx["tens"], st(rumble(b - a, R, 0.28)), a); place(fx["tens"], pan(snip_bed(b - a, R, 50, 0.18), 0.2), a)
place(fx["hit"], pan(glock(m2f(86), 0.3, R, 1.6), 0.2), wt("saúvas", 71)); place(fx["hit"], pan(glock(m2f(81), 0.25, R, 1.6), -0.2), wt("dobro", 87))
# fecho: postigo rangendo e batendo, silêncio, fazenda acordada lá embaixo e o estalo final
place(fx["foley"], pan(creak(0.5, R, 90, 160), 0.2), wt("fechada", 97) - 0.35); place(fx["foley"], pan(shutter_bang(R, 0.8), 0.2), wt("fechada", 97) + 0.15)
place(fx["tens"], st(rumble(5.6, R, 0.45)), 99.0); place(fx["tens"], pan(snip_bed(5.6, R, 160, 0.28, [0.1, 0.4, 1.0]), 0), 99.0)
place(fx["tens"], st(heartbeat(8, 70, 0.75, 0.6)), 99.3)
place(fx["trans"], st(riser(2.4, R, 0.5)), wt("acordada", 102) - 2.38)
place(fx["hit"], st(stinger(R, 1.0, 2.0, 92)), wt("acordada", 102) + 0.02); place(fx["hit"], st(boom(1.0, 32)), wt("acordada", 102) + 0.02)

# ---------------- silêncios antes dos sustos (tudo menos a voz)
gap = np.ones(N)
for a, b in [(2.3, 2.62), (52.55, 53.05), (98.65, 99.1)]:
    i, j = ns(a), ns(b); k = ns(0.08); gap[i:j] = 0.05; gap[i - k:i] = np.linspace(1, 0.05, k); gap[j:j + k] = np.linspace(0.05, 1, k)
# preto: tudo some junto
for a, b in [(40.75, 41.25), (95.55, 96.0)]:
    i, j = ns(a), ns(b); gap[i:j] *= 0.2 + 0.8 * np.abs(np.linspace(-1, 1, j - i))
# debaixo da terra: abafado
under = env(66.2, 68.5, 0.3, 0.2) + env(74.6, 77.85, 0.5, 0.1) + env(79.7, 86.6, 0.1, 0.1) + env(100.0, DUR, 0.8, 0.1)

# ---------------- mixagem (metas do canal)
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1])))
ir = make_ir(1.6, 5)
mu = sum(mus[k] * g for k, g in {"drone": 0.8, "pad": 0.6, "box": 0.5, "low": 0.45, "timp": 0.6}.items())
mu = 0.8 * mu + 0.3 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.7 + fx["tens"] * 0.9 + fx["foley"] * 0.95 + fx["hit"] * 1.1 + fx["trans"] * 0.7
sfx = 0.85 * sfx + 0.18 * convolve_st(sfx, ir)[:, :N]
uf = np.stack([lp(ch, 700, 2) for ch in sfx]); sfx = sfx * (1 - under)[None, :] + uf * 1.3 * under[None, :]
g = np.zeros(N)
for w in W["words"]: g[max(0, ns(w["s"] - 0.08)):min(N, ns(w["e"] + 0.15))] = 1
k = ns(0.25); g = np.convolve(g, np.ones(k) / k, "same")
mu = mu * (dbg(-11.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :] * gap[None, :]
def to(x, L): return x * dbg(L - integrated(x))
mix = to(voice, -16) + to(mu, -25) + to(sfx, -25)
a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.2) / np.maximum(a, 1e-9)); win = ns(0.006)
gain = -np.convolve(-np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), np.ones(win) / win, "same")
mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix)); mix = np.clip(mix, -dbg(-1.0), dbg(-1.0))
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
