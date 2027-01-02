import {check} from './catalog.mjs'
import {slotOK} from './campaign.mjs'
import {commit} from './profile.mjs'
import {change} from './storage.mjs'
// Explicit host confirmation. Never delete a database or clear shared profile history.
export function retireSlot(store,{slot,run,expected,confirm}){
 check(confirm===true&&slotOK(slot),'CONFIRM_SLOT')
 return change(store,expected,root=>{
   const row=root.slots[slot-1]
   check(row?.current.run===run&&!row.current.clock5&&!row.pending.length,'WRONG_RUN_OR_PENDING')
   root.profile=commit(root.profile,{type:'retire',slot,run,mode:'campaign',key:'retire/'+run}).profile
   root.slots[slot-1]=null
   return root
 })
}
