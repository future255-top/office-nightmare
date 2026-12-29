const roster=['Aegis','Chronos','Ember','Elixir']
const colors=['#73d6ff','#ffa294','#ffbd65','#75edb4']
const names=['Excel Hydra','Deadline Keeper']
const turns=[['Chyba vzorca','Trojitý výdych','Kruhový odkaz'],['Tlak termínu','Nadčas','Posledná uzávierka']]
const titles=['Pôvodná trojica','Bez Aegis','Bez Chronosa','Bez Ember']
const abilities=[
 ['Pamäť kryštálu','Po úplnom bloku kohokoľvek začne Aegis ďalší ťah so štítom 1.','Nedobytný archív','Štít 8 všetkým. Odrazí polovicu pohlteného útoku, najviac 8.'],
 ['Presný súčet','Ak Chronos minie kartou poslednú energiu, udrie ešte za 1.','Veľká uzávierka','Útok 14. Pridaj 4 za každého ďalšieho hrdinu, ktorý už v tomto ťahu zahral kartu.'],
 ['Žeravé jadro','Prvá dávka ohňa v každom ťahu má silu +1 aj pri odpálení.','Kolaps serverovne','Útok 12 a dve dávky ohňa po 4. Horenie má strop štyri dávky.'],
 ['Druhá dávka','Kto ako prvý získa HP liečením, dostane v ďalšom ťahu ešte 1 HP, ak žije.','Núdzová obnova','Živým doplní 8 HP. Prebytok zmení na štít do 5 na hrdinu.']
]
// Label, illustration, compact value, rank delta, long form.
const card={
 v:['Validácia dát','aegis-validacia','Štít 8','Štít 8 → 10','Daj jednému živému hrdinovi štít 8.'],
 g:['Záložná kópia','aegis-zaloha','Štít 5 všetkým','Štít 5 → 6 všetkým','Každému živému hrdinovi daj štít 5.'],
 d:['Kontrola duplicít','aegis-duplicity','Útok 6','Útok 6 → 8','Zasiahni bossa za 6.'],
 a:['Absolútna hodnota','chrono-prepocet','Útok 8','Útok 8 → 10','Zasiahni bossa za 8.'],
 r:['Náhodná vzorka','chrono-posun','Potiahni 2','Potiahni 2 → 3','Potiahni 2 karty. V ruke môže byť najviac sedem.'],
 u:['Predčasná uzávierka','chrono-uzavierka','10 + oheň','Útok 10 → 12 + oheň','Útok 10. Odpáľ všetky dávky ohňa naraz.'],
 w:['Chybná formula','ember-formula','Útok −3','Oslabenie 3 → 4','Ďalší útok oslab o 3 na každý cieľ. Nevrství sa.'],
 h:['Prehriatie','ember-pretazenie','Oheň 2 × 4','Oheň 2 × 4 → 2 × 5','Dve dávky po 4 cez štít. Jedna pred každou akciou bossa.'],
 p:['Tepelná poistka','ember-makro','3 + odplata','Zásah 3 → 5 + odplata','Útok 3. Vráť 4 za každý úplný blok v tomto ťahu.'],
 l:['Prenos zostatku','elixir-obnova','7 HP → štít','Liečenie 7 → 9','Obnov 7 HP. Nevyužitú časť premeň na štít.'],
 t:['Doplnenie hodnôt','elixir-hodnoty','+3 HP všetkým','Liečenie 3 → 4 všetkým','Každý živý hrdina si obnoví najviac 3 HP.'],
 x:['Katalyzátor','elixir-korekcia','Útok 8 / 16','8 → 10  ·  16 → 18','Útok 8. Ak boss horí, za 16. Oheň ostáva.'],
 A:['Zastupovanie','aegis-sklad','Štít 11 pre Aegis','','Aegis dostane štít 11 a prevezme útok na jediný cieľ. Pri plošnom chráni len seba.'],
 B:['Maticový súčin','chrono-rez','Útok 18','','Zasiahni bossa dvakrát za 9. Stojí 3 energie.'],
 C:['Iskra','ember-odchylka','2 + oheň 4','','Zásah za 2 a jedna dávka ohňa za 4.'],
 E:['Automatická obnova','elixir-autoobnova','4 HP teraz + 4','','Vylieč jedného o 4 HP teraz a o 4 na začiatku ďalšieho ťahu.']
}
const amounts={v:10,g:6,d:8,a:10,r:3,u:12,w:4,h:5,p:5,l:9,t:4,x:10}
function label(a,k){
 const c=a.active(k);return card[c][0]+(a.up(k)?' II':'')
}
function info(a,k,full=false){
 let c=a.active(k),str=card[c][full?4:2]
 if(!a.up(k))return str
 if(k==='x')return full?'Útok 10. Ak boss horí, za 18. Oheň ostáva.':'Útok 10 / 18'
 return str.replace(k==='h'?/4/:/\d+/,amounts[k])
}
const cp=o=>JSON.parse(JSON.stringify(o))
const chargeText=(s,a)=>s.fired?'Ulti použitá':s.charge<a.cap?'Nabitie '+s.charge+' / '+a.cap:s.e<2?'Chýba energia':'Vyber ulti'
const example=[27,18,14],quick=[30,29,25]
function actionName(d){
 const {s,keeper}=d
 return s.b&&s.t===2&&keeper.move!=='normal'?keeper.title:turns[s.b][s.t]
}
function describe(spec){
 if(spec.move==='signature')return 'Všetci dostanú 8. Posledný hrdina, ktorý zahral kartu alebo ulti, dostane ďalších 8 v tom istom zásahu.'
 if(spec.move==='meeting')return 'Všetci dostanú 15. Kto zahrá aspoň jednu kartu alebo ulti, zníži vlastný zásah o 6.'
 return 'Tlak termínu za '+spec.pressure+' na jedného. Tretí útok zasiahne všetkých za '+spec.sweep+'.'
}
function practice(cfg,order=''){
 const sample={modal:'',seed:6,config:cfg,d:duel(6,cfg,example,0,'+a')}
 for(const seq of ['dap','hu',order]){
  for(const k of seq){
   act(sample,'pick:'+k)
   if(k==='v')act(sample,'aim:1')
   act(sample,'confirm')
  }
  if(sample.d.s.turn<3)act(sample,'end')
 }
 sample.d.msg='Skúška poradia   ·   Začni Validáciou dát na Chronosa.'
 return sample.d
}
const how={full:'Plné HP',half:'Polovica straty',four:'+4 HP'}
function duel(seed,config,previous=null,team=0,prize=''){
 return {...duel161({...config,team,prize,seed,previous}),pending:'',aim:0,log:[],msg:'Vyber kartu. Pred potvrdením uvidíš výsledok.'}
}
function startUI(seed=7){
 const config={style:3,hp:136,restore:'half'}
 return {d:duel(seed,config),config,draft:{...config},started:false,modal:'setup',team:0,prize:'',slot:'v',seed,results:[],last:null,model:quick}
}
function fresh(ui,cfg){
 const {seed,results}=ui
 Object.assign(ui,startUI(seed),{config:{...cfg},draft:{...cfg},results,started:true,d:duel(seed,cfg),modal:''})
}
function predict(d){
 const {a,s,pending,aim}=d,x=cp(s)
 if(pending)a.cast(x,pending,aim)
 const y=cp(x),r=a.resolve(y),loss=x.life.map((hp,i)=>hp-y.life[i])
 return {x,y,r,loss,damage:s.before-y.boss}
}
function pickReward(ui,k,type){
 const a=training({team:ui.team})
 if(a.deck.includes(k)){ui.slot=k;ui.prize=(tradable(k)?type:'+')+k}
}
function act(ui,id){
 if(id==='replay')id='restart'
 if(id==='rewardsAfter')id='reward'
 const [op,v]=id.split(':'),{d}=ui,{a,s}=d
 if(op==='close'){if(!ui.started&&ui.modal==='setup')return;ui.modal=['history','example'].includes(ui.modal)?'setup':'';return}
 if(ui.modal==='setup'){
  if(op==='hp'&&healthOptions.includes(+v))ui.draft.hp=+v
  if(op==='style'&&moves[v])ui.draft.style=+v
  if(op==='example')ui.modal='example'
  if(op==='keeper'){
   ui.config={...ui.draft}
   ui.d=duel(ui.seed,ui.config,ui.last||ui.model,d.team,s.b?d.prize:'+a')
   ui.modal='';ui.started=true
  }
  if(op==='random'){ui.seed=1+(ui.seed*397+71)%99999;fresh(ui,ui.draft)}
  if(op==='begin')fresh(ui,ui.draft)
  if(op==='history')ui.modal='history'
  return
 }
 if(ui.modal==='example'&&op==='trial'){
  const cfg={...ui.draft,style:3}
  ui.seed=6;fresh(ui,cfg);ui.model=example;ui.d=practice(cfg)
  return
 }
 if(op==='compare'&&!ui.modal){ui.draft={...ui.config};ui.modal='history';return}
 if(op==='setup'&&!ui.modal){ui.draft={...ui.config};ui.modal='setup';return}
 if(ui.modal==='reward'){
  if(op==='team'&&parties[v]){ui.team=+v;ui.slot=training({team:ui.team}).deck[0];ui.prize=''}
  if(op==='slot')pickReward(ui,v,ui.prize[0]||'+')
  if(op==='mode'&&['+','*'].includes(v)&&(v==='+'||tradable(ui.slot)))pickReward(ui,ui.slot,v)
  if((op==='launch'&&ui.prize)||op==='skip'){
   ui.d=duel(ui.seed,ui.config,ui.last||ui.model,ui.team,op==='skip'?'':ui.prize);ui.modal=''
  }
  return
 }
 if(ui.modal==='restart'){
  if(op==='again'||op==='shuffle'){
   if(op==='shuffle')ui.seed=1+(ui.seed*397+71)%99999
   ui.d=duel(ui.seed,ui.config,d.previous,d.team,d.prize);ui.modal=''
  }
  if(op==='reset')fresh(ui,ui.config)
  return
 }
 if(ui.modal)return
 if(['skills','collection','record','rules','restart','reward'].includes(op)){
  if(op==='reward'){
   ui.team=d.team;ui.prize=d.prize;ui.slot=d.prize[1]||d.a.deck[0]
  }
  ui.modal=op;return
 }
 if(over(s))return
 if(op==='cancel'){d.pending='';return}
 if(op==='aim'&&a.targeted(d.pending)&&s.life[+v]>0){d.aim=+v;return}
 if(op==='pick'){
  if(v.startsWith('!')){if(!a.available(s,+v[1]))return}
  else if(!s.hand.includes(v)||a.cost(v)>s.e)return
  d.pending=d.pending===v?'':v
  if(a.targeted(v)){
   const target=a.intent(s).target
   d.aim=target.length===1?target[0]:a.indices(s).sort((i,j)=>s.life[i]-s.life[j])[0]
  }
  return
 }
 const move=actionName(d)
 if(op==='confirm'&&d.pending){
  const k=d.pending,ultimate=k[0]==='!',name=ultimate?abilities[a.slots[+k[1]]][2]:label(a,k)
  a.cast(s,k,d.aim);d.pending=''
  d.msg=name+(a.targeted(k)?' → '+roster[a.slots[d.aim]]:'')+(s.plus?'  ·  Presný súčet +1':'')+(s.ignited?'  ·  Jadro +1':'')
  if(!s.boss)d.log.push([s.turn,move,s.before,0,'Víťazný zásah'])
 }else if(op==='end'&&!d.pending){
  const n=s.turn,was=s.before,old=sum(s.life),ult=s.used
  const p=predict(d),out=a.end(s)
  const detail=out.special==='signature'?'Podpis · '+roster[a.slots[p.x.signer]]:out.special==='meeting'?'Účasť '+a.indices(p.x).filter(i=>p.x.attended&(1<<i)).length+' / '+a.indices(p.x).length:out.fortify?(p.y.interrupted?'Prerušené':'Štít 11'):out.reflected+out.echo?'Odplata '+(out.reflected+out.echo):ult?'Ulti':''
  d.log.push([n,move,was-s.boss,old-sum(p.y.life),detail])
  d.msg=move+'  ·  Boss '+(was>s.boss?'−':'')+(was-s.boss)+' HP  ·  Tím '+(sum(p.loss)?'−':'')+sum(p.loss)+' HP'+(detail?'  ·  '+detail:'')
  if(!over(s)&&sum(s.gains))d.msg+='  ·  Obnova +'+sum(s.gains)
 }
 if(over(s)){
  if(!s.boss&&!s.b)ui.last=s.life.slice()
  ui.results.unshift({b:s.b,won:!s.boss,turn:s.turn,hp:sum(s.life),initial:sum(d.hp),alive:s.life.filter(Boolean).length,
    team:d.team,seed:d.seed,training:!!s.b&&!ui.last,hand:d.handSize,heal:d.restore,style:d.keeper.style,bossHP:d.keeper.hp,
    swapped:d.prize[0]==='*'?card[d.prize[1]][0]:'',prize:d.prize?label(a,d.prize[1]):'Bez odmeny'})
  ui.results.length=Math.min(8,ui.results.length)
 }
}
