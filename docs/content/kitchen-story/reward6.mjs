import {terminal,admit} from './journal5.mjs'
import {lesson} from './inbox5.mjs'
import {wholeTeam} from './meeting6.mjs'
export function explainChoices(cards,options){
 const index=new Map(cards.map(c=>[c.key,c]))
 return options.map(o=>{
  const c=index.get(o.key)
  const text=o.tier==='II'&&!o.branch?c?.tiers.II.text:
   o.tier==='III'&&['A','B'].includes(o.branch)?o.text:null
  if(!c||!text?.trim())throw Error('Missing campaign description')
  return {choice:structuredClone(o),id:c.id,name:c.name,text}
 })
}
export function rewardGuide(s,x,path){
 const {p,event:e}=x
 if(e.phase!=='free7'||s.mode==='off'||!wholeTeam(s.rescued,s.present))return
 const options=path.meetingRewards(p)
 if(!options.length)return
 const both=options.some(o=>o.tier==='III')
 admit(s,e,lesson(both?'branch7':'level7',instruction(both)))
}
export function rewardPage(s){
 if(!wholeTeam(s.rescued,s.present)||!terminal(s,'ALL-07'))return null
 const both=terminal(s,'branch7')
 return both||terminal(s,'level7')?instruction(both):null
}
function instruction(both){
 return both?'Zvoľ jedno vylepšenie. Karta I prejde na II. Pri prechode z II na III vyber A alebo B. Špecializáciu neskôr zmeníš iba v kuchynke.':
  'Vyber jedno vylepšenie na úroveň II z kariet víťazného tímu.'

}
export function offers(path,cards,p,s){
 if(p.phase!=='free7'||s.phase!==p.phase||s.campaign!==p.campaignNo||!terminal(s,'ALL-07')||
    !wholeTeam(s.rescued,s.present)||p.rescued.map(x=>x.toLowerCase()).join()!==s.rescued.join()||
    s.pending.length||!path.ready(p))return []
 return explainChoices(cards,path.meetingRewards(p))
}
