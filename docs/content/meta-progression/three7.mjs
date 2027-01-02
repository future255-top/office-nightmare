import assert from 'node:assert/strict'
import {api,go,offer7} from './route7.mjs'
import {load,save,state,path,memory,command,P,meetingLines,open,team,play,pick} from './meeting6.mjs'
import lines from './lines7.json' with {type:'json'}
export async function playTo(db,slot,n,again=false){
 const i=slot-1,{fw,au}=lines[i]
 const get=async()=>path(await db.read(),slot),send=a=>go(db,a,slot)
 if(again){
   const t=meetingLines[i].team
   if(P.kitchenState(await get()).team.join()!==t.join())await send(team(t))
   await send(open)
 }
 if((await get()).phase.startsWith('meeting')&&(await get()).phase!=='meetingDone'){
   for(const m of meetingLines[i].line.slice((await get()).meetingLog?.events.length??0))await send(play(m))
 }
 if((await get()).phase==='free7'){
   assert.ok(!again)
   await send(pick(offer7(await get(),i)))
 }
 assert.equal((await get()).phase,'meetingDone')
 if(n===7)return
 await send(['confirmFirewall',fw.team,{}])
 for(const move of fw.line)await send(['commitFirewall',move])
 if((await get()).phase==='prize8'){
   assert.ok(!again)
   await send(['commitFirewallReward',P.firewallRewards(await get())[0]])
 }
 assert.equal((await get()).phase,'firewallDone')
 if(n===8)return
 await send(['confirmAuditor',au.team,{}])
 for(const move of au.line)await send(['commitAuditor',move])
 assert.equal((await get()).phase,'auditorDone')
}
export async function prepare(){
 const db=memory(load('three6'))
 for(const slot of [2,1,3]){
   await playTo(db,slot,slot===2?9:slot===1?8:7)
   console.log(slot,'demo position',path(await db.read(),slot).phase)
 }
 save('three7',await db.read())
 for(const slot of [1,2,3]){
   const fork=memory(load('three6'))
   // For slot 2 the existing B07 selection is retained. The other slots
   // use the first B branch, exactly as in the alternative line generator.
   if(slot!==2)await playTo(fork,slot,7)
   const {fw,au}=lines[slot-1],send=a=>go(fork,a,slot)
   await send(['confirmFirewall',fw.team,{}])
   save('return8-'+slot,await fork.read())
   for(const m of fw.line)await send(['commitFirewall',m])
   await send(['commitFirewallReward',P.firewallRewards(path(await fork.read(),slot))[0]])
   await send(['confirmAuditor',au.team,{}])
   save('return9-'+slot,await fork.read())
   console.log('prepared',slot)
 }
}
