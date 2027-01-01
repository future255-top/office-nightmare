import {line,rows} from './lines.mjs'
import {required} from './roster.mjs'
export const storyLines=[]
export const powers=Object.freeze({hex:'Právna medzera',aurora:'Svetlo pravdy',nox:'Odhalenie originálu',nexus:'Neoprávnený prístup'})
function story(boss,source){
 const hero=required[boss]
 rows(source,12,2).forEach((texts,i)=>{
  const event=['open','flaw','powerReady','powerUsed','phase','defeated'][i>>1]
  const order=i%2?[hero,boss]:[boss,hero]
  const phase=event==='phase'?2:event==='open'?1:0
  storyLines.push(line('story.'+boss+'.'+event+'.'+(1+i%2),'story',boss,event,phase,order,texts,{hero,power:powers[hero]}))
 })
}
story('auditor',`
Kto vás splnomocnil nahliadnuť do protokolu?|Dátum na ňom. Prišla som ho skontrolovať.
Od brány nesiem vaše obvinenie.|Potom už poznáte číslo konania.
Dátum účinnosti nájdete dole.|Výborne. Priestupok je o deň starší.
Ako sa porušuje budúca smernica?|Predbežne. Kým ju schválime.
Námietku prijímam len podľa platného znenia.|Práve tam je moja právna medzera.
Nechali ste voľné miesto medzi odsekmi.|Na tom chcete postaviť obhajobu?
Túto položku musím stiahnuť.|Vidíte? Aj medzera má právnu váhu.
Právna medzera zabrala. Škrtajte.|Zmenu zaznamenám do prílohy.
V ďalšom kole preverím každú poznámku.|Začnite tou o spätnom dátume.
Druhý spis? Tu sa čísla rozchádzajú.|Každý výpis overovalo iné oddelenie.
Oba výpisy prikladám k správe.|Zaujímavé. Jeden ukazovateľ a dve hodnoty.
Beriem oba výpisy na porovnanie.|Potvrďte mi aspoň prevzatie.
`)
story('kpi',`
Ktorý výpis vám mám premietnuť?|Oba. Chcem vidieť aj ľudí pod čiarou.
Z kontroly mám dva rôzne výsledky.|Na porade používame ten priaznivejší.
Vzorku sme očistili od odchýlok.|Tie odchýlky mali mená.
Prečo tu chýba celé oddelenie?|Kazilo nám cieľový priemer.
Na čo vám bude to svetlo?|Pozriem sa, čo drží váš štít.
Svetlo pravdy mám pripravené.|Na moje výsledky už svieti zelená.
Kam zmizla ochrana za splnený plán?|Rozplynula sa, keď som ukázala celý výkaz.
Svetlo pravdy odkrylo všetkých. Štít je preč.|Také osvetlenie skresľuje výkon!
Teraz budem hodnotiť aj hraničné prípady.|Dobre. Za každým je človek.
Vidím, ako tlačíte na výsledok.|Na konci obdobia je to bežné.
Tie chýbajúce mená vo výkaze nenájdete.|Potom pôjdeme po pôvodných dátach.
Už viem, koho ste vynechali.|Pôvodné tabuľky má archív.
`)
story('replica',`
Ktorý záznam si vyberieš?|Ten, čo sa nehýbe.
Dva originály. Rovnaká sekunda.|Mám výborné načasovanie, však?
Vidíš medzi nimi rozdiel?|Jeden dýcha podľa mňa.
Keď sa pohnem, prepíšeš ho.|Len dolaďujem podobnosť.
Čo teraz urobíš?|Počkám, kým začneš hádať.
Originál už viem odhaliť.|Aspoň mi ukáž postup.
Prečo sa kópia zastavila?|Ukázala som na originál.
Tento cyklus končí bez kópie.|Ani náčrt mi nezostal?
Zvládnem sledovať aj dva pohyby.|Začni vlastným.
Pridávaš ďalšiu predlohu?|Na duet potrebujem dvoch.
Ostal ti pravý záznam. Čo s ním?|Pozriem sa na prístup.
Jediný originál. Prístup má Architekt.|Mne dovolil iba kopírovať.
`)
story('admin',`
Kto vás sem poslal s tým záznamom?|Prišla som overiť, kto mu nastavil práva.
K originálu má prístup jediný účet.|Presne podľa rozhodnutia správcu.
Chybu smie hlásiť iba vlastník.|A overuje ju ten istý človek?
Komu pošlem námietku proti vlastníkovi?|Vlastníkovi. Tak znie postup.
K tej karte už prístup nemáte.|Ešte preverím jednu cestu späť.
Môžem obnoviť spojenie so zadržanou kartou.|Taký prístup je neoprávnený.
Ako sa karta vrátila do ruky?|Zrušila som zámok na pôvodnom spojení.
Karta je späť. Zámok povolil.|Toto obídenie zaradím do hlásenia.
Sprísňujem pravidlá pre celú skupinu.|Tak za skupinu podávam spoločnú námietku.
Stále všetko schvaľuje rovnaký účet?|Výhradné práva zostávajú v platnosti.
O tomto prístupe rozhodoval Architekt.|Ďakujem. Už vieme, komu položiť otázku.
Konečne vidím, kto pridelil oprávnenia.|Moja právomoc sa tu končí.
`)
