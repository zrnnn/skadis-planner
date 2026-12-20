import { checkOverhang, checkDrawer } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate, drawerMesh } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { cadSpec, newItem, types, gridDefault, verifyMesh, library } = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {cadSpec,newItem,types,gridDefault,verifyMesh,library}',
)();
let seed = 12345678;
const rng = () => {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
let bad = 0,
  count = 0;
for (let kind of library.filter(
  (k) => !process.argv.slice(2).length || process.argv.slice(2).includes(k),
))
  for (let n = 0; n < Number(process.env.SAMPLES || 28); n++) {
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
    try {
      const solid = generate(cadSpec(i, g)),
        mesh = triangulate(solid);
      if (i.kind === 'drawer') {
        mesh.bin = drawerMesh(cadSpec(i, g));
        verifyMesh(mesh.bin);
        checkDrawer(mesh);
      } else checkOverhang(mesh);
      if (Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) > 0.005) throw Error('Volume mismatch');
      if (new Set(mesh.v.map((p) => p.join(','))).size !== mesh.v.length) throw Error('Geometrie');
    } catch (e) {
      console.error(kind, i.p, g.pitch, e.message);
      bad++;
    }
    count++;
  }
console.log(count, 'Modelle,', bad, 'Fehler');
process.exitCode = Number(bad > 0);
