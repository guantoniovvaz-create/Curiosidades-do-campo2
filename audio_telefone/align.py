# Tempos das palavras (sem ASR): cada frase foi casada À MÃO com o trecho de voz dela, medido em medir.py (tomada b); dentro da frase, as
# palavras são repartidas por sílabas. TR = [(nº de palavras, início, fim)] de cada fala. O teste confere que cada pausa cai na pontuação.
import json, re, wave, numpy as np
VOW = re.compile(r"[aeiouáéíóúâêôãõày]+", re.I)
def weight(w): return max(1, len(VOW.findall(w))) + 0.06 * len(re.sub(r"\W", "", w))
TR = {"01": [(9, 0, 1.98), (5, 2.31, 3.44)], "02": [(1, .01, .54), (3, .78, 1.52), (5, 1.94, 3.35)], "03": [(4, 0, .92), (7, 1.45, 2.83), (5, 3.17, 4.23), (2, 4.48, 5.06), (3, 5.24, 6.13)],
 "04": [(5, 0, .97), (6, 1.41, 3.11), (7, 3.31, 4.72)], "05": [(3, .01, .88)], "06": [(4, .01, .92), (3, 1.36, 2.14), (3, 2.70, 3.51)], "07": [(3, 0, .52), (3, .76, 1.66), (2, 1.83, 2.63), (3, 2.90, 3.82), (5, 4.26, 5.07), (3, 5.22, 5.96)],
 "08": [(8, 0, 1.50), (5, 1.70, 2.72), (3, 3.14, 4.13)], "09": [(3, .01, .65), (5, .89, 1.76), (3, 2.08, 2.49), (3, 2.64, 3.61), (3, 3.72, 4.41)], "10": [(2, 0, .62), (3, .80, 1.45)], "11": [(4, 0, .94), (1, 1.46, 1.82), (11, 2.10, 4.21)],
 "12": [(3, 0, .61), (7, .89, 2.23)], "13": [(2, .01, .53), (3, .82, 1.53), (6, 1.83, 3.20), (6, 3.42, 4.73), (7, 5.01, 6.57)], "14": [(5, 0, .84), (5, 1.20, 2.33), (4, 2.56, 3.56)], "15": [(5, 0, 1.29), (4, 1.69, 2.59), (7, 2.95, 4.31)], "16": [(2, .02, .51), (4, .71, 1.76)]}
for line in open("lines.tsv", encoding="utf-8"):
    i, _, text = line.rstrip("\n").split("\t")[:3]; W = text.split(); w = wave.open(f"lines/{i}.fast.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16) / 32768; sr = w.getframerate()
    assert sum(n for n, _, _ in TR[i]) == len(W), (i, len(W)); e = lambda a, b: np.sqrt(np.mean(x[int(a * sr):int(b * sr)] ** 2)); pico = max(e(k / 100, k / 100 + .01) for k in range(int(len(x) / sr * 100) - 1))
    S, k = [], 0; rit = []
    for j, (n, a, b) in enumerate(TR[i]):
        ws = W[k:k + n]; k += n; P = [weight(v) for v in ws]; T = sum(P); c = 0; rit.append(T / (b - a))
        for v, q in zip(ws, P): S.append({"text": v, "start": round(a + (b - a) * c / T, 3), "end": round(a + (b - a) * (c + q) / T, 3)}); c += q
        if j + 1 < len(TR[i]):
            p = e(b + .03, TR[i][j + 1][1] - .03); print(f"{i} pausa {TR[i][j+1][1]-b:.2f}s depois de '{ws[-1]}'  volume na pausa {100*p/pico:.0f}% do pico", "" if re.search(r'[.,:!?]"?$', ws[-1]) else "  <- sem pontuação")
    print(i, "sílabas/s por frase:", " ".join(f"{r:.1f}" for r in rit)); json.dump({"text": text, "duration": len(x) / sr, "segments": S}, open(f"lines/{i}.asr.json", "w"), ensure_ascii=False)
