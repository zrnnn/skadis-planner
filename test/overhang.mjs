// Exterior facets below 45° to the bed, excluding the build surface itself.
export function checkOverhang({ v, f }) {
  let area = 0,
    worst = 0,
    where;
  for (const ids of f) {
    const [a, b, c] = ids.map((i) => v[i]);
    if (Math.max(a[2], b[2], c[2]) < 1e-5) continue;
    const [x, y, z] = b.map((p, i) => p - a[i]),
      [u, w, t] = c.map((p, i) => p - a[i]);
    const nz = x * w - y * u;
    if (nz >= 0) continue;
    const size = Math.hypot(y * t - z * w, z * u - x * t, nz);
    if (-nz > size * (Math.SQRT1_2 + 1e-5)) {
      area += size / 2;
      if (size > worst) {
        worst = size;
        where = [a, b, c];
      }
    }
  }
  if (area > 0.001) throw Error(JSON.stringify({ area, where }));
}
