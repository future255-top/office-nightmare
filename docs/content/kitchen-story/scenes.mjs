import {cast} from './room.mjs'

// Minimum start times. Hold for the reader, then continue with the same spacing.
function scene(visit, opening, script, exit) {
  const lines=script.trim().split('\n').map(row=>{
    const [time,slot,text,direction]=row.split('|')
    return {at:Number(time),speaker:cast[Number(slot)],text,direction}
  })
  return {id:'IN-'+visit,visit,opening,lines,exit}
}
export const scenes=[
scene(1,'Detail dvoch šálok pod jednou tryskou. Cvaknutie. Aegis podkladá Ember pod zápästie utierku.',`
2|2|Káva tečie! Rýchlo, kým si nevypýta pracovný e-mail.|Ember sa úprimne rozosmeje. Para zahmlí záber.
7|1|Najprv mi ukáž tú ruku.|Pokojne jej otočí dlaň. Strih k stolu.
10|2|Funguje. Pozri. Už aj drží kávu.|Pokus o úsmev. Hrnček cinkne o tanierik.
14|1|Tak ju na chvíľu polož.|Aegis zachytí uško. Zvuk stroja dobehne.
18|0|Mal som na rozhodnutie necelé dve sekundy.|Jazda k oknu. Chronos hovorí do svojho odrazu.
22|2|Čo si vtedy videl?|Ember prestane žartovať. Nechá ruku ležať.
25|0|Zelené hlásenie. Potvrdenie, že chodba je prázdna.|Detail lesku v okuliaroch. Chronos sklopí zrak.
30|2|Pýtam sa, či si videl mňa.|Protipohľad bez pohybu. Počuť len dážď.
37|0|Nie.|Chronos sa konečne otočí. Nádych.
40|2|Tak sa nabudúce pozri.|Ember prikývne, no šálku si vezme sama.
`,'Po 44 s širší záber. Obaja zostanú pri stole. Odomknúť voľný pohľad a nástenku.'),
scene(2,'Kvapka do misky. Od praskliny v stene pomaly dolu k studenej káve. Ember potiahne stoličku.',`
2|2|Je tu voľné?|Ticho, bez zvyčajného úškrnu.
5|0|Už desať minút.|Chronos odsunie papiere, pozrie na hodinky a zakryje ich.
9|0|Na chvíľu som nad tým naozaj premýšľal.|Obaja v jednom zábere, tvár v odraze monitora.
13|2|Ja viem.|Sadne si. Šuchot rukáva.
16|0|Vrátiť sa. Urobiť to správne.|Otočí šálku za uško. Hrom v diaľke.
20|2|Aj ja som nad tým premýšľala.|Vyhrnie rukáv. Pohľad na jazvu, potom naňho.
24|2|Len by ma zaujímalo, koľkokrát by sme museli začínať odznova, kým by sme boli dosť dobrí.|Ponechať celý čas na čítanie. Chronos zdvihne oči.
32|1|A kto by povedal, že už stačí?|Jazda k Aegis. Pridŕža odlepený roh oznamu.
36|0|Architekt. Zase by sme sa pýtali jeho.|Chronos sa zarazí. V chladničke cvakne relé.
41|2|Čudné. Vždy sa máme opraviť my.|Zasunie oznam pod šálku, aby sa nekrútil.
45|0|Kávu ti spravím novú. Ak chceš.|Prvý nesmelý úsmev.
49|2|Chcem. A tú svoju už konečne vylej.|Ember mu podá obe šálky. Záber ostáva pri nich.
`,'Po 54 s zvuk dvoch krokov. Vrátiť pohľad na stôl a sprístupniť prípravu na Meeting.'),
scene(3,'Dvere k východu ostávajú otvorené. Hex položí na stôl obe verzie správy. Suchý šelest papiera.',`
2|5|Zaujímavé. Podľa dátumu sme to porušili už zajtra.|Hex ukáže na riadok protokolu. Trpký úsmev.
7|6|Tá istá zmena, ten istý cieľ. Tu sme ho splnili. Tu nie.|Aurora zarovná výpisy proti svetlu.
13|5|Niekto prepísal výsledok a nechal nám obe verzie.|Ťukne na rovnaké číslo správy.
18|6|Vezmem ich ku KPI. Chcem vedieť, čo sa stalo medzi týmito dvoma riadkami.|Aurora zloží listy spolu. Pohyb k dverám sa zastaví.
25|3|Chcem ísť domov.|Detail rúk Elixir na hrnčeku. Úplné ticho.
31|3|Prosím, nech mi teraz nikto nevysvetľuje, prečo by sme mali zostať.|Pohľad k otvorenému východu.
38|1|Aj ja chcem ísť domov.|Aegis si prisadne. Necháva priechod voľný.
45|8|Ak odídeme, zajtra začne odznova. Tentoraz už bude pripravený aj na to, čo sme urobili my.|Nexus ticho k Volt pri kábloch, chrbtom k stolu.
53|7|A keď zostaneme?|Volt pustí kábel. Kamera nájde Oracle v odraze.
57|4|Neviem.|Oracle prvý raz nahlas prizná neistotu. Hlas sa jej zachveje.
62|0|Nebudem od nikoho žiadať, aby sa tam vrátil.|Chronos vstane. Dlhý záber bez hudby.
67|0|Ja tam pôjdem.|Položí na stôl fialový úlomok. Jemné klopnutie.
71|2|V tom prípade sa najskôr nauč otvárať dvere.|Prehodí si šál. Chronos sa pousmeje, ustúpi od dverí.
`,'Do 84 s každý pristúpi sám. Nox posunie stoličku. Aegis počká. Elixir položí hrnček a vstane posledná. Kamera sa vráti k Aurore a príprave na KPI.'),
scene(4,'Jediný výpis položený pri notebooku. Zhasnutie, nábeh núdzového svetla. Ventilátor dobieha.',`
2|9|Už sa nehýbe.|Nox nakloní papier. Druhá ruka v odraze tentoraz chýba.
6|8|Máme originál. Otvoriť ho smie iba Architekt.|Nexus otočí displej k ostatným. Dve krátke pípnutia.
11|5|A kto mu podpísal povolenie?|Hex nadvihne obočie.
15|8|Podpis patrí Administrátorovi. Tam musíme ísť.|Detail riadka s oprávnením. Nexus odtiahne ruky od klávesnice.
20|7|Stačí povedať. Viem odstaviť celé poschodie.|Volt už stojí pri vypínači. Obloha sa rozjasní.
24|2|Veď sa pozri. Poschodie ťa predbehlo.|Ember zdvihne pohľad k zhasnutým svetlám. Hrom.
28|8|Potrebujem, aby tento jeden počítač vydržal.|Ukáže na kontrolku záložného zdroja.
33|7|Ten udržím. Sadni si ku mne.|Volt pritiahne stoličku. Pravidelné tiché pípanie.
37|9|Kto stráži papier?|Nox stále drží výpis za roh.
40|6|Ja. Celý čas ho budeš vidieť.|Aurora položí dlaň na druhý roh, počká na prikývnutie.
45|0|Koľko času ti máme nechať?|Chronos zastaví ruku nad hodinkami.
49|8|Kým poviem, že môžete vojsť. A pôjdeme spolu.|Nexus sa otočí k dverám. Aegis pustí kľučku.
55|1|Dobre. Počkáme na teba.|Pokojný celok. Dážď prehluší posledný tón.
`,'Po 60 s vrátiť záber na Nexus. Odkryť prípravu na Administrátora. Bez automatického odchodu.')
]
