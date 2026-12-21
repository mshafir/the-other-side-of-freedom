"""Two quiet, asynchronous layers of distant trade for the market.

Rebuild after the local pickups in voices-under-canvas.txt, with numpy, scipy
and ffmpeg. Use the same actors as the conversations you can approach. No
outside crowd samples, recognizable orders, traffic or modern cash registers.
"""
from pathlib import Path
import random
import subprocess
import numpy as np
from scipy.signal import butter, sosfilt

folder = Path(__file__).resolve().parent
rate = 24000
rng = random.Random(34187)
files = {}
for row in (folder / 'dialogue/voices-under-canvas.txt').read_text().splitlines():
    if not row or row.startswith('#'):
        continue
    key, role, _ = row.split('|')
    source = folder / 'pickups' / (key + '.mp3')
    out = subprocess.check_output(['ffmpeg', '-loglevel', 'error', '-i', str(source),
                                  '-f', 'f32le', '-ac', '1', '-ar', str(rate), '-'])
    data = np.frombuffer(out, np.float32)
    voiced = np.flatnonzero(abs(data) > .05)
    files.setdefault(role, []).append(data[voiced[0]:voiced[-1] + 1])


def layer(name, length, roles):
    n = round(length * rate)
    raw = np.zeros(n)
    for role in roles:
        at = rng.randrange(rate)
        actor = np.zeros_like(raw)
        while at < n:
            voice = rng.choice(files[role])
            duration = min(len(voice), rng.randint(7600, 30700))
            i = rng.randrange(len(voice) - duration + 1)
            word = voice[i:i + duration].copy()
            ramp = min(duration // 2, 2731)
            env = np.sin(np.linspace(0, .5*np.pi, ramp)) ** 2
            word[:ramp] *= env
            word[-ramp:] *= env[::-1]
            count = np.arange(duration)
            actor[(count+at) % n] += word * rng.uniform(.414, .928)
            at += duration + rng.randint(2407, 34931)
        filt = butter(2, [rng.uniform(163, 281), rng.uniform(934, 2377)], btype='bandpass',
                      fs=rate, output='sos')
        raw += sosfilt(filt, np.tile(actor, 2))[n:]
    mix = raw.copy()
    for dt, vol in [(.0321, .178), (.0511, .121), (.0749, -.086), (.097, -.054)]:
        mix += np.roll(raw, round(dt*rate))*vol
    mix = np.tanh(mix * (.105/np.sqrt(np.mean(mix**2))))
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate),
                    '-ac', '1', '-i', '-', '-b:a', '48k', str(folder / 'soundscape' / (name+'.mp3'))],
                   input=mix.astype('f').tobytes(), check=True)


layer('breadYard', 24.591, ['breadstall', 'marketfish', 'beth', 'hal', 'giles', 'price'])
layer('candleYard', 28.867, ['roots', 'chandler', 'fruit', 'hannah', 'fenn', 'perry', 'abby'])
