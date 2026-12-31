// Independent first-cast calculation from the B2 values and original deal.
// Do not use the encounter's hit resolver to derive the expected HP.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {cardRecord} from './b2-card-audit.mjs'
import {checkDashboard} from './b7-dashboard-entry-check.mjs'
import {dashboardTargets} from './b7-dashboard-preview.mjs'
import {dashboardBattle,dashboardIntent,stepDashboardCard} from './b7-dashboard.mjs'

const direct=new Set(['attack','bash','detonate','echo','counter','serum','chain','curse','conditionalPierce','pierce','double'])
const keys=['boss','filter','dax']

function checkAttack(s,card,target,stats,preview){
 const {key,value,params,cost}=card
 // On an untouched board all shields on the hero side and the fire
 // queue are empty. The only opening damage bonuses are Dawn and Hex.
 const amount=value+(key==='Aurora-1'?params.firstBonus:0)
 const count=key==='Volt-1'?3:key==='Nox-1'?2:1
 let boss=150,ward=4,life=8
 const expected=[]
 for(let i=0;i<count;i++){
  if(target!=='boss'&&!life)break
  const bypass=key==='Nox-0'||(key==='Nox-1'&&i===1)
  const n=amount+Number(target==='boss'&&key==='Nox-1'&&i===1&&!ward)*2
  const blocked=target==='boss'&&!bypass?Math.min(n,ward):0
  ward-=blocked
  const lost=Math.min(n-blocked,target==='boss'?boss:life)
  if(target==='boss')boss-=lost
  else life-=lost
  expected.push([target,n,blocked,lost,n-blocked-lost])
 }
 if(key==='Hex-0'){
  boss--
  expected.push(['boss',1,0,1,0])
 }
 const crystals={filter:8,dax:8}
 if(target!=='boss')crystals[target]=life
 if(!life)ward=2
 const {state:after,hits}=stepDashboardCard(s,[key,target])
 assert.deepEqual(preview.move,[key,target])
 assert.deepEqual(preview.hits,hits)
 assert.deepEqual([preview.boss,preview.ward,preview.crystals,preview.energy,preview.charge],
  [boss,ward,crystals,4-cost,cost])
 assert.deepEqual(preview.intent,dashboardIntent(after))
 const h=after.heroes,plan=dashboardIntent(after)
 assert.deepEqual(hits.map(x=>[x.target,x.amount,x.blocked,x.lost,x.excess]),expected)
 assert.deepEqual([h.boss,h.ward,after.opening.crystals],[boss,ward,crystals])
 assert.deepEqual([h.energy,h.charge,after.discard,h.hand],[4-cost,cost,[key],s.heroes.hand.filter(k=>k!==key)])
 assert.deepEqual(plan.playerTargets,keys.filter(k=>k==='boss'||crystals[k]))
 assert.equal(plan.force,crystals.filter?20:14)
 assert.deepEqual(plan.target,dashboardIntent(s).target)
 if(!life){
  stats.breaks++
  const second=after.heroes.hand.find(k=>{
   const slot=after.deck.find(c=>c.key===k),other=cardRecord(slot.id,slot.tier)
   return direct.has(other.effect)&&other.cost<=h.energy
  })
  if(second){
   assert.throws(()=>stepDashboardCard(after,[second,target]))
   stats.stale++
  }
 }
 if(expected.some(x=>x[4]>0))stats.excess++
 stats[target]++
}

export function checkDashboardPreviews(){
 const stats={entries:0,boss:0,filter:0,dax:0,breaks:0,excess:0,stale:0}
 const spells=new Set()
 checkDashboard(entry=>{
  const s=dashboardBattle(entry),before=structuredClone(s)
  stats.entries++
  for(const key of s.heroes.hand){
   const slot=s.deck.find(c=>c.key===key),card=cardRecord(slot.id,slot.tier)
   if(!direct.has(card.effect)){
    assert.deepEqual(dashboardTargets(s,key),[])
    continue
   }
   spells.add(key)
   const previews=dashboardTargets(s,key)
   assert.equal(previews.length,keys.length)
   keys.forEach((target,i)=>checkAttack(s,card,target,stats,previews[i]))
  }
  assert.deepEqual(s,before)
 })
 assert.equal(stats.entries,2322)
 assert.equal(stats.boss,stats.filter)
 assert.equal(stats.filter,stats.dax)
 assert.deepEqual([stats.boss,stats.breaks,stats.excess,stats.stale,spells.size],[4626,2424,1504,2240,13])
 return {...stats,spells:[...spells].sort()}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkDashboardPreviews()))
