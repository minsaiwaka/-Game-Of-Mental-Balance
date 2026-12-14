const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const base=path.resolve('outputs/精神配平師-0.13.0'),diff=JSON.parse(fs.readFileSync('work/review06-diff.json','utf8'));
assert.equal(diff.issues.length,0);assert.equal(diff.read,96);assert.equal(diff.changed.length,3);
const names={'AC-0018':'美麗新世界','AC-0027':'何意味？','AC-0054':'休三的設想'};
const file=path.join(base,'dist/story-content.js'),before=fs.readFileSync(file,'utf8');let after=before;
const dist=path.join(base,'dist'),available=new Set([...fs.readdirSync(dist).filter(f=>/\.(js|css|html)$/.test(f)).map(f=>fs.readFileSync(path.join(dist,f),'utf8')).join('')]);for(const row of diff.changed)for(const c of names[row.id])assert.ok(available.has(c),'New character requires a font check '+c);
for(const row of diff.changed){const from=JSON.stringify(row.original),to=JSON.stringify(names[row.id]);assert.equal(after.split(from).length-1,1);after=after.replace(from,to);}
new vm.Script(after);
const oldBox={window:{}},newBox={window:{}};vm.runInNewContext(before,oldBox);vm.runInNewContext(after,newBox);
const oldT=JSON.parse(JSON.stringify(oldBox.window.STORY_CONTENT)),newT=JSON.parse(JSON.stringify(newBox.window.STORY_CONTENT));
assert.deepEqual(newT.endings,oldT.endings,'Preserve all ending texts');
for(const[id,name]of [['firstDay','美麗新世界'],['exact50','何意味？'],['fullRest','休三的設想']])assert.equal(newT.achievements.find(a=>a.id===id).title,name);
// The only differences must be the three requested achievement titles.
for(const a of newT.achievements){const prior=oldT.achievements.find(p=>p.id===a.id);if(['firstDay','exact50','fullRest'].includes(a.id))a.title=prior.title;}assert.deepEqual(newT,oldT);
const archive=path.join(base,'work/review-import/06-2026-10-21');fs.mkdirSync(path.join(archive,'before/dist'),{recursive:true});
fs.copyFileSync(diff.file,path.join(archive,'06-成就与历史记录-收到稿.md'));fs.writeFileSync(path.join(archive,'before/dist/story-content.js'),before);
fs.copyFileSync(path.join(base,'dist/locale-data.js'),path.join(archive,'before/dist/locale-data.js'));
fs.writeFileSync(file,after);
const accepted=diff.changed.map(r=>({id:r.id,before:r.before,after:r.after,gameText:names[r.id]}));
fs.writeFileSync(path.join(archive,'accepted.json'),JSON.stringify({source:diff.file,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(diff.file)).digest('hex'),accepted,files:['dist/story-content.js','dist/locale-data.js'],endingTextUnchanged:true,exeRebuilt:false},null,2));
fs.writeFileSync(path.join(archive,'回填记录.md'),'# 第06份文案回填记录\n\n接收3个成就改名，其余93条不变。解锁条件、图标与已解锁进度使用的ID保留。\n\n'+accepted.map(r=>'- '+r.id+'：'+r.before+' → '+r.after).join('\n')+'\n\n用户已确认结局文本不需要修改，完整保留当前版本。其他文案汇总后统一打包EXE。\n');
console.log('PASS imported three achievement titles; endings and all other story fields are byte-for-value unchanged.');
