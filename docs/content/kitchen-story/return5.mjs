import {cast} from './room.mjs'
import {archive} from './journal5.mjs'
import {permitted} from './story5.mjs'
import {openTips,tipView,loadingEvent} from './loading4.mjs'
export {tipView,loadingEvent}

// MP52 profile v2 holds permanent entitlements. It must not move this campaign.
export function knowledge(s,mp,currentDocuments=[]){
 if(mp?.version!==2||!Array.isArray(mp.documents))throw Error('profile')
 return {owned:[...mp.documents],visible:archive(s),
  notices:currentDocuments.filter(id=>mp.documents.includes(id)).map(id=>({id,autoOpen:false})),
  people:s.room?.people??s.present??cast.slice(0,3)}
}
export function tipsFor(api,bank,s,screen,previous,random){
 const run=s.run+'-'+s.epoch
 if(previous?.run===run&&previous.screen===screen)return previous
 const c={run,screen,stage:s.stage,wins:s.rescued.length,present:s.present,
  features:{pairs:true,mastery:true,book:true},unlocked:s.tutor?.state.unlocked??[],credits:false}
 const safe=bank.map(rows=>rows.filter(r=>permitted(s,r.text)))
 const defaults=['Pred potvrdením skontroluj cenu karty.','Na poradu o šetrení papiera priniesli vytlačený zoznam účastníkov.']
 // A reduced host catalog may contain only locked rows. Fall back only if no row can be offered.
 const picker={...api,pick(lists,progress,history,rng){
  lists=lists.map((rows,i)=>{
   if(rows.some(({gate:g})=>typeof g==='number'?g<=progress.wins:g==='pairs'?progress.pairs:progress.heroes.includes(g)))return rows
   const x={text:defaults[i],gate:0}
   safe[i].push(x)
   return [x]
  })
  return api.pick(lists,progress,history,rng)
 }}
 return openTips(picker,safe,c,previous,random)
}
