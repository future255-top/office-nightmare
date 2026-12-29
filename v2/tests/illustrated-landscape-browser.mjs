import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const base='http://127.0.0.1:'+server.httpServer.address().port;
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
try{
 for(const path of ['/', '/battle.html']){
  const c=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(base+path);await p.waitForFunction(()=>document.documentElement.dataset.startup==='ready');
  assert.equal(await p.locator('.orientation-gate').isVisible(),true);assert.equal(await p.locator('.battle-shell').isVisible(),false);
  assert.equal(await p.getByRole('button',{name:'Nový profil',exact:true}).isVisible(),false);
  // Unsupported/rejected fullscreen must still enforce the portrait gate.
  await p.evaluate(()=>Object.defineProperty(document.documentElement,'requestFullscreen',{value:()=>Promise.reject(new Error('unsupported'))}));
  await p.locator('#orientation-fullscreen').tap();
  assert.match(await p.locator('#orientation-note').innerText(),/otoč telefón ručne/);
  await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>getComputedStyle(document.querySelector('.orientation-gate')).display==='none');
  if(path==='/'){
    await p.locator('[data-menu=new]').tap();
    const story=p.frameLocator('.story-frame');
    await story.locator('#skip').tap();
    await story.getByRole('button',{name:'Elixir'}).tap();
    await story.locator('#confirm').tap();
    await story.locator('#skip').tap();
    await story.locator('#replay').tap();
  }else{
    await p.getByRole('button',{name:'Nový profil',exact:true}).tap();
    await p.getByRole('button',{name:'Excel Hydra',exact:true}).tap();
  }
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
  await p.locator('[data-card-id="chrono-rez"]').tap();await p.locator('#boss-target').tap();
  await p.waitForFunction(()=>document.querySelector('#boss-health').textContent==='71 / 80'&&document.querySelector('.arena').dataset.busy==='false');
  await p.locator('#pause-button').tap();assert.equal(await p.locator('#pause-dialog').isVisible(),true);
  await p.setViewportSize({width:390,height:844});await p.waitForFunction(()=>!document.querySelector('#pause-dialog').open);
  assert.equal(await p.locator('.orientation-gate').isVisible(),true);assert.equal(await p.locator('.battle-shell').isVisible(),false);
  await p.setViewportSize({width:844,height:390});
  await p.waitForFunction(()=>document.querySelector('.battle-shell').getBoundingClientRect().width>0);
  assert.equal(await p.locator('#energy').innerText(),'3/4');assert.equal(await p.locator('#boss-health').innerText(),'71 / 80');
  assert.equal(await p.locator('.card-btn').count(),4);assert.deepEqual(errors,[]);
  console.log('PASS', path, 'portrait gate, rejected fullscreen, rotate, play, pause→portrait→landscape, unchanged HP/energy/hand');
  await c.close();
 }
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r));}
