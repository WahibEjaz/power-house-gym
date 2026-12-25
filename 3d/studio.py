"""A small photo studio in Blender: blue sweep, soft light, white objects, one red cord."""
import bpy, bmesh, math, numpy as np
from mathutils import Vector, Matrix, Euler

def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)

def start(w,h,samples=64,exposure=0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'
    c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.03
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.max_bounces=6; c.diffuse_bounces=4; c.glossy_bounces=3; c.transmission_bounces=6; c.caustics_reflective=False; c.caustics_refractive=False
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=100
    s.view_settings.view_transform='Khronos PBR Neutral'; s.view_settings.exposure=exposure
    s.render.image_settings.file_format='PNG'; s.render.threads_mode='AUTO'
    W=bpy.data.worlds.new('w'); s.world=W; W.use_nodes=True; b=W.node_tree.nodes['Background']; b.inputs[0].default_value=lin('#8b97b8'); b.inputs[1].default_value=.2
    return s

def mat(name,color,rough=.6,metal=0,bump=0,scale=40,coat=0,sheen=0,sub=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    p.inputs['Base Color'].default_value=lin(color) if isinstance(color,str) else color
    p.inputs['Roughness'].default_value=rough; p.inputs['Metallic'].default_value=metal; p.inputs['Coat Weight'].default_value=coat; p.inputs['Sheen Weight'].default_value=sheen
    if sub: p.inputs['Subsurface Weight'].default_value=sub; p.inputs['Subsurface Radius'].default_value=(.05,.05,.05)
    if bump:
        t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=6; b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=bump; b.inputs['Distance'].default_value=.01
        l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    return m

def pic(name,path,rough=.5,emit=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']; p.inputs['Roughness'].default_value=rough
    t=n.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(path); t.interpolation='Cubic'; t.extension='EXTEND'
    if emit: p.inputs['Base Color'].default_value=(0,0,0,1); l.new(t.outputs[0],p.inputs['Emission Color']); p.inputs['Emission Strength'].default_value=emit
    else: l.new(t.outputs[0],p.inputs['Base Color'])
    return m

M={}
def materials():
    M.clear()
    M['white']=mat('white','#f1f3fa',.55,bump=.06,scale=60); M['soft']=mat('soft','#cfd7ea',.7,bump=.12,scale=90)
    M['paper']=mat('paper','#eef1f8',.8,bump=.05,scale=140); M['navy']=mat('navy','#1d2a52',.5); M['grey']=mat('grey','#9aa7c6',.6)
    M['steel']=mat('steel','#e6eaf2',.3,.85); M['ink']=mat('ink','#111a35',.6); M['glass']=mat('glass','#ffffff',.02)
    p=M['glass'].node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=1; p.inputs['IOR'].default_value=1.45
    # the cord: red wool with fine fibres along each strand
    m=bpy.data.materials.new('cord'); m.use_nodes=True; n=m.node_tree.nodes; l=m.node_tree.links; p=n['Principled BSDF']
    p.inputs['Roughness'].default_value=.62; p.inputs['Sheen Weight'].default_value=.35; p.inputs['Sheen Roughness'].default_value=.4; p.inputs['Sheen Tint'].default_value=lin('#ff8d7c')
    uv=n.new('ShaderNodeTexCoord'); mp=n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,26,1); mp.inputs['Rotation'].default_value=(0,0,.5); t=n.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=3; t.inputs['Detail'].default_value=5
    r=n.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.3; r.color_ramp.elements[0].color=lin('#a80f07'); r.color_ramp.elements[1].position=.62; r.color_ramp.elements[1].color=lin('#f5291a')
    b=n.new('ShaderNodeBump'); b.inputs['Strength'].default_value=.5; b.inputs['Distance'].default_value=.004
    l.new(uv.outputs['UV'],mp.inputs[0]); l.new(mp.outputs[0],t.inputs['Vector']); l.new(t.outputs[0],r.inputs[0]); l.new(r.outputs[0],p.inputs['Base Color']); l.new(t.outputs[0],b.inputs['Height']); l.new(b.outputs[0],p.inputs['Normal'])
    M['cord']=m
    m=bpy.data.materials.new('sweep'); m.use_nodes=True; m.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=lin('#4a577e'); m.node_tree.nodes['Principled BSDF'].inputs['Roughness'].default_value=.85; M['sweep']=m
    M['red']=mat('red','#f22a1b',.35,coat=.3)

def obj(name,me,m=None,smooth=True):
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    if m is not None: me.materials.append(M[m] if isinstance(m,str) else m)
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.update()
    return o
def mesh(name,v,f,m=None,smooth=True,uv=None):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(map(float,x)) for x in v],[],[tuple(map(int,x)) for x in f]); me.update()
    if uv is not None:
        lay=me.uv_layers.new(name='UVMap'); idx=np.empty(len(me.loops),int); me.loops.foreach_get('vertex_index',idx); lay.data.foreach_set('uv',np.asarray(uv,float)[idx].ravel())
    return obj(name,me,m,smooth)
