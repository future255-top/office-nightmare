import {topics,allowed} from './learning-map.mjs'

// Events are public facts emitted by the host. A suggestion carries no playable ID.
const events={
 opening:['hand','goal'],priceVisible:['energy'],intentVisible:['intent'],
 aimOpened:['target'],allyOpened:['ally'],firstHit:['attack','direct'],
 incoming:['defend'],targets:['area'],protected:['block'],ending:['end'],
 nextTurn:['budget','reset'],chargePaid:['charge'],ultLegal:['ultimate'],
 ultUnavailable:['ultCost'],ultTarget:['ultAim'],ultSpent:['spent'],
 blockedPlay:['whyCard'],costChanged:['cost'],noEnergy:['empty'],
 detailOpened:['detail'],defeat:['retry'],hurt:['hp'],fallen:['down']
}
const proves={
 cardPaid:['hand','energy'],hitConfirmed:['attack'],targetConfirmed:['target'],
 fullBlock:['defend','block'],readIntent:['intent'],ended:['end'],
 usedUltimate:['charge','ultimate','ultAim']
}
const issues={
 insufficient:{id:'energy',text:'Cena presahuje zostávajúcu energiu. Porovnaj tieto dve čísla.'},
 exposed:{id:'defend',text:'Zásah prenikol k zdraviu. V avíze skontroluj aj to, komu hrozí.'},
 missedTarget:{id:'target',text:'Tento cieľ karta neprijíma. Je určená pre jednotlivca, tím alebo bossa?'},
 idleEnd:{id:'end',text:'Ak už nechceš pokračovať v tomto ťahu, môžeš ho ukončiť.'},
 unusedCharge:{id:'charge',text:'Náboj má celý tím spoločný. Pri plnom ukazovateli si pozri cenu ulti.'},
 missedIntent:{id:'intent',text:'Avízo sa po tvojej akcii zmenilo. Teraz ukazuje iný cieľ.'}
}
export const priority=['ultimate','target','defend','charge','phase','intent','end','energy','hand','attack']
export function signals(facts){
  if(!Array.isArray(facts))throw Error('Missing observations')
  const observed=new Set(),mastered=new Set(),mistakes={}
  for(const name of facts){
    for(const id of events[name]??[])observed.add(id)
    for(const id of proves[name]??[]){observed.add(id);mastered.add(id)}
    const issue=Object.hasOwn(issues,name)&&issues[name]
    if(issue){observed.add(issue.id);mistakes[issue.id]=issue.text}
  }
  return {observed:[...observed],mastered:[...mastered],mistakes}
}
export function suggestions(context,learning,signal){
  const knows=new Set([...learning.taught,...learning.mastered,...signal.mastered])
  const skip=new Set(learning.skipped)
  const rank=id=>priority.includes(id)?priority.indexOf(id):priority.length
  return [...new Set(signal.observed)].filter(id=>allowed(id,context)&&!skip.has(id))
    .flatMap(id=>{
      const t=topics.get(id)
      if(!t.needs.every(x=>knows.has(x)))return []
      const reminder=knows.has(id)
      if(reminder&&(!signal.mistakes[id]||learning.repeated.includes(id)||
         t.repeat==='manual'||signal.mastered.includes(id)))return []
      const text=signal.mistakes[id]||t.short
      return [{id,text,reminder,weight:(signal.mistakes[id]?0:20)+rank(id)}]
    }).sort((a,b)=>a.weight-b.weight)
}
export const hydraPolicy={
 quick:'Pri úspešnej akcii zapíš zvládnutie. Nežiadaj jej opakovanie.',
 inefficient:'Vysvetli konkrétne zamietnutie. Z nevyčerpanej energie samotnej nevyvodzuj chybu.',
 exposed:'Použi iba po skutočnom prieniku avizovaného zásahu bez ochrany.',
 skip:'Preskočenú tému nechaj v príručke bez ďalšieho automatického výkladu.',
 defeat:'Po skončení pokusu nechaj priestor jednej doloženej rade, bez potrestania alebo výberu za hráča.'
}
