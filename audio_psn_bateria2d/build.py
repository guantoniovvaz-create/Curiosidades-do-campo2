# Som do TESTE 2D de "1% de bateria" (falas 1 a 5): mesma voz do piloto, cortada antes da fala 6, mesmos instrumentos e mesma mixagem; efeitos no tempo dos planos 2D.
# Lê audio_psn_bateria/ (voice.wav, words.json, build.py) e os cortes de src/videos/psnBateria2d/contrato.ts. Sai em audio_psn_bateria2d/mix.wav.
import os, re
AQUI = os.path.dirname(os.path.abspath(__file__)); BASE = os.path.join(AQUI, "..", "audio_psn_bateria"); src = open(f"{BASE}/build.py").read()
ts = open(f"{AQUI}/../src/videos/psnBateria2d/contrato.ts").read()
def num(k): return float(re.search(rf"\b{k}: ([\d.]+)", ts).group(1))
P2D = {m[0]: float(m[1]) for m in re.findall(r'id: "(p\d+)", a: ([\d.]+)', ts)}; DUR2 = float(re.search(r"DUR = ([\d.]+)", ts).group(1)); FIM_VOZ = 24.37
def parte(a, b): return src[src.index(a):src.index(b)]
g = globals(); g["__file__"] = f"{BASE}/build.py"
exec(compile(parte("import sys, os, json", "# ---------------- roteiro da música"), "base", "exec"), g)
DUR = DUR2; N = ns(DUR); mus = {k: np.zeros((2, N)) for k in mus}; W["words"] = [x for x in W["words"] if x["e"] < FIM_VOZ]
UM, T1, T2, M1, ZERO, FREIA = (num(k) for k in ("um", "tapa1", "tapa2", "menos1", "zero", "freia"))
# ---------------- música: groove na rua, para no 01, volta; desliga junto com o homem; ladeira em tema aberto
groove(0.03, UM - 0.02, ["C", "F"], 0.95, [(72, 1), (76, .5), (79, .5), (82, 1.5), (79, .5), (77, 1), (81, 1), (79, 2)])
groove(4.9, 10.5, ["Am", "F", "G"], 0.8, [(69, 1), (72, .5), (74, .5), (76, 2), (72, 1), (74, 1), (71, 2)]); place(mus["bat"], pan(caixa(0.5), 0), 10.55)
groove(11.95, ZERO - 0.03, ["C", "Bb", "F"], 0.95, [(79, .5), (76, .5), (72, 1), (74, 1), (77, 1), (81, 1.5), (79, 2.5)])
cama(ZERO + 0.4, 18.35, [[45, 52, 57, 60]], 1.2, 0.2, 620); caixinha(ZERO + 0.5, 18.3, [76, 0, 72, 69], B, 0.2)
groove(18.47, 21.95, ["Am", "D"], 0.75, [(69, 1.5), (72, .5), (74, 2), (72, 1), (69, 1)])
groove(22.0, FREIA - 0.02, ["C"], 1.1, [(72, .5), (76, .5), (79, 1), (84, 1)], bpm=150); groove(FREIA + 0.1, DUR + 0.1, ["C"], 0.8)
# ---------------- efeitos
exec(compile(parte("fx = {k: np.zeros", "def quique"), "efeitos", "exec"), g)
GR = {P2D[k] for k in ("p02", "p05", "p10", "p12", "p16", "p19", "p20")}
for c in list(P2D.values())[1:]: big = c in GR; place(fx["trans"], st(whoosh(0.42 if big else 0.25, R, 0.2 if big else 0.07)), max(0, c - (0.2 if big else 0.12)), 0.8 if big else 0.45)
fx["amb"] += fit(breeze(DUR + 0.1, R, 1.0)) * (0.1 * env(0, 1.05, 0.1, 0.2) + 0.12 * env(10.6, 19.9, 0.3, 0.3) + 0.3 * env(22.0, 23.3, 0.1, 0.2))[None, :]
fx["amb"] += fit(babble(DUR, R, 230, 1.0)) * (0.12 * env(0, 1.05, 0.05, 0.2) + 0.12 * env(12.0, 13.6, 0.1, 0.2) + 0.14 * env(19.98, 22.0, 0.1, 0.2) + 0.12 * env(23.3, DUR, 0.1, 0.1))[None, :]
H(bip(980, 0.2), 0.06); H(bip(740, 0.2), 0.2); H(risada(0.11, 600, 4), 1.35, -0.3); H(risada(0.13, 520, 4), 2.5, 0)
for x in np.arange(0.1, 1.05, 0.32): H(passo(0.22), x, 0, "foley")
H(bip(520, 0.24, 0.14), UM); H(bip(390, 0.24, 0.2), UM + 0.17); H(desliga(0.2, 420, 0.35), UM + 0.02); H(boing(0.16, 300), 4.34)
H(whoosh(0.35, R, 0.2) * 0.6, 5.2); H(risada(0.17, 560, 6), 5.0, 0); H(boing(0.28, 260), 5.84); H(risada(0.13, 620, 4), 6.0, 0.2)
H(boing(0.16, 200), 6.55); H(pop(0.2, 700), 7.08)
for x, f in ((T1, 210), (T2, 190)): H(whoosh(0.14, R, 0.1) * 0.6, x - 0.12); H(toc(0.95, f), x); H(hp(noise(0.06), 1800) * dec(tt(0.06), 0.001, 0.015) * 0.35, x); H(clink(R), x + 0.01)
H(boing(0.24), T2 + 0.06); H(bip(300, 0.2, 0.06), T2 + 0.1); H(ding(79, 0.2), 8.95); H(boing(0.14, 340), 9.52)
H(boing(0.35, 140), P2D["p10"] + 0.5); H(bip(390, 0.2, 0.2), 11.4)
for x in np.arange(12.05, 13.5, 0.26): H(passo(0.2), x, 0.3 * np.sin(x * 9), "foley"); H(bip(880, 0.07, 0.05), x + 0.1, 0.5 * np.sin(x * 7))
for x in np.arange(13.57, 14.78, 0.151): H(passo(0.36), x, 0, "foley")
for i in range(7): H(bip(900 - 60 * i, 0.17, 0.06), 13.66 + 0.15 * (i + 1))
H(risada(0.22, 430, 7), 14.88, 0.1); H(bip(660, 0.26), M1); H(bip(495, 0.26), M1 + 0.07)
for x in (16.16, 16.4, 16.7): H(passo(0.3, 90), x, 0, "foley")
H(bip(440, 0.25), 16.42); H(bip(330, 0.28, 0.3), ZERO); H(desliga(0.42, 700, 0.7), ZERO + 0.03); H(zumb(0.25, 0.2, 60), ZERO)
t = tt(0.55); ronca = lp(noise(0.55), 700) * (0.55 + 0.45 * np.sin(TAU * 26 * t)) * np.sin(np.pi * t / 0.55) * 0.3; H(ronca, 17.5); t = tt(0.4); H(bp(noise(0.4), 900, 2200) * np.sin(np.pi * t / 0.4) * 0.07, 18.05)
for x in np.arange(18.55, 19.9, 0.115): H(passo(0.24), x, 0.7 * np.sin(x * 5), "foley")
for x in (18.95, 19.05, 19.35, 19.45): H(whoosh(0.2, R, 0.1) * 0.5, x)
for i in range(5): H(boing(0.13, 300 + 50 * i), 20.05 + i * 0.16, -0.5 + 0.25 * i); H(passo(0.3), 20.18 + i * 0.16, 0, "foley")
H(risada(0.14, 500, 5), 20.85, 0.4); t = tt(0.85); H(np.sin(TAU * np.cumsum(260 + 420 * (t / 0.85) ** 2) / SR) * np.clip(t / 0.1, 0, 1) * np.clip((0.85 - t) / 0.05, 0, 1) * 0.07, 20.85); t = tt(0.3); H(hp(noise(0.3), 3000) * np.exp(-t / 0.1) * 0.12, 21.72)
for x in np.arange(22.02, FREIA, 0.143): H(passo(0.36), x, -0.25, "foley")
for x in np.arange(22.1, FREIA, 0.25): H(clink(R) * 0.35, x, 0.2); H(toc(0.25, 160), x, 0.2, "foley")
t = tt(0.3); H(bp(noise(0.3), 1400, 3600) * np.exp(-t / 0.12) * 0.28, FREIA - 0.05); H(toc(0.7, 170), FREIA + 0.1); H(boing(0.22, 220), FREIA + 0.14); H(risada(0.14, 480, 4), 24.35, 0.3)
gap = 1 - 0.93 * np.maximum(env(UM - 0.01, 4.86, 0.01, 0.06), 0.9 * env(ZERO - 0.01, ZERO + 0.45, 0.01, 0.2))
# ---------------- mixagem do piloto
mixa = src[src.index("# ---------------- mixagem"):].replace("fo = ns(0.3)", "fo = ns(0.5)").replace('write_wav(f"{D}/mix.wav"', f'write_wav("{AQUI}/mix.wav"')
mixa = mixa.replace("voice = st(v[0])[:, :N];", "voice = st(v[0])[:, :N].copy(); voice[:, ns(FIM_VOZ):] = 0; k_ = ns(0.03); voice[:, ns(FIM_VOZ) - k_:ns(FIM_VOZ)] *= np.linspace(1, 0, k_)[None, :];")
assert "FIM_VOZ" in mixa; exec(compile(mixa, "mix", "exec"), g)
