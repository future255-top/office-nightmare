// Three real campaigns from initial deals. No relabelling of saved IDs.
import {connect,options,hydra,keeper,advance,reward} from './helpers4.mjs'
import {opening4} from './opening4.mjs'
import {empty,install} from './campaign.mjs'
import {starters,deps} from './sources5.mjs'
import {memory,actions,act,pay,path} from './exercise5.mjs'
export async function three(until=3){
 const start=opening4(deps)
 let root=empty()
 for(const [i,opt] of [options(0),options(1),options(2,'Hex',3)].entries())
   root=install(root,i+1,start.create('run'+i,opt),start.codecs)
 const db=memory(root)
 for(const i of [0,1]){
   const h=connect(db,i+1,start)
   await h.fight(hydra)
   await h.until('prize1')
   await h.act(reward(1,i?'v':'a'))
   await h.act(advance)
   await h.fight(keeper[i])
   await h.until('prize2')
   await h.act(reward(2,'C'))
   await h.act({type:'inbox',team:starters,inactive:{}})
   if(i===0){await act(db,actions(0,3)[0]);continue}
   for(let stage=3;stage<=until;stage++){
     for(const a of actions(i,stage))await act(db,a,2)
     if(stage<6)await act(db,pay(path(await db.read(),2)),2)
   }
 }
 return db
}
