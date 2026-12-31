import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId as heroes} from './b1-heroes.mjs'
import {byId as cards} from './b2-cards.mjs'
import {deckFor} from './b5/rewards.mjs'
import {rules as attemptRules,settleSas} from './b7-sas-retry.mjs'
import {checkSasFight} from './b7-sas-fight-check.mjs'
import {prepareSecondKitchen,rules,replaySecondKitchen} from './b7-second-kitchen.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const key=ids=>[...ids].sort().join('/')
function combinations(ids){
 const teams=[]
 for(let a=0;a<ids.length;a++)
  for(let b=a+1;b<ids.length;b++)
   for(let c=b+1;c<ids.length;c++)teams.push([ids[c],ids[b],ids[a]])
 return teams
}

// One earned win for each available combination of campaign, prior
// decision and number of casualties. Exercise every trio at that stop.
export function checkSecondKitchen(){
 const stats={campaigns:0,wins:0,teams:0,onlyHeal:0,heal:0,upgrades:0,swaps:0,priorII:0,reloads:0}
 const seen=new Map()
 checkSasFight(({start,entry,moves,final})=>{
  if(final.outcome!=='win')return
  const standing=final.heroes.team.filter(t=>t.hp).map(t=>t.id)
  const group=(entry.reward?.kind??'empty')+standing.length
  if(!seen.has(entry.query))seen.set(entry.query,new Set())
  const used=seen.get(entry.query)
  if(used.has(group))return
  used.add(group)
  const sas={rules:attemptRules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves}]}
  const prior=settleSas(sas).economy,stop=prepareSecondKitchen(sas)
  const ids=Object.keys(prior.health),teams=combinations(ids)
  assert.equal(ids.length,9)
  assert.deepEqual(stop.teams.map(key).sort(),teams.map(key).sort())
  const healed=Object.fromEntries(ids.map(id=>[id,{hp:heroes.get(id).maxHp,wound:false,down:false}]))
  stats.wins++
  if(prior.wins[2].kitchen.choice.kind==='II')stats.priorII++
  const checked=new Set()
  for(const team of teams){
   const deck=deckFor(prior,team)
   const eligible=team.some(id=>prior.health[id].down)?[]:
    deck.filter(c=>c.tier==='I'&&standing.includes(cards.get(c.id).heroId))
   const offered=stop.choices(team)
   assert.deepEqual(offered[0],{kind:'heal'})
   assert.deepEqual(offered.slice(1).map(c=>c.cardId).sort(),eligible.map(c=>c.id).sort())
   stats.teams++
   if(!eligible.length)stats.onlyHeal++
   for(const choice of offered){
    const paid=stop.confirm(team,choice),{plan,economy}=paid
    assert.deepEqual(stop.preview(team,choice),plan)
    assert.deepEqual(economy.claims,prior.claims)
    assert.deepEqual(economy.wins.slice(0,5),prior.wins.slice(0,5))
    assert.deepEqual(economy.wins[5],{...prior.wins[5],kitchen:{team,choice}})
    assert.deepEqual(economy.entry,{boss:6,team,roster:'model'})
    assert.deepEqual(plan.rows.map(h=>h.id),team)
    assert.equal(economy.points,prior.points)
    assert.deepEqual(plan.purchases,[])
    const rest=choice.kind==='heal'
    assert.deepEqual(economy.health,rest?healed:prior.health)
    assert.deepEqual(deckFor(reload(economy),team),
     deck.map(c=>c.id===choice.cardId?{...c,tier:'II'}:c))
    if(rest)stats.heal++
    else{
     stats.upgrades++
     if(cards.get(choice.cardId).kind==='additional')stats.swaps++
    }
    if(!checked.has(choice.kind)){
     checked.add(choice.kind)
     assert.deepEqual(replaySecondKitchen(reload({rules,sas,team,choice})),paid)
     stats.reloads++
    }
   }
  }
 })
 stats.campaigns=seen.size
 assert.equal(stats.teams,84*stats.wins)
 assert.equal(stats.heal,stats.teams)
 assert.ok(stats.swaps&&stats.priorII&&stats.onlyHeal)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkSecondKitchen()))
