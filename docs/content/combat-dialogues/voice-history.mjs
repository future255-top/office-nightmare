import {deliveryCatalog as catalog} from './dialogue.mjs'
import {readMemory} from './memory.mjs'
const index=new Map(catalog.flatMap(x=>x.lines.map(l=>[l.id,x])))
const ids=new Set(catalog.map(x=>x.id))
export const groupForLine=id=>index.get(id)
export function voiceHistory(profile,stored){
 if(typeof profile!=='string'||!profile.trim())throw Error('profile')
 let used=stored?.v===1&&stored.profile===profile&&Array.isArray(stored.used)?
  [...new Set(stored.used.filter(id=>ids.has(id)))].slice(-48):[]
 const protectedId=id=>id.startsWith('pair.')||id.includes('.retry.')
 return {
  // Call only when the line was actually taken, never on a preview.
  heard(line){
   const id=index.get(line?.id)?.id
   if(!id)return
   used=used.filter(x=>x!==id).concat(id)
   if(used.length>48){
    const keep=used.filter(protectedId).slice(-12)
    used.splice(used.findIndex(x=>!keep.includes(x)),1)
   }
  },
  prior(campaignId,current){
   const memory=readMemory(current,campaignId)
   return {...memory,texts:[...used]}
  },
  save:()=>({v:1,profile,used:[...used]})
 }
}
