# Sons de tensão dos "Causos do Zé — conto de suspense" (kit reutilizável, 11/12/2026). Tudo sintetizado (sem
# amostra de terceiros). Use junto com audio/tpl (dsp, instruments, sfx_gen):
#   sys.path.insert(0, ".../audio/tpl"); sys.path.insert(0, ".../audio_causo"); from tension import *
# Funções devolvem mono (np.ndarray) a 48 kHz; posicione com place(buf, pan(x, p), t).
import numpy as np
from dsp import SR, TAU, ns, tt, lp, hp, bp, fades

def drone(dur, r, f0=55.0, vel=0.5, dark=600.0, beat=0.13):
    """zumbido grave que respira: serras desafinadas + quinta diminuta bem baixinha, filtradas"""
    t = tt(dur); y = np.zeros(len(t))
    for k, (m, g) in enumerate([(1.0, 1.0), (1.003, 0.8), (2.0, 0.35), (1.414, 0.18)]):
        ph = TAU * f0 * m * t + r.uniform(0, TAU); y += g * (2 * ((ph / TAU) % 1) - 1)
    y = lp(y, dark, 2) * (0.75 + 0.25 * np.sin(TAU * beat * t + r.uniform(0, TAU)))
    return fades(y * vel / 2.2, 1.5, 1.5)

def heartbeat(n, bpm, vel=0.8, accel=0.0):
    """n batidas (tum-tum); accel > 0 acelera até o fim"""
    out = []; t = 0.0
    for i in range(n):
        out.append(t); b = bpm * (1 + accel * i / max(1, n - 1)); t += 60 / b
    y = np.zeros(ns(t + 0.6))
    def thump(v, f=52):
        d = 0.22; tt_ = tt(d); return np.sin(TAU * f * tt_ * (1 - 0.35 * tt_ / d)) * np.exp(-tt_ / 0.045) * v
    for t0 in out:
        for dt, v in [(0, 1.0), (0.16, 0.7)]:
            x = thump(v * vel); i = ns(t0 + dt); y[i:i + len(x)] += x[: len(y) - i]
    return y

def stinger(r, vel=0.9, dur=2.6, root=110.0):
    """pancada de susto: cluster dissonante + impacto grave + cauda metálica"""
    t = tt(dur); y = np.zeros(len(t))
    for m in [1.0, 1.0595, 1.414, 2.0, 2.1189, 2.83]:
        y += np.sin(TAU * root * m * t + r.uniform(0, TAU)) * np.exp(-t / 0.9) / 6
    hit = np.sin(TAU * 45 * t * (1 - 0.3 * np.minimum(t, 0.3))) * np.exp(-t / 0.18)
    metal = hp(r.standard_normal(len(t)), 2500, 2) * np.exp(-t / 0.25) * 0.25
    return fades((y * 0.9 + hit + metal) * vel, 0.002, 0.4)

def riser(dur, r, vel=0.5, f0=200, f1=2400):
    """subida de tensão (ruído filtrado + tom subindo) que corta seco no fim"""
    t = tt(dur); k = t / dur
    f = f0 * (f1 / f0) ** k; tone = np.sin(TAU * np.cumsum(f) / SR) * 0.3
    nz = bp(r.standard_normal(len(t)), 600, 6000, 2) * 0.5
    return fades((tone + nz) * k ** 2 * vel, 0.05, 0.004)

def boom(vel=0.9, f=38.0, dur=1.6):
    """sub grave para crash zoom e revelação"""
    t = tt(dur); return np.sin(TAU * f * t * (1 - 0.25 * t / dur)) * np.exp(-t / 0.5) * vel

def owl(r, vel=0.5):
    """coruja: hu ... hu-hu"""
    y = np.zeros(ns(1.6))
    for t0, d in [(0, 0.38), (0.75, 0.18), (1.0, 0.42)]:
        t = tt(d); f = 380 * (1 + 0.06 * np.sin(np.pi * t / d)); x = np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 1.5
        x += 0.15 * lp(r.standard_normal(len(t)), 900, 2) * np.sin(np.pi * t / d); i = ns(t0); y[i:i + len(x)] += x * vel
    return y

def whimper(vel=0.3):
    """cachorro ganindo baixinho"""
    d = 0.7; t = tt(d); f = 900 * np.exp(-t * 0.9) * (1 + 0.04 * np.sin(TAU * 7 * t))
    return fades(np.sin(TAU * np.cumsum(f) / SR) * np.sin(np.pi * t / d) * vel, 0.02, 0.1)

def snip(r, vel=0.5, f=5200):
    """um 'tec' de tesourinha (mandíbula cortando folha)"""
    d = 0.03; t = tt(d); x = bp(r.standard_normal(len(t)), f * 0.6, min(f * 1.6, 20000), 2) * np.exp(-t / 0.004)
    x += np.sin(TAU * f * 0.8 * t) * np.exp(-t / 0.003) * 0.5
    return x * vel

def snip_bed(dur, r, rate=80.0, vel=0.25, env=None):
    """milhares de tesourinhas: estalinhos aleatórios"""
    y = np.zeros(ns(dur)); n = int(rate * dur)
    for _ in range(n):
        t0 = r.uniform(0, dur - 0.04); x = snip(r, r.uniform(0.3, 1.0) * vel, r.uniform(3500, 7500)); i = ns(t0)
        g = 1.0 if env is None else float(np.interp(t0 / dur, np.linspace(0, 1, len(env)), env))
        y[i:i + len(x)] += x * g
    return y

def rustle(dur, r, vel=0.3):
    """folhas andando no chão: chiado de folha seca com grão"""
    n = ns(dur); g = np.abs(lp(r.standard_normal(n), 12, 1)); g /= g.max() + 1e-9
    return bp(r.standard_normal(n), 1500, 7000, 2) * (0.4 + 0.6 * g) * vel

def match_strike(r, vel=0.6):
    """riscar o fósforo + chama do lampião pegando"""
    d = 0.9; t = tt(d); scratch = bp(r.standard_normal(len(t)), 1500, 8000, 2) * np.exp(-t / 0.05)
    flame = lp(r.standard_normal(len(t)), 700, 2) * np.clip((t - 0.12) / 0.15, 0, 1) * np.exp(-(t - 0.12).clip(0) / 0.5)
    return fades((scratch * 0.8 + flame * 1.2) * vel, 0.002, 0.2)

def blow_out(r, vel=0.5):
    """lampião apagando: sopro curto"""
    d = 0.45; t = tt(d); return fades(bp(r.standard_normal(len(t)), 300, 2500, 2) * np.sin(np.pi * t / d) ** 2 * vel, 0.01, 0.05)

def rumble(dur, r, vel=0.4):
    """chão trabalhando lá embaixo: rumor grave com batidinhas abafadas"""
    n = ns(dur); y = lp(r.standard_normal(n), 120, 2) * 2.5
    for _ in range(int(dur * 14)):
        t0 = r.uniform(0, dur - 0.1); d = 0.06; t = tt(d); x = np.sin(TAU * r.uniform(90, 180) * t) * np.exp(-t / 0.012); i = ns(t0); y[i:i + len(x)] += x * 0.5
    return fades(y * vel, 0.4, 0.6)

def shutter_bang(r, vel=0.8):
    """postigo de madeira batendo"""
    d = 0.5; t = tt(d); body = np.sin(TAU * 140 * t) * np.exp(-t / 0.06) + np.sin(TAU * 310 * t) * np.exp(-t / 0.03) * 0.5
    return fades((body + bp(r.standard_normal(len(t)), 200, 3000, 2) * np.exp(-t / 0.02)) * vel, 0.001, 0.1)
