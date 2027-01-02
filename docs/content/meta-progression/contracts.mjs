import {check,bosses,difficulties,modes} from './catalog.mjs'
import {kitchenEvents} from './kitchen-adapter.mjs'
export const versions=Object.freeze({campaign:'ON/1',profile:2,kitchen:'C2/1',dialogue:'bd-sk-2',legacy:21})
const translation={Firewall:'firewall',KPI:'kpi',Archivist:'archivist',Replicator:'replica',Admin:'admin',corporate:'architect'}
export function dialogueId(boss){
 check(bosses.some(b=>b.id===boss))
 return translation[boss]??boss
}
export function dialogueMode(mode){
 check(modes.includes(mode))
 return mode==='campaign'?'story':'free'
}
export const token=s=>typeof s==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(s)
export function packetEvents(slot,batch,decision){
 const {campaign,revision,expected,events,visit}=batch
 check(token(campaign)&&token(decision)&&Number.isSafeInteger(revision)&&revision>0&&expected===revision-1)
 const out=kitchenEvents(slot,visit,batch)
 const changes=events.filter(e=>e.type==='difficulty')
 check(changes.length<=1)
 for(const e of changes){
   check(e.key===[campaign,visit,'difficulty',revision].join('/')&&e.mode==='campaign'&&
     e.at===visit*3&&difficulties.includes(e.difficulty))
   // Decision IDs are global and durable, even across a kitchen rewind.
   out.push({type:'difficulty',mode:'campaign',slot,run:campaign,key:'ks9/difficulty/'+decision,
     at:e.at,difficulty:e.difficulty})
 }
 return out
}
