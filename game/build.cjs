require('fs').mkdirSync('../outputs',{recursive:true});const fs=require('fs'),js=require('esbuild').buildSync({entryPoints:['game.js'],bundle:true,minify:true,write:false}).outputFiles[0].text
fs.writeFileSync('../outputs/Floodline.html',fs.readFileSync('shell.html','utf8').replace('/*GAME*/',()=>js)+'<!--'+fs.readFileSync('node_modules/three/LICENSE')+'-->')
