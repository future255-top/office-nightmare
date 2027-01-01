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
session.on('Debugger.paused',({params})=>{
 const frame=params.callFrames[0]
 const expression=probes.get(frame.location.lineNumber+1)
 if(expression)session.post('Debugger.evaluateOnCallFrame',{callFrameId:frame.callFrameId,expression,returnByValue:true},(e,data)=>{
   appendFileSync(out,JSON.stringify(data?.result?.value??{error:String(e??data?.exceptionDetails?.text)})+'\n')
 })
 session.post('Debugger.resume')
})
for(const line of probes.keys())session.post('Debugger.setBreakpointByUrl',{urlRegex:'b8-campaign/campaign15[.]mjs$',lineNumber:line-1})
