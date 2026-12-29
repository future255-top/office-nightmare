// Fixed stress cases, not a difficulty forecast for the as-yet unspecified bosses 4/5.
import assert from 'node:assert/strict'
import {roster,limit,victory,lock} from './k29-injury.mjs'
import {parties,training} from './k15-rules.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import {profile} from './k161-keeper.mjs'
import {setup} from './k21-cards.mjs'
import {ranges,size} from './k28-run.mjs'
const seeds=ranges.flatMap(n=>Array.from({length:size},(_,i)=>n+i+1))
const fight2=(a,kind,hp,seed)=>fight(a,1,keeperSeed(seed),kind,hp)
const original=parties[0]
function arena(team,prize){
 return training({team,prize,handSize:5,keeper:profile(),rememberRedirect:true})
}
// Reuse the actual K2.8 progression to count fallen heroes before creating difficult inputs.
for(const kind of ['greedy','plan']){
 const intro=setup(),keeper=arena(0,'+v'),count=[0,0,0,0]
 for(const seed of seeds){
  const first=fight(intro,0,seed,kind)
  assert(first.win&&first.all)
  const result=fight2(keeper,kind,entry(first.life,'half',0),seed)
  count[result.life.filter(n=>!n).length]++
 }
 assert.equal(count[3],kind==='greedy'?176:1)
 console.log('K2.8',kind,'wins with 0/1/2 fallen, defeats',count)
}
const rows=[
 ['A12',0,[12,0,0],'+v'],
 ['A12+C',3,[12,0,0],'+v'],
 ['A12+E',2,[12,0,0],'+v'],
 ['E1',0,[0,0,1],'+v'],
 ['C12',0,[0,12,0],'+v']
]
console.log('scenario,choice,hp,maxima,greedy,plan,plan_3_alive')
for(const [title,team,finish,prize] of rows){
 const slots=parties[team]
 const s=victory(3,roster(),original,finish,team?[34]:[])
 for(const choice of ['old','stack4','stack6',0,4,6,'heal']){
  const a=arena(team,choice==='heal'?'':prize)
  const input=structuredClone(s)
  const stacked=String(choice).startsWith('stack')
  if(stacked)for(const id of input.down)input.pool[id].hp=Math.ceil(limit(input.pool[id])/2)
  const fee=stacked?Number(choice.slice(5)):Number.isInteger(choice)?choice:4
  const t=choice==='old'?null:lock(input,slots,choice==='heal'?'heal':'II',fee)
  if(t)slots.forEach((h,i)=>{a.life[i]=limit(t.pool[h])})
  const hp=t?slots.map(i=>t.pool[i].hp):entry(finish,'half',team)
  const wins=[],all=[]
  for(const kind of ['greedy','plan']){
   const results=seeds.map(seed=>fight2(a,kind,hp,seed))
   assert(results.every(z=>z.life.every((v,i)=>v>=0&&v<=a.life[i])))
   wins.push(results.filter(z=>z.win).length)
   all.push(results.filter(z=>z.win&&z.all).length)
  }
  console.log([title,choice,hp.join('/'),a.life.join('/'),...wins,all[1]].join(','))
 }
}
