// node v2/campaign/test-passive-browser.cjs dist
// Use a fresh browser context with generated campaign inputs only.
const assert=require('node:assert/strict')
const {resolve}=require('node:path')
const {pathToFileURL}=require('node:url')
const {chromium}=require('playwright')
const url=pathToFileURL(resolve(process.argv[2]||'dist','index.html')).href
const one='Pasívna schopnosť',all='Pasívne schopnosti'

async function fits(button,label){
 assert.equal(await button.textContent(),label)
 assert(await button.evaluate(b=>{
  const r=b.getBoundingClientRect(),range=document.createRange()
  range.selectNodeContents(b)
  const t=range.getBoundingClientRect()
  return r.width>0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1&&
   range.getClientRects().length===1&&t.left>r.left&&t.right<r.right&&t.top>=r.top&&t.bottom<=r.bottom&&
   b.scrollWidth<=b.clientWidth+1&&b.scrollHeight<=b.clientHeight+1
 }),label+' does not fit')
}

async function test(){
 const p=await import('./path.mjs'),{order,info}=await import('./catalog.mjs')
 const {testHydra,testKeeper}=await import('../live/replay.mjs')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_EXECUTABLE||undefined})
 try{
  for(const [width,height,run,frames] of [[640,360,testHydra(),true],[844,390,testKeeper(),false],[1280,720,testHydra(),false]]){
   const session=await browser.newContext({hasTouch:true,isMobile:true,viewport:{width,height},reducedMotion:'reduce',serviceWorkers:'block'})
   const page=await session.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   page.setDefaultTimeout(7500)
   if(frames)await page.addInitScript(()=>{
    HTMLCanvasElement.prototype.getContext=()=>null
    HTMLCanvasElement.prototype.transferControlToOffscreen=undefined
   })
   const tap=act=>page.locator('[data-act="'+act+'"]').tap()
   const start=p.migrate(run)
   assert(p.ready(start))
   await page.goto(url)
   await page.evaluate(([key,s])=>localStorage.setItem(key,JSON.stringify(s)),[p.checkpoint,start])
   await page.reload()
   await tap('guide')
   const guide=page.locator('.guide-grid article').filter({hasText:all})
   assert.equal(await guide.locator('h2').textContent(),all)
   assert((await guide.locator('p').textContent()).includes(all))
   await tap('back')
   await tap('heroes')
   for(const name of order){
    await tap('hero:'+name)
    const tab=page.locator('[data-act="skill:passive"]')
    await fits(tab,one)
    await tap('skill:ult')
    await tab.tap()
    assert.equal(await page.locator('.description .meta').textContent(),one)
    assert.equal(await page.locator('.description h2').textContent(),info(name).passive)
    await tap('back')
   }
   await tap('back')
   await tap('continue')
   const button=page.getByRole('button',{name:all,exact:true})
   await button.waitFor()
   await fits(button,all)
   const saved=()=>page.evaluate(key=>localStorage.getItem(key),p.checkpoint)
   const before=await saved()
   await button.tap()
   assert.equal(await button.getAttribute('aria-expanded'),'true')
   const rows=page.locator('#passiveList20 strong')
   assert.equal(await rows.count(),3)
   const text=await rows.allTextContents()
   for(const name of p.partyFor(start))assert(text.some(t=>t.includes(name)&&t.includes(info(name).passive)))
   await button.tap()
   assert.equal(await button.getAttribute('aria-expanded'),'false')
   assert(await page.locator('#passiveList20').isHidden())
   assert.equal(await saved(),before)
   assert.deepEqual(errors,[])
   console.log('PASS',width,height,order.length,'profiles, guide and team toggle',run.s.b?'Keeper':'Hydra',
    await page.locator('.image142').count()?'frames':'canvas')
   await session.close()
  }
 }finally{await browser.close()}
}
test().catch(error=>{console.error(error);process.exitCode=1})
