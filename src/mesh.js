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
  verifyMesh({ v, f });
  return { v, f };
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
    if (!(Math.hypot(nx, ny, nz) > 1e-8)) throw Error('Entartetes Dreieck');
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
    '</metadata><metadata name="Application">Rasterwerk</metadata>' +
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
