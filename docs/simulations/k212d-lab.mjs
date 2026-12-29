// Offline only. Compare the same legal exchanges and deal for each strategy.
import assert from 'node:assert/strict'
import {game,light} from './k212c-spells.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {over,sum} from './k15-rules.mjs'
import {slotsFor} from './k212c-run.mjs'

const reactions={
 pick(a,s,caster,aim){return aim},
 spread(a,s,caster,aim){return a.intent(s).target.length>1?aim:-1},
 single(a,s){
  const targets=a.intent(s).target
  return targets.length===1 ? targets[0] : -1
 },
 group(a,s){
  const targets=a.intent(s).target
  if(targets.length<2)return -1
  return targets.reduce((x,y)=>s.life[x]<=s.life[y]?x:y)
 },
 self(a,s,caster){
  return a.intent(s).target.includes(caster)?caster:-1
 }
}
export function arena(team,state,slot,rank,variant,serumShift=0,bashBonus=4){
 const original=variant==='original'
 const settings={serumShift,bashBonus}
 if(variant==='smoke5'){
  settings.emberHeat=3
  variant='spread5'
 }
 if(/^cap[456]$/.test(variant))settings.echoCap=Number(variant.at(-1))
 else if(/^(single|group|self|pick|spread)[2345]$/.test(variant)){
  const amount=Number(variant.at(-1))
  const target=reactions[variant.slice(0,-1)]
  settings.aimCover=/^(pick|spread)/.test(variant)
  settings.emberReaction=(a,s,j,aim)=>{
   const id=target(a,s,j,aim)
   if(id<0)return false
   assert(s.life[id]>0)
   s.sh[id]+=amount
   return true
  }
 }else assert(original||variant==='c')
 const prize=slot==='-'?'':'*'+slot
 const ctx=game(team,state==='route'?'normal':state,prize,rank===2,original?{}:light,settings)
 if(state==='route')ctx.begin=(seed,life)=>({...ctx.a.begin(1,keeperSeed(seed),entry(life,'half',team)),loan:0})
 return ctx
}
export function duel(ctx,seed,slot,life){
 const {a,begin,plans,pick,advance}=ctx
 const s=begin(seed,life)
 let seen=0,used=0,bonus=0,full=0
 const hand=s.hand.join('')
 while(!over(s)){
  assert(!s.loan&&s.turn<=40)
  const line=pick(plans(s),'6').seq
  if(s.hand.includes(slot))seen++
  // Observe the card at its exact place in the sequence. Later cards can change intent.
  const at=line.findIndex(([k])=>k===slot)
  if(at>=0){
   used++
   for(const [k,id] of line.slice(0,at))ctx.cast(s,k,id)
   const prev=s.direct
   const price=a.cost(slot)
   const e=s.e
   s.feature=false
   ctx.cast(s,...line[at])
   assert.equal(s.e,e-price)
   if(s.feature)bonus++
   if(a.active(slot)==='B'&&s.feature&&prev>=4)full++
  }
  advance(s,line.slice(at+1))
 }
 const w=Number(!s.boss)
 const alive=s.life.filter(Boolean).length
 const falls=Array(4).fill(0)
 for(const [i,h] of a.slots.entries())falls[h]=Number(!s.life[i])
 return {hand,life:s.life,w,i:Number(w&&alive===3),lost:3-alive,hp:sum(s.life),turns:s.turn,seen,used,bonus,full,
  aegis:falls[0],chronos:falls[1],ember:falls[2],elixir:falls[3]}
}
export function aggregate(tags,results,controls){
 const row={...tags,n:results.length}
 for(const key of ['w','i','lost','hp','turns','seen','used','bonus','full','aegis','chronos','ember','elixir'])
  row[key]=sum(results.map(r=>r[key]))
 assert(row.i<=row.w&&row.w<=row.n&&row.bonus<=row.used&&row.used<=row.seen)
 assert.equal(row.lost,row.aegis+row.chronos+row.ember+row.elixir)
 for(const [label,control] of Object.entries(controls)){
  assert.equal(results.length,control.length)
  for(const key of ['w','i']){
   const diff=results.map((r,j)=>{
    assert.equal(r.hand,control[j].hand)
    return r[key]-control[j][key]
   })
   row[label+key+'Gain']=diff.filter(x=>x>0).length
   row[label+key+'Loss']=diff.filter(x=>x<0).length
   assert.equal(row[key]-sum(control.map(r=>r[key])),row[label+key+'Gain']-row[label+key+'Loss'])
  }
 }
 return row
}
export function batch(phase,state,team,seeds,variants,ranks){
 const rows=[]
 const route=state==='route'
 const play=(slot,rank,name,stage=state,party=team)=>{
  const ctx=arena(party,stage,slot,rank,name)
  return seeds.map((seed,i)=>duel(ctx,seed,slot,starts[name==='original'?'original':'c']?.[i].life))
 }
 const starts={}
 const base={}
 for(const name of ['original','c']){
  if(route){
   starts[name]=play('-',1,name,'hydra',0)
   assert(starts[name].every(x=>x.i===1),'Hydra KO needs the separate K2.9 recovery rules')
  }
  base[name]=play('-',1,name)
  rows.push(aggregate({phase,state,team,key:'-',slot:'-',rank:1,name},base[name],{old:base.original,c:base[name],base:base[name]}))
 }
 for(const key of ['B','C'])for(const slot of slotsFor(team,key))for(const rank of ranks){
  const byName={}
  for(const name of ['original','c',...variants[key]]){
   const out=play(slot,rank,name)
   byName[name]=out
   rows.push(aggregate({phase,state,team,key,slot,rank,name},out,
    {old:byName.original,c:byName.c??out,base:base[name==='original'?'original':'c']}))
  }
 }
 return rows
}
