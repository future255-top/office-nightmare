import {cast,visits,objects,layout} from './room.mjs'
import {scenes} from './scenes.mjs'
import {stories} from './stories.mjs'
import {talks} from './talks.mjs'
import {exchanges} from './relations4.mjs'
import {ambient} from './ambient.mjs'
import {interactions} from './objects.mjs'

// B1 permanent HP and B2 ids, in catalog order. Last card is additional.
export const maxHP={chronos:32,aegis:48,ember:28,elixir:34,oracle:30,hex:29,aurora:34,volt:30,nexus:32,nox:27}
export const cards={
  chronos:["chrono-rez","chrono-posun","chrono-prepocet","chrono-uzavierka"],
  aegis:["aegis-validacia","aegis-duplicity","aegis-zaloha","aegis-sklad"],
  ember:["ember-formula","ember-pretazenie","ember-odchylka","ember-makro"],
  elixir:["elixir-obnova","elixir-hodnoty","elixir-korekcia","elixir-autoobnova"],
  oracle:["oracle-vestba","oracle-zle-znamenie","oracle-suhvezdie","oracle-dve-cesty"],
  hex:["hex-zapis-do-knihy","hex-pecat","hex-puta","hex-dodatok"],
  aurora:["aurora-slnecny-kotuc","aurora-usvit","aurora-svetelne-kridla","aurora-novy-den"],
  volt:["volt-vyboj","volt-retazovy-blesk","volt-hromozvod","volt-kondenzator"],
  nexus:["nexus-spojenie","nexus-siet","nexus-pulz","nexus-dvojity-uzol"],
  nox:["nox-obsidian","nox-dve-dyky","nox-ukryt","nox-zhasnutie"],
}
export const contracts=['Home Office','Pracovný deň','Nadčasy']
const chapters=stories.flatMap(x=>x.chapters)
const scripts=[...scenes,...chapters,...ambient,...exchanges]
const script=id=>scripts.find(x=>x.id===id)
const here=(s,x)=>x.visit===s.visit&&x.requires.every(h=>s.present.includes(h))
const validTeam=(team,pool)=>Array.isArray(team)&&team.length===3&&new Set(team).size===3&&
  [...team].every(h=>pool.includes(h))
function requireThat(ok,why='Invalid action') { if(!ok) throw Error(why) }
function remember(list,id) { if(!list.includes(id)) list.push(id) }
function emit(s,type,id,data={}) {
  s.events.push({type,key:[s.id,s.visit,type,id].join('/'),...data})
}
export function create(id,difficulty='Pracovný deň') {
  requireThat(typeof id==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(id)&&contracts.includes(difficulty))
  return {id,initial:difficulty,difficulty,lowest:difficulty,visit:0,phase:'outside',
    rescued:[],present:[],health:{},team:[],owned:{},equipped:{},bonuses:[],
    read:[],notes:[],cursor:{},hits:{},found:[],heard:[],active:null,
    panel:null,muted:false,center:0,events:[],history:[]}
}

function intake(s,c,v) {
  // Permanent changes confirmed by the campaign since the preceding kitchen.
  const allowed=s.present.flatMap(h=>cards[h])
  for(const h of s.present) {
    for(const id of cards[h].slice(0,3)) s.owned[id]??={tier:'I'}
    s.equipped[h]??=cards[h].slice(0,3)
  }
  for(const [id,value] of Object.entries(c.updates??{})) {
    const {tier,branch}=value
    requireThat(allowed.includes(id)&&['I','II','III'].includes(tier),'Invalid card')
    requireThat(tier==='III'?v.win>=9&&['A','B'].includes(branch):branch===undefined)
    const old=s.owned[id]
    requireThat(!old||old.tier.length<=tier.length&&(old.tier!=='III'||old.branch===branch))
    s.owned[id]=tier==='III'?{tier,branch}:{tier}
  }
  if(c.gear){
    for(const h of s.present){
      requireThat(validTeam(c.gear[h],cards[h].filter(id=>s.owned[id])),'Invalid B11 gear')
      s.equipped[h]=[...c.gear[h]]
    }
  }
  if(v.win<9) return
  // B11.5 already settled the reserve. Mirror it once without a second selection.
  if(c.settledReserve){
    const {hero,id}=c.settledReserve
    requireThat(s.present.includes(hero)&&!c.team.includes(hero)&&cards[hero].slice(0,3).includes(id)&&
      s.owned[id]?.tier==='II'&&c.updates?.[id]?.tier==='II'&&!s.bonuses.some(b=>b.win===v.win),'B11 reserve')
    s.bonuses.push({win:v.win,hero,id})
    emit(s,'reserve',v.win,{hero,id,tier:'II'})
    return
  }
  // D2: eligible outside the victorious trio, irrespective of later line-up edits.
  const pool=cast.filter(h=>!c.team.includes(h)).flatMap(h=>
    cards[h].slice(0,3).filter(id=>s.owned[id].tier==='I').map(id=>({hero:h,id})))
  requireThat(pool.length&&Number.isSafeInteger(c.salt)&&c.salt>=0&&
    cast.every(h=>Number.isSafeInteger(c.wins?.[h])&&c.wins[h]>=0&&c.wins[h]<=v.win),'Reserve inputs')
  const min=Math.min(...pool.map(x=>c.wins[x.hero]))
  const tied=pool.filter(x=>c.wins[x.hero]===min)
  const pick=tied[c.salt%tied.length]
  s.owned[pick.id]={tier:'II'}
  s.bonuses.push({win:v.win,...pick})
  emit(s,'reserve',v.win,{...pick,tier:'II'})
}

