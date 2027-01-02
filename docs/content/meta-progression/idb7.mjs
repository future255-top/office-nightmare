import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {api,P,command,memory,path,state,pick,back} from './meeting6.mjs'
const op=process.argv[2]
const root=JSON.parse(readFileSync(0,'utf8'))
const db=memory(root)
const source=api.restore(state(root))
if(op==='return'){
 assert.equal(source.phase,'firewallDone')
 await back(db)
}else{
 assert.ok(['A','B'].includes(op))
 assert.equal(source.phase,'prize8')
 const choice=P.firewallRewards(source).find(x=>x.key==="r"&&x.branch===op)
 assert.ok(choice)
 await api.step(db,command(root),["commitFirewallReward",choice])
}
const after=await db.read()
assert.equal(after.revision,root.revision+1)
assert.equal(state(after).claims.filter(x=>x==='stage8').length,1)
assert.equal(path(after).phase,op==='return'?'room2':'firewallDone')
assert.equal(path(after).claims.length,op==='return'?4:6)
process.stdout.write(JSON.stringify(after))
