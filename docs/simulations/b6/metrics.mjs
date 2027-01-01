// Offline, read-only view over ordered B6 action outputs, not only impacts.
// Eligible windows are supplied by the decision layer, once per decision.
import {bossIds} from './fragments.mjs'
import {restoreLoadout} from './slots.mjs'
const check = ok => {if(!ok)throw new RangeError('Invalid B6 sample')}
const points = x => {check(Number.isSafeInteger(x)&&x>=0);return x}
const sum = shares => shares.reduce((n,x)=>n+points(x.amount),0)

export function measureBattle(setup,samples,pairs={}){
 const {selected,campaignId}=restoreLoadout(setup,setup.loadout)
 const rows=Object.fromEntries(bossIds.map(id=>[id,{
  equipped:selected.includes(id),windows:0,missed:0,used:0,turn:null,
  damage:0,ward:0,shield:0,moved:0,energy:0,drawn:0,carried:0,exchanged:0,
  penalty:null,together:[],paired:null
 }]))
 let lastTurn=1
 for(const {step,eligible=[]} of samples){
  const {state,activations}=step
  check(state.battleId===setup.battleId && state.campaignId===campaignId &&
   state.bossId===(setup.encounter?.bossId??null) &&
   state.fragments.length===selected.length && state.fragments.every((f,i)=>f.id===selected[i]))
  check(Array.isArray(eligible)&&Array.isArray(activations)&&new Set(eligible).size===eligible.length)
  check(state.turn>=lastTurn && state.turn<=lastTurn+1 && Number.isSafeInteger(state.turn))
  const used=activations.map(e=>e.id)
  for(const id of new Set([...eligible,...used])){
   check(selected.includes(id)&&!rows[id].used)
   rows[id].windows++
   if(!used.includes(id))rows[id].missed++
  }
  for(const e of activations){
   const r=rows[e.id]
   check(!r.used && (e.turn===state.turn||e.turn===lastTurn))
   r.used=1
   r.turn=e.turn
   if(e.id==='hydra'||e.id==='query')r.damage=points(e.damage)
   if(e.id==='hydra')r.ward=points(e.absorbed)
   if(e.id==='keeper')r.energy=points(e.energy)
   if(e.id==='inbox')r.exchanged=1
   if(e.id==='corporate')r.moved=points(e.amount)
   if(e.id==='hallucination')r.drawn=points(e.drawn.length)
   if(e.id==='meeting')r.carried=1
   if(e.id==='sas')r.penalty=e.effect
   if(e.shares)r.shield=points(sum(e.shares))
   else if(e.shield)r.shield=points(e.shield*(e.targets?.length??1))
  }
  for(const f of state.fragments)check(rows[f.id].turn===f.triggeredAt)
  lastTurn=state.turn
 }
 for(const id of selected){
  const r=rows[id]
  if(pairs[id]){
   const {actual,control}=pairs[id]
   check(actual.selected.length===selected.length && selected.every(k=>actual.selected.includes(k)))
   r.paired=pairImpact(id,actual,control)
  }
  if(r.used)r.together=selected.filter(other=>other!==id&&rows[other].turn===r.turn)
 }
 return rows
}

// Paired differences can be negative and are not additive between pairs.
// The caller holds deal, policy, seed, boss state and all other slots fixed.
export function pairImpact(id,withFragment,withoutFragment){
 check(bossIds.includes(id)&&typeof withFragment.pair==='string'&&withFragment.pair &&
  withFragment.pair===withoutFragment.pair)
 for(const x of [withFragment,withoutFragment]){
  check(Array.isArray(x.selected)&&new Set(x.selected).size===x.selected.length &&
   x.selected.length<=3 && x.selected.every(k=>bossIds.includes(k)))
 }
 check(withFragment.selected.includes(id)&&!withoutFragment.selected.includes(id)&&
  withFragment.selected.length===withoutFragment.selected.length+1&&
  withoutFragment.selected.every(k=>withFragment.selected.includes(k)))
 const delta=k=>points(withFragment[k])-points(withoutFragment[k])
 return {damage:delta('damage'),protection:-delta('loss')||0,healed:delta('healed'),
  energyGained:delta('energyGained'),energySaved:-delta('spent')||0}
}

