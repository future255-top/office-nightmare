import {campaign} from './campaign15.mjs'
import {cards} from '../b2-cards.mjs'
const results={}
for(const c of cards.filter(c=>['chronos','ember','aegis'].includes(c.heroId)&&c.kind==='base')){
 results[c.key]=[]
 for(const relief of [0,1,2]){
  let n=0
  for(const offset of [0,10000,20000,30000])for(let i=1;i<=6;i++){
   const x=campaign(i+offset,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
     master:'mixed',focusCard:c,stop:2,relief})
   if(x.rows[0].earned!==c.key+':II')throw Error('wrong reward')
   n+=Number(x.rows.find(y=>y.stage===2).win)
  }
  results[c.key].push(n)
 }
}
console.log(JSON.stringify(results))
