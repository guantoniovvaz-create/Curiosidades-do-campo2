# Transcrição local (faster-whisper) com tempo por palavra: confere a fala e dá os tempos.
import json, sys
from faster_whisper import WhisperModel
m = WhisperModel(sys.argv[1] if len(sys.argv) > 1 else "small", device="cpu", compute_type="int8")
for line in open("lines.tsv", encoding="utf-8"):
    i = line.split("\t")[0]
    segs, info = m.transcribe(f"lines/{i}.fast.wav", language="pt", word_timestamps=True, beam_size=5)
    W = [{"text": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)} for s in segs for w in s.words]
    json.dump({"text": " ".join(w["text"] for w in W), "segments": W}, open(f"lines/{i}.asr.json", "w"), ensure_ascii=False)
    print(i, " ".join(w["text"] for w in W), flush=True)
