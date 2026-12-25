# Egne motiver for Discover: blender -b -P scene.py -- <ballong|folie> <ut.png> <bredde> <samples>
import bpy, sys, math, random
import numpy as np
which,out,width,samples=sys.argv[sys.argv.index('--')+1:]
width=int(width);samples=int(samples)
bpy.ops.wm.read_factory_settings(use_empty=True)
S=bpy.context.scene
S.render.engine='CYCLES';S.cycles.device='CPU';S.cycles.samples=samples;S.cycles.use_denoising=True
S.render.film_transparent=True;S.render.resolution_x=width;S.render.resolution_y=width
S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='PNG';S.render.image_settings.color_mode='RGBA'
def area(loc,target,size,power,col=(1,1,1),sy=None):
    l=bpy.data.lights.new('a','AREA');l.energy=power;l.color=col;l.size=size
    if sy: l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('a',l);S.collection.objects.link(o);o.location=loc
    from mathutils import Vector
    o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True
w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.022,.028,1);w.node_tree.nodes['Background'].inputs[1].default_value=.6
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);S.collection.objects.link(co);S.camera=co;cam.lens=85
co.location=(0,-9,.0);co.rotation_euler=(math.pi/2,0,0)
def mat(name,**k):
    m=bpy.data.materials.new(name);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def mesh(name,v,f,m,smooth):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(x) for x in v],[],f);me.update()
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me);S.collection.objects.link(o);me.materials.append(m);return o
def lathe(prof,n=192):
    v=[];f=[]
    for r,z in prof:
        for j in range(n):
            a=2*math.pi*j/n;v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(len(prof)-1):
        for j in range(n): f.append((i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j))
    return v,f
if which=='ballong':
    red=(.55,.012,.02,1)
    m=mat('gummi',Base_Color=red,Roughness=.16,Coat_Weight=.6,Coat_Roughness=.04,Subsurface_Weight=.35,Subsurface_Scale=.5)
    m.node_tree.nodes['Principled BSDF'].inputs['Subsurface Radius'].default_value=(1,.08,.05)
    prof=[]
    for i in range(161):
        t=math.pi*i/160;z=math.cos(t);r=math.sin(t)
        if z<0: # avsmalnende hals
            k=-z;r*=1-.17*k**1.5;z=z*(1+.26*k**2)
        prof.append((max(r,.0005)*.98 if t<math.pi*.985 else max(r,.03),z))
    v,f=lathe(prof);b=mesh('b',v,f,m,True)
    zb=prof[-1][1]
    kn=[(.03,zb+.02),(.045,zb-.01),(.05,zb-.035),(.028,zb-.06),(.045,zb-.085),(.085,zb-.125),(.09,zb-.135),(.07,zb-.13),(.01,zb-.08)]
    v,f=lathe(kn,64);k=mesh('k',v,f,m,True)
    cu=bpy.data.curves.new('snor','CURVE');cu.dimensions='3D';cu.bevel_depth=.0075;sp=cu.splines.new('NURBS')
    pts=[(0,0,zb-.06),(.01,-.05,zb-.2),(.07,0,zb-.45),(-.03,.05,zb-.75),(-.1,0,zb-1.1),(.03,0,zb-1.5),(.14,0,zb-1.9),(.1,0,zb-2.4)]
    sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts): p.co=(*q,1)
    sp.order_u=4;sp.use_endpoint_u=True
    so=bpy.data.objects.new('snor',cu);S.collection.objects.link(so);cu.materials.append(mat('s',Base_Color=(.75,.68,.55,1),Roughness=.6))
    for o in (b,k,so): o.rotation_euler=(0,math.radians(5),0);o.location=(0,0,.42)
    area((-4.2,-2.2,2.6),(0,0,.4),1.1,420,(1,.93,.84),2.6)
    area((3.6,2.6,1.2),(0,0,.4),.5,210,(1,.72,.6),3)
    area((-.5,3.5,-2.5),(0,0,.2),2,60,(1,.6,.5))
    cam.lens=88
else:
    rng=np.random.default_rng(11)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=9,radius=1);o=bpy.context.object;me=o.data
    n=len(me.vertices);c=np.empty(n*3);me.vertices.foreach_get('co',c);p=c.reshape(-1,3)
    tri=lambda x:np.abs((x/2)%1*2-1)*2-1
    q=p.copy()
    for f,a in ((1.1,.10),(2.6,.03)):
        for _ in range(4):
            d=rng.normal(size=3);d/=np.linalg.norm(d);e=rng.normal(size=3);e/=np.linalg.norm(e);q+=np.outer(a*tri(f*(p@e)+rng.uniform(0,9)),d)
    h=np.zeros(n)
    for f,a,k in ((1.3,.050,7),(3.1,.024,12),(7.5,.0095,16),(17,.0032,16)):
        for i in range(k):
            d=rng.normal(size=3);d/=np.linalg.norm(d);h+=a*tri(q@d*f*rng.uniform(.7,1.35)+rng.uniform(0,9))
    r=p*(1+h[:,None]);r*=np.array([1.12,1,.93]);me.vertices.foreach_set('co',r.ravel());me.update()
    for pl in me.polygons: pl.use_smooth=False
    m=mat('al',Base_Color=(.90,.91,.925,1),Metallic=1,Roughness=.24);me.materials.append(m)
    o.rotation_euler=(.3,.2,.7);o.scale=(1.2,)*3
    area((-4.5,-2,3),(0,0,0),1.2,520,(1,.95,.88),2.6)
    area((4,1.5,1.6),(0,0,0),.7,260,(.72,.84,1),3.4)
    area((0,-3,5),(0,0,0),4,160,(.9,.95,1))
    area((-3,-7,-1),(0,0,0),4,120,(.85,.9,1));area((3,-7,-3),(0,0,0),3,40,(.7,.8,1))
S.render.filepath=out;bpy.ops.render.render(write_still=True)
