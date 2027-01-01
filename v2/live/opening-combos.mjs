import {afterCard,newTurn} from './combinations.mjs'

// The opening engine has Aegis, Chronos, Ember and Elixir. Store actual
// equipped keys, including replacements, never just the original deck slots.
const openingKeys='vgdAaruBwhpCltxE'
export function validTurn(t,entry=false){
 if(!t||!Array.isArray(t.plays)||t.plays.length>9||!Array.isArray(t.pairs))return false
 if(t.secret!==null&&t.secret!==46)return false
 if(entry&&(t.plays.length||t.secret))return false
 let replay=newTurn(t.armed?null:t.secret)
 const used=new Set()
 for(const play of t.plays){
  if(!play||typeof play.key!=='string'||play.key.length!==1||!openingKeys.includes(play.key)||used.has(play.key))return false
  if(![0,1,2,null].includes(play.aim)||typeof play.healed!=='boolean')return false
  if('ltvC'.includes(play.key)!==(play.aim!==null)||play.healed&&play.key!=='l')return false
  used.add(play.key)
  replay=afterCard(replay,play.key,play.aim,play.healed).turn
 }
 return replay.secret===t.secret&&!!t.armed===!!replay.armed&&replay.pairs.length===t.pairs.length&&replay.pairs.every((id,i)=>t.pairs[i]===id)
}
function hit(x,n,pierce=false){
 const block=pierce?0:Math.min(x.ward,n)
 x.ward-=block
 x.boss=Math.max(0,x.boss-n+block)
}
function heal(x,max,i,n){
 if(x.life[i])x.life[i]=Math.min(max[i],x.life[i]+n)
}
function shield(x,i,n){
 if(x.life[i])x.sh[i]+=n
}
function change(x,apply){
 const boss=x.boss,ward=x.ward,hp=x.life.slice(),sh=x.sh.slice()
 apply()
 return {damage:boss-x.boss,blocked:ward-x.ward,healing:hp.map((v,i)=>x.life[i]-v),shields:sh.map((v,i)=>x.sh[i]-v)}
}
export function completeCard(a,s,x,key,aim){
 const target='ltvC'.includes(key)?aim:null
 const {earned,refund,turn}=afterCard(s.combos,key,target,key==='l'&&x.life[aim]>s.life[aim])
 x.combos=turn
 const raw=x.e
 x.e+=refund
 const prior=k=>s.combos.plays.find(c=>c.key===k)
 return earned.map(id=>{
  const result={id,energy:id===46?0:1}
  if([10,11,46,60].includes(id))return {...result,pending:true}
  const actual=change(x,()=>{
   switch(id){
    case 1:shield(x,a.slots.indexOf(0),3);break
    case 2:if(s.fire.length>=2)hit(x,2);break
    case 3:if(!raw)heal(x,a.life,prior('t').aim,3);break
    case 18:if(s.fire.length){
     const i=a.indices(x).sort((j,k)=>(a.life[k]-x.life[k])-(a.life[j]-x.life[j]))[0]
     heal(x,a.life,i,2)
    }break
    case 62:if(s.fire.length===1)hit(x,3,true);break
    case 63:if(s.fire.length)shield(x,prior('C').aim,3);break
    default:throw Error('Chýba účinok kombinácie '+id)
   }
  })
  return {...result,...actual}
 })
}
// Invoked by the real strike after block, echo and reflection. A fortification
// or a boss killed by fire before attacking never reaches this point.
export function settleOpening(x,{blocks,forces,target,life,slots}){
 const {pairs,plays,armed}=x.combos
 const prior=k=>plays.find(c=>c.key===k)
 const rest=x.sh.map((v,i)=>Math.max(0,v-forces[i]))
 const effects=[]
 for(const id of armed?[...pairs,46]:pairs){
  if(![10,11,46,60].includes(id))continue
  const actual=change(x,()=>{
   if(id===10&&blocks)hit(x,2)
   if(id===11&&prior('l').aim===prior('v').aim){
    const i=prior('l').aim
    heal(x,life,i,Math.min(3,rest[i]))
   }
   if(id===46)hit(x,Math.min(6,rest.reduce((n,v)=>n+v,0)))
   if(id===60&&target.length===1&&x.guard&&prior('l').healed){
    const i=slots.indexOf(0)
    if(i===target[0]&&prior('l').aim===i)heal(x,life,i,3)
   }
  })
  effects.push({id,...actual})
 }
 x.comboResult=effects
}
