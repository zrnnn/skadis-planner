// Schema für Library, Eingabefelder and OpenSCAD-Parameter
const colors = {
  '#92a992': 'Sage',
  '#d18464': 'Clay',
  '#66b6a1': 'Eucalyptus',
  '#dcb670': 'Honey',
  '#90a7b3': 'Mist',
  '#f1f0eb': 'Chalk',
  '#525866': 'Graphite',
  '#86c6ed': 'Sky',
};
const palette = Object.keys(colors);
const types = {
  bin: {
    name: 'Box',
    color: 0,
    params: {
      width: ['Width', 2, 10, 4, 1, '×'],
      D: ['Depth', 42, 140, 80],
      height: ['Total height', 2, 4, 2, 1, '×'],
      wall: ['Wall thickness', 1.2, 4.8, 2.4, 0.4],
      dividers: ['Dividers', 0, 8, 2, 1, ''],
    },
  },
  tray: {
    name: 'Sorting tray',
    color: 2,
    params: {
      width: ['Width', 2, 10, 4, 1, '×'],
      D: ['Depth', 40, 140, 90],
      height: ['Total height', 2, 4, 2, 1, '×'],
      dividers: ['Dividers', 0, 6, 1, 1, ''],
      rim: ['Rim height', 9, 35, 16],
      wall: ['Thickness', 3.2, 4.8, 4, 0.4],
    },
  },
  cup: {
    name: 'Pen cup',
    color: 1,
    params: {
      width: ['Diameter', 2, 3, 2, 1, '×'],
      height: ['Total height', 2, 4, 2, 1, '×'],
      wall: ['Wall thickness', 1.2, 4.8, 2.4, 0.4],
    },
  },
  rack: {
    name: 'Tool rail',
    color: 3,
    params: {
      count: ['Holes', 1, 8, 5, 1, ''],
      hole: ['Hole Ø', 6, 22, 18],
      bridge: ['Web width', 5, 12, 10],
      height: ['Total height', 2, 4, 2, 1, '×'],
      shelf: ['Thickness', 6, 22, 12],
    },
  },
  hook: {
    name: 'Pliers rack',
    color: 4,
    params: {
      D: ['Reach', 34, 95, 58],
      height: ['Total height', 2, 4, 2, 1, '×'],
      gap: ['Opening', 10, 30, 20],
      arm: ['Arm width', 8, 13, 12],
      rise: ['Tip height', 16, 38, 28],
    },
  },
  clip: { name: 'Twist-Lock', color: 6, params: {} },
  test: { name: 'Fit test', color: 6, params: {} },
};
types.shelf = {
  name: 'Shelf',
  color: 5,
  params: {
    width: ['Width', 2, 10, 5, 1, '×'],
    height: ['Total height', 1, 3, 1, 1, '×'],
    D: ['Depth', 35, 120, 65],
    wall: ['Thickness', 3.2, 6, 4, 0.4],
  },
};
types.driver = {
  name: 'Driver rack',
  color: 6,
  params: { ...types.rack.params, hole: ['Hole Ø', 4, 14, 9], bridge: ['Web width', 14, 32, 24] },
};
types.cup.params.height[3] = 3;
const reach = ['Reach', 32, 90, 50];
const toolHeight = ['Height', 2, 4, 2, 1, '×'];
const slots = ['Positions', 1, 8, 4, 1, ''];
const hookKinds = ['peg', 'jhook', 'slope', 'twin'];
const hookParams = {
  count: ['Hooks', 1, 8, 1, 1, ''],
  spacing: ['Hook spacing', 0.5, 2, 0.5, 0.5, '×'],
  D: reach,
  arm: ['Arm width', 8, 20, 12],
  height: toolHeight,
};
Object.assign(types, {
  drill: {
    name: 'Drill bit index',
    color: 4,
    params: {
      count: ['Bits', 3, 12, 8, 1, ''],
      hole: ['First bit Ø', 1, 8, 3, 0.5],
      increment: ['Diameter step', 0, 1, 1, 0.5],
      play: ['Extra diameter', 0.2, 1, 0.6, 0.1],
      shelf: ['Socket depth', 10, 26, 18],
      height: toolHeight,
    },
  },
  cable: {
    name: 'Cable comb',
    color: 2,
    params: {
      count: slots,
      hole: ['Cable Ø', 3, 10, 5],
      shelf: ['Thickness', 5, 10, 7],
      height: toolHeight,
    },
  },
  pliers: {
    name: 'Pliers comb',
    color: 1,
    params: {
      count: slots,
      gap: ['Jaw slot', 10, 28, 16],
      D: reach,
      shelf: ['Thickness', 7, 14, 9],
      height: toolHeight,
    },
  },
  hammer: {
    name: 'Hammer cradle',
    color: 6,
    params: {
      gap: ['Handle gap', 22, 48, 34],
      D: ['Reach', 50, 95, 70],
      arm: ['Arm width', 13, 22, 17],
      height: toolHeight,
    },
  },
  gauge: {
    name: 'Caliper sleeve',
    color: 0,
    params: {
      gap: ['Beam width', 14, 42, 22],
      D: ['Beam depth', 5, 18, 9],
      rise: ['Sleeve height', 18, 30, 26],
      height: toolHeight,
    },
  },
  peg: { name: 'Straight hook', color: 3, params: hookParams },
  jhook: { name: 'J hook', color: 1, params: { ...hookParams, rise: ['Lip height', 14, 38, 24] } },
  slope: { name: 'Angled hook', color: 4, params: { ...hookParams, rise: ['Lift', 5, 22, 12] } },
  twin: {
    name: 'Double hook',
    color: 2,
    params: {
      ...hookParams,
      count: ['Pairs', 1, 8, 1, 1, ''],
      spacing: ['Hook spacing', 0.5, 2, 1, 0.5, '×'],
      rise: ['Lip height', 14, 32, 18],
    },
  },
});
const tall = ['Height', 3, 5, 3, 1, '×'],
  clearance = ['Extra width', 0.2, 1, 0.6, 0.1];
