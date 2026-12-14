const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('assert/strict'),crypto=require('crypto');
const base=path.resolve('outputs/精神配平師-0.13.0'),dist=path.join(base,'dist');
const diff=JSON.parse(fs.readFileSync('work/review08-diff.json','utf8'));
assert.equal(diff.issues.length,0);assert.equal(diff.read,diff.expected);
const edits={
 '维修工程师':{traditional:'維修工程師',en:'Maintenance engineer',ja:'保守エンジニア'},
 '无业游民':{traditional:'無業遊民',en:'Unemployed',ja:'無職'},
 '街道工作者':{traditional:'街道工作者',en:'Community worker',ja:'地域業務の職員'},
 '成人向漫画家':{traditional:'成人向漫畫家',en:'Adult manga artist',ja:'成人向け漫画家'},
 '试睡师':{traditional:'試睡師',en:'Sleep tester',ja:'寝具の睡眠モニター'},
 '地图采集员':{traditional:'地圖採集員',en:'Mapping survey worker',ja:'地図調査員'},
 '王大锄':{traditional:'王大鋤',region:'CN',latin:'Wang Dachu'},
 '李剑心':{traditional:'李劍心',region:'CN',latin:'Li Jianxin'},
 '张吾即':{traditional:'張吾即',region:'CN',latin:'Zhang Wuji'},
 '陈司天':{traditional:'陳司天',region:'CN',latin:'Chen Sitian'},
 '杨泷':{traditional:'楊瀧',region:'CN',latin:'Yang Long'},
 '马贲':{traditional:'馬賁',region:'CN',latin:'Ma Ben'},
 '何泰后':{traditional:'何泰后',region:'CN',latin:'He Taihou'},
 '梁平聊':{traditional:'梁平聊',region:'CN',latin:'Liang Pingliao'},
 '郑屏':{traditional:'鄭屏',region:'CN',latin:'Zheng Ping'},
 '罗慕牧':{traditional:'羅慕牧',region:'CN',latin:'Luo Mumu'},
 '宋枝梅':{traditional:'宋枝梅',region:'CN',latin:'Song Zhimei'},
 '谢必华':{traditional:'謝必華',region:'CN',latin:'Xie Bihua'},
 '唐留燕':{traditional:'唐留燕',region:'CN',latin:'Tang Liuyan'},
 '吴建':{traditional:'吳建',region:'CN',latin:'Wu Jian'},
 '眠斋和歌':{traditional:'眠齋和歌',region:'JP',latin:'Minsai Waka',native:'眠斎和歌'},
 '噐宽有蠹':{traditional:'噐寬有蠹',region:'JP',latin:'Qi Kuan Youdu',native:'噐寛有蠹',readingNote:'作者尚未提供日文讀音；英文暫以漢語拼音標示，保留噐字。'},
 '七条悟':{traditional:'七條悟',region:'JP',latin:'Shichijo Satoru',native:'七条悟'},
 '朴昌爽':{traditional:'朴昌爽',region:'KR',latin:'Park Chang-sang',kana:'パク・チャンサン'}
};
assert.equal(Object.keys(edits).length,diff.changed.length);
const archive=path.join(base,'work/review-import/08-2026-10-21');fs.mkdirSync(archive,{recursive:true});
const input=path.resolve('outputs/精神配平师-中文文案审稿-0.13.0/08-人物名称与职业.md');
fs.copyFileSync(input,path.join(archive,'08-人物名称与职业-收到稿.md'));
const originals=new Map(),updates=new Map();
function get(file){if(!updates.has(file)){const s=fs.readFileSync(path.join(base,file),'utf8');originals.set(file,s);updates.set(file,s);}return updates.get(file)}
const filePatches=new Map();
for(const change of diff.changed){
 const value=edits[change.after];assert.ok(value,'Unmapped author edit '+change.id);
 for(const ref of change.references){
  const text=get(ref.file);assert.equal(JSON.parse(text.slice(ref.start,ref.end).replace(/^'/,'"').replace(/'$/,'"')),ref.literal);
  if(!filePatches.has(ref.file))filePatches.set(ref.file,[]);
  filePatches.get(ref.file).push({start:ref.start,end:ref.end,text:JSON.stringify(value.traditional)});
 }
}
for(const [file,patches]of filePatches){let text=get(file);for(const p of patches.sort((a,b)=>b.start-a.start))text=text.slice(0,p.start)+p.text+text.slice(p.end);updates.set(file,text);}
// Translate the edited social metadata, while retaining old save strings.
const social=require(path.join(dist,'patient-social.js'));
const oldSocial=Object.fromEntries(['en','ja'].map(lang=>[lang,{}]));
for(const c of diff.changed.filter(c=>!edits[c.after].region))for(const lang of ['en','ja'])oldSocial[lang][c.original]=social.dictionaries[lang][c.original];
let socialText=get('dist/patient-social.js');
const oldOccupations=JSON.parse(JSON.stringify(social.occupations));
for(const c of diff.changed.filter(c=>!edits[c.after].region)){
 const v=edits[c.after],row=oldOccupations.find(r=>r[0]===c.original);assert.ok(row);
 const next=JSON.stringify([v.traditional,v.en,v.ja]);
 const pattern=new RegExp('\\[(?:"'+v.traditional+'"|\''+v.traditional+'\'),\''+row[1]+'\',\''+row[2]+'\'\\]');
 assert.ok(pattern.test(socialText));socialText=socialText.replace(pattern,next);
}
socialText=socialText.replace(' const api={decorate,occupations,marital,dictionaries};',' for(const lang of [\'en\',\'ja\'])Object.assign(dictionaries[lang],'+JSON.stringify(oldSocial)+'[lang]);\n const api={decorate,occupations,marital,dictionaries};');
updates.set('dist/patient-social.js',socialText);
const nameFile='data/name-locales.json',names=JSON.parse(get(nameFile)),legacy={};
for(const c of diff.changed.filter(c=>edits[c.after].region)){
 const v=edits[c.after];assert.ok(names.entries[c.original]);legacy[c.original]=names.entries[c.original];
 delete names.entries[c.original];const {traditional,readingNote,...reading}=v;names.entries[traditional]=reading;
}
names.legacy={...(names.legacy||{}),...legacy};updates.set(nameFile,JSON.stringify(names,null,2)+'\n');
let nameCode=get('dist/patient-names.js');
nameCode=nameCode.replace(/const data=\{[\s\S]*?\};\r?\nfunction hash/, 'const data='+JSON.stringify(names.entries)+';\nconst legacy='+JSON.stringify(names.legacy)+';\nfunction hash');
assert.ok(nameCode.includes('const legacy='));
nameCode=nameCode.replace('const p=data[name];','const p=data[name]||legacy[name];');updates.set('dist/patient-names.js',nameCode);
for(const [file,text]of updates){const backup=path.join(archive,'before',file);fs.mkdirSync(path.dirname(backup),{recursive:true});fs.writeFileSync(backup,originals.get(file));if(file.endsWith('.js'))new vm.Script(text,{filename:file});}
// Validate all changes together before writing any runtime file.
const box={window:{}};for(const file of ['dist/patient-social.js','dist/patient-names.js','dist/npc.js'])vm.runInNewContext(updates.get(file),box);
const allNames=Object.values(box.window.NPCs.POOLS).flatMap(p=>p.names);
assert.equal(new Set(allNames).size,324);assert.equal(Object.keys(box.window.PatientNames.data).length,325);
for(const c of diff.changed){const v=edits[c.after];if(v.region){assert.ok(allNames.includes(v.traditional));assert.equal(box.window.PatientNames.display(v.traditional,'en'),v.latin);assert.ok(!allNames.includes(c.original));assert.equal(box.window.PatientNames.display(c.original,'en'),legacy[c.original].latin);}else{assert.ok(box.window.PatientSocial.occupations.some(r=>r[0]===v.traditional));assert.equal(box.window.PatientSocial.dictionaries.en[v.traditional],v.en);}}
for(const [file,text]of updates)fs.writeFileSync(path.join(base,file),text);
const accepted=diff.changed.map(c=>({id:c.id,before:c.before,after:c.after,gameText:edits[c.after].traditional,...(edits[c.after].readingNote?{readingNote:edits[c.after].readingNote}:{})}));
fs.writeFileSync(path.join(archive,'accepted.json'),JSON.stringify({source:input,sourceSHA256:crypto.createHash('sha256').update(fs.readFileSync(input)).digest('hex'),accepted,files:[...updates.keys()]},null,2));
fs.writeFileSync(path.join(archive,'回填记录.md'),'# 第08份文案回填记录\n\n已接收24处修改：6项职业、18个人名。其余325条未改动。\n\n'+accepted.map(c=>'- '+c.id+'：'+c.before+' → '+c.after).join('\n')+'\n\n专名按语义转换繁体，韩国姓氏“朴”和异体字“噐”保留。旧存档姓名与职业的显示译文保留。\n\n“噐宽有蠹”尚无作者指定的日文读音：日文保留字形“噐寛有蠹”，英文暂用拼音“Qi Kuan Youdu”。\n\n本次只回填源码；等后续稿件汇总后统一打包EXE。\n');
console.log(JSON.stringify({accepted:accepted.length,occupations:6,names:18,uniqueNPCNames:324,files:[...updates.keys()],archive}));
