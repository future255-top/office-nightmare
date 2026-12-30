import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {boardReserve,fullBoard} from '../live/boot.mjs'
import {pacing} from '../live/pacing.mjs'
import {glowSheet,register,ornament,economical,softLight,cycle,ornamentHz,region,palette} from '../live/ambient.mjs'
import {storyChoice} from '../live/story-choice.mjs'
import {playbackClock} from '../live/frames.mjs'
import {createGameAudio} from '../src/game/game-audio.js'

test('Idle 30 and live 60 use the same elapsed time on different displays',()=>{
 for(const refresh of [60,90,120,144])for(const active of [false,true]){
  const p=pacing(),times=[]
  for(let n=0;n<refresh*4;n++){
   const stamp=n*1000/refresh
   if(p.ready(stamp,active))times.push(stamp)
  }
  assert.equal(times.length,(active?60:30)*4)
  assert(Math.abs(times.slice(1).reduce((sum,t,i)=>sum+p.elapsed(t-times[i]),0)-times.at(-1)/1000)<1e-6)
 }
})

test('Isolated stalls never queue redraws, sustained load has a long recovery threshold',()=>{
 const p=pacing()
 assert(p.ready(0,false))
 assert(!p.ready(9,false))
 assert(p.ready(10,true))
 assert(p.ready(1310,true))
 assert.equal(p.elapsed(1300),1/30)
 p.observe(1300,5,true)
 assert(!p.eco)
 for(let i=0;i<7;i++)p.observe(33.33,20,true)
 assert(p.eco)
 p.reset()
 assert(p.eco)
 assert(p.ready(10,true))
 assert(!p.ready(27,true))
 assert(p.ready(43,true))
 for(let i=0;i<120;i++)p.observe(33,6,true)
 assert(p.eco)
 for(let i=0;i<32;i++)p.observe(33,6,true)
 assert(!p.eco)
 for(let i=0;i<60;i++)p.observe(16.67,6,true)
 assert(!p.eco)
})

test('The watchdog leaves room for 30 Hz, one callback wins, hide cancels both',()=>{
 const pending=new Map(),ticks=[]
 let id=0
 const put=(fn,delay)=>{pending.set(++id,{fn,delay});return id}
 const drop=id=>pending.delete(id)
 const host={requestAnimationFrame:put,cancelAnimationFrame:drop,setTimeout:put,clearTimeout:drop,performance:{now:()=>200}}
 const timer=playbackClock((...args)=>ticks.push(args),host)
 timer.schedule(0,0,85,191)
 assert.equal(pending.get(2).delay,76)
 const stale=pending.get(2).fn
 pending.get(1).fn(195)
 stale()
 assert.deepEqual(ticks,[[200,false,195]])
 timer.schedule(0,0,85,199)
 const resume=pending.get(3).fn
 timer.stop();resume(395)
 assert.equal(ticks.length,1)
 assert.equal(pending.size,0)
})

test('One throttled refresh engages the 30 Hz timer and never double-paints a late refresh',()=>{
 const p=pacing()
 assert.equal(p.timeout,55)
 assert(p.ready(0,true))
 for(let i=0;i<30;i++){
  const stamp=55+34*i
  assert(p.ready(stamp,true,true))
  assert.equal(p.timeout,1000/30)
  assert(!p.ready(stamp+3,true))
 }
 for(let i=1;i<=4;i++)assert(p.ready(55+34*(29+i),true))
 assert.equal(p.timeout,55)
 p.reset()
 assert.equal(p.timeout,55)
})

