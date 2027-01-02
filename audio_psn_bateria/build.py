# Som do piloto do PLANETA SEM NOÇÃO ("1% de bateria"). Trilha por código: funk espacial de sintetizador; misteriosa quando a torre apaga; estoura quando
# a cidade acende. Tempos tirados das palavras (words.json) e dos cortes (planos.json, gerado por planos.mjs).
import sys, os, json
D = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(D, "..", "audio", "tpl")); sys.path.insert(0, os.path.join(D, "..", "audio_causo"))
import numpy as np
from scipy.signal import butter, sosfiltfilt
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, place, pan, st, widen, read_wav, write_wav, make_ir, convolve_st, integrated, dbg
from instruments import pad, musicbox, glock, triangle
from sfx_gen import whoosh, crickets, breeze, babble, clink, hurrah, applause
from tension import drone, stinger, riser, heartbeat, boom
W = json.load(open(f"{D}/words.json")); C = json.load(open(f"{D}/captions.json")); PL = json.load(open(f"{D}/planos.json")); T0 = PL["t0"]; DUR = PL["dur"]; N = ns(DUR); R = rng(77)
def w(l, i): return [c for c in C if int(c["line"]) == l][i]["s"]
def sh(n, k=0): return [p for p in PL["planos"] if p["id"] == n][k]["a"]
def m2f(m): return 440.0 * 2 ** ((m - 69) / 12)
def env(a, b, fi=0.2, fo=0.3):
    e = np.zeros(N); i, j = max(0, ns(a)), min(N, ns(b)); e[i:j] = 1; k = min(ns(fi), j - i); e[i:i + k] *= np.linspace(0, 1, k); k = min(ns(fo), j - i); e[j - k:j] *= np.linspace(1, 0, k); return e
def fit(x):
    x = np.asarray(x, float); x = x if x.ndim == 2 else widen(x, R); return np.pad(x, ((0, 0), (0, max(0, N - x.shape[1]))))[:, :N]
def noise(d): return R.standard_normal(ns(d))
def dec(t, a, k): return np.clip(t / a, 0, 1) * np.exp(-t / k)
# ---------------- instrumentos
def saw(f, t, n=14): return sum(np.sin(TAU * f * k * t) / k for k in range(1, n + 1) if f * k < 9000)
def baixo(m, d, v=0.5): t = tt(d); x = saw(m2f(m), t, 10) * 0.5 + np.sin(TAU * m2f(m) * t) * 0.9; return lp(x, 620, 2) * dec(t, 0.005, d * 0.55) * v
def synth(m, d, v=0.3): t = tt(d); x = saw(m2f(m), t, 9) + saw(m2f(m) * 1.006, t, 9); return lp(x, 2600, 2) * dec(t, 0.004, d * 0.4) * v * 0.3
def teremim(notas, v=0.2):  # [(midi, dur)] com deslize
    d = sum(x[1] for x in notas); t = tt(d); f = np.zeros(len(t)); a = 0
    for m, q in notas: j = min(len(t), a + ns(q)); f[a:j] = m; a = j
    f[a:] = notas[-1][0]; k = ns(0.07); f = np.convolve(np.pad(f, (k, k), "edge"), np.ones(k) / k, "same")[k:-k]; ph = TAU * np.cumsum(m2f(f + 0.25 * np.sin(TAU * 5.6 * t))) / SR
    return (np.sin(ph) + 0.25 * np.sin(2 * ph) + 0.08 * np.sin(3 * ph)) * np.clip(t / 0.05, 0, 1) * np.clip((d - t) / 0.12, 0, 1) * v
