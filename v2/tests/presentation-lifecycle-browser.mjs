import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createBattle,playCard,endTurn} from '../src/game/battle.js';
import {CARD_BY_ID} from '../src/game/catalog.js';
import {PROFILE_KEY} from '../src/game/profile-storage.js';
import {pick} from './strategy.mjs';

const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  async function setup({touch=false}={}){
    const c=await browser.newContext({viewport:touch?{width:844,height:390}:{width:1280,height:720},hasTouch:touch,isMobile:touch});
    const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(()=>localStorage.setItem('office-nightmare-profile-v3','{"coins":77}'));
    const press=loc=>touch?loc.tap():loc.click(),btn=name=>p.getByRole('button',{name,exact:true});
    const card=id=>p.locator('[data-card-id="'+id+'"]'),target=id=>p.locator('[data-entity="'+id+'"]');
    const settled=()=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
    const motion=kind=>p.waitForFunction(kind=>document.querySelector('.arena').dataset.motion===kind,kind,{polling:15});
    const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),PROFILE_KEY);
    await p.goto(url);await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
    await press(btn('Nový profil'));await press(btn('Excel Hydra'));await settled();
    return {c,p,press,btn,card,target,settled,motion,read,errors};
  }
  // 1. WebGL lost during a real, in-flight cast, not merely while selecting.
  {
    const {c,p,press,card,target,settled,errors}=await setup();
    await p.evaluate(()=>{
      const a=document.querySelector('.arena');
      const observer=new MutationObserver(()=>{
        if(a.dataset.motion!=='cast')return;
        observer.disconnect();
        const ext=document.querySelector('#battle-scene').getContext('webgl2').getExtension('WEBGL_lose_context');
        globalThis.lossTriggered=!!ext;ext?.loseContext();
      });observer.observe(a,{attributes:true,attributeFilter:['data-motion']});
    });
    await press(card('chrono-rez'));await press(target('excel-hydra'));
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='fallback');
    await settled();assert.equal(await p.evaluate(()=>globalThis.lossTriggered),true);
    assert.equal(await p.locator('#boss-health').innerText(),'71 / 80');assert.equal(await p.locator('#energy').innerText(),'3/4');
    assert.equal(await p.locator('.arena').getAttribute('data-motion'),null);
    assert.equal(await p.locator('[data-hit-x]').count(),0);
    await press(card('aegis-validacia'));await press(target('ember'));await settled();
    assert.match(await target('ember').innerText(),/štít 8/);
    await press(p.locator('#end-turn'));await settled();assert.equal(await p.locator('#turn').innerText(),'ŤAH 2');
    assert.deepEqual(errors,[]);await c.close();console.log('PASS WebGL loss during cast, coordinates cleared, continued fallback');
  }
  // 2. WAAPI injected hang; true controller timeout then another animation.
  {
    const {c,p,press,settled,motion,errors}=await setup();
    await p.evaluate(()=>{
      const real=Element.prototype.animate;globalThis.hungStarted=false;globalThis.hungCancels=0;
      Element.prototype.animate=function(...args){
        if(!globalThis.hungStarted&&this.matches('[data-card-id]')){
          globalThis.hungStarted=true;let release;
          const finished=new Promise(r=>release=r);globalThis.releaseHung=release;
          return {finished,cancel(){globalThis.hungCancels++;}}; // deliberately broken cancel
        }
        return real.apply(this,args);
      };
    });
    const start=Date.now();await press(p.locator('#end-turn'));
    await p.waitForFunction(()=>globalThis.hungStarted&&document.querySelector('.arena').dataset.busy==='true');
    await settled();const delay=Date.now()-start;
    assert.ok(delay>=2000&&delay<15000,'timeout ms '+delay);
    assert.equal(await p.evaluate(()=>globalThis.hungCancels),1);assert.equal(await p.locator('.arena').getAttribute('data-motion'),null);
    assert.equal(await p.locator('#turn').innerText(),'ŤAH 2');assert.equal(await p.locator('#energy').innerText(),'4/4');
    await press(p.locator('#end-turn'));await motion('boss');
    await p.evaluate(()=>globalThis.releaseHung());
    assert.equal(await p.locator('.arena').getAttribute('data-motion'),'boss');
    await settled();assert.equal(await p.locator('#turn').innerText(),'ŤAH 3');assert.deepEqual(errors,[]);
    await c.close();console.log('PASS real controller timeout with hung WAAPI, late completion isolated',delay+'ms');
  }
  // 3. OS preference changes mid-motion, then synthetic BFCache lifecycle event.
  {
    const {c,p,press,card,target,settled,motion,errors}=await setup({touch:true});
    await press(card('chrono-rez'));await press(target('excel-hydra'));await motion('cast');
    await p.emulateMedia({reducedMotion:'reduce'});await settled();
    assert.equal(await p.locator('#boss-health').innerText(),'71 / 80');assert.equal(await p.locator('.arena').getAttribute('data-motion'),null);
    await p.emulateMedia({reducedMotion:'no-preference'});
    await press(card('chrono-prepocet'));await press(target('excel-hydra'));await motion('cast');
    await p.evaluate(()=>{window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}));window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true}));});
    await settled();assert.equal(await p.locator('#boss-health').innerText(),'57 / 80');assert.equal(await p.locator('#energy').innerText(),'1/4');
    assert.equal(await p.locator('.arena').getAttribute('data-motion'),null);assert.deepEqual(errors,[]);
    await c.close();console.log('PASS live reduced-motion change and synthetic persisted pagehide/pageshow');
  }
  // 4-5. Real campaign inputs; terminal result already persists while visual
  // sequence is active. Skip or reload at that moment must not duplicate reward.
  for(const mode of ['skip','reload']){
    const {c,p,press,card,target,settled,btn,read,errors}=await setup({touch:mode==='reload'});
    let profile=await read(),s=createBattle({team:profile.team,bossId:'excel-hydra',seed:profile.activeBattle.seed});
    const id=profile.campaignId;let terminalObserved=false;
    for(let i=0;i<120&&s.phase==='player';i++){
      const choice=pick(s);let result;
      if(choice){
        const def=CARD_BY_ID[choice.id];result=playCard(s,choice.id,choice.targetId);
        const t=def.target==='boss'?s.boss.id:def.target==='ally'?choice.targetId:def.target==='team'?s.heroes.find(h=>h.hp>0).id:def.heroId;
        await press(card(choice.id));await press(target(t));
      }else{result=endTurn(s);await press(p.locator('#end-turn'));}
      assert.ok(result.ok);s=result.state;
      if(s.phase==='victory'){
        await p.waitForFunction(key=>{const a=document.querySelector('.arena'),stored=JSON.parse(localStorage.getItem(key));return a.dataset.busy==='true'&&stored.completed.includes(1)&&stored.rewards.length===0;},PROFILE_KEY,{polling:10});
        terminalObserved=true;
        const saved=await read();assert.equal(saved.activeBattle,null);assert.deepEqual(saved.completed,[1]);
        if(mode==='skip')await p.keyboard.press('Escape');else await p.reload();
        await p.locator('.reward-card').first().waitFor();
        await p.locator('.reward-filter').selectOption('ember');await press(p.locator('.reward-card[data-card-id=ember-makro]'));await press(p.locator('.reward-confirm'));await btn('Deadline Keeper').waitFor();assert.ok(await btn('Deadline Keeper').isEnabled());
        await p.reload();await btn('Deadline Keeper').waitFor();
        profile=await read();assert.equal(profile.campaignId,id);assert.deepEqual(profile.completed,[1]);assert.equal(profile.rewards.length,1);
        assert.equal(await p.evaluate(()=>localStorage.getItem('office-nightmare-profile-v3')),'{"coins":77}');
        break;
      }
      // Intentionally skip nonterminal animation, via the real keyboard control.
      await p.keyboard.press('Escape');await settled();
      assert.equal(await p.locator('#boss-health').innerText(),s.boss.hp+' / '+s.boss.maxHp+(s.boss.shield?' · štít '+s.boss.shield:''));
    }
    assert.equal(s.phase,'victory');assert.equal(terminalObserved,true);assert.deepEqual(errors,[]);
    await c.close();console.log('PASS terminal '+mode+' while victory already persisted, single reward and legacy isolation');
  }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
