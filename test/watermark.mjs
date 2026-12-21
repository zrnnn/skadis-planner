import { checkSlottedClip, checkOverhang } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { newItem, gridDefault, cadSpec, verifyMesh } = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {newItem,gridDefault,cadSpec,verifyMesh}',
)();
for (const flat of [true, false]) {
  for (const [kind, slotW, sidePlay] of [
    ['test', 5, 0.3],
    ['clip', 5, 0.3],
    ['clip', 4, 0.4],
    ['clip', 7, 0.15],
    ['bin', 5, 0.3],
    ['cup', 5, 0.3],
    ['tray', 5, 0.3],
  ]) {
    const i = newItem(kind);
    if ('wall' in i.p) i.p.wall = 1.2;
    const spec = cadSpec(i, { ...gridDefault, flat, slotW, sidePlay });
    const solid = generate(spec),
      mesh = triangulate(solid);
    console.log(flat, kind, slotW, mesh.v.length);
    if (flat && kind === 'clip') checkSlottedClip(mesh,spec.g); else checkOverhang(mesh);
    if (Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) > 0.005) throw Error('Volume');
    if (mesh.v.filter((v) => Math.abs(v[1] + 0.4) < 1e-5).length < 10) throw Error('Missing engraving');
    solid.delete();
  }
}
