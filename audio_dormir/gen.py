# Vídeo longo 01 (dormir na roça): narrador "Voz 1" (Fish Audio), 4 falas por vez, com 3 tentativas. Pula o que já existe.
import json, subprocess, sys, os, time, wave
from concurrent.futures import ThreadPoolExecutor
V = "85c87275502b4c86908117ae6832079e"; SP = 1.28
only = set(sys.argv[1:])
def ok(f):
    try:
        w = wave.open(f); return w.getnframes() > 2000
    except Exception: return False
def one(line):
    c = line.rstrip("\n").split("\t"); i, _, text = c[:3]
    if len(c) > 3 and c[3].strip(): text = c[3]
    raw = f"lines/{i}.wav"
    if only and i not in only: return
    if only or not ok(raw):
        body = json.dumps({"text": text, "reference_id": V, "format": "wav", "latency": "normal"})
        for k in range(3):
            r = subprocess.run(["curl","-s","-m","90","-o",raw,"-w","%{http_code}","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H","model: s2.1-pro-free","--data-binary",body],capture_output=True,text=True)
            if r.stdout == "200": break
            time.sleep(3 * (k + 1))
        if r.stdout != "200": print(i, "FALHOU", r.stdout, open(raw,"rb").read()[:200], flush=True); os.remove(raw); return
    subprocess.run(["ffmpeg","-y","-loglevel","error","-i",raw,"-af",f"atempo={SP}","-ar","48000","-ac","1",f"lines/{i}.fast.wav"],check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(one, open("lines.tsv", encoding="utf-8")))
print("prontas", len([f for f in os.listdir("lines") if f.endswith(".fast.wav")]))
