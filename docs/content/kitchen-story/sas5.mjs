import {lesson} from './inbox5.mjs'
export function sasAdvice(f){
 const a=f?.announcement,b=f?.battle
 if(!a||b.outcome!=='active')return null
 const id=i=>i==null?null:b.heroes.team[i].id
 const status={carrier:id(b.opening.macro),marked:id(a.carrier),surcharge:id(b.opening.overflow),
  records:b.opening.minions.filter(Boolean).length,rebound:a.rebound??0}
 let tip=null
 if(a.name==='6a')tip=lesson('6a','Každý živý záznam posilňuje súčet. Za zničené záznamy sa pri odpovedi časť zásahu obráti proti správcovi.')
 else if(status.records)tip=lesson('records','Záznamy sú samostatné ciele. Živé zvýšia súčet. Prebytok zásahu sa na správcu neprenesie.')
 else if(status.surcharge)tip=lesson('overflow','Nositeľ teraz platí za svoje karty viac. Na ulti sa prirážka nevzťahuje.')
 else if(status.carrier)tip=lesson('macro','Makro zostáva na pôvodnom nositeľovi, aj keď sa priamy zásah presunie na kolegu.')
 else if(a.carrier!=null)tip=lesson('carrier','Avízo označuje nositeľa. Úplné pokrytie priameho zásahu zabráni prenosu účinku.')
 return {status,tip}
}
