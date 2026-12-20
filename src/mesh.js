// OpenSCAD liefert mit Manifold ein indiziertes Dreiecksnetz im OFF-Format.
function readMesh(off) {
  const lines = off.trim().split(/\r?\n/);
  const [fmt, n, m] = lines[0].split(/\s+/);
  if (fmt !== 'OFF' || !(n > 3 && m > 3)) throw Error('OpenSCAD hat kein Netz geliefert.');
  const v = lines.slice(1, 1 + Number(n)).map((l) => l.trim().split(/\s+/).slice(0, 3).map(Number));
  const f = lines.slice(1 + Number(n)).map((l) => {
    const [size, a, b, c] = l.trim().split(/\s+/).map(Number);
    if (size !== 3) throw Error('Keine Dreiecksfläche');
    return [a, b, c];
  });
  if (f.length !== Number(m)) throw Error('Unvollständiges Netz');
  // OFF rounds vertices to six significant digits. Weld duplicates within a nanometer.
  const index = new Map(),
    vertices = [];
  const ids = v.map((point) => {
    const key = point.map((n) => Math.round(n * 1e6)).join(',');
    if (!index.has(key)) index.set(key, vertices.push(point) - 1);
    return index.get(key);
  });
  const result = {
    v: vertices,
    f: f.map((face) => face.map((n) => ids[n])).filter((face) => new Set(face).size === 3),
  };
  verifyMesh(result);
  return result;
}
function verifyMesh({ v, f }) {
  let volume = 0;
  const edges = new Map(),
    parent = v.map((_, i) => i);
  function root(i) {
    while (parent[i] !== i) i = parent[i];
    return i;
  }
  function edge(i, j) {
    const key = i < j ? i + ',' + j : j + ',' + i;
    const e = edges.get(key) || [0, 0];
    e[0]++;
    e[1] += i < j ? 1 : -1;
    edges.set(key, e);
    parent[root(i)] = root(j);
  }
  for (let [i, j, k] of f) {
    const [x, y, z] = v[i],
      [a, b, c] = v[j],
      [d, e, h] = v[k];
    const nx = (b - y) * (h - z) - (c - z) * (e - y),
      ny = (c - z) * (d - x) - (a - x) * (h - z),
      nz = (a - x) * (e - y) - (b - y) * (d - x);
    if (!(Math.hypot(nx, ny, nz) > 1e-8))
      throw Error('Entartetes Dreieck ' + JSON.stringify([v[i], v[j], v[k]]));
    volume += (x * nx + y * ny + z * nz) / 6;
    edge(i, j);
    edge(j, k);
    edge(k, i);
  }
  if (
    !(volume > 0) ||
    parent.some((_, i) => root(i) !== root(0)) ||
    [...edges.values()].some(([n, s]) => n !== 2 || s !== 0)
  )
    throw Error('Kein zusammenhängender, geschlossener Volumenkörper');
  return volume;
}
function make3mf(mesh, name) {
  verifyMesh(mesh);
  const xml = '<?xml version="1.0" encoding="UTF-8"?>';
  const { strToU8, zipSync } = fflate;
  const text =
    xml +
    '<model unit="millimeter" xml:lang="de-DE" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">' +
    '<metadata name="Title">' +
    name +
    '</metadata><metadata name="Application">SKÅDIS Planner</metadata>' +
    '<resources><object id="1" type="model" name="' +
    name +
    '"><mesh><vertices>' +
    mesh.v.map(([x, y, z]) => '<vertex x="' + x + '" y="' + y + '" z="' + z + '"/>').join('') +
    '</vertices><triangles>' +
    mesh.f.map(([a, b, c]) => '<triangle v1="' + a + '" v2="' + b + '" v3="' + c + '"/>').join('') +
    '</triangles></mesh></object></resources><build><item objectid="1"/></build></model>';
  return zipSync({
    '[Content_Types].xml': strToU8(
      xml +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="model" ContentType="application/vnd.ms-package.3dmanufacturing-3dmodel+xml"/></Types>',
    ),
    '_rels/.rels': strToU8(
      xml +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Target="/3D/3dmodel.model" Id="rel0" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/></Relationships>',
    ),
    '3D/3dmodel.model': strToU8(text),
  });
}