def bumbo(v=0.8): t = tt(0.28); return np.sin(TAU * (48 * t + 9 * (1 - np.exp(-t / 0.028)))) * dec(t, 0.002, 0.09) * v
def caixa(v=0.4): t = tt(0.2); return (hp(noise(0.2), 1500) * 0.5 + np.sin(TAU * 190 * t) * 0.5) * dec(t, 0.001, 0.055) * v
def chimbal(v=0.15, k=0.022): t = tt(0.12); return hp(noise(0.12), 7000) * dec(t, 0.001, k) * v
mus = {k: np.zeros((2, N)) for k in ["baixo", "synth", "lead", "bat", "pad", "box", "drone"]}
BPM = 116; B = 60 / BPM
AC = {"C": (36, [60, 64, 67, 70]), "F": (41, [57, 60, 65, 69]), "G": (43, [59, 62, 65, 67]), "Am": (45, [57, 60, 64, 67]), "Bb": (46, [58, 62, 65, 69]), "Eb": (39, [58, 63, 67, 70]), "D": (38, [57, 62, 66, 69])}
def groove(a, b, prog, v=1.0, lead=None, bat=True, arp=True, bpm=BPM):
    q = 60 / bpm; t0, i = a, 0
    while t0 < b - 0.02:
        r, ch = AC[prog[i % len(prog)]]
        for k in range(8):
            x = t0 + k * q / 2
            if x > b - 0.03: break
            if k in (0, 3, 4, 6): place(mus["baixo"], pan(baixo(r + (12 if k == 3 else 7 if k == 6 else 0), q * 0.55, 0.55 * v), 0), x)
            if bat:
                if k in (0, 3, 4): place(mus["bat"], pan(bumbo(0.7 * v), 0), x)
                if k in (2, 6): place(mus["bat"], pan(caixa(0.42 * v), 0.05), x)
                place(mus["bat"], pan(chimbal(0.13 * v, 0.045 if k % 4 == 3 else 0.02), 0.3), x)
            if arp and k % 2 == 1:
                for m in ch[1:]: place(mus["synth"], pan(synth(m, q * 0.4, 0.3 * v), -0.35 + 0.2 * (m % 3)), x)
        t0 += 4 * q; i += 1
    if lead: place(mus["lead"], pan(teremim([(m, n * q) for m, n in lead], 0.17 * v), 0.15), a)
def caixinha(a, b, ns_, passo, v=0.24):
    for i, x in enumerate(np.arange(a, b, passo)):
        m = ns_[i % len(ns_)]
        if m: place(mus["box"], pan(musicbox(m2f(m), v, R, 1.6), 0.5 * np.sin(i * 1.7)), x)
def cama(a, b, chs, d, v=0.24, warm=800):
    for i, x in enumerate(np.arange(a, b, d)): place(mus["pad"], fit(pad([m2f(m) for m in chs[i % len(chs)]], min(d + 0.5, b - x + 0.4), v, R, 0.4, 0.6, warm))[:, :ns(min(d + 1.2, b - x + 1.0))], x)
