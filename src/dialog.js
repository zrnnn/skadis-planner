function dialog(title, content, big = false) {
  modal.className = big ? 'big' : '';
  modal.innerHTML =
    '<div class="heading"><h2>' + title + '</h2>' + btn('close', 'x', 'Schließen') + '</div>' + content;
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
    'Raster &amp; Passung',
    '<p>Gemeinsam für alle Platten. Die Außenmaße der Standardplatten stammen von IKEA. Lochmaße und Clips sind <b>unbestätigte Richtwerte</b>. Bitte nachmessen.</p>' +
      '<h3>Lochmitten und Versatz</h3><div class="dual">' +
      fields.slice(0, 4).join('') +
      '</div>' +
      '<h3>Ränder bis zur Lochmitte</h3><p>Links und oben beginnen die beiden Teilraster. Rechts und unten gilt ein Mindestabstand.</p><div class="dual">' +
      fields.slice(4, 8).join('') +
      '</div>' +
      '<label class="check"><input id="short" type="checkbox" ' +
      (g.short ? 'checked' : '') +
      '>Erste Reihe nach rechts versetzen</label>' +
      '<label class="check"><input id="blocked" type="checkbox" ' +
      (g.blocked ? 'checked' : '') +
      '>Äußere Löcher oben und unten für Montage sperren</label>' +
      '<h3>Langloch und Befestigung</h3><div class="dual">' +
      fields.slice(8).join('') +
      '</div>' +
      '<p>Endradius = halbe Lochbreite. Hüllkreis des Clips = Lochbreite abzüglich beider Seitenspiele. Halter behalten Reihe und Loch, soweit möglich.</p>' +
      footer(
        'setGrid',
        'Übernehmen',
        btn('defaultGrid', null, 'Standardwerte', 'border', 'Standardwerte'),
      ),
    true,
  );
}
const val = (k) => $('#n-' + k).valueAsNumber;
function setGrid() {
  const grid = { short: $('#short').checked, blocked: $('#blocked').checked };
  for (let k in settings) grid[k] = val(k);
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
    if (!j)
      return fail(
        Error('Kein passendes Loch für ' + types[i.kind].name + '. Zuerst mehr Platz schaffen.'),
      );
    p.items.push(j);
  }
  if (commit(p)) toast('Raster übernommen. Positionen vor dem Druck prüfen.');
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
    case 'undo':
      historyMove(undo, redo);
      break;
    case 'redo':
      historyMove(redo, undo);
      break;
    case 'project':
      dialog(
        'Projekt',
        '<div class="row"><input type="text" aria-label="Projektname" maxlength="65" id="rename" value="' +
          esc(P.title) +
          '">' +
          btn('rename', 'check', 'Umbenennen', 'primary') +
          '</div><hr>' +
          option('new', 'file-plus-2', 'Neues Projekt', 'Mit einer leeren Platte beginnen') +
          option('load', 'folder-open', 'Projekt laden', 'JSON-Datei öffnen') +
          option('save', 'save', 'Projekt speichern', 'Bearbeitbare JSON-Datei herunterladen') +
          option('example', 'layout-template', 'Beispielwand öffnen') +
          '<p class="error"></p><p>Der Browser merkt sich die letzte Wand, sofern lokaler Speicher verfügbar ist. Für eine dauerhafte Kopie als Datei speichern.</p>',
      );
      $('#rename').onkeydown = (e) => {
        if (e.key === 'Enter') action('rename');
      };
      break;
    case 'rename':
      if ($('#rename').value.trim()) commit({ ...P, title: $('#rename').value.trim() });
      else fail(Error('Projektname fehlt.'));
      break;
    case 'new':
    case 'example': {
      const p = a === 'new' ? empty() : example();
      cam.three = false;
      cam.hand = false;
      commit(p, p.items[0]?.id || p.boards[0].id, true);
      closePanels();
      break;
    }
    case 'save':
      download(projectJSON(P), filename(P.title) + '.json', 'application/json');
      modal.close();
      toast('Projekt als JSON gespeichert.');
      break;
    case 'load':
      $('#file').click();
      break;
    case 'export':
      dialog(
        'Exportieren',
        (P.items.length
          ? option(
              'bambu',
              'layout-grid',
              'Bambu-Projekt · 3MF',
              P.items.length + ' Halter und ' + clipCount(P) + ' Clips auf 256-mm-Platten',
            )
          : '') +
          option(
            'bundle',
            'package',
            'Druckpaket · ZIP',
            P.items.length + ' Halter, Clip, Passprobe, OpenSCAD, Plan und Projekt',
          ) +
          (current()
            ? option('one', 'box', types[current().kind].name + ' · 3MF', 'Einzelteil ohne Clips')
            : '') +
          option('sample', 'ruler', 'Passprobe · 3MF', 'Rückenplatte und einen Twist-Lock testen') +
          option(
            'plan',
            'clipboard-list',
            'Wandplan · HTML',
            'Maße, Anker und Stückliste. Als PDF druckbar.',
          ) +
          '<hr><p>' +
          notice +
          '</p><div class="error"></div>',
      );
      break;
    case 'bambu':
    case 'one':
    case 'sample':
    case 'plan':
    case 'bundle':
      exportFiles(a).catch(fail);
      break;
    case 'settings':
      gridDialog(P.grid);
      break;
    case 'defaultGrid':
      gridDialog(gridDefault);
      break;
    case 'setGrid':
      setGrid();
      break;
    case 'close':
      modal.close();
      break;
    case 'addBoard':
      dialog(
        'Platte hinzufügen',
        [360, 560, 760]
          .map((w) => option('add-' + w, 'plus', 'SKÅDIS · ' + w / 10 + ' × 56 cm'))
          .join('') +
          option('custom', 'ruler', 'Eigene Maße') +
          '<hr>' +
          option('layout', 'layout-grid', 'Wand anordnen', 'Reihe, Spalte oder 2 × 2') +
          '<div class="error"></div>',
      );
      break;
    case 'custom':
      dialog(
        'Eigene Maße',
        number('customW', 'Breite', 600, 100, 2000) +
          number('customH', 'Höhe', 400, 100, 2000) +
          footer('applyCustom', 'Hinzufügen'),
      );
      break;
    case 'applyCustom':
      addBoard(val('customW'), val('customH'));
      break;
    case 'layout':
      dialog(
        'Wand anordnen',
        '<p>Vorhandene Platten mit Haltern neu anordnen. Fehlende Platten werden im Format der gewählten Platte ergänzt.</p>' +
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
          number('cols', 'Spalten', Math.min(4, P.boards.length), 1, 16, 1, '') +
          number('rows', 'Reihen', Math.ceil(P.boards.length / 4), 1, 16, 1, '') +
          number('gap', 'Abstand', 10, 0, 500) +
          footer('applyLayout', 'Anordnen'),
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
        return fail(Error('1 bis 16 Platten möglich.'));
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
    case 'orbit':
      orbit = { yaw: 0.58, elev: 0.44 };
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
        'Halter wechseln',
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
        'Hilfe &amp; Quellen',
        '<h3>Wand planen</h3><p>Über den Projektnamen eine leere Wand anlegen, laden oder umbenennen. In der Frontansicht Halter und Platten ziehen. Alt löst die Kantenausrichtung. Mit „+ Platte“ lassen sich ganze Reihen oder 2 × 2 anlegen. Die Hintergrundpunkte dienen der Orientierung.</p>' +
          '<p>Die Auswahl mit Pfeiltasten bewegen, mit Entf löschen und mit Strg+D duplizieren. Mausrad zoomt, F passt die Wand ein. Unter „Platte“ im Eigenschaftenfenster Ankerkoordinaten bearbeiten oder die Zielplatte wechseln. In 3D die Wand ziehen. Im Eigenschaftenfenster lässt sich auch die Rückseite des Halters betrachten.</p>' +
          '<h3>Maße prüfen</h3><p><a target="_blank" rel="noopener" href="https://www.ikea.com/de/de/p/skadis-lochplatte-weiss-10321618/">IKEA Deutschland</a> führt 36, 56 und 76 cm Breite bei 56 cm Höhe. Die Lochgeometrie folgt <a target="_blank" rel="noopener" href="https://vertex.mintmotive.com.au/learn/skadis">VERTEX</a> und dem <a target="_blank" rel="noopener" href="https://marketplace.autodesk.com/apps/880f2e71-a0b1-41ec-b148-294452d2419c">Skadis Generator</a>. Die Randmaße und vier Montagepositionen sind aus dem Produktfoto geschätzt. Unter „Raster &amp; Passung“ anpassen.</p>' +
          '<h3>3D-Druck</h3><p>' +
          notice +
          ' Die Vorderansicht zeigt die Tiefe leicht von oben. Für Lochkoordinaten den Wandplan verwenden. Oberhalb der Halter Platz zum Drehen und für Werkzeuge lassen.</p>' +
          '<p>Unabhängiger Planer ohne Verbindung zu IKEA. OpenSCAD im Browser, keine Datenübertragung. <a href="https://github.com/lorenzowritescode/openscad-wasm" target="_blank" rel="noopener">OpenSCAD WASM</a> · GPL-2.0-or-later.</p><details><summary>Lizenztexte</summary><pre style="white-space:pre-wrap;overflow-wrap:anywhere;font-size:11px">' +
          esc(NOTICES) +
          '</pre></details>',
        true,
      );
      break;
  }
}
renderLibrary();
render();
