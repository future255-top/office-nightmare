import assert from 'node:assert/strict'
import {engine,buffer,deps} from './sources5.mjs'
import {load,save,state,path,P,memory,command,meetingLines} from './meeting6.mjs'
import {ledger5} from './ledger5.mjs'
import {drain} from './delivery.mjs'
import {pathToFileURL} from 'node:url'
export const {firewallLines}=await engine('campaign/firewall-lines')
export const {auditorLines}=await engine('campaign/auditor-lines')
export const full={...deps,Firewall:await engine('campaign/firewall-opening'),Auditor:await engine('campaign/auditor-opening')}
export const api=ledger5(full)
export const offer7=(p,i)=>P.meetingRewards(p).find(c=>c.branch==='B'&&(i!==1||c.key==='h'))
export async function go(db,a,slot=1,host=api){
 const c=command(await db.read(),slot)
 const out=await host.step(db,c,a)
 assert.equal(out.duplicate,false)
 await drain(db,slot,c.run)
 return path(await db.read(),slot)
}
export async function walk(i,n){
 const fw=n===8,tag=fw?'Firewall':'Auditor',route=(fw?firewallLines:auditorLines)[i]
 const db0=memory(load((fw?'free7':'firewallDone')+i))
 if(fw)await go(db0,['commitMeetingReward',offer7(path(await db0.read()),i)])
 let r=await db0.read(),p=path(r)
 if(fw)save('base7'+i,r)
 const ref=buffer(p),read=P['current'+tag]
 const actions=[['confirm'+tag,route.team,{}],...route.line.map(m=>['commit'+tag,m])]
 for(const [j,a] of actions.entries()){
   const [op,...params]=a
   const direct=P[op](ref,p,...params)
   assert.ok(direct,JSON.stringify(a))
   const db=memory(r)
   await go(db,a)
   r=JSON.parse(JSON.stringify(await db.read()))
   const s=state(r)
   p=api.restore(s)
   assert.deepEqual(p,JSON.parse(JSON.stringify(direct)))
   const f=read(p)
   assert.deepEqual(f,read(direct))
   assert.equal(s.chapter,n)
   assert.deepEqual(s.team,route.team)
   assert.equal(s.rescued.length,7)
   if(!j)assert.equal(f.battle.heroes.hand.length,5)
   save('step'+n+'-'+i+'-'+j,r)
   if(j%25===0)console.log(n,i,j,p.phase)
 }
 assert.equal(p.phase,fw?'prize8':'auditorDone')
 if(fw&&i===1)assert.equal(read(p).turns,33)
 assert.equal(r.profile.runs.find(x=>x.id===state(r).run).stage,n)
 save(p.phase+i,r)
 if(fw){
   const db=memory(r),reward=P.firewallRewards(p)[0]
   const q=await go(db,['commitFirewallReward',reward])
   assert.deepEqual(q,P.commitFirewallReward(ref,p,reward))
   assert.equal(q.phase,'firewallDone')
   save(q.phase+i,await db.read())
 }
 console.log('verified',n,i,actions.length,read(p).battle.heroes.turn)
}
if(pathToFileURL(process.argv[1]).href===import.meta.url){
 for(const i of [0,2,1])for(const n of [8,9])await walk(i,n)
}
