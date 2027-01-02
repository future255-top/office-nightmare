export const lesson=(id,text)=>({kind:'lesson',id,lines:[{speaker:'record',text}]})
// The forecast is updated after every accepted action, even when no lesson is due.
export function inboxAdvice(f){
 const a=f?.announcement
 if(!a||f.battle.outcome!=='active')return null
 const open=!!f.legal.discard
 const status={open,spam:a.hand.remainingSpam,targets:a.target.map(i=>f.choice.team[i]),forces:[...a.forces]}
 if(a.name==='3a')return {status,tip:lesson('3a','Útok sleduje najvyšší súčet zdravia a štítu. Cieľ sa môže zmeniť. Kartu tu neodhadzuješ.')}
 if(a.name==='Hlásenie o incidente')return {status,tip:open?lesson('incident','Rozhoduje pôvodná ruka. Odhodenie jednej povolenej karty oslabí zásah. Prvá karta či ulti voľbu uzavrie.'):null}
 if(a.spread)return {status,tip:open?lesson('duplicates','Za každú odhodenú kartu ubudne jedna správa. Zvyšné posilnia zásah celého tímu. Po karte či ulti sa voľba uzavrie.'):null}
 return {status,tip:lesson('flood','Duplicitné správy zaberú miesto v ďalšej ruke. Počet vidíš v avíze.')}
}
