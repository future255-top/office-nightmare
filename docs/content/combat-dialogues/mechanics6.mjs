// Input is a confirmed Meeting receipt. No intent simulation and no hidden cards.
export function meetingFacts(r,step,add,facts){
 const {before:a,after:b,move}=r
 const x=a.announcement,y=b.announcement,z=b.last.result
 if(step.action!=='end'){
  voteAction(a,b,step,add)
  const price=a.legal.prices[move[0]]
  if(Number.isInteger(price))add('cost',{actor:step.actor,price})
  if(y&&x.forces.some((v,i)=>y.forces[i]!==v))
   add('amended',{name:y.name,forces:[...y.forces]})
 }else if(z?.strike){
  voteResult(a,b,step,add)
  const ids=a.battle.heroes.team.map(t=>t.id)
  if(z.loss.some(n=>n>0))add('impact',{heroes:ids.filter((_,i)=>z.loss[i]>0)})
  if(z.strike.name!==x.name)throw Error('Different attack')
 }
}

function voteAction(a,b,step,add){
 const old=a.battle.opening.spoke,now=b.battle.opening?.spoke
 const i=a.battle.heroes.team.findIndex(h=>h.id===step.actor)
 if(!now||i<0||!now.includes(i)||old.some(j=>!now.includes(j)))return
 const repeated=old.includes(i)
 if(now.length!==old.length+Number(!repeated))return
 add(repeated?'repeatSpeaker':'speaker',{actor:step.actor,via:step.action,count:now.length})
 if(a.announcement.name==='Tichý súhlas'&&!repeated)
  add('vote',{count:now.length,via:step.action,actor:step.actor,needed:b.announcement.needed})
}
function voteResult(a,b,step,add){
 const z=b.last.result,x=z.strike
 if(x.name!=='Tichý súhlas'||!b.battle.opening||b.battle.opening.swapped!==x.swapped||
  z.interrupted!==!x.swapped||!x.upcoming?.length)return
 const speakers=a.battle.opening.spoke
 add('agenda',{speakers:speakers.map(i=>a.battle.heroes.team[i].id),swapped:x.swapped,order:[...x.upcoming]})
 if(x.swapped&&x.needed>0)step.cue='silence'
 if(!x.swapped&&x.needed===0&&speakers.length>=2)step.cue='quorum'
}
