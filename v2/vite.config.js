import {defineConfig} from 'vite';
import {resolve,relative} from 'node:path';
import {readFileSync,readdirSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const startupSource=readFileSync(new URL('./src/startup.js',import.meta.url),'utf8');
const workerSource=readFileSync(new URL('./src/offline-worker.js',import.meta.url),'utf8');
function startup(){
  let build;
  return {name:'office-nightmares-startup',configResolved(config){build=config.command==='build';},
    transformIndexHtml:{order:'pre',handler(){return [
      {tag:'style',injectTo:'head-prepend',children:'#startup{position:fixed;inset:0;z-index:100;display:grid;place-content:center;text-align:center;padding:1rem;background:#111b2d;color:#f5ead6;font:16px system-ui}#startup[hidden]{display:none}#startup-retry{justify-self:center;padding:.5rem 1rem;font:inherit}'},
      {tag:'script',injectTo:'head-prepend',children:startupSource.replace('__ON_BUILD__',String(build))}
    ];}}
  };
}
function offline(){
  let out;
  return {name:'office-nightmares-offline',apply:'build',configResolved(config){out=resolve(config.root,config.build.outDir);},
    closeBundle(){
      writeFileSync(resolve(out,'playtest.html'),readFileSync(resolve(out,'index.html')));
      const walk=dir=>readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(resolve(dir,e.name)):[resolve(dir,e.name)]);
      const files=walk(out).map(path=>relative(out,path).replaceAll('\\','/')).filter(path=>path!=='sw.js'&&!path.endsWith('.map')).sort();
      const hash=createHash('sha256');hash.update(workerSource);
      for(const path of files)hash.update(path+'\0').update(readFileSync(resolve(out,path)));
      const release=hash.digest('hex').slice(0,20);
      writeFileSync(resolve(out,'sw.js'),workerSource.replace('__RELEASE__',JSON.stringify(release)).replace('__FILES__',JSON.stringify(files)));
    }
  };
}
export default defineConfig({
  base:'./',
  plugins:[startup(),offline()],
  build:{rollupOptions:{input:{calibration:resolve(import.meta.dirname,'index.html'),battle:resolve(import.meta.dirname,'battle.html')}}}
});
