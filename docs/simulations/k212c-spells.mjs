// K2.12c · isolated variants for the existing K2.11 planner. No imports from the client.
import assert from 'node:assert/strict'
import {setup,byKey} from './k212-audit.mjs'
import {over,sum} from './k15-rules.mjs'

// A variant is evaluated at the real slot. Reward II is a lab fixture only.
export const options={
 d:['shield','cover'],B:['second','echo'],x:['serum','dose'],
 t:['triage','split'],C:['fan','match']
}
export const selection={d:'shield',B:'replay',x:'tonic',t:'split',C:'wave'}
export const light={...selection,d:'bash',x:'balance',t:'share'}
export const alternative={...light,C:'flare'}
const costs={flare:1,bash:1,balance:2,share:2,replay:2,tonic:2,wave:1,shield:1,cover:1,second:1,echo:2,serum:2,dose:2,triage:2,split:2,fan:1,match:1}
const hit=(s,n)=>{
 const stopped=Math.min(s.ward,n)
 s.ward-=stopped;s.boss=Math.max(0,s.boss-n+stopped)
}
function ignite(s,n){
 if(s.fire.length<4)s.fire.push(n)
 s.burn=s.fire.length
}
// The optional K2.12d probes leave all K2.12c defaults unchanged.
export function game(team,state,prize,ii,choices={},{echoCap=6,emberReaction,aimCover=false,serumShift=0,emberHeat=4,bashBonus=4,scale}={}){
 assert([4,5,6].includes(echoCap)&&[0,1].includes(serumShift)&&[3,4].includes(emberHeat)&&[3,4].includes(bashBonus))
 const ctx=setup(team,state,prize,ii,scale)
 const a=ctx.a,cast=a.cast,cost=a.cost,targeted=a.targeted
 for(const [key,name] of Object.entries(choices))assert(options[key].includes(name)||selection[key]===name||light[key]===name||alternative[key]===name)
 const variant=k=>choices[a.active(k)]
 const upgraded=k=>a.up(k)||(!byKey.get(a.active(k)).starter&&ii)
 a.cost=k=>costs[variant(k)]??cost(k)
 a.targeted=k=>(aimCover&&a.active(k)==='C')||['cover','split','share'].includes(variant(k))||targeted(k)
 const memory=Object.values(choices).some(v=>v==='echo'||v==='second'||v==='replay')
 const heal=(s,i,n)=>{s.life[i]=Math.min(a.life[i],s.life[i]+n)}
 function reset(s){
  if(s.watchTurn!==s.turn){s.watchTurn=s.turn;s.ordinary=0;s.direct=0;s.atLoan=0}
 }
 function remember(s,k,amount,isUlt){
  if(!memory)return
  if(!isUlt)s.ordinary++
  s.direct=isUlt?0:amount;s.atLoan=s.loan
 }
 // No burn, shield reaction, passive, reflection, healing or ultimate in the echo.
 function printed(s,k){
  const c=a.active(k),card=byKey.get(c)
  if(!'adpuxC'.includes(c))return 0
  return (upgraded(k)?card.upgraded:card.value)+(c==='x'&&s.burn?8:0)
 }
 a.cast=function(s,k,aim=0){
  const name=variant(k),ult=k.startsWith('!')
  if(memory)reset(s)
  if(!name){
   const amount=memory&&!ult?printed(s,k):0
   cast(s,k,aim);remember(s,k,amount,ult);return
  }
  const i=s.hand.indexOf(k),j=a.owner(k),price=a.cost(k),c=a.active(k),up=Number(upgraded(k))
  assert(!over(s)&&i>=0&&s.e>=price&&s.life[j]>0&&!ult)
  if(a.targeted(k))assert(s.life[aim]>0)
  const hp=s.life.slice()
  s.hand.splice(i,1);s.marks|=1<<j
  if(!s.fired)s.charge=Math.min(a.cap,s.charge+price)
  s.e-=price
  let amount=0,bonus=false
  switch(name){
   case 'bash':
    bonus=s.sh[j]>0;amount=4+2*up+(bonus?bashBonus:0);break
   case 'shield':
    bonus=s.sh[j]>0;amount=5+2*up+(bonus?3:0);break
   case 'cover':
    amount=5+2*up;s.sh[aim]+=2;bonus=aim!==j;break
   case 'second':
    // Požičaný čas uses its own K2.11 cast path and still counts as a card.
    bonus=s.ordinary+Number(s.loan>0)===1;amount=4+2*up+(bonus?5:0);break
   case 'replay':
   case 'echo':{
    const previous=s.atLoan===s.loan?s.direct:0
    bonus=previous>0
    amount=2*up+(name==='echo'?6+Math.min(8,previous):8+Math.min(echoCap,previous));break
   }
   case 'balance':
   case 'tonic':
   case 'serum':{
    bonus=!!s.burn
    amount=(name==='balance'?7:8)+2*up+(bonus?8:0)
    if(name==='balance')amount+=bonus?serumShift:-serumShift
    if(!bonus){
     const patient=a.indices(s).filter(id=>s.life[id]<a.life[id]).sort((l,r)=>s.life[l]-s.life[r])[0]
     if(patient!==undefined)heal(s,patient,name==='balance'?2:name==='tonic'?3:4)
    }
    break
   }
   case 'dose':{
    const restored=Math.max(0,sum(s.life)-s.startLife)
    bonus=restored>0;amount=8+2*up+Math.min(7,restored);break
   }
   case 'triage':
    for(const id of a.indices(s)){
     const critical=2*s.life[id]<=a.life[id]
     bonus||=critical;heal(s,id,3+up+(critical?2:0))
    }break
   case 'share':
   case 'split':
    for(const id of a.indices(s))heal(s,id,2+up+(aim===id?(name==='share'?3:4):0))
    bonus=hp[aim]+2+up<a.life[aim];break
   case 'flare':
    bonus=a.intent(s).target.length>1
    if(bonus)amount=8+2*up
    else ignite(s,4+up)
    break
   case 'wave':
    // Read the same target projection as the HUD after paying the cost.
    // Later cards cannot retroactively add another dose.
    if(emberReaction){
     ignite(s,emberHeat+up)
     bonus=emberReaction(a,s,j,aim)
     break
    }
    bonus=a.intent(s).target.length>1&&s.burn<3
    ignite(s,4+up);if(bonus)ignite(s,4+up);break
   case 'fan':
    bonus=s.burn>0&&s.burn<3;ignite(s,4+up);if(bonus)ignite(s,4+up);break
   case 'match':
    bonus=s.burn>0
    if(bonus)amount=6+up
    else ignite(s,5+up)
    break
   default:throw Error(name)
  }
  if(amount)hit(s,amount)
  if(a.slots[j]===1&&s.e===0){hit(s,1);s.plus=true}
  s.discard.push(k)
  if(s.b&&s.t===2){s.attended|=1<<j;s.signer=j}
  const elixir=a.slots.indexOf(3)
  if(elixir!==-1&&s.life[elixir]>0&&s.mended===-1){
   const patient=hp.findIndex((v,id)=>s.life[id]>v)
   if(patient>=0){s.mended=patient;s.recover[patient]++}
  }
  remember(s,k,amount,false)
  s.feature=bonus;s.featureKey=c
 }
 return ctx
}