# ---------------- roteiro da música
apg, enc, ace, rac = T0["apaga"], T0["encaixa"], T0["acende"], T0["racha"]
groove(0.03, 4.75, ["C", "F", "G"], 0.95, [(72, 1), (76, .5), (79, .5), (82, 1.5), (79, .5), (77, 1), (81, 1), (79, 2)])
groove(4.85, w(3, 0) - 0.15, ["Am", "F", "G"], 0.8, bat=True); place(mus["bat"], pan(caixa(0.5), 0), w(3, 0) - 0.14)
groove(w(4, 0) - 0.1, w(4, 12) - 0.05, ["C", "Bb", "F", "G"], 0.95, [(79, .5), (76, .5), (72, 1), (74, 1), (77, 1), (81, 1.5), (79, 2.5)])
groove(w(5, 0), w(6, 0) - 0.15, ["Am", "D", "F", "G"], 0.72, [(69, 1.5), (72, .5), (74, 2), (72, 1), (69, 1), (67, 2)], bat=False); groove(w(6, 0), w(7, 0) - 0.3, ["C", "Eb"], 1.0, [(72, .5), (75, .5), (79, 1), (82, .5), (79, .5), (75, 1)])
caixinha(w(7, 0) - 0.2, apg, [72, 76, 79, 83, 81, 79, 76, 74, 69, 72, 76, 81, 79, 76, 74, 71], B / 2, 0.25); cama(w(7, 0) - 0.3, apg, [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 59, 62]], 1.95, 0.26, 950)
# torre apaga: a música desliga junto (o tom despenca)
i0, i1 = ns(apg), ns(apg + 1.0); 
for k in mus: mus[k][:, i0:] = 0
q_ = tt(1.0); f_ = 220 * np.exp(-q_ * 2.3); ph = TAU * np.cumsum(f_) / SR; place(mus["pad"], pan((np.sin(ph) + 0.5 * np.sin(1.5 * ph) + 0.3 * np.sin(2 * ph)) * (1 - q_) ** 1.5 * 0.3, 0), apg)
mus["drone"] += fit(drone(DUR, R, 46.25, 0.75, 420)) * (env(apg + 0.5, w(11, 11), 1.2, 0.3) + 0.55 * env(w(12, 11), enc - 0.55, 0.3, 0.15) + 1.0 * env(w(19, 0), DUR + 0.1, 0.5, 0.01))[None, :]
caixinha(w(9, 0), w(9, 3), [63, 60, 58], 0.41, 0.3); caixinha(w(9, 3), w(11, 9), [67, 0, 63, 0, 70, 0, 66, 0, 0, 62, 0, 0], B, 0.2); cama(w(10, 0) - 0.2, w(11, 9), [[46, 53, 58, 61], [44, 51, 56, 60]], 2.6, 0.2, 560)
for x in np.arange(w(9, 3), w(9, 14), 0.52): place(mus["bat"], pan(bumbo(0.35), 0), x)
# corrida
place(mus["bat"], st(riser(1.5, R, 0.22, 160, 1400)), w(11, 11) - 1.5); groove(w(11, 11), w(12, 7) + 0.1, ["Am", "F", "C", "G"], 1.0, [(69, .5), (72, .5), (76, 1), (74, .5), (72, .5), (77, 1), (76, .5), (79, .5), (81, 2)], bpm=150)
cama(w(12, 7), enc - 0.6, [[45, 52, 57, 60], [41, 48, 57, 60], [43, 50, 59, 62], [40, 52, 56, 59]], 2.4, 0.24, 760); caixinha(w(12, 11), enc - 0.7, [76, 0, 72, 0, 77, 0, 81, 0, 79, 76, 83, 81], B, 0.24); place(mus["bat"], st(riser(1.5, R, 0.3, 140, 2000)), enc - 2.1)
# cidade acende: o tema inteiro
groove(ace, rac - 0.05, ["C", "F"], 1.35, [(84, 1), (83, .5), (79, .5), (81, 1), (84, 1), (86, 1), (88, 2)]); cama(ace, rac, [[48, 60, 64, 67], [53, 60, 65, 69]], 2.05, 0.4, 2200); caixinha(ace, rac, [84, 88, 91, 96], B / 4, 0.16)
groove(w(16, 7), T0["mil"] - 0.05, ["C", "Eb"], 0.85, bat=True); groove(T0["mil"], w(17, 8) - 0.1, ["F", "G", "C"], 1.3, [(81, .5), (84, .5), (86, 1), (83, .5), (86, .5), (88, 1), (91, 2)]); cama(T0["mil"], w(17, 8), [[53, 60, 65, 69], [55, 62, 67, 71]], 2.05, 0.34, 2000)
groove(w(17, 8), w(18, 10) + 0.55, ["C", "F", "G", "C"], 0.85, [(72, 1), (69, .5), (67, .5), (72, 1), (76, 1), (74, 1), (79, 1.5)])
cama(w(19, 0) - 0.1, DUR - 0.9, [[45, 52, 57, 63], [44, 51, 56, 62]], 2.3, 0.28, 620); place(mus["lead"], pan(teremim([(69, .9), (75, .9), (74, .9), (68, 1.3)], 0.13), 0.2), w(19, 4)); caixinha(w(19, 8), w(19, 17), [75, 0, 0, 74, 0, 0], B / 2, 0.16)

