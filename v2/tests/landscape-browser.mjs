import assert from 'node:assert/strict';
import {preview} from 'vite';
import {chromium} from 'playwright';
import {createProfile,validProfile,claimReward} from '../src/game/campaign.js';
import {PROFILE_KEY} from '../src/game/profile-storage.js';

const server=await preview({root:new URL('..',import.meta.url).pathname,preview:{host:'127.0.0.1',port:0}});
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
let browser;
const near=(a,b)=>Math.abs(a-b)<1;
const ready=p=>p.waitForFunction(()=>document.querySelector('.arena').dataset.busy==='false');
const card=(p,id)=>p.locator('[data-card-id="'+id+'"]');
const entity=(p,id)=>p.locator('[data-entity="'+id+'"]');
const active=p=>p.evaluate(()=>({card:document.activeElement?.dataset.cardId,entity:document.activeElement?.dataset.entity,id:document.activeElement?.id}));
async function metrics(p,safe=[0,0,0,0]){
  const result=await p.evaluate(()=>{
    const rect=e=>{let r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height};};
    let hand=document.querySelector('#hand');
    return {width:innerWidth,height:innerHeight,docW:document.documentElement.scrollWidth,docH:document.documentElement.scrollHeight,
      arena:rect(document.querySelector('.arena')),header:rect(document.querySelector('.fight-top')),tray:rect(document.querySelector('.card-tray')),
      handW:hand.clientWidth,scrollW:hand.scrollWidth,scrollLeft:hand.scrollLeft,
      cards:[...hand.children].map(c=>({id:c.dataset.cardId,w:rect(c).width,h:rect(c).height,overflow:c.scrollHeight-c.clientHeight,
        readable:[...c.querySelectorAll('.card-name,.card-effect')].every(e=>rect(e).top>=rect(c).top-1&&rect(e).bottom<=rect(c).bottom+1&&e.scrollWidth<=e.clientWidth+1)}))};
  });
  const [top,right,bottom,left]=safe;
  assert.ok(result.docW<=result.width+1&&result.docH<=result.height+1,JSON.stringify(result));
  assert.ok(result.header.top>=top&&result.tray.bottom<=result.height-bottom+1);
  assert.ok(result.arena.left>=left&&result.arena.right<=result.width-right+1);
  assert.ok(near(result.header.bottom,result.arena.top)&&near(result.arena.bottom,result.tray.top));
  assert.ok(result.cards.every(c=>c.w>=83&&c.readable),JSON.stringify(result.cards));
  return result;
}
async function hitPoints(p){
  await p.waitForFunction(()=>[...document.querySelectorAll('[data-entity]')].every(e=>e.dataset.hitX&&document.elementFromPoint(+e.dataset.hitX,+e.dataset.hitY)?.id==='battle-scene'),undefined,{timeout:10000});
}
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true,args:['--enable-unsafe-swiftshader','--use-gl=angle','--use-angle=swiftshader']});
  for(const [width,height,rank,safe] of [[568,320,2,[8,16,8,24]],[640,360,1,[0,0,0,0]],[844,390,2,[0,0,0,0]],[1280,720,2,[0,0,0,0]]]){
    const context=await browser.newContext({viewport:{width,height},hasTouch:width<1000,isMobile:width<1000,reducedMotion:'reduce'});
    const p=await context.newPage(),errors=[];p.on('pageerror',e=>errors.push(e.message));
    // Validated test profile with the first boss reward pending, then claimed via the ordinary reward API.
    let profile=createProfile('layout-test');
    if(rank===2){profile.completed=[1];profile=claimReward(profile,{kind:'upgrade',cardId:'chrono-posun'}).profile;}
    assert.ok(validProfile(profile));
    await p.addInitScript(({key,profile})=>localStorage.setItem(key,JSON.stringify(profile)),{key:PROFILE_KEY,profile});
    await p.goto(url);await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
    await p.locator('.battle-shell').evaluate((e,safe)=>['top','right','bottom','left'].forEach((side,i)=>e.style.setProperty('--safe-'+side,safe[i]+'px')),safe);
    await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
    await ready(p);await hitPoints(p);
    const before=await metrics(p,safe);assert.equal(before.cards.length,5);
    if(width===1280){
      await card(p,'aegis-validacia').focus();await p.keyboard.press('Enter');
      assert.equal((await active(p)).entity,'aegis');
      // Accessible targets are reached by normal Tab order.
      await p.keyboard.press('Tab');await p.keyboard.press('Tab');assert.equal((await active(p)).entity,'ember');
      await p.keyboard.press('Enter');await ready(p);await p.waitForFunction(()=>document.querySelector('#energy').textContent==='3/4');
      assert.match(await entity(p,'ember').innerText(),/štít 8/);
      assert.ok((await active(p)).card);
      await card(p,'chrono-rez').focus();await p.keyboard.press('Enter');assert.equal((await active(p)).id,'boss-target');
      await p.keyboard.press('Escape');assert.equal((await active(p)).card,'chrono-rez');
      await card(p,'chrono-rez').focus();await p.keyboard.press('Enter');await p.keyboard.press('Enter');await ready(p);
      await p.waitForFunction(()=>document.querySelector('#boss-health').textContent==='71 / 80');assert.ok((await active(p)).card);
      // Reload the deterministic fixture before the 7-card hand measurement.
      await p.reload();await p.waitForFunction(()=>document.querySelector('.arena').dataset.renderer==='three');
      await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();await ready(p);
    }
    await p.locator('#end-turn').focus();await p.keyboard.press('Enter');await ready(p);
    await p.waitForFunction(()=>document.querySelector('#turn').textContent==='ŤAH 2');
    assert.ok((await active(p)).card);
    await card(p,'chrono-posun').click();await entity(p,'chronos').click();await ready(p);
    await p.waitForFunction(n=>document.querySelectorAll('[data-card-id]').length===n,rank===2?7:6);
    await hitPoints(p);
    const after=await metrics(p,safe);
    assert.ok(near(before.arena.width,after.arena.width)&&near(before.arena.height,after.arena.height));
    if(width<=640)assert.ok(after.scrollW>after.handW,'larger hand must overflow within its own scroll region');
    if(after.scrollW>after.handW){
      if(width===568){
        // A genuine emulated finger swipe, not only programmatic scrolling.
        const cdp=await context.newCDPSession(p);
        const box=await p.locator('#hand').boundingBox();
        const x=box.x+box.width*.85,y=box.y+box.height*.52,distance=Math.min(box.width*.65,after.scrollW-after.handW);
        await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
        for(let i=1;i<=8;i++){await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x-distance*i/8,y}]});await p.waitForTimeout(20);}
        await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
        await p.waitForFunction(()=>document.querySelector('#hand').scrollLeft>20);
        assert.equal(await p.locator('[data-selected="true"]').count(),0,'swipe must not select a card');
        await cdp.detach();
      }
      const last=p.locator('#hand .card-btn').last();await last.scrollIntoViewIfNeeded();
      const scroll=await p.locator('#hand').evaluate(e=>e.scrollLeft);assert.ok(scroll>0);
      if(await last.isEnabled()){
        await last.click();assert.equal(await last.getAttribute('data-selected'),'true');
        assert.ok(near(await p.locator('#hand').evaluate(e=>e.scrollLeft),scroll),'retain scroll after selection');
        await p.keyboard.press('Escape');
      }
    }
    if(width===844){
      const state=await p.locator('#energy').innerText();
      await p.setViewportSize({width:390,height:844});await p.waitForTimeout(100);
      assert.equal(await p.locator('#energy').innerText(),state);
      await p.setViewportSize({width,height});await hitPoints(p);
      const rotated=await metrics(p,safe);assert.ok(near(after.arena.height,rotated.arena.height));assert.equal(rotated.cards.length,7);
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width+'x'+height,'safe='+safe.join('/'),'cards='+after.cards.length,'card min='+Math.min(...after.cards.map(c=>c.w)).toFixed(1),'scroll='+Math.round(after.scrollW-after.handW),'arena='+Math.round(after.arena.width)+'x'+Math.round(after.arena.height));
    await context.close();
  }
}finally{await browser?.close();await new Promise(r=>server.httpServer.close(r));}
