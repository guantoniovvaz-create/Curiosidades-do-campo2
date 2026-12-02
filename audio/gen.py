import json, subprocess, sys, os
V = {"N": "0ba1afd27db44eb2b4cb27fd331b93aa", "Z": "bafaf0466e80493f90b67c45ce8bbafc", "G": "d0a1020822f64d07905bd4f4cb37fba9"}
only = set(sys.argv[1:])
for line in open("audio/lines.tsv", encoding="utf-8"):
    i, who, text = line.rstrip("\n").split("\t")
    if only and i not in only: continue
    out = f"audio/lines/{i}.wav"
    body = json.dumps({"text": text, "reference_id": V[who], "format": "wav", "latency": "normal"})
    r = subprocess.run(["curl", "-s", "-o", out, "-w", "%{http_code}", "-X", "POST", "https://api.fish.audio/v1/tts",
        "-H", "Content-Type: application/json", "-H", "model: s1", "--data-binary", body], capture_output=True, text=True)
    print(i, who, r.stdout, flush=True)
