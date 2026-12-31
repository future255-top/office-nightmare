import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {hallucinationIntent,hallucinationBattle,stepHallucinationFight} from './b7-hallucination.mjs'
import {checkHallucination} from './b7-hallucination-entry-check.mjs'
import {rules,replayHallucinationAttempts as read} from './b7-hallucination-retry.mjs'

export function surrender(initial){
 const moves=[]
 let s=initial
 while(s.outcome==='active'){
  assert.ok(moves.length<60)
  const move=hallucinationIntent(s).pending?['mirror',[]]:['end']
  moves.push(move)
  s=stepHallucinationFight(s,move).state
 }
 assert.equal(s.outcome,'loss')
 return moves
}

export function checkRetries(){
 const stats={losses:0,II:0,NEW:0,empty:0,restarts:0,menu:0,selected:[0,0,0,0,0,0,0,0]}
 let index=0
 checkHallucination((start,entry)=>{
  if(index++%37)return
  const initial=hallucinationBattle(start)
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves:surrender(initial)}]}
  let current=read(log)
  assert.equal(current.phase,'lost')
  assert.deepEqual(current.economy,start.attempt.economy)
  stats.losses++
  stats[entry.reward?.kind??"empty"]++
  function send(type,extra={}){
   log.events.push({type,ticket:current.ticket,...extra})
   current=read(JSON.parse(JSON.stringify(log)))
   assert.deepEqual(current.economy,start.attempt.economy)
  }
  if(stats.losses%12===0){
   send('menu')
   stats.menu++
   send('resume')
  }else if(stats.losses%12===1){
   send('challenges')
   assert.deepEqual(current.pause.bosses,[1,2,3,4,5,6,7,8])
   const boss=Math.floor(stats.losses/12)%8+1
   send('select',{boss})
   assert.equal(current.pause.challenge.boss,boss)
   stats.selected[boss-1]++
   send('resume')
  }
  send('retry')
  assert.equal(current.ticket.attempt,2)
  assert.deepEqual(current.attempts[1].final,initial)
  stats.restarts++
 })
 assert.equal(stats.losses,stats.restarts)
 assert.ok(stats.II&&stats.NEW&&stats.empty&&stats.selected.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkRetries()))
