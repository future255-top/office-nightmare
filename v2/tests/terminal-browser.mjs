import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createBattle,playCard,endTurn} from '../src/game/battle.js';
import {CARD_BY_ID} from '../src/game/catalog.js';
import {pick} from './strategy.mjs';
const config={team:['aegis','chronos','ember'],bossId:'excel-hydra',seed:99};
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
try{
 for(const [goal,width,height,touch] of [['victory',1280,720,false],['defeat',844,390,true]]){
  const context=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,reducedMotion:'reduce'});
  const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto(url);
  await p.getByRole('button',{name:'Nový profil',exact:true}).click();
  await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
  const arena=p.locator('.arena');
  await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
  let s=createBattle(config),fallenDuringCombat=false,steps=0;
  const settled=()=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
  const readPoses=()=>arena.evaluate(el=>JSON.parse(el.dataset.heroPoses));
  for(;steps<80&&s.phase==='player';steps++){
   const c=goal==='victory'?pick(s):null;
   let next;
   if(c){
    const card=CARD_BY_ID[c.id];await p.locator('[data-card-id="'+c.id+'"]').click();
    const id=card.target==='boss'?'excel-hydra':card.target==='ally'?c.targetId:card.heroId;
    await p.locator('[data-entity="'+id+'"]').click();
    next=playCard(s,c.id,c.targetId);
   }else{await p.locator('#end-turn').click();next=endTurn(s);}
   assert.equal(next.ok,true);
   s=next.state;await settled();
   assert.match(await p.locator('#boss-health').innerText(),new RegExp('^'+s.boss.hp+' / '+s.boss.maxHp));
   const poses=await readPoses();
   for(const hero of s.heroes){
    assert.match(await p.locator('[data-entity="'+hero.id+'"]').innerText(),new RegExp(hero.hp+' / '+hero.maxHp));
    if(hero.hp===0){assert.equal(poses[hero.id],'fallen');if(s.phase==='player')fallenDuringCombat=true;}
    else if(s.phase==='victory')assert.equal(poses[hero.id],'victory');
   }
  }
  assert.equal(s.phase,goal);
  assert.equal(await arena.getAttribute('data-result'),goal);
  assert.equal(await arena.getAttribute('data-boss-layer'),'layered');
  assert.equal(await arena.getAttribute('data-boss-pose'),goal==='victory'?'defeat':'idle');
  assert.equal(await p.locator('#battle-result').innerText(),goal==='victory'?'VÍŤAZSTVO':'PORÁŽKA');
  assert.equal(await p.locator('#end-turn').isDisabled(),true);
  assert.equal(await p.locator('.hero-target.targetable').count(),0);
  assert.equal(await p.locator('#boss-target.targetable').count(),0);
  if(process.env.TERMINAL_SCREENSHOTS)await p.screenshot({path:process.env.TERMINAL_SCREENSHOTS+'/'+goal+'.png'});
  if(goal==='defeat'){
   assert.equal(fallenDuringCombat,true);
   await p.setViewportSize({width:390,height:844});assert.equal(await p.locator('.orientation-gate').isVisible(),true);
   await p.setViewportSize({width:844,height:390});await p.waitForFunction(()=>document.querySelector('.battle-shell').getBoundingClientRect().width>0);
   assert.equal(await arena.getAttribute('data-result'),'defeat');
   await p.getByRole('button',{name:'Zopakovať pôvodný tím',exact:true}).click();
   await p.waitForFunction(()=>document.querySelector('.arena').dataset.result==='');
   assert.equal(await p.locator('#battle-result').isVisible(),false);assert.equal(await p.locator('#energy').innerText(),'4/4');
   assert.deepEqual(Object.values(await readPoses()),['idle','idle','idle']);
   assert.equal(await arena.getAttribute('data-boss-pose'),'idle');
  }else{
   assert.equal(await p.locator('.reward-card').count(),4);
   assert.equal(await p.locator('.reward-confirm').isDisabled(),true);
   await p.locator('.reward-next').click();
   assert.match(await p.locator('.reward-counter').innerText(),/5–8/);
   await p.locator('.reward-prev').click();
   await p.locator('.reward-card').first().click();
   assert.equal(await p.locator('.reward-confirm').isEnabled(),true);
   assert.equal(await p.locator('#battle-result').isVisible(),true);
   await p.locator('.reward-confirm').click();
   assert.equal(await p.locator('#battle-result').isVisible(),false);
   assert.equal(await p.getByRole('button',{name:'Deadline Keeper',exact:true}).isEnabled(),true);
   await p.getByRole('button',{name:'Deadline Keeper',exact:true}).click();
   await p.waitForFunction(()=>document.querySelector('.battle-shell').dataset.boss==='deadline-keeper');
   assert.equal(await arena.getAttribute('data-boss-layer'),'unavailable');
   assert.equal(await arena.getAttribute('data-boss-pose'),'unavailable');
  }
  assert.deepEqual(errors,[]);
  console.log('PASS real',goal,'via',steps,'accepted actions, exact HP, all correct terminal poses, reward/retry and no stale banner');
  await context.close();
 }
}finally{await browser.close();await new Promise(r=>server.httpServer.close(r));}
