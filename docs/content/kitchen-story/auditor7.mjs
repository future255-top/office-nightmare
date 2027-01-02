import {teach} from './source7.mjs'
const audit={
 'Záznam o pochybení':['inspection9','Auditor porovná každú schopnosť s poslednými dvoma, aj cez hranicu ťahu. Ráta aj ulti. Opakovanie môže zosilniť tento útok.'],
 'Nedostatok dôkazov':['evidence9','Dôkazy sú rôzne schopnosti použité v tomto ťahu. Pri menej než troch môže Auditor pred zásahom odobrať časť štítov.'],
 'Záverečná správa':['report9','Zistenia zvyšujú silu správy. Po jej zásahu sa ich počet vynuluje, história schopností zostane.'],
 '9a':['pair9','Ak obaja oslovení zahrajú bežnú kartu, môže ubudnúť jedno zistenie. Ulti sa ako výpoveď nepočíta.'],
 '9b':['last9','Silu zásahu ovplyvní, kto v tomto ťahu zahral poslednú bežnú kartu. Ulti poradie výpovedí nemení.']
}
export function auditorGuide(s,e,f,flags={}){
 if(e.draw)return
 const {announcement:a,legal,last,battle}=f
 const show=(id,text)=>teach(s,e,id,text,{...flags,paused:flags.paused||e.outcome!=='active'})
 if(last?.move?.[0]==='end'&&last.move[1]==='hex'&&battle.hexUsed)
  show('accepted9','Námietka Hex zrušila prirážku. Základný útok aj história schopností zostali. V tomto pokuse už ďalšiu námietku nemáš.')
 if(last?.result?.stripped?.some(n=>n>0))show('strip9','Auditor odobral časť štítu pred zásahom. Odobratá časť sa nepočíta ako blok.')
 if(!a||e.outcome!=='active')return
 if(legal.moves.some(([action,id])=>action==='end'&&id==='hex'))
  show('waive9','Raz za pokus môže živá Hex pri ukončení ťahu namietať proti prirážke základného útoku. Zruší len prirážku. Bežný koniec ťahu námietku neminie.')
 if(a.findings>0)show('finding9','Opakovanie schopnosti z posledných dvoch môže pridať zistenie. Dve zhody pri jednom použití sa rátajú iba raz.')
 if(Object.hasOwn(audit,a.name))show(...audit[a.name])
}
