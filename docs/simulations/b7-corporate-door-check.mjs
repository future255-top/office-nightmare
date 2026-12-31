import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {doorPlans} from './b7-corporate-door.mjs'
import {doorEntry,toDoor} from './b7-corporate-door-fixture.mjs'
import {corporateBattle,corporateIntent,replayCorporate,fightRules,stepCorporateFight as step} from './b7-corporate.mjs'
import {choose} from './b7-corporate-cards-check.mjs'

export function checkDoors(){
 const stats={starts:0,doors:0,guards:0,branches:0,pairs:0,changedLife:0,changedSurvival:0}
 function verify(s){
  const copy=structuredClone(s)
  const {immediate,actions}=doorPlans(s)
  const guards=s.heroes.team.flatMap((h,i)=>h.hp?[i]:[])
  assert.deepEqual(immediate.map(p=>p.choice),['team',...guards])
  stats.doors++
  stats.guards+=guards.length
  function confirm(p){
   let a=s
   for(const m of p.moves)a=step(a,m).state
   const after=a.outcome==='active'?step(a,['end']).state:a
   assert.deepEqual([p.boss,p.outcome,p.hp,p.energy],[after.heroes.boss,after.outcome,
    after.heroes.team.map(h=>h.hp),a.heroes.energy])
   assert.equal(after.cover,undefined)
   stats.branches++
  }
  immediate.forEach(confirm)
  for(const {before,after} of actions){
   before.forEach(confirm)
   after.forEach(confirm)
   for(const x of before){
    if(x.choice===null)continue
    const y=after.find(p=>p.choice===x.choice)
    assert.equal(x.energy,y.energy)
    stats.pairs++
    if(x.hp.some((hp,j)=>hp!==y.hp[j]))stats.changedLife++
    if(x.fallen.length!==y.fallen.length)stats.changedSurvival++
   }
  }
  assert.deepEqual(copy,s)
 }
 let index=0
 checkCorporate(entry=>{
  if(index++%13)return
  stats.starts++
  let s=corporateBattle(entry)
  for(let n=0;s.outcome==='active'&&!corporateIntent(s).pending;n++){
   assert.ok(n<512)
   s=step(s,choose(s)).state
  }
  if(s.outcome==='active')verify(s)
 })
 assert.ok(stats.doors&&stats.pairs)
 const sample={...stats}
 verify(replayCorporate({rules:fightRules,entry:doorEntry(),moves:toDoor}).final)
 assert.ok(stats.changedSurvival>sample.changedSurvival)
 return {sample,extraFixtureBranches:stats.branches-sample.branches}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkDoors()))
