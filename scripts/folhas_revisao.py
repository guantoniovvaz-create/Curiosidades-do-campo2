#!/usr/bin/env python3
"""Folhas de quadros para o AGENTE REVISOR ver o video INTEIRO (nao so amostras).

Uso: python3 scripts/folhas_revisao.py <video.mp4> <pasta_saida>
Gera:
  folha_NN.jpg   3 quadros por segundo do comeco ao fim (28 por folha, tempo carimbado)
  corte_NN.jpg   cada troca de cena: quadros +0, +2, +5 e +9 depois do corte (pega camera que comeca dentro de parede)
  suspeitos.txt  trechos com quase nenhum detalhe (tela tampada, lisa, borrada), para olhar um a um
  resumo.txt     quantas folhas ha; o revisor tem de abrir TODAS
"""
import os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

vid, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
FPS = 30
FONT = ImageFont.load_default(size=20)


def frames(w, h):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"fps={FPS},scale={w}:{h}:flags=area",
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE, bufsize=10 ** 7)
    i = 0
    while True:
        b = p.stdout.read(w * h * 3)
        if len(b) < w * h * 3:
            break
        yield i, np.frombuffer(b, np.uint8).reshape(h, w, 3)
        i += 1
    p.wait()


# 1a passada: cortes e detalhe
prev, diff, det = None, [0.0], []
for i, f in frames(90, 160):
    g = f.astype(np.int16)
    if prev is not None:
        diff.append(float(np.abs(g - prev).mean()))
    prev = g
    y = g.mean(-1)[: int(160 * 0.62)]  # fora da faixa da legenda
    det.append(float(np.abs(np.diff(y, axis=0)).mean() + np.abs(np.diff(y, axis=1)).mean()))
diff, det = np.array(diff), np.array(det)
n = len(det)
cuts = [0]
for i in range(1, n):
    a = np.r_[diff[max(0, i - 6):i], diff[i + 1:i + 7]]
    if diff[i] > 10 and diff[i] > 3 * np.median(a) and i - cuts[-1] >= 6:
        cuts.append(i)

med = np.median(det)
sus, run = [], None
for i in range(n + 1):
    low = i < n and det[i] < 0.35 * med
    if low and run is None:
        run = i
    if not low and run is not None:
        if i - run >= 2:
            sus.append((run, i - 1))
        run = None

full = list(range(0, n, FPS // 3))
near = [min(n - 1, c + k) for c in cuts for k in (0, 2, 5, 9)]
need, keep = set(full) | set(near), {}
W, H = 270, 480
for i, f in frames(W, H):
    if i in need:
        im = Image.fromarray(f)
        d = ImageDraw.Draw(im)
        t = f"{i / FPS:05.2f}s q{i}"
        d.rectangle((0, 0, 12 + d.textlength(t, FONT), 26), fill="black")
        d.text((5, 2), t, fill="yellow", font=FONT)
        keep[i] = im


def sheets(ids, cols, rows, name):
    k = 0
    for s in range(0, len(ids), cols * rows):
        k += 1
        part = ids[s:s + cols * rows]
        S = Image.new("RGB", (cols * W, ((len(part) - 1) // cols + 1) * H))
        for j, i in enumerate(part):
            S.paste(keep[i], (j % cols * W, j // cols * H))
        S.save(os.path.join(out, f"{name}_{k:02d}.jpg"), quality=88)
    return k


a, b = sheets(full, 7, 4, "folha"), sheets(near, 8, 4, "corte")
with open(os.path.join(out, "suspeitos.txt"), "w") as f:
    f.write("\n".join(f"{x / FPS:.2f}s a {y / FPS:.2f}s (quadros {x}-{y})" for x, y in sus) or "nenhum")
msg = f"{n} quadros, {n / FPS:.2f} s, {len(cuts)} cenas; {a} folhas (folha_NN.jpg) + {b} folhas de corte (corte_NN.jpg); {len(sus)} trechos suspeitos"
open(os.path.join(out, "resumo.txt"), "w").write(msg + "\n")
print(msg)
print(open(os.path.join(out, "suspeitos.txt")).read())