# ---------------- efeitos
fx = {k: np.zeros((2, N)) for k in ["amb", "foley", "hit", "trans"]}
def H(x, t0, p=0.0, bus="hit"): place(fx[bus], pan(np.asarray(x, float), p), t0)
def pop(v=0.3, f=900): t = tt(0.09); return np.sin(TAU * (f * t + f * 2.2 * t * t)) * dec(t, 0.002, 0.03) * v
def bip(f, v=0.2, d=0.09): t = tt(d); return (np.sin(TAU * f * t) + 0.3 * np.sin(TAU * 2 * f * t)) * np.clip(t / 0.004, 0, 1) * np.clip((d - t) / 0.02, 0, 1) * v
def boing(v=0.3, f=180): t = tt(0.4); return np.sin(TAU * (f * t + 14 * np.sin(TAU * 7 * t) * np.exp(-t / 0.14) / TAU)) * dec(t, 0.003, 0.13) * v
def toc(v=0.5, f=240): t = tt(0.12); return (np.sin(TAU * f * t) + 0.6 * np.sin(TAU * f * 2.7 * t) + 0.25 * noise(0.12)) * dec(t, 0.001, 0.025) * v
def passo(v=0.25, f=115): t = tt(0.09); return (np.sin(TAU * f * t) * 0.8 + lp(noise(0.09), 1800) * 0.5) * dec(t, 0.001, 0.02) * v
def zumb(d, v=0.12, f=98): t = tt(d); return lp(saw(f, t, 12), 1500) * (0.7 + 0.3 * np.sin(TAU * 7 * t)) * np.clip(t / 0.1, 0, 1) * np.clip((d - t) / 0.1, 0, 1) * v
def desliga(v=0.25, f=620, d=0.5): t = tt(d); return np.sin(TAU * np.cumsum(f * np.exp(-t * 4.2)) / SR) * np.clip(t / 0.005, 0, 1) * (1 - t / d) * v
def liga(v=0.25, f=260, d=0.35): t = tt(d); return np.sin(TAU * np.cumsum(f * np.exp(t * 4.0)) / SR) * np.clip(t / 0.01, 0, 1) * np.clip((d - t) / 0.06, 0, 1) * v
def ding(m, v=0.28): return glock(m2f(m), v, R, 1.2)
def risada(v, f, n): 
    o = np.zeros(ns(0.17 * n + 0.2))
    for i in range(n): t = tt(0.12); y = lp(saw(f * (1.25 - 0.05 * i) * 1.0, t, 12), 2300) * np.sin(np.pi * t / 0.12) * v; a = ns(0.155 * i); o[a:a + len(y)] += y + 0.25 * bp(noise(0.12), 900, 3000)[:len(y)] * np.sin(np.pi * t / 0.12) * v
    return o
def quique(t0, h, e=0.5, v=0.4, p=0.0, g=15):  # mesmo repique da animação
    u = np.sqrt(2 * h / g); H(toc(v, 320) , t0 + u, p); H(ding(84, 0.2 * v * 2), t0 + u, p); ve = g * u
    for i in range(3): ve *= e; u += 2 * ve / g; v *= 0.6; H(toc(v, 360 + 50 * i), t0 + u, p)
