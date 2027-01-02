import test from 'node:test'
import assert from 'node:assert/strict'
import {api,go,auditorLines} from './route7.mjs'
import {P,state,path,command,memory,load,save} from './meeting6.mjs'
import {buffer} from './sources5.mjs'
const act=m=>['commitAuditor',m],hex=act(['end','hex'])
test('manual waiver, plain end, rejected, lost acknowledgement and re-entry',async()=>{
 const route=auditorLines[0].line,idx=route.findIndex(m=>m[1]==='hex')
 const r=load('step9-0-'+idx),cmd=command(r),db=memory(r)
 const s=load('step9-0-0')
 await assert.rejects(go(memory(s),hex))
 const ordinary=await go(memory(r),act(['end']))
 assert.equal(P.currentAuditor(ordinary).battle.hexUsed,false)
 const prior=P.currentAuditor(path(r))
 assert.ok(prior.announcement.bonus>0)
 for(const point of ['before','checked','staged','after']){
   db.failOnce(point)
   await assert.rejects(api.step(db,cmd,hex),new RegExp('FAULT_'+point))
   assert.deepEqual(await db.read(),point==='after'?load('step9-0-'+(idx+1)):r)
 }
 const written=await db.read(),boot=memory(written)
 assert.ok((await api.step(boot,cmd,hex)).duplicate)
 await assert.rejects(go(boot,hex))
 assert.deepEqual(await boot.read(),written)
 const f=P.currentAuditor(api.restore(state(written)))
 assert.equal(f.battle.hexUsed,true)
 assert.deepEqual(f.battle.opening.recent,P.currentAuditor(ordinary).battle.opening.recent)
 let p=path(written),ref=buffer(p)
 for(let j=0;j<35&&P.currentAuditor(p).battle.outcome==='active';j++){
   const q=P.commitAuditor(ref,p,['end'])
   p=await go(boot,act(['end']))
   assert.deepEqual(P.currentAuditor(api.restore(state(await boot.read()))),P.currentAuditor(q))
 }
 assert.equal(P.currentAuditor(p).battle.outcome,'loss')
 assert.ok(P.currentAuditor(p).battle.hexUsed)
 save('loss9',await boot.read())
 await assert.rejects(go(boot,act(['retry',['volt','aegis','ember'],{},'energy'])))
 const another=P.auditorRetryOptions(p).find(t=>t.join()!==f.choice.team.join())
 const retry=await go(boot,act(['retry',another,{},'energy']))
 const next=P.currentAuditor(retry)
 assert.equal(next.attempt,1)
 assert.equal(next.battle.hexUsed,false)
 assert.equal(next.battle.heroes.energy,6)
 assert.ok(another.includes('hex'))
 save('retry9',await boot.read())
})
