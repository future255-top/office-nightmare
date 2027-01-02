import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,P,command,memory,path,state,pick,back} from './meeting6.mjs'
const op=process.argv[2]
const root=JSON.parse(readFileSync(0,'utf8'))
const db=memory(root)
const source=api.restore(state(root))
if(op==='return'){
 assert.equal(source.phase,'meetingDone')
 await back(db)
}else{
 assert.ok(['A','B'].includes(op))
 assert.equal(source.phase,'free7')
 const choice=P.meetingRewards(source).find(x=>x.key==='a'&&x.branch===op)
 assert.ok(choice)
 await api.step(db,command(root),pick(choice))
}
const after=await db.read()
assert.equal(after.revision,root.revision+1)
assert.equal(state(after).claims.filter(x=>x==='stage7').length,1)
assert.equal(path(after).phase,op==='return'?'room2':'meetingDone')
assert.equal(path(after).claims.length,op==='return'?4:5)
process.stdout.write(JSON.stringify(after))
