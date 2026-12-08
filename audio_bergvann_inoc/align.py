# Sem ASR (crédito da Fish acabou): tempos das palavras estimados pela energia da fala.
# Acha os trechos de voz (pausas >= 90 ms), casa as pausas com a pontuação e reparte as palavras por sílabas.
import json, re, sys, wave, numpy as np
VOW = re.compile(r"[aeiouáéíóúâêôãõày]+", re.I)
def syl(w): return max(1, len(VOW.findall(w)))
def align(i, text):
    w = wave.open(f"lines/{i}.fast.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    hop = int(0.01 * sr); e = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, len(x) - hop, hop)])
    th = max(e.max() * 0.06, 0.004); on = e > th
    # trechos de voz, juntando buracos < 90 ms
    runs = []; k = 0
    while k < len(on):
        if on[k]:
            j = k
            while j < len(on) and on[j]: j += 1
            if runs and k - runs[-1][1] < 9: runs[-1][1] = j
            else: runs.append([k, j])
            k = j
        else: k += 1
    runs = [r for r in runs if r[1] - r[0] >= 4]
    words = text.replace("…", "… ").split()
    # grupos de palavras separados por pontuação
    groups = [[]]
    for wd in words:
        groups[-1].append(wd)
        if re.search(r"[,.!?:;…]$", wd): groups.append([])
    groups = [g for g in groups if g]
    # junta trechos até sobrar um por grupo (une a menor pausa), ou usa um só bloco
    while len(runs) > len(groups):
        gaps = [runs[q + 1][0] - runs[q][1] for q in range(len(runs) - 1)]; q = int(np.argmin(gaps))
        runs[q] = [runs[q][0], runs[q + 1][1]]; del runs[q + 1]
    if len(runs) < len(groups):  # menos pausas que vírgulas: reparte tudo no bloco inteiro
        runs = [[runs[0][0], runs[-1][1]]]; groups = [words]
    segs = []
    for (a, b), g in zip(runs, groups):
        s = [syl(wd) for wd in g]; tot = sum(s); t = a / 100
        for wd, n in zip(g, s):
            d = (b - a) / 100 * n / tot; segs.append({"text": wd, "start": round(t, 3), "end": round(t + d, 3)}); t += d
    return {"text": text, "duration": len(x) / sr, "segments": segs}
if __name__ == "__main__":
    for line in open("lines.tsv", encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(sys.argv) > 1 and c[0] not in sys.argv[1:]: continue
        d = align(c[0], c[2]); json.dump(d, open(f"lines/{c[0]}.asr.json", "w"), ensure_ascii=False)
        print(c[0], round(d["duration"], 2), len(d["segments"]), d["segments"][0]["start"], d["segments"][-1]["end"])
