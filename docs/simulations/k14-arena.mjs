// Offline training simulations only. No game state, storage or network.
import assert from 'node:assert/strict'

export function makeArena({
 slots=[0,1,2], power={a:8,d:6,p:3,u:10,h:4,reflect:4},
 spread=false, elixir={heal:7,overflow:true,group:3,damage:8,shield:0,hot:8,price:2}
}={}){
assert(slots.length===3&&new Set(slots).size===3&&slots.every(i=>[0,1,2,3].includes(i)))
const deck=slots.map(i=>['vgd','aru','whp','ltx'][i]).join('').split('')
const life=slots.map(i=>[48,32,28,34][i]),total=a=>a.reduce((x,y)=>x+y,0)
const cost=c=>c==='x'?elixir.price:'ghut'.includes(c)?2:1,owner=c=>Math.floor(deck.indexOf(c)/3)
const targeted=c=>c==='v'||c==='l'||(c==='x'&&elixir.shield>0)
const max0=n=>Math.max(0,n)
function action(b,t,hp,previous=-1){
 const alive=hp.map((v,i)=>[v,i]).filter(([v])=>v>0).sort((a,z)=>z[0]-a[0]||a[1]-z[1])
 if(!alive.length)return []
 if(!b&&t===2)return []
 if((b&&t===2)||(!b&&t===1))return alive.map(x=>x[1]).sort((a,z)=>a-z)
 if(b&&t===1&&alive.length>1)return [alive.find(a=>a[1]!==previous)[1]]
 return [alive[0][1]]
}
function draw(s,count){
 while(count--&&s.hand.length<7){
  if(!s.pile.length){
   s.pile=s.discard;s.discard=[]
   if(!s.pile.length)break
   for(let i=s.pile.length-1;i>0;i--){
    s.rng=(Math.imul(s.rng,1664525)+1013904223)>>>0
    const j=Math.floor((i+1)*s.rng/4294967296)
    ;[s.pile[i],s.pile[j]]=[s.pile[j],s.pile[i]]
   }
  }
  s.hand.push(s.pile.shift())
 }
}
function begin(b,seed){
 const s={b,rng:Math.imul(seed,2654435761)>>>0,life:life.slice(),boss:b?112:80,ward:0,burn:0,weak:false,prev:-1,pile:[],hand:[],discard:deck.slice(),turn:0}
 return s
}
function announce(s,handSize=5){
 s.t=s.turn++%3
 s.target=action(s.b,s.t,s.life,s.prev)
 if(s.b&&s.t===0)s.prev=s.target[0]
 s.base=(s.b?[15,9,9]:[13,8,0])[s.t]+(s.b&&s.boss<=56?3:0)
 s.e=4;s.sh=[0,0,0];s.before=s.boss;s.echo=false
 draw(s,handSize)
 const expected=deck.filter(k=>s.life[owner(k)]>0)
 const dealt=[...s.pile,...s.discard,...s.hand]
 assert(expected.length===dealt.length && expected.every(c=>dealt.includes(c)))
}
function hit(x,n){
 const blocked=Math.min(n,x.ward)
 x.ward-=blocked;x.boss=max0(x.boss-n+blocked)
}
function heal(s,i,amount,overflow){
 if(s.life[i]<=0)return
 const gained=Math.min(life[i]-s.life[i],amount)
 s.life[i]+=gained
 if(overflow)s.sh[i]+=amount-gained
}
function effect(s,c,aim){
 s.e-=cost(c)
 switch(c){
 case 'v':s.sh[aim]+=8;break
 case 'g':for(let i=0;i<3;i++)if(s.life[i])s.sh[i]+=5;break
 case 'w':s.weak=true;break
 case 'h':s.burn=Math.min(4,s.burn+2);break
 case 'u':hit(s,power.u);s.boss=max0(s.boss-s.burn*power.h);s.burn=0;break
 case 'p':hit(s,power.p);s.echo=true;break
 case 'a':hit(s,power.a);break
 case 'd':hit(s,power.d);break
 case 'l':heal(s,aim,elixir.heal,elixir.overflow);break
 case 't':for(let i=0;i<3;i++)heal(s,i,elixir.group,false);break
 case 'x':hit(s,elixir.damage+(s.burn?elixir.hot:0));if(elixir.shield)s.sh[aim]+=elixir.shield;break
 case 'r':draw(s,2);break
 default:throw Error(c)
 }
}
function play(s,c,aim){
 const i=s.hand.indexOf(c)
 assert(i>=0&&cost(c)<=s.e&&s.life[owner(c)]>0)
 if(targeted(c))assert(s.life[aim]>0)
 s.hand.splice(i,1)
 effect(s,c,aim)
 s.discard.push(c)
}
function intent(x){
 const overtime=x.b&&x.t===1&&!x.e
 const group=spread&&overtime
 const target=group?[0,1,2].filter(i=>x.life[i]):x.target
 const force=max0(x.base+(overtime?(group?-4:6):0)-(x.weak?3:0))
 return {target,force}
}
function resolve(x){
 if(x.boss&&x.burn){x.boss=max0(x.boss-power.h);x.burn--}
 if(!x.boss)return
 if(!x.b&&x.t===2){
  x.interrupted=x.before-x.boss>=18
  if(!x.interrupted)x.ward=Math.max(11,x.ward)
  return
 }
 const {target,force}=intent(x)
 x.weak=false
 let blocks=0
 for(let i of target){
  if(force>0&&x.sh[i]>=force)blocks++
  x.life[i]=max0(x.life[i]-max0(force-x.sh[i]))
 }
 if(x.echo)hit(x,power.reflect*blocks)
}
function options(s,rush,spend=false,weight=0.85){
 // No future draw order is exposed. With these effects H before U is
 // sufficient for immediate damage except for the four-dose cap.
 let best=null
 const live=[0,1,2].filter(i=>s.life[i])
 const cards=s.hand.filter(c=>c!=='r'&&(!rush||'aduhpx'.includes(c)))
 const n=1<<cards.length
 for(let mask=0;mask<n;mask++){
  let paid=0,seq=''
  for(let i=0;i<cards.length;i++)if(mask&(1<<i)){paid+=cost(cards[i]);seq+=cards[i]}
  if(paid>s.e)continue
  let variants=[seq]
  if(seq.includes('u')&&seq.includes('h')){
   const rest=seq.replace('u','').replace('h','')
   variants=['hu'+rest,'uh'+rest]
  }
  // A group heal before a single heal can convert a larger remainder into shield.
  if(elixir.overflow&&seq.includes('l')&&seq.includes('t')){
   const rest=seq.replace('l','').replace('t','')
   variants=['lt'+rest,'tl'+rest]
  }
  if(elixir.hot&&seq.includes('x')&&(seq.includes('u')||seq.includes('h'))){
   // Try both timings with fire. H, X and U together exceed the turn budget.
   const rest=seq.replace('x','').replace('h','').replace('u','')
   variants=seq.includes('h')?['hx'+rest,'xh'+rest]:['xu'+rest,'ux'+rest]
  }
  const targets=Array.from(seq).filter(targeted)
  const combinations=live.length**targets.length
  for(const order of variants)for(let ix=0;ix<combinations;ix++){
   let n=ix
   const aim={}
   for(const c of targets){aim[c]=live[n%live.length];n=Math.floor(n/live.length)}
   // Private copy of visible combat quantities. Hidden piles are never read.
   let x={b:s.b,t:s.t,boss:s.boss,life:s.life.slice(),base:s.base,ward:s.ward,sh:s.sh.slice(),weak:s.weak,echo:s.echo,burn:s.burn,e:s.e,before:s.before,target:s.target}
   for(let c of order){effect(x,c,aim[c]);if(!x.boss)break}
   resolve(x)
   let loss=total(s.life)-total(x.life),fallen=live.filter(i=>!x.life[i]).length
   const score=(!x.boss?1000:0)+(spend&&s.t===1&&s.b&&!x.e?100:0)+s.boss-x.boss+s.ward-x.ward+3*(x.burn-s.burn)
             -(rush?0:weight*loss+18*fallen)+(x.weak&&!rush?1:0)
   if(!best||score>best.score||(score===best.score&&paid<best.paid))best={order,aim,score,paid,win:!x.boss}
  }
 }
 return best
}
// first: first affordable card, personal shield to the announced target or lowest HP.
// blind: same order but only attacks or draw. rush: seek damage in visible hand.
// plan: trade damage against injury and deaths, only consider current turn.
// "tempo" prioritizes speed. "spend" forces empty energy on overtime
// whenever a play can do that without forgoing a winning move.
function choose(s,kind){
 if(kind==='first'||kind==='blind'){
  while(s.boss){
   const c=s.hand.find(c=>cost(c)<=s.e&&(kind==='first'||'aduhpxr'.includes(c)))
   if(!c)break
   const aim=s.target.length===1?s.target[0]:[0,1,2].filter(i=>s.life[i]).sort((a,b)=>s.life[a]-s.life[b])[0]
   play(s,c,aim)
  }
  return
 }
 let pick=options(s,kind==='rush',kind==='spend',kind==='tempo'?0.35:0.85)
 if(s.hand.includes('r')&&!pick.win&&pick.paid<s.e){
  play(s,'r',0)
  pick=options(s,kind==='rush',kind==='spend',kind==='tempo'?0.35:0.85)
 }
 for(let c of pick.order){if(!s.boss)break;play(s,c,pick.aim[c])}
}
function fight(b,seed,kind){
 const s=begin(b,seed)
 let gates=0,stops=0,overtime=0,empty=0
 while(s.turn<40){
  announce(s)
  choose(s,kind)
  s.discard.push(...s.hand);s.hand=[]
  s.interrupted=null
  resolve(s)
  if(s.interrupted!==null){gates++;stops+=+s.interrupted}
  if(s.b&&s.t===1&&s.boss>0){overtime++;empty+=Number(s.e===0)}
  if(!s.boss||!total(s.life))return {win:!s.boss,turns:s.turn,health:total(s.life),intact:s.life.every(Boolean),gates,stops,overtime,empty,left:s.boss}
  const keep=id=>s.life[owner(id)]>0
  s.pile=s.pile.filter(keep);s.discard=s.discard.filter(keep)
 }
 return {win:false,turns:s.turn,health:total(s.life),intact:false,gates,stops,overtime,empty,left:s.boss,timeout:true}
}

return {deck,owner,cost,life,total,action,draw,begin,announce,effect,play,resolve,options,choose,fight,targeted,intent}
}
