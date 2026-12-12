import json, wave, sys, numpy as np
sys.path.insert(0, '../audio/tpl')
from dsp import integrated, st
who = {l.split("\t")[0]: l.split("\t")[1] for l in open("lines.tsv", encoding="utf-8")}
txt = {l.split("\t")[0]: l.rstrip("\n").split("\t")[2] for l in open("lines.tsv", encoding="utf-8")}
# pausas de suspense ANTES destas falas (s)
PAUSE = {**{k: 1.6 for k in ["05","09","13","17","21","25"]}, **{k: 0.35 for k in ["04","08","12","16","20","24"]}, **{k: 0.45 for k in ["02","06","10","14","18","22"]}, "26": 0.8, "27": 0.25, "28": 0.45}
SR = 48000; buf = np.zeros(SR * 240, np.float32); t = 0.15; prev = None; words = []; lines = []
for i in sorted(who):
    d = json.load(open(f"lines/{i}.asr.json")); W = [[s["text"], s["start"], s["end"]] for s in d["segments"]]
    w = wave.open(f"lines/{i}.fast.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    a = max(0, W[0][1] - 0.04); b = min(len(x) / SR, W[-1][2] + 0.1)
    seg = x[int(a * SR):int(b * SR)].copy(); n = int(0.01 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    seg = seg * 10 ** ((-18.0 - integrated(st(seg.astype(float)))) / 20)
    if prev is not None: t += PAUSE.get(i, 0.12 if who[i] == prev else 0.2)
    s0 = int(t * SR); buf[s0:s0 + len(seg)] += seg
    lines.append({"id": i, "who": who[i], "a": round(t, 3), "b": round(t + len(seg) / SR, 3), "text": txt[i]})
    for (wd, ws, we) in W: words.append({"line": i, "who": who[i], "w": wd, "s": round(t + ws - a, 3), "e": round(t + we - a, 3)})
    t += len(seg) / SR; prev = who[i]
total = t + 0.7; buf = buf[:int(total * SR)]; buf = buf / np.abs(buf).max() * 0.89
with wave.open("voice.wav", "wb") as o: o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((buf * 32767).astype(np.int16).tobytes())
# boca: volume da voz por quadro (30 fps), por fala, normalizado pelo pico da fala — a animação abre a boca quando há som
FPS = 30; hop = SR // FPS; mouth = []
for L in lines:
    a0, b0 = int(L["a"] * SR), int(L["b"] * SR); x = buf[a0:b0]
    r = np.array([np.sqrt(np.mean(x[k:k + hop] ** 2)) for k in range(0, max(1, len(x) - hop), hop)]); r = r / max(1e-6, np.percentile(r, 90))
    mouth.append({"who": L["who"], "f0": int(round(L["a"] * FPS)), "v": [round(float(min(1.2, v)), 2) for v in r]})
json.dump(mouth, open("mouth.json", "w"))
json.dump({"total": round(total, 3), "lines": lines, "words": words}, open("words.json", "w"), ensure_ascii=False, indent=1)
print("total", round(total, 2), "palavras", len(words), "-> %.2f palavras/s" % (len(words) / total))
for l in lines: print(l["id"], l["who"], l["a"], l["b"], l["text"])
