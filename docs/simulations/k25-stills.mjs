import {makeView,comparisons} from './k25-preview.mjs'
import {catalogue} from './k25-collection.mjs'
import {writeFileSync,mkdirSync} from 'node:fs'
import {resolve} from 'node:path'
const out=resolve(process.argv[2]||'.')
mkdirSync(out,{recursive:true})
const save=(name,canvas)=>writeFileSync(resolve(out,name+'.png'),canvas.toBuffer('image/png'))
const view=await makeView()
save('Bojisko_K2_5',view.draw(.15))
save('Vyber_K2_5',view.draw(6,1,{focus:'v',amount:1,lights:[1,.34,.34]}))
save('Rozdania_K2_5',comparisons(view))
save('Karty_K2_5',catalogue(view.set))
