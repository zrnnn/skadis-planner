const wall = document.querySelector('#wall'),
  ctx = wall.getContext('2d');
const cam = { zoom: 1, dx: 0, dy: 0, three: false, yaw: 0.36, elev: 0.29, measure: true, hand: false };
let mapping,
  hit = [],
  boardHit = [],
  drag = null,
  ghost = null,
  space = false,
  frame = 0;
function refresh() {
  if (!frame)
    frame = requestAnimationFrame(() => {
      frame = 0;
      paint();
    });
}
function resetView() {
  Object.assign(cam, { dx: 0, dy: 0, zoom: 1, yaw: 0.36, elev: 0.29 });
  refresh();
}
const rad = (c, x, y, w, h, r) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
};
function line(c, a, b, d, e) {
  c.beginPath();
  c.moveTo(a, b);
  c.lineTo(d, e);
  c.stroke();
}
function boardPaint(c, b, g, scale, three) {
  let w = b.w,
    h = b.h,
    dark = ['blue', 'wine', 'black'].includes(b.tone),
    wood = b.tone === 'wood';
  c.save();
  rad(c, 0, 0, w, h, 13);
  c.fillStyle = dark ? '#333640' : wood ? '#c19870' : '#fff';
  c.shadowColor = '#17223630';
  c.shadowBlur = 18 * scale;
  c.shadowOffsetY = 12 * scale;
  c.shadowOffsetX = 4 * scale;
  c.fill();
  c.restore();
  c.save();
  c.translate(0, three ? 0 : 3);
  rad(c, 0, 0, w, h, 13);
  c.fillStyle = dark ? '#22232a' : wood ? '#ac8359' : '#c6c7c9';
  c.fill();
  c.restore();
  let grad = c.createLinearGradient(0, 0, w * 0.45, h);
  grad.addColorStop(
    0,
    b.tone === 'blue'
      ? '#556978'
      : b.tone === 'wine'
        ? '#814456'
        : dark
          ? '#464850'
          : wood
            ? '#ebd1af'
            : '#fffefa',
  );
  grad.addColorStop(
    1,
    b.tone === 'blue'
      ? '#394855'
      : b.tone === 'wine'
        ? '#57313d'
        : dark
          ? '#33353c'
          : wood
            ? '#d9b78c'
            : '#f3f2ee',
  );
  rad(c, 0, 0, w, h, 13);
  c.fillStyle = grad;
  c.fill();
  c.lineWidth = 1;
  c.strokeStyle = '#21263118';
  c.stroke();
  const { list } = holes(b, g),
    sw = g.slotW,
    sh = g.slotH;
  const path = new Path2D();
  for (const h of list) path.roundRect(h.x - sw / 2, h.y - sh / 2, sw, sh, sw / 2);
  c.save();
  c.translate(0.4, 1.3);
  c.fillStyle = dark ? '#ffffff30' : '#fff';
  c.fill(path);
  c.restore();
  c.fillStyle = dark ? '#181a20' : wood ? '#967757' : '#b9b9b7';
  c.fill(path);
  c.save();
  c.clip(path);
  c.translate(-1, -2);
  c.strokeStyle = dark ? '#0008' : '#53535572';
  c.lineWidth = 1.5;
  c.stroke(path);
  c.restore();
  for (const { x, y, blocked } of list)
    if (blocked) {
      let s = c.createLinearGradient(x - 5, y - 7, x + 5, y + 7);
      s.addColorStop(0, '#fff');
      s.addColorStop(0.55, '#dddee1');
      s.addColorStop(1, '#acb0b4');
      c.beginPath();
      c.arc(x, y, 7.8, 0, 2 * Math.PI);
      c.fillStyle = s;
      c.fill();
      c.strokeStyle = '#858990';
      c.lineWidth = 0.85;
      c.stroke();
      c.lineWidth = 1.7;
      c.strokeStyle = '#787d85';
      line(c, x - 3, y, x + 3, y);
      line(c, x, y - 3, x, y + 3);
    }
}
function drawDimension(x, y, n, label, rot = false) {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(-Math.PI / 2);
  ctx.font = '650 12px Manrope, sans-serif';
  ctx.fillStyle = '#5e697c';
  ctx.strokeStyle = '#9ca6b7';
  ctx.lineWidth = 1;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  let a = ctx.measureText(label).width / 2 + 10;
  if (n > 2 * a + 12) {
    line(ctx, 0, 0, n / 2 - a, 0);
    line(ctx, n / 2 + a, 0, n, 0);
    line(ctx, 0, -5, 0, 5);
    line(ctx, n, -5, n, 5);
    ctx.fillText(label, n / 2, -0.4);
  }
  ctx.restore();
}
const boardImages = new Map();
function boardImage(b, g, s) {
  // Cache für große Raster. Das Bild enthält keine interaktiven Markierungen.
  const k = Math.max(
    0.12,
    Math.min(2.5, 2100 / Math.max(b.w, b.h), Math.ceil(s * devicePixelRatio * 2) / 2),
  );
  const key = JSON.stringify([b.w, b.h, b.tone, g, k, cam.three]);
  if (boardImages.has(key)) return boardImages.get(key);
  const cv = document.createElement('canvas'),
    p = 52;
  cv.width = (b.w + p * 2) * k;
  cv.height = (b.h + p * 2) * k;
  const c = cv.getContext('2d');
  c.scale(k, k);
  c.translate(p, p);
  boardPaint(c, b, g, k, cam.three);
  const im = { cv, p, w: cv.width / k, h: cv.height / k };
  if (boardImages.size >= 7) boardImages.delete(boardImages.keys().next().value);
  boardImages.set(key, im);
  return im;
}
// Combine the printed parts for display only. Exports keep each clip separate.
const assemblies = new WeakMap();
function installed(body, item, g, key = meshKey(newItem('clip'), g)) {
  const clip = meshCache.get(key);
  if (!clip) {
    if (!jobs.has(key)) getMesh(newItem('clip'), g).then(refresh).catch(fail);
    return body;
  }
  const cached = assemblies.get(body);
  if (cached?.clip === clip) return cached;
  const model = mountAt(body, clip, item, g, 90);
  assemblies.set(body, model);
  return model;
}
function mountAt(body, clip, item, g, angle) {
  const { H, span, anchor } = dims(item, g);
  const model = { v: body.v.slice(), f: body.f.slice(), clipStart: body.v.length, clip };
  const half = Math.max(...clip.v.map((p) => p[2])) / 2;
  for (const x of span ? [-span / 2, span / 2] : [0]) {
    const base = model.v.length,
      rad = ((angle - 90) * Math.PI) / 180,
      cos = Math.cos(rad),
      sin = Math.sin(rad);
    model.v.push(
      ...clip.v.map(([a, b, c]) => [
        x + a * cos + (c - half) * sin,
        b - (g.flat ? 2 : 3),
        H - anchor + (c - half) * cos - a * sin,
      ]),
    );
    model.f.push(...clip.f.map((face) => face.map((n) => n + base)));
  }

  return model;
}
// A seamless plaster grain, generated once. CSS keeps it off the interactive canvas.
let wallTile, lastWallColor;
function paintWallSurface(color = '#eee9df') {
  if (lastWallColor === color) return;
  if (!wallTile) {
    const cv = document.createElement('canvas'),
      size = 192;
    cv.width = cv.height = size;
    const c = cv.getContext('2d'),
      im = c.createImageData(size, size);
    let seed = 42029;
    const noise = Float32Array.from({ length: size * size }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296 - 0.5;
    });
    for (let i = 0; i < noise.length; i++) {
      const n = noise[i] * 0.72 + noise[(i + size) % noise.length] * 0.28;
      const tone = n > 0 ? 255 : 37;
      im.data[4 * i] = im.data[4 * i + 1] = im.data[4 * i + 2] = tone;
      im.data[4 * i + 3] = Math.abs(n) * (n > 0 ? 104 : 35);
    }
    c.putImageData(im, 0, 0);
    wallTile = cv.toDataURL();
  }
  wall.style.backgroundColor = color;
  wall.style.backgroundImage =
    'url("' + wallTile + '"),linear-gradient(145deg,#ffffff22,transparent 58%,#463b2907)';
  lastWallColor = color;
}
let zoomTimer;
function paint() {
  const W = wall.clientWidth,
    H = wall.clientHeight,
    ratio = Math.min(2, window.devicePixelRatio || 1);
  if (!W || !H) return;
  if (wall.width !== Math.round(W * ratio) || wall.height !== Math.round(H * ratio)) {
    wall.width = Math.round(W * ratio);
    wall.height = Math.round(H * ratio);
  }
  paintWallSurface(P.wall);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const e = extent(P),
    three = cam.three,
    g = P.grid;
  const v = viewAt(three ? cam.yaw : 0, three ? cam.elev : 0);
  const edge = W < 530 ? (cam.measure && !three ? 66 : 34) : cam.measure && !three ? 114 : 74;
  const ht = H < 500 ? 132 : three ? 191 : 224;
  const zoom =
    Math.max(
      0.01,
      Math.min((W - edge) / (e.w + (three ? 62 : 0)), (H - ht) / (e.h + (three ? e.w * 0.19 : 0))),
    ) * cam.zoom;
  const centerX = W / 2 + cam.dx + (cam.measure && !three ? 10 : 0),
    centerY = H / 2 + cam.dy - (cam.measure && !three ? 0 : 10);
  const ox = centerX - (e.x + e.w / 2) * zoom * v.c,
    oy = centerY - zoom * ((e.y + e.h / 2) * v.t + (e.x + e.w / 2) * v.s * v.u);
  const screen = (x, y) => [ox + zoom * x * v.c, oy + zoom * (x * v.s * v.u + y * v.t)];
  const inverse = (a, b) => {
    let x = (a - ox) / zoom / v.c;
    return { x, y: ((b - oy) / zoom - x * v.s * v.u) / v.t };
  };
  mapping = { screen, inverse, zoom, centerX, centerY };
  hit = [];
  boardHit = [];
  const rects = P.boards.map((b) => (ghost?.board?.id === b.id ? ghost.board : b));
  for (let b of rects) {
    const [x, y] = screen(b.x, b.y);
    ctx.save();
    ctx.transform(zoom * v.c, zoom * v.s * v.u, 0, zoom * v.t, x, y);
    const im = boardImage(b, g, zoom);
    if (three) {
      ctx.fillStyle = '#787772';
      const dx = Math.tan(cam.yaw) * g.boardT,
        dy = (-Math.tan(cam.elev) * g.boardT) / v.c;
      for (let j = 1; j <= 6; j++) {
        rad(ctx, (dx * j) / 6, (dy * j) / 6, b.w, b.h, 13);
        ctx.fill();
      }
    }
    ctx.drawImage(im.cv, -im.p, -im.p, im.w, im.h);
    if (b.id === selected && !three) {
      ctx.strokeStyle = ghost?.bad ? '#db4555' : '#655740';
      ctx.lineWidth = 2 / zoom;
      rad(ctx, -3 / zoom, -3 / zoom, b.w + 6 / zoom, b.h + 6 / zoom, 15);
      ctx.stroke();
    }
    ctx.restore();
    boardHit.push(b);
  }
  if (cam.measure && !three && !ghost?.board) {
    let [x, y] = screen(e.x, e.y);
    drawDimension(x, y - 26, e.w * zoom, fmt(e.w / 10) + ' cm');
    drawDimension(x - 26, y + e.h * zoom, e.h * zoom, fmt(e.h / 10) + ' cm', true);
  }
  const moving = ghost?.item,
    items = P.items.filter((i) => !moving || i.id !== moving.id);
  if (moving) items.push(moving);
  const projected = [];
  const movingView = three && (drag?.type === 'orbit' || !!zoomTimer);
  const clipItem = { kind: 'clip', p: {} };
  const clipKey = meshKey(clipItem, g);
  const frameImages = new Map();
  for (let i of items) {
    const b = rects.find((b) => b.id === i.b);
    if (!b) continue;
    const r = bounds(i, g),
      [x, y] = screen(b.x + r.x + r.w / 2, b.y + r.y + r.h);
    const mesh = meshCache.get(meshKey(i, g));
    if (!mesh) {
      // Während der Berechnung nur die tatsächliche Grundfläche zeigen.
      const box = {
        x: x - (r.w * zoom * v.c) / 2,
        y: y - r.h * zoom * v.t,
        w: r.w * zoom * v.c,
        h: r.h * zoom * v.t,
      };
      ctx.save();
      ctx.fillStyle = i.color + '60';
      ctx.strokeStyle = i.color;
      ctx.setLineDash([5, 4]);
      rad(ctx, box.x, box.y, box.w, box.h, 3);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      hit.push({ ...box, i });
      if (i === moving) getMesh(i, g).then(refresh).catch(fail);
      continue;
    }
    const d = dims(i, g);
    // Conservative bounds for backplate, clip and projecting tool faces.
    const extra = Math.max(d.D, 12) * zoom,
      halfW = (r.w * zoom) / 2;
    if (
      x + halfW + extra < -60 ||
      x - halfW - extra > W + 60 ||
      y + halfW + extra < -60 ||
      y - halfW - extra - r.h * zoom > H + 60
    )
      continue;
    const model = installed(mesh, i, g, clipKey);
    const size = Math.max(r.w, r.h, d.D) * zoom * ratio;
    const res = movingView
      ? Math.min(190, Math.max(76, Math.ceil(size)))
      : three
        ? Math.min(850, Math.max(240, Math.ceil(size / 80) * 80))
        : 420;
    const id = model.code || (model.code = ++meshNo);
    const tag = id + i.color;
    let img = frameImages.get(tag);
    if (!img) {
      img = renderPart(model, i.color, three ? cam.yaw : 0, three ? cam.elev : 0, res, true, movingView);
      frameImages.set(tag, img);
    }
    const area = { x: x + img.x * zoom, y: y + img.y * zoom, w: img.w * zoom, h: img.h * zoom };
    projected.push({ i, b, x, y, img, area, z: (b.x + r.x) * v.s * v.t - (b.y + r.y) * v.u });
  }
  projected.sort((a, b) => a.z - b.z);
  for (const { i, b, img, area: r } of projected) {
    const active = moving ? moving.id === i.id : i.id === selected;
    if (active && three) {
      const a = bounds(i, g);
      const tl = screen(b.x + a.x - 5, b.y + a.y - 5);
      ctx.save();
      ctx.transform(zoom * v.c, zoom * v.s * v.u, 0, zoom * v.t, ...tl);
      ctx.strokeStyle = ghost?.bad ? '#ce3d4d' : '#9c5945';
      ctx.lineWidth = 2 / zoom;
      rad(ctx, 0, 0, a.w + 10, a.h + 10, 9);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.shadowOffsetY = Math.min(24, zoom * 11);
    ctx.shadowOffsetX = Math.min(12, zoom * 4);
    ctx.shadowBlur = Math.min(32, zoom * 13);
    if (!movingView) ctx.shadowColor = '#1a213b50';
    ctx.globalAlpha = moving === i ? 0.82 : 1;
    ctx.drawImage(img.canvas, r.x, r.y, r.w, r.h);
    ctx.restore();
    if (active && !three) {
      ctx.save();
      ctx.strokeStyle = ghost?.bad ? '#ce3d4d' : '#9c5945';
      ctx.lineWidth = 1.7;
      rad(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 6);
      ctx.stroke();
      ctx.fillStyle = 'white';
      ctx.lineWidth = 1.6;
      for (let x of [r.x - 7, r.x + r.w + 7])
        for (let y of [r.y - 7, r.y + r.h + 7]) {
          rad(ctx, x - 3, y - 3, 6, 6, 1.5);
          ctx.fill();
          ctx.stroke();
        }
      if (moving) {
        const { span } = dims(i, g);
        for (let d of new Set([0, span])) {
          let [x, y] = screen(b.x + i.x + d, b.y + i.y);
          ctx.beginPath();
          ctx.arc(x, y, 5, 0, 2 * Math.PI);
          ctx.fill();
          ctx.stroke();
        }
      }
      ctx.restore();
    }
    hit.push({ ...r, i, mask: img.canvas });
  }
  $('#percent').textContent = Math.round(cam.zoom * 100) + ' %';
}
function zoomBy(f, x = mapping?.centerX, y = mapping?.centerY) {
  if (!mapping) return;
  if (cam.three) {
    clearTimeout(zoomTimer);
    zoomTimer = setTimeout(() => {
      zoomTimer = 0;
      refresh();
    }, 130);
  }
  let old = cam.zoom;
  cam.zoom = clamp(old * f, 0.25, 6);
  cam.dx += (x - mapping.centerX) * (1 - cam.zoom / old);
  cam.dy += (y - mapping.centerY) * (1 - cam.zoom / old);
  refresh();
}
new ResizeObserver(refresh).observe(wall);
document.fonts.ready.then(refresh);
