import {cast} from './room.mjs'
import {restore as restoreKitchen} from './kitchen.mjs'
import {chapters,reunion,required} from './campaign.mjs'
import {route,release} from './rescues.mjs'
import {bridges,readExit} from './bridges.mjs'
import {upcoming,witnesses} from './witnesses.mjs'
import {checkTeam,eligible,reaction} from './continuity.mjs'
import {doors,protocol,support,testimony,threshold} from './architect.mjs'
import {lastError,offer,choice,accepted,monday,after,selectCredits,decide,preview,question} from './ending.mjs'

function check(ok){if(!ok)throw Error('Invalid story transition')}
function enqueue(s,...parts){s.queue.push(...parts.filter(Boolean))}
function state(id,first){
  route(first)
  check(typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id))
  return {id,first,stage:1,attempt:1,phase:'select',queue:[],line:0,log:[],
    used:false,phaseSeen:false,reinforced:false,protocolSeen:false,
    team:[],rescued:[],read:[],notes:[],documents:[],powersUsed:[],seen:[],
    decision:null,credits:false,events:[],kitchenActions:[]}
}
export const startStory=(id,first)=>state(id,first)
const battleId=s=>[s.id,s.stage,s.attempt].join(':')
const follow=s=>witnesses.find(w=>w.stage===s.stage+1)
const witness=s=>witnesses.find(w=>w.stage===s.stage)
const room=s=>bridges.find(b=>b.win===s.stage)
export function current(s){
  const block=s.queue[0],free=!block
  const prompt=s.decision===choice.id?['preview','allow']:s.decision===preview.id?['back']:['back','confirm']
  return structuredClone({
    stage:s.stage,revision:s.log.length,mode:free?s.phase:'scene',
    scene:block?{id:block.id,participants:block.participants,direction:block.direction,index:s.line,
      line:block.lines[s.line],offstage:block.offstage}:null,
    decisions:free&&s.decision?prompt:[],required:required[s.stage]??null,
    notice:s.phase==='select'&&(free||block.id===follow(s)?.notice.id)?upcoming(s.stage):null,
    battle:free&&s.phase==='fight'?battleId(s):null,
    reactions:free&&s.phase==='stop'?eligible(s).map(x=>x.id):[],
    kitchen:free&&s.phase==='kitchen'?room(s).visit:null,credits:s.credits
  })
}
function prepare(s){
  s.stage++
  s.phase='select'
  s.team=[]
  s.attempt=1
  resetAttempt(s)
  enqueue(s,follow(s)?.notice)
}
function resetAttempt(s){
  s.used=s.phaseSeen=s.reinforced=s.protocolSeen=false
}
function afterStop(s){
  const b=room(s)
  if(b){
    enqueue(s,b.approach)
    s.phase='kitchen'
  }else prepare(s)
}
function won(s,c){
  const w=witness(s)
  if(s.stage<=7){
    const hero=route(s.first)[s.stage-1]
    check(c.freed===hero)
    s.rescued.push(hero)
  }else check(c.freed===undefined)
  enqueue(s,chapters[s.stage-1].win)
  if(s.stage<=7)enqueue(s,release(s.first,s.rescued))
  if(s.stage===7)enqueue(s,reunion)
  if(w){
    if(s.used)s.powersUsed.push(s.stage)
    else enqueue(s,w.unused)
    enqueue(s,w.won)
  }
  if(s.stage===15){
    enqueue(s,threshold,lastError,offer,choice)
    s.phase='decision'
    s.decision=choice.id
  }else s.phase='stop'
}
function battle(s,c){
  check(c.battle===battleId(s))
  const w=witness(s)
  switch(c.type){
    case 'phase':
      check(s.stage>1&&s.stage<15&&!s.phaseSeen)
      s.phaseSeen=true
      enqueue(s,chapters[s.stage-1].phase)
      break
    case 'power':
      check(w&&c.hero===w.hero&&!s.used&&Array.isArray(c.alive)&&c.alive.includes(w.hero)&&
        c.alive.every(h=>s.team.includes(h)))
      s.used=true
      enqueue(s,w.used)
      break
    case 'doors':
      check(s.stage===15&&!s.phaseSeen)
      s.phaseSeen=true
      enqueue(s,doors(c.unavailable))
      break
    case 'support':
      check(s.stage===15&&s.phaseSeen&&!s.reinforced)
      s.reinforced=true
      enqueue(s,support(s.team,c.pair,c.passive))
      break
    case 'protocol':
      check(s.stage===15&&s.reinforced&&!s.protocolSeen&&['resolved','interrupted'].includes(c.outcome))
      s.protocolSeen=true
      enqueue(s,protocol[c.outcome])
      break
    case 'loss':
      s.phase='select'
      s.team=[]
      s.attempt++
      resetAttempt(s)
      break
    case 'win':
      won(s,c)
      break
    default:check(false)
  }
}
function completeScene(s,c){
  const front=s.queue[0]
  check(c.id===front.id&&(c.type==='skip'||c.type==='next'))
  if(c.type==='next'&&++s.line<front.lines.length)return
  s.line=0
  s.queue.shift()
  if(!s.seen.includes(front.id))s.seen.push(front.id)
  if(front.id===after.id){
    s.credits=true
    s.events.push({type:'ending',key:s.id+'/ending',mode:'campaign',run:s.id,repeats:6})
    s.phase='complete'
  }
}
function apply(s,c){
  check(c&&typeof c.type==='string'&&c.revision===s.log.length)
  s.events=[]
  if(s.queue.length)return completeScene(s,c)
  switch(s.phase){
    case 'select':
      check(c.type==='select')
      checkTeam(s.first,s.stage,c.team)
      s.team=c.team
      s.phase='fight'
      if(s.attempt===1)enqueue(s,chapters[s.stage-1].entry,witness(s)?.face,s.stage===15&&testimony)
      break
    case 'fight':return battle(s,c)
    case 'stop':
      check(c.type==='continue')
      if(c.reaction!==undefined)enqueue(s,reaction(s,c.reaction))
      afterStop(s)
      break
    case 'kitchen':{
      check(c.type==='exit')
      const k=restoreKitchen(c.snapshot)
      check(k.id===s.id&&k.history.at(-1)?.type==='leave'&&s.kitchenActions.every((a,i)=>JSON.stringify(a)===JSON.stringify(k.history[i])))
      const entry=k.history.find(a=>a.type==='enter'&&a.win===s.stage)
      check(entry?.team.length===3&&s.team.every(h=>entry.team.includes(h)))
      const data=readExit(s.first,s.stage,k)
      s.kitchenActions=k.history
      s.read=data.read
      s.notes=data.notes
      s.documents=data.documents
      if(c.echoes===true)enqueue(s,...data.echoes)
      prepare(s)
      break
    }
    case 'decision':{
      check(c.type==='answer')
      const next=decide(s.decision,c.value)
      enqueue(s,next)
      if(next.id===accepted.id){
        s.decision=null
        s.phase='closing'
        enqueue(s,monday,c.echoes===true&&witnesses.find(w=>w.returnAt==='credits').echo,...selectCredits(s.notes),after)
      }else s.decision=next.id
      break
    }
    default:check(false)
  }
}
function record(s,c){
  apply(s,c)
  s.log.push(c)
}
export function advanceStory(state,command){
  const s=structuredClone(state)
  record(s,structuredClone(command))
  return s
}
// Stable replay of decisions, no event publication during restore.
const digest=text=>{
  let value=0
  for(let i=0;i<text.length;i++)value=(Math.imul(value,31)+text.charCodeAt(i))>>>0
  return value
}
export function saveStory(s){
  const data={version:'KS/1',id:s.id,first:s.first,log:s.log}
  return JSON.stringify({data,check:digest(JSON.stringify(data))})
}
export function restoreStory(raw){
  const {data,check:sum}=JSON.parse(raw)
  check(data?.version==='KS/1'&&sum===digest(JSON.stringify(data))&&Array.isArray(data.log))
  const s=state(data.id,data.first)
  for(const command of data.log)record(s,command)
  s.events=[]
  return s
}
export async function commitStory(s,command,persist){
  const next=advanceStory(s,command)
  await persist({campaign:s.id,expected:s.log.length,revision:next.log.length,
    snapshot:saveStory(next),events:structuredClone(next.events)})
  return next
}
// Rebuild only completed scenes from accepted choices. Replays never write to the run.
export function gallery(saved){
  const confirmed=restoreStory(saved)
  const s=state(confirmed.id,confirmed.first)
  const clips=new Map()
  for(const c of confirmed.log){
    const block=s.queue[0]
    record(s,c)
    if(block&&s.queue[0]!==block)clips.set(block.id,block)
  }
  return structuredClone([...clips.values()])
}
// Map by D4 stage, not by a previous simulator key or by lowercasing profile IDs.
const combatIds='hydra keeper inbox dashboard query sas meeting firewall auditor kpi archivist replica admin hallucination architect'.split(' ')
export function combatLink(s){
  const active=current(s).battle
  if(!active)return null
  return {battleId:active,attempt:s.attempt,boss:combatIds[s.stage-1],party:[...s.team],mode:'story'}
}
export function profileStory(s){
  return {phase:s.phase,seen:[...s.seen],notes:[...s.notes]}
}
export function endingEvents(s,slot){
  check([1,2,3].includes(slot))
  return s.events.map(e=>({...e,slot}))
}
