import test from 'node:test'
import assert from 'node:assert/strict'
import {queryLog,play,finish,append} from './b7-query-log.mjs'
import {toTurn19,endings} from './b7-query-endings.mjs'
import {queryTurn,confirmQueryMove as confirm} from './b7-query-turn.mjs'
import {replayQueryAttempts as read,settleQuery} from './b7-query-retry.mjs'

const reload=x=>JSON.parse(JSON.stringify(x))
const end=['end']
const start=queryLog()
const lost=finish(start,'loss')
const turn=x=>queryTurn(reload(x))

test('B7.4e1 · a preview never pays for a card and duplicate confirmation is rejected',()=>{
 const original=structuredClone(start),view=turn(start)
 const move=view.choices[0].forecast.move,originalMove=[...move]
 view.choices[0].forecast.boss=0
 view.choices[0].cost=0
 const next=confirm(start,reload(view.cursor),move)
 assert.deepEqual(next,play(start,[move]))
 assert.deepEqual(start,original)
 assert.throws(()=>confirm(next,view.cursor,move),/história/)
 assert.throws(()=>confirm(start,{...view.cursor,boss:0},move))
 assert.throws(()=>confirm(start,view.cursor,['v',9]))
 assert.throws(()=>confirm(start,view.cursor,['end','extra']))
 move[0]='invalid'
 view.cursor.ticket.attempt++
 assert.deepEqual(next.events[0].moves,[originalMove])
 assert.equal(next.events[0].ticket.attempt,1)
})

test('B7.4e1 · two branches with the same ticket and action count, but different moves',()=>{
 const a=play(start,[['g']]),b=play(start,[['d']])
 const {cursor}=turn(a)
 assert.deepEqual(cursor.ticket,turn(b).cursor.ticket)
 assert.equal(cursor.played.length,turn(b).cursor.played.length)
 assert.throws(()=>confirm(b,cursor,end),/história/)
 const grouped=play(start,[['g'],['d']])
 const split=confirm(a,cursor,['d'])
 assert.deepEqual(turn(grouped),turn(split))
 assert.deepEqual(read(confirm(split,turn(grouped).cursor,end)),read(play(grouped,[end])))
})

test('B7.4e1 · losing, pausing and visiting a challenge cannot expose actions',()=>{
 const list=append(lost,'challenges'),visit=append(list,'select',{boss:4})
 const menu=append(visit,'menu'),back=append(menu,'resume')
 const first=turn(start)
 for(const log of [lost,list,visit,menu,back]){
  const view=turn(log)
  assert.deepEqual([view.choices,view.baseline,view.cursor],[[],null,null])
  assert.throws(()=>confirm(log,first.cursor,end))
 }
 const retry=append(back,'retry'),fresh=turn(retry)
 assert.deepEqual(fresh.choices,first.choices)
 assert.deepEqual(fresh.cursor.played,[])
 assert.throws(()=>confirm(retry,first.cursor,end))
 const revised=append(back,'revise',{team:['oracle','hex','aurora'],reward:null})
 assert.notDeepEqual(turn(revised).choices,fresh.choices)
 assert.throws(()=>confirm(revised,fresh.cursor,end))
})

test('B7.4e1 · draw starts a fresh attempt and victory goes to settlement exactly once',()=>{
 const draw=finish(start,'draw')
 assert.deepEqual(turn(draw).cursor.played,[])
 assert.equal(turn(draw).cursor.ticket.attempt,2)
 assert.throws(()=>confirm(draw,turn(start).cursor,end))
 const win=play(draw,toTurn19.concat(endings.win.slice(0,-1)))
 const {cursor}=turn(win)
 const done=confirm(win,cursor,endings.win.at(-1))
 assert.deepEqual(turn(done),{phase:'victory-pending',cursor:null,baseline:null,choices:[]})
 assert.deepEqual(settleQuery(done),settleQuery(finish(start,'win')))
 assert.throws(()=>confirm(done,cursor,endings.win.at(-1)))
})
