const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:5182';
(async()=>{
  fs.mkdirSync('tmp/product-qa',{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  for(const route of ['mint-pos','salonflow']) {
    await page.goto(`${base}/${route}`,{waitUntil:'domcontentloaded'});
    await page.locator('#system-document').waitFor();
    const card=page.locator('#system-document');
    const view=card.getByRole('link',{name:'View document',exact:true});
    const url=await view.getAttribute('href');
    assert.equal(await view.getAttribute('target'),'_blank');
    const response=await page.request.get(base+url);
    assert.ok(response.ok());
    assert.match(response.headers()['content-type'],/application\/pdf/);
    assert.equal((await response.body()).subarray(0,5).toString(),'%PDF-');
    const [download]=await Promise.all([page.waitForEvent('download'),card.getByRole('link',{name:'Download PDF',exact:true}).click()]);
    assert.match(download.suggestedFilename(),/System-Document\.pdf$/);
    assert.equal(await download.failure(),null);
    for(const width of [1440,390]) {
      await page.setViewportSize({width,height:1000});
      await page.evaluate(()=>scrollTo(0,0));
      await page.screenshot({path:`tmp/product-qa/${route}-${width}-hero.png`});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),`${route} ${width}: page overflow`);
      const caption=page.locator('[class*="caption_"]').first();
      await caption.screenshot({path:`tmp/product-qa/${route}-${width}-caption.png`});
      const bounds=await caption.evaluate(e=>{const a=e.querySelector('span').getBoundingClientRect(),b=e.querySelector('button').getBoundingClientRect();return {overlap:Math.min(a.right,b.right)>Math.max(a.left,b.left)&&Math.min(a.bottom,b.bottom)>Math.max(a.top,b.top),font:getComputedStyle(e).fontSize}});
      assert.equal(bounds.overlap,false,`${route} ${width}: caption overlap`);
      assert.equal(bounds.font,'14px');
      await card.screenshot({path:`tmp/product-qa/${route}-${width}-document.png`});
      await page.locator('#packages').screenshot({path:`tmp/product-qa/${route}-${width}-packages.png`});
      const thinText=await page.locator('main').evaluate(root=>[...root.querySelectorAll('p,small,a,span')].filter(e=>e.children.length===0&&e.textContent.trim()&&e.getBoundingClientRect().width&&parseFloat(getComputedStyle(e).fontSize)<12).map(e=>({text:e.textContent.trim().slice(0,70),size:getComputedStyle(e).fontSize})));
      assert.deepEqual(thinText,[],`${route} ${width}: text below 12px`);
      console.log(JSON.stringify({route,width,caption:bounds,smallText:thinText}));
    }
  }
  assert.deepEqual(errors,[]);
  console.log('Both PDF views/downloads, caption layouts and mobile widths passed; no browser errors.');
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
