import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,existsSync,renameSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {pathToFileURL} from 'node:url'
import {cases,version,measure} from './measure.mjs'
import {styles} from './play.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'

const total=a=>a.reduce((x,y)=>x+y,0)
const inc=(d,k,n=1)=>{d[k]=(d[k]??0)+n}
const add=(d,items)=>{for(const [k,n] of Object.entries(items))inc(d,k,n)}
const won=r=>r.outcome==='win'
const line=r=>r.team.join('/')
const label=d=>d.seed+'/'+d.rescue
const digest=d=>createHash('sha256').update(JSON.stringify(d)).digest('hex')
const zero=()=>({n:0,win:0,loss:0,draw:0,incomplete:0,turns:0,actions:0,hp:0,fallen:0,
 full:0,winHP:0,winTurns:0,winFallen:0})
function record(a,r){
 assert.ok(['win','loss','draw','incomplete'].includes(r.outcome))
 assert.ok(r.life.length===3&&r.life.every(n=>Number.isSafeInteger(n)&&n>=0))
 assert.ok(r.team.length===3&&new Set(r.team).size===3&&r.turns>=1&&r.actions>=1)
 a.n++;a[r.outcome]++;a.turns+=r.turns;a.actions+=r.actions
 const hp=total(r.life),fallen=r.life.filter(n=>!n).length
 a.hp+=hp;a.fallen+=fallen
 if(won(r)){
  a.full+=Number(!fallen);a.winHP+=hp;a.winFallen+=fallen;a.winTurns+=r.turns
 }
}
const timing=()=>({n:0,noAccess:0,skipped:0,used:0,firstTurns:0,useTurns:0,remaining:0,
 chargedAgain:0,second:0,early:0,remainingSecond:0,heroes:{}})
