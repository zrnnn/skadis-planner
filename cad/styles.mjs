// Upright, one-colour signatures. Cut only the free top edge between locks.
// All raised geometry grows from the bed; the depth allowance is in dims().
import { draw, makeCylinder, makeBox } from 'replicad';
function face(points, x, y, z, depth) {
  const path = draw(points[0]);
  for (const p of points.slice(1)) path.lineTo(p);
  return path.close().sketchOnPlane('XZ', [x, y, z]).extrude(depth);
}
export function crown(plate, { span, H }, style) {
  if (!style || !span) return plate;
  // Limit cuts to the solid border above the rear relief.
  const width = Math.min(56, span - 22),
    scale = Math.min(1, width / 30);
  function notch(points) {
    plate = plate.cut(face(points, 0, 1, H, 5));
  }
  switch (style) {
    case 'Slash':
      for (const i of [-1, 0, 1]) {
        const x = i * 9 * scale;
        notch([
          [x - 5 * scale, -5.5],
          [x - 0.5 * scale, -5.5],
          [x + 3.5 * scale, 1],
          [x - scale, 1],
        ]);
      }
      break;
    case 'Flute': {
      const count = width >= 32 ? 5 : 3,
        r = Math.min(4.5, (width / count) * 0.41);
      for (let j = 0; j < count; j++)
        plate = plate.cut(
          makeCylinder(r, 5, [((j - (count - 1) / 2) * width) / count, 1, H], [0, -1, 0]),
        );
      break;
    }
    case 'Peak': {
      const a = width * 0.46;
      notch([
        [-a, 0],
        [-a * 0.4, -5.6],
        [0, -1.7],
        [a * 0.4, -5.6],
        [a, 0],
        [a, 2],
        [-a, 2],
      ]);
      break;
    }
    case 'Pulse': {
      const u = width / 12;
      notch([
        [-5 * u, 1],
        [-5 * u, -2],
        [-3 * u, -2],
        [-3 * u, -3.9],
        [-u, -3.9],
        [-u, -5.8],
        [u, -5.8],
        [u, -3.9],
        [3 * u, -3.9],
        [3 * u, -2],
        [5 * u, -2],
        [5 * u, 1],
      ]);
      break;
    }
  }
  return plate;
}

export function accent(solid, { W, D, H, hooks, front }, kind, p, style) {
  if (!front) return solid;
  const height = {
    bin: H - 38,
    tray: p.rim - 1,
    drill: p.shelf + 2,
    rack: p.shelf - 1,
    driver: p.shelf - 1,
    bits: p.rise + 2,
    allen: 7,
    media: 12,
    deburr: p.rise + 2,
    bottles: p.rise + 2,
    tweezer: 7,
    scraper: p.rise + 2,
    ties: 20,
    socket: 4,
  }[kind];
  const w = kind === 'ties' ? p.count * (p.gap + 3) - 10 : kind === 'scraper' ? p.gap - 7 : W - 20;
  const y = -D + front;
  function glyph(x, width, h, embed) {
    const stamp = (pts) => {
      solid = solid.fuse(face(pts, x, y + embed, 0, embed + front));
    };
    const small = width < 22;
    if (style === 'Slash') {
      const delta = Math.min(0.52 * h, width * 0.36);
      const n = small ? 2 : 3,
        step = Math.min(10, (width - delta) / n),
        t = 0.56 * step;
      for (let j = 0; j < n; j++) {
        const a = (j - (n - 1) / 2) * step - delta / 2 - t / 2;
        stamp([
          [a, 0],
          [a + t, 0],
          [a + t + delta, h],
          [a + delta, h],
        ]);
      }
    } else if (style === 'Flute') {
      const count = small ? 2 : Math.min(17, 2 * Math.floor(width / 15) + 1);
      const pitch = Math.min(width / count, 9),
        r = Math.min(2.6, 0.41 * pitch);
      for (let j = 0; j < count; j++) {
        const cx = x + (j - (count - 1) / 2) * pitch;
        const top = h * (0.84 + 0.16 * Math.cos((j - (count - 1) / 2) * 0.92));
        // A circular cap with a short flat root never enters the storage cavity.
        const rib = draw([-r, embed])
          .lineTo([-r, 0])
          .threePointsArcTo([r, 0], [0, -front])
          .lineTo([r, embed])
          .close()
          .sketchOnPlane('XY', [cx, y, 0])
          .extrude(top);
        solid = solid.fuse(rib);
      }
    } else if (style === 'Peak') {
      const a = Math.min(width / 2, h * 0.8),
        t = Math.min(a * 0.45, 5);
      stamp([
        [-a, 0],
        [-t / 2, h],
        [t / 2, h],
        [a, 0],
        [a - t, 0],
        [0, (h * (a - t)) / a],
        [-a + t, 0],
      ]);
    } else if (style === 'Pulse') {
      const heights = small ? [0.54, 1, 0.72] : [0.25, 0.55, 1, 0.68, 0.39, 0.78, 0.28];
      const step = Math.min(width / heights.length, 9),
        b = step * 0.72;
      heights.forEach((v, j) => {
        const cx = x + (j - (heights.length - 1) / 2) * step;
        solid = solid.fuse(makeBox([cx - b / 2, y - front, 0], [cx + b / 2, y + embed, v * h]));
      });
    }
  }
  if (hooks || kind === 'hook' || kind === 'hammer') {
    const n = hooks?.count || 2,
      step = hooks?.spacing || p.gap + p.arm;
    const h = kind === 'hammer' ? 20 : kind === 'peg' ? 7 : kind === 'slope' ? 5 + p.rise : p.rise - 3;
    for (let i = 0; i < n; i++) glyph((i - (n - 1) / 2) * step, p.arm - 1, h, 2);
  } else glyph(0, Math.min(w, 134), Math.min(height, 39), 0.45);
  return solid;
}
