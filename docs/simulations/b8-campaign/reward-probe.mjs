// The official path advances exactly once. Alternatives reuse its previous
// confirmed victory and stop after the next encounter, even on a win.
import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import {routeFor} from '../b1-routes.mjs'
import {byId} from '../b2-cards.mjs'
import {partyOptions} from '../b3-parties.mjs'
import {deckFor} from '../b5/rewards.mjs'
import {replayAttempts} from '../b7-keeper-retry.mjs'
import {total} from '../b8-paired/sample.mjs'
import {models} from './models.mjs'
import {campaign} from './paths.mjs'
import {simulate} from './play.mjs'

const label=t=>[...t].sort().join('/')
const code=c=>!c?'none':c.kind==='heal'?'heal':c.kind==='NEW'?'*'+c.replace+'>'+c.key:'+'+(c.key??byId.get(c.cardId).key)
const owner=id=>byId.get(id).heroId
const ids=t=>t.map(h=>h.id)

// Classify the offer before purchase or healing. An illegal untreated
// lineup takes priority over no continuing winner or no remaining rank I.
function survey(route,boss,stop,record){
 const body=record.entry.kitchen??record.entry
 const {economy}=boss===3?replayAttempts(body.keeper):
  models[boss-1].settle(body[models[boss-1].id])
 const last=economy.wins.at(-1),winners=last.participants
 assert.equal(last.boss,boss-1)
 assert.equal(economy.mode,'choice')
 const basic=deckFor(economy,winners).filter(c=>c.tier==='I').map(c=>owner(c.id))
 const untreated=new Set(partyOptions(route,Math.min(7,boss-1),{health:economy.health}).map(x=>label(x.members)))
 const counts={teams:stop.teams.length,needsRest:0,noWinner:0,noRankI:0,withCards:0}
 const menus=stop.teams.map(team=>{
  const choices=models[boss].kitchen?stop.choices(team):stop.rewards(team)
  const continuing=team.filter(id=>winners.includes(id))
  const cards=choices.filter(c=>c.kind!=='heal')
  if(!untreated.has(label(team))){
   assert.deepEqual(choices,[{kind:'heal'}])
   counts.needsRest++
  }else if(!continuing.length){
   assert.equal(cards.length,0)
   counts.noWinner++
  }else if(!cards.length){
   assert.ok(!continuing.some(id=>basic.includes(id)))
   counts.noRankI++
  }else counts.withCards++
  return {team,choices,continuing:continuing.length,cards:cards.length}
 })
 return {counts,menus,winners}
}

function evaluate(boss,stop,team,baseline,options){
 const m=models[boss]
 const choices=options.length?options:[null]
 assert.ok(choices.some(c=>same(c,baseline)))
 const variants=[baseline,...choices.filter(c=>!same(c,baseline))]
 let control
 const rows=variants.map(choice=>{
  const start=stop.start(team,choice)
  const initial=m.battle(start)
  const h=initial.heroes
  assert.deepEqual(ids(h.team),team)
  const order=[...h.hand,...h.pile].map(k=>initial.deck.findIndex(c=>c.key===k))
  assert.ok(order.every(i=>i>=0)&&new Set(order).size===order.length)
  const draw=[initial.rng,h.hand.length,order]
  control??={draw,team:h.team}
  assert.deepEqual(draw,control.draw)
  if(!m.kitchen)assert.deepEqual(h.team,control.team)
  const prize=code(choice)
  const k=choice?.kind==='heal'||!choice?null:choice.key??byId.get(choice.cardId).key
  if(k){
   const slot=initial.deck.find(c=>c.key===k)
   assert.ok(team.includes(owner(slot.id)))
   assert.equal(slot.tier,choice.kind==='NEW'?'I':'II')
  }
  const {row,moves}=simulate(boss,initial,'average')
  const exposure=k?[!!row.seen[k],!!row.offered[k],!!row.cards[k]]:null
  if(exposure)assert.ok((!exposure[2]||exposure[1])&&(!exposure[1]||exposure[0]))
  return {prize,outcome:row.outcome,turns:row.turns,start:total(row.start),
   hp:total(row.life),bossHp:row.bossHp,exposure,moves}
 })
 assert.equal(new Set(rows.map(r=>r.prize)).size,rows.length)
 return {team,rows}
}

export function probe(seed,rescue){
 const route=routeFor(rescue),stops=[]
 const path=campaign(seed,rescue,'average',{control:true,visit({boss,stop,team,choice,record}){
  const {counts,menus}=survey(route,boss,stop,record)
  const main=menus.find(x=>label(x.team)===label(team))
  const primary=evaluate(boss,stop,team,choice,main.choices)
  // One additional trio containing the latest rescue. Use the first B3
  // lineup with the most continuing winners, without seeing the deal.
  const latest=route[boss-2]
  let reserve=null
  if(latest&&!team.includes(latest)){
   const alt=menus.filter(x=>x.team.includes(latest)).sort((a,b)=>b.continuing-a.continuing)[0]
   if(alt){
    const base=alt.choices.find(c=>same(c,choice))??alt.choices[0]??null
    reserve=evaluate(boss,stop,alt.team,base,alt.choices)
   }
  }
  stops.push({boss,counts,primary,reserve})
 }})
 for(const {boss,primary} of stops){
  const first=path.rows.find(r=>r.boss===boss)
  const row=primary.rows[0]
  assert.deepEqual([row.outcome,row.turns,row.hp,row.bossHp,row.moves.length],
   [first.outcome,first.turns,total(first.life),first.bossHp,first.actions])
 }
 return {seed,rescue,completed:!!path.completed,reached:path.rows.at(-1).boss,stops}
}
