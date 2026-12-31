// Offline v21 transition. No campaign save, precomputed HP or imported draw.
import {isDeepStrictEqual as same} from 'node:util'
import {byId as heroes} from './b1-heroes.mjs'
import {routeFor} from './b1-routes.mjs'
import {cards,cardsForHero} from './b2-cards.mjs'
import {partyOptions} from './b3-parties.mjs'
import {begin} from './b3-abilities.mjs'
import {keeper,intent} from './b4/keeper.mjs'
import {replayHydra} from './b7-hydra.mjs'
import {makeArena} from './k14-arena.mjs'
import {parties,tradable} from './k15-rules.mjs'
import {keeperSeed} from './k16-match.mjs'
import {recruit,victory,lock,limit} from './k29-injury.mjs'

export const rules='B7.1b/keeper-entry/v21/1'
const byKey=new Map(cards.map(c=>[c.key,c]))

function offers(id){
 const own=cardsForHero(id)
 const extra=own.find(c=>c.kind==='additional')
 const base=own.filter(c=>c.kind==='base')
 return [
  ...base.map(({key})=>({kind:'II',key})),
  ...base.filter(c=>tradable(c.key)).map(({key})=>({kind:'NEW',key:extra.key,replace:key}))
 ]
}

// Shuffle the original nine slots, even after a swap. The arena uses v,g,d
// for Aegis. B2 catalog order is v,d,g. B3 must see the actual card keys.
function deal(seed,slots,team,reward,pool){
 const arena=makeArena({slots})
 const draw=arena.begin(1,keeperSeed(seed))
 arena.draw(draw,5)
 const active=slot=>slot===reward.replace?reward.key:slot
 const deck=arena.deck.map(slot=>{
  const key=active(slot),tier=reward.kind==='II'&&reward.key===slot?'II':'I'
  return {slot,key,id:byKey.get(key).id,tier}
 })
 const hp={},maxHp={}
 for(const id of team){
  hp[id]=pool[id].hp
  maxHp[id]=limit(pool[id])
 }
 const first=keeperOpening(team,hp,maxHp,draw,active)
 return {deck,first,announcement:intent(first.opening)}
}

// Use the original slot order for both a fresh deal and a B5 restart.
export function keeperOpening(team,hp,maxHp,draw,active){
 const boss=keeper.maxHp
 const heroes=begin(team,{hp,maxHp,boss,maxBoss:boss,hand:draw.hand.map(active),pile:draw.pile.map(active)})
 const opening={turn:heroes.turn,boss,before:boss,life:heroes.team.map(h=>h.hp),
  sh:heroes.team.map(h=>h.shield),e:heroes.energy,ward:heroes.ward,weak:false}
 return {heroes,opening,rng:draw.rng,discard:[...draw.discard],loan:0,perBlock:0,outcome:'active'}
}

// One won Hydra may be compared across many independent reward choices.
// Neither the public preview nor a previous deal can mutate the next start.
export function prepareKeeper(record){
 const {final,rescue}=replayHydra(record)
 if(final.outcome!=='win')throw Error('Keeper vyžaduje víťazstvo nad Hydrou')
 const {seed}=record,previous=final.heroes.team
 const ids=previous.map(h=>h.id),unlocks=[]
 if(heroes.get(rescue).status==='live'){
  ids.push(rescue)
  unlocks.push(heroes.get(rescue).maxHp)
 }
 const won=victory(1,previous.map(h=>recruit(h.max)),[0,1,2],previous.map(h=>h.hp),unlocks)
 const health=Object.fromEntries(ids.map((id,i)=>[id,{...won.pool[i],down:won.down.includes(i)}]))
 const legal=partyOptions(routeFor(rescue),1,{mode:'v21',health})
 // B3 checks membership. v21 keeps each remaining fighter in the same slot.
 const options=parties.filter(slots=>legal.some(({members})=>slots.every(i=>members.includes(ids[i]))))
  .map(slots=>({
   team:slots.map(i=>ids[i]),
   rewards:slots.filter(i=>won.last.includes(i)).flatMap(i=>offers(ids[i]))
  }))
 function start(team,reward){
  const choice=options.find(option=>same(option.team,team))
  if(!choice)throw Error('Neplatná zostava pre Keepera')
  if(!choice.rewards.some(r=>same(r,reward)))throw Error('Neplatná odmena po Hydre')
  const slots=team.map(id=>ids.indexOf(id))
  const paid=lock(won,slots,reward.kind)
  const pool=Object.fromEntries(ids.map((id,i)=>[id,paid.pool[i]]))
  const transfers=ids.map((id,i)=>({id,give:paid.give[i],receive:paid.receive[i]}))
  return {seed,rescue,team:[...team],reward:{...reward},pool,transfers,
   emergency:paid.emergency.map(i=>ids[i]),rest:paid.rest.map(i=>ids[i]),
   ...deal(seed,slots,team,reward,pool)}
 }
 return {options:structuredClone(options),start}
}

export function startKeeper(record){
 if(record?.rules!==rules||!same(Object.keys(record).sort(),['hydra','reward','rules','team']))
  throw Error('Neplatný záznam alebo verzia pravidiel')
 return prepareKeeper(record.hydra).start(record.team,record.reward)
}
