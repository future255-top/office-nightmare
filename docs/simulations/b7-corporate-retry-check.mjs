import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {corporateBattle,stepCorporateFight} from './b7-corporate.mjs'
import {checkCorporate} from './b7-corporate-entry-check.mjs'
import {rules,replayCorporateAttempts as read} from './b7-corporate-retry.mjs'

export function surrender(initial){
 const moves=[]
 let s=initial
 while(s.outcome==='active'){
  assert.ok(moves.length<60)
  moves.push(['end'])
  s=stepCorporateFight(s,['end']).state
 }
 assert.equal(s.outcome,'loss')
 return moves
}

export function checkRetries(){
 const stats={losses:0,healed:0,upgraded:0,restarts:0,menu:0,selected:[0,0,0,0,0,0,0,0,0]}
 let index=0
 checkCorporate((start,entry)=>{
  if(index++%39)return
  const initial=corporateBattle(start)
  const log={rules,entry,events:[{type:'play',ticket:start.ticket,from:0,moves:surrender(initial)}]}
  let current=read(log)
  assert.equal(current.phase,'lost')
  assert.deepEqual(current.economy,start.attempt.economy)
  stats.losses++
  stats[entry.kitchen.choice.kind==='heal'?'healed':'upgraded']++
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
   assert.deepEqual(current.pause.bosses,[1,2,3,4,5,6,7,8,9])
   const boss=Math.floor(stats.losses/12)%9+1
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
 assert.ok(stats.healed&&stats.upgraded&&stats.selected.every(Boolean))
 return stats
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)
 console.log(JSON.stringify(checkRetries()))
