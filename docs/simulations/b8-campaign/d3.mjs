// Cost is assessed from the public forecast before generic pressure.
export function meetingCost(s,p,id){
 if(!p?.forces)return p
 const extra=p.forces.map((x,i)=>{
  if(!x)return 0
  if(id==='7a')return x>6?5:0
  if(id==='7b')return x>3?4:0
  if(p.name==='Povinná účasť')return s.opening.spoke.includes(i)?0:5
  if(p.name==='Tichý súhlas'&&p.needed>0)return 6
  if(p.name==='Zamietnutá námietka'&&p.bonus>0)return 5
  return 0
 })
 return {...p,extraD3:extra,forces:p.forces.map((x,i)=>x+extra[i])}
}

// Separate sensitivity check. No HP change or adjustment to the last protocol.
export function latePressure(stage,turn){
 if(turn<4)return 0
 return stage===15?2:[13,14].includes(stage)?1:0
}
