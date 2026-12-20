#!/bin/bash
set -u
base="$PWD/slice"
for f in "$@"; do
 n=$(basename "$f" .3mf)
 dest="$base/$n"
 mkdir -p "$dest"
 flatpak run --unshare=network --nofilesystem=home --filesystem="$PWD" --env=XDG_CONFIG_HOME="$base/config" --env=XDG_DATA_HOME="$base/data" --env=XDG_CACHE_HOME="$base/cache" --command=bambu-studio com.bambulab.BambuStudio --datadir "$base/config" --load-settings "$base/machine.json;$base/process.json" --debug 3 --arrange 0 --slice 0 --outputdir "$dest" "$PWD/$f" > "$dest/slice.log" 2>&1
 echo "$n" "exit $?"
 tail -3 "$dest/slice.log"
 if test -f "$dest/plate_1.gcode"; then
 grep -E '^; (total layer number|enable_support =|max_z_height|EXECUTABLE_BLOCK_END)' "$dest/plate_1.gcode"
 grep -c '^; FEATURE: Support' "$dest/plate_1.gcode"
 fi
done
