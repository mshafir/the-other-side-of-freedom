"""Prepare and conform private local readings for Low Water (no web service).

Use only the original synthetic game performances in studio/ and voices/
as context, with the matching text in dialogue/. MLX Audio on Apple silicon.
Keep a second take in scratch/ until checked by ear. Use install to select
a reading e.g. python pickups.py install scratch/ivName_bc44-1.wav
"""
import argparse
import hashlib
import json
import os
from pathlib import Path
import subprocess
import sys

os.chdir(Path(__file__).resolve().parent)
model_id = 'mlx-community/Qwen3-TTS-12Hz-1.7B-Base-bf16'
store = Path('pickups')
# If a line has been rewritten, the studio reference still speaks its original words.
originals = json.loads(Path('studio-originals.json').read_text())
entries = {}
for text_file in Path('dialogue').glob('*.txt'):
    for line in text_file.read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        name, part, words = line.split('|')
        if name in entries:
            raise ValueError(f"Duplicate cue {name} while reading {text_file}")
        entries[name] = part, words

def prompt(src):
    return next(p for p in (Path(folder, src+'.mp3') for folder in ('studio', 'voices')) if p.exists())

def check(name, src):
    role = entries[name][0]
    source = entries[src][0]
    if role != source and (role, source) not in [('barlow', 'inn'), ('bess', 'alice'),
                                                    ('joel', 'turner'), ('hatty', 'laundry'),
                                                    ('drum', 'bow'), ('driver', 'teamster'),
                                                    ('banks', 'fenn'), ('below', 'scout'),
                                                    ('abel', 'passage'), ('otis', 'bow'),
                                                    ('oyster', 'orchardwife'), ('lime', 'levi'),
                                                    ('patience', 'hannah'), ('silas', 'giles'),
                                                    ('lydia', 'beth'), ('clem', 'jemima'),
                                                    ('della', 'scudder'), ('matt', 'coop'),
                                                    ('kipp', 'dealer'), ('sol', 'groom'),
                                                    ('toby', 'perry'), ('sarah', 'buyer'), ('westBoy', 'wim'),
                                                    ('peggy', 'win'), ('ralph', 'amos'),
                                                    ('adrian', 'bell'), ('davy', 'roots'),
                                                    ('jasper', 'samuel'), ('cilla', 'mercy'),
                                                    ('relief', 'yeoman'), ('philip', 'caleb'), ('phoebe', 'beth')]:
        raise ValueError('The two speakers must match.')

def readings(args):
    import numpy as np
    import soundfile as sf
    import mlx.core as mx
    from mlx_audio.tts import load
    args.dest.mkdir(parents=True, exist_ok=True)
    engine = load(model_id)
    for pair in args.spec:
        name, src = pair.split('/')
        check(name, src)
        sample, rate = sf.read(str(prompt(src)))
        assert rate == 24000
        sample = sample.astype('f')
        n = np.where(abs(sample) > .013)[0]
        sample = sample[max(0, n[0]-1820):min(len(sample), n[-1]+3260)]
        mx.random.seed(int(hashlib.sha256((pair+str(args.take)).encode()).hexdigest()[:6], 16))
        text = entries[name][1]
        result = engine.generate(text=text, ref_audio=mx.array(sample), ref_text=originals.get(src, entries[src][1]),
                                 lang_code='English', temperature=.72, top_p=.95, top_k=40,
                                 max_tokens=max(52, len(text.split())*8+38))
        out = np.concatenate([np.array(block.audio) for block in result])
        target = args.dest/f"{name}_{src}-{args.take}.wav"
        sf.write(str(target), out, int(engine.sample_rate), subtype='PCM_16')
        print(target, flush=True)

def install(args):
    store.mkdir(exist_ok=True)
    index = store/'takes.json'
    records = json.loads(index.read_text()) if index.exists() else {}
    for name in args.files:
        key, ref = name.stem.split('_')
        src, take = ref.rsplit('-', 1)
        check(key, src)
        meta = dict(context=src, take=int(take), contextFolder=prompt(src).parent.name,
                    model=model_id, text=entries[key][1])
        scratch = store/(key+'.new.mp3')
        subprocess.run(['ffmpeg','-nostdin','-hide_banner','-loglevel','error','-y',
                        '-i',str(name),'-af','highpass=f=55,loudnorm=I=-18.5:TP=-2:LRA=9',
                        '-ac','1','-ar','24000','-b:a','72k',str(scratch)],check=True)
        scratch.replace(store/(key+'.mp3'))
        records[key] = meta
    index.write_text(json.dumps(records,indent=2,sort_keys=True)+'\n')

if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    actions=cli.add_subparsers(required=True)
    read=actions.add_parser('read')
    read.add_argument('spec', nargs='+', help='take/context')
    read.add_argument('--dest', type=Path, default=Path('scratch'))
    read.add_argument('--take', type=int, default=1)
    read.set_defaults(run=readings)
    use=actions.add_parser('install')
    use.add_argument('files',nargs='+', type=Path)
    use.set_defaults(run=install)
    args=cli.parse_args()
    args.run(args)
