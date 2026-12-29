import {writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {makeDraft,paint,shot} from './k26-view.mjs'
import {sheet} from './k26-design.mjs'
const v=await makeDraft()
function save(f,name){writeFileSync(join(process.argv[2]||'.',name+'_K2_6.png'),f.toBuffer('image/png'))}
save(sheet(v.atlas),'Pasivky_a_ulti')
for(const [time,name] of [[4.5,'Nabitie'],[11.9,'Vyber_ulti'],[17,'Pamat_kristalu']])save(paint(v,time,shot(v,time)),name)
save(paint(v,4.5,{step:'low'}),'Chybajuca_energia')
