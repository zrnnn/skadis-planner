"""Verify component references, triangles and plate assignments in the example project."""
import sys
import zipfile
import xml.etree.ElementTree as ET
from collections import Counter

def inspect(filename):
    with zipfile.ZipFile(filename) as archive:
        assert archive.testzip() is None
        model = ET.fromstring(archive.read("3D/3dmodel.model"))
        cfg = ET.fromstring(archive.read("Metadata/model_settings.config"))
        paths = {rel.get("Target") for rel in ET.fromstring(archive.read("3D/_rels/3dmodel.model.rels"))}
        by_id = {}
        for obj in model.findall("./{*}resources/{*}object"):
            component = obj.find("./{*}components/{*}component")
            path = component.attrib["{http://schemas.microsoft.com/3dmanufacturing/production/2015/06}path"]
            assert path in paths
            part = ET.fromstring(archive.read(path.lstrip("/")))
            geom = part.find(".//{*}object[@id='%s']/{*}mesh" % component.get("objectid"))
            triangles = len(geom.find("{*}triangles"))
            assert triangles and len(geom.find("{*}vertices")) >= 4
            by_id[obj.get("id")] = triangles
        build = [b.get("objectid") for b in model.findall("./{*}build/{*}item")]
        assert Counter(build) == Counter(by_id.keys())
        plates = []
        for plate in cfg.findall("plate"):
            ids = [m.get("value") for m in plate.findall("./model_instance/metadata[@key='object_id']")]
            assert ids
            plates.append(ids)
        assert Counter(sum(plates, [])) == Counter(build)
        names = {obj.get("id"):obj.find("metadata[@key='name']").get("value") for obj in cfg.findall("object")}
        outcome = [[(names[k],by_id[k]) for k in plate] for plate in plates]
        print(filename, len(build), 'parts,', sum(by_id.values()), 'triangles, plates', list(map(len,plates)))
        return outcome

example = inspect(sys.argv[1])
calibration = list(map(len,example)) == [4]
if calibration:
    assert example[0][0][0].startswith(('Shared seat','Flat T Cam V5 seat'))
    for (name,_),profile in zip(example[0][1:],['Loose','Mid','Tight']):
        assert name.startswith(('Twist-Lock '+profile,'Flat T Cam V5 '+profile))
elif list(map(len,example)) == [4,8]:
    assert all('hook' in name.lower() for name,_ in example[0])
elif len(example[-1]) in (79, 20, 16):
    assert sum(map(len,example[:-1])) == {79:42, 20:10, 16:8}[len(example[-1])]
elif len(example[-1]) == 57:
    assert sum(map(len,example[:-1])) == 30
elif len(example[-1]) == 53:
    assert sum(map(len,example[:-1])) == 28
elif len(example[-1]) == 24:
    assert sum(map(len,example[:-1])) == 12
else:
    assert list(map(len,example)) == [3,3,1,14]
assert calibration or all(name.startswith(('Twist-Lock','Flat T Cam V5')) for name, _ in example[-1])
if len(sys.argv)>2:
    assert example == inspect(sys.argv[2]), 'Bambu round-trip changed the geometry or assignments'
