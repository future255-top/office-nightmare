import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const [width,height,touch] of [[1280,720,false],[844,390,true],[390,844,true]]){
    const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('office-nightmare-profile-v3','{"coins":77}'));
    await p.goto(url);
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
    await p.getByRole('button',{name:'Nový profil',exact:true}).click();
    await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
    await p.waitForFunction(()=>document.querySelectorAll('[data-card-id]').length===5);
    const arena=p.locator('.arena'),before=await arena.boundingBox();
    assert.equal(await p.locator('#energy').innerText(),'4/4');
    const card=id=>p.locator('[data-card-id="'+id+'"]');
    assert.match(await card('chrono-rez').innerText(),/Absolútna hodnota/);
    await card('aegis-validacia').click();
    assert.equal(await card('aegis-validacia').getAttribute('data-selected'),'true');
    assert.equal(await p.locator('.hero-target.targetable').count(),3);
    assert.equal(await p.locator('#boss-target.targetable').count(),0);
    assert.equal(await p.locator('#energy').innerText(),'4/4');
    assert.equal(await p.locator('#hint').innerText(),'Vyber hrdinu');
    if(width===1280&&process.env.SCREENSHOT_PATH)await p.screenshot({path:process.env.SCREENSHOT_PATH});
    async function hit(id){
      const el=p.locator('[data-entity="'+id+'"]');
      await p.waitForFunction(id=>!!document.querySelector('[data-entity="'+id+'"]')?.dataset.hitX,id);
      const xy=await el.evaluate(e=>({x:Number(e.dataset.hitX),y:Number(e.dataset.hitY)}));
      const underneath=await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,xy);
      assert.equal(underneath,'battle-scene','projected entity must be clickable in canvas');
      if(touch)await p.touchscreen.tap(xy.x,xy.y);else await p.mouse.click(xy.x,xy.y);
    }
    await hit('ember');
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='3/4');
    assert.match(await p.locator('[data-entity="ember"]').innerText(),/štít 8/);
    assert.equal(await p.locator('[data-selected="true"]').count(),0);
    await card('chrono-rez').click();
    assert.equal(await p.locator('.hero-target.targetable').count(),0);
    assert.equal(await p.locator('#boss-target.targetable').count(),1);
    await hit('excel-hydra');
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='2/4');
    assert.equal(await p.locator('#boss-health').innerText(),'71 / 80');
    await card('chrono-prepocet').click();
    assert.equal(await p.locator('[data-selected="true"]').count(),1);
    await p.keyboard.press('Escape');
    assert.equal(await p.locator('[data-selected="true"]').count(),0);
    // Accessible entity button also plays the selected attack.
    await card('chrono-prepocet').click();
    if(touch)await p.locator('#boss-target').tap();
    else {await p.locator('#boss-target').focus();await p.keyboard.press('Enter');}
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='0/4');
    assert.equal(await p.locator('#boss-health').innerText(),'57 / 80');
    await p.locator('#end-turn').click();
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#turn').textContent==='ŤAH 2');
    assert.equal(await p.locator('#energy').innerText(),'4/4');
    const after=await arena.boundingBox();
    assert.ok(Math.abs(after.height-before.height)<1&&Math.abs(after.width-before.width)<1,'arena may not shrink as cards change');
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),true);
    assert.equal(await p.evaluate(()=>localStorage.getItem('office-nightmare-profile-v3')),'{"coins":77}');
    assert.deepEqual(errors,[]);
    console.log('PASS actual battle clicks/raycast/targeting',width+'x'+height,touch?'touch':'mouse');
    await c.close();
  }
  // With WebGL disabled, accessible hero/boss controls remain functional.
  const c=await browser.newContext({viewport:{width:844,height:390}});
  const p=await c.newPage();
  await p.addInitScript(()=>{const original=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t==='webgl'||t==='webgl2'||t==='experimental-webgl'?null:original.call(this,t,...a);};});
  await p.goto(url);await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='fallback');
  await p.getByRole('button',{name:'Nový profil',exact:true}).click();
  await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await p.locator('[data-card-id="aegis-validacia"]').click();
  await p.locator('[data-entity="ember"]').click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#energy').textContent==='3/4');
  assert.match(await p.locator('[data-entity="ember"]').innerText(),/štít 8/);
  console.log('PASS no WebGL fallback remains playable via accessible targets');
  await c.close();
  // Losing WebGL mid-fight should preserve state and keyboard/touch fallback.
  const lost=await browser.newContext({viewport:{width:844,height:390}});
  const page=await lost.newPage();
  await page.goto(url);await page.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
  await page.getByRole('button',{name:'Nový profil',exact:true}).click();
  await page.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await page.locator('[data-card-id="chrono-rez"]').click();
  const triggered=await page.locator('#battle-scene').evaluate(c=>{const e=c.getContext('webgl2')?.getExtension('WEBGL_lose_context');if(!e)return false;e.loseContext();return true;});
  assert.equal(triggered,true);
  await page.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='fallback');
  await page.locator('#boss-target').click();
  await page.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#boss-health').textContent==='71 / 80');
  assert.equal(await page.locator('#energy').innerText(),'3/4');
  console.log('PASS context loss mid-battle preserves selection and fallback controls');
  await lost.close();
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
