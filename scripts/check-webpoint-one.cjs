const { chromium }=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const base=process.env.PREVIEW_URL||'http://127.0.0.1:5182';
(async()=>{
  fs.mkdirSync('tmp/one-qa',{recursive:true});
  const browser=await chromium.launch({headless:true,executablePath:process.env.PLAYWRIGHT_EXECUTABLE_PATH||undefined});
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base+'/webpoint-one',{waitUntil:'domcontentloaded'});
  const frame=page.locator('#preview [data-theme]');
  const nav=page.getByRole('navigation',{name:'Webpoint One demo navigation'});
  const content=page.getByLabel('ERP demo content',{exact:true});
  const appCards=frame.locator('[class*="appCard_"]');
  assert.equal(await appCards.count(),12);
  await page.screenshot({path:'tmp/one-qa/desktop-hero.png'});
  await frame.screenshot({path:'tmp/one-qa/desktop-light.png'});
  await page.getByRole('button',{name:'Switch demo to dark mode'}).click();
  assert.equal(await frame.getAttribute('data-theme'),'dark');
  await frame.screenshot({path:'tmp/one-qa/desktop-dark.png'});
  const modules=['Sales and POS','Manufacturing','Inventory','Product Costing','CRM and Loyalty','HR and Payroll','Finance','Purchasing','Delivery and Fleet','Marketing','Reports','Administration'];
  let workspaceCount=0;
  for(const name of modules){
    await nav.getByRole('button',{name,exact:true}).click();
    const options=await content.locator('[class*="moduleGrid_"] button strong').allTextContents();
    for(const item of options){
      await content.getByRole('button',{name:item+' Open '+item.toLowerCase(),exact:true}).click();
      await content.getByRole('heading',{name:item,exact:true}).waitFor();
      assert.equal(await content.locator('tbody tr').count(),3);
      assert.equal(Math.round((await frame.boundingBox()).height),740);
      workspaceCount++;
      await nav.getByRole('button',{name,exact:true}).click();
    }
  }
  await nav.getByRole('button',{name:'Applications',exact:true}).click();
  await page.getByLabel('Find an application',{exact:true}).fill('finance');
  assert.equal(await appCards.count(),1);
  await page.getByLabel('Find an application',{exact:true}).fill('');
  await page.getByRole('button',{name:'Pinned',exact:true}).click();
  assert.equal(await appCards.count(),2);
  await page.getByRole('button',{name:'All applications',exact:false}).first().click();
  for(const [role,count] of [['HR Manager',3],['Cashier',3],['Branch Manager',10],['Accountant',9],['System Administrator',12]]){
    await page.getByLabel('Preview role',{exact:true}).selectOption(role);
    assert.equal(await appCards.count(),count);
  }
  await nav.getByRole('button',{name:'Inventory',exact:true}).click();
  await content.getByRole('button',{name:'Products Open products',exact:true}).click();
  await page.getByLabel('Demo branch',{exact:true}).selectOption('Head Office');
  assert.equal(await content.locator('tbody tr').count(),1);
  await page.getByRole('button',{name:'Add sample',exact:true}).click();
  for(const [label,value] of [['Product','QA sample chair'],['SKU','QA-ONE'],['On hand','9'],['Status','In stock']]) await content.getByLabel(label,{exact:true}).fill(value);
  await content.getByRole('button',{name:'Save sample',exact:true}).click();
  assert.equal(await content.locator('tbody tr').count(),2);
  const [download]=await Promise.all([page.waitForEvent('download'),page.getByRole('button',{name:'Export sample CSV'}).click()]);
  assert.equal(await download.failure(),null);
  await page.getByRole('button',{name:'Reset demo',exact:true}).click();
  await page.getByRole('button',{name:'Reference screens',exact:true}).click();
  const references=page.getByLabel('Reference image',{exact:true});
  assert.equal(await references.locator('option').count(),16);
  await references.selectOption('applications-light-full');
  await content.locator('img').evaluate(image=>image.decode());
  assert.ok(await content.locator('img').evaluate(image=>image.naturalWidth>0));
  await page.getByRole('button',{name:'Try the demo',exact:true}).click();
  for(const width of [1024,390]){
    await page.setViewportSize({width,height:1000});
    await page.evaluate(()=>scrollTo(0,0));
    await page.screenshot({path:`tmp/one-qa/${width}-hero.png`});
    await frame.screenshot({path:`tmp/one-qa/${width}-light.png`});
    await page.getByRole('button',{name:'Switch demo to dark mode'}).click();
    await frame.screenshot({path:`tmp/one-qa/${width}-dark.png`});
    await page.getByRole('button',{name:'Switch demo to light mode'}).click();
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow at '+width);
    assert.equal(Math.round((await frame.boundingBox()).height),width<=760?840:740);
  }
  for(const route of ['/home','/service']){
    await page.goto(base+route,{waitUntil:'domcontentloaded'});
    const links=page.locator('#webpoint-systems a[href="/webpoint-one"]');
    assert.equal(await links.count(),2);
    await links.last().click();
    await page.waitForURL('**/webpoint-one');
  }
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({modules:12,workspaces:workspaceCount,roles:5,themes:2,viewports:[1440,1024,390],fixedFrame:true,sampleSave:true,csvDownload:true,homeAndServicesLinks:true,errors}));
  await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
