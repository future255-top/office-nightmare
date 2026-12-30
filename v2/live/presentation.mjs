import {motif} from './motifs.mjs'
import {profile,feetAt,plus,bossShift,artId,shiftAt} from './space.mjs'
// One presentation clock for the live canvas and the transparent frame player.
// The action has already been paid for. Neither renderer may resolve it again.
export function visibleState(run,fx,t){
 if(!fx)return {state:run.s,hp:run.s.boss,ward:run.s.ward}
 if(fx.events){
  const state=fx.events.findLast(e=>e[0]<=t)?.[1]??fx.before
  return {state,hp:state.boss,ward:state.ward}
 }
 const due=motif(fx).name==='loan'?fx.at+(fx.refund-1)*.126+.052*(fx.rank-1):motif(fx).name==='response'?fx.at:0
 const state=t<due?fx.before:run.s
 const hit=fx.hits.findLast(h=>t>=h.at)
 return {state,hp:hit?.hp??fx.hp,ward:t<fx.at?fx.ward:hit?.ward??state.ward}
}

// -1 denotes the boss. A shield only travels to its actual living recipient.
export function targets(fx){
 const {aim,owner,before,after}=fx
 const living=i=>before.life[i]>0
 switch(fx.reach??motif(fx).reach){
  case 'strike':{
   const strike=fx.strike??fx.intent
   return fx.lethal||strike.fortify?[]:strike.target.filter(i=>living(i)&&(!strike.forces||strike.forces[i]))
  }
  case 'team':return before.life.map((_,i)=>i).filter(living)
  case 'ally':return living(aim)?[aim]:[]
  case 'self':return living(owner)?[owner]:[]
  case 'cover':return living(aim)&&after.sh[aim]>before.sh[aim]?[-1,aim]:[-1]
  case 'serum':return fx.patient>=0&&living(fx.patient)?[-1,fx.patient]:[-1]
  default:return [-1]
 }
}

// A frame sheet can only stand in for the exact geometry it was drawn for.
// Different poses and free endpoints use the same runtime trajectory instead
// of requesting a separate atlas for each combination of actors.
export function canPlay(book,fx){
 if(!book?.clips||fx.owner<0||fx.field||fx.family==='free')return false
 if(artId(fx,fx.owner)!==fx.rig||shiftAt(fx,fx.owner).some(Boolean))return false
 if(fx.reach==='team'&&fx.before.life.includes(0))return false
 const layers=tracks(fx)
 return layers.length>0&&layers.every(l=>book.clips[l.key])
}
export function imagePaths(fx){
 const enemy=fx.owner<0,boss=plus([901,fx.before.b?240:278],bossShift(fx))
 const from=fx.field?.source??(enemy?boss:plus(feetAt(fx,fx.owner),profile(fx,fx.owner).marker))
 return targets(fx).map(i=>({i,from,to:fx.field?.target??(i<0?boss:plus(feetAt(fx,i),[0,-144]))}))
}

export function clipKeys(fx){
 const {rank,power,bonus,passive}=fx,id=motif(fx).code
 switch(id){
  case 'a':return ['absolute'+rank+(passive?'-plus':'')]
  case 'r':return ['loan'+rank]
  case 'u':return ['sum'+rank]
  case 'B':return ['echo'+bonus]
  case '!1':return ['seal'+power]
  case 'free':case 'end':return [] // The enemy's attack depends on its current position and intent.
 }
 const aim=fx.pos?.[fx.aim]??fx.aim
 const pick=['v','l','E','t'].includes(id)?'-'+aim:
  id==='C'?'-'+(targets(fx).length===2?aim:'solo'):
  id==='x'?(fx.burning?'-fire':fx.patient<0?'-full':fx.pos[fx.patient]===2?'':'-heal'+fx.pos[fx.patient]):''
 const name=id.startsWith('!')?'ult'+id[1]:id+'-'+rank
 return ['cast-'+name+pick]
}

export function tracks(fx){
 if(fx.field)return [] // This layout is animated from the current sprite anchors.
 const result=clipKeys(fx).map(key=>({key,start:0}))
 if(['sum','echo'].includes(motif(fx).name)){
  for(const hit of fx.hits)if(hit.kind==='echo'||hit.kind==='fire'){
   result.push({key:hit.kind,start:hit.at-.31})
  }
 }
 return result
}
