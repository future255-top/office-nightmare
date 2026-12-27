import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  const c=await browser.newContext({viewport:{width:1280,height:720}});
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
  const btn=name=>p.getByRole('button',{name,exact:true});
  await btn('Nový profil').click();await btn('Excel Hydra').click();
  const arena=p.locator('.arena'),before=await arena.boundingBox();
  const card=id=>p.locator('[data-card-id="'+id+'"]');
  const target=id=>p.locator('[data-entity="'+id+'"]');
  const settled=()=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
  // Record actual DOM phases and values while the browser is running.
  await p.evaluate(()=>{
    const a=document.querySelector('.arena'),read=()=>({
      motion:a.dataset.motion,source:a.dataset.motionSource,targets:a.dataset.motionTargets,
      hp:document.querySelector('#boss-health').textContent,hand:document.querySelectorAll('[data-card-id]').length,
      energy:document.querySelector('#energy').textContent,skip:!document.querySelector('#skip-motion').hidden,
      disabled:[...document.querySelectorAll('[data-card-id]')].every(e=>e.disabled)
    });
    globalThis.motionTrace=[];
    const observer=new MutationObserver(records=>{if(records.some(r=>r.attributeName==='data-motion'))globalThis.motionTrace.push(read());});
    observer.observe(a,{attributes:true,attributeFilter:['data-motion']});
  });
  await card('aegis-validacia').click();await target('ember').click();await settled();
  assert.match(await target('ember').innerText(),/štít 8/);
  assert.doesNotMatch(await target('aegis').innerText(),/štít/);
  await card('chrono-rez').click();await target('excel-hydra').click();await settled();
  assert.equal(await p.locator('#boss-health').innerText(),'71 / 80');
  await p.locator('#end-turn').click();await settled();
  assert.equal(await p.locator('#turn').innerText(),'ŤAH 2');
  const trace=await p.evaluate(()=>globalThis.motionTrace.filter(x=>x.motion));
  const names=trace.map(x=>x.motion);
  for(const name of ['cast','shield','hit','discard','boss','draw'])assert.ok(names.includes(name),name);
  const support=trace.find(x=>x.motion==='cast'&&x.source==='aegis');
  assert.equal(support.targets,'ember');assert.equal(support.energy,'4/4');
  const attack=trace.find(x=>x.motion==='cast'&&x.source==='chronos');assert.equal(attack.hp,'80 / 80');
  const discard=trace.find(x=>x.motion==='discard');assert.ok(discard.hand>0);
  const boss=trace.find(x=>x.motion==='boss');assert.equal(boss.hand,0);
  const draw=trace.find(x=>x.motion==='draw');assert.ok(draw.hand>0);
  assert.ok(trace.every(x=>x.skip&&x.disabled));
  const after=await arena.boundingBox();assert.ok(Math.abs(before.height-after.height)<1&&Math.abs(before.width-after.width)<1);
  // Start another boss action then explicitly skip; already committed outcome remains.
  await p.locator('#end-turn').click();
  await p.locator('#skip-motion').waitFor({state:'visible'});
  await p.locator('#skip-motion').click();
  await settled();assert.equal(await p.locator('#turn').innerText(),'ŤAH 3');
  assert.equal(await p.locator('#energy').innerText(),'4/4');assert.ok(await p.locator('#skip-motion').isHidden());
  assert.equal(await arena.getAttribute('data-motion'),null);assert.deepEqual(errors,[]);
  console.log('PASS actual three/DOM motion sequencing, support target, HUD sync, fixed viewport, skip',names.join(','));
  await c.close();
  // Reduced motion still settles the exact same state, without motion phases.
  const reduced=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
  const page=await reduced.newPage();await page.goto(url);
  await page.getByRole('button',{name:'Nový profil',exact:true}).tap();await page.getByRole('button',{name:'Excel Hydra',exact:true}).tap();
  await page.locator('[data-card-id="chrono-rez"]').tap();await page.locator('#boss-target').tap();
  await page.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#boss-health').textContent==='71 / 80');
  assert.equal(await page.locator('.arena').getAttribute('data-motion'),null);assert.equal(await page.locator('#energy').innerText(),'3/4');
  console.log('PASS simulated touch reduced motion settles authoritative attack');
  await reduced.close();
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
