// Card effects shared by the model encounters beyond v21.
import {specialize} from './b7-mastery.mjs'
import {byId} from './b2-cards.mjs'
import {cardRecord} from './b2-card-audit.mjs'
import {resolveCard,cardCost} from './b3-abilities.mjs'
import {playTrioCard,observeParts} from './b7-trio.mjs'

const offensive=new Set(['chronos','ember','hex','volt','nox'])
export function canAim(s,key){
 if(/^![012]$/.test(key))return offensive.has(s.heroes.team[Number(key[1])].id)
 const slot=s.deck.find(c=>c.key===key)
 if(!slot)return false
 const card=byId.get(slot.id)
 return card.target==='boss'&&!['weaken','burn'].includes(card.effect)
}

// B2 supplies card values. B3 owns payment, passive triggers and the
// last attack used by Hex. Echo sees only the immediately preceding card.
function playReserve(s,card,index,intent,combat){
 let h=s.heroes,parts
 const combo=combat?.combo??(n=>n)
 const {key,value,params}=card
 const ally=h.team[index]
 if(card.target==='ally'&&!ally.hp)throw Error('Neplatný cieľ')
 if(key==='Oracle-0'){
  if(index<0||index>=Math.min(value,h.pile.length))throw Error('Neplatný výber karty pre Veštbu')
  const pile=h.pile.slice()
  pile.unshift(...pile.splice(index,1))
  h={...h,pile}
  parts=[{type:'draw',amount:1}]
 }else if(key==='Oracle-1'){
  parts=[{type:'hit',amount:value+combo(h.round.triggered.includes('oracle')?3:0)}]
 }else if(key==='Oracle-2'){
  parts=h.team.filter(t=>t.hp).map(t=>({type:'shield',target:t.id,amount:value}))
  parts.push({type:'draw',amount:1})
 }else if(key==='Hex-0'){
  parts=[{type:'hit',amount:value},{type:'curse',amount:params.turns}]
 }else if(key==='Hex-2'){
  parts=[{type:'hit',amount:value,pierce:h.turn<=h.curseUntil&&(!h.ward||!!combat?.crystal||!!combo(1))}]
 }else if(key==='Aurora-0'){
  parts=[{type:ally.hp===ally.max?'shield':'heal',target:ally.id,amount:value}]
 }else if(key==='Aurora-1'){
  const first=Object.keys(h.round.played).length===0
  parts=[{type:'hit',amount:value+(first?params.firstBonus:0)}]
 }else if(key==='Aurora-2'){
  parts=h.team.filter(t=>t.hp).flatMap(t=>[
   {type:'shield',target:t.id,amount:value},{type:'heal',target:t.id,amount:params.heal}
  ])
 }else if(key==='Volt-0'){
  parts=[{type:'hit',amount:value}]
 }else if(key==='Volt-1'){
  // A single payment and passive check for the entire chain.
  parts=Array.from({length:params.hits},()=>({type:'hit',amount:value}))
 }else if(key==='Volt-2'){
  parts=[{type:'shield',target:ally.id,amount:value}]
  // Track this recipient until the real strike, including any redirection.
  s={...s,guard:{slot:index,damage:params.counter}}
 }else if(key==='Nexus-0'){
  const patient=h.team.filter(t=>t.hp).reduce((a,b)=>a.max-a.hp>=b.max-b.hp?a:b)
  parts=[{type:'shield',target:ally.id,amount:value},
   {type:'heal',target:patient.id,amount:params.heal}]
 }else if(key==='Nexus-1'){
  const full=h.team.every(t=>t.hp===t.max)
  parts=h.team.filter(t=>t.hp).map(t=>({
   type:'shield',target:t.id,amount:value+(full?params.fullBonus:0)
  }))
 }else if(key==='Nexus-2'){
  const allies=h.team.filter(t=>t.hp&&t.id!==card.heroId&&t.shield)
  parts=[{type:'hit',amount:value+combo(params.perAlly*allies.length)}]
 }else if(key==='Nox-0'){
  parts=[{type:'hit',amount:value,pierce:true}]
 }else if(key==='Nox-1'){
  // The first hit can remove the ward before B3 checks the second.
  parts=[{type:'hit',amount:value,pierce:!!card.pierce},{type:'hit',amount:value,pierce:true}]
 }else if(key==='Nox-2'){
  const {target}=intent(s)
  const single=target.length===1&&target[0]===index
  parts=[{type:'shield',target:ally.id,amount:value+(single?params.singleBonus:0)}]
 }else if(key==='Oracle-3'){
  if(index===key||!h.hand.includes(index))throw Error('Vyber inú kartu z ruky')
  const round=index===h.round.discount?{...h.round,discount:null}:h.round
  h={...h,round,hand:h.hand.filter(k=>k!==index),pile:h.pile.concat(index)}
  parts=[{type:'draw',amount:value}]
 }else if(key==='Hex-3'){
  if(h.turn>h.curseUntil)throw Error('Dodatok vyžaduje aktívnu kliatbu')
  h={...h,curseUntil:h.curseUntil+1}
  parts=[{type:'hit',amount:value}]
 }else if(key==='Aurora-3'){
  parts=h.team.filter(t=>t.hp&&2*t.hp<t.max).map(t=>({type:'heal',target:t.id,amount:value}))
 }else if(key==='Volt-3'){
  parts=[{type:'hit',amount:value}]
  if(s.previousHero==='volt')parts.push({type:'energy',amount:1})
 }else if(key==='Nexus-3'){
  const other=h.team.filter(t=>t.hp&&t!==ally).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))[0]
  parts=[ally,other].filter(Boolean).map(t=>({type:'heal',target:t.id,amount:value}))
 }else if(key==='Nox-3'){
  parts=[{type:'hit',amount:h.energy===cardCost(h,key,combat)?2*value:value}]
 }else throw Error('Chýba pravidlo rezervnej karty '+key)
 if(card.extras)parts.push(...card.extras)
 const heroes=resolveCard(h,key,parts,combat)
 // Dve cesty returns a second card before payment. Offer the hand
 // after this return so Hallucination counts the entire draw.
 s[observeParts]?.(structuredClone(parts),h)
 return {...s,discard:s.discard.concat(key),heroes,
  previousDirect:parts[0]?.type==='hit'?parts[0].amount:0}
}

