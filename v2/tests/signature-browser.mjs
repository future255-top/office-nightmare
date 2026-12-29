import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createProfile} from '../src/game/campaign.js';
import {PROFILE_KEY} from '../src/game/profile-storage.js';
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
try{
 for(const alternate of [false,true]){
  // Elixir joins only after her rescue and the first victory. Seed the mobile
  // context once so the later reset still exercises a genuine fresh profile.
  const rescued={...createProfile('mobile-rescue'),rescue:'Elixir',completed:[1],
    nextBattleId:2,revision:4,rewards:[{level:1,kind:'upgrade',cardId:'chrono-rez'}]};
  const storageState=alternate?{cookies:[],origins:[{origin:new URL(url).origin,
    localStorage:[{name:PROFILE_KEY,value:JSON.stringify(rescued)}]}]}:undefined;
  const context=await browser.newContext({viewport:{width:alternate?844:1280,height:alternate?390:720},hasTouch:alternate,isMobile:alternate,storageState});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  if(!alternate)await p.getByRole('button',{name:'Nový profil',exact:true}).click();
  if(alternate){await p.locator('.qa-roster input[value="chronos"]').uncheck();await p.locator('.qa-roster input[value="elixir"]').check();}
  await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
  async function cast(id,hero,target,energy){
   await p.locator('[data-card-id="'+id+'"]').click();const start=Date.now();await p.locator('[data-entity="'+target+'"]').click();
   for(const phase of ['charge','signature','release']){
    await p.waitForFunction(({hero,phase})=>{const a=document.querySelector('.arena');return a.dataset.ultimatePhase===phase&&JSON.parse(a.dataset.heroPoses)[hero]===phase;},{hero,phase});
    if(process.env.SIGNATURE_SCREENSHOTS){await p.waitForTimeout(330);await p.screenshot({path:process.env.SIGNATURE_SCREENSHOTS+'/ultimate-'+hero+'-'+phase+'.png'});}
   }
   assert.ok(Date.now()-start>=2100,'release should follow prolonged charge and signature');
   await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
   assert.equal(await p.locator('#energy').innerText(),energy+'/4');
   assert.ok(await p.locator('[data-card-id="'+id+'"]').count()===0);
   assert.ok(!['charge','signature','release'].includes(await p.locator('.arena').evaluate((el,hero)=>JSON.parse(el.dataset.heroPoses)[hero],hero)));
   assert.equal(await p.locator('.arena').getAttribute('data-ultimate-phase'),null);
   assert.ok(Date.now()-start>=3000,'cast should not complete early');
  }
  if(alternate){
   await cast('elixir-hodnoty','elixir','elixir',2);
  }else{
   await cast('ember-pretazenie','ember','excel-hydra',2);
   await cast('chrono-prepocet','chronos','excel-hydra',0);
   await p.locator('#end-turn').click();await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#turn').textContent==='ŤAH 2');
   await cast('aegis-zaloha','aegis','aegis',2);
   for(const id of ['aegis','chronos','ember'])assert.match(await p.locator('[data-entity="'+id+'"]').innerText(),/štít 5/);
  }
  // Skip while an actual ultimate is charging, and reconcile exactly once.
  await p.evaluate(()=>localStorage.clear());await p.reload();await p.getByRole('button',{name:'Nový profil',exact:true}).click();
  await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
  await p.locator('[data-card-id="ember-pretazenie"]').click();await p.locator('[data-entity="excel-hydra"]').click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.ultimatePhase==='charge');
  await p.locator('#skip-motion').click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
  assert.equal(await p.locator('#energy').innerText(),'2/4');
  assert.equal(await p.locator('#boss-health').innerText(),'65 / 80');
  assert.equal(await p.locator('.arena').getAttribute('data-ultimate-phase'),null);
  assert.equal(await p.locator('[data-card-id="ember-pretazenie"]').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS actual three-phase ultimate cast and skip',alternate?'Elixir':'Ember, Chronos and Aegis',alternate?'touch':'desktop');
  await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r));}
