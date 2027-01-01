import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {keeperLine} from '../b8-paired/fight.mjs'
import {players} from '../b8/run.mjs'
import {stepKeeper,keeperIntent} from '../b7-keeper.mjs'
import {campaign} from './paths.mjs'
import {decision} from './play.mjs'
import {models} from './models.mjs'
import {rebuild,series} from './ledger.mjs'
import {equipped,prepare} from './fragments.mjs'
import {challengeCatalog} from '../b6/challenges.mjs'
import {cardRule,subset} from './slot-study.mjs'

const defender=players.find(p=>p.id==='defender')
function deliberate(b,s){
 if(b===2){
  // If the last paid action would cause a team-wide overtime, stop early.
  const move=keeperLine(s,defender)[0]
  if(move[0]!=='end'){
   const t=stepKeeper(s,move).state
   if(t.outcome==='active'&&keeperIntent(t).spread)return ['end']
  }
  return move
 }
 // Leave the first vote without quorum. The next debate is early.
 return s.heroes.turn===1?['end']:decision(models[7],s,'defender')
}

export function target(b,log,initial){
 const id=b===2?'keeper':'meeting'
 const goal=b===2?'keeper-overtime':'meeting-objection'
 const def=challengeCatalog[id].find(x=>x.id===goal)
 const moves=[]
 let s=initial
 while(s.outcome==='active'&&moves.length<1024&&s.heroes.turn<=120){
  const move=deliberate(b,s)
  s=(b===2?stepKeeper:models[b].step)(s,move).state
  moves.push(move)
 }
 const r={outcome:s.outcome==='active'?'incomplete':s.outcome,turns:s.heroes.turn,goal,earned:false}
 if(r.outcome!=='win')return r
 const branch={...log,events:[{...log.events[0],moves}]}
 const journal=rebuild(b,branch,{claim:true})
 if(!journal.challenges.claimed.includes(goal))return r
 const m=models[b+1],stop=m.prepare(branch),team=stop.teams[0]
 const initialNext=m.battle(stop.start(team,stop.rewards(team)[0]??null))
 const trial=rules=>{
  const setup=prepare(b+1,journal,[id],{rules})
  const {outcome,turns,hp,used}=equipped(b+1,initialNext,setup)
  return {outcome,turns,hp,activated:used[id].turn,shield:used[id].shield}
 }
 return {...r,earned:true,team,base:trial({}),reward:trial(cardRule(id,def))}
}
export function targeted(){
 const results=[]
 for(const {seed,rescue} of subset){
  const r=campaign(seed,rescue,'average',{control:true,limit:7})
  if(r.rows.at(-1).boss<7)continue
  const logs=series(7,r.record)
  const values={seed,rescue}
  rebuild(7,r.record,{visit({b,a,attempt}){
   if(!a&&[2,7].includes(b))values[b]=target(b,logs[b-1],attempt.initial)
  }})
  results.push(values)
 }
 assert.equal(results.length,subset.length)
 return results
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(targeted()))
