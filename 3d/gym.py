"""The pictures of Power House Gym, made in Blender: python3 gym.py <scene> <width> <height> <samples>"""
import sys, math, time, bpy, numpy as np
from mathutils import Vector
from studio import *
rad=math.radians
PLATES={25:('#c4231c',.92,.30),20:('#1f4db8',.92,.25),15:('#e2a900',.92,.20),10:('#1d7a43',.92,.15),5:('#e9ebee',.92,.10)}

def gym_materials():
    materials()
    for k,(c,_,_) in PLATES.items(): M[f'p{k}']=mat(f'p{k}',c,.55,bump=.05,scale=120)
    M['rubber']=mat('rubber','#1b1d21',.62,bump=.10,scale=160); M['black']=mat('black','#232529',.4,coat=.2); M['chrome']=mat('chrome','#dfe3e8',.16,1); M['dull']=mat('dull','#9aa0a8',.38,1)
    M['leather']=mat('leather','#23252a',.42,bump=.35,scale=26,coat=.25); M['strap']=mat('strap','#d9dce0',.8,bump=.2,scale=200); M['yellow']=mat('yellow','#f2b705',.5,bump=.05,scale=90); M['mat']=mat('mat','#f2b705',.85,bump=.35,scale=110)
    M['foam']=mat('foam','#2a2d33',.9,bump=.3,scale=140); M['cork']=mat('cork','#c39a6b',.9,bump=.3,scale=60); M['chalk']=mat('chalk','#f3f4f6',.95,bump=.2,scale=80); M['wood']=mat('wood','#c9a06c',.6,bump=.1,scale=30)
    M['clear']=mat('clear','#eef6ff',.06); p=M['clear'].node_tree.nodes['Principled BSDF']; p.inputs['Transmission Weight'].default_value=.92; p.inputs['IOR'].default_value=1.3

def letters(text,size,m,depth=.012):
    c=bpy.data.curves.new('t','FONT'); c.body=text; c.size=size; c.extrude=depth; c.bevel_depth=.002; c.font=FONT; c.align_x='CENTER'; c.align_y='CENTER'; o=bpy.data.objects.new('t',c); bpy.context.scene.collection.objects.link(o); c.materials.append(M[m]); return o
def around(text,r,z,size,m,start=90,step=10.5):
    out=[]
    for i,ch in enumerate(text):
        if ch==' ': continue
        a=rad(start-(i-(len(text)-1)/2)*step); o=letters(ch,size,m); o.location=(r*math.cos(a),r*math.sin(a),z); o.rotation_euler=(0,0,a-math.pi/2); out.append(o)
    return out

def plate(kg,words=True):
    """a bumper plate lying flat, outer face up at z=t"""
    c,R,t=PLATES[kg]; m=f'p{kg}'; ink='rubber' if kg in(5,15) else 'strap'
    b=lathe([(.30,.02),(.62,.02),(.66,0),(R-.03,0),(R,.03),(R,t-.03),(R-.03,t),(.70,t),(.66,t-.035),(.34,t-.035),(.30,t-.005)],m)
    hub=lathe([(.075,-.004),(.29,-.004),(.30,.01),(.30,t-.01),(.29,t+.006),(.16,t+.006),(.15,t-.012),(.075,t-.012)],'dull')
    parts=[b,hub]
    if words: parts+=around('POWER HOUSE',.795,t+.001,.125,ink)+low(f'{kg} KG',.795,t+.001,.125,ink)
    return parts
def low(text,r,z,size,m,step=11.5):
    out=[]
    for i,ch in enumerate(text):
        if ch==' ': continue
        a=rad(270+(i-(len(text)-1)/2)*step); o=letters(ch,size,m); o.location=(r*math.cos(a),r*math.sin(a),z); o.rotation_euler=(0,0,a+math.pi/2); out.append(o)
    return out

