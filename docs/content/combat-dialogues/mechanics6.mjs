// Input is a confirmed Meeting receipt. No intent simulation and no hidden cards.
export function meetingFacts(r,step,add,facts){
 const {before:a,after:b,move}=r
 const x=a.announcement,y=b.announcement,z=b.last.result
 if(step.action!=='end'){
  voteAction(a,b,step,add)
  if(facts.some(f=>f.type==='vote'&&f.count===2&&f.needed===0))step.secondVoice=true
  if(y&&x.target.length===1&&y.target.length===1&&x.target[0]!==y.target[0]&&
    b.battle.redirect===y.target[0]&&b.battle.heroes.team[y.target[0]].hp>0){
   add('redirect',{to:b.battle.heroes.team[y.target[0]].id})
   step.cue='redirect'
  }
  const price=a.legal.prices[move[0]]
  if(Number.isInteger(price))add('cost',{actor:step.actor,price})
  if(y&&x.forces.some((v,i)=>y.forces[i]!==v))
   add('amended',{name:y.name,forces:[...y.forces]})
 }else if(z?.strike){
  voteResult(a,b,step,add)
  attendance(a,b,step,add)
  objections(r,step,add)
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

function attendance(a,b,step,add){
 const z=b.last.result,x=z.strike,s=a.battle
 const living=s.heroes.team.map((t,i)=>t.hp?i:-1).filter(i=>i>=0)
 if(x.name==='Povinná účasť'){
  const spoke=s.opening.spoke
  add('attendance',{present:living.filter(i=>spoke.includes(i)).map(i=>s.heroes.team[i].id)})
  if(living.length>=2&&living.every(i=>spoke.includes(i)))step.cue='floor'
 }
 if(x.name!=='7a'||x.target.length!==1||x.chair!==s.tactics.chair||!living.includes(x.chair))return
 const id=i=>s.heroes.team[i].id
 const actors=s.sequence.map(key=>s.deck.find(c=>c.key===key)?.owner)
 const chair=id(x.chair),at=actors.indexOf(chair)
 if(!actors.every(h=>living.some(i=>id(i)===h))||!living.includes(x.target[0]))return
 const reply=at<0?null:actors.slice(at+1).find(h=>h!==chair)??null
 add('chairOrder',{chair,reply,target:id(x.target[0]),redirected:x.target[0]!==x.chair})
 if(reply)step.cue='answer'
}

// Optional engine combo rows. Only already discovered ordered pairs can be named.
// The rule for 7b checks the actual sequence, not whether a refund was paid.
function objections({before:a,after:b,discoveries,recipes},step,add){
 const z=b.last.result,x=z.strike,s=a.battle
 if(x.name==='Zamietnutá námietka'){
  const i=x.target[0],n=x.forces[i],old=s.opening.discussionBonus,next=b.battle.opening?.discussionBonus
  if(n>0&&Number.isInteger(next)){
   const stopped=z.fullBlocks===1&&z.blocked[i]===n&&z.loss[i]===0
   add('objection',{stopped,old,next,missing:x.missingShield})
   if(stopped&&next===0)step.cue='sustained'
   else if(z.loss[i]>0&&next>old)step.cue='pressure'
  }
 }
 if(x.name==='7b'){
  const owner=k=>s.deck.find(t=>t.key===k)?.owner
  const living=x.target.map(i=>s.heroes.team[i]).filter(t=>t.hp>0).map(t=>t.id)
  const paired=new Set()
  for(const row of recipes??[]){
   if(row.length!==4||!discoveries?.includes(row[0]))continue
   const [,,k,l]=row,at=s.sequence.indexOf(k)
   if(at<0||s.sequence.indexOf(l)<=at)continue
   const u=owner(k),v=owner(l)
   if(u!==v&&living.includes(u)&&living.includes(v)){paired.add(u);paired.add(v)}
  }
  add('rollCall',{living,paired:[...paired],forces:[...x.forces]})
  if(paired.size>=2)step.cue='paired'
  else if(z.loss.filter(n=>n>0).length>=2)step.cue='spread'
 }
 const o=b.battle.opening,h=b.battle.heroes
 if(['7a','7b'].includes(x.name)&&o&&z.after&&o.before===h.boss&&z.after.boss>h.boss)
  add('laterDamage',{amount:z.after.boss-h.boss,phase:b.announcement.phase})
}
