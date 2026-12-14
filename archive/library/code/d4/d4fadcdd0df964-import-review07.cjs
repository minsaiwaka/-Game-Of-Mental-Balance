const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const acorn=require('C:/Users/USER/Documents/Codex/2026-10-17/w-y/WeFlow/node_modules/acorn');
const base=path.resolve('outputs/精神配平師-0.13.0'),diff=JSON.parse(fs.readFileSync('work/review07-diff.json','utf8'));
assert.equal(diff.issues.length,0);assert.equal(diff.read,diff.expected);
const translations={
 'UI-0093':['本班整理積存單據，留意日期。','Sort the accumulated slips this shift. Check the dates.','この勤務では溜まった処方票を整理する。日付を確認。'],
 'UI-0095':['留意過敏記錄與本次調配品項。','Check the allergy records against the items on this slip.','アレルギー記録と今回の調剤品目を確認する。'],
 'UI-0097':['藥房沒有代填這一項。','The pharmacy does not fill in this field.','この欄を薬局が代わりに記入することはない。'],
 'UI-0101':['為值班人考慮。請仔細核對。','Consider the person on duty. Please check carefully.','当直の担当者に配慮を。丁寧に照合してください。'],
 'UI-0107':['證件在袋子裡。','My ID is in the folder.','身分証は袋の中です。'],
 'UI-0109':['我把帶來的紙都放在檔案袋裡了。','All the papers I brought are in the folder.','持ってきた紙は全部、袋に入れました。'],
 'UI-0120':['交班簿仍有差異。請仔細核對。','Discrepancies remain in the handover book. Please check carefully.','引き継ぎ簿にまだ相違点があります。丁寧に照合してください。'],
 'UI-0121':['我的生活很規律地不聽話。','My life routinely ignores instructions.','私の生活は規則正しく言うことを聞きません。'],
 'UI-0122':['我過的是地球另一端的作息。','I keep the hours of someone on the other side of the planet.','地球の裏側の生活リズムで暮らしています。'],
 'UI-0123':['不想起床。','I do not want to get up.','起きたくありません。'],
 'UI-0125':['感覺有腦控，這是真的。','I feel like someone is controlling my mind. It is real.','脳を操られている気がします。本当なんです。'],
 'UI-0127':['回訪自述：久違的吃了早飯。','Follow-up: I had breakfast for the first time in a long while.','経過報告：久しぶりに朝ご飯を食べました。'],
 'UI-0128':['回訪自述：強迫症感覺快好了。','Follow-up: It feels like my OCD is almost better.','経過報告：強迫症はもうすぐよくなる気がします。'],
 'UI-0289':['；個案危機團隊隨訪已安排','; follow-up with the crisis team has been arranged','；危機対応チームによる経過確認は手配済み']
};
assert.equal(Object.keys(translations).length,diff.changed.length);
const archive=path.join(base,'work/review-import/07-2026-10-21');fs.mkdirSync(archive,{recursive:true});
fs.copyFileSync(diff.file,path.join(archive,'07-界面手册与提示-收到稿.md'));
const originals=new Map(),updates=new Map(),patches=new Map();
const get=file=>{if(!updates.has(file)){const text=fs.readFileSync(path.join(base,file),'utf8');updates.set(file,text);originals.set(file,text);}return updates.get(file)};
function findLiterals(text,value){const tree=acorn.parse(text,{ecmaVersion:'latest'}),found=[];function visit(n){if(n.type==='Literal'&&n.value===value)found.push(n);for(const[key,v]of Object.entries(n))if(!['start','end'].includes(key)){if(Array.isArray(v)){for(const child of v)if(child&&typeof child.type==='string')visit(child);}else if(v&&typeof v.type==='string')visit(v)}}visit(tree);return found;}
const oldShift=require(path.join(base,'dist/shift-design.js'));
for(const row of diff.changed){
 const t=translations[row.id];assert.ok(t);assert.ok(row.after.length<=row.before.length,'Unexpected text growth '+row.id);
 assert.equal((row.after.match(/【[^】]+】/g)||[]).join('|'),(row.before.match(/【[^】]+】/g)||[]).join('|'));
 for(const file of new Set(row.references.map(r=>r.file))){
  const literal=row.references.find(r=>r.file===file).literal,found=findLiterals(get(file),literal);
  assert.equal(found.length,1,'Ambiguous/missing source '+row.id+' '+file);
  if(!patches.has(file))patches.set(file,[]);patches.get(file).push({start:found[0].start,end:found[0].end,text:JSON.stringify(t[0])});
 }
}
for(const[file,items]of patches){let text=get(file);for(const p of items.sort((a,b)=>b.start-a.start))text=text.slice(0,p.start)+p.text+text.slice(p.end);updates.set(file,text);}
// Replace the complete translated phrase tuples after their Chinese literals.
let shift=get('dist/shift-design.js');
for(const row of diff.changed.filter(r=>r.id!=='UI-0289')){
 const id=Object.keys(oldShift.phrases).find(k=>oldShift.phrases[k][0]===row.original);assert.ok(id,row.id);
 const old=oldShift.phrases[id],from=JSON.stringify(translations[row.id][0])+",'"+old[1]+"','"+old[2]+"'";
 assert.ok(shift.includes(from),'Translation tuple '+row.id);shift=shift.replace(from,translations[row.id].map(v=>JSON.stringify(v)).join(','));
}
updates.set('dist/shift-design.js',shift);
for(const[lang,index]of [['en',1],['ja',2]]){
 const file='data/locales/'+lang+'.json',data=JSON.parse(get(file));
 for(const row of diff.changed){
  if(oldShift.dictionaries[lang][row.original])data[row.original]=oldShift.dictionaries[lang][row.original];
  data[translations[row.id][0]]=translations[row.id][index];
 }
 updates.set(file,JSON.stringify(data,null,2)+'\n');
}
// Parse every modified JS file before committing the staged edits.
for(const[file,text]of updates){if(file.endsWith('.js'))new vm.Script(text,{filename:file});const backup=path.join(archive,'before',file);fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,originals.get(file));}
const box={window:{}};for(const file of ['dist/shift-design.js','dist/npc.js'])vm.runInNewContext(updates.get(file),box);
for(const row of diff.changed.filter(r=>r.id!=='UI-0289')){assert.ok(Object.values(box.window.ShiftDesign.phrases).some(r=>r[0]===translations[row.id][0]));assert.equal(box.window.ShiftDesign.dictionaries.en[translations[row.id][0]],translations[row.id][1]);}
assert.ok(box.window.NPCs.voices.ordinary.includes(translations['UI-0121'][0]));assert.ok(box.window.NPCs.POOLS.CN.names.includes('王大鋤'),'Keep prior imported names');
for(const[file,text]of updates)fs.writeFileSync(path.join(base,file),text);
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
const accepted=diff.changed.map(r=>({id:r.id,before:r.before,after:r.after,gameText:translations[r.id][0],sourceFiles:r.references.map(x=>x.file)}));
fs.writeFileSync(path.join(archive,'accepted.json'),JSON.stringify({source:diff.file,sourceSHA256:digest(fs.readFileSync(diff.file)),accepted,files:[...updates.keys()],shorterOrEqual:accepted.length,sourceHashes:Object.fromEntries([...updates].map(([file,text])=>[file,{before:digest(originals.get(file)),after:digest(text)}])),exeRebuilt:false},null,2));
fs.writeFileSync(path.join(archive,'回填记录.md'),'# 第07份文案回填记录\n\n已接收14处修改，其余490条保持原稿。修改均未增加中文长度，编号与变量完整。共用的患者自述同时更新窗口问询与随机自述，英日文译文同步。\n\n'+accepted.map(r=>'- '+r.id+'：'+r.before+' → '+r.after).join('\n')+'\n\n第08份已确认的人物与职业修改保留。等剩余文案汇总后统一打包EXE。\n');
console.log(JSON.stringify({accepted:accepted.length,read:diff.read,shorterOrEqual:accepted.length,files:[...updates.keys()],archive}));
