// The hosted site loads the replaceable library directly from its upstream package.
// esbuild inserts the integrity values calculated from the pinned local installation.
export default async function loadCAD(options) {
  const base = 'https://cdn.jsdelivr.net/npm/replicad-opencascadejs@1.2.1/dist/replicad_single.';
  async function get(ext, integrity) {
    const res = await fetch(base + ext, {
      integrity,
      credentials: 'omit',
      referrerPolicy: 'no-referrer',
    });
    if (!res.ok) throw Error('CAD library unavailable');
    return res.arrayBuffer();
  }
  try {
    const [source, wasmBinary] = await Promise.all([get('js', CAD_JS_HASH), get('wasm', CAD_WASM_HASH)]);
    const url = URL.createObjectURL(new Blob([source], { type: 'text/javascript' }));
    try {
      const { default: init } = await import(url);
      return await init({ ...options, wasmBinary, locateFile: () => base + 'wasm' });
    } finally {
      URL.revokeObjectURL(url);
    }
  } catch {
    throw Error(
      'Could not load the CAD engine. Allow cdn.jsdelivr.net and retry, or use a local build.',
    );
  }
}
