// Build each slot via its own real start and commands. Never relabel a save.
import assert from 'node:assert/strict'
import {connect,options,hydra,keeper,advance,reward} from './helpers4.mjs'
import {opening4} from './opening4.mjs'
import {empty,install} from './campaign.mjs'
import {starters,deps} from './sources5.mjs'
import {actions,pay} from './exercise5.mjs'
import {P,memory,act,path,state,begin,finish,meetingLines,pick,save} from './meeting6.mjs'

const start=opening4(deps)
let root=empty()
for(let i=0;i<3;i++)root=install(root,i+1,start.create('meeting'+i,options(i)),start.codecs)
const db=memory(root)
for(const i of [1,0,2]){
 const slot=i+1,h=connect(db,slot,start)
 await h.fight(hydra)
 await h.until('prize1')
 await h.act(reward(1,i?'v':'a'))
 await h.act(advance)
 await h.fight(keeper[i])
 await h.until('prize2')
 await h.act(reward(2,'C'))
 await h.act({type:'inbox',team:starters,inactive:{}})
 for(let stage=3;stage<=6;stage++){
   for(const a of actions(i,stage))await act(db,a,slot)
   await act(db,pay(path(await db.read(),slot)),slot)
 }
 await begin(i,slot,db)
 const line=meetingLines[i].line
 const p=await finish(db,i===2?line.slice(0,4):line,slot)
 if(i===1)await act(db,pick(P.meetingRewards(p).find(c=>c.key==='a'&&c.branch==='B')),slot)
 const saved=await db.read()
 assert.equal(path(saved,slot).phase,['free7','meetingDone','meeting'][i])
 console.log(slot,state(saved,slot).run,path(saved,slot).phase)
}
save('three6',await db.read())
