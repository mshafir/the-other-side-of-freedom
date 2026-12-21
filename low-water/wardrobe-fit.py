"""Fit four dye masks to the existing cast, without duplicating a texture.

Run from low-water with Python 3, numpy, scipy and Pillow. Only the base
colours at mesh vertices are sampled. UV seams are welded for the cloth pass
only, so the glove, string or face at the edge of a chart doesn't get missed.
The byte packed into attire/ is two bits for each cloth layer. The source
models and their diffuse, normal and roughness maps are never modified.
"""
import sys
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image
import numpy as np
from scipy.ndimage import map_coordinates
from scipy.sparse import coo_matrix, diags
import json
import hashlib

MENS = 'walker hand farmer carpenter cooper smith gideon caleb will rider clerk miller micah'
WOMENS = 'seam inn market laundry shepherd judith maggie kitty dyer'
NAMES = (MENS+' '+WOMENS).split()


def mark(n, pos, tex):
    # A first division in the bind pose. Values in thousandths of the
    # model's height. Keep distinct cuts even on two similar costumes.
    x, h, z = pos.T * 1000
    r, g, b = tex.T
    y = (r + g*2 + b) / 4
    q = abs(z)
    band = np.zeros(h.shape, np.int8)
    flesh = (r > 1.34*g) & (g > 1.14*b)
    front = x > 0
    if n == 'walker':
        band[(h > 225) & (h < 604) & (b > r)] = 2
        band[(h > 567) & (h < 865) & (b > .67*r) & (b < 1.13*r)] = 1
    if n == 'hand':
        band[(h > 191) & (h < 587) & (q < 122) & (b > r*.694)] = 2
        band[(h > 552) & (h < 831) & (r < 1.36*g)] = 1
        band[(h > 667) & (h < 862) & (r > 1.78*g) & (r > 1.98*b)] = 3
    if n == 'farmer':
        band[(h > 202) & (h < 592) & (q < 113)] = 2
        band[(h > 482) & (h < 852) & (b > r)] = 1
        band[(h > 901) & (r > 90) & (g > .74*r)] = 4
    if n == 'carpenter':
        band[(h > 194) & (h < 602) & (q < 115)] = 2
        band[(h > 311) & (h < 602) & (x > -5) & ((h < 421) | (q < 118))] = 3
        band[(h > 522) & (h < 851) & (q < 119) & (g > r*.841) & (g > b*1.24) & (y < 131)] = 1
    if n == 'cooper':
        band[(h > 162) & (h < 577) & (q < 112)] = 2
        band[(h > 542) & (h < 872) & (g > 1.07*b) & (g > r*1.006)] = 1
        leather = (r > 1.12*g) & (g > b*1.22) & (q < 131)
        band[(h > 282) & (h < 856) & leather & (front | (h > 489))] = 3
        band[(h > 292) & (h < 551) & (x > -6) & ((q < 126) | (h < 411))] = 3
    if n == 'smith':
        band[(h > 198) & (h < 509) & (q < 108)] = 2
        band[(h > 556) & (h < 873) & (y > 87) & (r < g*1.19)] = 1
        band[(h > 339) & (h < 792) & front & (r < g*1.32) & (y < 129) & (q < 122)] = 3
    if n == 'gideon':
        band[(h > 217) & (h < 581) & (q < 114)] = 2
        band[(h > 508) & (h < 844) & (q < 126) & (b > r)] = 1
        band[(h > 689) & (h < 855) & (r > 2*g)] = 3
        band[(h > 897) & (r > 1.75*g)] = 4
    if n == 'caleb':
        band[(h > 223) & (h < 592) & (q < 117)] = 2
        band[(h > 533) & (h < 857) & (g >= r) & (b < g*.923)] = 1
    if n == 'will':
        band[(h > 237) & (h < 583) & (q < 109)] = 2
        band[(h > 464) & (h < 842) & (r > 1.36*g) & ((r > b*1.33) | (h > 591)) & (q < 128)] = 1
    if n == 'rider':
        band[(h > 174) & (h < 586) & (q < 111)] = 2
        band[(h > 516) & (h < 831) & (r > g*1.1) & (g > b*1.44) & (q < 121)] = 1
        band[h > 919] = 4
    if n == 'clerk':
        band[(h > 232) & (h < 554) & (q < 109)] = 2
        coat = (g > 1.14*b) & (r > 1.18*g) & (y < 140)
        band[(h > 309) & (h < 863) & ((b > g*.535) | (x < 12) |
             (q > 96) | (h > 495)) & coat] = 1
        band[(h > 506) & (h < 824) & front & (q < 64) & (y > 87) & (r < 1.23*g)] = 3
        band[(h > 512) & (h < 608) & (q > 56) & (r > 1.38*g) & (x > 71)] = 0
    if n == 'miller':
        band[(h > 87) & (h < 524) & (q < 118)] = 2
        shirt = (y > 92) & (g > r*.84) & (b > g*.732) & front & (q < 77)
        band[(h > 392) & (h < 838) & ((h > 521) | (x < 8) | (q > 84)) & (~shirt)] = 1
        band[(h < 514) & (q > 122) & flesh] = 0
        band[h > 922] = 4
    if n == 'micah':
        band[(h > 142) & (h < 342) & (q < 122)] = 2
        band[(h > 243) & (h < 592) & (q < 122) & (y < 94) & (r < g*1.37)] = 3
        band[(h > 509) & (h < 827) & (q < 106) & (y < 113) & (r > g*1.109)] = 1
        band[h > 919] = 4
    if n in WOMENS.split():
        # Waist, petticoat hem, apron hem and depth of sleeves.
        waist, hem, apron, sleeve = {
            'seam': (644, 81, 233, 561), 'inn': (628, 134, 224, 581),
            'market': (529, 119, 211, 544), 'laundry': (597, 99, 212, 525),
            'shepherd': (634, 98, 216, 531), 'judith': (631, 93, 179, 571),
            'maggie': (649, 97, 224, 556), 'kitty': (618, 121, 218, 469),
            'dyer': (641, 103, 192, 624)
        }[n]
        band[(h > hem) & (h < waist + 11)] = 2
        band[front & (h > apron) & (h < waist + 9) & (q < 143)] = 3
        top = (h > sleeve-15) & (h < 851)
        back = ~front & (h < waist+11)
        if n in ('seam', 'judith', 'kitty'):
            band[top & (b > 1.12*r)] = 1
            band[top & (g > 1.285*b) & (y > 142)] = 4
        if n == 'inn':
            band[top & (r > g*1.427) & (b > .83*g)] = 1
        if n == 'laundry':
            band[top & (g >= r*.964) & (g > b*1.06)] = 1
        if n == 'maggie':
            band[top & (b > r*.837) & (r < 1.181*g) & (y > 58) & (y < 203) & ((h > 636) | (q > 88))] = 1
        if n == 'shepherd':
            band[top & (g >= r) & (b > r*.796)] = 1
        if n == 'market':
            band[top & (r > 1.97*g) & (g < 1.445*b)] = 1
            basket = (h > 528) & (h < 728) & (x > 41)
            band[basket] = 0
            band[(h > 436) & (h < 581) & (z > 108)] = 0
        if n == 'dyer':
            band[top & (y > 92) & (b > r*.683)] = 1
        if n in ('market', 'seam', 'laundry', 'inn', 'dyer'):
            # Folded arms, hands on hips or holding the basket.
            low = {'inn':482,'seam':486,'laundry':479,'market':522,'dyer':555}[n]
            band[(h > low) & (h < 682) & (x > 54) & (r > g*1.356) & (g > b*1.08) & (band != 1)] = 0
        else:
            band[(h > 362) & (h < sleeve+20) & (q > 111) & (r > g*1.303) & (band != 1)] = 0
        if n in ('judith','kitty','dyer'):
            band[h > (945 if n=='dyer' else 949)] = 4
    if n == 'carpenter':
        band[(h < 443) & (q > 122) & (r > 1.17*g)] = 0
    if n == 'smith':
        band[front & (h > 342) & (h < 594) & (q < 132)] = 3
    if n == 'clerk':
        band[front & (h > 237) & (h < 518) & (q < 94)] = 2
    if n in ('market','seam','laundry','inn','dyer'):
        band[(h > waist-37) & (q > 138) & (band == 2)] = 0
        band[(h < waist + 7) & (h > waist-52) & front & (q < 63) & (band == 3) & flesh] = 0
    if n == 'maggie':
        band[(h > 501) & (q > 128) & (band != 1)] = 0
        band[(h > 224) & (h < 654) & (x > 0) & (q < 112)] = 3
    if n == 'dyer':
        band[(h > 562) & (q > 108) & (band != 1)] = 0
    if n == 'market':
        band[top & (r > 1.93*g) & (g < 1.33*b) & (h < 843) & (x < 93)] = 1
    if n == 'hand':
        band[(h < 569) & (q > 121) & (g < .673*r)] = 0
    return band