const makerTypes = {
  drawer: {
    name: 'Mini drawer',
    color: 7,
    tags: 'cabinet storage stackable modular slide box drawer screws parts label',
    params: {
      width: ['Width', 2, 5, 2, 1, '×'],
      height: ['Height', 1, 3, 1, 1, '×'],
      D: ['Case depth', 48, 150, 80],
      play: ['Gap per side', 0.25, 0.8, 0.45, 0.05],
      dividers: ['Dividers', 0, 4, 0, 1, ''],
    },
  },
  scoop: {
    name: 'Sloped parts bin',
    color: 2,
    tags: 'angled open front screws nuts bolts picking storage',
    params: {
      width: ['Width', 2, 6, 3, 1, '×'],
      height: tall,
      D: ['Depth', 42, 115, 76],
      rim: ['Front lip', 12, 38, 22],
      wall: ['Wall thickness', 1.2, 3.2, 1.6, 0.4],
    },
  },
  cordwrap: {
    name: 'Cable winder',
    color: 3,
    tags: 'cord wrap organizer usb charger leads spool winding',
    params: {
      spacing: ['Post spacing', 48, 132, 76],
      hole: ['Drum Ø', 16, 36, 24],
      rise: ['Winding height', 12, 38, 24],
      height: tall,
    },
  },
  bits: {
    name: 'Hex bit bank',
    color: 4,
    tags: '1/4 driver screwdriver torx phillips bits',
    params: {
      count: ['Columns', 3, 12, 8, 1, ''],
      rows: ['Rows', 1, 3, 2, 1, ''],
      gap: ['Across flats', 4, 8, 6.35, 0.05],
      play: clearance,
      rise: ['Socket depth', 6, 18, 11],
      height: toolHeight,
    },
  },
  allen: {
    name: 'Hex key rail',
    color: 3,
    tags: 'allen wrench inbus metric',
    params: {
      count: ['Keys', 3, 9, 7, 1, ''],
      hole: ['First size', 1.5, 4, 2, 0.5],
      increment: ['Size step', 0.5, 1, 1, 0.5],
      play: clearance,
      height: toolHeight,
    },
  },
  media: {
    name: 'USB & SD dock',
    color: 2,
    tags: 'microSD memory cards drive storage electronics',
    params: {
      usb: ['USB-A', 1, 6, 4, 1, ''],
      sd: ['SD cards', 1, 5, 3, 1, ''],
      micro: ['microSD', 1, 8, 5, 1, ''],
      play: clearance,
      height: toolHeight,
    },
  },
  ties: {
    name: 'Zip tie towers',
    color: 0,
    tags: 'cable tie bundle wire organizer',
    params: {
      count: ['Towers', 2, 5, 3, 1, ''],
      gap: ['Inside width', 15, 36, 24],
      D: ['Depth', 24, 52, 32],
      height: tall,
    },
  },
  tape: {
    name: 'Tape roll cradle',
    color: 1,
    tags: 'masking electrical adhesive rolls',
    params: {
      count: ['Rolls', 1, 5, 3, 1, ''],
      gap: ['Roll width', 12, 50, 24],
      hole: ['Roll Ø', 36, 105, 66],
      height: tall,
    },
  },
  scraper: {
    name: 'Scraper guard',
    color: 6,
    tags: 'bambu spatula blade putty knife',
    params: {
      gap: ['Blade width', 30, 100, 60],
      slot: ['Blade slot', 2, 10, 5, 0.5],
      rise: ['Pocket depth', 16, 38, 25],
      height: tall,
    },
  },
  plates: {
    name: 'Build plate rack',
    color: 4,
    tags: 'bambu pei print bed sheets printer printing',
    params: {
      width: ['Width', 3, 6, 5, 1, '×'],
      count: ['Plates', 1, 6, 3, 1, ''],
      slot: ['Slot width', 2, 7, 3, 0.5],
      rise: ['Slot depth', 18, 39, 29],
      height: tall,
    },
  },
  bottles: {
    name: 'Glue bottle caddy',
    color: 0,
    tags: 'glue stick paint dropper bottles adhesive',
    params: {
      count: ['Bottles', 1, 8, 3, 1, ''],
      hole: ['Pocket Ø', 16, 52, 30],
      rise: ['Pocket depth', 10, 30, 18],
      height: tall,
    },
  },
  tweezer: {
    name: 'Tweezers rail',
    color: 1,
    tags: 'precision forceps electronics solder tools',
    params: {
      count: ['Pairs', 1, 8, 5, 1, ''],
      gap: ['Slot width', 5, 18, 10],
      slot: ['Slot depth', 3, 12, 6],
      height: toolHeight,
    },
  },
  socket: {
    name: 'Socket posts',
    color: 3,
    tags: 'ratchet wrench square drive',
    params: {
      count: ['Sockets', 1, 9, 5, 1, ''],
      gap: ['Square post', 5, 13, 6, 0.1],
      spacing: ['Spacing', 20, 38, 25],
      rise: ['Post height', 6, 19, 11],
      height: toolHeight,
    },
  },
  deburr: {
    name: 'Deburring station',
    color: 2,
    tags: 'deburr cutter blade reamer cleanup filament',
    params: {
      hole: ['Handle Ø', 10, 26, 17],
      count: ['Spare blades', 2, 6, 4, 1, ''],
      slot: ['Spare Ø', 3, 6, 4, 0.5],
      rise: ['Pocket depth', 14, 36, 25],
      height: tall,
    },
  },
  pcb: {
    name: 'PCB file',
    color: 6,
    tags: 'circuit boards electronics prototyping perfboard',
    params: {
      count: ['Boards', 2, 9, 5, 1, ''],
      slot: ['Slot width', 2, 8, 3, 0.5],
      D: ['Depth', 35, 95, 58],
      rise: ['Guide height', 12, 25, 18],
      height: toolHeight,
    },
  },
};
// The setback moves the working edge away from the backplate and clip paddles.
const setback = ['Extra reach', 0, 40, 8, 1];
const tools15 = {
  spanner: ['Spanner comb', 3, 'open end spanners wrench keys', {
    count: ['Wrenches', 2, 7, 4], gap: ['Shank slot', 5, 16, 9], space: ['Head spacing', 24, 40, 30],
  }],
  scissors: ['Scissor rack', 2, 'shears snips blades', {
    count: ['Pairs', 1, 3, 2], slot: ['Closed blades', 12, 30, 20], gap: ['Blade stack', 4, 12, 7],
    space: ['Handle spacing', 50, 90, 66],
  }],
  fileRail: ['Needle file rail', 1, 'rasp flat files', {
    count: ['Files', 2, 8, 5], slot: ['File width', 6, 18, 10], gap: ['File thickness', 3, 9, 5],
    space: ['Handle spacing', 24, 36, 26],
  }],
  light: ['Flashlight dock', 6, 'torch inspection light', {
    hole: ['Barrel Ø', 16, 48, 28], rise: ['Cup depth', 18, 38, 28],
  }],
  punches: ['Punch index', 0, 'pin punches center punch', {
    count: ['Punches', 2, 8, 5], hole: ['First shaft Ø', 4, 12, 6], increment: ['Diameter step', 0.5, 2, 1, 0.5],
    rise: ['Seat depth', 8, 22, 16],
  }],
  drums: ['Sanding drum posts', 1, 'rotary sander sleeves abrasive', {
    count: ['Posts', 1, 6, 4], hole: ['Post Ø', 5, 24, 12], rise: ['Post height', 10, 34, 20],
  }],
  rule: ['Steel rule stand', 4, 'ruler straightedge scale', {
    slot: ['Rule width', 12, 60, 32], gap: ['Slot thickness', 2, 8, 4], rise: ['Pocket depth', 18, 40, 32],
  }],
  tapeClip: ['Tape measure dock', 3, 'belt clip measuring tape', {
    slot: ['Clip width', 18, 46, 30], gap: ['Clip opening', 5, 16, 10], rise: ['Rail height', 12, 35, 22],
  }],
  phones: ['Headphone saddle', 7, 'ear defenders earmuffs headset', {
    width: ['Width', 2, 4, 2, 1, '×'], D: ['Reach', 58, 130, 86], rise: ['End lip', 8, 22, 14],
  }],
  brushes: ['Brush drying rack', 2, 'paint brushes ferrule handle', {
    count: ['Brushes', 2, 7, 4], hole: ['Neck Ø', 6, 20, 12], gap: ['Entry width', 3, 5, 4],
    space: ['Brush spacing', 30, 44, 34],
  }],
};
for (const [k,[name,color,tags,fields]] of Object.entries(tools15)) {
  if (fields.count) fields.count.push(1, '');
  makerTypes[k] = {name,color,tags,params:{...fields,...(k==='phones'?{}:{setback}),height:toolHeight}};
}
Object.assign(types, makerTypes);
const extended = ['rack','driver','pliers','cable','drill'];
for (const k of extended) types[k].params.setback = ['Extra reach',0,40,0];
const library = Object.keys(types).filter((k) => !['test', 'clip'].includes(k));
const fitProfiles = {
  Loose: { sidePlay: 0.4, backPlay: 0.6 },
  Mid: { sidePlay: 0.3, backPlay: 0.4 },
  Tight: { sidePlay: 0.2, backPlay: 0.2 },
};
// V5 uses a 0.10 mm larger spindle and 0.30 mm more cam lift than V3.
const camFits = {
  Loose: { sidePlay: 0.15, backPlay: 0.2, camLift: 0 },
  Mid: { sidePlay: 0.15, backPlay: 0.2, camLift: 0.1 },
  Tight: { sidePlay: 0.15, backPlay: 0.2, camLift: 0.2 },
};
const hasCam = g => g.flat && g.boardT >= 2;
const lockedGap = g => g.boardT + 2 + 0.6 * g.backPlay - 0.71 - (g.camLift ?? 0);
const metalFits = {
  Loose: { sidePlay: 0.4, backPlay: 0.4 },
  Mid: { sidePlay: 0.3, backPlay: 0.3 },
  Tight: { sidePlay: 0.2, backPlay: 0.2 },
};
const profilesFor = (g) => (hasCam(g) ? camFits : g.flat ? metalFits : fitProfiles);
const fitName = (g) =>
  Object.keys(fitProfiles).find(
    (k) => profilesFor(g)[k].sidePlay === g.sidePlay && profilesFor(g)[k].backPlay === g.backPlay &&
      (!hasCam(g) || camFits[k].camLift === (g.camLift ?? 0)),
  ) || 'Custom';
