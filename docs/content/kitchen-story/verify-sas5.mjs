import test from 'node:test'
import assert from 'node:assert/strict'
import {path as p,main} from './reference4.mjs'
import {memory} from './route5.mjs'
import {sasAdvice} from './sas5.mjs'
import {storyAt} from './story5.mjs'
import {journal} from './journal5.mjs'
const {fifthWin}=await main('v2/campaign/sas-fixtures.mjs')
const {sasLines}=await main('v2/campaign/sas-lines.mjs')
test('KS55 · skutočný nositeľ, 6a, prehra a štyri odmeny po výhre',()=>{
 const {done,db}=fifthWin(1),{team,line}=sasLines[1]
 let s=p.confirmSas(db,done,team),lost=s
 const separate=memory(s),seen=new Set()
 for(let n=0;n<40&&p.currentSas(lost).battle.outcome==='active';n++)lost=p.commitSas(separate,lost,['end'])
 assert.equal(p.currentSas(lost).battle.outcome,'loss')
 assert.equal(sasAdvice(p.currentSas(lost)),null)
 assert.equal(lost.rescued.length,5)
 for(const m of line){
  const f=p.currentSas(s),v=sasAdvice(f)
  if(v.tip)seen.add(v.tip.id)
  if(v.status.carrier)assert.equal(v.status.carrier,team[f.announcement.dotTarget])
  if(f.announcement.name==='6a')assert.equal(v.status.rebound,f.announcement.rebound)
  s=p.commitSas(db,s,m)
 }
 assert.ok(seen.has('macro')&&seen.has('6a'))
 assert.equal(s.phase,'free6')
 assert.equal(s.claims.length,4)
 assert.equal(p.sasVictory(s).book.pending,null)
})
test('KS55 · model remízy a izolovaná prirážka',()=>{
 const s=journal('draw')
 storyAt(s,{event:{stage:6,phase:'sas',drawn:true,outcome:'active'}})
 assert.equal(s.pending.length,0)
 const f={battle:{outcome:'active',opening:{minions:[0,0],macro:1,overflow:1},heroes:{team:[{id:'aegis'},{id:'hex'}]}},announcement:{name:'Spojenie tabuliek'}}
 const a=sasAdvice(f)
 assert.equal(a.status.surcharge,'hex')
 assert.match(a.tip.lines[0].text,/ulti/)
})
