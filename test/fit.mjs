import init from 'replicad-opencascadejs';
import { setOC } from 'replicad';
import { generate, triangulate } from '../cad/parts.mjs';
import { checkOverhang } from './overhang.mjs';
import * as fflate from 'fflate';
import fs from 'node:fs';
import assert from 'node:assert/strict';
setOC(await init({ print() {} }));
const {
  gridDefault: g,
  fitProfiles,
  fitName,
  newItem,
  cadSpec,
  verifyMesh,
  make3mf,
  validate,
  workshop,
} = new Function(
  'fflate',
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {gridDefault,fitProfiles,fitName,newItem,cadSpec,verifyMesh,make3mf,validate,workshop}',
)(fflate);
const out = 'work/fit7';
fs.mkdirSync(out, { recursive: true });
const old = workshop();
for (const i of old.items)
  if (['peg', 'jhook', 'slope', 'twin'].includes(i.kind)) {
    delete i.p.count;
    delete i.p.spacing;
  }
validate(old);
assert.equal(old.items.find((i) => i.kind === 'peg').p.count, 1);
async function part(i, grid, name) {
  const spec = cadSpec(i, grid),
    solid = generate(spec),
    mesh = triangulate(solid);
  verifyMesh(mesh);
  checkOverhang(mesh);
  const depth = Math.max(...mesh.v.map((v) => v[1])) - Math.min(...mesh.v.map((v) => v[1]));
  assert(Math.abs(depth - spec.d.D) < 0.001);
  fs.writeFileSync(out + '/' + name + '-std.step', new Uint8Array(await solid.blobSTEP().arrayBuffer()));
  fs.writeFileSync(out + '/' + name + '.3mf', make3mf(mesh, name));
  console.log(name, spec.d.W, depth.toFixed(2), mesh.f.length);
  return mesh;
}
const seat = await part(newItem('test'), g, 'test');
for (const [name, settings] of Object.entries(fitProfiles)) {
  const grid = { ...g, ...settings };
  assert.equal(fitName(grid), name);
  const mesh = await part(newItem('clip'), grid, name);
  assert.equal(Math.min(...mesh.v.map((p) => p[1])), -7.5);
  assert.deepEqual(triangulate(generate(cadSpec(newItem('test'), grid))), seat);
}
for (const k of ['peg', 'jhook', 'slope', 'twin']) {
  const item = newItem(k);
  item.p.count = k === 'twin' ? 4 : 8;
  item.p.spacing = 0.5;
  const mesh = await part(item, g, k);
  assert.equal(cadSpec(item, g).d.W, 158);
}
