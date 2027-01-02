import {lesson} from './inbox5.mjs'
export function queryAdvice(f){
 const a=f?.announcement,b=f?.battle
 if(!a||b.outcome!=='active')return null
 const status={setAside:b.removed!=null,interrupted:a.interrupted}
 switch(a.name){
  case 'INNER JOIN':return {status,tip:lesson('join','INNER JOIN delí zásah medzi dva ciele. Ak zostal iba jeden hrdina, druhý podiel prepadne.')}
  case '5a':return {status:{...status,owners:b.tactics.actors.length},tip:lesson('5a','DISTINCT počíta rôznych vlastníkov zahraných kariet. Každý oslabí zásah len raz. Ulti sa neráta.')}
  case 'DELETE':return {status,tip:lesson('delete','DELETE odloží poslednú kartu ďalšieho rozdania na jeden ťah. Zabráni tomu zablokovanie aspoň '+a.blockNeeded+' bodov zásahu.')}
  case 'ROLLBACK':return {status:{...status,heal:a.heal},tip:lesson('rollback','ROLLBACK vracia stratené zdravie. Dve akcie za sebou, ktoré uberú zdravie, liečenie zastavia. Viac úderov jednej karty je jedna akcia.')}
  default:return null
 }
}