CUTS = [p["a"] for p in PL["planos"][1:]]
GRAND = {round(sh(k), 3) for k in ["nico12", "devagar", "torre", "sozinho", "correA", "acende", "chuva", "placar", "olhaceu", "outro"]}
for c in CUTS: big = round(c, 3) in GRAND; place(fx["trans"], st(whoosh(0.42 if big else 0.25, R, 0.2 if big else 0.07)), max(0, c - (0.2 if big else 0.12)), 0.8 if big else 0.45)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.1 * env(w(4, 0), w(7, 0), 0.2, 0.4) + 0.42 * env(apg + 0.3, w(11, 11), 0.8, 0.4) + 0.3 * env(w(12, 7), enc, 0.3, 0.2) + 0.45 * env(w(19, 0), DUR, 0.4, 0.01))[None, :]
fx["amb"] += fit(crickets(DUR + 0.1, R, 3)) * (0.1 * env(w(7, 0), apg, 0.4, 0.05) + 0.07 * env(apg + 1.2, w(11, 11), 0.8, 0.3))[None, :]
fx["amb"] += fit(babble(DUR, R, 230, 1.0)) * (0.12 * env(w(4, 0) - 0.1, w(4, 3), 0.1, 0.2) + 0.1 * env(w(7, 0), w(7, 12), 0.3, 0.4))[None, :]
H(bip(980, 0.2), 0.06); H(bip(740, 0.2), 0.2); H(risada(0.13, 520, 4), 1.2, -0.3); H(risada(0.11, 600, 4), 2.2, -0.2); H(bip(520, 0.24, 0.14), w(1, 14)); H(bip(390, 0.24, 0.2), w(1, 14) + 0.17); H(risada(0.17, 560, 6), w(2, 1), 0)
H(boing(0.2, 300), w(2, 5)); H(toc(0.8, 210), w(2, 10) + 0.06); H(clink(R), w(2, 10) + 0.07); H(toc(0.9, 190), w(2, 11) + 0.32); H(clink(R), w(2, 11) + 0.33); H(boing(0.22), w(2, 12) + 0.15); H(ding(79, 0.2), w(2, 15))
H(boing(0.35, 140), w(3, 0) + 0.25); H(bip(390, 0.2, 0.2), w(3, 3))
for x in np.arange(w(4, 3), w(4, 6), 0.143): H(passo(0.34), x, 0, "foley")
for x in (w(4, 4) + 0.12, w(4, 5) - 0.02, w(4, 9)): H(bip(660, 0.26), x); H(bip(495, 0.26), x + 0.07)
H(risada(0.2, 430, 6), w(4, 6) + 0.05, 0.1); H(bip(520, 0.25), w(4, 11)); H(bip(440, 0.25), w(4, 13)); H(desliga(0.35, 700, 0.6), w(4, 14) + 0.1)
for x in np.arange(w(5, 0), w(5, 4) + 0.3, 0.12): H(passo(0.26), x, R.uniform(-0.5, 0.5), "foley")
H(risada(0.13, 480, 5), w(5, 1), 0.4)
for x in np.arange(w(5, 5) - 0.1, w(5, 7), 0.31): H(whoosh(0.2, R, 0.1) * 0.5, x); H(passo(0.3), x + 0.2, 0, "foley")
H(risada(0.15, 500, 4), w(5, 8), -0.3); H(boing(0.16, 420), w(5, 10))
for x in np.arange(w(5, 12), w(7, 0) - 0.2, 0.52): H(bip(1500 + R.uniform(-80, 80), 0.05, 0.12), x, -0.1, "foley"); H(passo(0.2), x + 0.1, -0.3, "foley"); H(passo(0.2), x + 0.36, -0.3, "foley")
H(ding(84, 0.25), w(6, 1)); 
for i, m in enumerate([72, 76, 79, 84]): H(ding(m, 0.22), w(6, 2) + i * 0.09)
H(risada(0.22, 350, 5), w(6, 12) + 0.25, 0.1)
H(zumb(apg - w(7, 0), 0.13), w(7, 0)); H(liga(0.22), w(7, 2)); 
for i in range(13): H(bip(700 + 40 * i, 0.1, 0.05), w(7, 6) + 0.1 + i * 0.13)
for i, x in enumerate(np.arange(w(7, 14) + 0.1, w(7, 18) + 0.4, 0.37)): H(toc(0.5, 420), x, 0.1, "foley"); H(bip(200, 0.12, 0.1), x + 0.02)
# apagão
H(zumb(0.34, 0.25, 60), apg); H(desliga(0.5, 420, 1.3), apg + 0.3); place(fx["hit"], st(boom(0.6, 40, 1.6)), apg + 0.34)
for x in (apg, apg + 0.17): H(toc(0.6, 900), x)
for i in range(6): H(desliga(0.16, 500 + 60 * i, 0.3), apg + 0.5 + i * 0.1, -0.6 + 0.24 * i)
for i, m in enumerate([w(9, 0), w(9, 1), w(9, 2)]): 
    for k in range(4): H(bip(620 - 110 * i - 30 * k, 0.24, 0.06), m - 0.04 + k * 0.07)
