# Junta os trechos renderizados e põe a trilha. Uso: python3 scripts/junta_trechos.py <saida.mp4> <mix.wav> <total de quadros> <pasta> [pasta de conserto ...]
# Cada pasta tem seg_a-b.mp4 (scripts/render_paralelo.sh ou render_trechos.mjs). A última pasta ganha: conserto vem depois do original.
import glob, os, re, subprocess, sys
saida, mix, tot, pastas = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4:]
dono = {}
for d in pastas:
    for f in sorted(glob.glob(os.path.join(d, "seg_*.mp4"))):
        a, b = map(int, re.search(r"seg_(\d+)-(\d+)", f).groups())
        for q in range(a, b + 1): dono[q] = (f, q - a)
falta = [q for q in range(tot) if q not in dono]
if falta: sys.exit(f"faltam {len(falta)} quadros, a partir do {falta[0]}")
runs = []
for q in range(tot):
    f, k = dono[q]
    if runs and runs[-1][0] == f and runs[-1][2] == k: runs[-1][2] += 1
    else: runs.append([f, k, k + 1])
arq = sorted({r[0] for r in runs}); inp = sum((["-i", f] for f in arq), [])
cont = {f: sum(r[0] == f for r in runs) for f in arq}; usa = dict.fromkeys(arq, 0); g = []
for i, f in enumerate(arq):
    if cont[f] > 1: g.append(f"[{i}:v]split={cont[f]}" + "".join(f"[s{i}_{j}]" for j in range(cont[f])))
for n, (f, a, b) in enumerate(runs):
    i = arq.index(f); src = f"[s{i}_{usa[f]}]" if cont[f] > 1 else f"[{i}:v]"; usa[f] += 1
    g.append(f"{src}trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[p{n}]")
g.append("".join(f"[p{n}]" for n in range(len(runs))) + f"concat=n={len(runs)}:v=1:a=0,format=yuv420p[v]")
som = "aresample=192000,alimiter=level=false:limit=0.82:attack=2:release=40:latency=1,aresample=48000"  # o AAC sobe o pico; o teto fica em ~-1 dBFS
subprocess.run(["ffmpeg", "-v", "error", "-y", *inp, "-i", mix, "-filter_complex", ";".join(g), "-map", "[v]", "-map", f"{len(arq)}:a", "-af", som,
                "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", saida], check=True)
n = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-select_streams", "v", "-show_entries", "stream=nb_read_packets", "-of", "csv=p=0", saida], capture_output=True, text=True).stdout.strip().strip(",")
print(len(runs), "pedaços de", len(arq), "arquivos;", n, "quadros"); sys.exit(0 if int(n) == tot else "número de quadros errado")
