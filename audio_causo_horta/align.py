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
    # picos de energia (núcleos de sílaba) na fala inteira; cada palavra ganha tantos picos quanto sílabas
    es = np.convolve(e, np.ones(3) / 3, "same")
    voiced = np.zeros(len(es), bool)
    for r0, r1 in runs: voiced[r0:r1] = True
    pk = [k for k in range(1, len(es) - 1) if voiced[k] and es[k] >= es[k - 1] and es[k] > es[k + 1] and es[k] > th * 1.4]
    sel = []
    for k in pk:
        if sel and k - sel[-1] < 7:
            if es[k] > es[sel[-1]]: sel[-1] = k
        else: sel.append(k)
    s = [syl(wd) for wd in words]; tot = sum(s)
    A, B = runs[0][0], runs[-1][1]
    if len(sel) < 2: sel = list(np.linspace(A + 3, B - 3, tot))
    def bound(c):  # fronteira antes da sílaba c (0..tot), em hops
        if c <= 0: return A
        if c >= tot: return B
        q = c * len(sel) / tot; i = int(q); f = q - i
        if i + 1 >= len(sel): return B
        m = sel[i] + (sel[i + 1] - sel[i]) * f
        # se cair num silêncio, empurra para o começo do próximo trecho de voz
        for r0, r1 in runs:
            if m < r0: return r0
            if m < r1: return m
        return m
    segs = []; c = 0
    for wd, n in zip(words, s):
        t0 = bound(c); t1 = bound(c + n); c += n
        segs.append({"text": wd, "start": round(t0 / 100, 3), "end": round(max(t0 + 6, t1) / 100, 3)})
    return {"text": text, "duration": len(x) / sr, "segments": segs}
if __name__ == "__main__":
    for line in open("lines.tsv", encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(sys.argv) > 1 and c[0] not in sys.argv[1:]: continue
        d = align(c[0], c[2]); json.dump(d, open(f"lines/{c[0]}.asr.json", "w"), ensure_ascii=False)
        print(c[0], round(d["duration"], 2), len(d["segments"]), d["segments"][0]["start"], d["segments"][-1]["end"])
