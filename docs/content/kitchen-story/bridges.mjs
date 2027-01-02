import {visits} from './room.mjs'
import {scenes} from './scenes.mjs'
import {scene} from './campaign.mjs'
import {witnesses} from './witnesses.mjs'
import {roster} from './rescues.mjs'
import {stories} from './stories.mjs'

const clues=[
['Mokrá obálka na skle.', 'ember Odo mňa už dnes žiadne hlásenie.|aegis Stačí, keď mi tú ruku na chvíľu požičiaš.'],
['Na spodku starého výkazu sa atrament rozpil v mieste, kde sa niekto oprel perom.',
'chronos Tieto tri čísla sú písané rukou.|ember Poznám ten tlak. Keď píšem nahnevaná, pretlačím aj ďalšie dva listy.'],
['Vo výpisoch je tá istá oprava, dokonca aj so škrtancom.',
'hex Keby to robil stroj, prečo by pod tým nechával miesto na podpis?|aurora A prečo by sa mu zakaždým na tom istom mieste zlomil hrot?'],
['Vedľa notebooku leží zažltnutá priepustka. Fotografia je odlepená.',
'nox Túto kartu nosil niekto na krku.|nexus Sú na nej aj odtlačky. Nechám ju tu, kým zistíme, komu patrí.']
]
export const bridges=visits.map((v,i)=>({
 ...v,intro:scenes[i].id,location:'C2-'+v.visit,
 approach:scene('TO-C2-'+v.visit,{stage:v.win,event:'beforeKitchen'},...clues[i]),
 echoes:witnesses.filter(x=>x.returnAt==='kitchen-'+v.visit).map(x=>x.echo)
}))
// Call only on the confirmed exit. No second playback of the KS2 intro.
export function readExit(first,stage,kitchen){
  const v=bridges.find(x=>x.win===stage)
  const people=roster(first,stage),route=people.slice(3)
  if(!v||kitchen.phase!=='outside'||kitchen.visit!==v.visit||!kitchen.read.includes(v.intro)||
    kitchen.rescued.length!==route.length||!route.every((h,i)=>h===kitchen.rescued[i])||
    kitchen.present.length!==people.length||!people.every(h=>kitchen.present.includes(h))||
    (v.required&&!kitchen.team.includes(v.required)))throw Error('Mismatched C2 exit')
  const ids=new Set(kitchen.read),read=[],notes=[]
  for(const s of stories){
    const done=s.chapters.filter(c=>ids.has(c.id))
    if(done.length&&(!people.includes(s.hero)||done.some((c,i)=>c.visit!==i+1||c.visit>v.visit)))throw Error('Chapter order')
    read.push(...done.map(c=>c.id))
    if(done.length===4)notes.push(s.hero)
  }
  if(notes.length!==kitchen.notes.length||!notes.every(h=>kitchen.notes.includes(h)))throw Error('Wrong credits')
  return {read,notes,documents:[...kitchen.found],team:[...kitchen.team],echoes:v.echoes}
}
