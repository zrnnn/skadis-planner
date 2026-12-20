const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const fmt = (x) =>
  Number(x.toFixed(3)).toLocaleString('de-DE', { maximumFractionDigits: 3, useGrouping: false });
const icon = (k) =>
  '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
  ICONS[k] +
  '</svg>';
const btn = (a, ic, t, cl = '', label = '') =>
  '<button class="' +
  cl +
  '" data-act="' +
  a +
  '" title="' +
  t +
  '">' +
  (ic ? icon(ic) : '') +
  label +
  '</button>';
$$('[data-icon]').forEach((i) => (i.outerHTML = icon(i.dataset.icon)));
const modal = $('#modal'),
  cacheId = 'skadis-planner-v1';
let P,
  selected,
  mode = 'holders',
  undo = [],
  redo = [],
  toastTimer,
  orbit = { yaw: 0.58, elev: 0.44 },
  orbitMove,
  previewRequest = 0,
  selectedAnchor = false;
try {
  P = validate(JSON.parse(localStorage.getItem(cacheId)));
} catch {
  P = example();
}
selected = P.items[0]?.id || P.boards[0].id;
const current = () => P.items.find((i) => i.id === selected);
const board = () => P.boards.find((b) => b.id === (current()?.b || selected)) || P.boards[0];
function toast(s) {
  let t = $('#toast');
  t.textContent = s;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3500);
}
function fail(e) {
  const s = e.message || String(e);
  if (modal.open && $('.error')) $('.error').textContent = s;
  else toast(s);
}
function store() {
  try {
    localStorage.setItem(cacheId, JSON.stringify(P));
  } catch {}
}
function historyMove(from, to) {
  if (!from.length) return;
  to.push({ P, selected });
  ({ P, selected } = from.pop());
  store();
  resetView();
  render();
}
function commit(next, sel = selected, fit = false) {
  try {
    validate(next);
  } catch (e) {
    fail(e);
    return false;
  }
  undo.push({ P, selected });
  if (undo.length > 60) undo.shift();
  redo = [];
  P = next;
  selected = sel;
  store();
  if (fit) resetView();
  modal.close();
  render();
  return true;
}
function replaceItem(i) {
  return { ...P, items: P.items.map((j) => (j.id === i.id ? i : j)) };
}
function changeBoard(b) {
  return commit({ ...P, boards: P.boards.map((j) => (j.id === b.id ? b : j)) }, b.id, true);
}
function changeItem(i, show = true) {
  if (!fits(i, P)) {
    const old = P.items.find((j) => j.id === i.id),
      r = bounds(old, P.grid);
    const next = nearest(
      i,
      board(),
      r.x + r.w / 2,
      r.y + r.h / 2,
      P,
      Math.max(85, dims(i, P.grid).W / 2),
    );
    if (!next) {
      toast('Hier fehlt Platz. Halter zuerst verschieben.');
      render();
      return;
    }
    i = next;
    if (show) toast('Am nächsten passenden Loch eingerastet.');
  }
  commit(replaceItem(i), i.id);
}
function setMode(m) {
  mode = m;
  renderLibrary();
}
function closePanels() {
  $$('aside').forEach((n) => n.classList.remove('open', 'dragging'));
}
function showPanel(where) {
  closePanels();
  $(where).classList.add('open');
}
function select(id, mobile = false) {
  selectedAnchor = false;
  if (id !== selected) {
    orbit = { yaw: 0.58, elev: 0.44 };
    selected = id;
  }
  inspector();
  refresh();
  if (mobile && selected) showPanel('#right');
}
function addAtFree(i, b = board()) {
  let n;
  const prev = P.items.find((j) => j.id === i.id);
  i = { ...i, id: uid() };
  for (const j of [b, ...P.boards.filter((t) => t !== b)]) {
    n = nearest(i, j, prev ? prev.x + dims(prev, P.grid).W : j.w / 2, prev ? prev.y : j.h / 2, P);
    if (n) break;
  }
  if (!n) return toast('Kein freier Platz für diesen Halter.');
  cam.three = false;
  cam.hand = false;
  if (commit({ ...P, items: [...P.items, n] }, n.id)) {
    closePanels();
    if (cam.zoom > 1) resetView();
  }
}
function remove() {
  if (current()) commit({ ...P, items: P.items.filter((i) => i.id !== selected) }, null);
  else if (P.boards.some((b) => b.id === selected) && P.boards.length > 1) {
    const next = {
      ...P,
      boards: P.boards.filter((b) => b.id !== selected),
      items: P.items.filter((i) => i.b !== selected),
    };
    if (
      P.items.length === next.items.length ||
      confirm('Platte mit allen zugehörigen Haltern entfernen?')
    )
      commit(next, next.boards[0].id, true);
  }
}
function addBoard(w = 760, h = 560) {
  const b = newBoard(w, h),
    r = extent(P);
  Object.assign(b, { x: r.x + r.w + 10, y: r.y });
  if (commit({ ...P, boards: [...P.boards, b] }, b.id, true)) {
    cam.three = false;
    closePanels();
  }
}
function layout(cols, rows, gap) {
  if (!Number.isInteger(gap) || gap < 0 || gap > 500) return fail(Error('Abstand 0 bis 500 mm.'));
  if (cols * rows < P.boards.length) return fail(Error('Zu viele Platten für diese Anordnung.'));
  let boards = P.boards.map((b) => ({ ...b }));
  while (boards.length < cols * rows) boards.push({ ...board(), id: uid() });
  let y = 0;
  for (let row = 0; row < rows; row++) {
    let x = 0,
      dy = 0;
    for (let col = 0; col < cols; col++) {
      let b = boards[row * cols + col];
      if (!b) continue;
      b.x = x;
      b.y = y;
      x += b.w + gap;
      dy = Math.max(dy, b.h);
    }
    y += dy + gap;
  }
  cam.three = false;
  commit({ ...P, boards }, board().id, true);
}
function renderLibrary() {
  for (let m of ['holders', 'boards'])
    $('[data-act="' + m + '"]').classList.toggle('active', m === mode);
  if (mode === 'holders') {
    $('#library').innerHTML =
      library
        .map((k) => {
          const i = newItem(k),
            { W, D, H } = dims(i, P.grid);
          return (
            '<button class="entry" data-kind="' +
            k +
            '" title="' +
            types[k].name +
            ' ziehen oder hinzufügen"><span><canvas width="210" height="192"></canvas></span><span><b>' +
            types[k].name +
            '</b><small>' +
            [W, D, H].join(' × ') +
            ' mm</small></span>' +
            icon('grip-vertical') +
            '</button>'
          );
        })
        .join('') + '<p class="hint">Auf die Platte ziehen oder zum Hinzufügen anklicken.</p>';
    $$('.entry').forEach((b) => {
      let k = b.dataset.kind;
      drawPreview(b.querySelector('canvas'), DEFAULTS[k], newItem(k).color);
    });
  } else {
    $('#library').innerHTML =
      [360, 560, 760]
        .map(
          (w) =>
            '<button class="entry" style="cursor:pointer" data-act="add-' +
            w +
            '"><span><span class="rect" style="width:' +
            w / 14 +
            'px;height:40px"></span></span><span><b>SKÅDIS</b><small>' +
            w / 10 +
            ' × 56 cm</small></span>' +
            icon('plus') +
            '</button>',
        )
        .join('') +
      btn('custom', 'plus', 'Eigene Maße', 'border wide', 'Eigene Maße') +
      '<hr>' +
      btn('layout', 'layout-grid', 'Wand anordnen', 'soft wide', 'Anordnen') +
      '<p class="hint">Platten in der Frontansicht direkt verschieben oder als Reihe und Raster anordnen.</p>';
  }
}
function number(k, name, val, min, max, step = 1, unit = 'mm', slider = false) {
  let attr =
    ' min="' +
    min +
    '" max="' +
    max +
    '" step="' +
    step +
    '" value="' +
    val +
    '" aria-label="' +
    name +
    '"';
  return (
    '<div class="field ' +
    (slider ? 'param' : '') +
    '"><label for="n-' +
    k +
    '">' +
    name +
    '</label>' +
    (slider
      ? '<input type="range" data-slider="' +
        k +
        '"' +
        attr +
        ' style="--pct:' +
        (100 * (val - min)) / (max - min) +
        '%">'
      : '') +
    '<span class="number"><input required type="number" id="n-' +
    k +
    '" data-number="' +
    k +
    '"' +
    attr +
    '>' +
    unit +
    '</span></div>'
  );
}
function swatches(arr, val) {
  return (
    '<div class="swatches">' +
    arr
      .map(
        ([k, c, n]) =>
          '<button title="' +
          n +
          '" aria-label="' +
          n +
          '" data-color="' +
          k +
          '" style="--color:' +
          c +
          '" class="' +
          (val === k ? 'active' : '') +
          '"></button>',
      )
      .join('') +
    '</div>'
  );
}
function updatePreview(i) {
  const cv = $('#model');
  if (!cv) return;
  const req = ++previewRequest,
    m = meshCache.get(meshKey(i, P.grid));
  $('#pending').textContent = '';
  if (m) drawPreview(cv, m, i.color, orbit.yaw, orbit.elev, true);
  else {
    $('#pending').textContent = 'Berechne …';
    getMesh(i, P.grid)
      .then((mesh) => {
        if (req === previewRequest && cv === $('#model')) {
          $('#pending').textContent = '';
          drawPreview(cv, mesh, i.color, orbit.yaw, orbit.elev, true);
          refresh();
        }
      })
      .catch((e) => {
        if (req === previewRequest && cv === $('#model')) $('#pending').textContent = 'Modellfehler';
        fail(e);
      });
  }
}
function inspector() {
  const i = current(),
    b = board(),
    panel = $('#right');
  const head = (t) =>
    '<div class="heading"><h2>' + t + '</h2>' + btn('deselect', 'x', 'Auswahl schließen') + '</div>';
  if (i) {
    const d = dims(i, P.grid);
    panel.innerHTML =
      head('Eigenschaften') +
      '<div class="preview"><canvas title="Zum Drehen ziehen" id="model" width="640" height="420"></canvas><span class="muted" id="pending"></span>' +
      btn('orbit', 'rotate-3d', '3D-Ansicht zurücksetzen') +
      '</div>' +
      '<div class="row"><h3 class="name">' +
      types[i.kind].name +
      '</h3>' +
      btn('type', 'chevrons-up-down', 'Haltertyp wechseln') +
      '</div>' +
      '<div class="caption"><span id="size">' +
      [d.W, d.D, d.H].join(' × ') +
      ' mm</span><span>' +
      (d.span ? '2 Twist-Locks' : '1 Twist-Lock') +
      '</span></div>' +
      swatches(
        palette.map((c) => [c, c, colors[c]]),
        i.color,
      ) +
      '<hr>' +
      Object.entries(types[i.kind].params)
        .map(([k, [n, m, M, , s = 1, u = 'mm']]) => number(k, n, i.p[k], m, M, s, u, true))
        .join('') +
      '<div class="bottom"><details class="anchors" ' +
      (selectedAnchor ? 'open' : '') +
      '><summary class="subline">' +
      icon('magnet') +
      '<span>Platte ' +
      (P.boards.indexOf(b) + 1) +
      ' · ' +
      (d.span ? 'Abstand ' + fmt(d.span) + ' mm' : 'Einzelclip') +
      '</span>' +
      icon('chevron-down') +
      '</summary>' +
      '<p class="hint">Lochmitte ab links oben. ' +
      (d.span ? 'Zweiter Twist-Lock bei X = ' + fmt(i.x + d.span) + ' mm.' : '') +
      '</p>' +
      number('ax', 'Anker X', i.x, 0, b.w, 0.01) +
      number('ay', 'Anker Y', i.y, 0, b.h, 0.01) +
      '<div class="field"><label for="which">Auf Platte</label><select id="which">' +
      P.boards
        .map(
          (a, n) =>
            '<option value="' +
            a.id +
            '" ' +
            (a.id === i.b ? 'selected' : '') +
            '>Platte ' +
            (n + 1) +
            '</option>',
        )
        .join('') +
      '</select></div></details>' +
      btn('one', 'download', 'Halter als 3MF speichern', 'soft wide', '3MF · Einzelteil') +
      '<div class="actions">' +
      btn('clone', 'copy', 'Halter duplizieren', 'border', 'Duplizieren') +
      btn('delete', 'trash-2', 'Halter löschen', 'border danger square') +
      '</div></div>';
    $('.anchors').ontoggle = (e) => {
      if (e.target.isConnected) selectedAnchor = e.target.open;
    };
    $('#which').onchange = (e) => {
      const target = P.boards.find((j) => j.id === e.target.value);
      const r = bounds(i, P.grid),
        n = nearest(i, target, r.x + r.w / 2, r.y + r.h / 2, P);
      if (n) {
        commit(replaceItem(n));
        resetView();
      } else {
        toast('Auf dieser Platte fehlt Platz.');
        inspector();
      }
    };
    updatePreview(i);
    $('#model').onpointerdown = (e) => {
      e.preventDefault();
      orbitMove = { x: e.clientX, y: e.clientY, ...orbit };
      e.target.setPointerCapture(e.pointerId);
    };
    $('#model').onpointermove = (e) => {
      if (!orbitMove) return;
      orbit.yaw = orbitMove.yaw + (e.clientX - orbitMove.x) * 0.016;
      orbit.elev = clamp(orbitMove.elev + (e.clientY - orbitMove.y) * 0.014, -1.55, 1.55);
      updatePreview(i);
    };
    $('#model').onlostpointercapture = () => (orbitMove = null);
  } else if (selected === b.id) {
    const stock = [360, 560, 760].includes(b.w) && b.h === 560;
    panel.innerHTML =
      head('Platte ' + (P.boards.indexOf(b) + 1)) +
      '<div class="field"><label for="stock">Größe</label><select id="stock">' +
      [360, 560, 760]
        .map(
          (n) =>
            '<option value="' +
            n +
            '" ' +
            (stock && b.w === n ? 'selected' : '') +
            '>' +
            n / 10 +
            ' × 56 cm</option>',
        )
        .join('') +
      '<option value="0" ' +
      (!stock ? 'selected' : '') +
      '>Eigene Maße</option></select></div>' +
      number('w', 'Breite', b.w, 100, 2000) +
      number('h', 'Höhe', b.h, 100, 2000) +
      swatches(
        [
          ['white', '#f4f3ef', 'Weiß'],
          ['black', '#34353b', 'Schwarz'],
          ['wood', '#d9b78c', 'Holz'],
          ...(b.h !== 560 || b.w !== 560
            ? [
                ['blue', '#475765', 'Dunkelblaugrau'],
                ['wine', '#713d49', 'Dunkelrot'],
              ]
            : []),
        ],
        b.tone,
      ) +
      '<hr><h3>Position an der Wand</h3><p class="hint">Linke obere Ecke in Millimetern</p>' +
      number('x', 'Horizontal', b.x, -10000, 10000) +
      number('y', 'Vertikal', b.y, -10000, 10000) +
      '<p class="hint">' +
      holes(b, P.grid).list.filter((h) => !h.blocked).length +
      ' nutzbare Lochpositionen vor Belegung</p><hr>' +
      btn('layout', 'layout-grid', 'Wand anordnen', 'border wide', 'Wand anordnen') +
      '<div class="actions">' +
      btn('clone', 'copy', 'Leere Platte duplizieren', 'border', 'Duplizieren') +
      (P.boards.length > 1 ? btn('delete', 'trash-2', 'Platte löschen', 'border danger square') : '') +
      '</div>';
    $('#stock').onchange = (e) => {
      const w = Number(e.target.value);
      if (w) {
        if (!changeBoard({ ...b, w, h: 560 })) inspector();
      } else $('#n-w').select();
    };
  } else {
    panel.innerHTML =
      head('Meine Wand') +
      '<div class="subline">' +
      icon('ruler') +
      sizeText() +
      '</div>' +
      btn('layout', 'layout-grid', 'Wand anordnen', 'border wide', 'Wand anordnen') +
      '<hr>' +
      P.boards
        .map(
          (a, n) =>
            '<button class="listItem" data-id="' +
            a.id +
            '">' +
            icon('panels-top-left') +
            'Platte ' +
            (n + 1) +
            ' · ' +
            fmt(a.w / 10) +
            ' × ' +
            fmt(a.h / 10) +
            ' cm</button>' +
            P.items
              .map((o, index) =>
                o.b !== a.id
                  ? ''
                  : '<button class="listItem" data-id="' +
                    o.id +
                    '"><span class="dot" style="background:' +
                    o.color +
                    '"></span>' +
                    types[o.kind].name +
                    ' ' +
                    (index + 1) +
                    '</button>',
              )
              .join(''),
        )
        .join('') +
      '<div class="bottom">' +
      btn('addBoard', 'plus', 'Platte hinzufügen', 'soft wide', 'Platte hinzufügen') +
      '</div>';
  }
}
function sizeText() {
  const r = extent(P);
  return fmt(r.w / 10) + ' × ' + fmt(r.h / 10) + ' cm';
}
function render() {
  $('#projectName').textContent = P.title;
  document.title = P.title + ' · SKÅDIS Planner';
  $('[data-act="undo"]').disabled = !undo.length;
  $('[data-act="redo"]').disabled = !redo.length;
  $('#summary').textContent =
    P.boards.length +
    (P.boards.length === 1 ? ' Platte' : ' Platten') +
    '　·　' +
    P.items.length +
    ' Halter　·　' +
    sizeText();
  toggles();
  inspector();
  refresh();
  for (const i of P.items)
    if (!meshCache.has(meshKey(i, P.grid))) getMesh(i, P.grid).then(refresh).catch(fail);
}
function toggles() {
  for (let [a, on] of Object.entries({
    front: !cam.three,
    three: cam.three,
    pointer: !cam.hand,
    hand: cam.hand,
    measure: cam.measure && !cam.three,
  })) {
    const b = $('[data-act="' + a + '"]');
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  }
  $('#tip').textContent = cam.hand
    ? 'Ziehen zum Verschieben'
    : cam.three
      ? 'Ziehen zum Drehen · In Front bearbeiten'
      : '';
  wall.style.cursor = cam.hand || cam.three ? 'grab' : 'default';
  refresh();
}
