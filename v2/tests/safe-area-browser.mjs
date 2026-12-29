import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';

// Android in landscape can expose an asymmetric display cutout. Exercise real
// CSS env() in the built game, including changing edges without a page reload.
const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined});
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:891,height:411},reducedMotion:'reduce'});
  const cdp=await page.context().newCDPSession(page);
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  const touch=selector=>page.locator(selector).tap();
  async function setInsets(left,right,top=0,bottom=0){
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left,right,top,bottom}});
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
  }
  await setInsets(36,0);
  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/battle.html');
  for(const name of ['Nový profil','Excel Hydra'])await page.getByRole('button',{name,exact:true}).tap();
  await page.locator('.arena[data-art-ready=true]').waitFor();
  const cases=[
    [891,411,36,0],[891,411,0,36],[891,411,0,0],[844,390,44,0],[844,390,0,44],
    [800,450,36,0],[800,450,0,36],[760,313,36,18],[667,375,0,36],
    [915,412,40,0,0,16],[960,540,32,12,8,14],[1280,720,0,0]
  ];
  for(const [width,height,left,right,top=0,bottom=0] of cases){
    await page.setViewportSize({width,height});
    await setInsets(left,right,top,bottom);
    const result=await page.evaluate(()=>{
      const rect=selector=>document.querySelector(selector).getBoundingClientRect();
      const stage=rect('.battle-shell'),bad=[];
      for(const selector of ['.fight-top','.arena','.card-tray','.resources','#hand','#end-turn','#pause-button','#audio-button','#fullscreen-button']){
        const r=rect(selector);
        if(r.left<stage.left-.5||r.right>stage.right+.5||r.top<stage.top-.5||r.bottom>stage.bottom+.5||!r.width||!r.height)bad.push(selector);
        if(selector.endsWith('-button')||selector==='#end-turn'){
          const el=document.querySelector(selector);
          for(const x of [r.left+4,r.right-4]){
            if(!el.contains(document.elementFromPoint(x,r.top+r.height/2)))bad.push(selector+' hit area');
          }
        }
      }
      return {stage:stage.toJSON(),bad,overflow:document.documentElement.scrollWidth-innerWidth,card:rect('.card-btn').width};
    });
    const label=JSON.stringify({width,height,left,right,top,bottom}),r=result.stage;
    assert.deepEqual(result.bad,[],label);
    assert.ok(r.left>=left-.5&&r.right<=width-right+.5&&r.top>=top-.5&&r.bottom<=height-bottom+.5,label);
    assert.ok(result.overflow<=1,label);
    if(width===891){
      assert.ok(Math.abs((r.left+r.right)/2-width/2)<.5&&Math.abs(r.width-411*16/9)<.5,label);
      assert.equal(result.card,98);
    }
    await touch('#pause-button');
    await page.locator('#pause-dialog[open]').waitFor();
    await touch('#resume-button');
    assert.equal(await page.locator('#turn').innerText(),'ŤAH 1');
  }
  await page.setViewportSize({width:891,height:411});
  await setInsets(36,0);
  await touch('#end-turn');
  await page.waitForFunction(()=>document.querySelector('#turn').textContent==='ŤAH 2'&&document.querySelector('.arena').dataset.busy==='false');
  assert.deepEqual(errors,[]);
  console.log('PASS',cases.length,'safe-area layouts, edge hit tests, pause/resume and end turn');
}finally{
  await browser?.close();
  await new Promise(resolve=>server.httpServer.close(resolve));
}
