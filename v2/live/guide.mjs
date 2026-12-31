import {byKey,goal,heroes,prize,outcome} from './combat.mjs'
import {previewLine} from './forecast.mjs'

// One hero in a profile, the full party in combat and in the guide.
export const passiveLabel='Pasívna schopnosť'
export const passivesLabel='Pasívne schopnosti'

// Both renderers use the state at the visible hit, never the future turn.
export const fallenBossLabel=s=>outcome(s)==='draw'?'REMÍZA':s.b?'PORAZENÝ':'PORAZENÁ'

const colors=['#79ddff','#ffa890','#ffb254','#6bf2ce']
const promptFor=target=>target==='team'?'Ťukni na tím':target==='ally'?'Vyber spojenca':'Ťukni na bossa'

// After paying, both the target of an energy-dependent strike and
// the signatory of the Keeper's order can differ from the current HUD.
function insurance(a,s,owner,cost,n,ignition){
 const after={...s,e:Math.max(0,s.e-cost)}
 if(s.b&&s.t===2){
  after.signer=owner
  after.attended=s.attended|(1<<owner)
 }
 const {fortify,target,forces}=a.intent(after)
 const hits=target.filter(i=>forces[i]>0)
 const covered=hits.filter(i=>s.sh[i]>=forces[i]).length
 const blocked=hits.length===1?heroes[a.slots[hits[0]]].name+' potrebuje štít '+forces[hits[0]]+'.':
  'Úplné bloky '+covered+' z '+hits.length
 const lethal=s.boss<=Math.max(0,n-s.ward)+(s.fire[0]||0)+ignition
 const note=s.e<cost?'Najviac +12 za tím.':lethal?'Boss už nezaútočí.':fortify||!hits.length?'Teraz bez útoku.':
  covered?'Teraz +'+4*covered+' za '+covered+(covered===1?' blok.':' bloky.'):blocked
 return ['Hneď udrieš za '+n+'.','Za každého, komu štít','v tomto ťahu pokryje','celý zásah, pridáš 4.',note]
}

function ultimate(a,s,i){
 const id=a.slots[i],h=heroes[id]
 if(!h||!s.life[i])return null
 const slots=Math.min(2,Math.max(0,4-s.fire.length))
 const lines=[
  ['Každý živý hrdina','získa štít na 8 bodov.','Polovicu pohlteného','útoku vrátiš bossovi,','spolu najviac 8 bodov.'],
  ['Základný útok je 14.','Pridaj 4 za každého','spojenca, ktorý už','v tomto ťahu hral kartu.','Teraz udrieš za '+(14+4*a.allies(s))+'.'],
  ['Udrieš za 12 a pridáš','dve dávky ohňa po 4.','Zmestia sa najviac 4.','Každý ťah zhorí jedna.', ['Oheň je už plný.','Pribudne len jedna.','Zmestia sa obe.'][slots]],
  ['Každému živému','doplníš až 8 HP.','Zvyšok sa zmení na','štít, najviac 5 bodov','pre každého hrdinu.']
 ][id]
 return {name:h.title,cost:2,color:colors[id],lines,prompt:promptFor(goal(a,'!'+i))}
}

