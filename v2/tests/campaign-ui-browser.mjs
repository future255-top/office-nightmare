import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createBattle,playCard,endTurn} from '../src/game/battle.js';
import {CARD_BY_ID} from '../src/game/catalog.js';
import {profileRanks} from '../src/game/campaign.js';
import {PROFILE_KEY} from '../src/game/profile-storage.js';
import {pick} from './strategy.mjs';

const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
const team=['chronos','ember','elixir'];
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const [width,height,touch] of [[1280,720,false],[844,390,true]]){
    const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch});
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.addInitScript(key=>{
      localStorage.setItem('office-nightmare-profile-v3','{"coins":77}');
      const write=Storage.prototype.setItem;
      globalThis.failCampaignWrite=false;
      Storage.prototype.setItem=function(k,v){
        if(k===key&&globalThis.failCampaignWrite)throw new DOMException('Test quota','QuotaExceededError');
        return write.call(this,k,v);
      };
    },PROFILE_KEY);
    const press=async loc=>touch?loc.tap():loc.click();
    const btn=name=>p.getByRole('button',{name,exact:true});
    const check=id=>p.locator('.qa-roster input[value="'+id+'"]');
    const read=()=>p.evaluate(key=>JSON.parse(localStorage.getItem(key)),PROFILE_KEY);
    const card=id=>p.locator('[data-card-id="'+id+'"]');
    const waitBattle=()=>p.waitForFunction(()=>document.querySelector('#qa-controls').hidden&&document.querySelectorAll('[data-card-id]').length>0);
    async function compare(s){
      await p.waitForFunction(({turn,energy,hp,shield,maxHp,hand})=>
        document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#turn').textContent==='ŤAH '+turn&&
        document.querySelector('#energy').textContent===energy+'/4'&&
        document.querySelector('#boss-health').textContent===hp+' / '+maxHp+(shield?' · štít '+shield:'')&&
        JSON.stringify([...document.querySelectorAll('[data-card-id]')].map(e=>e.dataset.cardId))===JSON.stringify(hand),
        {turn:s.turn,energy:s.energy,hp:s.boss.hp,maxHp:s.boss.maxHp,shield:s.boss.shield,hand:s.hand});
      for(const h of s.heroes)assert.match(await p.locator('[data-entity="'+h.id+'"]').innerText(),
        new RegExp(h.hp+' / '+h.maxHp+(h.shield?' · štít '+h.shield:'')));
    }
    async function win(bossId,{failTerminal=false}={}){
      const profile=await read();
      let s=createBattle({team:profile.team,bossId,seed:profile.activeBattle.seed,ranks:profileRanks(profile)});
      await compare(s);
      // The reference model picks legal actions independently; the browser state
      // changes ONLY through the actual controls, and is compared after each move.
      for(let i=0;i<40&&s.phase==='player';i++){
        for(let j=0;j<4&&s.energy>0&&s.phase==='player';j++){
          const choice=pick(s);if(!choice)break;
          const def=CARD_BY_ID[choice.id];
          const next=playCard(s,choice.id,choice.targetId);assert.ok(next.ok);
          const target=def.target==='boss'?bossId:def.target==='ally'?choice.targetId:
            def.target==='team'?s.heroes.find(h=>h.hp>0).id:def.heroId;
          await press(card(choice.id));
          assert.equal(await card(choice.id).getAttribute('data-selected'),'true');
          if(failTerminal&&next.state.phase!=='player')await p.evaluate(()=>{globalThis.failCampaignWrite=true;});
          await press(p.locator('[data-entity="'+target+'"]'));
          s=next.state;
          if(s.phase==='player')await compare(s);
        }
        if(s.phase==='player'){
          const next=endTurn(s);assert.ok(next.ok);
          if(failTerminal&&next.state.phase!=='player')await p.evaluate(()=>{globalThis.failCampaignWrite=true;});
          await press(p.locator('#end-turn'));
          s=next.state;
          if(s.phase==='player')await compare(s);
        }
      }
      assert.equal(s.phase,'victory');
      if(failTerminal){
        await btn('Zopakovať uloženie').waitFor();
        const old=await read();assert.ok(old.activeBattle);assert.equal(old.completed.length,0);
        await p.evaluate(()=>{globalThis.failCampaignWrite=false;});
        await press(btn('Zopakovať uloženie'));
      }
      await p.getByText('Vyber jednu odmenu',{exact:true}).waitFor();
      console.log('PASS real UI victory',width+'x'+height,bossId,'turn',s.turn,failTerminal?'save recovery':'');
    }
    await p.goto(url);await press(btn('Nový profil'));
    assert.equal(await p.locator('.qa-roster input').count(),4);
    assert.ok(await btn('Deadline Keeper').isDisabled());
    await press(check('aegis'));assert.ok(await btn('Excel Hydra').isDisabled());
    await press(check('elixir'));assert.ok(await btn('Excel Hydra').isEnabled());
    await press(check('aegis'));assert.ok(await btn('Excel Hydra').isDisabled());
    await press(check('aegis'));assert.ok(await btn('Excel Hydra').isEnabled());
    assert.match(await p.locator('.qa-roster legend').innerText(),/3\/3/);
    const original=await read();assert.deepEqual(original.team,['aegis','chronos','ember']);
    await press(btn('Excel Hydra'));await waitBattle();
    let active=await read();assert.deepEqual(active.team,team);
    await press(p.locator('#end-turn'));
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false'&&document.querySelector('#turn').textContent==='ŤAH 2');
    await p.reload();await btn('Zopakovať').waitFor();
    await press(btn('Zopakovať'));await waitBattle();
    const retry=await read();assert.equal(retry.activeBattle.id,active.activeBattle.id+1);
    assert.equal(retry.activeBattle.seed,active.activeBattle.seed);assert.deepEqual(retry.team,team);
    assert.equal(await p.locator('#turn').innerText(),'ŤAH 1');
    await win('excel-hydra',{failTerminal:!touch});
    let saved=await read();assert.deepEqual(saved.completed,[1]);assert.equal(saved.rewards.length,0);assert.equal(saved.activeBattle,null);
    // Pending reward must survive reload; cancellation must not erase the win.
    await p.reload();await p.locator('.reward-card').first().waitFor();
    p.once('dialog',d=>d.dismiss());await press(btn('Nová hra'));assert.deepEqual(await read(),saved);
    await p.locator('.reward-filter').selectOption('ember');await press(p.locator('.reward-card[data-card-id=ember-makro]'));assert.deepEqual(await read(),saved);await press(p.locator('.reward-confirm'));
    await btn('Deadline Keeper').waitFor();assert.ok(await btn('Deadline Keeper').isEnabled());
    saved=await read();assert.equal(profileRanks(saved)['ember-makro'],1);
    assert.equal(saved.rewards.length,1);assert.deepEqual(saved.team,team);
    await press(btn('Deadline Keeper'));await waitBattle();
    await win('deadline-keeper');
    await p.reload();await p.locator('.reward-filter').selectOption('ember');await press(p.locator('.reward-card[data-card-id=ember-makro]'));await press(p.locator('.reward-confirm'));
    await p.getByText('Kampaň dokončená',{exact:true}).waitFor();
    saved=await read();assert.deepEqual(saved.completed,[1,2]);assert.equal(saved.rewards.length,2);
    assert.equal(profileRanks(saved)['ember-makro'],2);
    await p.reload();await p.getByText('Kampaň dokončená',{exact:true}).waitFor();
    p.once('dialog',d=>d.dismiss());await press(btn('Nová hra'));assert.deepEqual(await read(),saved);
    p.once('dialog',d=>d.accept());await press(btn('Nová hra'));
    await btn('Excel Hydra').waitFor();assert.ok(await btn('Deadline Keeper').isDisabled());
    const reset=await read();assert.notEqual(reset.campaignId,saved.campaignId);
    assert.deepEqual(reset.completed,[]);assert.deepEqual(reset.rewards,[]);
    assert.deepEqual(reset.team,original.team);
    assert.equal(await p.evaluate(()=>localStorage.getItem('office-nightmare-profile-v3')),'{"coins":77}');
    assert.deepEqual(errors,[]);
    console.log('PASS roster 2/3/4, retry, persisted unlock/rank II, cancel/reset, legacy isolation',width+'x'+height);
    await c.close();
  }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
