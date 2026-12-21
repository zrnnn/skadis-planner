import { chromium } from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import fs from 'node:fs/promises';
const dir='work/fit-layout';
await fs.mkdir(dir,{recursive:true});
const browser=await chromium.launch({executablePath:'/usr/bin/chromium'});
try {
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(5000);
  await page.goto(process.env.PLANNER_URL || pathToFileURL('build/index.html').href);
  const el=s=>page.locator(s);
  for (const [width,height] of [[1440,900],[1280,720],[1024,768],[1366,768]]) {
    await page.setViewportSize({width,height});
    await el('#gridFit').waitFor();
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:dir+'/wall'+width+'.png'});
    await el('#gridFit').click();
    await page.screenshot({path:dir+'/fit'+width+'.png'});
    const overflow=await page.evaluate(()=>[...document.querySelectorAll('header,#left,#right,dialog,.mountChoice,.fitChoice,#gridFit,dialog button')].filter(e=>e.clientWidth && e.scrollWidth>e.clientWidth+2).map(e=>[e.id||e.className||e.tagName,e.scrollWidth-e.clientWidth]));
    console.log(width,overflow,await el('#fitLabel').innerText());
    if (width===1440) await el('dialog[open]').screenshot({path:dir+'/Fit.png'});
    for (const [fit, gap] of [['Loose','6.61'],['Mid','6.51'],['Tight','6.41']]) {
      await el('[data-fit='+fit+']').click();
      assert((await el('#fitLabel').innerText()).includes(gap+' mm locked gap'));
    }
    await el('#rawFit').click();
    assert.equal(await el('#n-boardT').inputValue(),'4.77');
    await el('[data-fit=Tight]').click();
    assert.match(await el('#fitLabel').innerText(),/5.98 mm/);
    await el('[data-act=setGrid]').click();
    assert.equal(await el('#activeFit').innerText(),'Tight');
    await el('header [data-act=export]').click();
    await el('dialog [data-act=settings]').click();
    await el('#woodFit').click();
    await el('[data-act=setGrid]').click();
    assert.equal(await el('#activeFit').innerText(),'Mid');
    assert.deepEqual(overflow,[]);
  }
  await el('[data-act=lockPreview]').click();
  await el('#keyView').waitFor();
  await el('dialog[open]').screenshot({path:dir+'/Lock.png'});
  const [file]=await Promise.all([page.waitForEvent('download',{timeout:60000}),el('dialog [data-act=sample]').click()]);
  await file.saveAs(dir+'/Painted-V5.3mf');
  await el('#gridFit').click();
  await el('#rawFit').click();
  await el('[data-act=setGrid]').click();
  await el('[data-act=lockPreview]').click();
  const [raw]=await Promise.all([page.waitForEvent('download',{timeout:60000}),el('dialog [data-act=sample]').click()]);
  await raw.saveAs(dir+'/Unpainted-V5.3mf');
  assert.deepEqual(errors,[]);
} finally { await browser.close(); }
