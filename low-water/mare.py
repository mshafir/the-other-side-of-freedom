"""Local bay mare study. Run with Blender in background mode from this folder."""
import bpy as b, math, random
from mathutils import Vector
random.seed(19)
b.ops.wm.read_factory_settings(use_empty=True)
def mat(name,rgb):
    m=b.data.materials.new(name)
    m.diffuse_color=(*rgb,1);m.roughness=.62
    m.use_nodes=True
    shader=m.node_tree.nodes.get("Principled BSDF")
    shader.inputs['Base Color'].default_value=(*rgb,1)
    shader.inputs['Roughness'].default_value=.62
    return m
coat=mat('Bay',(.18,.064,.028))
dark=mat('Mane',(.022,.012,.009))
soft=mat('Muzzle',(.062,.038,.024))
horn=mat('Hoof',(.081,.059,.048))
eye=mat('Eye',(.009,.003,.001))
white=mat('Blaze',(.74,.66,.49))
strap=mat('Oiled leather',(.31,.142,.044))
def oval(p,size,m=coat,tilt=0):
    x,y,z=p
    b.ops.mesh.primitive_uv_sphere_add(segments=18,ring_count=12,location=(x,-y,z))
    o=b.context.object;o.scale=size;o.rotation_euler.x=tilt
    o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    return o
def link(a,z,r,d=None,m=coat):
    u=Vector(a);v=Vector(z);l=(u-v).length
    o=oval((u+v)*.5,(r,d or r,l*.62),m)
    t=v-u;t.y=-t.y;o.rotation_euler=t.to_track_quat('Z','Y').to_euler()
def smooth(name,voxel):
    b.ops.object.select_all(action='DESELECT')
    for o in list(b.context.scene.objects):
        if o.name.startswith('Sphere'):
            o.select_set(True);b.context.view_layer.objects.active=o
    b.ops.object.join()
    o=b.context.object;o.name=name
    b.ops.object.transform_apply(location=False,rotation=True,scale=True)
    o.data.remesh_voxel_size=voxel;b.ops.object.voxel_remesh()
    m=o.modifiers.new('Blend','SMOOTH');m.iterations=6;m.factor=.65;b.ops.object.modifier_apply(modifier=m.name)
    m=o.modifiers.new('Topology','DECIMATE');m.ratio=.33;b.ops.object.modifier_apply(modifier=m.name)
    b.ops.object.shade_smooth()
oval((0,0,1.18),(.38,.86,.39))
oval((0,.46,1.24),(.32,.34,.38))
oval((0,-.58,1.26),(.335,.389,.374))
link((0,.41,1.27),(0,.98,1.99),.22,.293)
link((0,.63,1.22),(0,1,1.98),.168,.184)
oval((0,1.063,1.895),(.155,.205,.225),coat,.34)
link((0,1.107,1.97),(0,1.365,1.571),.122,.142)
for k in [-1,1]:
    x=k*.189
    oval((x,.484,1.238),(.151,.233,.35),coat,-.26)
    oval((x,-.56,1.19),(.164,.321,.41),coat,.23)
    link((x,.5,1.15),(x,.586,.56),.109,.116)
    link((x,-.45,1.07),(x,-.725,.543),.114,.157)
    oval((k*.08,.982,2.123),(.046,.059,.125),coat,.09)
smooth('Body',.013)
for k in [-1,1]:
    x=k*.189
    for y,t in [(.587,.04*k),(-.725,.073*k)]:
        oval((x,y,.58),(.071,.086,.101),dark)
        link((x,y,.59),(x,y+t,.194),.047,.052,dark)
        oval((x,y+t,.193),(.058,.065,.063),dark)
        link((x,y+t,.2),(x,y+t+.04,.092),.05,.055,dark)
        oval((x,y+t+.062,.063),(.072,.094,.066),horn,.13)
    oval((k*.134,1.146,1.916),(.028,.035,.024),eye)
    oval((k*.155,1.155,1.925),(.006,.008,.006),white)
    oval((k*.1,1.443,1.585),(.028,.032,.034),eye)
    link((k*.139,1.346,1.642),(k*.162,1.006,2.037),.012,.014,strap)
    oval((k*.15,1.352,1.647),(.022,.025,.025),strap)
oval((0,1.38,1.544),(.126,.132,.122),soft,.54)
oval((0,1.419,1.68),(.147,.03,.029),strap,.5)
link((0,1.239,1.974),(0,1.405,1.716),.029,.019,white)
for i in range(33):
    t=i/32
    oval((-.075,.39+t*.57,1.559+.5*t),(.09,.092,.139),dark,-.42)
for i in range(33):
    x=random.uniform(-.084,.084)
    link((x,-.87,1.462),(x*1.2,-1.025,.81),.033,.043,dark)
    link((x*1.2,-1.025,.88),(x*1.38-.1,-1.081,random.uniform(.18,.43)),.031,.042,dark)
b.ops.object.select_all(action='SELECT')
b.context.view_layer.objects.active=b.data.objects['Body']
b.ops.object.join()
b.ops.object.shade_smooth()
b.ops.export_scene.gltf(filepath='/tmp/low-mare.glb',export_format='GLB')
