const fs=require('node:fs')
const qa=process.argv.includes('--qa')
fs.mkdirSync('../outputs',{recursive:true})
const js=require('esbuild').buildSync({
 entryPoints:['game.js'],bundle:true,minify:true,write:false,define:{__QA__:String(qa)}
}).outputFiles[0].text
const licenses=['../LICENSE','node_modules/three/LICENSE'].map(f=>fs.readFileSync(f,'utf8')).join('\n')
fs.writeFileSync('../outputs/'+(qa?'QA':'Floodline')+'.html',
 fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>js)+'<!--'+licenses+'-->')
