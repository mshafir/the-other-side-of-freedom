"""Pack selected Poly Haven CC0 models for local play.

Run with a directory of originals and a path to gltfpack, e.g.
python3 objects.py /path/to/gltf /path/to/gltfpack
The 1K scene files live in directories named after their asset IDs.
Refs and authors are in cast/objects.json. RGB maps remain sRGB.
"""
from pathlib import Path
import json
import subprocess
import sys
from tempfile import TemporaryDirectory

jobs = {
    'wicker_basket_01': ('reed', 4250),
    'wooden_bucket_02': ('bucket', 2870),
    'wooden_bowl_01': ('bowl', 1922),
    'wooden_hammer_01': ('mallet', 3840),
    'wooden_spoon': ('spoon', 1240),
    'wooden_stool_01': ('stool', 2450),
    'wooden_axe_03': ('axe', 2680),
    'food_apple_01': ('apple', 1170),
    'wicker_basket_02': ('basket', 3620),
    'spinning_wheel_01': ('wheel', 5730),
    'brass_pot_01': ('pot', 2440),
}

folder = Path(__file__).resolve().parent / 'cast'
src = Path(sys.argv[1])
report = folder / 'objects.json'
credits = json.loads(report.read_text()) if report.exists() else {}
authors = src.parent / 'props.json'
records = json.loads(authors.read_text()) if authors.exists() else {}


def pack(k, name, target):
    root = src / k
    scene = json.loads((root / f'{k}.gltf').read_text())
    count = sum(scene['accessors'][p['indices']]['count']/3
                for mesh in scene['meshes'] for p in mesh['primitives'])
    with TemporaryDirectory() as work:
        work = Path(work)
        for b in scene['buffers']:
            full = (root / b['uri']).resolve()
            (work / full.name).symlink_to(full)
            b['uri'] = full.name
        for j, t in enumerate(scene['images']):
            full = root / t['uri']
            color = '_diff_' in full.name
            sz = (512 if color else 320) if name not in ['spoon', 'apple'] else (320 if color else 192)
            ref = f'mat{j}.jpg'
            subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i',str(full),
                            '-vf', f'scale={sz}:{sz}:flags=lanczos', '-q:v','4' if color else '6',
                            '-pix_fmt','yuvj444p',str(work / ref)],check=True)
            t['uri'] = ref
        f = work/'model.gltf'
        f.write_text(json.dumps(scene))
        out = folder/(name+'.glb')
        ratio = min(1.,target/count)
        subprocess.run([sys.argv[2],'-i',str(f),'-o',str(out),'-cc','-ce','ext',
                        '-si',f'{ratio:.5f}','-sp','-sv','-se','0.008'],check=True)
        print(name, out.stat().st_size, flush=True)
    c = records.get(k, {})
    credits[name] = {'name': k, 'url': 'https://polyhaven.com/a/'+k,
                     'authors':list(c['authors']) if c else credits[name]['authors']}
    report.write_text(json.dumps(credits, sort_keys=True, indent=2, ensure_ascii=False)+'\n')


for k, job in jobs.items():
    if len(sys.argv)>3 and k not in sys.argv[3:]:
        continue
    if not (src / k / (k+'.gltf')).exists():
        print('No source for', k)
        continue
    pack(k,*job)

