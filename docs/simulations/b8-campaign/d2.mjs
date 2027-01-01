import {byId} from '../b2-cards.mjs'
import {combatVitals} from '../b5/recovery.mjs'

export function restore(hp){
 const {maxHp}=combatVitals(hp)
 let total=0
 for(const [id,t] of Object.entries(hp)){
  if(t.down||!t.hp)continue
  const gain=Math.min(4,maxHp[id]-t.hp)
  total+=gain;t.hp+=gain
 }
 return total
}

// Called once immediately after a confirmed kitchen victory.
export function reserve(book,team,health,usage,salt){
 if(![9,12].includes(book.stage)||book.pending)throw Error('Kitchen only')
 const pool=Object.keys(book.owned).filter(id=>{
  const c=byId.get(id)
  return book.owned[id].tier==='I'&&health[c.heroId]&&!team.includes(c.heroId)&&c.kind==='base'
 })
 const score=id=>usage[byId.get(id).heroId]??0
 const min=Math.min(...pool.map(score))
 const list=pool.filter(id=>score(id)===min)
 if(!list.length)throw Error('No reserve')
 const id=list[salt%list.length],card=byId.get(id)
 book.owned[id]={tier:'II'}
 return {hero:card.heroId,key:card.key}
}
export const pressure=stage=>[7,10,13].includes(stage)?1:0
