// Final contrast. Use the same light seeds to test a different purpose for Ember.
// Count the risk of Aegis shielding herself when another hero takes the only hit.
import assert from 'node:assert/strict'
import {game,light,alternative} from './k212c-spells.mjs'
import {run,stats,slotsFor,series} from './k212c-run.mjs'
import {over} from './k15-rules.mjs'
const [state,test]=process.argv.slice(2)
assert(['normal','low'].includes(state))
const seeds=[150000,170000].flatMap(b=>Array.from({length:50},(_,i)=>b+i+1))
const rows=[]
if(test==='ember'){
 rows.push(...series('C',state,'extra',seeds,['flare']))
 for(let team=0;team<4;team++){
  const slots=slotsFor(team,'C')
  if(!slots.length)continue
  const plain=run(game(team,state,'',false),seeds,'')
  for(const slot of slots){
   const testGame=opts=>run(game(team,state,'*'+slot,false,opts),seeds,'C')
   rows.push(stats({mode:'extraMix',k:'C',state,team,slot,rank:1,name:'flare'},testGame(alternative),testGame({}),plain))
  }
 }
}else{
 assert.equal(test,'aegis')
 for(const team of [0,2,3])for(const rank of [1,2])for(const name of ['old','bash']){
  const ctx=game(team,state,rank===2?'+d':'',false,name==='old'?{}:{d:name})
  const {a,begin,cast,plans,pick,advance}=ctx
  const r={state,team,rank,name,n:seeds.length,self:0,other:0,loss:0,avoidable:0}
  for(const seed of seeds){
   const s=begin(seed)
   while(!over(s)){
    const line=pick(plans(s),'6').seq
    const shield=line.findIndex(([k,id])=>k==='v'&&id===0)
    if(shield>=0&&line.some(([k])=>k==='d')){
     r.self++
     const trial=aim=>{
      const y=structuredClone(s)
      for(const [k,id] of line)cast(y,k,k==='v'?aim:id)
      const res=a.resolve(y)
      return {res,y}
     }
     const {res,y}=trial(0)
     if(res.target.length===1&&res.target[0]!==0&&res.force>0){
      const id=res.target[0]
      r.other++
      if(!y.life[id]){r.loss++;if(trial(id).y.life[id])r.avoidable++}
     }
    }
    advance(s,line)
   }
  }
  assert(r.avoidable<=r.loss&&r.loss<=r.other&&r.other<=r.self)
  rows.push(r)
 }
}
console.log(JSON.stringify(rows))