def sleeve(kgs,flip=1,words=True,length=1.7,collar=True):
    """one end of a barbell along +z: collar at 0, plates outside it"""
    parts=[lathe([(.0,-.10),(.17,-.10),(.185,-.08),(.185,-.02),(.17,0),(.078,0),(.078,length-.03),(.06,length),(0,length)],'chrome')]; z=.004
    for n,kg in enumerate(kgs):
        t=PLATES[kg][2]; g=group(plate(kg,words),(0,0,z),(0,0,17*n)); parts.append(g); z+=t+.012
    if collar and kgs: c=lathe([(.08,0),(.16,0),(.17,.015),(.17,.10),(.16,.115),(.08,.115)],'black'); place(c,(0,0,z)); parts.append(c)
    return parts
def shaft(l): return lathe([(0,0),(.055,0),(.055,l),(0,l)],'chrome',48)
def bar(kgs,l=3.0,words=True):
    """barbell along x, centre at 0"""
    a=group(sleeve(kgs,words=words),(l/2,0,0),(0,90,0)); b=group(sleeve(kgs,words=words),(-l/2,0,0),(0,-90,0)); s=place(shaft(l),(-l/2,0,0),(0,90,0)); k=[place(lathe([(.0562,0),(.0585,.01),(.0585,.5),(.0562,.51)],'dull',48),(x,0,0),(0,90,0)) for x in(-.95,.44)]
    return group([a,b,s]+k)
def catcher(z=0,s=40):
    f=mesh('floor',[(-s,-s,z),(s,-s,z),(s,s,z),(-s,s,z)],[(0,1,2,3)],'white',False); f.is_shadow_catcher=True; return f
def rig(k=1):
    area((-4,-5,6),(0,0,.8),3.2,620*k,'#fffaf2'); area((5,-4,3),(0,0,.8),3,190*k,'#dfe8ff'); area((1,5,5),(0,0,1),3,420*k,'#ffffff'); area((0,-8,.8),(0,0,.8),5,60*k,'#ffffff')

def hero():
    b=bar([25,20,15,10],3.2); place(b,(0,0,.92),(0,0,0)); g=b; g.rotation_euler=(0,0,rad(-38)); catcher(); rig(1.5); camera((2.3,-9.6,2.5),(.30,0,.86),72)
def flat(ortho):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.sensor_fit='VERTICAL'; c.ortho_scale=ortho; o=bpy.data.objects.new('c',c); bpy.context.scene.collection.objects.link(o); o.location=(0,-8,0); o.rotation_euler=(rad(90),0,0); bpy.context.scene.camera=o
def disc():
    g=group(plate(15),(0,0,0),(90,0,0)); area((-3,-6,4),(0,0,0),3,420); area((4,-5,-1),(0,0,0),3,120,'#e4ebff'); area((0,-7,0),(0,0,0),6,60); flat(1.90)
def load(kgs):
    s=group(sleeve(kgs,length=1.75),(-.72,0,0),(0,90,0)); k=place(shaft(3),(-3.8,0,0),(0,90,0)); place(s,(-.62,0,0),(0,90,0)); area((-3,-6,4),(0,0,0),3,520); area((4,-4,0),(0,0,0),3,200,'#e4ebff'); area((0,4,4),(0,0,0),3,300); camera((3.0,-7.0,1.1),(.02,0,0),88)
def day(): load([5])
def month(): load([10,5])
def quarter(): load([15,10,5])
def year(): load([25,15,10,5])

