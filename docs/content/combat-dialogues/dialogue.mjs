import {allowPair,relationships} from './relationships.mjs'
import {reward} from './rewards.mjs'
import {secrets} from './adapter.mjs'
import {contextLines} from './context.mjs'
import {heroes,bosses,required,phases} from './roster.mjs'
import {reactionLines} from './reactions5.mjs'
import {chairLines,floorLines} from './voices6.mjs'
import {bossLines} from './bosses.mjs'
import {ultVoices} from './ult-voices.mjs'
import {heroLines} from './heroes.mjs'
import {storyLines} from './story.mjs'
import {pairLines} from './pairs.mjs'
import {architectLines} from './architect.mjs'

import {strategies,windowFor,schedules,reservedTiming,banterBoost} from './timing.mjs'
const VERSION='bd-sk-2'
function freeze(x){
 if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x)}
 return x
}
export const catalog=freeze([...bossLines,...heroLines,...pairLines,...storyLines,...architectLines,...contextLines])
export const deliveryCatalog=freeze([...catalog,...ultVoices])
export const battleCatalog=freeze([...deliveryCatalog,...reactionLines])
export const combatCatalog=freeze([...battleCatalog,...chairLines,...floorLines])
const byId=new Map(combatCatalog.map(x=>[x.id,x]))
const byEvent=new Map()
for(const x of combatCatalog){
 if(!byEvent.has(x.event))byEvent.set(x.event,[])
 byEvent.get(x.event).push(x)
}
const priority={
 floorReply:74,reaction:92,recall:101,narrow:125,down:96,saved:114,alone:112,break:87,turnaround:102,triple:109,loss:1,quit:1,draw:1,limit:1,
 defeated:120,powerUsed:115,phase:110,interrupted:108,secondMiss:107,support:105,
 retry:100,open:100,critical:94,denied:91,mechanic:89,protocolHit:88,repeatForecast:86,
 flaw:85,powerReady:84,ultimate:80,heavy:79,combo:77,rewardCombo:77,blocked:72,firstHit:70,
 cycle:69,forecast:68,charge:68,strike:64,criticalHero:62,danger:60,protect:55,heal:55,hit:50,threat:48
}
const check=ok=>{if(!ok)throw new RangeError('Neplatný vstup bojového dialógu')}
const unique=a=>new Set(a).size===a.length
const pos=n=>Number.isSafeInteger(n)&&n>0
const bytes=x=>JSON.stringify(x)
// Local deterministic tie breaker, independent of the combat RNG.
function index(str,n){
 let value=0
 for(const c of str)value=(Math.imul(value,31)+c.codePointAt(0))>>>0
 return value%n
}
const slot=x=>[x.boss??'-',x.cue??x.event,x.kind,x.phase,...x.lines.map(y=>y.speaker).sort()].join('/')
const memoryMax=48
function choose(options,memory,key){
 if(!options.length)return
 const pool=options.filter(x=>!memory.includes(x.id))
 if(pool.length)return pool[index(key,pool.length)]
 return options.slice().sort((a,b)=>memory.indexOf(a.id)-memory.indexOf(b.id))[0]
}
const positiveEffects=new Set(['hit','protect','heal','strike','heavy','firstHit','protocolHit'])
const actorEvents=new Set(['hit','protect','heal','ultimate','firstHit','heavy','powerReady','powerUsed'])
const recipient=new Set(['protected','healed'])
const buddy={protect:'protected',heal:'healed'}
const reserved=new Set(['forecast','repeatForecast','secondMiss','support','charge','interrupted','protocolHit'])
function eligible(x,e,ctx){
 const {boss,party,phase,alive,mode,attempt,turn}=ctx
 if(x.personal&&(!ctx.personal||ctx.tutorial||ctx.memory.includes(x.id)))return false
 if(x.boss&&x.boss!==boss||x.phase&&x.phase!==phase)return false
 if(x.lines.some(l=>l.speaker!==boss&&!alive.includes(l.speaker)))return false
 if(e.type==='open'&&(attempt!==1||turn!==1))return false
 if(e.type==='retry'&&(attempt===1||turn!==1))return false
 if(e.type==='phase'&&!ctx.changed)return false
 if(e.type==='cycle'&&turn<4)return false
 if(x.event==='floorReply'&&(e.count!==2||ctx.tutorial||!alive.includes(e.actor)))return false
 if(x.cue&&x.cue!==e.cue)return false
 if(x.mechanic&&e.mechanic!==x.mechanic)return false
 if(boss==='architect'){
  if(phase===3&&['mechanic','denied','forecast','repeatForecast','secondMiss'].includes(e.type))return false
  if(x.kind==='architect'&&['mechanic','denied'].includes(e.type)&&e.mechanic!=='prediction')return false
  if(e.type==='support'&&(!heroes.includes(e.ally)||party.includes(e.ally)||x.ally&&x.ally!==e.ally))return false
 }
 if(reserved.has(e.type)&&boss!=='architect')return false
 if(positiveEffects.has(e.type)&&!pos(e.amount))return false
 if(actorEvents.has(e.type)&&!alive.includes(e.actor))return false
 if(['protect','heal'].includes(e.type)&&(!alive.includes(e.target)||e.target===e.actor))return false
 if(['danger','threat','criticalHero'].includes(e.type)&&!alive.includes(e.target))return false
 if(e.type==='rewardCombo'){
  const r=reward(e.recipe)
  if(!r||x.kind==='pair'||r.combo!==e.combo||r.first!==e.first||r.last!==e.last||
    e.actor!==r.last||!alive.includes(r.first)||!alive.includes(r.last))return false
 }
 if(e.type==='combo'){
  if(!alive.includes(e.first)||!alive.includes(e.last)||e.actor!==e.last)return false
  const p=pairLines.find(p=>p.first===e.first&&p.last===e.last&&p.combo===e.combo)
  if(!p||x.kind==='pair'&&p.combo!==x.combo)return false
 }
 if(x.kind==='context'){
  if(!ctx.timing)return false
  const who=x.lines[0].speaker
  if(e.type==='recall')return ctx.recall&&turn===1&&attempt>1
  if(e.type==='down')return party.includes(e.target)&&!alive.includes(e.target)&&ctx.fallen.includes(e.target)
  if(e.type==='saved')return e.target===who
  if(['alone','narrow'].includes(e.type))return alive.length===1&&e.target===who
  if(e.type==='break')return alive.includes(e.actor)
  if(e.type==='triple')return e.recipe===x.recipe&&e.actor===who&&secrets[e.recipe-46].every(id=>alive.includes(id))
  if(e.type==='denied')return e.mechanic===bossLines.find(l=>l.boss===boss&&l.mechanic).mechanic
  if(e.type==='powerUsed')return mode==='story'&&e.actor===x.hero&&alive.includes(x.hero)&&e.power===x.power&&!ctx.usedPower
 }
 if(x.kind==='story'){
  if(mode!=='story'||required[boss]!==x.hero||!alive.includes(x.hero))return false
  if(['powerUsed','powerReady'].includes(e.type)&&
    (e.actor!==x.hero||e.power!==x.power||ctx.usedPower))return false
  if(e.type==='flaw'&&e.actor!==x.hero)return false
 }
 if(x.kind==='hero'){
  const id=x.lines[0].speaker
  if(e.type==='defeated'||e.type==='retry')return true
  if(e.type==='danger')return id!==e.target
  if(e.type==='threat'||e.type==='criticalHero'||recipient.has(x.event))return id===e.target
  return id===e.actor
 }
 return true
}

