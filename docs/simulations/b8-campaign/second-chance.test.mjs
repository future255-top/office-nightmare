import test from 'node:test'
import assert from 'node:assert/strict'
import {setup,engine} from './synergy.mjs'

function trial(lethal){
 const e=engine(8,'C')
 let s=setup(8,['elixir','aurora','nexus'],1)
 s.heroes.hand=['t','Aurora-2','Nexus-2','l','x']
 s.heroes.pile=['Aurora-0','Aurora-1','Nexus-0','Nexus-1']
 for(const move of [['t',0],['Aurora-2'],['Nexus-2']])s=e.play(s,move).state
 assert(e.count.used.includes(51))
 const saved=[]
 for(let turn=1;turn<=3;turn++){
  const live=s.heroes.team.filter(t=>t.hp)
  for(const t of live){t.hp=lethal.includes(turn)?1:t.max;t.shield=0}
  s.opening.life=s.heroes.team.map(t=>t.hp)
  s.opening.openingLife=s.opening.life.slice()
  const step=e.play(s,['end'])
  saved.push([e.count.rescues,step.result.after.life])
  s=step.state
  if(s.outcome!=='active')break
 }
 return saved
}
test('first turn protection is consumed once',()=>{
 const rows=trial([1,2])
 assert.equal(rows[0][0],1)
 assert.equal(rows[1][0],1)
 assert.deepEqual(rows[1][1],[0,0,0])
})
test('on second turn exactly one survives a fatal area attack',()=>{
 const rows=trial([2])
 assert.deepEqual(rows[1],[1,[1,0,0]])
})
test('third turn protection has expired',()=>{
 const rows=trial([3])
 assert.equal(rows[2][0],0)
 assert.equal(rows[2][1][0],0)
})
