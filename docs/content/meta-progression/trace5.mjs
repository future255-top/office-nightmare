import assert from 'node:assert/strict'
import {writeFileSync,readFileSync} from 'node:fs'
import {contracts,api,at,load,command,path,state,actions} from './exercise5.mjs'
import {digest} from './transfer.mjs'
const output={version:1,source:'Path B11.11a / Elixir / 47',engine:'c6bd011be48d781e6c62a2b661a81a288692c8c8',base:'732db929518bd40efd15467368b7af3fc13357f6',
 columns:['phase','attempt','step','operation','confirmed','revision','pathDigest','result'],routes:[]}
for(let i=0;i<3;i++){
 const rows=[3,4,5,6].flatMap(n=>load('trace'+n+i).rows.map(r=>[...r,'saved']))
 const db=at('free6',i),root=await db.read()
 const note=(r,op,ok,result)=>[path(r).phase,null,state(r).path5.log.length,op,ok,r.revision,
   digest(JSON.stringify(path(r))),result]
 const cmd=command(root)
 const ticket=await api.preview(db,1)
 assert.deepEqual(ticket.plan.lost.victories,[4,5,6])
 const alternative=[note(root,'previewKitchenReturn',false,'preview')]
 await api.confirm(db,cmd,ticket,false)
 assert.deepEqual(await db.read(),root)
 alternative.push(note(root,'confirmKitchenReturn',false,'cancelled'))
 await api.confirm(db,cmd,await api.preview(db,1),true)
 const after=await db.read()
 alternative.push(note(after,'confirmKitchenReturn',true,'saved'))
 await assert.rejects(api.step(db,{...cmd,id:'old'},actions(i,6)[1]),/STALE/)
 alternative.push(note(await db.read(),'commitSas',false,'STALE'))
 output.routes.push({contract:contracts[i],rows,alternative})
}
const body=JSON.stringify(output).replaceAll('],["','],\n["')+'\n'
if(process.argv.includes('--record'))writeFileSync('routes5.json',body)
else assert.deepEqual(JSON.parse(readFileSync('routes5.json')),output)
console.log('MP66 trace',output.routes.map(r=>r.rows.length))
