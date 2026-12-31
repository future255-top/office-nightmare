// node v2/campaign/test-forecast-browser.cjs dist
// Generate reachable test inputs only, in an isolated browser profile.
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(resolve(process.argv[2]||'dist','index.html')).href

async function test(){
 const p=await import('./path.mjs')
 const {action,context,dealt}=await import('../live/combat.mjs')
 const {groupFor,home}=await import('../live/space.mjs')
 const {layout,W,H}=await import('../../docs/simulations/k25-hand.mjs')
 const {afterHydra}=await import('../../docs/simulations/b4-controls.mjs')
 const {rewardEntries}=await import('../../docs/simulations/b4-returns.mjs')
 const cases=[
  [2,'*w','h v d end u !0 end w v_1 d p end u a p end h v_1','w',1,
   '12 → Chronos','Po karte · 8 → všetci','8 → všetci','Chronos −4'],
  [1,'*w','h a p end u !0 end a h v_1 end u d v_1 end u a r p end','w',0,
   '11 + 8 Chronos','Podpis +8 → Ember','11 + 8 Ember','Aegis −4 (pád) · Chronos −19 · Ember −7 (pád)'],
  [6,'*a','a g end u !0 end g a end u v w end u','a',0,
   '9 → Ember','Po karte · 5 → všetci','5 → všetci','Ember −9'],
  [1,'','h a p end g !1 end u','a',0,'10/18 · štít 11','Po karte · 18/18','18/18','Na prerušenie treba ubrať ešte 8 HP.']
 ]
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined})
 try{
  for(const [width,height,frames] of [[844,390,false],[740,360,true]]){
   const session=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height},reducedMotion:'reduce'})
   const page=await session.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(9000)
   await page.addInitScript(frames=>{
    if(frames){
     HTMLCanvasElement.prototype.getContext=()=>null
     HTMLCanvasElement.prototype.transferControlToOffscreen=undefined
     return
    }
    // Record actual text draws even when the canvas uses a cached layer.
    window.drawn=[]
    for(const cls of [window.CanvasRenderingContext2D,window.OffscreenCanvasRenderingContext2D]){
     if(!cls)continue
     const draw=cls.prototype.fillText
     cls.prototype.fillText=function(s,...args){window.drawn.push(String(s));return draw.call(this,s,...args)}
    }
   },frames)
   await page.goto(url)
   const board=page.locator('.live14 [aria-label^="Bojisko"]')
   const expectText=async text=>{
    if(frames)await page.waitForFunction(t=>Array.from(document.querySelectorAll('.intent142,.guide19,.image142 .tab142')).some(e=>e.textContent.split('\n').includes(t)),text)
    else await page.waitForFunction(t=>window.drawn.includes(t),text)
   }
   const tap=async(x,y)=>{
    const rect=await board.boundingBox()
    await page.touchscreen.tap(rect.x+rect.width*x/W,rect.y+rect.height*y/H)
   }
   const read=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),p.checkpoint)
   for(const [seed,prize,sequence,slot,aim,before,line,after,details] of cases){
    const run=prize?rewardEntries(afterHydra(seed).reward,0).runs[prize]:dealt(seed,'Elixir')
    const ctx=context(run)
    for(const move of sequence.split(' ')){
     const [key,i=0]=move.split('_')
     run.s=action(ctx,run.s,key,+i).after
    }
    const start=p.migrate(run)
    assert(p.ready(start))
    await page.evaluate(([k,state])=>{localStorage.clear();localStorage.setItem(k,JSON.stringify(state))},[p.checkpoint,start])
    await page.reload()
    await page.locator('[data-act=continue]').tap()
    await board.waitFor()
    assert.equal(await page.locator('.image142').count(),Number(frames))
    await expectText(before)
    const saved=await read()
    await tap(1344,46)
    await expectText(details)
    assert.deepEqual(await read(),saved)
    const {x,y}=layout(run.s.hand).find(c=>c.key===slot)
    await tap(x,y)
    await expectText(line)
    if(frames){
     const tip=page.locator('.guide19')
     assert(await tip.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1))
    }
    if(seed===1&&prize==='*w'){
     // Refocusing between two ally cards must repaint the predicted signer.
     const shield=layout(run.s.hand).find(c=>c.key==='v')
     await tap(shield.x,shield.y)
     await expectText('Podpis +8 → Aegis')
     if(!frames)await page.evaluate(()=>window.drawn.length=0)
     await tap(x,y)
     await expectText(line)
    }
    await tap(1380,145)
    assert.deepEqual(await read(),saved)
    if(!frames)await page.evaluate(()=>window.drawn.length=0)
    if(ctx.a.targeted(slot))await tap(home[groupFor(ctx).pos[aim]],619)
    else await tap(837,231)
    await expectText(after)
    if(!prize)await expectText('Prerušené')
    const paid=action(ctx,run.s,slot,aim).after
    assert.deepEqual((await read()).run.s,paid)
    if(seed===6){
     const notice='Útok +3 od ďalšieho ťahu'
     await expectText(notice)
     if(frames){
      const badge=page.locator('.image142 .tab142').filter({hasText:notice})
      assert(await badge.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1))
     }
     // Load a stale phase cache after the two hits. The menu must not
     // change storage. Only ending the turn can replace the paid hand.
     const damaged=await read()
     Object.assign(damaged.run.s,{late:true,base:12})
     await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[p.checkpoint,damaged])
     await page.reload()
     assert.deepEqual(await read(),damaged)
     await page.locator('[data-act=continue]').tap()
     await board.waitFor()
     await expectText(after)
     await expectText(notice)
     await tap(1250,106)
     await expectText('Strata HP teraz · '+notice)
     await expectText('Aegis −5 · Chronos −5 · Ember −5')
     await tap(1496,815)
     await expectText('11 + 8 Ember')
     const expected=action(ctx,paid,'end').after
     assert.deepEqual((await read()).run.s,expected)
     assert.deepEqual(expected.life,[18,12,20])
     await page.reload()
     await page.locator('[data-act=continue]').tap()
     await board.waitFor()
     await expectText('11 + 8 Ember')
     await tap(1344,46)
     await expectText('Strata HP · bonus +3 už započítaný')
     await expectText('Aegis −11 · Chronos −11 · Ember −19')
     assert.deepEqual((await read()).run.s,expected)
    }
    console.log('PASS',width,height,frames?'frames':'canvas',before,line,after)
   }
   assert.deepEqual(errors,[])
   await session.close()
  }
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
