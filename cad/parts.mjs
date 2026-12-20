// Dimensions in mm. Board front at Y=0, positive Z up. Printable clip lies on Z=0.
import { drawRoundedRectangle as rr, makeCylinder as cyl, makeBox, draw, measureVolume } from 'replicad';
const along = [0, -1, 0];
const disk = (x, y, z, r, h) => cyl(r, h, [x, y, z], along);
const xy = (w, d, r, h, x, y, z) => rr(w, d, r).sketchOnPlane('XY', [x, y, z]).extrude(h);
const xz = (w, h, r, t, x, y, z) => rr(w, h, r).sketchOnPlane('XZ', [x, y, z]).extrude(t);
const box = (x, y, z, w, d, h) => makeBox([x, y, z], [x + w, y + d, z + h]);
const edge = (body, r, plane) => body.chamfer(r, (f) => f.parallelTo(plane));
const base = 3;
function key(g) {
  const r = g.slotW / 2 - g.sidePlay,
    t = 2 * r * Math.cos(Math.PI / 8);
  const neck = g.boardT + base + g.backPlay,
    bar = g.slotH - g.slotW + 1;
  // Flat octagonal spindle. Only the flange sits in the pocket.
  const points = Array.from({ length: 8 }, (_, n) => {
    let a = ((n + 0.5) * Math.PI) / 4;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  let p = draw(points.shift());
  for (const pt of points) p = p.lineTo(pt);
  let stem = p
    .close()
    .sketchOnPlane('XZ', [0, neck + 0.55, t / 2])
    .extrude(neck + 1.1);
  let tail = xy(bar, 3, 0.8, t, 0, neck + 1.5, 0).chamfer(0.24, (f) => f.inPlane('XY', t));
  let head = rr(17.4, 2.4, 0.75)
    .translate(0, -1.2)
    .fuse(rr(13.6, 10, 2).translate(0, -6.8));
  for (const x of [-7, 7]) head = head.cut(rr(2.6, 4.6, 1.25).translate(x, -6.8));
  let grip = head.sketchOnPlane('XY').extrude(t);
  return grip.fuse(stem).fuse(tail);
}
function backplate({ W, H, span, anchor, kind }, g) {
  // Flat foot with 45 degree ends. Keep the two upper corners round.
  const a = W / 2;
  const foot = draw([-a + 2, 0])
    .lineTo([a - 2, 0])
    .lineTo([a, 2])
    .lineTo([a, 9])
    .lineTo([-a, 9])
    .lineTo([-a, 2])
    .close();
  const outline = rr(W, H, 7)
    .translate(0, H / 2)
    .fuse(foot);
  let plate = edge(outline.sketchOnPlane('XZ').extrude(base), 0.45, 'XZ');
  const z = H - anchor;
  for (const x of span ? [-span / 2, span / 2] : [0]) {
    // Open saddle with a sloping underside. No suspended ring or stop pins.
    const wedge = draw([-2.8, z - 14.7])
      .lineTo([-5.5, z - 11.65])
      .lineTo([-5.5, z + 4])
      .lineTo([-2.8, z + 4])
      .close()
      .sketchOnPlane('YZ', [x - 11.65, 0, 0])
      .extrude(23.3);
    const opening = disk(x, -2.5, z, 9.65, 4).fuse(box(x - 9.65, -6, z, 19.3, 4, 12));
    const lip = wedge.cut(opening).chamfer(0.28, (f) => f.inPlane('XZ', [0, -5.5, 0]));
    plate = plate.fuse(lip);
    const half = (g.slotW / 2 - g.sidePlay) * Math.cos(Math.PI / 8);
    const stop = box(x + 5.6, -5.1, z - 10, 4.4, 2.4, 10 - half - 0.13).chamfer(0.24, (f) =>
      f.inPlane('XZ', [0, -5.1, 0]),
    );
    plate = plate.fuse(stop);
    // Tangent 45 degree roof above the original insertion envelope.
    const r = (g.slotW + 0.5) / 2,
      top = z + (g.slotH - g.slotW) / 2;
    const shoulder = top + r * (Math.SQRT2 - 1);
    const low = 2 * z - top;
    const roof = draw([-r, low])
      .threePointsArcTo([r, low], [0, low - r])
      .lineTo([r, shoulder])
      .lineTo([0, shoulder + r])
      .lineTo([-r, shoulder])
      .close()
      .sketchOnPlane('XZ', [x, 1, 0])
      .extrude(7);
    plate = plate.cut(roof);
  }
  if (span >= 65 && H >= 36) {
    const relief = draw([1, 7])
      .lineTo([-0.85, 7])
      .lineTo([-0.85, H - 8])
      .lineTo([1, H - 6])
      .close()
      .sketchOnPlane('YZ', [-(span - 34) / 2, 0, 0])
      .extrude(span - 34);
    plate = plate.cut(relief);
  }
  return plate;
}
function body({ W, H, D, kind }, p) {
  const h = H - 28,
    d = D - 1.6,
    mid = -D + d / 2;
  if (kind === 'bin' || kind === 'tray') {
    const t = p.wall,
      b = kind === 'bin' ? h : p.rim;
    let shell = xy(W, d, 8, b, 0, mid, 0);
    // Open at the back, where the common mounting plate forms the fourth wall.
    const cavity = xy(W - 2 * t, d - t + 10, 8 - t, b, 0, mid + (10 + t) / 2, t);
    shell = shell.cut(cavity);
    if (kind === 'bin')
      shell = shell.cut(xz(Math.min(W * 0.46, 54), 18, 7, t + 2, 0, -D + t + 1, b + 1));
    shell = shell.chamfer(0.38, (f) => f.inPlane('XY', b));
    const step = (W - t) / (p.dividers + 1);
    for (let n = 1; n <= p.dividers; n++) {
      const x = -W / 2 + t / 2 + step * n;
      const thick = Math.min(t, 1.8);
      const divider = box(
        x - thick / 2,
        -D + t - 0.35,
        t - 0.4,
        thick,
        D - t - 1.65,
        b - t - (kind === 'bin' ? 8.1 : 0.7),
      );
      shell = shell.fuse(divider);
    }
    return shell;
  }
  if (kind === 'cup') {
    const y = -D + W / 2;
    let cup = cyl(W / 2, h, [0, y, 0]).fuse(box(-W * 0.28, y, 0, W * 0.56, -y - 1.5, h));
    return cup.cut(cyl(W / 2 - p.wall, h, [0, y, p.wall])).chamfer(0.5, (f) => f.inPlane('XY', h));
  }
  if (kind === 'rack' || kind === 'driver') {
    let rail = xy(W, d, 7, p.shelf, 0, mid, 0);
    for (let n = 0; n < p.count; n++)
      rail = rail.cut(
        cyl(p.hole / 2, p.shelf + 2, [(n - (p.count - 1) / 2) * (p.hole + p.bridge), mid - 1, -1]),
      );
    return rail.chamfer(0.8, (f) => f.inPlane('XY', p.shelf));
  }
  if (kind === 'shelf') {
    let ledge = xy(W, d, 7, p.wall, 0, mid, 0).chamfer(0.4, (f) => f.inPlane('XY', p.wall));
    ledge = ledge.fuse(edge(xy(W - 15, 4, 1.8, 4.6, 0, -D + 3, p.wall - 0.6), 0.35, 'XY'));
    for (const x of [-W / 2 + 6, W / 2 - 9]) {
      const support = draw([-D + 10, p.wall - 0.6])
        .lineTo([-D + 10, p.wall + 2])
        .lineTo([-2, Math.min(H - 26, p.wall + 16)])
        .lineTo([-2, p.wall - 0.6])
        .close();
      ledge = ledge.fuse(support.sketchOnPlane('YZ', [x, 0, 0]).extrude(3));
    }
    return ledge;
  }
  if (kind === 'drill') {
    const thick = p.shelf + 3;
    let block = xy(W, d, 7, thick, 0, mid, 0);
    const step = D - 14;
    for (let n = 0; n < p.count; n++) {
      const radius = (p.hole + p.increment * n + p.play) / 2;
      block = block.cut(cyl(radius, thick, [(n - (p.count - 1) / 2) * step, mid - 1, 3]));
    }
    return block.chamfer(0.45, (f) => f.inPlane('XY', thick));
  }
  if (kind === 'cable' || kind === 'pliers') {
    const cable = kind === 'cable',
      gap = cable ? p.hole + 0.8 : p.gap;
    const step = cable ? p.hole + 15 : p.gap + 11;
    let comb = xy(W, d, 7, p.shelf, 0, mid, 0);
    for (let n = 0; n < p.count; n++) {
      const x = (n - (p.count - 1) / 2) * step,
        y = cable ? mid - 1 : -10 - gap / 2;
      const mouth = box(x - gap / 2, -D - 1, -1, gap, D + y + 1, p.shelf + 2);
      const seat = cyl(gap / 2 + (cable ? 2 : 0), p.shelf + 2, [x, y, -1]);
      comb = comb.cut(mouth.fuse(seat));
    }
    return comb.chamfer(0.6, (f) => f.inPlane('XY', p.shelf));
  }
  if (kind === 'gauge') {
    // Open through the bottom for a sliding beam, scale visible from the front.
    const outer = xy(p.gap + 6, d, 4, p.rise, 0, mid, 0);
    const pocket = box(-p.gap / 2, -D + 3, -1, p.gap, p.D + 2, p.rise + 2);
    const window = box(-p.gap / 4, -D - 1, -1, p.gap / 2, 6, p.rise + 2);
    return outer.cut(pocket.fuse(window)).chamfer(0.45, (f) => f.inPlane('XY', p.rise));
  }
  if (['hammer', 'peg', 'jhook', 'slope', 'twin'].includes(kind)) {
    const heavy = kind === 'hammer',
      t = heavy ? 13 : 8;
    const lift = kind === 'slope' ? p.rise : 0;
    const tip = heavy ? 23 : kind === 'peg' ? 10 : kind === 'slope' ? t + lift : p.rise;
    const outline = draw([-1, 0])
      .lineTo([-D, 0])
      .lineTo([-D, tip])
      .lineTo([-D + 6, tip]);
    // Omit an exactly collinear point before breaking the edges.
    if (kind !== 'slope' || 3 * (lift - 1) !== D - 22) outline.lineTo([-D + 9, t + lift - 1]);
    const profile = outline
      .lineTo([-13, t])
      .lineTo([-1, heavy ? 27 : 18])
      .close()
      .chamfer(0.85);
    const arm = (x) =>
      profile
        .clone()
        .sketchOnPlane('YZ', [x - p.arm / 2, 0, 0])
        .extrude(p.arm);
    const offset = heavy ? (p.gap + p.arm) / 2 : kind === 'twin' ? W / 4 : 0;
    return offset ? arm(-offset).fuse(arm(offset)) : arm(0);
  }
  if (kind === 'hook') {
    const arm = (x) =>
      draw([-1, 0])
        .lineTo([-D, 0])
        .lineTo([-D, p.rise])
        .lineTo([-D + 7, p.rise])
        .lineTo([-D + 7, 8])
        .lineTo([-15, 8])
        .lineTo([-1, 20])
        .close()
        .chamfer(1.5)
        .sketchOnPlane('YZ', [x, 0, 0])
        .extrude(p.arm);
    return arm(-p.gap / 2 - p.arm).fuse(arm(p.gap / 2));
  }
  throw Error('Unsupported holder');
}
export function generate({ i, g, d }) {
  if (i.kind === 'clip') return key(g);
  const plate = backplate({ ...d, kind: i.kind }, g);
  if (['test', 'plate'].includes(i.kind)) return plate;
  return plate.fuse(body({ ...d, kind: i.kind }, i.p));
}
export function triangulate(solid) {
  const { vertices, triangles } = solid.mesh({ tolerance: 0.035, angularTolerance: 0.18 });
  const v = [],
    f = [],
    idx = [],
    byPoint = new Map();
  for (let n = 0; n < vertices.length; n += 3) {
    const p = Array.from(vertices.slice(n, n + 3), (x) => +x.toFixed(6)),
      key = p.join(',');
    if (!byPoint.has(key)) byPoint.set(key, v.push(p) - 1);
    idx.push(byPoint.get(key));
  }
  for (let n = 0; n < triangles.length; n += 3) {
    const face = [idx[triangles[n]], idx[triangles[n + 1]], idx[triangles[n + 2]]];
    if (new Set(face).size === 3) f.push(face);
  }
  return { v, f };
}
