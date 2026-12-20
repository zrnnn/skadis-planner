const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const dir = process.argv.includes('--firefox') ? 'work/drawers-firefox/' : 'work/drawers/';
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
  await page.goto(pathToFileURL('build/Drawer-Workshop.html').href);
  await loc('#pullDrawer').waitFor();
  await page.goto(pathToFileURL('build/index.html').href);
  await button('project');
  await button('drawerWall');
  await shot('Cabinet');
  await loc('#pullDrawer').click();
  await loc('#pullDrawer').click();
  await button('inspect');
  await loc("#angles").getByText("Close drawer").click();
  await loc("#angles").getByText("Open drawer").click();
  await shot('Drawer');
  await loc('dialog [data-act="close"]').click();
  await button('settings');
  await loc('[data-fit=Tight]').click();
  await button('setGrid');
  assert.equal(await loc('#activeFit').innerText(),'Tight');
  assert.equal(JSON.parse(await save('save','Cabinet.json')).items.length,6);
  await button('export');
  const files=unzipSync(await save('bambu','Cabinet.3mf'));
  assert.equal(Object.keys(files).filter(k=>k.startsWith('3D/Objects/')&&k.endsWith('.model')).length,24);
  const plates=strFromU8(files['Metadata/model_settings.config']);
  for (const name of ['Cases 1','Bins 2','Clips 3']) assert(plates.includes(name),name);
  for(const [a,ext] of [['one','3mf'],['step','step']]) {
    if (a === 'step') await button('export');
    const parts=unzipSync(await save(a,'Drawer-'+ext+'.zip'));
    assert.equal(Object.keys(parts).filter(k=>k.endsWith('.'+ext)).length,2);
  }
  await loc('#n-dividers').fill('2');
  await loc('#n-dividers').press('Enter');
  await button('export');
  const kit=unzipSync(await save('bundle','Kit.zip'));
  assert.equal(Object.keys(kit).filter(k=>k.endsWith('.step')).length,14);
  assert.equal(strFromU8(kit['Wall plan.html']).match(/class="tick"/g).length,24);
  assert.deepEqual(errors,[]);
  console.log('Drawer preview, 2 × 3 project, STEP, 3MF and checklist passed');
} finally { await browser.close(); }
