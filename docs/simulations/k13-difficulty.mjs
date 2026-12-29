/*
 * K1.3, isolated tabletop simulation. Run with Node. No game imports, writes or deployment.
 * Symbols: v personal shield, g group shield, d 6, a 9, r draw,
 * u cash burn, w weaken, h apply burn, p conditional counterattack.
 */
import assert from 'node:assert/strict'
const deck='vgdaruwhp'.split('')
const cost=c=>'ghu'.includes(c)?2:1,owner=c=>Math.floor(deck.indexOf(c)/3)
const life=[48,32,28],total=a=>a.reduce((x,y)=>x+y,0)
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
function announce(s){
 s.t=s.turn++%3
 s.target=action(s.b,s.t,s.life,s.prev)
 if(s.b&&s.t===0)s.prev=s.target[0]
 s.base=(s.b?[15,9,9]:[13,8,0])[s.t]+(s.b&&s.boss<=56?3:0)
 s.e=4;s.sh=[0,0,0];s.before=s.boss;s.echo=false
 draw(s,5)
 const liveCards=deck.filter(k=>s.life[owner(k)]>0).sort()
 assert.deepEqual([...s.pile,...s.discard,...s.hand].sort(),liveCards)
}
function hit(x,n){
 const blocked=Math.min(n,x.ward)
 x.ward-=blocked;x.boss=max0(x.boss-n+blocked)
}
function effect(s,c,aim){
 s.e-=cost(c)
 switch(c){
 case 'v':s.sh[aim]+=8;break
 case 'g':for(let i=0;i<3;i++)if(s.life[i])s.sh[i]+=5;break
 case 'w':s.weak=true;break
 case 'h':s.burn=Math.min(4,s.burn+2);break
 case 'u':hit(s,10);s.boss=max0(s.boss-s.burn*6);s.burn=0;break
 case 'p':hit(s,4);s.echo=true;break
 case 'a':hit(s,9);break
 case 'd':hit(s,6);break
 case 'r':draw(s,2);break
 default:throw Error(c)
 }
}
function play(s,c,aim){
 const i=s.hand.indexOf(c)
 assert(i>=0&&cost(c)<=s.e&&s.life[owner(c)]>0)
 if(c==='v')assert(s.life[aim]>0)
 s.hand.splice(i,1)
 effect(s,c,aim)
 s.discard.push(c)
}
function resolve(x){
 if(x.boss&&x.burn){x.boss=max0(x.boss-6);x.burn--}
 if(!x.boss)return
 if(!x.b&&x.t===2){
  x.interrupted=x.before-x.boss>=18
  if(!x.interrupted)x.ward=Math.max(11,x.ward)
  return
 }
 const force=max0(x.base+(x.b&&x.t===1&&!x.e?6:0)-(x.weak?3:0))
 x.weak=false
 let blocks=0
 for(let i of x.target){
  if(force>0&&x.sh[i]>=force)blocks++
  x.life[i]=max0(x.life[i]-max0(force-x.sh[i]))
 }
 if(x.echo)hit(x,3*blocks)
}
function options(s,rush){
 // No future draw order is exposed. With these effects H before U is
 // sufficient for immediate damage except for the four-dose cap.
 let best=null
 const live=[0,1,2].filter(i=>s.life[i])
 const cards=s.hand.filter(c=>c!=='r'&&(!rush||'aduhp'.includes(c)))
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
  for(const order of variants)for(let aim of seq.includes('v')?live:[live[0]]){
   // Private copy of visible combat quantities. Hidden piles are never read.
   let x={b:s.b,t:s.t,boss:s.boss,life:s.life.slice(),base:s.base,ward:s.ward,sh:s.sh.slice(),weak:s.weak,echo:s.echo,burn:s.burn,e:s.e,before:s.before,target:s.target}
   for(let c of order){effect(x,c,aim);if(!x.boss)break}
   resolve(x)
   let loss=total(s.life)-total(x.life),fallen=live.filter(i=>!x.life[i]).length
   const score=(!x.boss?1000:0)+s.boss-x.boss+s.ward-x.ward+3*(x.burn-s.burn)
             -(rush?0:0.85*loss+18*fallen)+(x.weak&&!rush?1:0)
   if(!best||score>best.score||(score===best.score&&paid<best.paid))best={order,aim,score,paid,win:!x.boss}
  }
 }
 return best
}
// first: first affordable card, personal shield to the announced target or lowest HP.
// blind: same order but only attacks or draw. rush: seek damage in visible hand.
// plan: trade damage against injury and deaths, only consider current turn.
function choose(s,kind){
 if(kind==='first'||kind==='blind'){
  while(s.boss){
   const c=s.hand.find(c=>cost(c)<=s.e&&(kind==='first'||'aduhpr'.includes(c)))
   if(!c)break
   const aim=s.target.length===1?s.target[0]:[0,1,2].filter(i=>s.life[i]).sort((a,b)=>s.life[a]-s.life[b])[0]
   play(s,c,aim)
  }
  return
 }
 let pick=options(s,kind==='rush')
 if(s.hand.includes('r')&&!pick.win&&pick.paid<s.e){
  play(s,'r',0)
  pick=options(s,kind==='rush')
 }
 for(let c of pick.order){if(!s.boss)break;play(s,c,pick.aim)}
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
 throw Error('timeout')
}
function checks(){
 const free=begin(0,42)
 const expected=[[35,32,28],[27,24,20],[27,24,20],[14,24,20],[6,16,12],[6,16,12]]
 for(const team of expected){
  announce(free);free.discard.push(...free.hand);free.hand=[]
  resolve(free);assert.deepEqual(free.life,team)
 }
 for(const hp of [17,18]){
  const h=begin(0,7);h.turn=2;announce(h);h.boss-=hp;resolve(h)
  assert.equal(h.ward,hp===18?0:11)
 }
 const z=begin(1,8);z.turn=1;z.prev=0;z.boss=56;announce(z)
 assert.equal(z.base,12);assert.deepEqual(z.target,[1]);z.e=0;resolve(z);assert.equal(z.life[1],14)
 const a=begin(0,2);a.turn=2;announce(a);effect(a,'w',0);resolve(a);assert(a.weak)
 announce(a);resolve(a);assert(!a.weak);assert.equal(a.life[0],38)
 const h=begin(0,9);h.ward=11;h.burn=1;announce(h);effect(h,'a',0);resolve(h)
 assert.equal(h.boss,74);assert.equal(h.ward,2)
 const f=begin(0,5); f.life[0]=0;f.discard=f.discard.filter(c=>owner(c)!==0);announce(f)
 assert(f.hand.every(c=>owner(c)!==0));assert.deepEqual(f.target,[1])
 for(const [b,t,seq,expected] of [[0,0,'gv',0],[0,1,'gw',0],[1,1,'',9],[1,1,'v',7],[1,1,'w',12],[1,2,'gw',3]]){
  const s=begin(b,1);s.turn=t;announce(s)
  if(b&&t===1)s.e=1
  for(const c of seq)effect(s,c,s.target[0])
  resolve(s)
  assert.equal(108-total(s.life),expected)
 }
 for(const [seq,hp,ward,burn] of [['hu',58,0,0],['uh',64,11,1],['adp',61,0,0]]){
  const s=begin(0,1);s.turn=2;announce(s)
  for(const c of seq)effect(s,c,0)
  resolve(s);assert.deepEqual([s.boss,s.ward,s.burn],[hp,ward,burn])
 }
 const s=begin(1,1);s.boss=57;announce(s);effect(s,'a',0);resolve(s)
 assert.equal(s.life[0],33);announce(s)
 assert.deepEqual([s.base,...s.target],[12,1])
 const x=begin(0,1);x.boss=5;x.burn=1;announce(x);resolve(x);assert.deepEqual([x.boss,total(x.life)],[0,108])
 const y=begin(0,9);y.turn=1;announce(y)
 for(const c of 'gwp')effect(y,c,1)
 resolve(y);assert.equal(y.boss,67)
 assert.deepEqual([0,1,2].map(i=>deck.filter(k=>owner(k)===i).join('')),['vgd','aru','whp'])
 assert.deepEqual(fight(1,15,'plan'),fight(1,15,'plan'))
}
checks()
const N=Number(process.argv[2]||5000)
for(const b of [0,1])for(const kind of ['first','blind','rush','plan']){
 let r=Array.from({length:N},(_,i)=>fight(b,i+1,kind)),wins=r.filter(x=>x.win),turns=wins.map(x=>x.turns).sort((a,b)=>a-b)
 const sum=(f,a=r)=>total(a.map(x=>Number(x[f])))
 const q=t=>turns[Math.floor(t*turns.length)]
 let w=wins.length
 console.log(JSON.stringify({b,kind,N,w,full:sum('intact',wins),avgT:+(sum('turns',wins)/w).toFixed(2),turns:[q(.1),q(.5),q(.9)],hp:+(sum('health',wins)/w).toFixed(1),target:wins.filter(x=>x.turns>=4+b&&x.turns<=6+b).length,...(b?{overtime:sum('overtime'),empty:sum('empty')}:{gates:sum('gates'),stops:sum('stops')})}))
}
