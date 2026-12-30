import {byKey,goal} from './combat.mjs'

// A slot can be replaced by a reward. Resolve the equipped card, its tier
// and the current condition without simulating a play or spending energy.
export function explain(view){
 const {ctx:{a},run:{s},key,info}=view
 const slot=key??(!view.fx&&info?.[2])
 if(!slot||!s.hand.includes(slot))return null
 const id=a.active(slot),card=byKey.get(id),rank=a.up(slot)
 const cost=a.cost(slot),n=rank?card.upgraded:card.value
 const owner=a.owner(slot),hero=a.slots[owner]
 const color=['#79ddff','#ffa890','#ffb254','#6bf2ce'][hero]
 const echo=s.watchTurn===s.turn&&s.atLoan===s.loan?Math.min(5,s.direct||0):0
 const blaze=s.fire.length>0,charged=s.sh[owner]>0
 const stack=Math.max(0,4-s.fire.length)
 const last=s.e===cost
 const ignition=blaze&&!s.ignited&&s.life[a.slots.indexOf(2)]>0?1:0
 let lines
 switch(id){
  case 'd':lines=[charged?'Aegis má štít.':'Aegis nemá štít.',
   'Sila útoku je '+(n+(charged?3:0))+'.','So štítom útočí','o 3 silnejšie.'];break
  case 'v':lines=['Jeden hrdina získa','štít na '+n+' bodov.','Najprv sa míňa štít,','až potom zdravie.'];break
  case 'g':lines=['Každý živý hrdina','získa štít na '+n+' bodov','proti útoku bossa','v tomto ťahu.'];break
  case 'A':lines=['Aegis získa štít '+n,'a prevezme útok na','jedného hrdinu.','Plošný útok ostáva.'];break
  case 'a':lines=['Sila útoku je '+n+'.','Ak minieš poslednú','energiu, Chronos','udrie ešte za 1 bod.',last?'Bonus je aktívny.':''];break
  case 'r':lines=['Zaplatíš 1 energiu','a získaš '+n+' späť.','Teraz budeš mať '+(s.e+n-1)+'.','Ďalší ťah začneš','s 3 namiesto 4.'];break
  case 'u':lines=['Sila útoku je '+n+'.','Hneď odpáliš všetky','dávky aj cez štít.',blaze?'Oheň spolu za '+s.fire.reduce((a,b)=>a+b,ignition)+'.':'Boss zatiaľ nehorí.',last?'Chronos pridá úder +1.':''];break
  case 'B':lines=['Sila útoku je '+n+'.','Z útoku predošlej karty','v tomto ťahu pridáš','+'+echo+' (najviac 5).',last?'Chronos pridá úder +1.':''];break
  case 'w':lines=['Najbližší útok bossa','oslabíš o '+n+' body.','Pri plošnom útoku','chráni celý tím.'];break
  case 'h':lines=stack?['Pridáš '+(stack>1?'2 dávky':'1 dávku')+' horenia',(n===4?'po 4 body. Pred':'po 5 bodov. Pred'),'každým ťahom bossa','vybuchne jedna dávka','a obíde jeho štít.']:['Boss už má 4 dávky.','Ďalšie sa nezmestia.','Najprv nechaj jednu','zhorieť.'];break
  case 'p':lines=['Sila útoku je '+n+'.','Za každý zásah, ktorý','štít úplne zastaví,','vrátiš bossovi útok','za ďalšie 4 body.'];break
  case 'C':{
   // Paying the last energy can change a focused strike into a team hit.
   const spread=a.intent({...s,e:Math.max(0,s.e-cost)}).target.length>1
   lines=[stack?'Zapáliš bossa za '+n+'.':'Horenie je plné.','Pri plošnom útoku','získa vybraný hrdina','aj štít na 4 body.',s.e<cost?'':spread?'Štít sa aktivuje.':'Teraz bez štítu.'];break
  }
  case 'l':lines=['Obnovíš jednému','hrdinovi až '+n+' HP.','Čo sa nezmestí do','zdravia, získa ako štít.'];break
  case 't':lines=['Každý živý hrdina','si doplní až '+n+' HP.','Vybraný dostane','ďalšie 3 HP, spolu','najviac '+(n+3)+' HP.'];break
  case 'x':lines=blaze?['Boss horí. Sila útoku','stúpne z '+n+' na '+(n+10)+'.','Horenie zostane,','liečenie sa nespustí.']:['Sila útoku je '+n+'.','Zranenému s najmenej','HP doplníš 2 HP.','Ak boss horí, namiesto','liečenia útočíš za '+(n+10)+'.'];break
  case 'E':lines=['Hrdinovi doplníš','až '+n+' HP hneď.','Ak prežije, na začiatku','ďalšieho ťahu získa','opäť až '+n+' HP.'];break
  default:lines=(rank?card.rankII:card.face).split('|')
 }
 const target=goal(a,slot)
 const prompt=!key?'Chýba energia':view.next?'V poradí':target==='team'?'Ťukni na tím':target==='ally'?'Vyber spojenca':'Ťukni na bossa'
 return {name:card.name+(rank?' II':''),cost,color,prompt,lines:lines.filter(Boolean)}
}

