import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {samples} from './b7-query-cards-check.mjs'
import {queryBattle,stepQueryFight} from './b7-query.mjs'
import {rules,replayQueryAttempts as read} from './b7-query-retry.mjs'

export function surrender(initial){
 let s=initial
 const moves=[]
 while(s.outcome==='active'){
  assert.ok(moves.length<60)
  moves.push(['end'])
  s=stepQueryFight(s,['end']).state
 }
 assert.equal(s.outcome,'loss')
 return moves
}

export function checkRetries(){
 const stats={entries:0,retries:0,II:0,NEW:0,empty:0,visits:[0,0,0,0]}
 samples((start,entry)=>{
  stats.entries++
  if(entry.reward&&stats.entries%10&&stats.entries<=5904)return
  const initial=queryBattle(start)
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves:surrender(initial)}]}
  let current=read(log)
  assert.equal(current.phase,'lost')
  function send(type,data={}){
   log.events.push({type,ticket:current.ticket,...data})
   current=read(JSON.parse(JSON.stringify(log)))
   assert.deepEqual(current.economy,start.attempt.economy)
  }
  if(stats.retries%8===0){
   const boss=Math.floor(stats.retries/8)%4+1
   send('challenges')
   assert.deepEqual(current.pause.bosses,[1,2,3,4])
   send('select',{boss})
   assert.equal(current.pause.challenge.boss,boss)
   send('menu')
   send('resume')
   stats.visits[boss-1]++
  }
  send('retry')
  assert.equal(current.ticket.attempt,2)
  assert.deepEqual(current.attempts.at(-1).initial,initial)
  stats[entry.reward?.kind??'empty']++
  stats.retries++
 })
 assert.equal(stats.entries,5912)
 assert.equal(stats.empty,264)
 assert.ok(stats.II&&stats.NEW&&stats.visits.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkRetries()))
