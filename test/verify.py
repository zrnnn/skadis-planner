"""Unabhängige Netz- und Containerprüfung. Aufruf mit Dateien oder Ordnern."""
from pathlib import Path
import sys
import lib3mf
import trimesh, networkx
wrapper = lib3mf.get_wrapper()
count=0
for arg in sys.argv[1:] or ['build']:
    p=Path(arg)
    for f in (sorted(p.rglob('*.3mf')) if p.is_dir() else [p]):
        m=wrapper.CreateModel()
        reader=m.QueryReader("3mf")
        reader.SetStrictModeActive(True)
        reader.ReadFromFile(str(f))
        obj=m.GetMeshObjectByID(1)
        assert obj.IsManifoldAndOriented() and m.GetBuildItems().MoveNext()
        parts=trimesh.load(str(f),file_type='3mf',force='mesh',process=False)
        assert parts.is_volume and networkx.is_connected(networkx.from_edgelist(parts.edges)) and parts.is_winding_consistent
        print(f.name,obj.GetTriangleCount(),round(parts.volume,1))
        count+=1
assert count
print(count,'OK')
