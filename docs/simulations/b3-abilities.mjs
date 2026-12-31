// B3 · B7 supplies primary card effects and draws. For a modelled response
// use resolveBossTurn instead of endTurn. No client, saves or RNG here.
import {byId as heroes} from './b1-heroes.mjs'
import {cards} from './b2-cards.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export const limits=Object.freeze({charge:6,cost:2,hand:7,fire:4,reflectCap:8})
const profiles={
 chronos:{phase:'afterCard',target:'boss',
  passive:'Presný súčet',trigger:'Ak jeho bežná karta minie poslednú energiu, pridá úder za 1.',
  title:'Veľká uzávierka',effect:'Útok 14. Pridaj 4 za každého spojenca, ktorý už v tomto ťahu zahral kartu.'},
 aegis:{phase:'afterBlock',target:'team',
  passive:'Pamäť kryštálu',trigger:'Ak tím úplne zablokuje útok, Aegis začne ďalší ťah so štítom 1.',
  title:'Nedobytný archív',effect:'Štít 8 pre každého. Odrazí polovicu pohlteného útoku, najviac 8.'},
 ember:{phase:'onBurn',target:'boss',
  passive:'Žeravé jadro',trigger:'Prvá dávka ohňa v každom ťahu získa +1 aj pri odpálení.',
  title:'Kolaps serverovne',effect:'Útok 12 a dve dávky ohňa po 4. V rade sú najviac štyri dávky.'},
 elixir:{phase:'afterHeal',target:'team',
  passive:'Druhá dávka',trigger:'Prvý vyliečený hrdina získa v ďalšom ťahu ešte 1 HP, ak prežije.',
  title:'Núdzová obnova',effect:'Každému živému doplní až 8 HP. Prebytok zmení na štít do 5 na osobu.'},
 oracle:{phase:'afterDraw',target:'team',
  passive:'Predtucha',trigger:'Keď doberieš prvú kartu navyše v ťahu, Oracle získa štít 2.',
  title:'Druhá budúcnosť',effect:'Dobereš dve karty. Prvá z nich stojí v tomto ťahu o 1 menej.'},
 hex:{phase:'onCurse',target:'boss',
  passive:'Drobné písmo',trigger:'Prvá kliatba v každom ťahu spôsobí aj 1 bod poškodenia cez štít.',
  title:'Zakázaná kapitola',effect:'Zaútoč za 10. Ak má boss kliatbu, zopakuj posledný útok za polovicu jeho sily.'},
 aurora:{phase:'turnStart',target:'team',
  passive:'Prvé svetlo',trigger:'Na začiatku každého tretieho ťahu obnoví 2 HP najviac zranenému spojencovi.',
  title:'Polárna žiara',effect:'Tím si doplní 5 HP a začne ďalší ťah s jednou energiou navyše.'},
 volt:{phase:'afterCard',target:'boss',
  passive:'Iskrenie',trigger:'Druhá karta Volt v tom istom ťahu pridá zásah za 3.',
  title:'Búrkový front',effect:'Tri zásahy za 6. Ak prvý rozbije štít, posledný spôsobí dvojnásobnú škodu.'},
 nexus:{phase:'afterShield',target:'team',
  passive:'Väzba',trigger:'Keď Nexus prvýkrát v ťahu ochráni spojenca štítom, získa aj sama štít 2.',
  title:'Spoločná sieť',effect:'Každý získa štít 6. Najslabšiemu členovi tímu obnoví 6 HP.'},
 nox:{phase:'beforeHit',target:'boss',
  passive:'Bez stopy',trigger:'Prvý zásah Nox do nechráneného bossa v každom ťahu spôsobí 2 body navyše.',
  title:'Zatmenie',effect:'Útok za 15 cez štít. Ak má boss menej než polovicu zdravia, pridaj ďalších 5.'}
}
export const abilities=Object.freeze(Object.fromEntries(
 Object.entries(profiles).map(([id,p])=>[id,Object.freeze({...p,id,status:heroes.get(id).status})])
))

