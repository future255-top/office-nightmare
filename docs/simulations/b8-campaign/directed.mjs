import {recipes,base,setup,engine} from './synergy.mjs'
const card=k=>base.find(c=>c.key===k)
// Synthetic opening: force conditions, including wards and prior shields.
// Used only for effect tests. No fixture contributes to win rates.
export function probe(id,mode='C'){
 const keys=recipes[id-1].keys.slice()
 if(id===31)keys.unshift('Oracle-0')
 const team=[...new Set(keys.map(k=>card(k).heroId))]
 for(const t of ['volt','aegis','chronos'])if(team.length<3&&!team.includes(t))team.push(t)
 let s=setup(8,team,1,id===3?3:5)
 const h=s.heroes,o=s.opening
 const fromDraw=[25,33,35].includes(id)
 const extra=s.deck.map(c=>c.key).filter(k=>!keys.includes(k))
 h.hand=keys.slice(0,keys.length-Number(fromDraw))
 while(h.hand.length<5)h.hand.push(extra.shift())
 h.pile=fromDraw?[keys.at(-1),...extra]:extra
 s.discard=[]
 const aim=team.indexOf(({14:'aegis',17:'nox',28:'volt',36:'hex',38:'hex'})[id]??team[0])
 h.ward=({6:12,9:5,14:4,17:4,22:18,24:4,28:5,33:12,35:6,37:12,44:5,52:16})[id]??0
 o.ward=h.ward
 if([3,11,18,21,23,26,27,30,36,41,49,55].includes(id))h.team[0].hp-=15
 if(id===27)h.team[1].hp-=10
 if(id===29)h.team[1].hp--
 if(id===51)h.team.forEach(t=>t.hp=1)
 if([8,10,11,15,21,22,42,45,46,49,53].includes(id))h.team[0].shield=18
 if(id===13){h.turn=o.turn=2}
 o.life=h.team.map(t=>t.hp)
 o.openingLife=o.life.slice()
 // Keep the intended defender first in the announcement.
 if([10,11,15,21,22,30,42,45,46,49,51,53].includes(id)){
  h.team.slice(1).forEach(t=>t.hp=Math.min(t.hp,h.team[0].hp))
  o.life=h.team.map(t=>t.hp);o.openingLife=o.life.slice()
 }
 const e=engine(8,mode)
 for(const k of keys){
  const c=card(k)
  const move=c.target==='ally'?[k,aim]:c.effect==='scry'?[k,0]:[k]
  s=e.play(s,move).state
 }
 const snapshot=()=>{const a=s.heroes;return {boss:a.boss,ward:a.ward,hp:a.team.map(t=>t.hp),sh:a.team.map(t=>t.shield),fire:a.fire.slice(),curse:a.curseUntil,hand:a.hand.length,weak:s.opening?.weak,peek:e.visible()}}
 const now=snapshot()
 s=e.play(s,['end']).state
 return {now,after:snapshot(),count:e.count}
}
