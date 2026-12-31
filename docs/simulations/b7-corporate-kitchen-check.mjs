import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {corporateCampaigns} from './b7-corporate-entry-check.mjs'
import {finalKitchen} from './b7-corporate-kitchen.mjs'
import {prepareCorporate} from './b7-corporate-entry.mjs'
import {hallucinationCampaigns} from './b7-hallucination-entry-check.mjs'
import {choose} from './b7-hallucination-cards-check.mjs'
import {hallucinationBattle,stepHallucinationFight} from './b7-hallucination.mjs'
import {rules,prepareHallucination} from './b7-hallucination-entry.mjs'
import {hallucinationLog} from './b7-hallucination-log.mjs'

// A third deal in addition to the campaign inputs of B7.9a. Obtain it
// from the ninth victory, never by replacing a seed in a save.
export function deal1027(){
 const auditor=[...hallucinationCampaigns()][14]
 const team=['aegis','volt','nox'],reward=null
 const entry={rules,auditor,team,reward},start=prepareHallucination(auditor).start(team,reward)
 assert.equal(start.ticket.seed,1027)
 let state=hallucinationBattle(start)
 const moves=[]
 while(state.outcome==='active'&&moves.length<512){
  const m=choose(state,true,false)
  moves.push(m)
  state=stepHallucinationFight(state,m).state
 }
 assert.equal(state.outcome,'win')
 return {...hallucinationLog(entry),events:[{type:'play',ticket:start.ticket,from:0,moves}]}
}

export function checkFinalKitchen(){
 const stats={campaigns:0,teams:0,starts:0,onlyRest:0,changedTarget:0,wounded:0,extra:0}
 for(const log of [...corporateCampaigns(),deal1027()]){
  const stop=prepareCorporate(log),review=finalKitchen(log)
  assert.equal(review.teams.length,120)
  stats.campaigns++
  for(const trio of review.teams)for(const team of [trio,trio.toReversed()]){
   const choices=review.compare(team)
   assert.deepEqual(choices.map(c=>c.choice),stop.choices(team))
   stats.teams++
   if(choices.length===1)stats.onlyRest++
   if(choices.some(c=>c.opening.hero!==choices[0].opening.hero))stats.changedTarget++
   for(const c of choices){
    const {first,announcement:a,deck,ticket}=stop.start(team,c.choice)
    const h=first.heroes
    assert.deepEqual(c.members.map(m=>[m.id,m.hp,m.cap]),h.team.map(t=>[t.id,t.hp,t.max]))
    assert.deepEqual(c.opening,{name:a.name,target:a.target[0],hero:team[a.target[0]],force:a.force})
    assert.equal(c.boss,h.boss)
    if(c.upgrade){
     const card=deck.find(t=>t.id===c.choice.cardId)
     assert.deepEqual([card.key,card.tier],[c.upgrade.key,'II'])
     if(card.key!==card.slot)stats.extra++
     if(c.members.some((m,i)=>m.cap<choices[0].members[i].cap))stats.wounded++
    }
    if(ticket.seed===1027){
     assert.deepEqual(h.hand.concat(h.pile),[5,3,8,2,4,1,6,7,0].map(i=>deck[i].key))
     assert.equal(first.rng,1378714012)
    }
    stats.starts++
   }
  }
 }
 assert.ok(stats.onlyRest&&stats.extra&&stats.wounded&&stats.changedTarget)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkFinalKitchen()))
