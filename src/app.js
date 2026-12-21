const $ = (s) => document.querySelector(s),
  $$ = (s) => Array.from(document.querySelectorAll(s));

const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const fmt = (x) =>
  Number(x.toFixed(3)).toLocaleString('en-US', { maximumFractionDigits: 3, useGrouping: false });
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
  orbit = homePart(),
  previewRequest = 0,
  selectedAnchor = false;
try {
  P = readProject(localStorage.getItem(cacheId));
} catch {
  P = document.body.hasAttribute('data-drawer-demo') ? drawerWall() : example();
  if (P.items[3]?.kind === 'drawer') openBins.add(P.items[3].id);
}
selected = (openBins.has(P.items[3]?.id) ? P.items[3] : P.items[0])?.id || P.boards[0].id;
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
  P = cleanProgress(next);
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
  const prior=P.boards.find(j=>j.id===b.id);
  if(prior && (b.w!==prior.w||b.h!==prior.h))delete b.rail;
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
      toast('Move the holder to make room.');
      render();
      return;
    }
    i = next;
    if (show) toast('Snapped to the nearest available slot.');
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
    orbit = homePart();
    selected = id;
  }
  inspector();
  refresh();
  if (mobile && selected) showPanel('#right');
}
function addAtFree(i, b = board()) {
  let n, fallback;
  const prev = P.items.find((j) => j.id === i.id);
  i = { ...i, id: uid() };
  for (const j of [b, ...P.boards.filter((t) => t !== b)]) {
    const x=prev ? prev.x+dims(prev,P.grid).W : j.w/2, y=prev ? prev.y : j.h/2;
    n = freeSlot(i,j,P,x,y);
    if (!n && !fallback) fallback=nearest(i,j,x,y,P);
    if (n) break;
  }
  if (!n && fallback) { n=fallback; cam.clearance=true; toast('Check the tool space before printing.'); }
  if (!n) return toast('No space for this holder.');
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
    if (P.items.length === next.items.length || confirm('Remove this board and all its holders?'))
      commit(next, next.boards[0].id, true);
  }
}
function addBoard(w = 760, h = 560) {
  const b = newBoard(w, h),
    r = extent(P);
  Object.assign(b, { x: r.x + r.w + 5, y: r.y });
  if (commit({ ...P, boards: [...P.boards, b] }, b.id, true)) {
    cam.three = false;
    closePanels();
  }
}
function layout(cols, rows, gap) {
  if (!Number.isInteger(gap) || gap < 0 || gap > 500)
    return fail(Error('Choose a gap from 0 to 500 mm.'));
  if (cols * rows < P.boards.length) return fail(Error('Too many boards for this layout.'));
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
const libraryItem = newItem;
function libraryThumb(canvas, k) {
  const item = libraryItem(k);
  const mesh = meshCache.get(meshKey(item, flatDefaults));
  drawPreview(canvas, mesh || DEFAULTS[k], item.color);
}
let category = 'All';
const sections = {
  All: library,
  Workshop: Object.keys(tools15),
  Tools: ['drill', 'pliers', 'hammer', 'gauge', 'hook', 'rack', 'driver', 'bits', 'socket', 'allen'],
  Storage: ['drawer', 'scoop', 'cordwrap', 'bin', 'tray', 'shelf', 'cup', 'cable', 'ties', 'tape'],
  Printing: ['plates', 'scraper', 'bottles', 'deburr'],
  Electronics: ['pcb', 'media', 'tweezer'],
  Hooks: ['peg', 'jhook', 'slope', 'twin'],
};
const filterHolders = (list, term) =>
  list.filter((k) =>
    term
      .trim()
      .toLowerCase()
      .split(/\s+/)
      .every((word) =>
        (types[k].name + ' ' + k + ' ' + (types[k].tags || '')).toLowerCase().includes(word),
      ),
  );
const findHolder = $('#findHolder');
findHolder.oninput = () => {
  category = 'All';
  renderLibrary();
};
function renderLibrary() {
  findHolder.hidden = mode !== 'holders';
  const visible = filterHolders(sections[category], findHolder.value);
  $('#categories').hidden = mode !== 'holders';
  $('#categories').replaceChildren();
  if (mode === 'holders')
    for (const key of Object.keys(sections)) {
      const tab = document.createElement('button');
      tab.textContent = key;
      tab.classList.toggle('active', key === category);
      tab.onclick = () => {
        category = key;
        findHolder.value = '';
        renderLibrary();
      };
      $('#categories').append(tab);
    }
  for (let m of ['holders', 'boards'])
    $('[data-act="' + m + '"]').classList.toggle('active', m === mode);
  if (mode === 'holders') {
    $('#library').innerHTML =
      visible
        .map((k) => {
          const i = libraryItem(k),
            { W, D, H } = dims(i, P.grid);
          return (
            '<button class="entry" data-kind="' +
            k +
            '" title="' +
            types[k].name +
            ' · drag or click to add"><span><canvas width="210" height="192"></canvas></span><span><b>' +
            types[k].name +
            '</b><small>' +
            [W, D, H].join(' × ') +
            ' mm</small></span>' +
            icon('grip-vertical') +
            '</button>'
          );
        })
        .join('') +
      (visible.length
        ? '<p class="hint">Drag onto the board or click to add.</p>'
        : '<p class="hint">No match. Try another term.</p>');
    $$('.entry').forEach((b) => {
      let k = b.dataset.kind;
      libraryThumb(b.querySelector('canvas'), k);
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
      btn('links','link-2','Connect adjacent boards','border wide','Board connectors') +
      btn('custom', 'plus', 'Custom size', 'border wide', 'Custom size') +
      '<hr>' +
      btn('layout', 'layout-grid', 'Arrange boards', 'soft wide', 'Arrange') +
      '<p class="hint">Drag boards in Front view or arrange them in rows and columns.</p>';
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
function updatePreview(i, fast = false) {
  const cv = $('#model');
  if (!cv) return;
  const req = ++previewRequest,
    m = meshCache.get(meshKey(i, P.grid));
  $('#pending').textContent = '';
  if (m) partView(cv, drawerView(m,openBins.has(i.id)), i, orbit, fast);
  else {
    $('#pending').textContent = 'Rendering…';
    getMesh(i, P.grid)
      .then((mesh) => {
        if (req === previewRequest && cv === $('#model')) {
          $('#pending').textContent = '';
          partView(cv, drawerView(mesh,openBins.has(i.id)), i, orbit);
          refresh();
        }
      })
      .catch((e) => {
        if (req === previewRequest && cv === $('#model')) $('#pending').textContent = 'Model error';
        fail(e);
      });
  }
}
function barHint(d) {
  return (
    d.hooks.count +
    ' hooks · ' +
    (d.hooks.count > 1 ? fmt(d.hooks.spacing) + ' mm centers · ' : '') +
    (!bedFits(d, P.printer)
      ? 'Outside the print area. Use a larger bed or shorten the bar.'
      : 'Spacing increases automatically for wide arms.')
  );
}
function inspector() {
  const i = current(),
    b = board(),
    panel = $('#right');
  const head = (t) =>
    '<div class="heading"><h2>' + t + '</h2>' + btn('deselect', 'x', 'Clear selection') + '</div>';
  if (i) {
    const d = dims(i, P.grid);
    panel.innerHTML =
      head('Properties') +
      '<div class="preview"><canvas title="Drag to rotate · Scroll to zoom · Double-click to inspect" id="model" width="640" height="420"></canvas><span class="muted" id="pending"></span>' +
      btn('inspect', 'scan', 'Open large 3D view', 'expand', 'Inspect') +
      btn('orbit', 'rotate-3d', 'Reset 3D view') +
      '</div>' +
      '<div class="row"><h3 class="name">' +
      types[i.kind].name +
      '</h3>' +
      btn('type', 'chevrons-up-down', 'Change holder type') +
      '</div>' +
      '<div class="caption"><span id="size">' +
      [d.W, d.D, d.H].join(' × ') +
      ' mm</span><button class="lockLink" data-act="lockPreview" title="Inspect the quarter-turn mechanism">' +
      (d.span ? '2 locks' : '1 lock') +
      ' · ' +
      fitName(P.grid) +
      ' ↗</button></div>' +
      '<div id="itemFit" class="bedAlert" ' +
      (bedFits(d, P.printer) ? 'hidden' : '') +
      '>Too large for ' +
      machine(P).name +
      '. Reduce the size or change printer.</div>' +
      btn('access','move-vertical','Set tool dimensions and lift clearance','border wide','Tool clearance') +
      accessReport(P,i) +
      (d.hooks ? '<p class="hint" id="barInfo">' + barHint(d) + '</p>' : '') +
      (i.kind === 'drawer'
        ? '<button class="soft wide" id="pullDrawer">' + (openBins.has(i.id) ? 'Close drawer' : 'Open drawer') + '</button><p class="hint">Print case back down and bin upright. Lock the empty case first. The bin slides out fully. Test one pair before printing a stack.</p>'
        : i.kind === 'plates'
        ? '<p class="hint">Prototype · Check sheet thickness and leave overhead clearance. Load capacity untested.</p>'
        : i.kind === 'pcb'
          ? '<p class="hint">Bare boards only. Allow clearance for components and connectors.</p>'
          : i.kind === 'scraper'
            ? '<p class="hint">Measure the blade with clearance. Storage only, not a safety cover.</p>'
            : '') +
      (i.kind === 'hammer'
        ? '<p class="hint">Prototype · Load capacity untested. Do not hang a hammer until mounting and strength are verified.</p>'
        : d.span === 0
          ? '<p class="hint">One clip · May rotate under uneven loads.</p>'
          : '') +
      swatches(
        palette.map((c) => [c, c, colors[c]]),
        i.color,
      ) +
      '<hr>' +
      Object.entries(types[i.kind].params)
        .map(
          ([k, [n, m, M, , s = 1, u = 'mm']]) =>
            number(k, n, i.p[k], m, M, s, u, true) +
            (k === 'wall'
              ? '<small class="lineInfo">' + Math.round(i.p[k] / 0.4) + ' × 0.4 mm nominal lines</small>'
              : ''),
        )
        .join('') +
      '<div class="bottom"><details class="anchors" ' +
      (selectedAnchor ? 'open' : '') +
      '><summary class="subline">' +
      icon('magnet') +
      '<span>Board ' +
      (P.boards.indexOf(b) + 1) +
      ' · ' +
      (d.span ? 'Spacing ' + fmt(d.span) + ' mm' : 'Single clip') +
      '</span>' +
      icon('chevron-down') +
      '</summary>' +
      '<p class="hint">Slot center from the top left. ' +
      (d.span ? 'Second twist lock at X = ' + fmt(i.x + d.span) + ' mm.' : '') +
      '</p>' +
      number('ax', 'Anchor X', i.x, 0, b.w, 0.01) +
      number('ay', 'Anchor Y', i.y, 0, b.h, 0.01) +
      '<div class="field"><label for="which">Move to board</label><select id="which">' +
      P.boards
        .map(
          (a, n) =>
            '<option value="' +
            a.id +
            '" ' +
            (a.id === i.b ? 'selected' : '') +
            '>Board ' +
            (n + 1) +
            '</option>',
        )
        .join('') +
      '</select></div></details>' +
      btn('one', 'download', 'Save holder as 3MF', 'soft wide', i.kind === 'drawer' ? '3MF · Case + bin' : '3MF · Single part') +
      '<div class="actions">' +
      btn('clone', 'copy', 'Duplicate holder', 'border', 'Duplicate') +
      btn('delete', 'trash-2', 'Delete holder', 'border danger square') +
      '</div></div>';
    if (i.kind === 'drawer') $('#pullDrawer').onclick = e => {
      if(openBins.has(i.id)) openBins.delete(i.id);
      else openBins.add(i.id);
      e.currentTarget.textContent = openBins.has(i.id) ? 'Close drawer' : 'Open drawer';
      updatePreview(i);
      refresh();
    };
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
        toast('No room on this board.');
        inspector();
      }
    };
    updatePreview(i);
    controls($('#model'), orbit, (fast) => updatePreview(i, fast));
    $('#model').ondblclick = () => inspectPart(i).catch(fail);
  } else if (selected === b.id) {
    const stock = [360, 560, 760].includes(b.w) && b.h === 560;
    panel.innerHTML =
      head('Board ' + (P.boards.indexOf(b) + 1)) +
      '<div class="field"><label for="stock">Size</label><select id="stock">' +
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
      '>Custom size</option></select></div>' +
      number('w', 'Width', b.w, 100, 2000) +
      number('h', 'Height', b.h, 100, 2000) +
      swatches(
        [
          ['white', '#f4f3ef', 'White'],
          ['black', '#34353b', 'Black'],
          ['wood', '#d9b78c', 'Wood'],
          ...(b.h !== 560 || b.w !== 560
            ? [
                ['blue', '#475765', 'Blue grey'],
                ['wine', '#713d49', 'Burgundy'],
              ]
            : []),
        ],
        b.tone,
      ) +
      btn('links','link-2','Connect adjacent boards','border wide','Board connectors') +
      btn('mounting','ruler','Measure the rail and screw offsets','border wide','Mounting holes · '+(railFor(b)?fmt(railFor(b).span)+' mm':'Set up'))+
      '<hr><h3>Wall position</h3><p class="hint">Top left corner in millimeters</p>' +
      number('x', 'Horizontal', b.x, -10000, 10000) +
      number('y', 'Vertical', b.y, -10000, 10000) +
      '<p class="hint">' +
      holes(b, P.grid).list.filter((h) => !h.blocked).length +
      ' usable slots in total</p><hr>' +
      btn('layout', 'layout-grid', 'Arrange boards', 'border wide', 'Arrange boards') +
      '<div class="actions">' +
      btn('clone', 'copy', 'Duplicate empty board', 'border', 'Duplicate') +
      (P.boards.length > 1 ? btn('delete', 'trash-2', 'Delete board', 'border danger square') : '') +
      '</div>';
    $('#stock').onchange = (e) => {
      const w = Number(e.target.value);
      if (w) {
        if (!changeBoard({ ...b, w, h: 560 })) inspector();
      } else $('#n-w').select();
    };
  } else {
    panel.innerHTML =
      head('My wall') +
      '<div class="subline">' +
      icon('ruler') +
      sizeText() +
      '</div>' +
      btn('layout', 'layout-grid', 'Arrange boards', 'border wide', 'Arrange boards') +
      '<hr>' +
      P.boards
        .map(
          (a, n) =>
            '<button class="listItem" data-id="' +
            a.id +
            '">' +
            icon('panels-top-left') +
            'Board ' +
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
      btn('addBoard', 'plus', 'Add board', 'soft wide', 'Add board') +
      '</div>';
  }
}
function sizeText() {
  const r = extent(P);
  return fmt(r.w / 10) + ' × ' + fmt(r.h / 10) + ' cm';
}
let activeLinks=[];
function render() {
  activeLinks=linksFor(P);
  const count=clashes(P).length;
  const toggle=$('[data-act=clearance]');
  toggle.classList.toggle('conflict',count>0);
  toggle.title=count ? count+' possible tool conflicts · Toggle clearance' : 'Show tool space and removal paths';
  $('#tools [data-act=links]').classList.toggle('active',!!P.links);
  machineStatus();
  $('#activeFit').textContent = fitName(P.grid);
  $('#projectName').textContent = P.title;
  document.title = P.title + ' · Pegboard Workshop for IKEA SKÅDIS';
  $('[data-act="undo"]').disabled = !undo.length;
  $('[data-act="redo"]').disabled = !redo.length;
  $('#summary').dataset.info =
    P.boards.length +
    (P.boards.length === 1 ? ' Board' : ' Boards') +
    '　·　' +
    P.items.length +
    ' holders　·　' +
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
    clearance: !!cam.clearance,
    measure: cam.measure && !cam.three,
  })) {
    const b = $('[data-act="' + a + '"]');
    b.classList.toggle('active', on);
    b.setAttribute('aria-pressed', String(on));
  }
  $('#views').hidden = !cam.three;
  $('#summary').textContent = cam.three
    ? 'Drag to orbit · Right-drag to pan · Ctrl-drag to move · Double-click to inspect'
    : $('#summary').dataset.info;
  $('[data-act="pointer"]').title = cam.three ? 'Orbit and select (V)' : 'Select (V)';
  $('#tip').textContent = cam.hand ? 'Drag to pan' : '';
  wall.style.cursor = cam.hand || cam.three ? 'grab' : 'default';
  refresh();
}