export function paintGuide(g,tip){
 if(!tip)return
 const {name,lines,cost,prompt,color}=tip
 const w=308,h=106+lines.length*29
 g.save()
 g.translate(1347,165)
 const bevel=(offset,cut)=>{
  const x=offset,r=w-offset,b=h-offset
  g.beginPath();g.moveTo(x+cut,x);g.lineTo(r-cut,x);g.lineTo(r,x+cut)
  g.lineTo(r,b-cut);g.lineTo(r-cut,b);g.lineTo(x+cut,b);g.lineTo(x,b-cut);g.lineTo(x,x+cut);g.closePath()
 }
 const gold=g.createLinearGradient(0,0,0,h)
 for(const [p,c] of [[0,'#ffec93'],[.25,'#cd8430'],[.58,'#87642c'],[1,'#ffdd81']])gold.addColorStop(p,c)
 bevel(0,15);g.fillStyle='#030b19';g.fill();g.lineWidth=2.8;g.strokeStyle=gold;g.stroke()
 bevel(5,12);g.clip()
 const body=g.createLinearGradient(0,0,0,h)
 body.addColorStop(0,'#102b45');body.addColorStop(1,'#030d1e')
 g.fillStyle=body;g.fillRect(0,0,w,h)
 g.fillStyle=color+'16';g.fillRect(0,0,w,49)
 g.fillStyle='#041124';g.fillRect(0,h-46,w,46)
 const rule=g.createLinearGradient(0,0,w,0)
 rule.addColorStop(0,'#d7ad5100');rule.addColorStop(.5,'#ffdc84');rule.addColorStop(1,'#d7ad5100')
 g.fillStyle=rule;for(const y of [49,h-46])g.fillRect(0,y,w,1.5)
 g.textBaseline='middle'
 g.beginPath();g.moveTo(29,10);g.lineTo(45,28);g.lineTo(29,46);g.lineTo(13,28);g.closePath()
 g.fillStyle='#093254';g.fill();g.strokeStyle=color;g.lineWidth=1.6;g.stroke()
 g.fillStyle='#fff5cb';g.font='bold 22px Georgia,serif';g.textAlign='center';g.fillText(String(cost),29,29)
 g.font='bold 25px Georgia,serif';g.fillStyle='#ffe59b';g.fillText(name,173,29,235)
 g.font='bold 22px "Noto Sans",system-ui,sans-serif';g.fillStyle='#f0f7ff'
 for(const [i,line] of lines.entries())g.fillText(line,154,70+i*29,281)
 g.font='bold 23px system-ui,sans-serif';g.fillStyle=color;g.fillText(prompt,154,h-24,282)
 bevel(5,12);g.strokeStyle='#b68745';g.lineWidth=1.6;g.stroke()
 g.restore()
}
