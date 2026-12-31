import assert from 'node:assert/strict'
import {cards} from './b2-cards.mjs'
import {checkDashboard} from './b7-dashboard-entry-check.mjs'
import {dashboardBattle,dashboardIntent,stepDashboardCard} from './b7-dashboard.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
const stats={starts:0,casts:0,aimed:0,broken:0,excess:0}
const seen=new Set()
checkDashboard(entry=>{
 const s=dashboardBattle(entry),before=structuredClone(s)
 stats.starts++
 for(const key of s.heroes.hand){
  seen.add(key)
  const card=byKey.get(key)
  const attack=['attack','bash','counter','detonate','echo','serum','curse','conditionalPierce','chain','pierce','double'].includes(card.effect)
  const aims=attack?['boss','filter','dax']:card.target==='ally'?[0,1,2]:card.effect==='scry'?[0,1]:[null]
  for(const aim of aims){
   const {state:next,hits}=stepDashboardCard(s,aim===null?[key]:[key,aim])
   assert.equal(next.heroes.energy,4-card.cost+(key==='r'?card.tiers[s.deck.find(c=>c.key===key).tier].value:0))
   assert.deepEqual(next.discard,[key])
   assert.equal(next.heroes.charge,card.cost)
   stats.casts++
   if(!attack)continue
   stats.aimed++
   assert.equal(hits[0].target,aim)
   const {crystals}=next.opening
   if(aim!=='boss'){
    const other=aim==='filter'?'dax':'filter'
    assert.equal(crystals[other],8)
    assert.equal(next.heroes.boss,key==='Hex-0'?149:150)
    assert.equal(next.heroes.ward,crystals[aim]?4:2)
    if(!crystals[aim])stats.broken++
    assert.equal(dashboardIntent(next).force,crystals.filter?20:14)
   }
   for(const hit of hits){
    assert.equal(hit.amount,hit.lost+hit.blocked+hit.excess)
    if(hit.excess)stats.excess++
   }
  }
 }
 assert.deepEqual(s,before)
})
console.log(JSON.stringify({...stats,keys:seen.size}))
