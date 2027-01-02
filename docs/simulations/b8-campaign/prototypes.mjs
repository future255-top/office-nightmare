// Campaign rules. The client can scale maximum HP without changing historical trials.
import {highest,resolveTurn} from '../b4/turn.mjs'
import {resolveBossTurn,ultimate} from '../b3-abilities.mjs'
import {castModelCard} from '../b7-model-cards.mjs'
import {modelMoves} from '../b7-model-moves.mjs'
import {deal} from '../b7-trio.mjs'
import {modelParty} from '../b7-model-party.mjs'
export const draft={Firewall:158,Archivist:162,KPI:166,Replicator:170,Admin:174}
// Explicit opt-in keeps the B8.5.8 pacing experiment reproducible.
export function prototype(id,protocolSeed=null,keepPile=false,{max=draft[id],price,baseEnergy=5}={}){
 const firewall=id==='Firewall'&&protocolSeed!==null
 const metrics=id==='KPI'&&protocolSeed!==null
 const admin=id==='Admin'&&protocolSeed!==null
 const replica=id==='Replicator'&&protocolSeed!==null
 const archive=id==='Archivist'&&protocolSeed!==null
 const raw={
  intent(o,e){
   const living=o.life.flatMap((x,i)=>x?[i]:[])
   const phase=firewall?o.phase:archive||metrics||replica||admin?(o.before<max/2?2:1):(o.before<=max/2?2:1),spread=o.turn%3===2
   const aim=living.includes(e.redirect)?e.redirect:highest(living,o.openingLife)
   const target=spread?living:[aim]
   const penalty=id==='KPI'&&!metrics&&e.plays<3?4:0
   const copy=id==='Replicator'&&!replica?Math.min(5,Math.floor(e.direct/2)):0
   const boost=firewall?(o.protocol==='attack'?(phase===2?5:3):0):(phase===2?2:0)
   const force=(spread?7:15)+boost+penalty+copy+(admin&&e.watch?4:0)-(o.weak?e.weakPower:0)
   const notice=firewall?{protocol:o.protocol,remaining:o.protocol==='repair'?Math.max(0,12-o.before+o.boss):null}:{}
   return {...notice,name:id,target,spread,phase,force,forces:o.life.map((_,i)=>target.includes(i)?force+(replica&&i===aim?e.extra:0):0)}
  },
  resolve(o,e,plan=raw.intent(o,e)){
   const r=resolveTurn(o,e,plan)
   if(firewall&&o.protocol==='repair'&&r.outcome==='active'){
    r.interrupted=o.before-o.boss+r.tick>=12
    r.healed=r.interrupted?0:Math.min(8,max-r.after.boss)
    r.after.boss+=r.healed
    r.after.before=r.after.boss
   }
   return r
  }
 }
 const effects=s=>({perBlock:s.perBlock,weakPower:s.weakPower??3,guard:s.guard,redirect:s.redirect,
  plays:s.played.length,direct:s.previousDirect, watch:s.locks?.includes('watch'),extra:s.replicaExtra??0})
 function intent(s){
  if(s.outcome!=='active')return null
  return raw.intent({...s.opening,boss:s.heroes.boss,life:s.heroes.team.map(t=>t.hp)},effects(s))
 }
 function fresh(s,blocked=[],previous=null){
  const h=s.heroes
  if(s.outcome==='active'&&firewall){
   const phase=previous?.phase===2||h.boss<max/2?2:1
   const options=['shield','attack','repair'].filter(x=>!(phase===2&&x===previous?.protocol)&&!(x==='repair'&&h.boss===max))
   let n=(protocolSeed^Math.imul(h.turn,0x9e3779b1))>>>0
   n=Math.imul(n^(n>>>16),0x45d9f3b)
   const protocol=options[((n^(n>>>16))>>>0)%options.length]
   h.ward=protocol==='shield'?(phase===2?11:8):0
   Object.assign(s.opening,{protocol,phase,ward:h.ward})
  }else if(s.outcome==='active'&&id==='Firewall')h.ward=h.turn%2?7:0
  if(id==='Admin'&&!admin&&h.turn%2===0)h.energy=Math.max(0,h.energy-1)
  return {...s,previousDirect:0,previousHero:null,played:[],blocked}
 }
 function battle(entry){
  const {deck,heroes}=modelParty(entry)
  const {life,rng}=entry.board
  return fresh({deck,heroes,rng,discard:[],loan:0,perBlock:0,outcome:'active',
   opening:{turn:1,boss:max,before:max,life,openingLife:life,weak:false,ward:0}})
 }
 function moves(s){return modelMoves(s).filter(([k])=>!s.blocked.includes(k))}
 function step(s,move){
  const [k]=move
  if(k==='end'){
   // Supply the live quote only to this resolution, without a global trial hook.
   const resolver=price?{resolve:(o,e)=>raw.resolve(o,e,price(s,raw.intent(o,e)))}:raw
   const {heroes,opening,result}=resolveBossTurn(s.heroes,resolver,s.opening,effects(s),{energy:baseEnergy-s.loan,regen:s.regen})
   const n=deal(heroes,s.rng,(archive||metrics||keepPile)?s.heroes.pile:heroes.pile,s.discard.concat(s.heroes.hand),!!opening,
    id==='Admin'&&!admin&&heroes.turn%2===1?4:id==='Archivist'&&s.archiveBonus?6:5)
   const banned=id==='Archivist'?s.played.filter(x=>!x.startsWith('!')).slice(-2):[]
   return {state:fresh({...n,opening,deck:s.deck,outcome:result.outcome},banned,s.opening),result}
  }
  const actor=k.startsWith('!')?s.heroes.team[Number(k[1])].id:s.deck.find(c=>c.key===k).owner
  const next=k.startsWith('!')?{...s,heroes:ultimate(s.heroes,actor),previousDirect:0}:
   castModelCard(s,move,raw,effects,intent,replica?s.combat:undefined)
  next.previousHero=k.startsWith('!')?null:actor
  next.played=s.played.concat(k)
  if(!next.heroes.boss)next.outcome='win'
  return {state:next}
 }
 return {battle,intent,moves,step,special:()=>[],startProtocols:s=>fresh(structuredClone(s))}
}
