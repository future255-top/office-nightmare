import {heroes,check,count,unique,recipes,card} from './catalog.mjs'
import {validateSetup,possible} from './archive.mjs'

export const fullHP=team=>team.map(id=>heroes.find(h=>h.id===id).hp)
export const halfHP=team=>fullHP(team).map(x=>Math.ceil(x/2))
export function validHP(team,hp){
 const cap=fullHP(team)
 return Array.isArray(hp)&&hp.length===3&&[...hp].every((v,i)=>count(v)&&v<=cap[i])
}
export const equal=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i])
const distinct=a=>new Set(a).size
const ordered=(ids,seq)=>{
 let n=0
 for(const id of ids)if(id===seq[n])n++
 return n===seq.length
}
// Evaluate committed outcomes supplied by the combat adapter. Never rerun endTurn.
export function summarize(s,r){
 validateSetup(s)
 const {outcome,turns,hp,start,energy,plays,ults,combos,healing,penalties,finish,breaks}=r
 check(['win','loss','draw'].includes(outcome)&&count(turns)&&turns>0&&turns<=10000)
 check(validHP(s.team,hp)&&validHP(s.team,start)&&start.some(Boolean))
 check(['passive','other'].includes(finish)&&count(healing)&&count(penalties))
 check(Array.isArray(energy)&&energy.length===turns&&[...energy].every(count))
 const active=id=>start[s.team.indexOf(id)]>0
 check(Array.isArray(ults)&&[...ults].every(active))
 check(unique(breaks)&&breaks.every(id=>(s.boss==='Admin'?['access','power','wall','watch','heal']:
   s.boss==='Firewall'?['repair']:[]).includes(id)))
 check(Array.isArray(plays)&&Array.isArray(combos))
 const byTurn=new Map(),used=new Set()
 let last=1
 for(const {turn,id} of plays){
   check(count(turn)&&turn>=last&&turn<=turns&&s.deck.some(c=>c.id===id)&&active(card(id).heroId))
   last=turn
   if(!byTurn.has(turn))byTurn.set(turn,[])
   byTurn.get(turn).push(id)
 }
 const available=possible(s.deck)
 for(const {id,turn} of combos){
   const key=turn+'/'+id
   check(available.includes(id)&&!used.has(key)&&ordered(byTurn.get(turn)??[],recipes.find(r=>r.id===id).cards))
   used.add(key)
 }
 const played=plays.map(p=>p.id),actors=played.map(id=>card(id).heroId)
 const wins=outcome==='win',alive=hp.filter(Boolean).length
 check(!wins||alive>0)
 check(hp.every((v,i)=>!v||start[i]>0))
 const rows=[...byTurn.values()]
 return {turns,healing,penalties,alive,ultCount:ults.length,win:wins,
   hits:plays.length,actors:distinct(actors),types:distinct(played),casters:distinct(ults),
   combos:distinct(combos.map(c=>c.id)),breaks:breaks.length,
   peakCards:Math.max(0,...rows.map(a=>a.length)),
   peakActors:Math.max(0,...rows.map(a=>distinct(a.map(id=>card(id).heroId)))),
   extra:played.filter(id=>card(id).kind==='additional').length,
   mastery:played.filter(id=>s.deck.find(c=>c.id===id).tier==='III').length,
   ...Object.fromEntries(s.team.map(h=>['played.'+h,actors.filter(id=>id===h).length]))}
}
