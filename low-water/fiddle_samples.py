"""Build the string bank for Jasper. Python 3, scipy, numpy, soundfile and FFmpeg.

Give the root of an unmodified VSCO 2 Community Edition checkout, or a
directory containing its Solo Violin wavs (filenames are unique within that
instrument). See fiddle/NOTES.md for the exact reference and licence.
"""
from pathlib import Path
import numpy as np
import scipy.signal as sig
import soundfile as sf
import subprocess
import sys

folder=Path(__file__).parent / 'fiddle'
folder.mkdir(exist_ok=True)
raw={p.name:p for p in Path(sys.argv[1]).rglob('LLVln*.wav')}
rate=44100


def encode(name,x):
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(rate),'-ac','1','-i','-',
                    '-c:a','libmp3lame','-b:a','112k','-map_metadata','-1',
                    str(folder / ('vs'+name+'.mp3'))],input=x.astype('<f4').tobytes(),check=True)


def note(name,key,take,length):
    data,sr=sf.read(raw['LLVln_'+take+'.wav'],always_2d=True)
    assert sr==rate
    x=sig.sosfilt(sig.butter(2,[94,11200],'bandpass',fs=sr,output='sos'),data.mean(axis=1))
    # Keep the stick coming on to the string. Lose the long waits before
    # several softer sustains. One recorded spiccato set labels C4 as C3.
    def power(x):
        return np.mean(x[:len(x)//147*147].reshape(-1,147)**2,axis=1)**.5
    env=power(x[:sr*2])
    start=max(0,np.argmax(env>env.max()*.052)-2)*147
    x=x[start:start+int(length*sr)]
    env=power(x)
    # Find the pitch at the end of the initial scoop, to remove occasional
    # 20 cent deviations while preserving the player and vibrato.
    a=x[round(.047*sr):round((.154 if name=='P' else .232)*sr)]
    freq=440*2**((key-69)/12)
    spectrum=np.abs(np.fft.rfft(a*np.hanning(len(a)),sr))
    tests=np.arange(-38,38,.25)
    hz=freq*2**(tests/1200)
    score=sum(np.interp(hz*n,np.arange(len(spectrum)),spectrum)**.76/n**.37 for n in range(1,9))
    cents=tests[np.argmax(score)]
    if abs(cents)>32:print(take, 'check tuning',cents)
    # Transpose the take once. WebAudio can then play its different neighbours.
    x=sig.resample(x,round(len(x)*2**(np.clip(cents,-26,26)/1200)))
    x[-4200:]*=np.cos(np.linspace(0,np.pi/2,4200))**2
    scale=min(.869/max(abs(x)),.158/np.percentile(env[:98],89))
    encode(name+str(key),x*scale)


for key,tone in [(55,'G3'),(60,'C4'),(64,'E4'),(67,'G4'),(69,'A4'),(72,'C5'),(76,'E5'),(79,'G5'),(81,'A5')]:
    for tag,dynamic in [('F','f'),('L','p')]:
        note(tag,key,'ArcoVib_'+tone+'_'+dynamic,2.463)
    short=tone[0]+str(int(tone[1])-1)
    for tag,velocity in [('S',1),('T',2)]:
        note(tag,key,'spic_'+short+'_v'+str(velocity)+'_rr1',.791)
    if key in (55,64,69,76):note('P',key,'Pizz_'+tone+'_f_RR1',1.33)


# The table planks, the thin base and rim of the cup and the floor under
# Jasper's heel ring for different lengths of time after impact.
gen=np.random.default_rng(3301)
for i in range(4):
    for name,f,span,modes,impulse in [
            ('Tap',166+i*1.2,.345,[(1,.91,48),(1.63,1.17,61),(2.97,.72,82),(4.6,.56,111),(7.37,.5,148)],1843),
            ('Tin',873+i*.7,.517,[(.391,.51,88),(1,.57,18),(1.023,.39,15),(1.91,.64,25),(2.68,.45,42),(4.8,.32,59)],5230),
            ('Step',104+i*2,.424,[(1,.748,34),(1.39,.511,45),(2.35,.53,58),(3.8,.52,76),(7.61,.6,103)],834)]:
        t=np.arange(round(rate*span))/rate
        x=np.zeros_like(t)
        for n,amount,decay in modes:
            u=n*f*(1+gen.normal()*0.003)
            x+=np.sin(2*np.pi*(t-.0005*(np.exp(-41*t)-1))*u)*np.exp(-decay*t)*amount*gen.uniform(.79,1.19)
        dust=sig.sosfilt(sig.butter(2,[61,impulse],'bandpass',fs=rate,output='sos'),gen.normal(size=len(t)))
        x+=dust*(4.7*np.exp(-221*t)+1.31*np.exp(-62*t))
        x*=np.minimum(1,t*1470)
        encode(name+str(i),x/max(abs(x))*.863)
