// Browser runtime smoke: use real localStorage and page reloads, on the
// unmodified calibration page. No final or provisional new UI is introduced.
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({root:new URL('..',import.meta.url).pathname,server:{host:'127.0.0.1',port:0}});
let browser;
try{
  await server.listen();
  const url='http://127.0.0.1:'+server.httpServer.address().port;
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,
    args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const [width,height] of [[1280,720],[844,390],[390,844]]){
    const context=await browser.newContext({viewport:{width,height}});
    const page=await context.newPage(),errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('.viewport').dataset.renderer==='three');
    const original=await page.evaluate(async()=>{
      localStorage.setItem('office-nightmare-profile-v3','{"coins":77}');
      const {createGameSession}=await import('/src/game/game-session.js');
      const s=createGameSession({storage:localStorage});
      if(!s.newGame({},s.snapshot().revision).ok)throw Error('new game failed');
      const start=s.startBattle({bossId:'excel-hydra',team:['chronos','aegis','ember'],seed:42},s.snapshot().revision);
      if(!start.ok)throw Error(start.error);
      const first=await s.dispatch({type:'endTurn'},s.snapshot().revision);
      if(!first.ok)throw Error(first.error);
      return {id:s.snapshot().profile.campaignId,attempt:s.snapshot().attempt.attemptId,turn:s.snapshot().battle.state.turn};
    });
    assert.equal(original.turn,2);
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('.viewport').dataset.renderer==='three');
    const win=await page.evaluate(async()=>{
      const {createGameSession}=await import('/src/game/game-session.js');
      const s=createGameSession({storage:localStorage});const initial=s.snapshot();
      if(initial.stage!=='interrupted')throw Error('expected interrupted attempt');
      const retry=s.retryBattle({},initial.revision);if(!retry.ok)throw Error(retry.error);
      const attempt=retry.snapshot.attempt.attemptId,turn=retry.snapshot.battle.state.turn;
      for(let i=0;i<200&&s.snapshot().battle.state.phase==='player';i++){
        const snap=s.snapshot(),hand=snap.battle.view.hand;
        const damage=c=>c.effects.reduce((n,e)=>n+(e.type==='damage'||e.type==='burn'?e.amount:0),0)/c.cost;
        const available=hand.filter(c=>c.enabled);
        let card=available.filter(c=>damage(c)>0).sort((a,b)=>damage(b)-damage(a))[0];
        card??=available.find(c=>c.effects.some(e=>e.type==='draw'));
        const action=card?{type:'playCard',cardId:card.id,targetId:card.targets.find(t=>t.error===null).targetId}:{type:'endTurn'};
        const r=await s.dispatch(action,snap.revision);if(!r.ok)throw Error(r.error);
      }
      const result=s.snapshot();if(result.stage!=='reward')throw Error('expected Hydra win: '+result.stage);
      return {attempt,turn,campaignId:result.profile.campaignId,completed:result.profile.completed,reward:result.rewardLevel};
    });
    assert.equal(win.turn,1);assert.notEqual(win.attempt,original.attempt);
    assert.equal(win.campaignId,original.id);assert.deepEqual(win.completed,[1]);assert.equal(win.reward,1);
    await page.reload();
    await page.waitForFunction(()=>document.querySelector('.viewport').dataset.renderer==='three');
    const reset=await page.evaluate(async()=>{
      const {createGameSession}=await import('/src/game/game-session.js');
      const s=createGameSession({storage:localStorage});const old=s.snapshot();
      const reward=s.claim({kind:'unlock',cardId:'ember-makro'},old.revision);
      if(!reward.ok)throw Error(reward.error);
      const cancelled=s.newGame({},reward.snapshot.revision);
      const r=s.newGame({confirmed:true},reward.snapshot.revision);
      if(!r.ok)throw Error(r.error);
      return {oldStage:old.stage,reward:reward.snapshot.ranks['ember-makro'],
        cancellation:cancelled.error,complete:r.snapshot.profile.completed,
        rank:r.snapshot.ranks['ember-makro']??null,id:r.snapshot.profile.campaignId,
        legacy:localStorage.getItem('office-nightmare-profile-v3')};
    });
    assert.equal(reset.oldStage,'reward');assert.equal(reset.reward,1);
    assert.equal(reset.cancellation,'RESET_CANCELLED');assert.deepEqual(reset.complete,[]);assert.equal(reset.rank,null);
    assert.notEqual(reset.id,original.id);assert.equal(reset.legacy,'{"coins":77}');
    assert.deepEqual(errors,[]);
    console.log('PASS session browser runtime + real reload/reset',width+'x'+height);
    await context.close();
  }
}finally{await browser?.close();await server.close();}
