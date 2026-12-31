import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {queryBattle,queryIntent,stepQueryCycle} from './b7-query.mjs'
import {choose,samples} from './b7-query-cards-check.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 const all=h.hand.concat(h.pile,s.discard,s.removed===null?[]:[s.removed])
 assert.deepEqual(all.sort(),keys.sort())
}

export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,turn=h.turn,phase=s.opening.before<=78?2:1
 assert.equal(s.actionLoss.reduce((sum,n)=>sum+n,0),s.opening.before-h.boss)
 assert.deepEqual(r.strike,r.tick===h.boss?null:queryIntent(s))
 if(r.strike){
  assert.equal(r.strike.phase,phase)
  assert.equal(r.strike.name,['INNER JOIN','DELETE','ROLLBACK'][(turn-1)%3])
 }
 if(!a.opening){
  assert.deepEqual([a.removed,r.healed,a.heroes.hand],[null,0,[]])
  return
 }
 const next=a.heroes
 assert.deepEqual([a.actionLoss,a.previousHero,a.previousDirect,next.turn],[[],null,0,turn+1])
 assert.equal(next.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(a.opening.before,next.boss)
 const deleted=turn%3===2&&Math.max(...r.blocked)<8
 assert.equal(a.opening.pendingDelete,deleted)
 assert.equal(a.removed!==null,deleted)
 assert.equal(next.hand.length,Math.min(5,next.team.filter(t=>t.hp).length*3)-Number(deleted))
 if(turn%3===2){
  if(deleted)stats.removed++
  else stats.defended++
 }
 if(turn%3===0){
  const stopped=s.actionLoss.some((loss,i)=>loss>0&&s.actionLoss[i-1]>0)
  assert.equal(r.interrupted,stopped)
  assert.equal(r.healed,stopped?0:Math.min(phase===1?10:14,s.opening.before-h.boss))
  if(stopped)stats.stopped++
  if(r.healed)stats.heals++
  stats.hp+=r.healed
 }else assert.equal(r.healed,0)
 assert.equal(next.boss,h.boss-r.tick-r.reflected-r.echo-(r.guardCounter??0)+r.healed)
}

export const counters=()=>({runs:0,moves:0,turns:0,removed:0,defended:0,stopped:0,heals:0,hp:0})
export function checkCycle(){
 const stats=counters()
 samples(entry=>{
  for(const reversed of [false,true]){
   let s=queryBattle(entry)
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=3){
    const step=stepQueryCycle(s,choose(s,reversed))
    stats.moves++
    if(step.result){
     verifyReply(s,step,stats)
     stats.turns++
    }
    s=step.state
    verifyDeck(s)
   }
  }
 })
 assert.equal(stats.runs,11824)
 assert.ok(stats.defended&&stats.removed&&stats.heals&&stats.stopped)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCycle()))
