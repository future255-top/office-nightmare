import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {artwork,battleImages,within,exitStory,checkFrame} from '../live/boot.mjs'

test('Do boja hands off once, after the iframe click returns',()=>{
 const history=[],queue=[]
 const leave=exitStory(()=>history.push('cleanup'),fight=>history.push(fight),assert.fail,fn=>queue.push(fn))
 leave(true);leave(true);leave(false)
 assert.deepEqual(history,[])
 assert.equal(queue.length,1)
 queue.shift()()
 assert.deepEqual(history,['cleanup',true])
})
test('Cancel never starts a fight. Transition errors are reported.',()=>{
 const events=[]
 const leave=exitStory(()=>{},fight=>events.push(fight),assert.fail,f=>f())
 leave(false);leave(true)
 const broken=exitStory(()=>{},()=>{throw Error('load')},e=>events.push(e.message),f=>f())
 broken(true)
 assert.deepEqual(events,[false,'load'])
})
test('A missing image rejects, then a fresh request can succeed without decode()',async()=>{
 let broken=true
 class Image{
  set src(value){
   this.naturalHeight=this.naturalWidth=32
   queueMicrotask(()=>broken&&value.endsWith(artwork.canvas.cards)?this.onerror():this.onload())
  }
  removeAttribute(){}
 }
 await assert.rejects(battleImages(Image),e=>e.message.includes(artwork.canvas.cards))
 broken=false
 const art=await battleImages(Image)
 assert.deepEqual(Object.keys(art).sort(),Object.keys(artwork.canvas).sort())
 assert(art.office&&art.arena&&art.elixir)
 assert(art.floor&&art.rig&&art.victory&&art.ulti&&art.cards)
})
test('A non-responding resource cannot block the game indefinitely',async()=>{
 await assert.rejects(within(new Promise(()=>{}),10,'deadline'),/deadline/)
})
test('A black, transparent or lost drawing surface fails the opening frame check',()=>{
 const g={canvas:{width:960,height:540},getImageData:()=>({data:[0,0,0,255,255,255,255,0]})}
 assert.throws(()=>checkFrame(g),/nevykreslilo/)
 g.getImageData=()=>({data:[5,112,31,255]})
 checkFrame(g)
 g.isContextLost=()=>true
 assert.throws(()=>checkFrame(g),/prerušil/)
})
test('The worker can serve the prologue iframe and both entry links offline',async()=>{
 const paths=['hra-145.html','boj-145.html','hra-144.html','boj-144.html','hra-143.html','boj-143.html','hra-142.html','boj-142.html','index.html','story02/index.html','boj.html','hra-141.html']
 const scope='https://game.invalid/preview/'
 const worker=readFileSync(new URL('../src/offline-worker.js',import.meta.url),'utf8')
 const events={}
 runInNewContext(worker,{
  __RELEASE__:'test',__FILES__:paths,URL,
  self:{registration:{scope},addEventListener:(type,fn)=>events[type]=fn},
  caches:{open:async()=>({match:async url=>url})},
  fetch:()=>assert.fail('network')
 })
 for(const path of [...paths,'unrelated.html']){
  let response
  events.fetch({request:{mode:'navigate',method:'GET',url:scope+path+'?version=141'},respondWith:r=>response=r})
  assert.equal(await response,paths.includes(path)?scope+path:undefined)
 }
})

test('The independent image mode can load when the original card atlas and rig cannot',async()=>{
 const paths=[]
 class Image{
  set src(value){
   paths.push(value)
   this.naturalHeight=this.naturalWidth=32
   queueMicrotask(()=>this.onload())
  }
 }
 const art=await battleImages(Image,artwork.images)
 assert(art.figures&&art.floor&&art.cards&&art.victory)
 assert(!paths.some(path=>/rig-|cards-15|ulti/.test(path)))
 assert.equal(paths.length,4)
})
