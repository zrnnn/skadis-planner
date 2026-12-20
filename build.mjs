import fs from 'node:fs';
const read = (p) => fs.readFileSync(p, 'utf8'),
  js = (p) => read('src/' + p + '.js');
const files = [
  'model',
  'mesh',
  'render',
  'inspect',
  'app',
  'wall',
  'input',
  'export',
  'workshop',
  'dialog',
];
const app = files.map(js).join('\n;\n'),
  html = read('src/index.html');
const icons =
  'chevron-down undo-2 redo-2 save download x settings-2 circle-help panels-top-left box plus mouse-pointer-2 hand minus scan ruler blocks sliders-horizontal grip-vertical layout-grid rotate-3d chevrons-up-down magnet copy trash-2 check file-plus-2 folder-open layout-template package clipboard-list printer clipboard-check paint-roller'.split(
    ' ',
  );
const ICONS = Object.fromEntries(
  icons.map((k) => [
    k,
    read('node_modules/lucide-static/icons/' + k + '.svg')
      .split(/<svg[^>]*>/)[1]
      .split('</svg>')[0],
  ]),
);
import { buildSync } from 'esbuild';
const worker = buildSync({
  entryPoints: ['src/worker.js'],
  write: false,
  bundle: true,
  platform: 'browser',
  format: 'iife',
  external: ['node:module'],
  define: { 'import.meta.url': 'self.location.href' },
  minify: true,
}).outputFiles[0].text;
const binary = fs
  .readFileSync('node_modules/replicad-opencascadejs/dist/replicad_single.wasm')
  .toString('base64');
const engine = 'const CAD_BINARY="' + binary + '";\n' + js('mesh') + '\n' + worker;
const css = read('src/style.css').replace(
  'FONTDATA',
  fs
    .readFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')
    .toString('base64'),
);
const notices = [
  'replicad/LICENSE',
  'replicad-opencascadejs/LICENSE',
  'opentype.js/LICENSE',
  'flatbush/LICENSE',
  'lucide-static/LICENSE',
  '@fontsource-variable/manrope/LICENSE',
  'fflate/LICENSE',
]
  .map((p) => p + '\n' + read('node_modules/' + p))
  .join('\n\n');
import { gzipSync } from 'node:zlib';
const STYLED = {};
const photos = {};
for (const name of ['Slash', 'Flute', 'Peak', 'Pulse']) {
  photos[name] =
    'data:image/jpeg;base64,' + fs.readFileSync('src/designs/' + name + '.jpg').toString('base64');
  for (const k of Object.keys(JSON.parse(read('build/default.json')))) {
    if (['clip', 'test'].includes(k)) continue;
    STYLED[name + k] = gzipSync(fs.readFileSync('build/styles/' + k + name + '.json')).toString(
      'base64',
    );
  }
}
const FLAT = Object.fromEntries(
  Object.keys(JSON.parse(read('build/default.json'))).map((k) => [
    k,
    JSON.parse(read('build/flat/' + (k === 'clip' ? 'Mid' : k) + '.json')),
  ]),
);
const data = {
  SAMPLE: JSON.parse(read('build/flat/sample.json')),
  FLAT,
  STYLED,
  photos,
  ICONS,
  DEFAULTS: JSON.parse(read('build/default.json')),
  NOTICES: notices,
};
const output = Object.entries({
  STYLE: css,
  ENGINE: engine,
  ZIP: read('node_modules/fflate/umd/index.js'),
  DATA: 'const {SAMPLE,FLAT,ICONS,DEFAULTS,NOTICES,STYLED,photos}=' + JSON.stringify(data) + ';',
  APP: app,
}).reduce((s, [key, v]) => s.replace('/*' + key + '*/', () => v), html);
fs.writeFileSync('build/index.html', output);
fs.writeFileSync('build/Lizenzen.txt', notices);