def process(folder, n):
    p = folder / n
    pos = np.fromfile(p.with_suffix('.point'), '<f').reshape(-1,3)
    uv = np.fromfile(p.with_suffix('.uv'), '<f').reshape(-1,2)
    tri = np.fromfile(p.with_suffix('.tri'), '<u2').reshape(-1,3)
    tex = np.asarray(Image.open(p.with_suffix('.jpeg')).convert('RGB'), np.float32)
    coords = uv.T[::-1]*np.array(tex.shape[:2])[:,None]-.5
    rgb = np.stack([map_coordinates(q,coords,order=1,mode='wrap') for q in np.moveaxis(tex,-1,0)],axis=-1)
    labels = mark(n, pos, rgb)
    # Diffuse edges less across a cuff, seam or jump in hue than within
    # fabric. Weld common vertices here, leave the render topology alone.
    _, join = np.unique(pos,axis=0,return_inverse=True)
    join = join.ravel()
    a, b = tri.ravel(), tri[:,[1,2,0]].ravel()
    log = np.log(rgb + 13)
    hue = log - log.mean(axis=1,keepdims=True)
    value = log.mean(1)
    contrast = np.linalg.norm(hue[a]-hue[b],axis=1)*4.1 + abs(value[a]-value[b])*.94
    weight = (.053+np.exp(-contrast**2))/(.67+np.linalg.norm(pos[a]-pos[b],axis=1)*81)
    edge = coo_matrix((weight,(join[a],join[b]))).tocsr()
    edge = edge + edge.T
    walks = diags(1.0/np.maximum(1.e-9,edge.sum(1).A1)) @ edge
    seeds = np.eye(5)[labels]
    seed = np.stack([np.bincount(join,weights=u) for u in seeds.T],axis=-1)
    seed /= seed.sum(axis=1,keepdims=True)
    fit = seed
    for _ in range(6):
        fit = .281*seed + .719*(walks@fit)
    fit **= 3.4
    fit /= np.maximum(1e-9,fit.sum(axis=1,keepdims=True))
    # Keep total opacity at or under one, including at a junction.
    fit = fit[join]
    levels = np.floor(3*fit)
    for _ in range(3):
        ids = np.flatnonzero(levels.sum(1)<3)
        best = (3*fit[ids]-levels[ids]).argmax(1)
        levels[ids,best] += 1
    bits = levels[:,1:] @ np.array([1,4,16,64])
    payload = bits.astype('uint8').tobytes()
    assert len(payload)==len(pos)
    # Use comparable brightness for a new coat regardless of whether
    # we're redyeing a white shirt or a dark blue wool waistcoat.
    y = ((np.maximum(0,rgb)/255+.055)/1.055)**2.4 @ np.array([.29,.57,.14])
    light = [round(np.quantile(y[bits==plane],.65),5) if (bits==plane).any() else 1 for plane in [3,12,48,192]]
    return payload, light


def tailor(args):
    target = Path('attire')
    target.mkdir(exist_ok=True)
    manifest = target/'figures.json'
    checks = json.loads(manifest.read_text()) if manifest.exists() else {}
    with TemporaryDirectory() as work:
        subprocess.run(['node','wardrobe-mesh.mjs',work,*args],check=True)
        for name in args:
            payload, light = process(Path(work),name)
            (target/(name+'.tailor')).write_bytes(payload)
            checks[name] = {'source':hashlib.sha256(Path('cast/'+name+'.glb').read_bytes()).hexdigest(), 'luma':light}
    (target/'figures.json').write_text(json.dumps(checks,indent=2)+'\n')


if __name__=='__main__':
    tailor(sys.argv[1:] or NAMES)

