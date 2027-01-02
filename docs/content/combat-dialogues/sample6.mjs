// Isolated rule replay. No campaign writes and no claim that the alternate deals reached room2.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {rooms,p,start,simulateMeeting,isolated,frame} from './fixtures6.mjs'
import {listen} from './rhythm6.mjs'
const i=Number(process.argv[2]),room=rooms()[i],teams=p.kitchenTeams(room)
assert.equal(teams.length,84)
const sample=[],times=[],clips=[]
for(const seed of [47,40001,60001]){
 for(const [index,team] of teams.entries()){
  if(seed!==47&&index%11!==0)continue
  const a=start(room,team,seed)
  const trial=simulateMeeting(a)
  const rows=isolated(room,a,trial.line)
  const key=[i,seed,team.join('-')].join('/')
  assert.deepEqual(rows.at(-1).after.battle,trial.s,key)
  const talk=listen(rows,{run:key,seed:seed+index})
  assert.deepEqual(frame(room,a,trial.line),rows.at(-1).after,key)
  assert.ok(['loss','win','draw'].includes(trial.s.outcome))
  const {log,stats}=talk
  times.push(...talk.times)
  const gaps=[]
  let prev
  for(const item of log){
   if(!item.lines.length)continue
   if(prev)gaps.push(item.turn-prev)
   prev=item.turn
  }
  const attacks=log.map(x=>x.attack)
  const cues=log.filter(x=>x.lines.length).map(x=>x.reason)
  sample.push({key,seed,roster:team,index,steps:log.length,...stats,gaps,cues,
   a:attacks.includes('7a'),b:attacks.includes('7b')})
  for(const [k,ok] of Object.entries({
   answer:x=>x.attack==='7a'&&x.reason.startsWith('chair.answer.'),
   pair:x=>x.attack==='7b'&&x.reason.startsWith('chair.paired.'),
   spread:x=>x.attack==='7b'&&x.reason.startsWith('chair.spread.'),
   second:x=>x.facts.includes('vote')&&x.reason.startsWith('floor.'),
   silence:x=>x.attack==='7b'&&!x.lines.length&&x.facts.includes('impact')
  })){
   if(clips.some(c=>c.k===k))continue
   const at=log.findIndex(ok)
   if(at>=0)clips.push({k,key,team,at,log})
  }
 }
 console.log(i,seed,sample.length)
}
assert.equal(sample.length,100)
writeFileSync(process.env.BD_DATA+'/sample'+i+'.json',JSON.stringify({sample,times,clips}))
