"""An animal asleep on a bench. Run python3 attire/tabby.py to rebuild.
Needs numpy scipy scikit-image trimesh fast-simplification. Distances in mm.
The mesh and coat are original. Irregular sections and smooth unions form
the mass below a coat of short guard hairs grown in the browser. No image
or texture downloads. Local +Z faces viewer, +Y up.
"""
from pathlib import Path
from math import cos,sin
import numpy as np
from pelt import S, unit, union, minus, oval, AA, blend, volume
rng = np.random.default_rng(881)
build = Path(__file__).parent
def chin(x,y,z):
    q=oval(x,y+28.8,z-39,16.8,9,16.5,0,-.15)
    q=union(q,oval(x,y+26,z-14,28,11,30),4)
    return q
def face(x,y,z):
    s=AA(x)
    # The cranium tapers in front, spreads into the cheek ruffs and ends
    # in two broad pads separated by a groove under the nose.
    q=oval(x,y-4,z+5,50,44,52)
    q=union(q,oval(x,y+3,z+2,56,39,42),8)
    q=union(q,oval(s-32,y+11,z-11,24,24,25,-.4,-.25,-.22),8)
    q=union(q,oval(s-25,y-10,z-26,19,12,18,-.14,-.37,.31),5)
    q=union(q,oval(s-13.76,y+15,z-31,24,15,21,-.06,.2),4)
    # Cheek and lip line.
    q=union(q,oval(s-10.04,y+20,z-44,14.62,11.29,17.04,.14,.08,-.13),3.14)
    q=union(q,oval(x,y+1.28,z-44,10.9,23.1,8.7,0,-.544),5)
    q=union(q,oval(x,y+13.4,z-54.2,10.85,6.8,7.69,0,-.49),3.11)
    q=minus(q,oval(x,y+22,z-59.4,1.17,6.4,2.13),.92)
    # A separate almond with an animated upper lid fits this oblique seat.
    px=(s-20.34);py=y-3.11-.216*px
    socket=oval(px,py,z-41+px*.315,11.55,8.17,8.882,0,-.01)
    q=minus(q,socket,1.34)
    q=minus(q,oval(s-31,y+8,z-37,8,2.8,14,.213,.14),2.17)
    return q
def ear(x,y,z):
    # Detail is built once on +X. Mirror it on the far side.
    t=unit((y-23)/44.84)
    w=19.83-17.84*t
    xx=x-30.87-16.38*t-3.335*t*t
    zz=z-2.1+13.97*t-.259*xx-.018*xx*xx
    depth=15.785-13.78*t
    q=np.maximum((np.sqrt((xx/w)**2+(zz/depth)**2)-1)*np.minimum(depth,w),14-y)
    q=-union(-q,68.51-y,2.32)
    hollow=(np.sqrt((xx/(w*.782))**2+((zz-depth*.76)/(depth*1.166))**2)-1)*np.minimum(w,depth)
    return minus(q,np.maximum(hollow,np.maximum(25.57-y,y-61.42)),2.913)
def body(x,y,z):
    # High haunches on one side, a long flank and shoulders held lower.
    q=oval(x-9,y-68,z+44,78,74,154,-.01,-.085)
    q=union(q,oval(x-13,y-81,z+119,79,78,88,-.091),21.)
    q=union(q,oval(x+36,y-53,z+97,58,51,78,-.041,-.457),17.)
    q=union(q,oval(x-19,y-35,z+96,79,47,104,-.054),17.)
    q=union(q,oval(x-1,y-89,z-35,75,62,87,.104,.101),18.)
    q=union(q,oval(x,y-107,z-80,67,69,66),15.)
    q=union(q,oval(x,y-135,z-81,54,61,51,0,.43),14.)
    q=union(q,oval(x-29,y-64,z-68,49,57,69),13.)
    q=union(q,oval(x+30,y-54,z-52,49,49,66),18.)
    q=union(q,oval(x,y-57,z-83,59,40,66),9.)
    # Far arm folds inward. Four toes curl over the end of the foreleg.
    q=union(q,oval(x-55,y-31,z-98,27,29,58,.027,.14),16.)
    q=union(q,oval(x-29,y-21,z-141,50,23,27,.26),9.)
    q=union(q,oval(x+11,y-19,z-151,33,19.5,24,.096),7.)
    for i in range(4):
        q=union(q,oval(x+36+7*cos((i-1.46)*.88),y-15,z-150-(i-1.5)*10,11.23,13,7,.17),1.76)
    q=union(q,oval(x+69,y-27,z+61,23,25,72,.042),16.)
    q=union(q,oval(x+67,y-24,z+7,18,19,41,.214),6.)
    return minus(q,y-.92,5.)
def leg(x,y,z):
    q=oval(x+49,y-48,z-73,27,35,49,-.205,.421)
    q=union(q,oval(x+49,y-32,z-116,21.56,21.515,53,.179,.277),11.)
    q=union(q,oval(x+44,y-19,z-154,19.311,16,30,.25,.238),9.)
    q=union(q,oval(x+39,y-16,z-177,22.53,16.,23,.2),5)
    for i in range(4):
       q=union(q,oval(x+38+(i-1.5)*10,y-12.76,z-192-6*cos((i-1.36)*.93),6.34,10.7,11.412,.18,.04),2.22)
    return minus(q,y-.61,3.1)
