'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert/strict');
const root=path.resolve(__dirname,'../outputs/精神配平師-0.19.0'),dist=path.join(root,'dist');
function edit(dir,file,fn){const p=path.join(dir,file);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
edit(dist,'index.html',s=>s.includes('src="package-art.js"')?s:s.replace('<script src="app.js">','<script src="package-art.js"></script><script src="app.js">'));
edit(dist,'app.js',s=>{
 assert.equal(s.split('esc(p.image)').length,4);
 return s.replaceAll('esc(p.image)','esc(window.PackageArt?.url(p)||p.image)');
});
edit(dist,'final-night-ui.js',s=>{
 assert.ok(s.includes('esc(p.image)'));
 return s.replaceAll('esc(p.image)','esc(window.PackageArt?.url(p)||p.image)');
});
edit(dist,'menu.js',s=>s.replace('window.NextArt?.ready||Promise.resolve()]','window.NextArt?.ready||Promise.resolve(),window.DepthArt?.ready||Promise.resolve()]'));
const notes=fs.readFileSync(path.join(root,'UPDATE-0.19.0.md'),'utf8');
edit(root,'docs/RELEASE-NOTES.md',()=>notes);
