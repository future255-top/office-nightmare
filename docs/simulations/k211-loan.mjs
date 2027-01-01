// Požičaný čas. Offline wrapper only, original K2.8 deck and combat are untouched.
import assert from 'node:assert/strict'
import {training,over,sum} from './k15-rules.mjs'
import {keeperSeed} from './k16-match.mjs'
import {profile} from './k161-keeper.mjs'
import {matrix} from './k21-cards.mjs'

export const seeds=[30000,50000].flatMap(b=>Array.from({length:250},(_,i)=>b+i+1))
export const cases={
 HydraI:[0,1,'',[48,32,28]],
 KeeperShield:[1,1,'+v',[40,31,27]],
 KeeperI:[1,1,'',[40,31,27]],
 KeeperII:[1,2,'+r',[40,31,27]],
 StressI:[1,1,'',[22,16,14]],
 StressII:[1,2,'+r',[22,16,14]]
}
export const living=s=>s.life.filter(Boolean).length
export function arena(name,penalty=1,config=null){
 const [boss,level,prize,hp]=config?[config.boss,config.prize==='+r'?2:1,config.prize,config.hp]:cases[name]
 const a=training({team:config?.team??0,handSize:5,keeper:profile(),prize,matrixPower:matrix.value,
  ...config?.rewardPowers,rememberRedirect:true,scale:config?.scale})
 // When Maticový súčin replaces slot r, the slot must no longer issue a loan.
 const hasLoan=a.deck.includes('r')&&a.active('r')==='r'
 if(name.startsWith('Stress')){a.life[1]=24;a.life[2]=21}
 assert.equal(a.up('r'),level===2)
 const begin=seed=>({...a.begin(boss,boss?keeperSeed(seed):seed,hp),loan:0})
 function cast(s,k,aim=0){
  if(k!=='r'||!hasLoan)return a.cast(s,k,aim)
  const i=s.hand.indexOf(k)
  assert(i>=0&&s.e>=1&&s.life[1]>0&&!s.loan&&!over(s))
  s.hand.splice(i,1)
  s.discard.push(k)
  s.marks|=2
  if(!s.fired)s.charge=Math.min(a.cap,s.charge+1)
  s.e=s.e-1+(level===1?2:3)
  s.loan=penalty
  // Check the final balance, never a transient 0. No second passive on a loan.
  if(s.b&&s.t===2){s.attended|=2;s.signer=1}
 }
 function advance(s,seq){
  for(const [k,i] of seq)cast(s,k,i)
  const bill=s.loan
  if(!over(s))a.end(s)
  s.loan=0
  if(!over(s)){
   assert.equal(s.e,4)
   s.e-=bill // borne by the team even when Chronos was just knocked out
  }
  return s
 }
 // Inputs at turn boundaries only. No seed, discard, deck or future hand in the key.
 const memo=new Map()
 const key=s=>[s.turn,s.e,s.hand.join(''),s.life,s.sh,s.boss,s.ward,s.fire,s.charge,
  s.fired,s.target,s.prev,s.signer,s.weak,s.base,s.late,s.remembered].join('|')
 const branch=s=>({...s,life:s.life.slice(),sh:s.sh.slice(),fire:s.fire.slice(),
  recover:s.recover.slice(),discard:[],hand:s.hand.slice(),pile:[]})
 // Same score as policy() in k16-run. Keep separate winners with loan, without
 // loan and loan as first action. All legal orders, targets, stopping and ultis.
 function plans(s){
  const id=key(s)
  if(memo.has(id))return memo.get(id)
  const alive=a.indices(s),h=sum(s.life),steps=[]
  const best={no:null,yes:null,first:null,minKO:3}
  const move=(x,k,i,used)=>{
   const z=branch(x)
   cast(z,k,i)
   steps.push([k,i]);visit(z,used||(hasLoan&&k==='r'));steps.pop()
  }
  function visit(x,used){
   const y=branch(x)
   a.resolve(y)
   const lost=h-sum(y.life),fallen=alive.filter(i=>!y.life[i]).length
   best.minKO=Math.min(best.minKO,fallen)
   const score=(y.boss?0:1000)+s.boss-y.boss+s.ward-y.ward+3*(y.burn-s.burn)
    +(-.85*lost-18*fallen+.5*sum(y.recover)+(y.weak?1:0)+(y.crystal ? .65 : 0))+.4*y.charge+.001*x.e
   const save=k=>{
    if(!best[k]||score>best[k].score)best[k]={seq:steps.slice(),score,fallen,win:!y.boss}
   }
   save(used?'yes':'no')
   if(hasLoan&&steps[0]?.[0]==='r')save('first')
   if(!x.e||!x.boss)return
   for(const k of x.hand){
    if(a.cost(k)>x.e)continue
    if(a.targeted(k))for(const i of alive)move(x,k,i,used)
    else move(x,k,0,used)
   }
   for(const i of alive)if(a.available(x,i))move(x,'!'+i,0,used)
  }
  visit(s,false)
  assert(!!best.yes===(hasLoan&&s.hand.includes('r'))&&!!best.first===!!best.yes)
  memo.set(id,best);return best
 }
 function pick(p,mode){
  if(!p.yes||mode==='never')return p.no
  if(mode==='always')return p.yes
  if(mode==='first')return p.first
  if(p.no.win)return p.no
  if(p.yes.win)return p.yes
  if(p.yes.fallen!==p.no.fallen)return p.yes.fallen<p.no.fallen?p.yes:p.no
  return p.yes.score-p.no.score>=Number(mode)?p.yes:p.no
 }
 return {a,begin,cast,advance,plans,pick,memo,level}
}