const living=s=>s.team.filter(h=>h.hp>0)
const alive=(s,id)=>s.team.find(h=>h.id===id&&h.hp>0)
const active=s=>s.boss>0&&s.team.some(h=>h.hp>0)
const requireState=(ok,message)=>{if(!ok)throw Error(message)}
const amount=n=>{
 requireState(Number.isSafeInteger(n)&&n>=0,'Neplatná hodnota')
 return n
}
const freshTurn=()=>({played:{},triggered:[],discount:null,reflect:false,heal:null,bonusEnergy:0})

function setDraws(s,hand,pile){
 const all=[...hand,...pile]
 requireState(hand.length<=limits.hand&&new Set(all).size===all.length&&
  all.every(key=>alive(s,byKey.get(key)?.heroId)),'Neplatné rozdanie')
 s.hand=[...hand]
 s.pile=[...pile]
}

// One fighter is also allowed for controlled tests. Actual parties belong to B3.2.
export function begin(ids,{hp={},maxHp={},boss=80,maxBoss=80,ward=0,fire=[],
 energy=4,charge=0,hand=[],pile=[]}={}){
 requireState(ids.length>=1&&ids.length<=3&&new Set(ids).size===ids.length,'Neplatná zostava')
 const team=ids.map(id=>{
  requireState(heroes.has(id),'Neznámy hrdina')
  const max=amount(maxHp[id]??heroes.get(id).maxHp)
  const life=amount(hp[id]??max)
  requireState(max>0&&life<=max,'Neplatné HP')
  return {id,max,hp:life,shield:0}
 })
 requireState(amount(boss)>0&&amount(maxBoss)>=boss&&amount(charge)<=limits.charge&&
  fire.length<=limits.fire&&fire.every(n=>amount(n)>0),'Neplatný stav súboja')
 const s={team,boss,maxBoss,ward:amount(ward),fire:[...fire],energy:amount(energy),
  charge,usedBy:null,turn:1,round:freshTurn(),curseUntil:0,lastAttack:0}
 requireState(active(s),'Chýba živý hrdina')
 setDraws(s,hand,pile)
 return s
}

// At most once per turn for these passives. Chronos instead checks each
// ordinary card after the refund, exactly as the v21 engine does.
function trigger(s,id){
 const h=alive(s,id)
 if(!h||s.round.triggered.includes(id))return false
 s.round.triggered.push(id)
 return true
}
function hit(s,n,pierce=false){
 const block=pierce?0:Math.min(s.ward,n)
 s.ward-=block
 s.boss=Math.max(0,s.boss-n+block)
}
function direct(s,id,n,pierce,combat){
 if(!n||!s.boss)return
 const bonus=!combat.crystal&&id==='nox'&&!s.ward&&trigger(s,'nox')?2:0
 const strike=combat.strike??hit
 strike(s,n+bonus,pierce)
}
function takeFire(s,count){
 // Detonation spends its queue even if the same card's direct hit was
 // lethal. Both end-of-turn paths already require an active fight.
 if(!count||!s.fire.length)return 0
 const power=s.fire.splice(0,count).reduce((a,b)=>a+b,0)
 return power+(trigger(s,'ember')?1:0)
}
function burn(s,count,strike=hit){
 strike(s,takeFire(s,count),true)
}
function ignite(s,n){
 if(n&&s.fire.length<limits.fire)s.fire.push(n)
}
function shield(s,id,h,n){
 h.shield+=n
 if(n&&id==='nexus'&&h.id!==id&&trigger(s,'nexus'))alive(s,id).shield+=2
}
function heal(h,n){
 const gain=Math.min(h.max-h.hp,n)
 h.hp+=gain
 return n-gain
}
function scheduleHealing(s,before){
 // Party order decides simultaneous healing. A full bar does not consume it.
 const first=s.team.find((h,i)=>h.hp>before.team[i].hp)
 if(first&&trigger(s,'elixir'))s.round.heal=first.id
}
// Temporary obstacles occupy slots, never physical cards. Availability and
// the actual draw must use the same cap. freshTurn clears it on a new deal.
const handLimit=s=>Math.min(limits.hand,s.round.handLimit??limits.hand)
function draw(s,count,discount=false){
 let drawn=0
 while(drawn<count&&s.hand.length<handLimit(s)&&s.pile.length){
  const key=s.pile.shift()
  if(!alive(s,byKey.get(key).heroId))continue
  if(discount&&!drawn)s.round.discount=key
  s.hand.push(key)
  drawn++
 }
 if(drawn&&trigger(s,'oracle'))alive(s,'oracle').shield+=2
}

