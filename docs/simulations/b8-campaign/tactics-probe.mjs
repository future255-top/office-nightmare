import assert from 'node:assert/strict'
import {isDeepStrictEqual as same} from 'node:util'
import {campaign} from './paths.mjs'
import {models} from './models.mjs'
import {duel} from './tactics-play.mjs'
import {injuries} from './tactics-injury.mjs'

const regular={
 4:['average/boss','average/filter','average/dax','attacker/boss','attacker/filter','attacker/dax'],
 5:['average','ordered','pairs'],
 6:['average/boss','average/records','attacker/boss','attacker/records'],
 7:['average','ordered','vote','block'],
 8:['average','first','last','ordered','shields','audit']
}
const fixed=(team,members)=>members.every(id=>team.includes(id))
const sameTeam=(team,members)=>team.length===members.length&&fixed(team,members)
const biggest=(teams,rank)=>teams.toSorted((a,b)=>rank(b)-rank(a))[0]
const rank=(team,priority)=>priority.reduce((total,id)=>total*2+Number(team.includes(id)),0)
const ordinary=boss=>boss===5||boss===8

function trials({boss,stop,team,choice,start,initial}){
 const m=models[boss],runs=[]
 const {health,wins}=start.attempt.economy
 const previous=wins.at(-1).participants
 const continuing=t=>t.filter(id=>previous.includes(id)).length
 const required=!stop.teams.some(t=>sameTeam(t,previous))
 function play(arm,roster,reward,s,policies){
  const copy=structuredClone(s)
  const rows=policies.map(p=>duel(m,s,p))
  assert.deepEqual(s,copy)
  const result={arm,team:roster,reward,continuing:continuing(roster),required,
   wounds:roster.filter(id=>health[id].wound).length,
   life:s.heroes.team.map(h=>h.hp),deck:s.deck.map(c=>[c.key,c.tier]),rows}
  runs.push(result)
 }
 play('primary',team,choice,initial,regular[boss])
 function other(arm,t,policies){
  if(!t)return
  const offers=m.kitchen?stop.choices(t):stop.rewards(t)
  const reward=offers.find(c=>same(c,choice))??offers[0]??null
  const s=m.battle(stop.start(t,reward))
  assert.equal(s.rng,initial.rng)
  play(arm,t,reward,s,policies)
 }
 if(boss===4){
  const t=biggest(stop.teams,t=>rank(t,['nexus','hex','oracle','elixir','ember']))
  other('reserve',t,['average/boss','average/filter','average/dax'])
  other('fire',stop.teams.find(t=>fixed(t,['elixir','ember','aegis'])),['average/boss'])
 }
 if(boss===6)play('stress',team,choice,initial,['hold'])
 if(ordinary(boss)){
  const all=stop.teams.find(t=>!continuing(t))
  const policies=boss===5?regular[boss]:['average','ordered','shields','audit']
  if(all){
   assert.deepEqual(stop.rewards(all),[])
   other('replaced',all,policies)
   // Keep the first two positions. Only the third can go to a continuing
   // participant, and B5 must have a genuine offer for that exact trio.
   const anchors=all.slice(0,2)
   const eligible=stop.teams.find(t=>fixed(t,anchors)&&continuing(t)&&stop.rewards(t).length)
   if(eligible)other('oneWinner',[...anchors,eligible.find(id=>previous.includes(id))],policies)
  }
  if(boss===5){
   const t=biggest(stop.teams.filter(t=>fixed(t,['aegis','elixir'])),
    t=>rank(t,['nexus','aurora','oracle','hex']))
   other('support',t,[...policies,'first','last'])
  }
  if(boss===8){
   other('depleted',stop.teams.find(t=>continuing(t)&&!stop.rewards(t).length),policies)
   other('wounded',stop.teams.find(t=>t.some(id=>health[id].wound)&&
    continuing(t)&&stop.rewards(t).length),policies)
  }
 }
 return {boss,previous,runs}
}

export function tacticsPath(seed,rescue){
 const stops=[]
 let injury
 const result=campaign(seed,rescue,'average',{control:true,limit:8,visit(context){
  if(context.boss>=4)stops.push(trials(context))
  if(context.boss===7)injury=injuries(context)
 }})
 for(const {boss,runs} of stops){
  const first=result.rows.find(x=>x.boss===boss)
  const control=runs[0].rows[0]
  // With average B8 tactical score, side targets may be selected among
  // otherwise equal moves. Verify the untouched controls for the rest.
  if(boss!==4&&boss!==6)assert.deepEqual(
   [control.outcome,control.turns,control.hp,control.bossHp,control.moves.length],
   [first.outcome,first.turns,first.life.reduce((x,y)=>x+y),first.bossHp,first.actions])
 }
 return {seed,rescue,stops,injury}
}
