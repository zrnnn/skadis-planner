// Fixed object-space pivot so orbiting never changes scale or moves the centre.
function partView(cv, mesh, i, state, fast = false) {
  const width = Math.round(cv.clientWidth * 1.6),
    height = Math.round(cv.clientHeight * 1.6);
  if (!width || !height) return;
  if (cv.width !== width || cv.height !== height) {
    cv.width = width;
    cv.height = height;
  }
  const { W, H, D } = dims(i, P.grid),
    w = cv.width,
    h = cv.height;
  const v = viewAt(state.yaw, state.elev),
    [cx, cy] = v.project(0, -D / 2, H / 2);
  const scale = Math.min(w / Math.hypot(W, D), h / Math.hypot(H, D, W * 0.33)) * 0.82 * state.zoom;
  const img = renderPart(
    mesh,
    i.color,
    state.yaw,
    state.elev,
    fast ? Math.min(w, 400) : Math.min(1700, Math.max(220, Math.round(Math.max(W, H, D) * scale))),
    false,
    fast,
  );
  const c = cv.getContext('2d');
  c.clearRect(0, 0, w, h);
  c.shadowColor = '#202c4026';
  c.shadowBlur = fast ? 0 : h * 0.035;
  c.shadowOffsetY = h * 0.027;
  c.drawImage(
    img.canvas,
    w / 2 + (img.x - cx) * scale + state.x,
    h / 2 + (img.y - cy) * scale + state.y,
    img.w * scale,
    img.h * scale,
  );
}
function controls(cv, state, paintPart) {
  let start, frame, wheelTimer;
  const queue = () => {
    if (!frame)
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (cv.isConnected) paintPart(!!start || !!wheelTimer);
      });
  };
  cv.oncontextmenu = (e) => e.preventDefault();
  cv.onpointerdown = (e) => {
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    start = { ...state, a: e.clientX, b: e.clientY, pan: e.shiftKey || e.button !== 0 };
  };
  cv.onpointermove = (e) => {
    if (!start) return;
    const dx = e.clientX - start.a,
      dy = e.clientY - start.b;
    if (start.pan) {
      const scale = Math.max(cv.width / cv.clientWidth, cv.height / cv.clientHeight);
      state.x = start.x + dx * scale;
      state.y = start.y + dy * scale;
    } else {
      state.yaw = start.yaw - (dx * 3.6) / cv.clientWidth;
      state.elev = clamp(start.elev + (dy * 2.6) / cv.clientHeight, -Math.PI / 2, Math.PI / 2);
    }
    queue();
  };
  cv.onlostpointercapture = () => {
    start = null;
    queue();
  };
  cv.onwheel = (e) => {
    e.preventDefault();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => {
      wheelTimer = 0;
      queue();
    }, 130);
    const old = state.zoom,
      r = cv.getBoundingClientRect();
    state.zoom = clamp(old * Math.exp(-e.deltaY * 0.0015), 0.4, 5);
    const k = state.zoom / old,
      s = Math.max(cv.width / r.width, cv.height / r.height);
    state.x = state.x * k + (e.clientX - r.left - r.width / 2) * s * (1 - k);
    state.y = state.y * k + (e.clientY - r.top - r.height / 2) * s * (1 - k);
    queue();
  };
}
function homePart() {
  return { yaw: 0.58, elev: 0.44, x: 0, y: 0, zoom: 1 };
}
async function inspectPart(i) {
  if (!i) return;
  dialog(
    types[i.kind].name,
    '<div id="angles"></div><canvas id="detail" width="1440" height="920"></canvas><p>Drag to rotate · Scroll to zoom · Right-drag to pan · Double-click to reset</p>',
  );
  modal.classList.add('viewer');
  const cv = $('#detail'),
    state = homePart(),
    mesh = await getMesh(i, P.grid),
    clip = await getMesh(newItem('clip'), P.grid);
  if (!cv.isConnected) return;
  const assembly = mountAt(mesh, clip, i, P.grid, 90);
  let locks = true;
  let open = openBins.has(i.id);
  const slid = mesh.bin ? [drawerView(mesh,true),drawerView(assembly,true)] : [];
  const draw = (fast) => partView(cv, open ? slid[Number(locks)] : locks ? assembly : mesh, i, state, fast);
  const add = (name, fn) => {
    const b = document.createElement('button');
    b.textContent = name;
    b.onclick = () => {
      fn(b);
      draw(false);
    };
    $('#angles').append(b);
  };
  for (const [name, yaw, elev] of [
    ['Reset', 0.58, 0.44],
    ['Front', 0, 0],
    ['Side', Math.PI / 2, 0],
    ['Top', 0, Math.PI / 2],
    ['Back', Math.PI, 0],
  ])
    add(name, () => Object.assign(state, homePart(), { yaw, elev }));
  if (mesh.bin) add(open ? 'Close drawer' : 'Open drawer', b => {
    open = !open;
    b.textContent = open ? 'Close drawer' : 'Open drawer';
  });
  add('Hide clips', (b) => {
    locks = !locks;
    b.textContent = locks ? 'Hide clips' : 'Show clips';
  });
  controls(cv, state, draw);
  cv.ondblclick = () => {
    Object.assign(state, homePart());
    draw(false);
  };
  draw(false);
  const resize = new ResizeObserver(() => {
    if (cv.isConnected) draw(false);
  });
  resize.observe(cv);
  modal.addEventListener('close', () => resize.disconnect(), { once: true });
}
