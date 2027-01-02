import {readFileSync} from 'node:fs'
import {at,main,mp,bd} from './reference4.mjs'
import {speech,groups,core,words,whole,introWords,rates,pages} from './pace.mjs'
import {exchanges} from './relations4.mjs'
import {map} from './learning-map.mjs'
import {chapters} from './campaign.mjs'
import {testimony} from './architect.mjs'
import {lastError,monday} from './ending.mjs'
import {notebook} from './clues4.mjs'
import {loadingBank} from './loading-guide.mjs'
import {diagnoses} from './loss-guide.mjs'
import {bossBook} from './boss-guide.mjs'
import {signals} from './hydra-guide.mjs'
import {encyclopedia} from './card-guide.mjs'
import {recipesFrom} from './discovery-book.mjs'
import {powers as actions} from './advanced-guide.mjs'
import {sourceChecks} from './check-sources.mjs'
import {time} from './learning-time.mjs'

const read=f=>readFileSync(new URL(at('main','docs/'+f+'.md')),'utf8')
const table=f=>read('simulations/b8-campaign/'+f)
const {heroes}=await main('docs/simulations/b1-heroes.mjs')
const {cards,byId}=await main('docs/simulations/b2-cards.mjs')
const {abilities,limits}=await main('docs/simulations/b3-abilities.mjs')
const {recipes:profileRecipes}=await mp('catalog')
const {achievements}=await mp('achievements'),{documents}=await mp('documents')
const {powers}=await bd('story'),{catalog}=await bd('dialogue')
const tips=await main('docs/loading/tips.mjs'),game=read('loading/herne'),work=read('loading/pracovne')
const data={cards,byId,heroes,abilities,limits,powers,mastery:table('SPECIALIZACIE')}
const recipesSource={cards,base:table('KOMBA'),reward:table('ODMENOVE_KOMBA'),secret:table('TAJNE')}
if(process.argv.includes('--check'))sourceChecks({...data,profileRecipes,tips,game,work,recipesSource})
const bank=loadingBank(tips,game,work)
const project=encyclopedia(data)
const all=tier=>project({stage:15,wins:15,present:heroes.map(h=>h.id),features:{mastery:true},
 owned:Object.fromEntries(cards.map(c=>[c.id,{tier,branch:'A'}]))})
const list=all('III')
const notes=notebook({stage:15,credits:true,seen:[...chapters.map(c=>c.win.id),testimony.id,lastError.id,monday.id]},
 {credits:true,documents:documents.map(x=>x.id),scenes:['ORIGIN']})
const kinds='scope overtime duplicates crystal join records consent protocol finding quota seal copy lock mirror prediction'.split(' ')
const bosses=bossBook(chapters.flatMap(({stage,id:boss})=>[
 {type:'met'},...(stage===1?[]:[{type:'phase',phase:2}]),...(stage===15?[{type:'phase',phase:3}]:[]),
 {type:'mechanic',kind:kinds[stage-1],phase:1},{type:'won'},{type:'exit'}
].map(e=>({...e,boss,stage,source:'commit'}))))
const extra={
 pairs:speech(exchanges),recap:notes.map(n=>n.text),
 guide:map.flatMap(t=>[t.title,t.short,t.long]),
 heroes:list.people.flatMap(h=>[h.name,h.role,h.weakness,h.passive.name,h.passive.text,h.ultimate.name,h.ultimate.text]),
 cards:list.cards.flatMap(c=>[c.name,c.effect,c.condition,c.miss,c.example]).concat(all('I').cards.map(c=>c.effect)),
 branches:list.cards.flatMap(c=>c.branches.flatMap(b=>[b.title,b.detail])),
 powers:actions.flatMap(a=>[powers[a.hero],a.text]),
 recipes:recipesFrom(recipesSource).flatMap(r=>[r.name,...r.order,r.theme,r.condition,r.rule,r.limit]),
 bosses:bosses.flatMap(b=>[b.name,b.first,b.mechanic,b.win,b.story,...b.notes]),
 advice:Object.values(diagnoses).flatMap(d=>Object.values(d)),
 reminders:Object.values(signals(['insufficient','exposed','missedTarget','idleEnd','unusedCharge','missedIntent']).mistakes),
 gameTips:bank[0].map(t=>t.text),workTips:bank[1].map(t=>t.text),
 documents:documents.flatMap(d=>[d.name,d.author,d.body]),badges:achievements.flatMap(a=>[a.name,a.description]),
 combat:speech(catalog)
}
export const corpus=[...whole,...Object.values(extra).flat()]
if(corpus.some(t=>typeof t!=='string'||!t.trim()||pages(t).join(' ')!==t))throw Error('text integrity')
export const counts=Object.fromEntries(Object.entries({...groups,...extra}).map(([k,lines])=>[k,words(lines)]))
const allWords=words(corpus)+introWords
const optional=allWords-core
const repeat=2,minutes=262-57.5,film=5+2.25/60
export const pace=rates.map(speed=>{
 const basic=core/speed,other=optional/speed
 const typical=minutes+film+20+basic+(time.example.words+counts.personal+counts.extraCredits+
   counts.optional/3+counts.objects/4+counts.ambient/8+counts.guide/10)/speed
 return [speed,basic,other,minutes+film+20+basic,typical,minutes+film+20+basic+other].map(n=>+n.toFixed(2))
})
export const summary={core,allWords,optional,minutes,repeat,pace,counts}
if(process.argv.includes('--report'))console.log(JSON.stringify(summary))
