import {game,options} from './k212c-spells.mjs'
import {parties,tradable,sum,over} from './k15-rules.mjs'
import {setup} from './k212-audit.mjs'
import assert from 'node:assert/strict'
export const slotsFor=(team,card)=>{
 const {a}=setup(team,'normal')
 if(card===card.toLowerCase())return a.deck.includes(card)?[card]:[]
 return a.deck.filter(id=>tradable(id)&&'ABCE'[parties[team][a.owner(id)]]===card)
}
export function fight(ctx,seed,focus,ban=false){
 const {a,begin,plans,pick,advance}=ctx
 const s=begin(seed)
 let seen=0,used=0,bonus=0,essential=0,early=0
 while(!over(s)){
  assert(s.turn<=40&&!s.loan)
  const has=s.hand.some(k=>a.active(k)===focus)
  const hidden=()=>plans({...s,hand:s.hand.filter(k=>a.active(k)!==focus)})
  const p=has&&ban?hidden():plans(s)
  const line=pick(p,'6').seq
  const playing=has&&line.some(([k])=>a.active(k)===focus)
  assert(!ban||!playing)
  if(has)seen++
  if(playing){
   used++
   if(p.minKO===0&&hidden().minKO>0)essential++
  }
  const first=s.turn===1
  s.feature=false;s.featureKey=''
  advance(s,line)
  if(playing&&s.feature&&s.featureKey===focus)bonus++
  if(first&&(s.charge===6||s.fired))early++
 }
 return {seen,used,bonus,essential,early,w:Number(!s.boss),i:Number(!s.boss&&s.life.every(Boolean)),hp:sum(s.life),turns:s.turn}
}
export const run=(gameState,seeds,k,ban=false)=>seeds.map(seed=>fight(gameState,seed,k,ban))
export function stats(tags,results,before,plain){
 const r={...tags,n:results.length}
 for(const col of ['seen','used','bonus','essential','early','w','i','hp','turns'])r[col]=results.reduce((n,x)=>n+x[col],0)
 for(const [name,old] of [['old',before],['base',plain]]){
  for(const col of ['w','i','hp','turns'])r[name+col]=old.reduce((n,x)=>n+x[col],0)
  for(const col of ['w','i']){
   const more=results.filter((x,j)=>x[col]>old[j][col]).length
   const less=results.filter((x,j)=>x[col]<old[j][col]).length
   assert.equal(more-less,r[col]-r[name+col])
   r[name+col+'Plus']=more;r[name+col+'Minus']=less
  }
 }
 return r
}
export function series(k,state,mode,seeds,variants){
 const rows=[]
 for(let team=0;team<(state==='hydra'?1:4);team++){
  const slots=slotsFor(team,k)
  if(!slots.length)continue
  if(state==='hydra'&&k!==k.toLowerCase())continue
  const plain=run(game(team,state,'',false),seeds,k)
  for(const slot of slots)for(const rank of state==='hydra'?[1]:[1,2]){
   const prize=k===slot?(rank===2?'+'+k:''):'*'+slot
   const base=game(team,state,prize,rank===2)
   const before=prize?run(base,seeds,k):plain
   for(const name of ['old',...variants]){
    const c=name==='old'?base:game(team,state,prize,rank===2,{[k]:name})
    assert.equal(c.a.active(slot),k)
    const result=name==='old'?before:run(c,seeds,k)
    const tags={mode,k,state,team,slot,rank,name}
    rows.push(stats(tags,result,before,plain))
   }
  }
 }
 return rows
}
