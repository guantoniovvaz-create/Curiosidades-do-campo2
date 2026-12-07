# Vozes Fish Audio (modelo gratuito s2.1-pro-free; o s1 ficou sem crédito em 07/12/2026) + alinhamento local das
# palavras (sem ASR): detecta trechos de voz pela energia, casa as pausas com a pontuação do texto e divide cada
# trecho pelas sílabas. Grava lines/<id>.asr.json no mesmo formato da ASR da Fish Audio (segments com start/end).
import json, re, subprocess, sys, wave, numpy as np
V = {"N": "0ba1afd27db44eb2b4cb27fd331b93aa", "Z": "bafaf0466e80493f90b67c45ce8bbafc", "G": "d0a1020822f64d07905bd4f4cb37fba9"}
SP = {"N": 1.18, "Z": 1.12, "G": 1.12}
MODEL = "s2.1-pro-free"
def syl(w):
    w = w.lower(); w = re.sub(r"[^a-záéíóúâêôãõàüç0-9]", "", w)
    if re.fullmatch(r"\d+", w): return 2 * len(w)
    n = len(re.findall(r"[aeiouáéíóúâêôãõàü]+", w)); return max(1, n)
def align(path, text):
    w = wave.open(path); sr = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    hop = int(sr * 0.01); n = len(x) // hop; e = np.array([np.sqrt(np.mean(x[i*hop:(i+1)*hop] ** 2) + 1e-12) for i in range(n)])
    db = 20 * np.log10(e); thr = max(db.max() - 38, np.percentile(db, 20) + 6); on = db > thr
    # fecha buracos curtos (< 60 ms) e remove estalos curtos (< 40 ms)
    idx = np.where(on)[0]; a, b = idx[0], idx[-1] + 1
    runs = []; i = a
    while i < b:
        if on[i]:
            j = i
            while j < b and on[j]: j += 1
            runs.append([i, j]); i = j
        else: i += 1
    merged = [runs[0]]
    for r in runs[1:]:
        if r[0] - merged[-1][1] < 6: merged[-1][1] = r[1]
        else: merged.append(r)
    gaps = sorted([(merged[k+1][0] - merged[k][1], k) for k in range(len(merged) - 1)], reverse=True)
    words = text.replace("…", "… ").split()
    pb = [k for k, wd in enumerate(words[:-1]) if re.search(r"[,.!?:;…]$", wd)]   # pausa depois da palavra k
    cuts = sorted(k for g, k in gaps[:len(pb)] if g >= 8)                            # pausas reais >= 80 ms
    # casa as pausas reais (em ordem) com as pontuações (em ordem); se faltarem pausas, as primeiras pontuações ficam sem
    use = pb[-len(cuts):] if cuts else []
    if len(cuts) > len(pb): cuts = cuts[:len(pb)]
    pieces, s0, w0 = [], merged[0][0], 0
    bounds = [(merged[c][1], merged[c+1][0], use[q]) for q, c in enumerate(cuts)]
    for (end, nxt, k) in bounds: pieces.append((s0, end, words[w0:k+1])); s0, w0 = nxt, k + 1
    pieces.append((s0, merged[-1][1], words[w0:]))
    segs = []
    for (pa, pb_, ws) in pieces:
        wt = [syl(wd) + 0.6 for wd in ws]; tot = sum(wt); t = pa
        for wd, q in zip(ws, wt):
            d = (pb_ - pa) * q / tot; segs.append({"text": wd, "start": round(t / 100, 3), "end": round((t + d) / 100, 3)}); t += d
    return {"text": text, "duration": len(x) / sr, "segments": segs}
only = set(sys.argv[1:]); tts = "--align-only" not in only; only.discard("--align-only")
for line in open("lines.tsv", encoding="utf-8"):
    i, who, text = line.rstrip("\n").split("\t")
    if only and i not in only: continue
    code = "-"
    if tts:
        body = json.dumps({"text": text, "reference_id": V[who], "format": "wav", "latency": "normal"})
        code = subprocess.run(["curl","-s","-o",f"lines/{i}.wav","-w","%{http_code}","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H",f"model: {MODEL}","--data-binary",body],capture_output=True,text=True).stdout
        subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f"lines/{i}.wav","-af",f"atempo={SP[who]},aresample=48000","-ac","1","-c:a","pcm_s16le",f"lines/{i}.fast.wav"])
    d = align(f"lines/{i}.fast.wav", text.replace("(excited) ", ""))
    json.dump(d, open(f"lines/{i}.asr.json","w"), ensure_ascii=False)
    print(i, who, code, round(d["duration"],2), " ".join(f"{s['text']}@{s['start']}" for s in d["segments"]), flush=True)
