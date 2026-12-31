// B7.2d · Fixed decisions exercise the rules. Some runs coincide until a
// second spam arrives. B2/B3 own card effects. Recompute B4 independently.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {cards} from './b2-cards.mjs'
import {canUseUltimate,cardCost} from './b3-abilities.mjs'
import {prepareInbox,rules as entryRules} from './b7-inbox-entry.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {fightRules,inboxBattle,inboxIntent,replayInbox,stepInboxFight} from './b7-inbox.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
const slots=[0,1,2]
const live=life=>slots.filter(i=>life[i]>0)
const best=(indices,score)=>indices.reduce((i,j)=>score(j)>score(i)?j:i)
const hp=team=>team.map(t=>t.hp)
const shields=team=>team.map(t=>t.shield)

// Keep the opening snapshot across casts, healing, extra draws and discards.
function forecast(open,s){
 const {turn,before,spam,openingLife,openingHand}=open
 const phase=before>72?1:2
 const index=(turn-1)%3,spread=index===1
 const alive=live(openingLife)
 const most=i=>openingHand.filter(c=>c.owner===i).length
 const highest=Math.max(...alive.map(most))
 const candidates=index===2?alive.filter(i=>most(i)===highest):alive
 const chosen=best(candidates,i=>openingLife[i])
 const mark=index===2?chosen:null
 const target=spread?alive:[s.redirect??chosen]
 const all=openingHand.map(c=>c.id)
 const eligible=openingHand.filter(c=>spread||c.owner===mark).map(c=>c.id)
 const maxDiscard=Math.min(eligible.length,all.length-1,spread?spam:1)
 const discarded=s.removed??[],kept=all.filter(k=>!discarded.includes(k))
 const remainingSpam=spread?spam-discarded.length:0
 const cardLimit=7-remainingSpam
 const hand={mark,eligible,maxDiscard,kept,discarded,remainingSpam,cardLimit,drawSlots:cardLimit-kept.length}
 const name=['Duplicitné správy','Odpovedať všetkým','Hlásenie o incidente'][index]
 const base=[[15,7,20],[17,8,22]][phase-1][index]
 const relief=mark!==null&&discarded.length?5:0
 const force=base+3*remainingSpam-relief-(open.weak?s.weakPower:0)
 const forces=slots.map(i=>target.includes(i)?force:0)
 return {name,phase,target,force,forces,fortify:false,spread,hand,outgoingSpam:index===0?phase:0}
}

// Always use the first available ultimate, then the first playable card.
// Choose up to 0, 1 or 2 eligible cards from the right, in reverse order.
export function decision(s,plan,limit){
 const h=s.heroes,n=Math.min(limit,plan.hand.maxDiscard)
 if(s.removed===null&&n)return ['discard',plan.hand.eligible.slice(-n).reverse()]
 const actor=h.team.findIndex(t=>canUseUltimate(h,t.id))
 if(actor>=0)return ['!'+actor]
 const key=h.hand.find(k=>cardCost(h,k)<=h.energy&&(k!=='Oracle-0'||h.pile.length))
 if(!key)return ['end']
 const card=byKey.get(key)
 if(card.effect==='scry')return [key,0]
 return card.target==='ally'?[key,plan.target[0]]:[key]
}

function checkPlay(s,move,after,owner){
 const [key,choice]=move,h=s.heroes
 const drop=key==='discard',card=byKey.get(key)
 const spent=h.hand.filter(k=>drop?choice.includes(k):k===key)
 const hand=h.hand.filter(k=>!spent.includes(k)),pile=[...h.pile]
 const oracle=key.startsWith('!')&&h.team[Number(key[1])].id==='oracle'
 const extra=oracle?2:Number(key==='Oracle-0'||key==='Oracle-2')
 hand.push(...pile.splice(0,Math.min(extra,(h.round.handLimit??7)-hand.length)))
 assert.deepEqual([after.heroes.hand,after.heroes.pile,after.discard,after.rng,after.removed],
  [hand,pile,s.discard.concat(spent),s.rng,drop?spent:s.removed??[]])
 if(drop)assert.deepEqual([after.heroes.energy,after.heroes.charge],[h.energy,h.charge])
 if(card)assert.equal(spent.length,1)
 const weak=card?.effect==='weaken'
 const power=weak?card.tiers[s.deck.find(c=>c.key===key).tier].value:0
 assert.equal(after.weakPower,weak?Math.max(s.weakPower??0,power):s.weakPower)
 assert.equal(after.redirect,card?.effect==='redirect'?owner.get(key):s.redirect)
 assert.equal(after.outcome,after.heroes.boss?'active':'win')
 return weak
}

