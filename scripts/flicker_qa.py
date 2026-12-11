#!/usr/bin/env python3
"""Acha "chão piscando" e vibração quadro a quadro num vídeo final.

Pisca = um pixel muda num quadro e VOLTA no seguinte (os vizinhos concordam entre si e o quadro do meio discorda
dos dois). Movimento de câmera normal não marca; briga de profundidade (dois pisos na mesma altura), tremor de
câmera rápido demais e serrilhado de cerca/grama ao longe marcam.

Uso: python3 scripts/flicker_qa.py <video.mp4> <pasta_saida>
Saída: os segundos com mais pisca (% do quadro) e <pasta>/flicker_top.jpg com os piores quadros e a máscara em
magenta ao lado. Pisca planejado (tremor do grito, chicote de transição) aparece também: olhe a máscara.
Alvo: nenhum trecho com pisca no CHÃO/parede fora de efeito planejado.
"""
import subprocess, sys, os
import numpy as np
from PIL import Image

W, H = 270, 480


def frames(src):
    p = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-i", src, "-vf", f"scale={W}:{H}", "-f", "rawvideo",
                          "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    out = []
    while True:
        b = p.stdout.read(W * H * 3)
        if len(b) < W * H * 3:
            break
        out.append(np.frombuffer(b, np.uint8).reshape(H, W, 3))
    return np.array(out)


def mask(a, b, c):
    a, b, c = (x.astype(np.float32).mean(2) for x in (a, b, c))
    d1, d2 = b - a, b - c
    fl = np.where(np.sign(d1) == np.sign(d2), np.minimum(abs(d1), abs(d2)), 0)
    return np.where(abs(a - c) < 6, fl, 0) > 12


def main():
    src, dst = sys.argv[1], sys.argv[2]
    os.makedirs(dst, exist_ok=True)
    F = frames(src)
    score = np.array([mask(F[i - 1], F[i], F[i + 1]).mean() for i in range(1, len(F) - 1)])
    sec = [score[i * 30:(i + 1) * 30].mean() * 100 for i in range(len(score) // 30)]
    print("pisca por segundo (% do quadro):")
    print(" ".join(f"{i}:{s:.1f}" for i, s in enumerate(sec)))
    bad = [i for i, s in enumerate(sec) if s > 1.5]
    print("segundos acima de 1,5%:", bad or "nenhum")
    top = [int(t) + 1 for t in np.argsort(-score)[:9]]
    tiles = []
    for f in sorted(top):
        m = F[f].copy(); m[mask(F[f - 1], F[f], F[f + 1])] = [255, 0, 255]
        tiles.append(np.concatenate([F[f], m], 1))
    rows = [np.concatenate(tiles[i:i + 3], 1) for i in range(0, len(tiles), 3)]
    w = max(r.shape[1] for r in rows)
    rows = [np.pad(r, ((0, 0), (0, w - r.shape[1]), (0, 0))) for r in rows]
    Image.fromarray(np.concatenate(rows, 0)).save(os.path.join(dst, "flicker_top.jpg"), quality=80)
    print("piores quadros:", sorted(top), "->", os.path.join(dst, "flicker_top.jpg"))


if __name__ == "__main__":
    main()
