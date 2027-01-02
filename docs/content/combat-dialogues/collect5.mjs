import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {common,fork} from './fixtures5.mjs'
import {dependencies,stages} from './route5.mjs'
import {observer,modes} from './metrics5.mjs'
import {lineage} from './encounter5.mjs'
const root=process.env.B11_ROOT,api=await dependencies(root),p=api.p
const index=Number(process.argv[2]),stage=index+3,name=stages[index]
const mod=key=>import(pathToFileURL(resolve(root,'v2/live/'+key+'.mjs')))
const replay=(await mod(name.toLowerCase()+(index<2?'-combat':'-rules')))['replay'+name]
const {fightSeed}=await mod('opening-tactics')
const current=p['current'+name]
const packed=JSON.stringify
function chooser(seed){
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const one=a=>a[Math.floor(rand()*a.length)]
 return ({moves,discard})=>{
  if(discard?.eligible.length&&discard.maxDiscard&&rand()<.6)return ['discard',[one(discard.eligible)]]
  const now=moves.filter(([k])=>k!=='end')
  if(!now.length||rand()<.025)return ['end']
  const attack=now.filter(([k,t])=>k.startsWith('!')||['a','u','d','p','x','Hex-2'].includes(k)&&(!t||t==='boss'))
  return one(attack.length&&rand()<.46?attack:now)
 }
}
function run(d,seed,known){
 const choose=chooser(seed),f=fork(api,d,0),moves=[],trace=[]
 const {start}=d,contract=start.difficulty,log=name.toLowerCase()+'Log'
 const control=()=>replay(d.frames[0].battle,contract,fightSeed(47,stage),moves)
 const entry={stage,campaignNo:start.campaignNo,contract,source:'commit',confirmed:true,lineage:lineage(start)}
 let before=null,r,judges
 const invalid=()=>{const old=f.db.getItem(p.checkpoint);assert.equal(f.step(['bogus']).state,null);assert.equal(f.db.getItem(p.checkpoint),old)}
 invalid()
 for(let i=0;i<=300;i++){
  const baseline=control()
  const after=current(f.state)
  if(i&&after.attempt===0&&!after.last&&baseline.battle.outcome==='draw')return null
  assert.ok(after&&after.attempt===0)
  for(const field of Object.keys(baseline))assert.deepEqual(after[field],baseline[field],name+'/'+field)
  assert.deepEqual(JSON.parse(f.db.getItem(p.checkpoint)),f.state)
  assert.deepEqual(f.state[log]?.events??[],moves)
  assert.deepEqual(f.state.claims,start.claims)
  r={...entry,before,after,offset:i,move:moves.at(-1)??null,discoveries:f.state.discoveries}
  if(!i)judges=modes.map(t=>observer(r,t,seed))
  const original=packed([r,f.state])
  const voices=judges.map(g=>{
   const out=g.take(r)
   assert.equal(packed([r,f.state]),original)
   return out.map(l=>l.id)
  })
  trace.push([i,before?.battle.heroes.turn??1,after.announcement?.phase??before.announcement.phase,
   r.move,after.last?.result?.strike?.name??null,after.battle.heroes.boss,after.battle.outcome,voices[1]])
  if(after.battle.outcome!=='active')break
  before=after
  const m=choose(baseline.legal)
  assert.ok(f.step(m).state,packed({name,seed,i,m}))
  moves.push(m)
 }
 assert.ok(['loss','win'].includes(r.after.battle.outcome))
 assert.deepEqual(p.readSave(f.db),f.state)
 if(known.has(packed(moves)))return null
 known.add(packed(moves))
 return {seed,stage,contract,trace,results:judges.map(g=>g.finish(r))}
}
const sample=[]
for(const [c,x] of common().entries()){
 if(process.argv[4]!==undefined&&c!==Number(process.argv[4]))continue
 const d=x.battles[index]
 const known=new Set([packed(d.end[name.toLowerCase()+'Log'].events)])
 let n=0
 for(let k=0;n<Number(process.argv[3]??20)&&k<60;k++){
  const seed=100000*stage+1000*c+97*k+1
  const trial=run(d,seed,known)
  if(trial){sample.push(trial);n++}
 }
 assert.equal(n,Number(process.argv[3]??20))
 console.log(name,c,n)
}
writeFileSync(resolve(process.env.BD_DATA,'set'+index+(process.argv[4]===undefined?'':'-'+process.argv[4])+'.json'),packed(sample))
