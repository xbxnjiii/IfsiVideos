#!/usr/bin/env python3
"""Coupe le souffle / la respiration dans les blancs d'une partie de la voix (accroche par défaut).

usage : python3 scripts/voice/gate_intro.py <épisode> [partie=intro]
Dans public/voix/<épisode>/voix.wav, les passages sous -29 dB de plus de 120 ms (fenêtres de 20 ms) de la partie sont
mis au silence, en gardant 100 ms autour des mots et des rampes de 15 ms (demandé n° 81 : « pas de bruit de fond »).
"""
import json, sys
import numpy as np
import soundfile as sf

ep = sys.argv[1]
part = sys.argv[2] if len(sys.argv) > 2 else 'intro'
sec = next(s for s in json.load(open(f'src/videos/{ep}/voice.json'))['sections'] if s['id'] == part)
p = f'public/voix/{ep}/voix.wav'
info = sf.info(p)
x, sr = sf.read(p)
mono = x.mean(1) if x.ndim > 1 else x
a, b = int(sec['start'] * sr), int(sec['end'] * sr)
w = int(0.02 * sr)
n = (b - a) // w
db = np.array([20 * np.log10(np.sqrt(np.mean(mono[a + i * w:a + (i + 1) * w] ** 2)) + 1e-9) for i in range(n)])
keep = db > -29
k2 = keep.copy()
for i in np.where(keep)[0]:
    k2[max(0, i - 5):i + 6] = True
g = np.ones(n)
i = 0
while i < n:
    if not k2[i]:
        j = i
        while j < n and not k2[j]:
            j += 1
        if j - i >= 6:
            g[i:j] = 0
        i = j
    else:
        i += 1
gain = np.ones(len(mono))
seg = np.repeat(g, w)
r = int(0.015 * sr)
seg = np.convolve(seg, np.ones(r) / r, mode='same')
gain[a:a + len(seg)] = seg
y = x * (gain[:, None] if x.ndim > 1 else gain)
sf.write(p, y, sr, subtype=info.subtype)
cuts = [f'{sec["start"] + i * 0.02:.2f}' for i in np.where(np.diff(np.concatenate([[1], g])) < 0)[0]]
print(f'{ep} / {part} : blancs coupés à', ' '.join(cuts) or 'aucun')
