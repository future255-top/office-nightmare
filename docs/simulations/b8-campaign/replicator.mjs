import {prototype} from './prototypes.mjs'
import {recipes,allRecipes} from './synergy.mjs'
import {cards} from '../b2-cards.mjs'
import {cardRecord} from '../b2-card-audit.mjs'
const basic=prototype('Replicator',0,true)
const owner=new Map(cards.map(c=>[c.key,c.heroId]))
export function imitation(slot){
 const {effect,value}=cardRecord(slot.id,slot.tier)
 if(['shield','shieldAll','redirect','shieldHeal'].includes(effect))return ['shield',Math.min(8,value)]
 if(['overflow','splitHeal','regen','heal','healAll'].includes(effect))return ['heal',Math.min(7,value)]
 if(['loan','scry','redraw'].includes(effect))return ['energy',3]
 if(['weaken','curse'].includes(effect))return ['weak',2]
 return ['attack',Math.min(8,Math.floor(value/2))]
}
export function interruption(played,targets,secret,list=recipes){
 const k=played.at(-1)
 let amount=0
 for(const {keys} of list){
  if(keys.at(-1)!==k)continue
  let i=0
  for(const key of played)if(key===keys[i])i++
  if(i!==keys.length)continue
  if(i===3&&!secret)return 15
  if(i===2&&keys.every(x=>targets.includes(owner.get(x))))amount=10
 }
 return amount
}
function scan(s,seed,secret=false){
 const living=s.heroes.team.filter(t=>t.hp).map(t=>t.id)
 const i=(Math.imul(seed+31*s.heroes.turn,0x45d9f3b)>>>8)%living.length
 const targets=living.slice(i).concat(living.slice(0,i)).slice(0,s.heroes.boss<85?2:1)
 return {...s,scan:{targets,copies:{},broken:0,left:2},secret,weakCopy:0}
}
function report(s){
 const a=s.scan
 const out={extra:0,shield:0,heal:0,weak:0}
 if(s.replaceCopy||a.left!==1||a.broken)return out
 for(const id of a.targets){
  const [type,n]=a.copies[id]??['attack',4]
  out[['attack','energy'].includes(type)?'extra':type]+=n
 }
 return out
}
export function replicator(seed,expanded=false){
 function step(s,move){
  const a=s.scan,k=move[0]
  if(k==='end'){
   const v=report(s)
   const r=basic.step({...s,replicaExtra:v.extra},move),n=r.state
   if(n.outcome!=='active')return r
   if(a.left===2)r.state={...n,secret:s.secret,weakCopy:0,scan:{...a,left:1}}
   else{
    n.opening.boss=n.opening.before=n.heroes.boss=Math.min(170,n.heroes.boss+v.heal)
    n.opening.ward=n.heroes.ward=v.shield
    r.state={...scan(n,seed,s.secret),weakCopy:v.weak}
   }
   return r
  }
  if(k.startsWith('!'))return basic.step(s,move)
  let weak=s.weakCopy
  const combat=weak?{strike(h,n,pierce){
   const amount=Math.max(0,n-weak);weak=0
   const stopped=pierce?0:Math.min(h.ward,amount)
   h.ward-=stopped;h.boss=Math.max(0,h.boss-amount+stopped)
  }}:undefined
  const r=basic.step({...s,combat},move),n=r.state
  delete n.combat
  n.weakCopy=weak
  const id=owner.get(k),copies={...a.copies}
  if(!a.broken&&a.targets.includes(id)&&!copies[id])copies[id]=imitation(s.deck.find(c=>c.key===k))
  const broken=Math.max(a.broken,interruption(n.played,a.targets,s.secret,expanded?allRecipes:recipes))
  n.heroes.boss=Math.max(0,n.heroes.boss-(broken-a.broken))
  if(!n.heroes.boss)n.outcome='win'
  n.secret=s.secret||broken===15
  n.scan={...a,broken,copies:broken?{}:copies}
  return r
 }
 return {...basic,start:s=>scan(s,seed),step,intent(s){
  const p=basic.intent({...s,replicaExtra:report(s).extra})
  return p&&{...p,scan:s.scan}
 }}
}
