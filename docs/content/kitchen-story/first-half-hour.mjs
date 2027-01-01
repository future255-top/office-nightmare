// Minutes are editorial checkpoints only. Story state always wins over a clock.
export const beats=[
 [0,'01','Pracovná zmluva, kancelária a výpadok. Prológ má celé slovo.'],
 [2,'02','Jedna zo siedmich volieb určuje poradie. Vybraný kolega je ešte v zajatí.'],
 [4,'03a','Hydra komentuje voľbu. Nespúšťaj druhú verziu tej istej scény.'],
 [5,'hydra','Rozdanie a cena. Potom skutočné avízo, ohrozený cieľ, štít a odovzdanie ťahu.'],
 [10,'hydra','Po prejave ohňa vysvetli dávku. Pri nabití ukáž spoločnú ulti. Skoré víťazstvo nič nezdrží.'],
 [14,'03b','Najprv dohrá reakcia Hydry na prehru.'],
 [15,'free1','Oslobodenie vybraného hrdinu. Schopnosť vysvetlí konanie postavy.'],
 [16,'map','Nechaj priestor pre ďalší smer cesty.'],
 [17,'03c','Dohovor tímu o odmene.'],
 [18,'prize1','Prvá odmena patrí pôvodnej trojici. Výmena člena iba pri dostupnej ponuke.'],
 [20,'04a','Keeper prevezme slovo. Počas jeho príchodu sa nečíta výklad.'],
 [21,'keeper','Iba prvý pokus ponúkne ponechanie ruky alebo jednu výmenu.'],
 [24,'keeper','Pravidlo dvojíc, potvrdené vrátenie energie a zmena fázy v samostatných oknách.'],
 [28,'04b','Po víťazstve počkaj na uzavretie scény.'],
 [29,'free2','Druhé oslobodenie.'],
 [30,'prize2','Pri osobnej druhej výhre pribudne neaktívna karta.'],
 [null,'done','Pred Inboxom porovnaj dostupných kolegov. Vysvetli výbavu a pasívne schopnosti.'],
 [null,'inboxOpening','Po potvrdení tímu sa ukáže prvé avízo. Tu sa vývojový úsek končí.']
].map(([minute,step,note],i)=>({id:'OPEN-'+(i+1),minute,step,note}))
const orders={
 hydra:'hand energy intent defend charge ultimate fire end',
 prize1:'reward rescue upgrade swap',
 keeper:'mulligan aid phase pair refund sequence condition ultimate',
 prize2:'fourth upgrade reward',
 done:'party equip wound heal',
 inboxOpening:'passive deck intent'
}
export function firstOptions(c,choices){
 if(!Object.hasOwn(orders,c.step))return choices
 const plan=orders[c.step].split(' ')
 const score=x=>{
  if(x.weight<20)return x.weight
  if(x.id==='ultimate'&&c.facts.includes('ultLegal'))return 20
  const i=plan.indexOf(x.id)
  return i<0?100+x.weight:21+i
 }
 return choices.slice().sort((a,b)=>score(a)-score(b))
}
