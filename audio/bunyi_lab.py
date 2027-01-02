#!/usr/bin/env python3
"""Bunyi alat Lab Kila, dihitung dengan numpy. Tidak memakai rekaman atau kredit suara.
python3 audio/bunyi_lab.py   menulis web/assets/voices/sfx-<nama>.mp3"""
import subprocess, sys
from pathlib import Path
import numpy as np

R = 44100
acak = np.random.default_rng(7)
tujuan = Path(__file__).resolve().parents[1] / 'web/assets/voices'


def t(d): return np.arange(int(R * d)) / R
def derau(d): return acak.standard_normal(int(R * d))


def saring(x, rendah=20, tinggi=18000, curam=2.0):
    """Saringan halus di ranah frekuensi, jadi ujung-ujungnya menyambung untuk bunyi berulang."""
    f = np.fft.rfftfreq(len(x), 1 / R)
    g = 1 / (1 + (rendah / np.maximum(f, 1e-3)) ** (2 * curam)) / (1 + (f / tinggi) ** (2 * curam))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


def norma(x, puncak=.8): return x / np.max(np.abs(x)) * puncak
def gelombang(d, n, acakan=6):
    """Naik turun pelan yang berulang tepat sepanjang d."""
    w = t(d); s = np.zeros_like(w)
    for k in range(1, acakan): s += np.sin(2 * np.pi * (k * n * w / d + acak.random())) / k
    return s / np.max(np.abs(s))


def didih():
    d = 2.4; s = np.zeros(int(R * d))
    for _ in range(150):
        l = .03 + .05 * acak.random(); w = t(l); f = 190 + 620 * acak.random() ** 2
        b = np.sin(2 * np.pi * (f * w + f * 5 * w * w)) * np.exp(-w / l * 5) * (1 - np.exp(-w * 900)) * (.25 + acak.random())
        i = acak.integers(len(s)); s[(i + np.arange(len(b))) % len(s)] += b
    return norma(s + .22 * norma(saring(derau(d), 120, 900)), .7)


def letusan():
    d = 3; w = t(d)
    dentum = np.sin(2 * np.pi * (62 * w - 14 * w * w * .5)) * np.exp(-w * 2.6)
    gemuruh = norma(saring(derau(d), 30, 260)) * np.exp(-w * 1.1) * (1 - np.exp(-w * 26))
    semburan = norma(saring(derau(d), 400, 3600)) * np.exp(-w * 2.2) * (1 - np.exp(-w * 40))
    return norma(np.tanh(1.5 * (dentum + gemuruh + .35 * semburan)), .85)


def guntur():
    d = 3.6; w = t(d)
    amp = sum(a * np.exp(-np.maximum(0, w - m) * l) * (w > m) * (1 - np.exp(-np.maximum(0, w - m) * 60)) for m, a, l in [(0, 1, 4.5), (.22, .8, 3), (.7, .6, 2), (1.3, .42, 1.6)])
    retak = norma(saring(derau(d), 250, 2600)) * np.exp(-w * 9)
    return norma(np.tanh(1.7 * (norma(saring(derau(d), 28, 210)) * amp + .6 * retak)) * np.minimum(1, (d - w) * 2), .85)


def zap():
    d = .42; w = t(d)
    dengung = np.sign(np.sin(2 * np.pi * 118 * w + 3 * np.sin(2 * np.pi * 31 * w)))
    pecah = np.repeat(acak.random(len(w) // 90 + 1) > .45, 90)[:len(w)]
    return norma(saring((dengung * .5 + derau(d) * .5) * pecah, 600, 8000) * np.exp(-w * 7), .6)


def jantung():
    d = .46; w = t(d)
    def deg(m, f, a): x = np.maximum(0, w - m); return a * np.sin(2 * np.pi * f * x * (1 - .5 * x)) * np.exp(-x * 24) * (1 - np.exp(-x * 220))
    return norma(deg(0, 58, 1) + deg(.2, 78, .62) + .1 * deg(0, 150, 1), .85)


def angin():
    d = 4; return norma(saring(derau(d), 180, 950) * (.62 + .38 * gelombang(d, 1)), .6)


def desis():
    d = 2; return norma(saring(derau(d), 2200, 9000) * (.85 + .15 * gelombang(d, 2)), .42)


def alir():
    d = 3; s = norma(saring(derau(d), 260, 2100)) * (.7 + .3 * gelombang(d, 2))
    for _ in range(70):
        l = .05; w = t(l); f = 500 + 900 * acak.random(); b = .3 * np.sin(2 * np.pi * (f * w + f * 3 * w * w)) * np.exp(-w * 70)
        i = acak.integers(len(s)); s[(i + np.arange(len(b))) % len(s)] += b * acak.random()
    return norma(s, .6)


def dengung():
    d = 2; w = t(d); return norma(sum(a * np.sin(2 * np.pi * f * w) for f, a in [(100, 1), (200, .5), (300, .28), (400, .12)]) * (1 + .12 * np.sin(2 * np.pi * 4 * w)), .45)


def pompa():
    d = .5; w = t(d); naik = np.minimum(1, w / .06) * np.minimum(1, np.maximum(0, .34 - w) / .1)
    return norma(norma(saring(derau(d), 500, 3200)) * naik * (.5 + w) + .4 * np.sin(2 * np.pi * 120 * w) * np.exp(-np.abs(w - .36) * 60), .6)


def tulis(nama, x):
    ulang = nama in {'didih', 'angin', 'desis', 'alir', 'dengung'}
    if not ulang: x = x * np.minimum(1, t(len(x) / R) * 400)[:len(x)] * np.minimum(1, (len(x) - np.arange(len(x))) / (R * .03))
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(R), '-ac', '1', '-i', '-', '-b:a', '56k', str(tujuan / f'sfx-{nama}.mp3')], input=(x * 32767).astype('<i2').tobytes())
    sys.exit(p.returncode) if p.returncode else print(nama, round(len(x) / R, 2), 'detik')


for f in (didih, letusan, guntur, zap, jantung, angin, desis, alir, dengung, pompa): tulis(f.__name__, f())
