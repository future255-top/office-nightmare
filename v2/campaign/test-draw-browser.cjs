// Run against a local campaign build in a fresh Chromium profile.
// node v2/campaign/test-draw-browser.cjs dist
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(resolve(process.argv[2]||'dist','index.html')).href

async function test(){
 const p=await import('./path.mjs')
 const {action,context}=await import('../live/combat.mjs')
 const {testKeeper,testHydra,beforeKeeperDraw}=await import('../live/replay.mjs')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined})
 try{
  for(const [boss,width,height,motion,frames] of [
   ['keeper',844,390,'no-preference',false],
   ['hydra',800,360,'reduce',false],
   ['keeper',740,360,'reduce',true]
  ]){
   const session=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height},reducedMotion:motion})
   const page=await session.newPage(),errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   page.setDefaultTimeout(20000)
   if(frames)await page.addInitScript(()=>{
    // Simulate a device without a usable canvas. The real fallback must load.
    HTMLCanvasElement.prototype.getContext=()=>null
    HTMLCanvasElement.prototype.transferControlToOffscreen=undefined
   })
   await page.goto(url)
   const start=p.migrate(boss==='keeper'?testKeeper(0):testHydra())
   const before=structuredClone(start),run=before.run,ctx=context(run)
   if(boss==='keeper'){
    for(const key of beforeKeeperDraw)run.s=action(ctx,run.s,key).after
   }else{
    // Controlled Hydra fixture, independent of how often the AI deals a draw.
    Object.assign(run.s,{life:[1,0,0],boss:4,sh:[9,0,0],reflect:true})
   }
   const legacy={...before,run:{...run,s:action(ctx,run.s,'end').after}}
   const read=(suffix='')=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),p.checkpoint+suffix)
   const load=async state=>{
    await page.evaluate(([k,s])=>localStorage.setItem(k,JSON.stringify(s)),[p.checkpoint,state])
    await page.reload()
   }
   const menu=page.locator('[data-act=continue]')
   const board=page.locator('.live14 [aria-label^="Bojisko"]')
   const panel=page.locator('.panel14.outcome')
   const enter=async()=>{
    await menu.tap()
    await page.locator('#screen.fight').waitFor({state:'attached'})
    await board.waitFor()
   }
   const end=async()=>{
    const rect=await board.boundingBox()
    await page.touchscreen.tap(rect.x+rect.width*.914,rect.y+rect.height*.87)
   }
   const checkRetry=async()=>{
    await board.waitFor()
    await panel.waitFor({state:'hidden'})
    assert.deepEqual(await read(),start)
    await end()
    await page.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).run.s.turn===2,p.checkpoint)
   }
   await load(before)
   await enter()
   await end()
   const replay={...start,retry:'draw'}
   assert.deepEqual(await read(),replay)
   assert.deepEqual(await read(':backup'),replay)
   await panel.waitFor()
   assert.equal(await panel.locator('h2').textContent(),'Remíza')
   if(frames){
    assert.equal(await page.locator('.image142 .intent142').textContent(),'REMÍZA')
    assert.equal(await page.locator('.image142 .guard142').count(),0)
   }
   await panel.locator('button',{hasText:'Zopakovať súboj'}).tap()
   await checkRetry()

   // Simulate closing the game between paying for the turn and seeing the panel.
   await load(before)
   await enter()
   await end()
   await page.reload()
   assert.equal(await menu.textContent(),'Zopakovať súboj')
   await enter()
   await checkRetry()

   // A previous build stored the unplayable final state in local storage.
   await load(legacy)
   assert.equal(await menu.textContent(),'Zopakovať súboj')
   assert.match(await page.locator('.chapter').textContent(),/Remíza/)
   assert.deepEqual(await read(),legacy)
   await enter()
   await checkRetry()
   if(motion==='reduce'){
    const loss=structuredClone(before)
    Object.assign(loss.run.s,{reflect:false,sh:[0,0,0]})
    await load(loss)
    await enter()
    await end()
    await panel.waitFor()
    assert.equal(await panel.locator('h2').textContent(),'Porážka')
    await panel.locator('button',{hasText:'Zopakovať súboj'}).tap()
    await checkRetry()
    const win=structuredClone(loss)
    Object.assign(win.run.s,{burn:1,fire:[4]})
    await load(win)
    await enter()
    await end()
    await page.locator('#screen.movie').waitFor({state:'attached'})
    assert.equal((await read()).phase,boss==='keeper'?'04b':'03b')
    assert.equal((await read()).rescued.length,start.rescued.length+1)
   }
   assert.deepEqual(errors,[])
   console.log('PASS',boss,width,height,motion,frames?'frames':'canvas','touch, retry, reload during resolution, legacy save')
   await session.close()
  }
 }finally{await browser.close()}
}
test().catch(e=>{console.error(e);process.exitCode=1})
