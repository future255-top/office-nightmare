import {cast} from './room.mjs'
import {scene} from './campaign.mjs'
import {stories} from './stories.mjs'
const end=(id,title,script,others=[])=>scene('END-'+id,{event:'ending',stage:15,part:id},title,script,others)
export const lastError=end(1,'Posledná chyba. Ten istý výsledok sa objaví sedemkrát. Prvý výpočet a šesť opakovaní.',
 'record VÝSLEDOK NEZMENENÝ.|corporate Znova.|hex To bol siedmy pokus. Aj tá škvrna na šestke je zakaždým rovnaká.|corporate Použili ste pôvodné údaje?|hex Áno.|corporate A kontrolný výpočet?|hex Robili ste ho vy.|corporate Potom niekde nastala chyba.|chronos Áno. Tvoja.')
export const offer=end(2,'Posledná ponuka. Na každom stole svieti zelený výsledok. Stoličky sú priskrutkované k podlahe.',
 'corporate Pozrite, čo som vám pripravil. Nikto sa nemusí báť ďalšieho rána.|aurora Všetko je zelené. Aj výkaz za oddelenie, kde dnes nikto neprišiel.|corporate Každý je na svojom mieste.|nox Ten muž oproti si dolial kávu. Už tretíkrát do plnej šálky.|nexus Sedia vedľa seba celé hodiny. Prečo sa nikto s nikým nerozpráva?|corporate Nemusia si nič vysvetľovať.|ember A kedy sa naposledy niekto zasmial?|corporate Prácu dokončia bez jediného zdržania.|aegis V šatni sú stále všetky kabáty.|nexus Kedy pôjdu domov?|corporate Tu už nikdy nikoho nesklamú.|chronos Aj ja som sa dnes bál povedať, že som zavrel tie dvere.|corporate Vidíš? Ľudia robia chyby.|chronos Áno. My robíme chyby. Ale dokážeme sa z nich poučiť.',cast)
export const choice=end(3,'Obnova systému. Čaká na vedomú voľbu.',
 'record Ako má systém postupovať pri ďalšom ľudskom rozhodnutí?')
export const prompts={preview:'Odstrániť ľudský faktor',allow:'Povoliť chyby',back:'Späť k výberu',confirm:'Potvrdzujem'}
const effects=[
 'Hodiny sa zastavia presne o piatej. Chronos zostane sedieť.',
 'Aegis drží prázdny koniec tácky. Nikto sa k nej nemôže pridať.',
 'Ember dostane vopred napísanú odpoveď. Nemôže ju zmeniť.',
 'Elixir nalieva čaj pre všetkých. Jej šálka chýba.',
 'Oracle má vyplnený každý deň až do konca kalendára.',
 'Hex vidí chybný odsek. Ceruzka po papieri nezanechá stopu.',
 'Aurora pozerá na bezchybný graf bez jediného mena.',
 'Volt stlačí vypínač. Zariadenie sa okamžite zapne.',
 'Nexus má pri stole desať miest a nikoho nemôže pozvať.',
 'Nox otvorí vlastný návrh. V kolónke autora je pomlčka.'
]
export const preview=end('3-preview','Iba náhľad dôsledkov. Všetci ostávajú v uloženom stave.',
 effects.map((text,i)=>({speaker:'record',hero:cast[i],text})),cast)
export const question=end('3-confirm','Druhé potvrdenie, možnosť návratu.',
 'record Výsledky môžu byť nepredvídateľné. Naozaj chcete povoliť chyby?')
export const accepted=end('3-yes','Až po potvrdení.',
 'corporate Robíte chybu!|ember Veď práve.')
export const monday=end(4,'Pondelok ráno. Bratislava po búrke. Všetci desiati v civile. Na stole pri okne je polovica croissantu.',
 'oracle Prší ešte?|volt Už len z dáždnika. Na moje topánky.|aegis Posuniem ho.|chronos Počkajte, ten výkaz ešte neposielajte.|hex Našli niečo na kontrole?|chronos Ja som našiel. Vo vzorci som vynechal posledný riadok. Je to moja chyba.|ember Posuň sa kúsok.|chronos Veď máš svoju poradu.|ember Mám ešte päť minút. Ukáž, pomôžem ti.|chronos Tu. Prejdeme to od začiatku?|ember Jasné.|record Dokonalosť nebola nikdy našou najväčšou silou. Bola ňou schopnosť skúsiť to znova.',cast)
