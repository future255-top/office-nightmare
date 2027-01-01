// Offline K1.5 experiments. The original slot ID stays in the deck after a swap.
// Only this module maps the slot to an active spell, its cost and its target.
import assert from 'node:assert/strict'
import {makeArena} from './k14-arena.mjs'
export const parties=[[0,1,2],[3,1,2],[0,3,2],[0,1,3]]
export const tradable=k=>k!=='d'&&k!=='x'
export const sum=xs=>xs.reduce((a,b)=>a+b,0)
export const over=s=>!s.boss||!sum(s.life)
// Lock the phase at announcement. Damage during this turn cannot change it.
export const keeperBoost=3
export function keeperAnnouncement(startHP,move,{hp,pressure,sweep}){
 const late=startHP<=Math.floor(hp/2)
 return {late,base:[pressure,9,sweep][move]+(late?keeperBoost:0)}
}
export function training({team=0,prize='',cap=6,passive=true,limit="team",boost=1,handSize=5,area=0,drawCost=1,keeper=null,matrixPower=9,guardPower=11,rememberRedirect=false,sparkPower=2,regenPower=4,scale}={}){
 // Optional K1.6.1 Keeper profile. Omitted in the earlier studies.
 const {hp=112,pressure=15,sweep=9+area,move='normal',delta=0}=keeper||{}
 assert([hp,pressure,sweep,delta].every(Number.isInteger)&&hp>0&&pressure>0&&sweep>0&&delta>=0)
 assert(['normal','meeting','signature'].includes(move)&&!(move==='meeting'&&sweep<=delta))
 const slots=parties[team]
 assert([7,8,9,10].includes(matrixPower))
 assert([11,12,13].includes(guardPower))
 assert([2,3,4].includes(sparkPower))
 assert([4,5,6].includes(regenPower))
 assert([1,2].includes(drawCost))
 assert([4,5,6].includes(handSize)&&[0,1,2].includes(area))
 assert(slots&&Number.isInteger(cap)&&cap>=0)
 assert(prize[0]!=='*'||tradable(prize[1]))
 const up=k=>prize==='+'+k
 const base=makeArena({slots,spread:true,elixir:{heal:up('l')?9:7,overflow:true,group:up('t')?4:3,damage:up('x')?10:8,shield:0,hot:8,price:2}})
 const {deck,owner,life}=base
 assert(!prize||(/^[+*].$/.test(prize)&&deck.includes(prize[1])))
 const slot=h=>slots.indexOf(h)
 const alive=(s,h)=>s.life[slot(h)]>0
 const active=k=>prize==='*'+k?'ABCE'[slots[owner(k)]]:k
 const cost=k=>({A:1,B:3,C:1,E:1,r:drawCost})[active(k)]||base.cost(k)
 const targeted=k=>['v','l','E'].includes(active(k))
 const ulti=k=>k.startsWith('!')
 const eligible=(s,i)=>limit==='free'||(limit==='team'?!s.fired:!(s.fired&(1<<i)))
 const available=(s,i)=>eligible(s,i)&&cap>0&&!over(s)&&s.life[i]>0&&!s.used&&s.charge===cap&&s.e>=2
 const indices=s=>[0,1,2].filter(i=>s.life[i]>0)
 const hit=(s,n)=>{const blocked=Math.min(s.ward,n);s.ward-=blocked;s.boss=Math.max(0,s.boss-n+blocked)}
 const addFire=(s,n)=>{s.fire.push(...n);s.fire.length=Math.min(4,s.fire.length);s.burn=s.fire.length}
 function flame(s,count=1){
  const doses=s.fire.splice(0,count)
  let n=sum(doses)
  if(n&&passive&&alive(s,2)&&!s.ignited){s.ignited=true;n+=boost}
  s.boss=Math.max(0,s.boss-n)
  s.burn=s.fire.length
 }
 function announce(s){
  const recharge=s.recover.slice(),a=slot(0)
  s.gains=[0,0,0]
  for(const i of indices(s)){
   s.gains[i]=Math.min(life[i]-s.life[i],recharge[i])
   s.life[i]+=s.gains[i]
  }
  s.recover=[0,0,0];s.mended=-1
  base.announce(s,handSize)
  if(s.b){
   Object.assign(s,keeperAnnouncement(s.before,s.t,{hp,pressure,sweep}))
   s.attended=0
   s.signer=indices(s).sort((i,j)=>s.life[j]-s.life[i])[0]
  }
  scale?.tactics?.announce(s,life)
  s.startLife=sum(s.life)
  if(s.crystal&&alive(s,0))s.sh[a]+=boost
  s.remembered=s.crystal&&alive(s,0);s.crystal=false
  s.used=false;s.marks=0;s.guard=false;s.reflect=false;s.ignited=false
  s.plus=false;s.interrupted=null
 }
 function begin(b,seed,entry=life){
  assert(b===1||(!team&&!prize&&b===0))
  assert(entry.length===3&&entry.every((v,i)=>Number.isInteger(v)&&v>0&&v<=life[i]))
  const s=base.begin(b,seed)
  if(b)s.boss=hp
  if(scale)s.boss=scale.health(s.boss)
  s.life=entry.slice()
  Object.assign(s,{charge:0,fired:0,crystal:false,recover:[0,0,0],fire:[]})
  announce(s);return s
 }
 function allies(s){return [0,1,2].filter(i=>slots[i]!==1&&(s.marks&(1<<i))).length}
 function cast(s,k,aim=0){
  assert(!over(s))
  const old=s.life.slice()
  if(ulti(k)){
   const i=Number(k.slice(1));assert(Number.isInteger(i)&&i>=0&&i<3&&available(s,i))
   s.fired|=1<<i;s.used=true;s.charge=0;s.e-=2
   switch(slots[i]){
    case 0: for(const j of indices(s))s.sh[j]+=8
      s.reflect=true;break
    case 1: hit(s,14+4*allies(s));break
    case 2: hit(s,12);addFire(s,[4,4]);break
    case 3: for(const j of indices(s)){
     const hp=Math.min(8,life[j]-s.life[j]);s.life[j]+=hp;s.sh[j]+=Math.min(5,8-hp)
    }break
   }
  }else{
   const i=s.hand.indexOf(k),j=owner(k),c=active(k),price=cost(k)
   assert(i>=0&&s.e>=price&&s.life[j]>0)
   if(targeted(k))assert(s.life[aim]>0)
   s.hand.splice(i,1)
   s.marks|=1<<j;if(indices(s).some(i=>eligible(s,i)))s.charge=Math.min(cap,s.charge+price)
   s.e-=price
   switch(c){
    case 'A':s.sh[j]+=guardPower;s.guard=true;break
    case 'B':hit(s,matrixPower);hit(s,matrixPower);break
    case 'C':hit(s,sparkPower);addFire(s,[4]);break
    case 'E':s.life[aim]=Math.min(life[aim],s.life[aim]+regenPower);s.recover[aim]+=regenPower;break
    case 'r':base.draw(s,up(k)?3:2);break
    case 'h':addFire(s,up(k)?[5,5]:[4,4]);break
    case 'u':hit(s,up(k)?12:10);flame(s,s.burn);break
    default:
     s.e+=price;base.effect(s,c,aim)
     if(up(k)){
      if(c==='g')for(const z of indices(s))s.sh[z]++
      if(c==='v')s.sh[aim]+=2
      if(['a','d','p'].includes(c))hit(s,2)
     }
   }
   if(passive&&slots[j]===1&&s.e===0){hit(s,boost);s.plus=true}
   s.discard.push(k)
  }
  if(s.b&&s.t===2){
   const caster=ulti(k)?Number(k.slice(1)):owner(k)
   s.attended|=1<<caster
   s.signer=caster
  }
  if(passive&&alive(s,3)&&s.mended===-1){
   const i=old.findIndex((v,i)=>s.life[i]>v)
   if(i>=0){s.mended=i;s.recover[i]+=boost}
  }
 }
 function intent(s){
  const {target,force}=base.intent(s)
  const fortify=!s.b&&s.t===2
  const targets=s.guard&&target.length===1?[slot(0)]:target
  const n=fortify?0:Math.max(0,force-(s.weak&&up('w')?1:0))
  const special=s.b&&s.t===2?move:'normal'
  const forces=[0,0,0]
  for(const i of targets){
   const adjustment=special==='meeting'&&(s.attended&(1<<i))?-delta:
    special==='signature'&&s.signer===i?delta:0
   forces[i]=Math.max(0,n+adjustment)
  }
  if(scale?.tactics)return scale.tactics.intent(s,{target:targets,force:n,forces,fortify,special},s.weak?(up('w')?4:3):0)
  if(scale)return {target:targets,force:scale.strike(n),forces:forces.map(scale.strike),fortify,special}
  return {target:targets,force:n,forces,fortify,special}
 }
 function resolve(s){
  let tick=0,echo=0,reflected=0
  if(s.boss&&s.burn){const old=s.boss;flame(s);tick=old-s.boss}
  const {target,force,fortify,forces,special}=intent(s)
  if(!s.boss)return {tick,echo,reflected,force:0,target:[],fortify:false}
  // K2.2 follows the actual recipient of Pressure, keeping archived studies reproducible.
  if(rememberRedirect&&s.b&&s.t===0)s.prev=target[0]
  if(fortify){
   s.interrupted=s.before-s.boss>=18
   if(!s.interrupted)s.ward=Math.max(11,s.ward)
  }else{
   s.weak=false
   let absorbed=0,blocks=0
   for(const i of target){
    const incoming=forces[i]
    const block=Math.min(incoming,s.sh[i])
    absorbed+=block
    if(incoming>0&&block===incoming)blocks++
    s.life[i]=Math.max(0,s.life[i]-incoming+block)
   }
   if(blocks&&passive&&alive(s,0))s.crystal=true
   if(s.echo)echo=4*blocks
   if(s.reflect)reflected=Math.min(8,Math.floor(absorbed/2))
   hit(s,echo+reflected)
   scale?.tactics?.settle(s,blocks)
   if(s.combos)scale?.response?.(s,{blocks,forces,target,life,slots})
  }
  return {tick,echo,reflected,target,force,fortify,forces,special}
 }
 function end(s){
  assert(!over(s))
  const res=resolve(s)
  const keep=id=>s.life[owner(id)]>0
  s.pile=s.pile.filter(keep);s.discard=s.discard.concat(s.hand).filter(keep);s.hand=[]
  if(!over(s))announce(s)
  return res
 }
 return {slots,deck,owner,life,active,cost,targeted,up,cap,prize,begin,cast,resolve,end,intent,available,eligible,allies,indices}
}
