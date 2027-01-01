'use strict';

// Optional browser check for developers with Playwright and Chromium already available.
// Usage: node scripts/test_case_browser.js <html> [screenshot-directory]
const {chromium} = require('playwright');
const {resolve,join} = require('node:path');
const {pathToFileURL} = require('node:url');
const assert = require('node:assert/strict');

async function check(p, screenshots) {
  const el = id => p.locator('#' + id);
  const search = async text => {
    await el('q').fill(text);
    await el('q').press('Enter');
  };
  const screenshot = async file => {
    if (!screenshots) return;
    await p.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    await p.screenshot({path:join(screenshots,file + '.png')});
  };
  await p.locator('main').waitFor({state:'visible'});
  assert.match(await el('n').textContent(),/\d+/);
  await screenshot('desktop');
  await el('withReply').check();
  assert.equal(await el('n').textContent(),'3 篇论文');
  const badges = await p.locator('.hit .tag').allTextContents();
  assert.deepEqual(badges,['撤回或自我修正','保留追问','确认或澄清']);
  await p.locator('.hit').nth(2).click();
  assert.match(await p.locator('.timeline').innerText(),/MedSyn/);
  await p.getByRole('button',{name:/逐轮报告/}).click();
  assert(await p.locator('.evidence').count()>=2);
  await p.getByRole('button',{name:'同篇命中'}).click();
  await p.getByRole('button',{name:'展开这条记录',exact:false}).first().click();
  await el('how').click();
  await p.locator('dialog').waitFor();
  await p.getByRole('button',{name:'关闭'}).click();
  await el('reset').click();
  assert.equal(await el('n').textContent(),'3,310 篇论文');
  await el('next').click();
  assert.match(await el('page').textContent(),/^2 /);
  await el('prev').click();
  await p.locator('[value=withdrawn]').click();
  assert.equal(await el('n').textContent(),'64 篇论文');
  await p.locator('[value=mixed]').click();
  assert.equal(await el('n').textContent(),'37 篇论文');
  await search('训练数据');
  assert.match(await el('detail').innerText(),/公平性/);
  await el('journal').selectOption({label:'Nature Methods'});
  assert(await p.locator('#detail.noresult').isVisible());
  await p.locator('.try').first().click();
  await el('topic').selectOption('V');
  assert.match(await el('detail').innerText(),/验证/);
  await el('reset').click();
  await search('10.1038/s41586-025-10097-9');
  assert.equal(await el('n').textContent(),'1 篇论文');
  await p.getByRole('button',{name:'本篇意见'}).click();
  assert.equal(await p.locator('#detail .evidence').count(),8);
  await p.getByRole('button',{name:'显示更多'}).click();
  assert(await p.locator('#detail .evidence').count()>8);
  await search('<img src=x onerror=alert(1)>');
  assert(await p.locator('#detail.noresult').isVisible());
  assert.equal(await p.locator('img').count(),0);
  await search('要求增加独立外部验证，有类似案例吗');
  await p.getByRole('button',{name:'独立外部验证',exact:true}).click();
  assert.equal(await el('q').inputValue(),'独立外部验证');
  await search('消融实验');
  await p.locator('.trace').filter({hasText:'V2-2.006'}).first().click();
  assert.match(await el('detail').innerText(),/协同作用/);
  await search('MedSyn');
  assert.equal(await p.locator('.hit .tag').first().innerText(),'作者回信');
  await search('外部验证');
  for (const w of [1280,1024,960,800,741,740,360,320,390]) {
    await p.setViewportSize({width:w,height:840});
    assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow at ' + w);
  }
  await p.evaluate(()=>window.scrollTo(0,0));
  assert.equal(await p.locator('header').count(),1);
  assert(await p.evaluate(()=>document.elementFromPoint(80,790).closest('.hit') !== null));
  await screenshot('mobile');
  await p.locator('.hit').first().click();
  assert(await el('detail').isVisible());
  await screenshot('detail');
  await el('back').click();
  assert(await el('list').isVisible());
}

async function main() {
  const [file, dest] = process.argv.slice(2);
  if (!file) throw Error('Expected a local HTML file');
  const browser = await chromium.launch({chromiumSandbox:true,headless:true,
    executablePath:process.env.CHROME_BIN,
    args:['--disable-background-networking','--disable-component-update','--no-first-run']});
  try {
    const context = await browser.newContext({viewport:{width:1360,height:970},offline:true});
    const p = await context.newPage();
    const errors=[], external=[];
    p.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,200));});
    p.on('pageerror',e=>errors.push(e.message));
    p.on('request',r=>{if(!r.url().startsWith('file:')) external.push(r.url().slice(0,70));});
    p.setDefaultTimeout(8000);
    await p.goto(pathToFileURL(resolve(file)).href);
    await check(p,dest);
    assert.deepEqual(errors,[]);
    assert.deepEqual(external,[]);
    console.log('PASS desktop and mobile search, evidence, filters, pagination and offline requests');
  } finally {
    await browser.close();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1;});
