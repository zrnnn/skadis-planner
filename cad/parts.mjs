// Dimensions in mm. Board front at Y=0, positive Z up. Printable clip lies on Z=0.
import { drawRoundedRectangle as rr, makeCylinder as cyl, makeBox, draw, measureVolume } from 'replicad';
import { makerPlate, makerClip } from './watermark.mjs';
import { brace } from './brace.mjs';
const along = [0, -1, 0];
const disk = (x, y, z, r, h) => cyl(r, h, [x, y, z], along);
const xy = (w, d, r, h, x, y, z) => rr(w, d, r).sketchOnPlane('XY', [x, y, z]).extrude(h);
const xz = (w, h, r, t, x, y, z) => rr(w, h, r).sketchOnPlane('XZ', [x, y, z]).extrude(t);
const box = (x, y, z, w, d, h) => makeBox([x, y, z], [x + w, y + d, z + h]);
const edge = (body, r, plane) => body.chamfer(r, (f) => f.parallelTo(plane));
const base = 3;
function key(g, mark) {
  const r = g.slotW / 2 - g.sidePlay,
    t = 2 * r * Math.cos(Math.PI / 8);
  const neck = g.boardT + (g.flat ? 2 : base) + g.backPlay,
    bar = g.slotH - g.slotW + 1;
  // Flat octagonal spindle. Only the flange sits in the pocket.
  const points = Array.from({ length: 8 }, (_, n) => {
    let a = ((n + 0.5) * Math.PI) / 4;
    return [r * Math.cos(a), r * Math.sin(a)];
  });
  if (g.flat && g.boardT >= 2) {
    // Use the full spindle envelope when horizontal, retaining the existing
    // print height and stop. All points stay within the rotation circle.
    points.splice(4, 0, [-r, 0]);
    points.push([r, 0]);
  }
  let p = draw(points.shift());
  for (const pt of points) p = p.lineTo(pt);
  let stem = p
    .close()
    .sketchOnPlane('XZ', [0, neck + 0.55, t / 2])
    .extrude(neck + 1.1);
  let head, tail;
  if (g.flat) {
    // Rounded SKÅDIS paddle inside the existing Ø21.3 pocket. Preserve the thin-steel grip.
    head = g.boardT >= 2 ? rr(20.2, 5, 1.05).translate(0, -2.5) : draw([-7.75, 0])
      .lineTo([7.75, 0])
      .lineTo([10.605, -3])
      .lineTo([-10.605, -3])
      .close()
      .fillet(0.42);
    // Octagonal stadium fits through the rounded slot, with a bevel on the leading end.
    const a = (g.slotH - g.slotW) / 2,
      h = t / 2,
      q = h * (Math.SQRT2 - 1);
    // A narrow custom wing may not have room for the entire 45° ramp.
    // Bring the wing face forward by the excess, keeping the locked gap.
    const inner = g.slotW / 2 - 0.5;
    const width = Math.min(2.1, a - inner + q * 0.5);
    const height = Math.min(2.1, t - 0.55);
    const rise = 0.71 + 0.4 * g.backPlay + (g.camLift ?? 0);
    const ramp = Math.min(rise, width * 0.44, height * 0.44);
    const advance = g.boardT >= 2 ? rise - ramp : 0;
    tail = draw([-a - q, 0])
      .lineTo([a + q, 0])
      .lineTo([a + h, h - q])
      .lineTo([a + h, h + q])
      .lineTo([a + q, t])
      .lineTo([-a - q, t])
      .lineTo([-a - h, h + q])
      .lineTo([-a - h, h - q])
      .close()
      .sketchOnPlane('XZ', [0, neck + 5, 0])
      .extrude(5 + advance)
      .chamfer(1.2, (f) => f.inPlane('XZ', [0, neck + 5, 0]));
    // Clockwise cams on the trailing half of each wing. As the slot edge
    // sweeps across the 45 degree lead-in it reaches a flat bearing land.
    // The thin steel system has a different fit and no compressible facing.
    if (g.boardT >= 2) {
      for (const sign of [-1, 1]) {
        const y = neck - rise;
        const pad = box(sign > 0 ? inner : -inner - width, y,
          h + sign * 0.24 - height / 2, width, rise + 0.15, height)
          .chamfer(ramp, f => f.inPlane('XZ', [0, y, 0]));
        tail = tail.fuse(pad);
      }
    }
  } else {
    tail = xy(bar, 3, 0.8, t, 0, neck + 1.5, 0).chamfer(0.24, (f) => f.inPlane('XY', t));
    head = rr(17.4, 2.4, 0.75)
      .translate(0, -1.2)
      .fuse(rr(13.6, 5.7, 1.3).translate(0, -4.65));
    for (const x of [-7, 7]) head = head.cut(rr(2.6, 3.2, 1.2).translate(x, -4.85));
  }
  let grip = head.sketchOnPlane('XY').extrude(t);
  if (g.flat && g.boardT >= 2) {
    // Raised on the print-up side only. A broad shoulder bears on both slot
    // edges even during insertion, while the lower edge clears the existing stop.
    const top = Math.max(7.2, g.slotW + 1.2);
    const shoulder = xy(14, 5, 1.05, top, 0, -2.5, 0)
      .fillet(0.65, f => f.inPlane('XY', top));
    grip = grip.fillet(0.55, f => f.inPlane('XY', t)).fuse(shoulder);
    // Flat blade centered on the spindle. Leave 3 mm to the seat.
    // The slot roof bridges 6.4 mm when printed in the supplied orientation.
    grip = grip.cut(box(-3.2, -5.2, t / 2 - 0.7, 6.4, 2.2, 1.4));
  }
  // A recessed letter on the upward print face stays readable off the plate.
  const paths = {
    L: [
      [-1.6, 1.9],
      [-0.65, 1.9],
      [-0.65, -1],
      [1.6, -1],
      [1.6, -1.9],
      [-1.6, -1.9],
    ],
    M: [
      [-2, -1.9],
      [-2, 1.9],
      [-1.1, 1.9],
      [0, 0.3],
      [1.1, 1.9],
      [2, 1.9],
      [2, -1.9],
      [1.1, -1.9],
      [1.1, 0.35],
      [0, -1.2],
      [-1.1, 0.35],
      [-1.1, -1.9],
    ],
    T: [
      [-1.9, 1.9],
      [1.9, 1.9],
      [1.9, 1],
      [0.48, 1],
      [0.48, -1.9],
      [-0.48, -1.9],
      [-0.48, 1],
      [-1.9, 1],
    ],
    C: [
      [-1.6, -1.9],
      [-1.6, 1.9],
      [1.6, 1.9],
      [1.6, 1],
      [-0.65, 1],
      [-0.65, -1],
      [1.6, -1],
      [1.6, -1.9],
    ],
  };
  const [first, ...rest] = (paths[mark] || paths.C).map(([x, y]) =>
    g.flat ? [x * 1.35, y * 0.55] : [x, y],
  );
  const letter = draw(first);
  for (const pt of rest) letter.lineTo(pt);
  grip = grip.cut(
    letter
      .close()
      .sketchOnPlane('XY', [0, g.flat ? (g.boardT >= 2 ? -2.5 : -1.5) : -4.85, (g.flat && g.boardT >= 2 ? Math.max(7.2, g.slotW + 1.2) : t) - 0.5])
      .extrude(1),
  );
  return makerClip(grip, t).fuse(stem).fuse(tail);
}
function backplate({ W, H, span, anchor, kind, vertical }, g) {
  // Flat foot with 45 degree ends. Keep the two upper corners round.
  const a = W / 2;
  const foot = draw([-a + 2, 0])
    .lineTo([a - 2, 0])
    .lineTo([a, 2])
    .lineTo([a, 9])
    .lineTo([-a, 9])
    .lineTo([-a, 2])
    .close();
  const outline = rr(W, H, kind === 'drawer' ? 4 : 7)
    .translate(0, H / 2)
    .fuse(foot);
  let plate = kind === 'drawer' ? xz(W,H,3.2,base,0,0,H/2) : edge(outline.sketchOnPlane('XZ').extrude(base), 0.45, 'XZ');
  for (const dx of span ? [-span / 2, span / 2] : [0]) {
    const x = vertical ? 0 : dx;
    const z = H - anchor - (vertical ? dx + span / 2 : 0);
    const half = (g.slotW / 2 - 0.28) * Math.cos(Math.PI / 8);
    if (g.flat) {
      const pocket = kind === "drawer" ? disk(x,-2,z,10.65,2) : disk(x, -2, z, 10.65, 2).fuse(box(x - 10.65, -4, z, 21.3, 2, 16));
      plate = plate.cut(pocket).fuse(box(x + 5.6, -3, z - 10, 4.4, 1.2, 10 - half - 0.13));
    } else {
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
      // The same physical seat accepts all three spindle sizes.
      const stop = box(x + 5.6, -5.1, z - 10, 4.4, 2.4, 10 - half - 0.13).chamfer(0.24, (f) =>
        f.inPlane('XZ', [0, -5.1, 0]),
      );
      plate = plate.fuse(stop);
    }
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
  if (!vertical && kind !== 'test' && kind !== 'drawer' && span >= 65 && H >= 36) {
    const relief = draw([1, 7])
      .lineTo([-0.85, 7])
      .lineTo([-0.85, H - 8])
      .lineTo([1, H - 6])
      .close()
      .sketchOnPlane('YZ', [-(span - 34) / 2, 0, 0])
      .extrude(span - 34);
    plate = plate.cut(relief);
  }
  return makerPlate(plate);
}
function body({ W, H, D, kind, hooks }, p) {
  const h = H - 28,
    d = D - 1.6,
    mid = -D + d / 2;
  // Upright accessories. Keep tall stored objects clear of the latch grips.
  const row = (n, pitch, fn) => {
    for (let j = 0; j < n; j++) fn((j - (n - 1) / 2) * pitch, j);
  };
  const finish = (s, z) => s.chamfer(0.35, (f) => f.inPlane('XY', z));
  const pad = (z) => xy(W, d, 7, z, 0, mid, 0);
  if (['spanner','scissors','fileRail','brushes'].includes(kind)) {
    const t = kind === 'fileRail' ? 12 : 8;
    let stock = pad(t);
    row(p.count,p.space,x=>{
      if (kind === 'spanner') {
        const y=-D+24;
        stock=stock.cut(box(x-p.gap/2,-D-1,-1,p.gap,25,t+2)
          .fuse(cyl(p.gap/2,t+2,[x,y,-1])));
      } else if (kind === 'brushes') {
        const y=-D+7+p.hole/2;
        stock=stock.cut(cyl(p.hole/2,t+2,[x,y,-1])
          .fuse(box(x-p.gap/2,-D-1,-1,p.gap,8+p.hole/2,t+2)));
      } else {
        const radius = kind==='scissors' ? p.gap/2-0.25 : 0.8;
        stock=stock.cut(xy(p.slot,p.gap,radius,t+2,x,-D+7+p.gap/2,-1));
      }
    });
    return finish(stock,t);
  }
  if (kind === 'light' || kind === 'rule' || kind === 'tapeClip') {
    // Hollow raised seats instead of solid blocks.
    let stock=pad(4);
    if (kind === 'light') {
      const y=-D+6+p.hole/2;
      stock=stock.fuse(cyl(p.hole/2+2.4,p.rise+1,[0,y,3]))
        .cut(cyl(p.hole/2,p.rise+2,[0,y,4]))
        .cut(cyl(3,6,[0,y,-1]));
    } else {
      const y=-D+6+p.gap/2;
      stock=stock.fuse(xy(p.slot+4.8,p.gap+4.8,2.6,p.rise+1,0,y,3));
      if (kind==='rule') stock=stock.cut(xy(p.slot,p.gap,0.6,p.rise+2,0,y,4));
      else stock=stock.cut(xy(p.slot,p.gap,1,p.rise+6,0,y,-1));
    }
    return finish(stock,p.rise+4);
  }
  if (kind === 'punches') {
    const last=p.hole+(p.count-1)*p.increment;
    let stock=pad(4);
    row(p.count,last+6,(x,n)=>{
      const r=(p.hole+n*p.increment)/2, y=-D+6+last/2;
      stock=stock.fuse(cyl(r+2,p.rise+1,[x,y,3])).cut(cyl(r,p.rise+2,[x,y,4]));
    });
    return finish(stock,p.rise+4);
  }
  if (kind === 'drums') {
    let stock=pad(4);
    row(p.count,p.hole+10,x=>{
      const y=-D+8+p.hole/2;
      let post=cyl(p.hole/2,p.rise+1,[x,y,3]);
      if(p.hole>=10) post=post.cut(cyl(p.hole/2-2.4,p.rise+1,[x,y,4]));
      stock=stock.fuse(post);
    });
    return finish(stock,p.rise+4);
  }
  if (kind === 'phones') {
    const lip=xy(W-12,6,2,p.rise+1,0,-D+4,5);
    return finish(pad(6).fuse(lip),6+p.rise);
  }
  if (['bits', 'allen', 'media', 'bottles', 'deburr', 'tweezer'].includes(kind)) {
    const top = kind === 'media' ? 13 : kind === 'allen' || kind === 'tweezer' ? 8 : p.rise + 3;
    let stock = pad(top);
    const cut = (s) => {
      stock = stock.cut(s);
    };
    if (kind === 'bits' || kind === 'allen') {
      const bank = kind === 'bits';
      row(p.count, bank ? 14 : 18, (x, n) => {
        const across = (bank ? p.gap : p.hole + n * p.increment) + p.play;
        const r = across / Math.sqrt(3);
        for (let j = 0; j < (bank ? p.rows : 1); j++) {
          let hex = draw([r, 0]);
          for (let a = 1; a < 6; a++)
            hex = hex.lineTo([r * Math.cos((a * Math.PI) / 3), r * Math.sin((a * Math.PI) / 3)]);
          cut(
            hex
              .close()
              .sketchOnPlane('XY', [x, bank ? -24 - 14 * j : -26, bank ? 3 : -1])
              .extrude(top + 2),
          );
        }
      });
    }
    if (kind === 'media') {
      // Deep rear row for plugs, shallower card rows to leave a finger grip.
      for (const [count, pitch, w, t, y, depth] of [
        [p.usb, 18, 12.2, 4.6, -22, 9],
        [p.sd, 30, 24, 2.1, -33, 10],
        [p.micro, 16, 11, 1, -43, 6],
      ])
        row(count, pitch, (x) =>
          cut(
            box(
              x - (w + p.play) / 2,
              y - (t + p.play) / 2,
              top - depth,
              w + p.play,
              t + p.play,
              depth + 1,
            ),
          ),
        );
    }
    if (kind === 'bottles')
      row(p.count, p.hole + 4, (x) => cut(cyl(p.hole / 2, top, [x, -D + 5 + p.hole / 2, 3])));
    if (kind === 'deburr') {
      const start = -(p.hole + p.count * 11) / 2,
        y = -D + 5 + p.hole / 2;
      cut(cyl(p.hole / 2, top, [start + p.hole / 2, y, 3]));
      for (let j = 0; j < p.count; j++) cut(cyl(p.slot / 2, top, [start + p.hole + 8 + j * 11, y, 3]));
    }
    if (kind === 'tweezer')
      row(p.count, p.gap + 8, (x) => cut(xy(p.gap, p.slot, 1, top + 2, x, -D + 6 + p.slot / 2, -1)));
    return finish(stock, top);
  }
  if (kind === 'socket') {
    let rail = pad(5);
    row(p.count, p.spacing, (x) => {
      const post = xy(p.gap, p.gap, 0.8, p.rise + 1, x, -D + p.spacing / 2, -1 + 5);
      rail = rail.fuse(post.chamfer(0.4, (f) => f.inPlane('XY', 5 + p.rise)));
    });
    return rail;
  }
  if (kind === 'ties' || kind === 'scraper') {
    const ties = kind === 'ties',
      n = ties ? p.count : 1;
    const w = n * (p.gap + 3) + 3,
      top = ties ? h : p.rise + 3;
    let unit = xy(w, d, 5, top, 0, mid, 0);
    row(n, p.gap + 3, (x, j) => {
      const depth = ties ? D - 7 : p.slot;
      const start = ties ? top - j * Math.min(9, (top - 22) / (n - 1)) : top;
      unit = unit.cut(box(x - p.gap / 2, -D + 3, 3, p.gap, depth, top + 1));
      if (ties && j) unit = unit.cut(box(x - p.gap / 2 - 1, -D - 1, start, p.gap + 5, D + 2, top));
    });
    return unit;
  }
  if (kind === 'plates' || kind === 'pcb' || kind === 'tape') {
    let rail = pad(4);
    if (kind === 'plates') {
      // Two separated guide blocks share the bed and the mounting plate.
      for (const x of [-W / 2 + 17, W / 2 - 17]) {
        let block = xy(20, D - 17, 2, p.rise + 1, x, -D + (D - 17) / 2, 3);
        for (let j = 0; j < p.count; j++)
          block = block.cut(box(x - 11, -D + 4 + j * (p.slot + 4), 4, 22, p.slot, p.rise + 1));
        rail = rail.fuse(finish(block, 4 + p.rise));
      }
    } else {
      const tape = kind === 'tape',
        step = tape ? p.gap + 3 : p.slot + 5;
      const height = tape ? Math.round(p.hole * 0.31) : p.rise;
      row(p.count + 1, step, (x) => {
        const fin = xy(tape ? 3 : 5, D - 8, 1, height + 1, x, -D / 2 - 2, 3);
        rail = rail.fuse(finish(fin, 4 + height));
      });
      if (tape) {
        for (const y of [-D + 4, -18]) rail = rail.fuse(xy(W - 14, 4, 1, 10, 0, y, 3));
      }
    }
    return rail;
  }
  if (kind === 'cordwrap') {
    // Hollow drums, each with a self-supporting flared lip.
    let rail = finish(pad(4), 4);
    for (const x of [-p.spacing / 2, p.spacing / 2]) {
      const r = p.hole / 2, y = -D / 2, z = 4 + p.rise;
      const drum = draw([r - 2, 3]).lineTo([r, 3]).lineTo([r, z])
        .lineTo([r + 3, z + 3.6]).lineTo([r + 3, z + 5.2])
        .lineTo([r - 2, z + 5.2]).close().sketchOnPlane('XZ')
        .revolve([0, 0, 1]).translate([x, y, 0]);
      rail = rail.fuse(finish(drum, z + 5.2));
    }
    return rail;
  }
  if (kind === 'scoop') {
    const t = p.wall;
    const cavity = xy(W - 2 * t, d - t + 10, 7 - t, h, 0, mid + (10 + t) / 2, t);
    const slope = draw([-D - 1, p.rim]).lineTo([-D + 9, p.rim])
      .lineTo([-9, h]).lineTo([-9, h + 1]).lineTo([-D - 1, h + 1])
      .close().sketchOnPlane('YZ', [-W / 2 - 1, 0, 0]).extrude(W + 2);
    return xy(W, d, 7, h, 0, mid, 0).cut(cavity).cut(slope);
  }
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
      const thick = Math.min(t, 1.6);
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
        cyl(p.hole / 2, p.shelf + 2, [(n - (p.count - 1) / 2) * (p.hole + p.bridge), mid - 1 - p.setback/2, -1]),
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
    const step = D - 14 - p.setback;
    for (let n = 0; n < p.count; n++) {
      const radius = (p.hole + p.increment * n + p.play) / 2;
      block = block.cut(cyl(radius, thick, [(n - (p.count - 1) / 2) * step, mid - 1 - p.setback/2, 3]));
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
        y = cable ? mid - 1 - p.setback/2 : -10 - gap / 2 - p.setback;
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
    if (heavy) {
      const offset = (p.gap + p.arm) / 2;
      return arm(-offset).fuse(arm(offset));
    }
    let bar;
    row(hooks.count, hooks.spacing, (x) => {
      bar = bar ? bar.fuse(arm(x)) : arm(x);
    });
    return bar;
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
// The housing prints back down. The removable bin prints on its own floor.
// Both use the same local origin in XY, the bin rests on the 2 mm lower rail.
function drawer({W,H}, {D,play,dividers}, insert, plate) {
  const w = W-4-2*play, h = H-4-2*play, depth = D-10;
  if (!insert) {
    const outer = xz(W,H,3.2,D-3,0,-3,H/2);
    // Continuous 1 mm internal bevel, with room behind the bin for both locks.
    const cavity = box(-W/2+2,-D-3,2,W-4,D,H-4)
      .chamfer(1, f=>f.inPlane('XZ',[0,-3,0]));
    return plate.fuse(outer.cut(cavity));
  }
  const front = -D-0.8;
  let bin = xy(w,depth+0.8,2, h,0,front+(depth+0.8)/2,0)
    .cut(xy(w-3.2,depth-4,0.8,h,0,-D+2.4+(depth-4)/2,1.6));
  // Open-top label recess leaves a 1.6 mm front wall.
  const label = xz(w-12,h,1.4,2,0,front+1.6,h);
  bin = bin.cut(label);
  for(let n=1;n<=dividers;n++)
    bin=bin.fuse(box((w-3.2)*(n/(dividers+1)-0.5)-0.8,-D+2,1,1.6,depth-3,h-3));
  const grip=w*0.56;
  const pull=draw([front+0.4,0]).lineTo([front-2,0]).lineTo([front-7.2,5.2])
    .lineTo([front-7.2,9]).lineTo([front-5.8,10.4]).lineTo([front+0.4,10.4])
    .close().sketchOnPlane('YZ',[-grip/2,0,0]).extrude(grip)
    .chamfer(0.65,f=>f.parallelTo('YZ'));
  return makerPlate(bin.fuse(pull).translateY(10)).translateY(-10);
}
export function generate({ i, g, d, mark }) {
  if (i.kind === 'drawer') return drawer(d,i.p,i.insert,i.insert ? null : backplate({...d,kind:i.kind},g));
  if (i.kind === 'clip') return key(g, mark);
  const plate = backplate({ ...d, kind: i.kind }, g);
  if (['test', 'plate'].includes(i.kind)) return plate;
  const shell = body({ ...d, kind: i.kind }, i.p);
  return plate.fuse(brace(shell, d, i));
}
export function drawerMesh(spec) {
  const bin = generate({...spec,i:{...spec.i,insert:true}});
  try { return triangulate(bin); } finally { bin.delete(); }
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
