'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../outputs/精神配平師-0.21.1');
function edit(name,fn){const p=path.join(root,name);fs.writeFileSync(p,fn(fs.readFileSync(p,'utf8')))}
function replace(s,a,b){assert.ok(s.includes(a),a.slice(0,140));return s.replace(a,b)}
edit('dist/app.js',s=>{
 s=replace(s,"$('#shift-label').textContent=s.chapter>=28?'交班歸檔':C.label(s.chapter)+' · '+GameUI.date(s.chapter);","");
 s=replace(s,"$('#shift-progress').textContent=GameUI.date(Math.min(s.chapter,27));","$('#shift-progress').textContent=s.chapters.length+' / '+C.TOTAL;");
 s=replace(s,",source=m.usageSource||g?.source;",";");
 s=replace(s,'<small>包裝資料</small><br><a class="detail-source" href="'+ "'+esc(p.source)+'" +'" target="_blank" rel="noopener">包裝資料來源 ↗</a>','');
 const start=s.indexOf("+(n?'<a href=",s.indexOf(' function drug(m)'));
 const end=s.indexOf("+'</div>':'')",start);
 assert.ok(start>=0&&end>start);
 return s.slice(0,start)+s.slice(end);
});
for(const file of ['package.json','build-desktop.cjs','verify-desktop.cjs','desktop/PortableLauncher.cs','dist/menu.js'])edit(file,s=>s.replaceAll('0.21.0','0.21.1'));
const update=fs.readFileSync(path.join(root,'UPDATE-0.21.1.md'),'utf8');
edit('docs/RELEASE-NOTES.md',()=>update);
const script=fs.readFileSync(path.join(__dirname,'build0210.cjs'),'utf8').replaceAll('0.21.0','0.21.1').replaceAll('0210','0211').replace(/features:\[[^\]]*\]/,"features:['clean drug detail and workbench','Sima Zihao married across new and existing saves']");
fs.writeFileSync(path.join(__dirname,'build0211.cjs'),script);
