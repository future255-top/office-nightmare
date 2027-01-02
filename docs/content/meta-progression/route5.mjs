import assert from 'node:assert/strict'
import {api,P,contracts,state,path,frame,memory,origin,actions,pay,act,save,load,command} from './exercise5.mjs'
import {digest} from './transfer.mjs'
import {buffer} from './sources5.mjs'
const stages=process.argv.slice(2).map(Number)
for(let i=0;i<3;i++){
 let root=stages[0]===3?await origin(i):load(['','','','','room','dashboardDone','queryDone'][stages[0]]+i)
 let p=path(root)
 const ref=buffer(p)
 save(p.phase+i,root)
 for(const stage of stages){
   const rows=[],expect=['','','','room','dashboardDone','queryDone','room2'][stage]
   const list=actions(i,stage)
   for(let j=0;j<=list.length;j++){
     const a=j===list.length?pay(p):list[j]
     const [op,...args]=a
     const direct=P[op](ref,p,...args)
     assert.ok(direct,JSON.stringify(a))
     const db=memory(root)
     const prev=p
     p=await act(db,a)
     root=JSON.parse(JSON.stringify(await db.read()))
     const s=state(root)
     assert.deepEqual(api.restore(s),JSON.parse(JSON.stringify(direct)))
     const f=frame(P,p)
     assert.deepEqual(f,frame(P,direct))
     const key=stage+'-'+i+'-'+j
     save(key,root)
     if(prev.phase!==p.phase)save(p.phase+i,root)
     rows.push([p.phase,f?.attempt??0,s.path5.log.length,op,true,root.revision,digest(JSON.stringify(p))])
   }
   assert.equal(p.phase,expect)
   assert.equal(p.rescued.length,stage)
   if(stage===3||stage===6){
     const n=stage===3?20:84
     assert.equal(P.kitchenTeams(p).length,n)
     assert.equal(P.kitchenState(p).roster.length,stage+3)
     assert.equal(P.kitchenState(p).visit,stage/3)
     assert.ok(p.pool.every(h=>h.hp===h.max&&!h.wound))
   }
   save('trace'+stage+i,{contract:contracts[i],stage,rows})
   console.log(i,stage,rows.length,p.phase,state(root).claims)
 }
}
