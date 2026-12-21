"""Listening queue for Low Water's original, synthetic game performances.

Run locally in the same environment as pickups.py. Check for timbre changes
between an actor's longer takes and the short pick-ups in a conversation.
Print candidates for a listening pass. A change in register alone does
not mean a line is bad. Nothing is removed or selected automatically.
"""
import sys, os, json
from contextlib import redirect_stdout
from pathlib import Path
import numpy as np
import soundfile as sf
import mlx.core as mx
from mlx_audio.tts import load
from sessions import roles
from pickups import model_id, entries

def school(part):
    return roles[part][0][1]

def pitch(samples):
    a=samples[::3]
    if len(a)<520:return 0
    frames=np.lib.stride_tricks.sliding_window_view(a,440)[::170]
    peak=np.mean(frames**2,axis=1)
    frames=frames[peak>max(np.max(peak)*.009,1e-6)]
    if not len(frames):return 0
    frames=(frames-frames.mean(axis=1,keepdims=True))*np.hanning(440)
    r=np.fft.irfft(np.abs(np.fft.rfft(frames,1024))**2)
    high=(r[:,20:124]).argmax(axis=1)+20
    p=(r[np.arange(len(r)),high]/np.maximum(r[:,0],1e-8))
    good=8000/high[(p>.433)&(high>20)]
    return int(np.median(good)) if len(good) else 0

def main():
    manifest=json.loads(Path('dialogue/performances.json').read_text())
    model=None
    codes={}
    cache=Path(os.environ.get('ACCENTS','/tmp/low-water-audio-qa'))
    cache.mkdir(exist_ok=True,parents=True)
    for i,(k,(d,signature)) in enumerate(sorted(manifest.items())):
        path=cache/(k+'-'+signature[:14].replace('/','_')+'.npy')
        if path.exists():
            v=np.load(path)
        else:
            a,sr=sf.read(d+'/'+k+'.mp3',dtype='float32')
            assert sr==24000 and a.ndim==1
            nz=np.flatnonzero(np.abs(a)>.008)
            if len(nz)>0:a=a[max(0,nz[0]-1000):nz[-1]+1600]
            if model is None:
                with redirect_stdout(sys.stderr):
                    model=load(model_id)
            shape=np.asarray(model.extract_speaker_embedding(mx.array(a)).astype(mx.float32)).ravel()
            v=np.r_[pitch(a),len(a)/sr,shape]
            np.save(path,v)
        if i%250==245:print(i,file=sys.stderr,flush=True)
        codes[k]=v
    names=list(codes)
    feats=np.stack([v[2:] for v in codes.values()])
    def norm(v):
        return v/np.maximum(1e-7,np.linalg.norm(v,axis=-1,keepdims=True))
    weights=np.array([.15+min(1,a[1]*.312) for a in codes.values()])
    feats=norm(feats)
    feats=norm(feats-feats.mean(axis=0))
    parts=np.array([entries[k][0] for k in names])
    tones=np.array([school(p) for p in parts])
    center={p:norm((feats[parts==p]*weights[parts==p,None]).sum(axis=0)) for p in sorted(set(parts))}
    broad=norm(sum(center[p]*(1 if school(p)=='f' else -1) for p in center))
    result=[]
    for i,k in enumerate(names):
        p=parts[i]
        gap=float(feats[i]@broad)*(1 if school(p)=='f' else -1)
        freq,seconds=codes[k][:2]
        along=float(feats[i]@center[p])
        result.append([k,p,manifest[k][0],round(float(freq)),round(float(seconds),2),round(gap,3),round(along,3)])
    print(json.dumps(sorted(result,key=lambda row:row[-2]+.64*row[-1])))
if __name__=='__main__':main()

