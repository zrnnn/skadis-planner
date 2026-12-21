export function checkDrawer(mesh) {
  checkOverhang(mesh.bin);
  const v=mesh.v.map(([x,y,z])=>[x,z,-y]);
  // The only short bridges permitted are the recessed initials on the build surface.
  const f=mesh.f.filter(face=>!face.every(i=>{
    const [x,y,z]=v[i];
    return Math.abs(x)<14 && y<8 && z<=0.400001;
  }));
  checkOverhang({v,f});
}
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

// Permit only the closed roof of the driver slot, at the exact design height.
export function checkSlottedClip(mesh, g) {
  const z = (g.slotW/2 - g.sidePlay)*Math.cos(Math.PI/8) + 0.7;
  let area = 0;
  const f = mesh.f.filter(face => {
    const pts = face.map(i => mesh.v[i]);
    if (!pts.every(([x,y,h]) => Math.abs(h-z)<1e-5 && Math.abs(x)<=3.20001 && y>=-5.00001 && y<=-2.99999)) return true;
    const [a,b,c] = pts;
    area += ((b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]))/2;
    return false;
  });
  if (Math.abs(area-12.8)>1e-4) throw Error('Incorrect slot roof: '+area);
  checkOverhang({v:mesh.v,f});
}
