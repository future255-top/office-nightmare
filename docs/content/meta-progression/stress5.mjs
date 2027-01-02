import assert from 'node:assert/strict'
import {api,P,state,path,frame,memory,at,act,command,actions,load,pay,save} from './exercise5.mjs'
import {writeFileSync} from 'node:fs'
const points=['read','before','checked','staged','after']
const cases=[]
function add(name,root,a){
 cases.push({name,root,apply:async db=>{
   const cmd=command(root)
   if(a)return api.step(db,cmd,a)
   return api.confirm(db,cmd,await api.preview(db,1),true)
 }})
}
for(const j of [3,4,5,6]){
 const moves=actions(0,j)
 add('win'+j,load(j+'-0-'+(moves.length-2)),moves.at(-1))
 const root=load('free'+j+'0')
 add((j%3?'reward':'room')+j,root,pay(path(root)))
}
add('returnMid',load('5-0-8'))
add('return6',load('free60'))
const report={storage:'ON/1 memory',points,operations:[],actualCommands:0,preparedRootWrites:0,staleRaces:0}
for(const {name,root,apply} of cases){
 const db=memory(root)
 await apply(db)
 const full=await db.read()
 const revision=root.revision
 assert.equal(full.revision,revision+1)
 const counts={}
 for(const point of points){
   // First traverse the full command with this exact failure. Then exercise
   // the identical prepared CAS body repeatedly, without rerunning the AI.
   for(let i=0;i<200;i++){
     const store=memory(root)
     store.failOnce(point)
     if(!i){
       await assert.rejects(apply(store),{message:'FAULT_'+point})
       report.actualCommands++
     }else{
       await assert.rejects(async()=>{
         const prior=await store.read()
         await store.cas(prior.revision,full)
       },{message:'FAULT_'+point})
       report.preparedRootWrites++
     }
     const persisted=await store.read()
     assert.deepEqual(persisted,point==='after'?full:root)
     if(!i){
       const resumed=memory(JSON.parse(JSON.stringify(persisted)))
       if(point!=='after')await apply(resumed)
       const recovered=await resumed.read()
       assert.deepEqual(recovered,full)
       api.restore(state(recovered))
       await assert.rejects(resumed.cas(revision,full),/STALE/)
     }
     counts[point]=(counts[point]??0)+1
   }
 }
 for(let i=0;i<10;i++){
   const race=memory(root)
   const results=await Promise.allSettled([race.cas(revision,full),race.cas(revision,full)])
   assert.equal(results.filter(x=>x.status==='fulfilled').length,1)
   assert.equal(results.find(x=>x.status==='rejected').reason.message,'STALE')
   assert.deepEqual(await race.read(),full)
   report.staleRaces++
 }
 report.operations.push({name,counts})
 console.log(name,report.actualCommands+report.preparedRootWrites)
}
assert.equal(report.actualCommands+report.preparedRootWrites,10000)
assert.equal(report.staleRaces,100)
save('failures',report)
if(process.argv.includes('--record'))writeFileSync('faults5.json',JSON.stringify(report,null,2)+'\n')
