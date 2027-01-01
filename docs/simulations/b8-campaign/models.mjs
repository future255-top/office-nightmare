// The same B7 entry, battle, actual transition and settlement are used in
// both a matched encounter and an unassisted campaign. No client save.
import {modelMoves} from '../b7-model-moves.mjs'
import {canAim} from '../b7-model-cards.mjs'
import {sasMoves} from '../b7-sas-turn.mjs'
import {rules as first} from '../b7-kitchen.mjs'
import {rules as second} from '../b7-second-kitchen.mjs'
import {rules as third} from '../b7-third-kitchen.mjs'
import {offer} from '../b4/hallucination.mjs'
import {limits,cardCost} from '../b3-abilities.mjs'

const ids=['','hydra','keeper','inbox','dashboard','query','sas','meeting','auditor','hallucination','corporate']
const stops={4:first,7:second,10:third}
export const models={}
for(const boss of [3,4,5,6,7,8,9,10]){
 const id=ids[boss],title=id[0].toUpperCase()+id.slice(1)
 const [combat,setup,retry]=await Promise.all(['','-entry','-retry'].map(s=>import('../b7-'+id+s+'.mjs')))
 const intent=combat[id+'Intent']
 function moves(s){
  if(boss===4)return modelMoves(s).flatMap(m=>canAim(s,m[0])?
   intent(s).playerTargets.map(t=>[m[0],t]):[m])
  if(boss===6)return sasMoves(s)
  if(boss===7)return combat.meetingMoves(s)
  if(boss===9)return combat.hallucinationMoves(s)
  return modelMoves(s)
 }
 function special(s,style){
  const plan=intent(s)
  if(boss===9&&plan.pending){
   // Clock differences are visible. Beginners do not yet read the clue.
   const marks=offer(s.opening).cards.flatMap((c,i)=>c.clock!==c.reflection?[i]:[])
   return [['mirror',style==='beginner'?[]:marks]]
  }
  if(boss===10&&plan.pending)return combat.corporateCovers(s)
  if(boss===3&&s.removed===null&&plan.hand.maxDiscard&&['defender','experienced','expert'].includes(style)){
   const {eligible,maxDiscard}=plan.hand
   return [['discard',eligible.slice(-maxDiscard)]]
  }
  return []
 }
 function log(previous,team,choice){
  const body={[ids[boss-1]]:previous,team}
  const entry=stops[boss]?{rules:setup.rules,kitchen:{rules:stops[boss],...body,choice}}:
   {rules:setup.rules,...body,reward:choice}
  return {rules:retry.rules,entry,events:[]}
 }
 const cost=combat[id+'Cost']??((s,k)=>k.startsWith('!')?limits.cost:cardCost(s.heroes,k))
 models[boss]=Object.freeze({boss,id,log,kitchen:!!stops[boss],intent,moves,special,cost,
  prepare:setup['prepare'+title],battle:combat[id+'Battle'],step:combat['step'+title+'Fight'],
  read:retry['replay'+title+'Attempts'],settle:retry['settle'+title]})
}
Object.freeze(models)
