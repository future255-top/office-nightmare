// Browser-runtime integration smoke in the existing unmodified calibration
// page. This intentionally adds no graphical controls or game assets.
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
    page.on('pageerror',err=>errors.push(err.message));
    await page.goto(url);
    await page.waitForFunction(()=>document.querySelector('.viewport').dataset.renderer==='three');
    const outcome=await page.evaluate(async()=>{
      localStorage.setItem('office-nightmare-profile-v3','{"coins":77}');
      const {createBattleController,replayBattle}=await import('/src/game/battle-controller.js');
      let unblock;
      const wait=new Promise(resolve=>unblock=resolve);
      const snapshots=[],seen=[];
      const ctl=createBattleController({team:['chronos','aegis','ember'],bossId:'excel-hydra',seed:42},{
        publish:s=>snapshots.push([s.revision,s.busy]),
        present:async e=>{seen.push(e.type);await wait;}
      });
      const p=ctl.dispatch({type:'endTurn'},0);
      const blocked=await ctl.dispatch({type:'endTurn'},0);
      unblock();
      const result=await p;
      const stale=await ctl.dispatch({type:'endTurn'},0);
      const replay=replayBattle(ctl.exportReplay());
      ctl.dispose();
      return {blocked:blocked.error,stale:stale.error,turn:result.snapshot.state.turn,
        unlocked:!result.snapshot.busy,snapshots,seen,replay:JSON.stringify(replay.state)===JSON.stringify(result.snapshot.state),
        legacy:localStorage.getItem('office-nightmare-profile-v3'),layout:document.documentElement.scrollWidth<=document.documentElement.clientWidth+1};
    });
    assert.equal(outcome.blocked,'BUSY');assert.equal(outcome.stale,'STALE_REVISION');assert.equal(outcome.turn,2);
    assert.ok(outcome.unlocked&&outcome.replay&&outcome.layout);
    assert.deepEqual(outcome.snapshots,[[0,false],[1,true],[1,false]]);
    assert.ok(outcome.seen.includes('bossAction')&&outcome.seen.includes('draw'));
    assert.equal(outcome.legacy,'{"coins":77}');assert.deepEqual(errors,[]);
    console.log('PASS controller browser runtime',width+'x'+height);
    await context.close();
  }
}finally{await browser?.close();await server.close();}
