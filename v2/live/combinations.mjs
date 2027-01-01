import rows from './combo-data.mjs'

const byId=new Map(),finishes=new Map()
for(const [id,title,...keys] of rows){
 const recipe=Object.freeze({id,title,keys:Object.freeze(keys)})
 byId.set(id,recipe)
 const last=keys.at(-1)
 if(!finishes.has(last))finishes.set(last,[])
 finishes.get(last).push(recipe)
}
export const validDiscoveries=list=>Array.isArray(list)&&new Set(list).size===list.length&&list.every(id=>byId.has(id))
// Only confirmed discoveries. This projection has no access to the hand, RNG,
// remaining energy or partially completed sequences.
export function discoveredRecipes(ids,equipped=null){
 const known=new Set(ids)
 return [...byId.values()].filter(r=>known.has(r.id)&&(!equipped||r.keys.every(k=>equipped.includes(k))))
}
export const newTurn=(secret=null)=>({plays:[],pairs:[],secret,armed:false})
// Only ordinary cards enter this history. A secret may span intervening
// actions but not a turn boundary. Pair priority follows the earliest opener.
export function afterCard(turn,key,aim=null,healed=false){
 const plays=turn.plays.concat({key,aim,healed})
 const pairs=turn.pairs.slice(),earned=[]
 let secret=turn.secret
 const candidates=[]
 for(const r of finishes.get(key)??[]){
  const [first,second]=r.keys
  const at=turn.plays.findIndex(p=>p.key===first)
  if(at<0)continue
  if(r.keys.length===3&&!turn.plays.some((p,i)=>i>at&&p.key===second))continue
  candidates.push({r,at})
 }
 for(const {r} of candidates.sort((a,b)=>a.at-b.at)){
  if(r.keys.length===3){
   if(secret!==null)continue
   secret=r.id
  }else{
   if(pairs.length>=2||pairs.includes(r.id))continue
   pairs.push(r.id)
  }
  earned.push(r.id)
 }
 return {turn:{plays,pairs,secret,armed:turn.armed||secret!==turn.secret},earned,refund:pairs.length-turn.pairs.length}
}
