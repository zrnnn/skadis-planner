function dialog(title, content, big = false) {
  modal.className = big ? 'big' : '';
  modal.innerHTML =
    '<div class="heading"><h2>' + title + '</h2>' + btn('close', 'x', 'Close') + '</div>' + content;
  if (!modal.open) modal.showModal();
  modal.scrollTop = 0;
}
function option(a, ic, t, s = '') {
  return (
    '<button data-act="' +
    a +
    '" class="option wide">' +
    icon(ic) +
    '<span>' +
    t +
    (s ? '<small>' + s + '</small>' : '') +
    '</span></button>'
  );
}
function footer(a, t, extra = '') {
  return (
    '<div class="error" role="alert"></div><div class="actions">' +
    extra +
    btn(a, null, t, 'primary', t) +
    '</div>'
  );
}
function gridDialog(g) {
  let fields = Object.entries(settings).map(([k, [n, m, M]]) => number(k, n, g[k], m, M, 0.01));
  dialog(
    'Grid &amp; fit',
    '<div class="fitSettings"><h3>Mounting surface</h3>' +
      '<div class="mountChoice"><button id="woodFit">Painted SKÅDIS<small>5.2 mm</small></button>' +
      '<button id="rawFit">Unpainted SKÅDIS<small>4.77 mm</small></button>' +
      '<button id="metalFit">BRÄNNBOLL<small>0.9 mm</small></button></div>' +
      '<p id="mountInfo"></p>' + fields[10] +
      '<div class="fitBox"><h3>Clip fit <span id="fitLabel" aria-live="polite"></span></h3><div class="fitChoice">' +
      Object.keys(fitProfiles).map(name =>
        '<button type="button" data-fit="' + name + '"><b>' + name[0] + ' · ' + name +
        '</b><small>' + ({ Loose: 'More room', Mid: 'Start here', Tight: 'Less play' })[name] + '</small></button>',
      ).join('') +
      '</div><p>Print <b>Export → Fit test</b> first. Start with <b>M</b>. Try <b>L</b> if it binds or <b>T</b> if it wobbles. The clip should tighten by hand in a quarter-turn. Never force it.</p><p id="camNote">Cam V5 is 0.10 mm tighter than V4. Try Loose first when upgrading. The slot accepts a small flat blade. Never force the grip.</p></div>' +
      '<details class="gridAdvanced"><summary>Advanced grid &amp; clip settings</summary>' +
      '<label class="check"><input type="checkbox" id="flatLock" ' +
      (g.flat ? 'checked' : '') +
      '>Flat T · quarter-turn grip</label><p>Off selects Compact V3. Use matching holders and clips. Clearances below are measured before clamping.</p>' +
      '<div class="dual">' + fields.slice(-2).join('') + '</div>' +
      '<div id="camControl"><label for="camLift">Additional cam lift</label> <select id="camLift"><option value="0">0.00 mm</option><option value="0.1">0.10 mm</option><option value="0.2">0.20 mm</option></select></div>' +
      '<h3>Spacing and offset</h3><div class="dual">' +
      fields.slice(0, 4).join('') +
      '</div>' +
      '<h3>Margins to slot centers</h3><p>Left and top define the origin. Right and bottom are minimum margins.</p><div class="dual">' +
      fields.slice(4, 8).join('') +
      '</div>' +
      '<label class="check"><input id="short" type="checkbox" ' +
      (g.short ? 'checked' : '') +
      '>Offset first row to the right</label>' +
      '<label class="check"><input id="blocked" type="checkbox" ' +
      (g.blocked ? 'checked' : '') +
      '>Reserve four outer slots for mounting</label>' +
      '<h3>Slots and mounting</h3><div class="dual">' +
      fields.slice(8, 10).join('') +
      '</div>' +
      '<p>Slot radius is half its width. The clip shaft allows clearance on both sides. Holders keep their slot where possible.</p></details></div>' +
      footer('setGrid', 'Apply', btn('defaultGrid', null, 'Defaults', 'border', 'Defaults')),
    true,
  );
  $('#camLift').value = String(g.camLift ?? 0);
  const showFit = () => {
    const mount = { flat: $('#flatLock').checked, boardT: val('boardT') };
    for (const [id, thickness] of [['woodFit', 5.2], ['rawFit', 4.77], ['metalFit', 0.9]])
      $('#' + id).setAttribute('aria-pressed', String(mount.flat && mount.boardT === thickness));
    $('#mountInfo').textContent = mount.boardT < 2
      ? 'Check thickness, slots and rear obstructions. This setting applies to all boards.'
      : 'Measure your board. These estimates apply to the whole project.';
    $('#camControl').hidden = $('#camNote').hidden = !hasCam(mount);
    const current = { ...mount, sidePlay: val('sidePlay'), backPlay: val('backPlay'), camLift: Number($('#camLift').value) };
    const active = fitName(current);
    const gap = lockedGap(current);
    $('#fitLabel').textContent = active + (!mount.flat ? ' · Compact V3' : mount.boardT >= 2 && Number.isFinite(gap)
      ? ' · Cam V5 · ' + gap.toFixed(2) + ' mm locked gap' : '');
    for (const b of $$('[data-fit]')) b.setAttribute('aria-pressed', String(b.dataset.fit === active));
  };
  for (const b of $$('[data-fit]'))
    b.onclick = () => {
      for (const [key, value] of Object.entries(
        profilesFor({ flat: $('#flatLock').checked, boardT: val('boardT') })[b.dataset.fit],
      ))
        $(key === 'camLift' ? '#camLift' : '#modal #n-' + key).value = value;
      showFit();
    };
  for (const [id, t] of [
    ['woodFit', 5.2],
    ['rawFit', 4.77],
    ['metalFit', 0.9],
  ])
    $('#' + id).onclick = () => {
      $('#flatLock').checked = true;
      $('#modal #n-boardT').value = t;
      $('[data-fit=Mid]').click();
    };
  $('#camLift').onchange = showFit;
  $('#flatLock').onchange = () => $('[data-fit=Mid]').click();
  for (const key of ['boardT', 'sidePlay', 'backPlay']) $('#modal #n-' + key).oninput = showFit;
  showFit();
  modal.scrollTop = 0;
}
const val = (k) => $('#modal #n-' + k).valueAsNumber;
function setGrid() {
  const grid = {
    flat: $('#flatLock').checked,
    short: $('#short').checked,
    blocked: $('#blocked').checked,
  };
  for (let k in settings) grid[k] = val(k);
  if (hasCam(grid)) grid.camLift = Number($('#camLift').value);
  const p = { ...P, grid, items: [] };
  try {
    validate(p);
  } catch (e) {
    return fail(e);
  }
  for (const i of P.items) {
    const b = P.boards.find((b) => b.id === i.b),
      old = holes(b, P.grid).map.get(i.x + ',' + i.y);
    const a = holes(b, grid).rows[old.row]?.[old.col];
    let j = a && { ...i, x: a.x, y: a.y };
    if (!j || !fits(j, p)) {
      const r = bounds(i, P.grid);
      j = nearest(i, b, r.x + r.w / 2, r.y + r.h / 2, p, 100);
    }
    if (!j) return fail(Error('No matching slot for ' + types[i.kind].name + '. Make room first.'));
    p.items.push(j);
  }
  if (commit(p)) toast('Grid updated · ' + fitName(grid) + ' clips · ' + fmt(grid.boardT) + ' mm board');
}
function action(a) {
  if (a.startsWith('add-')) return addBoard(+a.slice(4));
  if (a.startsWith('kind-')) {
    const i = current(),
      k = a.slice(5);
    modal.close();
    return changeItem({ ...i, kind: k, p: params(k), color: palette[types[k].color] });
  }
  switch (a) {
    case 'links': return linksDialog();
    case 'links0': case 'links1': case 'links2':
      commit({...P,links:Number(a.at(-1))});
      return linksDialog();
    case 'clearance':
      cam.clearance=!cam.clearance;
      toggles(); refresh();
      if(cam.clearance) toast('Tool space · Dashed = lift path · Red = possible conflict');
      return;
    case 'access': return accessDialog(current());
    case 'resetSpace':
    case 'applySpace': {
      if(a==='applySpace' && modal.querySelector('input:invalid')) {
        modal.querySelector('input:invalid').reportValidity();
        return;
      }
      const i={...current()};
      if(a==='resetSpace') delete i.access;
      else i.access=Object.fromEntries(spaceFields.map(([key])=>[key,val(key)]));
      cam.clearance=true;
      return commit(replaceItem(i));
    }
    case 'printer':
      return choosePrinter();
    case 'exportPrinter':
      return choosePrinter(true);
    case 'printPlan':
      return showPlan();
    case 'wallColor':
      return wallPicker();
    case 'undo':
      historyMove(undo, redo);
      break;
    case 'redo':
      historyMove(redo, undo);
      break;
    case 'catalog':
      catalog();
      break;
    case 'project':
      dialog(
        'Project',
        '<div class="row"><input type="text" aria-label="Project name" maxlength="65" id="rename" value="' +
          esc(P.title) +
          '">' +
          btn('rename', 'check', 'Rename', 'primary') +
          '</div><hr>' +
          option('new', 'file-plus-2', 'New project', 'Start with an empty board') +
          option('load', 'folder-open', 'Open project', 'Open a JSON file') +
          option('save', 'save', 'Save project', 'Download an editable JSON file') +
          option('toolWall','layout-grid','Workshop essentials','10 new holders · check tool space') +
          option('drawerWall', 'layout-grid', 'Drawer cabinet', '2 × 3 removable drawers · 12 T-clips') +
          option(
            'completeSet',
            'panels-top-left',
            'Complete library',
            library.length + ' designs · one of each holder',
          ) +
          option(
            'makerWall',
            'layout-grid',
            'Maker station',
            '12 holders for printing, electronics and tools',
          ) +
          option(
            'metalWall',
            'layout-grid',
            'BRÄNNBOLL · side panel',
            'Estimate · 360 × 360 mm work area, 0.9 mm steel. Verify slots and obstructions.',
          ) +
          option('hookWall', 'layout-grid', 'Hook bars', 'Four 8-hook bars · 20 mm centers') +
          option('example', 'layout-template', 'Open sample wall') +
          option(
            'workshop',
            'blocks',
            'Tool collection',
            'Drill bits, cables, pliers, hammer, caliper and hooks',
          ) +
          '<p class="error"></p><p>This browser remembers your last wall when local storage is available. Save a file for a permanent copy.</p>',
      );
      $('#rename').onkeydown = (e) => {
        if (e.key === 'Enter') action('rename');
      };
      break;
    case 'rename':
      if ($('#rename').value.trim()) commit({ ...P, title: $('#rename').value.trim() });
      else fail(Error('Enter a project name.'));
      break;
    case 'new':
    case 'metalWall':
    case 'toolWall':
    case 'drawerWall':
    case 'hookWall':
    case 'completeSet':
    case 'makerWall':
    case 'workshop':
    case 'example': {
      const p =
        a === 'new'
          ? empty()
          : a === 'metalWall'
            ? metalWall()
            : a === 'toolWall' ? toolWall() : a === 'drawerWall' ? drawerWall() : a === 'hookWall'
                ? hookWall()
                : a === 'completeSet'
                  ? completeSet()
                  : a === 'makerWall'
                    ? makerWall()
                    : a === 'workshop'
                      ? workshop()
                      : example();
      cam.clearance=false;
      openBins.clear();
      if (a === 'drawerWall') openBins.add(p.items[3].id);
      cam.three = a === 'drawerWall';
      cam.hand = false;
      p.printer = P.printer;
      p.wall = P.wall;
      commit(p, (a === 'drawerWall' ? p.items[3] : p.items[0])?.id || p.boards[0].id, true);
      if (a === 'drawerWall') Object.assign(cam, { zoom: 2.45, yaw: -0.31, elev: 0.26 });
      closePanels();
      break;
    }
    case 'save':
      download(projectJSON(P), filename(P.title) + '.json', 'application/json');
      modal.close();
      toast('Project saved as JSON.');
      break;
    case 'load':
      $('#file').click();
      break;
    case 'export':
      dialog(
        'Export',
        option('exportPrinter', 'printer', machineLabel(P), 'Change printer · 0.4 mm nozzle') +
          option('settings', 'settings-2', 'Grid &amp; fit · ' + fitName(P.grid), lockName(P.grid) + ' · ' + fmt(P.grid.boardT) + ' mm board · Change fit') +
          bedWarnings(P) + accessReport(P) +
          option('links','link-2','Board connectors',activeLinks.length+' auto links · configure seams') +
          ((P.items.length || activeLinks.length)
            ? option(
                'bambu',
                'layout-grid',
                'Bambu Studio project · 3MF',
                P.items.length +
                  ' holders · ' +activeLinks.length+' links · ' +
                  clipCount(P) +
                  ' ' +
                  fitName(P.grid) +
                  ' clips · locked clip plates',
              )
            : '') +
          ((P.items.length || activeLinks.length)
            ? option(
                'clipsOnly',
                'layout-grid',
                'Clip plates · 3MF',
                clipCount(P) + ' clips · 4 walls · 30% gyroid · locked',
              )
            : '') +
          option(
            'bundle',
            'package',
            'Print kit · ZIP',
            P.items.length + ' holders, clip, fit test, STEP, plan and project',
          ) +
          (current()
            ? option('one', 'box', types[current().kind].name + ' · 3MF', current().kind === 'drawer' ? 'ZIP · case and bin, without clips' : 'Geometry only, without clips')
            : '') +
          (current()
            ? option(
                'step',
                'box',
                'STEP · ' + types[current().kind].name,
                current().kind === 'drawer' ? 'ZIP · separate case and bin solids' : 'Editable solid for FreeCAD and other CAD tools',
              )
            : '') +
          option(
            'bridge',
            'link-2',
            'Manual board connector · 3MF',
            'Side-by-side boards · one link and two matching clips',
          ) +
          option(
            'sample',
            'ruler',
            'Fit test · 3MF',
            'One shared seat + 3 engraved clips · Loose, Mid, Tight',
          ) +
          option(
            'plan',
            'clipboard-list',
            'Build &amp; print plan · HTML',
            'Dimensions, anchors and parts list. Print to PDF.',
          ) +
          '<hr><p>' +
          notice +
          '</p>' +
          licenseLine +
          '<div class="error"></div>',
      );
      if (oversized(P).length) $('[data-act=bambu]').disabled = true;
      break;
    case 'bridge':
      dialog(
        'Board connector',
        '<p>Measure between two slot centers on the same row across the seam. Use only on aligned, independently mounted boards of equal thickness. This is an alignment aid.</p>' +
          number('span', 'Slot center distance', P.grid.pitch, 30, 160, 0.1) +
          '<p>' +
          lockName(P.grid) +
          ' · ' +
          fitName(P.grid) +
          ' · ' +
          P.grid.boardT +
          ' mm panel</p>' +
          footer('bridgeFile', 'Download 3MF'),
      );
      break;
    case 'bridgeFile':
      exportBridge(val('span')).catch(fail);
      break;
    case 'lockPreview':
      previewLock().catch(fail);
      break;
    case 'step':
    case 'clipsOnly':
    case 'bambu':
    case 'one':
    case 'sample':
    case 'plan':
    case 'bundle':
      exportFiles(a).catch(fail);
      break;
    case 'mounting':return mountingDialog();
    case 'saveRail':return setRail(true);
    case 'resetRail':return setRail(false);
    case 'settings':
      gridDialog(P.grid);
      break;
    case 'defaultGrid':
      gridDialog({ ...gridDefault, flat: true, ...camFits.Mid });
      break;
    case 'setGrid':
      setGrid();
      break;
    case 'close':
      modal.close();
      break;
    case 'addBoard':
      dialog(
        'Add board',
        [360, 560, 760]
          .map((w) => option('add-' + w, 'plus', 'SKÅDIS · ' + w / 10 + ' × 56 cm'))
          .join('') +
          option('custom', 'ruler', 'Custom size') +
          '<hr>' +
          option('layout', 'layout-grid', 'Arrange boards', 'Row, column or 2 × 2') +
          '<div class="error"></div>',
      );
      break;
    case 'custom':
      dialog(
        'Custom size',
        number('customW', 'Width', 600, 100, 2000) +
          number('customH', 'Height', 400, 100, 2000) +
          footer('applyCustom', 'Add'),
      );
      break;
    case 'applyCustom':
      addBoard(val('customW'), val('customH'));
      break;
    case 'layout':
      dialog(
        'Arrange boards',
        '<p>Move boards with their holders. Extra boards match the selected size.</p>' +
          '<div class="layout">' +
          [
            [2, 1],
            [3, 1],
            [2, 2],
            [1, 3],
          ]
            .map(([x, y]) => btn('arr' + x + y, null, x + ' × ' + y, 'border', x + ' × ' + y))
            .join('') +
          '</div>' +
          number('cols', 'Columns', Math.min(4, P.boards.length), 1, 16, 1, '') +
          number('rows', 'Rows', Math.ceil(P.boards.length / 4), 1, 16, 1, '') +
          number('gap', 'Spacing', 5, 0, 500) +
          footer('applyLayout', 'Arrange'),
      );
      break;
    case 'arr21':
    case 'arr31':
    case 'arr22':
    case 'arr13':
      $('#n-cols').value = a[3];
      $('#n-rows').value = a[4];
      break;
    case 'applyLayout': {
      const c = val('cols'),
        r = val('rows');
      if (!(Number.isInteger(c) && Number.isInteger(r) && c > 0 && r > 0 && c * r <= 16))
        return fail(Error('Choose between 1 and 16 boards.'));
      layout(c, r, val('gap'));
      break;
    }
    case 'holders':
    case 'boards':
      setMode(a);
      break;
    case 'front':
    case 'three':
      cam.three = a === 'three';
      cam.hand = false;
      resetView();
      toggles();
      break;
    case 'pointer':
    case 'hand':
      cam.hand = a === 'hand';
      toggles();
      break;
    case 'fit':
      resetView();
      break;
    case 'minus':
      zoomBy(0.8);
      break;
    case 'plus':
      zoomBy(1.25);
      break;
    case 'measure':
      cam.measure = !cam.measure;
      cam.three = false;
      toggles();
      break;
    case 'inspect':
      inspectPart(current()).catch(fail);
      break;
    case 'leftView':
    case 'rightView':
    case 'highView':
    case 'isoView': {
      const [yaw, elev] = {
        leftView: [-0.92, 0.28],
        rightView: [0.92, 0.28],
        highView: [0, 1.08],
        isoView: [0.44, 0.36],
      }[a];
      Object.assign(cam, { yaw, elev });
      refresh();
      break;
    }
    case 'orbit':
      Object.assign(orbit, homePart());
      updatePreview(current());
      break;
    case 'deselect':
      select(null);
      closePanels();
      break;
    case 'clone':
      if (current()) addAtFree(current());
      else if (selected) {
        let b = board();
        const e = extent(P),
          n = { ...b, id: uid(), x: e.x + e.w + 10, y: e.y };
        commit({ ...P, boards: [...P.boards, n] }, n.id, true);
      }
      break;
    case 'type':
      dialog(
        'Change holder',
        library
          .filter((k) => k !== current().kind)
          .map((k) => option('kind-' + k, 'box', types[k].name))
          .join(''),
      );
      break;
    case 'delete':
      remove();
      break;
    case 'closePanels':
      closePanels();
      break;
    case 'showLib':
      showPanel('#left');
      break;
    case 'showProps':
      showPanel('#right');
      break;
    case 'help':
      dialog(
        'FAQ &amp; help',
        faqContent() +
          '<details class="sourceNotes"><summary>Controls, measurements &amp; model credits</summary><h3>Plan a wall</h3><p>Click the project name to start over or open the example. In Front view drag holders or boards. Alt disables edge snapping. Add board lets you arrange a row or grid.</p>' +
          '<p>Arrow keys move the selection. Delete removes it. Ctrl+D duplicates it. Scroll to zoom, F to fit. In 3D, drag to orbit, right-drag to pan and Ctrl-drag a holder to reposition it. Double-click a holder to inspect it. Use the project menu to open Tool collection.</p>' +
          '<h3>Flat T references</h3><p>Parametric redesign. <a target="_blank" rel="noopener" href="https://makerworld.com/en/models/859600">samulski · Twist Clip</a> (CC BY-NC 4.0, based on LineArcLine), <a target="_blank" rel="noopener" href="https://makerworld.com/en/models/2674413">OGvncnt · steel fit</a> (CC BY 4.0) and <a target="_blank" rel="noopener" href="https://makerworld.com/en/models/904229">RobVanBobbert · alignment concept</a>. BRÄNNBOLL layout is an estimate. Check for rails, hidden holes and clearance behind the sheet.</p>' +
          '<h3>Measurements</h3><p><a target="_blank" rel="noopener" href="https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-10321618/">IKEA Germany</a> lists widths of 36, 56 and 76 cm at 56 cm high. Slot estimates follow <a target="_blank" rel="noopener" href="https://vertex.mintmotive.com.au/learn/skadis">VERTEX</a> and <a target="_blank" rel="noopener" href="https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c">Skadis Generator</a>. Margins and four mounting points are estimated from photos. Adjust Grid &amp; fit before printing.</p>' +
          '<h3>Printing</h3><p>' +
          notice +
          ' Leave space above tools for removal. Check the sliced paths before printing. Some Bambu Studio profiles report ZFiller errors even when slicing completes.</p>' +
          '<p>Independent of IKEA. All geometry is processed locally with <a href="https://github.com/sgenoud/replicad" target="_blank" rel="noopener">Replicad</a> and OpenCascade.</p></details><details class="sourceNotes"><summary>License &amp; third-party notices</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px">' +
          esc(NOTICES) +
          '</pre></details>',
        true,
      );
      break;
  }
}
renderLibrary();
if (openBins.has(selected)) Object.assign(cam, { three:true, zoom:2.45, yaw:-0.31, elev:0.26 });
render();

