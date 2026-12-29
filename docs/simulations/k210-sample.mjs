// Optional use of Náhodná vzorka. All policies choose moves without reading the next cards.
import assert from 'node:assert/strict'
import {matrix} from './k21-cards.mjs'
import {profile} from './k161-keeper.mjs'
import {keeperSeed} from './k16-match.mjs'
import {policy,fight} from './k16-run.mjs'
import {over,training} from './k15-rules.mjs'
const groups=[30000,50000],count=250
const seeds=groups.flatMap(b=>Array.from({length:count},(_,i)=>b+i+1))
const cases=[
 ['Hydra','',[48,32,28]],
 ['Keeper','+v',[40,31,27]],
 ['Keeper','+r',[40,31,27]],
 ['Keeper','*r',[40,31,27]],
 ['Keeper','*a',[40,31,27]],
 ['stress','+v',[22,16,14]]
]
const play=(a,s,seq)=>{for(const [k,i] of seq){if(over(s))break;a.cast(s,k,i)}}
function trial(a,s,seq){
 const x=structuredClone(s)
 play(a,x,seq)
 if(!over(x))a.resolve(x)
 return x
}
const fallen=(a,x)=>a.indices(x).length
// Optional alternative for this experiment only. If the draw missed all
// protection, exchange its last arrival with the first such card in the live pile.
function insure(s,start){
 const got=s.hand.filter(k=>!start.hand.includes(k))
 if(!got.length||got.some(k=>'vgw'.includes(k)))return false
 const pos=s.pile.findIndex(k=>'vgw'.includes(k))
 if(pos<0)return false
 const i=s.hand.length-1
 ;[s.pile[pos],s.hand[i]]=[s.hand[i],s.pile[pos]]
 return true
}
// Can any order on the visible hand save the whole party? No draw, no hidden info.
function avoidKO(a,start){
 const n=fallen(a,start)
 function can(x){
  const y=structuredClone(x)
  if(!over(y))a.resolve(y)
  if(fallen(a,y)===n)return true
  if(!x.e||over(x))return false
  function move(k,i){const z=structuredClone(x);a.cast(z,k,i);return can(z)}
  for(const k of x.hand){
   if(a.active(k)==='r'||a.cost(k)>x.e)continue
   for(const aim of a.targeted(k)?a.indices(x):[0])if(move(k,aim))return true
  }
  for(const i of a.indices(x))if(a.available(x,i)&&move('!'+i,0))return true
  return false
 }
 return can(start)
}
const hp=s=>s.life.reduce((x,y)=>x+y)
function run(a,b,seed,h,mode,stats){
 const s=a.begin(b,b?keeperSeed(seed):seed,h)
 let used=0
 while(!over(s)){
  assert(s.turn<=40)
  const can=s.hand.includes('r')&&a.active('r')==='r'
  const line=policy(a,s,'never')
  const baseline=can?trial(a,s,line):null
  const cost=line.reduce((v,[k])=>v+(k.startsWith('!')?2:a.cost(k)),0)
  const spare=can&&baseline.boss>0&&cost<s.e
  // In danger, draw if the known line would lose a hero or the hand lacks mitigation.
  const danger=can&&baseline.boss>0&&(fallen(a,baseline)<fallen(a,s)||
   (hp(s)>hp(baseline)&&!s.hand.some(k=>'vgw'.includes(k))))
  const use=can&&(mode==='early'||(mode==='rescue'&&fallen(a,baseline)<fallen(a,s)&&!avoidKO(a,s))||(mode==='spare'&&spare)||
   ((['risk','dummy','insured'].includes(mode))&&(danger||spare)))
  if(can)stats.seen++
  if(use){
   used++;stats.draws++
   if(mode==='rescue')assert(fallen(a,baseline)<fallen(a,s))
   const start=structuredClone(s)
   a.cast(s,'r')
   if(mode==='insured'&&insure(s,start))stats.swaps++
   assert.equal(new Set([...s.hand,...s.pile,...s.discard]).size,s.hand.length+s.pile.length+s.discard.length)
   if(mode==='dummy'){
    // Ablation: same cost, ultimate charge, signs and discard, no extra cards.
    s.hand=start.hand.filter(k=>k!=='r')
    s.pile=start.pile;s.discard=start.discard.concat('r');s.rng=start.rng
   }
   const newKeys=s.hand.filter(k=>!start.hand.includes(k))
   const follow=policy(a,s,'never')
   const alt=trial(a,s,follow)
   if(follow.some(([k])=>newKeys.includes(k)))stats.played++
   if(fallen(a,alt)>fallen(a,baseline))stats.saved++
   if(fallen(a,alt)<fallen(a,baseline))stats.lost++
   if(!alt.boss&&baseline.boss)stats.finish++
   if(b&&['rescue','risk'].includes(mode)&&fallen(a,alt)>fallen(a,baseline)&&newKeys.includes('v')&&
      follow.some(([k])=>k==='v')&&a.indices(start).length===3&&!stats.example&&!avoidKO(a,start)){
    stats.example={seed,turn:s.turn,life:start.life,boss:start.boss,attack:a.intent(start),hand:start.hand,
     line,before:baseline.life,newKeys,follow,after:alt.life,bossAfter:alt.boss}
   }
   play(a,s,follow)
  }else play(a,s,line)
  if(!over(s))a.end(s)
 }
 return {win:!s.boss,all:s.life.every(Boolean),life:s.life,turn:s.turn,used}
}
const result=[]
for(const [label,prize,h] of cases){
 const a=training({team:0,prize,handSize:5,keeper:profile(),matrixPower:matrix.value,rememberRedirect:true})
 const b=Number(label!=='Hydra')
 if(label==='stress'){a.life[1]=24;a.life[2]=21}
 const modes=prize==='*r'?['never']:['never','spare','early','rescue','risk','dummy','insured']
 let blind
 for(const mode of modes){
  const stats={seen:0,draws:0,played:0,saved:0,lost:0,finish:0,swaps:0}
  const out=seeds.map(seed=>run(a,b,seed,h,mode,stats))
  if(mode==='never')blind=out
  if(['never','spare','early'].includes(mode))for(const i of [1,11,101,311,480]){
   const f=fight(a,b,b?keeperSeed(seeds[i]):seeds[i],mode==='spare'?'plan':mode,h)
   assert.deepEqual(out[i].life,f.life)
   assert.equal(out[i].turn,f.turn)
  }
  const wins=out.filter(o=>o.win).length
  const row={label,prize:prize||'base',mode,n:seeds.length,wins,
    first:wins-out.slice(count).filter(z=>z.win).length,
    second:out.slice(count).filter(z=>z.win).length,
    intact:out.filter(o=>o.win&&o.all).length,gain:out.filter((o,i)=>o.win&&!blind[i].win).length,
    loss:out.filter((o,i)=>!o.win&&blind[i].win).length,
    turns:out.reduce((t,o)=>t+o.turn,0),...stats}
  if(row.example){console.error(JSON.stringify({label,prize,mode,...row.example}));delete row.example}
  assert(row.intact<=wins&&wins===blind.filter(o=>o.win).length+row.gain-row.loss)
  if(mode==='early')assert.equal(row.draws,row.seen)
  result.push(row)
 }
}
console.log(Object.keys(result[0]).join(','))
for(const row of result)console.log(Object.values(row).join(','))
