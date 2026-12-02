import json, wave, sys, numpy as np
sys.path.insert(0, 'audio/tpl')
from dsp import integrated, st
asr = json.load(open("audio/asr.json"))
who = {l.split("\t")[0]: l.split("\t")[1] for l in open("audio/lines.tsv", encoding="utf-8")}
SR = 48000
out, words, lines = [], [], []
t = 0.25  # respiro inicial
prev = None
# pausas extras nas trocas de cena (antes da fala i)
EXTRA = {"01": 0.15, "03": 0.1, "08": 0.25, "13": 0.15, "16": 0.15, "18": 0.3, "19": 0.25}
buf = np.zeros(int(SR * 90), np.float32)
for i in sorted(asr):
    w = wave.open(f"audio/lines/{i}.48k.wav"); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
    sp = 1.155 if who[i] == "G" else 1.1  # Geraldo (voz grave) um pouco mais acelerado
    W = [[a_, b_/sp, c_/sp] for a_,b_,c_ in asr[i]["words"]]
    a = max(0, W[0][1] - 0.06); b = min(len(x) / SR, W[-1][2] + 0.14)
    seg = x[int(a * SR):int(b * SR)].copy()
    n = int(0.012 * SR); seg[:n] *= np.linspace(0, 1, n); seg[-n:] *= np.linspace(1, 0, n)
    seg = seg * 10 ** ((-18.0 - integrated(st(seg.astype(float)))) / 20)  # todas as falas no mesmo volume
    if prev is not None: t += (0.12 if who[i] == prev else 0.22) + EXTRA.get(i, 0)
    s0 = int(t * SR); buf[s0:s0 + len(seg)] += seg
    lines.append({"id": i, "who": who[i], "a": round(t, 3), "b": round(t + len(seg) / SR, 3), "text": asr[i]["text"]})
    for (txt, ws, we) in W: words.append({"line": i, "w": txt, "s": round(t + ws - a, 3), "e": round(t + we - a, 3)})
    t += len(seg) / SR; prev = who[i]
total = t + 0.9
buf = buf[:int(total * SR)]
peak = np.abs(buf).max(); buf = buf / peak * 0.89
with wave.open("audio/voice.wav", "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((buf * 32767).astype(np.int16).tobytes())
json.dump({"total": round(total, 3), "lines": lines, "words": words}, open("audio/words.json", "w"), ensure_ascii=False, indent=1)
print("total", round(total, 2))
for l in lines: print(l["id"], l["who"], l["a"], l["b"], l["text"])
