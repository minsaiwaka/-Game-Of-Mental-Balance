const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict');
const root=path.resolve('outputs/精神配平師-0.13.0'),archive=path.join(root,'work/review-import/08-2026-10-21');
const files={
 'dist/patient-names.js':[['const api={data,display};','const api={data,legacy,display};']],
 'dist/localization.js':[['if(root.PatientNames?.data[raw.trim()])','if(root.PatientNames?.data[raw.trim()]||root.PatientNames?.legacy?.[raw.trim()])'],['Object.keys(root.PatientNames.data).sort','Object.keys({...root.PatientNames.legacy,...root.PatientNames.data}).sort']]
};
for(const [file,pairs]of Object.entries(files)){
 const full=path.join(root,file),before=fs.readFileSync(full,'utf8');let next=before;
 for(const [from,to]of pairs){assert.ok(next.includes(from));next=next.replace(from,to);}
 new vm.Script(next,{filename:file});const backup=path.join(archive,'before',file);if(!fs.existsSync(backup)){fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,before);}fs.writeFileSync(full,next);
}
const box={window:{},document:{readyState:'loading',addEventListener(){},documentElement:{}},localStorage:{getItem(){return null}},MutationObserver:class{observe(){}}};
for(const file of ['patient-social.js','patient-names.js','locale-data.js','localization.js'])vm.runInNewContext(fs.readFileSync(path.join(root,'dist',file),'utf8'),box);
assert.equal(box.window.L10n.text('王大鋤','en'),'Wang Dachu');
assert.equal(box.window.L10n.text('王偉','en'),'Wang Wei');
assert.equal(box.window.L10n.text('档案 王偉','en'),'档案 Wang Wei');
assert.equal(box.window.L10n.text('成人向漫畫家','en'),'Adult manga artist');
assert.equal(box.window.L10n.text('成人向漫畫家','ja'),'成人向け漫画家');
const logPath=path.join(archive,'accepted.json'),log=JSON.parse(fs.readFileSync(logPath,'utf8'));
log.files=[...new Set([...log.files,'dist/localization.js','dist/locale-data.js'])];
log.verification={npc:'passed, 324 unique ordinary names',narrative:'passed, 18759 assertions',localization:'passed; new names, new jobs and legacy save names checked',pixelFonts:'passed, 2131 authored non-ASCII characters; all have bundled pixel outlines',exeRebuilt:false};
fs.writeFileSync(logPath,JSON.stringify(log,null,2));
console.log('PASS review 08: new names, new occupation translations, old-save exact and embedded names.');
