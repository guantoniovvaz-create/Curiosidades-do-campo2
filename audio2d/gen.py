import json, subprocess, sys
V = {"N": "0ba1afd27db44eb2b4cb27fd331b93aa", "Z": "bafaf0466e80493f90b67c45ce8bbafc", "G": "d0a1020822f64d07905bd4f4cb37fba9"}
SP = {"N": 1.18, "Z": 1.12, "G": 1.12}
only = set(sys.argv[1:])
for line in open("lines.tsv", encoding="utf-8"):
    i, who, text = line.rstrip("\n").split("\t")
    if only and i not in only: continue
    body = json.dumps({"text": text, "reference_id": V[who], "format": "wav", "latency": "normal"})
    r = subprocess.run(["curl","-s","-o",f"lines/{i}.wav","-w","%{http_code}","-X","POST","https://api.fish.audio/v1/tts","-H","Content-Type: application/json","-H","model: s1","--data-binary",body],capture_output=True,text=True)
    subprocess.run(["ffmpeg","-loglevel","error","-y","-i",f"lines/{i}.wav","-af",f"atempo={SP[who]},aresample=48000","-ac","1","-c:a","pcm_s16le",f"lines/{i}.fast.wav"])
    out = subprocess.run(["curl","-s","-X","POST","https://api.fish.audio/v1/asr","-F",f"audio=@lines/{i}.fast.wav","-F","language=pt","-F","ignore_timestamps=false"],capture_output=True,text=True).stdout
    d = json.loads(out); json.dump(d, open(f"lines/{i}.asr.json","w"), ensure_ascii=False)
    print(i, who, r.stdout, round(d["duration"],2), d["text"], flush=True)
