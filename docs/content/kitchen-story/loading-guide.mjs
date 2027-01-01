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
 87:'Štvrtá karta rozšíri výber. Pred bojom skontroluj, ktoré tri karty má hrdina vo výbave.',
 90:'Ak už máš v tíme dostupné liečenie, pri výbere hrdinov si pozri, komu dokáže pomôcť.'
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
    b.concat(office.map(text=>({text,gate:0})))]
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