const settings = {
  pitch: ['Pitch X', 30, 50, 40],
  pitchY: ['Pitch Y', 30, 50, 40],
  shift: ['Offset X', 10, 25, 20],
  shiftY: ['Offset Y', 10, 25, 20],
  left: ['Left margin', 8, 60, 20],
  top: ['Top margin', 10, 60, 20],
  right: ['Right margin', 8, 60, 20],
  bottom: ['Bottom margin', 10, 60, 20],
  slotW: ['Slot width', 4, 7, 5],
  slotH: ['Slot height', 12, 20, 15],
  boardT: ['Board thickness', 0.5, 9, 5.2],
  sidePlay: ['Side clearance', 0.15, 0.6, 0.3],
  backPlay: ['Rear clearance', 0.15, 1, 0.4],
};
const defaults = (schema) => Object.fromEntries(Object.entries(schema).map(([k, v]) => [k, v[3]]));
const gridDefault = { ...defaults(settings), short: true, blocked: true };
const params = (k) => defaults(types[k].params);
const round = (x) => Math.round(x * 1e4) / 1e4;
const clamp = (x, a, b) => Math.max(a, Math.min(x, b));
function dims(item, g) {
  let { kind: k, p } = item,
    { D } = p,
    W = round(p.width * g.pitch - 2),
    H = Math.max(34, round(p.height * g.pitchY - 2));
  if (['driver', 'rack'].includes(k)) {
    W = round(g.pitch * Math.max(2, Math.ceil((p.count * (p.hole + p.bridge) + 14) / g.pitch)) - 2);
    D = p.hole + 20;
  }
  if (Object.hasOwn(makerTypes, k)) {
    const gridWidth = (n) => round(Math.max(2, Math.ceil((n + 2) / g.pitch)) * g.pitch - 2);
    switch (k) {
      case 'spanner':
      case 'scissors':
      case 'fileRail':
      case 'brushes':
        W = gridWidth(p.count * p.space + 10);
        D = (k === 'spanner' ? 42 : k === 'brushes' ? p.hole + 26 : p.gap + 24) + p.setback;
        break;
      case 'light':
        W = gridWidth(p.hole + 16);
        D = p.hole + 22 + p.setback;
        break;
      case 'punches': {
        const last = p.hole + (p.count-1)*p.increment;
        W = gridWidth(p.count*(last+6)+10);
        D = last + 22 + p.setback;
        break;
      }
      case 'drums':
        W = gridWidth(p.count*(p.hole+10)+10);
        D = p.hole + 24 + p.setback;
        break;
      case 'rule':
      case 'tapeClip':
        W = gridWidth(p.slot + 18);
        D = p.gap + 24 + p.setback;
        break;
      case 'cordwrap':
        W = gridWidth(p.spacing + p.hole + 16);
        D = p.hole + 38;
        break;
      case 'bits':
        W = gridWidth(12 + p.count * 14);
        D = 22 + p.rows * 14;
        break;
      case 'allen':
        W = gridWidth(14 + p.count * 18);
        D = 39;
        break;
      case 'media':
        W = gridWidth(12 + Math.max(p.usb * 18, p.sd * 30, p.micro * 16));
        D = 49;
        break;
      case 'ties':
        W = gridWidth(12 + p.count * (p.gap + 3));
        break;
      case 'tape':
        W = gridWidth(12 + p.count * (p.gap + 3));
        D = p.hole + 24;
        break;
      case 'scraper':
        W = gridWidth(p.gap + 14);
        D = p.slot + 23;
        break;
      case 'plates':
        D = 24 + p.count * (p.slot + 4);
        break;
      case 'bottles':
        W = gridWidth(12 + p.count * (p.hole + 4));
        D = p.hole + 24;
        break;
      case 'tweezer':
        W = gridWidth(12 + p.count * (p.gap + 8));
        D = p.slot + 29;
        break;
      case 'socket':
        W = gridWidth(p.count * p.spacing + 4);
        D = p.spacing + 18;
        break;
      case 'deburr':
        W = gridWidth(22 + p.hole + p.count * 11);
        D = p.hole + 24;
        break;
      case 'pcb':
        W = gridWidth(12 + p.count * (p.slot + 5));
        break;
    }
  }
  if (k === 'drill') {
    const largest = p.hole + (p.count - 1) * p.increment + p.play;
    W = round(g.pitch * Math.max(2, Math.ceil((p.count * (largest + 4) + 12) / g.pitch)) - 2);
    D = round(largest + 18);
  }
  if (k === 'cable' || k === 'pliers') {
    const step = k === 'cable' ? p.hole + 15 : p.gap + 11;
    W = round(g.pitch * Math.max(2, Math.ceil((p.count * step + 12) / g.pitch)) - 2);
    if (k === 'cable') D = p.hole + 30;
  }
  if (extended.includes(k)) D += p.setback || 0;
  if (k === 'hammer') W = round(3 * g.pitch - 2);
  if (k === 'gauge') {
    W = round(2 * g.pitch - 2);
    D = p.D + 6;
  }
  let hooks;
  if (hookKinds.includes(k)) {
    const count = p.count * (k === 'twin' ? 2 : 1);
    // Keep at least 4 mm between arms, round up to a half-grid step.
    const spacing = round(g.pitch * Math.max(p.spacing, Math.ceil((2 * (p.arm + 4)) / g.pitch) / 2));
    const length = (count - 1) * spacing;
    W = round(g.pitch * Math.ceil((length + p.arm + 8) / g.pitch - 1e-8) - 2);
    hooks = { count, spacing };
  }
  if (k === 'cup') D = W + 4.5;
  if (k === 'hook') W = 2 * g.pitch - 2;
  if (k === 'clip')
    return {
      W: hasCam(g) ? 20.2 : g.flat ? 20.09 : 17.4,
      D: (hasCam(g) ? 12 : g.flat ? 10 : 13.5) + g.boardT + g.backPlay,
      H: hasCam(g) ? Math.max(7.2, g.slotW + 1.2) : (g.slotW - 2 * g.sidePlay) * Math.cos(Math.PI / 8),
      span: 0,
      anchor: 0,
    };
  if (k === 'test') {
    W = 32 + (p.vertical ? 0 : p.bridgeSpan || 0);
    H = 32 + (p.vertical ? p.bridgeSpan : 0);
    D = g.flat ? 3 : 5.5;
  }
  const maxWidth = k === 'cup' ? W - 22 : W - 21;
  const span = k === 'test' ? p.bridgeSpan || 0 : round(g.pitch * Math.floor(maxWidth / g.pitch + 1e-8));
  return {
    W,
    D: round(k === 'drawer' ? D + 8 : D),
    H,
    span,
    anchor: k === 'drawer' ? 16 : 13,
    ...(k === 'drawer' ? { caseDepth:p.D, binGap:p.play } : {}),
    ...(k==='test' && p.vertical ? {vertical:true} : {}),
    ...(hooks ? { hooks } : {}),
  };
}
function cadSpec(i, g) {
  const { kind, p } = i;
  const { slotW, slotH, boardT, sidePlay, backPlay } = g;
  return {
    i: {kind,p, ...(i.insert ? {insert:true} : {})},
    g: {
      slotW,
      slotH,
      ...(kind === 'clip' ? { boardT, sidePlay, backPlay } : {}),
      ...(kind === 'clip' && hasCam(g) ? { camLift: g.camLift ?? 0 } : {}),
      ...(g.flat ? { flat: true } : {}),
    },
    d: dims(i, g),
    ...(kind === 'clip' ? { mark: fitName(g)[0] } : {}),
  };
}
function holes(b, g) {
  const rows = [],
    list = [],
    map = new Map();
  for (let row = 0; ; row++) {
    let y = round(g.top + Math.floor(row / 2) * g.pitchY + (row % 2 ? g.shiftY : 0));
    if (y > b.h - g.bottom + 1e-6) break;
    const offset = (row % 2 === 0) === g.short ? g.shift : 0,
      line = [];
    for (let col = 0; ; col++) {
      let x = round(g.left + offset + col * g.pitch);
      if (x > b.w - g.right + 1e-6) break;
      let h = { x, y, row, col, blocked: false };
      line.push(h);
      list.push(h);
      map.set(x + ',' + y, h);
    }
    rows.push(line);
  }
  if (g.blocked)
    for (const r of [rows[0], rows.at(-1)])
      if (r?.length) {
        r[0].blocked = true;
        r.at(-1).blocked = true;
      }
  return { list, map, rows };
}
function bounds(i, g) {
  const { W, H, span, anchor } = dims(i, g);
  return { x: i.x + span / 2 - W / 2, y: i.y - anchor, w: W, h: H };
}
const overlaps = (a, b, pad = 0) =>
  a.x < b.x + b.w + pad - 1e-5 &&
  a.x + a.w + pad > b.x + 1e-5 &&
  a.y < b.y + b.h + pad - 1e-5 &&
  a.y + a.h + pad > b.y + 1e-5;
