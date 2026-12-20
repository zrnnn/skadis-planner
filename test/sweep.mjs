import fs from 'node:fs';
import { createOpenSCAD } from 'openscad-wasm-prebuilt';
const { source, newItem, types, gridDefault, readMesh, library } = new Function(
  'SCAD',
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {source,newItem,types,gridDefault,readMesh,library}',
)(fs.readFileSync('src/halter.scad', 'utf8'));
let seed = 12345678;
const rng = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
let bad = 0,
  count = 0;
for (let kind of library)
  for (let n = 0; n < 28; n++) {
    const i = newItem(kind),
      g = { ...gridDefault };
    if (n % 2)
      Object.assign(g, {
        pitch: 30 + Math.round(rng() * 200) / 10,
        sidePlay: 0.18 + Math.round(rng() * 30) / 100,
        slotW: 5.25,
        boardT: 4.7,
        backPlay: 0.32,
      });
    for (const [k, [name, m, M, , s = 1]] of Object.entries(types[kind].params))
      i.p[k] = Number((m + s * Math.round((rng() * (M - m)) / s)).toFixed(2));
    const mod = (
      await createOpenSCAD({
        print() {},
        printErr(s) {
          if (/^ERROR|^WARNING/.test(s)) console.warn(s);
        },
      })
    ).getInstance();
    mod.FS.writeFile('/i.scad', source(i, g));
    try {
      if (mod.callMain(['--backend=Manifold', '-o', '/part.off', '/i.scad'])) throw Error('CAD');
      const mesh = readMesh(mod.FS.readFile('/part.off', { encoding: 'utf8' }));
      const xy = mesh.v.filter((v) => v[1] > 0);
      if (!xy.length || new Set(mesh.v.map((p) => p.join(','))).size !== mesh.v.length)
        throw Error('Geometrie');
    } catch (e) {
      console.error(kind, i.p, g.pitch, e.message);
      bad++;
    }
    count++;
  }
console.log(count, 'Modelle,', bad, 'Fehler');
process.exitCode = Number(bad > 0);