export function cardCost(s,key,combat={}){
 requireState(s.hand.includes(key),'Karta nie je v ruke')
 return amount(Math.max(0,byKey.get(key).cost-Number(s.round.discount===key))+amount(combat.surcharge??0))
}

// Inputs are already evaluated primary effects, in resolution order, e.g.
// [{type:'hit',amount:4},{type:'curse',amount:2}]. Hooks never replay a card.
export function resolveCard(state,key,effects,combat={}){
 const secondary=combat.secondary??hit
 const id=byKey.get(key)?.heroId
 const cost=cardCost(state,key,combat)
 requireState(active(state)&&alive(state,id)&&state.energy>=cost,'Kartu nemožno použiť')
 const s=structuredClone(state),r=s.round
 s.hand.splice(s.hand.indexOf(key),1)
 if(r.discount===key)r.discount=null
 s.energy-=cost
 if(!s.usedBy)s.charge=Math.min(limits.charge,s.charge+cost)
 r.played[id]=(r.played[id]??0)+1
 for(const part of effects){
  const n=amount(part.amount)
  const target=alive(s,part.target)
  if(part.type==='heal'||part.type==='shield')requireState(target,'Neplatný cieľ')
  switch(part.type){
   case 'hit':
    if(n&&s.boss)s.lastAttack=n
    direct(s,id,n,part.pierce,combat)
    break
   case 'shield':shield(s,id,target,n);break
   case 'heal':heal(target,n);break
   case 'energy':s.energy+=n;break
   case 'draw':draw(s,n);break
   case 'ignite':ignite(s,n);break
   case 'burn':burn(s,n,secondary);break
   case 'curse':
    requireState(n>0,'Neplatné trvanie kliatby')
    s.curseUntil=Math.max(s.curseUntil,s.turn+n-1)
    if(trigger(s,'hex'))secondary(s,1,true)
    break
   default:throw Error('Neznámy účinok karty')
  }
 }
 if(id==='chronos'&&cost>0&&s.energy===0)secondary(s,1)
 if(id==='volt'&&r.played.volt===2&&trigger(s,'volt'))secondary(s,3)
 scheduleHealing(s,state)
 return s
}

export function canUseUltimate(s,id){
 if(!active(s)||!alive(s,id)||s.usedBy||s.charge!==limits.charge||s.energy<limits.cost)return false
 // A completely blocked draw must not spend the team's one ultimate.
 return id!=='oracle'||(s.hand.length<handLimit(s)&&s.pile.some(k=>alive(s,byKey.get(k).heroId)))
}

// Pure transition: preview by retaining state, confirm by using the result.
// Read targets and resources again at confirmation, never from a cached preview.
export function ultimate(state,id,combat={}){
 const combo=combat.combo??(n=>n)
 const strike=combat.strike??hit
 requireState(canUseUltimate(state,id),'Ulti nie je dostupná')
 const s=structuredClone(state),r=s.round,team=living(s)
 s.energy-=limits.cost
 s.charge=0
 s.usedBy=id
 switch(id){
  case 'chronos':{
   const allies=Object.keys(r.played).filter(actor=>actor!==id)
   strike(s,14+combo(4*allies.length))
   break
  }
  case 'aegis':
   for(const h of team)shield(s,id,h,8)
   r.reflect=true
   break
  case 'ember':
   strike(s,12)
   ignite(s,4)
   ignite(s,4)
   break
  case 'elixir':
   for(const h of team)shield(s,id,h,Math.min(5,heal(h,8)))
   break
  case 'oracle':draw(s,2,true);break
  case 'hex':
   strike(s,10)
   if(s.boss&&s.turn<=s.curseUntil)strike(s,combo(Math.floor(s.lastAttack/2)))
   break
  case 'aurora':
   for(const h of team)heal(h,5)
   r.bonusEnergy=1
   break
  case 'volt':{
   const ward=s.ward
   strike(s,6)
   const broken=!combat.crystal&&ward>0&&s.ward===0
   if(s.boss)strike(s,6)
   if(s.boss)strike(s,broken?12:6)
   break
  }
  case 'nexus':{
   for(const h of team)shield(s,id,h,6)
   const weakest=team.reduce((a,b)=>a.hp<=b.hp?a:b)
   heal(weakest,6)
   break
  }
  case 'nox':direct(s,id,2*s.boss<s.maxBoss?20:15,true,combat);break
  default:throw Error('Chýba pravidlo ulti')
 }
 scheduleHealing(s,state)
 return s
}