// A reward describes its actual future tier, independent of the last turn
// of the previous fight. During an exchange the old card has a second slot.
export function offerGuide(r,old=false,tier=null){
 const id=old?r.out:r.selected
 if(r.prize||!id)return null
 const card=byKey.get(id),hero=prize.owner(id),upgrade=!old&&card.starter
 const n=(tier==null?upgrade:tier===2)?card.upgraded:card.value
 const extra={
  a:['Udrieš za '+n+'.','Ak minieš poslednú','energiu, Chronos','pridá ďalší 1 bod.'],
  r:['Zaplatíš 1 energiu','a získaš '+n+' späť.','Ďalší ťah začneš','s 3 namiesto 4.'],
  u:['Udrieš za '+n+' a hneď','odpáliš všetky dávky','ohňa. Horenie prejde','aj cez štít bossa.'],
  B:['Udrieš za '+n+'. Pridáš','priamy útok predošlej','karty v rovnakom ťahu,','najviac 5 bodov.'],
  v:['Vyber jedného hrdinu.','Jeho štít pohltí až '+n,'bodov poškodenia','v tomto ťahu.'],
  d:['Aegis udrie za '+n+'.','Ak pri útoku má štít,','udrie za '+(n+3)+'. Štít si','pritom ponechá.'],
  g:['Každý živý hrdina','získa štít na '+n+' bodov','proti útoku bossa','v tomto ťahu.'],
  A:['Aegis získa štít '+n,'a prevezme útok na','jedného hrdinu.','Plošný útok ostáva.'],
  w:['Najbližší útok bossa','oslabíš o '+n+' body.','Pri plošnom útoku','chrániš celý tím.'],
  h:['Pridáš dve dávky ohňa','po '+n+'. Každý ťah zhorí','jedna aj cez štít bossa.','Zmestia sa najviac 4.'],
  p:['Hneď udrieš za '+n+'.','Za každého, komu štít','v tomto ťahu pokryje','celý zásah, pridáš 4.','Tri bloky = útok '+(n+12)+'.'],
  C:['Pridáš dávku ohňa','za '+n+'. Ak boss útočí','na viacerých, vybraný','hrdina získa aj štít 4.'],
  l:['Hrdinovi doplníš','až '+n+' HP. Čo sa do','zdravia nezmestí,','pridáš k jeho štítu.'],
  t:['Všetkým živým doplníš','až '+n+' HP. Vybranému','hrdinovi pridáš ešte','3 HP, spolu až '+(n+3)+'.'],
  x:['Udrieš za '+n+' a najslabší','zranený získa 2 HP.','Ak boss horí, udrieš','za '+(n+10)+' bez liečenia.','Horenie ostane.'],
  E:['Hrdinovi doplníš','až '+n+' HP hneď.','Ak prežije, na začiatku','ďalšieho ťahu získa','opäť až '+n+' HP.']
 }
 const label=old?'Vyradíš':upgrade?card.value+' → '+n:'Nová karta'
 return {name:card.name+(upgrade?' II':''),cost:card.cost,color:colors[hero],lines:extra[id],
  prompt:heroes[hero].name+'  ·  '+label}
}

// A slot can be replaced by a reward. Resolve the equipped card, its tier
// and the current condition. Only the attack preview uses a private copy.
export function explain(view){
 const {ctx:{a},run:{s},key,info}=view
 if(view.run.reward)return offerGuide(view.run.reward)
 if(Number.isInteger(view.ult)&&view.ult>=0){
  const tip=ultimate(a,s,view.ult)
  return tip&&{...tip,forecast:previewLine(view)}
 }
 const slot=key??(!view.fx&&info?.[2])
 if(!slot||!s.hand.includes(slot))return null
 const id=a.active(slot),card=byKey.get(id),rank=a.up(slot)
 const cost=a.cost(slot),n=rank?card.upgraded:card.value
 const owner=a.owner(slot),hero=a.slots[owner]
 const color=colors[hero]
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
  case 'p':lines=insurance(a,s,owner,cost,n,ignition);break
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
 const prompt=!key?'Chýba energia':view.next?'V poradí':promptFor(target)
 return {name:card.name+(rank?' II':''),cost,color,prompt,lines:lines.filter(Boolean),forecast:previewLine(view)}
}

export function paintGuide(g,tip,at=1347){
 if(!tip)return
 const {name,lines,cost,prompt,color}=tip
 const extra=tip.forecast?29:0
 const w=308,h=106+lines.length*29+extra
 g.save()
 g.translate(at,165-extra)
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
 if(tip.forecast){
  g.fillStyle='#ffdc84'
  g.fillText(tip.forecast,154,70+lines.length*29,281)
 }
 g.font='bold 23px system-ui,sans-serif';g.fillStyle=color;g.fillText(prompt,154,h-24,282)
 bevel(5,12);g.strokeStyle='#b68745';g.lineWidth=1.6;g.stroke()
 g.restore()
}
