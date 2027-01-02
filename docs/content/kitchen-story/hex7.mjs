import {record,scene} from './source7.mjs'
export function hexBrief(P,p,cards,team,changes={}){
 if(p.phase!=='firewallDone'||P.auditorPlan(p)?.mandatory!=='hex')return null
 const text='Hex vie v knihe obnoviť poškodené záznamy. Na audit musí ísť s tebou. Vyber k nej ďalších dvoch hrdinov.'
 if(!team)return {text}
 const gear=P.previewAuditor(p,team,changes)
 if(!gear)return null
 const {life,recovered,temporaryKey}=gear,hp=life[team.indexOf('hex')]
 const name=cards.find(c=>c.heroId==='hex'&&c.key===temporaryKey)?.name
 if(temporaryKey&&!name)return null
 return {hp,recovered,temporaryKey,team:team.slice(),text:[text,
  recovered?'Po vyradení sa Hex vracia s polovicou zdravia zaokrúhlenou nahor ('+hp+' HP).':'',
  name?'Karta „'+name+'“ má iba na tento súboj úroveň II.':
   'Hex už má vylepšenú kartu. Aj karta v rezerve sa počíta, preto ďalšiu dočasnú úroveň nedostane.'].filter(Boolean).join(' ')}
}
export function enter9(s,e){
 if(e.phase!=='auditorOpening'||e.from!=='firewallDone'||!e.team.includes('hex'))return
 scene(s,e,'13a',[record('Hex otvorí knihu medzi dvoma priehradkami. Na papier dopadne pečiatka.'),
  {"speaker":"auditor","text":"Žiadate preskúmanie rozhodnutí Architekta."},
  {"speaker":"auditor","text":"Vašej žiadosti možno vyhovieť."},
  {"speaker":"auditor","text":"Začneme však tvojimi."},
  {"speaker":"record","text":"Na zázname sa objavia bezpečnostné dvere."},
  {"speaker":"auditor","text":"Konali ste podľa dostupných údajov. Systém potvrdil bezpečnosť priechodu."},
  {"speaker":"auditor","text":"Môžem tento prípad uzavrieť bez pochybenia."},
  {"speaker":"chronos","text":"Tá stena bola zo skla."},
  {"speaker":"chronos","text":"Stačilo zdvihnúť hlavu."},
  {"speaker":"auditor","text":"Priznávaš teda vlastné zlyhanie?"},
  {"speaker":"chronos","text":"Áno."},
  {"speaker":"auditor","text":"Považuješ tohto človeka za spôsobilého opäť rozhodovať o tvojom živote?"},
  {"speaker":"ember","text":"Chcem, aby v tom zázname zostalo, čo urobil."},
  {"speaker":"ember","text":"A chcem, aby pri ďalších dverách stál práve on."},
  {"speaker":"auditor","text":"Rozsudok je v rozpore s dôkazmi."}])
}
