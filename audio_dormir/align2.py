# Tempos das palavras (sem ASR), versão 2: casa as PAUSAS da voz com a PONTUAÇÃO (divide as frases entre os trechos de voz)
# e só então reparte as palavras por sílabas dentro de cada trecho. Corrige a legenda que entrava ~0,4 s antes da voz
# depois de vírgula/ponto (achado do revisor em 22/12/2026). Uso: python3 align2.py [ids]  (grava lines/<id>.asr.json)
import json, re, sys, wave, numpy as np
VOW = re.compile(r"[aeiouáéíóúâêôãõày]+", re.I)
def syl(w): return max(1, len(VOW.findall(w)))
def weight(w): return syl(w) + 0.06 * len(re.sub(r"\W", "", w))
def voice_runs(i, gap=9):
    w = wave.open(f"lines/{i}.fast.wav"); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(float) / 32768
    hop = int(0.01 * sr); e = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, len(x) - hop, hop)])
    on = e > max(e.max() * 0.06, 0.004); runs = []; k = 0
    while k < len(on):
        if on[k]:
            j = k
            while j < len(on) and on[j]: j += 1
            if runs and k - runs[-1][1] < gap: runs[-1][1] = j
            else: runs.append([k, j])
            k = j
        else: k += 1
    return [r for r in runs if r[1] - r[0] >= 4], len(x) / sr
def align(i, text):
    runs, dur = voice_runs(i)
    words = text.replace("…", "… ").split()
    ph, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.,:;!?…][\"”]?$", w): ph.append(cur); cur = []
    if cur: ph.append(cur)
    runs = [list(r) for r in runs]
    while len(runs) > len(ph):  # pausa no meio da frase: junta o menor buraco
        g = [runs[k + 1][0] - runs[k][1] for k in range(len(runs) - 1)]; k = int(np.argmin(g)); runs[k][1] = runs[k + 1][1]; del runs[k + 1]
    W = [sum(weight(w) for w in p) for p in ph]; tot = sum(W); voiced = sum(b - a for a, b in runs); rate = voiced / tot
    R, P = len(runs), len(ph); cum = np.concatenate([[0], np.cumsum(W)]); INF = 1e18
    best = np.full((R + 1, P + 1), INF); prev = np.zeros((R + 1, P + 1), int); best[0, 0] = 0
    for r in range(1, R + 1):
        d = runs[r - 1][1] - runs[r - 1][0]
        for p in range(r, P - (R - r) + 1):
            for q in range(r - 1, p):
                c = best[r - 1, q] + ((cum[p] - cum[q]) * rate - d) ** 2 / (d + 10)
                if c < best[r, p]: best[r, p] = c; prev[r, p] = q
    cut, p = [], P
    for r in range(R, 0, -1): q = prev[r, p]; cut.append((q, p)); p = q
    segs = []
    for (q, p), (a, b) in zip(cut[::-1], runs):
        ws = [w for x in ph[q:p] for w in x]; s = [weight(w) for w in ws]; T = sum(s); c = 0
        for w, n in zip(ws, s):
            segs.append({"text": w, "start": round((a + (b - a) * c / T) / 100, 3), "end": round((a + (b - a) * (c + n) / T) / 100, 3)}); c += n
    return {"text": text, "duration": dur, "segments": segs}
if __name__ == "__main__":
    for line in open("lines.tsv", encoding="utf-8"):
        c = line.rstrip("\n").split("\t")
        if len(sys.argv) > 1 and c[0] not in sys.argv[1:]: continue
        d = align(c[0], c[2]); json.dump(d, open(f"lines/{c[0]}.asr.json", "w"), ensure_ascii=False)
        print(c[0], round(d["duration"], 2), " ".join(f"{s['text']}@{s['start']:.2f}" for s in d["segments"]))
