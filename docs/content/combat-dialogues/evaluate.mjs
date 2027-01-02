import assert from 'node:assert/strict'
import {liveDialogue} from './memory.mjs'
import {strategies} from './timing.mjs'
import {required} from './roster.mjs'
let rows=[],mem={},runs,row,previous,prevPhase
export function frame(config,f){
 if(f.seq===1){
  assert.ok(!required[config.boss]||config.party.includes(required[config.boss]))
  row={boss:config.boss,attempt:config.attempt,party:config.party,events:{},voices:{},policies:{}}
  rows.push(row)
  runs={};previous={};prevPhase=0
  for(const timing of strategies){
   previous[timing]=-5
   runs[timing]=liveDialogue({...config,timing},mem[timing])
   row.policies[timing]={boss:0,hero:0,pair:0,late:0,last:0}
  }
 }
 for(const {type} of f.events)if(type!=='phase'||prevPhase!==f.phase)row.events[type]=(row.events[type]??0)+1
 prevPhase=f.phase
 for(const timing of strategies){
  const d=runs[timing]
  const lines=d.advance(f)
  if(lines.length){
   assert.ok(f.turn-previous[timing]>=2)
   previous[timing]=f.turn
   assert.ok(!['quit','loss','draw'].includes(f.outcome))
   const state=row.policies[timing]
   state.pair+=Number(lines[0].id.startsWith('pair.'))
   for(const {speaker,id} of lines){
    if(speaker===config.boss){
     state.boss++
     state.last=f.turn
     if(f.phase===(config.boss==='architect'?3:2))state.late++
    }else{
     assert.ok(f.alive.includes(speaker))
     state.hero++
     if(timing==='reserve'){
      assert.ok(!row.voices[speaker])
      row.voices[speaker]=id
     }
    }
   }
   assert.ok(state.boss<=4&&state.hero<=2&&state.pair<=1)
  }
  if(f.outcome!=='active')mem[timing]=d.memory()
 }
 row.turns=f.turn;row.phase=f.phase;row.outcome=f.outcome
}
export function collect(x){
 assert.equal(rows.length,x.rows.length)
 for(const [i,r] of rows.entries()){
  const source=x.rows[i]
  assert.deepEqual(r.party,source.team)
  assert.equal(r.turns,source.turns)
  assert.equal(r.outcome==='win',source.win)
  assert.equal(r.outcome==='quit',source.limit)
 }
 const out=rows
 rows=[];mem={}
 return out
}
