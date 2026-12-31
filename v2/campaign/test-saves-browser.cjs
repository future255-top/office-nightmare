// Local campaign build, isolated profile. The storage failure is confined
// to this test page and only affects the campaign's primary write.
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(resolve(process.argv[2]||'dist','index.html')).href
async function test(){
 const p=await import('./path.mjs')
 const {action,context}=await import('../live/combat.mjs')
 const {rewardTrial,keeperSteps}=await import('../live/replay.mjs')
 let first=p.migrate(rewardTrial())
 while(first.phase!=='prize1')first=p.next(first)
 first.introduced=first.rescued.slice()
 const keeper=p.next(p.commitReward(first,1,{key:'a',kind:'II'}))
 let last=structuredClone(keeper)
 const run=last.run,ctx=context(run)
 for(const key of keeperSteps){
  run.s=action(ctx,run.s,key).after
  last=p.saveTurn(last,run)
 }
 last=p.next(p.next(last))
 assert.equal(last.phase,'prize2')
 last.introduced=last.rescued.slice()
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(15000)
  await page.goto(url)
  const key=p.checkpoint
  const get=(k=key)=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),k)
  const tap=act=>page.locator('[data-act="'+act+'"]').tap()
  const resume=async state=>{
   await page.evaluate(([k,s])=>{
    localStorage.clear()
    localStorage.setItem(k,JSON.stringify(s))
   },[key,state])
   await page.reload()
   await tap('continue')
  }
  const breakCopies=()=>page.evaluate(k=>{
   localStorage.setItem(k,'{bad')
   localStorage.setItem(k+':backup','{}')
  },key)
  for(const [offer,card,next] of [[first,'a','04a'],[last,'l','done']]){
   await resume(offer)
   if(offer===last)await tap('owner:3')
   await tap('offer:'+card)
   const original=await get()
   assert.deepEqual(await get(p.safeCheckpoint),original)
   await page.evaluate(k=>{
    const write=Storage.prototype.setItem
    Storage.prototype.setItem=function(name,value){
     if(name===k){
      Storage.prototype.setItem=write
      throw new DOMException('Storage full','QuotaExceededError')
     }
     return write.call(this,name,value)
    }
   },key)
   await tap('claim')
   assert(await page.locator('#note').isVisible())
   assert.match(await page.locator('#note').textContent(),/nepodarilo uložiť/)
   assert.deepEqual(await get(),original)
   assert.deepEqual(await get(p.safeCheckpoint),original)
   assert(await page.locator('#screen.reward [data-act="claim"]').isEnabled())
   await tap('claim') // Retry without selecting the card again.
   assert(await page.locator('#note').isHidden())
   const locked=await get()
   assert.equal(locked.phase,next)
   assert.deepEqual(locked.claims.map(c=>c.key),[...original.claims.map(c=>c.key),card])
   assert.deepEqual((await get(p.safeCheckpoint)).claims,locked.claims)
   await breakCopies()
   await page.reload()
   if(next==='04a'){
    await tap('continue')
    await page.locator('#screen.movie').waitFor()
   }else{
    assert.equal(await page.locator('[data-act="continue"]').count(),0)
    assert.match(await page.locator('.chapter').textContent(),/Druhá kapitola zavŕšená/)
   }
   assert.equal(await page.locator('#screen.reward').count(),0)
  }
  // An old offer still visible in this tab must not overwrite a newer claim.
  await resume(first)
  await tap('offer:a')
  const other=p.commitReward(first,0,{key:'u',kind:'II'})
  await page.evaluate(([k,v])=>localStorage.setItem(k,JSON.stringify(v)),[key,other])
  await tap('claim')
  assert.equal((await get()).claims[0].key,'u')
  await page.locator('#screen.home').waitFor()

  // Persist one move, invalidate both normal slots, reopen the exact deal.
  await resume(keeper)
  const field=page.locator('.live14 [aria-label^="Bojisko"]')
  await field.waitFor()
  const entry=await get(),bounds=await field.boundingBox()
  await page.touchscreen.tap(bounds.x+bounds.width*.914,bounds.y+bounds.height*.87)
  await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).run.s.turn===2,key)
  assert.deepEqual(await get(p.safeCheckpoint),entry)
  await breakCopies()
  await page.reload()
  await tap('continue')
  await field.waitFor()
  assert.deepEqual(await get(),entry)
  assert.deepEqual(errors,[])
  console.log('PASS Q0.2 Chromium · both failed claims and retries, stale offer, safe entry after two damaged slots')
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
