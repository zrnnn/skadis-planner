#!/bin/bash
# Linux Flatpak. Read the actual embedded settings, without --load-settings overrides.
set -euo pipefail
node test/printers.mjs
base="$PWD/work/printers"
mkdir -p "$base"/{config,cache,data}
for f in "$base"/{A1,A1M,X1C,X1E,P1S,P1P,P2S,X2D,H2D,H2S,fitA1M}.3mf; do
  dest=${f%.3mf}
  mkdir -p "$dest"
  flatpak run --unshare=network --nofilesystem=home --filesystem="$PWD" \
    --env=XDG_CONFIG_HOME="$base/config" --env=XDG_DATA_HOME="$base/data" \
    --env=XDG_CACHE_HOME="$base/cache" --command=bambu-studio com.bambulab.BambuStudio \
    --datadir "$base/config" --debug 3 --arrange 0 --slice 0 --outputdir "$dest" "$f" > "$dest/slice.log" 2>&1
  if grep -F '[error]' "$dest/slice.log"; then exit 1; fi
  python3 test/no-support.py "$dest"
  plate=2
  if [[ $f == */fitA1M.3mf ]]; then plate=1; fi
  code="$dest/plate_$plate.gcode"
  grep '^; printer_model =' "$code"
  for setting in 'wall_loops = 4' 'sparse_infill_density = 30%' 'sparse_infill_pattern = gyroid' 'inner_wall_line_width = 0.4' 'outer_wall_line_width = 0.4'; do
    grep -Fxq "; $setting" "$code"
  done
done
# Round-trip settings through Bambu Studio's project reader and writer.
flatpak run --unshare=network --nofilesystem=home --filesystem="$PWD" \
  --env=XDG_CONFIG_HOME="$base/config" --env=XDG_DATA_HOME="$base/data" \
  --env=XDG_CACHE_HOME="$base/cache" --command=bambu-studio com.bambulab.BambuStudio \
  --datadir "$base/config" --arrange 0 --export-3mf roundtrip.3mf --outputdir "$base/X1C" \
  "$base/X1C.3mf" > "$base/roundtrip.log" 2>&1
python3 - "$base/X1C/roundtrip.3mf" <<'PY'
import sys, zipfile, xml.etree.ElementTree as ET
with zipfile.ZipFile(sys.argv[1]) as archive:
    root = ET.fromstring(archive.read("Metadata/model_settings.config"))
def settings(obj):
    return {m.get('key'): m.get('value') for m in obj.findall('metadata')}
assert [settings(p)['locked'] for p in root.findall('plate')] == ['false', 'true']
holder, *clips = map(settings, root.findall('object'))
assert holder['wall_loops'] == '3' and holder['sparse_infill_density'] == '15%'
assert len(clips) == 2
for clip in clips:
    assert clip['wall_loops'] == '4'
    assert clip['sparse_infill_pattern'] == 'gyroid' and clip['sparse_infill_density'] == '30%'
print('Bambu Studio round-trip OK')
PY