export function castModelCard(s,move,model,effects,intent,combat){
 const [key,aim]=move
 const slot=s.deck.find(c=>c.key===key)
 if(!slot||!s.heroes.hand.includes(key))throw Error('Karta nie je v ruke')
 const card=cardRecord(slot.id,slot.tier)
 const cast=(state,tuned)=>applyCard(state,move,model,effects,intent,combat,tuned)
 return slot.branch?specialize(s,card,slot.branch,aim,intent,combat,cast):cast(s,card)
}
function applyCard(s,move,model,effects,intent,combat,card){
 const [key,aim]=move
 const actor=s.heroes.team.findIndex(t=>t.id===card.heroId)
 if(card.effect==='redraw'){
  if(move.length!==2||typeof aim!=='string')throw Error('Vyber kartu na vrátenie')
  return playReserve(s,card,aim,intent,combat)
 }
 const targeted=card.target==='ally'||card.effect==='scry'
 if(move.length!==(targeted?2:1)||targeted&&(!Number.isInteger(aim)||aim<0||aim>(card.effect==='scry'?card.value-1:2)))
  throw Error('Neplatný cieľ alebo výber')
 if(card.effect!=='weaken'&&!['aegis','chronos','ember','elixir'].includes(card.heroId))
  return playReserve(s,card,aim,intent,combat)
 const next=playTrioCard(s,card,aim,actor,model,effects(s),combat)
 // One pending weakening in B4. A weaker second cast cannot undo the first.
 if(card.effect==='weaken')next.weakPower=Math.max(s.weakPower??0,card.value)
 return next
}
