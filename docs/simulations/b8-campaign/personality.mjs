// B9.1d: choose from public boss state once, then price the same intent
// for each candidate player action and the committed B4 strike.
import {cards} from '../b2-cards.mjs'
import {allRecipes} from './synergy.mjs'
const owner=new Map(cards.map(x=>[x.key,x.heroId]))
const pairs=allRecipes.filter(x=>x.keys.length===2)
const ordinary=k=>owner.has(k)
const living=h=>h.team.flatMap((t,i)=>t.hp?[i]:[])
const missing=t=>t.max-t.hp
const healthiest=h=>living(h).sort((a,b)=>h.team[b].hp-h.team[a].hp)
const role=(h,k)=>h.team.findIndex(t=>t.id===owner.get(k))
function roll(seed,t){
 let v=Math.imul(seed^Math.imul(t,0x9e3779b1),0x45d9f3b)
 v=Math.imul(v^(v>>>16),0x45d9f3b)
 return ((v^(v>>>16))>>>0)/4294967296
}
export function aidFor(kind,attempt,team,hp,maxHp){
 if(!attempt)return 'none'
 if(kind!=='D')return kind??'none'
 const useful=team.reduce((v,id)=>v+Math.min(4,maxHp[id]-hp[id].hp),0)
 if(useful>=8&&attempt%2)return 'hp'
 return attempt===2||attempt===5?'card':'energy'
}
export function prepareAid(s,aid,deck){
 const h=s.heroes
 if(aid==='energy')h.energy++
 if(aid!=='card')return
 // Precommit by equipped card, independent of the shuffled hand.
 const value=x=>Number(['shieldAll','shield','shieldHeal'].includes(x.effect))
 const chosen=deck.slice().sort((a,b)=>value(b)-value(a))[0].key
 if(!h.hand.includes(chosen)){
  const i=h.pile.indexOf(chosen)
  if(i<0)throw Error('Missing equipped card '+chosen)
  h.pile[i]=h.hand.pop();h.hand.push(chosen)
  if(s.opening.openingHand){
   const field='id' in s.opening.openingHand[0]?'id':'key'
   s.opening.openingHand=h.hand.map(k=>({[field]:k,owner:role(h,k)}))
  }
 }
 return chosen
}
export function personality(stage,seed,light=false,live=false){
 let a=null,last=null,mirror=null
 const history=[],resolved=[]
 function begin(s,p,repeat){
  const h=s.heroes,t=h.turn,L=healthiest(h),two=L.length>=2
  const late=p.phase===2,r=roll(seed,t),u=roll(seed+19,t)
  const o=s.opening,slot=(t-1)%3
  const base=stage>=8&&stage!==9&&stage<=13?(p.spread?'area':'one'):p.name
  let id='',targets=L.slice(0,2),sample=null,crystal=null
  const pick=(pool,chance)=>{
   // Sensitivity study only. Retain the cadence of guaranteed special moves.
   if(light&&chance<1&&[2,4,5,8,11,12,13,14].includes(stage))chance*=.35
   const eligible=pool.filter(x=>x&&x!==last)
   if(eligible.length&&(r<chance||last===base))id=eligible[Math.floor(u*eligible.length)]
  }
  switch(stage){
   case 1:if(!slot&&t>1)pick(['1a'],.55);break
   case 2:if(late&&slot===1&&two){pick(['2a'],.8);targets=L.filter(i=>i!==o.prev)}break
   case 3:if(slot===2&&two)pick(['3a'],.55);break
   case 4:
    crystal=['filter','dax'].find(k=>o.crystals[k]>0)
    if(crystal&&slot===0)pick(['4a'],Object.values(o.crystals).filter(Boolean).length===1?.9:.65)
    break
   case 5:if(!slot&&two)pick(['5a'],.55);break
   case 6:if(t%5===0&&late)pick(['6a'],.8);break
   case 7:
    if(two&&p.name==='Povinná účasť')pick(['7a'],.65)
    if(two&&late&&p.name==='Zamietnutá námietka')pick(['7b'],.75)
    break
   case 8:
    if(late&&slot===2&&p.protocol!=='attack')pick(['8c'],1)
    else pick(['8a',two&&p.protocol==='shield'&&'8b',two&&p.protocol==='shield'&&'8b'],.53)
    break
   case 9:
    if(slot===1&&two)pick(['9a'],.65)
    if(!slot&&late)pick(['9b'],.65)
    break
   case 10:
    if(!s.rest&&s.seal&&slot===2&&late)pick(['10c'],1)
    else if(!s.rest)pick([s.seal&&'10a','10b',s.seal&&'10a'],.55)
    break
   case 11:{
    const k=s.kpi
    if(!k.pending){
     if(k.kind==='loss')pick(['11a'],k.left===1?.85:.45)
     if(k.kind==='survive')pick(['11b'],.48)
     if(k.kind==='all'&&L.some(i=>!(k.hits&(1<<i))))pick(['11c'],.85)
     if(k.kind==='mark'&&late&&k.left===1&&h.team[k.mark]?.hp)pick(['11d'],1)
    }
    break
   }
   case 12:{
    const q=s.scan
    if(q.left===1&&!q.broken){
     targets=q.targets.map(x=>h.team.findIndex(y=>y.id===x&&y.hp)).filter(i=>i>=0)
     sample=q.copies[h.team[targets[0]]?.id]
     const copy={attack:'12a',shield:'12b',heal:'12c'}[sample?.[0]]
     if(targets.length===2&&late&&t%3===0)pick(['12d'],1)
     else if(copy)pick([copy],.85)
    }
    break
   }
   case 13:
    if(late&&slot===2&&(s.locks.length||s.keys===3))pick(['13d'],1)
    else pick([s.locks.length&&'13a',two&&'13b',late&&s.locks.length&&!h.ward&&'13c'],.62)
    break
   case 14:
    if(slot===1&&mirror){
     pick(['14a',two&&'14b',mirror.copies===2&&'14c'],.76)
     if(id)o.learned=[]
    }
    break
   case 15:
    if(p.name==='Chyba modelu'||p.pending)break
    if(repeat&&late)pick(['15d'],1)
    else if(p.fortify&&late)pick(['15c'],.8)
    else if(two&&p.name==='Ľudská chyba'&&slot!==0)pick(['15a'],.8)
    else if(two&&p.name==='Prepočet rizika')pick(slot===0?['15b']:['15b','15a'],.58)
    break
  }
  if(!id&&base===last&&stage>=8&&stage!==9&&stage<=13)id=base==='one'?'area':'one'
  if(!targets.length)targets=L
  a={id,base,t,targets,sample,crystal,openingHP:h.boss,oldWard:h.ward,mirror,
    locks:s.locks?.length,prevMinions:o.minions?.filter(Boolean).length,broken:s.broken,
    crystalHP:o.crystals?.[crystal],miss:false}
  const wall={'11b':8,'12b':10,'13c':8,'15c':14}[id]
  if(wall){a.wall=wall;o.ward=h.ward=Math.max(wall,h.ward)}
  if(id==='9a')o.crossCheck=true
  if(stage===12&&id.startsWith('12'))s.replaceCopy=true
  s.sequence=[];s.usedKeys=false
  history.push(id||base);last=id||base
 }
 function track(s,move,n){
  const k=move[0]
  if(k==='end')return
  n.sequence=ordinary(k)?s.sequence.concat(k):s.sequence
  n.usedKeys=s.usedKeys||k==='keys'
  if(a.id==='13c'&&n.locks?.length<a.locks&&n.opening)n.heroes.ward=n.opening.ward=0
 }
 function price(s,p){
  if(!a?.id||!p)return p
  const h=s.heroes,o=s.opening,L=living(h),seq=s.sequence??[]
  const actors=seq.map(k=>role(h,k)),[i,j]=a.targets
  const cast=x=>actors.includes(x),duo=(x,y)=>pairs.some(({keys:[k,l]})=>{
   const pos=seq.indexOf(k)
   if(pos<0||seq.indexOf(l)<=pos)return false
   return x==null||[role(h,k),role(h,l)].sort().join()===[x,y].sort().join()
  })
  let to=[i],v=0,rebound=0,extra={}
  const all=n=>{to=L;v=n},both=n=>{to=[i,j];v=n}
  switch(a.id){
   case 'one':v=15+(p.phase===2?2:0);break
   case 'area':all(7+(p.phase===2?2:0));break
   case '1a':v=13;break
   case '2a':v=actors.length>=3?6:12;break
   case '3a':to=[L.slice().sort((x,y)=>h.team[y].hp+h.team[y].shield-h.team[x].hp-h.team[x].shield)[0]];v=16;break
   case '4a':v=!o.crystals[a.crystal]?0:o.crystals[a.crystal]<a.crystalHP?8:18;break
   case '5a':both(9-2*new Set(actors).size);break
   case '6a':{
    const n=o.minions.filter(Boolean).length
    to=[o.fatal];v=16+4*n;rebound=4*(a.prevMinions-n);break
   }
   case '7a':v=cast(i)&&actors.slice(actors.indexOf(i)+1).some(x=>x!==i)?6:15;break
   case '7b':all(x=>L.some(y=>y!==x&&duo(x,y))?3:9);break
   case '8a':v=h.team[i].shield>=5?8:14;break
   case '8b':if(h.ward)both(8);else v=8;break
   case '8c':all(a.openingHP-h.boss+(h.fire[0]??0)>=12?5:10);break
   case '9a':both(9);extra={stripped:[0,0,0],findings:Math.max(0,o.findings-Number(cast(i)&&cast(j)))};break
   case '9b':v=actors.at(-1)===i?8:16;extra={findings:o.findings};break
   case '10a':v=s.broken>a.broken?5:14;break
   case '10b':all(5);break
   case '10c':rebound=s.broken>a.broken?8:0;v=18-rebound;break
   case '11a':v=s.kpi.left===1&&!s.kpi.loss?17:13;break
   case '11c':to=L.filter(x=>!(s.kpi.hits&(1<<x)));v=7;break
   case '11d':to=[s.kpi.mark];v=h.team[to[0]].hp*4>=h.team[to[0]].max*3?10:18;break
   case '12a':v=8+a.sample[1];break
   case '12c':v=10;extra={ally:duo()};break
   case '12d':both(cast(j)&&actors.slice(actors.indexOf(j)+1).includes(i)?5:11);break
   case '13a':v=s.locks.length<a.locks?7:15;break
   case '13b':both(x=>cast(x)?4:9);break
   case '13d':all(s.usedKeys||s.locks.length<a.locks?5:10);break
   case '14a':rebound=a.mirror.copies>a.mirror.missed?6:0;v=15-rebound;break
   case '14b':if(a.mirror.missed)both(8);else v=8;break
   case '14c':all(a.mirror.missed?7:0);break
   case '15a':v=actors.length&&actors[0]!==i?9:18;break
   case '15b':both(duo(i,j)?4:10);break
   case '15d':all(a.miss?5:11);break
   default:to=[]
  }
  if(s.scan?.broken&&stage===12){to=[];extra={}}
  if(a.id==='15c')extra={wardFloor:0,missing:0}
  if(to.length===1&&s.redirect!=null&&L.includes(s.redirect)&&!['2a','3a','6a','11d'].includes(a.id))to=[s.redirect]
  const weak=o.weak?(s.weakPower??3):0
  const forces=h.team.map((_,x)=>to.includes(x)?Math.max(0,(typeof v==='function'?v(x):v)-weak):0)
  return {...p,...extra,name:a.id,forces,target:to,force:Math.max(...forces),spread:to.length>1,fortify:!to.length,rebound}
 }
 function change(s,p){
  const q=price(s,p)
  return live&&q?livePressure(stage,s,q,a?.id):q
 }
 function settle(s,r){
  const n=r.state,h=n.heroes,z=r.result.strike
  if(s.opening.check)mirror=s.opening.check
  if(!z)return
  resolved.push(a.id||a.base)
  if(!a.id||n.outcome!=='active')return
  const id=a.id
  let lost=z.rebound??0
  if(id==='1a'&&r.result.fullBlocks)lost+=5
  if(id==='10b'&&r.result.fullBlocks&&h.hand.length<7&&h.pile.length)h.hand.push(h.pile.shift())
  if(id==='12c'&&!s.scan.broken){
   if(z.ally){
    const t=h.team.filter(x=>x.hp).sort((x,y)=>missing(y)-missing(x))[0]
    t.hp=Math.min(t.max,t.hp+6)
   }else h.boss=Math.min(170,h.boss+6)
  }
  if(id==='14c'&&!a.mirror.missed)h.energy++
  if(a.wall){
   if(!s.heroes.ward&&id==='12b'&&!s.scan.broken)lost+=5
   if(!s.heroes.ward&&id==='15c')lost+=7
   if(id!=='13c'||h.turn%2===0)h.ward=Math.min(h.ward,a.oldWard)
  }
  h.boss=Math.max(0,h.boss-lost)
  if(!h.boss){n.outcome='win';n.opening=null;return}
  Object.assign(n.opening,{boss:h.boss,before:h.boss,ward:h.ward,life:h.team.map(t=>t.hp)})
  n.opening.openingLife=n.opening.life
  // A delayed combo may cross the door after B4 already settled the strike.
  if(stage===15&&h.boss<=96&&n.opening.finalTurn===null){
   n.opening.finalTurn=h.turn
   n.opening.record=null
  }
 }
 return {begin,track,change,settle,history,resolved,get current(){return a}}
}

// C3-live. Price both preview and resolution, before C2 pressure and shields.
export function livePressure(stage,s,p,id){
 let add=0
 if(stage===3&&!id&&!p.spread)add=-1
 if(stage===7){
  if(p.name==='Tichý súhlas'&&p.needed>0)add=5
  if(id==='7a'&&p.force>6)add=5
  if(id==='7b'&&p.forces.every(x=>x===0||x>3))add=3
  if(p.name==='Zamietnutá námietka'&&p.bonus>0)add=3
 }
 if(stage===11&&p.phase===2)add=1
 if(stage===12&&s.scan.left===1&&!s.scan.broken)add=3
 if(stage===13&&s.locks.length)add=Math.min(2,s.locks.length)
 if(!add)return p
 const adjust=x=>x>0?Math.max(0,x+add):0
 return {...p,force:adjust(p.force),forces:p.forces.map(adjust)}
}
