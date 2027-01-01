import {tick} from './tutor.mjs'
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const mapNames=names=>names.map(name=>name.toLowerCase())
const unlocked=ids=>Object.fromEntries(ids.map(id=>[id,{discovered:true}]))
// p is the candidate returned by the host. A failed write must never teach a new rule.
// No board, deck order, move ID, target recommendation or future rescue leaves this adapter.
export function liveContext({path,combat,rewards,inbox,limits},storage,p,previous,meta){
 if(!p?.mastery||p.edition!=='D5'||!path.ready(p)||!same(path.readSave(storage),p)||
    !same(JSON.parse(storage.getItem(path.checkpoint)),p))return null
 const {run,seq,receipt}=meta
 if(!run||!Number.isSafeInteger(seq)||seq<1)throw Error('revision')
 if(previous&&(previous.run!==run||previous.campaign!==p.campaignNo))throw Error('campaign')
 const step=p.phase,wins=p.rescued.length,stage=path.index(step)>=path.index('done')?3:path.index(step)>=path.index('04a')?2:1
 const fighting=['hydra','keeper'].includes(step),r=p.run
 const facts=[],events=[],revealed=[],observedLive=[]
 const c={source:'commit',run,seq,stage,wins,step,campaign:p.campaignNo,mode:'campaign',
  difficulty:p.difficulty,present:rewards.poolIds(p),facts,events,revealed,observedLive,
  features:{keeperSwap:!!path.openingHand(p),pairs:!!p.discoveries,mastery:true,book:true},
  discoveries:unlocked(p.discoveries),storyBusy:path.films.includes(step),battle:null,turn:0}
 const add=(type,data={})=>events.push({type,...data})
 if(fighting){
  const s=r.s,ctx=combat.context(r),intent=ctx.a.intent(s)
  c.replay=(previous?.replay??0)+Number(p.retry==='draw'&&previous?.draw!==true)
  c.draw=p.retry==='draw'
  c.battle=[run,step,r.attempt,c.replay].join('/')
  c.turn=s.turn
  c.team=mapNames(path.partyFor(p))
  c.result=combat.outcome(s)
  if(c.result==='loss')facts.push('defeat')
  else {
   if(c.features.keeperSwap)add('openingOption',{offered:true,beforePlay:true,decided:false})
   if(s.turn===1)facts.push('opening')
   if(intent.target.length)facts.push('intentVisible','incoming')
   if(intent.target.length>1)facts.push('targets')
   if(!s.e)facts.push('noEnergy')
   facts.push('priceVisible','ending')
   if(s.charge>0&&!s.used)revealed.push('charge')
   if(s.fire.length)revealed.push('fire')
   if(s.loan)revealed.push('loan')
   c.ultShort=!!limits&&!s.used&&s.charge===ctx.a.cap&&ctx.a.cap>0&&s.e<limits.cost&&
    s.life.some((hp,i)=>hp>0&&ctx.a.eligible(s,i))
   if([0,1,2].some(i=>combat.usable(ctx,s,'!'+i)))facts.push('ultLegal')
   if(step==='keeper'){
    add('pairRules')
    if(p.discoveries.some(id=>id<46||id>55))add('pairDone')
    if(s.late)add('keeperPhase',{phase:2})
   }
   if(r.attempt&&r.aid!=='none'&&s.turn===1){
    revealed.push('aid');c.aidOffered=true;c.aid=r.aid
   }
  }
 }else if(step.startsWith('prize')){
  add('rescued');add('rewardOffered');add('rankOffered')
  if(path.teams(p).length>1)add('partyChange')
  if(step==='prize1')observedLive.push('rescue')
  if(rewards.openingProgress(p).rewards.at(-1)?.unlocked.length)add('extraOwned')
 }else if(step==='done'||step==='inboxOpening'){
  const health=inbox.inboxHealth(p)
  c.available=Object.keys(health).filter(id=>!health[id].down)
  if(Object.values(health).some(h=>h.wound))observedLive.push('wound')
  observedLive.push('heal','party','deck','passive')
  add('equipmentOpened')
  if(step==='inboxOpening'){
   const entry=path.inboxEntry(p)
   c.team=entry.battle.heroes.team.map(h=>h.id)
   c.battle=run+'/inbox/0';c.turn=1;c.announcement=entry.announcement.name
   facts.push('intentVisible');add('partyChange',{completed:true})
  }
 }else if(step==='04a'){
  observedLive.push('heal')
  if(r.team)add('partyChange',{completed:true})
 }
 if(step==='01')revealed.push('contract')
 // Only the matching receipt of an actual accepted action can add proof of mastery.
 if(receipt){
  if(!['hydra','keeper','03b','04b'].includes(step)||!same(receipt.after,r.s)||
    !meta.before||!path.sameRun(meta.before,p)||!same(meta.before.run.s,receipt.before)||
    meta.before.run.attempt!==r.attempt||!['hydra','keeper'].includes(meta.before.phase))throw Error('receipt')
  const s=receipt.before,t=r.s
  if(receipt.id==='end'){
   facts.push('ended')
   if(t.turn>s.turn)facts.push('nextTurn')
   c.exposure={turn:s.turn,unprotected:receipt.intent.forces.some((v,i)=>v>0&&!s.sh[i]&&t.life[i]<s.life[i])}
   if(s.life.some((hp,i)=>hp>t.life[i]))facts.push('hurt')
   if(s.life.some((hp,i)=>hp&&!t.life[i]))facts.push('fallen')
   if(receipt.intent.forces.some((v,i)=>v>0&&s.sh[i]>=v))facts.push('fullBlock')
  }else if(receipt.id.startsWith('!'))facts.push('usedUltimate')
  else{
   facts.push('cardPaid')
   if(t.charge>s.charge)facts.push('chargePaid')
   if(t.boss<s.boss||t.ward<s.ward)facts.push('firstHit','hitConfirmed')
   if(t.sh.some((n,i)=>n>s.sh[i]))facts.push('protected')
   if(combat.context(r).a.targeted(receipt.id))facts.push('targetConfirmed')
  }
  for(const x of receipt.combinations??[]){
   if(!p.discoveries.includes(x.id))throw Error('unrecorded discovery')
   if(x.energy){add('pairDone');add('pairEnergy')}
   if(x.id>=56)add('bonusPair')
  }
 }
 const key=c.battle?c.battle+':'+c.turn:step
 c.key=key
 c.window=(previous?.window??0)+Number(previous?.key!==key)
 return c
}
export function applyLive(state,c){
 return c?tick(state,c):state
}
