import {parties} from '../../docs/simulations/k15-rules.mjs'
import {byId} from '../../docs/simulations/b1-heroes.mjs'
import {cardsForHero} from '../../docs/simulations/b2-cards.mjs'
import {progress,rewardChoices,inventory} from './progression.mjs'

// Permanent IDs, not the screen order. The pool after Keeper always has
// the three starters and the two actual rescues, in campaign order.
const live=['aegis','chronos','ember','elixir']
export const routeIds=p=>p.route.map(name=>name.toLowerCase())
export const poolIds=p=>[...live.slice(0,3),...routeIds(p).slice(0,p.rescued.length)]
export const rescueHealth=name=>byId.get(name.toLowerCase()).maxHp
export function openingProgress(p){
 if(!p.mastery)throw Error('Starší postup')
 const events=p.rescued.map((_,stage)=>{
  const team=parties[stage?p.run.team:0].map(i=>live[i])
  const claim=p.claims[stage]
  if(claim&&(claim.kind!=='II'||claim.replace!=null||claim.branch!=null))throw Error('Neplatná odmena')
  return {team,choice:claim?{key:claim.key,tier:'II'}:null}
 })
 return progress(events,routeIds(p),p.run?.seed)
}
export function validOpening(p){
 if(!p.mastery)return true
 try{
  if(p.run?.team&&p.route[0]!=='Elixir')return false
  if(p.claims.length>p.rescued.length)return false
  const {book}=openingProgress(p)
  if(!!book.pending!==(p.claims.length<p.rescued.length))return false
  if(!p.claims.length)return true
  const ids=poolIds(p).slice(0,3+p.claims.length)
  return Array.isArray(p.pool)&&p.pool.length===ids.length&&ids.every((id,i)=>{
   const h=p.pool[i]
   return h?.max===byId.get(id).maxHp&&typeof h.wound==='boolean'&&Number.isInteger(h.hp)&&
    h.hp>0&&h.hp<=(h.wound?Math.ceil(3*h.max/4):h.max)
  })
 }catch{return false}
}
export function openingOffers(p,i){
 const owned=new Set(cardsForHero(live[i]).map(c=>c.key))
 return rewardChoices(openingProgress(p).book).filter(c=>owned.has(c.key)).map(c=>({kind:c.tier,key:c.key}))
}
export function openingEquipment(p,i){
 return inventory(openingProgress(p).book,live[i]).filter(c=>c.active)
  .map(({key,tier})=>({key,rank:tier==='II'?2:1}))
}
