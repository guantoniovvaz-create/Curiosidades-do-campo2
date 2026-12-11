import json, subprocess, sys
V = {"N": "0ba1afd27db44eb2b4cb27fd331b93aa", "Z": "bafaf0466e80493f90b67c45ce8bbafc", "G": "d0a1020822f64d07905bd4f4cb37fba9"}
SP = {"N": 1.12, "Z": 1.10, "G": 1.10}  # "teimoso que tinha razão": narrador contador, ritmo de conversa
only = set(sys.argv[1:])
for line in open("lines.tsv", encoding="utf-8"):
    c = line.rstrip("\n").split("\t"); i, who, text = c[:3]
    if len(c) > 3 and c[3].strip(): text = c[3]   # 4ª coluna: grafia para a voz (nome de produto)
    if only and i not in only: continue
    body = json.dumps({"text": text, "reference_id": V[who], "format": "wav", "latency": "normal"})
    r = subprocess.run(["curl","-s","-o",f"lines/{i}.wav","-w","%{http_code}","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H","model: s2.1-pro-free","--data-binary",body],capture_output=True,text=True)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f"lines/{i}.wav","-af",f"atempo={SP[who]},aresample=48000","-ac","1","-c:a","pcm_s16le",f"lines/{i}.fast.wav"])
    print(i, who, r.stdout, flush=True)