def mod(o,t,**k):
    x=o.modifiers.new(t,t)
    for a,b in k.items(): setattr(x,a,b)
    return x
def box(w,d,h,r=.03,m='white',seg=5):
    """w along x, d along y, h along z, rounded edges"""
    x,y,z=w/2,d/2,h/2; v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    o=mesh('box',v,[(0,3,2,1),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)],m,False)
    mod(o,'BEVEL',width=min(r,min(w,d,h)*.499),segments=seg,harden_normals=False); o.data.polygons.foreach_set('use_smooth',[True]*6); mod(o,'WEIGHTED_NORMAL',keep_sharp=False); return o
def slab(w,d,h,corner=.2,r=.02,m='white',n=10):
    """a plate with rounded corners seen from above, thickness h, soft edges"""
    pts=[]
    for cx,cy,a0 in ((w/2-corner,d/2-corner,0),(-w/2+corner,d/2-corner,90),(-w/2+corner,-d/2+corner,180),(w/2-corner,-d/2+corner,270)):
        for i in range(n+1):
            a=math.radians(a0+90*i/n); pts.append((cx+corner*math.cos(a),cy+corner*math.sin(a)))
    N=len(pts); v=[(x,y,-h/2) for x,y in pts]+[(x,y,h/2) for x,y in pts]; f=[tuple(reversed(range(N))),tuple(range(N,2*N))]+[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]
    uv=[(x/w+.5,y/d+.5) for x,y in pts]*2; o=mesh('slab',v,f,m,False,uv)
    if r: mod(o,'BEVEL',width=r,segments=4,limit_method='ANGLE',angle_limit=math.radians(50)); mod(o,'WEIGHTED_NORMAL')
    o.data.polygons.foreach_set('use_smooth',[True]*len(o.data.polygons)); return o
def lathe(profile,m='white',n=96):
    """profile: list of (radius, z)"""
    v=[];f=[]; k=len(profile)
    for i in range(n):
        a=2*math.pi*i/n
        for r,z in profile: v.append((r*math.cos(a),r*math.sin(a),z))
    for i in range(n):
        for j in range(k-1): f.append((i*k+j,((i+1)%n)*k+j,((i+1)%n)*k+j+1,i*k+j+1))
    o=mesh('lathe',v,f,m); mod(o,'EDGE_SPLIT',split_angle=math.radians(38)); return o
def cyl(r,h,m='white',edge=.02,n=96):
    e=min(edge,r*.5,h*.49); q=[(r-e+e*math.sin(t),e-e*math.cos(t)) for t in np.linspace(0,math.pi/2,6)]
    p=[(0,0)]+q+[(a,h-b) for a,b in reversed(q)]+[(0,h)]; return lathe(p,m,n)
def ball(r,m='white'):
    return lathe([(max(1e-4,r*math.sin(t)),-r*math.cos(t)) for t in np.linspace(0,math.pi,40)],m)

def catmull(P,per=40):
    P=np.asarray(P,float); P=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); out=[]
    for i in range(1,len(P)-2):
        p0,p1,p2,p3=P[i-1:i+3]; t0=0; t1=t0+max(1e-6,np.linalg.norm(p1-p0))**.5; t2=t1+max(1e-6,np.linalg.norm(p2-p1))**.5; t3=t2+max(1e-6,np.linalg.norm(p3-p2))**.5
        for t in np.linspace(t1,t2,per,endpoint=False):
            a1=(t1-t)/(t1-t0)*p0+(t-t0)/(t1-t0)*p1; a2=(t2-t)/(t2-t1)*p1+(t-t1)/(t2-t1)*p2; a3=(t3-t)/(t3-t2)*p2+(t-t2)/(t3-t2)*p3
            b1=(t2-t)/(t2-t0)*a1+(t-t0)/(t2-t0)*a2; b2=(t3-t)/(t3-t1)*a2+(t-t1)/(t3-t1)*a3; out.append((t2-t)/(t2-t1)*b1+(t-t1)/(t2-t1)*b2)
    out.append(P[-2]); return np.array(out)
def even(C,step):
    d=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; n=max(8,int(d[-1]/step)); s=np.linspace(0,d[-1],n); return np.c_[[np.interp(s,d,C[:,k]) for k in range(3)]].T
