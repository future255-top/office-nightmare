import {record,scene} from './source7.mjs'
export function retry7(P,p,team,changes={}){
 const read=p.phase==='firewall'?P.firewallRetryOptions:p.phase==='auditor'?P.auditorRetryOptions:null
 const teams=read?.(p)
 if(!teams)return null
 const gear=read(p,team,changes)
 if(team&&!gear)return null
 return {teams,help:team?gear.help:[],text:
  (p.phase==='auditor'?'Hex zostáva v tíme. Ostatných dvoch môžeš vymeniť.':'Pred ďalším pokusom môžeš zmeniť trojicu.')+
  ' Po výbere zostavy môžeš prijať jednu pomoc alebo pokračovať bez nej.'}
}
export function outcome8(s,e){
 s.result7=null
 if(e.draw){s.result7='Remíza. Rovnaké rozdanie aj pomoc zostávajú v platnosti.';return}
 if(e.retry){s.result7='Nový pokus. Platí práve potvrdená zostava a voľba pomoci.';return}
 if(e.outcome==='loss'){s.result7='Pokus sa skončil. Pred ďalším si môžeš prezrieť zostavu.';return}
 if(e.outcome!=='win'||!['prize8','firewallDone'].includes(e.phase))return
 if(e.from!=='prize8')scene(s,e,'12.1b',[
  record('V poškodenej bráne zostal protokol o porušení pravidla. Pod pečaťou vidno dátum.'),
  record('O riadok nižšie je dátum účinnosti. Pravidlo začalo platiť až po tom, čo potvrdili jeho porušenie.')])
 s.result7=e.phase==='prize8'?'Vyber šieste vylepšenie z ponuky.':
  e.from==='prize8'?'Výber je uložený.':'Predchádzajúca voľba šiesteho vylepšenia opäť platí.'
}
