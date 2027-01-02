import {prototype} from './prototypes.mjs'
const basic=prototype('KPI',0)
function announce(s,seed,failures=0){
 const h=s.heroes
 const goals=['loss','survive']
 if(h.turn%3!==0&&h.team.every(t=>t.hp))goals.push('all')
 const mark=basic.intent(s).target.find(i=>h.team[i].hp*2>=h.team[i].max)
 if(mark!==undefined)goals.push('mark')
 let v= Math.imul(seed+31*h.turn,0x45d9f3b)
 v=Math.imul(v^(v>>>16),0x45d9f3b)
 const kind=goals[((v^(v>>>16))>>>0)%goals.length]
 return {...s,kpi:{kind,mark:kind==='mark'?mark:null,left:2,loss:0,hits:0,damage:0,failures}}
}
export function met(k){
 switch(k.kind){
  case 'loss':return k.loss>=18
  case 'survive':return k.damage<=25
  case 'all':return k.hits===7
  case 'mark':return k.crossed
  default:throw Error(k.kind)
 }
}
export function settle(s,n,result,seed,max=166){
 const h=n.heroes,k={...s.kpi},phase=s.opening.before<max/2?2:1
 const damage=s.opening.before-h.boss
 function overload(value){
  h.boss=Math.max(0,h.boss-value)
  n.opening.before=n.opening.boss=h.boss
  if(!h.boss){n.outcome='win';n.opening=null}
 }
 let event=null
 if(k.pending){
  if(damage>=12){overload(7);event='interrupted'}
  else event='erased'
 }else{
  k.damage+=damage
  result.loss.forEach((v,i)=>{k.loss+=v;if(v)k.hits|=1<<i})
  if(k.kind==='mark')k.crossed=!!k.crossed||2*result.after.life[k.mark]<h.team[k.mark].max
  if(--k.left)return {...n,kpi:k,event}
  if(met(k)){
   h.ward=n.opening.ward=phase===2?12:8
   event='success'
  }else if(phase===2&&++k.failures%2===0){
   return {...n,kpi:{pending:true,left:1,failures:k.failures},event:'pending'}
  }else{
   overload(phase===2?7:10)
   event='failed'
  }
 }
 return n.outcome==='active'?announce({...n,event},seed,k.failures):{...n,event}
}
export function devourer(seed,aware){
 function step(s,move){
  const r=basic.step(s,move)
  if(move[0]==='end'&&r.state.outcome==='active')r.state=settle(s,r.state,r.result,seed)
  return r
 }
 function priority(s){
  if(!s.heroes.boss)return 0
  const k=s.kpi,h=s.heroes,p=basic.intent(s)
  const d=s.opening.before-h.boss
  if(k.pending)return 3*Math.min(12,d)
  if(k.kind==='survive')return 2*Math.min(26,k.damage+d)
  const exposed=h.team.map((t,i)=>Math.min(t.hp,Math.max(0,p.forces[i]-t.shield)))
  if(k.kind==='loss')return -2*Math.min(18,k.loss+exposed.reduce((a,b)=>a+b,0))
  if(k.kind==='mark')return k.crossed?0:Math.min(0,2*(h.team[k.mark].hp-exposed[k.mark])-h.team[k.mark].max)
  return exposed.reduce((a,v,i)=>a+(!(k.hits&(1<<i))&&!v?9:0),0)
 }
 return {...basic,start:s=>announce(s,seed),step,priority:aware?priority:null,
  intent:s=>{const p=basic.intent(s);return p&&{...p,kpi:s.kpi}}}
}
