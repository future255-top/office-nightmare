import {training, over, sum, tradable} from './k15-rules.mjs'
import assert from 'node:assert/strict'

// Search only visible actions within this turn. Never peek at a draw.
// When energy would be wasted the policy draws, then evaluates the new hand.
function branch(s){
 return {...s,life:s.life.slice(),sh:s.sh.slice(),fire:s.fire.slice(),
  recover:s.recover.slice(),discard:[],hand:s.hand.slice(),pile:[]}
}
function plan(a,s){
 let best=-Infinity,seq=[]
 const h=sum(s.life),alive=a.indices(s),steps=[]
 function visit(x){
  const y=branch(x)
  a.resolve(y)
  const lost=h-sum(y.life),fallen=alive.filter(i=>!y.life[i]).length
  const rank=(y.boss?0:1000)+s.boss-y.boss+s.ward-y.ward+3*(y.burn-s.burn)
   -0.85*lost-18*fallen+0.5*sum(y.recover)+0.4*y.charge+(y.weak?1:0)+(y.crystal?0.65:0)+0.001*x.e
  if(rank>best){best=rank;seq=steps.slice()}
  if(!x.e||!x.boss)return
  function go(k,aim){
   const z=branch(x);a.cast(z,k,aim);steps.push([k,aim]);visit(z);steps.pop()
  }
  for(const k of x.hand){
   if(a.cost(k)>x.e||a.active(k)==='r')continue
   if(a.targeted(k))for(const i of alive)go(k,i)
   else go(k,0)
  }
  for(const i of alive)if(a.available(x,i))go('!'+i,0)
 }
 visit(s)
 if(s.hand.includes('r')&&a.active('r')==='r'&&best<500&&seq.reduce((v,[k])=>v+(k[0]==='!'?2:a.cost(k)),0)<s.e)return [['r',0]]
 return seq
}
function firstLegal(a,s){
 // Fixed order. Cast the first available ultimate by slot before any card.
 for(const i of a.indices(s))if(a.available(s,i))return [['!'+i,0]]
 const k=s.hand.find(id=>a.cost(id)<=s.e)
 if(!k)return []
 const targets=a.intent(s).target
 const aim=targets.length===1?targets[0]:a.indices(s).sort((i,j)=>s.life[i]-s.life[j])[0]
 return [[k,aim]]
}
function run(a,b,seed,simple){
 let s=a.begin(b,seed),used=[0,0,0,0],ready=0,first=0
 while(!over(s)){
  assert(s.turn<=40)
  const check=()=>{if(!ready&&a.indices(s).some(i=>a.available(s,i)))ready=s.turn}
  check()
  while(s.e&&!over(s)){
   let seq=simple?firstLegal(a,s):plan(a,s)
   if(!seq.length)break
   for(const [k,i] of seq){
    if(k.startsWith('!')){used[a.slots[+k[1]]]++;first||=s.turn}
    a.cast(s,k,i);check()
    if(over(s))break
   }
   if(!simple&&a.active(seq[0][0])!=='r')break
  }
  if(!over(s))a.end(s)
 }
 return {win:!s.boss,turn:s.turn,hp:sum(s.life),ready,first,used,intact:s.life.every(Boolean)}
}
function test(){
 for(const team of [0,1,2,3]){
  const slots=training({team}).deck
  for(const k of slots)for(const mode of ['+','*']){
   const prize=mode+k
   if(mode==='*'&&!tradable(k)){
    assert.throws(()=>training({team,prize}));continue
   }
   const a=training({team,prize})
   const active=a.deck.map(a.active)
   assert.equal(new Set(active).size,9)
   for(let j=0;j<3;j++)assert(active.slice(j*3,j*3+3).some(c=>'dauphxBC'.includes(c)))
  }
 }

 const a=training(),s=a.begin(0,53)
 a.cast(s,'h');a.cast(s,'u');assert.deepEqual([s.boss,s.charge,s.plus],[60,4,true]);a.end(s)
 assert.equal(s.life[0],35)
}
test()
const n=Number(process.argv[2]||300),offset=Number(process.argv[3]||0)
assert(Number.isInteger(n)&&n>0&&Number.isInteger(offset)&&offset>=0)
function check(b,team,cap,prize='',passive=true,simple=false,limit="team",boost=1){
 const a=training({team,cap,prize,passive,limit,boost}),r=Array.from({length:n},(_,i)=>run(a,b,offset+1+i,simple))
 const wins=r.filter(v=>v.win),ready=r.filter(v=>v.ready),f=r.filter(v=>v.first)
 const avg=(arr,key)=>arr.length?+(sum(arr.map(v=>v[key]))/arr.length).toFixed(2):null
 console.log(JSON.stringify({b,team,cap,simple,passive,prize,limit,boost,n,w:wins.length,intact:wins.filter(v=>v.intact).length,t:avg(wins,'turn'),hp:avg(wins,'hp'),ready:ready.length,tReady:avg(ready,'ready'),tUsed:avg(f,'first'),used:f.length,casts:[0,1,2,3].map(i=>sum(r.map(v=>v.used[i])))}))
}
for(const b of [0,1]){
 check(b,0,0,'',false)
 for(const cap of [0,6,8,10])check(b,0,cap)
}
for(const team of [1,2,3])check(1,team,6)
for(const [team,slots] of [[0,'vdaurpwhg'],[1,'ltx']]){
 for(const k of slots)for(const mode of ['+','*'])if(mode==='+'||tradable(k))check(1,team,6,mode+k)
}

for(const team of [0,1,2,3]){
 check(1,team,0,'',false,true)
 check(1,team,6,'',true,true)
}

for(const limit of ['free','hero','team']){
 check(1,0,6,'',true,true,limit,2)
 if(limit!=='team')check(1,0,6,'',true,true,limit,1)
}
