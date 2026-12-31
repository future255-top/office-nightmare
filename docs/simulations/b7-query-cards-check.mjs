import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {cards} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {cardCost,canUseUltimate} from './b3-abilities.mjs'
import {queryBattle,queryIntent,stepQueryCard} from './b7-query.mjs'
import {checkQuery} from './b7-query-entry-check.mjs'
import {prepareQuery} from './b7-query-entry.mjs'
import {reserves,reserveEntry} from './b7-query-fixture.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export function movesFor(s,key){
 const h=s.heroes
 if(cardCost(h,key)>h.energy)return []
 const card=byKey.get(key)
 if(key==='Oracle-3')return h.hand.filter(k=>k!==key).map(k=>[key,k])
 if(key==='Hex-3'&&h.turn>h.curseUntil)return []
 if(card.effect==='scry'){
  const n=cardRecord(card.id,s.deck.find(c=>c.key===key).tier).value
  return h.pile.slice(0,n).map((_,i)=>[key,i])
 }
 if(card.target==='ally')return h.team.flatMap((t,i)=>t.hp?[[key,i]]:[])
 return [[key]]
}

export function choose(s,last=false){
 const h=s.heroes
 const i=h.team.findIndex(t=>canUseUltimate(h,t.id))
 if(i>=0)return ['!'+i]
 for(const key of last?[...h.hand].reverse():h.hand){
  const options=movesFor(s,key)
  if(!options.length)continue
  if(byKey.get(key).target==='ally')return [key,queryIntent(s).target[0]]
  return options[0]
 }
 return ['end']
}

// Keep the 5,904 B7.4a entries, then exercise the seven rescue swaps
// with an actual paid victory rather than injecting their cards.
export function samples(visit){
 checkQuery(visit)
 for(const name of reserves){
  const record=reserveEntry(name)
  const {team,reward,dashboard}=record
  visit(prepareQuery(dashboard).start(team,reward),record)
  if(name==='Hex'){
   const swap={...reward,replace:'Hex-0'}
   visit(prepareQuery(dashboard).start(team,swap),{...record,reward:swap})
  }
 }
}

export function checkCards(){
 const stats={starts:0,casts:0,keys:0,withoutSource:0,redraws:0}
 const keys=new Set()
 samples(entry=>{
  const s=queryBattle(entry),before=structuredClone(s)
  stats.starts++
  if(s.deck.some(c=>c.key==='Hex-3')&&!s.deck.some(c=>c.key==='Hex-0'))stats.withoutSource++
  for(const key of s.heroes.hand){
   const ready=key==='Hex-3'&&s.heroes.hand.includes('Hex-0')?stepQueryCard(s,['Hex-0']).state:s
   for(const move of movesFor(ready,key)){
    const {state:after}=stepQueryCard(ready,move)
    assert.equal(after.actionLoss.at(-1),ready.heroes.boss-after.heroes.boss)
    const refund=key==='r'?cardRecord('chrono-posun',s.deck.find(c=>c.key===key).tier).value:0
    assert.equal(after.heroes.energy,ready.heroes.energy-cardCost(ready.heroes,key)+refund,key)
    assert.equal(after.discard.at(-1),key)
    const all=[...after.heroes.hand,...after.heroes.pile,...after.discard]
    assert.equal(all.length,9)
    assert.deepEqual(new Set(all),new Set(s.deck.map(c=>c.key)))
    assert.equal(queryIntent(after).name,'INNER JOIN')
    if(key==='Oracle-3')stats.redraws++
    keys.add(key)
    stats.casts++
   }
  }
  assert.deepEqual(s,before)
 })
 stats.keys=keys.size
 assert.deepEqual([stats.starts,stats.withoutSource],[5912,1])
 assert.deepEqual([...byKey.keys()].filter(k=>!keys.has(k)),[])
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkCards()))
