import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {slotsFor} from './k212c-run.mjs'

const dir=process.argv[2]
assert(dir)
const result=[],details=[]
const labels=['phase','state','team','key','slot','rank','name']
const fields=['n','w','i','lost','turns','hp','seen','used','bonus','aegis','chronos','ember','elixir']
const complete=p=>p==='final'||p==='balance'
const pairs=['cwGain','cwLoss','ciGain','ciLoss']
function add(rows,tag){
 const group={...tag}
 for(const col of fields)group[col]=rows.reduce((n,r)=>n+r[col],0)
 if(complete(tag.phase))for(const col of pairs)group[col]=rows.reduce((n,r)=>n+r[col],0)
 result.push(group)
}
for(const phase of ['pilot','validation','journey','tune','final','balance']){
 const states=phase==='journey'?['route']:complete(phase)?['normal','low','route']:['normal','low']
 for(const state of states){
  const pool=[]
  for(let team=0;team<4;team++){
   const rows=JSON.parse(readFileSync(dir+'/'+[phase,state,team].join('-')+'.json','utf8'))
   const ids=new Set()
   for(const r of rows){
    assert(r.phase===phase&&r.state===state&&r.team===team)
    assert.equal(r.n,phase==='pilot'?40:100)
    assert(r.i<=r.w&&r.w<=r.n&&r.bonus<=r.used&&r.used<=r.seen)
    assert.equal(r.lost,r.aegis+r.chronos+r.ember+r.elixir)
    for(const k of fields)assert(Number.isSafeInteger(r[k])&&r[k]>=0)
    if(r.key!=='-')assert(slotsFor(team,r.key).includes(r.slot))
    const id=labels.map(k=>r[k]).join('/')
    assert(!ids.has(id));ids.add(id)
    if(complete(phase)){
     const c=rows.find(x=>x.key===r.key&&x.slot===r.slot&&x.rank===r.rank&&x.name==='c')
     for(const k of ['w','i'])assert.equal(r[k]-c[k],r['c'+k+'Gain']-r['c'+k+'Loss'])
    }
    if(phase==='tune'&&['c','cap5'].includes(r.name)){
     const ref=details.find(x=>x.phase==='validation'&&x.team===team&&x.state===state&&x.key===r.key&&x.slot===r.slot&&x.rank===1&&x.name===r.name)
     for(const col of fields)assert.equal(r[col],ref[col])
    }
    pool.push(r);details.push(r)
   }
  }
  const groups=new Map()
  function group(r,team='all',slot='all'){
   const label=[team,r.key,slot,r.rank,r.name].join('/')
   if(!groups.has(label))groups.set(label,{tag:{phase,state,team,key:r.key,slot,rank:r.rank,name:r.name},data:[]})
   groups.get(label).data.push(r)
  }
  for(const r of pool){
   group(r)
   if(complete(phase)){
    group(r,r.team)
    if(r.key!=='-')group(r,'all',r.slot)
   }
  }
  for(const {data,tag} of groups.values())add(data,tag)
  if(complete(phase))for(const name of phase==='balance'?['original','c','d','probe']:['original','c','d']){
   const set=pool.filter(x=>x.name===name&&x.rank===1)
   assert.equal(set.length,22)
   for(const team of ['all',0,1,2,3]){
    const sample=set.filter(r=>team==='all'||team===r.team)
    assert.equal(sample.length,team==='all'?22:team<2?7:4)
    add(sample,{phase,state,team,key:'combined',slot:'all',rank:1,name})
   }
  }
 }
}
function csv(rows,name){
 const cols=[...labels,...fields,...pairs]
 writeFileSync(dir+'/k212d-'+name+'.csv',[cols,...rows.map(r=>cols.map(k=>r[k]??''))].map(r=>r.join(',')+'\n').join(''))
}
// 4 starting teams, 9 Chronos and 9 Ember exchanges per reward rank.
for(const [p,n] of Object.entries({
 pilot:2*(8+2*9*(4+5)),validation:2*(8+2*9*8),journey:8+9*8,
 tune:2*(3*2+6*2+9*4+6),final:3*4*3+5*18*4,balance:3*4*4+5*18*4
}))assert.equal(details.filter(r=>r.phase===p).length,n,p)
csv(details,'details')
csv(result,'summary')
console.log('PASS',details.length,'rows,',result.length,'aggregates')
