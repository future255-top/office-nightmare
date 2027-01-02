// The gatekeeper treats the incident as a violation, never as a personal mistake.
export const gate={
 start:['Vstup len po kontrole. Aj pre vlastníka kľúča.','Priechod je uzavretý. Sťažnosti prijímam z druhej strany.','Ešte krok a spíšeme porušenie.'],
 retry:['Opakovaný vstup. Predložte nové povolenie.','Aj cesta späť vedie cez kontrolu.','Zase pri bráne? Platí pôvodný zákaz.'],
 shield:['Ochranný plášť je na mieste.','Obvod som uzavrel podľa predpisu.','Zapínam ochranu. Výnimky počkajú vonku.'],
 attack:['Priestupok postupujem zásahovej službe. Sebe.','Prechádzam na aktívnu ochranu.','Ďalšie varovanie má už plnú silu.'],
 repair:['Začínam opravu. Dočasný priechod nepovoľujem.','Údržba preberá bránu. Ja ostávam na stráži.','Počas opravy platí zákaz vstupu dvojnásobne.'],
 one:['Kontrola sa týkala jedného preukazu.','Jednotlivý priestupok, jednotlivý zásah.','Výzva mala jediného adresáta.'],
 area:['Vlna prešla celým kontrolným pásmom.','Plošná kontrola vybavená jedným úkonom.','Spoločný priestupok si vyžiadal spoločnú previerku.'],
 '8a':['Karanténa je v zázname.','Osobitnú kontrolu som vykonal oddelene.','Na tento prípad sa vzťahuje karanténa.'],
 '8b':['Otvorený port evidujem ako nedovolený vchod.','Aj bočný vstup podlieha kontrole.','Priechod cez port som preveril osobne.'],
 '8c':['Núdzové vypnutie prebehlo podľa smernice.','Vypínač som použil v súlade s predpisom.','Núdzový postup má prednosť pred prevádzkou.'],
 fixed:['Oprava uzavretá. Priechod ostáva uzavretý tiež.','Poškodenú časť som vrátil do služby.','Údržba skončila. Na bráne opäť slúžim ja.'],
 interrupted:['Opravu prerušil nepovolený zásah.','Údržbu pozastavujem. Toto pôjde do hlásenia.','Zásah do opravy je ďalší priestupok.'],
 phase:['Sprísňujem režim na oboch stranách brány.','Odteraz preverujem aj vlastnú hliadku.','Vstupné povolenia podliehajú druhej kontrole.'],
 block:['Váš štít nemá povolenie zastavovať kontrolu.','Zásah ostal na štíte. Spíšem prekážku.','Kto schválil takú hrubú prepážku?'],
 low:['Brána praská. Zákaz vstupu stále platí.','Aj posledný pánt podlieha kontrole.','Priechod drží už len na predpisoch.'],
 win:['Brána povolila. Predpis ostáva.','Priechod je voľný. Súhlas som nevydal.','Službu končím. Zákaz tým nezaniká.']
}
