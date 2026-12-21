const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const dir = process.argv.includes('--firefox') ? 'work/drawers-firefox/' : 'work/b15/';
await fs.mkdir(dir, { recursive: true });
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
try {
  await page.goto(process.env.PLANNER_URL || pathToFileURL('build/index.html').href);
  await button('project');
  await button('toolWall');
  await button('three');
  await shot('Workshop');
  await save('save','Workshop.json');
  await button('export');
  await save('bambu','Workshop.3mf');
  await button('access');
  await loc('#modal #n-below').fill('350');
  await button('applySpace');
  await loc('#right .bedAlert summary').waitFor();
  await shot('Clearance');
  await button('access');
  await button('resetSpace');
  await button('clearance');
  await button('project');
  await button('new');
  await button('layout');
  await button('arr22');
  await button('applyLayout');
  await loc('#tools [data-act=links]').click();
  await button('links2');
  await loc('dialog').getByText('8 links · 16 clips').waitFor();
  await loc('dialog [data-act="close"]').click();
  await button('export');
  await save('plan','Links.html');
  await button('export');
  const links=unzipSync(await save('bambu','Links.3mf'));
  await shot('Links');
  assert.equal(Object.keys(links).filter(k=>k.startsWith('3D/Objects/')&&k.endsWith('.model')).length,24);
  await button('export');
  const kit=unzipSync(await save('bundle','Links.zip'));
  assert.equal(strFromU8(kit['Wall plan.html']).match(/class="tick"/g).length,24);
  await button('project');
  await button('completeSet');
  const set=JSON.parse(await save('save','Complete.json'));
  assert.equal(set.items.length,41);
  await button('export');
  await save('bambu','SKADIS-41.3mf');
  await button('export');
  await save('bundle','Library.zip');
  assert.deepEqual(errors,[]);
  console.log('Passed: 41 designs, clearance, 8 links, projects and kit');
} finally { await browser.close(); }
