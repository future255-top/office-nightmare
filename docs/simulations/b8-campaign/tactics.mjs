import {pathToFileURL} from 'node:url'
import {FIRST_RESCUES} from '../b1-routes.mjs'
import {validateSeeds} from '../b8-paired/sample.mjs'
import {tacticsPath} from './tactics-probe.mjs'

const samples={original:[1,2,3,4,5],independent:[10001,10002,10003,10004,10005]}
const dict=(o,k)=>o[k]??={}
const add=(o,k,n=1)=>o[k]=(o[k]??0)+n
const sum=a=>a.reduce((x,y)=>x+y,0)
const short=r=>({policy:r.policy,outcome:r.outcome,hp:r.hp,turns:r.turns,data:r.data})

export function paired(stats,left,right){
 if(left.outcome==='incomplete'||right.outcome==='incomplete'){add(stats,'excluded');return}
 const a=left.outcome==='win',b=right.outcome==='win'
 const label=a?(b?'both':'lost'):(b?'gain':'neither')
 add(stats,'n')
 add(stats,label)
 if(a&&b){
  add(stats,'turns',right.turns-left.turns)
  add(stats,'hp',right.hp-left.hp)
 }
 return label
}

function compare(rows){
 const comparisons=[]
 for(const [i,r] of rows.entries()){
  if(i===0)continue
  const p=r.policy
  if(p.endsWith('/boss'))continue
  let base=p.includes('/')?p.split('/')[0]+'/boss':'average'
  if(p==='pairs'||p==='vote'||p==='shields')base='ordered'
  if(p==='block')base='vote'
  if(p==='audit')base='shields'
  const other=rows.find(x=>x.policy===base)
  comparisons.push([other,r])
  if(base!=='average'&&!base.includes('/'))comparisons.push([rows[0],r])
 }
 return comparisons
}

function summarize(table,run){
 const {rows}=run
 add(table,'entries')
 add(table,'startHp',sum(run.life))
 add(table,'noReward',+!run.reward)
 add(table,'wounded',+(run.wounds>0))
 add(table,'forced',+run.required)
 for(const r of rows){
  const g=dict(dict(table,'outcomes'),r.policy)
  add(g,r.outcome)
  add(g,'n')
  if(r.outcome!=='incomplete'){
   const t=g.lengths??=[]
   t.push(r.turns)
   add(g,'over30',+(r.turns>30))
  }
  for(const [k,n] of Object.entries(r.data))add(dict(g,'events'),k,n)
 }
 for(const [a,b] of compare(rows))paired(dict(dict(table,'pairs'),a.policy+'>'+b.policy),a,b)
}

function finalize(table){
 for(const g of Object.values(table.outcomes)){
  const values=(g.lengths??[]).sort((a,b)=>a-b)
  if(values.length){
   const mid=Math.floor(values.length/2)
   g.median=(values[mid]+values[values.length-1-mid])/2
   g.p90=values[Math.ceil(.9*values.length)-1]
   g.max=values.at(-1)
  }
  delete g.lengths
 }
}

function collect(group,stops){
 for(const {boss,runs} of stops){
  const s=dict(group,boss)
  for(const run of runs){
   summarize(dict(s,run.arm),run)
   if(boss===5&&run.arm==='primary')summarize(dict(s,run.required?'forcedChange':'freeChoice'),run)
   if(boss===8&&run.arm==='primary')summarize(dict(s,run.wounds?'injuredMain':'healthyMain'),run)
  }
  const empty=runs.find(r=>r.arm==='replaced'),one=runs.find(r=>r.arm==='oneWinner')
  if(empty&&one){
   const stats=dict(s,'lineupComparison')
   for(const a of empty.rows){
    const b=one.rows.find(x=>x.policy===a.policy)
    paired(dict(stats,a.policy),a,b)
   }
  }
 }
}
function finish(group){
 for(const s of Object.values(group))for(const [arm,table] of Object.entries(s)){
  if(arm!=='lineupComparison')finalize(table)
 }
}

function examples(g,path){
 const {seed,rescue,stops}=path
 for(const {boss,runs} of stops){
  for(const run of runs){
   if(boss===5){
    for(const row of run.rows)if(row.turns>(g.longest?.turns??0))
     g.longest={seed,rescue,team:run.team,arm:run.arm,reward:run.reward,...short(row)}
   }
   if(run.arm!=='primary')continue
   for(const [a,b] of compare(run.rows)){
    if(a.outcome===b.outcome||a.outcome==='incomplete'||b.outcome==='incomplete')continue
    if(!['average/filter','pairs','average/records','block','audit'].includes(b.policy))continue
    if(['pairs','block','audit'].includes(b.policy)&&a.policy==='average')continue
    const key=b.outcome==='win'?'gain':'lost'
    dict(g,boss)[key]??={seed,rescue,team:run.team,reward:run.reward,left:short(a),right:short(b)}
   }
  }
 }
}

function assessInjury(g,injury){
 if(!injury)return
 add(dict(g,'status'),injury.status)
 if(!injury.runs)return
 const [rest,hurt]=injury.runs
 for(const r of injury.runs)summarize(dict(g,r.arm),r)
 for(const [i,a] of rest.rows.entries()){
  const b=hurt.rows[i],table=dict(dict(g,'change'),a.policy)
  const result=paired(table,a,b)
  if(result==='neither'){
   add(table,'lossTurns',b.turns-a.turns)
   add(table,'lossBossHp',b.bossHp-a.bossHp)
  }
 }
}
function finalizeInjury(g){
 if(g.restedBench)for(const r of [g.restedBench,g.woundedBench])finalize(r)
}
export function tacticsStudy(batches=samples,emit=()=>{}){
 validateSeeds(Object.values(batches).flat())
 const report={format:'B8.2j/1',rescue:[...FIRST_RESCUES],samples:{},combined:{},examples:{},paths:0,fights:0,injury:{},setupFights:0}
 for(const [name,seeds] of Object.entries(batches)){
  validateSeeds(seeds)
  const batch=report.samples[name]={seeds,bosses:{},injury:{}}
  for(const seed of seeds)for(const rescue of FIRST_RESCUES){
   const path=tacticsPath(seed,rescue)
   report.paths++
   report.fights+=sum(path.stops.flatMap(s=>s.runs.map(r=>r.rows.length)))
   report.setupFights+=path.injury?.paths?.length??0
   report.fights+=sum((path.injury?.runs??[]).map(r=>r.rows.length))
   assessInjury(batch.injury,path.injury)
   assessInjury(report.injury,path.injury)
   collect(batch.bosses,path.stops)
   collect(report.combined,path.stops)
   examples(report.examples,path)
   emit({name,...path})
  }
  finish(batch.bosses)
  finalizeInjury(batch.injury)
 }
 finish(report.combined)
 finalizeInjury(report.injury)
 return report
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const records=process.argv.includes('--records')
 const report=tacticsStudy(samples,records?x=>console.log(JSON.stringify(x)):undefined)
 console.log(JSON.stringify(records?{report}:report))
}
