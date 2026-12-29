import {sum,over} from './k15-rules.mjs'
import assert from 'node:assert/strict'
// Work with the visible state only. The draw action itself is handled by the real deck.
function branch(s){
 return {...s,life:s.life.slice(),sh:s.sh.slice(),fire:s.fire.slice(),
  recover:s.recover.slice(),discard:[],hand:s.hand.slice(),pile:[]}
}
export function policy(a,s,kind){
 const first=kind==='first',rush=kind==='rush',greedy=kind==='greedy'
 if(first){
  for(const i of a.indices(s))if(a.available(s,i))return [['!'+i,0]]
  const k=s.hand.find(id=>a.cost(id)<=s.e)
  if(!k)return []
  const targets=a.intent(s).target
  const aim=targets.length===1?targets[0]:a.indices(s).sort((i,j)=>s.life[i]-s.life[j])[0]
  return [[k,aim]]
 }
 const draw=s.hand.includes('r')&&a.active('r')==='r'&&s.e>=a.cost('r')
 if(kind==='early'&&draw)return [['r',0]]
 let best=-Infinity,seq=[]
 const h=sum(s.life),alive=a.indices(s),steps=[]
 function visit(x){
  const y=branch(x)
  a.resolve(y)
  const lost=h-sum(y.life),fallen=alive.filter(i=>!y.life[i]).length
  const rank=(y.boss?0:1000)+s.boss-y.boss+s.ward-y.ward+3*(y.burn-s.burn)
   +(rush?0:-0.85*lost-18*fallen+0.5*sum(y.recover)+(y.weak?1:0)+(y.crystal?0.65:0))+0.4*y.charge+0.001*x.e
  if(rank>best){best=rank;seq=steps.slice()}
  if(!x.e||!x.boss||(greedy&&steps.length))return
  function go(k,aim){
   const z=branch(x);a.cast(z,k,aim);steps.push([k,aim]);visit(z);steps.pop()
  }
  for(const k of x.hand){
   const c=a.active(k)
   if(a.cost(k)>x.e||c==='r'||(rush&&!'aduhpxBC'.includes(c)))continue
   if(a.targeted(k))for(const i of alive)go(k,i)
   else go(k,0)
  }
  for(const i of alive)if((!rush||[1,2].includes(a.slots[i]))&&a.available(x,i))go('!'+i,0)
 }
 visit(s)
 if(draw&&kind!=='never'&&best<500&&(!greedy||!seq.length)&&seq.reduce((v,[k])=>v+(k[0]==='!'?2:a.cost(k)),0)+a.cost('r')<=s.e)return [['r',0]]
 return seq
}
export function fight(a,b,seed,kind,hp){
 const s=a.begin(b,seed,hp)
 let wasted=0,unspent=0,draws=0,pulled=0,hits=0,exposed=0,ot=0,emptied=0,gate=0,stopped=0,charged=0
 while(!over(s)){
  assert(s.turn<=40)
  const intent=a.intent(s),hand=s.hand.map(a.active)
  if(intent.force>0){
   hits++
   if(!hand.some(k=>'vgwltAE'.includes(k)))exposed++
  }
  while(s.e&&!over(s)){
   let seq=policy(a,s,kind)
   if(!seq.length)break
   for(const [k,i] of seq){
    const pre=s.hand.length
    if(a.available(s,0)||a.available(s,1)||a.available(s,2))charged||=s.turn
    a.cast(s,k,i)
    if(a.active(k)==='r'){draws++;pulled+=s.hand.length-pre+1;wasted+=Math.max(0,(a.up(k)?3:2)-(s.hand.length-pre+1))}
    if(over(s))break
   }
   if(!['first','greedy'].includes(kind)&&a.active(seq[0][0])!=='r')break
  }
  if(!over(s)){
   const turn=s.t,energy=s.e,old=s.before,res=a.end(s)
   unspent+=energy
   if(b&&turn===1&&res.force>0){ot++;emptied+=Number(energy===0)}
   if(res.fortify){gate++;stopped+=Number(old-s.boss>=18)}
  }
 }
 return {win:!s.boss,turn:s.turn,hp:sum(s.life),life:s.life,all:s.life.every(Boolean),wasted,unspent,draws,pulled,hits,exposed,ot,emptied,gate,stopped,charged}
}
