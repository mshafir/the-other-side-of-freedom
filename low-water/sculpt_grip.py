"""Sculpt the right hand fitted to a 35 mm branch, in millimetres.
uv run --with numpy,scipy,scikit-image,trimesh,fast-simplification sculpt_grip.py
The GLB keeps the centre of the grip as its pivot. All colour is on the mesh.
"""
from pathlib import Path
import sys
cupped='--palm' in sys.argv
pointing='--point' in sys.argv
pinching='--bread' in sys.argv
releasing='--release' in sys.argv
import numpy as np
from skimage.measure import marching_cubes
from scipy.ndimage import gaussian_filter
from scipy.spatial.transform import Rotation
import trimesh
import fast_simplification

origin = np.array([-72, -77, -114 if cupped or pointing or pinching else -54])
spacing = .81
shape = tuple(np.ceil(([130, 67, 204] - origin) / spacing).astype(int))
sdf = np.full(shape, 1000, dtype=np.float32)


def piece(c, r, q=None, k=4, remove=False, strength=1):
    c = np.asarray(c)
    r = np.asarray(r, dtype=float)
    basis = (q if q is not None else np.eye(3)) / r
    m = np.sqrt(((basis*r**2)**2).sum(axis=1)) + k + 4
    start = np.maximum(0, ((c-m-origin)/spacing).astype(int))
    end = np.minimum(shape, np.ceil((c+m-origin)/spacing).astype(int))
    sub = tuple(slice(a,b) for a,b in zip(start,end))
    a,b,h = np.ogrid[sub]
    a = a.astype('f')*spacing + origin[0] - c[0]
    b = b.astype('f')*spacing + origin[1] - c[1]
    h = h.astype('f')*spacing + origin[2] - c[2]
    d = 0.
    for x,y,z in basis.T:
        d = d + (x*a + y*b + z*h)**2
    d = (np.sqrt(d)-1.)*np.min(r)
    field = sdf[sub]
    if remove:
        field = -field
    out = np.minimum(field,d)
    if k:
        out -= np.square(np.maximum(k-np.abs(field-d), 0)) / (4*k)
    if strength != 1:
        out = field+(out-field)*strength
    sdf[sub] = -out if remove else out


def sweep(rows, k):
    # Each section contains x y z, the horizontal and then vertical radii.
    for a,b in zip(rows, rows[1:]):
        a,b = np.asarray(a), np.asarray(b)
        tangent = b[:3]-a[:3]
        n = int(np.ceil(np.linalg.norm(tangent)/5.8))+1
        tangent = tangent / np.linalg.norm(tangent)
        across = np.cross([0., 1., 0.], tangent)
        across /= np.linalg.norm(across)
        other = np.cross(tangent, across)
        up = np.stack([across,other,tangent], axis=1)
        for f in np.linspace(0,1,n,endpoint=False):
            v = a*(1-f) + b*f
            piece(v[:3],[v[3],v[4],min(14,1.13*v[3])],up,k if not f else k*.619)
    piece(b[:3],[b[3],b[4],b[3]],up,k)


def rock(c,rad,yaw=0,pitch=0,roll=0,**kw):
    piece(c,rad,Rotation.from_euler('yxz',[yaw,pitch,roll],degrees=True).as_matrix(),**kw)


