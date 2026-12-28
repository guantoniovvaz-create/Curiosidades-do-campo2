"""Onde um ponto do mundo 3D cai na tela, em % (0,0 = canto de cima à esquerda). Serve para achar pose e câmera sem gastar quadro de teste.
Uso em Python: from onde_cai import P; P(posição da câmera, para onde olha, fov, ponto)"""
import numpy as np


def P(pos, look, fov, p, asp=9 / 16):
    pos, look, p = (np.array(a, float) for a in (pos, look, p))
    f = look - pos; f /= np.linalg.norm(f)
    r = np.cross(f, [0, 1, 0]); r /= np.linalg.norm(r)
    u = np.cross(r, f); d = p - pos; z = d @ f; k = np.tan(np.radians(fov / 2))
    return round(50 + 50 * (d @ r) / (z * k * asp)), round(50 - 50 * (d @ u) / (z * k))