function select(ctx,events){
 const {boss,seed,attempt,turn,memory,used,spoken,bossCount,heroCount,tutorial}=ctx
 const key=[seed,boss,attempt,turn].join('/')
 const bossLeft=(tutorial?2:4)-bossCount
 const heroLeft=(tutorial?1:2)-heroCount
 const picks=[]
 for(const e of events){
  const occurrence=e.type==='reaction'?'reaction/'+e.cue:e.type==='phase'?'phase/'+ctx.phase:e.type==='rewardCombo'?'combo':e.type
  if(used.includes(occurrence))continue
  const types=[e.type==='rewardCombo'?'combo':e.type]
  if(buddy[e.type])types.push(buddy[e.type])
  if(e.type==='defeated')types.push('victory')
  const candidates=types.flatMap(t=>byEvent.get(t)??[]).filter(x=>eligible(x,e,ctx)&&
    !x.lines.some(l=>spoken.includes(l.speaker)))
  const pick=(kind,filter=()=>true)=>choose(candidates.filter(x=>x.kind===kind&&filter(x)),memory,key+kind+e.type)
  const rank=priority[e.type]
  const offer=(score,...items)=>{
   const groups=items.filter(Boolean)
   if(groups.length)picks.push({score,groups,event:occurrence})
  }
  if(!tutorial){
   const context=pick('context')
   if(context&&(context.boss?bossLeft:heroLeft)&&
     (!['denied','secondMiss','interrupted'].includes(e.type)||index(key+'context',5)<2))offer(rank+1,context)
  }
  if(bossLeft&&heroLeft&&!tutorial){
   const story=pick('story')
   if(story&&(['powerUsed','flaw','phase','defeated'].includes(e.type)||index(key+'story',3)===0))
    offer(rank+2,story)
  }
  if(heroLeft===2&&e.type==='combo'){
   const pair=pick('pair')
   const relation=relationships.find(x=>x.combo===pair?.combo)
   if(pair&&(!ctx.timing?index(key+'pair',5)===0:
     allowPair(ctx,events,pair)&&index(key+'pair',10)<relation.humour+banterBoost(ctx.timing)))offer(reservedTiming(ctx.timing)?90:rank+1,pair)
  }
  let b,h
  if(bossLeft){
   const named=pick('architect',x=>!!x.ally)
   const special=pick('architect',x=>!x.ally)
   const base=pick('boss')
   if(named)b=memory.includes(named.id)?special:named
   else b=special&&(!base||index(key+'special',3)!==0)?special:base
  }
  if(heroLeft)h=pick('hero')
  // The hero who actually landed this hit may answer the boss's reaction.
  if(reservedTiming(ctx.timing)&&b&&!h&&heroLeft&&!heroCount&&turn>=3&&['heavy','firstHit'].includes(e.type)){
   const hit=events.find(t=>t.type==='hit'&&t.actor===e.actor&&t.amount===e.amount)
   if(hit&&!used.includes('hit'))h=choose(byEvent.get('hit').filter(x=>eligible(x,hit,ctx)),memory,key+'reply')
  }
  if(b||h)offer(rank,b,h)
 }
 return picks.sort((a,b)=>b.score-a.score)[0]
}

