import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {load,state,path,command,memory,P} from './meeting6.mjs'
import {api,auditorLines,firewallLines} from './route7.mjs'
const out=[]
function record(caseId,root,routeId,result,slot=1,info={}){
 const p=path(root,slot),s=state(root,slot),log=s.path5.log
 const phase=p.phase
 const frame=phase==='room2'?null:phase.startsWith('auditor')?P.currentAuditor(p):
   phase==='meetingDone'?P.currentMeeting(p):P.currentFirewall(p)
 out.push({caseId,seed:p.run.seed,difficulty:p.difficulty,slot,phase,attempt:frame?.attempt??null,
   step:s.path5.origin.log.length+log.length,committed:true,owner:'MP',result,routeId,
   run:s.run,revision:root.revision,eventId:log.at(-1).id,team:s.team,branch:p.claims.slice(4),
   engine:'ceacac8410bd3392b98ac07d5c07d1070250ebfa',...info})
}
for(const i of [0,1,2]){
 const key='elixir47-'+i+'-fixture-B'
 record('meeting-settled',load('base7'+i),key,'manual')
 for(const [stage,slug,line] of [[8,'firewall',firewallLines[i]],[9,'auditor',auditorLines[i]]]){
   const root=load('step'+stage+'-'+i+'-0'),p=path(root)
   const frame=stage===8?P.currentFirewall(p):P.currentAuditor(p)
   assert.deepEqual(frame.choice.team,line.team)
   record(slug+'-open',root,key,frame.announcement.name,1,{turn:frame.battle.heroes.turn})
   if(stage===9){
     const idx=line.line.findIndex(m=>m[1]==='hex')
     assert.ok(idx>=0)
     const accepted=load('step9-'+i+'-'+(idx+1))
     assert.ok(P.currentAuditor(path(accepted)).battle.hexUsed)
     record('hex-objection',accepted,key,'accepted')
   }else record('firewall-prize',load('prize8'+i),key,'manual-pending')
   const settled=load(slug+'Done'+i)
   record(slug+'-settled',settled,key,stage===8?'manual':'automatic',1,
     stage===9?{reserve:P.auditorVictory(path(settled)).free}:{})
 }
}
for(const n of [8,9]){
 const id=n===8?'firewall-retry':'auditor-retry'
 const key='elixir47-0-loss'+n
 record(id,load('loss'+n),key,'loss')
 record(id,load('retry'+n),key,'energy')
}
const replay='elixir47-1-demo-aB'
record('return-room2',load('back7'),replay,'confirmed',2)
record('replay-settled',load('rewin7'),replay,'same claims',2,{reserve:P.auditorVictory(path(load('rewin7'),2)).free})
const root=load('prize80'),cmd=command(root),db=memory(root)
const action=['commitFirewallReward',P.firewallRewards(path(root))[0]]
const key='elixir47-0-cas'
db.failOnce('staged')
await assert.rejects(api.step(db,cmd,action),/FAULT_staged/)
assert.deepEqual(await db.read(),root)
record('write-fault',root,key,'staged',1,{step:state(root).path5.origin.log.length+state(root).path5.log.length+1,eventId:cmd.id,committed:false})
const step=out.at(-1).step
await api.step(db,cmd,action)
record('write-fault',await db.read(),key,'accepted',1,{step:step+1})
assert.ok((await api.step(db,cmd,action)).duplicate)
record('write-repeat',await db.read(),key,'duplicate',1,{step:step+2,committed:false})
assert.equal(new Set(out.map(r=>r.caseId)).size,13)
assert.equal(out.length,30)
writeFileSync(join(process.env.ON_CACHE,'trace7.jsonl'),out.map(x=>JSON.stringify(x)).join('\n')+'\n')
console.log('PASS',out.length,'checkpoints')
