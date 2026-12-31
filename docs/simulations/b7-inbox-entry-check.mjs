// The original campaign supplies only decisions through Keeper. It has
// no third battle. Check the model against the individual B1–B5 contracts.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {teams} from '../../v2/campaign/path.mjs'
import {byId as heroes} from './b1-heroes.mjs'
import {cardsForHero,byId} from './b2-cards.mjs'
import {rewardOptions} from './b5/rewards.mjs'
import {afterHydra,fight} from './b4-controls.mjs'
import {rewardEntries} from './b4-returns.mjs'
import {fightRecord} from './b7-keeper-fight-check.mjs'
import {rules as keeperRules,replayAttempts} from './b7-keeper-retry.mjs'
import {rules,prepareInbox,startInbox} from './b7-inbox-entry.mjs'

function logFor(run,hydra,moves){
 const record=fightRecord(run,hydra.moves,moves)
 const log={rules:keeperRules,campaignNo:1,entry:record.entry,events:[]}
 const {ticket}=replayAttempts(log)
 log.events.push({type:'play',ticket,from:0,moves:record.moves})
 return log
}

export function keeperLog(seed,rescue,team,prize){
 const {hydra,reward}=afterHydra(seed,rescue,seed===47?'greedy':'firstTwo')
 const run=rewardEntries(reward,team).runs[prize]
 return logFor(run,hydra,fight(run).moves)
}

// Fixed physical positions after two seed steps and the K1.4 shuffle.
// These are simulator fixtures, not a third deal from the live game.
const draws={
 47:[[7,8,0,4,6,1,5,3,2],366178839],
 1027:[[8,7,4,5,0,3,1,6,2],3930971051],
 1028:[[1,8,3,4,7,0,2,5,6],573139292]
}
const base=id=>cardsForHero(id).filter(c=>c.kind==='base')
const names=['aegis','chronos','ember','elixir']

// Start with v21's locked first payment, independently apply the final HP
// and add the two rescues, including the reserve v21 cannot field.
function recovered(route,plan,life){
 const pool={}
 for(const id of [...names.slice(0,3),...route.slice(0,2)]){
  const max=heroes.get(id).maxHp
  const i=names.indexOf(id),slot=plan.party.indexOf(i)
  const {wound=false,hp=max}=plan.pool[i]??{}
  pool[id]=slot<0?{hp,wound,down:false}:
   {hp:Math.ceil((max+life[slot])/2),wound:life[slot]===0,down:life[slot]===0}
 }
 return pool
}

function expectedDeck(team,choices){
 const deck=team.flatMap(id=>base(id).map(({key,id})=>({slot:key,key,id,tier:'I'})))
 for(const pick of choices){
  const card=deck.find(c=>c.key===(pick.replace??pick.key))
  if(!card)continue // Earlier recipient now rests.
  if(pick.kind==='II')card.tier='II'
  else{
   const extra=cardsForHero(byId.get(card.id).heroId).find(c=>c.kind==='additional')
   assert.equal(extra.key,pick.key)
   Object.assign(card,{key:extra.key,id:extra.id,tier:'I'})
  }
 }
 return deck
}

function verify(entry,seed,route,pool,team,choices,stats){
 const {first,announcement,attempt,plan}=entry
 const deck=expectedDeck(team,choices)
 assert.deepEqual(entry.route,route)
 assert.deepEqual(entry.deck,deck)
 assert.deepEqual(attempt.economy.health,pool)
 assert.deepEqual(attempt.economy.transfer,team.map(id=>({id,before:pool[id].hp,give:0,receive:0})))
 assert.deepEqual(plan.emergency,[])
 assert.deepEqual([...plan.rest].sort(),Object.keys(pool).filter(id=>pool[id].down).sort())
 assert.equal(plan.purchases.length,1)
 assert.equal(plan.purchases[0].cost,0)
 assert.deepEqual(attempt.economy.claims.map(c=>c.after),[1,2])
 assert.deepEqual(attempt.economy.wins.map(w=>w.boss),[1,2])
 assert.deepEqual(attempt.entry.battle,{campaignNo:1,boss:3,seed,team})
 const h=first.heroes
 const life=team.map(id=>pool[id].hp)
 assert.deepEqual(h.team,team.map(id=>{
  const max=heroes.get(id).maxHp
  return {id,hp:pool[id].hp,max:pool[id].wound?Math.ceil(3*max/4):max,shield:0}
 }))
 const [positions,rng]=draws[seed]
 const cards=positions.map(i=>deck[i])
 const {board}=attempt.entry
 assert.deepEqual([...board.hand,...board.pile],cards.map(c=>c.slot))
 assert.deepEqual(h.hand,cards.slice(0,5).map(c=>c.key))
 assert.deepEqual(h.pile,cards.slice(5).map(c=>c.key))
 assert.deepEqual([h.turn,h.energy,h.charge,h.fire,h.ward,first.discard,first.rng],[1,4,0,[],0,[],rng])
 assert.deepEqual(first.opening.openingHand,positions.slice(0,5).map(i=>({id:deck[i].key,owner:Math.floor(i/3)})))
 const max=Math.max(...life)
 if(life.filter(hp=>hp===max).length>1)stats.ties++
 assert.deepEqual(announcement.target,[life.indexOf(max)])
 assert.deepEqual(announcement.hand.kept,h.hand)
 assert.deepEqual([first.opening.spam,announcement.name,announcement.force,announcement.outgoingSpam],
  [0,'Duplicitné správy',15,1])
}

