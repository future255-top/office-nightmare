import test from 'node:test'
import assert from 'node:assert/strict'
import {P,C,Live,local,json} from './fixture4.mjs'
import {session,connect,options,hydra,keeper,play,reward,advance} from './helpers4.mjs'
import {memory} from './storage.mjs'
const covered=new Set()
let count=0
async function mirror(start,steps){
 let h=start,p=await h.path()
 const db=local()
 for(const a of steps){
   if(!['keeper','hydra'].includes(p.phase))break
   // The reference never restores a snapshot and never uses the save adapter.
   const f=Live.action(Live.context(p.run),p.run.s,a.op,a.aim)
   assert.ok(f,a.op)
   p=P.saveTurn(p,{...p.run,s:f.after})
   const s=p.run.s
   for(const [k,v] of Object.entries({loan:s.loan,shield:s.sh.some(Boolean),burn:s.fire.length,
     charge:s.charge,plays:s.combos.plays.length,armed:s.combos.armed,secret:s.combos.secret,late:s.late}))
     if(v)covered.add(k)
   await h.act(a)
   const raw=json(await h.db.read())
   h=connect(memory(raw),1)
   const stored=await h.path()
   assert.ok(P.writeSave(db,stored))
   assert.deepEqual(P.readSave(db),json(p))
   assert.deepEqual(stored,json(p))
   count++
 }
 return h.reload()
}
for(const [i,d] of C.contracts.entries())test('MP40 every committed action '+d,async()=>{
 let h=await mirror(session(options(i)),hydra)
 await h.until('prize1')
 await h.act(reward(1,i?'v':'a'))
 await h.act(advance)
 h=await mirror(await h.reload(),keeper[i])
 assert.equal((await h.path()).phase,'04b')
})
test('MP40 real deferred block, secret 46 and discovery persistence',async()=>{
 let h=await mirror(session(options(1,'Hex',3)),['g','p','a'].map(k=>play(k)))
 const s=await h.path()
 assert.deepEqual(s.discoveries,[10,46])
 assert.equal(s.run.s.combos.armed,true)
 h=await mirror(h,[play('v'),play('end')])
 assert.equal((await h.path()).run.s.combos.armed,false)
 assert.equal((await h.path()).run.s.combos.secret,46)
 console.log({count,covered:[...covered]})
 for(const k of ['loan','shield','burn','charge','plays','armed','secret','late'])assert.ok(covered.has(k),k)
})
