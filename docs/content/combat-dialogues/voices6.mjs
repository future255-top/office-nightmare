import {line} from './lines.mjs'
// Evidence, never a forecast. A cue can be spent only once in a meeting.
const chair={
 quorum:['Dva hlasy? Prečíslujem body programu.','Rokovať budeme v pôvodnom poradí. Výnimočne.','Máme dosť hlasov. Kto to zapíše?'],
 silence:['Námietku presúvam pred dochádzku.','Mlčanie prijaté. Mením program.','Účasť skontrolujem neskôr. Najprv námietka.'],
 floor:['Slovo už dostali všetci prítomní.','Prezenčnú listinu môžem konečne odložiť.','Každý sa ozval. Nezvyčajne dlhá porada.'],
 answer:['Reakciu na predsedajúceho skráťte do jednej vety.','Odpoveď predsedajúcemu zaevidujem ako dodatok.','Aj po predsedajúcom sa ešte hlásite?'],
 redirect:['Slovo preberá ďalší účastník.','Mením adresáta otázky. Znenie ostáva.','Mikrofón posúvam o miesto ďalej.'],
 sustained:['Námietka obstála. To bol skúšobný bod.','Tento bod uzavriem bez ďalšieho nátlaku.','Dobre. Začíname s čistým záznamom.'],
 pressure:['Na ďalšiu námietku už mám prísnejší meter.','Sprísnenie postupu práve nadobudlo účinnosť.','Ďalší protest pôjde o stupeň vyššie.'],
 paired:['Spoločné stanovisko dvoch účastníkov? Neobvyklé.','Pod jedným bodom vidím dva podpisy.','Spoločný príspevok zaznamenám len raz.'],
 spread:['Zápisnicu dostali viacerí naraz.','Tento bod sa dotkol viacerých oddelení.','Hromadné doručenie má svoje čaro.']
}
export const chairCue=cue=>Object.hasOwn(chair,cue)
export const chairLines=Object.entries(chair).flatMap(([cue,texts])=>texts.map((text,i)=>
 line('chair.'+cue+'.'+(i+1),'boss','meeting','reaction',cue==='paired'||cue==='spread'?2:0,
 ['meeting'],[text],{cue})))

const responses={
 chronos:['Druhý hlas prišiel načas.','Dve sekundy na nesúhlas. Nový rekord.'],
 aegis:['Stojím za tým, čo tu odznelo.','Za štítom ma hádam počuť.'],
 ember:['Aj ja som proti. Nahlas.','Podpíšem sa. Papier radšej odlož.'],
 elixir:['Pridávam hlas. Už sme dvaja.','Dva hlasy. To už je účinná dávka.'],
 oracle:['Vidím dve zdvihnuté ruky.','Predsa sa dá hlasovať aj v prítomnosti.'],
 hex:['Žiadam zapísať aj môj hlas.','Drobným písmom sa môj hlas nezmenší.'],
 aurora:['Aj môj hlas je za zmenu.','Na druhý podpis ešte posvietim.'],
 volt:['Mikrofón funguje. Som proti.','Druhý hlas. Poistky zatiaľ držia.'],
 nexus:['Potvrdzujem spojenie aj druhý hlas.','Pripájam sa. Bez ďalšej pozvánky.'],
 nox:['Počítaj aj mňa.','Ticho mám rada. Súhlas menej.']
}
export const floorLines=Object.entries(responses).flatMap(([actor,variants])=>variants.map((text,i)=>
 line('floor.'+actor+'.'+i,'hero','meeting','floorReply',0,[actor],[text],{tone:i?'dry':'plain'})))