function impact(s,plan){
 const {team,boss,round,fire,turn}=s.heroes
 const ember=team.some(t=>t.hp&&t.id==='ember')&&!round.triggered.includes('ember')
 const tick=fire.length?Math.min(boss,fire[0]+Number(ember)):0
 const strike=tick===boss?null:plan
 const incoming=strike?.forces??[0,0,0]
 const blocked=team.map((t,i)=>Math.min(t.shield,incoming[i]))
 const loss=team.map((t,i)=>Math.min(t.hp,incoming[i]-blocked[i]))
 const life=team.map((t,i)=>t.hp-loss[i])
 const protectedSlots=slots.filter(i=>incoming[i]&&blocked[i]===incoming[i])
 const fullBlocks=protectedSlots.length,echo=s.perBlock*fullBlocks
 const reflected=round.reflect?Math.min(8,Math.floor(blocked.reduce((a,b)=>a+b)/2)):0
 const guardCounter=protectedSlots.includes(s.guard?.slot)?s.guard.damage:0
 const left=Math.max(0,boss-tick-echo-reflected-guardCounter)
 const outcome=life.some(Boolean)?(left?'active':'win'):(left?'loss':'draw')
 const active=outcome==='active'
 const after={turn:turn+Number(active),boss:left,before:left,ward:0,life,
  weak:!strike&&s.opening.weak,spam:active?plan.outgoingSpam:0}
 const result={strike,tick,interrupted:null,blocked,loss,fullBlocks,echo,reflected,after,outcome}
 if(s.guard)result.guardCounter=guardCounter
 return result
}

// Survivors keep the unspent pile. Only the filtered discard is shuffled,
// and only if a fresh five-card deal needs it. Never draw on a terminal hit.
function deal(s,result,owner){
 const keep=k=>result.after.life[owner.get(k)]>0
 const pile=s.heroes.pile.filter(keep),discard=s.discard.concat(s.heroes.hand).filter(keep)
 let rng=s.rng
 const active=result.outcome==='active',refill=active&&pile.length<5
 const shuffle=refill&&discard.length>1
 if(refill){
  for(let n=discard.length;n>1;n--){
   rng=(1664525*rng+1013904223)>>>0
   const j=Math.floor(n*rng/2**32)
   ;[discard[j],discard[n-1]]=[discard[n-1],discard[j]]
  }
  pile.push(...discard.splice(0))
 }
 return {hand:active?pile.splice(0,5):[],pile,discard,rng,shuffle}
}

function checkResponse(s,after,result,owner,late){
 const {team,round,energy,fire}=s.heroes,h=after.heroes
 const {turn,boss,life}=result.after
 const active=result.outcome==='active'
 const {hand,pile,discard,rng,shuffle}=deal(s,result,owner)
 assert.deepEqual([h.hand,h.pile,after.discard,after.rng],[hand,pile,discard,rng])
 assert.deepEqual([after.outcome,h.turn,h.boss,h.fire,h.energy],
  [result.outcome,turn,boss,fire.slice(1),active?4-s.loan+round.bonusEnergy:energy])
 if(late){
  const down=team.filter((t,i)=>t.hp&&!life[i]).length
  late.knockouts+=down
  if(down&&shuffle)late.shuffleOnKO++
  if(result.strike&&result.loss.some((n,i)=>n+result.blocked[i]<result.strike.forces[i]))late.cappedLoss++
 }
 if(!active){
  assert.deepEqual([after.opening,hp(h.team),shields(h.team)],
   [null,life,team.map((t,i)=>t.shield-result.blocked[i])])
  return null
 }
 const next=[...life],alive=live(next)
 const heal=(i,n)=>{next[i]=Math.min(team[i].max,next[i]+n)}
 for(const i of alive){
  if(team[i].id===round.heal)heal(i,1)
  if(team[i].id===s.regen?.id)heal(i,s.regen.amount)
 }
 if(turn%3===0&&alive.some(i=>team[i].id==='aurora'))
  heal(best(alive,i=>team[i].max-next[i]),2)
 const sh=team.map((t,i)=>Number(!!(next[i]&&result.fullBlocks&&t.id==='aegis')))
 assert.deepEqual([hp(h.team),shields(h.team),after.removed,after.perBlock,after.loan,after.previousDirect],
  [next,sh,null,0,0,0])
 assert.deepEqual([after.weakPower,after.redirect,after.guard,after.regen],Array(4).fill(undefined))
 return {...result.after,life:next,openingLife:[...next],e:h.energy,sh,
  openingHand:hand.map(id=>({id,owner:owner.get(id)}))}
}

