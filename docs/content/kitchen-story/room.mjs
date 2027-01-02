export const cast = ['chronos','aegis','ember','elixir','oracle','hex','aurora','volt','nexus','nox']
export const visits = [
  [3,6,'Inbox','Dashboard',null,1140],
  [6,9,'SAS','Meeting',null,1020],
  [9,10,'Auditor','KPI','aurora',1330],
  [12,10,'Replikátor','Administrátor','nexus',1740]
].map(([win,count,after,next,required,focus],i)=>({visit:i+1,win,count,after,next,required,focus}))
export const objects = [
  ['coffee','Kávovar',128,385],['cupboard','Skrinka',230,178],
  ['board','Nástenka',1030,187],['laptop','Notebook',1550,614],
  ['manual','Firemná príručka',795,605],['door','Dvere',2300,374],
  ['fridge','Chladnička',442,268],['microwave','Mikrovlnka',605,345],
  ['bin','Odpadkový kôš',313,710],['window','Okno',1340,152],
  ['vendor','Automat na jedlo',2060,300],['clock','Nástenné hodiny',744,128],
  ['table','Stôl',1160,722],['cups','Hrnčeky',1390,655],
  ['printer','Tlačiareň',1830,412]
].map(([id,label,x,y])=>({id,label,x,y}))
// Hero anchors are portrait centres in free exploration, not battle slots.
export const places = [
  [[1320,350],[926,406],[1110,416],[480,495],[1520,305],[730,378],[1660,355],[174,556],[1900,220],[2130,506]],
  [[930,390],[1230,356],[1090,423],[312,400],[1450,292],[1750,202],[567,523],[2040,495],[1620,396],[807,231]],
  [[1170,355],[1410,411],[978,270],[1580,383],[722,345],[891,442],[1280,501],[1960,530],[1790,237],[404,500]],
  [[1440,390],[2160,529],[859,376],[522,472],[1140,341],[721,521],[1270,443],[332,350],[1660,452],[1930,248]]
]
export function layout(visit,present) {
  return cast.flatMap((id,i)=>{
    const [x,y]=places[visit-1][i]
    return present.includes(id)?[{id,x,y}]:[]
  })
}
