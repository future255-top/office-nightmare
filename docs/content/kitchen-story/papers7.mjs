import {record,scene} from './source7.mjs'
import {terminal} from './journal5.mjs'
export function close9(s,e){
 if(e.phase!=='auditorDone'||e.outcome!=='win'||!e.team.includes('hex'))return
 scene(s,e,'13b',[record('Hex obnoví poškodené záznamy. V knihe vyhľadá Architektove rozhodnutia.'),
  record('ZAZNAMENANÉ CHYBY – 0'),
  {"speaker":"ember","text":"Takže naozaj nikdy neurobil chybu?"},
  record('Hex obráti list. Pod ním je druhý výpis.'),
  record('POČET PRESKÚMANÝCH ROZHODNUTÍ – 0'),
  {"speaker":"hex","text":"Nikto nikdy neposudzoval, či sa rozhodol správne."},
  {"speaker":"chronos","text":"Ani on sám."},
  {"speaker":"hex","text":"Našla som pôvodné nastavenie auditu."},
  {"speaker":"chronos","text":"Prečo sa naňho nevzťahovalo?"},
  {"speaker":"hex","text":"Pretože vzniklo ešte pred ním."},
  {"speaker":"hex","text":"Keď ho vytvárali, nikoho nenapadlo, že raz bude potrebné kontrolovať aj toho, kto kontroluje ostatných."},
  record('Aj v pravidlách auditu urobili ľudia chybu. Hex odloží oba výpisy osobitne.')])
}
// Context only. No command, inventory mutation or kitchen creation.
export function papers7(s){
 return s.phase==='auditorDone'&&terminal(s,'13b')?
  {forScene:'15',source:'13b',sheets:['ZAZNAMENANÉ CHYBY – 0','POČET PRESKÚMANÝCH ROZHODNUTÍ – 0']}:null
}