test('Every ornament fits the sheet and follows the exact moving hand even in low detail',()=>{
 assert(glowSheet.endsWith('.webp'))
 const cells=new Set()
 for(let f=0;f<cycle*ornamentHz;f++)for(let id=0;id<3;id++){
  const [x,y,n]=region(id,f)
  assert(x+n<=2016&&y+n<=2040)
  cells.add(x+','+y)
 }
 assert.equal(cells.size,720)
 let last
 const g={globalAlpha:.45,save(){},restore(){},drawImage(...args){last=args}}
 assert(!ornament(g,{},1,0))
 register(g,{},true,{height:1320})
 assert(economical(g))
 for(const id of [0,1,2]){
  const place=(x,y)=>{const a=[x,y];assert(ornament(g,{hand:a,palmR:a,palmL:a},id,2.4));return last}
  const a=place(122,250),b=place(535,187)
  assert.equal(b[5]-a[5],413);assert.equal(b[6]-a[6],-63)
 }
 assert(!ornament(g,{lift:1},1,0))
 for(const colour of palette){
  assert(softLight(g,50,73,9,colour,.68))
  assert.equal(g.globalAlpha,.45)
  assert.deepEqual(last.slice(-4),[41,64,18,18])
 }
 assert(!softLight(g,0,0,33,'0,0,0',1))
 assert(!softLight(g,0,0,320,palette[0],1))
})

test('Switching a rescue touches only the changed selections and keeps accessible focus',()=>{
 const source=`<style></style><script>frameImage.onload=()=>{}
 function switchTo(name){for(let b of $('list').children)b.setAttribute('aria-pressed',String(b.getAttribute('aria-label')===name));}</script>`
 const html=storyChoice(source)
 assert(html.includes('-webkit-tap-highlight-color:transparent'))
 assert(html.includes('.hero:focus-visible .gem'))
 assert(html.includes('.hero strong{clip-path:polygon('))
 let writes=0
 const children=Array.from({length:7},(_,i)=>({pressed:'false',getAttribute(k){return k==='aria-label'?String(i):this.pressed},setAttribute(k,value){assert.equal(k,'aria-pressed');this.pressed=value;writes++}}))
 const select=runInNewContext(html.split('<script>')[1].split('</script>')[0]+';switchTo',{frameImage:{},$:()=>({children})})
 for(let i=0;i<7;i++){
  select(String(i));select(String(i))
  assert.equal(writes,1+2*i)
  assert.deepEqual(children.map(c=>c.pressed),children.map((_,j)=>String(i===j)))
 }
 assert.throws(()=>storyChoice('missing'))
})

test('Prologue preparation shares one load and retries on a cold failure',async()=>{
 let visits=0
 const storage=boardReserve(async()=>{if(!visits++)throw Error('offline');return {id:visits}})
 assert.equal(await storage.prepare(),null)
 const [first,second,entry]=await Promise.all([storage.prepare(),storage.prepare(),storage.get()])
 assert.equal(first,second);assert.equal(entry,first);assert.equal(entry.id,2)
 assert.equal(visits,2)
})

test('Packed bodies do not also decode the source images and a missing sheet falls back to the original rig',async()=>{
 const packed=await fullBoard(false,async (_,files)=>files,null)
 assert(packed.tiles&&packed.room&&packed.fire&&packed.glows&&packed.down.length===4)
 for(const name of ['arena','keeper','elixir'])assert(!(name in packed))
 const backup=await fullBoard(false,async (_,files)=>{
  if(files.glows||files.tiles||files.fire)throw Error('Missing local sheet')
  return files
 },null)
 assert(backup.keeper&&backup.arena&&backup.elixir&&backup.down.length===4)
 assert(!backup.tiles&&!backup.glows&&!backup.fire)
 const frames=await fullBoard(true,async (_,files)=>files,null)
 assert(frames.figures&&frames.keeper&&!frames.rig&&!frames.tiles)
})

test('Live music unlock does not start a batch of obsolete voice and effect decodes',async()=>{
 const names=[]
 class Context{resume(){return Promise.resolve()}close(){return Promise.resolve()}}
 const audio=createGameAudio({preload:false,AudioClass:null,Context,fetcher:f=>{names.push(f);return {ok:false}}})
 audio.unlock();audio.setScene('battle')
 await Promise.resolve()
 assert.deepEqual(names,[])
 audio.play('ui_confirm','ui')
 await Promise.resolve()
 assert.deepEqual(names,['./audio/ui_confirm.ogg'])
 audio.dispose()
})
