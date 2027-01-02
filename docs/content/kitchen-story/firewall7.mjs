import {teach} from './source7.mjs'
const protocols={
 shield:'Ochrana pridáva Firewallu štít. Zásah do štítu mu ešte neuberá zdravie.',
 attack:'Útočný protokol zosilňuje základný útok. Pri zvláštnom útoku rozhoduje sila v avíze.',
 repair:'Opravu preruší strata 12 bodov zdravia v tomto ťahu. Počíta sa aj horenie na konci ťahu. Inak si Firewall môže obnoviť až 8 bodov.'
}
const variants={
 '8a':'Karanténa zoslabne, ak má pôvodný cieľ aspoň 5 bodov štítu. Presmerovaním sa táto podmienka nezmení.',
 '8b':'Kým má Firewall štít, Otvorený port môže zasiahnuť aj druhý cieľ.',
 '8c':'Núdzové vypnutie zoslabne pri strate 12 bodov zdravia v tomto ťahu. Započíta sa aj horenie.'
}
export function firewallGuide(s,e,{announcement:a,last},flags={}){
 if(e.draw||e.from==='prize8')return
 const show=(key,text)=>teach(s,e,key,text,{...flags,paused:flags.paused||e.outcome!=='active'})
 const r=last?.result
 if(last?.announcement?.protocol==='repair'&&r?.interrupted===true){
  show('stop8','Oprava sa prerušila. Firewall si neobnovil zdravie.')
  if(r.tick>0)show('burn8','Do poškodenia, ktoré prerušilo opravu, sa započítalo aj horenie.')
 }
 if(!a||e.outcome!=='active')return
 if(a.phase===2)show('phase8','Firewall začal ťah pod polovicou zdravia. Teraz strieda protokoly. Ani po oprave sa do prvej fázy nevráti.')
 if(Object.hasOwn(protocols,a.protocol))show('protocol8-'+a.protocol,protocols[a.protocol])
 if(Object.hasOwn(variants,a.name))show('variant-'+a.name,variants[a.name])
}
export const page7=(s,id)=>Object.hasOwn(s.pages7??{},id)?s.pages7[id]:null