async function previewLock() {
  const g = P.grid,
    i = newItem('test');
  dialog(
    (g.flat ? 'Flat T · ' : 'Compact Twist-Lock · ') + fitName(g),
    '<p>Insert vertically and turn clockwise to the stop. Use light hand pressure only.</p>' +
      '<canvas id="keyView" width="800" height="470" aria-label="Mount and quarter-turn grip"></canvas>' +
      '<div class="row"><label for="keyAngle">Turn angle</label><strong id="degrees">90°</strong></div>' +
      '<input type="range" id="keyAngle" min="0" max="90" value="90" style="--pct:100%">' +
      '<div class="row"><span>Insert</span><span>Locked</span></div>' +
      (g.flat
        ? '<p>2 mm seat · 1 mm recess · ' + (hasCam(g) ? '4' : '2') + ' mm exposed grip.'
        : '<p>3 mm seat · 2.5 mm recess · 5 mm exposed grip.') +
      ' Prototype without a detent. Check the fit before use.</p>' +
      '<div class="error"></div>' +
      btn('settings', 'settings-2', 'Change fit', 'wide', 'Change fit · ' + fitName(g)) +
      btn('sample', 'download', 'Download fit test', 'primary wide', 'Fit test · L / M / T · 3MF'),
  );
  const cv = $('#keyView'),
    slider = $('#keyAngle'),
    label = $('#degrees');
  const [plate, clip] = await Promise.all([getMesh(i, g), getMesh(newItem('clip'), g)]);
  if (!cv.isConnected) return;
  slider.oninput = () => {
    const angle = +slider.value;
    label.textContent = angle + '°';
    slider.style.setProperty('--pct', (angle / 90) * 100 + '%');
    const model = mountAt(plate, clip, i, g, angle);
    drawPreview(cv, model, '#94b49f', 0.42, 0.24, true);
  };
  slider.oninput();
}

