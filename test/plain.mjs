const { chromium, firefox } = await import(process.env.PW_MODULE || 'playwright');
import fs from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';
import { unzipSync, strFromU8 } from 'fflate';
const kinds = new Function(await fs.readFile('src/model.js','utf8') + ';return library')();
const dir = process.argv.includes('--firefox') ? 'output/firefox/' : 'output/beta11/';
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
try{
 await page.goto(process.env.PLANNER_URL||pathToFileURL('build/index.html').href);
 await page.waitForSelector('#model');
 assert.equal(await loc('[data-act=design],[data-act=designOne]').count(),0);
 await button('addBoard'); await button('layout'); await button('arr22'); await button('applyLayout');
 await shot('Layout');
 await button('mounting');
 const table=await loc('.railTables').innerText();
 for(const x of ['600','165','565'])assert(table.includes(x),x);
 await shot('Dimensions');
 await loc('#n-railTop').fill('32.5');await button('saveRail');
 const p=await project();
 assert.equal(p.boards[0].rail.top,32.5);
 await page.reload();await page.waitForSelector('#model');
 await button('export');const html=strFromU8(await save('plan','Measured.html'));
 assert(html.includes('32.5'));
 await button('project');await button('completeSet');
 const all=await project('Complete.json');
 assert.equal(all.items.length,kinds.length);
 assert(!JSON.stringify(all).includes('"style"'));
 await button('export');await save('plan','Complete.html');
 await button('export');await save('sample','Fit-Test.3mf');
 await button('export');const f=unzipSync(await save('bambu','SKADIS-'+kinds.length+'.3mf'));
 const settings=strFromU8(f['Metadata/model_settings.config']);
 console.log('Complete set', settings.match(/<model_instance>/g).length,'objects', settings.match(/<plate>/g).length,'plates');
 await button('export');const z=unzipSync(await save('bundle','Print-Kit.zip'));
 assert.equal(Object.keys(z).filter(k=>k.endsWith('.step')).length,kinds.length+3);
 await page.goto(pathToFileURL(dir+'Complete.html').href);
 if(!isFF)await page.pdf({path:dir+'Complete.pdf',format:'A4',margin:{top:'12mm',bottom:'12mm',left:'12mm',right:'12mm'}});
 assert.deepEqual(errors,[]);
 console.log('2x2 rails, gap, calibration, persistence, full project, STEP and plan OK');
} catch(e){await shot('Error');throw e} finally{await browser.close()}
