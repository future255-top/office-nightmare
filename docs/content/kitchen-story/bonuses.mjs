import {scene} from './campaign.mjs'
import {cast} from './room.mjs'
const bonus=(id,title,direction,script,others=[])=>({
  ...scene(id,{event:'profile',id},direction,script,others),title
})
export const extras=[
 bonus('RWD-15','Na druhej strane','Na rube výkazu je poznámka ceruzkou.',
   'record Dnes som sa trikrát pomýlil. Dvakrát som na to prišiel sám.|record Tretí raz si ku mne niekto prisadol. Ten tretí raz som sa naučil najviac.'),
 bonus('RWD-30','Obed pre desať ľudí','Obyčajný deň mimo deja kampane. Nexus nesie desiatu stoličku. Aegis jej ide oproti a chytí ju za druhý koniec.',
   'aegis Kam ju dáme?|nexus Tam sedíš ty.|aegis Ale veď odtiaľ nedočiahnem na druhý koniec stola.|nexus A načo by si tam dočahovala?|elixir Kto chcel polievku?|volt Ja! A môžem si sadnúť sem?|hex Podľa zasadacieho poriadku…|ember Prosím ťa, dnes nie.|hex …si už päť minút sedím na kabáte.|nox Posuňte sa trochu.|chronos Takto sa ten stôl vôbec nedá obísť.|oracle Skús si sadnúť.',cast),
 bonus('ORIGIN','Pôvod Architekta','Prázdny stôl. Pod pečiatkou výkazu nočnej služby sa dá rozoznať rukopis. Ten istý stôl, pred rokmi. Vystupuje človek, ktorý tu pracoval.',
   'corporate Chýba posledný riadok. Koľkým som to už poslal?|record Výkaz bol doručený celej zmene.|corporate Ak ho teraz opravím, uvidia aj ten prvý?|record História zmien zostane zachovaná.|corporate Potrebujem len čas. Do rána.|record Pôvodná zodpovedná osoba — ARCHITEKT.|record Nová zodpovedná osoba — OSTATNÍ.|record Spôsob zmeny — MANUÁLNE.|record Má sa opraviť aj výpočet?|corporate Neskôr.|corporate Pripomenúť mi zajtra, aby som to povedal ostatným.|record Použiť predchádzajúce rozhodnutie aj pri ďalšom výkaze?|corporate Len tentoraz.|record Vzor uložený.'),
 bonus('RWD-60','Posledný odchádza','Neurčený čas. Chronos si pri odchode všimne svetlo. Pri dokumente s rovnakou chybou sedí vyčerpaný Architekt v ľudskej podobe.',
   'chronos Ešte si tu?|corporate Vždy keď sa dostanem na koniec strany, musím začať odznova.|chronos Ukáž.|corporate Nechaj. Keď odídeš, opravím to.|chronos Takto som raz presedel celú noc. Ráno mi kolegyňa ukázala prstom na jeden riadok.|corporate A čo si jej povedal?|chronos Najprv nič. Hanbil som sa.|corporate Môžeš už ísť.|chronos Dokončíme to spolu. Zajtra.|corporate Je to moja chyba.|chronos Viem.|chronos Poď.|record Aj človek, ktorý nedokáže priznať svoju chybu, môže dostať ďalšiu šancu.')
]
extras[1].lines.at(-1).after='Za oknom sa pohnú električky. Desať stoličiek už tvorí jeden krivý kruh.'
extras[2].lines[7].before='Sám vedome zmení meno a vlastnoručne podpíše opravu zodpovednosti.'
extras[2].lines.at(-1).after='Ďalší list odkazuje na ten prvý. Podpisy nahradí pravidlo. Ostane nepoužitý opravný list.'
extras[3].lines.at(-2).before='Chronos vezme z operadla bundu a podá mu ju.'
extras[3].lines.at(-1).before='Strih pred rozhodnutím. Nepotvrdiť, kedy ani kde sa stretli.'

// Profile v2 is authoritative. Re-evaluate on every visit to the archive.
export function available(profile){
  const has=(field,id)=>Array.isArray(profile?.[field])&&profile[field].includes(id)
  const complete=(field,prefix,n)=>Array.from({length:n},(_,i)=>prefix+'-'+String(i+1).padStart(2,'0')).every(id=>has(field,id))
  return extras.filter(({id})=>{
    if(id==='ORIGIN')return profile.credits===true&&has('scenes',id)&&complete('documents','DOC',15)
    if(!has('rewards',id))return false
    if(id==='RWD-15')return true
    if(!has('scenes',id))return false
    return id==='RWD-30'||(profile.credits===true&&complete('achievements','ACH',60))
  })
}
export function replay(profile,id){
  const allowed=available(profile).find(s=>s.id===id)
  if(!allowed)throw Error('Locked bonus')
  return structuredClone(allowed)
}
