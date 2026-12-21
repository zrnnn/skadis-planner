// Rotate the housing onto its back. Keep the bin on its floor.
function casePrint(mesh) {
  return { v: mesh.v.map(([x,y,z]) => [x,z,-y]), f: mesh.f };
}
function holderParts(mesh, name) {
  if (!mesh.bin) return [{mesh, name, group: 'Holders'}];
  return [
    {mesh: casePrint(mesh), name: name + ' - Case', group: 'Cases'},
    {mesh: mesh.bin, name: name + ' - Bin', group: 'Bins'},
  ];
}
const holderGroups = ['Holders', 'Cases', 'Bins', 'Links'];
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
      throw Error('Degenerate triangle ' + JSON.stringify([v[i], v[j], v[k]]));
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
    throw Error('Expected a single closed solid');
  return volume;
}
function meshXml(mesh) {
  verifyMesh(mesh);
  return (
    '<mesh><vertices>' +
    mesh.v.map(([x, y, z]) => '<vertex x="' + x + '" y="' + y + '" z="' + z + '"/>').join('') +
    '</vertices><triangles>' +
    mesh.f.map(([a, b, c]) => '<triangle v1="' + a + '" v2="' + b + '" v3="' + c + '"/>').join('') +
    '</triangles></mesh>'
  );
}
const xmlLabel = (value) =>
  String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
const modelCredit =
  '<metadata name="Designer">ZRNNN · Pegboard Workshop</metadata><metadata name="LicenseTerms">CC BY-NC 4.0 https://creativecommons.org/licenses/by-nc/4.0/ · No sales of design files or prints</metadata><metadata name="Description">https://github.com/zrnnn/skadis-planner/blob/main/CREDITS.md · Flat T adapted by ZRNNN from samulski / LineArcLine, makerworld.com/en/models/859600 (CC BY-NC 4.0). Adjustable shaft, grip, seat and marks. Steel fit after OGvncnt, makerworld.com/en/models/2674413 (CC BY 4.0).</metadata>';
