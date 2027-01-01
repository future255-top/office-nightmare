import {campaign} from './paths.mjs'
import {cases} from './measure.mjs'
import {rebuild} from './ledger.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,renameSync} from 'node:fs'
import {join} from 'node:path'

export function goals(seed,rescue){
 const c=campaign(seed,rescue,'average',{control:true})
 const b=c.rows.at(-1).boss
 let count=0
 const history=[],visits=[]
 const j=rebuild(b,c.record,{claim:true,visit({b,a,attempt,before,after,steps}){
  const row=c.rows[count++]
  assert.equal(row.boss,b)
  assert.equal(row.outcome,attempt.final.outcome)
  if(row.outcome==='win'){
   history.push({boss:b,attempt:a+1,goals:after.challenges.completed.slice(before.challenges.completed.length)})
  }else{
   assert.deepEqual(before.ledger,after.ledger)
   assert.deepEqual(before.challenges,after.challenges)
  }
  visits.push(steps.length)
 }})
 assert.equal(count,c.rows.length)
 assert.deepEqual(j.challenges.claimed,j.challenges.completed)
 assert.equal(j.ledger.owned.length,history.length)
 return {seed,rescue,visits,history}
}
export function summary(data){
 const tables=[{},{}],earned={},first={}
 let attempts=0,steps=0,grants=0,paid=0
 for(const [i,c] of cases.entries()){
  const d=data(i)
  assert.equal(c.seed,d.seed);assert.equal(c.rescue,d.rescue)
  attempts+=d.visits.length;steps+=d.visits.reduce((a,b)=>a+b,0)
  for(const {boss,attempt,goals} of d.history){
   const b=tables[c.seed<10000?0:1][boss]??={victories:0,first:0,eligible:{},none:0,all:0}
   b.victories++;grants++
   b.first+=Number(attempt===1)
   if(!goals.length)b.none++
   if(goals.length===3)b.all++
   for(const id of goals){
    paid++;b.eligible[id]=(b.eligible[id]??0)+1
    earned[id]=(earned[id]??0)+1
    first[id]??={...c,boss,attempt}
   }
  }
 }
 return {attempts,steps,grants,paid,earned,first,tables}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [dir,start,n]=process.argv.slice(2)
 const path=i=>join(dir,i+'.json')
 if(start===undefined){
  console.log(JSON.stringify(summary(i=>JSON.parse(readFileSync(path(i)))),null,2))
 }else{
  assert.ok(Number.isInteger(+n)&&Number.isInteger(+start)&&+start>=0&&+start<+n)
  mkdirSync(dir,{recursive:true})
  for(let i=+start;i<cases.length;i+=+n){
   const {seed,rescue}=cases[i]
   try{
    writeFileSync(path(i)+'.partial',JSON.stringify(goals(seed,rescue)))
    renameSync(path(i)+'.partial',path(i))
   }catch(e){console.error(i,seed,rescue);throw e}
  }
 }
}
