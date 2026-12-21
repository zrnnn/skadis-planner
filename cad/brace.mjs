import { draw } from 'replicad';

// The common backplate ends at Y=-3. Add a 1 x 1 mm leg at each root,
// extending the cutter profile slightly into both solids for the union.
export function brace(shell, { W, H, hooks }, { kind, p }) {
  function horizontal(top, length = W - 20, center = 0) {
    const rib = draw([-2.8, top - 0.2])
      .lineTo([-4, top - 0.2])
      .lineTo([-4, top])
      .lineTo([-2.8, top + 1.2])
      .close()
      .sketchOnPlane('YZ', [center - length / 2, 0, 0])
      .extrude(length);
    shell = shell.fuse(rib);
  }
  function sides(center, width, height, round = false) {
    for (const sign of [-1, 1]) {
      const x = center + (sign * width) / 2;
      // The caliper sleeve has a 4 mm outside corner. Follow the actual
      // intersection with the plate and keep the beam channel unobstructed.
      const offset = (depth) => (round ? Math.sqrt(16 - (2.6 - depth) ** 2) - 4 : 0);
      const rib = draw([x - sign * 1.35, -2.95])
        .lineTo([x + sign * (offset(0) + 1), -3])
        .lineTo([x + sign * offset(1), -4])
        .lineTo([x - sign * 1.35, -4])
        .close()
        .sketchOnPlane('XY')
        .extrude(height);
      shell = shell.fuse(rib);
    }
  }
  if (hooks) {
    for (let n = 0; n < hooks.count; n++) sides((n - (hooks.count - 1) / 2) * hooks.spacing, p.arm, 15);
  } else if (kind === 'hammer' || kind === 'hook') {
    for (const sign of [-1, 1]) sides((sign * (p.gap + p.arm)) / 2, p.arm, kind === 'hammer' ? 22 : 16);
  } else if (kind === 'gauge') sides(0, p.gap + 6, p.rise - 1, true);
  else if (kind === 'cup') sides(0, W * 0.56, H - 29);
  else if (kind === 'ties') {
    const pitch = p.gap + 3;
    for (let j = 0; j < p.count; j++)
      horizontal(
        H - 28 - j * Math.min(9, (H - 50) / (p.count - 1)),
        p.gap - 5,
        (j - (p.count - 1) / 2) * pitch,
      );
  } else if (kind === 'scraper') horizontal(p.rise + 3, p.gap - 5);
  else if (kind === 'shelf') horizontal(p.wall, W - 22);
  else {
    const tops = {
      spanner: 8, scissors: 8, fileRail: 12, brushes: 8, phones: 6,
      light: 4, rule: 4, tapeClip: 4, punches: 4, drums: 4,
      scoop: p.wall,
      cordwrap: 4,
      bin: p.wall,
      tray: p.wall,
      drill: p.shelf + 3,
      rack: p.shelf,
      driver: p.shelf,
      pliers: p.shelf,
      cable: p.shelf,
      plates: 4,
      pcb: 4,
      tape: 4,
      socket: 5,
      bits: p.rise + 3,
      allen: 8,
      tweezer: 8,
      media: 13,
      bottles: p.rise + 3,
      deburr: p.rise + 3,
    };
    if (!tops[kind]) throw Error('Missing brace: ' + kind);
    horizontal(tops[kind]);
  }
  return shell;
}