function power(a,r){
 a.n++
 if(!r.first){assert.ok(!r.used&&!r.second);a.noAccess++;return}
 a.firstTurns+=r.first
 if(!r.used){assert.ok(!r.second);a.skipped++;return}
 assert.ok(r.first<=r.used.turn&&r.used.turn<=r.turns&&r.team.includes(r.used.hero))
 a.used++;a.useTurns+=r.used.turn;a.remaining+=r.turns-r.used.turn
 inc(a.heroes,r.used.hero)
 if(r.recharge>=6)a.chargedAgain++
 if(r.second){
  assert.ok(r.recharge>=6&&r.second>=r.used.turn&&r.second<=r.turns)
  a.second++;a.early+=Number(r.second<r.turns);a.remainingSecond+=r.turns-r.second
 }
}
function compare(p,r){
 assert.equal(p.boss,r.boss)
 return [Number(!won(p)&&won(r)),Number(won(p)&&!won(r))]
}
const bosses=(from,f)=>Object.fromEntries(Array.from({length:11-from},(_,i)=>[i+from,f()]))
const byStyle=f=>Object.fromEntries(styles.map(s=>[s,f()]))
const sample=()=>({
 paths:byStyle(()=>({complete:0,turnsWon:0,battles:bosses(1,zero)})),
 guide:bosses(1,()=>({first:zero(),retry:zero(),cleared:0,stopped:0,max:0})),
 paired:bosses(3,()=>({n:0,changed:0,otherReward:0,styles:byStyle(()=>({...zero(),ulti:timing(),better:0,worse:0}))}))
})
function cards(){
 return {decisions:0,empty:0,forced:0,options:0,energy:0,spare:0,startHP:0,seen:{},offered:{},
 cards:{},passives:{},targets:{},present:{},triggered:{},ulti:timing()}
}
function details(d,r){
 for(const k of ['decisions','empty','forced','options','energy','spare'])d[k]+=r[k]
 assert.ok(r.empty+r.forced<=r.decisions)
 d.startHP+=total(r.start)
 for(const k of ['cards','offered','seen','passives','targets'])add(d[k],r[k])
 for(const k of r.team){inc(d.present,k);if(r.passives[k])inc(d.triggered,k)}
 for(const [k,n] of Object.entries(r.cards))assert.ok(n<=r.offered[k]&&r.offered[k]<=r.seen[k])
 power(d.ulti,r)
}
function path(rows,complete,guide){
 let b=1,attempt=1
 assert.ok(rows.length)
 for(const [i,r] of rows.entries()){
  assert.ok(r.boss===b&&b<=10)
  if(r.attempt)assert.equal(r.attempt,attempt)
  if(won(r)){b++;attempt=1}
  else{
   if(!guide||r.outcome==='incomplete')assert.equal(i,rows.length-1)
   attempt++
  }
 }
 assert.equal(complete,b===11)
}
function tally(s,d){
 const g=d.guide
 path(g.rows,g.complete,true)
 const first=new Map()
 for(const r of g.rows){
  const a=s.guide[r.boss]
  record(first.has(r.boss)?a.retry:a.first,r)
  if(!first.has(r.boss))first.set(r.boss,r)
  if(won(r))a.cleared++
 }
 for(const b of first.keys()){
  const a=s.guide[b]
  a.max=Math.max(a.max,g.rows.filter(r=>r.boss===b).length)
 }
 if(!g.complete)s.guide[g.rows.at(-1).boss].stopped++
 assert.deepEqual(d.paths.map(p=>p.style),styles)
 for(const p of d.paths){
  path(p.rows,p.complete,false)
  const a=s.paths[p.style]
  for(const r of p.rows)record(a.battles[r.boss],r)
  if(p.complete){a.complete++;a.turnsWon+=total(p.rows.map(r=>r.turns))}
 }
 assert.deepEqual(d.matched.map(x=>x.boss),[...first.keys()].slice(2))
 for(const m of d.matched){
  const a=s.paired[m.boss],base=m.trials[3]
  assert.deepEqual(m.trials.map(t=>t.style),styles)
  const {attempt,...reference}=first.get(m.boss)
  assert.deepEqual(reference,base)
  assert.equal(m.changed,line(m.trials[6])!==line(base))
  a.n++;a.changed+=Number(m.changed);a.otherReward+=Number(!m.sameReward)
  for(const r of m.trials){
   if(r.style!=='experimenter'||!m.changed){
    assert.equal(line(r),line(base));assert.deepEqual(r.start,base.start)
   }
   const t=a.styles[r.style]
   record(t,r);power(t.ulti,r)
   const [better,worse]=compare(base,r)
   t.better+=better;t.worse+=worse
  }
 }
}
export function collect(read){
 const all=sample(),batches=[sample(),sample()],skills=bosses(3,cards),index=[]
 const routes=Object.fromEntries(FIRST_RESCUES.map(id=>[id,{wins:byStyle(()=>0),guided:0}]))
 const teams={},examples={}
 for(const [i,c] of cases.entries()){
  const d=read(i,c)
  assert.equal(d.version,version);assert.equal(d.seed,c.seed);assert.equal(d.rescue,c.rescue)
  tally(all,d);tally(batches[d.seed<10000?0:1],d)
  const r=routes[d.rescue]
  r.guided+=Number(d.guide.complete)
  for(const p of d.paths)r.wins[p.style]+=Number(p.complete)
  index.push([label(d),digest(d),d.guide.rows.length,d.paths.map(p=>p.rows.filter(won).length).join('/')])
  for(const m of d.matched){
   const b=m.boss
   for(const t of m.trials){
    details(skills[b],t)
    const group=(teams[b]??={})[line(t)]??={}
    const a=group[t.style]??={...zero(),ulti:timing()}
    record(a,t);power(a.ulti,t)
   }
   if(!examples[b]&&new Set(m.trials.map(won)).size>1)
    examples[b]={seed:d.seed,rescue:d.rescue,hand:m.hand,team:m.trials[3].team,
     hp:m.trials[3].start,choices:m.trials.map(r=>[r.style,r.outcome,r.turns,r.life,r.used,r.second])}
  }
 }
 return {results:{version,styles,all,batches,routes,examples},skills,index,teams}
}

export function cached(dir,i){
 const row=JSON.parse(readFileSync(join(dir,i+'.json')))
 const c=cases[i]
 assert.equal(row.version,version);assert.equal(row.seed,c.seed);assert.equal(row.rescue,c.rescue)
 return row
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [cmd,dir,id='0',workers='1']=process.argv.slice(2)
 if(cmd==='batch'){
  const n=Number(workers),start=Number(id)
  assert.ok(Number.isInteger(n)&&n>0&&n<=cases.length&&Number.isInteger(start)&&start>=0&&start<n)
  mkdirSync(dir,{recursive:true})
  for(let i=start;i<cases.length;i+=n){
   const f=join(dir,i+'.json')
   if(existsSync(f)){cached(dir,i);continue}
   const {seed,rescue}=cases[i]
   writeFileSync(f+'.partial',JSON.stringify(measure(seed,rescue)))
   renameSync(f+'.partial',f)
  }
 }else if(cmd==='report'||cmd==='teams'){
  const {results,skills,index,teams}=collect(i=>cached(dir,i))
  if(cmd==='teams')console.log(JSON.stringify(teams))
  else for(const [key,value] of Object.entries({results,skills,index}))
   writeFileSync(new URL('./'+key+'.json',import.meta.url),JSON.stringify(value)+'\n')
 }else throw Error('batch DIR [worker workers] | report DIR | teams DIR')
}
