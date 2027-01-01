import {stories} from './stories.mjs'
import {epilogues,preview} from './ending.mjs'

// Editorial links. Never pass the complete arc to an early chapter.
const choices=`
Meria aj čas pri dverách.|Berie druhým ich minúty.|Prizná, že sklz spôsobil vlastnou poradou.|Ember dostane čas prehovoriť.|Pri dverách overí, kto je za sklom.|Stihne električku.
Berie všetky služby.|Pomoc si zamieňa s prekážkou.|Počká, kým Chronos dopovie vetu.|Ponúkne mu druhé ucho tácky.|Dovolí, aby spolu udržali priechod.|Sama nesie len kávu.
Rozposiela hnev.|Píše za ostatných.|V koncepte spozná Architektov tón.|Dá Aegis prečítať odpoveď.|Prijme riziko vlastného rozhodnutia.|Prisunie si stoličku k chybujúcemu kolegovi.
Kontroluje zranenia.|Svoje potreby odkladá.|Povie, kde ju pri prestávke nájdu.|Aegis môže prevziať jej službu.|Pri druhých dverách drží druhého človeka.|Pije ešte teplý čaj.
Chystá vedro pred dažďom.|Zamení predtuchu za súhlas.|Vráti otázku Chronosovi.|Prijme pozvanie bez záruky.|Pripúšťa nepredvídateľný zajtrajšok.|Nechá v diári voľné miesto.
Verí odsekom.|Zabúda na ľudí bez pečiatky.|Spozná vlastné škrtnutie.|Ember jej nadiktuje dodatok.|Pri siedmom výpočte vyžiada meno kontrolóra.|Nechá priestor na ďalšie pripomienky.
Zjemňuje farby.|Zakryje zlý výsledok.|Vráti odrezanú prosbu.|Chronos sa dozvie, komu treba pomôcť.|Odhalí zelený výsledok bez ľudí.|Zaradí aj nepríjemnú stranu.
Je stále dostupná.|Nechá blízkeho človeka uprostred vety.|Odloží služobný telefón.|Vypočuje Ember až do konca.|Podrží spojenie v rozhodujúcom okamihu.|Pamätá si, kde rozhovor prestal.
Zasadací poriadok má v hlave.|Všetky odkazy vedú cez ňu.|Odmietne hovoriť za druhú stranu.|Pri stole obsadí vlastnú stoličku.|Spojí ľudí, ktorí v predpovedi chýbajú.|Na obede si vypýta soľ.
Kreslí v ústraní.|Ponúka vlastné autorstvo iným.|Podpíše nákres.|Ember ju nechá hovoriť prvú.|Pri ponuke si všimne opakované gesto.|Vysvetlí zmysel dvoch kresiel.
`.trim().split('\n')
export const arcs=stories.map(({hero,chapters},i)=>{
 const [start,flaw,repair,relation,decision,change]=choices[i].split('|')
 return {hero,start,flaw,repair,relation,decision,change,chapters:chapters.map(c=>c.id),
  lossOfChoice:preview.lines.find(l=>l.hero===hero).text,ending:epilogues.find(e=>e.hero===hero).chapter}
})
