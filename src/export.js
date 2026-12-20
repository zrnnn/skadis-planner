const clipCount = (p) => p.items.reduce((n, i) => n + (dims(i, p.grid).span ? 2 : 1), 0);
function download(data, name, type = 'application/octet-stream') {
  const url = URL.createObjectURL(new Blob([data], { type })),
    a = document.createElement('a');
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
const filename = (s) => s.replace(/[^\p{L}\p{N}._-]+/gu, '-').slice(0, 65) || 'Wand';
const baseName = (i, n) => String(n + 1).padStart(2, '0') + '-' + types[i.kind].name;
const projectJSON = (p) => JSON.stringify(p, null, 2);
const notice =
  'Befestigung vorab mit der Passprobe prüfen. Plattenstärke und Freiraum hinter der Platte messen. Montageleisten und Schrauben vor Ort berücksichtigen. Keine geprüfte Traglast. Twist-Lock senkrecht einstecken und 90° drehen. Prototyp ohne Rastung. Drucker, Material und Stützen im Slicer prüfen.';
const planText =
  'Koordinaten in mm ab der linken oberen Ecke, X nach rechts und Y nach unten. Die Plattenposition bezieht sich auf den Projektursprung. Die Anker bezeichnen Lochmitten auf der jeweiligen Platte. Die Halter sind von vorn als Rechtecke dargestellt. Platz für Werkzeug und Drehgriff einplanen.';
function plan(p) {
  const e = extent(p),
    g = p.grid;
  const rect = (r, fill, rx = 4, stroke = '#8e96a4') =>
    '<rect x="' +
    r.x +
    '" y="' +
    r.y +
    '" width="' +
    r.w +
    '" height="' +
    r.h +
    '" fill="' +
    fill +
    '" rx="' +
    rx +
    '" stroke="' +
    stroke +
    '" />';
  const label = (x, y, n, size = 18) =>
    '<text x="' +
    x +
    '" y="' +
    y +
    '" font-size="' +
    size +
    '" text-anchor="middle" fill="#19243b" font-weight="bold">' +
    n +
    '</text>';
  let svg = '',
    boards = '',
    items = '';
  for (const [index, b] of p.boards.entries()) {
    const grid = holes(b, g);
    svg +=
      '<g transform="translate(' +
      b.x +
      ' ' +
      b.y +
      ')">' +
      rect({ x: 0, y: 0, w: b.w, h: b.h }, '#f5f6f7', 12);
    for (let h of grid.list)
      svg += h.blocked
        ? '<circle cx="' + h.x + '" cy="' + h.y + '" r="7" fill="#71788a"/>'
        : rect(
            { x: h.x - g.slotW / 2, y: h.y - g.slotH / 2, w: g.slotW, h: g.slotH },
            '#c5c8cf',
            g.slotW / 2,
            'none',
          );
    svg += label(b.w / 2, 16, 'P' + (index + 1), 14);
    for (const [n, i] of p.items.entries())
      if (i.b === b.id) {
        const r = bounds(i, g),
          d = dims(i, g);
        svg += rect(r, i.color, 4, '#29374c') + label(r.x + r.w / 2, r.y + r.h * 0.68, n + 1);
        for (const a of new Set([0, d.span]))
          svg +=
            '<circle cx="' +
            round(i.x + a) +
            '" cy="' +
            i.y +
            '" r="4" fill="white" stroke="#1b2b44" stroke-width="2"/>';
      }
    svg += '</g>';
    boards +=
      '<tr><th>P' +
      (index + 1) +
      '</th><td>' +
      b.w +
      ' × ' +
      b.h +
      ' · ' +
      { white: 'Weiß', wood: 'Holz', black: 'Schwarz', blue: 'Dunkelblaugrau', wine: 'Dunkelrot' }[
        b.tone
      ] +
      '</td><td>' +
      b.x +
      ' / ' +
      b.y +
      '</td><td>' +
      grid.rows.length +
      ' Reihen, ' +
      grid.list.length +
      ' Positionen, davon ' +
      grid.list.filter((h) => h.blocked).length +
      ' gesperrt</td></tr>';
  }
  for (const [n, i] of p.items.entries()) {
    const d = dims(i, g);
    items +=
      '<tr><th>' +
      (n + 1) +
      '</th><td>' +
      types[i.kind].name +
      '<br>' +
      colors[i.color] +
      '</td><td>P' +
      (p.boards.findIndex((b) => b.id === i.b) + 1) +
      '</td><td>' +
      fmt(i.x) +
      ' / ' +
      fmt(i.y) +
      (d.span ? '<br>' + fmt(i.x + d.span) + ' / ' + fmt(i.y) : '') +
      '</td><td>' +
      [d.W, d.D, d.H].join(' × ') +
      '</td><td>' +
      Object.entries(i.p)
        .map(([k, v]) => types[i.kind].params[k][0] + ' ' + fmt(v) + (types[i.kind].params[k][5] ?? ' mm'))
        .join(', ') +
      '</td></tr>';
  }
  return (
    '<!DOCTYPE html><html lang="de"><meta charset="utf-8"><title>' +
    esc(p.title) +
    ' · Wandplan</title><style>body{max-width:1000px;margin:32px auto;font:14px/1.5 system-ui;color:#19243b;padding:0 12px}h1{margin-bottom:0}h2{font-size:17px;margin:18px 0 6px}svg{display:block;width:100%;height:auto;max-height:59vh;margin:24px auto}table{width:100%;border-collapse:collapse;font-size:13px;text-align:left}th,td{border-bottom:1px solid #dfe4ed;padding:7px}thead{background:#edf1fa}small{color:#556075}tr,h2,svg{break-inside:avoid}h2{break-after:avoid}@media print{body{margin:0;font-size:10pt}svg{max-height:125mm}table{font-size:9pt}h2.parts{break-before:page;margin-top:0}td:nth-child(4),td:nth-child(5),th:nth-child(4){white-space:nowrap}thead{display:table-header-group}*{print-color-adjust:exact}}</style><body><small>SKÅDIS Planner · SKÅDIS · Belegungsplan · alle Maße in mm</small><h1>' +
    esc(p.title) +
    '</h1>Gesamtmaß ' +
    e.w +
    ' × ' +
    e.h +
    ' mm · ' +
    p.boards.length +
    (p.boards.length === 1 ? ' Platte' : ' Platten') +
    ' · ' +
    p.items.length +
    ' Halter' +
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    [e.x - 5, e.y - 5, e.w + 10, e.h + 10].join(' ') +
    '">' +
    svg +
    '</svg><p>' +
    planText +
    ' Weiße Punkte markieren die Anker, graue Kreise gesperrte Positionen. Keine Bohrschablone.</p>' +
    '<h2>Platten und Positionen</h2><table><thead><tr><th>Nr.</th><th>B × H</th><th>X / Y</th><th>Raster</th></tr></thead>' +
    boards +
    '</table>' +
    '<h2 class="parts">Stückliste und Clippositionen · ' +
    esc(p.title) +
    '</h2><table><thead><tr><th>Nr.</th><th>Halter</th><th>Platte</th><th>Anker X / Y</th><th>B × T × H¹</th><th>Parameter</th></tr></thead>' +
    items +
    '</table>' +
    '<p><b>' +
    clipCount(p) +
    ' × Twist-Lock</b> zusätzlich drucken.</p><p>¹ Breite × Tiefe × Höhe ohne Befestigung. Die Twist-Locks ragen ' +
    fmt(g.boardT + g.backPlay + 3) +
    ' mm hinter die Vorderfläche. Farben dienen der Planung. Dateinummern entsprechen den Haltern.</p>' +
    '<h2>Raster und Passung · nicht von IKEA bestätigt</h2>' +
    Object.entries(settings)
      .map(([k, [n]]) => n + ' ' + fmt(g[k]))
      .join(' · ') +
    '. Randwerte bis zur Lochmitte, rechts und unten als Mindestmaß. Erste Reihe ' +
    (g.short ? 'mit' : 'ohne') +
    ' X-Versatz. Endradius ' +
    fmt(g.slotW / 2) +
    ' mm. Clip-Hüllkreis ' +
    fmt(g.slotW - 2 * g.sidePlay) +
    ' mm.<h2>Vor dem Druck</h2><p>' +
    notice +
    '</p></body></html>'
  );
}
async function exportFiles(mode) {
  const p = validate(P),
    name = filename(p.title),
    selectedItem = current();
  if (mode === 'plan') {
    download(plan(p), name + '-Plan.html', 'text/html');
    modal.close();
    return;
  }
  if (['one', 'sample', 'bambu'].includes(mode)) {
    const sample = mode === 'sample';
    modal.close();
    toast('3MF wird geprüft …');
    try {
      if (mode === 'one') {
        download(
          make3mf(await getMesh(selectedItem, p.grid), types[selectedItem.kind].name),
          name + '-' + baseName(selectedItem, p.items.indexOf(selectedItem)) + '.3mf',
          'model/3mf',
        );
        return;
      }
      const parts = [],
        group = sample ? 'Passprobe' : 'Halter';
      for (const [n, i] of (sample ? [newItem('test')] : p.items).entries()) {
        parts.push({ name: baseName(i, n), mesh: await getMesh(i, p.grid), group });
      }
      const mesh = await getMesh(newItem('clip'), p.grid);
      const total = sample ? 1 : clipCount(p);
      for (let n = 1; n <= total; n++)
        parts.push({ name: 'Twist-Lock ' + n, mesh, group: sample ? group : 'Clips' });
      download(makeProject(parts), name + (sample ? '-Passprobe' : '-Bambu') + '.3mf', 'model/3mf');
      toast('3MF erstellt. Druckprofil im Slicer wählen.');
    } catch (e) {
      fail(e);
    }
    return;
  }
  const files = {
    'Projekt.json': fflate.strToU8(projectJSON(p)),
    'Wandplan.html': fflate.strToU8(plan(p)),
    'Druckhinweise.txt': fflate.strToU8(
      notice +
        '\n\n' +
        planText +
        '\n\nTwist-Lock ' +
        clipCount(p) +
        ' mal drucken, für die Passprobe einen weiteren Clip verwenden. Druckdateien enthalten Geometrie in mm ohne Druckerprofil oder Farbzuweisung. SCAD-Quellen mit OpenSCAD öffnen und rendern (F6).',
    ),
  };
  const all = [...p.items, newItem('test'), newItem('clip')];
  dialog(
    'Druckpaket',
    '<p id="progress"></p><progress style="width:100%"></progress><p class="error"></p>' +
      btn('close', null, 'Abbrechen', 'border', 'Abbrechen'),
  );
  const progress = $('#progress');
  try {
    for (const [n, i] of all.entries()) {
      if (!modal.open || !progress.isConnected) return;
      progress.textContent =
        'Prüfe ' + types[i.kind].name + ' (' + (n + 1) + ' von ' + all.length + ') …';
      $('progress').value = n / all.length;
      const mesh = await getMesh(i, p.grid),
        base = i.kind === 'clip' ? '00-Twist-Lock' : i.kind === 'test' ? '00-Passprobe' : baseName(i, n);
      files['3MF/' + base + '.3mf'] = make3mf(mesh, types[i.kind].name);
      files['OpenSCAD/' + base + '.scad'] = fflate.strToU8(source(i, p.grid));
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    if (!modal.open || !progress.isConnected) return;
    download(fflate.zipSync(files), name + '-Druckpaket.zip', 'application/zip');
    modal.close();
    toast('Druckpaket erstellt.');
  } catch (e) {
    fail(e);
  }
}
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    if (file.size > 2e6) throw Error('Projektdatei zu groß.');
    const p = validate(JSON.parse(await file.text()));
    if (commit(p, p.items[0]?.id || p.boards[0].id, true)) {
      closePanels();
      toast('Projekt geladen.');
    }
  } catch (err) {
    fail(Error('Laden fehlgeschlagen. ' + err.message));
  }
};