function enter(s,c) {
  const v=visits[s.visit]
  requireThat(s.phase==='outside'&&v&&c.win===v.win,'Unexpected kitchen')
  const r=c.rescued
  requireThat(Array.isArray(r)&&r.length===v.count-3&&new Set(r).size===r.length&&
    [...r].every(h=>cast.slice(3).includes(h))&&s.rescued.every((h,i)=>h===r[i]),'Invalid rescues')
  s.present=cast.filter((h,i)=>i<3||r.includes(h))
  const required={9:'hex',12:'nox'}[v.win]
  requireThat(validTeam(c.team,s.present)&&(!required||c.team.includes(required))&&
    (v.win>=9||!c.team.includes(r.at(-1))),'Invalid winning team')
  s.rescued=r
  s.team=[...c.team]
  s.visit=v.visit
  s.phase='intro'
  s.center=v.focus
  s.active=scenes[s.visit-1].id
  for(const h of s.present) {
    s.health[h]={hp:maxHP[h],max:maxHP[h],down:false,injured:false}
  }
  emit(s,'recover',v.win,{heroes:[...s.present]})
  intake(s,c,v)
}

export function nextChapter(s,hero) {
  if(!s.present.includes(hero)) return null
  return chapters.find(c=>c.hero===hero&&c.visit<=s.visit&&!s.read.includes(c.id))??null
}
const heardHere=s=>s.heard.filter(id=>script(id).visit===s.visit).length
export function view(s) {
  const v=visits[s.visit-1],free=s.phase==='room'&&!s.active
  const scene=script(s.active)
  const choices=free?stories.map(x=>nextChapter(s,x.hero)).filter(Boolean):[]
  const required=v?.required??null
  return {
    active:scene?.lines[s.cursor[s.active]??0]??null, panel:s.panel,
    people:s.phase==='outside'?[]:layout(s.visit,s.present),
    focus:s.center,required,next:v?.next,
    objects:free?objects:[],talks:free?talks.filter(q=>here(s,q)):[],chapters:choices,
    canLeave:free&&(!required||s.team.includes(required)),
    manage:free,branches:free?Object.keys(s.owned).filter(k=>s.owned[k].tier==='III'):[],
    canChat:free&&!s.panel&&!s.muted&&heardHere(s)<2
  }
}

function finish(s,id) {
  s.active=null
  delete s.cursor[id]
  if(s.read.includes(id)) return
  s.read.push(id)
  if(id.startsWith('IN-')) s.phase='room'
  const story=stories.find(x=>x.chapters.at(-1).id===id)
  if(story) {
    s.notes.push(story.hero)
    emit(s,'story',story.hero,{hero:story.hero,note:story.note,illustration:story.illustration})
  }
}

function inspect(s,object) {
  const o=interactions.find(x=>x.visit===s.visit&&x.object===object)
  requireThat(o,'Unknown object')
  const hits=s.hits[o.id]=(s.hits[o.id]??0)+1
  const special=hits===3&&s.present.includes(o.reaction.speaker)
  const line=special?o.reaction:{speaker:null,text:hits===1?o.text:o.again}
  s.panel={object,hits,line,doc:o.doc}
  emit(s,'inspect',o.id+'-'+hits,{object,visit:s.visit,hits,line,doc:o.doc})
}

// Only normalized, accepted choices belong to the save log. Side effects
// are transient. Restoring a log never republishes rewards or inspections.
export function previewReturn(s,lost) {
  requireThat(s.phase==='outside'&&s.visit>0&&typeof lost==='string'&&lost.trim())
  return {visit:s.visit,revision:s.history.length,lost}
}

