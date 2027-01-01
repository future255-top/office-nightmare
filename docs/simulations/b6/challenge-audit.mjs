import assert from 'node:assert/strict'
import * as keeper from '../b4/keeper.mjs'
import * as hydra from '../b4/hydra.mjs'
import {bossIds} from './fragments.mjs'
import {challengeCatalog,restoreChallenges} from './challenges.mjs'
import {clears} from './challenge-cases.mjs'
import {prepare, settle, claim, json, battle} from './challenge-fixtures.mjs'

// A synthetic terminal summary tests settlement one response before credit.
// No claim that an early lethal hit is achievable with those cards.
function early(steps,n){
  const {heroes,state}=json(steps[Math.max(0,n-1)])
  return [...steps.slice(0,n),{heroes:{...heroes,boss:0,turn:n+1},state:{...state,turn:n+1}}]
}
function miss(setup,steps,id){
  if(['hydra-team','keeper-deadline','keeper-overtime'].includes(id)){
    const first=id==='hydra-team'
    const run=battle(setup,first?hydra:keeper,first?{hp:{ember:0}}:{})
    const end=first?1:id==='keeper-deadline'?8:3
    for(let i=1;i<=end;i++){
      const b=run.current
      if(i===end){b.heroes.boss=1;b.heroes.fire=[1]}
      b.heroes.team.forEach(h=>h.shield=h.hp?30:0)
      b.heroes.energy=Number(id!=='keeper-overtime')
      run.impact()
    }
    return run.steps
  }
  for(let n=1;n<steps.length;n++){
    if(settle(setup,early(steps,n)).completed.includes(id))return early(steps,n-1)
  }
  return early(steps,steps.length-1)
}

export function auditBoss(boss){
  const s=prepare(boss), steps=clears[boss](s), goals=challengeCatalog[boss]
  const win=settle(s,steps)
  assert.deepEqual(win.completed,goals.map(g=>g.id))
  assert.equal(win.fragment,boss)
  assert.deepEqual(win.challenges.claimed,[])
  assert.deepEqual(settle(s,json(steps)),win)
  const restored=restoreChallenges(json(win.ledger),json(win.challenges))
  const repeat=settle({...s,ledger:win.ledger},steps,true,restored)
  assert.deepEqual(repeat.completed,[])
  assert.equal(repeat.fragment,null)
  for(const pending of [settle(s,steps,false),settle(s,steps.slice(0,-1))]){
    assert.deepEqual(pending.challenges,s.challenges)
    assert.equal(pending.fragment,null)
  }
  return goals.map(({id})=>{
    const missed=settle(s,miss(s,steps,id))
    assert.equal(missed.outcome,'win',id)
    assert.ok(!missed.completed.includes(id),id)
    assert.equal(claim(missed.ledger,missed.challenges,id).reason,'incomplete')
    const ret=prepare(boss,missed.ledger,json(missed.challenges))
    const result=settle(ret,clears[boss](ret))
    assert.ok(result.completed.includes(id))
    assert.equal(result.fragment,null)
    assert.deepEqual(result.challenges.claimed,[])
    const paid=claim(result.ledger,json(result.challenges),id)
    assert.equal(paid.granted,id)
    assert.equal(claim(result.ledger,json(paid.after),id).reason,'already-claimed')
    assert.equal(claim(win.ledger,restored,id,{campaignId:'other'}).reason,'foreign-campaign')
    return id
  })
}

const rewards={
 hydra:['+1 pri jednom cieli a troch živých','+1 proti štítu','+1 pri úplnom plošnom bloku'],
 keeper:[7,2,3].map(n=>'Presun energie na ťah '+n),
 inbox:['Lacnejšia karta','Drahšia karta','Rovnaká cena'],
 dashboard:['+3 najvyššie HP','Rozdeliť 3 body','+3 najnižšie HP'],
 query:['+3 po inom aktérovi','+3 pri minutí energie','+3 po ulti'],
 sas:['Odstrániť obe opakovania','Uprednostniť postih ceny','Uprednostniť väzbu alebo kombo'],
 meeting:['+2 štít neprítomnému tretiemu','+2 po účasti všetkých','+2 po úplnom bloku'],
 auditor:['Presun k prvému','Presun k nehrajúcemu','Presun k poslednému'],
 hallucination:['Druhá karta','Najlacnejšia karta','Posledná karta'],
 corporate:['Presun 5 zo štítu ≥8','Presun 5 na prázdny štít','Presun 5 pri HP ≤50 %']
}
const risks={
 hydra:['Krehký tím','Skoré zabitie','Plošná obrana'],
 keeper:['Dlhý boj','Minutie energie','Poradie aktérov'],
 inbox:['Chýba odhoditeľná karta','Plošná obrana','Chýba karta cieľa'],
 dashboard:['Načasovanie filtra','Skoré zničenie DAX','Skorý prechod fázy'],
 query:['Rozdelenie štítov','Opakovaný DELETE','Dve akcie po sebe'],
 sas:['Presný blok','Treba najskôr dostať značku','Poradie záznamov'],
 meeting:['Dostupní aktéri','Všetci traja živí','Úmyselná strata kvóra'],
 auditor:['Druhý cyklus','Tri schopnosti aj obrana','Každý ťah cyklu'],
 hallucination:['Treba obe fázy','Rozdanie útočných kariet','SAS môže odpustiť príplatok'],
 corporate:['Presmerovanie rizika','Horenie môže zabiť skôr','Dvere sú len raz']
}
export function table(){
 const rows=bossIds.flatMap(b=>challengeCatalog[b].map(({id,name,goal},i)=>
  '| '+[id,name,goal,rewards[b][i],'prešlo',risks[b][i]].join(' | ')+' |'))
 return ['# B6.QA1 · 30 výziev','',
 'Pri každom bossovi sa všetky tri podarili naraz bez fragmentov pri pevnom rozdaní. Výsledok zahŕňa víťazstvo, neúspech, hranicu, opakovanie, návrat, JSON, samostatné prevzatie a zamietnutie cudzej alebo nezaslúženej odmeny. Odmeny sú pracovné varianty.',
 '',
 'Hranicou je posledný krok pred výhrou a pri 27 cieľoch aj syntetické ukončenie pred rozhodujúcou odpoveďou. Pri prežití tímu, termíne a Nadčase používame sondy B4 s chýbajúcim hrdinom, ôsmym ťahom alebo nulovou energiou. Presné číselné prahy preverujú testy jednotlivých bossov. Náročnosť pri náhodnom rozdaní ani dostupnosť udalostí v klientovi z toho nevyplýva. Pre posledné dve trojice treba odovzdať aj dôkazy o akciách.',
 '',
 '| ID | Výzva | Podmienka | Pracovná odmena | Test | Riziko |','|---|---|---|---|---|---|',...rows,''].join('\n')
}