// Standalone B3 reference only. Damage comes from the intent after targeting,
// before team shields. Resolve every victim before the one combined reflection.
export function endTurn(state,incoming={},next={}){
 requireState(active(state),'Súboj sa už skončil')
 const s=structuredClone(state)
 burn(s,1)
 if(!s.boss)return s
 let absorbed=0,blocked=false
 for(const [id,value] of Object.entries(incoming)){
  const h=alive(s,id)
  requireState(h,'Neplatný cieľ útoku')
  const damage=amount(value),saved=Math.min(h.shield,damage)
  absorbed+=saved
  blocked||=damage>0&&saved===damage
  h.shield-=saved
  h.hp=Math.max(0,h.hp-damage+saved)
 }
 if(s.round.reflect)hit(s,Math.min(limits.reflectCap,Math.floor(absorbed/2)))
 return advanceTurn(s,blocked,next)
}

// End one hero turn against a B4 model. B3 holds current HP, ward, shields
// and energy. Keep the announcement (before, openingLife) and boss-specific
// state from the model. The caller supplies choices such as lastActor and
// perBlock. Only B4 applies the dose, incoming damage, echo and reflection.
export function resolveBossTurn(state,model,opening,effects={},next={}){
 requireState(active(state),'Súboj sa už skončil')
 requireState(state.team.length===3&&opening.turn===state.turn,'Neplatná zostava alebo ťah')
 requireState(!('tick' in effects||'reflectCap' in effects),'Dávku a odraz určuje tím')
 const s=structuredClone(state)
 const input={...opening,openingLife:opening.openingLife??opening.life,
  boss:s.boss,ward:s.ward,life:s.team.map(h=>h.hp),sh:s.team.map(h=>h.shield),e:s.energy}
 const result=model.resolve(input,{...effects,tick:takeFire(s,1),reflectCap:s.round.reflect?limits.reflectCap:0})
 const {after,blocked,stripped,fullBlocks}=result
 s.boss=after.boss
 s.ward=after.ward
 for(const [i,h] of s.team.entries()){
  h.hp=after.life[i]
  h.shield-=blocked[i]+(stripped?.[i]??0)
 }
 if(!active(s))return {heroes:s,result,opening:null}
 advanceTurn(s,fullBlocks>0,next,result.next?.energyPenalty??0)
 // Preserve the impact report. Healing changes the next announced target.
 const life=s.team.map(h=>h.hp)
 return {heroes:s,result,opening:{...structuredClone(after),life,openingLife:[...life],
  sh:s.team.map(h=>h.shield),e:s.energy}}
}

function advanceTurn(s,blocked,next,penalty=0){
 if(!active(s))return s
 const previous=s.round
 s.turn++
 s.energy=Math.max(0,amount(next.energy??4)+previous.bonusEnergy-penalty)
 s.round=freshTurn()
 for(const h of s.team)h.shield=0
 const patient=alive(s,previous.heal)
 if(patient)heal(patient,1)
 if(next.regen){
  const recipient=alive(s,next.regen.id)
  if(recipient)heal(recipient,amount(next.regen.amount))
 }
 const aegis=alive(s,'aegis')
 if(blocked&&aegis)aegis.shield=1
 if(s.turn%3===0&&trigger(s,'aurora')){
  const wounded=living(s).reduce((a,b)=>a.max-a.hp>=b.max-b.hp?a:b)
  heal(wounded,2)
 }
 // Initial draws do not trigger Oracle. The next deal belongs to B7.
 setDraws(s,next.hand??[],next.pile??[])
 return s
}
