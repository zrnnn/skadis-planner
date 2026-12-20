const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const dir = process.argv.includes('--firefox') ? 'output/firefox/' : 'output/beta9/regression/';
await fs.mkdir(dir + 'parts', { recursive: true });
const isFF = process.argv.includes('--firefox');
const browser = await (isFF ? firefox : chromium).launch({
  headless: true,
  ...(isFF && process.env.FIREFOX ? { executablePath: process.env.FIREFOX } : {}),
  ...(!isFF && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {}),
});
const page = await browser.newPage({ viewport: { width: 1366, height: 768 }, acceptDownloads: true });
page.setDefaultTimeout(5000);
let errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on('console', (e) => {
  if (e.type() === 'error') errors.push(e.text());
});
const loc = (s) => page.locator(s);
const button = (a) =>
  loc('[data-act="' + a + '"]')
    .first()
    .click();
const shot = async (n) => {
  await page.waitForTimeout(330);
  await page.screenshot({ path: dir + n + '.png' });
};
const save = async (a, n) => {
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 240000 }), button(a)]);
  const file = dir + n;
  await download.saveAs(file);
  return fs.readFile(file);
};
async function project(n = 'snapshot.json') {
  return JSON.parse(await save('save', n));
}
async function drag(x, y, a, b) {
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(a, b, { steps: 10 });
  await page.mouse.up();
  await page.waitForTimeout(110);
}
try {
  await page.goto(process.env.PLANNER_URL || pathToFileURL('build/index.html').href);
  await page.waitForSelector('#model');
  await page.waitForTimeout(800);
  await button('lockPreview');
  await shot('flat-lock');
  await save('sample', 'Flat-T.3mf');
  await button('export');
  await button('bridge');
  await save('bridgeFile', 'Link.3mf');
  await button('settings');
  await loc('#metalFit').click();
  await button('setGrid');
  const thin = await project('Brannboll.json');
  assert.equal(thin.grid.boardT, 0.9);
  assert.equal(thin.grid.backPlay, 0.3);
  await button('lockPreview');
  await save('sample', 'Brannboll.3mf');
  await button('settings');
  await loc('#woodFit').click();
  await button('setGrid');
  await button('design');
  await loc('[data-design=Slash]').click();
  await shot('chooser');
  await loc('#applyOne').click();
  let first = await project();
  assert.equal(first.items.filter((i) => i.style === 'Slash').length, 1);
  await button('designOne');
  await loc('[data-design=Peak]').click();
  await loc('#applyAll').click();
  await page.reload();
  await page.waitForSelector('#model');
  await loc('[data-kind=peg]').click();
  const next = await project();
  assert.equal(next.items.length, 8);
  assert(next.items.every((i) => i.style === 'Peak'));
  await button('undo');
  await button('project');
  await button('metalWall');
  const steel = await project('Brannboll.json');
  assert.equal(steel.boards[0].w, 360);
  assert.equal(steel.grid.boardT, 0.9);
  assert.equal(steel.items.length, 3);
  await button('project');
  await button('designWall');
  const sheet = await project('Designs.json');
  assert.equal(sheet.items.length, 12);
  await button('three');
  await button('isoView');
  await page.waitForTimeout(3600);
  await shot('wall');
  await button('export');
  const projectFiles = unzipSync(await save('bambu', 'Designs.3mf'));
  const config = strFromU8(projectFiles['Metadata/model_settings.config']);
  assert.equal(config.match(/<model_instance>/g).length, 32);
  for (const name of ['Flute', 'Slash', 'Peak', 'Pulse']) assert(config.includes(name));
  await button('export');
  const files = unzipSync(await save('bundle', 'Designs.zip'));
  assert.equal(Object.keys(files).filter((k) => k.endsWith('.step')).length, 14);
  console.log(
    'Four designs, single, global, new item, save/load, 12 samples, 20 clips, 3MF and STEP passed',
  );
  assert.deepEqual(errors, []);
  assert(files['Clips.3mf']);
  console.log('No script errors. UI checks OK.');
} catch (e) {
  console.error(errors, e);
  await shot('error').catch(() => {});
  throw e;
} finally {
  await browser.close();
}
