import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {validateSeeds} from '../b8-paired/sample.mjs'
import {probe} from './reward-probe.mjs'

const plans={original:[1,2,3,4,5],independent:[10001,10002,10003,10004,10005],control:[47]}
const dict=(object,key)=>object[key]??={}
function add(group,key,n=1){group[key]=(group[key]??0)+n}
const category=p=>p[0]==='*'?'NEW':p[0]==='+'?'II':p

// Keep the control once as a fight. Each available alternative produces
// a pair. Shorter fights and HP at victory require wins on both sides.
function outcome(stats,row){
 add(stats,'n')
 add(stats,row.outcome)
 if(row.exposure){
  for(const [i,key] of ['seen','offered','used'].entries())add(stats,key,+row.exposure[i])
 }
}
export function contrast(stats,left,right){
 if([left,right].some(r=>r.outcome==='incomplete')){
  add(stats,'excluded')
  return null
 }
 const a=left.outcome==='win',b=right.outcome==='win'
 const label=a?(b?'both':'lost'):(b?'gain':'neither')
 add(stats,'pairs')
 add(stats,label)
 add(stats,'startHp',right.start-left.start)
 if(a&&b){
  add(stats,'hp',right.hp-left.hp)
  add(stats,'turns',right.turns-left.turns)
 }
 return label
}
function compare(table,arm,g,detail){
 const {rows}=g,base=rows[0]
 const stats=dict(table,arm)
 add(stats,'teams')
 add(stats,'single',+(rows.length===1))
 outcome(dict(stats,'base'),base)
 for(const row of rows){
  const kind=category(row.prize)
  outcome(dict(stats,kind),row)
  const card=detail?dict(detail,row.prize):null
  if(card)outcome(card,row)
  if(row!==base){
   contrast(dict(stats,'alternatives'),base,row)
   contrast(stats[kind],base,row)
   if(card)contrast(card,base,row)
  }
  if(kind==='NEW'){
   const upgrade=rows.find(r=>r.prize==='+'+row.prize.split('>')[0].slice(1))
   if(upgrade){
    contrast(dict(stats,'sameSlot'),upgrade,row)
    if(card)contrast(dict(card,'sameSlot'),upgrade,row)
   }else add(stats,'withoutII')
  }
 }
}
function examples(report,campaign,stop){
 const {seed,rescue}=campaign,{boss,primary}=stop
 const [base,...other]=primary.rows
 for(const row of other){
  const score=contrast({},base,row)
  if(score!=='gain'&&score!=='lost')continue
  const label=category(base.prize)==='heal'?'kitchen':category(row.prize)
  const brief=({prize,start,hp,turns,outcome})=>({prize,start,hp,turns,outcome})
  dict(report,label)[score]??={seed,rescue,boss,team:primary.team,left:brief(base),right:brief(row)}
 }
}

export function rewardStudy(batches=plans,emit=()=>{}){
 validateSeeds(Object.values(batches).flat())
 const samples={},byReward={},kitchen={},examplesByType={}
 for(const [name,seeds] of Object.entries(batches)){
  validateSeeds(seeds)
  const sample=samples[name]={seeds:[...seeds],paths:0,completed:0,bosses:{}}
  for(const seed of seeds)for(const rescue of FIRST_RESCUES){
   const path=probe(seed,rescue)
   add(sample,'paths')
   add(sample,'completed',+path.completed)
   for(const stop of path.stops){
    const {boss,counts,primary,reserve}=stop
    const stage=dict(sample.bosses,boss)
    for(const [k,n] of Object.entries(counts))add(stage,k,n)
    compare(stage,'primary',primary)
    if(reserve)compare(stage,'reserve',reserve)
    if(name!=='control'){
     const type=[4,7,10].includes(boss)?kitchen:byReward
     const group=dict(type,boss)
     compare(group,'primary',primary,dict(type,'cards'))
     if(reserve)compare(group,'reserve',reserve,dict(type,'newHeroCards'))
     examples(examplesByType,path,stop)
    }
   }
   emit({name,...path})
  }
 }
 return {format:'B8.2i/1',style:'average',rescue:[...FIRST_RESCUES],samples,byReward,kitchen,examplesByType}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const records=process.argv.includes('--records')
 const report=rewardStudy(plans,records?x=>console.log(JSON.stringify(x)):undefined)
 if(records)console.log(JSON.stringify({report}))
 else console.log(JSON.stringify(report))
}
