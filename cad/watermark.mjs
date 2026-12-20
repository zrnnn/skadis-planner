// Simplified from zrnnn_makerlogo.svg. X is flipped to read from the board side.
// The cutting tool descends at 46 degrees to avoid unsupported pocket ceilings.
import { draw } from 'replicad';
const zed = [
  [0.35, 3.35],
  [5, 4],
  [4.75, 3.23],
  [1.9, 1.21],
  [4.2, 1.82],
  [3.87, 0.99],
  [0, 0],
  [0.17, 0.84],
  [3.13, 3.02],
  [0, 2.56],
];
const ar = [
  [4, 0.68],
  [5.26, 3.72],
  [7.6, 3.95],
  [8, 3.38],
  [7.81, 2.81],
  [6.32, 1.94],
  [7.7, 0.89],
  [6.58, 0.89],
  [5.54, 1.8],
  [6.95, 3.11],
  [5.77, 3],
  [4.84, 0.79],
];
const en = [
  [0, 1.18],
  [1.02, 3.74],
  [1.68, 3.74],
  [2.26, 2.4],
  [2.91, 4],
  [3.65, 4],
  [2.54, 1.12],
  [1.94, 1.12],
  [1.33, 2.54],
  [0.75, 1.05],
];
const stroke = [
  [2.88, -0.15],
  [6.62, 0.42],
  [11, 0.69],
  [15.9, 0.52],
  [15.5, 0.19],
  [10.9, 0.13],
  [6.62, -0.1],
  [2.65, -0.84],
];
function stamp(stock, points, x, z, sx = 1, sz = 1) {
  const [start, ...rest] = points.map(([u, v]) => [x - u * sx, z + v * sz]);
  const path = draw(start);
  for (const p of rest) path.lineTo(p);
  const tool = path
    .close()
    .sketchOnPlane('XZ', [0, 0.1, 0.105])
    .extrude(Math.hypot(0.5, 0.525), { extrusionDirection: [0, -1, -1.05] });
  return stock.cut(tool);
}
export function makerPlate(stock) {
  // Common bottom strip, below the rear material-saving pocket and the slots.
  for (const shape of [zed, ar, stroke]) stock = stamp(stock, shape, 9.3, 2.4);
  for (const offset of [7.8, 11.05, 14.3]) stock = stamp(stock, en, 9.3 - offset, 2.4);
  return stock;
}
export function makerClip(grip, thickness) {
  // Only the leading letter fits behind the paddle. Keep clear of the stem.
  return stamp(grip, zed, 7.15, 0.84, 0.66, (thickness - 1.18) / 4);
}
