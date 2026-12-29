import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {makeView,paint,overview} from './k27-view.mjs'
const v=await makeView()
for(const [state,title] of Object.entries({up:'Vitazstvo',swap:'Vymena',new:'Balik',warning:'Elixir',all:'Odmeny'})){
 const f=state==='all'?overview(v):paint(v,state,.9)
 writeFileSync(join(process.argv[2]||'.',title+'_K2_7.png'),f.toBuffer('image/png'))
}
