const fs=require('node:fs')
const code=require('esbuild').buildSync({entryPoints:['player.js'],bundle:true,format:'iife',write:false,target:'es2020'}).outputFiles[0].text
const data=(name,ext)=>'data:image/'+ext+';base64,'+fs.readFileSync(name).toString('base64')
const built=code.replace('ART_SOURCE',data('../../../docs/visuals/bojisko-R2.1.png','png')).replace('OFFICE_SOURCE',data('../a01/office.webp','webp'))
new Function(built)
fs.writeFileSync(process.argv[2]||'Bojisko_A2.html',fs.readFileSync('shell.html','utf8').replace('/*BUNDLE*/',()=>built))
