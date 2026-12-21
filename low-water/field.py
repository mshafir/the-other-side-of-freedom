"""Re-cut the chapter's CC0 location sound library. These are not voice lines.

Requires numpy, ffmpeg and a directory of original Freesound high quality
previews named by numeric ID, e.g. 532301.mp3. See soundscape/sources.json.
Only edited excerpts ship.  No network or credentials are required at runtime.
"""
import json
from pathlib import Path
import subprocess
import sys
import numpy as np

original = Path(sys.argv[1])
folder = Path(__file__).resolve().parent / 'soundscape'
folder.mkdir(exist_ok=True)
index = folder / 'sources.json'
archive = json.loads(index.read_text()) if index.exists() else {}
sources = {}
used = set()
sr = 32000
ffmpeg = ['ffmpeg', '-hide_banner', '-loglevel', 'error', '-nostdin', '-y']


def stem(name, uid, start, seconds, join=0, hp=66, lp=13500, stereo=False):
    if name in used:
        raise ValueError('Duplicate field cue '+name)
    used.add(name)
    filename = original / f'{uid}.mp3'
    credit = original / f'{uid}.json'
    k = str(uid)
    if k not in sources:
        meta = json.loads(credit.read_text()) if credit.exists() else archive[k]
        assert meta['license'] == 'https://creativecommons.org/publicdomain/zero/1.0/'
        assert meta['source'].startswith('https://freesound.org/people/')
        sources[k] = {**meta, 'cues': []}
    sources[k]['cues'].append(name)
    if len(sys.argv)>2 and name not in sys.argv[2:] and (folder / f'{name}.mp3').exists():
        return
    ch = 2 if stereo else 1
    # Decode before seeking, especially helpful for truncated long previews.
    raw = subprocess.check_output(ffmpeg + [
        '-i', str(filename), '-ss', str(start), '-t', str(seconds),
        '-af', f'highpass=f={hp},lowpass=f={lp}', '-ac', str(ch),
        '-ar', str(sr), '-f', 'f32le', '-'])
    data = np.frombuffer(raw, dtype='<f4').reshape(-1, ch).copy()
    assert len(data) >= sr*(seconds-.06), (name, len(data)/sr)
    if join:
        # Equal power rotation puts a normal, continuously sampled point at
        # the exact playback seam. MP3 encoder delay is removed by WebAudio.
        n = round(join*sr)
        theta = np.linspace(0, np.pi*.5, n)[:,None]
        data[-n:] = data[-n:]*np.cos(theta) + data[:n]*np.sin(theta)
        data = data[n:]
    else:
        n = round(min(.005, seconds*.021)*sr)
        m = round(min(.155, seconds*.216)*sr)
        data[:n] *= np.linspace(0,1,n)[:,None]
        data[-m:] *= np.linspace(1,0,m)[:,None]**1.4
    # Match the active RMS of short sounds without smashing transients.
    level = np.sqrt(np.mean(data**2))
    factor = min((.088 if join else .099)/level, .879/np.max(abs(data)))
    out = folder / f'{name}.mp3'
    subprocess.run(ffmpeg + ['-f','f32le','-ac',str(ch),'-ar',str(sr),'-i','-',
        '-codec:a','libmp3lame','-b:a','112k' if stereo else '80k','-map_metadata','-1',
        str(out)], input=(data*factor).astype('<f4').tobytes(), check=True)


def cuts(name, uid, pieces, **opts):
    for i, (start,end) in enumerate(pieces):
        stem(name+str(i),uid,start,round(end-start,4),**opts)


