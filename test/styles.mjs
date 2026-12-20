import { checkOverhang } from './overhang.mjs';
import fs from 'node:fs';
import init from 'replicad-opencascadejs';
import { setOC, measureVolume } from 'replicad';
import { generate, triangulate } from '../cad/parts.mjs';
setOC(await init({ print() {} }));
const {
  designs,
  library,
  newItem,
  gridDefault: g,
  cadSpec,
  verifyMesh,
} = new Function(
  fs.readFileSync('src/model.js', 'utf8') +
    fs.readFileSync('src/mesh.js', 'utf8') +
    ';return {designs,library,newItem,gridDefault,cadSpec,verifyMesh}',
)();
const dir = 'build/styles';
fs.mkdirSync(dir, { recursive: true });
for (const k of process.argv.length > 2 ? process.argv.slice(2) : library) {
  for (const style of designs) {
    try {
      const i = { ...newItem(k), style };
      const spec = cadSpec(i, { ...g, flat: true });
      const solid = generate(spec),
        mesh = triangulate(solid);
      checkOverhang(mesh);
      if (Math.abs(verifyMesh(mesh) / measureVolume(solid) - 1) > 0.005) throw Error('Volume');
      if (Math.abs(Math.min(...mesh.v.map((v) => v[1])) + spec.d.D) > 0.025) throw Error('Depth');
      console.log(k, style, mesh.v.length);
      fs.writeFileSync(dir + '/' + k + style + '.json', JSON.stringify(mesh));
      solid.delete();
    } catch (e) {
      console.error('FAIL', k, style, e.message);
      process.exitCode = 1;
    }
  }
}
