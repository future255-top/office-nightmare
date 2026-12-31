import {explain,offerGuide,fallenBossLabel} from './guide.mjs'
import {attackHeader,phaseBox,phaseNotice} from './forecast.mjs'
import {healthFrame} from './health.mjs'
import {groupFor,feetAt,liftAt,profile,bossShift,home} from './space.mjs'
import {imageLabels} from './lettering.mjs'
// The same campaign and hit boxes, displayed entirely by native image elements.
// No canvas, GPU readback, pixel probing or offscreen surfaces in this module.
import {visibleState,canPlay,imagePaths} from './presentation.mjs'
import {player} from './frames.mjs'
import {layout} from '../../docs/simulations/k25-hand.mjs'
import {sets} from '../../docs/simulations/k25-collection.mjs'
import {at,swap} from '../../docs/simulations/k27-panel.mjs'
import {gauge} from '../../docs/simulations/k26-ulti.mjs'
import {prize,byKey,heroes,names,selectionTarget,over,nextTeam} from './combat.mjs'

const order=sets.flatMap(s=>s.cards.map(c=>c.key))
const pct=(v,base)=>100*v/base+'%'
export function imageBoard(root,art,book){
 root.className='image142'
 let stamp='',mode=null
 let team,ui,glow,group,xs,dx,dy,enemy,counter
 function place(parent,cls,x,y,w,h,str,pt=27){
  const n=document.createElement('div')
  n.className=cls
  Object.assign(n.style,{left:pct(x,1672),top:pct(y,941),width:pct(w,1672),height:pct(h,941),fontSize:pt/16.72+'cqw'})
  if(str!=null)n.textContent=str
  parent.append(n);return n
 }
 function image(parent,key,x,y,w,h,sx=0,sy=0,sw=art[key].naturalWidth,sh=art[key].naturalHeight){
  const n=place(parent,'crop142',x,y,w,h)
  const im=art[key].cloneNode()
  Object.assign(im.style,{width:pct(art[key].naturalWidth,sw),height:pct(art[key].naturalHeight,sh),left:pct(-sx,sw),top:pct(-sy,sh)})
  n.append(im)
  return n
 }
 function field(next,view){
  mode=next;root.replaceChildren()
  const b=view.run.s.b
  group=view.fx??groupFor(view.ctx)
  xs=group.pos.map(i=>home[i])
  ;[dx,dy]=bossShift(group,b)
  stamp='';action=movie=null
  image(root,view.run.reward?'victory':'floor',0,0,1672,941)
  team=[];enemy=null
  if(!view.run.reward){
   const arena=place(root,'arena',0,79,1672,507)
   arena.style.overflow='hidden'
   // Child percentages use the same reference plane as the HUD.
   const layer=place(arena,'plane',0,0,1672,941)
   layer.style.height=pct(941,507)
   if(b&&art.room)image(layer,'room',0,0,1672,621)
   for(const i of group.order){
    const [x,y]=feetAt(group,i)
    image(layer,'figures',x-204,y-351,408,386,1240,0,408,386)
   }
   enemy=b&&art.keeper?image(layer,'keeper',679+dx+(group.field?.boss?31:0),8+dy+(group.field?.boss?48:0),338,338):
    image(layer,'figures',216+dx,dy,1240,386,0,b*386,1240,386)
   team=group.rigs.map((id,i)=>{
    const [x,y]=feetAt(group,i)
    return image(layer,'figures',x-206,y-403,412,338,id*412,772,412,338)
   })
  }
  ui=place(root,'hud142',0,0,1672,941)
  glow=place(root,'spells142',0,0,1672,941)
 }
 const text=(x,y,w,h,label,pt,cls='tab142')=>place(ui,cls,x,y,w,h,label,pt)
 function card(key,x,y,rank=0,selected=false,locked=false,w=144){
  const i=order.indexOf(key),h=w*473/336
  const n=image(ui,'cards',x-w/2,y-h/2,w,h,i%8*224,(Math.floor(i/8)+rank*2)*315,224,315)
  n.setAttribute('aria-label',byKey.get(key).name)
  imageLabels(n,key,rank)
  if(selected)n.classList.add('bright142')
  if(locked)n.classList.add('locked142')
 }
 const bars=[]
 let moving=false
 function bar(x,y,w,h,hp,max,color){
  const n=text(x,y,w,h,hp+' / '+max,26,'bar142')
  bars.push({n,hp,max})
  n.style.setProperty('--fill',pct(hp,max));n.style.setProperty('--hp',color)
 }
 function prizes(r){
  text(29,711,1612,208,'',24,'tray142')
  if(r.prize){
   text(54,738,221,145,'Tvoj balík\n9 / 9',31)
   prize.deck(r).forEach(({key,rank},i)=>card(key,346+i*111+Math.floor(i/3)*18,814,rank-1,key===r.selected,false,96))
   text(1330,761,273,102,'Ďalší súboj',31,'gold142')
   return
  }
  if(r.replacing){
   text(58,749,309,62,'Čo vymeníš?',32)
   text(62,836,262,56,'Späť',25,'gold142')
   prize.candidates(r).forEach(({key,locked},i)=>card(key,swap[i],814,0,r.out===key,locked,136))
   text(922,774,82,70,'→',52,'')
   card(r.selected,swap[3],814,2,false,false,136)
   text(1230,787,355,80,'Potvrdiť výmenu',28,r.out?'gold142':'tab142')
   return
  }
  text(54,738,355,84,'Vyber jednu\nodmenu',34,'plain142')
  text(74,848,347,55,(r.filter===null?'Všetci hrdinovia':names[r.filter])+'  ▾',24)
  const list=prize.pages(r)
  if(list.length>1){
   text(444,770,68,85,'❮',47,'plain142')
   text(1207,770,68,85,'❯',47,'plain142')
  }
  list[r.page].forEach((key,i)=>card(key,at[i],814,2,r.selected===key,false,137))
  const value=byKey.get(r.selected)
  text(1293,730,324,74,value?.name||'Vyber kartu',27,'plain142')
  text(1303,812,304,76,value&&!value.starter?'Vymeniť kartu':'Potvrdiť odmenu',25,value?'gold142':'tab142')
 }
 function guide(tip,x=1346){
  if(!tip)return
  const extra=tip.forecast?29:0
  const lines=[tip.cost+'  ·  '+tip.name,...tip.lines]
  if(tip.forecast)lines.push(tip.forecast)
  text(x,165-extra,310,252+extra,[...lines,tip.prompt].join('\n'),21,'guide19')
 }
 function hud(view,s,hp,ward,notice){
  const {run,key,ult,ctx:{a}}=view,r=run.reward
  ui.replaceChildren();bars.length=0;moving=false
  const life=r?(r.prize?r.healed:r.before):s.life
  xs.forEach((x,i)=>{
   const id=a.slots[i]
   bar(x-111,634,222,28,life[i],a.life[i],['#1598ef','#d32136','#ee8a17','#009064'][id])
   if(!r&&(group.caster>=0||group.custom)){
    text([300,680,1104][group.pos[i]],586,236,42,names[id],27).style.color=heroes[id].color
   }
  })
  if(r){
   prizes(r)
   guide(offerGuide(r))
   if(r.replacing&&r.out)guide(offerGuide(r,true),17)
   if(r.before.includes(0)){
    const info=nextTeam(r)
    text(357,483,974,64,'Núdzová pomoc  ·  '+info.party.map(i=>names[i]+' '+info.pool[i].hp+' HP').join('   ·   '),25)
   }
   return
  }
  const target=selectionTarget(view)
  const [title,detail]=attackHeader(a,s,hp,view.fx)
  text(325,13,65,48,s.turn,32,'ink142')
  if(s.b)text(51,12,168,50,'LEVEL 2',32,'ink142')
  text(624,0,414,34,s.b?(s.late?'Deadline Keeper II':'Deadline Keeper'):'Excel Hydra',29,'title19')
  bar(513,41,632,25,hp,s.b?136:80,'#11b94b')
  text(1258,11,178,54,!hp?fallenBossLabel(s):title+'\n'+detail,20,'intent142')
  if(ward){
   text(1033,0,119,38,'◆ '+ward,25)
   text(795+dx,209+dy,196,138,'',12,'ward142')
  }
  counter=null
  if(target==='boss')text(489+dx,357+dy,685,65,'',12,s.b?'ring142 foe142':'ring142 foe142 emerald20')
  team.forEach((hero,i)=>{
   hero.style.opacity=s.life[i]?1:.27
   if(s.life[i]&&target&&target!=='boss')text(feetAt(group,i)[0]-146,551+liftAt(group,i),292,36,'',12,'ring142')
   if(s.life[i]&&s.sh[i])text(xs[i]+119,620,64,53,s.sh[i],24,'guard142')
  })
  const m=gauge(a,s)
  const caption=m.mode==='ready'?'Vybrať  ·  2 ⚡':m.mode==='spent'?'Použitá':m.mode==='short'?'Chýba energia':'Nabíjanie'
  if(s.life.some(Boolean))text(54,578,222,98,'ULTI    '+m.points+' / '+m.cap+'\n'+caption,23,m.mode==='ready'?'gold142':'tab142')
  else text(54,578,222,98,'ULTI\nNedostupná',23)
  text(156,733,92,36,s.e+' / 4',31,'ink142')
  text(148,797,102,36,'Balík '+s.pile.length,24,'ink142')
  text(148,859,102,36,'Odklad '+s.discard.length,22,'ink142')
  if(ult!==null&&m.mode==='ready'){
   text(30,712,1611,204,'',24,'tray142')
   text(42,767,190,85,'Späť',27)
   for(let i=0;i<3;i++){
    const h=heroes[a.slots[i]],avail=m.choices.includes(i)
    const n=text(246+group.pos[i]*391,726,377,175,h.title+'\n'+(avail?h.effect.join(' '):'Nedostupná'),23,i===ult?'gold142':'tab142')
    if(!avail)n.classList.add('locked142')
   }
   text(1420,749,192,132,!target?'Vyber\nhrdinu':target==='boss'?'Ťukni\nna bossa':'Ťukni\nna tím',27,'plain142')
  }else if(!over(s)){
   for(const slot of layout(s.hand))card(a.active(slot.key),slot.x,slot.y-(key===slot.key?16:0),Number(a.up(slot.key)),key===slot.key,a.cost(slot.key)>s.e)
  }
  const tip=explain(view)
  guide(tip)
  if(s.loan)text(1371,606,254,64,'Ďalší ťah  −1 ⚡',23)
  if(!tip&&view.info&&!view.fx)text(414,83,844,116,view.info.join('\n'),23)
  else{
   if(s.fire.length)text(986,84,184,47,'Oheň '+s.fire.join('+'),24)
   if(notice)text(...phaseBox,notice,24)
  }
 }
 function simple(a){
  const enemy=a.owner<0,ultimate=a.code?.startsWith('!')
  const tone=enemy?(a.before.b?'#de71ff':'#78ff20'):profile(a,a.owner).ink
  const paths=imagePaths(a)
  if(!paths.length)return
  const src=paths[0].from
  function burst(x,y,r,delay,time,css){
   const el=place(glow,css,x-r,y-r,2*r,2*r)
   el.style.color=tone
   el.style.setProperty('--start143',delay+'s')
   el.style.animationDuration=time+'s'
   return el
  }
  burst(src[0],src[1],ultimate?94:51,0,a.at,'charge142')
  for(const {to:[x,y]} of paths){
   const fx=burst(src[0],src[1],ultimate?33:18,a.at*.52,a.at*.48,'shot142')
   fx.style.setProperty('--dx',(x-src[0])/16.72+'cqw')
   fx.style.setProperty('--dy',(y-src[1])/16.72+'cqw')
   burst(x,y,ultimate?159:94,a.at-.04,.48,'impact142')
  }
 }
 let action=null,movie=null
 function effects(fx,t,reduce){
  if(action!==fx){
   glow.replaceChildren()
   for(const member of team||[])member.style.visibility=''
   action=fx;movie=null
   if(!fx||reduce)return
   if(canPlay(book,fx))movie=player(book,fx,glow,team[fx.owner])
   else simple(fx)
   function label(i,value,at,shield=false){
    if(!value)return
    const n=place(glow,'damage142',feetAt(fx,i)[0]-82+(shield?79:0),(shield?325:265)+liftAt(fx,i),164,92,
     (shield?'◆ ':'')+(value>0?'+':'−')+Math.abs(value))
    n.style.color=shield?'#a1eeff':value>0?'#99ffaf':'#ffc9a6'
    n.style.setProperty('--start143',at+'s')
    n.style.animationDuration='.65s'
   }
   for(const i of [0,1,2]){
    label(i,fx.delta?.[i],fx.mendAt??fx.at)
    label(i,fx.gain?.[i],fx.shieldAt??fx.finish,true)
    label(i,fx.gains?.[i],fx.release)
    label(i,-fx.loss?.[i],fx.impact)
   }
   if(fx.remember)label(fx.rememberSlot,1,fx.release,true)
   for(const {at,block,lost,kind} of fx.hits){
    const x=kind==='fire'?623:kind==='echo'?1027:1210
    for(const [amount,shield] of [[lost,false],[block,true]])if(amount){
     const n=place(glow,'damage142',x+dx-82,205+dy+(shield&&lost?55:0),164,96,(shield?'◆ ':'')+'−'+amount)
     n.style.color=shield?'#82ffbb':'#fff8df'
     n.style.setProperty('--start143',at+'s')
     n.style.animationDuration='.64s'
    }
   }
  }
  if(movie?.failed()){movie=null;simple(fx)}
  movie?.show(t)
  // Browser animation time must stop with the game, including while loading.
  if(fx&&!reduce)glow.style.setProperty('--time143',-t+'s')
 }
 function paint(view,t,fps){
  const {run,fx}=view
  const next=run.reward?'reward':run.s.b+'-'+(run.team||0)
  if(mode!==next||group.field!==(fx??view.ctx).field)field(next,view)
  const {state:s,hp,ward}=visibleState(run,fx,t)
  if(enemy){
   const u=fx?.killAt==null?0:Math.min(1,Math.max(0,(t-fx.killAt)/1.86))
   const hot=s.b&&s.late&&(fx?.phaseAt==null||t>=fx.phaseAt+.57)
   enemy.style.opacity=String(!fx&&!hp?0:1-u)
   enemy.style.transform='translateY('+u*(s.b?7:29)+'%) rotate('+u*(s.b?8:-4)+'deg)'
   enemy.style.filter=hot?'sepia(.44) saturate(2) hue-rotate(-27deg) drop-shadow(0 0 .65cqw red)':''
  }
  const pulse=healthFrame(fx,t,view.reduced)
  const notice=phaseNotice(view.ctx.a,s,hp,pulse)
  const key=JSON.stringify([view.seq,view.next,view.key,view.ult,view.info,run.reward,s===run.s,s.turn,hp,ward,notice,s.sh,s.life,s.e,s.fire,view.reduced])
  if(stamp!==key){stamp=key;hud(view,s,hp,ward,notice)}
  if(!run.reward&&(moving||pulse)){
   bars.forEach(({n,hp,max},i)=>{
    const value=pulse?.[i]?.value??hp
    n.style.setProperty('--fill',pct(value,max))
    n.textContent=Math.round(value)+' / '+max
   })
   moving=!!pulse
  }
  if(counter&&!view.reduced&&!run.reward&&fps&&fps!==counter.textContent)counter.textContent=fps
  effects(fx,t,view.reduced)
 }
 paint.waiting=()=>!!movie?.waiting()
 return paint
}
