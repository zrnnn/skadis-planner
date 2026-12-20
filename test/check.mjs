import { checkOverhang, checkDrawer } from './overhang.mjs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate, drawerMesh } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
import * as fflate from 'fflate';
import fs from 'node:fs';
import assert from 'node:assert/strict';

const {
  example,
  validate,
  gridDefault,
  holes,
  params,
  types,
  newItem,
  cadSpec,
  make3mf,

  verifyMesh,
  library,
  dims,
  newBoard,
  fits,
  bounds,
} = new Function(
  'fflate',
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {example,validate,gridDefault,holes,params,types,newItem,cadSpec,make3mf,verifyMesh,library,dims,newBoard,fits,bounds}',
)(fflate);
let P = validate(example()),
  g = gridDefault;
console.log(P.items.map((i) => [i.kind, i.x, i.y, dims(i, g).span]));
assert.equal(P.items.length, 7);
for (let w of [360, 560, 760]) {
  const { list, rows } = holes(newBoard(w), g);
  console.log(w, list.length);
  assert.equal(list.length, (27 * w) / 40 - 14);
  assert.equal(rows.length, 27);
  assert.equal(rows[0][0].x, 40);
  assert.equal(rows[1][0].x, 20);
  assert.equal(rows[1][0].y, 40);
  assert.equal(rows[2][0].y, 60);
  assert.equal(list.filter((h) => h.blocked).length, 4);
}
assert.equal(fits({ ...P.items[0], x: 40, y: 20 }, P), false);
assert.equal(fits({ ...P.items[0], id: 'dup' }, P), false);
assert.equal(fits({ ...P.items[0], x: 155 }, P), false);
assert.throws(() => validate({ ...P, boards: [...P.boards, newBoard()] }));
for (let N of [3, 4]) {
  let B = Array.from({ length: N }, (_, i) => ({
    ...newBoard(),
    x: 760 * (i % (N === 3 ? 3 : 2)),
    y: 560 * Math.floor(i / (N === 3 ? 3 : 2)),
  }));
  validate({ ...P, items: [], boards: B });
}
const out = 'build';
fs.mkdirSync(out, { recursive: true });
const cache = {};
let pass = 0;
for (let kind of [...library, 'test', 'clip']) {
  for (let m of ['std', 'min', 'max', 'custom']) {
    const i = newItem(kind),
      gg = { ...g };
    if (m === 'custom')
      Object.assign(gg, {
        slotW: 5.2,
        slotH: 14.8,
        pitch: 36.4,
        boardT: 4.8,
        sidePlay: 0.25,
        backPlay: 0.6,
      });
    else if (m !== 'std') for (let k in i.p) i.p[k] = types[kind].params[k][m === 'min' ? 1 : 2];
    const key = kind + '-' + m;
    const solid = generate(cadSpec(i, gg));
    const mesh = triangulate(solid);
    if (i.kind === 'drawer') {
        mesh.bin = drawerMesh(cadSpec(i, gg));
        verifyMesh(mesh.bin);
        checkDrawer(mesh);
      } else checkOverhang(mesh);
    assert(Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) < 0.005);
    if (m === 'std')
      fs.writeFileSync(out + '/' + key + '.step', new Uint8Array(await solid.blobSTEP().arrayBuffer()));
    console.log(key, mesh.v.length, mesh.f.length, verifyMesh(mesh).toFixed(2));
    const d = dims(i, gg);
    assert(
      Math.abs(
        Math.max(...mesh.v.map((v) => v[1])) - (kind === 'clip' ? 3 + gg.boardT + gg.backPlay + 3 : 0),
      ) < 0.001,
    );
    assert(Math.abs(Math.min(...mesh.v.map((v) => v[2]))) < 0.001);
    assert(Math.abs(Math.max(...mesh.v.map((v) => v[2])) - d.H) < 0.001);
    if (kind !== 'clip')
      for (const sign of [-1, 1])
        assert(
          mesh.v.some(
            ([x, y, z]) =>
              Math.abs(x - sign * (d.span / 2 + (gg.slotW + 0.5) / 2)) < 0.001 && z > d.H - 24,
          ),
        );
    fs.writeFileSync(out + '/' + key + '.3mf', make3mf(kind === 'drawer' ? {v:mesh.v.map(([x,y,z])=>[x,z,-y]),f:mesh.f} : mesh, kind));
    if (m === 'std') cache[kind] = mesh;
    pass++;
  }
}
const plate = cadSpec(newItem('bin'), g);
plate.i.kind = 'plate';
fs.writeFileSync(
  out + '/plate-std.step',
  new Uint8Array(await generate(plate).blobSTEP().arrayBuffer()),
);
fs.writeFileSync(out + '/default.json', JSON.stringify(cache));
console.log(pass + ' exports passed');