def strength():
    H=3.1; W=1.25; D=1.1
    for x in(-W,W):
        for y in(0,D): place(box(.14,.14,H,.015,'black'),(x,y,H/2))
        place(box(.14,D+.9,.12,.015,'black'),(x,D/2-.2,.06)); place(box(.12,D,.12,.015,'black'),(x,D/2,H-.10))
        place(box(.10,.34,.08,.012,'yellow'),(x,-.20,1.72)); place(box(.10,.06,.22,.012,'yellow'),(x,-.35,1.79))
        for i in range(12): place(cyl(.022,.02,'dull',.004,24),(x,-.071,.6+i*.19),(90,0,0))
    place(box(2*W,.12,.12,.015,'black'),(0,0,H-.10)); place(box(2*W,.12,.12,.015,'black'),(0,D,H-.10)); place(box(2*W,.12,.12,.015,'black'),(0,D,.12)); p=place(shaft(2*W),(-W,.0,H+.0),(0,90,0)); 
    place(bar([20,10],3.3),(0,-.20,1.82)); catcher(); rig(1.8); camera((-3.6,-10.6,2.7),(-.05,.2,1.56),74)
def coaching():
    v=[(.0,0),(.30,0),(.36,.03),(.50,.22),(.54,.42),(.48,.66),(.34,.84),(.22,.93),(0,.95)]; C=catmull([(a,0,b) for a,b in v],10)
    b=lathe([(max(0,a),c) for a,_,c in C],'rubber'); h=[(-.19,0,.84),(-.33,0,1.02),(-.36,0,1.22),(-.24,0,1.40),(0,0,1.46),(.24,0,1.40),(.36,0,1.22),(.33,0,1.02),(.19,0,.84)]
    cu=bpy.data.curves.new('h','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.082; cu.bevel_resolution=8; P=catmull(h,12); s=cu.splines.new('POLY'); s.points.add(len(P)-1); s.points.foreach_set('co',np.c_[P,np.ones(len(P))].ravel()); s.use_smooth=True; o=bpy.data.objects.new('h',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(M['dull'])
    bandz=lathe([(.375,.05),(.392,.07),(.505,.21),(.49,.23)],'yellow'); t=letters('16',.34,'strap',.01); t.rotation_euler=(rad(90),0,0); t.location=(0,-.545,.44); g=group([b,o,bandz,t],(-.25,0,0),(0,0,14))
    # a stopwatch leaning on it
    w=lathe([(0,0),(.30,0),(.34,.03),(.34,.10),(.32,.13),(.29,.135),(.285,.12),(0,.12)],'dull'); face=cyl(.283,.004,'chalk',.001); place(face,(0,0,.118)); parts=[w,face]
    for i in range(12): a=rad(i*30); q=box(.012,.05 if i%3==0 else .028,.004,.001,'rubber'); place(q,(.235*math.cos(a),.235*math.sin(a),.124),(0,0,i*30-90)); parts.append(q)
    q=box(.016,.22,.006,.002,'yellow'); place(q,(.05,.075,.129),(0,0,-34)); parts.append(q); parts.append(place(cyl(.018,.012,'rubber',.003),(0,0,.124))); parts.append(place(cyl(.055,.10,'dull',.01),(0,.33,.065),(-90,0,0))); parts.append(place(cyl(.075,.06,'dull',.012),(0,.43,.065),(-90,0,0)))
    group(parts,(.66,-.42,.325),(68,0,-20)); catcher(); rig(1.0); camera((.5,-7.2,2.0),(.16,0,.66),104)
def boxing():
    prof=[(0,0),(.40,0),(.47,.03),(.50,.10),(.505,1.0),(.50,2.0),(.47,2.09),(.40,2.12),(0,2.12)]; b=lathe(prof,'leather'); parts=[b]
    for z in(.30,1.05,1.80): parts.append(lathe([(.505,z-.045),(.516,z-.04),(.516,z+.04),(.505,z+.045)],'yellow'))
    top=(0,0,3.05)
    for i in range(4):
        a=rad(45+90*i); p0=Vector((.42*math.cos(a),.42*math.sin(a),2.06)); d=Vector(top)-p0; n=13
        for j in range(n):
            c=p0+d*((j+.5)/n); r=lathe([(.046+.016*math.cos(t),.016*math.sin(t)) for t in np.linspace(0,2*math.pi,13)],'chrome',28); r.scale=(1,1.5,1); r.location=c; q=d.normalized().to_track_quat('Y','Z'); from mathutils import Quaternion
            r.rotation_mode='QUATERNION'; r.rotation_quaternion=q@Quaternion((0,1,0),rad(90*(j%2))); parts.append(r)
    parts.append(place(lathe([(.075+.024*math.cos(t),.024*math.sin(t)) for t in np.linspace(0,2*math.pi,15)],'chrome',40),(0,0,3.09),(90,0,30)))
    for word,z in(('POWER',1.56),('HOUSE',1.30)):
        for i,ch in enumerate(word):
            a=rad(-90+(i-2)*21); l=letters(ch,.235,'strap',.004); l.location=(.509*math.cos(a),.509*math.sin(a),z); l.rotation_euler=(rad(90),0,a+math.pi/2); parts.append(l)
    group(parts,(0,0,.35),(0,4,8)); area((-4,-5,5),(0,0,1.8),3,900,'#fffaf2'); area((5,-3,2.5),(0,0,1.8),3,300,'#dfe8ff'); area((1,5,5),(0,0,2),3,700); f=catcher(); camera((0,-10.5,2.2),(0,0,1.80),84)
def yoga():
    n=5.2; pts=[]; r0=.10
    for i in range(int(n*60)+1): a=2*math.pi*i/60; r=r0+.034*a/(2*math.pi)*2; pts.append((r*math.cos(a),r*math.sin(a)))
    R=r; a_end=2*math.pi*n; e=pts[-1]; tail=[]
    # the end of the mat runs out flat on the floor
    pts=[(math.cos(-math.pi/2-a_end)*x-math.sin(-math.pi/2-a_end)*y,math.sin(-math.pi/2-a_end)*x+math.cos(-math.pi/2-a_end)*y) for x,y in pts]; pts+= [(pts[-1][0]+.06*k,pts[-1][1]) for k in range(1,34)]
    P=np.array(pts); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1)[:,None]; N=np.c_[-T[:,1],T[:,0]]*.024; W=1.15; v=[]; f=[]
    for (x,z),(nx,nz) in zip(P,N):
        for y in(-W,W): v+= [(x-nx,y,z-nz),(x+nx,y,z+nz)]
    k=len(P)
    for i in range(k-1): a=i*4; b=a+4; f+=[(a,a+2,b+2,b),(a+1,b+1,b+3,a+3),(a,b,b+1,a+1),(a+2,a+3,b+3,b+2)]
    f+=[(0,1,3,2),((k-1)*4,(k-1)*4+2,(k-1)*4+3,(k-1)*4+1)]; m=mesh('mat',v,f,'mat',True); mod(m,'EDGE_SPLIT',split_angle=rad(40)); low_=min(z for _,z in pts); place(m,(-.9,.2,-low_+.024),(0,0,-28))
    r=lathe([(.10,0),(.27,0),(.29,.02),(.29,1.16),(.27,1.18),(.10,1.18),(.10,0)],'foam'); place(r,(-1.05,-1.45,.29),(0,90,12)); 
    place(box(.62,.42,.27,.03,'cork'),(1.25,-1.30,.135),(0,0,18)); catcher(); rig(1.15); camera((1.2,-9.0,3.6),(.10,-.42,.40),106)
