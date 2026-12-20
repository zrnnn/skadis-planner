import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM || '/usr/bin/chromium' });
const page = await browser.newPage({ viewport: { width: 1366, height: 840 } });
const errors = [];
page.on('pageerror', (e) => {
  errors.push(e.message);
  console.error(e.message);
});
page.on('requestfailed', (r) => console.error('Request failed', r.url().slice(0, 120), r.failure()));
page.on('console', (m) => {
  if (m.type() === 'error') console.error(m.text().slice(0, 350));
});
const button = (a) => page.locator('[data-act="' + a + '"]').first();
const folder = 'work/release';
await fs.mkdir(folder, { recursive: true });
try {
  await page.goto(process.env.PLANNER_URL || 'https://zrnnn.github.io/skadis-planner/', {
    timeout: 60000,
  });
  await page.waitForSelector('#model', { timeout: 10000 });
  await button('mounting').hover();
  await page.locator('#controlHint').waitFor({ state: 'visible', timeout: 2000 });
  await page.screenshot({ path: folder + '/page.png' });
  await button('help').click();
  assert.equal(await page.locator('.faq summary').count(), 8);
  await page.locator('.faq summary').last().click();
  await page.screenshot({ path: folder + '/faq.png' });
  await button('close').click();
  const save = async (a, n) => {
    const [download] = await Promise.all([
      page.waitForEvent('download', { timeout: 90000 }),
      button(a).click(),
    ]);
    await download.saveAs(folder + '/' + n);
    return fs.readFile(folder + '/' + n);
  };
  await button('export').click();
  const files = unzipSync(await save('bambu', 'Public.3mf'));
  assert(strFromU8(files['3D/3dmodel.model']).includes('CC BY-NC 4.0'));
  console.log('FAQ, tooltip, attribution and Bambu download OK');
  await page.locator('#n-wall').fill('2.8');
  await page.locator('#n-wall').blur();
  await button('export').click();
  const step = await save('step', 'Custom.step');
  assert(step.toString().startsWith('ISO-10303-21'));
  assert.deepEqual(errors, []);
  console.log('Custom CAD/STEP OK', step.length);
} finally {
  await page.screenshot({ path: folder + '/end.png' });
  await browser.close();
}
