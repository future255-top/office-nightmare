import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {byId} from './b2-cards.mjs'
import {settleMeeting} from './b7-meeting-retry.mjs'
import {auditorCampaigns} from './b7-auditor-entry-check.mjs'
import {prepareAuditor} from './b7-auditor-entry.mjs'

// Repeat with the order reversed. Compare offers per owner, independently
// of their presentation order, against the actual purchases and HP caps.
export function checkReviews(){
 const stats={reviews:0,required:0,maxed:0,substitutes:0,orders:0,wounded:0}
 for(const log of auditorCampaigns()){
  const stop=prepareAuditor(log),{economy,rescued}=settleMeeting(log)
  const participants=economy.wins[6].participants
  for(const trio of stop.teams){
   const normal=stop.review(trio)
   for(const team of [trio,[...trio].reverse()]){
    const v=stop.review(team),choices=stop.rewards(team)
    assert.deepEqual(v.members,team.map(id=>normal.members.find(m=>m.id===id)))
    const returning=team.some(id=>participants.includes(id))
    assert.equal(v.required,choices.length>0)
    assert.equal(v.reason,choices.length?null:returning?'fully-upgraded':'no-returning-winner')
    stats.reviews++
    stats[v.required?'required':returning?'maxed':'substitutes']++
    const grouped=v.members.flatMap(m=>m.options)
    assert.deepEqual(grouped.map(m=>JSON.stringify(m)).sort(),choices.map(m=>JSON.stringify(m)).sort())
    for(const m of v.members){
     if(economy.health[m.id].wound)stats.wounded++
     if(m.status==='maxed'){
      assert.ok(m.equipped.every(c=>c.tier==='II'))
      assert.ok(participants.includes(m.id))
     }
     if(m.id===rescued)assert.equal(m.status,'rescued')
    }
    for(const choice of choices.length?choices:[null]){
     const {first,deck}=stop.start(team,choice)
     assert.deepEqual(first.heroes.team.map(h=>[h.id,h.hp,h.max]),v.members.map(m=>[m.id,m.hp,m.cap]))
     if(choice){
      const equipped=deck.find(c=>c.key===choice.key)
      const recipient=v.members.find(m=>m.id===byId.get(equipped.id).heroId)
      assert.ok(participants.includes(recipient.id))
      assert.equal(recipient.status,'eligible')
      assert.ok(recipient.options.some(q=>q.key===choice.key&&q.replace===choice.replace))
      assert.equal(equipped.tier,choice.kind==='II'?'II':'I')
     }
     stats.orders++
    }
   }
  }
 }
 assert.ok(stats.maxed&&stats.substitutes&&stats.wounded&&stats.required)
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkReviews()))
