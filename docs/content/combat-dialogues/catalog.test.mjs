import test from 'node:test'
import assert from 'node:assert/strict'
import {catalog,startDialogue} from './dialogue.mjs'
import {heroes,bosses,required,phases} from './roster.mjs'
import {pairLines} from './pairs.mjs'
import {trials} from './trials.mjs'
const all=catalog.flatMap(x=>x.lines)
const unique=xs=>assert.equal(new Set(xs).size,xs.length)
test('BD8 · 25 identities, unique groups and text, references and phases',()=>{
 unique([...heroes,...bosses])
 assert.equal(heroes.length,10)
 assert.equal(bosses.length,15)
 assert.equal(all.length,1393)
 unique([...catalog,...all].map(x=>x.id))
 unique(all.map(l=>l.text.normalize('NFC').toLowerCase().replace(/[^\p{L}\p{N}]+/gu,'')))
 for(const g of catalog){
  assert.ok(!g.boss||bosses.includes(g.boss))
  assert.ok(g.phase>=0&&g.phase<=(g.boss?phases(g.boss):1))
  assert.ok(g.lines.length===(['story','pair'].includes(g.kind)?2:1))
  for(const l of g.lines){
   assert.ok(heroes.includes(l.speaker)||bosses.includes(l.speaker)&&l.speaker===g.boss)
   assert.ok(l.text.length<=80&&l.text.split(/\s+/).length<=14)
  }
 }
})
test('BD8 · all solo events in triples, mandatory powers, three registers',()=>{
 for(const b of bosses){
  const groups=catalog.filter(x=>x.kind==='boss'&&x.boss===b)
  assert.equal(groups.length,39)
  for(const event of 'open firstHit strike blocked mechanic denied combo ultimate heavy phase critical defeated retry'.split(' '))
   assert.equal(groups.filter(g=>g.event===(b==='hydra'&&event==='phase'?'cycle':event)).length,3)
  const story=catalog.filter(g=>g.kind==='story'&&g.boss===b)
  assert.equal(story.length,required[b]?12:0)
  for(const x of story)assert.deepEqual(new Set(x.lines.map(l=>l.speaker)),new Set([b,required[b]]))
 }
 for(const h of heroes){
  const lines=catalog.filter(g=>g.kind==='hero'&&g.lines[0].speaker===h)
  assert.equal(lines.length,27)
  assert.equal(new Set(lines.map(x=>x.event)).size,9)
 }
 const extra=catalog.filter(g=>g.kind==='architect')
 assert.ok(extra.length>=45)
 for(const phase of [1,2,3])assert.ok(extra.filter(g=>g.phase===phase).length>=15)
 assert.deepEqual(new Set(extra.map(x=>x.ally).filter(Boolean)),new Set(heroes))
})
test('BD8 · complete unordered pairs with both speaking orders and one combo direction',()=>{
 assert.equal(pairLines.length,90)
 for(const [i,a] of heroes.entries())for(const b of heroes.slice(i+1)){
  const ps=pairLines.filter(p=>p.lines.some(l=>l.speaker===a)&&p.lines.some(l=>l.speaker===b))
  assert.equal(ps.length,2)
  assert.equal(ps[0].combo,ps[1].combo)
  assert.deepEqual(ps[0].lines.map(l=>l.speaker),[ps[0].first,ps[0].last])
  assert.deepEqual(ps[1].lines.map(l=>l.speaker),[ps[0].last,ps[0].first])
 }
})
test('BD8 · every combo pair can speak under valid conditions',()=>{
 for(const p of pairLines.filter(x=>x.id.endsWith('.1'))){
  const {first,last,combo}=p,party=[first,last,heroes.find(h=>h!==first&&h!==last)]
  const seen=new Set()
  for(let seed=1;seed<160&&seen.size<2;seed++){
   const d=startDialogue({boss:'keeper',seed,party,battleId:'b'})
   const result=d.advance({seq:1,turn:1,phase:1,alive:party,battleId:'b',events:[{type:'combo',first,last,combo,actor:last}]})
   if(result[0]?.id.startsWith('pair.'))seen.add(result[0].id)
  }
  assert.equal(seen.size,2,p.combo)
 }
})
test('BD8 · 3600 deterministic event histories and same-frame JSON replay',()=>{
 const r=trials(),n=r.totals.ordinary
 console.log(JSON.stringify(r))
 assert.equal(r.teams,120)
 assert.equal(r.restored,3600)
 assert.equal(r.retries,1800)
 assert.ok(n.normalBoss>=n.runs*0.95&&n.normalHero>=n.runs*0.95)
 assert.ok(n.pair>0&&n.pair<n.runs*0.25)
})
test('BD8 · every authored variant has a reachable trigger',()=>{
 const seen=new Set()
 for(const g of catalog){
  if(g.kind==='context')continue
  if(seen.has(g.id))continue
  const boss=g.boss??'keeper',who=g.lines[0].speaker
  const party=[...new Set([g.hero, ...g.lines.map(x=>x.speaker), ...heroes]
   .filter(x=>heroes.includes(x)&&x!==g.ally))].slice(0,3)
  const [a,b]=party
  const type=({healed:'heal',protected:'protect',victory:'defeated'})[g.event]??g.event
  const e={type,actor:g.hero??a,target:b,amount:2,mechanic:g.mechanic,power:g.power,ally:g.ally??'nox'}
  if(g.event==='threat'||g.event==='criticalHero')e.target=who
  if(g.event==='protected'||g.event==='healed'){e.actor=g.event==='healed'?'elixir':'aegis';e.target=who;party[1]=e.actor;party[2]=heroes.find(h=>h!==who&&h!==e.actor)}
  if(type==='combo'){
   const p=g.kind==='pair'?g:pairLines.find(x=>g.kind==='hero'?x.last===who:true)
   if(!p)assert.fail('unreachable combo '+who)
   Object.assign(e,{first:p.first,last:p.last,actor:p.last,combo:p.combo})
   party.splice(0,3,p.first,p.last,heroes.find(h=>![p.first,p.last].includes(h)))
  }
  const phase=g.phase||1
  for(let seed=0;seed<180&&!seen.has(g.id);seed++){
   const d=startDialogue({boss,party,seed,battleId:'probe',attempt:type==='retry'?2:1},type==='support'&&!g.ally?['a.3.support.nox']:[])
   const advance=(seq,turn,events,outcome='active')=>d.advance({seq,turn,phase,alive:party,battleId:'probe',events,outcome})
   if(type==='cycle')advance(1,1,[])
   const out=advance(type==='cycle'?2:1,type==='cycle'?4:1,[e],type==='defeated'?'win':'active')
   for(const l of out)seen.add(l.id.slice(0,l.id.lastIndexOf('.')))
  }
  assert.ok(seen.has(g.id),g.id)
 }
 assert.equal(seen.size,catalog.filter(g=>g.kind!=='context').length)
})
test('BD9 · compact mobile copy without placeholders or missing punctuation',()=>{
 for(const {text,id} of all){
  const words=text.split(/\s+/).length
  assert.ok(words>=3&&words<=14&&text.length<=64,id)
  assert.match(text,/[.!?…]$/u,id)
  assert.doesNotMatch(text,/\s{2}|[{}<>]|TODO|TBD|\s[,.!?]/u,id)
 }
})
