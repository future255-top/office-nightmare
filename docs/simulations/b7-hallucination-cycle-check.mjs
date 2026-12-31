import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkHallucination} from './b7-hallucination-entry-check.mjs'
import {offer} from './b4/hallucination.mjs'
import {choose} from './b7-hallucination-cards-check.mjs'
import {hallucinationBattle,hallucinationIntent,stepHallucinationCycle} from './b7-hallucination.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 assert.deepEqual(h.hand.concat(h.pile,s.discard).sort(),keys.sort())
}

export const counters=()=>({runs:0,moves:0,turns:0,solved:0,missed:0,learned:0,paid:0,mirrors:0})
export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,o=s.opening,k=(h.turn-1)%3
 stats.turns++
 assert.deepEqual(r.strike,r.tick===h.boss?null:hallucinationIntent(s))
 if(r.strike){
  const phase=o.before<=88?2:1
  const base=(phase===1?[16,8,18]:[19,10,21])[k]
  const bonus=k===0?o.check.missed*5:0
  const force=base+bonus-(o.weak?(s.weakPower??3):0)
  const {strike:p}=r
  assert.deepEqual([p.phase,p.force,p.bonus,p.pending],[phase,force,bonus,false])
  assert.deepEqual(r.blocked,h.team.map((t,i)=>Math.min(t.shield,p.forces[i])))
  assert.deepEqual(r.loss,h.team.map((t,i)=>Math.min(t.hp,p.forces[i]-r.blocked[i])))
  if(k===0){
   stats[o.check.missed?'missed':'solved']++
   if(a.opening)assert.equal(r.interrupted,!o.check.missed)
  }
  if(k===1){
   assert.deepEqual(p.resistant,o.learned)
   stats.learned+=o.learned.length
  }
  if(k===2&&o.paid)stats.paid++
 }
 if(!a.opening){
  assert.deepEqual(a.heroes.hand,[])
  return
 }
 assert.equal(a.heroes.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(a.heroes.turn,h.turn+1)
 assert.deepEqual(a.opening.learned,k===0?o.learned:[])
 assert.equal(a.opening.paid,false)
 assert.equal(a.opening.before,a.heroes.boss)
 assert.equal(hallucinationIntent(a).pending,k===2)
 if(k===2){
  const {cards,copies}=offer(a.opening)
  assert.equal(copies,a.heroes.boss<=88?2:1)
  assert.deepEqual(cards.filter(c=>c.clock===c.reflection).map(c=>c.face),a.heroes.hand)
  stats.mirrors++
 }
}
export function checkCycle(){
 const stats=counters()
 checkHallucination(entry=>{
  for(const last of [false,true]){
   let s=hallucinationBattle(entry)
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const step=stepHallucinationCycle(s,choose(s,last,last))
    stats.moves++
    if(step.result)verifyReply(s,step,stats)
    s=step.state
    verifyDeck(s)
   }
  }
 })
 assert.ok(stats.solved&&stats.missed&&stats.paid&&stats.learned&&stats.mirrors)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCycle()))
