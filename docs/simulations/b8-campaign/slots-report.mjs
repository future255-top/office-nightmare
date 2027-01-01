import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {subset} from './slot-study.mjs'

const key=r=>Object.keys(r.used).join('+')
const result=r=>Number(r.outcome==='win')
function stats(){return {n:0,win:0,baseWin:0,saved:0,lost:0,hp:0,hpChange:0,turns:0,turnChange:0,
 full:0,draw:0,incomplete:0,range:[],life:[]}}
function add(t,r,base){
 t.n++;t.win+=result(r);t.baseWin+=result(base)
 t.saved+=Number(result(r)>result(base));t.lost+=Number(result(r)<result(base))
 t.draw+=Number(r.outcome==='draw');t.incomplete+=Number(r.outcome==='incomplete')
 t.hp+=r.hp;t.hpChange+=r.hp-base.hp;t.turns+=r.turns;t.turnChange+=r.turns-base.turns
 t.full+=Number(r.life.every(Boolean))
 t.range.push(r.turns);t.life.push(r.hp)
}
function update(t,r,base,id){
 add(t,r,base)
 const d=r.used[id]
 t.uses=(t.uses??0)+d.used
 for(const k of ['energy','drawn','exchanged','carried','shield','damage','ward','moved'])
  t[k]=(t[k]??0)+d[k]
 t.penalties=(t.penalties??0)+Number(!!d.penalty)
 t.together=(t.together??0)+Number(d.together.length>0)
}
function describe(list){
 list.sort((a,b)=>a-b)
 const i=Math.floor(list.length/2)
 return [list[0],(list[i]+list[list.length-1-i])/2,list.at(-1)]
}
function finish(t){
 if(t.range){t.range=describe(t.range);t.life=describe(t.life)}
 else for(const val of Object.values(t))if(val&&typeof val==='object')finish(val)
 return t
}
const group=()=>({capacity:{},bosses:{},single:{},marginal:{},goals:{},pairs:{},examples:{}})
function count(g,m,entry){
 const {trials,claims,b}=m,available=new Map(trials.map(t=>[key(t),t]))
 const base=available.get('')
 const n=m.returning?10:b-1
 assert.equal(available.size,1+n+n*(n-1)/2+n*(n-1)*(n-2)/6)
 assert.equal(available.size,trials.length)
 const byBoss=g.bosses[b]??={}
 for(const r of trials){
  const ids=Object.keys(r.used),amount=ids.length
  assert.ok(m.returning||!ids.includes('corporate'))
  add(g.capacity[amount]??=stats(),r,base)
  add(byBoss[amount]??=stats(),r,base)
  for(const id of ids){
   const without=available.get(ids.filter(k=>k!==id).join('+'))
   update(g.marginal[id]??=stats(),r,without,id)
   if(amount!==1)continue
   update(g.single[id]??=stats(),r,base,id)
   if(result(r)!==result(base)){
    const name=result(r)?'saved':'lost'
    g.examples[id+'-'+name]??={...entry,b,original:[base.turns,base.hp],actual:[r.turns,r.hp]}
   }
  }
  if(amount===2){
   const a=available.get(ids[0]),z=available.get(ids[1])
   const p=g.pairs[key(r)]??={n:0,netWins:0,hp:0}
   p.n++;p.netWins+=result(r)-result(a)-result(z)+result(base)
   p.hp+=r.hp-a.hp-z.hp+base.hp
  }
 }
 for(const {goal,arm} of claims){
  const id=key(arm)
  update(g.goals[goal]??=stats(),arm,available.get(id),id)
 }
}
export function report(dir){
 const story=group(),returns=group(),batches=[group(),group()],index=[]
 for(const [i,c] of subset.entries()){
  const raw=readFileSync(join(dir,i+'.json')),d=JSON.parse(raw)
  assert.equal(d.seed,c.seed);assert.equal(d.rescue,c.rescue)
  index.push([d.seed,d.rescue,createHash('sha256').update(raw).digest('hex')])
  for(const [j,m] of d.encounters.entries()){
   assert.equal(m.b,m.returning?10:3+j)
   count(m.returning?returns:story,m,c)
   if(!m.returning)count(batches[c.seed<10000?0:1],m,c)
  }
 }
 return {...finish({story,returns,batches}),index}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(report(process.argv[2])))
