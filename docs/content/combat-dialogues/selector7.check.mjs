import test from 'node:test'
import assert from 'node:assert/strict'
import {entry,frames,firewallLines,auditorLines,load} from './fixtures7.mjs'
import {fresh7,choose7} from './selector7.mjs'
for(const [stage,i] of [[8,1],[9,1],[8,0]])test('BD75 · tempo B0'+stage+' contract '+i,()=>{
 const {team,line}=(stage===8?firewallLines:auditorLines)[i]
 const fs=frames(entry(stage,load('base'+i)[stage].base,team),line)
 let s=fresh7(47)
 const turns=[]
 for(const [j,after] of fs.entries()){
  const r={stage,after,before:fs[j-1],move:line[j-1]}
  const v=choose7(s,r)
  assert.deepEqual(v,choose7(s,r))
  assert.equal(choose7(s,r,{blocked:true}).lines.length,0)
  s=v.state
  if(v.lines.length){
   assert.ok(!turns.length||s.last-turns.at(-1)>=2)
   turns.push(s.last)
  }
 }
 const end=fs.at(-1).turns
 assert.equal(new Set(s.used).size,s.used.length)
 assert.ok(s.boss<=4&&s.team<=2)
 const quiet=Math.max(...turns.map((t,j)=>(turns[j+1]??(end+1))-t-1))
 console.log({end,turns,quiet,used:s.used})
 if(end===33)assert.ok(quiet<=9&&s.last>25&&s.team>=1&&s.boss===4)
 if(end>=7)assert.ok(s.boss>=3)
})
