// Fixed entrance HP from the approved victory panel. Separate from the paired campaign.
import {routes,policies,ranges,size} from './k28-run.mjs'
import {keeperSeed,entry} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import {victory} from './k27-rewards.mjs'
import assert from 'node:assert/strict'
const hp=victory(13).hp
assert.deepEqual(hp,[32,29,25])
const all=routes()
const cases=[
 [0,'+v',policies],
 [1,'*a',['greedy','plan']],[1,'*r',['greedy','plan']],
 [1,'*l',['greedy','plan']],[1,'*t',['greedy','plan']],
 [0,'+h',['greedy','plan']],[1,'+h',['greedy','plan']],[2,'+h',['greedy','plan']]
]
for(const [team,prize,kinds] of cases){
 const a=all.find(o=>o.team===team&&o.prize===prize).a
 for(const kind of kinds){
  const wins=[],alive=[],turns=[]
  for(const base of ranges){
   let w=0,t=0
   for(let i=1;i<=size;i++){
    const z=fight(a,1,keeperSeed(base+i),kind,entry(hp,'half',team))
    w+=Number(z.win);t+=Number(z.win&&z.all);turns.push(z.turn)
   }
   wins.push(w);alive.push(t)
  }
  turns.sort((a,b)=>a-b)
  console.log([team,prize,kind,wins[0]+wins[1],alive[0]+alive[1],...wins,(turns[249]+turns[250])/2].join(' '))
 }
}
