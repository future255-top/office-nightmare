// Offline reference cases only. Both rescue routes replay the same Hydra.
// Each pair below changes one decision, never the seed or Keeper policy.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import * as p from '../../v2/campaign/path.mjs'
import {context,nextTeam,prize} from '../../v2/live/combat.mjs'
import {afterHydra,fight,keeperTrial} from './b4-controls.mjs'
import {roster,victory,lock} from './k29-injury.mjs'

// A replacement keeps the old slot ID. Compare shuffled positions, including
// the undrawn pile, even when Elixir changes the identity of three cards.
function shuffle(run){
 const {hand,pile,rng}=run.s,deck=context(run).a.deck
 const positions=[...hand,...pile].map(k=>deck.indexOf(k))
 assert.deepEqual([...positions].sort(),[0,1,2,3,4,5,6,7,8])
 return [rng,hand.length,positions]
}

export function rewardEntries(state,team){
 assert(state?.phase==='prize1'&&p.teams(state).includes(team),'Unavailable party')
 const plan=nextTeam({...state.run.reward,team}),runs={}
 const hp=plan.party.map(id=>plan.pool[id].hp)
 for(const id of p.eligible(state,team)){
  assert(id!==3,'The new recruit did not fight the Hydra')
  for(const offer of p.offers(state,team,id)){
   const changes=offer.kind==='NEW'?p.changeable(state,offer.key).map(c=>c.key):[null]
   for(const replace of changes){
    const decision=replace?{...offer,replace}:offer
    const entry=p.next(p.commitReward(state,team,decision))
    assert(entry.phase==='keeper'&&p.ready(entry)&&entry.claims.length===1)
    const run=entry.run,slot=replace||offer.key
    assert.equal(run.prize,(replace?'*':'+')+slot)
    assert.equal(run.team,team)
    assert.equal(run.s.boss,136)
    assert.deepEqual(run.s.life,hp)
    assert.deepEqual(entry.pool,plan.pool)
    assert(!Object.hasOwn(runs,run.prize))
    runs[run.prize]=run
   }
  }
 }
 const [base,...other]=Object.values(runs)
 assert(base)
 for(const r of other)assert.deepEqual(r.s,base.s)
 return {plan,runs}
}

// Oracle represents the six rescues with no playable substitute in v21.
// Tests check every route separately. Do not count the same lineup six times.
export function injuryCases(seed){
 const {hydra,reward}=afterHydra(seed,'Oracle','firstTwo')
 const down=hydra.s.life.flatMap((hp,i)=>hp===0?[i]:[])
 if(!reward||!down.length)return {hydra,down,parties:[]}
 const elixir=afterHydra(seed,'Elixir','firstTwo')
 assert.deepEqual(elixir.hydra,hydra)
 assert.deepEqual(p.teams(reward),[0])
 const parties=[rewardEntries(reward,0),...p.teams(elixir.reward).map(t=>rewardEntries(elixir.reward,t))]
 assert.equal(parties.length,1+down.length)
 const reference=shuffle(Object.values(parties[0].runs)[0])
 for(const party of parties)assert.deepEqual(shuffle(Object.values(party.runs)[0]),reference)
 return {hydra,down,parties}
}

// The fee-free case keeps the wounds, HP caps, deck and reward. Only the
// transfer changes. Recompute the initial intent and never persist the result.
export function withoutFee(hydra,run){
 assert(hydra.result==='win'&&run.s.b===1&&run.s.turn===1&&run.prize.startsWith('+'))
 const party=context(run).a.slots
 const recovery=victory(1,roster(),[0,1,2],hydra.s.life,run.rescue==='Elixir'?[34]:[])
 const paid=lock(recovery,party,'II',4)
 assert.deepEqual(run.s.life,party.map(i=>paid.pool[i].hp))
 const free=lock(recovery,party,'II',0)
 const trial=keeperTrial(run,run.prize,party.map(i=>free.pool[i].hp))
 assert.deepEqual(shuffle(trial),shuffle(run))
 return trial
}

function pair(){
 return {n:0,winsA:0,winsB:0,drawsA:0,drawsB:0,intactA:0,intactB:0,gained:0,lost:0}
}
function compare(row,a,b){
 row.n++
 for(const [suffix,trial] of [['A',a],['B',b]]){
  if(trial.result==='draw')row['draws'+suffix]++
  if(trial.result==='win'){
   row['wins'+suffix]++
   if(trial.s.life.every(Boolean))row['intact'+suffix]++
  }
 }
 if(a.result!=='win'&&b.result==='win')row.gained++
 if(a.result==='win'&&b.result!=='win')row.lost++
}

export function injuryStudy({first=1001,count=1000,strategy='greedy'}={}){
 assert(Number.isSafeInteger(first)&&first>0&&Number.isSafeInteger(count)&&count>0&&first+count-1<=0xffffffff)
 assert(['greedy','plan'].includes(strategy))
 const opening={loss:0,draw:0,intact:0,one:0,two:0}
 const group=()=>({substitute:pair(),waiveFee:pair(),swapOriginal:pair(),swapWithElixir:pair()})
 const groups={one:group(),two:group()},slots={}
 const exposure=()=>({neither:0,originalOnly:0,elixirOnly:0,both:0})
 const byDeal={one:exposure(),two:exposure()}
 let attempts=0
 function trial(run){attempts++;return fight(run,strategy)}
 for(let seed=first;seed<first+count;seed++){
  const {hydra,down,parties}=injuryCases(seed)
  if(hydra.result!=='win'){opening[hydra.result]++;continue}
  if(!down.length){opening.intact++;continue}
  const name=down.length===1?'one':'two',group=groups[name]
  opening[name]++
  const [base,...substitutes]=parties.map(({runs},index)=>{
   const results=Object.fromEntries(Object.entries(runs).map(([id,r])=>[id,trial(r)]))
   for(const id of Object.keys(runs))if(id.startsWith('*')){
    const upgrade=results['+'+id[1]],swap=results[id]
    compare(index?group.swapWithElixir:group.swapOriginal,upgrade,swap)
    if(!index)compare(slots[id[1]]??=pair(),upgrade,swap)
   }
   return results
  })
  // Retrospective coverage across all legal offers. Each deal counts once,
  // even when a party can win with many choices. This is not a win rate.
  const anyWin=results=>Object.values(results).some(r=>r.result==='win')
  const a=anyWin(base),b=substitutes.some(anyWin)
  byDeal[name][a?(b?'both':'originalOnly'):(b?'elixirOnly':'neither')]++
  // Use only upgrades of survivors, common to every lineup in this deal.
  // One casualty: 6 upgrades × 1 substitute. Two: 3 upgrades × 2 substitutes.
  for(const [id,run] of Object.entries(parties[0].runs)){
   if(!id.startsWith('+')||down.includes(prize.owner(id[1])))continue
   compare(group.waiveFee,base[id],trial(withoutFee(hydra,run)))
   for(const team of substitutes)compare(group.substitute,base[id],team[id])
  }
 }
 return {first,count,strategy,opening,attempts,groups,slots,byDeal}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const {groups,slots,...stats}=injuryStudy({strategy:process.argv[2]})
 console.log(stats)
 for(const [name,rows] of Object.entries(groups)){
  console.log(name)
  console.table(rows)
 }
 console.table(slots)
}
