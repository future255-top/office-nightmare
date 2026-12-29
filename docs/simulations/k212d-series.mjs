import {batch} from './k212d-lab.mjs'
import assert from 'node:assert/strict'
const [phase,state,team]=process.argv.slice(2)
const tests={
 journey:{banks:[410000,430000],size:50,variants:{B:['cap4','cap5'],C:['self3','self4']},ranks:[1]},
 validation:{banks:[310000,330000],size:50,variants:{B:['cap4','cap5'],C:['self3','self4']},ranks:[1,2]},
 pilot:{banks:[210000,230000],size:20,variants:{B:['cap4','cap5'],C:['single3','group4','self4']},ranks:[1,2]},
}
const t=tests[phase]
assert(t&&['normal','low','route'].includes(state)&&/^[0-3]$/.test(team))
const seeds=t.banks.flatMap(b=>Array.from({length:t.size},(_,i)=>b+i+1))
console.log(JSON.stringify(batch(phase,state,Number(team),seeds,t.variants,t.ranks)))
