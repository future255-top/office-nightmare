const board=document.getElementById('board'),controls=document.getElementById('controls'),statusLine=document.getElementById('status')
const art={},state=startUI()
let lastID=''
function render(){
 const scale=Math.min(2.5,Math.max(1,(window.devicePixelRatio||1)*board.clientWidth/W))
 board.width=Math.round(W*scale);board.height=Math.round(H*scale)
 const ctx=board.getContext('2d')
 ctx.scale(board.width/W,board.height/H)
 const areas=paint(ctx,art,state)
 controls.replaceChildren()
 const d=state.d,m=d.s,p=predict(d)
 statusLine.textContent=names[m.b]+' má '+m.boss+' HP. '+(over(m)?m.boss?'Porážka.':'Víťazstvo.':actionName(d)+'. Energia '+p.x.e+'. '+chargeText(p.x,d.a)+'. Očakávaná strata bossa '+p.damage+' HP. Tím stratí '+sum(p.loss)+' HP.')
 if(p.r.special==='signature')statusLine.textContent+=' Podpis má '+roster[d.a.slots[p.x.signer]]+'.'
 if(p.r.special==='meeting')statusLine.textContent+=' Na porade je '+d.a.indices(p.x).filter(i=>p.x.attended&(1<<i)).length+' hrdinov.'
 for(let a of areas){
  const btn=document.createElement('button')
  btn.type='button';btn.setAttribute('aria-label',a.label)
  btn.dataset.command=a.id
  btn.style.left=a.x/W*100+'%';btn.style.top=a.y/H*100+'%'
  btn.style.width=a.w/W*100+'%';btn.style.height=a.h/H*100+'%'
  btn.addEventListener('click',ev=>{
   act(state,a.id)
   lastID=ev.detail===0?a.id:''
   render()
  })
  controls.appendChild(btn)
 }
 if(lastID){
  const buttons=[...controls.children]
  const focus=buttons.find(btn=>btn.dataset.command===lastID)||buttons.find(btn=>btn.dataset.command==='confirm')||buttons[0]
  if(focus)focus.focus({preventScroll:true})
 }
}
function preload(src){
 return new Promise((ok,bad)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=()=>bad(new Error('image'));im.src=src})
}
Promise.all(Object.entries(embedded).map(async([k,s])=>{art[k]=await preload(s)})).then(()=>{
 render()
 document.getElementById('loading').hidden=true
 let frame=0
 window.addEventListener('resize',()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(render)})
 document.addEventListener('keydown',e=>{if(e.key==='Escape'){act(state,state.modal?'close':'cancel');render()}})
}).catch(()=>{document.getElementById('loading').textContent='Otvorte celý stiahnutý HTML súbor v prehliadači s podporou JavaScriptu.'})