function make3mf(mesh, name) {
  const { strToU8, zipSync } = fflate;
  const xml = '<?xml version="1.0" encoding="UTF-8"?>';
  const text =
    xml +
    '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02">' +
    modelCredit +
    '<resources><object id="1" type="model" name="' +
    xmlLabel(name) +
    '">' +
    meshXml(mesh) +
    '</object></resources><build><item objectid="1"/></build></model>';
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

// Nominal sizes and tool limits from Bambu Studio's 0.4 mm BBL machine profiles.
// "wrap" also reserves the nozzle-clumping detection area. Use tool 1 only.
const printers = {
  X1C: { name: 'X1 Carbon', w: 256, d: 256, h: 250, corner: true },
  X1E: { name: 'X1E', w: 256, d: 256, h: 250, corner: true, process: 'X1C' },
  P1P: { name: 'P1P', w: 256, d: 256, h: 250, corner: true },
  P1S: { name: 'P1S', w: 256, d: 256, h: 250, corner: true, process: 'X1C' },
  A1: { name: 'A1', w: 256, d: 256, h: 256 },
  A1M: { name: 'A1 mini', w: 180, d: 180, h: 180 },
  P2S: { name: 'P2S', w: 256, d: 256, h: 256, wrap: [153, 235, 216, 256] },
  X2D: { name: 'X2D', w: 256, d: 256, h: 261, dual: ['20.5x0,256x0,256x256,20.5x256', 256] },
  H2S: { name: 'H2S', w: 340, d: 320, h: 340, wrap: [172.3, 302, 232.5, 322] },
  H2D: {
    name: 'H2D',
    w: 350,
    d: 320,
    h: 325,
    toolW: 325,
    toolH: 320,
    wrap: [145, 310, 256, 326],
    dual: ['25x0,350x0,350x320,25x320', 325],
  },
};
function printerById(id) {
  if (!Object.hasOwn(printers, id)) throw Error('Choose a supported printer.');
  return printers[id];
}
function bedStart({ W, D, H }, p, items = [], gap = 6) {
  const maxX = (p.toolW || p.w) - 4,
    maxY = p.d - 4;
  if (H > (p.toolH || p.h) + 1e-5) return null;
  const blocks = items.map(({ x, y, w, d }) => [
    x - w / 2 - gap,
    y - d / 2 - gap,
    x + w / 2 + gap,
    y + d / 2 + gap,
  ]);
  if (p.corner) blocks.push([0, 0, 20, 30]);
  if (p.wrap) blocks.push(p.wrap);
  // Try the lowest available shelf, moving past keep-outs and placed parts.
  blocks.sort((a, b) => a[0] - b[0]);
  const ys = [...new Set([4, ...blocks.map((b) => b[3])])].sort((a, b) => a - b);
  for (const rotated of [false, true]) {
    const [w, d] = rotated ? [D, W] : [W, D];
    if (w > maxX - 4 + 1e-5) continue;
    for (const y of ys) {
      if (y + d > maxY + 1e-5) break;
      let x = 4;
      for (const [a, b, c, e] of blocks) {
        if (y < e - 1e-5 && y + d > b + 1e-5 && x + w > a + 1e-5 && x < c - 1e-5) x = c;
      }
      if (x + w <= maxX + 1e-5) return { x: x + w / 2, y: y + d / 2, w, d, rotated };
    }
  }
  return null;
}
function bedFits(dims, printerId = 'X1C') {
  const p = printerById(printerId);
  if (dims.caseDepth) {
    const {W, H, caseDepth, binGap} = dims;
    const inset = 4 + 2 * binGap;
    return !!bedStart({W, D:H, H:caseDepth}, p) &&
      !!bedStart({W:W-inset, D:caseDepth-2, H:H-inset}, p);
  }
  return !!bedStart(dims, p);
}
function makeProject(parts, printerId = 'X1C') {
  const printer = printerById(printerId);
  const holderMeta =
    '<metadata key="wall_loops" value="3"/><metadata key="sparse_infill_density" value="15%"/>';
  const strongSettings = {
    wall_loops: '4',
    sparse_infill_density: '30%',
    sparse_infill_pattern: 'gyroid',
  };
  const strongMeta = Object.entries(strongSettings)
    .map(([k, v]) => '<metadata key="' + k + '" value="' + v + '"/>')
    .join('');
  const { unzipSync, strFromU8, strToU8, zipSync } = fflate;
  const xml = '<?xml version="1.0" encoding="UTF-8"?>';
  const model =
    xml +
    '<model unit="millimeter" xml:lang="en-US" xmlns="http://schemas.microsoft.com/3dmanufacturing/core/2015/02" xmlns:BambuStudio="http://schemas.bambulab.com/package/2021" xmlns:p="http://schemas.microsoft.com/3dmanufacturing/production/2015/06" requiredextensions="p">';
  const version = '<metadata name="BambuStudio:3mfVersion">1</metadata>';
  const uuid = () => crypto.randomUUID();
  if (!parts.length) throw Error('Add a holder first.');
  const files = unzipSync(make3mf(parts[0].mesh, parts[0].name));
  let rels = '',
    objects = '',
    build = '',
    config = '',
    plates = [];
  for (const [n, { name, mesh, group, clip }] of parts.entries()) {
    const id = 2 * (n + 1),
      part = id - 1;
    const xs = mesh.v.map((v) => v[0]),
      ys = mesh.v.map((v) => v[1]);
    const left = Math.min(...xs),
      bottom = Math.min(...ys);
    const w = Math.max(...xs) - left,
      d = Math.max(...ys) - bottom;
    const cx = left + w / 2,
      cy = bottom + d / 2,
      cz = Math.max(...mesh.v.map((v) => v[2])) / 2;
    const size = { W: w, D: d, H: 2 * cz },
      isClip = clip || group === 'Clips',
      gap = group === 'Clips' ? 2.6 : 6;
    let pos = plates.at(-1)?.group === group && bedStart(size, printer, plates.at(-1).items, gap);
    if (!pos) {
      pos = bedStart(size, printer);
      if (!pos)
        throw Error(
          name +
            ' exceeds the usable area of ' +
            printer.name +
            '. Reduce its size or choose a larger printer.',
        );
      plates.push({ group, items: [] });
    }
    plates.at(-1).items.push({ id, ...pos, z: cz });
    const path = '3D/Objects/object_' + (n + 1) + '.model';
    const centered = { v: mesh.v.map(([a, b, c]) => [a - cx, b - cy, c - cz]), f: mesh.f };
    files[path] = strToU8(
      model +
        version +
        '<resources><object id="' +
        part +
        '" p:UUID="' +
        uuid() +
        '" type="model">' +
        meshXml(centered) +
        '</object></resources><build/></model>',
    );
    rels +=
      '<Relationship Target="/' +
      path +
      '" Id="rel-' +
      id +
      '" Type="http://schemas.microsoft.com/3dmanufacturing/2013/01/3dmodel"/>';
    objects +=
      '<object id="' +
      id +
      '" p:UUID="' +
      uuid() +
      '" type="model" name="' +
      xmlLabel(name) +
      '"><components><component p:path="/' +
      path +
      '" objectid="' +
      part +
      '" p:UUID="' +
      uuid() +
      '" transform="1 0 0 0 1 0 0 0 1 0 0 0"/></components></object>';
    const label = '<metadata key="name" value="' + xmlLabel(name) + '"/>';
    config +=
      '<object id="' +
      id +
      '">' +
      label +
      (isClip ? strongMeta : holderGroups.includes(group) ? holderMeta : '') +
      '<metadata key="extruder" value="1"/><metadata face_count="' +
      mesh.f.length +
      '"/><part id="' +
      part +
      '" subtype="normal_part" uuid="' +
      uuid() +
      '">' +
      label +
      '<metadata key="matrix" value="1 0 0 0 0 1 0 0 0 0 1 0 0 0 0 1"/><mesh_stat face_count="' +
      mesh.f.length +
      '" edges_fixed="0" degenerate_facets="0" facets_removed="0" facets_reversed="0" backwards_edges="0"/></part></object>';
  }
  files['3D/_rels/3dmodel.model.rels'] = strToU8(
    xml +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      rels +
      '</Relationships>',
  );
  if (plates.length > 36) throw Error('Too many print plates. Split the project.');
  const cols = Math.ceil(Math.sqrt(plates.length));
  plates.forEach(({ group, items }, index) => {
    config +=
      '<plate><metadata key="plater_id" value="' +
      (index + 1) +
      '"/><metadata key="plater_name" value="' +
      xmlLabel(group) +
      ' ' +
      (index + 1) +
      '"/>';
    config += '<metadata key="locked" value="' + (group === 'Clips') + '"/>';
    for (const { id, x, y, z, rotated } of items) {
      const tx = x + (index % cols) * printer.w * 1.2,
        ty = y - Math.floor(index / cols) * printer.d * 1.2;
      build +=
        '<item objectid="' +
        id +
        '" p:UUID="' +
        uuid() +
        '" transform="' +
        (rotated ? '0 1 0 -1 0 0' : '1 0 0 0 1 0') +
        ' 0 0 1 ' +
        tx +
        ' ' +
        ty +
        ' ' +
        z +
        '" printable="1"/>';
      config +=
        '<model_instance><metadata key="object_id" value="' +
        id +
        '"/><metadata key="instance_id" value="0"/><metadata key="identify_id" value="' +
        id +
        '"/></model_instance>';
    }
    config += '</plate>';
  });
  files['3D/3dmodel.model'] = strToU8(
    model +
      '<metadata name="Application">BambuStudio-02.00.00.00</metadata>' +
      version +
      modelCredit +
      '<resources>' +
      objects +
      '</resources><build p:UUID="' +
      uuid() +
      '">' +
      build +
      '</build></model>',
  );
  files['Metadata/model_settings.config'] = strToU8(xml + '<config>' + config + '</config>');
  files['Metadata/project_settings.config'] = strToU8(
    JSON.stringify({
      version: '02.00.00.00',
      printer_model: 'Bambu Lab ' + printer.name,
      printer_variant: '0.4',
      printer_settings_id: 'Bambu Lab ' + printer.name + ' 0.4 nozzle',
      print_settings_id: '0.20mm Standard @BBL ' + (printer.process || printerId),
      layer_height: '0.2',
      enable_support: '0',
      // Avoid ZFiller errors on the thin holder walls in Bambu Studio.
      ...(parts.some(part => holderGroups.includes(part.group)) ? { detect_narrow_internal_solid_infill: '0' } : {}),
      ...strongSettings,
      line_width: '0.4',
      inner_wall_line_width: '0.4',
      outer_wall_line_width: '0.4',
      print_sequence: 'by layer',
      printable_area: ['0x0', printer.w + 'x0', printer.w + 'x' + printer.d, '0x' + printer.d],
      printable_height: String(printer.h),
      bed_exclude_area: printer.corner ? ['0x0', '18x0', '18x28', '0x28'] : [],
      ...(printer.wrap
        ? {
            wrapping_exclude_area:
              printerId === 'P2S'
                ? ['153x256', '216x256', '216x235', '153x235']
                : [
                    printer.wrap[0] + 'x' + printer.wrap[1],
                    printer.wrap[2] + 'x' + printer.wrap[1],
                    printer.wrap[2] + 'x' + printer.wrap[3],
                    printer.wrap[0] + 'x' + printer.wrap[3],
                  ],
          }
        : {}),
      nozzle_diameter: printer.dual ? ['0.4', '0.4'] : ['0.4'],
      filament_map: ['1'],
      ...(printer.dual
        ? {
            extruder_type: ['Direct Drive', 'Direct Drive'],
            printer_extruder_id: ['1', '2'],
            print_extruder_id: ['1', '2'],
            printer_extruder_variant: ['Direct Drive Standard', 'Direct Drive Standard'],
            print_extruder_variant: ['Direct Drive Standard', 'Direct Drive Standard'],
            default_nozzle_volume_type: ['Standard', 'Standard'],
            nozzle_volume_type: ['Standard', 'Standard'],
            extruder_offset: ['0x0', '0x0'],
            extruder_printable_area: [
              '0x0,' +
                (printer.toolW || printer.w) +
                'x0,' +
                (printer.toolW || printer.w) +
                'x' +
                printer.d +
                ',0x' +
                printer.d,
              printer.dual[0],
            ],
            extruder_printable_height: [String(printer.toolH || printer.h), String(printer.dual[1])],
          }
        : {}),
      filament_colour: ['#B97855'],
      default_filament_colour: ['#B97855'],
      filament_type: ['PLA'],
      filament_settings_id: [
        printer.corner
          ? 'Generic PLA'
          : 'Generic PLA @BBL ' + printerId + (printerId === 'X2D' ? ' 0.4 nozzle' : ''),
      ],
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
  // Reject malformed package XML before the download reaches the slicer.
  const parser = new DOMParser();
  for (const key of [
    '3D/3dmodel.model',
    'Metadata/model_settings.config',
    '3D/_rels/3dmodel.model.rels',
  ]) {
    const doc = parser.parseFromString(strFromU8(files[key]), 'application/xml');
    if (doc.querySelector('parsererror')) throw Error('Invalid project XML in ' + key);
  }
  return zipSync(files);
}
