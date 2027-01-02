// D5 opening chapters. Keep the deck's RNG independent from the public intent.
// Same streams as campaign15 and personality. No Node-only simulator imports.
function mix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
export const fightSeed=(seed,stage,attempt=0)=>mix(seed*65537+stage*251+attempt*89)||1
export function noviceTarget(seed,turn,life,max,original,damage,redirect,prior,mild=false){
 if(prior?.redirected||mix(seed+turn)/2**32/redirect>=(mild?(prior?.blocked ? .39 : .26):(prior?.blocked ? .46 : .31)))return
 return [0,1,2].filter(i=>i!==original&&life[i]>Math.max(max[i]/2,damage))
  .sort((a,b)=>life[b]-life[a])[0]
}
export function sample(seed,t){
 let v=Math.imul(seed^Math.imul(t,0x9e3779b1),0x45d9f3b)
 v=Math.imul(v^(v>>>16),0x45d9f3b)
 return ((v^(v>>>16))>>>0)/2**32
}
export function openingTactics(seed,contract,attempt=0){
 const {rate,redirect,force}=contract
 const scale=n=>Math.round(n*force/100)
 function announce(s,max){
  const key=fightSeed(seed,s.b+1,attempt)
  const roll=sample(key,s.turn)
  const prior=s.tactics
  const turn=s.tactics={variant:'',redirected:false,blocked:false}
  if(!s.b){
   if(s.turn>1&&s.t===0&&roll<.55*rate)turn.variant='1a'
   return
  }
  if(s.t===2)return
  const living=[0,1,2].filter(i=>s.life[i]>0).sort((a,b)=>s.life[b]-s.life[a])
  if(s.late&&s.t===1&&living.length>1&&roll<.8*.35*rate){
   turn.variant='2a'
   return
  }
  // Rank 2 reacts at most every other turn. Never seek a finishing blow.
  const to=noviceTarget(key,s.turn,s.life,max,s.target[0],scale(s.base-1),redirect,prior)
  if(to!==undefined){s.target=[to];turn.redirected=true}
 }
 function intent(s,plan,weak){
  // C2 has zero growth for bosses 1 and 2. Keeper relief precedes rounding.
  const price=n=>scale(Math.max(0,n-s.b))
  const variant=s.tactics.variant
  if(variant==='2a'){
   // Ordinary cards include the loan. Ultimates never advance this count.
   const count=(s.watchTurn===s.turn?s.ordinary:0)+Number(s.loan>0)
   const force=price((count>=3?6:12)-weak)
   const target=s.target.slice()
   return {...plan,variant,target,force,forces:s.life.map((_,i)=>target.includes(i)?force:0)}
  }
  return {...plan,variant,force:price(plan.force),forces:plan.forces.map(price)}
 }
 function settle(s,blocks){
  s.tactics={...s.tactics,blocked:blocks>0}
  if(blocks&&s.tactics.variant==='1a'&&s.boss&&s.life.some(Boolean))s.boss=Math.max(0,s.boss-5)
 }
 return {announce,intent,settle}
}
