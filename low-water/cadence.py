"""Original fife air and rope drum. Render isolated phrases for in-game positioning.

Run from low-water with numpy/scipy and ffmpeg. The table in cadence.js controls
when each phrase begins, so players can lose the musicians around the corner.
"""
import subprocess
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
from numpy import pi, exp, sin

rate = 44100
rng = np.random.default_rng(1727)
def out(name, a):
    peak = max(abs(a))
    a = np.tanh(a*1.79/peak)*.882
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
                    '-codec:a','libmp3lame','-q:a','3',str(Path('soundscape',name+'.mp3'))],
                   input=a.astype('f').tobytes(),check=True)
    return a
def noise(t,lo,hi):
    x = sosfilt(butter(2,[lo,hi],'bandpass',fs=rate,output='sos'),rng.standard_normal(len(t)))
    return x/x.std()
def drum(key):
    t = np.arange(int(.486*rate))/rate
    low = 127.+5.5*key
    body = 0
    # Several radial and angular modes of a flexible head. The sharpest
    # transient comes from the snare, with a second, quieter rattle after it.
    for ratio, rms, decay in [(1,.73,.115),(1.573,.517,.088),(2.117,.45,.074),
        (2.287,.336,.063),(2.638,.306,.055),(2.942,.264,.045),(3.419,.326,.074),
        (3.726,.21,.079),(4.21,.186,.05),(4.814,.127,.052),(5.7,.143,.037),(6.3,.126,.047)]:
        phase = 2*pi*ratio*low*(t+.00071*(1-exp(-t*84.)))
        body += sin(phase+rng.uniform(-.6,.6))*rms*exp(-t/decay)
    shell = noise(t,904,1650)*.246
    gut = noise(t,1980,7660)*.376+noise(t,536,6200)*.27
    a = body+gut*(.57+.35*sin(low*2*pi*t+.31)+abs(body)*.94)*exp(-t/.085)
    a += shell*(1+.9*exp(-((t-.057)/.016)**2))*exp(-t/.046)
    a += (noise(t,1800,9220)*.502+1.39*sin(t*6821))*exp(-405*t)
    return a*(1-exp(-t*7372))
def fife(tune):
    # One bar per breath. A finger lifting early anticipates some attacks.
    a = np.zeros(int(3.23*rate))
    cursor = .023
    for note,length in tune:
        dur = length*.2
        if note:
            span = dur-.026 if length>2 else dur-.011
            t = np.arange(round(span*rate))/rate
            p = 11.6*sin(t*6.81*pi)+6*sin(1+t*12.3*pi)+rng.uniform(-8.,6.)
            p += rng.uniform(-45,-14)*exp(-t/.021)-36*exp((t-span)/.016)
            f = 438*2**((note-69+p*.01)/12)
            phase = np.cumsum(f)*(2*pi/rate)
            air = noise(t,3212,11644)*.027+noise(t,661,4355)*.023
            color = noise(t,1100,3000)*min(.38,13/len(t)**.5)
            env = (1-exp(-t/.009))*(1-exp((t-span)/.017))
            flute = sin(phase)+.097*sin(phase*2+1.35)+.194*sin(phase*3+.542)+.03*sin(phase*4+.94)
            a0 = flute*(1+.075*sin(.9+t*18.86)+color)+air*(1+2.47*exp(-t/.041))
            i = round(cursor*rate)
            a[i:i+len(t)] += a0*env*rng.uniform(.74,1.06)
        cursor += dur
    return a
if __name__ == '__main__':
    for k in range(3):
        out('parade'+str(k),drum(k))
    tunes=[
        [(82,3),(86,1),(89,3),(86,1),(84,2),(82,2),(81,2),(77,2)],
        [(79,2),(82,2),(84,1),(86,1),(84,2),(82,6),(0,1),(77,1)],
        [(82,2),(82,1),(84,1),(86,3),(89,1),(91,2),(89,2),(86,2),(82,2)],
        [(84,3),(82,1),(81,2),(79,2),(77,5),(0,3)],
        [(89,2),(89,2),(91,3),(89,1),(86,3),(84,1),(82,2),(84,2)],
        [(86,3),(87,1),(89,1),(87,1),(86,2),(84,6),(0,2)],
        [(82,2),(86,1),(87,1),(89,2),(91,2),(89,2),(86,2),(82,2),(77,2)],
        [(79,2),(82,2),(84,1),(86,1),(84,2),(82,5),(0,3)]]
    for k,t in enumerate(tunes):
        assert sum(q for _,q in t)==16
        out('whistleAir'+str(k),fife(t))
