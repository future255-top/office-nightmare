import {scene,order,required} from './campaign.mjs'
const scripts=[
[9,'auditor','kitchen-3',
'hex Tá brána meria čas aj na druhej strane. Ak nás predvolajú, vezmite ma k Auditorovi.|aegis Pôjdeš s nami. Potrebujeme niekoho, kto číta aj dátumy dole.',
'auditor Vaše poverenie neprijímam.|hex Ani nemusíte. Som predvolaná. Tu som prevzala obvinenie, tu ste schválili predpis.|auditor Prečo ste nechali medzi nimi voľný riadok?|hex Tam bude váš podpis, že ste si všimli poradie.',
'hex Táto položka zo správy vypadla. Číslo strany som si nechala.',
'hex Na okraje som tentoraz nič nepísala. Vaše dva podpisy mi stačili.',
'hex Prvý raz mám chuť napísať pravidlo, ktorému porozumie aj obvinený.',
'hex Obe strany nechám vedľa seba. Keby som odložila iba jednu, urobím to isté čo on.'],
[10,'KPI','kitchen-4',
'aurora Ak nám vydajú výpis, vezmem ho k správcovi cieľov. Viem, čo svetlo na papieri schová.|chronos Pri KPI s tebou počítame.',
'KPI Ste tu ako vzorný príklad.|aurora Som tu kvôli tým pod čiarou.|KPI Pod čiarou už nie je plocha grafu.|aurora Tak posuňte rám. Ja vám ho podržím.',
'aurora To svetlo prešlo cez štít. Teraz vidno aj vyškrtnuté riadky.',
'aurora Škrtance som našla aj bez svetla. Na druhej strane papiera ich cítiť prstom.',
'aurora Zapíšem ich späť. Aj keby tým celý výkaz sčervenel.',
'aurora Pri tom poslednom mene som sa zasekla. Poznám ju. Každé ráno mi drží výťah.'],
[12,'Replicator','kitchen-4',
'nox Ak budú v archíve kópie, nechajte ich na stole.|ember A kto pôjde k Replikátorovi?|nox Ja. Keď sa nehýbem, zvyčajne to ten druhý nevydrží.',
'Replicator Viem, čím začneš.|nox Počkaj. Ešte nevie, čo urobím.|ember Hovoríš so mnou?|nox Teraz už áno.',
'nox Jeden pohyb vynechal. To mi stačilo.',
'nox Nechala som ho opakovať. Aj tak nevedel prečo.',
'nox Tento list je pravý. Svoj podpis si naň dám sama.',
'nox Vidíš? Tentoraz som ho nezmazala.'],
[13,'Admin','credits',
'nexus Kópia nám môže ukázať, kto komu dáva prístup. Potom ma vezmite k Administrátorovi.|aegis Ty vieš tie práva otvoriť?|nexus Viem, koho sa musí týkať tá istá žiadosť.',
'Admin Kto z vás je zodpovedný za toto spojenie?|nexus Na jednej strane ja. Na druhej vy.|Admin Ja som nič nepotvrdil.|nexus Presne preto potrebujem byť na oboch koncoch.',
'nexus Karta je späť. Ten zámok už medzi nami nestojí.',
'nexus Dnes sme sa spojili aj bez otvorenia zámku. Každý priniesol svoju časť.',
'nexus Keby to smel overiť ešte jeden človek, nemuselo sa to dostať až sem.',
'nexus Ten stôl na obed bude mať ešte jednu výhodu. Nikto pri ňom nebude hovoriť za všetkých.']
]
export const witnesses=scripts.map(([stage,boss,returnAt,...texts])=>{
  const hero=required[stage]
  const [notice,face,used,unused,won,echo]=['notice','face','used','unused','won','echo'].map((event,i)=>
    scene('W-'+hero+'-'+event,{event,stage:event==='notice'?stage-1:stage,boss:event==='notice'?order[stage-2].id:boss,
      hero,...(event==='echo'?{returnAt}:{})},
    ['Pred potvrdením zostavy predošlého súboja.','Mimo ťahov, ešte pred prvým rozdaním.',
     'Po potvrdení účinku na bezpečnej hranici.','Po víťazstve bez použitia v tomto pokuse.',
     'Odložiť dôkaz k ostatným.','Krátka dohoda po scéne.'][i],texts[i]))
  return {stage,boss,hero,returnAt,notice,face,used,unused,won,echo}
})
export function upcoming(stage){
  const w=witnesses.find(x=>x.stage===stage+1)
  return w?{stage:w.stage,boss:w.boss,hero:w.hero,name:order[w.stage-1].name}:null
}
export function witnessPower(stage,hero,powers){
  if(!hero||required[stage]!==hero||!powers[hero])throw Error('Missing D4 ability')
  return powers[hero]
}
