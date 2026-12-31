// Enumerate the six unlocked heroes independently from B3. Derive which
// cards may improve from the old deck, the last trio and its casualties.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId as heroes} from './b1-heroes.mjs'
import {byId as cards} from './b2-cards.mjs'
import {deckFor} from './b5/rewards.mjs'
import {checkInboxWins} from './b7-inbox-win-check.mjs'
import {prepareKitchen,rules,replayKitchen} from './b7-kitchen.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const key=ids=>[...ids].sort().join('/')
function combinations(ids){
 const groups=[]
 for(let a=0;a<ids.length;a++)
  for(let b=a+1;b<ids.length;b++)
   for(let c=b+1;c<ids.length;c++)groups.push([ids[a],ids[b],ids[c]])
 return groups
}

export function checkKitchen(){
 const stats={wins:0,teams:0,heal:0,onlyHeal:0,benched:0,upgrades:0,swaps:0,reloads:0}
 checkInboxWins((inbox,prior,final)=>{
  const stop=prepareKitchen(inbox)
  const ids=Object.keys(prior.health)
  const teams=combinations(ids)
  assert.deepEqual(stop.teams.map(key).sort(),teams.map(key).sort())
  const healed=Object.fromEntries(ids.map(id=>[id,{hp:heroes.get(id).maxHp,wound:false,down:false}]))
  const standing=final.heroes.team.filter(t=>t.hp).map(t=>t.id)
  let checkedUpgrade=false
  stats.wins++
  for(const team of teams){
   const deck=deckFor(prior,team)
   const injured=team.some(id=>prior.health[id].down)
   const eligible=injured?[]:deck.filter(c=>c.tier==='I'&&standing.includes(cards.get(c.id).heroId))
   const offered=stop.choices(team)
   assert.deepEqual(offered[0],{kind:'heal'})
   assert.deepEqual(offered.slice(1).map(c=>c.cardId).sort(),eligible.map(c=>c.id).sort())
   stats.teams++
   if(injured)stats.benched++
   if(!eligible.length)stats.onlyHeal++
   for(const choice of offered){
    const paid=stop.confirm(team,choice),{plan,economy}=paid
    assert.deepEqual(stop.preview(team,choice),plan)
    assert.deepEqual(economy.claims,prior.claims)
    assert.deepEqual(economy.wins.slice(0,2),prior.wins.slice(0,2))
    assert.deepEqual(economy.wins[2],{...prior.wins[2],kitchen:{team,choice}})
    assert.deepEqual(economy.entry,{boss:3,team,roster:'model'})
    assert.equal(economy.points,prior.points)
    assert.deepEqual(plan.purchases,[])
    assert.ok(economy.transfer.every(t=>!t.give&&!t.receive))
    const rest=choice.kind==='heal'
    assert.deepEqual(economy.health,rest?healed:prior.health)
    assert.deepEqual(deckFor(reload(economy),team),
     deck.map(c=>c.id===choice.cardId?{...c,tier:'II'}:c))
    if(rest)stats.heal++
    else{
     stats.upgrades++
     if(cards.get(choice.cardId).kind==='additional')stats.swaps++
    }
    if((team===teams[0]&&rest)||(!rest&&!checkedUpgrade)){
     if(!rest)checkedUpgrade=true
     assert.deepEqual(replayKitchen(reload({rules,inbox,team,choice})),paid)
     stats.reloads++
    }
   }
  }
 })
 assert.equal(stats.teams,20*stats.wins)
 assert.equal(stats.heal,stats.teams)
 assert.deepEqual([stats.onlyHeal,stats.benched,stats.upgrades,stats.swaps,stats.reloads],[4409,4066,8289,687,686])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkKitchen(),null,2))
