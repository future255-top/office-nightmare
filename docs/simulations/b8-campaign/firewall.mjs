import {FIRST_RESCUES} from '../b1-routes.mjs'
import {prototype} from './prototypes.mjs'
import {prefix,initial,order,reward,play} from './length.mjs'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const old=JSON.parse(readFileSync(new URL('length.json',import.meta.url)))
const rows=[]
for(const seed of new Set(old.map(x=>x.seed)))for(const rescue of FIRST_RESCUES){
 const p=prefix(seed,rescue)
 assert.equal(p.rows.at(-1).stage,7)
 assert(p.rows.at(-1).win)
 for(const rotate of [false,true]){
  const team=order(p,rotate,0),offer=reward(p,team)
  const s=initial(p,'Firewall',team,offer?.slots??p.slots)
  const ref=old.find(x=>x.n===15&&x.seed===seed&&x.rescue===rescue&&x.rotate===rotate).fights.find(x=>x[0]==='Firewall')
  const baseline=play(structuredClone(s),'Firewall','average')
  assert.deepEqual([baseline.turns,+baseline.win],ref.slice(1,3))
  const m=prototype('Firewall',seed*997+FIRST_RESCUES.indexOf(rescue))
  const stats={shield:0,attack:0,repair:0,blocked:0,healed:0,phase2:0}
  const model={...m,step(state,move){
   const r=m.step(state,move)
   if(move[0]==='end'){
    const {protocol,phase}=state.opening
    stats[protocol]++
    if(phase===2)stats.phase2++
    if(r.result.interrupted)stats.blocked++
    stats.healed+=r.result.healed??0
   }
   return r
  }}
  const c=play(m.startProtocols(s),'Firewall','average',model)
  rows.push({seed,rescue,rotate,team,oldWin:baseline.win,oldTurns:baseline.turns,win:c.win,turns:c.turns,stalled:!!c.stalled,...stats})
 }
}
console.log(JSON.stringify(rows))
