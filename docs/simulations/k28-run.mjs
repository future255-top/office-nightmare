// Reproducible, offline K2.8 balance study. Run in docs/simulations.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {setup} from './k21-cards.mjs'
import {byKey} from './k25-collection.mjs'
import {open,act,pages,candidates,keeper} from './k27-rewards.mjs'
import {entry,keeperSeed} from './k16-match.mjs'
import {fight} from './k16-run.mjs'
import {profile} from './k161-keeper.mjs'
import {training} from './k15-rules.mjs'

export function routes(){
 const out=[]
 for(let team=0;team<4;team++){
  // Only the rules object is reused. Each actual fight gets the HP from its paired Hydra.
  const base=open({won:true,hp:[32,29,25],seed:13},team,team?'elixir':null)
  out.push({team,prize:'none',a:training({team,handSize:5,keeper:profile(),rememberRedirect:true})})
  let s=base
  for(const row of pages(base)){
   for(const k of row){
    const sel=act(s,'select',k)
    const selections=[]
    if(byKey.get(k).starter)selections.push(sel)
    else{
     const change=act(sel,'replace')
     for(const c of candidates(change))if(!c.locked)selections.push(act(change,'remove',c.key))
    }
    for(const choice of selections){
     const result=act(choice,'confirm')
     const {a}=keeper(result)
     out.push({team,prize:result.prize,a})
    }
   }
   s=act(s,'page',1)
  }
 }
 assert.equal(new Set(out.map(r=>r.team+r.prize)).size,70)
 return out
}
export const policies=['first','rush','greedy','plan']
export const ranges=[30000,50000]
export const size=250
function aggregate(results){
 const count=test=>results.filter(z=>z&&test(z)).length
 const n=results.length
 const wins=count(z=>z.win),all=count(z=>z.win&&z.all)
 const turns=results.map(z=>z.turn).sort((a,b)=>a-b)
 const median=(turns[Math.floor((n-1)/2)]+turns[Math.floor(n/2)])/2
 return {n,wins,all,median,max:turns.at(-1),charged:count(z=>z.charged>0)}
}
export function batch(kind,offset,n){
 assert(policies.includes(kind)&&Number.isSafeInteger(offset)&&offset>0&&Number.isSafeInteger(n)&&n>0)
 const seeds=Array.from({length:n},(_,i)=>offset+i+1)
 const intro=setup()
 const starts=seeds.map(seed=>fight(intro,0,seed,kind))
 const hydra=aggregate(starts)
 const launched=seeds.flatMap((seed,i)=>starts[i].win?[{seed,life:starts[i].life}]:[])
 assert(launched.length)
 const controls=new Map(),rows=[]
 for(const {team,prize,a} of routes()){
  const fights=launched.map(({seed,life})=>fight(a,1,keeperSeed(seed),kind,entry(life,'half',team)))
  if(prize==='none')controls.set(team,fights)
  let gain=0,lost=0
  for(const [i,z] of fights.entries()){
   const base=controls.get(team)[i]
   if(z.win&&!base.win)gain++
   if(!z.win&&base.win)lost++
  }
  rows.push({team,prize,...aggregate(fights),gain,lost})
 }
 return {kind,offset,hydra,rows}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [, ,kind,offset,n]=process.argv
 console.log(JSON.stringify(batch(kind,Number(offset),Number(n||size))))
}
