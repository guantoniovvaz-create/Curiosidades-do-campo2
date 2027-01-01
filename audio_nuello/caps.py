import json, re, difflib, unicodedata
d = json.load(open("words.json")); txt = {l["id"]: l["text"] for l in d["lines"]}
norm = lambda s: re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFD", s.lower()).encode("ascii", "ignore").decode())
out = []
for L in d["lines"]:
    A = [w for w in d["words"] if w["line"] == L["id"]]
    S = [w for w in txt[L["id"]].replace("…", "… ").split() if norm(w)]
    m = difflib.SequenceMatcher(None, [norm(w) for w in S], [norm(w["w"]) for w in A], autojunk=False)
    t = [None] * len(S)
    for a, b, n in m.get_matching_blocks():
        for k in range(n): t[a + k] = (A[b + k]["s"], A[b + k]["e"])
    i = 0
    while i < len(S):
        if t[i] is None:
            j1 = i
            while j1 < len(S) and t[j1] is None: j1 += 1
            s0 = t[i - 1][1] if i > 0 else L["a"]; s1 = t[j1][0] if j1 < len(S) else L["b"]
            k = (s1 - s0) / (j1 - i)
            for q in range(i, j1): t[q] = (round(s0 + k * (q - i), 3), round(s0 + k * (q - i + 1), 3))
            i = j1
        i += 1
    for w, (s, e) in zip(S, t): out.append({"w": w.strip('"'), "s": s, "e": e, "who": L["who"], "line": L["id"]})
# fala 04 acertada à mão pelo volume da voz: o align.py casou as pausas com as vírgulas erradas e adiantava a citação em ~1,45 s
MAO = {"04": [(12.07, 12.16), (12.25, 12.52), (12.52, 12.73), (12.96, 13.06), (13.06, 13.44), (13.44, 13.51), (13.51, 13.76), (14.40, 14.68), (14.68, 14.84), (14.84, 14.94), (14.94, 15.2), (15.2, 15.5)]}
for l, v in MAO.items():
    q = [o for o in out if o["line"] == l]; assert len(q) == len(v)
    for o, (a, b) in zip(q, v): o["s"], o["e"] = a, b
    for o, (a, b) in zip([w for w in d["words"] if w["line"] == l], v): o["s"], o["e"] = a, b
json.dump(d, open("words.json", "w"), ensure_ascii=False, indent=1)  # o build.py abaixa a música por estes tempos
json.dump(out, open("captions.json", "w"), ensure_ascii=False, indent=0)
miss = sum(1 for x in out if x["s"] is None)
print(len(out), "palavras"); print(" ".join(f"{o['w']}@{o['s']}" for o in out))
