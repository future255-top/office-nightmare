// Fixed additions per positive target, before blocking. Index is campaign stage.
const constant=[0,0,0,0,0,0,1,3,1,0,4,5,2,4,2,1]
const peak=    [0,0,0,0,0,0,0,4,2,1,0,6,3,5,3,2]
export function bonus(mode,stage,turn){
 if(mode==='B')return constant[stage]
 if(mode==='C2'||mode==='C3'){
  const cap=stage===15&&mode==='C3'?1:stage>=12&&stage<=14?peak[stage]-1:peak[stage]
  return Math.min(cap,Math.max(0,turn-3))
 }
 if(mode==='C')return Math.min(peak[stage],Math.max(0,turn-3))
 return 0
}
export function increase(plan,amount){
 if(!amount||!plan?.forces)return plan
 return {...plan,forces:plan.forces.map(x=>x>0?x+amount:x)}
}
export function readClue(seed,attempt){
 // 2/3 first recognise the link. All focus on retry.
 return attempt>0||seed%3!==0
}
