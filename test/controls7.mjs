const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const dir = process.argv.includes('--firefox') ? 'output/firefox/' : 'output/beta7/';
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
  await button('export');
  const fit = unzipSync(await save('sample', 'Fit-LMT.3mf'));
  const config = strFromU8(fit['Metadata/model_settings.config']);
  assert.equal(config.match(/<model_instance>/g).length, 4);
  for (const name of ['Loose', 'Mid', 'Tight']) assert(config.includes(name));
  await button('project');
  await button('hookWall');
  const bars = await project('Bars.json');
  assert.equal(bars.items.length, 4);
  await button('three');
  await button('isoView');
  await page.waitForTimeout(3800);
  await shot('bars');
  await button('export');
  await save('bambu', 'Bars.3mf');
  await button('settings');
  for (const [preset, side, back] of [
    ['Loose', 0.4, 0.6],
    ['Mid', 0.3, 0.4],
    ['Tight', 0.2, 0.2],
  ]) {
    await loc('[data-fit="' + preset + '"]').click();
    assert.equal(Number(await loc('#n-sidePlay').inputValue()), side);
    assert.equal(Number(await loc('#n-backPlay').inputValue()), back);
  }
  await shot('fits');
  await button('setGrid');
  await page.reload();
  await loc('#model').waitFor();
  assert.equal((await project()).grid.sidePlay, 0.2);
  await loc('#n-count').fill('1');
  await page.keyboard.press('Tab');
  assert.equal((await project()).items[0].p.count, 1);
  await loc('#n-count').fill('8');
  await page.keyboard.press('Tab');
  assert.equal((await project()).items[0].p.count, 8);
  await button('export');
  const tight = unzipSync(await save('bambu', 'Bars-tight.3mf'));
  assert(strFromU8(tight['Metadata/model_settings.config']).includes('Twist-Lock Tight'));
  await button('settings');
  await loc('[data-fit=Mid]').click();
  await button('setGrid');
  await button('export');
  const kit = unzipSync(await save('bundle', 'Bars.zip'));
  assert(kit['Calibration.3mf']);
  console.log(
    'Fit presets, four-object comparison plate, project reload, hook counts, Bambu and STEP kit passed',
  );
  assert.deepEqual(errors, []);
  console.log('No script errors. UI checks OK.');
} catch (e) {
  console.error(errors, e);
  await shot('error').catch(() => {});
  throw e;
} finally {
  await browser.close();
}
