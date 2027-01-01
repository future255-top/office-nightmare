// Shared B7 rules for the v21 trios. Arena owns only the v21 shuffle.
// B2 supplies card values, B3 owns the team and B4 resolves the response.
import {makeArena} from './k14-arena.mjs'
import {cards} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {cardCost,resolveCard,ultimate,resolveBossTurn} from './b3-abilities.mjs'

// Optional isolated observer for a confirmed B7 cast. A symbol keeps
// the observation outside the serialised campaign and B3 state.
export const observeParts=Symbol('B7 parts')
export const party=Object.freeze(['aegis','chronos','ember'])
const arena=makeArena()
// Elixir may replace one fighter, but did not fight Hydra and so brings
// only her starting cards. Reward eligibility is checked by startKeeper.
const trio=cards.filter(c=>party.includes(c.heroId)||(c.heroId==='elixir'&&c.kind==='base'))
const deckCards=new Map(trio.map(c=>[c.key,cardRecord(c.id)]))
const upgrades=new Map(trio.filter(c=>c.kind==='base').map(c=>[c.key,cardRecord(c.id,'II')]))
export const trioCard=(key,upgrade)=>(key===upgrade?upgrades:deckCards).get(key)

export function initialDeal(seed,heroes){
 const {rng,discard}=arena.begin(0,seed)
 return deal(heroes,rng,[],discard,true)
}

const handSize=5
const owners=new Map(cards.map(c=>[c.key,c.heroId]))

// Draw only after the casualties are known. Used cards precede the rest of
// the old hand in the discard pile. A terminal response never draws again.
export function deal(heroes,rng,pile,discard,active,size=handSize){
 const live=new Set(heroes.team.filter(h=>h.hp).map(h=>h.id))
 const keep=key=>live.has(owners.get(key))
 const deck={rng,hand:[],pile:pile.filter(keep),discard:discard.filter(keep)}
 if(active)arena.draw(deck,size)
 heroes.hand=deck.hand
 heroes.pile=deck.pile
 return {heroes,rng:deck.rng,discard:deck.discard,loan:0,perBlock:0}
}

