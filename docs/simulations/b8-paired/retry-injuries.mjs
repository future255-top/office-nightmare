// Reachable stress cohort only. No synthetic HP and no mixing this
// selection of Hydra survivors with the 300 ordinary first attempts.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {afterHydra} from '../b4-controls.mjs'
import * as hydraModel from '../b4/v21/hydra.mjs'
import {rules} from '../b7-hydra.mjs'
import {checkHydra} from '../b7-hydra-check.mjs'
import {keeperEntries} from './entries.mjs'
import {opening,select,contrast,totals,total,validateSeeds} from './sample.mjs'
import {firstAttempt} from './retry.mjs'

const stressSeeds=Array.from({length:1000},(_,i)=>1001+i)
function run(entry){
 const {log,opened,row}=firstAttempt(entry)
 const {transfer,health}=opened.economy
 const heroes=opened.attempts[0].initial.heroes.team
 const payment=total(transfer.map(t=>t.give))
 assert.equal(payment,total(transfer.map(t=>t.receive)))
 for(const {id,hp} of heroes){
  const t=transfer.find(h=>h.id===id)
  assert.equal(hp,t.before-t.give)
 }
 const wounds=Object.values(health).filter(h=>h.wound).length
 const active=heroes.filter(h=>health[h.id].wound).length
 return {log,row,wounds,active,payment,hp:heroes.map(h=>h.hp),max:heroes.map(h=>h.max)}
}
function describe(rows){
 return {...totals(rows.map(r=>r.row)),activeWounds:total(rows.map(r=>r.active)),
  transfers:total(rows.map(r=>r.payment)),startHp:total(rows.map(r=>total(r.hp))),
  cap:total(rows.map(r=>total(r.max)))}
}
export function injuries(seeds=stressSeeds,emit=()=>{}){
 validateSeeds(seeds)
 const counters={win:0,loss:0,draw:0},groups=[[],[],[]],examples=[]
 for(const seed of seeds){
  const {hydra}=afterHydra(seed,'Elixir','firstTwo')
  const record={seed,rules,rescue:'elixir',moves:hydra.moves}
  assert.equal(checkHydra(record,hydraModel).outcome,hydra.result)
  counters[hydra.result]++
  if(hydra.result!=='win')continue
  const down=hydra.s.life.filter(hp=>hp===0).length
  const stressed=keeperEntries(record),control=opening(seed)
  // Stable v21 order. If two fallen heroes allow two alternatives, take
  // only the first. Never choose by the result of a Keeper fight.
  const team=stressed.groups[0].team
  const reward={kind:'II',key:team.includes('chronos')?'a':'v'}
  assert.deepEqual(stressed.order,control.order)
  const left=run(select(control.groups,team,reward))
  const right=run(select(stressed.groups,team,reward))
  assert.deepEqual(left.row.hand,right.row.hand)
  assert.equal(left.wounds,0)
  assert.equal(right.wounds,down)
  groups[down].push({seed,left,right})
  if(seed===1027||seed===1028){
   const state=r=>({hp:r.hp,max:r.max,payment:r.payment,result:r.row.outcome})
   examples.push({seed,team,reward,afterHydra:hydra.s.life,average:state(left),firstTwo:state(right)})
  }
  emit({seed,down,average:left.log,firstTwo:right.log})
 }
 assert.equal(total(groups.map(g=>g.length)),counters.win)
 const byDown=groups.map((g,down)=>({down,seeds:g.map(r=>r.seed),
  average:describe(g.map(r=>r.left)),firstTwo:describe(g.map(r=>r.right)),
  paired:contrast(g.map(({left,right})=>[left.row,right.row]))}))
 return {format:'B8.2f/injuries/1',seeds:[...seeds],hydra:counters,byDown,examples}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const all=injuries(stressSeeds,process.argv.includes('--records')?row=>console.log(JSON.stringify(row)):undefined)
 console.log(process.argv.includes('--records')?JSON.stringify({report:all}):JSON.stringify(all,null,2))
}
