// Orthografische Projection für Wand, Library and die drehbare Detailansicht.
// Software-Z-Puffer, damit auch Browser ohne WebGL offline nutzbar sind.
function viewAt(yaw, elev) {
  const s = Math.sin(yaw),
    c = Math.cos(yaw),
    u = Math.sin(elev),
    t = Math.cos(elev);
  return {
    s,
    c,
    u,
    t,
    project: (x, y, z) => [x * c + y * s, (x * s - y * c) * u - z * t, (x * s - y * c) * t + z * u],
  };
}
const images = new Map();
let meshNo = 0;
function renderPart(mesh, color, yaw, elev, maxPx = 440, hideTabs = false) {
  if (!mesh.code) mesh.code = ++meshNo;
  const key = [mesh.code, color, yaw, elev, maxPx, hideTabs].join('/');
  if (images.has(key)) return images.get(key);
  const view = viewAt(yaw, elev);
  const pts = mesh.v.map(([x, y, z]) => view.project(x, hideTabs ? Math.min(y, 0) : y, z));
  const l = Math.min(...pts.map((p) => p[0])),
    r = Math.max(...pts.map((p) => p[0])),
    t = Math.min(...pts.map((p) => p[1])),
    b = Math.max(...pts.map((p) => p[1]));
  const k = maxPx / Math.max(r - l, b - t),
    w = Math.ceil((r - l) * k) + 4,
    h = Math.ceil((b - t) * k) + 4;
  const depth = new Float32Array(w * h).fill(-1e9),
    light = new Float32Array(w * h);
  const scaled = pts.map(([x, y, z]) => [(x - l) * k + 2, (y - t) * k + 2, z * k]);
  for (const [a, d, e] of mesh.f) {
    const [x, y, z] = scaled[a],
      [x1, y1, z1] = scaled[d],
      [x2, y2, z2] = scaled[e];
    const ax = x1 - x,
      ay = y1 - y,
      az = z1 - z,
      bx = x2 - x,
      by = y2 - y,
      bz = z2 - z;
    const det = ax * by - ay * bx;
    if (det >= -1e-8) continue;
    const nx = az * by - ay * bz,
      ny = ax * bz - az * bx,
      nz = -det,
      len = Math.hypot(nx, ny, nz);
    const diffuse = (-0.48 * nx - 0.79 * ny + 0.36 * nz) / len;
    const spec = Math.pow(Math.max(0, (-0.29 * nx - 0.48 * ny + 0.825 * nz) / len), 20);
    const tone = (0.78 + 0.45 * diffuse + 0.16 * spec) * (a >= mesh.clipStart ? 0.53 : 1);
    const x0 = Math.max(0, Math.floor(Math.min(x, x1, x2))),
      xmax = Math.min(w - 1, Math.ceil(Math.max(x, x1, x2)));
    for (
      let j = Math.max(0, Math.floor(Math.min(y, y1, y2)));
      j <= Math.min(h - 1, Math.ceil(Math.max(y, y1, y2)));
      j++
    ) {
      for (let i = x0; i <= xmax; i++) {
        const m = ((i - x) * by - (j - y) * bx) / det,
          n = ((j - y) * ax - (i - x) * ay) / det;
        if (m < -0.00001 || n < -0.00001 || m + n > 1.00001) continue;
        const Z = z + m * az + n * bz,
          at = j * w + i;
        if (Z > depth[at]) {
          depth[at] = Z;
          light[at] = tone;
        }
      }
    }
  }
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d'),
    img = ctx.createImageData(w, h),
    pixels = img.data;
  const rgb = color
    .slice(1)
    .match(/../g)
    .map((v) => parseInt(v, 16));
  const offsets = [];
  for (let j = 0; j < (maxPx <= 210 ? 0 : maxPx <= 410 ? 5 : 20); j++) {
    const a = j * 2.39996,
      q = 2 + Math.pow(j / 19, 1.8) * maxPx * 0.15;
    offsets.push([Math.round(Math.cos(a) * q), Math.round(Math.sin(a) * q), q]);
  }
  for (let at = 0; at < depth.length; at++)
    if (depth[at] > -1e8) {
      const x = at % w,
        y = Math.floor(at / w);
      let ao = 0,
        highlight = 0;
      for (let j = 0; j < offsets.length; j++) {
        const [dx, dy, q] = offsets[j],
          dz = depth[at + dy * w + dx] - depth[at];
        if (x + dx < 0 || x + dx >= w) continue;
        if (dz > q * 0.8) ao += Math.min(1, dz / q - 0.8);
        if (j < 4 && dy <= 0 && dz < -4) highlight += 0.044;
      }
      const shade =
        light[at] * (1 - 0.036 * ao) + highlight + 0.055 * (0.75 - y / h) + 0.034 * (0.6 - x / w);
      for (let a = 0; a < 3; a++)
        pixels[at * 4 + a] =
          rgb[a] * Math.min(1, shade) + Math.max(0, shade - 1) * (255 - rgb[a]) * 0.96;
      pixels[at * 4 + 3] = 255;
    }
  ctx.putImageData(img, 0, 0);
  const result = { canvas, x: l - 2 / k, y: t - 2 / k, w: w / k, h: h / k };
  if (maxPx > 900 || maxPx <= 210) return result;
  if (images.size > 48) images.delete(images.keys().next().value);
  images.set(key, result);
  return result;
}
function drawPreview(canvas, mesh, color, yaw = 0.59, elev = 0.48, detail = false) {
  if (!canvas || !mesh) return;
  const img = renderPart(mesh, color, yaw, elev, detail ? 480 : 260);
  const ctx = canvas.getContext('2d'),
    w = canvas.width,
    h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  const s = Math.min(w / img.w, h / img.h) * (detail ? 0.85 : 0.91);
  ctx.imageSmoothingQuality = 'high';
  ctx.shadowColor = 'rgba(25,34,52,.16)';
  ctx.shadowBlur = h * 0.042;
  ctx.shadowOffsetY = h * 0.035;
  ctx.drawImage(img.canvas, (w - img.w * s) / 2, (h - img.h * s) / 2, img.w * s, img.h * s);
}
const meshCache = new Map(),
  jobs = new Map();
