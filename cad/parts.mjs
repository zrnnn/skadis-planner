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
  let tail = edge(xy(bar, 3, 0.8, t, 0, neck + 1.5, 0), 0.24, 'XY');
  let head = rr(17.4, 2.4, 0.75)
    .translate(0, -1.2)
    .fuse(rr(13.6, 10, 2).translate(0, -6.8));
  for (const x of [-7, 7]) head = head.cut(rr(2.6, 4.6, 1.25).translate(x, -6.8));
  let grip = head.sketchOnPlane('XY').extrude(t);
  return grip.fuse(stem).fuse(tail);
}
function backplate({ W, H, span, anchor, kind }, g) {
  let plate = edge(xz(W, H, Math.min(7, W / 4), base, 0, 0, H / 2), 0.5, 'XZ');
  const z = H - anchor;
  for (const x of span ? [-span / 2, span / 2] : [0]) {
    // Build material only around the seat. Full 3 mm load path behind the key.
    const lip = disk(x, -2.8, z, 11.65, 2.7)
      .cut(disk(x, -2.6, z, 9.65, 3.2))
      .chamfer(0.32, (f) => f.inPlane('XZ', [0, -5.5, 0]));
    plate = plate.fuse(lip);
    const half = (g.slotW / 2 - g.sidePlay) * Math.cos(Math.PI / 8);
    for (const s of [-1, 1]) {
      const stop = disk(x + s * 7, -2.7, z - s * (half + 1.53), 1.4, 2.4).chamfer(0.24, (f) =>
        f.inPlane('XZ', [0, -5.1, 0]),
      );
      plate = plate.fuse(stop);
    }
    const w = g.slotW + 0.5;
    plate = plate.cut(xz(w, g.slotH + 0.5, w / 2 - 0.001, 6, x, 1, z));
  }
  // Blind rear relief preserves a continuous perimeter and both anchor lands.
  if (span >= 65 && H >= 36) {
    plate = plate.cut(xz(span - 34, H - 14, 6, 1.85, 0, 1, H / 2));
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
    let ledge = edge(xy(W, d, 7, p.wall, 0, mid, 0), 0.4, 'XY');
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
        .fillet(2.2)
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
