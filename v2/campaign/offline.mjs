let pending=null,progress=0,status='',notify=()=>{},mode='start'
const local=location.protocol==='file:'
export const offlineState=()=>local?'Lokálna hra':mode==='ok'?'Hra pripravená aj offline':mode==='quota'?'Súboje sú uložené. Na všetky scény chýba miesto.':mode==='base'?'Súboje sú uložené. Na časť scén potrebuješ internet.':mode==='waiting'?'Nová verzia je uložená. Zatvor ostatné okná hry a otvor hru znova.':mode==='network'?'Online režim · offline kópia nie je dostupná':status||'Príprava hry'
export function prepare(report,retry=false){
 notify=report
 if(retry&&['network','waiting','base','quota'].includes(mode)){pending=null;mode='start';progress=0;status=''}
 notify(progress,status||'Pripravujem hru…')
 if(!pending)pending=check(retry).catch(()=>{mode='network'})
 return pending
}
function observe(worker,states,limit){
 return new Promise(resolve=>{
  let timer
  function stop(){clearTimeout(timer);worker.removeEventListener('statechange',inspect);resolve(worker.state)}
  function inspect(){if(states.includes(worker.state))stop()}
  if(limit)timer=setTimeout(stop,limit)
  worker.addEventListener('statechange',inspect);inspect()
 })
}
function send(worker,type,limit=3400){
 return new Promise(resolve=>{
  const channel=new MessageChannel(),timer=limit?setTimeout(()=>end(null),limit):null
  const changed=()=>{if(worker.state==='redundant')end(null)}
  worker.addEventListener('statechange',changed)
  function end(msg){clearTimeout(timer);worker.removeEventListener('statechange',changed);channel.port1.close();resolve(msg)}
  channel.port1.onmessage=e=>end(e.data)
  worker.postMessage({type},[channel.port2])
 })
}
async function check(retry){
 if(local||!('serviceWorker' in navigator)){mode='network';return}
 const sw=navigator.serviceWorker
 const listener=e=>{if(e.data?.campaign==='21'&&e.data.fraction){
  progress=e.data.fraction;status='Pripravujem hru na hranie offline　'+Math.round(progress*100)+' %';notify(progress,status)
 }}
 sw.addEventListener('message',listener)
 try{
  const reg=await sw.register('./sw21.js',{updateViaCache:'none'})
  let next=reg.installing||reg.waiting||reg.active
  if(!next)throw Error('offline unavailable')
  if(next.state==='installing')await observe(next,['installed','activating','activated','redundant'])
  if(next.state==='installed'){
   let ok=await send(next,'ready21')
   if(ok&&!ok.safe&&next.state==='installed'){mode='waiting';return}
  }
  if(!['activated','redundant'].includes(next.state))await observe(next,['activated','redundant'],4600)
  if(next.state!=='activated')throw Error('inactive')
  let answer=await send(next,'state21')
  if(!answer?.base||next!==sw.controller){mode='network';return}
  if(!answer.ok&&(!answer.quota||retry))answer=await send(next,'films21',0)
  mode=answer?.ok?'ok':answer?.quota?'quota':'base'
 }finally{sw.removeEventListener('message',listener)}
}
