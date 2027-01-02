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
