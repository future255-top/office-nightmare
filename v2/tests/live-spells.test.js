import {test} from 'node:test'
import assert from 'node:assert/strict'
import {initialMode,presentWithFallback} from '../live/boot.mjs'
import {visibleState,targets,tracks,clipKeys} from '../live/presentation.mjs'
import {player,playbackClock} from '../live/frames.mjs'

test('Normal and direct fight links prefer live effects. Only basic opts in to frames.',()=>{
 for(const path of ['boj.html','boj-142.html','boj-143.html','hra-143.html','boj-144.html','hra-144.html','boj-145.html','hra-145.html','?boj=1']){
  const q=new URL(path,'https://game.invalid/').searchParams
  assert.equal(initialMode(q),'layered')
 }
 assert.equal(initialMode(new URLSearchParams('buffer')),'buffer')
 assert.equal(initialMode(new URLSearchParams('direct')),'direct')
 assert.equal(initialMode(new URLSearchParams('basic')),'frames')
})

test('Try all live paths before switching to images when the surface is black',async()=>{
 for(const last of ['layered','buffer','transfer','direct','frames']){
  const seen=[],dropped=[]
  const result=await presentWithFallback('layered',mode=>{
   seen.push(mode)
   if(mode!==last)throw Error('black')
  },(e,m)=>dropped.push(m))
  assert.equal(result,last)
  assert.deepEqual(seen,['layered','buffer','transfer','direct','frames'].slice(0,seen.indexOf(last)+1))
  assert.deepEqual(dropped,seen.slice(0,-1))
 }
 await assert.rejects(presentWithFallback('frames',()=>{throw Error('art')},assert.fail),/art/)
})

test('Both renderers pay a loan on the last energy bolt and count a shielded hit only at contact',()=>{
 const before={boss:80,ward:5,e:4},run={s:{boss:77,ward:0,e:3}}
 const cast={id:'a',hp:80,ward:5,at:.525,before,hits:[{at:.525,hp:77,ward:0}]}
 assert.deepEqual(visibleState(run,cast,.524),{state:run.s,hp:80,ward:5})
 assert.deepEqual(visibleState(run,cast,.525),{state:run.s,hp:77,ward:0})
 for(const rank of [1,2]){
  const loan={...cast,id:'r',at:1.505,rank,refund:rank+1,hits:[]}
  const due=rank===1?1.631:1.809
  assert.equal(visibleState(run,loan,due-.0001).state,before)
  assert.equal(visibleState(run,loan,due+.0001).state,run.s)
 }
})

test('Support bursts track the actual living recipients, including covering fire',()=>{
 const before={life:[48,0,28],sh:[0,0,0]}
 const f={id:'v',owner:0,aim:2,before}
 assert.deepEqual(targets(f),[2])
 assert.deepEqual(targets({...f,id:'A'}),[0])
 assert.deepEqual(targets({...f,id:'!0'}),[0,2])
 assert.deepEqual(clipKeys({...f,id:'!0'}),['cast-ult0'])
 assert.deepEqual(clipKeys({...f,rank:2,pos:[2,0,1]}),['cast-v-2-1'])
 assert.deepEqual(targets({...f,id:'C',after:before}),[-1])
 assert.deepEqual(targets({...f,id:'C',after:{sh:[0,0,4]}}),[-1,2])
})

test('Chronos uses distinct spells, tiers and resolved secondary hits only',()=>{
 assert.deepEqual(clipKeys({id:'a',rank:2,passive:true}),['absolute2-plus'])
 assert.deepEqual(clipKeys({id:'r',rank:1}),['loan1'])
 assert.deepEqual(clipKeys({id:'B',bonus:3}),['echo3'])
 for(const power of [0,1,2])assert.deepEqual(clipKeys({id:'!1',power}),['seal'+power])
 const u={id:'u',rank:1,hits:[{kind:'direct',at:.875}]}
 assert.deepEqual(tracks(u),[{key:'sum1',start:0}])
 u.hits.push({kind:'fire',at:1.42},{kind:'echo',at:1.89})
 assert.deepEqual(tracks(u).map(v=>v.key),['sum1','fire','echo'])
})