monday.lines[6].before='Ember prisunie k Chronosovi svoju stoličku. Nikto nevysvetlí, čo sa stalo v noci.'
const credits=[
['Chronos vypol počítač o piatej a stihol električku.','Budík zazvonil uprostred porady, ktorú sám zvolal.','chronos Zvyšok počká do rána. Dnes ideme načas.'],
['Aegis nechala kolegu odniesť polovicu škatúľ.','Pri dverách už dvíhala tácku sama. Potom ju položila späť.','aegis Chytíš druhý koniec? Rada by som si aj ja niesla kávu.'],
['Ember nechala nahnevanú správu v konceptoch.','Ráno zmazala sedemnásť mien z kópie a takmer celý text.','ember Ostalo iba „Môžeme sa o tom porozprávať?“ To už môžem poslať.'],
['Elixir si vypla upozornenia a dopriala si prestávku.','Na stole ju čakala horúca voda. Prvýkrát sa vrátila, kým bol čaj teplý.','elixir Ak ma niekto hľadá, o desať minút som tu. Aj s hrnčekom.'],
['Oracle nechala zajtrajšie popoludnie voľné.','Na otázku, čo všetko sa môže pokaziť, zavrela svoj zošit.','oracle Ak niečo príde, vyriešime to. Teraz mi povedz, ako sa máš.'],
['Hex prepísala chybný odsek smernice.','Opravené pravidlo zavesila na nástenku. Pod ním bolo veľké prázdne miesto.','hex Tam píšte, na koho som ešte zabudla. Pokojne aj veľkým písmom.'],
['Aurora odmietla odoslať upravený graf bez chýbajúcich výsledkov.','Do správy vložila aj stranu, ktorá pokazila priemer.','aurora Ak sa to nezmestí, vynecháme titulnú stranu. Ľudí tam nechám.'],
['Volt po práci vypla služobný telefón.','Prázdna zásuvka vydržala bez nabíjačky do rána. Volt si prisadla k Ember.','volt Takže si stála pri tom okne. A čo bolo potom?'],
['Nexus pozvala celé oddelenie na spoločný obed.','Pozvánka nemala program. Keď sa vrátila s tanierom, jedno miesto čakalo na ňu.','nexus Dnes už nikoho neusádzam. Podáte mi soľ?'],
['Nox predstavila na porade vlastný návrh.','Na prvej strane bol nákres tichého kúta aj jej podpis. Tentoraz sa ozvala prvá.','nox Chcem vám ukázať, prečo som tam nakreslila dve kreslá.']
]
export const epilogues=cast.map((hero,i)=>{
 const [base,extra,spoken]=credits[i],tag='5-'+hero
 return {hero,chapter:stories[i].chapters[3].id,
   base:end(tag+'-base','Titulky · '+hero,'record '+base,[hero]),
   extended:end(tag+'-extended','Titulky po štvrtej kapitole · '+hero,'record '+base+'|record '+extra+'|'+spoken)}
})
export const after=end(6,'Po titulkoch. V prázdnej kancelárii sa zapne monitor. Po pozvánke tma a upozornenie pošty.',
 'record Ľudské chyby sú povolené.|record Učenie sa z chýb je povolené.|record Nová pozvánka na poradu. Zajtra o 7.00. Účasť povinná.')
export function selectCredits(notes){
  return epilogues.map(e=>notes.includes(e.hero)?e.extended:e.base)
}
export function decide(id,answer){
  if(id===choice.id&&answer==='preview')return preview
  if(id===choice.id&&answer==='allow')return question
  if([preview.id,question.id].includes(id)&&answer==='back')return choice
  if(id===question.id&&answer==='confirm')return accepted
  throw Error('Choice not allowed')
}
