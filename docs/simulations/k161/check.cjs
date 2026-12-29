const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const {model}=require('./bundle.cjs')
const test=fs.readFileSync('../k16-run.mjs','utf8').replace(/^import .*$/gm,'').replaceAll('export ','')
const {startUI,act,predict,over,policy,training,tradable,sum,fight,keeperSeed,entry}=Function(model+'\n'+test+';return {startUI,act,predict,over,policy,training,tradable,sum,fight,keeperSeed,entry}')()
let fights=0,steps=0,rewards=0,turns=0
function play(d,click,kind){
 const {a,s}=d
 while(!over(s)){
  assert(s.turn<=40)
  turns++
  while(s.e&&!over(s)){
   let seq=policy(a,s,kind)
   if(!seq.length)break
   for(const [k,i] of seq){
    const pre=JSON.stringify(s)
    click('pick:'+k);assert.equal(d.pending,k)
    if(a.targeted(k))click('aim:'+i)
    let p=predict(d);assert.equal(JSON.stringify(s),pre)
    click('confirm');assert.equal(JSON.stringify(p.x),JSON.stringify(s))
    steps++
    if(over(s))break
   }
   if(!['first','greedy'].includes(kind)&&a.active(seq[0][0])!=='r')break
  }
  if(!over(s)){
   const p=predict(d),b=s.b
   click('end');assert.equal(s.boss,p.y.boss)
   if(over(s))assert.deepEqual([...s.life],p.y.life)
   else assert.deepEqual(s.life.map((v,i)=>v-s.gains[i]).join(','),p.y.life.join(','))
  }
 }
}
for(const team of [0,1,2,3]){
 const deck=training({team}).deck
 for(let k of deck)for(const mode of ['+','*']){
  if(mode==='*'&&!tradable(k))continue
  rewards++
  for(const style of [0,1,2,3])for(const hp of [112,128,136,144,160])for(let seed=1;seed<=2;seed++){
   let ui=startUI(seed),go=id=>act(ui,id),kind=seed===1?'first':'plan'
   go('style:'+style);go('hp:'+hp);go('begin')
   assert.equal(ui.d.s.hand.length,5)
   let h=fight(ui.d.a,0,seed,kind)
   play(ui.d,go,kind);assert.deepEqual(ui.last,h.life);assert.equal(ui.results.length,1)
   go('reward');go('team:'+team);go('slot:'+k);go('mode:'+mode);go('launch')
   const d=ui.d
   assert.equal(d.prize,mode+k);assert.equal(d.team,team)
   assert.deepEqual(d.hp,entry(h.life,'half',team))
   assert.equal(d.s.charge,0);assert.equal(d.s.boss,hp);assert.equal(d.keeper.style,style)
   let expected=fight(d.a,1,keeperSeed(seed),kind,d.hp)
   play(d,go,kind)
   assert.deepEqual([!d.s.boss,d.s.turn,sum(d.s.life)],[expected.win,expected.turn,expected.hp])
   assert.equal(ui.results.length,2)
   go('reward');go('skip');assert.deepEqual(ui.d.hp,d.hp);assert.equal(ui.d.prize,'')
   fights+=2
  }
 }
}
assert.equal(rewards,66)
console.log('PASS',fights,'fights',steps,'plays',turns,'turns',rewards,'reward choices')
const page=fs.readFileSync('K1_6_1_Keeper.html','utf8')
assert(!page.includes('https:')&&!page.includes('http:'))
assert.equal(page.match(/data:image/g).length,22)
const fake=new Proxy({measureText:t=>({width:t.length*10}),createLinearGradient:()=>({addColorStop(){}})},{get:(target,k)=>target[k]||(()=>{})})
let controls={children:[],replaceChildren(){this.children=[]},appendChild(o){this.children.push(o)}}
let board={getContext:()=>fake,clientWidth:960},loading={},status={}
let els={controls,loading,board,status},z=0
let context=vm.createContext({
 window:{devicePixelRatio:2,addEventListener(){}},
 document:{getElementById:id=>els[id],addEventListener(){},createElement:()=>({dataset:{},style:{},setAttribute(){},addEventListener(k,f){this[k]=f}})},
 Image:class {constructor(){this.width=1100;this.height=800}set src(v){this.onload()}}
})
vm.runInContext(page.match(/<script>([\s\S]*)<\/script>/)[1],context)
setImmediate(()=>{
 assert(loading.hidden)
 const go=command=>{
  let el=controls.children.find(x=>x.dataset.command===command)
  assert(el,command)
  el.click({detail:1});z++
  assert.equal(new Set(controls.children.map(t=>t.dataset.command)).size,controls.children.length);for(let e of controls.children){
   let [x,y,w,h]=[e.style.left,e.style.top,e.style.width,e.style.height].map(parseFloat)
   assert(x>=0&&y>=0&&x+w<=100&&y+h<=100)
  }
 }
 const current=()=>vm.runInContext('state.d',context)
 const cast=k=>{go('pick:'+k);go('confirm')}
 go('keeper')
 assert.equal(current().s.life.join(','),'39,31,27')
 for(const id of ['rules','collection','skills']){go(id);go('close')}
 for(const style of [0,1,2,3])for(const hp of [112,128,136,144,160]){
  go('setup');go('style:'+style);go('hp:'+hp);go('keeper')
  assert.equal(current().s.boss,hp)
  assert.equal(current().s.hand.length,5)
  go('end');go('end')
  const k=current().s.hand[0]
  go('pick:'+k);go('cancel');cast(k);go('end')
 }
 for(const seq of ['vadp','vapd']){
  go('setup');go('hp:136');go('example');go('trial')
  go('pick:v');go('aim:1');go('confirm')
  for(const k of seq.slice(1))cast(k)
  go('end')
  assert.equal(current().s.life.join(','),seq==='vadp'?'10,20,0':'2,20,8')
  assert.equal(current().s.boss,74)
 }
 go('setup');go('style:2');go('close')
 assert.equal(current().keeper.style,3)
 go('setup');go('begin')
 play(current(),go,'plan')
 assert.equal(current().s.boss,0)
 assert(vm.runInContext('state.last',context))
 go('reward');go('team:1');go('slot:x')
 assert(!controls.children.some(e=>e.dataset.command==='mode:*'))
 go('slot:t');go('mode:*');go('launch')
 assert.equal(current().prize,'*t')
 play(current(),go,'plan')
 go('compare');go('close');go('history');go('close');go('close');go('record');go('close');go('restart');go('reset')
 for(let j=0;j<20&&!over(current().s);j++)go('end')
 assert.equal(sum(current().s.life),0);assert(status.textContent.includes('Porážka'))
 const oldSeed=current().seed;go('restart');go('shuffle');assert.notEqual(current().seed,oldSeed)
 for(let t=0;t<4;t++)for(const k of training({team:t}).deck)for(let mode of (tradable(k)?['+','*']:['+'])){
  go('reward');go('team:'+t);go('slot:'+k);go('mode:'+mode);go('launch')
  assert.equal(current().prize,mode+k);assert.equal(current().s.charge,0)
  go('collection');go('close')
 }
 go('restart');go('again')
 assert.equal(current().previous.join(','),'30,29,25')
 go('setup');go('random')
 assert(!current().s.b)
 console.log('PASS',z,'simulated controls and positions in final HTML')
})
