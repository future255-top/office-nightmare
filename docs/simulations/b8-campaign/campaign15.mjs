import {rewardPlan} from './b10-weak.mjs'
import {temporary,advice,copyCost} from './d5.mjs'
import {bossAt,required,storyEntry,line,storyAction,storyPlan} from './d4.mjs'
import {meetingCost,latePressure} from './d3.mjs'
import {restore,reserve,pressure} from './d2.mjs'
import {initialBook,victory,options as offers,upgrade} from './mastery.mjs'
import {personality,prepareAid,aidFor} from './personality.mjs'
import {withTrialPlan} from '../b4/turn.mjs'
import {increase,bonus,readClue} from './balance.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {initial,order,paths} from './length.mjs'
import {models} from './models.mjs'
import {engine,base,allRecipes} from './synergy.mjs'
import {decision} from './play.mjs'
import {aim,greeting} from './novice.mjs'
import {initialHealth,recoverVictory,combatVitals} from '../b5/recovery.mjs'
import {FIRST_RESCUES,routeFor} from '../b1-routes.mjs'
import {cards,byId} from '../b2-cards.mjs'
import {resolvePurchase} from '../b5/purchases.mjs'
import {startHydra,stepHydra,hydraIntent} from '../b7-hydra.mjs'
import {keeperOpening} from '../b7-keeper-entry.mjs'
import {stepKeeper,keeperIntent} from '../b7-keeper.mjs'
import {modelMoves} from '../b7-model-moves.mjs'
import {makeArena} from '../k14-arena.mjs'
import {prototype} from './prototypes.mjs'
import {archivist,resolveSeal} from './archivist.mjs'
import {devourer} from './kpi.mjs'
import {replicator} from './replicator.mjs'
import {administrator} from './admin.mjs'
import {illusion} from './illusion.mjs'
import {choices} from './architect-opening.mjs'
import {finish} from './architect-last.mjs'
const arena=makeArena()
const slots=base.map(c=>({id:c.id,tier:'I'}))
const key=x=>byId.get(x.id).key
const owner=x=>byId.get(x.id).heroId
const simple=(intent,step)=>({intent,step,moves:modelMoves,special:()=>[]})
const roles=['average','defender','expert','average','expert','attacker']
const starters=['aegis','chronos','ember']
function mix(n){
 n=Math.imul(n^(n>>>16),0x7feb352d)
 n=Math.imul(n^(n>>>15),0x846ca68b)
 return (n^(n>>>16))>>>0
}
function prepare(p,team,stage,attempt){
 const book={mode:'choice',campaignNo:1,points:0,credits:[],wins:[{boss:stage-1,offers:true,participants:p.last}],slots:p.slots}
 const options=[]
 if(!p.book&&stage>1&&(stage-1)%3)for(const slot of p.slots){
  const id=owner(slot)
  if(!team.includes(id)||!p.last.includes(id))continue
  const extra=cards.find(c=>c.heroId===id&&c.kind==='additional')
  for(const swap of [true,false]){
   if(swap&&(p.owned[extra.id]||key(slot)==='Hex-0'||stage===2&&['C','E'].includes(extra.key)))continue
   const change=swap?{cardId:extra.id,tier:'I',replace:slot.id}:{cardId:slot.id,tier:'II'}
   const result=resolvePurchase(book,{campaignNo:1,team,...change})
   if(result.result)options.push({slots:result.slots,add:result.result.to,score:(swap?10:0)+(id===p.last[attempt%3]?2:0)})
  }
 }
 const chosen=options.sort((a,b)=>b.score-a.score)[0]
 let selected=chosen?.slots??p.slots
 const owned={...p.owned}
 if(chosen)owned[chosen.add.id]=chosen.add
 // Re-equip only owned cards; retain the attack source for Hex.
 if(stage>=3)for(const id of team){
  const own=Object.values(owned).filter(c=>owner(c)===id)
  if(own.length!==4)continue
  const opts=own.flatMap(c=>{
   if(key(c)==='Hex-0')return []
   const hand=own.filter(x=>x!==c)
   if(!hand.some(x=>['attack','detonate','echo','burn','bash','counter','coverFire','serum','curse','conditionalPierce','chain','pierce','double'].includes(byId.get(x.id).effect)))return []
   const deck=selected.filter(x=>owner(x)!==id).concat(hand)
   const keys=new Set(deck.filter(x=>team.includes(owner(x))).map(key))
   const score=allRecipes.filter(r=>r.keys.every(k=>keys.has(k))).reduce((n,r)=>n+(r.keys.length===3?3:1),0)
   return [{deck,score:score+8*hand.filter(x=>x.branch).length+hand.filter(x=>x.tier==='II').length+(byId.get(c.id).kind==='base'?0.5:0)}]
  })
  selected=opts.sort((a,b)=>b.score-a.score)[attempt>=3?1:0]?.deck??selected
 }
 return {slots:selected,owned,add:chosen?.add}
}
function start(p,stage,team,slots,seed,accuracy,live=false){
 const id=paths[15][stage-1]
 if(id===1)return [simple(hydraIntent,stepHydra),startHydra(seed)]
 if(id===2){
  const {hp,maxHp}=combatVitals(p.hp)
  const deck=slots.filter(c=>team.includes(owner(c)))
  const draw={hand:[],pile:[],discard:deck.map(key),rng:seed}
  arena.draw(draw,5)
  const first=keeperOpening(team,hp,maxHp,draw,x=>x)
  const extra=deck.find(c=>byId.get(c.id).kind==='additional')
  const upgrade=deck.find(c=>c.tier==='II')
  const swap=extra?{key:key(extra),replace:base.find(c=>c.heroId===owner(extra)&&!deck.some(x=>x.id===c.id)).key}:null
  return [simple(keeperIntent,stepKeeper),{...first,lastActor:null,swap,upgrade:upgrade?key(upgrade):null}]
 }
 const s=initial({...p,seed},id,team,slots)
 if(id==='Firewall'){
  const fw=prototype(id,seed,true)
  return [fw,fw.startProtocols(s)]
 }
 const m=id==='Archivist'?archivist(seed,true,p.d3):id==='KPI'?devourer(seed,true):id==='Replicator'?replicator(seed,true):
  id==='Admin'?administrator(seed,'hold',true):id===9?illusion(seed,{accuracy,burst:live?12:15}):models[id]
 return [m,m.start?m.start(s):s]
}
export function duel(p,stage,team,slots,seed,style,loadout,accuracy,previous,focus=false,mode=null,trial=null){
 let [m,s]=start(p,stage,team,slots,seed,accuracy,trial?.live)
 const id=paths[15][stage-1],final=stage===15
 const who=p.d4?.powers?required[bossAt(stage)]:null
 const actor=trial?.personal?personality(stage,seed,trial.light,trial.live):null
 const card=trial?prepareAid(s,trial.aid,slots.filter(x=>team.includes(owner(x))).map(x=>byId.get(x.id))):null
 let announced=0
 const original=m
 if(mode){
  const raw=m
  const adjust=s=>plan=>{
   const changed=storyPlan(s,rewardPlan(s,actor?actor.change(s,plan):plan))
   const out=increase(p.d4?.shield&&stage===12?copyCost(s,changed):p.d3&&stage===7?meetingCost(s,changed,actor?.current?.id):changed,bonus(mode,stage,s.heroes.turn)+(p.d2?pressure(stage):0)+(stage===15&&p.boost&&s.heroes.turn>=4?p.boost:0)+(p.late?latePressure(stage,s.heroes.turn):0))
   return stage===2&&trial?.relief&&out?.forces?
    {...out,forces:out.forces.map(x=>Math.max(0,x-trial.relief))}:out
  }
  m={...raw,intent:s=>adjust(s)(raw.intent(s)),
     step:(s,move)=>{
      const result=withTrialPlan(adjust(s),()=>raw.step(s,move))
      if(actor)actor.track(s,move,result.state)
      return result
     },special:(s,style)=>actor?.current?.id==='3a'?[]:raw.special(s,style)}
 }
 const rank=stage===1?1:stage<=4?2:stage<14?3:4
 const trace=p.book?{play:[],fire:[]}:null
 if(p.d2){
  trace.reservePlays=[]
  for(const slot of s.deck??[])if(slot.branch){slot.d2=true;if(p.d3)slot.d3=true}
 }
 const skill=engine(id,'C',typeof id==='number'&&stage>=4?5:4,2,m,trace)
 const stats={startHP:s.heroes.team.reduce((t,x)=>t+x.hp,0),turns:0,redirect:0,blocked:false,fragment:0,phase3:0,used:0,memory:stage>=14&&!!greeting(id,previous)}
 if(stage>=3&&loadout==='keeper'){s.heroes.energy++;stats.fragment++}
 if(p.d3&&stage===7)stats.penalty=0
 if(p.d2&&stage===10)Object.assign(stats,{seals:0,broken:0})
 let prior={},turn=0,repeat=null,earlier=null,test,guard,plays,door=false
 for(let action=0;s.outcome==='active';action++){
  if(s.heroes.turn>120||action>=1024){s.outcome='limit';break}
  if(actor&&announced!==s.heroes.turn){
   announced=s.heroes.turn
   storyAction(s,stats,who,'begin')
   actor.begin(s,original.intent(s),repeat!==null&&(trial.fast||(announced-1)%3===0))
  }
  const h=s.heroes,plan=m.intent(s)
  stats.turns=h.turn
  if(turn!==h.turn&&!plan.pending){
   if(p.d2&&stage===10&&s.seal)stats.seals++
   turn=h.turn
   const target=aim(rank,h.team,plan,prior,mix(seed+turn)/2**32,[7,9,15].includes(stage))
   const follow=prior.follow!=null
   prior={cool:follow}
   if(target!==null&&s.redirect==null){
    const alt={...s,redirect:target},q=m.intent(alt)
    if(q.target.length===1&&q.target[0]===target&&q.name===plan.name&&q.forces[target]===plan.forces[plan.target[0]]){
     s=alt;prior.cool=true;stats.redirect++
     if(!follow&&rank>=3)prior.follow=target
    }
   }
   guard=false;plays=0
   test=final&&((turn-1)%3===0||trial?.fast&&repeat!==null)&&s.cover===undefined?(repeat??(seed+Math.floor(turn/3))%3):null
  }
  const legal=m.moves(s)
  const crystal=focus&&stage===4&&legal.some(x=>x[1]==='filter'||x[1]==='dax')
  const move=decision(m,s,style,crystal?legal.filter(x=>x[1]!=='boss'):legal),k=move[0]
  if(k==='mirror'){stats.found=(stats.found??0)+move[1].length;stats.total=(stats.total??0)+m.puzzle(s).copies}
  if(k==='cover'){
   door=true
   if(trial?.live)repeat=earlier
  }
  if(k==='end'&&final&&test!=null){
   if([guard,!h.energy,plays>=3][test]){h.ward+=6;repeat=null}
   else{
    if(actor)actor.current.miss=true
    if(trial?.live&&!door)earlier=test
    const again=repeat!==null
    h.boss=Math.max(0,h.boss-(again?12:8))
    if(again){h.ward=0;h.round.bonusEnergy++}
    repeat=plan.phase===2&&!again?test:null
   }
   if(!h.boss){s.outcome='win';break}
  }
  if(k==='end')storyAction(s,stats,who,'end',m.intent(s),actor?.current?.id)
  const step=skill.play(s,move)
  if(k!=='end'&&stage===10&&trial?.settledSeals)step.state=resolveSeal(step.state)
  if(p.d3&&stage===7&&k==='end')stats.penalty+=step.result.strike?.extraD3?.reduce((a,b)=>a+b,0)??0
  if(p.d2&&stage===10&&step.state.broken>stats.broken)stats.broken=step.state.broken
  if(p.d2&&p.free.includes(k))trace.reservePlays.push(k)
  if(k==='end'&&actor)actor.settle(s,step)
  if(k==='end'&&step.state.outcome==='active'&&p.d4){
   if(p.d4.shield&&stage===11&&step.state.event==='success'){
    step.state.heroes.ward+=4
    step.state.opening.ward=step.state.heroes.ward
    stats.kpiBoost=(stats.kpiBoost??0)+1
   }
   if(step.result.strike?.copyCost)stats.copyBoost=(stats.copyBoost??0)+1
   storyAction(step.state,stats,who,'after')
   if(stage===10){
    const h=step.state.heroes
    h.ward=step.state.opening.ward=s.seal?(p.d4.shield??8):0
    if(s.seal)stats.shieldTurns=(stats.shieldTurns??0)+1
   }
  }
  if(stage===13&&p.d4&&k==='end'){
   if(p.d4.shield){
    stats.remaining??={}
    for(const lock of s.locks)stats.remaining[lock]=(stats.remaining[lock]??0)+1
   }
   stats.lockTurns=(stats.lockTurns??0)+Number(s.locks.length>0)
   stats.keysUsed=(stats.keysUsed??0)+Number(s.usedKeys)
  }
  // Optional live parity check. Preserve the historical D5 experiments.
  if(k==='end'&&stage===10&&trial?.settledSeals&&step.state.outcome==='active'){
   const n=step.state
   n.opening.before=n.heroes.boss
   step.state=original.start(n,n.broken,s.marked,n.rest)
  }
  s=step.state
  if(k==='end'){
   if(trial?.aid==='energy'&&h.turn===1&&s.outcome==='active')s.heroes.energy++
   prior.blocked=step.result.fullBlocks>0
   stats.blocked||=prior.blocked
   if(stage>=3&&loadout==='hydra'&&!stats.fragment&&prior.blocked&&s.outcome==='active'){
    stats.fragment++
    const a=s.heroes,absorbed=Math.min(3,a.ward)
    a.ward-=absorbed;a.boss=Math.max(0,a.boss-3+absorbed)
    s.opening.boss=a.boss;s.opening.ward=a.ward
    if(s.actionLoss)s.opening.before=a.boss
    if(!a.boss)s.outcome='win'
   }
   if(final&&door&&s.heroes.boss<=48&&s.outcome==='active'){
    const options=choices(team)
    const r=finish(s,240,options[mix(seed+303)%options.length],trace,p.d2?p.free:[])
    stats.phase3=r.turn;stats.used=r.used;stats.turns+=r.turn;s.outcome=r.outcome
    break
   }
  }else if(!['cover','mirror','discard','keys'].includes(k)){
   guard||=s.heroes.team.some((t,j)=>t.shield>h.team[j].shield)
   if(!k.startsWith('!'))plays++
  }
 }
 const c=skill.count
 if(trial)Object.assign(stats,{aid:trial.aid,card,history:actor?.history,resolved:actor?.resolved})
 return {...stats,...trace,team,win:s.outcome==='win',limit:s.outcome==='limit',life:s.heroes.team.map(t=>t.hp),pairs:c.pairs,
  extra:c.used.filter(n=>n>55).length,secret:c.triples,ult:c.ult}
}
export function campaign(seed,rescue,rotate,loadout='keeper',accuracy=.75,probe=null){
 const p={route:routeFor(rescue),hp:initialHealth(),slots,last:[],owned:Object.fromEntries(slots.map(c=>[c.id,c])),usage:{}}
 if(probe?.master)p.book=initialBook()
 if(probe?.d2){p.d2=true;p.d3=probe.d3;p.late=probe.late;p.free=[]}
 if(probe?.d4)p.d4=probe.d4
 const mode=probe?.mode
 const rows=[]
 for(let round=1;round<=(p.d4?.sweep?17:15);round++){
  const stage=Math.min(round,15),boss=p.d4?bossAt(stage):stage
  if(p.d4)p.boost=p.d4.shield?3:round>15?round-14:0
  if(stage>1&&(stage-1)%3===0)p.hp=initialHealth(p.route.slice(0,stage-1))
  const info=p.d4?storyEntry(p,stage):{}
  let previous=null
  for(const [attempt,style] of roles.entries()){
   let team=stage<=2?[...starters]:order(p,rotate&&stage>=8,attempt)
   if(p.d4)team=line(p,stage,team,attempt)
   const hint=p.d4?.shield&&stage===9&&attempt===2
   if(hint)team=advice(p.hp,team,rows.at(-1).team)
   if(!team)return {unavailable:true}
   if(probe?.focusCard&&stage>=(probe.focusStage??5)){
    const who=owner(probe.focusCard)
    if(p.hp[who]&&!p.hp[who].down&&!team.includes(who))team[2]=who
   }
   assert(team.length===3&&team.every(id=>!p.hp[id].down))
   const gear=prepare(p,team,stage,attempt)
   if(info.temporary)gear.slots=temporary(gear.slots,stage,info)
   const rng=mix(seed*65537+stage*251+attempt*89)||1
   if(probe&&stage===3&&attempt>=probe.after){
    const hp=structuredClone(p.hp),{maxHp}=combatVitals(hp)
    for(const id of team)hp[id].hp=Math.min(maxHp[id],hp[id].hp+probe.heal)
    const r=duel({...p,hp},stage,team,gear.slots,rng,style,loadout,accuracy,previous)
    rows.push({...r,stage,attempt})
    if(r.win)break
    continue
   }
   let entry=p
   const aid=probe?.trial?aidFor(probe.fast||probe.light?'D':probe.trial,attempt,team,p.hp,combatVitals(p.hp).maxHp):null
   const keepInbox=!probe?.trial||probe.trial==='legacy'
   if((keepInbox&&mode&&stage===3&&attempt>0)||aid==='hp'){
    const hp=structuredClone(p.hp),{maxHp}=combatVitals(hp)
    for(const id of team)hp[id].hp=Math.min(maxHp[id],hp[id].hp+4)
    entry={...p,hp}
   }
   const focus=mode?stage===4&&readClue(mix(seed+8743),attempt):probe?.focus
   const r=duel(entry,boss,team,gear.slots,rng,style,loadout,accuracy,previous,focus,mode,probe?.trial?{personal:true,aid,relief:probe.relief,light:probe.light,fast:probe.fast,live:probe.live}:null)
   if(!p.book&&probe?.rewards&&stage>1&&(stage-1)%3)r.reward=gear.add?
    {hero:owner(gear.add),tier:gear.add.tier,equipped:gear.slots.some(c=>c.id===gear.add.id)}:
    {miss:team.some(t=>p.last.includes(t))?'noCard':'noOverlap'}
   if(hint)r.advice=true
   if(p.d4)Object.assign(r,{boss,boost:p.boost,...(!attempt?info:{})})
   rows.push({...r,stage,attempt,offer:gear.add?key(gear.add):null})
   previous={boss:paths[15][boss-1],blocked:r.blocked}
   if(!r.win)continue
   if(p.d4&&stage===15)break
   if(p.book){
    const row=rows.at(-1),policy=probe.master
    const salt=mix(seed*97+FIRST_RESCUES.indexOf(rescue)*11+Number(rotate)+stage*191)
    const changes=[]
    if(policy==='mixed'&&[9,12].includes(stage)){
     const list=Object.keys(p.book.owned).filter(id=>p.book.owned[id].branch)
     if(list.length){
      const id=list[salt%list.length],branch=p.book.owned[id].branch==='A'?'B':'A'
      changes.push({id,branch});row.change=key({id})+':'+branch
     }
    }
    p.book=victory(p.book,stage,team,changes)
    if(p.d2&&[9,12].includes(stage)){
     row.free=reserve(p.book,team,p.hp,p.usage,salt)
     p.free.push(row.free.key)
    }
    if(p.book.pending){
     const branch=policy==='mixed'?(salt%2?'A':'B'):policy
     const pool=offers(p.book).filter(x=>!x.branch||x.branch===branch)
     const high=pool.filter(x=>x.branch),list=high.length?high:pool
     const choice=pool.find(x=>x.id===probe.focusCard?.id)??list[mix(salt)%list.length]
     p.book=upgrade(p.book,choice)
     row.earned=key(choice)+':'+(choice.branch??'II')
    }
    gear.owned=Object.fromEntries(Object.entries(p.book.owned).map(([id,x])=>[id,{id,...x,tier:x.branch?'II':x.tier}]))
    gear.slots=gear.slots.map(x=>gear.owned[x.id])
   }
   if(stage===15)break
   const report={life:r.life}
   if(stage<=7)report.rescued=p.route[stage-1]
   p.hp=recoverVictory(entry.hp,{boss:Math.min(stage,10),participants:team},report).health
   if(p.d2&&stage===2)rows.at(-1).healed=restore(p.hp)
   p.slots=gear.slots;p.owned=gear.owned;p.last=team
   for(const hero of team)p.usage[hero]=(p.usage[hero]??0)+1
   break
  }
  if((!rows.at(-1).win&&stage<15)||stage===probe?.stop)break
 }
 return {seed,rescue,rotate,loadout,won:rows.at(-1).stage===15&&rows.at(-1).win,rows}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [first,count,gear='keeper',step='1']=process.argv.slice(2)
 for(let seed=+first;seed<+first+(+count);seed+=+step)for(const rescue of FIRST_RESCUES)for(const rotate of [false,true]){
  try{console.log(JSON.stringify(campaign(seed,rescue,rotate,gear)))}
  catch(e){console.error({seed,rescue,rotate,gear});throw e}
 }
}
