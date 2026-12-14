const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const base=path.resolve('outputs/精神配平師-0.13.0'),diff=JSON.parse(fs.readFileSync('work/review04-diff.json','utf8'));
assert.equal(diff.read,81);assert.equal(diff.issues.length,0);assert.equal(diff.changed.length,3);
const translations={
 'FN-0001':['最近睡不著。','I have not been able to sleep lately.','最近眠れません。'],
 'FN-0005':['凌晨會醒。幻聽。','I wake up before dawn. Auditory hallucinations.','明け方に目が覚めます。幻聴です。'],
 'FN-0010':['反覆確認是否讓你更難離開工作？我們會了解頻率、耗時和生活受到的影響。','Does checking repeatedly make it harder to leave work? We will look at its frequency, how long it takes, and how it affects your life.','繰り返しの確認で仕事を離れにくくなっていますか。頻度や所要時間、生活への影響を確認します。']
};
const file='dist/final-night.js',source=fs.readFileSync(path.join(base,file),'utf8');let updated=source;
const patches=[];for(const row of diff.changed){
 assert.ok(row.after.length<=row.before.length);assert.equal(row.references.length,1);
 const ref=row.references[0];assert.equal(ref.file,file);assert.equal(vm.runInNewContext(source.slice(ref.start,ref.end)),ref.literal);
 patches.push({start:ref.start,end:ref.end,text:JSON.stringify(translations[row.id][0])});
}
for(const p of patches.sort((a,b)=>b.start-a.start))updated=updated.slice(0,p.start)+p.text+updated.slice(p.end);
new vm.Script(updated,{filename:file});
const archive=path.join(base,'work/review-import/04-2026-10-21');fs.mkdirSync(path.join(archive,'before/dist'),{recursive:true});
fs.copyFileSync(diff.file,path.join(archive,'04-终夜会诊-收到稿.md'));fs.writeFileSync(path.join(archive,'before',file),source);
const staged=new Map([[file,updated]]);
for(const[lang,index]of [['en',1],['ja',2]]){
 const relative='data/locales/'+lang+'.json',full=path.join(base,relative),before=fs.readFileSync(full,'utf8'),data=JSON.parse(before);
 for(const row of diff.changed)data[translations[row.id][0]]=translations[row.id][index];
 const backup=path.join(archive,'before',relative);fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,before);staged.set(relative,JSON.stringify(data,null,2)+'\n');
}
fs.copyFileSync(path.join(base,'dist/locale-data.js'),path.join(archive,'before/dist/locale-data.js'));
for(const[relative,text]of staged)fs.writeFileSync(path.join(base,relative),text);
const accepted=diff.changed.map(r=>({id:r.id,before:r.before,after:r.after,gameText:translations[r.id][0]}));
fs.writeFileSync(path.join(archive,'accepted.json'),JSON.stringify({source:diff.file,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(diff.file)).digest('hex'),accepted,files:[...staged.keys(),'dist/locale-data.js'],exeRebuilt:false},null,2));
fs.writeFileSync(path.join(archive,'回填记录.md'),'# 第04份文案回填记录\n\n接收3处修改，其余78条不变。中文转为繁体，英日文显示译文同步；对话分支ID和结算逻辑保留。\n\n'+accepted.map(r=>'- '+r.id+'：'+r.before+' → '+r.after).join('\n')+'\n\n按用户确认，第03份《七日回访与超时》与第05份《结局文本》保留现有内容。其余文案汇总后统一打包EXE。\n');
console.log('PASS imported 3 final-night text edits with stable branches; 78 entries unchanged.');
