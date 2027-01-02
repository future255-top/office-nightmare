import assert from 'node:assert/strict'
import {p,meetingLines,firewallLines,auditorLines} from './fixtures7.mjs'
import {session7} from './session7.mjs'
// Path has neither slot nor ledger revision. Local callback IDs are explicitly scoped.
export function observer7(){
 const traces=[],fights=[]
 const i=+process.argv[2]
 const teams=[meetingLines[i],firewallLines[i],auditorLines[i]].map(x=>x.team)
 let v,fight,checks=0
 function trace(x,caseId,result,extra={},committed=true){
  const {route,stage,state,r,index}=x,log=state[stage===9?'auditorLog':stage===8?'firewallLog':'meetingLog']
  traces.push({caseId,seed:state.run.seed,difficulty:state.difficulty,slot:null,phase:state.phase,
   attempt:r?.after.attempt??0,step:log?.events.length??0,committed,owner:'Path',result,
   routeId:'Elixir47-'+i+'-'+route,revision:null,eventId:null,localIndex:index,
   version:'ceacac8410bd3392b98ac07d5c07d1070250ebfa',stage,
   team:r?.after.battle.heroes.team.map(h=>h.id)??teams[stage-7]??null,
   claims:state.claims.slice(4),...extra})
 }
 return {
  reject(x){trace(x,x.reason,'rejected',{},false)},
  commit(x){
   const {stage,route,state,r,index,op}=x
   if(!r){
    if(state.phase==='meetingDone')trace(x,'meeting-settled',route==='straight'?'chosen':'restored')
    if(state.phase==='firewallDone')trace(x,'firewall-settled','chosen')
    if(!stage)trace(x,'return-room2','returned')
    return
   }
   const cfg={stage,run:route,slot:i+1,seed:47+i}
   if(!r.offset)v=session7(cfg)
   const {battle,attempt}=r.after
   const meta={...cfg,revision:index,eventId:route+'/'+index,owner:'free',
    reward:battle.outcome==='win',alive:battle.heroes.team.filter(t=>t.hp>0).map(t=>t.id)}
   const a=v.accept(r,meta)
   assert.ok(a,JSON.stringify([route,index,op,r.offset,r.branch===v.save()?.branch]))
   assert.equal(v.accept(r,meta),null)
   checks++
   if(!r.offset||r.reset){
    fight={route,stage,attempt,team:battle.heroes.team.map(t=>t.id),log:[]}
    fights.push(fight)
    trace(x,(stage===8?'firewall':'auditor')+(r.reset?'-retry':'-open'),r.reset??'confirmed',
     {intent:r.after.announcement.name,aid:r.after.aid})
   }
   const lines=Array.from({length:a.count},(_,index)=>v.next({...meta,index}))
   assert.ok(lines.every(l=>l?.text))
   assert.equal(v.next({...meta,index:a.count}),null)
   if(battle.outcome!=='active')assert.equal(lines.length,0)
   if(a.event.objection==='accepted'){
    assert.equal(r.after.last.result.strike.bonus,0)
    trace(x,'hex-objection','accepted',{waived:a.event.waived})
   }
   if(state.phase==='prize8')trace(x,'firewall-prize','offered')
   if(state.phase==='firewallDone')trace(x,'firewall-settled','restored')
   if(state.phase==='auditorDone')trace(x,route==='straight'?'auditor-settled':'replay-settled','win',
     {reserve:p.auditorVictory(state).free})
   fight.log.push({step:r.offset,move:r.move,turn:a.turn,event:a.event,meaning:a.meaning,reason:a.reason,lines})
   fight.outcome=battle.outcome
   if(r.offset===4)v=session7({...cfg,saved:JSON.parse(JSON.stringify(v.save())),current:meta})
  },
  result:count=>({checks,count,traces,fights})
 }
}
