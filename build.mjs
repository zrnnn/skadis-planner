import fs from 'node:fs';
const read = (p) => fs.readFileSync(p, 'utf8'),
  js = (p) => read('src/' + p + '.js');
const files = ['model', 'mesh', 'render', 'app', 'wall', 'input', 'export', 'dialog'];
const app = files.map(js).join('\n;\n'),
  html = read('src/index.html');
const icons =
  'chevron-down undo-2 redo-2 save download x settings-2 circle-help panels-top-left box plus mouse-pointer-2 hand minus scan ruler blocks sliders-horizontal grip-vertical layout-grid rotate-3d chevrons-up-down magnet copy trash-2 check file-plus-2 folder-open layout-template package clipboard-list'.split(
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
const engine =
  read('node_modules/openscad-wasm-prebuilt/dist/openscad.js')
    .replace('import.meta.url', 'self.location.href')
    .replace('export { createOpenSCAD };', '') +
  '\n' +
  js('mesh') +
  '\n' +
  js('worker');
const css = read('src/style.css').replace(
  'FONTDATA',
  fs
    .readFileSync('node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2')
    .toString('base64'),
);
const notices = [
  'openscad-wasm-prebuilt/COPYING',
  'lucide-static/LICENSE',
  '@fontsource-variable/manrope/LICENSE',
  'fflate/LICENSE',
]
  .map((p) => p + '\n' + read('node_modules/' + p))
  .join('\n\n');
const data = {
  SCAD: read('src/halter.scad'),
  ICONS,
  DEFAULTS: JSON.parse(read('build/default.json')),
  NOTICES: notices,
};
const output = Object.entries({
  STYLE: css,
  ENGINE: engine,
  ZIP: read('node_modules/fflate/umd/index.js'),
  DATA: 'const {SCAD,ICONS,DEFAULTS,NOTICES}=' + JSON.stringify(data) + ';',
  APP: app,
}).reduce((s, [key, v]) => s.replace('/*' + key + '*/', () => v), html);
fs.writeFileSync('build/Rasterwerk.html', output);
fs.writeFileSync('build/Lizenzen.txt', notices);