def volume():
    # Distal forearm, wrist, palm, then the individual metacarpals
    sweep([[73,-27,152,34,40],[59,-16,117,31,33],[49,-10,82,25,31],
           [47,-6,64,24,29],[41,-4,41,23,34],[33,-1,12,13,39]],5)
    rock([39,-2,29],[17,41,43],17,roll=4,k=8)
    rock([27,15,43],[21,26,26],9,18,-27,k=4)
    rock([37,-20,21],[17,19,39],22,roll=8,k=4)
    rock([38,20,10],[15,19,32],14,k=6)
    if pinching:
        # A small slice between the thumb above and the pads of the first
        # and second fingers. In the hand's frame the near face of the
        # slice starts at z=-28, the top at y=41 and the bottom at y=20.
        for i,(y,scale) in enumerate([(30,1),(9,1.024),(-12.3,.941),(-31,.848)]):
            r=10.18*scale
            rock([36,y*.722,12],[12.5,r*1.12,38],9,pitch=-y*.482,k=4.9)
            rock([33-i,y,-8+i],[11.64*scale,r,14.3],18,roll=4,k=3.8)
        sweep([[33,30,-6,11.5,10.1],[30,24,-18,9.5,9.37],[25,15,-30,9.27,9.1]],2.41)
        rock([25,15,-30],[9.41,9.42,10.45],16,k=2.13)
        sweep([[25,15,-30,9.3,9.24],[18,12,-45,7.8,8.45],
               [12,12,-53,8.49,8.35],[4,12,-61,7.5,8.28],[-1,12,-66,7.3,8.36]],1.374)
        rock([-2,12,-66],[8.01,8.1,9.57],47,k=1.83)
        sweep([[34,9,-6,11.9,10.4],[30,5,-18,10,9.63],[23,-4,-35,9.54,9.76]],2.256)
        sweep([[23,-4,-34,9.83,9.48],[11,-5,-50,8.15,8.483],[2,-5,-56,8.8,8.97],
               [-6,-6,-59,7.935,8.46],[-15,-6,-60,7.66,8.479]],1.688)
        for i in range(2):
            y=-12-18*i
            rr=9.64-1.59*i
            bend=8.6*i
            sweep([[32-i,y,-7+i,rr*1.126,rr],[27-i,y-2.3,-22+bend,rr*.941,rr*.927],
                   [15-i,y-4.9,-34+bend,rr*.913,rr*.881],[6-i,y-5.7,-38+bend,rr*.919,rr*.979]],2.155)
            sweep([[6-i,y-5.7,-38+bend,rr*.94,rr*.944],[-6,y-5,-37+bend,rr*.814,rr*.806],
                   [-14,y-4,-31+bend,rr*.771,rr*.879],[-17+i,y-3,-24+bend,rr*.804,rr*.817],
                   [-17+i*2,y-3,-15+bend,rr*.752,rr*.82]],1.465)
        # Thumb crosses the palm, then bends over the crust.
        sweep([[28,22,39,16,17],[14,31,25,13.8,14.16],[-2,40,10,12.64,12.81],
               [-9,48,-9,11.54,10.95]],4.18)
        sweep([[-9,48,-9,11.67,10.99],[-8,53,-26,10.17,10.36],
               [-6,53,-35,10.4,10.5],[-4,51,-45,10.54,9.93],[-3,51,-49,10,9.747]],1.578)
        rock([-2.76,51,-47],[10.61,10.21,12.86],-8,k=1.731)
        return
    if pointing:
        # The index rests on a page. Flex each remaining digit a little
        # farther than its neighbour. Keep the thumb just off the second.
        for i,(y,scale) in enumerate([(30,1),(9.4,1.037),(-12.3,.97),(-31,.865)]):
            r=10.18*scale
            rock([36,y*.722,12],[12.5,r*1.12,38],9,pitch=-y*.482,k=4.9)
            rock([33-i,y,-8+i],[11.85*scale,r,14.7],18,roll=4,k=3.99)
            if i==0:
                sweep([[34,30,-7,11.4,10.1],[30,31,-25,9.5,9.26],[27,32,-41,9.21,9.48]],2.378)
                rock([28.1,32,-41],[9.25,9.36,10.6],14,k=1.71)
                sweep([[26,32,-41,9.16,9],[22,33,-58,7.3,7.86],[20,33,-63,8.11,8.12],
                       [15,33,-72,7.21,7.79],[11,33,-78,7.1,7.55]],1.231)
                rock([10,33,-78],[7.32,8.003,9.67],30,k=1.301)
                for z in (-39,-41,-43):
                    rock([37.8,32,z],[.927,7.2,.788],pitch=7,remove=True,k=.9,strength=.66)
                for z in (-60,-62):
                    rock([28.4,33,z],[1.144,6,.872],pitch=-7,remove=True,k=.85,strength=.634)
                continue
            bend=9.1*(i-1)
            ptip=-39+bend
            sweep([[33-i,y,-7+i,r*1.016,r*.98],[27-i,y-.33,-19+i*2,r*.94,r*.922],
                   [16-i,y-1,-32+bend,r*.919,r*.873],[8-i,y-1,ptip,r*.941,r*.936]],2.145)
            rock([7-i,y-1,ptip],[9.42*scale,9.564*scale,10.19*scale],19,k=2.07)
            sweep([[6-i,y-1,ptip,r*.888,r*.904],[-6-i,y-.88,ptip+1,r*.812,r*.789],
                   [-17,y-1,ptip+7,r*.806,r*.856]],1.41)
            sweep([[-17,y-1,ptip+7,r*.841,r*.876],[-23,y-.4,ptip+15,r*.706,r*.838],
                   [-25+i*1.94,y-.4,ptip+24,r*.77,r*.85]],1.68)
        rock([24,24,33],[15,23,27],24,8,-33,k=6.47)
        sweep([[31,24,45,16,16],[13,33,28,14,13],[-1,34,21,11,11],[-15,34,9,10.42,10.87]],4)
        sweep([[-14,34,10,10.23,10.84],[-21,31,-1,9.83,10.13],[-22,27,-11,9.49,9.48]],1.718)
        rock([-20.53,28,-9],[10.342,10.119,12.31],17,k=1.21)
        for i in range(3):
            rock([41-i,-14+i*13,43],[6,5.06,29],11,4,24,k=2.124,strength=.635)
        return
    if cupped:
        # A relaxed open hand, flat for an animal, fingers roughly together.
        # Its centre can carry something about the size of an eating apple.
        for i,(y,l,scale) in enumerate([(30,68,.963),(9.4,77,1.02),(-11.5,73,.958),(-30.5,58,.824)]):
            radius=10.34*scale
            rock([36,y*.72,12],[11.7,radius*1.09,37],7,pitch=-y*.479,k=5.21)
            rock([33,y,-9],[11.41*scale,radius,13.6],18,roll=9,k=4.27)
            sweep([[31,y,-7,radius,radius*.985],[26,y,-.428*l,radius*.961,radius*.915],
                   [21,y+i*.826,-.681*l,radius*.874,radius*.887]],2.61)
            rock([20,y,-.672*l],[radius*.901,radius*.926,radius*.924],k=1.04)
            sweep([[20,y,-.678*l,radius*.886,radius*.904],[13,y,-.883*l,radius*.827,radius*.855],
                   [4.5,y-i*.497,-l,radius*.726,radius*.841]],1.19)
            rock([4.47,y-i*.497,-l],[7.87*scale,8.257*scale,9.06*scale],39,k=1.196)
        sweep([[35,29,49,15,14],[20,36,34,14,14],[4,43,23,12,11],
               [-9,46,8,10.36,10.297]],3.184)
        sweep([[-9,46,8,10.36,10.297],[-16,44,-6,10.27,10.149],
               [-21,43,-13,10.14,9.711]],1.988)
        rock([-19.69,44,-12],[10.82,10.104,13.42],26,k=2.141)
        for x,z in [(21,24),(22,6),(22,1)]:
            rock([x,1,z],[2.067,39,1.11],pitch=11,roll=-3,remove=True,k=.917,strength=.687)
        return
    # Separated interphalangeal joints. The index rises slightly towards
    # the pole. Third and fourth fingers taper and the little finger ends short.
    for y,x,drop,width,turn in [(30.8,28,2,1.,0),(9.3,27,-1,1.055,-1),
                               (-12.3,26,-3,.967,-1),(-32.5,25,-5,.844,4)]:
        a = 10.7*width
        rock([40,y*.72,17],[10,11.05*width,41],11,pitch=-y*.56,k=5.24)
        rock([x+5,y,-7],[12,11.34*width,16],18,roll=2,k=4.7)
        sweep([[x+4,y,-4,a,a*.99],[x,y,-17,a*.981,a*.915],
               [12,y+drop*.5,-27-turn*.35,a*.911,a*.93],
               [-3,y+drop,-29,a*.948,a*.911]],2.65)
        rock([-4,y+drop,-28],[11,10.21*width,10.731],18,k=1.88)
        sweep([[-4,y+drop,-28,a*.951,a*.93],[-18,y+drop,-23,a*.832,a*.823],
               [-26,y+drop,-12,a*.846,a*.833]],1.38)
        rock([-26,y+drop,-12],[9.5*width,9.66*width,10.51],25,k=1.61)
        tip=(8.2 if y>0 else 10.7) if releasing else 13
        sweep([[-26,y+drop,-12,8.49*width,8.58*width],
               [-28,y+drop,-2,7.96*width,9.04*width],
               [-25,y+drop,6-turn+(tip-13)*.66,7.67*width,9.2*width],
               [-22+turn*.3,y+drop,tip-turn,7.56*width,9.1*width]],1.33)
    if releasing:
        closed=sdf.copy()
        sdf.fill(1000)
    # Thumb lies across the front, taking the pressure of the first two fingers.
    rock([23,22,36],[16,21,30],33,8,-24,k=6.92)
    loft=5.51 if releasing else 0
    sweep([[27,26,41,12,17],[12,32,34,11.9,13],[-2,31,30+.27*loft,11.2,11.6],
           [-16,25,30+.39*loft,10.3,10.45]],2.65)
    rock([-17,24,30+.39*loft],[11,11.15,10.56],8,roll=45,k=1.24)
    sweep([[-17,25,29+.48*loft,9.97,10.53],[-26,18,27+.55*loft,9.65,10.87],
           [-32,10,21+loft,9.26,10.39]],1.15)
    rock([-31,12,22+loft],[10,12,9],22,pitch=-12,roll=-41,k=1.32)
    if releasing:
        ix,iy,iz=np.ogrid[tuple(slice(v) for v in sdf.shape)]
        tx,ty,tz=(i.astype('f')*spacing+c for i,c in zip((ix,iy,iz),origin))
        middle=17.5+.065*(ty-20)+.137*(tx+27)
        # Clip each surface on its own side of the compressed contact.
        # Union the palm and thumb again behind the knuckle.
        f=np.minimum(np.minimum(tz-middle+1.52,-tx-4),ty+6)
        t=np.minimum(middle-tz+1.52,-tx-4)
        sdf[:]=np.minimum(np.maximum(closed,f),np.maximum(sdf,t))
    # The inside is flattened against the wood.
    rock([0,0,0],[17.25,345,17.25],remove=True,k=1.84)
    # Thumb-joint creases, minor folds and veins.
    for i in range(3):
        rock([-13+i*2.4,28-i*1.15,40.52-i*.24],[.881,7.7,1.31],pitch=11,
             roll=46,remove=True,k=.8,strength=.66)
    for i in range(3):
        rock([14+i*1.84,33.55,45.28+i*.54],[1.01,7.38,1.59],-17,11,21,
             remove=True,k=.816,strength=.68)
    for i in range(4):
        rock([42-2*i,-16+i*10,54],[5,4.4,27],19,8,8,k=2.24,strength=.43)


