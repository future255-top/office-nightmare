import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkAuditor} from './b7-auditor-entry-check.mjs'
import {choose} from './b7-auditor-cards-check.mjs'
import {auditorBattle,auditorIntent,stepAuditorCycle} from './b7-auditor.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 assert.deepEqual(h.hand.concat(h.pile,s.discard).sort(),keys.sort())
}

export const counters=()=>({runs:0,moves:0,turns:0,repeat:0,safe:0,stripped:0,shield:0,bonus:0})
export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,o=s.opening,k=(h.turn-1)%3
 const keys=s.actions.map(c=>c.key),history=o.recent.concat(keys)
 const repeats=keys.filter((key,i)=>{
  const j=i+o.recent.length
  return history[j-1]===key||history[j-2]===key
 }).length
 const findings=Math.min(3,o.findings+repeats),distinct=new Set(keys).size
 stats.turns++
 assert.deepEqual(r.strike,r.tick===h.boss?null:auditorIntent(s))
 if(r.strike){
  const phase=o.before<=84?2:1
  const base=(phase===1?[16,8,18]:[19,10,21])[k]
  const bonus=k===0&&repeats?4:k===2?findings*4:0
  const force=base+bonus-(o.weak?(s.weakPower??3):0)
  const stripped=h.team.map(t=>t.hp&&k===1&&distinct<3?Math.min(t.shield,5):0)
  const {strike:p}=r
  assert.deepEqual([p.phase,p.force,p.bonus,p.repeats,p.findings,p.distinct],
   [phase,force,bonus,repeats,findings,distinct])
  assert.deepEqual(r.stripped,stripped)
  assert.deepEqual(r.blocked,h.team.map((t,i)=>Math.min(t.shield-stripped[i],p.forces[i])))
  assert.deepEqual(r.loss,h.team.map((t,i)=>Math.min(t.hp,p.forces[i]-r.blocked[i])))
  stats.repeat+=repeats
  if(k===1){
   if(distinct>=3)stats.safe++
   if(stripped.some(Boolean))stats.stripped++
   stats.shield+=stripped.reduce((sum,n)=>sum+n,0)
  }
  if(k===2&&bonus)stats.bonus++
 }
 assert.deepEqual(a.actions,[])
 if(!a.opening){
  assert.deepEqual(a.heroes.hand,[])
  return
 }
 assert.equal(a.heroes.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(a.heroes.turn,h.turn+1)
 assert.deepEqual(a.opening.recent,history.slice(-2))
 assert.equal(a.opening.findings,k===2?0:findings)
 assert.equal(a.opening.before,a.heroes.boss)
}
export function checkCycle(){
 const stats=counters()
 checkAuditor(entry=>{
  for(const last of [false,true]){
   let s=auditorBattle(entry)
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const step=stepAuditorCycle(s,choose(s,last))
    stats.moves++
    if(step.result)verifyReply(s,step,stats)
    s=step.state
    verifyDeck(s)
   }
  }
 })
 assert.ok(stats.stripped&&stats.safe&&stats.repeat&&stats.bonus)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCycle()))
