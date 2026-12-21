const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const kinds = new Function(await fs.readFile('src/model.js','utf8') + ';return library')();
const dir = process.argv.includes('--firefox') ? 'output/firefox/' : 'output/playwright/';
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
  await shot('desktop');
  await button('lockPreview');
  await loc('#keyAngle').fill('45');
  assert.equal(await loc('#degrees').textContent(), '45°');
  await shot('lock');
  await loc('dialog [data-act="close"]').click();
  let p = await project('original.json');
  assert.equal(p.items.length, 7);
  await loc('#n-width').fill('3');
  await page.keyboard.press('Tab');
  await loc('#n-dividers').fill('3');
  await page.keyboard.press('Tab');
  await loc('[data-color="#66b6a1"]').click();
  await shot('edited');
  let q = await project('edited.json');
  assert.equal(q.items[0].p.width, 3);
  assert.equal(q.items[0].p.dividers, 3);
  assert.equal(q.items[0].color, '#66b6a1');
  await save('one', 'parts/Edited.3mf');
  await button('export');
  await save('step', 'Edited.step');
  console.log('standalone render + 3MF passed');
  await button('clone');
  assert.equal((await project()).items.length, 8);
  await button('delete');
  assert.equal((await project()).items.length, 7);
  await button('undo');
  assert.equal((await project()).items.length, 8);
  await button('redo');
  assert.equal((await project()).items.length, 7);
  await button('project');
  await button('new');
  assert.equal((await project()).items.length, 0);
  const box = await loc('[data-kind="bin"]').boundingBox();
  const wall = await loc('#wall').boundingBox();
  const x = wall.x + wall.width / 2 + 10,
    y = wall.y + wall.height / 2;
  await drag(box.x + 34, box.y + 29, x, y);
  let added = await project();
  assert.equal(added.items.length, 1);
  const first = added.items[0];
  await drag(x, y, x + 108, y + 111);
  const moved = (await project()).items[0];
  console.log('Drag', first.x, first.y, '->', moved.x, moved.y);
  assert.notEqual(moved.x, first.x);
  await drag(x + 108, y + 111, wall.x + 5, wall.y + 80);
  assert.deepEqual((await project()).items[0], moved);
  await page.keyboard.press('ArrowLeft');
  assert.equal((await project()).items[0].x, moved.x - 40);
  await loc('.anchors summary').click();
  const targetX=moved.x-80; // Stay in the same staggered slot row.
  await loc('#n-ax').fill(String(targetX));
  await page.keyboard.press('Tab');
  assert.equal((await project()).items[0].x, targetX);
  await button('addBoard');
  await button('layout');
  await button('arr31');
  await loc('dialog #n-gap').fill('10');
  await button('applyLayout');
  let r = await project();
  assert.equal(r.boards.length, 3);
  assert.equal(r.boards[2].x, 1540);
  await button('layout');
  await button('arr22');
  await loc('dialog #n-gap').fill('10');
  await button('applyLayout');
  r = await project();
  assert.equal(r.boards.length, 4);
  assert.equal(r.boards[3].y, 570);
  await shot('four');
  await button('deselect');
  await loc('[data-id="' + r.items[0].id + '"]').click();
  if (!(await loc('#which').isVisible())) await loc('.anchors summary').click();
  await loc('#which').selectOption(r.boards[2].id);
  assert.equal((await project()).items[0].b, r.boards[2].id);
  await button('undo');
  await drag(x - 120, y - 100, x - 170, y - 130);
  r = await project();
  assert(r.boards[0].x < 0);
  assert.equal(r.items[0].b, r.boards[0].id);
  await button('addBoard');
  await button('custom');
  await loc('#n-customW').fill('500');
  await loc('#n-customH').fill('420');
  await button('applyCustom');
  r = await project();
  assert.equal(r.boards[4].w, 500);
  assert.equal(r.boards[4].h, 420);
  await button('project');
  await loc('#file').setInputFiles(dir + 'original.json');
  await page.waitForTimeout(100);
  assert.deepEqual(await project(), p);
  await button('settings');
  await loc('.gridAdvanced summary').click();
  await loc('#n-slotW').fill('5.2');
  await loc('#n-pitch').fill('39.5');
  await button('setGrid');
  let s = await project();
  assert.equal(s.grid.pitch, 39.5);
  await button('export');
  let data = unzipSync(await save('bundle', 'custom.zip'));
  assert.deepEqual(JSON.parse(strFromU8(data['Project.json'])), s);
  assert(strFromU8(data['STEP/01-Box.step']).startsWith('ISO-10303-21'));
  for (let [k, d] of Object.entries(data))
    if (k.startsWith('3MF/') && k.endsWith('.3mf')) await fs.writeFile(dir + 'parts/' + k.slice(4), d);
  console.log('Drag-and-drop, rejection, undo, layouts, save/load, custom grid and packed parts passed');
  await button('undo');
  await button('export');
  const projectFiles = unzipSync(await save('bambu', 'Bambu.3mf'));
  assert.equal(Object.keys(projectFiles).filter((s) => s.startsWith('3D/Objects/')).length, 21);
  for (let n = 1; n <= 21; n++)
    assert(strFromU8(projectFiles['3D/Objects/object_' + n + '.model']).includes('<triangle '));
  assert.equal(
    strFromU8(projectFiles['Metadata/model_settings.config']).match(/<model_instance>/g).length,
    21,
  );
  await button('export');
  await save('sample', 'Fit-test.3mf');
  await button('export');
  let test = unzipSync(await save('bundle', 'Beispiel.zip'));
  assert.equal(Object.keys(test).length, 24);
  assert(test['Clips.3mf'] && test['Calibration.3mf']);
  await fs.mkdir(dir + 'original', { recursive: true });
  for (const [k, d] of Object.entries(test))
    if (k.startsWith('3MF/') && k.endsWith('.3mf')) await fs.writeFile(dir + 'original/' + k.slice(4), d);
  await fs.writeFile(dir + 'Plan.html', test['Wall plan.html']);
  assert.deepEqual(JSON.parse(strFromU8(test['Project.json'])), p);
  await page.reload();
  await page.waitForTimeout(300);
  assert.deepEqual(await project(), p);
  await button('three');
  await drag(x, y, x + 55, y + 25);
  await shot('rotate');
  await button('project');
  await button('workshop');
  const tools = await project('Tools.json');
  assert.equal(tools.items.length, 10);
  await loc('#categories button').last().click();
  assert.equal(await loc('.entry').count(), 4);
  await button('three');
  await button('rightView');
  await page.waitForTimeout(2100);
  await shot('tools');
  const z = Math.min((wall.width - 74) / 822, (wall.height - 191) / (560 + 760 * 0.19));
  const ax = wall.x + wall.width / 2 - 220 * Math.cos(0.92) * z;
  const ay =
    wall.y + wall.height / 2 - 10 - z * (220 * Math.sin(0.92) * Math.sin(0.28) + 174 * Math.cos(0.28));
  await page.mouse.dblclick(ax, ay);
  await loc('#detail').waitFor();
  await loc('dialog [data-act="close"]').click();
  await page.keyboard.down('Control');
  await drag(ax, ay, ax, ay + 40 * z * Math.cos(0.28));
  await page.keyboard.up('Control');
  assert.equal((await project()).items[0].y, 120);
  await button('undo');
  await button('isoView');
  await button('inspect');
  await loc('#angles button').nth(3).click();
  await loc('#angles button').last().click();
  await shot('drill');
  const detail = await loc('#detail').boundingBox();
  await drag(detail.x + 240, detail.y + 100, detail.x + 160, detail.y + 45);
  await page.mouse.wheel(0, -130);
  await shot('inspect');
  await loc('#angles button').first().click();
  await shot('index');
  await loc('dialog [data-act="close"]').click();
  await button('export');
  await save('bambu', 'Tools.3mf');
  await button('export');
  await save('bundle', 'Tools.zip');
  await button('undo');
  await loc('#categories button').first().click();
  console.log('Collection, hook filter, 3D presets, inspect, zoom and export passed');
  await button('front');
  await loc('#findHolder').fill('microSD');
  assert.equal(await loc('.entry').count(), 1);
  await loc('#findHolder').fill('');
  await button('catalog');
  assert.equal(await loc('#gallery article').count(), kinds.length);
  await loc('#catalogQuery').fill('wrench');
  assert.equal(await loc('#gallery article:visible').count(), 3);
  await loc('#gallery article[data-key=socket] .look').click();
  await loc('#detail').waitFor();
  await loc('dialog .heading button').first().click();
  assert.equal(await loc('#catalogQuery').inputValue(),'wrench');
  await loc('#catalogQuery').fill('');
  await loc('#gallery article[data-key=bits]').scrollIntoViewIfNeeded();
  await shot('library');
  await loc('dialog [data-act="close"]').click();
  await button('project');
  await button('makerWall');
  assert.equal((await project('Maker.json')).items.length, 12);
  await button('three');
  await button('isoView');
  await page.waitForTimeout(2800);
  await shot('station');
  await button('export');
  await save('bambu', 'Maker.3mf');
  await button('undo');
  await button('project');
  await button('completeSet');
  const all = await project('Collection.json');
  assert.deepEqual(new Set(all.items.map(i => i.kind)), new Set(kinds));
  await button('export');
  await save('bambu', 'Collection.3mf');
  await button('export');
  await save('bundle', 'Collection.zip');
  await button('undo');
  console.log('Search, catalog, maker station and full library passed');
  await page.setViewportSize({ width: 390, height: 844 });
  await shot('mobile');
  await button('showLib');
  await loc('[data-kind="hook"]').click();
  assert.equal((await project()).items.length, 8);
  await button('showProps');
  await shot('mobile-inspector');
  await page.goto(pathToFileURL(dir + 'Plan.html').href);
  await page.setViewportSize({ width: 1100, height: 1440 });
  await shot('plan');
  assert.equal(await loc('table').count(), 3);
  assert.equal(await loc('.railTables table').count(), 1);
  if (!isFF)
    await page.pdf({
      path: dir + 'Plan.pdf',
      format: 'A4',
      margin: { top: '15mm', left: '15mm', right: '15mm', bottom: '15mm' },
    });
  assert.deepEqual(errors, []);
  console.log('No script errors. UI checks OK.');
} catch (e) {
  console.error(errors, e);
  await shot('error').catch(() => {});
  throw e;
} finally {
  await browser.close();
}
