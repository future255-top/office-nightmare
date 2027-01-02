import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as deps from './fixture4.mjs'
import * as Book from './.inputs/mp4/docs/content/kitchen-story/discovery-book.mjs'
import * as Guide from './.inputs/mp4/docs/content/kitchen-story/handbook.mjs'
import {cards} from './catalog.mjs'
import {learning4} from './study4.mjs'
import {session,play,options,hydra,advance,reward,keeper} from './helpers4.mjs'
import {drain} from './delivery.mjs'
const table=n=>readFileSync('.inputs/mp4/docs/simulations/b8-campaign/'+n+'.md','utf8')
const rows=Book.recipesFrom({cards,base:table('KOMBA'),secret:table('TAJNE'),reward:table('ODMENOVE_KOMBA')})
const api=learning4({...deps,Book,Guide},rows)
test('MP44 separate revisions, confirmed book and one speech owner',async()=>{
 let h=session(options(1,'Hex',3),'learn',api)
 const read=async kind=>{
   const expected=(await h.db.read()).revision
   const cmd={confirmed:true,run:'learn',slot:1,expected,time:expected,id:'read'+expected}
   const r=await api.consume(h.db,cmd,kind)
   h=await h.reload()
   assert.ok((await api.consume(h.db,cmd,kind)).duplicate)
   await drain(h.db,1,'learn')
   return r.output
 }
 const cmd=await h.act(play('g'))
 assert.equal((await read('hint')).id,'goal')
 assert.equal(await read('hint'),null)
 assert.ok((await read('guide')).some(x=>x.id==='hand'))
 await h.act(play('p'))
 await h.act(play('a'))
 h=await h.reload()
 assert.ok((await api.step(h.db,cmd,play('g'))).duplicate)
 const x=(await h.state()).study
 assert.equal(x.seq,3)
 assert.equal(x.tutor.window,1)
 assert.equal(x.view.seq,3)
 assert.equal(x.book[46].triggered,false)
 assert.ok(x.book[10].refunded)
 assert.deepEqual(api.known(await h.state()),[])
 await h.act(play('v'))
 await h.act(play('end'))
 h=await h.reload()
 const y=(await h.state()).study
 assert.equal(y.book[46].triggered,true)
 assert.equal(y.book[46].refunded,false)
 assert.equal((await h.db.read()).profile.log.filter(e=>e.type==='guide').length,1)
})
test('MP44 two real fights reset BD seq independently, persisted discoveries',async()=>{
 let h=session(options(),'second',api)
 await h.fight(hydra)
 await h.until('prize1')
 await h.act(reward(1,'v'))
 await h.act(advance)
 await h.act(keeper[1][0])
 let x=(await h.state()).study
 assert.ok(x.seq>20)
 assert.equal(x.view.seq,1)
 assert.equal(x.tutor.seq,x.seq)
 h=await h.reload()
 await h.fight(keeper[1].slice(1))
 const s=await (await h.reload()).state()
 assert.deepEqual(api.known(s).map(x=>x.id),(await h.path()).discoveries.toSorted((a,b)=>a-b))
})
test('MP44 restored BD cursor returns each live line only once',async()=>{
 let h=session(options(),'voices',api)
 const seen=[]
 for(const action of hydra){
   if((await h.path()).phase!=='hydra')break
   await h.act(action)
   const {bd}= (await h.state()).study
   if(bd.ids.length===bd.cursor)continue
   const expected=(await h.db.read()).revision
   const cmd={confirmed:true,run:'voices',slot:1,expected,time:expected,id:'bd'+expected}
   const r=await api.consume(h.db,cmd,'line')
   h=await h.reload()
   assert.ok((await api.consume(h.db,cmd,'line')).duplicate)
   if(r.output){
     seen.push(r.output.id)
     assert.equal((await h.state()).study.bd.cursor,bd.cursor+1)
   }
 }
 assert.ok(seen.length>0)
 console.log({spoken:seen.length})
})