function probe(start,entry,limit,reload,stats){
 const initial=inboxBattle(start),moves=[],steps=[]
 const owner=new Map(initial.deck.map(c=>[c.key,entry.team.indexOf(byKey.get(c.key).heroId)]))
 let s=initial,open={turn:1,boss:144,before:144,life:hp(initial.heroes.team),
  openingLife:hp(initial.heroes.team),sh:[0,0,0],e:4,ward:0,weak:false,spam:0,
  openingHand:initial.heroes.hand.map(id=>({id,owner:owner.get(id)}))}
 while(s.outcome==='active'){
  assert(moves.length<256,'Inbox · kontrola sa nezastavila')
  assert.deepEqual(s.opening,open)
  const plan=forecast(open,s)
  assert.deepEqual(inboxIntent(s),plan)
  assert.equal(s.heroes.round.handLimit??7,plan.hand.cardLimit)
  const move=decision(s,plan,limit)
  const expected=move[0]==='end'?impact(s,plan):null
  const step=stepInboxFight(s,move)
  assert.deepEqual(step.result,expected)
  if(expected){
   stats.responses++
   const late=open.turn>3?stats.late:null
   if(late){
    late.responses++
    if(open.before===72)late.at72++
    if(open.before===73)late.at73++
    if(open.spam===1&&plan.phase===2)late.crossPhaseSpam++
    if(open.spam===2)late.twoSpam[plan.hand.discarded.length]++
   }
   open=checkResponse(s,step.state,expected,owner,late)
  }else if(checkPlay(s,move,step.state,owner))open.weak=true
  moves.push(move)
  steps.push(step)
  s=step.state
 }
 assert.equal(s.opening,null)
 assert.equal(inboxIntent(s),null)
 stats.actions+=moves.length
 stats.maxTurn=Math.max(stats.maxTurn,s.heroes.turn)
 stats[s.outcome]++
 const last=steps.at(-1).result
 if(s.outcome==='win'&&last)stats[last.strike?'counterWins':'fireWins']++
 if(reload){
  const record=JSON.parse(JSON.stringify({rules:fightRules,entry,moves}))
  assert.deepEqual(replayInbox(record),{initial,steps,final:s})
  stats.reloads++
 }
 return {moves,final:s}
}

export function compareInboxFight(onVictory){
 const stats={routes:0,trios:0,II:0,NEW:0,fights:0,actions:0,responses:0,maxTurn:0,
  win:0,loss:0,draw:0,fireWins:0,counterWins:0,reloads:0,
  late:{responses:0,at72:0,at73:0,crossPhaseSpam:0,twoSpam:[0,0,0],knockouts:0,shuffleOnKO:0,cappedLoss:0}}
 for(const who of rescuable){
  const keeper=keeperLog(47,who,0,'+g')
  const stop=prepareInbox(keeper)
  stats.routes++
  for(const team of stop.teams){
   stats.trios++
   const offers=stop.rewards(team)
   for(const reward of offers){
    const entry={rules:entryRules,keeper,team,reward}
    const start=stop.start(team,reward)
    stats[reward.kind]++
    for(const limit of [0,1,2]){
     // Replay one real offer per trio and discard limit, including every step.
     try{
      const run=probe(start,entry,limit,reward===offers[limit],stats)
      if(run.final.outcome==='win')onVictory?.({start,entry,...run})
     }catch(cause){
      throw new Error([who,team.join('/'),JSON.stringify(reward),'discard '+limit].join(' · '),{cause})
     }
     stats.fights++
    }
   }
  }
 }
 assert.deepEqual([stats.routes,stats.trios,stats.II,stats.NEW,stats.fights,stats.reloads],[7,70,336,336,2016,210])
 assert.deepEqual([stats.win,stats.loss,stats.draw,stats.fireWins,stats.counterWins],[343,1673,0,40,1])
 assert(Object.values(stats.late).flat().every(n=>n>0))
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log(JSON.stringify(compareInboxFight(),null,2))
}
