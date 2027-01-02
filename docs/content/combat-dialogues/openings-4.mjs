import {cohort} from './cohort.mjs'
import {bench} from './bench.mjs'
import assert from 'node:assert/strict'
const [root,folder,mode]=process.argv.slice(2)
let prefix,at,branches
const stopped=Symbol('resolved')
let result
const probe={
 decide(normal,m,s,style,legal){
  assert.equal(s.heroes.turn,1)
  const other=m.special(s,style)
  const choices=other.length?other:[...legal,['end']]
  if(at<prefix.length)return prefix[at++]
  if(!other.length){
   branches=legal.map(move=>[...prefix,move])
   return ['end']
  }
  branches=choices.slice(1).map(move=>[...prefix,move])
  prefix=[...prefix,choices[0]];at++
  return choices[0]
 },
 settle(ctx,t){
  result={loss:t.loss,down:t.out.some(x=>x===0),out:t.out}
  throw stopped
 }
}
const b=await bench(root,mode,probe)
const cases=[]
for(const x of cohort(folder,mode,Array.from({length:mode==='day'?48:24},(_,i)=>i))){
 for(const [i,r] of x.rows.entries()){
  const first=r.actions[0]
  if(!first.out?.some((v,j)=>!v&&first.hp[j]))continue
  assert.equal(r.boss,'architect')
  const args=x.inputs()[i],queue=[[]]
  let best=null,checks=0,witness=null
  while(queue.length&&checks<60000){
   prefix=queue.shift();at=0;branches=[];result=null
   try{b.replay(args)}catch(e){if(e!==stopped)throw e}
   assert.ok(result)
   checks++
   if(!best||best.loss>result.loss)best={...result,steps:prefix}
   if(!result.down&&!witness)witness={...result,steps:prefix}
   if(witness&&best.loss===0)break
   queue.push(...branches)
  }
  cases.push({path:x.id,index:[x.i,x.j,i],attempt:r.attempt,seed:r.rng,team:r.team,
   hp:first.hp,force:first.f,out:first.out,checks,complete:!queue.length&&best.loss>0,witness,best})
 }
}
console.log(JSON.stringify(cases))