# Independent beds use relatively prime loop lengths, played at slightly
# different speeds each time a listener reaches a new space.
stem('wind',123911,2,25.6,2.3,hp=126,stereo=True)
stem('dawn',523430,1.66,22.4,1.26,hp=460,stereo=True)
stem('crickets',532301,2,25.9,1.19,hp=287,stereo=True)
stem('chop',457956,.5,24.9,1.98,hp=97,stereo=True)
stem('river',260263,1.96,25.6,1.13,stereo=True)
stem('woodboat',265553,1,22.8,1.21,hp=73,stereo=True)
stem('race',401911,1.2,15.9,1.6,hp=73)
# Two perspectives on passing rain. One open to the sky, the other
# recorded under wood. The engine mixes them at the edge of a roof.
stem('rain',645923,.42,19.7,1.73,hp=214,lp=12610,stereo=True)
stem('shelter',584267,.631,21.5,1.614,hp=174,lp=8163,stereo=True)
stem('brook',584270,.43,13.8,1.16,hp=82)
stem('whitecap',577323,4.7,9.79,1.65,hp=268)
stem('carriage',480029,1.206,10.4,1.11,hp=98,lp=4920)
stem('flag',448975,.218,3.86,hp=193)
stem('gull',836859,.217,1.12,hp=470)
stem('robin',636070,.176,3.18,hp=870)
stem('sparrow',465889,.862,2.13,hp=1167)
stem('snort',538697,.087,1.28,hp=105)
stem('whinny',347036,1.21,2.39,hp=233)
stem('baa',692896,.255,1.45,hp=243)
stem('farDog',483698,0,1.26,hp=150)
stem('dog',277058,0,.382,hp=121)
stem('hen',197103,.04,2.51,hp=236)
stem('cluck',830091,.56,1.72,hp=322)
stem('latch',455753,.065,1.184,hp=88)
stem('shut',455753,1.61,1.648,hp=85)
stem('iron',386104,0,1.819,hp=172,lp=7900)
cuts('hoof',631829,[(9.62,9.91),(10.27,10.57),(11.24,11.56),(12.53,12.914)],hp=127)
cuts('floor',362777,[(2.107,2.525),(2.61,3.145),(4.384,4.824),(5.02,5.575),(5.693,6.22)],hp=72)
cuts('mud',454623,[(.647,1.151),(2.151,2.721),(3.017,3.57),(4.357,4.922)],hp=76)
cuts('earth',352870,[(.171,.922),(1.164,1.863),(1.98,2.67),(2.682,3.249),(6.411,7.05)],hp=135,lp=6100)
cuts('tread',342543,[(.323,.78),(.779,1.251),(1.257,1.69),(1.68,2.102)],hp=55)
cuts('splash',342932,[(.522,1.152),(1.55,2.185),(3.768,4.517),(4.789,5.59),(6.338,7)],hp=106)
cuts('oar',438846,[(6.425,7.388),(8.847,9.629),(10.101,10.916)],hp=127)

stem('fire',717579,1.4,18.82,1.37,hp=99)
stem('wings',689998,.744,1.568,hp=118)
stem('mallet',850175,.163,1.13,hp=120)
stem('thunk',850175,2.085,.388,hp=75)
stem('shellBed',771154,1.01,1.212,hp=133,lp=9400)
stem('shellRain',771154,3.29,.889,hp=92,lp=11030)
stem('shellTip',771154,6.566,.487,hp=72,lp=8900)
cuts('rattle',853538,[(2.06,2.595),(4.183,4.667),(5.178,5.79)],hp=87,lp=9530)
stem('shellSort',853538,14.342,1.888,hp=82,lp=6800)
stem('miaow',813113,0,.588,hp=138,lp=12000)
stem('catTrill',95516,.623,1.11,hp=153,lp=11300)
stem('catPurr',843098,1.723,5.931,hp=29,lp=5400)
stem('catLick',213347,.56,1.688,hp=86,lp=9700)
# The hog's short rumble carries across the road. The small noises of
# chewing should only be audible to someone who has approached her.
cuts('root',612680,[(0,.633),(.664,1.418),(2.124,3.412)],hp=67,lp=8900)
cuts('mash',620085,[(0,2.017),(2.072,3.505),(3.747,5.297)],hp=74,lp=10800)
stem('rustlePig',618483,.081,1.286,hp=99,lp=7860)
stem('pigSnort',233162,.097,.717,hp=71,lp=8640)
stem('nettle',233187,.085,.789,hp=83,lp=9710)
stem('snap',591195,.015,.394,hp=97)
stem('tear',591525,1.544,.861,hp=116,lp=11500)
stem('creak',475332,.31,.783,hp=72)
cuts('drip',265582,[(.391,.96),(.96,1.574),(1.68,2.282),(2.406,3.077),(3.207,3.923)],hp=132)

cuts('keyStep',581077,[(1.811,2.971),(5.67,6.931),(7.255,8.42),(8.532,9.478)],hp=383,lp=11117)
cuts('doorTest',277154,[(6.61,7.831),(13.761,15.459),(21.56,23.341),(26.243,28.888)],hp=132,lp=9974)

index.write_text(json.dumps(sources, ensure_ascii=False, indent=2, sort_keys=True)+'\n')
print(f'Cut {sum(len(s["cues"]) for s in sources.values())} cues from {len(sources)} recordings.')