test('A slow image holds the current pose. Repeated timestamps pause without drifting.',async t=>{
 const nodes=[],root={append:n=>nodes.push(n)},hero={style:{}}
 const old=globalThis.document
 globalThis.document={createElement:()=>({style:{},setAttribute(){},replaceChildren(n){this.image=n}})}
 t.after(()=>{if(old)globalThis.document=old;else delete globalThis.document})
 const book={fps:24,scale:.5,clips:{loan1:{files:['a','b'],frames:[
  [0,309,140,110,152,2,2],[1,311,145,120,143,12,8]
 ]}}}
 const {promise,resolve}=Promise.withResolvers()
 const clip=player(book,{id:'r',rank:1},root,hero,()=>promise)
 clip.show(0);assert(clip.waiting());assert.equal(nodes.length,0)
 const img={src:'a',style:{},naturalWidth:2048,naturalHeight:500}
 resolve({a:img,b:{...img,src:'b'}});await clip.ready
 clip.show(0);assert(!clip.waiting())
 assert.equal(hero.style.visibility,'hidden')
 assert.equal(nodes[0].image,img)
 const first={...nodes[0].style}
 clip.show(0);assert.deepEqual(nodes[0].style,first)
 clip.show(1/24)
 assert.equal(nodes.length,1)
 assert.equal(nodes[0].image.src,'b')
 assert.equal(nodes[0].image.style.left,'-10%')
 assert(!/NaN|Infinity/.test(JSON.stringify(nodes)))
 clip.show(1);assert.equal(hero.style.visibility,'')
})

test('Canvas-free playback advances at the clip rate even when rAF stalls and cancels cleanly',()=>{
 const pending=new Map(),seen=[]
 let n=0
 function queue(fn,delay){pending.set(++n,{fn,delay});return n}
 const host={requestAnimationFrame:queue,cancelAnimationFrame:id=>pending.delete(id),
  setTimeout:queue,clearTimeout:id=>pending.delete(id),performance:{now:()=>42}}
 const clock=playbackClock(t=>seen.push(t),host)
 clock.schedule(24,0)
 assert.equal(pending.get(1).delay,42)
 pending.get(1).fn()
 assert.deepEqual(seen,[42])
 clock.schedule(24,.075)
 assert.equal(pending.size,1)
 assert.equal(pending.get(2).delay,9)
 clock.schedule()
 assert.equal(pending.size,1)
 assert.equal(pending.get(3).delay,undefined)
 clock.stop()
 assert.equal(pending.size,0)
})

test('A stalled live frame advances once and its delayed callback cannot replay a turn',()=>{
 const pending=new Map(),ticks=[]
 let id=0
 function queue(fn,delay){pending.set(++id,{fn,delay});return id}
 const host={requestAnimationFrame:queue,cancelAnimationFrame:id=>pending.delete(id),
  setTimeout:queue,clearTimeout:id=>pending.delete(id),performance:{now:()=>101}}
 const clock=playbackClock((t,late)=>ticks.push([t,late]),host)
 clock.schedule(0,0,true)
 const stalled=pending.get(1).fn
 assert.equal(pending.get(2).delay,34)
 pending.get(2).fn()
 clock.schedule(0,0,true,88)
 assert.equal(pending.get(4).delay,21)
 const oldTimer=pending.get(4).fn
 stalled()
 assert.equal(pending.size,2)
 pending.get(3).fn()
 oldTimer()
 assert.deepEqual(ticks,[[101,true],[101,false]])
 assert.equal(pending.size,0)
 clock.schedule(0,0,true)
 const stopped=pending.get(6).fn
 clock.stop();stopped()
 assert.equal(ticks.length,2)
})