export function startDialogue(options,history=[]){
 const {boss,party,seed,attempt=1,mode='story',tutorial=false,battleId}=options
 check(bosses.includes(boss)&&Array.isArray(party)&&party.length===3&&unique(party)&&party.every(x=>heroes.includes(x)))
 check(typeof battleId==='string'&&battleId.trim()===battleId&&battleId.length>0&&Number.isSafeInteger(seed)&&pos(attempt))
 check(['story','free'].includes(mode)&&typeof tutorial==='boolean')
 check(Array.isArray(history)&&history.length<=memoryMax&&unique(history)&&history.every(x=>byId.has(x)))
 const config={boss,party:[...party],seed,attempt,mode,tutorial,battleId}
 if(options.timing!==undefined){check(strategies.includes(options.timing)||schedules.includes(options.timing));config.timing=options.timing}
 if(options.personal===true)config.personal=true
 if(options.recall===true)config.recall=true
 const initial=[...history]
 let s={phase:1,turn:0,seq:0,last:-2,bossCount:0,heroCount:0,alive:[...party],spoken:[],used:[],
  memory:[...history],usedPower:false,ended:false}
 const log=[]
 function advance(input){
  const f=structuredClone(input)
  const {seq,turn,phase,alive,events,blocked=false,outcome='active'}=f
  check(f.battleId===battleId&&pos(seq))
  if(seq<=s.seq){check(bytes(log[seq-1])===bytes(f));return []}
  check(seq===s.seq+1&&!s.ended&&pos(turn)&&turn>=s.turn&&(s.seq>0||turn===1))
  check(Number.isInteger(phase)&&phase>=s.phase&&phase<=phases(boss))
  check(Array.isArray(alive)&&unique(alive)&&alive.every(x=>s.alive.includes(x)))
  check(['active','win','loss','draw','quit'].includes(outcome)&&typeof blocked==='boolean')
  check(Array.isArray(events)&&events.every(e=>e&&typeof e.type==='string'&&Object.hasOwn(priority,e.type)))
  check(alive.length>0||['draw','loss','quit'].includes(outcome))
  const changed=phase>s.phase
  const active=outcome==='active'
  const allowed=active?events.filter(e=>e.type!=='defeated'):outcome==='win'?[{type:'defeated'},...events.filter(e=>e.type==='narrow')]:[]
  const ctx={...config,...s,turn,phase,alive,changed,ratio:f.ratio,fallen:s.alive.filter(id=>!alive.includes(id))}
  const window=blocked?null:config.timing?windowFor(ctx,allowed):turn-s.last>=2?allowed:null
  const choice=window?select(ctx,window):null
  const next={...s,turn,phase,seq,alive:[...alive],ended:!active}
  if(blocked)next.last=turn
  if(events.some(e=>e.type==='powerUsed'&&byEvent.get('powerUsed').some(x=>eligible(x,e,ctx))))next.usedPower=true
  let output=[]
  if(choice){
   next.last=turn
   next.used=[...new Set([...s.used,choice.event,...choice.groups.filter(g=>g.event==='hit').map(g=>g.event)])]
   next.memory=[...s.memory]
   output=choice.groups.flatMap(x=>{
    next.memory=next.memory.filter(id=>slot(byId.get(id))!==slot(x))
    next.memory.push(x.id)
    return x.lines
   })
   next.memory=next.memory.slice(-memoryMax)
   const speakers=output.filter(l=>l.speaker!==boss).map(l=>l.speaker)
   next.spoken=[...s.spoken,...speakers]
   next.heroCount+=speakers.length
   next.bossCount+=output.length-speakers.length
  }
  log.push(f)
  s=next
  return output
 }
 return {advance,history:()=>[...s.memory],save:()=>structuredClone({version:VERSION,config,initial,log,state:s})}
}

export function restoreDialogue(snapshot,battleId){
 check(snapshot?.version===VERSION&&snapshot.config?.battleId===battleId&&Array.isArray(snapshot.log))
 const run=startDialogue(snapshot.config,snapshot.initial)
 for(const frame of snapshot.log)run.advance(frame)
 check(bytes(run.save())===bytes(snapshot))
 return run
}
