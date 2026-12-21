"""Two standing snags for the New Brunswick ford. Run with
uv run --with numpy,scipy,scikit-image,trimesh,fast-simplification banks/fork.py

Intersections are smooth unions. Smaller branches, which don't have
to support a player at arm's length, are swept at load time in fork.js.
Each record contains a quantized position, a cavity term and a mask for
exposed wood. The browser derives the normals from the final triangles.
"""
from pathlib import Path
import json
import numpy as np
from scipy.interpolate import CubicSpline
from scipy.ndimage import map_coordinates
from skimage.measure import marching_cubes
import fast_simplification
import trimesh

base=Path(__file__).parent
specs=json.loads((base/'forks.json').read_text())
unit=.014
origin=np.array([-2.73,-.55,-1.981])
shape=np.ceil((np.array([3.327,7.05,1.964])-origin)/unit).astype(int)

def sample(profile):
    curve=np.array(profile,dtype='f')
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(curve[:,:3],axis=0),axis=1))]
    f=CubicSpline(s,curve,bc_type='natural')
    return f(np.linspace(0,s[-1],int(s[-1]/.114)+2)).astype('f')

def meld(d,r,width,subtract):
    if subtract:
        m=np.maximum(d,-r)
        d[:]=m+np.maximum(width-abs(d+r),0)**2/(4*width)
    else:
        m=np.minimum(d,r)
        d[:]=m-np.maximum(width-abs(d-r),0)**2/(4*width)

def branch(field,profile,w=.117,cut=False):
    points=sample(profile)
    for i,(a,b) in enumerate(zip(points,points[1:])):
        radius=max(a[3],b[3])
        width=min(w,radius*.38)
        margin=radius+max(.071,width)
        lo=np.maximum(0,np.floor((np.minimum(a[:3],b[:3])-margin-origin)/unit).astype(int))
        hi=np.minimum(shape,np.ceil((np.maximum(a[:3],b[:3])+margin-origin)/unit).astype(int))
        xx,yy,zz=[(np.arange(l,h,dtype='f')*unit+p-q).reshape(sh)
                  for l,h,p,q,sh in zip(lo,hi,origin.astype('f'),a,[(-1,1,1),(1,-1,1),(1,1,-1)])]
        x,y,z=b[:3]-a[:3]
        t=np.clip((xx*x+yy*y+zz*z)/(x*x+y*y+z*z),0,1)
        d=np.sqrt((xx-t*x)**2+(yy-t*y)**2+(zz-t*z)**2)-a[3]-t*(b[3]-a[3])
        region=field[tuple(slice(l,h) for l,h in zip(lo,hi))]
        meld(region,d,width,cut)

def roots(stream):
    for n in range(10):
        a=n*2.399963
        s=stream.uniform(.84,1.26)
        def point(t,y,r,turn=0):
            w=a+turn
            return [s*t*np.cos(w),y,s*t*np.sin(w),s*r]
        b=stream.uniform(-.246,.287)
        v=stream.uniform(-.054,.041)
        profile=[point(.19,.91,.142),point(.334,.528,.184,.035),point(.527,.181,.169,b),
                 point(.756,.115+v,.122,b*1.169),point(.953,.043,.084,b),
                 point(1.38,.069+v,.052,b-.163),point(1.526,-.046,.016,b-.284)]
        yield profile
        if n%3!=2:
            yield [profile[3][:3]+[.068],point(.969,.101,.061,b+.174),point(1.157,.029,.037,b+.28),point(1.304,-.047,.014,b+.296)]

def fracture(field,profile):
    # Squared limbs ending in splinters, with small splits at uneven heights.
    a,b=np.array(profile[-2:])[:,:3]
    v=b-a
    v/=np.linalg.norm(v)
    r=profile[-1][3]
    size=round(r*2/unit)
    m=np.rint((b-origin)/unit).astype(int)
    lo=np.maximum(m-size,0)
    hi=np.minimum(m+size,shape)
    xyz=np.indices(hi-lo,dtype='f')
    p=xyz*unit+(lo*unit+origin-b)[:,None,None,None]
    along=np.einsum('i,ijkl->jkl',v,p)
    w=p-v[:,None,None,None]*along
    x,y,z=w/r
    d=along-r*(.348*np.sin(9*x+8*z-7*y)+.137*np.cos(28*z+17*x+24*y)-.117*x+.061*y)
    q=field[tuple(slice(l,h) for l,h in zip(lo,hi))]
    q[:]=np.maximum(q,np.minimum(d,2*r-np.linalg.norm(w,axis=0)))