volume()
field=gaussian_filter(sdf,.726)
v,faces,n,t = marching_cubes(field,0,gradient_direction='ascent')
v = v*spacing+origin
v,faces=fast_simplification.simplify(v.astype('float64'),faces,target_count=20800)
m=trimesh.Trimesh(v,faces,process=True)
if releasing:
    m=max(m.split(only_watertight=False),key=lambda part: len(part.vertices))
if m.volume < 0:
    m.invert()
if releasing:
    # Invalidate the normals cached by split before setting vertex colours.
    m=trimesh.Trimesh(m.vertices.copy(),m.faces.copy(),process=False)
x,y,z = m.vertices.T
# Palm, knuckle colour, reduced bounce in surface folds and around the stick.
shade = np.zeros_like(x)
for i in [-31,-11,10,31]:
    shade += np.exp(-((x-39)/11)**2-((y-i)/10)**2-((z+6)/14)**2)
n=m.vertex_normals
cavity=np.zeros_like(x)
for r in [1.,2.6,6.7]:
    idx=np.rint((m.vertices+r*n-origin)/spacing).astype(int)
    idx=tuple(np.clip(idx,0,np.array(shape)-1).T)
    cavity+=np.clip(1-field[idx]/r,0,.92)/3
fleck=np.sin(.57*x+y+z*.841)*np.sin(.34*x-z*.17)
color=np.tile([110.,62.,41.],(len(x),1))
color -= shade[:,None]*[9,6,5]
color += ((np.clip((30-x)/21,0,1)*np.clip((z+13)/40,0,1))[:,None])*[20.,18.,15.]
color += fleck[:,None]*[4.,4.,2.]
if not cupped and not pointing and not pinching:
    color *= 1-.169*np.exp(-(np.hypot(x,z)-17.)[:,None]/6)
color *= np.clip(1-.68*cavity[:,None],.59,1)
color=(np.clip((color+14.025)/269.025,0,1)**2.35)*255.
m.visual.vertex_colors=np.uint8(np.clip(np.rint(color),0,255))
m.apply_scale(.001)
print(m, m.volume)
m.export(Path(__file__).with_name('cast')/('unclasp.glb' if releasing else 'pinch.glb' if pinching else 'point.glb' if pointing else 'palm.glb' if cupped else 'grip.glb'),include_normals=True)

