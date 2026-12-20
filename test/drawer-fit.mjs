import assert from 'node:assert/strict';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate } from '../cad/parts.mjs';

setOC(await init({ print() {} }));
const { drawerWall, cadSpec, newItem } = new Function(
  fs.readFileSync('src/model.js','utf8') + ';return {drawerWall,cadSpec,newItem}',
)();
const { grid, items } = drawerWall();
assert.equal(items.length, 6);
for (const [width, height, D, play, dividers] of [
  [2, 1, 80, 0.45, 0],
  [2, 1, 48, 0.25, 4],
  [5, 3, 150, 0.8, 2],
]) {
  const item = { ...newItem('drawer'), p: { width, height, D, play, dividers } };
  const housing = generate(cadSpec(item, grid));
  const bin = generate(cadSpec({ ...item, insert: true }, grid));
  for (const travel of [0, D / 2, D]) {
    const overlap = housing.intersect(bin.clone().translate(0, -travel, 2));
    assert(Math.abs(measureVolume(overlap)) < 1e-6, 'Drawer interferes at ' + travel + ' mm');
  }
}
console.log('Drawer clearance passed for 9 positions');
