import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createBattle,playCard,endTurn} from '../src/game/battle.js';

const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
const config={team:['aegis','chronos','ember'],bossId:'excel-hydra',seed:99};
const folder=process.env.HYDRA_SCREENSHOTS;
try{
 for(const [width,height,touch] of [[1280,720,false],[844,390,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,serviceWorkers:'block'});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);await p.getByRole('button',{name:'Nový profil',exact:true}).click();await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  const arena=p.locator('.arena');
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
  assert.equal(await arena.getAttribute('data-boss-layer'),'layered');
  assert.equal(await arena.getAttribute('data-boss-pose'),'idle');
  if(folder)await p.screenshot({path:folder+'/hydra-idle-'+width+'.png'});
  let s=createBattle(config);
  const settled=()=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
  const pose=pose=>p.waitForFunction(v=>document.querySelector('.arena').dataset.bossPose===v,pose);
  const energy=()=>p.locator('#energy').innerText();
  const check=async()=>{
    assert.match(await p.locator('#boss-health').innerText(),new RegExp('^'+s.boss.hp+' / '+s.boss.maxHp));
    assert.equal(await energy(),s.energy+'/4');
    for(const hero of s.heroes)assert.match(await p.locator('[data-entity="'+hero.id+'"]').innerText(),new RegExp(hero.hp+' / '+hero.maxHp));
    assert.equal(await arena.getAttribute('data-boss-layer'),'layered');
    assert.equal(await arena.getAttribute('data-boss-pose'),'idle');
  };
  await p.locator('[data-card-id="chrono-rez"]').click();
  const xy=await p.locator('#boss-target').evaluate(el=>({x:Number(el.dataset.hitX),y:Number(el.dataset.hitY)}));
  assert.equal(await p.evaluate(({x,y})=>document.elementFromPoint(x,y)?.id,xy),'battle-scene');
  if(touch)await p.touchscreen.tap(xy.x,xy.y);else await p.mouse.click(xy.x,xy.y);
  await pose('hit');
  if(folder)await p.screenshot({path:folder+'/hydra-hit-'+width+'.png'});
  s=playCard(s,'chrono-rez').state;await settled();await check();
  // Real single-target, AoE, fortify turn intents; exact engine state after each.
  for(const [i,want] of [[1,'attack'],[2,'attack'],[3,'guard']]){
    assert.equal(s.turn,i);const next=endTurn(s);
    assert.equal(next.ok,true);
    await p.locator('#end-turn').click();await pose(want);
    if(folder){await p.waitForTimeout(want==='attack'?480:220);await p.screenshot({path:folder+'/hydra-turn-'+i+'-'+width+'.png'});}
    if(touch&&i===2)await p.locator('#skip-motion').click();
    s=next.state;await settled();await check();
    if(i===3)assert.match(await p.locator('#boss-health').innerText(),/štít 11/);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS Hydra '+width+'x'+height+' real hit, 3 intents, target projection, exact HP/energy, '+(touch?'skip':'normal completion'));
  await context.close();
 }
 // If the clean plate or idle sprite fails, never stack a boss on the baked image.
 for(const pattern of ['**/arena-hydra-clean-*.webp','**/hydra-idle-*.webp']){
  const c=await browser.newContext({viewport:{width:844,height:390},serviceWorkers:'block',reducedMotion:'reduce'});
  const p=await c.newPage();await p.route(pattern,r=>r.abort());
  await p.goto(url);await p.getByRole('button',{name:'Nový profil',exact:true}).click();await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='partial'&&document.querySelector('.arena').dataset.bossLayer==='baked');
  assert.equal(await p.locator('.arena').getAttribute('data-boss-pose'),'baked');
  await p.locator('[data-card-id="chrono-rez"]').click();await p.locator('#boss-target').click();
  await p.waitForFunction(()=>document.querySelector('#boss-health').textContent==='71 / 80'&&document.querySelector('.arena').dataset.busy==='false');
  await c.close();
  console.log('PASS safe baked fallback for '+pattern);
 }
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r));}
