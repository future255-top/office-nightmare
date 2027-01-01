import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {session,api,hydra,play,through,reward} from './helpers4.mjs'
import {empty,install,fresh,unlockCards} from './campaign.mjs'
import {memory} from './storage.mjs'
import {submit} from './autosave.mjs'
import {delivery,deliver} from './delivery.mjs'
import {preview,restorePoint} from './recovery.mjs'
import {ks9} from './ks9.mjs'
import {K,C} from './fixture4.mjs'
import {commit} from './profile.mjs'
import {pack,importInto} from './transfer.mjs'
const cases=[]
const command=(root,n)=>({id:'cut'+n,confirmed:true,run:'trial',slot:1,time:n+200,expected:root.revision})
async function live(name,h,action){
 const root=await h.db.read()
 cases.push({name,root,apply:(db,n)=>api.step(db,command(root,n),action)})
}
await live('card',session(),play('u'))
const h=session()
await h.fight(hydra.slice(0,-2))
assert.equal((await h.path()).phase,'hydra')
await live('rescue',h,hydra.at(-2))
await live('reward',await through(1,'Elixir',0),reward(1,'v'))
await live('exchange',await through(1,'Elixir',1),{type:'exchange',slot:2})
const pending=await h.db.read()
await api.step(h.db,command(pending,301),hydra.at(-2))
const queued=await h.db.read()
assert.equal(queued.slots[0].pending[0].event.type,'clear')
cases.push({name:'delivery',root:queued,apply:db=>deliver(db,1,'trial',1)})
const order=['elixir','oracle','hex','aurora','volt','nexus','nox'],difficulty=C.contracts[1]
const base=install(empty(),1,fresh('trial',difficulty,order))
const k=structuredClone(base)
const s=k.slots[0].current
s.chapter=3
s.rescued=order.slice(0,3)
for(const hero of s.rescued)unlockCards(s.owned,s.equipped,hero)
let x=K.create('trial',difficulty)
x=K.step(x,{type:'enter',win:3,team:s.team,rescued:s.rescued,updates:s.owned})
x=K.step(K.step(x,{type:'skip'}),{type:'leave'})
s.kitchen=K.save(x)
k.slots[0].kitchen=structuredClone(s)
s.chapter=4
s.playedMs=40
k.profile=commit(k.profile,{type:'attach',mode:'campaign',slot:1,key:'fixture',run:'trial',stage:3,difficulty,lowest:difficulty}).profile
const codec=ks9(K),plan=preview(k,1,'kitchen',codec)
cases.push({name:'C2',root:k,apply:(db,n)=>restorePoint(db,plan,{id:'back'+n,time:80+n,confirm:true},codec)})
for(const kind of ['scene','conversation','turn'])cases.push({name:kind,root:base,apply:(db,n)=>
 submit(db,{...command(base,n),kind},state=>{state.playedMs+=n+1;return {state}},delivery)})
const backup=pack(base)
cases.push({name:'import',root:empty(),apply:db=>importInto(db,0,backup)})
const counts={},points=['read','before','checked','staged','after']
let total=0
for(const {name,root,apply} of cases){
 counts[name]={}
 for(const point of points){
   counts[name][point]=0
   for(let n=0;n<200;n++){
     const normal=memory(root)
     await apply(normal,n)
     const expected=await normal.read()
     const db=memory(root)
     db.failOnce(point)
     await assert.rejects(apply(db,n),new RegExp('FAULT_'+point))
     const persisted=await db.read()
     assert.deepEqual(persisted,point==='after'?expected:root)
     const reopened=memory(persisted)
     if(point!=='after')await apply(reopened,n)
     if(name==='import')await assert.rejects(apply(reopened,n),/STALE/)
     else assert.ok((await apply(reopened,n)).duplicate)
     assert.deepEqual(await reopened.read(),expected)
     counts[name][point]++;total++
   }
 }
 console.log(name,total)
}
for(let n=0;n<100;n++){
 const db=memory(base)
 const results=await Promise.allSettled([0,1].map(id=>submit(db,{...command(base,2*n+id),kind:'scene'},state=>({state}))))
 assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
 assert.equal(results.find(x=>x.status==='rejected').reason.message,'STALE')
 assert.equal((await db.read()).slots[0].receipts.length,1)
}
assert.equal(total,10000)
const report={store:'memory',total,counts,races:100}
if(process.argv.includes('--record'))writeFileSync('faults4.json',JSON.stringify(report,null,2)+'\n')
