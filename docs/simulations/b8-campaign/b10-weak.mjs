// Some historical boss models allow at most six points of weakening.
// Keep their own input valid and apply the remainder to positive targets.
export function setWeakBonus(next,state,boss){
 const cap=boss===3?4:6
 const requested=(state.weakPower??3)+2
 next.weakPower=Math.min(requested,cap)
 if(requested>cap)next.comboWeak=requested-cap
}
export function rewardPlan(state,plan){
 if(!state.comboWeak||!state.opening?.weak||!plan?.forces)return plan
 const subtract=x=>Math.max(0,x-state.comboWeak)
 return {...plan,forces:plan.forces.map(subtract),...(Number.isFinite(plan.force)?{force:subtract(plan.force)}:{})}
}
