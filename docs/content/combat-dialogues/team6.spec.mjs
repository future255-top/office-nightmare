import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rooms,p,start,meetingLines,isolated} from './fixtures6.mjs'
import {heroes} from './roster.mjs'
import {floorLines} from './voices6.mjs'
import {startDialogue} from './dialogue.mjs'
import {config5,project5} from './encounter5.mjs'
import {confirmedLiveFrame} from './events.mjs'
test('BD61 · 30 positions from Elixir and Nox routes, dry and plain, speaker rechecked',()=>{
 const first=rooms()[0],other=JSON.parse(readFileSync(process.env.BD_DATA+'/nox.json'))
 assert.equal(other.route[0],'Nox')
 const covered=new Set()
 for(const id of heroes){
  const room=id==='nox'?other:first
  const trio=p.kitchenTeams(room).find(team=>team.includes(id))
  for(let i=0;i<3;i++){
   const party=trio.filter(h=>h!==id)
   party.splice(i,0,id)
   const {battle}=start(room,party)
   assert.deepEqual(battle.heroes.team.map(t=>t.id),party)
   function say(actor,seed,alive=party,count=2){
    const d=startDialogue({boss:'meeting',battleId:'t',party,seed})
    return d.advance({battleId:'t',seq:1,turn:1,phase:1,alive,events:[{type:'floorReply',actor,count}]})
   }
   const variants=new Set([0,1,2,3].map(seed=>say(id,seed)[0].id))
   assert.deepEqual(new Set(floorLines.filter(g=>variants.has(g.lines[0].id)).map(g=>g.tone)),new Set(['plain','dry']))
   assert.equal(say(id,1)[0].speaker,id)
   assert.deepEqual(say(id,0,party.filter(h=>h!==id)),[])
   assert.deepEqual(say(heroes.find(h=>!party.includes(h)),0),[])
   assert.deepEqual(say(id,1,party,1),[])
   covered.add(id+i)
  }
 }
 assert.equal(covered.size,30)
 assert.equal(p.previewKitchen(first,['chronos','ember','nox']),null)
})
test('BD61 · only speaker two receives the specific reply opportunity',()=>{
 const room=rooms()[1],{team,line}=meetingLines[1],rs=isolated(room,start(room,team),line.slice(0,5))
 const c=config5(rs[0],{run:'t'})
 assert.deepEqual(rs.flatMap(r=>confirmedLiveFrame(c,project5(c,r).packet).events)
  .filter(e=>e.type==='floorReply').map(e=>e.actor),['ember'])
})
