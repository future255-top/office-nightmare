import {gameplay,office} from './more-tips.mjs'
import {allowed} from './learning-map.mjs'

// Proposals indexed by one-based position in docs/loading/herne.md at ff5d6e79.
export const proposals={
 15:'Keď bežná karta Chronosa minie poslednú energiu, jeho pasívna schopnosť pridá samostatný zásah.',
 17:'Pri základnom Požičanom čase zaplatíš cenu skôr, než ti pribudne energia.',
 27:'Tepelná poistka pridá bonus za každého hrdinu, ktorému štít v tomto ťahu pokryje celý zásah.',
 31:'Na spoločnom ukazovateli ulti sleduj, koľko energie tím skutočne zaplatil za karty.',
 43:'Pri oprávnenej dvojici nastane vrátenie energie až po zaplatení druhej karty.',
 50:'Poradie objavenej dvojice si môžeš pripomenúť v knihe kombinácií mimo boja.',
 52:'Pri Delenej dávke môže vybraný člen získať viac HP. Záleží aj na tom, koľko mu chýba.',
 63:'Pečať oslabí najbližší útok. Pri viacerých oslabeniach si over výslednú silu v avíze.',
 75:'Pri Búrkovom fronte záleží aj na tom, ktorým zásahom sa štít rozbil.',
 80:'Spoločná sieť ochráni tím. Liečenie najslabšieho člena sa zastaví na jeho maxime HP.',
 87:'Po druhej osobnej výhre pribudne štvrtá karta. V balíčku sa objaví, až keď ju zaradíš do výbavy.',
 96:'Pri bežnom Nadčase môže byť ohrozený celý tím. Pri obmene sa riaď aktuálnym avízom.',
 90:'Ak už máš v tíme dostupné liečenie, pri výbere hrdinov si pozri, komu dokáže pomôcť.'
}
// Replacement proposals for originally generic advice. No edits to docs/loading.
export const workplace={
 5:'Ak si posledný v kancelárii už tretí deň, zisti, či sa firma nepresťahovala.',
 8:'Pes pri práci z domu zvládol prvú časť zaškolenia. Pri slove prestávka už nosí vodidlo.',
 10:'Ak ti na večer zostalo voľné okno, nezdieľaj ho s človekom, ktorý organizuje porady.',
 40:'K tajomnému číslu vo vzorci pripíš dôvod. „Takto to vyšlo minule“ už v komentári je.',
 50:'Na obede sa predstav kolegovi z e-mailov. Konečne bude vedieť, že sa nevoláš S pozdravom.',
 51:'Pri práci z domu sa pred začiatkom prejdi okolo domu. Aj meškanie bude pôsobiť vierohodnejšie.',
 57:'Pri práci z domu započítaj aj cestu k chladničke. Zistíš, že už dávno pracuješ v teréne.',
 58:'Po práci v obývačke otoč notebook chrbtom k televízoru. Nemusí vedieť, čo robíš pre konkurenciu.',
 59:'Práčka po práci zahrá melódiu. Našej porade by stačilo, keby sa tiež sama vypla.',
 63:'Pri ďalšej urgentnej úlohe vypýtaj poradové číslo. Aj na urgente sa čaká.',
 66:'Na začiatku projektu si ujasnite, čo znamená hotovo. V piatok už bude mať každý vlastný slovník.',
 69:'Z desiatich rozrobených úloh jednu dokonči. Zvyšných deväť ti pripraví rozlúčku.',
 72:'Kolegovi po dovolenke daj minútu na fotky. Potom mu ukáž svoju zbierku červených vlajok v pošte.',
 77:'Pred vetou „To tu vie každý“ sa zamysli, komu si včera volal kvôli kódu od kopírky.',
 78:'Do poďakovania tímu dopíš aj mená. Inak si ho celé pripíše človek, ktorý ho prepošle ďalej.',
 79:'Keď kolega zachráni projekt, dopraj mu chvíľu pokoja. Aspoň kým sa mu prestane dymiť z klávesnice.',
 80:'Organizačnú štruktúru nájdeš na intranete. Tú funkčnú ti nakreslia pri obede na servítku.',
 92:'Ak si na voľný deň naplánuješ dvanásť úloh, pokojne si k nim vypýtaj aj stravný lístok.',
 94:'Zapíš si obed do kalendára. Ak sa niekto pridá, aspoň bude jasné, kto rezervuje stôl.',
 95:'Po celom dni vybavovania požiadaviek si zadaj jednu na večeru. Tentoraz je schvaľovateľ na tvojej strane.',
 96:'Na prechádzke si všimni, že stromy zvládli výmenu listov bez spoločného školenia.',
 97:'Ak sa ťa v práci spýtajú na plán rozvoja tvojho koníčka, pokojne odpovedz, že je v rekreačnom režime.',
 98:'Keď doma počúvaš príhodu z práce, počkaj s návrhom riešenia. Možno pred tebou sedí len rozprávač, nie klient.',
 99:'Do výročnej správy pridaj deň, keď nikto nezvolal poradu. Aj malé úspechy treba zviditeľniť.'
}
const needs={
 10:'reset',11:'block',15:'passive',16:'loan',17:'loan',18:'fire',19:'fire',23:'passive',24:'weak',
 25:'fire',26:'fire',27:'block',28:'passive fire',29:'fire',31:'charge',32:'ultimate',33:'ultimate',
 34:'ultimate',35:'ultimate fire',36:'ultimate',37:'reward',38:'upgrade',39:'retry',40:'retry swap',
 43:'refund',44:'refund',46:'charge refund',50:'sequence',55:'ultimate',59:'passive',60:'ultimate',
 64:'passive',65:'ultimate',69:'passive',70:'ultimate',71:'passive',74:'ultimate',75:'ultimate',
 79:'passive',80:'ultimate',84:'passive',85:'ultimate',86:'difficulty',87:'fourth',88:'equip sequence',
 89:'passive',90:'heal party',91:'branch',92:'respec',93:'respec',94:'branch',95:'respec'
}
const fights={96:'overtime',97:'attendance',98:'finding',99:'sealPeace',100:'keyLimit'}
export function loadingBank(api,game,work){
 const [a,b]=api.catalog(game,work)
 if(a.length!==100||b.length!==100||api.titles.join('|')!=='Herný tip|Tip, ktorý ti v hre nijak nepomôže')throw Error('loading source')
 const bank=[a.map(({text,gate},i)=>({text:proposals[i+1]??text,gate,index:i+1}))
    .concat(gameplay.map(([topic,text])=>({topic,text,gate:0}))),
    b.map(({text,gate},i)=>({text:workplace[i+1]??text,gate})).concat(office.map(text=>({text,gate:0})))]
 if(bank.some(rows=>rows.length!==150||new Set(rows.map(r=>r.text)).size!==150))throw Error('loading count')
 return bank
}
export function loading(api,bank,ctx,prior={},random=Math.random){
 if(!ctx.run||!Number.isSafeInteger(ctx.screen)||ctx.screen<1||!allowed('hand',ctx))throw Error('progress')
 if(prior.run===ctx.run&&prior.screen>ctx.screen)throw Error('stale screen')
 if(prior.run===ctx.run&&prior.screen===ctx.screen)return prior
 const knows=id=>id==='-'||ctx.unlocked.includes(id)&&allowed(id,ctx)
 const game=bank[0].filter(({topic,index:n})=>{
  if(topic)return knows(topic)
  if(n>=41&&n<=50&&(!ctx.features?.pairs||!knows('pair')))return false
  if(n>=91&&n<=95&&!ctx.features?.mastery)return false
  if(n===50&&!ctx.features?.book)return false
  if(fights[n]&&!ctx.seenMechanics?.includes(fights[n]))return false
  return !needs[n]||needs[n].split(' ').every(knows)
 })
 const progress={wins:ctx.wins,pairs:knows('pair'),heroes:ctx.present??[]}
 const chosen=api.pick([game,bank[1]],progress,prior.history,random)
 return {...chosen,titles:[...api.titles],run:ctx.run,screen:ctx.screen}
}
