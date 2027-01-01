import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {FIRST_RESCUES,unlockedFor,validParties} from '../b1-routes.mjs'
import {cards,byId} from '../b2-cards.mjs'
import {partyOptions} from '../b3-parties.mjs'
import {party} from '../b7-trio.mjs'
import {replayHydra} from '../b7-hydra.mjs'
import {prepareKeeper} from '../b7-keeper-entry.mjs'
import {replayAttempts} from '../b7-keeper-retry.mjs'
import {completeCampaign} from '../b7-corporate-win.mjs'
import {models} from './models.mjs'
import {campaign} from './paths.mjs'
import {observeFight} from './unlocks-combat.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
const idOf=card=>card.cardId?byId.get(card.cardId):byKey.get(card.key)
const identities=s=>s.heroes.team.map(h=>h.id)
function unpack(record){
 const result={10:record}
 for(let boss=10;boss>=3;boss--){
  const {entry}=result[boss]
  result[boss-1]=(entry.kitchen??entry)[boss===3?'keeper':models[boss-1].id]
 }
 result[1]=result[2].entry.hydra
 return result
}

// Count different trios, not seat permutations. Keep "no eligible card"
// separate from no team. Rest may make a kitchen trio legal on its own.
function availability(boss,route,stop,heroes){
 const taken=Math.min(boss-1,route.length)
 const roster=unlockedFor(route,taken).map(h=>h.id)
 const mode=boss<=2?'v21':'model'
 const healthy=partyOptions(route,taken,{mode}).length
 const theoretical=validParties(route,taken).length
 const offers={II:0,NEW:0,heal:0,empty:0,onlyHeal:0}
 const teams=boss===1?[party]:stop.teams
 const selectable=new Set()
 for(const team of teams){
  for(const id of team){
   assert.ok(roster.includes(id))
   selectable.add(id)
   heroes[id].selectable??=boss
  }
  if(boss===1)continue
  const options=stop.choices?stop.choices(team):stop.rewards(team)
  if(!options.length)offers.empty++
  if(options.length===1&&options[0].kind==='heal')offers.onlyHeal++
  for(const choice of options){
   assert.ok(['II','NEW','heal'].includes(choice.kind))
   offers[choice.kind]++
   if(choice.kind!=='heal'){
    const id=idOf(choice).heroId
    assert.ok(team.includes(id))
    heroes[id].rewardOffer??=boss
   }
  }
 }
 assert.ok(teams.length>0&&teams.length<=healthy&&healthy<=theoretical)
 return {unlocked:roster.length,theoretical,healthy,legal:teams.length,
  unavailable:roster.filter(id=>!selectable.has(id)),offers}
}

export function unlockRoute(first){
 const stops={}
 const path=campaign(47,first,'average',{control:true,visit({boss,stop}){stops[boss]=stop}})
 assert.ok(path.completed,'Incomplete control '+first)
 const log=JSON.parse(JSON.stringify(path.record))
 const settled=completeCampaign(log)
 assert.deepEqual(settled,path.completed)
 const records=unpack(log),{route,battles,economy}=settled
 assert.equal(route[0],first)
 assert.equal(economy.mode,'choice')
 const choices=prepareKeeper(records[1]).options
 stops[2]={teams:choices.map(t=>t.team),rewards:t=>choices.find(o=>o.team===t).rewards}
 const heroes=Object.fromEntries(unlockedFor(route,7).map(({id})=>[id,{
  rescue:route.indexOf(id)+1,selectable:null,rewardOffer:null,fielded:null,visible:null,offered:null,
  used:null,passive:null,ultiOffered:null,ultiUsed:null
 }]))
 const features={},powers={},fights=[]
 for(const {boss,team,rescue,kind,kitchen} of battles){
  const record=records[boss],events=record.events??[]
  const attempts=boss===1?[replayHydra(record)]:boss===2?replayAttempts(record).attempts:
   models[boss].read(record).attempts
  const plays=boss===1?[record.moves]:attempts.map((_,i)=>events
   .filter(e=>e.type==='play'&&e.ticket.attempt===i+1).flatMap(e=>e.moves))
  const before=availability(boss,route,stops[boss],heroes)
  const rows=path.rows.filter(r=>r.boss===boss)
  assert.deepEqual(rows.map(r=>r.outcome),attempts.map(r=>r.final.outcome))
  assert.deepEqual(identities(attempts.at(-1).initial),team)
  const accepted=economy.claims.find(c=>c.after===boss-1)?.order
  const previous=battles[boss-2]?.kitchen
  const paid=accepted??(previous?.kind==='II'?previous:null)
  if(paid){
   const {key,heroId}=idOf(paid),level=paid.tier??'II'
   assert.ok(team.includes(heroId)&&battles[boss-2].team.includes(heroId))
   powers[key+'/'+level]={boss,visible:null,offered:null,used:null}
  }
  const action=observeFight(boss,attempts,plays,heroes,features,powers)
  if(boss>=3){
   const reported=rows.flatMap(r=>Object.keys(r.passives))
   assert.deepEqual(new Set(action.passive),new Set(reported))
  }
  const retries=events.filter(e=>e.type==='retry').length
  const revisions=events.filter(e=>e.type==='revise').length
  assert.ok(!events.some(e=>['challenges','select'].includes(e.type)))
  const downs=attempts.at(-1).final.heroes.team.filter(t=>!t.hp).map(t=>t.id)
  fights.push({boss,...before,team,attempts:attempts.length,retries,revisions,
   ...action,downs,after:{kind,rescue,kitchen:kitchen?.kind??null}})
 }
 return {first,route,heroes,features,powers,fights}
}

// B6 is separate. This table counts combinations under each candidate
// capacity only. No effect or challenge has been awarded in these logs.
export function optionalPlan(){
 const choose=(n,k)=>k===1?n:k===2?n*(n-1)/2:n*(n-1)*(n-2)/6
 return Array.from({length:10},(_,i)=>{
  const available=i<2?0:i
  return {boss:i+1,ownedBefore:i,available,
   nonempty:[1,2,3].map(cap=>[1,2,3].reduce((n,k)=>n+(k<=cap&&k<=available?choose(available,k):0),0)),
   nextUse:i===9?null:Math.max(3,i+2)}
 })
}

export function unlocks(){
 return {format:'B8.2g/1',seed:47,style:'average',control:true,optionalPlan:optionalPlan(),
  paths:FIRST_RESCUES.map(unlockRoute)}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(unlocks(),null,1).replace(/\[\s+([-a-z0-9", \n]+?)\s+\]/g,m=>JSON.stringify(JSON.parse(m))))
