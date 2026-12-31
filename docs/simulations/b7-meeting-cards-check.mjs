import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId,cards} from './b2-cards.mjs'
import {meetingBattle,meetingMoves,meetingIntent,stepMeetingCard} from './b7-meeting.mjs'
import {checkMeeting} from './b7-meeting-entry-check.mjs'

const byKey=new Map(cards.map(c=>[c.key,c]))
export function choose(s,last=false){
 const moves=meetingMoves(s)
 if(!moves.length)return ['end']
 const ulti=moves.find(m=>m[0].startsWith('!'))
 if(ulti)return ulti
 const key=moves.at(last?-1:0)[0]
 if(byKey.get(key).target==='ally')return [key,meetingIntent(s).target[0]]
 return moves.find(m=>m[0]===key)
}

// The second turn is staged here to isolate rejections from the first deal.
export function checkMeetingCards(){
 const stats={starts:0,casts:0,restricted:0,denied:0,accepted:0}
 checkMeeting(entry=>{
  const s=meetingBattle(entry),copy=structuredClone(s)
  const owner=([key])=>s.heroes.team.findIndex(t=>t.id===byId.get(s.deck.find(c=>c.key===key).id).heroId)
  const all=meetingMoves(s),others=all.filter(m=>owner(m)!==0)
  const a=structuredClone(s)
  a.heroes.turn=a.opening.turn=2
  Object.assign(a.opening,{swapped:false,spoke:[0]})
  const expected=others.length?others:all
  assert.deepEqual(meetingMoves(a),expected)
  stats.starts++
  for(const move of all){
   const {speaker,state}=stepMeetingCard(s,move)
   assert.equal(speaker,owner(move))
   assert.deepEqual(state.opening.spoke,[speaker])
   assert.equal(meetingIntent(state).needed,1)
   stats.casts++
   if(!expected.includes(move)){
    assert.throws(()=>stepMeetingCard(a,move),/poradie/)
    stats.denied++
   }else{
    const b=stepMeetingCard(a,move).state
    const power=11-(b.opening.weak?(b.weakPower??3):0)
    assert.deepEqual(meetingIntent(b).forces,[0,1,2].map(i=>power-(i===0||i===speaker?5:0)))
    stats.accepted++
   }
  }
  if(expected.length!==all.length)stats.restricted++
  assert.deepEqual(s,copy)
 })
 assert.ok(stats.denied&&stats.accepted)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkMeetingCards()))
