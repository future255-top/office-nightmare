// Only effects that survived the confirmed transition can produce evidence.
export function details(r,step,add){
 const z=r.after.last.result
 if(r.stage===3)inbox(r,step,add)
 if(z?.reflected>0)add('reflection',{amount:z.reflected})
}

function inbox({before:a,after:b,move},step,add){
 const z=b.last.result,x=a.announcement,y=b.announcement
 const choice=a.legal.discard
 if(choice&&a.battle.removed===null){
  if(move[0]==='discard'&&b.battle.removed?.length){
   const discarded=b.battle.removed
   if(discarded.every(k=>move[1].includes(k)&&choice.eligible.includes(k)&&!b.battle.heroes.hand.includes(k))){
    add('discarded',{count:discarded.length})
    if(x.name==='Hlásenie o incidente'&&y?.force<x.force)add('incidentReduced',{by:x.force-y.force})
    if(y?.hand.remainingSpam<x.hand.remainingSpam)add('spamReduced',{left:y.hand.remainingSpam})
   }
  }else if(['card','ultimate'].includes(step.action)&&b.battle.removed?.length===0)
   add('choiceClosed',{by:step.action})
 }
 if(x.name==='3a'&&y?.name==='3a'&&step.action!=='end'&&x.target[0]!==y.target[0]){
  const i=y.target[0]
  if(b.battle.heroes.team[i].shield>a.battle.heroes.team[i].shield)
   add('shieldTarget',{id:b.battle.heroes.team[i].id})
 }
 if(z?.strike?.name==='3a')add('priorityStrike')
 if(z?.strike?.name==='Hlásenie o incidente')add('incident',{reduced:!!z.strike.hand.discarded.length})
 if(z?.strike?.name==='Duplicitné správy'&&b.battle.opening?.spam>0)add('spam',{count:b.battle.opening.spam})
 if(z?.strike?.name==='Odpovedať všetkým'&&z.strike.hand.remainingSpam>0)add('replyAll',{spam:z.strike.hand.remainingSpam})
}