// Row packing on 256 mm plates. Clips begin on a fresh plate except for the fit test.
function makeProject(parts) {
  const { unzipSync, strFromU8, strToU8, zipSync } = fflate;
  let files,
    objects = '',
    build = '',
    config = '',
    x = 8,
    y = 8,
    row = 0,
    plates = [];
  for (const [n, { name, mesh, group }] of parts.entries()) {
    const id = n + 1;
    const xs = mesh.v.map((v) => v[0]),
      ys = mesh.v.map((v) => v[1]);
    const left = Math.min(...xs),
      bottom = Math.min(...ys);
    const w = Math.max(...xs) - left,
      d = Math.max(...ys) - bottom;
    if (w > 240 || d > 240)
      throw Error(
        name +
          ' überschreitet 240 mm Nutzfläche. Verkleinern oder einzeln für ein größeres Druckbett exportieren.',
      );
    if (x + w > 248) {
      x = 8;
      y += row + 7;
      row = 0;
    }
    if (plates.at(-1)?.group !== group || y + d > 248) {
      plates.push({ group, items: [] });
      x = y = 8;
      row = 0;
    }
    plates.at(-1).items.push({ id, x: x - left, y: y - bottom });
    x += w + 7;
    row = Math.max(row, d);
    files = unzipSync(make3mf(mesh, name));
    objects += strFromU8(files['3D/3dmodel.model'])
      .match(/<object .*?<\/object>/)[0]
      .replace('id="1"', 'id="' + id + '"');
    config +=
      '<object id="' +
      id +
      '"><metadata key="name" value="' +
      name +
      '"/><metadata key="extruder" value="1"/></object>';
  }
  if (plates.length > 36) throw Error('Zu viele Platten. Bitte Projekt aufteilen.');
  const cols = Math.ceil(Math.sqrt(plates.length));
  plates.forEach(({ group, items }, index) => {
    config +=
      '<plate><metadata key="plater_id" value="' +
      (index + 1) +
      '"/><metadata key="plater_name" value="' +
      group +
      ' ' +
      (index + 1) +
      '"/>';
    for (const { id, x, y } of items) {
      const tx = x + (index % cols) * 307.2,
        ty = y - Math.floor(index / cols) * 307.2;
      build +=
        '<item objectid="' +
        id +
        '" transform="1 0 0 0 1 0 0 0 1 ' +
        tx +
        ' ' +
        ty +
        ' 0" printable="1"/>';
      config +=
        '<model_instance><metadata key="object_id" value="' +
        id +
        '"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="' +
        id +
        '"/></model_instance>';
    }
    config += '</plate>';
  });
  const xml = '<?xml version="1.0" encoding="UTF-8"?>';
  files['3D/3dmodel.model'] = strToU8(
    xml +
      '<model unit="millimeter" xml:lang="de-DE" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021"><metadata name="Application">BambuStudio-02.00.00.00</metadata><metadata name="BambuStudio:3mfVersion">1</metadata><metadata name="Designer">SKÅDIS Planner</metadata><resources>' +
      objects +
      '</resources><build>' +
      build +
      '</build></model>',
  );
  files['Metadata/model_settings.config'] = strToU8(xml + '<config>' + config + '</config>');
  files['Metadata/project_settings.config'] = strToU8(
    JSON.stringify({
      version: '02.00.00.00',
      printer_settings_id: 'SKADIS 256',
      print_settings_id: 'SKADIS Preview',
      printable_area: ['0x0', '256x0', '256x256', '0x256'],
      printable_height: '256',
      nozzle_diameter: ['0.4'],
      filament_colour: ['#B97855'],
      default_filament_colour: ['#B97855'],
      filament_type: ['PLA'],
      filament_settings_id: ['Generic PLA'],
      filament_ids: ['GFL99'],
      filament_vendor: ['Generic'],
      filament_self_index: ['1'],
      filament_extruder_variant: ['Direct Drive Standard'],
      filament_diameter: ['1.75'],
      filament_density: ['1.24'],
      filament_is_support: ['0'],
    }),
  );
  files['[Content_Types].xml'] = strToU8(
    strFromU8(files['[Content_Types].xml']).replace(
      '</Types>',
      '<Default Extension="config" ContentType="application/xml"/><Override PartName="/Metadata/project_settings.config" ContentType="application/json"/></Types>',
    ),
  );
  return zipSync(files);
}
