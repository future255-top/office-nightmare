// One controlled first attempt per policy, starting from the same Hydra win.
// Outcomes and counters are derived afresh from every checked decision log.
import {isDeepStrictEqual as same} from 'node:util'
import {pathToFileURL} from 'node:url'
import {players,runFight} from '../b8/run.mjs'
import {average} from '../b8/strategies.mjs'
import {party} from '../b7-trio.mjs'
import {rules} from '../b7-keeper.mjs'
import {keeperEntries} from './entries.mjs'
import {keeperFight} from './fight.mjs'
import {verifyLive} from './live-check.mjs'

export const samples=Object.freeze({
 original:Object.freeze(Array.from({length:100},(_,i)=>i+1)),
 independent:Object.freeze(Array.from({length:200},(_,i)=>i+10001))
})
export function opening(seed){
 const source=runFight(seed,average)
 if(source.outcome!=='win')throw Error('Chýba výhra nad Hydrou '+seed)
 return keeperEntries(source.record)
}
export function select(groups,team,reward){
 const group=groups.find(g=>same(g.team,team))
 const match=group?.variants.find(v=>same(v.entry.reward,reward))
 if(!match)throw Error('Neprístupná zostava alebo odmena')
 return match.entry
}

export function checked(entry,player){
 const row=keeperFight(entry,player)
 const {outcome,turns,life,actions}=row
 if(outcome==='incomplete')throw Error('Nedokončený boj '+entry.hydra.seed+' '+player.id+' '+row.limit)
 if(!same(verifyLive(row.record),{outcome,turns,life,actions}))throw Error('Rozpor s v21')
 return row
}
export function validateSeeds(seeds){
 if(!Array.isArray(seeds)||!seeds.length||new Set(seeds).size!==seeds.length||
  !seeds.every(n=>Number.isSafeInteger(n)&&n>0&&n<=0xffffffff))throw Error('Neplatná vzorka')
}
export const total=xs=>xs.reduce((a,b)=>a+b,0)
export function totals(rows){
 const wins=rows.filter(r=>r.outcome==='win')
 return {fights:rows.length,win:wins.length,loss:rows.filter(r=>r.outcome==='loss').length,
  draw:rows.filter(r=>r.outcome==='draw').length,turns:total(rows.map(r=>r.turns)),
  actions:total(rows.map(r=>r.actions)),hp:total(rows.map(r=>total(r.life))),
  winTurns:total(wins.map(r=>r.turns)),intact:wins.filter(r=>r.life.every(Boolean)).length,
  ultimate:rows.filter(r=>r.record.moves.some(([k])=>k.startsWith('!'))).length}
}

// Keep both directions. A quick defeat cannot count as a faster win.
export function contrast(pairs){
 const result={both:0,leftOnly:0,rightOnly:0,neither:0,rightMinusLeftTurns:0,rightMinusLeftHp:0}
 for(const [a,b] of pairs){
  const l=a.outcome==='win',r=b.outcome==='win'
  if(l&&r){
   result.both++
   result.rightMinusLeftTurns+=b.turns-a.turns
   result.rightMinusLeftHp+=total(b.life)-total(a.life)
  }else result[l?'leftOnly':r?'rightOnly':'neither']++
 }
 return result
}
export function measure(seeds,emit=()=>{}){
 validateSeeds(seeds)
 const reward={kind:'II',key:'a'}
 const batches=seeds.map(seed=>{
  const {groups}=opening(seed)
  const entry=select(groups,party,reward)
  const rows=players.map(p=>checked(entry,p))
  if(rows.some(r=>!same(r.hand,rows[0].hand)))throw Error('Rozdielna ruka')
  emit(structuredClone({seed,rows}))
  return rows
 })
 const policies=players.map(({id,version},i)=>({id,version,...totals(batches.map(row=>row[i]))}))
 const pairs=players.flatMap(({id:left},i)=>players.slice(i+1).map(({id:right},k)=>({
  left,right,...contrast(batches.map(rows=>[rows[i],rows[i+1+k]]))
 })))
 return {format:'B8.1f/1',rules,hydra:[average.id,average.version],rescue:'elixir',team:[...party],
  reward,seeds:[...seeds],policies,pairs}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 for(const [sample,seeds] of Object.entries(samples)){
  const report=measure(seeds,process.argv.includes('--records')?row=>console.log(JSON.stringify({sample,...row})):undefined)
  console.log(JSON.stringify({sample,report}))
 }
}