function fits(i, P, grid, others) {
  const b = P.boards.find((b) => b.id === i.b),
    g = P.grid,
    r = bounds(i, g);
  if (!b || r.x < 0 || r.y < 0 || r.x + r.w > b.w + 1e-5 || r.y + r.h > b.h + 1e-5) return false;
  grid = grid || holes(b, g);
  const { span } = dims(i, g);
  for (const x of [i.x, round(i.x + span)]) {
    let h = grid.map.get(x + ',' + i.y);
    if (!h || h.blocked) return false;
  }
  // Freiraum für Schraubköpfe
  if (g.blocked)
    for (const row of [grid.rows[0], grid.rows.at(-1)])
      if (row?.length)
        for (const h of [row[0], row.at(-1)])
          if (overlaps(r, { x: h.x - 9, y: h.y - 9, w: 18, h: 18 }, 2)) return false;
  return !(others || P.items).some((j) => {
    if (j.b !== i.b || j.id === i.id) return false;
    const u = bounds(j, g);
    return overlaps(r, u, 2);
  });
}
// Ziel ist der Mittelpunkt des Holders, gespeichert wird immer der linke Anchor
function nearest(item, b, x, y, P, radius = Infinity) {
  const g = P.grid,
    { H, span, anchor } = dims(item, g);
  const grid = holes(b, g),
    tx = x - span / 2,
    ty = y - H / 2 + anchor;
  const candidates = grid.list
    .map((h) => [h, Math.hypot(tx - h.x, ty - h.y)])
    .filter((a) => a[1] <= radius)
    .sort((a, b) => a[1] - b[1]);
  for (const [h] of candidates) {
    const i = { ...item, b: b.id, x: h.x, y: h.y };
    if (fits(i, P, grid)) return i;
  }
}
const uid = () => Math.random().toString(36).slice(2, 11);
const newItem = (kind) => ({ id: uid(), kind, p: params(kind), color: palette[types[kind].color] });
const newBoard = (w = 760, h = 560) => ({ id: uid(), w, h, x: 0, y: 0, tone: 'white' });
function empty() {
  return {
    version: 1,
    title: 'My wall',
    grid: { ...gridDefault, flat: true, ...camFits.Mid },
    boards: [newBoard()],
    items: [],
  };
}
function metalWall() {
  const p = empty();
  delete p.grid.camLift;
  p.title = 'BRÄNNBOLL · estimated side panel';
  p.boards = [newBoard(360, 360)];
  Object.assign(p.grid, { boardT: 0.9, short: false, blocked: false, ...metalFits.Mid });
  for (const [kind, x, y] of [
    ['bin', 140, 95],
    ['jhook', 270, 95],
    ['cable', 150, 217],
  ]) {
    const item = { ...newItem(kind), color: palette[0] };
    p.items.push(nearest(item, p.boards[0], x, y, p));
  }
  return p;
}
function completeSet() {
  const result = empty();
  result.title = 'Complete library';
  result.boards = [];
  const used = new Set();
  for (const group of [makerWall(), workshop(), example()]) {
    const b = group.boards[0];
    b.x = result.boards.length * 780;
    result.boards.push(b);
    for (const i of group.items)
      if (!used.has(i.kind)) {
        used.add(i.kind);
        result.items.push(i);
      }
  }
  const parts=[...result.items, ...library.filter(k=>!used.has(k)).map(newItem)];
  result.items=[];
  result.boards=[];
  const height=i=>{const a=access(i,result.grid);return dims(i,result.grid).H+a.above+a.below+a.lift;};
  for (const item of [...parts].sort((a,b)=>height(b)-height(a))) {
    let placed;
    for (const b of result.boards) {
      placed=freeSlot(item,b,result);
      if(placed) break;
    }
    if (!placed) {
      const b = { ...newBoard(), x: result.boards.length * 800 };
      result.boards.push(b);
      placed=freeSlot(item,b,result);
    }
    if (!placed) throw Error('Cannot place '+types[item.kind].name);
    result.items.push(placed);
  }
  const order=new Map(parts.map((i,n)=>[i.id,n]));
  result.items.sort((a,b)=>order.get(a.id)-order.get(b.id));
  return result;
}
function toolWall() {
  const p=empty();
  p.title='Workshop essentials';
  const b=p.boards[0];
  const positions=[['spanner',120,80],
    ['scissors',310,80],
    ['fileRail',510,80],
    ['light',680,150],
    ['punches',315,380],
    ['drums',505,305],
    ['rule',695,510],
    ['tapeClip',315,490],
    ['phones',95,345],
    ['brushes',510,425]];
  for (const [kind,x,y] of positions) {
    const item=nearest(newItem(kind),b,x,y,p);
    if (!item) throw Error('No space for '+kind);
    p.items.push(item);
  }
  return validate(p);
}
function drawerWall() {
  const p = empty(), b = p.boards[0] = newBoard(360,560);
  p.title = 'Small parts · 2 × 3';
  for (let row=0; row<3; row++) for (let col=0; col<2; col++)
    p.items.push({...newItem('drawer'), b:b.id, x:120+80*col, y:220+40*row});
  return validate(p);
}
function hookWall() {
  const p = empty(),
    b = p.boards[0];
  p.title = 'Hook bars';
  for (const [index, k] of hookKinds.entries()) {
    const i = newItem(k);
    i.p.count = k === 'twin' ? 4 : 8;
    i.p.spacing = 0.5;
    p.items.push(nearest(i, b, 230 + (index % 2) * 300, 155 + Math.floor(index / 2) * 230, p));
  }
  return p;
}
function makerWall() {
  const p = empty(),
    b = p.boards[0];
  p.title = 'Maker station';
  const rows = [
    ['plates', 'ties', 'tape', 'pcb'],
    ['scraper', 'bottles', 'deburr', 'media'],
    ['bits', 'allen', 'socket', 'tweezer'],
  ];
  for (const [j, row] of rows.entries())
    for (const [n, k] of row.entries()) {
      const part = nearest(newItem(k), b, [120, 310, 490, 660][n], [104, 286, 452][j], p);
      if (!part) throw Error('Sample placement failed: ' + k);
      p.items.push(part);
    }
  return p;
}
function workshop() {
  const p = empty(),
    b = p.boards[0];
  p.title = 'Tool collection';
  for (const [kind, x, y] of [
    ['drill', 165, 120],
    ['cable', 380, 120],
    ['pliers', 590, 120],
    ['hammer', 165, 280],
    ['gauge', 365, 280],
    ['hook', 590, 280],
    ['peg', 140, 430],
    ['jhook', 300, 430],
    ['slope', 460, 430],
    ['twin', 620, 430],
  ]) {
    const n = nearest(newItem(kind), b, x, y, p);
    if (n) p.items.push(n);
  }
  return p;
}
function example() {
  const P = empty(),
    b = P.boards[0];
  P.title = 'Workshop wall';
  const add = (k, x, y, p = {}, c) => {
    let i = newItem(k);
    Object.assign(i.p, p);
    if (c != null) i.color = palette[c];
    let n = nearest(i, b, x, y, P);
    if (n) P.items.push(n);
  };
  add('bin', 171, 154);
  add('rack', 414, 140, { count: 6 });
  add('cup', 625, 163);
  add('tray', 224, 359, { width: 5 });
  add('hook', 454, 338);
  add('shelf', 500, 460);
  add('driver', 616, 318);
  return P;
}
// Only migrate previously supported values when reading an older saved wall.
function readProject(raw) {
  const p = JSON.parse(raw);
  let adjusted = false;
  if(p?.style)delete p.style;
  if (Array.isArray(p?.items))
    for (const i of p.items) {
      if(i?.style)delete i.style;
      const spec = types[i?.kind]?.params?.wall;
      const w = i?.p?.wall;
      if (
        spec &&
        Number.isFinite(w) &&
        w >= (spec[1] === 1.2 ? 2 : 3) &&
        w <= (spec[2] === 6 ? 6 : 5) &&
        Number.isInteger(w * 5)
      ) {
        const next = round(clamp(Math.round(w * 2.5) * 0.4, spec[1], spec[2]));
        if (w !== next) {
          i.p.wall = next;
          adjusted = true;
        }
      }
    }
  validate(p);
  if (adjusted)
    setTimeout(
      () => toast('Previous wall thicknesses adjusted to 0.4 mm steps. Check before printing.'),
      500,
    );
  return cleanProgress(p);
}
function validate(P) {
  function check(ok, msg = 'Unknown project format') {
    if (!ok) throw new Error(msg);
  }
  const range = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
  check(
    P &&
      P.version === 1 && (P.links===undefined || [0,1,2].includes(P.links)) &&
      (P.printer === undefined ||
        (typeof P.printer === 'string' && Object.hasOwn(printers, P.printer))) &&
      (P.wall === undefined || (typeof P.wall === 'string' && /^#[a-f0-9]{6}$/i.test(P.wall))) &&
      (P.done === undefined ||
        (Array.isArray(P.done) &&
          P.done.length <= 640 &&
          P.done.every((x) => typeof x === 'string' && x.length < 1800))) &&
      typeof P.title === 'string' &&
      P.title.length <= 65 &&
      P.title.trim() &&
      Array.isArray(P.items) &&
      Array.isArray(P.boards),
  );
  check(
    P.boards.length >= 1 && P.boards.length <= 16 && P.items.length <= 160,
    'Use 1–16 boards and up to 160 holders.',
  );
  const g = P.grid;
  check(g && (g.flat === undefined || typeof g.flat === 'boolean'));
  check(g && typeof g.short === 'boolean' && typeof g.blocked === 'boolean');
  for (const [k, [n, m, M]] of Object.entries(settings))
    check(
      range(g[k], m, M) && Math.abs(g[k] * 100 - Math.round(g[k] * 100)) < 1e-6,
      n + ' must be between ' + m + ' and ' + M + ' mm (up to 2 decimal places).',
    );
  check(
    Math.min(g.shift, g.pitch - g.shift) >= g.slotW + 2 ||
      Math.min(g.shiftY, g.pitchY - g.shiftY) >= g.slotH + 2,
    'Slot rows are too close.',
  );
  check(
    g.slotW - 2 * g.sidePlay >= 3.2 && g.slotH - g.slotW + 1 >= g.slotW + 3,
    'Slot or clip too small. Check dimensions and clearance.',
  );
  check(g.camLift === undefined || [0, 0.1, 0.2].includes(g.camLift), 'Invalid cam lift.');
  check(!g.flat || g.backPlay <= 0.8, 'Flat T rear clearance must be at most 0.8 mm for the stop.');
  const ids = new Set(),
    grids = {};
  function id(o) {
    check(typeof o.id === 'string' && /^[a-z0-9]{1,20}$/.test(o.id) && !ids.has(o.id));
    ids.add(o.id);
  }
  for (const b of P.boards) {
    id(b);
    check(
      range(b.w, 100, 2000) &&
        range(b.h, 100, 2000) &&
        range(b.x, -10000, 10000) &&
        range(b.y, -10000, 10000) &&
        [b.w, b.h, b.x, b.y].every(Number.isInteger),
      'Board size 100–2000 mm, position ±10,000 mm. Whole numbers only.',
    );
    if(b.rail!==undefined){
      const r=b.rail;
      check(r && range(r.span,1,b.w) && range(r.left,0,b.w-r.span+1e-6) && range(r.top,0,b.h),
        'Both screw centers must be inside the panel. Check the measured distances.');
    }
    check(['white', 'black', 'wood', 'blue', 'wine'].includes(b.tone));
    check(!P.boards.some((j) => j !== b && overlaps(j, b)), 'Boards overlap.');
    grids[b.id] = holes(b, g);
    check(
      grids[b.id].list.some((h) => !h.blocked),
      'Not enough space for this grid.',
    );
  }
  for (const i of P.items) {
    id(i);
    check(
      !i.insert && library.includes(i.kind) &&
        (palette.includes(i.color) || ['#6487ec', '#f5935c', '#edbd55', '#bd9be0'].includes(i.color)) &&
        i.p &&
        typeof i.p === 'object' &&
        Object.hasOwn(grids, i.b) &&
        Number.isFinite(i.x) &&
        Number.isFinite(i.y),
    );
    if(i.access !== undefined) check(i.access && spaceFields.every(([k,,lo,hi])=>
      Number.isInteger(i.access[k]) && range(i.access[k],lo,hi)), 'Invalid tool clearance');
    const spec = types[i.kind].params;
    if (extended.includes(i.kind) && !Object.hasOwn(i.p,'setback')) i.p.setback=0;
    // Beta 6 saved single hooks and fixed pairs without bar parameters.
    if (hookKinds.includes(i.kind) && !Object.hasOwn(i.p, 'count') && !Object.hasOwn(i.p, 'spacing'))
      i.p = { count: 1, spacing: spec.spacing[3], ...i.p };
    check(Object.keys(i.p).every((k) => Object.hasOwn(spec, k)));
    for (const [k, [n, m, M, , step = 1]] of Object.entries(spec))
      check(
        range(i.p[k], m, M) && Math.abs(i.p[k] / step - Math.round(i.p[k] / step)) < 1e-5,
        'Invalid value for ' + n,
      );
    check(fits(i, P, grids[i.b]), types[i.kind].name + ' does not fit. Change its position or size.');
  }
  return P;
}
function extent(P) {
  const x = Math.min(...P.boards.map((b) => b.x)),
    y = Math.min(...P.boards.map((b) => b.y));
  return {
    x,
    y,
    w: Math.max(...P.boards.map((b) => b.x + b.w)) - x,
    h: Math.max(...P.boards.map((b) => b.y + b.h)) - y,
  };
}

// Access dimensions are planning estimates, independent of printable geometry.
// Above/below and side margins are measured from the outside of the holder.
const spaceFields = [
  ['above','Above holder',0,800], ['below','Below holder',0,800],
  ['side','Each side',0,300], ['lift','Lift to remove',0,600],
  ['near','Back of tool',0,400], ['thick','Tool depth',1,500],
];

function access(i,g) {
  if (i.access) return i.access;
  const {D} = dims(i,g);
  const preset = {
    drawer:[0,0,0,0], bin:[0,0,0,50], tray:[0,0,0,40], scoop:[0,0,0,20],
    shelf:[45,0,0,20], cup:[75,0,0,90], drill:[75,0,0,30], rack:[75,75,0,90],
    driver:[65,95,0,115], hook:[90,80,10,35], pliers:[100,80,5,30],
    cable:[10,90,0,10], hammer:[30,240,40,30], gauge:[20,130,15,140],
    peg:[0,60,8,15], jhook:[0,60,8,25], slope:[0,60,8,20], twin:[0,60,8,15],
    bits:[0,0,0,25], allen:[30,70,0,90], media:[10,0,0,25], ties:[110,0,0,70],
    tape:[0,0,0,30], socket:[0,0,0,35], tweezer:[30,50,0,65], plates:[180,0,20,45],
    scraper:[60,0,0,40], bottles:[50,0,0,45], deburr:[55,0,0,40], pcb:[60,0,0,35],
    cordwrap:[10,0,8,20], spanner:[0,130,0,25], scissors:[35,105,5,125],
    fileRail:[45,90,0,105], light:[75,0,0,40], punches:[55,0,0,40],
    drums:[0,0,0,35], rule:[180,0,0,55], tapeClip:[0,55,10,42],
    phones:[0,165,32,28], brushes:[20,130,0,20],
  }[i.kind] || [0,0,0,30];
  const [above,below,side,lift] = preset;
  const near = 4+(i.p.setback||0);
  return {above,below,side,lift,near,thick:Math.max(1,Math.ceil(D-near)+10)};
}
function footprint(i,p) {
  const b=p.boards.find(b=>b.id===i.b), r=bounds(i,p.grid);
  return {...r,x:b.x+r.x,y:b.y+r.y,near:0,far:dims(i,p.grid).D};
}
function toolSpace(i,p,r=footprint(i,p)) {
  const {above,below,side,lift,near,thick}=access(i,p.grid);
  return {x:r.x-side,y:r.y-above,w:r.w+2*side,h:r.h+above+below,near,far:near+thick,lift};
}
function clashes(p) {
  const list=p.items.map(i=>{
    const body=footprint(i,p), tool=toolSpace(i,p,body);
    return {body,tool,path:{...tool,y:tool.y-tool.lift,h:tool.h+tool.lift}};
  });
  const hits=[];
  const touches=(a,b)=>a.near<b.far && b.near<a.far && overlaps(a,b);
  for(let n=0;n<list.length;n++) for(let m=n+1;m<list.length;m++) {
    const a=list[n], b=list[m];
    if(touches(a.tool,b.body)||touches(b.tool,a.body)||touches(a.tool,b.tool))
      hits.push([n,m,'Storage']);
    else {
      if(touches(a.path,b.body)||touches(a.path,b.tool)) hits.push([n,m,'Lift']);
      if(touches(b.path,a.body)||touches(b.path,a.tool)) hits.push([m,n,'Lift']);
    }
  }
  return hits;
}

// Auto placement reserves the full swept volume, while manual placement
// allows deliberate close packing and reports conflicts instead.
function freeSlot(item, b, p, x=0, y=0) {
  const g=p.grid, grid=holes(b,g);
  const zone=(i)=>{
    const r=toolSpace(i,p);
    return {...r, y:r.y-r.lift, h:r.h+r.lift};
  };
  const existing=p.items.map(zone);
  const {span,H,anchor}=dims(item,g);
  const score=h=>Math.hypot(x-h.x-span/2,y-h.y-H/2+anchor);
  const list=x||y ? [...grid.list].sort((a,b)=>score(a)-score(b)) : grid.list;
  for (const h of list) {
    const candidate={...item,b:b.id,x:h.x,y:h.y};
    if (!fits(candidate,p,grid)) continue;
    const r=zone(candidate);
    if (!existing.some(o=>overlaps(r,o,4))) return candidate;
  }
}
