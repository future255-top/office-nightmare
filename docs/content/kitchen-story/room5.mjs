import {cast} from './room.mjs'
import {bridges} from './bridges.mjs'
import {scenes} from './scenes.mjs'
import {talks} from './talks.mjs'
import {stories} from './stories.mjs'
const chapters=stories.flatMap(s=>s.chapters)
import {admit,terminal} from './journal5.mjs'
export function inspectRoom(path,p){
 if(!['room','room2'].includes(p.phase))return null
 const v=path.kitchenState(p)
 if(!v||v.roster.length!==3+3*v.visit||v.roster.some((id,i)=>!cast.includes(id)||
  p.pool[i]?.hp!==p.pool[i]?.max||p.pool[i]?.wound!==false))throw Error('unconfirmed recovery')
 return {visit:v.visit,people:v.roster,selected:v.team,fighting:[],canChange:true,
  contract:v.difficulty,lowest:v.lowest,returned:!!p.secondKitchen?.events.some(a=>a[0]==='return'),inactive:v.inactive,trace:v.visit===1?['dve šálky','utierka','jazva na zápästí']:['prasklina','studená káva','jazva na zápästí']}
}
const explain=[
 ['party','V kuchynke sú všetci zachránení. Do ďalšieho súboja vyberáš troch.'],
 ['equip','Každý si vezme tri karty. Odložená karta zostane vo výbave aj pri presune do rezervy.'],
 ['difficulty','Obťažnosť môžeš zmeniť v kuchynke. Hra si pamätá najľahšiu použitú zmluvu.']
]
export function enterRoom(s,x,path){
 const {event:e,p}=x
 if(!e.visit){s.room=null;return}
 const v=inspectRoom(path,p),visit=v.visit
 s.room=v
 if(e.back||e.phase===e.from)return
 if(e.from!=='free'+(visit*3))throw Error('missing rescue')
 const intro=scenes[visit-1]
 for(const part of [bridges[visit-1].approach,intro]){
  const lines=part.lines.map(({speaker,text})=>({speaker,text}))
  if(lines.some(l=>!v.people.includes(l.speaker)))throw Error('absent')
  admit(s,e,{id:part.id,kind:'story',film:part===intro?(visit===1?'06':'10'):null,lines})
 }
}
export function menu(s){
 const r=s.room
 if(!r||!terminal(s,'IN-'+r.visit))return null
 const people=r.people,read=Object.keys(s.done).filter(id=>s.done[id]==='read')
 return {...r,help:explain.map(([id,text])=>({id,text})),
  talks:talks.filter(t=>t.visit===r.visit&&people.includes(t.speaker)),
  personal:people.map(id=>chapters.find(c=>c.hero===id&&c.visit<=r.visit&&!read.includes(c.id))).filter(Boolean)}
}
export function reunionReady(rescued){
 if(!Array.isArray(rescued))return false
 const unique=new Set(rescued)
 return cast.slice(3).every(id=>unique.has(id))
}
export function absent(rescued){
 return cast.slice(3).filter(id=>!rescued.includes(id))
}
export function departure(s){
 const r=menu(s)
 if(s.phase!=='room2'||r?.visit!==2||r.people.length!==9||s.pending.some(x=>x.kind!=='lesson')||
    new Set(r.selected).size!==3||!r.selected.every(h=>r.people.includes(h)))return null
 return {team:r.selected.slice(),inactive:{...r.inactive},difficulty:r.contract,lowest:r.lowest,
  text:r.returned?'Sme späť v kuchynke. Pred poradou môžeš upraviť zostavu.':'Na poradu pôjdu traja. Skontroluj zostavu a výbavu.'}
}
