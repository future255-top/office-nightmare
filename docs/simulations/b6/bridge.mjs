// Contract probe for already verified B5/B7 records. Never authorize a
// ticket here. The B5 owner compares the complete ticket with the live one.
import {isDeepStrictEqual as same} from 'node:util'
import {cards} from '../b2-cards.mjs'
import {fragmentSlot,bossIds} from './fragments.mjs'
import {restoreLoadout} from './slots.mjs'
import {capture} from './late-evidence.mjs'
import {ultimateKey} from './auditor-challenges.mjs'

const check=ok=>{if(!ok)throw new RangeError('Incompatible B5/B7 input')}
const positive=n=>Number.isSafeInteger(n)&&n>0
const name=n=>{check(positive(n)&&n<=10);return bossIds[n-1]}
const owner=new Map(cards.map(c=>[c.key,c.heroId]))
export function campaignKey(run,campaignNo){
 check(typeof run==='string' && /^[a-zA-Z0-9_-]+$/.test(run) && positive(campaignNo))
 return run+':'+campaignNo
}
export function identifyBattle(run,ticket,challenge=null,serial=1){
 const {campaignNo,boss,seed,attempt,check:stamp,visit=0}=ticket
 const campaignId=campaignKey(run,campaignNo)
 check(positive(seed)&&seed<=0xffffffff&&positive(attempt)&&Number.isSafeInteger(stamp)&&
   Number.isSafeInteger(visit)&&visit>=0&&positive(serial))
 const source=name(boss)
 if(challenge)check(challenge.campaignNo===campaignNo && visit>0 && challenge.boss<boss)
 const bossId=challenge?name(challenge.boss):source
 const battleId=[campaignId,source,seed,attempt,stamp,visit,bossId,serial].join('/')
 const id={campaignId,bossId,battleId}
 return challenge?{...id,encounter:{...id,mode:'challenge'}}:id
}
export function afterFinal(ledger,boss,serial){
 fragmentSlot(ledger)
 const {campaignId,owned}=ledger
 check(owned.length===bossIds.length&&positive(serial))
 const bossId=name(boss),battleId=[campaignId,'post',bossId,serial].join('/')
 const id={campaignId,bossId,battleId}
 return {...id,encounter:{...id,mode:'challenge'}}
}

// No fragments in today's B7. This projection reads trusted replay output
// without executing the battle a second time. For equipped fights B7 must
// invoke the B6 actions while resolving the moves, never retrofit effects.
export function projectAttempt(setup,attempt,moves){
 const {campaignId,capacity,selected}=restoreLoadout(setup,setup.loadout)
 check(setup.campaignId===campaignId && setup.bossId===bossIds[setup.ledger.owned.length] &&
  setup.ledger.owned.every((id,i)=>bossIds[i]===id))
 check(selected.length===0 && attempt.steps.length===moves.length && !setup.encounter)
 const out=[]
 let prev=attempt.initial,actions=[],puzzle=null
 for(const [i,{state:next,result}] of attempt.steps.entries()){
  const [key,arg]=moves[i]
  const {heroes:h,opening:o}=prev
  const {heroes}=next
  check(prev.outcome==='active' && (key==='end')===!!result)
  if(key==='mirror'){
   const {openingHand,layout,second}=o
   puzzle={openingHand,layout,second,marked:arg}
  }else if(!result && ['hallucination','corporate','auditor'].includes(setup.bossId) && key!=='cover'){
   const ult=key.startsWith('!')
   const slot=ult?Number(key.slice(1)):h.team.findIndex(t=>t.id===owner.get(key))
   check(h.team[slot]?.hp>0)
   const extra=Number(setup.bossId==='hallucination' && !ult && !o.paid && next.opening?.paid===true)
   actions.push({owner:slot,key:ult?ultimateKey(h.team[slot].id):key,extra})
  }
  if(result || next.outcome==='win'){
   const state={campaignId,capacity,battleId:setup.battleId,bossId:null,turn:heroes.turn,fragments:[]}
   const step={heroes,state,activations:[]}
   if(result){
    step.result=structuredClone(result)
    if(setup.bossId==='auditor'){
     // B7 keys its ulti by slot. B6 persists it by hero identity.
     const canonical=k=>/^![012]$/.test(k)?ultimateKey(h.team[Number(k[1])].id):k
     for(const part of [step.result.strike,step.result.after])
      if(part?.recent)part.recent=part.recent.map(canonical)
    }
    if(result.strike && ['corporate','hallucination'].includes(setup.bossId))
     step.evidence=capture(h,o,{...prev,actions,puzzle})
    if(result.strike && setup.bossId==='auditor'){
     const {sh,played,openingLife,weak,weakPower,redirect}=capture(h,o,prev)
     step.audit={actions:actions.map(({key,owner})=>({key,owner})),sh,played,openingLife,weak,weakPower,redirect}
    }
   }
   out.push(step)
   actions=[]
   puzzle=null
  }
  prev=next
 }
 check(prev.outcome!=='active' && same(prev,attempt.final))
 return structuredClone(out)
}
