import assert from 'node:assert/strict';
import {createServer} from 'vite';
import {chromium} from 'playwright';
const server=await createServer({root:new URL('..',import.meta.url).pathname,server:{host:'127.0.0.1',port:0}});
await server.listen();
const url='http://127.0.0.1:'+server.httpServer.address().port+'/battle.html';
let browser;
const dimensions=(p)=>p.locator('.card-btn').first().evaluate(el=>{
  const c=el.getBoundingClientRect(),a=el.querySelector('.card-art').getBoundingClientRect();
  return [c.width,c.height,a.width,a.height];
});
const near=(a,b)=>a.every((n,i)=>Math.abs(n-b[i])<.6);
try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined,headless:true});
  for(const [width,height,touch] of [[1280,720,false],[844,390,true],[760,313,true],[667,300,true],[390,844,true]]){
    const c=await browser.newContext({viewport:{width,height},hasTouch:touch,isMobile:touch,deviceScaleFactor:touch?2:1,reducedMotion:'reduce'});
    const p=await c.newPage(),errors=[];
    p.on('pageerror',e=>errors.push(e.message));
    await p.goto(url);
    await p.getByRole('button',{name:'Nový profil',exact:true}).click();
    await p.getByRole('button',{name:'Excel Hydra',exact:true}).click();
    await p.waitForFunction(()=>document.querySelector('.arena').dataset.artReady==='true');
    const before=await dimensions(p);
    const arenaBefore=await p.locator('.arena').boundingBox();
    if(process.env.HUD_SCREENSHOTS&&width===760)await p.screenshot({path:process.env.HUD_SCREENSHOTS+'/hud-mobile-five.png'});
    const card=id=>p.locator('[data-card-id="'+id+'"]');
    // Reproduce the user's actual two played cards and remaining three.
    await card('chrono-rez').click();await p.locator('#boss-target').click();
    await p.waitForFunction(()=>document.querySelector('#energy').textContent==='3/4'&&document.querySelector('.arena').dataset.busy==='false');
    assert.equal(await p.locator('.card-btn').count(),4);
    assert.ok(near(before,await dimensions(p)));
    await card('ember-pretazenie').click();await p.locator('#boss-target').click();
    await p.waitForFunction(()=>document.querySelector('#energy').textContent==='1/4'&&document.querySelector('.arena').dataset.busy==='false');
    assert.equal(await p.locator('.card-btn').count(),3);
    assert.ok(near(before,await dimensions(p)));
    await card('ember-odchylka').click();
    const hint=await p.locator('#hint').boundingBox(),arena=await p.locator('.arena').boundingBox();
    assert.ok(hint.y>=arena.y+arena.height-.5,'target prompt must not overlap health/arena');
    assert.ok(near([arenaBefore.width,arenaBefore.height],[arena.width,arena.height]));
    if(process.env.HUD_SCREENSHOTS&&width===760)await p.screenshot({path:process.env.HUD_SCREENSHOTS+'/hud-mobile-three.png'});
    if(process.env.HUD_SCREENSHOTS&&width===1280)await p.screenshot({path:process.env.HUD_SCREENSHOTS+'/hud-desktop-three.png'});
    await p.keyboard.press('Escape');
    // Fullscreen is tested on the actual document with the actual browser API.
    if(width===844){
      await p.getByRole('button',{name:'Celá obrazovka',exact:true}).click();
      await p.waitForFunction(()=>document.fullscreenElement!==null);
      assert.equal(await p.locator('#fullscreen-button').getAttribute('aria-pressed'),'true');
      await p.getByRole('button',{name:'Opustiť celú obrazovku',exact:true}).click();
      await p.waitForFunction(()=>document.fullscreenElement===null);
      await p.waitForFunction(()=>document.querySelector('#fullscreen-button').getAttribute('aria-pressed')==='false');
    }
    // Render the complete catalog through the same production card component:
    // this is an isolated layout fixture, never an altered saved battle.
    const result=await p.evaluate(async()=>{
      const {CARDS}=await import('/src/game/catalog.js');
      const {cardView}=await import('/src/game/battle.js');
      const {makeCard,effectText}=await import('/src/battle-card-ui.js');
      const hand=document.querySelector('#hand'),bad=[],measured=[];
      const overlaps=(a,b)=>a.left<b.right-.5&&a.right>b.left+.5&&a.top<b.bottom-.5&&a.bottom>b.top+.5;
      const contains=(outer,inner,tol=.7)=>inner.left>=outer.left-tol&&inner.right<=outer.right+tol&&inner.top>=outer.top-tol&&inner.bottom<=outer.bottom+tol;
      const textRects=el=>{const r=document.createRange();r.selectNodeContents(el);return [...r.getClientRects()];};
      function check(el,card){
        const name=el.querySelector('.card-name'),title=el.querySelector('.card-title'),cost=el.querySelector('.cost'),art=el.querySelector('.card-art'),effect=el.querySelector('.card-effect');
        const cr=cost.getBoundingClientRect(),nr=name.getBoundingClientRect(),er=effect.getBoundingClientRect();
        const key=card.id+' rank '+card.rank;
        for(const r of textRects(title)){
          if(!contains(nr,r))bad.push(key+' title outside '+JSON.stringify({nr:nr.toJSON(),r:r.toJSON()}));
          if(overlaps(cr,r))bad.push(key+' title/cost overlap');
        }
        for(const line of effect.querySelectorAll('.card-effect-line'))for(const r of textRects(line)){
          if(!contains(er,r))bad.push(key+' effect outside '+JSON.stringify({er:er.toJSON(),r:r.toJSON()}));
        }
        if(!contains(nr,cr))bad.push(key+' cost outside name');
        if(getComputedStyle(art.querySelector('img')).objectFit!=='cover')bad.push(key+' distorted art');
        if(title.textContent!==card.name+(card.rank===2?' II':''))bad.push(key+' wrong title');
        if([...effect.children].map(c=>c.textContent).join('|')!==card.effects.map((e,i)=>(i?'+ ':'')+effectText(e)).join('|'))bad.push(key+' wrong effect');
        measured.push([el.offsetWidth,el.offsetHeight,art.offsetWidth,art.offsetHeight]);
      }
      const views=[];
      for(const rank of [1,2])for(const entry of CARDS){
        const card={...cardView({heroes:[],ranks:{[entry.id]:rank}},entry.id),enabled:true};views.push(card);
      }
      for(let i=0;i<views.length;i+=7){
        const cards=views.slice(i,i+7);hand.replaceChildren(...cards.map(card=>makeCard(card,{},()=>{})));
        await Promise.all([...hand.querySelectorAll('img')].map(img=>img.decode()));
        for(const [j,el] of [...hand.children].entries())check(el,cards[j]);
      }
      for(let count=0;count<=7;count++){
        hand.replaceChildren(...views.slice(0,count).map(card=>makeCard(card,{},()=>{})));
        for(const [j,el] of [...hand.children].entries())check(el,views[j]);
        if(hand.children.length!==count)bad.push('wrong hand count '+count);
      }
      hand.dispatchEvent(new Event('scroll'));
      return {bad,measured};
    });
    assert.deepEqual(result.bad,[],width+'x'+height+' card clipping');
    assert.ok(result.measured.every(d=>near(d,result.measured[0])),'card art boxes must never resize within viewport');
    assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'document must not overflow sideways');
    const overflow=await p.locator('#hand').evaluate(e=>e.scrollWidth-e.clientWidth);
    if(overflow>2){
      await p.waitForFunction(()=>!document.querySelector('#hand-nav').hidden);
      for(let i=0;i<8;i++){if(await p.locator('#hand-next').isDisabled())break;await p.locator('#hand-next').click();await p.waitForTimeout(20);}
      await p.waitForFunction(()=>document.querySelector('#hand-next').disabled);
      assert.ok(await p.locator('#hand').evaluate(e=>e.scrollLeft>=e.scrollWidth-e.clientWidth-2));
      for(let i=0;i<8;i++){if(await p.locator('#hand-prev').isDisabled())break;await p.locator('#hand-prev').click();await p.waitForTimeout(20);}
      assert.ok(await p.locator('#hand').evaluate(e=>e.scrollLeft<=2));
    }
    assert.deepEqual(errors,[]);
    console.log('PASS',width+'x'+height,'real 5→4→3 cards and fixed arena; 32 catalog rank variants / hand sizes 0–7; all names/effects/badges inside rows; scroll controls');
    await c.close();
  }
}finally{await browser?.close();await server.close();}
