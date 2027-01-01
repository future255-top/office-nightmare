// Redirect only the previous harness imports to the three new read-only trees.
import {registerHooks} from 'node:module'
if(process.env.ON_MP4!=='1')throw Error('ON_MP4=1 required')
registerHooks({resolve(specifier,ctx,resolve){
 if(specifier.startsWith('./.inputs/mp3/'))specifier=specifier.replace('./.inputs/mp3/','./.inputs/mp4/')
 return resolve(specifier,ctx)
}})
