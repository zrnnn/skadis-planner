// Ein frischer Modulzustand pro Modell. Der WASM-Code wird vom Browser zwischengespeichert.
onmessage = async ({ data: { id, code } }) => {
  try {
    let errors = [];
    const cad = (
      await createOpenSCAD({
        print() {},
        printErr(s) {
          if (/^ERROR/.test(s)) errors.push(s);
        },
      })
    ).getInstance();
    cad.FS.writeFile('/input.scad', code);
    const ret = cad.callMain(['--backend=Manifold', '-o', '/part.off', '/input.scad']);
    if (ret !== 0 || errors.length) throw Error(errors.join(' ') || 'OpenSCAD-Fehler ' + ret);
    postMessage({ id, mesh: readMesh(cad.FS.readFile('/part.off', { encoding: 'utf8' })) });
  } catch (e) {
    postMessage({ id, error: String(e.message || e) });
  }
};
