"""Shared implicit sculpting functions and compact, indexed colour meshes."""
from pathlib import Path
from math import cos,sin
import struct
import numpy as np
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
import trimesh
import fast_simplification
def unit(a):
    return np.clip(a,0,1)
def S(a,b,x):
    t=unit((x-a)/(b-a))
    return (3-2*t)*t*t
def union(a,b,h=4.):
    return np.minimum(a,b)-(.25/h)*np.maximum(h-np.abs(a-b),0)**2
def minus(a,b,h=3.):
    return -union(-a,b,h)
def oval(x,y,z,w,r,l,sy=0,sx=0,sz=0):
    if sy:x,z=x*cos(sy)-z*sin(sy),z*cos(sy)+x*sin(sy)
    if sx:y,z=y*cos(sx)-z*sin(sx),z*cos(sx)+y*sin(sx)
    if sz:x,y=x*cos(sz)-y*sin(sz),y*cos(sz)+x*sin(sz)
    near=np.minimum(w,np.minimum(r,l)) if any(np.ndim(a) for a in (w,r,l)) else min(w,r,l)
    return (np.sqrt((x/w)**2+(y/r)**2+(z/l)**2)-1)*near
AA=np.abs
def blend(c,k,t):
    return c*(1-t[:,None])+np.array(k)[None,:]*t[:,None]
def volume(fp,fun,lo,hi,step,faces,paint,precision=100):
    axes=[np.arange(a,b,step,dtype=np.float32) for a,b in zip(lo,hi)]
    x,y,z=np.meshgrid(*axes,sparse=True,indexing='ij')
    data=gaussian_filter(fun(x,y,z),.52)
    # skimage's descent mode winds in the direction of the surface gradient
    points,tris,*_=marching_cubes(data,0.0,spacing=(step,step,step))
    n=min(len(tris),faces)
    points,tris=fast_simplification.simplify(
        np.asarray(points+lo,dtype=np.float64),tris.copy(),
        target_count=n,agg=6)
    mesh=trimesh.Trimesh(points,tris,process=True)
    if mesh.volume<0:mesh.invert()
    normals=mesh.vertex_normals
    colors=paint(fun.__name__,mesh.vertices,normals)
    assert len(points)<65536 and abs(mesh.vertices).max()*precision<32767
    quantized=np.int16(np.round(mesh.vertices*precision))
    print(fun.__name__,len(mesh.vertices),len(mesh.faces),mesh.bounds.round(1).tolist(),flush=True)
    fp.write(struct.pack('<II',len(mesh.vertices),len(mesh.faces)))
    fp.write(quantized.astype('<i2').tobytes())
    fp.write(np.uint16(mesh.faces).astype('<u2').tobytes())
    fp.write(colors.tobytes())
    if len(colors)%2:fp.write(b'\0')

