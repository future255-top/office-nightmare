const W=1200,H=658
const ivory='#ffedc5', frost='#eaf4ff',gold='#ecbe6c',muted='#a5bdd6',blue='#71d9ff',green='#7bf4bd',red='#ff987c',copper='#ffbf5b',theme=['#6ed3ff','#ff9998','#ffbb6e']
function paint(ctx,art,ui){
 const d=ui.d,{s,a}=d,{slots}=a,b=s.b,sel=d.pending,fin=over(s),win=!s.boss,items=[],p=predict(d),{x,y,r}=p
 function gradient(x,y,x2,y2,colors){
  const g=ctx.createLinearGradient(x,y,x2,y2)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 function shape(x,y,w,h,r=8){
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.lineTo(x+w-r,y);ctx.lineTo(x+w,y+r);ctx.lineTo(x+w,y+h-r);ctx.lineTo(x+w-r,y+h);ctx.lineTo(x+r,y+h);ctx.lineTo(x,y+h-r);ctx.lineTo(x,y+r);ctx.closePath()
 }
 function box(x,y,w,h,top,bot,edge='#465d78',r=8,width=1.5){
  shape(x,y,w,h,r);ctx.fillStyle=gradient(x,y,x,y+h,[top,bot]);ctx.fill()
  if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke()}
 }
 function txt(str,x,y,size,color=frost,align='left',max=900,face=false,weight=650){
  ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
  ctx.font=(weight>=650?'bold ':'')+size+'px '+(face?'Georgia,"DejaVu Serif",serif':'Arial,"DejaVu Sans",sans-serif')
  ctx.fillText(String(str),x,y,max)
 }
 function block(str,x,y,width,size,color=frost,weight=500){
  ctx.font=(weight>=650?'bold ':'')+size+'px Arial,"DejaVu Sans",sans-serif'
  let line=''
  for(const w of str.split(' ')){
   if(ctx.measureText(line+' '+w).width>width&&line){txt(line,x,y,size,color,'left',width,false,weight);y+=size*1.35;line=''}
   line+=(line?' ':'')+w
  }
  txt(line,x,y,size,color,'left',width,false,weight);return y+size*1.35
 }
 function imageFill(im,x,y,w,h,k=.5,l=.5){
   const z=Math.max(w/im.width,h/im.height),ww=z*im.width,hh=z*im.height
   ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();ctx.drawImage(im,x-(ww-w)*k,y-(hh-h)*l,ww,hh);ctx.restore()
 }
 function area(id,label,x,y,w,h){items.push({id,label,x,y,w,h})}
 function button(id,str,x,y,w,h,on=false,available=true,size=19){
  ctx.save()
  if(!available)ctx.globalAlpha=.46
  box(x,y,w,h,on?'#884d14':'#1c3550',on?'#47230c':'#081525',on?'#ffe09a':'#ab834c',9,on?2.4:1.6)
  shape(x+4,y+4,w-8,h-8,6);ctx.strokeStyle=on?'#edaf54':'#77572e';ctx.lineWidth=1;ctx.stroke()
  txt(str,x+w/2,y+h/2+1,size,on?'#fff5d5':ivory,'center',w-20,true)
  if(available)area(id,str,x,y,w,h)
  ctx.restore()
 }
 function line(x,y,w,color='#495e76'){
   ctx.fillStyle=color;ctx.fillRect(x,y,w,1.4)
 }
 ctx.save();ctx.fillStyle=gradient(0,0,0,H,['#122339','#060c16']);ctx.fillRect(0,0,W,H)
 ctx.fillStyle=gradient(0,0,W,0,['#73412400','#ffdf97','#73412400']);ctx.fillRect(0,0,W,3)
 function bar(x,y,w,h,n,max,c){
  box(x,y,w,h,'#040a13','#111c24','#51627a',4)
  const len=(w-2)*Math.min(1,n/max)
  if(len>0)box(x+1,y+1,len,h-2,c,c+'98',null,Math.min(3,len/2))
 }
 function pic(im,l,t,w,h,pan=.5){
  ctx.save();shape(l,t,w,h,7);ctx.clip();imageFill(im,l,t,w,h,pan,.39);ctx.restore()
 }
 function face(who,l,t,w,h){pic(art['hero'+who],l,t,w,h,[.96,.81,.11,.5][who])}
 function head(title,tag){
  txt(title,24,30,27,ivory,'left',650,true)
  txt(tag,25,66,17,muted,'left',975,false,500)
  button('close','Späť do boja',989,15,190,53,false,true,17)
  line(20,88,1160,'#967440')
 }
 if(ui.modal==='setup'){
  const opt=ui.draft
  for(let i=0;i<2;i++){
   const l=i*600
   pic(art['boss'+i],l,3,600,176)
   ctx.fillStyle=gradient(l,0,l+600,0,i===0?['#08142633','#081326ff']:['#081326ff','#08132644'])
   ctx.fillRect(l,3,600,176)
  }
  ctx.fillStyle=gradient(0,8,0,180,['#040a1511','#08132655','#081326ff']);ctx.fillRect(0,3,1200,178)
  txt('O F F I C E    N I G H T M A R E S     /     K 1 . 6 . 1',600,36,17,gold,'center',700)
  txt('Deadline Keeper',600,86,39,ivory,'center',780,true)
  txt('5 kariet na ťah    ·    4 energie    ·    1 tímová ulti',600,139,20,frost,'center',920)
  if(ui.started)button('close','Späť do boja',990,16,189,49,false,true,17)
  const spec=profile(opt.style,opt.hp)
  line(28,173,1144,'#977442')
  txt('Životy Keepera',33,215,22,ivory,'left',244,true)
  healthOptions.forEach((v,j)=>button('hp:'+v,v+' HP',302+j*176,186,165,57,v===opt.hp,true,21))
  txt('Štýl útoku',33,287,22,ivory,'left',222,true)
  moves.forEach((m,j)=>button('style:'+j,m.title,253+j*232,259,222,57,opt.style===j,true,19))
  box(30,335,1140,113,'#1b304a','#0d192c','#7f6a45')
  txt(spec.move==='normal'?'Útoky':'Každý tretí ťah',49,369,18,gold,'left',235,true)
  txt(describe(spec),254,369,18,frost,'left',893,false,500)
  txt('Fáza II',49,412,18,gold,'left',184,true)
  txt('Pri '+(spec.hp/2)+' HP alebo menej zosilnejú ďalšie útoky o 3. Nadčas mení cieľ pri minutí poslednej energie.',254,412,17,muted,'left',893,false,500)
  button('example','Skúška poradia   ·   Posledný podpis',32,469,482,58,false,true,19)
  button('history','Výsledky  ('+ui.results.length+')',527,469,267,58,false,!!ui.results.length,19)
  button('random','Nové rozdanie od Hydry',807,469,360,58,false,true,18)
  button('begin','Začať od Hydry',32,544,554,65,false,true,23)
  button('keeper',s.b?'Zopakovať Keepera':'Hrať iba Keepera',602,544,565,65,true,true,23)
  txt('Rozdanie '+ui.seed+'   ·   Po Hydre sa vráti polovica straty HP.',310,633,16,muted,'center',544,false,500)
  txt((ui.last?'HP po Hydre':'Modelové HP')+'   ·   '+(s.b?titles[d.team]+'   ·   '+(d.prize?label(a,d.prize[1]):'Bez odmeny'):'Pôvodná trojica   ·   Absolútna hodnota II'),884,633,16,muted,'center',557,false,500)
 }else if(ui.modal==='example'){
  const cfg={...ui.draft,style:3},sample=practice(cfg)
  txt('Posledný podpis',30,37,29,ivory,'left',690,true)
  txt('Skúšobný 3. ťah   ·   Rozdanie 6   ·   Modelové HP   ·   Keeper '+sample.s.boss+' / '+cfg.hp+' HP',31,75,17,muted)
  button('close','Nastavenia',965,19,205,55,false,true,18)
  line(28,101,1144,'#977442')
  txt('Kto zahrá posledný, dostane zásah za 16. Ostatní dostanú za 8.',600,137,24,ivory,'center',1130,true)
  txt('Začni Validáciou dát na Chronosa a zahraj Absolútnu hodnotu II. Potom zmeň poradie dvoch kariet.',600,179,18,frost,'center',1125,false,500)
  ;['vadp','vapd'].forEach((seq,j)=>{
   const sim=practice(cfg,seq),q=predict(sim),l=30+j*580,tone=q.y.life.some(z=>!z)?red:green
   box(l,217,558,303,'#1c344f','#091424',tone,12,2)
   txt('Podpis má '+roster[sim.s.signer],l+279,247,22,tone,'center',516,true)
   ;[seq[2],seq[3]].forEach((key,i)=>{
    const x=l+21+i*281
    pic(art[key],x,273,235,81)
    txt(card[key][0],x+117,378,17,ivory,'center',239)
   })
   txt('›',l+279,314,35,gold,'center')
   line(l+20,403,518)
   q.y.life.forEach((v,i)=>{
    const x=l+99+180*i
    txt(roster[i],x,432,17,colors[i],'center',169,true)
    txt(sample.s.life[i]+' → '+v+' HP',x,475,20,v?frost:red,'center',164)
   })
  })
  txt('Obe poradia stoja 4 energie. Keeper stratí '+predict(practice(cfg,'vadp')).damage+' HP v oboch prípadoch.',600,553,18,frost,'center',1115,false,500)
  button('trial','Zahrať tento ťah   ›',364,584,472,58,true,true,22)
 }else if(ui.modal==='history'){
  txt('Výsledky súbojov',25,31,27,ivory,'left',700,true)
  txt('Posledných osem výsledkov do zatvorenia súboru. Hviezdička označuje modelové HP po preskočení Hydry.',25,64,17,muted,'left',943,false,500)
  button('close','Nastavenia',980,15,200,53,false,true,18)
  line(20,88,1160,'#967440')
  const xs=[24,130,320,535,741,851,934,1071,1185]
  ;['Súboj','Podmienky','Zostava','Odmena','Výsledok','Ťahy','HP tímu','Nažive'].forEach((v,i)=>txt(v,xs[i],121,17,gold))
  ui.results.forEach((v,i)=>{
   const y=145+i*63
   line(20,y,1160)
   txt((v.b?'Keeper':'Hydra')+(v.training?' *':''),xs[0],y+19,16,ivory)
   txt('#'+v.seed,xs[0],y+44,15,muted)
   txt(v.hand+' k.   ·   '+(v.b?v.bossHP:80)+' HP',xs[1],y+19,16,frost)
   txt(v.b?moves[v.style].title:'Prvý boj',xs[1],y+44,15,muted,'left',179)
   if(v.swapped)txt('Za '+v.swapped,xs[3],y+46,14,muted,'left',190,false,500)
   ;[titles[v.team],v.b?v.prize:'—',v.won?'Výhra':'Prehra',v.turn,v.initial+' → '+v.hp,v.alive+' / 3'].forEach((t,j)=>txt(t,xs[j+2],y+(j===1&&v.swapped?20:31),17,j===2?(v.won?green:red):frost,'left',xs[j+3]-xs[j+2]-10))
  })
 }else if(ui.modal==='reward'){

  const group=parties[ui.team],key=ui.slot,normal=training({team:ui.team}),locked=!tradable(key),newA=training({team:ui.team,prize:'*'+(locked?normal.deck[normal.deck.indexOf(key)-1]:key)}),next='ABCE'[group[normal.owner(key)]]
  const from=ui.last||ui.model,life=recover(from,ui.config.restore)
  head(ui.last?'Víťazstvo   /   Prvá odmena':'Tréning   /   Prvá odmena',(ui.last?'HP po Hydre':'Preskočená Hydra · modelové HP')+'   /   '+how[ui.config.restore]+'   /   Vyber zostavu, kartu a jednu odmenu.')
  titles.forEach((v,i)=>button('team:'+i,v,20+i*292,103,283,48,ui.team===i,true,19))
  group.forEach((who,i)=>{
   const l=20+i*389
   txt(roster[who],l+2,177,21,colors[who],'left',145,true)
   txt((who===3?'Nová':from[who]+' →')+' '+life[who]+' / '+maxHP[who]+' HP',l+374,177,17,green,'right',215)
   for(let j=0;j<3;j++){
    const k=normal.deck[3*i+j],t=198+j*65,chosen=k===key
    box(l,t,378,58,chosen?'#56411e':'#192e47',chosen?'#30220e':'#0b182c',chosen?gold:'#425675',8,chosen?2.5:1.2)
    pic(art[k],l+5,t+4,55,50)
    txt(card[k][0],l+71,t+18,18,chosen?ivory:frost,'left',252)
    txt(card[k][2],l+71,t+42,16,chosen?gold:muted,'left',252,false,500)
    txt(normal.cost(k),l+345,t+29,20,blue,'center')
    area('slot:'+k,'Vybrať kartu '+card[k][0],l,t,378,58)
   }
  })
  const chosen=ui.prize[0]
  for(const [j,mode] of ['+','*'].entries()){
   const fresh=j===1,l=20+j*589,c=fresh?next:key,on=chosen===mode,tone=fresh?green:gold
   if(fresh&&locked){box(l,409,571,153,'#18273c','#091223','#40546b',11);txt('NEW   /   Posledný útok',l+23,444,20,muted);block('Hrdinovi musí zostať útok. Ak chceš '+card[next][0]+', vyber inú kartu toho istého hrdinu.',l+23,487,524,18,frost,500);continue}
   box(l,409,571,153,on?'#2a4453':'#172a43','#081320',on?tone:'#445f76',11,on?3:1.5)
   pic(art[c],l+9,418,119,135)
   txt(fresh?'NEW    /    VYMENIŤ':'II    /    VYLEPŠIŤ',l+145,436,16,tone)
   txt((fresh?newA:normal).cost(key)+' en.',l+550,436,16,blue,'right')
   txt(card[c][0]+(fresh?'':' II'),l+145,468,22,ivory,'left',404,true)
   if(fresh)block(card[c][4],l+145,505,407,17,frost,500)
   else {txt(card[c][3],l+145,505,20,gold,'left',407);txt('Zvyšok účinku ostáva.',l+145,535,16,muted,'left',380,false,500)}
   area('mode:'+mode,(fresh?'Vymeniť za ':'Vylepšiť ')+card[c][0],l,409,571,153)
  }
  button('skip','Bez odmeny',20,578,207,66,false,true,18)
  txt(chosen==='*'?card[key][0]+' → '+card[next][0]:chosen?'Odmena   ·   '+card[key][0]+' II':'Vyber jednu z dvoch odmien vyššie.',248,595,18,ivory,'left',527)
  txt('Bez odmeny slúži iba na porovnanie.',248,626,16,muted,'left',525,false,500)
  button('launch','Potvrdiť a začať boj',797,578,383,66,true,!!chosen,21)
 }else if(ui.modal==='skills'){
  head('Pasívky a ultimátky','Pasívky sú automatické. Pri 6 / 6 zvoľ jednu ulti za 2 energie. Jedna ulti pre celý tím za boj.')
  abilities.forEach(([ps,desc,us,ult],who)=>{
   const t=103+who*136,c=colors[who],j=slots.indexOf(who)
   box(20,t,1159,126,'#1b3148','#0a1525',j===-1?'#36445a':c,9)
   face(who,28,t+7,105,112)
   txt(roster[who],148,t+44,22,c,'left',133,true)
   txt(j<0?'V rezerve':s.life[j]?s.life[j]+' HP':'Mimo boja',148,t+82,16,muted)
   txt(ps,304,t+28,20,ivory,'left',375,true)
   block(desc,304,t+61,382,17,frost,500)
   txt(us,721,t+28,20,gold,'left',421,true)
   block(ult,721,t+61,431,17,frost,500)
  })
 }else if(ui.modal==='collection'){
  head('Karty zostavy',titles[d.team]+'   /   '+(d.prize?'Odmena   ·   '+label(a,d.prize[1]):'Základná úroveň')+'   /   Cena je vpravo hore.')
  slots.forEach((who,j)=>{
   const l=20+j*389
   txt(roster[who],l,119,21,colors[who],'left',330,true)
   for(let i=0;i<3;i++){
    const k=a.deck[3*j+i],c=a.active(k),t=145+i*165
    box(l,t,376,153,'#172d44','#091322',d.prize[1]===k?gold:'#46657f')
    pic(art[c],l+9,t+8,78,67)
    txt(label(a,k),l+101,t+26,18,ivory,'left',221)
    txt(a.cost(k),l+357,t+26,19,blue,'right')
    txt(s.hand.includes(k)?'V ruke':s.discard.includes(k)?'V odklade':s.pile.includes(k)?'V balíku':'Vyradená',l+101,t+57,16,muted)
    block(info(a,k,true),l+11,t+95,353,16.3,frost,500)
   }
  })
 }else if(ui.modal==='rules'){
  head('Pravidlá tréningu','K1.6.1   /   Zmeny zostávajú v tomto súbore. Hra si ich neukladá.')
  const list=[
   ['Karty','Vyber kartu. Pri štíte a liečení môžeš ťuknúť na cieľ. Skontroluj výsledok a potvrď. V ďalšom ťahu máš opäť 4 energie. Štíty zmiznú a ruka ide do odkladu.'],
   ['Spoločné nabitie','Za každú energiu minutú na kartu získaj 1 bod. Pri 6 / 6 zvoľ živého hrdinu a zaplať 2 energie. Celý tím použije za súboj jedinú ulti. Nabitie môžeš šetriť.'],
   ['Hydra','13 na jedného, 8 na všetkých, potom štít 11. V treťom ťahu každého cyklu jej vezmi aspoň 18 HP a obnovu štítu prerušíš. Horenie ide cez štít.'],
   ['Keeper','Tlak termínu za '+d.keeper.pressure+' na jedného. Potom Nadčas za 9 inému, pri 0 energie za 5 každému. Ak má Keeper na začiatku ťahu najviac '+(d.keeper.hp/2)+' HP, všetky útoky sú silnejšie o 3.'],
   [d.keeper.title,describe(d.keeper)+(d.keeper.move==='signature'?' Pred prvou kartou má podpis živý hrdina s najviac HP.':'')],
   ['Odmena','Po Hydre sa vráti polovica straty HP zaokrúhlená nahor, aj padlým. Elixir má 34 HP. II vylepšuje, NEW nahrádza jednu kartu. Nastavenia umožnia skúsiť iného Keepera.']
  ]
  list.forEach(([t,m],i)=>{txt(t,30,129+i*90,19,gold,'left',238,true);block(m,293,129+i*90,864,18,frost,500)})
 }else if(ui.modal==='record'){
  head('Rozbor ťahov','Posledných desať ťahov. Strata tímu sa počíta po liečení, tesne pred útokom bossa.')
  ;['Ťah','Akcia','Strata bossa','Strata tímu','Udalosť'].forEach((v,i)=>txt(v,[38,139,446,686,906][i],128,19,gold))
  d.log.slice(-10).forEach((row,i)=>{
    const t=175+46*i
    line(30,t-21,1140)
    row.forEach((v,k)=>txt(v,[38,139,446,686,906][k],t,18,k===2?green:k===3?blue:frost,'left',245))
  })
 }else if(ui.modal==='restart'){
  head('Znova',names[b]+'    /    Rozdanie '+d.seed)
  txt('Ktorý súboj chceš začať odznova?',600,210,33,ivory,'center',1072,true)
  txt('Nové rozdanie zmení poradie kariet. Odmenu pri Keeperovi ponechá.',600,284,21,muted,'center',1048,false,500)
  button('again','Rovnaké rozdanie',104,364,317,76,true,true,22)
  button('shuffle','Nové rozdanie',440,364,319,76,false,true,22)
  button('reset','Od začiatku s Hydrou',778,364,318,76,false,true,21)
 }else{
 
 const phase=b&&s.late
 button('setup','Nastavenia  ·  '+d.handSize+(d.handSize===4?' karty':' kariet'),17,8,240,47,false,true,17)
 button('skills','Schopnosti',266,8,183,47,false,true,18)
 button('collection','9 kariet',458,8,136,47,false,true,17)
 button('reward','Odmeny',603,8,146,47,false,true,17)
 button('record','Rozbor',758,8,123,47,false,!!d.log.length,17)
 button('rules','Pravidlá',890,8,147,47,false,true,17)
 button('restart','Znova',1046,8,136,47,false,true,17)
 line(19,63,1162,'#947345')
 const l=18
 box(l,74,398,261,'#162a3c','#101f28',gold,9,2)
 pic(art['boss'+b],l+2,76,394,257)
 ctx.fillStyle=gradient(0,77,0,332,['#07142644','#07142600','#07142677','#050d1cfa','#050d1cff']);ctx.fillRect(l+4,81,390,248)
 box(29,85,101,36,'#0c1829','#030910','#bc914b',6)
 txt('ŤAH '+s.turn,79,103,17,ivory,'center')
 if(b){box(305,85,99,36,'#0c1829','#030910',phase?red:gold,6);txt(phase?'FÁZA II':'FÁZA I',355,103,16,ivory,'center')}
 txt(names[b],34,221,22,ivory,'left',220,true)
 txt(s.boss+' / '+(b?d.keeper.hp:80)+' HP',401,221,19,frost,'right',136)
 bar(34,243,367,11,s.boss,b?d.keeper.hp:80,b?copper:green)
 txt('Štít '+s.ward,34,281,17,blue);txt('Oheň '+x.burn+' / 4',184,281,17,copper,'center')
 txt(x.weak?'Útok −'+(a.up('w')?4:3):'Bez oslabenia',400,281,16,muted,'right',122)
 txt((b&&!ui.last?'Vzor #':'Rozdanie ')+d.seed,34,312,15,muted,'left',132)
 txt(d.prize?(d.prize[0]==='*'?'NEW · ':'')+label(a,d.prize[1]):'Bez odmeny',400,312,15,gold,'right',222)
 if(!fin){
  box(430,74,752,105,'#182f49','#0d192b',sel?blue:'#68634a',10)
  const target=r.target.length>1?'všetci':roster[slots[r.target[0]]]
  const labelIntent=!r.target.length&&!r.fortify?'Boss padne pred útokom':r.fortify?(y.interrupted?'Štít prerušený':'Kruhový odkaz   ·   štít 11'):r.special==='signature'?'Posledný podpis   ·   '+roster[slots[x.signer]]+'  '+r.forces[x.signer]:r.special==='meeting'?'Povinná porada   ·   účasť '+a.indices(x).filter(i=>x.attended&(1<<i)).length+' / '+a.indices(x).length:actionName(d)+'   ·   '+r.force+' → '+target
  txt(labelIntent,448,111,24,ivory,'left',504,true)
  const hint=r.fortify?'Prerušenie   '+p.damage+' / 18 HP  ·  vrátane horenia':!r.target.length?'Tím neutrpí zásah.':r.special==='signature'?'Všetci za '+r.force+'. Kto hrá posledný, dostane ďalších 8.':r.special==='meeting'?'Zásah za '+r.force+'. Kto zahrá kartu alebo ulti, dostane o 6 menej.':b&&s.t===1?(x.e?'Pri 0 energie zasiahne všetkých za '+(s.base-4-(x.weak?(a.up('w')?4:3):0))+'.':'0 energie, útok na celý tím.'):r.echo+r.reflected?'Odplata '+r.echo+'    /    Odraz '+r.reflected:b&&s.t===0?'Ďalej príde Nadčas.':s.t===1?'Útok na celý tím. Úplný blok aktivuje odplatu s Poistkou.':'Zámer podľa zostávajúcich HP.'
  txt(hint,448,150,17,muted,'left',497,false,500)
  txt('Tím '+(sum(p.loss)?'−':'')+sum(p.loss)+' HP',1165,109,21,sum(p.loss)?red:green,'right',185)
  txt('Boss '+(p.damage?'−':'')+p.damage+' HP',1165,149,20,green,'right',185)
 }else{
  box(430,74,752,105,'#17313e','#10202b',win?gold:red)
  txt(win?'VÍŤAZSTVO':'PORÁŽKA',450,110,30,win?gold:red,'left',322,true)
  txt('Ťahy   '+s.turn+'    /    Zdravie tímu   '+sum(s.life)+' z '+sum(a.life),451,151,18,frost)
  txt(names[b],1161,123,23,ivory,'right',302,true)
 }
 for(let i=0;i<3;i++){
  const h=slots[i],left=430+254*i,col=colors[h],aim=a.targeted(sel)&&s.life[i],on=aim&&d.aim===i||sel==='!'+i,can=a.available(s,i)&&!aim
  ctx.save();if(!s.life[i])ctx.globalAlpha=.5
  const marked=!fin&&r.special==='signature'&&x.signer===i
  const joined=!fin&&r.special==='meeting'&&!!(x.attended&(1<<i))
  const lethal=!fin&&x.life[i]>0&&!y.life[i]
  box(left,190,244,145,marked?'#662c32':joined?'#185549':on?'#31556d':'#182e46','#081323',on?blue:marked?red:joined?green:can?gold:aim?blue:'#496078',9,on||can||marked||joined?2.5:1.5)
  face(h,left+7,198,78,78)
  if((marked||joined||lethal)&&s.life[i]){
   box(left+8,250,76,26,'#101d2c','#060e1a',lethal||marked?red:green,4)
   txt(lethal?'PADNE':marked?'+8':'−6',left+46,264,15,lethal||marked?red:green,'center',69)
  }
  txt(roster[h],left+95,211,20,col,'left',131,true)
  txt(x.life[i]+' / '+a.life[i]+' HP',left+95,239,17,frost,'left',135)
  txt('Štít '+x.sh[i],left+95,264,16,blue)
  txt(fin?'':p.loss[i]?'−'+p.loss[i]:r.force&&r.target.includes(i)?'Blok':'',left+232,264,16,p.loss[i]?red:green,'right',60)
  const note=h===0?(s.remembered?'Pamäť  ·  +1 štítu':y.crystal?'Ďalej +1 štítu':'Pamäť kryštálu'):h===1?(x.plus?'Súčet  ·  +1 útok':'Presný súčet'):h===2?(y.ignited?'Jadro  ·  +1 oheň':'Žeravé jadro'):x.mended>=0?'Ďalej +1 HP · '+roster[slots[x.mended]]:'Druhá dávka'
  if(can)button('pick:!'+i,'ULTI  ·  '+abilities[h][2],left+6,284,232,44,true,true,16)
  else txt(!s.life[i]?'Mimo boja':aim?'Vybrať cieľ':note,left+122,306,16,on?ivory:col,'center',223)
  if(aim)area('aim:'+i,'Vybrať '+roster[h],left,190,244,145)
  ctx.restore()
 }
 if(fin){
  const done=win&&!b
  txt(done?'Vyber si odmenu po Hydre':win?'Deadline Keeper padol':'Skús zmeniť poradie kariet',600,406,30,ivory,'center',1000,true)
  const detail=done?'Elixir je k dispozícii. Pred ďalším súbojom si vyber trojicu a jednu odmenu.':win?'V Nastaveniach zmeň útok alebo HP a zopakuj Keepera s rovnakou zostavou a odmenou.':'V rozbore si pozri, ktorý útok pripravil tím o najviac HP.'
  txt(detail,600,463,20,frost,'center',1080,false,500)
  button('replay','Znova',117,515,235,75,false,true,22)
  button('compare','Porovnať výsledky',811,515,292,75,false,true,20)
  button('rewardsAfter',done?'Vybrať odmenu':'Zostava a odmeny',373,515,417,75,true,true,22)
 }else{
  if(sel){
   box(18,346,1164,62,'#162f46','#081622','#c89e59')
   let msg
   if(sel[0]==='!'){
    const h=slots[+sel[1]]
    msg=h===1?'Útok '+(14+4*a.allies(s))+'   ·   14 + 4 za každého ďalšieho hrdinu, ktorý už zahral kartu.':abilities[h][3]
   }else{
    msg=info(a,sel,true)
    if(a.active(sel)==='r')msg='Dobereš '+(x.hand.length-s.hand.length+1)+' z '+(a.up(sel)?3:2)+' kariet. V ruke môže byť najviac sedem.'
    if(a.targeted(sel))msg=roster[slots[d.aim]]+'  ·  +'+(x.life[d.aim]-s.life[d.aim])+' HP, +'+(x.sh[d.aim]-s.sh[d.aim])+' štítu'+(a.active(sel)==='E'?'  ·  +4 HP nabudúce':'')+'. Ťuknutím zmeň cieľ.'
   }
   txt(msg,32,378,18,ivory,'left',739,false,500)
   button('cancel','Zrušiť',789,353,143,48,false,true,18)
   button('confirm',sel[0]==='!'?'Použiť ulti za 2':'Zahrať za '+a.cost(sel),944,353,230,48,true,true,19)
  }else{
   txt(d.msg,20,376,17,ivory,'left',778,false,500)
   txt(s.fired?'Ulti už využitá v tomto boji':s.charge===6&&s.e>=2?'Vyber ulti pri hrdinovi':'Ulti stojí 2 energie',1179,376,18,s.charge===6?gold:muted,'right',378)
  }
  const n=s.hand.length,gap=11,slot=Math.min(210,(1160-(n-1)*gap)/Math.max(n,1)),cw=n*slot+(n-1)*gap
  if(!n)txt('V ruke už nemáš karty.',600,491,24,ivory,'center')
  s.hand.forEach((k,i)=>{
   const l=600-cw/2+i*(slot+gap),who=slots[a.owner(k)],tone=colors[who],chosen=sel===k,can=a.cost(k)<=s.e,c=a.active(k)
   ctx.save();if(!can)ctx.globalAlpha=.5
   box(l,417,slot,144,chosen?'#165c7e':'#101b33','#081326',chosen?blue:can?gold:'#63728a',9,chosen?4:2)
   pic(art[c],l+4,421,slot-8,136)
   ctx.fillStyle=gradient(l,421,l,557,['#07111af2','#09112477','#08132619','#061120fa','#051326ff']);ctx.fillRect(l+4,421,slot-8,136)
   box(l+8,425,35,32,'#326291','#091628',tone,11)
   txt(a.cost(k),l+25,441,20,ivory,'center')
   txt((k!==c?'NEW  ·  ':'')+roster[who],l+slot-11,441,16,tone,'right',slot-57)
   txt(label(a,k),l+slot/2,512,18,ivory,'center',slot-14)
   txt(c==='x'?'Útok '+((a.up(k)?10:8)+(s.burn?8:0)):info(a,k),l+slot/2,540,18,frost,'center',slot-14)
   ctx.restore()
   if(can)area('pick:'+k,label(a,k)+', '+a.cost(k)+' energie. '+info(a,k,true),l,417,slot,144)
  })
  line(20,573,1160,'#826744')
  txt('Energia   '+s.e+' / 4'+(sel?'  →  '+x.e:''),22,606,21,blue,'left',228)
  txt('Balík '+s.pile.length+'    /    Odklad '+s.discard.length,22,636,16,muted)
  const disabled=!!x.fired
  txt(disabled?(!s.fired?'Po použití ulti':'Ulti použitá'):chargeText(x,a),306,596,18,disabled?muted:gold,'left',315)
  for(let i=0;i<6;i++)box(305+i*49,616,43,20,i<x.charge?'#fff39f':'#15253d',i<x.charge?'#bd6110':'#081727',disabled?'#405368':i<x.charge?gold:'#587187',5)
  txt(disabled?'Raz za boj':x.charge===6?'6 / 6   ·   2 energie':'Karty nabíjajú ulti',731,615,18,disabled?muted:ivory,'center',240,false,500)
  button('end','Ukončiť ťah  ›',901,587,280,58,true,!sel,21)
 }
 }
 ctx.restore()
 return items
}
