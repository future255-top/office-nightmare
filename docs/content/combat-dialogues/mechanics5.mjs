// Only effects that survived the confirmed transition can produce evidence.
export function details(r,step,add){
 const z=r.after.last.result
 if(r.stage===3)inbox(r,step,add)
 if(r.stage===4)dashboard(r,step,add)
 if(r.stage===5)query(r,step,add)
 if(r.stage===6)sas(r,step,add)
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

function dashboard({before:a,after:b},step,add){
 const x=a.battle.opening.crystals,y=b.battle.opening?.crystals
 const z=b.last.result
 for(const h of b.last.hits??[]){
  if(h.target==='boss'){
   if(h.lost>0)add('bossHit',{amount:h.lost})
  }else if(['filter','dax'].includes(h.target)&&x[h.target]>0&&h.lost>0){
   add('crystalHit',{target:h.target,amount:h.lost})
  }
 }
 if(y)for(const id of ['filter','dax']){
  if(x[id]>0&&y[id]===0&&b.last.hits?.some(h=>h.target===id&&h.lost>0))
   add('shattered',{id,last:!y.filter&&!y.dax})
 }
 if(step.before.ward!==step.after.ward)add('ward',{from:step.before.ward,to:step.after.ward})
 if(z?.restored?.amount>0)add('repair',{...z.restored})
 if(z?.strike?.refresh&&z.interrupted===true)add('refreshFailed')
 if(z?.strike?.name==='4a'&&z.strike.force===0&&!x[a.battle.tactics.crystal])add('beamOff')
}

function query({before:a,after:b},step,add){
 const z=b.last.result,x=a.announcement
 if(x.name==='5a'&&step.action==='card'){
  const then=a.battle.tactics.actors,now=b.battle.tactics?.actors
  if(now&&!then.includes(step.actor)&&now.includes(step.actor)&&now.length===then.length+1)
   add('distinctOwner',{actor:step.actor,count:now.length})
 }
 if(!z?.strike)return
 if(z.strike.name==='INNER JOIN')add('join',{targets:z.strike.target.length})
 if(z.strike.name==='5a')add('distinct',{owners:new Set(a.battle.tactics.actors).size})
 if(z.strike.name==='DELETE'){
  if(z.interrupted===true)add('deleteBlocked')
  if(z.interrupted===false&&typeof b.battle.removed==='string')add('setAside')
 }
 if(z.strike.name==='ROLLBACK'){
  if(z.healed>0)add('restoredHP',{amount:z.healed})
  else if(z.healed===0&&z.interrupted===true)add('rollbackDenied')
 }
}

function sas({before:a,after:b,move},step,add){
 const o=a.battle.opening,next=b.battle.opening,z=b.last.result
 const team=a.battle.heroes.team
 const owner=team.findIndex(t=>t.id===step.actor)
 // The B11 quote includes the discount and surcharge. Energy deltas may include refunds.
 const price=a.legal.prices?.[move[0]]
 if(owner>=0&&Number.isInteger(price)&&price<=a.battle.heroes.energy){
  if(step.action==='card'&&owner===o.overflow&&price>=1&&
     a.legal.moves.some(m=>JSON.stringify(m)===JSON.stringify(move)))
   add('surcharge',{actor:step.actor,paid:price,extra:1})
  if(step.action==='ultimate')add('ultiCost',{actor:step.actor,paid:price,extra:0})
 }
 if(next&&z?.strike){
  if(next.macro!=null&&next.macro!==o.macro)add('macro',{carrier:team[next.macro].id})
  if(next.overflow!=null&&next.overflow!==o.overflow)add('overflow',{carrier:team[next.overflow].id})
  if(!o.minions.some(Boolean)&&next.minions.some(Boolean))
   add('records',{alive:next.minions.filter(Boolean).length})
 }
 for(const [i,id] of ['batch1','batch2'].entries()){
  if(o.minions[i]>0&&next?.minions[i]===0&&b.last.hits?.some(h=>h.target===id&&h.lost>0))
   add('recordDown',{id,alive:next.minions.filter(Boolean).length})
 }
 if(z?.strike?.name==='6a'){
  const survivors=o.minions.filter(Boolean).length
  add('legacy',{survivors})
  const n=z.strike.rebound
  if(z.outcome==='active'&&n>0&&z.after.boss>0&&b.battle.heroes.boss===Math.max(0,z.after.boss-n))
   add('rebound',{damage:Math.min(n,z.after.boss)})
 }
}