ORD = [0, .25, .55, .9, 1.15, 1.45, 1.7, 1.9, 2.1]
for i, o in enumerate(ORD): H(desliga(0.22, 560 - 25 * i, 0.4), w(9, 3) - 0.1 + o, 0.7 * np.sin(i * 2.3)); 
H(risada(0.26, 350, 7), w(9, 9), 0.1); H(risada(0.26, 350, 6), w(9, 14) - 0.1, 0); t = tt(0.9); H(lp(sum(np.sin(TAU * k * np.cumsum(300 * np.exp(-t * 1.9)) / SR) / k for k in range(1, 9)), 1500) * np.sin(np.pi * np.minimum(1, t / 0.9)) * 0.14, w(9, 15) + 0.25)
for x in np.arange(w(10, 0) + 0.1, w(10, 9) + 0.5, 0.48): H(passo(0.3), x, 0.2 * np.sin(x), "foley")
H(bip(390, 0.22, 0.14), w(10, 11)); H(bip(390, 0.22, 0.14), w(10, 11) + 0.5); hb = np.asarray(heartbeat(4, 96, 0.8, 0.5)); H(hb if hb.ndim == 1 else hb.mean(0), w(11, 4))
for x in (w(11, 1), w(11, 1) + 0.24): H(whoosh(0.2, R, 0.1) * 0.35, x)
x = w(11, 11)
while x < w(12, 7): H(passo(0.5 if x < w(12, 4) else 0.42, 115 if x < w(12, 4) else 260), x, 0.1, "foley"); x += 0.143
H(whoosh(0.5, R, 0.2), w(11, 11) - 0.1); H(boing(0.25, 200), w(12, 7) + 0.1); H(bip(523, 0.25, 0.12), w(12, 11)); H(bip(523, 0.25, 0.12), w(12, 11) + 0.25); place(fx["hit"], st(stinger(R, 0.35, 1.2, 130)), w(12, 14)); H(pop(0.3, 500), w(12, 14) + 0.05)
for i, m in enumerate([76, 83, 88]): H(ding(m, 0.24), w(13, 4) + i * 0.12)
for i, m in enumerate([83, 88, 91]): H(ding(m, 0.26), w(13, 9) + i * 0.1)
H(liga(0.2, 300, 0.5), w(14, 3)); H(ding(88, 0.3), w(14, 6)); H(whoosh(0.35, R, 0.2), w(14, 8))
# encaixe e explosão de luz
H(toc(1.0, 150), enc); H(clink(R), enc + 0.01); H(liga(0.5, 90, 0.6), enc + 0.05); place(fx["hit"], st(boom(1.0, 42, 1.8)), ace + 0.02)
for i, m in enumerate([72, 76, 79, 84, 88, 91, 96]): H(ding(m, 0.3), ace + 0.1 + i * 0.09, -0.6 + 0.2 * i)
for i in range(12): H(liga(0.16, 300 + 40 * i, 0.22), ace + 0.15 + i * 0.1, R.uniform(-0.8, 0.8))
ta = ace + 0.7
for i in range(7): x = hurrah(R, 170 + 35 * i, 1.0 + 0.04 * i, i % 2 == 0); x = np.asarray(x, float); H((x if x.ndim == 1 else x.mean(0)) * 0.42, ta + 0.1 + R.uniform(0, 0.5), R.uniform(-0.7, 0.7))
ap = np.asarray(applause(2.6, R, 30)); fx["amb"] += fit(np.pad(ap if ap.ndim == 2 else np.stack([ap, ap]), ((0, 0), (ns(ta), 0)))[:, :N]) * 0.35
H(risada(0.4, 350, 9), ta + 0.35, 0.1); H(risada(0.32, 350, 5), sh("duduri") + 0.1, 0)
# visor racha, zeros
for d, v in ((0, 1.0), (0.14, 0.8), (0.3, 1.0)): H(clink(R) * 1.6, rac + d); H(hp(noise(0.12), 2500) * dec(tt(0.12), 0.001, 0.03) * v * 0.6, rac + d); H(toc(0.5 * v, 800), rac + d)
z1 = T0["zero1"]; H(liga(0.25, 160, 0.9), z1 - 0.9); H(pop(0.6, 420), z1); u = z1 + 0.44; v_ = 0.7
for dt in (0, 0.44, 0.22, 0.11): u += dt; H(toc(v_, 300), u, 0.2); H(ding(84, 0.3 * v_), u, 0.2); v_ *= 0.65
for i in range(10): H(pop(0.34, 420 + 50 * i), sh("dez") - 0.3 + i * 0.07, -0.6 + 0.13 * i); H(whoosh(0.3, R, 0.1) * 0.22, sh("dez") + i * 0.06)
q = np.random.default_rng(3)
for i in range(46): quique(T0["mil"] - 1.2 + q.uniform(0, 1.6), 9 + q.uniform(0, 3), 0.46, q.uniform(0.16, 0.34), q.uniform(-0.9, 0.9))
td = w(16, 18) + 0.42; H(toc(1.0, 170), td); H(boing(0.5, 150), td + 0.01); H(ding(79, 0.35), td)
a, b = w(17, 0) + 0.2, w(17, 7)
for i in range(7): H(bip(440 * 2 ** (i * 2 / 12), 0.26, 0.08), a + (b - a) * i / 6, 0); H(ding(72 + 2 * i, 0.2), a + (b - a) * i / 6)
place(fx["hit"], st(boom(0.7, 45, 1.2)), b); [H(ding(m, 0.3), b + k * 0.05) for k, m in enumerate([84, 88, 91])]
H(boing(0.3, 190), w(17, 8)); H(pop(0.3, 600), w(17, 8) + 0.3); H(pop(0.3, 800), w(17, 8) + 0.6); H(boing(0.3, 220), w(18, 1)); H(ding(91, 0.25), w(18, 10) + 0.1)
# o outro planeta: a luz pisca com um bipe
place(fx["hit"], st(stinger(R, 0.3, 2.2, 82)), w(19, 6)); a8 = w(19, 8)
for k in range(12):
    x = a8 + k * 0.62
    if x < w(19, 17) - 0.2: H(bip(587, 0.13, 0.16), x, 0.1)
