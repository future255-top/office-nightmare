// Discard-only controls: all three responses, no casts. Calculate the
// expected hand, original mark, HP and RNG independently from B3/B4.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {rescuable} from '../../v2/campaign/catalog.mjs'
import {prepareInbox,rules as entryRules} from './b7-inbox-entry.mjs'
import {keeperLog} from './b7-inbox-entry-check.mjs'
import {inboxBattle,inboxIntent,replayInbox,rules,stepInbox} from './b7-inbox.mjs'

const slots=[0,1,2]
const best=(indices,score)=>indices.reduce((i,j)=>score(j)>score(i)?j:i)
const life=s=>s.heroes.team.map(h=>h.hp)
function nextDeal(s,hp,order,owner){
 const keep=k=>hp[owner.get(k)]>0
 const pile=s.heroes.pile.filter(keep),discard=s.discard.concat(order).filter(keep)
 let rng=s.rng
 if(pile.length<5){
  for(let n=discard.length;n>1;n--){
   rng=(1664525*rng+1013904223)>>>0
   const j=Math.floor(n*rng/2**32)
   ;[discard[j],discard[n-1]]=[discard[n-1],discard[j]]
  }
  pile.push(...discard.splice(0))
 }
 return [pile.splice(0,5),pile,discard,rng]
}

function inspect(s,owner,moves,stats){
 const {turn,hand,team}=s.heroes
 const alive=slots.filter(i=>team[i].hp)
 const count=i=>hand.filter(k=>owner.get(k)===i).length
 const most=Math.max(...alive.map(count))
 const candidates=turn===3?alive.filter(i=>count(i)===most):alive
 const mark=best(candidates,i=>team[i].hp)
 const eligible=hand.filter(k=>turn===2||turn===3&&owner.get(k)===mark)
 const plan=inboxIntent(s)
 assert.deepEqual(s.opening.openingHand,hand.map(id=>({id,owner:owner.get(id)})))
 assert.deepEqual([plan.hand.mark,plan.hand.eligible,plan.hand.maxDiscard],
  [turn===3?mark:null,eligible,Number(eligible.length>0&&hand.length>1)])
 const options=hand.length>1?[[],...eligible.map(k=>[k])]:[[]]
 for(const removed of options){
  const keep=hand.filter(k=>!removed.includes(k))
  const ready=stepInbox(s,['discard',removed]).state
  const nextMoves=moves.concat([['discard',removed],['end']])
  const spam=turn===2&&!removed.length?1:0
  const force=[0,15,7+3*spam,20-5*removed.length][turn]
  const target=turn===2?alive:[mark]
  const hit=inboxIntent(ready)
  assert.deepEqual([hit.force,hit.target,hit.hand.remainingSpam,hit.hand.cardLimit],[force,target,spam,7-spam])
  assert.deepEqual([ready.heroes.hand,ready.discard,ready.heroes.energy,ready.heroes.charge],
   [keep,s.discard.concat(removed),4,0])
  const hp=life(s).map((value,i)=>Math.max(0,value-(target.includes(i)?force:0)))
  const {state:after,result}=stepInbox(ready,['end'])
  assert.deepEqual(result.strike,hit)
  assert.deepEqual(result.after.life,hp)
  assert.equal(after.outcome,'active')
  if(turn===2&&team.some((h,i)=>h.id==='aurora'&&hp[i])){
   const i=best(slots.filter(j=>hp[j]),j=>team[j].max-hp[j])
   hp[i]=Math.min(team[i].max,hp[i]+2)
  }
  assert.deepEqual(life(after),hp)
  assert.deepEqual([after.opening.turn,after.opening.spam,after.opening.openingLife],
   [turn+1,Number(turn===1),hp])
  assert.deepEqual([after.heroes.hand,after.heroes.pile,after.discard,after.rng],
   nextDeal(s,hp,removed.concat(keep),owner))
  stats.responses++
  if(turn<3)inspect(after,owner,nextMoves,stats)
  else{
   stats.cycles++
   if(hp.includes(0))stats.casualties++
   if(!stats.example&&removed.length)stats.example={moves:nextMoves,after}
  }
 }
}

export function compareInboxCycle(){
 const stats={routes:0,trios:0,orders:0,entries:0,responses:0,cycles:0,casualties:0,reloads:0}
 for(const rescue of rescuable){
  const keeper=keeperLog(47,rescue,0,'+g')
  const stop=prepareInbox(keeper)
  stats.routes++
  for(const trio of stop.teams){
   stats.trios++
   for(const a of trio)for(const b of trio){
    if(a===b)continue
    const team=[a,b,trio.find(x=>x!==a&&x!==b)]
    stats.orders++
    const options=stop.rewards(team)
    for(const kind of ['II','NEW']){
     const reward=options.find(r=>r.kind===kind)
     const start=stop.start(team,reward)
     const owner=new Map(start.deck.map((card,i)=>[card.key,Math.floor(i/3)]))
     const before=structuredClone(start)
     stats.entries++
     inspect(inboxBattle(start),owner,[],stats)
     assert.deepEqual(start,before)
     if(a===trio[0]&&b===trio[1]){
      const entry={rules:entryRules,keeper,team,reward}
      const record={rules,entry,moves:stats.example.moves}
      assert.deepEqual(replayInbox(JSON.parse(JSON.stringify(record))).final,stats.example.after)
      stats.reloads++
     }
     delete stats.example
    }
   }
  }
 }
 assert.deepEqual(stats,{routes:7,trios:70,orders:420,entries:840,responses:21924,
  cycles:16044,casualties:10836,reloads:140})
 return stats
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 console.log(JSON.stringify(compareInboxCycle()))
}
