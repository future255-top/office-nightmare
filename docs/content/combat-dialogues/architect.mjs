import {line,rows} from './lines.mjs'
export const architectLines=[]
function phaseLines(phase,events,source){
 rows(source,events.length,3).forEach((group,i)=>group.forEach((text,j)=>{
  const event=events[i]
  architectLines.push(line('a.'+phase+'.'+event+'.'+(j+1),'architect','architect',event,phase,['architect'],[text],['mechanic','denied'].includes(event)?{mechanic:'prediction'}:{}))
 }))
}
phaseLines(1,['open','forecast','mechanic','denied','retry'],`
Kedysi by som vám ponúkol stoličky.|Zostavu som si poznačil. Môžeme začať.|Na vašom mieste by som ocenil poriadok.
Predpoklad vám oznámim vopred.|Pokojne sa rozhodnite sami. Mám to vyrátané.|Môj odhad nájdete v prvej kolónke.
Odmena za presnosť mi právom patrí.|Tento bod môžeme spokojne uzavrieť.|Ďakujem za potvrdenie predpovede.
Zrejme ste neporozumeli pokynom.|Odchýlka vznikla pri odovzdaní údajov.|Výpočet zachovám. Skontrolujte si postup.
Vašu žiadosť o opakovanie prijímam.|Stačí dodržať pôvodné podmienky.|Postup som nechal na vašom stole.
`)
phaseLines(2,['phase','repeatForecast','secondMiss','blocked','combo'],`
Kto nechal tie druhé dvere pootvorené?|Za druhými dverami už nebudem čakať.|Prejdite dverami. Vysvetlenie dodáte neskôr.
Zopakujem to. Tentoraz dávajte pozor.|Ponechávam presne ten istý odhad.|Nebudem meniť správnu predpoveď.
Dvakrát ste porušili rovnaký predpoklad!|Aj druhé meranie ste mi znehodnotili.|Prečo sa zase správate inak?
Odstráňte tú prekážku z merania!|Váš štít mi zadržiava výsledok.|Dosť bolo schovávania za kolegov.
Kto vám dovolil radiť sa medzi sebou?|Rozdelil som vám prácu jednotlivo!|Vaša dohoda mi narúša poradie.
`)
phaseLines(3,['phase','support','charge','interrupted','protocolHit','critical'],`
Na mojom zozname ste stále traja.|Ďalšie mená sem nepatria!|Zavrite tie dvere. Všetky!
Tú pomoc som nikomu neschválil!|Kto sa pripojil spoza môjho stola?|Prestaňte prijímať cudzie podklady!
Posledný protokol zaradí všetko na miesto.|Počas výpočtu sa už nikto nehýbte.|Tento postup sa nedá spochybniť.
Protokol musí bežať. Veď som ho spustil!|To prerušenie sa nestalo.|Vráťte mi ten okamih pred výpadkom!
Vidíte? Protokol má stále pravdu!|Takto to malo dopadnúť od začiatku.|Konečne poslúchate môj výpočet.
Tie čísla tam pred chvíľou neboli.|Nepozerajte sa na ten údaj!|To obrazovka. Určite je to obrazovka.
`)
// Support comes from a confirmed reserve effect. No absent hero speaks.
for(const [ally,text] of Object.entries({
 chronos:'Kto pustil Chronosa k môjmu rozpisu?',
 aegis:'Aegis predsa v tejto trojici chýba!',
 ember:'Aj spoza dverí mi Ember zasahuje do práce?',
 elixir:'S pomocou od Elixir som nerátal. Nemal som prečo!',
 oracle:'Oracle nemá právo dopĺňať moje odhady.',
 hex:'Hex mi zase píše na okraj!',
 aurora:'Nech Aurora prestane osvetľovať tie údaje!',
 volt:'Odkiaľ má Volt ešte spojenie?',
 nexus:'Nexus, okamžite prerušte ten kontakt!',
 nox:'Nox som na zozname nevidel. Nikde!'
}))architectLines.push(line('a.3.support.'+ally,'architect','architect','support',3,['architect'],[text],{ally}))
