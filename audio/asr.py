import json, subprocess, glob, os
res = {}
for f in sorted(glob.glob("audio/lines/*.wav")):
    i = os.path.basename(f)[:2]
    out = subprocess.run(["curl", "-s", "-X", "POST", "https://api.fish.audio/v1/asr", "-F", f"audio=@{f}", "-F", "language=pt", "-F", "ignore_timestamps=false"], capture_output=True, text=True).stdout
    d = json.loads(out)
    res[i] = {"text": d["text"], "dur": d["duration"], "words": [[s["text"], round(s["start"], 3), round(s["end"], 3)] for s in d["segments"]]}
    print(i, round(d["duration"], 2), d["text"], flush=True)
json.dump(res, open("audio/asr.json", "w"), ensure_ascii=False, indent=1)
