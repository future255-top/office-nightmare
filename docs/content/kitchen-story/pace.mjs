import {chapters,reunion} from './campaign.mjs'
import {rescues} from './rescues.mjs'
import {witnesses} from './witnesses.mjs'
import {variants} from './continuity.mjs'
import {bridges} from './bridges.mjs'
import {doors,support,protocol,testimony,threshold} from './architect.mjs'
import {lastError,offer,choice,question,accepted,monday,after,preview,selectCredits,prompts} from './ending.mjs'
import {extras} from './bonuses.mjs'
import {scenes} from './scenes.mjs'
import {stories} from './stories.mjs'
import {talks} from './talks.mjs'
import {ambient} from './ambient.mjs'
import {interactions} from './objects.mjs'
import {cast} from './room.mjs'
export const speech=ss=>ss.flatMap(s=>s.lines.map(l=>l.text))
const fight=(c)=>[c.entry,...(c.stage===1||c.stage===15?[]:[c.phase]),c.win]
const witness=w=>[w.notice,w.face,w.used,w.won]
const end=[lastError,offer,choice,question,accepted,monday,after]
export const groups={
  main:speech([...chapters.slice(0,14).flatMap(fight),reunion,...rescues,...witnesses.flatMap(witness)]),
  kitchen:speech([...bridges.map(b=>b.approach),...scenes]),
  optional:talks.flatMap(q=>[q.question,q.text]),
  personal:speech(stories.flatMap(s=>s.chapters)),
  ambient:speech(ambient),
  objects:interactions.flatMap(o=>[o.text,o.again,o.reaction.text]),
  reactions:speech([...variants,...witnesses.map(w=>w.echo)]),
  finale:[...speech([...fight(chapters[14]),testimony,doors([]),support(cast.slice(0,3),['hex','volt'],'nox'),
    protocol.interrupted,threshold,...end,...selectCredits([])]),prompts.allow,prompts.confirm],
  extraCredits:speech(selectCredits(cast).map(s=>({lines:s.lines.slice(1)}))),
  consequences:[...speech([preview]),prompts.preview,prompts.back],
  secrets:speech(extras),
  alternatives:speech([...witnesses.map(w=>w.unused),doors(['ember']),protocol.resolved,chapters[0].phase])
}
export const introWords=68 // approved 8A selection including the question, no directions
export const words=texts=>texts.reduce((n,t)=>n+(t.match(/[\p{L}\p{N}]+/gu)?.length??0),0)
export const rates=[120,180,240]
export function pages(text,limit=96){
  if(!Number.isInteger(limit)||limit<2)throw Error('Bad limit')
  const out=[]
  while(text.length>limit){
    const i=text.lastIndexOf(' ',limit)
    if(i<=0)throw Error('Cannot wrap word')
    out.push(text.slice(0,i))
    text=text.slice(i+1)
  }
  return [...out,text]
}
export const stats=Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,{
  count:v.length,words:words(v),longest:Math.max(...v.map(t=>t.length)),
  minutes:rates.map(r=>+(words(v)/r).toFixed(2))
}]))
export const core=words([...groups.main,...groups.kitchen,...groups.finale])+introWords
export const whole=Object.values(groups).flat()
export const pool=words(whole)
