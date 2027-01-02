import test from 'node:test'
import assert from 'node:assert/strict'
import {startDialogue} from './dialogue.mjs'
import {strategies} from './timing.mjs'

const party=['aegis','ember','chronos']
export function sample(timing,n,scene=0){
 const d=startDialogue({timing,party,boss:'architect',seed:25,battleId:'b'})
 const log=[]
 for(let turn=1;turn<=n;turn++){
  const phase=turn>=Math.ceil(n*.82)?3:turn>=Math.ceil(n*.55)?2:1
  const events=[{type:turn===1?'open':'phase'},...['strike','blocked','heavy','ultimate','firstHit','hit','danger']
    .map(type=>({type,actor:'ember',target:'aegis',amount:3}))]
  const lines=d.advance({turn,seq:turn,phase,alive:party,battleId:'b',events,blocked:turn===scene,outcome:turn===n?'win':'active'})
  if(lines.length)log.push({turn,phase,lines})
 }
 return log
}
test('BD12 · three policies keep one silent turn, tutorial scene and limits',()=>{
 for(const timing of strategies)for(const n of [3,5,8,10,12,40,120,193]){
  const log=sample(timing,n,3)
  assert.ok(log.every(({turn},i)=>turn!==3&&turn!==4&&(!i||turn-log[i-1].turn>=2)))
  const lines=log.flatMap(x=>x.lines)
  assert.ok(lines.filter(x=>x.speaker==='architect').length<=4)
  assert.ok(lines.filter(x=>x.speaker!=='architect').length<=2)
 }
})
test('BD12 · reserved voice reaches phase three even after a long loop',()=>{
 for(const n of [12,40,120,193]){
  const log=sample('reserve',n)
  assert.ok(log.some(x=>x.phase===3&&x.lines.some(y=>y.speaker==='architect')))
 }
})
