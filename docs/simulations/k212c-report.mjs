import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {light,selection,options} from './k212c-spells.mjs'
import {slotsFor} from './k212c-run.mjs'
const dir=process.argv[2]
assert(dir)
const all=[],groups=new Map()
for(const stage of ['pilot','confirm','light']){
 const keys=['d','t','x','B','C']
 if(stage!=='pilot')keys.push('joint')
 for(const key of keys){
  const joint=key==='joint'
  const states=['normal','low']
  if(joint||key==='d')states.push('hydra')
  const variants=joint?(stage==='light'?['bundle','lighter']:['bundle']):
    ['old',...new Set(stage==='pilot'?options[key]:stage==='confirm'?[selection[key]]:[selection[key],light[key]])]
  for(const state of states){
   const rows=JSON.parse(readFileSync(dir+'/'+stage+'-'+key+'-'+state+'.json','utf8'))
   const mode=joint?(stage==='light'?'mix':'joint'):stage
   const expected=new Set()
   const id=(team,k,slot,rank,name)=>[team,k,slot,rank,name].join('/')
   for(let team=0;team<(state==='hydra'?1:4);team++){
    const tests=joint?(state==='hydra'?['-']:['-','B','C']):[key]
    for(const k of tests)for(const slot of k==='-'?['-']:slotsFor(team,k)){
     for(const rank of joint||state==='hydra'?[1]:[1,2])for(const name of variants)expected.add(id(team,k,slot,rank,name))
    }
   }
   for(const r of rows){
    assert(expected.delete(id(r.team,r.k,r.slot,r.rank,r.name)))
    assert.equal(r.state,state);assert.equal(r.mode,mode)
    assert.equal(r.n,stage==='pilot'?40:100)
    assert(r.used<=r.seen&&r.bonus<=r.used&&r.essential<=r.used&&r.early<=r.n)
    for(const b of ['old','base']){
     assert(r[b+'i']<=r[b+'w']&&r[b+'w']<=r.n)
     for(const v of ['i','w']){
      assert.equal(r[v]-r[b+v],r[b+v+'Plus']-r[b+v+'Minus'])
      assert(r[b+v+'Plus']+r[b+v+'Minus']<=r.n)
     }
    }
    assert(r.i<=r.w&&r.w<=r.n)
    if(r.name==='old')for(const v of ['w','i','turns','hp'])assert.equal(r[v],r['old'+v])
    all.push(r)
    const group={mode,k:r.k,state,rank:r.rank,name:r.name}
    const label=JSON.stringify(group)
    if(!groups.has(label))groups.set(label,group)
    const result=groups.get(label)
    for(const col of Object.keys(r).slice(7)){
     assert(Number.isSafeInteger(r[col])&&r[col]>=0)
     result[col]=(result[col]??0)+r[col]
    }
   }
   assert.equal(expected.size,0)
  }
 }
}
function csv(rows,file){
 const columns=Object.keys(rows[0])
 writeFileSync(dir+'/k212c-'+file+'.csv',[columns,...rows.map(r=>columns.map(c=>r[c]))].map(row=>row.join(',')+'\n').join(''))
}
csv(all,'details')
csv([...groups.values()],'summary')
console.log('PASS',all.length,'records,',groups.size,'aggregates')
