"""Check the Bambu CLI result and actual toolpaths for every sliced plate."""
import json
from pathlib import Path
import sys

for directory in map(Path, sys.argv[1:]):
    result = json.loads((directory / 'result.json').read_text())
    plates = result['sliced_plates']
    assert result['return_code'] == 0 and plates
    for i, plate in enumerate(plates, 1):
        times = plate['feature_type_times']
        assert not any(t for k, t in times.items() if k.startswith('Support'))
        path = directory / f'plate_{i}.gcode'
        code = path.read_text()
        assert '; enable_support = 0\n' in code and '; FEATURE: Support' not in code
        assert '; FEATURE: Outer wall' in code and '; EXECUTABLE_BLOCK_END' in code
        print(path, 'supports off, no support paths, bridge sections', code.count('; FEATURE: Bridge'))
