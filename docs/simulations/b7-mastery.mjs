import {cardCost} from './b3-abilities.mjs'
import {cards} from './b2-cards.mjs'
const cost=new Map(cards.map(c=>[c.key,c.cost]))
const power={u:15,g:7,w:5,h:6,C:8,l:12,t:4,E:9,'Oracle-2':6,'Hex-0':9,'Hex-2':16,'Hex-3':12,'Aurora-0':10,'Aurora-2':6,'Volt-0':12,'Volt-1':6,'Volt-2':11,'Nexus-0':11,'Nexus-1':7,'Nexus-3':10,'Nox-0':10,'Nox-1':10,'Nox-3':8}
const low=t=>2*t.hp<t.max
export function specialize(s,base,branch,i,intent,combat,cast){
 const h=s.heroes,k=base.key,id=k+':'+branch
 const c={...base,params:{...base.params},extras:[]},p=c.params
 const live=h.team.filter(t=>t.hp),self=live.find(t=>t.id===c.heroId),t=h.team[i]
 const weak=live.slice().sort((a,b)=>a.hp-b.hp)[0]
 const patient=live.filter(a=>a!==t).sort((a,b)=>(b.max-b.hp)-(a.max-a.hp))[0]
 const last=cardCost(h,k,combat)===h.energy&&h.energy>0
 const draw=()=>c.extras.push({type:'draw',amount:1})
 const give=(a,amount,type='shield')=>c.extras.push({type,target:a.id,amount})
 const heal=(a,n)=>give(a,n,'heal')
 const aims=()=>intent(s).target
 const cursed=h.turn<=h.curseUntil,prev=s.previousHero==='volt'
 const d2=s.deck.find(x=>x.key===k)?.d2
 let fired=true,late=false,input=s
 if(branch==='A'&&power[k])c.value=power[k]
 else switch(id){
 case 'a:A':if(fired=last)c.value+=3;break
 case 'a:B':case 'h:B':fired=false;break
 case 'r:A':p.debt=0;break
 case 'r:B':case 'Hex-3:B':draw();break
 case 'u:B':if(fired=h.fire.length>=(d2?1:2))c.extras.push({type:'ignite',amount:4});break
 case 'B:A':p.echoCap=8;fired=s.previousDirect>5;break
 case 'B:B':{
  const a=live.find(a=>a.id===s.previousHero)
  if(fired=!!a&&s.previousDirect>=3)give(a,5)
  break
 }
 case 'v:A':case 'v:B':case 'E:B':late=true;break
 case 'p:A':p.perBlock=6;late=true;break
 case 'd:A':p.shieldBonus=7;fired=self.shield>0;break
 case 'd:B':give(self,4);break
 case 'g:B':give(weak,5);break
 case 'A:A':if(fired=aims().length===1)c.value=17;break
 case 'A:B':if(fired=aims().length>1)live.filter(a=>a!==self).forEach(a=>give(a,4));break
 case 'w:B':if(fired=h.fire.length>0)c.extras.push({type:'hit',amount:5});break
 case 'p:B':give(weak,4);break
 case 'C:B':if(fired=aims().length===1)give(t,5);break
 case 'l:B':if(fired=!!patient&&t.hp+c.value>t.max&&patient.hp<patient.max)heal(patient,5);break
 case 't:B':if(fired=low(t))heal(t,5);break
 case 'x:A':p.burnBonus=14;fired=h.fire.length>0;break
 case 'x:B':{
  const a=live.filter(a=>a.hp<a.max).sort((a,b)=>a.hp-b.hp)[0]
  p.heal=4
  fired=!!a
  if(a&&h.fire.length)heal(a,4)
  break
 }
 case 'Oracle-0:A':c.value=5;fired=h.pile.length>3;break
 case 'Oracle-0:B':case 'Oracle-2:B':case 'Oracle-3:B':break
 case 'Oracle-1:A':if(fired=h.round.triggered.includes('oracle'))c.value+=4;break
 case 'Oracle-1:B':fired=h.round.triggered.includes('oracle');break
 case 'Oracle-3:A':c.value=4;break
 case 'Hex-0:B':p.turns=3;break
 case 'Hex-1:A':if(fired=cursed)c.value=6;break
 case 'Hex-1:B':give(self,4);break
 case 'Hex-2:B':fired=cursed;break
 case 'Aurora-0:B':if(fired=t.hp<t.max)give(t,4);break
 case 'Aurora-1:A':p.firstBonus=7;fired=!Object.keys(h.round.played).length;break
 case 'Aurora-1:B':if(fired=last)live.forEach(a=>heal(a,2));break
 case 'Aurora-2:B':p.heal=3;break
 case 'Aurora-3:A':c.value=11;fired=live.some(low);break
 case 'Aurora-3:B':live.filter(a=>!low(a)).forEach(a=>give(a,3));fired=!!c.extras.length;break
 case 'Volt-0:B':if(fired=h.ward>0)input={...s,heroes:{...h,ward:Math.max(0,h.ward-5)}};break
 case 'Volt-1:B':break
 case 'Volt-2:B':p.counter=8;late=true;break
 case 'Volt-3:A':if(fired=prev)c.value=11;break
 case 'Volt-3:B':if(fired=prev)draw();break
 case 'Nexus-0:B':p.heal=5;break
 case 'Nexus-1:B':live.filter(low).forEach(a=>give(a,4));fired=!!c.extras.length;break
 case 'Nexus-2:A':p.perAlly=3;fired=live.some(a=>a!==self&&a.shield);break
 case 'Nexus-2:B':live.filter(a=>a.shield).forEach(a=>heal(a,2));fired=!!c.extras.length;break
 case 'Nexus-3:B':break
 case 'Nox-0:B':fired=h.ward>0;break
 case 'Nox-1:B':c.pierce=true;fired=h.ward>0;break
 case 'Nox-2:A':p.singleBonus=8;fired=aims().length===1&&aims()[0]===i;break
 case 'Nox-2:B':if(fired=aims().length>1)live.filter(a=>a!==t).forEach(a=>give(a,3));break
 case 'Nox-3:B':if(fired=last)give(self,6);break
 default:throw Error(id)
 }
 const n=cast(input,c),a=n.heroes
 if(id==='E:A')n.regen.amount=base.value
 if(id==='Hex-2:B'&&fired)a.curseUntil++
 if(id==='Nox-0:B')a.ward=Math.max(0,a.ward-5)
 if(id==='Volt-1:B'&&(fired=h.ward>0&&!a.ward))for(const x of a.team)if(x.hp)x.shield+=3
 if(id==='Nexus-3:B'){
  fired=false
  for(const x of a.team)if([t.id,patient?.id].includes(x.id)&&x.hp===x.max){x.shield+=4;fired=true}
 }
 if(id==='Oracle-0:B'){
  fired=h.pile.length>=3&&a.pile.length>=2
  if(fired&&cost.get(a.pile[1])>cost.get(a.pile[0]))a.pile.unshift(a.pile.splice(1,1)[0])
 }
 if(id==='Oracle-1:B'&&fired){
  n.opening={...n.opening,weak:true}
  n.weakPower=Math.max(s.weakPower??0,2)
 }
 if(id==='Oracle-2:B'){
  const picked=a.hand.find(x=>!h.hand.includes(x))
  if(fired=!!picked)a.round.discount=picked
 }
 if(id==='Oracle-3:B'){
  const j=a.pile.indexOf(i)
  if(fired=j>=0)a.pile.unshift(a.pile.splice(j,1)[0])
 }
 if(c.extras.some(x=>x.type==='draw'))fired=a.hand.length>=h.hand.length
 if(id==='Oracle-3:A')fired=a.hand.length>=h.hand.length+2
 if(late)(a.round.late??=[]).push([id,i])
 a.round.master={id,fired:fired&&!late}
 return n
}
const otherAttacks=new Set(cards.filter(c=>c.heroId!=='ember'&&c.target==='boss'&&c.effect!=='weaken').map(c=>c.key))
export function record(trace,s,k,previous=null){
 const m=s.heroes.round.master
 if(!trace||!m||m.id!==k+':'+s.deck.find(x=>x.key===k)?.branch)return
 trace.play.push(m.id)
 const slot=s.deck.find(x=>x.key===k)
 if(slot.d2&&(m.id==='a:B'||m.id==='h:B')){
  const owner=m.id==='a:B'?'chronos':'ember'
  const eligible=slot.d3&&k==='h'?otherAttacks.has(previous):Object.keys(s.heroes.round.played).some(id=>id!==owner)
  if(eligible)pair(s.heroes,s.deck,[k],trace)
 }
 if(m.fired)trace.fire.push(m.id)
}
export function pair(h,deck,keys,trace){
 for(const k of ['a','h']){
  if(!keys.includes(k)||!deck?.some(x=>x.key===k&&x.branch==='B'))continue
  if(k==='a'){
   if(h.round.resonance)continue
   h.round.resonance=true;h.energy++
  }else if(!h.round.chainFire&&h.fire.length<4){h.round.chainFire=true;h.fire.push(5)}
  else continue
  trace?.fire.push(k+':B')
 }
}
export function settle(h,a,result,trace){
 for(const [id,i] of h.round.late??[]){
  const full=result.blocked[i]>0&&!result.loss[i],target=a.team[i]
  if(id==='p:A'){if(!result.fullBlocks)continue}
  else if(id==='Volt-2:B'){if(!full)continue}
  else if(id==='v:A'){
   if(!full)continue
   const saved=Math.min(4,a.ward)
   a.ward-=saved;a.boss=Math.max(0,a.boss-4+saved)
  }else{
   if(!target.hp||!a.boss||a.turn===h.turn)continue
   const amount=id==='E:B'?5:Math.min(4,h.team[i].shield-result.blocked[i]-(result.stripped?.[i]??0))
   if(amount<=0)continue
   target.shield+=amount
  }
  trace?.fire.push(id)
 }
}
