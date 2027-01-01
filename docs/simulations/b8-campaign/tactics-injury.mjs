// A paired injury can be isolated without setting HP. A hero on the
// bench during Meeting keeps an old wound if the team chose a card.
// Two other off-duty heroes must reach Auditor in identical health.
import assert from 'node:assert/strict'
import {models} from './models.mjs'
import {duel} from './tactics-play.mjs'

const m=models[7],audit=models[8]
function advance(prev,stop,team,choice){
 const start=stop.start(team,choice)
 const row=duel(m,m.battle(start),'average')
 const record=m.log(prev,team,choice)
 record.events.push({type:'play',ticket:start.ticket,from:0,moves:row.moves})
 const replay=m.read(record)
 assert.equal(row.outcome,replay.attempts.at(-1).final.outcome)
 return {choice,row,next:row.outcome==='win'?audit.prepare(record):null}
}
export function injuries({record,stop}){
 const prev=record.entry.kitchen.sas
 const {economy}=models[6].settle(prev)
 const hurt=Object.keys(economy.health).filter(id=>economy.health[id].wound)
 if(!hurt.length)return {status:'noWound'}
 // Pick the first B3 team with a real upgrade and a wounded substitute.
 const team=stop.teams.find(t=>hurt.some(id=>!t.includes(id))&&stop.choices(t).some(c=>c.kind==='II'))
 if(!team)return {status:'noOffer'}
 const menu=stop.choices(team)
 const branches=['heal','II'].map(type=>advance(prev,stop,team,menu.find(c=>c.kind===type)))
 const paths=branches.map(({choice,row})=>({choice,row}))
 if(!branches.every(b=>b.next))return {status:'notBothWins',team,paths}
 const [rest,card]=branches.map(b=>b.next)
 // The same three nonparticipants have no reward by the B5 rule.
 const trio=rest.teams.find(t=>!t.some(id=>team.includes(id))&&
  t.filter(id=>hurt.includes(id)).length===1&&card.teams.some(x=>x.every(id=>t.includes(id)))&&
  card.review(t).members.every(({id,hp},i)=>hurt.includes(id)||hp===rest.review(t).members[i].hp))
 if(!trio)return {status:'noMatch',team,paths}
 const entries=[rest,card].map((next,i)=>{
  assert.deepEqual(next.rewards(trio),[])
  const start=next.start(trio,null)
  const s=audit.battle(start)
  const {health}=start.attempt.economy
  const arm=i?'woundedBench':'restedBench'
  const wounds=trio.filter(id=>health[id].wound).length
  assert.equal(wounds,i)
  return {s,run:{arm,team:trio,reward:null,continuing:0,required:!next.teams.some(t=>t.every(id=>team.includes(id))),wounds,
   life:s.heroes.team.map(h=>h.hp),deck:s.deck.map(c=>[c.key,c.tier]),
   rows:['average','ordered','shields','audit'].map(policy=>duel(audit,s,policy))}}
 })
 const [a,b]=entries.map(e=>e.s)
 assert.deepEqual([a.rng,a.heroes.hand,a.heroes.pile,a.deck],[b.rng,b.heroes.hand,b.heroes.pile,b.deck])
 const i=trio.findIndex(id=>hurt.includes(id))
 assert.ok(a.heroes.team[i].hp>b.heroes.team[i].hp&&a.heroes.team[i].max>b.heroes.team[i].max)
 for(let j=0;j<3;j++)if(i!==j)assert.deepEqual(a.heroes.team[j],b.heroes.team[j])
 return {status:'paired',team,paths,hero:trio[i],runs:entries.map(e=>e.run)}
}
