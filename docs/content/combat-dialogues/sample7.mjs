import assert from 'node:assert/strict'
import {load,p,save,entry,engine,firewallRules,auditorRules,decision,canWaive,replay} from './fixtures7.mjs'
import {fresh7,choose7} from './selector7.mjs'
const i=+process.argv[2],data=load('base'+i)
const rows=[],times={8:[],9:[]}
function simulate(stage,team,seed,policy,base){
 const a=entry(stage,base,team,seed)
 const m={...(stage===8?firewallRules:auditorRules)(a.difficulty,a.seed),special:()=>[]}
 const core=engine(stage,'C',5,2,m,{play:[],fire:[]},true)
 let s=a.battle
 function frame(last){
  const announcement=m.intent(s),moves=[]
  if(stage===9&&canWaive(s,announcement))moves.push(['end','hex'])
  return {battle:s,attempt:0,announcement,last,legal:{moves}}
 }
 const fs=[frame(null)],line=[]
 while(s.outcome==='active'&&line.length<1024){
  const move=decision(m,s,'average',m.moves(s))
  if(stage===9&&policy==='accept'&&move[0]==='end'&&canWaive(s,m.intent(s))){
   line.push(['end','hex'])
   s=m.prepareEnd(s,line.at(-1),m.intent(s))
  }else line.push(move)
  const out=core.play(s,move)
  s=m.advance(s,out).state
  fs.push(frame({move:line.at(-1),result:out.result}))
 }
 assert.notEqual(s.outcome,'active')
 const end=replay(a,line)
 assert.deepEqual(end.battle,s)
 const log=[],reasons={},events={},texts=[],speakers=[],meanings=[],attacks={}
 let state=fresh7(seed)
 const count=(d,k)=>{if(k)d[k]=(d[k]??0)+1}
 for(const [offset,after] of fs.entries()){
  const r={source:'rules',stage,offset,after,before:fs[offset-1],move:line[offset-1]}
  const t=performance.now()
  const z=choose7(state,r)
  times[stage].push((performance.now()-t)*1000)
  assert.ok(z)
  assert.deepEqual(choose7(state,r),z)
  state=z.state
  const {objection,repair,attack,changed,transition,turn}=z.event
  count(reasons,z.reason)
  count(events,objection)
  count(events,repair)
  count(attacks,attack)
  if(transition)count(events,'transition')
  if(changed)count(events,'changed')
  if(z.lines.length){
   assert.ok(!log.length||turn-log.at(-1).turn>=2)
   assert.equal(after.battle.outcome,'active')
   for(const l of z.lines){
    assert.ok(l.text&&(['firewall','auditor'].includes(l.speaker)||speakable(after,l.speaker)))
    texts.push(l.text)
    speakers.push(l.speaker)
   }
   meanings.push(z.meaning)
   log.push({step:offset,turn,move:r.move,lines:z.lines,meaning:z.meaning})
  }
 }
 const repeats=l=>l.length-new Set(l).size
 const turns=end.turns
 const gaps=log.map((l,j)=>(log[j+1]?.turn??turns+1)-l.turn-1)
 const pairs=log.filter(l=>l.lines.length===2).length
 assert.ok(state.boss<=4&&state.team<=2&&pairs<=1)
 return {i,stage,team,seed,policy,turns,steps:fs.length,outcome:s.outcome,
  hand:a.battle.heroes.hand,line,log,quiet:Math.max(0,...gaps),pairs,events,attacks,
  speakers,meanings,duplicateText:repeats(texts),duplicateMeaning:repeats(meanings),
  boss:state.boss,teamLines:state.team,reasons}
}
function speakable(f,id){return f.battle.heroes.team.some(h=>h.id===id&&h.hp>0)}
for(const stage of [8,9]){
 const {base}=data[stage]
 const teams=stage===8?p.firewallTeams(base):p.auditorPlan(base).teams
 const seen=new Set()
 for(let n=0;seen.size<100&&n<500;n++){
  const team=teams[n%teams.length],seed=4700+i*500+n
  const row=simulate(stage,team,seed,n%3?'accept':'decline',base)
  const signature=JSON.stringify([team,row.hand,row.line])
  if(seen.has(signature))continue
  seen.add(signature)
  rows.push(row)
 }
 assert.equal(seen.size,100)
 console.log(i,stage,seen.size)
}
save('samples'+i,rows)
save('times'+i,times)
