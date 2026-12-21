"""Nettle, a young hog. A sculpture in millimetres, forward toward +Z.
Build from local volumes, no downloads. See pelt.py for the mesh writer.
Run python3 attire/nettle.py with the same packages as tabby.py.
"""
from pathlib import Path
import numpy as np
from pelt import S, union, minus, oval, AA, blend, volume
from numpy import sin,cos
rng=np.random.default_rng(2677)
def back(x,y,z):
    # Hindquarter, barrel, forequarter and brisket. Fascia just
    # under the hair along the spine. A little daylight at the flank.
    t=oval(x,y-325,z-3,149,173,310)
    t=union(t,oval(x,y-336,z+174,131,162,155,0,.16),37)
    t=union(t,oval(x,y-340,z-168,144,161,170,0,.071),41)
    t=union(t,oval(x,y-458,z-30,57,56,226,0,-.022),25)
    t=union(t,oval(x,y-317,z-247,111,132,116,0,.39),25)
    t=union(t,oval(x,y-222,z+9,101,65,201),21)
    return minus(t,oval(AA(x)-98,y-182,z+118,62,57,73,0,.479),12)
def cheek(x,y,z):
    # Cheek descends farther than the forehead. The snout is long,
    # with the cartilage disc at a slightly upturned angle.
    a=AA(x)
    t=oval(x,y-4,z+5,111,108,127,0,.021)
    t=union(t,oval(x,y+37,z-34,94,79,121,0,.14),24)
    t=union(t,oval(x,y+6,z-81,74,69,102,0,.294),36)
    t=union(t,oval(x,y+26,z-155,52,43,78,0,.081),19)
    t=union(t,oval(x,y+31,z-203,49.4,38.3,23.7,0,-.078),7)
    t=minus(t,220-z-.079*(y+31),4)
    # The paired nostrils are cut through the cartilage right into the snout.
    t=minus(t,oval(a-19.1,y+24,z-218,9.8,14.33,20,.04,-.013,-.328),2.81)
    t=minus(t,oval(x,y+55,z-220,1.44,12,2),1.13)
    # Lower lip and jaw.
    t=union(t,oval(x,y+80,z-78,65,34,106,0,-.175),14)
    t=union(t,oval(x,y+73,z-146,39,18,51,0,-.141),5)
    t=minus(t,oval(x,y+67+.046*(z-105),z-147,103,3.416,82,0,0),1.86)
    # Heavy brow and ridge over a small laterally placed eye.
    t=union(t,oval(a-72,y-33,z-69,27,18,39,.448,-.071,.06),9.)
    t=minus(t,oval(a-92.5,y-9,z-83.5,16.87,12.43,20.36,.31,.045,.12),4.)
    return t
def ear(x,y,z):
    # Locally +Y up and +Z into the concavity. Roll the anterior
    # rim around a shallow cup. A small notch in the posterior edge.
    t=S(-11,129,y)
    width=(1-t)**.74*54+22*t+12*sin(5.2*t)
    u=x-11*t
    z=z-5+19*sin(t*4.13)-12*(u/55)**2
    g=oval(u,y-38,z,width,84,9+9*(1-t),0,.022,-.115)
    g=union(g,oval(x,y+3,z,44,28,24),8)
    g=minus(g,oval(u,y-53,z-14,width*.844,58,14),5)
    return minus(g,oval(x-31,y-89,z,4,6,30),3)
def feet(t,x,y,z):
    a=AA(x)
    # Pastern, a pair of dewclaws behind the ankle, broad cloven toes.
    t=union(t,oval(x,y-47,z+4,23,24,19,0,.23),5)
    t=union(t,oval(a-11,y-53,z+21,6.74,12,6.17,0,.32),2)
    t=union(t,oval(a-12,y-23,z-6,12.8,22,23.7,0,-.567),3.3)
    t=union(t,oval(a-12.2,y-8,z-16,12.6,12.4,25.6,0,-.116),3.8)
    return minus(t,y+1.19,1.4)
def fore(x,y,z):
    t=oval(x,y-329,z+7,72,118,103,0,-.274)
    t=union(t,oval(x,y-254,z+12,54,97,62,0,-.158),22)
    t=union(t,oval(x,y-156,z+7,33,93,36,0,-.15),14)
    t=union(t,oval(x,y-105,z-4,27,29,26),8.5)
    t=union(t,oval(x,y-79,z+1,20,37,21,0,.126),8)
    return feet(t,x,y,z)
