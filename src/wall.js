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
function drawDimension(x, y, n, label, rot = false, ink = '#514b43') {
  ctx.save();
  ctx.translate(x, y);
  if (rot) ctx.rotate(Math.PI / 2);
  ctx.strokeStyle = ink;
  ctx.lineWidth = 1;
  ctx.font = '700 11px Manrope, sans-serif';
  const pad = ctx.measureText(label).width / 2 + 8;
  if (n > 2 * pad + 5) {
    line(ctx, 0, 0, n, 0);
    for (const t of [0, n]) {
      line(ctx, t, -5, t, 5);
      line(ctx, t - 3, 3, t + 3, -3);
    }
    ctx.translate(n / 2, 0);
    if (rot) ctx.rotate(Math.PI);
    measureLabel(0, 0, label, ink);
  }
  ctx.restore();
}
function measureLabel(x, y, label, ink, fill = '#fffdf8f5') {
  ctx.save();
  ctx.font = '700 11px Manrope, sans-serif';
  const w = ctx.measureText(label).width + 14;
  rad(ctx, x - w / 2, y - 9, w, 18, 6);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.fillStyle = ink;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y);
  ctx.restore();
}
function boardDimensions(boards, screen, zoom, g) {
  const all = extent({ boards });
  const [x, y] = screen(all.x, all.y);
  const railInk = '#285b52',
    gapInk = '#8c4026';
  const single = boards.length === 1;
  const mm = (n) => fmt(n) + ' mm';
  drawDimension(x, y - 42, all.w * zoom, mm(all.w));
  drawDimension(x - 25, y, all.h * zoom, mm(all.h), true);
  ctx.save();
  ctx.lineWidth = 1;
  for (const b of boards) {
    const [left, top] = screen(b.x, b.y);
    const w = b.w * zoom,
      h = b.h * zoom;
    const rail = railFor(b);
    const active = b.id === selected || P.items.some((i) => i.id === selected && i.b === b.id);
    // Keep size labels on the panel they describe, even for irregular layouts.
    if (!single && ((w > 112 && h > 62) || active)) {
      measureLabel(left + w / 2, top + h - 15, fmt(b.w) + ' × ' + mm(b.h), '#50483d');
    }
    if (!rail) continue;
    const x0 = left + rail.left * zoom,
      n = rail.span * zoom;
    const label = 'Rail holes ' + mm(rail.span);
    const railY = b.y === all.y ? top - 17 : top + 14;
    if (n > 125) drawDimension(x0, railY, n, label, false, railInk);
    else if (w > 92 || active)
      measureLabel(left + w / 2, railY, w > 120 ? label : 'Rail ' + mm(rail.span), railInk);
    if (rail.calibrated) {
      const yc = top + rail.top * zoom;
      for (const xc of [x0, x0 + n]) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(xc, yc, 5, 0, Math.PI * 2);
        ctx.stroke();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = railInk;
        ctx.stroke();
        line(ctx, xc - 7, yc, xc + 7, yc);
        line(ctx, xc, yc - 7, xc, yc + 7);
      }
    }
  }
  // Draw measured edge-to-edge gaps last. At screen distances too short
  // for inline text, two ticks and an offset tag keep even 0 mm legible.
  for (const { a, b, axis, gap, at } of boardGaps(boards)) {
    const vertical = axis === 'y',
      n = gap * zoom;
    const [x, y] = vertical ? screen(at, a.y + a.h) : screen(a.x + a.w, at);
    const label = mm(gap);
    if (n > 85) drawDimension(x, y, n, label, vertical, gapInk);
    else {
      ctx.strokeStyle = gapInk;
      ctx.lineWidth = 1.5;
      if (vertical) {
        line(ctx, x, y, x, y + n);
        for (const pos of [y, y + n]) line(ctx, x - 4, pos, x + 4, pos);
        measureLabel(x + 37, y + n / 2, '↕ ' + label, gapInk, '#fff0e2');
      } else {
        line(ctx, x, y, x + n, y);
        for (const pos of [x, x + n]) line(ctx, pos, y - 4, pos, y + 4);
        measureLabel(x + n / 2, y + 16, '↔ ' + label, gapInk, '#fff0e2');
      }
    }
  }
  if (all.w * zoom > 235)
    measureLabel(
      x + (all.w * zoom) / 2,
      y + all.h * zoom + 20,
      'Slot pitch ' +
        fmt(g.pitch) +
        ' × ' +
        mm(g.pitchY) +
        '   ·   Offset ' +
        fmt(g.shift) +
        ' × ' +
        mm(g.shiftY),
      '#625747',
    );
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
  const model = { v: body.v.slice(), f: body.f.slice(), clipStart: body.v.length, bin: body.bin, clip };
  const half = (g.slotW / 2 - g.sidePlay) * Math.cos(Math.PI / 8);
  for (const dx of span ? [-span / 2, span / 2] : [0]) {
    const x = item.p.vertical ? 0 : dx;
    const base = model.v.length,
      rad = ((angle - 90) * Math.PI) / 180,
      cos = Math.cos(rad),
      sin = Math.sin(rad);
    model.v.push(
      ...clip.v.map(([a, b, c]) => [
        x + a * cos + (c - half) * sin,
        b - (g.flat ? 2 : 3),
        H - anchor - (item.p.vertical ? dx + span/2 : 0) + (c - half) * cos - a * sin,
      ]),
    );
    model.f.push(...clip.f.map((face) => face.map((n) => n + base)));
  }

  return model;
}
// Project a repeating plaster texture on the wall behind the board face.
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
    wallTile = ctx.createPattern(cv, 'repeat');
  }
  lastWallColor = color;
}
function plaster(e, v, zoom, ox, oy, g, three) {
  const offset = three ? g.boardT + 12 : 0;
  ctx.save();
  ctx.transform(zoom*v.c, zoom*v.s*v.u, 0, zoom*v.t,
    ox+offset*zoom*v.s, oy-offset*zoom*v.c*v.u);
  const pad = 135;
  const x = e.x-pad, y = e.y-pad, w = e.w+2*pad, h = e.h+2*pad;
  ctx.fillStyle = lastWallColor;
  ctx.fillRect(x,y,w,h);
  ctx.fillStyle = wallTile;
  ctx.fillRect(x,y,w,h);
  const wash = ctx.createLinearGradient(x,y,x+w,y+h);
  wash.addColorStop(0,'#ffffff3b');
  wash.addColorStop(1,'#44352210');
  ctx.fillStyle=wash;
  ctx.fillRect(x,y,w,h);
  ctx.restore();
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
  const ht = three ? (H < 500 ? 132 : 191) : cam.measure ? Math.min(256, H * 0.48) : 224;
  const zoom =
    Math.max(
      0.01,
      Math.min((W - edge) / (e.w + (three ? 62 : 0)), (H - ht) / (e.h + (three ? e.w * 0.19 : 0))),
    ) * cam.zoom;
  const centerX = W / 2 + cam.dx + (cam.measure && !three ? 10 : 0),
    centerY = H / 2 + cam.dy - (cam.measure && !three ? 0 : 10);
  const ox = centerX - (e.x + e.w / 2) * zoom * v.c,
    oy = centerY - zoom * ((e.y + e.h / 2) * v.t + (e.x + e.w / 2) * v.s * v.u);
  ctx.fillStyle = three ? '#d2d6d7' : lastWallColor;
  ctx.fillRect(0,0,W,H);
  plaster(e,v,zoom,ox,oy,g,three);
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
  const moving = ghost?.item,
    items = P.items.filter((i) => !moving || i.id !== moving.id);
  if (moving) items.push(moving);
  const projected = [];
  const movingView = three && (drag?.type === 'orbit' || !!zoomTimer);
  const clipItem = { kind: 'clip', p: {} };
  const clipKey = meshKey(clipItem, g);
  const frameImages = new Map();
  if (P.links && !ghost) for(const link of activeLinks) {
    const key=meshKey(link,g), mesh=meshCache.get(key);
    if(!mesh) { if(!jobs.has(key)) getMesh(link,g).then(refresh).catch(fail); continue; }
    const model=installed(mesh,link,g,clipKey);
    const img=renderPart(model,link.color,three?cam.yaw:0,three?cam.elev:0,320,true,movingView);
    const r=link.box,[x,y]=screen(r.x+r.w/2,r.y+r.h);
    ctx.drawImage(img.canvas,x+img.x*zoom,y+img.y*zoom,img.w*zoom,img.h*zoom);
  }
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
    const model = drawerView(installed(mesh, i, g, clipKey), openBins.has(i.id));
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
  if (cam.clearance) {
    const layout = moving ? {...P,items} : P;
    const bad=new Set(clashes(layout).flatMap(([a,b])=>[a,b]));
    items.forEach((i,n)=>{
      const r=toolSpace(i,layout), warn=bad.has(n);
      ctx.save();
      const plane=(z,travel)=>[[r.x,r.y-travel],[r.x+r.w,r.y-travel],[r.x+r.w,r.y+r.h],[r.x,r.y+r.h]].map(([X,Y])=>{
        const [x,y]=screen(X,Y);
        return [x-z*v.s*zoom,y+z*v.c*v.u*zoom];
      });
      const draw=(pts,fill=false)=>{
        ctx.beginPath();
        pts.forEach(([x,y])=>ctx.lineTo(x,y));
        ctx.closePath();
        if(fill)ctx.fill();
        ctx.stroke();
      };
      ctx.lineWidth=i.id===selected?2:1;
      ctx.fillStyle=warn?'#d4452424':'#27775618';
      ctx.strokeStyle=warn?'#ba3819':'#23725c';
      draw(plane(r.far,0),true);
      ctx.setLineDash([5,4]);
      const near=plane(r.near,r.lift), far=plane(r.far,r.lift);
      draw(far);
      if(three) {
        draw(near);
        near.forEach((pt,j)=>draw([pt,far[j]]));
      }
      ctx.restore();
    });
  }
  if (cam.measure && !three) boardDimensions(rects, screen, zoom, g);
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
