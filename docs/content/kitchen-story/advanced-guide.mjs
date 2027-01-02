import {required,order} from './campaign.mjs'
import {cast} from './room.mjs'
import {cards as ids} from './kitchen.mjs'
import {topics,allowed} from './learning-map.mjs'

const effects={
  hex:'Zruší jeden príplatok za opakovanie alebo nález v správe. Rozhoduje dostupný zásah.',
  aurora:'Odstráni štít, ktorý súper práve získal za splnenie cieľa. Neodstraňuje ľubovoľný štít.',
  nox:'Zastaví jeden cyklus kopírovania. Samotné prerušenie nepridáva poškodenie.',
  nexus:'Vráti skutočne zablokovanú vrchnú kartu a odstráni zámok prístupu. Kľúč nepridá.'
}
export const powers=Object.entries(required).map(([stage,hero])=>({
  id:'story-'+hero,hero,stage:+stage,boss:order[stage-1].id,text:effects[hero]
}))
export function ability(stage,state,names){
  const row=powers.find(p=>p.stage===stage)
  if(!row||state.mode!=='campaign'||state.stage!==stage||!state.team?.includes(row.hero)||
     !state.present?.includes(row.hero)||!state.revealed?.includes(row.id))return null
  const name=names[row.hero]
  if(!name)throw Error('Missing story ability')
  return {...row,name}
}

// D2/D3 amend conditions. Read titles and quantities from the approved table.
export function specializationRows(cards,markdown){
  const out=[]
  for(const line of markdown.split('\n').filter(l=>l.startsWith('| `'))){
    const [key,name,...branches]=line.split('|').slice(1,-1).map(s=>s.trim())
    const c=cards.find(v=>v.key===key.slice(1,-1))
    if(!c||!ids[c.heroId]?.includes(c.id)||c.name!==name||branches.length!==2)throw Error('Invalid mastery row '+key)
    for(const [i,str] of branches.entries()){
      const match=str.match(/^\*\*(.+?)\*\*\s*–\s*(.+)$/)
      if(!match)throw Error('Unknown mastery format '+str)
      let [,title,detail]=match
      const branch=i?'B':'A'
      if(branch==='B'&&c.key==='a')detail=detail.replace('pri dvojici','pri dvojici alebo po karte iného hrdinu v tomto ťahu')
      if(branch==='B'&&c.key==='u')detail=detail.replace('aspoň dvoch dávok','aspoň jednej dávky')
      if(branch==='B'&&c.key==='h')detail=detail.replace('pri dvojici','pri dvojici alebo hneď po útoku kartou iného hrdinu').replace(/\.$/,'')+'. Len raz za ťah.'
      out.push({id:c.id+':'+branch,hero:c.heroId,card:c.id,branch,title,detail})
    }
  }
  if(out.length!==80||new Set(out.map(x=>x.id)).size!==80)throw Error('Expected 80 branches')
  return out
}
export function branchesFor(rows,id,state){
  const tier=state.owned?.[id]?.tier
  if(!['II','III'].includes(tier)||state.wins<7||!state.features?.mastery||
     !(tier==='III'||state.offered?.includes(id)))return []
  return rows.filter(x=>x.card===id&&state.present.includes(x.hero)).map(x=>({...x}))
}
export function advanced(state,id){
  if(!allowed(id,state)||!state.revealed?.includes(id))return null
  const w=state.stage,room=state.room===true
  const eligible={
    branch:state.features?.mastery&&state.offered?.some(c=>state.owned?.[c]?.tier==='II'),
    variant:state.features?.mastery&&state.offered?.some(c=>state.owned?.[c]?.tier==='II'),
    respec:room&&Object.values(state.owned??{}).some(c=>c.tier==='III'),
    fragment:!!state.fragment,slots:!!state.fragment,
    required:state.mode==='campaign'&&!!required[w+1]&&state.present?.includes(required[w+1]),
    power:state.mode==='campaign'&&!!required[w]&&state.revealed.includes('story-'+required[w])&&state.team?.includes(required[w]),
    temp:state.mode==='campaign'&&!!required[w]&&state.temporary===required[w],
    aid:state.aidOffered===true,arena:state.arenaSeen===true,pressure:state.pressureSeen===true,
    support:w===15&&state.supportArrived===true,protocol:w===15&&state.protocolSeen===true,
    reserveUp:room&&[9,12].includes(state.wins)&&state.reserveGranted===true
  }
  return Object.hasOwn(eligible,id)&&eligible[id]?topics.get(id):null
}
