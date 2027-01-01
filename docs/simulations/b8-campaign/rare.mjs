import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {campaign} from './paths.mjs'
import {models} from './models.mjs'
import {rebuild,series} from './ledger.mjs'
import {equipped,prepare} from './fragments.mjs'
import {challengeCatalog} from '../b6/challenges.mjs'
import {cardRule,subset} from './slot-study.mjs'

const joins=[[29,'nox'],[31,'nexus'],...[ 'elixir','oracle','hex','aurora'].map(id=>[10035,id])]
function compare(j,initial,b,id,goals){
 const play=g=>{
  const rules=g?cardRule(id,g):{}
  const setup=prepare(b,j,[id],{rules})
  const {outcome,turns,hp,used}=equipped(b,initial,setup)
  return {outcome,turns,hp,activated:used[id].turn,drawn:used[id].drawn,damage:used[id].damage}
 }
 return {team:initial.heroes.team.map(t=>t.id),base:play(),...Object.fromEntries(goals.map(g=>[g.id,play(g)]))}
}
export function extras(){
 const join=[],oracle=[]
 for(const [seed,rescue] of joins){
  const r=campaign(seed,rescue,'average',{control:true,limit:6})
  const prev=series(6,r.record)[4]
  const j=rebuild(5,prev,{claim:true})
  assert.ok(j.challenges.claimed.includes('query-join'))
  const initial=models[6].read(r.record).attempts[0].initial
  join.push({seed,rescue,...compare(j,initial,6,'query',[challengeCatalog.query[0]])})
 }
 for(const {seed,rescue} of subset){
  const r=campaign(seed,rescue,'average',{control:true,limit:9})
  if(r.rows.at(-1).boss!==9||r.rows.at(-1).outcome!=='win')continue
  const j=rebuild(9,r.record,{claim:true})
  const m=models[10],stop=m.prepare(r.record)
  const team=stop.teams.find(t=>t.includes('oracle')&&t.includes('aegis')&&t.includes('ember'))
  const heal=stop.choices(team).find(c=>c.kind==='heal')
  const initial=m.battle(stop.start(team,heal))
  const goals=challengeCatalog.hallucination.filter(g=>j.challenges.claimed.includes(g.id))
  oracle.push({seed,rescue,...compare(j,initial,10,'hallucination',goals)})
 }
 return {join,oracle}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(extras()))
