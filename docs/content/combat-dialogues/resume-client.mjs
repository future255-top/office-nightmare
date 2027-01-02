import {dialogueBridge} from './safe.mjs'
import {clientBridge} from './client.mjs'
// A host revision must identify the exact durable game commit, independently
// of the optional dialogue store. Missing or older receipts must stay silent.
const valid=k=>typeof k==='string'&&k.trim().length>0
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
function bound(saved,view){
 const f=saved?.run?.engine?.log?.at(-1)
 return !!f&&f.seq===view.seq&&f.turn===view.turn&&f.phase===view.phase&&
  f.outcome===view.outcome&&f.battleId===view.battleId&&equal(f.alive,view.alive)&&
  equal(saved.config.party,view.party)
}
export function checkpoint(bridge,revision,view){
 try{
  const snapshot=bridge.save()
  if(!valid(revision)||!bound(snapshot,view)||view.scene)return null
  return {version:1,revision,snapshot}
 }catch{return null}
}
function restore(factory,cfg,record,revision,view){
 try{
  if(!valid(revision)||record?.version!==1||record.revision!==revision||!bound(record.snapshot,view))return null
  const b=factory(cfg,null,record.snapshot)
  if(b.status().fault)return null
  if(view.scene)b.skip()
  return b
 }catch{return null}
}
export const resumeClient=(...args)=>restore(clientBridge,...args)
// Replay tooling already has projected packets. Never project these twice.
export const resumePackets=(...args)=>restore(dialogueBridge,...args)
