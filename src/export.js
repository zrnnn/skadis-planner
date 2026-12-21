const lockName = (g) => (g.flat ? (g.boardT < 2 ? 'Flat T · thin steel' : 'Flat T Cam V3') : 'Twist-Lock');
async function exportBridge(span) {
  if (!(span >= 30 && span <= 160)) throw Error('Choose a distance from 30 to 160 mm.');
  const g = P.grid,
    link = newItem('test');
  link.p.bridgeSpan = span;
  if (!bedFits({W:span+32,D:32,H:6},P.printer)) throw Error('Link is too long for this printer.');
  const mesh = await getMesh(newItem('clip'), g);
  const parts = [
    { name: 'Alignment link ' + span + ' mm', mesh: casePrint(await getMesh(link, g)), group: 'Link' },
  ];
  for (let n = 1; n <= 2; n++)
    parts.push({ name: lockName(g) + ' ' + fitName(g) + ' ' + n, mesh, clip: true, group: 'Link' });
  download(makeProject(parts, P.printer), 'Link-' + span + 'mm.3mf', 'model/3mf');
  modal.close();
}
const clipCount = (p) => 2*linksFor(p).length + p.items.reduce((n, i) => n + (dims(i, p.grid).span ? 2 : 1), 0);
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
const filename = (s) => s.replace(/[^\p{L}\p{N}._-]+/gu, '-').slice(0, 65) || 'Wall';
const partName = (i) => types[i.kind].name;
const baseName = (i, n) => String(n + 1).padStart(2, '0') + '-' + partName(i);
const projectJSON = (p) => JSON.stringify(p, null, 2);
async function calibrationParts(g) {
  const group = 'Fit test';
  const parts = [
    {
      name: lockName(g) + ' seat · ' + fmt(g.boardT) + ' mm board',
      mesh: await getMesh(newItem('test'), g),
      group,
    },
  ];
  for (const [name, fit] of Object.entries(profilesFor(g))) {
    const mesh = await getMesh(newItem('clip'), { ...g, ...fit });
    parts.push({
      name:
        lockName(g) +
        ' ' +
        name +
        ' (' +
        name[0] +
        ') · ' +
        (hasCam(g) ? lockedGap({ ...g, ...fit }).toFixed(2) + ' mm locked gap'
          : fit.sidePlay.toFixed(2) + ' / ' + fit.backPlay.toFixed(2) + ' mm'),
      mesh,
      clip: true,
      group,
    });
  }
  return parts;
}
const notice =
  'Print the fit test first. L = Loose, M = Mid, T = Tight. Use the same seat for each. Choose your fit in Grid & fit. C = Custom. Check board thickness and rear clearance. Insert the grip vertically and turn clockwise to the stop (90°). Stop if loose or if force is needed. No tested load rating. Print holders upright and clips flat as supplied, supports off. Use a brim for the upright test plate if needed.';
const planText =
  'Coordinates are in mm from the top left, X right and Y down. Board positions use the project origin. Anchors are slot centers relative to each board. Allow space for tools and grips.';
