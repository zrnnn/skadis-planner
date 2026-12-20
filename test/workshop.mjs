const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const dir = process.argv.includes('--firefox') ? 'output/firefox/' : 'output/beta9/';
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
  const [download] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), button(a)]);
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
  await shot('main');
  assert.match(await loc('.brand').getAttribute('href'), /@zrnnn/);
  assert.equal(await loc('#n-wall').inputValue(), '2.4');
  await button('wallColor');
  await loc('[data-wall="#ccd6c6"]').click();
  await button('printer');
  assert.equal(await loc('#device option').count(), 10);
  await loc('#device').selectOption('A1M');
  assert(await loc('#bedReport .bedAlert').isVisible());
  await button('applyDevice');
  await button('export');
  assert(await loc('[data-act=bambu]').isDisabled());
  await shot('limit');
  await save('sample', 'Mini-Fit.3mf');
  await button('printer');
  await loc('#device').selectOption('P2S');
  await button('applyDevice');
  await button('export');
  await save('clipsOnly', 'Clips-P2S.3mf');
  await button('export');
  await save('plan', 'Blank.html');
  await button('printPlan');
  const plan = page.frameLocator('#printFrame');
  await plan.locator('.tick input').first().check();
  await plan.locator('.tick input').nth(1).check();
  assert.match(await plan.locator('#doneCount').innerText(), /^2 /);
  await shot('plan');
  await button('close');
  await page.reload();
  await page.waitForSelector('#model');
  const p = await project('Workshop.json');
  assert.equal(p.printer, 'P2S');
  assert.equal(p.wall, '#ccd6c6');
  assert.equal(p.done.length, 2);
  await button('printPlan');
  assert.equal(await plan.locator('input:checked').count(), 2);
  await button('close');
  await button('export');
  await save('plan', 'Plan.html');
  await button('export');
  const data = unzipSync(await save('bambu', 'Workshop-P2S.3mf'));
  const config = JSON.parse(strFromU8(data['Metadata/project_settings.config']));
  assert.equal(config.printer_model, 'Bambu Lab P2S');
  assert.equal(config.wall_loops, '4');
  assert.match(strFromU8(data['Metadata/model_settings.config']), /key="locked" value="true"/);
  await button('three');
  await button('isoView');
  await shot('view');
  await button('front');
  await loc('#n-wall').fill('2.8');
  await loc('#n-wall').press('Enter');
  await loc('#n-wall').blur();
  const next = await project();
  assert.equal(next.done.length, 1);
  await page.goto(pathToFileURL(dir + 'Plan.html').href);
  assert.equal(await loc('input:checked').count(), 2);
  await loc('input').nth(2).check();
  await page.reload();
  assert.equal(await loc('input:checked').count(), 3);
  await page.goto(pathToFileURL(dir + 'Blank.html').href);
  assert.equal(await loc('input:checked').count(), 0);
  if (!isFF)
    await page.pdf({
      path: dir + 'Plan.pdf',
      format: 'A4',
      margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' },
    });
  assert.deepEqual(errors, []);
  console.log('Printer, bed limit, export, wall, print progress, reload, invalidation and plan passed.');
} catch (e) {
  console.error(errors, e);
  await shot('error');
  throw e;
} finally {
  await browser.close();
}
