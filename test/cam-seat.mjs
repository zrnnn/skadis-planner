import fs from 'node:fs';
import assert from 'node:assert/strict';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume, makeBox, draw } from 'replicad';
import { generate } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { gridDefault, camFits, newItem, cadSpec } = new Function(
  fs.readFileSync('src/model.js','utf8') + ';return {gridDefault,camFits,newItem,cadSpec}',
)();
const overlap = (a,b) => Math.abs(measureVolume(a.intersect(b)));
for (const boardT of [5.2, 4.77]) {
  const g = { ...gridDefault, flat:true, boardT, ...camFits.Tight };
  const seat = cadSpec(newItem('test'),g);
  const holder = generate(seat).translateZ(seat.d.anchor-seat.d.H);
  const r=g.slotW/2, a=(g.slotH-g.slotW)/2;
  const wall = makeBox([-15,0,-15],[15,boardT,15]).cut(
    draw([-r,a]).threePointsArcTo([r,a],[0,a+r]).lineTo([r,-a]).threePointsArcTo([-r,-a],[0,-a-r]).close().sketchOnPlane('XZ',[0,boardT+1,0]).extrude(boardT+2)
  );
  const axis = (g.slotW/2-g.sidePlay)*Math.cos(Math.PI/8);
  const key = generate(cadSpec(newItem('clip'),g)).translate(0,-2,-axis);
  for (let angle=0; angle<=90; angle+=5) {
    const part=key.clone().rotate(angle-90,[0,0,0],[0,1,0]);
    const v=overlap(part,holder);
    assert(v<1e-6,'Seat collision at '+angle+'°: '+v);
    if (!angle) assert(overlap(part,wall)<1e-6,'Board insertion blocked');
    if (angle===90) assert(overlap(part,wall)>0,'No cam engagement');
    // Simulate pushing past the seat by 0.1 mm, in both end positions and in transit.
    assert(overlap(part.translateY(0.1),holder)>1,'Insufficient shoulder at '+angle);
  }
  console.log(boardT,'mm: clear insertion, rotation and positive shoulder contact');
}