function plan(p) {
  const links=linksFor(p);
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
      { white: 'White', wood: 'Wood', black: 'Black', blue: 'Blue grey', wine: 'Burgundy' }[b.tone] +
      '</td><td>' +
      b.x +
      ' / ' +
      b.y +
      '</td><td>' +
      grid.rows.length +
      ' rows, ' +
      grid.list.length +
      ' slots, ' +
      grid.list.filter((h) => h.blocked).length +
      ' reserved</td></tr>';
  }
  for (const [n, i] of p.items.entries()) {
    const d = dims(i, g);
    items +=
      '<tr><th>' +
      (n + 1) +
      '</th><td>' +
      partName(i) +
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
        .map(
          ([k, v]) => types[i.kind].params[k][0] + ' ' + fmt(v) + (types[i.kind].params[k][5] ?? ' mm'),
        )
        .join(', ') +
      (i.access ? '<br>Tool space · '+spaceFields.map(([k,label])=>label+' '+i.access[k]).join(', ')+' mm' : '') +
      '</td><td>' +
      checks(p, i, n) +
      '</td></tr>';
  }
  for(const [n,i] of links.entries()) {
    svg+=rect(i.box,'#525866',5);
    const position=(pt,index)=>{
      const b=p.boards[index];
      return 'P'+(index+1)+' · '+fmt(pt.x-b.x)+' / '+fmt(pt.y-b.y);
    };
    for(const pt of [i.first,i.second]) svg+='<circle cx="'+pt.x+'" cy="'+pt.y+'" r="4" fill="white"/>';
    items+='<tr><th>L'+(n+1)+'</th><td>Board link</td><td>P'+(i.a+1)+' – P'+(i.b+1)+'</td><td>'+
      position(i.first,i.a)+'<br>'+position(i.second,i.b)+'</td><td>'+i.box.w+' × '+dims(i,g).D+' × '+i.box.h+
      '</td><td>'+i.span+' mm centers</td><td>'+checks(p,i,n)+'</td></tr>';
  }
  return (
    '<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>' +
    esc(p.title) +
    ' · Build &amp; print plan</title><style>' +
    planCSS +
    'body{max-width:1000px;margin:32px auto;font:14px/1.5 system-ui;color:#19243b;padding:0 12px}h1{margin-bottom:0}h2{font-size:17px;margin:18px 0 6px}svg{display:block;width:100%;height:auto;max-height:59vh;margin:24px auto}table{width:100%;border-collapse:collapse;font-size:13px;text-align:left}th,td{border-bottom:1px solid #dfe4ed;padding:7px}thead{background:#edf1fa}small{color:#556075}tr,h2,svg{break-inside:avoid}h2{break-after:avoid}@media print{body{margin:0;font-size:10pt}svg{max-height:125mm}table{font-size:9pt}h2.parts{break-before:page;margin-top:0}td:nth-child(4),td:nth-child(5),th:nth-child(4){white-space:nowrap}thead{display:table-header-group}*{print-color-adjust:exact}}</style><body><small>Pegboard Workshop · SKÅDIS · Layout · dimensions in mm</small><h1>' +
    esc(p.title) +
    '</h1><p>' +
    machineLabel(p) +
    ' · 0.4 mm nozzle · Holders 3 walls · Clips 4 walls, 30% gyroid</p>' +
    (p.items.some(i=>i.kind==='drawer') ? '<p>Mini drawers · Print the case on its back and the bin upright. Mount the empty case with both clips before sliding in the bin. No end stop.</p>' : '') +
    bedWarnings(p) + accessReport(p) +
    '<div class="printBar"><strong id="doneCount"></strong><progress max="' +
    Math.max(1, links.length*3+p.items.reduce((n,i)=>n+jobKeys(p,i).length,0)) +
    '"></progress><a href="#jobs">Checklist ↓</a><button id="printNow">Print / PDF</button></div>Overall size ' +
    e.w +
    ' × ' +
    e.h +
    ' mm · ' +
    p.boards.length +
    (p.boards.length === 1 ? ' Board' : ' Boards') +
    ' · ' +
    p.items.length +
    ' holders' +
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' +
    [e.x - 5, e.y - 5, e.w + 10, e.h + 10].join(' ') +
    '">' +
    svg +
    '</svg><p>' +
    planText +
    ' White dots indicate anchors. Grey circles are reserved. Do not use as a drilling template.</p>' +
    '<h2>Boards and positions</h2><table><thead><tr><th>No.</th><th>W × H</th><th>X / Y</th><th>Grid</th></tr></thead>' +
    boards +
    '</table>' +
    railTables(p)+
    '<h2 class="parts">Parts and clip locations · ' +
    esc(p.title) +
    '</h2><table><thead><tr><th>No.</th><th>Holder</th><th>Board</th><th>Anchor X / Y</th><th>W × D × H¹</th><th>Parameters</th><th>Printed</th></tr></thead><tbody id="jobs">' +
    items +
    '</tbody></table>' +
    '<p><b>' +
    clipCount(p) +
    ' × ' +
    lockName(g) +
    ' · ' +
    fitName(g) +
    '</b> additional pieces.</p><p>¹ Width × Depth × Height excluding clips. Twist locks extend ' +
    fmt(g.boardT + g.backPlay + (g.flat ? 5 : 3)) +
    ' mm behind the front face. Colors are for planning only. File numbers match holder IDs.</p>' +
    '<h2>Grid and fit · estimates only</h2>' +
    Object.entries(settings)
      .map(([k, [n]]) => n + ' ' + fmt(g[k]))
      .join(' · ') +
    '. Margins to slot centers. Right and bottom are minimum values. First row ' +
    (g.short ? 'with' : 'without') +
    ' horizontal offset. End radius ' +
    fmt(g.slotW / 2) +
    ' mm. Clip shaft envelope ' +
    fmt(g.slotW - 2 * g.sidePlay) +
    ' mm.<h2>Before printing</h2><p>' +
    notice +
    '</p>' +
    licenseLine +
    '<script>(' +
    trackPrints.toString() +
    ')()<\/script></body></html>'
  );
}
async function clipParts(p) {
  const mesh = await getMesh(newItem('clip'), p.grid);
  return Array.from({ length: clipCount(p) }, (_, n) => ({
    name: lockName(p.grid) + ' ' + fitName(p.grid) + ' ' + (n + 1),
    mesh,
    clip: true,
    group: 'Clips',
  }));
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
  if (mode === 'clipsOnly') {
    const parts = await clipParts(p);
    download(makeProject(parts, p.printer), name + '-Clips.3mf', 'model/3mf');
    modal.close();
    return;
  }
  if (selectedItem?.kind === 'drawer' && ['step','one'].includes(mode)) {
    modal.close();
    const base=baseName(selectedItem,p.items.indexOf(selectedItem));
    const files={'Licenses.txt':fflate.strToU8(NOTICES)};
    if(mode === 'step') {
      files[base+' - Case.step']=await getStep(selectedItem,p.grid);
      files[base+' - Bin.step']=await getStep({...selectedItem,insert:true},p.grid);
    } else {
      for(const part of holderParts(await getMesh(selectedItem,p.grid),base))
        files[part.name+'.3mf']=make3mf(part.mesh,part.name);
    }
    download(fflate.zipSync(files),name+'-'+base+'-'+mode+'.zip','application/zip');
    toast('Case and bin ready.');
    return;
  }
  if (mode === 'step') {
    modal.close();
    toast('Creating STEP solid…');
    const data = await getStep(selectedItem, p.grid);
    download(
      data,
      name + '-' + baseName(selectedItem, p.items.indexOf(selectedItem)) + '.step',
      'model/step',
    );
    toast('STEP ready.');
    return;
  }
  if (['one', 'sample', 'bambu'].includes(mode)) {
    const sample = mode === 'sample';
    modal.close();
    if (mode === 'bambu' && oversized(p).length)
      return fail(Error('Choose a larger printer or resize the highlighted parts.'));
    toast('Checking 3MF…');
    try {
      if (mode === 'one') {
        download(
          make3mf(await getMesh(selectedItem, p.grid), partName(selectedItem)),
          name + '-' + baseName(selectedItem, p.items.indexOf(selectedItem)) + '.3mf',
          'model/3mf',
        );
        return;
      }
      const parts = sample ? await calibrationParts(p.grid) : [];
      if (!sample) {
        for (const [n, i] of p.items.entries())
          parts.push(...holderParts(await getMesh(i, p.grid),baseName(i,n)));
        parts.sort((a,b) => holderGroups.indexOf(a.group) - holderGroups.indexOf(b.group));
        for(const [n,link] of linksFor(p).entries())
          parts.push({name:linkName(link,n),group:'Links',mesh:casePrint(await getMesh(link,p.grid))});
        parts.push(...(await clipParts(p)));
      }
      download(
        makeProject(parts, p.printer),
        name + (sample ? '-Fit test' : '-Bambu') + '.3mf',
        'model/3mf',
      );
      toast('3MF ready · ' + machine(p).name + ' · 0.4 mm');
    } catch (e) {
      fail(e);
    }
    return;
  }
  const files = {
    'Licenses.txt': fflate.strToU8(NOTICES),
    'Project.json': fflate.strToU8(projectJSON(p)),
    'Wall plan.html': fflate.strToU8(plan(p)),
    'PrintNotes.txt': fflate.strToU8(
      notice +
        '\n\n' +
        planText +
        '\n\n' +
        lockName(p.grid) +
        ' ' +
        clipCount(p) +
        ' copies · ' +
        fitName(p.grid) +
        '. Calibration.3mf contains the shared seat and all three comparison clips. Use Clips.3mf for the locked clip plate with 4 walls and 30% gyroid. Individual meshes are geometry only in mm. STEP files are solids in mm. Keep Project.json to edit the parameters.',
    ),
  };
  const all = [...p.items, newItem('test'), newItem('clip')];
  dialog(
    'Print kit',
    '<p id="progress"></p><progress style="width:100%"></progress><p class="error"></p>' +
      btn('close', null, 'Cancel', 'border', 'Cancel'),
  );
  const progress = $('#progress');
  try {
    for (const [n, i] of all.entries()) {
      if (!modal.open || !progress.isConnected) return;
      progress.textContent =
        'Checking ' + types[i.kind].name + ' (' + (n + 1) + ' of ' + all.length + ') …';
      $('progress').value = n / all.length;
      const mesh = await getMesh(i, p.grid),
        base =
          i.kind === 'clip'
            ? '00-' + lockName(p.grid)
            : i.kind === 'test'
              ? '00-Fit test'
              : baseName(i, n);
      for (const [index,part] of holderParts(mesh,base).entries()) {
        files['3MF/' + part.name + '.3mf'] = make3mf(part.mesh, mesh.bin ? part.name : partName(i));
        files['STEP/' + part.name + '.step'] = await getStep(index ? {...i,insert:true} : i, p.grid);
      }
      await new Promise((resolve) => setTimeout(resolve, 1));
    }
    if (!modal.open || !progress.isConnected) return;
    for(const [n,link] of linksFor(p).entries()) {
      const name=linkName(link,n);
      files['3MF/'+name+'.3mf']=make3mf(casePrint(await getMesh(link,p.grid)),name);
      files['STEP/'+name+'.step']=await getStep(link,p.grid);
    }
    if (clipCount(p)) files['Clips.3mf'] = makeProject(await clipParts(p), p.printer);
    files['Calibration.3mf'] = makeProject(await calibrationParts(p.grid), p.printer);
    download(fflate.zipSync(files), name + '-Print kit.zip', 'application/zip');
    modal.close();
    toast('Print kit ready.');
  } catch (e) {
    fail(e);
  }
}
$('#file').onchange = async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  e.target.value = '';
  try {
    if (file.size > 2e6) throw Error('Project file too large.');
    const p = readProject(await file.text());
    if (commit(p, p.items[0]?.id || p.boards[0].id, true)) {
      closePanels();
      toast('Project loaded.');
    }
  } catch (err) {
    fail(Error('Open failed. ' + err.message));
  }
};
