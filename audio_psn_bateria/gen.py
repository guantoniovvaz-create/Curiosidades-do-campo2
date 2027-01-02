# Planeta Sem Noção, piloto "1% de bateria": narrador "Voz 1" do dono (Fish Audio). Uso: gen.py <tomada> [ids]
import json, subprocess, sys
V = {"N": "85c87275502b4c86908117ae6832079e"}
SP = 1.28  # atempo aplicado com ffmpeg depois (ver README do passo)
tk = sys.argv[1]; only = set(sys.argv[2:])
for line in open("lines.tsv", encoding="utf-8"):
    c = line.rstrip("\n").split("\t"); i, who, text = c[:3]
    if len(c) > 3 and c[3].strip(): text = c[3]
    if only and i not in only: continue
    body = json.dumps({"text": text, "reference_id": V[who], "format": "wav", "latency": "normal"})
    r = subprocess.run(["curl","-s","-o",f"lines/{i}_{tk}.wav","-w","%{http_code}","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H","model: s2.1-pro-free","--data-binary",body],capture_output=True,text=True)
    print(i, who, r.stdout, flush=True)
