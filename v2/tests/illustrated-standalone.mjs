import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const file=process.argv[2]??resolve(import.meta.dirname,'../dist-standalone/Office_Nightmares_Illustrated.html');
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
try{
 for(const blocked of [false,true]){
  const c=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,offline:true});
  const p=await c.newPage();const errors=[];const network=[];
  p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(/^https?:/.test(r.url()))network.push(r.url())});
  if(blocked)await p.addInitScript(()=>{Object.defineProperty(window,'localStorage',{get(){throw new DOMException('Denied','SecurityError')}})});
  await p.goto(pathToFileURL(file).href);
  await p.waitForFunction(()=>document.querySelector('.arena')?.dataset.artReady==='true');
  await p.locator('[data-menu=new]').tap();await p.getByRole('button',{name:'Potvrdiť zostavu',exact:true}).tap();await p.getByRole('button',{name:'Začať súboj',exact:true}).tap();
  const card=p.locator('[data-card-id="chrono-rez"]');await card.tap();
  const xy=await p.locator('#boss-target').evaluate(el=>({x:Number(el.dataset.hitX),y:Number(el.dataset.hitY)}));
  await p.touchscreen.tap(xy.x,xy.y);
  await p.waitForFunction(()=>document.querySelector('#boss-health').textContent==='71 / 80'&&document.querySelector('.arena').dataset.busy==='false');
  assert.equal(await p.locator('#energy').innerText(),'3/4');assert.deepEqual(errors,[]);assert.deepEqual(network,[]);
  assert.equal(await p.locator('html').getAttribute('data-preview-storage'),blocked?'temporary':null);
  await p.getByRole('button',{name:'Pauza',exact:true}).tap();assert.equal(await p.locator('#pause-dialog').isVisible(),true);await p.getByRole('button',{name:'Pokračovať',exact:true}).tap();
  assert.equal(await p.locator('#pause-dialog').isVisible(),false);
  // File/content viewers can reject fullscreen; the offline battle must stay playable.
  await p.evaluate(()=>{Object.defineProperty(document.documentElement,'requestFullscreen',{value:()=>Promise.reject(new Error('unsupported'))});});
  await p.getByRole('button',{name:'Celá obrazovka',exact:true}).tap();
  assert.equal(await p.locator('#hint').innerText(),'Celá obrazovka nie je dostupná.');
  assert.equal(await p.locator('#energy').innerText(),'3/4');
  assert.deepEqual(errors,[]);

  console.log('PASS offline self-contained HTML',blocked?'blocked persistent storage (temporary fallback)':'normal local storage');
  await c.close();
 }
}finally{await browser.close()}
