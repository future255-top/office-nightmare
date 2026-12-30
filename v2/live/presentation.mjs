// One presentation clock for the live canvas and the transparent frame player.
// The action has already been paid for. Neither renderer may resolve it again.
export function visibleState(run,fx,t){
 if(!fx)return {state:run.s,hp:run.s.boss,ward:run.s.ward}
 if(fx.events){
  const state=fx.events.findLast(e=>e[0]<=t)?.[1]??fx.before
  return {state,hp:state.boss,ward:state.ward}
 }
 const due=fx.id==='r'?fx.at+(fx.refund-1)*.126+.052*(fx.rank-1):fx.id==='end'?fx.at:0
 const state=t<due?fx.before:run.s
 const hit=fx.hits.findLast(h=>t>=h.at)
 return {state,hp:hit?.hp??fx.hp,ward:t<fx.at?fx.ward:hit?.ward??state.ward}
}

// -1 denotes the boss. A shield only travels to its actual living recipient.
export function targets(fx){
 const {id,aim,intent,before,after}=fx
 if(id==='end')return intent.fortify?[]:intent.target
 if(id==='g'||id==='!0')return [0,1,2].filter(i=>before.life[i])
 if(id==='t'||id==='!3')return [0,1,2].filter(i=>before.life[i])
 if(id==='l'||id==='E'||id==='v')return [aim]
 if(id==='A')return [0]
 if(id==='C'&&after.sh[aim]>before.sh[aim])return [-1,aim]
 return [-1]
}

export function clipKeys(fx){
 const {id,rank,power,bonus,passive}=fx
 switch(id){
  case 'a':return ['absolute'+rank+(passive?'-plus':'')]
  case 'r':return ['loan'+rank]
  case 'u':return ['sum'+rank]
  case 'B':return ['echo'+bonus]
  case '!1':return ['seal'+power]
  case 'end':return [] // The enemy's attack depends on its current position and intent.
 }
 const aim=fx.pos?.[fx.aim]??fx.aim
 const pick=['v','l','E','t'].includes(id)?'-'+aim:
  id==='C'?'-'+(targets(fx).length===2?aim:'solo'):
  id==='x'?(fx.burning?'-fire':fx.patient<0?'-full':fx.pos[fx.patient]===2?'':'-heal'+fx.pos[fx.patient]):''
 const name=id.startsWith('!')?'ult'+id[1]:id+'-'+rank
 return ['cast-'+name+pick]
}

export function tracks(fx){
 const moved=fx.shift||fx.hero===2&&fx.pos[fx.owner]===1
 const result=clipKeys(fx).map(key=>({key:key+(moved?'-left':''),start:0}))
 if(fx.id==='u'||fx.id==='B'){
  for(const hit of fx.hits)if(hit.kind==='echo'||hit.kind==='fire'){
   result.push({key:hit.kind,start:hit.at-.31})
  }
 }
 return result
}
