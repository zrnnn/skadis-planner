import { checkSlottedClip, checkOverhang, checkDrawer } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate, drawerMesh } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { camFits, library, newItem, gridDefault, cadSpec, verifyMesh } = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {camFits,library,newItem,gridDefault,cadSpec,verifyMesh}',
)();
function checkCam(mesh, fit, boardT) {
  const gap = boardT + 2 - { Loose: 0.59, Mid: 0.69, Tight: 0.79 }[fit];
  for (const sign of [-1, 1]) {
    const land = mesh.v.filter(([x, y]) => sign * x > 2.5 && y > 2);
    if (Math.abs(Math.min(...land.map(v => v[1])) - gap) > 1e-5)
      throw Error('Incorrect locked cam gap for ' + fit);
  }
}
const dir = 'build/flat';
fs.mkdirSync(dir, { recursive: true });
for (const k of [...Object.keys(camFits), 'test', ...library]) {
  const i = newItem(camFits[k] ? 'clip' : k);
  const spec = cadSpec(i, { ...gridDefault, flat: true, ...camFits[k] });
  const solid = generate(spec),
    mesh = triangulate(solid);
  if (i.kind === 'drawer') {
        mesh.bin = drawerMesh(spec);
        verifyMesh(mesh.bin);
        checkDrawer(mesh);
      } else if (camFits[k]) checkSlottedClip(mesh,spec.g); else checkOverhang(mesh);
  if (camFits[k]) checkCam(mesh, k, gridDefault.boardT);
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
for (const [k, fit] of Object.entries(camFits)) {
  const solid = generate(cadSpec(newItem('clip'), { ...gridDefault, flat: true, boardT: 4.77, ...fit }));
  const mesh = triangulate(solid);
  checkSlottedClip(mesh,{...gridDefault,...fit});
  verifyMesh(mesh);
  checkCam(mesh, k, 4.77);
  fs.writeFileSync(dir + '/raw-' + k + '-std.step', new Uint8Array(await solid.blobSTEP().arrayBuffer()));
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
const { example } = new Function(fs.readFileSync('src/model.js', 'utf8') + ';return {example}')();
const sample = example(),
  presets = [];
for (const i of sample.items) {
  const spec = cadSpec(i, sample.grid);
  if (JSON.stringify(spec) === JSON.stringify(cadSpec(newItem(i.kind), sample.grid))) continue;
  const solid = generate(spec),
    mesh = triangulate(solid);
  checkOverhang(mesh);
  verifyMesh(mesh);
  presets.push([spec, mesh]);
  solid.delete();
}
fs.writeFileSync(dir + '/sample.json', JSON.stringify(presets));
