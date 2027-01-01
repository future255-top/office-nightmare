export function line(id,kind,boss,event,phase,speakers,texts,extra={}){
 if(speakers.length!==texts.length||texts.some(t=>!t?.trim()))throw Error(id)
 return {id,kind,boss,event,phase,...extra,lines:texts.map((text,i)=>({id:id+'.'+(i+1),speaker:speakers[i],text:text.trim()}))}
}
export function rows(source,n,variants){
 const data=source.trim().split('\n').map(s=>s.split('|'))
 if(data.length!==n||data.some(a=>a.length!==variants))throw Error(source.slice(0,55))
 return data
}