// Resolve primary effects from the original B2 cards. B3 pays the cost,
// handles the passive triggers and owns the charge, shields and fire queue.
export function playTrioCard(state,card,aim,actor,model,effects,combat){
 const {heroes}=state
 const {key,effect,value,params}=card
 const combo=combat?.combo??(n=>n)
 const target=heroes.team[aim]
 if(card.target==='ally'&&!target.hp)throw Error('Neplatný cieľ')
 const hit=amount=>({type:'hit',amount})
 const heal=(h,n)=>({type:'heal',target:h.id,amount:n})
 const shield=h=>({type:'shield',target:h.id,amount:value})
 const next={...state,discard:[...state.discard,key]}
 let parts=[]
 switch(effect){
  case 'attack':parts=[hit(value)];break
  case 'bash':{
   const owner=heroes.team.find(h=>h.id===card.heroId)
   parts=[hit(value+combo(owner.shield?params.shieldBonus:0))]
   break
  }
  case 'shield':parts=[shield(target)];break
  case 'shieldAll':parts=heroes.team.filter(h=>h.hp).map(shield);break
  case 'redirect':
   next.redirect=actor
   parts=[shield(heroes.team[next.redirect])]
   break
  case 'echo':
   parts=[hit(value+combo(Math.min(params.echoCap,state.previousDirect??0)))]
   break
  case 'coverFire':{
   // Payment may spread Overtime. Preview only the targets, never resolve
   // the attack here. The selected ally must live even for a single target.
   const e=heroes.energy-cardCost(heroes,key,combat)
   if(e<0)throw Error('Kartu nemožno použiť')
   const attack=model.intent({...state.opening,boss:heroes.boss,e},effects)
   parts=[{type:'ignite',amount:value}]
   if(attack.target.length>1)parts.push({type:'shield',target:target.id,amount:params.areaShield})
   break
  }
  case 'overflow':{
   const excess=Math.max(0,value-(target.max-target.hp))
   parts=[heal(target,value)]
   if(excess)parts.push({type:'shield',target:target.id,amount:excess})
   break
  }
  case 'splitHeal':
   parts=heroes.team.filter(h=>h.hp).map(h=>heal(h,value+(h===target?params.targetBonus:0)))
   break
  case 'regen':
   parts=[heal(target,value)]
   next.regen={id:target.id,amount:value}
   break
  case 'serum':{
   // Preserve the burn queue. With no fire, equal HP favours the first
   // living, wounded ally in party order, even when Elixir is that ally.
   const burning=heroes.fire.length>0
   parts=[hit(value+combo(burning?params.burnBonus:0))]
   if(!burning){
    const patient=heroes.team.filter(h=>h.hp>0&&h.hp<h.max).sort((a,b)=>a.hp-b.hp)[0]
    if(patient)parts.push(heal(patient,params.heal))
   }
   break
  }
  case 'weaken':next.opening={...state.opening,weak:true};break
  case 'burn':parts=Array.from({length:params.doses},()=>({type:'ignite',amount:value}));break
  case 'detonate':parts=[hit(value),{type:'burn',amount:combo(heroes.fire.length)}];break
  case 'counter':
   parts=[hit(value)]
   next.perBlock=params.perBlock
   break
  case 'loan':
   parts=[{type:'energy',amount:value}]
   next.loan=params.debt
   break
  default:throw Error('Chýba pravidlo karty '+key)
 }
 if(card.extras)parts.push(...card.extras)
 next.heroes=resolveCard(heroes,key,parts,combat)
 state[observeParts]?.(structuredClone(parts))
 // B3's lastAttack can survive a support card. Echo looks back exactly
 // one play and ignores absorption, burning and passive damage.
 if(state.swap?.key==='B'||state.previousDirect!==undefined)
  next.previousDirect=parts.find(p=>p.type==='hit')?.amount??0
 return next
}

// One immutable decision. Keep the impact report apart from next-turn HP.
export function stepTrio(state,move,model,upgrade=null,effects={}){
 if(state.outcome!=='active')throw Error('Súboj sa už skončil')
 if(!Array.isArray(move)||move.length<1||move.length>2||typeof move[0]!=='string')
  throw Error('Neplatná akcia')
 const [key,aim=0]=move,card=trioCard(key,upgrade)
 // v21's firstTwo policy supplies a slot even for untargeted cards.
 // Only a targeted effect reads it or requires a living recipient.
 if(!Number.isInteger(aim)||aim<0||aim>=state.heroes.team.length)
  throw Error('Neplatný cieľ')
 const {heroes,opening,perBlock,loan,rng,discard}=state
 if(key==='end'){
  const resolved=resolveBossTurn(heroes,model,opening,{...effects,perBlock},{energy:4-loan})
  const {result}=resolved
  const next=deal(resolved.heroes,rng,heroes.pile,discard.concat(heroes.hand),result.outcome==='active')
  return {state:{...next,opening:resolved.opening,outcome:result.outcome},result}
 }
 let next,actor
 if(/^![012]$/.test(key)){
  actor=Number(key[1])
  next={...state,heroes:ultimate(heroes,heroes.team[actor].id)}
  if(state.swap?.key==='B')next.previousDirect=0
 }else{
  if(!card)throw Error('Neznáma karta '+key)
  if(key===state.swap?.replace||(!upgrades.has(key)&&key!==state.swap?.key))
   throw Error('Karta nie je v aktívnej sade')
  actor=heroes.team.findIndex(h=>h.id===card.heroId)
  if(actor<0)throw Error('Vlastník karty nie je v zostave')
  next=playTrioCard(state,card,aim,actor,model,effects)
 }
 // A lethal card wins immediately, before any end-of-turn fire or attack.
 if(!next.heroes.boss){
  next.outcome='win'
  next.opening=null
 }
 return {state:next,result:null,actor}
}