def cord(points,R=.05,smooth=True,sides=27,m='cord',pitch=9):
    C=even(catmull(points) if smooth else np.asarray(points,float),R*.32); n=len(C); T=np.gradient(C,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]
    N=np.zeros_like(C); v=np.array([0,0,1.]) if abs(T[0][2])<.9 else np.array([1.,0,0])
    for i in range(n): v=v-v@T[i]*T[i]; v/=np.linalg.norm(v); N[i]=v
    B=np.cross(T,N); a=np.linspace(0,2*np.pi,sides,endpoint=False); th=2*np.pi/3; q=((a+th/2)%th)-th/2; r=.5*R*np.cos(q)+np.sqrt(np.maximum(0,(.52*R)**2-(.5*R*np.sin(q))**2))
    L=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]; sp=L*2*np.pi/(R*pitch)
    ang=a[None,:]+sp[:,None]; V=C[:,None,:]+(N[:,None,:]*np.cos(ang)[...,None]+B[:,None,:]*np.sin(ang)[...,None])*r[None,:,None]; V=V.reshape(-1,3)
    i=np.repeat(np.arange(n-1),sides); j=np.tile(np.arange(sides),n-1); k=(j+1)%sides; F=np.c_[i*sides+j,(i+1)*sides+j,(i+1)*sides+k,i*sides+k]
    uv=np.c_[np.repeat(L/(R*2.2),sides),np.tile(np.arange(sides)/sides*3,n)]
    f=[tuple(x) for x in F]+[tuple(range(sides))[::-1],tuple(range((n-1)*sides,n*sides))]
    return mesh('cord',V,f,m,True,uv)
def threads(paths,r=.008,m='cord'):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=2
    for p in paths:
        C=catmull(p,8); s=cu.splines.new('POLY'); s.points.add(len(C)-1); s.points.foreach_set('co',np.c_[C,np.ones(len(C))].ravel())
    o=bpy.data.objects.new('t',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(M[m]); return o

def place(o,loc=(0,0,0),rot=(0,0,0),scale=1):
    for x in (o if isinstance(o,(list,tuple)) else [o]): x.location=loc; x.rotation_euler=[math.radians(a) for a in rot]; x.scale=(scale,)*3 if not isinstance(scale,tuple) else scale
    return o
def group(objs,loc=(0,0,0),rot=(0,0,0),scale=1):
    e=bpy.data.objects.new('g',None); bpy.context.scene.collection.objects.link(e)
    for o in objs: o.parent=e
    return place(e,loc,rot,scale)

def sweep(y=4.2,width=40):
    """floor that curves up into a wall"""
    p=[(-14,0)]+[(y-1.8,0)]+[(y-1.8+1.8*math.sin(t),1.8-1.8*math.cos(t)) for t in np.linspace(.05,math.pi/2,24)]+[(y,16)]
    v=[(x,a,b) for a,b in p for x in (-width/2,width/2)]; f=[(i*2,i*2+1,i*2+3,i*2+2) for i in range(len(p)-1)]; return mesh('sweep',v,f,'sweep')
def area(loc,aim,size,power,color='#ffffff',size_y=None):
    d=bpy.data.lights.new('a','AREA'); d.energy=power; d.color=lin(color)[:3]; d.size=size
    if size_y: d.shape='RECTANGLE'; d.size_y=size_y
    o=bpy.data.objects.new('a',d); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return o
def light(k=1,glow=1,gz=2.1):
    area((-3.6,-3.4,5.0),(0,0,.7),2.6,330*k,'#fff8f0'); area((4.2,-2.6,2.4),(0,0,.8),3,66*k,'#d6ddf6'); area((1.6,2.6,4.6),(0,0,1),1.4,80*k,'#eaeeff')
    # the glow on the wall behind, like the one in the portrait
    d=bpy.data.lights.new('g','SPOT'); d.energy=170*glow; d.color=lin('#cfd8f7')[:3]; d.spot_size=math.radians(78); d.spot_blend=1; d.shadow_soft_size=.6
    o=bpy.data.objects.new('g',d); bpy.context.scene.collection.objects.link(o); o.location=(0,1.5,gz+.2); o.rotation_euler=(Vector((0,4.2,gz))-Vector((0,1.5,gz+.2))).to_track_quat('-Z','Y').to_euler()
def camera(loc,aim,lens=70):
    c=bpy.data.cameras.new('c'); c.lens=lens; c.sensor_fit='VERTICAL'; c.sensor_height=36; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=loc
    o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o; return o
def render(path):
    bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
