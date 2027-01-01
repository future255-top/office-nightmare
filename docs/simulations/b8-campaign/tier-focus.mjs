import {campaign} from './campaign15.mjs'
import {cards} from '../b2-cards.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
const [name,first='0',count='1',...keys]=process.argv.slice(2)
for(let i=+first;i<+first+Number(count);i++)for(const [j,c] of cards.entries()){
 if(keys.length&&!keys.includes(c.key))continue
 const seed=40001+j+i*101,rescue=FIRST_RESCUES.includes(c.heroId)?c.heroId:FIRST_RESCUES[j%7]
 const run=campaign(seed,rescue,false,['none','hydra','keeper'][i%3],.75,
  {mode:'C2',trial:'D',light:true,fast:true,live:true,master:name,focusCard:c,focusStage:Number(process.env.FOCUS_STAGE??5)})
 console.log(JSON.stringify({target:c.key+':'+name,...run}))
}