function apply(s,c) {
  s.events=[]
  if(c.type!=='ambient'&&c.type!=='mute') s.panel=null
  if(c.type==='enter') return enter(s,c)
  if(c.type==='return') {
    const preview=previewReturn(s,c.lost)
    requireThat(c.confirm===true&&c.revision===preview.revision&&c.visit===preview.visit)
    s.phase='room'
    return
  }
  requireThat(s.phase!=='outside','Outside kitchen')
  if(s.active) {
    const id=s.active,scene=script(id)
    if(c.type==='next') {
      const i=(s.cursor[id]??0)+1
      if(i===scene.lines.length) finish(s,id)
      else s.cursor[id]=i
    } else if(c.type==='skip'&&s.phase==='intro') finish(s,id)
    else if(c.type==='pause'&&s.phase==='room') {
      if(id.startsWith('S-')) finish(s,id)
      else s.active=null
    } else throw Error('Dialogue in progress')
    return
  }
  const v=visits[s.visit-1]
  switch(c.type) {
    case 'dismiss': break
    case 'pan': {
      requireThat(Number.isFinite(c.center)&&Number.isFinite(c.width)&&c.width>0)
      const half=Math.min(1200,c.width/2)
      s.center=Math.max(half,Math.min(2400-half,c.center))
      break
    }
    case 'chapter': {
      const x=chapters.find(k=>k.id===c.id)
      requireThat(x&&(s.read.includes(x.id)||nextChapter(s,x.hero)?.id===x.id),'Chapter locked')
      s.active=x.id
      break
    }
    case 'talk': {
      const q=talks.find(t=>t.id===c.id)
      requireThat(q&&here(s,q),'Unavailable question')
      remember(s.read,q.id)
      s.panel={question:q.id,line:{speaker:q.speaker,text:q.text}}
      emit(s,'reply',q.id,{speaker:q.speaker,text:q.text})
      break
    }
    case 'mute':
      requireThat(typeof c.value==='boolean')
      s.muted=c.value
      break
    case 'ambient': {
      requireThat(view(s).canChat&&Number.isFinite(c.idle)&&c.idle>=(heardHere(s)?30:12))
      const choices=(c.relationships===true?[...ambient,...exchanges]:ambient).filter(a=>here(s,a)&&!s.heard.includes(a.id))
      const pick=choices[(s.visit+heardHere(s)+checksum(s.id)+s.rescued.reduce((n,h,i)=>n+(i+1)*cast.indexOf(h),0))%choices.length]
      requireThat(pick)
      s.heard.push(pick.id)
      s.active=pick.id
      break
    }
    case 'inspect': inspect(s,c.object); break
    case 'document': {
      const x=interactions.find(o=>o.visit===s.visit&&o.object===c.object)
      requireThat(x?.doc&&s.hits[x.id]&&(c.doc===undefined||c.doc===x.doc),'No inspected attachment')
      if(!s.found.includes(x.doc)) {
        s.found.push(x.doc)
        emit(s,'document',x.doc,{source:'kitchen',mode:'campaign',visit:s.visit,object:x.object,doc:x.doc})
      }
      break
    }
    case 'difficulty':
      requireThat(contracts.includes(c.value))
      if(s.difficulty!==c.value) emit(s,'difficulty',s.history.length+1,{mode:'campaign',at:v.win,difficulty:c.value})
      s.difficulty=c.value
      if(contracts.indexOf(c.value)<contracts.indexOf(s.lowest)) s.lowest=c.value
      break
    case 'branch':
      requireThat(Object.hasOwn(s.owned,c.id)&&s.owned[c.id].tier==='III'&&['A','B'].includes(c.value))
      s.owned[c.id].branch=c.value
      break
    case 'team':
      requireThat(validTeam(c.team,s.present)&&(!v.required||c.team.includes(v.required)))
      s.team=c.team
      break
    case 'equip':
      requireThat(s.present.includes(c.hero)&&validTeam(c.cards,cards[c.hero].filter(k=>s.owned[k])))
      s.equipped[c.hero]=c.cards
      break
    case 'leave':
      requireThat(view(s).canLeave,'Missing required hero')
      s.phase='outside'
      emit(s,'departure',v.win,{next:v.next,required:v.required,team:[...s.team]})
      break
    default: throw Error('Unknown action')
  }
}

function accept(s,command) {
  const c=structuredClone(command)
  requireThat(c&&typeof c.type==='string'&&Object.getPrototypeOf(c)===Object.prototype)
  apply(s,c)
  s.history.push(c)
}
export function step(state,command) {
  const s=structuredClone(state)
  accept(s,command)
  return s
}

// Detect accidental edits or truncation. This is not an authentication scheme.
function checksum(text) {
  let n=2166136261
  for(let i=0;i<text.length;i++) n=Math.imul(n^text.charCodeAt(i),16777619)
  return n>>>0
}
export function save(s) {
  const data={format:'C2/1',id:s.id,initial:s.initial,revision:s.history.length,actions:s.history}
  return JSON.stringify({data,check:checksum(JSON.stringify(data))})
}
export function restore(json) {
  const {data,check}=JSON.parse(json)
  requireThat(data&&check===checksum(JSON.stringify(data)),'Damaged save')
  requireThat(data?.format==='C2/1'&&Array.isArray(data.actions)&&data.revision===data.actions.length&&
    contracts.includes(data.initial),'Invalid checkpoint')
  const s=create(data.id,data.initial)
  for(const action of data.actions) accept(s,action)
  s.events=[]
  return s
}

// Publish the state only after the caller has durably saved both state and outbox.
export async function confirm(state,command,persist) {
  const s=step(state,command)
  await persist({campaign:s.id,expected:state.history.length,revision:s.history.length,
    visit:s.visit,snapshot:save(s),checkpoint:command.type==='enter'||command.type==='leave',events:structuredClone(s.events)})
  return s
}
