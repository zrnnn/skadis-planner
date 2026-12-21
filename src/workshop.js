const wallColors = {
  Linen: '#eee9df',
  Chalk: '#f8f7f2',
  Stone: '#d7d6d1',
  Clay: '#e4cabb',
  Sage: '#ccd6c6',
  Mist: '#c6d6de',
};
function wallPicker() {
  dialog(
    'Wall finish',
    '<p>Light plaster texture · Front and 3D</p><div class="wallSamples">' +
      Object.entries(wallColors)
        .map(
          ([name, value]) =>
            `<button data-wall="${value}" aria-pressed="${(P.wall || wallColors.Linen) === value}"><i style="background-color:${value}"></i>${name}</button>`,
        )
        .join('') +
      '</div>',
  );
  for (const b of $$('[data-wall]')) b.onclick = () => commit({ ...P, wall: b.dataset.wall });
}
function oversized(p) {
  const parts=p.items.map((i,n)=>({i,n,d:dims(i,p.grid)}));
  for (const [n,i] of linksFor(p).entries()) {
    const {W,H,D}=dims(i,p.grid);
    parts.push({i,n,d:{W,D:H,H:D}});
  }
  return parts.filter(({d})=>!bedFits(d,p.printer));
}
function bedWarnings(p) {
  const bad = oversized(p);
  return bad.length
    ? '<div class="bedAlert" role="alert"><b>Outside the usable print area</b><br>' +
        bad
          .map(({ i, n, d }) => esc(i.kind==='test'?linkName(i,n):baseName(i, n)) + ' · ' + [d.W, d.D, d.H].join(' × ') + ' mm')
          .join('<br>') +
        '<br>Resize these parts or select a larger printer.</div>'
    : '';
}
function machine(p) {
  return printers[p.printer || 'X1C'];
}
function machineLabel(p) {
  const { name, w, d, h } = machine(p);
  return name + ' · ' + [w, d, h].join(' × ') + ' mm';
}
function choosePrinter(back = false) {
  const select =
    '<select id="device">' +
    Object.entries(printers)
      .map(
        ([id, { name, w, d, h }]) =>
          `<option value="${id}" ${(P.printer || 'X1C') === id ? 'selected' : ''}>${name} · ${w} × ${d} × ${h} mm</option>`,
      )
      .join('') +
    '</select>';
  dialog(
    'Printer setup',
    '<label for="device">Bambu Lab · 0.4 mm nozzle</label>' +
      select +
      '<div id="bedReport"></div><p>Checks include edge clearance, excluded areas and 90° rotation. Verify the selected build plate, filament and any brim in Studio.</p><hr><h3>Project settings</h3><p>Holders · 3 wall loops<br>Clips · 4 wall loops and 30% gyroid<br>Clip plates · compact layout, locked</p>' +
      footer('applyDevice', 'Apply'),
  );
  const el = $('#device');
  el.onchange = () => {
    const p = { ...P, printer: el.value };
    $('#bedReport').innerHTML =
      bedWarnings(p) || '<p class="fitsBed">All ' + p.items.length + ' holders fit individually.</p>';
  };
  el.onchange();
  $('[data-act=applyDevice]').onclick = () => {
    if (commit({ ...P, printer: el.value }) && back) action('export');
  };
}
function machineStatus() {
  const b = $('[data-act=printer]'),
    bad = oversized(P);
  b.querySelector('span').textContent =
    machine(P).name + (bad.length ? ' · ' + bad.length + ' too large' : '');
  b.title = machineLabel(P) + ' · Printer setup';
  b.classList.toggle('oversized', !!bad.length);
}
function jobKeys(p, i) {
  const clip = meshKey(newItem('clip'), p.grid);
  return [
    i.id + '-' + meshKey(i, p.grid),
    ...(i.kind === 'drawer' ? [i.id + '-bin-' + meshKey(i,p.grid)] : []),
    i.id + '-1-' + clip,
    ...(dims(i, p.grid).span ? [i.id + '-2-' + clip] : []),
  ];
}
function cleanProgress(p) {
  if (!p.done?.length) return p;
  const valid = new Set([...p.items,...linksFor(p)].flatMap((i) => jobKeys(p, i)));
  return { ...p, done: p.done.filter((id) => valid.has(id)) };
}
function checks(p, i, n) {
  const label = j => i.kind==='drawer' ? ['Case','Bin','Clip 1','Clip 2'][j] : j ? 'Clip '+j : i.kind==='test'?'Link':'Holder';
  return jobKeys(p, i)
    .map(
      (id, j) =>
        `<label class="tick"><input type="checkbox" value="${esc(id)}" aria-label="Part ${n + 1} ${label(j)}" ${p.done?.includes(id) ? 'checked' : ''}>${label(j)}</label>`,
    )
    .join('');
}
// Runs in both the standalone plan and the planner's embedded print view.
function trackPrints() {
  const boxes = [...document.querySelectorAll('.tick input')],
    status = document.querySelector('#doneCount');
  const key = 'skadis-print-v1:' + location.pathname + ':' + JSON.stringify(boxes.map((b) => b.value));
  if (self === top)
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (Array.isArray(saved)) boxes.forEach((b, j) => (b.checked = !!saved[j]));
    } catch {}
  function update() {
    const count = boxes.filter((b) => b.checked).length;
    status.textContent = count + ' / ' + boxes.length + ' printed';
    document.querySelector('progress').value = count;
    for (const tr of document.querySelectorAll('#jobs tr')) {
      tr.classList.toggle('completed', !tr.querySelector('input:not(:checked)'));
    }
  }
  document.addEventListener('change', () => {
    update();
    if (self === top)
      try {
        localStorage.setItem(key, JSON.stringify(boxes.map((b) => b.checked)));
      } catch {}
  });
  document.querySelector('#printNow').onclick = () => window.print();
  update();
}
function showPlan() {
  dialog('Build & print plan', '<iframe id="printFrame" title="Build and print plan"></iframe>');
  modal.className = 'planDialog';
  const frame = $('#printFrame');
  frame.onload = () => {
    const doc = frame.contentDocument;
    doc.addEventListener('change', () => {
      const done = [...doc.querySelectorAll('.tick input:checked')].map((b) => b.value);
      P = { ...P, done };
      store();
    });
  };
  frame.srcdoc = plan(P);
}
const planCSS = `
#jobs{scroll-margin-top:78px}
#jobs td{vertical-align:top}
#jobs td:nth-child(4),#jobs td:nth-child(5){white-space:nowrap}
#jobs tr.completed{background:#e8f1e4}
.printBar{position:sticky;top:0;background:#f6f4ee;display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:12px;margin:12px 0}
.printBar progress{accent-color:#537757;flex:1}
.printBar a{color:#5d4b37}
.printBar button{background:#655740;border:none;border-radius:9px;color:white;font:inherit;cursor:pointer;padding:7px 12px}
.tick{display:flex;gap:4px;align-items:center;white-space:nowrap;cursor:pointer;padding:2px 0}
.tick input{width:16px;height:16px;accent-color:#537757;cursor:pointer}
.bedAlert{color:#863a1d}
@media print{.printBar{position:static;padding:0}.printBar button,.printBar a{display:none}.tick input{width:11px;height:11px}.tick{font-size:8pt}#jobs td{padding:4px}}
`;