let worker,
  busy = 0;
const meshKey = (i, g) => JSON.stringify(cadSpec(i, g));
for (const k of Object.keys(DEFAULTS)) meshCache.set(meshKey(newItem(k), gridDefault), DEFAULTS[k]);
const flatDefaults = { ...gridDefault, flat: true };
for (const k of Object.keys(FLAT)) meshCache.set(meshKey(newItem(k), flatDefaults), FLAT[k]);
for (const style of designs)
  for (const kind of library) {
    const bytes = STYLED[style + kind];
    if (bytes) {
      const data = fflate.gunzipSync(Uint8Array.from(atob(bytes), (c) => c.charCodeAt(0)));
      meshCache.set(
        meshKey({ ...newItem(kind), style }, flatDefaults),
        JSON.parse(fflate.strFromU8(data)),
      );
    }
  }
const preloadSize = meshCache.size;
const getStep = (i, g) => getMesh(i, g, true);
function getMesh(i, g, step = false) {
  const key = (step ? 'step:' : '') + meshKey(i, g);
  if (meshCache.has(key)) return Promise.resolve(meshCache.get(key));
  if (jobs.has(key)) return jobs.get(key).promise;
  if (!worker) {
    const blob = new Blob([document.getElementById('engine').textContent], { type: 'text/javascript' });
    const url = URL.createObjectURL(blob);
    worker = new Worker(url);

    worker.onmessage = ({ data: { id, mesh, error } }) => {
      URL.revokeObjectURL(url);
      const j = jobs.get(id);
      if (!j) return;
      jobs.delete(id);
      busy = 0;
      if (error) j.reject(Error(error));
      else {
        if (meshCache.size > 210) {
          const visible = new Set(P.items.map((i) => meshKey(i, P.grid)));
          const old = [...meshCache.keys()].slice(preloadSize).find((key) => !visible.has(key));
          if (old) meshCache.delete(old);
        }
        meshCache.set(id, mesh);
        j.resolve(mesh);
      }
      pump();
    };
    worker.onerror = (e) => {
      URL.revokeObjectURL(url);
      console.error(e.message || 'Could not load geometry engine.');
      for (const j of jobs.values()) j.reject(Error('Could not start OpenCascade.'));
      jobs.clear();
      worker.terminate();
      worker = null;
      busy = 0;
    };
  }
  let resolve,
    reject,
    promise = new Promise((res, rej) => {
      resolve = res;
      reject = rej;
    });
  jobs.set(key, { promise, resolve, reject, spec: cadSpec(i, g), step });
  pump();
  return promise;
}
function pump() {
  if (busy || !jobs.size) return;
  const [id, j] = jobs.entries().next().value;
  busy = 1;
  worker.postMessage({ id, spec: j.spec, step: j.step });
}
