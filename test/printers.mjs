import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as fflate from 'fflate';
// Validate XML separately via Bambu Studio and browser tests.
const { printers, makeProject, bedFits, bedStart } = new Function(
  'fflate',
  'DOMParser',
  fs.readFileSync('src/mesh.js', 'utf8') + ';return {printers,makeProject,bedFits,bedStart}',
)(
  fflate,
  class {
    parseFromString() {
      return {
        querySelector() {
          return null;
        },
      };
    }
  },
);
fs.mkdirSync('work/printers', { recursive: true });
const load = (k) => JSON.parse(fs.readFileSync('build/flat/' + k + '.json'));
const clip = { name: 'Flat T', mesh: load('Mid'), group: 'Clips' };
const seat = { name: 'Test', mesh: load('test'), group: 'Holders' };
const generate = (id, parts, n) => {
  const data = makeProject(parts, id);
  fs.writeFileSync('work/printers/' + n + '.3mf', data);
  const f = fflate.unzipSync(data);
  const cfg = JSON.parse(fflate.strFromU8(f['Metadata/project_settings.config']));
  const xml = fflate.strFromU8(f['Metadata/model_settings.config']);
  assert.equal(cfg.printer_model, 'Bambu Lab ' + printers[id].name);
  assert.equal(+cfg.printable_height, printers[id].h);
  assert.equal(cfg.inner_wall_line_width, '0.4');
  assert.equal(cfg.wall_loops, '4');
  assert.equal(xml.includes('key="locked" value="true"'), parts.includes(clip));
  assert(xml.includes('key="sparse_infill_pattern" value="gyroid"'));
  return xml;
};
for (const [id, p] of Object.entries(printers)) {
  const xml = generate(id, [seat, clip, clip], id);
  assert.equal(xml.match(/key="wall_loops" value="4"/g).length, 2);
  assert(xml.includes('key="wall_loops" value="3"'));
  assert(!bedFits({ W: 10, D: 10, H: p.h + 1 }, id));
  assert(!bedFits({ W: p.w, D: p.d, H: 10 }, id));
  let items = [];
  while (items.length < 500) {
    const pos = bedStart({ W: 20.1, D: 15.6, H: 5 }, p, items, 2.6);
    if (!pos) break;
    for (const a of items)
      assert(
        Math.abs(pos.x - a.x) >= (pos.w + a.w) / 2 + 2.599 ||
          Math.abs(pos.y - a.y) >= (pos.d + a.d) / 2 + 2.599,
      );
    items.push(pos);
  }
  console.log(id, items.length, 'clips per plate');
}
assert.equal(bedStart({ W: 24, D: 322, H: 10 }, printers.H2S).rotated, true);
assert.throws(() => makeProject([{ ...seat, mesh: load('shelf') }], 'A1M'), /exceeds/);
generate(
  'A1M',
  [
    { ...seat, group: 'Fit test' },
    { ...clip, group: 'Fit test', clip: true },
  ],
  'fitA1M',
);
