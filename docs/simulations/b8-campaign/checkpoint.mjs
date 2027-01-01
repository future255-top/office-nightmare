import assert from 'node:assert/strict'
import {openSync,writeFileSync,readFileSync,fsyncSync,closeSync,renameSync,unlinkSync,existsSync} from 'node:fs'
import {resume} from './ledger.mjs'

// Single offline writer. The caller retains its verified last good reference.
// A failed write never replaces an existing slot. No player save or browser API.
export function readSlot(path,current=null){
 try{return resume(current,readFileSync(path,'utf8'))}
 catch{return {accepted:false,after:current}}
}
export function writeSlot(path,current,candidate,{beforeRename}={}){
 const text=JSON.stringify(candidate),verified=resume(current,text)
 if(!verified.accepted)return verified
 const lock=path+'.lock',temp=path+'.tmp'
 let fd,created=false
 try{
  fd=openSync(lock,'wx')
  if(current)assert.deepEqual(JSON.parse(readFileSync(path,'utf8')),current)
  else assert.ok(!existsSync(path))
  const output=openSync(temp,'wx')
  created=true
  try{
   writeFileSync(output,text)
   fsyncSync(output)
  }finally{closeSync(output)}
  beforeRename?.()
  renameSync(temp,path)
  return verified
 }catch{return {accepted:false,after:current}}
 finally{
  if(fd!==undefined){
   closeSync(fd)
   if(created&&existsSync(temp))unlinkSync(temp)
   unlinkSync(lock)
  }
 }
}
