import {isDeepStrictEqual as same} from 'node:util'
import {pathToFileURL} from 'node:url'
import {FIRST_RESCUES,routeFor} from '../b1-routes.mjs'
import {models} from './models.mjs'
import {simulate,styles} from './play.mjs'
import {campaign,lineup} from './paths.mjs'

export const version='B8.1h/1'
export const seeds=Object.freeze(Array.from({length:100},(_,i)=>i<50?i+1:10001+i-50))
export const cases=seeds.flatMap(seed=>FIRST_RESCUES.map(rescue=>({seed,rescue})))

function alternative(stop,route,boss,team,choice){
 const sides=lineup(stop,route,boss,true)
 if(same(team,sides))return {team,choice}
 const available=stop.choices?stop.choices(sides):stop.rewards(sides)
 const reward=available.find(c=>same(c,choice))??available[0]??null
 return {team:sides,choice:reward}
}

// Conditions are set by a separate guide, not by inspecting the options'
// future win rates. If the guide stops, later encounters have no observation.
export function measure(seed,rescue,{trace=false}={}){
 const route=routeFor(rescue),matched=[],traces=[]
 const guide=campaign(seed,rescue,'average',{control:true,visit:({boss,stop,team,choice,initial,record})=>{
  const model=models[boss]
  const alt=alternative(stop,route,boss,team,choice)
  const changed=!same(alt.team,team)
  const alternate=changed?model.battle(stop.start(alt.team,alt.choice)):initial
  const trials=styles.map(policy=>{
   const arm=policy==='experimenter'&&changed
   const state=arm?alternate:initial
   const {row,moves}=simulate(boss,state,policy)
   if(trace)traces.push({boss,policy,record:arm?
    model.log((record.entry.kitchen??record.entry)[boss===3?'keeper':models[boss-1].id],alt.team,alt.choice):record,moves})
   return row
  })
  matched.push({boss,choice,changed,alternative:alt.choice,sameReward:same(choice,alt.choice),
   legalTeams:stop.teams.length,hand:initial.heroes.hand,trials})
 }})
 // Genuine first-attempt paths start afresh. A defeat, draw or action cap
 // stops this cohort even when the matched guide later wins a revision.
 const paths=styles.map(style=>{
  const {rows,completed}=campaign(seed,rescue,style)
  return {style,complete:!!completed,rows}
 })
 return {version,seed,rescue,guide:{complete:!!guide.completed,rows:guide.rows},matched,paths,
  ...(trace?{traces,record:guide.record}:{} )}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
 const [first='0',count='1',step='1']=process.argv.slice(2)
 const start=Number(first),n=Number(count),stride=Number(step)
 if(![start,n,stride].every(Number.isSafeInteger)||start<0||n<1||stride<1||
  start+(n-1)*stride>=cases.length)throw Error('Neplatná dávka')
 for(let i=0;i<n;i++){
  const {seed,rescue}=cases[start+i*stride]
  console.log(JSON.stringify(measure(seed,rescue)))
 }
}
