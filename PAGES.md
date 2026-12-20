# GitHub Pages

[Open Pegboard Workshop](https://zrnnn.github.io/skadis-planner/)

Pages serves the root of the gh-pages branch. Changes to main do not automatically deploy. The site does not need a backend. Keep the branch limited to index.html, licenses.txt and .nojekyll.

## Build a new release

Run with Node.js 24 and the pinned dependencies.

```sh
npm ci --ignore-scripts
npm run build
node build.mjs --pages
python3 -m http.server 4219 --bind 127.0.0.1 --directory build/pages
```

With a local Chromium executable installed, run the browser test in a second terminal.

```sh
PLANNER_URL=http://127.0.0.1:4219/ node test/pages.mjs
```

Publish only the three files under build/pages after checking the exports. The ordinary build/index.html is for personal local use. It embeds the CAD library. The hosted build loads a pinned, integrity-checked library on demand. See [credits](CREDITS.md).
