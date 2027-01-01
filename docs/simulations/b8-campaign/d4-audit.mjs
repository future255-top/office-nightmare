import {campaign} from './campaign15.mjs'
import {FIRST_RESCUES} from '../b1-routes.mjs'
const pool=['aegis','ember','chronos',...FIRST_RESCUES.filter(id=>id!=='hex')]
for(const policy of ['steady','collector']){
 const wins=[],losses=[],unavailable=[]
 for(const [i,a] of pool.entries())for(const b of pool.slice(i+1)){
  const r=campaign(30004,'elixir',false,'none',.75,{mode:'C2',trial:'D',light:true,fast:true,live:true,
   d2:true,d3:true,master:'mixed',relief:1,stop:9,d4:{policy,powers:true,auditPair:[a,b]}})
  const row=r.rows?.find(y=>y.stage===9)
  if(row&&row.team[2]!=='hex')throw Error('Missing Hex')
  const bucket=r.unavailable?unavailable:row.win?wins:losses
  bucket.push([a,b])
 }
 console.log(JSON.stringify({policy,wins,losses,unavailable}))
}
