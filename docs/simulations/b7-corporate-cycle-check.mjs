import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {choose} from './b7-corporate-cards-check.mjs'
import {corporateBattle,corporateIntent,stepCorporateCycle} from './b7-corporate.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 assert.deepEqual(h.hand.concat(h.pile,s.discard).sort(),keys.sort())
}

export const counters=()=>({runs:0,moves:0,turns:0,area:0,single:0,broken:0,exact:0,ward:0,cap:0})
export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,o=s.opening,late=o.before<=96,door=o.finalTurn===o.turn
 const k=door?-1:(h.turn-(o.finalTurn??0)-1)%3
 stats.turns++
 assert.deepEqual(r.strike,r.tick===h.boss?null:corporateIntent(s))
 let expected=o.kpi
 if(r.strike){
  const p=r.strike,spread=k===1?!h.energy:door&&s.cover==='team'
  const power=door?(spread?10:24):k===0?(late?21:18):spread?(late?10:8):(late?17:14)
  assert.equal(p.force,k===2?0:power+o.kpi-(o.weak?(s.weakPower??3):0))
  const live=h.team.flatMap((t,i)=>t.hp?[i]:[])
  const highest=live.reduce((i,j)=>o.openingLife[i]>=o.openingLife[j]?i:j)
  const record=k===0?s.lastActor??highest:k===1?o.record:null
  const slot=door?s.cover:live.includes(record)?record:highest
  assert.deepEqual(p.target,k===2?[]:spread?live:[s.redirect??slot])
  assert.equal(p.record,record)
  assert.deepEqual(r.blocked,h.team.map((t,i)=>Math.min(t.shield,p.forces[i])))
  assert.deepEqual(r.loss,h.team.map((t,i)=>Math.min(t.hp,p.forces[i]-r.blocked[i])))
  if(k===1){
   stats[spread?'area':'single']++
   if(spread)expected=Math.min(4,o.kpi+2)
   if(expected===4)stats.cap++
  }
  if(k===2){
   const lost=o.before-h.boss+r.tick
   assert.equal(p.missing,Math.max(0,18-lost))
   if(lost>=18)expected=0
   if(lost===18)stats.exact++
   stats[lost>=18?'broken':'ward']++
   assert.equal(a.heroes.ward,Math.max(h.ward,lost>=18?0:late?14:11))
   assert.equal(r.interrupted,lost>=18)
  }
  assert.equal(p.nextKpi,expected)
 }
 if(!a.opening){
  assert.deepEqual(a.heroes.hand,[])
  return
 }
 assert.equal(a.heroes.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(a.heroes.turn,h.turn+1)
 assert.equal(a.lastActor,null)
 assert.equal(a.opening.kpi,expected)
 assert.equal(a.opening.before,a.heroes.boss)
 const cross=!late&&a.heroes.boss<=96
 assert.equal(r.scene,cross?'Druhé dvere':null)
 assert.equal(a.opening.finalTurn,cross?a.heroes.turn:o.finalTurn)
 assert.equal(a.opening.record,k===0&&!cross?r.strike.record:null)
}
export function checkCycle(){
 const stats=counters()
 checkCorporate(entry=>{
  for(const last of [false,true]){
   let s=corporateBattle(entry)
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const step=stepCorporateCycle(s,choose(s,last))
    stats.moves++
    if(step.result)verifyReply(s,step,stats)
    s=step.state
    verifyDeck(s)
   }
  }
 })
 assert.ok(stats.area&&stats.single&&stats.broken&&stats.ward&&stats.exact)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCycle()))
