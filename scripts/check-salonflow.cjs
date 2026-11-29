const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const assert = require('node:assert/strict');
const base = process.env.PREVIEW_URL || 'http://127.0.0.1:5182';
(async () => {
  const browser = await chromium.launch({headless:true, executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined});
  const page = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[]; page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base + '/salonflow',{waitUntil:'domcontentloaded'});
  await page.getByRole('heading',{name:'Beautiful service.',exact:false}).count();
  await page.screenshot({path:'salonflow-desktop.png'});
  const nav=page.getByRole('navigation',{name:'SalonFlow demo pages'});
  const sizes=[];
  for(const name of ['Dashboard','Appointments','Customers','Staff','Services','Point of sale','Inventory','Purchasing','Finance','Reports']) {
    await nav.getByRole('button',{name,exact:true}).click();
    await page.getByLabel(`${name} sample content`,{exact:true}).waitFor();
    sizes.push(await page.locator('[class*="workspace_"]').first().evaluate(e=>Math.round(e.getBoundingClientRect().height)));
  }
  assert.equal(new Set(sizes).size,1);
  await nav.getByRole('button',{name:'Point of sale',exact:true}).click();
  await page.getByRole('button',{name:/Signature haircut/}).click();
  await page.getByLabel('Discount (LKR)').fill('-100');
  assert.match(await page.getByLabel('Point of sale sample content').innerText(),/4,500/);
  await page.getByRole('button',{name:'Complete demo sale'}).click();
  await page.getByText('Sample sale completed.',{exact:false}).waitFor();
  await nav.getByRole('button',{name:'Finance',exact:true}).click();
  assert.match(await page.getByLabel('Finance sample content').innerText(),/4,500/);
  const href=await page.getByRole('link',{name:'Try SalonFlow',exact:true}).first().getAttribute('href');
  assert.ok(href.startsWith('https://wa.me/94707312180'));
  await page.setViewportSize({width:390,height:844});
  await page.goto(base + '/salonflow',{waitUntil:'domcontentloaded'});
  await page.screenshot({path:'salonflow-mobile.png'});
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await page.goto(base + '/service',{waitUntil:'domcontentloaded'});
  assert.equal(await page.locator('#webpoint-systems a[href="/mint-pos"]').count(),2);
  assert.equal(await page.locator('#webpoint-systems a[href="/salonflow"]').count(),2);
  await page.locator('#webpoint-systems').screenshot({path:'featured-systems-mobile.png'});
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({screens:10,fixedFrame:sizes[0],mobileOverflow:false,whatsapp:href,errors}));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});