function catalog(term = '', pos = 0) {
  dialog(
    'Holder library',
    '<div class="catalogSearch"><input type="search" id="catalogQuery" placeholder="Search by tool or accessory" aria-label="Filter catalog"><span id="matches"></span></div><div id="gallery"></div>',
  );
  modal.classList.add('catalog');
  const search = $('#catalogQuery'),
    gallery = $('#gallery');
  function filter() {
    const keys = filterHolders(library, search.value);
    $('#matches').textContent = keys.length + ' of ' + library.length;
    for (const tile of gallery.children) tile.hidden = !keys.includes(tile.dataset.key);
  }
  for (const k of library) {
    const item = libraryItem(k),
      { W, D, H } = dims(item, P.grid);
    const tile = document.createElement('article');
    tile.dataset.key = k;
    tile.innerHTML =
      '<button class="look" title="Inspect ' +
      types[k].name +
      '"><canvas width="320" height="210"></canvas><b>' +
      types[k].name +
      '</b></button><div><small>' +
      [W, D, H].map(fmt).join(' × ') +
      ' mm</small><button title="Add ' +
      types[k].name +
      '">' +
      icon('plus') +
      '</button></div>';
    const [look, add] = tile.querySelectorAll('button');
    look.onclick = () => {
      const pos = gallery.scrollTop,
        term = search.value;
      inspectPart(item).catch(fail);
      const back = document.createElement('button');
      back.textContent = '← Library';
      back.onclick = () => catalog(term, pos);
      modal.querySelector('.heading').prepend(back);
    };
    add.onclick = () => {
      modal.close();
      addAtFree(item);
    };
    gallery.append(tile);
    libraryThumb(tile.querySelector('canvas'), k);
  }
  search.value = term;
  search.oninput = filter;
  filter();
  search.focus();
  gallery.scrollTop = pos;
}
