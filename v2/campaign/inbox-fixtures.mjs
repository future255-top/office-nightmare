import assert from 'node:assert/strict'
import * as p from './path.mjs'
import {contracts} from '../live/contracts.mjs'
import {action,context} from '../live/combat.mjs'
import {hydraSteps,keeperSteps} from '../live/replay.mjs'
export function memory(st){
 const slots=new Map(),fail=new Set()
 const store={slots,fail,getItem:k=>slots.get(k),setItem:(k,v)=>{
  if(fail.has(k))throw Error('storage error')
  slots.set(k,v)
 }}
 assert.ok(p.writeSave(store,st))
 return store
}
function fight(st,list){
 const start=st.phase
 for(const op of list){
  if(st.phase!==start)break
  const k=op.startsWith('v')?'v':op,aim=k==='v'?Number(op[1]??0):0
  const f=action(context(st.run),st.run.s,k,aim)
  assert.ok(f,op)
  st=p.saveTurn(st,{...st.run,s:f.after})
 }
 assert.ok(['03b','04b'].includes(st.phase))
 while(!st.phase.startsWith('prize'))st=p.next(st)
 return st
}
// Live winning lines from the same Hydra deal. All three starters survive.
const lines=[
 'v d r h w end !2 a end r h v w p end u a end r h p v w end a u',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v a end r g d h end a h end',
 'v d r h w end p !0 end v1 w u end p g r d a end u a end g d r p a end w v2 a end r g d h end w u'
]
export function through(i,first='Elixir',sub=false){
 let st=p.next(p.next(p.choose(p.next(p.startCampaign(undefined,contracts[i])),first,47)))
 st=fight(st,[...hydraSteps,'d'])
 st=p.next(p.commitReward(st,Number(sub),{kind:'II',key:i&&!sub?'v':'a'}))
 st=fight(st,sub?keeperSteps:lines[i].split(' '))
 st=p.commitReward(st,Number(sub),{kind:'II',key:'C'})
 assert.equal(st.phase,'done')
 assert.ok(p.ready(st))
 return st
}

// Confirmed lines for the first deal with this party, without a fragment.
export const starters=['aegis','chronos','ember']
export const winLines=[
 'a v0 u end g !1 end a u v0 end d h p end u a w end h d p end u a',
 'u v0 a end g !1 end u v0 a end d h p end v1 u a end a d h end v0 d p w end v2 g p w end h p w end',
 'u v0 a end g !1 end u v0 a end d h p end v1 u a end a d h end u v0 a end u a'
].map(line=>line.split(' ').map(k=>k[0]==='v'?['v',Number(k[1])]:[k]))
export function thirdWin(i,first='Elixir'){
 const done=through(i,first),db=memory(done)
 let won=p.confirmInbox(db,done,starters)
 for(const move of winLines[i])won=p.commitInbox(db,won,move)
 assert.equal(won.phase,'free3')
 return {db,won}
}
