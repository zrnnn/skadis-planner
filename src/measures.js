// Wall screw spacing X per IKEA AA-1891323-4 p. 6. The panel-to-rail
// fasteners shown in boardPaint are distinct and never define drilling points.
// https://www.ikea.com/om/en/assembly_instructions/skadis-pegboard-white__AA-1891323-4-100.pdf#page=6
function railFor(b) {
  if (b.rail) return { ...b.rail, calibrated: true };
  if (b.h !== 560 || ![360, 560, 760].includes(b.w)) return null;
  return { span: b.w - 160, left: 80, top: 20, calibrated: false };
}

// The widest unobstructed overlap yields one readable dimension per pair.
// This also captures T-junctions where a tall panel faces two shorter boards.
function boardGaps(boards) {
  const gaps = [];
  for (const [axis, size, cross, length] of [
    ['x', 'w', 'y', 'h'],
    ['y', 'h', 'x', 'w'],
  ]) {
    for (const a of boards) {
      const start = a[axis] + a[size];
      for (const b of boards) {
        const gap = b[axis] - start;
        if (gap < 0) continue;
        const lo = Math.max(a[cross], b[cross]);
        const hi = Math.min(a[cross] + a[length], b[cross] + b[length]);
        if (hi <= lo) continue;
        let free = [[lo, hi]];
        for (const c of boards) {
          if (c === a || c === b || c[axis] >= b[axis] || c[axis] + c[size] <= start) continue;
          const from = c[cross],
            to = from + c[length];
          free = free.flatMap(([l, r]) => {
            if (r <= from || to <= l) return [[l, r]];
            const spans = [];
            if (l < from) spans.push([l, from]);
            if (r > to) spans.push([to, r]);
            return spans;
          });
        }
        if (!free.length) continue;
        const [l, r] = free.sort(([u, v], [p, q]) => q - p - (v - u))[0];
        gaps.push({ a, b, axis, gap, at: (l + r) / 2 });
      }
    }
  }
  return gaps;
}
