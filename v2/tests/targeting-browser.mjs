// Browser runtime of two-tap targeting on the unchanged calibration page.
// Entity IDs are passed programmatically; actual raycast/DOM binding is future
// work after approval of the visual design.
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
    const result=await page.evaluate(async()=>{
      localStorage.setItem('office-nightmare-profile-v3','{"coins":77}');
      const {createGameSession}=await import('/src/game/game-session.js');
      const {createCardTargeting}=await import('/src/game/card-targeting.js');
      const s=createGameSession({storage:localStorage});
      if(!s.newGame({},s.snapshot().revision).ok)throw Error('profile');
      if(!s.startBattle({bossId:'excel-hydra',team:['aegis','chronos','ember'],seed:99},s.snapshot().revision).ok)throw Error('battle');
      const t=createCardTargeting(s);
      const tok=()=>t.snapshot().token;
      const mathNames=s.snapshot().battle.view.hand.filter(c=>c.heroId==='chronos').map(c=>c.name);
      const selected=t.selectCard('aegis-validacia',tok());
      const initialEnergy=s.snapshot().battle.state.energy;
      const wrongHero=await t.clickTarget('excel-hydra',tok());
      const support=await t.clickTarget('ember',tok());
      const selectedAttack=t.selectCard('chrono-rez',tok());
      const wrongBoss=await t.clickTarget('ember',tok());
      const nextToken=tok();
      const p=t.clickTarget('excel-hydra',nextToken);
      const duplicate=await t.clickTarget('excel-hydra',nextToken);
      const attack=await p;
      const state=s.snapshot().battle.state;
      return {mathNames,selected:selected.ok,selectedAttack:selectedAttack.ok,initialEnergy,
        wrongHero:wrongHero.error,wrongBoss:wrongBoss.error,duplicate:duplicate.error,
        support:support.ok,attack:attack.ok,shield:state.heroes.find(h=>h.id==='ember').shield,
        hp:state.boss.hp,energy:state.energy,cleared:t.snapshot().selectedCardId===null,
        legacy:localStorage.getItem('office-nightmare-profile-v3')};
    });
    assert.deepEqual(result,{mathNames:['Absolútna hodnota','Súčet hodnôt'],selected:true,selectedAttack:true,initialEnergy:4,wrongHero:'INVALID_TARGET',
      wrongBoss:'INVALID_TARGET',duplicate:'STALE_SELECTION',support:true,attack:true,shield:8,hp:71,energy:2,
      cleared:true,legacy:'{"coins":77}'});
    assert.deepEqual(errors,[]);
    console.log('PASS two-tap targeting runtime',width+'x'+height);
    await context.close();
  }
}finally{await browser?.close();await server.close();}