def cardio():
    # a rower's flywheel would hide the point, so: a jump rope on the floor with a kettle of chalk-white cones
    def grip(p,rot):
        g=[lathe([(0,0),(.06,0),(.075,.02),(.085,.25),(.072,.55),(.082,.80),(.06,.84),(0,.84)],'rubber'),lathe([(.083,.10),(.088,.11),(.090,.19),(.086,.20)],'yellow'),lathe([(.086,.62),(.088,.63),(.088,.70),(.084,.71)],'yellow'),place(cyl(.03,.10,'chrome',.008),(0,0,.83))]; return group(g,p,rot)
    grip((-1.15,-.95,.09),(0,90,-24)); grip((.35,-1.25,.09),(0,90,28)); a=Vector((-1.15,-.95,.09))+Vector((.93*math.cos(rad(-24)),.93*math.sin(rad(-24)),0)); b=Vector((.35,-1.25,.09))+Vector((.93*math.cos(rad(28)),.93*math.sin(rad(28)),0))
    pts=[tuple(a),(a.x+.35,a.y-.15,.04),(.25,-1.75,.03),(-1.0,-1.70,.03),(-1.75,-.7,.03),(-1.2,.35,.03),(0,.62,.03),(1.15,.35,.03),(1.35,-.35,.07),(.5,-.45,.03),(-.4,-.2,.03),(-.1,.25,.07),(.9,.10,.04),(1.8,-.35,.03),(1.75,-1.0,.04),(b.x+.25,b.y+.10,.05),tuple(b)]
    cu=bpy.data.curves.new('r','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.026; cu.bevel_resolution=5; P=catmull(pts,26); s=cu.splines.new('POLY'); s.points.add(len(P)-1); s.points.foreach_set('co',np.c_[P,np.ones(len(P))].ravel()); s.use_smooth=True; o=bpy.data.objects.new('r',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(M['yellow'])
    for x,y,z in((-.62,1.15,0),(.45,1.55,0),(1.45,1.20,0)):
        c=lathe([(.46,0),(.50,.02),(.50,.06),(.40,.09),(.12,.62),(.09,.64),(.08,.62),(.36,.08)],'yellow' if x>1 else 'chalk'); place(c,(x,y,z))
    catcher(); rig(1.1); camera((.2,-8.4,4.6),(.05,-.12,.14),92)
def women():
    def hexbell(m,p,rot,s=1):
        parts=[]
        for sd in(-1,1):
            v=[];q=.40; h=mesh('hex',[(x,q*math.cos(a),q*math.sin(a)) for x in(-.22,.22) for a in [rad(60*i+30) for i in range(6)]],[tuple(range(6))[::-1],tuple(range(6,12))]+[(i,(i+1)%6,6+(i+1)%6,6+i) for i in range(6)],m,False); mod(h,'BEVEL',width=.06,segments=4); mod(h,'WEIGHTED_NORMAL'); h.data.polygons.foreach_set('use_smooth',[True]*8); place(h,(sd*.62,0,0)); parts.append(h)
            t=letters('6',.26,'rubber',.006); t.location=(sd*.846,0,0); t.rotation_euler=(rad(90),0,rad(90*sd)); parts.append(t)
        parts.append(place(cyl(.075,1.0,'chrome',.01),(-.5,0,0),(0,90,0))); return group(parts,p,rot,s)
    hexbell('yellow',(-.55,-.25,.347),(0,0,-22)); hexbell('yellow',(.40,.72,.347),(0,0,-10)); 
    b=lathe([(0,0),(.27,0),(.31,.03),(.32,.10),(.32,1.02),(.27,1.16),(.20,1.22),(.0,1.22)],'chalk'); c=lathe([(0,1.22),(.215,1.22),(.225,1.24),(.225,1.42),(.20,1.46),(0,1.46)],'rubber'); l=lathe([(.322,.46),(.326,.47),(.326,.62),(.322,.63)],'yellow'); group([b,c,l],(1.35,-.35,0))
    catcher(); rig(1.1); camera((1.0,-8.4,2.9),(.30,.1,.56),92)

if __name__=='__main__':
    name,w,h,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]); s=start(w,h,n); s.render.film_transparent=True; s.render.image_settings.color_mode='RGBA'
    W=s.world.node_tree.nodes['Background']; W.inputs[0].default_value=lin('#eef1f5'); W.inputs[1].default_value=.38; s.view_settings.exposure=-.42
    gym_materials(); FONT=bpy.data.fonts.load('/home/claude/repos/power-house-gym/3d/archivo-wide.ttf'); t=time.time(); globals()[name](); render(f'/tmp/gym/{name}.png'); print('DONE',name,round(time.time()-t),flush=True)