def hind(x,y,z):
    t=oval(x,y-317,z+3,72,119,113,0,.194)
    t=union(t,oval(x,y-252,z-15,62,81,80,0,.626),23)
    t=union(t,oval(x,y-175,z+9,39,94,38,0,.509),17)
    t=union(t,oval(x,y-128,z+42,29,34,30,0,-.126),11)
    t=union(t,oval(x,y-88,z+37,22,54,21,0,-.201),8)
    return feet(t,x,y,z+29)
def tint(name,p,norm):
    x,y,z=p.T
    a=AA(x)
    noise=rng.normal(size=len(x))
    spot=2.72*sin(x*.116+z*.103)+3.266*cos(z*.112-y*.062)+noise*1.771
    soil=2.1*cos(y*.181-z*.113)+3.45*sin(x*.144+y*.168)+noise*2.065
    black=np.array([47.,37.,30.])
    red=np.array([137.,87.,53.])
    tan=np.array([203.,165.,117.])
    skin=np.array([179.,127.,99.])
    mud=np.array([93.,65.,41.])
    def paint(c1,c2,a):
        return blend(np.broadcast_to(c1,(len(x),3)),c2,a)
    if name=='back':
        m=np.maximum.reduce([
          1.1*((z+198)/109)**2+((y-378)/119)**2+.07*spot,
          np.zeros_like(x)])
        stripe=AA(z-19-.22*(y-325)-x*.15+spot*1.66)
        c=paint(black,red,.31+.167*sin(x*.027+y*.041))
        c=blend(c,tan,S(119,92,stripe)*S(.77,1.,m))
        c=blend(c,black,S(.89,.741,((z-39)/37)**2+((y-279)/41)**2+spot*.058))
        c=blend(c,red,S(.71,.39,m)*.743)
        c=blend(c,black,.65*S(416,505,y))
        c=blend(c,skin,.398*S(243,133,y))
        c=blend(c,mud,S(215,154,y+3*soil)*.79)
    elif name=='cheek':
        ridge=AA(x+7*sin(z*.018)+.46*spot)+S(5,165,z)*4
        c=paint(black,red,S(367,92,y-1.11*z)*.324)
        c=blend(c,tan,S(30,15,ridge)*S(-29,17,y)*S(-49,78,z)*.78)
        c=blend(c,skin,S(94,209,z)*.848)
        c=blend(c,[35,21,18],S(6,1,AA(y+67+.046*(z-105)))*S(65,129,z))
        c=blend(c,[35,25,20],S(1.1,.526,((a-92)/26)**2+((z-83)/33)**2+((y-9)/19)**2))
        c=blend(c,[184,126,106],S(192,215,z)*.97)
        nostril=S(14,9,AA(a-19+.227*(y+23)))*S(18,13,AA(y+23))*S(191,205,z)
        c=blend(c,[42,26,26],nostril)
        c=blend(c,mud,.654*S(-19,-65,y+soil)*S(50,181,z))
    elif name=='ear':
        c=paint(black,[154,93,75],S(.051,.736,norm[:,2])*S(-24,11,y))
        c=blend(c,black,S(.641,1.,AA(x)/38)*.55)
    else:
        c=paint(black,red,.31+.113*sin((y-z)*.037))
        c=blend(c,tan,S(177,159,y-spot*2+x*.46+z*.21))
        c=blend(c,mud,.873*S(112,63,y-2.673*soil))
        c=blend(c,[45,34,26],S(33,26,y+.124*z-spot*.135))
    shade=.939+.07*norm[:,1]+noise*.052+soil*.013
    return np.uint8(np.clip(c*shade[:,None],0,255))
with Path(__file__).with_name('nettle.pelt').open('wb') as fp:
    def carve(*args):
        volume(fp,*args,paint=tint,precision=50)
    carve(back,[-177,107,-358],[177,551,394],3.356,19872)
    carve(cheek,[-129,-145,-151],[130,132,252],1.367,36182)
    carve(ear,[-68,-54,-58],[70,138,46],1.32,5112)
    carve(fore,[-86,-14,-128],[86,463,147],2.312,10546)
    carve(hind,[-86,-14,-138],[86,463,147],2.348,11034)
