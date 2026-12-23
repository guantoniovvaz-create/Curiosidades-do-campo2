# Acha pedaço da imagem que se mexia e PAROU DO NADA enquanto o resto continua (animação que acabou antes do plano).
# O short_qa.py só vê o quadro inteiro congelado; este olha 12 regiões (3 x 4). Uso: python3 scripts/movimento_qa.py <video.mp4> [segundos parado=0.4]
# Nossos planos duram 1 a 2 s, por isso o padrão é 0,4 s. Ideia tirada do qc.py do agent-video-toolkit (digitalsamba, MIT); código nosso. É aviso, não reprovação: abra os quadros antes de afirmar.
import subprocess, sys
import numpy as np
vid, PARADO = sys.argv[1], float(sys.argv[2]) if len(sys.argv) > 2 else 0.4
W, H, FPS, CX, CY = 180, 320, 30, 3, 4
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", vid, "-vf", f"scale={W}:{H}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.int16)
d = np.abs(np.diff(F, axis=0)); n = len(d)
tile = d.reshape(n, CY, H // CY, CX, W // CX).mean(axis=(2, 4)).reshape(n, -1)
todo = d.mean(axis=(1, 2))
corte = [0] + [i for i in range(1, n) if todo[i] > 12 and todo[i] > 4 * np.median(todo[max(0, i - 8):i + 9])] + [n]
nome = [f"{'topo meio-alto meio-baixo base'.split()[r]}/{'esquerda centro direita'.split()[c]}" for r in range(CY) for c in range(CX)]
achou = []
for a, b in zip(corte, corte[1:]):
    for t in range(tile.shape[1]):
        x = tile[a + 1:b, t]; k = int(PARADO * FPS); i = 0
        while i < len(x):
            if x[i] >= 0.05: i += 1; continue
            j = i
            while j < len(x) and x[j] < 0.05: j += 1
            antes, resto = x[max(0, i - 15):i], np.delete(tile[a + 1 + i:a + 1 + j], t, 1).mean() if j > i else 0
            if j - i >= k and len(antes) >= 8 and antes.mean() > 0.6 and resto > 0.25: achou.append((a + 1 + i, a + 1 + j, nome[t]))
            i = j
print(f"{n + 1} quadros, {len(corte) - 1} planos; pedaço que parou do nada por {PARADO} s ou mais: {len(achou)}")
for a, b, t in sorted(achou): print(f"  {a / FPS:6.2f} a {b / FPS:6.2f} s (quadros {a} a {b}): {t}")
