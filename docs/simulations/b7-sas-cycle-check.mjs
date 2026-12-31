import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {checkSas} from './b7-sas-entry-check.mjs'
import {choose} from './b7-sas-cards-check.mjs'
import {sasBattle,stepSasCycle,sasIntent,replaySas,cycleRules} from './b7-sas.mjs'

export function verifyDeck(s){
 const h=s.heroes,live=h.team.filter(t=>t.hp).map(t=>t.id)
 const keys=s.deck.filter(c=>live.includes(byId.get(c.id).heroId)).map(c=>c.key)
 assert.deepEqual(h.hand.concat(h.pile,s.discard).sort(),keys.sort())
}

export function verifyReply(s,{state:a,result:r},stats){
 const h=s.heroes,o=s.opening,n=a.opening,k=(h.turn-1)%5
 assert.deepEqual(r.strike,r.tick===h.boss?null:sasIntent(s))
 if(r.strike){
  const phase=o.before<=80?2:1,spread=k===1||k===3
  const base=[13,6,12,5,16][k]+(phase===2?(spread?2:3):0)
  const power=base+6*o.minions.filter(Boolean).length-(o.weak?(s.weakPower??3):0)
  assert.equal(r.strike.phase,phase)
  assert.equal(r.strike.force,power)
  assert.deepEqual(r.strike.forces,h.team.map((t,i)=>
   (t.hp&&(spread||r.strike.primary===i)?power:0)+(o.macro===i?3:0)))
  if(phase===2)stats.phase2++
 }
 if(!n){
  assert.deepEqual([a.heroes.hand,r.warning],[[],null])
  return
 }
 const next=a.heroes,life=r.after.life
 assert.equal(next.turn,h.turn+1)
 assert.equal(next.energy,4-s.loan+h.round.bonusEnergy)
 assert.equal(next.hand.length,Math.min(5,3*life.filter(Boolean).length))
 assert.equal(n.before,next.boss)
 assert.deepEqual([a.previousDirect,a.previousHero,a.loan],[0,null,0])
 const carrier=r.strike.carrier
 const affected=carrier!==null&&life[carrier]>0&&r.blocked[carrier]<r.strike.force
 const macro=k===0&&affected?carrier:k===1&&life[o.macro]?o.macro:null
 const overflow=k===1&&affected?carrier:null
 const merged=k===2&&o.macro!==null&&o.macro===o.overflow&&life[o.macro]?o.macro:null
 assert.deepEqual([n.macro,n.overflow,n.merged],[macro,overflow,merged])
 if(k===0&&affected)stats.macros++
 if(overflow!==null)stats.marked++
 if(merged!==null)stats.merged++
 if(k===3){
  const dual=o.merged!==null&&life[o.merged]>0
  const target=dual?o.merged:life.indexOf(Math.max(...life))
  assert.deepEqual(n.minions,[6,dual?6:0])
  assert.equal(n.fatal,target)
  assert.deepEqual(r.warning,{name:'Celkový súčet',target,force:sasIntent(a).force})
  stats.warnings++
  if(dual)stats.double++
 }else assert.deepEqual([n.minions,n.fatal,r.warning],[[0,0],null,null])
}

const hp=s=>s.heroes.team.reduce((n,t)=>n+t.hp,0)
export function checkSasCycle(){
 const stats={runs:0,moves:0,turns:0,macros:0,marked:0,merged:0,warnings:0,double:0,
  phase2:0,replays:0,broken:0,moreHp:0,sameHp:0,lessHp:0,bossHigher:0}
 checkSas((entry,record)=>{
  let direct
  for(const focus of [false,true]){
   let s=sasBattle(entry)
   const moves=[]
   stats.runs++
   while(s.outcome==='active'&&s.heroes.turn<=5){
    const m=choose(s,focus)
    const step=stepSasCycle(s,m)
    moves.push(m)
    stats.moves++
    if(step.result){
     verifyReply(s,step,stats)
     stats.turns++
    }else if(m[1]==='batch1'||m[1]==='batch2'){
     const i=m[1]==='batch1'?0:1
     if(step.state.opening?.minions[i]===0)stats.broken++
    }
    s=step.state
    verifyDeck(s)
   }
   if(!focus)direct=s
   else{
    stats[hp(s)>hp(direct)?'moreHp':hp(s)===hp(direct)?'sameHp':'lessHp']++
    if(s.heroes.boss>direct.heroes.boss)stats.bossHigher++
   }
   if(stats.runs%101<2){
    const log=JSON.parse(JSON.stringify({rules:cycleRules,entry:record,moves}))
    assert.deepEqual(replaySas(log).final,s)
    stats.replays++
   }
  }
 })
 assert.equal(stats.runs,9888)
 assert.ok(stats.broken&&stats.double&&stats.marked&&stats.replays)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSasCycle()))
