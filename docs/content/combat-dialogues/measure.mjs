import {instrument,recorder} from './observe.mjs'
const [root,mode,start='0',end='12',only]=process.argv.slice(2)
const hook=mode==='on'?await import('./evaluate.mjs'):null
const observer=recorder(hook?.frame)
const extended=only==='extended'
const {campaign,FIRST_RESCUES}=await instrument(root,observer,extended)()
for(let n=+start;n<+end;n++){
 const offset=[40000,60000][Math.floor(n/24)]
 const i=n%12,rotate=n%24>=12,policy=rotate?'rotate':'steady'
 const seed=offset+(i<6?i+1:9995+i)
 for(const [j,rescue] of FIRST_RESCUES.entries()){
  if(only&&only!=='all'&&(extended?'50003-elixir':only)!==seed+'-'+rescue)continue
  const gear=['none','hydra','keeper'][(i+j)%3]
  observer.reset()
  const x=campaign(seed,rescue,rotate,gear,.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   rewards:true,d2:true,d3:true,relief:1,master:'mixed',d4:{policy,powers:true,shield:12,sweep:false}})
  observer.digest(x)
  console.log(JSON.stringify({n,seed,rescue,rotate,gear,...observer.summary(),fights:x.rows.length,
   long:x.rows.filter(x=>x.turns>=40).map(x=>[x.stage,x.attempt+1,x.turns,x.limit]),stats:hook?.collect(x)}))
 }
}