function checkWin(log,route,plan,life,stats){
 const {seed}=log.entry.hydra
 const stop=prepareInbox(log)
 const {economy}=replayAttempts(log)
 const pool=recovered(route,plan,life)
 assert.deepEqual(economy.health,pool)
 const survivors=Object.keys(pool).filter(id=>!pool[id].down)
 const down=5-survivors.length
 stats.winsByDown[down]++
 assert.equal(stop.teams.length,[10,4,1][down])
 assert.equal(new Set(stop.teams.map(t=>[...t].sort().join(','))).size,stop.teams.length)
 for(const trio of stop.teams){
  assert.ok(trio.every(id=>survivors.includes(id)))
  stats.trios++
  for(const a of trio)for(const b of trio){
   if(a===b)continue
   const team=[a,b,trio.find(x=>x!==a&&x!==b)]
   const offers=stop.rewards(team)
   const {options}=rewardOptions(economy,team)
   assert.ok(offers.length)
   assert.deepEqual(offers,options.map(({order})=>order.replace?
    {kind:'NEW',replace:byId.get(order.replace).key,key:byId.get(order.cardId).key}:
    {kind:'II',key:byId.get(order.cardId).key}))
   assert.deepEqual(new Set(options.map(o=>byId.get(o.order.cardId).heroId)),
    new Set(economy.wins[1].participants.filter(id=>team.includes(id))))
   stats.orders++
   for(const reward of offers){
    const entry=stop.start(team,reward)
    verify(entry,seed,route,pool,team,[log.entry.reward,reward],stats)
    stats[reward.kind]++
    if(reward.kind==='II'&&log.entry.reward.kind==='NEW'&&reward.key===log.entry.reward.key)
     stats.improvedSwap++
    if(reward===offers[0]){
     assert.deepEqual(entry.plan,stop.preview(team,reward))
     stats.previews++
    }
    if(reward===offers[0]&&team[0]===trio[0]&&team[1]===trio[1]){
     const record={rules,keeper:log,team,reward}
     assert.deepEqual(startInbox(JSON.parse(JSON.stringify(record))),entry)
     stats.reloads++
    }
   }
  }
 }
}

export function compareInbox(){
 const stats={keepers:0,winsByDown:[0,0,0],trios:0,orders:0,II:0,NEW:0,improvedSwap:0,ties:0,previews:0,reloads:0}
 for(const seed of [47,1027,1028])for(const rescue of rescuable){
  const {hydra,reward}=afterHydra(seed,rescue,seed===47?'greedy':'firstTwo')
  const route=reward.route.map(id=>id.toLowerCase())
  for(const index of teams(reward)){
   const {plan,runs}=rewardEntries(reward,index)
   for(const run of Object.values(runs)){
    stats.keepers++
    const ref=fight(run)
    if(ref.result==='win')checkWin(logFor(run,hydra,ref.moves),route,plan,ref.s.life,stats)
   }
  }
 }
 assert.equal(stats.keepers,391)
 assert.deepEqual(stats.winsByDown,[15,90,34])
 assert.equal(stats.orders,6*stats.trios)
 assert.equal(stats.trios,stats.reloads)
 assert.deepEqual([stats.II,stats.NEW,stats.improvedSwap,stats.ties],[14028,11394,798,1344])
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log(JSON.stringify(compareInbox(),null,2))
}
