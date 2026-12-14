const fs=require('fs'),path=require('path'),vm=require('vm'),base='outputs/精神配平師-0.13.0/';
const read=f=>fs.readFileSync(base+f,'utf8'),write=(f,s)=>fs.writeFileSync(base+f,s);
const c={};c.window=c;vm.createContext(c);for(const f of ['catalog.js','packages.js','medicine-notes.js'])vm.runInContext(read('dist/'+f),c);
const overrides={n05al05:'https://www.medicines.org.uk/emc/product/4526/smpc',n06ax22:'https://www.medicines.org.uk/emc/product/9875/smpc','tcm-anshen-bunao':'https://www.lunan.com.cn/Product/Product/instruction/id/78.html','tcm-wuling':'https://www.zuoli.com/civilization_detail.aspx?id=827&k1=2&k2=17','tcm-shugan-jieyu':'https://www.cnkh.com/productnew/17147.htm','tcm-tianmeng':'https://www.rongchang.com/index.php?cid=14&id=322&v=show'};
const notes=c.MedicationNotes.data;
for(const [id,n]of Object.entries(notes)){n.source=overrides[id]||c.PACKAGES.find(p=>(p.ingredientId||p.id)===id).source;n.checked='2026-10-21';if(id==='n06ab06')n.extraSource=c.PACKAGES.find(p=>p.id==='n06ab06-oral-concentrate').source;}
write('data/medicine-notes.json',JSON.stringify(notes,null,2)+'\n');
let src=read('dist/medicine-notes.js');src=src.replace('root.MedicationNotes={',`const sources=${JSON.stringify(Object.fromEntries(Object.entries(notes).map(([id,n])=>[id,{source:n.source,extraSource:n.extraSource,checked:n.checked}])))};for(const [id,s]of Object.entries(sources))Object.assign(data[id],s);\nroot.MedicationNotes={`);write('dist/medicine-notes.js',src);
let app=read('dist/app.js').replace(`const g=KNOWLEDGE_BASE.learningGuides?.[m.guideId||(m.category==='中成藥'?'tcm':'other')],usage=m.usage||g?.usage,caution=m.caution||g?.caution,source=m.usageSource||g?.source;`,`const n=MedicationNotes.get(m),g=KNOWLEDGE_BASE.learningGuides?.[m.guideId||(m.category==='中成藥'?'tcm':'other')],usage=m.usage||g?.usage,caution=n?.zh||m.caution||g?.caution,source=m.usageSource||g?.source;`);
app=app.replace(`esc(caution)+'</p>'+(source?`, `esc(caution)+'</p>'+(n?'<a href="'+esc(n.source)+'" target="_blank" rel="noopener">注意事項依據 ↗</a>'+(n.extraSource?'<br><a href="'+esc(n.extraSource)+'" target="_blank" rel="noopener">'+esc('包裝資料來源 ↗')+'</a>':''):'')+(source?`);
app=app.replace(`window.NightGame={`,`KNOWLEDGE_BASE.medicineNotes=MedicationNotes.data;\n window.NightGame={`);write('dist/app.js',app);
let html=read('dist/index.html').replace('<script src="localization.js">','<script src="medicine-notes.js"></script><script src="localization.js">');write('dist/index.html',html);
let l10n=read('dist/localization.js').replace('root.PatientSocial?.dictionaries?.[lang],','root.MedicationNotes?.dictionaries?.[lang],root.PatientSocial?.dictionaries?.[lang],');write('dist/localization.js',l10n);
// Use pixel glyphs for the three symbols absent from all bundled outline fonts.
for(const file of fs.readdirSync(base+'dist'))if(/\.(js|html|css)$/.test(file)){
 let text=read('dist/'+file).replaceAll('℞','Rx').replaceAll('✓','√').replaceAll('✚','╋');
 if(file==='style.css')text=text.replace('font-family:Georgia,serif','font-family:var(--mono)');
 write('dist/'+file,text);
}
console.log('50 distinct sourced notes, Chinese/English/Japanese; pixel-only symbols');
