// Opt-in hypotheses. Rigidity is a fraction of the reaction deliberately withheld.
const data=`
hydra|1a|0.90|Hlasuje za nový prepočet|Považuje tri súhlasy za kontrolu|Opakuje vzorec cez pripravený štít|Na ďalšom A skúsi odkaz|Nechať prvý cyklus pevný
keeper|2a|0.74|Trestá meškanie|Zamieňa aktivitu za rýchlosť|Počíta so zostatkom energie aj po úspore|Pri dvoch živých v II zmení adresáta|Otestovať čitateľnosť druhého Nadčasu
inbox|3a|0.39|Posiela ďalšie oznámenie|Vyberá najlepšie krytého|Znova uprednostní veľký súčet HP a štítu|Po bloku skúsi náhradného adresáta na C|Vysvetliť prepočet adresáta po štíte
dashboard|4a|0.67|Zachraňuje posledný graf|Podceňuje zásah do zdroja|Vystavuje ten istý kryštál|Po výpadku odstaví obnovu|Ukázať väzbu lúča na konkrétny kryštál
query|5a|0.68|Rozdeľuje zásah medzi dva riadky|Zanedbá rôznych aktérov|Zostane pri dvojici po zablokovaní|Pri viacerých podpisoch uprednostní základ|Porovnať výmenu aktérov s obyčajnou obranou
sas|6a|0.86|Spolieha sa na zdedenú dávku|Preceňuje zvyšné záznamy|Trvá na piatom kroku po prerušení|Pri ďalšom súčte môže ponechať základ|Zachovať výstrahu pri fatálnom cieli
meeting|7b|0.42|Podstrčí hlasovanie|Predpokladá mlčanie|Opakuje námietku aj po úplnom bloku|Pri súhre vymení poradie rozpravy|Kontrolovať tlak pri jedinom hovorcovi
firewall|8b|0.76|Zdvojuje kontrolu pri štíte|Verí otvorenému portu|Bráni bránu po strate krytia|Pri prerušení opravy použije kontrolu|Zmerať dĺžku boja po obranných slučkách
auditor|9a|0.79|Hľadá druhý podpis|Zamieňa súhru za priestupok|Pýta si dôkaz od oboch aj pri dobrej súhre|Po bloku môže prejsť na kontrolu dvojice|Porovnať poradie aktérov s Hex
kpi|11a|0.61|Žiada výsledok pred uzávierkou|Ignoruje cenu plánu|Drží cieľ aj pri nedosiahnuteľnej hodnote|Po vyhodnotení okna vyberie nový cieľ|Sledovať zacyklenie pri opakovanom štíte
archivist|10a|0.82|Drží pečať až do uzavretia|Zabudne na cenu opravy|Bráni narušený zväzok|Po rozbití môže žiadať vrátenie spisu|Zachovať vypršanie štítu po ťahu
replica|12a|0.53|Napodobní najnovší dostupný príklad|Oneskorí sa o krok|Vyberie rovnaký typ po predchádzajúcom prerušení|Pri inej vzorke vymení imitáciu|Preveriť prázdnu vzorku pri duete
admin|13c|0.81|Vrství oprávnenia|Zamkne aj vlastnú obranu|Spolieha sa na zámok pred použitím kľúča|Po jeho strate musí zmeniť kontrolu|Porovnať otvorenie zámku s použitím kľúča
hallucination|14b|0.48|Ponúka ďalší odraz|Považuje náhodu za naučené správanie|Skúsi dve kópie aj po odhalení|Po uzavretej úlohe môže zmeniť podobu|Neskrývať správnu stopu na hodinách
architect|15a|0.95|Pripisuje vinu vstupom|Neuzná vlastný omyl|Trvá na chybnej predpovedi|Až povinné dvere alebo protokol menia režim|Zachovať využiteľný opakovaný omyl`
export const profiles=Object.freeze(data.trim().split('\n').map(l=>{
 const [boss,prefer,rigidity,habit,mistake,persist,change,recommendation]=l.split('|')
 return Object.freeze({boss,prefer,rigidity:Number(rigidity),habit,mistake,persist,change,recommendation})
}))
export function adjust(profile,mode,options,chance,last,base,signal){
 if(!profile||mode==='D5'||!options.length||chance>=1||base===last)return chance
 const bias=options.includes(profile.prefer)?.055:-.02
 const step=mode==='voice'?0:mode==='react'?.20:.42
 const delta=step*(1-profile.rigidity)*(signal==='blocked'?1:signal==='combo'?-1:0)
 return Math.max(.02,Math.min(.95,chance+bias+delta))
}
