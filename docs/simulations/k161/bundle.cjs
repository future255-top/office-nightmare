// Compile only our own sources. Reuse the 22 illustrations from the previous private trainer.
// Run in this directory with the path to the original K1_6_Vyvazenie.html as argument.
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict')
const read=file=>fs.readFileSync(file,'utf8')
function rules(name){
 return read('../'+name+'.mjs').replace(/^import .*$/gm,'').replaceAll('export ','')
}
const base=read('../k14-arena.mjs').replace("import assert from 'node:assert/strict'","function assert(ok){if(!ok)throw Error('rule')}").replace('export function','function')
const model=[base,rules('k15-rules'),rules('k16-match'),rules('k161-keeper'),read('duel.js')].join('\n')
const paint=read('paint.js')
module.exports={model,paint}
if(require.main===module){
 assert(process.argv[2],'Provide the original K1_6_Vyvazenie.html')
 const source=read(process.argv[2])
 assert.equal(crypto.createHash('sha256').update(source).digest('hex'),'1d15633e68abfdbd9abfe9138417bfb5c20282ba52a32a94f1788fb02786d06f')
 const art=JSON.parse(source.match(/^const embedded=(.*)$/m)[1])
 assert.equal(Object.keys(art).length,22)
 const code=[model,paint,'const embedded='+JSON.stringify(art),read('inputs.js')].join('\n')
 new Function(code)
 fs.writeFileSync('K1_6_1_Keeper.html',read('template.html').replace('/**CODE**/',()=>code),{flag:'wx'})
}
