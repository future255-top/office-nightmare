import {cast} from './room.mjs'

// The first character of each utterance is its cast index.
const groups=[
`
2Kto si dal malé espresso?|0Ja.|2Tak ho poď zachrániť. Už tečie tretia šálka.
1Prečo máš na rukáve pečiatku?|2Som vybavená.|0Konečne prvá uzavretá požiadavka.
0Chladnička pípa v intervaloch po piatich sekundách.|1Skús zavrieť dvere.|0Analýza ukončená.
3Čí je ten jogurt vzadu?|2Dátum výroby alebo dátum nástupu?|3Podľa vône už má nárok na dovolenku.
4Niekto o chvíľu rozsype cukor.|1Chytím ho.|4Cukor alebo človeka?
5Na káve stojí, že je pre návštevy.|2Tak zaklopem a prídem ešte raz.
6Na tom skle sa dá kresliť prstom.|0To je tvoja šípka?|6Áno. Ukazuje na čisté poháre.
7Máme tu niekde nabíjačku?|2Vidíš tú dieru v stene?|7To som bola ja?
8Dáme si spoločnú fotku?|1Až keď budeme všetci.|8Dobre. Zatiaľ odložím miesto pri okne.
9V skrinke niečo dýcha.|0Je tam vrecko s kávou.|9Takže sme na tom podobne.
3Mlieko bez laktózy je vľavo.|5A to bez označenia?|3To je farba na stenu.
4Keď sa obzrieš, niečo sa zmení.|6Už vidím. Prestalo kvapkať.|4Podložila som tam špongiu.
7Hej, vieš chytať?|3Čo letí?|7Hrozno!
`,
`
0Máme štyri minúty do porady.|2Tak to ju ešte stihneme zrušiť.|1Najprv nájdime toho, kto ju zvolal.
1Tá prasklina sa predĺžila.|0O koľko?|1O jednu moju dlaň. A už ju tam nedám.
2Vraj sa dnes nepreplácajú nadčasy.|0Dnes je už zajtra.|2Výborne. Tak si píšem dva dni.
3Kto dal citrón do misky pod stropom?|7Ja. Myslela som, že je to voda na pitie.|3Dobre, že sme sa stretli.
4Za stenou sa niekto smeje.|9To je starý záznam.|4Aj tak si ho chvíľu vypočujem.
5Nová smernica zakazuje lepiť oznamy na dvere.|8Kam ju zavesíme?|5Na dvere. Začne platiť od rána.
6Kto dal tú fotku vysušiť na radiátor?|1Bola celá mokrá.|6Ďakujem. Už sa na nej zase vidíme.
7Keby sme tú poradu skrátili na polovicu…|0Ktorú polovicu chceš vynechať?|7Tú s ľuďmi!
8Počula som, že sa bude sťahovať celé oddelenie.|2Kam?|8Podľa vody na podlahe o poschodie nižšie.
9Na chodbe čaká jeden kabát.|3A človek?|9Ten zrejme odišiel načas.
5Máme podpísať prevzatie prázdnej krabice.|0Čo v nej malo byť?|5Úsporné opatrenia.
6Skúsme sa všetci na sekundu usmiať.|2Prečo?|6Chcem si zapamätať aj niečo iné než tie dvere.
3Tvoj čaj je studený.|0Čakal som, kým ti vychladne ten tvoj.|3Tak počkáme spolu na ďalší.
`,
`
5Nález číslo osem. V skrinke chýba téglik.|2Mám ho na hlave.|5Dobre. Mením na nesprávne umiestnený.
6Chýba mi jedna sponka.|9Tú mám ja.|6Na čo?|9Aby sme nestratili druhú.
1Sadneš si ešte na chvíľu?|3Zostaneš pri mne?|1Ak mi urobíš miesto.
0Kto vyrovnal roh tej správy?|7Ja. Žehličkou na vlasy.|0Nebudem sa pýtať, kde si ju našla.
4V hodinách sa niečo pohlo.|5Sekundovka?|4Kiežby.
8Tento stôl je pre ôsmich.|7Dám k nemu druhý.|9Už nás rátaš správne.
2Vonku sa niekto brodí vodou v lakovkách.|6Vidím ho. Nesie nad hlavou pizzu.|2Tak tomu hovorím vedenie ľudí.
3Môžem si vziať ten lístok?|5Je na ňom moje číslo prípadu.|3Na druhú stranu ti napíšem, kedy si máš dať pauzu.
9Ako dlho sa ešte budeš dívať na ten graf?|6Kým na ňom nájdem, čo sa stalo s ľuďmi.|9Posuň sa. Pozrieme sa dve.
7Môžem tie papiere prefotiť?|5Áno. Vypni skrášľovanie.|7Aj na dokumenty?
0Sú tu dva stĺpce s rovnakým názvom.|6Prečítaj mi ten druhý odspodu.|0Aha. Vďaka.
4Pri východe je prievan.|1Zavriem?|4Nechaj. Je príjemné vedieť, že sa dá ísť von.
8Prestala si miešať.|3Už sa rozpustil cukor.|8Pred chvíľou si miešala aj bez neho.
`,
`
8Potrebujem ticho na desať sekúnd.|7Jasné! Odpočítam ti…|9Potichu.
0Na tej veži už svieti iba jedno okno.|2Možno si tam niekto tiež varí kávu.|0Dúfam, že má s kým.
1Držím tie dvere.|8Ešte chvíľu, prosím.|1Mám čas.
3Polož na chvíľu ten papier.|6A ak ho niekto vezme?|9Budem tu sedieť.
5Na záložnom zdroji je nálepka „Nedotýkať sa“.|7Odlúpla sa sama.|5Viem. Práve som to dosvedčila.
4Po hrome príde chvíľka ticha.|2To je predpoveď?|4Prosba.
9Zase sa mi stráca vlastný odraz.|6Vidím ťa aj bez neho.|9Dobre.
7Ak to zhasne, chyť ma za rukáv.|3Už ho držím.|7Aha. Tak preto sa nebojím.
2Nabudúce si obed objednávam až domov.|8Ale veď doma nemáš jedálenský stôl.|2Mám podlahu. A voľný večer.
0Aký je rozdiel medzi originálom a kópiou?|9Originál sa môže rozhodnúť, že neodpovie.
6Čo si si napísala na dlaň?|8Mená. Nech na druhej strane viem, za koho hovorím.|6Pridaj aj svoje.
5Už nemám kam zapisovať pripomienky.|1Hovor. Ja si zapamätám prvú.|3A ja druhú.
8Môžeme vyraziť, keď budete pripravení.|0Kto pôjde posledný?|1Dnes skontrolujeme dvere spolu.
`
]
export const ambient=groups.flatMap((group,i)=>group.trim().split('\n').map((row,j)=>{
  const lines=row.split('|').map(s=>({speaker:cast[Number(s[0])],text:s.slice(1)}))
  return {id:'S-'+(i+1)+'-'+(j+1),visit:i+1,requires:[...new Set(lines.map(l=>l.speaker))],lines}
}))