x = w(19, 17) - 0.12
while x < DUR - 0.25: H(bip(587, 0.24, 0.2), x); x += 0.66
H(boing(0.12, 90), DUR - 1.0); place(fx["hit"], st(stinger(R, 0.5, 1.2, 65)), DUR - 0.95)
gap = 1 - np.maximum.reduce([env(enc - 0.5, enc - 0.03, 0.08, 0.03), env(w(19, 0) - 0.45, w(19, 0) + 0.05, 0.1, 0.15), 0.85 * env(rac - 0.02, rac + 0.9, 0.02, 0.4)]) * 0.93
# ---------------- mixagem (voz -16, música -25, efeitos -26; tudo abaixa palavra por palavra)
def media(x, k): c = np.cumsum(np.concatenate([[0.0], np.pad(x, (k // 2, k - 1 - k // 2))])); return (c[k:] - c[:-k]) / k
v, sr = read_wav(f"{D}/voice.wav"); voice = st(v[0])[:, :N]; voice = np.pad(voice, ((0, 0), (0, N - voice.shape[1]))); ir = make_ir(1.5, 5)
mu = sum(mus[k] * g for k, g in {"baixo": 0.75, "synth": 0.8, "lead": 0.62, "bat": 0.72, "pad": 0.6, "box": 0.6, "drone": 0.75}.items()); mu = 0.86 * mu + 0.2 * convolve_st(mu, ir)[:, :N]
sfx = fx["amb"] * 0.8 + fx["foley"] * 0.8 + fx["hit"] + fx["trans"] * 0.7; sfx = 0.86 * sfx + 0.18 * convolve_st(sfx, ir)[:, :N]
g = np.zeros(N)
for x in W["words"]: g[max(0, ns(x["s"] - 0.08)):min(N, ns(x["e"] + 0.15))] = 1
g = media(g, ns(0.25)); mu = mu * (dbg(-10.0) ** g)[None, :] * gap[None, :]; sfx = sfx * (dbg(-5.0) ** g)[None, :]
def to(x, L): return x * dbg(L - integrated(x))
vz, resto = to(voice, -16), to(mu, -23.5) + to(sfx, -25)
faixa = butter(4, [500, 4000], "band", fs=SR, output="sos"); fv, fr = (sosfiltfilt(faixa, x.mean(0)) for x in (vz, resto)); falta = np.zeros(N)
for x in W["words"]:
    i, j = ns(x["s"]), min(N, ns(x["e"])); d = 4.0 - 10 * np.log10((np.mean(fv[i:j] ** 2) + 1e-12) / (np.mean(fr[i:j] ** 2) + 1e-12))
    if d > 0: i, j = max(0, i - ns(0.05)), min(N, j + ns(0.05)); falta[i:j] = np.maximum(falta[i:j], min(d, 11.0))
mix = vz + resto * (dbg(-1.0) ** media(falta, ns(0.07)))[None, :]; mix *= dbg(-14.4 - integrated(mix))
for _ in range(3):
    a = np.abs(mix).max(0); gain = np.minimum(1.0, dbg(-1.4) / np.maximum(a, 1e-9)); win = ns(0.006); gain = media(np.minimum.reduce([np.roll(gain, s) for s in range(-win // 2, win // 2, 16)]), win); mix = mix * np.minimum(gain, 1.0)[None, :]; mix = mix * dbg(-14.5 - integrated(mix))
mix = np.clip(mix, -dbg(-1.3), dbg(-1.3)); fo = ns(0.3); mix[:, -fo:] *= np.linspace(1, 0, fo)[None, :]; f = ns(0.004); mix[:, :f] *= np.linspace(0, 1, f)[None, :]
write_wav(f"{D}/mix.wav", mix); print(f"dur {N / SR:.2f}s  mix {integrated(mix):.1f} LUFS  pico {20 * np.log10(np.abs(mix).max()):.2f} dBFS")
