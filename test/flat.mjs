import { checkOverhang } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { fitProfiles, library, newItem, gridDefault, cadSpec, verifyMesh } = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {fitProfiles,library,newItem,gridDefault,cadSpec,verifyMesh}',
)();
const dir = 'build/flat';
fs.mkdirSync(dir, { recursive: true });
for (const k of [...Object.keys(fitProfiles), 'test', ...library]) {
  const i = newItem(fitProfiles[k] ? 'clip' : k);
  const spec = cadSpec(i, { ...gridDefault, flat: true, ...fitProfiles[k] });
  const solid = generate(spec),
    mesh = triangulate(solid);
  checkOverhang(mesh);
  if (Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) > 0.005) throw Error('Volume');
  console.log(k, mesh.v.length, solid.boundingBox.bounds);
  fs.writeFileSync(dir + '/' + k + '.json', JSON.stringify(mesh));
  fs.writeFileSync(dir + '/' + k + '-std.step', new Uint8Array(await solid.blobSTEP().arrayBuffer()));
  solid.delete();
}
const { metalFits } = new Function(fs.readFileSync('src/model.js', 'utf8') + ';return {metalFits}')();
for (const [k, fit] of Object.entries(metalFits)) {
  const solid = generate(cadSpec(newItem('clip'), { ...gridDefault, flat: true, boardT: 0.9, ...fit }));
  const mesh = triangulate(solid);
  checkOverhang(mesh);
  verifyMesh(mesh);
  fs.writeFileSync(
    dir + '/steel-' + k + '-std.step',
    new Uint8Array(await solid.blobSTEP().arrayBuffer()),
  );
  solid.delete();
}
for (const bridgeSpan of [30, 40, 160]) {
  const solid = generate(
    cadSpec({ ...newItem('test'), p: { bridgeSpan } }, { ...gridDefault, flat: true }),
  );
  const mesh = triangulate(solid);
  checkOverhang(mesh);
  verifyMesh(mesh);
  fs.writeFileSync(
    dir + '/link' + bridgeSpan + '-std.step',
    new Uint8Array(await solid.blobSTEP().arrayBuffer()),
  );
  solid.delete();
}
