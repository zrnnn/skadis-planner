import { checkOverhang, checkDrawer } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate, drawerMesh } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const { newItem, gridDefault, cadSpec, verifyMesh, library, types } = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {newItem,gridDefault,cadSpec,verifyMesh,library,types}',
)();
for (const kind of process.argv.length > 2 ? process.argv.slice(2) : library) {
  for (const mode of ['std', 'min', 'max', 'custom']) {
    const i = newItem(kind),
      g = { ...gridDefault, flat: mode !== 'custom' };
    if (mode === 'custom')
      Object.assign(g, {
        pitch: 36.4,
        slotW: 5.2,
        slotH: 14.8,
        boardT: 4.8,
        sidePlay: 0.25,
        backPlay: 0.6,
      });
    else if (mode !== 'std') for (const k in i.p) i.p[k] = types[kind].params[k][mode === 'min' ? 1 : 2];
    try {
      const solid = generate(cadSpec(i, g));
      const mesh = triangulate(solid);
      if (i.kind === 'drawer') {
        mesh.bin = drawerMesh(cadSpec(i, g));
        verifyMesh(mesh.bin);
        checkDrawer(mesh);
      } else checkOverhang(mesh);
      // Confirm an actual 1 mm leg in the final tessellation of the union.
      const transverse = ['cup', 'peg', 'jhook', 'twin', 'slope', 'hook', 'hammer', 'gauge'].includes(
        kind,
      );
      const delta = kind === 'gauge' ? 1 + Math.sqrt(16 - 2.6 ** 2) - Math.sqrt(16 - 1.6 ** 2) : 1;
      const rear = mesh.v.filter((v) => Math.abs(v[1] + 3) < 1e-5);
      const toe = mesh.v.filter((v) => Math.abs(v[1] + 4) < 1e-5);
      if (
        !rear.some((a) =>
          toe.some((b) =>
            transverse
              ? Math.abs(Math.abs(a[0] - b[0]) - delta) < 1e-4 && Math.abs(a[2] - b[2]) < 1e-4
              : Math.abs(a[2] - b[2] - 1) < 1e-4 && Math.abs(a[0] - b[0]) < 1e-4,
          ),
        )
      )
        throw Error('Missing brace');

      if (Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) > 0.005) throw Error('Volume');
      console.log(kind, mode, mesh.v.length);
      solid.delete();
    } catch (e) {
      console.error('FAIL', kind, mode, e.message);
      process.exitCode = 1;
    }
  }
}
