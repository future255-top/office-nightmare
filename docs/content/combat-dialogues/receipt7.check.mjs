import test from 'node:test'
import assert from 'node:assert/strict'
import {p,load,memory,firewallLines,auditorLines} from './fixtures7.mjs'
import {readBattle7} from './receipt7.mjs'
for(const stage of [8,9])test('BD68 · live primary, preview, move and stale callback B0'+stage,()=>{
 const {base:prior,opening:state}=load('base0')[stage],db=memory(state)
 const x={source:'commit',prior,state,stage},r=readBattle7(p,db,x)
 assert.equal(r.offset,0)
 assert.equal(r.after.last,null)
 assert.equal(readBattle7(p,db,{...x,source:'preview'}),null)
 const move=(stage===8?firewallLines:auditorLines)[0].line[0]
 const current=(stage===8?p.commitFirewall:p.commitAuditor)(db,state,move)
 const next={...x,prior:state,state:current,move}
 assert.ok(readBattle7(p,db,next))
 assert.deepEqual(current.run.s,state.run.s)
 assert.equal(readBattle7(p,db,x),null)
 assert.equal(readBattle7(p,db,{...next,move:['end']}),null)
 assert.equal(readBattle7(p,db,{...next,prior:{...state,campaignNo:7}}),null)
 db.slots.delete(p.checkpoint)
 assert.equal(readBattle7(p,db,next),null)
})
