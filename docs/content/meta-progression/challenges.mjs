import {heroes,bosses,check,card,code} from './catalog.mjs'
import {openFight,possible} from './archive.mjs'
import {summarize,halfHP,fullHP,equal} from './battle.mjs'

export const challenges=[]
function add(group,[name,objective,metric,op,target,modifier='standard'],boss=null,hero=null){
 const id=code('CH',challenges.length+1)
 challenges.push({id,group,name,boss,hero,modifier,
   description:'Vyhraj '+(boss?'proti súperovi '+bosses.find(b=>b.id===boss).name:'jeden súboj')+'. '+objective,
   rule:{metric,op,target},fail:'Prehra, remíza alebo nesplnená podmienka pri výhre.',
   recommended:group==='extreme'?'Nadčasy':group==='boss'?'Pracovný deň':'Home Office',
   balance:'pending-simulation'})
}
;[
 ['Tri hlavy, tri podpisy','Zahraj aspoň jednu kartu každého hrdinu.','actors','>=',3],
 ['Beží čas','Skonči najneskôr v desiatom ťahu.','turns','<=',10],
 ['Odoslané spoločne','Zapoj troch hrdinov kartami v jednom ťahu.','peakActors','>=',3],
 ['Farebný prehľad','Zahraj šesť rôznych kariet.','types','>=',6],
 ['Spojenie tabuliek','Aktivuj aspoň jednu kombináciu.','combos','>=',1],
 ['Bez makra','Použi najviac jednu ulti.','ultCount','<=',1],
 ['Jednomyseľne','Všetci traja musia zostať na nohách.','alive','>=',3],
 ['Otvorený port','Preruš aspoň jeden protokol.','breaks','>=',1],
 ['Interný audit','Nedostaň jediný trest od Auditora.','penalties','<=',0],
 ['Merateľný cieľ','Zahraj v jednom ťahu štyri karty.','peakCards','>=',4],
 ['Doplnený fond','Zahraj aspoň jednu odmenovú kartu.','extra','>=',1],
 ['Vlastný rukopis','Použi ulti dvoch rôznych hrdinov.','casters','>=',2],
 ['Obnovený prístup','Prelom aspoň jeden zámok.','breaks','>=',1],
 ['Spoľahlivá vzorka','Zahraj sedem rôznych kariet.','types','>=',7],
 ['Spoločná oprava','Dokonči dve rôzne kombinácie.','combos','>=',2]
].forEach((row,i)=>add('boss',row,bosses[i].id))
const titles=['Čas pre tím','Pevný bod','Zápal pre vec','Prvá pomoc','Predpoveď','Malé písmo','Prvé lúče','Elektrická pošta','Spojené pracoviská','Nočná hliadka']
heroes.forEach(({id,name},i)=>add('hero',[titles[i],'Zahraj aspoň tri karty postavy '+name+'.','played.'+id,'>=',3],null,id))
;[
 ['Bez prestávky','Neobnov počas boja ani jeden bod HP.','healing','<=',0],
 ['Úsporný režim','Každý ťah začni presne s tromi energiami.','energy3','>=',1,'energy3'],
 ['Tímová práca','Aktivuj päť rôznych kombinácií.','combos','>=',5],
 ['Bez nadčasov','Ukonči súboj najneskôr v ôsmom ťahu.','turns','<=',8],
 ['Krízový manažment','Začni s polovicou HP každého hrdinu, zaokrúhli nahor.','half','>=',1,'half'],
 ['Bez kompetencií','Nepouži ulti.','ultCount','<=',0],
 ['Bez príloh','Vybav iba základné karty.','extra','<=',0,'base'],
 ['Otvorená diskusia','Zahraj osem rôznych kariet.','types','>=',8],
 ['Špecialisti','Zahraj tri karty s úrovňou III aj s opakovaním.','mastery','>=',3],
 ['Všetci za jedného','Zapoj aspoň raz ulti každého hrdinu.','casters','>=',3]
].forEach(row=>add('strategy',row))
;[
 ['Pred obedom','Na Nadčasoch vyhraj do piatich ťahov.','turns','<=',5],
 ['Krehké prímerie','Na Nadčasoch začni s polovicou HP a nikoho nestrať.','alive','>=',3,'half'],
 ['Bez záložného plánu','Na Nadčasoch nevyuži liečenie ani ulti.','support','<=',0],
 ['Celá registratúra','Na Nadčasoch zahraj všetkých deväť rôznych kariet.','types','>=',9],
 ['Pod tlakom','Na Nadčasoch začínaj s tromi energiami a použi tri rôzne kombinácie.','combos','>=',3,'energy3']
].forEach(row=>add('extreme',row))

export function prepare(profile,id,setup){
 const c=challenges.find(c=>c.id===id)
 check(c,'Neznáma výzva')
 const s=openFight(profile,{...setup,mode:'special'})
 const {team,boss,deck,difficulty}=s
 check((!c.hero||team.includes(c.hero))&&(!c.boss||c.boss===boss))
 check(c.group!=='extreme'||difficulty==='Nadčasy')
 if(c.rule.metric==='combos')check(possible(deck).length>=c.rule.target,'Málo dostupných kombinácií')
 if(c.rule.metric==='mastery')check(deck.some(x=>x.tier==='III'))
 if(c.rule.metric==='extra')check(deck.some(x=>card(x.id).kind==='additional')===(c.modifier!=='base'))
 return {...s,challenge:id,start:c.modifier==='half'?halfHP(team):fullHP(team),
   energyOverride:c.modifier==='energy3'?3:null}
}
export function judge(profile,id,setup,result){
 const s=prepare(profile,id,setup)
 const m=summarize(s,result)
 m.energy3=Number(result.energy.every(x=>x===3))
 m.half=Number(equal(result.start,halfHP(s.team)))
 m.support=m.healing+m.ultCount
 const {metric,op,target}=challenges.find(c=>c.id===id).rule
 const correct=equal(s.start,result.start)&&(s.energyOverride===null||m.energy3===1)
 const pass=op==='>='?m[metric]>=target:m[metric]<=target
 return {success:Boolean(m.win&&correct&&pass),actual:m[metric],valid:correct}
}
