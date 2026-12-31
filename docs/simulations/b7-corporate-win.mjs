import {unlockedFor} from './b1-routes.mjs'
import {settleCorporate} from './b7-corporate-retry.mjs'

// A read-only summary derived from the confirmed attempts. Use the actual
// final HP for the ending, not B5's recovered health. No live profile writes.
export function completeCampaign(record){
 const {economy,route,recovery}=settleCorporate(record)
 const {wins,campaignNo}=economy
 if(wins.length!==10||wins.at(-1).kind!=='finale'||economy.entry)
  throw Error('Chýba ukončenie kampane')
 const battles=wins.map(({boss,seed,participants,kind,kitchen},i)=>{
  const available=unlockedFor(route,Math.min(i,route.length)).map(h=>h.id)
  if(boss!==i+1||!participants.every(id=>available.includes(id)))
   throw Error('Neplatné poradie súbojov alebo záchran')
  return {boss,seed,team:[...participants],rescue:route[i]??null,kind,
   kitchen:kitchen?structuredClone(kitchen.choice):null}
 })
 return {campaignNo,route:[...route],battles,
  finalTeam:recovery.map(({id,before})=>({id,hp:before})),economy}
}