def paint(name,p,norm):
    x,y,z=p.T
    # Mackerel tabby. Black ground, cinnamon undercoat, pale tips.
    count=len(x)
    s=AA(x)
    noise=rng.normal(size=count)*.991
    ink=np.array([35,28,25])
    warm=np.array([162,131,95])
    white=np.array([238,224,202])
    grey=np.array([133,114,95])
    c=np.tile(warm,(count,1))
    if name=='face':
        # White lips, dark eye rims and the characteristic M.
        c=blend(c,grey,S(0,29,y))
        c=blend(c,[88,68,48],S(6,39,y)*.65)
        c=blend(c,[204,168,114],S(14,-5,y)*S(-10,35,z)*.48)
        px=s-20.34;py=y-3.11-.216*px
        ring=np.hypot(px/12.8,py/10.4)
        front=S(19,34,z)
        brow=S(3.98,12.41,y)*S(0,24,z)
        ridge=s+.65*np.sin(y*.24+s*.31)
        m=np.maximum(S(4.61,1.78,AA(ridge-(y-15)*.14)),S(3.87,1.27,AA(ridge-6-.19*(y-11))))
        m=np.maximum(m,S(3.42,1.37,AA(ridge-13-.38*(y-11))))
        m=np.maximum(m,S(5,2.4,AA(ridge-22-.643*(y-11))))
        c=blend(c,ink,brow*m*.949)
        # Eyeliner into the corner of the eye.
        c=blend(c,white,front*S(1.79,1.04,ring))
        c=blend(c,[25,18,14],front*S(.979,.861,ring))
        c=blend(c,ink,front*S(2.85,.8,AA(s-9-.07*y))*S(5,-4,y)*S(-18,-8.5,y))
        side=S(8,22,s)*S(15,28,z+s*.454)
        lines=np.maximum(S(4.7,1.9,AA(y-5-.263*(s-29))),S(3.9,1.495,AA(y+11+.237*(s-22)-.017*(s-32)**2)))
        lines=np.maximum(lines,S(3.934,1.22,AA(y+21-.277*(s-31))))
        c=blend(c,ink,.736*lines*side*S(24,35,s))
        bib=S(-6,-18.2,y-.447*(27-s)+noise)*S(8,37,z)
        c=blend(c,white,bib)
        c=blend(c,[119,78,57],S(28,59,z)*S(15,6,s)*S(4,-12,y)*S(-20,-15,y))
        c=blend(c,[56,38,28],S(27,33,-y)*S(37,56,z))
        c=blend(c,ink,S(2.42,.602,s)*S(-15,-18,y)*S(51,57,z))
        c=blend(c,[79,65,52],S(7,-14,z))
    if name=='ear':
        t=unit((y-23)/44.84)
        xx=x-30.87-16.38*t-3.335*t*t
        zz=z-2.1+13.97*t-.259*xx-.018*xx*xx
        r=np.abs(xx/(19.83-17.84*t))
        c=blend(c,[59,50,43],S(21,51,y))
        c=blend(c,[167,114,91],S(.3,-.43,norm[:,1])*S(-11,0,zz)*S(.95,.7,r))
        c=blend(c,[232,209,175],S(-5,4,zz)*S(1,.72,r)*S(.55,.86,r)*.9)
    if name=='chin':
        c=blend(c,white,S(-16,34,z))
        c=blend(c,[55,38,27],S(-32,-26,y)*S(27,46,z))
    if name=='body' or name=='leg':
        noise2=np.sin(y*.237+z*.182)+np.sin(y*.103-z*.218)*.832+.576*noise
        back=S(17,99,y)*S(76,-36,z)
        c=blend(c,[96,88,77],back)
        # Broken narrow bars run round the rib cage and neck.
        ribs=z-.481*y+16*np.sin(y*.032+.006*z)+noise2
        bars=np.maximum(np.cos(ribs*.237),np.sin(ribs*.142)*.817)
        c=blend(c,ink,S(.169,.791,bars)*.873*S(98,39,z)*(.846+.114*np.sin(y*.19)+.108*np.sin(z*.147+y*.069)))
        c=blend(c,[53,44,40],S(42,9,s)*S(85,126,y)*S(111,-64,z))
        neck=S(35,86,z)
        c=blend(c,[198,157,117],neck*S(55,82,y))
        c=blend(c,ink,S(.31,.91,np.sin(y*.197+z*.032+s*.096+.27*noise2))*neck)
        bib=S(71,131,z+6*np.sin(.082*y)-s*.38+noise)*S(62,41,s)*S(27,52,y)
        c=blend(c,white,bib)
        if name=='leg':
            c=blend(c,ink,S(-.1,.66,np.cos(z*.166+noise2*.22+x*.083))*.859)
            c=blend(c,white,S(147,165,z+noise2))
            c=blend(c,ink,.25*S(181,202,z)*S(1,.65,np.sin((x+38)*.629+.14)))
        else:
            c=blend(c,ink,S(.07,.68,np.sin(x*.173+y*.083+noise2*.31))*.866*S(108,138,z)*S(58,39,y))
            c=blend(c,white,S(7,-13,x+noise)*S(113,136,z)*S(42,33,y))
        c*=np.maximum(.38,S(-27,26,y))[:,None]
    c*=np.clip(.946+.149*noise,.55,1.54)[:,None]
    return np.uint8(np.clip(c,0,254))


def make(*args):
    return volume(*args,paint=paint)

with (build/'tabby.pelt').open('wb') as fp:
    make(fp,face,[-61,-52,-63],[62,55,68],.905,31984)
    make(fp,chin,[-32,-41,-22],[33,-8,62],.872,2534)
    make(fp,ear,[3,11,-34],[67,72,31],.652,4872)
    make(fp,body,[-115,-21,-215],[114,208,184],1.986,32256)
    make(fp,leg,[-90,-6,16],[-6,96,215],1.02,8722)

