import init from 'replicad-opencascadejs';
import { setOC } from 'replicad';
import { generate, triangulate, drawerMesh } from '../cad/parts.mjs';
let engine;
self.onmessage = async ({ data: { id, spec, step } }) => {
  try {
    if (!engine) {
      if (!CAD_BINARY) engine = init({ print() {} }).then(setOC);
      else {
        const raw = atob(CAD_BINARY);
        const wasmBinary = new Uint8Array(raw.length);
        for (let n = 0; n < raw.length; n++) wasmBinary[n] = raw.charCodeAt(n);
        const url = URL.createObjectURL(new Blob([wasmBinary], { type: 'application/wasm' }));
        engine = init({ locateFile: () => url, print() {} })
          .then(setOC)
          .finally(() => URL.revokeObjectURL(url));
      }
    }
    await engine.catch((e) => {
      engine = undefined;
      throw e;
    });
    const solid = generate(spec);
    if (step) {
      const bytes = await solid.blobSTEP().arrayBuffer();
      self.postMessage({ id, mesh: new Uint8Array(bytes) }, [bytes]);
    } else {
      const mesh = triangulate(solid);
      verifyMesh(mesh);
      if (spec.i.kind === 'drawer' && !spec.i.insert) {
        mesh.bin = drawerMesh(spec);
        verifyMesh(mesh.bin);
      }
      self.postMessage({ id, mesh });
    }
    solid.delete();
  } catch (e) {
    self.postMessage({ id, error: e.message || 'CAD operation failed. Adjust the part dimensions.' });
  }
};
