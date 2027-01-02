import {heroes,bosses,modes,difficulties,teamOK,unique,count,check} from './catalog.mjs'
import {achievements} from './achievements.mjs'
import {series} from './rush.mjs'
import {challenges} from './challenges.mjs'

const labels=['Kampaň','Voľný súboj','Špeciálna výzva','Uzávierka','Denná výzva']
const endings={win:'VÍŤAZSTVO',loss:'PREHRA',draw:'REMÍZA'}
const titles=['Bez titulu','Úplná dochádzka','Uzávierka splnená','Nočná zmena','Riešiteľ výziev']
export function shareData(r){
 check(modes.includes(r.mode)&&teamOK(r.team)&&difficulties.includes(r.difficulty))
 check(typeof r.outcome==='string'&&count(r.turns)&&r.turns>0&&count(r.losses)&&Object.hasOwn(endings,r.outcome)&&titles.includes(r.title))
 check(unique(r.achievements))
 const items=achievements.filter(a=>r.achievements.includes(a.id)).sort((a,b)=>b.rarity-a.rarity)
 check(items.length===r.achievements.length)
 const boss=bosses.find(b=>b.id===r.boss)?.name
 const rush=series.find(s=>s.size===r.size)
 const challenge=challenges.find(c=>c.id===r.challenge)
 check(r.mode==='rush'?rush:boss)
 if(['special','daily'].includes(r.mode))check(challenge&&(!challenge.boss||challenge.boss===r.boss))
 return {mode:labels[modes.indexOf(r.mode)],scope:r.mode==='rush'?rush.name+' · '+rush.size:
   ['special','daily'].includes(r.mode)?boss+' / '+challenge.name:boss,
   team:r.team.map(id=>heroes.find(h=>h.id===id).name),difficulty:r.difficulty,
   result:endings[r.outcome],title:r.title,turns:r.turns,losses:r.losses,total:items.length,
   rare:items.length?items[0].name+' · '+items[0].color:'Zatiaľ bez úspechu'}
}
export function render(canvas,input,height=1350){
 check([1350,1920].includes(height))
 const d=shareData(input),g=canvas.getContext('2d')
 canvas.width=1080
 canvas.height=height
 const more=height-1350,top=more*.2,mid=more*.58,low=more*.78
 const gold='#ecc57c',ivory='#fff4dc',teal='#7de3d5',pale='#b1c6dd'
 const bg=g.createLinearGradient(0,0,1080,height)
 bg.addColorStop(0,'#1b2440')
 bg.addColorStop(.6,'#0c182b')
 bg.addColorStop(1,'#080e19')
 g.fillStyle=bg
 g.fillRect(0,0,1080,height)
 function line(x,y,x2,y2,c=gold){
   g.strokeStyle=c
   g.lineWidth=2
   g.beginPath()
   g.moveTo(x,y)
   g.lineTo(x2,y2)
   g.stroke()
 }
 function print(s,y,size,color=ivory,x=540,w=900,font='sans-serif',weight=600){
   g.fillStyle=color
   g.textAlign='center'
   do{g.font=weight+' '+size--+'px '+font}while(g.measureText(s).width>w&&size>15)
   g.fillText(s,x,y,w)
 }
 const halo=g.createRadialGradient(540,370+mid,5,540,370+mid,500)
 halo.addColorStop(0,'#37777c')
 halo.addColorStop(1,'#12203a00')
 g.fillStyle=halo
 g.fillRect(0,0,1080,height)
 for(let i=0;i<18;i++){
   const x=i*65-24,y=520+mid-(i*83%157)
   g.fillStyle=i%2?'#101b31':'#15253c'
   g.fillRect(x,y,64,600+mid-y)
   g.fillStyle='#edbd7650'
   for(let j=0;j<5;j++)g.fillRect(x+10+((j+i)%3)*16,y+17+j*26,7,9)
 }
 g.fillStyle='#0c1729'
 g.fillRect(0,570+mid,1080,height)
 g.strokeStyle=gold
 g.strokeRect(36,36,1008,height-72)
 for(const x of [36,1044])for(const y of [36,height-36])line(x,y+(y===36?52:-52),x+(x===36?52:-52),y)
 print('F U T U R E   G A M I N G',111+top,25,gold)
 print('Office Nightmares',217+top,89,ivory,540,920,'serif',700)
 print(d.mode.toUpperCase()+'   /   '+d.difficulty.toUpperCase(),301+top,30,pale)
 print(d.result,445+mid,104,d.result==='VÍŤAZSTVO'?teal:gold,540,895,'serif',700)
 print(d.scope,528+mid,42)
 line(108,570+mid,972,570+mid)
 print('Z O S T A V A',648+mid,23,gold)
 d.team.forEach((s,i)=>print(s,709+mid,45,ivory,230+310*i,280,'serif'))
 for(const [i,n] of [d.turns,d.losses,d.total+' / 60'].entries()){
   const x=230+i*310
   print(n,853+low,64,teal,x,280)
   print(['ŤAHY','PREHRY','ÚSPECHY'][i],902+low,26,pale,x)
 }
 line(108,967+low,972,967+low,'#49566a')
 print('ZÍSKANÝ TITUL',1030+low,24,gold)
 print(d.title,1090+low,48,ivory,540,880,'serif')
 print('NAJVZÁCNEJŠÍ ÚSPECH',1166+low,24,gold)
 print(d.rare,1223+low,38)
 print('PROTOTYP   /   DOČASNÁ GRAFIKA',1290+more*.89,19,pale)
 return canvas
}
export function png(canvas){
 return new Promise((ok,fail)=>canvas.toBlob(blob=>blob?.type==='image/png'?ok(blob):fail(Error('PNG')),'image/png'))
}
