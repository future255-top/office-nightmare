import {isDeepStrictEqual as same} from 'node:util'
import {party} from '../b7-trio.mjs'
import {players,runFight} from '../b8/run.mjs'
import {keeperFight} from '../b8-paired/fight.mjs'
import {rules as keeperEntry,prepareKeeper} from '../b7-keeper-entry.mjs'
import {rules as keeperRules,replayAttempts} from '../b7-keeper-retry.mjs'
import {routeFor} from '../b1-routes.mjs'
import {completeCampaign} from '../b7-corporate-win.mjs'
import {simulate,styles} from './play.mjs'
import {models} from './models.mjs'

const preference=['aegis','ember','chronos','elixir','aurora','volt','nox','oracle','hex','nexus']
const rewardRank=['a','p','d','w','v','h','u','g','r']
function rank(c){
 if(c.kind==='NEW'&&c.replace==='g')return -2
 if(c.kind==='NEW')return 20
 const pos=rewardRank.indexOf(c.key)
 return pos<0?10:pos
}
const styleOf=p=>players.find(x=>x.id===(p==='experimenter'?'average':p))
function order(teams,priority){
 const value=t=>t.reduce((n,id)=>n+2**(12-priority.indexOf(id)),0)
 return teams.toSorted((a,b)=>value(b)-value(a))
}
export function choose(stop,team,kitchen,index){
 const choices=kitchen?stop.choices(team):stop.rewards(team)
 if(!choices.length)return null
 if(kitchen)return choices.find(x=>x.kind==='heal')
 const ranked=choices.toSorted((a,b)=>rank(a)-rank(b))
 return ranked[index%ranked.length]
}

// Participant selection happens before the deal. The experimental arm
// prioritises a newly rescued hero, or rotates through the unlocked roster.
export function lineup(stop,route,boss,experiment=false,index=0){
 const latest=route[(boss-2)%route.length]
 const pref=experiment?[latest,...preference.filter(id=>id!==latest)]:preference
 const teams=order(stop.teams,pref)
 const team=teams[index%teams.length]
 return [...team].sort((a,b)=>preference.indexOf(a)-preference.indexOf(b))
}

export function throughKeeper(seed,rescue,style,{control=false}={}){
 const player=styleOf(style)
 if(!player)throw Error('Neznáma stratégia')
 const hydra=runFight(seed,player)
 hydra.record.rescue=rescue
 const fights=[hydra]
 if(hydra.outcome!=='win')return {fights}
 const options=prepareKeeper(hydra.record).options
 if(!options.length)throw Error('Chýba zostava')
 const changes=style==='experimenter'&&options.length>1
 const {team,rewards}=options[changes?1+(seed-1)%(options.length-1):0]
 const reward=rewards.toSorted((a,b)=>rank(a)-rank(b))[0]
 const entry={rules:keeperEntry,team,reward,hydra:hydra.record}
 const log={rules:keeperRules,entry,campaignNo:1,events:[]}
 const attempts=control?[player,styleOf('expert'),styleOf('defender')]:[player]
 let {ticket}=replayAttempts(log)
 for(const p of new Set(attempts)){
  const r=keeperFight(entry,p,{maxTurns:60,maxActions:512})
  fights.push(r)
  if(r.outcome==='incomplete')break
  if(log.events.length&&fights.at(-2).outcome==='loss'){
   log.events.push({type:'retry',ticket})
   ticket=replayAttempts(log).ticket
  }
  log.events.push({type:'play',ticket,from:0,moves:r.record.moves})
  const done=replayAttempts(log)
  if(done.attempts[ticket.attempt-1].final.outcome!==r.outcome)throw Error('Nezhodný výsledok')
  if(done.phase==='won')return {fights,log}
  ticket=done.ticket
 }
 return {fights}
}

// One real route. No win, HP, deck or opponent status can be injected.
// For controls we can try a different legal action policy or revision,
// and still retain all failures in the B5/B7 decision history.
export function campaign(seed,rescue,style,{control=false,visit,limit=10}={}){
 const route=routeFor(rescue)
 if(!styles.includes(style)||!Number.isInteger(limit)||limit<2||limit>10)throw Error('Neplatný plán')
 const {fights,log}=throughKeeper(seed,rescue,style,{control})
 const rows=fights.map((r,i)=>({boss:i?2:1,style:r.strategy,outcome:r.outcome,
  life:r.life,turns:r.turns,actions:r.record.moves.length,team:i?r.record.entry.team:party}))
 let prev=log
 if(!prev)return {rows}
 for(let boss=3;boss<=limit;boss++){
  const m=models[boss],stop=m.prepare(prev)
  const team=lineup(stop,route,boss,style==='experimenter')
  const choice=choose(stop,team,m.kitchen,0)
  const start=stop.start(team,choice),record=m.log(prev,team,choice)
  let s=m.battle(start),ticket=start.ticket,won=false
  visit?.({boss,stop,team,choice,start,initial:s,record:structuredClone(record)})
  const attempts=control?[style,'defender','expert','average','expert','defender']:[style]
  for(const [i,p] of attempts.entries()){
   if(i){
    const last=m.read(record)
    if(last.phase==='lost'){
     const event={type:'retry',ticket:last.ticket}
     if(i>=2){
      const team=lineup(stop,route,boss,true,i-2)
      const reward=choose(stop,team,m.kitchen,i-2)
      if(!same(team,record.entry.team??record.entry.kitchen?.team)||!same(reward,choice))
       Object.assign(event,{type:'revise',team,[m.kitchen?'choice':'reward']:reward})
     }
     record.events.push(event)
    }
    const current=m.read(record)
    s=current.attempts.at(-1).initial
    ticket=current.ticket
   }
   const result=simulate(boss,s,p)
   rows.push({...result.row,attempt:i+1})
   if(result.row.outcome==='incomplete')break
   record.events.push({type:'play',ticket,from:0,moves:result.moves})
   if(result.row.outcome==='win'){won=true;break}
  }
  if(!won){
   const check=m.read(record)
   if(check.phase==='victory-pending')throw Error('Stratená výhra')
   return {rows,record}
  }
  prev=record
 }
 if(limit===10)return {rows,record:prev,completed:completeCampaign(prev)}
 return {rows,record:prev}
}
