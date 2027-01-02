// Input is a confirmed Meeting receipt. No intent simulation and no hidden cards.
export function meetingFacts(r,step,add,facts){
 const {before:a,after:b,move}=r
 const x=a.announcement,y=b.announcement,z=b.last.result
 if(step.action!=='end'){
  const price=a.legal.prices[move[0]]
  if(Number.isInteger(price))add('cost',{actor:step.actor,price})
  if(y&&x.forces.some((v,i)=>y.forces[i]!==v))
   add('amended',{name:y.name,forces:[...y.forces]})
 }else if(z?.strike){
  const ids=a.battle.heroes.team.map(t=>t.id)
  if(z.loss.some(n=>n>0))add('impact',{heroes:ids.filter((_,i)=>z.loss[i]>0)})
  if(z.strike.name!==x.name)throw Error('Different attack')
 }
}
