"""FreeCAD audit of the actual STEP exchange files. Lengths in mm."""
import FreeCAD as App, Part, sys, os, math
from pathlib import Path
V=App.Vector
root=Path(sys.argv[1] if len(sys.argv)>1 else 'build')
def load(name):
    s=Part.read(str(root/(name+'-std.step')))
    assert s.isValid() and len(s.Solids)==1,(name,s.isValid(),len(s.Solids))
    print(name,round(s.Volume/1000,3),'cm3')
    return s
models={} if '--calibration' in sys.argv else {k:load(k) for k in ['clip','test','bin','tray','shelf','cup','rack','driver','hook','plate']}
# Reference board, default settings. Standard box uses two slots at X = ±60 mm.
axis=V(0,1,0)
def board(width,height,xs,zc):
    stock=Part.makeBox(width,0.9 if '--steel' in sys.argv else 4.77 if '--raw' in sys.argv else 5.2,height,V(-width/2,0,0))
    for x in xs:
        slot=Part.makeBox(5,8,10,V(x-2.5,-1,zc-5))
        for dz in [-5,5]:
            slot=slot.fuse(Part.makeCylinder(2.5,8,V(x,-1,zc+dz),axis))
        stock=stock.cut(slot)
    return stock.removeSplitter()
def mounted(x,z,angle,offset=0):
    c=models['clip'].copy()
    center=V(x,0,z)
    c.translate(V(x,(-2 if '--flat' in sys.argv else -3)+offset,z-c.BoundBox.ZLength/2))
    c.rotate(center,axis,angle-90)
    return c
def check(body,stock,x,z,profile=None):
    # Rigid solids cannot simulate local compression. Bound the intentional
    # interference by checking a second surface at the nominal cam preload.
    preload = {'Loose': .05, 'Mid': .17, 'Tight': .29}[profile] if profile and '--flat' in sys.argv and '--steel' not in sys.argv else 0
    limit=stock.copy()
    if preload: limit.translate(V(0,-preload-.001,0))
    contact=[]
    for angle,offset in [(0,-14),(0,-10),(0,-6),(0,-3),(0,-1)]+[(a,0) for a in range(0,91,5)]:
        c=mounted(x,z,angle,offset)
        if preload:
            vol=c.common(stock).Volume
            if angle==0: assert vol<1e-5,vol
            if vol>1e-5: contact.append(angle)
            if angle==90:
                assert contact and contact[0]>=25 and contact[-1]==90
                print('Contact starts by',contact[0],'deg, locked overlap mm3',round(vol,4))
                near=stock.copy()
                near.translate(V(0,.01-preload,0))
                assert c.common(near).Volume>1e-5
        for obj in [body,limit]:
            intrusion=c.common(obj).Volume
            assert intrusion<1e-5,(angle,offset,intrusion,obj==body,c.common(obj).BoundBox)
    assert mounted(x,z,96).common(body).Volume>.001
    assert mounted(x,z,90,-1).common(stock).Volume>.001
    print('Insertion, 0-90 degree sweep, stop and retention OK',x,z)
if '--calibration' in sys.argv:
    seat=load('test')
    fixture=board(48,42,[0],19)
    for name in ['Loose','Mid','Tight']:
        models['clip']=load(('steel-' if '--steel' in sys.argv else 'raw-' if '--raw' in sys.argv else '')+name)
        check(seat,fixture,0,19,name)
    models['clip']=load('steel-Mid' if '--steel' in sys.argv else 'raw-Mid' if '--raw' in sys.argv else 'Mid')
    if '--flat' in sys.argv:
        link=load('link40')
        panel=board(80,42,[-20,20],19)
        for x in [-20,20]: check(link,panel,x,19,'Mid')
        sys.exit(0)
    for kind in ['peg','jhook','slope','twin']:
        body=load(kind)
        panel=board(180,90,[-60,60],65)
        for x in [-60,60]:check(body,panel,x,65)
    sys.exit(0)
for kind in ['bits','allen','media','ties','tape','scraper','plates','bottles','tweezer','socket','deburr','pcb','drill','cable','pliers','hammer','gauge','peg','jhook','slope','twin']:
    body=load(kind)
    width=body.BoundBox.XLength
    half=20*math.floor((width-21)/40)
    slots=[-half,half] if half else [0]
    z=body.BoundBox.ZLength-13
    panel=board(width+10,z+25,slots,z)
    for x in slots:check(body,panel,x,z)
fixture=board(48,42,[0],19)
check(models['test'],fixture,0,19)
panel=board(180,90,[-60,60],65)
for x in [-60,60]:check(models['bin'],panel,x,65)
doc=App.newDocument('Mount')
def part(name,solid):
    o=doc.addObject('Part::Feature',name)
    o.Shape=solid
    return o
part('StorageBin',models['bin'])
part('BoardSection',panel)
part('LeftLock',mounted(-60,65,90))
part('RightLock',mounted(60,65,90))
doc.recompute()
doc.saveAs(str((root/'Workshop.FCStd').resolve()))
