import {lesson} from './inbox5.mjs'
export function dashboardAdvice(f){
 const a=f?.announcement
 if(!a||f.battle.outcome!=='active')return null
 const {filter,dax}=f.battle.opening.crystals
 const status={filter,dax,targets:a.playerTargets.slice(),shield:f.battle.heroes.ward,reflected:!!f.last?.result?.reflected}
 let tip
 if(a.name==='4a')tip=lesson('4a','Lúč vychádza z jedného kryštálu. Poškodenie zdroja ho oslabí, zničenie zastaví.')
 else if(!filter&&!dax)tip=lesson('crystal-empty','Oba kryštály sú rozbité. Štít z nich už nečerpá kapacitu.')
 else if(!filter||!dax)tip=lesson('crystal-one','Zostal jeden kryštál. Strop štítu klesol. Prebytok úderu do kryštálu sa na Kolosa neprenesie.')
 else tip=lesson('crystal','Kolosa môžeš zasiahnuť priamo. Filter posilňuje útok na jednotlivca, DAX plošný útok. Oba zvyšujú strop štítu.')
 return {tip,status}
}
