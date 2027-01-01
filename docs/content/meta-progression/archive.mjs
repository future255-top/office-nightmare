import {heroes,cards,card,recipes,bosses,modes,check,difficulties,teamOK,unique,knownBoss} from './catalog.mjs'

export function archive(profile){
 const available=profile?.credits===true&&unique(profile.defeated)&&profile.defeated.every(knownBoss)
 return available?{modes:modes.slice(1),bosses:bosses.filter(b=>profile.defeated.includes(b.id)),heroes,difficulties}:null
}
export function defaultDeck(team,tier='I',branch='A'){
 check(teamOK(team))
 return team.flatMap(h=>cards.filter(c=>c.heroId===h&&c.kind==='base').map(({id})=>
   tier==='III'?{id,tier,branch}:{id,tier}))
}
export function legalDeck(team,deck){
 return teamOK(team)&&Array.isArray(deck)&&deck.length===9&&
   deck.every(c=>c&&card(c.id)&&(['I','II'].includes(c.tier)?c.branch===undefined:
        c.tier==='III'&&['A','B'].includes(c.branch)))&&
   unique(deck.map(c=>c.id))&&team.every(h=>deck.filter(c=>card(c.id).heroId===h).length===3)
}
export function possible(deck){
 return recipes.filter(r=>r.cards.every(id=>deck.some(c=>c.id===id))).map(r=>r.id)
}
export function validateSetup({boss,team,deck,difficulty}){
 check(knownBoss(boss)&&legalDeck(team,deck)&&difficulties.includes(difficulty),'Neplatný súboj')
}
export function openFight(profile,{boss,team,deck,difficulty,mode='free'}){
 const a=archive(profile)
 check(a?.modes.includes(mode)&&a.bosses.some(b=>b.id===boss),'Zamknutý archív alebo boss')
 validateSetup({boss,team,deck,difficulty})
 // Projection deliberately drops campaign gear, temporary powers and external state.
 return {mode,boss,team:[...team],difficulty,deck:deck.map(({id,tier,branch})=>
    tier==='III'?{id,tier,branch}:{id,tier})}
}
