const inBox = (x, y, b, p = 0) =>
  x >= b.x - p && y >= b.y - p && x <= b.x + b.w + p && y <= b.y + b.h + p;
function point(e) {
  const r = wall.getBoundingClientRect(),
    a = e.clientX - r.left,
    b = e.clientY - r.top;
  return { a, b, ...mapping.inverse(a, b), inside: a >= 0 && b >= 0 && a < r.width && b < r.height };
}
function pick(p) {
  const item = hit.findLast((h) => {
    if (!inBox(p.a, p.b, h, cam.three ? 0 : 4)) return false;
    if (!cam.three || !h.mask) return true;
    return (
      h.mask
        .getContext('2d')
        .getImageData(((p.a - h.x) * h.mask.width) / h.w, ((p.b - h.y) * h.mask.height) / h.h, 1, 1)
        .data[3] > 0
    );
  })?.i;
  return item || boardHit.findLast((b) => inBox(p.x, p.y, b));
}
function pointerStart(e) {
  if (!mapping || e.button > 2 || drag || modal.open) return;
  const entry = e.target.closest('[data-kind]');
  if (e.target !== wall && !entry) return;
  const p = point(e);
  let obj = entry ? libraryItem(entry.dataset.kind) : pick(p);
  let type = entry
    ? 'new'
    : space || cam.hand || e.shiftKey || e.button !== 0
      ? 'pan'
      : cam.three && !(e.ctrlKey && obj?.kind)
        ? 'orbit'
        : obj?.kind
          ? 'move'
          : obj
            ? 'board'
            : 'pan';

  if (!entry) closePanels();
  drag = { type, obj, start: p, cam: { ...cam }, id: e.pointerId, moved: false };
  if (!entry) wall.setPointerCapture(e.pointerId);
  if (type === 'move') {
    const r = bounds(obj, P.grid),
      b = P.boards.find((b) => b.id === obj.b);
    drag.off = { x: b.x + r.x + r.w / 2 - p.x, y: b.y + r.y + r.h / 2 - p.y };
  }
}
function pointerMove(e) {
  if (!mapping) return;
  const p = point(e);
  if (!drag) {
    if (e.target === wall && !cam.hand && !cam.three && !space)
      wall.style.cursor = pick(p) ? 'grab' : 'default';
    return;
  }
  if (drag.id !== e.pointerId) return;
  const { type, start, obj, off } = drag,
    ax = p.a - start.a,
    ay = p.b - start.b;
  if (!drag.moved && Math.hypot(ax, ay) < 4) return;
  drag.moved = true;
  wall.style.cursor = 'grabbing';
  if (type === 'pan') {
    cam.dx = drag.cam.dx + ax;
    cam.dy = drag.cam.dy + ay;
  }
  if (type === 'orbit') {
    cam.yaw = clamp(drag.cam.yaw - ax * 0.0045, -1.18, 1.18);
    cam.elev = clamp(drag.cam.elev + ay * 0.0045, -1.2, 1.28);
  }
  if (type === 'board') {
    let b = { ...obj, x: obj.x + Math.round(p.x - start.x), y: obj.y + Math.round(p.y - start.y) };
    let d = 8 / mapping.zoom;
    if (!e.altKey)
      for (const j of P.boards)
        if (j.id !== b.id) {
          for (const [k, l] of [
            ['x', 'w'],
            ['y', 'h'],
          ]) {
            let v = [j[k], j[k] + j[l], j[k] - b[l], j[k] + j[l] - b[l]].find(
              (a) => Math.abs(a - b[k]) < d,
            );
            if (v != null) b[k] = v;
          }
        }
    ghost = { board: b, bad: !p.inside || P.boards.some((j) => j.id !== b.id && overlaps(j, b)) };
    $('#tip').textContent = ghost.bad ? 'Position occupied' : b.x + ' / ' + b.y + ' mm';
  }
  if (type === 'new' || type === 'move') {
    if (type === 'new') $('#left').classList.add('dragging');
    const x = p.x + (off?.x || 0),
      y = p.y + (off?.y || 0);
    const b = P.boards.find((j) => inBox(x, y, j));
    const n =
      b && p.inside && nearest(obj, b, x - b.x, y - b.y, P, Math.max(P.grid.pitch, P.grid.pitchY) * 1.3);
    ghost = { item: n, bad: !n };
    if (!n && b) {
      const { span, H, anchor } = dims(obj, P.grid);
      ghost.item = { ...obj, b: b.id, x: x - b.x - span / 2, y: y - b.y - H / 2 + anchor };
    }
    $('#tip').textContent = n ? 'Anchor at ' + fmt(n.x) + ' / ' + fmt(n.y) + ' mm' : 'No space here';
  }
  refresh();
}
function cancelDrag() {
  drag = ghost = null;
  $('#left').classList.remove('dragging');
  toggles();
}
function pointerEnd(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const { type, obj, moved } = drag,
    tmp = ghost;
  cancelDrag();
  if (!moved) {
    if (type === 'new') {
      addAtFree(obj);
      return;
    }
    if (e.button === 0 && !cam.hand && !space) select(obj?.id || null, !!obj);
    return;
  }
  if (tmp?.bad) {
    toast('Position unavailable.');
    return;
  }
  if (tmp?.board) changeBoard(tmp.board);
  if (tmp?.item) {
    cam.hand = false;
    closePanels();
    commit(
      type === 'move' ? replaceItem(tmp.item) : { ...P, items: [...P.items, tmp.item] },
      tmp.item.id,
    );
  }
}
wall.oncontextmenu = (e) => e.preventDefault();
wall.ondblclick = (e) => {
  const i = pick(point(e));
  if (i?.kind) inspectPart(i).catch(fail);
  else resetView();
};
document.addEventListener('pointerdown', pointerStart);
document.addEventListener('pointermove', pointerMove);
document.addEventListener('pointerup', pointerEnd);
document.addEventListener('pointercancel', cancelDrag);
window.addEventListener('blur', () => {
  space = false;
  if (drag) cancelDrag();
});
wall.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    if (!drag) {
      let p = point(e);
      zoomBy(Math.exp(clamp(-e.deltaY * 0.0018, -0.4, 0.4)), p.a, p.b);
    }
  },
  { passive: false },
);
let sliding = 0;
function paramValue(i, k, v) {
  return { ...i, p: { ...i.p, [k]: v } };
}
$('#right').addEventListener('input', (e) => {
  const k = e.target.dataset.slider;
  if (!k) return;
  const i = current(),
    v = e.target.valueAsNumber,
    el = e.target;
  $('#n-' + k).value = v;
  el.style.setProperty('--pct', ((v - el.min) / (el.max - el.min)) * 100 + '%');
  let j = paramValue(i, k, v),
    { W, D, H } = dims(j, P.grid);
  if ($('#itemFit')) $('#itemFit').hidden = bedFits({ W, D, H }, P.printer);
  if (k === 'wall') $('.lineInfo').textContent = Math.round(v / 0.4) + ' × 0.4 mm nominal lines';
  if ($('#barInfo')) $('#barInfo').textContent = barHint(dims(j, P.grid));
  $('#size').textContent = [W, D, H].join(' × ') + ' mm';
  clearTimeout(sliding);
  sliding = setTimeout(() => {
    if (el.isConnected) updatePreview(j);
  }, 65);
});
$('#right').addEventListener('change', (e) => {
  const el = e.target,
    k = el.dataset.slider || el.dataset.number;
  if (!k) return;
  clearTimeout(sliding);
  if (!el.checkValidity()) {
    toast('Value out of range or invalid step.');
    inspector();
    return;
  }
  const v = el.valueAsNumber;
  if (k === 'ax' || k === 'ay') {
    const i = { ...current(), [k === 'ax' ? 'x' : 'y']: v };
    if (fits(i, P)) commit(replaceItem(i));
    else {
      toast('No matching slot at this position.');
      inspector();
    }
  } else if (current()) changeItem(paramValue(current(), k, v));
  else if (!changeBoard({ ...board(), [k]: v })) inspector();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if (!modal.open) {
      cancelDrag();
      closePanels();
      select(null);
    }
    return;
  }
  if (modal.open || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
  let k = e.key.toLowerCase(),
    ctrl = e.metaKey || e.ctrlKey;
  if (ctrl) {
    const cmd = { s: 'save', o: 'load', z: e.shiftKey ? 'redo' : 'undo', y: 'redo', d: 'clone' }[k];
    if (cmd) {
      e.preventDefault();
      action(cmd);
    }
    return;
  }
  if (k === ' ' && e.target.tagName !== 'BUTTON') {
    e.preventDefault();
    space = true;
    wall.style.cursor = 'grab';
  }
  if (k === 'delete' || k === 'backspace') {
    e.preventDefault();
    remove();
  }
  if (k === 'f') action('fit');
  if (k === 'v') action('pointer');
  if (k === 'h') action('hand');
  if (k.startsWith('arrow') && selected && !cam.three) {
    e.preventDefault();
    const i = current(),
      b = board(),
      dx = (k === 'arrowright') - (k === 'arrowleft'),
      dy = (k === 'arrowdown') - (k === 'arrowup');
    if (i) {
      const j = { ...i, x: round(i.x + dx * P.grid.pitch), y: round(i.y + dy * P.grid.pitchY) };
      if (fits(j, P)) commit(replaceItem(j));
      else toast('No available mounting point.');
    } else
      changeBoard({ ...b, x: b.x + dx * (e.shiftKey ? 10 : 1), y: b.y + dy * (e.shiftKey ? 10 : 1) });
  }
});
document.addEventListener('keyup', (e) => {
  if (e.key === ' ') {
    space = false;
    toggles();
  }
});
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) {
    if (e.target === modal) {
      const r = modal.getBoundingClientRect();
      if (!inBox(e.clientX, e.clientY, r)) modal.close();
    }
    return;
  }
  if (b.dataset.act) action(b.dataset.act);
  if (b.dataset.id) select(b.dataset.id);
  if (b.dataset.kind && e.detail === 0) addAtFree(libraryItem(b.dataset.kind));
  if (b.dataset.color) {
    if (current()) commit(replaceItem({ ...current(), color: b.dataset.color }));
    else changeBoard({ ...board(), tone: b.dataset.color });
  }
});
