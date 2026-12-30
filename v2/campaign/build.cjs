// From repository root with v20 assets, the private films and art in dist/.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),esbuild=require('esbuild')
const base=__dirname,live=path.resolve(base,'../live'),out=path.resolve(process.argv[2]||'dist')
const read=(p)=>fs.readFileSync(p,'utf8'),readHere=n=>read(path.join(base,n)),write=(f,v)=>fs.writeFileSync(path.join(out,f),v)
async function build(){
 await esbuild.build({entryPoints:[path.join(base,'main.mjs')],platform:'browser',format:'iife',target:'es2022',bundle:true,minify:true,define:{'import.meta.url':'"browser"'},outfile:path.join(out,'game21.js'),plugins:[{name:'office',setup(b){
 b.onResolve({filter:/^node:/},()=>({path:path.join(live,'platform.mjs')}))
 b.onLoad({filter:/k2-board\.mjs$/},args=>({loader:'js',contents:read(args.path).replace(/ assert\(\(small\?g.measureText[^\n]+/,'').replace(/ assert\(size>=25[^\n]+/,'').replace("'Noto Sans')+'\"'","'Noto Sans')+'\",sans-serif'")}))
 }}]})
 write('game21.css',read(path.join(live,'style.css'))+'\n'+readHere('game.css'))
 const html=readHere('index.html')
 for(let f of ['index.html','hra-21.html','hra-20.html','boj-20.html','battle.html','boj.html','playtest.html','hra-19.html','hra-18.html','hra-17.html','hra-16.html','hra-15.html'])write(f,html)
 const files=fs.readdirSync(out,{recursive:true}).filter(f=>!['sw.js','sw21.js','Oslobodenia.html'].includes(f)&&fs.statSync(path.join(out,f)).isFile()).sort()
 const hash=crypto.createHash('sha256');for(let f of files){hash.update(f);hash.update(fs.readFileSync(path.join(out,f)))}
 hash.update(readHere('worker.js'))
 const release='v21.0-'+hash.digest('hex').slice(0,14)
 for(const worker of ['sw21.js','sw.js'])write(worker,readHere('worker.js').replace('__RELEASE__',JSON.stringify(release)).replace('__FILES__',JSON.stringify(files)).replace('__SIZES__',JSON.stringify(files.map(f=>fs.statSync(path.join(out,f)).size))))
 console.log(release,files.length)
}
build().catch(e=>{console.error(e.message);process.exit(1)})