def bark(field,scale):
    # Erode a few broad channels along the fibres. Evaluate only a thin
    # shell. Fine detail comes from the normal scan in the material.
    for i in range(0,shape[0],19):
        tile=field[i:i+19]
        index=np.where(abs(tile)<.051)
        x,y,z=(np.asarray(index).T*unit+origin+[i*unit,0,0]).T
        t=x+.049*np.sin(3.11*y+2.21*x)+.086*np.sin(1.66*y-2*z)+.011*np.sin(y*9+x+z)
        f=z+.019*np.sin(5.1*y+z)+.02*np.cos(2.2*y+3*x+z)
        ridge=np.sin(36.56*t+47.86*f)+.616*np.sin(47.17*t-59.91*f-1.73*y)
        r=.0123*np.sin(11.8*t+9.23*f+.493*y)+.0092*np.cos(17.74*f-14.21*t+3.073*y)
        r+=.0138*np.tanh(ridge*1.434)+.0053*np.cos(91*t-19*y+71.38*z)
        tile[index]+=r*scale*np.clip(1.084-y*.129,.318,1.)

def simplify(m,n,filename,part,openings,field):
    vertices,faces=fast_simplification.simplify(m.vertices.copy(),np.array(m.faces,dtype=np.int32),target_count=n,agg=5.4)
    obj=trimesh.Trimesh(vertices,faces,process=False)
    v=obj.vertices
    cavity=np.zeros(len(v))
    for r in [.032,.108,.217]:
        ix=(v+r*obj.vertex_normals-origin)/unit
        d=map_coordinates(field,ix.T,order=1,mode='nearest')
        cavity+=np.clip(.88-d/r,0,1)*.305
    exposed=np.zeros(len(v))
    for tip in openings:
        a,b=np.array(tip[-2:])[:,:3]
        direction=b-a
        direction/=np.linalg.norm(direction)
        r=tip[-1][3]
        distance=np.linalg.norm(v-b,axis=1)
        height=(v-b)@direction
        exposed=np.maximum(exposed,np.clip((height+.8*r)/(r*.921),0,1)*np.clip((1.943*r-distance)/(.35*r),0,1))
    shade=1-cavity*.887
    assert len(v)<65535
    size=np.uint32([len(v),len(faces)])
    xyz=np.int16(np.round(v*4400))
    colors=np.uint8(np.round(np.stack([shade,exposed],axis=1)*255))
    out=base/(filename+part+'.bank')
    out.write_bytes(size.tobytes()+xyz.tobytes()+colors.tobytes()+np.uint16(faces).tobytes())
    print(out.name,len(v),len(faces),'volume',round(obj.volume,3),'bytes',out.stat().st_size,flush=True)

for i,record in enumerate(specs):
    print('Modeling',record['type'],flush=True)
    field=np.full(shape,.28,dtype='f')
    branch(field,record['axis'])
    for limb in record['fork']:branch(field,limb)
    for stub in record['stubs']:branch(field,stub,.057)
    for root in roots(np.random.default_rng(61574+41*i)):branch(field,root,.089)
    branch(field,record['hole'],.046,True)
    bark(field,.66 if i else 1)
    tips=[record['axis']]+record['fork']+record['stubs']
    for tip in tips:fracture(field,tip)
    v,faces,*_=marching_cubes(field,0,gradient_direction='ascent',allow_degenerate=False)
    main=trimesh.Trimesh(v*unit+origin,faces,process=False)
    if main.volume<0:main.invert()
    print('Raw',len(v),round(main.volume,4),flush=True)
    simplify(main,39800,record['type'],'',tips,field)
    simplify(main,3480,record['type'],'-distant',tips,field)
    del field

