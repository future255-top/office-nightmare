// Read-only inspector probes against the byte-pinned D5, no source transforms.
import {Session} from 'node:inspector'
import {appendFileSync,writeFileSync} from 'node:fs'
const out=process.env.MP_OBSERVE
writeFileSync(out,'')
const session=new Session()
session.connect()
session.post('Debugger.enable')
const probes=new Map([
 [308,'({salt,stage,team})'],
 [228,'({stage:15,team,choice:options[mix(seed+303)%options.length],result:r})']
])
const timeline=[]
const protocol=new Map([[92,"({kind:'interrupted'})"],[130,"force?({kind:'resolved',continued:r.outcome==='active'}):null"]])
session.on('Debugger.paused',({params})=>{
 const frame=params.callFrames[0]
 const line=frame.location.lineNumber+1
 const expression=probes.get(line)??protocol.get(line)
 if(expression)session.post('Debugger.evaluateOnCallFrame',{callFrameId:frame.callFrameId,expression,returnByValue:true},(e,data)=>{
   const v=data?.result?.value
   if(protocol.has(line)){
     if(v)timeline.push(v)
   }else{
     if(line===228&&v)v.timeline=timeline.splice(0)
     appendFileSync(out,JSON.stringify(v??{error:String(e??data?.exceptionDetails?.text)})+'\n')
   }
 })
 session.post('Debugger.resume')
})
for(const line of probes.keys())session.post('Debugger.setBreakpointByUrl',{urlRegex:'b8-campaign/campaign15[.]mjs$',lineNumber:line-1})
for(const line of protocol.keys())session.post('Debugger.setBreakpointByUrl',{urlRegex:'b8-campaign/architect-last[.]mjs$',lineNumber:line-1})
