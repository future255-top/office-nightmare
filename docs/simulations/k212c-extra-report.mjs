import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=process.argv[2]
const out=[]
for(const state of ['normal','low']){
 const read=path=>JSON.parse(readFileSync(dir+'/'+path+'.json','utf8'))
 const guard=read(state+'-aegis')
 const flame=read(state+'-ember')
 const first=read('light-C-'+state),mix=read('light-joint-'+state)
 assert.equal(guard.length,12)
 assert.equal(flame.length,45)
 for(const e of flame){
  const origin=(e.mode==='extra'?first:mix).find(r=>r.k==='C'&&r.team===e.team&&r.slot===e.slot&&r.rank===e.rank&&
   r.name===(e.mode==='extra'?'old':'lighter'))
  for(const key of ['n','oldw','oldi','oldhp','oldturns','basew','basei'])assert.equal(e[key],origin[key])
  assert(e.i<=e.w&&e.w<=e.n&&e.bonus<=e.used&&e.used<=e.seen)
 }
 const sum=(arr,key)=>arr.reduce((s,r)=>s+r[key],0)
 for(const rank of [1,2]){
  for(const name of ['old','bash']){
   const g=guard.filter(r=>r.rank===rank&&r.name===name)
   assert.equal(sum(g,'n'),300)
   out.push([state,'shield',rank,name,...['n','self','other','loss','avoidable'].map(key=>sum(g,key))])
  }
  for(const mode of ['extra','extraMix']){
   if(mode==='extraMix'&&rank===2)continue
   const rows=flame.filter(r=>r.rank===rank&&r.mode===mode&&r.name==='flare')
   assert.equal(sum(rows,'n'),900)
   for(const team of ['all',0,1,2]){
    const g=rows.filter(r=>team==='all'||r.team===team)
    out.push([state,mode,rank,team,...['n','w','i','oldw','oldi','seen','used','bonus'].map(key=>sum(g,key))])
   }
  }
 }
}
writeFileSync(dir+'/k212c-extra.txt',[
 '# state shield rank name n self other loss avoidable',
 '# state extra/extraMix rank team n w i oldw oldi seen used bonus',
 ...out.map(r=>r.join(' ')),''
].join('\n'))
console.log('PASS',out.length,'follow-up aggregates')
