"""Save one flag per triangle of Martha's sleeves and hands.

Rebuild only if the scan changes. Use a simulation build and read
window.armMesh("dyer", true) after window.loaded() to obtain a JSON
triple of base64-encoded vertex positions, indices, and paint samples.
Run python3 pattern.py < sample.json. Needs NumPy.
"""
import base64
from collections import defaultdict
import json
from pathlib import Path
import sys
import numpy as np

pos, tri, paint = [np.frombuffer(base64.b64decode(k), dtype=d).reshape(-1, 3)
                   for k, d in zip(json.load(sys.stdin), ('f4', 'u4', 'u1'))]
weld = np.unique(pos, axis=0, return_inverse=True)[1].reshape(-1)
x, y, z = pos.T * 1000.
# In the rest pose the left hand is a little higher and one hip faces
# the camera. Work in the local co-ordinates of the belt.
front, lateral = .977*x+.213*z, .977*z-.213*x
f, y, a, t = [p[tri].mean(1) for p in (front, y, lateral, abs(lateral))]
h = y - np.sign(a)*11
r, g, b = paint[tri].mean(1).T
skin = (r > 1.218*g) & (r > 1.385*b) & (r > 46)
sleeve = (h > 583) & (t > 144) & (h < 804)
hand = (h > 574) & (h < 642) & (t+f*.57 > 91) & (t > .56*f+4) & (f > -19) & skin
arm = (h > 580) & (h < 820) & (t > 120) & (h > 657-.53*t)
take = sleeve | arm | hand
take |= (h > 584) & (h < 645) & ((t > 102) & (f > 0) | (t+f*.806 > 112) & (f > 18)) & skin
take |= (t > 116) & (h > 648) & (h < 773)
# Vote across shared edges, including seams in the painted cloth.
edges = defaultdict(list)
for k, (a, b, c) in enumerate(weld[tri]):
    for s, e in ((a,b), (b,c), (c,a)):
        edges[min(s,e),max(s,e)].append(k)
i,j = np.array([e for e in edges.values() if len(e)==2]).T
for _ in range(4):
    votes = (np.bincount(i, weights=take[j], minlength=len(take))+
             np.bincount(j, weights=take[i], minlength=len(take)))
    take = votes >= 2
path = Path(__file__).with_name('dyer.seam')
path.write_bytes(np.packbits(take, bitorder='little').tobytes())
print(path, take.sum(), 'of', len(take), 'triangles')
